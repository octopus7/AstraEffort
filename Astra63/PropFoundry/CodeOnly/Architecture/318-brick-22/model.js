import * as THREE from 'three';

export const view = [.51,.52,1];

export function createProp() {
  let seed = 3180318;
  function rnd(a=0,b=1) {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return a+(b-a)*seed/4294967296;
  }
  const pick = list => list[Math.floor(rnd(0,list.length))];
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  const root = new THREE.Group(), batches = [];
  function material(name,roughness=.86,metalness=0,options={}) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...options});
    const batch = {mat, pos:[], colors:[]};
    batches.push(batch);
    return batch;
  }
  function finish() {
    for (const {mat,pos,colors} of batches) {
      if (!pos.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const obj = new THREE.Mesh(geo,mat);
      obj.name = mat.name;
      root.add(obj);
    }
    return root;
  }
  let frame = new THREE.Matrix4();
  function at(x,y,z,rx,ry,rz,build) {
    const old = frame;
    frame = old.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    build();
    frame = old;
  }
  function face(mat,col,points) {
    const v = points.map(p=>new THREE.Vector3(...p).applyMatrix4(frame));
    const c = new THREE.Color(col);
    for(let i=2; i<v.length; i++) {
      for(const p of [v[0],v[i-1],v[i]]) {
        mat.pos.push(p.x,p.y,p.z);
        mat.colors.push(c.r,c.g,c.b);
      }
    }
  }
  // Extrude a convex profile. Trim each arris and inset both end faces for a soft worn edge.
  function slab(points,z,d,b,m,c,trim=true) {
    if(points.reduce((s,p,i,a)=>s+p[0]*a[(i+1)%a.length][1]-p[1]*a[(i+1)%a.length][0],0)<0)
      points=points.slice().reverse();
    b=Math.min(b,d*.32);
    const body=[], cap=[];
    for (let i=0;i<points.length;i++) {
      const p=points[i], prev=points[(i+points.length-1)%points.length], next=points[(i+1)%points.length];
      const unit=q=>{
        const h=Math.hypot(q[0]-p[0],q[1]-p[1]);
        return [(q[0]-p[0])/h,(q[1]-p[1])/h,h];
      };
      const u=unit(prev), v=unit(next);
      const r=Math.min(b,u[2]*.2,v[2]*.2);
      for(const vec of (trim&&r>0?[u,v]:[[0,0]])){
        const x=p[0]+r*vec[0], y=p[1]+r*vec[1];
        body.push([x,y]);
        cap.push([x+r*(u[0]+v[0])*.75,y+r*(u[1]+v[1])*.75]);
      }
    }
    const rings = b ? [[cap,-d/2],[body,-d/2+b],[body,d/2-b],[cap,d/2]] : [[body,-d/2],[body,d/2]];
    const layers = rings.map(([pts,dz])=>pts.map(([x,y])=>[x,y,z+dz]));
    face(m,c,layers[0].slice().reverse());
    face(m,c,layers[layers.length-1]);
    for(let k=1;k<layers.length;k++){
      const low=layers[k-1], high=layers[k];
      for(let i=0;i<body.length;i++){
        const j=(i+1)%body.length;
        face(m,c,[low[i],low[j],high[j],high[i]]);
      }
    }
  }
  function block(x,y,z,w,h,d,b,m,c) {
    slab([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,d,b,m,c);
  }

  root.name='Fallen kiln brick and mortar';
  const clay=material('Pressed red brick'), fire=material('Fresh granular clay fractures',.98);
  const spall=material('Clinker inclusions and sand',.98), lime=material('Chalky mortar crust',.96);
  const well=material('Dark kiln pressed recesses',.93), clinker=material('Burnt engineering brick',.83);
  const reds=[0xa7543c,0xad5135,0xb65439,0xa64834,0x9c4931,0x984135,0xc56240,0xba6348,0xa45643];
  const split=[0xcf7953,0xd48256,0xc8724b,0xe18d61,0xc5674d];
  const bed=[0x948571,0x8e8270,0xad9c85,0x9b8f80];
  function shade(c,amount){return new THREE.Color(c).multiplyScalar(amount);}
  // Drop irregular cast-offs to the plane using their actual lowest transformed vertex.
  function rest(x,z,yaw,roll,pitch,build,level=0){
    const offsets=batches.map(b=>b.pos.length);
    at(x,0,z,pitch,yaw,roll,build);
    let low=Infinity;
    batches.forEach((b,j)=>{
      for(let i=offsets[j]+1;i<b.pos.length;i+=3) low=Math.min(low,b.pos[i]);
    });
    batches.forEach((b,j)=>{
      for(let i=offsets[j]+1;i<b.pos.length;i+=3)b.pos[i]+=level-low;
    });
  }
  function join(a,b,m,c,reverse=false){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      const f=[a[i],a[j],b[j],b[i]];
      face(m,c,reverse?f.reverse():f);
    }
  }
  // Octagonal loops with clipped corners, wound around the local Z extrusion.
  function rect(w,h,d,r=.009){
    return [[w,-h+r,d],[w,h-r,d],[w-r,h,d],[-w+r,h,d],[-w,h-r,d],[-w,-h+r,d],[-w+r,-h,d],[w-r,-h,d]];
  }
  function molded(c,cores=false){
    at(0,0,0,-pi/2,0,0,()=>{
      const surface=cores?clinker:clay;
      const lo=rect(.177,.086,-.063),hi=rect(.177,.086,.063);
      const heel=rect(.168,.077,-.072,.004), rim=rect(.168,.077,.072,.004);
      join(heel,lo,surface,shade(c,.84));
      join(lo,hi,surface,c);
      join(hi,rim,surface,shade(c,1.08));
      // Salt chips in the fired outer skin collect along just one edge.
      for(let i=0;i<3;i++) {
        const x=rnd(-.149,.139),z=rnd(.041,.063),w=rnd(.005,.023);
        face(spall,shade(c,i===2?.62:1.51),[[x,-.0865,z],[x-w,-.0865,z-.013],[x+w,-.0865,z-.004]]);
      }
      if(!cores) {
        const lip=rect(.122,.047,.072,.018),base=rect(.111,.035,.049,.013);
        face(surface,shade(c,.85),heel.reverse());
        join(rim,lip,surface,c);
        join(lip,base,well,shade(c,.69));
        face(well,shade(c,.78),base);
        for(let k=0;k<3;k++){
          const x=rnd(-.093,.092),y=rnd(-.02,.02);
          face(spall,shade(c,.51),[[x,y,.0495],[x+.014,y,.0495],[x+.009,y+.006,.0495]]);
        }
      } else {
        // Three through cores, with fired internal walls and eased lips at both ends.
        for(let k=-1;k<=1;k++){
          const x=k*.112;
          const surround=z=>[[x+.056,0,z],[x+.056,.077,z],[x,.077,z],[x-.056,.077,z],
            [x-.056,0,z],[x-.056,-.077,z],[x,-.077,z],[x+.056,-.077,z]];
          const circle=(r,z)=>Array.from({length:8},(_,i)=>[x+r*cos(i*pi/4),r*sin(i*pi/4),z]);
          const a=circle(.034,.072),b=circle(.029,.064),d=circle(.029,-.064),e=circle(.034,-.072);
          join(surround(.072),a,surface,c);
          join(a,b,well,shade(c,.79));
          join(b,d,well,shade(c,.44));
          join(d,e,well,shade(c,.74));
          join(e,surround(-.072),surface,shade(c,.93));
        }
      }
    });
  }
  // A snapped stretcher. The break runs across the whole brick, with several
  // glazed facets separating from a porous orange centre and small embedded grit.
  function snapped(len,c=pick(reds),crust=false){
    at(0,0,0,0,pi/2,0,()=>{
      const d=len/2;
      const end=rect(.076,.062,-d,.006), a=rect(.086,.072,-d+.01,.01);
      const lip=rect(.086,.072,d,.012).map(([x,y,z])=>[x,y,z-rnd(.003,.048)+x*.19]);
      face(clay,shade(c,.93),end.slice().reverse());
      join(end,a,clay,shade(c,1.06));
      join(a,lip,clay,c);
      const inner=lip.map(([x,y,z])=>[x*rnd(.56,.88),y*rnd(.6,.93),z+rnd(.006,.023)]);
      const heart=[rnd(-.035,.035),rnd(-.021,.021),d+rnd(-.031,.023)];
      for(let i=0;i<lip.length;i++){
        const j=(i+1)%lip.length;
        face(fire,pick(split),[lip[i],lip[j],inner[j],inner[i]]);
        face(fire,pick(split),[inner[i],inner[j],heart]);
        if(i%2===0){
          function grain(u,v) {
            return heart.map((co,k)=>(1-u-v)*co+u*inner[i][k]+v*inner[j][k]+(k===2?.0012:0));
          }
          const u=rnd(.18,.45);
          face(spall,pick([0xf0b388,0x96482d,0xa95738,0xefaa74]),[grain(u,.17),grain(u+.21,.17),grain(u+.09,.32)]);
        }
      }
      if(crust){
        at(0,.077,-.012,-pi/2,0,0,()=>{
          const f=d*.92;
          const tint=pick(bed),offset=rnd(-.026,.022),start=rnd(.02,.96);
          slab([[-.076,-f*start],[.025,-f*.97],[.078,-f*.58],[.072,f*.27],[offset+.034,f*.87],[offset-.025,f*.73],[-.058,f*.41]],-.003,.018,.003,lime,tint);
          if(rnd()<.56)slab([[-.031,-f*.14],[.023,-f*.44],[.05,-f*.11],[.032,f*.17],[-.02,f*.25]],.003,.012,.002,lime,shade(tint,1.07));
          for(const [x,v] of [[-.062,.365],[.042,.54],[-.06,-.605]]){
            slab([[x-.012,f*v],[x+.005,f*v-.013],[x+.014,f*v+.008],[x,f*v+.022]],-.001,.011,.001,lime,shade(tint,rnd(.8,1.21)));
          }
        });
      }
    });
  }
  function grit(size,grey=false){
    const n=Math.floor(rnd(4,7));
    const ring=Array.from({length:n},(_,i)=>{
      const a=i*2*pi/n;
      return [size*.59*cos(a),size*rnd(.29,.45)*sin(a),0];
    });
    const bottom=ring.map(([x,y])=>[x*.86,y*.81,-size*rnd(.2,.36)]);
    const top=ring.map(([x,y])=>[x*rnd(.65,1),y*rnd(.6,.9),size*rnd(.15,.32)]);
    const m=grey?lime:clay;
    const col=grey?pick(bed):pick(reds);
    face(m,col,bottom.slice().reverse());
    join(bottom,ring,m,col);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(m,col,[ring[i],ring[j],top[j],top[i]]);
      face(grey?lime:fire,grey?pick(bed):pick(split),[top[i],top[j],[size*.08,-size*.04,size*.43]]);
    }
  }
  // Pieces to the rear make a low shoulder. The outermost courses still cling to lime.
  for(const [x,z,yaw,roll,pitch,len] of [
    [-.446,-.312,.17,.09,-.04,.31],[-.125,-.371,-.16,-.14,.09,.283],[.187,-.314,.18,.035,.03,.334],
    [.474,-.326,-.88,.096,.24,.24],[-.396,-.10,.25,.07,.092,.32],[-.06,-.096,-.05,-.07,-.04,.332],
    [.236,-.082,-.4,-.07,.017,.278],[.418,.019,1.19,.06,-.195,.311],[-.262,.086,.17,-.069,.035,.293],
    [.065,.122,-.12,-.101,.18,.353],[-.087,.285,.62,-.08,.07,.262],
    [.317,.278,-.963,.09,.139,.251],[-.417,.284,.21,.17,-.24,.228]
  ]) rest(x,z,yaw,roll,pitch,()=>snapped(len,pick(reds),rnd()>.55));
  rest(-.512,.05,.585,-.145,.37,()=>{
    snapped(.329,0x924533);
    block(-.012,.077,0,.30,.021,.158,.006,lime,0xb7a486);
    at(-.033,.163,0,0,0,0,()=>snapped(.268,0xb95b3a,true));
  });
  rest(.625,-.08,-1.14,-.08,.16,()=>molded(0xa95b3c));
  rest(.104,-.51,.034,.079,-.268,()=>molded(0x823c31,true));
  rest(-.307,-.486,-.438,.142,.29,()=>snapped(.207,0xb4543d,true));
  rest(.085,.412,-.426,-.151,.112,()=>molded(0xaf5037));
  rest(-.323,.471,-.61,.098,.38,()=>snapped(.219,0xad5841,false));
  rest(.554,.319,.168,.09,.123,()=>snapped(.198,0x954b39));
  rest(-.571,.324,.86,.066,.176,()=>snapped(.227,0xa25138));
  // Build the central ridge by hand. Off-axis frogged and engineering bricks
  // give an immediately recognizable scale among the amorphous broken edges.
  const place=(x,y,z,yaw,roll,pitch,build)=>at(x,y,z,pitch,yaw,roll,build);
  place(-.265,.216,-.251,-.35,.15,-.21,()=>snapped(.304,0x9f4934,true));
  place(.018,.233,-.296,.331,-.096,.167,()=>molded(0x8c4032));
  place(.324,.238,-.262,-1.13,-.167,.09,()=>snapped(.309,0xc5704b,true));
  place(-.215,.241,.01,-.584,.222,.222,()=>snapped(.287,0xb2513c));
  place(.147,.222,-.014,.18,-.109,.049,()=>snapped(.316,0x91443b,true));
  place(.424,.223,.093,1.313,.431,.16,()=>molded(0x86423a));
  place(.175,.212,.237,-.201,-.241,.61,()=>snapped(.267,0xbe5e3d,false));
  place(-.189,.24,.252,.431,.308,.53,()=>molded(0x964331,true));
  place(-.36,.332,-.083,-.104,.122,.137,()=>snapped(.241,0xb6644a,true));
  place(-.01,.378,-.14,.207,-.113,.074,()=>molded(0xb2583c));
  place(.273,.349,.015,-.896,-.446,.287,()=>snapped(.30,0xa85439));
  place(-.085,.388,.099,.221,.211,.396,()=>snapped(.25,0x9f4938,true));
  place(-.218,.52,-.073,-.388,.254,.18,()=>molded(0xac5034));
  place(.068,.529,-.102,.933,.457,.49,()=>molded(0x554449,true));
  rest(.557,.126,1.682,.89,.194,()=>snapped(.317,0xab573a,false));
  rest(-.472,-.269,-.99,-.948,.211,()=>molded(0x8c493a));
  rest(.342,.527,-1.185,.113,.184,()=>snapped(.166,0xbf633e,true));
  rest(-.121,.588,-1.388,.283,.28,()=>snapped(.125,0xa74b37));
  rest(-.507,-.48,-.27,.204,-.17,()=>snapped(.165,0xc36d4b));
  rest(-.725,.206,-.483,.083,.149,()=>snapped(.137,0x903f2e));
  // Arrises and detached faces feather out in uneven fans, with scattered white crumbs.
  for(const [x,z,s,gray] of [
    [-.718,.067,.211,0],[-.527,.538,.143,0],[-.152,.542,.125,1],[.413,.473,.159,0],
    [.639,.136,.242,0],[.63,-.344,.15,1],[.363,-.495,.197,0],[-.604,-.326,.206,0],
    [.31,.395,.104,1],[-.724,-.117,.105,1],[-.713,.35,.13,0],[.029,-.609,.149,0]
  ])rest(x,z,rnd(-2,2),rnd(-.48,.48),rnd(-1.2,1.2),()=>grit(s,gray));
  for(let i=0;i<50;i++){
    const a=rnd(0,2*pi),r=rnd(.89,1.15);
    const s=rnd(.028,.116);
    rest(.741*cos(a)*r,.586*sin(a)*r,rnd(0,pi),rnd(-.51,.51),rnd(-1.2,1.2),()=>grit(s,rnd()<.26));
  }
  for(const b of batches){
    for(let i=0;i<b.pos.length;i+=3){
      const light=.78+.22*Math.min(1,b.pos[i+1]/.39);
      for(let k=0;k<3;k++)b.colors[i+k]*=light;
    }
  }
  return finish();
}
