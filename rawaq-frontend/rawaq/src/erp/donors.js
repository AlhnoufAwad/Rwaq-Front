/* رواق · src/erp/donors.js — المالك: الشخص الثاني */
/* ---------- donors: registry + what each donor funded and how much ----------
   التبرع يُربط بالمتبرع من:
   - العمليات المالية (إيراد) اللي فيها حقل «المتبرع»
   - سندات القبض: اسم الدافع
   والمتبرع الجديد ينضاف للسجل تلقائياً أول ما يُكتب اسمه في عملية أو سند أو ملف استيراد. */
const DONOR_TYPES=["فرد","جهة"];
const donorsList=()=>{ const D=state.erp.donors||(state.erp.donors={list:[]}); if(!Array.isArray(D.list)) D.list=[]; return D.list; };
const donorKey=n=>impNorm(n||"");
function findDonor(name){ const k=donorKey(name); return k?donorsList().find(d=>donorKey(d.name)===k):null; }
/* يضيف المتبرع إذا ما كان موجود، ويكمّل بياناته الناقصة. يرجع المتبرع */
function ensureDonor(name,extra={}){
  name=String(name||"").trim(); if(!name) return null;
  let d=findDonor(name);
  if(!d){ d={id:rid(),name,type:extra.type||(/جمعية|مؤسسة|شركة|وزارة|مركز|صندوق|بنك|مصرف|هيئة|برنامج/.test(name)?"جهة":"فرد"),phone:"",email:"",city:"",note:"",at:nowIso()}; donorsList().push(d); }
  ["type","phone","email","city","note"].forEach(k=>{ if(extra[k]&&!d[k]) d[k]=String(extra[k]).trim(); });
  return d;
}
/* كل تبرعات المتبرع: من العمليات المباشرة ومن سندات القبض */
function donationsOf(d){
  const k=donorKey(d.name), out=[];
  (state.erp.fin.tx||[]).forEach(t=>{ if(t.type!=="in") return;
    const fromRcv=String(t.id).startsWith("v:r:");
    if((!fromRcv&&donorKey(t.donor)===k)||(fromRcv&&donorKey(t.note)===k)) out.push(t); });
  return out.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
}
function donorStats(d){
  const L=donationsOf(d), y=String(thisYear()), total=L.reduce((a,t)=>a+(+t.amount||0),0);
  const byProj={}; L.forEach(t=>{ const k=t.project||t.campaign||"عام"; byProj[k]=(byProj[k]||0)+(+t.amount||0); });
  return {L,total,year:L.filter(t=>(t.date||"").startsWith(y)).reduce((a,t)=>a+(+t.amount||0),0),count:L.length,last:L[0]&&L[0].date||"",byProj};
}

function viewDonors(s){
  const gate=Fin.gate(); if(gate) return gate;
  const D=donorsList(), y=thisYear(), q=impNorm(state.donQ||""), ft=state.donT||"";
  const rows=D.map(d=>({d,st:donorStats(d)})).filter(r=>(!ft||r.d.type===ft)&&(!q||impNorm(r.d.name+" "+(r.d.phone||"")+" "+(r.d.city||"")).includes(q))).sort((a,b)=>b.st.total-a.st.total);
  const all=D.map(d=>donorStats(d)), totY=all.reduce((a,x)=>a+x.year,0), active=all.filter(x=>x.year>0).length, top=rows[0];
  const open=state.donOpen&&D.find(d=>d.id===state.donOpen);
  if(open) return viewDonor(s,open);
  const E=state.donEdit, ed=E&&E!=="new"?D.find(d=>d.id===E):null, v=ed||{};
  const form=E?`<form class="erp-form" data-ops="donor" data-id="${esc(ed?ed.id:"")}"><h3>${ed?"تعديل بيانات "+esc(ed.name):"متبرع جديد"}</h3>
    <div class="row3"><div class="field"><label for="dn-n">الاسم</label><input class="input" id="dn-n" required value="${esc(v.name||"")}"></div>
      <div class="field"><label for="dn-t">النوع</label><select class="input" id="dn-t">${opt(DONOR_TYPES,v.type||"فرد")}</select></div>
      <div class="field"><label for="dn-c">المدينة</label><input class="input" id="dn-c" value="${esc(v.city||"")}"></div></div>
    <div class="row3"><div class="field"><label for="dn-p">الجوال</label><input class="input" id="dn-p" inputmode="tel" dir="ltr" value="${esc(v.phone||"")}"></div>
      <div class="field"><label for="dn-e">البريد</label><input class="input" id="dn-e" type="email" dir="ltr" value="${esc(v.email||"")}"></div>
      <div class="field"><label for="dn-no">ملاحظات</label><input class="input" id="dn-no" value="${esc(v.note||"")}"></div></div>
    <div class="chips"><button class="btn primary" type="submit">حفظ</button><button type="button" class="btn ghost" data-don="cancel">إلغاء</button></div></form>`:"";
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><div><h2 style="font-size:22px">المتبرعون</h2><span class="muted" style="font-size:13.5px">كل متبرع ومبالغه والمشاريع والحملات اللي دعمها. يتحدث تلقائياً من العمليات المالية وسندات القبض.</span></div>
      <div class="chips"><button class="btn" data-don="xlsx">تصدير Excel</button><button class="btn" data-imp="open">⬆ استيراد من Excel</button><button class="btn primary" data-don="new">+ متبرع</button></div></div>
    ${form}${state.imp?impPanel():""}
    <div class="kpis"><div class="kpi kpi-main"><b>${sar(totY)}</b><span>تبرعات ${y}</span></div><div class="kpi"><b>${num(D.length)}</b><span>متبرع في السجل</span></div>
      <div class="kpi"><b>${num(active)}</b><span>تبرّع هذا العام</span></div><div class="kpi"><b>${top&&top.st.total?esc(top.d.name):"—"}</b><span>الأكثر عطاءً${top&&top.st.total?" · "+sar(top.st.total):""}</span></div></div>
    <div class="filters"><input class="input" id="don-q" type="search" placeholder="ابحث بالاسم أو الجوال أو المدينة" value="${esc(state.donQ||"")}" aria-label="بحث في المتبرعين">
      <select class="input" id="don-t" aria-label="نوع المتبرع"><option value="">الكل</option>${DONOR_TYPES.map(t=>`<option ${t===ft?"selected":""}>${t}</option>`).join("")}</select></div>
    ${rows.length?`<div class="tbl-wrap"><table><thead><tr><th>المتبرع</th><th>النوع</th><th>إجمالي تبرعاته</th><th>${y}</th><th>عدد التبرعات</th><th>آخر تبرع</th><th>دعم</th><th></th></tr></thead><tbody>
      ${rows.map(({d,st})=>`<tr><td><button type="button" class="linkbtn" data-don="open:${esc(d.id)}"><b>${esc(d.name)}</b></button>${d.city?`<div class="muted" style="font-size:12px">${esc(d.city)}</div>`:""}</td><td>${esc(d.type||"")}</td>
        <td class="num"><bdi>${sar(st.total)}</bdi></td><td class="num"><bdi>${sar(st.year)}</bdi></td><td class="num">${num(st.count)}</td><td class="num">${st.last?esc(fmtDate(st.last)):"—"}</td>
        <td>${Object.keys(st.byProj).slice(0,3).map(k=>`<span class="chip">${esc(k)}</span>`).join(" ")}${Object.keys(st.byProj).length>3?` <span class="muted">+${Object.keys(st.byProj).length-3}</span>`:""}</td>
        <td><button type="button" class="btn sm ghost" data-don="open:${esc(d.id)}">التفاصيل</button></td></tr>`).join("")}</tbody></table></div>`
      :`<div class="empty"><h3>${D.length?"ما فيه نتائج":"ما فيه متبرعين بعد"}</h3><p>${D.length?"غيّر البحث أو النوع.":"اكتب اسم المتبرع في العملية المالية أو سند القبض، أو استورد قائمة المتبرعين من Excel، وينضافون هنا تلقائياً."}</p></div>`}</div>`;
}
function viewDonor(s,d){
  const st=donorStats(d), canEdit=can("fin");
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><div><button class="btn sm ghost" data-don="back">→ كل المتبرعين</button><h2 style="font-size:22px;margin-top:6px">${esc(d.name)} <span class="chip">${esc(d.type||"")}</span></h2>
      <span class="meta">${d.phone?`<span>الجوال <b dir="ltr">${esc(d.phone)}</b></span>`:""}${d.email?`<span>البريد <b dir="ltr">${esc(d.email)}</b></span>`:""}${d.city?`<span>المدينة <b>${esc(d.city)}</b></span>`:""}${d.note?`<span>${esc(d.note)}</span>`:""}</span></div>
      ${canEdit?`<div class="chips"><button class="btn" data-don="edit:${esc(d.id)}">تعديل البيانات</button>${st.count?"":`<button class="btn ghost ${state.donDel===d.id?"danger":""}" data-don="del:${esc(d.id)}">${state.donDel===d.id?"تأكيد الحذف":"حذف"}</button>`}</div>`:""}</div>
    <div class="kpis"><div class="kpi kpi-main"><b>${sar(st.total)}</b><span>إجمالي تبرعاته</span></div><div class="kpi"><b>${sar(st.year)}</b><span>في ${thisYear()}</span></div><div class="kpi"><b>${num(st.count)}</b><span>تبرع</span></div><div class="kpi"><b>${st.last?esc(fmtDate(st.last)):"—"}</b><span>آخر تبرع</span></div></div>
    ${Object.keys(st.byProj).length?`<h3 style="margin:14px 0 6px">أعماله: وين راحت تبرعاته</h3><div class="don-proj">${Object.entries(st.byProj).sort((a,b)=>b[1]-a[1]).map(([k,v])=>{ const pct=st.total?Math.round(v/st.total*100):0;
      return `<div class="don-row"><span>${esc(k)}</span><div class="bar" role="img" aria-label="${pct}%"><i style="width:${pct}%"></i></div><b><bdi>${sar(v)}</bdi></b><span class="muted">${pct}%</span></div>`; }).join("")}</div>`:""}
    <h3 style="margin:16px 0 6px">سجل التبرعات</h3>
    ${st.count?`<div class="tbl-wrap"><table><thead><tr><th>التاريخ</th><th>المبلغ</th><th>البند</th><th>المشروع / الحملة</th><th>الطريقة</th><th>المرجع</th><th>البيان</th></tr></thead><tbody>
      ${st.L.map(t=>`<tr><td class="num">${esc(fmtDate(t.date))}</td><td class="num"><bdi>${sar(t.amount)}</bdi></td><td>${esc(t.cat)}</td><td>${esc([t.project,t.campaign].filter(Boolean).join(" / ")||"عام")}</td><td>${esc(t.method||"")}</td><td>${esc(t.ref||"")}</td><td>${esc(String(t.id).startsWith("v:r:")?"":t.note||"")}</td></tr>`).join("")}</tbody></table></div>`
      :`<div class="empty"><p>ما فيه تبرعات مسجلة باسمه بعد.</p></div>`}</div>`;
}

async function donClick(ds,t){
  const [a,id]=String(ds.don).split(":");
  if(a==="new"){ state.donEdit="new"; state.imp=null; render(); return true; }
  if(a==="cancel"){ state.donEdit=null; render(); return true; }
  if(a==="open"){ state.donOpen=id; state.donDel=null; render(); window.scrollTo(0,0); return true; }
  if(a==="back"){ state.donOpen=null; state.donEdit=null; render(); return true; }
  if(a==="edit"){ state.donOpen=null; state.donEdit=id; render(); return true; }
  if(a==="del"){ if(state.donDel!==id){ state.donDel=id; render(); return true; }
    const d=donorsList().find(x=>x.id===id); state.erp.donors.list=donorsList().filter(x=>x.id!==id); state.donDel=null; state.donOpen=null;
    if(await saveOrg("حذف المتبرع "+(d?d.name:""))) toast("حُذف"); render(); return true; }
  if(a==="xlsx"){ await donExport(); return true; }
  return false;
}
async function donorSubmit(f){
  const g=x=>($("#"+x)?.value||"").trim(), id=f.dataset.id, name=g("dn-n");
  if(!name){ toast("اكتب اسم المتبرع"); return; }
  const dup=findDonor(name); if(dup&&dup.id!==id){ toast("هذا المتبرع موجود في السجل"); return; }
  const data={name,type:g("dn-t"),city:g("dn-c"),phone:g("dn-p"),email:g("dn-e"),note:g("dn-no")};
  let d=id&&donorsList().find(x=>x.id===id), old=d?d.name:"";
  if(d){ Object.assign(d,data,{updatedAt:nowIso()});
    /* إذا تغيّر الاسم، نحدّث الاسم في العمليات المرتبطة عشان ما تنفصل تبرعاته */
    if(old&&donorKey(old)!==donorKey(name)) (state.erp.fin.tx||[]).forEach(t=>{ if(!String(t.id).startsWith("v:")&&donorKey(t.donor)===donorKey(old)) t.donor=name; }); }
  else { d=Object.assign({id:rid(),at:nowIso()},data); donorsList().push(d); }
  if(await saveOrg((id?"تعديل بيانات المتبرع ":"إضافة المتبرع ")+name)){ state.donEdit=null; toast("حُفظ"); }
  render();
}
async function donExport(){
  let X; try{ X=await loadXlsx(); }catch(_){ toast("تعذّر تحميل أداة Excel. تأكد من الإنترنت"); return; }
  const s=mySite()||{}, y=thisYear();
  const sum=[["المتبرع","النوع","الجوال","البريد","المدينة","إجمالي تبرعاته",`تبرعات ${y}`,"عدد التبرعات","آخر تبرع","المشاريع والحملات"]]
    .concat(donorsList().map(d=>{ const st=donorStats(d); return [d.name,d.type||"",d.phone||"",d.email||"",d.city||"",st.total,st.year,st.count,st.last,Object.entries(st.byProj).map(([k,v])=>`${k}: ${v}`).join(" | ")]; }));
  const det=[["المتبرع","التاريخ","المبلغ","البند","المشروع","الحملة","الطريقة","المرجع"]];
  donorsList().forEach(d=>donationsOf(d).forEach(t=>det.push([d.name,t.date,+t.amount||0,t.cat,t.project||"",t.campaign||"",t.method||"",t.ref||""])));
  const wb=X.utils.book_new(); wb.Workbook={Views:[{RTL:true}]};
  const a=X.utils.aoa_to_sheet(sum); a["!cols"]=[24,8,14,24,14,16,14,12,12,50].map(w=>({wch:w})); X.utils.book_append_sheet(wb,a,"المتبرعون");
  const b=X.utils.aoa_to_sheet(det); b["!cols"]=[24,12,12,18,22,22,12,14].map(w=>({wch:w})); X.utils.book_append_sheet(wb,b,"التبرعات");
  await impDownload(new Blob([X.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),`${s.slug||"rawaq"}-المتبرعون-${today()}.xlsx`,"نُزّل الملف");
}
