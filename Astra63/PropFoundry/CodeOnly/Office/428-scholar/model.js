import * as THREE from 'three';

// 묶인 양피지 편지. All drawing dimensions are millimetres. The finished
// letter lies on the table with its long axis along X and its seal facing +Z.
export const view = [.94, .755, 1];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const {PI,cos,sin,min,max,abs,exp}=Math, tau=2*PI;
const clamp=t=>min(1,max(0,t));
const mix=(a,b,t)=>a+(b-a)*t;

class Batch{
  constructor(){this.p=[];this.c=[];this.f=[];this.uv=[];this.seams=[];}
  grid(w,h,fn,flip=false,loop=false){
    const start=this.p.length/3;
    for(let j=0;j<=h;j++){
      for(let i=0;i<=w;i++){
        const [p,c,u=i/w,v=j/h]=fn(i/w,j/h,i,j);
        this.p.push(p.x/1000,p.y/1000,p.z/1000);
        this.c.push(c.r,c.g,c.b);this.uv.push(u,v);
        if(i&&j){
          const d=start+j*(w+1)+i,a=d-w-2,b=a+1,e=d-1;
          if(flip)this.f.push(a,e,b,e,d,b);
          else this.f.push(a,b,e,b,d,e);
        }
      }
      if(loop){const a=start+j*(w+1);this.seams.push([a,a+w]);}
    }
  }
  finish(parent,name,roughness,extra={}){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    geo.setIndex(this.f);geo.computeVertexNormals();
    const n=geo.attributes.normal;
    for(const [a,b] of this.seams){
      const q=V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize();
      n.setXYZ(a,q.x,q.y,q.z);n.setXYZ(b,q.x,q.y,q.z);
    }
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...extra});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=name;parent.add(mesh);
  }
}

function vellum(inside=false){
  if(typeof document==='undefined')return null;
  let seed=97425;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  const canvas=document.createElement('canvas');
  const w=canvas.width=768,h=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  const grad=ctx.createLinearGradient(0,0,w,0);
  for(const [t,c] of [[0,'#b86836'],[.015,'#e9b875'],[.06,'#f0cb89'],
      [.21,'#f4db9f'],[.5,'#edd292'],[.79,'#f3db9d'],[.94,'#f1c27d'],
      [.985,'#e8b06b'],[1,'#b76833']])grad.addColorStop(t,c);
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  // Thin washes and a ragged darkened edge from repeated folding and handling.
  for(let i=0;i<235;i++){
    const x=rand()*w,y=rand()*h,r=14+rand()*63;
    const g=ctx.createRadialGradient(x,y,2,x,y,r);
    g.addColorStop(0,i%3?'rgba(157,84,18,.116)':'rgba(255,255,223,.22)');
    g.addColorStop(.84,'rgba(247,213,117,.02)');g.addColorStop(1,'rgba(165,95,28,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let k=0;k<4;k++){
    ctx.save();
    if(k===1){ctx.translate(w,0);ctx.rotate(PI/2);}
    if(k===2){ctx.translate(w,h);ctx.rotate(PI);}
    if(k===3){ctx.translate(0,h);ctx.rotate(-PI/2);}
    const W=k%2?h:w;
    const stain=ctx.createLinearGradient(0,0,0,32);
    stain.addColorStop(0,'rgba(112,45,13,.59)');stain.addColorStop(.38,'rgba(174,95,29,.25)');
    stain.addColorStop(1,'rgba(217,158,54,0)');
    ctx.fillStyle=stain;ctx.fillRect(0,0,W,32);
    for(let i=0;i<54;i++){
      const x=rand()*W,s=rand()*12;
      ctx.fillStyle='rgba(141,65,10,.17)';
      ctx.beginPath();ctx.moveTo(x,-2);
      ctx.lineTo(x+rand()*s,rand()*s+3);ctx.lineTo(x+s*1.9,-2);ctx.fill();
    }
    // Double drypoint rule, broken where the sheet has worn thin.
    for(const [offset,size] of [[20,2.6],[25,.94]]){
      ctx.lineWidth=size;
      ctx.strokeStyle=inside?'rgba(104,50,21,.59)':'rgba(128,57,10,.51)';
      ctx.beginPath();
      for(let x=20;x<=W-20;x+=4){
        const y=offset+.48*sin(x*.061)+.32*sin(x*.349);
        if(x===20||rand()<.025)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  const dot=(x,y,r,c)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  };
  for(let i=0;i<125;i++){
    const x=rand()*w,y=rand()*h;
    dot(x,y,.49+rand()*2.5,'rgba(111,58,15,.17)');
  }
  // Impressions of quick pen strokes confined to the inner face of the roll.
  if(inside){
    for(let j=0;j<25;j++){
      const y=72+j*35;
      const end=j%4===3?430+rand()*176:w-57;
      for(let x=54;x<end;){
        ctx.strokeStyle='rgba(65,27,14,.58)';ctx.lineWidth=1.17+rand();
        const base=y+3*cos(x*.03+j);
        ctx.beginPath();ctx.moveTo(x,base);
        const n=3+Math.floor(rand()*9);
        for(let i=0;i<n;i++){
          const h=3+(rand()<.23?17:7)*rand(),k=5+6*rand();
          ctx.bezierCurveTo(x+k,base-h*2,x+10,base-h,x+3,base+rand()*4);
          ctx.quadraticCurveTo(x+5,base+3,x+k,base-(rand()-.14)*6);x+=k;
        }
        ctx.stroke();x+=14+rand()*15;
      }
    }
  } else {
    ctx.lineJoin='round';ctx.lineCap='round';
    for(const path of [
      [[-4,79],[-14,55],[-20,37],[-26,16],[-36,-4],[-47,-16],[-56,-20]],
      [[4,79],[13,54],[22,34],[26,10],[26,-8],[30,-36],[36,-49]]
    ]){
      for(const repeat of [0,h/2.44])for(const [size,opacity] of [[27,.06],[19,.08],[12,.09]]){
        ctx.beginPath();
        for(const [x,y] of path)ctx.lineTo((.5+x/236)*w,y+repeat);
        ctx.strokeStyle='rgba(75,40,14,'+opacity+')';ctx.lineWidth=size;ctx.stroke();
      }
    }
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  tex.name=inside?'Vellum | inked side':'Vellum | rubbed edges and drypoint rules';
  tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const group=new THREE.Group();group.name='묶인 양피지 편지';
  const face=new Batch(),back=new Batch(),edges=new Batch(),twine=new Batch(),wax=new Batch();
  const turns=2.44,end=1.164;
  const axis=30.1;
  const width=236;
  const R=(x,a,r)=>V(x,axis+r*cos(a),r*sin(a));
  const sheet=(u,t,d)=>{
    const f=2*u-1,corner=abs(f)**3;
    let a=end+(t-1)*turns*tau+.052*f+.024*sin(7*u+.6)+.042*sin(2*tau*t+4*u);
    a+=Math.pow(t,14)*(.039*cos(18*u)+.16*corner);
    const x=f*width*.5 + corner*(.67*sin(39*t+u*11)+.28*sin(t*103)-f*1.14*cos(t*15));
    const coil=15.85+4.6*(1-f*f)+(12.55+5.65*f*f)*t-4.36*(1-f*f)*t;
    let r=coil+.68*sin(10*u+3*t)+.32*sin(a*3+4*u);
    r+=corner*(.32*sin(4*a+11*u)+.12*cos(9*a))+d;
    r+=t**28*(5.4*corner+1.3*sin(9*u)**2);
    const p=R(x,a,r);
    p.y+=.86*cos(5*u+.3)+corner*(1.46+.82*sin(a*2+u*5));
    if(p.y<2.2)p.y=1.1+.5*p.y;
    return p;
  };
  const U=28,T=116;
  for(const outer of [true,false]){
    const batch=outer?face:back;
    batch.grid(U,T,(u,t)=>{
      const p=sheet(u,t,outer ? .94:-.94);
      const x=abs(p.x);
      const exposed=clamp((t-.545)*14);
      const worn=.73+.27*clamp(min(u,1-u)*21);
      const inner=C(0x835134).lerp(C(0xb27d51),clamp(x/115)**2);
      const c=outer?inner.clone().lerp(C(0xdcc6b1),exposed):C(0x996444).lerp(C(0xe2b78d),clamp(x/115)**4);
      const underKnot=exp(-((x/18)**2))*clamp((p.y-44)/16);
      const underSeal=clamp(1-Math.hypot(x/25,(p.y-43)/25))*clamp(p.z/20);
      c.multiplyScalar(worn*(1-.34*underKnot-.59*underSeal));
      if(outer)c.multiplyScalar(.79+.21*clamp((t-.58)/.034));
      return [p,c];
    },outer);
  }
  // A dark cut and a narrow highlight expose every layer of the spiral.
  for(const side of [0,1]){
    edges.grid(T,3,(t,v,i,j)=>{
      const p=sheet(side,t,mix(-.94,.94,v));
      p.x+=(side?1:-1)*.28*sin(v*PI);
      const color=C([0xb1652d,0xe39a50,0xffdb81,0xcc8441][j]);
      return [p,color.multiplyScalar(.91+.08*cos(31*t))];
    },side===0);
    edges.grid(U,3,(u,v,i,j)=>{
      const p=sheet(u,side,mix(-.94,.94,v));
      p.y+=(side?-1:1)*.42*sin(v*PI);
      return [p,C([0x6b351d,0xae5828,0xe19748,0xf5be6b][j])];
    },side===1);
  }

  // Waxed three-ply linen. Carry a subtly lobed section along the thread
  // and rotate the lobes around the tangent to preserve the lay at bends.
  function cord(points,r,steps,shrink=false,closed=false){
    const curve=new THREE.CatmullRomCurve3(points,closed);
    const frame=curve.computeFrenetFrames(steps,closed);
    const length=curve.getLength(),turns=closed?Math.round(length/25.2):length/25.2;
    const pts=curve.getSpacedPoints(steps);
    const width=r<1?6:12;
    twine.grid(width,steps,(u,t,i,j)=>{
      const a=tau*(u+t*turns);
      const b=cos(tau*u*3);
      const scale=shrink?1-.49*clamp((t-.82)/.18):1;
      const s=r*scale*(.985+.099*b);
      const p=pts[j].clone().addScaledVector(frame.normals[j],s*cos(a))
        .addScaledVector(frame.binormals[j],s*sin(a));
      const c=C(0x0f4d4e).lerp(C(0x398e81),.53+.47*b);
      if(shrink&&t>.94)c.lerp(C(0x9fb493),.36);
      return [p,c.multiplyScalar(.85+.078*cos(6.28*u))];
    },false,true);
    if(!closed){
      for(const j of [0,steps]){
        const rr=r*(shrink&&j ? .51:1);
        twine.grid(width,1,(u,t)=>{
          const a=tau*(u+turns*(j/steps)),s=rr*(.985+.099*cos(tau*u*3))*(1-.998*t);
          return [pts[j].clone().addScaledVector(frame.normals[j],s*cos(a)).addScaledVector(frame.binormals[j],s*sin(a)),C(0x276d67)];
        },j===0);
      }
    }
  }
  for(const sign of [-1,1]){
    const wrap=[];
    for(let i=0;i<48;i++){
      const a=tau*i/48;
      const x=sign*(2.56+.92*cos(a*2-.5)+.52*sin(a*3-.3))-.8*cos(a);
      const t=1+((a-end)-tau*clamp((a-end+.3)/.54))/(turns*tau);
      const r=20.45+8.19*t+.68*sin(5+3*t)+.47*sin(a*3+2)+2.86;
      const p=R(x,a,r);
      p.y-=.59;wrap.push(p);
    }
    cord(wrap,1.92,104,false,true);
  }
  const bow=(points,r,n,loose=false)=>cord(points.map(p=>V(...p)),r,n,loose);
  bow([[-1,62,2],[-13,70,-7],[-28,75,-12],[-42,73,-9],[-48,69,-3],
    [-43,65,6],[-27,63,9],[-12,63,7],[0,63,1]],2.06,64);
  bow([[1,62,-2],[13,70,-10],[31,75,-11],[44,72,-5],[45,68,3],
    [37,66,10],[21,65,10],[9,64,7],[-1,61,0]],2.06,62);
  bow([[-3,63,1],[-11,61,10],[-20,57,18],[-27,50,28],[-37,43,32],
    [-46,37,34],[-56,36,36]],2.02,45,true);
  bow([[1,63,2],[13,61,11],[22,55,21],[26,45,30],[25,34,34],[29,23,35],
    [37,17,33]],2.04,44,true);
  bow([[-6,62,1],[-5,67,2],[-2,69,3],[2,67,3],[5,63,0],[3,60,-3],[-2,61,-5],
    [-4,65,-4],[-1,67,-2],[4,66,1],[6,62,4],[5,60,6]],2.63,39);
  bow([[-3,61,5],[-2,66,6],[1,68,4],[4,68,-2],[3,64,-6],[1,61,-6]],1.94,22);
  for(let j=0;j<3;++j){
    const t=j-1;
    bow([[-54,36,36],[-56,36+t,36+t*.3],[-59+t,35+2*t,37+t*.6]],.52,6,true);
    bow([[36,18,33],[38,16+t,33+.64*t],[41+2*t,14+2.7*t,33+1.5*t]],.56,6,true);
  }

  // Burgundy sealing wax pressed onto the overlap, capturing both strands.
  const tilt=1.07;
  const N=V(0,cos(tilt),sin(tilt)),Y=V(0,sin(tilt),-cos(tilt));
  function stamp(x,y,depth){
    return R(x,tilt,depth).addScaledVector(Y,y);
  }
  const rings=[
    [.02,20,0x661b23],[11.3,20,0x66151f],[14.9,22,0x7e1926],
    [16.1,25,0x942031],[16.42,28.8,0xbc2031],[16.03,31.2,0xd5353c],
    [14.8,33.7,0xea403f],[13.4,34.7,0xe33239],[12.1,34.85,0xa01823],
    [11.6,34.37,0x981324],[11,34.65,0xdc3131],[10.6,35.31,0xf05041],
    [10,35.18,0xe23130],[9.4,34.44,0x9c1420],[8.81,34.75,0xb4232c],[.02,34.81,0xb5202b]
  ];
  wax.grid(48,rings.length-1,(u,v,i,j)=>{
    const [r,depth,c]=rings[j],a=u*tau;
    const outer=clamp((r-10.6)/4.6);
    const waviness=outer*(.7*sin(3*a+1)+.88*sin(5*a)+.61*sin(8*a+.59)+.35*sin(12*a));
    const x=(r+waviness)*cos(a),y=(r+waviness)*sin(a);
    const d=depth+outer*(.85*sin(4*a+.3)+.38*sin(11*a));
    return [stamp(x,y,d),C(c).multiplyScalar(.68)];
  },false,true);
  // A pressed sprig, left in the same wax as the field.
  function vein(p,q,w){
    wax.grid(4,6,(u,t)=>{
      const f=Math.pow(max(.001,sin(PI*t)),.73);
      const x=mix(p[0],q[0],t)+(2*u-1)*f*w;
      const y=mix(p[1],q[1],t)-(2*u-1)*f*w*(q[0]-p[0])/(q[1]-p[1]);
      const depth=34.63+1.38*f*sin(u*PI);
      return [stamp(x,y,depth),C(0xcf302e).lerp(C(0xff5944),sin(u*PI)*.35)];
    });
  }
  wax.grid(4,12,(u,t)=>{
    const x=-3+6*t+.66*sin(4*tau*t*.24)+(u-.5)*1.11;
    return [stamp(x,-7.85+15.24*t,34.62+sin(u*PI)*.85),C(0xf35144)];
  });
  vein([-2.1,-5.4],[-6.26,-1.63],1.04);
  vein([-.99,-4.12],[5.37,-1.45],.81);
  vein([-.64,-1.79],[-4.63,3.67],1.26);
  vein([.2,.05],[6.41,3.13],.89);
  vein([.76,1.97],[-1.38,7.22],1.22);
  vein([1.34,3.01],[4.81,6.69],1.19);
  face.finish(group,'Vellum | buttercream and ochre',.82,{map:vellum()});
  back.finish(group,'Vellum | iron gall ink',.85,{map:vellum(true)});
  edges.finish(group,'Parchment | worn cut edge',.77,{side:THREE.DoubleSide});
  twine.finish(group,'Sea-green flax | twisted tie',.69);
  wax.finish(group,'Sealing wax | stamped carmine',.37);
  const box=new THREE.Box3().setFromObject(group);
  for(const child of group.children)child.geometry.translate(0,-box.min.y,0);
  return group;
}
