import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Quarter turn at (0,0). Connections at X = -2 and Z = -2. Deck top Y = 2, width 1.76 m.
export const view = [-.74,.917,-1];
export function createProp() {
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const PI = Math.PI, both = [-1,1];
  const group = new THREE.Group(), parts = new Map();
  let frame = new THREE.Matrix4();
  const paint = (name, color, roughness=.78, metalness=0, map=null) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness, map, vertexColors:true});
  function put(m,g,p,q,shade=1) {
    if(g.index) g = g.toNonIndexed();
    if(q) g.applyQuaternion(q.isQuaternion ? q : new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)));
    g.translate(...p).applyMatrix4(frame);
    const n = g.getAttribute('position').count;
    const c = new Float32Array(n*3).fill(shade);
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g);
  }
  function box(m,p,w,h,d,b=0,q=null,s=1) {
    put(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),p,q,s);
  }
  function rod(m,a,b,r,n=10,r2=r,s=1) {
    const u=V(...a), v=V(...b), t=v.clone().sub(u);
    put(m,new THREE.CylinderGeometry(r2,r,t.length(),n),u.lerp(v,.5).toArray(),
        new THREE.Quaternion().setFromUnitVectors(V(0,1,0),t.normalize()),s);
  }
  function ring(m,p,r,t,q=null,n=20,k=6) {
    put(m,new THREE.TorusGeometry(r,t,k,n),p,q);
  }
  function finish() {
    for(const [m,geos] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name;
      mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
    }
    return group;
  }
  let seed=303;
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  // Grain runs along each timber. The plank and log cuts use different UVs.
  function mill(cut) {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const w=canvas.width=cut?512:1024,h=canvas.height=512;
    const c=canvas.getContext('2d');
    c.fillStyle='#f0dfce';c.fillRect(0,0,w,h);
    c.lineCap='round';
    function stroke(points,tone,width) {
      c.beginPath();
      for(const [x,y] of points)c.lineTo(x,y);
      c.strokeStyle=tone;c.lineWidth=width;c.stroke();
    }
    if(cut) {
      for(let i=1;i<23;i++) {
        const a=[];
        for(let j=0;j<=80;j++) {
          const q=j*PI/40,r=i*13+3*Math.sin(7*q+i*.28)+Math.sin(13*q+i*.5)+rand()*2;
          a.push([270+Math.sin(q)*r*.96,245+Math.cos(q)*r]);
        }
        stroke(a,'#9c623752',1+rand()*6);
        stroke(a.map(([x,y])=>[x+2,y+3]),'#fff3dcad',2);
      }
      for(let i=0;i<9;i++) {
        const a=rand()*2*PI;
        stroke([260,212,196,72+rand()*114].map(r=>[260+r*Math.cos(a)+rand()*11,251+r*Math.sin(a)+rand()*8]),'#602d0eb3',i%3?3:8);
      }
    } else {
      const knots=[[213,354],[536,157],[883,414],[780,65],[107,94],[524,435]];
      function grain(x,y) {
        let v=y+3.45*Math.sin(x*.011+y*.033)+1.42*Math.sin(x*.023+y*.061);
        for(const [u,z] of knots) {
          const r=(x-u)**2/3000+(y-z)**2/640;
          v+=Math.sign(y-z)*17*Math.exp(-r*.52);
        }
        return v;
      }
      for(let j=0;j<520;j++) {
        const x=rand()*1110-96,y=rand()*h;
        const pts=[];
        const len=(j%4===0?129:1+rand()*44);
        for(let i=0;i<=len;i++)pts.push([x+8*i,grain(x+8*i,y)+rand()*1.2]);
        stroke(pts,['#9f5b273d','#50270d54','#fff1dca5','#fffbf586'][j%4],1+rand()**3*6);
      }
      for(const [x,y] of knots) {
        for(let i=4;i>0;i--) {
          c.beginPath();c.ellipse(x,y,i*9,i*3.3,0,0,PI*2);
          c.fillStyle=['','#754d30','#a86d41','#e4c8ab','#b68053'][i];c.fill();
        }
        stroke([[x-50,y+3],[x,y],[x+81,y-2]],'#773b1c88',2.3);
      }
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    return tex;
  }
  const grain=mill(false),endgrain=mill(true);
  const deck=paint('Honey larch sawn boards',0xd69b63,.78,0,grain);
  const oak=paint('Heart oak',0xa5643a,.81,0,grain);
  const timber=paint('Creosoted Douglas fir',0x805035,.85,0,grain);
  const damp=paint('Wet timber below tide line',0x504136,.56,0,grain);
  const ends=paint('Exposed tree rings',0xe8ac6e,.83,0,endgrain);
  const black=paint('Tarred iron straps',0x36444a,.49,.5);
  const brass=paint('Weathered bronze bolts',0xd2934c,.41,.53);
  const teal=paint('Marine green enamel',0x31716c,.57,.26);
  const rim=paint('Worn edge of paint',0x60928a,.52,.28);
  const paintMark=paint('Chalk white lead paint',0xe7d8b2,.7);
  const algae=paint('Tide mark',0x595839,.91,0,grain);
  const rope=paint('Three strand hemp',0xd4a462,.91);
  const twine=paint('Waxed marline',0x96603b,.93);
  // Plane local X is the long dimension on boards, local Y on piles.
  function plank(m,xyz,l,h,d,b=.011,q=null,s=1) {
    const g=b?new RoundedBoxGeometry(l,h,d,1,b):new THREE.BoxGeometry(l,h,d);
    const {uv,position}=g.attributes;
    const u=rand()*.12,v=rand()*.66;
    for(let i=0;i<uv.count;i++) {
      const y=position.getY(i), z=position.getZ(i);
      uv.setXY(i,u+(.5+position.getX(i)/l)*.87,v+(y+z)*.96);
    }
    put(m,g,xyz,q,s);
  }
  function brace(m,a,b,w,d,bevel=.01,s=1) {
    const u=V(...a),v=V(...b),t=v.clone().sub(u);
    plank(m,u.lerp(v,.5).toArray(),t.length(),w,d,bevel,
          new THREE.Quaternion().setFromUnitVectors(V(1,0,0),t.normalize()),s);
  }
  function log(m,x,z,b,t,r1,r2,s=1,rot=0) {
    const g=new THREE.CylinderGeometry(r2,r1,t-b,16);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i));
    put(m,g,[x,(t+b)*.5,z],[0,rot,0],s);
  }
  function cable(m,points,r,n,k=7,closed=false) {
    const curve=new THREE.CatmullRomCurve3(points.map(u=>V(...u)),closed);
    put(m,new THREE.TubeGeometry(curve,n,r,k,closed),[0,0,0]);
  }
  function pile(x,z,high,s) {
    const radius=.171, top=high?2.803:2.466;
    const y=.515+rand()*.077;
    log(damp,x,z,0,y,.189,.18,s);
    log(algae,x,z,y,y+.089,.18,.191,s);
    log(timber,x,z,y+.089,1.793,.19,radius,s);
    log(oak,x,z,1.79,top-.03,radius,.163,s);
    log(black,x,z,.247,.336,.199,.199);
    log(black,x,z,1.217,1.316,.194,.194);
    log(teal,x,z,top-.243,top-.031,.176,.176);
    log(paintMark,x,z,top-.169,top-.084,.177,.177);
    log(black,x,z,top-.049,top-.014,.183,.183);
    log(rim,x,z,top-.015,top,.181,.174);
    rod(ends,[x,top-.005,z],[x,top+.008,z],.156,20, .151,.92);
    for(let j=0;j<8;j++) {
      const a=PI*j*.25;
      const pt=r=>[x+Math.cos(a)*r,top-.206,z+Math.sin(a)*r];
      rod(brass,pt(.164),pt(.187),.017,6,.014);
    }
    if(high) {
      for(let j=0;j<3;j++)ring(j===1?twine:rope,[x,2.308+j*.065,z],.181,.034,[PI/2,0,0],16);
    }
  }
  function bolt(x,y,z,dx,dz,r=.038) {
    const pt=t=>[x+dx*t,y,z+dz*t];
    rod(black,pt(-.005),pt(.012),r*1.39,10);
    rod(brass,pt(.008),pt(.036),r,6,r*.85);
  }
  group.name='Mitred timber pier corner';
  const out=1.051, far=-1.546;
  const red=paint('Red oxide warning stripe',0xba5738,.64,.1);
  // Mitred planking. Split the top field about a full length diagonal cover plank.
  function cut(m,pts,swap=false,diag=false) {
    const shape=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(...(swap?[z,x]:[x,z]))));
    const g=new THREE.ExtrudeGeometry(shape,{bevelSegments:1,depth:.095,bevelEnabled:true,bevelSize:.006,bevelThickness:.006});
    const {uv,position}=g.attributes;
    const u=rand()*.2,v=rand()*.8;
    for(let i=0;i<uv.count;i++) {
      const x=position.getX(i),z=position.getY(i);
      const s=diag?(x+z)*.225:(swap?x:z)*.52;
      const t=diag?(x-z)*.66:(swap?z:x);
      uv.setXY(i,u+s,v+t+position.getZ(i));
    }
    put(m,g,[0,1.994,0],[PI/2,0,0],.745+rand()*.32);
  }
  function pin(x,z,r=.015) {
    rod(black,[x,1.992,z],[x,2.003,z],r,7);
  }
  cut(deck,[[-.87,-.87],[-.763,-.87],[.87,.763],[.87,.87],[.763,.87],[-.87,-.763]],false,true);
  for(let i=0;i<7;i++)pin(-.774+.258*i,-.774+.258*i,.021);
  for(const swap of [false,true]) {
    const p=(x,y,z)=>swap?[z,y,x]:[x,y,z];
    const rivet=(x,z)=>pin(...(swap?[z,x]:[x,z]));
    for(let i=0;i<5;i++){
      const a=-2+i*.224+(i===0?.006:.01),b=-2+(i+1)*.224-.01;
      cut(deck,[[a,-.874],[b,-.874],[b,.874],[a,.874]],swap);
      for(const n of both)rivet((a+b)/2,.769*n);
    }
    for(let i=0;i<8;i++){
      const a=-.87+i*.22, b=a+.2;
      const pts=[[a,a+.134]];
      if(b+.134<.874)pts.push([b,b+.134],[b,.874]);
      else pts.push([.74,.874]);
      pts.push([a,.874]);
      cut(deck,pts,swap);
      if(i<7)rivet(a+.1,.795);
      if(i<6)rivet(a+.1,a+.299);
    }
    // Each side continues the straight landing's joists and rubbing strakes.
    const strake=(m,x0,x1,y,z,h,d,s=1)=>
      plank(m,p((x0+x1)*.5,y,z),x1-x0,h,d,.013,swap?[0,PI/2,0]:null,s);
    strake(oak,-2,swap?.705:.901,1.766,.806,.255,.191);
    strake(oak,-2,-.716,1.766,-.806,.255,.191,.82);
    strake(timber,-2,swap?-.095:.095,1.766,0,.255,.187);
    for(const side of both) {
      const tip=side>0?(swap?1.153:1.272):(swap?-1.153:-1.272);
      strake(deck,-2,tip,1.811,1.213*side,.209,.118,.813);
      strake(timber,-2,tip,1.672,1.213*side,.077,.125,.95);
    }
    // A knee brace back from the inside corner and paired diagonals under the apron.
    brace(oak,p(far,.394,1.215),p(out,1.356,1.215),.162,.102);
    brace(timber,p(far,1.354,.886),p(out,.394,.886),.162,.102);
    brace(oak,p(-out,.623,-out),p(-1.834,1.711,-.838),.151,.156);
    brace(oak,p(far,.623,.934),p(-1.291,1.541,-.827),.176,.146);
    brace(timber,p(-1.61,1.541,1.172),p(-1.334,1.541,-1.216),.202,.212);
    strake(timber,far-.182,out+.156,1.539,out,.209,.254);
    for(const x of [far,out]) {
      const [vx,,vz]=p(0,0,1);
      for(const y of [1.761,1.865])bolt(...p(x,y,1.27),vx,vz,.03);
      bolt(...p(x,x===far?.409:1.353,1.263),vx,vz,.041);
      box(black,p(x,1.535,1.192),swap?.05:.232,.196,swap?.232:.05,.013);
      bolt(...p(x,1.533,1.212),vx,vz,.042);
    }
    const [dx,,dz]=p(0,0,-1);
    for(const y of [1.752,1.857])bolt(...p(-1.801,y,-1.271),dx,dz,.029);
    bolt(...p(-1.358,1.538,-1.215),dx,dz,.042);
    // Suspended handlines on the two outer faces.
    cable(rope,[p(far,2.392,out),p(-1.03,2.276,out),p(-.286,2.207,out),p(.572,2.296,out),p(out,2.424,out)],.036,26);
    for(let j=0;j<4;j++)ring(twine,p(far+.236+j*.019,2.331-j*.004,out),.037,.012,swap?[PI*.069,0,0]:[0,PI/2,-.24],10,4);
  }
  brace(timber,[-.912,1.768,-.912],[.999,1.768,.999],.254,.16);
  brace(timber,[-1.218,1.532,-1.218],[1.174,1.532,1.174],.203,.255);
  brace(oak,[-1.034,.372,-1.034],[.812,1.519,.812],.166,.162);
  for(const [x,z] of [[far,out],[out,far],[out,out],[-out,-out]])pile(x,z,z>0||x>0,.886+rand()*.222);
  // Riveted iron corner guards. The inside fairlead is fitted to the short pile.
  for(const a of both) {
    for(let i=0;i<2;i++){
      const mid=a>0?1.082:1.476;
      box(teal,[a*(i===0?1.279:mid),1.771,a*(i===0?mid:1.279)],i===0?.032:.438,.258,i===0?.438:.032,.011);
      for(const t of [mid-.128,mid+.128])bolt(a*(i===0?1.293:t),1.77,a*(i===0?t:1.293),i===0?a:0,i===0?0:a,.032);
    }
  }
  log(red,-out,-out,2.228,2.294,.181,.181);
  for(let i=0;i<3;i++)ring(rope,[-out,2.044+i*.057,-out],.186,.029,[PI/2,0,0],18);
  rod(black,[-1.337,2.188,-.765],[-.765,2.188,-1.337],.051,12);
  for(const a of both){
    const pt=s=>[-out+a*s,2.188,-out-a*s];
    rod(teal,pt(.252),pt(.291),.092,12);
    rod(brass,pt(.288),pt(.313),.073,12,.049);
  }
  // Short belaying cleats leave the middle of each access clear.
  for(let i=0;i<2;i++){
    const p=(x,y,z)=>i===0?[x,y,z]:[z,y,x];
    box(teal,p(-.442,2.03,.581),i===0?.512:.218,.073,i===0?.218:.512,.021);
    for(const a of both) {
      const x=-.442+a*.104;
      rod(black,p(x,2.052,.581),p(x,2.192,.581),.063,10,.046);
      rod(brass,p(x+.095*a,2.063,.581),p(x+.095*a,2.08,.581),.025,6);
    }
    cable(teal,[p(-.774,2.228,.581),p(-.61,2.183,.581),p(-.274,2.183,.581),p(-.11,2.228,.581)],.049,12,8);
    for(const x of [-.774,-.11])rod(rim,p(x,2.187,.581),p(x,2.27,.581),.052,8,.043);
  }
  return finish();
}
