/* اختبر نفسك — وحدة الأسئلة الاختيارية (MCQ)
   تُحمَّل بعد app.js وتعتمد عليه (S, act, render, esc, IC). الأسئلة تُقرأ من mcq.json */
(()=>{
const MQV="1",LT=["أ","ب","ج","د","هـ","و"];
const hs=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)};
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(e){return d}},sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const mw=n=>n==1?"مادة":n==2?"مادتين":n<11?n+" مواد":n+" مادة";
let BANK;
const norm=d=>{const out=[];((d&&d.subjects)||[]).forEach((s,si)=>{const id=String(s.id||"s"+si),nm=String(s.name||"أسئلة"),qs=[];(s.questions||[]).forEach(q=>{if(!q||typeof q.q!="string"||!q.q.trim()||!Array.isArray(q.o)||q.o.length<2||!Number.isInteger(q.a)||q.a<0||q.a>=q.o.length)return;qs.push({h:hs(nm+"|"+q.q),s:nm,q:q.q.trim(),o:q.o.map(String),a:q.a,e:q.e?String(q.e):"",fix:!!q.fix})});if(qs.length)out.push({id,name:nm,qs})});return out};
const load=()=>{if(BANK!==undefined)return;BANK=null;fetch("mcq.json?v="+MQV,{cache:"no-cache"}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{BANK=norm(d)}).catch(()=>{BANK=[]}).then(()=>{if(S.me&&S.tab=="home")render()})};
addEventListener("online",()=>{if(BANK&&!BANK.length)BANK=undefined});
const tot=()=>(BANK||[]).reduce((n,s)=>n+s.qs.length,0),H=()=>ld("mcqH",{}),W=()=>ld("mcqW",{});
const scope=m=>m.sub=="all"?BANK:BANK.filter(s=>s.id==m.sub);

/* بطاقة الرئيسية */
const card=()=>{load();if(!BANK||!BANK.length)return"";const h=H(),b=Math.max(0,...Object.values(h).map(x=>x.best||0));
 return `<section class="card mqc" data-a="mqopen" role="button" tabindex="0"><span class="mqi">${IC("help",26)}</span><div class="mqt"><b>اختبر نفسك</b><small>${tot()} سؤال في ${mw(BANK.length)}${b?` • أفضل نتيجة ${b}%`:""}</small></div><span class="mqg">${IC("chev",18)}</span></section>`};

/* الإعداد */
const sv_=()=>{const m=S.mq,w=W(),sc=scope(m),avail=sc.reduce((n,s)=>n+s.qs.length,0),wr=sc.reduce((n,s)=>n+s.qs.filter(q=>w[q.h]).length,0);
 if(m.mode=="wrong"&&!wr)m.mode="rand";if(m.cnt>=avail)m.cnt=0;
 const ch=(a,sel,act_,v,t)=>`<button class="btn s ${sel?"":"g"}" data-a="${act_}" data-v="${v}">${t}</button>`,hi=H()[m.sub];
 return `<section class="card mq"><div class="mqh"><b class="ttl">اختبر نفسك</b><button class="btn s g" data-a="mqclose">رجوع</button></div><p class="mu" style="margin:0 0 6px">اختر المادة وعدد الأسئلة. تظهر الإجابة الصحيحة بعد كل سؤال، وتنتهي بنتيجة ومراجعة للأخطاء.</p>
 <h4 class="dh">المادة</h4><div class="chips">${ch(0,m.sub=="all","mqsub","all","الكل ("+tot()+")")}${BANK.map(s=>ch(0,m.sub==s.id,"mqsub",esc(s.id),esc(s.name)+" ("+s.qs.length+")")).join("")}</div>
 <h4 class="dh">عدد الأسئلة</h4><div class="chips">${[10,20,30].filter(c=>c<avail).map(c=>ch(0,m.cnt==c,"mqcnt",c,c)).join("")}${ch(0,!m.cnt,"mqcnt",0,"الكل ("+avail+")")}</div>
 ${wr?`<h4 class="dh">نوع الأسئلة</h4><div class="chips">${ch(0,m.mode!="wrong","mqmode","rand","عشوائي")}${ch(0,m.mode=="wrong","mqmode","wrong","أخطائي ("+wr+")")}</div>`:""}
 ${hi?`<p class="mu" style="margin:14px 0 0">آخر نتيجة ${hi.last}% • أفضل نتيجة ${hi.best}% • المحاولات ${hi.n}</p>`:""}
 <button class="btn go" data-a="mqstart" style="margin-top:16px">ابدأ الاختبار</button></section>`};

/* السؤال */
const qv=()=>{const m=S.mq,q=m.qs[m.i],n=m.qs.length,done=m.pick!=null,ok=m.ans.filter(a=>a&&a.ok).length;
 return `<section class="card mq"><div class="mqh"><span class="mqn">سؤال <b>${m.i+1}</b> من ${n}</span><span class="mqs">${IC("check",14)}${ok}</span><button class="btn s g" data-a="mqend">${m.cf?"اضغط للتأكيد":"إنهاء"}</button></div>
 <div class="mqp"><i style="width:${Math.round((m.i+(done?1:0))*100/n)}%"></i></div><p class="mqq" dir="auto">${esc(q.q)}</p>
 <div class="mqo">${q.opts.map((o,i)=>{const cl=done?(o.ok?" ok":i==m.pick?" bad":" dim"):"";return `<button class="mqb${cl}" data-a="mqpick" data-i="${i}"${done?" disabled":""}><span class="lt">${LT[i]||i+1}</span><span class="tx" dir="auto">${esc(o.t)}</span>${done&&(o.ok||i==m.pick)?`<span class="st">${IC(o.ok?"check":"x",20)}</span>`:""}</button>`}).join("")}</div>
 ${done?`<div class="mqe ${q.opts[m.pick].ok?"ok":"bad"}"><b>${q.opts[m.pick].ok?"إجابة صحيحة":"إجابة خاطئة"}</b>${q.e?`<p dir="auto">${esc(q.e)}</p>`:""}</div><button class="btn go mq-nx" data-a="mqnext">${m.i+1>=n?"عرض النتيجة":"السؤال التالي"}</button>`:""}</section>`};

/* النتيجة */
const rv=()=>{const m=S.mq,n=m.qs.length,bad=m.qs.map((q,i)=>({q,a:m.ans[i]})).filter(x=>!x.a.ok),hi=H()[m.sub]||{},
 msg=m.pct>=90?"ممتاز":m.pct>=75?"جيد جداً":m.pct>=60?"جيد":m.pct>=50?"مقبول":"تحتاج إلى مراجعة";
 return `<section class="card mq"><div class="mqr"><div class="big">${m.ok}<small>/${n}</small></div><div class="pc">${m.pct}% — ${msg}</div><div class="mqp"><i style="width:${m.pct}%"></i></div>${!m.rt&&hi.n>1?`<p class="mu" style="margin:10px 0 0">أفضل نتيجة ${hi.best}% • المحاولات ${hi.n}</p>`:""}</div>
 <div class="mqa"><button class="btn go" data-a="mqnew">اختبار جديد</button>${bad.length?`<button class="btn g go" data-a="mqretry">إعادة الأخطاء (${bad.length})</button>`:""}<button class="btn g go" data-a="mqclose">رجوع للرئيسية</button></div></section>
 ${bad.length?`<section class="card mq"><h3>مراجعة الأخطاء</h3>${bad.map(x=>`<div class="mqv"><p class="mqq" dir="auto">${esc(x.q.q)}</p><div class="mqk bad">${IC("x",16)}<span>إجابتك: <bdi dir="auto">${esc(x.q.opts[x.a.pick].t)}</bdi></span></div><div class="mqk ok">${IC("check",16)}<span>الصحيحة: <bdi dir="auto">${esc(x.q.opts.find(o=>o.ok).t)}</bdi></span></div>${x.q.e?`<p class="mqx" dir="auto">${esc(x.q.e)}</p>`:""}</div>`).join("")}</section>`:`<section class="card mq"><p class="es">أجبت على كل الأسئلة بشكل صحيح</p></section>`}`};

/* التحكم */
const begin=(pool,rt)=>{const m=S.mq;S.mq={step:"q",sub:m.sub,cnt:m.cnt,mode:m.mode,rt:!!rt,qs:pool.map(q=>{const ix=q.o.map((t,i)=>({t,ok:i==q.a}));return{...q,opts:q.fix?ix:shuf(ix)}}),i:0,pick:null,ans:[],cf:0};render();scrollTo(0,0)};
const finish=()=>{const m=S.mq,n=m.qs.length,ok=m.ans.filter(a=>a&&a.ok).length,pct=Math.round(ok*100/n),w=W();
 if(!m.rt){const h=H(),p=h[m.sub]||{n:0,best:0};h[m.sub]={n:p.n+1,last:pct,best:Math.max(p.best||0,pct),t:Date.now()};sv("mcqH",h)}
 m.qs.forEach((q,i)=>{if(m.ans[i].ok)delete w[q.h];else w[q.h]=1});sv("mcqW",w);m.step="res";m.ok=ok;m.pct=pct;render();scrollTo(0,0)};
const fresh=()=>{const m=S.mq;S.mq={step:"setup",sub:m.sub,cnt:m.cnt,mode:m.mode};render();scrollTo(0,0)};
Object.assign(act,{
 mqopen(){S.mq={step:"setup",sub:"all",cnt:tot()>10?10:0,mode:"rand"};render();scrollTo(0,0)},
 mqclose(){S.mq=null;render();scrollTo(0,0)},
 mqsub(d){S.mq.sub=d.v;render()},
 mqcnt(d){S.mq.cnt=+d.v;render()},
 mqmode(d){S.mq.mode=d.v;render()},
 mqstart(){const m=S.mq,w=W();let pool=scope(m).flatMap(s=>s.qs);if(m.mode=="wrong")pool=pool.filter(q=>w[q.h]);pool=shuf(pool);if(!pool.length)return toast("لا توجد أسئلة");begin(m.cnt?pool.slice(0,m.cnt):pool)},
 mqpick(d){const m=S.mq;if(!m||m.step!="q"||m.pick!=null)return;m.pick=+d.i;const q=m.qs[m.i];m.ans[m.i]={h:q.h,ok:q.opts[m.pick].ok,pick:m.pick};render();setTimeout(()=>{const e=document.querySelector(".mq-nx");if(e)e.scrollIntoView({block:"nearest",behavior:"smooth"})},80)},
 mqnext(){const m=S.mq;if(!m||m.step!="q"||m.pick==null)return;if(m.i+1>=m.qs.length)return finish();m.i++;m.pick=null;render();scrollTo(0,0)},
 mqend(){const m=S.mq;if(!m||m.step!="q")return;if(!m.cf){m.cf=1;render();setTimeout(()=>{if(S.mq===m&&m.cf){m.cf=0;render()}},3000);return}fresh()},
 mqretry(){const m=S.mq,bad=m.qs.filter((q,i)=>!m.ans[i].ok);if(bad.length)begin(shuf(bad),1)},
 mqnew(){fresh()}
});

/* ===== الاختبار الرسمي: ينشره المشرف ويستلم نتائج الطلاب (يحتاج جدولي mcq_exams وmcq_results — انظر mcq.sql) ===== */
let EX,EXT=0,RES=null,EXERR=0;
const isAdm=()=>!!(S.me&&S.me.admin),hasTok=()=>typeof TOK!="undefined"&&!!TOK,sid=()=>String(S.me.id||S.me.u||S.me.n);
const doneOf=id=>ld("mcqD:"+id,null),pctOf=r=>Math.round(r.score*100/(r.total||1));
const emsg=e=>{const m=String(e&&e.message||e||"");return/mcq_|42P01|PGRST205|does not exist|schema cache/i.test(m)?"فعّل الاختبارات أولاً: شغّل ملف mcq.sql في Supabase":/401|403|row-level|permission|JWT/i.test(m)?"سجّل دخول المشرف بالبريد الإلكتروني ثم أعد المحاولة":"تعذّرت العملية: "+m.slice(0,120)};
const rmQ=row=>sv("mcqQ",ld("mcqQ",[]).filter(x=>!(x.exam_id==row.exam_id&&x.student_id==row.student_id)));
const post=row=>rq("/rest/v1/mcq_results",{method:"POST",headers:{...JH,Prefer:"return=minimal"},body:JSON.stringify(row)});
const flushQ=()=>{ld("mcqQ",[]).forEach(row=>post(row).then(()=>rmQ(row)).catch(e=>{if(/23505|duplicate/i.test(String(e&&e.message)))rmQ(row)}))};
const exLoad=force=>{if(!S.me)return;if(!force&&Date.now()-EXT<45000)return;EXT=Date.now();
 rq("/rest/v1/mcq_exams?select=*&order=created_at.desc&limit=1").then(async r=>{EXERR=0;const e=(r&&r[0])||null;let ch=JSON.stringify(e)!=JSON.stringify(EX);EX=e;
  if(isAdm()&&e&&hasTok()){try{const rs=await rq("/rest/v1/mcq_results?select=*&exam_id=eq."+encodeURIComponent(e.id)+"&order=score.desc,created_at.asc");if(JSON.stringify(rs)!=JSON.stringify(RES)){RES=rs;ch=true}}catch(x){}}
  if(!e&&RES){RES=null;ch=true}
  if(!isAdm())flushQ();
  if(ch&&S.me&&S.tab=="home"&&(!S.mx||S.mx.step!="q"))render()}).catch(()=>{const f=!EXERR||EX===undefined;EXERR=1;if(EX===undefined)EX=null;if(f&&S.me&&S.tab=="home"&&(!S.mx||S.mx.step!="q"))render()})};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)exLoad(true)});addEventListener("online",()=>exLoad(true));

/* بطاقة الرئيسية */
const xcard=()=>{if(!S.me)return"";exLoad();
 if(isAdm()){
  if(EX===undefined)return"";
  if(!EX)return EXERR?`<section class="card mqx"><div class="mqh"><b class="ttl">الاختبار الرسمي</b></div><p class="mu" style="margin:0">لم تُفعَّل الاختبارات بعد: شغّل ملف <b dir="ltr">mcq.sql</b> في Supabase ثم أعد فتح الصفحة.</p></section>`:`<section class="card mqx"><div class="mqh"><b class="ttl">الاختبار الرسمي</b></div><p class="mu" style="margin:0 0 12px">لا يوجد اختبار منشور حالياً.</p><button class="btn go" data-a="xnew"${BANK&&BANK.length?"":" disabled"}>بدء اختبار جديد</button>${BANK&&BANK.length?"":'<p class="mu" style="margin:8px 0 0">أضف أسئلة في mcq.json أولاً.</p>'}</section>`;
  const op=EX.status=="open",stu=(S.students||[]).filter(s=>!s.adm).length;
  return `<section class="card mqx"><div class="mqh"><b class="ttl">${esc(EX.title)}</b><span class="chip ${op?"ok":"no"}">${op?"مفتوح":"متوقف"}</span></div><p class="mu" style="margin:0 0 12px">${EX.n} سؤال • أجاب ${RES?RES.length:"—"}${stu?" من "+stu:""}</p><div class="mqa"><button class="btn go" data-a="xres">${IC("clip",16)}النتائج</button><div class="row2"><button class="btn g go" data-a="xtog">${op?"إيقاف":"إعادة الفتح"}</button><button class="btn d go" data-a="xdel">${S.xdel?"اضغط للتأكيد":"حذف الاختبار"}</button></div></div></section>`}
 if(!EX||EX.status!="open")return"";const d=doneOf(EX.id);
 return d?`<section class="card mqx"><div class="mqh"><b class="ttl">${esc(EX.title)}</b><span class="chip ok">تم التسليم</span></div><p class="mu" style="margin:0">نتيجتك ${d.score} من ${d.total}</p></section>`
  :`<section class="card mqc mqx open" data-a="xopen" role="button" tabindex="0"><span class="mqi">${IC("clip",26)}</span><div class="mqt"><b>اختبار مفتوح: ${esc(EX.title)}</b><small>${EX.n} سؤال • محاولة واحدة</small></div><span class="mqg">${IC("chev",18)}</span></section>`};

/* الواجهات */
const xq=m=>{const p=m.p,qi=p.ord[p.i],q=m.ex.qs[qi],n=p.ord.length,pk=p.pk[p.i];
 return `<section class="card mq"><div class="mqh"><span class="mqn">سؤال <b>${p.i+1}</b> من ${n}</span></div><div class="mqp"><i style="width:${Math.round(p.i*100/n)}%"></i></div><p class="mqq" dir="auto">${esc(q.q)}</p><div class="mqo">${p.op[qi].map((k,i)=>`<button class="mqb${pk===k?" sel":""}" data-a="xpick" data-k="${k}"><span class="lt">${LT[i]||i+1}</span><span class="tx" dir="auto">${esc(q.o[k])}</span></button>`).join("")}</div><button class="btn go mq-nx" data-a="xnext"${pk==null?" disabled":""}>${p.i+1>=n?"تسليم الاختبار":"السؤال التالي"}</button></section>`};
const xv=()=>{const m=S.mx;
 if(m.step=="go")return `<section class="card mq"><div class="mqh"><b class="ttl">${esc(m.ex.title)}</b><button class="btn s g" data-a="xclose">رجوع</button></div><p class="mu" style="margin:0 0 6px">${m.ex.n} سؤال • محاولة واحدة فقط.</p><p class="mu" style="margin:0 0 14px">لا تظهر الإجابة الصحيحة أثناء الاختبار، وتستلم الدرجة بعد التسليم. إذا خرجت من التطبيق تُحفظ إجاباتك وتكمل من حيث توقفت.</p><button class="btn go" data-a="xstart">${ld("mcqP:"+m.ex.id,null)?"متابعة الاختبار":"ابدأ الاختبار"}</button></section>`;
 if(m.step=="q")return xq(m);
 if(m.step=="done"){const pc=Math.round(m.score*100/m.total);return `<section class="card mq"><div class="mqr"><div class="big">${m.score}<small>/${m.total}</small></div><div class="pc">${pc}%</div><p class="mu" style="margin:0">تم تسليم اختبارك. بالتوفيق!</p></div><button class="btn g go" data-a="xclose">رجوع للرئيسية</button></section>`}
 if(m.step=="new"){const sc=scope(m),avail=sc.reduce((n,s)=>n+s.qs.length,0);if(m.cnt>=avail)m.cnt=0;const ch=(sel,a,v,t)=>`<button class="btn s ${sel?"":"g"}" data-a="${a}" data-v="${v}">${t}</button>`;
  return `<section class="card mq"><div class="mqh"><b class="ttl">بدء اختبار جديد</b><button class="btn s g" data-a="xclose">رجوع</button></div><p class="mu" style="margin:0 0 6px">تُختار الأسئلة عشوائياً وتُثبَّت لكل الطلاب. سيظهر الاختبار للطلاب فور النشر، ولكل طالب محاولة واحدة.</p><h4 class="dh">المادة</h4><div class="chips">${ch(m.sub=="all","xsub","all","الكل ("+tot()+")")}${BANK.map(s=>ch(m.sub==s.id,"xsub",esc(s.id),esc(s.name)+" ("+s.qs.length+")")).join("")}</div><h4 class="dh">عدد الأسئلة</h4><div class="chips">${[10,20,30].filter(c=>c<avail).map(c=>ch(m.cnt==c,"xcnt",c,c)).join("")}${ch(!m.cnt,"xcnt",0,"الكل ("+avail+")")}</div><button class="btn go" data-a="xpub" style="margin-top:16px">نشر الاختبار الآن</button></section>`}
 if(m.step=="res"){const ex=EX;if(!ex)return `<section class="card mq"><p class="es">لا يوجد اختبار</p><button class="btn g go" data-a="xclose">رجوع</button></section>`;
  const rs=RES||[],pcs=rs.map(pctOf),n=rs.length,avg=n?Math.round(pcs.reduce((a,b)=>a+b,0)/n):0,stu=(S.students||[]).filter(s=>!s.adm),have=new Set(rs.map(r=>String(r.student_id))),miss=stu.filter(s=>!have.has(String(s.id||s.u))),op=ex.status=="open";
  return `<section class="card mq"><div class="mqh"><b class="ttl">${esc(ex.title)}</b><span class="chip ${op?"ok":"no"}">${op?"مفتوح":"متوقف"}</span><button class="btn s g" data-a="xclose">رجوع</button></div>
  <div class="xst"><div><b>${n}</b><small>أجاب</small></div><div><b>${n?avg+"%":"—"}</b><small>المتوسط</small></div><div><b>${n?Math.max(...pcs)+"%":"—"}</b><small>الأعلى</small></div><div><b>${n?Math.min(...pcs)+"%":"—"}</b><small>الأدنى</small></div></div>
  <div class="row2" style="margin:12px 0"><button class="btn g go" data-a="xexp"${n?"":" disabled"}>تصدير Excel</button><button class="btn g go" data-a="xrefresh">تحديث</button></div>
  ${n?rs.map((r,i)=>{const d=new Date(r.created_at),pc=pctOf(r);return `<div class="row"><span class="tm">${i+1}</span><div><b>${esc(r.student_name)}</b><small>${isNaN(d)?"":ymd(d)+" "+fmtM(d.getHours()*60+d.getMinutes())}</small></div><span class="chip ${pc>=50?"ok":"no"}">${r.score}/${r.total} • ${pc}%</span></div>`}).join(""):'<p class="es">لم يسلّم أحد الاختبار بعد</p>'}</section>
  ${stu.length?`<section class="card mq"><h3 class="dtg" data-a="xmiss" role="button" aria-expanded="${S.xmiss?"true":"false"}">لم يؤدّوا الاختبار<span class="dc">${miss.length}${IC("chev",16)}</span></h3>${S.xmiss?(miss.length?miss.map(s=>`<div class="row"><div><b>${esc(s.n)}</b></div></div>`).join(""):'<p class="es">الجميع سلّموا الاختبار</p>'):""}</section>`:""}
  <section class="card mq"><div class="row2"><button class="btn g go" data-a="xtog">${op?"إيقاف الاختبار":"إعادة الفتح"}</button><button class="btn d go" data-a="xdel">${S.xdel?"اضغط للتأكيد":"حذف الاختبار"}</button></div></section>`}
 return""};

/* الإجراءات */
const xsave=p=>sv("mcqP:"+S.mx.ex.id,p);
const xsubmit=async()=>{const m=S.mx,p=m.p,ex=m.ex;let score=0;p.ord.forEach((qi,i)=>{if(p.pk[i]===ex.qs[qi].a)score++});const total=p.ord.length,row={exam_id:ex.id,student_id:sid(),student_name:S.me.n||"",score,total};
 sv("mcqD:"+ex.id,{score,total,t:Date.now()});try{localStorage.removeItem("mcqP:"+ex.id)}catch(e){}
 try{await post(row)}catch(e){if(!/23505|duplicate/i.test(String(e&&e.message))){sv("mcqQ",[...ld("mcqQ",[]).filter(x=>!(x.exam_id==row.exam_id&&x.student_id==row.student_id)),row])}}
 S.mx={step:"done",ex,score,total};render();scrollTo(0,0)};
const xend=()=>{S.mx=null;render();scrollTo(0,0)};
Object.assign(act,{
 xopen(){if(isAdm()||!EX||EX.status!="open")return;const d=doneOf(EX.id);S.mx=d?{step:"done",ex:EX,score:d.score,total:d.total}:{step:"go",ex:EX};render();scrollTo(0,0)},
 xclose(){xend()},
 xstart(){const m=S.mx,ex=m.ex;let p=ld("mcqP:"+ex.id,null);if(!p||p.ord.length!=ex.qs.length){p={ord:shuf(ex.qs.map((_,i)=>i)),op:ex.qs.map(q=>q.fix?q.o.map((_,i)=>i):shuf(q.o.map((_,i)=>i))),i:0,pk:[]};sv("mcqP:"+ex.id,p)}S.mx={step:"q",ex,p};render();scrollTo(0,0)},
 xpick(d){const m=S.mx;if(!m||m.step!="q")return;m.p.pk[m.p.i]=+d.k;xsave(m.p);render()},
 xnext(){const m=S.mx;if(!m||m.step!="q"||m.p.pk[m.p.i]==null)return;if(m.p.i+1>=m.p.ord.length)return xsubmit();m.p.i++;xsave(m.p);render();scrollTo(0,0)},
 xnew(){if(isAdm()&&BANK&&BANK.length){S.mx={step:"new",sub:"all",cnt:tot()>10?10:0};render();scrollTo(0,0)}},
 xsub(d){S.mx.sub=d.v;render()},xcnt(d){S.mx.cnt=+d.v;render()},
 async xpub(){const m=S.mx;if(EX)return toast("احذف الاختبار الحالي أولاً");const sc=scope(m);let pool=shuf(sc.flatMap(s=>s.qs));if(!pool.length)return toast("لا توجد أسئلة");if(m.cnt)pool=pool.slice(0,m.cnt);
  const row={id:"e"+Date.now(),title:m.sub=="all"?"اختبار شامل":sc[0].name,sub:m.sub,qs:pool.map(q=>({q:q.q,o:q.o,a:q.a,fix:q.fix})),n:pool.length,status:"open"};
  try{const r=await rq("/rest/v1/mcq_exams",{method:"POST",headers:{...JH,Prefer:"return=representation"},body:JSON.stringify(row)});EX=(r&&r[0])||row;RES=[];EXT=Date.now();S.mx=null;toast("تم نشر الاختبار وصار ظاهراً للطلاب");render();scrollTo(0,0)}catch(e){toast(emsg(e))}},
 async xres(){S.mx={step:"res"};render();scrollTo(0,0);exLoad(true)},
 xrefresh(){exLoad(true);toast("جارٍ التحديث…")},
 xmiss(){S.xmiss=!S.xmiss;render()},
 async xtog(){if(!EX)return;const st=EX.status=="open"?"closed":"open";try{const r=await rq("/rest/v1/mcq_exams?id=eq."+encodeURIComponent(EX.id),{method:"PATCH",headers:{...JH,Prefer:"return=representation"},body:JSON.stringify({status:st})});if(!r||!r.length)return toast(emsg("401 permission"));EX=r[0];render();toast(st=="open"?"أُعيد فتح الاختبار":"أُوقف الاختبار")}catch(e){toast(emsg(e))}},
 async xdel(){if(!EX)return;if(!S.xdel){S.xdel=1;render();setTimeout(()=>{if(S.xdel){S.xdel=0;render()}},3000);return}S.xdel=0;
  try{const r=await rq("/rest/v1/mcq_exams?id=eq."+encodeURIComponent(EX.id),{method:"DELETE",headers:{...JH,Prefer:"return=representation"}});if(!r||!r.length)return toast(emsg("401 permission"));EX=null;RES=null;S.mx=null;EXT=Date.now();render();toast("تم حذف الاختبار ونتائجه")}catch(e){toast(emsg(e))}},
 async xexp(){const ex=EX,rs=RES||[];if(!rs.length)return toast("لا توجد نتائج");const rows=[["الاختبار",ex.title],[],["الترتيب","الاسم","الدرجة","من","النسبة %","وقت التسليم"],...rs.map((r,i)=>[i+1,r.student_name,r.score,r.total,pctOf(r),new Date(r.created_at).toLocaleString("en-GB")])],fn="نتائج - "+ex.title;
  if(window.XLSX){const ws=XLSX.utils.aoa_to_sheet(rows);ws["!cols"]=[{wch:10},{wch:34},{wch:10},{wch:8},{wch:12},{wch:22}];ws["!views"]=[{rightToLeft:true}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"النتائج");await dls.save({filename:fn+".xlsx",data:new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})})}
  else{const csv="\ufeff"+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n");await dls.save({filename:fn+".csv",data:new Blob([csv],{type:"text/csv"})})}}
});

/* الربط مع التطبيق بدون تعديل app.js */
const _home=home;home=function(){if(S.mx&&S.me)return xv();S.mx=null;if(S.mq){if(BANK&&BANK.length)return S.mq.step=="q"?qv():S.mq.step=="res"?rv():sv_();S.mq=null}return _home.apply(this,arguments)+xcard()+card()};
const _render=render;render=function(){_render.apply(this,arguments);if((S.mq||S.mx)&&S.tab=="home"&&S.me){const b=document.querySelector("header .ht b");if(b)b.textContent=S.mx?"الاختبار":"اختبر نفسك"}};
const _tab=act.tab;act.tab=function(d){if(d&&d.v=="home"&&S.tab=="home"&&S.mq&&S.mq.step!="q")S.mq=null;if(d&&d.v=="home"&&S.tab=="home"&&S.mx&&S.mx.step!="q")S.mx=null;return _tab.apply(this,arguments)};
})();
