import { Vector3 } from 'three';
import { terrainColor } from './terrain.js';
import { rules } from './rules.js';

const TAU = 2 * Math.PI;
const ink = '#0a182a', ivory = '#fffbe9', amber = '#ffc143', cyan = '#54f7e2';
const holdMs = 430;
const producers = new Set(Object.values(rules).map(rule=>rule.producer).filter(Boolean));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const positioned = p => Number.isFinite(p?.x) && Number.isFinite(p?.z);
const now = () => performance.now();

function layer(canvas,w,h) {
  if (typeof OffscreenCanvas==='function') return new OffscreenCanvas(w,h);
  const bitmap=canvas.ownerDocument.createElement('canvas');
  bitmap.width=w;
  bitmap.height=h;
  return bitmap;
}

// A single texel for each game cell, including the exact passable bridge decks.
// Cache its three fog colors so map updates only copy changed pixels. No terrain
// or enemy information is encoded in the unexplored color.
function makeSurface(canvas, map) {
  const {w, h, tiles, biome} = map;
  const surface=layer(canvas,w,h);
  const ctx = surface.getContext('2d', {alpha:false});
  const frame = ctx.createImageData(w, h);
  const cells = w*h;
  const colors = new Uint8ClampedArray(cells*3*4);
  const palette = Array.from({length:7}, (_,tile)=>terrainColor(biome,tile));
  const tileAt = (x,z) => x<0 || z<0 || x>=w || z>=h ? 3 : tiles[z*w+x];
  for (let z=0; z<h; z++) for (let x=0; x<w; x++) {
    const i = z*w+x;
    const tile = tiles[i], base = palette[tile];
    const north = tileAt(x,z-1), west = tileAt(x-1,z);
    const south = tileAt(x,z+1), east = tileAt(x+1,z);
    let tint = 0x10243b, blend = .19, shade = 0;
    switch (tile) {
      case 1: tint=0xe4c27a; blend=.48; break;
      case 2: tint=0xdcb074; blend=.27; break;
      case 3: {
        const coast = north!==3 || west!==3 || south!==3 || east!==3;
        tint=coast ? 0x4fc3c8 : 0x103f66;
        blend=coast ? .81 : .65;
        break;
      }
      case 4:
        tint=0x383f53; blend=.33;
        shade=(north!==4 || west!==4) ? 25 : (east!==4 || south!==4) ? -19 : 0;
        break;
      case 5: tint=0x104f41; blend=.76; break;
      case 6: tint=0xffcb73; blend=.81; break;
    }
    if (tile!==3 && tile!==4 && (north===4 || west===4)) shade-=19;
    const bits = Math.imul(i ^ map.seed,0x7feb352d);
    const noise = (Math.imul(bits ^ (bits>>>16),0x846ca68b) >>> 28) - 7.5;
    shade += noise*(tile===5 ? 1.66 : .47);
    for (let j=0; j<3; j++) {
      const shift = 16-8*j;
      const uncharted = ((0x112036>>shift)&255)+6*z/h;
      const visible = ((base>>shift)&255)*(1-blend)+((tint>>shift)&255)*blend+shade;
      colors[i*4+j] = uncharted;
      colors[(cells+i)*4+j] = uncharted*.61+visible*.39;
      colors[(2*cells+i)*4+j] = visible;
    }
    colors[i*4+3]=colors[(cells+i)*4+3]=colors[(2*cells+i)*4+3]=255;
  }
  const atlas = new Uint32Array(colors.buffer);
  const pixels = new Uint32Array(frame.data.buffer);
  const previous = new Uint8Array(cells).fill(255);
  function paint(fog) {
    let dirty = false;
    for (let i=0; i<cells; ++i) {
      const state = fog ? fog[i] : 2;
      if (previous[i]===state) continue;
      previous[i]=state;
      pixels[i]=atlas[i+state*cells];
      dirty=true;
    }
    if (dirty) ctx.putImageData(frame, 0, 0);
    return dirty;
  }
  return {surface,paint};
}

function circle(ctx,x,y,r) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,TAU);
}

function diamond(ctx,x,y,r) {
  ctx.beginPath();
  ctx.moveTo(x,y-r);
  ctx.lineTo(x+r,y);
  ctx.lineTo(x,y+r);
  ctx.lineTo(x-r,y);
  ctx.closePath();
}

function trace(ctx,color,width) {
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.stroke();
}

function fill(ctx,color) {
  ctx.fillStyle=color;
  ctx.fill();
}

// North is always -Z. Intersect the four frustum corner rays with the actual
// ground plane, so resizing, rotating and zooming never desync the viewfinder.
function frustum() {
  const corners = Array.from({length:4},()=>new Vector3());
  const far = new Vector3();
  return camera => {
    if (!camera?.projectionMatrixInverse || !camera.matrixWorld) return null;
    camera.updateWorldMatrix?.(true,false);
    for (let i=0; i<4; i++) {
      const x = i===0 || i===3 ? -1 : 1, y = i<2 ? 1 : -1;
      const near = corners[i].set(x,y,-1).unproject(camera);
      far.set(x,y,1).unproject(camera);
      if (Math.abs(near.y-far.y)<1e-7) return null;
      near.lerp(far,near.y/(near.y-far.y));
      if (!positioned(near)) return null;
    }
    return corners;
  };
}

export function createMinimap(canvas, map, onMove, onOrder) {
  const ctx = canvas.getContext('2d',{alpha:false});
  const {surface,paint} = makeSurface(canvas,map);
  const chart=layer(canvas,1,1);
  const paper=chart.getContext('2d',{alpha:false});
  const project = frustum();
  const {w,h} = map;
  const cameraAt = {...(map.camera ?? map.home ?? {x:w/2,z:h/2})};
  const pings = [];
  const events = new WeakSet();
  let width=0, height=0, dpr=0, left=0, top=0, scale=1, u=1;
  let pointer=null, holdTimer=0, disposed=false, dirty=true;
  const px = x => left+x*scale;
  const py = z => top+z*scale;
  function seen(sim,p) {
    if (!positioned(p) || p.x<0 || p.z<0 || p.x>=w || p.z>=h) return 0;
    if (sim.fog) return sim.fog[Math.floor(p.z)*w+Math.floor(p.x)];
    return sim.canSee?.(p.x,p.z)===false ? 0 : 2;
  }
  function known(sim,e) {
    return (e.hp ?? 1)>0 && positioned(e) && (e.team===0 ||
      (e.team===1 && e.visible!==false && seen(sim,e)===2));
  }
  const observer = typeof ResizeObserver==='function'
    ? new ResizeObserver(()=>{dirty=true;}) : null;
  observer?.observe(canvas);

  function resize() {
    const ratio = clamp(globalThis.devicePixelRatio || 1,1.5,2.5);
    if (!dirty && observer && dpr===ratio && width && height) return true;
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    if (!width || !height) return false;
    dirty=false;
    dpr=ratio;
    const x=Math.round(width*dpr), y=Math.round(height*dpr);
    if (canvas.width!==x) canvas.width=x;
    if (canvas.height!==y) canvas.height=y;
    scale=Math.min(width/w,height/h);
    left=(width-w*scale)/2;
    top=(height-h*scale)/2;
    u=clamp(Math.min(w,h)*scale/180,.7,1.48);
    return true;
  }

  function viewfinder(camera) {
    const corners=project(camera?.camera ?? camera);
    if (!corners) return;
    cameraAt.x=(corners[0].x+corners[2].x)/2;
    cameraAt.z=(corners[0].z+corners[2].z)/2;
    ctx.beginPath();
    for (const point of corners) ctx.lineTo(px(point.x),py(point.z));
    ctx.closePath();
    fill(ctx,'rgba(226,248,255,.072)');
    trace(ctx,'rgba(9,27,48,.8)',2.8*u);
    trace(ctx,'#f2faff',1.16*u);
    // A small tab marks the top of the screen on the rotated outline.
    const dx=corners[1].x-corners[0].x, dz=corners[1].z-corners[0].z;
    const k=3.34*u/Math.max(1e-6,Math.hypot(dx,dz));
    const x=px((corners[0].x+corners[1].x)/2);
    const y=py((corners[0].z+corners[1].z)/2);
    ctx.beginPath();
    ctx.moveTo(x-k*dx,y-k*dz);
    ctx.lineTo(x+k*dz,y-k*dx);
    ctx.lineTo(x+k*dx,y+k*dz);
    trace(ctx,ink,1.78*u);
    fill(ctx,ivory);
  }

  function resources(sim) {
    for (const v of sim.veins ?? []) {
      const state=seen(sim,v);
      if (!state || v.amount<=0) continue;
      const x=px(v.x), y=py(v.z);
      const r=(v.amount < .2*v.initial ? 2.6 : 3.55)*u;
      diamond(ctx,x,y,r);
      fill(ctx,state===2 ? '#ffcd35' : '#ba9957');
      trace(ctx,ink,1.14*u);
      ctx.fillStyle=state===2 ? '#fff6a2' : '#ecc779';
      ctx.fillRect(x-.65*u,y-r*.47,1.28*u,r*.62);
    }
    for (const s of sim.sites ?? []) {
      if (!s.captured && !seen(sim,s)) continue;
      const x=px(s.x), y=py(s.z);
      if (s.kind==='wreck') {
        ctx.beginPath();
        ctx.moveTo(x-2*u,y-2*u); ctx.lineTo(x+2*u,y+2*u);
        ctx.moveTo(x+2*u,y-2*u); ctx.lineTo(x-2*u,y+2*u);
        trace(ctx,ink,2.6*u);
        trace(ctx,'#c8cfdc',1.26*u);
        continue;
      }
      if (s.captured && s.kind==='cache') continue;
      if (s.kind==='cache') {
        ctx.fillStyle=ink;
        ctx.fillRect(x-3.4*u,y-3*u,6.8*u,6*u);
        ctx.fillStyle=amber;
        ctx.fillRect(x-2.25*u,y-1.9*u,4.5*u,3.8*u);
        ctx.fillStyle=ink;
        ctx.fillRect(x-.53*u,y-1.95*u,1.06*u,3.9*u);
      } else {
        diamond(ctx,x,y,4.12*u);
        fill(ctx,s.captured ? sim.teamColor || '#2354de' : ink);
        trace(ctx,ink,3.12*u);
        trace(ctx,s.captured ? ivory : cyan,1.43*u);
        if (s.progress>0 && !s.captured) {
          ctx.beginPath();
          ctx.arc(x,y,6.1*u,-Math.PI/2,TAU*s.progress-Math.PI/2);
          trace(ctx,cyan,1.5*u);
        }
      }
    }
  }

  function rally(e) {
    const x=px(e.rally.x), y=py(e.rally.z);
    ctx.beginPath();
    ctx.moveTo(px(e.x),py(e.z));
    ctx.lineTo(x,y);
    ctx.setLineDash([2*u,2.8*u]);
    trace(ctx,'rgba(8,30,46,.72)',2.2*u);
    trace(ctx,cyan,1.06*u);
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x,y-7*u);
    ctx.lineTo(x+5*u,y-5.3*u);
    ctx.lineTo(x,y-3.6*u);
    trace(ctx,ink,2.31*u);
    fill(ctx,cyan);
    trace(ctx,cyan,.79*u);
  }

  function building(e,x,y,color,selected) {
    const min=e.kind==='hq' ? 8 : e.kind==='wall' ? 1.8 : 4.75;
    const bw=Math.max(min*u,(e.w || 1)*scale), bh=Math.max(min*u,(e.d || 1)*scale);
    const a=x-bw/2, b=y-bh/2;
    if (selected) {
      ctx.strokeStyle='#abfff0';
      ctx.lineWidth=1.52*u;
      ctx.strokeRect(a-1.82*u,b-1.82*u,bw+3.64*u,bh+3.64*u);
    }
    ctx.fillStyle=ink;
    ctx.fillRect(a-u,b-u,bw+2*u,bh+2*u);
    ctx.fillStyle=color;
    ctx.fillRect(a,b,bw,bh);
    if (bh>4*u) {
      ctx.fillStyle='rgba(255,255,255,.24)';
      ctx.fillRect(a,b,bw,.98*u);
      ctx.fillStyle='rgba(4,16,38,.32)';
      ctx.fillRect(a,b+bh-u,bw,u);
    }
    if (e.build<1) {
      ctx.fillStyle='rgba(12,27,49,.66)';
      ctx.fillRect(a,b,bw,bh*(1-e.build));
      ctx.fillStyle=amber;
      ctx.fillRect(a,b+bh-u,bw*e.build,u);
    } else if (e.kind==='hq') {
      ctx.beginPath();
      const mark=Math.min(bw,bh)*.149;
      for (const s of [-1,1]) {
        ctx.moveTo(x+(s-.78)*mark,y+1.29*mark);
        ctx.lineTo(x+(s+.78)*mark,y-1.29*mark);
      }
      trace(ctx,ivory,mark);
    } else if (producers.has(e.kind)) {
      const mark=Math.min(bw,bh)*.221;
      ctx.beginPath();
      ctx.moveTo(x-mark,y+.41*mark);
      ctx.lineTo(x,y-.37*mark);
      ctx.lineTo(x+mark,y+.41*mark);
      trace(ctx,ivory,Math.max(.95*u,.61*mark));
    }
    if (e.queue?.length && e.team===0) {
      circle(ctx,a+bw,b,2.07*u);
      fill(ctx,amber);
      trace(ctx,ink,.91*u);
    }
  }

  function objective(sim) {
    const f=sim.focus;
    if (!positioned(f) || (f.team===1 && !known(sim,f))) return;
    const x=px(f.x), y=py(f.z);
    const phase=((sim.time || 0)*.68)%1;
    if (f.building) {
      const dx=Math.max(4*u,(f.w||1)*.5*scale)+2.9*u;
      const dy=Math.max(4*u,(f.d||1)*.5*scale)+2.9*u;
      const arm=3.1*u+1.8*u*Math.sin(phase*Math.PI);
      ctx.beginPath();
      for (const a of [-1,1]) for (const b of [-1,1]) {
        ctx.moveTo(x+a*(dx-arm),y+b*dy);
        ctx.lineTo(x+a*dx,y+b*dy);
        ctx.lineTo(x+a*dx,y+b*(dy-arm));
      }
    } else {
      diamond(ctx,x,y,(8+phase*6)*u);
      ctx.globalAlpha=.72*(1-phase);
      trace(ctx,'#ffe48f',1.28*u);
      ctx.globalAlpha=1;
      diamond(ctx,x,y,7.5*u);
    }
    trace(ctx,ink,3.37*u);
    trace(ctx,amber,1.87*u);
  }

  function forces(sim,selected) {
    // Objective brackets belong over the bases but under nearby unit markers.
    const friend = sim.teamColor || '#2354de', hostile = sim.enemyColor || '#f74052';
    const entities=sim.entities ?? [];
    for (const e of entities) {
      if (!e.building || !known(sim,e)) continue;
      const chosen=e.team===0 && selected?.has(e.id);
      if (chosen && positioned(e.rally)) rally(e);
      building(e,px(e.x),py(e.z),e.team===0 ? friend : hostile,chosen);
    }
    objective(sim);
    for (const chosen of [false,true]) for (const e of entities) {
      if (e.building || chosen!==Boolean(e.team===0 && selected?.has(e.id)) || !known(sim,e)) continue;
      const own=e.team===0, x=px(e.x), y=py(e.z);
      const r=clamp((e.r || .5)*scale,2*u,3.33*u);
      if (chosen) {
        circle(ctx,x,y,r+1.71*u);
        trace(ctx,ink,2.39*u);
        trace(ctx,'#aaffed',1.33*u);
      }
      if (e.air) {
        const dx=Math.sin(e.yaw || 0)*r, dy=Math.cos(e.yaw || 0)*r;
        ctx.beginPath();
        ctx.moveTo(x+dx*1.65,y+dy*1.65);
        ctx.lineTo(x-dx*1.1+dy*1.25,y-dy*1.1-dx*1.25);
        ctx.lineTo(x-dx*.51,y-dy*.51);
        ctx.lineTo(x-dx*1.1-dy*1.25,y-dy*1.1+dx*1.25);
        ctx.closePath();
      } else if (!own) {
        ctx.beginPath();
        ctx.moveTo(x,y-r*1.54);
        ctx.lineTo(x+r*1.38,y+r*1.09);
        ctx.lineTo(x-r*1.38,y+r*1.09);
        ctx.closePath();
      } else circle(ctx,x,y,r);
      fill(ctx,own ? friend : hostile);
      trace(ctx,own ? ink : '#5c1425',1.02*u);
    }
  }

  function ping(x,z,color=cyan) {
    if (disposed || !Number.isFinite(x) || !Number.isFinite(z)) return;
    const start=now();
    if (pings.some(p=>p.color===color && start-p.start<125 && Math.hypot(x-p.x,z-p.z)<1)) return;
    if (pings.length>=5) pings.shift();
    pings.push({x,z,color,start});
  }

  function cues(sim) {
    for (const e of sim.events ?? []) {
      if ((e.type!=='ping' && e.type!=='move') || e.team===1 || events.has(e)) continue;
      events.add(e);
      ping(e.x,e.z,e.type==='ping' ? amber : cyan);
    }
    const time=now();
    for (let i=pings.length-1;i>=0;--i) {
      const p=pings[i], age=(time-p.start)/780;
      if (age>=1) {pings.splice(i,1);continue;}
      ctx.globalAlpha=1-age;
      circle(ctx,px(p.x),py(p.z),(3+age*12)*u);
      trace(ctx,ink,3*u);
      trace(ctx,p.color,1.65*u);
    }
    ctx.globalAlpha=1;
    if (pointer?.mode==='hold') {
      ctx.beginPath();
      ctx.arc(px(pointer.x),py(pointer.z),8*u,-Math.PI/2,
        -Math.PI/2+TAU*Math.min(1,(time-pointer.start)/holdMs));
      trace(ctx,cyan,2.4*u);
    }
  }

  // Resample terrain and draw the grid only on a visibility change or resize.
  // The high-DPI chart then blits 1:1 beneath the moving camera and markers.
  function drawChart() {
    if (chart.width!==canvas.width) chart.width=canvas.width;
    if (chart.height!==canvas.height) chart.height=canvas.height;
    paper.setTransform(chart.width/width,0,0,chart.height/height,0,0);
    paper.fillStyle='#0e1b2e';
    paper.fillRect(0,0,width,height);
    paper.drawImage(surface,left,top,w*scale,h*scale);
    paper.beginPath();
    const spacing=Math.max(10,Math.ceil(20/scale/5)*5);
    for (let x=spacing; x<w; x+=spacing) {
      paper.moveTo(px(x),top); paper.lineTo(px(x),py(h));
    }
    for (let z=spacing; z<h; z+=spacing) {
      paper.moveTo(left,py(z)); paper.lineTo(px(w),py(z));
    }
    trace(paper,'rgba(191,228,251,.092)',.78);
    paper.fillStyle='rgba(193,224,243,.19)';
    for (let x=spacing; x<w; x+=spacing) for(let z=spacing; z<h; z+=spacing) {
      paper.fillRect(px(x)-.64*u,py(z)-.64*u,1.28*u,1.28*u);
    }
  }

  function update(sim,camera,selectedIds) {
    if (disposed || !resize()) return;
    if (paint(sim.fog) || chart.width!==canvas.width || chart.height!==canvas.height) drawChart();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.drawImage(chart,0,0);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    ctx.save();
    ctx.lineCap=ctx.lineJoin='round';
    ctx.beginPath();
    ctx.rect(left,top,w*scale,h*scale);
    ctx.clip();
    viewfinder(camera);
    resources(sim);
    forces(sim,selectedIds);
    cues(sim);
    ctx.restore();
  }

  // Capture a drag even when the pointer leaves the widget. The conversion uses
  // the same contain transform as the chart, independent of browser zoom and DPR.
  function point(e) {
    const rect=canvas.getBoundingClientRect();
    return {
      x:clamp(((e.clientX-rect.left)*width/rect.width-left)/scale,0,w-1e-4),
      z:clamp(((e.clientY-rect.top)*height/rect.height-top)/scale,0,h-1e-4)
    };
  }
  function order(p,append=false) {
    const result=onOrder?.(p.x,p.z,append);
    if (result!==false && result?.ok!==false) ping(p.x,p.z);
  }
  function consume(e) {
    e.preventDefault();
    e.stopPropagation();
  }
  function cancel(e) {
    if (e?.pointerId!=null && pointer?.id!==e.pointerId) return;
    clearTimeout(holdTimer);
    const id=pointer?.id;
    pointer=null;
    if (id!=null && canvas.hasPointerCapture?.(id)) canvas.releasePointerCapture(id);
  }
  function press(e) {
    if (pointer || e.isPrimary===false || (e.button!==0 && e.button!==2) || !resize()) return;
    consume(e);
    const p=point(e);
    canvas.setPointerCapture?.(e.pointerId);
    pointer={...p,id:e.pointerId,clientX:e.clientX,clientY:e.clientY,start:now(),mode:'navigate'};
    if (e.button===2) {
      pointer.mode='issued';
      if (onOrder) order(p,e.shiftKey);
    } else if (e.pointerType==='touch' && onOrder) {
      pointer.mode='hold';
      holdTimer=setTimeout(()=>{
        if (pointer?.mode!=='hold') return;
        pointer.mode='issued';
        order(pointer);
      },holdMs);
    } else onMove?.(p.x,p.z);
  }
  function drag(e) {
    if (pointer?.id!==e.pointerId) return;
    consume(e);
    if (pointer.mode==='issued') return;
    if (pointer.mode==='hold') {
      if (Math.hypot(e.clientX-pointer.clientX,e.clientY-pointer.clientY)<6) return;
      clearTimeout(holdTimer);
      pointer.mode='navigate';
    }
    const p=point(e);
    onMove?.(p.x,p.z);
  }
  function release(e) {
    if (pointer?.id!==e.pointerId) return;
    consume(e);
    const tap=pointer.mode==='hold';
    cancel();
    if (tap) {
      const p=point(e);
      onMove?.(p.x,p.z);
    }
  }
  function key(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const step=(e.shiftKey ? .16 : .055)*Math.min(w,h);
    const next={...cameraAt};
    switch(e.key) {
      case 'ArrowLeft': next.x-=step; break;
      case 'ArrowRight': next.x+=step; break;
      case 'ArrowUp': next.z-=step; break;
      case 'ArrowDown': next.z+=step; break;
      case 'Home': Object.assign(next,map.home);break;
      default:return;
    }
    consume(e);
    onMove?.(clamp(next.x,0,w-1e-4),clamp(next.z,0,h-1e-4));
  }

  const listeners={
    pointerdown:press,pointermove:drag,pointerup:release,pointercancel:cancel,
    lostpointercapture:cancel,contextmenu:consume,keydown:key,blur:cancel
  };
  for (const [type,fn] of Object.entries(listeners)) canvas.addEventListener(type,fn);
  globalThis.addEventListener?.('blur',cancel);
  const oldTouch=canvas.style.touchAction, oldCursor=canvas.style.cursor;
  canvas.style.touchAction='none';
  canvas.style.cursor='crosshair';
  const added=[];
  for (const [attr,value] of Object.entries({
    tabindex:'0','aria-label':'전술 지도',
    'aria-description':'클릭하거나 끌어 화면 이동. 방향키로 이동하고 Home 키로 본부로 돌아갑니다.'+
      (onOrder ? ' 우클릭하거나 길게 눌러 명령합니다.' : '')
  })) if (!canvas.hasAttribute(attr)) {
    canvas.setAttribute(attr,value);
    added.push(attr);
  }
  function dispose() {
    if (disposed) return;
    disposed=true;
    cancel();
    observer?.disconnect();
    for (const [type,fn] of Object.entries(listeners)) canvas.removeEventListener(type,fn);
    globalThis.removeEventListener?.('blur',cancel);
    canvas.style.touchAction=oldTouch;
    canvas.style.cursor=oldCursor;
    for (const key of added) canvas.removeAttribute(key);
    chart.width=chart.height=surface.width=surface.height=1;
    pings.length=0;
  }
  return {update,ping,dispose};
}
