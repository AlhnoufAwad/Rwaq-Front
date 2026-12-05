/* رواق · src/erp/projects.js — المالك: الشخص الثاني */
/* ---------- execution plan & files ---------- */
function viewPlan(s,title){
  const acts=plansFor(title), edit=can("projects"), n=acts.length, done=acts.filter(a=>a.status==="مكتمل").length, pct=n?Math.round(done/n*100):0, td=today();
  const late=a=>a.end&&a.end<td&&a.status!=="مكتمل";
  const ed=state.actEdit?acts.find(a=>a.id===state.actEdit)||{}:{};
  const form=edit&&(state.actForm||state.actEdit)?`<form class="erp-form" data-ops="act" data-pj="${esc(title)}"><h3>${state.actEdit?"تعديل نشاط":"إضافة نشاط"}</h3>
    <div class="row2"><div class="field"><label for="ac-t">النشاط</label><input class="input" id="ac-t" required value="${esc(ed.title||"")}"></div><div class="field"><label for="ac-o">المسؤول</label><input class="input" id="ac-o" value="${esc(ed.owner||"")}" placeholder="الاسم أو الجهة"></div></div>
    <div class="row3"><div class="field"><label for="ac-s">تاريخ البدء</label><input class="input" id="ac-s" type="date" value="${esc(ed.start||"")}"></div><div class="field"><label for="ac-e">تاريخ الانتهاء</label><input class="input" id="ac-e" type="date" value="${esc(ed.end||"")}"></div>
      <div class="field"><label for="ac-st">الحالة</label><select class="input" id="ac-st">${opt(ACT_ST,ed.status||"لم يبدأ")}</select></div></div>
    <div class="field"><label for="ac-n">ملاحظة</label><input class="input" id="ac-n" value="${esc(ed.note||"")}"></div>
    <div class="chips"><button class="btn primary" type="submit">حفظ</button><button type="button" class="btn ghost" data-actx>إلغاء</button></div></form>`:"";
  return `<div class="kpis">${ACT_ST.map(k=>`<div class="kpi"><b>${acts.filter(a=>a.status===k).length}</b><span>${k}</span></div>`).join("")}<div class="kpi ${acts.some(late)?"neg":""}"><b>${acts.filter(late).length}</b><span>متأخر عن موعده</span></div></div>
    <div class="boxed"><div class="sec-title"><h3>نسبة الإنجاز حسب الأنشطة المكتملة: ${pct}%</h3><div class="chips">${edit?`<button class="btn sm" data-actnew>+ إضافة نشاط</button>`:""}${edit&&n?`<button class="btn sm" data-actpub="${esc(title)}" data-v="${pct}">اعتماد ${pct}% في الموقع</button>`:""}</div></div>
      <div class="bar"><i style="width:${pct}%"></i></div></div>
    ${form}
    ${n?`<div class="tbl-wrap"><table><thead><tr><th>#</th><th>النشاط</th><th>المسؤول</th><th>البدء</th><th>الانتهاء</th><th>الحالة</th><th>ملاحظة</th>${edit?"<th></th>":""}</tr></thead><tbody>
      ${acts.map((a,i)=>`<tr class="${late(a)?"late":""}"><td class="num">${i+1}</td><td><b>${esc(a.title)}</b></td><td>${esc(a.owner||"—")}</td><td class="num">${esc(a.start||"—")}</td><td class="num">${esc(a.end||"—")}${late(a)?` <span class="chip bad">متأخر</span>`:""}</td>
        <td>${edit?`<select class="input" data-actst="${esc(a.id)}" data-pj="${esc(title)}" aria-label="حالة ${esc(a.title)}" style="width:auto">${opt(ACT_ST,a.status)}</select>`:`<span class="chip ${ACT_CLS[a.status]||""}">${esc(a.status)}</span>`}</td><td class="msg">${esc(a.note||"")}</td>
        ${edit?`<td><div class="chips"><button class="btn sm ghost" data-actedit="${esc(a.id)}">تعديل</button>${state.confirmAct===a.id?`<button class="btn sm danger" data-actdel2="${esc(a.id)}" data-pj="${esc(title)}">تأكيد الحذف</button>`:`<button class="btn sm ghost danger" data-actdel="${esc(a.id)}">حذف</button>`}</div></td>`:""}</tr>`).join("")}</tbody></table></div>`
      :`<div class="empty"><p>${edit?"أضف أنشطة الخطة التنفيذية بتواريخها ومسؤوليها، وتابع حالة كل نشاط هنا.":"لم تُضف الخطة التنفيذية بعد."}</p></div>`}`; }
async function addProjectFile(){
  const title=state.pj, f=takeUpl("pjf"); if(!title||!f) return;
  const L=(state.org.pfiles[title]=state.org.pfiles[title]||[]);
  L.unshift({id:rid(),name:f.name,fileId:f.fileId,cat:$("#pjf-cat")?.value||"أخرى",at:nowIso(),by:meId()});
  if(await saveOrg(`رفع ملف «${f.name}» لمشروع ${title}`)) toast("أُضيف الملف للمشروع"); render(); }
function viewFiles(s,title){
  const L=(state.org.pfiles||{})[title]||[], att=state.chan.filter(x=>x.project===title&&x.file); wantNames(L.map(f=>f.by).concat(att.map(x=>x.by)));
  return `${can("projects")?`<div class="boxed"><div class="row2"><div class="field"><label for="pjf-cat">تصنيف الملف</label><select class="input" id="pjf-cat">${opt(FILE_CATS,"عقد")}</select></div>${uplSlot("pjf","الملف")}</div></div>`:""}
    ${L.length?`<div class="tbl-wrap"><table><thead><tr><th>الملف</th><th>التصنيف</th><th>رُفع بواسطة</th><th>التاريخ</th><th></th></tr></thead><tbody>${L.map(f=>`<tr><td><b>${esc(f.name)}</b></td><td><span class="chip">${esc(f.cat)}</span></td><td>${esc(nameOf(f.by))}</td><td class="num">${esc(fmtAt(f.at))}</td>
      <td><div class="chips">${fileLink(f,"فتح")}${can("projects")?(state.confirmPf===f.id?`<button class="btn sm danger" data-pfdel2="${esc(f.id)}">تأكيد الحذف</button>`:`<button class="btn sm ghost danger" data-pfdel="${esc(f.id)}">حذف</button>`):""}</div></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><p>ارفع عقد المشروع وعروض الأسعار والتقارير والصور هنا لتبقى في مكان واحد.</p></div>`}
    ${att.length?`<div class="boxed"><h3>مرفقات من قناة مدير المشروع</h3><ul class="clist">${att.map(x=>`<li class="ok">${fileLink(x.file,x.file.name||"مرفق")} <span class="muted" style="font-size:12.5px">${CH_TYPE[x.type]} · ${esc(fmtAt(x.at))}</span></li>`).join("")}</ul></div>`:""}`; }
function viewProjDetail(s,title){
  const isPm=myRole()==="pm", tabs=isPm?[["plan","الخطة التنفيذية"],["chan","القناة"]]:[["plan","الخطة التنفيذية"],["files","ملفات المشروع"],["chan","قناة مدير المشروع"]];
  if(!tabs.some(t=>t[0]===state.pjt)) state.pjt="plan";
  const pend=state.chan.filter(x=>x.project===title&&((x.status==="submitted"&&can("ap1"))||(x.status==="ap1"&&can("ap2")))).length;
  const pm=(state.org.pmap||{})[title];
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><div>${isPm?"":`<button class="btn sm ghost" data-pjback>→ كل المشاريع</button>`}<h2 style="font-size:22px;margin-top:6px">${esc(title)}</h2>${pm&&!isPm?`<span class="muted" style="font-size:13.5px">مدير المشروع: ${esc(nameOf(pm))}</span>`:""}</div></div>
    <div class="steps sub">${tabs.map(([k,l])=>`<button type="button" data-pjt="${k}" aria-current="${state.pjt===k}">${l}${k==="chan"&&pend?` <span class="badge">${pend}</span>`:""}</button>`).join("")}</div>
    ${state.pjt==="files"?viewFiles(s,title):state.pjt==="chan"?viewChan(s,title):viewPlan(s,title)}</div>`; }
function viewMyProjects(s){
  const P=myProjects();
  if(!isDemoish()&&!state.chanReady) return `<div class="empty"><h3>جارٍ تحميل مشاريعك…</h3></div>`;
  if(!P.length) return `<div class="empty"><h3>لم يُسند إليك مشروع بعد</h3><p>عندما يسندك مسؤول المشاريع إلى مشروع، تظهر هنا خطته التنفيذية وقناة التواصل معه.</p></div>`;
  if(!P.includes(state.pj)) state.pj=P[0];
  return `${P.length>1?`<div class="chips" style="margin-bottom:10px">${P.map(t=>`<button class="btn sm ${t===state.pj?"primary":""}" data-pjopen="${esc(t)}">${esc(t)}</button>`).join("")}</div>`:""}${viewProjDetail(s,state.pj)}`; }
