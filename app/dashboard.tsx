import {useState} from "react";
import {tint,type Colors} from "./categories";
import {validPlan,validHistory,type Plan} from "../shared/records";
const DAY=86400000;
const dateLabel=(t:number)=>new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"Asia/Kuala_Lumpur"});
const hours=(n:number)=>Number((n/60).toFixed(2))+" h";
export function weekStats(plan:Plan,start:number,now:number){
  const days=Array.from({length:7},(_,i)=>start+i*DAY);
  const keys=days.map(t=>new Date(t+8*3600000).toISOString().slice(0,10));
  const tasks=plan.tasks.filter(t=>keys.includes(t.date)),done=tasks.filter(t=>t.done).length;
  const categories=new Map<string,number>();
  for(const t of tasks){const cat=t.category?.trim()||"Uncategorized";categories.set(cat,(categories.get(cat)||0)+t.duration)}
  const history=plan.history;
  const sessions=[...(history?.sessions||[]),...(history?.open?[history.open]:[])];
  const daily=days.map(day=>({
    day,completions:new Set(history?.completed.filter(c=>c.at>=day&&c.at<day+DAY).map(c=>c.task)).size,
    focus:sessions.reduce((ms,s)=>ms+Math.max(0,Math.min(s.end,day+DAY,now)-Math.max(s.start,day)),0)/60000
  }));
  return {tasks:tasks.length,done,planned:tasks.reduce((a,t)=>a+t.duration,0),categories:[...categories].sort((a,b)=>b[1]-a[1]),daily};
}
export default function Dashboard({plan,colors,today,now,restore,enabled}:{plan:Plan,colors:Colors,today:string,now:number,restore:(p:Plan)=>Promise<boolean>,enabled:boolean}){
 const [offset,setOffset]=useState(0),[message,setMessage]=useState("");
 const midnight=Date.parse(today+"T00:00:00+08:00"),weekday=new Date(today+"T12:00:00Z").getUTCDay();
 const start=midnight-((weekday+6)%7)*DAY+offset*7*DAY;
 const stats=weekStats(plan,start,now),focus=stats.daily.reduce((a,d)=>a+d.focus,0);
 function backup(){
   const data=structuredClone(plan);
   if(data.history?.open){const s=data.history.open;const end=Math.min(s.end,now);if(end>s.start)data.history.sessions.push({...s,end});data.history.open=null}data.timer=null;
   const url=URL.createObjectURL(new Blob([JSON.stringify({format:"glassday-v1",plan:data})],{type:"application/json"}));
   const link=document.createElement("a");link.href=url;link.download="glassday-"+today+".json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="dash"><section className="dashhead"><h2>{dateLabel(start)} – {dateLabel(start+6*DAY)} {new Date(start+6*DAY).getUTCFullYear()}</h2><div><button onClick={()=>setOffset(offset-1)}>Previous</button><button onClick={()=>setOffset(0)}>This week</button><button onClick={()=>setOffset(offset+1)}>Next</button></div></section><div className="metrics">
 {[[hours(stats.planned),"Planned time"],[stats.tasks?Math.round(100*stats.done/stats.tasks)+"%":"—","Completion rate"],[stats.tasks?stats.done+" / "+stats.tasks:"0","Scheduled tasks complete"],[hours(focus),"Recorded focus time"]].map(([v,l])=><div key={l}><small>{l}</small><strong>{v}</strong></div>)}</div>
 <section className="summary"><h2>Planned time by category</h2>{stats.categories.length?stats.categories.map(([cat,min])=><div className="catrow" key={cat} style={tint(colors,cat)}><span>{cat}</span><div className="track"><i style={{width:100*min/stats.planned+"%"}}/></div><b>{hours(min)}</b></div>):<p className="muted">No tasks scheduled for this week.</p>}</section>
 <section className="summary"><h2>Daily activity</h2><p className="muted">{plan.history?"Tracking since "+dateLabel(plan.history.since)+" "+new Date(plan.history.since).getFullYear()+".":"Activity tracking begins with your next saved change."} Focus measures running timer time. Completions count distinct tasks marked done each day, including tasks from Later.</p><table><thead><tr><th>Day</th><th>Tasks completed</th><th>Focus time</th></tr></thead><tbody>{stats.daily.map(d=>{const tracked=plan.history&&d.day+DAY>plan.history.since&&d.day<=now;return <tr key={d.day}><td>{dateLabel(d.day)}</td><td>{tracked?d.completions:"—"}</td><td>{tracked?hours(d.focus):"—"}</td></tr>})}</tbody></table></section>
 <details className="summary"><summary>Back up or move your planner</summary><p className="muted">Export a private copy of your tasks and recorded activity. Import it into an empty planner when moving hosts. A running timer is captured up to the export time.</p><button disabled={!enabled} onClick={backup}>Export planner</button>{!plan.tasks.length&&!plan.history?.sessions.length&&!plan.history?.completed.length&&<label>Import backup<input type="file" disabled={!enabled} accept=".json" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{const b=JSON.parse(await f.text());if(!["glassday-v1","dayglass-v1"].includes(b.format)||!validPlan(b.plan)||(b.plan.history&&!validHistory(b.plan.history)))throw Error();setMessage(await restore(b.plan)?"Planner restored.":"Restore failed. Check the planner message above.")}catch{setMessage("Choose a valid GlassDay backup.")}}}/></label>}<p role="status">{message}</p></details></div>
}
