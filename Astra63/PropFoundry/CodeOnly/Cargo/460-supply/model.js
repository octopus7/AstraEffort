import * as THREE from 'three';

// 보급품 짚단 — loose camp straw, lashed at two points, cut end at +X.
// Grounded lengthwise on Y=0. Each supply tie runs underneath the bundle.
export const view=[.774,.52,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const tau=Math.PI*2;
const {cos,sin,exp}=Math;
function surface(group,name,roughness,double=false){
  const pos=[],tints=[],tex=[],index=[];
  return {
    vert(p,c,u=0,v=0){
      pos.push(p.x,p.y,p.z);tints.push(c.r,c.g,c.b);tex.push(u,v);
      return pos.length/3-1;
    },
    tri(...ii){index.push(...ii);},
    join(a,b){
      a.forEach((v,i)=>{
        const j=(i+1)%a.length;
        index.push(v,b[i],a[j],a[j],b[i],b[j]);
      });
    },
    finish(){
      const geo=new THREE.BufferGeometry();
      for(const [name,data,n] of [['position',pos,3],['color',tints,3],['uv',tex,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
      geo.setIndex(index);geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
      const mesh=new THREE.Mesh(geo,mat);mesh.name=name;group.add(mesh);
    }
  };
}

export function createProp(){
  let seed=42516;
  const r=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const rand=(a,b)=>a+(b-a)*r();
  const pick=arr=>arr[Math.floor(r()*arr.length)];
  const group=new THREE.Group();group.name='보급품 짚단';
  const straw=surface(group,'Sun-dried straw • bundled stalks',.85);
  const chaff=surface(group,'Loose straw • folded blades',.84,true);
  const rope=surface(group,'Twisted hemp cord',.86);
  const linen=surface(group,'Madder red cloth • binding and fray',.9,true);
  const shade=C(0x603116),gold=C(0xeeb458),hemp=C(0x754325);
  const fibers=[0xb77d29,0xc58730,0xae6825,0xd1983c,0xd49e39,0xba862c,0xad8331,0xc39b47];
  const front=-Math.PI/2;
  const radial=a=>V(0,cos(a),-sin(a));
  const axis=V(1,0,0);
  const belt=[-.296,.288];
  const valley=x=>exp(-(((x-belt[0])/.074)**2))+exp(-(((x-belt[1])/.069)**2));
  const height=x=>.278+.019*Math.max(-x,0)+.004*sin(11*x);
  function bundle(x,a,R=1){
    const flare=Math.max(0,-x-.3)*.19;
    const f=1-.162*valley(x)+flare;
    const scale=R*f*(1+.015*sin(5*a+x*4)+.008*cos(3*a-x*3));
    return V(x,Math.max(0,height(x)+cos(a)*scale*.266),-sin(a)*scale*.286+.006*cos(x*8));
  }

  // Each tuft has an angled, lightly beveled cut and a slightly different
  // length. The rings interlock to make a solid, irregular bunch at each end.
  function stalk(a,d,thickness,outer){
    const x0=rand(-.603,-.515)-(outer?.018:0),x1=rand(.499,.563);
    const tint=C(pick(fibers)).multiplyScalar(rand(.83,1.04)*(.78+.21*d));
    const twist=rand(-.074,.074), skew=rand(-.018,.018);
    const rotate=r()*tau;
    const n=6;
    let last;
    const path=[x0,x0+.014,-.391,-.33,-.297,-.246,0,.235,.288,.328,.40,x1-.011,x1];
    if(!outer)path.splice(2,9,-.295,0,.288);
    const profile=Array.from({length:n},(_,i)=>[rotate+i*tau/n,rand(.89,1.14)]);
    path.forEach((x,j)=>{
      const end=j===0||j===path.length-1, s=(x-x0)/(x1-x0);
      const pinch=valley(x);
      const q=bundle(x,a+twist*x,d);
      const normal=1+.08*sin(a*3+x*9);
      const thick=thickness*(1-.16*pinch)*(end?.83:1)*normal;
      const level=1-.29*pinch;
      const edge=profile.map(([phase,m])=>{
        const off=radial(phase).multiplyScalar(thick*m);
        const p=q.clone().add(off);
        p.x+=skew*cos(phase)*Math.abs(2*s-1);
        p.y=Math.max(0,p.y);
        return p;
      });
      const row=edge.map((p,k)=>{
        const col=tint.clone().multiplyScalar(level*(.87+.18*cos(profile[k][0]-a)));
        if(end)col.lerp(gold,.39);
        return straw.vert(p,col,k/n,s);
      });
      if(last)straw.join(last,row);
      if(end){
        const center=straw.vert(q,mix(tint,shade,.48),.5,.5);
        const ring=edge.map((p,i)=>straw.vert(p,mix(tint,gold,rand(.21,.76)),.5+.5*cos(profile[i][0]),.5+.5*sin(profile[i][0])));
        ring.forEach((id,i)=>{
          const next=ring[(i+1)%n];
          if(!j)straw.tri(center,id,next);else straw.tri(center,next,id);
        });
      }
      last=row;
    });
  }
  for(const [n,d,thick] of [[1,0,.049],[7,.197,.037],[13,.401,.033],[19,.604,.033],[28,.793,.031],[34,.921,.0275]]){
    const ph=r()*tau;
    for(let i=0;i<n;i++)stalk(ph+i*tau/n,d+rand(-.016,.016),thick,d>.9);
  }
  // Split straw lies along the bundle surface and breaks into flyaway tips.
  function blade(x0,x1,a,R,width,spread,upturn,tint){
    const seq=[x0,...[-.438,-.354,-.311,-.279,-.242,-.156,.043,.182,.256,.29,.329,.399].filter(x=>x>x0+.017&&x<x1-.017),x1];
    if(seq.length<4)seq.splice(1,0,x0+(x1-x0)*.37,x0+(x1-x0)*.67);
    let last;
    const twist=rand(-.16,.16);
    seq.forEach((x,j)=>{
      const t=(x-x0)/(x1-x0);
      const f=spread<0?(1-t)**2:t*t;
      const bend=upturn*f*(1-valley(x))+.019*sin(x*12+a*4);
      const angle=a+twist*x+spread*f;
      const w=width*(.14+.86*(1-f)**.55);
      const col=tint.clone().multiplyScalar((.93-.33*valley(x))*(1+.14*f));
      const row=[-1,0,1].map(k=>{
        const p=bundle(x,angle+k*w*3.73,R+bend+(k===0?w*1.31:0));
        return chaff.vert(p,col.clone().multiplyScalar(k<0?.78:1),(k+1)/2,t);
      });
      if(last)for(let k=0;k<2;k++)chaff.tri(last[k],row[k],last[k+1],last[k+1],row[k],row[k+1]);
      last=row;
    });
  }
  for(let i=0;i<68;i++){
    const a=i*tau/68+rand(-.026,.026);
    blade(rand(-.619,-.479),rand(.461,.564),a,rand(.986,1.025),rand(.005,.017),rand(-.096,.091),rand(-.03,.056),C(pick(fibers)).lerp(gold,.34));
  }
  // Some of the topmost blades escaped the second tie and curled up while drying.
  for(const [a,L,span,flare,colour] of [[-.22,.227,.41,.197,0xddac51],[-.34,.163,.38,.127,0xc38d36],[-.828,.238,-.25,.11,0xe9bd5d],[-1.41,.221,.31,.116,0xbd9133],[-1.976,.185,.24,.118,0xe2ac43],[.452,.202,.27,.14,0xdda946],[.7,.241,-.29,.15,0xda9437],[1.42,.18,.42,.091,0xb58932]]){
    const x0=span<0?-L:-.308, x1=span<0?.304:L;
    blade(x0,x1,a,1.025,.013,span,flare,C(colour));
  }
  for(let s of [-1,1]){
    for(let i=0;i<51;i++){
      const a=i*tau/51+rand(-.071,.071);
      const far=rand(.543,s===1?.642:.729),near=rand(.351,.431);
      const R=rand(.699,.99);
      const flair=cos(a)<-.53?rand(-.16,.045):rand(.011,.248);
      blade(s<0?-far:near,s<0?-near:far,a,R,rand(.005,.016),s*rand(.074,.34),flair,C(pick(fibers)).lerp(gold,rand(.09,.47)));
    }
  }

  // A continuous red cloth strip sits beneath the first pair of lashings.
  const red=C(0xa42c20), darkRed=C(0x721e18),pale=C(0xd85732);
  const bandPos=(x,a,radius)=>bundle(x,a,1.066).addScaledVector(radial(a),radius);
  const bandWidth=.132;
  let last;
  for(const [s,bump,c] of [[-1,0,darkRed],[-.96,.004,pale],[-.84,.005,red],[-.76,.004,darkRed],[-.68,.0045,pale],[0,.003,red],[.7,.005,red],[.77,.004,darkRed],[.9,.005,pale],[1,0,darkRed]]){
    const row=Array.from({length:48},(_,i)=>{
      const a=tau*i/48;
      const x=belt[0]+s*bandWidth*.5+.003*cos(4*a);
      return linen.vert(bandPos(x,a,bump),c.clone().multiplyScalar(.93+.116*sin(a*6+s)),(s+1)/2,i/48);
    });
    if(last)linen.join(last,row);last=row;
  }
  // Lapped three-ply cord. The strand valleys advance around the section as
  // it travels, forming a continuous spiral of light rather than stacked rings.
  function cord(points,radius,closed,cycles,color,taper=0){
    const n=9,rows=points.length;
    let u=axis.clone(),last,first;
    points.forEach((p,i)=>{
      const a=points[closed?(i-1+rows)%rows:Math.max(0,i-1)];
      const b=points[closed?(i+1)%rows:Math.min(rows-1,i+1)];
      const tangent=b.clone().sub(a).normalize();
      if(Math.abs(tangent.dot(u))>.97)u=V(0,1,0);
      u.addScaledVector(tangent,-u.dot(tangent)).normalize();
      const v=u.clone().cross(tangent);
      const t=i/(closed?rows:rows-1);
      const row=Array.from({length:n},(_,j)=>{
        const angle=j*tau/n;
        const ply=.5+.5*cos(3*angle+cycles*t*tau);
        const R=radius*(1-taper*t*t)*(.88+.13*ply);
        const q=p.clone().addScaledVector(u,cos(angle)*R).addScaledVector(v,sin(angle)*R);
        return rope.vert(q,color.clone().multiplyScalar(.54+.72*ply),t,j/n);
      });
      if(last)rope.join(last,row);else first=row;
      if(!closed&&(i===0||i===rows-1)){
        const center=rope.vert(p,color);
        row.forEach((id,j)=>{
          if(!i)rope.tri(center,id,row[(j+1)%n]);else rope.tri(center,row[(j+1)%n],id);
        });
      }
      last=row;
    });
    if(closed)rope.join(last,first);
  }
  const ropePoint=(band,offset,a)=>{
    const x=belt[band]+offset+.003*cos(a*4);
    return bandPos(x,a,band===0?.019:.013);
  };
  for(let b=0;b<2;b++){
    for(const offset of [-.015,.015]){
      const points=Array.from({length:84},(_,i)=>ropePoint(b,offset,tau*i/84));
      cord(points,.016,true,28,hemp);
    }
  }
  function curved(b,pts,width,taper=0){
    const center=ropePoint(b,0,front+.197);
    const curve=new THREE.CatmullRomCurve3(pts.map(q=>center.clone().add(V(...q))));
    cord(curve.getPoints(pts.length*2),width,false,4,hemp,taper);
  }
  for(let b=0;b<2;b++){
    curved(b,[[-.018,.051,-.016],[-.018,.02,.009],[-.04,.003,.012],[-.023,-.022,.024],[.025,-.012,.019],[.027,.029,.008],[.016,.052,-.019]],.014);
    curved(b,[[.011,-.037,-.012],[.024,-.011,.023],[.007,.02,.03],[-.018,.019,.027],[-.019,-.015,.007],[-.011,-.048,-.001]],.014);
    curved(b,[[-.024,.013,.018],[-.049,-.023,.031],[-.068,-.058,.039],[-.061,-.097,.044],[-.07,-.119,.041]],.011,.27);
    curved(b,[[.018,.017,.021],[.041,-.019,.039],[.069,-.041,.031],[.102,-.054,.027]],.011,.35);
  }
  // Loose double-thickness end of the binding cloth tucked through the knot.
  const origin=ropePoint(0,0,front+.197);
  last=null;
  for(const [j,[x,y,z,w]] of [[0,.014,-.018,.016],[.018,-.032,.013,.023],[.031,-.072,.025,.029],[.021,-.128,.036,.032],[.012,-.165,.031,.035],[.009,-.18,.028,.034]].entries()){
    const row=[-1,-.8,0,.8,1].map((k,i)=>{
      const p=origin.clone().add(V(x+k*w,y-.009*k+(j===5&&i===2?.022:0),z+cos(k*4+j*.6)*.005));
      return linen.vert(p,i===0||i===4?darkRed:i===1?pale:red,i/4,j/5);
    });
    if(last)for(let k=0;k<4;k++)linen.tri(last[k],last[k+1],row[k],row[k],last[k+1],row[k+1]);
    last=row;
  }
  for(const m of [straw,chaff,rope,linen])m.finish();
  return group;
}
