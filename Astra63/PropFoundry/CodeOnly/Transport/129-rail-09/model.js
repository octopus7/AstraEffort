import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Six-wheel coal and water tender. Gauge 1.435 m. +X faces the fireman,
// -X faces the train. The wheel treads touch Y=0 at Z=±.755 m.
export const view = [-.79, .57, 1];

export function createProp(){
  const tender = new THREE.Group();
  tender.name = 'Crimson lake • six wheel tender';
  const V=THREE.Vector3,pi=Math.PI, pair=[-1,1], groups=new Map();
  const paint=(name,color,metalness=.36,roughness=.47)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const lake=paint('Crimson lake water tank',0x903332,.33,.36);
  const lip=paint('Lacquered coaming',0xab463a,.38,.36);
  const seam=paint('Maroon lap plates',0x69272a,.41,.38);
  const burgundy=paint('Oxblood frame paint',0x4b2225);
  const gilt=paint('Straw lining',0xf6c579,.42,.37);
  const crimson=paint('Red oxide buffer plank',0xb73624);
  const wood=paint('Seasoned oak coal boards',0xa66839,.04,.71);
  const lightOak=paint('Scraped oak edges',0xc68b52,.06,.64);
  const brown=paint('Sooted board grain',0x66371c,.05,.72);
  const black=paint('Pitch blacking',0x212731,.48,.53);
  const iron=paint('Riveted cast iron',0x38404a,.54,.44);
  const graphite=paint('Hardened spring steel',0x535e68,.62,.44);
  const steel=paint('Rubbed steel',0x99a6af,.72,.32);
  const cu=paint('Aged copper',0xaa5d37,.68,.36);
  const brass=paint('Brass hardware',0xdda454,.72,.33);
  const coal=paint('Fractured anthracite',0x292c34,.36,.5);
  const dust=paint('Sifted coal dust',0x191c24,.05,.91);
  let state=879821;
  function rand(){ state=(1664525*state+1013904223)>>>0; return state/4294967296; }

  function place(geom,m,x,y,z,variation=1) {
    const g=geom.index ? geom.toNonIndexed() : geom;
    g.translate(x,y,z);
    const a=g.attributes.position;
    const shades=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      const v=a.getY(i),u=a.getX(i);
      const shade=variation*(.95+.03*Math.cos(v*22+u*6)+.03*Math.sin(u*17-v*3)-.23*Math.max(1-v*.8,0));
      shades[3*i]=shade; shades[3*i+1]=shade; shades[3*i+2]=shade*(.92+.05*Math.min(v,2));
    }
    g.setAttribute('color',new THREE.BufferAttribute(shades,3));
    if(!groups.has(m)) groups.set(m,[]);
    groups.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,r=0,a=0,v=1){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(a)g.rotateZ(a);
    place(g,m,x,y,z,v);
  }
  function disc(m,x,y,z,r,h,axis='z',n=16) {
    const g=new THREE.CylinderGeometry(r,r,h,n);
    if(axis==='x')g.rotateZ(-pi*.5);
    if(axis==='z')g.rotateX(pi*.5);
    place(g,m,x,y,z);
  }
  function stud(m,x,y,z,r=.022,axis='z'){
    disc(m,x,y,z,r,r*.84,axis,6);
  }
  function annulus(m,x,y,z,r,R,len,axis='z',n=32){
    const p=[[r,-len/2],[R,-len/2],[R,len/2],[r,len/2],[r,-len/2]];
    const g=new THREE.LatheGeometry(p.map(([a,b])=>new THREE.Vector2(a,b)),n).toNonIndexed();
    g.computeVertexNormals();
    if(axis==='z')g.rotateX(pi*.5);
    if(axis==='x')g.rotateZ(-pi*.5);
    place(g,m,x,y,z);
  }
  function bent(m,points,r,n=14) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    place(new THREE.TubeGeometry(path,n,r,8),m,0,0,0);
  }
  function slab(m,sh,d,h,axis='z') {
    const g=new THREE.ExtrudeGeometry(sh,{depth:h,curveSegments:5,bevelEnabled:false}).translate(0,0,-h*.5);
    if(axis==='z')place(g,m,0,0,d);
    else place(g.rotateY(pi*.5),m,d,0,0);
  }
  function stripe(x,y,z,w,h,r,t,m,axis='z') {
    // Re-entrant corners echo the hand-lined panels on an Edwardian carriage.
    const panel=(W,H,R)=>{
      const l=x-W*.5,b=y-H*.5,a=x+W*.5,c=y+H*.5;
      return new THREE.Shape().moveTo(l+R,b).lineTo(a-R,b).quadraticCurveTo(a-R,b+R,a,b+R)
        .lineTo(a,c-R).quadraticCurveTo(a-R,c-R,a-R,c).lineTo(l+R,c)
        .quadraticCurveTo(l+R,c-R,l,c-R).lineTo(l,b+R).quadraticCurveTo(l+R,b+R,l+R,b).closePath();
    };
    const sh=panel(w,h,r);
    sh.holes.push(panel(w-t*2,h-t*2,r));
    slab(m,sh,z,.009,axis);
  }
  // Riveted girder underframe, wheels, axle housings and equalising springs.
  box(black,0,.932,0,5.66,.306,1.194,.045);
  box(iron,0,1.111,0,5.88,.121,2.437,.015);
  box(black,0,1.184,0,5.915,.049,2.517,.014);
  for(const s of pair) {
    box(burgundy,0,.921,s*.954,5.714,.271,.117,.018);
    box(lake,0,1.061,s*1.212,5.791,.139,.077,.012);
    box(gilt,0,1.071,s*1.253,5.772,.02,.012);
    box(black,0,.781,s*.952,5.69,.066,.163);
    box(iron,0,.252,s*.623,4.899,.045,.061);
    for(const e of pair) {
      box(iron,e*2.386,.494,s*.625,.067,.522,.067,0,e*.174);
      stud(graphite,e*2.423,.252,s*.671,.033);
      disc(graphite,e*2.345,.714,s*.647,.047,.207);
    }
    for(const x of [-.84,.84]) {
      box(black,x,.752,s*.958,.26,.411,.14,.015);
      disc(graphite,x,.775,s*1.061,.087,.086);
      stud(steel,x,.775,s*1.123,.052);
    }
  }
  for(const x of [-1.703,0,1.703]) {
    disc(iron,x,.483,0,.092,1.983);
    for(const s of pair) {
      annulus(graphite,x,.483,.755*s,.409,.483,.155);
      annulus(steel,x,.483,.834*s,.432,.475,.022);
      annulus(black,x,.483,.755*s,.378,.43,.12);
      disc(iron,x,.483,.755*s,.144,.167);
      for(let j=0;j<10;j++){
        const a=j*pi*.2;
        box(iron,x+.249*Math.cos(a),.483+.249*Math.sin(a),.766*s,.286,.055,.077,0,a);
      }
      // Brake shoes nest closely against the front quarter of each tyre.
      box(black,x+.531,.459,.761*s,.091,.22,.147,.018,-.025);
      box(iron,x+.553,.588,.826*s,.058,.443,.062,0,-.119);
      box(iron,x+.516,.299,.796*s,.146,.051,.061,0,-1.129);
      disc(graphite,x+.501,.252,.719*s,.035,.253,'z',8);
      stud(graphite,x+.53,.471,.866*s,.042);

      for(const dx of pair) {
        box(iron,x+.184*dx,.573,.954*s,.064,.547,.151,.009);
        box(graphite,x+.184*dx,.565,1.031*s,.021,.453,.019);
        box(graphite,x+.588*dx,.836,1.087*s,.067,.312,.064,.008);
        disc(iron,x+.588*dx,.716,s*1.095,.061,.102);
        stud(steel,x+.588*dx,.716,s*1.153,.028);
        stud(iron,x+.588*dx,.942,s*1.129,.052);
      }
      box(iron,x,.31,.958*s,.472,.084,.182,.01);
      box(black,x,.507,1.011*s,.302,.33,.278,.024);
      box(graphite,x,.484,1.154*s,.242,.223,.064,.029);
      box(iron,x,.591,1.168*s,.288,.051,.093,.011);
      disc(iron,x,.481,1.195*s,.072,.038);
      stud(brass,x,.483,s*1.219,.043);
      for(let i=0;i<4;i++){
        const span=.584-.092*i;
        for(const dir of pair){
          box(i%2 ? graphite : iron,x+dir*span*.5,.818-.034*i-.062*span,1.09*s,
            span*1.017,.031,.106,0,-dir*.137);
        }
      }
      box(black,x,.759,1.099*s,.149,.198,.147,.013);
      box(graphite,x,.768,1.179*s,.113,.141,.021,.008);
      for(const dx of pair) stud(steel,x+.179*dx,.304,s*1.055,.025);
    }
  }

  // The water cistern has a lower filling deck behind the raised coal space.
  box(lake,-.214,1.859,0,5.18,1.308,2.372,.078);
  box(seam,-.212,1.259,0,5.203,.116,2.41,.022);
  box(seam,-.214,2.469,0,5.204,.109,2.405,.022);
  box(lip,-.215,2.514,0,5.256,.077,2.463,.023);
  box(iron,-.217,2.549,0,5.199,.039,2.393,.012);
  box(dust,.294,2.584,0,3.794,.12,2.143,.039);
  for(const s of pair) {
    stripe(-.213,1.859,s*1.188,4.958,1.04,.143,.055,burgundy);
    stripe(-.213,1.859,s*1.195,4.902,.983,.143,.016,gilt);
    stripe(-.213,1.859,s*1.201,4.782,.864,.12,.012,lip);
    for(let i=0;i<19;i++){
      stud(lip,-2.678+i*.274,1.255,s*1.209,.02);
      stud(iron,-2.678+i*.274,2.451,s*1.209,.018);
    }
    // Pressed central seam and embossed moulding, backed by two rows of rivets.
    for(const x of [-1.714,1.317]) {
      box(seam,x,1.853,s*1.189,.075,.772,.026,.009);
      for(let i=0;i<5;i++) stud(lip,x,1.54+.155*i,1.206*s,.018);
    }
    const wing=new THREE.Shape().moveTo(-1.901,2.498).lineTo(2.364,2.498).lineTo(2.364,2.964)
      .lineTo(-1.466,2.964).quadraticCurveTo(-1.588,2.96,-1.628,2.816)
      .quadraticCurveTo(-1.729,2.559,-1.901,2.55).closePath();
    slab(lake,wing,1.13*s,.106);
    box(lip,.436,2.955,1.131*s,3.87,.064,.142,.018);
    box(seam,.436,2.836,1.187*s,3.791,.068,.026);
    box(gilt,.436,2.841,1.205*s,3.766,.021,.009);
    for(let i=0;i<11;i++) stud(lip,-1.425+i*.36,2.657,s*1.188);
    // Replaceable wooden coping with forged straps and streaks in the oak.
    for(let i=0;i<2;i++){
      const y=3.055+i*.15;
      box(wood,.422,y,1.11*s,3.858,.144,.079,.014,0,.869+.139*i);
      box(lightOak,.422,y+.058,1.147*s,3.786,.012,.011);
      for(let k=0;k<14;k++){
        const x=-1.212+rand()*3.305,a=y+(rand()-.5)*.088,w=.083+rand()*.42;
        const grain=new THREE.Shape().moveTo(x-w/2,a).lineTo(x+.05,a+.003+rand()*.009)
          .lineTo(x+w/2,a-.008).lineTo(x-.033,a-.003).closePath();
        slab(k%3 ? brown : lightOak,grain,s*1.15,.003);
      }
    }
    for (const x of [-1.425,-.209,.971,2.281]){
      box(iron,x,3.001,1.191*s,.098,.601,.055,.014);
      box(graphite,x,3.283,1.122*s,.098,.051,.183,.011);
      box(black,x,3.132,1.052*s,.096,.323,.058);
      for(const y of [2.754,3.054,3.201]) stud(steel,x,y,s*1.222,.023);
    }
    // Access steps and polished grab irons alongside the drawbar platform.
    for(const x of [2.367,2.805]) box(black,x,.808,s*1.137,.067,.662,.068);
    for(const y of [.461,.793]){
      box(iron,2.589,y,s*1.181,.52,.061,.256,.012);
      box(steel,2.589,y+.025,s*1.309,.494,.019,.02);
    }
    bent(brass,[[2.245,1.344,s*1.127],[2.285,1.344,s*1.286],[2.287,1.512,s*1.296],
      [2.287,2.302,s*1.296],[2.285,2.417,s*1.282],[2.245,2.417,s*1.133]],.028,16);
    // Short stanchions supporting the rear deck rail.
    for(const x of [-2.717,-2.226,-1.766]){
      disc(black,x,2.677,1.113*s,.025,.293,'y',10);
      disc(graphite,x,2.565,1.113*s,.055,.036,'y',10);
    }
    disc(brass,-2.239,2.808,1.113*s,.026,1.039,'x',10);
  }
  // Rear ladder, water lid, hinges, and tank level cock.
  stripe(0,1.858,-2.806,2.15,1.061,.094,.046,burgundy,'x');
  stripe(0,1.858,-2.812,2.106,1.014,.094,.015,gilt,'x');
  for (const z of [.427,.968]){
    bent(iron,[[-2.761,1.305,z],[-2.948,1.303,z],[-2.975,1.497,z],
      [-2.975,2.62,z],[-2.904,2.794,z],[-2.67,2.794,z],[-2.629,2.535,z]],.034,23);
    disc(graphite,-2.882,2.387,z,.036,.231,'x',10);
  }
  for(let j=0;j<6;j++)disc(graphite,-2.968,1.391+j*.231,.699,.022,.558,'z',10);
  disc(black,-2.251,2.619,0,.364,.156,'y',28);
  disc(graphite,-2.251,2.721,0,.382,.07,'y',28);
  disc(iron,-2.251,2.769,0,.317,.044,'y',28);
  annulus(brass,-2.251,2.761,0,.311,.336,.023,'y',28);
  box(black,-2.232,2.801,0,.782,.044,.069,.01);
  bent(brass,[[-2.399,2.799,0],[-2.391,2.884,0],[-2.102,2.884,0],[-2.096,2.799,0]],.023,12);
  disc(graphite,-1.887,2.804,0,.054,.184);
  disc(brass,-2.593,2.823,0,.039,.12,'y',8);
  disc(brass,-2.856,1.717,-.484,.078,.116,'x');
  bent(cu,[[-2.911,1.724,-.484],[-2.955,1.673,-.484],[-2.955,1.565,-.484]],.039,9);
  disc(brass,-2.91,1.791,-.484,.026,.153,'y',8);
  disc(black,-2.91,1.882,-.48,.025,.193,'z',8);
  for(const z of [-.875,.205]){
    box(iron,-2.859,2.254,z,.131,.071,.116,.009);
    box(graphite,-2.921,2.311,z,.038,.166,.07,.007);
    stud(steel,-2.946,2.292,z,.016,'x');
  }
  // Drain channel and guards on the filling deck.
  for(const z of [-.572,.572]){
    for(let j=0;j<4;j++) box(black,-2.261,2.577,z+(.129*j*Math.sign(z)),.763,.023,.039,.009);
    for(const x of [-2.572,-1.951]) box(graphite,x,2.589,z*1.34,.029,.026,.45,.008);
  }
  // Coal slides forward to a shutter above the firing deck.
  for(const x of [-1.535,2.281]){
    box(lake,x,2.746,0,.132,.437,2.267,.022);
    for(let i=0;i<2;i++) box(wood,x,3.055+.15*i,0,.095,.141,2.226,.014);
    for(const s of pair) {
      box(iron,x+(x<0?-.082:.082),2.942,s*.672,.048,.689,.086,.011);
      for(const y of [2.674,3.049,3.207]) stud(steel,x+(x<0?-.113:.113),y,s*.672,.021,'x');
    }
  }
  for(let i=0;i<5;i++) box(wood,2.426+.107*i,1.236,0,.101,.056,2.352,.006,0,.89+.055*(i%3));
  box(black,2.391,1.831,0,.097,1.021,1.035,.041);
  box(iron,2.452,1.832,0,.048,.924,.935,.017);
  box(dust,2.482,1.575,0,.024,.341,.831);
  for(const s of pair) {
    box(graphite,2.504,1.84,.479*s,.091,.971,.066,.012);
    box(iron,2.576,1.406,.465*s,.35,.172,.051,.014);
  }
  box(black,2.559,1.38,0,.371,.061,.931,.015);
  box(graphite,2.496,1.773,0,.059,.066,.895);
  bent(brass,[[2.455,2.079,.188],[2.578,2.079,.188],[2.578,2.079,-.188],[2.455,2.079,-.188]],.024,12);
  disc(iron,2.639,1.767,-.921,.066,1.12,'y');
  disc(brass,2.639,2.317,-.921,.089,.095,'y');
  disc(graphite,2.639,2.399,-.921,.034,.145,'y');
  disc(black,2.639,2.475,-.849,.03,.361);
  disc(wood,2.639,2.543,-.689,.043,.176,'y');

  // Contiguous dark fill under individually broken, irregular lumps of coal.
  const pile=(x,z)=>3.123+.48*Math.max(0,1-((x-.37)/1.918)**2-(z/1.1)**2)+.031*Math.cos(8*x+2*z);
  const mass=new THREE.PlaneGeometry(3.709,2.132,14,9).rotateX(-pi/2).translate(.369,0,0);
  const a=mass.attributes.position;
  for(let i=0;i<a.count;i++) a.setY(i,pile(a.getX(i),a.getZ(i))-.042);
  mass.computeVertexNormals();place(mass,dust,0,0,0);
  box(dust,.369,2.839,0,3.69,.491,2.121);
  for(let k=0;k<11;k++){
    for(let j=0;j<19;j++){
      const x=-1.353+j*.19+(rand()-.5)*.111, z=-.943+.188*k+(rand()-.5)*.101;
      const g=new THREE.IcosahedronGeometry(.12+rand()*.064,0);
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const w=.912+.215*Math.sin(p.getX(i)*54+p.getY(i)*37-p.getZ(i)*29);
        p.setXYZ(i,p.getX(i)*w,p.getY(i)*w,p.getZ(i)*w);
      }
      g.computeVertexNormals();
      g.scale(.99+rand()*.33,.64+rand()*.31,.73+rand()*.34).rotateX(rand()*3).rotateY(rand()*4).rotateZ(rand()*2);
      place(g,coal,x,pile(x,z)+(rand()-.47)*.122,z,.45+rand()*.95);
    }
  }
  for(let j=0;j<148;j++){
    const x=rand()*3.506-1.356,z=rand()*1.905-.951;
    const fragment=new THREE.OctahedronGeometry(.044+rand()*.059);
    fragment.scale(1.29,.844,.969).rotateX(rand()*3).rotateZ(rand()*3);
    place(fragment,coal,x,pile(x,z)+.019+rand()*.031,z,.46+rand()*1.12);
  }
  for(let j=0;j<18;j++){
    const g=new THREE.IcosahedronGeometry(.036+rand()*.029,0).rotateX(j);
    place(g,coal,2.512+.101*rand(),1.424+.014*rand(),.742*(rand()-.5));
  }
  // Rear sprung buffers, screw coupling, front drawbar, and the flexible feed pipes.
  box(crimson,-2.823,.914,0,.239,.435,2.487,.029);
  for(const s of pair){
    const z=.871*s;
    box(black,-2.969,.973,z,.069,.357,.392,.013);
    disc(iron,-3.053,.973,z,.135,.201,'x');
    disc(black,-3.163,.973,z,.151,.057,'x');
    disc(steel,-3.28,.973,z,.081,.183,'x');
    disc(black,-3.384,.973,z,.215,.081,'x',28);
    disc(graphite,-3.427,.973,z,.194,.025,'x',28);
    for(const d of pair) for(const h of pair) stud(steel,-3.007,.973+d*.127,z+h*.149,.024,'x');
    for(let i=0;i<3;i++)stud(burgundy,-2.95,.831+i*.115,.38*s,.03,'x');
    bent(black,[[2.508,.876,s*.719],[2.953,.876,s*.719],[3.091,.669,s*.712],[3.286,.644,s*.539]],.047,12);
    disc(brass,3.289,.644,s*.539,.073,.115,'x',10);
  }
  box(black,-2.969,.93,0,.092,.309,.297,.024);
  bent(iron,[[-2.969,.952,0],[-3.216,.952,0],[-3.27,.887,0],[-3.229,.796,0],[-3.143,.814,0]],.054);
  place(new THREE.TorusGeometry(.103,.023,7,16).scale(1,1.783,1),graphite,-3.187,.641,0);
  box(burgundy,2.835,.925,0,.13,.361,2.234,.024);
  box(iron,3.002,.941,0,.608,.105,.24,.025);
  annulus(graphite,3.293,.941,0,.069,.151,.129,'y',16);

  for(const [m,geometries] of groups){
    const mesh=new THREE.Mesh(mergeGeometries(geometries),m);
    mesh.name=m.name;
    tender.add(mesh);
  }
  return tender;
}
