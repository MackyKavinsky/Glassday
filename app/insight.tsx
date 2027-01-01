import {useEffect,useRef,useState} from "react";
import {Check,Flame,Hourglass,ListChecks,Pause,Play,Plus,X} from "lucide-react";
import {weekStats} from "./dashboard";
import type {Task} from "./timeline";
import type {Plan} from "../shared/records";

const DAY=86400000,MYT=8*3600000;
const length=(min:number)=>{const m=Math.floor(min),h=Math.floor(m/60);return h?h+"h"+(m%60?" "+m%60+"m":""):m+"m"};
const label=(t:number,options:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kuala_Lumpur",...options}).format(t);

/** Everything the panel shows, derived from the plan. Days run midnight to midnight in Kuala Lumpur. */
export function insight(plan:Plan,today:string,now:number){
  const midnight=Date.parse(today+"T00:00:00+08:00");
  const week=weekStats(plan,midnight-6*DAY,now).daily.map(d=>({...d,tracked:!!plan.history&&d.day+DAY>plan.history.since}));
  const focus=week[6].focus;
  const tasks=plan.tasks.filter(t=>t.date===today).sort((a,b)=>a.start-b.start);
  const planned=tasks.reduce((sum,t)=>sum+t.duration,0);
  // The average covers days you actually focused in the previous week, so days off don't drag it down.
  const earlier=weekStats(plan,midnight-7*DAY,now).daily.filter(d=>d.focus>=1);
  const average=earlier.reduce((sum,d)=>sum+d.focus,0)/(earlier.length||1);
  const perDay=new Map<number,number>();
  let sessions=0;
  for(const s of [...(plan.history?.sessions||[]),...(plan.history?.open?[plan.history.open]:[])]){
    const end=Math.min(s.end,now);
    if(end>s.start&&end>midnight)sessions++;
    for(let t=s.start;t<end;){
      const index=Math.floor((t+MYT)/DAY),stop=Math.min(end,(index+1)*DAY-MYT);
      perDay.set(index,(perDay.get(index)||0)+stop-t);t=stop;
    }
  }
  const focused=(index:number)=>(perDay.get(index)||0)>=60000;
  // A streak stays alive until today ends, even before today's first session.
  let index=Math.floor((midnight+MYT)/DAY),streak=0;
  if(!focused(index))index--;
  while(focused(index)){streak++;index--}
  return {week,focus,tasks,planned,average,sessions,streak,progress:planned?Math.min(1,focus/planned):0};
}

function Chart({week}:{week:ReturnType<typeof insight>["week"]}){
  const [picked,pick]=useState(6);
  const max=Math.max(60,...week.map(d=>d.focus));
  const points=week.map((d,i)=>({x:(i+.5)*100/7,y:88-64*d.focus/max,tracked:d.tracked}));
  const line=points.filter(p=>p.tracked).map((p,i,all)=>{
    if(!i)return `M${p.x} ${p.y}`;
    const from=all[i-1],mid=(from.x+p.x)/2;
    return `C${mid} ${from.y} ${mid} ${p.y} ${p.x} ${p.y}`;
  }).join("");
  const point=points[picked],day=week[picked];
  return <div className="ins-chart" onPointerLeave={()=>pick(6)}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="insline" gradientUnits="userSpaceOnUse" x1="7" x2="93"><stop stopColor="#8571ea"/><stop offset=".55" stopColor="#c298a4"/><stop offset="1" stopColor="#efc145"/></linearGradient></defs>
      <path d={line} fill="none" stroke="url(#insline)" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
    </svg>
    <span className="ins-marker" style={{left:point.x+"%"}}/>
    {point.tracked&&<span className="ins-dot" style={{left:point.x+"%",top:point.y+"%"}}/>}
    <span className="ins-value" style={{left:point.x+"%",top:point.y+"%"}}>{day.tracked?length(day.focus):"No data"}</span>
    <div className="ins-days">{week.map((d,i)=><button type="button" key={d.day} aria-pressed={picked===i}
      aria-label={`${label(d.day,{weekday:"long",day:"numeric",month:"long"})}: ${d.tracked?length(d.focus)+" focused, "+d.completions+" completed":"no data"}`}
      onPointerEnter={()=>pick(i)} onFocus={()=>pick(i)} onClick={()=>pick(i)}>{i===6?"Today":label(d.day,{weekday:"short"})}</button>)}</div>
  </div>
}

type Props={
  plan:Plan; data:ReturnType<typeof insight>; now:number; remaining:number; running:boolean; enabled:boolean; error:string;
  toggle:(task:Task)=>void; focus:(task:Task)=>void; toggleTimer:()=>void; add:()=>void; dashboard:()=>void; close:()=>void;
};
export default function Insight({plan,data,now,remaining,running,enabled,error,toggle,focus,toggleTimer,add,dashboard,close}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=dialog.current;if(el&&!el.open)el.showModal()},[]);
  const leave=(then?:()=>void)=>{dialog.current?.close();then?.()};
  const {week,tasks,planned,average,sessions,streak,progress}=data;
  const done=tasks.filter(t=>t.done),timed=plan.tasks.find(t=>t.id===plan.timer?.id);
  // The task on the timer always comes first, even if it belongs to another day.
  const left=[...(timed&&!timed.done?[timed]:[]),...tasks.filter(t=>!t.done&&t.id!==timed?.id)];
  const ahead=average?Math.round(100*(data.focus/average-1)):0;
  const countdown=Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0");
  const row=(t:Task)=>{
    const onTimer=t.id===timed?.id&&!t.done;
    return <li key={t.id} className={(t.done?"ins-done ":"")+(onTimer?"ins-active":"")}>
      <button type="button" className="ins-check" disabled={!enabled} aria-label={(t.done?"Reopen ":"Complete ")+t.title} onClick={()=>toggle(t)}>{t.done&&<Check size={13}/>}</button>
      <div><strong>{t.title}</strong>{!t.done&&<small>{onTimer?(running?"Focusing · ":"Paused · ")+countdown+" left":length(t.duration)}</small>}</div>
      {!t.done&&<button type="button" className="ins-play" disabled={!enabled} aria-label={(onTimer&&running?"Pause ":"Focus on ")+t.title} onClick={()=>onTimer?toggleTimer():focus(t)}>{onTimer&&running?<Pause size={15}/>:<Play size={15}/>}</button>}
    </li>
  };
  return <dialog className="insight" ref={dialog} aria-labelledby="insight-title" onClose={close} onClick={e=>{if(e.target===e.currentTarget)leave()}}>
    <div className="ins-body">
      <div className="ins-head"><div><h2 id="insight-title">Your focus</h2><p>{label(now,{weekday:"long",day:"numeric",month:"long"})}</p></div>
        <button type="button" className="ins-close" aria-label="Close" onClick={()=>leave()}><X size={18}/></button></div>
      {error&&<p className="ins-error" role="alert">{error}</p>}
      <section className="ins-hero">
        <div className="ins-today"><small>Focused today</small>
          <p><b>{length(data.focus)}</b>{planned>0&&<span>of {length(planned)} planned</span>}</p>
          {planned>0&&<div className="ins-track" role="progressbar" aria-label="Focus against planned time" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress*100)}><i style={{width:progress*100+"%"}}/></div>}
          <small>{!average?"Start a timer to build your average.":ahead>0?ahead+"% above your "+length(average)+" average":"You average "+length(average)+" on days you focus"}</small>
        </div>
        <dl>
          <div><dt><ListChecks size={16}/>Tasks done</dt><dd>{done.length}<span> / {tasks.length}</span></dd></div>
          <div><dt><Flame size={16}/>Streak</dt><dd>{streak}<span> {streak===1?"day":"days"}</span></dd></div>
          <div><dt><Hourglass size={16}/>Sessions</dt><dd>{sessions}<span> today</span></dd></div>
        </dl>
      </section>
      <div className="ins-columns">
        <section><div className="ins-title"><h3>Last 7 days</h3><span>{length(week.reduce((sum,d)=>sum+d.focus,0))} total</span></div><Chart week={week}/></section>
        <section><div className="ins-title"><h3>Left today</h3><span>{left.length}</span></div>
          {left.length?<ul>{left.map(row)}</ul>:<div className="ins-empty"><p>{done.length?"Everything is done. Nice work.":"Nothing planned yet."}</p>{!done.length&&<button type="button" className="ins-button" disabled={!enabled} onClick={()=>leave(add)}><Plus size={15}/>Add task</button>}</div>}
          {done.length>0&&<details><summary>{done.length} completed</summary><ul>{done.map(row)}</ul></details>}
        </section>
      </div>
      <button type="button" className="ins-button" onClick={()=>leave(dashboard)}>Open weekly dashboard</button>
    </div>
  </dialog>
}
