/* رواق · src/public/seo.js — المالك: الشخص الأول */
/* ---------- SEO ---------- */
const SEO_PATHS={home:"/",about:"/about",programs:"/programs",news:"/news",join:"/join",donate:"/donate",contact:"/contact"};
const slugify=t=>String(t||"").trim().replace(/\s+/g,"-").replace(/[^\p{L}\p{N}-]/gu,"").slice(0,60);
function seoUrls(d){ const host=`https://${d.slug||"slug"}.${DOMAIN}`; const v=pubView(d,false);
  return [host+"/",...Object.entries(SEO_PATHS).filter(([k])=>k!=="home").map(([,p])=>host+p),...(v.pages||[]).filter(p=>p.title).map(p=>host+"/p/"+slugify(p.title)),...(v.news||[]).filter(n=>n.title).map(n=>host+"/news/"+slugify(n.title))]; }
function seoText(d){ return {t:(d.seo&&d.seo.title)||d.name||"اسم الجمعية", ds:(d.seo&&d.seo.description)||d.tagline||trunc(d.about,155)||"وصف الجمعية يظهر هنا."}; }
function updateSeoPreview(){ const d=state.draft, x=seoText(d); [["serp-t",x.t],["og-t",x.t],["serp-d",trunc(x.ds,160)],["og-d",trunc(x.ds,110)]].forEach(([id,v])=>{ const e=$("#"+id); if(e) e.textContent=v; });
  const c=$("#seo-dl"); if(c) c.textContent=String(((d.seo||{}).description||"").length); }
function seoStep(d){
  const host=`${d.slug||"slug"}.${DOMAIN}`, x=seoText(d), img=assetUrl(d.seo&&d.seo.ogImageId)||assetUrl(d.logoId), urls=seoUrls(d);
  const sitemap=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>`;
  const robots=`User-agent: *\nAllow: /\nSitemap: https://${host}/sitemap.xml`;
  return `<p class="notice">تُولَّد ملفات <span dir="ltr">sitemap.xml</span> و<span dir="ltr">robots.txt</span> تلقائياً لموقعك، وتظهر صفحاتك بروابط واضحة. أضف عنواناً ووصفاً يظهران في نتائج البحث وعند مشاركة الرابط.</p>
    ${fld("عنوان الموقع في نتائج البحث","seo.title",{ph:d.name||"اسم الجمعية",hint:"يفضّل ألا يتجاوز 60 حرفاً."})}
    ${fld("وصف الموقع","seo.description",{area:1,ph:d.tagline||"جملة أو جملتان تعرّفان بالجمعية وأثرها",hint:`بين 70 و160 حرفاً. الحالي: <b id="seo-dl">${((d.seo||{}).description||"").length}</b>`})}
    ${fld("كلمات مفتاحية","seo.keywords",{ph:"جمعية خيرية، المدينة المنورة، تبرع"})}
    ${upl("صورة المشاركة في وسائل التواصل","seo.ogImageId","image","مقاس 1200×630 يفضّل. إن لم تُرفع تُستخدم صورة الشعار.")}
    <div class="field"><div class="sec-title"><h4>كيف يظهر موقعك في البحث</h4></div>
      <div class="serp"><span class="u" dir="ltr">https://${esc(host)}</span><b id="serp-t">${esc(x.t)}</b><span id="serp-d">${esc(trunc(x.ds,160))}</span></div></div>
    <div class="field"><div class="sec-title"><h4>عند مشاركة الرابط</h4></div>
      <div class="ogcard">${img?`<img src="${esc(img)}" alt="">`:`<div class="ogph" style="background:${esc(d.color)}">${esc((d.name||"ج").slice(0,1))}</div>`}<div><span dir="ltr">${esc(host)}</span><b id="og-t">${esc(x.t)}</b><span id="og-d">${esc(trunc(x.ds,110))}</span></div></div></div>
    <div class="field"><div class="sec-title"><h4>روابط الموقع</h4></div><ul class="urls">${urls.slice(0,14).map(u=>`<li dir="ltr">${esc(decodeURI(u))}</li>`).join("")}</ul></div>
    <details class="rep"><summary>الملفات المولّدة تلقائياً</summary><pre dir="ltr" class="code-box">${esc(sitemap)}</pre><pre dir="ltr" class="code-box">${esc(robots)}</pre></details>`;
}
