"use client";
import {TorchCanvas} from "./TorchCanvas";
import {usePathname} from "next/navigation";
import {useEffect,useRef,useState} from "react";
const links=[["Services","/services"],["Portfolio","/portfolio"],["About","/about"],["Blog","/blog"],["Contact","/contact"]];
export function Nav(){
 const path=usePathname();const [open,set]=useState(false);const btn=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
 const close=(e:KeyboardEvent)=>{if(e.key==="Escape"&&open){set(false);btn.current?.focus()}};
 window.addEventListener("keydown",close);
 const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("arrived");observer.unobserve(e.target)}}));
 document.querySelectorAll(".enter").forEach(el=>{el.classList.add("waiting");observer.observe(el)});
 return ()=>{window.removeEventListener("keydown",close);observer.disconnect()}
 },[open,path]);
 return <><a href="#top" className="skip-link">Skip to content</a><TorchCanvas/><div className="announce"><span className="odot" aria-hidden="true"></span><span><b>Semantic SEO, worldwide.</b>&nbsp; Connected pages that turn customer questions into enquiries, trials and sales.</span></div>

<header className="atlasNav"><div className="wrap nav"><a className="wordmark" href="/">FableSEO</a>
 <nav id="mainnav" aria-label="Main" className={"links"+(open?" open":"")}>{links.map(([name,url])=><a key={url} href={url} onClick={()=>set(false)} aria-current={path===url||path.startsWith(url+"/")?"page":undefined}>{name}</a>)}</nav>
 <div className="nav-cta"><span className="moon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg></span>
      <a className="btn btn-white" href="/contact#request">Request a call ↗</a></div>
 <button className="menu" ref={btn} aria-controls="mainnav" aria-expanded={open} onClick={()=>set(!open)}>{open?"Close":"Menu"}</button></div></header></>
}
export function Foot(){return <footer><div className="wrap foot"><a className="wordmark" href="/">FableSEO</a><a href="/model">3D model</a><a href="/#faq">FAQ</a><a href="/privacy">Privacy</a><a href="mailto:hi@fableseo.com">hi@fableseo.com ↗</a></div></footer>}
