/* رواق · src/public/register.js — المالك: الشخص الأول */
/* ---------- association registration request (from the landing page) ---------- */
const REG_STEPS=[["أرسل طلب التسجيل","عبّئ بيانات الجمعية والترخيص والمسؤول من «سجّل جمعيتك»."],["المراجعة والتوثيق","تراجع إدارة المنصة الطلب وتتحقق من الترخيص خلال أيام العمل."],["استلام بيانات الدخول","نتواصل معك ونفعّل حساب الجمعية بيوزر الجمعية وكلمة مرورها."],["تجهيز الموقع وإطلاقه","اختر القالب والهوية، وأضف المحتوى والموظفين، ثم انشر موقعك."]];
function regSteps(cur){ return `<ol class="reg-steps">${REG_STEPS.map(([t],i)=>`<li class="${i<cur?"done":i===cur?"cur":""}"><b>${i<cur?"✓":i+1}</b><span>${t}</span></li>`).join("")}</ol>`; }
function viewRegister(){
  const head=`<div class="portal-h"><span class="eyebrow">سجّل معنا</span><h1>طلب تسجيل جمعية في رواق</h1><p class="lead">عبّئ بيانات جمعيتك، ويصل الطلب لإدارة المنصة لمراجعته والتحقق من الترخيص، ثم نتواصل معك لتفعيل حسابك وموقعك.</p></div>
    <div class="chips" style="margin-bottom:8px"><button class="btn sm ghost" data-go="welcome">→ رجوع</button></div>${regSteps(state.regSent?1:0)}`;
  if(state.regSent) return head+`<div class="login-wrap"><div class="login"><div class="login-h"><span class="lg" style="background:#5F7A66">✓</span><div><b>وصل طلبك</b><span class="muted">رقم الطلب ${esc(state.regSent)}</span></div></div>
    <p style="margin:0">الخطوة التالية: يراجع فريق المنصة بيانات جمعيتك ويتحقق من الترخيص، ثم يتواصل معك على الجوال أو البريد ويسلّمك يوزر الجمعية وكلمة مرورها.</p>
    <div class="chips">${canStart()?`<button class="btn primary" data-plan-start="${esc(state.regPlan||"free")}">جهّز موقعك الآن</button>`:""}<button class="btn" data-go="welcome">الصفحة الرئيسية</button></div></div></div>`;
  const opt=a=>a.map(x=>`<option>${esc(x)}</option>`).join("");
  return head+`<form class="jform lp-form boxed" data-reg="1" style="max-width:760px">
    <h3 style="margin:0">بيانات الجمعية</h3>
    <div class="row2"><div class="field"><label for="r-o">اسم الجمعية</label><input class="input" id="r-o" name="o" required maxlength="120"></div><div class="field"><label for="r-l">رقم الترخيص</label><input class="input" id="r-l" name="l" required inputmode="numeric" maxlength="20" style="direction:ltr;text-align:right"></div></div>
    <div class="row3"><div class="field"><label for="r-c">المجال</label><select class="input" id="r-c" name="c" required><option value="">اختر</option>${opt(CATEGORIES)}</select></div><div class="field"><label for="r-r">المنطقة</label><select class="input" id="r-r" name="r" required><option value="">اختر</option>${opt(REGIONS)}</select></div><div class="field"><label for="r-y">المدينة</label><input class="input" id="r-y" name="y" maxlength="60"></div></div>
    <h3 style="margin:6px 0 0">المسؤول عن الطلب</h3>
    <div class="row2"><div class="field"><label for="r-n">الاسم</label><input class="input" id="r-n" name="n" required maxlength="80"></div><div class="field"><label for="r-j">الصفة</label><input class="input" id="r-j" name="j" placeholder="مثال: المدير التنفيذي" maxlength="60"></div></div>
    <div class="row2"><div class="field"><label for="r-p">الجوال</label><input class="input" id="r-p" name="p" inputmode="tel" pattern="05[0-9]{8}" placeholder="05xxxxxxxx" required style="direction:ltr;text-align:right"></div><div class="field"><label for="r-e">البريد الإلكتروني</label><input class="input" id="r-e" name="e" type="email" required style="direction:ltr;text-align:right"></div></div>
    <div class="row2"><div class="field"><label for="r-k">الخطة المطلوبة</label><select class="input" id="r-k" name="k">${Object.entries(PLANS).map(([k,P])=>`<option value="${k}" ${k===(state.pickPlan||"free")?"selected":""}>${esc(P.name)} · ${esc(P.price)}</option>`).join("")}</select></div><div class="field"><label for="r-u">يوزر الجمعية المقترح</label><input class="input" id="r-u" name="u" pattern="[a-z0-9-]{3,30}" placeholder="مثال: albir-riyadh" style="direction:ltr;text-align:right"></div></div>
    <div class="field"><label for="r-m">ملاحظات</label><textarea class="input" id="r-m" name="m" maxlength="800" placeholder="أي تفاصيل تفيدنا: عدد الفروع، احتياجكم، موقعكم الحالي…"></textarea></div>
    <label class="check"><input type="checkbox" name="a" required> أقرّ بصحة البيانات وأن الجمعية مرخّصة رسمياً.</label>
    <button class="btn primary" type="submit" style="justify-self:start">أرسل طلب التسجيل</button>${state.mode==="offline"?`<p class="muted" style="font-size:12.5px">وضع المعاينة: يظهر الطلب في «الاشتراكات والتحقق» ولا يُحفظ.</p>`:""}</form>`; }
async function regSubmit(f){ const fd=new FormData(f), g=k=>String(fd.get(k)||"").trim();
  const rec={kind:"join",org:g("o"),license:g("l"),category:g("c"),region:g("r"),city:g("y"),name:g("n"),role:g("j"),phone:g("p"),email:g("e"),plan:g("k")||"free",user:low(g("u")),message:g("m").slice(0,800),at:new Date().toISOString(),status:"new"};
  rec.branches=""; const btn=f.querySelector("button[type=submit]"); btn.disabled=true;
  try{ if(state.mode==="db"){ if(!state.uid) throw {code:"no_user"}; await db.doc("leads/"+state.uid).set(rec); } else state.leads.unshift(Object.assign({_id:"demo-"+Date.now()},rec));
    state.regSent="R-"+Date.now().toString(36).toUpperCase().slice(-6); state.regPlan=rec.plan; render(); scrollTo(0,0); toast("وصل طلب التسجيل"); }
  catch(err){ btn.disabled=false; toast(err.code==="no_user"?"سجّل الدخول لإرسال الطلب":err.code==="invalid_argument"?"صلاحيتك على هذه الصفحة لا تسمح بالإرسال":"تعذّر الإرسال، حاول مرة أخرى"); } }
