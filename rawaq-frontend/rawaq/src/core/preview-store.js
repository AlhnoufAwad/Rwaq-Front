/* رواق · src/core/preview-store.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- preview mode: each association keeps its own data in this browser ----------
   في وضع المعاينة (بدون خادم) كانت البيانات تضيع مع كل تحديث للصفحة.
   الحين كل جمعية تنحفظ بياناتها لحالها في المتصفح بمفتاح خاص فيها: rwaq-preview:{معرّف الجمعية}
   فلا تختلط بيانات جمعية بجمعية ثانية، وتبقى بعد تحديث الصفحة.
   مع الخادم الحقيقي هذا الملف ما يشتغل: الخادم هو اللي يحفظ ويفصل بيانات كل جمعية. */
const PREVIEW_VER=1;
const previewKey=id=>"rwaq-preview:"+id;
const previewOn=()=>state.mode==="offline"&&!state.demo&&!API.enabled;
function previewSave(){
  if(!previewOn()) return;
  const s=mySite(); if(!s) return;
  try{ localStorage.setItem(previewKey(s._id),JSON.stringify({v:PREVIEW_VER,at:nowIso(),org:state.org,erp:state.erp,chan:state.chan,chat:state.chat})); }
  catch(_){ /* المتصفح ممتلئ أو يمنع التخزين: تبقى البيانات لهذي الجلسة فقط */ }
}
/* يرجّع بيانات الجمعية المحفوظة إن وُجدت. يُستدعى بعد تجهيز بيانات المعاينة */
function previewLoad(site){
  if(!previewOn()||!site) return false;
  try{
    const d=JSON.parse(localStorage.getItem(previewKey(site._id))||"null");
    if(!d||d.v!==PREVIEW_VER) return false;
    state.org=Object.assign(orgDefaults(),d.org||{});
    state.erp=Object.assign(erpBlank(),d.erp||{});
    if(Array.isArray(d.chan)) state.chan=d.chan;
    if(Array.isArray(d.chat)) state.chat=d.chat;
    syncTx(); return true;
  }catch(_){ return false; }
}
function previewSavedAt(site){ try{ const d=JSON.parse(localStorage.getItem(previewKey((site||{})._id))||"null"); return d&&d.at||""; }catch(_){ return ""; } }
function previewReset(site){ try{ localStorage.removeItem(previewKey((site||{})._id)); }catch(_){} location.reload(); }
