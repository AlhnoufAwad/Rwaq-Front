/* رواق · src/erp/messages.js — المالك: الشخص الثاني */
/* ---------- internal messaging and orders ---------- */
const toMe=m=>m.to==="u:"+meId()||m.to==="r:"+myRole();
const toLabel=to=>!to?"—":to.startsWith("u:")?nameOf(to.slice(2)):"قسم: "+(ROLE_LABEL[to.slice(2)]||to);
const newMsgs=()=>(state.org.msgs||[]).filter(m=>toMe(m)&&m.status==="جديد").length;
function recipOptions(s,sel){ const me=meId();
  const people=staffMembers(s).filter(m=>m.id!==me).map(m=>[`u:${m.id}`,`${nameOf(m.id)} (${ROLE_LABEL[m.role]})`]);
  const groups=["manager","finance","projects","editor"].map(r=>[`r:${r}`,`قسم: ${ROLE_LABEL[r]}`]);
  return groups.concat(people).map(([v,l])=>`<option value="${esc(v)}" ${v===sel?"selected":""}>${esc(l)}</option>`).join(""); }
function viewMsgs(s){
  const box=state.mbox||"in", all=state.org.msgs||[];
  const list=(box==="in"?all.filter(toMe):box==="out"?all.filter(m=>m.from===meId()):all).slice().sort((a,b)=>(b.updatedAt||b.at||"").localeCompare(a.updatedAt||a.at||""));
  wantNames(staffMembers(s).map(m=>m.id).concat(all.map(m=>m.from)));
  const compose=state.mcomp?`<form class="erp-form" data-ops="msg"><h3>مراسلة جديدة</h3>
    <div class="row3"><div class="field"><label for="ms-k">النوع</label><select class="input" id="ms-k">${opt(["رسالة","أمر داخلي"],"رسالة")}</select></div>
      <div class="field"><label for="ms-to">إلى</label><select class="input" id="ms-to" required>${recipOptions(s,"")}</select></div>
      <div class="field"><label for="ms-due">موعد التنفيذ (للأوامر)</label><input class="input" id="ms-due" type="date"></div></div>
    <div class="field"><label for="ms-sub">الموضوع</label><input class="input" id="ms-sub" required></div>
    <div class="field"><label for="ms-body">النص</label><textarea class="input" id="ms-body" required></textarea></div>
    ${uplSlot("ms")}<div class="chips"><button class="btn primary" type="submit">إرسال</button><button type="button" class="btn ghost" data-mcompx>إلغاء</button></div></form>`:"";
  const open=state.mopen&&all.find(m=>m.id===state.mopen);
  const detail=m=>`<div class="msg-open"><div class="sec-title"><div><span class="chip ${m.kind==="أمر داخلي"?"warn":""}">${esc(m.kind)}</span> <b>${esc(m.subject)}</b></div>
      ${toMe(m)||m.from===meId()?`<label class="rolesw" for="ms-st"><span>الحالة</span><select class="input" id="ms-st" data-mst="${esc(m.id)}">${opt(MSG_ST,m.status)}</select></label>`:`<span class="chip ${MSG_CLS[m.status]}">${esc(m.status)}</span>`}</div>
    <p class="muted" style="margin:0;font-size:13px">من ${esc(nameOf(m.from))} إلى ${esc(toLabel(m.to))} · ${esc(fmtAt(m.at))}${m.due?` · موعد التنفيذ <span class="num">${esc(m.due)}</span>`:""}</p>
    <p style="white-space:pre-line">${esc(m.body)}</p>${m.file?fileLink(m.file,"📎 "+m.file.name):""}
    ${(m.thread||[]).map(t=>`<div class="reply ${t.t==="ترحيل"?"fwd":""}"><b>${esc(nameOf(t.by))}</b> <span class="muted num" style="font-size:12px">${esc(fmtAt(t.at))}</span>${t.t==="ترحيل"?` <span class="chip">رحّله إلى ${esc(toLabel(t.to))}</span>`:""}<p style="margin:4px 0 0;white-space:pre-line">${esc(t.body||"")}</p></div>`).join("")}
    <form class="erp-form" data-ops="mreply" data-mid="${esc(m.id)}"><div class="field"><label for="mr-body">رد</label><textarea class="input" id="mr-body" required></textarea></div><div class="chips"><button class="btn primary sm" type="submit">إرسال الرد</button></div></form>
    <form class="erp-form" data-ops="mfwd" data-mid="${esc(m.id)}"><div class="row2"><div class="field"><label for="mf-to">ترحيل إلى</label><select class="input" id="mf-to">${recipOptions(s,"")}</select></div><div class="field"><label for="mf-note">ملاحظة الترحيل</label><input class="input" id="mf-note"></div></div><div class="chips"><button class="btn sm" type="submit">ترحيل</button></div></form></div>`;
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">المراسلات الداخلية</h2>${state.mcomp?"":`<button class="btn primary" data-mcomp>+ مراسلة أو أمر داخلي</button>`}</div>
    <div class="steps sub">${[["in","الوارد"],["out","الصادر"],...(can("team")?[["all","كل المراسلات"]]:[])].map(([k,l])=>`<button type="button" data-mbox="${k}" aria-current="${box===k}">${l}${k==="in"&&newMsgs()?` <span class="badge">${newMsgs()}</span>`:""}</button>`).join("")}</div>
    ${compose}${open?detail(open):""}
    ${list.length?`<div class="tbl-wrap"><table><thead><tr><th>النوع</th><th>الموضوع</th><th>من</th><th>إلى</th><th>آخر تحديث</th><th>الحالة</th></tr></thead><tbody>${list.map(m=>`<tr class="${toMe(m)&&m.status==="جديد"?"new":""} clickable" data-mopen="${esc(m.id)}"><td><span class="chip ${m.kind==="أمر داخلي"?"warn":""}">${esc(m.kind)}</span></td><td><button type="button" class="linkbtn" data-mopen="${esc(m.id)}">${esc(m.subject)}</button>${(m.thread||[]).length?` <span class="muted num">(${m.thread.length})</span>`:""}</td><td>${esc(nameOf(m.from))}</td><td>${esc(toLabel(m.to))}</td><td class="num">${esc(fmtAt(m.updatedAt||m.at))}</td><td><span class="chip ${MSG_CLS[m.status]}">${esc(m.status)}</span></td></tr>`).join("")}</tbody></table></div>`
      :`<div class="empty"><p>${box==="in"?"لا توجد مراسلات واردة.":"لا توجد مراسلات."}</p></div>`}</div>`; }
