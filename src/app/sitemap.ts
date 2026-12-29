import {list} from "@/lib/store";
export const dynamic="force-dynamic";
export default async function sitemap(){return ["/","/about","/services","/portfolio","/blog","/contact","/privacy",...(await list("post")).map(x=>"/blog/"+x.slug),...(await list("service")).map(x=>"/services/"+x.slug)].map(p=>({url:"https://www.fableseo.com"+p}))}
