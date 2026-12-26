import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.58,.41,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Staved municipal litter basket with rain cover';
  const pi=Math.PI, V=THREE.Vector3;
  function mat(name,color,metalness=.3,roughness=.47){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const iron=mat('Blue iron feet and hoops',0x28444c,.55);
  const blue=mat('Petrol blue canopy enamel',0x246264,.39,.38);
  const lip=mat('Worn blue iron edges',0x477676,.5,.42);
  const shade=mat('Aged inner iron',0x243337,.4,.66);
  const tin=mat('Galvanised inner pail',0x85928c,.65);
  const silver=mat('Rubbed zinc rim',0xbbc2af,.68,.36);
  const gold=mat('Weathered yellow brass',0xd59645,.66,.36);
  const copper=mat('Oxidised copper rivets',0x995a32,.54,.43);
  const wood=[mat('Oil finished chestnut',0xb46a3c,.06,.62),mat('Red oak',0xa0552f,.06,.61),mat('Sun faded chestnut',0xc78147,.06,.59)];
  const rings=mat('Dark wood grain',0x83411f,.05,.68);
  const straw=mat('Bleached wood fibres',0xd89856,.06,.6);
  const paper=mat('Old cream wrapping paper',0xe2c694,.04,.84);
  const print=mat('Crumpled grey newsprint',0xbfb9a4,.03,.85);
  const ink=mat('Faded printing ink',0x766f60,.05,.78);
  const ochre=mat('Tobacco paper',0xb38b54,.05,.83);
  let seed=338;
  function sample(){seed=seed*16807%2147483647;return seed/2147483647;}
  function group(a){
    const g=new THREE.Group();
    g.rotation.y=a;root.add(g);return g;
  }
  function mesh(g,geo,m,x=0,y=0,z=0) {
    const part=new THREE.Mesh(geo,m);
    g.add(part);part.position.set(x,y,z);return part;
  }
  function box(g,m,x,y,z,w,h,d,b=.004){
    return mesh(g,new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function lathe(m,path,n=44) {
    return mesh(root,new THREE.LatheGeometry(path.map(p=>new THREE.Vector2(...p)),n),m);
  }
  function rivet(g,x,y,z,r,m=gold) {
    const o=mesh(g,new THREE.SphereGeometry(r,8,5),m,x,y,z);
    o.scale.z=.59;return o;
  }
  function face(g,m,x,y,z,r,t,n=16){
    const o=mesh(g,new THREE.CylinderGeometry(r,r,t,n),m,x,y,z);
    o.rotation.x=pi/2;return o;
  }
  function curve(g,m,p,r,n=12){
    const c=new THREE.CatmullRomCurve3(p.map(x=>new V(...x)));
    return mesh(g,new THREE.TubeGeometry(c,n,r,7,false),m);
  }
  function cast(g,m,points,depth,bevel,x=0,y=0,z=0){
    const path=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    path.closePath();
    const geom=new THREE.ExtrudeGeometry(path,{depth,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel,curveSegments:8});
    return mesh(g,geom,m,x,y,z-depth/2);
  }
  // The liner is removable. Its rolled edge sits just proud of the oak.
  lathe(shade,[[0,.119],[.219,.119],[.225,.137],[.271,.769],[.271,.8],[.261,.798],[.256,.774],[.212,.153],[0,.153]]);
  lathe(tin,[[.267,.737],[.274,.747],[.283,.773],[.285,.805],[.274,.822],[.262,.823],[.254,.813],[.252,.777],[.247,.713],[.235,.531]]);
  lathe(silver,[[.277,.81],[.28,.817],[.277,.825],[.27,.83],[.261,.83],[.254,.825],[.252,.815],[.256,.808],[.26,.808]]);
  // Rounded stave tops and a few tapered surface fibres on each split board.
  const pieces=18,dr=.044/.62;
  for(let i=0;i<pieces;i++){
    const g=group(2*pi*i/pieces);
    const geo=new RoundedBoxGeometry(.09,.631,.035,1,.005);
    const v=geo.attributes.position;
    for(let j=0;j<v.count;j++){
      const y=v.getY(j);
      v.setX(j,v.getX(j)*(1+y*.283)); v.setZ(j,v.getZ(j)+dr*y);
    }
    geo.computeVertexNormals();
    mesh(g,geo,wood[[0,1,0,2,1,0,1][i%7]],0,.472,.26);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.016+(sample()-.5)*.007,y=.254+sample()*.323;
      const len=.051+sample()*.135,side=.0018+sample()*.0022;
      const points=[];
      for(let k=0;k<5;k++){
        const yy=y+len*k*.25, xx=x*(1+(yy-.472)*.283)+.0022*Math.sin(i+j+k*1.4);
        const z=.278+dr*(yy-.472);
        points.push(xx,yy,z,xx+side*Math.sin(k*pi/4),yy,z);
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geo.setIndex([0,3,2,2,3,4,3,5,4,4,5,6,5,7,6,6,7,8]);
      geo.computeVertexNormals();
      mesh(g,geo,j===1?straw:rings);
    }
    for(const [y,r] of [[.207,.27],[.728,.309]]) rivet(g,0,y,r,.0095,i%3?gold:copper);
  }
  lathe(iron,[[0,.111],[.235,.111],[.248,.119],[.26,.138],[.261,.157],[.255,.166],[.25,.169]]);
  lathe(iron,[[.249,.149],[.267,.164],[.27,.233],[.264,.242],[.254,.245]]);
  lathe(lip,[[.249,.133],[.265,.143],[.267,.157],[.26,.162]]);
  lathe(lip,[[.256,.229],[.272,.232],[.272,.239],[.266,.244],[.251,.245]]);
  lathe(iron,[[.288,.689],[.302,.689],[.308,.699],[.312,.772],[.302,.787],[.274,.788]]);
  lathe(lip,[[.288,.687],[.302,.687],[.307,.692],[.307,.701],[.304,.704]]);
  lathe(blue,[[.303,.759],[.32,.766],[.324,.779],[.32,.796],[.307,.805],[.282,.805],[.271,.798]]);
  lathe(lip,[[.312,.783],[.325,.784],[.324,.793],[.318,.799],[.312,.796]]);
  lathe(gold,[[.307,.704],[.31,.705],[.31,.712],[.307,.714]]);
  // Splayed cast feet with a hollow sweep at the heel.
  const leg=[[.175,.126],[.22,.177],[.259,.159],[.251,.134],[.255,.104],[.28,.069],[.309,.049],[.315,.019],[.253,.019],[.25,.046],[.215,.076],[.182,.089]];
  for(let i=0;i<4;i++){
    const g=group(pi/4+i*pi/2);
    cast(g,iron,leg,.053,.006).rotation.y=-pi/2;
    box(g,lip,0,.018,.283,.083,.036,.086,.009);
    box(g,iron,0,.147,.244,.09,.099,.044,.008);
    rivet(g,0,.155,.267,.014,copper);
  }
  // Brackets fork out to support the barrel-vaulted rain hood.
  for(const k of [-1,1]){
    const g=group(k*pi/2);
    const arm=[[-.069,.712],[-.049,.865],[-.082,.906],[-.197,.959],[-.239,.963],[-.239,.991],[.239,.991],[.239,.963],[.197,.959],[.082,.906],[.049,.865],[.069,.712]];
    cast(g,iron,arm,.034,.005,0,0,.305);
    box(g,blue,0,.833,.324,.079,.17,.02,.007);
    face(g,lip,0,.858,.334,.063,.019,20);
    face(g,iron,0,.858,.347,.051,.018,20);
    face(g,gold,0,.858,.362,.028,.018,8);
    rivet(g,0,.858,.373,.014,copper);
    for(const s of [-1,1]){
      rivet(g,.043*s,.74,.33,.01);
      rivet(g,.192*s,.978,.323,.01);
    }
  }
  function arch(m,rise,half,thick,depth,z,baseline,b=.003){
    const pts=[];
    for(const dy of [0,-thick]){
      for(let j=0;j<=20;j++){
        const u=(dy===0?j:20-j)/10-1;
        pts.push([u*half,baseline+rise*(1-u*u)+dy]);
      }
    }
    return cast(root,m,pts,depth,b,0,0,z);
  }
  arch(blue,.143,.362,.032,.526,0,1.007,.006);
  for(const z of [-.266,.266]){
    arch(iron,.143,.37,.052,.023,z,1.014);
    arch(gold,.143,.356,.008,.005,z*1.055,1.001,.0014);
  }
  for(const s of [-1,1]){
    box(root,lip,.356*s,.989,0,.029,.059,.548,.008);
    for(const x of [.129,.27]){
      const h=1.148-.143*(x/.362)**2;
      box(root,lip,x*s,h,0,.015,.016,.512,.006);
    }
  }
  // Civic oak leaf stamped into the enamel medallion.
  const badge=group(0);
  box(badge,iron,0,.496,.286,.087,.191,.023,.009);
  face(badge,iron,0,.496,.294,.109,.027,32);
  face(badge,gold,0,.496,.312,.095,.013,32);
  face(badge,blue,0,.496,.321,.084,.01,32);
  const leaf=[[-.022,-.037],[-.044,-.018],[-.038,-.011],[-.051,.012],[-.031,.009],[-.031,.04],[-.016,.032],[.001,.067],[.018,.032],[.032,.039],[.031,.01],[.049,.014],[.038,-.01],[.044,-.018],[.022,-.037],[.005,-.041],[.005,-.061],[-.004,-.061],[-.004,-.041]];
  cast(badge,gold,leaf,.006,.0016,0,.495,.33);
  curve(badge,copper,[[0,.459,.335],[.001,.502,.335],[.001,.531,.335]],.002,4);
  for(const s of [-1,1]) rivet(badge,.071*s,.496,.327,.0055,gold);
  // Folded and discarded waste paper remains below the rolled rim.
  for(let i=0;i<12;i++){
    const a=i*2.4,r=i<3?.063:.162;
    const ball=new THREE.IcosahedronGeometry(.079,1),pos=ball.attributes.position;
    for(let n=0;n<pos.count;n++){
      const v=new V().fromBufferAttribute(pos,n);
      v.multiplyScalar(.91+.18*Math.sin(v.x*131+v.z*91+v.y*47+i));
      pos.setXYZ(n,v.x,v.y,v.z);
    }
    ball.computeVertexNormals();
    const o=mesh(root,ball,[ochre,paper,print][i%3],r*Math.sin(a),.669+sample()*.077,r*Math.cos(a));
    o.rotation.y=a;
    o.scale.y=.66+sample()*.5;
  }
  const page=group(-.34);
  page.position.set(.033,.785,.064);
  page.rotation.x=-.28;
  box(page,print,0,0,0,.184,.149,.01,.004);
  box(page,ink,0,.046,.006,.143,.013,.003,.001);
  for(let i=0;i<4;i++) for(const s of [-1,1]){
    box(page,ink,.039*s,.024-.013*i,.006,.062,.004,.002,.0008);
  }
  const fold=box(page,paper,0,.037,-.058,.184,.129,.011,.003);
  fold.rotation.x=1.01;
  return root;
}
