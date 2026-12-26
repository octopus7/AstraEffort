import * as THREE from 'three';

export const view = [.54, .34, 1];

// Desk stand with a pivoting transmitter. Turning profiles are [height, radius] in mm.
export function createProp() {
  const root = new THREE.Group();
  root.name = 'Desk stand telephone';
  root.scale.setScalar(.001);
  const PI = Math.PI, V = THREE.Vector3;
  function finish(name, color, metalness, roughness) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const gold = finish('Honey brass, burnished edges',0xe7b85e,.82,.24);
  const brass = finish('Turned yellow brass',0xba8039,.78,.32);
  const bronze = finish('Oxidised brass recesses',0x714328,.68,.42);
  const japan = finish('Bottle black japanned steel',0x183034,.4,.235);
  const rubber = finish('Hard rubber earpiece',0x222429,.10,.245);
  const inside = finish('Dulled vulcanite bore',0x17191c,.05,.475);
  const black = finish('Perforations and chased cuts',0x0e1114,.09,.59);
  const felt = finish('Wool felt underside',0x37312d,0,.97);
  const braid = finish('Claret cotton cord',0x642e27,.05,.84);
  const silk = finish('Faded silk tracer',0xab6851,.02,.68);
  function place(parent,o,x=0,y=0,z=0) {
    parent.add(o);
    o.position.set(x,y,z);
    return o;
  }
  function turn(parent,m,p,s=36) {
    const pts=p.map(([h,r])=>new THREE.Vector2(r,h));
    return place(parent,new THREE.Mesh(new THREE.LatheGeometry(pts,s),m));
  }
  function strip(parent,m,y,r,w=1.4,s=32) {
    return turn(parent,m,[[y-w/2,r-1.2],[y-w*.37,r],[y+w*.37,r],[y+w/2,r-1.2]],s);
  }
  function tube(parent,m,pts,r,n=24,s=8) {
    const path = new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)));
    return place(parent,new THREE.Mesh(new THREE.TubeGeometry(path,n,r,s),m));
  }
  function screw(parent,x,y,z,axis,r) {
    const a=place(parent,new THREE.Group(),x,y,z);
    a.quaternion.setFromUnitVectors(new V(0,1,0),new V(...axis));
    turn(a,gold,[[-.65,0],[-.65,r],[.5,r],[1,.79*r],[1.2,0]],12);
    const slit=place(a,new THREE.Mesh(new THREE.BoxGeometry(1.5*r,.24,.44),bronze),0,1.08,0);
    slit.rotation.y=(x+z)*.29;
  }

  // Broad, felt-lined foot and a rolled skirt with a fine pair of gold lines.
  turn(root,felt,[[0,0],[0,78],[.9,81],[3.8,81],[4,0]],48);
  turn(root,japan,[[2,0],[2,79],[2.6,83],[4,85],[6.8,86],[9,85.5],[10,83],
    [10.3,80],[12,79],[15,79],[17,80],[19,80],[22,78],[25,74],
    [26,71],[26.5,69],[27,68],[30,66.5],[34,63],[38,57],[41.5,48],[43,39],[43.5,0]],48);
  strip(root,gold,12.8,79.6,1.8,48);
  strip(root,brass,26.6,70,1.35,48);
  turn(root,bronze,[[41.7,0],[41.7,43],[43,44],[45,43],[46,39],[46,0]]);
  turn(root,brass,[[44,0],[44,38],[45,40],[47,40],[49,38],[51,32],
    [54,30],[59,28],[62,25],[64,21],[66,20],[67,18],[67,0]]);
  strip(root,gold,48,40.1,1.8);
  for(let i=0;i<4;i++) {
    const t=PI*(.25+.5*i);
    screw(root,35*Math.cos(t),50,35*Math.sin(t),[0,1,0],2.1);
  }
  // The handle is one uninterrupted drawn tube with chased ferrules at each end.
  const handled=brass.clone();
  handled.name='Hand polished brass grip';
  handled.vertexColors=true;
  const stem=turn(root,handled,[[62,0],[62,18],[67,18.3],[69,19],[73,19],[75,17.4],
    [79,16.7],[88,16.7],[99,16.7],[124,16.7],[146,16.7],[169,16.7],[181,16.7],
    [184,18.5],[195,18.5],[202,16.9],[214,16.9],
    [218,18],[224,18.2],[226,15.5],[231,14],[239,14],[240,0]]);
  const pos=stem.geometry.getAttribute('position'), shades=[];
  for (let i=0;i<pos.count;i++) {
    const x=pos.getX(i), h=pos.getY(i), z=pos.getZ(i);
    const worn=Math.exp(-((h-127)**2)/1890)*(.97+.19*Math.sin(x*.19+z*.14));
    const v=.79+.59*worn+.038*Math.sin(x*9+z*5+h);
    shades.push(v,v+.04*worn,v+.025*worn);
  }
  stem.geometry.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
  for(const y of [80,83,175,178,207,210])strip(root,bronze,y,17,.95);
  for(const y of [69,73,185,195,220,224])strip(root,gold,y,y<100?19.7:19,2);
  turn(root,japan,[[185,17],[186,19.7],[194,19.7],[195,17]]);
  turn(root,bronze,[[225,14],[227,16],[229,15],[230,13]]);

  // Two cast fingers catch the shoulder of the loose receiver.
  tube(root,bronze,[[-13,190,0],[-35,190,0],[-61,194,0]],5.2,5,10);
  const hook=place(root,new THREE.Group(),-11);
  for (const sign of [-1,1]) {
    tube(hook,brass,[[-44,192,0],[-53,193,sign*7],[-61,192,sign*16.4],
      [-73,191,sign*18.6],[-83,192,sign*16.5],[-89,196,sign*12.2]],3.4,18,9);
    place(hook,new THREE.Mesh(new THREE.SphereGeometry(3.65,10,6),gold),-89,196,sign*12.2);
    screw(root,-27,190,sign*4.95,[0,0,sign],3.1);
  }
  const ear=place(hook,new THREE.Group(),-72,192,0);
  ear.rotation.z=-.045;
  turn(ear,rubber,[[-119,0],[-119,18],[-121,22],[-121.5,26],[-120,30],[-117,31.5],
    [-113,31.8],[-110,30],[-109,28],[-102,28],[-98,27],[-94,24],[-88,20],
    [-77,17.8],[-49,15.8],[-19,14.6],[-3,15],[1,16.8],[2,19],[6,21],[10,20],[16,15],[18,0]]);
  turn(ear,brass,[[-109,27],[-108,29.7],[-105,30],[-102,29],[-101,27]]);
  strip(ear,gold,-108,30.3,1.5);
  strip(ear,brass,-96,26.5,1.3);
  turn(ear,brass,[[1,16],[2,20.5],[4,21.8],[7,21.8],[9,19],[9,0]]);
  strip(ear,gold,5,22.25,1.6);
  turn(ear,japan,[[13,0],[13,17.5],[16,16],[19,12],[20,9],[21,0]]);
  turn(ear,brass,[[18,0],[18,10],[21,10],[23,8],[24,6],[28,6],[30,4],[30,0]],24);
  strip(ear,gold,26,6.8,1.7,22);
  for(let i=0;i<7;i++){
    const a=i*PI/3, r=i===6?0:7;
    turn(ear,black,[[-119.45,0],[-119.45,2],[-118,2]],9).position.set(r*Math.cos(a),0,r*Math.sin(a));
  }

  // Gimbal and spun brass transmitter cover.
  const pivot=place(root,new THREE.Group(),0,268,0);
  pivot.rotation.y=-.105;
  for(const sign of [-1,1]) {
    tube(pivot,brass,[[0,-37,0],[sign*16,-34,0],[sign*32,-23,0],
      [sign*37,-11,0],[sign*37,1,0]],4.4,13,9);
    const a=place(pivot,new THREE.Group(),sign*34,0,0);
    a.rotation.z=-sign*PI/2;
    turn(a,bronze,[[0,0],[0,9],[2,10],[6,10],[7,8],[8,0]],22);
    turn(a,brass,[[6,0],[6,8],[8,8],[9,6],[9.5,0]],20);
    screw(a,0,9.2,0,[0,1,0],4.7);
  }
  const head=place(pivot,new THREE.Group());
  head.rotation.x=PI/2-.235;
  turn(head,brass,[[-34,0],[-34,10],[-33,16],[-31,23],[-27,28],[-22,32],
    [-16,34.5],[-9,35.5],[3,35.5],[5,36.8],[7,38.5],[11,38.5],[13,37],[14,35],[14,0]],44);
  strip(head,bronze,3.9,36.9,1.6,44);
  strip(head,gold,10.5,39.2,2.4,44);
  turn(head,bronze,[[-38,0],[-38,7],[-37,10],[-34,12],[-33,0]],24);
  screw(head,0,-37.9,0,[0,-1,0],4);
  turn(head,japan,[[13.8,0],[13.8,34],[15.2,33.5],[16.8,31.4],[17,0]],40);
  for(let i=0;i<5;i++){
    const a=i*PI*.4;
    screw(head,27*Math.cos(a),16.8,27*Math.sin(a),[0,1,0],2.1);
  }
  turn(head,gold,[[16,0],[16,21],[17,22],[19,21.8],[20.6,19],[21,0]]);
  turn(head,rubber,[[19,0],[19,18],[21,19.5],[25,19.5],[26,17.5],[30,16.6],
    [36,16.6],[42,18],[48,21],[54,26],[61,34],[64,37],[66.5,38],[69,37.5],
    [70.4,36],[70.6,34],[69,32],[65,29],[59,23.5],[53,19],[48,16.3],[40,13.5],[35,12.5],[33,12.5]],44);
  strip(head,brass,25,19.8,1.4);
  turn(head,inside,[[32.9,12.65],[33,0]],32);
  for(let i=0;i<7;i++){
    const a=i*PI/3,r=i===6?0:6.3;
    turn(head,black,[[32,1.8],[33.5,1.8],[33.5,0]],9).position.set(r*Math.sin(a),0,r*Math.cos(a));
  }

  // The textile cord has a woven-in contrast thread following the full slack loop.
  const grommet=place(root,new THREE.Group(),-48,26,-51);
  grommet.quaternion.setFromUnitVectors(new V(0,1,0),new V(-.65,.45,-.62).normalize());
  turn(grommet,bronze,[[-6,0],[-6,8],[3,8],[5,7],[6,5],[10,5],[10,0]],20);
  strip(grommet,gold,4,7.8,1.6,20);
  const cable=tube(root,braid,[[-84.2,220,0],[-86,233,0],[-98,243,-1],
    [-113,241,-2],[-129,228,-3],[-139,198,-4],[-144,144,-5],[-145,87,-9],
    [-141,50,-18],[-125,23,-39],[-95,18,-58],[-66,31,-63],[-52,29,-55]],3.45,80,9);
  const geo=cable.geometry, path=geo.parameters.path, points=[];
  for(let i=0;i<=244;i++) {
    const t=i/244, a=t*42*PI, j=Math.round(t*80);
    points.push(path.getPointAt(t).addScaledVector(geo.normals[j],3.21*Math.cos(a))
      .addScaledVector(geo.binormals[j],3.21*Math.sin(a)));
  }
  place(root,new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),244,.43,4),silk));
  return root;
}
