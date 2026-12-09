/* رواق · ترتيب تحميل ملفات المنصة
   الملفات كلها تُدمج بهذا الترتيب داخل دالة واحدة عند التشغيل والبناء (شوف vite.config.js)،
   فكل ملف يشوف دوال وثوابت الملفات الثانية بدون import.
   - ملف جديد: أضفه هنا في المكان المناسب، وإلا ما راح يشتغل.
   - لا تغيّر ترتيب الموجود إلا باتفاق: الثوابت لازم تتعرّف قبل ما تُستخدم وقت التحميل. */

export const APP = [
  "core/config.js",              // مشترك — منطق
  "core/api.js",                // مشترك — منطق: الاتصال بالخادم
  "core/preview-store.js",      // مشترك — منطق: حفظ بيانات كل جمعية في وضع المعاينة
  "ui/helpers.js",               // مشترك — واجهة
  "core/samples.js",             // مشترك — منطق
  "core/ownership.js",           // مشترك — منطق
  "core/crypto.js",              // مشترك — منطق
  "core/router.js",              // مشترك — منطق
  "public/site-render.js",       // الشخص الأول
  "public/home.js",              // الشخص الأول
  "erp/overview.js",             // الشخص الثاني
  "admin/verify.js",             // الشخص الأول
  "public/welcome.js",           // الشخص الأول
  "public/register.js",          // الشخص الأول
  "erp/backoffice.js",           // الشخص الثاني
  "erp/setup.js",                // الشخص الثاني
  "ui/export-xlsx.js",           // مشترك — واجهة
  "public/editor.js",            // الشخص الأول
  "core/render.js",              // مشترك — منطق
  "core/events.js",              // مشترك — منطق
  "core/uploads.js",             // مشترك — منطق
  "core/persistence.js",         // مشترك — منطق
  "core/mailbox.js",             // مشترك — منطق
  "core/roles.js",               // مشترك — منطق
  "core/publish.js",             // مشترك — منطق
  "core/keys.js",                // مشترك — منطق
  "core/org-sync.js",            // مشترك — منطق
  "admin/monitor.js",            // الشخص الأول
  "erp/team.js",                 // الشخص الثاني
  "public/seo.js",               // الشخص الأول
  "erp/dashboard.js",            // الشخص الثاني
  "erp/form-uploads.js",         // الشخص الثاني
  "erp/pm-channel.js",           // الشخص الثاني
  "erp/projects.js",             // الشخص الثاني
  "erp/requests.js",             // الشخص الثاني
  "erp/finance-api.js",         // الشخص الثاني: خدمة بيانات المالية
  "erp/import-tx.js",           // الشخص الثاني: استيراد العمليات من Excel
  "erp/donors.js",              // الشخص الثاني: سجل المتبرعين وتبرعاتهم
  "erp/org-api.js",             // الشخص الثاني: خدمة بيانات باقي أقسام النظام الداخلي
  "erp/messages.js",             // الشخص الثاني
  "erp/accounting.js",           // الشخص الثاني
  "erp/events-ops.js",           // الشخص الثاني
  "erp/samples.js",              // الشخص الثاني
  "erp/governance.js",           // الشخص الثاني
  "public/gov-directory.js",     // الشخص الأول
  "erp/events.js",               // الشخص الثاني
  "erp/tasks.js",                // الشخص الثاني
  "erp/chat.js",                 // الشخص الثاني
  "erp/docs.js",                 // الشخص الثاني
  "core/auth.js",                // مشترك — منطق
  "public/login.js",             // الشخص الأول
  "erp/staff.js",                // الشخص الثاني
  "erp/clients.js",              // الشخص الثاني
  "admin/login.js",              // الشخص الأول
  "admin/orgs.js",               // الشخص الأول
  "ui/i18n.js",                  // مشترك — واجهة
  "ui/i18n-dict.js",             // مشترك — واجهة
  "public/platform.js",          // الشخص الأول
  "public/legal.js",             // الشخص الأول
  "ui/print.js",                 // مشترك — واجهة
  "erp/letters.js",              // الشخص الثاني
  "admin/site.js",               // الشخص الأول
  "core/boot.js",                // مشترك — منطق
];

/* ملفات صفحة دليل المكونات (src/ui/gallery.html) */
export const GALLERY = [
  "ui/helpers.js",
  "ui/i18n-dict.js",
  "ui/i18n.js",
  "ui/print.js",
  "ui/gallery.init.js",
];
