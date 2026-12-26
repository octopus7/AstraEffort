import * as T from 'three';

export const view = [-.17, .26, 1];

// The common (1,1,1) diagonal of the three rails is vertical.
export function createProp() {
  const root = new T.Group();
  root.name = 'Salt-weathered steel hedgehog';
  const frame = new T.Group();
  frame.name = 'Tripod';
  root.add(frame);
  const V = (...xyz) => new T.Vector3(...xyz);
  const X = V(1,0,0), Y = V(0,1,0), Z = V(0,0,1);
  const up = V(1,1,1).normalize();
  const right = V(1,0,-1).normalize();
  const front = right.clone().cross(up);
  frame.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,front).transpose());
  let seed = 22771;
  const noise = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const choose = a => a[Math.floor(noise() * a.length)];
  const geom = (a,b,c) => (u,v,w) => V(
    u*a.x+v*b.x+w*c.x, u*a.y+v*b.y+w*c.y, u*a.z+v*b.z+w*c.z);
  const axis = (a,b) => geom(a,b,a.clone().cross(b));

  // Batch the faceted pieces by finish within each named part.
  const finish = (name, roughness, metalness) =>
    new T.MeshStandardMaterial({name, vertexColors:true, roughness, metalness});
  const mill = finish('Pitted hot-rolled steel', .72, .45);
  const stain = finish('Oxide scale and old enamel', .9, .09);
  const bare = finish('Exposed iron', .48, .68);
  const batches = new Map(), colors = new Map();
  let section;
  let patina=()=>1;
  const color = value => {
    if (!colors.has(value)) colors.set(value, new T.Color(value));
    return colors.get(value);
  };
  function triangle(a,b,c,tint,material) {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if (n.lengthSq() < 1e-19) return;
    const key = section+' / '+material.name;
    if (!batches.has(key)) batches.set(key,{material,p:[],uv:[],rgb:[]});
    const {p,uv,rgb} = batches.get(key), col=color(tint);
    const i = Math.abs(n.x), j = Math.abs(n.y), k = Math.abs(n.z);
    const u = i>=j && i>=k ? 'y' : 'x';
    const v = k>i && k>j ? 'y' : 'z';
    for (const q of [a,b,c]) {
      p.push(q.x,q.y,q.z);
      uv.push(.5 + q[u]*.4, .5 + q[v]*.4);
      const value=patina(q);
      rgb.push(col.r*value,col.g*value,col.b*value);
    }
  }
  const vec2 = points => points.map(p=>new T.Vector2(...p));
  const circle = (x,y,r,n=14) => Array.from({length:n},(_,i) => {
    const a = 2*Math.PI*i/n;
    return [x+r*Math.cos(a), y+r*Math.sin(a)];
  });
  const clipped = (x,y,w,h,d) => [
    [x-w+d,y-h],[x+w-d,y-h],[x+w,y-h+d],[x+w,y+h-d],
    [x+w-d,y+h],[x-w+d,y+h],[x-w,y+h-d],[x-w,y-h+d]];

  // Offsets and bevels are built into the profiles, including the broken ends.
  function plate(f,edge,lo,hi,b,face,rim,side,holes=[],material=mill) {
    const path = new T.Shape(vec2(edge));
    for(const hole of holes) path.holes.push(new T.Path(vec2(hole)));
    const g = new T.ExtrudeGeometry(path, {
      depth:hi-lo-2*b, bevelEnabled:b>0, bevelThickness:b, bevelSize:b,
      bevelSegments:1, steps:1
    });
    const pos = g.attributes.position;
    for(let j=0;j<pos.count;j+=3) {
      const pts = [j,j+1,j+2].map(i=>f(pos.getX(i),pos.getY(i),lo+b+pos.getZ(i)));
      const dz = Math.max(pos.getZ(j), pos.getZ(j+1), pos.getZ(j+2)) -
                 Math.min(pos.getZ(j), pos.getZ(j+1), pos.getZ(j+2));
      const tint = dz<.00001 ? face : dz<=b+.00001 ? rim : side;
      triangle(...pts,tint,material);
    }
    g.dispose();
  }
  function flake(f,z,points,tint,material=stain) {
    const loop=vec2(points);
    if(T.ShapeUtils.isClockWise(loop)) loop.reverse();
    const q=loop.map(pt=>f(pt.x,pt.y,z));
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(loop,[]))
      triangle(q[i],q[j],q[k],tint,material);
  }
  const oxides = [0x8e4f32,0xa45a36,0x663e2e,0x693e2e,0xc57c48,0x84442d];
  const scales = [0x9a603e,0x78452f,0x774334,0xb76c3f,0x694136];
  function weather(f,z,start,width,end,count,openings=[]) {
    for(const sign of [-1,1]) {
      for(let i=0;i<count;i++) {
        const x = start+(end-start)*(i+.14+noise()*.42)/count;
        const w = (.32+noise()*.54)*(end-start)/count;
        const depth = (.045+noise()**2*.36)*width;
        const pts = [[0,0],[.74,.001],[1,.11],[.74,.29],[.53,.18],[.46,.62],
                     [.28,.54],[.18,1],[.13,.47],[-.11,.26]];
        flake(f,z,pts.map(([a,b])=>[x+w*a,sign*(width-b*depth)]),choose(oxides));
      }
    }
    for(let i=0;i<count*2;i++) {
      const x=start+noise()*(end-start-.06), y=(noise()-.5)*width*1.74;
      const l=.002+noise()**2*.056, h=.0013+noise()**3*.005;
      if(openings.some(([u,v,r])=>Math.abs(x-u)<r+l+.01&&Math.abs(y-v)<r+h+.01)) continue;
      flake(f,z+.00035,[[x,y],[x+l*.29,y-h],[x+l,y+h*.4],[x+l*.21,y+h]],
        choose([0x8f9691,0xa6a597,0x3d3531,...oxides]),bare);
    }
  }
  function paintBand(f,z,x,w,tilt,tint) {
    const path=[];
    for(const side of [0,1]) {
      for(let j=0;j<=16;j++) {
        const u = (side?1:-1)*(1-j/8)*.115;
        const chip = noise()**5 * w*.33;
        path.push([x+tilt*u+(side?w-chip:chip),u]);
      }
    }
    flake(f,z,path,tint);
    for(let j=0;j<10;j++) {
      const u=noise()*.217-.11, t=x+tilt*u+noise()*w;
      const dx=.002+noise()*.014;
      flake(f,z+.00025,[[t,u],[t+dx,u-.003],[t+dx*1.45,u],[t+.002,u+.005]],
        choose([0x4f4b42,0x84563b,0xa36943,0x52392a]));
    }
  }

  // A rolled washer and a stepped mushroom head, with a dark seat underneath.
  function rivet(f,x,y,z,r) {
    const rings=[[r,0],[r,.16*r],[r*.79,.25*r],[r*.73,.47*r],[r*.46,.68*r]];
    const shades=[0x2b302d,0x9e8467,0x596161,0xa2947b];
    const layers=rings.map(([rad,h])=>circle(x,y,rad,10).map(([i,j])=>f(i,j,z+h)));
    const top=choose([0xb49e7d,0x998b76,0xb0a287,0xaa8560]);
    for(let i=0;i<10;i++) {
      const j=(i+1)%10;
      for(let a=0;a<layers.length-1;a++) {
        const b=layers[a], c=layers[a+1];
        triangle(b[i],b[j],c[i],shades[a],bare);
        triangle(c[i],b[j],c[j],shades[a],bare);
      }
      triangle(layers[4][i],layers[4][j],f(x,y,z+.68*r),top,bare);
    }
  }
  section='Central junction';
  plate(axis(X,Y),clipped(0,0,.137,.137,.013),-.144,.144,.005,0x414344,0x745241,0x563d32);
  for(const sign of [-1,1]) {
    const f=axis(X,Z.clone().multiplyScalar(-sign));
    section=sign<0?'Front cruciform gusset':'Rear cruciform gusset';
    plate(f,clipped(0,0,.442,.442,.348),.143,.18,.005,0x354448,0x93745b,0x76472e);
    plate(f,clipped(0,0,.174,.174,.037),.179,.213,.004,0x655344,0xb18b61,0x413933);
    for(const s of [-1,1]) {
      for(const h of [-1,1]) {
        rivet(f,.364*s,.062*h,.1797,.032);
        rivet(f,.062*s,.364*h,.1797,.032);
        rivet(f,.211*s,.211*h,.1797,.027);
      }
      for(const side of [-1,1]) {
        const t=.443*s, u=.056*side;
        flake(f,.1805,[[t,u],[t-.049*s,u-.009],[t-.024*s,u+.003],[t,u+.016]],
          choose(scales));
      }
    }
  }

  function rail(label,dir,across,start,index) {
    section=label;
    const normal = dir.clone().cross(across);
    // Darken the deep channel and the area underneath the lapping plates.
    patina = p => {
      const t=p.dot(dir), v=Math.abs(p.dot(normal)), w=Math.abs(p.dot(across));
      const inset=1-T.MathUtils.smoothstep(w,.016,.118);
      const shadow=T.MathUtils.smoothstep(v,.04,.103)*(1-T.MathUtils.smoothstep(v,.106,.143));
      const soot=T.MathUtils.smoothstep(t,start>.2?.215:.41,.725);
      return (.49+.63*soot)*(1-.62*inset*shadow);
    };
    const web=axis(dir,normal);
    const webProfile = [
      [start,-.111],[1.157,-.111],[1.157,-.052],[1.144,-.038],
      [1.15,-.027],[1.137,-.015],[1.159,.006],[1.159,.111],[start,.111]];
    const holes = [[.623,0,.05],[1.034,0,.039]];
    plate(web,webProfile,-.017,.017,.003,0x59493d,0xb27e50,0x654333,
      holes.map(([x,y,r])=>circle(x,y,r)));
    for(const s of [-1,1]) {
      const wFrame = axis(dir,normal.clone().multiplyScalar(s));
      weather(wFrame,.0175,start+.012,.101,1.098,6,holes);
      // The pitted web has two actual punched holes, burnished at their rims.
      for(const [x,y,r] of holes) {
        plate(wFrame,circle(x,y,r+.012),.0168,.019,.0005,
          0x8f6444,0xbc9164,0x493930,[circle(x,y,r+.0007)]);
      }
      const f=axis(dir,across.clone().multiplyScalar(s));
      const nick=.027+noise()*.037, bite=.028+noise()*.032;
      const flange=[
        [start,-.115],[1.135,-.115],[1.159,-.091],
        [1.159,-nick],[1.145,-nick+.008],[1.159-bite,-nick+.023],
        [1.147,-nick+.026],[1.158,-nick+.038],[1.159,.064],
        [1.151,.073],[1.156,.086],[1.127,.115],
        [.557,.115],[.536,.109],[.519,.115],[start,.115]];
      // At every foot the two diagonally opposite outside corners share a datum.
      if(index>=3) {
        flange[10]=[1.159,.091];
        flange[11][0]=1.135;
      }
      const face = [0x476066,0x485b58,0x435960,0x505654,0x46544f,0x3d5358][index];
      plate(f,flange,.104,.146,.0038,face,0xa18b70,choose(scales));
      const t = start>.2?.239:.448;
      weather(f,.1466,t,.106,1.085,7);
      for(const h of [-1,1]) {
        const len = .037+noise()*.08;
        const xs = [1.116,1.118,1.083,1.092,1.107-len,1.042,1.035,1.087,1.108];
        const ys = [.095,.068,.05,.043,.016,.047,.074,.081,.106];
        flake(f,.1474,xs.map((a,i)=>[a,h*ys[i]]),choose(scales));
      }
      if(index<3 || index===5) {
        const tilt=index===1?-.23:.23;
        paintBand(f,.1475,.772,.076,tilt,index===5?0xac7439:0xe1a649);
        paintBand(f,.1475,.866,.024,tilt,0xe7ce93);
      }
      if(index===1 || index===4) {
        plate(f,clipped(.317,0,.093,.095,.02),.145,.166,.003,
          0x3e4647,0x987051,0x674633);
        rivet(f,.31,-.047,.1658,.028);
        rivet(f,.31,.047,.1658,.028);
      }
    }
    patina = () => 1;
  }
  rail('East / head',X,Z.clone().negate(),.138,0);
  rail('North / head',Y,Z,.211,1);
  rail('West / head',Z,X,.138,2);
  rail('East / toe',X.clone().negate(),Z,.138,3);
  rail('North / toe',Y.clone().negate(),Z.clone().negate(),.211,4);
  rail('West / toe',Z.clone().negate(),X.clone().negate(),.138,5);

  // Racetrack links built as closed sweeps. Their planes alternate along the sag.
  function link(origin,long,wide,span,r,tube,tone) {
    const n=long.clone().cross(wide).normalize();
    const rings=[];
    for(const side of [1,-1]) {
      for(let i=0;i<=7;i++) {
        const a=-Math.PI/2+Math.PI*i/7;
        const out=long.clone().multiplyScalar(side*Math.cos(a))
          .addScaledVector(wide,side*Math.sin(a));
        const ctr=origin.clone().addScaledVector(long,side*(span-r)).addScaledVector(out,r);
        const loop=[];
        for(let j=0;j<8;j++) {
          const b=j*Math.PI/4;
          loop.push(ctr.clone().addScaledVector(out,tube*Math.cos(b)).addScaledVector(n,tube*Math.sin(b)));
        }
        rings.push(loop);
      }
    }
    rings.forEach((row,i)=>{
      const next=rings[(i+1)%rings.length];
      for(let j=0;j<8;j++) {
        const k=(j+1)%8, tint=noise()<.033?choose(scales):tone;
        triangle(row[j],next[j],row[k],tint,bare);
        triangle(row[k],next[j],next[k],tint,bare);
      }
    });
  }
  section='Forged chain eyes';
  for(const [shaft,side] of [[X,Z],[Z,X]]) {
    const f=axis(shaft,side);
    plate(f,[[.811,.016],[.989,.016],[.965,.169],[.932,.213],[.868,.213],[.835,.169]],
      -.021,.021,.0035,0x925535,0xc69260,0x734229,[circle(.9,.158,.032)]);
    plate(f,clipped(.9,.031,.097,.013,.005),-.059,.059,.003,
      0x665244,0xa16c45,0x594334);
    link(f(.90,.21,0),side,Y,.052,.033,.014,0xb1804f);
  }
  section='Slack iron tether';
  const a=V(.90,0,.25), b=V(.25,0,.90);
  const point = t => a.clone().lerp(b,t).addScaledVector(up,-4*.178*t*(1-t));
  const length=[0];
  for(let k=1;k<=180;k++)
    length.push(length[k-1]+point(k/180).distanceTo(point((k-1)/180)));
  const count=11;
  const path=Array.from({length:count+1},(_,i)=>{
    const goal=length[180]*(i/count);
    const h=length.findIndex(n=>n>=goal);
    return point(h>0?(h-1+(goal-length[h-1])/(length[h]-length[h-1]))/180:0);
  });
  for(let i=0;i<count;i++) {
    const p=path[i], q=path[i+1], tangent=q.clone().sub(p).normalize();
    const w=tangent.clone().cross(front).normalize();
    w.applyAxisAngle(tangent,.64+(i%2)*Math.PI/2);
    link(p.clone().lerp(q,.5),tangent,w,p.distanceTo(q)/2+.0127,.029,.0117,
      choose([0x636263,0x534f49,0x6a6053,0x626663]));
  }

  for(const [name,{material,p,uv,rgb}] of batches) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.name=name;
    frame.add(mesh);
  }
  const bounds=new T.Box3().setFromObject(frame,true);
  frame.position.y=-bounds.min.y;
  return root;
}
