import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.84,.46,1];

// Double telephone receiver with a saddle-stitched leather head spring.
// Local units are millimetres. The binding terminals face outwards.
export function createProp(){
  const root=new THREE.Group();
  root.scale.setScalar(.001);
  const V=THREE.Vector3, pi=Math.PI;
  const paint=(name,color,metalness,roughness)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const brass=paint('Polished yellow brass',0xe1a74e,.72,.38);
  const worn=paint('Old bronze',0x995528,.64,.44);
  const nickel=paint('Nickel silver',0xc5c8c1,.75,.38);
  const iron=paint('Tempered spring steel',0x53626a,.62,.37);
  const ebony=paint('Moulded ebonite',0x23282e,.12,.30);
  const green=paint('Deep petrol receiver enamel',0x1f4b50,.4,.32);
  const felt=paint('Acoustic felt',0x151b20,.02,.87);
  const hide=paint('Bent russet calfskin',0x8e3d23,.01,.54);
  const edging=paint('Burnished leather piping',0x542719,.03,.43);
  const lining=paint('Sienna suede lining',0xaf6536,.01,.72);
  const thread=paint('Waxed linen thread',0xe0aa60,.02,.62);
  const cloth=paint('Claret braided silk',0x873927,.03,.59);
  const umber=paint('Coffee cotton braid',0x472727,.02,.65);
  const buff=paint('Copper contact washers',0xbc683a,.63,.4);

  let group=root;
  function add(g,m,x=0,y=0,z=0){
    const a=new THREE.Mesh(g,m);
    a.position.set(x,y,z);group.add(a);return a;
  }
  function box(m,x,y,z,w,h,d,b=1){
    return add(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function turn(m,x,y,z,p,n=24,front=true) {
    const g=new THREE.LatheGeometry(p.map(([r,h])=>new THREE.Vector2(r,h)),n);
    if(front) g.rotateX(pi/2);
    return add(g,m,x,y,z);
  }
  function cylinder(m,x,y,z,r,h,n=12,front=true) {
    const g=new THREE.CylinderGeometry(r,r,h,n);
    g.translate(0,h/2,0);
    if(front) g.rotateX(pi/2);
    return add(g,m,x,y,z);
  }
  function ring(m,x,y,z,r,w,n=32){
    return add(new THREE.TorusGeometry(r,w,6,n),m,x,y,z);
  }
  function bolt(x,y,z,r=2.2){
    cylinder(nickel,x,y,z,r,1.1);
    add(new THREE.BoxGeometry(r*1.6,r*.38,.14),felt,x,y,z+1.12).rotation.z=.45+(x+y)*.075;
  }
  function tube(m,v,r,steps,n=7){
    const path=new THREE.CatmullRomCurve3(v);
    return add(new THREE.TubeGeometry(path,steps,r,n,false),m);
  }
  // Neck spring and sleeve share a centre line. The edges taper into end caps.
  const crown=(a,r,z)=>new V(r*Math.sin(a),102+r*Math.cos(a),z);
  const breadth=(a)=>12.8+4.7*Math.cos(a*1.57)**2;
  function strap(m,r0,r1,w,from,to,n){
    const points=[],idx=[];
    for(let i=0;i<=n;i++){
      const a=THREE.MathUtils.lerp(from,to,i/n),b=breadth(a)+w;
      for(const p of [[r1,b],[r1,-b],[r0,-b],[r0,b]]){
        points.push(...crown(a,...p).toArray());
      }
      if(i<n) for(let j=0;j<4;j++){
        const k=i*4+j,l=i*4+(j+1)%4;
        idx.push(k,k+4,l,l,k+4,l+4);
      }
    }
    const k=n*4;
    idx.push(0,1,2,0,2,3,k,k+2,k+1,k,k+3,k+2);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.setIndex(idx);
    g.computeVertexNormals();add(g,m);
  }
  strap(lining,85,88.4,0,-1,1,44);
  strap(hide,88,93,0,-1,1,44);
  for(const s of [-1,1]){
    const piping=[],rail=[];
    for(let i=0;i<=48;i++){
      const a=2*i/48-1;
      piping.push(crown(a,90.5,s*breadth(a)));
      rail.push(crown(a*1.57,89,s*9));
    }
    tube(edging,piping,1.65,44);
    tube(nickel,rail,2.35,48,8);
    for(let i=0;i<27;i++){
      const a=(i-13)*.069;
      const p=crown(a,93.2,s*(breadth(a)-3.45));
      add(new THREE.BoxGeometry(4,.67,1.18),thread,...p.toArray()).rotation.z=-a;
    }
    const a=s*.99;
    box(edging,...crown(a,89.5,0).toArray(),9,10,29,2).rotation.z=-a;
    box(brass,...crown(a,89.6,0).toArray(),4,10.6,29.6,1.2).rotation.z=-a;
    // Adjustable twin-rail carrier and central sliding rod.
    const x=s*89;
    box(brass,x,105,0,12,15,29,2.7);
    box(ebony,x,105,0,13,8.5,30,2.1);
    for(const z of [-9,9]) {
      cylinder(brass,x,96,z,4,18,14,false);
      cylinder(nickel,x,96,z,2.4,9,12,false);
    }
    cylinder(nickel,x,81,0,3.2,53,12,false);
    cylinder(brass,x,130,0,4.7,5,12,false);
    for(let i=0;i<4;i++){
      cylinder(iron,x,117+3*i,0,3.38,.7,12,false);
    }
    cylinder(brass,x,105,14.3,4,5);
    bolt(x,105,19,3);
    // Fork straddles both sides of the pivot. Its front rivets are visible.
    const pin=89*s;
    const arc=[];
    for(let i=0;i<=22;i++){
      const t=pi*i/22;
      arc.push(new V(pin,36+43*Math.sin(t),40*Math.cos(t)));
    }
    tube(nickel,arc,3.1,26,9);
    box(brass,pin,79,0,10.5,9,16,2);
    cylinder(worn,pin,83,0,5.5,4,14,false);
    for(const f of [-1,1]){
      const z=f*39;
      cylinder(worn,pin,36,z-5.3,5.9,10.6,16);
      cylinder(brass,pin,36,z-3,7.1,6,18);
      cylinder(nickel,pin,36,z-6.3,3.6,12.6,14);
      if(f>0) bolt(pin,36,z+6,3.2);
    }
    // Cup coordinates: positive Z is the outside of either shell.
    const ear=new THREE.Group();
    root.add(ear);group=ear;
    ear.position.set(78*s,36,0);ear.rotation.y=s*pi/2;
    turn(ebony,0,0,0,[[0,-7],[10,-7],[12,-11],[16,-15],[23,-19],[29,-20.5],[33,-19.6],
      [35.4,-17.8],[36,-15.6],[36,-10.5],[34.8,-8.4],[32,-8],[32,-4],[0,-4]],40);
    // Interior acoustic chamber and inset perforated diaphragm.
    cylinder(felt,0,0,-11.2,12.4,3.1,32);
    cylinder(iron,0,0,-11.8,10.5,1,28);
    cylinder(felt,0,0,-12,2.3,.8,12);
    for(let i=0;i<8;i++) {
      const t=i*pi/4;
      cylinder(felt,6.6*Math.cos(t),6.6*Math.sin(t),-12,1.8,.8,10);
    }
    ring(worn,0,0,-12,11.4,.75,24);
    ring(iron,0,0,-19.65,24,.7,32);
    turn(green,0,0,0,[[0,-5],[32,-5],[33,-4],[33,8],[32.5,12],[30.5,16],
      [27,19],[20,21.3],[15,22],[0,22]],36);
    turn(brass,0,0,0,[[31,-8.5],[34.7,-8.5],[35.1,-8],[35.1,-5.6],[34.5,-5],[31,-5]],36);
    ring(brass,0,0,9.5,32.9,.9,36);
    ring(worn,0,0,17,29.25,1.05,36);
    ring(brass,0,0,21,18.8,.95,32);
    cylinder(ebony,0,0,21.4,15,2.3,28);
    cylinder(brass,0,0,23.4,12,1.4,28);
    cylinder(green,0,0,24.5,9,1,24);
    for(const a of [.25,pi-.25]){
      const x=23.5*Math.cos(a),y=23.5*Math.sin(a);
      cylinder(worn,x,y,19,4,2.1);
      bolt(x,y,21.1,2.8);
    }
    // A pair of binding screws for the two cloth-covered wires.
    for(const f of [-1,1]){
      const u=9*f;
      cylinder(ebony,u,-21,19,6,6,16);
      cylinder(buff,u,-21,24,4.8,3);
      cylinder(brass,u,-21,26.6,4.3,5.4,8);
      bolt(u,-21,31.5,2.7);
    }
    group=root;
    for(const f of [-1,1]){
      tube(f>0?cloth:umber,[
        new V(105*s,15,-9*f*s),new V(115*s,15,-9*f*s),
        new V(121*s,10,-7*f*s+2), new V(123*s+1.6*f,6,12),
        new V(119*s+1.4*f,3,24),new V(108*s+f,2.5,35)
      ],1.6,18);
    }
    const splice=turn(ebony,s*108,3.6,35,[[0,-5],[3,-5],[3.55,-4],[3.55,4],[3,5],[0,5]],14);
    splice.rotation.y=-.9*s;
    cylinder(brass,108.95*s,3.6,34.25,3.6,2.4,14).rotation.y=-.9*s;
  }
  // Separate cotton leads join at a ferrule, then a twisted pair runs to the plug.
  function twisted(points,n,twists,r){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    for(const s of [-1,1]){
      const strand=[];
      for(let i=0;i<=n;i++) {
        const t=i/n,tan=path.getTangentAt(t);
        const v=new V(0,1,0).cross(tan).normalize().applyAxisAngle(tan,twists*2*pi*t);
        strand.push(path.getPointAt(t).addScaledVector(v,s*r*.76));
      }
      tube(s>0?cloth:umber,strand,r,n,5);
    }
  }
  twisted([[-108,2.7,35],[-83,2.7,49],[-45,2.7,58],[-22,2.7,73],[-1,3.8,78]],48,6,1.45);
  twisted([[108,2.7,35],[89,2.7,56],[53,2.7,66],[34,2.7,69],[10,3.8,77]],48,6,1.45);
  box(ebony,5,4,79,20,8,11,3);
  box(brass,5,4.2,80,15,8.3,4,1.4);
  twisted([[5,3.7,82],[-6,3.4,89],[-49,3.4,90],[-72,3.4,103],[-62,3.4,122],
    [-26,3.4,132],[14,3.4,121],[36,3.4,105],[56,5,101]],93,13,1.85);
  // Turned insulating handle and split brass contact on a quarter inch phone plug.
  const plug=new THREE.Group();
  root.add(plug);group=plug;
  plug.position.set(55,6.6,101);plug.rotation.y=pi/2+.09;
  turn(ebony,0,0,0,[[0,-2],[3.2,-2],[4.6,1],[5,6],[6.5,9],[6.5,32],[5.5,35],[0,35]],18);
  for(const z of [3,6,11,14,17,20]) cylinder(iron,0,0,z,z<9?5.1:6.6,1,16);
  cylinder(brass,0,0,31,6.6,5,16);
  cylinder(worn,0,0,36,5.5,1.5);
  cylinder(brass,0,0,37,3.2,20,16);
  cylinder(ebony,0,0,57,3.15,2);
  turn(brass,0,0,59,[[0,0],[3.15,0],[2.36,3.3],[3,5.3],[3,6.7],[1.6,8],[0,8.4]],16);
  const bounds=new THREE.Box3().setFromObject(root,true),center=bounds.getCenter(new V());
  for(const child of root.children) {
    child.position.x-=center.x*1000;
    child.position.z-=center.z*1000;
    child.position.y-=bounds.min.y*1000;
  }
  return root;
}
