import type { CSSProperties } from "react";
import { Check, Plus, Play } from "lucide-react";
import Category, { tint, type Colors } from "./categories";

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

// Hours with something planned get full height. Empty hours shrink so the day reads at a glance.
const FULL = 100, EMPTY = 46;
export function scale(tasks: Task[], hours: number[]) {
  const heights = hours.map(h => tasks.some(t => t.start < (h+1)*60 && t.start+t.duration > h*60) ? FULL : EMPTY);
  const at = (minute: number) => heights.reduce((y, height, i) => y + height*Math.min(1, Math.max(0, minute/60-hours[i])), 0);
  return { heights, at };
}

type Props = {
  colors: Colors; now: number|null; activeId?: string;
  tasks: Task[]; hours: number[]; ready: boolean;
  clock: (minutes: number) => string; add: (start: number) => void;
  edit: (task: Task) => void; toggle: (task: Task) => void; focus: (task: Task) => void;
};
export default function Timeline({tasks, colors, now, activeId, hours, ready, clock, add, edit, toggle, focus}: Props) {
  const slots = arrange(tasks);
  const { heights, at } = scale(tasks, hours);
  const showNow = now !== null && now >= hours[0]*60 && now < (hours[hours.length-1]+1)*60;
  const short = tasks.filter(t => t.duration < 18);
  return <>
    <div className="daygrid">
      {hours.map((h,i) => <div className="gridhour" key={h} style={{height:heights[i]}}>
        <button className="timekey" title={'Add task at '+clock(h*60)} disabled={!ready} onClick={()=>add(h*60)}>{h%12||12}<small>{h<12?"AM":"PM"}</small></button>
        <button className="freehour" aria-label={'Add task at '+clock(h*60)} disabled={!ready} onClick={()=>add(h*60)}><Plus size={14}/> Add task</button>
      </div>)}
      <div className="blocks">
        {slots.map(({task:t,lane,columns}) => {
          const range = clock(t.start)+' – '+clock(t.start+t.duration);
          const label = [t.title,range,t.category].filter(Boolean).join(' · ');
          return <div key={t.id} title={label} className={'event '+(t.done?'finished ':'')+(t.duration<36?'compact ':'')+(t.id===activeId?'focusing':'')}
            style={{...tint(colors,t.category),top:at(t.start),height:at(t.start+t.duration)-at(t.start),left:100*lane/columns+'%',width:'calc('+100/columns+'% - 3px)'} as CSSProperties}>
            <button className="eventedit" onClick={()=>edit(t)} aria-label={'Edit '+label}>
              <strong>{t.title}</strong><small>{range}</small><Category name={t.category} colors={colors}/>
            </button>
            {t.duration>=36&&<div className="eventtools"><button aria-label={(t.done?'Reopen ':'Complete ')+t.title} onClick={()=>toggle(t)}><Check size={15}/></button>{!t.done&&<button aria-label={'Focus on '+t.title} onClick={()=>focus(t)}><Play size={14}/></button>}</div>}
          </div>;
        })}
      </div>
      {showNow&&<div className="nowline" style={{top:at(now)}}><span>{clock(now).split(" ")[0]}</span></div>}
    </div>
    <div className="endline">{(hours[hours.length-1]+1)%12||12} PM</div>
    {short.length>0&&<details><summary>Short tasks ({short.length})</summary>{short.map(t=><button key={t.id} className="laterlink" onClick={()=>edit(t)}>{clock(t.start)} · {t.title}</button>)}</details>}
  </>;
}
