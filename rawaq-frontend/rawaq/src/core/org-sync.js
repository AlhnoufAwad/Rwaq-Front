/* رواق · src/core/org-sync.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- shared internal system: each member writes their own encrypted copy; everyone reads the newest ---------- */
let orgUnsub=null, verUnsub=null, orgFor="";
const ORG_KEYS=["proposals","log","reqs","msgs","acct","plans","pfiles","pmap","ckeys","tasks","events","sdocs","gov","auth","creds","hr"];
function orgDefaults(){ return {proposals:[],log:[],reqs:[],msgs:[],acct:{journal:[],receipts:[],payments:[],custody:[]},plans:{},pfiles:{},pmap:{},ckeys:{},tasks:[],events:[],sdocs:[],gov:{policies:{}},auth:{},creds:{},hr:{}}; }
function orgBlob(){ const b={erp:state.erp}; ORG_KEYS.forEach(k=>b[k]=state.org[k]); return b; }
function applyBlob(v){ const e=erpBlank(); Object.keys(e).forEach(k=>{ e[k]=Object.assign(e[k],(v.erp||{})[k]||{}); }); state.erp=e;
  const d=orgDefaults(); ORG_KEYS.forEach(k=>{ if(v[k]===undefined) return; d[k]=(d[k]&&!Array.isArray(d[k])&&typeof d[k]==="object")?Object.assign(d[k],v[k]):v[k]; }); state.org=d; }
/* three-way merge so that teammates saving at the same moment do not overwrite each other */
const mkey=x=>x&&typeof x==="object"?(x.id||((x.at||"")+"|"+(x.by||"")+"|"+(x.a||""))):JSON.stringify(x);
function merge3(b,l,r){ const J=JSON.stringify;
  if(r===undefined||J(r)===J(b)) return l; if(J(l)===J(b)) return r;
  if(Array.isArray(l)&&Array.isArray(r)&&l.concat(r).every(x=>x&&typeof x==="object")){
    const B=new Map((Array.isArray(b)?b:[]).map(x=>[mkey(x),x])), L=new Map(l.map(x=>[mkey(x),x])), seen=new Set(), out=[];
    for(const x of r){ const k=mkey(x); seen.add(k); if(L.has(k)) out.push(merge3(B.get(k),L.get(k),x)); else if(!B.has(k)) out.push(x); }
    const news=l.filter(x=>{ const k=mkey(x); return !seen.has(k)&&!B.has(k); });
    return news.length&&news.includes(l[0])?news.concat(out):out.concat(news); }
  if(l&&r&&typeof l==="object"&&typeof r==="object"&&!Array.isArray(l)&&!Array.isArray(r)){ const o={}, bo=b&&typeof b==="object"?b:{};
    new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{ if(!(k in l)&&k in bo) return; if(!(k in r)&&k in bo&&J(l[k])===J(bo[k])) return; o[k]=merge3(bo[k],l[k],r[k]); }); return o; }
  return l; }
function fitBlob(){ let b=orgBlob(), j=JSON.stringify(b);
  if(j.length>900000){ state.org.proposals.forEach((p,i)=>{ if(i>0&&p.status!=="review") delete p.site; }); b=orgBlob(); j=JSON.stringify(b); }
  for(const n of [300,150,60]){ if(j.length<=900000) break; state.org.log.length=Math.min(state.org.log.length,n); b=orgBlob(); j=JSON.stringify(b); }
  return b; }
function topOrgDoc(snap,s){ const team=s.team||[], okRole=id=>{ const r=id===s._id?"owner":(team.find(m=>m.id===id)||{}).role; return !!r&&r!=="viewer"&&r!=="pm"; };
  return snap.docs.map(x=>Object.assign({_id:x.id},x.data())).filter(d=>okRole(d._id)&&d.enc&&d.enc.kid===orgKid).sort((a,b)=>(b.at||"").localeCompare(a.at||""))[0]||null; }
async function saveOrg(label){
  if(label){ state.org.log.unshift({id:rid(),at:nowIso(),by:actorId(),role:myRole()||"",a:label}); if(state.org.log.length>500) state.org.log.length=500; }
  if(API.enabled) return OrgApi.save(label);
  if(isDemoish()){ previewSave(); return true; }
  const s=mySite(); if(!s) return false;
  if(!state.erpLoaded){ toast("انتظر حتى يكتمل تحميل بيانات الجمعية"); return false; }
  if(!(await loadOrgKey(s))){ toast("صلاحيتك بانتظار التفعيل من مالك الجمعية أو مديرها"); return false; }
  try{
    try{ const top=topOrgDoc(await db.collection("orgdata").where("org","==",s._id).get(),s);
      if(top&&(top.at||"")>state.orgAt){ const rv=await decOrg(top.enc); if(rv) applyBlob(merge3(state.orgBase||{},orgBlob(),rv)); } }catch(_){}
    const at=nowIso(); state.orgAt=at; const blob=fitBlob(), enc=await encOrg(blob);
    if(enc.c.length>240000) toast("بيانات الجمعية قاربت الحد الأقصى للتخزين؛ صدّر السجلات القديمة ثم احذفها");
    await db.doc("orgdata/"+state.uid).set({org:s._id,at,enc}); state.orgBase=clone(blob); apiOk(); return true; }
  catch(e){ apiFail(); toast(e.code==="quota_exceeded"?"امتلأت سعة التخزين":"تعذّر الحفظ، حاول مرة أخرى"); return false; }
}
function startOrg(){
  const s=mySite(); if(isDemoish()||!s||orgFor===s._id) return;
  if(roleIn(s)==="pm") return;
  orgFor=s._id; orgUnsub&&orgUnsub(); verUnsub&&verUnsub(); state.orgAt=""; state.erpLoaded=false; state.org=orgDefaults(); state.versions=[];
  orgUnsub=db.collection("orgdata").where("org","==",s._id).onSnapshot(onOrgSnap,()=>{});
  verUnsub=db.collection("orgver").where("org","==",s._id).onSnapshot(onVerSnap,()=>{});
}
async function onOrgSnap(snap){
  const s=mySite(); if(!s) return; await loadOrgKey(s);
  state.orgDocs=snap.docs.length;
  const top=topOrgDoc(snap,s);
  if(!top){ if(roleIn(s)==="owner") return migrateOrg(); state.erpLoaded=!!orgKey; return softRefresh(); }
  if(state.erpLoaded&&(top.at||"")<=state.orgAt) return;
  const v=await decOrg(top.enc); if(!v) return;
  applyBlob(v); state.orgBase=clone(orgBlob()); state.orgAt=top.at; state.erpLoaded=true;
  if(state.view==="dash") logAccess();
  if(chanLast) processChan(); syncTeamKeys();
  softRefresh();
}
let migrating=false;
async function migrateOrg(){
  const s=mySite(); if(migrating||!s||roleIn(s)!=="owner"||state.orgDocs) return; migrating=true;
  try{ state.erp=erpBlank(); state.org=orgDefaults(); state.orgBase={};
    for(const k of ["fin","people","proj","meet","cfg"]){ try{ const sn=await db.doc(`data/users/${state.uid}/${k}`).get(); if(sn.exists) state.erp[k]=Object.assign(erpBlank()[k],clone(sn.data())); }catch(_){} }
    state.erpLoaded=true; softRefresh();
    if(await loadOrgKey(s)) await saveOrg("تفعيل النظام الداخلي المشترك لفريق الجمعية");
  } finally{ migrating=false; }
}
function logAccess(){ if(state.loggedAccess||isDemoish()||!orgKey||!state.erpLoaded) return; state.loggedAccess=true; saveOrg("دخول إلى النظام الداخلي"); }
/* ---------- versions ---------- */
async function onVerSnap(snap){
  const s=mySite(); if(!s) return; await loadOrgKey(s);
  const all=[]; for(const x of snap.docs){ const d=x.data(); if(!d.enc||d.enc.kid!==orgKid) continue; const v=await decOrg(d.enc); if(v&&Array.isArray(v.list)) v.list.forEach(it=>all.push(Object.assign({},it,{by:it.by||x.id}))); }
  state.versions=all.sort((a,b)=>(b.at||"").localeCompare(a.at||"")); softRefresh();
}
async function addVersion(siteObj,label){
  const it={id:rid(),at:nowIso(),by:actorId(),label,site:sanitize(siteObj)};
  if(isDemoish()){ state.versions.unshift(it); state.versions.length=Math.min(state.versions.length,15); return; }
  const s=mySite(); if(!s||!(await loadOrgKey(s))) return;
  let list=[it,...state.versions.filter(v=>v.by===state.uid)].slice(0,6);
  while(list.length>1&&JSON.stringify(list).length>170000) list.pop();
  try{ await db.doc("orgver/"+state.uid).set({org:s._id,at:it.at,enc:await encOrg({list})}); apiOk(); }catch(_){ apiFail(); }
}
/* ---------- proposals (review stage) ---------- */
async function publishContent(base, content, label){
  const r=roleFor(base);
  const merged=Object.assign(clone(base),sanitize(content));
  let ok;
  if(isDemoish()){ ok=await saveSite(base,d=>Object.assign(d,sanitize(content))); }
  else if(r==="owner") ok=await saveSite(base,d=>Object.assign(d,sanitize(content)));
  else if(r==="manager") ok=await writePub({site:sanitize(merged),at:nowIso()});
  else { toast("النشر من صلاحية المالك أو المدير"); return false; }
  if(ok) await addVersion(merged,label);
  return ok;
}
async function decideProposal(id, approve, note){
  const p=state.org.proposals.find(x=>x.id===id), s=mySite(); if(!p||!s) return;
  if(approve){ if(!p.site){ toast("انتهت صلاحية هذا الاقتراح، اطلب إرساله من جديد"); return; }
    if(!(await publishContent(s,p.site,`اعتماد تعديلات ${nameOf(p.by)}`))) return; }
  Object.assign(p,{status:approve?"approved":"returned",note:note||"",decidedBy:state.uid,decidedAt:nowIso()});
  if(approve) delete p.site;
  state.propView=null; state.returnFor=null;
  await saveOrg(approve?`اعتمد ونشر تعديلات ${nameOf(p.by)} (${(p.sections||[]).join("، ")||"المحتوى"})`:`أعاد تعديلات ${nameOf(p.by)} للمحرر`);
  toast(approve?"نُشرت التعديلات على الموقع":"أُعيدت التعديلات للمحرر"); render();
}
