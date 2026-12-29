import {Page,Lead,Posts,CTA} from "../Library";
import {list} from "@/lib/store";
export const dynamic="force-dynamic";
export const metadata={title:"SEO Blog | FableSEO",alternates:{canonical:"/blog"}};
export default async function Blog({searchParams}:{searchParams:Promise<{topic?:string}>}){
 const posts=await list("post"),topic=(await searchParams).topic;
 const shown=topic?posts.filter(p=>p.category===topic):posts;
 return <Page><Lead label="The FableSEO blog" title="Notes from the work." body="Practical walkthroughs for planning pages, diagnosing search issues and measuring the enquiries that follow."/><section className="wrap news"><nav className="topics" aria-label="Filter articles">{["",...new Set(posts.map(p=>p.category).filter(Boolean))].map(x=><a key={x} aria-current={(topic||"")===x?"page":undefined} href={x?"/blog?topic="+encodeURIComponent(x):"/blog"}>{x||"All articles"}</a>)}</nav>{shown.length?<Posts items={shown}/>:<p>No articles in this selection. <a href="/blog">Show all articles</a></p>}</section><CTA/></Page>}
