const DAY = 86400000;
export const STATUSES = ['not-started','in-progress','ready'];
export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const [y,m,d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y,m-1,d));
  return date.getUTCFullYear()===y && date.getUTCMonth()===m-1 && date.getUTCDate()===d ? date : null;
}
export function todayISO(now = new Date()) { return now.toISOString().slice(0,10); }
export function daysUntil(deadline, today=todayISO()) {
  const a=parseDate(deadline), b=parseDate(today);
  return a && b ? Math.round((a-b)/DAY) : null;
}
export function extractRequirements(raw='') {
  const seen=new Set();
  return String(raw).split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map((evidence,index)=>{
    const title=evidence.replace(/^(?:[-*•]|\d+[.)])\s*/, '').trim();
    const optional=/\b(optional|if applicable|if available|recommended)\b/i.test(title);
    const key=title.toLowerCase().replace(/\s+/g,' ');
    if(seen.has(key)||!key) return null;
    seen.add(key);
    const effort=/\b(recommendation|reference|attestation|certif|transcript|letter|verification)\b/i.test(title)?3:/\b(statement|essay|proposal|portfolio)\b/i.test(title)?2:1;
    return {id:'req-'+index,title,evidence,optional,effort,status:'not-started'};
  }).filter(Boolean);
}
export function evaluateEligibility(profile={}, opportunity={}, today=todayISO()) {
  const checks=[];
  const add=(key,label,status,reason,evidence)=>checks.push({key,label,status,reason,evidence});
  const due=daysUntil(opportunity.deadline,today);
  add('deadline','Deadline',due===null?'unknown':due<0?'not-met':'met',due===null?'No valid deadline recorded':due<0?'Deadline has passed':due===0?'Due today':due+' days remaining',opportunity.deadline||'Not stated');
  if(opportunity.minGpa!==''&&opportunity.minGpa!==null&&opportunity.minGpa!==undefined){
    const required=Number(opportunity.minGpa), validReq=Number.isFinite(required)&&required>=0&&required<=4;
    const gpa=profile.gpa!==''&&profile.gpa!==null&&profile.gpa!==undefined?Number(profile.gpa):NaN;
    const valid=Number.isFinite(gpa)&&gpa>=0&&gpa<=4;
    add('gpa','Minimum GPA',!validReq||!valid?'unknown':gpa>=required?'met':'not-met',!validReq?'Invalid threshold; verify the source':!valid?'Add a valid GPA on a 4.0 scale':gpa+' / 4.0 vs required '+required+'/4.0','Minimum GPA: '+opportunity.minGpa+'/4.0');
  }
  if(opportunity.stage&&opportunity.stage!=='any'){
    const valid=Boolean(profile.stage);
    add('stage','Study level',!valid?'unknown':profile.stage===opportunity.stage?'met':'not-met',!valid?'Select your study level':profile.stage+' vs '+opportunity.stage,'Study level: '+opportunity.stage);
  }
  if(opportunity.country&&opportunity.country.trim()&&opportunity.country.toLowerCase()!=='any'){
    const countries=opportunity.country.split(',').map(v=>v.trim().toLowerCase());
    const actual=String(profile.country||'').trim().toLowerCase();
    add('residence','Residence',!actual?'unknown':countries.includes(actual)?'met':'not-met',!actual?'Enter your country of residence':profile.country+' vs '+opportunity.country,'Residence: '+opportunity.country);
  }
  const verdict = checks.some(x=>x.status==='not-met')?'not-met':checks.some(x=>x.status==='unknown')?'unknown':'met';
  return {checks,verdict,disclaimer:'Only compares recorded requirements. Confirm the official source and any unrecorded criteria before applying.'};
}
export function readiness(opportunity={}) {
  const required=(opportunity.requirements||[]).filter(r=>!r.optional);
  const ready=required.filter(r=>r.status==='ready').length;
  return {required:required.length,ready,remaining:required.length-ready,percent:required.length?Math.round(ready*100/required.length):0,optional:(opportunity.requirements||[]).filter(r=>r.optional).length};
}
export function makePlan(opportunities=[],today=todayISO()) {
  const base=parseDate(today);
  if(!base) return {tasks:[],warnings:['Invalid start date']};
  const pending=opportunities.flatMap(o=>(o.requirements||[]).filter(r=>!r.optional&&r.status!=='ready').map(r=>({opportunity:o.title,opportunityId:o.id,requirement:r.title,requirementId:r.id,deadline:o.deadline,effort:r.effort||1})));
  const missing=pending.filter(t=>daysUntil(t.deadline,today)===null);
  const past=pending.filter(t=>(daysUntil(t.deadline,today)??0)<0);
  const scheduled=pending.filter(t=>daysUntil(t.deadline,today)!==null&&daysUntil(t.deadline,today)>=0).sort((a,b)=>daysUntil(a.deadline,today)-daysUntil(b.deadline,today)||b.effort-a.effort||a.requirement.localeCompare(b.requirement));
  let offset=0; const tasks=[];
  for(const task of scheduled){
    const remaining=daysUntil(task.deadline,today);
    const start=new Date(base.getTime()+offset*DAY).toISOString().slice(0,10);
    const finish=new Date(base.getTime()+(offset+task.effort-1)*DAY).toISOString().slice(0,10);
    tasks.push({...task,start,finish,overCapacity:offset+task.effort-1>remaining});
    offset+=task.effort;
  }
  return {tasks,warnings:[...missing.map(t=>t.opportunity+': deadline unknown for '+t.requirement),...past.map(t=>t.opportunity+': deadline passed for '+t.requirement),...tasks.filter(t=>t.overCapacity).map(t=>t.requirement+' may not finish before '+t.deadline)]};
}
function escapeICS(s){return String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
export function toCalendar(tasks=[],stamp=new Date()) {
  const dtstamp=stamp.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ScholarRaah//Readiness Plan//EN','CALSCALE:GREGORIAN'];
  for(const [i,t] of tasks.entries()){
    if(!parseDate(t.start)||!parseDate(t.finish)) continue;
    const until=new Date(parseDate(t.finish).getTime()+DAY).toISOString().slice(0,10);
    lines.push('BEGIN:VEVENT','UID:'+i+'-'+t.start+'@scholarraah.local','DTSTAMP:'+dtstamp,'DTSTART;VALUE=DATE:'+t.start.replaceAll('-',''),'DTEND;VALUE=DATE:'+until.replaceAll('-',''),'SUMMARY:'+escapeICS(t.requirement),'DESCRIPTION:'+escapeICS(t.opportunity+'; recorded deadline: '+t.deadline),'END:VEVENT');
  }
  return [...lines,'END:VCALENDAR',''].join('\r\n');
}
export function futureDate(n,now=new Date()){return new Date(now.getTime()+n*DAY).toISOString().slice(0,10);}
export function initDemo(now=new Date()){
  const make=(id,title,tag,days,minGpa,stage,country,raw)=>({id,title,tag,deadline:futureDate(days,now),minGpa,stage,country,source:'',demo:true,sourceNote:'Illustrative fictional opportunity — not an available scholarship.',requirements:extractRequirements(raw)});
  const opportunities=[
    make('demo-1','Future Skills Access Grant','Education',12,3,'undergraduate','Pakistan','Academic transcript\nProof of current enrollment\nOne-page motivation statement\nFaculty recommendation letter\nOptional: relevant project portfolio'),
    make('demo-2','Community Technology Bursary','Social good',20,2.5,'undergraduate','Pakistan','Enrollment certificate\nCommunity project proposal\nReference contact letter'),
    make('demo-3','Open Research Fellowship','Research',30,3.5,'graduate','any','Research proposal\nAcademic transcript\nStatement of research interests')
  ];
  opportunities[0].requirements[0].status='ready';opportunities[0].requirements[1].status='ready';
  opportunities[1].requirements[0].status='in-progress';
  return {profile:{stage:'undergraduate',gpa:'3.2',country:'Pakistan'},opportunities,selected:'demo-1',language:'en'};
}
