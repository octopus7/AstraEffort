import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Portable case, 430 x 280 mm footprint. Rear hinge is just behind the lid.
export const view = [.56, .375, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Oak works dispensary case';
  const {sin,cos,PI} = Math;

  // Quarter-sawn oak. Meandering growth lines bend around the two small
  // knots, with a second, finer pass for the open vessels of the grain.
  function timberTexture() {
    if (typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=512;
    c.height=256;
    const g=c.getContext('2d'), data=g.createImageData(512,256);
    let seed=699;
    const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for (let j=0;j<256;++j) {
      const v=j/256*2*PI;
      for (let i=0;i<512;++i) {
        const u=i/512*2*PI;
        const a=sin(u/2-.86)*4.6,b=sin(v/2-2.13)*2.7;
        const x=sin(u/2-2.26)*6.4,y=sin(v/2-.86)*3.9;
        const k=a*a+b*b,l=x*x+y*y;
        const ripple=.085*sin(u+sin(5*v))+.026*sin(3*u+2*v)+.012*cos(7*u-5*v);
        const w=v+ripple+1.9*b*Math.exp(-k)+1.88*y*Math.exp(-l);
        const fine=24*w+.5*sin(16*w+u);
        const streak=sin(7*w+cos(u))*.46+cos(13*w)*.45;
        const pores=15*Math.pow(.5+.5*cos(fine),4)+9*Math.pow(.5+.5*sin(54*w),10);
        const burl=44*(Math.exp(-k*13)+Math.exp(-l*11));
        const p=235+19*streak-pores-burl+13*(rand()-.5);
        const h=4*(j*512+i);
        data.data[h]=p+3;
        data.data[h+1]=p;
        data.data[h+2]=p-3;
        data.data[h+3]=255;
      }
    }
    g.putImageData(data,0,0);
    const grain=new THREE.CanvasTexture(c);
    grain.colorSpace=THREE.SRGBColorSpace;
    grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
    grain.anisotropy=4;
    return grain;
  }
  const timber=timberTexture(), grainSize=.49;
  const finish=(name,color,roughness=.6,metalness=0,map=null)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors:true});
  const oak=finish('Oiled honey oak',0xc48148,.64,0,timber);
  const heart=finish('Dark oak heartwood',0x94532f,.68,0,timber);
  const edge=finish('Sun-warmed oak moulding',0xd39a5b,.58,0,timber);
  const iron=finish('Blued wrought iron',0x303d42,.46,.63);
  const green=finish('Bottle green enamel',0x255052,.4,.42);
  const brass=finish('Old brass',0xbc8842,.36,.68);
  const bright=finish('Worn brass arrises',0xe1b665,.31,.59);

  // Bake solid pieces by pivot and finish. Box projection keeps the wood
  // fibres parallel to the length of each member, even on the bevels.
  const batches=new Map();
  function add(m,geometry,axis=0,tone=1,parent=root) {
    if (!batches.has(parent)) batches.set(parent,new Map());
    const set=batches.get(parent);
    if (!set.has(m)) set.set(m,{p:[],n:[],uv:[],c:[]});
    const b=set.get(m);
    const g=geometry.index?geometry.toNonIndexed():geometry;
    const {position:p,normal:n,uv}=g.attributes;
    for(let i=0;i<p.count;i++) {
      const pos=[p.getX(i),p.getY(i),p.getZ(i)];
      const normal=[n.getX(i),n.getY(i),n.getZ(i)];
      b.p.push(...pos);
      b.n.push(...normal);
      if (m.map || !uv) {
        const u=(axis+1)%3,v=(axis+2)%3;
        const end=Math.abs(normal[axis])>.88;
        const along=end?pos[u]:pos[axis];
        const across=end?pos[v]:Math.abs(normal[u])>Math.abs(normal[v])?pos[v]:pos[u];
        b.uv.push(along/grainSize+tone*.72,across/grainSize*3.4+tone*3.04);
        const k=end?tone*.807:tone;
        b.c.push(k,k,k);
      } else {
        b.uv.push(uv.getX(i),uv.getY(i));
        b.c.push(tone,tone,tone);
      }
    }
    if (g!==geometry) g.dispose();
    geometry.dispose();
  }
  function box(m,x,y,z,w,h,d,r=0,t=1,parent=root) {
    const axis=w>=h&&w>=d?0:h>=d?1:2;
    const g=r>0 ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    add(m,g.translate(x,y,z),axis,t,parent);
  }
  function peg(m,x,y,z,r,h,axis=2,sides=10,t=1,parent=root) {
    const g=new THREE.CylinderGeometry(r,r,h,sides);
    if (axis===0) g.rotateZ(-PI/2);
    if (axis===2) g.rotateX(PI/2);
    add(m,g.translate(x,y,z),axis,t,parent);
  }

  const enamel=finish('Ivory vitreous enamel',0xffedc8,.34,.12);
  const red=finish('Vermilion enamel',0xae3028,.4,.14);
  const hide=finish('Oxblood saddle leather',0x63372b,.62);
  const linen=finish('Unbleached cotton',0xeee0c3,.91);
  const amber=finish('Amber apothecary glass',0x754222,.19,.22);
  const cork=finish('Pressed cork stoppers',0xc49b62,.85);
  function pivot(name,x,y,z,parent=root) {
    const group=new THREE.Group();
    group.name=name;
    group.position.set(x,y,z);
    parent.add(group);
    return group;
  }

  // The lid, handle and each clasp turn about their actual hinge pins.
  const lid=pivot('Hinged cover',0,.17,-.141);
  const carry=pivot('Leather grip',0,.074,.141,lid);
  box(heart,0,.017,0,.43,.023,.277,.003);
  box(oak,0,.029,0,.422,.009,.269,.0014,1.04);
  box(heart,0,.037,0,.39,.013,.233,.002,.77);
  for (const sign of [-1,1]) {
    box(oak,0,.099,sign*.124,.418,.137,.018,.0022,sign===1?1:.94);
    box(oak,sign*.201,.099,0,.018,.137,.231,.0022,sign===1?1.07:.93);
    box(edge,sign*.201,.163,0,.021,.011,.23,.0015);
    box(edge,0,.163,sign*.125,.42,.011,.019,.0015);
    box(heart,sign*.21,.094,0,.002,.003,.232,0,.7);
    box(heart,0,.094,sign*.133,.416,.003,.002,0,.7);
    box(heart,sign*.21,.041,0,.003,.007,.23,.001);
    box(heart,0,.041,sign*.133,.414,.007,.003,.001);
    // Dovetailed ends, reinforced with folded metal corner shoes.
    for (const end of [-1,1]) {
      const x=sign*.194, z=end*.117;
      box(hide,x,.003,z,.033,.006,.023,.0015);
      for (let j=0;j<3;++j) {
        const y=.065+j*.032;
        box(heart,sign*.201,y,end*.133,.018,.015,.003,.0007,1.14);
        box(edge,sign*.21,y-.013,end*.103,.003,.012,.026,.0007,.83);
      }
      box(green,sign*.214,.029,end*.111,.006,.044,.056,.0014);
      box(green,sign*.19,.029,end*.137,.054,.044,.006,.0014);
      box(brass,sign*.213,.027,end*.132,.009,.041,.015,.0014);
      for (const y of [.019,.039]) {
        peg(bright,sign*.219,y,end*.096,.0037,.005,0);
        peg(bright,sign*.179,y,end*.141,.0037,.005,2);
      }
    }
  }

  // Raised enamel badge in a spun brass bezel.
  peg(iron,0,.1,.135,.063,.006,2,48);
  peg(brass,0,.1,.139,.0605,.005,2,48);
  peg(enamel,0,.1,.142,.056,.0034,2,48);
  function cross(parent,x,y,z,size,material) {
    const s=size/6;
    const path=new THREE.Shape();
    const points=[[-1,-3],[1,-3],[1,-1],[3,-1],[3,1],[1,1],[1,3],[-1,3],[-1,1],[-3,1],[-3,-1],[-1,-1]];
    path.moveTo(-s,-3*s);
    for(const p of points.slice(1)) path.lineTo(p[0]*s,p[1]*s);
    path.closePath();
    const g=new THREE.ExtrudeGeometry(path,{depth:.001,bevelThickness:.0007,bevelSize:.0007,bevelSegments:1});
    add(material,g.translate(x,y,z),0,1,parent);
  }
  cross(root,0,.1,.144,.084,red);
  for(const s of [-1,1]) {
    peg(brass,s*.049,.10,.144,.0032,.002,2);
    box(iron,s*.049,.1,.1453,.0037,.0007,.0004);
  }

  // Rebated lid and a framed panel. Z coordinates are local to its back edge.
  for(const s of [-1,1]) {
    box(oak,0,.019,.141+s*.124,.418,.037,.019,.002,1.08,lid);
    box(oak,s*.201,.019,.141,.018,.037,.23,.002,.97,lid);
    box(heart,0,.004,.141+s*.125,.424,.0075,.022,.001,.84,lid);
    box(heart,s*.201,.004,.141,.021,.0075,.232,.001,.83,lid);
  }
  box(heart,0,.042,.141,.431,.019,.277,.0028,1,lid);
  box(oak,0,.053,.141,.409,.012,.254,.0035,1.11,lid);
  for(const sign of [-1,1]) {
    box(heart,0,.059,.141+sign*.102,.361,.0015,.003,0,.94,lid);
    box(heart,sign*.18,.059,.141,.003,.0015,.206,0,.94,lid);
    box(edge,0,.059,.141+sign*.098,.353,.0016,.002,0,1,lid);
    box(edge,sign*.176,.059,.141,.002,.0016,.198,0,1,lid);
    for(const end of [-1,1]) {
      box(green,sign*.214,.032,.141+end*.11,.005,.041,.058,.001,1,lid);
      box(green,sign*.19,.032,.141+end*.137,.054,.041,.005,.001,1,lid);
      box(brass,sign*.212,.032,.141+end*.131,.009,.04,.016,.0015,1,lid);
      peg(bright,sign*.218,.032,.141+end*.092,.004,.005,0,10,1,lid);
      peg(bright,sign*.18,.032,.141+end*.14,.004,.005,2,10,1,lid);
    }

    const x=sign*.124;
    // Rear butt hinges in three alternating knuckles.
    box(brass,x,.15,-.136,.056,.038,.006,.001);
    box(brass,x,.019,.005,.056,.038,.006,.001,1,lid);
    peg(bright,x,.17,-.141,.007,.067,0,14);
    peg(brass,x,0,0,.008,.029,0,14,1,lid);
    for (const k of [-1,1]) {
      peg(iron,x+k*.015,.144,-.14,.0037,.004,2,10);
      peg(iron,x+k*.015,.024,.001,.0037,.004,2,10,1,lid);
    }
    // The hasp folds from the lid onto a keeper in the front board.
    const clasp=pivot(sign>0?'Right clasp':'Left clasp',x,.026,.286,lid);
    box(iron,x,.142,.137,.044,.052,.007,.0025);
    box(brass,x,.141,.141,.039,.042,.006,.0025);
    box(brass,x,.026,.278,.045,.03,.008,.002,1,lid);
    peg(bright,x,.026,.286,.0055,.044,0,12,1,lid);
    for(const k of [-1,1]) {
      box(bright,k*.013,-.031,0,.006,.058,.005,.0011,1,clasp);
      peg(iron,x+k*.014,.127,.144,.0029,.003,2,10);
    }
    box(brass,0,-.016,0,.029,.026,.0055,.0013,1,clasp);
    box(brass,0,-.062,0,.032,.009,.007,.0013,1,clasp);
    peg(bright,x,.15,.149,.008,.015,2,12);
    box(iron,x,.15,.157,.014,.004,.004,.001);
  }

  // Double-thickness curved carrying handle and its riveted brass saddles.
  for(const s of [-1,1]) {
    box(green,s*.092,.062,.141,.055,.007,.045,.002,1,lid);
    for(const t of [-1,1]) {
      box(brass,s*.092,.07,.141+t*.015,.027,.018,.006,.0015,1,lid);
      peg(bright,s*.112,.067,.141+t*.012,.003,.004,1,10,1,lid);
    }
    peg(bright,s*.092,0,0,.005,.044,2,12,1,carry);
  }
  const grip=new THREE.Shape();
  grip.moveTo(-.099,-.005);
  grip.bezierCurveTo(-.074,-.005,-.093,.045,-.045,.045);
  grip.lineTo(.045,.045);
  grip.bezierCurveTo(.093,.045,.074,-.005,.099,-.005);
  grip.lineTo(.099,.007);
  grip.bezierCurveTo(.086,.007,.096,.061,.045,.061);
  grip.lineTo(-.045,.061);
  grip.bezierCurveTo(-.096,.061,-.086,.007,-.099,.007);
  grip.closePath();
  const hand=new THREE.ExtrudeGeometry(grip,{depth:.019,bevelSize:.0017,bevelThickness:.0017,bevelSegments:2,curveSegments:9});
  add(hide,hand.translate(0,0,-.0095),0,1,carry);
  box(hide,0,.053,0,.095,.022,.029,.005,1.13,carry);
  for (const sign of [-1,1]) box(brass,sign*.047,.053,0,.007,.023,.03,.002,1,carry);

  // The divided tray is integral to the case. Contents lift out individually.
  box(heart,0,.075,-.006,.386,.073,.008,.001);
  box(heart,-.033,.075,-.062,.007,.073,.106,.001);
  box(heart,.041,.071,.057,.007,.065,.118,.001);
  for (let i=0;i<2;++i) {
    const vial=pivot(i?'Liniment vial':'Antiseptic vial',-.15+.077*i,.044,-.063);
    peg(amber,0,.035,0,.03,.068,1,20,i?.79:1,vial);
    const shoulder=new THREE.CylinderGeometry(.015,.03,.015,20);
    add(amber,shoulder.translate(0,.076,0),1,1,vial);
    peg(amber,0,.09,0,.015,.021,1,20,1,vial);
    peg(amber,0,.098,0,.018,.009,1,20,1.2,vial);
    peg(cork,0,.106,0,.014,.012,1,16,1,vial);
    peg(linen,0,.039,0,.0304,.036,1,20,1,vial);
    peg(i?green:red,0,.046,0,.0306,.004,1,20,1,vial);
  }
  for (let i=0;i<3;++i) {
    const roll=pivot('Rolled cotton bandage '+(i+1),.006+.072*i,.044,-.061);
    peg(linen,0,.049,0,.033,.098,1,20,1,roll);
    peg(green,0,.047,0,.0335,.019,1,20,1.14,roll);
    for (let k=0;k<4;k++) {
      peg(linen,0,.098+k*.00055,0,.03-.006*k,.001,1,20,k%2?.98:.72,roll);
    }
    peg(hide,0,.101,0,.006,.002,1,14,.72,roll);
  }
  for(let j=0;j<2;j++) {
    const parcel=pivot(j?'Gauze pads':'Folded triangular dressings',j?.117:-.074,.044,.055);
    const w=j?.125:.202;
    for(let k=0;k<4;k++) {
      box(linen,.001*(k%2),.011+k*.021,0,w-.003*(k%3),.022,.098,.006,.91+.03*k,parcel);
    }
    box(j?green:red,0,.044,0,.028,.088,.099,.002,1,parcel);
    box(enamel,0,.0884,0,.018,.001,.047,0,1,parcel);
  }
  // Enamel cross plate held by four screws inside the recessed lid.
  box(green,0,.03,.141,.245,.004,.157,.0015,1,lid);
  box(enamel,0,.027,.141,.229,.003,.14,.001,1,lid);
  box(red,0,.025,.141,.089,.0018,.03,.0005,1,lid);
  box(red,0,.0249,.141,.03,.0018,.089,.0005,1,lid);
  for(const s of [-1,1]) for(const t of [-1,1]) {
    peg(brass,s*.104,.024,.141+t*.061,.004,.004,1,10,1,lid);
  }

  for (const [parent,set] of batches) {
    for (const [material,{p,n,uv,c}] of set) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      const part=new THREE.Mesh(g,material);
      part.name=material.name;
      parent.add(part);
    }
  }
  return root;
}

export function setState(root,active) {
  const angle=active?1:0;
  root.getObjectByName('Hinged cover').rotation.x=-1.815*angle;
  root.getObjectByName('Leather grip').rotation.x=-1.28*angle;
  root.getObjectByName('Left clasp').rotation.x=-1.14*angle;
  root.getObjectByName('Right clasp').rotation.x=-1.14*angle;
}
