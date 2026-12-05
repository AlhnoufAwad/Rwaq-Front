/* رواق · src/public/legal.js — المالك: الشخص الأول */
/* ---------- official documents ---------- */
function legalArticles(body){ const out=[]; let cur=null; String(body||"").split(/\n+/).map(l=>l.trim()).filter(Boolean).forEach(l=>{ if(l.startsWith("## ")){ cur={h:l.slice(3),p:[]}; out.push(cur); } else { if(!cur){ cur={h:"",p:[]}; out.push(cur); } cur.p.push(l); } }); return out; }
function legalBodyHtml(d){ const A=legalArticles(d.body);
  return `<ol class="lg-toc">${A.filter(a=>a.h).map((a,i)=>`<li><a href="#" data-lgjump="${i}">${esc(a.h)}</a></li>`).join("")}</ol>
    ${A.map((a,i)=>`<section class="lg-art" id="lg-a${i}">${a.h?`<h3><span class="lg-n">المادة ${i+1}</span>${esc(a.h)}</h3>`:""}${a.p.length>1?`<ul>${a.p.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:a.p.map(x=>`<p>${esc(x)}</p>`).join("")}</section>`).join("")}`; }
function viewLegal(){
  const k=state.slug, d=k&&legalDoc(k);
  if(!d) return portalHead("المستندات الرسمية","سياسات وأحكام منصة رواق","كل ما يحكم استخدام المنصة والعلاقة بينها وبين الجمعيات والمستخدمين، في مكان واحد.")+
    `<div class="lg-grid">${LEGAL_DEFAULT.map(x=>{ const y=legalDoc(x.k); return `<button type="button" class="lg-card" data-legal="${x.k}"><span class="lg-ic" aria-hidden="true">§</span><b>${esc(y.title)}</b><span>${esc(y.sum)}</span><small><span>الإصدار</span> ${esc(y.version)} · <span>تاريخ النفاذ</span> <bdi>${esc(y.date)}</bdi></small><span class="lg-go">قراءة المستند</span></button>`; }).join("")}</div>`;
  return `<div class="chips" style="margin-bottom:12px"><button class="btn sm ghost" data-go="legal">→ كل المستندات</button></div>
    <article class="lg-doc" dir="rtl" lang="ar"><header class="lg-band"><img src="${LOGO_CREAM}" alt="رواق"><div><span>منصة رواق لمواقع الجمعيات الأهلية</span><h1>${esc(d.title)}</h1></div></header>
      <dl class="lg-meta"><div><dt>الإصدار</dt><dd>${esc(d.version)}</dd></div><div><dt>تاريخ النفاذ</dt><dd><bdi>${esc(d.date)}</bdi></dd></div><div><dt>الجهة المصدرة</dt><dd>إدارة منصة رواق</dd></div></dl>
      <div class="lg-body"><h2 class="lg-toc-h">المحتويات</h2>${legalBodyHtml(d)}</div>
      <footer class="lg-foot"><p>النص العربي هو النص المعتمد عند الاختلاف في التفسير.</p><div class="chips"><button class="btn primary" data-legalpdf="${d.k}">طباعة / PDF</button>${d.file?fileLink(d.file,"تحميل النسخة الموقّعة (PDF)"):""}</div></footer></article>`; }
