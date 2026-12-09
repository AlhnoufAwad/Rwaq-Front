/* رواق · src/erp/events-ops.js — المالك: الشخص الثاني */
/* ---------- events for the operations module ---------- */
async function opsClick(ds,t){
  if(ds.pjopen){ state.pj=ds.pjopen; state.pjt=state.pjt||"plan"; state.actForm=false; state.actEdit=null; render(); return true; }
  if("pjback" in ds){ state.pj=null; render(); return true; }
  if(ds.pjt){ state.pjt=ds.pjt; render(); return true; }
  if(ds.chtype){ state.chType=ds.chtype; render(); return true; }
  if(ds.chact){ await chanAct(ds.chact,ds.chid); return true; }
  if("chnotex" in ds){ state.chNote=null; render(); return true; }
  if("actnew" in ds){ state.actForm=true; state.actEdit=null; render(); $("#ac-t")?.focus(); return true; }
  if(ds.actedit){ state.actEdit=ds.actedit; render(); $("#ac-t")?.focus(); return true; }
  if("actx" in ds){ state.actForm=false; state.actEdit=null; render(); return true; }
  if(ds.actdel){ state.confirmAct=ds.actdel; render(); return true; }
  if(ds.actdel2){ const L=state.org.plans[ds.pj]||[]; const a=L.find(x=>x.id===ds.actdel2); state.org.plans[ds.pj]=L.filter(x=>x.id!==ds.actdel2); state.confirmAct=null;
    if(await saveOrg(`حذف نشاط «${a?a.title:""}» من خطة ${ds.pj}`)) await writeStaffChan(); render(); return true; }
  if(ds.actpub){ const s=mySite(), title=ds.actpub, pct=String(ds.v), p=(s.programs||[]).find(x=>x.title===title)||{};
    const pub={status:p.status||"قيد التنفيذ",progress:pct,location:p.location||""};
    if(await publishPatch(s,d=>{ const x=(d.programs||[]).find(q=>q.title===title); if(x) x.progress=pct; },{progs:{[title]:pub}})){ quietLog(`اعتماد نسبة إنجاز ${pct}% لمشروع ${title} في الموقع`); toast("حُدّثت نسبة الإنجاز في الموقع"); } render(); return true; }
  if(ds.pfdel){ state.confirmPf=ds.pfdel; render(); return true; }
  if(ds.pfdel2){ const L=state.org.pfiles[state.pj]||[], f=L.find(x=>x.id===ds.pfdel2); state.org.pfiles[state.pj]=L.filter(x=>x.id!==ds.pfdel2); state.confirmPf=null; if(await saveOrg(`حذف ملف «${f?f.name:""}» من مشروع ${state.pj}`)) toast("حُذف الملف"); render(); return true; }
  if(ds.uplx){ delete state.upl[ds.uplx]; const b=$("#upl-"+ds.uplx); if(b) b.innerHTML=uplInner(ds.uplx); return true; }
  if("reqnew" in ds){ state.reqForm=true; render(); $("#rq-amt")?.focus(); return true; }
  if("reqx" in ds){ state.reqForm=false; render(); return true; }
  if(ds.rqact){ await reqAct(ds.rqact,ds.rqid); return true; }
  if("rqnotex" in ds){ state.rqNote=null; render(); return true; }
  if("mcomp" in ds){ state.mcomp=true; state.mopen=null; render(); $("#ms-sub")?.focus(); return true; }
  if("mcompx" in ds){ state.mcomp=false; render(); return true; }
  if(ds.mbox){ state.mbox=ds.mbox; state.mopen=null; render(); return true; }
  if(ds.mopen){ state.mopen=state.mopen===ds.mopen?null:ds.mopen; state.mcomp=false; render(); return true; }
  if(ds.act){ state.acT=ds.act; state.af=null; state.jl=null; state.settleFor=null; render(); return true; }
  if(ds.afnew){ state.af={kind:ds.afnew}; state.jl=null; render(); return true; }
  if(ds.afedit){ const [k,id]=ds.afedit.split(":"); state.af={kind:k,id}; state.jl=null; state.acT=k; render(); window.scrollTo(0,0); return true; }
  if("afx" in ds){ state.af=null; state.jl=null; render(); return true; }
  if("jladd" in ds){ collectJl(); state.jl.push({acc:"1102",dr:"",cr:"",cc:""}); render(); return true; }
  if(ds.jlrm!==undefined){ collectJl(); state.jl.splice(+ds.jlrm,1); render(); return true; }
  if(ds.settle){ state.settleFor=ds.settle; render(); return true; }
  if("settlex" in ds){ state.settleFor=null; render(); return true; }
  if(ds.acdel){ state.confirmAc=ds.acdel; render(); return true; }
  if(ds.acdel2){ const p=ds.acdel2.split(":"); state.confirmAc=null; t.disabled=true;
    const ok=await Fin.run(()=>p[0]==="st"?Fin.delSettle(p[1],p[2]):Fin.delVoucher(p[0],p[1]));
    if(ok) toast("حُذف"); render(); return true; }
  if("finretry" in ds){ Fin.load(); render(); return true; }
  return false; }
async function opsSubmit(f){
  const k=f.dataset.ops, g=id=>($("#"+id)?.value||"").trim(), s=mySite(); const btn=f.querySelector("button[type=submit]"); if(btn) btn.disabled=true;
  try{
  if(k==="donor") return await donorSubmit(f);
  if(k==="pjnew"){ const t=g("pn-t"); if(!t) return; if(progTitles(s).some(p=>impNorm(p)===impNorm(t))){ toast("المشروع موجود"); return; }
    ensureProject(t,{budget:g("pn-b"),manager:g("pn-m")}); if(await saveErp("proj","إضافة مشروع داخلي: "+t)){ state.pjNew=false; toast("أُضيف المشروع"); } return render(); }
  if(k==="af") return await saveAcctForm(f);
  if(k==="act"){ const title=f.dataset.pj, L=(state.org.plans[title]=state.org.plans[title]||[]);
    const rec={title:g("ac-t"),owner:g("ac-o"),start:g("ac-s"),end:g("ac-e"),status:g("ac-st"),note:g("ac-n"),updatedAt:nowIso()};
    if(state.actEdit){ Object.assign(L.find(x=>x.id===state.actEdit)||{},rec); } else L.push(Object.assign({id:rid()},rec));
    const ed=!!state.actEdit; state.actForm=false; state.actEdit=null;
    if(await saveOrg(`${ed?"تعديل":"إضافة"} نشاط «${rec.title}» في خطة ${title}`)){ await writeStaffChan(); toast("حُفظ النشاط"); } return render(); }
  if(k==="settle"){ const c=state.org.acct.custody.find(x=>x.id===f.dataset.cid); if(!c) return; const a=Number(g("st-a")), left=custodyLeft(c);
    if(!(a>0)||a>left+0.004){ toast("المبلغ يجب أن يكون بين 0 والمتبقي من العهدة"); return; }
    const kind=g("st-k"), data={kind,date:g("st-d")||today(),amount:a,cat:kind==="ret"?"":g("st-c"),note:g("st-n"),file:peekUpl("st")};
    if(!(await Fin.run(()=>Fin.settle(c.id,data),{form:f,fields:{kind:"st-k",date:"st-d",amount:"st-a",cat:"st-c",note:"st-n"}}))) return;
    takeUpl("st"); state.settleFor=null; toast("حُفظت التسوية"); return render(); }
  if(k==="req"){ const data={amount:Number(g("rq-amt")),cc:g("rq-cc"),cat:g("rq-cat"),purpose:g("rq-p"),file:peekUpl("rq")};
    if(!(data.amount>0)){ toast("اكتب مبلغاً صحيحاً"); return; }
    if(!(await Fin.run(()=>Fin.createReq(data),{form:f,fields:{amount:"rq-amt",cc:"rq-cc",cat:"rq-cat",purpose:"rq-p"}}))) return;
    takeUpl("rq"); state.reqForm=false; toast("رُفع الطلب للمدير المالي"); return render(); }
  if(k==="msg"){ const m={id:rid(),kind:g("ms-k"),from:meId(),to:g("ms-to"),subject:g("ms-sub"),body:g("ms-body"),due:g("ms-due"),file:takeUpl("ms"),status:"جديد",at:nowIso(),updatedAt:nowIso(),thread:[]};
    if(API.enabled){ if(!(await Fin.run(()=>OrgApi.sendMsg(m),{form:f,fields:{to:"ms-to",subject:"ms-sub",body:"ms-body",due:"ms-due"}}))) return; }
    else (state.org.msgs=state.org.msgs||[]).unshift(m);
    state.mcomp=false; state.mbox="out";
    if(await saveOrg(`أرسل ${m.kind} «${m.subject}» إلى ${toLabel(m.to)}`)) toast("أُرسلت"); return render(); }
  if(k==="mreply"||k==="mfwd"){ let m=(state.org.msgs||[]).find(x=>x.id===f.dataset.mid); if(!m) return;
    if(API.enabled){ const subj=m.subject; m=await Fin.run(()=>k==="mreply"?OrgApi.replyMsg(m.id,g("mr-body")):OrgApi.forwardMsg(m.id,g("mf-to"),g("mf-note")),{form:f}); if(!m) return;
      if(await saveOrg(k==="mreply"?`ردّ على «${subj}»`:`رحّل «${subj}» إلى ${toLabel(m.to)}`)) toast(k==="mreply"?"أُرسل الرد":"رُحّلت المراسلة"); return render(); }
    if(k==="mreply") m.thread=(m.thread||[]).concat([{at:nowIso(),by:meId(),t:"رد",body:g("mr-body")}]);
    else { const to=g("mf-to"); m.thread=(m.thread||[]).concat([{at:nowIso(),by:meId(),t:"ترحيل",to,body:g("mf-note")}]); m.to=to; m.status="جديد"; }
    m.updatedAt=nowIso(); if(await saveOrg(k==="mreply"?`ردّ على «${m.subject}»`:`رحّل «${m.subject}» إلى ${toLabel(m.to)}`)) toast(k==="mreply"?"أُرسل الرد":"رُحّلت المراسلة"); return render(); }
  if(k==="chan"){ const type=myRole()==="pm"?(state.chType||"msg"):"msg", project=f.dataset.pj, pm=myRole()==="pm"?meId():(state.org.pmap||{})[project];
    if(!pm){ toast("أسند مدير المشروع أولاً"); return; }
    const it={id:rid(),type,pm,project,by:meId(),at:nowIso(),body:g("ch-body"),file:takeUpl("ch"),trail:[]};
    if(type==="custody"){ it.title=g("ch-title"); it.amount=Number(g("ch-amt")); it.status="submitted"; if(!(it.amount>0)){ toast("اكتب مبلغ العهدة"); return; } }
    if(type==="report"){ it.period=g("ch-period"); it.progress=g("ch-prog"); it.status="submitted"; }
    if(await upsertChan(it)){ if(myRole()!=="pm") quietLog(`رسالة إلى مدير مشروع ${project}`); toast(type==="msg"?"أُرسلت":"رُفع لمسؤول المشاريع"); } return render(); }
  } finally { if(btn&&document.body.contains(btn)) btn.disabled=false; } }
async function opsChange(el){
  if(el.dataset.opsup){ await uploadOps(el); return true; }
  if(el.dataset.actst){ const L=state.org.plans[el.dataset.pj]||[], a=L.find(x=>x.id===el.dataset.actst); if(!a) return true; a.status=el.value; a.updatedAt=nowIso();
    if(await saveOrg(`تغيير حالة نشاط «${a.title}» إلى ${a.status}`)) await writeStaffChan(); render(); return true; }
  if(el.dataset.mst){ const m=(state.org.msgs||[]).find(x=>x.id===el.dataset.mst); if(!m) return true;
    if(API.enabled){ if(!(await Fin.run(()=>OrgApi.setMsgStatus(m.id,el.value)))){ render(); return true; } await saveOrg(`تغيير حالة «${m.subject}» إلى ${el.value}`); render(); return true; }
    m.status=el.value; m.updatedAt=nowIso(); await saveOrg(`تغيير حالة «${m.subject}» إلى ${m.status}`); render(); return true; }
  if(el.dataset.pmassign){ const title=el.dataset.pmassign; state.org.pmap=state.org.pmap||{}; if(el.value) state.org.pmap[title]=el.value; else delete state.org.pmap[title];
    if(await saveOrg(el.value?`إسناد مشروع ${title} إلى ${nameOf(el.value)}`:`إلغاء إسناد مدير مشروع ${title}`)){ await syncTeamKeys(); await writeStaffChan(); toast("حُدّث مدير المشروع"); } render(); return true; }
  return false; }
/* ---------- events for this module ---------- */
async function ops2Click(ds,t){
  if(ds.imp!==undefined) return impClick(ds,t);
  if(ds.don!==undefined) return donClick(ds,t);
  if("orgretry" in ds){ OrgApi.load(); render(); return true; }
  if("pvfresh" in ds){ if(state.confirmFresh){ state.confirmFresh=false; await erpStartFresh(); } else { state.confirmFresh=true; render(); setTimeout(()=>{ if(state.confirmFresh){ state.confirmFresh=false; render(); } },6000); } return true; }
  const s=mySite(); if(!s) return false;
  if(ds.letter){ const d=(state.org.sdocs||[]).find(x=>x.id===ds.letter); if(d) printDoc(d.name,letterHtml(s,d)); return true; }
  if("ltprev" in ds){ const v=id=>($("#"+id)?.value||"").trim(); if(!v("lt-sub")||!v("lt-body")){ toast("اكتب الموضوع ونص الخطاب أولاً"); return true; }
    printDoc(v("lt-sub"),letterHtml(s,{name:v("lt-sub"),recipient:v("lt-to"),body:$("#lt-body").value,ref:"مسودة",date:today(),by:meId()})); return true; }
  if(ds.room){ state.chatRoom=ds.room; setChatRead(ds.room); paintChat(); const tt=$(".chat-h b"); if(tt) tt.textContent=(chatRooms(s).find(r=>r[0]===ds.room)||[,""])[1]; $("#chat-in")?.focus(); return true; }
  if("evnew" in ds){ state.evForm=true; state.evEdit=null; state.confirmEv=false; render(); $("#ev-t")?.focus(); return true; }
  if(ds.evedit){ state.evEdit=ds.evedit; state.evForm=false; state.confirmEv=false; render(); window.scrollTo(0,0); return true; }
  if("evx" in ds){ state.evForm=false; state.evEdit=null; render(); return true; }
  if(ds.evm){ state.evMonth=ds.evm; render(); return true; }
  if("evdel" in ds){ state.confirmEv=true; render(); return true; }
  if(ds.evdel2){ const e=(state.org.events||[]).find(x=>x.id===ds.evdel2); state.org.events=(state.org.events||[]).filter(x=>x.id!==ds.evdel2); state.evEdit=null; state.confirmEv=false;
    if(await saveOrg(`حذف فعالية «${e?e.title:""}»`)){ if(e&&e.pub) await publishEvents(); toast("حُذفت الفعالية"); } render(); return true; }
  if("tknew" in ds){ state.tkForm=true; state.tkEdit=null; render(); $("#tk-t")?.focus(); return true; }
  if(ds.tkedit){ state.tkEdit=ds.tkedit; state.tkForm=false; render(); window.scrollTo(0,0); return true; }
  if("tkx" in ds){ state.tkForm=false; state.tkEdit=null; render(); return true; }
  if(ds.tkdel){ const tk=(state.org.tasks||[]).find(x=>x.id===ds.tkdel); state.org.tasks=(state.org.tasks||[]).filter(x=>x.id!==ds.tkdel); state.tkEdit=null; if(await saveOrg(`حذف مهمة «${tk?tk.title:""}»`)) toast("حُذفت المهمة"); render(); return true; }
  if(ds.sddel){ state.confirmSd=ds.sddel; render(); return true; }
  if(ds.sddel2){ const d=(state.org.sdocs||[]).find(x=>x.id===ds.sddel2); state.org.sdocs=(state.org.sdocs||[]).filter(x=>x.id!==ds.sddel2); state.confirmSd=null; if(await saveOrg(`حذف مستند «${d?d.name:""}»`)) toast("حُذف المستند"); render(); return true; }
  if("gboardadd" in ds){ collectBoard(); state.govBoard.push({name:"",role:"عضو",start:"",end:""}); render(); return true; }
  if(ds.gboardrm!==undefined){ collectBoard(); state.govBoard.splice(+ds.gboardrm,1); render(); return true; }
  if("gboardsave" in ds){ collectBoard(); const B=state.govBoard.filter(b=>b.name.trim()); if(await publishPatch(s,d=>{ d.board=B; })){ state.govBoard=null; quietLog("تحديث بيانات مجلس الإدارة"); toast("حُفظ مجلس الإدارة"); } render(); return true; }
  if(ds.gddel!==undefined){ state.confirmGd=+ds.gddel; render(); return true; }
  if(ds.gddel2!==undefined){ const i=+ds.gddel2, d=(s.docs||[])[i]; if(await publishPatch(s,x=>{ x.docs=(x.docs||[]).filter((_,j)=>j!==i); })){ quietLog(`حذف «${d?d.title:""}» من الإفصاحات`); toast("حُذف"); } state.confirmGd=null; render(); return true; }
  if(ds.polpub){ const tt=ds.polpub, p=((state.org.gov||{}).policies||{})[tt]; if(!p||!p.file) return true; const on=ds.v==="1";
    if(await publishPatch(s,x=>{ x.docs=(x.docs||[]).filter(d=>d.policy!==tt); if(on) x.docs.push({title:tt,kind:"السياسات والإجراءات",year:(p.date||today()).slice(0,4),url:"",fileId:p.file.fileId,policy:tt}); })){ quietLog(`${on?"إضافة":"إزالة"} «${tt}» ${on?"إلى":"من"} الإفصاحات`); toast(on?"أُضيفت للإفصاحات":"أُزيلت من الإفصاحات"); } render(); return true; }
  if(ds.stedit){ state.stEdit=ds.stedit; state.confirmSt=false; render(); window.scrollTo(0,0); return true; }
  if("stnew" in ds){ state.stEdit="new"; render(); return true; }
  if("stx" in ds){ state.stEdit=null; render(); return true; }
  if("stdel" in ds){ state.confirmSt=true; render(); return true; }
  if(ds.stdel2){ const h=state.org.hr||{}, nm=(h[ds.stdel2]||{}).name; delete h[ds.stdel2]; state.stEdit=null; if(await saveOrg(`حذف سجل الموظف ${nm||""}`)) toast("حُذف"); render(); return true; }
  if("sitedel" in ds){ state.confirmSiteDel=true; render(); return true; }
  if("sitedelx" in ds){ state.confirmSiteDel=false; render(); return true; }
  if("authoff" in ds){ state.org.auth={}; if(await saveOrg("إيقاف الدخول بكلمة مرور للجمعية")) toast("أُوقف الدخول بكلمة مرور"); render(); return true; }
  if("lockme" in ds){ setUnlocked(sessKey(s),false); setUnlocked(assocKey(s),false); toast("سُجّل خروجك من لوحة الجمعية"); render(); return true; }
  if(ds.tmperm){ state.permFor=state.permFor===ds.tmperm?null:ds.tmperm; render(); return true; }
  if(ds.tmdis){ const team=clone(s.team||[]), m=team.find(x=>x.id===ds.tmdis); if(!m||!canManage(myRole(),m)) return true; m.disabled=!m.disabled;
    let ok; if(myRole()==="owner"&&!isDemoish()&&m.disabled){ const n=await newOrgKeyFor(team); ok=await saveSite(s,d=>{ d.team=n.team; d.teamAt=nowIso(); d.keyAt=nowIso(); }); if(ok){ orgKey=n.key; orgKid=n.kid; } } else ok=await saveTeam(s,team,{rotate:m.disabled});
    if(ok){ await saveOrg(`${m.disabled?"إيقاف":"إعادة تفعيل"} وصول ${nameOf(m.id)}`); toast(m.disabled?"أُوقف الوصول":"أُعيد الوصول"); } render(); return true; }
  return false; }
async function ops2Submit(f){ const k=f.dataset.ops, g=id=>($("#"+id)?.value||"").trim(), s=mySite();
  if(k==="login") return doLogin(f);
  if(k==="sletter"){ const L=(state.org.sdocs=state.org.sdocs||[]); const n=1+L.filter(x=>x.kind==="letter"&&(x.ref||"").includes(thisYear())).length;
    const d={id:rid(),kind:"letter",name:g("lt-sub"),recipient:g("lt-to"),body:$("#lt-body")?.value||"",ref:"خ/"+thisYear()+"/"+String(n).padStart(3,"0"),date:today(),cat:"خطابات رسمية",to:g("lt-share")||"all",note:"إلى: "+g("lt-to"),by:meId(),at:nowIso()};
    L.unshift(d); if(await saveOrg(`كتابة خطاب «${d.name}» برقم ${d.ref}`)) toast("حُفظ الخطاب برقم "+d.ref); return render(); }
  if(k==="chat"){ const inp=$("#chat-in"), text=(inp?.value||"").trim(), file=takeUpl("cht"); if(!text&&!file) return; if(inp) inp.value="";
    const b=$("#upl-cht"); if(b) b.innerHTML=uplInner("cht"); await sendChat(text,file); paintChat(); $("#chat-in")?.focus(); return; }
  if(k==="ev"){ const L=(state.org.events=state.org.events||[]); const rec={title:g("ev-t"),type:g("ev-ty"),owner:g("ev-o"),date:g("ev-d"),time:g("ev-tm"),location:g("ev-l"),desc:g("ev-ds"),pub:!!$("#ev-p")?.checked,updatedAt:nowIso()};
    const ed=state.evEdit, before=ed?L.find(x=>x.id===ed):null, wasPub=before&&before.pub; if(ed) Object.assign(before,rec); else L.push(Object.assign({id:rid(),by:meId(),at:nowIso()},rec));
    state.evForm=false; state.evEdit=null; state.evMonth=rec.date.slice(0,7);
    if(await saveOrg(`${ed?"تعديل":"إضافة"} فعالية «${rec.title}»`)){ if(rec.pub||wasPub){ if(can("publish")) await publishEvents(); else toast("النشر في الموقع من صلاحية المالك أو المدير التنفيذي"); } toast("حُفظت الفعالية"); } return render(); }
  if(k==="task"){ const L=(state.org.tasks=state.org.tasks||[]); const rec={title:g("tk-t"),to:g("tk-to"),due:g("tk-d"),pri:g("tk-p"),project:g("tk-pj"),note:g("tk-n"),updatedAt:nowIso()};
    const ed=state.tkEdit; if(ed) Object.assign(L.find(x=>x.id===ed)||{},rec); else L.unshift(Object.assign({id:rid(),by:meId(),at:nowIso(),status:"جديدة"},rec));
    state.tkForm=false; state.tkEdit=null; if(await saveOrg(`${ed?"تعديل":"إسناد"} مهمة «${rec.title}» إلى ${nameOf(rec.to)}`)) toast("حُفظت المهمة"); return render(); }
  if(k==="sdoc"){ const file=takeUpl("sd"); if(!file){ toast("أرفق المستند أولاً"); return; }
    const d={id:rid(),name:file.name,fileId:file.fileId,cat:g("sd-cat"),to:g("sd-to")||"all",note:g("sd-n"),by:meId(),at:nowIso()};
    (state.org.sdocs=state.org.sdocs||[]).unshift(d); if(await saveOrg(`مشاركة مستند «${d.name}» مع ${d.to==="all"?"كل الفريق":toLabel(d.to)}`)) toast("رُفع المستند وشورك"); return render(); }
  if(k==="gdoc"){ const file=takeUpl("gd"); const rec={title:g("gd-t"),kind:g("gd-k"),year:g("gd-y"),url:"",fileId:file?file.fileId:""};
    if(await publishPatch(s,d=>{ d.docs=(d.docs||[]).concat([rec]); })){ quietLog(`حفظ «${rec.title}» في التقارير والإفصاحات`); toast("حُفظ في الإفصاحات"); } return render(); }
  if(k==="auth"){ const a=state.org.auth||{}, set=!!a.hash, p1=$("#au-p")?.value||"", p2=$("#au-p2")?.value||"";
    if(p1||!set){ if(!pwOk(p1)){ toast("كلمة المرور 8 أحرف على الأقل وتشمل حروفاً وأرقاماً"); return; } if(p1!==p2){ toast("كلمتا المرور غير متطابقتين"); return; } }
    const next=Object.assign({},a,{username:set?a.username:g("au-u").toLowerCase(),email:g("au-e").toLowerCase(),phone:g("au-ph"),at:nowIso(),by:meId()});
    if(p1){ next.salt=b64(crypto.getRandomValues(new Uint8Array(16))); next.hash=await pwHash(p1,next.salt); }
    state.org.auth=next; if(await saveOrg(set?(p1?"تغيير كلمة مرور دخول الجمعية":"تحديث بريد وجوال دخول الجمعية"):"تفعيل الدخول بيوزر وكلمة مرور للجمعية")){ setUnlocked(s._id,true); toast(set?"حُفظت التغييرات":"فُعّل الدخول بكلمة مرور"); } return render(); }
}
async function ops2Change(el){
  if(el.id==="imp-file"){ await impFile(el); return true; }
  if(el.id==="imp-skipdup"){ if(state.imp) state.imp.skipDup=el.checked; render(); return true; }
  if(el.id==="don-q"||el.id==="don-t"){ state[el.id==="don-q"?"donQ":"donT"]=el.value; render(); const x=$("#"+el.id); if(x&&el.id==="don-q"){ x.focus(); x.setSelectionRange(x.value.length,x.value.length); } return true; }
  if(el.dataset.gal){ await uploadGallery(el); return true; }
  if(el.id==="f-tks"){ state.tkScope=el.value; render(); return true; }
  if(el.id==="f-tkw"){ state.tkWho=el.value; render(); return true; }
  if(el.id==="f-dcat"){ state.dcat=el.value; render(); return true; }
  if(el.id==="f-dq"){ state.dq=el.value.trim(); render(); return true; }
  if(el.dataset.tkst){ const t=(state.org.tasks||[]).find(x=>x.id===el.dataset.tkst); if(!t) return true; t.status=el.value; t.updatedAt=nowIso(); await saveOrg(`تغيير حالة مهمة «${t.title}» إلى ${t.status}`); render(); return true; }
  if(el.dataset.secvis){ const s=mySite(), k=el.dataset.secvis, on=el.checked; if(await publishPatch(s,d=>{ const h=new Set(d.hidden||[]); on?h.delete(k):h.add(k); d.hidden=[...h]; })) quietLog(`${on?"إظهار":"إخفاء"} قسم «${(SITE_SECTIONS.find(x=>x[0]===k)||[,k])[1]}» في الموقع`); render(); return true; }
  if(el.dataset.polst||el.dataset.poldate){ const t=el.dataset.polst||el.dataset.poldate, G=(state.org.gov=state.org.gov||{policies:{}}); G.policies=G.policies||{}; const p=(G.policies[t]=G.policies[t]||{status:"غير موجودة"});
    if(el.dataset.polst) p.status=el.value; else p.date=el.value; await saveOrg(`تحديث «${t}»: ${p.status}${p.date?" بتاريخ "+p.date:""}`); render(); return true; }
  if(el.dataset.polfile){ const t=el.dataset.polfile; const f=await uploadFileObj(el.files&&el.files[0]); if(!f) return true;
    const G=(state.org.gov=state.org.gov||{policies:{}}); G.policies=G.policies||{}; const p=(G.policies[t]=G.policies[t]||{status:"قيد الإعداد"}); p.file=f; await saveOrg(`إرفاق ملف «${t}»`); render(); return true; }
  if(el.dataset.permk){ const [id,key]=el.dataset.permk.split("|"), s=mySite(), team=clone(s.team||[]), m=team.find(x=>x.id===id); if(!m||!canManage(myRole(),m)) return true;
    m.perms=Object.assign({},m.perms||{}); const base=!!(PERM[m.role]||{})[key]; if(el.checked===base) delete m.perms[key]; else m.perms[key]=el.checked;
    if(await saveTeam(s,team)){ await saveOrg(`${el.checked?"منح":"سحب"} صلاحية «${PERM_LABEL[key]}» ${el.checked?"لـ":"من"} ${nameOf(id)}`); toast("حُدّثت الصلاحية"); } render(); return true; }
  return false; }
