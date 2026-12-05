/* رواق · src/erp/letters.js — المالك: الشخص الثاني */
/* ---------- letters written as text ---------- */
function letterHtml(s,L){ const hr=(state.org.hr||{})[L.by]||{}, logo=assetUrl(s.logoId);
  return `<div class="lt"><div class="ph">${logo?`<img src="${esc(logo)}" alt="">`:`<img src="${LOGO_DARK}" alt="">`}<div class="t"><h1>${esc(s.name)}</h1><small>ترخيص رقم ${esc(s.license||"—")}</small></div></div>
    <div class="meta"><span>الرقم: <bdi>${esc(L.ref||"—")}</bdi></span><span>التاريخ: ${esc(fmtDate(L.date||today()))}</span></div>
    <div class="to">${esc(L.recipient||"")}</div><div>المحترم</div><p style="margin-top:12px">السلام عليكم ورحمة الله وبركاته، وبعد:</p>
    <div class="sub">الموضوع: ${esc(L.name||"")}</div>${String(L.body||"").split(/\n+/).filter(x=>x.trim()).map(x=>`<p>${esc(x)}</p>`).join("")}
    <p>وتقبلوا خالص التحية والتقدير،</p><div class="sig"><b>${esc(nameOf(L.by))}</b><span>${esc(hr.title||ROLE_LABEL[(mySite().team||[]).find(m=>m.id===L.by)?.role]||"")}</span><span>${esc(s.name)}</span></div>
    <div class="pf"><span>${esc([s.contact?.phone,s.contact?.email,s.contact?.address].filter(Boolean).join(" · "))}</span><span><bdi>${esc(L.ref||"")}</bdi></span></div></div>`; }
function letterForm(s){ const toOpts=`<option value="all">كل فريق الجمعية</option>`+recipOptions(s,"");
  return `<form class="erp-form" data-ops="sletter"><h3>كتابة خطاب</h3><p class="hint" style="margin:0">اكتب الخطاب نصاً، ويُحفظ في المستندات بترويسة الجمعية ورقم صادر تلقائي، وتطبعه أو تحفظه PDF متى احتجت.</p>
    <div class="row3"><div class="field"><label for="lt-to">إلى</label><input class="input" id="lt-to" required placeholder="سعادة مدير عام ..."></div><div class="field"><label for="lt-sub">الموضوع</label><input class="input" id="lt-sub" required></div><div class="field"><label for="lt-share">مشاركة مع</label><select class="input" id="lt-share">${toOpts}</select></div></div>
    <div class="field"><label for="lt-body">نص الخطاب</label><textarea class="input letter-ta" id="lt-body" required rows="9" placeholder="اكتب نص الخطاب هنا. كل فقرة في سطر."></textarea></div>
    <div class="chips"><button class="btn primary" type="submit">حفظ الخطاب</button><button type="button" class="btn" data-ltprev>معاينة وطباعة</button></div></form>`; }
