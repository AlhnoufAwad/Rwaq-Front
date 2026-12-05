/* رواق · src/core/uploads.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- identity colours from the logo ---------- */
function readAsDataURL(f){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(f); }); }
const lum=c=>{ const f=v=>{ v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); }; return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b); };
function readable(c){ let o={r:c.r,g:c.g,b:c.b}; for(let i=0;i<40 && 1.05/(lum(o)+0.05)<4.5;i++) o={r:o.r*.92,g:o.g*.92,b:o.b*.92}; return o; }
const toHex=c=>"#"+[c.r,c.g,c.b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,"0")).join("").toUpperCase();
function paletteFrom(d){
  const bins=new Map();
  for(let i=0;i<d.length;i+=4){ if(d[i+3]<128) continue; const r=d[i],g=d[i+1],b=d[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/510;
    if(l>0.93||l<0.06) continue;
    const s=mx===mn?0:(mx-mn)/(255-Math.abs(mx+mn-255)), key=(r>>5)<<6|(g>>5)<<3|(b>>5), w=0.25+s;
    const e=bins.get(key)||{n:0,r:0,g:0,b:0,s:0}; e.n+=w; e.r+=r*w; e.g+=g*w; e.b+=b*w; e.s+=s*w; bins.set(key,e); }
  const cand=[...bins.values()].map(e=>({r:e.r/e.n,g:e.g/e.n,b:e.b/e.n,n:e.n,s:e.s/e.n})).sort((a,b)=>b.n-a.n);
  const out=[]; for(const c of cand){ if(out.every(o=>Math.hypot(o.r-c.r,o.g-c.g,o.b-c.b)>60)) out.push(c); if(out.length>=5) break; }
  const score=c=>c.n*(0.3+c.s)*(1.05/(lum(c)+0.05)>=3?1:0.3);
  out.sort((a,b)=>score(b)-score(a));
  return [...new Set(out.map(c=>toHex(readable(c))))];
}
function extractColors(src){ return new Promise(res=>{ if(!src) return res([]); const img=new Image();
  img.onload=()=>{ try{ const W=img.naturalWidth||64, H=img.naturalHeight||64, k=Math.min(1,64/Math.max(W,H)), w=Math.max(1,Math.round(W*k)), h=Math.max(1,Math.round(H*k));
    const cv=document.createElement("canvas"); cv.width=w; cv.height=h; const x=cv.getContext("2d",{willReadFrequently:true}); x.drawImage(img,0,0,w,h);
    res(paletteFrom(x.getImageData(0,0,w,h).data)); }catch(_){ res([]); } };
  img.onerror=()=>res([]); img.src=src; }); }
async function applyLogoColors(src){ const cols=await extractColors(src); if(!cols.length) return false; state.draft.logoColors=cols; state.draft.color=cols[0]; if(cols[1]) state.draft.color2=cols[1]; return true; }
async function uploadFile(el){
  const path=el.dataset.up, kind=el.dataset.kind, f=el.files&&el.files[0]; if(!f) return;
  const okType = kind==="image" ? /^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type) : f.type==="application/pdf";
  if(!okType){ toast(kind==="image"?"اختر صورة PNG أو JPG أو WEBP أو SVG":"اختر ملف PDF"); return; }
  const max = kind==="image" ? (f.type==="image/svg+xml"?2:5)*1048576 : 20*1048576;
  if(f.size>max){ toast("حجم الملف أكبر من المسموح"); return; }
  state.uploading[path]=true; render();
  try{
    const up=kind==="image"?await toWebp(f):f;
    if(state.mode==="db"){ if(!assets) throw {code:"not_granted"}; const r=await assets.upload(up); setP(state.draft,path,r.id); }
    else { if(up.size>1.5*1048576){ throw {code:"too_big_offline"}; }
      const url=await readAsDataURL(up); setP(state.draft,path,url); }
    if(up!==f) state.webpNote=Math.round((1-up.size/f.size)*100);
    if(path==="logoId"){ let ok=false; try{ ok=await applyLogoColors(await readAsDataURL(f)); }catch(_){} toast(ok?"رُفع الشعار وحُدّدت ألوان الهوية منه":"رُفع الشعار"); }
    else toast(state.webpNote?`رُفع الملف بعد تحويله إلى WebP (أصغر بنسبة ${state.webpNote}%)`:"رُفع الملف"); state.webpNote=0;
  }catch(err){ toast(err.code==="too_big_offline"?"في وضع المعاينة الحد 1.5 ميجابايت":err.code==="not_granted"?"رفع الملفات غير متاح لصلاحيتك":err.code==="quota_exceeded"?"امتلأت مساحة التخزين":"تعذّر رفع الملف"); }
  delete state.uploading[path]; render();
}
document.addEventListener("submit",async e=>{
  const ef=e.target.closest("form[data-erp]");
  if(ef){ e.preventDefault(); const b=ef.querySelector("button[type=submit]"); if(b) b.disabled=true; await erpSubmit(ef); return; }
  const of=e.target.closest("form[data-ops]"); if(of){ e.preventDefault(); if(of.dataset.ops==="assoclogin") await doAssocLogin(of); else if(of.dataset.ops==="assocset") await assocSet(of); else if(["admset","admlogin","admpw"].includes(of.dataset.ops)) await adminSubmit(of); else if(["staff","mypw"].includes(of.dataset.ops)) await staffSubmit(of); else if(["login","chat","ev","task","sdoc","sletter","gdoc","auth"].includes(of.dataset.ops)) await ops2Submit(of); else await opsSubmit(of); return; }
  const rf=e.target.closest("form[data-reg]"); if(rf){ e.preventDefault(); await regSubmit(rf); return; }
  const lf=e.target.closest("form[data-lead]");
  if(lf){ e.preventDefault(); const fd=new FormData(lf);
    const rec={name:fd.get("n").trim(),org:fd.get("o").trim(),phone:fd.get("p").trim(),email:(fd.get("e")||"").trim(),branches:fd.get("b")||"",message:String(fd.get("m")||"").trim().slice(0,800),at:new Date().toISOString(),status:"new"};
    const btn=lf.querySelector("button[type=submit]"); btn.disabled=true;
    try{ if(state.mode==="db"){ if(!state.uid) throw {code:"no_user"}; await db.doc("leads/"+state.uid).set(rec); } else state.leads.unshift(Object.assign({_id:"demo-"+Date.now()},rec));
      state.leadSent=true; render(); const el=document.getElementById("lead"); el&&el.scrollIntoView({block:"start"}); toast("وصل طلبك"); }
    catch(err){ btn.disabled=false; toast(err.code==="no_user"?"سجّل الدخول لإرسال الطلب":err.code==="invalid_argument"?"صلاحيتك على هذه الصفحة لا تسمح بالإرسال":"تعذّر الإرسال، حاول مرة أخرى"); }
    return; }
  const f=e.target.closest("form[data-join]"); if(!f) return;
  e.preventDefault();
  const fd=new FormData(f), kind=f.dataset.join;
  const site=state.sites.find(s=>s.slug===state.slug)||{};
  const rec={siteId:state.slug,kind,name:fd.get("n").trim(),phone:fd.get("p").trim(),email:(fd.get("e")||"").trim(),choice:fd.get("r"),message:String(fd.get("m")||"").trim().slice(0,800),at:new Date().toISOString()};
  if(!rec.message) delete rec.message;
  const btn=f.querySelector("button[type=submit]"); btn.disabled=true;
  try{
    if(state.mode==="db"){
      if(!state.uid) throw {code:"no_user"};
      if(!(site.pubKey && site._id && window.crypto?.subtle)) throw {code:"no_key"};
      const enc=await encryptFor(clone(site.pubKey),rec); const mref=db.doc("mail/"+state.uid); const mc=await mref.get();
      const items=mc.exists?[...(mc.data().items||[])]:[]; items.push({siteDoc:site._id,kind,at:rec.at,enc}); for(const m of (site.team||[]).filter(x=>x.role==="manager")){ const pk=await getPub(m.id); if(pk){ try{ items.push({siteDoc:site._id,to:m.id,kind,at:rec.at,enc:await encryptFor(pk,rec)}); }catch(_){} } } await mref.set({items:items.slice(-100)});
    } else { state.inbox.push(rec); if(isMine(site)) state.mail.unshift(clone(rec)); }
    state.sent[state.slug]=kind; render(); toast("أُرسل الطلب");
  }catch(err){ btn.disabled=false; toast(err.code==="no_user"?"سجّل الدخول لإرسال الطلب":err.code==="no_key"?"هذه الجمعية لم تفعّل استقبال الطلبات بعد":err.code==="invalid_argument"?"صلاحيتك على هذه الصفحة لا تسمح بإرسال الطلبات":"تعذّر الإرسال، حاول مرة أخرى"); }
});
/* ---------- image optimisation: resize and convert to WebP before upload ---------- */
function toWebp(f){ return new Promise(res=>{ if(!/^image\/(png|jpeg|webp)$/.test(f.type)) return res(f);
  const url=URL.createObjectURL(f), img=new Image();
  img.onload=()=>{ try{ const k=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight)), w=Math.max(1,Math.round(img.naturalWidth*k)), h=Math.max(1,Math.round(img.naturalHeight*k));
    const cv=document.createElement("canvas"); cv.width=w; cv.height=h; cv.getContext("2d").drawImage(img,0,0,w,h);
    cv.toBlob(b=>{ URL.revokeObjectURL(url); res(b&&b.type==="image/webp"&&b.size<f.size?new File([b],f.name.replace(/\.\w+$/,"")+".webp",{type:"image/webp"}):f); },"image/webp",0.82); }catch(_){ URL.revokeObjectURL(url); res(f); } };
  img.onerror=()=>{ URL.revokeObjectURL(url); res(f); }; img.src=url; }); }

async function uploadFileObj(f){ if(!f) return null; if(f.size>20*1048576){ toast("حجم الملف أكبر من المسموح"); return null; }
  try{ const up=/^image\/(png|jpeg|webp)$/.test(f.type)?await toWebp(f):f; let id;
    if(state.mode==="db"&&!state.demo){ if(!assets) throw {code:"not_granted"}; id=(await assets.upload(up)).id; } else { if(up.size>1.5*1048576) throw {code:"too_big_offline"}; id=await readAsDataURL(up); }
    return {fileId:id,name:f.name}; }
  catch(err){ toast(err.code==="too_big_offline"?"في وضع المعاينة الحد 1.5 ميجابايت":err.code==="not_granted"?"رفع الملفات غير متاح لصلاحيتك":"تعذّر رفع الملف"); return null; } }
