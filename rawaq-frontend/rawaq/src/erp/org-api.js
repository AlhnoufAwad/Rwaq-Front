/* رواق · src/erp/org-api.js — المالك: الشخص الثاني */
/* ---------- internal system data service (all modules except finance) ----------
   يشتغل فقط إذا انضبط عنوان الخادم (API.enabled). العقد الكامل: docs/api/internal.md
   ثلاث طرق تخزين حسب طبيعة القسم:
   1) أقسام «مستندات»: كل قسم JSON واحد برقم نسخة (version). نرسل القسم كامل إذا تغيّر،
      وإذا عدّله زميل بنفس الوقت (409) ندمج التعديلين تلقائياً بـ merge3 ونعيد الإرسال.
   2) المراسلات والمحادثة: سجلات فردية، والخادم يرجّع لكل مستخدم اللي يخصه فقط.
   3) قناة مدراء المشاريع: سجلات فردية، ومدير المشروع الخارجي يشوف مشاريعه فقط.
   الشاشات ما تتغير: تقرأ من state.erp و state.org و state.chat و state.chan مثل قبل. */
const ORG_MODS={
  "people":          [()=>state.erp.people, v=>{ state.erp.people=Object.assign(erpBlank().people,v||{}); }],
  "projects":        [()=>state.erp.proj,   v=>{ state.erp.proj=Object.assign(erpBlank().proj,v||{}); }],
  "meetings":        [()=>state.erp.meet,   v=>{ state.erp.meet=Object.assign(erpBlank().meet,v||{}); }],
  "donors":          [()=>state.erp.donors, v=>{ state.erp.donors=Object.assign({list:[]},v||{}); }],
  "settings":        [()=>state.erp.cfg,    v=>{ state.erp.cfg=Object.assign(erpBlank().cfg,v||{}); }],
  "plans":           [()=>state.org.plans,  v=>{ state.org.plans=v||{}; }],
  "project-files":   [()=>state.org.pfiles, v=>{ state.org.pfiles=v||{}; }],
  "project-managers":[()=>state.org.pmap,   v=>{ state.org.pmap=v||{}; }],
  "tasks":           [()=>state.org.tasks,  v=>{ state.org.tasks=v||[]; }],
  "events":          [()=>state.org.events, v=>{ state.org.events=v||[]; }],
  "documents":       [()=>state.org.sdocs,  v=>{ state.org.sdocs=v||[]; }],
  "governance":      [()=>state.org.gov,    v=>{ state.org.gov=Object.assign({policies:{}},v||{}); }],
  "staff-profiles":  [()=>state.org.hr,     v=>{ state.org.hr=v||{}; }],
  "content-reviews": [()=>state.org.proposals,v=>{ state.org.proposals=v||[]; }],
};
const OrgApi={
  status:"idle", error:null, org:"", ver:{}, base:{}, timer:null, chatAt:"", busy:false,
  get on(){ return API.enabled; },
  p(path){ return API.org()+path; },
  snap(k){ return JSON.stringify(ORG_MODS[k][0]()); },

  /* ---------- التحميل ---------- */
  ensure(){ if(!this.on) return; const id=(mySite()||{})._id||""; if(this.org!==id){ this.org=id; this.status="idle"; this.ver={}; this.base={}; this.chatAt=""; } if(this.status==="idle") this.load(); },
  async load(){
    this.status="loading"; this.error=null;
    try{
      const pm=myRole()==="pm";
      const [mods,acts,msgs,chat,chan]=await Promise.all([
        pm?null:API.get(this.p("/modules")),
        pm||!can("log")?null:API.get(this.p("/activity"),{limit:300}),
        pm?null:API.get(this.p("/messages")),
        pm?null:API.get(this.p("/chat")),
        can("chan")||pm?API.get(this.p("/pm-channel")):null]);
      /* كل قسم ما رجع من الخادم (ما فيه صلاحية أو جمعية جديدة) يصير فاضي، فما تظهر بيانات تجريبية */
      const M=(mods&&mods.modules)||{};
      Object.keys(ORG_MODS).forEach(k=>{ const m=M[k]; ORG_MODS[k][1](m?m.data:undefined); this.ver[k]=m?m.version:0; this.base[k]=this.snap(k); });
      state.org.log=Fin.items(acts); state.org.msgs=Fin.items(msgs);
      state.chat=Fin.items(chat); this.chatAt=state.chat.reduce((a,m)=>(m.at||"")>a?m.at:a,"");
      this.putChan(chan);
      state.erpLoaded=true; this.status="ready"; this.poll();
    }catch(e){ this.status="error"; this.error=e; }
    softRefresh();
  },
  putChan(r){ state.chan=Fin.items(r).sort((a,b)=>(a.at||"").localeCompare(b.at||"")); state.chanReady=true;
    if(r&&r.projects){ state.chanProjects=r.projects; state.chanPlans=r.plans||{}; } },
  gate(){
    this.ensure();
    if(this.status==="error") return `<div class="erp-sec"><div class="notice" role="alert"><b>تعذّر تحميل بيانات الجمعية.</b> ${esc(this.error&&this.error.message||"")}</div><div class="chips"><button class="btn primary" data-orgretry>إعادة المحاولة</button></div></div>`;
    if(this.status!=="ready") return `<div class="erp-sec" aria-busy="true"><p class="muted">جارٍ تحميل بيانات الجمعية…</p><div class="skel"></div><div class="skel"></div><div class="skel short"></div></div>`;
    return "";
  },

  /* ---------- الحفظ (بديل saveOrg) ---------- */
  async save(label){
    if(this.status!=="ready"){ toast("انتظر حتى يكتمل تحميل بيانات الجمعية"); return false; }
    let ok=true;
    for(const k of Object.keys(ORG_MODS)){
      if(this.snap(k)===this.base[k]) continue;
      if(!(await this.putMod(k))) ok=false;
    }
    if(label&&ok&&myRole()!=="pm") API.post(this.p("/activity"),{label}).catch(()=>{});
    apiOk(); return ok;
  },
  async putMod(k,retry=true){
    try{ const r=await API.put(this.p("/modules/"+k),{version:this.ver[k]||0,data:ORG_MODS[k][0]()}); this.ver[k]=r.version; this.base[k]=this.snap(k); return true; }
    catch(e){
      if(e.status===409&&retry){
        /* زميل عدّل نفس القسم: ندمج تعديله مع تعديلنا ونعيد المحاولة مرة وحدة */
        let cur=e.body&&e.body.current; if(!cur){ try{ cur=await API.get(this.p("/modules/"+k)); }catch(_){ cur=null; } }
        if(cur){ const merged=merge3(JSON.parse(this.base[k]||"null"),ORG_MODS[k][0](),cur.data); ORG_MODS[k][1](merged); this.ver[k]=cur.version; return this.putMod(k,false); }
      }
      if(e instanceof API.ApiError){ toast(e.status===409?"عدّل زميلك نفس البيانات. حدّثناها لك، راجعها وأعد الحفظ":e.message); if(e.status===409||e.status===403) this.refreshMod(k); }
      else throw e;
      return false;
    }
  },
  async refreshMod(k){ try{ const r=await API.get(this.p("/modules/"+k)); ORG_MODS[k][1](r.data); this.ver[k]=r.version; this.base[k]=this.snap(k); softRefresh(); }catch(_){} },

  /* ---------- التحديث الدوري (ما يلمس أي قسم فيه تعديل ما انحفظ) ---------- */
  poll(){ clearInterval(this.timer); this.timer=setInterval(()=>this.tick(),15000); },
  async tick(){
    if(!this.on||this.status!=="ready"||this.busy||document.hidden||state.view!=="dash"||locked()) return;
    this.busy=true;
    try{
      const pm=myRole()==="pm", changed=[];
      if(!pm){
        const r=await API.get(this.p("/modules"),{since:JSON.stringify(this.ver)}), M=(r&&r.modules)||{};
        Object.entries(M).forEach(([k,m])=>{ if(!ORG_MODS[k]||m.version<=(this.ver[k]||0)||this.snap(k)!==this.base[k]) return; ORG_MODS[k][1](m.data); this.ver[k]=m.version; this.base[k]=this.snap(k); changed.push(k); });
        const c=Fin.items(await API.get(this.p("/chat"),{since:this.chatAt}));
        if(c.length){ const ids=new Set(state.chat.map(m=>m.id)); c.forEach(m=>{ if(!ids.has(m.id)) state.chat.push(m); }); state.chat.sort((a,b)=>(a.at||"").localeCompare(b.at||"")); this.chatAt=state.chat.reduce((a,m)=>(m.at||"")>a?m.at:a,""); changed.push("chat"); }
        state.org.msgs=Fin.items(await API.get(this.p("/messages")));
      }
      if(can("chan")||pm) this.putChan(await API.get(this.p("/pm-channel")));
      if(changed.includes("chat")&&state.dtab==="chat") paintChat(); else if(changed.length) softRefresh();
    }catch(_){} finally{ this.busy=false; }
  },

  /* ---------- المراسلات ---------- */
  putMsg(m){ const L=state.org.msgs, i=L.findIndex(x=>x.id===m.id); if(i>=0) L[i]=m; else L.unshift(m); return m; },
  async sendMsg(m){ return this.putMsg(await API.post(this.p("/messages"),{kind:m.kind,to:m.to,subject:m.subject,body:m.body,due:m.due,file:m.file})); },
  async replyMsg(id,body){ return this.putMsg(await API.post(this.p("/messages/"+encodeURIComponent(id)+"/thread"),{type:"reply",body})); },
  async forwardMsg(id,to,body){ return this.putMsg(await API.post(this.p("/messages/"+encodeURIComponent(id)+"/thread"),{type:"forward",to,body})); },
  async setMsgStatus(id,status){ return this.putMsg(await API.patch(this.p("/messages/"+encodeURIComponent(id)),{status})); },

  /* ---------- المحادثة ---------- */
  async sendChat(m){ const r=await API.post(this.p("/chat"),{room:m.room,text:m.text,file:m.file}); const i=state.chat.findIndex(x=>x.id===m.id); if(i>=0) state.chat[i]=r; else state.chat.push(r); if((r.at||"")>this.chatAt) this.chatAt=r.at; return r; },

  /* ---------- قناة مدراء المشاريع ---------- */
  async upsertChan(it){ const r=await API.put(this.p("/pm-channel/items/"+encodeURIComponent(it.id)),it); const i=state.chan.findIndex(x=>x.id===r.id); if(i>=0) state.chan[i]=r; else state.chan.push(r); return r; },
};
