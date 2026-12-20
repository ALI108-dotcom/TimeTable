'use strict';
// ---- helpers ----
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9),pad=n=>String(n).padStart(2,'0');
const dk=d=>{d=new Date(d);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const today=()=>dk(new Date());
const shift=(k,n)=>{const d=new Date(k+'T12:00:00');d.setDate(d.getDate()+n);return dk(d)};
const fmtH=m=>m>=60?`${Math.floor(m/60)}h ${pad(m%60)}m`:`${m}m`;
const SUBJ={Python:'#3b82f6',DSA:'#f59e0b',SQL:'#14b8a6',ML:'#8b5cf6',DL:'#ec4899',GenAI:'#22c55e',Other:'#64748b'};
const KEY='timetable.pro.v1';

// ---- demo data (relative to today so charts and streaks look alive) ----
function seed(){
  const t=today(),s=n=>shift(t,n),R=i=>Math.abs(Math.sin(i*12.9898)*43758.5453)%1;
  const subs=['Python','DSA','SQL','ML','DL','GenAI'],logs=[];
  for(let i=0;i<45;i++){
    if((i>11&&i<14)||(i>13&&R(i)<.3))continue;
    const n=1+Math.floor(R(i+3)*2);
    for(let j=0;j<n;j++)logs.push({id:uid(),date:s(-i),subj:subs[Math.floor(R(i*7+j)*(i>20?4:6))],min:30+Math.floor(R(i*3+j)*5)*15,note:''});
  }
  const mk=(target,list,done)=>({target,topics:list.map((x,i)=>({id:uid(),t:x,d:i<done}))});
  const T=(x,d,p,sb,dn)=>({id:uid(),t:x,date:s(d),pri:p,subj:sb,done:!!dn,doneOn:dn?s(d):null});
  const M=(...a)=>a.map((x,i)=>({id:uid(),t:x[0],d:!!x[1]}));
  const B=(a,b,x,sb)=>({id:uid(),s:a,e:b,t:x,subj:sb,done:{}});
  const blocks=[B('06:00','07:30','DSA problem solving','DSA'),B('07:30','08:30','Morning routine & breakfast','Other'),B('09:30','17:30','College / Work','Other'),B('18:30','19:30','SQL practice & queries','SQL'),B('20:00','21:30','Machine Learning: course & notebooks','ML'),B('21:30','22:00','Review notes & plan tomorrow','Other')];
  [0,-1,-2,-3].forEach(n=>blocks.forEach((b,i)=>{if(n<0||i<1)b.done[s(n)]=1}));
  return{target:3,timer:null,logs,blocks,
    learn:{Python:mk(60,['Syntax & data types','Functions & OOP','NumPy','Pandas','Visualization','Files & APIs'],4),DSA:mk(100,['Arrays & strings','Hashing','Recursion','Trees & graphs','Dynamic programming'],2),SQL:mk(40,['SELECT & joins','Aggregations','Window functions','Query optimization'],2),ML:mk(120,['Linear & logistic regression','Trees & ensembles','Feature engineering','Model evaluation','Clustering','MLOps basics'],3),DL:mk(100,['Neural network basics','CNNs','RNNs & LSTMs','Transformers','PyTorch projects'],1),GenAI:mk(80,['Prompt engineering','LLM APIs','Embeddings & RAG','Fine-tuning','Agents'],1)},
    tasks:[T('Solve 3 LeetCode problems on hashing',0,'High','DSA'),T('Finish Pandas groupby notebook',0,'High','Python',1),T('Practice SQL window functions',0,'Med','SQL'),T('Read "Attention Is All You Need" (sections 1-3)',0,'Med','DL'),T('Update GitHub README for churn project',0,'Low','Other'),T('Watch RAG pipeline tutorial and take notes',1,'Med','GenAI'),T('Mock interview: SQL + Python',2,'High','Other'),T('Submit feature engineering assignment',-1,'High','ML'),T('Revise bias-variance tradeoff',-1,'Med','ML',1)],
    goals:[
      {id:uid(),title:'Become a job-ready Data Scientist',cat:'Career',due:s(240),ms:M(['Finish Python & Pandas',1],['Complete SQL for analytics',1],['Build 3 end-to-end ML projects'],['Publish portfolio & GitHub'],['Apply to 50 roles'])},
      {id:uid(),title:'Master DSA fundamentals',cat:'Skill',due:s(120),ms:M(['Solve 100 LeetCode problems',1],['Finish trees & graphs'],['Complete 5 mock interviews'])},
      {id:uid(),title:'Ship a GenAI RAG project',cat:'Project',due:s(60),ms:M(['Build document loader',1],['Add vector search'],['Deploy on Render'])},
      {id:uid(),title:'Complete Deep Learning specialization',cat:'Skill',due:s(150),ms:M(['Neural networks basics',1],['CNN project'],['Sequence models'],['Transformers capstone'])}]};
}
let S=null;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.goals)S=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

// ---- derived data ----
const minOn=d=>S.logs.filter(l=>l.date===d).reduce((a,l)=>a+l.min,0);
const tasksOn=d=>S.tasks.filter(t=>t.date===d);
const active=d=>minOn(d)>0||S.tasks.some(t=>t.done&&t.doneOn===d);
function streaks(){
  let cur=0,best=0,run=0;
  for(let i=364;i>=0;i--){if(active(shift(today(),-i))){run++;best=Math.max(best,run)}else run=0}
  for(let i=active(today())?0:1;i<365&&active(shift(today(),-i));i++)cur++;
  return{cur,best};
}
