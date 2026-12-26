// 공중뿌리 다발 — curtain of aerial fig roots, with young creeping foliage
// in the moist upper forks. Place the origin against an overhead branch.
// Control points below are [x, distance down, z, radius] in centimetres.
import * as THREE from 'three';

export const view = [.34,.15,1];
const {sin,cos,PI,abs,pow,max,min,sqrt}=Math;
const tau=2*PI;
const V=(...x)=>new THREE.Vector3(...x);
const C=x=>new THREE.Color(x);
const clamp=x=>max(0,min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));

export function createProp(){
  const root=new THREE.Group();
  root.name='공중뿌리 다발';
  let seed=602917;
  function rand(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const batches=[];
  function make(name,roughness,double=false){
    const b={p:[],rgb:[],uv:[],wind:[],idx:[],joins:[]};
    b.mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,
      side:double?THREE.DoubleSide:THREE.FrontSide});
    batches.push(b);return b;
  }
  const bark=make('Striated fig bark and amber growing tips',.91);
  const leaf=make('Creeping fig • jade leaves with pale midribs',.65,true);
  // Fine longitudinal scales and crescent lenticels on the older, corky roots.
  // The smaller shoots occupy a clear strip to keep their new skin smooth.
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=1024;
    const ctx=canvas.getContext('2d');
    let state=163;
    function next(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
    ctx.fillStyle='#f4f4ef';ctx.fillRect(0,0,384,1024);
    ctx.lineCap='round';
    function mark(x,y,a,b,h,k,w,c){
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(a,b,h,k);
      ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();
    }
    for(let i=0;i<290;i++){
      const x=18+next()*340,y=next()*980+50,h=next()**2*175+20;
      mark(x,y,x+next()*17-7,y+h*.52,x+next()*11-5,y+h,
        .8+next()**2*8,'rgba(110,73,48,.14)');
      mark(x+3,y+2,x+next()*10,y+h*.46,x+4,y+h,1.4+next()*4,'rgba(255,252,228,.4)');
    }
    for(let i=0;i<103;i++){
      const x=15+next()*324,y=next()*924+60,w=4+next()**2*24;
      mark(x,y,x+.41*w,y+1.3,x+w,y-.5,1.5+next()*2.5,'rgba(88,61,37,.55)');
      mark(x,y+3,x+.44*w,y+5,x+w*.85,y+2,1.6+next()*2.3,'rgba(255,247,203,.9)');
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    map.name='Fibrous bark and pale lenticels';bark.mat.map=map;
  }
  function add(b,p,col,u,v,w){
    b.p.push(p.x*.01,min(p.y,0)*.01,p.z*.01);b.rgb.push(...col.toArray());
    b.uv.push(u,v);b.wind.push(clamp(w));return b.wind.length-1;
  }
  const quad=(b,a,d,e,f)=>b.idx.push(a,d,e,a,e,f);

  // Sweep a grooved cross-section with parallel-transported axes. Each
  // daughter root inherits precisely the weight of its point of attachment.
  function shoot(keys,steps,sides,type=0,baseWind=0,tipWind=1){
    const phase=rand()*tau,shade=.9+.2*rand();
    const path=new THREE.CatmullRomCurve3(keys.map(k=>V(k[0],-k[1],k[2])));
    const old=type===0, twig=type===3, fine=type===2;
    const size=t=>{
      const n=keys.length-1,x=clamp(t)*n,i=min(n-1,Math.floor(x));
      return keys[i][3]+(keys[i+1][3]-keys[i][3])*(x-i);
    };
    const wind=t=>baseWind+(tipWind-baseWind)*pow(clamp(t),old?1.54:1.25);
    const sample=t=>({p:path.getPoint(t),r:size(t),w:wind(t)});
    let axis=V(1,0,0);
    const start=bark.wind.length;
    const tone=C(['#99603b','#885135','#ae7046','#975c38','#885636'][Math.floor(rand()*5)]);
    const young=C(fine?'#bd7339':'#ae6b3c');
    for(let i=0;i<=steps;i++){
      const t=i/steps,{p,r,w}=sample(t);
      const tan=path.getTangent(t);
      if(i===0&&p.y===0)tan.set(0,-1,0);
      if(abs(axis.dot(tan))>.98)axis.set(0,0,1);
      axis.addScaledVector(tan,-axis.dot(tan)).normalize();
      const cross=V().crossVectors(tan,axis);
      const twist=.43*sin(7*t+phase)+t*1.1;
      const flutes=old?3:2;
      for(let j=0;j<=sides;j++){
        const u=j/sides,ang=tau*u,a=ang+twist;
        const rib=sin(flutes*ang+phase)+.34*cos(2*ang+7*t+phase);
        const crimp=.049*cos(18*t+phase)+.027*sin(t*47+cos(ang)*2);
        const radius=r*(1+crimp+rib*(old?.132:.054));
        const off=p.clone().addScaledVector(axis,radius*cos(a))
          .addScaledVector(cross,radius*sin(a)*(.91+.067*cos(phase)));
        const depth=-off.y;
        const lichen=old?clamp(.91-depth*.016+.2*za(a,t,phase)):.05;
        const col=tone.clone().lerp(young,smooth(t*1.26))
          .lerp(C('#536335'),lichen);
        if(old&&lichen>.25)col.lerp(C('#98a33c'),lichen*.52*clamp(rib));
        const ridge=1+(old?.23:.12)*rib+.104*cos(ang+phase)+.072*sin(10*t+phase+ang*4);
        col.multiplyScalar(shade*ridge*(.68+.32*smooth((depth+2)/26)));
        if(twig){
          col.copy(C('#5b6f2d')).lerp(C('#b1ae45'),t).multiplyScalar(ridge);
        }else{
          col.lerp(C('#d8893e'),smooth((t-.71)*4.3)*.73);
          col.lerp(C('#f8db91'),smooth((t-.92)*12));
        }
        const v=old?t:((fine||twig) ? .003+t*.022 : .31*t+.13);
        add(bark,off,col,u,v,w);
      }
      const base=start+i*(sides+1);
      bark.joins.push([base,base+sides]);
      if(i)for(let j=0;j<sides;j++){
        const a=base+j-sides-1;
        quad(bark,a,a+1,a+sides+2,a+sides+1);
      }
    }
    for(const end of [0,1]){
      const {p,r,w}=sample(end),off=start+end*steps*(sides+1);
      if(end)p.addScaledVector(path.getTangent(1),r*.83);
      const c=add(bark,p,C(end?(twig?'#99a543':'#ffdfa1'):'#64462b'),.5,end,w);
      for(let j=0;j<sides;j++){
        const a=off+j;
        if(end)bark.idx.push(c,a,a+1);else bark.idx.push(c,a+1,a);
      }
    }
    return sample;
  }
  function za(a,t,p){return sin(a*3+9*t+p)+.7*sin(3*a-19*t);}
  const trunks=[
    [[-23,0,4,7],[-17,13,4,5.7],[-24,30,8,4.6],[-28,55,5,3.7],[-25,78,4,2.5],
     [-32,104,8,1.86],[-30,127,12,1.07],[-33,142,11,.64],[-32,151,13,.2]],
    [[-9,0,-7,9],[-14,14,-6,6.4],[-10,29,-1,5.4],[3,48,-1,4.5],[8,67,1,3.7],
     [3,93,6,3],[4,119,11,2.4],[-2,150,12,1.64],[1,171,17,.92],[-4,190,16,.38],[-3,196,17,.14]],
    [[4,0,6,10],[6,13,7,7.3],[-6,32,10,5.5],[-9,51,7,4.2],[-5,75,4,3.7],
     [-10,97,9,2.52],[-8,119,6,1.7],[-14,143,11,.95],[-12,161,13,.31],[-14,166,14,.15]],
    [[21,0,-2,7.8],[16,16,4,6.4],[26,28,8,5.1],[30,55,1,4.13],[23,75,7,3.26],
     [27,94,9,2.4],[25,117,8,1.6],[32,137,11,.92],[30,149,12,.24]],
    [[10,0,-12,7.4],[19,17,-10,5.3],[29,35,-9,4],[40,52,-4,3.2],
     [41,67,3,2.3],[38,86,4,1.25],[42,106,1,.62],[45,115,4,.17]],
    [[-4,0,13,5.8],[-8,12,13,5.3],[-21,24,15,3.9],[-35,35,9,3.15],
     [-40,59,4,2.35],[-36,79,1,1.55],[-39,92,3,.68],[-37,101,7,.21]],
    [[-16,0,-13,6.8],[-24,15,-8,4.5],[-19,38,-6,3.73],[-12,55,-3,3.14],
     [-16,78,-8,2.36],[-14,99,-6,1.23],[-20,114,-2,.7],[-19,127,-2,.2]],
    [[12,0,11,5.1],[13,13,13,4.4],[20,25,14,3.1],[19,46,11,2.7],
     [13,57,10,2.5],[10,78,15,2.2],[15,92,16,1.4],[14,107,12,.8],[17,121,14,.31]]
  ].map((points,i)=>shoot(points,i<4?34:26,i<4?10:8));

  // Two older lateral roots crossing the bundle as the shoots fuse.
  shoot([[-22,0,10,4.6],[-16,8,15,3.9],[-3,15,17,3.5],[11,19,14,2.9],
    [20,27,10,2.5],[23,42,7,1.98],[19,56,8,1.33],[20,71,6,.83],[17,88,9,.19]],27,8);
  shoot([[14,0,-11,4.7],[5,10,-12,3.91],[-6,18,-10,3.4],[-19,20,-9,2.82],
    [-26,33,-5,2.41],[-31,44,0,2],[-30,60,5,1.62],[-32,72,7,.68],[-29,81,10,.17]],24,7);

  // Irregular forks: long tapering drops and shorter kinked feeder roots.
  function fork(from,t,dx,drop,dz,r,fine=false){
    const {p,w}=from(t),x=p.x,d=-p.y,z=p.z;
    const arch=rand()*tau, wobble=min(drop*.136,4.7);
    const keys=[[x,d,z,r]];
    for (const k of [.14,.34,.61,.85,1]){
      const u=1-(1-k)**2;
      const px=x+dx*u+wobble*sin(k*7.1+arch)*sin(k*PI*.83);
      const pz=z+dz*u+wobble*cos(k*6.7+arch)*sin(k*PI);
      keys.push([px,d+drop*k,pz,r*(1-.87*k)]);
    }
    return shoot(keys,fine?8:16,fine?4:6,fine?2:1,w);
  }
  const fall=[
    [0,.24,-16,57,5,2.05],[0,.44,10,55,3,1.66],[0,.74,-9,51,4,1.03],
    [1,.26,17,51,-5,2.34],[1,.61,9,58,-5,1.74],[1,.74,-6,38,-2,.98],
    [2,.38,-13,49,5,2.16],[2,.58,7,51,9,1.4],[2,.75,3,47,-3,.86],
    [3,.19,7,54,5,2.18],[3,.43,-8,63,-3,1.84],[3,.69,12,36,4,1.48],
    [4,.29,13,49,6,1.61],[4,.66,7,52,3,1.16],[5,.36,-13,42,4,1.63],
    [6,.23,-6,62,-6,1.77],[7,.29,-9,36,6,1.69]
  ].map(([n,...a])=>fork(trunks[n],...a));
  for(let i=0;i<28;i++){
    const parent=i<17?fall[i]:trunks[i%trunks.length];
    const t=.17+.54*rand(),d=(i%2?1:-1)*(3+rand()*6.3),h=12+rand()*23;
    fork(parent,t,d,h,rand()*9-4.5,min(.76,parent(t).r*.6),true);
  }

  // Paired, leathery climbing leaves. The pale central rib is part of the
  // blade surface; the edges curl up at the base and roll down at the tip.
  function blade(origin,wind,delta,width,phi,pale){
    const along=V(...delta);
    const side=V(delta[2],0,-delta[0]).normalize().applyAxisAngle(along.clone().normalize(),phi);
    const normal=V().crossVectors(side,along).normalize();
    if(normal.y<0)normal.negate();
    const hue=rand();
    const deep=C('#124335').lerp(C('#2d6329'),hue);
    const bright=C('#489541').lerp(C('#b0c939'),pale?.88:hue*.55);
    const across=[-1,-.63,-.12,0,.12,.63,1];
    for(let i=0;i<=7;i++){
      const t=i/7;
      const scale=pow(sin(.09+t*3.035),.69)*(1.26-.56*t);
      for(let j=0;j<across.length;j++){
        const s=across[j],a=abs(s);
        const u=t-.141*a*a*sin(t*PI);
        const p=origin.clone().addScaledVector(along,u)
          .addScaledVector(side,width*(s*scale+.135*sin(t*PI)))
          .addScaledVector(normal,width*(.46*sin(PI*t)-.16*t**4
           +scale*(.23*a*a-.24*a+.067*(s===0)+.08*sin(5*t+4*s))));
        const col=deep.clone().lerp(bright,clamp(.17+t*.74+a*.28));
        if(!s)col.lerp(C('#d7df67'),.71);
        if(a===1)col.lerp(C('#96bf43'),.24);
        col.multiplyScalar(.74+.2*sin(t*PI)+.06*s);
        const k=add(leaf,p,col,(1+s)/2,t,wind+((pale?1:.8+.18*hue)-wind)*t);
        if(i&&j)quad(leaf,k-8,k-7,k,k-1);
      }
    }
  }

  function sprig(keys,anchor,data){
    const stem=shoot(keys,16,6,3,anchor,.62);
    for (const [t,x,y,z,w,tilt] of data){
      const {p,w:weight}=stem(t);
      blade(p,weight,[x,y,z],w,tilt,t>.79);
    }
  }
  sprig([[-16,11,6,1.15],[-25,9,12,.91],[-34,13,15,.72],[-41,22,17,.56],
    [-42,31,18,.41],[-45,39,19,.25]],trunks[0](.11).w,[
    [.06,-7,-16,18,7.6,.93],[.17,-20,-1,-5,6.6,.36],[.27,-18,-13,9,8.1,-.68],
    [.36,-6,-14,16,7.7,.88],[.51,-17,-10,3,6.2,-.65],[.62,3,-15,10,6.4,.67],
    [.74,-13,-10,-1,5.1,.16],[.86,4,-12,8,4.6,.7],[.98,-7,-10,6,4.3,-.12]
  ]);
  sprig([[11,6,11,1.12],[19,8,13,.84],[27,14,14,.67],[31,23,13,.55],
    [29,32,15,.35],[24,40,17,.24]],trunks[7](.08).w,[
    [.01,-7,-16,19,7.8,.57],[.14,11,-14,18,8.5,-.25],[.23,17,-4,3,6.9,.37],
    [.36,15,-9,-7,6.3,-.48],[.52,9,-15,10,6.2,.29],[.67,-8,-13,7,6.4,.33],
    [.82,7,-12,6,5,-.35],[.97,-8,-11,5,4.3,.43]
  ]);
  sprig([[-7,8,-9,1],[-15,10,-15,.74],[-21,17,-16,.47],[-21,23,-18,.29]],trunks[1](.06).w,[
    [.03,-5,-6,-20,7.3,.62],[.29,-19,-9,-8,6.9,-.55],[.46,-3,-16,-12,7,.21],
    [.73,-15,-11,-6,5.3,.19],[.98,2,-13,-9,4.8,.44]
  ]);

  sprig([[-4,4,15,.89],[-8,7,19,.72],[-12,10,20,.6],[-12,15,21,.49],[-13,22,21,.26]],.012,[
    [.03,13,-10,13,6.3,.5],[.29,-14,-5,8,6.8,-.42],[.5,5,-16,8,6.3,.1],
    [.78,-11,-11,5,5.2,-.48],[.98,-2,-11,6,4.5,.19]
  ]);
  // Center on the canopy contact area, independently of the lower silhouette.
  const crown=new THREE.Box3();
  for(let i=0;i<bark.p.length;i+=3){
    if(bark.p[i+1]===0)crown.expandByPoint(V(bark.p[i],0,bark.p[i+2]));
  }
  const pivot=crown.getCenter(V());
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',b.p,3],['uv',b.uv,2],['color',b.rgb,3],['windWeight',b.wind,1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    }
    g.translate(-pivot.x,0,-pivot.z);
    g.setIndex(b.idx);g.computeVertexNormals();
    const n=g.attributes.normal;
    for(const [a,z] of b.joins){
      const norm=V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,z)).normalize();
      n.setXYZ(a,norm.x,norm.y,norm.z);n.setXYZ(z,norm.x,norm.y,norm.z);
    }
    const mesh=new THREE.Mesh(g,b.mat);mesh.name=b.mat.name;root.add(mesh);
  }
  return root;
}

