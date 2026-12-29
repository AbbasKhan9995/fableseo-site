"use client";
import {useEffect} from "react";
import {mountTorch} from "./dither";
export function TorchCanvas(){
 useEffect(()=>mountTorch(),[]);
 return null
}
export function ServiceColumns(){return <div className="wrap torchFrame">
<div className="plans" id="plans">
      <article className="plan grey" tabIndex={0} aria-label="Audit and Priorities">
        <canvas className="dither" data-palette="grey" data-seed="11" aria-hidden="true"></canvas>
        <div className="plan-head"><span className="pdot"></span><span className="plan-name">Audit &amp; Priorities</span></div>
        <div className="descriptor">Audit first</div>
        <div className="descriptor-sub">Start with what matters most</div>
        <ul className="feats">
          <li>Site audit &amp; priorities</li>
          <li>Technical SEO &amp; site speed</li>
          <li>Keyword research &amp; topic mapping</li>
          <li>A prioritised fix list, ordered by impact and effort</li>
        </ul>
        <div className="btn-wrap"><a className="btn btn-dark" href="mailto:hi@fableseo.com?subject=Audit%20%26%20Priorities">Request a call</a></div>
      </article>

      <article className="plan blue" tabIndex={0} aria-label="Semantic SEO and Content">
        <canvas className="dither" data-palette="blue" data-seed="23" aria-hidden="true"></canvas>
        <div className="plan-head"><span className="pdot"></span><span className="plan-name">Semantic SEO &amp; Content</span></div>
        <div className="descriptor">Connected pages</div>
        <div className="descriptor-sub">Built to convert</div>
        <ul className="feats">
          <li>Semantic SEO &amp; content planning</li>
          <li>Keyword research &amp; topic mapping</li>
          <li>On-page SEO &amp; internal links</li>
          <li>Content writing &amp; refreshes</li>
          <li>Measurement &amp; reporting</li>
        </ul>
        <div className="btn-wrap"><a className="btn btn-dark" href="mailto:hi@fableseo.com?subject=Semantic%20SEO%20%26%20Content">Request a call</a></div>
      </article>

      <article className="plan purple" tabIndex={0} aria-label="Specialist and Growth">
        <canvas className="dither" data-palette="purple" data-seed="37" aria-hidden="true"></canvas>
        <div className="plan-head"><span className="pdot"></span><span className="plan-name">Specialist &amp; Growth</span><span className="badge">Popular</span></div>
        <div className="descriptor">Specialist depth</div>
        <div className="descriptor-sub">Where it fits</div>
        <ul className="feats">
          <li>Structured data &amp; rich results</li>
          <li>Local SEO</li>
          <li>Ecommerce SEO</li>
          <li>AI search readiness</li>
          <li>Website migration</li>
        </ul>
        <div className="btn-wrap"><a className="btn btn-white" href="mailto:hi@fableseo.com?subject=Specialist%20%26%20Growth">Request a call</a></div>
      </article>
    </div>

    <div className="divider" aria-hidden="true">
      <span className="tick l"></span><span className="tick r"></span>
    </div>
</div>}

