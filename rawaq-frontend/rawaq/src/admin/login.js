/* رواق · src/admin/login.js — المالك: الشخص الأول */
/* platform administration login (kept in the director's private storage) */
const adminKey=()=>"admin|"+(state.uid||"demo-owner");
const adminOk=()=>state.admin&&isUnlocked(adminKey());
async function loadAdminCred(){ if(state.adminCredLoaded||state.adminCredLoading) return; if(isDemoish()){ state.adminCredLoaded=true; return; }
  state.adminCredLoading=true; try{ const sn=await db.doc(`data/users/${state.uid}/admincred`).get(); state.adminCred=sn.exists?sn.data():null; }catch(_){ state.adminCred=null; }
  state.adminCredLoading=false; state.adminCredLoaded=true; render(); }
async function saveAdminCred(c){ state.adminCred=c; if(isDemoish()) return true; try{ await db.doc(`data/users/${state.uid}/admincred`).set(c); return true; }catch(_){ toast("تعذّر الحفظ، حاول مرة أخرى"); return false; } }
function adminLoginBox(){ const c=state.adminCred||{}, by=state.lgBy||"username", LB=LOGIN_BY.find(x=>x[0]===by), wait=state.loginWait&&state.loginWait>Date.now();
  return `<div class="login admin-login"><div class="login-h"><span class="lg">⚙</span><div><b>إدارة المنصة</b><span class="muted">دخول مديرة المنصة</span></div></div>
    <form data-ops="admlogin" class="login-f"><div class="field"><span class="lbl">الدخول بـ</span><div class="seg" role="radiogroup" aria-label="طريقة الدخول">${LOGIN_BY.map(([k,l])=>`<button type="button" role="radio" aria-checked="${k===by}" data-lgby="${k}">${l}</button>`).join("")}</div></div>
      <div class="field"><label for="al-u">${LB[1]}</label><input class="input" id="al-u" type="${LB[2]}" inputmode="${LB[3]}" placeholder="${LB[4]}" autocomplete="username" required dir="ltr" style="text-align:right" ${by==="phone"?'pattern="05[0-9]{8}"':""}></div>
      <div class="field"><label for="al-p">كلمة المرور</label><input class="input" id="al-p" type="password" autocomplete="current-password" required dir="ltr" style="text-align:right"></div>
      <button class="btn primary" type="submit" ${wait?"disabled":""}>${wait?"حاول بعد دقيقة":"دخول الإدارة"}</button></form>
    ${isDemoish()&&c.username?`<p class="hint">في وضع المعاينة: <b dir="ltr">${esc(c.username)}</b> أو <b dir="ltr">${esc(c.email)}</b> أو <b dir="ltr">${esc(c.phone)}</b>، وكلمة المرور <b dir="ltr">Rwaq2026</b>.</p>`:""}</div>`; }
function adminSetupBox(){ return `<div class="login admin-login"><div class="login-h"><span class="lg">⚙</span><div><b>إنشاء دخول إدارة المنصة</b><span class="muted">مرة واحدة فقط</span></div></div>
  <form data-ops="admset" class="login-f"><div class="field"><label for="as-u">اسم المستخدم (ثابت)</label><input class="input" id="as-u" dir="ltr" required pattern="[a-z0-9._-]{3,30}" placeholder="admin.rwaq"></div>
    <div class="field"><label for="as-e">البريد الإلكتروني</label><input class="input" id="as-e" type="email" dir="ltr" required></div>
    <div class="field"><label for="as-ph">رقم الجوال</label><input class="input" id="as-ph" dir="ltr" inputmode="tel" pattern="05[0-9]{8}" placeholder="05xxxxxxxx" required></div>
    <div class="field"><label for="as-p">كلمة المرور</label><input class="input" id="as-p" type="password" autocomplete="new-password" dir="ltr" required></div>
    <div class="field"><label for="as-c">تأكيدها</label><input class="input" id="as-c" type="password" autocomplete="new-password" dir="ltr" required></div>
    <p class="hint">8 أحرف على الأقل وتشمل حروفاً وأرقاماً. تُحفظ في مساحتك الخاصة ولا يطّلع عليها أحد.</p><button class="btn primary" type="submit">إنشاء الدخول</button></form></div>`; }
function viewAdminLogin(){
  const head=portalHead("دخول الموظفين","إدارة المنصة");
  if(!state.admin) return head+pcard("هذه الجهة لإدارة المنصة فقط","إن كنت موظفاً في جمعية فادخل من «جمعيتي».",`<button class="btn primary" data-go="myorg">جمعيتي</button><button class="btn ghost" data-go="hub">رجوع</button>`);
  if(isDemoish()) state.adminCredLoaded=true;
  if(!state.adminCredLoaded){ setTimeout(loadAdminCred,0); return head+`<div class="empty"><h3>جارٍ التحميل…</h3></div>`; }
  if(adminOk()) { setTimeout(()=>go("admorgs"),0); return head; }
  return head+`<div class="login-wrap">${state.adminCred&&state.adminCred.hash?adminLoginBox():adminSetupBox()}</div><div class="chips" style="justify-content:center"><button class="btn ghost" data-go="hub">رجوع</button></div>`; }
function viewAdminAcct(){ if(!adminOk()) return viewAdminLogin(); const c=state.adminCred||{};
  return `<div class="head-row"><div><span class="eyebrow">إدارة المنصة</span><h1 style="font-size:30px">حساب الإدارة</h1></div></div>${adminSwitch("admacct")}
    <div class="boxed"><div class="meta"><span>اسم المستخدم <b dir="ltr">${esc(c.username||"")}</b></span><span>البريد <b dir="ltr">${esc(c.email||"")}</b></span><span>الجوال <b dir="ltr">${esc(c.phone||"")}</b></span></div>
    <form class="erp-form" data-ops="admpw"><div class="row3"><div class="field"><label for="ap-o">كلمة المرور الحالية</label><input class="input" id="ap-o" type="password" dir="ltr" required></div><div class="field"><label for="ap-n">الجديدة</label><input class="input" id="ap-n" type="password" dir="ltr" required></div><div class="field"><label for="ap-c">تأكيدها</label><input class="input" id="ap-c" type="password" dir="ltr" required></div></div><div class="chips"><button class="btn primary" type="submit">تغيير كلمة المرور</button></div></form></div>`; }
async function adminSubmit(f){ const k=f.dataset.ops, g=id=>($("#"+id)?.value||"").trim();
  if(k==="admset"){ const p1=$("#as-p").value, p2=$("#as-c").value; if(!pwOk(p1)){ toast("كلمة المرور 8 أحرف على الأقل وتشمل حروفاً وأرقاماً"); return; } if(p1!==p2){ toast("كلمتا المرور غير متطابقتين"); return; }
    const c={username:low(g("as-u")),email:low(g("as-e")),phone:g("as-ph"),salt:b64(crypto.getRandomValues(new Uint8Array(16))),at:nowIso()}; c.hash=await pwHash(p1,c.salt);
    if(await saveAdminCred(c)){ setUnlocked(adminKey(),true); toast("أُنشئ دخول الإدارة"); go("admorgs"); } return; }
  if(k==="admlogin"){ if(state.loginWait&&state.loginWait>Date.now()) return; const c=state.adminCred||{}, by=state.lgBy||"username", id=low(g("al-u")), ok=!!c[by]&&low(c[by])===id&&(await pwHash($("#al-p").value,c.salt))===c.hash;
    if(!ok){ state.loginFails=(state.loginFails||0)+1; if(state.loginFails>=5){ state.loginWait=Date.now()+60000; state.loginFails=0; setTimeout(()=>render(),60500); } toast("بيانات الدخول غير صحيحة"); render(); return; }
    state.loginFails=0; setUnlocked(adminKey(),true); toast("أهلاً بك في إدارة المنصة"); go("admorgs"); return; }
  if(k==="admpw"){ const c=state.adminCred||{}; if((await pwHash($("#ap-o").value,c.salt))!==c.hash){ toast("كلمة المرور الحالية غير صحيحة"); return; }
    const p1=$("#ap-n").value, p2=$("#ap-c").value; if(!pwOk(p1)){ toast("كلمة المرور 8 أحرف على الأقل وتشمل حروفاً وأرقاماً"); return; } if(p1!==p2){ toast("كلمتا المرور غير متطابقتين"); return; }
    const nx=Object.assign({},c,{salt:b64(crypto.getRandomValues(new Uint8Array(16))),at:nowIso()}); nx.hash=await pwHash(p1,nx.salt); if(await saveAdminCred(nx)) toast("تغيّرت كلمة مرور الإدارة"); render(); } }
