/* رواق · src/core/auth.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- association login: fixed username, changeable password, email and phone ---------- */
async function pwHash(pass,salt){ const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pass),"PBKDF2",false,["deriveBits"]);
  return b64(await crypto.subtle.deriveBits({name:"PBKDF2",salt:unb64(salt),iterations:150000,hash:"SHA-256"},k,256)); }
const pwOk=p=>p.length>=8&&/[A-Za-z؀-ۿ]/.test(p)&&/\d/.test(p);


/* ---------- personal staff logins: each member has a fixed username, an email, a phone and a password ---------- */
function unlockKey(id){ return "rwaq-unlock-"+id; }
const sessKey=s=>s._id+"|"+actorId();
function isUnlocked(id){ if((state.unlocked||{})[id]) return true; try{ const v=sessionStorage.getItem(unlockKey(id)); return !!v&&Number(v)>Date.now(); }catch(_){ return false; } }
function setUnlocked(id,on){ state.unlocked=state.unlocked||{}; state.unlocked[id]=on; if(isDemoish()) return; try{ on?sessionStorage.setItem(unlockKey(id),String(Date.now()+12*3600e3)):sessionStorage.removeItem(unlockKey(id)); }catch(_){} }
function credsOf(id){ return (state.org.creds||{})[id]||null; }
const myCreds=()=>credsOf(actorId());
const low=x=>String(x||"").trim().toLowerCase();
const assocKey=s=>s._id+"|assoc";
function needAssoc(s){ return !isUnlocked(assocKey(s)); }
const assocUser=s=>low((state.org.auth&&state.org.auth.username)||s.slug||"");
function locked(){ const s=mySite(); if(!s||myRole()==="pm") return false; if(needAssoc(s)) return true; const c=myCreds(); return !!(c&&c.hash)&&!isUnlocked(sessKey(s)); }
function credTaken(id,val){ const v=low(val); if(!v) return false; return Object.entries(state.org.creds||{}).some(([k,c])=>k!==id&&[c.username,c.email,c.phone].map(low).includes(v)); }
async function doAssocLogin(f){ const s=mySite(); if(!s){ toast("حسابك غير مضاف لجمعية"); return; } if(state.loginWait&&state.loginWait>Date.now()) return;
  const a=state.org.auth||{}, u=low($("#ag-u")?.value), ok=u&&u===assocUser(s)&&(!a.hash||(await pwHash($("#ag-p")?.value||"",a.salt))===a.hash);
  if(!ok){ state.loginFails=(state.loginFails||0)+1; if(state.loginFails>=5){ state.loginWait=Date.now()+60000; state.loginFails=0; setTimeout(()=>render(),60500); } toast("يوزر الجمعية أو كلمة مرورها غير صحيحة، أو حسابك غير مضاف لها"); render(); return; }
  state.loginFails=0; setUnlocked(assocKey(s),true); state.lgBy="username"; toast(a.hash?`أهلاً بك في ${s.name}، ادخل الآن ببياناتك`:"دخلت بيوزر الجمعية، ويُنصح أن يفعّل المالك كلمة مرورها من «الموظفون»");
  if(!(myCreds()||{}).hash){ go("dash"); return; } render(); $("#lg-u")?.focus(); }
async function doLogin(f){ const s=mySite(); if(!s||s._id!==f.dataset.org){ toast("حسابك غير مضاف لهذه الجمعية"); return; }
  if(state.loginWait&&state.loginWait>Date.now()){ toast("انتظر دقيقة ثم حاول"); return; }
  let c=myCreds()||{}; const id=low($("#lg-u")?.value), pw=$("#lg-p")?.value||"";
  const by=state.lgBy||"username";
  if(isDemoish()){ const hit=Object.entries(state.org.creds||{}).find(([,x])=>x[by]&&low(x[by])===id); if(hit){ const role=hit[0]==="demo-owner"?"owner":((s.team||[]).find(m=>m.id===hit[0])||{}).role; if(role&&(await pwHash(pw,hit[1].salt))===hit[1].hash){ state.demoRole=role; c=hit[1]; } } }
  const mine=!!c[by]&&low(c[by])===id;
  const ok=mine&&c.salt&&(await pwHash(pw,c.salt))===c.hash;
  if(!ok){ state.loginFails=(state.loginFails||0)+1; if(state.loginFails>=5){ state.loginWait=Date.now()+60000; state.loginFails=0; setTimeout(()=>render(),60500); }
    toast(!mine&&credTaken(actorId(),id)?"هذه بيانات موظف آخر؛ كل موظف يدخل ببياناته":!c[by]?"لم يُسجَّل لك "+LOGIN_BY.find(x=>x[0]===by)[1]+"، اختر طريقة دخول أخرى":"بيانات الدخول غير صحيحة"); render(); return; }
  state.loginFails=0; setUnlocked(sessKey(s),true); quietLog("تسجيل دخول إلى بوابة الموظفين");
  if(c.must){ state.dtab="staff"; toast("ادخلت بكلمة مرور مؤقتة؛ غيّرها الآن من «حسابي»"); } else toast("أهلاً بك");
  state.view="signin"; go(state.afterLogin||"dash"); state.afterLogin=null; }
