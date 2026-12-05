/* رواق · src/admin/monitor.js — المالك: الشخص الأول */
/* ---------- platform monitoring (admin) ---------- */
const mon={pings:[],ok:0,fail:0,last:0,timer:null,tick:0};
function apiOk(){ mon.ok++; } function apiFail(){ mon.fail++; }
async function pingDb(){ const t0=performance.now();
  try{ if(state.mode==="db") await db.doc("review/__ping").get(); else await new Promise(r=>setTimeout(r,25+Math.random()*45));
    mon.pings.push(Math.round(performance.now()-t0)); mon.ok++; }catch(_){ mon.pings.push(null); mon.fail++; }
  if(mon.pings.length>30) mon.pings.shift(); mon.last=Date.now(); paintMon(); }
function startMon(){ if(mon.timer) return; pingDb();
  mon.timer=setInterval(()=>{ if(state.view!=="verify"||state.vtab!=="monitor"){ clearInterval(mon.timer); mon.timer=null; return; }
    mon.tick++; if(mon.tick%5===0) pingDb(); else { const a=$("#mon-age"); if(a) a.textContent=String(Math.max(0,Math.round((Date.now()-mon.last)/1000))); } },1000); }
function monHtml(){
  const P=mon.pings.filter(x=>x!==null), last=P.at(-1), avg=P.length?Math.round(P.reduce((a,b)=>a+b,0)/P.length):0, mx=Math.max(1,...P), tot=mon.ok+mon.fail, rate=tot?Math.round(mon.ok/tot*1000)/10:100;
  const pend=state.sites.filter(isNew).length, unpaid=state.sites.filter(x=>planKey(x)!=="free"&&!planActive(x)).length, leads=state.leads.filter(l=>l.status!=="done").length;
  const bars=mon.pings.map((v,i)=>{ const h=v===null?100:Math.max(4,Math.round(v/mx*100)); return `<i style="height:${h}%;${v===null?"background:var(--danger)":""}" title="${v===null?"فشل":v+" ms"}"></i>`; }).join("");
  const age=mon.last?Math.round((Date.now()-mon.last)/1000):0;
  return `<div class="kpis"><div class="kpi"><b>${state.sites.length}</b><span>جمعية مسجلة</span></div><div class="kpi"><b>${state.sites.filter(s=>reviewOf(s).verified).length}</b><span>موثّقة</span></div>
      <div class="kpi ${pend?"neg":""}"><b>${pend}</b><span>بانتظار التوثيق</span></div><div class="kpi ${unpaid?"neg":""}"><b>${unpaid}</b><span>اشتراك بانتظار التفعيل</span></div><div class="kpi"><b>${leads}</b><span>طلب مؤسسة مفتوح</span></div></div>
    <div class="two-col"><div class="boxed"><div class="sec-title"><h3>زمن استجابة قاعدة البيانات</h3><span class="chip ${rate>=99?"ok":rate>=90?"warn":"bad"}">نجاح ${rate}%</span></div>
      <div class="meta" style="margin-bottom:10px"><span>آخر قياس <b class="num">${last??"—"} ms</b></span><span>المتوسط <b class="num">${avg} ms</b></span><span>الأعلى <b class="num">${P.length?mx:0} ms</b></span><span>الطلبات <b class="num">${tot}</b></span></div>
      <div class="spark" aria-label="آخر ${mon.pings.length} قياساً">${bars}</div>
      <p class="hint">يُقاس كل 5 ثوانٍ. آخر قياس قبل <b id="mon-age">${age}</b> ث.${state.mode==="db"?"":" في وضع المعاينة القياسات تجريبية."}</p></div>
    <div class="boxed"><div class="sec-title"><h3>آخر إجراءات الإدارة</h3><button class="btn sm" data-xlsx="adminlog">تصدير Excel</button></div>${adminLogTable(8)}</div></div>`;
}
function adminLogRows(){ return Object.entries(state.reviews).filter(([k,v])=>v&&v.updatedAt).map(([k,v])=>{ const s=state.sites.find(x=>x._id===k)||{};
  const what=[v.verified?"موثّقة":v.rejected?"طُلب استكمال":"قيد المراجعة",v.planActive?"اشتراك مفعّل":"",v.domainStatus==="connected"?"نطاق مربوط":""].filter(Boolean).join(" · ");
  return {at:v.updatedAt,org:s.name||k,what,note:v.note||"",by:v.by||""}; }).sort((a,b)=>b.at.localeCompare(a.at)); }
function adminLogTable(n){ const rows=adminLogRows().slice(0,n);
  return rows.length?`<div class="tbl-wrap"><table><thead><tr><th>الوقت</th><th>الجمعية</th><th>الحالة بعد الإجراء</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="num">${esc(r.at.slice(0,16).replace("T"," "))}</td><td>${esc(r.org)}</td><td>${esc(r.what)}${r.note?`<br><span class="muted" style="font-size:12.5px">${esc(r.note)}</span>`:""}</td></tr>`).join("")}</tbody></table></div>`
    :`<p class="muted" style="font-size:13.5px">تظهر هنا إجراءات التوثيق وتفعيل الاشتراكات فور تنفيذها.</p>`; }
function paintMon(){ const b=$("#mon-box"); if(b) b.innerHTML=monHtml(); }
