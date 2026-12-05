/* رواق · src/erp/samples.js — المالك: الشخص الثاني */
/* ---------- preview-mode sample data ---------- */
function opsSample(){ const y=thisYear(), d=(m,dd)=>`${y}-${String(m).padStart(2,"0")}-${String(dd).padStart(2,"0")}`;
  return {
    reqs:[{id:"rq1",no:1,by:"demo-p",at:`${d(10,26)}T10:00:00Z`,updatedAt:`${d(10,26)}T10:00:00Z`,amount:3500,cc:"p:سلة الخير الشهرية",cat:"البرامج والمشاريع",purpose:"شراء أكياس وصناديق تعبئة لتوزيع سلال نوفمبر.",file:null,status:"submitted",trail:[]}],
    msgs:[{id:"ms1",kind:"أمر داخلي",from:"demo-m",to:"r:projects",subject:"إعداد التقرير الربعي لمشروع ترميم المساكن",body:"نحتاج التقرير قبل اجتماع المجلس القادم، مع صور قبل وبعد لكل منزل.",due:d(11,5),file:null,status:"جديد",at:`${d(10,27)}T08:30:00Z`,updatedAt:`${d(10,27)}T08:30:00Z`,thread:[]},
      {id:"ms2",kind:"رسالة",from:"demo-f",to:"u:demo-owner",subject:"اعتماد ميزانية حملة الشتاء",body:"أرفقت الميزانية التقديرية للحملة، أرجو اعتمادها.",due:"",file:null,status:"قيد التنفيذ",at:`${d(10,24)}T12:00:00Z`,updatedAt:`${d(10,25)}T09:00:00Z`,thread:[{at:`${d(10,25)}T09:00:00Z`,by:"demo-owner",t:"رد",body:"تمت المراجعة، أعتمدها بعد تعديل بند النقل."}]}],
    acct:{receipts:[{id:"rc1",no:1,date:d(10,3),party:"متبرع فاعل خير",amount:15000,method:"تحويل بنكي",cat:"تبرعات",project:"سلة الخير الشهرية",campaign:"",note:"",by:"demo-f"},{id:"rc2",no:2,date:d(10,15),party:"شركة نماء",amount:40000,method:"تحويل بنكي",cat:"شراكات ورعايات",project:"ترميم المساكن",campaign:"",note:"دفعة أولى",by:"demo-f"}],
      payments:[{id:"py1",no:1,date:d(10,9),party:"مؤسسة التموين المتحدة",amount:9800,method:"تحويل بنكي",cat:"البرامج والمشاريع",cc:"p:سلة الخير الشهرية",note:"سلال أكتوبر",by:"demo-f"}],
      custody:[{id:"cu1",no:1,date:d(10,10),party:"م. ماجد القرشي",amount:12000,method:"تحويل بنكي",cc:"p:ترميم المساكن",note:"مواد بناء المرحلة الأولى",by:"demo-f",settles:[{id:"st1",kind:"exp",date:d(10,20),amount:8400,cat:"البرامج والمشاريع",note:"فاتورة مواد",file:null,by:"demo-f"}]}],
      journal:[{id:"jr1",no:1,date:d(10,31),desc:"إثبات مصروف إيجار أكتوبر المستحق",lines:[{acc:"5103",dr:5000,cr:0,cc:"a:إيجار وتشغيل"},{acc:"2101",dr:0,cr:5000,cc:"a:إيجار وتشغيل"}],by:"demo-f",at:`${d(10,31)}T09:00:00Z`}]},
    plans:{"ترميم المساكن":[{id:"a1",title:"حصر المنازل المستحقة وزيارتها",owner:"أ. سامي الرحيلي",start:d(3,1),end:d(3,31),status:"مكتمل",note:""},{id:"a2",title:"التعاقد مع المقاول",owner:"إدارة المشاريع",start:d(4,1),end:d(4,20),status:"مكتمل",note:""},
      {id:"a3",title:"ترميم المرحلة الأولى (6 منازل)",owner:"م. ماجد القرشي",start:d(5,1),end:d(8,30),status:"مكتمل",note:""},{id:"a4",title:"ترميم المرحلة الثانية (8 منازل)",owner:"م. ماجد القرشي",start:d(9,1),end:d(10,25),status:"قيد التنفيذ",note:"تأخر توريد الأبواب"},
      {id:"a5",title:"التسليم والتوثيق المصور",owner:"أ. سامي الرحيلي",start:d(11,1),end:d(11,30),status:"لم يبدأ",note:""}]},
    pfiles:{"ترميم المساكن":[{id:"f1",name:"عقد المقاول.pdf",fileId:"",cat:"عقد",at:`${d(4,20)}T10:00:00Z`,by:"demo-p"}]},
    pmap:{"ترميم المساكن":"demo-pm"}, ckeys:{} }; }
function chanSample(){ const y=thisYear(), at=(m,dd,h)=>`${y}-${String(m).padStart(2,"0")}-${String(dd).padStart(2,"0")}T${h}:00:00Z`;
  return [{id:"c1",type:"msg",pm:"demo-pm",project:"ترميم المساكن",by:"demo-p",at:at(10,18,9),updatedAt:at(10,18,9),body:"نرجو تزويدنا بجدول تسليم المرحلة الثانية."},
    {id:"c2",type:"msg",pm:"demo-pm",project:"ترميم المساكن",by:"demo-pm",at:at(10,18,13),updatedAt:at(10,18,13),body:"الجدول مرفق في التقرير الأسبوعي، والتأخير الحالي في توريد الأبواب فقط."},
    {id:"c3",type:"report",pm:"demo-pm",project:"ترميم المساكن",by:"demo-pm",at:at(10,22,10),updatedAt:at(10,23,11),period:"الأسبوع الثالث من أكتوبر",progress:"70",body:"اكتمل ترميم 5 منازل من 8، وبدأ العمل في السادس.",status:"ap1",trail:[{at:at(10,23,11),by:"demo-p",a:"اعتمد ورفع للمدير التنفيذي",note:""}]},
    {id:"c4",type:"custody",pm:"demo-pm",project:"ترميم المساكن",by:"demo-pm",at:at(10,27,8),updatedAt:at(10,27,8),title:"عهدة شراء أبواب ونوافذ المرحلة الثانية",amount:18500,body:"16 باباً و10 نوافذ حسب عرض السعر المرفق.",status:"submitted",trail:[]}]; }
const PERM_LABEL={sub:"الاشتراك",team:"إدارة المستخدمين",publish:"نشر الموقع",content:"المحتوى",projects:"المشاريع",reports:"التقارير",fin:"المالية",acct:"المحاسبة",people:"الأعضاء والمتطوعون",meet:"الاجتماعات",inbox:"الطلبات الواردة",log:"سجل الأنشطة",msgs:"المراسلات",reqs:"طلبات الصرف",pay:"اعتماد الصرف",chan:"قناة مدير المشروع",ap1:"الاعتماد الأول للمشاريع",ap2:"الاعتماد النهائي",gov:"الحوكمة",tasks:"المهام",events:"الفعاليات",chat:"المحادثة",docs:"المستندات",export:"تصدير البيانات"};
const EV_TYPES=["فعالية عامة","ورشة عمل","اجتماع","زيارة ميدانية","حملة","أخرى"];
const TK_ST=["جديدة","قيد التنفيذ","منجزة","متوقفة"], TK_PR=["عالية","متوسطة","منخفضة"];
const TK_CLS={"جديدة":"warn","قيد التنفيذ":"","منجزة":"ok","متوقفة":"bad"}, PR_CLS={"عالية":"bad","متوسطة":"warn","منخفضة":""};
const POLICIES=["النظام الأساسي","سياسة تعارض المصالح","سياسة الإبلاغ عن المخالفات وحماية المبلغين","سياسة الاحتفاظ بالوثائق وإتلافها","سياسة جمع التبرعات","سياسة الخصوصية وحماية البيانات","لائحة الصلاحيات المالية والإدارية","مدونة قواعد السلوك"];
const POL_ST=["معتمدة","قيد الإعداد","غير موجودة"];
const DOC_SHARE_CATS=["عقود","خطابات رسمية","تقارير","محاضر","مالية","موارد بشرية","أخرى"];
/* ---------- preview data ---------- */
function ops2Sample(){ const y=thisYear(), d=(m,dd)=>`${y}-${String(m).padStart(2,"0")}-${String(dd).padStart(2,"0")}`, td=today(), plus=n=>{ const x=new Date(); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); };
  return {tasks:[{id:"t1",title:"تحديث قائمة الأسر المستفيدة لشهر نوفمبر",to:"demo-p",by:"demo-m",due:plus(3),pri:"عالية",status:"قيد التنفيذ",project:"سلة الخير الشهرية",note:"",at:`${d(10,25)}T09:00:00Z`},
      {id:"t2",title:"إعداد مسودة التقرير المالي الربعي",to:"demo-f",by:"demo-owner",due:plus(7),pri:"متوسطة",status:"جديدة",project:"",note:"",at:`${d(10,26)}T09:00:00Z`},
      {id:"t3",title:"نشر خبر حملة الشتاء مع الصور",to:"demo-e",by:"demo-m",due:plus(-1),pri:"عالية",status:"جديدة",project:"",note:"",at:`${d(10,24)}T09:00:00Z`},
      {id:"t4",title:"تجهيز محضر اجتماع المجلس",to:"demo-owner",by:"demo-m",due:plus(2),pri:"متوسطة",status:"منجزة",project:"",note:"",at:`${d(10,20)}T09:00:00Z`}],
    events:[{id:"e1",title:"توزيع سلال الخير الشتوية",type:"فعالية عامة",owner:"أ. سامي الرحيلي",date:plus(5),time:"16:00",location:"مقر الجمعية",desc:"توزيع 400 سلة على الأسر المسجلة.",pub:true},
      {id:"e2",title:"ورشة تدريب المتطوعين الجدد",type:"ورشة عمل",owner:"منيرة السهلي",date:plus(9),time:"18:30",location:"قاعة التدريب",desc:"",pub:true},
      {id:"e3",title:"اجتماع مجلس الإدارة الدوري",type:"اجتماع",owner:"المدير التنفيذي",date:plus(12),time:"20:00",location:"",desc:"",pub:false}],
    sdocs:[{id:"sd1",name:"خطاب وزارة الموارد البشرية.pdf",fileId:"",cat:"خطابات رسمية",to:"all",note:"بخصوص تجديد الترخيص",by:"demo-m",at:`${d(10,22)}T10:00:00Z`},{id:"sd2",name:"عرض سعر الأبواب.pdf",fileId:"",cat:"مالية",to:"r:finance",note:"",by:"demo-p",at:`${d(10,27)}T10:00:00Z`}],
    gov:{policies:{"النظام الأساسي":{status:"معتمدة",date:d(1,10)},"سياسة تعارض المصالح":{status:"معتمدة",date:d(2,3)},"سياسة جمع التبرعات":{status:"قيد الإعداد"}}},
    auth:{} }; }
function chatSample(){ const at=h=>{ const x=new Date(); x.setHours(h,0,0,0); return x.toISOString(); };
  return [{id:"ch1",room:"general",by:"demo-m",at:at(8),text:"صباح الخير جميعاً، اجتماع الفريق بعد الظهر لمراجعة حملة الشتاء."},{id:"ch2",room:"general",by:"demo-f",at:at(9),text:"تمام، جهزت ملخص المصروفات."},
    {id:"ch3",room:roomOf("demo-owner","demo-p"),by:"demo-p",at:at(10),text:"المقاول طلب عهدة إضافية للأبواب، رفعتها لك في القناة."}]; }
