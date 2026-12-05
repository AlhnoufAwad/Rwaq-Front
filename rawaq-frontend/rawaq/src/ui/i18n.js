/* رواق · src/ui/i18n.js — المالك: مشترك (واجهة — لا يُعدَّل إلا باتفاق) */
/* =====================================================================
   Languages, PDF export, letters, partners, legal documents, main-site admin
   ===================================================================== */
const LANGS={ar:["العربية","rtl"],en:["English","ltr"],zh:["中文","ltr"],es:["Español","ltr"]};
let LANG=(()=>{ try{ return localStorage.getItem("rwaq-lang")||"ar"; }catch(_){ return "ar"; } })(); if(!LANGS[LANG]) LANG="ar";
const LIDX={en:0,zh:1,es:2};
const SAR={en:"SAR",zh:"沙特里亚尔",es:"SAR"};
const I18N_RE=[
  [/^([\d,.\-−+]+) ر\.س$/,m=>`${m[1]} ${SAR[LANG]}`],
  [/^الإنجاز (\d+)% · (.+)$/,m=>({en:`Progress ${m[1]}% · `,zh:`完成 ${m[1]}% · `,es:`Progreso ${m[1]}% · `})[LANG]+tr(m[2])],
  [/^([\d,]+) مستفيد$/,m=>({en:`${m[1]} beneficiaries`,zh:`${m[1]} 名受益人`,es:`${m[1]} beneficiarios`})[LANG]],
  [/^ترخيص رقم (.+)$/,m=>({en:`Licence No. ${m[1]}`,zh:`执照编号 ${m[1]}`,es:`Licencia n.º ${m[1]}`})[LANG]],
  [/^مسجلة برقم (\S+)(.*)$/,m=>({en:`Registered No. ${m[1]}`,zh:`注册编号 ${m[1]}`,es:`Registro n.º ${m[1]}`})[LANG]+(m[2]?({en:" · Built with Rawaq",zh:" · 由 Rawaq 构建",es:" · Hecho con Rawaq"})[LANG]:"")],
  [/^(إيرادات|مصروفات|صافي) (\d{4})$/,m=>({إيرادات:{en:"Revenue",zh:"收入",es:"Ingresos"},مصروفات:{en:"Expenses",zh:"支出",es:"Gastos"},صافي:{en:"Net",zh:"净额",es:"Neto"}})[m[1]][LANG]+" "+m[2]],
  [/^الموقع: (.+)$/,m=>({en:"Location: ",zh:"地点：",es:"Ubicación: "})[LANG]+m[1]],
  [/^(\d+)% من (.+)$/,m=>`${m[1]}% ${({en:"of",zh:"/",es:"de"})[LANG]} ${tr(m[2])}`],
  [/^(مشروع|حملة): (.+)$/,m=>({مشروع:{en:"Project: ",zh:"项目：",es:"Proyecto: "},حملة:{en:"Campaign: ",zh:"活动：",es:"Campaña: "}})[m[1]][LANG]+m[2]],
  [/^© (\d{4}) (.+)$/,m=>`© ${m[1]} ${m[2]}`]
];
function tr(t){ if(LANG==="ar"||!t) return t; const k=String(t).trim(); if(!k) return t; const e=I18N[k]; if(e) return String(t).replace(k,e[LIDX[LANG]]);
  for(const [re,f] of I18N_RE){ const m=k.match(re); if(m) return String(t).replace(k,f(m)); } return t; }
const T=t=>tr(t);
const ORIG=new WeakMap(), LASTV=new WeakMap();
function trNode(n){ const p=n.parentNode; if(!p||(p.closest&&p.closest("script,style,[data-notr],textarea"))) return;
  if(ORIG.has(n)&&n.nodeValue!==LASTV.get(n)) ORIG.delete(n);
  const src=ORIG.has(n)?ORIG.get(n):n.nodeValue; if(!/[\u0600-\u06FF]/.test(src)) return;
  if(p.tagName==="OPTION"&&!p.hasAttribute("value")) p.setAttribute("value",src);
  const v=LANG==="ar"?src:tr(src); ORIG.set(n,src); LASTV.set(n,v); if(n.nodeValue!==v) n.nodeValue=v; }
function trAttrs(el){ ["placeholder","aria-label","title"].forEach(a=>{ if(!el.hasAttribute(a)) return; const key="data-tr-"+a; let src=el.getAttribute(key);
  const cur=el.getAttribute(a); if(src===null||(cur!==tr(src)&&cur!==src)){ src=cur; } if(!/[\u0600-\u06FF]/.test(src)) return; el.setAttribute(key,src); const v=LANG==="ar"?src:tr(src); if(cur!==v) el.setAttribute(a,v); }); }
function trDom(root){ if(!root) return; if(root.nodeType===3) return trNode(root); if(root.nodeType!==1) return;
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let n; const L=[]; while(n=tw.nextNode()) L.push(n); L.forEach(trNode);
  if(root.matches&&root.matches("[placeholder],[aria-label],[title]")) trAttrs(root); root.querySelectorAll&&root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(trAttrs); }
let trBusy=false;
const trObs=new MutationObserver(ms=>{ if(trBusy) return; trBusy=true; try{ for(const m of ms){ if(m.type==="characterData") trNode(m.target); else m.addedNodes.forEach(trDom); } }finally{ trBusy=false; } });
function applyLang(){ const [,dir]=LANGS[LANG]; document.documentElement.lang=LANG; document.documentElement.dir=dir; document.body.classList.toggle("ltr",dir==="ltr");
  const sel=$("#lang-sel"); if(sel) sel.value=LANG; }
function setLang(l){ if(!LANGS[l]) return; LANG=l; try{ localStorage.setItem("rwaq-lang",l); }catch(_){} applyLang(); render(); trDom(document.querySelector(".topbar")); trDom($("#toast")); }
