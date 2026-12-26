import * as THREE from 'three';
export const view=[.62,.24,1];

// An early, open guard, four-wing desk fan. Dimensions below in millimetres.
export function createProp() {
  const group=new THREE.Group();
  group.scale.setScalar(.001);
  const pi=Math.PI, turn=2*pi;
  const v=(...p)=>new THREE.Vector3(...p);
  function surface(name,color,metalness,roughness,options={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...options});
  }
  const enamel=surface('Petroleum blue stove enamel',0x154950,.47,.26);
  const deep=surface('Deep green cast iron',0x0e3036,.44,.33);
  const black=surface('Ebonite insulation',0x2d2020,.08,.47);
  const shadow=surface('Blackened iron recesses',0x1c2124,.39,.52);
  const brass=surface('Antique spun brass',0xb27c3e,.78,.315);
  const trim=surface('Polished yellow brass',0xefbe68,.77,.245);
  const wing=surface('Satin rolled brass',0xffffff,.65,.405,{vertexColors:true});
  const copper=surface('Reddish bronze fittings',0x9c4c2d,.63,.35);
  const ivory=surface('Ivory switch tip',0xffe5b2,.07,.28);
  const Y=280;
  function place(g,m,x=0,y=0,z=0){
    const item=new THREE.Mesh(g,m);item.position.set(x,y,z);group.add(item);return item;
  }
  function spin(m,pts,n=32,x=0,y=0,z=-56) {
    return place(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n),m,x,y,z);
  }
  function disk(m,pts,n=36,x=0,y=Y,z=0){
    const o=spin(m,pts,n,x,y,z);o.rotation.x=pi/2;return o;
  }
  function hoop(m,r,t,z,n=64,y=Y){
    return place(new THREE.TorusGeometry(r,t,7,n),m,0,y,z);
  }
  function tube(m,pts,r,n=18,s=7) {
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>v(...p)));
    return place(new THREE.TubeGeometry(curve,n,r,s,false),m);
  }
  function stud(m,x,y,z,r,w=1) {
    const o=place(new THREE.SphereGeometry(r,10,6),m,x,y,z);
    o.scale.z=w;return o;
  }
  const polar=(a,r,z)=>[Math.sin(a)*r,Y+Math.cos(a)*r,z];

  // Hollow bell foot. The three contacts sit above the sliding speed lever.
  spin(black,[[0,0],[89,0],[90,2],[89,5],[0,5]],44);
  spin(enamel,[[0,4],[92,4],[95,5],[96,8],[96,12],[94,15],[88,16],[84,19],[82,22],[80,39],
    [78,44],[71,48],[67,49],[62,51],[55,56],[48,66],[41,79],[36,93],[33,108],
    [34,111],[37,114],[37,118],[32,123],[0,123]],52);
  for(const [r,t,y] of [[95,1.5,13],[81.3,1,29],[68,1.35,49],[36.8,1.5,116]]){
    const h=hoop(trim,r,t,-56,48,y);h.rotation.x=pi/2;
  }
  tube(shadow,[[-36,25,18],[-20,25,24],[0,25,26],[20,25,24],[36,25,18]],3.4,16,6);
  for(const x of [-29,-10,10,29])stud(trim,x,39,Math.sqrt(80*80-x*x)-56,2.55);
  const lever=place(new THREE.BoxGeometry(8,3.4,32),brass,12,25,37);
  lever.rotation.y=.14;
  spin(ivory,[[0,19],[5,19],[6,21],[6,29],[5,31],[0,31]],16,14,0,52);

  // Socket, tilt hinge and bracket are part of the casting, under the motor drum.
  spin(deep,[[0,112],[29,112],[30,126],[28,130],[23,134],[20,140],[20,154],[0,165]]);
  spin(brass,[[21,133],[24,134],[24,138],[20,140]]);
  spin(enamel,[[0,153],[17,153],[17,174],[19,187],[26,201],[37,211],[37,221],[0,221]],28);
  const pivot=(m,p,n=26)=>{const o=spin(m,p,n,0,162);o.rotation.z=-pi/2;};
  pivot(deep,[[0,-32],[18,-32],[23,-29],[24,-25],[24,26],[21,31],[0,31]]);
  for(const side of [-1,1]){
    const end=p=>side===1?p:p.map(([r,x])=>[r,-x]).reverse();
    pivot(brass,end([[0,29],[19,29],[20,32],[17,35],[0,35]]));
    pivot(trim,end([[0,35],[10,35],[10,41],[8,43],[0,43]]),6);
  }
  // The ribbed motor case exposes the copper windings through the rear slots.
  disk(deep,[[0,-134],[37,-134],[52,-126],[62,-115],[68,-100],[68,-16],[60,-9],[0,-9]]);
  disk(enamel,[[67,-104],[72,-100],[73,-96],[73,-91],[71,-89],[71,-28],[73,-26],[73,-21],[68,-15],[0,-15]]);
  hoop(trim,71,1.5,-88,44);hoop(brass,71,1.8,-29,44);
  disk(shadow,[[0,-128],[47,-128],[59,-117],[64,-102],[64,-98],[0,-98]]);
  hoop(copper,52,3.3,-123,36);
  for(let i=0;i<14;i++){
    const a=i*turn/14;
    tube(enamel,[[29,-134],[45,-130],[56,-123],[64,-114],[69,-102],[69,-97]]
      .map(([r,z])=>polar(a,r,z)),5.9,8,7);
  }
  disk(enamel,[[0,-149],[13,-149],[19,-143],[20,-138],[29,-137],[35,-134],[38,-129],[41,-122],[0,-122]]);
  hoop(brass,22,2,-138,32);
  disk(trim,[[0,-155],[8,-155],[9,-153],[9,-149],[0,-147]],8);
  disk(brass,[[0,-12],[20,-12],[20,6],[11,9],[11,41],[0,41]],20);
  // Head wire, rear outlet and grommets.
  tube(black,[[27,226,-103],[42,197,-127],[37,162,-125],[31,128,-111],[25,94,-80]],4,20,8);
  stud(brass,25,94,-80,7);
  tube(black,[[0,21,-130],[0,17,-158],[-14,6,-186],[-50,3.6,-196],[-93,3.6,-173],[-121,4,-130],[-124,9,-86]],3.5,24,8);
  disk(black,[[0,0],[5,0],[5,8],[10,13],[10,23],[8,25],[0,25]],14,-124,10,-88);
  for(const x of [-129,-119])place(new THREE.BoxGeometry(1.8,5,14),trim,x,10,-56);

  // Swept wings are pitched, cambered metal sheets. Offset skins meet at the rolled lip.
  const stations=[[17,-2,8],[26,-4,14],[42,-9,21],[64,-13,29],[89,-14,39],[101,-12.7,43.5],
    [113,-10,47],[121,-8,48.6],[128,-5,49],[134,-2,48.3],[139,1,46],[143,3.6,42.7],
    [146,6,39],[151,10,31],[155,14,20],[157,17,10],[158,18,.6]];
  function wingPoint(j,s,d=0){
    const [r,c,w]=stations[j], t=r/158, u=w*s;
    return [c+u,r,43+u*(.5-.20*t)+6*(1-s*s)*t+d];
  }
  const rows=stations.length,cols=7,layer=cols*rows;
  const pos=[],idx=[],rgb=[];
  for(const d of [0,1])for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const s=2*i/(cols-1)-1;
    pos.push(...wingPoint(j,s,d?-1.1:1.1));
    const c=new THREE.Color(0xb97732).lerp(new THREE.Color(0xf3c379),j/(rows-1)*.8+.17*(1-Math.abs(s)));
    rgb.push(c.r,c.g,c.b);
    const p=d*layer+j*cols+i,q=p+cols;
    if(i<cols-1&&j<rows-1)idx.push(...(d?[p,q,p+1,p+1,q,q+1]:[p,p+1,q,p+1,q+1,q]));
  }
  const edges=[];
  for(let i=0;i<cols;i++)edges.push(i);
  for(let j=1;j<rows;j++)edges.push(j*cols+cols-1);
  for(let i=cols-2;i>=0;i--)edges.push((rows-1)*cols+i);
  for(let j=rows-2;j>=1;j--)edges.push(j*cols);
  edges.forEach((p,i)=>{const q=edges[(i+1)%edges.length];idx.push(p,p+layer,q,q,p+layer,q+layer);});
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  g.setIndex(idx);g.computeVertexNormals();
  for(let i=0;i<4;i++){
    const a=.53+i*pi/2;
    const blade=place(g,wing,0,Y);blade.rotation.z=-a;
    function toWorld([x,y,z]){
      return [x*Math.cos(a)+y*Math.sin(a),Y+y*Math.cos(a)-x*Math.sin(a),z];
    }
    const rim=stations.map((_,j)=>wingPoint(j,1)).concat(stations.map((_,j)=>wingPoint(j,-1)).reverse());
    tube(trim,rim.map(toWorld),1.05,42,5);
    tube(copper,[[0,17,50],[-5,27,48],[-9,43,47],[-13,62,48]].map(toWorld),6,6,7);
    for(const p of [[-9,43,53],[-13,61,53]])stud(trim,...toWorld(p),3,.7);
  }
  disk(copper,[[0,25],[17,25],[23,29],[25,37],[25,49],[23,55],[18,60],[0,60]],26);
  disk(trim,[[0,57],[16,57],[16,62],[11,65],[7,67],[0,67]],24);

  // Brass S-wire cage with two rolled rims, four stays and eight folded clips.
  for(const z of [3,79])hoop(brass,173,3.3,z,72);
  hoop(brass,116,1.9,99,60);
  for(let i=0;i<8;i++){
    const a=(i+.5)*turn/8;
    const path=[[.22,24,110],[.21,45,109],[.12,83,104],[0,116,99],[-.05,152,92],
      [-.03,167,87],[0,173,79],[0,175,71],[0,175,13],[0,173,3]];
    tube(trim,path.map(([b,r,z])=>polar(a+b,r,z)),2.05,23,7);
    const clasp=place(new THREE.BoxGeometry(9,7.5,14),copper,...polar(a,173,7));
    clasp.rotation.z=-a;
    if(i%2===0){
      tube(deep,[[54,-15],[69,-10],[96,-9],[129,-6],[160,-4],[173,3]]
        .map(([r,z])=>polar(a,r,z)),4.2,9,7);
      stud(trim,...polar(a,170,4),4);
    }
  }
  disk(brass,[[0,106],[29,106],[33,108],[34,111],[32,114],[28,115],[0,115]],40);
  disk(enamel,[[0,114],[28,114],[28,115],[25,117],[17,118],[0,119]],36);
  hoop(trim,29,1.5,115,36);
  hoop(trim,18,.85,118,32);
  // Raised rosette on the enamel hub button.
  for(let i=0;i<6;i++){
    const a=i*turn/6;
    const petal=stud(trim,...polar(a,10,119),3,.52);
    petal.scale.y=1.92;petal.rotation.z=-a-.25;
  }
  stud(brass,0,Y,119,5,.55);
  return group;
}
