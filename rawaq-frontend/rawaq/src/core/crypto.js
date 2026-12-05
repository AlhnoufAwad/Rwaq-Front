/* رواق · src/core/crypto.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- encryption: requests are readable only by the association that owns the site ---------- */
const b64 = buf => { const a=new Uint8Array(buf); let s=""; for(let i=0;i<a.length;i+=0x8000) s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
const RSA = {name:"RSA-OAEP",hash:"SHA-256"};
async function encryptFor(pubJwk,obj){
  const pub=await crypto.subtle.importKey("jwk",pubJwk,RSA,false,["encrypt"]);
  const aes=await crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt"]);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const c=await crypto.subtle.encrypt({name:"AES-GCM",iv},aes,new TextEncoder().encode(JSON.stringify(obj)));
  const k=await crypto.subtle.encrypt({name:"RSA-OAEP"},pub,await crypto.subtle.exportKey("raw",aes));
  return {k:b64(k),iv:b64(iv),c:b64(c)};
}
async function decryptWith(priv,enc){
  const raw=await crypto.subtle.decrypt({name:"RSA-OAEP"},priv,unb64(enc.k));
  const aes=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["decrypt"]);
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(enc.iv)},aes,unb64(enc.c));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function loadPriv(){
  if(privKey||state.mode!=="db"||!state.uid||!window.crypto?.subtle) return privKey;
  try{ const snap=await db.doc(`data/users/${state.uid}/keys`).get();
    if(snap.exists && snap.data().priv) privKey=await crypto.subtle.importKey("jwk",clone(snap.data().priv),RSA,false,["decrypt"]); }catch(_){}
  return privKey;
}
async function ensureKeys(){
  if(state.mode!=="db"||!state.uid||!window.crypto?.subtle) return null;
  const ref=db.doc(`data/users/${state.uid}/keys`); const snap=await ref.get();
  if(snap.exists && snap.data().pub && snap.data().priv){ await loadPriv(); return clone(snap.data().pub); }
  const kp=await crypto.subtle.generateKey({name:"RSA-OAEP",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["encrypt","decrypt"]);
  const pub=await crypto.subtle.exportKey("jwk",kp.publicKey), priv=await crypto.subtle.exportKey("jwk",kp.privateKey);
  await ref.set({pub,priv,createdAt:new Date().toISOString()});
  privKey=kp.privateKey; return pub;
}
