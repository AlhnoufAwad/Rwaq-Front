/* رواق · src/erp/backoffice.js — المالك: الشخص الثاني */
/* ---------- internal back-office: administration & finance (private to the association) ---------- */
const INC_CATS=["تبرعات","اشتراكات الأعضاء","منح ودعم حكومي","شراكات ورعايات","إيرادات أخرى"];
const EXP_CATS=["البرامج والمشاريع","رواتب ومكافآت","إيجار وتشغيل","تسويق وجمع تبرعات","مصروفات إدارية","مصروفات أخرى"];
const PAY_METHODS=["تحويل بنكي","بطاقة","نقدي","شيك"];
const PJ_STATUS=["مخطط","قيد التنفيذ","مكتمل","متوقف"];
const MEET_TYPES=["مجلس الإدارة","الجمعية العمومية"];
const MONTHS=["ينا","فبر","مار","أبر","ماي","يون","يول","أغس","سبت","أكت","نوف","ديس"];
const erpBlank=()=>({fin:{tx:[],opening:{amount:0,date:"",bank:""}},people:{members:[],vols:[]},proj:{items:{},list:[]},meet:{list:[]},cfg:{setupDone:false},donors:{list:[]}});
state.erp=erpBlank(); state.dtab="over"; state.erpForm=null; state.confirmErp=null; state.fy=""; state.fcat=""; state.fpj=""; state.fcp=""; state.fm=""; state.ffrom=""; state.fto="";
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const sar=n=>`${(Number(n)||0).toLocaleString("en-US",{maximumFractionDigits:2})} ر.س`;
const thisYear=()=>String(new Date().getFullYear());
const sumTx=(arr,type)=>arr.filter(t=>t.type===type).reduce((a,t)=>a+(Number(t.amount)||0),0);
async function loadErp(){
  if(state.mode!=="db"||!state.uid) return;
  if(!state.demo) state.erp=erpBlank();
  for(const k of ["fin","people","proj","meet","cfg"]){
    try{ const sn=await db.doc(`data/users/${state.uid}/${k}`).get(); if(sn.exists) state.erp[k]=Object.assign(erpBlank()[k],clone(sn.data())); }catch(_){}
  }
  state.erpLoaded=true; refresh();
}
async function saveErp(k,label){ return saveOrg(label||ERP_LABEL[k]||"تحديث النظام الداخلي"); }
async function saveSite(s, mutate){
  const d=clone(s); delete d._id; mutate(d); d.updatedAt=new Date().toISOString();
  try{ if(state.demo){ state.demoSite=Object.assign(d,{_id:"__demo"}); }
    else if(state.mode==="db") await db.doc("sites/"+s._id).set(d);
    else { const i=state.sites.findIndex(x=>x._id===s._id); if(i>=0) state.sites[i]=Object.assign(d,{_id:s._id}); }
    return true; }catch(e){ toast("تعذّر تحديث الموقع"); return false; }
}
const delBtn=path=>`<button type="button" class="btn sm ghost danger" data-erpdel="${esc(path)}">${state.confirmErp===path?"تأكيد الحذف":"حذف"}</button>`;
function erpKpis(s){
  if(Fin.remote&&(Fin.ensure(),Fin.status!=="ready")) return Fin.status==="error"?Fin.gate():`<div class="kpis" aria-busy="true">${"<div class='kpi skel-kpi'></div>".repeat(6)}</div>`;
  const F=state.erp.fin.tx, y=thisYear(), yr=F.filter(t=>(t.date||"").startsWith(y));
  const bal=(Number((state.erp.fin.opening||{}).amount)||0)+sumTx(F,"in")-sumTx(F,"out");
  const act=state.erp.people.members.filter(m=>String(m.paidYear||"")>=y).length;
  const hrs=state.erp.people.vols.reduce((a,v)=>a+(Number(v.hours)||0),0);
  const run=(s.programs||[]).filter(p=>p.title&&p.status==="قيد التنفيذ").length;
  const tile=(tab,v,l,cls="")=>`<button type="button" class="kpi ${cls}" data-dtab="${tab}"><b>${v}</b><span>${l}</span></button>`;
  return `<div class="kpis">${tile("fin",sar(bal),"الرصيد الحالي"+((state.erp.fin.opening||{}).amount?"":" · بدون رصيد افتتاحي"),bal<0?"neg":"")}${tile("fin",sar(sumTx(yr,"in")),`إيرادات ${y}`)}${tile("fin",sar(sumTx(yr,"out")),`مصروفات ${y}`)}
    ${tile("people",act,"عضو اشتراكه ساري")}${tile("people",num(hrs),"ساعة تطوع")}${tile("proj",run,"مشروع قيد التنفيذ")}</div>
    <div class="cta-row" style="margin:-4px 0 16px"><span class="muted" style="font-size:13.5px">ملف واحد فيه التقرير المالي والعمليات والمشاريع والأعضاء والمتطوعون والاجتماعات.</span>${can("fin")?`<div class="chips"><button class="btn" data-swopen>⚙ إعداد النظام الداخلي</button><button class="btn" data-xlsx="all">تصدير كل البيانات (Excel)</button></div>`:""}</div>`;
}
function viewFin(s){
  const gate=Fin.gate(); if(gate) return gate;
  const F=state.erp.fin.tx;
  const years=[...new Set(F.map(t=>(t.date||"").slice(0,4)).filter(Boolean).concat([thisYear()]))].sort().reverse();
  const y=years.includes(state.fy)?state.fy:years[0];
  const yr=F.filter(t=>(t.date||"").startsWith(y));
  const rows=yr.filter(t=>(!state.fcat||(t.type+"|"+t.cat)===state.fcat)&&(!state.fpj||(state.fpj==="__none"?!t.project:t.project===state.fpj))&&(!state.fcp||(state.fcp==="__none"?!t.campaign:t.campaign===state.fcp))&&(!state.fm||t.method===state.fm)&&(!state.ffrom||(t.date||"")>=state.ffrom)&&(!state.fto||(t.date||"")<=state.fto)).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const op=Number((state.erp.fin.opening||{}).amount)||0, inc=sumTx(yr,"in"), exp=sumTx(yr,"out"), bal=op+sumTx(F,"in")-sumTx(F,"out");
  const byM=MONTHS.map((_,i)=>{ const mm=String(i+1).padStart(2,"0"); const t=yr.filter(x=>(x.date||"").slice(5,7)===mm); return [sumTx(t,"in"),sumTx(t,"out")]; });
  const mx=Math.max(1,...byM.flat());
  const cats=(type,list)=>{ const v=list.map(c=>[c,yr.filter(t=>t.type===type&&t.cat===c).reduce((a,t)=>a+(+t.amount||0),0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]); const m=Math.max(1,...v.map(x=>x[1]));
    return v.length?v.map(([c,a])=>`<div class="cbar"><span>${esc(c)}</span><span class="t"><i style="width:${Math.round(a/m*100)}%;background:${type==="in"?"var(--accent)":"var(--cerulean)"}"></i></span><b class="num">${sar(a)}</b></div>`).join(""):`<p class="muted" style="font-size:13.5px">لا توجد عمليات.</p>`; };
  const progs=progTitles(s), camps=(s.campaigns||[]).filter(c=>c.title).map(c=>c.title);
  const catOpts=`<optgroup label="إيرادات">${INC_CATS.map(c=>`<option value="in|${c}">${c}</option>`).join("")}</optgroup><optgroup label="مصروفات">${EXP_CATS.map(c=>`<option value="out|${c}">${c}</option>`).join("")}</optgroup>`;
  const form = state.erpForm==="tx" ? `<form class="erp-form" data-erp="tx"><h3>تسجيل عملية مالية</h3>
    <div class="row3"><div class="field"><label for="tx-date">التاريخ</label><input class="input" id="tx-date" name="date" type="date" value="${today()}" required></div>
      <div class="field"><label for="tx-cat">البند</label><select class="input" id="tx-cat" name="cat">${catOpts}</select></div>
      <div class="field"><label for="tx-amt">المبلغ (ر.س)</label><input class="input" id="tx-amt" name="amount" type="number" min="0.01" step="0.01" required style="direction:ltr;text-align:right"></div></div>
    <div class="row3"><div class="field"><label for="tx-pj">المشروع</label><input class="input" id="tx-pj" name="project" list="tx-pj-l" placeholder="عام، أو اختر مشروع، أو اكتب مشروع جديد"><datalist id="tx-pj-l">${progs.map(p=>`<option value="${esc(p)}">`).join("")}</datalist><span class="hint">المشروع الجديد ينضاف تلقائياً لقائمة المشاريع</span></div>
      <div class="field"><label for="tx-cp">الحملة (للتبرعات)</label><select class="input" id="tx-cp" name="campaign"><option value="">بدون حملة</option>${camps.map(c=>`<option>${esc(c)}</option>`).join("")}</select></div>
      <div class="field"><label for="tx-m">طريقة الدفع</label><select class="input" id="tx-m" name="method">${PAY_METHODS.map(m=>`<option>${m}</option>`).join("")}</select></div></div>
    <div class="row3"><div class="field"><label for="tx-don">المتبرع (للإيرادات)</label><input class="input" id="tx-don" name="donor" list="tx-don-l" placeholder="اختياري: فرد أو جهة"><datalist id="tx-don-l">${donorsList().map(d=>`<option value="${esc(d.name)}">`).join("")}</datalist></div><div class="field"><label for="tx-ref">رقم السند أو الإيصال</label><input class="input" id="tx-ref" name="ref"></div><div class="field"><label for="tx-note">البيان</label><input class="input" id="tx-note" name="note"></div></div>
    <div class="chips"><button class="btn primary" type="submit">حفظ العملية</button><button type="button" class="btn ghost" data-erpform="">إلغاء</button></div></form>` : "";
  const pj=progs.map(p=>{ const b=Number((state.erp.proj.items[p]||{}).budget)||0, sp=F.filter(t=>t.type==="out"&&t.project===p).reduce((a,t)=>a+(+t.amount||0),0);
    return `<tr><td>${esc(p)}</td><td class="num">${b?sar(b):"—"}</td><td class="num">${sar(sp)}</td><td class="num">${b?sar(b-sp):"—"}</td><td>${b?`<div class="bar" style="min-width:90px"><i style="width:${Math.min(100,Math.round(sp/b*100))}%;background:${sp>b?"var(--danger)":"var(--accent)"}"></i></div>`:""}</td></tr>`; }).join("");
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">المالية</h2>
      <div class="chips"><select class="input" id="f-fy" style="width:auto">${years.map(x=>`<option ${x===y?"selected":""}>${x}</option>`).join("")}</select>
      <button class="btn" data-xlsx="fin">تصدير Excel</button><button class="btn" data-imp="open">⬆ استيراد من Excel</button><button class="btn primary" data-erpform="tx">+ تسجيل عملية</button></div></div>
    ${form}${impPanel()}
    <div class="kpis"><div class="kpi kpi-main ${bal<0?"neg":""}"><b>${sar(bal)}</b><span>الرصيد الحالي</span><small>${op?`منه رصيد افتتاحي ${sar(op)}${(state.erp.fin.opening||{}).date?` بتاريخ ${esc(fmtDate(state.erp.fin.opening.date))}`:""}`:`<button type="button" class="linkbtn" data-swopen>أضف الرصيد الافتتاحي</button>`}</small></div>
      <div class="kpi"><b>${sar(inc)}</b><span>إيرادات ${y}</span></div><div class="kpi"><b>${sar(exp)}</b><span>مصروفات ${y}</span></div>
      <div class="kpi ${inc-exp<0?"neg":""}"><b>${sar(inc-exp)}</b><span>صافي ${y}</span></div></div>
    <div class="boxed"><div class="sec-title"><h3>الإيرادات والمصروفات الشهرية ${y}</h3><span class="legend"><span><i style="background:var(--accent)"></i>إيرادات</span><span><i style="background:var(--cerulean)"></i>مصروفات</span></span></div>
      <div class="mchart">${byM.map(([a,b],i)=>`<div class="m" title="${MONTHS[i]}: إيرادات ${sar(a)}، مصروفات ${sar(b)}"><i class="in" style="height:${a/mx*100}%"></i><i class="out" style="height:${b/mx*100}%"></i></div>`).join("")}</div>
      <div class="mlabels">${MONTHS.map(m=>`<span>${m}</span>`).join("")}</div></div>
    <div class="two-col"><div class="boxed"><h3>الإيرادات حسب البند</h3>${cats("in",INC_CATS)}</div><div class="boxed"><h3>المصروفات حسب البند</h3>${cats("out",EXP_CATS)}</div></div>
    ${progs.length?`<div class="boxed"><div class="sec-title"><h3>ميزانيات المشاريع</h3><button class="btn sm" data-dtab="proj">تعديل الميزانيات</button></div><div class="tbl-wrap"><table><thead><tr><th>المشروع</th><th>الميزانية</th><th>المصروف</th><th>المتبقي</th><th>الاستهلاك</th></tr></thead><tbody>${pj}</tbody></table></div></div>`:""}
    ${camps.length?`<div class="notice cta-row"><span><b>الحملات:</b> التبرعات المرتبطة بحملة تُجمع تلقائياً، وتقدر تحدّث شريط التقدم في صفحة التبرع بموقعك.</span><button class="btn sm primary" data-synccamp>تحديث المحصّل في الموقع</button></div>`:""}
    <div class="boxed"><div class="sec-title"><h3>سجل العمليات والتبرعات ${y} (${rows.length})</h3><button class="btn sm" data-xlsx="fin">تصدير Excel</button></div>
      <div class="fbar" role="group" aria-label="فلترة السجل">
        <div class="field"><label for="f-fcat">البند</label><select class="input" id="f-fcat"><option value="">كل البنود</option>${catOpts.replace(`value="${state.fcat}"`,`value="${state.fcat}" selected`)}</select></div>
        <div class="field"><label for="f-fpj">المشروع</label><select class="input" id="f-fpj"><option value="">كل المشاريع</option><option value="__none" ${state.fpj==="__none"?"selected":""}>عام (بدون مشروع)</option>${progs.map(p=>`<option ${p===state.fpj?"selected":""}>${esc(p)}</option>`).join("")}</select></div>
        <div class="field"><label for="f-fcp">الحملة</label><select class="input" id="f-fcp"><option value="">كل الحملات</option><option value="__none" ${state.fcp==="__none"?"selected":""}>بدون حملة</option>${camps.map(c=>`<option ${c===state.fcp?"selected":""}>${esc(c)}</option>`).join("")}</select></div>
        <div class="field"><label for="f-fm">طريقة الدفع</label><select class="input" id="f-fm"><option value="">كل الطرق</option>${PAY_METHODS.map(m=>`<option ${m===state.fm?"selected":""}>${m}</option>`).join("")}</select></div>
        <div class="field"><label for="f-ffrom">من تاريخ</label><input class="input" id="f-ffrom" type="date" value="${esc(state.ffrom)}"></div>
        <div class="field"><label for="f-fto">إلى تاريخ</label><input class="input" id="f-fto" type="date" value="${esc(state.fto)}"></div>
      </div>
      <div class="cta-row" style="margin:0 0 12px"><div class="chips"><button type="button" class="btn sm ${state.fcat==="in|تبرعات"?"primary":""}" data-fdon>التبرعات فقط</button>${(state.fcat||state.fpj||state.fcp||state.fm||state.ffrom||state.fto)?`<button type="button" class="btn sm ghost" data-fclear>مسح الفلاتر</button>`:""}</div>
        <span class="muted" style="font-size:13.5px">إيرادات المعروض: <b class="num">${sar(sumTx(rows,"in"))}</b> · مصروفات المعروض: <b class="num">${sar(sumTx(rows,"out"))}</b></span></div>
      ${rows.length?`<div class="tbl-wrap"><table><thead><tr><th>التاريخ</th><th>البند</th><th>المبلغ</th><th>المشروع / الحملة</th><th>طريقة الدفع</th><th>السند</th><th>البيان</th><th></th></tr></thead><tbody>
      ${rows.map(t=>`<tr><td class="num">${esc(t.date)}</td><td><span class="chip ${t.type==="in"?"ok":"bad"}">${t.type==="in"?"إيراد":"مصروف"}</span> ${esc(t.cat)}</td><td class="${t.type==="in"?"amt-in":"amt-out"}" style="white-space:nowrap"><bdi>${t.type==="in"?"+":"−"}${(Number(t.amount)||0).toLocaleString("en-US",{maximumFractionDigits:2})}</bdi> ر.س</td>
        <td>${esc(t.project||"")}${t.campaign?`<br><span class="muted" style="font-size:12.5px">حملة: ${esc(t.campaign)}</span>`:""}${!t.project&&!t.campaign?"—":""}</td><td>${esc(t.method||"—")}</td><td class="num">${esc(t.ref||"—")}</td><td class="msg">${esc(t.note||"—")}</td><td>${String(t.id).startsWith("v:")?`<span class="muted" style="font-size:12px">${esc(t.ref)}</span>`:delBtn("fin:tx:"+t.id)}</td></tr>`).join("")}</tbody></table></div>`
      :`<div class="empty"><h3>لا توجد عمليات</h3><p>${yr.length?"لا توجد عمليات تطابق الفلاتر المختارة. غيّرها أو امسحها.":"سجّل الإيرادات والمصروفات لتظهر الملخصات والرسوم والتقارير هنا."}</p>${!yr.length&&!state.imp?`<div class="chips" style="justify-content:center"><button class="btn primary" data-erpform="tx">+ تسجيل عملية</button><button class="btn" data-imp="open">⬆ استيراد عملياتك من Excel</button></div>`:""}</div>`}</div>
    <div class="boxed"><div class="sec-title"><h3>التقرير المالي السنوي ${y}</h3><button class="btn sm" data-xlsx="fin">تصدير Excel</button></div>
      <div class="tbl-wrap"><table><thead><tr><th>البند</th><th>النوع</th><th>المبلغ</th><th>النسبة</th></tr></thead><tbody>
      ${INC_CATS.map(c=>["in",c]).concat(EXP_CATS.map(c=>["out",c])).map(([ty,c])=>{ const a=yr.filter(t=>t.type===ty&&t.cat===c).reduce((x,t)=>x+(+t.amount||0),0); if(!a) return ""; const base=ty==="in"?inc:exp;
        return `<tr><td>${esc(c)}</td><td>${ty==="in"?"إيراد":"مصروف"}</td><td class="num">${sar(a)}</td><td class="num">${base?Math.round(a/base*100):0}%</td></tr>`; }).join("")}
      <tr><td><b>إجمالي الإيرادات</b></td><td></td><td class="num"><b>${sar(inc)}</b></td><td></td></tr><tr><td><b>إجمالي المصروفات</b></td><td></td><td class="num"><b>${sar(exp)}</b></td><td></td></tr>
      <tr><td><b>الفائض / العجز</b></td><td></td><td class="num ${inc-exp<0?"amt-out":"amt-in"}"><b>${sar(inc-exp)}</b></td><td></td></tr></tbody></table></div>
      <p class="hint">للاستخدام الداخلي. القوائم المالية المدققة الرسمية تُرفع من خطوة «الحوكمة والشفافية» في تعديل الموقع.</p></div></div>`;
}
function viewProj(s){
  if(state.pj&&progTitles(s).includes(state.pj)) return viewProjDetail(s,state.pj);
  const list=(s.programs||[]).map((p,i)=>[p,String(i),true]).filter(([p])=>p.title).concat(intProjects().map((p,j)=>[p,"x"+j,false]));
  const addForm=state.pjNew?`<form class="erp-form" data-ops="pjnew"><h3>مشروع داخلي جديد</h3><p class="muted" style="margin:0;font-size:13px">يظهر في النظام الداخلي فقط، وما يظهر في موقعك العام.</p>
    <div class="row3"><div class="field"><label for="pn-t">اسم المشروع</label><input class="input" id="pn-t" required></div><div class="field"><label for="pn-b">الميزانية (ر.س)</label><input class="input" id="pn-b" type="number" min="0" dir="ltr"></div><div class="field"><label for="pn-m">المسؤول</label><input class="input" id="pn-m"></div></div>
    <div class="chips"><button class="btn primary" type="submit">إضافة</button><button type="button" class="btn ghost" data-pjnew="0">إلغاء</button></div></form>`:"";
  const addBtn=can("projects")?`<button class="btn" data-pjnew="1">+ مشروع داخلي</button>`:"";
  if(!list.length) return `<div class="erp-sec">${addForm}<div class="empty"><h3>لا توجد مشاريع بعد</h3><p>أضف برامجك من «تعديل الموقع» لتظهر للزوار، أو أضف مشروع داخلي، أو استورد مشاريعك من Excel.</p><div class="chips" style="justify-content:center">${can("content")?`<button class="btn primary" data-edit="${esc(s.slug)}">تعديل الموقع</button>`:""}${addBtn}<button class="btn" data-imp="open">⬆ استيراد من Excel</button></div></div>${state.imp?impPanel():""}</div>`;
  const F=state.erp.fin.tx;
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><div><h2 style="font-size:22px">المشاريع</h2><span class="muted" style="font-size:13.5px">مشاريع الموقع: الحالة ونسبة الإنجاز والموقع تظهر للزوار. المشاريع الداخلية ما تظهر. الميزانية والتواريخ والمسؤول داخلية دائماً.</span></div><div class="chips">${addBtn}<button class="btn" data-imp="open">⬆ استيراد من Excel</button></div></div>
    ${addForm}${state.imp?impPanel():""}
    ${list.map(([p,i,pub])=>{ const it=state.erp.proj.items[p.title]||{}, b=Number(it.budget)||0;
      const sp=F.filter(t=>t.type==="out"&&t.project===p.title).reduce((a,t)=>a+(+t.amount||0),0), inc=F.filter(t=>t.type==="in"&&t.project===p.title).reduce((a,t)=>a+(+t.amount||0),0);
      const pr=Math.max(0,Math.min(100,Number(p.progress)||0));
      return `<div class="pj"><div class="sec-title"><h3 style="font-size:18px;color:var(--h2)">${esc(p.title)}${pub?"":` <span class="chip" title="لا يظهر في الموقع العام">داخلي</span>`}</h3><span class="chip ${p.status==="مكتمل"?"ok":p.status==="متوقف"?"bad":p.status==="قيد التنفيذ"?"warn":""}">${esc(p.status||"بدون حالة")}</span></div>
        <div class="bar" role="progressbar" aria-valuenow="${pr}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pr}%"></i></div>
        <div class="row3"><div class="field"><label for="pj-st-${i}">الحالة${pub?" (عام)":""}</label><select class="input" id="pj-st-${i}">${["",...PJ_STATUS].map(x=>`<option value="${x}" ${x===(p.status||"")?"selected":""}>${x||"بدون حالة"}</option>`).join("")}</select></div>
          <div class="field"><label for="pj-pr-${i}">نسبة الإنجاز %${pub?" (عام)":""}</label><input class="input" id="pj-pr-${i}" type="number" min="0" max="100" value="${esc(p.progress??"")}" style="direction:ltr;text-align:right"></div>
          <div class="field"><label for="pj-loc-${i}">الموقع الجغرافي${pub?" (عام)":""}</label><input class="input" id="pj-loc-${i}" value="${esc(p.location||"")}" placeholder="حي قباء، المدينة المنورة"></div></div>
        <div class="row3"><div class="field"><label for="pj-bud-${i}">الميزانية (ر.س)</label><input class="input" id="pj-bud-${i}" type="number" min="0" value="${esc(it.budget||"")}" style="direction:ltr;text-align:right"></div>
          <div class="field"><label for="pj-sd-${i}">تاريخ البدء</label><input class="input" id="pj-sd-${i}" type="date" value="${esc(it.start||"")}"></div>
          <div class="field"><label for="pj-ed-${i}">تاريخ الانتهاء</label><input class="input" id="pj-ed-${i}" type="date" value="${esc(it.end||"")}"></div></div>
        <div class="row2"><div class="field"><label for="pj-mgr-${i}">مسؤول المشروع</label><input class="input" id="pj-mgr-${i}" value="${esc(it.manager||"")}"></div>
          <div class="field"><label>المالية</label><span class="meta"><span>المصروف <b>${sar(sp)}</b></span>${inc?`<span>إيرادات مخصصة <b>${sar(inc)}</b></span>`:""}${b?`<span>المتبقي <b class="${b-sp<0?"amt-out":""}">${sar(b-sp)}</b></span>`:""}</span></div></div>
        <div class="chips"><button class="btn primary sm" data-projsave="${i}">حفظ</button><button class="btn sm" data-pjopen="${esc(p.title)}">الخطة التنفيذية والملفات وقناة مدير المشروع${(()=>{ const n=state.chan.filter(x=>x.project===p.title&&((x.status==="submitted"&&can("ap1"))||(x.status==="ap1"&&can("ap2")))).length; return n?` <span class="badge">${n}</span>`:""; })()}</button></div></div>`; }).join("")}</div>`;
}
function viewPeople(s){
  const P=state.erp.people, y=thisYear(), types=(s.membership||[]).filter(m=>m.type).map(m=>m.type), roles=(s.volunteerRoles||[]).filter(r=>r.title).map(r=>r.title);
  const mform = state.erpForm==="member" ? `<form class="erp-form" data-erp="member"><h3>إضافة عضو</h3><div class="row3">
      <div class="field"><label for="m-n">الاسم</label><input class="input" id="m-n" name="name" required></div>
      <div class="field"><label for="m-p">الجوال</label><input class="input" id="m-p" name="phone" inputmode="tel" style="direction:ltr;text-align:right"></div>
      <div class="field"><label for="m-t">نوع العضوية</label><select class="input" id="m-t" name="type">${(types.length?types:["عضو عامل"]).map(t=>`<option>${esc(t)}</option>`).join("")}</select></div></div>
      <div class="row2"><div class="field"><label for="m-j">تاريخ الانضمام</label><input class="input" id="m-j" name="joined" type="date" value="${today()}"></div><div></div></div>
      <div class="chips"><button class="btn primary" type="submit">إضافة</button><button type="button" class="btn ghost" data-erpform="">إلغاء</button></div></form>` : "";
  const vform = state.erpForm==="vol" ? `<form class="erp-form" data-erp="vol"><h3>إضافة متطوع</h3><div class="row3">
      <div class="field"><label for="v-n">الاسم</label><input class="input" id="v-n" name="name" required></div>
      <div class="field"><label for="v-p">الجوال</label><input class="input" id="v-p" name="phone" inputmode="tel" style="direction:ltr;text-align:right"></div>
      <div class="field"><label for="v-r">الفرصة</label><select class="input" id="v-r" name="role">${(roles.length?roles:["عام"]).map(t=>`<option>${esc(t)}</option>`).join("")}</select></div></div>
      <div class="chips"><button class="btn primary" type="submit">إضافة</button><button type="button" class="btn ghost" data-erpform="">إلغاء</button></div></form>` : "";
  const act=P.members.filter(m=>String(m.paidYear||"")>=y).length, hrs=P.vols.reduce((a,v)=>a+(Number(v.hours)||0),0);
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">سجل الأعضاء</h2><div class="chips"><span class="meta"><span><b>${P.members.length}</b> عضو</span><span><b>${act}</b> اشتراكه ساري ${y}</span></span><button class="btn" data-xlsx="people">تصدير Excel</button><button class="btn primary" data-erpform="member">+ إضافة عضو</button></div></div>
    ${mform}
    ${P.members.length?`<div class="tbl-wrap"><table><thead><tr><th>الاسم</th><th>الجوال</th><th>النوع</th><th>الانضمام</th><th>الاشتراك</th><th></th></tr></thead><tbody>
    ${P.members.map(m=>{ const ok=String(m.paidYear||"")>=y; return `<tr><td>${esc(m.name)}</td><td class="num">${esc(m.phone||"—")}</td><td>${esc(m.type)}</td><td class="num">${esc(m.joined||"—")}</td>
      <td>${ok?`<span class="chip ok">ساري ${esc(m.paidYear)}</span>`:`<span class="chip warn">${m.paidYear?"منتهي ("+esc(m.paidYear)+")":"غير مسدد"}</span>`}</td>
      <td><div class="chips">${ok?"":`<button class="btn sm primary" data-mpay="${esc(m.id)}">تسجيل سداد ${y}</button>`}${delBtn("people:members:"+m.id)}</div></td></tr>`; }).join("")}</tbody></table></div>`
    :`<div class="empty"><p>لا يوجد أعضاء بعد. أضفهم يدوياً أو من طلبات العضوية في «نظرة عامة».</p></div>`}
    <p class="hint">تسجيل السداد يضيف الاشتراك تلقائياً كإيراد في المالية حسب رسوم نوع العضوية.</p></div>
  <div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">سجل المتطوعين</h2><div class="chips"><span class="meta"><span><b>${P.vols.length}</b> متطوع</span><span><b>${num(hrs)}</b> ساعة</span></span><button class="btn primary" data-erpform="vol">+ إضافة متطوع</button></div></div>
    ${vform}
    ${P.vols.length?`<div class="tbl-wrap"><table><thead><tr><th>الاسم</th><th>الجوال</th><th>الفرصة</th><th>الساعات</th><th>تسجيل ساعات</th><th></th></tr></thead><tbody>
    ${P.vols.map(v=>`<tr><td>${esc(v.name)}</td><td class="num">${esc(v.phone||"—")}</td><td>${esc(v.role)}</td><td class="num"><b>${num(v.hours)}</b></td>
      <td><div class="inline-hours"><input class="input" id="vh-${esc(v.id)}" type="number" min="0.5" step="0.5" placeholder="0" aria-label="ساعات ${esc(v.name)}" style="direction:ltr"><button class="btn sm" data-vhours="${esc(v.id)}">إضافة</button></div></td><td>${delBtn("people:vols:"+v.id)}</td></tr>`).join("")}</tbody></table></div>`
    :`<div class="empty"><p>لا يوجد متطوعون بعد. أضفهم يدوياً أو من طلبات التطوع في «نظرة عامة».</p></div>`}</div>`;
}
function viewMeet(s){
  const L=[...state.erp.meet.list].sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const form = state.erpForm==="meet" ? `<form class="erp-form" data-erp="meet"><h3>تسجيل اجتماع</h3><div class="row3">
      <div class="field"><label for="mt-t">نوع الاجتماع</label><select class="input" id="mt-t" name="type">${MEET_TYPES.map(t=>`<option>${t}</option>`).join("")}</select></div>
      <div class="field"><label for="mt-d">التاريخ</label><input class="input" id="mt-d" name="date" type="date" value="${today()}" required></div>
      <div class="field"><label for="mt-ti">العنوان</label><input class="input" id="mt-ti" name="title" placeholder="الاجتماع الدوري الثالث"></div></div>
      <div class="row2"><div class="field"><label for="mt-a">عدد الحاضرين</label><input class="input" id="mt-a" name="attend" type="number" min="0" style="direction:ltr;text-align:right"></div>
      <div class="field"><label for="mt-to">إجمالي الأعضاء</label><input class="input" id="mt-to" name="total" type="number" min="0" style="direction:ltr;text-align:right"></div></div>
      <div class="field"><label for="mt-dec">القرارات</label><textarea class="input" id="mt-dec" name="decisions" placeholder="قرار في كل سطر"></textarea></div>
      <div class="chips"><button class="btn primary" type="submit">حفظ</button><button type="button" class="btn ghost" data-erpform="">إلغاء</button></div></form>` : "";
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">الاجتماعات والمحاضر</h2><div class="chips"><button class="btn" data-xlsx="meet">تصدير Excel</button><button class="btn primary" data-erpform="meet">+ تسجيل اجتماع</button></div></div>
    ${form}
    ${L.length?L.map(m=>{ const q=Number(m.total)?Number(m.attend)/Number(m.total):null; const f=assetUrl(m.fileId);
      return `<div class="pj"><div class="sec-title"><h3 style="font-size:17px;color:var(--h2)">${esc(m.title||("اجتماع "+m.type))}</h3><div class="chips"><span class="chip">${esc(m.type)}</span><span class="chip num">${esc(m.date)}</span>
          ${q!==null?`<span class="chip ${q>=0.5?"ok":"bad"}">الحضور ${esc(m.attend)}/${esc(m.total)}: ${q>=0.5?"النصاب مكتمل":"النصاب غير مكتمل"}</span>`:""}${m.published?`<span class="chip ok">منشور في الإفصاحات</span>`:""}</div></div>
        ${m.decisions?`<div><b style="font-size:13.5px">القرارات</b><ol style="margin:4px 0 0;padding-inline-start:20px;font-size:14px">${String(m.decisions).split(/\n+/).filter(x=>x.trim()).map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>`:""}
        <div class="chips">${f?`<a class="btn sm" href="${esc(f)}" target="_blank" rel="noopener">عرض المحضر</a>`:""}
          <label class="btn sm" for="mf-${esc(m.id)}">${f?"استبدال المحضر":"رفع المحضر (PDF)"}</label><input type="file" id="mf-${esc(m.id)}" hidden accept="application/pdf" data-erpup="meet:${esc(m.id)}">
          ${f&&!m.published?`<button class="btn sm primary" data-meetpub="${esc(m.id)}">نشر في الإفصاحات</button>`:""}${delBtn("meet:list:"+m.id)}</div></div>`; }).join("")
    :`<div class="empty"><p>سجّل اجتماعات مجلس الإدارة والجمعية العمومية وقراراتها، وارفع محاضرها، ثم احفظها في إفصاحات الجمعية الداخلية بضغطة.</p></div>`}</div>`;
}
function tsvCopy(rows){ const t=rows.map(r=>r.map(c=>String(c??"").replace(/[\t\n]+/g," ")).join("\t")).join("\n");
  return navigator.clipboard.writeText(t).then(()=>toast("نُسخ: الصقه في Excel مباشرة"),()=>toast("تعذّر النسخ")); }
async function erpClick(ds, t){
  const s=mySite(); if(!s) return false;
  const needOf=ds.projsave!==undefined?"projects":(ds.mpay||ds.vhours||ds.addppl)?"people":ds.meetpub?"meet":("synccamp" in ds||"swopen" in ds||ds.sw||"swdone" in ds||"swskip" in ds||ds.swmode!==undefined)?"fin":ds.pjnew!==undefined?"projects":ds.erpdel?({fin:"fin",people:"people",meet:"meet"}[ds.erpdel.split(":")[0]]||"fin"):ds.erpform?({tx:"fin",member:"people",vol:"people",meet:"meet"}[ds.erpform]||null):null;
  if(needOf&&!can(needOf)){ toast("هذا الإجراء خارج صلاحيات دورك"); return true; }
  if("pvreset" in ds){ if(state.confirmPv){ state.confirmPv=false; previewReset(mySite()); } else { state.confirmPv=true; render(); setTimeout(()=>{ if(state.confirmPv){ state.confirmPv=false; render(); } },6000); } return true; }
  if("swopen" in ds){ const op=state.erp.fin.opening||{}, bud={}; Object.entries(state.erp.proj.items||{}).forEach(([k,v])=>{ if(v&&v.budget) bud[k]=v.budget; });
    state.setupW={mode:"manual",step:0,opening:op.amount?String(op.amount):"",openingDate:op.date||today(),bank:op.bank||"",budgets:bud,members:"",vols:"",board:!state.erp.people.members.length};
    state.forceSetup=true; render(); window.scrollTo(0,0); return true; }
  if(ds.sw){ swCollect(); const W=swState(); W.step=Math.max(0,Math.min(swSteps(W).length-1,W.step+(ds.sw==="next"?1:-1))); render(); window.scrollTo(0,0); return true; }
  if(ds.swmode!==undefined){ if(ds.swmode) await swPickMode(ds.swmode,s); else { swState().mode=null; render(); } return true; }
  if("swdone" in ds){ t.disabled=true; await finishSetup(s,false); return true; }
  if("swskip" in ds){ await finishSetup(s,true); return true; }
  if(ds.xlsx){ t.disabled=true; await exportXlsx(ds.xlsx); t.disabled=false; return true; }
  if(ds.dtab){ state.dtab=ds.dtab; state.erpForm=null; state.confirmErp=null; render(); window.scrollTo(0,0); return true; }
  if(ds.erpform!==undefined){ state.erpForm=ds.erpform||null; render(); const f=document.querySelector("form[data-erp] input,form[data-erp] select"); f&&f.focus(); return true; }
  if(ds.erpdel){ if(state.confirmErp!==ds.erpdel){ state.confirmErp=ds.erpdel; render(); return true; }
    const [k,arr,id]=ds.erpdel.split(":"); state.confirmErp=null;
    if(k==="fin"&&arr==="tx"){ t.disabled=true; if(await Fin.run(()=>Fin.delTx(id))) toast("حُذف"); render(); return true; }
    const box=state.erp[k]; box[arr]=box[arr].filter(x=>x.id!==id); await saveErp(k,"حذف سجل من "+({fin:"المالية",people:"الأعضاء والمتطوعين",meet:"الاجتماعات"}[k]||k)); toast("حُذف"); render(); return true; }
  if(ds.copytx){ const y=ds.copytx; const rows=state.erp.fin.tx.filter(x=>(x.date||"").startsWith(y)).sort((a,b)=>(a.date||"").localeCompare(b.date||""));
    await tsvCopy([["التاريخ","النوع","البند","المبلغ","المشروع","الحملة","طريقة الدفع","السند","البيان"],...rows.map(x=>[x.date,x.type==="in"?"إيراد":"مصروف",x.cat,(x.type==="in"?1:-1)*(+x.amount||0),x.project,x.campaign,x.method,x.ref,x.note])]); return true; }
  if(ds.copyrep){ const y=ds.copyrep, yr=state.erp.fin.tx.filter(x=>(x.date||"").startsWith(y)); const r=[["التقرير المالي "+y,"",""],["البند","النوع","المبلغ"]];
    INC_CATS.forEach(c=>{ const a=yr.filter(x=>x.type==="in"&&x.cat===c).reduce((m,x)=>m+(+x.amount||0),0); if(a) r.push([c,"إيراد",a]); });
    EXP_CATS.forEach(c=>{ const a=yr.filter(x=>x.type==="out"&&x.cat===c).reduce((m,x)=>m+(+x.amount||0),0); if(a) r.push([c,"مصروف",a]); });
    r.push(["إجمالي الإيرادات","",sumTx(yr,"in")],["إجمالي المصروفات","",sumTx(yr,"out")],["الفائض / العجز","",sumTx(yr,"in")-sumTx(yr,"out")]); await tsvCopy(r); return true; }
  if("synccamp" in ds){ const F=state.erp.fin.tx; const ok=await publishPatch(s,d=>{ (d.campaigns||[]).forEach(c=>{ if(c.title) c.raised=String(F.filter(x=>x.type==="in"&&x.campaign===c.title).reduce((a,x)=>a+(+x.amount||0),0)); }); });
    if(ok){ toast("حُدّث المحصّل في صفحة التبرع"); render(); } return true; }
  if(ds.projsave!==undefined&&String(ds.projsave).startsWith("x")){ const i=ds.projsave, p=intProjects()[+i.slice(1)]; if(!p) return true; const v=id=>($("#"+id)?.value||"").trim();
    let pr=v("pj-pr-"+i); if(pr!=="") pr=String(Math.max(0,Math.min(100,Math.round(Number(pr)||0))));
    Object.assign(p,{status:v("pj-st-"+i),progress:pr,location:v("pj-loc-"+i)});
    state.erp.proj.items[p.title]={budget:v("pj-bud-"+i),start:v("pj-sd-"+i),end:v("pj-ed-"+i),manager:v("pj-mgr-"+i)};
    if(await saveErp("proj","تحديث مشروع داخلي: "+p.title)){ toast("حُفظ المشروع"); render(); } return true; }
  if(ds.pjnew!==undefined){ state.pjNew=ds.pjnew==="1"; state.imp=null; render(); return true; }
  if(ds.projsave!==undefined){ const i=+ds.projsave, p=(s.programs||[])[i]; if(!p) return true; const v=id=>($("#"+id)?.value||"").trim();
    let pr=v("pj-pr-"+i); if(pr!=="") pr=String(Math.max(0,Math.min(100,Math.round(Number(pr)||0))));
    const pub={status:v("pj-st-"+i),progress:pr,location:v("pj-loc-"+i)};
    state.erp.proj.items[p.title]={budget:v("pj-bud-"+i),start:v("pj-sd-"+i),end:v("pj-ed-"+i),manager:v("pj-mgr-"+i)};
    const a=await saveErp("proj","تحديث مشروع: "+p.title); const b=await publishPatch(s,d=>{ if(d.programs&&d.programs[i]) Object.assign(d.programs[i],pub); },{progs:{[p.title]:pub}});
    if(a&&b){ toast("حُفظ المشروع"); render(); } return true; }
  if(ds.mpay){ const m=state.erp.people.members.find(x=>x.id===ds.mpay); if(!m) return true; const y=thisYear();
    const fee=Number(((s.membership||[]).find(x=>x.type===m.type)||{}).fee)||0;
    const fx={date:today(),type:"in",cat:"اشتراكات الأعضاء",amount:fee,project:"",campaign:"",method:"تحويل بنكي",ref:"",note:`اشتراك ${m.name} لعام ${y}`};
    if(fee&&Fin.remote){ t.disabled=true; if(!(await Fin.run(()=>Fin.addTx(fx,"إيراد اشتراك "+m.name)))){ t.disabled=false; return true; } }
    else if(fee) state.erp.fin.tx.push(Object.assign({id:rid()},fx));
    m.paidYear=y;
    await saveErp("people","تسجيل سداد اشتراك "+m.name); toast(fee?`سُجّل السداد وأُضيف ${sar(fee)} للإيرادات`:"سُجّل السداد"); render(); return true; }
  if(ds.vhours){ const v=state.erp.people.vols.find(x=>x.id===ds.vhours); const h=Number($("#vh-"+ds.vhours)?.value); if(!v||!(h>0)){ toast("اكتب عدد الساعات"); return true; }
    v.hours=(Number(v.hours)||0)+h; await saveErp("people","تسجيل "+h+" ساعة تطوع لـ "+v.name); toast(`أُضيفت ${h} ساعة`); render(); return true; }
  if(ds.meetpub){ const m=state.erp.meet.list.find(x=>x.id===ds.meetpub); if(!m||!m.fileId) return true;
    const ok=await publishPatch(s,d=>{ d.docs=d.docs||[]; d.docs.push({title:m.title||(`محضر ${m.type} ${m.date}`),kind:m.type==="الجمعية العمومية"?"محاضر الجمعية العمومية":"محاضر مجلس الإدارة",year:(m.date||"").slice(0,4),url:"",fileId:m.fileId}); });
    if(ok){ m.published=true; await saveErp("meet","نشر محضر «"+(m.title||m.type)+"» في الإفصاحات"); toast("أُضيف المحضر للإفصاحات الداخلية"); render(); } return true; }
  if(ds.addppl){ const a=state.mail.find(x=>`${x.at}|${x.phone}`===ds.addppl); if(!a) return true; const P=state.erp.people;
    if(a.kind==="volunteer"){ if(P.vols.some(v=>v.phone&&v.phone===a.phone)){ toast("موجود في سجل المتطوعين"); return true; } P.vols.push({id:rid(),name:a.name,phone:a.phone,role:a.choice||"عام",hours:0}); }
    else { if(P.members.some(v=>v.phone&&v.phone===a.phone)){ toast("موجود في سجل الأعضاء"); return true; } P.members.push({id:rid(),name:a.name,phone:a.phone,type:a.choice||"عضو عامل",joined:today(),paidYear:""}); }
    await saveErp("people","إضافة "+a.name+" من الطلبات الواردة"); toast(a.kind==="volunteer"?"أُضيف لسجل المتطوعين":"أُضيف لسجل الأعضاء"); render(); return true; }
  return false;
}
async function erpSubmit(f){
  const fd=new FormData(f), k=f.dataset.erp, g=n=>String(fd.get(n)||"").trim();
  if(k==="tx"){ const [type,cat]=g("cat").split("|"); const amount=Number(g("amount")); if(!(amount>0)){ toast("اكتب مبلغاً صحيحاً"); f.querySelector("button[type=submit]").disabled=false; return; }
    const rec={date:g("date")||today(),type,cat,amount,project:g("project"),campaign:type==="in"?g("campaign"):"",donor:type==="in"?g("donor"):"",method:g("method"),ref:g("ref"),note:g("note")};
    if(rec.project) ensureProject(rec.project); if(rec.donor) ensureDonor(rec.donor);
    const ok=await Fin.run(()=>Fin.addTx(rec),{form:f,fields:{date:"tx-date",cat:"tx-cat",amount:"tx-amt",project:"tx-pj",campaign:"tx-cp",method:"tx-m",ref:"tx-ref",note:"tx-note"}});
    if(!ok){ const b=f.querySelector("button[type=submit]"); if(b) b.disabled=false; return; }
    state.erpForm=null; toast("سُجّلت العملية"); }
  if(k==="member"){ state.erp.people.members.push({id:rid(),name:g("name"),phone:g("phone"),type:g("type"),joined:g("joined"),paidYear:""}); if(await saveErp("people","إضافة عضو: "+g("name"))){ state.erpForm=null; toast("أُضيف العضو"); } }
  if(k==="vol"){ state.erp.people.vols.push({id:rid(),name:g("name"),phone:g("phone"),role:g("role"),hours:0}); if(await saveErp("people","إضافة متطوع: "+g("name"))){ state.erpForm=null; toast("أُضيف المتطوع"); } }
  if(k==="meet"){ state.erp.meet.list.push({id:rid(),type:g("type"),date:g("date"),title:g("title"),attend:g("attend"),total:g("total"),decisions:g("decisions"),fileId:"",published:false}); if(await saveErp("meet","تسجيل اجتماع: "+(g("title")||g("type")))){ state.erpForm=null; toast("سُجّل الاجتماع"); } }
  render();
}
async function uploadErp(el){
  const [k,id]=el.dataset.erpup.split(":"), f=el.files&&el.files[0]; if(!f) return;
  if(f.type!=="application/pdf"){ toast("اختر ملف PDF"); return; } if(f.size>20*1048576){ toast("حجم الملف أكبر من المسموح"); return; }
  try{ let v; if(state.mode==="db"&&!state.demo){ if(!assets) throw {code:"not_granted"}; v=(await assets.upload(f)).id; } else { if(f.size>1.5*1048576) throw {code:"too_big_offline"}; v=await readAsDataURL(f); }
    const m=state.erp.meet.list.find(x=>x.id===id); if(m){ m.fileId=v; await saveErp("meet","رفع محضر اجتماع «"+(m.title||m.type)+"»"); toast("رُفع المحضر"); render(); } }
  catch(err){ toast(err.code==="too_big_offline"?"في وضع المعاينة الحد 1.5 ميجابايت":err.code==="not_granted"?"رفع الملفات غير متاح لصلاحيتك":"تعذّر رفع الملف"); }
}
function erpSample(){
  const y=thisYear(), d=(m,dd)=>`${y}-${String(m).padStart(2,"0")}-${String(dd).padStart(2,"0")}`;
  const tx=[[1,8,"in","منح ودعم حكومي",250000,"","","منحة تشغيلية"],[2,3,"in","تبرعات",42000,"","سلة الخير الشتوية","تبرعات أفراد"],[2,20,"out","رواتب ومكافآت",38000,"","","رواتب فبراير"],
    [3,5,"out","البرامج والمشاريع",61000,"سلة الخير الشهرية","","سلال غذائية"],[4,11,"in","تبرعات",88500,"","سلة الخير الشتوية","حملة رمضان"],[4,28,"out","إيجار وتشغيل",15000,"","","إيجار المقر"],
    [5,14,"in","شراكات ورعايات",120000,"ترميم المساكن","","رعاية شركة"],[6,2,"out","البرامج والمشاريع",74000,"ترميم المساكن","","ترميم 6 منازل"],[7,9,"out","رواتب ومكافآت",38000,"","","رواتب يوليو"],
    [8,17,"in","تبرعات",54000,"","سلة الخير الشتوية","متجر إلكتروني"],[9,6,"out","البرامج والمشاريع",22000,"تمكين","","دورات تدريبية"],[9,25,"out","تسويق وجمع تبرعات",9000,"","","حملة إعلانية"],
    [10,12,"in","اشتراكات الأعضاء",3600,"","","اشتراكات"],[10,18,"out","مصروفات إدارية",4200,"","","قرطاسية وبرمجيات"]]
    .map(([m,dd,type,cat,amount,project,campaign,note])=>({id:rid(),date:d(m,dd),type,cat,amount,project,campaign,donor:({"منحة تشغيلية":"المركز الوطني لتنمية القطاع غير الربحي","رعاية شركة":"شركة ركائز للتطوير","حملة رمضان":"مؤسسة الخير الخيرية","متجر إلكتروني":"مؤسسة الخير الخيرية"})[note]||"",method:"تحويل بنكي",ref:"",note}));
  return {fin:{tx},people:{members:[{id:rid(),name:"عبدالله المطيري",phone:"0551112233",type:"عضو عامل",joined:"2024-03-01",paidYear:y},{id:rid(),name:"منى الأحمدي",phone:"0553334455",type:"عضو عامل",joined:"2025-01-15",paidYear:String(+y-1)},{id:rid(),name:"ياسر الحربي",phone:"0556667788",type:"عضو منتسب",joined:d(6,1),paidYear:""}],
      vols:[{id:rid(),name:"ريم العنزي",phone:"0501231234",role:"توزيع السلال الغذائية",hours:46},{id:rid(),name:"خالد الصاعدي",phone:"0507897897",role:"باحث اجتماعي متطوع",hours:31.5}]},
    proj:{items:{"سلة الخير الشهرية":{budget:"180000",start:d(1,1),end:d(12,31),manager:"أ. فهد الجهني"},"ترميم المساكن":{budget:"300000",start:d(3,1),end:`${+y+1}-02-28`,manager:"م. سامي الرحيلي"},"تمكين":{budget:"60000",start:d(5,1),end:d(11,30),manager:"أ. سارة العوفي"}}},
    cfg:{setupDone:true,sample:true},
    donors:{list:[{id:rid(),name:"المركز الوطني لتنمية القطاع غير الربحي",type:"جهة",phone:"",email:"",city:"الرياض",note:"منحة تشغيلية سنوية",at:nowIso()},{id:rid(),name:"شركة ركائز للتطوير",type:"جهة",phone:"0148001122",email:"csr@rakaez.example",city:"المدينة المنورة",note:"شريك ترميم المساكن",at:nowIso()},{id:rid(),name:"مؤسسة الخير الخيرية",type:"جهة",phone:"",email:"",city:"المدينة المنورة",note:"",at:nowIso()}]},
    meet:{list:[{id:rid(),type:"مجلس الإدارة",date:d(9,14),title:"الاجتماع الدوري الثالث",attend:"4",total:"5",decisions:"اعتماد ميزانية حملة الشتاء\nتكليف لجنة لدراسة طلبات الترميم",fileId:"",published:false},
      {id:rid(),type:"الجمعية العمومية",date:d(4,20),title:"الجمعية العمومية العادية",attend:"38",total:"60",decisions:"اعتماد القوائم المالية المدققة\nانتخاب مراجع الحسابات",fileId:"",published:false}]}};
}
