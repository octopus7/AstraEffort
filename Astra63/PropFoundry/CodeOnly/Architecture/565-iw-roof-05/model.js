import * as THREE from 'three';

export const view = [.44,.51,1];

// I565. An inside corner between two orthogonal 4 m roof bays, centred in XZ.
// The 4 x 4 m perimeter is flush. The deck at (+2,+2) is the low datum y=0.
// Adjacent pitches rise towards -Z and -X at 30 degrees. The valley falls
// from the (-2,-2) high corner to the (+2,+2) outlet.
export function createProp(){
  const root=new THREE.Group();
  root.name='Open copper valley with two intersecting clay roof pitches';
  const surfaces=new Map();
  const mat=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const clay=[
    mat('Red clay pressed tile',0xa74932,.03,.69),
    mat('Deep iron rich terra cotta',0x893b28,.02,.74),
    mat('Ember red kiln variation',0x9f432b,.04,.70),
    mat('Weathered vermilion tile',0xb85738,.03,.68),
    mat('Rose fired clay',0x99402e,.03,.73)
  ];
  const edge=mat('Sintered clay edges',0x833d2a,.02,.74);
  const rim=mat('Sun faded tile rolls',0xc56a46,.04,.64);
  const scale=mat('Mineral deposits on the tile glaze',0xc27a4c,.02,.75);
  const run=mat('Oxidation in drain channels',0x205653,.26,.59);
  const joint=mat('Tarred roofing felt',0x483936,.07,.84);
  const lining=[
    mat('Verdigris copper valley pans',0x28635e,.32,.53),
    mat('Streaked green copper patina',0x36736b,.32,.59),
    mat('Deep teal copper trough',0x255756,.36,.48)
  ];
  const fold=mat('Burnished copper hems',0xc57345,.64,.37);
  const lap=mat('Dark copper lap joints',0x214d4e,.54,.49);
  const brass=mat('Brass cleat fastenings',0xdca159,.66,.34);
  const lumber=mat('Oiled oak valley rafter',0x754025,.02,.73);
  const plank=mat('Yellow pine sheathing',0xb67a43,.03,.72);
  const warm=mat('Weathered amber pine',0x94552e,.02,.73);
  const iron=mat('Blued iron hangers',0x46535a,.57,.49);
  const slope=1/Math.sqrt(3),H=z=>(2-z)*slope;
  let randomState=565;
  const rand=()=>((randomState=Math.imul(randomState,1664525)+1013904223>>>0)/4294967296);
  const V=a=>new THREE.Vector3(...a);
  const minus=(a,b)=>a.map((v,i)=>v-b[i]);
  const plus=(a,b)=>a.map((v,i)=>v+b[i]);
  const center=p=>p[0].map((_,k)=>p.reduce((s,v)=>s+v[k],0)/p.length);
  const mirror=([x,y,z],s)=>s?[z,y,x]:[x,y,z];
  // Face-local metre UVs avoid a squashed projection on either roof pitch.
  function face(points,m,out){
    if(points.length<3)return;
    let a=V(points[0]),n,axis;
    for(let i=1;i<points.length-1;i++){
      axis=V(points[i]).sub(a);
      n=axis.clone().cross(V(points[i+1]).sub(a));
      if(n.lengthSq()>1e-18)break;
    }
    if(!n||n.lengthSq()<1e-18)return;
    n.normalize();axis.normalize();
    const reverse=n.dot(V(out))<0;
    if(reverse)n.negate();
    const v=n.clone().cross(axis);
    if(!surfaces.has(m))surfaces.set(m,{p:[],uv:[],norm:[]});
    const batch=surfaces.get(m);
    for(let i=1;i<points.length-1;i++){
      const b=V(points[i]),c=V(points[i+1]);
      if(b.clone().sub(a).cross(c.clone().sub(a)).lengthSq()<1e-18)continue;
      for(const q of (reverse?[a,c,b]:[a,b,c])){
        batch.p.push(...q.toArray());batch.norm.push(...n.toArray());
        batch.uv.push(q.dot(axis),q.dot(v));
      }
    }
  }
  // Convex plan clipping keeps tile cuts and all four perimeter cuts exact.
  const rectangle=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  function trim(poly,...clauses){
    for(const test of clauses){
      const clipped=[];
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length],u=test(...a),v=test(...b);
        if(u>=-1e-9)clipped.push(a);
        if((u>1e-9&&v< -1e-9)||(v>1e-9&&u< -1e-9)){
          const k=u/(u-v);clipped.push(a.map((p,j)=>p+k*(b[j]-p)));
        }
      }
      poly=clipped;
    }
    if(poly.length<3)return [];
    const area=poly.reduce((s,[x,z],i)=>{const b=poly[(i+1)%poly.length];return s+x*b[1]-z*b[0]},0);
    return Math.abs(area)>.00004?poly:[];
  }
  function prism(poly,s,y0,y1,m,side=m,bevel=0){
    if(!poly.length)return;
    const c=center(poly);
    const layer=(p,y)=>mirror([p[0],y(...p),p[1]],s);
    const bottom=poly.map(p=>layer(p,y0));
    const upper=poly.map(p=>layer(p,(x,z)=>y1(x,z)-bevel));
    const cap=poly.map(p=>layer(p.map((u,k)=>u+(c[k]-u)*(bevel ? .071 : 0)),y1));
    const mid=center(bottom);
    face(bottom,side,[0,-1,0]);face(cap,m,[0,1,0]);
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length;
      const out=minus(bottom[i],mid);out[1]=0;
      face([bottom[i],bottom[j],upper[j],upper[i]],side,out);
      if(bevel)face([upper[i],upper[j],cap[j],cap[i]],m,[0,1,0]);
    }
  }
  function timber(poly,s,lo,hi,m,b=0){
    prism(poly,s,(x,z)=>H(z)+lo,(x,z)=>H(z)+hi,m,m,b);
  }
  // A sloping round head on a solid pin. All fasteners remain outside the
  // wet channel, on dry clips or the underside straps.
  function pin(p,s,r,m,down=false){
    const toRing=(rad,h)=>Array.from({length:8},(_,k)=>{
      const a=Math.PI*k/4;
      const dx=rad*Math.cos(a),dz=rad*Math.sin(a);
      return mirror(plus(p,[dx,(down?-h:h)-slope*dz,dz]),s);
    });
    const lo=toRing(r,-.001),hi=toRing(r*.68,r*.55),mid=center(lo);
    face(hi,m,[0,down?-1:1,0]);
    for(let j=0;j<8;j++){const k=(j+1)%8;face([lo[j],lo[k],hi[k],hi[j]],m,minus(lo[j],mid));}
  }
  const limit=rectangle(-2,2,-2,2);
  const valley=(a,b,t0=-2,t1=2)=>trim(limit,(x,z)=>x-z-a,(x,z)=>b-x+z,(x,z)=>x+z-2*t0,(x,z)=>2*t1-x-z);
  for(const s of [false,true]){
    // Continuous sheathing and open underside with individual trimmers.
    const half=trim(limit,(x,z)=>x-z);
    timber(trim(half,(x,z)=>1.944-x),s,-.064,-.004,warm);
    timber(half,s,-.004,0,joint);
    for(let j=0;j<16;j++){
      const z=-2+j*.25;
      const poly=trim(rectangle(-2,1.944,z+.001,z+.249),(x,z)=>x-z);
      timber(poly,s,-.078,-.062,j%3===1?warm:plank);
    }
    for(let j=0;j<6;j++){
      const cx=-1.5+j*.66;
      const rib=trim(rectangle(cx-.052,cx+.052,-2,2),(x,z)=>x-z-.107);
      timber(rib,s,-.252,-.072,lumber,.006);
      const band=trim(rectangle(cx-.058,cx+.058,-2,2),(x,z)=>x-z-.12,(x,z)=>.238-x+z);
      timber(band,s,-.261,-.077,iron);
      pin([cx,H(cx-.177)-.261,cx-.177],s,.023,brass,true);
    }
    timber(trim(rectangle(1.928,1.988,-2,2),(x,z)=>x-z),s,-.225,-.004,warm,.007);
    timber(trim(rectangle(1.968,2,-2,2),(x,z)=>x-z),s,-.247,-.224,lap);
    timber(trim(rectangle(1.971,2,-2,2),(x,z)=>x-z),s,-.026,-.001,lap);
    for(let j=0;j<6;j++){
      const z=-1.7+j*.656;
      timber(rectangle(1.984,1.996,z-.031,z+.031),s,-.223,-.022,iron,.003);
      for(const y of [-.067,-.177]){
        const circle=Array.from({length:8},(_,i)=>mirror([2,H(z)+y+.014*Math.cos(i*Math.PI/4),z+.014*Math.sin(i*Math.PI/4)],s));
        const inset=circle.map(p=>minus(p,mirror([.006,0,0],s)));
        face(circle,brass,mirror([1,0,0],s));
        for(let k=0;k<8;k++){
          const j=(k+1)%8;
          face([circle[k],circle[j],inset[j],inset[k]],brass,minus(circle[k],center(circle)));
        }
      }
    }
    timber(trim(rectangle(-2,1.94,-2,-1.923),(x,z)=>x-z),s,-.196,-.026,lumber,.005);

    // Laid in broken bond. A narrow raised roll near the lap casts a long
    // shadow over the adjoining tile. Short fragments are cut to the valley.
    for(let row=0;row<14;row++){
      const step=4/14,z0=-2+row*step,z1=Math.min(2,z0+step+.022);
      for(let col=0;col<17;col++){
        const x=-2+.25*col-(row%2)*.125;
        const x0=Math.max(-2,x+.0028),x1=Math.min(2,x+.2472);
        if(x0>=x1)continue;
        const cut=.386;
        const tile=trim(rectangle(x0,x1,z0,z1),(x,z)=>x-z-cut);
        if(!tile.length)continue;
        const color=clay[Math.floor(rand()*clay.length)];
        const lift=.048+.006*rand();
        const top=(x,z)=>H(z)+.043+lift*(z-z0)/step;
        prism(tile,s,(x,z)=>H(z)+.012+.021*(z-z0)/step,top,color,edge,.008);
        const lock=trim(tile,(x,z)=>x-x0-.012,(x,z)=>x0+.059-x,(x,z)=>z1-.009-z,(x,z)=>z-z0-.013);
        if(lock.length){
          prism(lock,s,(x,z)=>top(x,z)-.003,(x,z)=>top(x,z)+.017,rand()<.16?rim:color,edge,.01);
        }
        if(x1-x0>.19){
          const rib=trim(tile,(x,z)=>x-x0-.139,(x,z)=>x0+.168-x,(x,z)=>z1-.047-z,(x,z)=>z-z0-.056);
          prism(rib,s,(x,z)=>top(x,z)-.002,(x,z)=>top(x,z)+.009,color,color,.007);
        }
        if(rand()<.38&&x1-x0>.16){
          const bx=x0+.075+rand()*.042,bz=z1-.022-rand()*.11;
          const pat=trim([[bx,bz],[bx+.016,bz-.007],[bx+.012,bz-.038],[bx+.004,bz-.068]],(x,z)=>x-z-.40);
          face(pat.map(([x,z])=>mirror([x,top(x,z)+.0009,z],s)),rand()<.33?scale:edge,[0,1,0]);
        }
      }
    }
    // Folded W valley. Two independent pans carry the runoff. Thin copper
    // seams raised on either side stop capillary water entering the battens.
    function strip(a,b,h0,h1,m){
      const y=(x,z)=>H(z)+h0+(h1-h0)*(x-z-a)/(b-a);
      prism(valley(a,b),s,(x,z)=>y(x,z)-.006,y,m,lap);
    }
    for(let i=0;i<6;i++){
      const t=-2+i*2/3;
      timber(valley(.044,.435,t,t+2/3),s,.001,.014,lining[(i+(s?1:0))%3]);
      for(let k=0;k<12;k++){
        const d=.07+rand()*.2,a=t+.08+rand()*.33,b=Math.min(t+.62,a+.07+rand()*.25);
        const streak=trim([[a,d],[a+.065,d-.006],[b,d-.002],[a+.12,d+.005]]
          .map(([p,q])=>[p+q*.5,p-q*.5]),(x,z)=>2-x,(x,z)=>2+z);
        face(streak.map(([x,z])=>mirror([x,H(z)+.015,z],s)),k%2?run:lining[1],[0,1,0]);
      }
      if(i){
        timber(valley(.044,.387,t-.016,t+.016),s,.013,.019,lap);
        timber(valley(.044,.387,t-.01,t+.003),s,.018,.024,fold);
        const p=valley(.313,.401,t-.041,t+.041);
        timber(p,s,.011,.045,lap);
        const d=.353,x=t+d/2,z=t-d/2;
        pin([x,H(z)+.045,z],s,.014,brass);
      }
    }
    strip(0,.016,.09,.087,fold);
    strip(.016,.056,.087,.015,lap);
    strip(.286,.302,.014,.048,lining[2]);
    strip(.302,.326,.048,.047,fold);
    strip(.326,.345,.047,.014,lap);
  }
  // The valley rafter itself runs beneath both pitches. The bearing surface
  // follows the crease while its soffit is planed square.
  const beamHeight=(x,z)=>H((x+z)/2);
  prism(valley(-.128,.128),false,(x,z)=>beamHeight(x,z)-.305,
    (x,z)=>beamHeight(x,z)-.042,lumber);
  for(let j=0;j<6;j++){
    const t=-1.62+j*.62;
    prism(valley(-.136,.136,t-.028,t+.028),false,(x,z)=>beamHeight(x,z)-.313,
      (x,z)=>beamHeight(x,z)-.068,iron);
  }
  for(const [m,{p,norm,uv}] of surfaces){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const obj=new THREE.Mesh(g,m);obj.name=m.name;root.add(obj);
  }
  return root;
}
