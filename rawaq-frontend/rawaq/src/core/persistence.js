/* رواق · src/core/persistence.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- persistence ---------- */
function validate(){
  const d=state.draft, er={};
  const registering = !state.canEdit || d.mine;
  if(registering){
    if(!String(d.rep?.name||"").trim()) er["rep.name"]="اكتب اسم المسؤول.";
    if(!/^05\d{8}$/.test(String(d.rep?.phone||"").trim())) er["rep.phone"]="جوال المسؤول بصيغة 05xxxxxxxx.";
    if(!d.agree) er.agree="يلزم الإقرار بصحة البيانات.";
  }
  if(d.rep?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.rep.email)) er["rep.email"]="البريد غير صحيح.";
  { const P=PLANS[planKey(d)]; if((d.programs||[]).filter(x=>x.title).length>P.maxPrograms) er.programs=`الخطة التجريبية تسمح بـ ${P.maxPrograms} برامج.`;
    if((d.pages||[]).filter(x=>x.title).length>P.maxPages) er.pages=`الخطة التجريبية تسمح بصفحة إضافية واحدة.`; }
  if(!d.name.trim()) er.name="اكتب اسم الجمعية.";
  if(!/^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/.test(d.slug)) er.slug="النطاق من 3 إلى 30 حرفاً إنجليزياً صغيراً أو رقماً، ولا يبدأ أو ينتهي بشرطة.";
  else if(!state.editingSlug && state.sites.some(s=>s.slug===d.slug)) er.slug="هذا النطاق مستخدم لجمعية أخرى.";
  if(!/^\d{1,6}$/.test(d.license)) er.license="رقم الترخيص أرقام فقط.";
  if(d.customDomain && !/^(?!-)[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})+$/.test(d.customDomain)) er.customDomain="اكتب النطاق بصيغة example.org.sa";
  else if(d.customDomain && state.sites.some(s=>s.customDomain===d.customDomain && s._id!==state.editingId)) er.customDomain="هذا النطاق مربوط بجمعية أخرى.";
  if(d.notify?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.notify.email)) er["notify.email"]="البريد غير صحيح.";
  if(d.contact?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.contact.email)) er["contact.email"]="البريد غير صحيح.";
  if(d.donate?.iban && !/^SA\d{22}$/.test(String(d.donate.iban).replace(/\s+/g,"").toUpperCase())) er["donate.iban"]="الآيبان السعودي يبدأ بـ SA ويليه 22 رقماً.";
  if(d.donate?.link && !safeUrl(d.donate.link)) er["donate.link"]="الرابط يبدأ بـ https://";
  return er;
}
async function save(){
  state.errors=validate();
  if(Object.keys(state.errors).length){ state.step=Math.min(...Object.keys(state.errors).map(k=>STEP_OF[k]??1)); render(); return window.scrollTo(0,0); }
  const d=clone(state.draft); delete d.example;
  ["programs","volunteerRoles","membership","board","docs"].forEach(k=>d[k]=d[k].filter(x=>Object.values(x).some(v=>String(v).trim())));
  d.news=(d.news||[]).filter(x=>x.title); d.pages=(d.pages||[]).filter(x=>x.title); d.beneficiaryGroups=(d.beneficiaryGroups||[]).filter(x=>x.label); d.campaigns=(d.campaigns||[]).filter(x=>x.title);
  if(d.donate) d.donate.iban=String(d.donate.iban||"").replace(/\s+/g,"").toUpperCase();
  const own = !state.canEdit || !!d.mine;
  const id = state.editingId || (own && state.uid ? state.uid : "p-"+d.slug);
  const isNewOwn = !state.editingSlug && own && !!state.uid && id===state.uid;
  if(own && state.uid && id===state.uid) d.ownerId=state.uid;
  d.updatedAt=new Date().toISOString();
  delete d._id; delete d.mine;
  const eSite=state.editingId?(state.sites.find(x=>x._id===state.editingId)||null):null, eRole=eSite?roleFor(eSite):"owner";
  if(eSite&&eRole!=="owner"){ const b0=$("#save"); if(b0) b0.disabled=true; const secs=changedSections(eSite,d);
    if(eRole==="editor"){ const prop={id:rid(),by:actorId(),at:nowIso(),status:"review",note:"",sections:secs,site:sanitize(d)};
      state.org.proposals=[prop,...(state.org.proposals||[])].slice(0,12);
      if(await saveOrg("أرسل تعديلات الموقع للمراجعة ("+(secs.join("، ")||"بدون تغيير")+")")){ toast("أُرسلت التعديلات للمراجعة"); state.dtab="content"; return go("dash"); } }
    else if(eRole==="manager"){ if(await publishContent(eSite,d,"نشر تعديلات الموقع")){ await saveOrg("نشر تعديلات الموقع ("+(secs.join("، ")||"بدون تغيير")+")"); toast("نُشرت التعديلات"); return go("site",eSite.slug); } }
    else toast("تعديل الموقع خارج صلاحيات دورك");
    if(b0) b0.disabled=false; return; }
  const btn=$("#save"); btn.disabled=true;
  try{
    if(state.mode==="db"){
      if(d.ownerId && d.ownerId===state.uid){ try{ const pub=await ensureKeys(); if(pub) d.pubKey=pub; }catch(_){} }
      await db.doc("sites/"+id).set(d);
      if(!state.sites.some(x=>x._id===id)) state.sites=[Object.assign(clone(d),{_id:id}),...state.sites];
      startOwner();
    } else { d._id=id; const i=state.sites.findIndex(s=>s._id===id); i>=0?state.sites[i]=d:state.sites.unshift(d); }
    addVersion(Object.assign({},d,{_id:id}),state.editingSlug?"حفظ تعديلات الموقع":"نشر الموقع"); quietLog(state.editingSlug?"حفظ تعديلات الموقع":"نشر الموقع");
    if(isNewOwn){ state.dtab="over"; state.setupW=null; toast("نُشر موقعك. الخطوة الأخيرة: إعداد نظامك الداخلي"); go("dash"); return; }
    toast(state.editingSlug?"حُفظت التعديلات":(planKey(d)!=="free"&&!state.canEdit?"نُشر الموقع، وسيتواصل معك فريق المنصة لتفعيل الاشتراك":"نُشر الموقع "+d.slug+"."+DOMAIN));
    go("site",d.slug);
  }catch(err){ btn.disabled=false; toast(err.code==="quota_exceeded"?"امتلأت سعة المنصة، احذف مواقع غير مستخدمة":err.code==="invalid_argument"?"لا تملك صلاحية النشر على هذه الصفحة":"تعذّر الحفظ، حاول مرة أخرى"); }
}
async function removeSite(slug){
  const s=state.sites.find(x=>x.slug===slug); if(!s) return;
  try{ if(state.mode==="db") await db.doc("sites/"+s._id).delete(); else state.sites=state.sites.filter(x=>x!==s); toast("حُذف الموقع"); }
  catch(e){ toast("تعذّر الحذف"); }
}
