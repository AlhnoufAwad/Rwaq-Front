/* رواق · src/admin/site.js — المالك: الشخص الأول */
/* ---------- main website administration ---------- */
function collectPlat(){ const P=state.plat, v=id=>$("#"+id);
  if(v("ps-title")){ P.heroTitle=v("ps-title").value.trim(); P.heroLead=v("ps-lead").value.trim(); P.announce=v("ps-ann").value.trim(); P.showStats=v("ps-stats").checked; }
  (P.partners||[]).forEach((p,i)=>{ if(v("pr-n-"+i)){ p.name=v("pr-n-"+i).value.trim(); p.url=v("pr-u-"+i).value.trim(); } });
  const k=state.lgEdit||"terms"; if(v("lg-b")){ const o=(P.legal[k]=P.legal[k]||{}); o.title=v("lg-t").value.trim(); o.version=v("lg-v").value.trim(); o.date=v("lg-d").value; o.body=v("lg-b").value; } }
function viewAdminSite(){
  if(!adminOk()) return viewAdminLogin();
  const P=state.plat, k=state.lgEdit||"terms", d=legalDoc(k);
  return `<div class="head-row"><div><span class="eyebrow">إدارة المنصة</span><h1 style="font-size:30px">إدارة الموقع الرئيسي</h1><p class="lead">تحكّم بالواجهة والشركاء والمستندات الرسمية في الصفحة الرئيسية للمنصة.</p></div><div class="chips"><button class="btn" data-go="welcome">معاينة</button><button class="btn primary" data-plsave>حفظ التغييرات</button></div></div>
    ${adminSwitch("admsite")}
    <div class="boxed"><h3>الواجهة</h3>
      <div class="field"><label for="ps-title">العنوان الرئيسي</label><input class="input" id="ps-title" value="${esc(P.heroTitle)}" placeholder="موقع احترافي لجمعيتك خلال دقائق"></div>
      <div class="field"><label for="ps-lead">النص التعريفي</label><textarea class="input" id="ps-lead" placeholder="اتركه فارغاً لاستخدام النص الافتراضي">${esc(P.heroLead)}</textarea></div>
      <div class="field"><label for="ps-ann">شريط إعلان أعلى الصفحة</label><input class="input" id="ps-ann" value="${esc(P.announce)}" placeholder="مثال: خصم 20% على الاشتراك السنوي حتى نهاية الشهر"></div>
      <label class="check" for="ps-stats"><input type="checkbox" id="ps-stats" ${P.showStats!==false?"checked":""}><span>إظهار أرقام المنصة</span></label></div>
    <div class="boxed"><div class="sec-title"><h3>الشركاء</h3><button class="btn sm" data-pradd>+ شريك</button></div>
      <div class="tbl-wrap"><table><thead><tr><th>الشعار</th><th>الاسم</th><th>الرابط</th><th></th></tr></thead><tbody>${(P.partners||[]).map((p,i)=>`<tr>
        <td><div class="upl">${assetUrl(p.logo)?`<img class="upl-thumb" src="${esc(assetUrl(p.logo))}" alt="">`:""}<label class="btn sm" for="pl-${i}">${p.logo?"استبدال":"رفع شعار"}</label><input type="file" id="pl-${i}" hidden accept="image/png,image/jpeg,image/webp,image/svg+xml" data-plup="logo:${i}"></div></td>
        <td><input class="input" id="pr-n-${i}" value="${esc(p.name)}" aria-label="الاسم"></td><td><input class="input" id="pr-u-${i}" value="${esc(p.url||"")}" dir="ltr" placeholder="https://" aria-label="الرابط"></td>
        <td><button class="btn sm ghost danger" data-prrm="${i}">حذف</button></td></tr>`).join("")}</tbody></table></div>
      <p class="hint" style="margin:0">تظهر بالترتيب في شريط متحرك بالصفحة الرئيسية. يُفضّل شعار أفقي بخلفية شفافة.</p></div>
    <div class="boxed"><div class="sec-title"><h3>المستندات الرسمية</h3><button class="btn sm" data-legal="${k}">معاينة</button></div>
      <div class="steps sub">${LEGAL_DEFAULT.map(x=>`<button type="button" data-lgedit="${x.k}" aria-current="${x.k===k}">${esc(legalDoc(x.k).title)}</button>`).join("")}</div>
      <div class="row3"><div class="field"><label for="lg-t">عنوان المستند</label><input class="input" id="lg-t" value="${esc(d.title)}"></div><div class="field"><label for="lg-v">الإصدار</label><input class="input" id="lg-v" value="${esc(d.version)}" dir="ltr"></div><div class="field"><label for="lg-d">تاريخ النفاذ</label><input class="input" id="lg-d" type="date" value="${esc(d.date)}"></div></div>
      <div class="field"><label for="lg-b">نص المستند</label><textarea class="input" id="lg-b" rows="14" style="min-height:280px">${esc(d.body)}</textarea><span class="hint">ابدأ كل مادة بسطر يبدأ بـ ## ثم عنوانها، واكتب بنودها في الأسطر التالية.</span></div>
      <div class="field"><label>نسخة PDF موقّعة (اختياري)</label><div class="upl">${d.file?fileLink(d.file,"📎 "+(d.file.name||"PDF")):""}<label class="btn sm" for="lgf">${d.file?"استبدال":"رفع ملف"}</label><input type="file" id="lgf" hidden accept="application/pdf" data-plup="legal:${k}">${d.file?`<button type="button" class="btn sm ghost danger" data-lgfx="${k}">إزالة</button>`:""}</div></div>
      <p class="hint" style="margin:0">النصوص الافتراضية مسودات معدّة للمنصة؛ يُنصح بمراجعتها قانونياً قبل الاعتماد النهائي.</p></div>
    <div class="chips"><button class="btn primary" data-plsave>حفظ التغييرات</button></div>`; }
async function platClick(ds,t){
  if(ds.legal){ go("legal",ds.legal); return true; }
  if(ds.lgjump!==undefined){ const el=document.getElementById("lg-a"+ds.lgjump); el&&el.scrollIntoView({behavior:"smooth",block:"start"}); return true; }
  if(ds.legalpdf){ const d=legalDoc(ds.legalpdf); if(d) printDoc(d.title,printHead(d.title,"الإصدار "+d.version+" · تاريخ النفاذ "+d.date)+`<div class="art">${legalArticles(d.body).map((a,i)=>`${a.h?`<h3><span class="lg-n">المادة ${i+1}</span>${esc(a.h)}</h3>`:""}${a.p.length>1?`<ul>${a.p.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:a.p.map(x=>`<p>${esc(x)}</p>`).join("")}`).join("")}</div><p style="margin-top:14px">النص العربي هو النص المعتمد عند الاختلاف في التفسير.</p>`+printFoot()); return true; }
  if(ds.pdf){ exportPdf(ds.pdf); return true; }
  if(!adminOk()) return false;
  if("plsave" in ds){ collectPlat(); t.disabled=true; await savePlat(); t.disabled=false; render(); return true; }
  if("pradd" in ds){ collectPlat(); state.plat.partners.push({id:rid(),name:"",url:"",logo:""}); render(); return true; }
  if(ds.prrm!==undefined){ collectPlat(); state.plat.partners.splice(+ds.prrm,1); render(); return true; }
  if(ds.lgedit){ collectPlat(); state.lgEdit=ds.lgedit; render(); return true; }
  if(ds.lgfx){ collectPlat(); const o=state.plat.legal[ds.lgfx]; if(o) delete o.file; render(); return true; }
  return false; }
async function platChange(el){ if(!el.dataset.plup) return false; collectPlat(); const [kind,key]=el.dataset.plup.split(":"), f=el.files&&el.files[0];
  if(kind==="logo"&&f&&!/^image\//.test(f.type)){ toast("اختر صورة"); return true; } if(kind==="legal"&&f&&f.type!=="application/pdf"){ toast("اختر ملف PDF"); return true; }
  const up=await uploadFileObj(f); if(!up) return true;
  if(kind==="logo"){ const p=state.plat.partners[+key]; if(p) p.logo=up.fileId; } else { const o=(state.plat.legal[key]=state.plat.legal[key]||{}); o.file=up; }
  toast("رُفع الملف، اضغط «حفظ التغييرات»"); render(); return true; }
