/* رواق · src/public/editor.js — المالك: الشخص الأول */
/* ---------- editor ---------- */
const STEPS=["التسجيل والتحقق","الأساسيات","الهوية والقالب","التعريف والبرامج","الأخبار والصفحات","التطوع والعضوية","الحوكمة والشفافية","التبرعات","التواصل والنطاق","الظهور في البحث","المراجعة والنشر"];
const PHASES=[["التسجيل",[0,1]],["الهوية",[2]],["المحتوى",[3,4,5,6,7,8,9]],["المراجعة",[10]],["النشر",[]],["النظام الداخلي",[]]];
const STEP_OF={programs:3,pages:4,"rep.name":0,"rep.phone":0,"rep.email":0,agree:0,name:1,slug:1,license:1,customDomain:8,"notify.email":8,"contact.email":8,"donate.iban":7,"donate.link":7};
function fld(label,path,o={}){
  const v=getP(state.draft,path)??"";
  const id="d-"+path.replace(/\./g,"-");
  const err=state.errors[path];
  let ctl;
  if(o.select) ctl=`<select class="input" id="${id}" data-p="${path}">${o.select.map(x=>`<option ${x===v?"selected":""}>${esc(x)}</option>`).join("")}</select>`;
  else if(o.area) ctl=`<textarea class="input" id="${id}" data-p="${path}" placeholder="${esc(o.ph||"")}">${esc(v)}</textarea>`;
  else ctl=`<input class="input" id="${id}" data-p="${path}" value="${esc(v)}" placeholder="${esc(o.ph||"")}" ${o.type?`type="${o.type}"`:""} ${o.ltr?'style="direction:ltr;text-align:right"':""}>`;
  return `<div class="field"><label for="${id}">${label}</label>${ctl}${o.hint?`<span class="hint">${o.hint}</span>`:""}${err?`<span class="err">${err}</span>`:""}</div>`;
}
function chk(label,path){ const v=!!getP(state.draft,path); const id="d-"+path.replace(/\./g,"-");
  return `<label class="check" for="${id}"><input type="checkbox" id="${id}" data-p="${path}" ${v?"checked":""}><span>${label}</span></label>${state.errors[path]?`<span class="err">${state.errors[path]}</span>`:""}`; }
function upl(label,path,kind,hint){
  const v=getP(state.draft,path), url=assetUrl(v), busy=state.uploading[path];
  const can = state.mode!=="db" || !!assets;
  const id="u-"+path.replace(/\./g,"-");
  return `<div class="field"><label for="${id}">${label}</label><div class="upl">
    ${url?(kind==="image"?`<img class="upl-thumb" src="${esc(url)}" alt="">`:`<a class="chip ok" href="${esc(url)}" target="_blank" rel="noopener">✓ ملف مرفوع</a>`):""}
    ${can?`<label class="btn sm" for="${id}">${busy?"جارٍ الرفع…":(url?"استبدال":"رفع ملف")}</label><input type="file" id="${id}" hidden data-up="${path}" data-kind="${kind}" accept="${kind==="image"?"image/png,image/jpeg,image/webp,image/svg+xml":"application/pdf"}">`:""}
    ${url?`<button type="button" class="btn sm ghost danger" data-clear="${path}">إزالة</button>`:""}</div>
    <span class="hint">${can?(hint||""):"رفع الملفات غير متاح لصلاحيتك على هذه الصفحة."}</span></div>`;
}
function rep(key,title,itemLabel,fields){
  const arr=state.draft[key];
  const lim=LIMIT_OF[key]?PLANS[planKey(state.draft)][LIMIT_OF[key]]:Infinity, full=arr.length>=lim;
  return `<div class="field"><div class="sec-title"><h4>${title}${lim!==Infinity?` <small class="muted" style="font-weight:400">(${arr.length}/${lim})</small>`:""}</h4><button type="button" class="btn sm" data-add="${key}" ${full?"disabled":""}>+ إضافة</button></div>
   ${full?`<span class="hint">وصلت للحد في الخطة التجريبية. الخطة الأساسية بلا حدود.</span>`:""}${state.errors[key]?`<span class="err">${state.errors[key]}</span>`:""}
   ${arr.map((it,i)=>`<div class="rep"><div class="rep-head"><span>${itemLabel} ${i+1}</span><button type="button" class="btn sm ghost danger" data-rm="${key}.${i}">إزالة</button></div>
   ${fields.map(f=> f[2]&&f[2].gallery ? gal(f[0],`${key}.${i}.${f[1]}`) : f[2]&&f[2].upload ? upl(f[0],`${key}.${i}.${f[1]}`,f[2].upload,f[2].hint) : fld(f[0],`${key}.${i}.${f[1]}`,f[2]||{})).join("")}</div>`).join("")}</div>`;
}
function checklist(d){
  const has=(k,f)=>(d[k]||[]).some(x=>x[f]);
  const items=[[d.name&&d.slug,"الاسم والنطاق الفرعي"],[d.license,"رقم الترخيص"],[d.licenseFileId,"شهادة الترخيص مرفوعة للتحقق"],[d.logoId,"الشعار"],[d.about,"نبذة عن الجمعية"],
    [has("programs","title"),"برنامج أو مشروع واحد على الأقل"],[has("news","title"),"خبر واحد على الأقل"],[has("docs","title"),"تقرير أو إفصاح واحد على الأقل"],
    [hasDonate(d),"صفحة التبرع"],[d.seo&&d.seo.description,"وصف محركات البحث"],[d.contact?.phone||d.contact?.email,"بيانات التواصل"],[d.notify?.email,"بريد الإشعارات"]];
  return `<ul class="clist">${items.map(([ok,l])=>`<li class="${ok?"ok":"no"}">${l}</li>`).join("")}</ul>`;
}
function planPicker(d){
  const keys = state.canEdit ? ["free","basic","ent"] : ["free","basic"];
  const rv = reviewOf({_id:state.editingId});
  return `<div class="field"><div class="sec-title"><h4>خطة الاشتراك</h4>${state.editingId&&planKey(d)!=="free"?`<span class="chip ${rv.planActive?"ok":"warn"}">${rv.planActive?"مفعّلة":"بانتظار التفعيل"}</span>`:""}</div>
    <div class="pplans">${keys.map(k=>{ const P=PLANS[k]; return `<button type="button" class="pplan" data-plan="${k}" aria-pressed="${planKey(d)===k}"><b>${P.name}</b><span class="pp">${P.price}${P.unit?` <small>${P.unit}</small>`:""}</span><small>${P.feats.slice(0,2).join(" · ")}</small></button>`; }).join("")}</div>
    ${!state.canEdit?`<span class="hint">للمؤسسات متعددة الفروع: <button type="button" class="linkbtn" data-go="welcome">تواصل معنا</button>. الخطط المدفوعة تُفعّل بعد تواصل فريق المنصة لإتمام الدفع، وحتى ذلك يعمل الموقع بمزايا الخطة التجريبية.</span>`:`<span class="hint">الخطط المدفوعة تُفعّل من صفحة «الاشتراكات والتحقق».</span>`}</div>`;
}
function stepBody(){
  const d=state.draft, ed=!!state.editingSlug;
  switch(state.step){
    case 0: if(editorRole()!=="owner") return `<p class="notice"><b>بيانات التسجيل والاشتراك</b> يديرها مالك الجمعية، وتراها المنصة فقط للتحقق.</p>`;
      return `${planPicker(d)}<p class="notice">${state.canEdit&&!d.mine?"<b>إنشاء بواسطة المنصة:</b> سيُنشأ الموقع كموقع تديره المنصة. بيانات المسؤول اختيارية.":"<b>تسجيل الجمعية:</b> هذه البيانات تراها المنصة فقط للتحقق من الجمعية، ولا تظهر في الموقع."}</p>
      ${state.canEdit&&!state.editingId&&!mySite()&&state.uid?chk("أسجّل هذه الجمعية باسمي (أنا مسؤولها وأدير موقعها وطلباتها)","mine"):""}
      <div class="row2">${fld("اسم المسؤول","rep.name",{ph:"الاسم الكامل"})}${fld("الصفة","rep.role",{ph:"المدير التنفيذي"})}</div>
      <div class="row2">${fld("جوال المسؤول","rep.phone",{ph:"05xxxxxxxx",ltr:true})}${fld("بريد المسؤول","rep.email",{ltr:true,type:"email"})}</div>
      ${upl("شهادة ترخيص الجمعية (PDF)","licenseFileId","pdf","تُستخدم للتحقق من الجمعية فقط ولا تُنشر في الموقع.")}
      ${chk("أقر بصحة البيانات وأن الجمعية مرخصة نظامياً، وأوافق على شروط استخدام المنصة.","agree")}`;
    case 1: return `${fld("اسم الجمعية","name",{ph:"جمعية البر الخيرية بالمدينة"})}
      <div class="field"><label for="d-slug">النطاق الفرعي</label><div class="slug"><span>.${DOMAIN}</span><input id="d-slug" data-p="slug" value="${esc(d.slug)}" placeholder="birr-madinah" ${ed?"disabled":""}></div>
      <span class="hint">${ed?"لا يمكن تغيير النطاق بعد النشر.":"حروف إنجليزية صغيرة وأرقام وشرطة، من 3 إلى 30 حرفاً."}</span>${state.errors.slug?`<span class="err">${state.errors.slug}</span>`:""}</div>
      <div class="row2">${fld("المجال","category",{select:CATEGORIES})}${fld("رقم الترخيص","license",{ph:"1093",ltr:true})}</div>
      <div class="row2">${fld("المنطقة","region",{select:REGIONS})}${fld("المدينة","city",{ph:"المدينة المنورة"})}</div>
      <div class="row2">${fld("سنة التأسيس (هـ)","founded",{ph:"1415",ltr:true})}${fld("الجهة المشرفة فنياً","supervisor")}</div>`;
    case 2: return `${upl("شعار الجمعية","logoId","image","PNG أو JPG أو SVG، يفضّل مربعاً بخلفية شفافة.")}
      <div class="field"><label>القالب</label><div class="tpls" style="--site:${esc(d.color)}">${TEMPLATES.map(([k,l,h])=>{ const ok=PLANS[planKey(d)].templates.includes(k); return `<button type="button" class="tpl" data-tpl="${k}" aria-pressed="${(d.template||"classic")===k}" ${ok?"":"disabled"}><span class="mini ${k}"><i></i><i></i><i></i></span><b>${l}${ok?"":" 🔒"}</b><small>${ok?h:"متاح في الخطة الأساسية"}</small></button>`; }).join("")}</div></div>
      <div class="field"><label>لون الهوية</label><div class="swatches">${COLORS.map(c=>`<button type="button" class="swatch" style="background:${c}" data-color="${c}" aria-pressed="${c===d.color}" aria-label="لون ${c}"></button>`).join("")}
      <label class="swatch custom" title="لون مخصص" style="background:${COLORS.includes(d.color)?"conic-gradient(red,yellow,lime,cyan,blue,magenta,red)":esc(d.color)}" aria-pressed="${!COLORS.includes(d.color)}"><input type="color" data-p="color" value="${esc(/^#[0-9a-f]{6}$/i.test(d.color)?d.color:"#0E5A4E")}" aria-label="لون مخصص"></label></div><span class="hint">اختر من الألوان الجاهزة أو حدّد لون هويتك الخاص.</span></div>
      <div class="field"><label>اللون الثاني</label><div class="swatches">${[...new Set([...(d.logoColors||[]),...COLORS])].map(c=>`<button type="button" class="swatch" style="background:${esc(c)}" data-color2="${esc(c)}" aria-pressed="${c===d.color2}" aria-label="لون ثانٍ ${esc(c)}"></button>`).join("")}<button type="button" class="btn sm ghost" data-color2="" aria-pressed="${!d.color2}">بدون</button></div><span class="hint">يظهر في عناوين الأقسام والأرقام والأزرار الثانوية بموقعك.</span></div>
      <div class="field"><label>خط الموقع</label><div class="fonts">${Object.entries(FONT_SETS).map(([k,[h,b,l]])=>`<button type="button" class="fontopt" data-font="${k}" aria-pressed="${(d.font||"")===k}" style="${h?`font-family:'${esc(h)}'`:""}"><b>${esc(d.name||"جمعية البر")}</b><small>${l}</small></button>`).join("")}</div></div>
      ${d.logoId?`<div class="field"><div class="sec-title"><h4>ألوان من شعارك</h4><button type="button" class="btn sm" data-logocolors>${(d.logoColors||[]).length?"إعادة الاستخراج":"استخرج الألوان"}</button></div>${(d.logoColors||[]).length?`<div class="swatches">${d.logoColors.map(c=>`<button type="button" class="swatch" style="background:${esc(c)}" data-color="${esc(c)}" aria-pressed="${c===d.color}" aria-label="لون ${esc(c)}"></button>`).join("")}</div><span class="hint">يُختار لون شعارك الأساسي تلقائياً، ويُعتَّم قليلاً عند الحاجة ليبقى النص الأبيض واضحاً فوقه. اختر لوناً آخر من شعارك إن أردت.</span>`:`<span class="hint">اضغط لاستخراج ألوان الهوية من الشعار.</span>`}</div>`:`<p class="hint">ارفع شعارك في الأعلى وتتحدد ألوان الهوية منه تلقائياً.</p>`}`;
    case 3: return `${fld("الشعار النصي","tagline",{ph:"جملة واحدة تلخص أثر الجمعية"})}${fld("نبذة","about",{area:1})}
      <div class="row2">${fld("الرؤية","vision",{area:1})}${fld("الرسالة","mission",{area:1})}</div>
      <div class="field"><label for="d-values">القيم</label><input class="input" id="d-values" data-p="values" data-list value="${esc((d.values||[]).join("، "))}" placeholder="الشفافية، الإتقان، الشراكة"><span class="hint">افصل بين القيم بفاصلة.</span></div>
      <div class="row2">${fld("عدد المستفيدين","stats.beneficiaries",{ltr:true,ph:"8400"})}${fld("عدد المتطوعين","stats.volunteers",{ltr:true,ph:"320"})}</div>
      ${rep("programs","البرامج والمشاريع","برنامج",[["اسم البرنامج","title"],["الوصف","desc",{area:1}],["عدد المستفيدين","beneficiaries",{ltr:true}],["نسبة الإنجاز %","progress",{ltr:true,ph:"0 - 100"}],["الموقع الجغرافي","location",{ph:"الحي أو المدينة"}]])}
      ${rep("beneficiaryGroups","فئات المستفيدين","فئة",[["الفئة","label",{ph:"أسر محتاجة"}],["العدد","count",{ltr:true}]])}`;
    case 4: return `${rep("news","الأخبار","خبر",[["العنوان","title"],["التاريخ","date",{type:"date",ltr:true}],["النص","body",{area:1}],["الصورة الرئيسية","imageId",{upload:"image",hint:"اختيارية."}],["صور إضافية للخبر","images",{gallery:true}],["الحالة","status",{select:CONTENT_STATUS,hint:"المسودة تظهر في المعاينة فقط، والمؤرشف مخفي عن الزوار."}]])}
      ${rep("pages","صفحات إضافية","صفحة",[["عنوان الصفحة","title",{ph:"شركاؤنا"}],["المحتوى","body",{area:1,hint:"اكتب كل فقرة في سطر. ابدأ السطر بـ ## ليصبح عنواناً فرعياً."}],["الحالة","status",{select:CONTENT_STATUS}]])}
      <p class="hint">كل صفحة إضافية تظهر تبويباً في قائمة الموقع.</p>`;
    case 5: return `${rep("volunteerRoles","فرص التطوع","فرصة",[["المسمى","title"],["الساعات","hours",{ph:"4 ساعات أسبوعياً"}],["الوصف","desc",{area:1}]])}
      ${rep("membership","أنواع العضوية","عضوية",[["النوع","type"],["الاشتراك السنوي (ر.س)","fee",{ltr:true,hint:"اتركه فارغاً إن كانت مجانية."}],["المزايا","desc"]])}`;
    case 6: return `${rep("board","مجلس الإدارة","عضو",[["الاسم","name"],["المنصب","role"]])}
      ${rep("docs","التقارير والإفصاحات","مستند",[["العنوان","title",{ph:"التقرير السنوي 2025"}],["النوع","kind",{select:DOC_KINDS}],["السنة","year",{ltr:true}],["ملف التقرير (PDF)","fileId",{upload:"pdf"}],["أو رابط الملف","url",{ltr:true,ph:"https://",hint:"اختياري. بدون ملف أو رابط يظهر المستند «يُتاح عند الطلب»."}]])}`;
    case 7: return `<p class="notice">صفحة تبرع تعريفية، مع رابط لبوابة دفع مرخصة تملكها الجمعية إن وُجدت. المنصة لا تستقبل الأموال.</p>
      ${fld("نص تعريفي","donate.intro",{area:1,ph:"كيف تُصرف التبرعات وأين يصل أثرها"})}
      ${fld("رابط بوابة الدفع المرخصة","donate.link",{ltr:true,ph:"https://",hint:"مثل صفحة الجمعية في منصة تبرع رسمية أو بوابة الدفع الخاصة بها."})}
      <div class="row2">${fld("البنك","donate.bank",{ph:"مصرف الراجحي"})}${fld("اسم الحساب","donate.holder")}</div>
      ${fld("رقم الآيبان","donate.iban",{ltr:true,ph:"SA00 0000 0000 0000 0000 0000"})}
      ${rep("campaigns","الحملات","حملة",[["اسم الحملة","title"],["الوصف","desc"],["المستهدف (ر.س)","goal",{ltr:true}],["المُحصَّل (ر.س)","raised",{ltr:true}]])}`;
    case 8: { const rv=reviewOf({_id:state.editingId}); const host=(d.customDomain||"").toLowerCase();
      return `${fld("الهاتف","contact.phone",{ltr:true})}${fld("البريد الإلكتروني","contact.email",{ltr:true,type:"email"})}${fld("العنوان","contact.address")}
      <div class="field"><div class="sec-title"><h4>النطاق</h4></div><span class="hint">النطاق الفرعي: <span dir="ltr">${esc(d.slug||"…")}.${DOMAIN}</span> (يعمل تلقائياً)</span></div>
      ${editorRole()!=="owner"?`<p class="hint">ربط النطاق الخاص من صلاحية مالك الجمعية.</p>`:PLANS[planKey(d)].domain?fld("النطاق الخاص (اختياري)","customDomain",{ltr:true,ph:"example.org.sa"}):`<p class="notice">ربط نطاق خاص متاح في الخطة الأساسية. <button type="button" class="linkbtn" data-step="0">غيّر الخطة</button></p>`}
      ${host&&editorRole()==="owner"&&PLANS[planKey(d)].domain?`<div class="rep"><span class="rep-head"><span>أضف هذه السجلات لدى مزود النطاق ثم تؤكد المنصة الربط</span><span class="chip ${rv.domainStatus==="connected"?"ok":"warn"}">${rv.domainStatus==="connected"?"مربوط":"بانتظار الربط"}</span></span>
        <div class="tbl-wrap"><table class="dns"><thead><tr><th>النوع</th><th>الاسم</th><th>القيمة</th></tr></thead><tbody>
        <tr><td>CNAME</td><td>www</td><td>sites.${DOMAIN}</td></tr><tr><td>A</td><td>@</td><td>203.0.113.10</td></tr><tr><td>TXT</td><td>_rawaq</td><td>rawaq-verify=${esc(d.slug||"slug")}</td></tr></tbody></table></div></div>`:""}
      <div class="field"><div class="sec-title"><h4>إشعارات البريد</h4></div></div>
      ${fld("بريد استقبال الإشعارات","notify.email",{ltr:true,type:"email",hint:"يُنبَّه عليه عند وصول طلب جديد."})}
      ${chk("طلبات التطوع","notify.volunteer")}${chk("طلبات العضوية","notify.member")}${chk("رسائل نموذج التواصل","notify.contact")}`; }
    case 9: return seoStep(d);
    case 10: { const er=validate(); const ek=Object.keys(er);
      return `<p class="notice">راجع الموقع في المعاينة، وبدّل بين <b>سطح المكتب</b> و<b>الجوال</b> أعلاها للتأكد من ظهوره على كل الشاشات. ثم اضغط «${saveLabel()}».</p>
      <div class="field"><div class="sec-title"><h4>جاهزية الموقع</h4></div>${checklist(d)}</div>
      ${ek.length?`<div class="field"><div class="sec-title"><h4>يلزم تصحيحه قبل النشر</h4></div><ul class="clist">${ek.map(k=>`<li class="no"><button type="button" class="btn sm ghost" data-step="${STEP_OF[k]??1}">${esc(er[k])} ← ${STEPS[STEP_OF[k]??1]}</button></li>`).join("")}</ul></div>`:`<p class="ok-msg">كل الحقول المطلوبة مكتملة.</p>`}
      ${!state.canEdit||d.mine?`<p class="hint">بعد النشر يظهر الموقع مباشرة بعلامة «قيد التحقق» حتى توثّقه المنصة.${!state.editingSlug?" وتنتقل مباشرة لإعداد نظامك الداخلي: الرصيد الافتتاحي، وميزانيات المشاريع، والأعضاء والمتطوعين.":""}</p>`:""}`; }
  }
}
function viewEditor(){
  const ph=PHASES.findIndex(p=>p[1].includes(state.step));
  return `<div class="head-row"><div><span class="eyebrow">${state.editingSlug?"تعديل موقع":"موقع جديد"}</span><h1 style="font-size:28px">${esc(state.draft.name||"موقع جمعية جديد")}</h1></div><button class="btn ghost" data-go="${!state.canEdit&&mySite()?"dash":"home"}">إلغاء</button></div>
   <div class="builder"><div class="panel"><ol class="phases">${PHASES.map((p,i)=>`<li class="${i===ph?"on":i<ph?"done":""}"><b>${i+1}</b>${p[0]}</li>`).join("")}</ol>
   <div class="steps" role="tablist">${STEPS.map((s,i)=>`<button type="button" data-step="${i}" aria-current="${i===state.step}">${s}</button>`).join("")}</div>
   <div class="form" id="form">${stepBody()}</div>
   <div class="savebar">${state.step>0?`<button class="btn" data-step="${state.step-1}">السابق</button>`:""}${state.step<STEPS.length-1?`<button class="btn" data-step="${state.step+1}">التالي</button>`:""}
   <button class="btn primary" id="save" style="margin-inline-start:auto">${saveLabel()}</button>
   ${Object.keys(state.errors).length?`<span class="err" style="flex-basis:100%">راجع الحقول المعلَّمة في خطوة «${STEPS[Math.min(...Object.keys(state.errors).map(k=>STEP_OF[k]??1))]}».</span>`:""}</div></div>
   <div class="preview-wrap"><div class="devices"><p class="muted" style="font-size:13px">معاينة مباشرة</p><div class="chips"><button type="button" class="btn sm ${state.device==="desktop"?"primary":""}" data-device="desktop">سطح المكتب</button><button type="button" class="btn sm ${state.device==="mobile"?"primary":""}" data-device="mobile">جوال</button></div></div>
   <div id="preview" tabindex="0" aria-label="معاينة الموقع، قابلة للتمرير" class="${state.device==="mobile"?"device-mobile":""}">${renderSite(state.draft,state.previewTab,{preview:true})}</div></div></div>`;
}
/* ---------- news gallery in the editor ---------- */
function gal(label,path){ const arr=getP(state.draft,path)||[], id="g-"+path.replace(/\./g,"-"), busy=state.uploading[path];
  return `<div class="field"><label for="${id}">${label}</label><div class="gal-ed">${arr.map((v,i)=>{ const u=assetUrl(v); return u?`<figure><img src="${esc(u)}" alt=""><button type="button" class="btn sm ghost danger" data-galrm="${esc(path)}|${i}" aria-label="إزالة الصورة">✕</button></figure>`:""; }).join("")}
    <label class="btn sm" for="${id}">${busy?"جارٍ الرفع…":"+ صور"}</label><input type="file" id="${id}" hidden multiple data-gal="${esc(path)}" accept="image/png,image/jpeg,image/webp"></div><span class="hint">حتى 8 صور، تُضغط تلقائياً بصيغة WebP.</span></div>`; }
async function uploadGallery(el){ const path=el.dataset.gal, files=[...(el.files||[])]; if(!files.length) return;
  const arr=(getP(state.draft,path)||[]).slice(); if(arr.length+files.length>8){ toast("الحد 8 صور للخبر"); return; }
  state.uploading[path]=true; render();
  try{ for(const f of files){ if(!/^image\/(png|jpeg|webp)$/.test(f.type)) continue; const up=await toWebp(f);
      if(state.mode==="db"){ if(!assets) throw {code:"not_granted"}; arr.push((await assets.upload(up)).id); } else { if(up.size>1.5*1048576) throw {code:"too_big_offline"}; arr.push(await readAsDataURL(up)); } }
    setP(state.draft,path,arr); toast("أُضيفت الصور"); }
  catch(err){ toast(err.code==="too_big_offline"?"في وضع المعاينة الحد 1.5 ميجابايت للصورة":err.code==="not_granted"?"رفع الصور غير متاح لصلاحيتك":"تعذّر رفع بعض الصور"); }
  state.uploading[path]=false; render(); refreshPreview(); }
const newsImgs=n=>[n.imageId,...(n.images||[])].filter(Boolean).map(assetUrl).filter(Boolean);
