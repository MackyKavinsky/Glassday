import {record,validPlan,validHistory,type Plan} from "./records";
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"private, no-store"}});
export async function planner(req:Request,db:D1Database,owner:string|null){
  if(!owner)return reply({error:"Sign in to open your planner."},401);
  if(!["GET","POST"].includes(req.method))return reply({},405);
  const row=await db.prepare("SELECT revision,plan FROM planners WHERE owner=?").bind(owner).first<{revision:number,plan:string}>();
  const previous:Plan|null=row?JSON.parse(row.plan):null;
  if(req.method==="GET")return reply({revision:row?.revision||0,plan:previous});
  if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({},415);
  let body;
  try{body=await req.json() as any}catch{return reply({},400)}
  if(!body||!validPlan(body.plan))return reply({},400);
  const {revision,plan}=body;
  if(revision!==(row?.revision||0))return reply({},409);
  let updated:Plan;
  if(body.restore===true){
    if(previous?.tasks.length||previous?.history?.completed.length||previous?.history?.sessions.length||previous?.history?.open)return reply({},409);
    if(plan.history&&!validHistory(plan.history))return reply({},400);
    updated={...plan,timer:null};
    if(updated.history?.open)return reply({},400);
  }else updated=record(previous,plan,Date.now());
  const json=JSON.stringify(updated);
  if(new TextEncoder().encode(json).length>1500000)return reply({error:"Planner storage limit reached."},413);
  const statement=revision===0?db.prepare("INSERT OR IGNORE INTO planners(owner,revision,plan) VALUES(?,1,?)").bind(owner,json):db.prepare("UPDATE planners SET revision=revision+1,plan=? WHERE owner=? AND revision=?").bind(json,owner,revision);
  const result=await statement.run();
  return result.meta.changes?reply({revision:revision+1,plan:updated}):reply({},409);
}
