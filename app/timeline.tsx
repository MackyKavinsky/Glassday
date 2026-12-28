import type { CSSProperties } from "react";
import { Check, Plus, Play } from "lucide-react";

export type Task = {
  id: string; title: string; date: string; start: number; duration: number;
  done: boolean; category?: string;
};

export function arrange(tasks: Task[]) {
  const placed: { task: Task; lane: number; columns: number }[] = [];
  let groupStart = 0;
  let end = 0;
  let lanes: number[] = [];
  function finishGroup() {
    for (let i = groupStart; i < placed.length; i++) placed[i].columns = lanes.length;
  }
  for (const task of [...tasks].sort((a, b) => a.start - b.start || b.duration - a.duration)) {
    if (task.start >= end) {
      finishGroup();
      groupStart = placed.length;
      lanes = [];
    }
    let lane = lanes.findIndex(freeAt => freeAt <= task.start);
    if (lane < 0) lane = lanes.length;
    lanes[lane] = task.start + task.duration;
    end = Math.max(end, lanes[lane]);
    placed.push({ task, lane, columns: 1 });
  }
  finishGroup();
  return placed;
}

type Props = {
  tasks: Task[]; hours: number[]; ready: boolean;
  clock: (minutes: number) => string; add: (start: number) => void;
  edit: (task: Task) => void; toggle: (task: Task) => void; focus: (task: Task) => void;
};
export default function Timeline({tasks, hours, ready, clock, add, edit, toggle, focus}: Props) {
  const slots = arrange(tasks);
  const count = hours.length * 60;
  const short = tasks.filter(t => t.duration < 18);
  return <>
    <div className="daygrid" style={{"--hours": hours.length} as CSSProperties}>
      {hours.map(h => <div className="gridhour" key={h}>
        <button className="timekey" title={'Add task at '+clock(h*60)} disabled={!ready} onClick={()=>add(h*60)}>{h%12||12}<small>{h<12?"AM":"PM"}</small></button>
        <button className="freehour" aria-label={'Add task at '+clock(h*60)} disabled={!ready} onClick={()=>add(h*60)}><Plus size={14}/> Add task</button>
      </div>)}
      <div className="blocks">
        {slots.map(({task:t,lane,columns}) => {
          const range = clock(t.start)+' – '+clock(t.start+t.duration);
          const label = [t.title,range,t.category].filter(Boolean).join(' · ');
          return <div key={t.id} title={label} className={'event '+(t.done?'finished ':'')+(t.duration<36?'compact':'')}
            style={{top:100*(t.start-480)/count+'%',height:100*t.duration/count+'%',left:100*lane/columns+'%',width:'calc('+100/columns+'% - 3px)'}}>
            <button className="eventedit" onClick={()=>edit(t)} aria-label={'Edit '+label}>
              <strong>{t.title}</strong><small>{range}</small>{t.category&&<span className="category">{t.category}</span>}
            </button>
            {t.duration>=36&&<div className="eventtools"><button aria-label={(t.done?'Reopen ':'Complete ')+t.title} onClick={()=>toggle(t)}><Check size={15}/></button>{!t.done&&<button aria-label={'Focus on '+t.title} onClick={()=>focus(t)}><Play size={14}/></button>}</div>}
          </div>;
        })}
      </div>
    </div>
    <div className="endline">{(hours[hours.length-1]+1)%12||12} PM</div>
    {short.length>0&&<details><summary>Short tasks ({short.length})</summary>{short.map(t=><button key={t.id} className="laterlink" onClick={()=>edit(t)}>{clock(t.start)} · {t.title}</button>)}</details>}
  </>;
}
