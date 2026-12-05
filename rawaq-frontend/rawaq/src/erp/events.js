/* رواق · src/erp/events.js — المالك: الشخص الثاني */
/* ---------- events ---------- */
function viewEvents(s){
  const E=(state.org.events||[]).slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")), td=today();
  const ym=state.evMonth||td.slice(0,7), [Y,M]=ym.split("-").map(Number), first=new Date(Y,M-1,1), days=new Date(Y,M,0).getDate(), lead=(first.getDay()+1)%7;
  const cells=[]; for(let i=0;i<lead;i++) cells.push(`<div class="cal-c off"></div>`);
  for(let d=1;d<=days;d++){ const ds=`${ym}-${String(d).padStart(2,"0")}`, ev=E.filter(e=>e.date===ds); cells.push(`<div class="cal-c ${ds===td?"today":""}"><b>${d}</b>${ev.map(e=>`<button type="button" class="cal-e ${e.pub?"pub":""}" data-evedit="${esc(e.id)}" title="${esc(e.title)}">${esc(e.title)}</button>`).join("")}</div>`); }
  const ed=state.evEdit?E.find(e=>e.id===state.evEdit)||{}:{};
  const form=state.evForm||state.evEdit?`<form class="erp-form" data-ops="ev"><h3>${state.evEdit?"تعديل فعالية":"فعالية جديدة"}</h3>
    <div class="row3"><div class="field"><label for="ev-t">العنوان</label><input class="input" id="ev-t" required value="${esc(ed.title||"")}"></div><div class="field"><label for="ev-ty">النوع</label><select class="input" id="ev-ty">${opt(EV_TYPES,ed.type||"فعالية عامة")}</select></div><div class="field"><label for="ev-o">المسؤول</label><input class="input" id="ev-o" value="${esc(ed.owner||"")}"></div></div>
    <div class="row3"><div class="field"><label for="ev-d">التاريخ</label><input class="input" id="ev-d" type="date" required value="${esc(ed.date||td)}"></div><div class="field"><label for="ev-tm">الوقت</label><input class="input" id="ev-tm" type="time" value="${esc(ed.time||"")}"></div><div class="field"><label for="ev-l">المكان</label><input class="input" id="ev-l" value="${esc(ed.location||"")}"></div></div>
    <div class="field"><label for="ev-ds">الوصف</label><textarea class="input" id="ev-ds">${esc(ed.desc||"")}</textarea></div>
    <label class="check" for="ev-p"><input type="checkbox" id="ev-p" ${ed.pub?"checked":""}><span>نشرها في صفحة «الفعاليات» بموقع الجمعية</span></label>
    <div class="chips"><button class="btn primary" type="submit">حفظ</button>${state.evEdit?(state.confirmEv?`<button type="button" class="btn danger" data-evdel2="${esc(ed.id)}">تأكيد الحذف</button>`:`<button type="button" class="btn ghost danger" data-evdel>حذف</button>`):""}<button type="button" class="btn ghost" data-evx>إلغاء</button></div></form>`:"";
  const mPrev=new Date(Y,M-2,1), mNext=new Date(Y,M,1), fmtM=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">جدول الفعاليات</h2><button class="btn primary" data-evnew>+ فعالية</button></div>${form}
    <div class="cal-head"><button class="btn sm ghost" data-evm="${fmtM(mPrev)}">→ الشهر السابق</button><b>${MONTHS[M-1]} ${Y}</b><button class="btn sm ghost" data-evm="${fmtM(mNext)}">الشهر التالي ←</button></div>
    <div class="cal"><div class="cal-w">السبت</div><div class="cal-w">الأحد</div><div class="cal-w">الاثنين</div><div class="cal-w">الثلاثاء</div><div class="cal-w">الأربعاء</div><div class="cal-w">الخميس</div><div class="cal-w">الجمعة</div>${cells.join("")}</div>
    <div class="boxed"><h3>القادمة</h3>${E.filter(e=>e.date>=td).length?`<div class="tbl-wrap"><table><thead><tr><th>التاريخ</th><th>الفعالية</th><th>النوع</th><th>المكان</th><th>المسؤول</th><th>في الموقع</th></tr></thead><tbody>${E.filter(e=>e.date>=td).map(e=>`<tr><td class="num">${esc(e.date)}${e.time?" "+esc(e.time):""}</td><td><button type="button" class="linkbtn" data-evedit="${esc(e.id)}">${esc(e.title)}</button></td><td>${esc(e.type)}</td><td>${esc(e.location||"—")}</td><td>${esc(e.owner||"—")}</td><td>${e.pub?`<span class="chip ok">منشورة</span>`:"—"}</td></tr>`).join("")}</tbody></table></div>`:`<p class="muted">لا توجد فعاليات قادمة.</p>`}</div></div>`; }
async function publishEvents(){ const s=mySite(); if(!can("publish")) return;
  const pub=(state.org.events||[]).filter(e=>e.pub).map(e=>({title:e.title,date:e.date,time:e.time,location:e.location,type:e.type,desc:e.desc}));
  await publishPatch(s,d=>{ d.events=pub; }); }
