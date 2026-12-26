import * as THREE from 'three';

// 세로 널벽. Timber wall module: 4.00 m along X, 3.00 m high, 0.20 m deep.
// Butt neighboring panels at x = +/-2 m. The half posts pair up on the seam.
export const view = [.375,.187,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=x=>new THREE.Color(x);
const {sin,cos,PI,exp}=Math;
const tau=PI*2, slots=16, w=128, h=1536;
const sq=x=>x*x;
function seed(n) {
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}

// Hand-drawn growth bands deflect around the eyes of the knots. Each of the
// sixteen boards gets its own strip, so the grain doesn't repeat across a bay.
function oak() {
  const rand=seed(42217);
  const canvas=document.createElement('canvas');
  canvas.width=w*slots;
  canvas.height=h;
  const ctx=canvas.getContext('2d');
  for(let i=0;i<slots;i++) {
    ctx.save();
    ctx.translate(i*w,0);
    ctx.beginPath(); ctx.rect(0,0,w,h); ctx.clip();
    const warm=ctx.createLinearGradient(0,0,w,0);
    for(const [u,c] of [[0,'#986b52'],[.036,'#e6c8a0'],[.135,'#f1d9bd'],[.55,'#f4dfc9'],
      [.892,'#f5e5ce'],[.967,'#d0a883'],[1,'#805444']]) warm.addColorStop(u,c);
    ctx.fillStyle=warm; ctx.fillRect(0,0,w,h);
    const eyes=[];
    for(let j=0;j<(i%5===3?0:i%3===0?2:1);j++) {
      const r=5+9*rand();
      eyes.push({x:26+75*rand(),y:j===0?202+617*rand():1040+276*rand(),r,angle:rand()*.32-.16});
    }
    const phase=tau*rand(), bend=rand()*12-6;
    function offset(x,y) {
      const z=y/h;
      let u=x+bend*(z-.5)+sin(z*9+.7*phase+x*.013)*3.6+sin(z*21+.03*x+phase)*1.2;
      for(const knot of eyes) {
        const dx=u-knot.x, dy=y-knot.y;
        const spread=exp(-sq(dy/(knot.r*5.1))-.93*sq(dx/(knot.r*2.9)));
        u+=knot.r*1.48*spread*(dx>0?1:-1);
      }
      return u;
    }
    function stroke(x,y,length,width,fill) {
      const nn=Math.max(5,Math.ceil(length/19));
      const path=[];
      for(let j=0;j<=nn;j++) {
        const t=j/nn, p=y+t*length;
        path.push([offset(x,p)+rand()*.7,p,width*(.01+sin(t*PI))*(.69+.49*rand())]);
      }
      ctx.beginPath();
      for(const [a,b,c] of path) ctx.lineTo(a+c,b);
      for(let j=nn;j>=0;j--) {
        const [a,b,c]=path[j]; ctx.lineTo(a-c,b);
      }
      ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    }
    for(let j=0;j<21;j++) {
      const x=rand()*w;
      stroke(x,-236+664*rand(),h*(.45+rand()*.9),3.5+rand()*12,
        j%2?'rgba(108,54,24,.088)':'rgba(255,248,192,.178)');
    }
    for(let j=0;j<30;j++) {
      const x=(j+rand())*w/30;
      stroke(x,rand()*h-205,281+rand()*1092,.49+rand()*2.5,
        j%3?'rgba(113,60,44,.155)':'rgba(255,246,203,.46)');
    }
    for(let j=0;j<106;j++) {
      const x=rand()*w,y=rand()*h;
      stroke(x,y,23+rand()*183,.29+rand()*.92,
        j%2?'rgba(254,249,201,.45)':'rgba(97,45,36,.20)');
    }
    for(const eye of eyes) {
      ctx.save();
      ctx.translate(eye.x,eye.y);ctx.rotate(eye.angle);
      ctx.scale(eye.r,eye.r);
      for(const [size,val] of [[1.66,'rgba(163,87,40,.33)'],[1.41,'#eac495'],[1.12,'#bc8057'],
        [.952,'#f1c69a'],[.786,'#ab6b49'],[.64,'#8e5138'],[.408,'#77432d']]) {
        ctx.beginPath();
        ctx.moveTo(-.084*size,-2.43*size);
        ctx.bezierCurveTo(.68*size,-1.38*size,1.41*size,.24*size,.32*size,1.31*size);
        ctx.quadraticCurveTo(.034*size,1.51*size,.042*size,2.29*size);
        ctx.bezierCurveTo(-1.42*size,.76*size,-.81*size,-.53*size,-.084*size,-2.43*size);
        ctx.fillStyle=val;ctx.fill();
      }
      ctx.restore();
    }
    for(let j=0;j<5;j++) {
      const bottom=rand()>.48;
      const x=8+rand()*112, y=bottom?h:0, direction=bottom?-1:1;
      const len=direction*(66+rand()*161);
      ctx.beginPath();ctx.moveTo(x-2.1,y);
      ctx.lineTo(x+1,y+len*.59);ctx.lineTo(x+3,y+len*.68);
      ctx.lineTo(x+1.85,y+len);ctx.lineTo(x+5,y+len*.57);
      ctx.lineTo(x+3.3,y+len*.49);ctx.lineTo(x+2.6,y);
      ctx.fillStyle='rgba(75,39,28,.61)';ctx.fill();
    }
    ctx.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Quarter-sawn oak | eyes, checks, sap and ray flecks';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

export function createProp() {
  const group=new THREE.Group();
  group.name='세로 널벽';
  const rand=seed(91093);
  const list=[];
  function batch(name,roughness,extra={}) {
    const b={p:[],c:[],uv:[],ind:[],mat:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...extra})};
    list.push(b);
    return b;
  }
  function pt(b,p,c,u,v) {
    const i=b.p.length/3;
    b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v);
    return i;
  }
  const map=oak();
  const boards=batch('Oiled chestnut planks',.783,{map});
  const frame=batch('Dark oak sill, cap and half posts',.84,{map});
  const nail=batch('Hammered iron nail heads',.49,{metalness:.67});
  const stain=batch('Weathered nail recesses',.87);

  // A section perpendicular to the wood grain. The small bevels along the
  // arrises follow the tool marks instead of drawing a perfectly straight line.
  function timber(b,x,y,z,width,length,depth,slot,tint,horizontal=false,relief=false) {
    const W=width*.5,L=length*.5,D=depth*.5;
    const bevel=relief?.009:.012;
    const outline=[
      [-1,1,-1,0,.87],[1,-1,-1,0,.87],
      [1,0,-1,1,.58],[1,0,1,-1,.62],[1,-1,1,0,1.13],
      [.59,0,1,0,1],[.08,0,1,0,1.025],[-.55,0,1,0,.996],
      [-1,1,1,0,1.12],[-1,0,1,-1,.68],[-1,0,-1,1,.59]
    ];
    const phase=rand()*tau, chipped=rand()>.5?1:-1;
    const dent=.18+.64*rand(), k=rand()*.005+.009;
    const long=[0,.004,.015,.059,.102,.219,.335,.436,.53,.651,.742,.881,.945,.981,.996,1];
    if(relief) long.push(dent-.021,dent-.006,dent,dent+.017);
    long.sort((a,b)=>a-b);
    const pos=[],shades=[];
    function world(a,q,d) { return horizontal?V(x+q,y-a,z+d):V(x+a,y+q,z+d); }
    for(const t of long) {
      const end=Math.min(t,1-t), adjust=end===0?bevel:0;
      const row=[],cols=[];
      const wave=sin(t*7+phase)+.65*sin(t*13-phase)+.34*sin(t*33);
      for(const [X,ex,Z,ez,shade] of outline) {
        const bite=relief&&X===chipped&&Z>0?k*Math.max(0,1-Math.abs(t-dent)*48):0;
        const scoop=relief?.00167*(wave+.36*sin(t*31+.86*X)):0;
        const across=X*(W-adjust-bite)+bevel*ex+scoop;
        const d=Z*(D-adjust)+bevel*ez+
          (relief?(.0017*sin(t*13+phase)+.0025*cos(X*2+phase)*sin(PI*t)):0);
        row.push(world(across,(2*t-1)*L,d));
        const c=C(tint);
        c.lerp(C(0x736c60),relief?.29*Math.max(0,1-t*7):0);
        const edge=.61+Math.min(.39,end*7.9);
        c.multiplyScalar(shade*(relief?edge:1)*(1+.038*wave)*(bite>0?.78:1));
        cols.push(c);
      }
      pos.push(row);shades.push(cols);
    }
    for(let i=0;i<outline.length;i++) {
      const a=i, d=(i+1)%outline.length;
      const left=outline[a],right=outline[d];
      const faceU=(p,side)=>{
        if(i===2||i===9) return side===0?.287:.602;
        if(i===0) return side===0?.022:.977;
        if(i===1||i===3||i===8||i===10) return side===0?.11:.182;
        return .5+.47*p[0];
      };
      let prev;
      for(let j=0;j<pos.length;j++) {
        const uvY=.004+long[j]*.992;
        const p=pt(b,pos[j][a],shades[j][a],(slot+faceU(left,0))/slots,uvY);
        const q=pt(b,pos[j][d],shades[j][d],(slot+faceU(right,1))/slots,uvY);
        if(prev) b.ind.push(prev[0],p,prev[1], p,q,prev[1]);
        prev=[p,q];
      }
    }
    for(const j of [0,pos.length-1]) {
      const center=pt(b,world(0,j?L:-L,0),C(tint).multiplyScalar(.68),(slot+.5)/slots,.52);
      const row=pos[j].map((p,i)=>pt(b,p,shades[j][i],(slot+.5+.396*outline[i][0])/slots,.52+.036*outline[i][2]));
      for(let i=0;i<row.length;i++) {
        const d=(i+1)%row.length;
        if(j) b.ind.push(center,row[d],row[i]);
        else b.ind.push(center,row[i],row[d]);
      }
    }
  }
  function pin(x,y,z,r,front=1) {
    const phase=rand()*tau;
    function head(b,profile,n) {
      let prev;
      for(const [s,h,tint] of profile) {
        const row=[];
        for(let i=0;i<n;i++) {
          const a=phase+i*tau/n, rr=s*r*(1+.075*sin(3*a));
          const p=V(x+rr*cos(a),y+rr*sin(a),z+r*h*front);
          row.push(pt(b,p,C(tint),.5+.36*s*cos(a),.5+.36*s*sin(a)));
        }
        if(prev) {
          for(let i=0;i<n;i++) {
            const k=(i+1)%n, quad=[prev[i],prev[k],row[i],prev[k],row[k],row[i]];
            b.ind.push(...(front===1?quad:quad.reverse()));
          }
        }
        prev=row;
      }
    }
    head(stain,[[1.62,-.256,0x67341e],[1.28,.057,0x9b522b],[.58,.147,0x402924]],9);
    head(nail,[[1,.035,0x27232a],[.958,.305,0x413a35],[.674,.528,0x837061],[.001,.592,0x635954]],7);
  }
  const woods=[0xb87d53,0xc59063,0xae835f,0xa16d4e,0xc5926c,0xbe8559,0xa4775d,0xc18e65];
  const dividers=Array.from({length:17},(_,i)=>-1.901+3.802*i/16+(i&&i!==16?(rand()-.5)*.045:0));
  // Recessed tongues close each hairline joint without covering the back face.
  for(const x of dividers) {
    for(const sign of [-1,1]) {
      const d=sign>0?.007:-.011;
      const row=[[-1,0],[1,0],[1,1],[-1,1]].map(([a,b])=>
        pt(frame,V(x+.022*a,.165+2.67*b,d),C(0x553427),.36+.005*a,b));
      const [a,b,c,d2]=row;
      const idx=[a,b,c,a,c,d2];
      frame.ind.push(...(sign===1?idx:idx.reverse()));
    }
  }
  for(let i=0;i<16;i++) {
    const x=(dividers[i]+dividers[i+1])*.5;
    const width=dividers[i+1]-dividers[i]-.0052;
    const depth=.086+.011*rand(), z=-.032+depth*.5;
    const wood=woods[(i*3+Math.floor(rand()*2))%woods.length];
    timber(boards,x,1.5,z,width,2.654,depth,i,wood,false,true);
    for(const y of [.299,2.701]) {
      const dx=.1*width*(rand()-.5);
      for(const sign of [-1,1]) pin(x+width*.273*sign+dx,y+.017*(rand()-.5),z+depth*.5+.001,.0135+.0027*rand());
    }
    pin(x+.012*(rand()-.5),1.5+.032*(rand()-.5),z+depth*.5+.001,.013);
  }
  for(const sign of [-1,1]) {
    timber(frame,sign*1.95,1.5,0,.10,2.656,.18,sign>0?7:12,0x865335);
    for(const y of [.297,1.5,2.703]) pin(sign*1.95,y,.091,.014);
  }
  for(const y of [.087,2.913]) {
    timber(frame,0,y,0,.174,4,.20,y<1?4:11,y<1?0x855337:0x99603d,true);
  }
  for(const y of [.301,1.5,2.699]) {
    timber(frame,0,y,-.059,.145,3.806,.066,y<1?2:y>2?13:6,0x865036,true);
    for(let j=0;j<8;j++) pin(-1.699+j*.487,y,-.092,.012,-1);
  }
  for(const b of list) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.ind);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,b.mat);
    mesh.name=b.mat.name;group.add(mesh);
  }
  return group;
}
