import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.56, .27, 1];

export function createProp() {
  const root = new T.Group();
  root.name = 'Dune | Combat shotgun';
  function group(name, parent) {
    const g = new T.Group();
    g.name = name;
    parent.add(g);
    return g;
  }
  const gun = group('Field finish', root);
  const stock = group('Full stock', gun);
  const action = group('Receiver', gun);
  const fore = group('Fluted slide', gun);
  const tubes = group('Barrel and shroud', gun);
  const rack = group('Cartridge saddle', gun);
  const slide = group('Port shutter', gun);
  const sights = group('Raised sights', gun);
  const finish = (name, color, metalness, roughness) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness });
  const body = finish('Blued metal',0x364650,.64,.38);
  const steel = finish('Polished graphite',0x596970,.72,.34);
  const seam = finish('Black oxide',0x1e282f,.52,.48);
  const cavity = finish('Dark recess',0x10161b,.09,.9);
  const pewter = finish('Worn edge',0x9daba9,.73,.37);
  const rubber = finish('Charcoal grip',0x252b2d,.07,.77);
  const pad = finish('Ribbed rubber',0x424b49,.12,.67);
  const earth = finish('Warm sand',0xbf9058,.12,.58);
  const tan = finish('Buff trim',0xd9ae73,.18,.5);
  const umber = finish('Dark walnut',0x735138,.1,.68);
  const brown = finish('Burnished ochre',0x996d40,.22,.52);
  const orange = finish('Signal orange',0xf2752c,.16,.43);
  const red = finish('Oxide red',0xb23723,.12,.5);
  const brass = finish('Honey brass',0xe5ac4e,.61,.38);
  const cream = finish('Pale ceramic',0xffefbe,.07,.4);
  const green = finish('Patina',0x528579,.31,.54);
  function mesh(g, name, geo, mat, x=0, y=0, z=0) {
    const m = new T.Mesh(geo,mat);
    m.name = name;
    m.position.set(x,y,z);
    g.add(m);
    return m;
  }
  // Bevel the silhouette while keeping a broad, flat face on each side.
  function shell(g,name,xy,width,mat,z=0,edge=0,cut) {
    const path = xy.map(([x,y])=>new T.Vector2(x,y));
    const shape = new T.Shape(path);
    if (cut) shape.holes.push(new T.Path(cut.map(([x,y])=>new T.Vector2(x,y))));
    const depth = width-2*edge;
    const geo = new T.ExtrudeGeometry(shape,{
      depth,bevelEnabled:edge>0,bevelSegments:1,bevelSize:edge,bevelThickness:edge
    });
    geo.translate(0,0,-depth*.5);
    return mesh(g,name,geo,mat,0,0,z);
  }
  function slab(g,name,x,y,z,w,h,d,mat,b=0) {
    const a = w*.5-b, c = h*.5-b;
    return shell(g,name,[[x-a,y-c],[x+a,y-c],[x+a,y+c],[x-a,y+c]],d,mat,z,b);
  }
  function disk(g,name,x,y,z,r,h,mat,n=10) {
    const m = mesh(g,name,new T.CylinderGeometry(r,r,h,n),mat,x,y,z);
    m.rotation.x = Math.PI/2;
    return m;
  }
  // Variable-section loft. Its cross-section can be circular or a hand-cut polygon.
  function loft(g,name,bands,y0,mat,section=16,caps=true) {
    const ring = typeof section === 'number'
      ? Array.from({length:section},(_,i)=>{
          const a=2*Math.PI*(i+.5)/section;
          return [Math.cos(a),Math.sin(a)];
        })
      : section;
    const pos=[], uv=[];
    const n=ring.length, end=bands.length-1;
    const point=(k,i)=>[bands[k][0],bands[k][1]*ring[i][0],bands[k][1]*ring[i][1]];
    const tri=(a,b,c,t)=>{pos.push(...a,...b,...c);uv.push(...t)};
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      for(let k=0;k<end;k++){
        const a=point(k,i),b=point(k,j),c=point(k+1,j),d=point(k+1,i);
        const s=i/n,t=(i+1)/n,u=k/end,v=(k+1)/end;
        tri(a,b,c,[u,s,u,t,v,t]);tri(a,c,d,[u,s,v,t,v,s]);
      }
      if(caps) {
        tri([bands[0][0],0,0],point(0,j),point(0,i),[0,0,1,0,1,1]);
        tri([bands[end][0],0,0],point(end,i),point(end,j),[0,0,1,0,1,1]);
      }
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.computeVertexNormals();
    return mesh(g,name,geom,mat,0,y0,0);
  }
  function pin(g,x,y,z,r) {
    const s=Math.sign(z);
    disk(g,'Recess',x,y,z,r+1.2,1.4,cavity,12);
    disk(g,'Stud',x,y,z+s*.85,r,1.6,steel,10);
    disk(g,'Hex socket',x,y,z+s*1.7,r*.52,.7,seam,6);
  }

  // Deep, curved comb, a tapered wrist and a soft vented heel.
  shell(stock,'Sand composite',[
    [-466,9],[-449,123],[-437,131],[-311,139],[-290,136],[-254,120],
    [-237,119],[-222,124],[-193,144],[-177,143],[-172,94],[-197,72],
    [-216,35],[-241,41],[-255,52],[-249,69],[-254,77],[-267,78],
    [-289,68],[-432,12]
  ],48,earth,0,5);
  shell(stock,'Heel spacer',[[-476,5],[-457,129],[-447,129],[-464,6]],51,umber,0,2);
  shell(stock,'Butt trim',[[-482,5],[-464,129],[-456,129],[-474,5]],52,tan,0,1.2);
  shell(stock,'Recoil pad',[
    [-496,7],[-478,127],[-472,132],[-465,132],[-483,5],[-490,1]
  ],56,rubber,0,2.8);
  for(let i=0;i<9;i++){
    const x=-492+i*1.9,y=16+13*i;
    shell(stock,'Heel tread',[[x-4,y],[x-3,y+5],[x+4,y+5],[x+3,y]],57,pad,0,1);
  }
  shell(stock,'Comb cushion',[
    [-445,119],[-438,132],[-418,139],[-314,147],[-298,144],
    [-281,135],[-296,124],[-362,120],[-416,115]
  ],55,rubber,0,3);
  shell(stock,'Cloth strip',[[-432,132],[-415,139],[-314,147],[-301,145],
    [-314,141],[-412,134]],55.4,pad,0,.9);
  shell(stock,'Throat band',[[-205,84],[-207,137],[-191,148],[-177,145],[-175,91],[-191,77]],
    50,umber,0,2.2);
  shell(stock,'Collar',[[-191,84],[-193,149],[-181,153],[-167,152],[-165,90],[-181,82]],
    52,seam,0,2);
  for(const s of [-1,1]) {
    shell(stock,'Grip border',[
      [-295,119],[-266,110],[-240,108],[-216,119],[-212,102],[-225,71],
      [-239,53],[-248,56],[-242,72],[-251,88],[-280,97]
    ],3.8,umber,23.8*s,1.2);
    shell(stock,'Grip insert',[
      [-285,113],[-260,105],[-239,104],[-220,112],[-219,103],[-231,72],
      [-240,62],[-238,76],[-249,92],[-274,100]
    ],3.4,rubber,26*s,.8);
    for(let i=0;i<5;i++){
      const x=-244+1.3*i,y=80+5.3*i;
      shell(stock,'Wrist knurl',[[x+5,y],[x+17,y+3],[x+16,y+5],[x+4,y+2]],
        1.6,pad,s*27.4,.35);
    }
    shell(stock,'Toe inset',[[-460,16],[-456,45],[-404,44],[-420,32]],
      2.4,brown,s*24,.75);
    pin(stock,-447,31,s*25.1,4.3);
    pin(stock,-197,124,s*25,3);
    shell(stock,'Sling pocket',[[-313,102],[-306,118],[-293,115],[-300,99]],
      3.4,umber,s*24,1);
    shell(stock,'Sling cut',[[-310,104],[-305,114],[-297,112],[-302,102]],
      2,cavity,s*26,.55);
  }
  shell(stock,'Inlaid stock panel',[[-449,55],[-440,110],[-318,119],[-330,89],[-413,56]],
    3,brown,-24,.8);
  shell(stock,'Recessed center',[[-443,60],[-435,106],[-324,114],[-334,92],[-416,60]],
    2.4,earth,-26,.8);
  for(let i=0;i<4;i++) {
    const x=-421+i*18, y=67+i*6;
    shell(stock,'Raked stock flute',[[x,y],[x+6,y+31-i*5],[x+13,y+31-i*5],[x+7,y]],
      1.8,umber,-27.35,.55);
  }

  // Spare shells are held by individual dark webbing loops.
  shell(rack,'Leather carrier',[[-453,53],[-442,109],[-339,114],[-328,106],[-333,75],[-412,45],[-445,44]],
    7,umber,26.2,1.8);
  shell(rack,'Backing plate',[[-449,54],[-439,104],[-341,109],[-335,101],[-341,77],[-414,50],[-444,49]],
    4,rubber,30,1);
  for(let i=0;i<4;i++){
    const shellSeat=group('Spare '+(i+1),rack);
    shellSeat.position.set(-431+i*25,81+3*i,40.7);
    shellSeat.rotation.z=1.39;
    loft(shellSeat,'Crimped case',[[-31,8],[-30,10],[20,10]],0,i===3?green:red,12);
    loft(shellSeat,'Shell head',[[18,10],[19,10.45],[29,10.45],[29,11.35],[32,11.35],[33,10]],0,brass,12);
    loft(shellSeat,'Center disk',[[32.8,4],[33.25,4]],0,steel,10);
    loft(shellSeat,'Woven loop',[[-12,10.4],[-10,11.8],[8,11.8],[10,10.4]],0,rubber,12);
    for(const j of [-9,7]) loft(shellSeat,'Loop seam',[[j,11.6],[j,12],[j+1,12],[j+1,11.6]],0,pad,12,false);
    loft(shellSeat,'Case stripe',[[-25,9.9],[-25,10.2],[-22,10.2],[-22,9.9]],0,i===3?cream:orange,12,false);
  }

  // Chamfered receiver with a sliding bright side window.
  const casing=[[-178,95],[-179,142],[-164,158],[-148,163],[35,163],[45,154],[45,99],
    [36,92],[-46,92],[-61,87],[-163,87]];
  shell(action,'Receiver body',casing,51,body,0,4.5);
  shell(action,'Lower spine',[[-167,86],[-160,82],[-63,82],[-46,90],[-59,99],[-161,97]],
    46,seam,0,2);
  shell(action,'Front socket',[[29,94],[46,95],[55,103],[55,148],[45,156],[31,156]],
    53,seam,0,2.5);
  for(const s of [-1,1]){
    shell(action,'Side ledge',[[-167,103],[-153,98],[-71,98],[-51,104],[27,104],[27,109],
      [-67,109],[-76,105],[-146,105],[-157,112]],3.5,steel,s*26,.8);
    pin(action,-154,124,s*25.6,5.5);
    pin(action,-122,113,s*25.6,3.6);
    pin(action,37,112,s*26.6,3.5);
    disk(action,'Cross safety',-156,95,23*s,5.5,6,seam);
    disk(action,'Ember stud',-156,95,26*s,3.4,1.6,orange);
    shell(action,'Small relief',[[-148,144],[-134,155],[-118,155],[-131,144]],2.1,seam,s*25.7,.5);
    shell(action,'Index chip',[[-137,145],[-126,154],[-121,154],[-132,145]],1.1,tan,s*27,.32);
  }
  shell(action,'Port bevel',[[-104,128],[-94,119],[17,119],[25,126],[25,151],
    [19,157],[-96,157],[-104,150]],3.3,steel,26.5,.9);
  shell(action,'Port shadow',[[-100,129],[-92,122],[17,122],[22,127],[22,149],
    [17,154],[-94,154],[-100,148]],2.6,cavity,28,.65);
  shell(slide,'Polished shutter',[[-60,130],[-53,124],[15,124],[19,128],[19,149],
    [15,152],[-56,152],[-60,147]],2.8,pewter,30,.8);
  shell(slide,'Bolt shadow',[[-59,125],[17,125],[17,129],[-59,129]],1,steel,31.65,.3);
  slab(slide,'Spine highlight',-20,148,31.6,64,1.8,1.15,cream,.33);
  for(let i=0;i<4;i++){
    const x=-49+i*5;
    shell(slide,'Shutter channel',[[x,133],[x+3,144],[x+5,144],[x+2,133]],1.5,steel,31.5,.3);
  }
  disk(slide,'Lug socket',-17,138,33,6.5,4,body,12);
  disk(slide,'Lug',-17,138,38,4.1,10,steel,10);
  disk(slide,'Lug head',-17,138,44,6,5,seam,10);
  disk(slide,'Knurled center',-17,138,46.5,3.6,1,steel,10);
  shell(action,'Left side inset',[[-107,134],[-96,119],[12,119],[22,129],[22,148],
    [16,154],[-96,154]],2.5,seam,-25.7,.9);
  shell(action,'Access cover',[[-102,134],[-94,123],[11,123],[18,130],[18,147],
    [14,150],[-94,150]],3,body,-27,.85);
  for(let i=0;i<5;i++){
    const x=-9-11*i;
    shell(action,'Cooling detail',[[x,128],[x+7,144],[x+12,144],[x+5,128]],1.8,seam,-28.65,.65);
  }
  pin(action,-87,137,-28.5,3.7);
  // Open bow and curved bronze trigger.
  shell(action,'Trigger bow',[
    [-171,89],[-161,55],[-150,47],[-96,47],[-84,51],[-70,87]
  ],19,seam,0,1.65,[
    [-161,83],[-153,60],[-146,55],[-99,55],[-91,59],[-82,83]
  ]);
  shell(action,'Trigger',[
    [-130,86],[-131,79],[-126,69],[-116,62],[-109,62],[-118,68],[-121,76],[-116,86]
  ],12,brass,0,1.3);
  shell(action,'Guard shoulder',[[-178,85],[-166,74],[-155,75],[-151,84],[-158,90]],29,steel,0,1.1);

  // Two contrasting tubes, a deep dark muzzle and a raised top sight line.
  loft(tubes,'Barrel',[[44,17.4],[74,17.4],[88,15.8],[460,15.8],[478,16.3]],146,body,20);
  loft(tubes,'Tube',[[48,14],[425,14]],109,seam,16);
  loft(tubes,'Tube shoulder',[[47,16],[61,16],[65,14.6]],109,steel);
  loft(tubes,'Reinforced breech',[[49,19],[71,19],[77,17.3]],146,seam,20);
  loft(tubes,'Brushed band',[[67,18],[67,19.4],[72,19.4],[72,18]],146,steel,20,false);
  loft(tubes,'End fitting',[[420,15],[423,17],[440,17],[443,14]],109,body,16);
  loft(tubes,'Lower tube cap',[[442,13.8],[448,13.8],[450,11.2]],109,steel);
  loft(tubes,'Lower cap recess',[[450,7],[450.3,7]],109,seam,12);
  for(const x of [424,429,434])loft(tubes,'Cap tread',[[x,16.8],[x+.4,17.6],[x+2.3,17.6],[x+2.7,16.8]],109,seam,16,false);
  loft(tubes,'Muzzle jacket',[[459,16.8],[463,18.7],[488,18.7],[491,17],[491,12.5]],
    146,seam,20,false);
  loft(tubes,'Bore',[[491,12.5],[476,12.5]],146,cavity,20,false);
  loft(tubes,'Bore shadow',[[477,13],[479,13]],146,cavity,20);
  loft(tubes,'Rim',[[488,18.85],[491.5,17.2],[491.5,12.5],[490.9,12.5]],146,steel,20,false);
  for(const x of [466,472,478])loft(tubes,'Ferrule',[[x,18.5],[x+.4,19.3],[x+2.6,19.3],[x+3,18.5]],146,body,20,false);
  shell(tubes,'Bridge',[[371,100],[376,93],[395,93],[400,99],[400,154],
    [394,161],[376,161],[371,155]],36,body,0,2);
  loft(tubes,'Upper clamp',[[369,17],[372,19],[397,19],[401,17]],146,seam);
  loft(tubes,'Lower clamp',[[369,15],[372,17],[397,17],[401,15]],109,seam);
  for(const s of [-1,1]){
    shell(tubes,'Bridge flank',[[377,119],[392,119],[396,126],[393,138],[377,138],[374,128]],
      5,steel,s*18,1);
    pin(tubes,385,128,s*20.5,4.6);
  }
  // A wide, flat-bottomed fore-end with highly readable grip flutes.
  const grip=[[14,19],[11,26],[4,30],[-15,30],[-25,22],[-30,12],
    [-30,-12],[-25,-22],[-15,-30],[4,-30],[11,-26],[14,-19]];
  for(const s of [-1,1]){
    shell(fore,'Slider rail',[[-11,104],[-11,112],[208,112],[210,102]],6,steel,18*s,1.4);
    shell(fore,'Rail groove',[[-5,105],[-5,108],[195,108],[195,105]],1,seam,21*s,.3);
  }
  loft(fore,'Dark channels',[[137,.88],[143,1],[314,1],[321,.86]],110,umber,grip);
  loft(fore,'Rear guard lip',[[128,.9],[132,1.13],[141,1.13],[147,1.04],[153,1.03]],110,earth,grip);
  loft(fore,'Front guard lip',[[305,1.04],[315,1.09],[320,1.15],[329,1.15],[332,.94]],110,earth,grip);
  loft(fore,'Rear lip edge',[[132,1.12],[132,1.14],[135,1.14],[135,1.12]],110,tan,grip,false);
  loft(fore,'Nose edge',[[325,1.14],[325,1.16],[328,1.16],[328,1.14]],110,tan,grip,false);
  for(let i=0;i<12;i++){
    const x=153+i*12.8;
    loft(fore,'Grip rib',[[x,.99],[x+1.9,1.065],[x+7.9,1.065],[x+9.8,.99]],110,earth,grip,false);
  }
  for(const s of [-1,1]){
    shell(fore,'Raised side bead',[[146,110],[156,115],[295,115],[308,111],[300,106],[155,106]],
      4.7,brown,31*s,.9);
    shell(fore,'Upper rail inlay',[[155,109],[161,112],[295,112],[302,109]],
      1.8,tan,33.4*s,.5);
    pin(fore,139,101,s*33.8,3.3);
    pin(fore,324,100,s*34.4,3.3);
  }
  // Rail, protected aperture and bright blade create a few small skyline breaks.
  shell(sights,'Sight rail',[[-164,166],[-158,172],[31,172],[35,166]],25,seam,0,1.2);
  for(let i=0;i<15;i++){
    const x=-136+i*11.4;
    shell(sights,'Rail tooth',[[x,172],[x-1,176],[x+7,176],[x+6,172]],26,steel,0,.7);
  }
  shell(sights,'Rear shoe',[[-171,164],[-165,175],[-139,175],[-129,166]],33,body,0,1.3);
  const loop = mesh(sights,'Aperture',new T.TorusGeometry(8.5,3,6,14),seam,-154,181,0);
  loop.rotation.y=Math.PI/2;
  for(const s of [-1,1]){
    shell(sights,'Aperture ear',[[-168,171],[-164,188],[-153,191],[-144,185],[-141,172]],5,body,s*13,1);
    pin(sights,-155,180,15.6*s,3);
    shell(sights,'Blade guard',[[419,161],[431,175],[436,175],[440,161]],3.5,seam,s*8,.8);
  }
  shell(sights,'Blade shoe',[[403,158],[413,165],[438,165],[448,158]],24,steel,0,1.45);
  shell(sights,'Front blade',[[423,164],[429,179],[434,179],[434,164]],5.5,orange,0,.7);
  loft(sights,'Sight bead',[[427,3],[436,3]],179,cream,8);

  // Retain descriptive subassemblies, consolidate repeated small static pieces.
  for(const g of [stock,action,tubes,fore,sights,...rack.children.filter(v=>v.isGroup)]) {
    const repeated=new Map();
    for(const m of g.children){
      if(!m.isMesh) continue;
      const key=m.name+' '+m.material.name;
      if(!repeated.has(key)) repeated.set(key,[]);
      repeated.get(key).push(m);
    }
    for(const list of repeated.values()) {
      if(list.length<2) continue;
      const geometries=list.map(m=>{
        m.updateMatrix();
        const buffer=m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
        return buffer.applyMatrix4(m.matrix);
      });
      mesh(g,list[0].name,mergeGeometries(geometries),list[0].material);
      for(const m of list) g.remove(m);
      for(const geometry of geometries) geometry.dispose();
    }
  }
  gun.scale.setScalar(.001);
  gun.rotation.z=.665;
  const bounds=new T.Box3().setFromObject(gun,true);
  const center=bounds.getCenter(new T.Vector3());
  gun.position.set(-center.x,-bounds.min.y,-center.z);
  return root;
}

export function setState(root,active) {
  root.getObjectByName('Fluted slide').position.x = active ? -67 : 0;
  root.getObjectByName('Port shutter').position.x = active ? -39 : 0;
}
