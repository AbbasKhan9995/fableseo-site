import {Page,Lead,CTA,Extras} from "../Library";
import {list} from "@/lib/store";
export const dynamic="force-dynamic";
export const metadata={title:"SEO Services | FableSEO",alternates:{canonical:"/services"}};
export default async function Services(){const all=await list("service");return <Page><Lead title="SEO services" label="Strategy & implementation" body="Choose a starting point for your site. Each service explains what we review and what you receive."/><div className="wrap offerList">{all.map((x,i)=><a key={x.id} className="enter" href={"/services/"+x.slug}><span className="small">{String(i+1).padStart(2,"0")}</span><h3>{x.title}</h3><p>{x.summary}</p><b>↗</b></a>)}</div><Extras kind="price" title="Pricing"/><CTA/></Page>}
