/* npm run check — يفحص أخطاء الكتابة في كل ملف، ويحدد الملف والسطر */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { APP, GALLERY } from "../src/order.js";

const root = path.join(import.meta.dirname, "..");
let bad = 0;

for (const [name, files] of [["المنصة", APP], ["دليل المكونات", GALLERY]]) {
  for (const f of files) {
    if (!fs.existsSync(path.join(root, "src", f))) { console.error(`✗ ملف غير موجود: src/${f} (موجود في src/order.js)`); bad++; }
  }
  // نفس الدمج اللي يسويه vite.config.js، مع خريطة سطر ← ملف
  let code = '(function(){"use strict";\n', map = [];
  for (const f of files) {
    const p = path.join(root, "src", f); if (!fs.existsSync(p)) continue;
    const start = code.split("\n").length; code += fs.readFileSync(p, "utf8") + "\n";
    map.push([start, f]);
  }
  code += "})();";
  try { new vm.Script(code, { filename: "bundle.js" }); console.log(`✓ ${name}: ${files.length} ملف، بدون أخطاء`); }
  catch (e) {
    bad++;
    const line = +(String(e.stack).match(/bundle\.js:(\d+)/) || [])[1] || 0;
    const [start, f] = map.filter(([s]) => s <= line).pop() || [1, "?"];
    console.error(`✗ ${name}: ${e.message}\n   الملف: src/${f}  السطر: ${line - start + 1}`);
  }
}
// ملفات js في src/ مو مضافة للترتيب
const listed = new Set([...APP, ...GALLERY, "order.js"]);
for (const dir of ["core", "ui", "public", "admin", "erp"]) {
  for (const f of fs.readdirSync(path.join(root, "src", dir))) {
    if (f.endsWith(".js") && !listed.has(`${dir}/${f}`)) console.warn(`! src/${dir}/${f} مو مضاف في src/order.js، فما راح يشتغل`);
  }
}
process.exit(bad ? 1 : 0);
