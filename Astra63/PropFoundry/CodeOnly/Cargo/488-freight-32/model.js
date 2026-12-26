import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.74,.46,1.16];

export function createProp(){
  const group=new THREE.Group(),pi=Math.PI;
  const S=Math.sin,C=Math.cos,A=Math.abs,G=x=>Math.exp(-x*x);
  const sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  let seed=488;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const mat=(name,color,opts={})=>new THREE.MeshStandardMaterial({name,color,roughness:.85,...opts});
  function add(g,m,p){
    const o=new THREE.Mesh(g,m);if(p)o.position.copy(p);
    group.add(o);return o;
  }
  function texture(kind,w,h){
    if(typeof document==='undefined')return null;
    const el=document.createElement('canvas');el.width=w;el.height=h;
    const ctx=el.getContext('2d'),a=ctx.createImageData(w,h),d=a.data;
    const thread=Array.from({length:w+h},()=>rand()-.5);
    for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
      let u=x/w,v=y/h,col;
      const noise=(rand()-.5);
      if(kind==='rope'){
        const q=2*pi*(u*9+v*3),ridge=Math.pow(.5+.5*S(q),.53);
        col=[1,.82,.62].map(k=>k*(128+95*ridge+11*S(q*4)+noise*26));
      }else if(kind==='oak'){
        const wave=4*S(15*u+7*v)+S(v*61+4*u)+2*C(21*v+6*C(u*11));
        const lines=13*S(104*v+wave)+8*C(417*v+wave*6)+S(1400*v+wave)*9;
        const val=lines+noise*19+thread[y]*16+9*S(v*21+wave);
        col=[189+val,121+val*.85,65+val*.6];
      }else{
        const dye=4*C(24*u+3*S(17*v))+3*S(19*v+S(21*u))+4*C(51*u+7*v)+2*S(133*u+v*30);
        const warp=(x%3===0?-5:2)+(y%3===0?-5:2)+thread[x]*10+thread[w+y]*9;
        const dirt=kind==='side'?v**5*(1+.29*S(39*u+v*21)+.2*C(137*u+4*v)):0;
        const val=dye+warp+noise*24;
        col=[52+val*.8+12*dirt,113+val-24*dirt,109+val-34*dirt];
        if(kind==='side'){
          if(v>.928)col=col.map((t,k)=>t*.69+[22,25,22][k]);
          if((v>.913&&v<.925)||(v>.902&&v<.906))col=[204+val,170+val,108+val];
          if((v>.943&&v<.946||v>.985&&v<.988)&&x%9<6)col=[196,173,122];
        }
        if(v<.009||u<.009||u>.991)col=col.map(t=>t*.91);
      }
      for(let j=0;j<3;j++)d[k+j]=col[j];d[k+3]=255;
    }
    ctx.putImageData(a,0,0);
    if(kind==='side'||kind==='roof'){
      for(let i=0;i<8000;i++){
        const x=rand()*w,y=rand()*h;
        ctx.lineWidth=rand()*1.3;
        ctx.strokeStyle=i%4?'#eee1be24':'#182d2a38';ctx.beginPath();
        ctx.moveTo(x,y);ctx.lineTo(x+(rand()-.4)*5,y+rand()*6);ctx.stroke();
      }
    }
    const tex=new THREE.CanvasTexture(el);tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=8;return tex;
  }
  const canvas=(name,kind)=>mat(name,typeof document==='undefined'?0x39736b:0xffffff,
    {map:texture(kind,1024,768),vertexColors:true,side:THREE.DoubleSide,roughness:.79});
  const skirt=canvas('Weathered oilcloth with woven hem','side'),top=canvas('Waxed green tarpaulin','roof');
  const oak=texture('oak',768,256);
  const boards=[mat('Old oak packing crate',0xe5d9c6,{map:oak}),mat('Oiled oak runners',0xac9782,{map:oak}),mat('Oak side battens',0xcab6a5,{map:oak})];
  const cord=mat('Three strand hemp rope',typeof document==='undefined'?0xdeae6c:0xffffff,{map:texture('rope',432,96)});
  const trim=mat('Rolled canvas edge',0x234642),iron=mat('Blackened iron cleats',0x455052,{metalness:.54,roughness:.55});
  const brass=mat('Tarnished brass eyelets',0xc08b42,{metalness:.61,roughness:.37}),hole=mat('Eyelet lining',0x31291e);
  function block(p,w,h,d,m,r=.009){
    return add(new RoundedBoxGeometry(w,h,d,1,r),m,p);
  }
  function pipe(ps,r,m,steps,sides=7){
    const curve=new THREE.CatmullRomCurve3(ps);
    const geo=new THREE.TubeGeometry(curve,steps,r,sides,false);
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*curve.getLength()/(17*r));
    return add(geo,m);
  }
  // The bottom shipping case rides on its own two nailed oak runners.
  for(const z of [-.35,.35])block(V(0,.058,z),1.88,.116,.145,boards[1],.016);
  for(let j=0;j<4;j++)block(V(0,.174+j*.117,0),1.72,.115,.892,boards[j%2?2:0],.006);
  for(const z of [-1,1]){
    block(V(0,.163,z*.496),1.872,.089,.046,boards[1]);
    for(const x of [-.751,0,.751])block(V(x,.327,z*.462),.082,.338,.032,boards[2]);
  }
  for(const x of [-1,1]){
    block(V(x*.903,.163,0),.057,.089,.97,boards[1]);
    for(const z of [-.378,.378])block(V(x*.876,.33,z),.038,.35,.081,boards[2]);
  }
  // The cover lies across two cases of unequal height. Pinch its folds at the lashings.
  const lash=[-.68,-.12,.63];
  function pressure(x,z){
    return Math.max(...lash.map(t=>G((x-t)/.068)),G((z-.03)/.089));
  }
  function normal(x,z){
    return V(Math.sign(x)*A(x)**8,0,Math.sign(z)*A(z)**8).normalize();
  }
  function roof(x,z){
    const level=.995+.376*(1-smooth((x+.21)/.82));
    const fold=.009*S(17*x+2*z)+.006*C(7*z-4*x)+.005*S(7*x+7*z);
    const X=x*(.875-.031*A(z)**10*A(x)**12);
    const Z=z*(.462-.031*A(x)**12*A(z)**10);
    const Y=level+.023*G((x+.23)/.1)-.055*G((x-.18)/.27)-.019*pressure(x,z)
      -.029*(A(x)**14+A(z)**10)+fold;
    return V(X,Y,Z);
  }
  function edge(x,z,v){
    const p=roof(x,z),n=normal(x,z),a=Math.atan2(x,z);
    const corner=Math.pow(A(x*z),6),pin=pressure(x,z);
    const lift=.126*G((x-.38)/.42)*Math.max(0,z)+.04*S(6*a)-.065*corner;
    const end=.332+lift+.034*C(a*9)-.042*pin;
    const f=v*v*(2-v),shoulder=1-Math.exp(-28*v);
    const sinuous=19*a+2.5*v+1.6*S(4*a+3*v);
    const ripple=.019*S(sinuous)+.012*S(31*a-3*v+.6*S(sinuous))+.008*C(14*a+6*v);
    const wrinkle=G((v-.65-.23*C(a*7))/.085)-.65*G((v-.71-.23*C(a*7))/.07);
    const length=.062*shoulder+.025*v+.011*f+.033*corner*v;
    const pleat=corner*v*.059*C(20*a+1.4*v);
    const depth=length+(ripple*shoulder*(.39+1.06*v)+pleat+.026*wrinkle)*(.97-.85*pin)-.013*pin*v;
    p.addScaledVector(n,depth);
    p.y=p.y*(1-v)+end*v+.022*S(pi*v)*S(7*a+2*v)+.013*corner*S(a*26)*v;
    return p;
  }
  function grid(m,w,h,fn){
    const xyz=[],uv=[],rgb=[],tris=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const [p,u,v,l]=fn(i/w,j/h,i,j);
      xyz.push(p.x,p.y,p.z);uv.push(u,v);rgb.push(l,l,l);
      const k=i+j*(w+1);
      if(i<w&&j<h)tris.push(k,k+w+1,k+1,k+1,k+w+1,k+w+2);
    }
    const geo=new THREE.BufferGeometry();
    for(let [attr,data,count] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(attr,new THREE.Float32BufferAttribute(data,count));
    geo.setIndex(tris);geo.computeVertexNormals();add(geo,m);
  }
  grid(top,50,28,(u,v)=>{
    const x=u*2-1,z=v*2-1;
    return [roof(x,z),u,1-v,.97+.05*S(9*x+z)-.18*pressure(x,z)];
  });
  const sides=[
    q=>[q,1],q=>[1,-q],q=>[-q,-1],q=>[-1,q]
  ];
  const rows=[0,.008,.023,.05,.09,.14,.195,.25,.305,.36,.415,.47,.525,.58,.635,.69,.745,.8,.85,.89,.925,.95,.974,.99,1];
  for(let i=0;i<4;i++){
    const side=sides[i],count=i%2?28:50;
    grid(skirt,count,rows.length-1,(u,v,k,j)=>{
      const [x,z]=side(2*u-1),t=rows[j],a=Math.atan2(x,z);
      const p=edge(x,z,t);
      const l=.96+.07*S(7*a+5*t)+.052*S(24*a+2*t)-.18*pressure(x,z)-.08*t-.10*(j===rows.length-1);
      return [p,u,1-t,l];
    });
    const hem=Array.from({length:count+1},(_,k)=>edge(...side(k/count*2-1),1));
    pipe(hem,.0058,trim,count,5);
    // Eyelets are set into the double hem, including the ends of the load.
    for(const q of i%2?[-.62,.61]:[-.91,-.39,.25,.87]){
      const [x,z]=side(q),n=normal(x,z),p=edge(x,z,.965).addScaledVector(n,.006);
      const eye=add(new THREE.TorusGeometry(.015,.004,6,16),brass,p);
      eye.quaternion.setFromUnitVectors(V(0,0,1),n);
      const liner=add(new THREE.CircleGeometry(.014,16),hole,p.clone().addScaledVector(n,-.001));
      liner.quaternion.copy(eye.quaternion);
    }
  }
  // Hemp lashings follow the crown, turn over the shoulder and hitch to iron cleats.
  function tie(axis,q){
    const cross=axis==='x',xz=t=>cross?[t,q]:[q,t];
    const path=[];
    for(const sign of [-1,1]){
      const [x,z]=xz(sign),n=normal(x,z);
      const p=edge(x,z,1).addScaledVector(n,.016);
      const hook=cross?V(sign*.95,.165,q*.47):V(q*.875,.165,sign*.539);
      const anchor=hook.clone().addScaledVector(n,-.014);
      block(anchor,cross?.024:.083,.062,cross?.083:.024,iron,.007);
      const ring=add(new THREE.TorusGeometry(.025,.007,5,14),iron,hook);
      ring.quaternion.setFromUnitVectors(V(0,0,1),n);
      const turn=hook.clone().addScaledVector(n,.014);
      const flank=[turn,turn.clone().lerp(p,.42).addScaledVector(n,.006)];
      for(let j=rows.length-1;j>=0;j--){
        const v=rows[j],pt=edge(x,z,v).addScaledVector(n,(cross?.019:.016)*sat(v*29));
        pt.y+=(cross?.032:.016)*Math.exp(-36*v);flank.push(pt);
      }
      if(sign<0)path.push(...flank);
      else path.push(...flank.reverse());
      if(sign===1){
        const o=turn.clone().lerp(p,.31);
        const orient=cross?V(0,0,1):V(1,0,0);
        const loop=[];
        for(let j=0;j<=27;j++){
          const a=j*pi/6;
          loop.push(o.clone().addScaledVector(n,.019*C(a)).addScaledVector(orient,.019*S(a)).add(V(0,.00145*j,0)));
        }
        loop.push(o.clone().addScaledVector(n,.026).addScaledVector(orient,.026).add(V(0,.023,0)));
        loop.push(o.clone().addScaledVector(n,.032).addScaledVector(orient,.034).add(V(0,-.023,0)));
        pipe(loop,.008,cord,30,6);
      }
      if(sign<0)for(let j=1;j<(cross?50:28);j++){
        const [xx,zz]=xz(2*j/(cross?50:28)-1),p=roof(xx,zz);
        p.y+=cross?.02+.022*pressure(xx,1):.016;
        path.push(p);
      }
    }
    pipe(path,.014,cord,cross?100:84,8);
  }
  for(const x of lash)tie('z',x);
  tie('x',.03);
  // Nail heads along the exposed battens.
  for(let side of [-1,1])for(let x of [-.846,-.745,-.31,.02,.364,.73,.845]){
    const obj=add(new THREE.CylinderGeometry(.009,.012,.008,8),iron,V(x,.165,side*.521));
    obj.rotation.x=pi/2;
  }
  return group;
}
