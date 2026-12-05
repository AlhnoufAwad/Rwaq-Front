/* رواق · src/erp/requests.js — المالك: الشخص الثاني */
/* ---------- disbursement requests ---------- */
function viewReqs(s){
  const all=state.org.reqs||[], payer=can("pay"), mine=all.filter(r=>r.by===meId()), list=payer?all:mine;
  const cust=state.chan.filter(x=>x.type==="custody"&&x.status==="ap2"); wantNames(list.map(r=>r.by).concat(cust.map(x=>x.by)));
  const form=state.reqForm?`<form class="erp-form" data-ops="req"><h3>طلب صرف جديد</h3>
    <div class="row3"><div class="field"><label for="rq-amt">المبلغ (ر.س)</label><input class="input" id="rq-amt" type="number" min="1" step="0.01" required style="direction:ltr;text-align:right"></div>
      <div class="field"><label for="rq-cc">على حساب</label><select class="input" id="rq-cc">${ccOptions(s,"")}</select></div>
      <div class="field"><label for="rq-cat">بند المصروف</label><select class="input" id="rq-cat">${opt(EXP_CATS,"البرامج والمشاريع")}</select></div></div>
    <div class="field"><label for="rq-p">الغرض والتفاصيل</label><textarea class="input" id="rq-p" required></textarea></div>
    ${uplSlot("rq","عرض سعر أو فاتورة (اختياري)")}<div class="chips"><button class="btn primary" type="submit">رفع الطلب للمدير المالي</button><button type="button" class="btn ghost" data-reqx>إلغاء</button></div></form>`:"";
  const row=r=>{ const [l,c]=REQ_ST[r.status]||["—",""];
    return `<div class="pj"><div class="sec-title"><div><h3 style="font-size:17px;color:var(--h2)">طلب صرف رقم ${esc(r.no)} · <span class="num">${sar(r.amount)}</span></h3><span class="muted" style="font-size:12.5px">${esc(nameOf(r.by))} · ${esc(fmtAt(r.at))} · ${esc(ccLabel(r.cc))} · ${esc(r.cat)}</span></div><span class="chip ${c}">${l}</span></div>
      <p style="margin:0;white-space:pre-line">${esc(r.purpose)}</p><div class="chips">${r.file?fileLink(r.file,"📎 "+r.file.name):""}${r.payNo?`<span class="chip ok">سند صرف ${esc(r.payNo)}</span>`:""}</div>
      ${(r.trail||[]).length?`<ol class="trail">${r.trail.map(t=>`<li><span class="num">${esc(fmtAt(t.at))}</span> ${esc(nameOf(t.by))}: ${esc(t.a)}${t.note?` — «${esc(t.note)}»`:""}</li>`).join("")}</ol>`:""}
      ${state.rqNote===r.id?`<div class="field"><label for="rq-note">${state.rqNoteAct==="rej"?"سبب الرفض":"ما المطلوب استكماله؟"}</label><input class="input" id="rq-note"><div class="chips"><button class="btn sm danger" data-rqact="${state.rqNoteAct}2" data-rqid="${esc(r.id)}">تأكيد</button><button class="btn sm ghost" data-rqnotex>إلغاء</button></div></div>`
      :`<div class="chips">${payer&&r.status==="submitted"?`<button class="btn sm primary" data-rqact="ok" data-rqid="${esc(r.id)}">اعتماد</button><button class="btn sm ghost danger" data-rqact="ret" data-rqid="${esc(r.id)}">إعادة</button><button class="btn sm ghost danger" data-rqact="rej" data-rqid="${esc(r.id)}">رفض</button>`:""}
        ${payer&&r.status==="approved"?`<button class="btn sm primary" data-rqact="pay" data-rqid="${esc(r.id)}">صرف وإصدار سند صرف</button>`:""}${r.status==="returned"&&r.by===meId()?`<button class="btn sm" data-rqact="resub" data-rqid="${esc(r.id)}">إعادة الإرسال</button>`:""}</div>`}</div>`; };
  const af=state.af&&["pay","cus"].includes(state.af.kind)&&(state.af.reqId||state.af.chId)?acctForm(s,state.af.kind):"";
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">طلبات الصرف</h2>${state.reqForm?"":`<button class="btn primary" data-reqnew>+ طلب صرف</button>`}</div>
    <p class="muted" style="margin:0;font-size:13.5px">يرفع الموظف الطلب، فيعتمده المدير المالي ثم يصرفه بسند صرف يُقيَّد تلقائياً في المحاسبة.</p>
    ${form}${af}
    ${payer&&cust.length?`<div class="boxed"><h3>عهد مدراء المشاريع المعتمدة بانتظار الصرف</h3>${cust.map(x=>`<div class="sec-title" style="padding:8px 0;border-top:1px solid var(--line)"><span>${esc(x.title||"عهدة")} · ${esc(x.project)} · ${esc(nameOf(x.by))} · <b class="num">${sar(x.amount)}</b></span><button class="btn sm primary" data-chact="pay" data-chid="${esc(x.id)}">صرف العهدة</button></div>`).join("")}</div>`:""}
    ${list.length?list.slice(0,40).map(row).join(""):`<div class="empty"><p>${payer?"لا توجد طلبات صرف بعد.":"لم ترفع طلبات صرف بعد."}</p></div>`}</div>`; }
async function reqAct(act,id){
  const r=(state.org.reqs||[]).find(x=>x.id===id); if(!r) return; const tr=(a,note)=>{ r.trail=(r.trail||[]).concat([{at:nowIso(),by:meId(),a,note:note||""}]); r.updatedAt=nowIso(); };
  if(act==="ret"||act==="rej"){ state.rqNote=id; state.rqNoteAct=act; render(); const n=$("#rq-note"); n&&n.focus(); return; }
  if(act==="pay"){ state.af={kind:"pay",pre:{party:nameOf(r.by),amount:r.amount,cat:r.cat,cc:r.cc,note:"طلب صرف "+r.no},reqId:r.id}; render(); return; }
  if(act==="ok"){ r.status="approved"; tr("اعتمد الطلب"); }
  if(act==="ret2"||act==="rej2"){ const note=($("#rq-note")?.value||"").trim(); if(!note){ toast("اكتب الملاحظة"); return; } r.status=act==="ret2"?"returned":"rejected"; tr(act==="ret2"?"أعاد الطلب للاستكمال":"رفض الطلب",note); state.rqNote=null; }
  if(act==="resub"){ r.status="submitted"; tr("أعاد إرسال الطلب"); }
  if(await saveOrg(`طلب صرف رقم ${r.no}: ${r.trail.slice(-1)[0].a}`)) toast("تم"); render(); }
