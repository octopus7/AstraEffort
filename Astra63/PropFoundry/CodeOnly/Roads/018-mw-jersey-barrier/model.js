import * as T from 'three';

// X is the repeat axis. All hardware sits inside the 2.90 m end planes.
export const view = [.72, .41, 1];

export function createProp() {
  const root = new T.Group();
  root.name = 'Jersey barrier | chipped highway yellow';
  let state = 180871;
  const random = () => (state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296;
  const range = (a,b) => a + (b-a)*random();
  const pick = list => list[Math.floor(random()*list.length)];
  const sides = [-1,1], tau = 2*Math.PI;
  const V = p => new T.Vector3(...p);
  const shade = (color, scale) => new T.Color(color).multiplyScalar(scale);
  const batches = [];
  function finish(name,roughness,metalness=0) {
    const batch = {name,roughness,metalness,xyz:[],rgb:[],uv:[]};
    batches.push(batch);
    return batch;
  }
  const stone = finish('Precast concrete | crown and battered shoulders', .94);
  const foot = finish('Darkened footing and fork pockets', .96);
  const grit = finish('Spall, casting pores and road grime', .98);
  const paint = finish('Weathered diagonal safety enamel', .75);
  const join = finish('Recessed steel end connectors', .69, .52);
  const irons = finish('Lifting bails and anchor ferrules', .58, .69);
  const guards = finish('Reflector housings', .55, .38);
  const lens = finish('Faceted amber reflectors', .22, .17);

  // Split planar faces into hard-edged triangles, with local planar UVs.
  function face(batch,pts,normal,tint) {
    const colors = (Array.isArray(tint)?tint:pts.map(()=>tint)).map(c=>new T.Color(c));
    for(let i=1;i+1<pts.length;i++) {
      const a = V(pts[0]), b = V(pts[i]), c = V(pts[i+1]);
      const n = b.sub(a).cross(c.sub(a));
      if(n.lengthSq()<1e-19)continue;
      const axis = n.toArray().map(Math.abs);
      const drop = axis.indexOf(Math.max(...axis));
      for(const j of n.dot(V(normal))>0 ? [0,i,i+1] : [0,i+1,i]) {
        batch.xyz.push(...pts[j]);
        batch.rgb.push(...colors[j].toArray());
        batch.uv.push(pts[j][(drop+1)%3],pts[j][(drop+2)%3]);
      }
    }
  }
  const span = 1.45, core = 1.418, fork = .67;
  // y, half width, end bevel, finish for the next interval.
  const section = [
    [0,.326,.023,0x62645f],[.022,.346,.025,0x74766f],
    [.108,.346,.025,0x83857d],[.146,.346,.025,0x888b81],
    [.17,.346,.025,0x989b91],[.193,.333,.025,0x90928a],
    [.335,.182,.023,0xabaca1],[.363,.17,.023,0x989990],
    [.922,.108,.022,0xa6a69e],[.956,.075,.015,0xa4a49a]
  ];
  const outer = i => [section[i][0]-(i===9?.016:0),section[i][1]-section[i][2]];
  const slope = (y,i=7) => {
    const [a,b]=section[i],[c,d]=section[i+1];
    return b+(y-a)*(d-b)/(c-a);
  };
  const gaps = [.201,.193,.193,.155];
  const lands = w => [[-core,-fork-w],[-fork+w,fork-w],[fork+w,core]];
  for(const s of sides) {
    for(let i=0;i<9;i++) {
      const [y,z,,tone]=section[i], [h,r]=section[i+1];
      const normal=[0,(z-r)/(h-y),s];
      const lower=i<3?lands(gaps[i]):[[-core,core]];
      const upper=i<3?lands(gaps[i+1]):[[-core,core]];
      for(let j=0;j<lower.length;j++) {
        const [a,b]=lower[j],[c,d]=upper[j];
        const top=shade(tone,i<4?1.08:1.025), bottom=shade(tone,i===1?.82:.96);
        if(i===8) {
          // A few broken facets interrupt the cast chamfer.
          const stations=[[-core,0],[-1.16,0],[-1.12,.008],[-1.06,.005],[-1.03,0],
            [-.892,0],[-.85,.009],[-.793,0],[.061,0],[.152,.006],[.186,0],
            [.935,0],[.99,.01],[1.018,.004],[1.075,0],[core,0]];
          const rows=stations.map(([x,k])=>[[s*x,y,s*z],[s*x,.939-k,s*(.0915-k)],[s*x,h,s*r]]);
          for(let n=1;n<rows.length;n++){
            const a=rows[n-1],b=rows[n], chipped=stations[n][1]||stations[n-1][1];
            face(stone,[a[0],b[0],b[1],a[1]],normal,chipped?0x777467:tone);
            face(stone,[a[1],b[1],b[2],a[2]],normal,chipped?0x939083:tone);
          }
        } else face(i<4?foot:stone,[[a,y,s*z],[b,y,s*z],[d,h,s*r],[c,h,s*r]],normal,[bottom,bottom,top,top]);
      }
      for(const t of sides) {
        const [ya,za]=outer(i), [yb,zb]=outer(i+1);
        face(stone,[[t*core,y,s*z],[t*span,ya,s*za],[t*span,yb,s*zb],[t*core,h,s*r]],
          [t,normal[1],s],shade(tone,1.03));
      }
    }
    for(const i of [0,9]) {
      const [y,z]=section[i], [a,b]=outer(i);
      face(stone,[[s*core,y,z],[s*span,a,b],[s*span,a,-b],[s*core,y,-z]],
        [s,i?1:-1,0],i?0xadaea3:0x797468);
    }
  }
  face(stone,[[-core,.956,.075],[core,.956,.075],[core,.956,-.075],[-core,.956,-.075]],[0,1,0],0x9f9f97);

  // Each arched opening goes through the casting. The return darkens inside.
  const mouth = [[.201,0,.326],[.193,.022,.346],[.193,.108,.346],[.155,.146,.346]];
  const throat = [[.182,0,.313],[.174,.022,.327],[.174,.10,.327],[.146,.126,.327]];
  const arch = (profile,x,s) => [...profile.map(([w,y,z])=>[x-w,y,s*z]),
    ...profile.slice().reverse().map(([w,y,z])=>[x+w,y,s*z])];
  for(const mid of [-fork,fork]) {
    for(const s of sides) {
      const edge = arch(mouth,mid,s), inner = arch(throat,mid,s);
      const loops = [edge,inner,...[.24,0].map(z=>inner.map(([x,y])=>[x,y,z*s]))];
      const tones = [0x9e9886,0x69665b,0x393934,0x2b2e2d];
      for(let l=0;l<3;l++)for(let j=0;j<7;j++) {
        const a=loops[l], b=loops[l+1], u=tones[l], v=tones[l+1];
        const dir=[Math.sign(3-j),j===3?-1:0,l?0:s];
        face(foot,[a[j],a[j+1],b[j+1],b[j]],dir,[u,u,v,v]);
      }
    }
  }
  const floor=[[-.326,.201],[-.313,.182],[.313,.182],[.326,.201]];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const [z,w]=floor[i],[r,k]=floor[i+1];
    const [a,b]=lands(w)[j],[c,d]=lands(k)[j];
    face(foot,[[a,0,z],[b,0,z],[d,0,r],[c,0,r]],[0,-1,0],0x615f53);
  }

  // Reusable clipped and circular contours, all in the local face plane.
  function plate(x,y,w,h,c) {
    const a=x-w/2,b=x+w/2,d=y-h/2,e=y+h/2;
    return [[a+c,d],[b-c,d],[b,d+c],[b,e-c],[b-c,e],[a+c,e],[a,e-c],[a,d+c]];
  }
  function disc(x,y,rx,ry,n=10) {
    return Array.from({length:n},(_,i)=>[x+rx*Math.cos(tau*i/n),y+ry*Math.sin(tau*i/n)]);
  }
  function rim(batch,map,p,q,base,height,color,inset=false) {
    for(let i=0;i<p.length;i++) {
      const j=(i+1)%p.length, a=map(...p[i],base), b=map(...p[j],base), c=map(...q[j],height);
      const n=V(b).sub(V(a)).cross(V(c).sub(V(a)));
      const out=V(map(p[i][0]+p[j][1]-p[i][1],p[i][1]-p[j][0]+p[i][0],base)).sub(V(a));
      if(n.dot(out)<0)n.negate();
      if(inset)n.negate();
      face(batch,[a,b,c,map(...q[i],height)],n.toArray(),color);
    }
  }
  function cap(batch,map,p,d,normal,color) {
    face(batch,p.map(x=>map(...x,d)),normal,color);
  }
  // Key recess and crosspin in each end cap. No detail crosses the mating plane.
  for(const t of sides) {
    const end=(z,y,d=0)=>[t*(span-d),y,z];
    const border=section.map((_,i)=>outer(i)).map(([y,z])=>[z,y]);
    border.push(...border.slice().reverse().map(([z,y])=>[-z,y]));
    const hole=plate(0,.609,.144,.368,.028);
    const panel=border.map(([z,y])=>[z*.979,(y-.47)*.99+.47]);
    rim(stone,end,border,panel,0,.002,0x8d9086,true);
    const vertices=panel.concat(hole);
    const points=p=>p.map(([x,y])=>new T.Vector2(x,y));
    for(const tri of T.ShapeUtils.triangulateShape(points(panel),[points(hole)])) {
      const coords=tri.map(i=>vertices[i]);
      face(stone,coords.map(q=>end(...q,.002)),[t,0,0],coords.map(q=>shade(0x9a9c91,.72+.3*q[1])));
    }
    const inner=plate(0,.609,.108,.332,.019);
    rim(stone,end,inner,hole,.021,.002,0x8c887a,true);
    rim(join,end,inner,inner,.092,.021,0x514d44,true);
    cap(join,end,inner,.092,[t,0,0],0x323534);
    for(const y of [.494,.724]) {
      const cheek=plate(0,y,.105,.047,.009);
      rim(join,end,cheek,cheek,.092,.026,0x5a5d58);
      cap(join,end,cheek,.026,[t,0,0],0x777567);
    }
    tube(join,[t*1.403,.514,0],[t*1.403,.704,0],.015,0x989280);
  }

  // Worn paint and aggregate. Each chip is a small irregular inlaid polygon.
  const stones=[0x817e72,0x969284,0x8d8a7b,0xbab6a7,0xc9c4af,0x67665f];
  const bare=[0xa5a292,0xb4b0a2,0x878575,0x716e65];
  function chip(batch,map,x,y,rx,ry,d,normal,color,lean=0) {
    const points=disc(0,0,rx,ry,6).map(([u,v])=>[x+u*range(.54,1.1),y+v*range(.53,1.1)+lean*u]);
    cap(batch,map,points,d,normal,color);
  }
  function scar(map,normal,points,w,tint,offset=.0028) {
    for(let i=1;i<points.length;i++) {
      const [x,y]=points[i-1], [u,v]=points[i];
      const k=w*(1-i/points.length);
      face(grit,[map(x,y,offset),map(u,v,offset),map(u+k,v+k*.5,offset),map(x+k+w/points.length,y+(k+w/points.length)*.5,offset)],normal,tint);
    }
  }
  for(const s of sides) {
    const upper=(x,y,d=0)=>[x,y,s*(slope(y)+d)];
    const lower=(x,y,d=0)=>[x,y,s*(slope(y,5)+d)];
    const toe=(x,y,d=0)=>[x,y,s*(.346+d)];
    const outward=[0,.11,s], incline=[0,1.06,s];
    const xMax=1.18, yMin=.404, yMax=.872;
    // Intersect alternating diagonal swaths with the edges of the painted field.
    for(let i=-7;i<=7;i++) {
      const x=.264*i-.16, width=.264, shift=(yMax-yMin)*.86*s;
      let polygon=[[x,yMin],[x+width,yMin],[x+width+shift,yMax],[x+shift,yMax]];
      for(const side of sides) {
        const output=[];
        for(let j=0;j<polygon.length;j++) {
          const a=polygon[j],b=polygon[(j+1)%polygon.length];
          const ia=a[0]*side<=xMax, ib=b[0]*side<=xMax;
          if(ia)output.push(a);
          if(ia!==ib)output.push([side*xMax,a[1]+(b[1]-a[1])*(side*xMax-a[0])/(b[0]-a[0])]);
        }
        polygon=output;
      }
      if(polygon.length<3)continue;
      const color=i%2 ? 0x292f30 : 0xe5a828;
      face(paint,polygon.map(p=>upper(...p,.001)),outward,polygon.map(p=>shade(color,.83+.43*(p[1]-yMin))));
    }
    for(let i=0;i<92;i++) {
      const x=range(-1.177,1.177), y=range(.404,.872);
      const edge=i<46 ? pick([yMin,yMax])+range(-.006,.008) : y;
      const size=range(.008,.044)*(i<46?1.2:.87);
      const lean=range(-.45,.45), extent=range(.0024,.012);
      chip(grit,upper,x,edge,size,extent,.0018,outward,pick(bare),lean);
      if(i%2===0) {
        const x2=x+size*range(.8,1.5);
        chip(grit,upper,x2,edge+lean*(x2-x)+range(-.012,.012),size*.41,extent*.58,.0022,outward,pick(bare),lean);
      }
    }
    for(let i=0;i<6;i++) {
      const x=range(-1.025,1.025),y=range(.477,.82),lean=range(-.16,.16);
      chip(grit,upper,x,y,range(.06,.13),.0033,.0026,outward,0xa9a79c,lean);
      chip(grit,upper,x+.01,y-.011,.051,.002,.0027,outward,0xb4ad9b,lean);
    }
    for(let i=0;i<126;i++) {
      const x=range(-1.395,1.395), y=range(.201,.326);
      chip(grit,lower,x,y,range(.004,.022),range(.002,.007),.0012+random()*.0005,incline,pick(stones));
    }
    for(let i=0;i<90;i++) {
      const x=range(-1.385,1.385),y=range(.031,.16);
      if(Math.abs(Math.abs(x)-fork)<.22)continue;
      chip(grit,toe,x,y,range(.004,.035),range(.002,.009),.0015+random()*.0005,[0,0,s],pick(stones));
    }
    for(let i=0;i<68;i++) {
      const x=range(-1.38,1.38), y=pick([range(.374,.395),range(.884,.913)]);
      chip(grit,upper,x,y,range(.004,.026),range(.002,.006),.0013+random()*.0005,outward,pick(stones));
    }
    // Tie holes left by the casting form, and a few short impact cracks.
    for(const x of [-1.08,-.29,.29,1.08]) {
      cap(grit,lower,disc(x,.266,.03,.021),.002,incline,0xc2bdac);
      cap(grit,lower,disc(x,.268,.026,.018),.0026,incline,0x74736a);
      cap(grit,lower,disc(x,.27,.019,.013),.0033,incline,0x4a4b46);
      cap(grit,lower,disc(x,.269,.011,.007),.004,incline,0x636053);
    }
    const mirror=pts=>pts.map(([x,y])=>[s*x,y]);
    scar(upper,outward,mirror([[-.849,.921],[-.887,.845],[-.867,.822],[-.913,.761],[-.904,.735],[-.949,.681]]),.01,0x545249);
    scar(upper,outward,mirror([[-.869,.822],[-.806,.81],[-.787,.789]]),.005,0x646153,.0031);
    scar(lower,incline,mirror([[.886,.194],[.92,.233],[.912,.255],[.948,.271],[.952,.309]]),.011,0x59564d);
    scar(lower,incline,mirror([[.917,.234],[.979,.231],[1.002,.245]]),.006,0x646155,.0031);

    for(const t of sides) {
      const x=1.294*t, y=.656;
      const back=plate(x,y,.135,.249,.02), front=plate(x,y,.119,.233,.016);
      rim(guards,upper,back,front,0,.017,0x595b55);
      cap(guards,upper,front,.017,outward,0x33393a);
      const bezel=plate(x,y,.097,.151,.01), glass=plate(x,y,.078,.134,.009);
      rim(guards,upper,bezel,glass,.017,.024,0xc6bda3);
      rim(lens,upper,glass,plate(x,y,.069,.125,.006),.024,.031,0xcf4819);
      cap(lens,upper,plate(x,y,.069,.125,.006),.031,outward,0xf37619);
      for(let k=0;k<4;k++)cap(lens,upper,plate(x,y+.041-k*.027,.061,.012,.003),.0318,outward,k?0xffa431:0xffd482);
      for(const sign of sides) {
        const hole=disc(x,y+sign*.095,.011,.011,6), bolt=disc(x,y+sign*.095,.009,.009,6);
        rim(guards,upper,hole,bolt,.017,.022,0x8a877c);
        cap(guards,upper,bolt,.022,outward,0xd5ceb4);
      }
    }
    const end=(z,y,d)=>[s*(span-.002+d),y,z];
    for(let i=0;i<47;i++){
      const y=range(.034,.31), z=range(-.146,.146);
      chip(grit,end,z,y,range(.003,.017),range(.003,.012),.001+random()*.0005,[s,0,0],pick(stones));
    }
  }

  // Cylindrical pins and one continuous bent bar per lifting bail.
  function tube(batch,a,b,r,color) {
    const pos=V(a), axis=V(b).sub(pos), u=new T.Vector3(1,0,0);
    const v=axis.clone().normalize().cross(u).normalize();
    const ring = disc(0,0,r,r).map(([x,y])=>pos.clone().addScaledVector(u,x).addScaledVector(v,y));
    for(let i=0;i<ring.length;i++) {
      const p=ring[i], q=ring[(i+1)%ring.length];
      face(batch,[p,q,q.clone().add(axis),p.clone().add(axis)].map(v=>v.toArray()),p.clone().sub(pos).toArray(),color);
    }
  }
  const crown=(x,z,d)=>[x,.956+d,z];
  for(let j=0;j<47;j++){
    chip(grit,crown,range(-1.36,1.36),range(-.057,.057),range(.004,.025),range(.002,.009),.0011+random()*.0004,[0,1,0],pick(stones));
  }
  for(const x of [-.803,.803]) {
    for(const s of sides) {
      const a=disc(x+s*.07,0,.037,.037,8), b=disc(x+s*.07,0,.028,.028,8);
      rim(irons,crown,a,b,0,.009,0x575447);
      cap(irons,crown,b,.009,[0,1,0],0x817b68);
    }
    const arc = Array.from({length:11},(_,i)=>Math.PI*i/10);
    const rail = [[.07,.955,0],...arc.map(a=>[.07*Math.cos(a),.981+.07*Math.sin(a),a]),[-.07,.955,Math.PI]];
    const rings=rail.map(([u,y,a])=>disc(0,0,.013,.013,9).map(([r,z])=>[x+u+r*Math.cos(a),y+r*Math.sin(a),z]));
    for(let i=1;i<rings.length;i++)for(let j=0;j<9;j++){
      const k=(j+1)%9;
      const p=rings[i-1],q=rings[i], [u,y]=rail[i-1];
      const normal=V(p[j]).add(V(p[k])).multiplyScalar(.5).sub(V([x+u,y,0]));
      face(irons,[p[j],p[k],q[k],q[j]],normal.toArray(),i===1||i===12?0x6f5541:0x595c56);
    }
  }
  for(const b of batches) {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({vertexColors:true,roughness:b.roughness,metalness:b.metalness});
    m.name=b.name;
    const mesh=new T.Mesh(g,m);
    mesh.name=b.name;
    root.add(mesh);
  }
  return root;
}
