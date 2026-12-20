'use strict';
const NAV=[['dashboard','Dashboard','<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>'],['goals','My Goals','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'],['timetable','Daily Timetable','<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'],['learning','Learning Tracker','<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>'],['tasks','Daily Tasks','<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'],['analytics','Analytics','<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'],['streak','Consistency','<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/>']];
let route='dashboard',lastRoute=null,D=today(),FT='Today',RG=7;
const V={},days=n=>Array.from({length:n},(_,i)=>shift(today(),i-n+1));
const dow=d=>new Date(d+'T12:00:00').toLocaleDateString('en',{weekday:'short'});
const nice=d=>new Date(d+'T12:00:00').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long'});
const sd=d=>new Date(d+'T12:00:00').toLocaleDateString('en',{day:'numeric',month:'short'});
const find=(a,id)=>a.find(x=>x.id===id),LEARN=()=>Object.keys(S.learn);
const subH=(s,from)=>S.logs.filter(l=>l.subj===s&&(!from||l.date>=from)).reduce((a,l)=>a+l.min,0)/60;
const sub=s=>`<span class="tag" style="--c:${SUBJ[s]}">${s}</span>`;
const bar=(p,c='#fff')=>`<div class="meter"><i style="width:${p}%;background:${c}"></i></div>`;
const card=(h,b,x='')=>`<section class="card ${x}"><div class="ch">${h}</div>${b}</section>`;
const kpi=(l,v,s)=>`<div class="card kpi"><div><small>${l}</small><b>${v}</b><small>${s}</small></div></div>`;
const gp=g=>g.ms.length?Math.round(g.ms.filter(m=>m.d).length/g.ms.length*100):0;
const empty=t=>`<p class="empty">${t}</p>`,PO={High:0,Med:1,Low:2};

// ---- modal form + toast ----
function form(title,fields,onSave,vals={}){
  const m=$('#modal');
  m.innerHTML=`<form class="card"><h3>${title}</h3>${fields.map(f=>`<label>${f.l}${f.type==='select'?`<select name="${f.k}">${f.o.map(o=>`<option ${(vals[f.k]??f.v)==o?'selected':''}>${o}</option>`).join('')}</select>`:`<input name="${f.k}" type="${f.type||'text'}" step="any" value="${esc(vals[f.k]??f.v??'')}" ${f.req?'required':''}>`}</label>`).join('')}<div class="fr"><button type="button" class="ghost" data-a="close">Cancel</button><button class="pri">Save</button></div></form>`;
  m.hidden=false;$('input,select',m).focus();
  $('form',m).onsubmit=e=>{e.preventDefault();if(onSave(Object.fromEntries(new FormData(e.target)))===false)return;m.hidden=true;save();render()};
  return false;
}
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};

// ---- shared partials ----
function taskRow(x){
  const od=!x.done&&x.date<today();
  return `<div class="row ${x.done?'done':''}"><input type="checkbox" data-a="ttgl" data-id="${x.id}" ${x.done?'checked':''} aria-label="Done"><div class="rb"><b>${esc(x.t)}</b><small>${sub(x.subj)}<span class="pb ${x.pri}">${x.pri}</span>${od?'<span class="od">Overdue</span>':sd(x.date)}</small></div><button class="ic" data-a="tedit" data-id="${x.id}" aria-label="Edit">✎</button><button class="ic" data-a="tdel" data-id="${x.id}" aria-label="Delete">✕</button></div>`;
}
function blocks(d,full){
  const bs=S.blocks.slice().sort((a,b)=>a.s.localeCompare(b.s)),n=new Date(),nm=pad(n.getHours())+':'+pad(n.getMinutes());
  return bs.map(b=>{const dn=!!b.done[d],now=d===today()&&b.s<=nm&&nm<b.e;
    return `<div class="blk ${dn?'done':''} ${now?'now':''}" style="--c:${SUBJ[b.subj]}"><div class="bt">${b.s}<small>${b.e}</small></div><div class="bb"><b>${esc(b.t)}</b>${sub(b.subj)}${now?'<span class="nowb">Now</span>':''}</div>${full?`<button class="ic" data-a="eblk" data-id="${b.id}" aria-label="Edit">✎</button><button class="ic" data-a="dblk" data-id="${b.id}" aria-label="Delete">✕</button>`:''}<input type="checkbox" data-a="bdone" data-id="${b.id}" data-d="${d}" ${dn?'checked':''} aria-label="Done"></div>`}).join('')||empty('No blocks yet. Add your first study block.');
}

// ---- views ----
V.dashboard=()=>{
  const t=today(),m=minOn(t),pct=Math.min(100,Math.round(m/(S.target*60)*100)),tk=tasksOn(t),td=tk.filter(x=>x.done).length,{cur}=streaks();
  const wk=days(7).map(d=>({l:dow(d),v:minOn(d)/60})),wkh=wk.reduce((a,d)=>a+d.v,0);
  const by=LEARN().map(k=>({l:k,c:SUBJ[k],v:subH(k,days(7)[0])}));
  const pend=tk.filter(x=>!x.done).sort((a,b)=>PO[a.pri]-PO[b.pri]);
  return `<div class="grid4"><div class="card kpi">${Charts.ring(pct)}<div><small>Studied today</small><b>${fmtH(m)}</b><small>Target ${S.target}h · <button class="lnk" data-a="target">edit</button></small></div></div>${kpi('Tasks done today',`${td}/${tk.length}`,tk.length?`${tk.length-td} remaining`:'Nothing planned')}${kpi('Study streak',`${cur} day${cur==1?'':'s'}`,'Consecutive active days')}${kpi('This week',wkh.toFixed(1)+'h','Last 7 days')}</div>
  <div class="grid2">${card('<h3>Study hours</h3><span class="sub">Last 7 days</span>',Charts.bars(wk,S.target))}${card('<h3>Time by subject</h3>',`<div class="dn">${Charts.donut(by)}<ul class="leg">${by.map(i=>`<li><i style="background:${i.c}"></i>${i.l}<b>${i.v.toFixed(1)}h</b></li>`).join('')}</ul></div>`)}</div>
  <div class="grid2e">${card("<h3>Today's schedule</h3><a href='#timetable' class='lnk'>Open timetable</a>",blocks(t))}${card('<h3>Priority tasks</h3><a href="#tasks" class="lnk">All tasks</a>',pend.map(taskRow).join('')||empty('All caught up for today.'))}</div>
  <div style="margin-top:14px">${card('<h3>Goal progress</h3><a href="#goals" class="lnk">Manage goals</a>',S.goals.map(g=>`<div class="gm"><span>${esc(g.title)}</span><div class="gpl">${bar(gp(g))}<b>${gp(g)}%</b></div></div>`).join('')||empty('No goals yet.'))}</div>`;
};
V.goals=()=>`<div class="bar2"><span class="sub">${S.goals.length} long-term goals</span><button class="pri" data-a="addgoal">+ New goal</button></div><div class="grid2g">${S.goals.map(g=>{const p=gp(g),dl=Math.ceil((new Date(g.due)-new Date(today()))/864e5);
  return `<section class="card"><div class="ch"><div><h3>${esc(g.title)}</h3><small class="sub">${g.cat} · ${dl>=0?dl+' days left':'Past due'}</small></div><div><button class="ic" data-a="egoal" data-id="${g.id}" aria-label="Edit">✎</button><button class="ic" data-a="dgoal" data-id="${g.id}" aria-label="Delete">✕</button></div></div><div class="gpl">${bar(p)}<b>${p}%</b></div><ul class="chk">${g.ms.map(m=>`<li class="${m.d?'done':''}"><label><input type="checkbox" data-a="mtgl" data-g="${g.id}" data-id="${m.id}" ${m.d?'checked':''}>${esc(m.t)}</label><button class="ic" data-a="dms" data-g="${g.id}" data-id="${m.id}" aria-label="Remove">✕</button></li>`).join('')}</ul><button class="lnk" data-a="addms" data-id="${g.id}">+ Add milestone</button></section>`}).join('')||empty('Set your first long-term goal.')}</div>`;
V.timetable=()=>{const bs=S.blocks,dn=bs.filter(b=>b.done[D]).length;
  return `<div class="bar2"><div class="dn2"><button class="ic" data-a="dprev" aria-label="Previous day">‹</button><b>${D===today()?'Today · ':''}${nice(D)}</b><button class="ic" data-a="dnext" aria-label="Next day">›</button><button class="ghost" data-a="dtoday">Today</button></div><button class="pri" data-a="addblk">+ Add block</button></div>${card(`<h3>Schedule</h3><span class="sub">${dn}/${bs.length} blocks done</span>`,blocks(D,1))}`;
};
V.learning=()=>`<div class="bar2"><span class="sub">Hours and curriculum per subject</span><button class="pri" data-a="logt">+ Log study time</button></div><div class="grid3">${LEARN().map(k=>{const L=S.learn[k],h=subH(k),dn=L.topics.filter(x=>x.d).length,p=L.topics.length?Math.round(dn/L.topics.length*100):0;
  return `<section class="card" style="--c:${SUBJ[k]}"><div class="ch"><h3>${k}</h3><b>${p}%</b></div>${bar(p,SUBJ[k])}<p class="sub">${h.toFixed(1)} of ${L.target} h · <button class="lnk" data-a="stg" data-k="${k}">edit target</button></p><ul class="chk">${L.topics.map(x=>`<li class="${x.d?'done':''}"><label><input type="checkbox" data-a="ltgl" data-k="${k}" data-id="${x.id}" ${x.d?'checked':''}>${esc(x.t)}</label></li>`).join('')}</ul><button class="lnk" data-a="addtopic" data-k="${k}">+ Add topic</button></section>`}).join('')}</div>
  <div style="margin-top:14px">${card('<h3>Recent sessions</h3>',S.logs.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10).map(l=>`<div class="row"><div class="rb"><b>${fmtH(l.min)}</b><small>${sub(l.subj)}${sd(l.date)}${l.note?' · '+esc(l.note):''}</small></div><button class="ic" data-a="dlog" data-id="${l.id}" aria-label="Delete">✕</button></div>`).join('')||empty('No sessions yet. Start the focus timer or log time.'))}</div>`;
const FLT={Today:x=>x.date===today(),Upcoming:x=>x.date>today()&&!x.done,Overdue:x=>x.date<today()&&!x.done,Completed:x=>x.done,All:()=>true};
V.tasks=()=>{const l=S.tasks.filter(FLT[FT]).sort((a,b)=>a.done-b.done||PO[a.pri]-PO[b.pri]||a.date.localeCompare(b.date));
  return `<div class="bar2"><div class="chips">${Object.keys(FLT).map(k=>`<button class="chip ${k===FT?'on':''}" data-a="flt" data-k="${k}">${k} <span>${S.tasks.filter(FLT[k]).length}</span></button>`).join('')}</div><button class="pri" data-a="addtask">+ New task</button></div>${card(`<h3>${FT} tasks</h3>`,l.map(taskRow).join('')||empty('Nothing here. Add a task to plan your day.'))}`;
};
V.analytics=()=>{
  const ds=days(RG),hv=ds.map(d=>minOn(d)/60),tot=hv.reduce((a,b)=>a+b,0),tk=S.tasks.filter(x=>x.date>=ds[0]&&x.date<=today());
  const rate=tk.length?Math.round(tk.filter(x=>x.done).length/tk.length*100):0,hit=ds.filter(d=>minOn(d)>=S.target*60).length;
  const score=Math.round(Math.min(100,tot/(S.target*RG)*100)*.6+rate*.4),by=LEARN().map(k=>({l:k,c:SUBJ[k],v:subH(k,ds[0])}));
  return `<div class="bar2"><div class="chips">${[7,14,30].map(n=>`<button class="chip ${n==RG?'on':''}" data-a="rng" data-k="${n}">${n} days</button>`).join('')}</div></div>
  <div class="grid4">${kpi('Study hours',tot.toFixed(1)+'h',`${(tot/RG).toFixed(1)}h per day`)}${kpi('Target days hit',`${hit}/${RG}`,`Goal ${S.target}h per day`)}${kpi('Task completion',rate+'%',`${tk.filter(x=>x.done).length} of ${tk.length} tasks`)}${kpi('Productivity score',score,'60% study, 40% tasks')}</div>
  <div class="grid2">${card('<h3>Daily study hours</h3>',Charts.bars(ds.map((d,i)=>({l:RG>14?(i%5?'':sd(d)):RG>7?d.slice(8):dow(d),v:hv[i]})),S.target))}${card('<h3>Subject split</h3>',`<div class="dn">${Charts.donut(by)}<ul class="leg">${by.map(i=>`<li><i style="background:${i.c}"></i>${i.l}<b>${i.v.toFixed(1)}h</b></li>`).join('')}</ul></div>`)}</div>`;
};
V.streak=()=>{const {cur,best}=streaks(),a30=days(30).filter(active).length,tot=S.logs.reduce((a,l)=>a+l.min,0)/60;
  return `<div class="grid4">${kpi('Current streak',cur+' days','Study or finish a task daily')}${kpi('Longest streak',best+' days','Past year')}${kpi('Active days',`${a30}/30`,'Last 30 days')}${kpi('Total study time',tot.toFixed(0)+'h','All time')}</div><div style="margin-top:14px">${card('<h3>Study activity</h3><span class="sub">Last 20 weeks</span>',`<div class="hw">${Charts.heat(20)}</div>`)}</div>
  <div style="margin-top:14px">${card('<h3>Streak badges</h3>',`<div class="badges">${[3,7,14,30,60,100].map(n=>`<div class="bd ${best>=n?'on':''}"><b>${n}</b><small>${best>=n?'Unlocked':'day streak'}</small></div>`).join('')}</div>`)}</div>`;
};

// ---- actions ----
const taskForm=t=>form(t?'Edit task':'New task',[{k:'t',l:'Task',req:1},{k:'date',l:'Due date',type:'date',v:today()},{k:'pri',l:'Priority',type:'select',o:['High','Med','Low']},{k:'subj',l:'Subject',type:'select',o:Object.keys(SUBJ)}],v=>{t?Object.assign(t,{t:v.t,date:v.date,pri:v.pri,subj:v.subj}):S.tasks.push({id:uid(),t:v.t,date:v.date,pri:v.pri,subj:v.subj,done:false,doneOn:null})},t&&{t:t.t,date:t.date,pri:t.pri,subj:t.subj});
const blkForm=b=>form(b?'Edit block':'New block',[{k:'t',l:'Title',req:1},{k:'s',l:'Start',type:'time',v:'18:00'},{k:'e',l:'End',type:'time',v:'19:00'},{k:'subj',l:'Subject',type:'select',o:Object.keys(SUBJ)}],v=>{if(v.e<=v.s){toast('End time must be after start');return false}b?Object.assign(b,v):S.blocks.push({id:uid(),...v,done:{}})},b);
const goalForm=g=>form(g?'Edit goal':'New goal',[{k:'title',l:'Goal',req:1},{k:'cat',l:'Category',type:'select',o:['Career','Skill','Project','Health']},{k:'due',l:'Target date',type:'date',v:shift(today(),90)}],v=>{g?Object.assign(g,v):S.goals.push({id:uid(),...v,ms:[]})},g);
const A={
  close:()=>($('#modal').hidden=true,false),
  timer(){const T=S.timer;if(T){const m=Math.max(1,Math.round((Date.now()-T.start)/60000));S.logs.push({id:uid(),date:today(),subj:T.subj,min:m,note:'Focus session'});S.timer=null;toast(`Logged ${m} min of ${T.subj}`)}else S.timer={subj:$('#tsub').value,start:Date.now()}},
  exp(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));a.download='timetable-'+today()+'.json';a.click();return false},
  reset(){if(confirm('Reset everything to the demo data?')){S=seed();toast('Demo data restored')}},
  target:()=>form('Daily study target',[{k:'h',l:'Hours per day',type:'number',v:S.target}],v=>{S.target=Math.max(.5,+v.h||3)}),
  addtask:()=>taskForm(),tedit:el=>taskForm(find(S.tasks,el.dataset.id)),
  ttgl(el){const t=find(S.tasks,el.dataset.id);t.done=el.checked;t.doneOn=t.done?today():null},
  tdel(el){S.tasks=S.tasks.filter(x=>x.id!==el.dataset.id)},
  flt(el){FT=el.dataset.k},rng(el){RG=+el.dataset.k},
  dprev(){D=shift(D,-1)},dnext(){D=shift(D,1)},dtoday(){D=today()},
  addblk:()=>blkForm(),eblk:el=>blkForm(find(S.blocks,el.dataset.id)),
  dblk(el){S.blocks=S.blocks.filter(x=>x.id!==el.dataset.id)},
  bdone(el){const b=find(S.blocks,el.dataset.id);el.checked?b.done[el.dataset.d]=1:delete b.done[el.dataset.d]},
  addgoal:()=>goalForm(),egoal:el=>goalForm(find(S.goals,el.dataset.id)),
  dgoal(el){if(confirm('Delete this goal?'))S.goals=S.goals.filter(x=>x.id!==el.dataset.id)},
  addms:el=>form('New milestone',[{k:'t',l:'Milestone',req:1}],v=>{find(S.goals,el.dataset.id).ms.push({id:uid(),t:v.t,d:false})}),
  mtgl(el){find(find(S.goals,el.dataset.g).ms,el.dataset.id).d=el.checked},
  dms(el){const g=find(S.goals,el.dataset.g);g.ms=g.ms.filter(m=>m.id!==el.dataset.id)},
  ltgl(el){find(S.learn[el.dataset.k].topics,el.dataset.id).d=el.checked},
  addtopic:el=>form(`New ${el.dataset.k} topic`,[{k:'t',l:'Topic',req:1}],v=>{S.learn[el.dataset.k].topics.push({id:uid(),t:v.t,d:false})}),
  stg:el=>form(`${el.dataset.k} target`,[{k:'h',l:'Target hours',type:'number',v:S.learn[el.dataset.k].target}],v=>{S.learn[el.dataset.k].target=Math.max(1,+v.h||1)}),
  logt:()=>form('Log study time',[{k:'subj',l:'Subject',type:'select',o:LEARN()},{k:'min',l:'Minutes',type:'number',v:60,req:1},{k:'date',l:'Date',type:'date',v:today()},{k:'note',l:'Note (optional)'}],v=>{S.logs.push({id:uid(),date:v.date,subj:v.subj,min:Math.max(1,Math.round(+v.min)),note:v.note})}),
  dlog(el){S.logs=S.logs.filter(x=>x.id!==el.dataset.id)}
};
document.addEventListener('click',e=>{
  if(e.target.id==='modal')return A.close();
  const el=e.target.closest('[data-a]');if(!el)return;
  if(A[el.dataset.a](el)!==false){save();render()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')A.close()});
$('#imp').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.goals||!d.logs)throw 0;S=d;save();render();toast('Data imported')}catch(x){toast('Not a valid TimeTable backup')}};r.readAsText(f);e.target.value=''});

// ---- shell ----
function tick(){
  const T=S.timer,sec=T?Math.floor((Date.now()-T.start)/1000):0,b=$('#tbtn');
  $('#tclock').textContent=`${pad(sec/3600|0)}:${pad(sec%3600/60|0)}:${pad(sec%60)}`;
  b.textContent=T?'Stop & log':'Start focus';b.classList.toggle('stop',!!T);
  $('#tsub').disabled=!!T;if(T)$('#tsub').value=T.subj;$('.timer').classList.toggle('run',!!T);
}
function render(){
  $('#nav').innerHTML=NAV.map(([id,l,ic])=>`<a href="#${id}" class="${id===route?'on':''}"><svg viewBox="0 0 24 24">${ic}</svg><span>${l}</span></a>`).join('');
  const h=new Date().getHours();
  $('#title').textContent=route==='dashboard'?(h<12?'Good morning':h<17?'Good afternoon':'Good evening'):NAV.find(n=>n[0]===route)[1];
  $('#date').textContent=nice(today())+(route==='dashboard'?' · Your roadmap to Data Scientist & AI Engineer':'');
  const v=$('#view');v.classList.toggle('still',route===lastRoute);v.innerHTML=V[route]();lastRoute=route;tick();
}
function go(){const r=location.hash.slice(1);route=V[r]?r:'dashboard';render();scrollTo(0,0)}
$('#tsub').innerHTML=LEARN().map(k=>`<option>${k}</option>`).join('');
addEventListener('hashchange',go);setInterval(tick,1000);go();
