import * as T from 'three';

// A burnt-out eight-wheeler. Coordinates inside the hull are relative to its
// original ride height. The running gear sits in separate, buckled frames.
export const view = [1.12, .73, .82];

export function createProp() {
  const root = new T.Group();
  root.name = 'Rook • armoured carrier wreck';
  const pi = Math.PI, tau = 2*pi, V = (...v)=>new T.Vector3(...v);
  const material = (name,color,metalness=.34,roughness=.71) =>
    Object.assign(new T.MeshStandardMaterial({color,metalness,roughness,flatShading:true}),{name});
  const olive = material('Sage armour',0x68724d);
  const sun = material('Faded top coat',0x848c61);
  const forest = material('Disruptive olive',0x46543e);
  const shade = material('Dark verdigris',0x333e35);
  const steel = material('Blued steel',0x384248,.56);
  const ash = material('Ash',0x484640,.21,.92);
  const soot = material('Burnt umber',0x302c29,.24,.92);
  const carbon = material('Carbon',0x201e1e,.14,.95);
  const black = material('Recess',0x111516,.16,.83);
  const iron = material('Iron',0x656962,.62,.58);
  const edge = material('Exposed alloy',0xb1aa90,.59,.48);
  const rust = material('Scale',0x88452d,.38,.87);
  const ochre = material('Oxide',0xc5713c,.39,.74);
  const rubber = material('Tyre',0x212528,.01,.93);
  const tread = material('Lugs',0x303337,.025,.87);
  const sand = material('Aged canvas',0x98744e,.03,.96);
  const chalk = material('Recognition paint',0xe4d7ae,.12,.81);
  const red = material('Broken tail lens',0xb93e23,.23,.33);
  const amber = material('Marker',0xff9d2b,.16,.31);
  const glass = material('Armoured glass',0x284655,.45,.24);
  const glint = material('Glass fracture',0x8caaac,.35,.31);

  // Bake each static subassembly into a handful of single-material meshes.
  const frame = new T.Matrix4().makeRotationFromEuler(new T.Euler(.025,0,-.087));
  const at = (x,y,z)=>V(x,y,z).applyMatrix4(frame);
  const identity = new T.Matrix4();
  let parent, matrix, squash, batches;
  function finish() {
    if (!batches) return;
    if (squash) {
      let low=Infinity;
      for(const arr of batches.values()) for(let i=1;i<arr.length;i+=3) low=Math.min(low,arr[i]);
      if(low<squash) for(const arr of batches.values()) for(let i=1;i<arr.length;i+=3)
        if(arr[i]<squash) arr[i]=squash*(arr[i]-low)/(squash-low);
    }
    for (const [mat,array] of batches) {
      const g = new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(array,3));
      g.computeVertexNormals();
      const uv = [], n = g.attributes.normal;
      for (let i=0; i<n.count; ++i) {
        const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));
        const a=array[3*i],b=array[3*i+1],c=array[3*i+2];
        if (y>x && y>z) uv.push(a,c);
        else if (x>z) uv.push(c,b);
        else uv.push(a,b);
      }
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const mesh = new T.Mesh(g,mat);
      mesh.name=parent.name+' / '+mat.name;
      parent.add(mesh);
    }
  }
  function part(name,transform=frame,compression=0) {
    finish();
    parent=new T.Group(); parent.name=name; root.add(parent);
    matrix=transform; squash=compression; batches=new Map();
  }
  function emit(m,p) {
    if (!batches.has(m)) batches.set(m,[]);
    const arr=batches.get(m);
    for (const v of p) {
      const q=v.clone().applyMatrix4(matrix);
      arr.push(q.x,q.y,q.z);
    }
  }
  function geo(m,g,p,rot) {
    const a=g.attributes.position, idx=g.index, verts=[];
    const r=rot?.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0])));
    for(let i=0;i<(idx?.count||a.count);i++)
      verts.push(V().fromBufferAttribute(a,idx?idx.getX(i):i).applyQuaternion(r).add(p));
    emit(m,verts);
  }
  const box = (m,x,y,z,w,h,l,r)=>geo(m,new T.BoxGeometry(w,h,l),V(x,y,z),r);
  const axis = (a,b,u)=>new T.Quaternion().setFromUnitVectors(u,b.clone().sub(a).normalize());
  function shaft(m,p,q,r,n=8,end=r) {
    const a=V(...p),b=V(...q);
    geo(m,new T.CylinderGeometry(end,r,a.distanceTo(b),n),a.clone().lerp(b,.5),axis(a,b,V(0,1,0)));
  }
  function strut(m,p,q,w,h=w) {
    const a=V(...p),b=V(...q);
    geo(m,new T.BoxGeometry(w,h,a.distanceTo(b)),a.clone().lerp(b,.5),axis(a,b,V(0,0,1)));
  }
  function hose(m,p,r=.018,steps=12){
    geo(m,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>V(...v))),steps,r,5,false),V(0,0,0));
  }
  function slab(m,outline,thickness,rim=m) {
    const f=outline.map(p=>V(...p)),d=V(...thickness);
    const norm=V(0,0,0);
    for (let i=0;i<f.length;i++) norm.add(f[i].clone().cross(f[(i+1)%f.length]));
    if (norm.dot(d)>0) f.reverse();
    const b=f.map(p=>p.clone().add(d));
    const [x,y,z]=d.toArray().map(Math.abs);
    const proj=f.map(p=>x>y&&x>z ? new T.Vector2(p.y,p.z) : y>z ? new T.Vector2(p.z,p.x) : new T.Vector2(p.x,p.y));
    for (const [i,j,k] of T.ShapeUtils.triangulateShape(proj,[])) {
      const reverse = f[j].clone().sub(f[i]).cross(f[k].clone().sub(f[i])).dot(d)>0;
      emit(m, reverse ? [f[i],f[k],f[j],b[i],b[j],b[k]] : [f[i],f[j],f[k],b[i],b[k],b[j]]);
    }
    for(let i=0;i<f.length;i++){
      const j=(i+1)%f.length;
      emit(rim,[f[i],b[i],b[j],f[i],b[j],f[j]]);
    }
  }
  const roof=(m,y,poly,d=.05,rim=m)=>slab(m,poly.map(([x,z])=>[x,y,z]),[0,-d,0],rim);
  const width=y=>1.51-.36*(y-1.33);
  function side(s,m,poly,depth=.08,off=0,rim=m) {
    slab(m,poly.map(([z,y])=>[s*(width(y)+off),y,z]),[-s*depth,0,0],rim);
  }
  function onSide(s,m,z,y,w,h,off=.02,d=.045,rim=m,bevel=.04){
    const c=Math.min(bevel,h/3,w/3),a=w/2,b=h/2;
    side(s,m,[[z-a+c,y-b],[z+a-c,y-b],[z+a,y-b+c],[z+a,y+b-c],[z+a-c,y+b],[z-a+c,y+b],[z-a,y+b-c],[z-a,y-b+c]],d,off,rim);
  }
  const bolt=(m,s,z,y,off=.04,r=.021)=>shaft(m,[s*(width(y)+off-.026),y,z],[s*(width(y)+off),y+.005,z],r,6);

  part('Keel and blast belly');
  slab(shade,[[.96,.36,-2.96],[.96,.36,2.52],[.96,.73,3.05],[.96,1.36,3.39],[.96,1.36,-3.24],[.96,.59,-3.18]],[-1.92,0,0],forest);
  box(steel,0,.368,-.1,1.3,.09,5.48);
  for (const s of [-1,1]){
    box(black,s*.946,.96,-.02,.14,.77,5.83);
    box(steel,s*.89,.53,-.03,.23,.19,5.86);
    for (const z of [-2.24,-.76,.76,2.24]) {
      box(steel,s*1.004,1.15,z,.19,.33,.56);
      shaft(ash,[s*.7,.76,z],[s*1.19,.67,z],.185,10);
    }
    slab(forest,[[s*1.49,1.34,3.38],[s*1.48,1.34,2.9],[s*.96,.65,2.9],[s*.96,.65,3.01]],[-s*.09,0,0]);
    box(soot,s*1.153,1.286,-.06,.56,.095,5.94);
  }
  roof(carbon,1.37,[[-1.5,-3.2],[1.48,-3.2],[1.5,-1.93],[1.26,-1.43],[1.4,-1.31],[1.09,-.64],[1.37,-.18],[1.18,.01],[1.49,.24],[1.5,3.35],[-1.5,3.35]],.093,ash);

  // Revolved open profiles retain a deep recess around the wheel hubs.
  function spin(m,stations,n=20,start=0,end=tau) {
    const get=([x,r],a)=>V(x,r*Math.cos(a),r*Math.sin(a));
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      for(let j=1;j<stations.length;j++){
        const A=get(stations[j-1],a),B=get(stations[j],a),C=get(stations[j],b),D=get(stations[j-1],b);
        emit(m,[A,D,C,A,C,B]);
      }
    }
  }
  const wheelSpecs=[
    // side, station, hub height, yaw, roll, state
    [1,2.22,.489,-.16,-.21,'flat'],[1,.805,.413,.17,.13,'bare'],
    [1,-.77,.365,-.28,-.52,'torn'],[1,-2.23,.604,.09,-.095,'whole'],
    [-1,2.23,.607,.02,.035,'whole'],[-1,.754,.624,-.04,.04,'whole'],
    [-1,-.783,.515,.04,.23,'bare'],[-1,-2.225,.623,-.04,.055,'whole']
  ];
  for (const [s,z,y,yaw,roll,condition] of wheelSpecs) {
    const bare=condition==='bare',torn=condition==='torn',healthy=condition==='whole';
    const x=s*(torn?1.416:bare?1.32:1.259);
    const basis = new T.Matrix4().makeRotationFromEuler(new T.Euler(0,yaw+(s<0?pi:0),roll,'YXZ')).setPosition(x,y,z);
    const anchor=(dx,dy,dz)=>V(dx,dy,dz).applyMatrix4(basis).toArray();
    part('Trailing arms '+s+' '+z,identity);
    const under=at(s*.88,.79,z);
    shaft(steel,under.toArray(),anchor(.02,0,0),.115);
    for(const dir of [-1,1]) {
      const a=at(s*.99,.63,z+.405*dir);
      strut(iron,a.toArray(),anchor(-.115,-.06,dir*.07),.114,.099);
      const b=at(s*1.102,1.223,z+.235*dir);
      shaft(steel,b.toArray(),anchor(-.11,.08,.045*dir),.062);
      shaft(ash,b.toArray(),b.lerp(V(...anchor(-.11,.08,.045*dir)),.55).toArray(),.089);
    }
    part((bare?'Exposed brake rotor ':torn?'Shredded wheel ':'Road wheel ')+s+' '+z,basis,bare?0:.115);
    if(!bare) {
      const start=torn?-1.2:0,end=torn?1.32:tau,n=torn?9:20;
      spin(rubber,[[-.148,.337],[-.191,.389],[-.199,.487],[-.162,.568],[-.102,.587],[.127,.587],[.177,.552],[.205,.467],[.192,.38],[.149,.336],[-.148,.337]],n,start,end);
      spin(tread,[[.194,.382],[.21,.4],[.205,.429]],n,start,end);
      for(let i=0;i<n;i++){
        const a=start+(i+.45)*(end-start)/n;
        for (const t of [-1,1]) {
          const b=a+t*.032;
          box(tread,t*.097,.597*Math.cos(b),.597*Math.sin(b),.207,.067,.113,[b,t*.28,0]);
        }
      }
      if(torn) {
        for (const a of [start,end]) {
          const c=Math.cos(a),b=Math.sin(a);
          box(rubber,0,.467*c,.467*b,.312,.207,.037,[a,0,0]);
          for(let k=-1;k<=1;k++) {
            const l=a+Math.sign(a)*(.22+.12*k);
            strut(tread,[k*.099,.492*c,.492*b],[k*.126,.519*Math.cos(l),.519*Math.sin(l)],.077,.032);
          }
        }
      }
      spin(torn?rust:steel,[[-.173,.32],[-.175,.374],[.18,.374],[.21,.354],[.214,.311],[.112,.289],[-.173,.32]],18);
      spin(torn?ochre:sun,[[.202,.367],[.22,.351],[.221,.325],[.205,.309]],18);
      shaft(black,[-.16,0,0],[.13,0,0],.31,18);
      shaft(torn?rust:olive,[.135,0,0],[.184,0,0],.278,16,.236);
      for(let i=0;i<8;i++){
        const a=i*pi/4;
        shaft(black,[.145,.216*Math.cos(a),.216*Math.sin(a)],[.191,.216*Math.cos(a),.216*Math.sin(a)],.039,6);
      }
    } else {
      shaft(soot,[-.185,0,0],[.06,0,0],.258,16);
      shaft(rust,[.056,0,0],[.112,0,0],.31,20);
      spin(iron,[[.05,.307],[.096,.316],[.121,.312],[.122,.265],[.112,.258]],20);
      shaft(ochre,[.104,0,0],[.145,0,0],.218,16,.195);
      box(steel,-.015,.17,-.208,.269,.224,.129,[.37,0,0]);
    }
    const base=bare?.14:.18;
    shaft(healthy?shade:soot,[base-.014,0,0],[base+.048,0,0],.158,12,.139);
    shaft(healthy?olive:iron,[base+.046,0,0],[base+.093,0,0],.093,10,.078);
    if (bare) shaft(rust,[.224,0,0],[.31,0,0],.062,8,.052);
    for(let i=0;i<8;i++){
      const a=i*pi/4+.18,u=.121*Math.cos(a),v=.121*Math.sin(a);
      shaft(healthy?edge:iron,[base+.03,u,v],[base+(bare?.095:.067),u,v],.018,5);
    }
  }

  part('Splintered side plates');
  const head=[[3.38,1.33],[3.04,1.78],[2.43,1.925],[1.8,2.33]];
  const tail=[[-3.12,2.33],[-3.24,1.33]];
  const fCut=[[.46,2.33],[.09,2.23],[.49,2.11],[.25,2.04],[.81,1.84],[.52,1.78],[.68,1.63],[.1,1.56],[.32,1.49],[.04,1.33]];
  const rCut=[[-1.87,1.33],[-1.57,1.48],[-2.02,1.59],[-1.76,1.65],[-2.2,1.88],[-1.96,1.88],[-2.08,2.09],[-1.7,2.13],[-1.91,2.33]];
  side(1,ash,[...head,...fCut],.097,0,rust);
  side(1,ash,[...rCut,...tail],.097,0,rust);
  side(1,olive,[...head,[.83,2.33],[.58,2.24],[.92,2.16],[.77,2.05],[1.04,1.85],[.96,1.73],[.56,1.54],[.52,1.33]],.03,.013);
  side(1,forest,[[.83,2.33],[1.84,2.3],[1.64,2.15],[1.74,1.93],[1.27,1.8],[1.34,1.33],[.52,1.33],[.56,1.54],[.96,1.73],[1.04,1.85],[.77,2.05],[.92,2.16],[.58,2.24]],.016,.019);
  side(1,forest,[[-2.2,1.33],[-2.05,1.5],[-2.41,1.83],[-2.23,2.1],[-2.26,2.33],...tail],.021,.013);
  side(1,olive,[[-3.2,1.35],[-2.34,1.35],[-2.56,1.81],[-2.39,1.98],[-2.84,2.13],[-3.12,2.09]],.016,.018);
  side(-1,forest,[...head,...tail],.105,0,shade);
  side(-1,olive,[...head,[1.35,2.33],[.74,2.01],[.78,1.65],[.21,1.33]],.03,.013);
  // Tear lips and dark burn fronts share the silhouette of the broken armour.
  for (const [cut,dir] of [[fCut,1],[rCut,-1]]) {
    for(let i=1;i<cut.length;i++) {
      const a=cut[i-1],b=cut[i];
      side(1,i%3?soot:carbon,[a,b,[b[0]+dir*.13,b[1]],[a[0]+dir*.13,a[1]]],.016,.023);
      side(1,i%4?rust:edge,[a,b,[b[0]+dir*.042,b[1]],[a[0]+dir*.023,a[1]]],.015,.03);
    }
  }
  for(const s of [-1,1]){
    // Wheel arch lips and the crumpled remains of the right mudguard.
    const segments = s===1 ? [[3.32,1.6],[1.57,.27],[-1.82,-3.19]] : [[3.32,1.6],[1.57,.05],[.02,-1.54],[-1.57,-3.19]];
    for(const [a,b] of segments){
      const l=a-b;
      box(shade,1.433*s,1.326,(a+b)/2,.214,.098,l);
      box(s===1&&a<0?iron:olive,1.54*s,1.332,(a+b)/2,.064,.129,l-.029);
      box(sun,1.551*s,1.392,(a+b)/2,.053,.024,l-.039);
      for(const z of [a-.091,b+.091]) shaft(iron,[s*1.56,1.33,z],[s*1.589,1.33,z],.023,6);
    }
    onSide(s,shade,1.79,1.813,.98,.424,.061,.069,steel);
    onSide(s,olive,1.79,1.812,.913,.382,.076);
    onSide(s,black,1.82,1.843,.689,.197,.095,.045);
    onSide(s,glass,1.82,1.842,.595,.131,.102,.019);
    onSide(s,forest,1.82,1.965,.751,.061,.147,.08);
    for(const z of [1.404,2.16]) for(const y of [1.706,1.931]) bolt(edge,s,z,y,.1,.016);
    for(const z of [2.65,2.897]) onSide(s,shade,z,1.51,.142,.227,.04);
    onSide(s,steel,2.996,1.548,.195,.134,.056);
    onSide(s,s>0?amber:red,2.996,1.548,.134,.071,.076);
    // Faded recognition bands.
    for(const z of [2.255,2.47]) side(s,chalk,[[z,1.411],[z+.11,1.411],[z+.293,1.846],[z+.174,1.846]],.011,.024);
    onSide(s,shade,-2.739,1.798,.648,.624,.057,.08);
    onSide(s,olive,-2.739,1.795,.584,.56,.074);
    onSide(s,black,-2.739,1.906,.466,.179,.085);
    for(let i=0;i<3;i++) onSide(s,iron,-2.739,1.84+.052*i,.434,.021,.115,.035);
    for(const z of [-2.959,-2.52]) bolt(edge,s,z,1.595,.099);
    for(const z of [-2.9,-2.599]) onSide(s,shade,z,1.71,.04,.075,.143,.094);
    shaft(iron,[s*1.514,1.715,-2.915],[s*1.514,1.715,-2.584],.025);
    onSide(s,black,-3.087,1.477,.149,.147,.056);
    onSide(s,red,-3.087,1.477,.11,.09,.073);
  }
  strut(iron,[1.536,1.33,.41],[1.663,1.013,-.226],.093,.133);
  strut(olive,[1.552,1.405,.41],[1.682,1.073,-.226],.116,.041);
  strut(rust,[1.528,1.333,-1.889],[1.399,1.222,-1.464],.101,.092);
  // Torn plate peeled back from the troop bay, with flaking paint.
  function flap(m,ptr,off=0) {
    slab(m,ptr.map(([z,y])=>[width(y)+.52*(z+2.13)+off,y,z]),[-.055,0,0],rust);
  }
  flap(ash,[[-2.171,2.02],[-1.683,2.181],[-1.843,2.017],[-1.448,1.946],[-1.525,1.866],[-1.326,1.739],[-1.638,1.722],[-1.562,1.617],[-1.873,1.526],[-2.151,1.64]]);
  flap(olive,[[-2.15,1.997],[-1.897,2.09],[-1.998,1.965],[-1.675,1.917],[-1.815,1.788],[-1.649,1.722],[-1.9,1.579],[-2.14,1.65]],.009);
  flap(sun,[[-2.103,1.951],[-1.864,1.893],[-1.85,1.872],[-2.109,1.907]],.019);

  part('Scorched passenger bay');
  box(soot,0,1.736,.334,2.438,.815,.095);
  box(carbon,0,1.813,-2.089,2.34,.926,.138);
  box(soot,0,1.373,-.828,2.149,.074,2.21);
  for (let i=0;i<7;i++) box(ash,-.019,1.416,-1.842+i*.301,2.129,.018,.05);
  for (let i=0;i<3;i++) {
    const z=-1.641+i*.66;
    const y=i===1?1.68:1.93;
    const r=i===1?-.89:.22;
    box(steel,-.779,1.55,z,.406,.264,.482);
    box(carbon,-.729,1.676,z,.493,.107,.537);
    box(black,-.934,y,z,.132,.463,.508,[0,0,r]);
    box(i===2?sand:ash,-.846,y+.014,z,.058,.374,.454,[0,0,r]);
    for (const d of [-.229,.229]) shaft(iron,[-.924,1.568,z+d],[-1.072,2.129,z+d],.028,6);
    shaft(ash,[-1.07,2.12,z-.23],[-1.07,2.12,z+.23],.024);
  }
  box(steel,.596,1.505,-1.655,.52,.248,.43,[0,.17,0]);
  box(soot,.579,1.644,-1.66,.538,.06,.447,[0,.17,0]);
  for(let i=0;i<3;i++){
    const z=-1.71+i*.1;
    box(ash,.586,1.674,z,.335,.027,.038,[0,.17,0]);
  }
  strut(iron,[1.22,1.386,.108],[-.47,1.613,-1.439],.061,.086);
  strut(rust,[.446,1.44,-1.996],[.828,1.512,-.672],.114,.049);
  hose(ochre,[[1.311,1.461,.203],[1.115,1.61,-.183],[1.061,1.53,-.426],[1.403,1.277,-.606],[1.485,.864,-.288]],.016);
  hose(black,[[1.05,1.424,-2.12],[1.433,1.428,-1.731],[1.597,1.119,-1.41],[1.68,.924,-1.615]],.025);
  for(const z of [-2.015,.291]) {
    box(soot,-.531,1.826,z,.176,.832,.134);
    box(steel,-.591,2.177,z,1.201,.113,.121);
  }
  // Opposite side carried a run of stowage bins and a shielded exhaust.
  part('Port panniers and burnt exhaust');
  for(let i=0;i<3;i++){
    const z=.684-.99*i;
    onSide(-1,shade,z,1.786,.966,.706,.098,.131);
    onSide(-1,i===2?forest:olive,z,1.778,.887,.622,.134,.054);
    onSide(-1,i===2?olive:sun,z,2.036,.863,.094,.189,.082);
    for(const k of [-1,1]){
      const a=z+.294*k;
      onSide(-1,shade,a,1.744,.091,.531,.157,.045);
      onSide(-1,iron,a,1.922,.104,.142,.207,.061);
      bolt(edge,-1,a,1.955,.227);
    }
  }
  shaft(soot,[-1.217,2.202,-2.725],[-1.217,2.202,-.362],.118,12);
  shaft(iron,[-1.217,2.202,-2.567],[-1.217,2.202,-.735],.149,12);
  for(const z of [-2.44,-1.655,-.842]) shaft(steel,[-1.217,2.202,z-.059],[-1.217,2.202,z+.059],.164,12);
  shaft(black,[-1.217,2.202,-2.732],[-1.217,2.202,-2.717],.089,12);
  for(let i=0;i<12;i++){
    const z=-2.308+i*.117;
    box(soot,-1.362,2.226,z,.01,.039,.073);
  }

  part('Sloping bow and viewing ports');
  const bow=(y)=>3.38-(y-1.33)*.34/.45;
  const hood=(y)=>3.04-(y-1.78)*.61/.145;
  const cab=(y)=>2.43-(y-1.925)*.63/.405;
  const chin=y=>3.38+(y-1.33)*.37/.68;
  const rear=y=>-3.24+(y-1.33)*.12;
  const plate=(fn,m,xy,d=.043,off=0,rim=m)=>{
    const k=fn===rear?-1:1;
    slab(m,xy.map(([x,y])=>[x,y,fn(y)+off*k]),[0,0,-k*d],rim);
  };
  const panel=(fn,m,x,y,w,h,off=.03,d=.04,rim=m,c=.035)=>{
    const a=w/2,b=h/2,k=Math.min(a*.43,b*.5,c);
    plate(fn,m,[[x-a+k,y-b],[x+a-k,y-b],[x+a,y-b+k],[x+a,y+b-k],[x+a-k,y+b],[x-a+k,y+b],[x-a,y+b-k],[x-a,y-b+k]],d,off,rim);
  };
  for(const [fn,m,lo,hi] of [[bow,olive,1.33,1.78],[hood,sun,1.78,1.925],[cab,olive,1.925,2.33]]){
    const a=width(lo),b=width(hi);
    plate(fn,m,[[-a,lo],[a,lo],[b,hi],[-b,hi]],.09,0,shade);
  }
  plate(chin,forest,[[-.96,.65],[.96,.65],[1.51,1.33],[-1.51,1.33]],.092);
  panel(chin,shade,0,.984,1.712,.48,.038,.051,steel);
  for(const x of [-.63,-.32,0,.32,.63]) panel(chin,olive,x,.979,.064,.399,.063,.044);
  panel(bow,shade,0,1.535,1.677,.333,.049,.074,steel);
  panel(bow,sun,0,1.535,1.58,.267,.062,.032,olive);
  for(let i=0;i<6;i++) panel(bow,forest,-.651+i*.26,1.536,.068,.181,.09,.044);
  for(const s of [-1,1]){
    const x=.555*s;
    panel(cab,shade,x,2.118,1.006,.333,.042,.067,steel,.06);
    panel(cab,black,x,2.111,.911,.264,.067,.043,steel,.054);
    panel(cab,glass,x,2.111,.837,.21,.074,.026,black,.043);
    plate(cab,steel,[[x-.416,2.08],[x-.228,2.212],[x-.048,2.212],[x-.325,2.006],[x-.381,2.019]],.014,.081);
    panel(cab,forest,x,2.269,1.002,.072,.16,.142,olive,.017);
    for(const d of [-1,1]) {
      const u=x+.364*d;
      box(iron,u,2.301,1.99,.151,.068,.096);
      shaft(steel,[u-.087,2.328,1.991],[u+.087,2.328,1.991],.033);
    }
    // Lifting eyes either side of the short engine deck.
    for(const z of [2.616,2.847]){
      const y=1.78+(3.04-z)*.145/.61;
      box(steel,s*1.103,y+.035,z,.081,.092,.053);
    }
    strut(iron,[s*1.103,1.967,2.591],[s*1.103,1.902,2.87],.048);
    panel(hood,forest,s*.555,1.853,.877,.103,.038,.055);
    for(let i=0;i<6;i++) panel(hood,shade,s*(.224+.131*i),1.854,.078,.076,.065);
    // Bent steel headlamp cages, only one lens intact.
    const X=s*1.104;
    panel(bow,shade,X,1.55,.477,.334,.043,.066);
    shaft(steel,[X,1.551,3.139],[X,1.551,3.371],.134,12);
    shaft(iron,[X,1.551,3.36],[X,1.551,3.389],.125,12,.111);
    shaft(s>0?chalk:black,[X,1.551,3.383],[X,1.551,3.397],.093,12);
    shaft(amber,[X+s*.184,1.54,3.177],[X+s*.184,1.54,3.326],.053,8);
    for(const d of [-1,1]){
      const u=X+d*.161;
      strut(steel,[u,1.356,3.382],[u,1.696,3.427],.035);
      strut(steel,[u,1.696,3.427],[u,1.755,3.04],.035);
    }
    box(steel,X,1.693,3.42,.347,.033,.034);
    box(steel,X,1.411,3.403,.347,.033,.034);
    box(iron,X,1.558,3.418,.34,.019,.023,[0,0,s<0?.28:0]);
    box(shade,s*.94,1.27,3.359,.298,.153,.234);
    box(iron,s*.94,1.268,3.476,.13,.119,.16);
    hose(rust,[[s*.94-.077,1.247,3.499],[s*.94-.115,1.134,3.55],[s*.94,1.064,3.566],[s*.94+.115,1.134,3.55],[s*.94+.077,1.247,3.499]],.032,10);
  }
  for(const [x,y] of [[.208,2.017],[.257,2.214],[.681,2.213],[.917,2.128],[.735,2.008],[.482,2.008]]) {
    const mx=.473+(x-.473)*.47,my=2.095+(y-2.095)*.56+.011;
    plate(cab,glint,[[.457,2.101],[mx-.008,my],[x,y],[mx+.009,my],[.492,2.098]],.007,.09);
  }
  plate(cab,black,[[.394,2.099],[.447,2.122],[.548,2.11],[.508,2.07],[.422,2.076]],.013,.096);
  for(const x of [-1.271,-.711,-.14,.14,.711,1.271]) shaft(iron,[x,1.328,3.36],[x,1.328,3.419],.026,6);
  box(steel,0,1.321,3.377,2.817,.066,.061);

  part('Fold-down troop ramp');
  plate(rear,forest,[[-1.51,1.33],[1.51,1.33],[1.15,2.33],[-1.15,2.33]],.086);
  plate(rear,shade,[[-.928,.432],[.928,.432],[1.508,1.33],[-1.508,1.33]],.293);
  panel(rear,steel,0,1.416,1.783,1.687,.031,.068,black,.128);
  panel(rear,olive,0,1.423,1.663,1.589,.055,.034,forest,.107);
  panel(rear,shade,.052,1.496,1.229,1.409,.077,.044,iron,.08);
  panel(rear,forest,.052,1.496,1.159,1.337,.098,.039,shade,.085);
  panel(rear,olive,.052,1.496,1.073,1.243,.119,.031,shade,.08);
  panel(rear,black,.052,1.825,.64,.24,.135,.034);
  panel(rear,glass,.052,1.825,.534,.152,.145,.027);
  panel(rear,shade,.052,1.964,.672,.057,.21,.092);
  panel(rear,steel,.366,1.441,.154,.169,.161,.046);
  panel(rear,iron,.275,1.437,.249,.05,.21,.064);
  for(const s of [-1,1]){
    for(const y of [.927,1.506,2.026]) {
      panel(rear,shade,s*.734,y,.099,.116,.114,.064);
      panel(rear,iron,s*.734,y,.033,.043,.14);
    }
    panel(rear,steel,s*1.094,1.55,.315,.343,.077,.103);
    panel(rear,red,s*1.094,1.615,.223,.114,.099,.036);
    panel(rear,amber,s*1.094,1.477,.23,.057,.101,.041);
    for(const y of [1.909,2.068]) box(steel,s*.992,y,rear(y)-.034,.069,.048,.136);
    strut(iron,[s*.992,1.889,rear(1.889)-.09],[s*.992,2.092,rear(2.092)-.09],.032);
    box(shade,s*.614,.561,-3.397,.331,.223,.15);
    shaft(iron,[s*.614-.21,.594,-3.477],[s*.614+.21,.594,-3.477],.077,10);
    box(rubber,s*1.259,.937,-3.046,.47,.665,.062,[.093,0,s*.042]);
    box(iron,s*1.259,1.19,-3.074,.454,.061,.045);
  }
  for(const y of [1.026,1.67]) panel(rear,iron,-.516,y,.214,.102,.168,.09);
  for(const y of [.766,.909])panel(rear,shade,0,y,1.288,.044,.128,.076);

  part('Ruptured roof deck');
  const tornRoof=[[1.151,.46],[.893,.26],[.724,.55],[.279,.217],[.222,.381],[-.12,.174],[-.372,.266],[-.63,-.096],[-.751,-.473],[-.64,-.877],[-.81,-1.085],[-.726,-1.446],[-.932,-1.47],[-.704,-1.848],[-.507,-2.062],[-.181,-1.914],[.038,-2.103],[.379,-1.79],[.495,-1.991],[.667,-1.912],[.782,-2.129],[1.152,-1.91]];
  roof(ash,2.331,[[-1.15,1.802],[1.15,1.802],...tornRoof,[1.15,-3.124],[-1.15,-3.124]],.097,rust);
  roof(olive,2.345,[[-1.142,1.8],[1.148,1.8],[1.148,.645],[.942,.436],[.731,.659],[.455,.51],[.353,.582],[-.082,.341],[-.43,.458],[-.791,.117],[-.982,-.485],[-.898,-.651],[-1.028,-1.224],[-1.142,-1.271]],.034);
  roof(forest,2.345,[[-1.146,-3.118],[1.148,-3.118],[1.148,-2.176],[.802,-2.311],[.725,-2.076],[.488,-2.191],[.346,-1.996],[.163,-2.227],[-.427,-2.184],[-.37,-2.272],[-1.146,-1.974]],.04);
  for (let i=1;i<tornRoof.length;i++) {
    const a=tornRoof[i-1],b=tornRoof[i],dir=i<8?.08:i>13?-.085:0;
    const offset=pt=>[pt[0]+(i<8||i>13?0:-.093),pt[1]+dir];
    roof(i%3?soot:rust,2.349,[a,b,offset(b),offset(a)],.02);
  }
  function peel(m,poly,off=0) {
    slab(m,poly.map(([x,z])=>[x,2.342+1.26*(z+2.083)+off,z]),[0,-.06,.027],rust);
  }
  peel(ash,[[-.83,-2.09],[.09,-2.1],[.194,-1.834],[-.014,-1.896],[-.141,-1.581],[-.29,-1.773],[-.487,-1.458],[-.561,-1.688],[-.779,-1.621]]);
  peel(olive,[[-.776,-2.081],[.046,-2.087],[.102,-1.878],[-.052,-1.923],[-.164,-1.687],[-.264,-1.864],[-.469,-1.633],[-.51,-1.78],[-.742,-1.755]],.017);
  peel(forest,[[-.656,-2.079],[-.542,-2.079],[-.129,-1.84],[-.169,-1.744]],.034);
  strut(iron,[-.819,2.341,-2.078],[-.793,2.977,-1.581],.061,.039);
  strut(ash,[-.793,2.977,-1.581],[-.648,3.106,-1.357],.054,.032);
  slab(soot,[[.445,2.328,-2.03],[1.142,2.31,-1.981],[1.481,2.571,-1.954],[1.227,2.726,-1.818],[.988,2.632,-1.84],[.892,2.931,-1.696],[.639,2.51,-1.889]],[0,-.038,-.052],rust);
  slab(olive,[[.692,2.386,-2.03],[1.14,2.347,-2.017],[1.366,2.537,-1.977],[1.17,2.678,-1.889],[.951,2.572,-1.916],[.88,2.784,-1.804]],[0,-.041,.081],ash);
  // Rear deck louvers, tool clamps and a bent whip.
  box(shade,.448,2.363,-2.674,1.115,.068,.662);
  box(black,.448,2.406,-2.674,1.017,.032,.567);
  for(let i=0;i<9;i++) box(olive,.012+i*.108,2.438,-2.674,.064,.067,.54,[0,0,-.31]);
  box(iron,.448,2.483,-2.68,1.032,.029,.031);
  box(olive,-.599,2.371,-2.652,.842,.073,.693);
  for(const z of [-2.514,-2.866]) shaft(iron,[-.88,2.452,z],[-.341,2.452,z],.038);
  for (const x of [-.846,-.394]) box(shade,x,2.452,-2.693,.078,.084,.503);
  shaft(shade,[-1,2.301,-.198],[-1,2.512,-.198],.085,8,.064);
  shaft(steel,[-1,2.493,-.198],[-1.149,3.028,-.446],.027,8,.019);
  shaft(steel,[-1.148,3.026,-.446],[-1.31,3.134,-.951],.021,8,.011);
  for (const z of [1.677,.868]) for (const s of [-1,1]){
    box(shade,s*.974,2.356,z,.101,.112,.069);
  }
  for (const s of [-1,1]) shaft(iron,[s*.972,2.41,.818],[s*.972,2.41,1.728],.025);
  box(shade,.746,2.36,1.121,.295,.086,.571);
  box(olive,.75,2.413,1.121,.211,.058,.511);
  for(let i=0;i<3;i++)box(ash,.75,2.454,.968+i*.152,.159,.029,.047);

  part('Seized cupola',frame.clone().multiply(new T.Matrix4().makeTranslation(-.221,2.337,1.049)).multiply(new T.Matrix4().makeRotationY(.29)));
  const ring=(m,y1,y2,r1,r2,n=12)=>shaft(m,[0,y1,0],[0,y2,0],r1,n,r2);
  ring(steel,-.041,.067,.679,.679,16);
  ring(shade,.067,.126,.631,.624,16);
  ring(forest,.126,.251,.624,.67,10);
  ring(olive,.251,.539,.67,.472,10);
  ring(sun,.539,.576,.482,.461,10);
  ring(shade,.576,.634,.327,.36);
  ring(black,.634,.646,.287,.278);
  for(let i=0;i<10;i++) {
    const a=i*tau/10+pi/10;
    shaft(iron,[.61*Math.sin(a),.068,.61*Math.cos(a)],[.61*Math.sin(a),.091,.61*Math.cos(a)],.022,6);
    if(i===0||i===9)continue;
    box(shade,.577*Math.sin(a),.369,.577*Math.cos(a),.236,.138,.071,[-.571,a,0,'YXZ']);
    box(black,.604*Math.sin(a),.378,.604*Math.cos(a),.176,.066,.054,[-.571,a,0,'YXZ']);
  }
  // Buckled pintle and a drooping, truncated autocannon.
  box(steel,0,.319,.596,.429,.366,.339);
  box(olive,0,.329,.751,.377,.294,.128,[.121,0,0]);
  shaft(steel,[0,.335,.745],[0,.256,1.118],.134,10,.116);
  shaft(iron,[0,.267,1.071],[0,.226,1.24],.127,10,.118);
  shaft(steel,[0,.243,1.196],[0,.123,1.738],.076,10,.061);
  shaft(soot,[0,.135,1.685],[.014,.058,1.921],.089,10,.083);
  shaft(black,[.014,.06,1.918],[.015,.056,1.929],.061,10);
  for(const s of [-1,1]) {
    shaft(iron,[s*.17,.327,.623],[s*.239,.327,.623],.101,8);
    shaft(shade,[s*.232,.327,.623],[s*.249,.327,.623],.066,6);
  }
  // Ripped-open hatch and locking handgrip.
  shaft(iron,[-.224,.662,-.269],[.224,.662,-.269],.051,8);
  shaft(olive,[0,.898,-.196],[0,.948,-.294],.322,10,.304);
  shaft(soot,[0,.907,-.202],[0,.887,-.156],.253,10);
  for(const x of [-.114,.114]) box(iron,x,.953,-.096,.044,.056,.164,[.41,0,0]);
  shaft(iron,[-.135,.93,-.034],[.135,.93,-.034],.023);
  box(steel,-.446,.553,.143,.163,.203,.259);
  box(olive,-.446,.672,.132,.181,.047,.295);
  box(glass,-.446,.576,.277,.111,.071,.038);

  part('Spall, charring and shrapnel scars');
  function scar(z,y,size,s,d) {
    const contour=[[1,0],[.33,.21],[.41,.78],[-.08,.46],[-.89,.63],[-.57,.06],[-.86,-.39],[-.31,-.37],[.17,-1],[.24,-.38],[.69,-.5],[.46,-.16]];
    const spot=[[.08,.71],[-.59,.42],[-.87,-.28],[-.06,-.81],[.67,-.48],[.88,.27]];
    for(const [m,outline,a,o] of [[soot,contour,1,.005],[rust,spot,.48,.009],[black,spot,.351,.014]]){
      const pts=outline.map(([u,v])=>[z+size*a*u,y+size*a*v]);
      if(s)side(s,m,pts,.008,d+o);
      else plate(rear,m,pts,.008,d+o);
    }
  }
  for(const [a,b,r] of [[1.034,1.817,.175],[1.212,1.731,.056],[1.106,2.033,.077],[.88,1.697,.051]])scar(a,b,r,1,.019);
  for(const [a,b,r] of [[-1.223,1.745,.159],[-1.393,1.653,.054],[-1.168,1.569,.04],[.68,1.612,.079],[.553,1.728,.047]])scar(a,b,r,-1,.134);
  scar(-.169,1.329,.159,0,.119);
  scar(-.262,1.523,.068,0,.119);
  scar(.058,1.385,.048,0,.119);
  for(const [z,y,a,d,s] of [[1.91,1.48,.304,.013,1],[1.69,1.453,.218,.013,1],[1.49,2.137,.224,.019,1],[-2.69,1.558,.185,.074,1],[.594,1.823,.147,.134,-1],[-.47,1.663,.18,.134,-1],[-.403,1.748,.23,.134,-1],[2.257,1.568,.158,.013,-1]]){
    side(s,iron,[[z-a,y],[z-.04,y+.036],[z+a,y+.049],[z-.06,y+.011]],.012,d+.004);
    side(s,edge,[[z-a*.76,y+.01],[z-.024,y+.042],[z+.023,y+.042]],.007,d+.008);
  }
  // A soot plume radiates from the breached floor. Shards sit among the ribs.
  roof(carbon,1.413,[[1.067,.094],[.579,-.168],[.119,.03],[-.456,-.558],[-.766,-.478],[-.483,-.936],[-.958,-1.501],[-.432,-1.31],[-.215,-1.868],[.45,-1.439],[.961,-1.978],[.774,-1.263],[1.031,-1.419],[.891,-.907],[1.174,-.697],[.978,-.521]],.01);
  for(let i=0;i<17;i++){
    const x=.194+.61*Math.cos(i*24.7),z=-.11-i*.098;
    const d=.039+.078*Math.abs(Math.cos(12*i));
    roof([ash,soot,iron,rust][i%4],1.433+i*.0007,[[x-d,z-.053],[x+d,z-.026],[x-d*.17,z+d]],.039);
  }
  hose(soot,[[-.698,2.28,-.205],[-.61,1.846,-.658],[-.81,1.9,-1.185],[-.774,2.302,-1.724]],.021);
  shaft(ash,[.41,1.417,-1.315],[.618,1.467,-.804],.044,6);
  strut(rust,[-.139,1.42,-.387],[.203,1.457,-.647],.079,.048);
  roof(soot,2.351,[[.096,-2.152],[.353,-2.408],[.481,-2.272],[.782,-2.358],[.959,-2.231],[1.14,-2.211],[1.149,-2.01],[.778,-2.167],[.692,-1.998],[.471,-2.053],[.413,-1.898]],.019);
  finish();
  const mid=new T.Box3().setFromObject(root,true).getCenter(V());
  for(const p of root.children)p.position.set(-mid.x,0,-mid.z);
  return root;
}
