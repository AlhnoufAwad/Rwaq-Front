/* رواق · src/erp/overview.js — المالك: الشخص الثاني */
function reqRows(rows, withSite, newSince){
  const nameOf=id=>(state.sites.find(s=>s.slug===id)||{}).name||id;
  return `<div class="tbl-wrap"><table><thead><tr><th>التاريخ</th>${withSite?"<th>الجمعية</th>":""}<th>النوع</th><th>الفرصة / العضوية / الموضوع</th><th>الاسم</th><th>الجوال</th><th>البريد</th><th>الرسالة</th>${withSite?"":"<th></th>"}</tr></thead><tbody>
    ${rows.map(a=> a.failed ? `<tr><td class="num">${esc((a.at||"").slice(0,10))}</td><td><span class="chip">${KIND_LABEL[a.kind]||"طلب"}</span></td><td colspan="6" class="muted">تعذّر فتح هذا الطلب على هذا الجهاز.</td></tr>` :
      `<tr class="${newSince!==undefined&&(a.at||"")>newSince?"new":""}"><td class="num">${esc((a.at||"").slice(0,10))}</td>${withSite?`<td>${esc(nameOf(a.siteId))}</td>`:""}<td><span class="chip">${KIND_LABEL[a.kind]||"عضوية"}</span></td><td>${esc(a.choice)}</td><td>${esc(a.name)}</td><td class="num">${esc(a.phone)}</td><td style="direction:ltr;text-align:right">${esc(a.email||"—")}</td><td class="msg">${esc(a.message||"—")}</td>
      ${withSite?"":`<td><div class="chips">${a.email?`<a class="btn sm" href="mailto:${encodeURIComponent(a.email)}?subject=${encodeURIComponent("بخصوص طلبك: "+(a.choice||""))}">رد بالبريد</a>`:""}${a.phone?`<a class="btn sm ghost" href="tel:${esc(a.phone)}">اتصال</a>`:""}${a.kind!=="contact"&&state.view==="dash"?`<button class="btn sm" data-addppl="${esc(a.at)}|${esc(a.phone)}">إضافة للسجل</button>`:""}</div></td>`}</tr>`).join("")}</tbody></table></div>`;
}
function viewApps(){
  if(!state.canEdit) return `<div class="empty"><h3>الطلبات متاحة لمحرري المنصة فقط</h3></div>`;
  const rows=state.inbox.filter(a=>(!state.appSite||a.siteId===state.appSite)&&(!state.appKind||(a.kind||"member")===state.appKind)).sort((a,b)=>(b.at||"").localeCompare(a.at||""));
  return `<div class="head-row"><div><span class="eyebrow">صندوق الطلبات</span><h1 style="font-size:30px">طلبات التطوع والعضوية</h1>
    <p class="lead">الطلبات التي يرسلها الزوار من مواقع الجمعيات، ومعها رسائل نموذج التواصل. يراها محررو المنصة فقط، وتصل نسخة مشفّرة منها إلى لوحة الجمعية صاحبة الموقع.</p></div>
    <div class="filters" style="margin:0"><select class="input" id="f-app" style="width:auto"><option value="">كل الجمعيات</option>${state.sites.map(s=>`<option value="${esc(s.slug)}" ${s.slug===state.appSite?"selected":""}>${esc(s.name)}</option>`).join("")}</select>
    <select class="input" id="f-kind" style="width:auto"><option value="">كل الأنواع</option>${Object.entries(KIND_LABEL).map(([k,l])=>`<option value="${k}" ${k===state.appKind?"selected":""}>${l}</option>`).join("")}</select></div></div>
    ${rows.length?reqRows(rows,true)
    :`<div class="empty"><h3>لا توجد طلبات بعد</h3><p>عندما يملأ زائر نموذج التطوع أو العضوية أو التواصل في أي موقع جمعية، يظهر طلبه هنا.</p></div>`}`;
}
function dashOverview(){
  const s=mySite();
  if(!s) return `<div class="empty"><h3>لم تسجّل جمعية باسمك بعد</h3><p>لوحة الجمعية فيها النظام الداخلي: المالية، والمشاريع، والأعضاء والمتطوعون، والاجتماعات والمحاضر. تظهر لمسؤول الجمعية بعد تسجيلها.</p><div class="chips" style="justify-content:center">${state.canWrite?`<button class="btn primary" data-go="new">+ سجّل جمعيتك</button>`:""}<button class="btn" data-demo>جرّب النظام ببيانات تجريبية</button></div></div>`;
  const rv=reviewOf(s), nt=s.notify||{};
  const rows=state.mail.filter(m=>!state.dashKind||m.kind===state.dashKind);
  const fresh=state.mail.filter(m=>(m.at||"")>state.dashSeen).length;
  const dom = s.customDomain ? (rv.domainStatus==="connected"?`<span class="chip ok">✓ ${esc(s.customDomain)} مربوط</span>`:`<span class="chip warn">${esc(s.customDomain)}: بانتظار ضبط DNS</span>`) : `<span class="muted" style="font-size:13px">لم يُضف نطاق خاص</span>`;
  return `<div class="stcards">
      <div class="stc"><span class="k">التحقق من الجمعية</span><span class="v">${rv.verified?`<span class="chip ok">✓ موثّقة</span>`:rv.rejected?`<span class="chip bad">تحتاج استكمال</span>`:`<span class="chip warn">قيد المراجعة</span>`}</span>${rv.note?`<span class="muted" style="font-size:13px">ملاحظة المنصة: ${esc(rv.note)}</span>`:""}${!s.licenseFileId?`<span class="muted" style="font-size:13px">ارفع شهادة الترخيص من خطوة «التسجيل والتحقق» لتسريع التوثيق.</span>`:""}</div>
      <div class="stc"><span class="k">النطاق</span><span class="v domain" style="text-align:right">${esc(s.slug)}.${DOMAIN}</span>${dom}</div>
      <div class="stc"><span class="k">الاشتراك</span><span class="v">${PLANS[planKey(s)].name}</span>${planKey(s)==="free"?(can("sub")?`<button class="btn sm" data-plan-start="basic">ترقية للأساسية</button>`:`<span class="muted" style="font-size:13px">الترقية من صلاحية مالك الجمعية</span>`):planActive(s)?`<span class="chip ok">مفعّلة</span>`:`<span class="chip warn">بانتظار التفعيل</span><span class="muted" style="font-size:13px">سيتواصل معك فريق المنصة لإتمام الدفع.</span>`}</div>
      <div class="stc"><span class="k">القالب والهوية</span><span class="v">${esc((TEMPLATES.find(t=>t[0]===(s.template||"classic"))||TEMPLATES[0])[1])}</span><span class="swatch" style="width:22px;height:22px;background:${esc(s.color)}"></span></div>
      <div class="stc"><span class="k">الإشعارات</span><span class="v">${fresh?`<span class="badge">${fresh}</span> جديد منذ آخر زيارة`:"لا جديد"}</span><span class="muted" style="font-size:13px">${nt.email?`بريد الإشعارات: <span dir="ltr">${esc(nt.email)}</span>`:"لم يُحدد بريد للإشعارات"}</span></div>
    </div>
    <p class="notice" style="margin-bottom:16px"><b>تحديث مباشر:</b> كل طلب جديد يظهر هنا خلال ثوانٍ (أقل من 10 ثوانٍ) دون إعادة تحميل، ويُعلَّم كجديد. <b>إشعارات البريد:</b> ${nt.email?`في النسخة الإنتاجية يُرسل الإشعار نفسه إلى <span dir="ltr">${esc(nt.email)}</span> عن: ${["volunteer","member","contact"].filter(k=>nt[k]!==false).map(k=>KIND_LABEL[k]).join("، ")}.`:"حدّد بريد الإشعارات من خطوة «التواصل والنطاق»."} الطلبات مشفّرة ولا يفتحها إلا مالك الجمعية ومديرها.</p>
    <div class="head-row" style="margin-bottom:12px"><h2 style="font-size:20px">الطلبات والرسائل الواردة</h2>
      <select class="input" id="f-dkind" style="width:auto"><option value="">كل الأنواع</option>${Object.entries(KIND_LABEL).map(([k,l])=>`<option value="${k}" ${k===state.dashKind?"selected":""}>${l}</option>`).join("")}</select></div>
    ${rows.length?reqRows(rows,false,state.dashSeen):`<div class="empty"><h3>لا توجد طلبات بعد</h3><p>تصلك هنا طلبات التطوع والعضوية ورسائل نموذج التواصل من موقع جمعيتك.</p></div>`}`;
}
