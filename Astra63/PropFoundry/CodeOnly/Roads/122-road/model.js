import * as THREE from 'three';

// 돌길 모퉁이 — 4 m square at grade y=0. The 3 m path meets -X and -Z
// square-on, from -1.50 to +1.50. Rotate around the tile centre to connect.
export const view = [0.45, 1.24, 0.74];

export function createProp() {
  const root = new THREE.Group();
  root.name = '돌길 모퉁이';
  let state = 780241;
  const rnd = () => (state = Math.imul(1664525,state)+1013904223>>>0)/4294967296;
  const rand = (a,b) => a+(b-a)*rnd();
  const pick = arr => arr[Math.floor(rnd()*arr.length)];
  const C = c => new THREE.Color(c);
  const tone = (c,k) => c.clone().multiplyScalar(k);
  const V = (x,y,z)=> new THREE.Vector3(x,y,z);
  const polar = (r,a,y)=> V(-2+r*Math.cos(a),y,-2+r*Math.sin(a));
  const end = Math.PI/2;
  function batch(name, roughness) {
    const p=[], col=[], uv=[];
    function tri(a,b,c,ca,cb=ca,cc=ca) {
      for(const v of [a,b,c]) {
        p.push(v.x,v.y,v.z);
        uv.push(0.5+v.x/4,0.5+v.z/4);
      }
      for(const k of [ca,cb,cc]) col.push(k.r,k.g,k.b);
    }
    function quad(a,b,c,d,ca,cb=ca,cc=ca,cd=ca) {
      tri(a,b,c,ca,cb,cc); tri(a,c,d,ca,cc,cd);
    }
    function finish() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,color:0xe0e2e5});
      const mesh = new THREE.Mesh(g,mat);
      mesh.name = name; root.add(mesh);
    }
    return {tri,quad,finish};
  }
  const rock = batch('Hand dressed gneiss',0.86);
  const bed = batch('Loam and packed lime joints',0.99);
  const leaf = batch('Soft banks of creeping thyme',0.88);
  const grain = batch('Split stone mineral streaks',0.9);

  // The exposed cut has a shaded aggregate layer underneath a thin soil crust.
  const brown = C('#655241');
  const floor = [V(-2,-.18,-2),V(2,-.18,-2),V(2,-.18,2),V(-2,-.18,2)];
  const seam = C('#635946');
  bed.quad(...floor,tone(brown,.65));
  const corners = floor.map(v=>V(v.x,-.063,v.z));
  bed.quad(...corners.slice().reverse(),seam);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    bed.quad(floor[i],corners[i],corners[j],floor[j],
             tone(brown,.51),brown,brown,tone(brown,.51));
  }
  const grass=[C('#706e39'),C('#818e45'),C('#89984c'),C('#97a858')];
  function bank(outer) {
    const steps=56;
    let prev;
    for(let i=0;i<=steps;i++){
      const t=i*end/steps;
      const stoneLine = outer ? 3.492 : .506;
      const edge = outer ? 4/Math.max(Math.cos(t),Math.sin(t)) : 0;
      const row = [0,.065,.14,.38,.62,.82,1].map((u,k)=>{
        const y = k===0 ? -.058 : k===1 ? -.041 : k===2 ? -.029 : k===6 ? -.018 : rand(-.027,-.012);
        const r = THREE.MathUtils.lerp(stoneLine,edge,u);
        const height = !outer && k>=3 ? -.018 + r*.01*Math.sin(12*t) : y;
        const tint=rand(.86,1.1);
        return [polar(r,t,height),tone(grass[Math.min(3, Math.floor(k*.75))],outer?tint:.95+r*(tint-.95))];
      });
      if(prev){
        const connect=(a,b,c,d)=>bed.quad(a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1]);
        for(let k=0;k<6;k++) {
          if(!outer && k===5) bed.tri(row[6][0],row[k][0],prev[k][0],row[6][1],row[k][1],prev[k][1]);
          else if(outer) connect(prev[k],row[k],row[k+1],prev[k+1]);
          else connect(prev[k+1],row[k+1],row[k],prev[k]);
        }
        if(outer) {
          const a=prev[6][0], b=row[6][0];
          bed.quad(a,b,V(b.x,-.063,b.z),V(a.x,-.063,a.z),grass[1],grass[1],brown,brown);
        }
      }
      if(i===0||i===steps){
        for(let k=0;k<6;k++){
          const a=row[k], b=row[k+1], c=V(b[0].x,-.063,b[0].z), d=V(a[0].x,-.063,a[0].z);
          if((i===0)===outer) bed.quad(a[0],b[0],c,d,a[1],b[1],brown,brown);
          else bed.quad(b[0],a[0],d,c,b[1],a[1],brown,brown);
        }
      }
      prev=row;
    }
  }
  bank(true);bank(false);
  // Carve two chamfers around each wedge. In plan every corner is clipped
  // separately, leaving wider pockets of mortar at the staggered joints.
  function block(mid, outline, paint, bevel, depth, smooth=false) {
    const count=outline.length;
    const rings = [[],[],[],[]];
    for(const v of outline) {
      const d = v.clone().sub(mid).setY(0);
      const length = d.length();
      const b = Math.min(length*.29,bevel*rand(.73,1.28));
      const chip = smooth || rnd()>.12 ? 1 : rand(1.3,1.94);
      const f = rand(.87,1.09);
      const point = (inset,h,k)=>[d.clone().multiplyScalar(1-inset/length).add(mid).setY(mid.y+h),tone(paint,k*f)];
      rings[0].push(point(b*chip,0,1.01));
      rings[1].push(point(.25*b,-.52*b*chip,rand(1.025,1.16)));
      rings[2].push(point(0,-1.33*b*chip,.85));
      rings[3].push(point(0,-depth,.47));
    }
    const low=mid.clone().setY(mid.y-depth);
    const center=tone(paint,rand(1.03,1.12));
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      const [a,ca]=rings[0][i], [b,cb]=rings[0][j];
      rock.tri(mid,b,a,center,cb,ca);
      for(let n=0;n<3;n++){
        const [v,x]=rings[n][i], [w,y]=rings[n][j], [t,z]=rings[n+1][j], [s,r]=rings[n+1][i];
        rock.quad(v,w,t,s,x,y,z,r);
      }
      rock.tri(low,rings[3][i][0],rings[3][j][0],tone(paint,.47));
    }
  }
  const granite = ['#aaa497','#a59f92','#bab4a5','#9d9f99','#b8ac95','#b1ada2','#a4a399','#bbb6aa','#aeaa9d','#a59e90'];
  const selvedge = ['#827f70','#8c8273','#948d77','#918c7f','#7d8076'];
  const ochre = ['#c6af83','#c3af8a','#c9b58d','#bfa57c'];
  const lanes = [.50,.73,.845,1.17,1.54,1.97,2.39,2.79,3.12,3.245,3.50];
  const counts = [4,3,4,4,5,6,8,9,10,16];
  for(let k=0;k<counts.length;k++){
    const r0=lanes[k],r1=lanes[k+1],r=(r0+r1)/2;
    const edge=k===0||k===9, border=k===1||k===8;
    const stones=counts[k];
    const gap=(border?.008:.011);
    const bounds=Array.from({length:stones+1},(_,i)=>
      (i===0||i===stones?i:i+rand(-.12,.12))*end/stones);
    for(let i=0;i<stones;i++){
      const from=bounds[i]+(i===0?.002:gap*.5)/r;
      const to=bounds[i+1]-(i===stones-1?.002:gap*.5)/r;
      const width=(to-from)*r, height=r1-r0-gap;
      const h=rand(-.009,-.001);
      const mid=polar(r,.5*(from+to),h);
      const pts=[];
      function add(s,t) {
        const angle=THREE.MathUtils.lerp(from,to,s);
        const rad = r0+gap*.5+t*height;
        pts.push(polar(rad,angle,h));
      }
      const cut=()=>Math.min(height,width)*rand(.052,.169);
      const u=cut(),v=cut(),w=cut(),q=cut();
      add(u/width,0);add(0,u/height);
      add(0,1-v/height);add(v/width,1);
      const res=Math.max(2,Math.ceil(width/.205));
      for(let j=1;j<res;j++)add(j/res,1-rand(-.003,.006)/height);
      add(1-w/width,1);add(1,1-w/height);
      add(1,q/height);add(1-q/width,0);
      for(let j=res-1;j>0;j--)add(j/res,rand(-.003,.006)/height);
      const paint=tone(C(pick(edge?selvedge:border?ochre:granite)),rand(.94,1.055));
      block(mid,pts,paint,border?.011:edge?.018:.024,.078);
      // Mineral seams are shallow, broken wisps in the plane of the crown.
      for(let n=0;n<(border?1:5);n++){
        const a=rand(.21,.78), b=rand(.24,.76);
        const l=Math.min(.16,rand(.011,.093)/width);
        const thick=rand(.001,.005)/height;
        const shift=rand(-.025,.026)/height;
        const mark=(s,t)=>polar(r0+gap*.5+height*t,from+s*(to-from),h+.00035);
        const tint=tone(paint,rand(.72,.86)+(rnd()<.5?.47:0));
        grain.quad(mark(a-l,b-shift),mark(a+.015,b-thick),mark(a+l,b+shift),mark(a,b+thick),tint);
      }
    }
  }
  // Tiny islands of scree between the curb and the moss.
  for(let j=0;j<164;j++){
    const a=rand(.016,end-.016), dis=rand(.036,.35);
    const r=j<12?.50-dis*.5:3.50+dis;
    const mid=polar(r,a,rand(-.021,-.008));
    const size=rand(.013,.05);
    if(Math.abs(mid.x)+size>1.998||Math.abs(mid.z)+size>1.998)continue;
    const pts=[];
    for(let i=0;i<5;i++){
      const t=i*Math.PI*.4;
      pts.push(mid.clone().add(V(Math.cos(t)*size*rand(.63,1.22),0,Math.sin(t)*size*.78)));
    }
    block(mid,pts,tone(C(pick(selvedge)),rand(.67,1.22)),size*.32,.042,true);
  }
  function sprig(x,z,s) {
    const hue=C(pick(['#b4bc51','#91a93f','#a9ba57','#d0bf62','#84a24c']));
    for(let i=0;i<7;i++){
      const a=i*2.39, w=rand(.006,.014)*s, h=rand(.043,.119)*s;
      const ca=Math.cos(a),sa=Math.sin(a);
      const at=(r,y,d)=>V(x+ca*r-sa*d,y-.03,z+sa*r+ca*d);
      const f=rand(.008,.03);
      const p=at(f,0,-w*.46), q=at(f,0,w*.46), m=at(f+h*.24,h*.61,w), n=at(f+h*.24,h*.61,-w), t=at(f+h*.69,h,0);
      const dark=tone(hue,.28), light=tone(hue,1.27);
      leaf.quad(p,q,m,n,dark,dark,hue,hue);leaf.tri(n,m,t,hue,hue,light);
      leaf.quad(q,p,n,m,dark,dark,hue,hue);leaf.tri(m,n,t,hue,hue,light);
    }
  }
  for(let n=0;n<57;n++) {
    const a=rand(.04,end-.04),r=n<4?rand(.18,.39):3.535+Math.pow(rnd(),1.7)*1.73;
    const o=polar(r,a,0);
    if(Math.abs(o.x)<1.82&&Math.abs(o.z)<1.82){
      for(let i=0;i<4;i++)sprig(o.x+rand(-.064,.064),o.z+rand(-.064,.064),rand(.54,1.2));
    }
  }
  [rock,bed,grain,leaf].forEach(b=>b.finish());
  return root;
}
