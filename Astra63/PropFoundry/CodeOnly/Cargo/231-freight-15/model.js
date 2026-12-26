import * as THREE from 'three';

export const view = [.36,.86,1];
const tau=Math.PI*2, V=(x,y,z)=>new THREE.Vector3(x,y,z);

// The UV strip spans one laid strand, following it around the other two.
function spunFibre(rand) {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=768; canvas.height=192;
  const c=canvas.getContext('2d');
  const d=c.createLinearGradient(0,0,0,192);
  for(const [offset,color] of [[0,'#724322'],[.065,'#c5915d'],[.24,'#e7bd7f'],
    [.46,'#f3d69d'],[.76,'#dfac6c'],[.93,'#b98246'],[1,'#724322']]) d.addColorStop(offset,color);
  c.fillStyle=d; c.fillRect(0,0,768,192);
  for(let i=0;i<2200;i++){
    const x=rand()*768,y=rand()*192,len=6+rand()**2*134;
    const slope=rand()*.17-.015;
    c.strokeStyle=rand()<.53?'rgba(90,55,33,.22)':'rgba(255,244,189,.46)';
    c.lineWidth=.45+rand()*1.2;
    for (const s of [0,-768]){
      c.beginPath(); c.moveTo(x+s,y);
      c.quadraticCurveTo(x+len*.49+s,y-len*slope*.52+rand()*5,x+len+s,y-len*slope);
      c.stroke();
    }
  }
  const m=new THREE.CanvasTexture(canvas);
  m.anisotropy=4;
  m.wrapS=m.wrapT=THREE.RepeatWrapping;
  m.colorSpace=THREE.SRGBColorSpace;
  m.name='Golden jute yarns and stray fibres';
  return m;
}

// A returning spiral. Each change in radius or height is worked into the back.
function course(angle,ring,level) {
  const r=.239+.057*ring+.005*Math.cos(3*angle)+.004*Math.sin(5*angle-.4*level);
  return V(1.068*r*Math.cos(angle)+.003*level,
    .032+level*.055+level*(.003*Math.sin(3*angle+ring*.46)+.002*Math.cos(5*angle-.95)),
    r*.944*Math.sin(angle)-.049+.0025*level);
}
const rings=[0,1,2,2,1,0,0,1,2];
function wound(turns){
  const i=Math.floor(turns);
  const current=Math.min(8,i);
  const a=turns*tau-.72;
  const next=Math.min(8,current+1);
  const f=THREE.MathUtils.smoothstep(turns-i,.77,.99);
  return course(a,rings[current],Math.floor(current/3))
      .lerp(course(a,rings[next],Math.floor(next/3)),f);
}

export function createProp(){
  const bundle=new THREE.Group();
  bundle.name='Hawser laid jute coil';
  let seed=6191;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function surface(name,color,roughness=.87,extra={}){
    const m=new THREE.MeshStandardMaterial({color,roughness,...extra});
    m.name=name;
    return m;
  }
  const jute=surface('Three strand hand spun jute',0xe3c9a5,.94,
    {map:spunFibre(rand),vertexColors:true});
  const lashing=surface('Bottle green tarred cord',0x286359);
  const oldCord=surface('Faded heaver cord',0x437971);
  const red=surface('Madder dyed whipping',0xa6462e);
  const flax=surface('Unbleached linen thread',0xefd699);
  const heart=surface('Jute heart fibres',0xc29057);
  const hairs=surface('Loose golden tow',0xe2b772);
  function mesh(g,m,parent=bundle){
    const obj=new THREE.Mesh(g,m);
    parent.add(obj);
    return obj;
  }
  function cord(pts,r,mat,count,sides,closed=false,parent=bundle){
    const path=new THREE.CatmullRomCurve3(pts,closed);
    return mesh(new THREE.TubeGeometry(path,count,r,sides,closed),mat,parent);
  }

  const knots=[];
  knots.push(V(.118,.031,-.177));
  for(let i=0;i<=9*48;i++) knots.push(wound(i/48));
  knots.push(V(.36,.143,-.17),V(.395,.135,-.065),V(.425,.1,.017),
    V(.446,.049,.128),V(.426,.031,.235),V(.374,.031,.326),
    V(.307,.031,.365),V(.225,.031,.378),V(.151,.031,.394));
  const path=new THREE.CatmullRomCurve3(knots);
  path.arcLengthDivisions=2100;
  const length=path.getLength();
  const count=931, sides=12;
  const frames=path.computeFrenetFrames(count,false);
  const pos=[], uv=[], shades=[], tri=[];
  const radii=[.802,1,1.063,1];
  const diameter=.0575;

  // The revolving trefoil section leaves a real valley and shadow between plies.
  for(let i=0;i<=count;i++){
    const t=i/count,p=path.getPointAt(t),s=t*length;
    const phase=s*tau/.284+.13*Math.sin(s*3.5);
    const r=diameter*.5*(1+.015*Math.sin(13*s));
    const exposure=.91+.06*Math.sin(2.1*s)+.04*Math.cos(s*.76)+p.y*.52;
    for(let j=0;j<=sides;j++){
      const a=phase+tau*j/sides;
      const rad=r*radii[j%4];
      const q=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*rad)
        .addScaledVector(frames.binormals[i],Math.sin(a)*rad);
      pos.push(q.x,Math.max(.003,q.y),q.z);
      uv.push(s/.29,j/4);
      const v=exposure*(j%4===0?.7:1)*[1,.97,.92][Math.floor(j/4)%3];
      shades.push(v,v,v);
      if(i!==count&&j<sides){
        const h=i*(sides+1)+j;
        tri.push(h,h+1,h+sides+1, h+1,h+sides+2,h+sides+1);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(tri);
  g.computeVertexNormals();
  const n=g.getAttribute('normal');
  for(let i=0;i<=count;i++) {
    const k=i*(sides+1);
    const avg=new THREE.Vector3().fromBufferAttribute(n,k)
      .add(new THREE.Vector3().fromBufferAttribute(n,k+sides)).normalize();
    n.setXYZ(k,avg.x,avg.y,avg.z);
    n.setXYZ(k+sides,avg.x,avg.y,avg.z);
  }
  mesh(g,jute);

  // Two short seizings follow the four softened corners of the wound section.
  for(const angle of [1.77,3.4]){
    const across=V(Math.cos(angle),0,Math.sin(angle));
    const along=V(-Math.sin(angle),0,Math.cos(angle));
    for(let k=-2;k<=2;k++){
      const loop=[];
      for(const [ring,level,start] of [[2,2,0],[0,2,1],[0,0,2],[2,0,3]]){
        const center=course(angle,ring,level);
        for(let j=0;j<=3;j++){
          const a=(start+j/3)*tau/4;
          const p=center.clone().addScaledVector(across,Math.cos(a)*.031)
            .addScaledVector(along,k*.0098);
          p.y=Math.max(.0058,p.y+Math.sin(a)*.031);
          loop.push(p);
        }
      }
      cord(loop,.00555,k===-1?flax:(k===2?oldCord:lashing),24,6,true);
    }
    const p=course(angle,1,2);
    function tie(x,y,z){
      return p.clone().addScaledVector(across,x).addScaledVector(along,z).add(V(0,y,0));
    }
    cord([tie(-.016,.032,-.018),tie(-.021,.048,-.009),tie(.012,.047,.017),
          tie(.024,.035,0),tie(.015,.04,-.016),tie(-.008,.044,-.02),
          tie(-.026,.033,-.055)],.006,lashing,18,6);
    cord([tie(.018,.034,.001),tie(.006,.052,-.008),tie(-.016,.043,.008),
          tie(-.003,.035,.025),tie(.012,.033,.051)],.0056,oldCord,14,6);
  }

  // Whipped ends, with the twist opening out into small tufts at the free end.
  for(const end of [0,1]){
    const tip=new THREE.Group();
    tip.position.copy(path.getPointAt(end));
    const dir=path.getTangentAt(end).multiplyScalar(end?1:-1);
    tip.quaternion.setFromUnitVectors(V(0,0,1),dir);
    bundle.add(tip);
    const cap=mesh(new THREE.CylinderGeometry(.027,.032,.044,16),red,tip);
    cap.rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){
      const band=mesh(new THREE.TorusGeometry(.032-.00062*i,.0034,5,14),
        i===1||i===6?flax:red,tip);
      band.position.z=-.02+i*.0057;
    }
    const cut=mesh(new THREE.CircleGeometry(.025,16),heart,tip);
    cut.position.z=.0222;
    for(let i=0;i<3;i++){
      const t=tau*i/3+.2;
      const bare=mesh(new THREE.CylinderGeometry(.011,.014,.026,7),heart,tip);
      bare.rotation.x=Math.PI/2;
      bare.position.set(.013*Math.cos(t),.013*Math.sin(t),.027);
      if(!end) continue;
      for(let j=0;j<8;j++) {
        const a=j*tau/8;
        const x=.013*Math.cos(t)+.008*Math.cos(a);
        const y=.013*Math.sin(t)+.008*Math.sin(a);
        cord([V(x,y,.03),V(x*1.06,y*1.08,.039),
          V(x*1.25+rand()*.004,y*1.16,.043+rand()*.012)],.0033,
          j%3?hairs:heart,3,4,false,tip);
      }
    }
  }
  const bounds=new THREE.Box3().setFromObject(bundle,true), center=bounds.getCenter(new THREE.Vector3());
  bundle.position.set(-center.x,-bounds.min.y,-center.z);
  return bundle;
}
