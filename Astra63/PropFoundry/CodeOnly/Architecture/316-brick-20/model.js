import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.63,.43,1];

// Loading face on +Z. 4 m overall width. Set the rear at the warehouse
// threshold, z = -1.25 m. Deck and top landing are 1 m above the yard.
// The freight apron is 3 m wide, with the 1 m eastern bay reserved for stairs.
export function createProp() {
  const root = new THREE.Group();
  const buckets = new Map();
  const pi = Math.PI, zAxis = [pi/2,0,0];
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const mat = (name,color,roughness=.72,metalness=0,map=null) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  let cratePose=null;
  function part(g,m,x=0,y=0,z=0,rot,offset=0) {
    if (rot?.isQuaternion) g.applyQuaternion(rot);
    else if(rot) g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    if (offset) {
      const uv = g.attributes.uv;
      for (let i=0; i<uv.count; i++) uv.setX(i,uv.getX(i)+offset);
    }
    g.translate(x,y,z);
    if(cratePose) g.applyMatrix4(cratePose);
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
  function rod(m,a,b,r,n=10) {
    const A=V(...a),B=V(...b),dir=B.clone().sub(A);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    const p=A.add(B).multiplyScalar(.5);
    disc(m,p.x,p.y,p.z,r,dir.length(),n,q);
  }
  // One shared tone map per surface type. Offset each board across the grain.
  function surface(style,seed) {
    if (typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    const W=canvas.width=256,H=canvas.height=512,c=canvas.getContext('2d');
    const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    c.fillStyle='#efebe6';c.fillRect(0,0,W,H);
    if(style==='wood') {
      for(let i=0;i<165;i++) {
        const x=rng()*W,y=rng()*H-170,dy=10+rng()*410;
        c.strokeStyle=i%4?'rgba(84,51,18,.14)':'rgba(255,243,213,.50)';
        c.lineWidth=.4+rng()*2.9;c.beginPath();c.moveTo(x,y);
        c.bezierCurveTo(x+8,y+dy*.22,x-10,y+dy*.66,x+3,y+dy);c.stroke();
      }
      for(let i=0;i<5;i++) {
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

  const grain=surface('wood',753), paint=surface('paint',876);
  const timber=['#936342','#a06b46','#bd8456','#b17b51','#9c5b33']
    .map((c,i)=>mat('Worn dock boards '+(i+1),c,.77,0,grain));
  const brick=['#a7543c','#944431','#af6142','#b56c51']
    .map((c,i)=>mat('Red engineering brick '+(i+1),c,.86,0,paint));
  const iron=mat('Cast iron','#3b4750',.5,.53,paint);
  const teal=mat('Marine teal lead paint','#245354',.52,.34,paint);
  const edge=mat('Scuffed green ironwork','#437572',.52,.32,paint);
  const steel=mat('Steel wear strips','#829090',.44,.61);
  const dark=mat('Oil blackened fasteners','#263336',.39,.59);
  const rust=mat('Iron oxide','#9b502d',.68,.23,paint);
  const ochre=mat('Yellow ochre edge paint','#d8a450',.59,.14,paint);
  const brass=mat('Aged brass bolts','#c69452',.34,.61);
  const mortar=mat('Warm lime mortar','#9e9280',.91);
  const stone=mat('Quarried stone','#b3ab98',.83,0,paint);
  const rope=mat('Braided hemp','#d2ac70',.86,0,grain);
  const pine=mat('Planed pine crate frames','#dba262',.72,0,grain);
  function bolt(x,y,z,m=brass,r=.016,rot=zAxis) { disc(m,x,y,z,r,.014,6,rot) }
  const alongX=[0,0,pi/2], vertical=[0,0,0], alongZ=[pi/2,0,0];
  // Low brick piers. Outer courses end flush below the I beams.
  function pier(x,z) {
    box(stone,x,.054,z,.448,.108,.459,.012);
    box(mortar,x,.32,z,.35,.432,.362);
    for(let j=0;j<5;j++) {
      const w=j%2?.23:.137;
      const y=.151+j*.086;
      box(brick[j%4],x-.186+w/2,y,z,w-.008,.078,.383,.006);
      box(brick[(j+2)%4],x+w/2,y,z,.364-w,.078,.383,.006);
    }
    box(stone,x,.58,z,.435,.088,.451,.011);
    box(iron,x,.631,z,.389,.023,.421,.004);
  }
  for(const x of [-1.724,-.52,.724]) for(const z of [-.997,1.006]) pier(x,z);
  pier(1.731,-.997);
  function beam(x,z,w,d) {
    box(teal,x,.771,z,w>.4?w:.066,.23,d>.4?d:.066,.005);
    for(const y of [.662,.881]) box(edge,x,y,z,w,.041,d,.006);
  }
  beam(0,-1.13,4,.181);
  beam(-.50,1.119,3,.181);
  beam(1.47,-.583,1.046,.151);
  for(const x of [-1.89,-1.38,-.73,-.09,.51,.91]) beam(x,0,.168,2.12);
  for(const x of [1.198,1.872]) beam(x,-.877,.128,.505);
  for(const s of [-1,1]) {
    const z=s*1.169;
    for(const x of [-1.737,-.507,.742,...(s<0?[1.737]:[])]) {
      box(iron,x,.767,z,.186,.196,.028,.006);
      for(const i of [-1,1])for(const j of [-1,1]) bolt(x+i*.054,.767+j*.058,z+s*.016,steel);
    }
  }
  // Laid boards, through bolted into the cross bearers.
  for(let j=0;j<20;j++) {
    const x=-1.9+j*.2, z=j<15?0:-.881, len=j<15?2.5:.738;
    box(timber[(j*3+Math.floor(j/4))%5],x,.95,z,.196,len,.10,.007,alongZ,j*.127);
    for(const s of [-1,1]) bolt(x,.999,z+s*(len/2-.116),dark,.011,vertical);
  }
  for(const [x,z,w] of [[-.5,1.23,3],[0,-1.23,4],[1.5,-.526,1]]) {
    box(iron,x,.924,z,w,.129,.047,.006);
    box(ochre,x,.972,z+Math.sign(z)*.024,w-.012,.032,.011,.003);
    for(let i=0;i<w*3;i++) bolt(x-w/2+.16+i/3,.909,z+Math.sign(z)*.026,steel);
  }
  for(const x of [-1.967,.976]) {
    box(iron,x,.927,0,.044,.129,2.481,.006);
    for(let i=-3;i<=3;i++) bolt(x+Math.sign(x)*.024,.937,.319*i,brass,.014,alongX);
  }
  // Replaceable hardwood buffers and a stowed, hinged wagon bridge.
  for(const x of [-1.596,.596]) {
    box(dark,x,.727,1.237,.277,.516,.14,.012);
    box(timber[4],x,.706,1.331,.223,.528,.139,.016);
    for(const y of [.517,.874]) {
      box(iron,x,y,1.349,.24,.07,.119,.009);
      for(const h of [-1,1]) bolt(x+h*.069,y,1.413,brass,.021);
    }
    box(rust,x,.975,1.323,.223,.019,.134,.003);
  }
  plate(iron,[[-1.249,.925],[.249,.925],[.249,.51],[.184,.444],[-1.184,.444],[-1.249,.51]],1.278,.058,.008);
  box(steel,-.5,.464,1.301,1.358,.039,.025,.005);
  for(let i=-3;i<=3;i++) {
    const x=-.5+.217*i;
    box(teal,x,.691,1.318,.079,.392,.036,.005);
    for(const y of [.533,.831]) bolt(x,y,1.339,steel);
  }
  disc(steel,-.5,.937,1.281,.025,1.573,12,alongX);
  for(const x of [-1.061,-.5,.061]) {
    disc(rust,x,.937,1.281,.052,.186,12,alongX);
    box(rust,x,.88,1.321,.132,.117,.024,.004);
    for(const a of [-1,1]) bolt(x+.036*a,.854,1.338,brass);
  }
  for(const x of [-1.407,.407]) {
    box(iron,x,.781,1.207,.108,.134,.072,.009);
    disc(brass,x,.78,1.244,.027,.068,10);
    part(new THREE.TorusGeometry(.064,.014,6,16),dark,x,.723,1.281);
  }

  // Six equal risers, exposed stringers with tread brackets and wear noses.
  function stringer(x) {
    const a=V(x,.086,1.08),b=V(x,.877,-.564);
    const mid=a.clone().lerp(b,.5),angle=Math.atan2(.791,1.644);
    box(teal,x,mid.y,mid.z,.073,.171,a.distanceTo(b),.009,[angle,0,0]);
    box(edge,x,mid.y-.067,mid.z-.033,.094,.036,a.distanceTo(b),.005,[angle,0,0]);
    box(iron,x,.027,1.059,.145,.054,.233,.009);
  }
  for(const x of [1.089,1.914]) stringer(x);
  for(let j=0;j<5;j++) {
    const y=(j+1)/6,z=.927-j*.32;
    box(timber[(j+1)%4],1.5,y-.033,z,.96,.327,.066,.007,alongZ,.14*j);
    box(iron,1.5,y-.056,z+.151,.961,.07,.045,.005);
    box(ochre,1.5,y-.014,z+.157,.956,.026,.04,.003);
    for(const x of [1.086,1.914]) {
      const side=x<1.5?-1:1;
      box(iron,x,y-.106,z,.109,.091,.179,.008);
      bolt(x+side*.059,y-.116,z,steel,.022,alongX);
      bolt(x,y-.002,z+.075,dark,.015,vertical);
    }
  }
  // Socketed railing posts, matching the deck line and stair pitch.
  function post(x,y,z,h) {
    box(iron,x,y+.018,z,.123,.038,.135,.006);
    rod(teal,[x,y,z],[x,y+h,z],.027,12);
    for(const [d,r,len] of [[.07,.047,.081],[.13,.038,.042],[h*.52,.038,.077],[h-.038,.039,.075]]) {
      disc(d===.13?brass:edge,x,y+d,z,r,len,10,vertical);
    }
  }
  for(const x of [1.088,1.914]) {
    for(const j of [0,2,4]) post(x,(j+1)/6,.927-j*.32,.987);
    for(const dy of [0,-.464]) {
      const coords=[[x,1.154+dy,.927],[x,1.482+dy,.288],[x,1.821+dy,-.353],[x,1.917+dy,-.556],[x,1.93+dy,-.66]];
      if(x>1.5)coords.push([x,1.93+dy,-1.118]);
      tube(teal,dy===0?.03:.019,coords,22);
    }
    post(x,1,-.66,.93);
    disc(brass,x,1.16,.927,.036,.026,10,vertical);
  }
  post(1.914,1,-1.118,.93);
  for(const z of [-1.128,-.063,1.063]) post(-1.906,1,z,.93);
  for(const y of [1.485,1.93]) {
    const r=y<1.6?.019:.03;
    tube(teal,r,[[-1.906,y,1.063],[-1.906,y,.891],[-1.906,y,-.971],[-1.906,y,-1.128],[-1.741,y,-1.159],[-.912,y,-1.159]],23);
  }
  post(-.912,1,-1.159,.93);
  // A small consignment waiting at the rear of the apron. Rope hand-holds,
  // slatted sides and diagonal battens leave the approach and bridge clear.
  function crate(x,y,z,w,h,d,angle,variation) {
    cratePose=new THREE.Matrix4().makeRotationY(angle).setPosition(x,y+h/2,z);
    const count=5;
    box(timber[0],0,0,0,w-.08,h-.088,d-.065,.004);
    for(let j=0;j<count;j++) {
      const width=(w-.088)/count;
      box(timber[(j+variation)%4],width*(j-2),0,0,width-.004,h-.08,d-.047,.004,null,j*.143);
    }
    for(const s of [-1,1]) {
      const a=(w-.069)/2*s, b=(d-.058)/2*s;
      for(const side of [-1,1]) {
        box(pine,a,0,(d-.059)*side/2,.074,h,.067,.006,null,variation*.26);
        box(pine,0,side*(h-.074)/2,b,.074,w-.133,.066,.006,alongX,variation*.26);
        box(timber[2],a,side*(h-.074)/2,0,.058,d-.112,.072,.005,alongZ);
        box(iron,a,side*(h-.073)/2,b,.078,.088,.076,.004);
        bolt(a,side*(h-.073)/2,b+s*.041,steel,.012);
      }
      const diag=Math.hypot(w-.18,h-.175), slope=Math.atan2(w-.18,h-.175);
      box(pine,0,0,b,.072,diag,.054,.005,[0,0,slope*s*(variation%2?-1:1)],.41);
      for(const u of [-1,1]) {
        const xx=s*(w/2+.005);
        box(dark,a+s*.011,h*.125,u*d*.169,.052,.071,.048,.005);
        bolt(xx,h*.125,u*d*.169,brass,.013,alongX);
      }
      tube(rope,.014,[[s*w/2,h*.125,-d*.169],[s*(w/2+.038),h*.11,-d*.14],
       [s*(w/2+.056),h*.036,0],[s*(w/2+.038),h*.11,d*.14],[s*w/2,h*.125,d*.169]],10,6);
    }
    cratePose=null;
  }
  crate(-1.172,1,-.55,1.081,.708,.871,.027,2);
  crate(-1.288,1.708,-.579,.751,.574,.681,-.111,3);
  crate(-.137,1,-.493,.804,.591,.755,-.07,1);
  return finish();
}
