/* رواق · src/core/router.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- routing ---------- */
function endDemo(){ if(!state.demo) return; state.demo=false; state.demoSite=null; state.erp=erpBlank(); if(state.mailBak){ state.mail=state.mailBak; state.mailBak=null; } state.demoRole=""; state.org=orgDefaults(); state.chan=[]; state.chat=[]; state.versions=[]; if(state.mode==="db"&&mySite()){ orgFor=""; startOrg(); } }
function go(view, slug){
  if(view==="staff") view="hub";
  if(view==="adminarea") view=adminOk()?"admorgs":"adminlogin";
  if(view==="myorg"){ const m=mySite(); view=m&&(myRole()==="pm"||!locked())&&(isDemoish()||state.erpLoaded||myRole()==="pm")?"dash":"signin"; }
  if(["signin","adminlogin","login"].includes(view)&&state.view!==view) state.lgBy="username";
  if(view!=="dash") endDemo();
  if(view==="new" && !state.canEdit){ const m=mySite(); if(m) return can("content")?startEdit(m):go("dash"); }
  state.view=view; state.slug=slug||null; state.errors={}; state.confirmDel=null; state.rejectFor=null;
  if(view==="new"){ state.draft=blank(); state.draft.plan=state.pickPlan||"free"; state.draft.mine=!state.canEdit; state.editingSlug=null; state.editingId=null; state.step=0; state.previewTab="home"; }
  if(view==="site"){ state.siteTab="home"; }
  if(view==="dash"){ state.dashSeen=state.lastSeen; markSeen(); logAccess(); }
  try{ const h = view==="site" ? "s-"+slug : view==="login" ? "l-"+slug : view==="legal"&&slug ? "legal-"+slug : view; if(location.hash.slice(1)!==h) history.replaceState(null,"","#"+h); }catch(e){}
  render(); window.scrollTo(0,0);
}
function startEdit(s){
  state.view="new"; state.draft=Object.assign(blank(),clone(s)); state.draft.mine=isMine(s);
  state.editingSlug=s.slug; state.editingId=s._id; state.step=0; state.errors={}; state.previewTab="home";
  try{history.replaceState(null,"","#new")}catch(_){}
  render(); window.scrollTo(0,0);
}
function fromHash(){
  const h=(location.hash||"").slice(1);
  if(h.startsWith("s-")) return go("site",h.slice(2));
  if(h.startsWith("l-")) return go("login",h.slice(2));
  if(h==="legal") return go("legal");
  if(h.startsWith("legal-")) return go("legal",h.slice(6));
  if(h==="admsite") return go("admsite");
  if(h==="clients") return go("clients");
  if(h==="hub") return go("hub");
  if(h==="register") return go("register");
  if(h==="admorgs") return go("admorgs");
  if(h==="adminlogin"||h==="admacct") return go(h);
  if(h==="signin") return go("signin");
  if(h==="apps") return go("home");
  if(h==="dash") return go("dash");
  if(h==="verify") return go("verify");
  if(h==="welcome"||!h) return go("welcome");
  if(h==="new") return go("new");
  go("home");
}
async function markSeen(){
  const latest=state.mail.reduce((m,x)=>(x.at||"")>m?x.at:m,"");
  if(!latest||latest<=state.lastSeen) return;
  state.lastSeen=latest; updateNav();
  if(state.mode==="db"&&state.uid){ try{ await db.doc(`data/users/${state.uid}/prefs`).set({lastSeen:latest}); }catch(_){} }
}
