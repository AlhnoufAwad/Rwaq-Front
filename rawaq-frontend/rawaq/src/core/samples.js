/* رواق · src/core/samples.js — المالك: مشترك (منطق — لا يُعدَّل إلا باتفاق) */
/* ---------- sample data for offline preview ---------- */
const SAMPLES = [
 {slug:"birr-madinah",example:true,name:"جمعية البر الخيرية بالمدينة",category:"اجتماعية",license:"1093",region:"المدينة المنورة",city:"المدينة المنورة",founded:"1415",supervisor:"وزارة الموارد البشرية والتنمية الاجتماعية",
  tagline:"نمدّ الأسر المحتاجة بما يحفظ كرامتها ويبني استقلالها",about:"جمعية أهلية تعمل على رعاية الأسر الأشد حاجة في المدينة المنورة عبر برامج الإعانة والتمكين الاقتصادي والإسكان.",
  vision:"مجتمع متكافل لا تبقى فيه أسرة دون سند.",mission:"تقديم خدمات رعاية وتمكين نوعية للأسر المستفيدة بشراكات فاعلة وكوادر مؤهلة.",values:["الشفافية","الكرامة","الإتقان","الشراكة"],
  stats:{beneficiaries:"8400",volunteers:"320"},
  programs:[{title:"سلة الخير الشهرية",desc:"سلال غذائية شهرية للأسر المسجلة وفق دراسة حالة.",beneficiaries:"2100"},{title:"تمكين",desc:"تدريب وتوظيف أرباب الأسر وتمويل المشاريع المنزلية الصغيرة.",beneficiaries:"340"},{title:"ترميم المساكن",desc:"إصلاح وتأهيل منازل الأسر المتعففة.",beneficiaries:"95"}],
  volunteerRoles:[{title:"توزيع السلال الغذائية",hours:"4 ساعات أسبوعياً",desc:"المشاركة في فرز السلال وإيصالها للأسر."},{title:"باحث اجتماعي متطوع",hours:"6 ساعات أسبوعياً",desc:"زيارات ميدانية ودراسة حالات الأسر."}],
  membership:[{type:"عضو عامل",fee:"300",desc:"حق التصويت والترشح لمجلس الإدارة بعد مضي سنة."},{type:"عضو منتسب",fee:"100",desc:"حضور الجمعية العمومية دون حق التصويت."}],
  board:[{name:"أ. عبدالرحمن السلمي",role:"رئيس مجلس الإدارة"},{name:"د. خالد الحربي",role:"نائب الرئيس"},{name:"أ. فهد الجهني",role:"أمين الصندوق"},{name:"أ. سارة العوفي",role:"عضو"}],
  docs:[{title:"التقرير السنوي 2025",kind:"التقرير السنوي",year:"2025",url:""},{title:"القوائم المالية المدققة 2025",kind:"القوائم المالية المدققة",year:"2025",url:""},{title:"اللائحة الأساسية",kind:"اللائحة الأساسية",year:"2023",url:""}],
  contact:{phone:"0148000000",email:"info@example.org",address:"المدينة المنورة، حي قباء"},color:"#0E5A4E",createdAt:"2026-09-02"},
 {slug:"ruwaa-health",example:true,name:"جمعية رُواء الصحية",category:"صحية",license:"4417",region:"الرياض",city:"الرياض",founded:"1440",supervisor:"وزارة الصحة",
  tagline:"رعاية صحية وقائية تصل إلى من يحتاجها",about:"تعمل الجمعية على التوعية الصحية ودعم مرضى الأمراض المزمنة غير القادرين على تحمل تكاليف العلاج.",
  vision:"صحة أفضل لكل أسرة.",mission:"برامج وقائية وعلاجية مستدامة بالشراكة مع القطاع الصحي.",values:["الرحمة","الجودة","المسؤولية"],
  stats:{beneficiaries:"5200",volunteers:"140"},
  programs:[{title:"عيادة الأمل المتنقلة",desc:"فحوص دورية مجانية في الأحياء الطرفية.",beneficiaries:"3100"},{title:"دعم مرضى السكري",desc:"أجهزة قياس ومستلزمات وتثقيف غذائي.",beneficiaries:"760"}],
  volunteerRoles:[{title:"مثقف صحي",hours:"مرنة",desc:"للممارسين الصحيين المرخصين."}],
  membership:[{type:"عضو عامل",fee:"200",desc:"حق التصويت في الجمعية العمومية."}],
  board:[{name:"د. نورة القحطاني",role:"رئيسة مجلس الإدارة"},{name:"د. ماجد العتيبي",role:"نائب الرئيس"}],
  docs:[{title:"التقرير السنوي 2025",kind:"التقرير السنوي",year:"2025",url:""}],
  contact:{phone:"0112000000",email:"contact@example.org",address:"الرياض، حي النسيم"},color:"#1F4E8C",createdAt:"2026-10-11"}
];
Object.assign(SAMPLES[0], {_id:"demo-owner", ownerId:"demo-owner", agree:true, plan:"basic", template:"classic",
  rep:{name:"أ. فهد الجهني",role:"المدير التنفيذي",phone:"0550000000",email:"ed@example.org"},
  beneficiaryGroups:[{label:"أسر محتاجة",count:"2100"},{label:"أيتام",count:"640"},{label:"كبار السن",count:"310"}],
  news:[{title:"انطلاق حملة سلة الخير لموسم الشتاء",date:"2026-10-15",body:"أطلقت الجمعية حملتها السنوية لتوفير السلال الغذائية والملابس الشتوية للأسر المسجلة.\nتستمر الحملة حتى نهاية ديسمبر، ويمكن المساهمة عبر صفحة التبرع.",imageId:""},
        {title:"توقيع اتفاقية شراكة لتأهيل 40 مسكناً",date:"2026-09-20",body:"وقّعت الجمعية اتفاقية مع شريك من القطاع الخاص لترميم 40 مسكناً لأسر مستفيدة خلال العام القادم.",imageId:""}],
  pages:[{title:"شركاؤنا",body:"## شركاء النجاح\nنعتز بشراكاتنا مع الجهات الحكومية والقطاع الخاص والجمعيات الشقيقة.\n## كن شريكاً\nللشراكات والرعايات تواصل معنا عبر نموذج التواصل واختر «طلب شراكة»."}],
  donate:{intro:"تبرعك يصل إلى الأسر المستحقة وفق دراسة حالة معتمدة، وتُنشر أوجه الصرف في التقارير المالية السنوية.",link:"https://example.org/donate",bank:"مصرف الراجحي",holder:"جمعية البر الخيرية بالمدينة",iban:"SA4420000001234567891234"},
  campaigns:[{title:"سلة الخير الشتوية",desc:"سلال غذائية وملابس شتوية لـ 1,200 أسرة.",goal:"300000",raised:"184500"},{title:"ترميم المساكن",desc:"تأهيل 40 مسكناً لأسر مستفيدة.",goal:"800000",raised:"215000"}],
  customDomain:"birr-madinah.org.sa", notify:{email:"ed@example.org",volunteer:true,member:true,contact:true}});
SAMPLES[0].programs.forEach((p,i)=>Object.assign(p,[{progress:"72",status:"قيد التنفيذ",location:"أحياء المدينة المنورة"},{progress:"45",status:"قيد التنفيذ",location:"مركز التدريب، حي العزيزية"},{progress:"30",status:"قيد التنفيذ",location:"قباء والعوالي"}][i]||{}));
Object.assign(SAMPLES[1], {_id:"p-ruwaa-health", template:"modern", plan:"free",
  news:[{title:"قافلة الفحص المجاني تزور حي النسيم",date:"2026-10-05",body:"استقبلت العيادة المتنقلة أكثر من 300 مراجع خلال ثلاثة أيام.",imageId:""}]});
function blank(){ return {slug:"",name:"",category:"اجتماعية",license:"",region:"المدينة المنورة",city:"",founded:"",supervisor:"وزارة الموارد البشرية والتنمية الاجتماعية",
  tagline:"",about:"",vision:"",mission:"",values:[],stats:{beneficiaries:"",volunteers:""},
  programs:[{title:"",desc:"",beneficiaries:""}],volunteerRoles:[{title:"",hours:"",desc:""}],membership:[{type:"عضو عامل",fee:"",desc:""}],
  board:[{name:"",role:"رئيس مجلس الإدارة"}],docs:[{title:"",kind:"التقرير السنوي",year:"2025",url:"",fileId:""}],
  contact:{phone:"",email:"",address:""},color:COLORS[0],createdAt:today(),
  plan:"free",template:"classic",logoId:"",rep:{name:"",role:"",phone:"",email:""},licenseFileId:"",agree:false,mine:false,
  beneficiaryGroups:[{label:"",count:""}],news:[{title:"",date:today(),body:"",imageId:"",images:[]}],pages:[],color2:"",font:"",seo:{title:"",description:"",keywords:"",ogImageId:""},
  donate:{intro:"",link:"",bank:"",holder:"",iban:""},campaigns:[{title:"",desc:"",goal:"",raised:""}],
  customDomain:"",notify:{email:"",volunteer:true,member:true,contact:true}}; }
const clone = o => JSON.parse(JSON.stringify(o));
/* ---------- demo data for preview mode ---------- */
function orgSample(){ const y=thisYear();
  return {proposals:[{id:"demo-prop",by:"demo-e",at:`${y}-10-27T09:40:00Z`,status:"review",sections:["الأخبار"],note:"",site:null}],
    log:[[`${y}-10-28T08:12:00`,"demo-m","manager","تسجيل عملية مالية"],[`${y}-10-27T09:40:00`,"demo-e","editor","أرسل تعديلات الموقع للمراجعة"],[`${y}-10-26T13:05:00`,"demo-p","projects","تحديث مشروع: ترميم المساكن"],
      [`${y}-10-25T10:00:00`,"demo-owner","owner","أضاف فهد الجهني للفريق بدور محرر المحتوى"],[`${y}-10-25T09:58:00`,"demo-v","viewer","دخول إلى النظام الداخلي"]].map(([at,by,role,a])=>({at,by,role,a}))}; }
function demoTeam(){ return [{id:"demo-owner",role:"owner",k:"demo",kid:"demo"},{id:"demo-m",role:"manager",k:"demo",kid:"demo"},{id:"demo-f",role:"finance",k:"demo",kid:"demo"},{id:"demo-p",role:"projects",k:"demo",kid:"demo"},{id:"demo-e",role:"editor",k:"demo",kid:"demo"},{id:"demo-pm",role:"pm",ck:"demo",ckid:"demo"},{id:"demo-v",role:"viewer",k:"",kid:""}]; }
function demoOrg(site){ state.org=Object.assign(orgDefaults(),orgSample(),opsSample(),ops2Sample()); state.chan=chanSample(); state.chat=chatSample(); syncTx();
  state.unlocked=Object.assign(state.unlocked||{},{[site._id]:true}); site.events=(state.org.events||[]).filter(e=>e.pub).map(e=>({title:e.title,date:e.date,time:e.time,location:e.location,type:e.type,desc:e.desc}));
  { const salt="AAAAAAAAAAAAAAAAAAAAAA==", U={"demo-owner":["owner.birr","owner@birr.example","0550000001"],"demo-m":["sara.alawfi","sara@birr.example","0550000002"],"demo-f":["munira.f","munira@birr.example","0550000003"],"demo-p":["sami.p","sami@birr.example","0550000004"],"demo-e":["fahad.e","fahad@birr.example","0550000005"]};
    state.org.creds={}; pwHash("Rwaq2026",salt).then(h=>{ if(state.mode!=="db") state.adminCred={username:"admin.rwaq",email:"admin@rwaq.example",phone:"0559999999",salt,hash:h}; state.org.auth={username:"birr-madinah",salt,hash:h}; Object.entries(U).forEach(([id,[u,e,p]])=>state.org.creds[id]={username:u,email:e,phone:p,salt,hash:h}); if(state.view!=="new") softRefresh(); }).catch(()=>{});
    state.org.hr={"demo-owner":{title:"رئيس مجلس الإدارة",dept:"الإدارة التنفيذية",phone:"0550000001",email:"owner@birr.example",hire:"2019-01-01"},"demo-m":{title:"المدير التنفيذي",dept:"الإدارة التنفيذية",phone:"0550000002",email:"sara@birr.example",hire:"2022-03-01"},"demo-f":{title:"مديرة المالية",dept:"المالية",phone:"0550000003",email:"munira@birr.example",hire:"2023-02-15"},"demo-p":{title:"مسؤول المشاريع",dept:"المشاريع",phone:"0550000004",email:"sami@birr.example",hire:"2021-09-01"},"demo-e":{title:"أخصائي إعلام",dept:"الإعلام والتواصل",phone:"0550000005",email:"fahad@birr.example",hire:"2024-05-01"},"x:1":{name:"عبدالرحمن السلمي",title:"سائق",dept:"الخدمات",phone:"0551234567",email:"",hire:"2024-06-01"}}; } const p=state.org.proposals[0];
  p.site=sanitize(Object.assign(clone(site),{news:[{title:"إطلاق حملة الشتاء لهذا العام",date:today(),body:"بدأنا استقبال طلبات الأسر المستفيدة من حملة الشتاء، ونستقبل المتطوعين للتوزيع.",imageId:"",status:"منشور"},...clone(site.news||[])]}));
  state.versions=[{id:"demo-v1",at:`${thisYear()}-10-20T12:00:00Z`,by:"demo-owner",label:"حفظ تعديلات الموقع",site:sanitize(site)},{id:"demo-v0",at:`${thisYear()}-09-02T08:00:00Z`,by:"demo-owner",label:"نشر الموقع",site:sanitize(site)}]; }
