import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi=Math.PI, V=(...xyz)=>new THREE.Vector3(...xyz);
const mat=(name,color,metalness=.48,roughness=.51)=>
  new THREE.MeshStandardMaterial({name,color,metalness,roughness});
const soft=(w,h,d,b=.003)=>new RoundedBoxGeometry(w,h,d,1,b);

// Assemble a short set of material batches for each independent component.
function assembly(name){
  const group=new THREE.Group(),parts=new Map();
  group.name=name;
  function add(g,m,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=.003){
    add(soft(w,h,d,b),m,x,y,z);
  }
  function finish(){
    for(const [m,a] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(a),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }
  return {add,box,finish};
}

function extrude(shape,d,b=.002){
  const g=new THREE.ExtrudeGeometry(shape,{depth:d,curveSegments:5,bevelSize:b,bevelThickness:b,
    bevelEnabled:b>0,bevelSegments:1,steps:1}).translate(0,0,-.5*d);
  return g;
}


export const view=[-1,.24,.51];

// Wall face Z=0. Set the origin on the shopfront at the mounting centre,
// normally 3.4 m above the pavement. 1.29 m projection, hanging eyes 0.76 m apart.
export function createProp(){
  // The pattern is drawn in elevation and turned out towards the street last.
  const {add,box,finish}=assembly('Cast iron shop sign outrigger');
  const teal=mat('Bottle green enamel on cast iron','#255052',.42,.45);
  const light=mat('Worn green raised ribs','#417472',.44,.45);
  const dark=mat('Blackened iron recesses','#27393d',.65,.56);
  const brass=mat('Burnished brass highlights','#dda85e',.7,.36);
  const bronze=mat('Weathered bronze bosses','#ab743e',.64,.48);
  const chain=mat('Oiled wrought iron links','#526466',.72,.42);
  const plate=new THREE.Shape();
  plate.moveTo(0,.456);
  plate.bezierCurveTo(.019,.421,.063,.421,.054,.387);
  plate.lineTo(.08,.36); plate.lineTo(.08,.245);
  plate.bezierCurveTo(.062,.22,.047,.157,.048,.092);
  plate.lineTo(.048,-.013);
  plate.bezierCurveTo(.05,-.077,.087,-.086,.087,-.135);
  plate.lineTo(.087,-.224);plate.lineTo(.058,-.247);
  plate.bezierCurveTo(.052,-.307,.02,-.303,0,-.35);
  plate.bezierCurveTo(-.02,-.303,-.052,-.307,-.058,-.247);
  plate.lineTo(-.087,-.224);plate.lineTo(-.087,-.135);
  plate.bezierCurveTo(-.087,-.086,-.05,-.077,-.048,-.013);
  plate.lineTo(-.048,.092);
  plate.bezierCurveTo(-.047,.157,-.062,.22,-.08,.245);
  plate.lineTo(-.08,.36);plate.lineTo(-.054,.387);
  plate.bezierCurveTo(-.063,.421,-.019,.421,0,.456);
  plate.closePath();
  for(const [x,w,h,d,m] of [[.013,1,1,.019,dark],[.026,.936,.982,.01,light],[.035,.84,.952,.008,teal]]){
    add(extrude(plate,d,.0035).scale(w,h,1).rotateY(pi/2),m,x);
  }
  function axle(m,x,y,z,r,l,n=12){
    add(new THREE.CylinderGeometry(r,r,l,n).rotateZ(-pi/2),m,x,y,z);
  }
  for(const side of [-1,1])for(const y of [.355,.244,-.115,-.226]){
    const z=side*(y>0?.043:.051);
    axle(dark,.046,y,z,.021,.011);
    axle(bronze,.054,y,z,.017,.008,12);
    axle(brass,.062,y,z,.013,.013,6);
  }
  for(const y of [.395,-.275]){
    axle(dark,.044,y,0,.019,.007);
    axle(brass,.051,y,0,.013,.008,7);
  }
  box(light,.055,.044,0,.029,.336,.024,.006);
  box(dark,.062,.303,0,.048,.12,.079,.007);
  box(teal,.082,.302,0,.022,.096,.081,.005);
  box(bronze,.092,.302,0,.009,.086,.07,.003);

  // The long square bar is tenoned into a stepped shoe.
  const y=-.177;
  box(teal,.603,y,0,1.123,.058,.062,.006);
  box(light,.625,y+.031,0,1.055,.014,.072,.003);
  box(dark,.622,y-.031,0,1.063,.013,.069,.003);
  for(const s of [-1,1])box(light,.621,y,s*.032,1.036,.013,.006,.002);
  for(const [x,w,h,d,m] of [[.069,.058,.137,.11,dark],[.103,.043,.11,.106,teal],
    [.126,.014,.103,.106,bronze],[.144,.021,.087,.094,light],[1.097,.047,.085,.081,light],
    [1.126,.018,.098,.092,bronze],[1.147,.028,.079,.079,teal]])box(m,x,y,0,w,h,d,.004);
  const turn=(m,profile)=>{
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),14);
    add(g.rotateZ(-pi/2),m,1.151,y);
  };
  turn(dark,[[0,.036],[.02,.037],[.03,.032],[.046,.045],[.052,.045],[.064,.03],[.085,.022],[.086,0]]);
  turn(brass,[[.036,.039],[.04,.046],[.047,.046],[.049,.042]]);
  turn(bronze,[[.066,.025],[.079,.036],[.1,.032],[.135,.003],[.136,0]]);

  // Sweep a flat rib with four chamfered arrises along each foundry pattern.
  // The webs broaden where they enter the shoe and taper at their rolled ends.
  function web(points,w0,w1,d,m,offset=0,n=26){
    const spline=new THREE.CatmullRomCurve3(points.map(([x,y])=>V(x,y,0)));
    const pos=[],uv=[],ix=[];
    for(let i=0;i<=n;i++){
      const t=i/n,p=spline.getPoint(t),a=spline.getTangent(t);
      const u=(w0*(1-t)+w1*t)*.5,h=d/2,b=Math.min(u*.22,h*.29,.0042);
      const ring=[[u,h-b],[u-b,h],[-u+b,h],[-u,h-b],[-u,-h+b],[-u+b,-h],[u-b,-h],[u,-h+b]];
      for(let j=0;j<=8;j++){
        const [r,z]=ring[j%8];
        pos.push(p.x-r*a.y,p.y+r*a.x,z+offset);
        uv.push(j/8,t);
        const k=i*9+j;
        if(j<8&&i<n)ix.push(k,k+1,k+9,k+1,k+10,k+9);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ix);g.computeVertexNormals();
    add(g,m);
  }
  const spine=[[.082,.302],[.181,.307],[.289,.286],[.414,.236],[.536,.133],
    [.66,.009],[.777,-.067],[.942,-.124],[1.063,-.147]];
  web(spine,.061,.034,.052,teal,0,38);
  for(const s of [-1,1])web(spine,.018,.006,.007,light,s*.026,34);
  const curl=[[.065,-.122],[.125,-.059],[.154,.013],[.132,.116],[.137,.182],
    [.179,.247],[.268,.272],[.362,.231],[.411,.142],[.384,.061],[.312,.012],
    [.23,.031],[.206,.099],[.238,.158],[.306,.156],[.334,.112],[.302,.074],[.263,.1]];
  web(curl,.043,.024,.043,teal,0,60);
  const under=[[.167,-.149],[.207,-.092],[.303,-.046],[.404,-.066],[.462,-.125],[.528,-.141],
    [.602,-.121],[.618,-.07],[.592,-.024],[.531,-.029],[.511,-.061],[.534,-.089],[.556,-.075]];
  web(under,.034,.018,.037,light,0,40);
  const crest=[[.302,.278],[.39,.27],[.476,.286],[.51,.34],[.489,.396],[.434,.404],
    [.397,.365],[.421,.329],[.447,.34]];
  web(crest,.035,.02,.036,teal,0,32);
  const loop=[[.701,-.143],[.678,-.081],[.622,.001],[.547,.041],[.485,.035],[.45,.08],[.471,.124],[.508,.109]];
  web(loop,.03,.019,.036,teal,0,29);
  const toe=[[.874,-.102],[.956,-.083],[.997,-.038],[.982,.003],[.938,.006],[.928,-.024],[.949,-.037]];
  web(toe,.026,.016,.03,light,0,22);
  function boss(x,y,r,h){
    add(new THREE.CylinderGeometry(r,r,h,16).rotateX(pi/2),dark,x,y);
    for(const s of [-1,1]){
      add(new THREE.CylinderGeometry(.78*r,.93*r,.012,16).rotateX(s*pi/2),bronze,x,y,s*h/2);
      add(new THREE.CylinderGeometry(.44*r,.63*r,.013,10).rotateX(s*pi/2),brass,x,y,s*(h/2+.011));
    }
  }
  boss(.447,.34,.024,.041);
  boss(.556,-.075,.018,.042);
  boss(.508,.109,.016,.04);
  boss(.949,-.037,.013,.034);
  // Cast leaf tips with an embossed fold on both faces.
  function leaf(x,y,dx,dy,w,m,z=0){
    const l=Math.hypot(dx,dy);
    const shape=new THREE.Shape();
    shape.moveTo(0,0);shape.bezierCurveTo(-w,.29*l,-w,.68*l,0,l);
    shape.bezierCurveTo(w*.29,l*.67,w*1.19,l*.4,0,0);
    const angle=-Math.atan2(dx,dy);
    add(extrude(shape,.012,.0017).rotateZ(angle),m,x,y,z);
    for(const s of [-1,1]){
      const line=new THREE.LineCurve3(V(x+.066*dx,y+.066*dy,z+s*.008),V(x+.805*dx,y+.805*dy,z+s*.008));
      add(new THREE.TubeGeometry(line,1,.0026,5),bronze);
    }
  }
  leaf(.49,.174,.147,.117,.034,light);
  leaf(.546,.131,.154,.068,.03,teal);
  leaf(.705,-.022,.137,.055,.022,light);
  leaf(.198,.29,.095,.099,.027,teal);
  leaf(.108,-.079,-.033,.135,.023,light);
  leaf(.311,-.053,.032,-.084,.02,teal);
  leaf(.746,-.07,.068,-.079,.023,teal);
  add(new THREE.CylinderGeometry(.06,.06,.052,24).rotateX(pi/2),dark,.263,.101,0);
  for(const side of [-1,1]){
    add(new THREE.TorusGeometry(.057,.004,6,24),light,.263,.101,side*.027);
    for(let i=0;i<8;i++){
      const a=pi*i/4;
      leaf(.263+.014*Math.cos(a),.101+.014*Math.sin(a),.036*Math.cos(a),.036*Math.sin(a),.013,
        i%2?bronze:brass,side*.031);
    }
  }
  boss(.263,.101,.023,.078);
  for(const x of [.246,1.006]){
    box(dark,x,y,0,.062,.09,.083,.007);
    box(teal,x,y,0,.039,.097,.089,.005);
    boss(x,y,.017,.094);
    box(bronze,x,-.227,0,.052,.019,.054,.003);
    add(new THREE.TorusGeometry(.032,.009,7,20),chain,x,-.258,0);
    add(new THREE.TorusGeometry(.026,.006,7,18).scale(1,1.36,1).rotateY(pi*.47),bronze,x,-.307,.002);
    add(new THREE.TorusGeometry(.032,.0075,7,20).rotateY(-.084),chain,x,-.357,.002);
  }
  const bracket=finish();
  bracket.rotation.y=-pi/2;
  return bracket;
}
