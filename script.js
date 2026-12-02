'use strict';
/* ===== 1. Helpers & state ===== */
const $=(s,r=document)=>r.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const addD=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date()),KEYS=['profile','subjects','topics','tasks','sessions','goals','settings','stats'];
const PRI={high:3,med:2,low:1};let S={},page='dashboard';
function demo(){
 const subjects=[['Mathematics','high',3],['Python','med',2],['Machine Learning','high',3],['Statistics','med',2],['Data Structures','low',2]].map(([name,pri,diff],i)=>({id:'s'+i,name,pri,diff}));
 const tp={s0:[['Vector Spaces',2],['Matrices',2],['Eigenvalues',1],['Eigenvectors',0],['SVD',0]],s1:[['Data Types',2],['Functions',2],['OOP',1],['NumPy',0]],s2:[['Regression',1],['Classification',0],['Clustering',0]],s3:[['Probability',2],['Distributions',1],['Hypothesis Tests',0]],s4:[['Arrays',2],['Linked Lists',1],['Trees',0],['Graphs',0]]};
 const topics=[];for(const s in tp)tp[s].forEach(([name,st])=>topics.push({id:uid(),sid:s,name,st}));
 const t=(name,sid,d,pri,est,done)=>({id:uid(),name,sid,due:addD(d),pri,est,done});
 const ss=(time,sid,topic,dur,done)=>({id:uid(),date:today(),time,sid,topic,dur,done});
 return{profile:{name:'Student',year:'3rd year',course:'B.Tech Data Science',goal:'GATE DA Preparation',target:4},subjects,topics,
 tasks:[t('Solve eigenvalue problems','s0',0,'high',60,false),t('Python OOP practice','s1',1,'med',45,false),t('Regression notebook','s2',1,'high',90,false),t('Probability worksheet','s3',3,'med',60,true),t('Linked list questions','s4',5,'low',40,false)],
 sessions:[ss('08:00','s0','Linear Algebra',60,true),ss('10:00','s1','Data Structures',90,true),ss('14:00','s2','Regression',90,false),ss('18:00','s3','Revision: Previous Questions',45,false)],
 goals:[{id:uid(),name:'GATE DA Preparation',deadline:addD(120),ms:[['Mathematics',1],['Python',1],['Machine Learning',0],['Statistics',0],['Revision',0]].map(([n,d])=>({n,d}))}],
 settings:{theme:'dark',focus:25,short:5,long:15,cleared:[]},stats:{last:today(),mins:[120,90,150,60,180,200,225],focus:14,streak:12}};
}
function load(){try{KEYS.forEach(k=>{const v=localStorage.getItem('studyos_'+k);if(v)S[k]=JSON.parse(v)})}catch(e){}
 if(!S.subjects||!S.settings)S=demo();
 const d=Math.round((new Date(today())-new Date(S.stats.last))/864e5);
 if(d>0){for(let i=0;i<Math.min(d,7);i++){S.stats.mins.shift();S.stats.mins.push(0)}if(d>1)S.stats.streak=0;S.stats.last=today()}save()}
function save(){try{KEYS.forEach(k=>localStorage.setItem('studyos_'+k,JSON.stringify(S[k])));localStorage.setItem('studyos_theme',S.settings.theme)}catch(e){toast('⚠ Storage unavailable — changes are not saved')}
 if(window.Cloud&&Cloud.enabled){const o={};KEYS.forEach(k=>o[k]=S[k]);Cloud.push(o)}}
const subj=id=>S.subjects.find(s=>s.id===id)||{name:'General',id:''};
const prog=sid=>{const t=S.topics.filter(x=>x.sid===sid);return t.length?Math.round(t.reduce((a,x)=>a+x.st,0)/(t.length*2)*100):0};
const tSess=()=>S.sessions.filter(s=>s.date===today()).sort((a,b)=>a.time.localeCompare(b.time));
const fmt=m=>`${Math.floor(m/60)}h ${m%60}m`;
function addMins(m){if(!S.stats.mins[6]&&m>0)S.stats.streak++;S.stats.mins[6]+=m}

/* ===== 2. Toast & modal ===== */
function toast(m){const e=document.createElement('div');e.className='toast';e.textContent=m;$('#toasts').append(e);setTimeout(()=>e.remove(),2800)}
function modal(html,onOpen){const m=$('#modal');m.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${html}</div>`;m.hidden=false;m.onclick=e=>{if(e.target===m)closeM()};onOpen&&onOpen(m);const f=m.querySelector('input,select,button');f&&f.focus()}
function closeM(){$('#modal').hidden=true;$('#modal').innerHTML=''}
function form(title,fields,cb,label='Save'){
 const inp=f=>f.o?`<select name="${f.k}">${f.o.map(([v,l])=>`<option value="${esc(v)}" ${v==f.v?'selected':''}>${esc(l)}</option>`).join('')}</select>`:`<input name="${f.k}" type="${f.t||'text'}" value="${esc(f.v??'')}" ${f.t==='number'?'min="1"':''}>`;
 modal(`<h2>${title}</h2><form id="mf">${fields.map(f=>`<label>${f.l}${inp(f)}</label>`).join('')}<div class="acts"><button type="button" class="btn" data-a="close">Cancel</button><button class="btn p">${label}</button></div></form>`,m=>{
  $('#mf').onsubmit=e=>{e.preventDefault();const d={};fields.forEach(f=>d[f.k]=e.target[f.k].value.trim());
   const bad=fields.find(f=>f.req&&!d[f.k]);if(bad)return toast('⚠ '+bad.l+' is required');
   if(fields.some(f=>f.t==='date'&&d[f.k]&&isNaN(new Date(d[f.k]))))return toast('⚠ Invalid date');
   if(cb(d)!==false){closeM();save();render()}}})}
function confirmBox(msg,fn){modal(`<h2>Are you sure?</h2><p class="sub">${esc(msg)}</p><div class="acts"><button class="btn" data-a="close">Cancel</button><button class="btn p" id="yes">Confirm</button></div>`,()=>{$('#yes').onclick=()=>{closeM();fn();save();render()}})}
const subOpts=()=>S.subjects.map(s=>[s.id,s.name]),priOpts=[['high','High'],['med','Medium'],['low','Low']];

/* ===== 3. Entities: tasks, sessions, subjects, topics, goals ===== */
function taskForm(t){const n=!t;t=t||{name:'',sid:S.subjects[0]?.id,due:today(),pri:'med',est:45};
 if(!S.subjects.length)return toast('⚠ Add a subject first');
 form(n?'Add task':'Edit task',[{k:'name',l:'Task name',v:t.name,req:1},{k:'sid',l:'Subject',v:t.sid,o:subOpts()},{k:'due',l:'Due date',t:'date',v:t.due,req:1},{k:'pri',l:'Priority',v:t.pri,o:priOpts},{k:'est',l:'Estimated minutes',t:'number',v:t.est}],d=>{d.est=+d.est||30;n?S.tasks.push({id:uid(),done:false,...d}):Object.assign(t,d);toast(n?'✓ Task added':'✓ Task updated')})}
function sessForm(s){const n=!s;s=s||{time:'09:00',sid:S.subjects[0]?.id,topic:'',dur:60};
 if(!S.subjects.length)return toast('⚠ Add a subject first');
 form(n?'Add study session':'Edit session',[{k:'time',l:'Start time',t:'time',v:s.time,req:1},{k:'sid',l:'Subject',v:s.sid,o:subOpts()},{k:'topic',l:'Topic',v:s.topic,req:1},{k:'dur',l:'Duration (min)',t:'number',v:s.dur}],d=>{d.dur=+d.dur||30;n?S.sessions.push({id:uid(),date:today(),done:false,...d}):Object.assign(s,d);toast('✓ Study session '+(n?'added':'updated'))})}
function subjForm(s){const n=!s;s=s||{name:'',pri:'med',diff:2};
 form(n?'Add subject':'Edit subject',[{k:'name',l:'Subject name',v:s.name,req:1},{k:'pri',l:'Priority',v:s.pri,o:priOpts},{k:'diff',l:'Difficulty',v:s.diff,o:[[1,'Easy'],[2,'Medium'],[3,'Hard']]}],d=>{d.diff=+d.diff;n?S.subjects.push({id:uid(),...d}):Object.assign(s,d);toast('✓ Subject '+(n?'added':'updated'))})}
function topicForm(sid,t){const n=!t;t=t||{name:'',st:0};form(n?'Add topic':'Edit topic',[{k:'name',l:'Topic name',v:t.name,req:1},{k:'st',l:'Status',v:t.st,o:[[0,'☐ Not started'],[1,'◐ In progress'],[2,'✓ Completed']]}],d=>{d.st=+d.st;n?S.topics.push({id:uid(),sid,...d}):Object.assign(t,d)})}
function goalForm(){form('Create goal',[{k:'name',l:'Goal',req:1},{k:'deadline',l:'Deadline',t:'date',v:addD(60),req:1},{k:'ms',l:'Milestones (comma separated)',v:'Basics, Practice, Revision'}],d=>{S.goals.push({id:uid(),name:d.name,deadline:d.deadline,ms:d.ms.split(',').map(x=>x.trim()).filter(Boolean).map(n=>({n,d:0}))});toast('✓ Goal created')})}
const delSubj=id=>{S.subjects=S.subjects.filter(s=>s.id!==id);S.topics=S.topics.filter(t=>t.sid!==id);S.tasks=S.tasks.filter(t=>t.sid!==id);S.sessions=S.sessions.filter(t=>t.sid!==id)};
const goalPct=g=>g.ms.length?Math.round(g.ms.filter(m=>m.d).length/g.ms.length*100):0;

/* ===== 4. Timer ===== */
const T={mode:'focus',left:0,total:0,run:false,iv:null,subj:'',topic:''};
const dur=m=>S.settings[m]*60;
function tReset(m){clearInterval(T.iv);T.run=false;T.mode=m||T.mode;T.total=T.left=dur(T.mode);upT()}
function tToggle(){if(T.run){clearInterval(T.iv);T.run=false}else{T.run=true;T.iv=setInterval(()=>{if(--T.left<=0)tDone();upT()},1000)}upT();if(page==='timer')render()}
function tDone(){clearInterval(T.iv);T.run=false;const f=T.mode==='focus';
 if(f){S.stats.focus++;addMins(S.settings.focus);save()}
 modal(`<h2>${f?'🎯 Focus session complete':'☕ Break over'}</h2><p class="sub">${f?'Nice work — '+S.stats.focus+' focus sessions logged. Take a break.':'Ready for the next focus block?'}</p><div class="acts"><button class="btn p" data-a="close">Continue</button></div>`);
 tReset(f?'short':'focus');if(page==='timer'||page==='dashboard')render()}
function upT(){const m=Math.floor(T.left/60),s=T.left%60,x=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
 $('#miniT').textContent=(T.run?'⏱ ':'⏲ ')+x;const t=$('#tt');if(t)t.textContent=x;const r=$('#ring');if(r)r.style.strokeDashoffset=565.5*(1-T.left/T.total);document.title=T.run?x+' · StudyOS':'StudyOS — AI Study Planner'}

/* ===== 5. Views ===== */
const empty=(t,s,a,l)=>`<div class="empty"><b>${t}</b>${s}<br>${a?`<button class="btn p" data-a="${a}">${l}</button>`:''}</div>`;
const bar=p=>`<div class="bar"><i style="width:${p}%"></i></div>`;
function insights(){const o=[],lag=[...S.subjects].sort((a,b)=>prog(a.id)-prog(b.id))[0];
 if(lag&&prog(lag.id)<50)o.push(`⚠ ${lag.name} progress is at ${prog(lag.id)}% — it's falling behind.`);
 if(S.stats.streak>1)o.push(`🔥 You're on a ${S.stats.streak}-day streak.`);
 const due=S.tasks.filter(t=>!t.done&&t.due<=addD(1)).length;if(due)o.push(`📚 You have ${due} unfinished task${due>1?'s':''} due by tomorrow.`);
 const hrs={};S.sessions.filter(s=>s.done).forEach(s=>{const h=s.time.slice(0,2);hrs[h]=(hrs[h]||0)+s.dur});const b=Object.entries(hrs).sort((a,c)=>c[1]-a[1])[0];if(b)o.push(`⏰ Your most productive hour starts around ${b[0]}:00.`);
 const g=S.goals[0];if(g)o.push(`🎯 You are ${goalPct(g)}% toward "${g.name}".`);
 return o.length?o:['Add subjects and tasks to unlock insights.']}
function sessRow(s){const sb=subj(s.sid);return`<div class="row ${s.done?'done':''}"><span class="tm">${esc(s.time)}</span><button class="chk ${s.done?'on':''}" data-a="sdone" data-id="${s.id}" aria-label="Toggle complete">${s.done?'✓':''}</button><div class="grow"><b>${esc(sb.name)}</b><small>${esc(s.topic)} · ${s.dur} min</small></div><button class="btn s" data-a="sstart" data-id="${s.id}">Start</button><button class="btn s" data-a="sedit" data-id="${s.id}" aria-label="Edit session">✎</button><button class="btn s d" data-a="sdel" data-id="${s.id}" aria-label="Delete session">✕</button></div>`}
function plan(){const ts=tSess();return ts.length?ts.map(sessRow).join(''):empty('No study sessions yet.','Create your first study session to start building your plan.','sadd','+ Add Session')}
const V={
dashboard(){const ts=tSess(),p=ts.length?Math.round(ts.filter(s=>s.done).length/ts.length*100):0,h=new Date().getHours(),td=S.tasks.filter(t=>t.done).length;
 return`<h1>Good ${h<12?'morning':h<18?'afternoon':'evening'}, ${esc(S.profile.name)} 👋</h1><p class="sub">Let's make today's study session count. · ${new Date().toDateString()}</p>
 <div class="grid g4"><div class="card stat"><small>Today's progress</small><b>${p}%</b>${bar(p)}</div><div class="card stat"><small>Study time today</small><b>${fmt(S.stats.mins[6])}</b>${bar(Math.min(100,S.stats.mins[6]/(S.profile.target*.6)))}</div><div class="card stat"><small>Tasks completed</small><b>${td} / ${S.tasks.length}</b>${bar(S.tasks.length?td/S.tasks.length*100:0)}</div><div class="card stat"><small>Current streak</small><b>🔥 ${S.stats.streak} days</b>${bar(Math.min(100,S.stats.streak*5))}</div></div><br>
 <div class="grid g2"><div class="card"><div class="head"><h2>Today's study plan</h2><button class="btn s" data-a="sadd">+ Add</button></div>${plan()}</div><div class="grid"><div class="card"><h2>Smart insights</h2>${insights().map(i=>`<div class="row">${esc(i)}</div>`).join('')}</div><div class="card"><h2>Weekly study hours</h2>${weekChart()}</div></div></div>`},
planner(){return`<div class="head"><div><h1>My planner</h1><p class="sub">Today's sessions and your AI-built plan.</p></div><button class="btn p" data-a="sadd">+ Add session</button></div><div class="grid g2"><div class="card"><h2>Today</h2>${plan()}</div><div class="card"><h2>✨ Build your study plan</h2><form id="pf">
 <label>Exam / goal<input name="goal" value="${esc(S.profile.goal)}"></label><label>Exam date<input name="date" type="date" value="${addD(30)}"></label>
 <label>Subjects (comma separated)<input name="subs" value="${esc(S.subjects.map(s=>s.name).join(', '))}"></label>
 <label>Hours per day<input name="hrs" type="number" min="1" max="14" step=".5" value="${S.profile.target}"></label>
 <label>Knowledge level<select name="lvl"><option value="1">Beginner</option><option value="2" selected>Intermediate</option><option value="3">Advanced</option></select></label>
 <label>Difficulty<select name="dif"><option value="1">Easy</option><option value="2" selected>Medium</option><option value="3">Hard</option></select></label>
 <label>Preferred time<select name="when"><option value="8">Morning</option><option value="14">Afternoon</option><option value="19" selected>Evening</option></select></label>
 <label>Study days per week<input name="dpw" type="number" min="1" max="7" value="6"></label><button class="btn p" style="width:100%">✨ Generate study plan</button></form></div></div><br><div id="planout"></div>`},
subjects(){return`<div class="head"><div><h1>Subjects</h1><p class="sub">Progress is calculated from topic status.</p></div><button class="btn p" data-a="subadd">+ Add subject</button></div>${S.subjects.length?`<div class="grid g3">${S.subjects.map(s=>{const t=S.topics.filter(x=>x.sid===s.id),p=prog(s.id),dn=t.filter(x=>x.st===2).length,hrs=S.sessions.filter(x=>x.sid===s.id&&x.done).reduce((a,x)=>a+x.dur,0);
 return`<div class="card"><div class="head"><h2>${esc(s.name)}</h2><span class="tag ${s.pri}">${s.pri.toUpperCase()}</span></div><b style="font-size:26px">${p}%</b>${bar(p)}<p class="sub" style="margin:8px 0">Topics ${dn}/${t.length} · ${t.length-dn} left · ${fmt(hrs)} studied · ${['','Easy','Medium','Hard'][s.diff]}</p>
 ${t.map(x=>`<div class="row" style="padding:6px 0"><button class="btn s" data-a="tcycle" data-id="${x.id}" aria-label="Change status">${['☐','◐','✓'][x.st]}</button><span class="grow">${esc(x.name)}</span><button class="btn s" data-a="tedit" data-id="${x.id}" data-s="${s.id}" aria-label="Edit topic">✎</button><button class="btn s d" data-a="tdel" data-id="${x.id}" aria-label="Delete topic">✕</button></div>`).join('')||'<p class="sub">No topics yet.</p>'}
 <div class="acts" style="justify-content:flex-start"><button class="btn s" data-a="tadd" data-id="${s.id}">+ Topic</button><button class="btn s" data-a="subedit" data-id="${s.id}">Edit</button><button class="btn s d" data-a="subdel" data-id="${s.id}">Delete</button></div></div>`}).join('')}</div>`:empty('No subjects yet.','Add a subject to start tracking topics.','subadd','+ Add Subject')}`},
tasks(){const f=V._f=V._f||{q:'',f:'all',s:'due'},t=S.tasks.filter(x=>(!f.q||(x.name+subj(x.sid).name).toLowerCase().includes(f.q.toLowerCase()))&&({all:1,today:x.due===today(),upcoming:x.due>today()&&!x.done,completed:x.done,high:x.pri==='high'&&!x.done}[f.f]))
 .sort((a,b)=>f.s==='due'?a.due.localeCompare(b.due):f.s==='pri'?PRI[b.pri]-PRI[a.pri]:b.est-a.est);
 return`<div class="head"><div><h1>Tasks</h1><p class="sub">${S.tasks.filter(x=>!x.done).length} open</p></div><button class="btn p" data-a="tkadd">+ New task</button></div><div class="tools"><input id="fq" placeholder="Search tasks" value="${esc(f.q)}" aria-label="Search tasks"><select id="ff" aria-label="Filter">${[['all','All'],['today','Today'],['upcoming','Upcoming'],['completed','Completed'],['high','High priority']].map(([v,l])=>`<option value="${v}" ${f.f===v?'selected':''}>${l}</option>`).join('')}</select><select id="fs" aria-label="Sort">${[['due','Due date'],['pri','Priority'],['est','Estimated time']].map(([v,l])=>`<option value="${v}" ${f.s===v?'selected':''}>Sort: ${l}</option>`).join('')}</select><button class="btn" data-a="tkclear">Clear filters</button></div>
 <div class="card">${t.length?t.map(x=>`<div class="row ${x.done?'done':''}"><button class="chk ${x.done?'on':''}" data-a="tkdone" data-id="${x.id}" aria-label="Complete task">${x.done?'✓':''}</button><div class="grow"><b>${esc(x.name)}</b><small>${esc(subj(x.sid).name)} · due ${x.due}${x.due<today()&&!x.done?' (overdue)':''} · ${x.est} min</small></div><span class="tag ${x.pri}">${x.pri}</span><button class="btn s" data-a="tkedit" data-id="${x.id}" aria-label="Edit task">✎</button><button class="btn s d" data-a="tkdel" data-id="${x.id}" aria-label="Delete task">✕</button></div>`).join(''):empty('No tasks found.','Adjust filters or create a task.','tkadd','+ New task')}</div>`},
timer(){const c=S.subjects.length?subOpts():[['','General']];
 return`<h1>Study timer</h1><p class="sub">Completed focus sessions: <b>${S.stats.focus}</b></p><div class="card" style="text-align:center"><div class="seg">${[['focus','Focus'],['short','Short break'],['long','Long break']].map(([m,l])=>`<button class="${T.mode===m?'on':''}" data-a="tmode" data-m="${m}">${l}</button>`).join('')}</div><br><br>
 <div class="ringw"><svg width="240" height="240"><circle cx="120" cy="120" r="90" fill="none" stroke="var(--panel2)" stroke-width="12"/><circle id="ring" cx="120" cy="120" r="90" fill="none" stroke="var(--ac)" stroke-width="12" stroke-linecap="round" stroke-dasharray="565.5" style="stroke-dashoffset:${565.5*(1-T.left/T.total)};transition:stroke-dashoffset 1s linear"/></svg><div class="t"><b id="tt"></b><small>${esc(T.subj?subj(T.subj).name:'Pick a subject')}${T.topic?' · '+esc(T.topic):''}</small></div></div><br>
 <div class="acts" style="justify-content:center"><button class="btn p" data-a="ttoggle">${T.run?'Pause':'Start'}</button><button class="btn" data-a="treset">Reset</button><button class="btn" data-a="tskip">Skip</button></div><br><div class="tools" style="justify-content:center"><select id="tsub" aria-label="Subject">${c.map(([v,l])=>`<option value="${v}" ${v===T.subj?'selected':''}>${esc(l)}</option>`).join('')}</select><input id="ttop" placeholder="Current topic" value="${esc(T.topic)}" aria-label="Topic"></div></div>`},
analytics(){const m=S.stats.mins,tot=m.reduce((a,b)=>a+b,0),dn=S.tasks.filter(t=>t.done).length;
 return`<h1>Analytics</h1><p class="sub">Built from your real study data.</p><div class="grid g4">${[['This week',fmt(tot)],['Daily average',fmt(Math.round(tot/7))],['Focus sessions',S.stats.focus],['Task completion',(S.tasks.length?Math.round(dn/S.tasks.length*100):0)+'%'],['Streak',S.stats.streak+' days']].map(([a,b])=>`<div class="card stat"><small>${a}</small><b>${b}</b></div>`).join('')}</div><br><div class="grid g2"><div class="card"><h2>Weekly study hours</h2>${weekChart()}</div><div class="card"><h2>Topics completed by subject</h2>${donut()}</div><div class="card"><h2>Subject progress</h2>${S.subjects.map(s=>`<p>${esc(s.name)} <small>${prog(s.id)}%</small></p>${bar(prog(s.id))}<br>`).join('')||'<p class="sub">No subjects.</p>'}</div><div class="card"><h2>Consistency</h2><div style="display:flex;gap:6px">${m.map(x=>`<div style="flex:1;height:44px;border-radius:8px;background:var(--ac);opacity:${x?Math.min(1,.25+x/240):.1}" title="${x} min"></div>`).join('')}</div><p class="sub">Darker = longer study day.</p></div></div>`},
goals(){return`<div class="head"><div><h1>Goals</h1><p class="sub">Tick milestones to move your progress.</p></div><button class="btn p" data-a="goaladd">+ New goal</button></div>${S.goals.length?`<div class="grid g2">${S.goals.map(g=>{const p=goalPct(g),d=Math.ceil((new Date(g.deadline)-new Date(today()))/864e5);
 return`<div class="card"><div class="head"><h2>🎯 ${esc(g.name)}</h2><button class="btn s d" data-a="goaldel" data-id="${g.id}" aria-label="Delete goal">✕</button></div><b style="font-size:26px">${p}%</b>${bar(p)}<p class="sub" style="margin:8px 0">${isNaN(d)?'':d>=0?d+' days left':'Deadline passed'}</p>${g.ms.map((m,i)=>`<div class="row" style="padding:6px 0"><button class="chk ${m.d?'on':''}" data-a="ms" data-id="${g.id}" data-i="${i}" aria-label="Toggle milestone">${m.d?'✓':''}</button>${esc(m.n)}</div>`).join('')}</div>`}).join('')}</div>`:empty('No goals yet.','Set a goal with milestones to track.','goaladd','+ New goal')}`},
assistant(){return`<h1>StudyOS AI</h1><p class="sub">A local assistant that reads your tasks, subjects and goals. Nothing leaves your device.</p><div class="card"><div class="chat" id="chat">${(V._m=V._m||[{r:'ai',t:'Hi! Ask me how to study today, what to revise, or tap a suggestion.'}]).map(m=>`<div class="msg ${m.r==='me'?'me':''}">${esc(m.t)}</div>`).join('')}</div><div class="chips">${['Create my study plan','How should I study today?','Give me revision strategy','Analyze my weak subjects','Plan tomorrow','Motivate me'].map(c=>`<button data-a="ask" data-q="${c}">${c}</button>`).join('')}</div><form id="cf" class="tools" style="flex-wrap:nowrap"><input id="ci" placeholder="Ask StudyOS AI…" style="flex:1;width:100%" aria-label="Message"><button class="btn p">Send</button></form></div>`},
settings(){const s=S.settings,p=S.profile,th=s.theme;
 return`<h1>Profile & settings</h1><p class="sub">${fmt(S.stats.mins.reduce((a,b)=>a+b,0))} this week · ${S.tasks.filter(t=>t.done).length} tasks done · ${S.stats.streak}-day streak · ${S.goals.filter(g=>goalPct(g)===100).length} goals completed</p><div class="grid g2"><div class="card"><h2>Profile</h2><p>${esc(p.name)} — ${esc(p.course)}, ${esc(p.year)}</p><p class="sub">Goal: ${esc(p.goal)} · Target ${p.target}h/day</p><button class="btn" data-a="profedit">Edit profile</button></div>
 <div class="card"><h2>Appearance</h2><div class="seg">${['dark','light','system'].map(x=>`<button class="${th===x?'on':''}" data-a="settheme" data-t="${x}">${x[0].toUpperCase()+x.slice(1)}</button>`).join('')}</div></div>
 <div class="card"><h2>Timer durations (minutes)</h2><div class="tools">${['focus','short','long'].map(k=>`<label>${k}<input class="dur" data-k="${k}" type="number" min="1" max="120" value="${s[k]}"></label>`).join('')}</div></div>
 <div class="card"><h2>Data</h2><div class="tools"><button class="btn" data-a="export">Export data</button><button class="btn" data-a="import">Import data</button><button class="btn" data-a="demo">Reset demo data</button><button class="btn d" data-a="wipe">Clear all data</button></div><input type="file" id="file" accept=".json" hidden></div>${window.Cloud&&Cloud.enabled&&Cloud.user?`<div class="card"><h2>Account</h2><p class="sub">${esc(Cloud.user.email)}</p><button class="btn" data-a="signout">Sign out</button></div>`:''}</div>`}};
const NAV=[['dashboard','▦','Dashboard'],['planner','🗓','My Planner'],['subjects','📚','Subjects'],['tasks','✅','Tasks'],['timer','⏱','Study Sessions'],['analytics','📈','Analytics'],['goals','🎯','Goals'],['assistant','✨','AI Assistant'],['settings','⚙','Settings']];

/* ===== 6. Charts ===== */
function weekChart(){const m=S.stats.mins,mx=Math.max(60,...m),d=['S','M','T','W','T','F','S'];
 return`<svg viewBox="0 0 280 130" width="100%" role="img" aria-label="Weekly study minutes">${m.map((v,i)=>{const h=v/mx*95,dow=(new Date().getDay()-6+i+7)%7;return`<rect x="${i*40+8}" y="${105-h}" width="26" height="${h}" rx="7" fill="var(--ac)" opacity="${i===6?1:.55}"><title>${v} min</title></rect><text x="${i*40+21}" y="122" text-anchor="middle">${d[dow]}</text>`}).join('')}</svg>`}
function donut(){const d=S.subjects.map(s=>S.topics.filter(t=>t.sid===s.id&&t.st===2).length),tot=d.reduce((a,b)=>a+b,0),col=['#6d5efc','#a78bfa','#22c55e','#f59e0b','#38bdf8','#f472b6'];
 if(!tot)return'<p class="sub">Complete topics to see the split.</p>';let off=0;
 return`<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 42 42" width="150" style="transform:rotate(-90deg)">${d.map((v,i)=>{const p=v/tot*100,c=`<circle cx="21" cy="21" r="15.9" fill="none" stroke="${col[i%6]}" stroke-width="6" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${-off}"/>`;off+=p;return c}).join('')}</svg><div>${S.subjects.map((s,i)=>`<div><span style="color:${col[i%6]}">●</span> ${esc(s.name)} <small>${d[i]}</small></div>`).join('')}</div></div>`}

/* ===== 7. AI planner (client-side algorithm) ===== */
function genPlan(f){
 const days=Math.ceil((new Date(f.date)-new Date(today()))/864e5);if(isNaN(days)||days<1)return toast('⚠ Choose a future exam date');
 const names=f.subs.split(',').map(x=>x.trim()).filter(Boolean);if(!names.length)return toast('⚠ Enter at least one subject');
 const hrs=Math.min(14,Math.max(1,+f.hrs||2)),dpw=Math.min(7,Math.max(1,+f.dpw||5)),lvl=+f.lvl,dif=+f.dif;
 // Weight: weaker knowledge, harder exam, lower existing progress & higher priority => more time
 const w=names.map(n=>{const s=S.subjects.find(x=>x.name.toLowerCase()===n.toLowerCase());return{n,w:1+(4-lvl)*.5+dif*.3+(s?(100-prog(s.id))/100+PRI[s.pri]*.3:.5),sid:s?.id}}),W=w.reduce((a,x)=>a+x.w,0);
 const out=[];let sd=0;
 for(let i=0;i<Math.min(days,14);i++){
  if(i%7>=dpw){out.push({i,rest:1});continue}
  const last=days-i<=3,tot=Math.round(hrs*60*(last?.8:1)),rev=Math.round(tot*(last?.4:.15)),pr=Math.round(tot*.15),core=tot-rev-pr,blocks=[];
  w.forEach((x,k)=>{const rot=(k+sd)%w.length;if(w.length>3&&rot>2&&sd%2)return;const m=Math.max(25,Math.round(core*x.w/W/5)*5);blocks.push({n:x.n,sid:x.sid,t:'Study',m})});
  blocks.push({n:w[sd%w.length].n,sid:w[sd%w.length].sid,t:'Practice questions',m:Math.max(20,pr)},{n:'All subjects',t:'Revision',m:Math.max(20,rev)});
  // cap day at hours*1.1 so a single day is never overloaded
  const cap=hrs*66;let sum=blocks.reduce((a,b)=>a+b.m,0);if(sum>cap){const k=cap/sum;blocks.forEach(b=>b.m=Math.max(15,Math.round(b.m*k/5)*5))}
  out.push({i,blocks});sd++}
 V._plan={f,days,out};showPlan()}
function showPlan(){const p=V._plan,o=$('#planout');if(!p||!o)return;let h=+p.f.when,
 html=p.out.map(d=>{const dt=new Date();dt.setDate(dt.getDate()+d.i);if(d.rest)return`<div class="row"><b class="tm" style="width:90px">${dt.toDateString().slice(0,10)}</b><span class="grow">🌿 Rest day</span></div>`;
  let t=h*60;return`<div class="row" style="align-items:flex-start"><b class="tm" style="width:90px">${dt.toDateString().slice(0,10)}</b><div class="grow">${d.blocks.map(b=>{const s=`${String(Math.floor(t/60)%24).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;t+=b.m+10;return`<div>${s} · <b>${esc(b.n)}</b> — ${b.t}, ${b.m} min <small style="display:inline">+10 min break</small></div>`}).join('')}</div></div>`}).join('');
 o.innerHTML=`<div class="card"><div class="head"><h2>Your plan: ${esc(p.f.goal||'Study plan')} · ${p.days} days left</h2><button class="btn p" data-a="applyplan">Apply Day 1 to today</button></div>${html}</div>`}
function applyPlan(){const d=V._plan?.out.find(x=>!x.rest);if(!d)return toast('⚠ No study day to apply');let t=+V._plan.f.when*60;
 S.sessions=S.sessions.filter(s=>s.date!==today());
 d.blocks.forEach(b=>{S.sessions.push({id:uid(),date:today(),time:`${String(Math.floor(t/60)%24).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`,sid:b.sid||S.subjects[0]?.id,topic:b.t==='Study'?'Core study':b.t,dur:b.m,done:false});t+=b.m+10});
 S.notifs=1;save();toast('✓ Plan applied — today\'s sessions updated');go('dashboard')}
/* Adaptive: unfinished sessions from past days roll into today */
function rollover(){const late=S.sessions.filter(s=>s.date<today()&&!s.done);late.forEach(s=>s.date=today());if(late.length)save()}

/* ===== 8. AI assistant (rule-based) ===== */
function reply(q){q=q.toLowerCase();const open=S.tasks.filter(t=>!t.done),hi=open.filter(t=>t.pri==='high'),sorted=[...S.subjects].sort((a,b)=>prog(a.id)-prog(b.id));
 if(!S.subjects.length)return'You have no subjects yet. Add a few on the Subjects page and I can plan around them.';
 if(/today|study|start/.test(q)&&!/tomorrow/.test(q)){const a=hi[0]||open[0];return open.length?`You have ${open.length} unfinished tasks, ${hi.length} high-priority. Start with "${a.name}" (${subj(a.sid).name}, ~${a.est} min), then ${open[1]?`"${open[1].name}" for ${open[1].est} min`:'a revision block'}. Use the Timer in 25-minute focus blocks.`:'All tasks are done! Use today for revision and practice questions on your weakest subject: '+sorted[0].name+'.'}
 if(/weak|analy/.test(q))return'Weakest subjects by progress:\n'+sorted.slice(0,3).map(s=>`• ${s.name}: ${prog(s.id)}% (${S.topics.filter(t=>t.sid===s.id&&t.st<2).length} topics left)`).join('\n')+`\nGive ${sorted[0].name} your first session each day.`;
 if(/revis/.test(q)){const d=S.topics.filter(t=>t.st===2).slice(0,3).map(t=>t.name).join(', ');return`Spaced revision: review new topics after 1, 3 and 7 days. Good candidates now: ${d||'none completed yet'}. End each day with 20 minutes of past questions.`}
 if(/tomorrow/.test(q)){const t=open.filter(x=>x.due<=addD(1));return`For tomorrow: ${t.length?t.map(x=>x.name).join(', ')+' are due. ':''}Block 90 minutes on ${sorted[0].name}, 60 on ${(sorted[1]||sorted[0]).name}, then 30 minutes of revision.`}
 if(/plan/.test(q))return'Open My Planner, enter your exam date and hours per day, then press Generate. I weight weaker subjects higher and add practice and revision blocks.';
 if(/motiv|tired|lazy/.test(q))return`You're on a ${S.stats.streak}-day streak and have logged ${S.stats.focus} focus sessions. Just do one 25-minute block — starting is the hardest part.`;
 return'Try: "How should I study today?", "Analyze my weak subjects", "Plan tomorrow" or "Give me revision strategy".'}
function ask(q){if(!q.trim())return;const m=V._m=V._m||[];m.push({r:'me',t:q});render();setTimeout(()=>{m.push({r:'ai',t:reply(q)});if(page==='assistant')render()},450)}

/* ===== 9. Palette & search ===== */
const CMD=[['Go to Dashboard',()=>go('dashboard')],['Create Task',()=>taskForm()],['Start Timer',()=>{go('timer');if(!T.run)tToggle()}],['Add Subject',()=>subjForm()],['Open Analytics',()=>go('analytics')],['Open Goals',()=>go('goals')],['Toggle Dark Mode',()=>setTheme(S.settings.theme==='dark'?'light':'dark')],['Open Settings',()=>go('settings')]];
function palette(q=''){modal(`<input id="pq" placeholder="Search or type a command…" aria-label="Command palette" value="${esc(q)}"><div id="pr" style="margin-top:10px"></div>`,()=>{const i=$('#pq');i.oninput=pal;i.onkeydown=e=>{if(e.key==='Enter'){const b=$('#pr .pal');b&&b.click()}};pal()})}
function pal(){const q=$('#pq').value.toLowerCase(),r=[];
 CMD.forEach(([n,f])=>{if(n.toLowerCase().includes(q))r.push([n,'Command',f])});
 if(q){S.subjects.forEach(s=>s.name.toLowerCase().includes(q)&&r.push([s.name,'Subject',()=>go('subjects')]));S.topics.forEach(t=>t.name.toLowerCase().includes(q)&&r.push([t.name,'Topic · '+subj(t.sid).name,()=>go('subjects')]));S.tasks.forEach(t=>t.name.toLowerCase().includes(q)&&r.push([t.name,'Task',()=>go('tasks')]));S.goals.forEach(g=>g.name.toLowerCase().includes(q)&&r.push([g.name,'Goal',()=>go('goals')]));S.sessions.forEach(s=>(s.topic+subj(s.sid).name).toLowerCase().includes(q)&&r.push([s.topic,'Session',()=>go('planner')]))}
 const box=$('#pr');box.innerHTML=r.slice(0,10).map((x,i)=>`<button class="pal" data-i="${i}">${esc(x[0])} <small>· ${esc(x[1])}</small></button>`).join('')||'<p class="sub">No results.</p>';
 box.querySelectorAll('.pal').forEach((b,i)=>b.onclick=()=>{closeM();r[i][2]()})}
function help(){modal(`<h2>Keyboard shortcuts</h2>${[['N','New task'],['S','Start / pause timer'],['D','Dashboard'],['T','Tasks'],['A','Analytics'],['/','Search'],['Ctrl/⌘ K','Command palette']].map(([k,l])=>`<div class="row"><kbd style="float:none">${k}</kbd><span class="grow">${l}</span></div>`).join('')}<div class="acts"><button class="btn p" data-a="close">Close</button></div>`)}
function notifs(){const n=[];S.tasks.filter(t=>!t.done&&t.due<=addD(1)).forEach(t=>n.push(['n'+t.id,`Deadline approaching: ${t.name} (${t.due})`]));tSess().filter(s=>!s.done).slice(0,1).forEach(s=>n.push(['s'+s.id,`Next session ${s.time}: ${s.topic}`]));if(S.stats.streak>=7)n.push(['st'+S.stats.streak,`Streak achieved: ${S.stats.streak} days`]);
 return n.filter(x=>!S.settings.cleared.includes(x[0]))}
function showNotifs(){const n=notifs();modal(`<h2>Notifications</h2>${n.map(x=>`<div class="row">${esc(x[1])}</div>`).join('')||'<p class="sub">You\'re all caught up.</p>'}<div class="acts"><button class="btn" data-a="clearn">Mark all read</button><button class="btn p" data-a="close">Close</button></div>`)}

/* ===== 10. Theme, routing, render ===== */
function setTheme(t){S.settings.theme=t;const d=t==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):t;document.documentElement.dataset.theme=d;save();if(page==='settings')render()}
function go(p){page=p;$('#side').classList.remove('open');history.replaceState(null,'','#'+p);render()}
function render(){try{
 $('#nav').innerHTML=NAV.map(([k,i,l])=>`<button class="${k===page?'on':''}" data-a="go" data-p="${k}" ${k===page?'aria-current="page"':''}>${i} ${l}</button>`).join('');
 const v=$('#view'),st=v.scrollTop;v.innerHTML=(V[page]||V.dashboard)();$('#nbadge').textContent=notifs().length||'';$('#avatar').textContent=(S.profile.name||'S')[0].toUpperCase();
 upT();clock();if(page==='planner')showPlan();const c=$('#chat');if(c)c.scrollTop=1e5;
 const f=$('#pf');if(f)f.onsubmit=e=>{e.preventDefault();const d={};[...f.elements].forEach(x=>x.name&&(d[x.name]=x.value));genPlan(d)};
 const cf=$('#cf');if(cf)cf.onsubmit=e=>{e.preventDefault();const i=$('#ci');ask(i.value)};
 if(page==='tasks'){const F=V._f;$('#fq').oninput=e=>{F.q=e.target.value;render();const q=$('#fq');q.focus();q.setSelectionRange(99,99)};$('#ff').onchange=e=>{F.f=e.target.value;render()};$('#fs').onchange=e=>{F.s=e.target.value;render()}}
 if(page==='timer'){$('#tsub').onchange=e=>{T.subj=e.target.value;render()};$('#ttop').onchange=e=>{T.topic=e.target.value;render()}}
 document.querySelectorAll('.dur').forEach(i=>i.onchange=()=>{S.settings[i.dataset.k]=Math.min(120,Math.max(1,+i.value||25));save();if(!T.run)tReset();toast('✓ Settings saved')});
}catch(e){console.error(e);$('#view').innerHTML=empty('Something went wrong.','Your data is safe. Try reloading.','reload','Reload')}}
function clock(){const d=new Date();$('#clock').textContent=d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+' · '+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}

/* ===== 11. Actions (event delegation) ===== */
const byId=(a,id)=>S[a].find(x=>x.id===id);
const A={signout:()=>Cloud.signOut(),go:d=>go(d.p),close:closeM,menu:()=>$('#side').classList.toggle('open'),theme:()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'),palette:()=>palette(),help,notifs:showNotifs,reload:()=>location.reload(),
 clearn:()=>{S.settings.cleared.push(...notifs().map(x=>x[0]));save();closeM();render();toast('✓ Notifications cleared')},
 timerpage:()=>go('timer'),ttoggle:tToggle,treset:()=>{tReset();render()},tskip:()=>tDone(),tmode:d=>{tReset(d.m);render()},
 sadd:()=>sessForm(),sedit:d=>sessForm(byId('sessions',d.id)),sdel:d=>confirmBox('Delete this session?',()=>S.sessions=S.sessions.filter(s=>s.id!==d.id)),
 sdone:d=>{const s=byId('sessions',d.id);s.done=!s.done;addMins(s.done?s.dur:-s.dur);save();render();toast(s.done?'✓ Session completed':'Session reopened')},
 sstart:d=>{const s=byId('sessions',d.id);T.subj=s.sid;T.topic=s.topic;go('timer');tReset('focus');if(!T.run)tToggle()},
 tkadd:()=>taskForm(),tkedit:d=>taskForm(byId('tasks',d.id)),tkdel:d=>confirmBox('Delete this task?',()=>S.tasks=S.tasks.filter(t=>t.id!==d.id)),
 tkdone:d=>{const t=byId('tasks',d.id);t.done=!t.done;save();render();toast(t.done?'✓ Task completed':'Task reopened')},tkclear:()=>{V._f={q:'',f:'all',s:'due'};render()},
 subadd:()=>subjForm(),subedit:d=>subjForm(byId('subjects',d.id)),subdel:d=>confirmBox('Delete this subject and its topics, tasks and sessions?',()=>delSubj(d.id)),
 tadd:d=>topicForm(d.id),tedit:d=>topicForm(d.s,byId('topics',d.id)),tdel:d=>{S.topics=S.topics.filter(t=>t.id!==d.id);save();render()},tcycle:d=>{const t=byId('topics',d.id);t.st=(t.st+1)%3;save();render()},
 goaladd:goalForm,goaldel:d=>confirmBox('Delete this goal?',()=>S.goals=S.goals.filter(g=>g.id!==d.id)),ms:d=>{const m=byId('goals',d.id).ms[+d.i];m.d=m.d?0:1;save();render()},
 applyplan:applyPlan,ask:d=>ask(d.q),settheme:d=>setTheme(d.t),
 profedit:()=>{const p=S.profile;form('Edit profile',[{k:'name',l:'Name',v:p.name,req:1},{k:'year',l:'Academic year',v:p.year},{k:'course',l:'Course',v:p.course},{k:'goal',l:'Primary goal',v:p.goal},{k:'target',l:'Daily study target (hours)',t:'number',v:p.target}],d=>{d.target=+d.target||2;Object.assign(S.profile,d);toast('✓ Profile updated')})},
 export:()=>{const o={};KEYS.forEach(k=>o[k]=S[k]);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));a.download='studyos-backup.json';a.click();toast('✓ Backup exported')},
 import:()=>$('#file').click(),demo:()=>confirmBox('Restore the original sample data? Current data will be replaced.',()=>{S=demo();toast('✓ Demo data restored')}),
 wipe:()=>confirmBox('Delete ALL data permanently?',()=>{S=demo();S.subjects=[];S.topics=[];S.tasks=[];S.sessions=[];S.goals=[];S.stats={last:today(),mins:[0,0,0,0,0,0,0],focus:0,streak:0};toast('✓ All data cleared')})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;try{A[b.dataset.a]?.(b.dataset)}catch(x){console.error(x);toast('⚠ Something went wrong')}});
document.addEventListener('change',e=>{if(e.target.id!=='file')return;const f=e.target.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{try{const o=JSON.parse(r.result);if(!Array.isArray(o.subjects)||!Array.isArray(o.tasks)||!o.settings||!o.stats)throw 0;o.settings.cleared=o.settings.cleared||[];S=o;save();render();setTheme(S.settings.theme);toast('✓ Data imported')}catch{toast('⚠ Invalid backup file — choose a studyos-backup.json')}};r.readAsText(f)});
document.addEventListener('keydown',e=>{const tag=(e.target.tagName||'').toLowerCase(),typing=['input','textarea','select'].includes(tag);
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();return palette()}
 if(e.key==='Escape')return closeM();if(typing||e.ctrlKey||e.metaKey||!$('#modal').hidden)return;
 const k=e.key.toLowerCase();if(k==='n'){e.preventDefault();taskForm()}else if(k==='s')tToggle();else if(k==='d')go('dashboard');else if(k==='t')go('tasks');else if(k==='a')go('analytics');else if(e.key==='/'){e.preventDefault();palette()}});

/* ===== 12. Init ===== */
function start(){setTheme(S.settings.theme);rollover();tReset('focus');
{const h=location.hash.slice(1);if(V[h])page=h}
render();setInterval(clock,30000)}
if(window.Cloud&&Cloud.enabled)Cloud.init(d=>{KEYS.forEach(k=>localStorage.removeItem('studyos_'+k));if(d)KEYS.forEach(k=>d[k]!==undefined&&localStorage.setItem('studyos_'+k,JSON.stringify(d[k])));load();start()});
else{load();start()}
