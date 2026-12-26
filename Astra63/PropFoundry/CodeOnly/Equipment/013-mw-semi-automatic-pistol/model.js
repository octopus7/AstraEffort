import * as T from 'three';

// A fictional sidearm for a studio turntable. Solid exterior sculptures only.
export const view = [-1, .34, .58];

export function createProp() {
  const root = new T.Group();
  root.name = 'Kestrel • desert sidearm';
  const paint = (name, color, metalness, roughness) => {
    const m = new T.MeshStandardMaterial({color, metalness, roughness});
    m.name = name;
    return m;
  };
  const sand = paint('Ochre composite', 0xc29b68, .07, .53);
  const buff = paint('Pale sandstone', 0xd6b380, .11, .48);
  const tobacco = paint('Shadowed composite', 0x866342, .14, .54);
  const slate = paint('Slate steel', 0x354553, .63, .4);
  const blue = paint('Blued steel', 0x222e38, .58, .4);
  const edge = paint('Worn edge', 0x8a999e, .77, .3);
  const gunmetal = paint('Satin gunmetal', 0x566976, .68, .35);
  const dark = paint('Recess', 0x10161a, .21, .64);
  const rubber = paint('Graphite rubber', 0x262d30, .02, .76);
  const knurl = paint('Grip tread', 0x394142, .08, .7);
  const amber = paint('Burnt orange anodizing', 0xf48234, .24, .39);
  const bronze = paint('Caramel bronze', 0xac7543, .72, .33);
  const mint = paint('Phosphor inlay', 0xa8fbde, .06, .24);
  mint.emissive.setHex(0x377768);

  // Profiles are drawn in the local XY plane. Batch each rigid detail set
  // by finish, baking the display orientation and metre scale into vertices.
  const batches = new Map();
  function add(part, mat, geo) {
    const key = part + ' / ' + mat.name;
    if (!batches.has(key)) batches.set(key, {pos:[], uv:[], mat});
    const {pos,uv} = batches.get(key);
    const p = geo.attributes.position, idx = geo.index;
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    const n = new T.Vector3(), v = new T.Vector3();
    for (let i=0; i<(idx ? idx.count : p.count); i+=3) {
      a.fromBufferAttribute(p,idx ? idx.getX(i) : i);
      b.fromBufferAttribute(p,idx ? idx.getX(i+1) : i+1);
      c.fromBufferAttribute(p,idx ? idx.getX(i+2) : i+2);
      n.subVectors(b,a).cross(v.subVectors(c,a));
      if (n.lengthSq() < 1e-10) continue;
      const x=Math.abs(n.x), y=Math.abs(n.y), z=Math.abs(n.z);
      for (const q of [a,b,c]) {
        pos.push(-q.z/1000, q.y/1000, q.x/1000);
        if (z>=x && z>=y) uv.push((q.x+128)/256,(q.y+16)/256);
        else if (x>y) uv.push((q.z+128)/256,(q.y+16)/256);
        else uv.push((q.x+128)/256,(q.z+128)/256);
      }
    }
    geo.dispose();
  }
  function slab(part, mat, path, depth, z=0, bevel=0, hole=null) {
    const points = (arr, clockwise) => {
      const p=arr.map(([x,y])=>new T.Vector2(x,y));
      return T.ShapeUtils.isClockWise(p)===clockwise ? p : p.reverse();
    };
    const shape = new T.Shape(points(path,true));
    if (hole) shape.holes.push(new T.Path(points(hole,false)));
    const b=Math.min(depth*.48,bevel);
    add(part,mat,new T.ExtrudeGeometry(shape,{
      depth:depth-2*b, bevelEnabled:b>0, bevelThickness:b,
      bevelSize:b, bevelOffset:-b, bevelSegments:1
    }).translate(0,0,z-depth*.5+b));
  }
  function disc(part,mat,x,y,z,r,h,axis='z',sides=16) {
    const g = new T.CylinderGeometry(r,r,h,sides);
    if (axis==='z') g.rotateX(Math.PI/2);
    if (axis==='x') g.rotateZ(-Math.PI/2);
    add(part,mat,g.translate(x,y,z));
  }
  function bevelRect(x0,y0,x1,y1,b) {
    return [[x0+b,y0],[x1-b,y0],[x1,y0+b],[x1,y1-b],
      [x1-b,y1],[x0+b,y1],[x0,y1-b],[x0,y0+b]];
  }
  // Loft a faceted shell from a run of convex sections in Y,Z.
  function shell(part, rings, finishes, cap) {
    const tri = (m,a,b,c) => {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
      add(part,m,g);
    };
    const len=rings[0].length;
    for(let j=0;j<rings.length-1;j++) {
      const a=rings[j], b=rings[j+1];
      for(let i=0;i<len;i++) {
        const k=(i+1)%len, m=finishes[i] || cap;
        tri(m,a[i],a[k],b[k]);
        tri(m,b[k],b[i],a[i]);
      }
    }
    const a=rings[0],b=rings[rings.length-1];
    for(let i=1;i<len-1;i++) {
      tri(cap,a[0],a[i+1],a[i]);
      tri(cap,b[0],b[i],b[i+1]);
    }
  }
  const frame='Moulded frame', handle='Palm swell', trim='Frame furniture';
  const sole='Heel bumper', gate='Trigger guard', tongue='Curved trigger';
  const upper='Faceted slide', flutes='Raked serrations', crown='Slide crown';
  const face='Front collar', sight='Day sights';

  // Continuous frame and the daylight opening inside the squared guard.
  slab(gate, sand, [
    [-93,101],[91,101],[93,98],[93,89],[90,86],[32,86],[28,83],
    [25,69],[22,64],[17,62],[-19,62],[-25,59],[-30,53],[-39,32],
    [-45,15],[-44,11],[-46,8],[-96,8],[-97,12],[-91,25],[-87,41],
    [-83,57],[-77,71],[-77,80],[-81,86],[-88,89],[-97,86],[-100,89],
    [-99,94]
  ],18.4,0,1.6,[
    [-23,91],[14,91],[20,87],[21,82],[19,73],[16,69],
    [12,68],[-16,68],[-21,70],[-25,76],[-26,86]
  ]);
  slab(frame, sand, [
    [-99,92],[-94,99],[-86,101.7],[92,101.7],[94,99],[94,93],
    [91,91.5],[-23,91.5],[-28,88],[-28,75],[-30,65],[-34,57],
    [-44,29],[-46,17],[-44,12],[-46,8],[-96,8],[-98,11],[-93,23],
    [-88,42],[-84,58],[-78,71],[-77,80],[-81,85],[-88,88],[-98,86],[-100,88]
  ],26.8,0,2.3);
  slab(frame, sand, [
    [19,96],[93,96],[93,88],[90,85],[32,85],[28,83],[26,79],[23,79],[23,86],[19,90]
  ],24.6,0,1.4);
  slab(trim,blue,[[-87,101],[95,101],[96,103.5],[-87,103.5]],24,0,.4);

  // Distinct curved blade in the open guard.
  slab(tongue,blue,[
    [-17,94],[-3,94],[-4,90],[-8,85],[-9,81],[-8,77],[-5,74],
    [-2,72],[-3,71],[-9,72],[-14,76],[-16,82],[-16,88]
  ],9.6,0,.95);
  slab(tongue,amber,[
    [-9,88],[-5,87],[-6,83],[-6,79],[-4,75],[-3.5,74],
    [-7.5,76],[-10.5,80],[-10,85]
  ],3.8,0,.42);

  // Polymer heel with a rubber lip, centred on the ground plane.
  slab(sole,blue,[[-97,6],[-93,12],[-47,12],[-45,7],[-49,4],[-96,4]],26,0,.85);
  slab(sole,rubber,[[-101,6],[-98,9],[-46,9],[-42,5],[-44,1],[-48,0],
    [-96,0],[-101,2]],31.6,0,1.35);
  slab(handle,tobacco,[
    [-90,10],[-95,15],[-90,28],[-87,43],[-84,58],[-78,71],[-77,79],
    [-72,85],[-51,84],[-34,74],[-34,64],[-39,54],[-44,36],[-49,18],[-49,10]
  ],28.6,0,2.1);

  const backStrap = [[-96,11],[-97,15],[-92,29],[-88,49],[-84,61],
    [-78,74],[-77,81],[-74,83],[-71,81],[-78,53],[-89,12]];
  slab(handle,rubber,backStrap,22,0,1.25);
  const frontStrap = [[-46,16],[-44,27],[-40,41],[-35,53],[-30,54],
    [-28.9,51.6],[-37.9,30.6],[-43.1,15],[-45.6,14]];
  slab(handle,rubber,frontStrap,20.4,0,.95);
  for(let j=0;j<8;j++){
    const y=18+4.25*j;
    const x=y<30.6 ? -43.1+(y-15)/3 : -37.9+(y-30.6)*3/7;
    slab(handle,knurl,[[x-1.5,y],[x+.48,y],[x+1.35,y+2.12],[x-.65,y+2.12]],
      17.4,0,.4);
  }
  const handLine=[[-94,17],[-90.7,28],[-88.2,40],[-85.8,51],[-82.8,60],[-78.5,69]];
  for(const [x,y] of handLine) {
    for(let i=0;i<2;i++){
      const l=x+i*1.25, h=y+4*i;
      slab(handle,knurl,[[l-2.8,h],[l+1,h-1],[l+1,h+1],[l-2,h+2]],16,0,.44);
    }
  }

  for (const s of [-1,1]) {
    // Grip surround, border and raised lozenges following the palm rake.
    slab(handle,sand,[
      [-95,12],[-92,23],[-86,44],[-82,59],[-76,73],[-73,80],[-68,83],
      [-49,80],[-34,73],[-34,66],[-40,51],[-47,28],[-48,19],[-47,13],
      [-54,10],[-89,10]
    ],3.8,s*13.6,1.2);
    slab(handle,rubber,[
      [-92,16],[-86,38],[-81,57],[-72,76],[-68,78],[-54,76],
      [-38,69],[-39,63],[-45,47],[-51,26],[-51,17],[-55,14],[-87,14]
    ],2.7,s*15.4,.92);
    slab(handle,dark,[
      [-87,20],[-78,54],[-71,70],[-65,73],[-54,71],[-42,65],
      [-51,39],[-55,22],[-59,18],[-83,18]
    ],.6,s*16.64,.25);
    for(let row=0;row<14;row++){
      const y=21+row*3.52, mid=-71+(y-21)*.32;
      for(let col=-3;col<=3;col++){
        const dx=col*4.23+(row%2 ? 2.1 : 0);
        if (Math.abs(dx) > ((y>64 || y<24) ? 10.8 : 12.9)) continue;
        if (Math.abs(y-46)<10 && Math.abs(dx)<10) continue;
        const x=mid+dx;
        slab(handle,knurl,[[x-1.91,y],[x+.35,y+1.48],[x+1.91,y],[x-.35,y-1.48]],
          .87,s*17.1,.25);
      }
    }
    // Enamel lozenge with a split wing in copper.
    const badge = [[-72,44],[-68,52],[-62,55],[-55,52],[-54,48],[-58,40],[-65,37],[-71,40]];
    slab(handle,blue,badge,1.1,s*17.03,.36);
    slab(handle,bronze,[[-70,44],[-67,51],[-62,53],[-56,50],[-57,47],[-60,41],[-65,39],[-69,41]],
      .76,s*17.47,.23);
    slab(handle,dark,[[-68.8,44],[-66,50.2],[-62.2,51.8],[-57.3,49.5],
      [-57.8,47],[-60.8,41.8],[-64.7,40.2],[-68,42]],.36,s*17.8,.14);
    slab(handle,amber,[[-67,45],[-60,49.7],[-62,46.4],[-66.5,43.6]],.23,s*18,.06);
    slab(handle,amber,[[-65,43.3],[-61.9,45.3],[-62.8,43.1],[-65,42.1]],.23,s*18,.06);
    for (let i=0;i<3;i++) {
      const x=-94+4.1*i;
      slab(sole,knurl,[[x,2.5],[x+2,2.5],[x+3.6,6.3],[x+1.6,6.3]],.72,s*15.9,.24);
    }
    slab(sole,blue,bevelRect(-75,2.1,-52,6.7,1.3),.72,s*15.8,.28);
    slab(sole,bronze,bevelRect(-73,3.5,-65,5.1,.4),.27,s*16.23,.1);
  }

  // Shallow facets in the dust cover and ridged lower edge.
  slab(trim,tobacco,bevelRect(33,83.8,90,86.2,.7),21,0,.45);
  for (let i=0;i<5;i++){
    const x=35+11*i;
    slab(trim,sand,[[x,85.3],[x+8.3,85.3],[x+8.3,81.5],[x+1.2,81.5],[x,82.7]],23,0,.55);
  }
  function screw(s,x,y,z,r) {
    disc(trim,tobacco,x,y,s*z,r+.6,.77);
    disc(trim,blue,x,y,s*(z+.51),r,.78);
    disc(trim,gunmetal,x,y,s*(z+.91),r*.72,.2);
    disc(trim,dark,x,y,s*(z+1.05),r*.39,.22,'z',6);
  }
  for (const s of [-1,1]) {
    slab(trim,tobacco, [[29,92],[36,98],[87,98],[90,96],[86,92]],.8,s*13.38,.32);
    slab(trim,buff,[[35,93],[38,96.3],[86.6,96.3],[84,93]],.76,s*13.76,.26);
    slab(trim,buff, [[-91,93],[-86,98],[-7,98],[-10,95],[-36,93],[-42,89],[-72,91],[-83,91]],
      1.22,s*13.36,.48);
    slab(trim,tobacco, [[-76,87],[-70,89],[-50,88],[-42,85],[-40,80],[-44,78],[-59,82],[-73,82]],
      1.26,s*13.35,.41);
    slab(trim,sand,[[-71,86],[-68,87],[-54,86],[-47,83],[-47,81],[-56,84],[-68,84]],
      .77,s*14.05,.25);
    screw(s,-68,95,14,2.35);
    screw(s,12,96,13.45,2.64);
    screw(s,-29,95.1,13.97,2.34);
    // Release paddles and tactile grooves.
    slab(trim,blue,[[-61,97],[-56,99],[-38,99],[-36,97],[-38,92],[-51,92],[-59,90],[-62,92]],
      2.25,s*14.5,.5);
    slab(trim,gunmetal,[[-61,96],[-56,97.8],[-46,97.8],[-49,93],[-59,91.6],[-61,92]],
      1.7,s*15.99,.46);
    for(let i=0;i<4;i++){
      const x=-59+i*2.8;
      slab(trim,blue,[[x,93.6],[x+1.25,93.6],[x+2.5,96.75],[x+1.25,96.75]],.54,s*16.93,.14);
    }
    disc(trim,amber,-40.6,95.6,s*15.67,1.5,.52);
    slab(trim,tobacco,[[-42,73],[-40,78],[-34,82],[-30,81],[-29,75],[-33,69],[-37,69]],
      1.34,s*13.3,.52);
    slab(trim,blue,[[-39,73],[-38,77],[-33.5,80],[-31,79],[-31,75],[-34,71],[-37,71]],
      2.2,s*14.34,.53);
    for(let i=0;i<3;i++){
      const x=-37.8+i;
      slab(trim,gunmetal,[[x,73+2*i],[x+3,73+2*i],[x+3.4,73.9+2*i],[x+.4,73.9+2*i]],
        .5,s*15.54,.13);
    }
    for(let i=0;i<3;i++) {
      const x=24.9+i*.56,y=68.5+i*3.6;
      slab(gate,buff,[[x-3.8,y],[x-.5,y],[x-.2,y+1.45],[x-3.5,y+1.45]],.65,s*9.28,.25);
    }
    disc(tongue,gunmetal,-13,84,s*4.83,1.34,.47);
    disc(tongue,dark,-13,84,s*5.1,.7,.15,'z',8);
  }

  // Slate slide with a lighter shoulder and a receding chamfer at each end.
  const section = [
    [102,-11.5],[103.2,-13.2],[106,-14.6],[124,-14.6],[130.5,-10],
    [132,-7],[132,7],[130.5,10],[124,14.6],[106,14.6],[103.2,13.2],[102,11.5]
  ];
  const slideRings=[[-90,.8,.82],[-86,1,1],[-80,1,1],[83,1,1],[94,.965,.96],[98,.84,.84]]
    .map(([x,h,w])=>section.map(([y,z])=>[x,117+(y-117)*h,z*w]));
  shell(upper,slideRings,[blue,slate,slate,gunmetal,edge,slate,edge,gunmetal,slate,slate,blue,blue],blue);
  for (const s of [-1,1]) {
    // Two combs of deep angled flutes, with the bright chamfer on each tooth.
    for(const [x0,n,pitch,run,y0,y1] of [[-83.5,8,4.4,5.6,106.6,123.9],[50,6,4.5,4.6,106.6,119]]) {
      const end=x0+n*pitch;
      slab(flutes,dark,[[x0,y0],[end,y0],[end+run,y1],[x0+run,y1]],.6,s*14.63,.2);
      for(let i=0;i<n;i++){
        const x=x0+i*pitch+.36,w=pitch*.63;
        slab(flutes,slate,[[x,y0-.15],[x+w,y0-.15],[x+w+run,y1],[x+run,y1]],
          1.6,s*15.12,.43);
      }
    }
    slab(upper,blue,[[-44,107],[-40,112],[37,112],[48,116],[45,107]],
      .96,s*14.61,.33);
    slab(upper,gunmetal,[[-39,108],[-37,109.45],[40,109.45],[39,108]],.56,s*15.09,.19);
    // Graphic slash motif repeated at the front end of the slide.
    for(let i=0;i<2;i++) {
      const x=40+i*4.6;
      slab(upper,i===0?bronze:amber,[[x,116.6],[x+2.7,117.3],[x+6,123],[x+3.35,123]],
        .62,s*14.78,.23);
    }
    slab(upper,blue,[[51,121],[53,123],[80,123],[81,121]],.42,s*14.65,.13);
    slab(upper,edge,[[-36,122.7],[-29,123.3],[-30,123.7],[-36,123.2]],.11,s*14.62);
    slab(upper,edge,[[58,123.58],[70,123.2],[66,123.75]],.15,s*14.63);
    slab(upper,edge,[[-33,106.6],[-17,106.36],[-24,106.99]],.14,s*14.61);
  }
  // Shallow wraparound inset standing out against the upper chamfer.
  const insetSection = [[115.8,-6],[132.46,-6],[132.46,7.15],[130.89,10.36],
    [124.11,15.08],[115.8,15.08]];
  function insetRing(x,f,outline){
    return outline.map(([y,z])=>[x,122+(y-122)*f,4+(z-4)*f]);
  }
  shell(crown,[insetRing(-27,.92,insetSection),insetRing(-25,1,insetSection),
    insetRing(12,1,insetSection),insetRing(14,.94,insetSection)],[],dark);
  const lip=[[118.2,-4.1],[133,-4.1],[133,7.34],[131.33,10.75],[124.33,15.63],[118.2,15.63]];
  shell(crown,[insetRing(-24,.948,lip),insetRing(-22.6,1,lip),
    insetRing(8.7,1,lip),insetRing(10,.948,lip)],[blue,gunmetal,edge,gunmetal,slate,blue],blue);
  slab(crown,blue,bevelRect(-22,119.5,2,122.45,.8),.55,15.71,.22);
  slab(crown,bronze,bevelRect(-20,120.1,-11,121.9,.42),.44,16.04,.18);
  slab(crown,blue,[[-25,122],[-22,123],[10,123],[7,118],[-20,118]],.58,-14.67,.22);
  slab(crown,gunmetal,[[-20,121.5],[7,121.5],[5.6,119.8],[-18,119.8]],.4,-15,.14);

  // Closed dark face and concentric machined collar.
  function rim(x,y,inner,outer,height,mat) {
    const profile = [[inner,-height/2],[outer-.45,-height/2],[outer,-height/4],
      [outer,height*.25],[outer-.45,height/2],[inner+.4,height/2],[inner,height*.28],[inner,-height/2]];
    const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),28);
    geo.rotateZ(-Math.PI/2).translate(x,y,0);
    add(face,mat,geo);
  }
  disc(face,dark,98.11,120,0,9.3,.56,'x',28);
  rim(98.96,120,6.3,8.56,1.72,gunmetal);
  rim(100.1,120,5.5,7.49,1.72,edge);
  disc(face,dark,98.91,120,0,6.45,1.4,'x',28);
  disc(face,dark,98.06,108.1,0,3.68,.63,'x',16);
  disc(face,gunmetal,98.51,108.1,0,2.8,.8,'x',16);
  disc(face,blue,98.99,108.1,0,1.72,.4,'x',10);
  disc(face,bronze,99.2,108.1,0,.96,.28,'x',8);
  // Rear slide cap and subdued ridges.
  slab(upper,dark,bevelRect(-91,107,-88,127,1.35),17.6,0,.68);
  for(let i=0;i<5;i++) {
    const y=108+i*3.7;
    slab(upper,slate,bevelRect(-91.9,y,-90,y+2.2,.65),14.7,0,.42);
  }
  disc(upper,dark,-92,118,0,3.42,.63,'x');
  disc(upper,bronze,-92.42,118,0,2.6,.45,'x');
  disc(upper,blue,-92.75,118,0,1.74,.5,'x');

  // Textured sighting plane, notched rear silhouette and fibre inserts.
  function top(part,mat,path,thickness,height,b) {
    const p=path.map(([x,z])=>new T.Vector2(x,-z));
    const g=new T.ExtrudeGeometry(new T.Shape(p),{
      depth:thickness-2*b,bevelEnabled:true,bevelSize:b,
      bevelOffset:-b,bevelThickness:b,bevelSegments:1
    });
    add(part,mat,g.rotateX(-Math.PI/2).translate(0,height-thickness/2+b,0));
  }
  top(crown,blue,bevelRect(18,-5.25,72,5.25,2.4),.8,132.04,.24);
  for(let i=-1;i<2;i++){
    top(crown,slate,bevelRect(20,-.85+i*2.85,70,.85+i*2.85,.7),.65,132.46,.19);
  }
  top(crown,blue,bevelRect(-58,-3.7,-32,3.7,1.6),.74,132.12,.22);
  for(let i=0;i<7;i++) {
    const x=-56+i*3.3;
    top(crown,slate,bevelRect(x,-2.9,x+2.3,2.9,.7),.6,132.53,.21);
  }
  slab(sight,blue,[[-83,130],[-62,130],[-65,135],[-81,135],[-83,134]],21,0,.84);
  for (const s of [-1,1]) {
    slab(sight,slate,[[-82,133],[-64,133],[-68,137],[-73,140],[-82,140]],7.6,s*6.35,.81);
    disc(sight,dark,-82.08,136.6,s*6.34,2.39,.6,'x');
    disc(sight,mint,-82.45,136.6,s*6.34,1.46,.43,'x');
    slab(sight,gunmetal,[[-79,135],[-70,135],[-74,137.9],[-79,137.9]],.55,s*10.24,.2);
  }
  slab(sight,blue,bevelRect(75,130,90,134.2,1.4),11,0,.6);
  slab(sight,slate,[[76,133],[89,133],[84,139],[77,139],[76,138]],5.3,0,.42);
  disc(sight,amber,81.1,137,0,1.38,10.9,'x',12);
  for (const s of [-1,1]) {
    slab(sight,amber,bevelRect(77.6,136,84.6,138,.64),.62,s*2.68,.18);
  }

  for(const [name,{pos,uv,mat}] of batches) {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const obj=new T.Mesh(g,mat);
    obj.name=name;
    root.add(obj);
  }
  return root;
}
