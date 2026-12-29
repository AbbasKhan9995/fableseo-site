import {list} from "@/lib/store";
import {notFound} from "next/navigation";
import {Page,Prose,Cover} from "../../Library";
export const dynamic="force-dynamic";
type Props={params:Promise<{slug:string}>};
async function service(p:Props){const slug=(await p.params).slug;const item=(await list("service")).find(x=>x.slug===slug);if(!item)notFound();return item}
export async function generateMetadata(p:Props){const s=await service(p);return {title:s.seo||s.title+" | FableSEO",description:s.description||s.summary,alternates:{canonical:"/services/"+s.slug}}}
export default async function Service(p:Props){const x=await service(p);return <Page><section className="wrap founder"><div><a className="eyebrow" href="/services">All services</a><h1>{x.title}</h1><p className="intro">{x.summary}</p><a className="pill" href={"/contact?service="+x.slug}>Ask about this service ↗</a></div><Cover item={x} n={x.rank}/></section><section className="wrap serviceResult enter"><h2>What you get</h2><Prose text={x.body}/><a className="ask" href="/portfolio">See how we work ↗</a></section></Page>}
