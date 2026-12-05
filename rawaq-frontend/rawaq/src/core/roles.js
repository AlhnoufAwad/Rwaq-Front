/* رواق · src/core/roles.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- team, roles and the association's shared (encrypted) internal system ---------- */
const ROLE_LABEL={owner:"مالك الجمعية",manager:"المدير التنفيذي",finance:"المدير المالي",projects:"مسؤول المشاريع",editor:"محرر المحتوى",pm:"مدير مشروع (خارجي)",viewer:"مشاهد خارجي"};
const ROLE_ORDER=["owner","manager","finance","projects","editor","pm","viewer"];
const STAFF=["owner","manager","finance","projects","editor"];
const PERM={owner:{sub:1,team:1,publish:1,content:1,projects:1,reports:1,fin:1,acct:1,people:1,meet:1,inbox:1,log:1,msgs:1,reqs:1,pay:1,chan:1,ap1:1,ap2:1,gov:1,tasks:1,events:1,chat:1,docs:1,export:1},
  manager:{team:1,publish:1,content:1,projects:1,reports:1,fin:1,acct:1,people:1,meet:1,inbox:1,log:1,msgs:1,reqs:1,chan:1,ap2:1,tasks:1,events:1,chat:1,docs:1,export:1},
  finance:{fin:1,acct:1,reports:1,pay:1,msgs:1,reqs:1,chan:1,log:1,tasks:1,events:1,chat:1,docs:1,export:1},
  projects:{team:1,projects:1,reports:1,msgs:1,reqs:1,chan:1,ap1:1,tasks:1,events:1,chat:1,docs:1},
  editor:{content:1,msgs:1,reqs:1,tasks:1,events:1,chat:1,docs:1}, pm:{pm:1}, viewer:{reports:1}};
const SUB_OF={manager:["projects","editor","pm","viewer"],projects:["pm"]};
const MATRIX=[["sub","إدارة الاشتراك"],["team","إدارة المستخدمين"],["content","إدارة المحتوى"],["projects","إدارة المشاريع"],["acct","المالية والمحاسبة"],["pay","اعتماد الصرف"],["msgs","المراسلات الداخلية"],["tasks","المهام"],["chat","المحادثة"],["gov","الحوكمة"],["export","تصدير البيانات"],["reports","مشاهدة التقارير"]];
const CONTENT_STATUS=["منشور","مسودة","مؤرشف"];
const PROTECTED=["ownerId","team","teamAt","keyAt","pubKey","slug","plan","rep","license","licenseFileId","agree","createdAt","customDomain","_id"];
const SECTION_LABEL={name:"الاسم",tagline:"الشعار النصي",about:"النبذة",vision:"الرؤية",mission:"الرسالة",values:"القيم",stats:"الأرقام",programs:"البرامج والمشاريع",beneficiaryGroups:"فئات المستفيدين",
  news:"الأخبار",pages:"الصفحات الإضافية",volunteerRoles:"فرص التطوع",membership:"العضوية",board:"مجلس الإدارة",docs:"التقارير والإفصاحات",donate:"التبرعات",campaigns:"الحملات",
  contact:"التواصل",color:"لون الهوية",template:"القالب",logoId:"الشعار",seo:"محركات البحث",notify:"الإشعارات",category:"المجال",city:"المدينة",region:"المنطقة"};
const DEMO_NAMES={"demo-owner":"أنت","demo-m":"سارة العوفي","demo-e":"فهد الجهني","demo-p":"سامي الرحيلي","demo-v":"مكتب المراجعة الخارجي","demo-f":"منيرة السهلي","demo-pm":"م. ماجد القرشي","demo-x1":"ريم العنزي","demo-x2":"خالد الصاعدي","demo-x3":"نورة الحربي"};
const nowIso=()=>new Date().toISOString();
const DEMO_UID={owner:"demo-owner",manager:"demo-m",finance:"demo-f",editor:"demo-e",projects:"demo-p",pm:"demo-pm",viewer:"demo-v"};
const actorId=()=>isDemoish()?(DEMO_UID[myRole()]||"demo-owner"):state.uid;
const isDemoish=()=>state.mode!=="db"||state.demo;
const roleIn = s => { if(!s||!state.uid) return null; if(s._id===state.uid||(state.demo&&s._id==="__demo")) return "owner";
  const m=(s.team||[]).find(x=>x.id===state.uid); return m&&!m.disabled&&m.role!=="owner"&&ROLE_LABEL[m.role]?m.role:null; };
function myRole(){ const base=roleIn(mySite()); return (isDemoish()&&state.demoRole&&base)?state.demoRole:base; }
const can = k => { const r=myRole(); return r?permOf(r,myEntry(),k):false; };
const roleFor = s => s && s===mySite() ? myRole() : roleIn(s);
const canManage = (r,m) => r==="owner" ? true : (SUB_OF[r]||[]).includes(m.role);
function sanitize(c){ const o=clone(c||{}); PROTECTED.forEach(k=>delete o[k]); delete o.mine; delete o.example; return o; }
const normV=v=>{ if(v==null) return ""; if(typeof v==="object"&&!Array.isArray(v)&&Object.values(v).every(x=>x===""||x==null)) return ""; return JSON.stringify(v); };
function changedSections(base,next){ return Object.keys(SECTION_LABEL).filter(k=>normV(base?.[k])!==normV(next?.[k])).map(k=>SECTION_LABEL[k]); }
function nameOf(id){ if(!id) return "—"; if(state.names[id]) return state.names[id]; if(isDemoish()&&DEMO_NAMES[id]) return DEMO_NAMES[id]; return id===state.uid?"أنت":"عضو في الفريق"; }
let nameT=null; const nameWant=new Set();
function wantNames(ids){ if(isDemoish()||!user) return; ids.forEach(i=>{ if(i&&!(i in state.names)) nameWant.add(i); }); if(!nameWant.size||nameT) return;
  nameT=setTimeout(async()=>{ const ids=[...nameWant]; nameWant.clear(); nameT=null;
    try{ const ps=await user.profiles(ids); ids.forEach(i=>{ state.names[i]=(ps&&ps[i]&&ps[i].name)||(i===state.uid?"أنت":"عضو في الفريق"); }); softRefresh(); }catch(_){ ids.forEach(i=>state.names[i]=i===state.uid?"أنت":"عضو في الفريق"); } },60); }
function softRefresh(){ const a=document.activeElement; if(a&&a.closest&&a.closest("#app")&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&state.view!=="new"){ state.pendingRender=true; return; } refresh(); }
document.addEventListener("focusin",e=>{ if(e.target&&e.target.id==="tm-q"&&state.tmHits===null) searchPeople(""); });
document.addEventListener("focusout",()=>{ if(!state.pendingRender) return; setTimeout(()=>{ const a=document.activeElement; if(!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))){ state.pendingRender=false; refresh(); } },60); });
/* ---------- per-member access overrides ---------- */
function myEntry(){ const s=mySite(); return s&&(s.team||[]).find(m=>m.id===actorId()); }
function permOf(role,entry,k){ if(role==="owner") return !!(PERM.owner||{})[k]; const o=entry&&entry.perms; if(o&&o[k]!==undefined) return !!o[k]; return !!(PERM[role]||{})[k]; }
