/* رواق · src/public/welcome.js — المالك: الشخص الأول */
async function setLead(id, patch){
  const cur=state.leads.find(l=>l._id===id); if(!cur) return;
  const next=Object.assign({},cur,patch); delete next._id;
  try{ if(state.mode==="db") await db.doc("leads/"+id).set(next); Object.assign(cur,patch); toast("حُفظ"); }catch(e){ toast("تعذّر الحفظ"); }
  render();
}
function canStart(){ return state.canEdit || (state.canWrite && !!state.uid); }
function startPlan(plan){
  if(PLANS[plan]?.contactOnly && !state.canEdit){ const el=document.getElementById("lead"); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); else go("welcome"); return; }
  const m=mySite();
  if(!m&&!state.canEdit&&!state.regSent){ state.pickPlan=plan; go("register"); return; }
  if(!canStart()){ toast(state.uid?"صلاحيتك على هذه الصفحة للاطلاع فقط":"سجّل الدخول إلى حسابك لتبدأ"); return; }
  if(m && !state.canEdit){ startEdit(m); state.draft.plan=plan; if(!PLANS[plan].templates.includes(state.draft.template)) state.draft.template="classic"; render(); return; }
  state.pickPlan=plan; go("new");
}
function viewWelcome(){
  const mine=mySite(), n=state.sites.length, v=state.sites.filter(s=>reviewOf(s).verified).length;
  const loading=state.mode==="loading";
  const cta = loading ? "" : `<button class="btn primary lg" data-go="register">سجّل جمعيتك الآن</button>`;
  const mock = renderSite(Object.assign({},SAMPLES[0],{color:"#697C70"}),"home",{preview:true});
  const feats=[["منشئ المواقع","قوالب جاهزة، وتخصيص الهوية البصرية، وإدارة الصفحات.","M4 5h16v14H4zM4 9h16"],["إدارة المحتوى","أخبار ومقالات بالصور، وصفحات إضافية بلا حدود.","M6 4h9l3 3v13H6zM9 10h6M9 14h6"],["إدارة المشاريع","عرض البرامج والمبادرات وأعداد المستفيدين وفئاتهم.","M4 20V10M10 20V4M16 20v-7M22 20H2"],
    ["مركز التقارير","رفع التقارير السنوية والمالية ومحاضر الجمعية تعزيزاً للشفافية.","M7 3h7l4 4v14H7zM10 13h5M10 17h5"],["بوابة التبرعات","صفحة تبرع وحملات بنسب إنجاز، وربط ببوابة دفع مرخصة.","M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"],["التواصل والتطوع","طلبات تطوع وعضوية وشراكات تصل مشفّرة إلى لوحة جمعيتك.","M4 6h16v10H8l-4 4z"]];
  const steps=REG_STEPS;
  return `${adminOk()?`<div class="adm-float"><button class="btn primary" data-go="admsite">✎ تحرير الموقع الرئيسي</button></div>`:""}${state.plat.announce?`<div class="ann-bar" role="note">${esc(state.plat.announce)}</div>`:""}<section class="lp-hero"><div class="lp-copy"><span class="eyebrow">منصة رواق لمواقع الجمعيات الأهلية</span>
      <h1>${esc(state.plat.heroTitle||"موقع احترافي لجمعيتك خلال دقائق")}</h1>
      <p class="lead">${esc(state.plat.heroLead||"أنشئ موقع جمعيتك بقوالب جاهزة، وانشر برامجك وتقاريرك، واستقبل المتطوعين والتبرعات من مكان واحد، بلا خبرة تقنية وبتكلفة أقل.")}</p>
      <div class="chips" style="gap:8px">${cta}<button class="btn lg" data-go="home">دليل الجمعيات</button></div>
      <div class="meta" style="margin-top:6px${state.plat.showStats===false?";display:none":""}"><span><b>${n}</b> جمعية على المنصة</span><span><b>${v}</b> موثّقة</span><span><b>4</b> خطوات للتسجيل</span></div></div>
    <div class="lp-mock" aria-hidden="true"><div class="lp-mock-in">${mock}</div></div></section>
    ${partnersHtml()}<section class="lp-sec"><span class="eyebrow">لماذا رواق</span><h2>الحضور الرقمي لم يعد رفاهية</h2>
      <div class="lp-why">${[["تكلفة أقل","بدل بناء موقع مخصص وصيانته، اشتراك واحد يشمل الاستضافة والتحديثات."],["بلا تعقيد تقني","موظف الجمعية يبني الموقع ويحدّثه بنماذج سهلة ومعاينة مباشرة."],["حوكمة وشفافية","مجلس الإدارة والتقارير والإفصاحات في مكان واحد وبشكل موحد."],["توثيق من المنصة","تتحقق المنصة من ترخيص الجمعية ويظهر شعار «موثّقة» في موقعها."]].map(([t,d])=>`<div><b>${t}</b><p>${d}</p></div>`).join("")}</div></section>
    <section class="lp-sec"><span class="eyebrow">مكونات المنصة</span><h2>كل ما تحتاجه جمعيتك على الإنترنت</h2>
      <div class="lp-feats">${feats.map(([t,d,ic])=>`<div class="lp-feat"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="${ic}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg><b>${t}</b><p>${d}</p></div>`).join("")}</div></section>
    <section class="lp-sec" id="howto"><span class="eyebrow">كيف تسجّل جمعيتك</span><h2>من الطلب إلى إطلاق موقعك في أربع خطوات</h2>
      <ol class="lp-steps">${steps.map(([t,d],i)=>`<li><b class="n">${i+1}</b><b>${t}</b><p>${d}</p></li>`).join("")}</ol>
      <div class="chips" style="margin-top:14px"><button class="btn primary lg" data-go="register">ابدأ التسجيل</button><button class="btn lg" data-scroll="plans">قارن الخطط</button></div></section>
    <section class="lp-sec" id="plans"><span class="eyebrow">الخطط والأسعار</span><h2>ابدأ مجاناً وترقَّ متى احتجت</h2>
      <div class="plans">${["free","basic","ent"].map(k=>{ const P=PLANS[k]; const cur=mine&&planKey(mine)===k;
        return `<div class="plan${P.popular?" popular":""}">${P.popular?`<span class="tag">الأكثر طلباً</span>`:""}<h3>${P.name}</h3><div class="price">${P.price}${P.unit?` <small>${P.unit}</small>`:""}</div>
        <ul>${P.feats.map(f=>`<li>${f}</li>`).join("")}</ul>
        ${cur?`<span class="chip ok" style="justify-self:stretch;text-align:center;padding:8px">خطتك الحالية</span>`:P.contactOnly?`<button class="btn" data-scroll="lead">${P.cta}</button>`:`<button class="btn ${P.popular?"primary gold":"primary"}" data-plan-start="${k}">${mine&&k!=="free"?"ترقية":P.cta}</button>`}</div>`; }).join("")}</div>
      <p class="hint" style="margin-top:10px">الأسعار لا تشمل الضريبة. الخطة الأساسية تُفعّل بعد تواصل فريق المنصة لإتمام الدفع، وحتى ذلك يعمل موقعك بمزايا الخطة التجريبية.</p></section>
    <section class="lp-sec" id="lead"><span class="eyebrow">تواصل معنا</span><h2>عندك سؤال، أو عندكم فروع متعددة واحتياج خاص؟</h2><p class="lead" style="margin-top:-4px">اكتب لنا ويرد عليك فريق المنصة. ولتسجيل جمعية جديدة استخدم <button class="linkbtn" data-go="register">نموذج التسجيل</button>.</p>
      ${state.leadSent?`<p class="ok-msg">وصل طلبك، وسيتواصل معك فريق المنصة قريباً.</p>`:
      `<form class="jform lp-form" data-lead="1"><div class="row2"><div class="field"><label for="l-n">الاسم</label><input class="input" id="l-n" name="n" required></div><div class="field"><label for="l-o">اسم الجهة</label><input class="input" id="l-o" name="o" required></div></div>
       <div class="row2"><div class="field"><label for="l-p">الجوال</label><input class="input" id="l-p" name="p" inputmode="tel" pattern="05[0-9]{8}" placeholder="05xxxxxxxx" required></div><div class="field"><label for="l-e">البريد الإلكتروني</label><input class="input" id="l-e" name="e" type="email"></div></div>
       <div class="row2"><div class="field"><label for="l-b">عدد الفروع</label><input class="input" id="l-b" name="b" inputmode="numeric" style="direction:ltr;text-align:right"></div><div></div></div>
       <div class="field"><label for="l-m">رسالتك</label><textarea class="input" id="l-m" name="m" maxlength="800"></textarea></div>
       <button class="btn primary" type="submit" style="justify-self:start">أرسل الطلب</button>${state.mode==="offline"?`<p class="muted" style="font-size:12.5px">وضع المعاينة: لن يُحفظ الطلب.</p>`:""}</form>`}</section>
    <footer class="lp-foot"><img class="lp-logo" src="${LOGO_CREAM}" alt="رواق"><span>© 2026 رواق: منصة مواقع الجمعيات الأهلية</span><nav class="lf-legal" aria-label="المستندات الرسمية">${LEGAL_DEFAULT.slice(0,4).map(x=>`<button class="linkbtn" data-legal="${x.k}">${esc(legalDoc(x.k).title)}</button>`).join("")}<button class="linkbtn" data-go="legal">المستندات الرسمية</button></nav></footer>`;
}
