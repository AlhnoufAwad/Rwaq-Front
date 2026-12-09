/* رواق · src/erp/chat.js — المالك: الشخص الثاني */
/* ---------- chat between members (each writes their own encrypted record) ---------- */
let chatUnsub=null, chatFor="";
state.chat=[]; state.chatMine=[];
const roomOf=(a,b)=>"dm:"+[a,b].sort().join("|");
function chatRead(){ try{ return JSON.parse(localStorage.getItem("rwaq-chat-"+((mySite()||{})._id||""))||"{}"); }catch(_){ return {}; } }
function setChatRead(room){ const r=chatRead(); r[room]=nowIso(); try{ localStorage.setItem("rwaq-chat-"+((mySite()||{})._id||""),JSON.stringify(r)); }catch(_){} state.chatReadMem=r; }
function roomVisible(room){ return room==="general"||room.split(/[:|]/).includes(meId()); }
function unreadChat(room){ const r=Object.assign({},chatRead(),state.chatReadMem||{}); return state.chat.filter(m=>m.room===room&&m.by!==meId()&&(m.at||"")>(r[room]||"")).length; }
function unreadChatAll(){ const rooms=[...new Set(state.chat.map(m=>m.room))].filter(roomVisible); return rooms.reduce((a,r)=>a+unreadChat(r),0); }
function startChat(){ const s=mySite(); if(isDemoish()||!s||chatFor===s._id) return; const r=roleIn(s); if(!STAFF.includes(r)) return;
  chatFor=s._id; chatUnsub&&chatUnsub();
  chatUnsub=db.collection("orgchat").where("org","==",s._id).onSnapshot(async sn=>{ await loadOrgKey(s); const out=[];
    for(const x of sn.docs){ const d=x.data(); if(!d.enc||d.enc.kid!==orgKid) continue; const v=await decOrg(d.enc); if(v&&v.msgs){ v.msgs.forEach(m=>out.push(m)); if(x.id===state.uid) state.chatMine=v.msgs; } }
    state.chat=out.filter(m=>roomVisible(m.room)).sort((a,b)=>(a.at||"").localeCompare(b.at||"")); afterChat(); },()=>{}); }
function afterChat(){ if(state.view==="dash"&&state.dtab==="chat"){ paintChat(); } else softRefresh(); }
async function sendChat(text,file){ const s=mySite(); const m={id:rid(),room:state.chatRoom||"general",by:meId(),at:nowIso(),text,file:file||null};
  state.chat.push(m); setChatRead(m.room);
  if(API.enabled){ try{ await OrgApi.sendChat(m); return true; }catch(e){ state.chat=state.chat.filter(x=>x.id!==m.id); toast(e&&e.message||"تعذّر الإرسال"); return false; } }
  if(!isDemoish()){ if(!(await loadOrgKey(s))){ toast("صلاحيتك بانتظار التفعيل"); return false; }
    state.chatMine=(state.chatMine||[]).concat([m]).slice(-300);
    try{ await db.doc("orgchat/"+state.uid).set({org:s._id,at:m.at,enc:await encOrg({msgs:state.chatMine})}); apiOk(); }catch(_){ apiFail(); toast("تعذّر الإرسال"); return false; } }
  return true; }
function chatRooms(s){ const me=meId(); return [["general","المحادثة العامة",""]].concat(staffMembers(s).filter(m=>m.id!==me).map(m=>[roomOf(me,m.id),nameOf(m.id),ROLE_LABEL[m.role]])); }
function chatPaneHtml(s){ const room=state.chatRoom||"general", L=state.chat.filter(m=>m.room===room).slice(-150);
  return L.length?L.map(m=>`<div class="bub ${m.by===meId()?"me":""}"><span class="who">${esc(nameOf(m.by))} · <span class="num">${esc(fmtAt(m.at).slice(5))}</span></span>${m.text?`<p>${esc(m.text)}</p>`:""}${m.file?fileLink(m.file,"📎 "+(m.file.name||"مرفق")):""}</div>`).join(""):`<p class="muted" style="text-align:center;margin:auto">ابدأ المحادثة.</p>`; }
function roomsHtml(s){ const cur=state.chatRoom||"general"; return chatRooms(s).map(([id,l,sub])=>{ const n=unreadChat(id); return `<button type="button" class="room ${id===cur?"on":""}" data-room="${esc(id)}"><span><b>${esc(l)}</b>${sub?`<small>${esc(sub)}</small>`:""}</span>${n?`<span class="badge">${n}</span>`:""}</button>`; }).join(""); }
function paintChat(){ const s=mySite(); if(!s) return; const p=$("#chat-msgs"), r=$("#chat-rooms"); if(p){ p.innerHTML=chatPaneHtml(s); p.scrollTop=p.scrollHeight; setChatRead(state.chatRoom||"general"); } if(r) r.innerHTML=roomsHtml(s); }
function viewChat(s){ wantNames(staffMembers(s).map(m=>m.id).concat(state.chat.map(m=>m.by))); setTimeout(()=>{ const p=$("#chat-msgs"); if(p) p.scrollTop=p.scrollHeight; setChatRead(state.chatRoom||"general"); },0);
  const room=state.chatRoom||"general", title=(chatRooms(s).find(r=>r[0]===room)||[,"المحادثة العامة"])[1];
  return `<div class="chat"><div class="rooms" id="chat-rooms">${roomsHtml(s)}</div><div class="chat-main"><div class="chat-h"><b>${esc(title)}</b><span class="muted" style="font-size:12.5px">مشفّرة · تصل خلال ثوانٍ</span></div>
    <div class="chat-msgs" id="chat-msgs">${chatPaneHtml(s)}</div>
    <form class="chat-in" data-ops="chat"><div id="upl-cht" class="upl">${uplInner("cht")}</div><input type="file" id="fi-cht" hidden data-opsup="cht" accept="application/pdf,image/png,image/jpeg,image/webp,text/csv,text/plain"><input class="input" id="chat-in" autocomplete="off" placeholder="اكتب رسالة" aria-label="رسالة"><button class="btn primary" type="submit">إرسال</button></form></div></div>`; }
