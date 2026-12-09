/* رواق · src/core/api.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- REST API client ----------
   عنوان الخادم يُحدَّد بإحدى طريقتين (الأولى تغلب):
     1) localStorage.setItem("rwaq-api","http://localhost:8787/api")   ← للتطوير على جهازك
     2) <meta name="rawaq-api" content="https://api.rawaq.sa/v1"> في index.html ← للنشر
   إذا ما فيه عنوان، تشتغل الأقسام المربوطة بالوضع المحلي الحالي (بيانات المعاينة) بدون أي تغيير. */
const API=(()=>{
  let base="", token="";
  try{ base=localStorage.getItem("rwaq-api")||""; }catch(_){}
  if(!base){ const m=document.querySelector('meta[name="rawaq-api"]'); base=m?m.content:""; }
  base=String(base||"").trim().replace(/\/+$/,"");
  try{ token=sessionStorage.getItem("rwaq-token")||""; }catch(_){}

  const MSG={0:"تعذّر الاتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى",400:"الطلب غير صحيح",401:"انتهت الجلسة، سجّل الدخول مرة أخرى",403:"هذا الإجراء خارج صلاحيات دورك",
    404:"لم نجد السجل المطلوب، ربما حُذف",409:"عدّل أحد زملائك هذه البيانات قبل قليل. حدّثنا البيانات، راجعها ثم أعد المحاولة",413:"حجم الملف أكبر من المسموح",
    422:"راجع الحقول المحددة",429:"طلبات كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول",500:"حدث خطأ في الخادم. حاول بعد قليل"};
  class ApiError extends Error{
    constructor(status,body){ super((body&&body.message)||MSG[status]||MSG[status>=500?500:400]); this.status=status; this.code=(body&&body.code)||""; this.fields=(body&&body.errors)||{}; this.body=body||null; }
  }
  const qs=q=>{ if(!q) return ""; const p=Object.entries(q).filter(([,v])=>v!==undefined&&v!==null&&v!==""); return p.length?"?"+p.map(([k,v])=>encodeURIComponent(k)+"="+encodeURIComponent(v)).join("&"):""; };

  async function req(method,path,body,{timeout=20000,raw=false}={}){
    if(!base) throw new ApiError(0,{message:"لم يُضبط عنوان الخادم"});
    const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),timeout);
    const headers={Accept:"application/json","Accept-Language":(typeof LANG!=="undefined"&&LANG)||"ar"};
    if(token) headers.Authorization="Bearer "+token;
    /* بدون توكن (تطوير على الخادم التجريبي فقط): نعرّف المستخدم ودوره. الخادم الحقيقي لازم يتجاهل هذي الترويسات */
    else if(typeof meId==="function"&&typeof myRole==="function"){ try{ headers["X-Rawaq-Dev-User"]=meId()||""; headers["X-Rawaq-Dev-Role"]=myRole()||""; }catch(_){} }
    if(body!==undefined&&!raw) headers["Content-Type"]="application/json";
    let res;
    try{ res=await fetch(base+path,{method,headers,body:body===undefined?undefined:raw?body:JSON.stringify(body),signal:ctl.signal,credentials:"include"}); }
    catch(e){ throw new ApiError(0,{message:e.name==="AbortError"?"الخادم تأخر في الرد. حاول مرة أخرى":MSG[0]}); }
    finally{ clearTimeout(tm); }
    if(res.status===204) return null;
    let data=null; const ct=res.headers.get("content-type")||"";
    if(ct.includes("application/json")){ try{ data=await res.json(); }catch(_){} }
    if(!res.ok){ const err=new ApiError(res.status,data); if(res.status===401&&typeof api.onUnauthorized==="function") api.onUnauthorized(err); throw err; }
    return data;
  }
  const api={
    get enabled(){ return !!base; },
    get base(){ return base; },
    ApiError,
    onUnauthorized:null,
    setToken(t){ token=t||""; try{ t?sessionStorage.setItem("rwaq-token",t):sessionStorage.removeItem("rwaq-token"); }catch(_){} },
    get:(p,q,o)=>req("GET",p+qs(q),undefined,o),
    post:(p,b,o)=>req("POST",p,b===undefined?{}:b,o),
    put:(p,b,o)=>req("PUT",p,b,o),
    patch:(p,b,o)=>req("PATCH",p,b,o),
    del:(p,o)=>req("DELETE",p,undefined,o),
    /** رفع ملف: يرجع {id, name, url, type, size} */
    upload(file,o){ const fd=new FormData(); fd.append("file",file,file.name); return req("POST","/files",fd,Object.assign({raw:true,timeout:120000},o)); },
    /** مسار الجمعية الحالية: /orgs/{id} */
    org(){ const s=typeof mySite==="function"&&mySite(); return "/orgs/"+encodeURIComponent((s&&s._id)||""); },
  };
  return api;
})();

/* يعرض أخطاء الخادم تحت الحقول. map: اسم الحقل في الخادم ← id الحقل في النموذج */
function showFieldErrors(form,err,map){
  if(!form) return;
  form.querySelectorAll(".field-err").forEach(x=>x.remove());
  form.querySelectorAll("[aria-invalid]").forEach(x=>x.removeAttribute("aria-invalid"));
  let first=null;
  Object.entries((err&&err.fields)||{}).forEach(([k,msg])=>{
    const el=form.querySelector("#"+(map&&map[k]||k))||form.querySelector(`[name="${k}"]`); if(!el) return;
    el.setAttribute("aria-invalid","true"); const p=document.createElement("span"); p.className="err field-err"; p.textContent=Array.isArray(msg)?msg[0]:String(msg);
    (el.closest(".field")||el.parentNode).appendChild(p); first=first||el; });
  if(first) first.focus();
}
