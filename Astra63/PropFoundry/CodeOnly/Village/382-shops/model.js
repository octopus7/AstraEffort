import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// 생선가게 간판. Double-sided fishmonger's projecting sign. Place the back of
// the mounting iron on a wall at X = -0.92 m, with the bottom fin at y = 0.
export const view=[.46,.24,1];

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const {sin,cos,PI}=Math;

export function createProp(){
  const root=new THREE.Group();
  root.name='생선가게 간판';
  const done=[];
  function medium(name,roughness,metalness=0){
    const g=new THREE.BufferGeometry();
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true}));
    mesh.name=name;
    root.add(mesh);
    const p=[],n=[],c=[],u=[],indices=[];
    done.push(()=>{
      for(const [key,buf,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(buf,size));
      g.setIndex(indices);
    });
    return (geom,color)=>{
      const start=p.length/3,a=geom.attributes;
      for(let i=0;i<a.position.count;i++){
        const v=V().fromBufferAttribute(a.position,i),normal=V().fromBufferAttribute(a.normal,i);
        const shade=typeof color==='function'?color(v,normal):C(color);
        p.push(v.x,v.y,v.z);n.push(normal.x,normal.y,normal.z);c.push(shade.r,shade.g,shade.b);
        u.push(a.uv.getX(i),a.uv.getY(i));
      }
      if(geom.index)for(const j of geom.index.array)indices.push(start+j);
      else for(let j=0;j<a.position.count;j++)indices.push(start+j);
      geom.dispose();
    };
  }
  const timber=medium('Carved chestnut',.72);
  const sea=medium('Carved blue-green paint and vermilion',.53);
  const cream=medium('Ivory signwriter enamel',.45);
  const iron=medium('Blackened wrought iron',.58,.46);
  const bronze=medium('Aged brass leaf and fittings',.39,.69);
  const Y=.299;
  const oak=(p,n)=>C(0x94512a).multiplyScalar(.81+.13*n.y+.11*sin(p.x*11+sin(57*p.y)+6*p.z)+.06*cos(104*p.y+10*p.x));
  const dark=(p,n)=>C(0x36373b).multiplyScalar(1+.14*cos(p.y*61+p.x*14)+n.y*.16);
  const alloy=(p,n)=>C(0xc08134).multiplyScalar(1+.11*sin(p.x*42+p.y*32)+n.y*.08);
  function cyl(add,a,b,r0,col,segments=12,r1=r0){
    const direction=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r1,r0,direction.length(),segments);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),direction.normalize()));
    add(g.translate(...a.clone().lerp(b,.5).toArray()),col);
  }
  function box(add,p,w,h,d,b,col){
    add(new RoundedBoxGeometry(w,h,d,1,b).translate(...p.toArray()),col);
  }
  function bead(add,p,w,h,d,col,n=12){
    add(new THREE.SphereGeometry(1,n,7).scale(w,h,d).translate(...p.toArray()),col);
  }
  function loop(add,p,major,minor,col,y=0,stretch=1,n=16){
    add(new THREE.TorusGeometry(major,minor,6,n).scale(1,stretch,1).rotateY(y).translate(...p.toArray()),col);
  }
  function wire(add,path,r,col,samples=9){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),samples,r,6),col);
  }

  // The iron strap rests flat against the masonry. Octagonal timber extends
  // through the socket. The turned finial is locked between two ferrules.
  box(iron,V(-.899,.789,0),.042,.458,.146,.012,dark);
  box(iron,V(-.874,.789,0),.016,.414,.106,.006,dark);
  for(const y of [.603,.985])for(const z of [-.039,.039]){
    cyl(bronze,V(-.873,y,z),V(-.857,y,z),.013,alloy,8,.010);
  }
  const dowel=new THREE.CylinderGeometry(.061,.061,1.686,14,44).rotateZ(-PI/2).translate(-.019,.906,0);
  const coords=dowel.attributes.position;
  for(let i=0;i<coords.count;i++){
    const x=coords.getX(i),y=coords.getY(i)-.906,z=coords.getZ(i);
    const k=1+.02*cos(x*12+y*28)+.014*sin(z*41+x*9);
    coords.setXYZ(i,x,.906+y*k,z*k);
  }
  timber(dowel,(p,n)=>{
    const band=sin(p.y*153+p.z*94+1.35*sin(7*p.x)+.36*cos(17*p.x));
    return oak(p,n).multiplyScalar(.9+.09*band+.09*sin(p.y*237+p.z*122+p.x*14));
  });
  // Tapered facets where a spoke shave followed the direction of the grain.
  for(const side of [-1,1])for(const [x,end,a] of [[-.355,-.193,.0],[-.183,.17,.25],[.06,.285,-.42],[.483,.678,.01],[.449,.562,.72]]){
    const cut=[];
    for(let i=0;i<=10;i++){
      const angle=a+.065*sin(i*.76),q=x+(end-x)*i/10;
      cut.push(V(q,.906+.059*sin(angle),side*.059*cos(angle)));
    }
    wire(timber,cut,.0024,a<.02?0x673119:0xad6734,10);
  }
  box(iron,V(-.837,.906,0),.078,.147,.155,.013,dark);
  for(const side of [-1,1]){
    const z=.046*side;
    const brace=[[-.875,.643],[-.803,.665],[-.71,.748],[-.645,.812],[-.563,.859]];
    wire(iron,brace.map(([x,y])=>V(x,y,z)),.014,dark,14);
    wire(iron,[[-.77,.695],[-.74,.765],[-.755,.804],[-.798,.806],[-.809,.778],[-.787,.762]].map(([x,y])=>V(x,y,z)),.009,dark,20);
    bead(bronze,V(-.835,.902,side*.079),.016,.016,.009,alloy);
  }
  for(const [x,w,rad,mat,col] of [
    [-.781,.031,.068,bronze,alloy],[-.57,.045,.07,iron,dark],
    [.741,.056,.068,iron,dark],[.793,.023,.071,bronze,alloy],[.834,.036,.043,bronze,alloy]
  ])cyl(mat,V(x-w/2,.906,0),V(x+w/2,.906,0),rad,col,12);
  bead(bronze,V(.867,.906,0),.053,.058,.058,alloy);
  bead(iron,V(.908,.906,0),.016,.026,.026,dark);
  const chains=[[-.425,.493],[.386,.422]];
  for(const [x,seat] of chains){
    cyl(iron,V(x-.032,.906,0),V(x+.032,.906,0),.071,dark,12);
    for(const k of [-1,1])cyl(bronze,V(x+k*.027-.005,.906,0),V(x+k*.027+.005,.906,0),.073,alloy);
    bead(bronze,V(x,.906,.068),.013,.013,.008,alloy);
    loop(bronze,V(x,.819,0),.027,.008,alloy);
    cyl(iron,V(x,seat-.04,0),V(x,seat+.012,0),.012,dark);
    cyl(bronze,V(x,seat-.008,0),V(x,seat+.006,0),.024,alloy);
    loop(bronze,V(x,seat+.033,0),.028,.008,alloy);
    const count=x<0?4:5, gap=(.819-seat-.033)/(count+1);
    for(let j=0;j<count;j++)loop(iron,V(x,.819-(j+1)*gap,0),.025,.0075,dark,j%2?-.53:1.06,1.57,14);
  }

  // Saw the fish and its fins from separate boards. Each closed shape is
  // bevelled through its full contour. Shallow relief repeats on both faces.
  function outline([start,...lines]){
    const s=new THREE.Shape();s.moveTo(...start);
    for(const cmd of lines){
      if(cmd.length===6)s.bezierCurveTo(...cmd);
      else if(cmd.length===4)s.quadraticCurveTo(...cmd);
      else s.lineTo(...cmd);
    }
    s.closePath();return s;
  }
  function carving(add,shape,z,thick,bevel,col,sx=1,sy=1,detail=5){
    const g=new THREE.ExtrudeGeometry(shape,{steps:1,depth:thick,bevelEnabled:true,bevelSegments:2,
      bevelThickness:bevel,bevelSize:bevel,curveSegments:detail});
    g.scale(sx,sy,1).translate(0,Y,z-.5*thick);
    add(g,col);
  }
  const body=outline([
    [-.679,.018],[-.660,.064,-.58,.116,-.518,.144],[-.364,.236,-.134,.258,.063,.211],
    [.261,.161,.38,.07,.518,.066],[.550,.035,.544,-.025,.506,-.068],
    [.361,-.085,.2,-.208,-.068,-.224],[-.299,-.244,-.502,-.182,-.627,-.092],
    [-.665,-.065,-.675,-.034],[-.626,-.026],[-.679,.018]
  ]);
  const tail=outline([
    [.448,.012],[.57,.167,.695,.213,.785,.209],[.77,.139,.689,.057,.633,-.011],
    [.664,-.08,.745,-.161,.768,-.206],[.636,-.195,.507,-.122,.448,.012]
  ]);
  const dorsal=outline([
    [-.303,.197],[-.206,.293,-.092,.337,.004,.335],[-.021,.285,.034,.267],
    [.13,.286],[.121,.241,.189,.226],[.226,.219,.276,.157],[.176,.124],[-.303,.197]
  ]);
  const ventral=outline([
    [-.157,-.174],[-.094,-.273,.008,-.312,.118,-.285],[.062,-.236,.081,-.18],[-.157,-.174]
  ]);
  const fin=(p,n)=>C(0xcb4930).lerp(C(0xf5a245),Math.min(1,Math.abs(p.y-Y)*2.02)).multiplyScalar(.93+.08*n.y+.05*cos(p.x*36+p.y*13));
  for(const s of [tail,dorsal,ventral]){
    carving(timber,s,0,.059,.009,oak);
    for(const side of [-1,1])carving(sea,s,side*.038,.005,.0036,fin,.991,.978);
  }
  carving(timber,body,0,.087,.012,oak);
  const turquoise=(p,n)=>{
    const t=Math.max(0,Math.min(1,.42+2.9*(p.y-Y)));
    return C(0x66bbac).lerp(C(0x115568),t).multiplyScalar(.92+.075*sin(41*p.y+7*p.x)+.065*n.y);
  };
  const belly=outline([
    [-.617,-.067],[-.477,-.118,-.278,-.151,-.092,-.143],[.098,-.132,.323,-.077,.454,-.052],
    [.287,-.092,.149,-.197,-.073,-.209],[-.325,-.223,-.494,-.162,-.617,-.067]
  ]);
  const wing=outline([
    [-.249,-.024],[-.172,.014,-.042,-.013,.007,-.067],[-.051,-.076,-.112,-.113,-.125,-.136],
    [-.194,-.122,-.226,-.099,-.249,-.024]
  ]);
  const ink=0x173841, ivory=0xf3d7a1, gold=0xf2ab40;
  for(const side of [-1,1]){
    const pos=(x,y,z)=>V(x,y+Y,side*z);
    const accent=(add,arr,z,w,col,k=8)=>wire(add,arr.map(([x,y])=>pos(x,y,z)),w,col,k);
    carving(cream,body,side*.054,.004,.003,ivory,.993,.985);
    carving(sea,body,side*.059,.004,.003,turquoise,.959,.917);
    carving(cream,belly,side*.064,.003,.002,0xecd39c);
    // Painted line at the gill and a raised cheek fin.
    accent(sea,[[-.353,.184],[-.302,.091],[-.29,-.007],[-.323,-.105],[-.381,-.151]],.065,.013,ink,12);
    accent(cream,[[-.365,.184],[-.313,.091],[-.302,-.007],[-.335,-.105],[-.393,-.147]],.069,.009,ivory,12);
    accent(sea,[[-.648,-.028],[-.602,-.037],[-.554,-.031],[-.52,-.017]],.065,.007,ink);
    bead(sea,pos(-.504,.058,.066),.071,.071,.012,ink,16);
    loop(bronze,pos(-.504,.058,.075),.052,.011,alloy,0,1,24);
    bead(cream,pos(-.504,.058,.076),.045,.045,.012,0xffedae,18);
    bead(sea,pos(-.514,.060,.084),.035,.035,.013,0x142734,18);
    bead(cream,pos(-.526,.075,.097),.010,.010,.003,0xfffadd,10);
    bead(cream,pos(-.598,.046,.065),.008,.006,.003,ivory,8);
    // Curved scale strokes in staggered rows; the lower rows fade to ivory.
    for(let j=0;j<3;j++){
      const y=.112-j*.081;
      const first=[-.208,-.244,.052][j],count=[4,7,3][j];
      for(let i=0;i<count;i++){
        const x=first+.089*i;
        accent(sea,[[x,y+.032],[x+.028,y+.022],[x+.037,y],[x+.028,y-.022],[x,y-.032]],.065,.0065,0x164856,6);
        accent(cream,[[x+.003,y+.028],[x+.025,y+.017],[x+.029,y],[x+.019,y-.019],[x,y-.027]],.068,.0053,[0x67b3b6,0x99d0bc,0xd1dfb3][j],6);
      }
    }
    carving(sea,wing,side*.074,.011,.007,fin);
    accent(cream,[[-.218,-.043],[-.15,-.045],[-.092,-.058]],.086,.0048,ivory);
    accent(cream,[[-.205,-.063],[-.17,-.079],[-.132,-.1]],.086,.004,ivory);
    // Feathers on the tail and fluted dorsal fin, hand-cut into the red.
    for(const [a,b,c] of [
      [[.516,.022],[.605,.113],[.731,.18]],[[.54,.004],[.59,.047],[.676,.099]],
      [[.531,-.016],[.604,-.088],[.72,-.174]],[[.559,-.003],[.59,-.034],[.638,-.076]],
      [[-.22,.233],[-.148,.281],[-.055,.312]],[[.002,.223],[.046,.247],[.093,.262]],
      [[-.069,-.235],[-.023,-.26],[.059,-.275]]
    ])accent(cream,[a,b,c],.044,.0057,gold,6);
    for(const [x,y] of [[.435,.005],[-.394,.093]])bead(bronze,pos(x,y,.065),.013,.013,.006,alloy,9);
  }
  for(const finish of done)finish();
  const bounds=new THREE.Box3().setFromObject(root,true);
  for(const o of root.children)o.geometry.translate(0,-bounds.min.y,0);
  return root;
}

