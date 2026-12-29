"use client";
import {useEffect,useState} from "react";
const key="fableseo-analytics-v1";
const id="G-3J3VW88N7Y";
type TagWindow=Window & {dataLayer?:unknown[];gtag?:(...values:unknown[])=>void;"ga-disable-G-3J3VW88N7Y"?:boolean};
function start(){
  const w=window as TagWindow;
  if(document.getElementById("fable-ga"))return;
  w.dataLayer=w.dataLayer||[];
  w.gtag=function(){w.dataLayer!.push(arguments)};
  w.gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  w.gtag("js",new Date());
  w.gtag("config",id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});
  const script=document.createElement("script");
  script.id="fable-ga";script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+id;
  document.head.appendChild(script);
}
export default function AnalyticsChoice(){
 const [open,setOpen]=useState(false);
 const [enabled,setEnabled]=useState(false);
 useEffect(()=>{
   if(location.pathname.startsWith("/admin"))return;let choice=null;
   try{choice=localStorage.getItem(key)}catch{}
   setOpen(!choice);
   setEnabled(choice==="yes");
   const sync=(e:StorageEvent)=>{if(e.key===key) location.reload()};
   window.addEventListener("storage",sync);
   return ()=>window.removeEventListener("storage",sync)
 },[]);
 useEffect(()=>{
   if(!enabled)return;
   start();
   function track(e:MouseEvent){
     if(e.target instanceof Element && e.target.closest('a[href^="mailto:"]'))
       (window as TagWindow).gtag?.("event","contact_email_click",{contact_method:"email"});
   }
   document.addEventListener("click",track,true);
   return ()=>document.removeEventListener("click",track,true);
 },[enabled]);
 function save(yes:boolean){
   try{localStorage.setItem(key,yes?"yes":"no")}catch{}
   setOpen(false);setEnabled(yes);
   if(!yes && enabled){
     (window as TagWindow)["ga-disable-G-3J3VW88N7Y"]=true;
     for(const cookie of document.cookie.split(";")){
       const name=cookie.split("=")[0].trim();
       if(/^_ga(_|$)/.test(name))for(const domain of ["","; Domain=fableseo.com","; Domain=www.fableseo.com"])
         document.cookie=name+"=; Path=/; Max-Age=0"+domain;
     }
     location.reload()
   }
 }
 return <div className="fa-settings">
 <button type="button" onClick={()=>setOpen(true)} aria-expanded={open}>Analytics preferences</button>
 {open&&<aside aria-label="Optional analytics">
 <strong>Help improve FableSEO</strong>
 <p>With your permission, Google Analytics uses cookies to measure visits, page views and email link clicks. You can change your choice in Analytics preferences at the bottom of any page. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a></p>
 <div><button onClick={()=>save(false)}>Decline</button><button onClick={()=>save(true)}>Allow analytics</button></div>
 </aside>}
 </div>
}