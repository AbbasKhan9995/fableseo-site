import "server-only";
import postgres from "postgres";
import {randomUUID,createHash,timingSafeEqual} from "node:crypto";
import {cookies} from "next/headers";
import initial from "./initial.json";
export type Item={id:string;kind:string;slug:string;title:string;summary:string;body:string;category:string;state:string;seo:string;description:string;image:string;alt:string;rank:number;updated:string};
export const types=["post","service","project","case","testimonial","price"];
export const preview=process.env.FABLE_PREVIEW==="yes"&&!process.env.VERCEL;
type Run=(q:string,v?:string[])=>Promise<any[]>;
let pending:Promise<Run>|undefined;
async function open(){
 let run:Run;
 if(preview){
 const {DatabaseSync}=process.getBuiltinModule("node:sqlite") as unknown as {DatabaseSync:new(path:string)=>{exec:(sql:string)=>void;prepare:(sql:string)=>{all:(...params:string[])=>any[]}}};
 const db=new DatabaseSync(".fable-preview.sqlite");
 db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL");
 run=async(q,v=[])=>db.prepare(q.replace(/\$\d+/g,"?")).all(...v);
 }else{
 if(!process.env.DATABASE_URL)throw Error("DATABASE_URL required");
 const sql=postgres(process.env.DATABASE_URL,{max:2,prepare:false,idle_timeout:20});
 run=async(q,v=[])=>sql.unsafe(q,v);
 }
 await run("CREATE TABLE IF NOT EXISTS atlas_items(id text primary key, kind text, slug text, state text, data text, unique(kind,slug))");
 await run("CREATE TABLE IF NOT EXISTS atlas_cache(id text primary key, value text, expires bigint)");
 if(!(await run("SELECT id FROM atlas_items WHERE id='initialized'")).length){
 for(const [i,x] of initial.entries()){
 const item={...x,id:"seed"+i,state:"published",updated:new Date().toISOString()};
 await run("INSERT INTO atlas_items VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",[item.id,item.kind,item.slug,item.state,JSON.stringify(item)]);
 }
 await run("INSERT INTO atlas_items(id) VALUES('initialized') ON CONFLICT DO NOTHING");
 }
 return run;
}
export async function query(q:string,v:string[]=[]){const run=await(pending??=open().catch(e=>{pending=undefined;throw e}));return run(q,v)}
export async function list(kind:string,privateView=false):Promise<Item[]>{
 if(!types.includes(kind)&&!(privateView&&kind==="enquiry"))return [];
 const rows=await query("SELECT data FROM atlas_items WHERE kind=$1"+(privateView?"":" AND state='published'"),[kind]);
 return rows.map(r=>JSON.parse(r.data) as Item).sort((a,b)=>kind==="service"?a.rank-b.rank:b.updated.localeCompare(a.updated)||a.rank-b.rank);
}
export async function find(id:string):Promise<Item|undefined>{
 const row=(await query("SELECT data FROM atlas_items WHERE id=$1",[id]))[0];return row?.data?JSON.parse(row.data):undefined
}
export async function save(x:Item){await query("INSERT INTO atlas_items VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,state=excluded.state,data=excluded.data",[x.id,x.kind,x.slug,x.state,JSON.stringify(x)])}
export const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
export function valid(s:string){const key=process.env.STUDIO_KEY;return !!key&&key.length>=24&&timingSafeEqual(Buffer.from(hash(s)),Buffer.from(hash(key)))}
const session=(s:string)=>hash(s+(process.env.STUDIO_KEY||""));
export async function authorized(){
 const id=(await cookies()).get("fable_session")?.value;
 return !!id&&!!(await query("SELECT id FROM atlas_cache WHERE id=$1 AND expires>$2",[session(id),String(Date.now())])).length
}
export async function login(){
 const token=randomUUID()+randomUUID();
 await query("INSERT INTO atlas_cache VALUES($1,'session',$2)",[session(token),String(Date.now()+28800000)]);
 (await cookies()).set("fable_session",token,{httpOnly:true,sameSite:"strict",secure:!preview,maxAge:28800,path:"/"});
}
export async function logout(){const jar=await cookies();await query("DELETE FROM atlas_cache WHERE id=$1",[session(jar.get("fable_session")?.value||"")]);jar.delete("fable_session")}
export async function limited(key:string,n:number){
 const now=Date.now();await query("DELETE FROM atlas_cache WHERE expires<$1",[String(now)]);
 const r=await query("INSERT INTO atlas_cache VALUES($1,'1',$2) ON CONFLICT(id) DO UPDATE SET value=CAST(CAST(atlas_cache.value AS INTEGER)+1 AS TEXT) RETURNING value",[hash(key+Math.floor(now/600000)),String(now+600000)]);
 return Number(r[0].value)>n
}

