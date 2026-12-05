/* رواق · src/core/mailbox.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- owner's encrypted mailbox ---------- */
const mailCache=new Map();
async function onMail(snap){
  await loadPriv();
  const out=[];
  for(const doc of snap.docs){ const items=(doc.data()||{}).items||[];
    for(const it of items){ if(!it||!it.enc||!can("inbox")) continue; { const org=(mySite()||{})._id; if(it.siteDoc!==org) continue; if(it.to?it.to!==state.uid:org!==state.uid) continue; }
      const key=doc.id+"|"+it.at+"|"+String(it.enc.k).slice(0,24);
      if(mailCache.has(key)){ out.push(mailCache.get(key)); continue; }
      let v=null; if(privKey){ try{ v=await decryptWith(privKey,it.enc); }catch(_){} }
      const row = v ? Object.assign({},v,{kind:v.kind||it.kind,at:v.at||it.at}) : {failed:true,kind:it.kind,at:it.at};
      if(privKey) mailCache.set(key,row);
      out.push(row); } }
  state.mail=out.sort((a,b)=>(b.at||"").localeCompare(a.at||""));
  if(state.view==="dash") markSeenSoon();
  refresh();
}
let seenT; function markSeenSoon(){ clearTimeout(seenT); seenT=setTimeout(markSeen,1500); }
function startOwner(){
  if(state.mode!=="db"||ownerStarted||!state.uid||!mySite()) return;
  ownerStarted=true;
  db.doc(`data/users/${state.uid}/prefs`).get().then(s=>{ if(s.exists){ state.lastSeen=s.data().lastSeen||""; refresh(); } }).catch(()=>{});
  db.collection("mail").onSnapshot(onMail,()=>{});
  startOrg(); startChan(); startChat(); syncTeamKeys();
}
