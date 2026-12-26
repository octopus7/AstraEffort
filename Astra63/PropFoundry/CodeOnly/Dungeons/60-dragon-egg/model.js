import * as THREE from 'three';

// First Light — a fire wyrm breaking out of a lapis shell.
export const view = [0.265, 0.298, 1];

const PI = Math.PI, TAU = 2 * PI;
const { sin, cos, sqrt, abs, max, min, pow, floor, ceil } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const color = hex => new THREE.Color(hex);
const mix = (a, b, t) => a + (b-a) * t;
const clamp = n => max(0, min(1, n));
const mod = (a, b) => ((a % b) + b) % b;
const wrap = a => mod(a + PI, TAU) - PI;
const signedPow = (x, e) => Math.sign(x) * pow(abs(x), e);

function finish(name, tint, roughness, metalness=0, extra={}) {
  return new THREE.MeshStandardMaterial({
    name, color: tint, roughness, metalness, vertexColors: true, ...extra
  });
}

// One indexed mesh per finish and articulated piece. All ornament is sculpted.
class Surface {
  constructor(parent, name, material) {
    this.parent = parent;
    this.name = name;
    this.material = material;
    this.xyz = [];
    this.rgb = [];
    this.uv = [];
    this.indices = [];
  }
  vert(p, c, u=0, v=0) {
    const i = this.xyz.length / 3;
    this.xyz.push(p.x, p.y, p.z);
    this.rgb.push(c.r, c.g, c.b);
    this.uv.push(u, v);
    return i;
  }
  quad(a,b,c,d) { this.indices.push(a,b,d, b,c,d); }
  grid(cols,rows,fn,reverse=false) {
    const base = this.xyz.length/3;
    for(let j=0; j<=rows; j++) for(let i=0; i<=cols; i++) {
      const u=i/cols, v=j/rows;
      const [point,tint,tx=u,ty=v] = fn(u,v,i,j);
      const z=this.vert(point,tint,tx,ty);
      if(i && j) {
        const a = z-cols-2;
        if(reverse) this.quad(a,z-1,z,a+1);
        else this.quad(a,a+1,z,z-1);
      }
    }
    return base;
  }
  build() {
    if (!this.indices.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g,this.material);
    m.name = this.name;
    this.parent.add(m);
  }
}

function oval(surface, center, size, dark, light=dark, options={}) {
  const {cols=20,rows=12,rot=[0,0,0],power=1,shape} = options;
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
  const low=color(dark), high=color(light);
  surface.grid(cols,rows,(u,v)=>{
    const t=TAU*u, p=PI*(v-.5);
    const point=V(signedPow(sin(t)*cos(p),power),signedPow(sin(p),power),
      signedPow(cos(t)*cos(p),power));
    if(shape) shape(point);
    const c=low.clone().lerp(high,clamp(.45+.44*point.y+.11*point.z));
    return [point.multiply(V(...size)).applyQuaternion(q).add(V(...center)), c];
  });
}

// Smooth, tapering swept ridges, hooks and horns. Parallel transport the frame.
function sweep(surface, path, radii, swatches, steps=12, sides=9, flatten=1) {
  const curve=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
  const palette=swatches.map(color);
  let x=V(1,0,0),y,t,p,r,c;
  surface.grid(sides,steps,(u,v,i)=>{
    if(i===0) {
      t=curve.getTangent(v);
      if(abs(t.dot(x))>.98) x=V(0,1,0);
      y=t.clone().cross(x).normalize();
      x=y.clone().cross(t).normalize();
      p=curve.getPoint(v);
      let s=v*(radii.length-1), k=min(radii.length-2,floor(s));
      r=mix(radii[k],radii[k+1],s-k);
      s=v*(palette.length-1); k=min(palette.length-2,floor(s));
      c=palette[k].clone().lerp(palette[k+1],s-k);
    }
    const a=u*TAU;
    return [p.clone().addScaledVector(x,r*cos(a)).addScaledVector(y,r*flatten*sin(a)),
      c.clone().multiplyScalar(.94+.1*cos(a))];
  });
}

// Coordinates are longitude from the front, followed by latitude. The same
// fracture line cuts the shield scales, shell wall, mineral rind and interior.
const fault=[
  [-PI,.09],[-2.92,.25],[-2.72,.078],[-2.57,.12],[-2.41,.026],
  [-2.16,.256],[-1.96,.173],[-1.8,.34],[-1.62,.16],[-1.41,.206],
  [-1.19,.024],[-1.095,.146],[-.945,.275],[-.72,.066],[-.508,.092],
  [-.334,-.056],[-.11,.045],[.106,-.008],[.27,.083],[.485,-.018],
  [.65,.085],[.791,.038],[1.08,.286],[1.272,.113],[1.414,.211],
  [1.604,.041],[1.84,.091],[2.08,.306],[2.26,.14],[2.44,.18],
  [2.594,.027],[2.82,.219],[2.99,.11],[PI,.09]
];
function cut(t) {
  t=wrap(t);
  for(let i=1;i<fault.length;i++) if(t<=fault[i][0]){
    const [a,p]=fault[i-1], [b,q]=fault[i];
    return mix(p,q,(t-a)/(b-a));
  }
  return .09;
}

const eggY=1.04;
function eggPoint(t,p,lift=0) {
  const h=sin(p), r=(.635*(1-.187*h)+lift)*cos(p);
  return V(r*sin(t),eggY+(.954+lift)*h,r*cos(t));
}

// A small hand-authored network of branching faults. Rasterized in shell
// coordinates so a vein goes continuously over scale lips and between rows.
function magma() {
  const w=1536,h=768;
  const hot=new Uint8Array(w*h*4), soot=new Uint8Array(w*h*4).fill(255);
  const field=new Float32Array(w*h);
  const paths=[
    [1.1,[-1.19,.06],[-1.167,-.105],[-1.29,-.151],[-1.21,-.27],[-1.28,-.36],[-1.25,-.58],[-1.36,-.71]],
    [.72,[-1.215,-.263],[-1.017,-.304],[-.98,-.393],[-.872,-.438]],
    [1.2,[-.33,-.012],[-.295,-.166],[-.44,-.229],[-.437,-.309],[-.609,-.373],[-.602,-.507],[-.754,-.566],[-.812,-.734],[-.751,-.834],[-.876,-1.019]],
    [.86,[-.439,-.306],[-.308,-.347],[-.238,-.45],[-.121,-.488],[-.11,-.56]],
    [.55,[-.601,-.501],[-.542,-.601],[-.599,-.686]],
    [.75,[.105,.009],[.062,-.075],[.14,-.142],[.086,-.208],[.12,-.257]],
    [1.26,[.792,.06],[.874,-.131],[.718,-.214],[.766,-.279],[.548,-.374],[.601,-.41],[.559,-.548],[.364,-.655],[.311,-.782],[.168,-.856],[.156,-1.03]],
    [.78,[.731,-.212],[.604,-.208],[.55,-.148],[.448,-.133]],
    [.72,[.559,-.547],[.753,-.562],[.815,-.612],[.99,-.61]],
    [.46,[.315,-.778],[.41,-.808],[.44,-.899]],
    [1,[1.602,.072],[1.52,-.084],[1.696,-.172],[1.63,-.325],[1.739,-.471],[1.72,-.716]],
    [.68,[1.521,-.085],[1.36,-.097],[1.272,-.203],[1.19,-.217]],
    [1,[2.257,.168],[2.31,.03],[2.255,-.105],[2.396,-.165],[2.399,-.26],[2.583,-.386],[2.558,-.505],[2.673,-.616]],
    [.6,[2.4,-.259],[2.292,-.32],[2.254,-.392],[2.083,-.439]],
    [1.22,[-2.718,.09],[-2.787,-.073],[-2.663,-.137],[-2.76,-.218],[-2.675,-.299],[-2.7,-.424],[-2.57,-.527],[-2.671,-.826]],
    [.65,[-2.756,-.22],[-2.93,-.28],[-2.942,-.391],[-3.089,-.45]],
    [.82,[-1.97,.187],[-2.027,.109],[-1.901,.03],[-1.943,-.113],[-1.825,-.148],[-1.88,-.323]],
    [1.11,[-.947,.223],[-.869,.422],[-.719,.478],[-.78,.575],[-.618,.689],[-.702,.798],[-.55,1.014]],
    [.6,[-.78,.574],[-.973,.584],[-1.031,.669]],
    [.78,[-.111,.023],[-.155,.205],[-.06,.304],[-.151,.402],[-.065,.471]],
    [1.31,[.27,.047],[.229,.181],[.418,.257],[.351,.359],[.595,.448],[.567,.562],[.7,.641],[.653,.721],[.904,.882],[.85,1.128]],
    [.74,[.35,.358],[.285,.427],[.15,.448],[.12,.527],[-.011,.596]],
    [.6,[.702,.639],[.819,.555],[.96,.575],[1.05,.504]],
    [1.06,[1.406,.184],[1.31,.34],[1.511,.421],[1.479,.576],[1.563,.597],[1.707,.772]],
    [1.06,[2.434,.137],[2.51,.338],[2.344,.418],[2.396,.506],[2.29,.626],[2.207,.94]],
    [.57,[2.398,.505],[2.612,.531],[2.677,.624],[2.816,.687]],
    [1.12,[-2.913,.197],[-2.963,.371],[-2.826,.445],[-2.849,.579],[-2.609,.627],[-2.503,.827],[-2.308,.937]],
    [.95,[-1.805,.293],[-1.704,.51],[-1.915,.607],[-1.884,.78],[-2.028,.86]]
  ];
  const scale=w/TAU;
  for(const [weight,...path] of paths){
    for(let k=1;k<path.length;k++){
      const [t,p]=path[k-1], [t1,p1]=path[k];
      const x=(t+PI)*scale,y=(p+PI/2)*scale;
      const ax=.68*cos((p+p1)*.5), dx=(t1-t)*scale*ax,dy=(p1-p)*scale;
      const inv=1/(dx*dx+dy*dy);
      const x0=floor(x+min(0,dx/ax)-34),x1=ceil(x+max(0,dx/ax)+34);
      const y0=floor(y+min(0,dy)-19),y1=ceil(y+max(0,dy)+19);
      for(let j=y0;j<=y1;j++) for(let i=x0;i<=x1;i++) {
        const a=(i+.5-x)*ax,b=j+.5-y;
        const f=clamp((a*dx+b*dy)*inv);
        const frac=(k-1+f)/(path.length-1);
        const radius=weight*(1.94+1.38*pow(1-frac,2))*(1-.92*pow(frac,4))*
          (.97+.135*sin(53*frac)+.06*sin(107*frac));
        const d=sqrt((a-f*dx)**2+(b-f*dy)**2)/radius;
        const ii=j*w+mod(i,w);
        field[ii]=max(field[ii],1/(1+d*d));
      }
    }
  }
  for(let i=0;i<field.length;i++){
    const glow=clamp((field[i]-.036)/.097);
    const f=field[i]*glow*glow*(3-2*glow),o=4*i;
    hot[o]=255*clamp(1.77*pow(f,.72));
    hot[o+1]=255*clamp(.6*f*f+.09*f);
    hot[o+2]=255*.16*pow(f,5);
    hot[o+3]=255;
    soot[o]=soot[o+1]=soot[o+2]=255*clamp(1-3.2*f);
  }
  function texture(data,name){
    const map=new THREE.DataTexture(data,w,h);
    map.name=name;
    map.wrapS=THREE.RepeatWrapping;
    map.magFilter=THREE.LinearFilter;
    map.minFilter=THREE.LinearMipmapLinearFilter;
    map.generateMipmaps=true;
    map.needsUpdate=true;
    return map;
  }
  return {emissiveMap:texture(hot,'Incandescent fault lines'),emissive:0xffffff,
    emissiveIntensity:1.68,map:texture(soot,'Soot at the edges of the fissures')};
}

function placeCap(group) {
  const hinge=V(0,1.12,-.62);
  group.rotation.set(-.348,-.036,.126,'ZXY');
  group.position.copy(hinge).sub(hinge.clone().applyEuler(group.rotation)).add(V(-.015,.036,0));
}

function makeShell(root,random) {
  const mats=magma();
  const lapis=finish('Iridescent lapis dragon scutes',0xffffff,.338,.24,mats);
  const shadow=finish('Blue black shell beneath the scutes',0xffffff,.55,.09,mats);
  const broken=finish('Fire opal in the shattered rim',0xffffff,.43,.08,{emissive:0xef3d06,emissiveIntensity:.33});
  const light=finish('Molten gold in the inner shell',0xffffff,.4,.12,{emissive:0xff600b,emissiveIntensity:1.1});
  const inside=finish('Smoldering inner membrane',0xffffff,.67,.02,{emissive:0x5d0f10,emissiveIntensity:.25});
  const halves=[root,new THREE.Group()];
  halves[1].name='Lifted shell crown';
  root.add(halves[1]);
  placeCap(halves[1]);
  const sides=halves.map((g,k)=>{
    const scutes=new Surface(g,'Carved lapis scales',lapis);
    const body=new Surface(g,'Shell underlayer',shadow);
    const edge=new Surface(g,'Broken rim',broken);
    const lava=new Surface(g,'Hot crystalline lining',light);
    const wall=new Surface(g,'Interior of the broken shell',inside);
    const samples=[];
    for(let i=0;i<fault.length-1;i++) {
      const a=fault[i][0],b=fault[i+1][0],n=ceil((b-a)/.055);
      for(let j=0;j<n;j++) samples.push(mix(a,b,j/n));
    }
    samples.push(PI);
    const n=samples.length-1;
    body.grid(n,12,(u,v,i)=>{
      const t=samples[i], s=cut(t), p=k?mix(s,PI/2,v):mix(-PI/2,s,v);
      return [eggPoint(t,p,-.003),color(0x12243d),t/TAU+.5,p/PI+.5];
    });
    const direction=k?-1:1;
    const bands=[
      [-.036,-.004,0x832932],[-.012,.033,0xbf4924],
      [0,.045,0xff9c39],[.006,.024,0xffce66],[.003,-.005,0xdc5328],
      [.007,-.019,0xffc04e],[.002,-.043,0xffec87],[-.011,-.061,0xff9a2a],
      [-.075,-.079,0x9c2117]
    ];
    function border(start,end,surface) {
      surface.grid(n,end-start,(u,v,i,j)=>{
        const t=samples[i], [shift,h,tint]=bands[start+j];
        const p=cut(t)+direction*shift;
        const point=eggPoint(t,p,h+.005*sin(34*t)+.003*cos(78*t));
        return [point,color(tint).multiplyScalar(.89+.115*cos(t*17))];
      },k===1);
    }
    border(0,5,edge);
    border(5,7,lava);
    border(7,8,edge);
    wall.grid(n,9,(u,v,i)=>{
      const t=samples[i];
      const p=mix(cut(t)-direction*.075,-direction*PI*.5,v);
      const h=-.079+.005*sin(34*t)+.003*cos(78*t);
      const c=color(0x261937).lerp(color(0x9f2b18),pow(1-v,9));
      return [eggPoint(t,p,h),c.multiplyScalar(.95+.12*cos(24*t))];
    },k===1);
    body.build(); edge.build(); lava.build();wall.build();
    return scutes;
  });

  const dP=.237;
  const rows=[6,9,12,14,16,16,16,16,16,14,12,9,6];
  rows.forEach((count,row)=>{
    const centerP=(row-6)*dP+.011;
    const width=TAU/count;
    for(let col=0;col<count;col++){
      const t0=(col+.5*(row%2))*width-PI+.042*row;
      const p0=centerP+(random()-.5)*.013;
      const size=.526*width, thickness=(.047+random()*.013)*(.63+.37*cos(p0));
      const palette=random();
      const base=color(0x153762).lerp(color(0x134e67),palette);
      const face=color(0x28679c).lerp(color(0x219399),palette);
      const tip=color(0x57aece).lerp(color(0x73cdba),palette);
      const fade=(.82+.19*random())*(.74+.26*cos(p0));
      const steps=[-1,-.962,-.855,-.63,-.34,-.09,0,.09,.34,.63,.855,.962,1];
      if(p0>-.33 && p0<.61) for(const [t] of fault) {
        const rel=wrap(t-t0)/size;
        if(abs(rel)<1 && steps.every(u=>abs(rel-u)>.002)) steps.push(rel);
      }
      steps.sort((a,b)=>a-b);
      const columns=steps.map(u=>{
        const t=t0+size*u, a=abs(u);
        const lip=-.882+.447*a+.321*a*a*a;
        const top=.88-.72*a+.18*(1-a);
        const lo=p0+dP*lip, hi=p0+dP*top;
        const w=1-.84*a*a;
        return [0,.034,.079,.139,.292,.536,.78,1].map((v,j)=>{
          const p=mix(lo,hi,v);
          const ridge=pow(max(0,1-abs(u)*3.5),2);
          const profile=[-.004,.58,.97,1,.89,.61,.28,-.003][j];
          const height=(j===0||j===7)?profile:thickness*profile*(w+.187*ridge)*
            (.53+.47*clamp((1-a)*15));
          let pigment=base.clone().lerp(face,[.05,.39,.91,1,.83,.55,.22,0][j]);
          pigment.lerp(tip,[0,.23,.69,.21,.09,.018,0,0][j]*(.4+.6*w));
          pigment.multiplyScalar(fade*(.68+.32*w+.135*u+.16*ridge));
          if(j===0 || j===7) pigment.multiplyScalar(.42);
          const distance=abs(p-cut(t));
          const warm=pow(clamp(1-distance/.15),2);
          pigment.lerp(color(0xee5321),.51*warm);
          if(p<-.64) pigment.lerp(color(0xb33a25),clamp((-p-.64)*1.8)*.75);
          return {t,p,h:height,c:pigment,d:p-cut(t)};
        });
      });
      // Clip a scale face in parameter space against each straight part
      // of the broken edge. Shared vertices keep the broad face smooth.
      const vertex=(a,k)=>{
        if(a.index!==undefined) return a.index;
        const t=a.t, p=max(-1.569,min(1.569,a.p));
        return a.index=sides[k].vert(eggPoint(t,p,a.h),a.c,.5+t/TAU,.5+p/PI);
      };
      function emit(poly,k) {
        const layer=sides[k], i0=vertex(poly[0],k);
        for(let i=2;i<poly.length;i++)
          layer.indices.push(i0,vertex(poly[i-1],k),vertex(poly[i],k));
      }
      function splice(poly,k) {
        const result=[];
        let a=poly[poly.length-1];
        for(const b of poly){
          if((a.d<0)!==(b.d<0)){
            const f=a.d/(a.d-b.d);
            result.push({t:mix(a.t,b.t,f),p:mix(a.p,b.p,f),h:mix(a.h,b.h,f),c:a.c.clone().lerp(b.c,f)});
          }
          if((b.d>=0)===!!k) result.push(b);
          a=b;
        }
        if(result.length>=3) emit(result,k);
      }
      for(let i=1;i<columns.length;i++) for(let j=1;j<columns[i].length;j++) {
        const a=columns[i-1], b=columns[i];
        const quad=[a[j-1],b[j-1],b[j],a[j]];
        if(quad.every(q=>q.d>=0)) emit(quad,1);
        else if(quad.every(q=>q.d<0)) emit(quad,0);
        else {splice(quad,0); splice(quad,1);}
      }
    }
  });
  sides.forEach(s=>s.build());

  // Lining pulled taut between the rear portions still attached to the lid.
  const membrane=new Surface(root,'Folded inner membrane',inside);
  membrane.grid(76,9,(u,v)=>{
    const t=.957+u*(TAU-1.914);
    const p=cut(t), r=-.11-.028*pow(sin(u*PI*21),2);
    const a=eggPoint(t,p-.16,r),b=eggPoint(t,p+.16,r);
    b.applyEuler(halves[1].rotation).add(halves[1].position);
    const point=a.lerp(b,v);
    const edge=pow(abs(v*2-1),2);
    const c=color(0x321b32).lerp(color(0xba351d),edge);
    c.multiplyScalar((.83+.18*cos(42*u*PI))*(1+.28*cos(t)));
    return [point,c];
  },true);
  membrane.build();
}

function hatchling(root) {
  const head=new THREE.Group();
  head.name='Newborn fire wyrm';
  root.add(head);
  head.position.set(.082,1.286,.531);
  head.rotation.set(-.181,-.09,-.081,'YXZ');
  head.scale.set(1.104,1.083,1.054);
  const hide=finish('Jade wyrm hide',0xffffff,.414,.06);
  const armor=finish('Sea green brow crests',0xffffff,.345,.145);
  const ivory=finish('Honey ivory horns and claws',0xffffff,.324,.14);
  const line=finish('Midnight mouth, eyes and nostrils',0xffffff,.244,.04);
  const skin=new Surface(head,'Cheeks, nose and lower jaw',hide);
  const ridges=new Surface(head,'Swept brows and facial scales',armor);
  const horns=new Surface(head,'Budding horns',ivory);
  const dark=new Surface(head,'Eye rims, pupils, nostrils and smile',line);
  const iris=new Surface(head,'Glowing amber eyes',
    finish('Sunstone irises',0xffffff,.23,.14,{emissive:0xff6900,emissiveIntensity:.51}));
  const glints=new Surface(head,'Reflections in the eyes',
    finish('Pinpoint eye glints',0xffffff,.2,0,{emissive:0xfff7db,emissiveIntensity:.76}));

  oval(skin,[0,.003,-.032],[.245,.209,.232],0x12384b,0x38b59c,
    {cols:32,rows:19,power:.936,shape:p=>{p.x*=1-.094*p.y;}});
  oval(skin,[0,-.097,.035],[.212,.124,.176],0x14334a,0x4ac29e,{power:.88});
  oval(skin,[0,-.143,.176],[.16,.065,.141],0x995235,0xffda83,{power:.81});
  oval(dark,[0,-.113,.182],[.167,.044,.142],0x150f22,0x341b32,{power:.834});
  oval(skin,[0,-.066,.185],[.17,.089,.151],0x277879,0x71dbc0,
    {power:.818,cols:28,rows:14,shape:p=>{p.x*=1+.088*p.z;}});
  const bone=[0x8d4323,0xdf8732,0xffcd67,0xfff0b3];
  for(const s of [-1,1]) {
    const mirror=points=>points.map(([x,y,z])=>[x*s,y,z]);
    sweep(horns,mirror([[.118,-.107,.278],[.118,-.131,.282],[.116,-.151,.278],
      [.111,-.162,.274]]),[.011,.012,.008,.001],[0xec9748,0xffefaf,0xffffd3],8,8);
    // Layered little fins follow the swept-back temples.
    for(let j=0;j<3;j++){
      const dy=.072*j;
      sweep(ridges,mirror([[.169,.023-dy,-.013],[.236,.013-dy,.027],
        [.278,.04-dy,.015],[.322-.019*j,.113-1.31*dy,-.062]]),
        [.035,.063,.042,.002],[0x123b51,0x147774,0x55be8f,0xe6c86a],11,9,.72);
    }
    const eyeRotation=[-.182,s*.59,s*.112];
    const eyeOffset=(x,y,z)=>{
      const point=V(x*s,y,z).applyEuler(new THREE.Euler(...eyeRotation));
      return [s*.139+point.x,.028+point.y,.15+point.z];
    };
    oval(dark,eyeOffset(0,0,0),[.086,.081,.035],0x06152a,0x123444,
      {rot:eyeRotation,cols:24,rows:13});
    oval(iris,eyeOffset(0,-.002,.009),[.073,.068,.034],0xffd332,0xa63908,
      {rot:eyeRotation,cols:26,rows:15});
    oval(dark,eyeOffset(-.008,.001,.037),[.0175,.056,.011],0x0d121e,0x161022,
      {rot:eyeRotation,cols:16,rows:9,shape:p=>{p.x*=1-.66*abs(p.y);}});
    oval(glints,eyeOffset(-.016*s,.026,.048),[.012,.013,.006],
      0xfffbd3,0xfffbe8,{rot:eyeRotation,cols:12,rows:7});
    oval(glints,eyeOffset(.021*s,-.026,.04),[.0045,.0045,.003],
      0xffdb9c,0xfffde7,{rot:eyeRotation,cols:9,rows:6});
    sweep(ridges,mirror([[.041,.072,.167],[.087,.089,.189],
      [.149,.114,.159],[.201,.119,.104],[.253,.131,.021]]),
      [.01,.031,.036,.028,.002],[0x178381,0x52c6a0,0x7ad2a0,0x226f76],18,11,.78);
    sweep(ridges,mirror([[.094,-.039,.194],[.167,-.046,.146],
      [.199,-.02,.116],[.217,.012,.091]]),
      [.003,.013,.015,.002],[0x358576,0x62cc9a,0x267f79],10,8);
    sweep(horns,mirror([[.154,.09,.025],[.211,.122,.038],
      [.254,.156,.004],[.289,.189,-.047],[.31,.214,-.126]]),
      [.047,.049,.037,.018,.001],bone,16,11);
    const noseRotation=[-.58,s*.335,-s*.414];
    oval(ridges,[.087*s,-.025,.296],[.041,.022,.029],0x215863,0x8bdab2,
      {rot:noseRotation,cols:16,rows:9});
    oval(dark,[.089*s,-.015,.314],[.025,.014,.017],0x102336,0x1d4344,
      {rot:noseRotation,cols:14,rows:9});
    for(let i=0;i<3;i++) {
      const scale=.016-i*.0025;
      oval(ridges,[s*(.198+.018*i),-.093+.016*i,.097-.032*i],
        [scale*1.26,scale*.68,scale*.51],0x297879,0xb5d988,
        {rot:[-.19,s*.857,s*.24],cols:10,rows:7});
    }
  }
  for(let j=0;j<3;j++){
    const y=.076+.046*j;
    const z=-.026+.233*sqrt(1-(y/.21)**2);
    oval(ridges,[0,y,z],[.039+.004*j,.052,.016],0x226d77,0x76d699,
      {rot:[-.27-.24*j,0,0],cols:13,rows:9,shape:p=>{p.x*=.75+.49*p.y;}});
  }
  for(const surf of [skin,ridges,horns,dark,iris,glints]){
    if(surf!==iris && surf!==glints) for(let i=0;i<surf.xyz.length;i+=3) {
      const y=surf.xyz[i+1],z=surf.xyz[i+2];
      const shade=.48+.52*clamp(1.04+z*3.9-y*5.6);
      const fire=clamp(.52-z*3.8)*clamp(2.4*y+.44);
      surf.rgb[i]=surf.rgb[i]*shade+.23*fire;
      surf.rgb[i+1]=surf.rgb[i+1]*shade+.042*fire;
      surf.rgb[i+2]*=shade;
    }
    surf.build();
  }

  const paws=new Surface(root,'Little hands gripping the rim',hide);
  const claws=new Surface(root,'Six hooked ivory talons',ivory);
  const knuckles=new Surface(root,'Knuckle scales',armor);
  oval(paws,[.024,1.132,.247],[.309,.27,.282],0x153348,0x256568,
    {cols:25,rows:13,power:.96});
  for(const [angle,y] of [[-.513,1.126],[.664,1.123]]) {
    const at=(x,dy,z)=>[z*sin(angle)+x*cos(angle),y+dy,z*cos(angle)-x*sin(angle)];
    sweep(paws,[at(0,.001,.38),at(.012,.052,.492),at(-.008,.038,.591),
      at(.001,-.01,.645)],[.087,.084,.086,.069],[0x123849,0x226467,0x409980,0x2e8576],15,12);
    for(let i=-1;i<=1;i++) {
      const x=i*.07, d=abs(i)*.022;
      const adjust=(angle<0?-.016:.006)*i;
      sweep(paws,[at(x*.69,.024,.562),at(x,.034-d*.5,.629),at(x,-.009-d*.4,.671),
        at(x*1.037,-.049+d+adjust,.689)],
        [.033,.042,.04,.031],[0x25746e,0x53bc93,0x3c9e7e,0x1b5559],11,10);
      oval(knuckles,at(x,.057-d*.45,.637),[.031,.018,.033],
        0x2c7970,0x86d5a4,{rot:[.38,angle,0],cols:10,rows:7});
      sweep(claws,[at(x,-.032+d+adjust,.673),at(x*1.034,-.057+d+adjust,.698),
        at(x*1.048,-.094+d+adjust,.709),at(x*1.043,-.131+d+adjust,.712),
        at(x*.994,-.157+d+adjust,.701)],
        [.024,.031,.023,.012,.001],bone,12,9);
    }
  }
  paws.build();claws.build();knuckles.build();
  const coals=new Surface(root,'Molten yolk underneath the hatchling',
    finish('Fire within the egg',0xffffff,.6,0,{emissive:0xc83608,emissiveIntensity:.3}));
  oval(coals,[.008,.943,-.023],[.552,.119,.551],0x77171c,0xb5431e,
    {cols:33,rows:10,power:.923});
  coals.build();
}

// Four cooled fractures for outward-facing facets of the basalt. Leave
// enough of the blocks intact to read the difference in scale and material.
function embers(){
  const w=384,h=192;
  const data=new Uint8Array(w*h*4);
  const paths=[
    [.32,.55,.403,.631,.422,.62,.518,.65],
    [.422,.412,.594,.362,.445,.614,.574,.732],
    [.627,.574,.273,.408,.281,.535,.493,.298],
    [.678,.451,.622,.532,.673,.437,.53,.345]
  ];
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const k=floor(i/96), f=(j+.5)/h, u=(i%96+.5)/96;
    const path=paths[k], y=f*7;
    const a=mix(path[floor(y)],path[ceil(y)],y%1);
    const width=.049*pow(1-f,.53)*(.84+.105*cos(7*y+k)+.051*cos(17*y));
    const d=abs(u-a)/width;
    const glow=clamp((min(u,1-u)-.035)*10)/(1+d*d);
    const idx=4*(j*w+i);
    data[idx]=255*clamp(1.63*pow(glow,.751))*(1-.65*f*f);
    data[idx+1]=255*.43*glow*glow*(1-.76*f);
    data[idx+2]=255*.055*pow(glow,3);
    data[idx+3]=255;
  }
  const map=new THREE.DataTexture(data,w,h);
  map.name='Embers in the basalt';
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

function volcanicNest(root,random) {
  const rock=new Surface(root,'Shattered basalt cradle',finish('Faceted violet basalt',0xffffff,.672,.057,
    {emissive:0xffffff,emissiveMap:embers(),emissiveIntensity:1.28}));
  const spill=new Surface(root,'Magma flowing between the boulders',
    finish('Fresh lava',0xffffff,.43,.1,{emissive:0xff3d03,emissiveIntensity:1.24}));
  const coal=new Surface(root,'Cooling volcanic glass',
    finish('Hot edges of the basalt',0xffffff,.55,.06,{emissive:0xbf2304,emissiveIntensity:.485}));
  const baseN=57;
  const baseHeight=u=>.206+.021*sin(6*u)+.007*sin(15*u);
  const baseRadius=u=>.829+.046*cos(5*u)+.025*sin(12*u)+.019*sin(18*u);
  const baseRings=[
    [0,.003,0x191626],[.85,.003,0x282437],[.952,.024,0x493348],
    [1,.078,0x332338],[1,.105,0x832d2a],[1,.135,0xfd8524],
    [.93,.174,0xffcf37],[.74,.217,0xff9d2f],[.46,.222,0xff7c21],[0,.196,0x79191f]
  ];
  function baseBand(surf,first,n) {
    surf.grid(baseN,n,(u,v,i,j)=>{
      const [size,y,hex]=baseRings[first+j];
      const t=u*TAU, r=baseRadius(t)*size*1.043;
      const h=y+min(1,y*8)*(baseHeight(t)-.206)*size;
      return [V(r*sin(t),max(0,h),r*cos(t)),color(hex).multiplyScalar(.8+.23*sin(t*19))];
    });
  }
  baseBand(rock,0,3);
  baseBand(coal,3,1);
  baseBand(spill,4,5);
  function slab(t,r,tx,rz,height,y0,lean,topBias=0,vein=-1) {
    const n=5+floor(random()*3);
    const rotation=random()*TAU;
    const tint=random();
    const dark=color(0x211e32).lerp(color(0x303348),tint);
    const stone=color(0x3a3448).lerp(color(0x414960),tint);
    const edge=color(0x69566a).lerp(color(0x747085),tint);
    const shear=(random()-.5)*.38;
    const tiltX=(random()-.5)*.48, tiltZ=topBias+(random()-.5)*.44;
    const xform=(x,y,z)=>V((r+z)*sin(t)+x*cos(t),max(0,y+y0),(r+z)*cos(t)-x*sin(t));
    const points=[], tips=[];
    const capX=(random()-.5)*.5;
    for(let i=0;i<n;i++){
      const a=rotation+TAU*(i+.33*random())/n;
      const x=sin(a)*(.87+.23*random()), z=cos(a)*(.84+.28*random());
      const h=height*(1+x*tiltX+z*tiltZ+random()*.11);
      const f=.74+random()*.16;
      const hot=clamp((-.71*z+.48)*min(1,height/.2));
      const shiftX=tx*shear;
      const p=(X,Y,Z)=>xform(X*tx+shiftX*Y,Y*h,Z*rz+lean*Y);
      points.push([
        p(x*.75,0,z*.75),p(x*.936,.129,z*.945),
        p(x,.544,z),p(x*f,.92,z*f),p(x*f*.866,1,z*f*.864)
      ]);
      tips.push(hot);
    }
    const peak=xform(tx*(shear+capX),height*1.1,lean);
    const bottom=xform(0,0,0);
    let fracture=0,best=-Infinity;
    for(let i=0;i<n;i++){
      const direction=points[i][2].clone().add(points[(i+1)%n][2]);
      const z=direction.x*sin(t)+direction.z*cos(t);
      if(z>best){best=z;fracture=i;}
    }
    for(let i=0;i<n;i++) {
      const j=(i+1)%n, a=points[i],b=points[j];
      const shade=.725+.368*random();
      const magma=.5*(tips[i]+tips[j]);
      const base=magma*.71+.29;
      const colors=[
        dark.clone().lerp(color(0x62242a),.29*base),
        dark.clone().lerp(color(0xd03917),.53*base),
        dark.clone().lerp(color(0xb64528),pow(magma,3)*.62),
        stone.clone().lerp(color(0xe37737),pow(magma,3)*.48),
        edge.clone().lerp(color(0xff9741),pow(magma,3)*.72)
      ].map(c=>c.multiplyScalar(shade));
      for(let k=0;k<4;k++) {
        const bottomShade=colors[k].clone(),topShade=colors[k+1].clone();
        if(k===3) bottomShade.lerp(colors[4],.31);
        const active=i===fracture && vein>=0;
        const u0=active ? .25*vein : 0,u1=active ? u0+.25 : 0;
        const v0=active?[0,.121,.493,.9][k]:0;
        const v1=active?[.121,.493,.9,1][k]:0;
        rock.quad(rock.vert(a[k],bottomShade,u0,v0),rock.vert(b[k],bottomShade,u1,v0),
          rock.vert(b[k+1],topShade,u1,v1),rock.vert(a[k+1],topShade,u0,v1));
      }
      const topstone=stone.clone().multiplyScalar(1.2*shade);
      const facet=topstone.clone().lerp(colors[4],.5);
      rock.indices.push(rock.vert(a[4],facet),rock.vert(b[4],facet),
        rock.vert(peak,topstone),rock.vert(b[0],dark),
        rock.vert(a[0],dark),rock.vert(bottom,dark));
    }
  }
  // The highest blades sit behind the shell, with an irregular silhouette.
  const heights=[.214,.259,.365,.497,.396,.54,.51,.419,.469,.534,.603,.423,.374,.295];
  heights.forEach((height,i)=>{
    const t=i*TAU/heights.length+.038+(random()-.5)*.112;
    slab(t,.649+.055*random(),.2+.039*random(),.198+.052*random(),height,
      .019,.076+height*.135,-.12,[0,-1,1,3,-1,2,-1,1,0,-1,3,1,2,-1][i]);
  });
  for(let i=0;i<21;i++){
    const t=(i+.55)*TAU/21;
    if(i%2===0 && cos(t)<-.1) continue;
    slab(t,.819+random()*.055,.086+.071*random(),.101+.061*random(),
      (.11+.093*random())*(i%3===0 ? .60 : 1),0,.03,-.15,i%3===1?i%4:-1);
  }
  for(const [t,h,s] of [[-1.185,.615,.139],[1.559,.68,.128],[1.887,.58,.14],
    [-2.11,.685,.161],[-2.56,.591,.137],[2.454,.634,.144],[.887,.379,.096]]){
    slab(t,.606,s,.112,h,.05,.199,.164);
  }
  for(let i=0;i<12;i++){
    const t=(i+.75)*TAU/12;
    slab(t,.518+.048*random(),.088+.083*random(),.052+.029*random(),
      .088+.068*random(),.164,.019,-.11);
  }
  rock.build();coal.build();spill.build();
}

export function createProp(){
  const root=new THREE.Group();
  root.name='First Light — hatching dragon egg';
  let seed=603173;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  makeShell(root,random);
  hatchling(root);
  volcanicNest(root,random);
  return root;
}
