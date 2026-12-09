/* رواق · src/erp/dashboard.js — المالك: الشخص الثاني */
const ERP_LABEL={fin:"تحديث المالية",people:"تحديث سجل الأعضاء والمتطوعين",proj:"تحديث بيانات المشاريع",meet:"تحديث الاجتماعات والمحاضر",cfg:"إعداد النظام الداخلي"};
function quietLog(label){ if(isDemoish()) return saveOrg(label); if(state.erpLoaded&&orgKey) return saveOrg(label); }
function editorRole(){ if(!state.editingId) return "owner"; const s=state.sites.find(x=>x._id===state.editingId)||(state.demo?state.demoSite:null); return roleFor(s)||"owner"; }
function saveLabel(){ const r=editorRole(); return r==="editor"?"إرسال للمراجعة":r==="manager"?"نشر التعديلات":state.editingSlug?"حفظ التعديلات":"نشر الموقع"; }
function donDest(s,progs,camps){ const opts=[["","تبرع عام"],...progs.map(p=>["p:"+p.title,p.title]),...camps.map(c=>["c:"+c.title,c.title])]; if(opts.length<2) return "";
  const cur=(state.donFor||{})[s.slug||"_"]||"", sel=opts.find(o=>o[0]===cur)||opts[0], kind=cur.startsWith("p:")?"المشروع":"الحملة";
  return `<section class="s-sec"><h2>وجّه تبرعك</h2><div class="chips dest">${opts.map(([k,l])=>`<button type="button" class="btn sm ${k===cur?"primary":""}" data-donfor="${esc(k)}" aria-pressed="${k===cur}">${k.startsWith("p:")?"مشروع: ":k.startsWith("c:")?"حملة: ":""}${esc(l)}</button>`).join("")}</div>
    <p class="muted" style="font-size:14px">${cur?`اكتب «${esc(sel[1])}» في بيان التحويل أو ملاحظة الدفع ليُسجَّل تبرعك لهذا ${kind}.`:"يُصرف التبرع العام حيث تكون الحاجة أكبر. اختر مشروعاً أو حملة لتوجيه تبرعك."}</p></section>`; }
async function orgClick(ds,t){
  if(ds.tmadd||ds.tmdel||"tmx" in ds||ds.tmdel2) return teamAction(ds);
  if(ds.pview){ if(state.propView===ds.pview){ state.propView=null; } else { const p=state.org.proposals.find(x=>x.id===ds.pview); if(!p||!p.site){ toast("لا تتوفر معاينة لهذا الطلب"); return true; } state.propView=p.id; state.draft=Object.assign(clone(mySite()),p.site); state.previewTab="home"; } render(); return true; }
  if(ds.pok){ t.disabled=true; await decideProposal(ds.pok,true); return true; }
  if(ds.pret){ state.returnFor=ds.pret; render(); const n=$("#ret-note"); n&&n.focus(); return true; }
  if("pretx" in ds){ state.returnFor=null; render(); return true; }
  if(ds.pret2){ const note=($("#ret-note")?.value||"").trim(); if(!note){ toast("اكتب ما يحتاج تعديلاً"); return true; } await decideProposal(ds.pret2,false,note); return true; }
  if(ds.vrest){ state.confirmVer=ds.vrest; render(); return true; }
  if("vrestx" in ds){ state.confirmVer=null; render(); return true; }
  if(ds.vrest2){ const v=(state.versions||[]).find(x=>x.id===ds.vrest2); if(!v||!v.site) return true; t.disabled=true; const when=(v.at||"").slice(0,16).replace("T"," ");
    if(await publishContent(mySite(),v.site,"استعادة نسخة "+when)){ await saveOrg("استعاد نسخة الموقع المحفوظة في "+when); toast("استُعيدت النسخة ونُشرت"); } state.confirmVer=null; render(); return true; }
  return false;
}
const DASH_GROUPS=[["العمل اليومي",["over","mypj","tasks","chat","msgs","events"]],["المالية",["reqs","fin","donors","acct"]],["المشاريع والعضوية",["proj","people","meet"]],["الموقع العام",["content","versions"]],["الموظفون والحوكمة",["staff","team","gov","reports","docs","log"]]];
function viewDash(){
  const s=mySite();
  if(!s) return dashOverview();
  const r=myRole();
  const badge=n=>n?` <span class="badge">${n}</span>`:"";
  const tabs=r==="pm"?[["mypj","مشاريعي"]]:[["over","نظرة عامة"]];
  if(can("msgs")) tabs.push(["msgs","المراسلات"+badge(newMsgs())]);
  if(can("chat")) tabs.push(["chat","المحادثة"+badge(unreadChatAll())]);
  if(can("tasks")) tabs.push(["tasks","المهام"+badge((state.org.tasks||[]).filter(x=>x.to===meId()&&x.status==="جديدة").length)]);
  if(can("events")) tabs.push(["events","الفعاليات"]);
  if(can("docs")) tabs.push(["docs","المستندات"]);
  if(can("reqs")) tabs.push(["reqs","طلبات الصرف"+badge(can("pay")?(state.org.reqs||[]).filter(x=>["submitted","approved"].includes(x.status)).length+state.chan.filter(x=>x.type==="custody"&&x.status==="ap2").length:0)]);
  if(can("content")) tabs.push(["content","المحتوى والمراجعة"]);
  if(can("fin")) tabs.push(["fin","المالية"],["donors","المتبرعون"]); if(can("reports")) tabs.push(["reports","التقارير"]);
  if(STAFF.includes(r)) tabs.push(["staff","الموظفون"]);
  if(can("acct")) tabs.push(["acct","المحاسبة"]);
  if(can("projects")) tabs.push(["proj","المشاريع"+badge(state.chan.filter(x=>(x.status==="submitted"&&can("ap1"))||(x.status==="ap1"&&can("ap2"))).length)]);
  if(can("people")) tabs.push(["people","الأعضاء والمتطوعون"]);
  if(can("meet")) tabs.push(["meet","الاجتماعات والمحاضر"]);
  if(can("team")) tabs.push(["team","الفريق والصلاحيات"]);
  if(can("publish")) tabs.push(["versions","سجل النسخ"]);
  if(can("log")) tabs.push(["log","سجل الأنشطة"]);
  if(can("gov")) tabs.push(["gov","الحوكمة والشفافية"]);
  if(!tabs.some(x=>x[0]===state.dtab)) state.dtab=tabs[0][0];
  const pvAt=previewOn()?previewSavedAt(s):"";
  const pvBar=previewOn()&&!locked()?`<div class="notice pv-bar" role="note"><span><b>وضع المعاينة:</b> بيانات «${esc(s.name)}» محفوظة في متصفحك فقط ومنفصلة عن أي جمعية ثانية${pvAt?` · آخر حفظ ${esc(fmtDate((d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`)(new Date(pvAt))))}`:""}.</span><span class="chips">${myRole()==="owner"&&!needsSetup(r)?`<button type="button" class="btn sm${state.confirmFresh?" danger":""}" data-pvfresh>${state.confirmFresh?"تأكيد: امسح كل البيانات التجريبية":"ابدأ نظام فاضي لجمعيتي"}</button>`:""}<button type="button" class="btn sm ghost${state.confirmPv?" danger":""}" data-pvreset>${state.confirmPv?"تأكيد: امسح تعديلاتي وارجع للبيانات الأصلية":"↺ إعادة بيانات المعاينة"}</button></span></div>`:"";
  const roleSw=isDemoish()?`<label class="rolesw" for="f-role"><span>معاينة حسب الدور</span><select class="input" id="f-role">${ROLE_ORDER.map(k=>`<option value="${k}" ${k===r?"selected":""}>${ROLE_LABEL[k]}</option>`).join("")}</select></label>`:"";
  const head=`<div class="head-row"><div><span class="eyebrow">لوحة جمعيتي</span><h1 style="font-size:28px">${esc(s.name)}</h1><div class="chips" style="margin-top:6px">${roleChip(r)}${state.demo?`<span class="chip warn">عرض تجريبي: لا يُحفظ شيء</span>`:""}</div></div>
    <div class="chips">${roleSw}${state.demo?`<button class="btn" data-demoexit>إنهاء العرض</button>`:`<button class="btn" data-open="${esc(s.slug)}">فتح الموقع</button>${can("export")?`<button class="btn" data-xlsx="full">تصدير كل البيانات (Excel)</button>`:""}${myCreds()&&myCreds().hash&&r!=="pm"?`<button class="btn ghost" data-lockme>تسجيل خروج</button>`:""}${can("content")?`<button class="btn primary" data-edit="${esc(s.slug)}">${can("publish")?"تعديل الموقع":"اقتراح تعديلات"}</button>`:""}`}</div></div>
    ${pvBar}<div class="dtabs" role="tablist" aria-label="أقسام لوحة الجمعية">${DASH_GROUPS.map(([gl,keys])=>{ const g=tabs.filter(([k])=>keys.includes(k)); return g.length?`<div class="dgroup"><span class="dg-l">${gl}</span><div class="dg-b">${g.map(([k,l])=>`<button type="button" role="tab" data-dtab="${k}" aria-current="${state.dtab===k}">${l}</button>`).join("")}</div></div>`:""; }).join("")}</div>`;
  const noTabs=()=>head.replace(/<div class="dtabs"[\s\S]*$/,"");
  if(r==="pm") return head+viewMyProjects(s);
  if(!isDemoish()&&r!=="owner"&&!orgKey) return noTabs()+`<div class="empty"><h3>أُضفت إلى فريق ${esc(s.name)} بدور ${ROLE_LABEL[r]}</h3><p>تُفعَّل صلاحيتك تلقائياً عند دخول مالك الجمعية أو مديرها إلى المنصة. أبقِ هذه الصفحة مفتوحة وستتحدث وحدها.</p></div>`;
  if(!isDemoish()&&!state.erpLoaded) return head+`<div class="empty"><h3>جارٍ تحميل بيانات الجمعية…</h3></div>`;
  if(locked()) return noTabs()+`<div class="login-wrap">${loginBox(s)}</div>`;
  if(API.enabled){ const g=OrgApi.gate(); if(g) return noTabs()+g; }
  if(needsSetup(r)) return noTabs()+viewSetup(s);
  const t=state.dtab;
  if(t!=="donors"){ state.donOpen=null; state.donEdit=null; }
  const body=t==="staff"?viewStaff(s):t==="chat"?viewChat(s):t==="tasks"?viewTasks(s):t==="events"?viewEvents(s):t==="docs"?viewDocs(s):t==="gov"?viewGov(s):t==="msgs"?viewMsgs(s):t==="reqs"?viewReqs(s):t==="acct"?viewAcct(s):t==="fin"?viewFin(s):t==="donors"?viewDonors(s):t==="reports"?viewReports(s):t==="proj"?viewProj(s):t==="people"?viewPeople(s):t==="meet"?viewMeet(s):t==="team"?viewTeam(s):t==="content"?viewContent(s):t==="versions"?viewVersions(s):t==="log"?viewLog(s):overFor(s);
  return head+body+(t!=="over"?`<p class="hint" style="margin-top:6px">بيانات النظام الداخلي مشفّرة وخاصة بفريق جمعيتك، ولا يراها زوار الموقع ولا إدارة المنصة.</p>`:"");
}
function overFor(s){ let h=todoBox(s);
  if(can("fin")) h+=erpKpis(s); else if(can("reports")) h+=viewReports(s);
  if(can("inbox")) h+=dashOverview(); else if(can("content")) h+=viewContent(s);
  return h||`<div class="empty"><p>لا توجد أقسام متاحة لدورك.</p></div>`; }

/* =====================================================================
   Operations: execution plans, project files, project-manager channel,
   disbursement requests, internal messaging and accounting
   ===================================================================== */
const ACT_ST=["لم يبدأ","قيد التنفيذ","مكتمل","متوقف"];
const ACT_CLS={"لم يبدأ":"","قيد التنفيذ":"warn","مكتمل":"ok","متوقف":"bad"};
const FILE_CATS=["عقد","فاتورة أو عرض سعر","تقرير","صور ومرفقات","محضر","أخرى"];
const MSG_ST=["جديد","قيد التنفيذ","منجز"];
const MSG_CLS={"جديد":"warn","قيد التنفيذ":"","منجز":"ok"};
const REQ_ST={submitted:["بانتظار المدير المالي","warn"],approved:["معتمد، بانتظار الصرف","warn"],paid:["تم الصرف","ok"],returned:["مُعاد لمقدّم الطلب","bad"],rejected:["مرفوض","bad"]};
const ACCTS=(()=>{ const a=[["1101","الصندوق (نقدي)"],["1102","البنك"],["1103","العهد"],["1104","ذمم مدينة"],["2101","ذمم دائنة"],["3101","صافي الأصول"]];
  INC_CATS.forEach((c,i)=>a.push([String(4101+i),c])); EXP_CATS.forEach((c,i)=>a.push([String(5101+i),c])); return a; })();
const accName=c=>(ACCTS.find(a=>a[0]===c)||[c,c])[1];
const accOfCat=(type,cat)=>{ const L=type==="in"?INC_CATS:EXP_CATS, i=L.indexOf(cat); return String((type==="in"?4101:5101)+(i<0?L.length-1:i)); };
const cashAcc=m=>m==="نقدي"?"1101":"1102";
const ACC_GROUP={"1":"الأصول","2":"الخصوم","3":"صافي الأصول","4":"الإيرادات","5":"المصروفات"};
const fmtAt=a=>String(a||"").slice(0,16).replace("T"," ");
const ccLabel=v=>!v?"عام / إداري":v.startsWith("p:")?"مشروع: "+v.slice(2):v.startsWith("a:")?"إداري: "+v.slice(2):v;
const nextNo=list=>1+Math.max(0,...(list||[]).map(x=>Number(x.no)||0));
/* المشاريع الداخلية: ما تظهر في الموقع العام، وتنضاف يدوياً أو تلقائياً من العمليات والاستيراد */
const intProjects=()=>{ const P=state.erp.proj||(state.erp.proj={items:{}}); if(!Array.isArray(P.list)) P.list=[]; return P.list; };
const progTitles=s=>[...new Set((s.programs||[]).filter(p=>p.title).map(p=>p.title).concat(intProjects().map(p=>p.title).filter(Boolean)))];
function ccOptions(s,sel,{admin=true,none=true}={}){
  const o=[]; if(none) o.push(["","عام / إداري"]);
  progTitles(s).forEach(t=>o.push(["p:"+t,"مشروع: "+t]));
  if(admin) EXP_CATS.forEach(c=>o.push(["a:"+c,"إداري: "+c]));
  return o.map(([v,l])=>`<option value="${esc(v)}" ${v===(sel||"")?"selected":""}>${esc(l)}</option>`).join(""); }
const opt=(list,sel)=>list.map(x=>`<option ${x===sel?"selected":""}>${esc(x)}</option>`).join("");
const fileLink=(f,label)=>{ const u=f&&(f.url&&/^https?:\/\//.test(f.url)?f.url:assetUrl(f.fileId||f)); return u?`<a class="btn sm ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(label||"فتح المرفق")}</a>`:""; };
/* ---------- helpers for who's who ---------- */
const meId=()=>actorId();
const staffMembers=s=>((s.team&&s.team.length)?s.team:[{id:s._id,role:"owner"}]).filter(m=>STAFF.includes(m.role));
const pmMembers=s=>(s.team||[]).filter(m=>m.role==="pm");
function projectsOfPm(pm){ return Object.entries(state.org.pmap||{}).filter(([,v])=>v===pm).map(([k])=>k); }
function myProjects(){ return isDemoish()?projectsOfPm(meId()):(state.chanProjects||[]); }
function plansFor(title){ return myRole()==="pm"&&!isDemoish()?((state.chanPlans||{})[title]||[]):((state.org.plans||{})[title]||[]); }
/* ---------- the "waiting for you" strip on the overview ---------- */
function todoBox(s){
  const tiles=[]; const add=(n,l,tab,extra)=>{ if(n) tiles.push(`<button type="button" class="kpi neg" data-dtab="${tab}" ${extra||""}><b>${n}</b><span>${l}</span></button>`); };
  if(can("msgs")) add(newMsgs(),"مراسلة جديدة لك","msgs");
  if(can("chat")) add(unreadChatAll(),"رسالة محادثة غير مقروءة","chat");
  if(can("tasks")){ const td=today(), mine=(state.org.tasks||[]).filter(x=>x.to===meId()&&x.status!=="منجزة"); add(mine.filter(x=>x.due&&x.due<td).length,"مهمة متأخرة","tasks"); add(mine.filter(x=>x.status==="جديدة").length,"مهمة جديدة مسندة لك","tasks"); }
  if(can("pay")) add((state.org.reqs||[]).filter(r=>["submitted","approved"].includes(r.status)).length+state.chan.filter(x=>x.type==="custody"&&x.status==="ap2").length,"طلب صرف أو عهدة بانتظارك","reqs");
  if(can("reqs")&&!can("pay")) add((state.org.reqs||[]).filter(r=>r.by===meId()&&r.status==="returned").length,"طلب صرف مُعاد لك","reqs");
  if(can("ap1")) add(state.chan.filter(x=>x.status==="submitted").length,"طلب أو تقرير من مدير مشروع","proj");
  if(can("ap2")) add(state.chan.filter(x=>x.status==="ap1").length,"بانتظار اعتمادك النهائي","proj");
  if(can("publish")) add((state.org.proposals||[]).filter(p=>p.status==="review").length,"تعديلات محتوى بانتظار المراجعة","content");
  if(can("projects")){ const td=today(); add(Object.values(state.org.plans||{}).flat().filter(a=>a.end&&a.end<td&&a.status!=="مكتمل").length,"نشاط متأخر في الخطط التنفيذية","proj"); }
  return tiles.length?`<div class="sec-title" style="margin-bottom:6px"><h3 style="font-size:17px">بانتظارك</h3></div><div class="kpis todo">${tiles.join("")}</div>`:""; }
