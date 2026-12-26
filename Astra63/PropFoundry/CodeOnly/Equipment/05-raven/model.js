import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Duskwing • Measurements below are in cm. The bolt travels towards -Z.
export const view = [.96, 1.35, -.97];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'Duskwing | Raven arbalest';
  const batches = new Map();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const P = v => v.isVector3 ? v.clone() : V(...v);
  const X = V(1,0,0), Y = V(0,1,0), Z = V(0,0,1);
  const C = c => new THREE.Color(c);
  const {sin, cos, PI} = Math;
  const TAU = 2*PI;
  const mix = THREE.MathUtils.lerp;
  const field = (a,t) => {
    const u = Math.min(a.length-1.00001, Math.max(0,t)*(a.length-1)), j = Math.floor(u);
    return mix(a[j],a[j+1],u-j);
  };
  function pigment(name, color, metalness=0.38, roughness=0.42, glow) {
    const m = new THREE.MeshStandardMaterial({
      name, color, metalness, roughness, vertexColors:true,
      side:THREE.DoubleSide, emissive: glow || 0
    });
    batches.set(m, []);
    return m;
  }
  const gild = pigment('Chased honey gold',0xe9a34d,.69,.32);
  const light = pigment('Pale gold burnished edges',0xffd78a,.67,.26);
  const bronze = pigment('Recessed antique bronze',0x8e4126,.62,.45);
  const silver = pigment('Honed moon silver',0xc6e3ee,.68,.24);
  const steel = pigment('Smoked blue steel',0x59718c,.59,.34);
  const ink = pigment('Raven blackened iron',0x20203c,.47,.37);
  const enamel = pigment('Midnight cloisonne',0x182247,.39,.36);
  const plumage = pigment('Iridescent indigo flight feathers',0xffffff,.46,.35);
  const coverts = pigment('Kingfisher blue covert feathers',0xffffff,.4,.36);
  const eye = pigment('Luminous chrysocolla',0x09c6bb,.22,.19,0x016157);
  const glint = pigment('Mint crystal glints',0x8affec,.21,.22,0x31ac97);
  const teal = pigment('Turquoise glass in shadow',0x067785,.41,.24,0x002023);
  const wine = pigment('Oiled oxblood leather',0x923b37,.05,.62);
  const cordovan = pigment('Leather welting',0x492031,.06,.55);
  const wood = pigment('Ribbon grain redheart stock',0x8d3f2d,.08,.46);
  const shaft = pigment('Golden ash quarrel',0xe4af64,.19,.43);
  const thread = pigment('Beeswaxed bow string',0xffdeaa,.1,.57);
  const down = pigment('Dyed seafoam fletching',0xffffff,.15,.5);

  // All details become ordinary triangulated meshes, grouped by finish.
  function add(g,m,center,rotation,scale) {
    if (scale) g.scale(...scale);
    if (rotation) g.applyQuaternion(rotation);
    if (center) g.translate(...P(center).toArray());
    if (!g.attributes.normal) g.computeVertexNormals();
    const count = g.attributes.position.count;
    if (!g.attributes.color)
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3*count).fill(1),3));
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(2*count),2));
    g.clearGroups();
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function quat(from,to) {
    return new THREE.Quaternion().setFromUnitVectors(from,P(to).normalize());
  }
  function box(m,c,d,r=.25,rot) {
    add(new RoundedBoxGeometry(...d,1,r),m,c,rot);
  }
  function post(m,a,b,r,R=r,n=16) {
    const d = P(b).sub(P(a));
    add(new THREE.CylinderGeometry(R,r,d.length(),n),m,P(a).lerp(P(b),.5),quat(Y,d));
  }
  function orb(m,c,d,n=12,rot) {
    add(new THREE.SphereGeometry(1,n,Math.ceil(n*.65)),m,c,rot,d);
  }
  function ring(m,c,axis,r,t,n=24) {
    add(new THREE.TorusGeometry(r,t,6,n),m,c,quat(Z,axis));
  }
  function pin(m,c,axis,r,h,n=16,top=1) {
    post(m,P(c).addScaledVector(P(axis),-h/2),P(c).addScaledVector(P(axis),h/2),r,r*top,n);
  }
  // A swept color grid with optional crisp creases between neighboring strips.
  function grid(m,rows,colors,facets=false) {
    const pos=[], idx=[], rgb=[], uv=[];
    const h=rows.length, w=rows[0].length;
    function point(i,j) {
      pos.push(...rows[i][j].toArray());
      const c = colors ? colors(i,j) : C(0xffffff);
      rgb.push(c.r,c.g,c.b);
      uv.push(j/(w-1),i/(h-1));
    }
    if (facets) {
      for (let j=0;j<w-1;j++) {
        for (let i=0;i<h;i++) {
          let a=pos.length/3;
          point(i,j); point(i,j+1);
          if (i<h-1) idx.push(a,a+1,a+2,a+2,a+1,a+3);
        }
      }
    } else {
      for (let i=0;i<h;i++) for(let j=0;j<w;j++) {
        let a = i*w+j;
        point(i,j);
        if(i<h-1 && j<w-1) idx.push(a,a+1,a+w,a+w,a+1,a+w+1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    add(g,m);
  }
  function cap(m,row) {
    const center = V(0,0,0);
    for (let i=1;i<row.length;i++) center.add(row[i]);
    center.divideScalar(row.length-1);
    const pts=[];
    for(let j=1;j<row.length;j++) pts.push(...row[j-1].toArray(),...row[j].toArray(),...center.toArray());
    add(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pts,3)),m);
  }
  function spline(pts) {return new THREE.CatmullRomCurve3(pts.map(P));}
  function pipe(m,pts,r,steps=12,n=7) {
    const path = spline(pts);
    if(!Array.isArray(r)) {
      add(new THREE.TubeGeometry(path,steps,r,n),m);
      return;
    }
    const f=path.computeFrenetFrames(steps,false);
    const rows = [];
    for(let i=0;i<=steps;i++) {
      const p = path.getPointAt(i/steps), a = field(r,i/steps), row=[];
      for(let j=0;j<=n;j++) {
        const u=TAU*j/n;
        row.push(p.clone().addScaledVector(f.normals[i],a*cos(u)).addScaledVector(f.binormals[i],a*sin(u)));
      }
      rows.push(row);
    }
    grid(m,rows); cap(m,rows[0]); cap(m,rows.at(-1));
  }
  // Planes are specified as Z,Y profiles (or X,Z for the top plates).
  function plate(m,outline,offset,depth,bevel=.15,holes=[],top=false) {
    const shape=new THREE.Shape(outline.map(([a,b])=>new THREE.Vector2(a,b)));
    for(const hole of holes)
      shape.holes.push(new THREE.Path(hole.map(([a,b])=>new THREE.Vector2(a,b))));
    const g = new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:2,curveSegments:4});
    g.translate(0,0,offset-depth/2);
    if(top) g.rotateX(PI/2).translate(0,2*offset,0);
    else g.rotateY(-PI/2).translate(2*offset,0,0);
    if (m===wood) {
      const p = g.attributes.position, rgb=[];
      for(let i=0;i<p.count;i++) {
        const z=p.getZ(i), y=p.getY(i), x=p.getX(i);
        let k = .68+.22*sin(.19*y+.04*z)+.1*cos(z*.21)+.06*Math.abs(x);
        const c=C(0x9a675b).lerp(C(0xffeacb),THREE.MathUtils.clamp(k*.85,0,1));
        rgb.push(...c.toArray());
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    }
    add(g,m);
  }
  function jewel(c,axis,r,depth) {
    const d = (m,h,a,b,t) => pin(m,P(c).addScaledVector(P(axis),h),axis,r*a,t,8,b/a);
    d(ink,0,1.18,1.15,.6);
    d(gild,.35,1.16,1.03,.56);
    d(teal,.67,.92,.85,.32);
    d(eye,.68+depth*.42,.86,.51,depth*.84);
    d(glint,.68+depth*.91,.51,.33,depth*.15);
  }
  // Elliptical cross-sections swept from nose to tail.
  function loft(m,sections,n=16,power=1) {
    const spow = v=>Math.sign(v)*Math.abs(v)**power;
    const rows=sections.map(([z,y,w,h])=>Array.from({length:n+1},(_,j)=>
      V(w*spow(cos(TAU*j/n)),y+h*spow(sin(TAU*j/n)),z)));
    grid(m,rows,(i,j)=>C(0xffffff).multiplyScalar(.82+.16*sin(TAU*j/n)+.07*cos(i)));
    cap(m,rows[0]); cap(m,rows.at(-1));
  }
  // An articulated blade or vane with a high spine, folded underside and hand-tinted tips.
  const flight = [0x0f0d23,0x242552,0x43497e];
  const small = [0x10122d,0x162957,0x207896];
  function feather(points,normal,w,h,opts={}) {
    const path = new THREE.CubicBezierCurve3(...points.map(P));
    const {palette=flight,mat=plumage,stem=gild,tip,cut=false,bend=0}=opts;
    const c=palette.map(C);
    const T=[0,.11,.24,.39,.53,.64,.71,.755,.79,.83,.89,.95,1];
    const cross=[[-1,0],[-.92,.32],[-.12,.88],[0,1],[.13,.83],[.91,.28],[1,0],[.8,-.37],[0,-.55],[-.8,-.37],[-1,0]];
    const values=[.54,1.25,.98,1.28,1.09,.75,1.15,.7,.9,.64,.54];
    const tops=[], rows=[];
    for (const t of T) {
      const p=path.getPoint(t), d=path.getTangent(t);
      const side = d.clone().cross(P(normal)).normalize();
      const up = side.clone().cross(d).normalize().applyAxisAngle(d,bend*(t-.3));
      side.copy(d).cross(up);
      const wd=w*field([.31,.8,1,.97,.87,.72,.53,.31,.012],t);
      const ht=h*field([.58,.97,1,.95,.78,.62,.048],t);
      tops.push(p.clone().addScaledVector(up,ht));
      rows.push(cross.map(([x,y])=>{
        const nick=(cut && (t===.755 || t===.53) && x<-.8) ? .69 : 1;
        return p.clone().addScaledVector(side,x*wd*nick).addScaledVector(up,y*ht);
      }));
    }
    const gradient = (i,j) => {
      const t=T[i];
      return c[0].clone().lerp(c[1],Math.min(1,t*1.9)).lerp(c[2],t*t).multiplyScalar(values[j]);
    };
    if(tip) {
      grid(mat,rows.slice(0,8),gradient,true);
      grid(gild,rows.slice(7,9),(_,j)=>C(0xffffff).multiplyScalar(values[j]),true);
      grid(tip,rows.slice(8),(_,j)=>C(0xffffff).multiplyScalar(values[j]),true);
    } else grid(mat,rows,gradient,true);
    cap(mat,rows[0]);
    cap(tip||mat,rows.at(-1));
    if (stem) pipe(stem,tops.slice(1,9),[.05*w,.073*w,.045*w,.006*w],9,5);
    if (cut) {
      pipe(steel,rows.slice(1,8).map(row=>row[8]),[.08,.19,.15,.035],9,5);
      // Narrow bright folds in the upper vanes. Each groove follows the local camber.
      for(const j of [1,5]) {
        const slash = (i,a,b)=>{
          const sample = (t)=>{
            const edge=rows[i][j].clone().lerp(rows[i+1][j],t);
            const spine=rows[i][j===1?2:4].clone().lerp(rows[i+1][j===1?2:4],t);
            return spine.lerp(edge,mix(a,b,t));
          };
          pipe(steel,[sample(0),sample(.5),sample(1)],[.008,.105,.02],4,4);
        };
        slash(4,.17,.87);
        slash(5,.12,.83);
      }
    }
  }

  // Redheart till. The pierced cheek rest and lower grip are a single carved blank.
  const outline = [
    [-35,4.4],[-31,5.1],[35,5.1],[39,4.5],[47,1.9],[53,1.1],
    [61,1.4],[67,2.8],[70,4],[71.5,4],[72.2,1],[71.8,-5],
    [72.6,-11],[75,-17.3],[74.6,-19],[72.3,-19],[63,-15.7],[54,-14.1],
    [49,-14.4],[46,-16.1],[45.8,-19.4],[47,-22],[45,-23.5],
    [39,-23.4],[36.5,-22],[35.4,-18],[34,-13],[31,-8.9],[28,-7.6],
    [20,-7.4],[14,-6.2],[8,-5.58],[3,-5.24],[-6,-5.31],[-17,-5.45],[-26,-4.4],[-33,-4.4]
  ];
  const cutout=[[39.3,-4.8],[40.8,-2.6],[44,-2],[51,-3.6],[58,-4.3],[63,-4.1],
    [65.6,-5.6],[67,-9.5],[65.5,-11.4],[59,-10.1],[51,-9.9],[46.6,-10.6],
    [44.2,-11.8],[42.7,-11.5]];
  plate(wood,outline,0,9,1,[cutout]);
  // Relief around the lancet window and carved, sweeping cheek rails.
  for(const s of [-1,1]) {
    const side=(a,b=5.48)=>a.map(([z,y])=>[s*b,y,z]);
    pipe(gild,side([...cutout,cutout[0]]),.27,32,7);
    pipe(bronze,side([[31,3.6],[39,2.8],[51,-.52],[61,-.47],[68,1.7]]),[.2,.55,.64,.3],14,7);
    pipe(light,side([[34,3.7],[43,1.74],[51,.04],[61,.16],[67,1.95]],5.68),[.08,.22,.19,.03],13,6);
    pipe(bronze,side([[46,-14.9],[50,-12.8],[60,-12.5],[67,-14],[73,-17]]),[.1,.49,.5,.13],13);
    pipe(gild,side([[48,-13.3],[53,-12],[61,-12.16],[69,-14.5]],5.75),[.09,.23,.2,.06],12,6);
    // Hooked butt furniture with a chased pointed return.
    plate(enamel,[[61,1],[66,2],[70.8,4.1],[72,-4],[72.9,-11],[74.6,-18.9],
      [69,-16.9],[66,-14.6],[68.9,-10.4],[68.5,-5.3],[66.5,-2.2]],s*5.45,.66,.27);
    pipe(light,side([[61,1],[66,-1.4],[68.2,-4.2],[69,-10.4],[66.6,-14.3],[73,-18.3]],5.95),.3,15);
    jewel([s*6.1,-6.1,70.5],[s,0,0],1.52,.92);
    for (const [z,y,r] of [[63.6,.6,.55],[68.8,-14.7,.55],[45,-.7,.43],[51,-12.5,.5]]) {
      orb(gild,[s*5.9,y,z],[.5,r,r],8);
    }
  }
  plate(ink,[[70.5,4.3],[72.2,5],[74.5,3.9],[74,-2.5],[74.5,-9.3],[77.2,-18.9],
    [76.1,-20.6],[74.4,-20],[71.6,-10.2],[71,-5.3]],0,11.7,.68);
  plate(gild,[[70.5,4.3],[71.4,4.9],[72.9,-10],[75.1,-20.1],[73.4,-19.4],
    [71,-10.4]],0,12.1,.3);
  // A raised, stitched pad follows the changing slope of the comb.
  const comb=[[39,6.04,4.51,.29],[41,5.65,5.05,.67],[46,4.24,5.32,.93],
    [51,3.18,5.42,1.13],[56,3.05,5.45,1.21],[61,3.34,5.32,1.08],
    [65,4.1,5.04,.94],[69,5.43,4.68,.73],[70.98,5.63,4.51,.34]];
  loft(enamel,comb,16,.55);
  for(const s of [-1,1]) {
    const line=comb.map(([z,y,w,h])=>[s*(w-.15),y+h*.45,z]);
    pipe(gild,line,[.16,.29,.32,.27,.14],19);
    pipe(bronze,comb.map(([z,y,w,h])=>[s*(w+.06),y-h*.37,z]),[.15,.41,.32,.24],18);
    const stitch=spline(comb.map(([z,y,w,h])=>[s*(w-.81),y+h*.91,z]));
    for(let i=0;i<13;i++) post(light,stitch.getPoint((i+.1)/13),stitch.getPoint((i+.55)/13),.085,.085,5);
    pipe(gild,[[s*.1,6.51,41.19],[s*1.48,5.18,46.33],[s*2.8,4.37,51.23],
      [s*2.11,4.28,55.51],[0,4.49,61.44]],[.07,.24,.31,.19,.035],14);
    pipe(gild,[[s*2.54,5.97,68.32],[s*2.22,5.31,65.58],[s*.95,4.62,62.42],
      [0,4.47,59.08]],[.06,.28,.18,.03],12);
  }
  jewel([0,4.39,51.4],Y,1.76,.62);
  for(const s of [-1,1]) {
    pipe(steel,[[6.4*s,4,72.7],[6.4*s,-4,72.2],[6.4*s,-10,73],[6.4*s,-18.7,75.9]],.31);
  }
  for(const y of [-16,-12,-8,-4,0,3]) {
    const z=74.6+Math.max(-y-7,0)*.27;
    post(steel,[-5.3,y,z],[5.3,y,z],.33,.33,7);
  }
  // The decorated lower strap protects the heel when the bow is stood on end.
  plate(enamel,[[49,-15.25],[54,-14.53],[63,-16.35],[72.8,-20.24],[71.48,-20.66],
    [62.11,-17.08],[54.13,-15.59],[50.16,-16.22]],0,6.71,.32);
  for(const s of [-1,1]) {
    pipe(gild,[[s*3.11,-16.23,50.54],[s*3.32,-15.9,54.17],[s*3.34,-17.52,62.05],
      [s*3.1,-20.93,71.62]],[.08,.25,.27,.1],12,6);
  }
  for(const [z,y] of [[52,-16.03],[65.3,-18.66],[70.35,-20.56]]) {
    pin(bronze,[0,y,z],[0,-1,0],1.25,.76,8);
    pin(light,[0,y-.47,z],[0,-1,0],.79,.53,8);
  }
  // Leather-bound wrist, curved to meet a gilded flared pommel.
  for (let i=0;i<5;i++) {
    let z = 36.55+i*1.14, y=-10.2-i*2.27;
    box(i%2===0 ? wine : cordovan,[0,y,z],[11.9,2.91,10.8-i*.18],.94,
      new THREE.Quaternion().setFromAxisAngle(X,.28));
    for(const s of [-1,1])
      pipe(i%2===0 ? bronze : wine,[[s*5.87,y+.17,z-4.4],[s*6.02,y-.9,z],[s*5.86,y-1.92,z+4.3]],.19,5,6);
  }
  plate(ink,[[35,-20.2],[38,-21.5],[42,-21.9],[46.6,-20.3],[48.5,-22.6],
    [46.4,-24.9],[41,-25.8],[37,-24.3]],0,11.27,.62);
  plate(gild,[[35.1,-19.9],[41,-21.2],[46.7,-19.5],[47.25,-20.7],[41,-22.5],[35.4,-21.2]],0,11.98,.22);
  pin(gild,[0,-25.4,41],[0,-1,0],3.5,1.2,10,.78);
  jewel([0,-26.1,41],[0,-1,0],2.1,.89);
  // Padded fore-end and ferrules; the top of the stock stays clear for the runner.
  loft(cordovan,[[-12,-.6,5.5,6.23],[-9,-.7,6,6.55],[6,-.8,6,6.52],[9,-.6,5.5,6.25]],12,.48);
  for(let i=0;i<6;i++) {
    const z=-9.65+i*3;
    loft(wine,[[z-1.42,-.7,5.94,6.3],[z-1.12,-.7,6.42,6.8],[z+1,-.7,6.42,6.8],
      [z+1.44,-.7,5.95,6.35]],12,.47);
  }
  for(const z of [-11.9,7.7]) {
    loft(gild,[[z-.97,-.6,6.06,6.28],[z-.54,-.6,6.68,7.22],[z+.6,-.6,6.68,7.22],
      [z+.97,-.6,6.06,6.28]],12,.5);
    for(const s of [-1,1]) pin(ink,[s*6.64,-.5,z],[s,0,0],.61,.49,8);
  }
  // Bolt bed with two parallel silver glides.
  box(ink,[0,6.02,1],[10.6,1.88,71],.57);
  box(bronze,[0,6.85,1],[8.76,1.28,69],.37);
  box(enamel,[0,7.32,1],[4.18,1.1,69.8],.34);
  for(const s of [-1,1]) {
    box(steel,[s*3.3,7.52,.8],[3.13,2.02,69],.43);
    box(silver,[s*2.31,8.39,.8],[1.16,.6,68.2],.24);
    box(light,[s*4.56,8,.8],[.53,.75,67.52],.26);
    box(gild,[s*5.27,5.45,1],[.73,.84,69.8],.25);
    for (const z of [-28,-16,-9,5,16,23]) {
      pin(ink,[s*3.74,8.45,z],Y,.49,.27,8);
      pin(gild,[s*3.74,8.59,z],Y,.24,.22,8);
    }
  }
  // Paired recurves. A continuous steel spring runs through the quills into each cam.
  for(const s of [-1,1]) {
    const mirror = pts=>pts.map(([x,y,z])=>[s*x,y,z]);
    const bow=spline(mirror([[5,.5,-28],[13,3.4,-33.4],[25,5.6,-36],[38,6.5,-33],
      [49.5,5.7,-26],[59,4.8,-15],[65.4,4.35,-2.7],[66.2,5.2,1.9]]));
    const rib=(t,x,y)=>{
      const p=bow.getPoint(t), a=bow.getTangent(t);
      const h = V(-a.z,0,a.x).normalize().multiplyScalar(s);
      return p.addScaledVector(h,x*field([5.1,5.2,4.3,3.55,2.2,1.85],t))
        .addScaledVector(Y,y*field([3.5,3.64,2.9,2.55,2.48,2.03],t));
    };
    const strip=(m,profile,k=38)=>{
      const rows=Array.from({length:k+1},(_,i)=>profile.map(([x,y])=>rib(i/k,x,y)));
      grid(m,rows,(_,j)=>C(0xffffff).multiplyScalar(.85+.19*cos(j*2)),true);
      cap(m,rows[0]); cap(m,rows.at(-1));
    };
    strip(ink,[[-1,-.6],[-1,.67],[-.78,.93],[.8,.93],[1,.6],[1,-.58],[.66,-.93],[-.7,-.93],[-1,-.6]]);
    strip(gild,[[-1.11,-.55],[-1.11,.78],[-.88,1.11],[-.58,1.06],[-.56,.75],[-.88,-.69],[-1.11,-.55]]);
    strip(enamel,[[-.61,1.055],[-.28,1.1],[.62,1.09],[.87,1],[1.02,.54],[.26,.64],[-.61,1.055]]);
    strip(bronze,[[-.85,-.88],[.2,-1.08],[.85,-.79],[.59,-.67],[-.85,-.88]]);
    const trace=(u,v)=>Array.from({length:13},(_,i)=>rib(.1+.84*i/12,u,v));
    pipe(light,trace(-1,.996),.32,28,6);
    pipe(gild,trace(.12,1.12),[.12,.33,.38,.24,.12],25,6);
    pipe(light,trace(-1.08,-.52),.22,28,6);
    // Broad falcate primaries, extending beyond the layered short feathers.
    const primaries = [
      [9,-29,11,-11.5,4.25,1.1],
      [12,-31,18,-6.3,4.8,1.2],
      [16,-31,26.5,-2,5.48,1.34],
      [21,-32,36.1,1.7,5.93,1.52],
      [27,-32,46.5,4.5,6.18,1.63],
      [34,-30,56,4.8,5.92,1.53],
      [41,-27,63.6,2.2,5.1,1.4],
      [49,-21,65.9,-3.4,4.5,1.16]
    ];
    for(let i=primaries.length-1;i>=0;i--) {
      const [x,z,tx,tz,w,h]=primaries[i], y=1.85+.38*i, tail=-2.9+.61*i;
      feather(mirror([[x,y,z],[x+2,y-1,z+9.5],[tx-6.8,tail+.15,tz-3.8],[tx,tail,tz]]),
        [s*.085,1,-.19],w,h,{cut:true,bend:s*.31,tip:i>=3?silver:undefined,stem:i>=2?steel:bronze});
    }
    // Coverts occupy successive, higher courses, leaving a crescent of exposed vanes.
    for(let i=5;i>=0;i--) {
      const x=10.8+6.35*i,z=-32.8+.41*(i-2)**2,y=3.9+.7*sin(i*.55)+.13*i;
      const tx=16+i*8.46, tz=-17.5+2.65*i-.18*i*i;
      feather(mirror([[x,y,z],[x+2,y+.84,z+7],[tx-5.5,y-2.45,tz-1.2],[tx,y-2.86,tz]]),
        [.08*s,1,-.08],4.57+.15*i,1.48,{mat:coverts,palette:small,stem:light,bend:s*.18});
    }
    for(let i=0;i<4;i++) {
      const x=12.5+7.22*i,z=-34.6+.36*(i-1)**2,y=6.1+.27*i;
      feather(mirror([[x,y,z],[x+3.7,y+1,z+4],[x+9.8,y-.6,z+7],[x+13.5,y-.5,z+9.4]]),
        [s*.06,1,-.16],3.51,1.01,{palette:[0x1e1733,0x22214a,0x575384],stem:steel});
    }
    // Recurved shoulder shrouds, with green cabochons in a pointed gold setting.
    const shell = [[5.65,-36.5],[12.3,-38.7],[23,-40.5],[29.4,-38.1],[24.4,-34.7],
      [18.5,-30],[12.6,-21.4],[9.7,-24.2],[6.2,-29.4]];
    const shroud=(m,sh,y,t,b)=>plate(m,sh.map(([x,z])=>[s*x,z]),y,t,b,[],true);
    shroud(bronze,shell,4.5,5.9,.58);
    shroud(enamel,[[6.15,-35.6],[12.45,-38.1],[22.15,-39.34],[26.98,-38.09],
      [19.17,-31.9],[12.73,-22.48],[9,-27.35]],1.04,.95,.34);
    shroud(gild,[[11.3,-33.7],[22.14,-37.72],[15.63,-32.92],[12.5,-26.51]],.46,.76,.21);
    pin(ink,[s*16.24,-.02,-33.81],[0,-1,0],1.76,.6,8);
    pin(light,[s*16.24,-.49,-33.81],[0,-1,0],1.14,.7,8,.73);
    shroud(gild,shell,7.96,1.42,.47);
    shroud(enamel,[[7,-36],[14,-38.1],[23.7,-39.2],[26.7,-38],[20,-34.1],
      [16.2,-30],[12.8,-23.8],[9.8,-28.1]],9.04,.65,.25);
    shroud(gild,[[8,-35],[13,-37],[23.2,-37.8],[18,-34.8],[13,-27.5],[11,-31.4]],9.48,.45,.17);
    shroud(ink,[[15,-34.2],[20.63,-36.93],[16.9,-36.28],[13,-29.84]],9.82,.3,.07);
    jewel([s*14.3,9.92,-34.05],Y,3.01,1.54);
    for (const [x,z] of [[11,-37.2],[12.68,-25.6],[24.1,-38.16]]) {
      orb(light,[s*x,9.37,z],[.67,.61,.67],8);
    }
    // Thin, engraved gadroons mark the ends of the flexible spring.
    for(const t of [.49,.74,.845]) {
      const shape=[];
      for(const u of [t-.014,t-.009,t+.009,t+.014]) {
        const t0=Math.abs(t-u)>.012?1:1.13;
        shape.push([[-1.14,-.8],[-1.19,.85],[-.8,1.2],[.86,1.17],[1.09,.7],[1.09,-.74],
          [.8,-1.06],[-.8,-1.07],[-1.14,-.8]].map(([x,y])=>rib(u,t0*x,t0*y)));
      }
      grid(t===.74?steel:gild,shape,undefined,true);
      if(t!==.74) {
        const c=rib(t,0,1.33);
        pin(ink,c,Y,.84,.49,8); pin(light,c.addScaledVector(Y,.3),Y,.44,.31,8);
      }
    }
    // Tip claws and the elevated cord rollers.
    feather(mirror([[53,5.6,-24.5],[61,6.2,-20],[66,4.27,-13],[70,4.68,-4.35]]),
      [0,1,0],2.6,1.6,{mat:plumage,palette:[0x4c476c,0x737ba5,0xd2e6f9],stem:light});
    const cam=(m,y,r,h,n=16,t=1)=>pin(m,[s*66,y,1.8],Y,r,h,n,t);
    cam(ink,4.7,3.86,5.9,12);
    cam(bronze,2,3.91,.94,12);
    cam(gild,7.87,4.36,1.33,16,.92);
    cam(steel,9.43,3.03,2.2);
    cam(gild,10.81,4.05,.87,16,.94);
    cam(ink,11.43,3.13,.59,12);
    ring(light,[s*66,11.72,1.8],Y,2.63,.24,16);
    jewel([s*66,11.73,1.8],Y,1.79,.84);
    cam(steel,1.4,2.69,.64,10);
    cam(light,.88,1.75,.66,8);
    const begin=V(s*67.34,9.65,4.73), end=V(s*.91,9.65,29.8);
    post(thread,begin,end,.345,.345,8);
    const sleeve=(m,a,b,r)=>post(m,begin.clone().lerp(end,a),begin.clone().lerp(end,b),r,r,8);
    sleeve(cordovan,.018,.145,.55);
    sleeve(cordovan,.835,1,.51);
    for (const u of [.024,.12,.139,.836,.853,.96]) sleeve(light,u,u+.009,.61);
    pipe(thread,mirror([[67.34,9.65,4.73],[69,9.65,2.9],[68.9,9.65,.17],[66.8,9.65,-1.41],
      [64.7,9.65,-1.18],[63.45,9.65,.4]]),.36,12,7);
  }
  // The sculpted raven mask is the stock's nose cap. Its forehead supports the quarrel.
  loft(ink,[[-47.7,-1.1,3.9,3.4],[-45.4,-.52,7.1,5.96],[-42,-.15,9.68,7.54],
    [-38,.09,10.7,7.9],[-33,-.51,11.6,8.34],[-28,-1.88,10.9,7.64],
    [-22,-1.06,8.45,6.22],[-18,-.48,5.6,4.92]],18,.83);
  // Hooked beak with a polished ridge and separate mandible.
  loft(bronze,[[-55.6,-5.68,.68,.55],[-52.9,-4.15,2.51,1.04],[-49,-3.41,4.1,1.58],
    [-45.2,-3.92,5.02,1.7],[-41,-4.1,4.2,1.1]],10,.84);
  loft(gild,[[-57.55,-6.8,.79,2.06],[-56.91,-4.5,1.8,3.04],[-55.33,-1.62,2.77,3.08],
    [-52.47,.35,3.83,2.73],[-48,1.33,5.02,3.28],[-45.9,1.68,5.48,3.21],
    [-43.7,1.65,4.3,2.71]],12,.76);
  pipe(light,[[0,4.36,-44],[0,4.98,-46.6],[0,3.11,-52],[0,.26,-56],
    [0,-4.2,-58.06],[0,-8.78,-57.35]],[.28,.57,.48,.22,.065],16);
  for(const s of [-1,1]) {
    const mirror = pts=>pts.map(([x,y,z])=>[s*x,y,z]);
    pipe(ink,mirror([[5.53,-.18,-45.95],[4.1,-.89,-49.9],[2.59,-2.22,-54],
      [1.75,-4.01,-56]]),[.035,.22,.18,.04],9,6);
    pipe(bronze,mirror([[5.28,2.42,-46.2],[4.68,2.63,-48.53],[3.64,2.5,-50.98]]),
      [.08,.6,.05],8);
    // Layered side vanes and an angular gold eyebrow enclosing an almond-shaped eye.
    const cheekNormal=[s*.89,.34,-.22];
    for(let i=0;i<3;i++) {
      const y=2.21-i*3.77;
      feather(mirror([[8.64,y,-41.4],[12.14,y-.79,-36],[13.6,y+.92,-31],
        [10.95+i*.81,y+(i===0?4:-.92),-24+i*.77]]),
        cheekNormal,3.42,1.2,{stem:i===1?gild:steel,mat:coverts,palette:small});
    }
    feather(mirror([[7.24,4.5,-43],[9.91,5.93,-38],[11,8.41,-34],[10.18,10.73,-27.4]]),
      [s*.67,.73,-.12],2.4,1.46,{stem:light});
    const axis=V(s*.642,.518,-.68).normalize();
    const along=V(s*.38,.36,.86).normalize();
    const high=axis.clone().cross(along).normalize();
    const rot=new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(high.clone().cross(axis),high,axis));
    const origin=V(s*7.42,2.3,-43.48);
    const lentil=(m,t,a,b,d,n=14)=>orb(m,origin.clone().addScaledVector(axis,t),[a,b,d],n,rot);
    lentil(ink,.08,4.55,3.07,1.65);
    lentil(gild,1.03,3.44,2.45,1.03);
    lentil(teal,1.48,2.92,1.94,.8);
    lentil(eye,1.79,2.43,1.6,.87,10);
    lentil(ink,2.52,.58,1.07,.21,10);
    orb(glint,origin.clone().addScaledVector(axis,2.13).add(V(0,.42,-.59)),[.42,.43,.39],9);
    pipe(gild,mirror([[3.03,3.09,-47.29],[6.04,4.42,-45.77],[8.06,6.2,-43.19],
      [10.7,7.39,-38.44],[10.99,8.45,-34.51]]),[.33,.87,1.06,.84,.035],14,8);
    pipe(light,mirror([[4.26,3.81,-47],[7.48,6.59,-44.8],[9.98,7.9,-40],
      [10.79,8.29,-36.89]]),[.03,.31,.24,.06],12);
    pipe(gild,mirror([[4.48,-.36,-46.8],[8,.16,-44.4],[10.8,1.9,-40.67],
      [12.48,3.14,-37.98]]),[.41,.24,.31,.03],10);
    // Swept barbs underneath the throat also protect the underside of the stirrup.
    for(let i=0;i<3;i++) {
      let x=3+i*3.35;
      feather(mirror([[x,-4.35,-42],[x*1.12,-8.5,-34],[x,-10.3,-26],
        [x*.62,-9.56-i,-13-4*i]]),[s*.35,-1,-.25],3.42,1.53,{stem:gild});
    }
  }
  feather([[0,-5.4,-42],[0,-9.54,-34],[0,-12.56,-25],[0,-10.11,-12.48]],
    [0,-1,0],4.21,1.21,{palette:small,stem:light});
  jewel([0,-12.21,-27.02],[0,-1,0],2.96,1.4);
  // A forked guide behind the forehead keeps the shaft well clear of the brow.
  for(const s of [-1,1]) {
    pipe(gild,[[s*1.53,6.41,-43.5],[s*3.47,7.15,-40.98],[s*4.94,7.92,-36.46],
      [s*4.57,8.05,-32.14]],[.28,.8,.62,.17],12,7);
    box(steel,[s*2.62,7.93,-36],[2.44,1.63,5.46],.55);
    pin(light,[s*2.94,8.86,-35.82],Y,.7,.34,8);
  }
  // Gilded sear cage, exposed ratchet and rotating nut with twin string claws.
  for(const s of [-1,1]) {
    const axis=V(s,0,0);
    const cover=[[8.77,3.53],[15,4.56],[22,4.47],[27,6.21],[33.5,6.4],[38.24,3.28],
      [40.65,-.39],[36.52,-3.84],[33.82,-8.41],[30,-8.36],[26.48,-6.5],[21,-5.37],
      [16,-4.59],[9.08,-3.21],[11.04,-.17]];
    plate(enamel,cover,s*5.8,1.04,.46);
    pipe(gild,[...cover,cover[0]].map(([z,y])=>[6.72*s,y,z]),.33,32,6);
    const disc=(m,x,r,h,n=16,t=1)=>pin(m,[s*x,-.28,29.64],axis,r,h,n,t);
    disc(ink,6.85,6.72,1.1,24);
    disc(bronze,7.46,5.48,.87,24);
    for(let i=0;i<12;i++) {
      let a=TAU*i/12;
      box(gild,[s*7.54,-.28+5.3*cos(a),29.64+5.3*sin(a)],[1.5,1.85,1.18],.18,
        new THREE.Quaternion().setFromAxisAngle(X,a));
    }
    disc(gild,7.97,5.19,.74,24,.96);
    disc(ink,8.24,4.38,.49,24);
    ring(light,[8.37*s,-.28,29.64],axis,4.71,.31,20);
    for(let i=0;i<6;i++) {
      let a=TAU*i/6;
      post(bronze,[8.56*s,-.28,29.64],[8.56*s,-.28+4.4*cos(a),29.64+4.4*sin(a)],.74,.46,6);
    }
    disc(steel,8.8,2.88,1.08,8,.87);
    jewel([s*9.34,-.28,29.64],axis,1.89,.84);
    plate(gild,[[11.24,2.87],[19.07,3.5],[23.19,2.2],[19.8,1.45],[15.22,1.34],
      [20,-.63],[22.28,-3.34],[15,-2.51],[11.57,-2],[13.49,.11]],s*6.74,.44,.14);
    for(const [z,y] of [[16.1,.02],[36.74,.51]]) {
      pin(steel,[s*7.11,y,z],axis,1.22,.83,10,.83);
      pin(light,[s*7.71,y,z],axis,.47,.64,8);
    }
    // Safety spring anchored to the rear plate.
    plate(steel,[[29.34,6.1],[29.44,8.26],[28.04,9.11],[28.04,11.12],[28.77,12.11],
      [29.92,12.44],[29.35,10.1],[30.13,9.04],[32.24,9.13],[33.6,11.14],
      [36.65,9.45],[36.12,6.82]],s*3.24,2.41,.32);
    pin(bronze,[s*5.15,7.83,32.98],axis,2.83,1.08,12);
    pin(light,[s*5.8,7.83,32.98],axis,1.82,.54,8);
    pin(ink,[s*6.12,7.83,32.98],axis,.86,.48,6);
    plate(gild,[[35.32,7.21],[35.34,10.66],[36.73,14.3],[38.91,15.4],[40.36,15.02],
      [38.83,12.79],[38.22,8.62],[37.48,6.54]],s*3.7,1.64,.31);
    orb(eye,[s*3.71,15.44,39.34],[.72,.86,.89],9);
  }
  post(ink,[-4.97,7.5,32.71],[4.97,7.5,32.71],3.14,3.14);
  box(bronze,[0,8.72,36.76],[9.8,2.53,3.52],.54);
  box(steel,[0,10.86,37.46],[8.16,1.74,2.61],.45);
  box(light,[0,11.64,37.11],[3.32,.53,1.46],.19);
  // Guard and recurved trigger.
  plate(gild,[[11.16,-6.6],[14.91,-6.83],[16.85,-8.84],[17.46,-12.16],[19.05,-14.98],
    [22.85,-18.36],[28.89,-17.74],[32.14,-14.83],[34.44,-11.93],[35.09,-15.23],
    [32.52,-18.52],[26.12,-20.65],[19.76,-19.7],[16.5,-16.2],[14.06,-12.67]],0,3.57,.47);
  plate(silver,[[24.68,-6.77],[27.96,-7.46],[26.75,-10.08],[26.53,-12.84],[27.7,-14.69],
    [29.08,-15.5],[26.68,-15.87],[24.74,-14.65],[23.8,-10.82]],0,2.2,.34);
  for(const s of [-1,1])
    pipe(bronze,[[s*2.22,-8.07,13.99],[s*2.22,-15.04,16.95],[s*2.22,-19.04,21.9],
      [s*2.22,-18.64,29.58],[s*2.22,-14.42,34.23]],[.04,.29,.31,.16,.03],16);

  // Bridged broadhead, with three honed facets either side of a turquoise fuller.
  const boltY=9.69;
  const ferrule=(m,z,r,h,n=12,t=1)=>pin(m,[0,boltY,z],Z,r,h,n,t);
  ferrule(shaft,-11.66,1.06,81.65);
  ferrule(ink,-52.54,1.42,8.12,12,.87);
  ferrule(steel,-55.44,2.16,4.39,10,.65);
  for (const z of [-57.34,-54.12,-52,-49.11,5.78,8.35,23.7,26.14]) {
    ferrule(gild,z,z<-52?2.08:1.5,.76);
  }
  const arrowRows=[
    [-74.6,.048,.09],[-70,1.21,1.16],[-64.26,3.13,2.31],[-60.37,4.94,2.59],
    [-57.64,6.22,2.42],[-56.78,3.03,2.11],[-56.01,1.74,1.03]
  ];
  for(const s of [-1,1]) {
    for(const h of [-1,1]) {
      const make=(m,curve)=>{
        grid(m,arrowRows.map(([z,w,y])=>curve.map(([u,t])=>V(u*w*s,boltY+t*y*h,z))),undefined,true);
      };
      make(steel,[[0,1],[.22,.76],[.75,.39]]);
      make(silver,[[.75,.39],[1,0]]);
    }
    feather([[s*1.04,boltY,-64.56],[s*2.97,boltY,-59.56],[s*5.47,boltY,-57.61],
      [s*7.91,boltY,-54.24]],Y,1.42,.99,{mat:plumage,palette:[0x5b6a88,0xc5ddff,0xffffff],stem:null});
  }
  for(const h of [-1,1]) {
    pipe(light,[[0,boltY+h*.5,-73.34],[0,boltY+h*2.26,-64.36],[0,boltY+h*2.56,-60.44],
      [0,boltY+h*2.03,-56.84]],[.02,.3,.45,.11],10);
    orb(eye,[0,boltY+h*2.74,-60.22],[.89,.5,2.4],8);
  }
  // Two clipped, split feather vanes and a shorter upright hen feather.
  ferrule(wine,7.26,1.23,2.43);
  ferrule(ink,25.44,1.21,4.24);
  ferrule(silver,28.21,1.21,2.1,12,1.02);
  ferrule(gild,29.42,1.13,.52,10);
  for(const s of [-1,0,1]) {
    const v=V(s*.81,s===0?1:.68,0).normalize();
    const normal=v.clone().cross(Z);
    const fin=[[8,.98],[10,2.4],[12,3.74],[13.59,4.76],[14.76,4.08],[14.22,5.08],
      [16.79,6.33],[18.1,5.02],[17.68,6.65],[20.52,7.14],[22,5.23],[21.53,7.32],
      [24.55,7.57],[25.53,6.56]];
    const at=(r,z,t=0)=>V(0,boltY,z).addScaledVector(v,r*(s===0?.73:1)).addScaledVector(normal,t);
    const rows=fin.map(([z,r])=>[at(.73,Math.min(z,23.2)),at(r*.49+.48,z-.53,.36),
      at(r,z,.04),at(r*.49+.48,z-.53,-.36),at(.73,Math.min(z,23.2))]);
    const shade=(i,j)=>C(j===2?0xcaffeb:j===0||j===4?0x145672:0x18cebd).multiplyScalar(.6+.035*i);
    grid(down,rows,shade,true);
    cap(down,rows.at(-1));
    pipe(light,rows.map(row=>row[1]),[.04,.15,.18,.02],11,5);
    for(const z of [12.86,16.14,19.23,21.86]) {
      const r=(z-8)*.38+1.6;
      pipe(teal,[at(1.21,z-1.6,.15),at(r*.51+.4,z-.52,.35),at(r,z+.37,.09)],
        [.05,.18,.06],4,5);
    }
  }

  for(const [m,geos] of batches) {
    if (!geos.length) continue;
    const geo=mergeGeometries(geos,false);
    geo.scale(.01,.01,.01);
    const mesh=new THREE.Mesh(geo,m);
    mesh.name=m.name;
    prop.add(mesh);
  }
  return prop;
}
