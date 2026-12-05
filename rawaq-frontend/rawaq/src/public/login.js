/* رواق · src/public/login.js — المالك: الشخص الأول */
function assocBox(s){ const wait=state.loginWait&&state.loginWait>Date.now();
  return `<div class="login" style="--site:#2D3536"><div class="login-h"><span class="lg">ر</span><div><b>دخول الجمعية</b><span class="muted">الخطوة 1 من 2: اكتب يوزر جمعيتك وكلمة مرورها</span></div></div>
    <form data-ops="assoclogin" class="login-f"><div class="field"><label for="ag-u">اسم مستخدم الجمعية</label><input class="input" id="ag-u" autocomplete="organization" required dir="ltr" style="text-align:right"></div>
      <div class="field"><label for="ag-p">كلمة مرور الجمعية</label><input class="input" id="ag-p" type="password" autocomplete="current-password" required dir="ltr" style="text-align:right"></div>
      <button class="btn primary" type="submit" ${wait?"disabled":""}>${wait?"حاول بعد دقيقة":"متابعة"}</button></form>
    <p class="hint">بعدها يدخل الموظف ببياناته الخاصة: اسم المستخدم أو البريد أو رقم الجوال.</p>
    ${isDemoish()?`<p class="hint">للتجربة فقط: جمعية تجريبية يوزرها <b dir="ltr">${esc(assocUser(s))}</b> وكلمة مرورها <b dir="ltr">Rwaq2026</b>.</p>`:""}</div>`; }
const LOGIN_BY=[["username","اسم المستخدم","text","text","مثال: sara.alawfi"],["email","البريد الإلكتروني","email","email","name@example.org"],["phone","رقم الجوال","tel","tel","05xxxxxxxx"]];
function loginBox(s){ if(needAssoc(s)) return assocBox(s); const c=myCreds()||{}, logo=assetUrl(s.logoId), wait=state.loginWait&&state.loginWait>Date.now(), by=state.lgBy||"username", LB=LOGIN_BY.find(x=>x[0]===by), two=!!(state.org.auth&&state.org.auth.hash);
  return `<div class="login" style="--site:${esc(s.color||COLORS[0])}"><div class="login-h">${logo?`<img src="${esc(logo)}" alt="">`:`<span class="lg">${esc((s.name||"ج").replace(/^جمعية\s*/,"")[0]||"ج")}</span>`}<div><b>${esc(s.name)}</b><span class="muted">${two?"الخطوة 2 من 2: دخول الموظف":"دخول الموظفين"}</span></div></div>
    <form data-ops="login" data-org="${esc(s._id)}" class="login-f"><div class="field"><span class="lbl">الدخول بـ</span><div class="seg" role="radiogroup" aria-label="طريقة الدخول">${LOGIN_BY.map(([k,l])=>`<button type="button" role="radio" aria-checked="${k===by}" data-lgby="${k}">${l}</button>`).join("")}</div></div>
      <div class="field"><label for="lg-u">${LB[1]}</label><input class="input" id="lg-u" type="${LB[2]}" inputmode="${LB[3]}" placeholder="${LB[4]}" autocomplete="username" required dir="ltr" style="text-align:right" ${by==="phone"?'pattern="05[0-9]{8}"':""}></div>
      <div class="field"><label for="lg-p">كلمة المرور</label><input class="input" id="lg-p" type="password" autocomplete="current-password" required dir="ltr" style="text-align:right"></div>
      <button class="btn primary" type="submit" ${wait?"disabled":""}>${wait?"حاول بعد دقيقة":"دخول"}</button>
      <details><summary class="muted" style="font-size:13px">نسيت كلمة المرور؟</summary><p class="hint">يعيد مالك الجمعية أو مديرها تعيين كلمة مرورك من «الموظفون»، ثم تغيّرها أنت من «حسابي».</p></details></form>
    ${two?`<div class="chips"><button type="button" class="btn sm ghost" data-assocout>تغيير الجمعية</button></div>`:""}
    ${isDemoish()?`<p class="hint">في وضع المعاينة جرّب أي موظف بكلمة المرور <b dir="ltr">Rwaq2026</b>: <b dir="ltr">owner.birr</b> (المالك)، <b dir="ltr">sara.alawfi</b> (المدير التنفيذي)، <b dir="ltr">munira.f</b> (المالية)، <b dir="ltr">sami.p</b> (المشاريع)، <b dir="ltr">fahad.e</b> (المحتوى). أو بالجوال مثل <b dir="ltr">0550000003</b>.</p>`:""}</div>`; }
function portalHead(eb,t,p){ return `<div class="portal-h"><span class="eyebrow">${eb}</span><h1>${t}</h1>${p?`<p class="lead">${p}</p>`:""}</div>`; }
function pcard(t,p,btns){ return `<div class="login-wrap"><div class="login"><div class="login-h"><span class="lg">ر</span><div><b>${t}</b><span class="muted">منصة رواق للجمعيات الأهلية</span></div></div><p style="margin:0">${p}</p><div class="chips">${btns}</div></div></div>`; }
function viewSignin(){
  const s=mySite(), head=portalHead("دخول الموظفين · جمعيتي",s&&!needAssoc(s)?esc(s.name):"دخول الجمعية","أولاً يوزر الجمعية وكلمة مرورها، ثم يدخل الموظف ببياناته الخاصة: اسم المستخدم أو البريد أو رقم الجوال.")+`<div class="chips" style="margin-bottom:8px"><button class="btn sm ghost" data-go="hub">→ رجوع</button></div>`;
  if(state.mode==="loading") return head+`<div class="empty"><h3>جارٍ التحميل…</h3></div>`;
  if(!state.uid) return head+pcard("سجّل الدخول بحسابك أولاً","افتح المنصة من رابطها وأنت مسجّل الدخول بحسابك، ثم ادخل من هنا.",`<button class="btn" data-go="home">مواقع الجمعيات</button>`);
  if(!s) return head+pcard("حسابك غير مرتبط بجمعية","إن كنت موظفاً فاطلب من مالك الجمعية إضافتك من «الفريق والصلاحيات».",`<button class="btn" data-go="home">مواقع الجمعيات</button>`);
  if(myRole()==="pm") return head+pcard(`أهلاً بك في ${esc(s.name)}`,"مدير المشروع يدخل مباشرة إلى مشاريعه.",`<button class="btn primary" data-go="dash">مشاريعي</button>`);
  if(!isDemoish()&&!state.erpLoaded) return head+`<div class="empty"><h3>جارٍ التحقق…</h3></div>`;
  const c=myCreds();
  if(!c||!c.hash) return head+pcard(`${esc(s.name)}`,can("team")?"لم تُنشأ بيانات دخولك بعد. أنشئها من «الموظفون» ← «حسابي»، ثم أنشئ بيانات كل موظف.":"لم تُنشأ بيانات دخولك بعد. اطلب من مالك الجمعية أو مديرها إنشاءها، وحتى ذلك تدخل اللوحة بحسابك.",`<button class="btn primary" data-gostaff>${can("team")?"إنشاء بيانات الدخول":"لوحة الجمعية"}</button>`);
  if(isUnlocked(sessKey(s))) return head+pcard(`أنت داخل ${esc(s.name)}`,`مسجّل باسم المستخدم <b dir="ltr">${esc(c.username)}</b>.`,`<button class="btn primary" data-go="dash">لوحة الجمعية</button><button class="btn ghost" data-signout>تسجيل الخروج</button>`);
  return head+`<div class="login-wrap">${loginBox(s)}</div>`; }
function viewLogin(){ const s=state.sites.find(x=>x.slug===state.slug);
  if(!s) return `<div class="empty"><h3>لم نجد هذه الجمعية</h3><button class="btn" data-go="home">العودة</button></div>`;
  const m=mySite(); if(state.uid&&m&&m._id===s._id) return viewSignin();
  return portalHead("دخول الموظفين",`موظفو ${esc(s.name)}`)+pcard("حسابك غير مضاف لهذه الجمعية","يضيفك مالك الجمعية من «الفريق والصلاحيات» ويُنشئ لك اسم مستخدم وكلمة مرور، ثم تدخل من هنا.",`<button class="btn" data-open="${esc(s.slug)}">العودة لموقع الجمعية</button>`); }



/* ---------- staff entry: two sides, each with its own login ---------- */
function viewHub(){
  const s=mySite(), head=portalHead("دخول الموظفين","اختر وجهتك","لكل جهة دخول خاص وأزرار خاصة.");
  return head+`<div class="hub2">
    <button type="button" class="side side-admin" data-go="adminarea"><span class="side-ic" aria-hidden="true">⚙</span><b>إدارة المنصة</b><span>الجمعيات · الاشتراكات والتحقق · مراقبة المنصة</span><small>${state.admin?(adminOk()?"أنت داخل إدارة المنصة":"يُدخل إليها بيوزر الإدارة"):"لإدارة المنصة فقط"}</small></button>
    <button type="button" class="side side-org" data-go="myorg"><span class="side-ic" aria-hidden="true">▦</span><b>جمعيتي</b><span>${s?esc(s.name):"لموظفي الجمعيات"}</span><small>${s?(locked()?"يُدخل إليها بيوزر الموظف الخاص":"أنت داخل لوحة جمعيتك"):"يُدخل إليها بيوزر الموظف الخاص"}</small></button></div>`; }
