/* رواق · src/core/boot.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- boot ---------- */
function offline(){ state.mode="offline"; state.sites=clone(SAMPLES); state.canEdit=false; state.admin=true; state.canWrite=true; state.uid="demo-owner";
  state.reviews={"demo-owner":{verified:true,at:"2026-09-05",domainStatus:"pending"},"p-ruwaa-health":{verified:false}};
  state.inbox=[{siteId:"birr-madinah",kind:"volunteer",choice:"توزيع السلال الغذائية",name:"مثال: محمد أحمد",phone:"0500000000",email:"",at:"2026-10-20T09:00:00Z"},
    {siteId:"birr-madinah",kind:"contact",choice:"طلب شراكة",name:"مثال: شركة نماء",phone:"0511111111",email:"csr@example.com",message:"نرغب في رعاية حملة سلة الخير الشتوية لهذا العام.",at:"2026-10-22T11:30:00Z"}];
  state.mail=clone(state.inbox).reverse();
  state.erp=erpSample(); state.erpLoaded=true;
  { const bs=state.sites.find(x=>x._id==="demo-owner"); if(bs){ bs.team=demoTeam(); demoOrg(bs); previewLoad(bs); } }
  state.leads=[{_id:"demo-lead",name:"مثال: م. عبدالله",org:"مؤسسة الخير الأهلية",phone:"0533333333",email:"it@example.org",branches:"6",message:"نحتاج مواقع لستة فروع مع لوحة موحدة.",at:"2026-10-23T08:00:00Z",status:"new"}];
  if(!INITIAL_HASH && state.view==="welcome"){ state.view="home"; try{history.replaceState(null,"","#home")}catch(_){} }
  if(state.view!=="new") render(); else updateNav(); }
async function boot(){
  fromHash();
  if(!window.claude||!window.claude.use){ return offline(); }
  try{
    const [d,u,a]=await Promise.all([window.claude.use("db"),window.claude.use("user"),window.claude.use("assets")]);
    if(!d) return offline();
    db=d; user=u; assets=a; state.mode="db";
    if(u){ try{ state.uid=await u.id(); }catch(_){}
      try{ const ce=await u.canEdit(); state.admin=ce!==false; }catch(_){ state.admin=false; } state.canEdit=false;
      try{ const w=await u.can("data.write"); state.canWrite=w!==false; }catch(_){ state.canWrite=true; } }
    else { state.canEdit=false; state.admin=false; state.canWrite=false; }
    db.collection("sites").onSnapshot(snap=>{ state.rawSites=snap.docs.map(x=>Object.assign({},x.data(),{_id:x.id})).sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||"")); computeSites(); startOwner(); syncTeamKeys(); refresh(); },
      ()=>{ toast("انقطع الاتصال بقاعدة البيانات"); });
    db.collection("pub").onSnapshot(snap=>{ state.pubs=snap.docs.map(x=>Object.assign({_id:x.id},x.data())); computeSites(); startOwner(); syncTeamKeys(); refresh(); },()=>{});
    publishMyKey();
    db.collection("platform").onSnapshot(snap=>{ const d=snap.docs.find(x=>x.id==="site"); if(d) state.plat=Object.assign(platDefaults(),clone(d.data())); refresh(); },()=>{});
    db.collection("review").onSnapshot(snap=>{ const m={}; snap.docs.forEach(x=>m[x.id]=x.data()); state.reviews=m; refresh(); },()=>{});
    if(state.admin) db.collection("leads").onSnapshot(snap=>{ state.leads=snap.docs.map(x=>Object.assign({},x.data(),{_id:x.id})).sort((a,b)=>(b.at||"").localeCompare(a.at||"")); refresh(); },()=>{});
    if(state.admin && !INITIAL_HASH && state.view==="welcome") go("home");
    refresh();
  }catch(e){ offline(); }
}
const INITIAL_HASH=(location.hash||"").slice(1);
loadPlatLocal(); applyLang(); trObs.observe(document.body,{childList:true,subtree:true,characterData:true}); render(); trDom(document.querySelector(".topbar")); boot();
