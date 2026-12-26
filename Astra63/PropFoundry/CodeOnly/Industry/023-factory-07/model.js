import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const pi = Math.PI, tau = 2*pi, {cos, sin} = Math;
const v = (x,y,z)=>new THREE.Vector3(x,y,z);
export const view=[0.45,0.355,1];
export function createProp(){
  const root = new THREE.Group();
  const mat = (name,color,metalness=.35,roughness=.45,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  function add(g,m,p=[0,0,0],parent=root){
    const o = g ? new THREE.Mesh(g,m) : new THREE.Group();
    if(p.length)o.position.set(...p);
    parent.add(o);return o;
  }
  const group=(p,parent)=>add(null,null,p,parent);
  function block(m,p,w,h,d,r=0,parent){
    return add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,p,parent);
  }
  function turn(m,profile,p,n=40,parent){
    return add(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),n),m,p,parent);
  }
  function rod(m,a,b,r,n=16,parent,r2=r){
    const off=v(...b).sub(v(...a)), pos=v(...a).addScaledVector(off,.5);
    const obj=add(new THREE.CylinderGeometry(r2,r,off.length(),n),m,pos.toArray(),parent);
    obj.quaternion.setFromUnitVectors(v(0,1,0),off.normalize());return obj;
  }
  function disk(m,p,r,h,n=32,parent,axis='y'){
    const o=add(new THREE.CylinderGeometry(r,r,h,n),m,p,parent);
    if(axis==='z')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.z=pi/2;
    return o;
  }
  function ring(m,p,r,t,n=32,parent,axis='y',sides=6){
    const o=add(new THREE.TorusGeometry(r,t,sides,n),m,p,parent);
    if(axis==='y')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.y=pi/2;
    return o;
  }
  function ball(m,p,r,n=12,parent){
    return add(new THREE.SphereGeometry(r,n,Math.ceil(n*.6)),m,p,parent);
  }
  function pipe(m,path,r,parent,segs=24,sides=10){
    const c=new THREE.CatmullRomCurve3(path.map(p=>v(...p)));
    return add(new THREE.TubeGeometry(c,segs,r,sides,false),m,[0,0,0],parent);
  }
  function radial(count,fn,start=0){
    for(let i=0;i<count;i++){
      const a=i*tau/count+start;fn(sin(a),cos(a),a,i);
    }
  }
  // Batch rigid pieces by finish after posing their local assemblies.
  function finish(){
    root.updateMatrixWorld(true);
    const batches=new Map();
    root.traverse(o=>{
      if(!o.isMesh||o.material.transparent)return;
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      g.applyMatrix4(o.matrixWorld);
      if(!batches.has(o.material))batches.set(o.material,[]);
      batches.get(o.material).push(g);
    });
    const out=new THREE.Group();
    for(const [m,gs] of batches){
      const geo=gs.length===1?gs[0]:mergeGeometries(gs);
      add(geo,m,[0,0,0],out).name=m.name;
    }
    root.traverse(o=>{
      if(o.isMesh&&o.material.transparent){
        add(o.geometry.applyMatrix4(o.matrixWorld),o.material,[0,0,0],out);
      }
    });
    return out;
  }

  const copper=mat('Planished brewing copper',0xce6940,.69,.32);
  const cap=mat('Rose copper steam dome',0xe28250,.70,.29);
  const old=mat('Oxidised copper joints',0x864430,.66,.45);
  const brass=mat('Polished gunmetal brass',0xe4ad53,.73,.31);
  const iron=mat('Petrol green jacket enamel',0x20605e,.49,.35);
  const trim=mat('Worn jade cast moulding',0x407c76,.53,.37);
  const foot=mat('Blackened foot castings',0x25383b,.50,.48);
  const seal=mat('Graphite packing',0x251e1a,.2,.68);
  const red=mat('Vermilion wheel enamel',0xb53c28,.42,.32);
  const amber=mat('Wort in sight tube',0x843714,.35,.24);
  const depth=mat('Brewing liquor below hatch',0xffffff,.14,.44,{vertexColors:true});
  const glass=mat('Aquamarine gauge glass',0x88b1a4,.24,.15);
  const face=mat('Porcelain pressure scale',0xffeac1,.12,.39);

  // Four short flared feet carry a double wall steam jacket.
  radial(4,(s,c,a)=>{
    const f=group([1.17*s,0,1.17*c]); f.rotation.y=a;
    block(foot,[0,.055,0],.48,.11,.49,.028,f);
    block(iron,[0,.13,0],.39,.09,.39,.02,f);
    turn(iron,[[.21,.14],[.21,.18],[.146,.25],[.148,.36],[.22,.49],[.22,.57]],[],8,f);
    block(trim,[0,.49,0],.48,.1,.47,.025,f);
    for(const x of [-.16,.16])disk(brass,[x,.122,.187],.035,.04,6,f);
  },pi/4);
  turn(iron,[[0,.32],[.72,.32],[1.18,.393],[1.35,.49],[1.42,.61],[1.44,.75],[1.44,1.43],[1.4,1.5],[0,1.5]],[],56);
  turn(trim,[[1.28,.47],[1.4,.5],[1.467,.56],[1.469,.65],[1.444,.684],[1.43,.688]],[],56);
  ring(brass,[0,.63,0],1.465,.018,56);
  ring(foot,[0,.74,0],1.433,.021,56);
  radial(14,(s,c,a,i)=>{
    const panel=group([1.435*s,1.015,1.435*c]);panel.rotation.y=a;
    block(trim,[0,0,0],.082,.628,.048,0,panel);
    for(const h of [-.232,.232])disk(brass,[0,h,.035],.026,.019,6,panel,'z');
  },pi/14);
  turn(foot,[[1.41,1.322],[1.49,1.331],[1.519,1.36],[1.519,1.468],[1.498,1.489],[1.37,1.49]],[],56);
  ring(trim,[0,1.357,0],1.498,.028,56);
  ring(brass,[0,1.487,0],1.48,.026,56);
  radial(32,(s,c,a)=>{
    rod(brass,[1.50*s,1.417,1.50*c],[1.548*s,1.417,1.548*c],.028,6);
  });
  turn(copper,[[1.37,1.41],[1.437,1.505],[1.478,1.565],[1.506,1.67],
    [1.52,1.86],[1.527,2.15],[1.524,2.406],[1.5,2.464],[1.41,2.48]],[],64);
  // Coppered sheet joints in the belly, folded rolled lip around the lid.
  radial(8,(s,c,a)=>{
    const strap=group([1.512*s,2,1.512*c]);strap.rotation.y=a;
    block(old,[0,.02,0],.052,.80,.04,0,strap);
    for(const h of [-.292,-.10,.092,.284])disk(cap,[0,h,.025],.017,.009,8,strap,'z');
  },pi/8);
  ring(old,[0,1.615,0],1.478,.024,56);
  ring(cap,[0,1.637,0],1.489,.016,56);
  turn(old,[[1.48,2.38],[1.553,2.388],[1.576,2.407],[1.576,2.48],[1.557,2.502],[1.45,2.519]],[],64);
  ring(brass,[0,2.431,0],1.563,.026,64);
  ring(copper,[0,2.51,0],1.535,.044,64);
  turn(cap,[[1.51,2.459],[1.534,2.524],[1.505,2.62],[1.445,2.72],[1.35,2.817],
    [1.237,2.91],[1.10,3.005],[.94,3.096],[.762,3.181],[.59,3.26],[.458,3.337],
    [.375,3.403],[.337,3.477],[.327,3.565],[0,3.57]],[],64);
  ring(old,[0,3.481,0],.339,.019,44);
  turn(brass,[[.3,3.49],[.362,3.50],[.365,3.58],[.34,3.602],[.276,3.602]],[],40);
  // Large steam neck curves to a mating flange over the rear quarter.
  const neck=group([0,3.54,0]);neck.rotation.y=-2.03;
  pipe(copper,[[0,0,0],[0,.32,0],[0,.49,.024],[0,.65,.096],
    [0,.78,.214],[0,.855,.37],[0,.88,.55],[0,.88,.91]],.302,neck,24,36);
  ring(cap,[0,.217,0],.3,.022,36,neck);
  ring(old,[0,.88,.701],.301,.019,36,neck,'z');
  disk(brass,[0,.88,.893],.408,.092,40,neck,'z');
  disk(old,[0,.88,.95],.338,.044,36,neck,'z');
  disk(seal,[0,.88,.976],.263,.014,36,neck,'z');
  radial(12,(s,c)=>{
    disk(foot,[s*.37,.88+c*.37,.89],.021,.145,6,neck,'z');
  });
  // Angled access hatch. The cover pivots around the left pin.
  const hatch=group([0,2.93,1.173]); hatch.rotation.x=-.965;
  const port=group([0,0,0],hatch);port.scale.y=.867;
  function plate(m,z,r,h,parent=port){disk(m,[0,0,z],r,h,48,parent,'z')}
  plate(old,.005,.507,.173);
  plate(copper,.091,.473,.16);
  plate(seal,.175,.444,.018);
  const brew=new THREE.CircleGeometry(.368,42), tint=[.046,.012,.006];
  for(let i=0;i<=42;i++){
    const a=tau*i/42;
    const light=Math.pow((1-sin(a+.42))/2,5);
    tint.push(.012+.27*light,.004+.066*light,.003+.007*light);
  }
  brew.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
  add(brew,depth,[0,0,.187],port);
  ring(old,[0,0,.181],.4,.035,44,port,'z');
  ring(brass,[0,0,.193],.452,.033,44,port,'z');
  radial(16,(s,c)=>disk(brass,[s*.48,c*.48,.096],.021,.026,6,port,'z'));
  block(brass,[.516,0,.134],.14,.133,.114,.022,port);
  disk(foot,[.548,0,.215],.039,.103,8,port,'z');
  block(brass,[.548,0,.266],.042,.148,.041,.014,port).rotation.z=.42;
  block(old,[-.492,0,.102],.135,.362,.162,.025,port);
  disk(brass,[-.516,0,.216],.058,.494,16,port);
  for(const k of [-1,1])disk(foot,[-.516,k*.185,.216],.068,.116,14,port);
  const pivot=group([-.516,0,.216],port);pivot.rotation.y=-1.978;
  const lid=group([.518,0,0],pivot);
  block(brass,[-.448,0,.005],.193,.179,.091,.024,lid);
  plate(copper,0,.474,.075,lid);
  plate(old,-.039,.39,.022,lid);
  plate(cap,-.053,.351,.028,lid);
  ring(brass,[0,0,-.045],.42,.022,38,lid,'z');
  ring(brass,[0,0,.032],.445,.022,38,lid,'z');
  block(old,[0,0,.066],.78,.108,.068,.019,lid);
  pipe(brass,[[-.19,0,.086],[-.163,0,.176],[0,0,.186],[.163,0,.176],[.19,0,.086]],.029,lid,14);
  radial(8,(s,c)=>disk(brass,[.371*s,.371*c,-.064],.021,.026,6,lid,'z'));

  // Bourdon dial with incised scale and red limit arc.
  const gauge=group([.97,2.68,.857]);gauge.rotation.y=.575;
  disk(old,[0,.179,0],.123,.2,16,gauge);
  disk(brass,[0,.331,0],.058,.23,12,gauge);
  disk(foot,[0,.573,0],.232,.163,32,gauge,'z');
  disk(face,[0,.573,.088],.201,.029,32,gauge,'z');
  ring(brass,[0,.573,.094],.215,.03,36,gauge,'z');
  for(let i=-10;i<=10;i++){
    const a=i*.243;
    block(i>6?red:foot,[sin(a)*.163,.573+cos(a)*.163,.106],.009,i%2?.025:.044,.007,0,gauge).rotation.z=-a;
  }
  rod(red,[.023,.55,.117],[-.079,.688,.117],.014,7,gauge,.005);
  disk(brass,[0,.573,.118],.027,.017,12,gauge,'z');
  // Paired test cocks hold the level glass off the shell.
  const level=group([0,0,0]);level.rotation.y=.845;
  disk(glass,[0,1.833,1.725],.062,1.1,16,level);
  disk(amber,[0,1.56,1.726],.063,.613,16,level);
  for(const x of [-.086,.086])disk(brass,[x,1.8,1.726],.014,1.053,8,level);
  for(const h of [1.225,2.33]){
    disk(old,[0,h,1.58],.072,.334,12,level,'z');
    disk(brass,[0,h,1.727],.103,.174,8,level);
    disk(copper,[0,h,1.727],.076,.26,16,level);
    disk(brass,[0,h,1.824],.042,.086,6,level,'z');
  }
  for(let k=0;k<7;k++)block(face,[0,1.44+k*.117,1.79],k%2?.044:.074,.012,.008,0,level);
  const valve=group([0,.93,0]);valve.rotation.y=.016;
  disk(foot,[0,0,1.46],.209,.133,24,valve,'z');
  disk(brass,[0,0,1.571],.153,.10,20,valve,'z');
  disk(old,[0,0,1.671],.105,.231,18,valve,'z');
  turn(brass,[[.08,-.161],[.134,-.118],[.147,-.051],[.144,.049],[.102,.114],
    [.082,.143],[.105,.149],[.105,.207],[0,.207]],[0,0,1.834],20,valve);
  disk(brass,[0,-.253,1.834],.089,.248,20,valve);
  disk(copper,[0,-.362,1.834],.121,.062,20,valve);
  disk(seal,[0,-.399,1.834],.073,.021,18,valve);
  disk(foot,[0,.31,1.834],.032,.263,12,valve);
  ring(red,[0,.427,1.834],.229,.029,30,valve);
  radial(5,(s,c)=>rod(red,[0,.398,1.834],[s*.229,.427,1.834+c*.229],.022,8,valve));
  disk(brass,[0,.429,1.834],.057,.098,6,valve);

  // Rear steam return line, with compression couplings.
  pipe(old,[[-.29,1.15,-1.36],[-.29,1.15,-1.766],[-.29,1.254,-1.895],
    [-.29,1.499,-1.9],[-.29,1.91,-1.9],[-.29,2.044,-1.819],[-.29,2.046,-1.47]],.077,root,22,14);
  for(const y of [1.391,1.787]){
    disk(brass,[-.29,y,-1.899],.118,.114,8);
    disk(copper,[-.29,y,-1.899],.099,.165,16);
  }
  for(const y of [1.15,2.046])disk(brass,[-.29,y,-1.513],.138,.187,18,root,'z');
  return finish();
}
