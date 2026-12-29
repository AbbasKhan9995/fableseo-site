import {query,authorized} from "@/lib/store";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!/^[a-f0-9-]{36}$/.test(id))return new Response(null,{status:404});
 const publicImage=(await query("SELECT id FROM atlas_items WHERE state='published' AND data LIKE $1",['%"image":"'+id+'"%'])).length;
 if(!publicImage&&!await authorized())return new Response(null,{status:404});
 const value=(await query("SELECT value FROM atlas_cache WHERE id=$1",["image:"+id]))[0]?.value;
 return value?new Response(new Uint8Array(Buffer.from(value,"base64")),{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store"}}):new Response(null,{status:404})
}
