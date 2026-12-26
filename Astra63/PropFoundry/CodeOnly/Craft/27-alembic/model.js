import * as THREE from 'three';

// The Noonstar alembic. Dimensions of the turned parts are in centimetres.
export const view = [0.305, 0.408, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Noonstar sunfire alembic';
  root.scale.setScalar(0.01);
  const TAU = Math.PI * 2, PI = Math.PI;
  const { sin, cos, sqrt, pow, abs, max } = Math;
  const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x,y,z);
  const Y = v(0,1,0), Z = v(0,0,1);
  const p = (r,h,a) => v(r*sin(a),h,r*cos(a));
  const color = c => new THREE.Color(c);
  const tint = (c,k) => color(c).multiplyScalar(k);
  const cart = a => Array.isArray(a) ? v(...a) : a;

  function material(name, hex, metalness, roughness, extra = {}) {
    const m = new THREE.MeshStandardMaterial({
      color: hex, metalness, roughness, ...extra
    });
    m.name = name;
    return m;
  }
  const brass = material('Hammered gold brass',0xe9a54c,0.7,0.30);
  const pale = material('Burnished edge gilding',0xffd57a,0.71,0.24);
  const dark = material('Oxidized brown bronze',0x69372a,0.56,0.42);
  const patina = material('Blue black verdigris',0x10313b,0.45,0.4);
  const enamel = material('Petrol blue vitreous enamel',0x176071,0.34,0.24);
  const jet = material('Deep teal leather',0x193c47,0.09,0.57);
  const leather = material('Peacock dyed wrap',0xffffff,0.13,0.51,{vertexColors:true});
  const copper = material('Rose copper pipe couplings',0xc86838,0.69,0.28);
  const shade = material('Forged bronze and brass',0xffffff,0.66,0.33,
    {vertexColors:true});
  const lacquer = material('Teal and indigo glazed casing',0xffffff,0.27,0.26,
    {vertexColors:true});
  const coilMetal = material('Fire polished red copper',0xffffff,0.66,0.26,
    {vertexColors:true});
  const jewel = material('Chrysocolla cabochons',0x21e4c0,0.21,0.20,
    {emissive:0x076878,emissiveIntensity:0.43,flatShading:true});
  const flame = material('Sunfire in the furnace',0xffffff,0,0.54,
    {vertexColors:true,emissive:0xff4d08,emissiveIntensity:0.75,side:THREE.DoubleSide});
  const goldLiquid = material('Saffron sunfire cordial',0xffffff,0.14,0.34,
    {vertexColors:true,emissive:0xff3905,emissiveIntensity:0.13});
  const blueLiquid = material('Aquamarine spirit',0xffffff,0.09,0.18,
    {vertexColors:true,emissive:0x00847c,emissiveIntensity:0.28});
  const clear = material('Blown pale sea glass',0x5ea7ba,0.25,0.15,
    {transparent:true,opacity:0.155,depthWrite:false,side:THREE.DoubleSide});
  const rimGlass = material('Thick aqua crystal rims',0x7fbfbd,0.35,0.18,
    {transparent:true,opacity:0.63,depthWrite:false,side:THREE.DoubleSide});
  const glint = material('Painted opal reflections',0xe1ffef,0.13,0.20,
    {emissive:0x99dacc,emissiveIntensity:0.42,transparent:true,opacity:0.80,
      depthWrite:false,side:THREE.DoubleSide});
  const honey = material('Honey gold meniscus',0xffc341,0.12,0.19,
    {emissive:0xff8b14,emissiveIntensity:0.68});
  const dew = material('Luminous mint droplets',0x74ffe2,0.12,0.15,
    {emissive:0x17f4da,emissiveIntensity:0.52});
  const ivory = material('Warm porcelain',0xffebb4,0.04,0.39);
  const red = material('Cinnabar',0xef3f22,0.22,0.30);

  function group(parent, name, pos=v(), yaw=0) {
    const g = new THREE.Group();
    g.name = name;
    g.position.copy(cart(pos));
    g.rotation.y = yaw;
    parent.add(g);
    return g;
  }
  function make(parent, geom, mat, pos=v(), up) {
    const m = new THREE.Mesh(geom,mat);
    m.name = mat.name;
    m.position.copy(cart(pos));
    if(up) m.quaternion.setFromUnitVectors(Y,cart(up).clone().normalize());
    if(mat.transparent) m.renderOrder = mat === glint ? 3 : mat === rimGlass ? 2 : 1;
    parent.add(m);
    return m;
  }
  function sphere(parent,mat,pos,s,n=14) {
    const ob = make(parent,new THREE.SphereGeometry(1,n,Math.max(6,n>>1)),mat,pos);
    if(Array.isArray(s)) ob.scale.set(...s);
    else ob.scale.setScalar(s);
    return ob;
  }
  // Generate a parametric surface. Coincident ring vertices share a normal.
  function grid(nx,ny,sample,wrap=true) {
    const positions=[], colors=[], uv=[], triangles=[];
    const stride = nx+1;
    for(let j=0;j<=ny;j++) {
      for(let i=0;i<=nx;i++) {
        const [point,c] = sample(i/nx,j/ny,i,j);
        positions.push(point.x,point.y,point.z);
        if(c) colors.push(c.r,c.g,c.b);
        uv.push(i/nx,j/ny);
        if(j && i) {
          const a = j*stride+i-stride-1;
          triangles.push(a,a+1,a+stride, a+1,a+stride+1,a+stride);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(colors.length) geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(triangles);
    geo.computeVertexNormals();
    if(wrap) {
      const n = geo.getAttribute('normal');
      for(let j=0;j<=ny;j++) {
        const l=j*stride,r=l+nx;
        const norm=v().fromBufferAttribute(n,l).add(v().fromBufferAttribute(n,r)).normalize();
        n.setXYZ(l,norm.x,norm.y,norm.z);
        n.setXYZ(r,norm.x,norm.y,norm.z);
      }
    }
    return geo;
  }
  function lathe(parent,mat,profile,segments=48,pos=v(),up=Y) {
    let base=0xffffff;
    const palette=profile.map(a=>color(base=a[2] ?? base));
    return make(parent,grid(segments,profile.length-1,(u,t,i,j)=>{
      const [r,h] = profile[j], a=u*TAU;
      const k = 0.93+0.055*sin(a*3+0.035*h)+0.025*cos(a*7+0.11*h)+0.012*sin(a*21-0.3*h);
      return [p(max(0.001,r),h,a),mat.vertexColors && tint(palette[j],k)];
    }),mat,pos,up);
  }
  function ring(parent,mat,r,h,tube,seg=48,side=7,center=v(),axis=Y) {
    const shape=[];
    for(let i=0;i<=side;i++) {
      const a=i*TAU/side;
      shape.push([r+tube*cos(a),h+tube*sin(a)]);
    }
    return lathe(parent,mat,shape,seg,center,axis);
  }
  function pipe(parent,mat,path,r,steps=24,sides=8) {
    const curve = Array.isArray(path) ? new THREE.CatmullRomCurve3(path.map(cart)) : path;
    const geom = new THREE.TubeGeometry(curve,steps,r,sides,false);
    return make(parent,geom,mat);
  }
  function coupling(parent,pos,axis,r,l,mid=enamel) {
    lathe(parent,shade,[
      [r*0.87,-l*0.5,0x86401a],[r*1.12,-l*0.5,0xe9a64a],
      [r*1.21,-l*0.47,0xffd77a],[r*1.21,-l*0.32,0xe1a241],
      [r*1.09,-l*0.25,0x81401b],[r*1.09,l*0.25],
      [r*1.21,l*0.32,0xffd478],[r*1.21,l*0.47,0xd8913b],
      [r*1.12,l*0.5,0xffda86],[r*0.87,l*0.5,0x9e5720]
    ],20,pos,axis);
    lathe(parent,mid,[[r,-0.28*l],[1.115*r,-0.24*l],[1.115*r,0.24*l],[r,0.28*l]],
      20,pos,axis);
  }
  function radial(parent,name,a,r,h) {
    return group(parent,name,p(r,h,a),a);
  }
  // Press a polygon around its centre, with a narrow raised gold bevel.
  function applique(parent,mat,points,z,depth,origin=v()) {
    const edge = [[0.91,z],[1,z+depth*0.35],[0.87,z+depth*0.78],[0.012,z+depth]];
    return make(parent,grid(points.length,3,(s,t,i,j)=>{
      const [x,y]=points[i%points.length];
      return [v(x*edge[j][0],y*edge[j][0],edge[j][1])];
    }),mat,origin);
  }
  function sun(parent,r,n,z) {
    const rays=[];
    for(let i=0;i<n*2;i++) {
      const a=i*PI/n;
      const rr=r*(i%2 ? 0.52 : i%4 ? 0.78 : 1);
      rays.push([rr*cos(a),rr*sin(a)]);
    }
    applique(parent,pale,rays,z,0.11*r);
    ring(parent,dark,0.412*r,0.13*r+z,r*0.103,24,6,v(),Z);
    ring(parent,brass,r*0.378,0.186*r+z,r*0.074,24,6,v(),Z);
    sphere(parent,jewel,[0,0,z+0.16*r],[0.331*r,0.331*r,0.19*r],10);
  }
  const still = group(root,'Sunfire kettle',[-18,0,0]);
  const flask = group(root,'Spirit receiver',[26,0,0]);

  // Cast feet, stepped foot ring and pierced furnace skirt.
  for (let i=0;i<4;i++) {
    const foot=radial(still,'Lion paw castor',0.18+PI*0.25+i*PI*0.5,17.4,0);
    lathe(foot,shade,[
      [0,0,0x472523],[3.55,0],[4.18,0.5,0xa65926],[4.36,1.18,0xf2ad59],
      [4.1,1.78,0xd8802e],[3.23,2.28,0x72351d],[3.18,3.84,0xb85f2c],[0,4]
    ],16).scale.z=1.17;
  }
  lathe(still,shade,[
    [0,1.62,0x582929],[11,1.62],[13.1,1.43,0x98502b],[19.5,1.92,0x784122],
    [21.0,2.45,0xaa5b26],[21.45,3.1,0xffc05e],[21.45,3.76,0xe6993e],
    [20.7,4.24,0xffd881],[19.6,4.52,0x9d5929],[18.8,5.05,0x6d331f],
    [18.8,5.52,0xd78a3f],[18.1,5.86,0xe9ac54],[16.1,5.92,0x874224],[0,5.92]
  ],64);
  ring(still,dark,12.4,1.57,0.34);
  lathe(still,lacquer,[
    [17.64,5.69,0x15313a],[17.6,6.56,0x217182],[17.55,11.8,0x174258],
    [17.7,13.6,0x0c2836]
  ],64);
  function vent(angle,r,width,bottom,straight,tip,mat) {
    make(still,grid(8,5,(u,t,i,j)=>{
      const q=u*2-1;
      const a = angle+q*width/r;
      const top=straight+tip*(1-pow(abs(q),1.65));
      const h=THREE.MathUtils.lerp(bottom+0.33*q*q,top,t);
      const warmth=[0xff7021,0xffd42f,0xffb20e,0xe74f08,0x8c1307,0x531310];
      return [p(r,h,a),mat.vertexColors&&tint(warmth[j],1-0.58*pow(abs(q),3))];
    },false),mat);
  }
  for(let i=0;i<12;i++) {
    const a=PI/12+i*TAU/12;
    if(i===2||i===3) {
      const socket=radial(still,'Yoke socket',a,17.54,9.38);
      lathe(socket,shade,[
        [0,-0.64,0x612921],[2.83,-0.55],[2.96,0.02,0xe5a453],[2.96,0.42,0xffce7a],
        [2.39,0.78,0xa45221],[1.98,0.78,0x58352c],[1.84,1.56,0xc86f34],
        [1.21,1.58,0x67311f],[0,1.4,0x512520]
      ],18,v(),Z);
      ring(socket,patina,1.99,0.78,0.36,18,6,v(),Z);
    } else {
      vent(a,17.72,2.88,6.22,10.33,2.29,brass);
      vent(a,17.81,2.43,6.54,10.16,1.95,dark);
      vent(a,17.91,2.05,6.75,9.86,1.77,flame);
    }
    sphere(still,brass,p(17.63,9.05,a+PI/12),0.5,8);
  }
  lathe(still,shade,[
    [0,12.8,0x4b2925],[18.14,12.8],[18.9,13.04,0xe4a04d],
    [19.35,13.7,0xf5ba6b],[19.32,14.24,0xc47432],[18.5,14.78,0xd88433],
    [17.81,14.94,0x774326],[17.5,15.1,0x743022],[14.15,14.88,0x4e2729],
    [13.4,15.68,0xd5843b],[13.43,16.75,0x772f1d],
    [15.3,17.31,0xc2762f],[15.94,18.01,0xe5a14b],[15.73,18.47,0x853d1d],
    [17.77,21.72,0xa95c25],[18.78,23.09,0xf3a64e],[18.9,23.72,0xffda83],
    [19.22,24.06,0xb96125],[19.14,25.12,0xeeaf59],[18.6,25.47,0xffdb86],
    [16.6,25.43,0xb76d26],[0,22.12,0x421e22]
  ],64);
  ring(still,patina,13.9,15.98,0.67);
  ring(still,brass,17.76,15.06,0.26);
  ring(still,pale,20.57,4.24,0.21,56,6);
  ring(still,pale,17.95,6.03,0.29);
  lathe(still,lacquer,[
    [15.79,18.48,0x123746],[16.52,19.04,0x166276],
    [18.46,22.34,0x167180],[18.53,22.89,0x153944]
  ],64);
  ring(still,brass,16.24,18.8,0.31);
  ring(still,pale,18.45,22.7,0.25);

  // The blown vessels have an independent curved meniscus, a thick mouth
  // and a second skin with the long swept reflections of a polished globe.
  const globe = h => sqrt(max(0,22.5**2-(h-39.6)**2));
  const pear = [
    [7.5,3.02],[8.72,3.58],[9.93,4.85],[11.06,6.67],[11.69,8.83],
    [11.8,10.8],[11.55,12.45],[10.98,14.1],[9.86,15.89],[8.4,17.37],
    [6.54,18.8],[5.16,20.05],[4.57,21.1],[4.39,22.33],[4.39,24.5],
    [5.44,24.87],[5.79,25.36],[5.83,26.14],[5.39,26.79],[4.82,26.92],
    [4.08,26.85],[3.83,26.45],[3.8,22.23],[4.18,21.1],[5.88,19.06]
  ];
  function pearRadius(h) {
    const i = pear.findIndex(pair=>pair[1]>h);
    if(i<1) return pear[0][0];
    const [r1,h1]=pear[i-1],[r2,h2]=pear[i];
    return THREE.MathUtils.lerp(r1,r2,(h-h1)/(h2-h1));
  }
  const globeShape=Array.from({length:23},(_,j)=>{
    const h=39.6+22.5*sin(-0.8+1.82*j/22);
    return [globe(h),h];
  });
  lathe(still,clear,globeShape,64);
  lathe(flask,clear,pear,48);
  ring(flask,rimGlass,4.87,26,0.95,44,9);
  ring(flask,glint,4.80,26.89,0.105,44,5);
  function reflection(parent,radius,a,h1,h2,width,slant,mat=glint) {
    make(parent,grid(3,18,(u,t)=>{
      const h=h1+(h2-h1)*t;
      const r=radius(h)+0.095;
      const halfWidth=width*pow(max(0.001,sin(t*PI)),0.52)*(1+0.29*cos(PI*t));
      return [p(r,h,a+slant*t+0.045*sin(t*PI)+(u-0.5)*halfWidth/r)];
    },false),mat);
  }
  function shine(parent,radius,center,scale,a) {
    const H=h=>center+scale*h;
    reflection(parent,radius,a-0.96,H(-0.10),H(0.696),scale*0.156,-0.109);
    reflection(parent,radius,a-0.806,H(0.404),H(0.665),scale*0.044,-0.105);
    reflection(parent,radius,a-0.953,H(-0.244),H(-0.157),scale*0.062,0.002);
    reflection(parent,radius,a+1.096,H(-0.363),H(0.418),scale*0.075,-0.17);
    reflection(parent,radius,a+1.011,H(0.477),H(0.586),scale*0.076,-0.06);
    reflection(parent,radius,a+1.52,H(-0.52),H(0.69),scale*0.09,0.11,rimGlass);
    reflection(parent,radius,a-1.51,H(-0.41),H(0.58),scale*0.086,-0.115,rimGlass);
  }
  shine(still,globe,39.6,22.5,0.16);
  shine(still,globe,39.6,22.5,PI+0.16);
  shine(flask,pearRadius,10.9,11.4,0.27);
  shine(flask,pearRadius,10.9,11.4,PI+0.27);
  function fill(parent,radius,h0,level,s,liquid,light,palette) {
    const rows=palette.length;
    const rad=radius(level)-0.54*s;
    const lip=[ [rad,level+0.32*s,palette[rows-1]],
      [rad-0.41*s,level+0.48*s,palette[rows-1]],
      [rad-1.26*s,level+0.05*s,palette[rows-2]],
      [rad*0.79,level-0.08*s,palette[rows-2]],
      [rad*0.52,level-0.16*s,palette[rows-1]],
      [rad*0.22,level-0.25*s,palette[rows-1]],
      [0.002,level-0.27*s,palette[rows-1]] ];
    make(parent,grid(64,rows+lip.length-1,(u,t,i,j)=>{
      const a=u*TAU, q=Math.min(1,j/(rows-1));
      const y=h0+(level-h0)*q;
      const [r,h,c]=j<rows?[radius(y)-0.61*s,y,palette[j]]:lip[j-rows];
      const wave=(cos(a*3+0.65)+0.48*sin(a*5))*0.33*s;
      const soft=0.83+0.14*cos(a*3-2*q)+0.17*sin(a*5-1.1*q)+0.058*cos(a*9+q);
      const inner=j>0&&j<rows-1;
      const glow=pow(sin(q*PI),2)*pow(sin(2*a-0.36),4);
      const cell=tint(c,soft);
      if(inner) cell.lerp(color(liquid===goldLiquid?0xff8004:0x00dcbb),0.23*glow);
      if(j>rows) {
        cell.lerp(color(c),1-pow(r/rad,2));
        cell.multiplyScalar(0.83+0.12*sin(a*3+r*0.26)*r/rad);
      }
      return [p(r,h+wave*q*q*r/rad,a),cell];
    }),liquid);
    const line=[];
    for(let i=0;i<=72;i++) {
      const a=i*TAU/72;
      line.push(p(rad-0.25*s,level+0.30*s+(cos(a*3+0.65)+0.48*sin(a*5))*0.33*s,a));
    }
    pipe(parent,light,line,0.19*s,72,6);
    for(const [a,b] of [[-0.43,0.88],[1.55,2.84],[3.84,4.46]]) {
      const arc=Array.from({length:13},(_,i)=>{
        const angle=a+i*(b-a)/12;
        return p(rad*(0.70+0.05*sin(angle*3)),level+s*(0.19+0.22*cos(angle*3+0.65)),angle);
      });
      pipe(parent,light,arc,s*0.155,15,5);
    }
  }
  fill(still,globe,23.6,41.66,1,goldLiquid,honey,
    [0x761106,0x921906,0xac2205,0xc12c05,0xd83d02,0xea5200,0xfa7300,0xff8f03,0xff9e04,0xffce2a]);
  fill(flask,pearRadius,3.92,13.8,0.62,blueLiquid,dew,
    [0x021048,0x001e61,0x003379,0x005383,0x008298,0x00baa7,0x0ed4af,0x62ffce]);

  // Gas pearls caught at the edge and as a rising stream in each vessel.
  function bubbles(parent,level,s,light) {
    for (const [x,y,z,r] of [
      [-11,0,8,1.61],[-8,0,9,0.72],[-8.8,2.3,6.6,0.92],[-10.6,5.6,5.5,0.57],
      [11.7,0,-2,1.08],[13.5,0,-0.5,0.59],[10.5,3.1,0.61,1.46],[9.1,6.94,-0.52,0.76],
      [4.7,0,17,0.83],[3.1,0,16.44,0.46],[-3.3,1.8,-12,0.69]
    ]) {
      sphere(parent,light,[x*s,level+y*s,z*s],r*s,10);
    }
  }
  bubbles(still,41.66,1,honey);
  bubbles(flask,13.8,0.488,dew);

  // Tiny amber points follow the surface of the tonic under the glass.
  for (const [a,y,size] of [
    [-0.44,36.03,0.53],[-0.32,37.83,0.89],[-0.38,39.32,0.32],[0.64,34.74,0.44],
    [0.70,36.66,0.52],[0.77,37.97,0.31],[2.66,35.6,0.64],[2.71,37.43,0.4],
    [3.9,37.22,0.84],[3.85,38.78,0.52]
  ]) {
    const foam=radial(still,'Effervescent bead',a,globe(y)-0.59,y);
    sphere(foam,honey,[0,0,0],[size,size,0.30*size],10);
  }
  for(const a of [0.18,0.18+PI]) {
    for(let i=0;i<7;i++) {
      const h=30.87+1.87*i;
      const mark=Array.from({length:6},(_,j)=>p(globe(h)+0.092,h,a+0.65+j*(i%3===0?0.035:0.017)));
      pipe(still,pale,mark,i%3===0?0.19:0.127,5,5);
    }
    for (const [offset,h,w] of [[-0.42,33.16,0.83],[0.22,37.3,0.52],[-0.29,35.12,0.39]]) {
      const fleck=radial(still,'Mote of sunlight',a+offset,globe(h)-0.41,h);
      applique(fleck,honey,[[w,0],[0.26*w,0.3*w],[0,1.55*w],[-0.26*w,0.3*w],
        [-w,0],[-0.26*w,-0.3*w],[0,-1.55*w],[0.26*w,-0.3*w]],0,0.145);
    }
  }

  // Thin, fluted, cast leaves cup the lower shoulder. The high points are
  // forged in a contrasting colour, with a dark engraved central flute.
  function petal(parent,angle,radius,base,height,width,body,ridge) {
    const stem=[];
    make(parent,grid(6,10,(u,t)=>{
      const h=base+t*height;
      const w=width*pow(max(0.00001,sin(PI*(0.26+t*0.74))),0.84);
      const q=2*u-1;
      const r=radius(h)+0.065+0.59*(1-abs(q))*sin(PI*t);
      return [p(r,h,angle+q*w/r)];
    },false),body);
    for(let j=0;j<=8;j++) {
      const t=0.039+j*0.109, h=base+height*t;
      stem.push(p(radius(h)+0.096+0.59*sin(PI*t),h,angle));
    }
    pipe(parent,ridge,stem,0.122,9,5);
  }
  for (let i=0;i<12;i++) {
    const a=0.18+i*TAU/12;
    petal(still,a,globe,25.1,i%3===0?6.85:3.78,i%3===0?2.98:2.19,brass,pale);
    if(i%6) {
      const facet = radial(still,'Inlaid lozenge',a,17.68,20.84);
      facet.rotation.order='YXZ';
      facet.rotation.x=0.51;
      applique(facet,brass,[[2,0],[0,1.25],[-2,0],[0,-1.25]],0.12,0.42);
    }
  }
  for(const a of [0.18,0.18+PI]) {
    const seal=radial(still,'Noonstar signet',a,18.22,22.74);
    lathe(seal,shade,[[0,-2,0x461f20],[4.31,-1.86],[5.08,-0.76,0xe39c44],
      [5.27,0.45,0xb45920],[4.85,1.14,0xffcb67],[0,1.14,0x8c461b]],32,v(),Z);
    sphere(seal,patina,[0,0,1.08],[4.49,4.49,0.58],22);
    ring(seal,pale,4.54,1.17,0.24,32,6,v(),Z);
    sun(seal,4.02,8,1.56);
  }

  // Receiver with a turned socket, fine gilded talons and turned neck collar.
  lathe(flask,shade,[
    [0,0,0x602d1c],[9.8,0],[10.56,0.32,0xbb672c],[11.23,0.92,0xedaa5e],
    [11.29,1.62,0xb96c31],[10.52,2.26,0xffc258],[9.51,2.55,0x733322],
    [9.48,3.48,0xb65523],[10.67,4.35,0xea9e41],[10.75,4.86,0xf6c364],
    [10.25,5.12,0xd67930],[8.3,5.04,0x7c3720],[0,4.19]
  ],48);
  ring(flask,enamel,9.53,3.22,0.66);
  for (let j=0;j<6;j++) {
    petal(flask,0.22+TAU*j/6,pearRadius,4.84,j%2?3.28:4.65,1.56,brass,pale);
  }
  lathe(flask,shade,[
    [4.53,20.52,0x864319],[5.29,20.68,0xffd772],[5.34,21.24,0xe5a04d],
    [4.82,21.56,0x8f4619],[4.78,23.4,0x724221],[5.05,23.73,0xf7b555],
    [5.04,24.38,0xffdd86],[4.5,24.52,0xcc7f32]
  ],36);
  ring(flask,enamel,4.83,22.52,0.62,36);
  const pin = radial(flask,'Hanging sun charm',0.21,5.23,22.47);
  ring(pin,pale,0.89,-0.12,0.23,16,6,v(0,-0.72,0),Z);
  const charm=group(pin,'Gold assay token',[0,-3.21,1.23]);
  charm.rotation.x=-0.64;
  applique(charm,brass,[[1.73,0],[0,2.17],[-1.73,0],[0,-2.17]],0,0.49);
  applique(charm,jewel,[[1.12,0],[0,1.46],[-1.12,0],[0,-1.46]],0.48,0.42);

  // Integral twin-arched retaining yoke joining the receiver to the heater.
  for(const z of [-4.5,4.5]) {
    pipe(root,dark,[[0,4,z],[4.6,4.86,z],[9.5,3.16,z],[14.5,1.87,z],[17.3,1.77,z]],
      1.29,22,10);
    pipe(root,brass,[[-1.4,9.4,z],[2.31,9.2,z],[6.3,7.81,z],[11.77,3.49,z],[16.23,3.28,z]],
      1.11,22,9);
    pipe(root,pale,[[-1.42,4.29,z],[4.51,5.27,z],[9.5,3.52,z],[14.2,2.40,z],[16.4,2.2,z]],
      0.43,20,7);
    coupling(root,v(6.4,7.62,z),v(0.84,-0.56,0),1.09,2.53);
  }
  // The kettle's swelled lotus lid is sealed below an enamel ferrule.
  lathe(still,shade,[
    [0,57.06,0x462122],[13.56,57.06],[14.95,57.5,0xb46527],
    [15.39,58.04,0xffce71],[15.34,58.73,0xefaf4e],[14.67,59.32,0x8e3e1a],
    [14.06,60,0x623224],[14.19,62.22],[15.07,62.64,0xe59541],[15.24,63.09,0xfccd73],
    [14.75,63.74,0xe2923c],[12.46,64.23,0xbb5620],[0,64.35,0x62311d]
  ],64);
  lathe(still,lacquer,[
    [14.3,59.14,0x162f3d],[14.75,59.61,0x19717b],[14.58,61.67,0x165664],
    [14.24,62.71,0x102132]
  ],56);
  ring(still,pale,14.81,59.31,0.24);
  ring(still,brass,14.76,62.29,0.25);
  for(let i=0;i<16;i++) {
    const a=0.19+TAU*i/16;
    const stud = radial(still,'Lid rivet',a,14.6,60.84);
    sphere(stud,brass,[0,0,0],[0.68,0.68,0.42],8);
  }
  const crown=[
    [14.23,63.48,0x753315],[13.44,64.49,0xf4af52],[12.14,65.62,0xfac367],
    [10.55,66.69,0xf0a24a],[8.28,67.76,0xd88031],[6.33,68.88,0xb35b25],
    [5.21,70.03,0x8e471f],[4.97,71.64,0xbd6e2f],[4.29,71.88,0xe39d54],[0,72]
  ];
  lathe(still,shade,crown,64);
  for(let i=0;i<10;i++) {
    const a=0.18+TAU*i/10;
    const rib=crown.slice(0,8).map(([r,h],j)=>p(r+0.22,h,a+0.13*j/7));
    rib.unshift(p(14.81,63.02,a));
    pipe(still,pale,rib,0.36,12,6);
  }
  lathe(still,shade,[
    [4.93,70.16,0x6e3014],[5.77,70.62,0xefaf53],[5.79,71.19,0xfed876],
    [5.37,71.64,0x9e4518],[4.76,71.91,0x522723],[4.73,74.56,0x8d3e17],
    [4.85,74.93,0xf4b853],[4.95,75.52,0xffda86],[4.55,75.99,0xd58136],
    [2.63,76.02,0x70351d]
  ],36);
  ring(still,enamel,4.53,73.15,0.99,32,8);

  // An ivory dial sits on a tilted, hollow brass boss.
  const gauge = radial(still,'Boiler pressure gauge',0.206,13.54,62.12);
  gauge.rotation.order='YXZ';
  gauge.rotation.x=-0.19;
  lathe(gauge,shade,[
    [0,-4.45,0x361b1b],[3.68,-4.32],[4.17,-3.2,0x9e4e21],[4.24,-1.05,0x6b321f],
    [6.02,-0.74,0xb06029],[6.49,-0.27,0xf6ab49],[6.49,0.15,0x753217],
    [6.19,0.68,0x854123],[6.07,2.23,0xb2662e],[6.71,2.71,0xfcca68],
    [6.72,3.41,0xe5a246],[6.16,3.92,0xffdb86],[5.62,3.92,0xffcc6d],
    [5.23,3.34,0x592c20],[0,3.29,0x361b1d]
  ],44,v(),Z);
  ring(gauge,patina,6.02,1.49,0.51,40,7,v(),Z);
  ring(gauge,dark,5.28,3.49,0.19,40,6,v(),Z);
  lathe(gauge,ivory,[[5.26,3.28],[5.2,3.41],[0,3.41]],44,v(),Z);
  function dialStrip(a,b,r,R,z,mat,steps) {
    make(gauge,grid(steps,1,(u,t)=>{
      const angle=a+u*(b-a);
      const rr=R-t*(R-r);
      return [v(rr*cos(angle),rr*sin(angle),z)];
    },false),mat);
  }
  dialStrip(-0.55,0.54,3.44,4.78,3.43,red,11);
  dialStrip(0.54,3.69,3.44,3.73,3.43,enamel,24);
  for(let i=0;i<=16;i++) {
    const a=PI*0.5+2.143*(i/8-1), major=i%4===0;
    dialStrip(a-(major?0.047:0.03),a+(major?0.047:0.03),major?2.82:3.86,4.72,3.49,patina,1);
  }
  const needle=group(gauge,'Vermilion needle',[0,0,3.58]);
  needle.rotation.z=0.939;
  applique(needle,red,[[4.42,0],[0,0.49],[-1.54,0.35],[-1.72,0],[-1.54,-0.35],[0,-0.49]],
    0,0.16);
  sphere(gauge,patina,[0,0,3.81],[0.81,0.81,0.32],12);
  sphere(gauge,pale,[0,0,4.06],[0.4,0.4,0.23],10);
  applique(gauge,brass,[[1.42,0],[0,0.74],[-1.42,0],[0,-0.74]],3.46,0.16,v(0,-2.84,0));

  // A rigid side handle with a hand-lashed, insulated grip.
  const handle = group(still,'Leather clad lifting bow',[0,0,0],-0.044);
  const bowCurve=new THREE.CatmullRomCurve3([
    [-13.1,60.9,0],[-18.9,61.55,0],[-25.66,63.41,0],[-31.27,62.54,0],
    [-35.18,57.89,0],[-36.31,49.85,0],[-35.01,39.53,0],[-31.47,30.03,0],
    [-25.35,24.31,0],[-17.41,23.19,0]
  ].map(cart));
  pipe(handle,brass,bowCurve,1.69,44,12);
  const hand=[];
  for(let i=0;i<=84;i++) {
    const t=0.363+0.350*i/84;
    const center=bowCurve.getPointAt(t);
    if(i%6===0) hand.push(center.clone());
  }
  pipe(handle,jet,hand,2.36,20,12);
  const wrap=[
    [0,2.33,0x10293d],[0.084,2.54,0x236576],[0.14,2.55,0x3c8490],
    [0.22,2.54,0x235264],[0.64,2.51,0x193745],[0.89,2.48,0x132933],[0.97,2.33,0x162533]
  ];
  make(handle,grid(112,wrap.length-1,(u,q,i,j)=>{
    const [off,r,c]=wrap[j], t=0.367+0.043*(u*7+off), a=-u*TAU*7;
    const center=bowCurve.getPointAt(t), dir=bowCurve.getTangentAt(t);
    const offset=v(-dir.y,dir.x,0).multiplyScalar(r*sin(a)).addScaledVector(Z,r*cos(a));
    return [center.add(offset),tint(c,1+0.085*cos(u*35))];
  },false),leather);
  for(const t of [0.36,0.715]) {
    coupling(handle,bowCurve.getPointAt(t),bowCurve.getTangentAt(t),2.27,3.36,copper);
  }
  for(const t of [0.045,0.953]) {
    coupling(handle,bowCurve.getPointAt(t),bowCurve.getTangentAt(t),2.43,4.83);
    lathe(handle,dark,[[1.49,-2.38],[2.23,-2.38],[2.22,2.38],[1.49,2.38]],18,
      bowCurve.getPointAt(t),bowCurve.getTangentAt(t));
  }
  for(const [x,y] of [[-14.03,60.85],[-18.11,23.17]]) {
    sphere(handle,dark,[x,y,0],[2.01,3.35,3.29],14);
  }

  // Swept copper. The gooseneck blends into the coils at a common tangent.
  const neck = new THREE.CurvePath();
  neck.add(new THREE.CubicBezierCurve3(
    v(-18,75,0),v(-18,83.97,0),v(-12.14,88.38,-1.51),v(-4.86,88.38,-4.5)));
  neck.add(new THREE.CubicBezierCurve3(
    v(-4.86,88.38,-4.5),v(7.92,88.38,-9.72),v(10.64,79.05,-12.85),v(26,77,-12.85)));
  const elbow=t=>neck.getPointAt(t);
  const coilAt=t=>{
    const loops=t*3.838;
    const u=THREE.MathUtils.clamp((loops-3)/0.838,0,1);
    const r=12.85*(1-u*u*(3-2*u));
    const a=TAU*loops;
    return v(26+sin(a)*r,77-10.54*loops-1.55*u*u,-r*cos(a));
  };
  function spunCopper(path,n,radius) {
    const frames=[];
    let cross=Z.clone();
    for(let j=0;j<=n;j++) {
      const t=j/n, center=path(t);
      const tangent=path(Math.min(1,t+0.00007)).sub(path(Math.max(0,t-0.00007))).normalize();
      cross=cross.clone().addScaledVector(tangent,-tangent.dot(cross)).normalize();
      const bin=tangent.clone().cross(cross).normalize();
      frames.push({center,cross,bin});
    }
    make(root,grid(16,n,(u,t,i,j)=>{
      const {center,cross,bin}=frames[j], a=u*TAU;
      const normal = cross.clone().multiplyScalar(cos(a)).addScaledVector(bin,sin(a));
      const light=0.58+0.4*normal.y+0.08*normal.z;
      const c=color(0x74211d).lerp(color(0xfb7542),light);
      c.lerp(color(0xffc075),0.34*pow(max(0,normal.y),4));
      const forge=(1+0.045*cos(center.y*0.9+center.z*0.75)+0.061*sin(center.x*0.46+center.z*0.33))
        *(1+0.28*Math.min(0,center.z/12.85));
      return [center.clone().addScaledVector(normal,radius(t)),c.multiplyScalar(forge)];
    }),coilMetal);
  }
  spunCopper(elbow,48,t=>3.17-1.19*t);
  spunCopper(coilAt,208,t=>1.97-0.23*t);
  for (const [t,r,l] of [[0.07,3.16,3.28],[0.765,2.37,4.76]]) {
    coupling(root,elbow(t),neck.getTangentAt(t),r,l);
  }
  for (const t of [0.145,0.211,0.694,0.832]) {
    ring(root,brass,3.15-1.19*t,0,0.37,20,6,elbow(t),neck.getTangentAt(t));
  }
  // The four turns are clipped to a narrow cooling spine on the far side.
  const spine = group(root,'Cooling fins',[26,0,-15.91]);
  lathe(spine,patina,[[0,44.14],[1.01,44.14],[1.12,45.79],[1.12,77.88],
    [0.86,78.67],[0,78.67]],14);
  for(let i=0;i<4;i++) {
    const c=coilAt(i/3.838);
    const axis=v(1,-0.1305,0);
    coupling(root,c,axis,2.13-i*0.055,4.37);
    sphere(root,brass,[c.x,c.y,-15.43],[1.67,1.62,1.53],10);
  }
  sphere(spine,pale,[0,78.38,0],1.46,12);
  sphere(spine,pale,[0,44.82,0],1.46,12);
  // Turned hollow spout and a suspended drop above the glass receiver.
  lathe(flask,shade,[
    [0.70,31.95,0x58231a],[1.36,31.95,0xffc462],[1.68,32.22,0xfbb752],
    [1.41,32.77,0xab5024],[1.74,33.47,0xd5792b],[2.52,33.77,0xffc465],
    [2.61,34.11,0xf9b44a],[2.27,34.45,0x77351b],[2.19,35.78,0x80391e],
    [2.58,36.08,0xffcc78],[2.48,36.77,0xe28835],[1.54,37.09,0x803417]
  ],28);
  ring(flask,enamel,2.18,35.02,0.38,24,6);
  lathe(flask,blueLiquid,[
    [0,27.93,0x00adbc],[0.7,28.05,0x70ffdd],[1.04,28.56,0x10efca],
    [1.06,29.15,0x0cb8c1],[0.77,29.97,0x1995b8],[0.29,31.01,0x00edd4],
    [0.17,31.87,0x5afbe6],[0.53,32.18,0xb9fff7]
  ],16);
  sphere(flask,dew,[-0.42,29.4,0.84],[0.22,0.37,0.23],8);
  return root;
}

