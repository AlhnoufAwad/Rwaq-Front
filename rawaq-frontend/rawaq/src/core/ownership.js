/* رواق · src/core/ownership.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- ownership helpers ---------- */
const isMine = s => !!roleIn(s);
const mySite = () => state.demo ? state.demoSite : (state.sites.find(x=>state.uid&&x._id===state.uid) || state.sites.find(isMine));
const canEditSite = s => ["owner","manager","editor"].includes(roleFor(s));
const reviewOf = s => (s && state.reviews[s._id]) || {};
const planActive = s => planKey(s)==="free" || !!reviewOf(s).planActive;
const effPlan = s => PLANS[planActive(s) ? planKey(s) : "free"];
const isNew = s => !reviewOf(s).verified && !reviewOf(s).rejected;
const hasDonate = s => !!(s.donate && (s.donate.intro || safeUrl(s.donate.link) || s.donate.iban)) || (s.campaigns||[]).some(c=>c.title);
const addrOf = s => (s.customDomain && reviewOf(s).domainStatus==="connected" && effPlan(s).domain) ? s.customDomain : `${s.slug||"اسم-النطاق"}.${DOMAIN}`;
const unread = () => state.mail.filter(m=>(m.at||"")>state.lastSeen).length;
