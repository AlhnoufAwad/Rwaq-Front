/* رواق · src/public/site-render.js — المالك: الشخص الأول */
/* ---------- subsite renderer ---------- */
function siteTabs(s, preview){
  const hid=s.hidden||[];
  const t=SITE_TABS.filter(([k])=> k==="home" || !hid.includes(k));
  (s.pages||[]).forEach((p,i)=>{ if(p.title) t.push(["pg"+i,p.title]); });
  return t;
}
function nImg(n){ const u=newsImgs(n)[0]; return u?`<img src="${esc(u)}" alt="" data-hide>`:""; }
function nCard(n){ return `<article class="ncard">${nImg(n)}<div class="in"><time>${fmtDate(n.date)}</time><h3>${esc(n.title)}</h3><p>${esc(trunc(n.body,140))}</p></div></article>`; }
function renderSite(s, tab, opts={}){
  s=pubView(s,opts.preview);
  const progs=(s.programs||[]).filter(p=>p.title);
  const roles=(s.volunteerRoles||[]).filter(r=>r.title);
  const mem=(s.membership||[]).filter(m=>m.type);
  const board=(s.board||[]).filter(b=>b.name);
  const docs=(s.docs||[]).filter(d=>d.title);
  const news=(s.news||[]).filter(n=>n.title).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const groups=(s.beneficiaryGroups||[]).filter(g=>g.label);
  const camps=(s.campaigns||[]).filter(c=>c.title);
  const name=s.name||"اسم الجمعية";
  const first=(name.replace(/^جمعية\s*/,"").trim()[0])||"ج";
  const tlist=siteTabs(s,opts.preview);
  if(!tlist.some(([k])=>k===tab)) tab="home";
  const tabs=tlist.map(([k,l])=>`<button data-stab="${k}" aria-current="${k===tab}">${esc(l)}</button>`).join("");
  const rv=reviewOf(s);
  const vb = rv.verified ? `<span class="vbadge ok">✓ موثّقة من منصة رواق${rv.at?" بتاريخ "+esc(String(rv.at).slice(0,10)):""}</span>` : `<span class="vbadge">بانتظار تحقق المنصة من الترخيص</span>`;
  const licenseBox = `<div class="license"><div class="seal"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></div>
    <div>مسجّلة لدى المركز الوطني لتنمية القطاع غير الربحي برقم <b class="num">${esc(s.license||"—")}</b><br><span class="muted">الجهة المشرفة فنياً: ${esc(s.supervisor||"—")}</span><br>${vb}</div></div>`;
  const logoSrc=assetUrl(s.logoId);
  const logo=`<div class="logo${logoSrc?" has-img":""}">${logoSrc?`<img src="${esc(logoSrc)}" alt="شعار ${esc(name)}" data-fb>`:""}<span>${esc(first)}</span></div>`;
  const give=hasDonate(s);
  let body="";
  if(tab==="home"){
    body=`<section class="s-hero"><span class="eyebrow" style="color:#fff;opacity:.85">جمعية ${esc(s.category)} · ${esc(s.city||s.region)}</span>
      <h1>${esc(s.tagline||name)}</h1>${s.about?`<p>${esc(s.about)}</p>`:""}
      <div class="acts"><button class="btn" data-stab="join">تطوّع معنا</button><button class="btn alt" data-stab="join">انضم عضواً</button>${give?`<button class="btn alt" data-stab="donate">تبرّع</button>`:""}</div></section>
      <div class="stats"><div class="stat"><b>${num(s.stats?.beneficiaries)}</b><span>مستفيد</span></div><div class="stat"><b>${num(s.stats?.volunteers)}</b><span>متطوع</span></div>
      <div class="stat"><b>${progs.length}</b><span>برنامج قائم</span></div><div class="stat"><b>${esc(s.founded||"—")}</b><span>سنة التأسيس (هـ)</span></div></div>
      ${progs.length?`<section class="s-sec"><h2>أبرز البرامج</h2><div class="pgrid">${progs.slice(0,3).map(pCard).join("")}</div></section>`:""}
      ${news.length?`<section class="s-sec"><div class="sec-title"><h2>آخر الأخبار</h2><button class="btn sm" data-stab="news">كل الأخبار</button></div><div class="pgrid">${news.slice(0,3).map(nCard).join("")}</div></section>`:""}
      ${give?`<section class="s-sec"><div class="donate-cta"><div><b>ساهم في أثر الجمعية</b><p class="muted" style="font-size:14px">${esc(camps[0]?camps[0].title+": "+camps[0].desc:"تبرعك يصل عبر قنوات الجمعية الرسمية")}</p></div><button class="btn give" data-stab="donate">تبرّع الآن</button></div></section>`:""}
      <section class="s-sec">${licenseBox}</section>`;
  } else if(tab==="about"){
    body=`<section class="s-sec"><h2>عن الجمعية</h2><p>${esc(s.about||"لم يُضف نبذة بعد.")}</p>
      <div class="two"><div class="pcard"><h3>الرؤية</h3><p>${esc(s.vision||"—")}</p></div><div class="pcard"><h3>الرسالة</h3><p>${esc(s.mission||"—")}</p></div></div>
      ${(s.values||[]).length?`<div><h3 style="font-size:16px;margin-bottom:8px">قيمنا</h3><div class="vals">${s.values.map(v=>`<span>${esc(v)}</span>`).join("")}</div></div>`:""}</section>
      <section class="s-sec"><h2>بيانات الجمعية</h2><dl class="kv"><dt>المجال</dt><dd>${esc(s.category)}</dd><dt>المنطقة</dt><dd>${esc(s.region)}${s.city?" — "+esc(s.city):""}</dd>
      <dt>سنة التأسيس</dt><dd>${esc(s.founded||"—")} هـ</dd><dt>رقم الترخيص</dt><dd>${esc(s.license||"—")}</dd><dt>الجهة المشرفة</dt><dd>${esc(s.supervisor||"—")}</dd></dl></section>`;
  } else if(tab==="programs"){
    body=`<section class="s-sec"><h2>البرامج والمشاريع</h2>${progs.length?`<div class="pgrid">${progs.map(pCard).join("")}</div>`:`<p class="muted">لا توجد برامج منشورة بعد.</p>`}</section>
      ${groups.length?`<section class="s-sec"><h2>فئات المستفيدين</h2><div class="groups">${groups.map(g=>`<span><b>${num(g.count)}</b>${esc(g.label)}</span>`).join("")}</div></section>`:""}`;
  } else if(tab==="news"){
    body=`<section class="s-sec"><h2>الأخبار</h2>${news.length?`<div class="newslist">${news.map(n=>`<article class="ncard wide">${nImg(n)}<div class="in"><time>${fmtDate(n.date)}</time><h3>${esc(n.title)}</h3><div class="article">${paras(n.body)}</div>${newsImgs(n).length>1?`<div class="ngal">${newsImgs(n).slice(1).map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="" data-hide></a>`).join("")}</div>`:""}</div></article>`).join("")}</div>`:`<p class="muted">لا توجد أخبار منشورة بعد.</p>`}</section>`;
  } else if(tab==="join"){
    const sent=state.sent[s.slug];
    const form=(kind,options)=> opts.preview ? `<p class="muted" style="font-size:13px">نموذج التسجيل يعمل في الموقع المنشور.</p>` :
      (sent===kind ? `<p class="ok-msg">وصل طلبك، وسيتواصل معك فريق الجمعية.</p>` :
      `<form class="jform" data-join="${kind}"><div class="row2"><div class="field"><label for="j-${kind}-n">الاسم الكامل</label><input class="input" id="j-${kind}-n" name="n" required></div>
       <div class="field"><label for="j-${kind}-p">رقم الجوال</label><input class="input" id="j-${kind}-p" name="p" inputmode="tel" pattern="05[0-9]{8}" placeholder="05xxxxxxxx" required></div></div>
       <div class="row2"><div class="field"><label for="j-${kind}-e">البريد الإلكتروني</label><input class="input" id="j-${kind}-e" name="e" type="email"></div>
       <div class="field"><label for="j-${kind}-r">${kind==="volunteer"?"الفرصة":"نوع العضوية"}</label><select class="input" id="j-${kind}-r" name="r">${options.map(o=>`<option>${esc(o)}</option>`).join("")}</select></div></div>
       <button class="btn primary" type="submit" style="background:var(--site);border-color:var(--site);color:#fff;justify-self:start">${kind==="volunteer"?"أرسل طلب التطوع":"أرسل طلب العضوية"}</button>
       ${state.mode==="offline"?`<p class="muted" style="font-size:12.5px">وضع المعاينة: لن يُحفظ الطلب.</p>`:""}</form>`);
    body=`<section class="s-sec"><h2>فرص التطوع</h2>${roles.length?`<div class="pgrid">${roles.map(r=>`<div class="role"><div class="h">${esc(r.title)}<small>${esc(r.hours)}</small></div><p>${esc(r.desc)}</p></div>`).join("")}</div>${form("volunteer",roles.map(r=>r.title))}`:`<p class="muted">لا توجد فرص تطوع متاحة حالياً.</p>`}</section>
      <section class="s-sec"><h2>العضوية</h2>${mem.length?`<div class="tbl-wrap"><table><thead><tr><th>نوع العضوية</th><th>الاشتراك السنوي</th><th>المزايا</th></tr></thead><tbody>${mem.map(m=>`<tr><td>${esc(m.type)}</td><td class="num">${m.fee?num(m.fee)+" ر.س":"مجاناً"}</td><td>${esc(m.desc)}</td></tr>`).join("")}</tbody></table></div>${form("member",mem.map(m=>m.type))}`:`<p class="muted">باب العضوية غير مفتوح حالياً.</p>`}</section>`;
  } else if(tab==="gov"){
    const byKind={}; docs.forEach(d=>(byKind[d.kind]=byKind[d.kind]||[]).push(d));
    body=`<section class="s-sec"><h2>مجلس الإدارة</h2>${board.length?`<div class="tbl-wrap"><table><thead><tr><th>الاسم</th><th>المنصب</th></tr></thead><tbody>${board.map(b=>`<tr><td>${esc(b.name)}</td><td>${esc(b.role)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="muted">لم تُنشر بيانات المجلس بعد.</p>`}</section>
      <section class="s-sec"><h2>التقارير والإفصاحات</h2>${docs.length?`<div class="doclist">${docs.sort((a,b)=>(b.year||"").localeCompare(a.year||"")).map(d=>{ const href=assetUrl(d.fileId)||safeUrl(d.url);
        return `<div class="doc"><div class="ico">PDF</div><div class="t">${esc(d.title)}<small>${esc(d.kind)} · ${esc(d.year)}</small></div>${href?`<a class="btn sm" href="${esc(href)}" target="_blank" rel="noopener">عرض</a>`:`<span class="chip">يُتاح عند الطلب</span>`}</div>`; }).join("")}</div>`:`<p class="muted">لم تُنشر تقارير بعد.</p>`}</section>
      <section class="s-sec"><h2>بيانات الإفصاح</h2>${licenseBox}</section>`;
  } else if(tab==="events"){
    body=eventsSection(s);
  } else if(tab==="donate"){
    const dn=s.donate||{}, link=safeUrl(dn.link), iban=String(dn.iban||"").replace(/\s+/g,"").toUpperCase();
    body=`<section class="s-sec"><h2>تبرّع للجمعية</h2>${dn.intro?`<p>${esc(dn.intro)}</p>`:""}
      ${link?`<div><a class="btn give" href="${esc(link)}" target="_blank" rel="noopener">تبرّع الآن عبر بوابة الدفع</a><p class="muted" style="font-size:12.5px;margin-top:6px">تنتقل إلى صفحة الدفع الرسمية المرخصة للجمعية.</p></div>`:""}
      ${!dn.intro&&!link&&!iban&&!camps.length?`<p class="muted">لم تُضف طرق التبرع بعد.</p>`:""}</section>${donDest(s,progs,camps)}
      ${camps.length?`<section class="s-sec"><h2>الحملات القائمة</h2><div class="pgrid">${camps.map(c=>{ const g=Number(c.goal)||0, r=Number(c.raised)||0, p=g?Math.min(100,Math.round(r/g*100)):0;
        return `<div class="camp"><h3 style="font-size:16px;font-family:var(--body);font-weight:600">${esc(c.title)}</h3>${c.desc?`<p class="muted" style="font-size:14px">${esc(c.desc)}</p>`:""}
        ${g?`<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div><div class="nums"><span>${num(r)} ر.س</span><span>${p}% من ${num(g)} ر.س</span></div>`:""}</div>`; }).join("")}</div></section>`:""}
      ${iban?`<section class="s-sec"><h2>التحويل البنكي</h2><div class="bank"><dl class="kv"><dt>البنك</dt><dd>${esc(dn.bank||"—")}</dd><dt>اسم الحساب</dt><dd>${esc(dn.holder||name)}</dd></dl>
        <div class="iban">${esc(iban.replace(/(.{4})/g,"$1 ").trim())}</div><button class="btn sm" data-copy="${esc(iban)}" style="justify-self:start">نسخ رقم الآيبان</button></div></section>`:""}`;
  } else if(tab==="contact"){
    const sent=state.sent[s.slug];
    const cform = opts.preview ? `<p class="muted" style="font-size:13px">نموذج التواصل يعمل في الموقع المنشور.</p>` :
      (sent==="contact" ? `<p class="ok-msg">وصلت رسالتك، وسيرد عليك فريق الجمعية.</p>` :
      `<form class="jform" data-join="contact"><div class="row2"><div class="field"><label for="c-n">الاسم الكامل</label><input class="input" id="c-n" name="n" required></div>
       <div class="field"><label for="c-p">رقم الجوال</label><input class="input" id="c-p" name="p" inputmode="tel" pattern="05[0-9]{8}" placeholder="05xxxxxxxx" required></div></div>
       <div class="row2"><div class="field"><label for="c-e">البريد الإلكتروني</label><input class="input" id="c-e" name="e" type="email"></div>
       <div class="field"><label for="c-r">الموضوع</label><select class="input" id="c-r" name="r">${SUBJECTS.map(o=>`<option>${esc(o)}</option>`).join("")}</select></div></div>
       <div class="field"><label for="c-m">الرسالة</label><textarea class="input" id="c-m" name="m" maxlength="800" required></textarea></div>
       <button class="btn primary" type="submit" style="background:var(--site);border-color:var(--site);color:#fff;justify-self:start">أرسل الرسالة</button>
       ${state.mode==="offline"?`<p class="muted" style="font-size:12.5px">وضع المعاينة: لن تُحفظ الرسالة.</p>`:""}</form>`);
    body=`<section class="s-sec"><h2>تواصل معنا</h2><dl class="kv"><dt>الهاتف</dt><dd class="num" style="text-align:right">${esc(s.contact?.phone||"—")}</dd><dt>البريد</dt><dd style="direction:ltr;text-align:right">${esc(s.contact?.email||"—")}</dd><dt>العنوان</dt><dd>${esc(s.contact?.address||"—")}</dd></dl></section>
      <section class="s-sec"><h2>راسلنا</h2>${cform}</section>`;
  } else if(tab.startsWith("pg")){
    const p=(s.pages||[])[+tab.slice(2)]||{};
    body=`<section class="s-sec"><h2>${esc(p.title)}</h2><div class="article">${paras(p.body)||`<p class="muted">لا يوجد محتوى بعد.</p>`}</div></section>`;
  }
  const pl = opts.preview ? PLANS[planKey(s)] : effPlan(s);
  const tpl = pl.templates.includes(s.template) ? s.template : "classic";
  const fs=siteFonts(s);
  return `<div class="frame t-${esc(tpl)}${s.font?" has-font":""}${s.color2?" has-c2":""}" style="--site:${esc(s.color||COLORS[0])};--site2:${esc(s.color2||s.color||COLORS[0])};${fs[0]?`--sh:'${esc(fs[0])}';--sb:'${esc(fs[1])}'`:""}">
    <div class="chrome"><div class="dots"><i></i><i></i><i></i></div><div class="addr">https://${esc(addrOf(s))}</div></div>
    <header class="s-head">${logo}<div class="s-name">${esc(name)}<small>ترخيص رقم ${esc(s.license||"—")}</small></div><nav class="s-nav" data-scope="${opts.preview?"preview":"site"}">${tabs}</nav></header>
    <div data-scope="${opts.preview?"preview":"site"}">${body}</div>
    <footer class="s-foot"><span>© 2026 ${esc(name)}${opts.preview?"":` · <button type="button" class="linkbtn staff-link" data-login="${esc(s.slug)}">دخول الموظفين</button>`}</span><span>مسجلة برقم ${esc(s.license||"—")}${pl.brand?" · صُمّم عبر رواق":""}</span></footer></div>`;
}
function pCard(p){ const has=p.progress!==undefined&&p.progress!=="", pr=Math.max(0,Math.min(100,Number(p.progress)||0));
  return `<div class="pcard"><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
  ${has?`<div class="bar" role="progressbar" aria-valuenow="${pr}" aria-valuemin="0" aria-valuemax="100" aria-label="نسبة الإنجاز"><i style="width:${pr}%"></i></div><span class="muted" style="font-size:12.5px">الإنجاز ${pr}%${p.status?" · "+esc(p.status):""}</span>`:(p.status?`<span class="muted" style="font-size:12.5px">${esc(p.status)}</span>`:"")}
  <div class="chips">${p.beneficiaries?`<span class="chip">${num(p.beneficiaries)} مستفيد</span>`:""}${p.location?`<span class="chip">الموقع: ${esc(p.location)}</span>`:""}</div></div>`; }

/* =====================================================================
   Identity, news galleries, governance, events, tasks, chat, shared
   documents, per-member access, association login and full export
   ===================================================================== */
const FONT_SETS={"":["","","افتراضي القالب"],plex:["IBM Plex Sans Arabic","IBM Plex Sans Arabic","واضح وعصري"],tajawal:["Tajawal","Tajawal","حديث وخفيف"],cairo:["Cairo","Cairo","هندسي متوازن"],kufi:["Reem Kufi","Cairo","كوفي مميز"],naskh:["Amiri","IBM Plex Sans Arabic","رسمي بخط نسخ"]};
const siteFonts=s=>FONT_SETS[s.font||""]||FONT_SETS[""];
/* ---------- public events tab ---------- */
function eventsSection(s){ const E=(s.events||[]).slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")), td=today();
  const card=e=>{ const d=new Date((e.date||td)+"T12:00:00"); return `<div class="evc"><div class="evd"><b>${d.getDate()||""}</b><span>${MONTHS[d.getMonth()]||""}</span></div><div><h3>${esc(e.title)}</h3><p class="muted" style="margin:0;font-size:13.5px">${esc(e.type||"")}${e.time?" · "+esc(e.time):""}${e.location?" · "+esc(e.location):""}</p>${e.desc?`<p style="margin:4px 0 0">${esc(e.desc)}</p>`:""}</div></div>`; };
  const up=E.filter(e=>(e.date||"")>=td), past=E.filter(e=>(e.date||"")<td).reverse().slice(0,6);
  return `<section class="s-sec"><h2>الفعاليات القادمة</h2>${up.length?`<div class="evlist">${up.map(card).join("")}</div>`:`<p class="muted">لا توجد فعاليات قادمة حالياً.</p>`}</section>${past.length?`<section class="s-sec"><h2>فعاليات سابقة</h2><div class="evlist">${past.map(card).join("")}</div></section>`:""}`; }
