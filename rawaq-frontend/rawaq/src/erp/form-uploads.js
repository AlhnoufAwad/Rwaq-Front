/* رواق · src/erp/form-uploads.js — المالك: الشخص الثاني */
/* ---------- uploads for the new forms (kept outside the form so typing is not lost) ---------- */
state.upl={};
function uplSlot(slot,label,accept){ const f=state.upl[slot];
  return `<div class="field"><label>${label||"مرفق (اختياري)"}</label><div class="upl" id="upl-${slot}">${uplInner(slot)}</div>
    <input type="file" id="fi-${slot}" hidden data-opsup="${slot}" accept="${accept||"application/pdf,image/png,image/jpeg,image/webp,text/csv,text/plain"}"></div>`; }
function uplInner(slot){ const f=state.upl[slot];
  return f?(f.busy?`<span class="chip">جارٍ الرفع…</span>`:`<span class="chip ok">✓ ${esc(f.name)}</span><button type="button" class="btn sm ghost danger" data-uplx="${slot}">إزالة</button>`):`<label class="btn sm" for="fi-${slot}">إرفاق ملف</label><span class="hint">PDF أو صورة أو CSV، حتى 20 ميجابايت.</span>`; }
async function uploadOps(el){
  const slot=el.dataset.opsup, f=el.files&&el.files[0]; if(!f) return;
  if(f.size>20*1048576){ toast("حجم الملف أكبر من المسموح"); return; }
  state.upl[slot]={name:f.name,busy:true}; const box=$("#upl-"+slot); if(box) box.innerHTML=uplInner(slot);
  try{ const up=/^image\/(png|jpeg|webp)$/.test(f.type)?await toWebp(f):f; let id;
    if(API.enabled){ const r=await Fin.upload(up); state.upl[slot]=Object.assign(r,{name:f.name}); }
    else if(state.mode==="db"&&!state.demo){ if(!assets) throw {code:"not_granted"}; id=(await assets.upload(up)).id; }
    else { if(up.size>1.5*1048576) throw {code:"too_big_offline"}; id=await readAsDataURL(up); }
    if(!API.enabled) state.upl[slot]={name:f.name,fileId:id,type:up.type,size:up.size}; }
  catch(err){ delete state.upl[slot]; if(err instanceof API.ApiError) toast(err.message); else toast(err.code==="too_big_offline"?"في وضع المعاينة الحد 1.5 ميجابايت":err.code==="not_granted"?"رفع الملفات غير متاح لصلاحيتك":"تعذّر رفع الملف (المسموح: PDF والصور وCSV والنصوص)"); }
  const b2=$("#upl-"+slot); if(b2) b2.innerHTML=uplInner(slot);
  if(slot==="pjf"&&state.upl.pjf&&state.upl.pjf.fileId) await addProjectFile(); }
const peekUpl=slot=>{ const f=state.upl[slot]; return f&&f.fileId?Object.assign({fileId:f.fileId,name:f.name},f.url?{url:f.url}:{}):null; };
const takeUpl=slot=>{ const f=peekUpl(slot); delete state.upl[slot]; return f; };
