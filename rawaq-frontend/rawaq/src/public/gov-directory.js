/* رواق · src/public/gov-directory.js — المالك: الشخص الأول */
/* platform-wide directory: every association's published governance */
function viewGovDir(){
  const rows=state.sites.filter(s=>s.name).map(s=>{ const d=(s.docs||[]).filter(x=>x.title), pol=d.filter(x=>x.policy||x.kind==="السياسات والإجراءات").length, yr=d.map(x=>x.year).filter(Boolean).sort().pop()||"—";
    return `<tr><td><b>${esc(s.name)}</b><div class="domain">${esc(addrOf(s))}</div></td><td>${vChip(s)}</td><td class="num">${(s.board||[]).filter(b=>b.name).length}</td><td class="num">${d.length}</td><td class="num">${pol}</td><td class="num">${esc(yr)}</td><td><button class="btn sm" data-govsite="${esc(s.slug)}">صفحة الحوكمة</button></td></tr>`; }).join("");
  return `<div class="head-row"><div><span class="eyebrow">الشفافية</span><h1 style="font-size:30px">الحوكمة والشفافية في الجمعيات</h1><p class="lead">ما تنشره كل جمعية من مجلس إدارة وسياسات وتقارير. كل جمعية تتحكم بالكامل فيما تنشره من لوحتها الداخلية.</p></div></div>
    ${rows?`<div class="tbl-wrap"><table><thead><tr><th>الجمعية</th><th>التوثيق</th><th>أعضاء المجلس</th><th>المستندات</th><th>السياسات</th><th>أحدث تقرير</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="empty"><h3>لا توجد جمعيات بعد</h3></div>`}`; }
