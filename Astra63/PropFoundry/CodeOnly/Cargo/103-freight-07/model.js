import * as THREE from 'three';

export const view = [1.06,.56,1];
const tau = 2*Math.PI;
const V = (x,y,z)=>new THREE.Vector3(x,y,z);

// Longitudinal split grain in the sawn face of each board.
function quarterSawn(rand) {
  if (typeof document === 'undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=768;
  const c=canvas.getContext('2d');
  c.fillStyle='#f2e3c8';
  c.fillRect(0,0,1024,768);
  const knots=[[260,180,28],[735,572,20],[490,397,18]];
  function curve(x,y) {
    let k=2*Math.sin(x*.009+y*.023)+3*Math.sin(x*.013-y*.011);
    for (const [u,v,r] of knots) {
      const dx=(x-u)/(r*2.5),dy=(y-v)/(r*.8);
      k+=r*.58*Math.tanh(dy*3)*Math.exp(-dx*dx-dy*dy);
    }
    return y+k;
  }
  for(let i=0;i<1700;i++) {
    const x0=rand()*1324-300,y=rand()*768,len=rand()*525+20;
    c.beginPath();
    c.lineWidth=rand()**3*3+.22;
    c.strokeStyle=rand()<.67?'rgba(95,43,20,'+(.025+rand()*.21)+')':'rgba(255,252,224,.42)';
    for(let x=x0;x<x0+len;x+=6) c.lineTo(x,curve(x,y)+rand()*.65);
    c.stroke();
  }
  for(const [x,y,r] of knots) {
    for(let i=0;i<6;i++) {
      c.beginPath();
      c.ellipse(x,y,r*(1-i*.15),r*.36*(1-i*.15),.04,0,tau);
      c.fillStyle='rgba(90,40,20,.21)';
      c.fill();
    }
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  tex.name='Saw lines, knots and oak medullary rays';
  return tex;
}

export function createProp(){
  const reel=new THREE.Group();
  reel.name='Oak cable drum with served copper cable';
  let seed=24881;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function surface(name,color,roughness,metalness=0,map=null) {
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness,map});
    m.name=name;
    return m;
  }
  const map=quarterSawn(rand);
  const timber=[0xd59b57,0xe0ab67,0xe6b475,0xca9051,0xe3aa61,0xdca563]
    .map((v,i)=>surface('Oil finished oak '+(i+1),v,.76,0,map));
  const oldWood=surface('Dark oiled oak underlayer',0x59321f,.8,0,map);
  const rim=surface('Worn bottle green hoop iron',0x28534e,.49,.48);
  const highlights=surface('Polished iron edges',0x8e978e,.37,.68);
  const iron=surface('Blackened wrought iron',0x354247,.6,.61);
  const hub=surface('Enamelled axle boss',0x296660,.4,.38);
  const nut=surface('Weathered brass nut',0xbf8140,.42,.65);
  const bronze=surface('Rubbed bronze bearing',0xe2a252,.31,.78);
  const jacket=surface('Tarred blue black cable sheath',0x293947,.47,.09);
  const core=surface('Shadowed coil grooves',0x192534,.7);
  const twine=surface('Red lead painted serving',0xb74c2c,.57,.08);
  const cloth=surface('Waxed cotton insulation',0xe9c88d,.77);
  const copper=surface('Drawn copper wires',0xe17d41,.31,.74);
  const R=.78;
  function part(geo,mat,x=0,y=0,z=0,parent=reel) {
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function sleeve(parent,mat,x,y,lo,hi,inner,outer,b=.003,steps=48){
    const p=[[outer-b,lo],[outer,lo+b],[outer,hi-b],[outer-b,hi],
             [inner,hi],[inner,lo],[outer-b,lo]];
    const g=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),steps);
    const m=part(g,mat,x,y,0,parent);
    m.rotation.x=Math.PI/2;
    return m;
  }
  function pin(parent,mat,x,y,z,r,h,n=12,rTop=r){
    const m=part(new THREE.CylinderGeometry(rTop,r,h,n),mat,x,y,z,parent);
    m.rotation.x=Math.PI/2;
    return m;
  }

  // Cut complete chord planks, then bore the two centre planks through.
  function plies(parent,back,angle) {
    const ply=new THREE.Group();
    ply.rotation.z=angle;
    parent.add(ply);
    const radius=.766;
    for(let i=-4;i<=4;i++){
      const lo=Math.max(-radius+.0001,(i-.5)*.176+.0051);
      const hi=Math.min( radius-.0001,(i+.5)*.176-.0051);
      const a=Math.asin(lo/radius),b=Math.asin(hi/radius);
      const s=new THREE.Shape();
      const count=Math.ceil((b-a)*13);
      for(let k=0;k<=count;k++) {
        const t=a+(b-a)*k/count;
        const x=radius*Math.cos(t),y=radius*Math.sin(t);
        if(k===0) s.moveTo(x,y); else s.lineTo(x,y);
      }
      for(let k=count;k>=0;k--){
        const t=a+(b-a)*k/count;
        s.lineTo(-radius*Math.cos(t),radius*Math.sin(t));
      }
      s.closePath();
      if(!i) {
        const bore=new THREE.Path();
        bore.absarc(0,0,.078,0,tau,true);
        s.holes.push(bore);
      }
      const g=new THREE.ExtrudeGeometry(s,{depth:.039,bevelThickness:.002,
        bevelSize:.0014,bevelSegments:1,curveSegments:16});
      const uv=g.attributes.uv, pos=g.attributes.position;
      const shift=rand()*.14,base=rand()*.79;
      for(let k=0;k<uv.count;k++) {
        uv.setXY(k,(pos.getX(k)+.78)*.54+shift,
          (pos.getY(k)-lo)*.87+base+pos.getZ(k)*.35);
      }
      part(g,timber[Math.floor(rand()*timber.length)],0,0,back?.002:.045,ply);
    }
  }
  const mid=new THREE.Group();
  mid.position.y=R+.0006;
  reel.add(mid);
  sleeve(mid,oldWood,0,0,-.464,.464,.076,.31,.003);
  sleeve(mid,core,0,0,-.459,.459,.304,.577,.005);
  for(const side of [-1,1]){
    const cheek=new THREE.Group();
    mid.add(cheek);
    cheek.position.z=side*.46;
    if(side<0) cheek.rotation.y=Math.PI;
    plies(cheek,true,side*1.43);
    plies(cheek,false,side*-.14);
    sleeve(cheek,oldWood,0,0,.039,.048,.081,.758,.001,40);
    sleeve(cheek,rim,0,0,-.003,.089,.754,R,.004,64);
    sleeve(cheek,highlights,0,0,.037,.048,.776,.7806,.001,64);
    sleeve(cheek,rim,0,0,.084,.095,.684,.754,.003,64);
    sleeve(cheek,hub,0,0,.085,.109,.074,.206,.006);
    sleeve(cheek,iron,0,0,.106,.135,.076,.137,.005,32);
    sleeve(cheek,bronze,0,0,-.002,.142,.064,.081,.003,28);
    sleeve(cheek,bronze,0,0,.136,.141,.077,.102,.002,28);
    for(let i=0;i<24;i++){
      const th=tau*i/24-.14;
      const x=Math.cos(th),y=Math.sin(th);
      pin(cheek,highlights,.721*x,.721*y,.097,.012,.008,8,.009);
      if(i%3===0){
        pin(cheek,highlights,.17*x,.17*y,.112,.012,.012,6,.010);
      }
      if(i%4===0){
        const u=.361*x,v=.361*y;
        pin(cheek,iron,u,v,.092,.054,.014,16);
        pin(cheek,highlights,u,v,.101,.041,.006,12);
        const lock=pin(cheek,nut,u,v,.119,.033,.033,6,.030);
        lock.rotation.y=rand()*tau;
        pin(cheek,iron,u,v,.14,.018,.015,10,.016);
        for(const sign of [-1,1]) pin(cheek,iron,.581*x-y*.019*sign,.581*y+x*.019*sign,.087,.007,.005,8);
      }
    }
  }
  // One uninterrupted winding. Its last few inches rise to a whipped, cut end.
  const turns=12.94;
  const span=turns*tau;
  const at=a=>{
    const t=a-span+1.36;
    const ease=Math.max(0,1+(a-span)/1.2);
    const r=.602+.087*Math.sin(ease*1.57)**2;
    return V(Math.sin(t)*r,Math.cos(t)*r,.424-.0678*a/tau+.31*ease**2);
  };
  class Winding extends THREE.Curve { getPoint(t){return at(t*span)} }
  part(new THREE.TubeGeometry(new Winding(),Math.round(turns*39),.0338,9,false),jacket,0,0,0,mid);
  const tip=new THREE.Group();
  mid.add(tip);
  tip.position.copy(at(span));
  tip.quaternion.setFromUnitVectors(V(0,0,1),at(span).sub(at(span-.001)).normalize());
  pin(tip,twine,0,0,.007,.037,.054,24);
  for(let i=0;i<5;i++){
    part(new THREE.TorusGeometry(.036,.0035,5,20),twine,0,0,-.016+i*.011,tip);
  }
  pin(tip,cloth,0,0,.041,.031,.023,20);
  pin(tip,copper,0,0,.067,.009,.035,8);
  for(let k=0;k<6;k++){
    const t=k*tau/6;
    pin(tip,copper,.018*Math.cos(t),.018*Math.sin(t),.066,.0087,.032+rand()*.007,8);
  }
  return reel;
}
