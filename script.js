'use strict';
document.getElementById('boot').hidden=true;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LEGACY='studysprint.v1',USERS='studysprint.users',SESS='studysprint.session';let KEY=LEGACY;
const BASE=['English','Hindi','Maths','Physics','Chemistry','Biology','History','Geography','Political Science','Computer Science','Economics','Science','Social Science','Sanskrit','Accountancy','Business Studies','EVS','General Knowledge'];
const blank=()=>({name:'',goal:60,sessions:[],tasks:[],exams:[],badges:null,mocks:0,cls:'',remind:null,ls:0,cat:null,toured:false});let S=blank();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));$('#sterr').hidden=true;return true}catch(e){const b=$('#sterr');b.hidden=false;b.textContent='⚠️ Couldn’t save your data. Your browser may be blocking storage or it is full, so changes will be lost when you close this page.';return false}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dk=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const todayK=()=>dk(Date.now());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fmt=m=>m>=60?Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':''):m+'m';
const minOn=k=>S.sessions.reduce((a,s)=>a+(dk(s.at)===k?s.min:0),0);
const dayAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return d};
function streak(){let n=0,i=minOn(todayK())>0?0:1;while(minOn(dk(dayAgo(i)))>0){n++;i++}return n}
function bestStreak(){const ds=[...new Set(S.sessions.map(s=>dk(s.at)))].sort();let b=0,c=0,p=null;ds.forEach(k=>{const d=new Date(k+'T00:00');c=p&&Math.round((d-p)/864e5)===1?c+1:1;p=d;b=Math.max(b,c)});return b}
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2800)};

/* navigation */
function show(v){$$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));$$('.nav [data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===v));window.scrollTo(0,0);render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b&&!$('#tour').hidden===false)show(b.dataset.view);else if(b&&$('#tour').hidden)show(b.dataset.view)});

/* sessions */
const canon=sb=>{const l=sb.toLowerCase();return subjList().find(x=>x.toLowerCase()===l)||sb};
function check(subj,raw,m,d,conf){if(!subj)return 'Enter a subject.';if(!d)return 'Pick a date.';const dt=new Date(d+'T12:00');if(isNaN(dt)||dk(dt)!==d||d<'2000-01-01')return 'That date isn’t valid.';if(d>todayK())return 'The date can’t be in the future.';
  if(!(raw>0))return 'Enter a study time above zero (no negatives).';if(m<1)return 'Study time must be at least 1 minute.';if(m>960)return 'One entry can’t be more than 16 hours.';if(!(conf>=1&&conf<=5)||conf%1)return 'Confidence must be a whole number from 1 to 5.';return ''}
function addSession(subject,min,at,conf){
  subject=canon((subject||'').trim()||'General');at=at||Date.now();conf=conf||3;const err=check(subject,min,min,dk(at),conf);if(err){toast(err);return false}
  const before=minOn(todayK())>=S.goal;S.sessions.push({id:uid(),subject,min,at,conf});
  if(!save()){S.sessions.pop();render();return false}
  render();const bn=lastBadge;lastBadge=null;toast((!before&&minOn(todayK())>=S.goal?'🎉 Daily goal reached! Great work.':'Saved: '+fmt(min)+' of '+subject)+(bn?' · 🏅 '+bn+' unlocked!':''));return true
}

/* render */
function render(){renderExtra();
  const h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  $('#hello').textContent=g+(S.name?', '+S.name:'')+' 👋';
  const t=minOn(todayK()),pct=Math.min(100,t/S.goal*100);
  $('#gring').style.strokeDasharray=pct+' 100';$('#goalcard').classList.toggle('done',t>=S.goal);
  $('#gmin').textContent=fmt(t);$('#gsub').textContent=Math.round(pct)+'% of your '+fmt(S.goal)+' goal today';
  $('#hint').textContent=t>=S.goal?'Goal done. Anything extra is a bonus.':t>0?fmt(S.goal-t)+' to go. You’ve got this.':'Nothing logged yet today. Start with one short sprint.';
  $('#streak').textContent=streak();
  let w=0;for(let i=0;i<7;i++)w+=minOn(dk(dayAgo(i)));$('#weekmin').textContent=fmt(w);
  if(document.activeElement!==$('#name'))$('#name').value=S.name;
  const gu=S.gu||'min';$('#gunit').value=gu;if(document.activeElement!==$('#goal'))$('#goal').value=gu==='hr'?+(S.goal/60).toFixed(2):S.goal;
  $('#subjects').innerHTML=subjList().map(s=>'<option value="'+esc(s)+'">').join('');subjChips();
  const open=S.tasks.filter(x=>!x.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);
  $('#soon').innerHTML=open.slice(0,3).map(taskHTML).join('')||'<div class="empty">No tasks yet. Add one in Plan.</div>';
  const all=[...open,...S.tasks.filter(x=>x.done)];
  $('#tasks').innerHTML=all.map(taskHTML).join('')||'<div class="empty">Your list is empty. Add your first task above.</div>';
  // stats
  $('#s-total').textContent=fmt(S.sessions.reduce((a,s)=>a+s.min,0));$('#s-best').textContent=bestStreak();
  const days=[...Array(7)].map((_,i)=>dayAgo(6-i)),vals=days.map(d=>minOn(dk(d))),mx=Math.max(30,...vals);
  $('#chart').innerHTML=days.map((d,i)=>'<div class="col'+(i===6?' t':'')+'"><span>'+(vals[i]||'')+'</span><i style="height:'+(vals[i]/mx*80)+'%"></i><span>'+'SMTWTFS'[d.getDay()]+'</span></div>').join('');
  const by=Object.create(null);S.sessions.forEach(s=>by[s.subject]=(by[s.subject]||0)+s.min);
  const ent=Object.entries(by).sort((a,b)=>b[1]-a[1]),top=ent[0]?ent[0][1]:1;
  $('#bysub').innerHTML=ent.map(([k,v])=>'<div class="sbar">'+esc(k)+' · '+fmt(v)+'<div><i style="width:'+v/top*100+'%"></i></div></div>').join('')||'<div class="empty">Log a session to see your subjects here.</div>';
  renderHist();
}
function subjList(){const seen=new Set(BASE.map(x=>x.toLowerCase())),extra=[];[...S.sessions,...S.tasks,...S.exams].forEach(x=>{const s=x.subject;if(s&&!seen.has(s.toLowerCase())){seen.add(s.toLowerCase());extra.push(s)}});const rel=relSubj();return[...rel,...BASE.filter(x=>!rel.includes(x)),...extra]}
function subjChips(){const l=subjList();$$('[data-for]').forEach(c=>{const v=($('#'+c.dataset.for).value||'').trim().toLowerCase();c.innerHTML=l.map(s=>'<button type="button" data-sub="'+esc(s)+'"'+(s.toLowerCase()===v?' class="on"':'')+'>'+esc(s)+'</button>').join('')})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(!b)return;$('#'+b.parentNode.dataset.for).value=b.dataset.sub;subjChips()});
['subj','m-subj','t-subj'].forEach(id=>$('#'+id).addEventListener('input',subjChips));
function taskHTML(t){
  let d='';if(t.due){const diff=Math.round((new Date(t.due+'T00:00')-new Date(todayK()+'T00:00'))/864e5);
    d=diff<0&&!t.done?'<span class="late">Overdue</span>':diff===0?'Due today':diff===1?'Due tomorrow':'Due '+new Date(t.due+'T00:00').toLocaleDateString(undefined,{day:'numeric',month:'short'})}
  return '<div class="item'+(t.done?' done':'')+'"><button class="chk" data-tog="'+t.id+'" aria-label="Mark done">'+(t.done?'✓':'')+'</button><div class="t"><b>'+esc(t.title)+'</b><small>'+[t.subject&&esc(t.subject),d].filter(Boolean).join(' · ')+'</small></div><button class="x" data-del-t="'+t.id+'" aria-label="Delete task">✕</button></div>';
}
document.addEventListener('click',e=>{
  const g=a=>e.target.closest('['+a+']');let b;
  if(b=g('data-tog')){const t=S.tasks.find(x=>x.id===b.dataset.tog);t.done=!t.done;save();render();if(t.done)toast('Task done ✅')}
  else if(b=g('data-del-t')){S.tasks=S.tasks.filter(x=>x.id!==b.dataset.delT);save();render()}
  else if(b=g('data-del-s')){if(confirm('Delete this study entry? This cannot be undone.')){S.sessions=S.sessions.filter(x=>x.id!==b.dataset.delS);if(EID===b.dataset.delS)resetManual();save();render()}}
  else if(b=g('data-edit-s')){const s=S.sessions.find(x=>x.id===b.dataset.editS);if(!s)return;EID=s.id;show('focus');$('#m-subj').value=s.subject;$('#m-min').value=s.min;$('#m-unit').value='min';$('#m-date').value=dk(s.at);$('#m-conf').value=s.conf;$('#m-go').textContent='Save changes';$('#m-cancel').hidden=false;$('#m-h').textContent='Edit this session';$('#m-err').textContent='';subjChips();$('#manual').scrollIntoView({behavior:'smooth'})}
});
$('#taskform').onsubmit=e=>{e.preventDefault();S.tasks.push({id:uid(),title:$('#t-title').value.trim(),subject:$('#t-subj').value.trim(),due:$('#t-due').value,done:false});save();e.target.reset();render();toast('Task added')};
let EID=null;
function resetManual(){EID=null;$('#manual').reset();$('#m-date').value=todayK();$('#m-err').textContent='';$('#m-go').textContent='Save session';$('#m-cancel').hidden=true;$('#m-h').textContent='Already studied? Add it';subjChips()}
$('#m-cancel').onclick=resetManual;
$('#manual').onsubmit=e=>{e.preventDefault();const raw=+$('#m-min').value,m=Math.round(raw*($('#m-unit').value==='hr'?60:1)),d=$('#m-date').value,sb=$('#m-subj').value.trim(),cf=+$('#m-conf').value,err=check(sb,raw,m,d,cf);
  if(err){$('#m-err').textContent=err;return}
  const at=new Date(d+'T12:00').getTime();
  if(EID){const s=S.sessions.find(x=>x.id===EID);if(!s){toast('That entry no longer exists.');resetManual();return}const o={...s};Object.assign(s,{subject:canon(sb),min:m,at,conf:cf});if(!save()){Object.assign(s,o);render();return}render();toast('Changes saved ✅');resetManual()}
  else if(addSession(sb,m,at,cf))resetManual()};
$('#name').oninput=e=>{S.name=e.target.value.trim();save();render()};
const gMin=()=>Math.round((+$('#goal').value||60)*($('#gunit').value==='hr'?60:1));
$('#goal').onchange=()=>{S.goal=Math.min(960,Math.max(5,gMin()));save();render()};
$('#gunit').onchange=()=>{S.gu=$('#gunit').value;save();$('#goal').value=S.gu==='hr'?+(S.goal/60).toFixed(2):S.goal;render()};
$('#reset').onclick=()=>{if(confirm('Erase all sessions, tasks and settings? This cannot be undone.')){S=Object.assign(blank(),{toured:true});save();render()}};

/* timer */
const T={dur:25,left:25*6e4,run:false,end:0,id:null,brk:false,fd:25};
const pad=n=>String(n).padStart(2,'0');
function drawT(){
  const s=Math.ceil(T.left/1000),hh=Math.floor(s/3600),c=(hh?hh+':':'')+pad(Math.floor(s%3600/60))+':'+pad(s%60);
  $('#clock').textContent=$('#z-clock').textContent=c;$('#clock').classList.toggle('long',hh>0);
  $('#tring').style.strokeDasharray=(100*(1-T.left/(T.dur*6e4)))+' 100';
  document.title=T.run?c+' · StudySprint':'StudySprint';
  $('#tgo').textContent=$('#z-go').textContent=T.run?'Pause':T.left<T.dur*6e4?'Resume':T.brk?'Start break':'Start';
  $('#v-focus').classList.toggle('running',T.run);
  $('#z-sub').textContent=T.brk?'Break time 💧 stretch and breathe':($('#subj').value.trim()||'Focus time');
  $('#tdone').textContent=T.brk?'Skip break':'Finish & save';
  $('#tnote').textContent=T.brk?'Breaks help you remember more. Back to work when it ends.':'Your session saves automatically when the timer ends.';
}
function setDur(m){if(T.run)return;T.brk=false;$('#brk').hidden=true;T.dur=T.fd=m;T.left=m*6e4;drawT()}
function stopT(){clearInterval(T.id);T.run=false}
function elapsed(){return Math.round((T.dur*6e4-T.left)/6e4)}
function resetT(){stopT();T.brk=false;T.dur=T.fd;T.left=T.dur*6e4;drawT()}
function startT(){T.run=true;T.end=Date.now()+T.left;T.id=setInterval(()=>{T.left=T.end-Date.now();T.left<=0?doneT():drawT()},250);drawT()}
function doneT(){const m=T.dur,b=T.brk;stopT();closeZen();try{navigator.vibrate&&navigator.vibrate(300)}catch(e){}
  if(b){resetT();toast('Break over. Ready for the next sprint? 💪');return}
  addSession($('#subj').value.trim(),m,Date.now(),+$('#t-conf').value);resetT();$('#brk').hidden=false}
function startBreak(m){stopT();T.brk=true;T.dur=m;T.left=m*6e4;$('#brk').hidden=true;startT()}
function closeZen(){$('#zen').hidden=true;try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}}
$('#tgo').onclick=$('#z-go').onclick=()=>{if(T.run){stopT();drawT()}else{$('#brk').hidden=true;startT()}};
$('#tdone').onclick=()=>{if(T.brk){resetT();return}const m=elapsed();if(m<1){toast('Study for at least a minute to save a session.');return}stopT();addSession($('#subj').value.trim(),m,Date.now(),+$('#t-conf').value);resetT();$('#brk').hidden=false};
$('#brk').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;+b.dataset.b?startBreak(+b.dataset.b):$('#brk').hidden=true};
$('#zenbtn').onclick=()=>{$('#zen').hidden=false;try{Promise.resolve(document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()).catch(()=>{})}catch(e){}if(!T.run){$('#brk').hidden=true;startT()}else drawT()};
$('#z-exit').onclick=closeZen;
let unit='min';const PRE={min:[15,25,45,60],hr:[1,1.5,2,3]};
function presets(){const hr=unit==='hr';$('#presets').innerHTML=PRE[unit].map(v=>'<button data-v="'+v+'"'+(v===(hr?1:25)?' class="on"':'')+'>'+v+(hr?' hr':' min')+'</button>').join('');
  $('#cust').placeholder=hr?'hours':'min';$('#cust').step=hr?0.25:1;$('#cust').value='';$$('#unit button').forEach(b=>b.classList.toggle('on',b.dataset.u===unit));setDur(hr?60:25)}
$('#unit').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.u===unit)return;if(T.run){toast('Pause or finish the timer to change units.');return}unit=b.dataset.u;presets()};
$('#presets').onclick=e=>{const b=e.target.closest('button');if(!b||T.run)return;$$('#presets button').forEach(x=>x.classList.toggle('on',x===b));$('#cust').value='';setDur(Math.round(+b.dataset.v*(unit==='hr'?60:1)))};
$('#cust').oninput=e=>{const m=Math.min(480,Math.round(+e.target.value*(unit==='hr'?60:1)));if(m>=1){$$('#presets button').forEach(x=>x.classList.remove('on'));setDur(m)}};

/* tutorial */
const steps=[
 {e:'🚀',t:'Welcome to StudySprint',x:'Track what you study, plan what’s next and build a streak. This 30-second tour shows you around.'},
 {sel:'#goalcard',v:'today',e:'🎯',t:'Your daily goal',x:'This ring fills as you study. When it turns green, you’ve hit your goal. You can change the goal at the bottom of this page.'},
 {sel:'#n-focus',v:'focus',e:'⏱️',t:'Focus: start a sprint',x:'Tap a subject or type your own, choose minutes or hours, pick a length and press Start. The session saves itself when time is up, then offers a short break. Full-screen focus mode hides everything else. Studied without the timer? Add it by hand below.'},
 {sel:'#n-plan',v:'plan',e:'✅',t:'Plan: stay ahead',x:'Add tasks with a due date, and exams with a live countdown. Your next exam shows on Today.'},
 {sel:'#n-stats',v:'stats',e:'📈',t:'Progress: see it grow',x:'Your last 7 days, your top subjects and your streak all live here. Come back daily to keep the flame going.'},
 {sel:'#cat',e:'🐱',t:'Meet Coach Whiskers',x:'Tap me to ask study questions or get a plan for today. You can even grab me and throw me anywhere on the screen!'},
 {sel:'#replay',v:'today',e:'🎉',t:'You’re ready',x:'Everything is saved on this device only, no account needed. Replay this tour anytime with this button.'}
];
let si=0;
function tour(i){
  si=i;const s=steps[i],box=$('#tcard');$('#tour').hidden=false;
  if(s.v)show2(s.v);
  $('#temo').textContent=s.e;$('#ttitle').textContent=s.t;$('#ttext').textContent=s.x;
  $('#tdots').innerHTML=steps.map((_,k)=>'<i'+(k===i?' class="on"':'')+'></i>').join('');
  $('#tback').style.visibility=i?'visible':'hidden';$('#tnext').textContent=i===steps.length-1?'Let’s go!':'Next';
  box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');
  setTimeout(place,80);
}
function show2(v){$$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));$$('.nav [data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===v));render()}
function place(){
  if($('#tour').hidden)return;
  const s=steps[si],box=$('#tcard'),sp=$('#spot'),vw=innerWidth,vh=innerHeight,w=box.offsetWidth,h=box.offsetHeight,cl=(n,a,b)=>Math.max(a,Math.min(b,n));
  const el=s.sel&&$(s.sel);
  if(!el){sp.className='';Object.assign(sp.style,{left:vw/2+'px',top:vh/2+'px',width:'0px',height:'0px'});box.style.left=(vw-w)/2+'px';box.style.top=(vh-h)/2+'px';return}
  el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect(),p=6;
  sp.className='pulse';Object.assign(sp.style,{left:r.left-p+'px',top:r.top-p+'px',width:r.width+2*p+'px',height:r.height+2*p+'px'});
  let l,t;
  if(vw>=820&&r.right<260){l=r.right+20;t=cl(r.top,12,vh-h-12)}
  else if(r.top>vh/2){t=r.top-h-18;l=cl(r.left+r.width/2-w/2,12,vw-w-12)}
  else{t=r.bottom+18;l=cl(r.left+r.width/2-w/2,12,vw-w-12)}
  box.style.left=l+'px';box.style.top=cl(t,12,vh-h-12)+'px';
}
function endTour(){$('#tour').hidden=true;S.toured=true;save();show('today')}
$('#tnext').onclick=()=>si<steps.length-1?tour(si+1):endTour();
$('#tback').onclick=()=>si&&tour(si-1);
$('#tskip').onclick=endTour;
$('#replay').onclick=()=>tour(0);
addEventListener('resize',place);
document.addEventListener('keydown',e=>{if($('#tour').hidden)return;if(e.key==='Escape')endTour();if(e.key==='ArrowRight')$('#tnext').click();if(e.key==='ArrowLeft')$('#tback').click()});

/* start */
$('#m-date').value=todayK();$('#m-date').max=todayK();
presets();

/* data loading (no accounts) */
function normalize(r){const b=blank();if(!r||typeof r!=='object'||Array.isArray(r))return b;const n=(v,d)=>Number.isFinite(+v)?+v:d,A=v=>Array.isArray(v)?v:[],str=(v,l)=>String(v==null?'':v).slice(0,l),idf=v=>str(v,40).replace(/[^\w-]/g,'')||uid(),uniq=a=>{const q=new Set();return a.filter(x=>!q.has(x.id)&&q.add(x.id))};
  b.name=str(r.name,20);b.goal=Math.min(960,Math.max(5,n(r.goal,60)));b.gu=r.gu==='hr'?'hr':'min';b.cls=str(r.cls,10);b.toured=!!r.toured;
  b.sessions=A(r.sessions).map(s=>s&&typeof s==='object'?{id:idf(s.id),subject:str(s.subject,24).trim()||'General',min:Math.round(n(s.min,0)),at:n(s.at,0),conf:Math.min(5,Math.max(1,Math.round(n(s.conf,3))))}:null).filter(s=>s&&s.min>=1&&s.min<=960&&s.at>0);
  b.tasks=A(r.tasks).map(x=>x&&typeof x==='object'&&x.title?{id:idf(x.id),title:str(x.title,60),subject:str(x.subject,24),due:/^\d{4}-\d\d-\d\d$/.test(x.due)?x.due:'',done:!!x.done}:null).filter(Boolean);
  b.exams=A(r.exams).map(x=>x&&typeof x==='object'&&x.name&&n(x.at,0)>0?{id:idf(x.id),name:str(x.name,40),subject:str(x.subject,24),at:n(x.at,0)}:null).filter(Boolean);
  b.sessions=uniq(b.sessions).slice(0,5000);b.tasks=uniq(b.tasks).slice(0,2000);b.exams=uniq(b.exams).slice(0,500);b.badges=Array.isArray(r.badges)?r.badges.filter(x=>BADGES.some(y=>y.id===x)):null;b.mocks=Math.max(0,Math.min(9999,Math.round(n(r.mocks,0))));const c=r.cat;b.cat=c&&Number.isFinite(+c.x)&&Number.isFinite(+c.y)?{x:+c.x,y:+c.y}:null;return b}
function renderReport(){const wk=i=>minOn(dk(dayAgo(i)));let a=0,b=0,best=null;
  for(let i=0;i<7;i++){const m=wk(i);a+=m;if(m>0&&(!best||m>best.m))best={m,d:dayAgo(i)}}for(let i=7;i<14;i++)b+=wk(i);
  if(!a){$('#report').innerHTML='<span class="sub">No study logged in the last 7 days. Log a session and your report card appears here.</span>';return}
  const cut=dk(dayAgo(6)),ss=S.sessions.filter(s=>dk(s.at)>=cut),by=Object.create(null);ss.forEach(s=>by[s.subject]=(by[s.subject]||0)+s.min);
  const top=Object.entries(by).sort((x,y)=>y[1]-x[1])[0],avg=ss.reduce((x,s)=>x+s.conf,0)/ss.length,df=b?Math.round((a-b)/b*100):null;
  const line=df===null?'This is your first full week. Great start! 🌱':df>0?'Up '+df+'% from the week before. Keep it going! 🚀':df<0?'Down '+(-df)+'% from the week before. One short sprint today gets you back on track.':'Same as last week. Nice and steady!';
  const rows=[['Total',fmt(a)],['Sessions',ss.length],['Best day',best.d.toLocaleDateString(undefined,{weekday:'long'})+' · '+fmt(best.m)],['Top subject',top[0]+' · '+fmt(top[1])],['Average confidence',avg.toFixed(1)+' / 5']];
  $('#report').innerHTML='<b class="rline">'+esc(line)+'</b>'+rows.map(x=>'<div class="rrow"><span>'+x[0]+'</span><b>'+esc(String(x[1]))+'</b></div>').join('')}
/* practice exam */
const X={run:false,end:0,dur:0,id:0,warn:0,sub:'',el:1},guard=e=>{e.preventDefault();e.returnValue=''};
const xFmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600);return(h?h+':':'')+pad(Math.floor(s%3600/60))+':'+pad(s%60)};
function xDraw(){if(!X.run)return;const left=X.end-Date.now(),m=left/6e4,lv=m<=1&&X.dur>3?3:m<=5&&X.dur>10?2:m<=10&&X.dur>20?1:0;
  $('#x-clock').textContent=xFmt(left);$('#x-bar').style.width=Math.min(100,100-left/(X.dur*6e4)*100)+'%';$('#xm').dataset.lvl=lv;
  if(lv>X.warn){X.warn=lv;const w=['','⏰ 10 minutes left. Check your answers soon.','⚠️ 5 minutes left! Finish your last questions.','🚨 1 minute left!'][lv];$('#x-msg').textContent=w;toast(w)}
  if(left<=0)xEnd(true)}
function xStart(sub,min){X.sub=sub;X.dur=min;X.end=Date.now()+min*6e4;X.warn=0;X.run=true;$('#x-sub').textContent='Practice exam · '+sub;$('#x-msg').textContent='Good luck! 🍀';$('#xm').dataset.lvl=0;$('#xm').hidden=false;xDraw();X.id=setInterval(xDraw,500);addEventListener('beforeunload',guard)}
function xEnd(up){clearInterval(X.id);X.run=false;removeEventListener('beforeunload',guard);X.el=Math.min(X.dur,Math.max(1,Math.round((Date.now()-(X.end-X.dur*6e4))/6e4)));
  $('#x-clock').textContent=up?'00:00':xFmt(X.end-Date.now());$('#x-msg').textContent=up?'⏹ Time’s up! Pens down ✏️':'Finished early. Nice work!';$('#x-run').hidden=true;$('#x-done').hidden=false}
function xClose(){$('#xm').hidden=true;$('#x-run').hidden=false;$('#x-done').hidden=true;$('#x-bar').style.width='0'}
$('#pxform').onsubmit=e=>{e.preventDefault();const raw=+$('#px-min').value,m=Math.round(raw*($('#px-unit').value==='hr'?60:1)),er=$('#px-err');
  if(!(raw>0)){er.textContent='Enter a time limit above zero.';return}if(m<1||m>480){er.textContent='Choose between 1 minute and 8 hours.';return}er.textContent='';
  if(T.run){stopT();drawT()}closeZen();xStart(canon($('#px-subj').value.trim()||'General'),m)};
$('#x-fin').onclick=()=>{if(confirm('Finish the practice exam now?'))xEnd(false)};
$('#x-save').onclick=()=>{if(addSession(X.sub,X.el,Date.now(),+$('#x-conf').value)){S.mocks=(S.mocks||0)+1;save();xClose();render()}};
$('#x-skip').onclick=xClose;
document.addEventListener('visibilitychange',()=>{if(X.run)xDraw()});
/* backup and restore */
$('#bk-save').onclick=()=>{try{const blob=new Blob([JSON.stringify({app:'StudySprint',v:1,saved:new Date().toISOString(),data:S},null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='studysprint-backup-'+todayK()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Backup downloaded ⬇️')}catch(e){toast('Couldn’t create the backup.')}};
$('#bk-load').onclick=()=>$('#bk-file').click();
$('#bk-file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>5e6){toast('That file is too big to be a StudySprint backup.');return}
  const rd=new FileReader();rd.onerror=()=>toast('Couldn’t read that file.');
  rd.onload=()=>{let j;try{j=JSON.parse(rd.result)}catch(x){toast('That isn’t a valid backup file.');return}
    const d=j&&j.app==='StudySprint'&&j.data;if(!d||!Array.isArray(d.sessions)){toast('That isn’t a StudySprint backup.');return}
    const n=normalize(d);if(!confirm('Restore this backup? It replaces your current '+S.sessions.length+' sessions with '+n.sessions.length+'.'))return;
    const old=S;S=n;S.toured=true;if(!save()){S=old;render();return}render();toast('Backup restored ✅')};
  rd.readAsText(f)};
function startApp(){let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){const b=$('#sterr');b.hidden=false;b.textContent='Your saved data couldn’t be read, so StudySprint started fresh.'}
  S=normalize(raw);show('today');showCat();if(!S.cls)$('#cls').hidden=false;else if(!S.toured)setTimeout(()=>tour(0),500);setTimeout(greetCat,1200)}
function setTheme(v){document.documentElement.dataset.theme=v;try{localStorage.setItem('studysprint.theme',v)}catch(e){}$$('#theme button').forEach(b=>b.classList.toggle('on',b.dataset.t===v))}
$('#theme').onclick=e=>{const b=e.target.closest('button');if(b)setTheme(b.dataset.t)};
let th='dark';try{th=localStorage.getItem('studysprint.theme')||'dark'}catch(e){}setTheme(th);
/* class, exams, reminder */
const CLS=['1','2','3','4','5','6','7','8','9','10','11','12','College','Other'],clsName=c=>+c?'Class '+c:c;
const BANDS=[[1,5,['English','Hindi','Maths','EVS','General Knowledge']],[6,10,['English','Hindi','Maths','Science','Social Science','Computer Science','Sanskrit']],[11,12,['Physics','Chemistry','Maths','Biology','English','Computer Science','Economics','Accountancy','Business Studies','Political Science','History','Geography']]];
function relSubj(){const c=+S.cls,b=BANDS.find(x=>c>=x[0]&&c<=x[1]);return b?b[2]:[]}
$('#cgrid').innerHTML=CLS.map(c=>'<button data-c="'+c+'">'+clsName(c)+'</button>').join('');
$('#clsel').innerHTML='<option value="">Not set</option>'+CLS.map(c=>'<option value="'+c+'">'+clsName(c)+'</option>').join('');
$('#cgrid').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.cls=b.dataset.c;save();$('#cls').hidden=true;render();say('Got it, '+clsName(S.cls)+'! 🐾',4000);if(!S.toured)setTimeout(()=>tour(0),500)};
$('#clsel').onchange=e=>{S.cls=e.target.value;save();render()};
const cd=ms=>{if(ms<=0)return 'Finished';const s=Math.floor(ms/1e3),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+'d '+h+'h '+m+'m':h+'h '+m+'m '+pad(s%60)+'s'};
const tickEx=()=>$$('[data-at]').forEach(e=>e.textContent=cd(+e.dataset.at-Date.now()));
setInterval(()=>{if(!document.hidden)tickEx()},1000);
const nextExam=()=>S.exams.filter(e=>e.at>Date.now()).sort((a,b)=>a.at-b.at)[0];
function renderExtra(){
  const now=Date.now(),ex=[...S.exams].sort((a,b)=>a.at-b.at),nx=nextExam();
  $('#exams').innerHTML=ex.map(e=>'<div class="item'+(e.at<=now?' done':'')+'"><div class="t"><b>'+esc(e.name)+'</b><small>'+[e.subject&&esc(e.subject),new Date(e.at).toLocaleString(undefined,{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})].filter(Boolean).join(' · ')+'</small></div><b class="cdn" data-at="'+e.at+'"></b><button class="x" data-del-e="'+e.id+'" aria-label="Delete exam">✕</button></div>').join('')||'<div class="empty">No exams yet. Add one to see a live countdown.</div>';
  $('#examcard').hidden=!nx;if(nx){$('#ex-name').textContent=nx.name+(nx.subject?' · '+nx.subject:'');$('#ex-cd').dataset.at=nx.at}
  $('#clsel').value=S.cls||'';
  const r=S.remind&&!minOn(todayK());$('#remind').hidden=!r;
  if(r){$('#r-t').textContent='👋 Welcome back!';$('#r-x').textContent='It’s been '+S.remind.gap+' days since you last studied. A quick 15-minute revision of '+S.remind.subj+' keeps it fresh.'}
  renderDash();tickEx()}
$('#examform').onsubmit=e=>{e.preventDefault();const at=new Date($('#e-at').value).getTime();if(!at||at<Date.now()){toast('Pick a date and time in the future.');return}
  S.exams.push({id:uid(),name:$('#e-name').value.trim(),subject:$('#e-subj').value.trim(),at});save();e.target.reset();render();toast('Exam added 📅')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-del-e]');if(b){S.exams=S.exams.filter(x=>x.id!==b.dataset.delE);save();render()}});
function revSubj(){const w=weakest();return w?w.s:(relSubj()[0]||'Maths')}
function oldRevSubj(){const ex=nextExam();if(ex&&ex.subject&&ex.at-Date.now()<7*864e5)return ex.subject;const l={};S.sessions.forEach(s=>l[s.subject]=Math.max(l[s.subject]||0,s.at));const o=Object.entries(l).sort((a,b)=>a[1]-b[1]);return o[0]?o[0][0]:(relSubj()[0]||'Maths')}
$('#r-go').onclick=()=>{const s=S.remind&&S.remind.subj;S.remind=null;save();show('focus');if(!T.run){$('#subj').value=s||'';unit='min';presets();const b=$('#presets button[data-v="15"]');b&&b.click();subjChips()}};
$('#r-no').onclick=()=>{S.remind=null;save();render()};

/* dashboard, alerts, history */
const dayDiff=d=>Math.round((new Date(todayK()+'T00:00')-new Date(d+'T00:00'))/864e5);
function lastDate(sub){let m='';S.sessions.forEach(s=>{if(s.subject.toLowerCase()===sub.toLowerCase()){const d=dk(s.at);if(d>m)m=d}});return m}
function weakest(){const a=Object.create(null);S.sessions.forEach(s=>(a[s.subject]=a[s.subject]||[]).push(s.conf));let w=null;for(const k in a){const v=a[k].reduce((x,y)=>x+y,0)/a[k].length;if(!w||v<w.avg)w={s:k,avg:v}}return w}
function renderDash(){renderReport();renderBadges();const t=minOn(todayK()),al=[t>=S.goal?'🎉 Daily goal reached! Anything extra is a bonus.':'🎯 '+fmt(S.goal-t)+' left to reach today’s goal.'];
  ['Science',...S.sessions.map(s=>s.subject)].filter((s,i,a)=>a.findIndex(x=>x.toLowerCase()===s.toLowerCase())===i).map(s=>{const d=lastDate(s);return{s,n:d?dayDiff(d):null}}).filter(x=>x.n===null?x.s==='Science':x.n>=3).sort((a,b)=>(b.n==null?99:b.n)-(a.n==null?99:a.n)).slice(0,3)
    .forEach(x=>al.push(x.n===null?'📚 You haven’t studied Science yet. Try a 25 minute sprint?':'📚 '+x.s+' has not been studied for '+x.n+' days. A short revision would help.'));
  $('#alerts').innerHTML=al.map(a=>'<div class="item">'+esc(a)+'</div>').join('');
  const w=weakest();$('#weak').innerHTML=w?'<b>'+esc(w.s)+'</b> <span class="sub">average confidence '+w.avg.toFixed(1)+' / 5</span>':'<span class="sub">Log a session with a confidence rating to find your weakest subject.</span>';
  const by=Object.create(null);S.sessions.forEach(s=>by[s.subject]=(by[s.subject]||0)+s.min);const en=Object.entries(by).sort((a,b)=>b[1]-a[1]),tp=en[0]?en[0][1]:1;
  $('#bysub2').innerHTML=en.map(([k,v])=>'<div class="sbar">'+esc(k)+' · '+fmt(v)+'<div><i style="width:'+v/tp*100+'%"></i></div></div>').join('')||'<div class="empty">Your subjects will appear here after your first session.</div>'}
const stars=c=>'<span class="stars">'+'★'.repeat(c)+'☆'.repeat(5-c)+'</span>';
function sessList(){const q=$('#f-q').value.trim().toLowerCase(),sb=$('#f-s').value,a=$('#f-from').value,b=$('#f-to').value;
  return S.sessions.filter(s=>{const d=dk(s.at);return(!sb||s.subject===sb)&&(!a||d>=a)&&(!b||d<=b)&&(!q||(s.subject+' '+d+' '+s.min+' '+fmt(s.min)).toLowerCase().includes(q))}).sort((x,y)=>{const a=dk(x.at),b=dk(y.at);return a<b?1:a>b?-1:y.at-x.at})}
function renderHist(){const sel=$('#f-s'),cur=sel.value;sel.innerHTML='<option value="">All subjects</option>'+[...new Set(S.sessions.map(s=>s.subject))].sort().map(s=>'<option'+(s===cur?' selected':'')+'>'+esc(s)+'</option>').join('');
  const l=sessList();$('#recent').innerHTML=l.slice(0,100).map(s=>'<div class="item"><div class="t"><b>'+esc(s.subject)+'</b><small>'+new Date(s.at).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' · '+stars(s.conf)+'</small></div><b>'+fmt(s.min)+'</b><button class="x" data-edit-s="'+s.id+'" aria-label="Edit session">✎</button><button class="x" data-del-s="'+s.id+'" aria-label="Delete session">✕</button></div>').join('')||'<div class="empty">'+(S.sessions.length?'No sessions match your filters. Try clearing them.':'No study sessions yet. Log one from the Focus tab.')+'</div>'}
['f-q','f-s','f-from','f-to'].forEach(id=>$('#'+id).addEventListener('input',renderHist));
$('#f-clear').onclick=()=>{['f-q','f-s','f-from','f-to'].forEach(id=>$('#'+id).value='');renderHist()};
if(window.visualViewport){const f=()=>document.documentElement.style.setProperty('--vvh',visualViewport.height+'px');visualViewport.addEventListener('resize',f);f()}

/* cat: drag it, throw it */
const cat=$('#cat'),CS=64,CP={x:0,y:0,vx:0,vy:0,drag:false,raf:0};let CH=[],bubT;
function catPlace(x,y){CP.x=Math.max(0,Math.min(innerWidth-CS,x));CP.y=Math.max(0,Math.min(innerHeight-CS,y));cat.style.transform='translate('+CP.x+'px,'+CP.y+'px)'}
function showCat(){const p=S.cat;cat.hidden=false;catPlace(p?p.x:innerWidth-CS-14,p?p.y:innerHeight-CS-100)}
function say(t,ms){clearTimeout(bubT);const b=$('#cbub');if(!t){b.classList.remove('show');return}b.textContent=t;b.className='bub show '+(CP.x>innerWidth/2?'r':'l')+(CP.y<120?' d':'');bubT=setTimeout(()=>b.classList.remove('show'),ms||6000)}
function fly(){cancelAnimationFrame(CP.raf);const cb=cat.querySelector('.cb');
  const step=()=>{let x=CP.x+CP.vx,y=CP.y+CP.vy;const mx=innerWidth-CS,my=innerHeight-CS;
    if(x<0||x>mx){CP.vx*=-.7;x=Math.max(0,Math.min(mx,x))}if(y<0||y>my){CP.vy*=-.7;y=Math.max(0,Math.min(my,y))}
    catPlace(x,y);CP.vx*=.965;CP.vy*=.965;cb.style.transform='rotate('+Math.max(-30,Math.min(30,CP.vx*3))+'deg)';
    if(Math.hypot(CP.vx,CP.vy)>.3)CP.raf=requestAnimationFrame(step);else{cb.style.transform='';S.cat={x:CP.x,y:CP.y};save()}};
  CP.raf=requestAnimationFrame(step)}
cat.addEventListener('pointerdown',e=>{cat.setPointerCapture(e.pointerId);cancelAnimationFrame(CP.raf);CP.drag=true;CP.moved=0;CP.ox=e.clientX-CP.x;CP.oy=e.clientY-CP.y;CP.h=[{x:e.clientX,y:e.clientY,t:performance.now()}];cat.classList.add('grab');say(null)});
cat.addEventListener('pointermove',e=>{if(!CP.drag)return;const nx=e.clientX-CP.ox,ny=e.clientY-CP.oy;CP.moved+=Math.abs(nx-CP.x)+Math.abs(ny-CP.y);catPlace(nx,ny);CP.h.push({x:e.clientX,y:e.clientY,t:performance.now()});if(CP.h.length>6)CP.h.shift()});
const upCat=e=>{if(!CP.drag)return;CP.drag=false;cat.classList.remove('grab');
  if(CP.moved<8){if(e.type==='pointerup')toggleChat();return}
  const a=CP.h[0],b=CP.h[CP.h.length-1],dt=Math.max(1,b.t-a.t),old=e.type==='pointercancel'||performance.now()-b.t>90,c=v=>Math.max(-45,Math.min(45,v));
  CP.vx=old?0:c((b.x-a.x)/dt*16);CP.vy=old?0:c((b.y-a.y)/dt*16);S.cat={x:CP.x,y:CP.y};save();fly()};
['pointerup','pointercancel'].forEach(ev=>cat.addEventListener(ev,upCat));
cat.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleChat()}});
addEventListener('resize',()=>{if(!cat.hidden)catPlace(CP.x,CP.y)});
function greetCat(){if(cat.hidden)return;const ex=nextExam();
  if(S.remind&&!minOn(todayK()))say('Welcome back! Quick '+S.remind.subj+' revision? 📚',8000);
  else if(ex&&ex.at-Date.now()<3*864e5)say('Your '+ex.name+' is close! Let’s revise 💪',8000);
  else say(['Meow! Ready for a sprint? 🐾','Tap me to ask a study question!','Drag me around, I like it 😸'][Math.random()*3|0],5000)}

/* coach (works offline, no AI service) */
function toggleChat(){const c=$('#chat');c.hidden=!c.hidden;if(!c.hidden){if(!CH.length)addMsg('Meow! I’m Coach Whiskers 🐱, your study buddy'+(S.name?', '+S.name:'')+'. '+(+S.cls?'I see you’re in Class '+S.cls+'. ':'')+'I work offline, so I can’t search the internet, but I can give study tips, plan your day, check your progress and do quick maths. What do you need?','c');$('#cmsgs').scrollTop=1e9}}
function addMsg(t,w){CH.push([w,t]);const d=document.createElement('div');d.className='m '+w;d.textContent=t;$('#cmsgs').appendChild(d);$('#cmsgs').scrollTop=1e9}
function ask(q){q=q.trim();if(!q)return;addMsg(q,'u');cat.classList.add('think');setTimeout(()=>{cat.classList.remove('think');addMsg(coach(q),'c')},450+Math.random()*350)}
$('#cform').onsubmit=e=>{e.preventDefault();const v=$('#cin').value;$('#cin').value='';ask(v)};
$('#qr').onclick=e=>{const b=e.target.closest('button');if(b)ask(b.textContent)};
$('#cx').onclick=()=>$('#chat').hidden=true;
const SUBT={maths:'Maths is a practice game. Learn each formula with one solved example, then do about 10 questions a day without peeking at the solution. Keep an error notebook of your mistakes and redo them every weekend.',
physics:'In Physics, understand the concept first, then derive the formula once yourself. For every numerical, draw a diagram, list the given data with units, then solve. Revise formulas and units daily.',
chemistry:'Split Chemistry into three parts: Physical (practise numericals), Organic (write reactions and mechanisms out by hand), Inorganic (flashcards and periodic-table trends). Revise reactions weekly.',
biology:'In Biology, draw and label diagrams because they are easy marks. Make short keyword notes, use mnemonics for lists, and quiz yourself on NCERT lines since many questions come straight from them.',
english:'For English, read a little every day, like a news article or a story. Learn grammar rules with examples, write one short paragraph or letter daily, and follow the exam format for letters and essays.',
hindi:'For Hindi, read lessons aloud, write the summary in your own words, and learn vyakaran (sandhi, samas, karak) with examples. Practise letters and essays in the exam format.',
history:'For History, build a timeline and link causes to effects. Keep short notes on dates, people and why events mattered, and practise "what, why, result" answers.',
geography:'In Geography, practise maps often and draw diagrams for processes. Learn each definition with one example, and connect topics like climate, crops and population.',
polsci:'For Political Science, understand how institutions work (Parliament, courts, the Constitution) with real examples. Make comparison tables, list key articles and acts, and write answers in clear points.',
computer:'For Computer Science, code a little every day, even 15 minutes. Dry-run programs on paper, learn syntax by typing it, and revise definitions, SQL queries and output questions.',
economics:'For Economics, learn every concept with a real-life example, practise drawing and reading graphs like demand and supply, and revise definitions and formulas with flashcards.',
accountancy:'For Accountancy, solve at least one full problem daily: journal entries, ledgers, final accounts. Learn the golden rules and keep your format neat, since presentation earns marks.',
business:'For Business Studies, learn definitions with one example each, make tables of differences, link concepts to real companies and practise case studies.',
social:'For Social Science, split it into History, Geography, Civics and Economics. Make timelines, practise maps, write short notes and revise one section each day.',
science:'For Science, read the NCERT chapter, then make short notes with diagrams and formulas. Practise numericals daily and explain each idea aloud in your own words.',
sanskrit:'For Sanskrit, write the shabd-roop and dhatu-roop tables a little every day, practise translation, and recite shlokas aloud.',
evs:'For EVS, connect each topic to real life, draw simple diagrams and explain what you learned to someone at home.'};
const SUBR=[['computer|coding|programming|python','computer'],['political|civics|polity|constitution','polsci'],['social science|sst|social studies','social'],['economics','economics'],['accountancy|accounts','accountancy'],['business','business'],['geography|geo(?![a-z])','geography'],['history','history'],['chemistry|chem(?![a-z])','chemistry'],['physics','physics'],['biology|bio(?![a-z])','biology'],['math|geometry|algebra|trigonometry|calculus','maths'],['english','english'],['hindi','hindi'],['sanskrit','sanskrit'],['evs|environmental','evs'],['science','science']].map(([p,k])=>[new RegExp('\\b(?:'+p+')','i'),k]);
const TIPS={pomodoro:'Try study sprints: 25 focused minutes with no distractions, then a 5 minute break. After 4 sprints, take a longer 15 to 20 minute break. In the Focus tab, pick a subject and press Start.',
recall:'Active recall beats rereading. Close the book, write or say everything you remember, then check what you missed. Repeat after 1 day, 3 days and 7 days (spaced repetition). Mnemonics, stories and diagrams help too.',
notes:'Good notes are short: headings, key terms, one diagram and one example per topic. Rewrite each chapter into a single page for fast revision, and use mind maps for big topics.',
focus:'To focus: keep your phone in another room, use the Focus timer, study one subject per sprint and keep water nearby. If your mind wanders, jot the thought on paper and return to work. Full-screen focus mode in the Focus tab helps a lot.',
motivation:'Can’t start? Make it tiny: promise yourself just 5 minutes. Pick one small task, start a 15 minute sprint, then tick it off. Starting is the hardest part, and your streak rewards you for showing up.',
stress:'Feeling nervous is normal. Breathe in for 4 seconds, hold for 4, out for 6, and repeat 5 times. Break the syllabus into small tasks, sleep well, and remember that steady daily study beats last-minute panic. If worry feels too heavy, talk to a parent, teacher or counsellor.',
exam:'Exam strategy: read the whole paper first, start with questions you know, watch the time for each section and keep 10 minutes to review. Practise previous years’ papers within the real time limit.',
night:'The night before an exam: do a light revision of short notes and formulas, pack your stationery and admit card, eat well and sleep at least 7 hours. Don’t start new topics now.',
sleep:'Aim for 7 to 9 hours of sleep because memory is stored while you sleep. Drink water, eat well and take short walks between sprints. A tired brain learns slowly.',
timetable:'A simple timetable: study your hardest subject when you’re freshest, use 25 to 45 minute sprints with breaks, rotate subjects, and keep one revision slot daily. Add tasks in Plan to stay on track.',
comp:'For JEE, NEET, CUET or olympiads: build strong basics from NCERT first, practise many problems daily, take a timed mock test weekly and analyse every mistake. Consistency beats cramming. I’m offline, so check the official exam website for the latest syllabus.'};
function calc(s){let i=0;const ws=()=>{while(s[i]===' ')i++},
  num=()=>{ws();if(s[i]==='('){i++;const v=add();ws();if(s[i]!==')')throw 0;i++;return v}const m=/^\d*\.?\d+/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return +m[0]},
  un=()=>{ws();if(s[i]==='-'){i++;return -un()}const b=num();ws();if(s[i]==='^'){i++;return Math.pow(b,un())}return b},
  mul=()=>{let v=un();for(;;){ws();const c=s[i];if(c==='*'||c==='/'||c==='%'){i++;const r=un();v=c==='*'?v*r:c==='/'?v/r:v%r}else return v}},
  add=()=>{let v=mul();for(;;){ws();const c=s[i];if(c==='+'||c==='-'){i++;const r=mul();v=c==='+'?v+r:v-r}else return v}};
  const v=add();ws();if(i<s.length)throw 0;return v}
function maths(q){let m=q.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/);if(m)return m[1]+'% of '+m[2]+' = '+(+(+m[1]*+m[2]/100).toFixed(6))+' 🧮';
  if(!/calc|what is|what's|whats|solve|compute|=|^[\d\s.()+\-*/x×÷^%]+$/.test(q))return null;
  const s=q.replace(/(\d)\s*[x×]\s*(\d)/g,'$1*$2').replace(/÷/g,'/'),c=(s.match(/[\d.()\s+\-*/%^]{3,}/g)||[]).sort((a,b)=>b.length-a.length)[0];
  if(!c||!/\d\s*[+\-*/%^]+\s*\(?\d/.test(c))return null;
  try{const v=calc(c.trim());if(typeof v==='number'&&isFinite(v))return c.trim().replace(/\*\*/g,'^')+' = '+(+v.toFixed(6))+' 🧮'}catch(e){}return null}
const tot=()=>S.sessions.reduce((a,s)=>a+s.min,0);
function dayMax(){const m={};S.sessions.forEach(s=>{const k=dk(s.at);m[k]=(m[k]||0)+s.min});return Math.max(0,...Object.values(m))}
const BADGES=[{id:'first',e:'🌱',n:'First Step',d:'Log your first session',f:()=>S.sessions.length>=1},
{id:'s3',e:'🔥',n:'3-Day Streak',d:'Study 3 days in a row',f:()=>bestStreak()>=3},
{id:'s7',e:'⚡',n:'7-Day Streak',d:'Study 7 days in a row',f:()=>bestStreak()>=7},
{id:'h10',e:'⏱️',n:'10 Hours',d:'Study 10 hours in total',f:()=>tot()>=600},
{id:'h50',e:'🏆',n:'50 Hours',d:'Study 50 hours in total',f:()=>tot()>=3000},
{id:'goal',e:'🎯',n:'Goal Crusher',d:'Reach your daily goal',f:()=>dayMax()>=S.goal},
{id:'sub5',e:'🧭',n:'Explorer',d:'Study 5 different subjects',f:()=>new Set(S.sessions.map(s=>s.subject.toLowerCase())).size>=5},
{id:'conf',e:'💪',n:'Confidence Boost',d:'Average confidence 4+ over 5 sessions',f:()=>S.sessions.length>=5&&S.sessions.reduce((a,s)=>a+s.conf,0)/S.sessions.length>=4},
{id:'mock',e:'📝',n:'Exam Ready',d:'Finish a practice exam',f:()=>S.mocks>=1}];
let lastBadge=null;
function renderBadges(){const got=BADGES.filter(b=>b.f()).map(b=>b.id);
  if(S.badges===null){S.badges=got;save()}else{const nw=BADGES.filter(b=>got.includes(b.id)&&!S.badges.includes(b.id));if(nw.length){S.badges=[...S.badges,...nw.map(b=>b.id)];save();lastBadge=nw[0].n;toast('🏅 Badge unlocked: '+nw[0].n)}}
  $('#badges').innerHTML=BADGES.map(b=>'<div class="badge'+(got.includes(b.id)?' on':'')+'"><i>'+b.e+'</i><b>'+b.n+'</b><span>'+b.d+'</span></div>').join('')}
function badgeInfo(){const got=BADGES.filter(b=>b.f()),nx=BADGES.find(b=>!b.f());return 'You have '+got.length+' of '+BADGES.length+' badges'+(got.length?': '+got.map(b=>b.e+' '+b.n).join(', '):'')+'.'+(nx?'\nNext goal: '+nx.n+' ('+nx.d.toLowerCase()+').':' You earned them all! 🎉')}
Object.assign(TIPS,{hours:'There’s no magic number. Quality beats quantity. Many students do well with 2 to 4 focused hours a day (more in exam season), split into 25 to 45 minute sprints with breaks. Set a daily goal you can hit every day, then raise it slowly.',
low:'One bad result doesn’t define you. Check which questions lost marks, was it concepts, speed or silly mistakes? Keep an error notebook, redo those questions, and ask your teacher about weak topics. Small daily improvements add up fast. 💪',
lastweek:'With little time left: list every chapter, mark them easy, medium or hard, and revise the high-weight and weak topics first. Use short notes and past papers, do one timed practice exam every 2 days (try the Practice exam in the Focus tab), and sleep properly.',
formula:'For formulas and dates: write them on one sheet, say them aloud, then cover and rewrite from memory. Group similar ones, use mnemonics, and test yourself daily for a week. Use each formula in a question the same day.',
writing:'For better answers: start with the key point, use short paragraphs or numbered points, underline key terms, draw labelled diagrams, and leave a little margin. Practise writing answers within the time limit.',
reading:'For comprehension: read the questions first, then the passage, underline key lines, and answer in your own words. Read a little every day to get faster.',
group:'Group study works best with 2 to 4 people. Pick a topic beforehand, explain it to each other (teaching is great for memory), quiz each other, and keep it short so it doesn’t turn into chatting.',
mock:'Practice papers are the best prep. Try the Practice exam in the Focus tab: set a time limit, work without breaks, then check your mistakes and add them to your error notebook.'});
function myStatus(){const t=minOn(todayK());let w=0;for(let i=0;i<7;i++)w+=minOn(dk(dayAgo(i)));const k=streak();
  return 'Today: '+fmt(t)+' of your '+fmt(S.goal)+' goal'+(t>=S.goal?' 🎉 goal done!':' ('+fmt(S.goal-t)+' to go).')+'\nThis week: '+fmt(w)+'. Streak: '+k+' day'+(k==1?'':'s')+'.\n'+(k>=3?'Great consistency, keep it up!':t?'Nice start, keep it going.':'You haven’t studied yet today. Shall we try one 25 minute sprint?')}
function plan(){const ex=nextExam(),o=S.tasks.filter(x=>!x.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1),it=[];
  if(ex&&ex.at-Date.now()<14*864e5)it.push('Revise for '+ex.name+(ex.subject?' ('+ex.subject+')':'')+', it’s in '+cd(ex.at-Date.now()).split(' ').slice(0,2).join(' '));
  o.slice(0,2).forEach(x=>it.push(x.title+(x.subject?' ('+x.subject+')':'')));
  const r=revSubj();if(it.length<3)it.push('Revise '+r+' (it’s been a while)');
  return 'Here’s a plan for today:\n'+it.slice(0,3).map((x,i)=>(i+1)+') 25 min: '+x).join('\n')+'\nTake a 5 minute break between sprints. Press Start in the Focus tab when you’re ready! 🐾'}
function examInfo(){const l=S.exams.filter(e=>e.at>Date.now()).sort((a,b)=>a.at-b.at).slice(0,3);return l.length?'Upcoming exams:\n'+l.map(e=>e.name+': '+cd(e.at-Date.now())).join('\n')+'\nYou can add more in the Plan tab.':'You haven’t added any exams yet. Add one in the Plan tab and I’ll help you count down.'}
function appHelp(q){return /streak/.test(q)?'Your streak counts each day you log at least one session. Study a little every day to keep the 🔥 going.':/goal/.test(q)?'Change your daily goal in Today, under Your settings. You can use minutes or hours.':/password/.test(q)?'Change it in Today, under Your settings, then Change password.':/theme|dark|light/.test(q)?'Switch between Dark and Light in Today, under Your settings.':/exam/.test(q)?'Add exams in the Plan tab. The next one shows a live countdown on Today.':/task/.test(q)?'Add tasks in Plan with a due date and tick them off when done.':/log|add/.test(q)?'Studied without the timer? In Focus, scroll to “Already studied? Add it”.':'Open Focus, choose a subject and a length (minutes or hours), then press Start. Your session saves automatically.'}
function coach(raw){const q=raw.toLowerCase(),has=r=>r.test(q);
  if(has(/suicid|kill myself|end my life|want to die|hurt myself|self.?harm/))return 'I’m really sorry you’re hurting, and I’m glad you told me. You deserve support from a real person right now. Please talk to a trusted adult today, like a parent, teacher or friend. In India you can call Tele-MANAS on 14416, or 112 in an emergency. I’m here with you too. 💛';
  const m=maths(q);if(m)return m;
  if(has(/^\s*(hi|hello|hey|hii+|namaste|yo)\b/))return 'Hello'+(S.name?' '+S.name:'')+'! 🐾 Ask me for a study plan, tips for a subject, exam advice or your progress.';
  if(has(/thank|thx|shukriya|dhanyavad/))return 'Purrfect! Keep going, you’re doing great. 🐾';
  if(has(/who are you|your name|what can you do|^\s*help\s*$/))return 'I’m Coach Whiskers 🐱. I work offline, so I can’t browse the internet, but I can plan your day, give subject and exam tips, check your progress, count down to exams and do quick maths.';
  if(has(/how am i|my progress|my stats|how.*doing|my streak/))return myStatus();
  if(has(/what (should|do|to) i? ?(study|do)|plan (my|the) day|study plan|what next|today.s plan|what to study/))return plan();
  if(has(/when.*exam|exam.*(left|days|countdown|date)|next exam/))return examInfo();
  if(has(/night before|last night|tomorrow.*exam|exam tomorrow/))return TIPS.night;
  if(has(/jee|neet|cuet|olympiad|ntse|competitive/))return TIPS.comp;
  if(has(/timetable|schedule|routine/))return TIPS.timetable;
  if(has(/stress|anxi|nervous|scared|afraid|panic|worried|tension|fear|ghabra|dar lag/))return TIPS.stress;
  if(has(/lazy|procrastinat|motivat|bored|can.t start|cannot start|demotivat|give up|mann nahi|man nahi|padhai nahi/))return TIPS.motivation;
  if(has(/focus|distract|phone|concentrat|attention|mobile|instagram|youtube/))return TIPS.focus;
  if(has(/pomodoro|sprint|\bbreaks?\b|how long should/))return TIPS.pomodoro;
  if(has(/how many hours|how much (should|to) (i )?study|kitna (der )?padh/))return TIPS.hours;
  if(has(/low marks|bad marks|\bfail|poor result|less marks|marks kam/))return TIPS.low;
  if(has(/last week|few days left|days left|one week|1 week|last minute|crash course/))return TIPS.lastweek;
  if(has(/formula|equation|dates|tables/)&&has(/remember|memor|learn|yaad|revise/))return TIPS.formula;
  if(has(/handwriting|presentation|answer writing|write answers|long answer|essay/))return TIPS.writing;
  if(has(/comprehension|passage|read(ing)? (faster|speed)/))return TIPS.reading;
  if(has(/group study|study group|study together/))return TIPS.group;
  if(has(/\bmock|practice (test|exam|paper)|sample paper|previous year/))return TIPS.mock;
  if(has(/badge|achievement|reward/))return badgeInfo();
  if(has(/recall|spaced|revis|remember|memor|forget|yaad|rote|learn faster/))return TIPS.recall;
  if(has(/\bnotes?\b|summar|mind ?map/))return TIPS.notes;
  if(has(/sleep|tired|food|\beat\b|water|health|exercise|neend|thak/))return TIPS.sleep;
  for(const[r,k]of SUBR)if(r.test(q))return SUBT[k]+(has(/exam|test|paper/)?'\n\n'+TIPS.exam:'');
  if(has(/exam|test|paper|board|marks|score|result/))return TIPS.exam+(+S.cls>=10&&+S.cls<=12?'\n\nIn Class '+S.cls+', previous years’ papers and NCERT examples are your best friends.':'');
  if(has(/streak|goal|timer|task|theme|dark mode|password|\blog\b|add (a )?(task|exam|session)/))return appHelp(q);
  return 'Hmm, I’m not sure about that one. I’m an offline coach, so I know study methods, subject tips, exam strategy, your progress and quick maths. Try one of the buttons below, or ask “How do I study Physics?”'}
startApp();
