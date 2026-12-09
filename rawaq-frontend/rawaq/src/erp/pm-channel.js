/* رواق · src/erp/pm-channel.js — المالك: الشخص الثاني */
/* ---------- project-manager channel (separate key per project manager) ---------- */
let chanUnsub=null, chanFor="", chanLast=null, myCk=null, myCkid="";
const ckCache=new Map();
state.chan=[]; state.chanMyDoc={}; state.chanMine=[]; state.chanPlans={}; state.chanProjects=[];
async function newChanKey(){ const k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt","decrypt"]); return {raw:b64(await crypto.subtle.exportKey("raw",k)),kid:rid()}; }
async function ckFor(pm){ const c=(state.org.ckeys||{})[pm]; if(!c) return null; const k=pm+"|"+c.kid;
  if(!ckCache.has(k)) ckCache.set(k,await crypto.subtle.importKey("raw",unb64(c.raw),{name:"AES-GCM"},false,["encrypt","decrypt"])); return {key:ckCache.get(k),kid:c.kid}; }
async function loadMyCk(s){ const me=(s.team||[]).find(x=>x.id===state.uid); if(!me||!me.ck) return null; if(myCk&&myCkid===me.ckid) return myCk;
  await loadPriv(); if(!privKey) return null;
  try{ const raw=await crypto.subtle.decrypt({name:"RSA-OAEP"},privKey,unb64(me.ck)); myCk=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"]); myCkid=me.ckid; }catch(_){ myCk=null; }
  return myCk; }
function startChan(){ const s=mySite(); if(isDemoish()||!s||chanFor===s._id) return; const r=roleIn(s); if(!((PERM[r]||{}).chan||r==="pm")) return;
  chanFor=s._id; chanUnsub&&chanUnsub(); state.chan=[]; state.chanMyDoc={};
  chanUnsub=db.collection("pchan").where("org","==",s._id).onSnapshot(sn=>{ chanLast=sn; processChan(); },()=>{}); }
async function processChan(){
  const snap=chanLast, s=mySite(); if(!snap||!s) return;
  const items=new Map(); const add=list=>(list||[]).forEach(it=>{ const c=items.get(it.id); if(!c||(it.updatedAt||"")>(c.updatedAt||"")) items.set(it.id,it); });
  if(roleIn(s)==="pm"){ const key=await loadMyCk(s); if(!key){ state.chanReady=false; return softRefresh(); } let pAt="";
    for(const x of snap.docs){ const d=x.data();
      if(x.id===state.uid&&d.enc&&d.enc.kid===myCkid){ const v=await decWith(key,d.enc); if(v){ add(v.items); state.chanMine=v.items||[]; } }
      const e=d.chans&&d.chans[state.uid]; if(e&&e.kid===myCkid){ const v=await decWith(key,e); if(v){ add(v.items); if((d.at||"")>pAt){ pAt=d.at; state.chanPlans=v.plans||{}; state.chanProjects=v.projects||[]; } } } } }
  else { for(const x of snap.docs){ const d=x.data();
      if(d.pm&&d.enc){ const k=await ckFor(d.pm); if(k&&d.enc.kid===k.kid){ const v=await decWith(k.key,d.enc); if(v) add(v.items); } }
      if(d.chans) for(const [pm,e] of Object.entries(d.chans)){ const k=await ckFor(pm); if(!k||e.kid!==k.kid) continue; const v=await decWith(k.key,e); if(!v) continue; add(v.items); if(x.id===state.uid) state.chanMyDoc[pm]=v.items||[]; } } }
  state.chan=[...items.values()].sort((a,b)=>(a.at||"").localeCompare(b.at||"")); state.chanReady=true; softRefresh(); }
async function writeStaffChan(){
  if(isDemoish()) return true; const s=mySite(); if(!s||!can("chan")) return false; const chans={};
  Object.values(state.org.pmap||{}).forEach(pm=>{ if(!state.chanMyDoc[pm]) state.chanMyDoc[pm]=[]; });
  for(const [pm,items] of Object.entries(state.chanMyDoc)){ const k=await ckFor(pm); if(!k) continue; const projects=projectsOfPm(pm), plans={};
    projects.forEach(p=>plans[p]=(state.org.plans||{})[p]||[]); chans[pm]=await encWith(k.key,k.kid,{items,plans,projects}); }
  try{ await db.doc("pchan/"+state.uid).set({org:s._id,at:nowIso(),chans}); apiOk(); return true; }catch(_){ apiFail(); return false; } }
async function upsertChan(it){
  it.updatedAt=nowIso();
  if(API.enabled){ try{ await OrgApi.upsertChan(it); return true; }catch(e){ toast(e&&e.message||"تعذّر الإرسال، حاول مرة أخرى"); if(e&&(e.status===409||e.status===404)) OrgApi.tick(); return false; } }
  const i=state.chan.findIndex(x=>x.id===it.id); if(i>=0) state.chan[i]=it; else state.chan.push(it);
  if(isDemoish()) return true; const s=mySite();
  try{ if(roleIn(s)==="pm"){ const key=await loadMyCk(s); if(!key){ toast("قناتك بانتظار التفعيل"); return false; }
      state.chanMine=(state.chanMine||[]).filter(x=>x.id!==it.id).concat([it]).slice(-200);
      await db.doc("pchan/"+state.uid).set({org:s._id,pm:state.uid,at:nowIso(),enc:await encWith(key,myCkid,{items:state.chanMine})}); apiOk(); return true; }
    state.chanMyDoc[it.pm]=(state.chanMyDoc[it.pm]||[]).filter(x=>x.id!==it.id).concat([it]).slice(-200);
    return await writeStaffChan(); }
  catch(_){ apiFail(); toast("تعذّر الإرسال، حاول مرة أخرى"); return false; } }
const CH_TYPE={msg:"رسالة",custody:"طلب عهدة مالية",report:"تقرير دوري"};
function chSt(it){ if(it.type==="msg") return null;
  const m={submitted:["لدى مسؤول المشاريع","warn"],ap1:["لدى المدير التنفيذي","warn"],ap2:it.type==="custody"?["لدى المدير المالي للصرف","warn"]:["معتمد نهائياً","ok"],paid:["صُرفت العهدة","ok"],returned:["مُعاد لمدير المشروع","bad"],rejected:["مرفوض","bad"]};
  return m[it.status]||["—",""]; }
function chActions(it){ const r=myRole(), st=it.status, a=[];
  if(it.type==="msg") return a;
  if(st==="submitted"&&can("ap1")) a.push(["ap1","اعتماد ورفع للمدير التنفيذي","primary"]);
  if(st==="ap1"&&can("ap2")) a.push(["ap2",it.type==="custody"?"اعتماد وإحالة للمالية":"اعتماد نهائي","primary"]);
  if(st==="ap2"&&it.type==="custody"&&can("pay")) a.push(["pay","صرف العهدة","primary"]);
  if((st==="submitted"&&can("ap1"))||(st==="ap1"&&can("ap2"))||(st==="ap2"&&it.type==="custody"&&can("pay"))) a.push(["ret","إعادة لمدير المشروع","ghost danger"],["rej","رفض","ghost danger"]);
  if(st==="returned"&&r==="pm"&&it.by===meId()) a.push(["resub","إعادة الإرسال",""]);
  return a; }
function chCard(it){ const st=chSt(it), acts=chActions(it), open=state.chNote===it.id;
  return `<div class="ch-item ${it.by===meId()?"me":""}"><div class="sec-title"><div><b>${esc(nameOf(it.by))}</b> <span class="chip">${CH_TYPE[it.type]||""}</span><span class="muted num" style="font-size:12.5px;margin-inline-start:6px">${esc(fmtAt(it.at))}</span></div>${st?`<span class="chip ${st[1]}">${st[0]}</span>`:""}</div>
    ${it.title?`<h4>${esc(it.title)}</h4>`:""}${it.period?`<p class="muted" style="margin:0">الفترة: ${esc(it.period)}${it.progress!==undefined&&it.progress!==""?` · الإنجاز ${esc(it.progress)}%`:""}</p>`:""}
    ${it.amount?`<p style="margin:0"><b class="num">${sar(it.amount)}</b></p>`:""}${it.body?`<p style="margin:0;white-space:pre-line">${esc(it.body)}</p>`:""}
    <div class="chips">${it.file?fileLink(it.file,"📎 "+(it.file.name||"المرفق")):""}${it.ref?`<span class="chip ok">${esc(it.ref)}</span>`:""}</div>
    ${(it.trail||[]).length?`<ol class="trail">${it.trail.map(t=>`<li><span class="num">${esc(fmtAt(t.at))}</span> ${esc(nameOf(t.by))}: ${esc(t.a)}${t.note?` — «${esc(t.note)}»`:""}</li>`).join("")}</ol>`:""}
    ${open?`<div class="field"><label for="ch-note">${state.chNoteAct==="rej"?"سبب الرفض":"ما المطلوب تعديله؟"}</label><input class="input" id="ch-note"><div class="chips"><button class="btn sm danger" data-chact="${state.chNoteAct}2" data-chid="${esc(it.id)}">تأكيد</button><button class="btn sm ghost" data-chnotex>إلغاء</button></div></div>`
      :acts.length?`<div class="chips">${acts.map(([k,l,c])=>`<button class="btn sm ${c}" data-chact="${k}" data-chid="${esc(it.id)}">${l}</button>`).join("")}</div>`:""}</div>`; }
async function chanAct(act,id){
  const it=clone(state.chan.find(x=>x.id===id)||{}); if(!it.id) return; const tr=(a,note)=>{ it.trail=(it.trail||[]).concat([{at:nowIso(),by:meId(),a,note:note||""}]); };
  if(act==="ap1"){ it.status="ap1"; tr("اعتمد ورفع للمدير التنفيذي"); }
  else if(act==="ap2"){ it.status="ap2"; tr(it.type==="custody"?"اعتمد وأحال للمدير المالي":"اعتمد التقرير نهائياً"); }
  else if(act==="pay"){ state.dtab="reqs"; state.af={kind:"cus",pre:{holder:nameOf(it.by),amount:it.amount,cc:"p:"+it.project,note:it.title||"عهدة مشروع "+it.project},chId:it.id}; render(); window.scrollTo(0,0); return; }
  else if(act==="ret"||act==="rej"){ state.chNote=id; state.chNoteAct=act; render(); const n=$("#ch-note"); n&&n.focus(); return; }
  else if(act==="ret2"||act==="rej2"){ const note=($("#ch-note")?.value||"").trim(); if(!note){ toast("اكتب الملاحظة"); return; } it.status=act==="ret2"?"returned":"rejected"; tr(act==="ret2"?"أعاده لمدير المشروع":"رفض الطلب",note); state.chNote=null; }
  else if(act==="resub"){ it.status="submitted"; tr("أعاد الإرسال"); }
  if(await upsertChan(it)){ if(myRole()!=="pm") quietLog(`${it.type==="custody"?"طلب عهدة":"تقرير"} مشروع ${it.project}: ${(it.trail||[]).slice(-1)[0].a}`); toast("تم"); } render(); }
function viewChan(s,title){
  const pm=(state.org.pmap||{})[title], isPm=myRole()==="pm", list=state.chan.filter(x=>x.project===title).slice().reverse();
  wantNames(list.map(x=>x.by).concat(pm?[pm]:[]));
  const pms=pmMembers(s), type=isPm?(state.chType||"msg"):"msg";
  const assign=!isPm&&can("projects")?`<div class="field" style="max-width:380px"><label for="pm-assign">مدير المشروع</label>${pms.length?`<select class="input" id="pm-assign" data-pmassign="${esc(title)}"><option value="">— غير مُسند —</option>${pms.map(m=>`<option value="${esc(m.id)}" ${m.id===pm?"selected":""}>${esc(nameOf(m.id))}</option>`).join("")}</select>`:`<p class="hint">أضف مدير المشروع من «الفريق والصلاحيات» بدور «مدير مشروع (خارجي)»، ثم أسنده هنا.</p>`}</div>`:"";
  if(!pm&&!isPm) return `<div class="boxed">${assign}<p class="muted">بعد إسناد مدير المشروع تظهر هنا قناة التواصل معه: رسائل، وطلبات عهد مالية، وتقارير دورية تراجعها وتعتمدها ثم ترفعها للمدير التنفيذي.</p></div>`;
  const compose=`<form class="erp-form" data-ops="chan" data-pj="${esc(title)}"><h3>${isPm?"إرسال إلى إدارة المشاريع":"رسالة إلى مدير المشروع"}</h3>
    ${isPm?`<div class="chips">${Object.entries(CH_TYPE).map(([k,l])=>`<button type="button" class="btn sm ${k===type?"primary":""}" data-chtype="${k}">${l}</button>`).join("")}</div>`:""}
    ${type==="custody"?`<div class="row2"><div class="field"><label for="ch-title">الغرض من العهدة</label><input class="input" id="ch-title" required placeholder="شراء مواد البناء للمرحلة الثانية"></div><div class="field"><label for="ch-amt">المبلغ (ر.س)</label><input class="input" id="ch-amt" type="number" min="1" step="0.01" required style="direction:ltr;text-align:right"></div></div>`:""}
    ${type==="report"?`<div class="row2"><div class="field"><label for="ch-period">الفترة</label><input class="input" id="ch-period" required placeholder="الأسبوع الثالث من أكتوبر"></div><div class="field"><label for="ch-prog">نسبة الإنجاز التقديرية %</label><input class="input" id="ch-prog" type="number" min="0" max="100" style="direction:ltr;text-align:right"></div></div>`:""}
    <div class="field"><label for="ch-body">${type==="report"?"ما أُنجز وما التحديات":type==="custody"?"تفاصيل وبنود الصرف":"الرسالة"}</label><textarea class="input" id="ch-body" ${type==="msg"?"required":""}></textarea></div>
    ${uplSlot("ch")}<div class="chips"><button class="btn primary" type="submit">${type==="msg"?"إرسال":"رفع "+CH_TYPE[type]}</button></div></form>`;
  return `${assign}${pm||isPm?compose:""}<div class="ch-list">${list.length?list.map(chCard).join(""):`<div class="empty"><p>لا توجد مراسلات في هذا المشروع بعد.</p></div>`}</div>
    <p class="hint">القناة مشفّرة بمفتاح خاص بمدير المشروع، فلا يرى إلا ما يخص مشاريعه ولا يصل إلى مالية الجمعية أو بياناتها الداخلية.</p>`; }
