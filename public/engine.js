import {TOPICS,SUBJECTS,CONFIDENCE} from './curriculum.js';
import {QUESTIONS} from './questions.js';
import {getDrillQuestion} from './drills.js';
import {getExamItem} from './past-exams.js';
import {blankAssessment,sanitizeAssessment} from './assessment.js';
export const PERIODS=[{id:'morning',label:'Manhã'},{id:'afternoon',label:'Tarde'},{id:'night',label:'Noite'}];
export const GROUPS=[{id:'weekdays',label:'Segunda a sexta'},{id:'saturday',label:'Sábado'},{id:'sunday',label:'Domingo'}];
export const INTERVALS=[1,3,7,14,30,60];
const T=Object.fromEntries(TOPICS.map(t=>[t.id,t])),Q=Object.fromEntries(QUESTIONS.map(q=>[q.id,q]));
export const getTopic=id=>T[id],getQuestion=id=>Object.hasOwn(Q,id)?Q[id]:getDrillQuestion(id);
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Porto_Velho',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function addDays(date,n){let d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function daysUntil(date,from=today()){return date?Math.round((Date.parse(date+'T12:00:00Z')-Date.parse(from+'T12:00:00Z'))/86400000):null}
export function dayName(date){return new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',weekday:'long'}).format(new Date(date+'T12:00:00Z'))}
export const periodGroup=date=>{let d=new Date(date+'T12:00:00Z').getUTCDay();return d===0?'sunday':d===6?'saturday':'weekdays'};
export const formatMinutes=m=>m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+m%60+'min':'');
const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random().toString(36).slice(2);
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const str=(x,max=4000)=>typeof x==='string'?x.slice(0,max):'';
const int=(x,min,max)=>Number.isInteger(x)?Math.min(max,Math.max(min,x)):min;
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
const arr=(x,max)=>{if(!Array.isArray(x))return [];if(x.length>max)throw Error('Limite de registros atingido. Exporte uma cópia do progresso antes de continuar.');return x};
export function initialState(){return {schema:1,profile:{name:'Wesley',campus:'A definir',target:'Próximo processo seletivo',examDate:'',start:today()},routine:{weekdays:{morning:180,afternoon:0,night:60},saturday:{morning:120,afternoon:60,night:0},sunday:{morning:120,afternoon:60,night:0}},diagnostic:{},learning:{startingLevel:'zero',pace:'slow',explanation:'steps',retention:'practice',focusMinutes:25,mathConfidence:'none',writingConfidence:'none',obstacles:[]},lessons:{},reviews:{},flashcards:{},attempts:[],errors:{},sessions:[],plan:null,notes:{},writings:[],mocks:[],officials:[],officialAttempts:{},settings:{onboarded:false,profileReady:false},baseline:blankAssessment(),workspace:{route:'dashboard',lessonId:null,selectedBlockId:null,session:null,timer:null,writing:{prompt:0,title:'',text:'',lines:'',checks:[]}},created:today()}}
export function sanitizeState(input){
 if(!obj(input)||input.schema!==1)throw Error('Formato do progresso inválido.');
 const s=initialState();
 if(obj(input.profile)){s.profile.name=str(input.profile.name,60)||'Wesley';s.profile.campus=str(input.profile.campus,60);s.profile.target=str(input.profile.target,100);s.profile.examDate=validDay(input.profile.examDate)?input.profile.examDate:'';s.profile.start=validDay(input.profile.start)?input.profile.start:s.profile.start}
 for(const g of GROUPS)for(const p of PERIODS)s.routine[g.id][p.id]=int(input.routine?.[g.id]?.[p.id],0,480);
 if(obj(input.learning)){const l=input.learning;s.learning.startingLevel=['zero','basic','intermediate','advanced'].includes(l.startingLevel)?l.startingLevel:'zero';s.learning.pace=['slow','normal','fast'].includes(l.pace)?l.pace:'slow';s.learning.explanation=['steps','examples','video','reading'].includes(l.explanation)?l.explanation:'steps';s.learning.retention=['practice','flashcards','notes','teach'].includes(l.retention)?l.retention:'practice';s.learning.focusMinutes=int(l.focusMinutes,10,90);s.learning.mathConfidence=['none','low','medium','high'].includes(l.mathConfidence)?l.mathConfidence:'none';s.learning.writingConfidence=['none','low','medium','high'].includes(l.writingConfidence)?l.writingConfidence:'none';s.learning.obstacles=Array.isArray(l.obstacles)?l.obstacles.filter(x=>['time','attention','memory','anxiety','reading','calculations'].includes(x)).slice(0,6):[];}

 for(const t of TOPICS){
  const c=input.diagnostic?.[t.id];if(CONFIDENCE.some(x=>x.id===c))s.diagnostic[t.id]=c;
  const l=input.lessons?.[t.id];if(obj(l)&&validDay(l.date))s.lessons[t.id]={date:l.date};
  const r=input.reviews?.[t.id];if(obj(r)&&validDay(r.due))s.reviews[t.id]={due:r.due,index:int(r.index,0,INTERVALS.length-1)};
  const card=input.flashcards?.[t.id];if(obj(card)&&validDay(card.due))s.flashcards[t.id]={due:card.due,index:int(card.index,0,INTERVALS.length-1)};
  if(typeof input.notes?.[t.id]==='string')s.notes[t.id]=str(input.notes[t.id],10000);
 }
 for(const a of arr(input.attempts,100000)){let q=getQuestion(a?.qid);if(!q||!validDay(a.date)||!Number.isInteger(a.choice)||a.choice<0||a.choice>=q.options.length)continue;s.attempts.push({qid:q.id,topic:q.topic,subject:q.subject,choice:a.choice,correct:a.choice===q.answer,date:a.date,mode:['treino','simulado','revisão'].includes(a.mode)?a.mode:'treino'})}
 for(const [qid,e] of Object.entries(input.errors||{})){if(getQuestion(qid)&&obj(e)&&validDay(e.date)&&validDay(e.due))s.errors[qid]={date:e.date,due:e.due,count:int(e.count,1,10000),resolved:!!e.resolved,note:str(e.note,4000)}}
 for(const a of arr(input.sessions,30000)){if(!T[a?.topic]||!validDay(a.date)||!a.id)continue;s.sessions.push({id:str(a.id,120),blockId:str(a.blockId,120),topic:a.topic,date:a.date,kind:str(a.kind,20),minutes:int(a.minutes,1,480)})}
 if(obj(input.plan)&&validDay(input.plan.start)&&Array.isArray(input.plan.blocks)){
  const blocks=[],seen=new Set();
  for(const b of input.plan.blocks.slice(0,1100)){if(!b?.id||seen.has(b.id)||!T[b.topic]||!validDay(b.date)||!PERIODS.some(p=>p.id===b.period)||!['teoria','prática','revisão','redação'].includes(b.kind)||daysUntil(b.date,input.plan.start)<0||daysUntil(b.date,input.plan.start)>6)continue;seen.add(b.id);blocks.push({id:str(b.id,120),date:b.date,period:b.period,topic:b.topic,kind:b.kind,minutes:int(b.minutes,1,90)})}
  s.plan={start:input.plan.start,blocks,generatedOn:validDay(input.plan.generatedOn)?input.plan.generatedOn:'',version:int(input.plan.version,0,100)};
 }
 for(const w of arr(input.writings,1000)){if(!validDay(w?.date))continue;s.writings.push({id:str(w.id,120),date:w.date,prompt:str(w.prompt,300),title:str(w.title,200),lineCount:Number.isInteger(w.lineCount)&&w.lineCount>0&&w.lineCount<=200?w.lineCount:null,text:str(w.text,14000),checks:Array.isArray(w.checks)?w.checks.map(Boolean).slice(0,6):[],note:str(w.note,4000)})}
 for(const m of arr(input.mocks,2000)){if(!validDay(m?.date))continue;const scores={};for(const sub of SUBJECTS.filter(x=>x.objective)){const total=int(m.scores?.[sub.id]?.total,0,100);scores[sub.id]={right:int(m.scores?.[sub.id]?.right,0,total),total}}s.mocks.push({id:str(m.id,120),date:m.date,scores,minutes:int(m.minutes,0,600)})}
 for(const o of arr(input.officials,2000)){if(!validDay(o?.date))continue;const scores={};for(const sub of SUBJECTS.filter(x=>x.objective)){const n=o.scores?.[sub.id];scores[sub.id]=Number.isInteger(n)?int(n,0,20):null}s.officials.push({id:str(o.id,120),date:o.date,year:str(o.year,30),scores,note:str(o.note,2000)})}
 if(obj(input.officialAttempts))for(const [id,a] of Object.entries(input.officialAttempts)){if(getExamItem(id)&&validDay(a?.date)&&['A','B','C','D','E','?'].includes(a.choice))s.officialAttempts[id]={choice:a.choice,date:a.date}}
 if(obj(input.workspace)){
  const w=input.workspace,ws=s.workspace;
  const routes=['dashboard','journey','plan','diagnostic','lessons','lesson','tutor','practice','question','exams','archive','research','errors','reviews','flashcards','writing','progress','library','settings'];
  ws.route=routes.includes(w.route)?w.route:'dashboard';
  ws.lessonId=T[w.lessonId]?w.lessonId:null;
  ws.selectedBlockId=findPlanBlock(s,w.selectedBlockId)?w.selectedBlockId:null;
  if(obj(w.writing))ws.writing={prompt:int(w.writing.prompt,0,200),title:str(w.writing.title,200),text:str(w.writing.text,14000),lines:str(w.writing.lines,3),checks:Array.isArray(w.writing.checks)?w.writing.checks.slice(0,6).map(Boolean):[]};
  const active=w.session;
  if(obj(active)&&Array.isArray(active.qids)&&active.qids.length>0&&active.qids.length<=200&&active.qids.every(qid=>getQuestion(qid))&&new Set(active.qids).size===active.qids.length){
   const answers={},checked={};for(const qid of active.qids){const q=getQuestion(qid),choice=active.answers?.[qid];if(Number.isInteger(choice)&&choice>=0&&choice<q.options.length){answers[qid]=choice;if(active.checked?.[qid])checked[qid]=true}}
   ws.session={qids:[...active.qids],mode:['treino','simulado','revisão'].includes(active.mode)?active.mode:'treino',index:int(active.index,0,active.qids.length-1),answers,checked,started:Number.isFinite(active.started)&&active.started>0?Math.min(active.started,Date.now()):Date.now(),complete:!!active.complete,finished:Number.isFinite(active.finished)?active.finished:null};
  }
  if(obj(w.timer)&&T[w.timer.topic]&&Number.isFinite(w.timer.started)&&w.timer.started>0&&w.timer.started<=Date.now())ws.timer={topic:w.timer.topic,started:w.timer.started,blockId:str(w.timer.blockId,120),kind:str(w.timer.kind,20)};
  if(ws.route==='question'&&!ws.session)ws.route='practice';
  if(ws.route==='lesson'&&!ws.lessonId)ws.route='lessons';
 }
 s.settings.onboarded=!!input.settings?.onboarded;s.settings.profileReady=!!input.settings?.profileReady||s.settings.onboarded;s.baseline=sanitizeAssessment(input.baseline);s.created=validDay(input.created)?input.created:today();return s;
}
export const weeklyMinutes=routine=>GROUPS.reduce((sum,g)=>sum+(g.id==='weekdays'?5:1)*PERIODS.reduce((a,p)=>a+int(routine?.[g.id]?.[p.id],0,480),0),0);
export function topicStats(s,topic){const a=s.attempts.filter(x=>x.topic===topic).slice(-12),c=a.filter(x=>x.correct).length;return{attempts:a.length,correct:c,accuracy:a.length?Math.round(100*c/a.length):null,unique:new Set(a.map(x=>x.qid)).size,uniqueAccuracy:a.length?Math.round(100*[...new Map(a.map(x=>[x.qid,x.correct])).values()].filter(Boolean).length/new Set(a.map(x=>x.qid)).size):null}}
export function subjectStats(s,subject,month=null){const a=s.attempts.filter(x=>x.subject===subject&&(!month||x.date.startsWith(month))),c=a.filter(x=>x.correct).length,minutes=s.sessions.filter(x=>T[x.topic]?.subject===subject&&(!month||x.date.startsWith(month))).reduce((v,x)=>v+x.minutes,0),topics=TOPICS.filter(t=>t.subject===subject);return {total:a.length,correct:c,accuracy:a.length?Math.round(100*c/a.length):null,minutes,studied:topics.filter(t=>s.lessons[t.id]).length,topics:topics.length}}
export function readiness(s,t){let a=topicStats(s,t.id),self=CONFIDENCE.find(c=>c.id===s.diagnostic[t.id])?.score??0;if(t.subject==='red')return s.lessons[t.id]?'praticando':'pendente';if(a.unique>=Math.min(3,QUESTIONS.filter(q=>q.topic===t.id).length)&&a.unique>0&&a.uniqueAccuracy>=80&&s.lessons[t.id])return 'consolidado';return s.lessons[t.id]||a.attempts||self>0?'em estudo':'pendente'}
export function dueReviews(s,date=today()){return TOPICS.filter(t=>s.reviews[t.id]?.due<=date).sort((a,b)=>s.reviews[a.id].due.localeCompare(s.reviews[b.id].due))}
export function incompleteErrors(s,date=today()){return Object.entries(s.errors).filter(([id,e])=>getQuestion(id)&&!e.resolved).map(([id,e])=>({question:getQuestion(id),...e,overdue:e.due<=date})).sort((a,b)=>a.due.localeCompare(b.due))}
// Os fundamentos simples recebem apenas uma aula; as dificuldades recebem prática direcionada.
const EASY_TOPICS=new Set(['mat-z01','mat-z02','mat-z03','fis-z01','por-z01','por-z02','eng-z01','eng-z02','red-z01']);
export const easyTopic=id=>EASY_TOPICS.has(id);
const mastered=(s,t)=>s.diagnostic[t.id]==='secure'||(s.lessons[t.id]&&(t.subject==='red'||(topicStats(s,t.id).unique>=Math.min(3,QUESTIONS.filter(q=>q.topic===t.id).length)&&topicStats(s,t.id).uniqueAccuracy>=80)));
const weak=(s,t)=>{const st=topicStats(s,t.id);return st.unique>=2&&st.uniqueAccuracy<80};
export const PLAN_VERSION=3;
export function buildPlan(s,start=today(),recover=false){
 if(!validDay(start))throw Error('Data de plano inválida.');
 const blocks=[],projected=new Set(TOPICS.filter(t=>s.lessons[t.id]||mastered(s,t)).map(t=>t.id)),plannedTheory=new Map(),plannedPractice=new Set(),topicDates=new Set();
 const activeId=s.workspace?.selectedBlockId;
 const retained=recover?(s.plan?.blocks||[]).filter(b=>b.kind!=='revisão'&&b.date>=start&&b.date<=addDays(start,6)&&(completed(s,b)||(b.id===activeId&&b.date===start))):[];
 for(const b of retained){topicDates.add(b.date+'|'+b.topic);if(b.kind==='teoria'){projected.add(b.topic);plannedTheory.set(b.topic,b.date)}}
 for(let d=0;d<7;d++){
  const date=addDays(start,d),dayMinutes=PERIODS.reduce((n,p)=>n+int(s.routine[periodGroup(date)]?.[p.id],0,480),0);
  const maxBlocks=Math.max(1,Math.min(5,Math.ceil(dayMinutes/40)));
  for(const p of PERIODS){
   let remaining=Math.max(0,int(s.routine[periodGroup(date)]?.[p.id],0,480)-retained.filter(b=>b.date===date&&b.period===p.id).reduce((n,b)=>n+b.minutes,0)),slot=0;
   const targetSlots=Math.max(Math.ceil(remaining/90),Math.min(maxBlocks,Math.max(1,Math.round(remaining/Math.max(1,dayMinutes)*maxBlocks))));
   while(remaining>0){
    const candidates=[];
    for(const sub of SUBJECTS){
     const list=TOPICS.filter(t=>t.subject===sub.id);
     const fresh=list.find(t=>!projected.has(t.id)&&t.prereq.every(id=>projected.has(id))&&!topicDates.has(date+'|'+t.id));
     const needs=list.find(t=>projected.has(t.id)&&!mastered(s,t)&&!plannedPractice.has(t.id)&&!topicDates.has(date+'|'+t.id)&&((weak(s,t))||(!easyTopic(t.id)&&((plannedTheory.has(t.id)&&plannedTheory.get(t.id)<date)||s.lessons[t.id]))));
     const repeatsToday=blocks.filter(b=>b.date===date&&b.kind!=='teoria').length;
     const t=(needs&&(weak(s,needs)||repeatsToday<2)?needs:fresh)||needs;
     if(!t)continue;
     const dayCount=[...blocks,...retained].filter(b=>b.date===date&&T[b.topic].subject===sub.id).length;
     const totalCount=blocks.filter(b=>T[b.topic].subject===sub.id).length;
     const st=subjectStats(s,sub.id),score=(sub.id==='mat'||sub.id==='fis'?9:0)+(st.accuracy==null?0:(100-st.accuracy)*.08)-dayCount*75-totalCount*3+(needs&&weak(s,t)?10:0);
     candidates.push({t,kind:t===needs?(sub.id==='red'?'redação':'prática'):'teoria',score});
    }
    if(!candidates.length)break;
    candidates.sort((a,b)=>b.score-a.score||a.t.order-b.t.order);
    const {t,kind}=candidates[0],minutes=Math.min(90,Math.max(1,Math.ceil(remaining/Math.max(1,targetSlots-slot))));
    let blockId=date+'-'+p.id+'-'+slot+'-'+t.id;while(retained.some(b=>b.id===blockId))blockId+='-recovery';
    blocks.push({id:blockId,date,period:p.id,topic:t.id,kind,minutes});
    topicDates.add(date+'|'+t.id);
    if(kind==='teoria'){projected.add(t.id);plannedTheory.set(t.id,date)}else plannedPractice.add(t.id);
    remaining-=minutes;slot++;
   }
  }
 }
 return {start,generatedOn:start,version:PLAN_VERSION,blocks:[...retained,...blocks].sort((a,b)=>a.date.localeCompare(b.date)||PERIODS.findIndex(p=>p.id===a.period)-PERIODS.findIndex(p=>p.id===b.period))};
}
export function refreshAdaptivePlan(s,date=today()){
 if(!s.plan||(s.plan.generatedOn===date&&s.plan.version===PLAN_VERSION))return false;
 const old=s.plan,next=buildPlan(s,date,true),end=addDays(old.start,6);
 if(old.start<=date&&date<=end){next.start=old.start;next.blocks=[...old.blocks.filter(b=>b.date<date),...next.blocks.filter(b=>b.date<=end)];}
 s.plan=next;return true;
}
export const completed=(s,b)=>s.sessions.some(x=>x.blockId===b.id);
export const DAILY_REVIEW_LIMIT=1;
const reviewPeriod=(s,date)=>[...PERIODS].reverse().find(p=>s.routine[periodGroup(date)]?.[p.id]>0)?.id||'morning';
export function reviewAgenda(s,from=today()){
 const finished=s.sessions.filter(x=>x.kind==='revisão'&&x.blockId.startsWith('review-daily-'));
 const used=new Map();for(const x of finished)used.set(x.date,(used.get(x.date)||0)+1);
 const tasks=TOPICS.filter(t=>s.reviews[t.id]).sort((a,b)=>s.reviews[a.id].due.localeCompare(s.reviews[b.id].due)||a.id.localeCompare(b.id));
 return tasks.map(t=>{const due=s.reviews[t.id].due;let date=due<from?from:due;
  while((used.get(date)||0)>=DAILY_REVIEW_LIMIT)date=addDays(date,1);
  used.set(date,(used.get(date)||0)+1);
  return {id:'review-daily-'+due+'-'+t.id,date,topic:t.id,kind:'revisão',period:reviewPeriod(s,date),minutes:10,scheduledReview:true};
 });
}
export function dailyPlan(s,date=today(),from=today()){
 const base=(s.plan?.blocks||[]).filter(b=>b.date===date&&(b.kind!=='revisão'||(date<from&&completed(s,b))));
 const done=s.sessions.filter(x=>x.date===date&&x.kind==='revisão'&&x.blockId.startsWith('review-daily-')).map(x=>({id:x.blockId,date,topic:x.topic,kind:'revisão',period:reviewPeriod(s,date),minutes:x.minutes,scheduledReview:true}));
 const pending=reviewAgenda(s,from).filter(b=>b.date===date);
 return [...base,...done,...pending];
}
export function planWithReviews(s,from=today()){
 if(!s.plan)return null;
 return {...s.plan,blocks:Array.from({length:7},(_,i)=>dailyPlan(s,addDays(s.plan.start,i),from)).flat()};
}
export function findPlanBlock(s,id,from=today()){
 return reviewAgenda(s,from).find(b=>b.id===id)||dailyPlan(s,from,from).find(b=>b.id===id)||s.plan?.blocks.find(b=>b.id===id);
}
export function reviewQuestions(s,topic,count=5){
 const wrong=incompleteErrors(s).filter(e=>e.question.topic===topic).map(e=>e.question);
 const seen=new Set(wrong.map(q=>q.id));
 return [...wrong,...QUESTIONS.filter(q=>q.topic===topic&&!seen.has(q.id))].slice(0,count);
}
export function finishPlannedReview(s,b,remembered,minutes,date=today()){
 if(!b?.scheduledReview||completed(s,b)||!T[b.topic])return false;
 if(!completeSession(s,{topic:b.topic,minutes,kind:'revisão',blockId:b.id,date}))return false;
 if(remembered&&easyTopic(b.topic))delete s.reviews[b.topic];else reviewTopic(s,b.topic,remembered,date);return true;
}
export function completeSession(s,{topic,minutes,kind='teoria',blockId='',date=today()}){
 if(!T[topic])throw Error('Assunto inválido.');
 if(blockId&&s.sessions.some(x=>x.blockId===blockId))return false;
 s.sessions.push({id:uid(),blockId,topic,date,kind,minutes:int(minutes,1,480)});
 if(kind==='teoria')markLesson(s,topic,date);return true;
}
export function markLesson(s,topic,date=today()){if(!T[topic])throw Error('Assunto inválido.');s.lessons[topic]={date};if(!s.reviews[topic]&&!(easyTopic(topic)&&s.sessions.some(x=>x.topic===topic&&x.kind==='revisão'&&x.blockId.startsWith('review-daily-'))))s.reviews[topic]={index:0,due:addDays(date,INTERVALS[0])}}
export function reviewTopic(s,topic,remembered,date=today()){if(!T[topic])throw Error('Assunto inválido.');const index=remembered?Math.min((s.reviews[topic]?.index??0)+1,INTERVALS.length-1):0;s.reviews[topic]={index,due:addDays(date,INTERVALS[index])};return s.reviews[topic]}
export function recordAnswer(s,qid,choice,mode='treino',date=today()){
 const q=getQuestion(qid);if(!q||!Number.isInteger(choice)||choice<0||choice>=q.options.length)throw Error('Resposta inválida.');
 const correct=choice===q.answer;s.attempts.push({qid,topic:q.topic,subject:q.subject,choice,correct,date,mode});
 if(mode!=='revisão'){const next=addDays(date,1),r=s.reviews[q.topic];if((!r&&(!correct||!easyTopic(q.topic)||!s.sessions.some(x=>x.topic===q.topic&&x.kind==='revisão'&&x.blockId.startsWith('review-daily-'))))||(r&&!correct&&r.due>next))s.reviews[q.topic]={index:0,due:next};}
 const e=s.errors[qid];if(!correct)s.errors[qid]={date,due:addDays(date,1),count:(e?.count||0)+1,resolved:false,note:e?.note||''};else if(e&&mode==='revisão')s.errors[qid]={...e,resolved:true};
 return correct;
}
export function saveMock(s,answers,minutes,date=today()){
 const scores=Object.fromEntries(SUBJECTS.filter(x=>x.objective).map(x=>[x.id,{right:0,total:0}]));
 for(const a of answers){const q=getQuestion(a.qid);if(!q)continue;scores[q.subject].total++;if(a.choice===q.answer)scores[q.subject].right++;if(Number.isInteger(a.choice))recordAnswer(s,a.qid,a.choice,'simulado',date)}
 const x={id:uid(),date,scores,minutes:int(minutes,0,600)};s.mocks.push(x);return x;
}
export function streak(s,until=today()){const dates=new Set(s.sessions.map(x=>x.date));let date=until;if(!dates.has(date))date=addDays(date,-1);let n=0;while(dates.has(date)){n++;date=addDays(date,-1)}return n}
export function monthlyReport(s,month=today().slice(0,7)){
 const subjects=SUBJECTS.map(sub=>({...sub,...subjectStats(s,sub.id,month)})),total=subjects.reduce((n,x)=>n+x.total,0),correct=subjects.reduce((n,x)=>n+x.correct,0),active=new Set([...s.sessions,...s.attempts].filter(x=>x.date.startsWith(month)).map(x=>x.date)).size;
 return {month,subjects,total,correct,accuracy:total?Math.round(100*correct/total):null,minutes:subjects.reduce((n,x)=>n+x.minutes,0),active,weakest:subjects.filter(x=>x.objective&&x.total>0).sort((a,b)=>a.accuracy-b.accuracy)[0],writings:s.writings.filter(x=>x.date.startsWith(month)).length,mocks:s.mocks.filter(x=>x.date.startsWith(month)).length,officials:s.officials.filter(x=>x.date.startsWith(month)).length};
}
const TUTOR_BASE='Você é meu professor particular de preparação para a EFOMM (Escola de Formação de Oficiais da Marinha Mercante). Estou começando do zero absoluto: não presuma que eu saiba tabuada, frações, gramática, inglês ou fórmulas. Ensine em português brasileiro, com linguagem simples, respeitosa, como para um aluno que está aprendendo pela primeira vez.';
const TUTOR_RULES='Defina os termos, explique por que cada passo é necessário e use exemplos cotidianos. Em Matemática e Física, escreva cada operação, substituição, unidade e cálculo intermediário; explique de onde vem a fórmula e como conferir o resultado. Em Português, mostre a regra com exemplos; em Inglês, traduza as palavras essenciais e explique a gramática. Não invente enunciados, respostas, dados do edital ou critérios oficiais. Se faltarem informações ou imagens, peça a página completa antes de concluir.';
const tutorDoubt=x=>typeof x==='string'?x.trim().slice(0,3000):'';
const modeInstruction=mode=>mode==='hint'?'Dê apenas uma pista inicial e uma pergunta orientadora. Não revele a alternativa correta, o resultado final nem uma resolução completa; aguarde minha tentativa.':'Ensine primeiro o conceito e os pré-requisitos necessários. Depois resolva a questão exata, linha por linha, justificando cada passo, e confira o resultado e as alternativas. Mostre o erro mais comum, dê uma dica de memória e proponha uma questão semelhante MAIS FÁCIL, uma de cada vez. Aguarde minha resposta antes de revelar o gabarito desse novo exercício.';
export function aiPrompt(s,topic,question=null,extra='',mode='teach',attempt){
 const t=T[topic],sub=SUBJECTS.find(x=>x.id===t?.subject);
 const info=[TUTOR_BASE,'Matéria: '+(sub?.name||'geral')+'. Assunto: '+(t?.title||'dúvida geral de estudos')+'.',TUTOR_RULES];
 if(question){
  info.push('Questão autoral selecionada: '+question.stem+'\nAlternativas:\n'+question.options.map((x,i)=>String.fromCharCode(65+i)+') '+x).join('\n'));
  if(Number.isInteger(attempt)&&attempt>=0&&attempt<question.options.length)info.push('Minha tentativa: '+String.fromCharCode(65+attempt)+') '+question.options[attempt]);
  if(mode!=='hint'&&Number.isInteger(attempt))info.push('Gabarito cadastrado: '+String.fromCharCode(65+question.answer)+'. Confira independentemente; se houver inconsistência, aponte-a.');
 }else info.push('Quero uma miniaula organizada em: pré-requisitos, teoria simples, exemplo guiado, prática comigo e resumo curto.');
 if(tutorDoubt(extra))info.push('Minha dúvida: '+tutorDoubt(extra));
 info.push(question?modeInstruction(mode):'Comece com a explicação mais elementar; dê um exemplo resolvido e peça que eu faça um exercício semelhante. Aguarde minha tentativa, corrija com calma e só depois avance. Se eu pedir uma explicação de uma questão que não colei, solicite o enunciado.');
 return info.join('\n\n');
}
export function examTutorPrompt(s,q,exam,excerpt='',extra='',mode='teach',record=null){
 if(!q||!exam)throw Error('Selecione uma questão da prova.');
 const t=T[q.topic],sub=SUBJECTS.find(x=>x.id===q.subject);
 const info=[TUTOR_BASE,TUTOR_RULES,'Questão de prova real: EFOMM '+q.year+', caderno '+exam.color+', '+sub.name+', questão '+q.number+', página aproximada '+q.page+'. Assunto provável: '+t.title+'.'];
 if(excerpt)info.push('Trecho extraído do PDF (pode conter erros de OCR, símbolos errados ou estar incompleto; NÃO adivinhe dados):\n'+excerpt);
 info.push('Se precisar de alternativas, texto-base, figuras ou símbolos exatos, peça que eu anexe uma captura da página ou o PDF original. Não crie uma versão própria da questão.');
 if(record&&record.choice!=='?')info.push('Minha tentativa: alternativa '+record.choice+'.');
 if(record&&mode!=='hint')info.push(q.answer==='X'?'A questão consta como anulada no gabarito fornecido. Explique o conteúdo, sem fingir que há alternativa oficial correta.':'Gabarito fornecido ('+exam.source+'): '+q.answer+'. Confira o raciocínio antes de aceitar a letra.');
 if(tutorDoubt(extra))info.push('Minha dúvida: '+tutorDoubt(extra));
 info.push(modeInstruction(mode));return info.join('\n\n');
}

// XP is derived from saved learning evidence; no reset, no manually settable XP balance.
// Time contributes up to 72 XP/day, avoiding an incentive for excessive study hours.
export function experience(s){
 const minutesByDay=new Map(),firstCorrect=new Set(),correctByDay=new Set(),studyDays=new Set(),reviewed=new Set(),wrongSeen=new Set();
 for(const x of s.sessions){minutesByDay.set(x.date,(minutesByDay.get(x.date)||0)+x.minutes);studyDays.add(x.date)}
 for(const a of s.attempts){studyDays.add(a.date);if(a.correct){firstCorrect.add(a.qid);correctByDay.add(a.date+'|'+a.qid);if(a.mode==='revisão'&&wrongSeen.has(a.qid))reviewed.add(a.qid)}else wrongSeen.add(a.qid)}
 const time=[...minutesByDay.values()].reduce((v,m)=>v+Math.floor(Math.min(m,360)/5),0);
 const theory=Object.keys(s.lessons).length*20;
 const practice=firstCorrect.size*5+correctByDay.size;
 const correction=reviewed.size*4;
 const consistency=studyDays.size*10;
 const simulatedDays=new Set(s.mocks.map(m=>m.date));
 const completeOfficialYears=new Set(s.officials.filter(o=>SUBJECTS.filter(x=>x.objective).every(sub=>Number.isInteger(o.scores?.[sub.id]))).map(o=>o.year));
 const examXP=simulatedDays.size*15+completeOfficialYears.size*30;
 const xp=time+theory+practice+correction+consistency+examXP;
 // Required cumulative points for level L = 100*(L-1) + 5*(L-1)*(L-2).
 const threshold=l=>100*(l-1)+5*(l-1)*(l-2);
 let lo=1,hi=2;while(threshold(hi)<=xp)hi*=2;
 while(lo+1<hi){const m=Math.floor((lo+hi)/2);if(threshold(m)<=xp)lo=m;else hi=m}
 const begin=threshold(lo),end=threshold(lo+1);
 const milestones=[{at:1,name:'Aprendiz'},{at:5,name:'Explorador'},{at:10,name:'Navegador'},{at:20,name:'Estrategista'},{at:40,name:'Veterano'},{at:80,name:'Farol'}];
 const rank=milestones.filter(m=>m.at<=lo).at(-1).name;
 return {xp,level:lo,rank,current:xp-begin,next:end-begin,remaining:end-xp,time,theory,practice,correction,consistency,examXP,studyDays:studyDays.size,firstCorrect:firstCorrect.size};
}
export function dailyMissions(s,date=today()){
 const sessions=s.sessions.filter(x=>x.date===date),attempts=s.attempts.filter(x=>x.date===date);
 return [
  {label:'Registre um bloco de estudo',value:sessions.length,target:1,action:'dashboard'},
  {label:'Responda 5 questões distintas',value:new Set(attempts.map(a=>a.qid)).size,target:5,action:'practice'},
  {label:'Corrija um erro com nova tentativa',value:new Set(attempts.filter(a=>a.mode==='revisão'&&a.correct).map(a=>a.qid)).size,target:1,action:'errors'}
 ];
}
export function roadmap(s){
 return ['zero','base','intermediário','avançado'].map(level=>{
  const topics=TOPICS.filter(t=>t.level===level),objective=topics.filter(t=>t.subject!=='red');
  return {level,total:topics.length,studied:topics.filter(t=>s.lessons[t.id]).length,objective:objective.length,consolidated:objective.filter(t=>readiness(s,t)==='consolidado').length};
 })
}

export function rateFlashcard(s,topic,remembered,date=today()){
 if(!T[topic])throw Error('Cartão inválido.');
 if(!s.flashcards)s.flashcards={};
 const old=s.flashcards[topic],index=remembered?Math.min(old?old.index+1:0,INTERVALS.length-1):0;
 s.flashcards[topic]={index,due:addDays(date,INTERVALS[index])};return s.flashcards[topic];
}

