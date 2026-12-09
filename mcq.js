/* الاختبار الرسمي (MCQ) — ينشره المشرف ويستلم النتائج.
   تُحمَّل بعد app.js وتعتمد عليه (S, act, render, esc, IC, rq, JH, ymd, fmtM, dls). الأسئلة من mcq.json ومن بنك الأسئلة داخل التطبيق.
   تحتاج جداول Supabase في ملف mcq.sql */
(()=>{
const MQV="5",LT=["أ","ب","ج","د","هـ","و"];
const hs=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)};
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(e){return d}},sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fdt=iso=>{const d=new Date(iso);return isNaN(d)?"":ymd(d)+" "+fmtM(d.getHours()*60+d.getMinutes())};
const fm=s=>{s=Math.max(0,s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+":":"")+String(m).padStart(h?2:1,"0")+":"+String(x).padStart(2,"0")};
const isAdm=()=>!!(S.me&&S.me.admin),hasTok=()=>typeof TOK!="undefined"&&!!TOK,sid=()=>String(S.me.id||S.me.u||S.me.n);
const homeIdle=()=>S.me&&S.tab=="home"&&(!S.mx||S.mx.step!="q");

/* ===== بنك الأسئلة: ملف mcq.json + ما يضيفه المشرف داخل التطبيق ===== */
let FB,DBB=[],BANK,DBT=0;
const norm=d=>{const out=[];((d&&d.subjects)||[]).forEach((s,si)=>{const id=String(s.id||"s"+si),nm=String(s.name||"أسئلة"),qs=[];(s.questions||[]).forEach(q=>{if(!q||typeof q.q!="string"||!q.q.trim()||!Array.isArray(q.o)||q.o.length<2||!Number.isInteger(q.a)||q.a<0||q.a>=q.o.length)return;qs.push({h:hs(nm+"|"+q.q),s:nm,q:q.q.trim(),o:q.o.map(String),a:q.a,e:q.e?String(q.e):"",fix:!!q.fix})});if(qs.length)out.push({id,name:nm,qs})});return out};
const rebuild=()=>{BANK=FB===undefined?undefined:[...(FB||[]),...DBB]};
const load=()=>{if(FB!==undefined)return;FB=null;rebuild();fetch("mcq.json?v="+MQV,{cache:"no-cache"}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{FB=norm(d)}).catch(()=>{FB=[]}).then(()=>{rebuild();if(S.me&&S.tab=="home")render()})};
addEventListener("online",()=>{if(FB&&!FB.length)FB=undefined});
const dbsLoad=force=>{if(!isAdm()||!hasTok())return;if(!force&&Date.now()-DBT<60000)return;DBT=Date.now();
 rq("/rest/v1/mcq_subjects?select=*&order=created_at.asc").then(r=>{const n=norm({subjects:(r||[]).map(x=>({id:x.id,name:x.name,questions:x.qs}))}).map(s=>({...s,db:true}));if(JSON.stringify(n)!=JSON.stringify(DBB)){DBB=n;rebuild();if(homeIdle())render()}}).catch(()=>{})};
const tot=()=>(BANK||[]).reduce((n,s)=>n+s.qs.length,0);
const scope=m=>m.sub=="all"?BANK:BANK.filter(s=>s.id==m.sub);

/* قارئ نص الأسئلة الملصوق: 1. السؤال / أ) خيار ✓ / الإجابة: ب / الشرح: ... */
const LM={"أ":0,"ا":0,"ب":1,"ج":2,"د":3,"ه":4,"هـ":4,"و":5,"a":0,"b":1,"c":2,"d":3,"e":4,"f":5};
const MK=/[✓✔☑✅]|\(\s*(?:صح|صحيحة|الصحيحة|correct)\s*\)/gi;
const parseQs=txt=>{const qs=[],errs=[];let c=null;
 const fin=()=>{if(!c)return;if(c.o.length<2)errs.push("السؤال "+c.n+": عدد الخيارات أقل من 2");else if(c.a==null)errs.push("السؤال "+c.n+": لم تُحدَّد الإجابة الصحيحة (علّمها بـ ✓)");else qs.push({q:c.q,o:c.o,a:c.a,e:c.e});c=null};
 for(let ln of String(txt||"").replace(/\r/g,"").split("\n")){ln=ln.replace(/\*\*/g,"").replace(/^\s*[-•▪●]\s+/,"").trim();if(!ln||/^#+\s?/.test(ln))continue;let m;
  if(c&&(m=ln.match(/^(?:الإجابة الصحيحة|الإجابة|الاجابة|الجواب|Answer|Ans)\s*[:：\-]\s*(هـ|[أابجدهوA-Fa-f])/i))){const i=LM[m[1].toLowerCase()];if(i!=null&&i<c.o.length)c.a=i;continue}
  if(c&&(m=ln.match(/^(?:الشرح|التوضيح|التفسير|السبب|Explanation)\s*[:：]\s*(.+)$/i))){c.e=m[1].trim();continue}
  if(/^(?:ملاحظة|Note)\s*[:：]/i.test(ln))continue;
  if((m=ln.match(/^(?:سؤال|س|Q)?\s*(\d+)\s*[\.\)\-–:：]\s*(.+)$/i))){fin();c={n:m[1],q:m[2].trim(),o:[],a:null,e:""};continue}
  if(c&&(m=ln.match(/^(هـ|[أابجدهوA-Fa-f])\s*[\)\.\-–:：]\s*(.+)$/))){let t=m[2],ok=MK.test(t);MK.lastIndex=0;t=t.replace(MK,"").trim();if(ok)c.a=c.o.length;c.o.push(t);continue}
  if(c&&!c.o.length)c.q+=" "+ln}
 fin();return{qs,errs}};

/* ===== حالة الاختبار والنتائج ===== */
let EX,EXT=0,RES=null,EXERR=0,TM=0;
const doneOf=id=>ld("mcqD:"+id,null),pctOf=r=>Math.round(r.score*100/(r.total||1));
const myDone=ex=>{const d=doneOf(ex.id),rt=(ex.retake||{})[sid()];return d&&rt&&rt!=(d.rk||0)?null:d};
const exSt=ex=>{if(!ex)return"none";if(ex.status!="open")return"closed";const n=Date.now();if(ex.opens_at&&n<new Date(ex.opens_at))return"soon";if(ex.closes_at&&n>new Date(ex.closes_at))return"ended";return"open"};
const dline=(ex,p)=>{const a=[];if(ex.dur&&p&&p.t0)a.push(p.t0+ex.dur*60000);if(ex.closes_at)a.push(new Date(ex.closes_at).getTime());return a.length?Math.min(...a):null};
const emsg=e=>{const m=String(e&&e.message||e||"");return/column|PGRST204/i.test(m)?"حدّث قاعدة البيانات: شغّل ملف mcq.sql مرة ثانية في Supabase":/mcq_|42P01|PGRST205|does not exist|schema cache/i.test(m)?"فعّل الاختبارات أولاً: شغّل ملف mcq.sql في Supabase":/401|403|row-level|permission|JWT/i.test(m)?"سجّل دخول المشرف بالبريد الإلكتروني ثم أعد المحاولة":"تعذّرت العملية: "+m.slice(0,120)};
const isCol=e=>/column|PGRST204/i.test(String(e&&e.message||e));
const rmQ=row=>sv("mcqQ",ld("mcqQ",[]).filter(x=>!(x.exam_id==row.exam_id&&x.student_id==row.student_id)));
const post=async row=>{const go=r=>rq("/rest/v1/mcq_results",{method:"POST",headers:{...JH,Prefer:"return=minimal"},body:JSON.stringify(r)});try{await go(row)}catch(e){if(row.answers&&isCol(e)){const r2={...row};delete r2.answers;await go(r2)}else throw e}};
const flushQ=()=>{ld("mcqQ",[]).forEach(row=>post(row).then(()=>rmQ(row)).catch(e=>{if(/23505|duplicate/i.test(String(e&&e.message)))rmQ(row)}))};
const armT=()=>{clearTimeout(TM);if(!EX)return;const n=Date.now(),t=[EX.opens_at,EX.closes_at].map(x=>x?new Date(x).getTime():0).filter(x=>x>n).sort((a,b)=>a-b)[0];if(t)TM=setTimeout(()=>{if(homeIdle())render();armT()},Math.min(t-n+800,2147e6))};
const exLoad=force=>{if(!S.me)return;if(!force&&Date.now()-EXT<45000)return;EXT=Date.now();
 rq("/rest/v1/mcq_exams?select=*&order=created_at.desc&limit=1").then(async r=>{EXERR=0;const e=(r&&r[0])||null;let ch=JSON.stringify(e)!=JSON.stringify(EX);EX=e;armT();
  if(isAdm()&&e&&hasTok()){try{const rs=await rq("/rest/v1/mcq_results?select=*&exam_id=eq."+encodeURIComponent(e.id)+"&order=score.desc,created_at.asc");if(JSON.stringify(rs)!=JSON.stringify(RES)){RES=rs;ch=true}}catch(x){}}
  if(!e&&RES){RES=null;ch=true}
  if(!isAdm())flushQ();
  if(ch&&homeIdle())render()}).catch(()=>{const f=!EXERR||EX===undefined;EXERR=1;if(EX===undefined)EX=null;if(f&&homeIdle())render()})};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)exLoad(true)});addEventListener("online",()=>exLoad(true));
document.addEventListener("input",e=>{const t=e.target;if(S.mx&&["bt","bn","xo","xc"].includes(t.id))S.mx[t.id]=t.value});

/* ===== بطاقات الرئيسية ===== */
const sTxt={open:"مفتوح",soon:"مجدول",ended:"انتهى",closed:"متوقف"},sCls={open:"ok",soon:"no",ended:"no",closed:"no"};
const xcard=()=>{if(!S.me)return"";exLoad();
 if(isAdm()){load();dbsLoad();
  if(EX===undefined)return"";
  const bankBtn='<button class="btn g go" data-a="xbank">بنك الأسئلة</button>';
  if(!EX)return EXERR?`<section class="card mqx"><div class="mqh"><b class="ttl">الاختبار الرسمي</b></div><p class="mu" style="margin:0">لم تُفعَّل الاختبارات بعد: شغّل ملف <b dir="ltr">mcq.sql</b> في Supabase ثم أعد فتح الصفحة.</p></section>`:`<section class="card mqx"><div class="mqh"><b class="ttl">الاختبار الرسمي</b></div><p class="mu" style="margin:0 0 12px">لا يوجد اختبار منشور حالياً.</p><div class="mqa"><button class="btn go" data-a="xnew"${BANK&&BANK.length?"":" disabled"}>بدء اختبار جديد</button>${bankBtn}</div>${BANK&&BANK.length?"":'<p class="mu" style="margin:8px 0 0">أضف أسئلة من "بنك الأسئلة" أو في mcq.json أولاً.</p>'}</section>`;
  const st=exSt(EX),op=st=="open"||st=="soon",stu=(S.students||[]).filter(s=>!s.adm).length;
  return `<section class="card mqx"><div class="mqh"><b class="ttl">${esc(EX.title)}</b><span class="chip ${sCls[st]}">${sTxt[st]}</span></div><p class="mu" style="margin:0 0 ${EX.opens_at||EX.closes_at?"4":"12"}px">${EX.n} سؤال${EX.dur?" • "+EX.dur+" دقيقة":""} • أجاب ${RES?RES.length:"—"}${stu?" من "+stu:""}</p>${EX.opens_at&&st=="soon"?`<p class="mu" style="margin:0 0 4px">يبدأ: ${fdt(EX.opens_at)}</p>`:""}${EX.closes_at?`<p class="mu" style="margin:0 0 12px">${st=="ended"?"انتهى":"ينتهي"}: ${fdt(EX.closes_at)}</p>`:""}<div class="mqa"><button class="btn go" data-a="xres">${IC("clip",16)}النتائج</button><div class="row2"><button class="btn g go" data-a="xtog">${op?"إيقاف":"إعادة الفتح"}</button><button class="btn d go" data-a="xdel">${S.xdel?"اضغط للتأكيد":"حذف الاختبار"}</button></div>${bankBtn}</div></section>`}
 if(!EX)return"";const d=myDone(EX),st=exSt(EX);
 if(d)return `<section class="card mqx" data-a="xopen" role="button" tabindex="0" style="cursor:pointer"><div class="mqh"><b class="ttl">${esc(EX.title)}</b><span class="chip ok">تم التسليم</span></div><p class="mu" style="margin:0">نتيجتك ${d.score} من ${d.total} • اضغط لمراجعة الأخطاء</p></section>`;
 if(st=="soon")return `<section class="card mqx"><div class="mqh"><b class="ttl">${esc(EX.title)}</b><span class="chip no">لم يبدأ بعد</span></div><p class="mu" style="margin:0">يبدأ ${fdt(EX.opens_at)} • ${EX.n} سؤال${EX.dur?" • "+EX.dur+" دقيقة":""}</p></section>`;
 if(st!="open")return"";
 return `<section class="card mqc mqx open" data-a="xopen" role="button" tabindex="0"><span class="mqi">${IC("clip",26)}</span><div class="mqt"><b>اختبار مفتوح: ${esc(EX.title)}</b><small>${EX.n} سؤال${EX.dur?" • "+EX.dur+" دقيقة":""} • محاولة واحدة</small></div><span class="mqg">${IC("chev",18)}</span></section>`};

/* ===== واجهة الطالب ===== */
const xq=m=>{const p=m.p,qi=p.ord[p.i],q=m.ex.qs[qi],n=p.ord.length,pk=p.pk[p.i],done=pk!=null,okk=done&&pk===q.a,sc=p.ord.reduce((a,qj,i)=>a+(p.pk[i]===m.ex.qs[qj].a?1:0),0),dl=dline(m.ex,p);
 return `<section class="card mq"><div class="mqh"><span class="mqn">سؤال <b>${p.i+1}</b> من ${n}</span>${dl?`<span class="mqtm" id="xt">${fm(Math.ceil((dl-Date.now())/1000))}</span>`:""}<span class="mqs">${IC("check",14)}${sc}</span></div><div class="mqp"><i style="width:${Math.round((p.i+(done?1:0))*100/n)}%"></i></div><p class="mqq" dir="auto">${esc(q.q)}</p><div class="mqo">${p.op[qi].map((k,i)=>{const cl=done?(k===q.a?" ok":k===pk?" bad":" dim"):"";return `<button class="mqb${cl}" data-a="xpick" data-k="${k}"${done?" disabled":""}><span class="lt">${LT[i]||i+1}</span><span class="tx" dir="auto">${esc(q.o[k])}</span>${done&&(k===q.a||k===pk)?`<span class="st">${IC(k===q.a?"check":"x",20)}</span>`:""}</button>`}).join("")}</div>${done?`<div class="mqe ${okk?"ok":"bad"}"><b>${okk?"إجابة صحيحة":"إجابة خاطئة"}</b>${q.e?`<p dir="auto">${esc(q.e)}</p>`:""}</div><button class="btn go mq-nx" data-a="xnext">${p.i+1>=n?"تسليم الاختبار":"السؤال التالي"}</button>`:""}</section>`};
const review=bad=>bad.length?`<section class="card mq"><h3>مراجعة الأخطاء</h3>${bad.map(x=>`<div class="mqv"><p class="mqq" dir="auto">${esc(x.q)}</p><div class="mqk bad">${IC("x",16)}<span>إجابتك: <bdi dir="auto">${esc(x.pick)}</bdi></span></div><div class="mqk ok">${IC("check",16)}<span>الصحيحة: <bdi dir="auto">${esc(x.ans)}</bdi></span></div>${x.e?`<p class="mqx" dir="auto">${esc(x.e)}</p>`:""}</div>`).join("")}</section>`:`<section class="card mq"><p class="es">أجبت على كل الأسئلة بشكل صحيح</p></section>`;

/* ===== واجهات المشرف ===== */
const chp=(sel,a,v,t)=>`<button class="btn s ${sel?"":"g"}" data-a="${a}" data-v="${v}">${t}</button>`;
const xnewV=m=>{const sc=scope(m),avail=sc.reduce((n,s)=>n+s.qs.length,0);if(m.cnt>=avail)m.cnt=0;
 return `<section class="card mq"><div class="mqh"><b class="ttl">بدء اختبار جديد</b><button class="btn s g" data-a="xclose">رجوع</button></div><p class="mu" style="margin:0 0 6px">تُختار الأسئلة عشوائياً وتُثبَّت لكل الطلاب. لكل طالب محاولة واحدة، وتظهر له الإجابة الصحيحة بعد كل سؤال.</p>
 <h4 class="dh">المادة</h4><div class="chips">${chp(m.sub=="all","xsub","all","الكل ("+tot()+")")}${BANK.map(s=>chp(m.sub==s.id,"xsub",esc(s.id),esc(s.name)+" ("+s.qs.length+")")).join("")}</div>
 <h4 class="dh">عدد الأسئلة</h4><div class="chips">${[10,20,30].filter(c=>c<avail).map(c=>chp(m.cnt==c,"xcnt",c,c)).join("")}${chp(!m.cnt,"xcnt",0,"الكل ("+avail+")")}</div>
 <h4 class="dh">مدة الاختبار</h4><div class="chips">${chp(!m.dur,"xdur",0,"بدون")}${[10,20,30,45,60].map(c=>chp(m.dur==c,"xdur",c,c+" دقيقة")).join("")}</div>
 <h4 class="dh">وقت البدء</h4><div class="chips">${chp(m.st!="at","xst","now","الآن")}${chp(m.st=="at","xst","at","وقت محدد")}</div>${m.st=="at"?`<input id="xo" type="datetime-local" value="${esc(m.xo||"")}">`:""}
 <h4 class="dh">وقت الإغلاق</h4><div class="chips">${chp(m.en!="at","xen","none","بدون (يغلقه المشرف)")}${chp(m.en=="at","xen","at","وقت محدد")}</div>${m.en=="at"?`<input id="xc" type="datetime-local" value="${esc(m.xc||"")}">`:""}
 <button class="btn go" data-a="xpub" style="margin-top:16px">نشر الاختبار</button></section>`};
const xresV=()=>{const ex=EX;if(!ex)return `<section class="card mq"><p class="es">لا يوجد اختبار</p><button class="btn g go" data-a="xclose">رجوع</button></section>`;
 const rs=RES||[],pcs=rs.map(pctOf),n=rs.length,avg=n?Math.round(pcs.reduce((a,b)=>a+b,0)/n):0,stu=(S.students||[]).filter(s=>!s.adm),have=new Set(rs.map(r=>String(r.student_id))),miss=stu.filter(s=>!have.has(String(s.id||s.u))),st=exSt(ex),op=st=="open"||st=="soon";
 const det=r=>{const bad=Array.isArray(r.answers)?ex.qs.map((q,qi)=>({q,k:r.answers[qi]})).filter(x=>x.k!==x.q.a):null;
  return `<div class="xd">${bad===null?'<p class="mu" style="margin:0 0 8px">لا تتوفر تفاصيل الإجابات لهذه النتيجة.</p>':bad.length?bad.map(x=>`<div class="mqv"><p class="mqq" dir="auto">${esc(x.q.q)}</p><div class="mqk bad">${IC("x",16)}<span>إجابته: <bdi dir="auto">${x.k==null?"لم يُجب":esc(x.q.o[x.k])}</bdi></span></div><div class="mqk ok">${IC("check",16)}<span>الصحيحة: <bdi dir="auto">${esc(x.q.o[x.q.a])}</bdi></span></div></div>`).join(""):'<p class="mu" style="margin:0 0 8px">أجاب على كل الأسئلة بشكل صحيح.</p>'}<button class="btn g go" data-a="xretake" data-id="${esc(r.id)}" data-sid="${esc(r.student_id)}">${S.xrt==r.id?"اضغط للتأكيد":"السماح بإعادة المحاولة"}</button></div>`};
 return `<section class="card mq"><div class="mqh"><b class="ttl">${esc(ex.title)}</b><span class="chip ${sCls[st]}">${sTxt[st]}</span><button class="btn s g" data-a="xclose">رجوع</button></div>
 <div class="xst"><div><b>${n}</b><small>أجاب</small></div><div><b>${n?avg+"%":"—"}</b><small>المتوسط</small></div><div><b>${n?Math.max(...pcs)+"%":"—"}</b><small>الأعلى</small></div><div><b>${n?Math.min(...pcs)+"%":"—"}</b><small>الأدنى</small></div></div>
 <div class="row3" style="margin:12px 0"><button class="btn g go" data-a="xexp"${n?"":" disabled"}>Excel</button><button class="btn g go" data-a="xana"${n?"":" disabled"}>تحليل الأسئلة</button><button class="btn g go" data-a="xrefresh">تحديث</button></div>
 ${n?rs.map((r,i)=>{const pc=pctOf(r);return `<div class="row xr" data-a="xrow" data-id="${esc(r.id)}"><span class="tm">${i+1}</span><div><b>${esc(r.student_name)}</b><small>${fdt(r.created_at)}</small></div><span class="chip ${pc>=50?"ok":"no"}">${r.score}/${r.total} • ${pc}%</span></div>${S.xr==r.id?det(r):""}`}).join(""):'<p class="es">لم يسلّم أحد الاختبار بعد</p>'}</section>
 ${stu.length?`<section class="card mq"><h3 class="dtg" data-a="xmiss" role="button" aria-expanded="${S.xmiss?"true":"false"}">لم يؤدّوا الاختبار<span class="dc">${miss.length}${IC("chev",16)}</span></h3>${S.xmiss?(miss.length?miss.map(s=>`<div class="row"><div><b>${esc(s.n)}</b></div></div>`).join(""):'<p class="es">الجميع سلّموا الاختبار</p>'):""}</section>`:""}
 <section class="card mq"><div class="row2"><button class="btn g go" data-a="xtog">${op?"إيقاف الاختبار":"إعادة الفتح"}</button><button class="btn d go" data-a="xdel">${S.xdel?"اضغط للتأكيد":"حذف الاختبار"}</button></div></section>`};
const xanaV=()=>{const ex=EX,rs=(RES||[]).filter(r=>Array.isArray(r.answers));if(!ex)return"";
 const rows=ex.qs.map((q,qi)=>{let w=0;const cnt={};rs.forEach(r=>{const k=r.answers[qi];if(k!==q.a){w++;const key=k==null?"x":k;cnt[key]=(cnt[key]||0)+1}});const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];return{q,w,pc:rs.length?Math.round(w*100/rs.length):0,top}}).sort((a,b)=>b.pc-a.pc);
 return `<section class="card mq"><div class="mqh"><b class="ttl">تحليل الأسئلة</b><button class="btn s g" data-a="xres">رجوع</button></div><p class="mu" style="margin:0 0 10px">مرتّبة من الأصعب إلى الأسهل بحسب نسبة من أخطأ فيها. عدد النتائج المحلَّلة: ${rs.length}${(RES||[]).length>rs.length?" من "+(RES||[]).length+" (الباقي بدون تفاصيل)":""}.</p>${rs.length?rows.map(x=>`<div class="mqv"><p class="mqq" dir="auto">${esc(x.q.q)}</p><div class="xb"><i style="width:${x.pc}%"></i></div><p class="mu" style="margin:4px 0 6px">أخطأ ${x.w} من ${rs.length} (${x.pc}%)</p><div class="mqk ok">${IC("check",16)}<span>الصحيحة: <bdi dir="auto">${esc(x.q.o[x.q.a])}</bdi></span></div>${x.top?`<div class="mqk bad">${IC("x",16)}<span>الأكثر اختياراً خطأً: <bdi dir="auto">${x.top[0]=="x"?"لم يُجب":esc(x.q.o[+x.top[0]])}</bdi> (${x.top[1]})</span></div>`:""}</div>`).join(""):'<p class="es">لا توجد نتائج فيها تفاصيل الإجابات بعد</p>'}</section>`};
const xbankV=m=>{let pv="";if(m.pv){const p=m.pv;pv=`<div class="mqe ${p.qs.length?"ok":"bad"}"><b>${p.qs.length?"سيُحفظ "+p.qs.length+" سؤالاً":"لم يُعثر على أسئلة صالحة"}</b>${p.errs.length?`<p>تم تجاهل ${p.errs.length}:<br>${p.errs.slice(0,6).map(esc).join("<br>")}${p.errs.length>6?"<br>…":""}</p>`:""}${p.qs[0]?`<p dir="auto"><b>مثال:</b> ${esc(p.qs[0].q)}<br>الصحيحة: ${esc(p.qs[0].o[p.qs[0].a])}</p>`:""}</div>`}
 return `<section class="card mq"><div class="mqh"><b class="ttl">بنك الأسئلة</b><button class="btn s g" data-a="xclose">رجوع</button></div>${(BANK||[]).length?(BANK||[]).map(s=>`<div class="row"><div><b>${esc(s.name)}</b><small>${s.qs.length} سؤال • ${s.db?"أُضيفت من التطبيق":"من ملف mcq.json"}</small></div>${s.db?`<button class="btn s d" data-a="xbdel" data-id="${esc(s.id)}">${S.xbd==s.id?"تأكيد":"حذف"}</button>`:""}</div>`).join(""):'<p class="es">لا توجد مواد بعد</p>'}</section>
 <section class="card mq"><h3>إضافة أسئلة</h3><p class="mu" style="margin:0 0 8px">الصق الأسئلة بهذه الصيغة: رقم وسؤال، ثم خيارات أ) ب) ج) د)، وعلّم الصحيح بعلامة ✓ (أو اكتب سطر "الإجابة: ب"). سطر "الشرح:" اختياري.</p><input id="bn" placeholder="اسم المادة (مثلاً: إصابات 4)" value="${esc(m.bn||"")}"><textarea id="bt" dir="auto" placeholder="1. نص السؤال؟&#10;أ) خيار&#10;ب) خيار ✓&#10;ج) خيار&#10;د) خيار">${esc(m.bt||"")}</textarea>${pv}<div class="row2" style="margin-top:10px"><button class="btn g go" data-a="xbprev">معاينة</button><button class="btn go" data-a="xbsave">حفظ في البنك</button></div></section>`};
const xv=()=>{const m=S.mx;
 if(m.step=="go"){const ex=m.ex;return `<section class="card mq"><div class="mqh"><b class="ttl">${esc(ex.title)}</b><button class="btn s g" data-a="xclose">رجوع</button></div><p class="mu" style="margin:0 0 6px">${ex.n} سؤال • محاولة واحدة فقط${ex.dur?" • المدة "+ex.dur+" دقيقة تبدأ عند الضغط على ابدأ":""}.</p>${ex.closes_at?`<p class="mu" style="margin:0 0 6px">يُغلق الاختبار: ${fdt(ex.closes_at)}</p>`:""}<p class="mu" style="margin:0 0 14px">تظهر لك الإجابة الصحيحة بعد كل سؤال، وتستلم الدرجة ومراجعة أخطائك عند التسليم. إذا خرجت من التطبيق تُحفظ إجاباتك وتكمل من حيث توقفت${ex.dur?"، لكن الوقت يستمر بالعدّ":""}.</p><button class="btn go" data-a="xstart">${ld("mcqP:"+ex.id,null)?"متابعة الاختبار":"ابدأ الاختبار"}</button></section>`}
 if(m.step=="q")return xq(m);
 if(m.step=="done"){const pc=Math.round(m.score*100/m.total),msg=pc>=90?"ممتاز":pc>=75?"جيد جداً":pc>=60?"جيد":pc>=50?"مقبول":"تحتاج إلى مراجعة";return `<section class="card mq"><div class="mqr"><div class="big">${m.score}<small>/${m.total}</small></div><div class="pc">${pc}% — ${msg}</div><div class="mqp"><i style="width:${pc}%"></i></div><p class="mu" style="margin:10px 0 0">تم تسليم اختبارك. بالتوفيق!</p></div><button class="btn g go" data-a="xclose">رجوع للرئيسية</button></section>${review(m.bad||[])}`}
 if(m.step=="new")return xnewV(m);
 if(m.step=="res")return xresV();
 if(m.step=="ana")return xanaV();
 if(m.step=="bank")return xbankV(m);
 return""};

/* ===== الإجراءات ===== */
const xsave=p=>sv("mcqP:"+S.mx.ex.id,p);
const xsubmit=async()=>{const m=S.mx,p=m.p,ex=m.ex;if(m.sent)return;m.sent=1;let score=0;const bad=[],answers=ex.qs.map(()=>null);
 p.ord.forEach((qi,i)=>{const q=ex.qs[qi],k=p.pk[i];answers[qi]=k==null?null:k;if(k===q.a)score++;else bad.push({q:q.q,pick:k==null?"لم تُجب":q.o[k],ans:q.o[q.a],e:q.e||""})});
 const total=p.ord.length,row={exam_id:ex.id,student_id:sid(),student_name:S.me.n||"",score,total,answers};
 sv("mcqD:"+ex.id,{score,total,bad,rk:(ex.retake||{})[sid()]||0,t:Date.now()});try{localStorage.removeItem("mcqP:"+ex.id)}catch(e){}
 try{await post(row)}catch(e){if(!/23505|duplicate/i.test(String(e&&e.message))){sv("mcqQ",[...ld("mcqQ",[]).filter(x=>!(x.exam_id==row.exam_id&&x.student_id==row.student_id)),row])}}
 S.mx={step:"done",ex,score,total,bad};render();scrollTo(0,0)};
const autoSub=()=>{if(S.mx&&S.mx.step=="q"&&!S.mx.sent){toast("انتهى وقت الاختبار — تم التسليم تلقائياً");xsubmit()}};
setInterval(()=>{const m=S.mx;if(!m||m.step!="q"||m.sent)return;const dl=dline(m.ex,m.p);if(dl==null)return;const left=Math.ceil((dl-Date.now())/1000),e=document.getElementById("xt");if(e){e.textContent=fm(left);e.classList.toggle("lo",left<=60)}if(left<=0)autoSub()},1000);
const patchEx=async(body)=>{const r=await rq("/rest/v1/mcq_exams?id=eq."+encodeURIComponent(EX.id),{method:"PATCH",headers:{...JH,Prefer:"return=representation"},body:JSON.stringify(body)});if(!r||!r.length)throw new Error("401 permission");EX=r[0];armT();return r[0]};
Object.assign(act,{
 xopen(){if(isAdm()||!EX)return;const d=myDone(EX);if(!d&&exSt(EX)!="open")return;S.mx=d?{step:"done",ex:EX,score:d.score,total:d.total,bad:d.bad||[]}:{step:"go",ex:EX};render();scrollTo(0,0)},
 xclose(){S.mx=null;render();scrollTo(0,0)},
 xstart(){const m=S.mx,ex=(EX&&EX.id==m.ex.id)?EX:m.ex;if(exSt(ex)!="open")return toast("الاختبار غير متاح الآن");
  try{const d=doneOf(ex.id),rt=(ex.retake||{})[sid()];if(d&&rt&&rt!=(d.rk||0)){localStorage.removeItem("mcqD:"+ex.id);localStorage.removeItem("mcqP:"+ex.id)}}catch(e){}
  let p=ld("mcqP:"+ex.id,null);if(!p||p.ord.length!=ex.qs.length){p={t0:Date.now(),ord:shuf(ex.qs.map((_,i)=>i)),op:ex.qs.map(q=>q.fix?q.o.map((_,i)=>i):shuf(q.o.map((_,i)=>i))),i:0,pk:[]};sv("mcqP:"+ex.id,p)}else if(!p.t0){p.t0=Date.now();sv("mcqP:"+ex.id,p)}
  S.mx={step:"q",ex,p};render();scrollTo(0,0);const dl=dline(ex,p);if(dl!=null&&dl<=Date.now())autoSub()},
 xpick(d){const m=S.mx;if(!m||m.step!="q"||m.p.pk[m.p.i]!=null)return;m.p.pk[m.p.i]=+d.k;xsave(m.p);render();setTimeout(()=>{const e=document.querySelector(".mq-nx");if(e)e.scrollIntoView({block:"nearest",behavior:"smooth"})},80)},
 xnext(){const m=S.mx;if(!m||m.step!="q"||m.p.pk[m.p.i]==null)return;if(m.p.i+1>=m.p.ord.length)return xsubmit();m.p.i++;xsave(m.p);render();scrollTo(0,0)},
 xnew(){if(isAdm()&&BANK&&BANK.length){S.mx={step:"new",sub:"all",cnt:tot()>10?10:0,dur:0,st:"now",en:"none"};render();scrollTo(0,0)}},
 xsub(d){S.mx.sub=d.v;render()},xcnt(d){S.mx.cnt=+d.v;render()},xdur(d){S.mx.dur=+d.v;render()},xst(d){S.mx.st=d.v;render()},xen(d){S.mx.en=d.v;render()},
 async xpub(){const m=S.mx;if(EX)return toast("احذف الاختبار الحالي أولاً");const sc=scope(m);let pool=shuf(sc.flatMap(s=>s.qs));if(!pool.length)return toast("لا توجد أسئلة");if(m.cnt)pool=pool.slice(0,m.cnt);
  let o=null,c=null;if(m.st=="at"){o=m.xo?new Date(m.xo):null;if(!o||isNaN(o))return toast("اختر وقت البدء")}if(m.en=="at"){c=m.xc?new Date(m.xc):null;if(!c||isNaN(c))return toast("اختر وقت الإغلاق");if(c<=(o||new Date()))return toast("وقت الإغلاق لازم يكون بعد البدء")}
  const base={id:"e"+Date.now(),title:m.sub=="all"?"اختبار شامل":sc[0].name,sub:m.sub,qs:pool.map(q=>({q:q.q,o:q.o,a:q.a,e:q.e,fix:q.fix})),n:pool.length,status:"open"},extra={};if(m.dur)extra.dur=m.dur;if(o)extra.opens_at=o.toISOString();if(c)extra.closes_at=c.toISOString();
  const go=r=>rq("/rest/v1/mcq_exams",{method:"POST",headers:{...JH,Prefer:"return=representation"},body:JSON.stringify(r)});
  try{let r,warn=0;try{r=await go({...base,...extra})}catch(e){if(Object.keys(extra).length&&isCol(e)){r=await go(base);warn=1}else throw e}
   EX=(r&&r[0])||base;RES=[];EXT=Date.now();armT();S.mx=null;toast(warn?"نُشر الاختبار بدون المؤقت/الجدولة: شغّل mcq.sql مرة ثانية":"تم نشر الاختبار");render();scrollTo(0,0)}catch(e){toast(emsg(e))}},
 async xres(){S.mx={step:"res"};render();scrollTo(0,0);exLoad(true)},
 xrefresh(){exLoad(true);toast("جارٍ التحديث…")},
 xmiss(){S.xmiss=!S.xmiss;render()},
 xana(){S.mx={step:"ana"};render();scrollTo(0,0)},
 xrow(d){S.xr=S.xr==d.id?null:d.id;S.xrt=null;render()},
 async xtog(){if(!EX)return;const st=exSt(EX);try{if(st=="open"||st=="soon")await patchEx({status:"closed"});else await patchEx(st=="ended"?{status:"open",closes_at:null}:{status:"open"});render();toast(exSt(EX)=="closed"?"أُوقف الاختبار":"أُعيد فتح الاختبار")}catch(e){toast(emsg(e))}},
 async xdel(){if(!EX)return;if(!S.xdel){S.xdel=1;render();setTimeout(()=>{if(S.xdel){S.xdel=0;render()}},3000);return}S.xdel=0;
  try{const r=await rq("/rest/v1/mcq_exams?id=eq."+encodeURIComponent(EX.id),{method:"DELETE",headers:{...JH,Prefer:"return=representation"}});if(!r||!r.length)return toast(emsg("401 permission"));EX=null;RES=null;S.mx=null;EXT=Date.now();armT();render();toast("تم حذف الاختبار ونتائجه")}catch(e){toast(emsg(e))}},
 async xretake(d){if(S.xrt!=d.id){S.xrt=d.id;render();setTimeout(()=>{if(S.xrt==d.id){S.xrt=null;render()}},3000);return}S.xrt=null;
  try{await patchEx({retake:{...(EX.retake||{}),[d.sid]:Date.now()}});const r=await rq("/rest/v1/mcq_results?id=eq."+encodeURIComponent(d.id),{method:"DELETE",headers:{...JH,Prefer:"return=representation"}});if(!r||!r.length)return toast(emsg("401 permission"));RES=(RES||[]).filter(x=>x.id!=d.id);S.xr=null;render();toast("تم السماح للطالب بإعادة المحاولة")}catch(e){toast(emsg(e))}},
 async xexp(){const ex=EX,rs=RES||[];if(!rs.length)return toast("لا توجد نتائج");const rows=[["الاختبار",ex.title],[],["الترتيب","الاسم","الدرجة","من","النسبة %","وقت التسليم"],...rs.map((r,i)=>[i+1,r.student_name,r.score,r.total,pctOf(r),new Date(r.created_at).toLocaleString("en-GB")])],fn="نتائج - "+ex.title;
  if(window.XLSX){const ws=XLSX.utils.aoa_to_sheet(rows);ws["!cols"]=[{wch:10},{wch:34},{wch:10},{wch:8},{wch:12},{wch:22}];ws["!views"]=[{rightToLeft:true}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"النتائج");await dls.save({filename:fn+".xlsx",data:new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})})}
  else{const csv="\ufeff"+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n");await dls.save({filename:fn+".csv",data:new Blob([csv],{type:"text/csv"})})}},
 xbank(){if(!isAdm())return;load();dbsLoad(true);S.mx={step:"bank",bn:"",bt:"",pv:null};render();scrollTo(0,0)},
 xbprev(){const m=S.mx;m.pv=parseQs(m.bt);render()},
 async xbsave(){const m=S.mx,nm=(m.bn||"").trim(),p=parseQs(m.bt);m.pv=p;if(!nm){render();return toast("اكتب اسم المادة")}if(!p.qs.length){render();return toast("لم يُعثر على أسئلة صالحة")}
  try{const r=await rq("/rest/v1/mcq_subjects",{method:"POST",headers:{...JH,Prefer:"return=representation"},body:JSON.stringify({id:"s"+Date.now(),name:nm,qs:p.qs})});if(!r||!r.length)throw new Error("401 permission");DBT=0;dbsLoad(true);S.mx={step:"bank",bn:"",bt:"",pv:null};toast("تم حفظ "+p.qs.length+" سؤالاً في «"+nm+"»");
   const n=norm({subjects:[{id:r[0].id,name:r[0].name,questions:r[0].qs}]}).map(s=>({...s,db:true}));DBB=[...DBB.filter(x=>x.id!=r[0].id),...n];rebuild();render();scrollTo(0,0)}catch(e){toast(emsg(e))}},
 async xbdel(d){if(S.xbd!=d.id){S.xbd=d.id;render();setTimeout(()=>{if(S.xbd==d.id){S.xbd=null;render()}},3000);return}S.xbd=null;
  try{const r=await rq("/rest/v1/mcq_subjects?id=eq."+encodeURIComponent(d.id),{method:"DELETE",headers:{...JH,Prefer:"return=representation"}});if(!r||!r.length)return toast(emsg("401 permission"));DBB=DBB.filter(x=>x.id!=d.id);rebuild();render();toast("تم حذف المادة من البنك")}catch(e){toast(emsg(e))}}
});

/* ===== الربط مع التطبيق بدون تعديل app.js ===== */
const _home=home;home=function(){if(S.mx&&S.me)return xv();S.mx=null;return _home.apply(this,arguments)+xcard()};
const _render=render;render=function(){_render.apply(this,arguments);if(S.mx&&S.tab=="home"&&S.me){const b=document.querySelector("header .ht b");if(b)b.textContent="الاختبار"}};
const _tab=act.tab;act.tab=function(d){if(d&&d.v=="home"&&S.tab=="home"&&S.mx&&S.mx.step!="q")S.mx=null;return _tab.apply(this,arguments)};
window.__mcq={parseQs,exSt,dline};
})();
