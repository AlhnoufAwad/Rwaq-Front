/* رواق · src/erp/staff.js — المالك: الشخص الثاني */
/* ---------- employees: directory, HR records, and each person's login ---------- */
function staffRows(s){ const hr=state.org.hr||{}, team=(s.team&&s.team.length)?s.team:[{id:s._id,role:"owner"}];
  const acc=team.filter(m=>STAFF.includes(m.role)).map(m=>({key:m.id,acc:true,role:m.role,disabled:m.disabled,name:nameOf(m.id),h:hr[m.id]||{}}));
  const extra=Object.entries(hr).filter(([k])=>k.startsWith("x:")).map(([k,h])=>({key:k,acc:false,name:h.name||"—",h}));
  return acc.concat(extra); }
function assocSetBox(s){ if(myRole()!=="owner") return ""; const a=state.org.auth||{}, set=!!a.hash;
  return `<div class="boxed"><div class="sec-title"><h3>دخول الجمعية (الخطوة الأولى)</h3>${set?`<span class="chip ok">مفعّل</span>`:`<span class="chip warn">غير مفعّل</span>`}</div>
    <p class="muted" style="margin:0;font-size:13.5px">يوزر وكلمة مرور عامة للجمعية يكتبها الموظف أولاً، ثم يدخل ببياناته الشخصية.</p>
    <form class="erp-form" data-ops="assocset"><div class="row3"><div class="field"><label for="aa-u">يوزر الجمعية (ثابت)</label><input class="input" id="aa-u" dir="ltr" value="${esc(a.username||s.slug||"")}" ${set?"disabled":'required pattern="[a-z0-9._-]{3,30}"'}></div>
      <div class="field"><label for="aa-p">${set?"كلمة مرور جديدة":"كلمة المرور"}</label><input class="input" id="aa-p" type="password" autocomplete="new-password" dir="ltr" required></div><div class="field"><label for="aa-c">تأكيدها</label><input class="input" id="aa-c" type="password" autocomplete="new-password" dir="ltr" required></div></div>
      <div class="chips"><button class="btn primary" type="submit">${set?"تغيير كلمة مرور الجمعية":"تفعيل دخول الجمعية"}</button></div></form></div>`; }
async function assocSet(f){ const s=mySite(); if(myRole()!=="owner") return; const a=state.org.auth||{}, p1=$("#aa-p").value, p2=$("#aa-c").value;
  if(!pwOk(p1)){ toast("كلمة المرور 8 أحرف على الأقل وتشمل حروفاً وأرقاماً"); return; } if(p1!==p2){ toast("كلمتا المرور غير متطابقتين"); return; }
  const nx={username:a.username||low($("#aa-u").value),salt:b64(crypto.getRandomValues(new Uint8Array(16))),at:nowIso(),by:actorId()}; nx.hash=await pwHash(p1,nx.salt);
  state.org.auth=nx; if(await saveOrg(a.hash?"تغيير كلمة مرور دخول الجمعية":"تفعيل دخول الجمعية بيوزر وكلمة مرور")){ setUnlocked(assocKey(s),true); toast("حُفظ دخول الجمعية"); } render(); }
function viewStaff(s){
  const me=actorId(), canM=can("team"), c=myCreds(), rows=staffRows(s); wantNames(rows.filter(r=>r.acc).map(r=>r.key));
  const ed=state.stEdit, er=ed&&ed!=="new"?rows.find(r=>r.key===ed):null, eh=er?er.h:{}, ec=er&&er.acc?(credsOf(er.key)||{}):{};
  const mine=`<div class="boxed"><div class="sec-title"><h3>حسابي</h3>${c&&c.hash?`<span class="chip ok">بيانات الدخول مفعّلة</span>`:`<span class="chip warn">لا توجد بيانات دخول</span>`}</div>
    ${c&&c.must?`<p class="notice" style="margin:0">دخلت بكلمة مرور مؤقتة. اختر كلمة مرور جديدة الآن.</p>`:""}
    ${c&&c.hash?`<div class="meta"><span>اسم المستخدم <b dir="ltr">${esc(c.username)}</b></span><span>البريد <b dir="ltr">${esc(c.email||"—")}</b></span><span>الجوال <b dir="ltr">${esc(c.phone||"—")}</b></span></div>
      <form class="erp-form" data-ops="mypw"><div class="row3"><div class="field"><label for="mp-o">كلمة المرور الحالية</label><input class="input" id="mp-o" type="password" autocomplete="current-password" dir="ltr" required></div><div class="field"><label for="mp-n">الجديدة</label><input class="input" id="mp-n" type="password" autocomplete="new-password" dir="ltr" required></div><div class="field"><label for="mp-c">تأكيدها</label><input class="input" id="mp-c" type="password" autocomplete="new-password" dir="ltr" required></div></div><p class="hint">8 أحرف على الأقل وتشمل حروفاً وأرقاماً.</p><div class="chips"><button class="btn primary" type="submit">تغيير كلمة المرور</button></div></form>`
    :canM?`<form class="erp-form" data-ops="mypw" data-new="1"><div class="row3"><div class="field"><label for="mp-u">اسم المستخدم (ثابت)</label><input class="input" id="mp-u" dir="ltr" required pattern="[a-z0-9._-]{3,30}" placeholder="owner.${esc(s.slug||"")}"></div><div class="field"><label for="mp-e">البريد</label><input class="input" id="mp-e" type="email" dir="ltr" required></div><div class="field"><label for="mp-ph">الجوال</label><input class="input" id="mp-ph" dir="ltr" inputmode="tel" pattern="05[0-9]{8}" placeholder="05xxxxxxxx" required></div></div>
      <div class="row2"><div class="field"><label for="mp-n">كلمة المرور</label><input class="input" id="mp-n" type="password" autocomplete="new-password" dir="ltr" required></div><div class="field"><label for="mp-c">تأكيدها</label><input class="input" id="mp-c" type="password" autocomplete="new-password" dir="ltr" required></div></div><div class="chips"><button class="btn primary" type="submit">إنشاء بيانات دخولي</button></div></form>`
    :`<p class="muted" style="margin:0">يُنشئ لك مالك الجمعية أو مديرها اسم مستخدم وكلمة مرور مؤقتة، ثم تغيّرها من هنا.</p>`}</div>`;
  const form=canM&&ed?`<form class="erp-form" data-ops="staff" data-key="${esc(ed)}"><h3>${ed==="new"?"موظف جديد (بدون حساب في المنصة)":"بيانات "+esc(er?er.name:"")}</h3>
    ${ed==="new"||(er&&!er.acc)?`<div class="field"><label for="st-name">الاسم</label><input class="input" id="st-name" required value="${esc(eh.name||"")}"></div>`:""}
    <div class="row3"><div class="field"><label for="st-ti">المسمى الوظيفي</label><input class="input" id="st-ti" value="${esc(eh.title||"")}"></div><div class="field"><label for="st-dp">القسم</label><input class="input" id="st-dp" value="${esc(eh.dept||"")}" list="st-depts"></div><div class="field"><label for="st-hi">تاريخ التعيين</label><input class="input" id="st-hi" type="date" value="${esc(eh.hire||"")}"></div></div>
    <datalist id="st-depts">${["الإدارة التنفيذية","المالية","المشاريع","البرامج","التطوع","الإعلام والتواصل","الموارد البشرية","الخدمات"].map(x=>`<option value="${x}">`).join("")}</datalist>
    <div class="row2"><div class="field"><label for="st-ph">الجوال</label><input class="input" id="st-ph" dir="ltr" value="${esc(eh.phone||"")}"></div><div class="field"><label for="st-em">البريد</label><input class="input" id="st-em" type="email" dir="ltr" value="${esc(eh.email||"")}"></div></div>
    ${er&&er.acc?`<fieldset class="credbox"><legend>بيانات الدخول لهذا الموظف</legend><div class="row3"><div class="field"><label for="cr-u">اسم المستخدم (ثابت)</label><input class="input" id="cr-u" dir="ltr" pattern="[a-z0-9._-]{3,30}" value="${esc(ec.username||"")}" ${ec.username?"disabled":""}></div><div class="field"><label for="cr-e">بريد الدخول</label><input class="input" id="cr-e" type="email" dir="ltr" value="${esc(ec.email||eh.email||"")}"></div><div class="field"><label for="cr-ph">جوال الدخول</label><input class="input" id="cr-ph" dir="ltr" inputmode="tel" pattern="05[0-9]{8}" value="${esc(ec.phone||eh.phone||"")}"></div></div>
      <div class="field"><label for="cr-p">${ec.hash?"إعادة تعيين بكلمة مرور مؤقتة (اختياري)":"كلمة مرور مؤقتة"}</label><input class="input" id="cr-p" type="text" dir="ltr" autocomplete="off" ${ec.hash?"":"required"}></div><p class="hint">يدخل بها الموظف ثم يُطلب منه تغييرها من «حسابي».</p></fieldset>`:""}
    <div class="field"><label for="st-no">ملاحظات</label><input class="input" id="st-no" value="${esc(eh.notes||"")}"></div>
    <div class="chips"><button class="btn primary" type="submit">حفظ</button>${er&&!er.acc?(state.confirmSt?`<button type="button" class="btn danger" data-stdel2="${esc(er.key)}">تأكيد الحذف</button>`:`<button type="button" class="btn ghost danger" data-stdel>حذف</button>`):""}<button type="button" class="btn ghost" data-stx>إلغاء</button></div></form>`:"";
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">الموظفون</h2>${canM&&!ed?`<button class="btn" data-stnew>+ موظف بدون حساب</button>`:""}</div>${assocSetBox(s)}${mine}${form}
    <div class="tbl-wrap"><table><thead><tr><th>الاسم</th><th>المسمى</th><th>القسم</th><th>الجوال</th><th>البريد</th><th>التعيين</th><th>الدور</th><th>الدخول</th>${canM?"<th></th>":""}</tr></thead><tbody>${rows.map(r=>{ const cr=r.acc?credsOf(r.key):null;
      return `<tr><td><b>${esc(r.name)}</b>${r.key===me?` <span class="chip">أنت</span>`:""}</td><td>${esc(r.h.title||"—")}</td><td>${esc(r.h.dept||"—")}</td><td class="num" dir="ltr">${esc(r.h.phone||"—")}</td><td dir="ltr" style="text-align:right">${esc(r.h.email||"—")}</td><td class="num">${esc(r.h.hire||"—")}</td>
        <td>${r.acc?roleChip(r.role)+(r.disabled?` <span class="chip bad">موقوف</span>`:""):`<span class="chip">بدون حساب</span>`}</td><td>${r.acc?(cr&&cr.hash?`<span dir="ltr">${esc(cr.username)}</span>${cr.must?`<br><span class="chip warn">كلمة مرور مؤقتة</span>`:""}`:`<span class="chip warn">لم تُنشأ</span>`):"—"}</td>
        ${canM?`<td><button class="btn sm" data-stedit="${esc(r.key)}">${r.acc?"البيانات والدخول":"تعديل"}</button></td>`:""}</tr>`; }).join("")}</tbody></table></div>
    <p class="hint">أضف حسابات الموظفين من «الفريق والصلاحيات»، ثم أنشئ لكل واحد منهم اسم مستخدم وكلمة مرور مؤقتة من هنا.</p></div>`; }
async function staffSubmit(f){ const k=f.dataset.ops, g=id=>($("#"+id)?.value||"").trim(), s=mySite();
  if(k==="mypw"){ const me=actorId(), cur=credsOf(me), n=$("#mp-n")?.value||"", c2=$("#mp-c")?.value||"";
    if(!pwOk(n)){ toast("كلمة المرور 8 أحرف على الأقل وتشمل حروفاً وأرقاماً"); return; } if(n!==c2){ toast("كلمتا المرور غير متطابقتين"); return; }
    let next;
    if(f.dataset.new){ const u=low(g("mp-u")); if(credTaken(me,u)||credTaken(me,g("mp-e"))||credTaken(me,g("mp-ph"))){ toast("اسم المستخدم أو البريد أو الجوال مستخدم لموظف آخر"); return; } next={username:u,email:low(g("mp-e")),phone:g("mp-ph")}; }
    else { if(!(cur&&cur.hash&&(await pwHash($("#mp-o")?.value||"",cur.salt))===cur.hash)){ toast("كلمة المرور الحالية غير صحيحة"); return; } next=Object.assign({},cur); }
    next.salt=b64(crypto.getRandomValues(new Uint8Array(16))); next.hash=await pwHash(n,next.salt); next.must=false; next.at=nowIso(); next.by=me;
    state.org.creds=Object.assign({},state.org.creds||{},{[me]:next}); if(await saveOrg(f.dataset.new?"إنشاء بيانات دخول شخصية":"تغيير كلمة المرور الشخصية")){ setUnlocked(sessKey(s),true); toast(f.dataset.new?"أُنشئت بيانات دخولك":"تغيّرت كلمة مرورك"); } return render(); }
  if(k==="staff"){ if(!can("team")) return; const key=f.dataset.key==="new"?"x:"+rid():f.dataset.key, hr=(state.org.hr=state.org.hr||{});
    hr[key]=Object.assign({},hr[key]||{},{title:g("st-ti"),dept:g("st-dp"),hire:g("st-hi"),phone:g("st-ph"),email:g("st-em"),notes:g("st-no")},$("#st-name")?{name:g("st-name")}:{});
    let label=`تحديث بيانات الموظف ${$("#st-name")?g("st-name"):nameOf(key)}`;
    if($("#cr-e")){ const cur=credsOf(key)||{}, u=cur.username||low(g("cr-u")), e=low(g("cr-e")), ph=g("cr-ph"), p=$("#cr-p")?.value||"";
      if(!u){ toast("اكتب اسم المستخدم"); return; } if(!/^[a-z0-9._-]{3,30}$/.test(u)){ toast("اسم المستخدم: حروف إنجليزية صغيرة وأرقام ونقطة وشرطة"); return; }
      if([u,e,ph].some(v=>credTaken(key,v))){ toast("اسم المستخدم أو البريد أو الجوال مستخدم لموظف آخر"); return; }
      const next=Object.assign({},cur,{username:u,email:e,phone:ph,at:nowIso(),by:actorId()});
      if(p){ if(!pwOk(p)){ toast("كلمة المرور المؤقتة 8 أحرف على الأقل وتشمل حروفاً وأرقاماً"); return; } next.salt=b64(crypto.getRandomValues(new Uint8Array(16))); next.hash=await pwHash(p,next.salt); next.must=key!==actorId(); label=`${cur.hash?"إعادة تعيين":"إنشاء"} بيانات دخول ${nameOf(key)}`; }
      if(!next.hash){ toast("اكتب كلمة مرور مؤقتة"); return; }
      state.org.creds=Object.assign({},state.org.creds||{},{[key]:next}); }
    state.stEdit=null; if(await saveOrg(label)) toast("حُفظ"); return render(); } }
