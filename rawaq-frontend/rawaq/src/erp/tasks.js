/* رواق · src/erp/tasks.js — المالك: الشخص الثاني */
/* ---------- tasks ---------- */
function viewTasks(s){
  const T=state.org.tasks||[], me=meId(), all=can("team"), td=today();
  const scope=state.tkScope||(all?"all":"mine"), who=state.tkWho||"";
  let list=T.filter(t=>scope==="all"?true:scope==="mine"?t.to===me:t.by===me); if(who) list=list.filter(t=>t.to===who);
  const people=staffMembers(s); wantNames(people.map(m=>m.id).concat(T.map(t=>t.by)));
  const ed=state.tkEdit?T.find(t=>t.id===state.tkEdit)||{}:{};
  const form=state.tkForm||state.tkEdit?`<form class="erp-form" data-ops="task"><h3>${state.tkEdit?"تعديل مهمة":"مهمة جديدة"}</h3>
    <div class="row3"><div class="field" style="grid-column:span 2"><label for="tk-t">المهمة</label><input class="input" id="tk-t" required value="${esc(ed.title||"")}"></div><div class="field"><label for="tk-to">المكلّف</label><select class="input" id="tk-to">${people.map(m=>`<option value="${esc(m.id)}" ${m.id===(ed.to||me)?"selected":""}>${esc(nameOf(m.id))} (${ROLE_LABEL[m.role]})</option>`).join("")}</select></div></div>
    <div class="row3"><div class="field"><label for="tk-d">الموعد</label><input class="input" id="tk-d" type="date" value="${esc(ed.due||"")}"></div><div class="field"><label for="tk-p">الأولوية</label><select class="input" id="tk-p">${opt(TK_PR,ed.pri||"متوسطة")}</select></div><div class="field"><label for="tk-pj">المشروع</label><select class="input" id="tk-pj"><option value="">بدون</option>${progTitles(s).map(t=>`<option ${t===ed.project?"selected":""}>${esc(t)}</option>`).join("")}</select></div></div>
    <div class="field"><label for="tk-n">التفاصيل</label><textarea class="input" id="tk-n">${esc(ed.note||"")}</textarea></div>
    <div class="chips"><button class="btn primary" type="submit">حفظ</button>${state.tkEdit&&(ed.by===me||all)?`<button type="button" class="btn ghost danger" data-tkdel="${esc(ed.id)}">حذف</button>`:""}<button type="button" class="btn ghost" data-tkx>إلغاء</button></div></form>`:"";
  const col=st=>{ const L=list.filter(t=>t.status===st).sort((a,b)=>(a.due||"9").localeCompare(b.due||"9"));
    return `<div class="kcol"><div class="kcol-h"><span class="chip ${TK_CLS[st]}">${st}</span><b class="num">${L.length}</b></div>${L.map(t=>{ const late=t.due&&t.due<td&&t.status!=="منجزة";
      return `<div class="kcard ${late?"late":""}"><button type="button" class="linkbtn" data-tkedit="${esc(t.id)}"><b>${esc(t.title)}</b></button>
        <div class="chips"><span class="chip ${PR_CLS[t.pri]||""}">${esc(t.pri)}</span>${t.due?`<span class="chip ${late?"bad":""} num">${esc(t.due)}</span>`:""}${t.project?`<span class="chip">${esc(t.project)}</span>`:""}</div>
        <span class="muted" style="font-size:12.5px">إلى ${esc(nameOf(t.to))} · من ${esc(nameOf(t.by))}</span>
        ${t.to===me||t.by===me||all?`<select class="input" data-tkst="${esc(t.id)}" aria-label="حالة ${esc(t.title)}">${opt(TK_ST,t.status)}</select>`:""}</div>`; }).join("")}</div>`; };
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">جدول المهام</h2><button class="btn primary" data-tknew>+ مهمة</button></div>
    <div class="fbar"><div class="field"><label for="f-tks">العرض</label><select class="input" id="f-tks">${[["mine","مهامي"],["byme","أسندتُها لغيري"],...(all?[["all","كل المهام"]]:[])].map(([k,l])=>`<option value="${k}" ${k===scope?"selected":""}>${l}</option>`).join("")}</select></div>
      ${scope!=="mine"?`<div class="field"><label for="f-tkw">الموظف</label><select class="input" id="f-tkw"><option value="">الكل</option>${people.map(m=>`<option value="${esc(m.id)}" ${m.id===who?"selected":""}>${esc(nameOf(m.id))}</option>`).join("")}</select></div>`:""}</div>
    ${form}<div class="kanban">${TK_ST.map(col).join("")}</div></div>`; }
