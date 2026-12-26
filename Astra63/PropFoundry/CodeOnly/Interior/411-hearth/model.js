import * as THREE from 'three';

// 철제 부지깽이. Upright with the rake's flattened toe at y=0.
// Sections below are given in centimetres, with +Z toward the user.
export const view = [0.36,0.16,1];

export function createProp() {
  const root = new THREE.Group();
  root.name='철제 부지깽이';
  root.scale.setScalar(0.01);
  const {sin,cos,PI,max,min,abs}=Math;
  const tau=PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const smooth=(a,b,t)=>THREE.MathUtils.smoothstep(t,a,b);
  function batch(name,metalness,roughness,flat) {
    const pos=[],norm=[],uv=[],color=[];
    function mesh(nx,ny,mapper,wrap=true) {
      const rows=[];
      for(let j=0;j<=ny;j++) {
        const row=[];
        for(let i=0;i<=nx;i++) {
          const [p,c]=mapper(i/nx,j/ny,i,j);
          row.push({p,c,u:i/nx,v:j/ny,n:V(0,0,0)});
        }
        rows.push(row);
      }
      const facets=[];
      function add(a,b,c) {
        const n=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));
        if(n.lengthSq()<1e-15)return;
        n.normalize();
        a.n.add(n);b.n.add(n);c.n.add(n);
        facets.push({verts:[a,b,c],n});
      }
      for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++) {
        const a=rows[j-1][i-1],b=rows[j-1][i],c=rows[j][i-1],d=rows[j][i];
        add(a,b,c);add(c,b,d);
      }
      for(const row of rows) {
        if(wrap) {
          row[0].n.add(row[nx].n);row[nx].n.copy(row[0].n);
        }
        for(const a of row)a.n.normalize();
      }
      for(const f of facets) for(const a of f.verts) {
        const n=a.n.clone().lerp(f.n,flat).normalize();
        pos.push(a.p.x,a.p.y,a.p.z);
        color.push(a.c.r,a.c.g,a.c.b);
        norm.push(n.x,n.y,n.z);uv.push(a.u,a.v);
      }
    }
    function finish() {
      const geo=new THREE.BufferGeometry();
      for(const [key,arr,l] of [['position',pos,3],['normal',norm,3],['color',color,3],['uv',uv,2]]) {
        geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,l));
      }
      const mat=new THREE.MeshStandardMaterial({metalness,roughness,vertexColors:true});
      mat.name=name;
      const obj=new THREE.Mesh(geo,mat);
      obj.name=name;
      root.add(obj);
    }
    return {mesh,finish};
  }
  const iron=batch('Satin blacksmith iron with burnished arrises',0.71,0.36,0.24);
  const bronze=batch('Aged copper ferrules',0.72,0.31,0.14);
  const wrap=batch('Oiled oxhide handle wrap',0.04,0.66,0.09);

  // Faceted bar stock with softened corners, a fire-blued heart and warm
  // rubbing on the corners. Rake and hanging eye are forged from the same bar.
  const bar=[[0,1],[0.68,1],[0.916,0.904],[1,0.682],[1,0],[1,-0.691],[0.919,-0.91],
    [0.675,-1],[0,-1],[-0.68,-1],[-0.91,-0.92],[-1,-0.675],[-1,0],[-1,0.68],[-0.918,0.91],[-0.68,1]];
  function forge(stations) {
    iron.mesh(16,stations.length-1,(u,t,i,j)=>{
      const {p,angle,width,depth,turn=0,round=0,c,wear=0.34}=stations[j];
      const [bx,bz]=bar[i%16];
      const a=u*tau;
      const x=bx*(1-round)+sin(a)*round;
      const z=bz*(1-round)+cos(a)*round;
      const X=x*width*cos(turn)+z*depth*sin(turn),Z=z*depth*cos(turn)-x*width*sin(turn);
      const sx=X*(1+0.009*cos(3.8*p.y+a*5)+0.007*sin(a*2-1.87*p.y));
      const pos=p.clone().add(V(sx*cos(angle),-sx*sin(angle),Z));
      const k=0.91+0.10*cos(a*3+p.y*0.20)+0.065*cos(a*7-p.y*0.71)
        +0.045*sin(5*a+1.54*p.y)+0.04*cos(3*p.x+5*p.y);
      const smudge=0.5+0.5*sin(p.y*1.91+a*3+0.56*cos(p.y*4));
      const polished=(i%4===2?0.93:i%4===0?0.01:0.25)*wear*(0.62+0.38*smudge);
      const tint=C(c,k).lerp(C(0xc3b8a0),polished);
      return [pos,tint];
    });
  }
  // Narrow flat toe, upset heel and a long square stem. No sharpened edge.
  const stations=[
    [0,0.002,0.002,0x514842,0.09],[0,0.89,0.219,0xa7a099,0.51],
    [0.115,1.008,0.301,0xc3b9a8,0.51],[0.575,1.01,0.377,0x8a7c6b,0.39],
    [1.56,0.991,0.426,0x6e5847,0.21],[2.44,0.921,0.532,0x675244,0.12],
    [3.65,0.913,0.645,0x555051,0.18],[5.22,0.951,0.78,0x4e515b,0.25],
    [6.36,1.068,0.87,0x5b6370,0.29],[7.46,1.24,0.977,0x4d535c,0.19],
    [8.02,1.328,1.029,0x40404b,0.17],[8.84,1.252,1.026,0x4b5663,0.17],
    [9.71,1.062,0.928,0x4e5b68,0.29],[11.16,0.957,0.866,0x535b66,0.31],
    [12.92,0.879,0.858,0x525c69,0.28],[15.72,0.847,0.835,0x545e67,0.26],
    [18.77,0.847,0.82,0x505860,0.24],[21.15,0.834,0.83,0x5c6168,0.28],
    [24.27,0.832,0.821,0x53616e,0.21],[27.83,0.854,0.828,0x444f60,0.26],
    [30.11,0.862,0.866,0x505b65,0.32],[32.61,0.89,0.892,0x4b5564,0.30],
    [34.79,0.93,0.933,0x606872,0.35],[35.56,0.966,0.95,0x41454a,0.13],
    [36.23,0.94,0.94,0x3f444b,0.12]
  ].map(([y,width,depth,c,wear])=>({p:V(0,y,0),angle:0,width,depth,c,wear,
    turn:-0.116-0.071*sin(y*0.2),round:0.13}));
  // The upper shank is hot twisted, leaving four continuous planished lands.
  for(let j=0;j<=48;j++) {
    const t=j/48;
    const r=0.926+0.108*sin(t*PI);
    const turn=-0.17+tau*0.924*(t-0.094*sin(tau*t));
    const c=C(0x343942).lerp(C(0x596671),sin(t*PI));
    stations.push({p:V(0,36.61+t*12.72,0),width:r,depth:r,angle:0,c,turn,wear:0.5});
  }
  forge(stations);

  function curved(path,steps,widths,depths,colors,round,wear) {
    const spline=new THREE.CatmullRomCurve3(path.map(([x,y,z])=>V(x,y,z||0)));
    const s=[];
    for(let i=0;i<=steps;i++) {
      const t=i/steps, q=t*(widths.length-1), a=min(widths.length-2,Math.floor(q));
      const read=list=>THREE.MathUtils.lerp(list[a],list[a+1],q-a);
      const p=spline.getPointAt(t),dir=spline.getTangentAt(t);
      const angle=Math.atan2(dir.x,dir.y);
      const c=C(colors[a]).lerp(C(colors[a+1]),q-a);
      s.push({p,width:read(widths),depth:read(depths),angle,c,wear,round});
    }
    const tip=s[s.length-1];
    s.push({...tip,width:tip.width*0.66,depth:tip.depth*0.66,
      p:tip.p.clone().addScaledVector(spline.getTangentAt(1),0.102)});
    s.push({...s[s.length-1],width:0.001,depth:0.001});
    forge(s);
  }
  // The return hook is drawn from the thick heel so the poker pulls a log
  // towards the fire door as well as pushing it back.
  curved([[0,7.93],[1.11,8.24],[2.95,8.82],[5.02,10.32],[6.40,12.53],
    [7.09,14.93],[7.02,16.62],[6.75,17.66]],27,
    [1.07,1.18,1.23,1.192,1.061,0.85,0.62,0.28],
    [0.91,0.976,0.892,0.764,0.641,0.513,0.397,0.24],
    [0x42454c,0x464d59,0x515f6e,0x525868,0x424048,0x695247,0x88664b,0xb7a487],
    0.16,0.38);
  // Bent scroll on top is a hanging eye. Its tip turns back on itself
  // leaving a smooth surface to grab when lifting the poker off a peg.
  curved([[0,65.04],[0,66.35],[-0.21,67.32],[-1.26,68.71],[-2.42,70.12],
    [-3.01,71.62],[-2.97,73.02],[-2.13,74.33],[-0.735,75.01],[0.97,74.97],
    [2.54,74.03],[3.13,72.47],[2.89,70.86],[2.16,69.56],[1.13,68.94],
    [0.43,69.32],[0.46,70.08],[1.06,70.45],[1.55,70.23]],
    60,[0.94,0.83,0.76,0.74,0.728,0.71,0.7,0.698,0.66,0.63,0.57,0.429,0.255],
    [0.89,0.84,0.803,0.77,0.766,0.731,0.71,0.69,0.67,0.642,0.55,0.451,0.239],
    [0x383a41,0x4b5461,0x4a525c,0x434f57,0x626d74,0x596471,0x626b76,
      0x63727a,0x69727a,0x465865,0x414857,0x585b62,0x908577],0.52,0.42);

  function turned(batch,profile,segments=28) {
    batch.mesh(segments,profile.length-1,(u,t,i,j)=>{
      const [r,h,hex]=profile[j],a=u*tau;
      const k=0.965+0.063*sin(5*a+h*0.38)+0.041*cos(9*a-h*0.51)+0.025*sin(11*a+h*4);
      return [V(sin(a)*r,h,cos(a)*r),C(hex,k)];
    });
  }
  // The upset ends of the twist are held by two forged collars.
  for(const [base,sign] of [[35.58,1],[49.38,-1]]) {
    const knots=[
      [0.76,-0.04,0x3f3b37],[1.29,0,0x525963],[1.494,0.162,0x99978a],
      [1.52,0.351,0x6a6b68],[1.412,0.49,0x46494c],[1.412,0.765,0x34383a],
      [1.542,0.886,0x8f8d81],[1.49,1.045,0x676970],[1.242,1.167,0x454649],
      [0.75,1.17,0x302e32]
    ].map(([r,h,c])=>[r,base+h*sign,c]);
    turned(iron,sign>0?knots:knots.reverse(),24);
  }
  // Wood-cored grip with a slightly swelled centre. The leather edges are
  // pared thin so each layer slips beneath the next on the spiral seam.
  const leatherRadius=t=>1.528+0.252*sin(PI*t)+0.189*cos(tau*t)**4-0.09*sin(tau*t);
  turned(iron,[[0.001,49.08,0x2d2523],[1.14,49.13,0x403636],[1.56,50.36,0x44332b],
    [1.45,51.069,0x292527],[1.425,63.77,0x382922],[1.56,64.8,0x393638],
    [1.17,65.3,0x494846],[0.001,65.32,0x201e20]],22);
  const binding=[
    [0,0,0x492319],[0.041,0.092,0x70351b],[0.094,0.13,0xc07034],[0.164,0.134,0xd58b51],
    [0.22,0.109,0x9c4e25],[0.42,0.116,0xa55a2e],[0.69,0.107,0x9d522f],
    [0.89,0.047,0x7d391f],[1.003,0,0x572b1c]
  ];
  wrap.mesh(24*9,binding.length-1,(u,v,i,j)=>{
    const [off,lip,c]=binding[j],a=9*tau*u;
    const t=(9*u+off-1)/8;
    const y=51.235+t*12.318;
    const r=leatherRadius(min(1,max(0,t)))+lip+0.013*cos(a*5+3*y);
    const k=0.93+0.104*sin(a*2+y*0.77)+0.09*sin(1.71*a-0.2*y)+0.067*cos(8*a+y*23);
    const worn=C(c,k).lerp(C(0xca8551),0.16*max(0,sin(a*3-y*0.7))*sin(PI*max(0,min(1,t))));
    return [V(r*sin(a),y,r*cos(a)),worn];
  },false);
  for(const [base,sign] of [[49.121,1],[65.729,-1]]) {
    const profile=[
      [0.76,0,0x583321],[1.467,0,0x713f25],[1.721,0.267,0xcd884b],
      [1.763,0.453,0xf0bc77],[1.775,0.581,0x6c3820],
      [1.94,0.724,0xc87c36],[1.973,0.87,0xedaf60],[1.958,1.071,0x8b4d2b],
      [1.938,1.681,0xb57541],[2.013,1.828,0xe8a458],[2.02,2.127,0xd48a47],
      [1.929,2.281,0xedb978],[1.589,2.292,0x76441f]
    ].map(([r,h,c])=>[r,base+sign*h,c]);
    turned(bronze,sign>0?profile:profile.reverse());
    const edge=[
      [1.72,1.052,0x342e2c],[1.973,1.10,0x41424a],[1.997,1.196,0x616563],
      [1.986,1.535,0x444750],[1.913,1.646,0x3c3031]
    ].map(([r,h,c])=>[r,base+sign*h,c]);
    turned(iron,sign>0?edge:edge.reverse(),28);
  }
  // Pair of pins sunk into the hide.
  for(const [t,a] of [[0.055,0.22],[0.942,0.22]]) {
    const y=51.235+t*12.318;
    for(const side of [1,-1]) {
      const h=V(sin(a)*side,0,cos(a)*side),right=V(cos(a)*side,0,-sin(a)*side);
      bronze.mesh(12,4,(u,q,i,j)=>{
        const [r,d,c]=[[0.21,-0.08,0x833a23],[0.239,0.108,0x874926],[0.212,0.159,0xebb66c],
          [0.146,0.18,0xe9a75f],[0.001,0.196,0xf2c885]][j];
        const point=h.clone().multiplyScalar(leatherRadius(t)+d).addScaledVector(right,r*cos(tau*u));
        point.y=y+r*sin(tau*u);
        return [point,C(c)];
      });
    }
  }
  iron.finish();bronze.finish();wrap.finish();
  return root;
}
