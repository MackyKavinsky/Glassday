export default function Glass({progress}:{progress:number}){
const p=Math.max(0,Math.min(1,progress));
return <svg className="glass" viewBox="0 0 220 210" aria-hidden="true"><defs>
<linearGradient id="rim"><stop stopColor="#514d76"/><stop offset=".25" stopColor="#b3aacf"/><stop offset=".52" stopColor="#73688d"/><stop offset=".82" stopColor="#3a3552"/><stop offset="1" stopColor="#a49bbd"/></linearGradient>
<linearGradient id="glass"><stop stopColor="#fff" stopOpacity=".8"/><stop offset=".14" stopColor="#aca2cb" stopOpacity=".45"/><stop offset=".36" stopColor="#fff" stopOpacity=".7"/><stop offset=".67" stopColor="#e7e1f6" stopOpacity=".35"/><stop offset=".92" stopColor="#a69abb" stopOpacity=".5"/><stop offset="1" stopColor="#fff"/></linearGradient>
<linearGradient id="sand" x2=".8" y2="1"><stop stopColor="#bd9ef2"/><stop offset=".55" stopColor="#956ec9"/><stop offset="1" stopColor="#684899"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="4"/></filter>
<clipPath id="body"><path d="M59 34 Q54 63 85 85 Q106 100 106 105 Q107 111 86 126 Q57 147 59 174 Q105 186 151 174 Q154 148 124 126 Q103 111 104 105 Q104 99 125 84 Q154 61 151 34Z"/></clipPath>
</defs><ellipse cx="112" cy="190" rx="64" ry="7" fill="#77668e" opacity=".17" filter="url(#blur)"/>
<g transform="rotate(9 105 105)"><g clipPath="url(#body)"><rect x="51" y="29" width="110" height="156" fill="url(#glass)"/><path d={`M56 ${56+p*47} Q93 ${65+p*39} 155 ${56+p*47} V106 H56Z`} fill="url(#sand)"/><path d={`M56 174 Q77 171 105 ${158-p*31} Q129 170 153 174 V184 H56Z`} fill="url(#sand)"/><path d="M105 102v54" stroke="#ad8ad5" strokeDasharray="2 3"/><path d="M66 43q-2 17 13 32m-11 80q-5 9-3 15" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" opacity=".86"/></g><path d="M59 34 Q54 63 85 85 Q106 100 106 105 Q107 111 86 126 Q57 147 59 174 M151 34 Q154 61 125 84 Q104 99 104 105 Q103 111 124 126 Q154 148 151 174" fill="none" stroke="#9e93b5" strokeWidth="1.5"/>
{[30,174].map(y=><g key={y}><path d={`M53 ${y} q52 -13 104 0 v5 q-52 16 -104 0Z`} fill="url(#rim)"/><ellipse cx="105" cy={y} rx="52" ry="7" fill={y===30?"#9388ab":"url(#rim)"} stroke="#69607d"/></g>)}</g></svg>
}
