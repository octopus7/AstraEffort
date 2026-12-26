import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Coal range with a warming shelf, four lift-out plates and a copper water jacket.
export const view = [.64,.51,1];
export function createProp() {
  const range=new THREE.Group(), pi=Math.PI;
  range.name='Enamelled kitchen range';
  function material(name,color,metalness=.47,roughness=.43){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const enamel=material('Clotted cream enamel',0xf0deb2,.22,.32);
  const shade=material('Age toned ivory',0xbba881,.31,.5);
  const teal=material('Juniper enamel',0x205452,.32,.31);
  const raised=material('Glazed green edge',0x37736c,.33,.35);
  const iron=material('Blued iron casting',0x303a41,.57,.49);
  const steel=material('Scoured iron edges',0x748189,.69,.41);
  const hob=material('Seasoned cook surface',0x495056,.55,.59);
  const soot=material('Blackened crevices',0x161c20,.35,.64);
  const copper=material('Hammered copper jacket',0xaf5a37,.66,.4);
  const darkCopper=material('Heat toned copper',0x793e29,.54,.53);
  const gold=material('Aged brass trim',0xc18a42,.75,.37);
  const brass=material('Bright brass fittings',0xedbb65,.73,.3);
  const red=material('Oxide red gauge needle',0xa23221,.16,.53);
  const glass=material('Clouded gauge glass',0x90b9ad,.37,.17);
  function mesh(g,m,x,y,z) {
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);range.add(o);return o;
  }
  function block(x,y,z,w,h,d,m,r=.008) {
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function pin(a,b,r,m,r2=r,n=12){
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b);
    const o=mesh(new THREE.CylinderGeometry(r2,r,p.distanceTo(q),n),m,0,0,0);
    o.position.addVectors(p,q).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),q.sub(p).normalize());return o;
  }
  function cap(x,y,z,r,m,sy=1,sz=.64){
    const o=mesh(new THREE.SphereGeometry(r,10,6),m,x,y,z);o.scale.set(1,sy,sz);return o;
  }
  function band(x,y,z,r,t,m,flat=false,n=30){
    const o=mesh(new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
    if(flat)o.rotation.x=pi/2;return o;
  }
  function swept(points,t,m,n=16) {
    const c=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));
    return mesh(new THREE.TubeGeometry(c,n,t,8),m,0,0,0);
  }
  function press(points,z,d,m,b=.004) {
    const s=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    return mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,
      bevelThickness:b,bevelSegments:1}),m,0,0,z);
  }
  function knob(x,y,z) {
    pin([x,y,z],[x,y,z+.024],.018,gold,.01);
    pin([x,y,z+.022],[x,y,z+.042],.012,brass,.022);
    cap(x,y,z+.043,.022,brass,1,.42);
  }
  function pull(x,y,z,w,m,r=.016) {
    pin([x-w/2,y,z+.05],[x+w/2,y,z+.05],r,m,r,16);
    for(const s of [-1,1]){
      const u=x+s*w/2;
      pin([u,y,z],[u,y,z+.049],r*1.24,gold,r*.75);
      pin([u-s*.013,y,z+.05],[u+s*.012,y,z+.05],r*1.14,brass);
      cap(u+s*.013,y,z+.05,r*.91,gold,1,1);
    }
  }
  // Splayed cast feet under a moulded iron skirt.
  for(const s of [-1,1])for(const k of [-1,1]) {
    const z=k*.259;
    press([[.39*s,.161],[.422*s,.104],[.458*s,.085],[.489*s,.02],
      [.545*s,.02],[.523*s,.109],[.533*s,.161]],z-.036,.072,teal,.009);
    block(.515*s,.016,z,.096,.032,.104,iron,.012);
    block(.514*s,.034,z,.078,.011,.09,steel,.005);
    pin([.47*s,.141,z+k*.044],[.512*s,.041,z+k*.044],.012,raised,.006);
    cap(.472*s,.134,z+k*.047,.012,gold);
  }
  block(0,.162,0,1.122,.058,.654,iron,.019);
  block(0,.187,0,1.13,.014,.66,steel,.006);
  block(0,.209,0,1.101,.038,.63,teal,.011);
  block(-.092,.484,0,.896,.535,.605,teal,.017);
  block(-.093,.484,.304,.867,.52,.029,iron);
  block(-.092,.485,-.303,.853,.48,.026,hob,.014);
  for(let i=0;i<7;i++)block(-.385+i*.098,.485,-.319,.022,.424,.018,iron);
  for(const x of [-.525,-.146,.34]) {
    block(x,.486,.319,.039,.517,.037,teal,.011);
    block(x,.484,.338,.009,.492,.007,raised,.003);
    for(const y of [.245,.723])cap(x,y,.342,.009,gold);
  }
  block(-.542,.489,0,.025,.483,.528,raised);
  block(-.557,.489,0,.013,.444,.493,teal);
  for(let i=0;i<5;i++)block(-.564,.568,-.16+.08*i,.012,.192,.026,iron);
  // The left hand firebox has a top charging door and a lower sliding air register.
  const fire=-.336;
  for(const [y,h] of [[.608,.247],[.348,.21]]){
    block(fire,y,.326,.335,h,.032,soot,.014);
    block(fire,y,.346,.322,h-.015,.031,steel,.013);
    block(fire,y,.36,.309,h-.028,.022,iron,.012);
    for(const t of [-1,1]) {
      const v=y+h*.263*t;
      block(-.482,v,.37,.087,.038,.022,hob);
      pin([-.506,v-.034,.374],[-.506,v+.034,.374],.013,steel);
      cap(-.506,v+.034,.374,.012,gold,.62,1);
      cap(-.456,v,.383,.007,brass);
    }
    pin([-.2,y,.37],[-.2,y,.422],.019,gold,.012);
    pin([-.2,y,.42],[-.254,y+.02,.42],.009,brass);
    pin([-.244,y+.016,.42],[-.316,y+.042,.42],.014,teal,.018,16);
    cap(-.32,y+.043,.42,.015,brass,1,1);
  }
  block(-.354,.607,.375,.23,.154,.017,teal);
  block(-.354,.609,.385,.207,.132,.013,raised);
  block(-.354,.609,.391,.194,.119,.011,teal);
  // Cast sunburst air wheel and its dark slots.
  const wheel=-.378;
  pin([wheel,.61,.391],[wheel,.61,.4],.051,soot,.051,32);
  band(wheel,.61,.4,.051,.005,gold);
  for(let i=0;i<6;i++){
    const a=pi*i/3+.26;
    pin([wheel,.61,.403],[wheel+.047*Math.cos(a),.61+.047*Math.sin(a),.403],.009,hob,.006,8);
  }
  cap(wheel,.61,.41,.016,brass);
  for(let i=0;i<7;i++){
    const x=-.436+i*.026;
    block(x,.343,.375,.014,.081,.014,soot,.006);
  }
  for(const y of [.29,.396])block(-.356,y,.384,.205,.011,.018,steel,.005);
  // Cream drop-down oven door and a smaller warming drawer.
  const oven=.098;
  for(const [y,h] of [[.552,.367],[.292,.115]]){
    block(oven,y,.334,.434,h,.038,soot,.016);
    block(oven,y,.356,.418,h-.016,.033,shade,.013);
    block(oven,y,.367,.409,h-.026,.032,enamel,.014);
    if(y>.4) {
      block(oven,y,.386,.363,.278,.013,gold,.006);
      block(oven,y,.391,.355,.27,.011,enamel,.005);
      for(const t of [-1,1]){
        const x=oven+.139*t;
        block(x,.393,.394,.055,.068,.016,steel);
        cap(x,.411,.405,.008,gold);
        pin([x-.045,.367,.405],[x+.045,.367,.405],.013,iron);
        pin([x-.035,.367,.405],[x+.035,.367,.405],.016,steel);
      }
    }
  }
  pull(oven,.644,.394,.255,teal);
  pull(oven,.292,.383,.153,teal,.012);
  const dy=.52;
  pin([oven,dy,.397],[oven,dy,.412],.075,iron,.07,36);
  pin([oven,dy,.412],[oven,dy,.417],.061,enamel,.061,32);
  band(oven,dy,.419,.064,.006,brass);
  for(let i=-6;i<=6;i++) {
    const a=i*.355;
    block(oven+.048*Math.sin(a),dy+.048*Math.cos(a),.42,.003,i%2?.008:.015,.002,
      i>3?red:iron,0).rotation.z=-a;
  }
  pin([oven-.013,dy-.01,.423],[oven+.033,dy+.026,.423],.004,red,.001,6);
  cap(oven,dy,.425,.007,hob);
  // Integrated hot-water reservoir. Its upper seam and bottom drain are exposed.
  const tank=.449;
  block(tank,.485,0,.194,.53,.596,darkCopper,.027);
  block(tank,.49,.002,.207,.485,.598,copper,.031);
  for(const y of [.276,.69])block(tank,y,0,.216,.028,.616,gold,.012);
  for(const z of [-.221,.221])block(.552,.486,z,.009,.385,.012,darkCopper,.004);
  for(const y of [.301,.424,.546,.668])for(const z of [-.221,.221])cap(.559,y,z,.008,brass);
  block(tank,.494,.304,.137,.299,.019,darkCopper);
  block(tank,.496,.316,.117,.28,.012,copper);
  for(const y of [.495,.621]){
    pin([tank,y,.322],[tank,y,.355],.017,gold);
    pin([tank,y-.013,.353],[tank,y+.013,.353],.016,brass);
  }
  pin([tank,.501,.353],[tank,.579,.353],.01,glass);
  pin([tank,.579,.353],[tank,.621,.353],.01,enamel);
  for(const s of [-1,1])pin([tank+s*.015,.497,.35],[tank+s*.015,.621,.35],.002,gold,.002,6);
  pin([tank,.402,.32],[tank,.402,.362],.041,gold,.03,16);
  swept([[tank,.402,.34],[tank,.402,.406],[tank,.4,.44],[tank,.388,.463],[tank,.355,.467]],.016,brass);
  pin([tank,.344,.467],[tank,.361,.467],.02,gold);
  pin([tank,.345,.467],[tank,.34,.467],.012,soot);
  pin([tank,.381,.399],[tank,.441,.399],.022,gold,.017);
  pin([tank,.44,.399],[tank,.477,.399],.008,brass);
  pin([tank-.041,.478,.399],[tank+.041,.478,.399],.012,brass);
  // Raised cooktop edges, lift keys and iron hot-plate rings.
  block(0,.752,0,1.149,.056,.68,iron,.016);
  block(0,.78,0,1.178,.02,.702,steel,.008);
  block(0,.798,0,1.196,.033,.716,iron,.013);
  block(-.107,.814,0,.931,.013,.682,hob,.006);
  for(const x of [-.34,.113])for(const z of [-.152,.153]){
    const r=(z<0?.126:.144)*(x<0?1:.91);
    pin([x,.82,z],[x,.823,z],r,soot,r,40);
    for(const [s,m,lift] of [[.95,steel,0],[.89,iron,.002],[.67,hob,.004],[.44,iron,.006]]){
      const a=r*s;
      pin([x,.823+lift,z],[x,.825+lift,z],a,m,a,36);
    }
    block(x,.832,z+.023,.043,.003,.012,soot,.001);
  }
  block(tank+.012,.819,0,.205,.018,.672,darkCopper);
  block(tank+.012,.831,0,.187,.017,.649,copper);
  block(tank+.012,.844,0,.158,.011,.614,gold);
  block(tank+.012,.85,0,.14,.011,.601,copper);
  for(const z of [-.218,.218]){
    pin([.541,.847,z-.041],[.541,.847,z+.041],.009,gold);
    cap(.541,.847,z+.042,.008,brass);
  }
  for(const z of [-.064,.064])pin([.46,.851,z],[.46,.894,z],.014,gold,.009);
  pin([.46,.894,-.08],[.46,.894,.08],.015,teal);
  for(const x of [-.54,.327,.54])pin([x,.759,.329],[x,.759,.447],.021,gold,.014);
  pin([-.58,.759,.443],[.58,.759,.443],.014,brass,.014,20);
  for(const x of [-.58,.58])cap(x,.759,.443,.022,gold,1,1);
  // Rear gallery follows a scalloped casting with a floral enamel insert.
  const crest=[[0,1.217],[.094,1.21],[.15,1.186],[.201,1.153],[.27,1.135],
    [.422,1.135],[.462,1.155],[.494,1.155],[.524,1.121],[.524,.821]];
  const outline=crest.slice(1).reverse().map(([x,y])=>[-x,y]).concat(crest);
  press(outline,-.348,.052,teal,.01);
  press(outline.map(([x,y])=>[x*.956,.855+(y-.821)*.843]),-.294,.011,gold);
  press(outline.map(([x,y])=>[x*.938,.866+(y-.821)*.797]),-.282,.012,enamel);
  block(0,.867,-.291,1.103,.053,.089,iron,.012);
  block(0,.896,-.268,1.075,.014,.044,steel,.006);
  block(0,1.055,-.233,1.12,.033,.216,iron,.013);
  block(0,1.074,-.231,1.119,.012,.218,steel,.006);
  for(const s of [-1,1]){
    const x=s*.445;
    swept([[x,.893,-.25],[x,.954,-.243],[x,1.004,-.206],[x,1.048,-.141]],.016,teal);
    pin([x,1.041,-.266],[x,.9,-.263],.023,teal);
    for(const y of [.918,1.026]) cap(x,y,-.242,.01,gold);
    for(let i=0;i<3;i++){
      const px=(.063+.05*i)*s;
      const leaf=cap(px,1.136-i*.013,-.267,.016,raised,2.02,.33);
      leaf.rotation.z=-(1+i*.13)*s;
    }
    for(const x of [.163,.306]){
      cap(x*s,.97,-.268,.011,gold,1,.51);
    }
  }
  cap(0,1.149,-.265,.022,teal,1.3,.46);
  knob(0,.968,-.268);
  // Smoke outlet and vertical flue sit behind the gallery.
  const pipeX=-.278,pipeZ=-.432;
  pin([pipeX,.639,-.277],[pipeX,.639,pipeZ],.087,iron,.083,28);
  mesh(new THREE.LatheGeometry([[0,.557],[.082,.557],[.082,1.26],[.075,1.26],
    [.075,.635],[0,.635]].map(v=>new THREE.Vector2(...v)),32),iron,pipeX,0,pipeZ);
  for(const y of [.605,.795,1.232])band(pipeX,y,pipeZ,.082,.006,steel,true);
  band(pipeX,1.26,pipeZ,.081,.005,hob,true);
  return range;
}
