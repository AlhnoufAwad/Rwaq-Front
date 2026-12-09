/* رواق · خادم تجريبي لواجهة المالية والمحاسبة
   ينفّذ العقد الموجود في docs/api/finance.md بالضبط، والبيانات في الذاكرة (تنمسح عند الإيقاف).
   الاستخدام:
     npm run mock-api                      ← يشتغل على http://localhost:8787/api
   وبعدها في Console المتصفح:
     localStorage.setItem("rwaq-api","http://localhost:8787/api"); location.reload();
   وللرجوع للوضع المحلي:
     localStorage.removeItem("rwaq-api"); location.reload();
   فريق الباك اند: هذا الملف مرجع لسلوك كل رابط (التحقق، الترقيم، حالات الطلب). */
import http from "node:http";
import crypto from "node:crypto";

const PORT = Number(process.env.PORT || 8787);
const PREFIX = "/api";
const SEED = process.env.SEED !== "0";

/* ---------- القوائم الثابتة (نفس الواجهة) ---------- */
const INC_CATS = ["تبرعات", "اشتراكات الأعضاء", "منح ودعم حكومي", "شراكات ورعايات", "إيرادات أخرى"];
const EXP_CATS = ["البرامج والمشاريع", "رواتب ومكافآت", "إيجار وتشغيل", "تسويق وجمع تبرعات", "مصروفات إدارية", "مصروفات أخرى"];
const PAY_METHODS = ["تحويل بنكي", "بطاقة", "نقدي", "شيك"];
const ACCOUNTS = ["1101", "1102", "1103", "1104", "2101", "3101", ...INC_CATS.map((_, i) => String(4101 + i)), ...EXP_CATS.map((_, i) => String(5101 + i))];
/* الأدوار والصلاحيات (نفس core/roles.js) */
const PERM = {
  owner: ["sub", "team", "publish", "content", "projects", "reports", "fin", "acct", "people", "meet", "inbox", "log", "msgs", "reqs", "pay", "chan", "ap1", "ap2", "gov", "tasks", "events", "chat", "docs", "export"],
  manager: ["team", "publish", "content", "projects", "reports", "fin", "acct", "people", "meet", "inbox", "log", "msgs", "reqs", "chan", "ap2", "tasks", "events", "chat", "docs", "export"],
  finance: ["fin", "acct", "reports", "pay", "msgs", "reqs", "chan", "log", "tasks", "events", "chat", "docs", "export"],
  projects: ["team", "projects", "reports", "msgs", "reqs", "chan", "ap1", "tasks", "events", "chat", "docs"],
  editor: ["content", "msgs", "reqs", "tasks", "events", "chat", "docs"], pm: ["pm"], viewer: ["reports"],
};
/* أقسام «المستندات» في النظام الداخلي، والصلاحية المطلوبة للكتابة. القراءة لكل أعضاء الفريق ما عدا مدير المشروع الخارجي */
const MODULES = {
  "people": "people", "donors": "fin", "projects": "projects", "meetings": "meet", "settings": "@setup", "plans": "projects", "project-files": "projects",
  "project-managers": "projects", "tasks": "tasks", "events": "events", "documents": "docs", "governance": "gov", "staff-profiles": "team", "content-reviews": "content",
};
const MSG_ST = ["جديد", "قيد التنفيذ", "منجز"];

/* ---------- التخزين ---------- */
const orgs = new Map();
const files = new Map();
const id = () => crypto.randomBytes(8).toString("hex");
const now = () => new Date().toISOString();
const nextNo = list => 1 + Math.max(0, ...list.map(x => Number(x.no) || 0));
function org(oid) {
  if (!orgs.has(oid)) orgs.set(oid, SEED ? seed() : blank());
  return orgs.get(oid);
}
function blank() { return { tx: [], opening: { amount: 0, date: "", bank: "" }, receipts: [], payments: [], custody: [], journal: [], disbursements: [], modules: {}, activity: [], messages: [], chat: [], chan: [] }; }
function seed() {
  const o = blank(), y = new Date().getFullYear(), d = (m, dd) => `${y}-${String(m).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  o.opening = { amount: 150000, date: d(1, 1), bank: "مصرف الراجحي" };
  [[1, 8, "in", "منح ودعم حكومي", 250000, "منحة تشغيلية"], [2, 20, "out", "رواتب ومكافآت", 38000, "رواتب فبراير"], [4, 28, "out", "إيجار وتشغيل", 15000, "إيجار المقر"]]
    .forEach(([m, dd, type, cat, amount, note]) => o.tx.push({ id: id(), date: d(m, dd), type, cat, amount, project: "", campaign: "", method: "تحويل بنكي", ref: "", note, createdAt: now(), createdBy: "seed" }));
  o.receipts.push({ id: id(), no: 1, date: d(3, 2), party: "مؤسسة الخير", amount: 50000, cat: "تبرعات", method: "تحويل بنكي", project: "", campaign: "", note: "", by: "seed", at: now(), updatedAt: now() });
  o.payments.push({ id: id(), no: 1, date: d(3, 9), party: "مؤسسة التموين", amount: 12000, cat: "البرامج والمشاريع", method: "تحويل بنكي", cc: "", note: "سلال غذائية", by: "seed", at: now(), updatedAt: now() });
  o.custody.push({ id: id(), no: 1, date: d(5, 1), party: "فهد الجهني", amount: 5000, method: "نقدي", cc: "", note: "مشتريات ميدانية", settles: [], by: "seed", at: now(), updatedAt: now() });
  const mod = (k, data) => { o.modules[k] = { version: 1, data }; };
  mod("settings", { setupDone: true, onboarded: true, mode: "manual" });
  mod("people", { members: [{ id: id(), name: "عبدالله المطيري", phone: "0551112233", type: "عضو عامل", joined: d(1, 5), paidYear: String(y) }], vols: [{ id: id(), name: "ريم العنزي", phone: "0501231234", role: "توزيع السلال", hours: 12 }] });
  mod("tasks", [{ id: id(), title: "تجهيز تقرير الربع الأول", to: "demo-f", by: "demo-owner", due: d(4, 10), pri: "متوسطة", status: "جديدة", project: "", note: "", at: now() }]);
  o.messages.push({ id: id(), kind: "رسالة", from: "demo-m", to: "r:finance", subject: "اعتماد ميزانية الحملة", body: "أرفقت الميزانية التقديرية.", due: "", file: null, status: "جديد", at: now(), updatedAt: now(), thread: [] });
  o.disbursements.push({ id: id(), no: 1, by: "seed", at: now(), updatedAt: now(), amount: 3200, cc: "", cat: "مصروفات إدارية", purpose: "شراء طابعة للمكتب", file: null, status: "submitted", trail: [] });
  return o;
}

/* ---------- أدوات ---------- */
class HttpError extends Error { constructor(status, message, errors) { super(message); this.status = status; this.errors = errors; } }
const fail = (errors, message = "راجع الحقول المحددة") => { throw new HttpError(422, message, errors); };
const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const money = v => Math.round(Number(v) * 100) / 100;
const str = (v, max = 300) => String(v ?? "").trim().slice(0, max);
function need(user, perm) { if (!(PERM[user.role] || []).includes(perm)) throw new HttpError(403, "هذا الإجراء خارج صلاحيات دورك"); }
function find(list, rid) { const x = list.find(r => r.id === rid); if (!x) throw new HttpError(404, "لم نجد السجل المطلوب، ربما حُذف"); return x; }
function checkFile(f) { if (f == null) return null; if (typeof f !== "object" || !f.fileId) fail({ file: "مرفق غير صالح" }); return { fileId: str(f.fileId, 100), name: str(f.name, 200), url: str(f.url, 500) }; }

/* ---------- التحقق من كل نوع ---------- */
function vTx(b) {
  const e = {}, type = b.type;
  if (!isDate(b.date)) e.date = "التاريخ مطلوب بصيغة YYYY-MM-DD";
  if (!["in", "out"].includes(type)) e.cat = "نوع العملية غير صحيح";
  else if (!(type === "in" ? INC_CATS : EXP_CATS).includes(b.cat)) e.cat = "البند غير موجود في القائمة";
  if (!(Number(b.amount) > 0)) e.amount = "المبلغ يجب أن يكون أكبر من صفر";
  if (!PAY_METHODS.includes(b.method)) e.method = "طريقة الدفع غير صحيحة";
  if (Object.keys(e).length) fail(e);
  return { date: b.date, type, cat: b.cat, amount: money(b.amount), project: str(b.project), campaign: type === "in" ? str(b.campaign) : "", donor: type === "in" ? str(b.donor, 120) : "", method: b.method, ref: str(b.ref, 60), note: str(b.note) };
}
function vVoucher(kind, b) {
  const e = {};
  if (!isDate(b.date)) e.date = "التاريخ مطلوب";
  if (!str(b.party)) e.party = kind === "cus" ? "اكتب اسم صاحب العهدة" : kind === "pay" ? "اكتب اسم المستفيد" : "اكتب اسم الدافع";
  if (!(Number(b.amount) > 0)) e.amount = "المبلغ يجب أن يكون أكبر من صفر";
  const methods = kind === "rcv" ? PAY_METHODS : PAY_METHODS.filter(m => m !== "بطاقة");
  if (!methods.includes(b.method)) e.method = "طريقة غير صحيحة";
  if (kind === "rcv" && !INC_CATS.includes(b.cat)) e.cat = "بند الإيراد غير موجود";
  if (kind === "pay" && !EXP_CATS.includes(b.cat)) e.cat = "بند المصروف غير موجود";
  if (kind !== "rcv" && b.cc && !/^(p:|a:)/.test(b.cc)) e.cc = "مركز التكلفة غير صحيح";
  if (Object.keys(e).length) fail(e);
  const r = { date: b.date, party: str(b.party), amount: money(b.amount), method: b.method, note: str(b.note) };
  if (kind === "rcv") Object.assign(r, { cat: b.cat, project: str(b.project), campaign: str(b.campaign) });
  if (kind === "pay") Object.assign(r, { cat: b.cat, cc: str(b.cc) });
  if (kind === "cus") Object.assign(r, { cc: str(b.cc) });
  return r;
}
function vJournal(b) {
  const e = {};
  if (!isDate(b.date)) e.date = "التاريخ مطلوب";
  if (!str(b.desc)) e.desc = "اكتب البيان";
  const lines = Array.isArray(b.lines) ? b.lines.map(l => ({ acc: String(l.acc), dr: money(l.dr || 0), cr: money(l.cr || 0), cc: str(l.cc) })) : [];
  const td = lines.reduce((a, l) => a + l.dr, 0), tc = lines.reduce((a, l) => a + l.cr, 0);
  if (lines.length < 2) e.lines = "القيد يحتاج سطرين على الأقل";
  else if (lines.some(l => !ACCOUNTS.includes(l.acc))) e.lines = "حساب غير موجود في الدليل";
  else if (lines.some(l => (l.dr > 0) === (l.cr > 0) || l.dr < 0 || l.cr < 0)) e.lines = "كل سطر يكون مديناً أو دائناً فقط";
  else if (Math.abs(td - tc) > 0.004 || !td) e.lines = "القيد غير متوازن: مجموع المدين لازم يساوي مجموع الدائن";
  if (Object.keys(e).length) fail(e, e.lines || "راجع الحقول المحددة");
  return { date: b.date, desc: str(b.desc), lines };
}
const left = c => money(c.amount - (c.settles || []).reduce((a, x) => a + x.amount, 0));

/* ---------- الروابط ---------- */
const COLL = { receipts: "rcv", payments: "pay", custody: "cus" };
async function route(method, parts, body, user, q) {
  // /files
  if (parts[0] === "files" && parts.length === 1 && method === "POST") return [201, body];
  if (parts[0] === "orgs" && parts[2] !== "finance") return internal(method, parts, body, user, q);
  if (parts[0] !== "orgs" || parts[2] !== "finance") throw new HttpError(404, "الرابط غير موجود");
  const O = org(parts[1]), [, , , res, rid, sub, sid] = parts;

  if (res === "transactions") {
    if (method === "GET" && !rid) { need(user, "fin"); let L = O.tx; if (q.year) L = L.filter(t => t.date.startsWith(q.year)); return [200, { items: [...L].sort((a, b) => a.date.localeCompare(b.date)) }]; }
    if (method === "POST" && !rid) { need(user, "fin"); const t = Object.assign({ id: id() }, vTx(body), { createdAt: now(), createdBy: user.id }); O.tx.push(t); return [201, t]; }
    if (method === "POST" && rid === "bulk") {
      need(user, "fin");
      const items = Array.isArray(body.items) ? body.items : [];
      if (!items.length) fail({ items: "القائمة فاضية" });
      if (items.length > 5000) fail({ items: "الحد الأعلى 5000 عملية في الطلب الواحد" });
      const ok = [], errors = {};
      items.forEach((it, i) => { try { ok.push(vTx(it)); } catch (e) { if (!(e instanceof HttpError)) throw e; Object.entries(e.errors || {}).forEach(([k, v]) => { errors[`items.${i}.${k}`] = v; }); } });
      const keys = Object.keys(errors);
      if (keys.length) { const [, i, f] = keys[0].split("."); throw new HttpError(422, `ما تم الاستيراد: العملية رقم ${Number(i) + 1} فيها خطأ (${errors[keys[0]]})، وعدد الأخطاء ${keys.length}`, errors); }
      const created = ok.map(t => Object.assign({ id: id() }, t, { createdAt: now(), createdBy: user.id }));
      O.tx.push(...created); return [201, { items: created }];
    }
    if (method === "DELETE" && rid) { need(user, "fin"); find(O.tx, rid); O.tx = O.tx.filter(t => t.id !== rid); return [204]; }
  }
  if (res === "opening") {
    if (method === "GET") { need(user, "fin"); return [200, O.opening]; }
    if (method === "PUT") { need(user, "fin"); const e = {}; if (!(Number(body.amount) >= 0)) e.amount = "المبلغ غير صحيح"; if (body.date && !isDate(body.date)) e.date = "التاريخ غير صحيح"; if (Object.keys(e).length) fail(e);
      O.opening = { amount: money(body.amount), date: body.date || "", bank: str(body.bank, 120) }; return [200, O.opening]; }
  }
  if (COLL[res]) {
    const kind = COLL[res], L = O[res];
    need(user, "acct");
    if (method === "GET" && !rid) return [200, { items: [...L].sort((a, b) => a.no - b.no) }];
    if (method === "POST" && !rid) {
      const v = vVoucher(kind, body);
      const rec = Object.assign({ id: id(), no: nextNo(L) }, kind === "cus" ? { settles: [] } : {}, v, { by: user.id, at: now(), updatedAt: now() });
      if (kind === "pay" && body.disbursementId) {
        need(user, "pay");
        const r = find(O.disbursements, body.disbursementId);
        if (r.status !== "approved") throw new HttpError(409, "طلب الصرف غير معتمد أو صُرف من قبل");
        rec.reqNo = r.no; rec.disbursementId = r.id;
        r.status = "paid"; r.payNo = "ص-" + rec.no; r.updatedAt = now(); r.trail.push({ at: now(), by: user.id, a: "صرف الطلب بسند صرف ص-" + rec.no, note: "" });
      }
      L.push(rec); return [201, rec];
    }
    if (method === "PUT" && rid && !sub) {
      const rec = find(L, rid), v = vVoucher(kind, body);
      if (kind === "cus" && v.amount < rec.amount - left(rec)) fail({ amount: "المبلغ أقل من المسوّى من العهدة" });
      Object.assign(rec, v, { by: user.id, updatedAt: now() }); return [200, rec];
    }
    if (method === "DELETE" && rid && !sub) { find(L, rid); O[res] = L.filter(x => x.id !== rid); return [204]; }
    if (kind === "cus" && sub === "settlements") {
      const c = find(L, rid);
      if (method === "POST" && !sid) {
        const e = {}; if (!["exp", "ret"].includes(body.kind)) e.kind = "النوع غير صحيح"; if (!isDate(body.date)) e.date = "التاريخ مطلوب";
        if (!(Number(body.amount) > 0) || money(body.amount) > left(c) + 0.004) e.amount = `المبلغ يجب أن يكون بين 0 و ${left(c)}`;
        if (body.kind === "exp" && !EXP_CATS.includes(body.cat)) e.cat = "بند المصروف غير موجود";
        if (Object.keys(e).length) fail(e);
        c.settles.push({ id: id(), kind: body.kind, date: body.date, amount: money(body.amount), cat: body.kind === "ret" ? "" : body.cat, note: str(body.note), file: checkFile(body.file), by: user.id });
        c.updatedAt = now(); return [201, c];
      }
      if (method === "DELETE" && sid) { find(c.settles, sid); c.settles = c.settles.filter(x => x.id !== sid); c.updatedAt = now(); return [200, c]; }
    }
  }
  if (res === "journal") {
    need(user, "acct");
    if (method === "GET" && !rid) return [200, { items: [...O.journal].sort((a, b) => a.no - b.no) }];
    if (method === "POST" && !rid) { const j = Object.assign({ id: id(), no: nextNo(O.journal) }, vJournal(body), { by: user.id, at: now(), updatedAt: now() }); O.journal.push(j); return [201, j]; }
    if (method === "PUT" && rid) { const j = find(O.journal, rid); Object.assign(j, vJournal(body), { by: user.id, updatedAt: now() }); return [200, j]; }
    if (method === "DELETE" && rid) { find(O.journal, rid); O.journal = O.journal.filter(x => x.id !== rid); return [204]; }
  }
  if (res === "disbursements") {
    const L = O.disbursements, canAll = (PERM[user.role] || []).includes("pay");
    if (method === "GET" && !rid) { need(user, "reqs"); return [200, { items: (canAll ? L : L.filter(r => r.by === user.id)).slice().sort((a, b) => b.at.localeCompare(a.at)) }]; }
    if (method === "GET" && rid) { need(user, "reqs"); const r = find(L, rid); if (!canAll && r.by !== user.id) throw new HttpError(404, "لم نجد السجل المطلوب"); return [200, r]; }
    if (method === "POST" && !rid) {
      need(user, "reqs"); const e = {};
      if (!(Number(body.amount) > 0)) e.amount = "المبلغ يجب أن يكون أكبر من صفر";
      if (!EXP_CATS.includes(body.cat)) e.cat = "بند المصروف غير موجود";
      if (!str(body.purpose)) e.purpose = "اكتب الغرض والتفاصيل";
      if (Object.keys(e).length) fail(e);
      const r = { id: id(), no: nextNo(L), by: user.id, at: now(), updatedAt: now(), amount: money(body.amount), cc: str(body.cc), cat: body.cat, purpose: str(body.purpose, 2000), file: checkFile(body.file), status: "submitted", trail: [] };
      L.push(r); return [201, r];
    }
    if (method === "POST" && rid && sub === "actions") {
      const r = find(L, rid), act = body.action, note = str(body.note, 500);
      const FLOW = { approve: ["submitted", "approved", "pay", "اعتمد الطلب"], return: ["submitted", "returned", "pay", "أعاد الطلب للاستكمال"], reject: ["submitted", "rejected", "pay", "رفض الطلب"], resubmit: ["returned", "submitted", "reqs", "أعاد إرسال الطلب"] };
      const f = FLOW[act]; if (!f) fail({ action: "إجراء غير معروف" });
      need(user, f[2]);
      if (act === "resubmit" && r.by !== user.id) throw new HttpError(403, "إعادة الإرسال لصاحب الطلب فقط");
      if ((act === "return" || act === "reject") && !note) fail({ note: "اكتب الملاحظة" });
      if (r.status !== f[0]) throw new HttpError(409, "تغيّرت حالة الطلب قبل قليل. حدّثنا البيانات");
      r.status = f[1]; r.updatedAt = now(); r.trail.push({ at: now(), by: user.id, a: f[3], note }); return [200, r];
    }
  }
  throw new HttpError(404, "الرابط غير موجود");
}

/* ---------- باقي أقسام النظام الداخلي ---------- */
const has = (u, p) => (PERM[u.role] || []).includes(p);
const staffOnly = u => { if (u.role === "pm") throw new HttpError(403, "هذا القسم لفريق الجمعية فقط"); };
const visibleMsg = (m, u) => has(u, "team") || m.from === u.id || m.to === "u:" + u.id || m.to === "r:" + u.role || (m.thread || []).some(t => t.by === u.id);
const visibleRoom = (room, u) => room === "general" || (/^dm:/.test(room) && room.slice(3).split("|").includes(u.id));
async function internal(method, parts, body, user, q) {
  const O = org(parts[1]), [, , res, a, b, c] = parts;
  // 1) الأقسام
  if (res === "modules") {
    staffOnly(user);
    if (method === "GET" && !a) {
      let since = {}; try { since = q.since ? JSON.parse(q.since) : {}; } catch { fail({ since: "صيغة غير صحيحة" }); }
      const out = {}; Object.keys(MODULES).forEach(k => { const m = O.modules[k]; if (m && m.version > (Number(since[k]) || 0)) out[k] = m; });
      return [200, { modules: out }];
    }
    if (!MODULES[a]) throw new HttpError(404, "القسم غير موجود");
    const cur = O.modules[a] || { version: 0, data: null };
    if (method === "GET") return [200, cur];
    if (method === "PUT") {
      const need = MODULES[a]; if (need === "@setup" ? !["owner", "manager"].includes(user.role) : !has(user, need)) throw new HttpError(403, "هذا الإجراء خارج صلاحيات دورك");
      if (body.data === undefined) fail({ data: "البيانات مطلوبة" });
      if (JSON.stringify(body.data).length > 2 * 1048576) throw new HttpError(413, "حجم القسم كبير، صدّر القديم واحذفه");
      if (Number(body.version) !== cur.version) return [409, { message: "عدّل زميلك هذا القسم قبل قليل", current: cur }];
      O.modules[a] = { version: cur.version + 1, data: body.data, updatedAt: now(), updatedBy: user.id };
      return [200, { version: O.modules[a].version }];
    }
  }
  // 2) سجل الأنشطة
  if (res === "activity") {
    staffOnly(user);
    if (method === "GET") { if (!has(user, "log")) throw new HttpError(403, "هذا الإجراء خارج صلاحيات دورك"); return [200, { items: O.activity.slice(0, Math.min(Number(q.limit) || 300, 1000)) }]; }
    if (method === "POST") { const label = str(body.label, 300); if (!label) fail({ label: "مطلوب" }); const e = { id: id(), at: now(), by: user.id, role: user.role, a: label }; O.activity.unshift(e); O.activity.length = Math.min(O.activity.length, 5000); return [201, e]; }
  }
  // 3) المراسلات
  if (res === "messages") {
    staffOnly(user);
    if (method === "GET" && !a) return [200, { items: O.messages.filter(m => visibleMsg(m, user)) }];
    if (method === "POST" && !a) {
      if (!has(user, "msgs")) throw new HttpError(403, "هذا الإجراء خارج صلاحيات دورك");
      const e = {}; if (!/^(u|r):.+/.test(body.to || "")) e.to = "اختر المرسَل إليه"; if (!str(body.subject)) e.subject = "اكتب الموضوع"; if (Object.keys(e).length) fail(e);
      const m = { id: id(), kind: str(body.kind, 30) || "رسالة", from: user.id, to: body.to, subject: str(body.subject, 200), body: str(body.body, 5000), due: isDate(body.due) ? body.due : "", file: checkFile(body.file), status: "جديد", at: now(), updatedAt: now(), thread: [] };
      O.messages.unshift(m); return [201, m];
    }
    const m = find(O.messages, a); if (!visibleMsg(m, user)) throw new HttpError(404, "لم نجد السجل المطلوب");
    if (method === "POST" && b === "thread") {
      if (body.type === "forward") { if (!/^(u|r):.+/.test(body.to || "")) fail({ to: "اختر المرسَل إليه" }); m.thread.push({ at: now(), by: user.id, t: "ترحيل", to: body.to, body: str(body.body, 5000) }); m.to = body.to; m.status = "جديد"; }
      else { if (!str(body.body)) fail({ body: "اكتب الرد" }); m.thread.push({ at: now(), by: user.id, t: "رد", body: str(body.body, 5000) }); }
      m.updatedAt = now(); return [200, m];
    }
    if (method === "PATCH") { if (!MSG_ST.includes(body.status)) fail({ status: "حالة غير معروفة" }); m.status = body.status; m.updatedAt = now(); return [200, m]; }
  }
  // 4) المحادثة
  if (res === "chat") {
    staffOnly(user); if (!has(user, "chat")) throw new HttpError(403, "هذا الإجراء خارج صلاحيات دورك");
    if (method === "GET") return [200, { items: O.chat.filter(m => visibleRoom(m.room, user) && (!q.since || m.at > q.since)) }];
    if (method === "POST") {
      const room = String(body.room || "general"); if (!visibleRoom(room, user)) fail({ room: "غرفة غير صحيحة" });
      if (!str(body.text) && !body.file) fail({ text: "اكتب رسالة" });
      const m = { id: id(), room, by: user.id, at: now(), text: str(body.text, 4000), file: checkFile(body.file) }; O.chat.push(m); return [201, m];
    }
  }
  // 5) قناة مدراء المشاريع
  if (res === "pm-channel") {
    const pm = user.role === "pm"; if (!pm && !has(user, "chan")) throw new HttpError(403, "هذا الإجراء خارج صلاحيات دورك");
    if (method === "GET" && !a) {
      if (!pm) return [200, { items: O.chan }];
      const pmap = (O.modules["project-managers"] || {}).data || {}, plans = (O.modules.plans || {}).data || {};
      const projects = Object.keys(pmap).filter(p => pmap[p] === user.id), P = {}; projects.forEach(p => P[p] = plans[p] || []);
      return [200, { items: O.chan.filter(it => it.pm === user.id), projects, plans: P }];
    }
    if (method === "PUT" && a === "items" && b) {
      if (pm && body.pm !== user.id) throw new HttpError(403, "تقدر ترسل لمشاريعك فقط");
      if (!["msg", "custody", "report"].includes(body.type)) fail({ type: "نوع غير معروف" });
      if (body.type === "custody" && !(Number(body.amount) > 0)) fail({ amount: "اكتب مبلغ العهدة" });
      const old = O.chan.find(x => x.id === b), it = Object.assign({}, body, { id: b, updatedAt: now() });
      if (!old) { it.by = user.id; it.at = now(); O.chan.push(it); } else Object.assign(old, it, { by: old.by, at: old.at });
      return [200, old || it];
    }
  }
  throw new HttpError(404, "الرابط غير موجود");
}

/* ---------- الخادم ---------- */
function readBody(req) { return new Promise((ok, no) => { const c = []; let n = 0; req.on("data", d => { n += d.length; if (n > 25 * 1048576) { no(new HttpError(413, "حجم الملف أكبر من المسموح")); req.destroy(); } else c.push(d); }); req.on("end", () => ok(Buffer.concat(c))); req.on("error", no); }); }
function parseUpload(buf, ct) {
  const b = (ct.match(/boundary=(?:"([^"]+)"|([^;]+))/) || [])[1] || (ct.match(/boundary=([^;]+)/) || [])[1];
  if (!b) throw new HttpError(400, "الطلب غير صحيح");
  const s = buf.toString("latin1"), part = s.split("--" + b).find(p => /name="file"/.test(p));
  if (!part) fail({ file: "اختر ملفاً" });
  const [head, ...rest] = part.split("\r\n\r\n"), data = Buffer.from(rest.join("\r\n\r\n").replace(/\r\n$/, ""), "latin1");
  const name = Buffer.from((head.match(/filename="([^"]*)"/) || [])[1] || "file", "latin1").toString("utf8"), type = ((head.match(/Content-Type:\s*([^\r\n]+)/i) || [])[1] || "application/octet-stream").trim();
  if (!/^(application\/pdf|image\/(png|jpeg|webp)|text\/(csv|plain))$/.test(type)) fail({ file: "النوع غير مسموح: PDF أو صور أو CSV أو نص" });
  const fid = id(); files.set(fid, { name, type, data });
  return { id: fid, name, type, size: data.length, url: `http://localhost:${PORT}${PREFIX}/files/${fid}` };
}
/* المستخدم: في الخادم الحقيقي يُقرأ من التوكن. هنا: X-Rawaq-Role (افتراضياً owner) */
function userOf(req) {
  const role = String(req.headers["x-rawaq-dev-role"] || req.headers["x-rawaq-role"] || "owner");
  return { id: String(req.headers["x-rawaq-dev-user"] || req.headers["x-rawaq-user"] || "u-" + role), role: PERM[role] ? role : "owner" };
}

http.createServer(async (req, res) => {
  const origin = req.headers.origin || "*";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept, Accept-Language, X-Rawaq-Role, X-Rawaq-User, X-Rawaq-Dev-Role, X-Rawaq-Dev-User");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, "http://x"), send = (st, data) => { if (data === undefined) { res.writeHead(st); return res.end(); } res.writeHead(st, { "Content-Type": "application/json; charset=utf-8" }); res.end(JSON.stringify(data)); };
  try {
    if (!url.pathname.startsWith(PREFIX + "/")) throw new HttpError(404, "الرابط غير موجود");
    const parts = url.pathname.slice(PREFIX.length + 1).split("/").filter(Boolean).map(decodeURIComponent);
    if (parts[0] === "files" && parts[1] && req.method === "GET") { const f = files.get(parts[1]); if (!f) throw new HttpError(404, "الملف غير موجود"); res.writeHead(200, { "Content-Type": f.type, "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(f.name)}` }); return res.end(f.data); }
    if (process.env.DELAY) await new Promise(r => setTimeout(r, Number(process.env.DELAY)));
    if (process.env.FAIL && url.pathname.endsWith(process.env.FAIL)) throw new HttpError(500, "خطأ تجريبي من الخادم");
    const raw = ["POST", "PUT", "PATCH"].includes(req.method) ? await readBody(req) : null;
    const ct = String(req.headers["content-type"] || "");
    let body = {};
    if (raw && ct.startsWith("multipart/form-data")) body = parseUpload(raw, ct);
    else if (raw && raw.length) { try { body = JSON.parse(raw.toString("utf8")); } catch { throw new HttpError(400, "JSON غير صحيح"); } }
    const [st, data] = await route(req.method, parts, body, userOf(req), Object.fromEntries(url.searchParams));
    send(st, data);
  } catch (e) {
    if (e instanceof HttpError) send(e.status, { message: e.message, ...(e.errors ? { errors: e.errors } : {}) });
    else { console.error(e); send(500, { message: "حدث خطأ في الخادم" }); }
  }
  console.log(new Date().toLocaleTimeString(), req.method, url.pathname, res.statusCode);
}).listen(PORT, () => console.log(`رواق · خادم المالية التجريبي: http://localhost:${PORT}${PREFIX}`));
