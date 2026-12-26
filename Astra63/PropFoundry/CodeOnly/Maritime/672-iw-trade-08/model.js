import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.49,.50,1];

// A baggage examination opens the valise on its two rear hinges. The
// declaration receives a red wax impression when inspection is complete.
export function setState(root,active){
  root.getObjectByName('Valise lid').rotation.x=active?-1.79:0;
  root.getObjectByName('Customs impression').visible=Boolean(active);
  for(const hand of ['Left','Right']){
    root.getObjectByName(hand+' buckle').rotation.x=active?-2.45:0;
  }
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Harbour customs examination counter';
  const mat=(name,color,metalness=.1,roughness=.5)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const pine=mat('Deep harbour green',0x215452,.15),
    bevel=mat('Polished green molding',0x3e7067,.23),
    inset=mat('Inset bottle green panels',0x2d615b),
    dark=mat('Deep green undercoat',0x163c3e),
    oak=mat('Quartersawn oak',0xb87139,.04,.52),
    top=mat('Light waxed oak',0xd79953,.05,.46),
    oakEdge=mat('Rubbed oak edges',0xe6ac6b,.06,.43),
    walnut=mat('Dark walnut stain',0x68371e,.05),
    bronze=mat('Antiqued bronze',0x93612d,.57,.39),
    brass=mat('Burnished brass',0xe1ab54,.63,.31),
    gold=mat('Gilt relief',0xf0c271,.51,.34),
    iron=mat('Blackened iron',0x333c42,.55,.45),
    steel=mat('Tempered steel',0x85928e,.61,.34),
    red=mat('Red enamel',0x973a29,.29,.41),
    seal=mat('Scarlet sealing wax',0xbf3821,.09,.36),
    cream=mat('Ivory enamel',0xf1d9a7,.08,.38),
    ink=mat('Blue black ink',0x273846,.02,.73),
    parchment=mat('Bond paper',0xead29c,.0,.77),
    sheet=mat('Unbleached examination slip',0xf4e7c3,.0,.78),
    cowhide=mat('Oiled travel leather',0xa8512a,.035,.53),
    russet=mat('Sun faded leather',0xb96031,.05,.58),
    belt=mat('Harness leather',0x5b3020,.04,.57),
    stitch=mat('Russet piping',0xd28345,.03,.58),
    lining=mat('Claret lining',0x692f2a,.01,.82),
    indigo=mat('Indigo twill',0x42637a,.0,.81),
    linen=mat('Cream linen',0xdec89e,0,.85),
    bottle=mat('Green apothecary glass',0x276453,.21,.22);
  function group(name,x=0,y=0,z=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);root.add(g);return g;
  }
  let part=group('Panelled oak examination counter');
  function mesh(g,m,x,y,z){
    const o=new THREE.Mesh(g,m);
    o.position.set(x,y,z);part.add(o);return o;
  }
  function box(m,x,y,z,w,h,d,r=0){
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function pin(m,x,y,z,r,d,axis='z',n=12){
    const obj=mesh(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z);
    if(axis==='z')obj.rotation.x=Math.PI/2;
    if(axis==='x')obj.rotation.z=Math.PI/2;
    return obj;
  }
  function turn(m,x,y,z,pts,n=20){
    const g=new THREE.LatheGeometry(pts.map(([r,h])=>new THREE.Vector2(r,h)),n);
    return mesh(g,m,x,y,z);
  }
  function plate(m,points,z,d,b=.002){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1,bevelEnabled:b>0});
    return mesh(g,m,0,0,z);
  }
  function bent(m,pts,r,n=14){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
    return mesh(new THREE.TubeGeometry(path,n,r,8,false),m,0,0,0);
  }
  function hoop(m,x,y,z,r,t,n=28){
    return mesh(new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
  }
  // Corner stiles and raised panels, with an open register shelf at the rear.
  for(const s of [-1,1])for(const a of [-1,1]){
    const x=s*.836,z=a*.326;
    box(pine,x,.442,z,.115,.876,.109,.009);
    box(iron,x,.028,z,.124,.056,.118,.007);
    box(bronze,x,.066,z,.125,.025,.119,.004);
    for(const y of [.202,.781]){
      box(bevel,x,y,z,.134,.041,.126,.005);
      box(bronze,x,y+.023,z,.132,.01,.123,.002);
    }
    box(inset,x,.498,z,.123,.496,.118,.006);
    for(const y of [.27,.717])pin(brass,x,y,z+a*.062,.012,.01);
  }
  for(const y of [.143,.827]){
    box(pine,0,y,0,1.73,.086,.732,.009);
    box(bevel,0,y+.044,0,1.736,.024,.733,.005);
    box(bronze,0,y,.366,1.621,.015,.01);
  }
  box(dark,0,.481,.306,1.606,.649,.063,.005);
  for(const x of [-.509,0,.509]){
    box(bevel,x,.488,.344,.469,.548,.024,.006);
    box(dark,x,.488,.356,.44,.517,.016,.004);
    box(inset,x,.488,.364,.408,.485,.022,.009);
    for(const u of [-1,1])for(const v of [-1,1]){
      pin(bronze,x+u*.173,.488+v*.216,.377,.009,.008,'z',8);
    }
  }
  for(const s of [-1,1]){
    box(pine,s*.255,.482,.358,.048,.593,.04,.005);
    box(pine,s*.837,.482,0,.07,.613,.601,.008);
    box(bevel,s*.875,.484,0,.019,.548,.468,.005);
    box(inset,s*.887,.484,0,.018,.495,.419,.006);
    box(walnut,s*.51,.499,.049,.047,.584,.486);
    for(const a of [-1,1])pin(brass,s*.89,.483,a*.17,.014,.02,'x');
  }
  box(oak,0,.435,-.025,1.6,.035,.664,.005);
  for(let i=0;i<3;i++){
    const x=(i-1)*.519;
    box(walnut,x,.712,-.052,.511,.144,.581);
    box(oak,x,.712,-.352,.506,.141,.036,.007);
    box(bronze,x,.712,-.378,.155,.064,.017,.006);
    pin(brass,x,.712,-.396,.023,.042);
  }
  for(let j=0;j<6;j++){
    const x=-.713+.088*j;
    const m=[lining,walnut,indigo][j%3];
    box(m,x,.318,-.153,.078,.235,.37,.006);
    for(const y of [.24,.388])box(brass,x,y,-.34,.075,.008,.005);
  }
  box(dark,0,.873,0,1.891,.063,.827,.011);
  box(brass,0,.901,0,1.904,.014,.839,.004);
  box(walnut,0,.921,0,1.939,.041,.858,.008);
  for(let k=0;k<5;k++){
    const z=(k-2)*.172;
    box(k%2?top:oak,0,.951,z,1.959,.036,.171,.006);
    for(let j=0;j<5;j++){
      const x=Math.sin(j*4.2+k)*.54;
      box(j%2?oakEdge:oak,x,.96925,z+.029*(j-2),.16+.052*j,.0007,.0014);
    }
  }
  for(const s of [-1,1]){
    box(bronze,s*.947,.942,0,.072,.052,.861,.004);
    for(const z of [-.365,.366])pin(brass,s*.949,.969,z,.012,.005,'y');
  }
  // Cast customs badge and crossed bonded-store keys.
  const shield=[[-.18,.647],[-.089,.664],[0,.704],[.089,.664],[.18,.647],[.168,.471],[.127,.383],[0,.297],[-.127,.383],[-.168,.471]];
  const scaled=f=>shield.map(([x,y])=>[x*f,.513+(y-.513)*f]);
  plate(bronze,shield,.379,.021,.005);
  plate(brass,scaled(.954),.4,.011);
  plate(dark,scaled(.866),.411,.009);
  hoop(gold,0,.615,.43,.032,.008,20);
  box(gold,0,.499,.43,.025,.189,.017,.005);
  box(gold,0,.562,.431,.161,.018,.02,.004);
  bent(gold,[[-.112,.471,.434],[-.083,.426,.434],[0,.398,.434],[.083,.426,.434],[.112,.471,.434]],.012);
  for(const s of [-1,1]){
    plate(gold,[[.125*s,.491],[.119*s,.438],[.078*s,.472]],.423,.022);
    const x=s*.509;
    pin(bronze,x,.504,.379,.028,.019);
    for(const a of [-1,1]){
      const z=.385+a*.006;
      box(brass,x,.5,z,.019,.267,.017,.003).rotation.z=-a*.758;
      hoop(brass,x+a*.104,.61,z,.031,.01,16);
      box(brass,x-a*.101,.432,z,.05,.047,.018,.003).rotation.z=-a*.758;
      box(inset,x-a*.112,.439,z+.01,.023,.009,.005).rotation.z=a*.812;
    }
  }
  // Enamelled spring scale, with a spun brass bowl and graduated dial.
  part=group('Weighing scale',-.614,.969,-.019);
  box(iron,0,.022,0,.417,.044,.346,.012);
  box(red,0,.053,0,.407,.054,.335,.013);
  box(brass,0,.078,0,.393,.014,.321,.005);
  plate(red,[[-.184,.08],[-.125,.368],[-.106,.394],[.106,.394],[.125,.368],[.184,.08]],-.117,.209,.008);
  pin(iron,0,.225,.106,.17,.093,'z',32);
  pin(brass,0,.225,.155,.163,.025,'z',32);
  pin(cream,0,.225,.17,.144,.014,'z',36);
  hoop(bronze,0,.225,.179,.149,.008);
  for(let i=-12;i<=12;i++){
    const a=i*.19,r=i%3?.126:.119;
    box(i>=10?red:ink,r*Math.sin(a),.225+r*Math.cos(a),.179,i%3?.003:.006,i%3?.014:.026,.002).rotation.z=-a;
  }
  plate(red,[[-.01,.224],[-.095,.277],[.003,.236],[.047,.194],[.038,.185]],.182,.005,0);
  pin(iron,0,.225,.189,.021,.014);
  pin(brass,0,.225,.197,.011,.01);
  pin(steel,0,.411,0,.068,.057,'y');
  turn(brass,0,.429,0,[[0,0],[.079,0],[.158,.019],[.195,.038],[.235,.081],[.233,.09],[.22,.09],[.19,.052],[.15,.031],[.061,.014],[0,.014]],36);
  hoop(gold,0,.518,0,.232,.008,36).rotation.x=Math.PI/2;
  // Declaration slip, ruling, ink-pad and turned rosewood hand stamp.
  part=group('Examination register',-.17,.97,.087);
  box(walnut,0,.009,0,.31,.018,.418,.006);
  box(parchment,0,.022,0,.29,.012,.391,.005);
  box(sheet,.008,.03,.001,.279,.004,.38).rotation.y=-.027;
  box(bronze,0,.037,-.174,.127,.018,.059,.005);
  box(ink,-.044,.033,-.105,.113,.001,.012);
  for(let j=0;j<8;j++)box(ink,.008,.033,-.068+j*.026,.227,.001,.002);
  for(const x of [-.065,.044])box(red,x,.033,0,.002,.001,.213);
  for(let j=0;j<4;j++)box(ink,-.012,.034,-.059+.026*j,.062+j*.004,.002,.005);
  box(iron,0,.022,-.32,.22,.044,.135,.009);
  box(bronze,0,.046,-.32,.212,.022,.128,.005);
  box(ink,0,.059,-.32,.194,.01,.107,.004);
  turn(walnut,-.045,.07,-.32,[[0,0],[.04,0],[.039,.016],[.02,.027],[.014,.056],[.031,.085],[.032,.11],[.018,.126],[0,.132]],16);
  pin(brass,-.045,.075,-.32,.044,.024,'y');
  pin(bronze,-.045,.103,-.32,.021,.015,'y');
  part=group('Customs impression',-.096,1.006,.234);
  pin(seal,0,0,0,.036,.005,'y',20);
  hoop(cream,0,.003,0,.024,.002,16).rotation.x=Math.PI/2;
  box(cream,0,.003,0,.007,.002,.032);
  box(cream,0,.003,-.007,.026,.002,.006);
  // Fitted valise and real contents under the hinged lid.
  const cx=.469,y0=.97,depth=.514,z0=-.255,Y=y0+.178;
  part=group('Valise and contents',cx,y0,z0);
  box(cowhide,0,.018,depth/2,.808,.036,depth,.014);
  box(lining,0,.044,depth/2,.773,.025,depth-.024,.008);
  for(const s of [-1,1]){
    const z=s<0?.012:depth-.012;
    box(cowhide,0,.092,z,.805,.167,.026,.011);
    box(russet,s*.388,.092,depth/2,.031,.168,depth-.021,.009);
    box(stitch,s*.393,.167,depth/2,.029,.02,depth,.006);
    box(stitch,0,.167,z,.811,.021,.03,.005);
    for(const a of [-1,1]){
      box(belt,a*.246,.09,z+s*.014,.059,.168,.014,.003);
      box(bronze,a*.371,.038,z,.069,.063,.04,.007);
      box(bronze,a*.396,.038,z+s*-.02,.03,.062,.073,.006);
      pin(brass,a*.361,.039,z+s*.022,.008,.008);
    }
    box(bronze,s*.246,.135,depth+.013,.079,.056,.024,.005);
    box(brass,s*.246,.135,depth+.025,.035,.026,.015,.003);
    pin(bronze,s*.205,.177,-.004,.019,.12,'x');
    box(brass,s*.105,.105,depth+.017,.056,.044,.029,.006);
  }
  bent(belt,[[-.105,.105,depth+.026],[-.104,.098,depth+.069],[-.071,.087,depth+.088],[.071,.087,depth+.088],[.104,.098,depth+.069],[.105,.105,depth+.026]],.017);
  box(indigo,-.176,.098,.248,.357,.079,.399,.025);
  box(linen,-.182,.148,.25,.34,.049,.377,.022);
  box(walnut,-.185,.172,.256,.054,.008,.385,.003);
  box(brass,-.186,.177,.297,.063,.008,.041,.003);
  box(lining,.125,.111,.253,.203,.109,.32,.009);
  box(parchment,.125,.122,.25,.199,.069,.318,.005);
  box(lining,.125,.153,.254,.211,.02,.332,.004);
  box(brass,.125,.164,.23,.11,.004,.081,.002);
  box(belt,.125,.167,.23,.098,.004,.07,.002);
  const vial=turn(bottle,.298,.111,.066,[[0,0],[.047,0],[.053,.012],[.053,.223],[.048,.234],[.025,.255],[.021,.314],[.028,.326],[.028,.344],[0,.344]],16);
  vial.rotation.x=Math.PI/2;
  pin(oak,.298,.111,.415,.022,.028);
  pin(cream,.298,.111,.18,.054,.102,'z',20);
  // The hinge line is local Z=0. Bottom of the lid is open and lined.
  part=group('Valise lid',cx,Y,z0);
  box(russet,0,.071,depth/2,.813,.065,depth+.005,.023);
  box(lining,0,.035,depth/2,.763,.012,.465,.004);
  for(const s of [-1,1]){
    const z=s<0?.011:depth-.011;
    box(cowhide,0,.034,z,.813,.065,.028,.009);
    box(cowhide,s*.392,.034,depth/2,.029,.065,depth,.009);
    box(belt,s*.246,.104,depth/2,.061,.019,depth+.011,.005);
    box(brass,s*.246,.076,depth+.014,.071,.02,.019,.004);
    box(belt,s*.134,.022,depth/2,.034,.013,.496,.003).rotation.y=s*.382;
    for(let j=0;j<9;j++)box(stitch,s*.264,.114,.035+j*.055,.003,.001,.022);
    for(const a of [-1,1]){
      box(belt,a*.246,.052,z+s*.013,.06,.106,.016,.004);
      box(bronze,a*.372,.078,z,.073,.065,.042,.007);
      box(brass,a*.371,.106,z-s*.022,.074,.012,.072,.004);
      pin(brass,a*.36,.082,z+s*.023,.008,.009);
    }
  }
  for(const s of [-1,1]){
    part=group((s<0?'Left':'Right')+' buckle',cx+s*.246,Y+.074,z0+depth+.022);
    box(brass,0,-.048,0,.049,.096,.016,.004);
    box(bronze,0,-.089,.002,.047,.032,.019,.005);
    pin(brass,0,0,0,.011,.081,'x',10);
    pin(gold,0,-.089,.017,.01,.008);
  }
  // Keep joints independent; batch only within each rigid part.
  for(const g of root.children){
    const sets=new Map();
    for(const p of g.children){
      const geo=p.geometry.index?p.geometry.toNonIndexed():p.geometry;
      p.updateMatrix();geo.applyMatrix4(p.matrix);
      if(!sets.has(p.material))sets.set(p.material,[]);
      sets.get(p.material).push(geo);
    }
    g.clear();
    for(const [m,geos] of sets){
      const mesh=new THREE.Mesh(mergeGeometries(geos,false),m);
      mesh.name=m.name;g.add(mesh);
    }
  }
  const lid=root.getObjectByName('Valise lid');
  for(const hand of ['Left','Right'])lid.attach(root.getObjectByName(hand+' buckle'));
  setState(root,false);
  return root;
}
