import {list} from "@/lib/store";
import {notFound} from "next/navigation";
import {Page,Posts,Prose,Cover,CTA} from "../../Library";
export const dynamic="force-dynamic";
type Props={params:Promise<{slug:string}>};
async function article(p:Props){const slug=(await p.params).slug;const posts=await list("post");const item=posts.find(x=>x.slug===slug);if(!item)notFound();return {posts,item}}
export async function generateMetadata(p:Props){const {item}=await article(p);return {title:item.seo||item.title+" | FableSEO",description:item.description||item.summary,alternates:{canonical:"/blog/"+item.slug},openGraph:{type:"article",title:item.title,description:item.summary,...(item.image?{images:["/media/"+item.image]}:{})}}}
export default async function Read(p:Props){const {posts,item}=await article(p);const related=posts.filter(x=>x.id!==item.id).slice(0,3);
return <Page><article className="wrap reading"><a href="/blog" className="small">← Blog / {item.category}</a><h1>{item.title}</h1><p className="intro">{item.summary}</p><p>By <a className="ask" href="/about">Abbas Khan</a> · {Math.ceil(item.body.split(/\s+/).length/200)} min read</p><Cover item={item} n={Math.max(0,posts.indexOf(item))}/><nav aria-label="On this page">{item.body.split(/\r?\n/).map((s,i)=>s.startsWith("## ")?<a key={i} href={"#part"+i}>↳ {s.slice(3)}</a>:null)}</nav><Prose text={item.body}/><a className="ask" href="/services">Explore SEO services ↗</a></article>{related.length>0&&<section className="wrap news"><h2>Keep reading</h2><Posts items={related}/></section>}<CTA/></Page>}
