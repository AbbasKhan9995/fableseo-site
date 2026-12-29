// Canvas palettes, noise, spacing and timing from the supplied FableSEO HTML.
export function mountTorch(){
  let watcher;
  const controller = new AbortController();
  const on = (target,event,handler)=>target.addEventListener(event,handler,{signal:controller.signal,passive:true});
  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 1.75);
  var CELL = 3.8;                 /* dot lattice pitch, CSS px */
  var SHIMMER_RATE = 0.6;         /* hash buckets/sec -> gentle flip */

  /* Dot color ramps from the original's sampled medians and
     brightest pixels: dark -> median -> brightest. Dots render
     opaque; grey/teal stops are nudged so the sampled median of
     the anti-aliased render lands on the original's median. */
  var PALETTES = {
    grey:   { dark:[28,32,38],   median:[50,55,62],    bright:[117,123,135],
              halo:[92,100,112],  haloAlpha:0.11 },
    blue:   { dark:[13,31,64],   median:[24,51,96],    bright:[37,82,151],
              halo:[37,82,151],   haloAlpha:0.13 },
    purple: { dark:[24,14,51],   median:[47,26,94],    bright:[76,37,146],
              halo:[76,37,146],   haloAlpha:0.085 },
    teal:   { dark:[4,60,64],    median:[5,88,92],     bright:[6,100,104],
              halo:[6,94,98],     haloAlpha:0.10 }
  };

  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t){ return a + (b - a) * t; }

  /* Fast integer hash -> [0,1). k is the time bucket, so each cell's
     value regenerates over time: dots twinkle in place, never drift. */
  function hash(x, y, k, seed){
    var h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^
            Math.imul(k, 1442695041) ^ Math.imul(seed, 974711);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  /* Animated noise for one cell at time t (seconds): interpolate
     between successive hash buckets so dots flip smoothly. */
  function noise(ix, iy, t, seed){
    var bt = t * SHIMMER_RATE;
    var k = Math.floor(bt);
    var f = smooth(bt - k);
    var a = hash(ix, iy, k % 100003, seed);
    var b = hash(ix, iy, (k + 1) % 100003, seed);
    return a + (b - a) * f;
  }

  /* The interpolated noise distribution is concentrated toward 0.5,
     so map a desired lit probability to the threshold that yields it. */
  function threshold(p){ return p - 0.14 * (p - 0.5); }

  /* Precompute 24 color buckets along dark -> median -> bright. */
  function rampColors(pal){
    var out = [];
    for(var i = 0; i < 24; i++){
      var t = i / 23, a, b, u;
      if(t < 0.5){ a = pal.dark; b = pal.median; u = t * 2; }
      else { a = pal.median; b = pal.bright; u = (t - 0.5) * 2; }
      out.push("rgb(" + Math.round(lerp(a[0], b[0], u)) + "," +
                        Math.round(lerp(a[1], b[1], u)) + "," +
                        Math.round(lerp(a[2], b[2], u)) + ")");
    }
    return out;
  }
  Object.keys(PALETTES).forEach(function(k){
    PALETTES[k].colors = rampColors(PALETTES[k]);
  });

  function sizeCanvas(cv){
    var r = cv.getBoundingClientRect();
    var w = Math.max(2, Math.round(r.width));
    var h = Math.max(2, Math.round(r.height));
    if(cv.width !== Math.round(w * DPR) || cv.height !== Math.round(h * DPR)){
      cv.width = Math.round(w * DPR);
      cv.height = Math.round(h * DPR);
    }
    return { w: w, h: h };
  }

  /* Draw the dot cloud. probabilityAt(x, y) returns the lit
     probability for a cell center; only cells inside the box are
     visited. Dots are crisp opaque circles, jittered off the lattice
     so no rows show, grouped into color buckets for one fill each. */
  function drawDots(ctx, w, h, pal, seed, t, alpha, box, probabilityAt){
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if(alpha <= 0.003) return;
    var paths = [];
    for(var i = 0; i < 24; i++) paths.push(new Path2D());
    var ix0 = Math.max(0, Math.floor(box.x0 / CELL));
    var iy0 = Math.max(0, Math.floor(box.y0 / CELL));
    var ix1 = Math.min(Math.ceil(w / CELL), Math.ceil(box.x1 / CELL));
    var iy1 = Math.min(Math.ceil(h / CELL), Math.ceil(box.y1 / CELL));
    for(var iy = iy0; iy < iy1; iy++){
      var cy = iy * CELL + CELL / 2;
      for(var ix = ix0; ix < ix1; ix++){
        var cx = ix * CELL + CELL / 2;
        var p = probabilityAt(cx, cy);
        if(p <= 0.004) continue;
        if(noise(ix, iy, t, seed) >= threshold(p)) continue;
        var jx = (hash(ix, iy, 7919, seed) - 0.5) * 1.5;
        var jy = (hash(ix, iy, 104729, seed) - 0.5) * 1.5;
        var r = 0.82 + hash(ix, iy, 1299709, seed) * 0.20;  /* 1.64-2.04px dots */
        var b = noise(ix, iy, t, seed + 101);
        var bucket = Math.min(23, Math.floor(Math.pow(b, 0.62) * 24));
        var path = paths[bucket];
        path.moveTo(cx + jx + r, cy + jy);
        path.arc(cx + jx, cy + jy, r, 0, 6.283185307179586);
      }
    }
    ctx.globalAlpha = alpha;
    for(var j = 0; j < 24; j++){
      ctx.fillStyle = pal.colors[j];
      ctx.fill(paths[j]);
    }
    ctx.globalAlpha = 1;
  }

  /* Faint radial tint under the dots, center mean matching the
     original (e.g. Plus #0a1221 over the #06090f base). */
  function drawHalo(ctx, x, y, radius, pal, alpha){
    if(alpha <= 0.003) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    var c = pal.halo;
    g.addColorStop(0, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," +
                      (pal.haloAlpha * alpha).toFixed(3) + ")");
    g.addColorStop(0.65, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," +
                      (pal.haloAlpha * 0.45 * alpha).toFixed(3) + ")");
    g.addColorStop(1, "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  /* Lit probability by distance from the cursor: flat dense core,
     steep falloff, gone by ~178px. ~15% lit pixels inside 100px,
     ~7% in the 100-150 ring. */
  function torchProbability(d){
    if(d <= 95) return 0.64;
    if(d <= 150) return lerp(0.64, 0.12, smooth((d - 95) / 55));
    if(d <= 182) return 0.12 * (1 - (d - 150) / 32);
    return 0;
  }

  /* ---------------- plan columns ---------------- */
  var plans = Array.prototype.slice.call(document.querySelectorAll(".plan"))
    .map(function(el){
      var cv = el.querySelector("canvas.dither");
      return {
        el: el, cv: cv, ctx: cv.getContext("2d"),
        pal: PALETTES[cv.getAttribute("data-palette")] || PALETTES.blue,
        seed: parseInt(cv.getAttribute("data-seed"), 10) || 1,
        w: 0, h: 0,
        tx: 0, ty: 0, cx: 0, cy: 0,        /* target / current (lerped) */
        hover: false, focus: false, touch: false,
        alpha: 0                            /* fade state 0..1 */
      };
    });

  function isActive(p){ return p.hover || p.touch || (p.focus && !plans.some(q=>q.hover||q.touch)); }

  function renderPlan(p, t){
    var s = sizeCanvas(p.cv); p.w = s.w; p.h = s.h;
    var scale = p.w < 390 ? 0.9 : 1;        /* ~135px torch on phones */
    var cx = p.cx, cy = p.cy, reach = 182 * scale;
    drawDots(p.ctx, p.w, p.h, p.pal, p.seed, t, p.alpha,
      { x0: cx - reach, y0: cy - reach, x1: cx + reach, y1: cy + reach },
      function(x, y){
        var dx = x - cx, dy = y - cy;
        return torchProbability(Math.sqrt(dx * dx + dy * dy) / scale);
      });
    if(p.alpha > 0.003){
      p.ctx.save();
      p.ctx.globalCompositeOperation = "destination-over";
      drawHalo(p.ctx, cx, cy, 155 * scale, p.pal, p.alpha);
      p.ctx.restore();
    }
  }

  function clearPlan(p){
    var s = sizeCanvas(p.cv); p.w = s.w; p.h = s.h;
    p.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    p.ctx.clearRect(0, 0, p.w, p.h);
  }

  function setPos(p, clientX, clientY, snap){
    var r = p.el.getBoundingClientRect();
    p.tx = clientX - r.left;
    p.ty = clientY - r.top;
    if(snap){ p.cx = p.tx; p.cy = p.ty; }
  }

  plans.forEach(function(p){
    on(p.el, "pointerenter", function(e){
      if(e.pointerType === "touch") return;
      plans.forEach(q=>{q.focus=false;q.touch=false});
      var first = !isActive(p);
      p.hover = true;
      setPos(p, e.clientX, e.clientY, first && p.alpha < 0.05);
      startLoop();
    });
    on(p.el, "pointermove", function(e){
      if(e.pointerType === "touch"){
        if(p.touch) setPos(p, e.clientX, e.clientY, false);
        return;
      }
      if(!p.hover){
        p.hover = true;
        setPos(p, e.clientX, e.clientY, p.alpha < 0.05);
        startLoop();
      } else setPos(p, e.clientX, e.clientY, false);
    });
    on(p.el, "pointerleave", function(e){
      if(e.pointerType === "touch") return;
      p.hover = false; p.focus = false;
      startLoop();
    });
    on(p.el, "pointerdown", function(e){
      if(e.pointerType !== "touch") return;
      plans.forEach(function(q){ if(q !== p) q.touch = false; });
      var first = !p.touch;
      p.touch = true;
      setPos(p, e.clientX, e.clientY, first && p.alpha < 0.05);
      startLoop();
    });
    /* touchend/cancel: keep the torch lit at the tap point (no hover
       on mobile) until another column is tapped. */
    on(p.el, "focusin", function(e){
      if(p.touch || p.hover || !e.target.matches(":focus-visible")) return;
      p.focus = true;
      var s = sizeCanvas(p.cv); p.w = s.w; p.h = s.h;
      p.tx = p.w / 2; p.ty = p.h / 2;
      if(p.alpha < 0.05){ p.cx = p.tx; p.cy = p.ty; }
      startLoop();
    });
    on(p.el, "focusout", function(){
      p.focus = false;
      startLoop();
    });
  });

  /* ---------------- CTA band: same system, always on ---------------- */
  var ctaBand = document.querySelector(".cta-band");
  var ctaCv = document.querySelector("canvas.cta-dither");
  var cta = null;
  if(ctaBand && ctaCv){
    cta = {
      el: ctaBand, cv: ctaCv, ctx: ctaCv.getContext("2d"),
      pal: PALETTES[ctaCv.getAttribute("data-palette")] || PALETTES.teal,
      seed: parseInt(ctaCv.getAttribute("data-seed"), 10) || 53,
      w: 0, h: 0, visible: !("IntersectionObserver" in window),
      tx: -9999, ty: -9999, cx: -9999, cy: -9999, mouse: 0
    };
    on(ctaBand, "pointermove", function(e){
      var r = ctaBand.getBoundingClientRect();
      cta.tx = e.clientX - r.left;
      cta.ty = e.clientY - r.top;
      if(cta.mouse === 0){ cta.cx = cta.tx; cta.cy = cta.ty; }
      cta.mouse = 1;
      startLoop();
    });
    on(ctaBand, "pointerleave", function(){ cta.mouse = 0; });
    if("IntersectionObserver" in window){
      watcher = new IntersectionObserver(function(entries){
        cta.visible = entries[0].isIntersecting;
        if(cta.visible) startLoop();
      }, { rootMargin: "80px" }); watcher.observe(ctaBand);
    }
  }

  // Cache subpixel coverage for the stationary teal lattice. Only visibility
  // and colour change between frames. Keep the reference's noise and palette.
  let field;
  function prepareField(w,h){
    const W=cta.cv.width,H=cta.cv.height;
    const columns=Math.ceil(w/CELL),rows=Math.ceil(h/CELL);
    const count=columns*rows, seed=cta.seed;
    const image=cta.ctx.createImageData(W,H);
    const surface=new Uint32Array(image.data.buffer);
    const colors=cta.pal.colors.map(rgb=>{
      const [r,g,b]=rgb.match(/\d+/g).map(Number);
      return r|(g<<8)|(b<<16);
    });
    const positions=new Uint32Array(count*25),coverage=new Uint8Array(count*25);
    const start=new Uint32Array(count+1),base=new Float32Array(count);
    const x=new Float32Array(count),y=new Float32Array(count);
    let k=0;
    for(let j=0;j<rows;j++) for(let i=0;i<columns;i++){
      const n=j*columns+i;
      start[n]=k;
      const cx=x[n]=(i+.5)*CELL,cy=y[n]=(j+.5)*CELL;
      const v=Math.min(1,cy/h),edge=Math.abs(cx/w-.5)*2;
      base[n]=.36*Math.pow(1-v,1.5)+.10*Math.pow(edge,3)*(1-v)+.004;
      const px=(cx+(hash(i,j,7919,seed)-.5)*1.5)*DPR;
      const py=(cy+(hash(i,j,104729,seed)-.5)*1.5)*DPR;
      const r=(.82+hash(i,j,1299709,seed)*.20)*DPR;
      for(let yy=Math.max(0,Math.floor(py-r));yy<Math.min(H,py+r);yy++){
        for(let xx=Math.max(0,Math.floor(px-r));xx<Math.min(W,px+r);xx++){
          const dx=xx+.5-px,dy=yy+.5-py;
          const a=Math.min(1,r+.5-Math.sqrt(dx*dx+dy*dy));
          if(a>0){positions[k]=yy*W+xx;coverage[k++]=Math.round(a*255)}
        }
      }
    }
    start[count]=k;
    return {W,H,columns,count,image,surface,colors,positions,coverage,start,base,x,y};
  }
  function renderCta(t){
    const {w,h}=sizeCanvas(cta.cv);
    if(!field||field.W!==cta.cv.width||field.H!==cta.cv.height)field=prepareField(w,h);
    const {columns,count,image,surface,colors,positions,coverage,start,base,x,y}=field;
    const {ctx,cx:mx,cy:my,mouse,seed,pal}=cta;
    surface.fill(0);
    const time=t*SHIMMER_RATE, bucket=Math.floor(time),f=smooth(time-bucket);
    function value(i,j,s){
      const a=hash(i,j,bucket%100003,s);
      return a+(hash(i,j,(bucket+1)%100003,s)-a)*f;
    }
    for(let n=0;n<count;n++){
      let p=base[n];
      if(mouse){
        const dx=x[n]-mx,dy=y[n]-my,d2=dx*dx+dy*dy;
        if(d2<182*182)p+=.52*torchProbability(Math.sqrt(d2))/.64;
      }
      const i=n%columns,j=(n/columns)|0;
      if(p<=.004||value(i,j,seed)>=threshold(Math.min(.64,p)))continue;
      const b=value(i,j,seed+101);
      const rgb=colors[Math.min(23,Math.floor(Math.pow(b,.62)*24))];
      for(let k=start[n];k<start[n+1];k++)surface[positions[k]]=rgb|(coverage[k]<<24);
    }
    ctx.putImageData(image,0,0);
    if(mouse){
      ctx.save();
      ctx.setTransform(DPR,0,0,DPR,0,0);
      ctx.globalCompositeOperation="destination-over";
      drawHalo(ctx,mx,my,155,pal,1);
      ctx.restore();
    }
  }

  /* ---------------- render loop ----------------
     Runs every animation frame while any column is lit or fading,
     or the CTA is on screen — the shimmer continues even with the
     mouse perfectly still. Pauses entirely otherwise. */
  var rafId = null, lastTs = 0;

  function frame(ts){
    rafId = null;
    var dt = lastTs ? Math.min(50, ts - lastTs) : 16.7;
    lastTs = ts;
    var t = ts / 1000;
    var lerpK = 1 - Math.pow(0.8, dt / 16.7);   /* 0.2/frame at 60fps: tight */
    var busy = false;

    plans.forEach(function(p){
      var active = isActive(p);
      if(reduced){
        p.alpha = 0;
        if(active){ p.cx = p.tx; p.cy = p.ty; renderPlan(p, 0); }
        else if(p.alpha === 0) clearPlan(p);
        return;
      }
      /* asymmetric fade: slow premium in (~800ms ease-out),
         fast out (<=300ms); sweeping cross-fades the two columns */
      if(active){
        p.alpha += (1 - p.alpha) * (1 - Math.exp(-dt / 240));
        if(p.alpha > 0.995) p.alpha = 1;
      } else {
        p.alpha *= Math.exp(-dt / 85);
        if(p.alpha < 0.045 || plans.some(q=>q!==p && isActive(q))) p.alpha = 0;
      }
      if(active || p.alpha > 0){
        busy = true;
        p.cx += (p.tx - p.cx) * lerpK;
        p.cy += (p.ty - p.cy) * lerpK;
        renderPlan(p, t);
      } else if(p.alpha === 0 && p.w !== 0){
        clearPlan(p);                     /* back to exact flat */
        p.w = 0;
      }
    });

    if(cta && cta.visible){
      cta.cx += (cta.tx - cta.cx) * lerpK;
      cta.cy += (cta.ty - cta.cy) * lerpK;
      renderCta(reduced ? 0 : t);
      if(!reduced) busy = true;
    }

    if(busy && !reduced) rafId = requestAnimationFrame(frame);
    else lastTs = 0;
  }

  function startLoop(){
    if(rafId === null) rafId = requestAnimationFrame(frame);
  }

  /* Reduced motion: single static frame per surface, no loop.
     Normal: CTA shimmers from load; columns stay flat until entered. */
  startLoop();

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  on(motion,"change",()=>{reduced=motion.matches;startLoop()});
  on(document,"pointerdown",event=>{
    if(!event.target.closest(".plan")){plans.forEach(p=>{p.touch=false;p.focus=false});startLoop()}
  });
  var resizeTimer = null;
  on(window, "resize", function(){
    DPR=Math.min(window.devicePixelRatio||1,1.75);clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){
      plans.forEach(function(p){
        var s = sizeCanvas(p.cv); p.w = s.w; p.h = s.h;
        if(p.focus && !p.hover && !p.touch){
          p.tx = p.w / 2; p.ty = p.h / 2; p.cx = p.tx; p.cy = p.ty;
        }
      });
      startLoop();
    }, 120);
  });

  return ()=>{controller.abort();watcher?.disconnect();clearTimeout(resizeTimer);if(rafId!==null)cancelAnimationFrame(rafId)};
}

