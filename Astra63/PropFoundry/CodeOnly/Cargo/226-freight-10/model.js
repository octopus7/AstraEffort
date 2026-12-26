import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.59,.365,1];

export function createProp() {
  const bag = new THREE.Group();
  bag.name = 'Saddler’s leather travelling bag';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const {abs,sin,cos,PI,exp} = Math;
  let state=3261;
  const random=()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  function leatherTexture(type) {
    if (typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    const strap=type==='strap', side=type==='side';
    const w=c.width=strap?96:side?512:1024, h=c.height=640;
    const g=c.getContext('2d');
    const wash=g.createLinearGradient(0,0,0,h);
    for(const [i,color] of [[0,'#ad8373'],[.17,'#dac0a9'],[.4,'#ebd5be'],[.78,'#e1bda3'],[1,'#955e42']])wash.addColorStop(i,color);
    g.fillStyle=wash; g.fillRect(0,0,w,h);
    for(let i=0;i<w*2;i++){
      const x=random()*w,y=random()*h,r=random()*38+8;
      const stain=g.createRadialGradient(x,y,1,x,y,r);
      stain.addColorStop(0,random()<.55?'rgba(90,38,24,.11)':'rgba(255,240,197,.2)');
      stain.addColorStop(1,'rgba(180,115,63,0)');
      g.fillStyle=stain;g.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0;i<w*29;i++) {
      g.fillStyle=random()>.65?'rgba(128,52,18,.17)':'rgba(255,234,185,.17)';
      g.fillRect(random()*w,random()*h,random()*3+.7,random()*2+.7);
    }
    g.globalCompositeOperation='multiply';
    g.fillStyle=strap?'#713720':side?'#97432c':'#ad4e31';
    g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
    // Interrupted waxed saddle stitches follow each cut panel.
    g.lineJoin='round';g.lineCap='round';
    for(const off of strap?[11]:[17]) {
      for (const under of [true,false]) {
        g.lineWidth=under?4:1.9;
        g.strokeStyle=under?'rgba(79,35,16,.55)':'#df995d';
        g.setLineDash(under?[]:[7,6]);
        g.strokeRect(off,off,w-2*off,h-2*off);
      }
    }
    const tex=new THREE.CanvasTexture(c);
    tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace;
    return tex;
  }
  const material=(name,color,roughness=.53,metalness=.02,map=null) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,side:THREE.DoubleSide});
  const main=material('Burnished russet hide',0xad4e31,.52,.02,leatherTexture('panel'));
  const sides=material('Soft folded gusset leather',0x97432c,.59,.02,leatherTexture('side'));
  const belts=material('Dark saddle straps',0x713720,.5,.025,leatherTexture('strap'));
  for(const m of [main,sides,belts])if(m.map)m.color.set(0xffffff);
  const dark=material('Cordovan binding',0x57281e,.44);
  const tan=material('Skived leather edges',0xb86e40,.54);
  const grip=material('Polished calfskin',0x763624,.46);
  const gold=material('Seasoned brass',0xd89448,.34,.7);
  const bright=material('Buckle highlights',0xf4bc6b,.28,.73);
  const recess=material('Pierced holes',0x301d19,.73);
  const groups=new Map();
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz);
    g.translate(x,y,z);
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,w,h,d,p,r=.003,angle=0){
    add(m,new RoundedBoxGeometry(w,h,d,1,r),p.x,p.y,p.z,angle);
  }
  function cord(m,points,r,n=24,k=7,loop=false){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,loop),n,r,k,loop));
  }
  function rivet(p,r,angle=0,m=bright) {
    const g=new THREE.SphereGeometry(r,10,6); g.scale(1,1,.52);
    add(m,g,p.x,p.y,p.z,angle);
  }
  function patch(m,n,h,sample,reverse=false) {
    const g=new THREE.BufferGeometry(), pos=[], uv=[], idx=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
      const x=i/n, y=j/h, p=sample(x*2-1,y);
      pos.push(p.x,p.y,p.z); uv.push(x,y);
      if(i<n && j<h) {
        const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;
        if(reverse)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c);
      }
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();add(m,g);
  }
  const rise=t=>.015+.295*t;
  const half=t=>.247+.018*sin(PI*t)-.012*t**4-.013*exp(-t*29);
  const depth=t=>.018+.096*(1-t)+.074*sin(PI*t)*(.92-.33*t);
  // Pressure ridges and diagonal creases radiate from each strap and foot.
  function face(u,t,s) {
    const a=abs(u), corner=exp(-((a-.91)**2)/.045), swell=sin(PI*t);
    const fold=t-.15-(1-a)*.55;
    const squeeze=exp(-((a-.725)**2)/.004);
    let d=depth(t)*(1-.035*a*a-.155*a**9);
    d+=swell*(.0026*sin(8*u+4*t*s)+.0024*cos(13*t+5*u) - .005*squeeze);
    d+=corner*(.0048*sin(fold*41+u*s)*exp(-fold*fold*7)+.0026*sin(t*27+u*6))*sin(PI*t)**.45;
    d+=.0029*exp(-((t-.094)**2)/.007)*sin(16*u+5*t);
    return V(u*half(t),rise(t)+.0028*sin(6*u+2*t+s)*swell,s*d);
  }
  function side(v,t,s) {
    const before=face(s,t,-1), after=face(s,t,1);
    const end=before.lerp(after,.5*v+.5);
    const pinch=(.025+.061*t)*sin(PI*t)**.65*exp(-v*v/(.032+.105*t));
    const bend=.021*sin(PI*(1-t)**.72)+.011*(1-t);
    end.x+=s*(bend*(1-v**4)-pinch*(1-v*v)+.003*sin(4*v+12*t)*sin(PI*t)*(1-v*v));
    end.z+=.006*sin(6*t+s)*sin(PI*t)*(1-v**2);
    return end;
  }
  function seam(m,f,start,end,r,n=28) {
    cord(m,Array.from({length:n+1},(_,i)=>f(start+(end-start)*i/n)),r,n,6);
  }
  // Each overlay tracks the local surface normal on the sloping shoulder.
  function raised(x,t,s,amount) {
    const f=u=>face(x/half(u),u,s);
    const p=f(t), d=f(Math.min(1,t+.002)).sub(f(Math.max(0,t-.002))).normalize();
    return p.addScaledVector(V(0,-s*d.z,s*d.y),amount);
  }
  function tangent(x,t,s) {
    const a=raised(x,t-.003,s,0), b=raised(x,t+.003,s,0);
    return Math.atan2(b.z-a.z,b.y-a.y);
  }
  for(const s of [-1,1]){
    patch(main,48,30,(u,t)=>face(u,t,s),s<0);
    patch(sides,28,30,(v,t)=>side(v,t,s),s>0);
    seam(dark,u=>face(u,.014,s),-1,1,.0045,30);
    seam(dark,v=>side(v,.014,s),-1,1,.0045,20);
    for(const a of [-1,1]) {
      seam(dark,t=>face(a,t,s),.008,1,.0048);
      // Straps encircle the case and continue underneath the reinforced base.
      const x=.182*a;
      const belt=(u,t)=>raised(x+.016*u,t,s,.0028+.0017*(1-u**6));
      patch(belts,6,32,belt,s<0);
      for(const j of [-1,1])seam(dark,t=>raised(x+.015*j,t,s,.0018),0,1,.00215,24);
      if(s>0) {
        const top=.51, low=.205;
        const tongue=(u,v)=>raised(x+.013*u,low+(top-low)*v+.042*abs(u)**3*(1-v)**6,s,.0065+.002*(1-u*u)+.001*(1-v)**2);
        patch(grip,6,16,tongue);
        for (const j of [-1,1]) seam(tan,v=>tongue(j,v),0,1,.0011,15);
        for (const v of [.23,.42,.61]) {
          const p=tongue(0,v); p.z+=.0006;
          rivet(p,.00235,tangent(x,low+v*(top-low),s),recess);
        }
        const a0=tangent(x,.495,s);
        const frame=[[-.017,-.023],[.017,-.023],[.021,-.019],[.021,.019],[.017,.023],[-.017,.023],[-.021,.019],[-.021,-.019]];
        cord(bright,frame.map(([dx,dy])=>raised(x+dx,.495+dy/.295,s,.011)),.0035,24,8,true);
        const center=raised(x,.495,s,.011);
        add(gold,new THREE.CylinderGeometry(.004,.004,.042,10),center.x,center.y,center.z,0,0,PI/2);
        box(bright,.0045,.031,.004,raised(x,.454,s,.0155),.0015,a0);
        box(dark,.04,.013,.013,raised(x,.316,s,.009),.003,tangent(x,.316,s));
      }
      // Lobed handle tabs are stitched through the hide, then riveted.
      const anchor=.097*a;
      const tab=(u,v)=>raised(anchor+u*(.014+.007*sin(PI*v)**2),.763+.237*v+.045*u*u*(1-v)**3,s,.002+.004*(1-u*u)+.003*v);
      patch(grip,8,10,tab,s<0);
      for (const j of [-1,1]) seam(tan,v=>tab(j,v),0,1,.0017,10);
      seam(tan,u=>tab(u,0),-1,1,.0017,8);
      rivet(raised(anchor,.828,s,.0078),.0055,tangent(anchor,.828,s));
      const ring=V(anchor,.324,s*.025);
      add(gold,new THREE.TorusGeometry(.015,.003,7,18),ring.x,ring.y,ring.z);
      box(grip,.021,.024,.016,V(anchor,.309,s*.027),.004);
      box(dark,.025,.031,.017,V(anchor,.345,s*.025),.005);
      rivet(V(anchor,.347,s*.034),.0045);
      if (s>0) {
        box(dark,.034,.008,.227,V(x,.012,0),.003);
        for (const k of [-1,1]){
          add(gold,new THREE.CylinderGeometry(.012,.009,.011,14),x,.0055,k*.087);
          add(dark,new THREE.CylinderGeometry(.015,.014,.004,14),x,.011,k*.087);
        }
      }
    }
    const height=s===1?.415:.425;
    const handle=[[-.097,.342],[-.092,.373],[-.066,height-.007],[0,height],[.066,height-.007],[.092,.373],[.097,.342]];
    cord(grip,handle.map(([x,y])=>V(x,y,s*(.018+.007*abs(x)/.097))),.012,30,10);
    cord(tan,handle.map(([x,y])=>V(x,y+.004,s*(.0287+.007*abs(x)/.097))),.0015,30,5);
    // Opposing jaws close along the bag's top seam.
    box(dark,.485,.019,.022,V(0,.309,s*.0113),.006);
    box(gold,.478,.004,.007,V(0,.317,s*.0125),.0017);
    box(grip,.047,.021,.052,V(s*.182,.313,0),.005);
    for(const a of [-1,1])rivet(V(s*.182,.313,a*.026),.005,0,gold);
    add(gold,new THREE.CylinderGeometry(.012,.012,.043,16),s*.234,.307,0,PI/2);
    rivet(V(s*.234,.307,s*.022),.006);
  }
  patch(dark,36,8,(u,v)=>{
    const p=face(u,0,-1).lerp(face(u,0,1),v);
    p.x+=.011*(1-(2*v-1)**4)*u**7;
    return p;
  });
  box(dark,.457,.011,.185,V(0,.016,0),.005);
  const clasp=raised(0,.913,1,.007);
  const angle=tangent(0,.913,1);
  box(gold,.057,.06,.011,clasp,.005,angle);
  const center=raised(0,.895,1,.014);
  add(bright,new THREE.CylinderGeometry(.016,.016,.006,20),center.x,center.y,center.z,PI/2+angle);
  rivet(raised(0,.9,1,.018),.0044,angle,recess);
  box(recess,.004,.011,.002,raised(0,.885,1,.018),.0008,angle);
  box(bright,.024,.032,.009,raised(0,.971,1,.011),.003,angle);
  box(gold,.036,.013,.054,V(0,.318,0),.003);
  add(bright,new THREE.CylinderGeometry(.006,.006,.035,12),0,.321,.028,0,0,PI/2);
  for(const [m,parts] of groups)bag.add(new THREE.Mesh(mergeGeometries(parts),m));
  return bag;
}
