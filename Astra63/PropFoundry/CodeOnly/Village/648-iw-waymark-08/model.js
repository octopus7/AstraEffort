import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A permanently anchored overlook refractor. The cast foot seats at Y=0.
// Optical axis at 1.56 m, along local +X. Both axes intersect at the trunnion.
export const view=[.99,.339,1.48];

export function setState(root,active) {
  root.getObjectByName('Azimuth carriage').rotation.y=active ? .68 : 0;
  root.getObjectByName('Altitude bearing').rotation.z=active ? .298 : .195;
  root.getObjectByName('Sliding ocular').position.x=active ? -.031 : 0;
  root.getObjectByName('Rack pinion').rotation.z=active ? -1.45 : 0;
  root.updateMatrixWorld(true);
}

export function createProp() {
  const root=new THREE.Group(),pi=Math.PI,V=THREE.Vector3,batches=new Map();
  root.name='Hilltop observation telescope';
  function pivot(parent,name,x,y,z) {
    const group=new THREE.Group();
    group.name=name;group.position.set(x,y,z);parent.add(group);
    return group;
  }
  const head=pivot(root,'Azimuth carriage',0,1.249,0);
  const scope=pivot(head,'Altitude bearing',0,.311,0);
  const ocular=pivot(scope,'Sliding ocular',0,0,0);
  const pinion=pivot(scope,'Rack pinion',-.471,-.066,0);
  function mat(name,color,metalness,roughness) {
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness});
    m.name=name;
    return m;
  }
  const brass=mat('Brushed yellow brass',0xe3a23e,.69,.34),
    rim=mat('Polished brass edges',0xffce69,.73,.24),
    gold=mat('Warm aged brass',0xc37928,.67,.38),
    copper=mat('Antique gunmetal bronze',0x96582e,.64,.41),
    black=mat('Optical baffle black',0x19292d,.28,.52),
    steel=mat('Blued steel screws',0x495964,.67,.32),
    green=mat('Bottle green porcelain enamel',0x24605c,.36,.36),
    teal=mat('Raised casting ribs',0x408278,.31,.42),
    dark=mat('Soot dark cast iron',0x223f41,.52,.41),
    cream=mat('Porcelain scale',0xe8d1a4,.1,.34),
    rose=mat('Oiled rosewood',0x8d4229,.02,.39),
    lens=mat('Deep marine crown glass',0x245970,.46,.105),
    frontGlass=mat('Sky in the objective lens',0xffffff,.43,.116),
    optic=mat('Teal lens edge',0x317487,.47,.145),
    red=mat('Painted index marks',0xad3826,.13,.41);
  function add(parent,m,g,x=0,y=0,z=0,rot=null){
    if(rot){
      if(rot.isQuaternion)g.applyQuaternion(rot);
      else g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    }
    if(!batches.has(parent))batches.set(parent,new Map());
    const batch=batches.get(parent);
    if(!batch.has(m))batch.set(m,[]);
    g.translate(x,y,z);
    batch.get(m).push(g.index?g.toNonIndexed():g);
  }
  const orient={x:[0,0,-pi/2],y:null,z:[pi/2,0,0]};
  function turn(p,m,axis,x,y,z,profile,n=28){
    const points=profile.map(([t,r])=>new THREE.Vector2(r,t));
    add(p,m,new THREE.LatheGeometry(points,n),x,y,z,orient[axis]);
  }
  function rod(p,m,a,b,r,n=12,R=r) {
    const A=new V(...a),B=new V(...b),d=B.clone().sub(A),c=A.lerp(B,.5);
    const rot=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize());
    add(p,m,new THREE.CylinderGeometry(R,r,d.length(),n),c.x,c.y,c.z,rot);
  }
  function box(p,m,x,y,z,w,h,d,r=0,rot=null) {
    add(p,m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rot);
  }
  function trim(p,m,axis,x,y,z,r,t,n=26){
    const rot=axis==='x'?[0,pi/2,0]:axis==='y'?[pi/2,0,0]:null;
    add(p,m,new THREE.TorusGeometry(r,t,6,n),x,y,z,rot);
  }
  function arc(p,m,x,y,z,r,R,a,b,depth,n=28) {
    const points=[];
    for(let i=0;i<=n;i++)points.push([R,a+(b-a)*i/n]);
    for(let i=n;i>=0;i--)points.push([r,a+(b-a)*i/n]);
    const path=new THREE.Shape(points.map(([r,t])=>new THREE.Vector2(r*Math.cos(t),r*Math.sin(t))));
    const g=new THREE.ExtrudeGeometry(path,{depth,bevelEnabled:false});
    add(p,m,g,x,y,z-depth/2);
  }
  // Cast base flange with eight exposed foundation nuts and a rolled skirt.
  const base=(m,profile,n=32)=>turn(root,m,'y',0,0,0,profile,n);
  rod(root,dark,[0,0,0],[0,.036,0],.295,32,.295);
  base(green,[[.033,.293],[.048,.293],[.061,.28],[.061,.204],[.073,.193],[.084,.178],[.138,.156],[.158,.14],[.188,.138]]);
  trim(root,teal,'y',0,.046,0,.287,.009);
  base(gold,[[.125,.159],[.137,.163],[.15,.155],[.154,.14]]);
  for(let i=0;i<8;i++){
    const t=pi*(i+.5)/4,x=.245*Math.cos(t),z=.245*Math.sin(t);
    rod(root,copper,[x,.061,z],[x,.07,z],.029,12);
    rod(root,brass,[x,.07,z],[x,.09,z],.019,6);
    rod(root,steel,[x,.089,z],[x,.096,z],.011,8);
  }
  // Reeded cast pedestal with a relieved foot and a bell-shaped capital.
  base(green,[[.151,.134],[.168,.141],[.193,.141],[.209,.128],[.244,.113],[.303,.108],[.351,.096],[.874,.075],[.92,.072],[.979,.081],[1.033,.098]]);
  base(dark,[[.165,.136],[.176,.15],[.203,.15],[.214,.13]]);
  trim(root,brass,'y',0,.212,0,.128,.008);
  trim(root,teal,'y',0,.276,0,.108,.011);
  trim(root,brass,'y',0,.333,0,.1,.009);
  trim(root,brass,'y',0,.942,0,.078,.009);
  for(let i=0;i<12;i++){
    const t=i*pi/6,dx=Math.sin(t),dz=Math.cos(t);
    rod(root,i%2?green:teal,[dx*.093,.34,dz*.093],[dx*.07,.933,dz*.07],.012,7,.009);
  }
  base(green,[[.969,.076],[.99,.093],[1.018,.104],[1.084,.111],[1.114,.136],[1.139,.148]]);
  base(gold,[[1.007,.099],[1.018,.11],[1.04,.11],[1.05,.106]]);
  base(dark,[[1.129,.14],[1.139,.16],[1.156,.16],[1.17,.153],[1.186,.16]]);
  base(brass,[[1.162,.148],[1.168,.165],[1.174,.171],[1.222,.171],[1.233,.16],[1.235,.119]]);
  rod(root,dark,[0,1.221,0],[0,1.25,0],.145,32);
  for(let i=0;i<56;i++){
    const t=i*pi/28,h=i%7? .015:.036;
    box(root,i%14===0?red:dark,.171*Math.sin(t),1.222-h/2,.171*Math.cos(t),i%7?.003:.006,h,.003,0,[0,t,0]);
  }
  // Azimuth locking handle, circular graduated bezel and the two fork cheeks.
  rod(head,green,[0,-.005,0],[0,.036,0],.166,32,.151);
  trim(head,rim,'y',0,.002,0,.164,.005);
  box(head,red,0,.003,.168,.014,.031,.011);
  rod(head,green,[0,.032,0],[0,.102,0],.132,24,.106);
  box(head,dark,0,.048,0,.28,.048,.308,.015);
  box(head,green,0,.079,0,.201,.034,.278,.012);
  rod(head,gold,[0,.069,.046],[0,.069,.224],.019,10);
  turn(head,rose,'z',0,.069,0,[[.208,.02],[.221,.03],[.289,.035],[.309,.031],[.32,.016],[.323,0]],14);
  rod(head,rim,[0,.069,.213],[0,.069,.232],.032,12);
  for(const s of [-1,1]) {
    const a=s*.126;
    // Flat-backed fork castings with widened roots and raised edge fillets.
    const xy=[[-.143,.03],[-.135,.072],[-.081,.128],[-.066,.259],[-.075,.32],[-.05,.368],[0,.392],[.05,.368],[.075,.32],[.066,.259],[.081,.128],[.135,.072],[.143,.03]];
    const shape=new THREE.Shape(xy.map(([x,y])=>new THREE.Vector2(x,y)));
    add(head,green,new THREE.ExtrudeGeometry(shape,{depth:.03,bevelEnabled:true,bevelSegments:2,bevelSize:.007,bevelThickness:.006}),0,0,a-.015);
    for(const e of [-1,1]) {
      rod(head,teal,[e*.12,.061,s*.144],[e*.057,.126,s*.144],.009,6);
      rod(head,teal,[e*.057,.125,s*.144],[e*.036,.262,s*.144],.009,6);
    }
    rod(head,dark,[0,.311,s*.08],[0,.311,s*.17],.079,24);
    rod(head,brass,[0,.311,s*.154],[0,.311,s*.177],.066,24,.061);
    rod(head,copper,[0,.311,s*.176],[0,.311,s*.191],.045,20);
    rod(head,rim,[0,.311,s*.189],[0,.311,s*.209],.032,8);
    rod(head,steel,[0,.311,s*.208],[0,.311,s*.215],.014,8);
    trim(head,rim,'z',0,.311,s*.175,.057,.005,24);
  }
  // Ivory quadrant with a travelling brass alidade and red datum.
  const A=-2.161,B=-.992;
  arc(head,copper,0,.311,.177,.139,.198,A,B,.029);
  arc(head,cream,0,.311,.194,.15,.188,A+.024,B-.024,.011);
  for(let i=-8;i<=8;i++){
    const t=-pi/2+i*.065,r=i%4?.179:.172;
    box(head,i===0?red:dark,r*Math.cos(t),.311+r*Math.sin(t),.201,.004,i%4?.012:.025,.003,0,[0,0,t+pi/2]);
  }
  for(const e of [-1,1])rod(head,gold,[e*.04,.261,.167],[e*.088,.164,.167],.012,8);
  box(scope,brass,0,-.101,.212,.022,.161,.019,.004);
  box(scope,red,0,-.171,.223,.012,.026,.007);
  rod(scope,rim,[0,-.14,.219],[0,-.14,.236],.021,10);
  // Turned telescope barrel. Three nested tubes, bearing strap, and split
  // objective cell with a rolled rim and two concentric stray-light stops.
  const tube=(m,profile,n=32)=>turn(scope,m,'x',0,0,0,profile,n);
  tube(brass,[[-.475,.045],[-.467,.063],[-.414,.069],[-.116,.084],[.147,.087],[.478,.103],[.537,.106]]);
  tube(gold,[[-.469,.061],[-.46,.075],[-.423,.075],[-.406,.071]]);
  tube(green,[[-.1,.083],[-.092,.095],[-.082,.101],[.076,.103],[.093,.094],[.1,.086]]);
  for(const s of [-1,1]) {
    trim(scope,rim,'x',s*.081,0,0,.101,.007);
    tube(copper,[[s*.125-.01,.085],[s*.125-.007,.091],[s*.125+.007,.091],[s*.125+.01,.084]]);
    rod(scope,rim,[0,s*.089,0],[0,s*.112,0],.021,8);
  }
  tube(gold,[[.42,.099],[.424,.108],[.449,.109],[.454,.101]]);
  tube(brass,[[.473,.102],[.489,.112],[.522,.115],[.533,.126],[.56,.135],[.67,.139],[.684,.142]]);
  tube(green,[[.542,.129],[.552,.14],[.59,.141],[.606,.136]]);
  trim(scope,rim,'x',.553,0,0,.14,.006);
  trim(scope,rim,'x',.59,0,0,.14,.006);
  tube(gold,[[.644,.137],[.651,.147],[.688,.148],[.702,.141],[.702,.128]]);
  tube(rim,[[.68,.147],[.683,.152],[.699,.152],[.706,.146],[.706,.134],[.702,.129]]);
  tube(black,[[.703,.134],[.702,.123],[.688,.12],[.675,.115],[.658,.114],[.657,.103],[.638,.099]]);
  tube(optic,[[.637,.108],[.647,.099],[.649,.084]]);
  // Bowed optical surface, dark low reflection fading to cool sky at the top.
  const curve=[[.647,.093],[.651,.078],[.654,.061],[.657,.041],[.658,.021],[.659,0]];
  const crown=new THREE.LatheGeometry(curve.map(([x,r])=>new THREE.Vector2(r,x)),40);
  crown.rotateZ(-pi/2);
  const points=crown.attributes.position,colors=[];
  frontGlass.vertexColors=true;
  for(let k=0;k<points.count;k++) {
    const y=points.getY(k),z=points.getZ(k);
    const sky=THREE.MathUtils.smoothstep(y-.23*z,-.033,.087);
    const c=new THREE.Color(0x102d44).lerp(new THREE.Color(0x4da4b8),sky);
    colors.push(c.r,c.g,c.b);
  }
  crown.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  add(scope,frontGlass,crown);
  trim(scope,steel,'x',.691,0,0,.123,.003);
  for(let i=0;i<10;i++){
    const t=i*pi/5;
    rod(scope,copper,[.573,.135*Math.sin(t),.135*Math.cos(t)],[.573,.148*Math.sin(t),.148*Math.cos(t)],.006,6);
  }
  // Fine adjustment rack and two scalloped pinion knobs.
  box(scope,dark,-.485,-.059,0,.134,.043,.066,.006);
  rod(pinion,copper,[0,0,-.093],[0,0,.093],.011,10);
  for(const s of [-1,1]){
    rod(pinion,gold,[0,0,s*.075],[0,0,s*.098],.032,20);
    for(let k=0;k<12;k++) {
      const t=pi*k/6;
      box(pinion,rim,.032*Math.sin(t),.032*Math.cos(t),s*.087,.005,.005,.022,0,[0,0,-t]);
    }
    rod(pinion,dark,[0,0,s*.096],[0,0,s*.101],.024,16);
    rod(pinion,rim,[0,0,s*.1],[0,0,s*.11],.011,8);
  }
  turn(ocular,brass,'x',0,0,0,[[-.649,.026],[-.616,.039],[-.493,.039],[-.479,.045],[-.402,.045]],24);
  turn(ocular,green,'x',0,0,0,[[-.662,.041],[-.656,.054],[-.59,.054],[-.584,.039]],24);
  turn(ocular,black,'x',0,0,0,[[-.702,.021],[-.706,.041],[-.694,.047],[-.667,.04],[-.647,.041]],24);
  trim(ocular,rim,'x',-.601,0,0,.054,.005,24);
  trim(ocular,gold,'x',-.656,0,0,.052,.004,24);
  rod(ocular,optic,[-.7,0,0],[-.686,0,0],.024,24);
  // A wide field brass finder on two pairs of small saddle feet.
  for(const x of [-.346,-.147]) {
    for(const s of [-1,1]) rod(scope,gold,[x,.061,s*.04],[x,.148,s*.017],.011,8);
    rod(scope,green,[x-.014,.151,0],[x+.014,.151,0],.037,16);
    trim(scope,rim,'x',x+.014,.151,0,.032,.004,16);
  }
  rod(scope,brass,[-.456,.151,0],[-.054,.151,0],.022,18,.029);
  rod(scope,black,[-.489,.151,0],[-.434,.151,0],.024,16);
  rod(scope,gold,[-.088,.151,0],[-.039,.151,0],.038,20);
  rod(scope,lens,[-.039,.151,0],[-.037,.151,0],.03,18);
  trim(scope,rim,'x',-.037,.151,0,.034,.005,18);
  // Mahogany aiming bail mounted to the tube, clear of both fork arms.
  for(const x of [-.39,-.214]) {
    const radius=x<-.28?.072:.08;
    trim(scope,gold,'x',x,0,0,radius,.009,24);
    rod(scope,copper,[x,-radius*.75,.034],[x,-.183,.045],.013,10);
    rod(scope,brass,[x-.017,-.184,.045],[x+.017,-.184,.045],.023,12);
  }
  turn(scope,rose,'x',0,-.184,.045,[[-.38,.018],[-.367,.025],[-.336,.028],[-.262,.028],[-.233,.024],[-.224,.019]],16);
  for(const [parent,ms] of batches) {
    for(const [m,gs] of ms) {
      const mesh=new THREE.Mesh(mergeGeometries(gs,false),m);
      mesh.name=m.name;
      parent.add(mesh);
    }
  }
  setState(root,false);
  return root;
}
