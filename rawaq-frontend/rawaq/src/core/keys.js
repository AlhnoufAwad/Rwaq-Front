/* رواق · src/core/keys.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- keys ---------- */
let orgKey=null, orgKid="", teamBusy=false;
const pubCache=new Map();
async function wrapFor(pubJwk, raw){ const pub=await crypto.subtle.importKey("jwk",pubJwk,RSA,false,["encrypt"]); return b64(await crypto.subtle.encrypt({name:"RSA-OAEP"},pub,raw)); }
async function getPub(id){ if(pubCache.has(id)) return pubCache.get(id); try{ const sn=await db.doc("pubkeys/"+id).get(); const v=sn.exists?(sn.data().pub||null):null; if(v) pubCache.set(id,v); return v; }catch(_){ return null; } }
async function publishMyKey(){ if(state.mode!=="db"||!state.uid||!state.canWrite||!window.crypto?.subtle) return;
  try{ const pub=await ensureKeys(); if(!pub) return; const r=db.doc("pubkeys/"+state.uid); const sn=await r.get(); if(!sn.exists) await r.set({pub,at:nowIso()}); pubCache.set(state.uid,pub); }catch(_){} }
async function loadOrgKey(s){
  if(isDemoish()||!s) return null;
  const me=(s.team||[]).find(x=>x.id===state.uid);
  if(!me||!me.k){ orgKey=null; orgKid=""; return null; }
  if(orgKey&&orgKid===me.kid) return orgKey;
  await loadPriv(); if(!privKey) return null;
  try{ const raw=await crypto.subtle.decrypt({name:"RSA-OAEP"},privKey,unb64(me.k)); orgKey=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},true,["encrypt","decrypt"]); orgKid=me.kid; }
  catch(_){ orgKey=null; orgKid=""; }
  return orgKey;
}
async function zip(str){ if(!window.CompressionStream) return null; const st=new Blob([str]).stream().pipeThrough(new CompressionStream("deflate-raw")); return new Uint8Array(await new Response(st).arrayBuffer()); }
async function unzip(buf){ const st=new Blob([buf]).stream().pipeThrough(new DecompressionStream("deflate-raw")); return await new Response(st).text(); }
async function encWith(key,kid,obj){ const iv=crypto.getRandomValues(new Uint8Array(12)), js=JSON.stringify(obj); let z=null; try{ z=await zip(js); }catch(_){}
  const c=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,z||new TextEncoder().encode(js)); return {kid,iv:b64(iv),c:b64(c),z:z?1:0}; }
async function decWith(key,enc){ try{ const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(enc.iv)},key,unb64(enc.c)); return JSON.parse(enc.z?await unzip(pt):new TextDecoder().decode(pt)); }catch(_){ return null; } }
const encOrg=obj=>encWith(orgKey,orgKid,obj);
async function decOrg(enc){ if(!orgKey||!enc||enc.kid!==orgKid) return null; return decWith(orgKey,enc); }
async function newOrgKeyFor(team){
  const key=await crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt","decrypt"]), raw=await crypto.subtle.exportKey("raw",key), kid=rid();
  const out=[]; for(const m of team){ if(m.role==="pm"||m.disabled){ out.push(Object.assign({},m,{k:"",kid:""})); continue; } const pub=m.id===state.uid?await ensureKeys():await getPub(m.id); out.push(Object.assign({},m,pub?{k:await wrapFor(pub,raw),kid}:{k:"",kid:""})); }
  return {key,kid,team:out};
}
async function saveTeam(s, team, extra={}){
  const r=roleFor(s);
  if(isDemoish()){ const t=state.demo?state.demoSite:state.sites.find(x=>x._id===s._id); if(t){ t.team=team; t.teamAt=nowIso(); } return true; }
  if(r==="owner") return saveSite(s,d=>{ d.team=team; d.teamAt=nowIso(); Object.assign(d,extra); });
  if(SUB_OF[r]) return writePub(Object.assign({team:team.filter(m=>SUB_OF[r].includes(m.role)),teamAt:nowIso()},extra.rotate?{rotateAt:nowIso()}:{}));
  return false;
}
/* owner bootstraps the association key; owners/managers wrap it for members who have opened the platform */
async function syncTeamKeys(){
  const s=mySite(); if(isDemoish()||!s||teamBusy||!window.crypto?.subtle) return;
  const r=roleIn(s); if(!r||!(PERM[r]||{}).team) return;
  teamBusy=true;
  try{
    const mine=(s.team||[]).find(m=>m.id===state.uid);
    const rotateReq=r==="owner"&&state.pubs.some(p=>p.org===s._id&&(p.rotateAt||"")>(s.keyAt||""));
    if(r==="owner"&&(!mine||!mine.k||rotateReq)){
      const base=[{id:state.uid,role:"owner",at:(mine&&mine.at)||nowIso()},...(s.team||[]).filter(m=>m.id!==state.uid)];
      const n=await newOrgKeyFor(base);
      if(await saveSite(s,d=>{ d.team=n.team; d.teamAt=nowIso(); d.keyAt=nowIso(); })){ orgKey=n.key; orgKid=n.kid; if(state.erpLoaded) await saveOrg(rotateReq?"تدوير مفتاح التشفير بعد تغيير الفريق":"تفعيل التشفير المشترك لفريق الجمعية"); else migrateOrg(); }
      return;
    }
    const key=await loadOrgKey(s); if(!key) return;
    const raw=await crypto.subtle.exportKey("raw",key), team=clone(s.team||[]); let changed=false;
    for(const m of team){ if(m.role==="pm"||m.disabled||(m.k&&m.kid===orgKid)||!canManage(r,m)) continue; const pub=await getPub(m.id); if(!pub) continue; m.k=await wrapFor(pub,raw); m.kid=orgKid; changed=true; }
    let needOrg=false;
    if(state.erpLoaded) for(const m of team){ if(m.role!=="pm"||!canManage(r,m)) continue; let ck=state.org.ckeys[m.id];
      if(m.ck&&ck&&m.ckid===ck.kid) continue; if(!ck){ ck=await newChanKey(); state.org.ckeys[m.id]=ck; needOrg=true; }
      const pub=await getPub(m.id); if(!pub) continue; m.ck=await wrapFor(pub,unb64(ck.raw)); m.ckid=ck.kid; changed=true; }
    if(needOrg) await saveOrg("إنشاء قناة تواصل مشفّرة لمدير مشروع");
    if(changed) await saveTeam(s,team);
  }catch(_){} finally{ teamBusy=false; }
}
