import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.58,.48,1];

export function createProp(){
  const prop = new THREE.Group(), batches = new Map();
  prop.name = 'Loaded hide storage rack';
  let seed=937;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const paint = (name, color, metalness=.44, roughness=.54) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness});
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const yAxis = vec(0,1,0), xAxis = vec(1,0,0);
  const align = (axis,direction) => new THREE.Quaternion().setFromUnitVectors(axis,direction);
  function part(mat,g,x,y,z,q) {
    if (q) g.applyQuaternion(q);
    g.translate(x,y,z);
    if (!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(g.index ? g.toNonIndexed() : g);
  }
  function pack(name,x,y,z){
    const bundle=new THREE.Group();
    bundle.name=name;bundle.position.set(x,y,z);
    for(const [mat,shapes] of batches){
      const mesh = new THREE.Mesh(mergeGeometries(shapes),mat);
      mesh.name = mat.name;
      mesh.geometry.translate(-x,-y,-z);
      bundle.add(mesh);
    }
    batches.clear();prop.add(bundle); 
  }
  function finish(){
    return prop;
  }
  // Flat rolled faces, narrow chamfers and clipped corners. Each bevel uses 44 triangles.
  function block(w,h,d,b){
    if(!b) return new THREE.BoxGeometry(w,h,d);
    const dims=[w/2,h/2,d/2], points=[], uv=[];
    b=Math.min(b, ...dims.map(t=>t*.95));
    const corner=(f,s)=>vec(...dims.map((a,i)=>s[i]*(a-(i===f?0:b))));
    const signs=[-1,1];
    function face(a,c,e,f){
      const n=c.clone().sub(a).cross(e.clone().sub(a));
      const verts=f?[a,c,e,a,e,f]:[a,c,e];
      if(n.dot(a)<0) verts.reverse();
      for(const v of verts){
        points.push(v.x,v.y,v.z);
        const u=Math.abs(n.x),v2=Math.abs(n.y),w=Math.abs(n.z);
        if(u>v2 && u>w) uv.push(v.z,v.y);
        else if(v2>w) uv.push(v.x,v.z);
        else uv.push(v.x,v.y);
      }
    }
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      for(const s of signs){
        const p=(u,v)=>{const t=[]; t[i]=s; t[j]=u; t[k]=v; return corner(i,t)};
        face(p(-1,-1),p(1,-1),p(1,1),p(-1,1));
        for(const t of signs){
          const l=[s,t,-1],r=[s,t,1]; l[i]=r[i]=s; l[j]=r[j]=t; l[k]=-1; r[k]=1;
          face(corner(i,l),corner(j,l),corner(j,r),corner(i,r));
        }
      }
    }
    for(const x of signs)for(const y of signs)for(const z of signs){
      const s=[x,y,z];
      face(corner(0,s),corner(1,s),corner(2,s));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  const box=(m,x,y,z,w,h,d,b=0)=>part(m,block(w,h,d,b),x,y,z);
  function rod(m,a,b,r,n=12,r2=r){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(m,new THREE.CylinderGeometry(r2,r,v.length(),n),p.x,p.y,p.z,align(yAxis,v.normalize()));
  }
  function stud(m,x,y,z,r,s=1){
    const g=new THREE.SphereGeometry(r,8,2,0,2*Math.PI,0,Math.PI/2);
    g.scale(1,.63,1).rotateX(Math.PI*s/2);
    part(m,g,x,y,z);
  }

  // The upper two thirds hold the split grain. The swatch below is reserved
  // for the concentric growth rings exposed on the ends of the timbers.
  function sawnOak(){
    if(typeof document==='undefined') return null;
    let state=937;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const canvas=document.createElement('canvas');
    canvas.width=1536; canvas.height=768;
    const c=canvas.getContext('2d');
    c.fillStyle='#be814a';c.fillRect(0,0,1536,768);
    const knots=[[212,174,60,19],[746,338,90,25],[1212,241,53,17],[990,80,52,17]];
    for(let i=0;i<630;i++){
      let y=rand()*558-22, phase=rand()*12;
      const start=rand()*1790-280, span=72+rand()*970;
      c.strokeStyle=rand()<.42?'#ffd490':'#602e1b';
      c.globalAlpha=.048+rand()*.19;
      c.lineWidth=i<88?rand()*25+4:rand()*2.8+.35;
      c.beginPath();
      for(let j=0;j<=72;j++){
        const x=start+span*j/72;
        let v=y+Math.sin(x*.025+phase)*1.1+Math.sin(x*.009+y*.026)*5+Math.sin(x*.042-y*.01)*1.5;
        for(const [kx,ky,rx,ry] of knots)
          v+=Math.sign(y-ky)*ry*1.08*Math.exp(-((x-kx)**2/(rx*rx)+(y-ky)**2/(ry*ry*5)));
        c.lineTo(x,v);
      }
      c.stroke();
    }
    for(const [x,y,w,h] of knots){
      c.save();c.translate(x,y);c.rotate(.057);
      for(let i=12;i>=1;i--){
        c.globalAlpha=.23;c.strokeStyle=i%3?'#672914':'#ffe8a2';
        c.beginPath();c.ellipse(0,0,w*i/15,h*i/13,0,0,Math.PI*2);
        c.lineWidth=2;c.stroke();
      }
      c.fillStyle='#592e1b';c.globalAlpha=.72;
      c.beginPath();c.ellipse(0,0,w*.29,h*.35,0,0,Math.PI*2);c.fill();c.restore();
    }
    // Sun-bleached pressure scars, checking and tangential saw cuts.
    for(let i=0;i<1200;i++){
      const x=rand()*1536,y=rand()*512,d=rand();
      c.globalAlpha=.13+rand()*.31;
      c.fillStyle=rand()>.5?'#fada99':'#5c2e18';
      c.fillRect(x,y,2+d*d*64,.45+rand()*.91);
    }
    c.globalAlpha=1;c.fillStyle='#b47945';c.fillRect(0,512,256,256);
    c.beginPath();c.rect(0,512,256,256);c.clip();
    for(let i=1;i<=53;i++){
      c.beginPath();c.globalAlpha=.3;c.lineWidth=1+rand()*2;
      c.strokeStyle=i%2?'#efbd82':'#814425';
      for(let j=0;j<=100;j++){
        const a=Math.PI*2*j/100,r=i*4.6+Math.cos(5*a)*2.1+Math.sin(a*3+i*.061)*3;
        c.lineTo(107+Math.sin(a)*r,643+Math.cos(a)*r*.93);
      }
      c.stroke();
    }
    for(const a of [.3,2.15,3.7,5.61]){
      c.strokeStyle='#482b19';c.globalAlpha=.77;c.lineWidth=1.9;
      c.beginPath();
      for(let r=44+rand()*45;r<189;r+=7)c.lineTo(107+r*Math.cos(a),643+r*Math.sin(a)+rand()*3);
      c.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name='Sawn grain and heartwood atlas';map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  function timber(m,x,y,z,length,h,d,b,q=null,offset=.03){
    const g=block(length,h,d,b);
    const {position:p,normal:n,uv:uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),w=p.getZ(i);
      if(Math.abs(n.getX(i))>.69) {
        uv.setXY(i,(128+w/d*241)/1536,(128+v/h*241)/768);
      } else {
        const t=Math.abs(n.getZ(i))>=Math.abs(n.getY(i))?v:-w;
        uv.setXY(i,offset+(u+length*.5)*.231,(512+t*490)/768);
      }
    }
    part(m,g,x,y,z,q);
  }

  const signs=[-1,1], pi=Math.PI, TAU=2*pi;
  const wood=paint('Chestnut storage rack',0x965427,.04,.71);
  const slat=paint('Light oak bearers',0xc7925a,.04,.66);
  const map=sawnOak();
  if(map){
    wood.map=slat.map=map;
    wood.color.set(0xc6af91);slat.color.set(0xf4dcb9);
  }
  const green=paint('Bottle green brackets',0x275957,.5,.56);
  const blue=paint('Edge of rolled green iron',0x587a76,.47,.5);
  const dark=paint('Blackened iron shoes',0x2c4041,.59,.57);
  const bronze=paint('Worn brass rivets',0xc4904e,.61,.44);
  const ash=paint('Oiled ash dowels',0xb37137,.05,.6);
  const vertical=new THREE.Quaternion().setFromAxisAngle(vec(0,0,1),pi/2);
  const along=new THREE.Quaternion().setFromAxisAngle(vec(0,1,0),pi/2);
  function endBolt(t,x,y,z,r=.026){
    rod(dark,[t*(x-.004),y,z],[t*(x+.006),y,z],r,12);
    rod(bronze,[t*(x+.005),y,z],[t*(x+.019),y,z],r*.74,6);
  }
  // Oak A-frames, cross rails and a ventilated lower bunk for the rolled hides.
  for(let i=-3;i<=3;i++){
    timber(slat,0,.185,i*.125,1.574,.047,.117,.005,null,.031+i*.059+.211);
  }
  for(const s of signs){
    const z=.445*s, x=.831*s;
    timber(wood,0,.16,z,1.652,.17,.096,.009,null,s>0?.032:.43);
    timber(wood,x,.152,0,1.018,.165,.108,.009,along,s>0?.212:.437);
    timber(slat,x,.586,0,.647,.086,.091,.007,along,.11);
    timber(slat,0,1.053,s*.171,1.667,.063,.078,.01,null,.32);
    timber(slat,0,.847,s*.263,1.67,.067,.063,.008,null,.22);
    for(const t of signs){
      const dz=.36*t;
      const q=new THREE.Quaternion().setFromAxisAngle(xAxis,Math.atan2(.918,dz)).multiply(along);
      timber(slat,x,.698,.265*t,Math.hypot(.918,dz),.112,.102,.009,q,.10+rand()*.49);
      timber(wood,x,.163,.44*t,.296,.126,.166,.008,vertical,.23);
      box(dark,x,.032,.44*t,.151,.064,.193,.009);
      box(blue,x,.073,.44*t,.143,.03,.181,.004);
      box(green,x,.227,.438*t,.152,.151,.189,.013);
      endBolt(s,.907,.233,.438*t);
      for(const y of [.184,.269])stud(bronze,x,y,.532*t,.019,t);
      const jointZ=t*.308;
      box(green,x,.586,jointZ,.119,.105,.12,.009);
      endBolt(s,.891,.585,jointZ,.024);
      rod(blue,[x,.847,.263*t],[x+s*.071,.847,.263*t],.041,12);
      endBolt(s,.902,.847,.263*t,.023);
      box(green,x,1.049,.156*t,.117,.078,.122,.008);
      endBolt(s,.891,1.049,.165*t,.021);
      box(blue,t*.725,.171,.494*s,.077,.155,.015,.004);
      for(const y of [.124,.219])stud(bronze,t*.725,y,.502*s,.012,s);
    }
    // Clamping ears and the projecting tenon of the rounded saddle beam.
    box(green,x,1.131,0,.149,.174,.341,.019);
    box(blue,x,1.218,0,.146,.027,.277,.006);
    rod(dark,[x,1.148,0],[s*.925,1.148,0],.08,16);
    rod(ash,[s*.915,1.148,0],[s*.951,1.148,0],.062,14);
    endBolt(s,.951,1.148,0,.028);
    for(const t of signs) endBolt(s,.907,1.127,t*.125,.017);
    for(let i=-3;i<=3;i++)stud(dark,i*.204,.171,s*.493,.01,s);
  }
  rod(ash,[-.84,1.148,0],[.84,1.148,0],.091,20);
  pack('Bolted oak saddle and slatted bunk',0,0,0);
  // A regular parametric surface with split edges for the unfinished cuts.
  function patch(m,nu,nv,fn,reverse=false){
    const pos=[], tex=[], ix=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu, v=j/nv;
      pos.push(...fn(u,v));tex.push(u,v);
      if(i===nu||j===nv)continue;
      const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;
      if(reverse)ix.push(a,c,b,b,c,d);
      else ix.push(a,b,c,b,d,c);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
    g.setIndex(ix);g.computeVertexNormals();
    part(m,g,0,0,0);
  }

  const chestnut=paint('Russet cow leather',0x904125,.03,.74);
  const tan=paint('Honey coloured rawhide',0xc1824d,.02,.82);
  const pale=paint('Undressed flesh side',0xe4bc82,.02,.91);
  const umber=paint('Dark umber oxhide',0x613727,.04,.77);
  const cord=paint('Rough flax ties',0xdab983,.03,.87);
  const seam=paint('Untrimmed rolled edges',0xa66742,.01,.83);
  // The coils are continuous scrolls, open down the bore, with rough cut
  // flanks and twine following the actual outside of each winding.
  for(let k=0;k<4;k++){
    const r=[.149,.163,.147,.156][k],x=(k-1.5)*.373;
    const cy=.205+r*.92, z0=[-.012,.014,-.004,.008][k];
    const turn=3.12, start=-turn*TAU+.18+.12*k;
    const length=[.391,.382,.373,.39][k];
    const hide=[tan,umber,chestnut,tan][k], cut=[pale,tan,seam,pale][k];
    function coil(u,v,side){
      const theta=start+TAU*turn*u;
      const rad=r*(.226+.774*u-.207*side)*(1+.017*Math.cos(3*theta+k)+.018*Math.sin(v*9+k));
      const z=z0+(2*v-1)*(length+.009*Math.sin(2.48*theta)+.006*Math.cos(theta*5+k));
      return [x+rad*Math.cos(theta),cy+.956*rad*Math.sin(theta),z];
    }
    patch(hide,102,4,(u,v)=>coil(u,v,0));
    patch(umber,102,4,(u,v)=>coil(u,v,1),true);
    for(const t of [0,1]){
      patch(cut,102,1,(u,v)=>coil(u,t,v),t===0);
      patch(pale,4,1,(u,v)=>coil(t,u,v),t===1);
      const loop=[];
      for(let i=0;i<=26;i++){
        const p=coil(1-i/26/turn,.24+.52*t,-.068);
        loop.push(vec(...p));
      }
      const path=new THREE.CatmullRomCurve3(loop,true);
      part(cord,new THREE.TubeGeometry(path,28,.008,5,true),0,0,0);
    }
    pack('Tied roll of hide '+(k+1),x,cy,z0);
  }
  // Hair-on surface of the upper rawhide. Pigment islands have feathered,
  // asymmetric margins, with a lighter path along the back of the animal.
  function mottledCoat(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const c=canvas.getContext('2d');
    c.fillStyle='#dcc9a5';c.fillRect(0,0,1024,1024);
    function marking(x,y,w,h,phase,color){
      c.beginPath();
      for(let j=0;j<=240;j++){
        const a=TAU*j/240;
        const r=1+.162*Math.sin(3*a+phase)+.14*Math.cos(5*a-phase)+.068*Math.sin(9*a)
          +.037*Math.sin(16*a+phase)+.024*Math.cos(22*a)+.034*(rand()-.5);
        c.lineTo(x+Math.cos(a)*r*w,y+Math.sin(a)*r*h);
      }
      c.closePath();c.fillStyle=color;c.fill();
    }
    const cocoa='#793819',umber='#582c1b';
    for(const [x,y,w,h,p,color] of [
      [114,265,228,232,3,cocoa],[310,422,132,107,2,cocoa],
      [949,123,246,258,1,umber],[738,382,119,78,5,umber],
      [633,595,165,152,1,cocoa],[425,71,75,71,4,umber],
      [210,851,207,174,6,umber],[405,823,106,95,3,umber],
      [937,796,142,193,1,cocoa],[139,582,48,63,4,cocoa],
      [460,334,42,38,4,cocoa],[348,213,19,21,2,cocoa],
      [752,820,46,39,2,umber],[661,125,26,24,6,umber]
    ]) marking(x,y,w,h,p,color);
    for(let i=0;i<42000;i++){
      const x=rand()*1024,y=rand()*1024;
      c.strokeStyle=rand()>.43?'#6e391c':'#fff6de';
      c.lineWidth=.4+rand()*1.3;c.globalAlpha=.034+rand()*.108;
      c.beginPath();c.moveTo(x,y);
      c.lineTo(x+(x-512)*.009+rand()*2,y+2+rand()*7);
      c.stroke();
    }
    c.globalAlpha=1;
    for(const [x,y] of [[1,0],[0,1]]){
      const shade=c.createLinearGradient(0,0,1024*x,1024*y);
      for(const t of [0,1]) {
        shade.addColorStop(t,'rgba(78,37,20,.39)');
        shade.addColorStop(Math.abs(t-.047),'rgba(118,59,29,.08)');
        shade.addColorStop(Math.abs(t-.138),'rgba(118,59,29,0)');
      }
      c.fillStyle=shade;c.fillRect(0,0,1024,1024);
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.name='Chestnut piebald hide';tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  const coat=paint('Piebald hair side',0xf1dab0,.02,.92);
  const hair=mottledCoat();
  if(hair){coat.map=hair;coat.color.set(0xffffff);}

  const bulge=(v,center,width)=>Math.exp(-(((v-center)/width)**2));
  // The saddle bends the hides over a rounded crown, then releases the skirts
  // into soft vertical folds. Each layer keeps its own four leg lobes and neck.
  for(let l=0;l<3;l++){
    const upper=[chestnut,tan,coat][l], side=[tan,seam,pale][l],r=.277+l*.021;
    const nu=l===2?42:32, nv=l===2?30:24;
    function drape(u,v,d){
      const a=2*u-1,b=2*v-1, ua=Math.abs(a),vb=Math.abs(b);
      const shoulder=.059*bulge(vb,.73,.183);
      const w=.635-.045*l+shoulder+.011*Math.cos(b*11+l)+.009*Math.sin(17*b-3*l);
      const x=a*w+.022*Math.sin(b*4+l)+.008*Math.sin(a*5);
      const foot=.214*bulge(ua,.731-.025*l+.035*a,.157);
      const neck=.123*bulge(a,b>0?.04:-.058,.19);
      const end=.704-l*.062+foot+neck-.071*ua**6+.017*Math.cos(a*13+l+2*b)+.01*Math.sin(33*a+l);
      const dist=vb*end;
      const angle=Math.min(dist/.277,1.2), drop=Math.max(0,dist-1.2*.277);
      const crease=.023*Math.sin(18*x+vb*.71)+.012*Math.sin(x*31-2.7*vb)+.005*Math.sin(x*56+vb);
      const swell=.005*Math.sin(14*x+5*b)*Math.cos(4*b)+.006+crease*vb**1.58;
      const rho=r-.012*d+swell;
      const y=.962+rho*Math.cos(angle)-drop*Math.sin(angle);
      const z=Math.sign(b)*(rho*Math.sin(angle)+drop*Math.cos(angle));
      return [x,y,z];
    }
    patch(upper,nu,nv,(u,v)=>drape(u,v,0),true);
    patch(l===0?seam:pale,nu,nv,(u,v)=>drape(u,v,1));
    for(const t of [0,1]){
      patch(side,nv,1,(u,v)=>drape(t,u,v),t===0);
      patch(side,nu,1,(u,v)=>drape(u,t,v),t===1);
    }
    pack(['Large russet hide','Honey coloured hide','Piebald hair-on hide'][l],0,.962+r,0);
  }
  return finish();
}
