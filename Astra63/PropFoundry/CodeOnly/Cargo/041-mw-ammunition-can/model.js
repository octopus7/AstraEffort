import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.78, .55, 1];

// The three pivots use local rotations so repeated requests never accumulate drift.
export function setState(root, active) {
  root.getObjectByName('Lid hinge').rotation.z = active ? 2.46 : 0;
  root.getObjectByName('Draw latch').rotation.z = active ? -2.37 : 0;
  root.getObjectByName('Carry bail').rotation.x = active ? 1.505 : .42;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Field ammunition can';
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const PI = Math.PI;
  const mat = (name, color, metalness=.38, roughness=.55) =>
    new T.MeshStandardMaterial({ name, color, roughness, metalness });
  const coat = mat('Sage enamel', 0x68744d);
  const shell = mat('Pressed olive drab', 0x586241);
  const edge = mat('Lighter folded edge', 0x818963, .46);
  const rim = mat('Crown enamel', 0x757f54);
  const well = mat('Recess shadow', 0x414c34);
  const army = mat('Bottle green hardware', 0x3d4833);
  const dark = mat('Parkerized steel', 0x30393a,.7,.41);
  const pewter = mat('Bright worn steel', 0xacafa0,.81,.39);
  const steel = mat('Brushed latch', 0x7d847a,.76,.4);
  const rubber = mat('Charcoal rubber', 0x242b28,.04,.85);
  const grip = mat('Grip ribs', 0x404744,.11,.72);
  const yellow = mat('Faded ochre stencil', 0xffdc77,.1,.8);
  const ivory = mat('Parchment stencil', 0xefe6bb,.08,.82);
  const red = mat('Oxide safety paint', 0xce4c30,.26,.53);
  const copper = mat('Burnished copper', 0xd48b57,.73,.39);
  const gold = mat('Tumbled brass', 0xc7a154,.75,.33);
  const stain = mat('Old exposed primer', 0x624c35,.26,.78);

  function place(parent, o, name, x=0,y=0,z=0, axis='z') {
    o.name = name;
    o.position.set(x,y,z);
    if (axis==='y') o.rotation.x = -PI/2;
    if (axis==='Y') o.rotation.x = PI/2;
    if (axis==='x') o.rotation.y = PI/2;
    if (axis==='X') o.rotation.y = -PI/2;
    if (axis==='Z') o.rotation.y = PI;
    parent.add(o);
    return o;
  }
  function part(parent, name, ...transform) {
    return place(parent,new T.Group(),name,...transform);
  }
  function mesh(parent,name,m,g,...transform) {
    return place(parent,new T.Mesh(g,m),name,...transform);
  }

  // Millimetre-space tooling profiles. Each ring follows the folded sheet into
  // the next, giving continuous stepped reveals instead of layered face cards.
  function surface(vertices) {
    const uv = [];
    for(let i=0; i<vertices.length; i+=9) {
      const a = new T.Vector3().fromArray(vertices,i);
      const b = new T.Vector3().fromArray(vertices,i+3).sub(a);
      const c = new T.Vector3().fromArray(vertices,i+6).sub(a);
      const n = b.cross(c);
      const [x,y,z] = n.toArray().map(Math.abs);
      const [u,v] = z>=x && z>=y ? [0,1] : x>=y ? [2,1] : [0,2];
      for(let j=i; j<i+9; j+=3) uv.push(.5+vertices[j+u]/340,.5+vertices[j+v]/340);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  function rings(parent,name,m,x,y,z,axis,levels,closed=true,segments=3) {
    const vertices = [];
    const rows = levels.map(([w,h,r,d]) => {
      const points = [];
      for(let k=0; k<4; ++k) {
        const cx = ((k===1 || k===2) ? -1 : 1)*(w/2-r);
        const cy = (k>1 ? -1 : 1)*(h/2-r);
        for(let i=0; i<=segments; ++i) {
          const a = (k+i/segments)*PI/2;
          points.push([cx+r*Math.cos(a),cy+r*Math.sin(a),d]);
        }
      }
      return points;
    });
    const last = rows.length-1;
    for(let k=0; k<rows[0].length; k++) {
      const j=(k+1)%rows[0].length;
      for(let i=0; i<last; ++i) {
        const a=rows[i], b=rows[i+1];
        vertices.push(...a[k],...a[j],...b[j], ...a[k],...b[j],...b[k]);
      }
      if(closed) {
        vertices.push(0,0,rows[last][0][2],...rows[last][k],...rows[last][j]);
        vertices.push(0,0,rows[0][0][2],...rows[0][j],...rows[0][k]);
      }
    }
    return mesh(parent,name,m,surface(vertices),x,y,z,axis);
  }
  function pad(p,name,m,x,y,z,axis,w,h,d,r=2,bevel=.75) {
    const b=Math.min(bevel,r*.6,d*.38);
    return rings(p,name,m,x,y,z,axis,[
      [w-b*2,h-b*2,r-b,-d/2],[w,h,r,-d/2+b],
      [w,h,r,d/2-b],[w-b*2,h-b*2,r-b,d/2]
    ],true,2);
  }
  function pin(p,name,m,x,y,z,axis,r,len,n=12) {
    const geo=new T.CylinderGeometry(r,r,len,n);
    geo.rotateX(PI/2);
    return mesh(p,name,m,geo,x,y,z,axis);
  }
  function rivet(p,x,y,z,axis,r=2.35) {
    pin(p,'Rivet seat',dark,x,y,z,axis,r+.55,.65);
    pin(p,'Button head',steel,x,y,z,axis,r,1.65,10);
  }
  function wire(p,name,m,r,pts) {
    const path=new T.CurvePath();
    let start=V(...pts[0]);
    for(let i=1;i<pts.length-1;++i) {
      const b=V(...pts[i]),c=V(...pts[i+1]);
      const d=Math.min(pts[i][3]||6,start.distanceTo(b)*.48,c.distanceTo(b)*.48);
      const s=start.clone().sub(b).setLength(d).add(b);
      const t=c.clone().sub(b).setLength(d).add(b);
      path.add(new T.LineCurve3(start,s));
      path.add(new T.QuadraticBezierCurve3(s,b,t));
      start=t;
    }
    path.add(new T.LineCurve3(start,V(...pts.at(-1))));
    // Explicit samples concentrate facets where the steel is bent.
    const sample=path.getPoints(5);
    const profile=new T.CatmullRomCurve3(sample,false,'catmullrom',.08);
    mesh(p,name,m,new T.TubeGeometry(profile,Math.ceil(path.getLength()/2.2),r,8,false));
  }
  function decal(p,name,m,x,y,z,points) {
    const a=points.map(([px,py])=>new T.Vector2(px,py));
    const vs=[];
    for(const tri of T.ShapeUtils.triangulateShape(a,[]))
      for(const i of tri) vs.push(a[i].x,a[i].y,0);
    mesh(p,name,m,surface(vs),x,y,z);
  }
  function slash(p,m,x,y,z,w,h,s=0){
    decal(p,'Fleck of exposed surface',m,x,y,z,[
      [0,0],[w*.23,h*.76+s*.23],[w*.39,h*.48+s*.39],[w*.72,h+s*.72],
      [w,s],[w*.55,-h*.35+s*.55],[w*.4,s*.4]
    ]);
  }
  function strip(p,m,x,y,z,w,h,shift=0) {
    decal(p,'Registration stripe',m,x,y,z,[[-w/2,-h/2],[w/2,-h/2],[w/2+shift,h/2],[-w/2+shift,h/2]]);
  }
  function batchDetails(group) {
    const byMaterial=new Map();
    for(const child of group.children) child.updateMatrixWorld(true);
    group.traverse(o=>{
      if(!o.isMesh)return;
      if(!byMaterial.has(o.material)) byMaterial.set(o.material,[]);
      byMaterial.get(o.material).push(o.geometry.applyMatrix4(o.matrixWorld));
    });
    group.clear();
    for(const [material,geometries] of byMaterial)
      mesh(group,group.name+' / '+material.name,material,mergeGeometries(geometries));
  }

  const body=part(root,'Rolled and pressed steel shell');
  rings(body,'Rolled bottom seam',army,0,0,0,'y',[
    [289,142,7,0],[296,149,10,2],[298,151,11,4],[298,151,11,8],
    [296,149,10,10],[292,145,9,11]
  ]);
  rings(body,'Worn boot rim',shell,0,0,0,'y',[
    [298,151,11,5],[299,152,11,6],[299,152,11,8],[298,151,11,9]
  ],false);
  for(const s of [-1,1]){
    const panel=part(body,s>0?'Stamped front':'Stamped rear',0,0,0,s>0?'z':'Z');
    rings(panel,'Deep drawn side panel',shell,0,91,0,'z',[
      [290,163,5,64],[294,165,6,67],[294,165,6,71],[291,163,6,74],
      [287,160,7,75],[261,128,16,75],[257,124,15,74],
      [248,115,13,69.3],[244,111,11,68.75]
    ]);
    rings(panel,'Stamped shoulder highlight',coat,0,91,0,'z',[
      [268,135,19,74.92],[264,131,18,75.55],[261,128,16,74.93]
    ],false);
    for(const x of [-138,138]) for(const y of [17,165])
      pin(panel,'Spot weld',well,x,y,75,'z',1.65,.35,10);
    for(const x of [-105,105]){
      rings(panel,'Stiffening flute',coat,x,91,0,'z',[
        [16,89,7,68.4],[13,86,5,69.6],[8,81,3.7,72],[5,78,2.3,72.4]
      ],true,2);
    }
    const ink=s>0?yellow:ivory;
    const paint=part(panel,'Distressed cargo pictogram',0,90,68.87);
    if(s>0){
      // Stencilled pictograms remain readable at thumbnail size.
      for(const x of [-31,0,31]){
        decal(paint,'Cartridge silhouette',ink,x,-1,0,[
          [-8,-19],[8,-19],[8,7],[5.1,13],[5.1,17],[-5.1,17],[-5.1,13],[-8,7]
        ]);
        strip(paint,ink,x,-24,0,17,4.7);
        decal(paint,'Copper point mark',ink,x,18,0,[
          [-4.5,0],[4.5,0],[4.5,4],[2.75,10],[0,14],[-2.75,10],[-4.5,4]
        ]);
      }
      for(const sign of [-1,1]){
        decal(paint,'Interrupted stencil frame',ink,0,0,0,[
          [sign*56,-32],[sign*56,31],[sign*40,31],[sign*40,27],
          [sign*51,27],[sign*51,-28],[sign*39,-28],[sign*39,-32]
        ]);
        for(let j=0;j<2;++j)strip(paint,ink,sign*(66+j*10),-6,0,5,15,sign*5);
      }
      strip(paint,ink,-12,-36.5,0,40,2.3);
      strip(paint,ink,24,-36.5,0,17,2.3);
      for(const [x,y,w] of [[-38,0,8],[24,-14,6],[27,-14,9],[-3,3,10],[-54,17,7],[31,8,5]])
        slash(paint,shell,x,y,.07,w,1.1,1.4);
    } else {
      for(const x of [-15,15]) {
        decal(paint,'This way up',ink,x,0,0,[[-5,-17],[5,-17],[5,8],
          [13,8],[0,24],[-13,8],[-5,8]]);
      }
      strip(paint,ink,0,-23,0,62,5.5);
      for(const x of [-63,63]) pad(panel,'Pressed rib',coat,x,91,69.2,'z',9,67,5,4,1.7);
      slash(paint,shell,-20,-6,.07,9,1,1.7);
    }
    batchDetails(paint);
    for(const [x,y,w,h,k] of [[-121,14,16,1,1.3],[-115,16,3,1,0],[-82,157,9,1,-.7],
      [105,164,21,1.8,0],[123,163,4,1,1],[110,14,8,1,3],[-141,54,5,1.3,12],[135,99,4,1.5,8]])
      slash(panel,Math.abs(x)>130?stain:edge,x,y,75.1,w,h,k);
    for(const [x,y,w,k] of [[-83,52,23,8],[-73,54,7,4],[57,125,16,6],[69,124,6,2],[31,45,12,2]])
      slash(panel,well,x,y,68.84,w,1.1,k);

    const end=part(body,s>0?'Clasp end':'Pintle end',0,0,0,s>0?'x':'X');
    rings(end,'End stamping',coat,0,91,0,'z',[
      [135,166,5,139],[138,166,5,142],[138,166,5,145.4],[134,162,5,147],
      [110,144,12,147],[105,139,10,146],[98,132,8,143]
    ]);
    for(const x of [-37,37])
      pad(end,'Return rib',shell,x,62,143.2,'z',11,62,6,5,2);
    for(const y of [30,153]) for(const x of [-60,60]) pin(end,'Weld dimple',shell,x,y,147,'z',1.7,.28);
    for(const x of [-17,-6,5]) strip(end,s>0?yellow:ivory,x,44,143.15,6.5,14,7);
    slash(end,well,-32,28,143.15,18,1.4,3);
    slash(end,edge,-62,102,147.1,3,1.5,13);
  }
  rings(body,'Socket of the lid',army,0,0,0,'y',[
    [291,148,7,167],[298,153,9,169],[298,153,9,175],[300,155,10,176],
    [300,155,10,178],[297,152,9,180],[274,125,7,180],[273,124,7,174],[273,124,7,162]
  ],false);
  rings(body,'Compression seal',rubber,0,0,0,'y',[
    [294,149,9,179],[297,152,9,180.5],[297,152,9,182],
    [295,150,9,183.4],[277,130,7,183.4],[276,129,7,179.8]
  ],false);

  // Shallow removable insert with a single row of stylized, inert game pieces.
  const insert=part(root,'Linked brass insert');
  pad(insert,'Recessed tray',rubber,0,154,0,'y',284,132,7,6);
  for(let i=-6;i<=6;++i) {
    const x=i*20.3;
    const round=part(insert,'Brass cartridge',x,165,(i%2)*.9);
    pin(round,'Case',gold,0,0,-20,'z',8.6,65);
    pin(round,'Foot ring',gold,0,0,-54,'z',9.3,3.8);
    pin(round,'Neck ring',gold,0,0,19,'z',5.6,6);
    const cone=new T.CylinderGeometry(5.6,8.6,7,12);
    cone.rotateX(PI/2);
    mesh(round,'Tapered brass shoulder',gold,cone,0,0,15.8);
    const contour=[
      new T.Vector2(5.2,0),new T.Vector2(5.2,10),new T.Vector2(4.1,18),
      new T.Vector2(2.8,23),new T.Vector2(.6,29),new T.Vector2(0,29)
    ];
    const point=new T.LatheGeometry(contour,10);
    // Only one triangle per sector is needed at the closed pole.
    const stride=6*(contour.length-1);
    point.setIndex(new T.BufferAttribute(point.index.array.filter((v,i)=>i%stride<stride-3),1));
    point.rotateX(PI/2);
    mesh(round,'Burnished tip',copper,point,0,0,21.7);
    pin(round,'Link collar',dark,0,0,-21,'z',9.55,12);
    if(i<6) pad(round,'Belt bridge',steel,10,4,-21,'y',8,8,4,1.4);
  }
  batchDetails(insert);

  const lidPivot=part(root,'Lid hinge',-157,182,0);
  const lid=part(lidPivot,'Stamped cover',157,-182,0);
  rings(lid,'Overhanging top flange',rim,0,0,0,'y',[
    [299,155,9,183.4],[308,163,11,185],[308,163,11,190],
    [304,159,10,191.5],[304,159,10,196],[298,153,8,199],
    [294,149,8,200],[222,93,16,200],[218,89,15,199],[208,79,12,195.3]
  ]);
  rings(lid,'Clenched lid bead',coat,0,0,0,'y',[
    [307,162,11,184.9],[310,165,12,186],[310,165,12,188.5],
    [308,163,11,189.6]
  ],false);
  rings(lid,'Underlid gasket',well,0,0,0,'Y',[
    [280,133,8,-184],[278,131,8,-182],[272,125,7,-180.8],
    [257,110,6,-180.8],[255,108,6,-184]
  ],false);
  pad(lid,'Inner panel',shell,0,182.5,0,'Y',248,102,6,11,1.8);
  for(const z of [-32,32]) pad(lid,'Underside emboss',coat,0,179.4,z,'Y',197,13,5,6,2);
  pad(lid,'Bail recess',shell,0,195,0,'y',204,75,2,11);
  for(const z of [-62,62]) {
    rings(lid,'Stacking runner',coat,0,0,z,'y',[
      [249,19,8,199.6],[244,17,8,201.8],[234,10,4.7,204],[228,7,3,204.5]
    ]);
    const lip=part(lid,'Lip scuffs',0,0,z>0?82.6:-82.6,z>0?'z':'Z');
    for(const [x,w,h] of [[-125,14,.8],[-111,7,.5],[-25,19,.65],[62,9,.5],[124,9,.9]])
      slash(lip,x>0?pewter:edge,x,187,.02,w,h,.3);
  }
  for(const s of [-1,1]){
    pad(lid,'Handle shoe',army,78*s,197,-9,'y',39,51,5,5);
    for(const z of [-27,9]) rivet(lid,78*s,199.65,z,'y',2.4);
    pad(lid,'Rolled keeper',coat,78*s,202,-9,'y',28,15,8,3,1.7);
    pin(lid,'Bail bearing',army,78*s,205,-9,'x',6.3,27);
    for(const d of [-1,1])pin(lid,'Collar',steel,78*s+d*13,205,-9,'x',6.6,2);
  }
  const handle=part(lid,'Carry bail',0,205,-9);
  wire(handle,'Bent wire handle',steel,4.2,[
    [-88,0,0],[-56,0,0,9],[-56,49,0,12],[56,49,0,12],[56,0,0,9],[88,0,0]
  ]);
  pin(handle,'Rubber sleeve',rubber,0,49,0,'x',8.15,85,16);
  for(let i=-5;i<=5;++i)pin(handle,'Moulded grip ring',grip,i*6.6,49,0,'x',8.62,3.7,14);
  for(const s of [-1,1]){
    pin(handle,'End stop',rubber,41*s,49,0,'x',9.45,5);
    pin(handle,'Washer',steel,44*s,49,0,'x',6.2,1.5);
  }

  // Interleaving barrels are attached to their corresponding hinge leaves.
  const hinge=part(body,'Fixed hinge plate',0,0,0,'X');
  pad(hinge,'Pintle backing',army,0,138,147,'z',95,71,7,6);
  pad(hinge,'Stamped stiffener',coat,0,137,151,'z',52,45,3,5);
  for(const x of [-37,37]) for(const y of [112,151]) rivet(hinge,x,y,150.5,'z',3);
  pin(body,'Hinge axle',steel,-157,182,0,'z',3.7,111);
  for(let j=-2;j<=2;++j) {
    const p=j%2===0?body:lid;
    pin(p,'Hinge barrel',j%2===0?army:coat,-157,182,j*21,'z',6.8,20);
    if(j%2===0) pad(p,'Pintle leaf',shell,-151.5,171,j*21,'X',20,25,6,2);
    else pad(p,'Cover leaf',coat,-152,190,j*21,'X',20,17,10,2);
  }
  for(const s of [-1,1])pin(body,'Hinge pin cap',pewter,-157,182,54*s,'z',5,3.4);
  pad(body,'Latch anchor',army,147,114,0,'x',89,82,7,7);
  for(const z of [-36,36])for(const y of [81,139])rivet(body,150.6,y,z,'x',3);
  pad(body,'Over-centre bracket',dark,154,98,0,'x',69,25,9,5);
  for(const s of [-1,1]){
    pad(body,'Latch ear',army,160,97,29*s,'x',11,22,16,3);
    pin(body,'Latch axle',steel,166,94,29*s,'z',6.5,11);
    pin(body,'Latch pivot end',pewter,166,94,35*s,'z',3.7,2);
    pad(lid,'Catch hook',army,156,190,19*s,'x',12,17,9,2);
  }
  pad(lid,'Catch rail',dark,158,190,0,'x',61,9,9,2);
  const latch=part(body,'Draw latch',166,94,0);
  const lever=part(latch,'Release lever',-4,24,0,'x');
  pin(latch,'Toggle spindle',dark,0,0,0,'z',5.5,60);
  rings(lever,'Pressed lever',coat,0,8,0,'z',[
    [41,61,5,-2],[43,64,5,1],[43,64,5,6],[39,60,4,8],
    [26,43,4,8],[22,39,3,6.5]
  ]);
  pad(lever,'Safety inset',dark,0,8,6.8,'z',16,28,2,3);
  pad(lever,'Safety slider',red,0,12,9.3,'z',14,15,5,2);
  for(const y of [9,12,15]) pad(lever,'Thumb ridges',stain,0,y,11.9,'z',10,1.4,1,.45,.2);
  pad(lever,'Thumb lip',army,0,-20,6,'z',45,10,13,3,1.5);
  pin(latch,'Loop axle',steel,-1,56,0,'z',4.4,62);
  wire(latch,'Bright clasp hoop',pewter,2.8,[
    [-1,56,-29],[-1,97,-29,6],[-6,103,-29,4],[-6,103,29,5],[-1,97,29,4],[-1,56,29]
  ]);
  for(const s of [-1,1]) pin(latch,'Loop rivet',pewter,-1,56,31*s,'z',4.2,2);

  root.traverse(o=>{
    o.position.multiplyScalar(.001);
    if(o.isMesh) o.geometry.scale(.001,.001,.001);
  });
  setState(root,false);
  return root;
}
