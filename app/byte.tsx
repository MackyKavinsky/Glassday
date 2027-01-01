import type {Timer} from "../shared/records";

export type Mood="ready"|"grumpy"|"code"|"break"|"done";
const LABELS:Record<Mood,string>={ready:"ready to start",grumpy:"grumpy from waiting",code:"coding while you focus",break:"on a coffee break",done:"celebrating"};

const PATIENCE=120000,SULK=30000,PARTY=60000;
type State={timer:Timer|null,now:number,idleSince:number,cheerUntil:number,allDone:boolean};
/** Picks Byte's mood. Left without a timer, Byte sulks for 30 seconds after every two minutes, unless today is finished. */
export function byteMood({timer,now,idleSince,cheerUntil,allDone}:State):Mood{
  if(timer?.until&&timer.until>now)return "code";
  if(now<cheerUntil||(timer?.until&&now-timer.until<PARTY))return "done";
  if(timer&&!timer.until)return "break";
  return !allDone&&Math.max(0,now-idleSince)%(PATIENCE+SULK)>=PATIENCE?"grumpy":"ready";
}

export default function Byte({mood}:{mood:Mood}){
  return <svg className="byte" data-mood={mood} viewBox="0 0 160 166" role="img" aria-label={"Byte, "+LABELS[mood]}>
<defs><linearGradient id="byte-hoodie" x2=".3" y2="1"><stop stopColor="#8b66dd"/><stop offset="1" stopColor="#563a9f"/></linearGradient><clipPath id="byte-desk"><rect x="-40" y="-60" width="240" height="199"/></clipPath></defs>
<ellipse cx="80" cy="163" rx="66" ry="4" fill="#000" opacity=".3"/>
<g clipPath="url(#byte-desk)"><g className="figure">
 <g className="torso"><path d="M42 170C38 116 52 98 80 98C108 98 122 116 118 170Z" fill="url(#byte-hoodie)" stroke="#37226f" strokeWidth="2"/><path d="M71 102V117M89 102V114" stroke="#f3ecff" strokeWidth="2.5" strokeLinecap="round"/></g>
 <g className="only done armsUp"><path className="edge" d="M52 120Q26 112 19 86"/><path className="sleeve" d="M52 120Q26 112 19 86"/><path className="edge" d="M108 120Q134 112 141 86"/><path className="sleeve" d="M108 120Q134 112 141 86"/><circle cx="18" cy="79" r="7" fill="#f6cfae" stroke="#37226f" strokeWidth="1.5"/><circle cx="142" cy="79" r="7" fill="#f6cfae" stroke="#37226f" strokeWidth="1.5"/></g>
 <g className="head">
  <ellipse cx="80" cy="60" rx="45" ry="45" fill="url(#byte-hoodie)" stroke="#37226f" strokeWidth="2"/>
  <ellipse cx="80" cy="64" rx="37" ry="35" fill="#452d86"/>
  <ellipse cx="80" cy="68" rx="33" ry="29" fill="#f6cfae"/>
  <path d="M46 68C43 42 60 31 80 31C100 31 117 42 114 68C110 62 107 54 104 47C97 52 85 52 76 45C71 52 60 55 54 52C51 58 49 63 46 68Z" fill="#17151d"/><path d="M62 39Q72 34 84 36" fill="none" stroke="#57536a" strokeWidth="3" strokeLinecap="round"/>
  <g fill="#f58fa0" opacity=".55"><ellipse cx="55" cy="83" rx="6" ry="3.5"/><ellipse cx="105" cy="83" rx="6" ry="3.5"/></g>
  <g fill="#eaf6ff" opacity=".55"><circle cx="66" cy="70" r="12"/><circle cx="94" cy="70" r="12"/></g>
  <g className="only ready grumpy"><g className="blink" fill="#2a1838"><ellipse cx="66" cy="70" rx="5" ry="6.5"/><ellipse cx="94" cy="70" rx="5" ry="6.5"/><g fill="#fff"><circle cx="68" cy="67" r="2"/><circle cx="96" cy="67" r="2"/></g></g></g>
  <g className="only code"><g className="read" fill="#2a1838"><ellipse cx="66" cy="70" rx="4.5" ry="5.5"/><ellipse cx="94" cy="70" rx="4.5" ry="5.5"/><g fill="#fff"><circle cx="67.5" cy="68" r="1.7"/><circle cx="95.5" cy="68" r="1.7"/></g></g><path className="lit" d="M58 64h9M58 68h5M86 64h9M86 68h5" stroke="#4fd1c5" strokeWidth="2" strokeLinecap="round"/></g>
  <g className="only break"><path className="ink" d="M60 70Q66 75 72 70M88 70Q94 75 100 70"/><g className="fog" fill="#fff"><circle cx="66" cy="70" r="11"/><circle cx="94" cy="70" r="11"/></g></g>
  <path className="only done ink" d="M60 73Q66 64 72 73M88 73Q94 64 100 73"/>
  <g fill="none" stroke="#1e1433" strokeWidth="3.2" strokeLinecap="round"><circle cx="66" cy="70" r="12.5"/><circle cx="94" cy="70" r="12.5"/><path d="M78 68Q80 66 82 68M53.5 68L48 66M106.5 68L112 66"/></g>
  <path d="M59 66L63 61M87 66L91 61" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".85"/>
  <path className="only grumpy" d="M55 54L74 60M105 54L86 60" stroke="#17151d" strokeWidth="5" strokeLinecap="round"/>
  <path className="only grumpy ink" d="M73 91Q80 85 87 91"/><path className="only code ink" d="M76 89Q80 91 84 89"/><path className="only break ink" d="M74 88Q80 92 86 88"/>
  <g className="only ready done"><path d="M71 86H89Q88 95 80 95Q72 95 71 86Z" fill="#2a1838"/><path d="M75 92.500Q80 89 85 92.500Q83 95 80 95Q77 95 75 92.500Z" fill="#f58fa0"/></g>
  <path d="M35 62C30 -8 130 -8 125 62" fill="none" stroke="#1f7f78" strokeWidth="7"/><path d="M35 62C30 -8 130 -8 125 62" fill="none" stroke="#4fd1c5" strokeWidth="4"/>
  <g fill="#4fd1c5" stroke="#1f7f78" strokeWidth="2"><rect x="27" y="52" width="14" height="27" rx="7"/><rect x="119" y="52" width="14" height="27" rx="7"/></g>
 </g>
 <g className="only ready"><g className="wave"><path className="edge" d="M110 122Q136 118 143 98"/><path className="sleeve" d="M110 122Q136 118 143 98"/><circle cx="144" cy="91" r="7" fill="#f6cfae" stroke="#37226f" strokeWidth="1.5"/></g></g>
 <g className="only code"><g className="typeL"><path className="edge" d="M50 118Q38 130 50 140"/><path className="sleeve" d="M50 118Q38 130 50 140"/></g><g className="typeR"><path className="edge" d="M110 118Q122 130 110 140"/><path className="sleeve" d="M110 118Q122 130 110 140"/></g></g>
</g></g>
<rect x="4" y="138" width="152" height="8" rx="4" fill="#6b5a94"/><path d="M22 146V161M138 146V161" stroke="#4b3d6e" strokeWidth="6" strokeLinecap="round"/>
<g className="only code done"><rect x="48" y="103" width="64" height="36" rx="5" fill="#d9d3ec" stroke="#37226f" strokeWidth="2"/><rect x="42" y="136" width="76" height="5" rx="2.5" fill="#b5acd0"/></g>
<g className="only code"><rect x="64" y="119" width="32" height="5" rx="2.5" fill="#a79cc6"/><rect className="load" x="64" y="119" height="5" rx="2.5" fill="#7a58cb"/></g>
<path className="only done" d="M71 121L78 128L91 113" fill="none" stroke="#1f9c70" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
<g className="only ready grumpy break"><rect x="10" y="132" width="36" height="6" rx="2.5" fill="#d9d3ec" stroke="#37226f" strokeWidth="1.5"/></g>
<g className="only ready grumpy code done" fill="#efc145"><path d="M140 128h4q4 0 4 3.500t-4 3.500h-4" fill="none" stroke="#efc145" strokeWidth="2.5"/><path d="M126 124H141V134Q141 138 137 138H130Q126 138 126 134Z"/></g>
<g className="only ready"><path className="edge" d="M50 120Q42 132 58 134"/><path className="sleeve" d="M50 120Q42 132 58 134"/><circle cx="65" cy="134" r="7" fill="#f6cfae" stroke="#37226f" strokeWidth="1.5"/></g>
<g className="only grumpy"><path className="edge" d="M48 117Q60 133 94 127"/><path className="sleeve" d="M48 117Q60 133 94 127"/><path className="edge" d="M112 117Q100 134 66 129"/><path className="sleeve" d="M112 117Q100 134 66 129"/><circle cx="97" cy="127" r="7" fill="#f6cfae" stroke="#37226f" strokeWidth="1.5"/><circle cx="62" cy="128" r="7" fill="#f6cfae" stroke="#37226f" strokeWidth="1.5"/><g fill="#d8d2e6"><g className="huff l"><circle cx="20" cy="50" r="5"/><circle cx="13" cy="46" r="3.5"/></g><g className="huff r"><circle cx="140" cy="50" r="5"/><circle cx="147" cy="46" r="3.5"/></g></g></g>
<g className="only break"><g className="cup"><path className="edge" d="M50 120Q46 134 66 122"/><path className="sleeve" d="M50 120Q46 134 66 122"/><path className="edge" d="M110 120Q114 134 94 122"/><path className="sleeve" d="M110 120Q114 134 94 122"/><path d="M68 103H92V119Q92 125 86 125H74Q68 125 68 119Z" fill="#efc145" stroke="#8a6410" strokeWidth="1.5"/><circle cx="68" cy="117" r="7" fill="#f6cfae" stroke="#37226f" strokeWidth="1.5"/><circle cx="92" cy="117" r="7" fill="#f6cfae" stroke="#37226f" strokeWidth="1.5"/><path className="curl" d="M75 99q-4-4 0-8t0-8"/><path className="curl" d="M85 99q-4-4 0-8t0-8" style={{animationDelay:"-1.2s"}}/></g></g>
<g className="only code"><text className="glyph" x="10" y="104" fill="#c6baf2" style={{animationDelay:"0s"}}>{"{ }"}</text><text className="glyph" x="128" y="112" fill="#4fd1c5" style={{animationDelay:"-1.1s"}}>&lt;/&gt;</text><text className="glyph" x="22" y="122" fill="#efc145" style={{animationDelay:"-2.2s"}}>{";"}</text><text className="glyph" x="130" y="92" fill="#f58fa0" style={{animationDelay:"-3.3000000000000003s"}}>( )</text></g>
<g className="only done"><path className="spark" d="M6 44l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.500Z" fill="#efc145" style={{transformOrigin:"6px 52px",animationDelay:"0s"}}/><path className="spark" d="M154 38l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.500Z" fill="#9887ef" style={{transformOrigin:"154px 46px",animationDelay:"-0.4s"}}/><path className="spark" d="M22 10l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.500Z" fill="#4fd1c5" style={{transformOrigin:"22px 18px",animationDelay:"-0.8s"}}/><path className="spark" d="M138 4l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.500Z" fill="#f58fa0" style={{transformOrigin:"138px 12px",animationDelay:"-1.2000000000000002s"}}/></g></svg>;
}
