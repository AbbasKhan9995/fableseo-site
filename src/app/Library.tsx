import {Nav,Foot} from "./Shell";
import {list,type Item} from "@/lib/store";
import type {ReactNode} from "react";
export function Page({children}:{children:ReactNode}){return <div className="atlas studio"><Nav/><main id="top">{children}</main><Foot/></div>}
export function Lead({label,title,body}:{label:string;title:string;body:string}){return <section className="wrap lead"><div><div className="eyebrow">{label}</div><h1>{title}</h1></div><p className="intro">{body}</p></section>}
export function Art({n=0}:{n?:number}){return <svg aria-hidden="true" className={"ink ink"+n%3} viewBox="0 0 400 235" preserveAspectRatio="xMidYMid slice">
{Array.from({length:32},(_,i)=>n%3===0?<ellipse key={i} cx={200} cy={118} rx={144} ry={34+i*.65} transform={"rotate("+i*5.625+" 200 118)"} />:n%3===1?<path key={i} d={"M-10 "+(35+i*7)+" C 100 "+(-85+i*11)+" 235 "+(325-i*3)+" 420 "+(20+i*5)}/>:<rect key={i} x={90+i*2} y={8+i*2} width={220-4*i} height={220-4*i} rx={40-i} transform={"rotate("+i*3+" 200 118)"}/> )}</svg>}
export function Cover({item,n}:{item:Item;n:number}){return item.image?<img className="ink" src={"/media/"+item.image} alt={item.alt}/>:<Art n={n}/>}
export function Prose({text}:{text:string}){return <div className="prose">{text.split(/\r?\n/).map((line,i)=>line.startsWith("## ")?<h2 id={"part"+i} key={i}>{line.slice(3)}</h2>:line.startsWith("- ")?<p className="point" key={i}>{line.slice(2)}</p>:line.trim()?<p key={i}>{line}</p>:null)}</div>}
export function Posts({items}:{items:Item[]}){return <div className="postGrid">{items.map((p,i)=><a className="postTile enter" key={p.id} href={"/blog/"+p.slug}><Cover item={p} n={i}/><span className="small">{p.category||"SEO"}</span><h3>{p.title}</h3><p>{p.summary}</p><strong>Read article ↗</strong></a>)}</div>}
export async function Insights(){const posts=await list("post");return posts.length?<section className="wrap news"><div className="row"><h2>From the blog</h2><a className="ask" href="/blog">All articles ↗</a></div><Posts items={posts.slice(0,3)}/></section>:null}
export async function Offers(){const items=await list("service");return <div className="listing">{items.map((s,i)=><details key={s.id} name="offer" id={"service"+i} open={i===0}><summary><span>{String(i+1).padStart(2,"0")}</span>{s.title}</summary><div className="answer"><p>{s.summary}</p><a className="ask" href={"/services/"+s.slug}>See deliverables ↗</a></div></details>)}</div>}
export async function Extras({kind,title}:{kind:string;title:string}){const items=await list(kind);return items.length?<section className="wrap news enter"><h2>{title}</h2><div className="cards">{items.map((x,i)=><article key={x.id}>{x.image&&<Cover item={x} n={i}/>}<b>{x.category}</b><h3>{x.title}</h3><p>{x.summary}</p><Prose text={x.body}/></article>)}</div></section>:null}
export function CTA(){return <section className="cta-band" id="cta"><canvas className="cta-dither" data-palette="teal" data-seed="53" aria-hidden="true"></canvas><div className="wrap cta-inner"><div><h2>Which page should we look at first?</h2><p>Tell us what you sell, where your customers are and what you want them to do.</p><a className="btn btn-white" href="/contact">Discuss your project ↗</a></div><ul className="checks">
        <li><span className="check">✓</span>No guaranteed rankings — honest scope, agreed deliverables</li>
        <li><span className="check">✓</span>Pages, owners and implementation agreed before we start</li>
        <li><span className="check">✓</span>Working with businesses worldwide, across markets</li>
      </ul>
</div></section>}
