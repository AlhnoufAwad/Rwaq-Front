/* رواق · src/erp/accounting.js — المالك: الشخص الثاني */
/* ---------- accounting ---------- */
function syncTx(){ const A=state.org.acct, keep=(state.erp.fin.tx||[]).filter(t=>!String(t.id).startsWith("v:")), gen=[];
  A.receipts.forEach(r=>gen.push({id:"v:r:"+r.id,date:r.date,type:"in",cat:r.cat,amount:+r.amount||0,project:r.project||"",campaign:r.campaign||"",method:r.method,ref:"سند قبض "+r.no,note:r.party||r.note||""}));
  A.payments.forEach(p=>gen.push({id:"v:p:"+p.id,date:p.date,type:"out",cat:p.cat,amount:+p.amount||0,project:(p.cc||"").startsWith("p:")?p.cc.slice(2):"",campaign:"",method:p.method,ref:"سند صرف "+p.no,note:p.party||p.note||""}));
  A.custody.forEach(c=>(c.settles||[]).filter(x=>x.kind!=="ret").forEach(x=>gen.push({id:"v:s:"+x.id,date:x.date,type:"out",cat:x.cat,amount:+x.amount||0,project:(c.cc||"").startsWith("p:")?c.cc.slice(2):"",campaign:"",method:"عهدة",ref:"تسوية عهدة "+c.no,note:c.party||""})));
  state.erp.fin.tx=keep.concat(gen); }
function genJournal(){ const A=state.org.acct, out=[], op=state.erp.fin.opening||{};
  const L=(acc,dr,cr,cc)=>({acc,dr:+dr||0,cr:+cr||0,cc:cc||""});
  if(Number(op.amount)) out.push({id:"op",no:"افتتاحي",date:op.date||"",desc:"الرصيد الافتتاحي",src:"افتتاحي",lines:[L("1102",op.amount,0),L("3101",0,op.amount)]});
  (state.erp.fin.tx||[]).filter(t=>!String(t.id).startsWith("v:")).forEach(t=>{ const a=+t.amount||0, cc=t.project?"p:"+t.project:"";
    out.push({id:"tx-"+t.id,no:"—",date:t.date,desc:t.note||t.cat,src:"عملية مالية",lines:t.type==="in"?[L(cashAcc(t.method),a,0,cc),L(accOfCat("in",t.cat),0,a,cc)]:[L(accOfCat("out",t.cat),a,0,cc),L(cashAcc(t.method),0,a,cc)]}); });
  A.receipts.forEach(r=>{ const cc=r.project?"p:"+r.project:""; out.push({id:"rv-"+r.id,no:"ق-"+r.no,date:r.date,desc:"سند قبض من "+(r.party||"")+(r.note?" — "+r.note:""),src:"سند قبض",lines:[L(cashAcc(r.method),r.amount,0,cc),L(accOfCat("in",r.cat),0,r.amount,cc)]}); });
  A.payments.forEach(p=>out.push({id:"pv-"+p.id,no:"ص-"+p.no,date:p.date,desc:"سند صرف إلى "+(p.party||"")+(p.note?" — "+p.note:""),src:"سند صرف",lines:[L(accOfCat("out",p.cat),p.amount,0,p.cc),L(cashAcc(p.method),0,p.amount,p.cc)]}));
  A.custody.forEach(c=>{ out.push({id:"cu-"+c.id,no:"ع-"+c.no,date:c.date,desc:"صرف عهدة لـ "+(c.party||""),src:"عهدة",lines:[L("1103",c.amount,0,c.cc),L(cashAcc(c.method),0,c.amount,c.cc)]});
    (c.settles||[]).forEach(x=>out.push({id:"cs-"+x.id,no:"ع-"+c.no,date:x.date,desc:(x.kind==="ret"?"إعادة متبقي عهدة ":"تسوية عهدة ")+(c.party||"")+(x.note?" — "+x.note:""),src:x.kind==="ret"?"إعادة عهدة":"تسوية عهدة",
      lines:x.kind==="ret"?[L(cashAcc(c.method),x.amount,0,c.cc),L("1103",0,x.amount,c.cc)]:[L(accOfCat("out",x.cat),x.amount,0,c.cc),L("1103",0,x.amount,c.cc)]})); });
  A.journal.forEach(j=>out.push(Object.assign({},j,{no:"ي-"+j.no,src:"قيد يدوي",manual:true})));
  return out.sort((a,b)=>(a.date||"").localeCompare(b.date||"")||String(a.no).localeCompare(String(b.no))); }
function trialBalance(){ const m=new Map(); genJournal().forEach(j=>j.lines.forEach(l=>{ const e=m.get(l.acc)||{dr:0,cr:0}; e.dr+=l.dr; e.cr+=l.cr; m.set(l.acc,e); }));
  return ACCTS.filter(([c])=>m.has(c)).map(([c,n])=>({acc:c,name:n,dr:m.get(c).dr,cr:m.get(c).cr})); }
const custodyLeft=c=>(+c.amount||0)-(c.settles||[]).reduce((a,x)=>a+(+x.amount||0),0);
function acctForm(s,kind){
  const A=state.org.acct, af=state.af||{}, src=Object.assign({},af.id?(kind==="rcv"?A.receipts:kind==="pay"?A.payments:kind==="cus"?A.custody:A.journal).find(x=>x.id===af.id)||{}:{},af.pre||{});
  const v=k=>esc(src[k]??""), title={rcv:"سند قبض",pay:"سند صرف",cus:"صرف عهدة",jr:"قيد يومية"}[kind];
  const common=`<div class="row3"><div class="field"><label for="af-date">التاريخ</label><input class="input" id="af-date" type="date" required value="${esc(src.date||today())}"></div>`;
  let body="";
  if(kind==="rcv") body=`${common}<div class="field"><label for="af-party">مستلم من</label><input class="input" id="af-party" required value="${v("party")}"></div><div class="field"><label for="af-amt">المبلغ (ر.س)</label><input class="input" id="af-amt" type="number" min="0.01" step="0.01" required value="${v("amount")}" style="direction:ltr;text-align:right"></div></div>
    <div class="row3"><div class="field"><label for="af-cat">بند الإيراد</label><select class="input" id="af-cat">${opt(INC_CATS,src.cat||"تبرعات")}</select></div><div class="field"><label for="af-m">طريقة القبض</label><select class="input" id="af-m">${opt(PAY_METHODS,src.method||"تحويل بنكي")}</select></div>
      <div class="field"><label for="af-pj">المشروع</label><select class="input" id="af-pj"><option value="">عام</option>${progTitles(s).map(t=>`<option ${t===src.project?"selected":""}>${esc(t)}</option>`).join("")}</select></div></div>
    <div class="row2"><div class="field"><label for="af-cp">الحملة</label><select class="input" id="af-cp"><option value="">بدون حملة</option>${(s.campaigns||[]).filter(c=>c.title).map(c=>`<option ${c.title===src.campaign?"selected":""}>${esc(c.title)}</option>`).join("")}</select></div><div class="field"><label for="af-note">البيان</label><input class="input" id="af-note" value="${v("note")}"></div></div>`;
  if(kind==="pay"||kind==="cus") body=`${common}<div class="field"><label for="af-party">${kind==="pay"?"يُصرف إلى":"صاحب العهدة"}</label><input class="input" id="af-party" required value="${esc(src.party||src.holder||"")}"></div><div class="field"><label for="af-amt">المبلغ (ر.س)</label><input class="input" id="af-amt" type="number" min="0.01" step="0.01" required value="${v("amount")}" style="direction:ltr;text-align:right"></div></div>
    <div class="row3">${kind==="pay"?`<div class="field"><label for="af-cat">بند المصروف</label><select class="input" id="af-cat">${opt(EXP_CATS,src.cat||"البرامج والمشاريع")}</select></div>`:""}<div class="field"><label for="af-m">طريقة الصرف</label><select class="input" id="af-m">${opt(PAY_METHODS.filter(m=>m!=="بطاقة"),src.method||"تحويل بنكي")}</select></div>
      <div class="field"><label for="af-cc">${kind==="pay"?"مركز التكلفة":"مرتبطة بـ"}</label><select class="input" id="af-cc">${ccOptions(s,src.cc)}</select></div></div>
    <div class="field"><label for="af-note">${kind==="pay"?"البيان":"الغرض من العهدة"}</label><input class="input" id="af-note" value="${v("note")}"></div>`;
  if(kind==="jr"){ const lines=state.jl||(src.lines?clone(src.lines):[{acc:"1102",dr:"",cr:"",cc:""},{acc:"5105",dr:"",cr:"",cc:""}]); state.jl=lines;
    const td=lines.reduce((a,l)=>a+(+l.dr||0),0), tc=lines.reduce((a,l)=>a+(+l.cr||0),0);
    body=`${common}<div class="field" style="grid-column:span 2"><label for="af-desc">البيان</label><input class="input" id="af-desc" required value="${v("desc")}"></div></div>
    <div class="tbl-wrap"><table class="jl"><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th><th>مركز التكلفة</th><th></th></tr></thead><tbody>${lines.map((l,i)=>`<tr>
      <td><select class="input" id="jl-acc-${i}" aria-label="الحساب">${ACCTS.map(([c,n])=>`<option value="${c}" ${c===l.acc?"selected":""}>${c} · ${esc(n)}</option>`).join("")}</select></td>
      <td><input class="input" id="jl-dr-${i}" type="number" min="0" step="0.01" value="${esc(l.dr||"")}" aria-label="مدين" style="direction:ltr;text-align:right"></td><td><input class="input" id="jl-cr-${i}" type="number" min="0" step="0.01" value="${esc(l.cr||"")}" aria-label="دائن" style="direction:ltr;text-align:right"></td>
      <td><select class="input" id="jl-cc-${i}" aria-label="مركز التكلفة">${ccOptions(s,l.cc)}</select></td><td>${lines.length>2?`<button type="button" class="btn sm ghost danger" data-jlrm="${i}">حذف</button>`:""}</td></tr>`).join("")}
      <tr><td><button type="button" class="btn sm" data-jladd>+ سطر</button></td><td class="num"><b>${sar(td)}</b></td><td class="num"><b>${sar(tc)}</b></td><td colspan="2">${td===tc&&td>0?`<span class="chip ok">متوازن</span>`:`<span class="chip warn">غير متوازن بعد</span>`}</td></tr></tbody></table></div>`; }
  return `<form class="erp-form" data-ops="af" data-kind="${kind}"><h3>${af.id?"تعديل ":""}${title}${af.reqId?" لطلب الصرف":""}${af.chId?" لمدير المشروع":""}</h3>${body}
    <div class="chips"><button class="btn primary" type="submit">${af.id?"حفظ التعديل":"حفظ"}</button><button type="button" class="btn ghost" data-afx>إلغاء</button></div></form>`; }
function collectJl(){ if(state.af&&$("#af-desc")) state.af.pre=Object.assign(state.af.pre||{},{date:$("#af-date").value,desc:$("#af-desc").value}); if(!state.jl) return; state.jl=state.jl.map((l,i)=>({acc:$("#jl-acc-"+i)?.value||l.acc,dr:$("#jl-dr-"+i)?.value??l.dr,cr:$("#jl-cr-"+i)?.value??l.cr,cc:$("#jl-cc-"+i)?.value??l.cc})); }
function viewAcct(s){
  const gate=Fin.gate(); if(gate) return gate;
  const A=state.org.acct, t=state.acT||"rcv", del=(k,id)=>state.confirmAc===k+":"+id?`<button class="btn sm danger" data-acdel2="${k}:${esc(id)}">تأكيد الحذف</button>`:`<button class="btn sm ghost danger" data-acdel="${k}:${esc(id)}">حذف</button>`;
  const tabs=[["rcv","سندات القبض"],["pay","سندات الصرف"],["cus","العهد"],["jr","القيود اليومية"],["tb","ميزان المراجعة"]];
  const add=t!=="tb"&&!state.af?`<button class="btn primary" data-afnew="${t}">+ ${({rcv:"سند قبض",pay:"سند صرف",cus:"صرف عهدة",jr:"قيد يدوي"})[t]}</button>`:"";
  const form=state.af&&state.af.kind===t&&!state.af.reqId&&!state.af.chId?acctForm(s,t):"";
  let body="";
  if(t==="rcv") body=A.receipts.length?`<div class="tbl-wrap"><table><thead><tr><th>رقم</th><th>التاريخ</th><th>من</th><th>المبلغ</th><th>البند</th><th>المشروع / الحملة</th><th>الطريقة</th><th></th></tr></thead><tbody>${[...A.receipts].reverse().map(r=>`<tr><td class="num">ق-${esc(r.no)}</td><td class="num">${esc(r.date)}</td><td>${esc(r.party)}</td><td class="num amt-in">${sar(r.amount)}</td><td>${esc(r.cat)}</td><td>${esc(r.project||"عام")}${r.campaign?`<br><span class="muted" style="font-size:12.5px">حملة: ${esc(r.campaign)}</span>`:""}</td><td>${esc(r.method)}</td><td><div class="chips"><button class="btn sm ghost" data-afedit="rcv:${esc(r.id)}">تعديل</button>${del("rcv",r.id)}</div></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><p>سجّل كل مبلغ يدخل للجمعية بسند قبض، ويُقيَّد تلقائياً في الدفاتر وفي تقارير المالية.</p></div>`;
  if(t==="pay") body=A.payments.length?`<div class="tbl-wrap"><table><thead><tr><th>رقم</th><th>التاريخ</th><th>إلى</th><th>المبلغ</th><th>البند</th><th>مركز التكلفة</th><th>المصدر</th><th></th></tr></thead><tbody>${[...A.payments].reverse().map(p=>`<tr><td class="num">ص-${esc(p.no)}</td><td class="num">${esc(p.date)}</td><td>${esc(p.party)}</td><td class="num amt-out">${sar(p.amount)}</td><td>${esc(p.cat)}</td><td>${esc(ccLabel(p.cc))}</td><td>${p.reqNo?`<span class="chip">طلب ${esc(p.reqNo)}</span>`:"—"}</td><td><div class="chips"><button class="btn sm ghost" data-afedit="pay:${esc(p.id)}">تعديل</button>${del("pay",p.id)}</div></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><p>سندات الصرف تُصدر هنا مباشرة، أو من «طلبات الصرف» بعد اعتمادها.</p></div>`;
  if(t==="cus") body=A.custody.length?[...A.custody].reverse().map(c=>{ const left=custodyLeft(c), open=left>0.004;
    return `<div class="pj"><div class="sec-title"><div><h3 style="font-size:17px;color:var(--h2)">عهدة ع-${esc(c.no)} · ${esc(c.party)}</h3><span class="muted" style="font-size:12.5px">${esc(c.date)} · ${esc(ccLabel(c.cc))}${c.note?" · "+esc(c.note):""}</span></div><span class="chip ${open?"warn":"ok"}">${open?"مفتوحة":"مسوّاة"}</span></div>
      <div class="meta"><span>المبلغ <b class="num">${sar(c.amount)}</b></span><span>المسوّى <b class="num">${sar((+c.amount||0)-left)}</b></span><span>المتبقي <b class="num">${sar(left)}</b></span></div>
      ${(c.settles||[]).length?`<div class="tbl-wrap"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>البند</th><th>المبلغ</th><th>البيان</th><th></th></tr></thead><tbody>${c.settles.map(x=>`<tr><td class="num">${esc(x.date)}</td><td>${x.kind==="ret"?"إعادة للصندوق":"مصروف"}</td><td>${x.kind==="ret"?"—":esc(x.cat)}</td><td class="num">${sar(x.amount)}</td><td>${esc(x.note||"")}${x.file?" "+fileLink(x.file,"📎"):""}</td><td>${state.confirmAc==="st:"+x.id?`<button class="btn sm danger" data-acdel2="st:${esc(c.id)}:${esc(x.id)}">تأكيد</button>`:`<button class="btn sm ghost danger" data-acdel="st:${esc(x.id)}">حذف</button>`}</td></tr>`).join("")}</tbody></table></div>`:""}
      ${state.settleFor===c.id?`<form class="erp-form" data-ops="settle" data-cid="${esc(c.id)}"><h3>تسوية العهدة</h3><div class="row3"><div class="field"><label for="st-k">النوع</label><select class="input" id="st-k"><option value="exp">مصروف بفاتورة</option><option value="ret">إعادة المتبقي للصندوق</option></select></div>
          <div class="field"><label for="st-d">التاريخ</label><input class="input" id="st-d" type="date" value="${today()}"></div><div class="field"><label for="st-a">المبلغ</label><input class="input" id="st-a" type="number" min="0.01" step="0.01" max="${left}" value="${left.toFixed(2)}" style="direction:ltr;text-align:right"></div></div>
          <div class="row2"><div class="field"><label for="st-c">بند المصروف</label><select class="input" id="st-c">${opt(EXP_CATS,(c.cc||"").startsWith("a:")?c.cc.slice(2):"البرامج والمشاريع")}</select></div><div class="field"><label for="st-n">البيان</label><input class="input" id="st-n"></div></div>
          ${uplSlot("st","الفاتورة (اختياري)")}<div class="chips"><button class="btn primary" type="submit">حفظ التسوية</button><button type="button" class="btn ghost" data-settlex>إلغاء</button></div></form>`
        :`<div class="chips">${open?`<button class="btn sm primary" data-settle="${esc(c.id)}">تسوية</button>`:""}<button class="btn sm ghost" data-afedit="cus:${esc(c.id)}">تعديل</button>${del("cus",c.id)}</div>`}</div>`; }).join(""):`<div class="empty"><p>العهدة تُصرف لموظف أو مدير مشروع وتُربط بمشروع أو بند إداري، ثم تُسوّى بالفواتير أو بإعادة المتبقي.</p></div>`;
  if(t==="jr"){ const J=genJournal().slice().reverse().slice(0,120);
    body=`<p class="hint" style="margin:0">القيود المولّدة من السندات والعهد تُعدَّل من مصدرها. القيود اليدوية تُعدَّل وتُحذف من هنا.</p><div class="tbl-wrap"><table class="journal"><thead><tr><th>التاريخ</th><th>رقم</th><th>البيان</th><th>الحساب</th><th>مدين</th><th>دائن</th><th>مركز التكلفة</th><th></th></tr></thead><tbody>
      ${J.map(j=>j.lines.map((l,i)=>`<tr class="${i===0?"jfirst":""}">${i===0?`<td class="num" rowspan="${j.lines.length}">${esc(j.date)}</td><td class="num" rowspan="${j.lines.length}">${esc(j.no)}</td><td rowspan="${j.lines.length}">${esc(j.desc)}<br><span class="chip">${esc(j.src)}</span></td>`:""}<td>${esc(l.acc)} · ${esc(accName(l.acc))}</td><td class="num">${l.dr?sar(l.dr):""}</td><td class="num">${l.cr?sar(l.cr):""}</td><td>${l.cc?esc(ccLabel(l.cc)):""}</td>
        ${i===0?`<td rowspan="${j.lines.length}">${j.manual?`<div class="chips"><button class="btn sm ghost" data-afedit="jr:${esc(j.id)}">تعديل</button>${del("jr",j.id)}</div>`:""}</td>`:""}</tr>`).join("")).join("")}</tbody></table></div>`; }
  if(t==="tb"){ const T=trialBalance(), sd=T.reduce((a,x)=>a+x.dr,0), sc=T.reduce((a,x)=>a+x.cr,0), ok=Math.abs(sd-sc)<0.005;
    body=`<div class="tbl-wrap"><table><thead><tr><th>الحساب</th><th>المجموعة</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead><tbody>${T.map(x=>{ const b=x.dr-x.cr; return `<tr><td>${esc(x.acc)} · ${esc(x.name)}</td><td>${ACC_GROUP[x.acc[0]]}</td><td class="num">${sar(x.dr)}</td><td class="num">${sar(x.cr)}</td><td class="num">${sar(Math.abs(b))} ${b>=0?"مدين":"دائن"}</td></tr>`; }).join("")}
      <tr><td colspan="2"><b>الإجمالي</b></td><td class="num"><b>${sar(sd)}</b></td><td class="num"><b>${sar(sc)}</b></td><td><span class="chip ${ok?"ok":"bad"}">${ok?"الميزان متوازن":"الميزان غير متوازن"}</span></td></tr></tbody></table></div>`; }
  return `<div class="erp-sec"><div class="head-row" style="margin:0"><h2 style="font-size:22px">المحاسبة</h2><div class="chips"><button class="btn" data-xlsx="acct">تصدير الدفاتر (Excel)</button>${add}</div></div>
    <div class="steps sub">${tabs.map(([k,l])=>`<button type="button" data-act="${k}" aria-current="${t===k}">${l}</button>`).join("")}</div>${form}${body}</div>`; }
async function saveAcctForm(f){
  const kind=f.dataset.kind, af=state.af||{}, g=id=>($("#"+id)?.value||"").trim(), amt=Number(g("af-amt"));
  const fields={date:"af-date",party:"af-party",amount:"af-amt",cat:"af-cat",method:"af-m",project:"af-pj",campaign:"af-cp",cc:"af-cc",note:"af-note",desc:"af-desc"};
  if(kind==="jr"){ collectJl(); const lines=state.jl.map(l=>({acc:l.acc,dr:Number(l.dr)||0,cr:Number(l.cr)||0,cc:l.cc||""})).filter(l=>l.dr||l.cr);
    const td=lines.reduce((a,l)=>a+l.dr,0), tc=lines.reduce((a,l)=>a+l.cr,0);
    if(lines.length<2||Math.abs(td-tc)>0.004||!td){ toast("القيد يجب أن يكون متوازناً: مجموع المدين = مجموع الدائن"); return; }
    const rec=await Fin.run(()=>Fin.saveVoucher("jr",af.id,{date:g("af-date"),desc:g("af-desc"),lines}),{form:f,fields});
    if(!rec) return;
    state.jl=null; state.af=null; toast("حُفظ القيد"); render(); return; }
  if(!(amt>0)){ toast("اكتب مبلغاً صحيحاً"); return; }
  const data={date:g("af-date"),party:g("af-party"),amount:amt,method:g("af-m"),note:g("af-note")};
  if(kind==="rcv") Object.assign(data,{cat:g("af-cat"),project:g("af-pj"),campaign:g("af-cp")});
  if(kind==="pay") Object.assign(data,{cat:g("af-cat"),cc:g("af-cc")});
  if(kind==="cus") Object.assign(data,{cc:g("af-cc")});
  const rec=await Fin.run(()=>Fin.saveVoucher(kind,af.id,data,{reqId:af.reqId}),{form:f,fields});
  if(!rec) return;
  const chId=af.chId; state.af=null; toast(`حُفظ ${FIN_NAME[kind]} رقم ${rec.no}`);
  if(chId){ const it=clone(state.chan.find(x=>x.id===chId)||{}); if(it.id){ it.status="paid"; it.ref="عهدة ع-"+rec.no; it.trail=(it.trail||[]).concat([{at:nowIso(),by:meId(),a:"صرف العهدة برقم ع-"+rec.no}]); await upsertChan(it); } }
  render(); }
