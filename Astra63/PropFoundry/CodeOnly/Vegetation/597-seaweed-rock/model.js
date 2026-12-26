import * as THREE from 'three';

// 해조류 덮인 바위 • intertidal boulder, bed at y=0. The short wrack has
// paired floats and divided fronds. Broad kelp blades fold over the rim.
export const view = [.49,.38,1];

export function createProp(){
  const rock = new THREE.Group();
  rock.name='해조류 덮인 바위';
  const pi=Math.PI, tau=2*pi, sin=Math.sin,cos=Math.cos;
  let seed=597061;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const rr=(a,b)=>a+(b-a)*rng();
  const clamp=t=>Math.max(0,Math.min(1,t));
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=(value,k=1)=>new THREE.Color(value).multiplyScalar(k);
  const blend=(a,b,t)=>C(a).lerp(C(b),clamp(t));
  const Y=V(0,1),Z=V(0,0,1);
  const vertex=(p,c,u=0,v=0,w=0,n=null)=>({p,c,u,v,w,n});
  function batch(name,roughness,back=false){
    const positions=[],colors=[],uvs=[],normals=[],weights=[];
    function tri(a,b,c,hardness=0){
      const face=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));
      if(face.lengthSq()<1e-20)return;
      face.normalize();
      function emit(v,reverse){
        const n=v.n?v.n.clone().lerp(face,hardness).normalize():face.clone();
        if(reverse)n.negate();
        positions.push(v.p.x,v.p.y,v.p.z);
        normals.push(n.x,n.y,n.z);
        const t=v.c;
        if(reverse)colors.push(t.r*.64,t.g*.78,t.b*.89);
        else colors.push(t.r,t.g,t.b);
        uvs.push(v.u,v.v);weights.push(v.w);
      }
      emit(a,false);emit(b,false);emit(c,false);
      if(back){emit(c,true);emit(b,true);emit(a,true);}
    }
    function quad(a,b,c,d,hardness=0){
      tri(a,b,c,hardness);tri(a,c,d,hardness);
    }
    function finish(){
      const g=new THREE.BufferGeometry();
      for(const [key,data,count] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uvs,2],['windWeight',weights,1]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,count));
      const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness});
      m.name=name;const mesh=new THREE.Mesh(g,m);mesh.name=name;rock.add(mesh);
      return mesh;
    }
    return {tri,quad,finish};
  }
  const stone=batch('Sea-polished blue slate',.72);
  const weed=batch('Wet sugar kelp and ruffled sea lettuce',.46,true);
  const wrack=batch('Olive bladderwrack laminae',.52,true);
  const air=batch('Amber pneumatocysts',.39);
  const shell=batch('Limestone acorn barnacles',.76);

  // Weathered rock strata. Slant and pinch the section through a few old
  // fracture faces, leaving a broad irregular shelf for the holdfasts.
  function boulder(x,z,rx,rz,h,N,spin,lean,shade){
    const section=[
      [0,.79,0x303c4b],[.086,.94,0x414c57],[.34,1.01,0x586572],
      [.56,.978,0x66767b],[.611,.913,0x667676],[.687,.929,0x697a76],
      [.86,.777,0x73867b],[.955,.578,0x6b825a],[1,.28,0x536e49]
    ];
    const az=Array.from({length:N},(_,i)=>tau*i/N+spin+rr(-.045,.045));
    const size=az.map(a=>rr(.932,1.055)+.041*cos(3*a+1.4));
    const strength=az.map(()=>rr(.79,1.14));
    const squish=f=>Math.sign(f)*Math.pow(Math.abs(f),.82);
    const layer=section.map(([height,radius,tint],j)=>{
      return az.map((ang,i)=>{
        const a=ang+.04*sin(height*4+ang),r=radius*size[i]*rr(.979,1.019);
        const dy=height===0?0:(height+Math.min(1,height*3)*(.05*cos(a+.38)+.046*sin(a*2+1.1)+rr(-.019,.019)));
        const pos=V(x+rx*(r*squish(sin(a))+lean*height),
          h*dy,z+rz*(r*squish(cos(a))-.15*height));
        const c=C(tint,shade*strength[i]*rr(.88,1.12));
        return vertex(pos,c,i/N,height);
      });
    });
    const bottom=vertex(V(x,0,z),C(0x303a41),.5,0);
    const top=vertex(V(x+lean*rx,h*1.04,z-rz*.15),C(0x49613e),.5,1);
    for(let j=0;j<layer.length;j++)for(let i=0;i<N;i++){
      const row=layer[j],q=row[i],right=row[(i+1)%N],left=row[(i+N-1)%N];
      const below=j===0?bottom:layer[j-1][i],above=j===layer.length-1?top:layer[j+1][i];
      q.n=right.p.clone().sub(left.p).cross(above.p.clone().sub(below.p)).normalize();
    }
    for(let i=0;i<N;i++){
      const k=(i+1)%N;
      stone.tri(bottom,layer[0][k],layer[0][i],1);
      for(let j=1;j<layer.length;j++){
        const a=layer[j-1][i],b=layer[j-1][k],c=layer[j][k],d=layer[j][i];
        if(i%2===0)stone.quad(a,b,c,d,.61);else stone.quad(b,c,d,a,.55);
      }
      stone.tri(layer.at(-1)[i],layer.at(-1)[k],top,.54);
    }
  }
  boulder(0,0,.563,.43,.588,15,.12,-.2,1);
  boulder(.344,.082,.247,.302,.268,10,.35,.17,.94);
  boulder(-.289,.225,.224,.208,.214,9,.49,-.23,.96);
  const rockMesh=stone.finish();
  const ray=new THREE.Raycaster();
  const cast=(p,d)=>{
    ray.set(p,d);
    const hit=ray.intersectObject(rockMesh,false)[0];
    return {p:hit.point,n:hit.face.normal.clone().normalize()};
  };
  function radial(a,e){
    const d=V(sin(a)*cos(e),sin(e),cos(a)*cos(e));
    return cast(V(-.048,.252,-.032).addScaledVector(d,1.5),d.clone().negate());
  }
  const topAt=(x,z)=>cast(V(x,1,z),V(0,-1)).p;
  const kelp=[
    [0x0d3832,0x1a694c,0x61a33d,0x85b746],
    [0x103537,0x197c64,0x4fb679,0x89bf64],
    [0x22412a,0x52722f,0xa8b63f,0xaac04e],
    [0x103d35,0x306d3f,0x6bac43,0x9cc653],
    [0x603b25,0xa66322,0xd59232,0xe6b348],
    [0x493a24,0x817127,0xbb922c,0xd7a636],
    [0x35562d,0x6d862e,0xabb53c,0xc8d245]
  ];
  // Every section has its own midrib and rolled margins. Rotate the blade
  // about the local stipe tangent rather than flattening it into a plane.
  function blade(path,face,width,palette,opts={}){
    const {N=12,curl=.37,roll=.56,phase=rr(0,tau),draped=false,
      small=false,stipe=false,w0=0,w1=1,shade=rr(.91,1.08)}=opts;
    const target=small?wrack:weed;
    const divisions=small?[-1,-.18,0,.18,1]:[-1,-.55,-.11,0,.11,.55,1];
    const tint=kelp[palette];
    const rows=[];
    const centerline=Array.from({length:N+1},(_,i)=>path(i/N));
    for(let i=0;i<=N;i++){
      const t=i/N;
      const p=centerline[i],T=centerline[Math.min(i+1,N)].clone().sub(centerline[Math.max(0,i-1)]).normalize();
      const normal=typeof face==='function'?face(t):face;
      const u=T.clone().cross(normal).normalize().applyAxisAngle(T,roll*(.76*sin(4.55*t+phase)+.34*t));
      const f=u.clone().cross(T).normalize();
      const rootWidth=small&&!stipe?.6:.13;
      const bell=rootWidth+(1-rootWidth)*Math.pow(Math.max(0,sin(pi*.696*t)),.72);
      const tip=stipe?.79:Math.sqrt(1-.76*clamp((t-.875)/.125)**2);
      const outline=bell*tip*(.94+.082*sin(phase+t*13));
      const span=width*outline;
      const tone=t<.45?blend(tint[0],tint[1],t/.45):blend(tint[1],tint[2],(t-.45)/.55);
      const weight=w0+(w1-w0)*Math.pow(t,draped?2.1:1.28);
      const row=divisions.map(s=>{
        const e=Math.abs(s),ripple=sin(phase+t*(small?9:14)+s*1.35);
        const pos=p.clone().addScaledVector(u,s*span*(1+e*e*curl*.38*ripple));
        pos.addScaledVector(f,span*(.106*(1-e)+e*e*(curl*ripple+.17)+.083*(s===0)));
        pos.addScaledVector(T,-width*(.16*e*e+(1-e)**4*.107)*Math.pow(t,8));
        if(draped&&pos.y<.065)pos.y=.018+.047*Math.exp((pos.y-.065)/.047);
        const colour=blend(tone,tint[3],(s===0?.29:.045*e)*(draped?.85:1));
        colour.multiplyScalar(shade*(1+.082*ripple*e+.1*s-.07*e));
        return vertex(pos,colour,s*.5+.5,t,weight);
      });
      rows.push(row);
    }
    const end=divisions.length-1;
    for(let i=0;i<=N;i++)for(let j=0;j<=end;j++){
      const a=rows[i][Math.max(0,j-1)],b=rows[i][Math.min(end,j+1)];
      const c=rows[Math.max(0,i-1)][j],d=rows[Math.min(i+1,N)][j];
      rows[i][j].n=b.p.clone().sub(a.p).cross(d.p.clone().sub(c.p)).normalize();
    }
    for(let i=0;i<N;i++)for(let j=0;j<end;j++){
      target.quad(rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j],.16);
    }
    return {rows,centerline};
  }
  // Pendant fronds follow actual surface samples on the irregular rock,
  // then lift clear in the current. Fan groups share their attachment.
  const drapes=[
    [-1.33,[-1.91,-1.52,-1.16,-.87],[-.11,-.26,-.34,-.09],1],
    [-.27,[-.72,-.459,-.225,.119,.341],[-.22,-.07,-.32,.02,.135],0],
    [1.04,[.765,1.03,1.31,1.665],[.12,-.074,-.278,.12],2],
    [2.69,[2.03,2.45,2.81,3.24,3.69],[-.23,.03,-.34,-.12,-.31],1]
  ];
  for(const [start,angles,elevations,base] of drapes){
    for(let i=0;i<angles.length;i++){
      const phase=rr(0,tau),elev=rr(1.17,1.43),a=angles[i];
      const heading=t=>start+(a-start)*(.38+.62*Math.pow(t,.62))+.069*sin(phase+6*t)*t;
      const altitude=t=>elev+(elevations[i]-elev)*t;
      const curvePts=[];
      for(let j=0;j<=8;j++){
        const t=j/8,A=heading(t),E=altitude(t);
        const hit=radial(A,E);
        const lift=t===0?-.012:.031+.022*sin(t*9+phase)**2+(.052+.043*sin(phase))*t**5;
        const axis=V(sin(A)*cos(E),sin(E),cos(A)*cos(E)).lerp(hit.n,.35).normalize();
        curvePts.push(hit.p.addScaledVector(axis,lift).addScaledVector(Y,.057*t**6*(.6+.4*sin(phase))));
      }
      const spline=new THREE.CatmullRomCurve3(curvePts);
      const face=t=>V(sin(heading(t))*cos(altitude(t)),sin(altitude(t)),cos(heading(t))*cos(altitude(t)));
      blade(t=>spline.getPoint(t),face,rr(.044,.076),i%3===0?3:base,
        {N:13,phase,curl:rr(.27,.51),roll:.52,draped:true,w1:rr(.48,.71)});
    }
  }
  // A few larger kelps break the skyline, swept by the same current.
  function upright(x,z,controls,width,palette,curl=.52){
    const root=topAt(x,z).addScaledVector(Y,-.014);
    const curve=new THREE.CubicBezierCurve3(root,...controls.map(p=>root.clone().add(V(...p))));
    blade(t=>curve.getPoint(t),V(rr(-.4,.4),.16,1),width,palette,
      {N:17,curl,roll:rr(.62,.97)});
  }
  upright(-.195,-.091,[[-.022,.222,-.124],[-.354,.287,-.107],[-.126,.491,-.073]],.062,1);
  upright(-.222,-.069,[[-.123,.131,.047],[-.198,.333,-.04],[-.347,.187,.02]],.053,3);
  upright(-.204,-.084,[[.08,.197,.049],[-.112,.287,.071],[.089,.397,.074]],.06,2);
  upright(-.149,-.126,[[.11,.076,-.045],[.12,.375,-.11],[.324,.264,-.078]],.067,0);
  upright(-.146,-.07,[[.098,.109,.109],[.092,.217,.053],[.16,.238,.143]],.064,3);
  upright(.104,-.015,[[.064,.159,-.055],[.192,.072,.018],[.266,.179,-.036]],.066,1);
  upright(.073,.004,[[.033,.066,.053],[.175,.114,.094],[.214,.026,.19]],.061,3);
  upright(-.18,-.165,[[-.094,.06,-.099],[-.127,.137,-.136],[-.224,.129,-.242]],.071,2);

  function float(p,axis,r,w,palette){
    const T=axis.clone().normalize(),u=T.clone().cross(Z).normalize(),v=T.clone().cross(u);
    let prev;
    for(let i=0;i<=5;i++){
      const a=pi*i/5,ring=[];
      for(let j=0;j<8;j++){
        const b=tau*j/8,dir=u.clone().multiplyScalar(cos(b)).addScaledVector(v,sin(b));
        const q=p.clone().addScaledVector(T,-cos(a)*r*1.34).addScaledVector(dir,r*sin(a));
        const norm=dir.clone().multiplyScalar(sin(a)).addScaledVector(T,-cos(a)/1.34).normalize();
        const color=blend(kelp[palette][1],0xffcd56,.17+.53*(1-cos(a))*.5);
        ring.push(vertex(q,color,j/8,i/5,w,norm));
      }
      if(prev)for(let j=0;j<8;j++)air.quad(prev[j],prev[(j+1)%8],ring[(j+1)%8],ring[j]);
      prev=ring;
    }
  }
  function forked(root,direction,bend,normal,palette){
    const path=t=>root.clone().addScaledVector(direction,t*.596).addScaledVector(bend,sin(.76*pi*t));
    const main=blade(path,normal,.031,palette,{N:8,small:true,stipe:true,curl:.16,roll:.18,w1:.55});
    const tangent=direction.clone().normalize();
    const side=tangent.clone().cross(normal).normalize();
    for(const sign of [-1,1]){
      const j=8;
      const start=main.centerline[j].clone().addScaledVector(side,.007*sign);
      const extension=direction.clone().multiplyScalar(sign===1?.51:.442).addScaledVector(side,.069*sign);
      const arc=side.clone().multiplyScalar(.017*sign).addScaledVector(normal,.018);
      const shoot=t=>start.clone().addScaledVector(extension,t).addScaledVector(arc,sin(pi*t));
      blade(shoot,normal,.025,palette,{N:7,small:true,roll:.48,curl:.26,w0:main.rows[j][2].w});
      const p=main.rows[5][2].p.clone().lerp(main.rows[5][2+sign*2].p,.56);
      float(p,tangent,.0145,main.rows[5][2].w,palette);
    }
  }
  for(const [x,z,sign] of [[.331,.189,1],[-.368,-.135,-1]]){
    const root=topAt(x,z).addScaledVector(Y,-.015);
    for(let k=0;k<4;k++){
      const a=k*.73-.67;
      const heading=V(sign*.26*sin(a),.218*cos(a)+.072,sign*(.086+.027*k));
      if(sign<0)heading.multiplyScalar(.78);
      forked(root,heading,V(sign*.033*cos(k+1),.018,sign*.028),V(0,.27,sign).normalize(),sign<0?6:k%2?4:5);
    }
  }
  // Fused limestone cones rather than loose shell scatter. Their lips
  // and recessed openings align to the local surface normal.
  function barnacle(a,e,r){
    const {p,n}=radial(a,e),u=n.clone().cross(Y).normalize(),v=n.clone().cross(u);
    const K=10,h=r*rr(.94,1.39),factor=rr(.9,1.08);
    const profile=[[-.43,1.15,0x766e64],[.21,1,0xbfb89a],[.78,.693,0xe8dbb9],
      [.88,.44,0xf1e7c7],[.24,.28,0x483f3c]];
    const size=Array.from({length:K},()=>rr(.94,1.1));
    let prev;
    for(const [t,w,c] of profile){
      const row=[];
      for(let i=0;i<K;i++){
        const theta=tau*i/K, dir=u.clone().multiplyScalar(cos(theta)).addScaledVector(v,sin(theta));
        const q=p.clone().addScaledVector(n,h*t*(i%2?.89:1)).addScaledVector(dir,r*w*size[i]*(i%2?1:.9));
        row.push(vertex(q,C(c,factor*(i%2?.89:1)),i/K,t));
      }
      if(prev)for(let j=0;j<K;j++)shell.quad(prev[j],prev[(j+1)%K],row[(j+1)%K],row[j]);
      prev=row;
    }
    const core=vertex(p.clone().addScaledVector(n,h*.23),C(0x372e2d));
    for(let j=0;j<K;j++)shell.tri(core,prev[j],prev[(j+1)%K]);
  }
  for(const [a,e,r] of [[.415,-.123,.037],[.608,-.094,.029],[.513,.042,.024],[.335,-.248,.019],
    [-.597,-.325,.029],[-.494,-.368,.017],[-.663,-.245,.022],[1.655,-.28,.028],[1.77,-.214,.019],
    [2.823,-.412,.032],[2.699,-.318,.023],[2.814,-.239,.022],[-2.326,.156,.031],[-2.19,.192,.023]])
    barnacle(a,e,r);
  weed.finish();wrack.finish();air.finish();shell.finish();
  return rock;
}
