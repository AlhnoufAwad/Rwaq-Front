/* رواق · src/admin/verify.js — المالك: الشخص الأول */
function viewVerify(){
  if(!adminOk()) return viewAdminLogin();
  const rows=[...state.sites].sort((a,b)=>(isNew(b)-isNew(a))||(String(b.createdAt||"").localeCompare(String(a.createdAt||""))));
  const nl=state.leads.filter(l=>l.status!=="done").length;
  const head=`<div class="head-row"><div><span class="eyebrow">إدارة المنصة</span><h1 style="font-size:30px">الاشتراكات والتحقق</h1>
    <p class="lead">كل جمعية تسجّل من صفحة العملاء تظهر هنا مباشرة. راجع بياناتها وشهادة ترخيصها ووثّقها، وفعّل اشتراكها المدفوع بعد إتمام الدفع، وأكّد ربط نطاقها الخاص. صلاحية إدارة المنصة مقتصرة على الاشتراكات والتوثيق؛ مواقع الجمعيات وأنظمتها الداخلية وطلباتها تخص كل جمعية وحدها.</p></div></div>
    ${adminSwitch("verify")}<div class="steps" style="border:1px solid var(--line);border-radius:10px;margin-bottom:14px;background:var(--surface)"><button data-vtab="subs" aria-current="${state.vtab==="subs"}">الجمعيات المشتركة (${state.sites.length})</button><button data-vtab="leads" aria-current="${state.vtab==="leads"}">طلبات التسجيل ${nl?`<span class="badge">${nl}</span>`:""}</button><button data-vtab="monitor" aria-current="${state.vtab==="monitor"}">مراقبة المنصة</button></div>`;
  if(state.vtab==="monitor"){ setTimeout(startMon,0); return head+`<div id="mon-box">${monHtml()}</div>`; }
  if(state.vtab==="leads") return head+(state.leads.length?`<div class="tbl-wrap"><table><thead><tr><th>التاريخ</th><th>الجهة</th><th>الاسم</th><th>الجوال</th><th>البريد</th><th>الفروع</th><th>الاحتياج</th><th>الحالة</th></tr></thead><tbody>
    ${state.leads.map(l=>`<tr class="${l.status!=="done"?"new":""}"><td class="num">${esc((l.at||"").slice(0,10))}</td><td>${l.kind==="join"?`<span class="chip ok">تسجيل جمعية</span> `:""}<b>${esc(l.org)}</b>${l.kind==="join"?`<div class="muted" style="font-size:12.5px">ترخيص ${esc(l.license||"—")} · ${esc(l.category||"")} · ${esc(l.region||"")}${l.city?" — "+esc(l.city):""} · ${esc((PLANS[l.plan]||{}).name||"")}${l.user?` · يوزر <span dir="ltr">${esc(l.user)}</span>`:""}</div>`:""}</td><td>${esc(l.name)}${l.role?`<div class="muted" style="font-size:12.5px">${esc(l.role)}</div>`:""}</td><td class="num">${esc(l.phone)}</td><td dir="ltr" style="text-align:right">${esc(l.email||"—")}</td><td class="num">${esc(l.branches||"—")}</td><td class="msg">${esc(l.message||"—")}</td>
    <td>${l.status==="done"?`<span class="chip ok">تم التواصل</span> <button class="btn sm ghost" data-lead="${esc(l._id)}" data-v="new">إعادة فتح</button>`:`<button class="btn sm primary" data-lead="${esc(l._id)}" data-v="done">تم التواصل</button>`}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><h3>لا توجد طلبات مؤسسات بعد</h3><p>تصل هنا طلبات «خطة المؤسسات» من صفحة العملاء.</p></div>`);
  return head+`${rows.length?`<div class="tbl-wrap"><table><thead><tr><th>الجمعية</th><th>الخطة</th><th>الترخيص</th><th>المسؤول</th><th>النطاق الخاص</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>
    ${rows.map(s=>{ const rv=reviewOf(s), id=s._id, lic=assetUrl(s.licenseFileId), r=s.rep||{};
      return `<tr class="${isNew(s)?"new":""}"><td><b>${esc(s.name)}</b><div class="domain">${esc(s.slug)}.${DOMAIN}</div><div class="chips">${isNew(s)?`<span class="chip warn">جديد</span>`:""}${s.ownerId?`<span class="chip">مسجلة ذاتياً</span>`:`<span class="chip">تديرها المنصة</span>`}</div><span class="muted" style="font-size:12px">${esc(String(s.createdAt||"").slice(0,10))}</span></td>
      <td>${PLANS[planKey(s)].name}<br>${planKey(s)==="free"?`<span class="muted" style="font-size:12px">مجانية</span>`:planActive(s)?`<span class="chip ok">مفعّلة</span> <button class="btn sm ghost" data-pact="${esc(id)}" data-v="0">إيقاف</button>`:`<button class="btn sm primary" data-pact="${esc(id)}" data-v="1">تفعيل الاشتراك</button>`}</td>
      <td class="num">${esc(s.license||"—")}${lic?`<br><a class="btn sm" href="${esc(lic)}" target="_blank" rel="noopener">الشهادة</a>`:`<br><span class="muted" style="font-size:12px">لا شهادة</span>`}</td>
      <td>${esc(r.name||"—")}${r.role?`<br><span class="muted" style="font-size:12.5px">${esc(r.role)}</span>`:""}${r.phone?`<br><span class="num">${esc(r.phone)}</span>`:""}${r.email?`<br><span dir="ltr" style="font-size:12.5px">${esc(r.email)}</span>`:""}</td>
      <td>${s.customDomain?`<span dir="ltr">${esc(s.customDomain)}</span><br>${rv.domainStatus==="connected"?`<span class="chip ok">مربوط</span> <button class="btn sm ghost" data-dom="${esc(id)}" data-v="">فك الربط</button>`:`<button class="btn sm" data-dom="${esc(id)}" data-v="connected">تأكيد الربط</button>`}`:"—"}</td>
      <td>${vChip(s)}${rv.note?`<br><span class="muted" style="font-size:12.5px">${esc(rv.note)}</span>`:""}</td>
      <td>${state.rejectFor===id?`<div class="field"><input class="input" id="rej-note" placeholder="ما الذي ينقص؟"><div class="chips"><button class="btn sm danger" data-rej2="${esc(id)}">إرسال الملاحظة</button><button class="btn sm ghost" data-rejx>إلغاء</button></div></div>`:
        `<div class="chips">${rv.verified?`<button class="btn sm ghost" data-ver="${esc(id)}" data-v="0">إلغاء التوثيق</button>`:`<button class="btn sm primary" data-ver="${esc(id)}" data-v="1">توثيق</button><button class="btn sm ghost danger" data-rej="${esc(id)}">طلب استكمال</button>`}</div>`}</td></tr>`; }).join("")}
    </tbody></table></div>`:`<div class="empty"><h3>لا توجد جمعيات مسجلة بعد</h3></div>`}`;
}
async function setReview(id, patch){
  const cur=clone(state.reviews[id]||{}); const next=Object.assign(cur,patch,{by:state.uid||"",updatedAt:new Date().toISOString()});
  try{ if(state.mode==="db") await db.doc("review/"+id).set(next); state.reviews[id]=next; toast("حُفظ"); }
  catch(e){ toast("تعذّر الحفظ"); }
  state.rejectFor=null; render();
}
