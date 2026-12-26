import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.51,.76,1];
const {sin,cos,PI,pow}=Math, TAU=2*PI, V=(...p)=>new THREE.Vector3(...p);
const C=(n)=>new THREE.Color(n);
const mix=THREE.MathUtils.lerp;

// 부러진 큰 가지. A fallen bough, resting on the crook of the fork.
export function createProp(){
  let seed=316361;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group=new THREE.Group();
  group.name='부러진 큰 가지';
  // Fissures are drawn in the direction of growth. The broken ends have their
  // own concentric rings and splintered, faceted sapwood.
  const paint=document.createElement('canvas');paint.width=768;paint.height=512;
  const ctx=paint.getContext('2d');
  ctx.fillStyle='#eedac2';ctx.fillRect(0,0,768,512);
  for(let i=0;i<660;i++){
    const x=rand()*940-180,y=rand()*512,d=rand()-.5;
    const broad=i<130, len=40+rand()*(broad?270:136),w=broad?2+9*rand():.42+rand()*1.44;
    const mark=(dy,width,color)=>{
      ctx.beginPath();
      for(const k of [-1,1])for(let j=0;j<=14;j++){
        const u=k<0?j/14:1-j/14,t=x+len*u;
        const f=5.9*sin(t*.021+y*.043)+3.4*sin(t*.052+y*.033)+1.94*sin(t*.093+y*.07);
        ctx.lineTo(t,y+dy+f+width*k*sin(u*PI));
      }
      ctx.fillStyle=color;ctx.fill();
    };
    for (const off of [-512,0,512]){
      if(y+off < -28||y+off>540)continue;
      if(d<-.19)mark(off+.86*w,w*.74,'#fff9c968');
      mark(off,w,d<-.21?(broad?'#541a1145':'#3715287c'):d>.13?'#fff3ce59':'#85371932');
    }
  }
  const bark=new THREE.CanvasTexture(paint);
  bark.wrapS=bark.wrapT=THREE.RepeatWrapping;
  bark.colorSpace=THREE.SRGBColorSpace;bark.anisotropy=4;
  function material(name,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true,side:THREE.DoubleSide});
  }
  const wood=material('Twisted chestnut bark',.87,bark);
  const cut=material('Fresh splinters and heartwood',.73);
  const moss=material('Golden cushion moss',.95);
  const spores=material('Apricot shelf fungi',.76);
  const leaf=material('Last leaves, russet tips',.58);
  const bins=new Map();
  function surface(m,n,k,f){
    const pos=[],uv=[],color=[],ix=[];
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
      const [p,c,u=i/n,v=j/k]=f(i/n,j/k,i,j);
      pos.push(...p.toArray());color.push(c.r,c.g,c.b);uv.push(u,v);
      const a=j*(n+1)+i,b=a+n+1;
      if(i<n&&j<k)ix.push(a,a+1,b,b,a+1,b+1);
    }
    const g=new THREE.BufferGeometry();
    for(const [name,a,n] of [['position',pos,3],['uv',uv,2],['color',color,3]])g.setAttribute(name,new THREE.Float32BufferAttribute(a,n));
    g.setIndex(ix);g.computeVertexNormals();
    const N=g.attributes.normal;
    for(let j=0;j<=k;j++){
      const a=j*(n+1),b=a+n;
      if(V().fromBufferAttribute(g.attributes.position,a).distanceToSquared(V().fromBufferAttribute(g.attributes.position,b))<1e-11){
        const norm=V().fromBufferAttribute(N,a).add(V().fromBufferAttribute(N,b)).normalize();
        N.setXYZ(a,norm.x,norm.y,norm.z);N.setXYZ(b,norm.x,norm.y,norm.z);
      }
    }
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g);
  }
  // Parallel transported frames allow the grain to follow each elbow cleanly.
  function stem(data,n,steps,broken=0,tint=0xa26440){
    const path=new THREE.CatmullRomCurve3(data.map(p=>V(...p.slice(0,3))),false,'catmullrom',.44);
    const phase=6*rand(),bands=n/3,base=C(tint),extent=path.getLength(),r0=data[0][3];
    const ridges=Array.from({length:n},()=>rand()),splits=Array.from({length:n},()=>rand()**3);
    const stations=[];
    let up=V(0,1,0);
    for(let j=0;j<=steps;j++){
      const t=j/steps,p=path.getPoint(t),axis=path.getTangent(t);
      const a=t*(data.length-1),idx=Math.min(data.length-2,Math.floor(a));
      up=up.clone().addScaledVector(axis,-axis.dot(up)).normalize();
      stations.push({p,axis,up,side:axis.clone().cross(up),r:mix(data[idx][3],data[idx+1][3],a-idx)});
    }
    function point(t,a,scale=1,off=0){
      const q=t*steps,i=Math.min(Math.floor(q),steps-1),{p,up,side,axis,r}=stations[i],next=stations[i+1];
      const j=Math.round(a/TAU*n+n*10)%n;
      const angle=a+.088*sin(phase+t*7)+.046*sin(t*17+a*2);
      const offset=scale*mix(r,next.r,q-i)*(1+.058*sin(3*a+t*5)+.042*cos(7*a+t*10)+.041*sin(a*bands+phase)+.046*ridges[j]);
      const tip=broken<0?(1-t)**28:broken>0?t**28:0;
      const split=tip*Math.sign(broken)*mix(r,next.r,q-i)*(.15*sin(3*a+phase)+.62*splits[j]-.17);
      return p.clone().lerp(next.p,q-i).addScaledVector(up.clone().lerp(next.up,q-i),offset*cos(angle))
        .addScaledVector(side.clone().lerp(next.side,q-i),offset*sin(angle)).addScaledVector(axis,off+split);
    }
    surface(wood,n,steps,(u,t,i)=>{
      const a=u*TAU,j=i%n;
      const lit=.83+.15*cos(a)+.14*sin(a*bands+phase)+.27*(ridges[j]-.5)+.076*sin(a*4+8*t);
      return [point(t,a),base.clone().multiplyScalar(lit),t*Math.min(1.58,extent/r0*.076)+phase,u];
    });
    for(const t of (broken<0?[0,1]:[1])){
      const {axis,p,r}=stations[t*steps];
      const layers=[[1,0,0x764021],[.936,.068,0xd28d50],[.898,.058,0xffdb91],[.75,.035,0xf3bb6a],
        [.714,.037,0xb86732],[.68,.046,0xefaa54],[.53,.055,0xf3b568],[.483,.048,0xb66838],
        [.45,.041,0xe69952],[.264,.047,0xe9a45a],[.23,.044,0xb16438],[.191,.05,0xe29a5a],[.002,.03,0xb76335]];
      const center=p.clone().addScaledVector(stations[t*steps].side,-.1*r);
      surface(cut,n,layers.length-1,(u,v,i,j)=>{
        const [k,d,c]=layers[j],edge=point(t,u*TAU);
        const h=edge.clone().sub(p).dot(axis);
        const q=center.clone().lerp(edge,k).addScaledVector(axis,d*r*(t?1:-1)+h*(k**4-k));
        const light=i%n===1||i%n===8||i%n===21?.67:.92+.13*sin(u*6*TAU);
        return [q,C(c).multiplyScalar(light)];
      });
      if(!broken)continue;
      const sign=t?1:-1;
      for(let k=0;k<n;k+=6){
        const a=k*TAU/n,L=(.35+.68*rand())*r,B=.16+rand()*.14;
        const foot=point(t,a,.84,-sign*.17*r),tip=point(t,a+.02,.93,sign*L);
        const outline=[point(t,a-B,.92,-sign*.24*r),point(t,a,.6,-sign*.25*r),
          point(t,a+B,.89,-sign*.26*r),point(t,a,1,-sign*.27*r)];
        surface(cut,4,2,(u,v,i,j)=>{
          const q=outline[i%4].clone().lerp(tip,[0,.55,.995][j]);
          if(j===1)q.lerp(foot,.085);
          return [q,C([0xc8763a,0xffda8b,0xf6b864,0x99532d][i%4]).multiplyScalar(.8+v*.24)];
        });
      }
    }
    return point;
  }
  const trunk=stem([[1.05,.17,.37,.148],[.83,.145,.185,.135],[.63,.145,.105,.133],[.36,.19,.036,.123],
    [.125,.255,-.016,.135],[-.09,.246,-.064,.107],[-.28,.212,-.156,.092],[-.542,.173,-.144,.085],
    [-.75,.098,-.22,.063],[-1.025,.062,-.29,.05],[-1.233,.15,-.455,.037]],30,45,-1);
  const fork=stem([[.106,.244,-.02,.087],[-.116,.251,.02,.099],[-.248,.218,.178,.085],[-.487,.159,.24,.069],
    [-.625,.1,.375,.06],[-.82,.045,.468,.046],[-1.15,.115,.46,.028]],21,26,1,0x945432);
  stem([[-.426,.171,-.154,.073],[-.518,.226,-.272,.068],[-.495,.372,-.447,.047],[-.573,.407,-.631,.034],
    [-.656,.507,-.702,.021]],15,19,1);
  stem([[-.516,.32,-.395,.034],[-.745,.381,-.425,.026],[-.91,.377,-.536,.015]],12,10,1);
  const upright=stem([[.246,.192,.015,.089],[.177,.31,-.067,.075],[.226,.447,-.164,.059],[.142,.62,-.23,.048],[.178,.754,-.236,.037]],18,19,1,0xb16b3f);
  stem([[.22,.44,-.16,.045],[.394,.518,-.24,.036],[.532,.641,-.259,.021]],12,12,1);
  stem([[.713,.162,.15,.068],[.725,.286,.163,.054],[.786,.382,.132,.042]],15,10,1);
  stem([[-.39,.183,.196,.048],[-.434,.31,.28,.031],[-.487,.387,.277,.018]],12,10,1);
  stem([[-.93,.07,-.277,.036],[-.961,.186,-.181,.023],[-1.11,.348,-.116,.015],[-1.28,.404,-.147,.006]],10,14);
  stem([[-.968,.19,-.178,.012],[-.936,.192,-.138,.007],[-.896,.178,-.1,.003]],7,5);
  function scar(branch,t0,t1,a,b){
    const rings=[[1.04,.976,0x8f4c28],[.81,1.078,0xaa6230],[.68,1.083,0xd68441],[.5,1.116,0xb26531],[.41,1.088,0x602f22],[.13,1.033,0x4a2a1f]];
    surface(wood,19,rings.length-1,(u,v,i,j)=>{
      const [s,d,c]=rings[j];
      const t=mix(t0,t1,.5+.5*s*cos(u*TAU));
      const q=branch(t,a+b*s*sin(u*TAU)+.13*cos(u*TAU),d);
      return [q,C(c),.5+.21*s*cos(u*TAU),.5+.18*s*sin(u*TAU)];
    });
  }
  scar(trunk,.071,.191,-1.4,.51);
  scar(trunk,.546,.65,1.4,.43);
  scar(fork,.437,.591,-1.34,.53);
  // Irregular cushions nestle into the upward-facing furrows.
  function cushion(branch,t0,t1,angle,width,seed){
    surface(moss,11,26,(u,v)=>{
      const w=sin(PI*v)**.36;
      const a=angle+(u-.5)*width*w*(.87+.25*sin(42*v+seed))+.14*sin(12*v+seed)+.055*sin(22*u+13*v);
      const t=mix(t0,t1,v)+.009*sin(16*u+22*v+seed)*w;
      const h=sin(PI*u)**.37*w;
      const puff=sin(30*u+17*v)*.5+.5*sin(58*v+8*u);
      const q=branch(t,a,.974+h*(.167+.084*puff));
      const c=C(0x394123).lerp(C(0x5f7d27),h).lerp(C(0xb3ae33),.33*h*(sin(31*v+seed+9*u)+1)).multiplyScalar(.88+.28*puff);
      return [q,c];
    });
  }
  cushion(trunk,.045,.346,-.22,1.8,3);
  cushion(trunk,.335,.544,.16,1.9,2);
  cushion(trunk,.572,.818,-.22,1.65,1);
  cushion(fork,.13,.52,.06,1.55,6);
  cushion(fork,.55,.74,.12,1.07,.3);
  cushion(upright,.05,.413,-.67,1.2,1);

  // Small brackets grow in tiered fans from the old bark.
  function bracket(branch,t,a,r){
    const mid=branch(t,a,.85),dir=branch(t,a,1.02).sub(mid);dir.y=0;dir.normalize();
    const across=V(0,1,0).cross(dir);
    const rings=[[.04,.25,0x7e361c],[.48,.41,0xad4621],[.66,.34,0xdd6e2b],[.73,.29,0xb1441a],
      [.91,.19,0xee9a47],[1,.106,0xffde8b],[.987,.018,0xf9c07e],[.57,-.11,0xd27b43],[.035,-.35,0x804126]];
    surface(spores,14,rings.length-1,(u,v,i,j)=>{
      const [d,h,color]=rings[j],angle=(u-.5)*3.29,D=r*d*(1+.035*sin(23*u+11*t));
      const q=mid.clone().addScaledVector(dir,cos(angle)*D*.93).addScaledVector(across,sin(angle)*D*1.12);
      q.y+=r*(h+.059*sin(15*u+22*t)*d+.019*sin(35*u)*d);
      return [q,C(color).multiplyScalar(.89+.11*sin(PI*u))];
    });
  }
  bracket(trunk,.32,-1.01,.104);
  bracket(trunk,.253,-1.34,.073);
  bracket(trunk,.384,-1.38,.065);
  bracket(fork,.37,-.98,.049);
  bracket(fork,.433,-1.18,.032);

  function blade(start,tip,w,top){
    const root=V(...start),line=V(...tip).sub(root),across=V(0,1,0).cross(line).normalize();
    const normal=line.clone().cross(across).normalize();
    surface(leaf,4,10,(u,v,i,j)=>{
      const side=2*u-1,amp=.021+pow(sin(v*PI),.65)*(j%2?.8:1);
      const q=root.clone().addScaledVector(line,v).addScaledVector(across,w*side*amp);
      q.addScaledVector(normal,w*(.51*sin(v*PI)-Math.abs(side)*amp*.38+.24*side*sin(1.5*PI*v)));
      const c=C(0x5d5c1b).lerp(C(top),.32+.66*v);
      if(i===2)c.lerp(C(0xf5d55b),.43);
      return [q,c];
    });
  }
  blade([-1.18,.38,-.132],[-1.41,.345,-.038],.067,0xd79426);
  blade([-1.116,.35,-.113],[-1.154,.305,.097],.074,0xb2af26);
  blade([-1.25,.398,-.143],[-1.39,.434,-.31],.068,0xe8b52b);
  blade([-.936,.192,-.138],[-.805,.157,-.022],.053,0xadbb31);
  const bounds=new THREE.Box3();
  for(const [m,batch] of bins){
    const g=mergeGeometries(batch,false);
    g.computeBoundingBox();bounds.union(g.boundingBox);
    const ob=new THREE.Mesh(g,m);ob.name=m.name;group.add(ob);
    for(const part of batch)part.dispose();
  }
  const center=bounds.getCenter(V());
  group.children.forEach(o=>o.geometry.translate(-center.x,-bounds.min.y,-center.z));
  return group;
}
