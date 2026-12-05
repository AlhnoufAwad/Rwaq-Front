/* رواق · src/erp/team.js — المالك: الشخص الثاني */
/* ---------- dashboard views for team features ---------- */
function roleChip(r){ return `<span class="chip role-${esc(r||"")}">${esc(ROLE_LABEL[r]||"—")}</span>`; }
function viewTeam(s){
  const r=myRole(), team=(s.team&&s.team.length)?s.team:[{id:s._id,role:"owner"}];
  const ownerKid=(team.find(m=>m.role==="owner")||{}).kid;
  wantNames(team.map(m=>m.id));
  const rows=team.map(m=>{ const ck=(state.org.ckeys||{})[m.id], active=isDemoish()||(m.role==="pm"?(m.ck&&ck&&m.ckid===ck.kid):(m.k&&m.kid===ownerKid)), mine=m.id===state.uid, edit=!mine&&m.role!=="owner"&&canManage(r,m), del=state.confirmTm===m.id;
    const opts=ROLE_ORDER.filter(x=>x!=="owner"&&(r==="owner"||(SUB_OF[r]||[]).includes(x)));
    return `<tr><td><b>${esc(nameOf(m.id))}</b>${mine?` <span class="chip">أنت</span>`:""}</td>
      <td>${edit?`<select class="input" data-tmrole="${esc(m.id)}" aria-label="دور ${esc(nameOf(m.id))}" style="width:auto">${opts.map(x=>`<option value="${x}" ${x===m.role?"selected":""}>${ROLE_LABEL[x]}</option>`).join("")}</select>`:roleChip(m.role)}</td>
      <td>${m.disabled?`<span class="chip bad">موقوف</span>`:active?`<span class="chip ok">مفعّل</span>`:`<span class="chip warn">بانتظار أول دخول</span>`}${m.role==="pm"&&projectsOfPm(m.id).length?`<br><span class="muted" style="font-size:12.5px">${projectsOfPm(m.id).map(esc).join("، ")}</span>`:""}</td>
      <td>${edit?`<div class="chips"><button class="btn sm" data-tmperm="${esc(m.id)}" aria-expanded="${state.permFor===m.id}">الصلاحيات</button><button class="btn sm ghost" data-tmdis="${esc(m.id)}">${m.disabled?"إعادة الوصول":"إيقاف الوصول"}</button>${del?`<button class="btn sm danger" data-tmdel2="${esc(m.id)}">تأكيد الإزالة</button><button class="btn sm ghost" data-tmx>إلغاء</button>`:`<button class="btn sm ghost danger" data-tmdel="${esc(m.id)}">إزالة</button>`}</div>`:""}</td></tr>${edit&&state.permFor===m.id?permRow(m):""}`; }).join("");
  const mx=`<div class="tbl-wrap"><table class="matrix"><thead><tr><th>الدور</th>${MATRIX.map(([,l])=>`<th>${l}</th>`).join("")}</tr></thead><tbody>
    ${ROLE_ORDER.map(k=>`<tr class="${k===r?"me":""}"><td><b>${ROLE_LABEL[k]}</b></td>${MATRIX.map(([p])=>`<td>${PERM[k][p]?`<span class="yes">نعم</span>`:`<span class="no">لا</span>`}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">فريق الجمعية</h2><span class="meta"><span><b>${team.length}</b> عضو</span></span></div>
    ${can("team")?`<div class="boxed tm-add"><h3>إضافة عضو للفريق</h3>
      <div class="row2"><div class="field"><label for="tm-q">ابحث بالاسم</label><input class="input" id="tm-q" autocomplete="off" placeholder="اكتب اسم الشخص"></div>
      <div class="field"><label for="tm-role">الدور</label><select class="input" id="tm-role">${ROLE_ORDER.filter(x=>x!=="owner"&&(r==="owner"||(SUB_OF[r]||[]).includes(x))).map(x=>`<option value="${x}">${ROLE_LABEL[x]}</option>`).join("")}</select></div></div>
      <div id="tm-hits" class="tm-hits">${tmHitsHtml()}</div>
      <p class="hint">يظهر في البحث من شاركتِ معه رابط المنصة. بعد إضافته يفتح المنصة مرة واحدة فتُفعَّل صلاحيته تلقائياً، وتُشفَّر بيانات جمعيتك بمفتاح لا يملكه إلا فريقك.</p></div>`:""}
    <div class="tbl-wrap"><table><thead><tr><th>العضو</th><th>الدور</th><th>الحالة</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>
  <div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">مصفوفة الصلاحيات</h2></div>${mx}
    <p class="hint">محرر المحتوى يرسل تعديلاته للمراجعة فيعتمدها المالك أو المدير التنفيذي. مدير المشروع الخارجي لا يرى إلا مشاريعه المسندة إليه وقناة التواصل معها. إدارة المنصة لا تملك أي دور هنا.</p></div>`;
}
function tmHitsHtml(){ const s=mySite(), ids=new Set(((s&&s.team)||[]).map(m=>m.id).concat(s?[s._id]:[]));
  const hits=(state.tmHits||[]).filter(h=>h&&h.id&&!ids.has(h.id));
  if(state.tmHits===null) return "";
  return hits.length?`<ul class="hits">${hits.slice(0,8).map(h=>`<li><span><b>${esc(h.name||"بدون اسم")}</b>${h.guest?` <span class="chip">من خارج المنظمة</span>`:""}</span><button type="button" class="btn sm primary" data-tmadd="${esc(h.id)}">إضافة</button></li>`).join("")}</ul>`
    :`<p class="muted" style="font-size:13.5px">لا نتائج. تأكد أن الشخص فتح رابط المنصة.</p>`; }
let tmT=null;
async function searchPeople(q){
  if(isDemoish()){ state.tmHits=["demo-x1","demo-x2","demo-x3"].filter(id=>!q||DEMO_NAMES[id].includes(q)).map(id=>({id,name:DEMO_NAMES[id]})); }
  else { try{ const hs=await user.search(q); state.tmHits=(hs||[]).map(h=>({id:h.id,name:h.name,guest:!!h.guest})); (hs||[]).forEach(h=>{ if(h.name) state.names[h.id]=h.name; }); }catch(_){ state.tmHits=[]; } }
  const el=$("#tm-hits"); if(el) el.innerHTML=tmHitsHtml(); }
async function teamAction(ds){
  const s=mySite(); if(!s) return false; const r=myRole();
  const team=clone((s.team&&s.team.length)?s.team:[{id:s._id,role:"owner"}]);
  if(ds.tmadd){ if(!can("team")) return true; const role=$("#tm-role")?.value||"editor"; if(team.some(m=>m.id===ds.tmadd)) return true;
    const m={id:ds.tmadd,role,k:"",kid:"",at:nowIso(),by:state.uid};
    if(!isDemoish()){ const pub=await getPub(m.id);
      if(role==="pm"){ let ck=state.org.ckeys[m.id]; if(!ck){ ck=await newChanKey(); state.org.ckeys[m.id]=ck; } if(pub){ m.ck=await wrapFor(pub,unb64(ck.raw)); m.ckid=ck.kid; } }
      else { const key=await loadOrgKey(s); if(key&&pub){ m.k=await wrapFor(pub,await crypto.subtle.exportKey("raw",key)); m.kid=orgKid; } } } else { m.k="demo"; m.kid="demo"; }
    team.push(m); if(await saveTeam(s,team)){ state.tmHits=null; await saveOrg(`أضاف ${nameOf(m.id)} للفريق بدور ${ROLE_LABEL[role]}`); toast(m.k||m.ck?"أُضيف العضو وفُعّلت صلاحيته":"أُضيف العضو، وتُفعَّل صلاحيته عند أول دخول له"); render(); } return true; }
  if(ds.tmdel){ state.confirmTm=ds.tmdel; render(); return true; }
  if("tmx" in ds){ state.confirmTm=null; render(); return true; }
  if(ds.tmdel2){ const m=team.find(x=>x.id===ds.tmdel2); if(!m||!canManage(r,m)||m.role==="owner") return true;
    const rest=team.filter(x=>x.id!==m.id); let ok;
    if(r==="owner"&&!isDemoish()){ const n=await newOrgKeyFor(rest); ok=await saveSite(s,d=>{ d.team=n.team; d.teamAt=nowIso(); d.keyAt=nowIso(); }); if(ok){ orgKey=n.key; orgKid=n.kid; } }
    else ok=await saveTeam(s,rest,{rotate:true});
    state.confirmTm=null; if(ok){ await saveOrg(`أزال ${nameOf(m.id)} من الفريق${r==="owner"?" وجدّد مفتاح التشفير":""}`); toast("أُزيل العضو"); } render(); return true; }
  return false;
}
async function changeRole(id, role){
  const s=mySite(); if(!s) return; const r=myRole(); const team=clone(s.team||[]); const m=team.find(x=>x.id===id);
  if(!m||!canManage(r,m)||!canManage(r,{role})) return;
  m.role=role; if(await saveTeam(s,team)){ await saveOrg(`غيّر دور ${nameOf(id)} إلى ${ROLE_LABEL[role]}`); toast("حُدّث الدور"); } render();
}
const PROP_STATUS={review:["بانتظار المراجعة","warn"],approved:["معتمد ومنشور","ok"],returned:["مُعاد للمحرر","bad"]};
function viewContent(s){
  const approver=can("publish"), all=state.org.proposals||[];
  const list=approver?all:all.filter(p=>p.by===actorId());
  wantNames(list.map(p=>p.by));
  const items=[...(s.news||[]).filter(n=>n.title).map(n=>["خبر",n]),...(s.pages||[]).filter(p=>p.title).map(p=>["صفحة",p])];
  const cnt=k=>items.filter(([,x])=>(x.status||"منشور")===k).length;
  const pv=state.propView?all.find(p=>p.id===state.propView):null;
  const card=p=>{ const [l,c]=PROP_STATUS[p.status]||["—",""];
    return `<div class="pj"><div class="sec-title"><div><h3 style="font-size:17px;color:var(--h2)">تعديلات ${esc(nameOf(p.by))}</h3><span class="muted num" style="font-size:12.5px">${esc((p.at||"").slice(0,16).replace("T"," "))}</span></div><span class="chip ${c}">${l}</span></div>
      <div class="chips">${(p.sections||[]).map(x=>`<span class="chip">${esc(x)}</span>`).join("")||`<span class="muted" style="font-size:13px">بدون تغييرات ظاهرة</span>`}</div>
      ${p.note?`<p class="notice" style="margin:0"><b>ملاحظة المراجعة:</b> ${esc(p.note)}</p>`:""}
      ${approver&&p.status==="review"?(state.returnFor===p.id?`<div class="field"><label for="ret-note">ما الذي يحتاج تعديلاً؟</label><input class="input" id="ret-note"><div class="chips"><button class="btn sm danger" data-pret2="${esc(p.id)}">إعادة للمحرر</button><button class="btn sm ghost" data-pretx>إلغاء</button></div></div>`
        :`<div class="chips"><button class="btn sm" data-pview="${esc(p.id)}">${state.propView===p.id?"إخفاء المعاينة":"معاينة"}</button><button class="btn sm primary" data-pok="${esc(p.id)}">اعتماد ونشر</button><button class="btn sm ghost danger" data-pret="${esc(p.id)}">إعادة للمحرر</button></div>`):""}
      ${pv&&pv.id===p.id?`<div class="prop-preview"><div id="preview">${renderSite(state.draft,state.previewTab,{preview:true})}</div></div>`:""}</div>`; };
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">دورة حياة المحتوى</h2><button class="btn primary" data-edit="${esc(s.slug)}">${approver?"تعديل الموقع":"اقتراح تعديلات"}</button></div>
    <ol class="lifecycle"><li><b>مسودة</b><span>قيد التحرير ولا تظهر للزوار</span></li><li><b>مراجعة</b><span>بانتظار موافقة المالك أو المدير</span></li><li><b>منشور</b><span>متاح للزوار</span></li><li><b>أرشيف</b><span>محفوظ ومخفي عن الزوار</span></li></ol>
    <div class="kpis"><div class="kpi"><b>${cnt("منشور")}</b><span>منشور</span></div><div class="kpi"><b>${cnt("مسودة")}</b><span>مسودة</span></div><div class="kpi"><b>${all.filter(p=>p.status==="review").length}</b><span>بانتظار المراجعة</span></div><div class="kpi"><b>${cnt("مؤرشف")}</b><span>مؤرشف</span></div></div>
    ${items.filter(([,x])=>(x.status||"منشور")!=="منشور").length?`<div class="tbl-wrap"><table><thead><tr><th>النوع</th><th>العنوان</th><th>الحالة</th></tr></thead><tbody>${items.filter(([,x])=>(x.status||"منشور")!=="منشور").map(([t,x])=>`<tr><td>${t}</td><td>${esc(x.title)}</td><td><span class="chip ${x.status==="مسودة"?"warn":""}">${esc(x.status)}</span></td></tr>`).join("")}</tbody></table></div><p class="hint">غيّر حالة الخبر أو الصفحة من «تعديل الموقع» ← «الأخبار والصفحات».</p>`:""}</div>
  <div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">${approver?"طلبات المراجعة":"تعديلاتي المرسلة"}</h2></div>
    ${list.length?list.slice(0,12).map(card).join(""):`<div class="empty"><p>${approver?"عندما يرسل محرر المحتوى تعديلاته تظهر هنا لتعتمدها وتنشرها.":"اضغط «اقتراح تعديلات» وعدّل الموقع، ثم أرسله للمراجعة."}</p></div>`}</div>`;
}
function viewVersions(s){
  const V=state.versions||[]; wantNames(V.map(v=>v.by));
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">سجل النسخ</h2><span class="muted" style="font-size:13.5px">نسخة محفوظة من الموقع مع كل نشر، باسم المحرر ووقت التعديل.</span></div>
    ${V.length?`<div class="tbl-wrap"><table><thead><tr><th>الوقت</th><th>بواسطة</th><th>الإجراء</th><th></th></tr></thead><tbody>${V.map((v,i)=>`<tr><td class="num">${esc((v.at||"").slice(0,16).replace("T"," "))}</td><td>${esc(nameOf(v.by))}</td><td>${esc(v.label||"نشر")}${i===0?` <span class="chip ok">الحالية</span>`:""}</td>
      <td>${i===0||!v.site?"":state.confirmVer===v.id?`<div class="chips"><button class="btn sm primary" data-vrest2="${esc(v.id)}">تأكيد الاستعادة</button><button class="btn sm ghost" data-vrestx>إلغاء</button></div>`:`<button class="btn sm" data-vrest="${esc(v.id)}">استعادة</button>`}</td></tr>`).join("")}</tbody></table></div>`
    :`<div class="empty"><p>تُحفظ نسخة تلقائياً في كل مرة يُنشر فيها الموقع أو تُعتمد تعديلات.</p></div>`}</div>`;
}
function viewLog(s){
  const L=(state.org.log||[]).filter(e=>(!state.lgm||e.by===state.lgm)&&(!state.lgq||String(e.a||"").includes(state.lgq)));
  const people=[...new Set((state.org.log||[]).map(e=>e.by))]; wantNames(people);
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">سجل الأنشطة</h2><div class="chips"><button class="btn" data-xlsx="log">تصدير السجل (Excel)</button></div></div>
    <div class="fbar"><div class="field"><label for="f-lgm">العضو</label><select class="input" id="f-lgm"><option value="">كل الأعضاء</option>${people.map(id=>`<option value="${esc(id)}" ${id===state.lgm?"selected":""}>${esc(nameOf(id))}</option>`).join("")}</select></div>
      <div class="field"><label for="f-lgq">بحث في الإجراء</label><input class="input" id="f-lgq" value="${esc(state.lgq||"")}" placeholder="مثل: المالية، نشر، دخول"></div></div>
    ${L.length?`<div class="tbl-wrap"><table><thead><tr><th>الوقت</th><th>العضو</th><th>الدور</th><th>الإجراء</th></tr></thead><tbody>${L.slice(0,200).map(e=>`<tr><td class="num">${esc((e.at||"").slice(0,19).replace("T"," "))}</td><td>${esc(nameOf(e.by))}</td><td>${e.role?roleChip(e.role):"—"}</td><td>${esc(e.a)}</td></tr>`).join("")}</tbody></table></div>`
      :`<div class="empty"><p>كل تعديل أو دخول إلى النظام الداخلي يُسجَّل هنا باسم العضو ووقته.</p></div>`}
    <p class="hint">السجل مشفّر ومتاح لفريق الجمعية فقط. صدّره Excel لحفظه في Google Drive أو أي أرشيف لديكم.</p></div>`;
}
function viewReports(s){
  const F=state.erp.fin.tx, y=thisYear(), yr=F.filter(t=>(t.date||"").startsWith(y)), inc=sumTx(yr,"in"), exp=sumTx(yr,"out");
  const progs=(s.programs||[]).filter(p=>p.title);
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">التقارير</h2><span class="chip">عرض فقط</span></div>
    <div class="kpis"><div class="kpi"><b>${sar(inc)}</b><span>إيرادات ${y}</span></div><div class="kpi"><b>${sar(exp)}</b><span>مصروفات ${y}</span></div><div class="kpi ${inc-exp<0?"neg":""}"><b>${sar(inc-exp)}</b><span>صافي ${y}</span></div></div>
    <div class="boxed"><h3>التقرير المالي السنوي ${y}</h3><div class="tbl-wrap"><table><thead><tr><th>البند</th><th>النوع</th><th>المبلغ</th></tr></thead><tbody>
      ${INC_CATS.map(c=>["in",c]).concat(EXP_CATS.map(c=>["out",c])).map(([ty,c])=>{ const a=yr.filter(t=>t.type===ty&&t.cat===c).reduce((x,t)=>x+(+t.amount||0),0); return a?`<tr><td>${esc(c)}</td><td>${ty==="in"?"إيراد":"مصروف"}</td><td class="num">${sar(a)}</td></tr>`:""; }).join("")}
      <tr><td><b>الفائض / العجز</b></td><td></td><td class="num"><b>${sar(inc-exp)}</b></td></tr></tbody></table></div></div>
    ${progs.length?`<div class="boxed"><h3>المشاريع</h3><div class="tbl-wrap"><table><thead><tr><th>المشروع</th><th>الحالة</th><th>الإنجاز</th><th>الميزانية</th><th>المصروف</th></tr></thead><tbody>${progs.map(p=>{ const it=state.erp.proj.items[p.title]||{}, b=Number(it.budget)||0, sp=F.filter(t=>t.type==="out"&&t.project===p.title).reduce((a,t)=>a+(+t.amount||0),0), pr=Math.max(0,Math.min(100,Number(p.progress)||0));
      return `<tr><td>${esc(p.title)}</td><td>${esc(p.status||"—")}</td><td><div class="bar" style="min-width:90px"><i style="width:${pr}%"></i></div></td><td class="num">${b?sar(b):"—"}</td><td class="num">${sar(sp)}</td></tr>`; }).join("")}</tbody></table></div></div>`:""}</div>`;
}
function permRow(m){ const keys=Object.keys(PERM_LABEL).filter(k=>myRole()==="owner"||!["sub","team"].includes(k));
  return `<tr class="permrow"><td colspan="4"><div class="toggles">${keys.map(k=>`<label class="check" for="pm-${esc(m.id)}-${k}"><input type="checkbox" id="pm-${esc(m.id)}-${k}" data-permk="${esc(m.id)}|${k}" ${permOf(m.role,m,k)?"checked":""}><span>${PERM_LABEL[k]}${(m.perms||{})[k]!==undefined?" ✱":""}</span></label>`).join("")}</div><p class="hint">✱ صلاحية مخصّصة تختلف عن الافتراضي لدور «${ROLE_LABEL[m.role]}».</p></td></tr>`; }
