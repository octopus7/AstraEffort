import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Set the sill centre on the finished floor. Clear opening 1.20 x 2.30 m,
// jamb depth 0.35 m, street side +Z. Upper and lower leaves swing independently.
export const view=[.46,.29,1];
export function createProp(){
  const group=(name,parent)=>{const g=new THREE.Group();g.name=name;if(parent)parent.add(g);return g;};
  const root=group('Split freight door and rebated frame');
  const frame=group('Fixed casing and hinge sockets',root);
  const top=group('Upper glazed door',root),base=group('Lower cargo door',root);
  const pinX=-.602,pinZ=.216;
  top.position.set(pinX,1.082,pinZ);base.position.set(pinX,.018,pinZ);
  const mat=(name,color,metalness=.07,roughness=.61)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const teal=mat('Dark teal painted door frame',0x255052),
        green=mat('Marine green painted stiles',0x326e65),
        raised=mat('Rubbed green paint',0x4d8d79),
        dark=mat('Deep green rebates',0x173e3e),
        oak=[mat('Golden oak boards',0xc58345),mat('Dark varnished oak',0xae6633),mat('Light amber oak',0xd49351)],
        grain=mat('Open oak grain',0x854522),
        glint=mat('Exposed wood fibres',0xe5aa69),
        rust=mat('Weathered oxblood rail',0x963927,.24,.5),
        vermilion=mat('Red lead edge paint',0xbf5738,.21,.47),
        iron=mat('Forged hinge straps',0x34474e,.5,.52),
        steel=mat('Satin blue steel',0x72868e,.53,.43),
        polished=mat('Worn steel edges',0xa6b0ac,.62,.39),
        brass=mat('Honey brass joinery',0xdca451,.57,.35),
        bronze=mat('Brown cast bronze',0x995e36,.46,.46),
        glass=mat('Blue green rippled glass',0x49858d,.28,.24),
        glass2=mat('Smoke tinted glazing',0x41767f,.25,.26),
        sky=mat('Sky glints in old glass',0x7fb4b6,.24,.27);
  const pi=Math.PI,sides=[-1,1];
  const batches=new Map();
  let seed=550;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function put(parent,m,g,x=0,y=0,z=0){
    if(!batches.has(parent))batches.set(parent,new Map());
    const b=batches.get(parent);
    if(!b.has(m))b.set(m,[]);
    const p=parent.position;
    g.translate(x-p.x,y-p.y,z-p.z);
    b.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(parent,m,x,y,z,w,h,d,b=0,a=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    put(parent,m,g.rotateZ(a),x,y,z);
  }
  function cyl(parent,m,x,y,z,r,h,axis='y',n=14,rt=r){
    let g=new THREE.CylinderGeometry(rt,r,h,n);
    if(axis==='z')g.rotateX(pi/2);
    if(axis==='x')g.rotateZ(-pi/2);
    put(parent,m,g,x,y,z);
  }
  function slice(parent,m,path,z,s=1){
    const g=new THREE.ShapeGeometry(new THREE.Shape(path.map(([x,y])=>new THREE.Vector2(x*s,y))));
    if(s===-1)g.rotateY(pi);
    put(parent,m,g,0,0,z);
  }
  function plate(parent,m,path,z,d=.013){
    const shape=new THREE.Shape(path.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-.004,bevelSize:.002,bevelThickness:.002,bevelSegments:1});
    put(parent,m,g,0,0,z-d*.5+.002);
  }
  function stud(parent,x,y,z,s=1,r=.012,m=brass){
    cyl(parent,m,x,y,z+s*.005,r,.011,'z',6);
  }
  function bow(parent,x,y,z,s=1){
    const p=[[-.106,0],[-.097,.045],[-.075,.068],[.075,.068],[.097,.045],[.106,0]].map(([v,t])=>new THREE.Vector3(x,y+v,z+s*t));
    put(parent,brass,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),14,.013,9,false));
    for(const k of sides){
      cyl(parent,bronze,x,y+k*.106,z,.032,.018,'z');
      cyl(parent,brass,x,y+k*.106,z+s*.01,.023,.012,'z',10);
    }
  }
  // Casing with cast foot blocks, return beads, jointed stops and a weather cap.
  for(const e of sides){
    box(frame,teal,e*.664,1.15,0,.128,2.30,.35,.009);
    box(frame,dark,e*.621,1.154,-.027,.088,2.292,.109,.006);
    box(frame,green,e*.676,1.201,.174,.103,2.211,.026,.006);
    box(frame,raised,e*.724,1.206,.19,.015,2.164,.014,.004);
    box(frame,dark,e*.682,1.188,-.174,.073,2.231,.019,.004);
    box(frame,iron,e*.672,.083,0,.148,.166,.384,.012);
    box(frame,steel,e*.673,.164,0,.152,.035,.389,.006);
    box(frame,iron,e*.669,2.249,0,.136,.104,.369,.006);
    for(const s of sides){
      for(const y of [.075,2.246])stud(frame,e*.672,y,s*.193,s,.018,polished);
      for(const y of [.514,1.011,1.408,1.868])stud(frame,e*.692,y,s*.187,s,.013,steel);
    }
  }
  box(frame,teal,0,2.378,0,1.461,.156,.352,.009);
  box(frame,dark,0,2.411,0,1.487,.035,.377,.006);
  box(frame,green,0,2.46,.013,1.517,.051,.42,.012);
  box(frame,raised,0,2.481,.014,1.509,.014,.422,.004);
  box(frame,brass,0,2.424,.187,1.462,.009,.009,.002);
  for(const s of sides){
    box(frame,dark,0,2.347,s*.178,1.28,.071,.012,.004);
    for(const x of [-.687,-.561,-.274,0,.274,.561,.687])stud(frame,x,2.349,s*.183,s,.014,steel);
  }
  // Individually tongued boards with longitudinal wood grain on both faces.
  function infill(parent,bottom,height){
    for(let i=0;i<9;i++){
      const x=(i-4)*.109;
      box(parent,oak[[1,0,2,0,1,0,2,1,0][i]],x,bottom+height/2,.093,.108,height,.061,.004);
      for(const s of sides)for(let j=0;j<6;j++){
        const u=x+(rand()-.5)*.094,l=height*(.073+.31*rand()),w=.0008+.0021*rand();
        const v=bottom+.022+rand()*(height-l-.04);
        slice(parent,j%3===1?glint:grain,[[u,v],[u+w,v+l*.41],[u+.0006,v+l],[u-w*.68,v+l*.31]],.093+s*.0309,s);
      }
    }
  }
  infill(base,.119,.87);
  infill(top,1.161,.394);
  for(const [panel,b,t] of [[base,.018,1.059],[top,1.082,2.29]]){
    for(const s of sides){
      box(panel,green,s*.538,(b+t)/2,.096,.103,t-b,.103,.006);
      box(panel,raised,s*.492,(b+t)/2,.142,.016,t-b-.014,.019,.004);
      for(const h of [b+.139,t-.135])stud(panel,s*.536,h,.148,1,.011,bronze);
    }
    for(const h of [b+.055,t-.055]){
      box(panel,green,0,h,.096,.99,.11,.103,.005);
      box(panel,teal,0,h,.148,.973,.067,.009,.003);
    }
    // Interior iron corner plates also carry the hinge bolt tails.
    for(const h of [b+.061,t-.061]){
      box(panel,iron,-.396,h,.037,.331,.058,.015,.006);
      for(const x of [-.534,-.406,-.263])stud(panel,x,h,.029,-1,.011,steel);
    }
  }
  // Back-raked lower brace, kick plate and independent upper drip moulding.
  box(base,teal,0,.542,.137,1.199,.111,.039,.006,.666);
  box(base,green,0,.542,.157,1.166,.073,.016,.004,.666);
  box(base,green,0,.542,.055,1.21,.099,.037,.005,.666);
  for(const s of sides){
    stud(base,s*.422,.542+s*.332,.166,1,.015,brass);
    stud(base,s*.422,.542+s*.332,.036,-1,.013,iron);
  }
  box(base,steel,0,.068,.156,1.17,.094,.017,.006);
  box(base,polished,0,.036,.167,1.161,.014,.009,.003);
  for(let j=0;j<9;j++)stud(base,.136*(j-4),.087,.164,1,.009,iron);
  box(base,rust,0,1.027,.159,1.172,.065,.066,.007);
  box(base,vermilion,0,1.056,.165,1.175,.015,.079,.004);
  box(top,bronze,0,1.101,.158,1.176,.039,.031,.006);
  // Four safety lights over a solid lower field.
  box(top,green,0,1.563,.095,.998,.096,.101,.005);
  for(const s of sides){
    box(top,raised,0,1.612,.092+s*.032,.968,.021,.031,.004);
    box(top,teal,0,2.175,.092+s*.032,.968,.022,.03,.004);
  }
  for(let k=0;k<4;k++){
    const x=(k-1.5)*.241;
    box(top,k%3?glass:glass2,x,1.891,.096,.242,.557,.025,.003);
    for(const s of sides){
      const a=x-.103,b=x+.103,y=1.764+.058*(k%3);
      slice(top,sky,[[a,y],[b,y+.179],[b,y+.237],[a,y+.058]],.096+s*.0129,s);
      slice(top,sky,[[a,y-.029],[b,y+.15],[b,y+.163],[a,y-.016]],.096+s*.0129,s);
    }
  }
  for(const x of [-.482,-.241,0,.241,.482]){
    box(top,teal,x,1.894,.096,.036,.571,.088,.005);
    box(top,raised,x,1.894,.143,.014,.556,.011,.003);
  }
  for(const h of [1.723,1.986]){
    cyl(top,iron,0,h,.166,.012,1.077,'x',10);
    for(const x of [-.527,0,.527]){
      box(top,steel,x,h,.158,.036,.056,.044,.005);
      stud(top,x,h,.182,1,.009,brass);
    }
  }
  // Split barrels alternate cheeks fixed to the frame and to each moving leaf.
  for(const [panel,h] of [[base,.181],[base,.891],[top,1.235],[top,2.227]]){
    box(frame,iron,-.655,h,.199,.107,.113,.025,.007);
    for(const d of sides){
      cyl(frame,iron,pinX,h+d*.059,pinZ,.031,.046);
      cyl(frame,brass,pinX,h+d*.087,pinZ,.029,.013);
      stud(frame,-.679,h+d*.033,.211,1,.011);
    }
    cyl(panel,steel,pinX,h,pinZ,.031,.07);
    box(panel,iron,-.555,h,.187,.1,.073,.07,.006);
    const y=h;
    plate(panel,iron,[[-.566,y-.044],[-.453,y-.044],[-.401,y-.028],[-.205,y-.022],[-.166,y-.04],[-.088,y],[-.166,y+.04],[-.205,y+.022],[-.401,y+.028],[-.453,y+.044],[-.566,y+.044]],.171,.02);
    for(const x of [-.475,-.363,-.167]){
      cyl(panel,iron,x,h,.142,.021,.045,'z',10);
      stud(panel,x,h,.182,1,.014);
    }
  }
  // Two escutcheons, bronze pulls and rotating turnbuckle catches.
  for(const [panel,h] of [[base,.735],[top,1.354]]){
    box(panel,iron,.53,h,.156,.083,.177,.02,.011);
    box(frame,iron,.645,h,.198,.071,.097,.024,.008);
    box(frame,bronze,.627,h,.217,.032,.061,.021,.004);
    const latch=group('Swivel latch',panel);
    latch.position.set(.514-pinX,h-panel.position.y,.185-pinZ);
    box(latch,brass,.038+latch.position.x,latch.position.y,latch.position.z,.125,.032,.028,.005);
    cyl(panel,bronze,.514,h,.185,.036,.054,'z');
    cyl(panel,brass,.514,h,.217,.025,.019,'z',8);
    for(const d of sides)stud(panel,.531,h+.064*d,.167);
    box(panel,rust,.376,h,.143,.071,.276,.046,.009);
    bow(panel,.376,h,.171);
    bow(panel,.535,h,.044,-1);
  }
  for(const [parent,materials] of batches)for(const [material,pieces] of materials){
    const mesh=new THREE.Mesh(mergeGeometries(pieces),material);
    mesh.name=material.name;parent.add(mesh);
  }
  return root;
}

export function setState(root,active){
  for(const name of ['Upper glazed door','Lower cargo door']){
    const door=root.getObjectByName(name);
    door.getObjectByName('Swivel latch').rotation.z=active?Math.PI/2:0;
    door.rotation.y=active?-Math.PI*.54:0;
  }
}
