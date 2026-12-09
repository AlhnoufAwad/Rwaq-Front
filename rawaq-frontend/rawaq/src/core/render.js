/* رواق · src/core/render.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- render ---------- */
function updateNav(){
  const cur={legal:"welcome",admsite:"staff",welcome:"welcome",home:"home",site:"home",register:"register",dash:"staff",signin:"staff",login:"staff",verify:"staff",hub:"staff",admorgs:"staff",adminlogin:"staff",admacct:"staff"}[state.view];
  const rg=$("#nav-register"); if(rg) rg.hidden=!!mySite()&&!isDemoish()||state.admin&&!isDemoish();
  ["welcome","home","staff","register"].forEach(k=>{const b=$("#nav-"+k); if(b) b.setAttribute("aria-current", String(cur===k)); });
  const m=mySite(), inside=(m&&!locked())||state.admin;
  $("#nav-staff-l").textContent=inside?"منطقة الموظفين":"دخول الموظفين";
  const pend=state.admin?state.sites.filter(isNew).length+state.sites.filter(x=>planKey(x)!=="free"&&!planActive(x)).length+state.leads.filter(l=>l.status!=="done").length:0;
  const n=(m&&!locked()?unread()+((state.org&&state.org.msgs)?newMsgs():0):0)+pend, bd=$("#dash-badge"); bd.hidden=!n; bd.textContent=n>99?"99+":String(n);
}
function render(){
  updateNav();
  /* نحفظ مكان التمرير داخل معاينة الموقع عشان ما ترجع لأولها مع كل تحديث */
  const pv=document.getElementById("preview"), pvTop=pv?pv.scrollTop:0;
  app.innerHTML = state.view==="legal"?viewLegal(): state.view==="admsite"?viewAdminSite(): state.view==="site"?viewSite(): state.view==="new"?viewEditor(): state.view==="dash"?viewDash(): state.view==="verify"?viewVerify(): state.view==="register"?viewRegister(): state.view==="login"?viewLogin(): state.view==="signin"?viewSignin(): state.view==="clients"?viewClients(): state.view==="hub"?viewHub(): state.view==="adminlogin"?viewAdminLogin(): state.view==="admacct"?viewAdminAcct(): state.view==="admorgs"?viewAdminOrgs(): state.view==="govdir"?viewGovDir(): state.view==="welcome"?viewWelcome(): viewHome();
  addPdfBtns(app);
  if(pvTop){ const p2=document.getElementById("preview"); if(p2) p2.scrollTop=pvTop; }
}
function refresh(){ if(state.view!=="new") render(); else updateNav(); }
function refreshPreview(){ const p=$("#preview"); if(p) p.innerHTML=renderSite(state.draft,state.previewTab,{preview:true}); }
/* ---------- path helpers ---------- */
function getP(o,p){ return p.split(".").reduce((a,k)=>a==null?a:a[k],o); }
function setP(o,p,v){ const ks=p.split("."); let a=o; ks.slice(0,-1).forEach(k=>{ if(a[k]==null) a[k]={}; a=a[k]; }); a[ks.at(-1)]=v; }
