"use client";
import {useEffect,useState} from "react";

const topics=[
  ["Sizing guide","What size table fits my room?","A guide with room dimensions, chair clearance and a measurement checklist.","/guides/dining-table-size","Compare tables by size"],
  ["Seating","How many people can sit at a 180 cm table?","A seating chart that compares round and rectangular layouts and explains how chair width affects capacity.","/guides/table-seating","See six seat dining tables"],
  ["Materials","Is oak or walnut better for everyday use?","A practical comparison of durability, maintenance and finish options, with links to each material collection.","/guides/oak-vs-walnut","Browse solid wood tables"],
  ["Small spaces","Which tables work in small apartments?","A curated collection with compact dimensions and filters for folding or extending options.","/dining-tables/compact","Check your room measurements"],
  ["Care","How do I protect a wooden tabletop?","A care guide organised by finish, with instructions for cleaning and protecting the surface.","/guides/wood-table-care","Compare wood finishes"],
  ["Extendable","Which extendable table seats eight?","A product collection showing both closed and extended sizes, with a seating guide for each model.","/dining-tables/extendable","Read the seating guide"]
];
const points=[[122,86],[360,60],[598,86],[122,338],[360,364],[598,338]];
const examples=[
 ["Indexing","Send search engines to one homepage","The root domain redirects to www.fableseo.com. The homepage canonical points to that same URL. We verified the URL prefix in Search Console and submitted the sitemap.","Inspect the sitemap","/sitemap.xml"],
 ["Crawl access","Separate discovery from indexing","The robots file allows crawling. The interactive model is available through a normal link, with a noindex directive so search results can focus on the main site.","Open robots.txt","/robots.txt"],
 ["Measurement","Distinguish clicks from actual enquiries","After a visitor opts in, GA4 records a page view. A click on an email link sends contact_email_click. We keep that separate from confirmed enquiries because the visitor can close their email app without sending.","Open the homepage","/"]
];
export default function Work(){
 const [index,pick]=useState(0),[paused,pause]=useState(false),[step,select]=useState(0);
 const t=topics[index],audit=examples[step];
 useEffect(()=>{
 const menu=document.querySelector<HTMLDetailsElement>(".atlas .menu");
 const close=()=>{if(menu)menu.open=false};
 menu?.querySelector("nav")?.addEventListener("click",close);
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("lit");io.unobserve(e.target)}}));
 document.querySelectorAll(".study,.statement span,.contact").forEach(el=>{el.classList.add("motionReady");io.observe(el)});
 return ()=>{io.disconnect();menu?.querySelector("nav")?.removeEventListener("click",close)}
 },[]);
 return <>
 <section className="wrap workIntro">
 <div className="eyebrow">Abbas Khan · SEO portfolio</div>
 <h1>Search intent,<br/>mapped to pages.</h1>
 <p className="intro">Explore how I connect buyer questions to useful pages, then see the technical SEO and measurement work behind FableSEO.</p>
 </section>
 <section className="wrap workPanel" aria-label="Interactive topic map">
 <div className="row workTop"><div><span className="small">01 / Semantic SEO</span><h2>Dining tables</h2></div><span className="sample">Ecommerce · Demonstration</span></div>
 <div className="mapping">
 <div className={"graph"+(paused?" paused":"")}>
 <svg preserveAspectRatio="none" viewBox="0 0 720 424" aria-hidden="true">
 {[70,110,150,190,230,270,310].map(n=><ellipse key={n} cx="360" cy="212" rx={n} ry={n*.62} fill="none" stroke="#dce5fa" strokeDasharray="3 6"/>)}
 {points.map(([x,y],i)=><path key={i} className={i===index?"route chosen":"route"} d={"M360 212 Q"+x+" 212 "+x+" "+y} />)}
 </svg>
 <div className="hub">Dining tables</div>
 {points.map(([x,y],i)=><button type="button" key={i} style={{left:x/7.2+"%",top:y/4.24+"%"}} aria-pressed={i===index} onClick={()=>pick(i)}>{topics[i][0]}</button>)}
 </div>
 <article className="insight" aria-live="polite">
 <div key={index} className="noteIn"><span className="small">Buyer question · 0{index+1}</span>
 <h3>{t[1]}</h3><p>{t[2]}</p><code>{t[3]}</code><div className="anchor">Internal link</div><strong>{t[4]} ↗</strong></div>
 <button className="nextTopic" onClick={()=>pick((index+1)%topics.length)}>Next topic →</button></article>
 </div>
 <div className="row workFoot"><span>Select a topic to see its page brief.</span><button className="pauseMotion" onClick={()=>pause(!paused)}>{paused?"Play motion":"Pause motion"}</button></div>
 </section>
 <h2 className="wrap statement">{["One","question.","One","useful","page."].map((w,i)=><span key={w+i}>{i===2&&<br/>}{w} </span>)}</h2>
 <section className="study" id="technical"><div className="wrap real">
 <div><div className="eyebrow">02 / FableSEO · In house project</div><h2>Behind this site</h2><p className="intro">Three decisions from the launch. Choose a check to see what changed and why.</p>
 <div className="auditTabs">{examples.map((a,i)=><button key={i} aria-pressed={step===i} onClick={()=>select(i)}>0{i+1} &nbsp; {a[0]} <span>↗</span></button>)}</div></div>
 <article className="auditNote" aria-live="polite"><div key={step} className="noteIn"><span className="small">Implementation notes / 0{step+1}</span><h3>{audit[1]}</h3><p>{audit[2]}</p><a href={audit[4]}>{audit[3]} ↗</a></div></article>
 </div></section>
 <section className="wrap contact"><h2>What are your buyers asking?</h2><p>Send me your website and the product or service you want people to find.</p><a className="pill" href="mailto:hi@fableseo.com?subject=SEO%20portfolio%20enquiry">hi@fableseo.com ↗</a></section>
 </>
}