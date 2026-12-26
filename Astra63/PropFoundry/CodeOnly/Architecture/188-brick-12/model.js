import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.42,.20,1];

// Individual pedestrian portal. Fits a 350 mm masonry wall, centered on X.
// Clear door 1.08 by 2.21 m, arched opening set out from a 2.44 m spring.
export function createProp() {
  const root = new THREE.Group();
  const buckets = new Map();
  const pi = Math.PI, zAxis = [pi/2,0,0];
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const mat = (name,color,roughness=.72,metalness=0,map=null) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  function part(g,m,x=0,y=0,z=0,rot,offset=0) {
    if (rot?.isQuaternion) g.applyQuaternion(rot);
    else if(rot) g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    if (offset) {
      const uv = g.attributes.uv;
      for (let i=0; i<uv.count; i++) uv.setX(i,uv.getX(i)+offset);
    }
    g.translate(x,y,z);
    if (!buckets.has(m)) buckets.set(m,[]);
    buckets.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for (const [m, geometries] of buckets) {
      const mesh = new THREE.Mesh(mergeGeometries(geometries),m);
      mesh.name = m.name;
      root.add(mesh);
    }
    return root;
  }
  function box(m,x,y,z,w,h,d,r=0,rot,offset=0) {
    const g=r>0 ? bevel(w,h,d,r) : new THREE.BoxGeometry(w,h,d);
    part(g,m,x,y,z,rot,offset);
  }
  // Cut a plane across each edge. Keep broad faces flat and soften the bevel normals.
  function bevel(w,h,d,r) {
    const P=[], N=[], UV=[], half=[w/2,h/2,d/2];
    r=Math.min(r,.9*Math.min(...half));
    function corner(s,i) {
      const p=s.map((q,k)=>q*(half[k]-(k===i?0:r)));
      const n=s.map((q,k)=>q*(k===i?1:.19));
      return [V(...p),V(...n).normalize()];
    }
    function facet(a,b,c,d) {
      const [p,n]=a;
      if (b[0].clone().sub(p).cross(c[0].clone().sub(p)).dot(n)<0) {
        if (d) [b,d]=[d,b]; else [b,c]=[c,b];
      }
      for (const [v,t] of d?[a,b,c,c,d,a]:[a,b,c]) {
        P.push(v.x,v.y,v.z); N.push(t.x,t.y,t.z);
        UV.push((Math.abs(t.x)>.9?v.z/dims[2]:v.x/w)+.5,
                (Math.abs(t.y)>.9?v.z/dims[2]:v.y/h)+.5);
      }
    }
    const dims=[w,h,d];
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      for(const a of [-1,1]) {
        const C=(b,c,u=i)=>{const s=[];s[i]=a;s[j]=b;s[k]=c;return corner(s,u)};
        facet(C(1,1),C(-1,1),C(-1,-1),C(1,-1));
        for(const b of [-1,1]) facet(C(b,1),C(b,-1),C(b,-1,j),C(b,1,j));
      }
    }
    for(const a of [-1,1]) for(const b of [-1,1]) for(const c of [-1,1]) {
      const s=[a,b,c];facet(corner(s,0),corner(s,1),corner(s,2));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));
    return g;
  }
  function disc(m,x,y,z,r,d,n=12,rot=zAxis) {
    part(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,rot);
  }
  function tube(m,r,points,steps=12,sides=8) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    part(new THREE.TubeGeometry(curve,steps,r,sides,false),m);
  }
  function plate(m,points,z,d,r=0) {
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:r>0,
      bevelSegments:1,bevelSize:r,bevelThickness:r,curveSegments:1});
    part(g,m,0,0,z-d*.5+r);
  }
  // One shared tone map per surface type.
  function surface(style,seed) {
    if (typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    const W=canvas.width=256,H=canvas.height=512,c=canvas.getContext('2d');
    const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (style==='glass') {
      const l=c.createLinearGradient(0,0,30,H);
      l.addColorStop(0,'#8395a6');l.addColorStop(.56,'#d6eff0');l.addColorStop(1,'#91b3b5');
      c.fillStyle=l; c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,255,248,.23)';
      for(const x of [0,28,148]) {
        c.beginPath();c.moveTo(x,0);c.lineTo(x+16,0);c.lineTo(x-48,H);c.lineTo(x-64,H);c.fill();
      }
    } else {
      c.fillStyle='#efebe6';c.fillRect(0,0,W,H);
    }
    if(style==='stone') {
      c.fillStyle='#f3f2ee'; c.fillRect(0,0,W,H);
      for(let i=0;i<520;i++) {
        c.fillStyle=i%3?'rgba(95,60,36,.10)':'rgba(255,242,224,.32)';
        c.beginPath();
        c.ellipse(rng()*W,rng()*H,1+rng()*13,2+rng()*31,rng(),0,Math.PI*2);
        c.fill();
      }
    }
    for(let i=0;i<4800;i++) {
      c.fillStyle=(i%3)?'rgba(86,55,35,.095)':'rgba(255,250,218,.2)';
      c.fillRect(rng()*W,rng()*H,rng()*2,rng()*3);
    }
    const t=new THREE.CanvasTexture(canvas);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
    return t;
  }
  function arc(cx,cy,r,a,b,n) {
    return Array.from({length:n+1},(_,i)=>{
      const t=a+(b-a)*i/n;
      return [cx+r*Math.cos(t),cy+r*Math.sin(t)];
    });
  }
  function band(m,cy,ri,ro,a,b,z,d,n=24,r=0) {
    plate(m,[...arc(0,cy,ro,a,b,n),...arc(0,cy,ri,b,a,n)],z,d,r);
  }

  const frit=surface('glass',21), wall=surface('stone',543), paint=surface('paint',281);
  const brick=['#b15639','#a7543c','#99452e','#ba6646','#a14930','#b95c42']
    .map((h,i)=>mat('Kiln fired brick '+(i+1),h,.86,0,wall));
  const joints=mat('Lime mortar','#a99785',.88);
  const stone=mat('Sandstone dressings','#e0c7a0',.86,0,wall);
  const buff=mat('Weathered sandstone','#bda27f',.87,0,wall);
  const slate=mat('Bluestone threshold','#6a7373',.83,0,wall);
  const shadow=mat('Dark panel reveals','#132f32',.68);
  const main=mat('Bottle green oil paint','#255052',.51,.11,paint);
  const bead=mat('Raised pine moulding','#407069',.53,.1,paint);
  const panel=mat('Recessed door panels','#34635c',.61,.06,paint);
  const cream=mat('Ivory putty','#ebd9b7',.63,.03,paint);
  const glass=mat('Storm blue rolled glass','#93b6c0',.27,.26,frit);
  const clear=mat('Pale rolled glass','#bcddda',.24,.24,frit);
  const brass=mat('Burnished brass','#dea756',.32,.64);
  const bronze=mat('Aged brass plates','#99612e',.45,.55,paint);
  const iron=mat('Black wrought iron','#303e40',.47,.62);
  const spring=2.44;
  // Paired bonded brick piers with stepped, rubbed stone bases and imposts.
  for(const s of [-1,1]) {
    const x=.801*s;
    box(slate,x,.062,0,.418,.124,.454,.012);
    box(buff,x,.216,0,.386,.186,.41,.011);
    box(stone,x,.331,0,.4,.046,.422,.006);
    box(joints,x,1.319,0,.337,1.936,.323);
    for(let j=0;j<22;j++) {
      const row=j%2?[.159,.199]:[.259,.099];
      let start=.622;
      for(let b=0;b<2;b++) {
        const w=row[b];
        box(brick[(j*5+b*3+s+2+Math.floor(j/3))%6],
          (start+w*.5)*s,.397+j*.088,0,w-.009,.08,.35,.005,null,j*.21);
        start+=w;
      }
    }
    box(buff,x,2.30,0,.359,.047,.371,.006);
    box(stone,x,2.358,0,.386,.074,.397,.01);
    box(buff,x,2.418,0,.427,.044,.431,.007);
    box(main,.584*s,1.22,0,.088,2.44,.227,.009);
    for(const side of [-1,1]) {
      box(bead,.611*s,1.247,.113*side,.042,2.356,.041,.005);
      box(cream,.575*s,1.256,.109*side,.018,2.354,.02,.004);
    }
  }
  box(slate,0,.037,0,1.209,.074,.39,.009);
  box(buff,0,.075,.14,1.17,.025,.101,.005);
  box(bronze,0,.083,.033,1.076,.017,.094,.003);
  band(joints,spring,.626,.967,0,pi,0,.325,50);
  const count=29, da=pi/count;
  for(let i=0;i<count;i++) {
    const key=i===14;
    const trim=i===4||i===24;
    band(key||trim?stone:brick[(i*7+Math.floor(i/4))%6],spring,
      key?.591:.627,key?1.045:trim?.995:.981,i*da+.011,(i+1)*da-.011,0,
      key?.434:trim?.387:.35,2,.004);
  }
  band(buff,spring,.982,1.022,0,pi,0,.332,40,.003);
  // Glazed fanlight, with a second curved glazing bar and seven radial spokes.
  plate(clear,arc(0,spring,.56,0,pi,32),0,.038);
  band(main,spring,.536,.626,0,pi,0,.229,36,.003);
  box(main,0,2.37,0,1.112,.14,.223,.009);
  for(const s of [-1,1]) {
    const Z=.114*s;
    box(bead,0,2.404,Z,1.173,.055,.041,.006);
    box(cream,0,2.436,Z,1.163,.018,.021,.003);
    band(bead,spring,.588,.63,0,pi,Z,.041,32);
    band(cream,spring,.553,.571,0,pi,Z,.021,32);
    band(cream,spring,.231,.259,0,pi,s*.04,.044,24);
    for(let j=1;j<8;j++) {
      const a=j*pi/8;
      const ri=(j%2===0?.072:.251), ro=.542;
      const center=(ri+ro)/2;
      box(cream,center*Math.cos(a),spring+center*Math.sin(a),s*.039,
        ro-ri,.022,.039,.003,[0,0,a]);
    }
    plate(bead,arc(0,spring,.091,0,pi,12),.043*s,.049);
    plate(brass,arc(0,spring,.057,0,pi,12),.07*s,.012);
  }
  // Traditional stile and rail construction, with real rebates front and back.
  for(const s of [-1,1]) {
    box(main,s*.478,1.195,0,.116,2.208,.116,.008);
    box(shadow,s*.539,1.195,0,.009,2.208,.09);
  }
  box(main,0,.194,0,.857,.209,.116,.006);
  box(main,0,1.071,0,.857,.195,.116,.007);
  box(main,0,2.23,0,.857,.14,.116,.008);
  box(main,0,.634,0,.088,.688,.112,.006);
  box(main,0,1.665,0,.056,1.001,.103,.004);
  for(const dir of [-1,1]) {
    const x=.232*dir;
    box(shadow,x,.636,0,.38,.684,.056);
    for(const s of [-1,1]) {
      const z=.045*s;
      box(panel,x,.636,.028*s,.274,.558,.039,.015);
      for(const t of [-1,1]) {
        box(bead,x+.171*t,.636,z,.037,.676,.047,.007);
        box(bead,x,.636+.32*t,z,.331,.039,.047,.007);
      }
    }
    for(let j=0;j<3;j++) {
      box((j+dir)%2?glass:clear,.224*dir,1.335+j*.331,0,.408,.33,.033,.004,null,dir*.2+j*.38);
    }
    for(const y of [1.5,1.831]) box(main,.224*dir,y,0,.403,.043,.092,.004);
    for(const s of [-1,1]) {
      for(const t of [-1,1]) box(bead,.224*dir+.188*t,1.662,s*.034,.022,.991,.032,.004);
      for(const y of [1.18,2.148]) box(bead,.224*dir,y,s*.034,.391,.025,.032,.004);
    }
  }
  for(const side of [-1,1]) {
    // Splayed escutcheon and a curved lever on a square spindle.
    const x=.469;
    const plateShape=[[-.038,-.116],[0,-.144],[.038,-.116],[.038,.103],[0,.13],[-.038,.103]];
    plate(bronze,plateShape.map(([u,v])=>[x+u,1.11+v]),.064*side,.018,.003);
    disc(brass,x,1.148,.081*side,.033,.026,16);
    tube(brass,.016,[[x,1.148,.093*side],[x,1.148,.143*side],[x-.021,1.148,.155*side],
       [x-.107,1.14,.155*side],[x-.142,1.146,.149*side]],14,10);
    disc(iron,x,1.043,.074*side,.012,.005,10);
    box(iron,x,1.03,.074*side,.011,.024,.005);
    for(const y of [1.003,1.208]) disc(brass,x,y,.076*side,.007,.008,8);
    // Toughened kick plate and a spring-loaded letter flap.
    box(bronze,0,.19,.062*side,1.009,.137,.015,.006);
    box(brass,0,.254,.071*side,.996,.011,.007,.002);
    for(let i=-3;i<=3;i++) disc(brass,i*.157,.148,.072*side,.008,.007,8);
    box(bronze,0,1.076,.069*side,.336,.111,.029,.01);
    box(iron,0,1.075,.081*side,.284,.063,.008,.003);
    box(brass,0,1.079,.091*side,.277,.052,.012,.004,[-.17*side,0,0]);
    disc(brass,0,1.108,.095*side,.01,.296,10,[0,0,pi/2]);
    for(const x of [-.148,.148]) disc(brass,x,1.072,.084*side,.006,.006,8);
  }
  for(const y of [.36,1.24,2.073]) {
    box(iron,-.516,y,-.063,.108,.088,.02,.004);
    disc(bronze,-.539,y,-.086,.018,.163,10,[0,0,0]);
    for(const t of [-1,1]) disc(brass,-.539,y+t*.08,-.086,.022,.015,10,[0,0,0]);
  }
  return finish();
}
