/* رواق · src/erp/finance-api.js — المالك: الشخص الثاني */
/* ---------- finance & accounting data service ----------
   كل قراءة وكتابة لبيانات المالية والمحاسبة وطلبات الصرف تمر من هنا.
   - بدون خادم (API.enabled = false): يشتغل على البيانات المحلية ويحفظ بـ saveOrg مثل قبل.
   - مع خادم: يحمّل البيانات من REST API ويرسل كل تعديل له. العقد الكامل في docs/api/finance.md
   الشاشات تقرأ من نفس الأماكن دائماً (state.erp.fin و state.org.acct و state.org.reqs)،
   فالخدمة تعبّيها من الخادم وتحدّثها بعد كل عملية. */
const FIN_COLL={rcv:"receipts",pay:"payments",cus:"custody",jr:"journal"};
const FIN_NAME={rcv:"سند قبض",pay:"سند صرف",cus:"عهدة",jr:"قيد يومية"};
const REQ_ACTIONS={ok:"approve",ret2:"return",rej2:"reject",resub:"resubmit"};
const Fin={
  status:"idle", error:null, org:"",
  get remote(){ return API.enabled; },
  base(){ return API.org()+"/finance"; },
  items:r=>Array.isArray(r)?r:(r&&Array.isArray(r.items)?r.items:[]),
  /* سجل نشاط محلي فقط: في وضع الخادم، الخادم هو اللي يسجّل التدقيق */
  log(label){ state.org.log.unshift({id:rid(),at:nowIso(),by:actorId(),role:myRole()||"",a:label}); if(state.org.log.length>500) state.org.log.length=500; },
  async commit(label){ return saveOrg(label); },

  /* ---------- التحميل ---------- */
  ensure(){ if(!this.remote) return; const id=(mySite()||{})._id||""; if(this.org!==id){ this.org=id; this.status="idle"; } if(this.status==="idle") this.load(); },
  async load(){
    if(!this.remote) return;
    this.status="loading"; this.error=null; const b=this.base();
    try{
      /* يطلب بس اللي يسمح فيه دور المستخدم، والباقي يبقى فاضي */
      const want=(perm,p)=>can(perm)?API.get(b+"/"+p):Promise.resolve(null);
      const [tx,op,rc,py,cu,jr,rq]=await Promise.all([want("fin","transactions"),want("fin","opening"),want("acct","receipts"),want("acct","payments"),want("acct","custody"),want("acct","journal"),want("reqs","disbursements")]);
      state.erp.fin.tx=this.items(tx); state.erp.fin.opening=Object.assign({amount:0,date:"",bank:""},op||{});
      Object.assign(state.org.acct,{receipts:this.items(rc),payments:this.items(py),custody:this.items(cu),journal:this.items(jr)});
      state.org.reqs=this.items(rq); syncTx(); this.status="ready";
    }catch(e){ this.status="error"; this.error=e; }
    softRefresh();
  },
  /* يرجع HTML لحالة التحميل أو الخطأ، أو "" إذا البيانات جاهزة */
  gate(){
    if(!this.remote) return "";
    this.ensure();
    if(this.status==="error") return `<div class="erp-sec"><div class="notice" role="alert"><b>تعذّر تحميل البيانات المالية.</b> ${esc(this.error&&this.error.message||"")}</div><div class="chips"><button class="btn primary" data-finretry>إعادة المحاولة</button></div></div>`;
    if(this.status!=="ready") return `<div class="erp-sec" aria-busy="true"><p class="muted">جارٍ تحميل البيانات المالية…</p><div class="skel"></div><div class="skel"></div><div class="skel short"></div></div>`;
    return "";
  },
  /* يشغّل عملية ويعرض خطأها: رسالة + أخطاء الحقول تحت النموذج. يرجع النتيجة أو null */
  async run(fn,{form,fields}={}){
    try{ return await fn(); }
    catch(e){
      if(!(e instanceof API.ApiError)) throw e;
      toast(e.message); if(form) showFieldErrors(form,e,fields);
      if(e.status===409||e.status===404) this.load();
      return null;
    }
  },

  /* ---------- العمليات المالية المباشرة ---------- */
  async addTx(rec,label){
    if(this.remote){ const r=await API.post(this.base()+"/transactions",rec); state.erp.fin.tx.push(r); }
    else state.erp.fin.tx.push(Object.assign({id:rid()},rec));
    return this.commit(label||("تسجيل "+(rec.type==="in"?"إيراد":"مصروف")+": "+rec.cat+" "+sar(rec.amount)));
  },
  /* استيراد دفعة وحدة: كلها تنحفظ أو ولا وحدة */
  async importTx(list){
    let added;
    if(this.remote){ added=this.items(await API.post(this.base()+"/transactions/bulk",{items:list},{timeout:120000})); }
    else added=list.map(t=>Object.assign({id:rid()},t));
    state.erp.fin.tx.push(...added);
    return (await this.commit(`استيراد ${added.length} عملية مالية من Excel`))?added.length:0;
  },
  async delTx(id){
    if(this.remote) await API.del(this.base()+"/transactions/"+encodeURIComponent(id));
    state.erp.fin.tx=state.erp.fin.tx.filter(x=>x.id!==id);
    return this.commit("حذف سجل من المالية");
  },
  /* الرصيد الافتتاحي: في الوضع المحلي يُحفظ مع إعداد النظام (finishSetup) */
  async setOpening(op){
    const v={amount:Number(op.amount)||0,date:op.date||"",bank:op.bank||""};
    state.erp.fin.opening=this.remote?Object.assign(v,await API.put(this.base()+"/opening",v)||{}):v;
    return true;
  },

  /* ---------- السندات والعهد والقيود ---------- */
  /* kind: rcv | pay | cus | jr. يرجع السجل المحفوظ أو null */
  async saveVoucher(kind,id,data,{reqId}={}){
    const A=state.org.acct, key=FIN_COLL[kind], list=A[key];
    let rec;
    if(this.remote){
      const body=Object.assign({},data); if(reqId&&kind==="pay") body.disbursementId=reqId;
      const p=this.base()+"/"+key;
      rec=id?await API.put(p+"/"+encodeURIComponent(id),body):await API.post(p,body);
      const i=list.findIndex(x=>x.id===rec.id); if(i>=0) list[i]=rec; else list.push(rec);
      if(reqId){ const r=await API.get(this.base()+"/disbursements/"+encodeURIComponent(reqId)); this.putReq(r); }
    } else {
      const stamp={by:meId(),updatedAt:nowIso()};
      if(id){ rec=list.find(x=>x.id===id); if(!rec) return null; Object.assign(rec,data,stamp); }
      else { rec=Object.assign({id:rid(),no:nextNo(list),at:nowIso()},kind==="cus"?{settles:[]}:{},data,stamp); list.push(rec); }
      if(reqId){ const r=state.org.reqs.find(x=>x.id===reqId); if(r){ rec.reqNo=r.no; r.status="paid"; r.payNo="ص-"+rec.no; r.updatedAt=nowIso(); r.trail=(r.trail||[]).concat([{at:nowIso(),by:meId(),a:"صرف الطلب بسند صرف ص-"+rec.no}]); } }
    }
    if(kind==="rcv"&&rec.cat==="تبرعات"&&rec.party) ensureDonor(rec.party);
    syncTx();
    const what=kind==="jr"?`قيد يومية: ${rec.desc} (${sar((rec.lines||[]).reduce((a,l)=>a+(+l.dr||0),0))})`:`${FIN_NAME[kind]} رقم ${rec.no}: ${rec.party} (${sar(rec.amount)})`;
    const ok=await this.commit(`${id?"تعديل":kind==="jr"?"إضافة":"إصدار"} ${what}`);
    return ok?rec:null;
  },
  async delVoucher(kind,id){
    const A=state.org.acct, key=FIN_COLL[kind], rec=A[key].find(x=>x.id===id);
    if(this.remote) await API.del(this.base()+"/"+key+"/"+encodeURIComponent(id));
    A[key]=A[key].filter(x=>x.id!==id); syncTx();
    return this.commit(`حذف ${FIN_NAME[kind]} رقم ${rec?rec.no:""}`);
  },
  async settle(cid,data){
    const A=state.org.acct, c=A.custody.find(x=>x.id===cid); if(!c) return false;
    if(this.remote){ const u=await API.post(this.base()+"/custody/"+encodeURIComponent(cid)+"/settlements",data); Object.assign(c,u); }
    else c.settles=(c.settles||[]).concat([Object.assign({id:rid(),by:meId()},data)]);
    syncTx();
    return this.commit(`${data.kind==="ret"?"إعادة متبقي":"تسوية"} العهدة ع-${c.no} (${sar(data.amount)})`);
  },
  async delSettle(cid,sid){
    const c=state.org.acct.custody.find(x=>x.id===cid); if(!c) return false;
    if(this.remote){ const u=await API.del(this.base()+"/custody/"+encodeURIComponent(cid)+"/settlements/"+encodeURIComponent(sid)); if(u) Object.assign(c,u); else c.settles=(c.settles||[]).filter(x=>x.id!==sid); }
    else c.settles=(c.settles||[]).filter(x=>x.id!==sid);
    syncTx();
    return this.commit("حذف تسوية من العهدة ع-"+c.no);
  },

  /* ---------- طلبات الصرف ---------- */
  putReq(r){ if(!r) return; const L=state.org.reqs, i=L.findIndex(x=>x.id===r.id); if(i>=0) L[i]=r; else L.unshift(r); },
  async createReq(data){
    let r;
    if(this.remote){ r=await API.post(this.base()+"/disbursements",data); this.putReq(r); }
    else { const R=state.org.reqs; r=Object.assign({id:rid(),no:nextNo(R),by:meId(),at:nowIso(),updatedAt:nowIso(),status:"submitted",trail:[]},data); R.unshift(r); }
    return (await this.commit(`رفع طلب صرف رقم ${r.no} بمبلغ ${sar(r.amount)}`))?r:null;
  },
  /* act: ok | ret2 | rej2 | resub */
  async reqAction(id,act,note){
    const r=(state.org.reqs||[]).find(x=>x.id===id); if(!r) return false;
    const label={ok:"اعتمد الطلب",ret2:"أعاد الطلب للاستكمال",rej2:"رفض الطلب",resub:"أعاد إرسال الطلب"}[act];
    if(this.remote){ this.putReq(await API.post(this.base()+"/disbursements/"+encodeURIComponent(id)+"/actions",{action:REQ_ACTIONS[act],note:note||""})); }
    else {
      r.status={ok:"approved",ret2:"returned",rej2:"rejected",resub:"submitted"}[act];
      r.trail=(r.trail||[]).concat([{at:nowIso(),by:meId(),a:label,note:note||""}]); r.updatedAt=nowIso();
    }
    return this.commit(`طلب صرف رقم ${r.no}: ${label}`);
  },

  /* ---------- المرفقات ---------- */
  async upload(file){ const f=await API.upload(file); return {fileId:f.id,name:f.name||file.name,url:f.url||"",type:f.type||file.type,size:f.size||file.size}; },
};
