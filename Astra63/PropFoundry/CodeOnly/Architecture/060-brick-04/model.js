import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.40,.235,1];

// Wall-mounted pair for a 3.2 m clear factory opening. 4 m track on X,
// 2.90 m leaves, 3.30 m overall. Origin is the center of the ground guides.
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
      for (let i=0; i<uv.count; i++) uv.setXY(i,uv.getX(i)+offset,uv.getY(i)+.57*offset);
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
  // One shared tone map per surface type. Offset each board across the grain.
  function surface(style,seed) {
    if (typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    const W=canvas.width=256,H=canvas.height=512,c=canvas.getContext('2d');
    const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (style==='glass') {
      const l=c.createLinearGradient(0,0,30,H);
      l.addColorStop(0,'#8196a8');l.addColorStop(.27,'#9bb9c5');l.addColorStop(.63,'#d6eff0');l.addColorStop(1,'#8196a8');
      c.fillStyle=l; c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,255,248,.23)';
      for(const x of [0,28,148]) {
        c.beginPath();c.moveTo(x,0);c.lineTo(x+16,0);c.lineTo(x-48,H);c.lineTo(x-64,H);c.fill();
      }
    } else {
      c.fillStyle='#efebe6';c.fillRect(0,0,W,H);
    }
    if(style==='wood') {
      for(let i=0;i<165;i++) {
        const x=rng()*W,y=rng()*H-170,dy=10+rng()*410;
        c.strokeStyle=i%4?'rgba(84,51,18,.14)':'rgba(255,243,213,.50)';
        c.lineWidth=.4+rng()*2.9;c.beginPath();c.moveTo(x,y);
        c.bezierCurveTo(x+8,y+dy*.22,x-10,y+dy*.66,x+3,y+dy);c.stroke();
      }
      for(let i=0;i<2;i++) {
        const x=rng()*W,y=rng()*H;
        c.strokeStyle='rgba(90,57,30,.25)';
        for(let j=1;j<=3;j++){
          c.beginPath();c.ellipse(x,y,j*4,j*5,0,0,Math.PI*2);c.stroke();
        }
      }
    }
    for(let i=0;i<4800;i++) {
      c.fillStyle=(i%3)?'rgba(86,55,35,.095)':'rgba(255,250,218,.2)';
      c.fillRect(rng()*W,rng()*H,rng()*2,rng()*(style==='wood'?6:3));
    }
    const t=new THREE.CanvasTexture(canvas);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
    return t;
  }

  const grain=surface('wood',345),paint=surface('paint',15),lights=surface('glass',89);
  const boards=['#ae693b','#ba7a47','#c8894e','#b47846','#a45d35']
    .map((h,i)=>mat('Oiled pitch pine '+(i+1),h,.76,0,grain));
  const teal=mat('Deep teal sash enamel','#29595a',.51,.19,paint);
  const edge=mat('Worn green trim','#437772',.46,.25,paint);
  const iron=mat('Forged iron fittings','#38424b',.48,.55,paint);
  const black=mat('Oiled running surface','#253139',.39,.72);
  const gunmetal=mat('Rolled blue steel','#526470',.46,.52,paint);
  const steel=mat('Polished steel edges','#849092',.36,.65);
  const copper=mat('Tarnished copper bolts','#ae6035',.38,.58);
  const brass=mat('Rubbed brass hardware','#e5ab59',.33,.64);
  const glass=['#b5d1d5','#afd1cd','#a4c1ca'].map((h,i)=>mat('Wired glass '+(i+1),h,.26,.27,lights));
  function bolt(x,y,z,sign=1,r=.017,m=steel) {
    disc(m,x,y,z+sign*.006,r,.016,6);
  }
  // The headstock supports a suspended bar. Both trolleys have flanged wheels,
  // a strapped lower mount, an axle cap and a small oil nipple.
  box(iron,0,3.044,-.173,4,.208,.099,.009);
  for(const dy of [-.097,.097]) box(gunmetal,0,3.044+dy,-.146,4,.032,.168,.005);
  box(black,0,2.999,.059,3.98,.075,.054,.006);
  box(steel,0,3.035,.059,3.98,.015,.054,.003);
  for(const x of [-1.928,-.87,0,.87,1.928]) {
    box(gunmetal,x,2.961,-.009,.097,.039,.234,.006);
    box(iron,x,3.022,-.084,.097,.141,.046,.007);
    bolt(x,3.05,-.059,1,.021,brass);
    bolt(x,3.03,-.224,-1,.023);
    if(Math.abs(x)>1.8) {
      box(iron,x,3.096,.059,.075,.228,.106,.009);
      box(copper,x,3.184,.059,.094,.041,.115,.006);
      bolt(x,3.116,.112,1,.021);
    }
  }
  for(const s of [-1,1]) {
    const C=.873*s,W=1.73, inner=1.486;
    // Tongue and groove panel, with a glazed double-light sash.
    box(black,C,1.079,0,inner,1.795,.045);
    for(let j=0;j<8;j++) {
      const w=inner/8;
      box(boards[(3*j+2+s)%5],C+(j-3.5)*w,1.079,0,w-.005,1.795,.088,.006,null,.31*j+.13*s);
    }
    for(const h of [-1,1]) {
      box(teal,C+h*(W-.125)/2,1.474,0,.125,2.87,.154,.013);
    }
    for(const [y,b] of [[.126,.174],[2.022,.141],[2.827,.164]]) {
      box(teal,C,y,0,inner,b,.155,.011);
    }
    for(let j=0;j<4;j++) {
      const w=inner/4;
      for(let k=0;k<2;k++) box(glass[(j+k+(s>0?2:0))%3],C+(j-1.5)*w,2.256+k*.325,0,w-.027,.304,.028,.003,null,.075*j-.65*k);
    }
    for(let j=0;j<5;j++) box(edge,C+(j-2)*inner/4,2.42,0,.041,.668,.097,.004);
    for(const y of [2.103,2.42,2.734]) box(edge,C,y,0,inner,.036,.095,.005);
    for(const side of [1,-1]) {
      // Bolection beads, diagonally stayed lower panel, drillings and scuff plate.
      for(const y of [.219,1.945]) box(edge,C,y,.052*side,inner,.037,.031,.005);
      for(const h of [-1,1]) box(edge,C+h*.732,1.083,.054*side,.036,1.703,.032,.004);
      const pts=[[-.727,.227],[-.573,.227],[.724,1.775],[.724,1.94],[.553,1.94],[-.727,.395]];
      plate(teal,pts.map(([x,y])=>[C+s*x,y]),.0665*side,.047,.006);
      for(const a of [-.61,0,.61]) bolt(C+s*a,1.083+1.17*a,.091*side,side,.017,brass);
      box(gunmetal,C,.136,side*.085,W-.035,.146,.021,.006);
      box(steel,C,.202,side*.099,W-.043,.013,.012,.003);
      for(let j=-3;j<4;j++) bolt(C+j*.256,.129,.096*side,side,.014);
      for(const h of [-1,1]) {
        const x=C+h*.801;
        box(iron,x,2.023,side*.083,.103,.122,.022,.005);
        for(const y of [1.991,2.055,2.83,.266]) bolt(x,y,side*(y>1.9&&y<2.1?.094:.077),side,.014,brass);
      }
    }
    for(const x of [C-.514,C+.514]) {
      const y=3.154;
      disc(black,x,y,.059,.115,.088,28);
      for(const z of [.012,.108]) disc(gunmetal,x,y,z,.133,.018,28);
      disc(black,x,y,.116,.104,.011,24);
      disc(copper,x,y,.125,.075,.022,20);
      disc(iron,x,y,.123,.062,.096,18);
      const hanger=[[-.071,2.762],[-.071,2.865],[-.041,2.912],[-.041,3.115],[-.058,3.148],[-.04,3.195],[0,3.211],[.04,3.195],[.058,3.148],[.041,3.115],[.041,2.912],[.071,2.865],[.071,2.762],[0,2.727]];
      plate(iron,hanger.map(([u,v])=>[x+u,v]),.153,.04,.005);
      box(iron,x,2.809,.105,.132,.115,.067,.005);
      for(const dy of [-.037,.037]) bolt(x,2.812+dy,.173,1,.0165,brass);
      disc(brass,x,y,.184,.039,.025,12);
      bolt(x,y,.196,1,.021,iron);
      disc(brass,x,3.219,.153,.013,.022,8,[0,0,0]);
    }
    // Recessed iron grip plates and polished pulls.
    for(const side of [-1,1]) {
      const x=s*.264,z=side*.103;
      box(iron,x,1.467,.071*side,.086,.425,.058,.011);
      for(const dy of [-.18,.18]) bolt(x,1.467+dy,z,side,.013);
      for(const y of [1.331,1.603]) disc(copper,x,y,z,.034,.024,12);
      tube(brass,.019,[[x,1.331,z],[x,1.331,side*.159],[x,1.355,side*.178],[x,1.579,side*.178],[x,1.603,side*.159],[x,1.603,z]],14);
    }
    const x=s*1.623;
    box(black,x,.013,0,.238,.026,.303,.005);
    for(const t of [-1,1]) {
      box(iron,x,.061,.124*t,.159,.103,.033,.007);
      bolt(x,.062,t*.143,t,.022,copper);
    }
  }
  box(iron,0,1.137,.094,.247,.255,.036,.009);
  for(const x of [-.081,.081]) for(const y of [1.04,1.233]) bolt(x,y,.112,1,.012,brass);
  for(const x of [-.071,.074]) box(copper,x,1.154,.132,.056,.097,.057,.008);
  disc(steel,.029,1.154,.149,.024,.34,12,[0,0,pi/2]);
  box(iron,.145,1.10,.147,.033,.136,.036,.007);
  disc(brass,.145,1.034,.156,.03,.045,12);
  box(brass,-.003,1.071,.181,.082,.083,.044,.011);
  disc(black,-.003,1.077,.204,.012,.004,8);
  box(black,-.003,1.063,.204,.011,.018,.004);
  return finish();
}
