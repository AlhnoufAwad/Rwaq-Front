/* رواق · src/erp/import-tx.js — المالك: الشخص الثاني */
/* ---------- import everything from one Excel file ----------
   ملف واحد فيه أوراق: العمليات، المشاريع، المتبرعون، الموظفون، الأعضاء، المتطوعون (كلها اختيارية).
   1) تنزيل القالب  2) رفع الملف  3) مراجعة كل سطر في كل ورقة  4) استيراد الكل دفعة وحدة
   - مشروع جديد في العمليات أو في ورقة المشاريع → ينضاف تلقائياً كمشروع داخلي
   - متبرع جديد في العمليات أو في ورقة المتبرعين → ينضاف تلقائياً لسجل المتبرعين */
const IMP_SHEETS={
  tx:{label:"العمليات",names:["العمليات","عمليات","العمليات المالية","المالية","transactions"],req:["date","cat","amount"],cols:[
    ["date",["التاريخ","تاريخ","date"]],["type",["النوع","نوع العملية","type"]],["cat",["البند","التصنيف","category","cat"]],["amount",["المبلغ","القيمة","amount"]],
    ["project",["المشروع","project"]],["campaign",["الحملة","campaign"]],["donor",["المتبرع","الجهة المانحة","الداعم","donor"]],["method",["طريقة الدفع","الطريقة","method"]],
    ["ref",["المرجع","رقم المرجع","ref","reference"]],["note",["البيان","ملاحظة","ملاحظات","الوصف","note","description"]]]},
  projects:{label:"المشاريع",names:["المشاريع","مشاريع","projects"],req:["title"],cols:[
    ["title",["اسم المشروع","المشروع","الاسم","project","title"]],["status",["الحالة","status"]],["progress",["نسبة الإنجاز","الإنجاز","progress"]],["budget",["الميزانية","budget"]],
    ["start",["تاريخ البدء","البداية","start"]],["end",["تاريخ الانتهاء","النهاية","end"]],["manager",["المسؤول","مسؤول المشروع","manager"]],["location",["الموقع","الموقع الجغرافي","location"]]]},
  donors:{label:"المتبرعون",names:["المتبرعون","المتبرعين","متبرعين","donors"],req:["name"],cols:[
    ["name",["الاسم","اسم المتبرع","المتبرع","name"]],["type",["النوع","type"]],["phone",["الجوال","رقم الجوال","phone"]],["email",["البريد","البريد الإلكتروني","email"]],["city",["المدينة","city"]],["note",["ملاحظات","ملاحظة","note"]]]},
  staff:{label:"الموظفون",names:["الموظفون","الموظفين","موظفين","staff","employees"],req:["name"],cols:[
    ["name",["الاسم","اسم الموظف","name"]],["title",["المسمى الوظيفي","المسمى","title"]],["dept",["القسم","الإدارة","dept"]],["phone",["الجوال","phone"]],["email",["البريد","email"]],["hire",["تاريخ التعيين","التعيين","hire"]]]},
  members:{label:"الأعضاء",names:["الأعضاء","أعضاء","members"],req:["name"],cols:[
    ["name",["الاسم","name"]],["phone",["الجوال","phone"]],["type",["نوع العضوية","العضوية","النوع","type"]],["joined",["تاريخ الانضمام","الانضمام","joined"]]]},
  vols:{label:"المتطوعون",names:["المتطوعون","المتطوعين","volunteers"],req:["name"],cols:[
    ["name",["الاسم","name"]],["phone",["الجوال","phone"]],["role",["الدور","المهمة","role"]],["hours",["الساعات","ساعات التطوع","hours"]]]},
};
const IMP_ORDER=["tx","projects","donors","staff","members","vols"];
const IMP_MAX=5000;
const impDigits=v=>String(v??"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const impNorm=v=>impDigits(v).replace(/[ً-ْـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim().toLowerCase();
const pad2=n=>String(n).padStart(2,"0");
/* يقبل: تاريخ Excel، رقم تسلسلي، 2026-03-05، 05/03/2026، 5-3-2026 */
function impDate(v){
  if(v instanceof Date&&!isNaN(v)) return `${v.getFullYear()}-${pad2(v.getMonth()+1)}-${pad2(v.getDate())}`;
  if(typeof v==="number"&&v>20000&&v<80000){ const d=new Date(Math.round((v-25569)*864e5)); return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth()+1)}-${pad2(d.getUTCDate())}`; }
  const s=impDigits(v).trim(); let m;
  if((m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) return valid(+m[1],+m[2],+m[3]);
  if((m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) return valid(+m[3],+m[2],+m[1]);
  return "";
  function valid(y,mo,d){ const t=new Date(Date.UTC(y,mo-1,d)); return t.getUTCMonth()===mo-1&&t.getUTCDate()===d&&y>1990&&y<2100?`${y}-${pad2(mo)}-${pad2(d)}`:""; }
}
function impAmount(v){ if(typeof v==="number") return v; const s=impDigits(v).replace(/[٬,\s%]|ر\.?س|ريال|sar/gi,"").replace("٫","."); return s===""?NaN:Number(s); }
function impType(v,cat){
  const n=impNorm(v);
  if(["ايراد","ايرادات","دخل","قبض","وارد","تبرع","in","income"].includes(n)) return "in";
  if(["مصروف","مصروفات","صرف","منصرف","out","expense"].includes(n)) return "out";
  if(!n&&cat) return INC_CATS.includes(cat)?"in":EXP_CATS.includes(cat)?"out":"";
  return "";
}
const impPick=(list,v)=>{ const n=impNorm(v); if(!n) return ""; return list.find(c=>impNorm(c)===n)||list.find(c=>impNorm(c).includes(n)||n.includes(impNorm(c)))||""; };
function impCat(v,type){ return impPick(type==="in"?INC_CATS:type==="out"?EXP_CATS:INC_CATS.concat(EXP_CATS),v); }
function impMethod(v){ return impNorm(v)?impPick(PAY_METHODS,v):"تحويل بنكي"; }
const impKey=t=>[t.date,t.type,t.cat,Number(t.amount).toFixed(2),impNorm(t.ref||"")].join("|");
const impStr=(v,max=300)=>String(v??"").trim().slice(0,max);

/* مشروع غير موجود في الموقع ولا في المشاريع الداخلية → ينضاف كمشروع داخلي */
function ensureProject(title,extra={}){
  title=String(title||"").trim(); if(!title) return false;
  const s=mySite()||{}, k=impNorm(title);
  const onSite=(s.programs||[]).some(p=>impNorm(p.title)===k), L=intProjects(), ex=L.find(p=>impNorm(p.title)===k);
  if(!onSite&&!ex) L.push({id:rid(),title,status:extra.status||"",progress:extra.progress||"",location:extra.location||"",at:nowIso()});
  else if(ex) ["status","progress","location"].forEach(f=>{ if(extra[f]!==undefined&&extra[f]!=="") ex[f]=extra[f]; });
  if(["budget","start","end","manager"].some(f=>extra[f])){ const it=state.erp.proj.items[title]||(state.erp.proj.items[title]={}); ["budget","start","end","manager"].forEach(f=>{ if(extra[f]) it[f]=String(extra[f]); }); }
  return !onSite&&!ex;
}
const projExists=t=>progTitles(mySite()||{}).some(p=>impNorm(p)===impNorm(t));

/* ---------- قراءة ورقة ---------- */
function impHeader(rows,kind){
  const S=IMP_SHEETS[kind], names=S.cols.map(([,n])=>n.map(impNorm));
  const hi=rows.slice(0,20).findIndex(r=>{ const h=r.map(impNorm); return S.req.every(k=>{ const i=S.cols.findIndex(c=>c[0]===k); return names[i].some(n=>h.includes(n)); }); });
  if(hi<0) return null;
  const head=rows[hi].map(impNorm), col={};
  S.cols.forEach(([k],i)=>{ const j=head.findIndex(h=>names[i].includes(h)); if(j>=0) col[k]=j; });
  return {hi,col};
}
function impKindOf(name,rows){
  const n=impNorm(name);
  const byName=IMP_ORDER.find(k=>IMP_SHEETS[k].names.some(x=>n===impNorm(x)||n.includes(impNorm(x))));
  if(byName) return byName;
  if(["القوائم","طريقة التعبئة","تعليمات","help","lists"].some(x=>n.includes(impNorm(x)))) return "";
  return IMP_ORDER.find(k=>impHeader(rows,k))||"";
}
function impSheet(kind,rows,s,ctx){
  const H=impHeader(rows,kind);
  if(!H) return {error:`ورقة «${IMP_SHEETS[kind].label}»: ما لقينا صف العناوين. لازم يكون فيه: ${IMP_SHEETS[kind].req.map(k=>IMP_SHEETS[kind].cols.find(c=>c[0]===k)[1][0]).join("، ")}`};
  const {hi,col}=H, out=[];
  rows.slice(hi+1).forEach((r,i)=>{
    const g=k=>col[k]===undefined?"":r[col[k]];
    if(!r.some(c=>String(c??"").trim())) return;
    const line=hi+i+2, errs=[], warns=[]; let t={}, dup=false;
    if(kind==="tx"){
      const catRaw=impStr(g("cat")), typeGuess=impType(g("type"),""), cat=impCat(catRaw,typeGuess), type=typeGuess||impType("",cat);
      const date=impDate(g("date")), amount=impAmount(g("amount")), method=impMethod(g("method"));
      if(!date) errs.push("التاريخ غير مفهوم");
      if(!type) errs.push(impStr(g("type"))?"النوع لازم يكون إيراد أو مصروف":"حدد النوع");
      if(!cat) errs.push(catRaw?`البند «${catRaw}» غير موجود`:"البند فاضي");
      if(!(amount>0)) errs.push("المبلغ لازم يكون رقم أكبر من صفر");
      if(!method) errs.push("طريقة الدفع غير معروفة");
      const project=impStr(g("project")), campaign=type==="in"?impStr(g("campaign")):"", donor=type==="in"?impStr(g("donor"),120):"";
      if(project&&!projExists(project)&&!ctx.newProj.has(impNorm(project))) warns.push("مشروع جديد ينضاف تلقائياً");
      if(campaign&&!(s.campaigns||[]).some(c=>c.title===campaign)) warns.push("الحملة غير موجودة في موقعك");
      if(donor&&!findDonor(donor)&&!ctx.newDon.has(impNorm(donor))) warns.push("متبرع جديد ينضاف للسجل");
      t={date,type,cat,amount:Math.round(amount*100)/100,project,campaign,donor,method,ref:impStr(g("ref"),60),note:impStr(g("note"))};
      if(!errs.length){ const k=impKey(t); dup=ctx.have.has(k)||ctx.seen.has(k); ctx.seen.add(k); }
    }
    if(kind==="projects"){
      const title=impStr(g("title"),150); let progress=impStr(g("progress")), budget=impStr(g("budget")), status=impStr(g("status"));
      if(!title) errs.push("اسم المشروع فاضي");
      if(status&&!(status=impPick(PJ_STATUS,status))) errs.push("الحالة لازم تكون: "+PJ_STATUS.join(" أو "));
      if(progress!==""){ const p=impAmount(progress); if(!(p>=0&&p<=100)&&!(p>0&&p<=1)) errs.push("نسبة الإنجاز من 0 إلى 100"); else progress=String(Math.round(p<=1&&String(progress).includes(".")?p*100:p)); }
      if(budget!==""){ const b=impAmount(budget); if(!(b>=0)) errs.push("الميزانية رقم"); else budget=String(Math.round(b*100)/100); }
      const start=g("start")===""?"":impDate(g("start")), end=g("end")===""?"":impDate(g("end"));
      if(g("start")!==""&&!start) errs.push("تاريخ البدء غير مفهوم"); if(g("end")!==""&&!end) errs.push("تاريخ الانتهاء غير مفهوم");
      t={title,status,progress,budget,start,end,manager:impStr(g("manager"),120),location:impStr(g("location"),150)};
      if(title){ dup=projExists(title)||ctx.newProj.has(impNorm(title)); if(dup) warns.push("موجود: تتحدّث بياناته الداخلية"); else ctx.newProj.add(impNorm(title)); }
    }
    if(kind==="donors"){
      const name=impStr(g("name"),120), tRaw=impStr(g("type")), type=tRaw?impPick(DONOR_TYPES,tRaw):"";
      if(!name) errs.push("الاسم فاضي"); if(tRaw&&!type) errs.push("النوع: فرد أو جهة");
      t={name,type,phone:impDigits(impStr(g("phone"),20)),email:impStr(g("email"),120),city:impStr(g("city"),60),note:impStr(g("note"))};
      if(name){ dup=!!findDonor(name)||ctx.newDon.has(impNorm(name)); if(dup) warns.push("موجود: تُكمَّل بياناته الناقصة"); else ctx.newDon.add(impNorm(name)); }
    }
    if(kind==="staff"){
      const name=impStr(g("name"),120), hire=g("hire")===""?"":impDate(g("hire"));
      if(!name) errs.push("الاسم فاضي"); if(g("hire")!==""&&!hire) errs.push("تاريخ التعيين غير مفهوم");
      t={name,title:impStr(g("title"),80),dept:impStr(g("dept"),80),phone:impDigits(impStr(g("phone"),20)),email:impStr(g("email"),120),hire};
      if(name){ dup=staffRows(s).some(r=>impNorm(r.name)===impNorm(name))||ctx.seen.has("st:"+impNorm(name)); ctx.seen.add("st:"+impNorm(name)); }
    }
    if(kind==="members"){
      const name=impStr(g("name"),120), joined=g("joined")===""?"":impDate(g("joined")), phone=impDigits(impStr(g("phone"),20));
      if(!name) errs.push("الاسم فاضي"); if(g("joined")!==""&&!joined) errs.push("تاريخ الانضمام غير مفهوم");
      t={name,phone,type:impStr(g("type"),60)||((s.membership||[]).find(m=>m.type)||{}).type||"عضو عامل",joined};
      const k="mb:"+(phone||impNorm(name)); if(name){ dup=state.erp.people.members.some(m=>(phone&&m.phone===phone)||impNorm(m.name)===impNorm(name))||ctx.seen.has(k); ctx.seen.add(k); }
    }
    if(kind==="vols"){
      const name=impStr(g("name"),120), h=g("hours")===""?0:impAmount(g("hours")), phone=impDigits(impStr(g("phone"),20));
      if(!name) errs.push("الاسم فاضي"); if(!(h>=0)) errs.push("الساعات رقم");
      t={name,phone,role:impStr(g("role"),80),hours:h>=0?Math.round(h*10)/10:0};
      const k="vl:"+(phone||impNorm(name)); if(name){ dup=state.erp.people.vols.some(v=>(phone&&v.phone===phone)||impNorm(v.name)===impNorm(name))||ctx.seen.has(k); ctx.seen.add(k); }
    }
    out.push({line,t,errs,warns,dup});
  });
  return {rows:out};
}
/* الأوراق الموجودة تُقرأ بترتيب يخلي المشاريع والمتبرعين قبل العمليات */
function impParse(book,s){
  const ctx={have:new Set(state.erp.fin.tx.map(impKey)),seen:new Set(),newProj:new Set(),newDon:new Set()};
  const found={}; book.forEach(({name,rows})=>{ const k=impKindOf(name,rows)||(book.length===1?"tx":""); if(k&&!found[k]) found[k]=rows; });
  const kinds=IMP_ORDER.filter(k=>found[k]);
  if(!kinds.length) return {error:"ما لقينا أي ورقة نعرفها. استخدم القالب، أو سمّ الأوراق: العمليات، المشاريع، المتبرعون، الموظفون، الأعضاء، المتطوعون"};
  const sheets={}, errors=[];
  ["projects","donors","staff","members","vols","tx"].filter(k=>found[k]).forEach(k=>{ const r=impSheet(k,found[k],s,ctx); if(r.error) errors.push(r.error); else if(r.rows.length) sheets[k]=r.rows; });
  const total=Object.values(sheets).reduce((a,r)=>a+r.length,0);
  if(!total) return {error:errors[0]||"الملف ما فيه بيانات تحت صفوف العناوين"};
  if(total>IMP_MAX) return {error:`الحد الأعلى ${num(IMP_MAX)} سطر في الملف الواحد. قسّم الملف وأعد المحاولة`};
  return {sheets,errors};
}

async function impFile(el){
  const f=el.files&&el.files[0]; if(!f) return;
  if(f.size>10*1048576){ toast("حجم الملف أكبر من 10 ميجابايت"); el.value=""; return; }
  state.imp=Object.assign(state.imp||{},{busy:true,name:f.name,res:null,only:"",sheet:""}); render();
  try{
    const X=await loadXlsx(), buf=await f.arrayBuffer();
    const wb=/\.csv$/i.test(f.name)?X.read(new TextDecoder("utf-8").decode(buf),{type:"string",cellDates:true}):X.read(buf,{type:"array",cellDates:true});
    const book=wb.SheetNames.map(name=>({name,rows:X.utils.sheet_to_json(wb.Sheets[name],{header:1,raw:true,defval:""})}));
    state.imp.res=impParse(book,mySite()||{});
    if(state.imp.res.sheets) state.imp.sheet=IMP_ORDER.find(k=>state.imp.res.sheets[k])||"";
  }catch(e){ state.imp.res={error:"تعذّرت قراءة الملف. احفظه بصيغة xlsx أو csv وأعد المحاولة"}; }
  state.imp.busy=false; state.imp.skipDup=true; render();
}

async function impTemplate(){
  let X; try{ X=await loadXlsx(); }catch(_){ toast("تعذّر تحميل أداة Excel. تأكد من الإنترنت"); return; }
  const y=thisYear(), s=mySite()||{}, progs=progTitles(s), camps=(s.campaigns||[]).filter(c=>c.title).map(c=>c.title);
  const H=k=>IMP_SHEETS[k].cols.map(([,n])=>n[0]);
  const wb=X.utils.book_new(); wb.Workbook={Views:[{RTL:true}]};
  const add=(name,aoa,w)=>{ const ws=X.utils.aoa_to_sheet(aoa); ws["!cols"]=w.map(x=>({wch:x})); X.utils.book_append_sheet(wb,ws,name); };
  add("العمليات",[H("tx")],[12,10,22,12,22,22,22,14,12,34]);
  add("المشاريع",[H("projects")],[26,12,12,12,12,12,20,22]);
  add("المتبرعون",[H("donors")],[26,8,14,24,14,30]);
  add("الموظفون",[H("staff")],[22,20,18,14,24,14]);
  add("الأعضاء",[H("members")],[22,14,18,14]);
  add("المتطوعون",[H("vols")],[22,14,22,10]);
  const L=[["إيراد","مصروف"],INC_CATS,EXP_CATS,PAY_METHODS,PJ_STATUS,DONOR_TYPES,progs,camps];
  const lists=[["النوع","بنود الإيرادات","بنود المصروفات","طرق الدفع","حالات المشاريع","نوع المتبرع","مشاريعك","حملاتك"]];
  for(let i=0;i<Math.max(...L.map(x=>x.length),1);i++) lists.push(L.map(x=>x[i]||""));
  add("القوائم",lists,[10,22,22,14,14,12,26,26]);
  const help=[["طريقة التعبئة"],
    ["١. كل ورقة اختيارية: عبّ اللي عندك واترك الباقي فاضي. لا تغيّر صف العناوين ولا أسماء الأوراق."],
    ["٢. العمليات: كل سطر عملية. النوع إيراد أو مصروف، والبند من ورقة «القوائم». المبلغ رقم موجب."],
    ["٣. المشروع في العمليات: إذا ما كان موجود ينضاف تلقائياً كمشروع داخلي."],
    ["٤. المتبرع في العمليات (للإيرادات): إذا ما كان في السجل ينضاف تلقائياً، وتظهر تبرعاته في صفحة «المتبرعون»."],
    ["٥. المشاريع: اسم المشروع مطلوب، والباقي اختياري. نسبة الإنجاز من 0 إلى 100."],
    ["٦. الموظفون: ينضافون لدليل الموظفين بدون حساب دخول. حسابات الدخول تُنشأ من «الموظفون» داخل النظام."],
    ["٧. التواريخ بصيغة 2026-03-05 أو 05/03/2026، والأرقام عربية أو إنجليزية."],[],
    ["أمثلة للعمليات (لا تُستورد من هذي الورقة):"],H("tx"),
    [`${y}-01-15`,"إيراد","تبرعات",25000,"",camps[0]||"","مؤسسة الخير","تحويل بنكي","","تبرع سنوي"],
    [`${y}-01-31`,"مصروف","رواتب ومكافآت",18000,"","","","تحويل بنكي","RV-102","رواتب يناير"],
    [`${y}-02-03`,"مصروف","البرامج والمشاريع",4200,progs[0]||"مشروع السقيا","","","نقدي","","مشتريات المشروع"]];
  add("طريقة التعبئة",help,[90,10,22,12,22,22,22,14,12,34]);
  await impDownload(new Blob([X.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),`${s.slug||"rawaq"}-قالب-الاستيراد.xlsx`,"نُزّل القالب");
}
async function impDownload(blob,filename,msg){
  let dl=null; try{ dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null; }catch(_){}
  if(dl){ try{ await dl.save({filename,data:blob}); }catch(_){ toast("تعذّر التنزيل في هذا العرض"); } return; }
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1000); toast(msg||"نُزّل الملف");
}

/* الأسطر اللي بتُستورد من كل ورقة */
function impReady(I){ const S=(I&&I.res&&I.res.sheets)||{}, o={};
  IMP_ORDER.forEach(k=>{ if(!S[k]) return; o[k]=S[k].filter(r=>!r.errs.length&&(k==="projects"||k==="donors"?true:!(I.skipDup&&r.dup))); });
  return o; }
const IMP_VIEW={
  tx:[["التاريخ",t=>t.date||"—"],["النوع",t=>t.type==="in"?"إيراد":t.type==="out"?"مصروف":"—"],["البند",t=>t.cat||"—"],["المبلغ",t=>t.amount>0?sar(t.amount):"—"],["المشروع / الحملة",t=>[t.project,t.campaign].filter(Boolean).join(" / ")||"—"],["المتبرع",t=>t.donor||"—"]],
  projects:[["المشروع",t=>t.title],["الحالة",t=>t.status||"—"],["الإنجاز",t=>t.progress!==""?t.progress+"%":"—"],["الميزانية",t=>t.budget?sar(t.budget):"—"],["المسؤول",t=>t.manager||"—"]],
  donors:[["الاسم",t=>t.name],["النوع",t=>t.type||"—"],["الجوال",t=>t.phone||"—"],["المدينة",t=>t.city||"—"]],
  staff:[["الاسم",t=>t.name],["المسمى",t=>t.title||"—"],["القسم",t=>t.dept||"—"],["الجوال",t=>t.phone||"—"]],
  members:[["الاسم",t=>t.name],["الجوال",t=>t.phone||"—"],["العضوية",t=>t.type||"—"],["الانضمام",t=>t.joined||"—"]],
  vols:[["الاسم",t=>t.name],["الجوال",t=>t.phone||"—"],["الدور",t=>t.role||"—"],["الساعات",t=>String(t.hours||0)]],
};
function impPanel(opt={}){
  const I=state.imp; if(!I) return "";
  const R=I.res, S=(R&&R.sheets)||{}, ready=impReady(I), nReady=Object.values(ready).reduce((a,r)=>a+r.length,0);
  const k=I.sheet&&S[I.sheet]?I.sheet:IMP_ORDER.find(x=>S[x])||"", rows=S[k]||[];
  const bad=rows.filter(r=>r.errs.length), dup=rows.filter(r=>!r.errs.length&&r.dup);
  const shown=(I.only==="bad"?bad:I.only==="dup"?dup:rows).slice(0,200), V=IMP_VIEW[k]||[];
  const txR=ready.tx||[], inS=sumTx(txR.map(r=>r.t),"in"), outS=sumTx(txR.map(r=>r.t),"out");
  const dupLabel=k==="projects"||k==="donors"?"موجود (يتحدّث)":k==="tx"?"مكرر":"موجود";
  return `<section class="erp-form imp" aria-labelledby="imp-h">${opt.inSetup?"":`<h3 id="imp-h">استيراد من Excel</h3>`}
    <ol class="imp-steps">
      <li><b>نزّل القالب</b>: فيه أوراق العمليات والمشاريع والمتبرعين والموظفين والأعضاء والمتطوعين. عبّ اللي عندك فقط. <button type="button" class="btn sm" data-imp="tpl">⬇ تنزيل القالب</button></li>
      <li><b>ارفع الملف</b> (xlsx أو csv). <label class="btn sm" for="imp-file">اختر الملف</label><input type="file" id="imp-file" accept=".xlsx,.xls,.csv" class="sr-only">${I.name?` <span class="muted">${esc(I.name)}</span>`:""}</li>
      <li><b>راجع كل ورقة</b> ثم اضغط استيراد.</li>
    </ol>
    ${I.busy?`<p class="muted" aria-busy="true">جارٍ قراءة الملف…</p>`:""}
    ${R&&R.error?`<div class="notice" role="alert">${esc(R.error)}</div>`:""}
    ${R&&R.errors&&R.errors.length?`<div class="notice" role="alert">${R.errors.map(esc).join("<br>")}</div>`:""}
    ${R&&R.sheets?`<div class="imp-tabs" role="tablist">${IMP_ORDER.filter(x=>S[x]).map(x=>{ const ok=(ready[x]||[]).length, er=S[x].filter(r=>r.errs.length).length;
        return `<button type="button" role="tab" aria-selected="${x===k}" data-imp="sheet:${x}"><b>${IMP_SHEETS[x].label}</b><span>${num(ok)} جاهز${er?` · <em>${num(er)} خطأ</em>`:""}</span></button>`; }).join("")}</div>
      <div class="kpis imp-k">
        <button type="button" class="kpi ${!I.only?"on":""}" data-imp="all"><b>${num(rows.length)}</b><span>سطر</span></button>
        <div class="kpi"><b>${num((ready[k]||[]).length)}</b><span>جاهز للاستيراد</span></div>
        <button type="button" class="kpi ${bad.length?"neg":""} ${I.only==="bad"?"on":""}" data-imp="bad"><b>${num(bad.length)}</b><span>فيه خطأ (ما يُستورد)</span></button>
        <button type="button" class="kpi ${I.only==="dup"?"on":""}" data-imp="dup"><b>${num(dup.length)}</b><span>${dupLabel}</span></button></div>
      ${k==="tx"?`<p class="muted" style="font-size:13.5px">إيرادات <bdi>${sar(inS)}</bdi> · مصروفات <bdi>${sar(outS)}</bdi> · صافي <bdi>${sar(inS-outS)}</bdi></p>`:""}
      ${dup.length&&!["projects","donors"].includes(k)?`<label class="check"><input type="checkbox" id="imp-skipdup" ${I.skipDup?"checked":""}> تجاهل ${k==="tx"?"العمليات المكررة":"الموجودين مسبقاً"}</label>`:""}
      <div class="tbl-wrap"><table><thead><tr><th>السطر</th>${V.map(([h])=>`<th>${h}</th>`).join("")}<th>الحالة</th></tr></thead><tbody>
        ${shown.map(r=>`<tr class="${r.errs.length?"imp-bad":r.dup?"imp-dup":""}"><td class="num">${r.line}</td>${V.map(([,f])=>`<td>${esc(f(r.t))}</td>`).join("")}
          <td>${r.errs.length?`<span class="chip no">${esc(r.errs.join("، "))}</span>`:r.dup?`<span class="chip warn">${dupLabel}</span>`:`<span class="chip ok">جاهز</span>`}${r.warns.filter(w=>!/^موجود/.test(w)).length?` <span class="muted" style="font-size:12px">${esc(r.warns.filter(w=>!/^موجود/.test(w)).join("، "))}</span>`:""}</td></tr>`).join("")}
      </tbody></table></div>${(I.only==="bad"?bad:I.only==="dup"?dup:rows).length>200?`<p class="muted" style="font-size:12.5px">يظهر أول 200 سطر فقط.</p>`:""}`:""}
    <div class="chips" style="margin-top:12px">${nReady?`<button type="button" class="btn primary" data-imp="go">استيراد ${num(nReady)} سطر</button>`:""}${opt.inSetup?"":`<button type="button" class="btn ghost" data-imp="close">إغلاق</button>`}</div>
  </section>`;
}

/* يطبّق الأوراق على البيانات بالترتيب. يرجع عدد كل نوع */
function impApply(ready){
  const s=mySite()||{}, n={projects:0,newProjects:0,donors:0,staff:0,members:0,vols:0};
  (ready.projects||[]).forEach(({t})=>{ if(ensureProject(t.title,t)) n.newProjects++; n.projects++; });
  (ready.donors||[]).forEach(({t})=>{ const was=!!findDonor(t.name), d=ensureDonor(t.name,t); if(d&&!was) n.donors++; });
  const hr=(state.org.hr=state.org.hr||{});
  (ready.staff||[]).forEach(({t,dup})=>{ if(dup) return; hr["x:"+rid()]={name:t.name,title:t.title,dept:t.dept,phone:t.phone,email:t.email,hire:t.hire,notes:"مستورد من Excel"}; n.staff++; });
  (ready.members||[]).forEach(({t,dup})=>{ if(dup) return; state.erp.people.members.push({id:rid(),name:t.name,phone:t.phone,type:t.type,joined:t.joined||today(),paidYear:""}); n.members++; });
  (ready.vols||[]).forEach(({t,dup})=>{ if(dup) return; state.erp.people.vols.push({id:rid(),name:t.name,phone:t.phone,role:t.role,hours:t.hours}); n.vols++; });
  (ready.tx||[]).forEach(({t})=>{ if(t.project&&ensureProject(t.project)) n.newProjects++; if(t.donor&&!findDonor(t.donor)){ ensureDonor(t.donor); n.donors++; } });
  return n;
}

async function impClick(ds,t){
  const a=String(ds.imp);
  if(a==="open"){ state.imp={}; state.erpForm=null; state.donEdit=null; render(); return true; }
  if(a==="close"){ state.imp=null; render(); return true; }
  if(a==="tpl"){ await impTemplate(); return true; }
  if(a.startsWith("sheet:")){ if(state.imp){ state.imp.sheet=a.slice(6); state.imp.only=""; } render(); return true; }
  if(a==="all"||a==="bad"||a==="dup"){ if(state.imp) state.imp.only=a==="all"?"":a; render(); return true; }
  if(a==="go"){
    const ready=impReady(state.imp), txs=(ready.tx||[]).map(r=>r.t);
    if(!Object.values(ready).some(r=>r.length)) return true;
    t.disabled=true; t.textContent="جارٍ الاستيراد…";
    const n=impApply(ready), parts=[];
    if(n.projects) parts.push(`${num(n.projects)} مشروع`); if(n.newProjects&&!n.projects) parts.push(`${num(n.newProjects)} مشروع جديد`);
    if(n.donors) parts.push(`${num(n.donors)} متبرع جديد`); if(n.staff) parts.push(`${num(n.staff)} موظف`); if(n.members) parts.push(`${num(n.members)} عضو`); if(n.vols) parts.push(`${num(n.vols)} متطوع`);
    /* المشاريع والمتبرعون والموظفون والأعضاء أول، ثم العمليات دفعة وحدة */
    if(parts.length&&!(await saveOrg("استيراد من Excel: "+parts.join("، ")))){ t.disabled=false; render(); return true; }
    let nt=0; if(txs.length){ nt=await Fin.run(()=>Fin.importTx(txs)); if(!nt){ t.disabled=false; render(); return true; } parts.unshift(`${num(nt)} عملية`); }
    if(state.setupW&&state.setupW.mode==="import"){ state.setupW.imported=(state.setupW.imported||0)+nt; state.setupW.importedParts=(state.setupW.importedParts||[]).concat(parts); state.imp={}; } else state.imp=null;
    toast("استُورد: "+parts.join("، ")); render(); return true;
  }
  return false;
}
