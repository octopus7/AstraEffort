import * as THREE from 'three';

// 호박 덩굴밭 • A low, spreading bed. Plant at soil height, allow roughly 2.5 × 1.9 m.
export const view = [0.23, 0.89, 1];

export function createProp() {
  const bed = new THREE.Group();
  bed.name = '호박 덩굴밭';
  const { sin, cos, PI, pow, exp } = Math, tau = 2 * PI;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const color = (a, b = a, t = 0, v = 1) =>
    new THREE.Color(a).lerp(new THREE.Color(b), t).multiplyScalar(v);
  const paints = [];
  function paint(name, roughness, twoSided = false) {
    const xyz = [], rgb = [], uv = [], tris = [];
    const surface = {
      pt(p, c, u = 0, v = 0) {
        xyz.push(...p.toArray()); rgb.push(c.r, c.g, c.b); uv.push(u, v);
        return xyz.length / 3 - 1;
      },
      tri(a,b,c) { tris.push(a,b,c); },
      band(lo, hi) {
        for (let j = 0; j < lo.length; ++j) {
          const k = (j+1)%lo.length;
          tris.push(lo[j], hi[j], hi[k], lo[j], hi[k], lo[k]);
        }
      }
    };
    paints.push(() => {
      const g = new THREE.BufferGeometry();
      g.setIndex(tris);
      for (const [key, arr, stride] of [['position', xyz, 3], ['color', rgb, 3], ['uv', uv, 2]])
        g.setAttribute(key, new THREE.Float32BufferAttribute(arr, stride));
      g.computeVertexNormals();
      const m = new THREE.MeshStandardMaterial({name, vertexColors:true, roughness,
        side: twoSided ? THREE.DoubleSide : THREE.FrontSide});
      const mesh = new THREE.Mesh(g, m);
      mesh.name = name; bed.add(mesh);
    });
    return surface;
  }
  const flesh = paint('Waxed squash rind', .42);
  const stem = paint('Fluted stalks and runners', .74);
  const leaf = paint('Variegated squash foliage', .73, true);
  const flower = paint('Butter yellow blossoms', .6, true);

  // Sweep a cross-section along a parallel-transported frame.
  function tube(points, radii, dark, light, sides=6, steps=9, fluting=0) {
    const path = new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    let a, prev;
    for (let i=0; i<=steps; ++i) {
      const t=i/steps, p=path.getPoint(t), axis=path.getTangent(t);
      if (!a) a = Math.abs(axis.x)<.95 ? V(1,0,0) : V(0,0,1);
      a.addScaledVector(axis,-axis.dot(a)).normalize();
      const b=a.clone().cross(axis);
      const w=t*(radii.length-1), k=Math.min(radii.length-2,Math.floor(w));
      const r=THREE.MathUtils.lerp(radii[k],radii[k+1],w-k);
      const row=[];
      for(let j=0;j<sides;++j) {
        const u=tau*j/sides+t*fluting*.91, rib=j%2 ? 1 : 0;
        const rr=r*(1+fluting*.15*rib);
        const d=a.clone().multiplyScalar(cos(u)).addScaledVector(b,sin(u));
        row.push(stem.pt(p.clone().addScaledVector(d,rr),
          color(dark,light,Math.min(1,.17+.58*t+.23*d.y+.18*rib*fluting),.81+.19*rib),
          j/sides,t));
      }
      if(prev) stem.band(prev,row);
      if(i===0 || i===steps) {
        const c=stem.pt(p,color(i ? light : dark));
        row.forEach((v,j)=>{
          const next=row[(j+1)%sides];
          if(i) stem.tri(c,next,v); else stem.tri(c,v,next);
        });
      }
      prev=row;
    }
  }

  // A recessed crown with uneven radial sutures, broad at the belly and pinched at the poles.
  function pumpkin(x,z,r,h,n,phase,base,groove,tint,lean,striped=false) {
    const N=n*8, M=18, rows=[];
    const low=flesh.pt(V(x,.093*h,z),color(groove),.5,0);
    for(let i=1;i<M;++i) {
      const t=i/M, a=(t-.5)*PI, f=pow(cos(a),.80);
      const row=[];
      for(let j=0;j<N;++j) {
        const u=tau*j/N, ang=u+phase+.07*sin(a)+.023*sin(3*u+phase);
        const s=.5-.5*cos(n*u);
        const dip=pow(1-s,3.2), stripe=pow(s,2.7);
        const irregular=1+.033*cos(3*u+phase)+.022*sin(5*u+1.5*a);
        const radius=r*f*(1-.127*dip+.023*s)*irregular;
        const y=h*(.491+sin(a)*(.503-.135*exp(-14*f*f)-.042*dip-.017*cos(3*u+phase)));
        const location=V(x+radius*cos(ang)+.04*r*sin(a),Math.max(0,y-.021*h),z+radius*sin(ang)*.96);
        const c=color(base,groove,.69*dip+.14*(1-s),.85+.14*sin(3*u+phase));
        c.lerp(new THREE.Color(tint), striped ? .20+.62*stripe : .07+.22*stripe+.065*sin(8*u+a));
        c.multiplyScalar(.52+.63*t+.084*sin(a+u*5)+.08*sin(11*u+3*a));
        row.push(flesh.pt(location,c,j/N,t));
      }
      if(i>1) flesh.band(rows.at(-1),row);
      rows.push(row);
    }
    const high=flesh.pt(V(x+.04*r,.83*h,z),color(groove),.5,1);
    for(let j=0;j<N;++j) {
      const k=(j+1)%N;
      flesh.tri(low,rows[0][j],rows[0][k]);
      flesh.tri(high,rows.at(-1)[k],rows.at(-1)[j]);
    }
    const p=(a,b,c)=>[x+r*(a*lean+.04), b*h,z+r*c];
    tube([p(0,.805,0),p(0,.897,.01),p(.035,1.012,.024),p(.145,1.13,.013),p(.16,1.19,-.015)],
      [.23*r,.17*r,.112*r,.09*r,.10*r],0x62542a,striped?0xb5bc53:0xc6a54f,12,8,1);
    // A slender live stem bending down the far side of the fruit.
    tube([p(.15,1.16,-.01),p(.18,1.14,-.23),p(.23,1.04,-.65),
      p(.13,.72,-.98),p(.11,.28,-1.04),p(.11,.074,-1.02)],
      [.064*r,.046*r,.044*r],0x85802c,0x829039,6,12);
  }
  pumpkin(.016,.101,.408,.523,10,.8,0xf3781c,0xb73d14,0xffbd40,-1);
  pumpkin(-.689,-.148,.293,.378,9,2.3,0xe05818,0xa43412,0xffae3c,1);
  pumpkin(.598,-.335,.298,.353,9,.3,0xff9d1c,0xd15914,0xffdb67,1);
  pumpkin(.625,.282,.187,.227,8,1.9,0x68a15b,0x2b6542,0xe9df8f,-1,true);

  const runners=[
    [[-1.08,.034,.128],[-.925,.027,-.13],[-.64,.028,-.447],[-.235,.031,-.45],[.02,.035,-.3],[.388,.024,-.432],[.62,.033,-.638],[.985,.025,-.557]],
    [[-1.11,.033,-.308],[-.96,.036,.119],[-.807,.033,.296],[-.539,.03,.281],[-.395,.032,.425],[-.185,.031,.614],[.145,.03,.548],[.378,.026,.347],[.64,.034,.09],[.98,.032,.18],[1.205,.035,-.014]],
    [[-.728,.032,-.25],[-.442,.027,-.174],[-.365,.029,.082],[-.538,.032,.28]],
    [[.38,.037,.349],[.59,.033,.556],[.805,.035,.486],[.927,.023,.267],[.988,.031,-.017],[.9,.03,-.29],[.986,.029,-.557]],
    [[-.24,.03,-.45],[-.084,.025,-.629],[.218,.03,-.682],[.355,.034,-.47]]
  ];
  runners.forEach((p,i)=>tube(p,[.014,.025,.018,.008],0x4d692a,0x9aaa36,7,p.length*3));
  function curl(x,z,dir,r,phase) {
    const path=[];
    for(let i=0;i<=19;++i) {
      const t=i/19, a=phase+t*2.9*PI;
      const u=r*(cos(phase)-(1-.89*t)*cos(a)), y=r*(sin(phase)-(1-.89*t)*sin(a));
      path.push([x+cos(dir)*u,.034+.48*r*t+y*.74,z+sin(dir)*u+.5*r*t]);
    }
    tube(path,[.008,.006,.002],0x638630,0xbace52,5,22);
  }
  function spiral(start,x,y,z,r) {
    const points = [start];
    const sign = Math.sign(r);
    for (let j=0;j<=24;++j) {
      const t=j/24,a=-PI*.61+t*PI*2.68, f=r*(1-.89*t);
      points.push([x+f*cos(a),y+sign*f*sin(a)*.9,z-.44*sign*f*sin(a)+.046*t]);
    }
    tube(points,[.011,.009,.006,.002],0x517725,0xc7d957,6,31);
  }
  spiral(runners[1][5],-.02,.158,.707,.083);
  spiral(runners[1][9],1.115,.165,.239,.084);
  spiral(runners[0][2],-.972,.354,-.364,-.071);
  curl(.997,.141,.22,.085,.99);
  curl(-.956,.125,2.68,.086,.75);
  curl(.184,-.648,.96,.09,1.1);
  curl(.795,.488,-1.25,.084,1.5);

  // Palmate blade: the perimeter alternates serrations and short, softly folded lobes.
  const half=[[0,1],[.19,.788],[.26,.745],[.237,.652],[.365,.542],
    [.66,.546],[.826,.503],[.699,.357],[.717,.296],[.531,.134],
    [.648,.046],[.70,-.121],[.499,-.132],[.402,-.22],[.281,-.183],[.173,-.221],[.081,-.102]];
  const edge=[...half,[0,-.057],...half.slice(1).reverse().map(([x,z])=>[-x,z])];
  const tips=[0,6,11,23,28];
  const greens=[[0x135435,0x6e9a33,0xb9cd64],[0x09543a,0x3d9046,0x9fca73],
    [0x266239,0x86ad30,0xc8d55e],[0x104435,0x368251,0x94bc74]];
  function blade(start,x,y,z,s,theta,slope,tilt,k) {
    const [dark,light,mint]=greens[k%greens.length];
    const c=cos(theta), d=sin(theta), seed=4*x+12*z;
    const p=V(x,y,z), ribs=[];
    tube([start,[.61*start[0]+.39*x,.027+y*.5,.61*start[2]+.39*z],
      [x-.06*s*d,y-.23*s,z-.06*s*c],[x,y+.004,z]],
      [.014,.011,.009],0x4d762c,0xa8bc46,6,6);
    const core=leaf.pt(p,color(mint),.5,.22);
    let last;
    for(const t of [.25,.48,.73,1]) {
      const ring=[];
      for(let j=0;j<edge.length;j++) {
        const [a,b]=edge[j], lobe=tips.includes(j), side=1+.071*sin(j*1.77+seed);
        const u=s*t*(a*side+.065*sin(t*3+seed)*b), v=s*t*b*side;
        const h=s*(.135*sin(t*PI)+.036*sin(.86*j+seed)*t+.028*lobe*t)
          +v*slope +u*tilt-.135*s*t*t;
        const pos=V(x+u*c+v*d,Math.max(.027,y+h),z+v*c-u*d);
        const variegation=(t===.48 || t===.73) ? Math.max(0,.41*sin(j*1.31+seed+t*7)) : 0;
        const col=color(dark,light,.28+.54*t+.14*sin(j*.92+seed)+.12*lobe)
          .lerp(new THREE.Color(mint),variegation).multiplyScalar(.91+.10*sin(seed+t*5));
        ring.push(leaf.pt(pos,col,.5+u/(s*1.8),.2+v/(s*1.37)));
        if(lobe) (ribs[j]??=[p]).push(pos);
      }
      if(last) leaf.band(last,ring);
      else ring.forEach((v,j)=>leaf.tri(core,v,ring[(j+1)%ring.length]));
      last=ring;
    }
    // Raised, tapered veins follow the same folds as the blade.
    ribs.forEach((pts,j)=>{
      const across=pts.at(-1).clone().sub(p).cross(V(0,1,0)).normalize();
      let a,b;
      pts.forEach((pt,i)=>{
        const rr=s*(.018-.0042*i)*(j===0?1.25:1);
        const v=pt.clone().add(V(0,.0031,0)), t=i/4;
        const col=color(mint,light,t*.91);
        const l=leaf.pt(v.clone().addScaledVector(across,rr),col,0,t);
        const r=leaf.pt(v.clone().addScaledVector(across,-rr),col,1,t);
        if(i) { leaf.tri(a,l,r); leaf.tri(a,r,b); }
        a=l; b=r;
      });
    });
  }
  // Runner number, attachment node, leaf centre, blade size, bearing, lift, roll, palette.
  [
    [0,1,-1.002,.177,-.186,.304,-1.97,.225,.13,1],
    [0,2,-.798,.245,-.449,.31,-2.6,.325,-.22,0],
    [0,3,-.384,.297,-.414,.418,-2.84,.28,-.03,1],
    [0,3,-.237,.384,-.293,.34,-1.56,.47,-.25,0],
    [4,1,-.063,.197,-.59,.326,3.01,.18,-.16,2],
    [4,2,.191,.356,-.556,.412,2.58,.26,.21,3],
    [0,5,.332,.189,-.536,.222,3.38,.5,-.24,0],
    [0,6,.695,.146,-.62,.262,2.62,.31,.15,1],
    [0,7,.942,.245,-.46,.32,1.87,.31,.21,0],
    [3,5,.903,.19,-.192,.348,1.35,.12,-.22,3],
    [1,9,.924,.115,.093,.281,.99,.05,.1,2],
    [1,8,.685,.234,.031,.267,1.22,.31,-.07,1],
    [3,2,.828,.125,.439,.242,.8,.21,.14,0],
    [3,1,.546,.111,.545,.264,.24,.03,-.21,1],
    [1,7,.349,.159,.419,.324,.095,.08,.24,0],
    [1,6,.097,.083,.576,.228,.42,-.024,-.07,3],
    [1,5,-.232,.124,.61,.255,-.615,.058,.17,1],
    [1,4,-.371,.185,.351,.362,-.72,.09,.2,0],
    [1,2,-.827,.126,.314,.322,-.339,.06,-.25,3],
    [1,1,-.974,.192,.153,.305,-1.17,.18,-.32,2],
    [2,3,-.605,.139,.231,.242,.34,.22,.18,2],
    [2,2,-.391,.269,.015,.266,-.202,.29,-.39,1],
    [1,7,.446,.092,.145,.18,.59,.05,.09,3],
    [0,5,.464,.187,-.013,.203,1.59,.25,.36,0],
    [1,5,-.134,.081,.532,.169,-.33,.2,.03,0],
    [3,2,.781,.088,.322,.191,.42,.14,-.08,3]
  ].forEach(([j,i,...args])=>blade(runners[j][i],...args));

  function bloom(start,x,y,z,s,yaw,bud=false) {
    const origin=V(x,y,z), n=V(sin(yaw)*.71,.83,cos(yaw)*.71).normalize();
    const a=V(cos(yaw),0,-sin(yaw)), b=a.clone().cross(n);
    tube([start,[x-s*.26*n.x,y*.63,z-s*.27*n.z],[x,y,z]],
      [.012,.009,.020],0x59772a,0xa4bc3d,6,7);
    const shape=bud?[[0,.12],[.26,.24],[.56,.23],[.91,.1],[1,.014]]:
      [[0,.12],[.24,.27],[.51,.41],[.73,.69],[.78,.94],[.741,1]];
    let last;
    for(let i=0;i<shape.length;++i) {
      const [h,r]=shape[i], row=[];
      for(let j=0;j<30;j++) {
        const t=i/(shape.length-1), u=tau*j/30+.43*t, f=cos(j*PI/3);
        const radial=s*r*(1+.19*f*t*t);
        const p=origin.clone().addScaledVector(n,s*(h+.092*f*t*t))
          .addScaledVector(a,radial*cos(u)).addScaledVector(b,radial*sin(u));
        const c=color(0xe7650e,0xffdd39,t+.1*f).lerp(new THREE.Color(0xfff194),.24*t*t);
        row.push(flower.pt(p,c,j/30,t));
      }
      if(last)flower.band(last,row);
      last=row;
    }
    if(!bud)tube([[x,y,z],origin.clone().addScaledVector(n,.46*s).toArray(),origin.clone().addScaledVector(n,.74*s).toArray()],
      [.21*s,.226*s,.109*s,.09*s,.137*s,.08*s],0xd66712,0xffb31e,8,8);
  }
  bloom(runners[1][2],-.721,.235,.28,.133,-.43);
  bloom(runners[1][4],-.205,.228,.613,.101,.28);
  bloom(runners[0][3],-.215,.45,-.451,.12,.06);
  bloom(runners[3][4],1.004,.316,.074,.122,.9);
  bloom(runners[0][7],.865,.33,-.482,.119,.08,true);
  bloom(runners[3][1],.398,.278,.506,.109,1.37,true);
  paints.forEach(f=>f());
  return bed;
}
