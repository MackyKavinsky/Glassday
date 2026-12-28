import {planner} from "./shared/api";
type Env={DB:D1Database;ASSETS:Fetcher;PLANNER_PASSWORD?:string};
async function authorized(req:Request,password:string){
  const expected="Basic "+btoa("mackyy:"+password);
  const digest=(s:string)=>crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
  const [a,b]=await Promise.all([digest(expected),digest(req.headers.get("Authorization")||"")]);
  return crypto.subtle.timingSafeEqual(a,b);
}
export default {async fetch(req:Request,env:Env){
  if(!env.PLANNER_PASSWORD)return new Response("Planner sign-in is not configured.",{status:503});
  if(!await authorized(req,env.PLANNER_PASSWORD))return new Response("Sign in to GlassDay.",{status:401,headers:{"WWW-Authenticate":'Basic realm="GlassDay", charset="UTF-8"',"Cache-Control":"no-store"}});
  const url=new URL(req.url);
  if(req.method==="POST"&&req.headers.get("Origin")!==url.origin)return new Response(null,{status:403});
  if(url.pathname==="/api/planner")return planner(req,env.DB,"personal-owner");
  const asset=await env.ASSETS.fetch(req);
  const response=new Response(asset.body,asset);response.headers.set("Cache-Control","private, no-store");return response;
}};
