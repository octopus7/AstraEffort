import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Wall-mounted canal service handhold. Seat the flat back at z=0 with +Z
// clear of masonry. Pivot pin centre y=.687 m, lowest point of grip y=0.
export const view=[.565,.277,1];

export function createProp() {
  const pi = Math.PI, tau = pi * 2, sides = [-1,1], batches = new Map();
  const V = a => new THREE.Vector3(...a);
  const mat = (name, color, roughness=.52, metalness=.05) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  // Bake local transforms and batch the small fittings by finish.
  function add(geo,m,p=[0,0,0],rot=null) {
    if(rot) geo.applyQuaternion(Array.isArray(rot) ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) : rot);
    geo.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish(name,pivot=[0,0,0]) {
    const prop = new THREE.Group();
    prop.name=name;
    prop.position.set(...pivot);
    for(const [m,geos] of batches) {
      const part = new THREE.Mesh(mergeGeometries(geos).translate(...pivot.map(x=>-x)),m);
      part.name = m.name;
      prop.add(part);
    }
    batches.clear();
    return prop;
  }
  function box(m,p,d,r=0,rot=null) {
    add(r ? new RoundedBoxGeometry(...d,1,r) : new THREE.BoxGeometry(...d),m,p,rot);
  }
  function between(a,b) {
    const d = V(b).sub(V(a));
    return [d.length(), V(a).lerp(V(b),.5).toArray(), new THREE.Quaternion().setFromUnitVectors(V([0,1,0]),d.normalize())];
  }
  function rod(m,a,b,r,n=10,r2=r) {
    const [h,p,q] = between(a,b);
    add(new THREE.CylinderGeometry(r2,r,h,n),m,p,q);
  }
  function tube(m,points,r,n=16,k=7,closed=false) {
    const path = new THREE.CatmullRomCurve3(points.map(V),closed);
    add(new THREE.TubeGeometry(path,n,r,k,closed),m);
  }
  function ring(m,p,R,r,n=40,k=7,axis='x') {
    add(new THREE.TorusGeometry(R,r,k,n),m,p,axis==='x'?[0,pi/2,0]:axis==='y'?[pi/2,0,0]:null);
  }

  const enamel=mat('Quayside green enamel',0x255052,.42,.31);
  const rim=mat('Polished green edges',0x407b7c,.34,.34);
  const tar=mat('Tarred iron backing',0x243339,.58,.33);
  const iron=mat('Drop forged steel',0x3c4c5a,.43,.61);
  const brass=mat('Oxidized bronze',0xb57c38,.38,.58);
  const patina=mat('Aged bronze shadow',0x83502c,.41,.51);
  const gold=mat('Bright rubbed brass',0xe0ae61,.31,.69);
  const steel=mat('Satin steel',0x8998a0,.34,.67);
  const oxide=mat('Iron oxide',0x9e562e,.69,.26);
  const walnut=mat('Dark turned end grain',0x633723,.65,.02);
  const chain=mat('Forged chain with worn bends',0xffffff,.4,.56);
  const ash=mat('Hand polished ash',0xffffff,.48,.02);
  chain.vertexColors=ash.vertexColors=true;
  const H=.687,Z=.157;

  // Chamfered cast base with stepped perimeter and four anchor studs.
  function panel(m,w,h,z,d,c) {
    const a=w*.5,b=h*.5;
    const pts=[[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];
    const path=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    path.closePath();
    add(new THREE.ExtrudeGeometry(path,{depth:d,bevelSegments:2,bevelSize:.004,bevelThickness:.004}),m,[0,H,z]);
  }
  panel(tar,.315,.311,.008,.003,.039);
  panel(enamel,.312,.309,.012,.015,.04);
  panel(rim,.296,.292,.024,.006,.037);
  panel(enamel,.28,.276,.03,.006,.034);
  for(const s of sides) {
    for(const t of sides) {
      const x=s*.105,y=H+t*.099;
      rod(iron,[x,y,.002],[x,y,.008],.023,16);
      rod(steel,[x,y,0],[x,y,.003],.014,6,.015);
      rod(tar,[x,y,.038],[x,y,.048],.026,18);
      rod(brass,[x,y,.046],[x,y,.051],.023,18);
      rod(steel,[x,y,.051],[x,y,.069],.0175,6,.0165);
      rod(iron,[x,y,.069],[x,y,.074],.009,10);
      // Narrow streak beneath the washer in the drainage path.
      rod(oxide,[x,y-.023,.04],[x+.001,y-.033,.04],.003,5,.0002);
    }
    // Thick arched cheeks carry the pin well out from the cope.
    const shape=new THREE.Shape();
    shape.moveTo(.039,-.093);shape.lineTo(.059,-.093);
    shape.bezierCurveTo(.077,-.058,.096,-.049,.159,-.043);
    shape.bezierCurveTo(.214,-.039,.214,.039,.159,.043);
    shape.bezierCurveTo(.096,.049,.077,.058,.059,.093);
    shape.lineTo(.039,.093);shape.closePath();
    const cheek=new THREE.ExtrudeGeometry(shape,{depth:.024,bevelSegments:2,bevelThickness:.004,bevelSize:.004,curveSegments:8});
    add(cheek,enamel,[s*.046+.012,H,0],[0,-pi/2,0]);
    box(rim,[s*.046,H,.051],[.046,.206,.027],.006);
    rod(rim,[s*.059,H,.054],[s*.059,H,.152],.012,10,.008);
    // Bearing bosses, retaining washers and keyed ends.
    rod(rim,[s*.057,H,Z],[s*.071,H,Z],.042,20,.038);
    rod(brass,[s*.068,H,Z],[s*.079,H,Z],.035,20);
    rod(gold,[s*.078,H,Z],[s*.082,H,Z],.031,20);
    rod(iron,[s*.082,H,Z],[s*.1,H,Z],.027,8,.022);
    rod(steel,[s*.1,H,Z],[s*.104,H,Z],.013,10);
  }
  rod(steel,[-.082,H,Z],[.082,H,Z],.0195,20);
  for(const s of sides) {
    rod(brass,[s*.024,H,Z],[s*.029,H,Z],.024,14);
    for(let j=0;j<8;j++) {
      const x=s*(.054+.057*Math.sin(j*3.67+s)),y=H-.14+.0006*Math.cos(j*4);
      rod(j%2?patina:oxide,[x-.005,y,.034],[x+.009,y,.034],.0017,4,.0004);
    }
  }
  const root=finish('Canal wall chain and handgrip');

  // Stadium-shaped links with true circular stock and a scarf weld.
  // Centre spacing equals twice the inside half-height. Adjacent links
  // nest on orthogonal planes and bear on each other at their bends.
  function link(y,R,B,theta,index) {
    const n=16,k=12,r=.0125, facets=8;
    const length=2*pi*R+4*B, path=[];
    function point(x,h,a,d,join=0) {path.push([x,h,a,d/length,join]);}
    for(let c=0;c<2;c++) {
      const sign=c===0?1:-1;
      const arcStart=c*length*.5;
      for(let j=0;j<=n;j++) {
        const a=c*pi+j*pi/n;
        if(c===1&&!B&&j===0) continue;
        point(R*Math.cos(a),R*Math.sin(a)+B*sign,a,arcStart+pi*R*j/n);
      }
      if(B>0) for(let j=1;j<facets;j++) {
        const weld=(index%2===c)&&j===4;
        point(-R*sign,B*sign*(1-2*j/facets),(c+1)*pi,arcStart+pi*R+2*B*j/facets,weld ? .0016 : 0);
      }
    }
    if(B) point(R,B,tau,length);
    const p=[],normal=[],uv=[],color=[],idx=[];
    const base=new THREE.Color(index%2?0x52626c:0x455763),bright=new THREE.Color(0xabb6b7),rust=new THREE.Color(0x9a5736);
    for(let i=0;i<path.length;i++) {
      const [x,h,a,u,weld]=path[i];
      for(let j=0;j<=k;j++) {
        const v=j/k,b=v*tau, ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
        const rad=r+weld*(.82+.18*Math.sin(b*3));
        p.push(x+rad*ca*cb,h+rad*sa*cb,rad*sb);
        normal.push(ca*cb,sa*cb,sb);
        uv.push(u,v);
        const wear=.63*Math.abs(sa)**5*Math.max(0,-cb)**2+.18*Math.max(0,cb);
        const streak=.36*Math.sin(u*5*tau+b*3+index)+.23*Math.cos(u*17*tau-b*2)+.21*Math.sin(b*4+index)
          +.2*Math.sin(u*11*tau+b+index*3);
        const patch=.24*Math.sin(u*2*tau+index*3)+.19*Math.cos(b*2+index*2+u*3*tau);
        const rustAmount=Math.max(0,streak+patch-.39)*.91+Math.max(0,-sa)*.11;
        const tint=base.clone().lerp(bright,wear).lerp(rust,rustAmount).multiplyScalar(1+streak*.075);
        color.push(tint.r,tint.g,tint.b);
        if(i>0&&j>0) {
          const d=i*(k+1)+j,a=d-k-2;
          idx.push(a,d-1,a+1,a+1,d-1,d);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [name,arr,size] of [['position',p,3],['normal',normal,3],['color',color,3],['uv',uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(arr,size));
    g.setIndex(idx);
    add(g,chain,[0,y,Z],[0,theta,0]);
  }
  const angles=[pi/2,.057,pi/2-.054,-.061];
  for(let i=0;i<4;i++) link(.65-i*.113,.041,.028,angles[i],i);
  const pivot=[0,H,Z];
  const hanging=finish('Chain at shackle pin',pivot);
  root.add(hanging);
  link(.23,.037,0,pi/2,4);

  // A forged D bail and replaceable, turned hardwood grip.
  const bottom=.037;
  for(const s of sides) {
    const bail=[[0,.176,Z],[s*.047,.173,Z],[s*.091,.147,Z],[s*.123,.106,Z],[s*.139,.067,Z],[s*.139,bottom,Z]];
    tube(iron,bail,.017,22,12);
    tube(steel,bail.slice(1,5).map(([x,y,z])=>[x+s*.009,y+.007,z+.012]),.002,14,6);
    rod(brass,[s*.139,.055,Z],[s*.135,.079,Z],.022,14,.02);
    const axle=(m,a,b,r,n=20,r2=r)=>rod(m,[s*a,bottom,Z],[s*b,bottom,Z],r,n,r2);
    axle(patina,.099,.124,.035,20,.033);
    axle(gold,.103,.115,.037);
    axle(iron,.12,.157,.037,24,.035);
    axle(brass,.157,.166,.029,20,.026);
    axle(gold,.166,.169,.021);
    axle(iron,.168,.177,.014,6,.012);
    for(const x of [.079,.087,.095]) ring(walnut,[s*x,bottom,Z],.032,.0019,36,6);
  }
  rod(iron,[0,.147,Z],[0,.188,Z],.031,16,.027);
  rod(gold,[0,.145,Z],[0,.157,Z],.031,16,.032);
  rod(brass,[0,.186,Z],[0,.198,Z],.031,16,.028);
  rod(gold,[0,.198,Z],[0,.202,Z],.028,16,.026);
  rod(patina,[0,.171,Z+.025],[0,.171,Z+.034],.01,8);
  const contour=[[.029,-.11],[.033,-.099],[.032,-.088],[.031,-.079],[.029,-.067],[.028,-.055],
    [.028,-.041],[.029,-.027],[.03,-.015],[.03,0],[.03,.015],[.029,.027],[.028,.041],
    [.028,.055],[.029,.067],[.031,.079],[.032,.088],[.033,.099],[.029,.11]];
  const spindle=new THREE.LatheGeometry(contour.map(p=>new THREE.Vector2(...p)),44);
  const paint=[],uv=spindle.attributes.uv;
  for(let j=0;j<uv.count;j++) {
    const a=uv.getX(j)*tau,h=uv.getY(j);
    const grain=Math.sin(13*a+.7*Math.sin(h*5+a*2))*.17+.14*Math.cos(21*a+.9*h)+.18*Math.sin(4*a+h*2);
    const tint=new THREE.Color(0x884228).lerp(new THREE.Color(0xe3a35f),.44+grain+.19*Math.sin(pi*h));
    paint.push(tint.r,tint.g,tint.b);
  }
  spindle.setAttribute('color',new THREE.Float32BufferAttribute(paint,3));
  add(spindle,ash,[0,bottom,Z],[0,0,-pi/2]);
  const grip=finish('D bail with ash grip',[0,.2545,Z]);
  grip.position.sub(hanging.position);
  hanging.add(grip);
  return root;
}

// Pull the handhold out from the canal wall around the actual bearing pin.
export function setState(root,active) {
  const hanging=root.getObjectByName('Chain at shackle pin');
  hanging.rotation.x=active?-.92:0;
  root.updateMatrixWorld(true);
}
