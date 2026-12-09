/* رواق · src/erp/setup.js — المالك: الشخص الثاني */
/* ---------- onboarding: set up the internal system right after the site is published ---------- */
const SW_STEPS=["الرصيد الافتتاحي","ميزانيات المشاريع","الأعضاء والمتطوعون","جاهز"];
const SW_STEPS_IMP=["الرصيد الافتتاحي","استيراد العمليات","جاهز"];
const swSteps=W=>W.mode==="import"?SW_STEPS_IMP:SW_STEPS;
/* هل يظهر الإعداد؟ في المعاينة: أول دخول للمالك (لسه ما اختار) أو إعداد ما اكتمل. مع الخادم: ما اكتمل الإعداد */
function needsSetup(r){
  if(state.forceSetup) return true;
  if(state.demo||!state.erpLoaded) return false;
  const c=state.erp.cfg||{};
  if(previewOn()) return r==="owner"&&((!c.onboarded&&isSampleErp())||!c.setupDone);
  return ["owner","manager"].includes(r)&&!c.setupDone;
}
/* البيانات التجريبية (حتى المحفوظة من نسخ سابقة ما فيها علامة sample) */
const isSampleErp=()=>!!(state.erp.cfg||{}).sample||(state.erp.people.members||[]).some(m=>m.phone==="0551112233");
/* اختيار طريقة الإعداد أول مرة */
function viewSetupChoice(s){
  const c=state.erp.cfg||{}, sample=previewOn()&&!c.onboarded&&isSampleErp();
  return `<div class="boxed setup"><div class="sec-title"><div><span class="eyebrow">مرة وحدة فقط</span><h2 style="font-size:24px">إعداد النظام الداخلي لـ${esc(s.name)}</h2></div></div>
    <p class="lead">اختر كيف تبدأ. بعد الإعداد تثبت بياناتك، وتشوفها كل الأدوار حسب صلاحياتها.</p>
    <div class="sw-choice">
      <button type="button" class="sw-opt" data-swmode="manual"><b>✍ إعداد يدوي</b><span>تكتب الرصيد الافتتاحي وميزانيات المشاريع والأعضاء، ثم تسجّل العمليات وحدة وحدة.</span></button>
      <button type="button" class="sw-opt" data-swmode="import"><b>⬆ استيراد من Excel</b><span>تكتب الرصيد الافتتاحي، ثم ترفع ملف فيه كل بياناتك دفعة وحدة: العمليات، والمشاريع، والمتبرعين، والموظفين، والأعضاء والمتطوعين. نعطيك قالب جاهز.</span></button>
    </div>
    ${sample?`<p class="muted" style="font-size:13px;margin-top:14px">${state.confirmSample?`<button type="button" class="linkbtn" data-swmode="sample">تأكيد: كمّل بالبيانات التجريبية</button>`:`تبي تتصفح النظام فقط؟ <button type="button" class="linkbtn" data-swmode="sample">كمّل بالبيانات التجريبية</button>`}</p>`:""}
    ${sample?`<p class="hint">اختيار «يدوي» أو «استيراد» يبدأ نظام جمعيتك من الصفر ويمسح البيانات التجريبية. فريق الموظفين وبيانات دخولهم تبقى كما هي.</p>`:""}</div>`;
}
async function swPickMode(m,s){
  const c=state.erp.cfg||{};
  if(m==="sample"){
    if(!state.confirmSample){ state.confirmSample=true; render(); return; }
    state.confirmSample=false; Object.assign(state.erp.cfg,{onboarded:true,setupDone:true});
    await saveOrg("اختيار التصفح بالبيانات التجريبية"); render(); return; }
  if(previewOn()&&!c.onboarded&&isSampleErp()) erpWipe();
  state.erp.cfg=Object.assign(state.erp.cfg||{},{onboarded:true,mode:m});
  state.setupW=Object.assign(swState(),{mode:m,step:0}); state.imp=m==="import"?{}:null;
  await saveOrg(m==="import"?"بدء إعداد النظام الداخلي: استيراد من Excel":"بدء إعداد النظام الداخلي: يدوي");
  render(); window.scrollTo(0,0);
}
function swState(){ return state.setupW||(state.setupW={mode:(state.erp.cfg||{}).onboarded?(state.erp.cfg||{}).mode||"manual":null,step:0,opening:"",openingDate:today(),bank:"",budgets:{},members:"",vols:"",board:true}); }
function swCollect(){ const W=swState(), v=id=>{ const e=$("#"+id); return e?(e.type==="checkbox"?e.checked:e.value):undefined; };
  if(v("sw-op")!==undefined){ W.opening=v("sw-op"); W.openingDate=v("sw-od")||today(); W.bank=v("sw-bank"); }
  document.querySelectorAll("[data-swbud]").forEach(e=>{ W.budgets[e.dataset.swbud]=e.value; });
  if(v("sw-mem")!==undefined){ W.members=v("sw-mem"); W.vols=v("sw-vol"); W.board=v("sw-board"); } }
const parseLines=t=>String(t||"").split(/\n+/).map(l=>l.trim()).filter(Boolean).map(l=>{ const [n,p]=l.split(/[،,]/).map(x=>(x||"").trim()); return {name:n,phone:p||""}; }).filter(x=>x.name);
function viewSetup(s){
  const W=swState(); if(!W.mode) return viewSetupChoice(s);
  const STEPS=swSteps(W), last=STEPS.length-1, imp=W.mode==="import";
  const progs=(s.programs||[]).filter(p=>p.title), board=(s.board||[]).filter(b=>b.name);
  let body="";
  if(W.step===0) body=`<p class="lead">أدخل رصيد الجمعية الحالي ليبدأ منه حساب الرصيد، ثم سجّل كل إيراد ومصروف بعده من تبويب «المالية».</p>
    <div class="row3"><div class="field"><label for="sw-op">الرصيد الافتتاحي (ر.س)</label><input class="input" id="sw-op" type="number" min="0" step="0.01" value="${esc(W.opening)}" placeholder="0" style="direction:ltr;text-align:right"></div>
    <div class="field"><label for="sw-od">بتاريخ</label><input class="input" id="sw-od" type="date" value="${esc(W.openingDate)}"></div>
    <div class="field"><label for="sw-bank">الحساب البنكي</label><input class="input" id="sw-bank" value="${esc(W.bank||(s.donate&&s.donate.bank)||"")}" placeholder="مصرف الراجحي"></div></div>`;
  if(imp&&W.step===1){ if(!state.imp) state.imp={};
    body=`<p class="lead">ارفع ملف بياناتك: العمليات المالية، والمشاريع، والمتبرعين، والموظفين، والأعضاء، والمتطوعين. كلها في ملف واحد أو أكثر من ملف، وكل ملف تراجعه قبل ما يُستورد.</p>${(W.importedParts||[]).length?`<div class="notice" role="status">✓ استُورد حتى الآن: ${esc(W.importedParts.join("، "))}</div>`:""}${impPanel({inSetup:true})}`; }
  if(imp&&W.step===2){ const F=state.erp.fin.tx, bal=(Number(W.opening)||0)+sumTx(F,"in")-sumTx(F,"out");
    body=`<p class="lead">كل شيء جاهز. هذا ملخص نظامك:</p><ul class="clist"><li class="ok">رصيد افتتاحي ${sar(W.opening)}${W.bank?" في "+esc(W.bank):""}</li><li class="${F.length?"ok":"no"}">${num(F.length)} عملية مالية مستوردة</li>${(W.importedParts||[]).filter(p=>!/عملية$/.test(p)).length?`<li class="ok">واستُورد أيضاً: ${esc((W.importedParts||[]).filter(p=>!/عملية$/.test(p)).join("، "))}</li>`:""}<li class="ok">الرصيد الحالي بعد الاستيراد: <b>${sar(bal)}</b></li><li class="ok">تقدر تضيف الأعضاء والمشاريع وميزانياتها لاحقاً من تبويباتها</li></ul>`; }
  if(!imp&&W.step===1) body=progs.length?`<p class="lead">حدّد ميزانية كل مشروع، وتتابع المصروف منها والمتبقي تلقائياً.</p>
    <div class="tbl-wrap"><table><thead><tr><th>المشروع</th><th>الميزانية (ر.س)</th></tr></thead><tbody>${progs.map(p=>`<tr><td>${esc(p.title)}</td><td><input class="input" data-swbud="${esc(p.title)}" type="number" min="0" value="${esc(W.budgets[p.title]||"")}" aria-label="ميزانية ${esc(p.title)}" style="direction:ltr;text-align:right;max-width:200px"></td></tr>`).join("")}</tbody></table></div>`
    :`<p class="lead">لم تُضف مشاريع في موقعك بعد. تقدر تضيفها لاحقاً من «تعديل الموقع» وتحدد ميزانياتها من تبويب «المشاريع».</p>`;
  if(!imp&&W.step===2) body=`<p class="lead">أضف أعضاء الجمعية ومتطوعيها الحاليين: اسم وجوال في كل سطر، مفصولين بفاصلة. وتقدر تضيف غيرهم لاحقاً.</p>
    ${board.length?`<label class="check" for="sw-board"><input type="checkbox" id="sw-board" ${W.board?"checked":""}><span>أضف أعضاء مجلس الإدارة (${board.length}) لسجل الأعضاء</span></label>`:""}
    <div class="row2"><div class="field"><label for="sw-mem">الأعضاء</label><textarea class="input" id="sw-mem" placeholder="عبدالله المطيري، 0551112233">${esc(W.members)}</textarea></div>
    <div class="field"><label for="sw-vol">المتطوعون</label><textarea class="input" id="sw-vol" placeholder="ريم العنزي، 0501231234">${esc(W.vols)}</textarea></div></div>`;
  if(!imp&&W.step===3){ const m=parseLines(W.members).length+(W.board?board.length:0), v=parseLines(W.vols).length, b=Object.values(W.budgets).filter(x=>Number(x)>0).length;
    body=`<p class="lead">كل شيء جاهز. هذا ملخص ما سيُنشأ في نظامك الداخلي:</p>
    <ul class="clist"><li class="ok">رصيد افتتاحي ${sar(W.opening)}${W.bank?" في "+esc(W.bank):""}</li><li class="${b?"ok":"no"}">ميزانيات ${b} مشروع</li><li class="${m?"ok":"no"}">${m} عضو في السجل</li><li class="${v?"ok":"no"}">${v} متطوع في السجل</li>
    <li class="ok">المالية والمشاريع والأعضاء والاجتماعات والمحاضر، مع تصدير Excel</li></ul>`; }
  return `<div class="boxed setup"><div class="sec-title"><div><span class="eyebrow">الخطوة الأخيرة</span><h2 style="font-size:24px">إعداد النظام الداخلي لجمعيتك</h2></div><span class="chip ok">✓ موقعك منشور</span></div>
    <ol class="phases" style="padding:0">${STEPS.map((t,i)=>`<li class="${i===W.step?"on":i<W.step?"done":""}"><b>${i+1}</b>${t}</li>`).join("")}</ol>
    ${body}
    <div class="savebar" style="padding:12px 0 0">${W.step>0?`<button class="btn" data-sw="prev">السابق</button>`:""}
      ${W.step<last?`<button class="btn primary" data-sw="next">${imp&&W.step===1&&!(W.importedParts||[]).length?"تخطي الاستيراد":"التالي"}</button>`:`<button class="btn primary" data-swdone>ابدأ استخدام النظام</button>`}
      ${W.step===0&&!state.forceSetup?`<button class="btn ghost" data-swmode="">← تغيير الطريقة</button>`:""}<button class="btn ghost" data-swskip style="margin-inline-start:auto">${state.forceSetup&&state.erp.cfg.setupDone?"إلغاء":"تخطي الإعداد"}</button></div></div>`;
}
async function finishSetup(s, skip){
  if(!skip){ swCollect(); const W=swState(), P=state.erp.people, y=thisYear();
    const op={amount:Number(W.opening)||0,date:W.openingDate||today(),bank:W.bank||""};
    if(Fin.remote){ if(!(await Fin.run(()=>Fin.setOpening(op)))) return; } else state.erp.fin.opening=op;
    Object.entries(W.budgets).forEach(([t,b])=>{ if(Number(b)>0) state.erp.proj.items[t]=Object.assign({},state.erp.proj.items[t]||{},{budget:String(b)}); });
    const mtype=((s.membership||[]).find(m=>m.type)||{}).type||"عضو عامل";
    const addM=(name,phone)=>{ if(!P.members.some(x=>x.name===name)) P.members.push({id:rid(),name,phone,type:mtype,joined:today(),paidYear:""}); };
    if(W.board) (s.board||[]).filter(b=>b.name).forEach(b=>addM(b.name,""));
    parseLines(W.members).forEach(x=>addM(x.name,x.phone));
    parseLines(W.vols).forEach(x=>{ if(!P.vols.some(v=>v.name===x.name)) P.vols.push({id:rid(),name:x.name,phone:x.phone,role:((s.volunteerRoles||[]).find(r=>r.title)||{}).title||"عام",hours:0}); });
  }
  state.erp.cfg.setupDone=true; state.erp.cfg.at=new Date().toISOString();
  const ok=await saveOrg(skip?"تخطي إعداد النظام الداخلي":"إعداد النظام الداخلي: الرصيد الافتتاحي والميزانيات والسجلات");
  if(ok){ state.setupW=null; state.imp=null; state.forceSetup=false; state.dtab=skip?"over":"fin";
    const F=state.erp.fin.tx, bal=(Number((state.erp.fin.opening||{}).amount)||0)+sumTx(F,"in")-sumTx(F,"out");
    toast(skip?"تقدر تكمل الإعداد من التبويبات في أي وقت":`نظامك الداخلي جاهز · الرصيد الحالي ${sar(bal)}`); render(); window.scrollTo(0,0); }
}

/* وضع المعاينة: يمسح البيانات التجريبية ويبدأ نظام فاضي لنفس الجمعية (يبقى الفريق وبيانات دخولهم) */
function erpWipe(){
  const O=state.org, keep={auth:O.auth,creds:O.creds,hr:O.hr,ckeys:O.ckeys};
  state.org=Object.assign(orgDefaults(),keep); state.erp=erpBlank(); state.chan=[]; state.chat=[]; syncTx();
}
async function erpStartFresh(){
  erpWipe(); Object.assign(state.erp.cfg,{onboarded:true,mode:"manual"});
  state.setupW=null; state.forceSetup=false; state.imp=null; state.erpForm=null; state.dtab="over";
  await saveOrg("بدء نظام داخلي جديد من الصفر"); toast("بدأ نظام جمعيتك من الصفر. ابدأ بالإعداد"); render(); window.scrollTo(0,0);
}
