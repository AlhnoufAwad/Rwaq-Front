/* رواق · src/public/home.js — المالك: الشخص الأول */
/* ---------- views ---------- */
function vChip(s){ const rv=reviewOf(s); return rv.verified?`<span class="chip ok">✓ موثّقة</span>`:rv.rejected?`<span class="chip bad">تحتاج استكمال</span>`:`<span class="chip warn">قيد التحقق</span>`; }
function viewHome(){
  const list=state.sites.filter(s=>(!state.cat||s.category===state.cat)&&(!state.q||(s.name+s.slug+s.city).includes(state.q)));
  const loading=state.mode==="loading";
  const verified=state.sites.filter(s=>reviewOf(s).verified).length;
  const invite = !state.canEdit && state.canWrite && state.uid && !mySite() && !loading;
  return `<div class="head-row"><div><span class="eyebrow">لوحة المنصة</span><h1 style="font-size:30px">مواقع الجمعيات</h1>
    <p class="lead">كل جمعية تحصل على موقع فرعي بنطاق خاص يعرض تعريفها وبرامجها، ويستقبل طلبات التطوع والعضوية، وينشر تقارير الحوكمة والإفصاح.</p></div>
    <div class="meta"><span><b>${state.sites.length}</b> موقع</span><span><b>${verified}</b> موثّقة</span>${state.canEdit?`<span><b>${state.inbox.length}</b> طلب وارد</span>`:""}</div></div>
    ${state.mode==="offline"?`<p class="notice" style="margin-bottom:16px"><b>وضع المعاينة:</b> البيانات أمثلة ولا تُحفظ. افتح الصفحة من رابطها المنشور لتُحفظ المواقع والطلبات.</p>`:""}
    ${invite?`<div class="notice cta-row" style="margin-bottom:16px"><span><b>تدير جمعية أهلية؟</b> سجّلها وأنشئ موقعها خلال دقائق، ثم تتحقق المنصة من ترخيصها.</span><button class="btn primary sm" data-go="new">سجّل جمعيتك</button></div>`:""}
    <div class="filters"><input class="input" id="f-q" placeholder="ابحث باسم الجمعية أو النطاق أو المدينة" value="${esc(state.q)}">
      <select class="input" id="f-cat" style="flex:0 1 180px"><option value="">كل المجالات</option>${CATEGORIES.map(c=>`<option ${c===state.cat?"selected":""}>${c}</option>`).join("")}</select></div>
    ${loading?`<div class="empty"><h3>جارٍ تحميل المواقع…</h3></div>`:
     list.length?`<div class="grid">${list.map(siteCard).join("")}</div>`:
     `<div class="empty"><h3>${state.sites.length?"لا توجد نتائج مطابقة":"لا توجد مواقع بعد"}</h3><p>${state.sites.length?"غيّر كلمة البحث أو المجال.":"أنشئ أول موقع جمعية: املأ بياناتها وشاهد الموقع يتشكل أمامك."}</p>${(state.canEdit||invite)&&!state.sites.length?`<button class="btn primary" data-go="new">${state.canEdit?"+ إنشاء موقع جمعية":"+ سجّل جمعيتك"}</button>`:""}</div>`}`;
}
function siteCard(s){
  const apps=state.inbox.filter(a=>a.siteId===s.slug).length;
  const del=state.confirmDel===s.slug;
  const canDel=roleFor(s)==="owner";
  return `<article class="card" style="--site:${esc(s.color)};--site2:${esc(s.color2||s.color)}"><div class="band"></div><div class="body">
    <div class="card-top">${assetUrl(s.logoId)?`<img class="card-logo" src="${esc(assetUrl(s.logoId))}" alt="" data-hide>`:`<span class="card-logo ph">${esc((s.name||"ج").replace(/^جمعية\s*/,"")[0]||"ج")}</span>`}<div class="domain">${esc(addrOf(s))}</div></div><h3>${esc(s.name)}</h3>
    <div class="chips"><span class="chip">${esc(s.category)}</span><span class="chip">${esc(s.city||s.region)}</span>${vChip(s)}${state.canEdit?`<span class="chip">${PLANS[planKey(s)].name.replace("الخطة ","").replace("خطة ","")}</span>`:""}${isMine(s)?`<span class="chip ok">جمعيتي</span>`:""}${s.example?`<span class="chip ex">مثال</span>`:""}</div>
    <div class="meta"><span><b>${(s.programs||[]).filter(p=>p.title).length}</b> برامج</span><span><b>${(s.news||[]).filter(n=>n.title).length}</b> أخبار</span><span><b>${(s.docs||[]).filter(d=>d.title).length}</b> تقارير</span>${state.canEdit?`<span><b>${apps}</b> طلبات</span>`:""}</div></div>
    <div class="foot"><button class="btn sm primary" data-open="${esc(s.slug)}">فتح الموقع</button></div></article>`;
}
function viewSite(){
  const s=state.sites.find(x=>x.slug===state.slug);
  if(!s) return `<div class="empty"><h3>${state.mode==="loading"?"جارٍ التحميل…":"لم نجد هذا الموقع"}</h3><button class="btn" data-go="home">العودة إلى المواقع</button></div>`;
  return `<div class="head-row"><button class="btn ghost" data-go="home">→ كل المواقع</button></div>${renderSite(s,state.siteTab)}`;
}
/* ---------- partners marquee ---------- */
function partnersHtml(){ const P=(state.plat.partners||[]).filter(p=>p.name); if(!P.length) return "";
  const item=p=>{ const logo=assetUrl(p.logo), inner=logo?`<img src="${esc(logo)}" alt="${esc(p.name)}" loading="lazy">`:`<span class="pt-ini">${esc(p.name.replace(/^(شركة|مؤسسة|مجموعة|صندوق)\s*/,"").trim()[0]||"ر")}</span><span class="pt-name">${esc(p.name)}</span>`;
    const u=safeUrl(p.url); return u?`<a class="pt" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(p.name)}">${inner}</a>`:`<span class="pt" title="${esc(p.name)}">${inner}</span>`; };
  const row=P.map(item).join("");
  return `<section class="lp-sec partners" aria-label="شركاؤنا"><span class="eyebrow">شركاؤنا</span><h2>شركاء النجاح</h2><p class="lead" style="text-align:center;justify-self:center">نفخر بثقة جهات رائدة تدعم القطاع غير الربحي</p>
    <div class="marquee"><div class="mq-track" style="--n:${P.length}"><div class="mq-set">${row}</div><div class="mq-set" aria-hidden="true">${row}</div></div></div></section>`; }
