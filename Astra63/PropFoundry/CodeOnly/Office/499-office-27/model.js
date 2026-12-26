import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.55,.52,1];

// Three series-connected gravity cells. Zinc crowfeet hang in the clear layer,
// copper electrodes rest in the denser blue solution. Units are millimetres.
export function createProp(){
  const root=new THREE.Group();
  root.scale.setScalar(.001);
  const pi=Math.PI, V=THREE.Vector3;
  const finish=(name,color,metalness,roughness,opacity=1)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,opacity,
      transparent:opacity<1,depthWrite:opacity===1});
  const oak=finish('Oiled quarter sawn oak',0xb76c35,.02,.55);
  const honey=finish('Aged honey oak rail',0x9d552b,.04,.51);
  const dark=finish('Stained edges',0x633422,.05,.46);
  const strap=finish('Blue black iron strapping',0x294249,.53,.41);
  const brass=finish('Satin brass',0xd9a150,.7,.38);
  const bronze=finish('Darkened brass washer',0x906135,.65,.42);
  const copper=finish('Hammered sheet copper',0xd87c47,.64,.45);
  const zinc=finish('Cast zinc fins',0x95a3a8,.49,.44);
  const nickel=finish('Nickel screw',0xc6cfc9,.71,.37);
  const carbon=finish('Black vulcanite',0x22262e,.08,.35);
  const red=finish('Carmine enamel',0xaf3020,.25,.36);
  const cloth=finish('Spruce green rubber insulation',0x174844,.05,.49);
  const china=finish('Glazed porcelain insulator',0xe8c68c,.09,.44);
  const glass=finish('Pale bottle glass',0xa2decd,.16,.24,.23);
  const lip=finish('Thick rolled glass',0x76baad,.19,.25,.72);
  const liquid=finish('Zinc sulphate layer',0x96dad4,.01,.26,.27);
  const blue=finish('Copper sulphate solution',0x116cb7,.02,.32,.69);
  const salt=finish('Blue vitriol crystals',0x2478af,.06,.42);
  const lightSalt=finish('New crystal growth',0x72cfe5,.08,.4);
  const sheen=finish('Glass surface glint',0xe1f4e8,.16,.24,.43);

  let seed=277;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas'); c.width=768;c.height=256;
    const g=c.getContext('2d');
    g.fillStyle='#ffebd1';g.fillRect(0,0,c.width,c.height);
    for(let j=0;j<1040;j++){
      const y=random()*280-10,x=random()*1050-280,d=random()*610;
      g.globalAlpha=.05+random()*.16;
      g.strokeStyle=j%4?'#7c3b1d':'#ffffe9';
      g.lineWidth=.3+Math.pow(random(),4)*3.4;
      g.beginPath();
      for(let i=x;i<x+d;i+=9) {
        g.lineTo(i,y+2.4*Math.sin(i/44+y*.039)+random()+2*Math.cos(i/29+y/11));
      }
      g.stroke();
    }
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    oak.map=t; honey.map=t;
  }

  function add(g,m,x=0,y=0,z=0) {
    const a=new THREE.Mesh(g,m);a.position.set(x,y,z);root.add(a);return a;
  }
  function box(m,x,y,z,w,h,d,b=1.2){
    return add(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function lathe(m,x,y,z,p,n=24) {
    const g=new THREE.LatheGeometry(p.map(([r,h])=>new THREE.Vector2(r,h)),n);
    return add(g,m,x,y,z);
  }
  function post(m,x,y,z,r,h,n=14) {
    return add(new THREE.CylinderGeometry(r,r,h,n),m,x,y+h/2,z);
  }
  function loop(m,x,y,z,r,t,n=32) {
    return add(new THREE.TorusGeometry(r,t,6,n),m,x,y,z).rotateX(pi/2);
  }
  function wire(m,r,points,n=22) {
    const path=new THREE.CatmullRomCurve3(points.map(a=>new V(...a)));
    return add(new THREE.TubeGeometry(path,n,r,7),m);
  }
  function rivet(x,y,z,f=1,r=3.35) {
    const a=add(new THREE.CylinderGeometry(r*.8,r,2,10),brass,x,y,z);
    a.rotation.x=f*pi/2;
  }
  function cap(x,y,z,r) {
    post(nickel,x,y,z,r,2,12);
    add(new THREE.BoxGeometry(r*1.56,.16,r*.37),strap,x,y+2,z).rotation.y=x*.1+.26;
  }
  // A liftable oak cell carrier with pierced ends, folded iron and brass rivets.
  for(const s of [-1,1]){
    box(dark,s*173,4,0,39,8,137,2.5);
    box(strap,s*173,3,0,21,6,142,2);
  }
  box(honey,0,14,0,422,16,155,4);
  for(const f of [-1,1]){
    box(oak,0,35,f*69,406,28,14,2.5);
    box(dark,0,23,f*76,405,4,2,1);
    box(strap,0,93,f*68,411,16,7,1.4);
    box(brass,0,98,f*71.3,380,1.85,1.4,.5);
    for(const x of [-64,64]){
      box(honey,x,57,f*57,11,75,15,1.5);
      rivet(x,92,f*71.4,f);
      rivet(x,35,f*76,f);
    }
  }
  const side=new THREE.Shape();
  side.moveTo(-73,23);side.lineTo(73,23);side.lineTo(73,111);
  side.quadraticCurveTo(70,125,50,145);
  side.quadraticCurveTo(39,157,24,157);
  side.lineTo(-24,157);side.quadraticCurveTo(-39,157,-50,145);
  side.quadraticCurveTo(-70,125,-73,111);side.closePath();
  const handle=new THREE.Path();
  handle.moveTo(-26,116);handle.lineTo(26,116);
  handle.absarc(26,127,11,-pi/2,pi/2);handle.lineTo(-26,138);
  handle.absarc(-26,127,11,pi/2,1.5*pi);handle.closePath();
  side.holes.push(handle);
  for(const s of [-1,1]){
    const g=new THREE.ExtrudeGeometry(side,{depth:11,bevelThickness:2.2,bevelSize:2,
      bevelSegments:1,curveSegments:5});
    const v=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<v.count;i++)uv.setXY(i,(v.getX(i)+77)/154,(v.getY(i)-19)/143);
    add(g,oak,194*s,0,0).rotation.y=s*pi/2;
    for(const f of [-1,1]){
      box(strap,190*s,56,77*f,31,93,4,1.8);
      box(strap,208*s,56,61*f,4,93,30,1.6);
      for(const y of [18,39,92]){
        rivet(189*s,y,79*f,f,4);
        add(new THREE.CylinderGeometry(3.8,3.8,2.2,10),brass,210*s,y,59*f).rotation.z=pi/2;
      }
    }
    box(strap,s*208,93,0,3.5,16,115,1);
  }

  for(const x of [-126,0,126]){
    // Rubber cradle and hand-blown jar, heavy foot, curved shoulder and rolled rim.
    post(carbon,x,22,0,58,4,32);
    lathe(lip,x,26,0,[[0,0],[49,0],[54,1],[56,5],[56,8],[54,10],[50,7],[0,7]],32);
    lathe(glass,x,26,0,[[55,6],[56,10],[56,137],[55.8,143],[53,148],[53,154]],36);
    loop(lip,x,179,0,53,4.8,36);
    loop(lip,x,171.8,0,53.6,1.7,36);
    // A meniscus and the two transparent layers leave both electrodes legible.
    lathe(blue,x,31,0,[[0,0],[50,0],[53,3],[53,43],[52,50],[46,48],[0,48]],32);
    lathe(liquid,x,79,0,[[53,0],[53,74],[52,80],[49,78],[0,78]],32);
    loop(liquid,x,157,0,51.2,1.5,32);
    for(const [a,w] of [[-.42,2.2],[-.56,.84],[.87,.98]]) {
      const pos=[],indices=[];
      for(let j=0;j<4;j++){
        const spread=[.2,1,1,.16][j]*w/56;
        for(const t of [a-spread,a+spread]){
          pos.push(x+56.23*Math.sin(t),[53,67,150,162][j],56.23*Math.cos(t));
        }
        const i=j*2;
        if(j) indices.push(i-2,i-1,i,i,i-1,i+1);
      }
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geom.setIndex(indices);geom.computeVertexNormals();add(geom,sheen);
    }
    // Copper electrode sheets and a scattering of blue crystals at the bottom.
    post(copper,x,35,0,43,4,24);
    for(let i=0;i<3;i++){
      box(copper,x,47,0,88,15,2.2,.65).rotation.y=i*pi/3+.1;
    }
    for(let j=0;j<17;j++){
      const a=j*2.39996,r=22+18*random(),h=7+random()*6;
      const q=add(new THREE.OctahedronGeometry(h),j%4?salt:lightSalt,x+r*Math.cos(a),39+random()*4,r*Math.sin(a));
      q.rotation.set(random(),random(),random());
    }
    // Insulated riser from the copper plate to the positive post.
    post(copper,x-32,40,-14,3.6,154);
    post(cloth,x-32,51,-14,4.4,130);
    post(red,x-32,180,-14,6.1,8);
    post(brass,x-32,188,-14,5.2,12);
    post(bronze,x-32,197.5,-14,7.6,2,16);
    post(brass,x-32,199,-14,7.7,6,8);
    cap(x-32,205,-14,3.6);
    // Cast crowfoot suspended from the negative electrode bar.
    const cx=x+7;
    post(zinc,cx,98,3,12,39,16);
    for(let k=0;k<6;k++){
      const a=pi*k/3+.34;
      const wing=box(zinc,cx+Math.cos(a)*23,114,3-Math.sin(a)*23,31,38,8,1.6);
      wing.rotation.y=a;
    }
    post(zinc,cx,128,3,8,59);
    post(strap,cx,149,3,10,6);
    box(zinc,cx+20,188,3,58,7,13,2);
    box(zinc,x+57,177,3,7,28,13,2);
    post(bronze,cx,190,3,10,4,14);
    post(carbon,cx,194,3,9,6,18);
    post(brass,cx,200,3,6.5,11,14);
    post(bronze,cx,207.7,3,8.45,2,16);
    post(brass,cx,209,3,8.7,7,8);
    cap(cx,216,3,4);
  }

  // End pillars are carried by the front band, with recessed line sockets.
  for(const s of [-1,1]){
    const x=s*183,z=66;
    const m=s<0?red:carbon;
    box(bronze,x,104,z,35,8,34,2);
    lathe(china,x,108,z,[[0,0],[14,0],[15,2],[15,6],[10,8],[9,12],[14,14],[14,17],
      [10,19],[10,25],[0,25]],18);
    post(m,x,132,z,12,6,20);
    post(brass,x,138,z,9.5,23,18);
    post(bronze,x,157,z,12,5,18);
    lathe(m,x,162,z,[[0,0],[13,0],[14,1],[14,10],[13,11],[0,11]],24);
    post(brass,x,172.5,z,12.5,2,20);
    post(bronze,x,174.5,z,9,3.5,8);
    cap(x,178,z,6);
    add(new THREE.CylinderGeometry(5.6,5.6,4.8,16),bronze,x,147,z+10).rotation.x=pi/2;
    add(new THREE.CylinderGeometry(3.7,3.7,1,16),carbon,x,147,z+12.4).rotation.x=pi/2;
  }
  for(const x of [-126,0]) {
    const y=x===0?233:228;
    wire(copper,3.65,[[x+8,204,3],[x+21,208,3],[x+43,y,-2],[x+72,y-2,-6],[x+88,202,-13],[x+94,194,-14]]);
  }
  wire(red,4.25,[[-158,194,-14],[-174,207,-12],[-186,214,4],[-185,206,33],[-183,150,59]]);
  wire(cloth,4.25,[[133,205,3],[143,217,11],[159,222,24],[176,207,47],[183,150,59]]);
  const center=new THREE.Box3().setFromObject(root,true).getCenter(new V());
  for(const child of root.children){
    child.position.x-=center.x*1000;
    child.position.z-=center.z*1000;
  }
  return root;
}
