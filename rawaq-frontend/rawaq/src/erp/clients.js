/* رواق · src/erp/clients.js — المالك: الشخص الثاني */
/* ---------- associations & clients portal ---------- */
function viewClients(){
  const s=mySite(), r=s?myRole():null, rv=s?reviewOf(s):{};
  const head=portalHead("بوابة الجمعيات والعملاء","خدمات الجمعيات المشتركة","تسجيل جمعية جديدة، والاشتراك وترقيته، ومتابعة التوثيق والنطاق.");
  const plans=`<div class="boxed"><h3>الخطط</h3><div class="pplans">${Object.entries(PLANS).map(([k,P])=>`<div class="pplan" style="cursor:default"><b>${P.name}</b><span class="pp">${P.price}${P.unit?` <small>${P.unit}</small>`:""}</span><small>${P.feats.slice(0,3).join(" · ")}</small>${!s||(r==="owner"&&planKey(s)!==k)?`<button class="btn sm ${k==="basic"?"primary":""}" data-plan-start="${k}">${P.contactOnly?"تواصل معنا":s?"الانتقال لهذه الخطة":"ابدأ بها"}</button>`:s&&planKey(s)===k?`<span class="chip ok">خطتك الحالية</span>`:""}</div>`).join("")}</div></div>`;
  let body="";
  if(state.admin) body+=`<div class="boxed admin-box"><div class="sec-title"><h3>إدارة المنصة</h3><button class="btn primary sm" data-go="verify">الاشتراكات والتحقق</button></div><div class="meta"><span><b>${state.sites.length}</b> جمعية</span><span><b>${state.sites.filter(isNew).length}</b> بانتظار التوثيق</span><span><b>${state.sites.filter(x=>planKey(x)!=="free"&&!planActive(x)).length}</b> اشتراك بانتظار التفعيل</span><span><b>${state.leads.filter(l=>l.status!=="done").length}</b> طلب مؤسسة</span></div></div>`;
  if(!s) body+=`<div class="pcards"><div class="pcard2"><h3>سجّل جمعيتك</h3><p>أنشئ موقع جمعيتك ونظامها الداخلي خلال دقائق، ثم تتحقق المنصة من ترخيصها.</p>${state.canWrite&&state.uid?`<button class="btn primary" data-go="new">+ تسجيل جمعية</button>`:`<p class="hint">افتح المنصة وأنت مسجّل الدخول بحسابك للتسجيل.</p>`}</div>
      <div class="pcard2"><h3>جمعيات متعددة الفروع</h3><p>للمؤسسات والجمعيات الكبيرة: فروع ولوحة موحدة واتفاقية مستوى خدمة.</p><button class="btn" data-golead>اطلب عرض خطة المؤسسات</button></div>
      <div class="pcard2"><h3>موظف في جمعية؟</h3><p>ادخل من بوابة الموظفين ببيانات دخولك الخاصة.</p><button class="btn" data-go="staff">بوابة الموظفين</button></div></div>`;
  else body+=`<div class="boxed"><div class="sec-title"><h3>${esc(s.name)}</h3>${roleChip(r)}</div>
      <div class="stcards"><div class="stc"><span class="k">التوثيق</span><span class="v">${rv.verified?`<span class="chip ok">✓ موثّقة</span>`:rv.rejected?`<span class="chip bad">تحتاج استكمال</span>`:`<span class="chip warn">قيد المراجعة</span>`}</span>${rv.note?`<span class="muted" style="font-size:13px">ملاحظة المنصة: ${esc(rv.note)}</span>`:""}</div>
        <div class="stc"><span class="k">الاشتراك</span><span class="v">${PLANS[planKey(s)].name}</span>${planKey(s)!=="free"?(planActive(s)?`<span class="chip ok">مفعّل</span>`:`<span class="chip warn">بانتظار التفعيل</span>`):""}</div>
        <div class="stc"><span class="k">النطاق</span><span class="v domain">${esc(addrOf(s))}</span></div></div>
      <div class="chips">${r==="owner"?`<button class="btn primary" data-edit="${esc(s.slug)}">تعديل بيانات الجمعية والموقع</button>`:""}<button class="btn" data-open="${esc(s.slug)}">فتح موقع الجمعية</button><button class="btn" data-go="staff">بوابة الموظفين</button></div></div>`;
  return head+body+plans; }
