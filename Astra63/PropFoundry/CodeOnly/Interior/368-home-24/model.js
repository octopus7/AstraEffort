import * as THREE from 'three';

export const view=[.245,.46,1];

export function createProp(){
  // Millimetres. The kettle and the cup stand independently on the same surface.
  const set=new THREE.Group();
  set.name='Daisy enamel kettle and china cup';
  set.scale.setScalar(.001);
  const kettle=new THREE.Group(),cup=new THREE.Group(),spout=new THREE.Group();
  kettle.position.set(-26,0,-26);cup.position.set(129,0,66);set.add(kettle,cup);
  spout.rotation.y=.21;kettle.add(spout);
  const pi=Math.PI;
  const surface=(name,color,roughness=.29,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const red=surface('Oxblood vitreous enamel',0xb63120,.24,.12);
  const chip=surface('Dark rolled steel',0x28363c,.34,.64);
  const iron=surface('Blued iron handle fittings',0x334449,.3,.52);
  const brass=surface('Hand buffed brass',0xda9135,.3,.76);
  const tarnish=surface('Oxidised edge of brass',0x9a572e,.48,.62);
  const cream=surface('Warm white china',0xffedcd,.26);
  const shade=surface('Tarnished tin lining',0x584338,.59,.27);
  const black=surface('Soot',0x271c19,.81);
  const wood=surface('Waxed dark walnut',0x612819,.39);
  const amber=surface('Black tea',0x783511,.155,.05);
  function add(parent,geo,m,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(geo,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function profile(parent,m,p,n=48,x=0,y=0,z=0){
    const g=new THREE.LatheGeometry(p.map(([r,h])=>new THREE.Vector2(r,h)),n);
    return add(parent,g,m,x,y,z);
  }
  function wire(parent,m,x,y,z,r,t,n=48){
    const mesh=add(parent,new THREE.TorusGeometry(r,t,7,n),m,x,y,z);
    mesh.rotation.x=pi/2;return mesh;
  }
  // Single fired-on transfer, repeated around the vessel. Alternate red and cream grounds.
  function transfer(china){
    if(typeof document==='undefined')return china?cream:red;
    const mat=(china?cream:red).clone();
    mat.name=china?'Daisy transfer on china':'Daisy transfer on iron';
    mat.color.set(0xffffff);
    const c=document.createElement('canvas');
    c.width=2048;c.height=384;
    const a=c.getContext('2d');
    const ground=china?'#ffedcd':'#b63120',petal=china?'#b42f24':'#fff3ce';
    a.fillStyle=ground;a.fillRect(0,0,c.width,c.height);
    let seed=82441;
    const next=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    function oval(x,y,rx,ry,angle,fill){
      a.fillStyle=fill;a.beginPath();a.ellipse(x,y,rx,ry,angle,0,2*pi);a.fill();
    }
    function leaf(x,y,angle,size,paint){
      a.save();a.translate(x,y);a.rotate(angle);a.scale(size,size);
      a.fillStyle=paint;a.beginPath();
      a.moveTo(0,0);a.bezierCurveTo(8,-13,24,-18,55,-6);
      a.bezierCurveTo(38,6,19,16,0,0);a.fill();
      a.restore();
    }
    for(let i=0;i<5;i++){
      a.save();a.translate(512*i,196);
      for(const s of [-1,1]){
        a.save();a.scale(s,1);
        a.strokeStyle=china?'#42645b':'#ebbc64';a.lineWidth=4;
        a.beginPath();a.moveTo(32,31);a.bezierCurveTo(97,70,117,-25,183,-18);a.stroke();
        leaf(63,36,-.99,1.17,china?'#297364':'#d3bc76');
        leaf(77,30,.43,1,china?'#489088':'#ffdf96');
        leaf(114,11,-1.27,.89,china?'#297364':'#ffdf96');
        leaf(132,2,.42,.75,china?'#489088':'#d3bc76');
        for(let j=0;j<3;j++)oval(177+12*j,-21-16*Math.sin(pi*j/2),7,8,0,petal);
        oval(225,-4,4,5,0,'#ce922f');
        a.restore();
      }
      a.scale(1,1.15);
      for(let k=0;k<9;k++){
        const alpha=2*pi*k/9;
        oval(34*Math.sin(alpha),34*Math.cos(alpha),10.5,24,-alpha,petal);
      }
      oval(0,0,16,16,0,'#e4991e');oval(-5,-6,6,5,0,'#ffc451');
      a.restore();
    }
    for(let i=0;i<6600;i++){
      const x=next()*2048,y=next()*384,edge=y<22||y>357;
      a.fillStyle=next()<.52?'rgba(255,240,196,.13)':'rgba(52,22,12,.085)';
      a.fillRect(x,y,edge?next()*7:1.7,next()*3);
    }
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    mat.map=tex;return mat;
  }
  function patterned(parent,points,china){
    const mesh=profile(parent,transfer(china),points,64);
    const {position,uv}=mesh.geometry.attributes;
    const start=points[0][1],h=points.at(-1)[1]-start;
    for(let i=0;i<uv.count;i++)uv.setY(i,(position.getY(i)-start)/h);
    mesh.rotation.y=-pi+.19;
  }
  // The steel shell has a rolled bottom seam and a raised shoulder at the lid.
  const turn=(m,p,n)=>profile(kettle,m,p,n);
  turn(chip,[[.01,3],[74,3],[77,0],[87,0],[91,2],[92,6],[92,8]],56);
  turn(red,[[90,5],[94,8],[97,12],[99,17]],64);
  patterned(kettle,[[99,17],[101,25],[102.5,39],[103,60],[102,73],[99.5,86],[96,95],[90,104],[82,111],[72,116]],false);
  wire(kettle,brass,0,22,0,100.8,1.5,64);
  wire(kettle,cream,0,27,0,101.5,.78,64);
  wire(kettle,cream,0,93,0,97.2,1.06,64);
  wire(kettle,brass,0,97,0,95.4,1.7,64);
  turn(red,[[72,116],[66,119],[64,122],[64,128],[60,130],[56,125]],64);
  wire(kettle,chip,0,127,0,64,2.6,56);
  turn(chip,[[57,127],[64,128],[66,131],[65,133],[61,134]]);
  turn(red,[[61,133],[59,137],[50,143],[41,146],[31,148],[12,150],[.01,150]]);
  wire(kettle,brass,0,134,0,61.6,1.9,56);
  turn(brass,[[13,147],[18,150],[16,152],[10,154],[9,156]],32);
  turn(wood,[[9,154],[10,157],[17,162],[18,165],[16,170],[12,173],[.01,174]],32);
  turn(brass,[[5,173],[4,175],[.01,176]],18);
  const vent=new THREE.Group();kettle.add(vent);
  vent.position.set(29,146,19);vent.rotation.z=-.29;
  profile(vent,tarnish,[[4,-1],[4,2],[2.2,2],[2,0]],16);
  profile(vent,black,[[2.3,1.5],[.01,1.5]],16);
  // Rings normal to the gooseneck centreline. The inside rolls over the lip into an open bore.
  function neck(m,stations){
    const vertices=[],index=[],n=32;
    for(let j=0;j<stations.length;j++){
      const [x,y,degrees,r]=stations[j],a=degrees*pi/180;
      for(let i=0;i<n;i++){
        const u=2*pi*i/n,h=r*Math.cos(u);
        vertices.push(x+h*Math.sin(a),y+h*Math.cos(a),r*Math.sin(u));
        const p=n*j+i,q=n*j+(i+1)%n;
        if(j>0)index.push(p-n,p,q-n,q-n,p,q);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(index);
    g.computeVertexNormals();
    add(spout,g,m);
  }
  neck(red,[[-85,58,8,30],[-99,62,12,28],[-111,66,24,25],[-122,73,39,22],
    [-132,83,52,19],[-139,95,64,16],[-144,108,68,14],[-149,121,63,12.3],
    [-155,130,50,11.6],[-162,136,39,11.8],[-172,142,32,13],[-179,147,46,14]]);
  neck(chip,[[-177,145,42,13.3],[-179,147,46,15],[-181,149,48,15],[-182,150,48,13.4],[-182,150,48,11.4]]);
  neck(shade,[[-182,150,48,11.4],[-178,146,44,11],[-170,141,31,10.6],[-160,135,38,9.5],[-153,128,50,9]]);
  neck(black,[[-153,128,50,9],[-150,122,56,.01]]);
  neck(tarnish,[[-96,61,11,28.6],[-98,61.7,11,29.3],[-101,62.4,13,28.9],[-102,63,14,27]]);
  // Strap bail, pivot eyes, and the two ferrules around the walnut grip.
  function cross(parent,m,x,y,z,points,n=22){
    const part=profile(parent,m,points,n,x,y,z);
    part.rotation.z=-pi/2;return part;
  }
  for(const sign of [-1,1]){
    const hinge=new THREE.Group();kettle.add(hinge);
    hinge.rotation.y=sign<0?pi:0;
    const lug=new THREE.Shape();
    lug.moveTo(82,92);lug.lineTo(97,92);lug.lineTo(103,105);lug.lineTo(103,122);
    lug.lineTo(96,122);lug.lineTo(94,112);lug.lineTo(83,107);
    add(hinge,new THREE.ExtrudeGeometry(lug,{depth:17,bevelSize:1.2,bevelThickness:1,bevelSegments:2}),iron,0,0,-8.5);
    cross(hinge,brass,0,119,0,[[.01,95],[12,95],[12,104],[10,107],[.01,107]]);
    const strap=new THREE.Shape();
    strap.moveTo(95,119);strap.bezierCurveTo(96,145,97,167,84,189);
    strap.bezierCurveTo(75,205,61,218,37,218);strap.lineTo(37,224);
    strap.bezierCurveTo(63,224,80,211,90,192);strap.bezierCurveTo(103,169,102,145,101,119);
    add(hinge,new THREE.ExtrudeGeometry(strap,{depth:11,bevelSize:1.1,bevelThickness:1.1,bevelSegments:2,curveSegments:12}),iron,0,0,-5.5);
    cross(hinge,chip,0,119,0,[[7,106],[8,107],[7,110],[.01,111]],16);
    cross(hinge,brass,0,221,0,[[8,34],[11,36],[11,44],[10,46],[.01,46]],26);
  }
  cross(kettle,wood,0,221,0,[[10,-39],[13,-37],[13,-33],[11.6,-29],[11.4,-22],[13.2,0],
    [11.4,22],[11.6,29],[13,33],[13,37],[10,39]],32);
  for(const s of [-1,1]){
    cross(kettle,black,0,221,0,[[11.9,26*s],[12.2,27*s],[12,28*s]].sort((a,b)=>a[1]-b[1]),30);
  }
  // Matched porcelain saucer, footed cup, tea surface and two-point handle.
  const dish=(m,p,n=48)=>profile(cup,m,p,n);
  dish(cream,[[.01,2.8],[35,2.8],[37,0],[40,0],[42,3.7],[52,6],[65,10],[75,14],[76,16],[75,18],
    [70,18],[56,13],[44,9.8],[36,8.8],[.01,8.8]]);
  wire(cup,red,0,17,0,74.9,1.56);
  wire(cup,brass,0,16.7,0,65,.68);
  dish(red,[[.01,8.8],[27,8.8],[29,10],[29,13],[27,15]]);
  patterned(cup,[[27,15],[28,18],[34,21],[40,28],[45,38],[48,50],[49.7,64],[51,70]],true);
  dish(red,[[51,70],[51.6,74],[49.7,75.5],[48,74]]);
  dish(cream,[[48,74],[46.9,62],[45,50],[41,39],[34,28],[23,21],[.01,20]]);
  wire(cup,brass,0,74.8,0,50.5,.77);
  dish(amber,[[47.4,64.5],[46.5,63.4],[44,63],[.01,63]]);
  const curve=new THREE.CatmullRomCurve3([[47,62,0],[61,67,0],[72,65,0],[75,54,0],[70,43,0],[56,36,0],[42,30,0]].map(v=>new THREE.Vector3(...v)));
  add(cup,new THREE.TubeGeometry(curve,22,4.6,10),cream);
  for(const [x,y] of [[48,62],[41,32]]){
    const joint=add(cup,new THREE.SphereGeometry(1,14,8),cream,x,y,0);joint.scale.set(6.3,7.1,6);
  }
  return set;
}
