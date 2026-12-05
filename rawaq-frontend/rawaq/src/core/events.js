/* رواق · src/core/events.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- events ---------- */
document.addEventListener("error",e=>{ const t=e.target; if(!(t instanceof HTMLImageElement)) return;
  if("fb" in t.dataset){ t.parentNode&&t.parentNode.classList.remove("has-img"); t.remove(); } else if("hide" in t.dataset){ t.remove(); } },true);
document.addEventListener("click",async e=>{
  const t=e.target.closest("button,a"); if(!t) return;
  const ds=t.dataset;
  if("fdon" in ds){ state.fcat=state.fcat==="in|تبرعات"?"":"in|تبرعات"; return render(); }
  if("fclear" in ds){ Object.assign(state,{fcat:"",fpj:"",fcp:"",fm:"",ffrom:"",fto:""}); return render(); }
  if("demo" in ds){ state.demo=true; state.demoSite=Object.assign(clone(SAMPLES[0]),{_id:"__demo"}); state.erp=erpSample(); state.demoSite.team=demoTeam(); demoOrg(state.demoSite); state.demoRole=""; state.mailBak=state.mail;
    state.mail=[{kind:"volunteer",choice:"توزيع السلال الغذائية",name:"مثال: محمد أحمد",phone:"0500000000",email:"",at:"2026-10-20T09:00:00Z"},{kind:"member",choice:"عضو عامل",name:"مثال: نورة سالم",phone:"0522222222",email:"",at:"2026-10-21T10:00:00Z"}];
    state.dtab="over"; state.dashSeen=""; render(); window.scrollTo(0,0); return; }
  if("demoexit" in ds){ endDemo(); return go("dash"); }
  if(state.demo && (ds.open||ds.edit)){ toast("غير متاح في العرض التجريبي"); return; }
  if(ds.login){ return go("login",ds.login); }
  if(await platClick(ds,t)) return;
  if(ds.lgby){ state.lgBy=ds.lgby; render(); ($("#lg-u")||$("#al-u"))?.focus(); return; }
  if("admout" in ds){ setUnlocked(adminKey(),false); toast("سُجّل خروجك من إدارة المنصة"); return go("hub"); }
  if("assocout" in ds){ const m=mySite(); if(m) setUnlocked(assocKey(m),false); return render(); }
  if("signout" in ds){ const m=mySite(); if(m){ setUnlocked(sessKey(m),false); setUnlocked(assocKey(m),false); } toast("سُجّل خروجك"); return go("hub"); }
  if("gostaff" in ds){ state.dtab="staff"; return go("dash"); }
  if("golead" in ds){ go("welcome"); setTimeout(()=>document.getElementById("lead")?.scrollIntoView({block:"start"}),60); return; }
  if(ds.govsite){ go("site",ds.govsite); state.siteTab="gov"; return render(); }
  if(ds.go){ e.preventDefault(); return go(ds.go); }
  if(ds.donfor!==undefined){ const pv=!!t.closest("#preview"); state.donFor=state.donFor||{}; state.donFor[pv?(state.draft.slug||"_"):(state.slug||"_")]=ds.donfor; if(pv) refreshPreview(); else render(); return; }
  if(ds.xlsx==="adminall"){ t.disabled=true; await exportXlsx("adminall"); t.disabled=false; return; }
  if(ds.aopen){ state.aopen=state.aopen===ds.aopen?null:ds.aopen; return render(); }
  if(ds.xlsx==="adminlog"){ t.disabled=true; await exportXlsx("adminlog"); t.disabled=false; return; }
  if(state.view==="dash" && (await orgClick(ds,t) || await opsClick(ds,t) || await ops2Click(ds,t) || await erpClick(ds,t))) return;
  if(ds.open) return go("site",ds.open);
  if(ds.edit){ const s=state.sites.find(x=>x.slug===ds.edit); if(s) startEdit(s); return; }
  if(ds.del){ state.confirmDel=ds.del; return render(); }
  if("cancel" in ds){ state.confirmDel=null; return render(); }
  if(ds.del2){ await removeSite(ds.del2); state.confirmDel=null; state.confirmSiteDel=false; if(state.view==="dash") return go("home"); return render(); }
  if(ds.stab){ const scope=t.closest("[data-scope]")?.dataset.scope || t.closest(".frame")?.querySelector("[data-scope]")?.dataset.scope;
    if(scope==="preview"){ state.previewTab=ds.stab; refreshPreview(); } else { state.siteTab=ds.stab; render(); } return; }
  if(ds.step!==undefined){ state.step=+ds.step; render(); return window.scrollTo(0,0); }
  if(ds.add){ const tpl={programs:{title:"",desc:"",beneficiaries:""},volunteerRoles:{title:"",hours:"",desc:""},membership:{type:"",fee:"",desc:""},board:{name:"",role:"عضو"},docs:{title:"",kind:"التقرير السنوي",year:"2025",url:"",fileId:""},
      beneficiaryGroups:{label:"",count:""},news:{title:"",date:today(),body:"",imageId:"",images:[],status:"منشور"},pages:{title:"",body:"",status:"منشور"},campaigns:{title:"",desc:"",goal:"",raised:""}}[ds.add];
    if(!Array.isArray(state.draft[ds.add])) state.draft[ds.add]=[];
    state.draft[ds.add].push(clone(tpl)); render(); return; }
  if(ds.rm){ const [k,i]=ds.rm.split("."); state.draft[k].splice(+i,1); render(); refreshPreview(); return; }
  if("logocolors" in ds){ const ok=await applyLogoColors(assetUrl(state.draft.logoId)); toast(ok?"حُدّدت ألوان الهوية من الشعار":"تعذّر استخراج الألوان من الشعار"); render(); return; }
  if(ds.color){ state.draft.color=ds.color; render(); return; }
  if(ds.color2!==undefined&&state.view==="new"){ state.draft.color2=ds.color2; render(); return; }
  if(ds.font!==undefined&&state.view==="new"){ state.draft.font=ds.font; render(); return; }
  if(ds.galrm){ const [gp,gi]=ds.galrm.split("|"); const a=(getP(state.draft,gp)||[]).slice(); a.splice(+gi,1); setP(state.draft,gp,a); render(); return; }
  if(ds.tpl){ state.draft.template=ds.tpl; render(); return; }
  if(ds.plan && state.view==="new"){ state.draft.plan=ds.plan; const P=PLANS[ds.plan]; if(!P.templates.includes(state.draft.template)) state.draft.template="classic"; if(!P.domain) state.draft.customDomain=""; render(); return; }
  if(ds.planStart){ return startPlan(ds.planStart); }
  if(ds.goscroll){ const id=ds.goscroll, sc=()=>{ const el=document.getElementById(id); el&&el.scrollIntoView({behavior:"smooth",block:"start"}); }; if(state.view!=="welcome"){ go("welcome"); setTimeout(sc,60); } else sc(); return; }
  if(ds.scroll){ const el=document.getElementById(ds.scroll); el&&el.scrollIntoView({behavior:"smooth",block:"start"}); return; }
  if(ds.pact!==undefined){ return setReview(ds.pact,{planActive:ds.v==="1",planActivatedAt:ds.v==="1"?new Date().toISOString():""}); }
  if(ds.lead){ return setLead(ds.lead,{status:ds.v}); }
  if(ds.vtab){ state.vtab=ds.vtab; return render(); }
  if(ds.clear){ setP(state.draft,ds.clear,""); render(); return; }
  if(ds.device){ state.device=ds.device; render(); return; }
  if(ds.copy){ try{ await navigator.clipboard.writeText(ds.copy); toast("نُسخ رقم الآيبان"); }catch(_){ toast(ds.copy); } return; }
  if(ds.ver){ return setReview(ds.ver,{verified:ds.v==="1",rejected:false,note:"",at:ds.v==="1"?new Date().toISOString():""}); }
  if(ds.rej){ state.rejectFor=ds.rej; render(); const n=$("#rej-note"); n&&n.focus(); return; }
  if("rejx" in ds){ state.rejectFor=null; return render(); }
  if(ds.rej2){ const note=($("#rej-note")?.value||"").trim(); if(!note){ toast("اكتب ما ينقص"); return; } return setReview(ds.rej2,{verified:false,rejected:true,note}); }
  if(ds.dom!==undefined){ return setReview(ds.dom,{domainStatus:ds.v}); }
  if(t.id==="save") return save();
});
let pt;
document.addEventListener("input",e=>{
  const el=e.target;
  if(el.id==="tm-q"){ clearTimeout(tmT); const q=el.value.trim(); tmT=setTimeout(()=>searchPeople(q),250); return; }
  if(el.id==="f-q"){ state.q=el.value.trim(); const pos=el.selectionStart; render(); const n=$("#f-q"); n.focus(); try{n.setSelectionRange(pos,pos)}catch(_){}; return; }
  if(el.dataset.p && el.type!=="checkbox" && el.type!=="file"){
    let v=el.value;
    if(el.dataset.p==="slug") { v=v.toLowerCase().replace(/[^a-z0-9-]/g,""); if(v!==el.value) el.value=v; }
    if(el.dataset.p==="customDomain") { v=v.toLowerCase().replace(/^https?:\/\//,"").replace(/[^a-z0-9.-]/g,""); if(v!==el.value) el.value=v; }
    if("list" in el.dataset) v=v.split(/[،,]/).map(x=>x.trim()).filter(Boolean);
    setP(state.draft,el.dataset.p,v);
    if(el.dataset.p==="name"){ const h=$(".head-row h1"); if(h) h.textContent=el.value||"موقع جمعية جديد"; }
    if(el.dataset.p==="color"){ document.querySelectorAll(".swatch[data-color]").forEach(b=>b.setAttribute("aria-pressed","false")); const c=el.closest(".swatch"); if(c){ c.style.background=v; c.setAttribute("aria-pressed","true"); } }
    if(el.dataset.p.startsWith("seo.")) updateSeoPreview();
    clearTimeout(pt); pt=setTimeout(refreshPreview,120);
  }
});
document.addEventListener("change",async e=>{
  const el=e.target;
  if(el.id==="lang-sel"){ setLang(el.value); return; }
  if(await platChange(el)) return;
  if(el.id==="f-cat"){ state.cat=el.value; render(); }
  if(["f-aq","f-ap","f-as","f-ar"].includes(el.id)){ state[el.id.slice(2)]=el.value.trim(); render(); }
  if(el.id==="f-role"){ state.demoRole=el.value; state.dtab="over"; render(); }
  if(el.dataset.tmrole) await changeRole(el.dataset.tmrole,el.value);
  if(await ops2Change(el)) return;
  if(await opsChange(el)) return;
  if(el.id==="f-lgm"){ state.lgm=el.value; render(); }
  if(el.id==="f-lgq"){ state.lgq=el.value.trim(); render(); }
  if(el.id==="f-app"){ state.appSite=el.value; render(); }
  if(el.id==="f-kind"){ state.appKind=el.value; render(); }
  if(el.id==="f-dkind"){ state.dashKind=el.value; render(); }
  if(el.id==="f-fy"){ state.fy=el.value; render(); }
  if(el.id==="f-fcat"){ state.fcat=el.value; render(); }
  if(["f-fpj","f-fcp","f-fm","f-ffrom","f-fto"].includes(el.id)){ state[el.id.slice(2)]=el.value; render(); }
  if(el.dataset.erpup) await uploadErp(el);
  if(el.dataset.p && el.tagName==="SELECT"){ setP(state.draft,el.dataset.p,el.value); refreshPreview(); }
  if(el.dataset.p && el.type==="checkbox"){ setP(state.draft,el.dataset.p,el.checked); if(el.dataset.p==="mine"||el.dataset.p==="agree") render(); }
  if(el.dataset.up) await uploadFile(el);
});
