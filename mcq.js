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

/* الربط مع التطبيق بدون تعديل app.js */
const _home=home;home=function(){if(S.mq){if(BANK&&BANK.length)return S.mq.step=="q"?qv():S.mq.step=="res"?rv():sv_();S.mq=null}return _home.apply(this,arguments)+card()};
const _render=render;render=function(){_render.apply(this,arguments);if(S.mq&&S.tab=="home"&&S.me){const b=document.querySelector("header .ht b");if(b)b.textContent="اختبر نفسك"}};
const _tab=act.tab;act.tab=function(d){if(d&&d.v=="home"&&S.tab=="home"&&S.mq&&S.mq.step!="q")S.mq=null;return _tab.apply(this,arguments)};
})();
