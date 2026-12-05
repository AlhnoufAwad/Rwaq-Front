/* رواق · src/core/publish.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* content lifecycle: drafts show only in the editor preview, archived items never */
function pubView(s, preview){ const ok=x=>{ const st=x.status||"منشور"; return st==="منشور"||(preview&&st==="مسودة"); };
  return Object.assign({},s,{news:(s.news||[]).filter(ok),pages:(s.pages||[]).filter(ok)}); }
/* effective sites: owner's document plus what managers / project officers published through their own records */
function mergeSite(s){
  const team=s.team||[], roleOf=id=>(team.find(m=>m.id===id)||{}).role;
  let out=s, at=s.updatedAt||"", tAt=s.teamAt||"";
  const pubs=state.pubs.filter(p=>p.org===s._id&&p._id!==s._id).sort((a,b)=>(a.at||a.progAt||"").localeCompare(b.at||b.progAt||""));
  for(const p of pubs){ const r=roleOf(p._id);
    if(r==="manager"&&p.site&&(p.at||"")>at){ out=Object.assign({},out,sanitize(p.site)); at=p.at; }
    if((r==="projects"||r==="manager")&&p.progs&&(p.progAt||"")>at){ out=Object.assign({},out,{programs:(out.programs||[]).map(x=>{ const c=p.progs[x.title]; return c?Object.assign({},x,{status:c.status,progress:c.progress,location:c.location}):x; })}); }
  }
  let tm=team; const tps=pubs.filter(p=>SUB_OF[roleOf(p._id)]&&p.team&&(p.teamAt||"")>tAt).sort((a,b)=>(a.teamAt||"").localeCompare(b.teamAt||""));
  for(const p of tps){ const sub=SUB_OF[roleOf(p._id)]; tm=tm.filter(m=>!sub.includes(m.role)).concat(p.team.filter(m=>sub.includes(m.role)&&!tm.some(o=>o.id===m.id&&!sub.includes(o.role)))); }
  if(tps.length) out=Object.assign({},out,{team:tm});
  return out;
}
function computeSites(){ state.sites=state.rawSites.map(mergeSite); }
const myPub = () => state.pubs.find(p=>p._id===state.uid)||{};
async function writePub(fields){
  const s=mySite(); if(!s) return false;
  const cur=Object.assign({},myPub()); delete cur._id; const base=cur.org===s._id?cur:{};
  try{ await db.doc("pub/"+state.uid).set(Object.assign(base,fields,{org:s._id})); apiOk(); return true; }catch(e){ apiFail(); toast("تعذّر الحفظ، حاول مرة أخرى"); return false; }
}
/* publish a change to the public site according to the role */
async function publishPatch(s, mutate, opts={}){
  const r=roleFor(s);
  if(isDemoish()||r==="owner") return saveSite(s,mutate);
  if(r==="manager"){ const d=clone(s); mutate(d); return writePub({site:sanitize(d),at:nowIso()}); }
  if(r==="projects"&&opts.progs) return writePub({progs:Object.assign({},myPub().progs||{},opts.progs),progAt:nowIso()});
  toast("نشر التعديلات على الموقع من صلاحية المالك أو المدير"); return false;
}
