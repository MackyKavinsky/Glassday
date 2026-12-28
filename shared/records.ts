import type {Task} from "../app/timeline";
export type Timer={id:string,seconds:number,until:number};
export type Session={task:string,start:number,end:number};
export type History={since:number,completed:{task:string,at:number}[],sessions:Session[],open:Session|null};
export type Plan={tasks:Task[],end:number,timer:Timer|null,history?:History};

export function record(previous:Plan|null,next:Plan,now:number):Plan {
  const h:History=previous?.history?structuredClone(previous.history):{since:now,completed:[],sessions:[],open:null};
  const prior=new Map(previous?.tasks.map(t=>[t.id,t]));
  for(const task of next.tasks){
    if(task.done&&!prior.get(task.id)?.done)h.completed.push({task:task.id,at:now});
  }
  const timer=next.timer;
  if(h.open && (timer?.id!==h.open.task || timer.until!==h.open.end || now>=h.open.end)){
    const end=Math.min(now,h.open.end);
    if(end>h.open.start)h.sessions.push({...h.open,end});
    h.open=null;
  }
  if(!h.open && timer && timer.until>now)h.open={task:timer.id,start:now,end:timer.until};
  return {...next,history:h};
}

export function validPlan(p:any):p is Plan{
  if(!p||![17,18].includes(p.end)||!Array.isArray(p.tasks))return false;
  const ids=new Set<string>();
  for(const t of p.tasks){
    if(!t||typeof t.id!=="string"||!t.id||ids.has(t.id)||typeof t.title!=="string"||!t.title.trim()||typeof t.done!=="boolean"||
      typeof t.date!=="string"||(t.date!==""&&!/^\d{4}-\d{2}-\d{2}$/.test(t.date))||
      !Number.isInteger(t.start)||!Number.isInteger(t.duration)||t.duration<1||t.duration>600||
      (t.date&&(t.start<480||t.start+t.duration>p.end*60))||(t.category!=null&&typeof t.category!=="string"))return false;
    ids.add(t.id);
  }
  return p.timer===null||!!(p.timer&&ids.has(p.timer.id)&&Number.isFinite(p.timer.until)&&Number.isFinite(p.timer.seconds));
}
export function validHistory(h:any):boolean{
  const span=(s:any)=>s&&typeof s.task==="string"&&Number.isFinite(s.start)&&Number.isFinite(s.end)&&s.end>=s.start;
  return !!h&&Number.isFinite(h.since)&&Array.isArray(h.completed)&&h.completed.every((c:any)=>c&&typeof c.task==="string"&&Number.isFinite(c.at))&&Array.isArray(h.sessions)&&h.sessions.every(span)&&(h.open===null||span(h.open));
}
