/* رواق · src/ui/helpers.js — المالك: مشترك (واجهة — لا يُعدَّل إلا باتفاق) */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num = n => (Number(n)||0).toLocaleString("en-US");
const app = $("#app");
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(()=>t.hidden=true,2600); }
/* تاريخ اليوم بتوقيت جهاز المستخدم (كان بتوقيت غرينتش فيطلع أمس بعد منتصف الليل في السعودية) */
const today = () => { const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const safeUrl = u => { const v=String(u||"").trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(v) ? v : ""; };
const assetUrl = v => !v ? "" : /^data:(image\/(png|jpeg|webp|gif|svg\+xml)|application\/pdf);base64,/.test(v) ? v : (/^[0-9a-f]{32}$/.test(v) ? "/_blob/"+v : "");
function fmtDate(d){ if(!d) return ""; const x=new Date(String(d).slice(0,10)+"T12:00:00"); if(isNaN(x)) return esc(d);
  try{ return x.toLocaleDateString("ar-SA-u-nu-latn-ca-gregory",{year:"numeric",month:"long",day:"numeric"}); }catch(_){ return String(d).slice(0,10); } }
const trunc = (t,n) => { t=String(t||""); return t.length>n ? t.slice(0,n).trim()+"…" : t; };
function paras(t){ return String(t||"").split(/\n+/).map(l=>l.trim()).filter(Boolean).map(l=> l.startsWith("## ") ? `<h3>${esc(l.slice(3))}</h3>` : `<p>${esc(l)}</p>`).join(""); }
