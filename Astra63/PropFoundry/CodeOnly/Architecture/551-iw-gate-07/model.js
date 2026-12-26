import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.342,.21,1];

// Sill-centre origin. The 1.20 x 2.30 m insert seats inside a 250 mm wall.
// Applied architraves overlap its faces; +Z faces the street. Left jamb pivot.
export function createProp(){
  const root=new THREE.Group();
  const pi=Math.PI, tau=2*pi;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,roughness=.48,metalness=.07)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const pile=new Map();
  function add(m,g,p=[0,0,0]) {
    g.translate(...p);
    if(!pile.has(m)) pile.set(m,[]);
    pile.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,p,w,h,d,r=0,a=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map && w>h) {
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getY(i),1-uv.getX(i));
    }
    if(a)g.rotateZ(a);
    add(m,g,p);
  }
  function rod(m,p,q,r,t=r,n=12){
    const a=V(...p), b=V(...q), delta=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(t,r,delta.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
    add(m,g,a.add(b).multiplyScalar(.5).toArray());
  }
  function disk(m,x,y,z,depth,r,t=r,n=20) {
    rod(m,[x,y,z],[x,y,z+depth],r,t,n);
  }
  function ring(m,p,r,t,n=24) {
    add(m,new THREE.TorusGeometry(r,t,6,n),p);
  }
  function ball(m,p,x,y=x,z=x){
    add(m,new THREE.SphereGeometry(1,16,10).scale(x,y,z),p);
  }
  function finish(group,pivot=[0,0,0]){
    for(const [m,gs] of pile){
      const g=mergeGeometries(gs,false);
      g.translate(-pivot[0],-pivot[1],-pivot[2]);
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      group.add(mesh);
    }
    pile.clear();
  }
  // Longitudinal rays, knots and reflected flecks in the timber.
  function grainMap(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    c.width=512; c.height=768;
    const ctx=c.getContext('2d');
    let s=4381;
    const noise=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    ctx.fillStyle='#f0eeeb';ctx.fillRect(0,0,512,768);
    for(let k=0;k<460;k++){
      const x=noise()*532-10, y=noise()*1250-650;
      const width=.55+noise()*3.5, phase=noise()*pi;
      ctx.beginPath();
      for(let i=0;i<=24;i++){
        const Y=y+39*i;
        const X=x+3*Math.sin(Y*.014+x*.05)+6*Math.sin(phase+Y*.0045)
          +24*Math.exp(-Math.pow((Y-309)/114,2))*Math.sin((x-149)*.029);
        if(i===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);
      }
      ctx.lineWidth=width;
      ctx.strokeStyle=noise()<.48?'rgba(255,255,252,.42)':'rgba(107,70,38,.11)';
      ctx.stroke();
    }
    for(let k=0;k<470;k++){
      ctx.fillStyle=noise()<.47?'rgba(255,248,220,.42)':'rgba(112,80,46,.15)';
      ctx.fillRect(noise()*512,noise()*768,noise()*2.9+.5,noise()*18+2);
    }
    const map=new THREE.CanvasTexture(c);
    map.name='Hand combed straight grain';
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }

  root.name='Oak entrance with leaded transom';
  const oak=mat('Oiled quarter sawn oak',0xab5b2b,.42);
  const heart=mat('Honey oak field panels',0xc87938,.43);
  const light=mat('Worn oak panel bevels',0xe29b53,.42);
  const dark=mat('Walnut recess and end grain',0x62301c,.54);
  const grain=grainMap();
  for(const m of [oak,heart,light,dark])m.map=grain;
  const teal=mat('Bottle green door casing',0x255052,.42,.16);
  const jade=mat('Edge of the painted moulding',0x38746e,.38,.15);
  const shadow=mat('Deep green frame rebate',0x153436,.55,.16);
  const gilt=mat('Golden coach stripe',0xe1b36b,.42,.49);
  const gold=mat('Polished door furniture',0xf0bc58,.28,.71);
  const bronze=mat('Weathered bronze plate',0x986134,.41,.61);
  const pewter=mat('Leaded glass came',0x535343,.39,.62);
  const black=mat('Blackened iron cavities',0x231f1e,.63,.21);
  const glass=mat('Blue green rippled glass',0x89ccc8,.23,.28);
  const fog=mat('Opaline fanlight facets',0xb8dfd6,.3,.21);
  const honey=mat('Amber bullseye glass',0xffb740,.22,.31);
  const rondel=mat('Pressed amber rondels',0xe99b3a,.24,.33);
  for (const m of [glass,fog,honey]) {
    m.side=THREE.DoubleSide;
    m.transparent=true;
    m.opacity=m===honey?.94:.87;
    m.vertexColors=true;
  }
  // Rebated jambs, fixed transom and bevelled threshold.
  for(const s of [-1,1]){
    box(teal,[s*.575,.966,0],.05,1.932,.25,.004);
    box(teal,[s*.575,2.103,0],.05,.344,.25,.004);
    box(shadow,[s*.542,.963,-.055],.018,1.922,.075,.003);
    box(jade,[s*.54,2.112,0],.024,.28,.126,.003);
  }
  box(teal,[0,2.279,0],1.20,.042,.25,.004);
  box(teal,[0,1.937,0],1.156,.066,.25,.006);
  box(shadow,[0,1.894,-.055],1.099,.025,.074,.003);
  box(bronze,[0,.012,0],1.106,.024,.282,.004);
  for(const z of [-.108,-.085,.087,.11])box(gold,[0,.024,z],1.08,.004,.009);
  for(const s of [-1,1]){
    const z=s*.149;
    for(const i of [-1,1]){
      box(teal,[i*.62,1.149,z],.135,2.298,.048,.006);
      box(shadow,[i*.677,1.214,s*.175],.022,2.014,.009);
      box(jade,[i*.664,1.224,s*.183],.015,2.051,.017,.006);
      box(jade,[i*.568,1.215,s*.178],.026,2.03,.022,.007);
      box(gilt,[i*.588,1.214,s*.176],.007,2.036,.008);
      box(shadow,[i*.617,.097,s*.157],.159,.194,.064,.009);
      box(teal,[i*.617,.094,s*.17],.141,.162,.055,.009);
      box(jade,[i*.617,.204,s*.164],.167,.035,.076,.007);
      const head=s>0?2.291:2.244;
      box(teal,[i*.617,head,s*.165],.148,s>0?.145:.108,.069,.009);
      disk(bronze,i*.617,head,s*.2,s*.007,.041,.039);
      disk(gold,i*.617,head,s*.207,s*.012,.031,.022,8);
      disk(jade,i*.617,head,s*.219,s*.003,.013,.013,8);
    }
    if(s>0){
      box(teal,[0,2.315,z],1.175,.095,.048,.007);
      box(gilt,[0,2.337,s*.175],1.097,.009,.008);
      box(shadow,[0,2.364,s*.158],1.39,.032,.064,.007);
      box(jade,[0,2.389,s*.17],1.44,.035,.089,.008);
      box(teal,[0,2.411,s*.178],1.481,.025,.105,.008);
      box(bronze,[0,2.424,s*.18],1.477,.009,.109,.003);
    } else box(teal,[0,2.278,z],1.175,.042,.048,.004);
    box(jade,[0,2.273,s*.169],1.118,.032,.06,.008);
    box(shadow,[0,1.94,s*.131],1.105,.057,.03,.006);
    box(jade,[0,1.963,s*.143],1.099,.028,.042,.005);
    box(gilt,[0,1.922,s*.146],1.083,.008,.006);
    for(const h of [1.984,2.247])box(jade,[0,h,.064*s],1.069,.022,.027,.005);
  }
  // Hand-cut facets with solid lead cames.
  const cy=2.114;
  function facet(m,vertices){
    const q=vertices.map(([x,y])=>new THREE.Vector2(x,y));
    const g=new THREE.ShapeGeometry(new THREE.Shape(q));
    const p=g.attributes.position, tint=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i);
      const tone=.76-.19*Math.sin(19*x+3*y)+y*.32;
      tint.push(tone*.93,tone,tone*1.04);
      g.attributes.uv.setXY(i,.5+x/1.064,.5+y/.274);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    add(m,g,[0,cy,.003]);
  }
  function came(x,y,u,w,r=.007){
    rod(pewter,[x,cy+y,.003],[u,cy+w,.003],r,r,8);
  }
  const hh=.136;
  facet(honey,[[0,-hh],[.105,0],[0,hh],[-.105,0]]);
  for(const s of [-1,1]){
    const x=.105*s,a=.278*s,b=.393*s,e=.536*s;
    for(const t of [-hh,hh]){
      facet(fog,[[0,t],[a,t],[x,0]]);
      came(0,t,x,0);came(x,0,a,t);
      facet(t>0?fog:glass,[[b,0],[e,0],[e,t],[b,t]]);
    }
    facet(glass,[[x,0],[a,hh],[b,hh],[b,-hh],[a,-hh]]);
    came(b,-hh,b,hh,.01);
    came(b,0,e,0);
    ball(rondel,[s*.453,cy,.003],.033,.034,.016);
    ring(gold,[s*.453,cy,.003],.034,.006,18);
  }
  // Hinges are split into jamb-side leaves and pins carried by the door.
  const pivot=[-.548,0,.084];
  for(const y of [.258,1.019,1.686]){
    box(bronze,[-.561,y,.084],.029,.123,.044,.006);
    for(const d of [-.045,.045])rod(bronze,[-.548,y+d-.018,.084],[-.548,y+d+.018,.084],.018);
    for(const d of [-.069,.069])ball(gold,[-.548,y+d,.084],.014);
  }
  finish(root);
  const leaf=new THREE.Group();
  leaf.name='Hinged oak leaf';
  leaf.position.set(...pivot);
  root.add(leaf);

  // Mortise-and-tenon stiles. Fields are shaped in relief on both faces.
  box(dark,[0,.964,.018],1.088,1.872,.067,.004);
  for(const s of [-1,1]){
    box(oak,[s*.468,.964,.018],.151,1.874,.079,.004);
    box(heart,[s*.535,.964,.018],.009,1.869,.08,.002);
  }
  for(const [h,H] of [[.133,.211],[.918,.182],[1.828,.146]])
    box(oak,[0,h,.018],.784,H,.079,.004);
  for(const [h,H] of [[.533,.587],[1.382,.745]]){
    box(oak,[0,h,.018],.098,H,.079,.004);
    for(const s of [-1,1])panel(.222*s,h,.336,H-.009);
  }
  function panel(x,y,w,h){
    const shape=(inset,z,side)=>{
      const a=w/2-inset, b=h/2-inset, d=Math.max(.008,.038-inset*.35);
      return [[d-a,-b],[a-d,-b],[a,d-b],[a,b-d],[a-d,b],
        [d-a,b],[-a,b-d],[-a,d-b]].map(([u,v])=>[u,v,side*z]);
    };
    function surface(m,side,A,B){
      const p=[],uv=[];
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        const vs=B?[A[j],A[k],B[k],A[j],B[k],B[j]]:
          [A[j],A[k],[0,0,A[0][2]]];
        if(side<0)vs.reverse();
        for(const v of vs){
          p.push(...v);uv.push(v[0]/w+.5,v[1]/h+.5);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      add(m,g,[x,y,.018]);
    }
    const bevels=[[0,.032,dark],[.009,.045,light],[.025,.047,oak],
      [.031,.045,dark],[.037,.035,dark],[.054,.035,heart],[.076,.051,light]];
    for (const side of [-1,1]){
      let previous;
      for(const [inset,z,m] of bevels){
        const next=shape(inset,z,side);
        if(previous)surface(m,side,previous,next);
        previous=next;
      }
      surface(heart,side,previous);
    }
  }
  for(const h of [.258,1.019,1.686]){
    box(bronze,[-.507,h,.063],.077,.053,.014,.005);
    rod(gold,[-.548,h-.028,.084],[-.548,h+.028,.084],.017);
    for(const x of [-.521,-.481])disk(gold,x,h,.069,.006,.006,.006,8);
  }
  // Mail aperture, brass lever, escutcheon and tarnished toe plate.
  for(const side of [-1,1]){
    const front=.018+side*.04;
    const at=d=>front+side*d;
    box(bronze,[0,.924,at(.006)],.353,.102,.014,.006);
    box(gold,[0,.924,at(.014)],.328,.085,.009,.004);
    box(black,[0,.923,at(.02)],.286,.051,.007,.003);
    box(bronze,[0,.931,at(.024)],.27,.04,.007,.003);
    rod(gold,[-.145,.952,at(.026)],[.145,.952,at(.026)],.008);
    for(const x of [-.153,.153])disk(bronze,x,.924,at(.018),.004*side,.005,.005,8);
    const X=.459;
    box(bronze,[X,.994,at(.006)],.072,.219,.013,.005);
    for(const y of [.895,1.093])disk(bronze,X,y,at(.002),.013*side,.044,.044,8);
    box(gold,[X,.994,at(.014)],.049,.194,.008,.004);
    disk(black,X,.94,at(.019),.004*side,.011,.011,10);
    box(black,[X,.924,at(.021)],.012,.024,.004);
    disk(bronze,X,1.039,at(.016),.027*side,.046,.035);
    disk(gold,X,1.039,at(.04),.049*side,.029,.019);
    ball(gold,[X,1.039,at(.095)],.044,.044,.034);
    disk(bronze,X,1.039,at(.126),.004*side,.018,.017,8);
    if(side>0){
      box(bronze,[0,.12,at(.004)],1.022,.132,.012,.006);
      box(gold,[0,.181,at(.011)],1.004,.008,.006);
      for(const x of [-.486,-.242,0,.242,.486]){
        for(const h of [.077,.157])disk(gold,x,h,at(.009),.005,.006,.005,8);
      }
    }
  }
  // Brass ring knocker and strike.
  disk(bronze,0,1.498,.055,.014,.049,.046,10);
  disk(gold,0,1.498,.069,.019,.036,.03,10);
  disk(bronze,0,1.355,.056,.018,.03);
  rod(gold,[-.038,1.493,.095],[.038,1.493,.095],.018);
  ring(gold,[0,1.427,.1],.071,.013,28);
  ball(bronze,[0,1.358,.091],.026,.021,.02);
  finish(leaf,pivot);
  return root;
}
