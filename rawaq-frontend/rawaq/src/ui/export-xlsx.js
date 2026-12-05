/* رواق · src/ui/export-xlsx.js — المالك: مشترك (واجهة — لا يُعدَّل إلا باتفاق) */
/* ---------- Excel export (.xlsx) ---------- */
let xlsxLib=null;
function loadXlsx(){ if(window.XLSX) return Promise.resolve(window.XLSX); if(xlsxLib) return xlsxLib;
  xlsxLib=new Promise((res,rej)=>{ const sc=document.createElement("script"); sc.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"; sc.onload=()=>res(window.XLSX); sc.onerror=()=>{ xlsxLib=null; rej(new Error("load")); }; document.head.appendChild(sc); });
  return xlsxLib; }
function sheetsFor(kind,s){
  if(kind==="full") return fullSheets(s);
  if(kind==="adminall") return adminAllSheets();
  if(kind==="acct"){ const A=state.org.acct, J=genJournal(), T=trialBalance();
    return [["سندات القبض",[["رقم","التاريخ","من","المبلغ","البند","المشروع","الحملة","الطريقة","البيان"],...A.receipts.map(r=>["ق-"+r.no,r.date,r.party,+r.amount,r.cat,r.project||"",r.campaign||"",r.method,r.note||""])],[8,12,24,14,18,20,18,12,30]],
      ["سندات الصرف",[["رقم","التاريخ","إلى","المبلغ","البند","مركز التكلفة","الطريقة","البيان"],...A.payments.map(p=>["ص-"+p.no,p.date,p.party,+p.amount,p.cat,ccLabel(p.cc),p.method,p.note||""])],[8,12,24,14,18,24,12,30]],
      ["العهد",[["رقم","التاريخ","صاحب العهدة","المبلغ","المسوّى","المتبقي","مرتبطة بـ","الغرض"],...A.custody.map(c=>["ع-"+c.no,c.date,c.party,+c.amount,(+c.amount||0)-custodyLeft(c),custodyLeft(c),ccLabel(c.cc),c.note||""])],[8,12,24,12,12,12,24,30]],
      ["القيود",[["التاريخ","رقم","البيان","المصدر","الحساب","مدين","دائن","مركز التكلفة"],...J.flatMap(j=>j.lines.map(l=>[j.date,j.no,j.desc,j.src,l.acc+" "+accName(l.acc),l.dr||"",l.cr||"",l.cc?ccLabel(l.cc):""]))],[12,10,36,14,24,12,12,22]],
      ["ميزان المراجعة",[["الحساب","المجموعة","مدين","دائن","الرصيد"],...T.map(x=>[x.acc+" "+x.name,ACC_GROUP[x.acc[0]],x.dr,x.cr,x.dr-x.cr])],[28,14,14,14,14]]]; }
  if(kind==="log") return [["سجل الأنشطة",[["الوقت","العضو","الدور","الإجراء"],...(state.org.log||[]).map(e=>[(e.at||"").slice(0,19).replace("T"," "),nameOf(e.by),ROLE_LABEL[e.role]||"",e.a])],[20,22,16,60]]];
  if(kind==="adminlog") return [["سجل الإدارة",[["الوقت","الجمعية","الحالة بعد الإجراء","ملاحظة"],...adminLogRows().map(r=>[r.at.slice(0,16).replace("T"," "),r.org,r.what,r.note])],[18,30,34,40]]];
  const F=state.erp.fin.tx, y=state.fy||thisYear(), yr=F.filter(t=>(t.date||"").startsWith(y)), P=state.erp.people, out=[];
  const tx=()=>["العمليات "+y,[["التاريخ","النوع","البند","المبلغ (ر.س)","المشروع","الحملة","طريقة الدفع","رقم السند","البيان"],...[...yr].sort((a,b)=>(a.date||"").localeCompare(b.date||"")).map(t=>[t.date,t.type==="in"?"إيراد":"مصروف",t.cat,(t.type==="in"?1:-1)*(+t.amount||0),t.project||"",t.campaign||"",t.method||"",t.ref||"",t.note||""])],[12,9,20,14,22,20,13,13,30]];
  const rep=()=>{ const inc=sumTx(yr,"in"), exp=sumTx(yr,"out"), op=Number((state.erp.fin.opening||{}).amount)||0, r=[["التقرير المالي لعام "+y,"","",""],[s.name,"","",""],[],["البند","النوع","المبلغ (ر.س)","النسبة"]];
    INC_CATS.forEach(c=>{ const a=yr.filter(t=>t.type==="in"&&t.cat===c).reduce((m,t)=>m+(+t.amount||0),0); if(a) r.push([c,"إيراد",a,inc?a/inc:0]); });
    EXP_CATS.forEach(c=>{ const a=yr.filter(t=>t.type==="out"&&t.cat===c).reduce((m,t)=>m+(+t.amount||0),0); if(a) r.push([c,"مصروف",a,exp?a/exp:0]); });
    r.push([],["إجمالي الإيرادات","",inc,""],["إجمالي المصروفات","",exp,""],["الفائض / العجز","",inc-exp,""],["الرصيد الافتتاحي","",op,""],["الرصيد التراكمي","",op+sumTx(F,"in")-sumTx(F,"out"),""]);
    return ["التقرير المالي "+y,r,[26,10,16,10],{pct:3}]; };
  const pj=()=>["المشاريع",[["المشروع","الحالة","نسبة الإنجاز %","الموقع","الميزانية","المصروف","المتبقي","البدء","الانتهاء","المسؤول"],...(s.programs||[]).filter(p=>p.title).map(p=>{ const it=state.erp.proj.items[p.title]||{}, b=Number(it.budget)||0, sp=F.filter(t=>t.type==="out"&&t.project===p.title).reduce((a,t)=>a+(+t.amount||0),0);
    return [p.title,p.status||"",p.progress===undefined||p.progress===""?"":Number(p.progress),p.location||"",b||"",sp,b?b-sp:"",it.start||"",it.end||"",it.manager||""]; })],[24,12,12,22,12,12,12,12,12,18]];
  const mem=()=>["الأعضاء",[["الاسم","الجوال","نوع العضوية","تاريخ الانضمام","آخر سنة مسددة","الحالة"],...P.members.map(m=>[m.name,m.phone||"",m.type,m.joined||"",m.paidYear||"",String(m.paidYear||"")>=thisYear()?"ساري":"غير ساري"])],[22,14,14,14,12,10]];
  const vol=()=>["المتطوعون",[["الاسم","الجوال","الفرصة","الساعات"],...P.vols.map(v=>[v.name,v.phone||"",v.role||"",Number(v.hours)||0])],[22,14,24,10]];
  const meet=()=>["الاجتماعات",[["التاريخ","النوع","العنوان","الحضور","إجمالي الأعضاء","النصاب","القرارات","منشور"],...[...state.erp.meet.list].sort((a,b)=>(a.date||"").localeCompare(b.date||"")).map(m=>{ const q=Number(m.total)?Number(m.attend)/Number(m.total):null; return [m.date,m.type,m.title||"",Number(m.attend)||"",Number(m.total)||"",q===null?"":q>=0.5?"مكتمل":"غير مكتمل",String(m.decisions||"").split(/\n+/).filter(Boolean).join(" | "),m.published?"نعم":"لا"]; })],[12,16,26,9,12,11,50,8]];
  if(kind==="fin") out.push(tx(),rep(),pj()); else if(kind==="people") out.push(mem(),vol()); else if(kind==="meet") out.push(meet()); else out.push(rep(),tx(),pj(),mem(),vol(),meet());
  return out;
}
async function exportXlsx(kind){
  const s=(kind==="adminlog"||kind==="adminall"?null:mySite())||{slug:"rawaq-admin",name:"إدارة المنصة"};
  let X; try{ X=await loadXlsx(); }catch(_){ toast("تعذّر تحميل أداة Excel، تحقق من الاتصال"); return; }
  const wb=X.utils.book_new(); wb.Workbook={Views:[{RTL:true}]};
  sheetsFor(kind,s).forEach(([name,rows,widths,fmt])=>{ const ws=X.utils.aoa_to_sheet(rows); ws["!cols"]=(widths||[]).map(w=>({wch:w}));
    const rg=X.utils.decode_range(ws["!ref"]||"A1"); for(let R=rg.s.r;R<=rg.e.r;R++) for(let C=rg.s.c;C<=rg.e.c;C++){ const c=ws[X.utils.encode_cell({r:R,c:C})]; if(c&&c.t==="n") c.z=(fmt&&fmt.pct===C)?"0%":"#,##0.00"; }
    X.utils.book_append_sheet(wb,ws,name.slice(0,31)); });
  const buf=X.write(wb,{bookType:"xlsx",type:"array"});
  const label={fin:"finance",people:"members",meet:"meetings",all:"internal",log:"activity-log",adminlog:"admin-log",acct:"accounting",full:"all-data",adminall:"all-associations-report"}[kind]||"export";
  const filename=`${s.slug||"rawaq"}-${label}-${kind==="fin"?(state.fy||thisYear()):today()}.xlsx`;
  const blob=new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  let dl=null; try{ dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null; }catch(_){}
  if(dl){ try{ const r=await dl.save({filename,data:blob}); if(r!=="declined") toast("جُهّز ملف Excel"); }catch(e){ toast(e&&e.code==="declined"?"أُلغي التنزيل":e&&e.code==="rate_limited"?"انتظر لحظة ثم أعد المحاولة":"تعذّر التنزيل في هذا العرض"); } return; }
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1000); toast("نُزّل ملف Excel");
}
/* ---------- full Excel export ---------- */
function fullSheets(s){ const A=state.org.acct, P=state.erp.people, O=state.org, F=state.erp.fin.tx;
  const sh=(name,head,rows,w)=>[name,[head,...rows],w||head.map(()=>18)];
  return [
    sh("بيانات الجمعية",["الحقل","القيمة"],[["الاسم",s.name],["النطاق",addrOf(s)],["رقم الترخيص",s.license],["المجال",s.category],["المنطقة",s.region],["المدينة",s.city],["سنة التأسيس",s.founded],["النبذة",s.about],["الرؤية",s.vision],["الرسالة",s.mission],["الهاتف",s.contact?.phone],["البريد",s.contact?.email]],[20,60]),
    sh("الفريق",["العضو","الدور","الحالة"],(s.team||[]).map(m=>[nameOf(m.id),ROLE_LABEL[m.role],m.disabled?"موقوف":"نشط"])),
    sh("الموظفون",["الاسم","المسمى","القسم","الجوال","البريد","التعيين","الدور","اسم المستخدم"],staffRows(s).map(r=>[r.name,r.h.title||"",r.h.dept||"",r.h.phone||"",r.h.email||"",r.h.hire||"",r.acc?ROLE_LABEL[r.role]:"بدون حساب",r.acc?((credsOf(r.key)||{}).username||""):""])),
    sh("البرامج",["البرنامج","الحالة","الإنجاز %","المستفيدون","الموقع","الوصف"],(s.programs||[]).filter(p=>p.title).map(p=>[p.title,p.status||"",p.progress||"",p.beneficiaries||"",p.location||"",p.desc||""])),
    sh("الأخبار",["التاريخ","العنوان","الحالة","عدد الصور","النص"],(s.news||[]).filter(n=>n.title).map(n=>[n.date,n.title,n.status||"منشور",newsImgs(n).length,n.body||""])),
    sh("مجلس الإدارة",["الاسم","المنصب","بداية الدورة","نهاية الدورة"],(s.board||[]).filter(b=>b.name).map(b=>[b.name,b.role,b.start||"",b.end||""])),
    sh("الإفصاحات",["العنوان","النوع","السنة"],(s.docs||[]).filter(d=>d.title).map(d=>[d.title,d.kind,d.year])),
    sh("السياسات",["السياسة","الحالة","تاريخ الاعتماد"],POLICIES.map(t=>[t,((O.gov||{}).policies||{})[t]?.status||"غير موجودة",((O.gov||{}).policies||{})[t]?.date||""])),
    sh("العمليات المالية",["التاريخ","النوع","البند","المبلغ","المشروع","الحملة","الطريقة","المرجع","البيان"],F.map(t=>[t.date,t.type==="in"?"إيراد":"مصروف",t.cat,(t.type==="in"?1:-1)*(+t.amount||0),t.project||"",t.campaign||"",t.method||"",t.ref||"",t.note||""])),
    ...sheetsFor("acct",s),
    sh("طلبات الصرف",["رقم","التاريخ","مقدم الطلب","المبلغ","على حساب","البند","الغرض","الحالة"],(O.reqs||[]).map(r=>[r.no,fmtAt(r.at),nameOf(r.by),+r.amount,ccLabel(r.cc),r.cat,r.purpose,(REQ_ST[r.status]||[""])[0]])),
    sh("المشاريع",["المشروع","الميزانية","البدء","الانتهاء","المسؤول","مدير المشروع"],(s.programs||[]).filter(p=>p.title).map(p=>{ const it=state.erp.proj.items[p.title]||{}; return [p.title,+it.budget||"",it.start||"",it.end||"",it.manager||"",nameOf((O.pmap||{})[p.title])]; })),
    sh("الخطط التنفيذية",["المشروع","النشاط","المسؤول","البدء","الانتهاء","الحالة","ملاحظة"],Object.entries(O.plans||{}).flatMap(([pj,L])=>L.map(a=>[pj,a.title,a.owner||"",a.start||"",a.end||"",a.status,a.note||""]))),
    sh("ملفات المشاريع",["المشروع","الملف","التصنيف","التاريخ","بواسطة"],Object.entries(O.pfiles||{}).flatMap(([pj,L])=>L.map(f=>[pj,f.name,f.cat,fmtAt(f.at),nameOf(f.by)]))),
    sh("الأعضاء",["الاسم","الجوال","النوع","الانضمام","آخر سنة مسددة"],P.members.map(m=>[m.name,m.phone||"",m.type,m.joined||"",m.paidYear||""])),
    sh("المتطوعون",["الاسم","الجوال","الفرصة","الساعات"],P.vols.map(v=>[v.name,v.phone||"",v.role||"",+v.hours||0])),
    sh("الاجتماعات",["التاريخ","النوع","العنوان","الحضور","القرارات"],state.erp.meet.list.map(m=>[m.date,m.type,m.title||"",m.attend||"",String(m.decisions||"").replace(/\n+/g," | ")])),
    sh("المهام",["المهمة","المكلّف","من","الموعد","الأولوية","الحالة","المشروع"],(O.tasks||[]).map(t=>[t.title,nameOf(t.to),nameOf(t.by),t.due||"",t.pri,t.status,t.project||""])),
    sh("الفعاليات",["التاريخ","الوقت","الفعالية","النوع","المكان","المسؤول","منشورة"],(O.events||[]).map(e=>[e.date,e.time||"",e.title,e.type,e.location||"",e.owner||"",e.pub?"نعم":"لا"])),
    sh("المراسلات",["التاريخ","النوع","الموضوع","من","إلى","الحالة","الردود"],(O.msgs||[]).map(m=>[fmtAt(m.at),m.kind,m.subject,nameOf(m.from),toLabel(m.to),m.status,(m.thread||[]).length])),
    sh("المستندات المشتركة",["المستند","التصنيف","من","إلى","التاريخ"],(O.sdocs||[]).map(d=>[d.name,d.cat,nameOf(d.by),d.to==="all"?"كل الفريق":toLabel(d.to),fmtAt(d.at)])),
    sh("سجل الأنشطة",["الوقت","العضو","الدور","الإجراء"],(O.log||[]).map(e=>[fmtAt(e.at),nameOf(e.by),ROLE_LABEL[e.role]||"",e.a]),[18,22,16,60])]; }
