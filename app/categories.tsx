import type {CSSProperties} from "react";

const COLORS=6;
export type Colors=Map<string,string>;

/** Gives each category a colour from its name, moving to the next free colour when two would clash. */
export function categoryColors(names:(string|undefined)[]):Colors{
  const colors:Colors=new Map(),used=new Set<number>();
  for(const name of [...new Set(names.map(n=>n?.trim()).filter((n):n is string=>!!n))].sort()){
    let slot=[...name.toLowerCase()].reduce((h,c)=>(h*31+c.codePointAt(0)!)>>>0,7)%COLORS;
    while(used.has(slot)&&used.size<COLORS)slot=(slot+1)%COLORS;
    used.add(slot);colors.set(name,`var(--cat-${slot+1})`);
  }
  return colors;
}
export const tint=(colors:Colors,name?:string)=>({"--cat":colors.get(name?.trim()||"")||"var(--accent)"}) as CSSProperties;

export default function Category({name,colors}:{name?:string,colors:Colors}){
  return name?<span className="category" style={tint(colors,name)}>{name}</span>:null;
}
