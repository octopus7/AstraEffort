import * as THREE from 'three';

// The Copper Wing Guild • village contract board
export const view = [0.38, 0.245, 1];

const TAU = 2 * Math.PI;
const { sin, cos, abs, pow, max, min } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a,b,t) => a + (b-a)*t;
const mix3 = (a,b,t) => a.clone().lerp(b,t);
const rgb = (c,gain=1) => new THREE.Color(c).multiplyScalar(gain);
const clamp = x => max(0,min(1,x));
function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return seed/4294967296;
  };
}

function paint(w,h,draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function timberGrain() {
  const rand = seeded(7155);
  const tex = paint(1024,512,c => {
    c.fillStyle='#f6e7ce';
    c.fillRect(0,0,1024,512);
    const knots = [[176,74],[593,186],[821,357],[305,431]];
    function grain(x,y) {
      let t = y + 4*sin(y/28+x/77) + 3*sin(y/52+x/47) + 6*cos(x/140-y/40);
      for (const [cx,cy] of knots) {
        const d = (x-cx)/68, a = (y-cy)/28;
        t += 22*Math.exp(-d*d-a*a)*(a<0 ? -1:1);
      }
      return t;
    }
    for(let i=0;i<340;i++) {
      const x0 = -150+1174*rand(), y = 512*rand(), l = 33+335*rand(), b = 1+8*pow(rand(),3);
      c.fillStyle = rand()<0.39 ? 'rgba(255,255,254,.82)' : rand()<0.7 ? 'rgba(133,75,44,.25)':'rgba(116,52,30,.46)';
      c.beginPath();
      for(let j=0;j<=20;j++){
        const x=x0+l*j/20;
        c.lineTo(x,grain(x,y) + .6*sin(x*.16));
      }
      for(let j=20;j>=0;j--){
        const x=x0+l*j/20;
        c.lineTo(x,grain(x,y)+b*sin(j*Math.PI/20));
      }
      c.fill();
    }
    for (const [x,y] of knots) {
      c.save();
      c.translate(x,y);
      c.rotate(-.1);
      for (const [rx,ry,clr] of [[49,14,'#e0b393'],[43,11,'#fff4df'],[35,9,'#dfa983'],[24,8,'#f9dec3'],[17,6,'#a96b4b']]) {
        c.beginPath(); c.ellipse(0,0,rx,ry,0,0,TAU);
        c.fillStyle=clr; c.fill();
      }
      c.restore();
    }
  });
  tex.wrapT = tex.wrapS = THREE.RepeatWrapping;
  tex.name = 'Long cut chestnut grain and knots';
  return tex;
}

// Cut-block illustrations in the guild's three inks. Coordinates on a 600 × 800 sheet.
function broadside(kind) {
  const rand=seeded(988-41*kind);
  const tex=paint(768,1024,c=>{
    c.scale(1.28,1.28);
    c.lineJoin='round'; c.lineCap='round';
    const ink=['#44212a','#37203c','#25282a'][kind];
    const russet=kind===0 ? '#9d3726':'#834432';
    function shape(d,f,s=ink,w=8) {
      const p = typeof d==='string' ? new Path2D(d) : d;
      if (f) { c.fillStyle=f; c.fill(p); }
      if (s) { c.strokeStyle=s; c.lineWidth=w; c.stroke(p); }
    }
    function ellipse(x,y,a,b,f,s=null,w=6) {
      const p=new Path2D(); p.ellipse(x,y,a,b,0,0,TAU);
      shape(p,f,s,w);
    }
    function grad(a,b,from,to) {
      const g=c.createLinearGradient(0,a,0,b);
      g.addColorStop(0,from); g.addColorStop(1,to); return g;
    }
    function reflect(fn) {
      fn(); c.save(); c.translate(600,0); c.scale(-1,1); fn(); c.restore();
    }
    function star(x,y,r,f,s,w=5,n=5) {
      const p=new Path2D();
      for(let j=0;j<n*2;j++) {
        const a=j*Math.PI/n, l=j%2 ? .49*r:r;
        p.lineTo(x+sin(a)*l,y-cos(a)*l);
      }
      p.closePath(); shape(p,f,s,w);
    }
    const paper = c.createRadialGradient(239,320,110,300,386,505);
    paper.addColorStop(0,['#fff3cb','#fae5bf','#fff1bf'][kind]);
    paper.addColorStop(.78,['#ffdd98','#eab975','#f1c97f'][kind]);
    paper.addColorStop(.94,'#d5934f'); paper.addColorStop(1,'#9b5733');
    c.fillStyle=paper; c.fillRect(0,0,600,800);
    for(const [x,y] of [[0,0],[600,0],[0,800],[600,800]]) {
      const g=c.createLinearGradient(x,y,x?550:50,y);
      g.addColorStop(0,'rgba(144,69,33,.37)');g.addColorStop(1,'rgba(166,73,31,0)');
      c.fillStyle=g; c.fillRect(x?550:0,y?400:0,50,400);
    }
    c.globalAlpha=.10;
    for(let i=0;i<300;i++) {
      ellipse(rand()*600,rand()*800,rand()*23,rand()*16,rand()>.6?'#b16e29':'#fff4bf');
    }
    c.globalAlpha=.68;
    shape('M38 99 L90 47 506 46 562 98 563 682 510 737 92 739 39 686Z',null,russet,5);
    shape('M48 108 L97 58 499 57 551 107 552 676 504 726 99 728 49 678Z',null,russet,2);
    reflect(()=>{
      shape('M33 107 L34 46 97 45 M32 677 L32 742 94 742',null,russet,6);
      shape('M51 60 L72 61 51 82 Z M50 728 L71 728 50 704 Z',russet,null);
      shape('M34 324 L47 366 33 405 18 366 Z',russet,null);
    });
    c.globalAlpha=1;
    // Heraldic difficulty marks, foliate flourishes and the reward strip.
    reflect(()=>{
      shape('M64 121 Q110 128 127 102 Q130 131 102 139 L156 137 173 151 101 155 Z',russet,null);
      shape('M113 111 L86 109 93 92Z',russet,null);
      shape('M79 183 Q137 160 186 161 M81 550 Q108 576 181 570',null,russet,5);
    });
    const count=[5,3,3][kind];
    for(let i=0;i<count;i++){
      const d=i-(count-1)/2;
      star(300+d*55,118+abs(d)*8, d===0?37:28,'#df8a27',russet,6);
    }
    ellipse(300,365,207,193,'rgba(165,87,38,.12)',russet,5);
    ellipse(300,365,196,182,null,russet,2);
    for(let i=0;i<52;i++) {
      const a=i*TAU/52, k=1.04+rand()*.10;
      shape('M'+(300+209*sin(a))+' '+(365+196*cos(a))+' L'+(300+k*209*sin(a))+' '+(365+k*196*cos(a)),null,'#b57242',i%2===0?4:2);
    }

    if(kind===0) {
      // Emberback, a tusked mountain oni with a ring through the snout.
      reflect(()=>{
        shape('M218 346 Q87 299 80 164 Q127 243 221 239 L272 300 Z',grad(175,314,'#fff3b0','#df8437'),ink,15);
        shape('M89 199 Q117 271 206 276 L237 303 Q126 289 89 199', '#ac4c2d',null);
        shape('M139 246 L128 265 M173 259 L159 292 M201 270 L191 304',null,ink,6);
        shape('M195 346 L78 319 120 378 107 379 Q138 419 201 421', '#ad3627',ink,12);
        shape('M116 342 L176 361 175 390Z',ink,null);
      });
      shape('M300 171 L337 221 382 200 373 246 Q441 277 442 363 L467 423 437 411 445 473 423 461 397 505 302 548 211 511 174 468 152 480 163 422 130 437 153 366 Q144 289 218 249 L201 211 258 223 Z',grad(216,505,'#f5632e','#9c2630'),ink,15);
      shape('M245 278 L300 240 358 274 299 257Z','#ffaf50',null);
      shape('M276 287 L300 274 325 291 302 283Z',ink,null);
      reflect(()=>{
        shape('M157 297 Q227 298 289 356 Q211 428 176 354 L148 343 174 339Z',ink,ink,8);
        shape('M196 335 L258 357 Q208 378 196 335Z','#fff9a4',null);
        shape('M170 302 Q204 277 282 335 Q232 318 170 302Z','#ffb953',null);
        shape('M166 390 L217 395 197 408 248 419 191 427Z','#712136',null);
        shape('M174 399 L201 403 M202 413 L215 416',null,ink,4);
      });
      shape('M190 441 Q295 388 410 441 L375 498 302 523 219 498 Z','#d34a2c',ink,9);
      shape('M202 433 Q300 405 398 433 Q308 520 202 433Z',ink,ink,9);
      reflect(()=>{
        shape('M241 455 Q189 455 173 398 Q149 464 224 482Z','#fff3bd',ink,10);
        shape('M260 470 L270 448 282 475 Z','#fff3bd',null);
        shape('M247 390 Q274 358 300 366 L300 428 267 425 Q213 418 247 390Z','#f58248',null);
      });
      shape('M301 361 Q356 361 368 405 Q356 434 301 425 Q247 435 232 407 Q239 363 301 361Z',grad(371,421,'#ff9747','#bf4436'),ink,11);
      reflect(()=>{ellipse(270,399,12,16,ink);});
      shape('M286 412 A23 23 0 1 0 314 412',null,ink,22);
      shape('M286 412 A23 23 0 1 0 314 412',null,'#ffc231',13);
      shape('M282 431 Q286 443 297 446',null,'#fff571',5);
      shape('M269 497 L299 505 326 497',null,ink,7);
    } else if(kind===1) {
      // Duskwheeler, all ears and little fangs.
      reflect(()=>{
        shape('M237 319 Q129 190 61 231 Q95 280 56 349 L78 336 Q86 411 64 436 Q143 390 154 467 Q181 429 221 470 L271 394Z',grad(254,452,'#322844','#6c4978'),ink,13);
        shape('M207 365 Q133 311 86 248 Q130 369 99 407 Q144 380 163 431 Q158 352 123 308 Q180 350 182 425 L225 418Z','#a776ae',null);
        shape('M244 339 L190 325 Q149 259 189 172 L286 287Z','#735595',ink,13);
        shape('M192 208 L252 291 216 314Z','#e58e70',ink,7);
      });
      shape('M300 299 Q394 299 406 411 L388 396 382 463 361 456 338 502 300 544 262 502 239 456 218 463 212 396 194 411 Q206 299 300 299Z',grad(316,483,'#372449','#8b66b2'),ink,13);
      shape('M300 222 L326 262 358 245 356 289 Q409 309 411 395 L382 379 393 411 348 398 301 464 251 401 208 413 217 382 187 394 Q189 314 244 289 L236 244 277 263Z',grad(246,437,'#9c79ce','#503668'),ink,12);
      reflect(()=>{
        shape('M217 326 L280 345 Q284 388 234 364Z','#76fdda',ink,11);
        shape('M252 339 L253 359',null,ink,8);
        shape('M239 298 L276 318',null,ink,9);
        shape('M186 469 Q211 444 245 453 L250 482 224 479 230 496 211 491 211 503 186 494Z','#e09d5c',ink,8);
      });
      shape('M282 368 L300 362 318 368 300 386Z','#df8793',ink,7);
      shape('M256 389 Q302 400 345 390 L308 425 288 425Z',ink,ink,6);
      reflect(()=>{ shape('M270 394 L278 422 287 394Z','#fff5bd',null); });
      star(302,291,21,'#f0bc53',ink,4,4);
    } else {
      // Tallow Jack, the one-eyed tree thief.
      shape('M175 456 L164 520 240 500 257 537 320 520 404 533 392 484 446 457 398 421Z','#aa3a30',ink,14);
      reflect(()=>{
        shape('M219 349 Q114 320 62 243 Q78 422 189 430Z','#92ad4f',ink,14);
        shape('M188 369 L97 306 Q116 384 193 401Z','#b36e40',ink,7);
      });
      shape('M300 235 Q450 237 428 389 L381 432 362 473 Q299 503 238 472 L210 431 170 390 Q150 236 300 235Z',grad(298,475,'#9cb842','#548552'),ink,13);
      shape('M173 313 Q173 177 336 194 L465 239 405 272 433 323 Q301 283 173 313Z','#b74326',ink,13);
      shape('M178 282 Q297 219 420 282 L439 317 Q292 280 164 320Z','#e77d31',ink,10);
      shape('M180 325 L271 352 Q210 424 180 325Z','#ffe441',ink,13);
      ellipse(226,352,9,16,ink);
      shape('M325 332 L418 328 Q394 423 339 382Z',ink,ink,9);
      shape('M260 304 L420 378',null,ink,16);
      shape('M298 329 L253 392 306 401', '#acc456',ink,9);
      shape('M236 421 Q313 444 392 396 Q317 477 236 421Z',ink,ink,9);
      shape('M335 434 L359 403 363 426Z','#ffe985',ink,5);
      shape('M201 405 L219 386 M217 412 L230 399 M292 461 L318 456',null,ink,5);
      ellipse(130,412,19,28,null,ink,16);
      ellipse(130,412,19,28,null,'#ffc234',8);
      star(276,243,22,'#ffce60',ink,6,4);
    }
    // The reward is counted in stamped sun coins.
    shape('M69 604 L90 582 510 583 533 601 515 614 91 616Z',russet,null);
    reflect(()=>{
      shape('M88 652 L170 650 M100 666 L157 665 M122 681 L166 680',null,russet,7);
      shape('M201 705 L399 705',null,russet,4);
    });
    for (const [x,y,r] of [[235,659,28],[365,659,28],[300,656,35]]){
      ellipse(x,y,r,r,'#e49227',ink,6);
      ellipse(x-2,y-3,r*.8,r*.8,'#ffce57',russet,4);
      star(x-2,y-2,r*.55,russet,null,0,4);
    }
    c.globalAlpha=.12;
    for(let i=0;i<90;i++){
      const x=rand()*600, y=rand()*800;
      c.fillStyle = '#ffecb0';
      c.fillRect(x,y,rand()*37,rand()*2.7);
    }
    c.globalAlpha=.10;
    shape('M33 35 L493 718 92 206Z M125 735 L383 79 176 562Z','#fff2ca',null);
  });
  tex.name=['Emberback linocut','Duskwheeler linocut','Tallow Jack linocut'][kind];
  return tex;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Copper Wing • village bounty board';
  const rand = seeded(54289);
  const batches = new Map();
  function finish(name, roughness,metalness=0,map=null) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true,side:THREE.DoubleSide});
    const b = {mat,p:[],uv:[],color:[],indices:[]};
    batches.set(name,b);
    return b;
  }
  const wood=finish('Chestnut • oiled face grain',.69,0,timberGrain());
  const tile=finish('Kingfisher • glazed blue shingles',.46,.08);
  const brass=finish('Brushed antique brass',.36,.64);
  const steel=finish('Hammered midnight iron',.42,.52);
  const bone=finish('Guild crest • carved ivory inlay',.52,.04);
  const ink=finish('Inset shadows and cut end grain',.85);
  const shellac=finish('Crimson sealing wax',.35,.07);
  const silk=finish('Oxblood ribbon tails',.63);
  const verso=finish('Unprinted ochre vellum',.86);
  const posters=[0,1,2].map((i)=>finish(['Emberback • five suns','Duskwheeler • three suns','Tallow Jack • three suns'][i],.84,0,broadside(i)));
  const cherry='#b56639', amber='#d28a44', gold='#f6b34b', lemon='#ffdb79', bronze='#a7602e';
  const iron='#405066', steelEdge='#6b7b8b', nearBlack='#202335', inlay='#103749';
  const nZ=V(0,0,1), nX=V(1,0,0), nY=V(0,1,0);
  const unit = [[0,0],[1,0],[1,1],[0,1]];
  function point(b,p,col,uv) {
    const k=b.p.length/3;
    b.p.push(p.x,p.y,p.z);
    b.uv.push(uv[0],uv[1]);
    b.color.push(col.r,col.g,col.b);
    return k;
  }
  function face(b,ps,col,uv=unit) {
    const k=b.p.length/3;
    const single=!Array.isArray(col);
    for(let i=0;i<ps.length;i++) point(b,ps[i],single?col:col[i],uv[i]);
    b.indices.push(k,k+1,k+2);
    if(ps.length===4)b.indices.push(k,k+2,k+3);
  }
  function grid(b,nu,nv,fn,flip=false) {
    const k=b.p.length/3;
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv;
      const [p,col,s=u,t=v]=fn(u,v,i,j);
      const a=point(b,p,col,[s,t]);
      if(i&&j) {
        const d=a-nu-1;
        if(flip) b.indices.push(d-1,a,d,d-1,a-1,a);
        else b.indices.push(d-1,d,a,d-1,a,a-1);
      }
    }
    return k;
  }
  // Raised carved silhouettes, including partially rounded and chamfered profiles.
  function carve(b,path,z,depth,bevel,color){
    const outline=new THREE.Shape(path.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1});
    const p=g.getAttribute('position'), n=g.getAttribute('normal');
    const k=b.p.length/3;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i);
      point(b,V(x,y,z+p.getZ(i)),rgb(color,1+.23*n.getY(i)-.1*n.getX(i)),[x*.53,y*.54]);
      b.indices.push(k+i);
    }
    g.dispose();
  }
  function axes(axis,up) {
    const u=new THREE.Vector3().crossVectors(up,axis).normalize();
    const v=new THREE.Vector3().crossVectors(axis,u).normalize();
    return [u,v];
  }
  function bridge(b,a,d,colA,colB=colA) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      face(b,[a[i],a[j],d[j],d[i]],[colA,colA,colB,colB]);
    }
  }
  function cap(b,ring,col,reverse) {
    for(let i=2;i<ring.length;i++) {
      face(b,reverse?[ring[0],ring[i],ring[i-1]]:[ring[0],ring[i-1],ring[i]],col);
    }
  }
  // A lathed ferrule, rivet or round badge. Radii are measured in local units.
  function turn(b,p,axis,r,profile,clr,n=16,phase=0,wave=0) {
    const [u,v]=axes(axis,abs(axis.y)>.9?nZ:nY);
    let last,col;
    for(let j=0;j<profile.length;j++){
      const [z,size,gain=1]=profile[j];
      const origin=p.clone().addScaledVector(axis,z);
      const now=[];
      for(let i=0;i<n;i++) {
        const a=TAU*i/n+phase;
        const s=r*size*(1+wave*(cos(a*7)+.6*sin(a*11)));
        now.push(origin.clone().addScaledVector(u,cos(a)*s).addScaledVector(v,sin(a)*s));
      }
      const paint=rgb(clr,gain);
      if (last) bridge(b,last,now,col,paint);
      else cap(b,now,paint,true);
      last=now; col=paint;
    }
    cap(b,last,col,false);
  }
  function stud(p,axis,r,clr=lemon,b=brass,n=10){
    turn(b,p,axis,r,[[0,1,.72],[.24*r,1,1.12],[.58*r,.72,1.07],[.73*r,.34,1.05]],clr,n,.22);
  }
  // Ring sections along a hewn beam. A crown function can set camber and taper.
  function beam(b,a,d,w,h,bevel,clr,sections=6,adjust=null,up=nZ) {
    const dir=d.clone().sub(a).normalize(), len=a.distanceTo(d);
    const [u,v]=axes(dir,up);
    const start=rand()*.19, phase=TAU*rand(), run=.25+rand()*.7;
    let last,old,previous;
    for(let k=0;k<=sections;k++) {
      const t=k/sections;
      const center=mix3(a,d,t);
      const raw=b===wood;
      if(raw) center.addScaledVector(u,.0037*sin(phase+t*6)).addScaledVector(v,.0015*sin(phase+9*t));
      const [scaleW,scaleH,light]=adjust?adjust(t,center):[1,1,1];
      const x=w*.5*scaleW, y=h*.5*scaleH;
      const f=min(bevel,x*.79,y*.79);
      const ring=[[x,y-f],[x-f,y],[-x+f,y],[-x,y-f],[-x,-y+f],[-x+f,-y],[x-f,-y],[x,-y+f]].map(([s,q])=>center.clone().addScaledVector(u,s).addScaledVector(v,q));
      const lum=light*(raw? .96+.05*sin(t*8+phase):1);
      const uCoord=start+t*len*.385;
      if(last){
        let yy=run;
        for(let j=0;j<8;j++){
          const e=(j+1)%8;
          const hi= j%2===0?1.23:1;
          const nextY=yy+ring[j].distanceTo(ring[e])*.84;
          face(b,[last[j],last[e],ring[e],ring[j]],[rgb(clr,hi*old),rgb(clr,hi*old),rgb(clr,hi*lum),rgb(clr,hi*lum)],[[previous,yy],[previous,nextY],[uCoord,nextY],[uCoord,yy]]);
          yy=nextY;
        }
      }
      if(!k||k===sections) cap(raw?ink:b,ring,rgb(clr,.69*lum),!k);
      last=ring; old=lum; previous=uCoord;
    }
  }

  // Recessed tongue and groove backing, first read from either side.
  beam(wood,V(-1.076,1.425,-.029),V(1.076,1.425,-.029),1.29,.045,.008,'#512d26');
  for(let i=0;i<6;i++) {
    const y=.883+.217*i;
    beam(wood,V(-1.053,y,-.013),V(1.053,y+.002*(i%3-1),-.013),.215,.108,.012,
      ['#8d4931','#a25c37','#9e5532','#ad5e35','#995436','#8b4933'][i],12,
      (t,p)=>[1+.009*sin(11*t+i),1,(.95+.05*cos(15*t))*(.63+.37*min(1,t*8,(1-t)*8))]);
  }
  // Hand-pegged rear brace.
  beam(wood,V(-.984,.794,-.105),V(.978,2.057,-.105),.142,.081,.018,cherry,10);
  for(const s of [-1,1]){
    beam(wood,V(.122*s,1.345-(s-1)*.075,-.107),V(.977*s,1.432-.616*s,-.107),.139,.08,.018,'#b36335',6);
    for(const y of [.915,1.949]) {
      stud(V(s*.8,y,-.149),V(0,0,-1),.035,bronze,brass,8);
    }
  }
  stud(V(0,1.426,-.15),V(0,0,-1),.044,lemon);
  // Two pairs of tie rails, and angled corbels under the shelf.
  for(const s of [1,-1]){
    for(const [y,w,c] of [[.731,.164,amber],[2.096,.161,cherry]]){
      const z=.105*s;
      beam(wood,V(-1.228,y,z),V(1.228,y,z),w,.152,.024,c,16,
        (t,p)=>{p.y+=.014*pow(t*2-1,2);return [1+.042*cos(13*t),1,.92-.20*cos(5.9*t)];});
    }
  }
  for(const s of [1,-1]){
    const x=s*1.087;
    // Low, splayed timbers set into blue-steel shoes.
    const foot=1.116*s;
    beam(wood,V(foot,.058,0),V(x,2.337,0),.242,.311,.027,'#bf6e37',15,
      (t,p)=>[1-.075*sin(t*5),1-.045*sin(t*7),.76+.24*sin(t*2.9)]);
    beam(steel,V(foot,.005,0),V(foot,.24,0),.322,.391,.041,iron,4,
      (t,p)=>[1.13-.24*t,1.11-.18*t,.72+.28*t]);
    for(const [y,w,d,clr,b] of [[.035,.378,.445,steelEdge,steel],[.215,.326,.392,gold,brass],[.265,.289,.361,iron,steel]]){
      beam(b,V(foot,y-.025,0),V(foot,y+.025,0),w,d,.04,clr,2,
        (t,p)=>[1-.05*abs(2*t-1),1-.05*abs(2*t-1),1]);
    }
    for(const j of [-1,1]){
      stud(V(foot,.135,.201*j),V(0,0,j),.031,gold,brass,8);
      stud(V(foot+.164*j,.134,0),V(j,0,0),.03,gold,brass,8);
    }
    const profile=[[.62,.65],[.968,.65],[1,.33],[.927,.357],[.908,.433],[.856,.519],[.777,.575],[.684,.589]];
    carve(wood,profile.map(([a,y])=>[s*a,y]),-.095,.19,.01,'#ad6235');
    for(const j of [-1,1]) {
      stud(V(.9*s,.588,.109*j),V(0,0,j),.026,gold);
    }
    // Flared wrought straps where rails lock into posts.
    for(const [y,d] of [[.738,1],[2.089,-1]]) {
      const anchor=[[-.094,-.09],[-.129,-.043],[-.129,.065],[-.089,.085],[-.075,.141],[0,.202],[.075,.141],[.089,.085],[.129,.065],[.129,-.043],[.094,-.09],[.058,-.09],[0,-.135],[-.058,-.09]];
      for(const j of [-1,1]) {
        const axis=V(0,0,j);
        carve(steel,anchor.map(([a,b])=>[x+a,y+d*b]),j===1?.166:-.195,.029,.009,iron);
        turn(brass,V(x,y,.206*j),axis,.081,[[0,.82,.78],[.009,1],[.018,.8,1.15]],gold,4);
        stud(V(x,y,.225*j),axis,.039,steelEdge,steel,8);
        stud(V(x,y+d*.117,.207*j),axis,.014,lemon,brass,8);
      }
      beam(steel,V(x,y-.061,0),V(x,y+.061,0),.306,.378,.025,iron,1);
      stud(V(x+s*.154,y,0),V(s,0,0),.033,gold);
    }
    beam(wood,V(x,2.192,-.411),V(x,2.192,.417),.198,.145,.028,amber,6,null,nY);
    for(const j of [-1,1]){
      const edge=V(x,2.173,.373*j);
      beam(wood,V(x,1.913,.119*j),edge,.123,.115,.014,cherry,4,null,nY);
      stud(V(x,2.195,j*.419),V(0,0,j),.042,gold);
    }
  }

  // Bell-cast eaves. Every glazed tile has a shaded heel and a turned, scalloped lip.
  const rise=x=>.132*pow(abs(x)/1.39,4);
  const roof=(x,t,s,h=0)=>V(x,2.655+rise(x)-.574*t+.116*t*t+h,.511*t*s);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++) {
      const t=(i+.5)/4;
      beam(wood,roof(-1.391,t,s,-.048),roof(1.391,t,s,-.048),.181,.081,.012,
        ['#79422d','#9c5330','#935331','#733629'][i],24,
        (r,p)=>{p.y+=rise(p.x)-rise(1.391); return [1,1,.85];},V(0,1,(1.12-.455*t)*s));
    }
    beam(wood,roof(-1.446,.97,s,-.081),roof(1.446,.97,s,-.081),.118,.13,.018,amber,24,
      (r,p)=>{p.y+=rise(p.x)-rise(1.446);return [1,1,1];});
    beam(brass,roof(-1.398,1.085,s,-.012),roof(1.398,1.085,s,-.012),.028,.022,.007,gold,24,
      (r,p)=>{p.y+=rise(p.x)-rise(1.398);return [1,1,1];});
    for(let row=0;row<3;row++) {
      const end = 1.015-.318*row, start=end-.439;
      const w=.26, n=10, shift=(row%2)*.5;
      for(let k=0;k<n+shift;k++) {
        const l=max(-1.30,-1.30+w*(k-shift))+.002;
        const r=min(1.30,-1.30+w*(k+1-shift))-.002;
        const clr=['#257f91','#268ca0','#278397','#298a9a','#337997','#22818d'][Math.floor(6*rand())];
        const droop=rand()*.016, tint=.85+.26*rand();
        const pos=(u,t,h)=>{
          const x=lerp(l,r,u);
          const length=end+droop-.069*pow(2*abs(u-.5),3);
          return roof(x,lerp(start,length,t),s,h+.055*t+.015*sin(Math.PI*u));
        };
        let prev=null, low=null, shade=null;
        const rows=[0,.38,.78,.953,1];
        for(const t of rows) {
          const top=[],base=[],colors=[];
          for(const u of [0,.049,.25,.5,.75,.951,1]) {
            const edge=(u===0||u===1);
            top.push(pos(u,t,.047-(edge?.011:0)-(t===1?.009:0)));
            base.push(pos(u,t,.008));
            colors.push(rgb(clr,tint*(edge?.82:1)*(.36+.62*t+(t>.94?.22:0)+.1*sin(u*Math.PI))));
          }
          if(prev){
            for(let j=0;j<6;j++) {
              face(tile,[prev[j],prev[j+1],top[j+1],top[j]],[shade[j],shade[j+1],colors[j+1],colors[j]]);
              face(tile,[base[j],base[j+1],low[j+1],low[j]],rgb(clr,.33));
            }
            for(const j of [0,6])face(tile,[prev[j],top[j],base[j],low[j]],rgb(clr,.58));
          }
          if(t===1||t===0){
            const lip=rgb(clr,t===1?.68:.34);
            for(let j=0;j<6;j++)face(tile,[top[j],top[j+1],base[j+1],base[j]],[colors[j],colors[j+1],lip,lip]);
          }
          prev=top;low=base;shade=colors;
        }
      }
    }
    // Timber verges, brass-wrapped at the swept tips.
    for(const sign of [-1,1]) {
      const x=sign*1.371;
      const curve=(t,p)=>{p.y-=.116*t*(1-t)*1.11;return [1+.1*t,.95+.1*t,1];};
      beam(wood,roof(x,0,s,.015),roof(x,1.062,s,.015),.161,.197,.018,'#c57535',10,curve,nY);
      beam(brass,roof(x,.879,s,.001),roof(x,1.071,s,.016),.195,.22,.022,gold,2,null,nY);
      beam(brass,roof(x,0,s,.119),roof(x,1.053,s,.119),.088,.041,.012,gold,10,curve,nY);
      stud(roof(sign*1.47,.985,s,.007),V(sign,0,0),.038,iron,steel,8);
      stud(roof(sign*1.453,.438,s,.001),V(sign,0,0),.028,lemon);
    }
  }
  for(const s of [-1,1]) {
    for(let i=0;i<4;i++){
      const y=2.347+i*.098;
      const z=[.39,.3,.196,.093][i];
      beam(wood,V(s*1.364,y,-z),V(s*1.364,y,z),.09,.105,.012,i%2?cherry:'#9d4b30',4,null,nY);
    }
    const x=s*1.418;
    turn(brass,V(x,2.438,0),V(s,0,0),.106,[[0,1],[.018,.89,1.21]],gold,4);
    turn(steel,V(x+s*.021,2.438,0),V(s,0,0),.074,[[0,1],[.011,.9]],inlay,4);
    stud(V(x+s*.035,2.438,0),V(s,0,0),.024,lemon);
  }
  // Continuous, cambered half-round ridge and warm brass joints.
  const ridge=x=>V(x,2.663+rise(x),0);
  const ringAt=(x,r)=>{
    const p=ridge(x);
    return Array.from({length:12},(_,i)=>p.clone().add(V(0,r*cos(i*TAU/12),r*sin(i*TAU/12))));
  };
  for(let i=0;i<9;i++) {
    const x=-1.35+i*.3;
    const c=rgb(i%2?'#288393':'#25778a');
    for (let t=0;t<3;t++) bridge(tile,ringAt(x+t*.1,.13),ringAt(x+(t+1)*.1,.13),c);
    if(i===0)continue;
    turn(brass,ridge(x),nX,.135,[[-.019,1,.71],[-.014,1.04],[.014,1.04],[.019,1,.71]],gold,12);
  }
  for(const s of [-1,1]) {
    const p=ridge(1.334*s), axis=V(s,0,0);
    turn(brass,p,axis,.159,[[0,.92,.7],[.02,1],[.118,1],[.14,.85,1.22]],gold,12);
    turn(steel,p,axis,.11,[[.14,1],[.154,.88]],iron,12);
    stud(p.clone().addScaledVector(axis,.156),axis,.065,gold);
  }

  // A winged ivory death's head. Bronze undercut, gold feather tips, enamel face.
  const cy=2.497;
  const crest=(path,z,d,b,c,mat=brass)=>carve(mat,path.map(([x,y])=>[x,cy+y]),z,d,b,c);
  for (const sign of [-1,1]){
    const quill=(path,z,d,b,c,mat)=>crest(path.map(([x,y])=>[sign*x,y]),z,d,b,c,mat);
    quill([[.118,.078],[.282,.15],[.487,.173],[.662,.226],[.62,.126],[.546,.049],[.56,.029],[.478,-.044],[.403,-.057],[.418,-.081],[.308,-.118],[.142,-.086]],.427,.053,.012,bronze);
    for(let i=0;i<3;i++){
      const end=.625-i*.107, h=.168-.118*i, start=.072-.074*i;
      quill([[.161,start],[.296,start+.046],[end-.07,h-.009],[end,h+.016],[end-.036,h-.041],[end-.081,h-.077],[.27,start-.023],[.152,start-.061]],.484+.006*i,.019,.006,i===1?gold:lemon);
    }
  }
  turn(steel,V(0,cy,.416),nZ,.239,[[0,.87],[.055,1],[.091,.95]],iron,12,TAU/24);
  turn(brass,V(0,cy,.499),nZ,.234,[[0,.97,.75],[.019,1],[.036,.928,1.12]],gold,12,TAU/24);
  turn(steel,V(0,cy,.534),nZ,.193,[[0,1],[.009,.962]],inlay,12,TAU/24);
  for(let j=0;j<6;j++) {
    const a=j*TAU/6;
    stud(V(.202*sin(a),cy+.202*cos(a),.539),nZ,.014,lemon,brass,8);
  }
  const skull=[[0,.126],[.065,.113],[.105,.088],[.133,.041],[.13,-.014],[.107,-.046],[.094,-.069],[.068,-.074],[.064,-.105],[.033,-.11],[.026,-.077],[.019,-.113],[0,-.114]];
  crest([...skull,...skull.slice(1,-1).reverse().map(([x,y])=>[-x,y])],.544,.031,.005,'#fff0c0',bone);
  for(const s of [1,-1]) {
    crest([[.025,.007],[.086,.036],[.098,.024],[.093,-.008],[.07,-.025],[.039,-.023]].map(([x,y])=>[x*s,y]),.581,.003,.003,nearBlack,ink);
  }
  crest([[0,-.024],[-.015,-.057],[.015,-.057]],.581,.005,.002,nearBlack,ink);

  function seal(p,r,phase) {
    // Two split and fluttering silk streamers, with gold selvedges.
    for(const s of [-1,1]){
      const tail=(u,v)=>{
        const f=u-.5;
        return V(p.x+r*(s*(.24+.49*v+.061*sin(5.7*v))+.61*f),p.y-r*(.09+v*(2.12+s*.19)+abs(2*f)*.32*v**6),p.z+r*(.10+1.07*v+.19*sin(4.3*v)+.11*f*s));
      };
      grid(silk,8,9,(u,v)=>[tail(u,v),rgb(u===0||u===1?'#f6a244':'#bd263b',.58+.24*sin(8*v)+.65*v)],true);
    }
    const rings=[[0,.82,.66],[.16,1,.89],[.29,.978,1.02],[.355,.849,1.23],[.278,.752,.78],[.26,.67,.7]];
    turn(shellac,p,nZ,r,rings.map(([z,k,t])=>[z*r,k,t]),'#d51d36',26,phase,.06);
    turn(shellac,p,nZ,.63*r,[[.255*r,1,.6],[.293*r,.93]],'#c4142c',20,phase);
    const path=[];
    for(let i=0;i<8;i++) {
      const a=i*TAU/8+phase,d=r*(i%2?.217:.48);
      path.push([p.x+sin(a)*d,p.y+cos(a)*d]);
    }
    carve(shellac,path,p.z+.299*r,.05*r,.028*r,'#ff5750');
    stud(p.clone().add(V(0,0,.38*r)),nZ,.11*r,lemon,brass,7);
  }
  function nail(p,rad) {
    turn(steel,V(p.x,p.y,.018),nZ,.29*rad,[[0,1],[p.z-.016,1]],iron,7);
    turn(steel,p,nZ,rad,[[.001,1.15,.65],[.006,1.05,.86]],nearBlack,10);
    turn(brass,p,nZ,rad,[[.005,1],[.018,1],[.025,.715,1.31]],gold,8,rand());
    stud(V(p.x,p.y,p.z+.024),nZ,rad*.46,steelEdge,steel,8);
  }
  function contract(kind,cx,cy,plane,width,height,angle,rate) {
    const ca=cos(angle),sa=sin(angle),phase=1.94*kind;
    const n=kind===0?38:28,m=kind===0?44:34;
    const fray=Array.from({length:n+1},()=>.007*(rand()-.5)+.022*(rand()<.125?1:0));
    const tear=Array.from({length:m+1},()=>.006*(rand()-.5)+.022*(rand()<.105?1:0));
    const curlLine=u=>.91+.044*(u-.5)*rate+.024*sin(u*5+phase);
    const curl=(u,v,off=0)=>{
      const wave=phase+7*u-2.8*v;
      const k=Math.round(u*n),j=Math.round(v*m);
      const x=(u-.5)*width+.003*sin(v*16+phase)+.002*sin(v*27+phase)+tear[j]*(1-2*u)**7;
      const a=v-.5;
      const drop=height*v+.004*cos(u*11+phase)-.63*fray[k]*(2*a)**9;
      const start=height*curlLine(u);
      const r=height*(.038+.005*sin(phase+u*6));
      const d=max(0,drop-start), theta=d/r;
      const y=.5*height-min(drop,start)-(r-off)*sin(theta);
      const z=plane+.008*sin(wave)+.002*cos(25*u+2*v)+r-(r-off)*cos(theta)+
        max(0,1-v*5)**3*(.02+.034*sin(phase+3*u))*(2*u-1)**4+
        (2*u-1)**6*(.012+.007*sin(phase+v*9));
      return V(cx+ca*x-sa*y,cy+sa*x+ca*y,z);
    };
    posters[kind].mat.side=THREE.FrontSide;
    grid(posters[kind],n,m,(u,v)=>{
      const shade=.81+.042*cos(11*u+v*8+phase)+.045*sin(14*v+8*u)-.08*(1-v)**4
        -.24*Math.exp(-((v-curlLine(u)+.014)**2)/.00098);
      return [curl(u,v),rgb('#ffffff',shade),u,1-v];
    },true);
    grid(verso,n,m,(u,v)=>{
      return [curl(u,v,-.0014),rgb('#f4c16d',.68+.08*sin(14*v+u*3)),u,1-v];
    });
    for (const u of [0,1]){
      for(let j=0;j<m;j++){
        const t=j/m,t1=(j+1)/m;
        face(verso,[curl(u,t),curl(u,t1),curl(u,t1,-.0014),curl(u,t,-.0014)],rgb('#9e6536'));
      }
    }
    for (const v of [0,1])for(let j=0;j<n;j++) {
      const t=j/n,t1=(j+1)/n;
      face(verso,[curl(t,v),curl(t1,v),curl(t1,v,-.0014),curl(t,v,-.0014)],rgb('#a86133'));
    }
    // Thin offset contact shadows on the planking.
    grid(ink,10,8,(u,v)=>{
      const p=curl(u,v*.949);
      p.x+=.008;p.y-=.018;p.z=.049;
      return [p,rgb('#5c3025')];
    },true);
    if(kind===0) {
      for(const u of [.083,.917]) nail(curl(u,.065),.029);
      seal(curl(.812,.804).add(V(0,0,.005)),.091,-.14);
    } else {
      nail(curl(.5,.076),.029);
      if(kind===1) seal(curl(.20,.797).add(V(0,0,.007)),.061,.19);
    }
  }
  contract(1,-.632,1.497,.062,.574,.795,.134,1);
  contract(2,.635,1.415,.061,.572,.829,-.137,-1);
  contract(0,0,1.411,.142,.816,1.092,-.043,1);
  for(const [x,y] of [[-.916,1.941],[.561,1.925],[.918,.878],[-.544,.948],[-.82,1.025],[.855,1.913]]){
    stud(V(x,y,.043),nZ,.016,steelEdge,steel,7);
  }

  // Worn patches of sapwood along the edges of beams, with a few chisel cuts.
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      for(const [y,len,w] of [[1.03,.153,.008],[1.29,.053,.01],[1.69,.102,.006],[1.795,.054,.013]]){
        const h=y+.14*rand();
        const x=s*(1.116-(h-.058)/2.279*.029)+side*(.121*(1-.075*sin((h-.058)/2.279*5))-.035);
        const z=side*.157;
        const a=V(x,h,z),d=V(x+.002,h+.83*len,z),q=V(x+w*side,h+.3*len,z);
        face(ink,[a,q,d],[rgb('#e4a35d'),rgb('#dfa05c'),rgb('#b77242')]);
      }
    }
    for (let i=0;i<4;i++) {
      const y=.936+i*.257+.17*rand(), x=s*(1.09+.05*rand()), z=.157;
      const g=.023+.046*rand();
      face(ink,[V(x,y,z),V(x+.002,y+g,z),V(x-.009,y+.27*g,z)],rgb('#7e3e27'));
      face(ink,[V(x,y,z),V(x+.002,y+g,z),V(x+.005,y+.3*g,z)],rgb('#eba85c'));
    }
  }
  // Ivy has found a foothold behind the left eave. Hand-fold each blade
  // around its central rib, so its highlights read separately from the timber.
  const ivy=finish('Climbing ivy • folded spring leaves',.68);
  function stem(a,d,r,c) {
    const axis=d.clone().sub(a);
    turn(ivy,a,axis.clone().normalize(),r,[[0,1],[axis.length(),.89]],c,6);
  }
  const vine=new THREE.CatmullRomCurve3([
    V(-1.287,2.228,.296),V(-1.266,2.052,.290),V(-1.15,1.901,.258),V(-1.119,1.763,.24),
    V(-1.215,1.582,.201),V(-1.213,1.491,.201),V(-1.16,1.419,.213)
  ]);
  for(let i=0;i<27;i++)stem(vine.getPoint(i/27),vine.getPoint((i+1)/27),.015-.008*i/27,'#6b762d');
  const blades=[
    [.135,-1.46,.147,.132],[.19,.82,.18,.161],[.245,-.72,.164,.148],
    [.309,1.12,.184,.16],[.377,-.74,.20,.162],[.47,.67,.185,.152],
    [.576,-.78,.146,.12],[.622,.254,.17,.13],[.764,-.805,.141,.126],
    [.887,1.02,.102,.088],[.992,-.09,.127,.096]
  ];
  for(const [t,a,len,w] of blades) {
    const node=vine.getPoint(t), dir=V(sin(a),-cos(a),.144), normal=V(cos(a),sin(a),.13*cos(t*23));
    const base=node.clone().addScaledVector(dir,.034); base.z+=.038;
    stem(node,base,.008,'#85923b');
    const col=['#418855','#8aa737','#669e39','#7da540','#418858'][Math.floor(rand()*5)];
    const leaf=(u,v)=>base.clone().addScaledVector(normal,u*w).addScaledVector(dir,v*len)
      .add(V(0,0,.033*sin(v*3)-.023*abs(2*u)+.019*v*v));
    const rows=[[0,0,0],[.22,-.075,.091],[.452,.099,.267],[.36,.294,.421],[.532,.41,.508],[.274,.577,.659],[0,1,1]];
    for(const s of [-1,1]){
      for(let i=1;i<rows.length;i++) {
        const [u,v,y]=rows[i-1],[r,q,k]=rows[i];
        const ps=[leaf(0,y),leaf(u*s,v),leaf(r*s,q),leaf(0,k)];
        const cols=[rgb(col,.8+.72*y),rgb(col,.55+.57*v),rgb(col,.62+.57*q),rgb(col,.86+.72*k)];
        if(i===1) {ps.shift(); cols.shift();}
        if(i===rows.length-1) {ps.pop(); cols.pop();}
        face(ivy,ps,cols);
      }
    }
    const rib=[0,.091,.267,.421,.508,.659,1];
    for(let i=1;i<rib.length-1;i++) {
      const p=leaf(0,rib[i-1]); const q=leaf(0,rib[i]);
      p.z+=.0016;q.z+=.0016;
      stem(p,q,.003*(1-rib[i]),'#d5db5d');
    }
  }

  for (const [name,b] of batches){
    if(!b.p.length)continue;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.indices);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,b.mat);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }
  return root;
}
