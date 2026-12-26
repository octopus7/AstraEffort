import * as THREE from 'three';

// 붉은 양귀비. One branching field poppy. The stem foot is at XZ 0,0 on the soil.
export const view = [.33,.32,1];
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const {sin,cos,pow,abs,PI} = Math, TAU = PI*2;
const clamp = x=>Math.min(1,Math.max(0,x));
const blend = (a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp(t));

export function createProp() {
  const plant = new THREE.Group();
  plant.name = '붉은 양귀비';
  function batch(name,roughness) {
    return {name,roughness,p:[],uv:[],c:[],ix:[]};
  }
  const foliage = batch('Poppy stalks and lobed sage leaves',.8);
  const silk = batch('Tissue-thin vermilion petals',.87);
  const seed = batch('Indigo pollen and pistil',.69);
  function grid(b,n,m,sample) {
    const base = b.p.length/3;
    for (let j=0;j<=m;++j) for (let i=0;i<=n;++i) {
      const [p,c] = sample(i/n,j/m,i,j);
      b.p.push(p.x,p.y,p.z);
      b.uv.push(i/n,j/m);
      b.c.push(c.r,c.g,c.b);
      if (i && j) {
        const d = base+j*(n+1)+i, a = d-n-2;
        b.ix.push(a,a+1,d-1,a+1,d,d-1);
      }
    }
  }
  const local = (p,x,y,z)=>(a,b,c)=>p.clone().addScaledVector(x,a)
    .addScaledVector(y,b).addScaledVector(z,c);
  function axes(dir) {
    const x = V(0,0,1).cross(dir);
    if (x.lengthSq()<.001) x.copy(V(0,1,0).cross(dir));
    x.normalize();
    return [x,dir.clone().cross(x),dir];
  }
  function stalk(points,start,end,steps=12,n=7) {
    const curve = new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    const frame = curve.computeFrenetFrames(steps,false);
    grid(foliage,n,steps,(u,v,i,j)=>{
      const a = TAU*u, r = start+(end-start)*v;
      const p = curve.getPointAt(v).addScaledVector(frame.normals[j],r*cos(a))
        .addScaledVector(frame.binormals[j],r*sin(a));
      if (v===0 && points[0][1]===0) p.y=0;
      const col = blend(0x3d672b,0xbccd58,.16+.49*v+.21*sin(a+v));
      return [p,col];
    });
    return curve;
  }
  const stem = stalk([[0,0,0],[-.006,.095,.008],[.028,.246,-.011],
    [.034,.349,-.021],[.011,.43,-.013],[.021,.478,.005]],.0059,.00315,18);
  const branch = stalk([[.012,.169,-.003],[-.034,.236,.006],[-.068,.29,.022],
    [-.092,.33,.059],[-.111,.351,.076]],.0042,.0027,12,6);
  const hood = stalk([[.023,.218,-.009],[.099,.302,.001],[.115,.367,.021],
    [.134,.405,.032],[.165,.407,.044],[.177,.386,.049]],.00335,.0022,28,6);

  // The outer two petals wrap low; the inner pair curl up past their edges.
  function flower(center,normal,radius,phase,detail) {
    const z = normal.normalize(), x = V(0,1,0).cross(z).normalize();
    const y = z.clone().cross(x);
    const frame = local(center,x,y,z);
    const at = (r,a,h)=>frame(radius*r*cos(a),radius*r*sin(a),radius*h);
    for (let k=0;k<4;++k) {
      const inner = k%2, angle = phase + k*PI*.5 + .055*sin(7*k);
      const wide = inner ? .995:1.16, size = 1+.05*sin(2*k+phase)-.061*inner;
      const rows = [0,.145,.244,.314,.375,.46,.58,.74,.90,1];
      grid(silk,detail?23:17,rows.length-1,(u,v,i,j)=>{
        const t = rows[j], w = 1-2*u;
        const a = angle + w*wide*(1.02-.095*t) + .067*sin(3.5*t+k);
        const lip = pow(t,5);
        const crinkle = sin(17*w+4*k+2.2*t)+.44*cos(31*w-2*t+k);
        const cut = .053*sin(6*w+k*3)+.025*sin(16*w+phase*9)+.023*cos(29*w+k);
        const r = .044 + size*t*(1-.285*pow(w,4)-.038*w) + cut*lip;
        const h = .013 + (.25+.204*inner)*t + .16*sin(PI*t)*t +
          t*(.088*cos(4.2*w+phase+k)+.039*crinkle) +
          lip*(.089*sin(8*w+2*k)+.052*cos(16*w+1.5*k)) + .11*w*w*inner*t;
        const spot = t+.186*w*w+.023*sin(w*12+k);
        const col = blend(0x230d21,0x41112e,.45+.38*crinkle);
        col.lerp(new THREE.Color(0xb50312),clamp((spot-.333)*12));
        col.lerp(new THREE.Color(0xf70d08),clamp((t-.422)*2.69));
        col.lerp(new THREE.Color(0xff5931),clamp((t-.69)*1.87+.094*crinkle));
        col.multiplyScalar(.915+.085*crinkle+.103*cos(5*w+phase)+.07*inner);
        return [at(r,a,h),col];
      });
    }

    // Receptacle, ribbed seed capsule and the little radial stigmatic disc.
    const ribs = detail?11:9;
    const pod = [[.029,-.135,0x527733],[.082,-.061,0x769435],[.092,.01,0x29472b],
      [.071,.052,0x404533],[.102,.144,0x7f983c],[.094,.204,0x94a943],
      [.136,.218,0xc1b653],[.069,.242,0xa27430],[.002,.247,0xa17a38]];
    grid(seed,2*ribs,pod.length-1,(u,v,i,j)=>{
      const [r,h,c] = pod[j], groove = i%2 && j>=4;
      return [at(r*(groove?.77:1),u*TAU,h-(groove?.012:0)),
        new THREE.Color(c).multiplyScalar(groove?.57:1.12)];
    });
    const stamenCount = detail?26:19;
    for (let i=0;i<stamenCount;++i) {
      const a = TAU*i/stamenCount+.041*sin(i*7);
      const r = .216+.04*sin(i*4.7)+.02*cos(i*7), h = .164+.042*sin(i*7.5);
      const tip = at(r,a,h);
      grid(seed,3,2,(u,v)=>{
        const t = v*v, d = .0105-.003*v;
        const p = at(.09+(r-.09)*v,a+.2*(1-v),.048+(h-.048)*(.42*t+.58*v));
        p.addScaledVector(x,radius*d*cos(u*TAU)).addScaledVector(y,radius*d*sin(u*TAU));
        return [p,blend(0x311027,0x492944,v)];
      });
      grid(seed,5,3,(u,v)=>{
        const w = .032*sin(.02+v*3.1)*radius, b = TAU*u;
        const p = tip.clone().addScaledVector(x,w*cos(b)).addScaledVector(y,w*sin(b))
          .addScaledVector(z,radius*.093*(v-.42));
        return [p,blend(0x191027,0x63526b,v*v)];
      });
    }
  }
  flower(stem.getPoint(1),V(.18,.62,.81),.103,.82,true);
  flower(branch.getPoint(1),V(-.49,.68,.70),.075,1.15,false);

  // Downturned bud. A seam between the two sepals reveals a fold of scarlet.
  const bud = hood.getPoint(1), budAxis = V(.25,-1,.12).normalize();
  const budFrame = local(bud,...axes(budAxis));
  const cap = [[.002,0],[.009,.005],[.014,.014],[.015,.026],[.011,.037],
    [.006,.043],[.0004,.047]];
  grid(foliage,16,cap.length-1,(u,v,i,j)=>{
    const [r,h] = cap[j], a = u*TAU;
    const seam = Math.abs(sin(a-PI*.5));
    const p = budFrame(r*cos(a),r*sin(a),h);
    const c = blend(0x4b772f,0xcbd765,.23+.54*v+.14*sin(3*a)-.08*cos(8*a));
    if (seam<.01 && j>2) c.setHex(0xf5411e);
    return [p,c];
  });
  for (let k=0;k<39;++k) {
    const j = 1+k%4, [r,h] = cap[j], a = k*2.395;
    grid(foliage,1,1,(u,v)=>{
      const b = a+(u-.5)*(.08-.075*v), d = r+v*.0029;
      return [budFrame(d*cos(b),d*sin(b),h+.002*v),blend(0x779849,0xdae998,v)];
    });
  }

  // Alternate cusps along a folded blade form the deeply cut poppy leaves.
  function leaf(root,angle,length,rise,drop,width,twist,index) {
    const dir = V(cos(angle),0,sin(angle)), side = V(sin(angle),0,-cos(angle));
    const center = t=>root.clone().addScaledVector(dir,t*length)
      .addScaledVector(side,sin(PI*t)*twist)
      .addScaledVector(V(0,1,0),rise*t - drop*t*t);
    const sections = [.025,.09,.31,.22,.66,.32,.84,.38,1,.43,.85,.36,.73,.33,.58,.26,.37,.02];
    grid(foliage,4,sections.length-1,(u,t,i,j)=>{
      const bend = .32*sin(3*t+index*3.8);
      const q = [-1,-.075,0,.075,1][i];
      const w = width*sections[j]*(1+.16*q*sin(index+.75*j));
      const p = center(t).addScaledVector(side,q*w)
        .addScaledVector(dir,abs(q)*w*(.69-.19*t));
      p.y += w*(.32*abs(q)+q*bend) + (i===2?.00085:0);
      const c = blend(0x1c4932,0x739f3a,.10+.70*t+.15*cos(index*2.3)+.05*q);
      if (i===2) c.lerp(new THREE.Color(0xb0c352),.66);
      if (abs(q)===1) c.multiplyScalar(1.14);
      return [p,c];
    });
  }
  for (let i=0;i<7;++i) {
    const a = 2.399*i+.43;
    leaf(stem.getPoint(.048+.018*i),a,.142+.039*sin(i*5),.156+.021*cos(4*i),
      .145+.029*sin(i*3),.033+.007*cos(i*3),.022*cos(i*5),i);
  }
  leaf(stem.getPoint(.24),3.52,.104,.142,.055,.023,-.02,7);
  leaf(stem.getPoint(.314),.67,.118,.146,.065,.022,.01,8);
  leaf(stem.getPoint(.50),4.82,.081,.089,.040,.017,-.008,9);
  leaf(stem.getPoint(.651),2.44,.065,.093,.023,.012,.014,10);
  leaf(branch.getPoint(.42),3.28,.079,.095,.057,.018,.012,11);
  leaf(hood.getPoint(.20),1.21,.094,.049,.073,.023,.004,12);
  for (const b of [foliage,silk,seed]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setIndex(b.ix);
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,
      side:THREE.DoubleSide,vertexColors:true});
    const mesh = new THREE.Mesh(g,m);
    mesh.name = b.name;
    plant.add(mesh);
  }
  return plant;
}
