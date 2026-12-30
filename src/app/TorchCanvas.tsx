"use client";
import {useEffect,useState} from "react";
import {mountTorch} from "./dither";
export function TorchCanvas(){
 useEffect(()=>mountTorch(),[]);
 return null
}
export function ServiceColumns(){const [hint,setHint]=useState(true);return <div className="wrap torchFrame">
<div className="hintRow">{hint&&<div><i aria-hidden="true"/>Hover or tap a service to see the texture<button type="button" aria-label="Dismiss hint" onClick={()=>setHint(false)}>×</button></div>}</div>
<div className="plans" id="plans">
      <article className="plan grey" tabIndex={0} aria-label="Audit and Priorities">
        <canvas className="dither" data-palette="grey" data-seed="11" aria-hidden="true"></canvas>
        <div className="plan-head"><span className="pdot"></span><span className="plan-name">Audit</span></div>
        <div className="descriptor">Audit first</div>
        <div className="descriptor-sub">Start with what matters most</div>
        <ul className="feats"><li>Site audit and priority fixes</li><li>Technical SEO and site speed</li><li>Keyword research and topic mapping</li></ul>
        <div className="btn-wrap"><a className="btn btn-dark" href="mailto:hi@fableseo.com?subject=Audit%20%26%20Priorities">Request a call</a></div>
      </article>

      <article className="plan blue" tabIndex={0} aria-label="Semantic SEO and Content">
        <canvas className="dither" data-palette="blue" data-seed="23" aria-hidden="true"></canvas>
        <div className="plan-head"><span className="pdot"></span><span className="plan-name">Semantic SEO</span></div>
        <div className="descriptor">Topic maps</div>
        <div className="descriptor-sub">Built to convert</div>
        <ul className="feats"><li>Semantic SEO and keyword research</li><li>Content planning, writing and refreshes</li><li>On-page SEO, internal links and reporting</li></ul>
        <div className="btn-wrap"><a className="btn btn-dark" href="mailto:hi@fableseo.com?subject=Semantic%20SEO%20%26%20Content">Request a call</a></div>
      </article>

      <article className="plan purple" tabIndex={0} aria-label="Specialist and Growth">
        <canvas className="dither" data-palette="purple" data-seed="37" aria-hidden="true"></canvas>
        <div className="plan-head"><span className="pdot"></span><span className="plan-name">Growth</span><span className="badge">Popular</span></div>
        <div className="descriptor">Specialist</div>
        <div className="descriptor-sub">Where it fits</div>
        <ul className="feats"><li>Structured data and rich results</li><li>Local and ecommerce SEO</li><li>AI search and website migrations</li></ul>
        <div className="btn-wrap"><a className="btn btn-white" href="mailto:hi@fableseo.com?subject=Specialist%20%26%20Growth">Request a call</a></div>
      </article>
    </div>

    <div className="divider" aria-hidden="true">
      <span className="tick l"></span><span className="tick r"></span>
    </div>
</div>}

