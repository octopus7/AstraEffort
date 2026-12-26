import * as THREE from 'three';

export const view = [.85,.247,1];

export function createProp() {
  const prop=new THREE.Group();
  prop.name='Hammered copper reflector wall sconce';
  prop.scale.setScalar(.001);
  const tau=2*Math.PI, vec=(...p)=>new THREE.Vector3(...p);
  const front=vec(0,0,1), up=vec(0,1,0);
  const metal=(name,color,metalness,roughness,extra={}) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const iron=metal('Oil-blued cast iron',0x304453,.64,.38);
  const oxide=metal('Lapped iron edges',0x4d6672,.61,.33);
  const black=metal('Shadow inside screw slot',0x262228,.35,.7);
  const copper=metal('Aged red copper',0xbe6641,.72,.36);
  const reflector=metal('Hand-planished copper reflector',0xf29d65,.76,.32,{vertexColors:true});
  const bright=metal('Burnished brass trim',0xf4bd6a,.8,.27);
  const ochre=metal('Brass with walnut patina',0xb37a41,.73,.38);
  const ivory=metal('Warm beeswax',0xffdfa4,.015,.62,{vertexColors:true});
  const run=metal('Fresh beeswax drippings',0xffedbc,.025,.36);
  const wick=metal('Twisted burnt linen',0x362329,0,.88);
  const flame=metal('Golden candle flame',0xffffff,.02,1,{vertexColors:true,emissive:0xff620d});

  function add(geo,mat,pos=[0,0,0],axis=up) {
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.fromArray(pos);
    mesh.quaternion.setFromUnitVectors(up,axis);
    prop.add(mesh);
    return mesh;
  }
  function spin(mat,profile,pos,axis=up,n=32) {
    return add(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),mat,pos,axis);
  }
  function cord(mat,points,r,steps=18,sides=7,closed=false) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>vec(...p)),closed);
    return add(new THREE.TubeGeometry(path,steps,r,sides,closed),mat);
  }
  function bead(mat,pos,rx,ry=rx,rz=rx) {
    const b=add(new THREE.SphereGeometry(1,12,8),mat,pos);
    b.scale.set(rx,ry,rz);
    return b;
  }
  function surface(mat,n,rows,point) {
    const p=[],c=[],idx=[];
    for(let i=0;i<n;i++) {
      for(let j=0;j<rows;j++) {
        const [x,y,z,color]=point(tau*i/n,j,i);
        p.push(x,y,z);
        if(color) c.push(...color.toArray());
        if(j===0) continue;
        const a=i*rows+j,b=((i+1)%n)*rows+j;
        idx.push(a-1,b-1,a,a,b-1,b);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    if(c.length) g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return add(g,mat);
  }

  // A single casting with stepped shoulders, two mounting ears and a
  // downward palmette. The mirror and arm bolt on separately from the face.
  const side=[[0,410],[13,408],[23,397],[25,382],[43,378],[47,367],[65,356],
    [81,337],[93,314],[101,283],[105,258],[116,252],[119,241],[116,230],[105,223],
    [101,194],[93,164],[80,141],[64,121],[50,111],[49,96],[38,90],[38,68],[31,53],
    [20,45],[19,35],[23,29],[20,18],[9,13],[0,3*Math.SQRT2]];
  const outline=[...side,...side.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
  const plate=new THREE.ExtrudeGeometry(shape,{depth:10,bevelEnabled:true,bevelSize:3,
    bevelThickness:3,bevelSegments:3,steps:1});
  plate.computeBoundingBox();
  plate.translate(0,-plate.boundingBox.min.y,0);
  add(plate,iron,[0,0,-131]);
  // The two recessed rear keyways engage the heads of the wall screws.
  for(const y of [338,145]) {
    const keyhole=new THREE.Shape();
    keyhole.moveTo(-4,16);
    keyhole.bezierCurveTo(-4,22,4,22,4,16);
    keyhole.lineTo(4,7);
    keyhole.bezierCurveTo(17,0,7,-16,-4,-11);
    keyhole.bezierCurveTo(-12,-7,-14,3,-4,7);
    keyhole.closePath();
    add(new THREE.ShapeGeometry(keyhole,6),black,[0,y,-134.25]).rotation.y=Math.PI;
  }
  const border=outline.map(([x,y])=>[x*.959,205+(y-205)*.977,-117.7]);
  cord(oxide,border,2.8,106,6,true);
  // An oval rolled edge and a slightly concave, hammered disc. The small
  // unequal impacts are modelled in the metal, including their dark recesses.
  const centre=[0,241,-117];
  function ellipse(mat,profile) {
    const obj=spin(mat,profile,centre,front,52);
    obj.scale.z=1.395;
  }
  ellipse(ochre,[[0,-2],[85,-2],[91,2],[94,6],[93,10],[91,13],[88,12],[86,10],[81,1],[0,0]]);
  ellipse(bright,[[86,10],[89,11],[90,13],[88,15],[86,15],[84,13],[85,11]]);
  ellipse(copper,[[83,7],[85,10],[85,14],[83,16],[80,16],[78,14],[78,9]]);
  surface(reflector,64,16,(a,j,i)=>{
    const r=80*(15-j)/15;
    const mark=Math.sin(117.81*i+56.48*j+2.29*i*j)*Math.sin(13.1*i+7.63*j);
    const d=1.7+12*(r/80)**2+1.15*mark*Math.min(r/22,1);
    const c=new THREE.Color(0xfff2dc).multiplyScalar(1.05-.28*(r/80)**5+.13*mark*Math.min(r/8,1));
    return [r*Math.sin(a),241-r*1.395*Math.cos(a),-117+d,c];
  });
  function screw(x,y,z,r,angle) {
    spin(ochre,[[0,-2],[r+2,-2],[r+2,1],[r,3],[0,3]],[x,y,z],front,16);
    spin(bright,[[0,1],[r,1],[r,3],[r-1.5,4.4],[0,4.4]],[x,y,z],front,16);
    add(new THREE.BoxGeometry(1.55*r,1.65,.65),black,[x,y,z+4.4]).rotation.z=angle;
  }
  screw(0,391,-118,9,.72);
  screw(0,30,-118,8,-.43);
  for(const s of [-1,1]) {
    screw(s*106,241,-118,7,s*1.2);
    // Riveted copper leaf ornaments, with a chased ridge along each midrib.
    for(const end of [-1,1]) {
      const x=43*s,y=end<0?119:362;
      const petal=bead(copper,[x,y,-115],6,18,4);
      petal.rotation.z=s*end*1.05;
      const bridge=bead(bright,[x,y,-111.7],1.35,14,1.5);
      bridge.rotation.z=petal.rotation.z;
    }
  }
  // A rolled iron strap curves outward from the bolted boss and back
  // under the candle. The side fillets have a chased brass bead.
  spin(ochre,[[0,-5],[31,-5],[32,0],[30,6],[26,9],[19,12],[0,12]],[0,81,-117],front);
  spin(iron,[[0,5],[23,5],[24,11],[19,15],[16,20],[16,25],[0,25]],[0,81,-117],front);
  spin(bright,[[14,16],[19,17],[19,20],[16,21]],[0,81,-117],front);
  screw(-23,81,-111,4,-.47);
  screw(23,81,-111,4,.74);
  const lower=[[0,81,-103],[0,80,-76],[0,62,-51],[0,45,-21],[0,39,9],[0,48,39],
    [0,69,59],[0,92,67],[0,121,67]];
  const support=cord(iron,lower,10.5,32,10);
  support.scale.x=.84;
  for(const s of [-1,1]) {
    cord(ochre,lower.map(([x,y,z])=>[s*8.7,y,z]),2.5,30,6);
  }
  cord(iron,[[0,45,-21],[0,61,-3],[0,95,1],[0,115,-12],[0,116,-32],
    [0,104,-42],[0,90,-36],[0,90,-27]],6.5,25,8);
  cord(oxide,[[0,88,1],[0,103,23],[0,104,42],[0,95,51],[0,78,62]],5.5,16,8);
  bead(copper,[0,90,-27],10,9,9);
  for(const s of [-1,1]) bead(bright,[s*8,90,-27],3,5,5);

  // Wide bobeche turns up at the lip. A low saucer of spilled wax sits
  // inside its rim below a second, dark blue socket.
  const cup=[0,0,67];
  spin(ochre,[[0,98],[13,98],[16,101],[16,105],[13,108],[16,114],[28,119],[0,121]],cup);
  spin(bright,[[13,106],[17,107],[18,110],[17,112],[13,113]],cup);
  spin(iron,[[0,114],[20,114],[27,117],[40,119],[52,124],[60,129],[65,136],[66,140],
    [61,141],[58,135],[45,129],[27,125],[0,125]],cup,up,48);
  spin(copper,[[54,126],[61,130],[67,136],[68,140],[66,142],[62,142],
    [59,137],[53,133],[43,129],[18,126],[0,126]],cup,up,48);
  spin(bright,[[65,137],[69,138],[70,140],[69,142],[65,143],[62,141]],cup,up,48);
  spin(ochre,[[0,125],[30,125],[35,129],[35,134],[32,137],[29,140],[24,149],[24,154],[0,155]],cup);
  spin(iron,[[22,141],[29,141],[30,145],[26,149],[26,171],[30,176],[30,181],[20,181],[20,174],[0,174]],cup);
  spin(bright,[[27,141],[31,142],[31,145],[29,147],[26,147]],cup);
  spin(copper,[[25,171],[29,172],[32,175],[32,180],[30,183],[23,184],[20,181]],cup);
  spin(bright,[[31,177],[33,178],[33,181],[31,182]],cup);
  for(let i=0;i<10;i++) {
    const a=tau*i/10;
    const leaf=bead(ochre,[26*Math.sin(a),159,67+26*Math.cos(a)],2.9,9,2);
    leaf.rotation.y=a;
  }
  surface(run,40,5,(a,j)=>{
    const r=45+5*Math.sin(3*a)+3*Math.sin(7*a);
    const [R,h]=[[r,128],[r+2,129],[r,131],[r-4,131.5],[27,130]][j];
    return [R*Math.sin(a),h,67+R*Math.cos(a)];
  });

  // Model the melted crown down into the pool. Each drip is a small
  // gravity-shaped relief on its own meridian, with a rounded lower end.
  const crown=a=>346+2.7*Math.sin(3*a)+2.1*Math.cos(5*a)-5*Math.cos(a-.36);
  surface(ivory,56,11,(a,j)=>{
    const h=crown(a), o=.38*Math.sin(a*6)+.31*Math.sin(a*9);
    const [r,y,tint]=[[21,174,0xbf8341],[21.5,185,0xe0aa62],[21.4,192,0xf7dfb3],
      [21.1,251,0xffefdf],[21+o,321,0xfff4da],[22+o,h-5,0xfffce6],[22.6+o,h-1,0xfffce6],
      [21+o,h,0xffffff],[17,h-2,0xffd590],[12,335,0xf9ba5d],[0,335,0xf7ae46]][j];
    return [r*Math.sin(a),y,67+r*Math.cos(a),new THREE.Color(tint)];
  });
  for(const [a,dy,w] of [[.19,27,3.5],[.62,49,4.6],[1.36,18,4.7],
    [1.68,67,3.7],[2.15,12,3.5],[3.36,35,4.4],[4.86,18,4.4],[5.78,39,3.2]]) {
    const top=crown(a)-2;
    surface(run,12,8,(t,j)=>{
      const [r,y]=[[0,-dy-w],[w*.79,-dy-w*.63],[w,-dy],[w*.77,5-dy],[w*.68,-dy*.49],
        [w*1.05,-dy*.18],[w*1.17,-3],[w*.5,-1]][j];
      const m=a+Math.sin(y*.15)*.049;
      return [20.9*Math.sin(m)+r*Math.sin(t),top+y,67+20.9*Math.cos(m)+r*.94*Math.cos(t)];
    });
  }
  const bigDrop=.99;
  const trail=[[22,188],[25,184],[32,181],[32,175],[26,163],[25,149],[31,137],[39,131]];
  cord(run,trail.map(([r,y])=>[r*Math.sin(bigDrop),y,67+r*Math.cos(bigDrop)]),3,22,8);
  bead(run,[20,185,81],6,5,5);
  const dripAngle=1.88;
  const fall=(r,y)=>[r*Math.sin(dripAngle),y,67+r*Math.cos(dripAngle)];
  cord(run,[[36,130],[50,131],[59,137],[65,143],[70,140],[68,128]].map(p=>fall(...p)),3.15,18,8);
  bead(run,fall(68,128),4,5,4);
  cord(wick,[[0,333,67],[0,342,67],[-2,350,67],[-6,352,66]],2.1,9,8);
  surface(flame,22,10,(a,j)=>{
    const [r,y,x,tint]=[[0,345,-1,0x5d61d7],[7,347,-1,0x8460be],[10,351,-1,0xff851c],
      [11,357,-1,0xffce31],[10,364,0,0xfff999],[8,372,2,0xffef7a],[6,379,4,0xffbe1b],
      [3.5,387,5,0xff9916],[1.75,394,4,0xff770d],[0,400,2,0xff5f09]][j];
    return [r*Math.sin(a)+x,y,67+r*Math.cos(a),new THREE.Color(tint)];
  });
  return prop;
}
