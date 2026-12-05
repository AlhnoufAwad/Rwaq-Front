/* رواق · src/ui/print.js — المالك: مشترك (واجهة — لا يُعدَّل إلا باتفاق) */
/* ---------- printable documents (PDF via the browser's print dialog) ---------- */
const PRINT_CSS=`@page{size:A4;margin:16mm 14mm}*{box-sizing:border-box}body{font-family:"IBM Plex Sans Arabic","Segoe UI",Tahoma,sans-serif;color:#2D3536;font-size:12.5px;line-height:1.75;margin:0}
.ph{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #697C70;padding-bottom:10px;margin-bottom:14px}.ph img{height:44px}.ph .t{text-align:end}.ph h1{font-family:Amiri,serif;font-size:22px;margin:0;color:#2D3536}.ph small{color:#697C70}
h2{font-family:Amiri,serif;font-size:17px;margin:18px 0 6px;color:#2D3536;border-inline-start:4px solid #98AA9D;padding-inline-start:8px}table{width:100%;border-collapse:collapse;margin:6px 0 12px;font-size:11.5px}
th{background:#F2EFE2;color:#2D3536;font-weight:700}th,td{border:1px solid #D8DDD3;padding:5px 7px;text-align:start;vertical-align:top}td.n{direction:ltr;text-align:end;font-variant-numeric:tabular-nums}
.pf{margin-top:18px;border-top:1px solid #D8DDD3;padding-top:8px;color:#697C70;font-size:10.5px;display:flex;justify-content:space-between}
.lt{max-width:170mm;margin:0 auto}.lt .meta{display:flex;justify-content:space-between;color:#55625B;margin-bottom:22px}.lt .to{font-weight:700;margin-bottom:4px}.lt .sub{font-weight:700;margin:14px 0}.lt p{margin:0 0 10px;text-align:justify}.lt .sig{margin-top:40px;display:grid;justify-items:end;gap:2px}
.art h3{font-size:14px;margin:14px 0 4px}.art .lg-n{color:#697C70;margin-inline-end:8px}.art ul{margin:0;padding-inline-start:20px}`;
function printDoc(title,bodyHtml,dir){ const html=`<!doctype html><html lang="ar" dir="${dir||"rtl"}"><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Amiri:wght@400;700&display=swap"><style>${PRINT_CSS}</style></head><body>${bodyHtml}</body></html>`;
  const f=document.createElement("iframe"); f.setAttribute("aria-hidden","true"); f.style.cssText="position:fixed;bottom:0;left:0;width:1px;height:1px;border:0;opacity:0"; document.body.appendChild(f);
  const d=f.contentDocument; d.open(); d.write(html); d.close(); state.lastPrintHtml=html;
  setTimeout(()=>{ try{ f.contentWindow.focus(); f.contentWindow.print(); toast("اختر «حفظ بصيغة PDF» من نافذة الطباعة"); }catch(_){ toast("تعذّرت الطباعة في هذا العرض؛ افتح المنصة من رابطها المباشر"); } setTimeout(()=>f.remove(),120000); },800); }
const printHead=(title,sub)=>`<div class="ph"><img src="${LOGO_DARK}" alt="رواق"><div class="t"><h1>${esc(title)}</h1><small>${esc(sub||"")}</small></div></div>`;
const printFoot=()=>`<div class="pf"><span>منصة رواق لمواقع الجمعيات الأهلية</span><span>${esc(fmtDate(today()))}</span></div>`;
const PDF_TITLE={fin:"التقرير المالي",people:"الأعضاء والمتطوعون",meet:"الاجتماعات",all:"بيانات النظام الداخلي",log:"سجل الأنشطة",adminlog:"سجل الإدارة",acct:"الدفاتر المحاسبية",full:"كل بيانات الجمعية",adminall:"تقرير جميع الجمعيات"};
function exportPdf(kind){ const s=(kind==="adminlog"||kind==="adminall"?null:mySite())||{slug:"rawaq-admin",name:"إدارة المنصة"};
  const cell=v=>typeof v==="number"?`<td class="n">${v.toLocaleString("en-US",{maximumFractionDigits:2})}</td>`:`<td>${esc(v??"")}</td>`;
  const body=sheetsFor(kind,s).map(([name,rows])=>{ const hi=rows.findIndex(r=>r&&r.length>1&&r.every(x=>typeof x==="string"&&x)); const pre=hi>0?rows.slice(0,hi).filter(r=>r&&r.length&&r[0]).map(r=>`<p><b>${esc(r[0])}</b></p>`).join(""):"";
    const head=rows[hi<0?0:hi]||[], data=rows.slice((hi<0?0:hi)+1).filter(r=>r&&r.length);
    return `<h2>${esc(name)}</h2>${pre}<table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${data.map(r=>`<tr>${head.map((_,i)=>cell(r[i])).join("")}</tr>`).join("")||`<tr><td colspan="${head.length||1}">لا توجد بيانات</td></tr>`}</tbody></table>`; }).join("");
  printDoc((PDF_TITLE[kind]||"تقرير")+" · "+s.name, printHead(PDF_TITLE[kind]||"تقرير",s.name)+body+printFoot()); }
function addPdfBtns(root){ (root||app).querySelectorAll("[data-xlsx]").forEach(b=>{ const n=b.nextElementSibling; if(n&&n.dataset&&n.dataset.pdf!==undefined) return;
  const p=document.createElement("button"); p.type="button"; p.className=b.className.replace(/\bprimary\b/,"").trim(); p.dataset.pdf=b.dataset.xlsx; p.textContent="تصدير PDF"; b.after(p); }); }
