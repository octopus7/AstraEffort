import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const pi = Math.PI, tau = 2*pi, {cos, sin} = Math;
const v = (x,y,z)=>new THREE.Vector3(x,y,z);
export const view=[0.87,0.43,1];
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

  const deep=mat('Graphite iron',0x293f45,.53,.46);
  const body=mat('Ocean green japanned iron',0x216764,.39,.36);
  const lip=mat('Seafoam cast borders',0x548d7d,.48,.39);
  const brass=mat('Brushed gold brass',0xe1a85a,.7,.33);
  const bronze=mat('Old bronze bushes',0x935832,.61,.39);
  const steel=mat('Chilled steel roller',0xb1b9b0,.65,.32);
  const groove=mat('Dull steel flutes',0x59656a,.57,.44);
  const shadow=mat('Throat lining',0x342e28,.07,.83);
  const red=mat('Carmine flywheel',0x9e362a,.46,.36);
  const redlip=mat('Flywheel lip highlight',0xc45836,.47,.34);
  const leather=mat('Oxhide belt',0x693f2a,.03,.78);
  const cream=mat('Warm ivory pinstripe',0xe2c288,.36,.43);
  const oak=mat('Oiled oak rails',0x975331,.13,.52);
  const planks=[0xc77e40,0xcc8445,0xb77037,0xd79750].map((c,i)=>mat('Honey oak '+(i+1),c,.08,.62));
  const wheat=[0xd39945,0xe7af5a,0xeac579,0xb78033].map((c,i)=>mat('Wheat grain '+(i+1),c,.05,.69));
  let seed=268;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  function casting(m,path,p,d,b,parent){
    return add(new THREE.ExtrudeGeometry(path,{depth:d,bevelEnabled:true,
      bevelSegments:1,bevelThickness:b,bevelSize:b,curveSegments:7}),m,p,parent);
  }
  // Open cheeks leave clearance for the flared flour spout.
  for(const k of [-1,1]){
    const cheek=group([k*.65,0,0]);cheek.rotation.y=k*pi/2;
    const s=new THREE.Shape();
    s.moveTo(-.472,.096);s.lineTo(-.412,.744);
    s.lineTo(-.456,.807);s.lineTo(-.456,1.342);s.lineTo(-.39,1.426);
    s.lineTo(.39,1.426);s.lineTo(.456,1.342);s.lineTo(.456,.807);
    s.lineTo(.412,.744);s.lineTo(.472,.096);s.lineTo(.293,.096);
    s.lineTo(.25,.456);s.bezierCurveTo(.226,.72,-.226,.72,-.25,.456);
    s.lineTo(-.293,.096);s.closePath();
    casting(body,s,[0,0,-.064],.128,.018,cheek);
    block(lip,[0,.777,0],.99,.085,.227,.02,cheek);
    block(deep,[0,1.37,0],.988,.115,.216,.023,cheek);
    for(const sign of [-1,1]){
      block(deep,[sign*.383,.043,0],.379,.086,.307,.017,cheek);
      block(lip,[sign*.383,.107,0],.268,.059,.236,.014,cheek);
      block(deep,[sign*.365,.413,.082],.092,.493,.021,.01,cheek).rotation.z=sign*.106;
      block(lip,[sign*.365,.412,.093],.044,.436,.024,.008,cheek).rotation.z=sign*.106;
      const bearing=group([sign*.204,1.093,.09],cheek);
      block(deep,[0,0,0],.362,.318,.171,.034,bearing);
      block(lip,[0,.144,.012],.362,.079,.18,.012,bearing);
      disk(brass,[0,0,.095],.126,.103,24,bearing,'z');
      disk(bronze,[0,0,.152],.101,.075,24,bearing,'z');
      for(const x of [-.124,.124]){
        disk(brass,[x,.203,.023],.031,.059,6,bearing);
        disk(steel,[x,-.139,.023],.022,.111,8,bearing);
      }
      for(const z of [-.105,.105])disk(brass,[sign*.512,.086,z],.033,.047,6,cheek);
      rod(lip,[sign*.39,.162,.069],[sign*.327,.668,.069],.023,8,cheek);
    }
  }

  // Counter-rotating chilled rolls, cut with narrow longitudinal flutes.
  for(const sign of [-1,1]){
    const z=sign*.204;
    disk(groove,[0,1.093,z],.065,1.947,20,root,'x');
    disk(steel,[0,1.093,z],.20,1.19,36,root,'x');
    radial(32,(s,c)=>disk(groove,[0,1.093+.197*c,z+.197*s],.009,1.17,5,root,'x'));
    for(const k of [-1,1]){
      disk(bronze,[k*.541,1.093,z],.206,.048,32,root,'x');
      disk(brass,[k*.506,1.093,z],.201,.014,32,root,'x');
    }
  }
  block(shadow,[0,.896,0],1.154,.211,.714,.021);
  block(deep,[0,.803,0],1.33,.119,.876,.025);
  block(lip,[0,1.453,0],1.576,.088,1.034,.02);
  block(body,[0,1.526,0],1.482,.108,.947,.023);
  block(shadow,[0,1.342,0],1.153,.108,.437,.016);
  // Hinged front guard and two roll spacing adjusters.
  for(const k of [-1,1]){
    block(body,[0,1.337,.393*k],1.209,.142,.104,.012);
    block(brass,[0,1.301,.446*k],1.018,.012,.013);
    block(body,[0,.827,.458*k],1.271,.217,.123,.028);
    block(deep,[0,.828,.519*k],.933,.142,.024,.012);
    block(lip,[0,.828,.533*k],.864,.097,.022,.009);
    for(const x of [-.551,.551]){
      disk(brass,[x,.831,.527*k],.042,.051,6,root,'z');
      disk(brass,[x,1.363,.451*k],.035,.029,6,root,'z');
    }
    for(const x of [-.639,.639]){
      block(lip,[x,1.091,.463*k],.185,.276,.084,.022);
      disk(bronze,[x,1.093,.531*k],.084,.117,12,root,'z');
      disk(brass,[x,1.093,.611*k],.057,.09,6,root,'z');
      disk(steel,[x,1.093,.661*k],.035,.029,12,root,'z');
    }
  }
  for(const x of [-.39,.39]){
    block(deep,[x,.828,.556],.11,.081,.043,.011);
    disk(brass,[x,.828,.588],.031,.037,6,root,'z');
  }
  disk(bronze,[0,.829,.566],.086,.083,20,root,'z');
  disk(brass,[0,.829,.649],.038,.125,12,root,'z');
  ring(red,[0,.829,.697],.153,.022,28,root,'z');
  radial(4,(s,c)=>rod(red,[0,.829,.675],[s*.153,.829+c*.153,.697],.017,7),pi/4);
  disk(brass,[0,.829,.713],.042,.044,6,root,'z');
  // Sheet-metal collection funnel with folded oak chute and open discharge.
  const bin=turn(body,[[.37,.373],[.38,.434],[.537,.591],[.642,.766],[0,.766]],[],8);
  bin.scale.z=.611;bin.rotation.y=pi/8;
  const chute=group([0,.435,.181]);chute.rotation.x=.439;
  block(oak,[0,-.04,.331],.643,.077,.886,.012,chute);
  block(steel,[0,0,.334],.561,.018,.879,.006,chute);
  for(const k of [-1,1]){
    block(planks[0],[k*.3,.067,.331],.068,.184,.91,.012,chute);
    block(oak,[k*.3,.16,.331],.07,.027,.938,.007,chute);
    block(brass,[k*.3,.063,.781],.074,.209,.029,.008,chute);
    for(const z of [.146,.717])disk(bronze,[k*.338,.062,z],.026,.022,6,chute,'x');
  }
  block(deep,[0,-.064,.687],.694,.084,.065,.01,chute);
  block(brass,[0,-.027,.781],.685,.066,.035,.01,chute);
  block(shadow,[0,.061,.089],.543,.146,.076,.008,chute);
  disk(deep,[0,.221,-.349],.036,1.342,12,root,'x');

  // Cast S-spokes carry a wide, leather-faced belt wheel.
  const wheel=group([1.008,1.093,-.204]);wheel.rotation.y=pi/2;
  turn(red,[[.496,-.075],[.581,-.075],[.594,-.063],[.594,.063],[.583,.075],
    [.496,.075],[.485,.067],[.485,-.067],[.496,-.075]],[],48,wheel).rotation.x=pi/2;
  turn(leather,[[.589,-.061],[.602,-.058],[.602,.058],[.589,.061]],[],52,wheel).rotation.x=pi/2;
  ring(cream,[0,0,.077],.558,.009,48,wheel,'z');
  ring(redlip,[0,0,.071],.493,.013,48,wheel,'z');
  radial(6,(s,c,a)=>{
    const spoke=new THREE.Shape();
    spoke.moveTo(-.057,.079);spoke.bezierCurveTo(-.06,.286,.145,.349,.044,.509);
    spoke.lineTo(.124,.509);spoke.bezierCurveTo(.206,.322,.04,.248,.049,.079);spoke.closePath();
    casting(red,spoke,[0,0,-.035],.07,.008,wheel).rotation.z=a;
    disk(brass,[.519*s,.519*c,.081],.018,.019,6,wheel,'z');
  },-.16);
  disk(red,[0,0,0],.143,.201,28,wheel,'z');
  disk(brass,[0,0,.104],.114,.067,28,wheel,'z');
  disk(deep,[0,0,.146],.085,.049,10,wheel,'z');
  disk(steel,[0,0,.18],.052,.033,6,wheel,'z');
  disk(red,[0,0,-.101],.112,.093,20,wheel,'z');
  // Matched spur pinions couple both ends of the rollers.
  for(const k of [-1,1]){
    const gear=group([-.994,1.093,k*.204]);gear.rotation.y=-pi/2;
    disk(bronze,[0,0,0],.191,.099,36,gear,'z');
    disk(deep,[0,0,.049],.154,.02,30,gear,'z');
    ring(brass,[0,0,.054],.149,.008,28,gear,'z');
    disk(brass,[0,0,.066],.086,.05,16,gear,'z');
    disk(steel,[0,0,.098],.049,.036,6,gear,'z');
    radial(18,(s,c,a)=>block(groove,[.203*s,.203*c,0],.031,.044,.095,0,gear).rotation.z=-a,k>0?0:pi/18);
    radial(6,(s,c)=>disk(bronze,[.115*s,.115*c,.062],.019,.012,8,gear,'z'));
  }

  // Four flared panels of tongue-and-groove oak, with iron edge straps.
  block(oak,[0,1.612,0],1.218,.123,.613,.021);
  block(brass,[0,1.578,0],1.24,.021,.623,.008);
  const bot=1.647,top=2.167;
  for(let i=0;i<4;i++){
    const long=i%2===0;
    const side=group([0,0,0]);side.rotation.y=i*pi/2;
    const w1=long?.593:.253,w2=long?.859:.549;
    const z1=long?.258:.563,z2=long?.549:.841;
    const count=long?7:5;
    for(let j=0;j<count;j++){
      const g=new THREE.BoxGeometry(1,1,.052);
      const p=g.attributes.position;
      for(let k=0;k<p.count;k++){
        const hi=p.getY(k)>0;
        const u=(j+.5+p.getX(k)*.982)/count;
        p.setXYZ(k,(u*2-1)*(hi?w2:w1),hi?top:bot,p.getZ(k)+(hi?z2:z1));
      }
      g.computeVertexNormals();add(g,planks[(j*7+i*3)%4],[],side);
    }
    block(oak,[0,top,z2],2*w2+.12,.094,.113,.014,side);
    block(planks[3],[0,top+.047,z2],2*w2+.113,.021,.114,.005,side);
    block(brass,[0,top-.023,z2+.058],2*w2+.057,.014,.012,0,side);
    for(const k of [-1,1]){
      const strap=group([k*(w1+w2)*.396,(top+bot)*.5,(z1+z2)*.5+.041],side);
      const axis=v(k*.792*(w2-w1),top-bot,z2-z1);
      strap.quaternion.setFromUnitVectors(v(0,1,0),axis.clone().normalize());
      block(deep,[0,0,0],.069,axis.length()-.002,.032,.006,strap);
      for(const y of [-.26,-.012,.224])disk(brass,[0,y,.019],.018,.019,6,strap,'z');
      block(body,[k*(w2-.035),top,z2+.037],.125,.102,.058,.009,side);
      disk(brass,[k*(w2-.035),top,z2+.075],.023,.022,6,side,'z');
    }
  }
  // Sliding feed gate with a sheaf relief cast into its pull.
  const gate=group([0,1.893,.439]);gate.rotation.x=.511;
  block(deep,[0,0,0],.223,.519,.041,.018,gate);
  block(body,[0,0,.024],.161,.489,.036,.014,gate);
  for(const k of [-1,1]){
    block(brass,[.095*k,.009,.023],.012,.473,.018,0,gate);
    for(let i=0;i<3;i++){
      const husk=ball(brass,[k*.029,-.013+i*.047,.043],.024,8,gate);
      husk.rotation.z=-k*.738;
      husk.scale.set(.71,1.67,.65);
    }
  }
  block(brass,[0,.005,.043],.012,.229,.013,0,gate);
  ball(brass,[0,.131,.045],.019,8,gate).scale.y=1.82;
  disk(bronze,[0,-.158,.067],.045,.091,16,gate,'z');
  disk(brass,[0,-.158,.128],.027,.256,14,gate,'x');
  for(const x of [-.133,.133])ball(brass,[x,-.158,.128],.032,9,gate);
  // Mounded wheat, with individual kernels to catch the light in close view.
  function grainHeight(x,z){
    return 2.127+.176*Math.max(0,1-(x/.8)**2-(z/.495)**2)+.008*cos(22*z)*sin(26*x);
  }
  const mound=new THREE.PlaneGeometry(1.598,.99,24,18);
  mound.rotateX(-pi/2);
  const pos=mound.attributes.position;
  for(let i=0;i<pos.count;i++){
    pos.setY(i,grainHeight(pos.getX(i),pos.getZ(i))-.009*rand());
  }
  mound.computeVertexNormals();add(mound,wheat[0]);
  for(let i=0;i<245;i++){
    const x=(rand()-.5)*1.564,z=(rand()-.5)*.948;
    const kernel=add(new THREE.IcosahedronGeometry(1,0),wheat[i%4],[x,grainHeight(x,z),z]);
    kernel.scale.set(.023+rand()*.016,.009+rand()*.007,.013+rand()*.008);
    kernel.rotation.set(rand()*.27,rand()*pi,rand()*.48-.24);
  }
  return finish();
}
