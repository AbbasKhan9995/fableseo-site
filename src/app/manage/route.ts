import {notifyOwner} from "@/lib/notify";
import {NextRequest,NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import sharp from "sharp";
import {limited,valid,login,logout,authorized,types,find,save,preview,query} from "@/lib/store";
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin");
 const deny=()=>new Response("Forbidden",{status:403});
 if(!origin||new URL(origin).host!==req.headers.get("host")||(!preview&&!origin.startsWith("https://")))return deny();
 if(Number(req.headers.get("content-length"))>3900000)return new Response("Maximum upload 3 MB",{status:413});
 const redirect=(p:string)=>NextResponse.redirect(new URL(p,origin),303);
 const f=await req.formData();
 const val=(k:string,n=160)=>String(f.get(k)||"").trim().slice(0,n);
 const a=val("action"),ip=req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-forwarded-for")||"local";
 if(a==="login"){
 if(await limited("login"+ip,15)||!valid(val("key",300)))return redirect("/admin?error=login");
 await login();return redirect("/admin");
 }
 if(a==="contact"){
 const email=val("email",250),name=val("name",80),body=val("message",4000),site=val("site",300);
 if(val("companyFax")||!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||body.length<10||(site&&!/^https?:\/\/[^\s]+$/i.test(site))||await limited("enquiry"+ip,6))return redirect("/contact?error=1");
 const id=randomUUID();
 await save({id,slug:id,kind:"enquiry",category:val("service"),title:name,summary:email,body,description:site,seo:"",image:"",alt:"",rank:0,state:"new",updated:new Date().toISOString()});
 if(!preview) await notifyOwner(id); return redirect("/contact?received=1");
 }
 if(!await authorized())return deny();
 if(a==="logout"){await logout();return redirect("/admin")}
 const old=await find(val("id")),kind=old?.kind||val("kind");
 if(kind==="enquiry"&&old&&["new","replied","closed"].includes(a)){await save({...old,state:a});return redirect("/admin?tab=enquiry")}
 if(!types.includes(kind))return deny();
 const back="/admin?tab="+kind;
 if(old&&a==="archive"){await save({...old,state:"archived"});return redirect(back)}
 const slug=val("slug").toLowerCase(),title=val("title"),body=val("body",80000),summary=val("summary",600),alt=val("alt");
 const fail=(msg:string)=>new Response(msg+" Go back to the editor to correct it.",{status:400});
 if(!title||!body||!summary||!/^([a-z0-9]+-)*[a-z0-9]+$/.test(slug)||!["published","draft"].includes(a))return fail("Check the required fields and URL slug.");
 if(old&&old.updated!==val("updated"))return fail("Another edit was saved. Reload before saving.");
 let image=val("remove")?"":old?.image||"";
 const upload=f.get("cover");
 if(upload instanceof File&&upload.size){
 if(upload.size>3145728||!["image/png","image/jpeg","image/webp"].includes(upload.type)||!alt)return fail("Use a PNG, WebP or JPEG under 3 MB with alt text.");
 try{const output=await sharp(Buffer.from(await upload.arrayBuffer()),{limitInputPixels:24000000}).rotate().resize({width:1500,withoutEnlargement:true}).webp({quality:82}).toBuffer();
 image=randomUUID();await query("INSERT INTO atlas_cache VALUES($1,$2,$3)",["image:"+image,output.toString("base64"),"253402300799000"])}catch{return fail("Unable to process image.")}
 }
 if(image&&!alt)return fail("Describe the cover image.");
 try{await save({id:old?.id||randomUUID(),kind,slug,title,body,summary,alt,image,rank:old?.rank??100,category:val("category",80),state:a,seo:val("seo"),description:val("description",320),updated:new Date().toISOString()})}catch{return fail("Could not save. Check that the slug is unique.")}
 return redirect(back+"&saved="+a);
}

