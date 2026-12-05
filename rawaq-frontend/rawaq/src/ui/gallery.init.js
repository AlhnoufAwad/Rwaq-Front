/* رواق · src/ui/gallery.init.js — تشغيل صفحة دليل المكونات فقط (لا يدخل في المنصة) */
const state = {};
function render(){}
applyLang(); trDom(document.body); trObs.observe(document.body,{childList:true,subtree:true,characterData:true});
addPdfBtns(document);
document.getElementById("lang-sel").addEventListener("change", e => setLang(e.target.value));
document.getElementById("g-toast").addEventListener("click", () => toast("تم الحفظ"));
