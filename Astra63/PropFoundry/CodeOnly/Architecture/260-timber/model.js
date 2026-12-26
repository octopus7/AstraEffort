import * as THREE from 'three';

// 목골 대각 버팀벽 • X = ±2 m at the joins, Y = 0..3 m, Z = ±0.10 m.
// Origin at the centre of the sill. Both elevations have finished plaster.
export const view = [.42,.22,1];

export function createProp() {
  const panel = new THREE.Group();
  panel.name = '목골 대각 버팀벽';
  let seed=260145;
  function rnd() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const pick=(x,y)=>x+(y-x)*rnd();
  const {sin,cos,PI}=Math;
  const color=c=>new THREE.Color(c);
  function canvas(w,h) {
    const card=document.createElement('canvas');
    card.width=w;card.height=h;
    return card.getContext('2d');
  }
  function paint(ctx,name) {
    const map=new THREE.CanvasTexture(ctx.canvas);
    map.name=name;
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  function stroke(c,points,tone,w) {
    c.beginPath();
    for(const [x,y] of points) c.lineTo(x,y);
    c.lineWidth=w; c.strokeStyle=tone; c.stroke();
  }
  function polygon(c,points,tone) {
    c.beginPath();
    for(const p of points)c.lineTo(...p);
    c.closePath(); c.fillStyle=tone; c.fill();
  }
  // Eight independent billets on the same atlas. Grain bends around the
  // knots; darker clefts and little paired highlights follow the fibres.
  function oak() {
    const c=canvas(1024,1024);
    for(let lane=0;lane<8;lane++){
      c.save();
      c.translate(128*lane,0);c.beginPath();c.rect(0,0,128,1024);c.clip();
      const wash=c.createLinearGradient(0,0,128,0);
      for(const [at,tone] of [[0,'#533123'],[.18,'#74432d'],[.4,'#73442e'],[.61,'#653724'],
        [.81,'#6c402d'],[.95,'#7b4931'],[1,'#583125']])wash.addColorStop(at,tone);
      c.fillStyle=wash;c.fillRect(0,0,128,1024);
      const knotCount=lane%3===1?1:2;
      const knots=Array.from({length:knotCount},(_,i)=>[pick(21,105),
        1024*(i+pick(.25,.83))/knotCount,pick(5,12),pick(13,29)]);
      const grain=(u,v)=>{
        let x=u+4*sin(v*.009+lane)+2.6*cos(v*.024+lane*.4+u*.022)+1.3*sin(v*.061+u*.27);
        for(const [kx,ky,r,h] of knots){
          const a=(x-kx)/r,b=(v-ky)/h;
          x+=r*(a<0?-1:1)*1.13*Math.exp(-b*b*.5-a*a*.11);
        }
        return x;
      };
      for(let j=0;j<173;j++){
        const u=pick(-17,142), start=pick(-260,1001), len=pick(30,570);
        const w=j<38 ? pick(4.2,16.3) : pick(.72,3.5);
        const a=[],b=[];
        for(let i=0;i<=26;i++){
          const t=i/26, y=start+len*t, w1=w*sin(t*PI)*pick(.78,1.18);
          const x=grain(u,y);
          a.push([x,y]);b.push([x+w1,y]);
        }
        c.globalAlpha=j<38?.13:pick(.17,.46);
        polygon(c,a.concat(b.reverse()),rnd()<.55?'#351822':'#ab6940');
      }
      c.globalAlpha=1;
      for(const [x,y,w,h] of knots) {
        for(const [k,tone] of [[1.33,'#573024'],[1.16,'#935234'],[.98,'#633123'],
          [.71,'#49211d'],[.44,'#301821']]){
          const edge=[];
          for(let q=0;q<24;q++){
            const a=q*PI/12,lobe=1+.14*sin(3*a+lane)+.09*sin(2*a);
            edge.push([x+w*k*(lobe*cos(a)-.23*sin(a)),y+h*k*lobe*sin(a)]);
          }
          polygon(c,edge,tone);
        }
        stroke(c,[[x+2,y-16],[x+5,y-5],[x+3,y+8]],'#aa6942',1.7);
      }
      for(let i=0;i<12;i++) {
        const u=pick(0,128), start=pick(0,1000), len=pick(24,145);
        const line=[];
        for(let q=0;q<=9;q++){
          const y=start+q*len/9;
          line.push([grain(u,y)+pick(-.98,.98),y]);
        }
        c.globalAlpha=.67;
        stroke(c,line.map(([x,y])=>[x+1.8,y+1]),'#bb7749',1.8);
        stroke(c,line,'#351b1c',1.55);
      }
      c.restore();
    }
    return paint(c,'Hewn oak • eight grain directions');
  }

  // End cuts for the two diagonal braces are horizontal, with their
  // tenons passing into the lower rail and the underside of the header.
  const beams=[
    [-2,.106,2,.106,.212,.094,0],[-2,2.886,2,2.886,.228,.094,2],
    [-1.896,.212,-1.896,2.772,.208,.092,3],
    [1.896,.212,1.896,2.772,.208,.092,5],
    [0,.212,0,2.772,.208,.094,6]
  ];
  for(const s of [-1,1]){
    beams.push([s<0?-1.792:.104,.683,s<0?-.104:1.792,.683,.144,.089,s<0?1:4]);
    beams.push([s*1.676,.755,s*.22,2.772,.176,.09,s<0?7:1]);
  }
  function lime() {
    const c=canvas(1024,768);
    c.setTransform(256,0,0,-256,512,768);
    const wash=c.createLinearGradient(0,0,0,3);
    for(const [p,tint] of [[0,'#b08b63'],[.27,'#d9ba8b'],[.71,'#e6cfa6'],[1,'#c5a67f']]) {
      wash.addColorStop(p,tint);
    }
    c.fillStyle=wash;c.fillRect(-2,0,4,3);
    function patch(x,y,rx,ry,tone) {
      const pts=[];
      for(let i=0;i<15;i++){
        const a=i*2*PI/15,r=pick(.62,1.28);
        pts.push([x+rx*r*cos(a),y+ry*r*sin(a)]);
      }
      polygon(c,pts,tone);
    }
    // Broken-edged scumbles give the plaster broad, soft colour changes.
    for(let i=0;i<1380;i++) {
      const w=i<280?pick(.07,.33):pick(.006,.08);
      c.globalAlpha=pick(.025,.088);
      patch(pick(-2,2),pick(0,3),w,w*pick(.3,1.35),rnd()<.54?'#fff2cf':'#a8784e');
    }
    c.globalAlpha=1;
    for(const [x0,y0,x1,y1,w] of beams) {
      for(const [width,alpha] of [[.21,.053],[.12,.09],[.064,.13],[.029,.21],[.012,.36]]) {
        stroke(c,[[x0+.003,y0-.009],[x1+.003,y1-.009]],'rgba(87,43,30,'+alpha+')',w+width);
      }
      if(x0!==x1 && y0!==y1)continue;
      for(let i=0;i<32;i++){
        const t=rnd(),x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
        const edge=w*.51*(rnd()<.5?-1:1);
        c.globalAlpha=pick(.048,.18);
        patch(x+(x0===x1?edge:0),y+(y0===y1?edge:0),pick(.018,.089),pick(.018,.071),'#875333');
      }
      c.globalAlpha=1;
    }
    for(const [x,y,dx,dy] of [[-1.81,2.36,.29,-.34],[-.64,.73,.16,.26],
      [.13,1.56,.19,-.34],[1.38,2.8,-.18,-.26],[1.8,.31,-.22,.12],[-.1,.58,-.22,-.19]]){
      const a=[];
      for(let i=0;i<8;i++)a.push([x+dx*i/7+pick(-.045,.04),y+dy*i/7+pick(-.023,.026)]);
      stroke(c,a.map(([xx,yy])=>[xx+.006,yy-.006]),'rgba(255,235,184,.48)',.006);
      stroke(c,a,'rgba(109,70,42,.69)',.0065);
      const [px,py]=a[4];
      stroke(c,[[px,py],[px-dx*.27,py+dy*.18],[px-dx*.25,py+dy*.39],
        [px-dx*.46,py+dy*.56]],'rgba(113,66,44,.56)',.0046);
      patch(a[1][0],a[1][1],.046,.027,'rgba(163,105,62,.6)');
    }
    return paint(c,'Hand floated lime and ochre plaster');
  }
  function batch(name,roughness,map=null) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true});
    return {mat,pos:[],uv:[],col:[],indices:[]};
  }
  const wood=batch('Weathered structural oak',.78,oak());
  const wall=batch('Limewashed wattle and daub',.98,lime());
  const pegs=batch('Hand cut oak trenails',.83);
  function vertex(b,x,y,z,c,u,v){
    b.pos.push(x,y,z);b.col.push(c.r,c.g,c.b);b.uv.push(u,v);
  }
  function quad(buf,a,b,c,d,flip=false) {
    if(flip)buf.indices.push(a,d,c,a,c,b);
    else buf.indices.push(a,b,c,a,c,d);
  }
  for(const f of [1,-1]) {
    const i=wall.pos.length/3;
    for(const [x,y] of [[-1.935,.1],[1.935,.1],[1.935,2.92],[-1.935,2.92]]){
      vertex(wall,x,y,f*.066,color(0xffffff),(x+2)/4,y/3);
    }
    quad(wall,i,i+1,i+2,i+3,f<0);
  }
  function timber(ax,ay,bx,by,w,d,lane) {
    const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy);
    const diagonal=dx!==0&&dy!==0;
    const nx=diagonal?L/dy:dy/L,ny=diagonal?0:-dx/L;
    const n=Math.ceil(L*6), tValues=[0,.009/L];
    for(let i=1;i<n;i++)tValues.push((i+pick(-.23,.23))/n);
    tValues.push(1-.009/L,1);
    const corners=tValues.map((t,i)=>{
      const tip=i===0||i===tValues.length-1;
      const r=w*.5-(tip?.006:0),z=d-(tip?.006:0);
      const a=pick(.009,.021),b=pick(.009,.023);
      const shade=tip?.54:.87+.14*Math.sin(PI*t);
      const asym=pick(-.003,.003);
      const e0=lane===3||lane===2?w*.5:r-Math.max(0,asym);
      const e1=lane===5||lane===0?w*.5:r+Math.min(0,asym);
      return [[-e0,-z+a,.77],[-e0,z-a,.85],[-e0+a,z,1.19],[-.43*r,z,.97],
        [.35*r,z,.92],[e1-b,z,1.08],[e1,z-b,.85],[e1,-z+b,.8],[e1-b,-z,1.13],
        [0,-z,.97],[-e0+a,-z,1.17],[-e0,-z+a,.77]].map(([x,h,c])=>[x,h,c*shade]);
    });
    const offset=pick(0,.06);
    for(let j=0;j<11;j++){
      const side=j===0||j===6, back=j>=7;
      const strip=(lane+(back?3:side?5:0))%8;
      const boost=[1,1.36,1,1,1,1.38,.9,1.18,1,1,1.19][j];
      for(let i=0;i<tValues.length;i++) {
        const t=tValues[i];
        for(const q of [j,j+1]){
          const [x,z,lum]=corners[i][q];
          const c=color(0xf2ede8).multiplyScalar(lum*boost);
          vertex(wood,ax+dx*t+nx*x,ay+dy*t+ny*x,z,c,
            (strip+.5+(side?z/(2*d):x/w)*.94)/8,
            offset+t*(L>2.55?.92:.67));
        }
        const end=wood.pos.length/3-1;
        if(i)quad(wood,end-3,end-2,end,end-1);
      }
    }
    for(const isEnd of [false,true]) {
      const ring=corners[isEnd?corners.length-1:0],start=wood.pos.length/3;
      vertex(wood,isEnd?bx:ax,isEnd?by:ay,0,color(0xc59c75),(lane+.5)/8,.34);
      for(let j=0;j<ring.length;j++){
        const [x,z]=ring[j];
        vertex(wood,(isEnd?bx:ax)+nx*x,(isEnd?by:ay)+ny*x,z,color(0xa77f6c),
          (lane+.5+x/w*.94)/8,.34+z*.8);
        if(j)wood.indices.push(start,start+j+(isEnd?0:1),start+j+(isEnd?1:0));
      }
    }
  }
  for(const args of beams)timber(...args);
  function pin(x,y,depth,r=.026){
    const count=10,phase=rnd()*2*PI;
    for(const f of [1,-1]){
      const rings=[[r*1.39,depth-.001,0x2b1718],[r*1.29,depth+.0007,0x361d17],
        [r*.98,depth+.0011,0x5e3023],[r*.91,.099,0xc3844a],
        [r*.76,.1,0xa16738],[r*.34,.0997,0x8f522b]];
      const b=pegs.pos.length/3;
      for(let k=0;k<rings.length;k++){
        const [radius,z,col]=rings[k];
        for(let j=0;j<count;j++){
          const a=phase+2*PI*j/count;
          vertex(pegs,x+radius*cos(a),y+radius*sin(a),f*z,
            color(col).multiplyScalar(.95+.18*sin(2.7*a)),.5+.34*radius/r*cos(a),.5+.34*radius/r*sin(a));
          if(k){
            const cur=b+k*count+j,next=b+k*count+(j+1)%count;
            quad(pegs,cur-count,next-count,next,cur,f<0);
          }
        }
      }
      const center=pegs.pos.length/3;
      vertex(pegs,x,y,.0997*f,color(0x844428),.5,.5);
      for(let j=0;j<count;j++){
        const a=center-count+j,n=center-count+(j+1)%count;
        pegs.indices.push(center,f>0?a:n,f>0?n:a);
      }
    }
  }
  for(const x of [-1.89,0,1.89]) {
    for(const y of [.105,2.89])pin(x,y,.094,.029);
    pin(x,.683,Math.abs(x)>.5?.092:.094,.024);
  }
  for(const s of [-1,1]) {
    for(const t of [.057,.932]){
      pin(s*(1.676-1.456*t),.755+2.017*t,.09,.0235);
    }
  }
  for(const b of [wall,wood,pegs]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.indices);g.computeVertexNormals();
    const m=new THREE.Mesh(g,b.mat);
    m.name=b.mat.name;panel.add(m);
  }
  return panel;
}
