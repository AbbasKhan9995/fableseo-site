"use client";
import {useState, useEffect, useMemo} from "react";

export default function SearchMap(){
  const [paused,setPaused]=useState(false);
  const [mode,setMode]=useState(0);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    setReady(true);
    const menu=document.querySelector<HTMLDetailsElement>(".atlas .menu");
    function close(){if(menu) menu.open=false}
    menu?.querySelector("nav")?.addEventListener("click",close);
    const words=document.querySelectorAll(".statement span,.workLink,.listing details,.guide article,.contact");
    words.forEach(el=>el.classList.add("motionReady"));
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries) if(e.isIntersecting){e.target.classList.add("lit");observer.unobserve(e.target)}
    });
    words.forEach(w=>observer.observe(w));
    function legacy(){
      if(["#signals","#model","#proof"].includes(location.hash)) location.replace("/model"+location.hash);
    }
    legacy();
    window.addEventListener("hashchange",legacy);
    return ()=>{menu?.querySelector("nav")?.removeEventListener("click",close);observer.disconnect();window.removeEventListener("hashchange",legacy)}
  },[]);
  const names=["Rankings","Coverage","Pages"];
  const labels=["Avg. rank · 1.8","Index coverage · 86%","12 pages / month"];
  const peaks=[[300,156,174,105],[415,298,130,82],[145,330,100,86]];
  const [x,y]=peaks[mode];
  const height=(x:number,y:number)=>122+y*.79+14*Math.sin(x/57+y/85)-peaks.reduce((a,[cx,cy,z,w],i)=>a+z*(i===mode?1.15:.69)*Math.exp(-((x-cx)**2+(y-cy)**2)/(w*w)),0);
  const lines=useMemo(()=>Array.from({length:92},(_,i)=>{
    let y=i*5,margin=Math.abs(228-y)*.45,points=[];
    for(let x=margin;x<=600-margin;x+=3)points.push(x.toFixed(1)+","+height(x,y).toFixed(1));
    return <polyline style={{animationDelay:(-i*.052)+"s"}} key={i} points={points.join(" ")} stroke="#204ce4" strokeWidth="1.45" fill="none"/>;
  }),[mode]);
  return <div className={"visual terrain"+(paused?" paused":"")} id="visual">
    <svg role="img" aria-label={"Illustrative search terrain, "+labels[mode]} viewBox="0 -45 600 560">
      {ready && <g key={mode} className="mesh">{lines}</g>}
      <g transform={"translate("+x+" "+height(x,y).toFixed(1)+")"}>
        <path d="M0 0V-68" stroke="#15234a" strokeWidth="2"/><circle className="beacon" r="10" fill="none" stroke="#204ce4" strokeWidth="2"/><circle r="10" fill="#183dce" stroke="white" strokeWidth="4"/>
        <rect x="-104" y="-100" width="208" height="48" rx="24" fill="#142144"/>
        <text fill="white" textAnchor="middle" y="-69" fontSize="18">{labels[mode]}</text>
      </g>
    </svg>
    <div className="row legend"><div className="tabs">{names.map((name,i)=><button key={name} aria-pressed={i===mode} onClick={()=>setMode(i)}>{name}</button>)}</div><button className="pauseMotion" onClick={()=>setPaused(!paused)}>{paused?"Play motion":"Pause motion"}</button></div>
    <a className="demo" href="/model">Sample data · Explore the 3D model ↗</a>
  </div>
}