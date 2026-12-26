import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.34,.263,1];

export function createProp(){
  const all = new THREE.Group();
  all.name = 'Three bay riveted cloakroom locker';
  let parent = all;
  const finish=(name,color,metalness=.24,roughness=.48)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const frame=finish('Dark sea green enamel',0x255356),
        jamb=finish('Rolled edge enamel',0x386569),
        inside=finish('Faded green interior',0x496d6c),
        doors=[finish('Viridian enamel',0x36756f),finish('Foundry teal enamel',0x31716d),finish('Worn teal enamel',0x387974)],
        lip=finish('Pressed green highlights',0x538b81),
        dark=finish('Vent interior',0x102c31,.12,.69),
        steel=finish('Graphite blue forged iron',0x37444b,.6,.4),
        tin=finish('Brushed steel',0x92948d,.68,.32),
        brass=finish('Honey brass fittings',0xca8b41,.64,.34),
        old=finish('Darkened brass',0x865427,.47,.49),
        paint=finish('Warm enamel',0xead8ac,.17,.38),
        rust=finish('Iron oxide ground',0x975136,.2,.74),
        leather=finish('Waxed russet apron',0xad5330,.01,.73),
        pocket=finish('Greased hide',0x73381e,.03,.68),
        sole=finish('Tarred welt',0x302829,.03,.69),
        boot=finish('Leather uppers',0x623925,.02,.57);
  function mesh(g,m,x,y,z){
    const o = new THREE.Mesh(g,m);
    o.position.set(x,y,z);parent.add(o);return o;
  }
  function box(m,x,y,z,w,h,d,r=0){
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function cyl(m,x,y,z,r,h,axis='y',rt=r,n=12){
    const o=mesh(new THREE.CylinderGeometry(rt,r,h,n),m,x,y,z);
    if(axis==='x')o.rotation.z=-Math.PI/2;
    if(axis==='z')o.rotation.x=Math.PI/2;
    return o;
  }
  function rod(m,r,pts,n=12){
    const path=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));
    mesh(new THREE.TubeGeometry(path,n,r,8,false),m,0,0,0);
  }
  function sheet(m,pts,z,d){
    const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});
    return mesh(g,m,0,0,z);
  }
  for (const x of [-.601,.601])for(const z of [-.212,.212]){
    const leg=box(steel,x,.07,z,.09,.128,.085,.01);
    leg.rotation.z=-Math.sign(x)*.08;
    box(frame,x,.108,z,.103,.056,.103,.009);
    box(steel,x+Math.sign(x)*.005,.012,z,.112,.024,.104,.005);
  }
  // Rolled plinth and overhanging rain lip at the head.
  box(frame,0,.155,0,1.365,.088,.546,.013);
  box(jamb,0,.191,0,1.371,.024,.554,.008);
  box(frame,0,1.83,0,1.367,.076,.55,.009);
  box(dark,0,1.858,0,1.377,.014,.559,.004);
  box(jamb,0,1.879,0,1.402,.04,.577,.012);
  box(frame,0,1.902,0,1.362,.018,.538,.009);
  box(inside,0,.995,-.252,1.342,1.62,.017);
  for(const x of [-.664,-.225,.225,.664]){
    box(Math.abs(x)>.6?frame:inside,x,1,0,.024,1.63,.524,.006);
    box(jamb,x,1,.253,.032,1.608,.034,.004);
  }
  for(const s of [-1,1]){
    const X=s*.677;
    box(jamb,X,1,0,.011,1.44,.393,.005);
    box(frame,X+s*.005,1,0,.013,1.405,.359,.006);
    for(const z of [-.23,.23])for(const y of [.234,.59,1,1.41,1.767]){
      cyl(jamb,X,y,z,.009,.007,'x',.008,8);
    }
  }
  for(const x of [-.45,0,.45]){
    box(frame,x,1,-.264,.446,1.605,.016,.004);
    for(const y of [.42,1.45])box(jamb,x,y,-.274,.413,.028,.01,.004);
    for(const s of [-1,1])for(const y of [.24,1,1.75])cyl(steel,x+s*.192,y,-.274,.009,.007,'z',.009,8);
    for(const y of [.157,1.829])for(const s of [-1,1])cyl(jamb,x+s*.186,y,.277,.009,.008,'z',.007,8);
    if(x>=0) box(dark,x,1,.24,.43,1.60,.03);
  }
  for(let i=0; i<3; i++){
    const x=(i-1)*.45,hinge=x-.207, width=.414;
    parent=new THREE.Group();
    parent.name=['Open left leaf','Centre leaf','Locked right leaf'][i];
    all.add(parent);parent.position.set(hinge,0,.281);
    if(!i)parent.rotation.y=-1.675;
    const m=doors[i];
    box(m,.207,1,0,width,1.576,.038,.009);
    box(frame,.207,1,-.022,.361,1.512,.018,.007);
    box(inside,.207,1,-.031,.335,1.489,.012,.006);
    for(const y of [.302,.993,1.695]){
      box(frame,.021,y,.021,.058,.055,.01,.005);
      cyl(steel,0,y,0,.015,.109);
      cyl(brass,0,y,.001,.0153,.051);
      for(const d of [-1,1])cyl(jamb,0,y+d*.041,0,.016,.024);
      cyl(tin,.037,y,.028,.006,.005,'z',.005,8);
    }
    // Slot mouths sit under pressed hoods, with a second visible set inside the open door.
    for(const row of [.285,1.505])for(let k=0;k<4;k++){
      const y=row+k*.048;
      box(dark,.207,y,.020,.282,.024,.006,.003);
      box(m,.207,y+.015,.026,.294,.029,.023,.009).rotation.x=-.37;
      box(lip,.207,y+.005,.039,.269,.005,.004);
      if(!i){
        box(dark,.207,y,-.037,.272,.018,.005);
        box(frame,.207,y+.009,-.042,.28,.015,.012,.005);
      }
    }
    box(old,.207,1.341,.025,.22,.091,.015,.006);
    box(brass,.207,1.341,.034,.212,.085,.01,.005);
    box(steel,.207,1.341,.039,.169,.061,.003);
    box(paint,.207,1.343,.041,.155,.047,.002);
    for(const s of [-1,1]) cyl(old,.207+s*.095,1.34,.041,.0055,.004,'z',.005,8);
    const a=.349;
    box(frame,a,.985,.024,.075,.288,.012,.006);
    box(steel,a,.985,.032,.058,.257,.012,.006);
    for(const y of [.873,1.097])cyl(tin,a,y,.04,.005,.005,'z',.005,8);
    for(const y of [.94,1.042])cyl(old,a,y,.048,.02,.02,'z');
    rod(brass,.013,[[a,.94,.042],[a,.942,.073],[a,.96,.085],[a,1.026,.085],[a,1.041,.073],[a,1.042,.042]],16);
    box(steel,a-.002,.841,.032,.067,.048,.019,.005);
    box(old,a+.032,.841,.045,.091,.027,.012,.004);
    box(brass,a,.841,.057,.018,.019,.026,.004);
    if(i===2){
      rod(tin,.006,[[a-.022,.802,.075],[a-.022,.842,.075],[a,.858,.075],[a+.022,.842,.075],[a+.022,.802,.075]],16);
      box(brass,a,.78,.075,.078,.07,.043,.011);
      cyl(old,a,.783,.098,.014,.004,'z');
      box(steel,a,.778,.101,.005,.016,.002);
    }
    // Broken edge nicks, localized around the handle and bottom of the leaf.
    for (const [u,v,len] of [[.366,.736,.025],[.23,.22,.052],[.039,.24,.019],[.057,1.754,.032],[.322,.885,.015],[.256,.698,.013]]){
      const Y=v+i*.007;
      sheet(i===2?old:rust,[[u,Y],[u+.002,Y+.004],[u+len*.48,Y+.003],[u+len,Y+.006],[u+len*.63,Y]],.0193,.0005);
    }
    parent=all;
  }
  // The open bay holds an apron, lunch pail, flask and ankle boots.
  const cx=-.45;
  for(const y of [.45,1.45]){
    box(inside,cx,y,0,.42,.023,.476,.004);
    box(jamb,cx,y,.231,.423,.037,.021,.005);
  }
  const bx=cx+.061;
  box(paint,bx,1.541,.064,.232,.157,.209,.034);
  box(steel,bx,1.48,.064,.232,.024,.209,.012);
  box(steel,bx,1.61,.064,.241,.026,.216,.012);
  box(paint,bx,1.628,.064,.22,.017,.205,.008);
  box(brass,bx,1.593,.176,.041,.047,.012,.004);
  rod(steel,.009,[[bx-.059,1.628,.064],[bx-.05,1.67,.064],[bx,1.679,.064],[bx+.05,1.67,.064],[bx+.059,1.628,.064]]);
  cyl(steel,cx-.12,1.56,.076,.048,.196);
  cyl(tin,cx-.12,1.65,.076,.049,.02);
  cyl(brass,cx-.12,1.682,.076,.036,.052);
  parent=new THREE.Group();parent.position.set(-.012,0,.05);
  all.add(parent);
  cyl(old,cx,1.375,-.112,.016,.364,'z');
  cyl(brass,cx,1.375,.067,.025,.015,'z');
  rod(pocket,.012,[[cx-.078,1.256,.063],[cx-.027,1.373,.051],[cx,1.395,.049],[cx+.034,1.364,.051],[cx+.078,1.256,.063]]);
  const hide=sheet(leather,[[-.083,1.272],[.083,1.272],[.098,1.145],[.148,1.055],[.169,.536],[.106,.527],[.029,.534],[-.092,.52],[-.164,.54],[-.148,1.055],[-.098,1.145]],.053,.016);
  hide.position.x=cx;
  box(pocket,cx,.847,.075,.201,.174,.014,.009);
  box(leather,cx,.858,.084,.189,.138,.008,.004);
  box(pocket,cx,.921,.089,.194,.019,.009,.004);
  const fold=finish('Apron crease',0x964126,.01,.73);
  const glint=finish('Rubbed leather',0xc06c40,.02,.69);
  for(const s of [-1,1]){
    sheet(fold,[[cx+s*.076,1.227],[cx+s*.043,1.012],[cx+s*.053,1.095]],.0692,.0004);
    sheet(glint,[[cx+s*.105,.543],[cx+s*.111,.741],[cx+s*.122,.549]],.0692,.0004);
    sheet(fold,[[cx+s*.089,.542],[cx+s*.099,.674],[cx+s*.078,.548]],.0692,.0004);
    cyl(brass,cx+s*.068,1.243,.074,.012,.009,'z');
    cyl(brass,cx+s*.086,.92,.095,.006,.004,'z',.005,8);
    box(pocket,cx+s*.133,.8,.071,.012,.51,.005).rotation.z=s*.024;
  }
  parent=all;
  for(const s of [-1,1]){
    const x=cx+s*.093;
    box(sole,x,.228,.024,.15,.04,.316,.019);
    box(boot,x,.271,.06,.143,.09,.264,.043);
    box(boot,x,.322,-.048,.137,.171,.145,.023);
    box(pocket,x,.39,-.048,.145,.046,.154,.018);
    box(sole,x,.412,-.048,.115,.012,.122,.006);
    for(let j=0;j<3;j++)box(old,x,.316+.02*j,.03,.074,.007,.01);
  }
  const painted=new Set([frame,jamb,inside,lip,leather,fold,glint,...doors]);
  all.updateMatrixWorld(true);
  const p=new THREE.Vector3();
  all.traverse(o=>{
    if(!painted.has(o.material))return;
    const g=o.geometry, a=g.attributes.position, colors=[];
    o.material.vertexColors=true;
    for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
      const k=(.68+.20*p.y)*(1+.19*p.z);
      colors.push(k,k,k+.024);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  });
  return all;
}
