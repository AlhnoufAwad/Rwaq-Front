/* رواق · src/erp/docs.js — المالك: الشخص الثاني */
/* ---------- shared documents between members ---------- */
const docVisible=d=>d.to==="all"||d.by===meId()||d.to==="u:"+meId()||d.to==="r:"+myRole()||can("team");
function viewDocs(s){
  const D=(state.org.sdocs||[]).filter(docVisible).filter(d=>(!state.dcat||d.cat===state.dcat)&&(!state.dq||(d.name+" "+(d.note||"")).includes(state.dq)));
  wantNames(D.map(d=>d.by).concat(staffMembers(s).map(m=>m.id)));
  const toOpts=`<option value="all">كل فريق الجمعية</option>`+recipOptions(s,"");
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">المستندات المشتركة</h2></div>
    <form class="erp-form" data-ops="sdoc"><h3>رفع مستند ومشاركته</h3><div class="row3"><div class="field"><label for="sd-to">مشاركة مع</label><select class="input" id="sd-to">${toOpts}</select></div><div class="field"><label for="sd-cat">التصنيف</label><select class="input" id="sd-cat">${opt(DOC_SHARE_CATS,"خطابات رسمية")}</select></div><div class="field"><label for="sd-n">ملاحظة</label><input class="input" id="sd-n"></div></div>
      ${uplSlot("sd","المستند")}<div class="chips"><button class="btn primary" type="submit">رفع ومشاركة</button></div></form>${letterForm(s)}
    <div class="fbar"><div class="field"><label for="f-dcat">التصنيف</label><select class="input" id="f-dcat"><option value="">الكل</option>${DOC_SHARE_CATS.map(c=>`<option ${c===state.dcat?"selected":""}>${c}</option>`).join("")}</select></div><div class="field"><label for="f-dq">بحث</label><input class="input" id="f-dq" value="${esc(state.dq||"")}"></div></div>
    ${D.length?`<div class="tbl-wrap"><table><thead><tr><th>المستند</th><th>التصنيف</th><th>من</th><th>إلى</th><th>التاريخ</th><th></th></tr></thead><tbody>${D.map(d=>`<tr><td><b>${esc(d.name)}</b>${d.note?`<br><span class="muted" style="font-size:12.5px">${esc(d.note)}</span>`:""}</td><td><span class="chip">${esc(d.cat)}</span></td><td>${esc(nameOf(d.by))}</td><td>${d.to==="all"?"كل الفريق":esc(toLabel(d.to))}</td><td class="num">${esc(fmtAt(d.at))}</td>
      <td><div class="chips">${d.kind==="letter"?`<button class="btn sm" data-letter="${esc(d.id)}">عرض وطباعة</button>`:fileLink(d,"فتح")}${d.by===meId()||can("team")?(state.confirmSd===d.id?`<button class="btn sm danger" data-sddel2="${esc(d.id)}">تأكيد الحذف</button>`:`<button class="btn sm ghost danger" data-sddel="${esc(d.id)}">حذف</button>`):""}</div></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><p>ارفع الخطابات والعقود والتقارير وشاركها مع فريقك أو مع شخص أو قسم محدد.</p></div>`}
    <p class="hint">تظهر المستندات لمن شاركتها معه فقط داخل اللوحة، وتُرسل بأي صيغة PDF أو صورة أو CSV أو نص.</p></div>`; }
