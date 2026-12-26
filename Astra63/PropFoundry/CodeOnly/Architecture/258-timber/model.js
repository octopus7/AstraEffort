import * as THREE from 'three';

// 목골 창문 벽. Snap X edges at ±2 m, floor at 0, wall head at 3 m.
// Plaster, open shutters and the full sill all fit inside the 0.2 m module.
export const view = [.39,.27,1];
export function createProp() {
  const root=new THREE.Group();
  root.name='목골 창문 벽';
  let s=921834;
  const rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+rand()*(b-a);
  const {sin,cos,PI,max,min,abs}=Math, tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const light=(c,a)=>new THREE.Color(c).multiplyScalar(a);
  const mix=(c,d,t)=>new THREE.Color(c).lerp(new THREE.Color(d),max(0,min(1,t)));
  const groups=[];
  function batch(name,roughness,metalness=0) {
    const data={name,p:[],c:[],uv:[],f:[],
      mat:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true})};
    groups.push(data);
    return data;
  }
  const oak=batch('Smoke-darkened oak timbers',.78);
  const frame=batch('Waxed chestnut window joinery',.58);
  const plaster=batch('Pale limewash • warm trowelled plaster',.96);
  const green=batch('Weathered juniper-green shutters',.73);
  const glass=batch('Uneven blue-green crown glass',.19,.29);
  const iron=batch('Forged iron • strap hinges and leads',.53,.62);
  const pegs=batch('Split oak trenails',.66);
  function vertex(b,p,c,u=0,v=0) {
    c=new THREE.Color(c);
    b.p.push(p.x,p.y,p.z);
    b.c.push(c.r,c.g,c.b);
    b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function panel(b,pts,tints,normal) {
    const n=pts.length,ids=pts.map((p,i)=>vertex(b,p,tints[i],(i===0||i===3)?0:1,i>=2?1:0));
    const cross=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0]));
    const flip=cross.dot(normal)<0;
    for(let i=1;i<n-1;i++) {
      b.f.push(ids[0],ids[flip?i+1:i],ids[flip?i:i+1]);
    }
  }
  const oakTone=0x573225, chestnut=0x99582d, paint=0x347265;
  // Each beam has a chamfered section, darker endgrain, a broken-in
  // arris and tapered streaks following the local direction of the grain.
  function beam(b,x1,y1,x2,y2,w,z,d,tone,bevel=.012,streaks=0) {
    const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);
    const U=V(dx/L,dy/L,0),N=V(-dy/L,dx/L,0),Z=V(0,0,1);
    const p=(x,y,h)=>V(x1,y1,z).addScaledVector(U,x).addScaledVector(N,y).addScaledVector(Z,h);
    const K=min(bevel,.27*w,.29*d,.28*L),A=w*.5,B=d*.5;
    const colors=light(tone,range(.88,1.10));
    const corners=[[-A+K,-B],[A-K,-B],[A,-B+K],[A,B-K],[A-K,B],[-A+K,B],[-A,B-K],[-A,-B+K]];
    const points=(u)=>corners.map(([y,h])=>p(u,y,h));
    const left=points(0), right=points(L);
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      const norm=left[i].clone().lerp(left[j],.5).sub(p(0,0,0));
      const c=i%2?mix(colors,b===green?0xb39556:0xd99651,b===green?.16:.112):colors;
      panel(b,[left[i],right[i],right[j],left[j]],
        [light(c,.59),light(c,.82),light(c,1.18),light(c,.87)],norm);
    }
    panel(b,left,left.map(()=>light(colors,.68)),U.clone().negate());
    panel(b,right,right.map(()=>light(colors,.77)),U);
    if(!streaks) return;
    for(const side of b===green?[1]:[1,-1]) {
      const Z=V(0,0,side);
      for(let j=0;j<streaks;j++) {
        const y0=range(-.83,.83)*(A-K),start=range(.025,.64)*L;
        const len=min(L*.975-start,L*range(.18,.63));
        const width=range(.007,.029)*w;
        const tilt=range(-.077,.077)*w;
        const tint=j%4===0?mix(colors,b===green?0xdeae68:0xe29855,b===green?.38:.19):light(colors,range(.43,.80));
        let prev;
        for(let i=0;i<=5;i++) {
          const u=i/5, x=start+len*u,y=y0+tilt*u+.028*w*sin(6*u+j);
          const t=width*(.02+sin(PI*u));
          const pt=[p(x,y-t,side*(B+.00038)),p(x,y+t,side*(B+.00038))];
          if(prev) panel(b,[prev[0],pt[0],pt[1],prev[1]],[tint,tint,tint,tint],Z);
          prev=pt;
        }
      }
      if(streaks<6||rand()<.25) continue;
      const x=range(.17,.83)*L,y=range(-.36,.36)*w;
      const rx=min(.27*w,.07*L),ry=.097*w;
      for(let i=0;i<9;i++) {
        const oval=(j,f)=>p(x+rx*cos(j*tau/9)*f,y+ry*sin(j*tau/9)*f,side*(B+.00062));
        const c=light(colors,.36);
        panel(b,[oval(i,.003),oval(i,.67),oval(i+1,.67),oval(i+1,.003)],[c,c,c,c],Z);
        const ring=i<5?light(colors,.55):light(colors,1.36);
        panel(b,[oval(i,.78),oval(i,1.1),oval(i+1,1.1),oval(i+1,.78)],[ring,ring,ring,ring],Z);
      }
    }
  }
  // Infill is slightly dished along the margins, and painted on both sides.
  function infill(x1,x2,y1,y2) {
    if(x2<x1) [x1,x2]=[x2,x1];
    for(const side of [-1,1]) {
      const n=6,base=mix(0xdcc7a6,0xefdcb6,rand()), ids=[];
      for(let j=0;j<=n;j++) for(let i=0;i<=n;i++) {
        const u=i/n,v=j/n;
        const x=x1+(x2-x1)*u,y=y1+(y2-y1)*v;
        const edge=min(i,j,n-i,n-j);
        const wash=.86+.069*sin(6*x-y)+.028*cos(8*y+3*x)+range(-.061,.061)+.031*y;
        let c=light(base,wash*(edge?.97:.61));
        if(side>0&&y>1&&y<2.32&&abs(x)<1.67) c=light(c,.74);
        ids.push(vertex(plaster,V(x,y,side*(.031+(edge?range(.001,.006):0))),c,u,v));
        if(i&&j) {
          const d=ids.length-1,a=d-n-2,b=a+1,k=d-1;
          if(side>0) plaster.f.push(ids[a],ids[b],ids[d],ids[a],ids[d],ids[k]);
          else plaster.f.push(ids[a],ids[d],ids[b],ids[a],ids[k],ids[d]);
        }
      }
    }
  }
  function peg(b,x,y,z,r,shade,side=1) {
    const pt=(i,k,h)=>V(x+k*r*cos(tau*i/8+.15),y+k*r*sin(tau*i/8+.15),side*(z+h*r));
    for(let i=0;i<8;i++) {
      const d=light(shade,.53),hi=light(shade,1.33);
      const N=V(cos(tau*(i+.5)/8+.15),sin(tau*(i+.5)/8+.15),.3*side);
      panel(b,[pt(i,1,-.12),pt(i+1,1,-.12),pt(i+1,.81,.29),pt(i,.81,.29)],[d,d,hi,hi],N);
      panel(b,[pt(i,.81,.29),pt(i+1,.81,.29),pt(i,0,.36)],[shade,shade,hi],V(0,0,side));
    }
  }
  // Post and rail joinery. End faces of the two outer stiles sit on X=±2.
  for(const sign of [-1,1]) {
    beam(oak,1.918*sign,0,1.918*sign,3,.164,0,.18,oakTone,.014,11);
    beam(oak,.79*sign,.188,.79*sign,2.814,.146,0,.147,oakTone,.012,12);
    for(const [bot,top] of [[.185,.75],[.862,2.312],[2.425,2.83]]) {
      infill(.858*sign,1.843*sign,bot,top);
    }
    beam(oak,.86*sign,.805,1.84*sign,.805,.123,0,.121,0x5d3828,.011,6);
    beam(oak,.86*sign,2.37,1.84*sign,2.37,.127,0,.121,0x573123,.011,6);
    beam(oak,.829*sign,.15,1.874*sign,.791,.12,0,.102,oakTone,.009,6);
    beam(oak,1.31*sign,2.43,1.31*sign,2.818,.1,0,.115,oakTone,.009,3);
    for(const side of [-1,1]) {
      peg(pegs,.983*sign,.246,.051,.012,0x966044,side);
      peg(pegs,1.71*sign,.69,.051,.012,0x966044,side);
      for(const y of [.092,.798,2.368,2.914]) peg(pegs,1.918*sign,y,.09,.022,0x966044,side);
      for(const y of [.255,.8,2.37,2.745]) peg(pegs,.79*sign,y,.074,.019,0xa16a44,side);
    }
  }
  for(const y of [.094,2.906]) beam(oak,-1.836,y,1.836,y,.188,0,.176,oakTone,.014,13);
  infill(-.721,.721,.181,.744);
  infill(-.721,.721,2.433,2.817);
  for(const x of [-.309,.309]) beam(oak,x,.183,x,.755,.103,0,.106,0x623827,.008,3);
  beam(oak,0,2.42,0,2.816,.114,0,.113,0x593624,.01,3);
  beam(frame,-.717,.809,.717,.809,.146,0,.2,0x79411e,.016,0);
  beam(frame,-.717,2.372,.717,2.372,.152,0,.177,0x724020,.013,8);
  beam(frame,-.714,.872,.714,.872,.049,.002,.194,chestnut,.008,3);
  beam(frame,-.714,2.296,.714,2.296,.04,0,.173,chestnut,.008,2);
  for(const x of [-.676,0,.676]) {
    beam(frame,x,.892,x,2.277,.086,0,.132,chestnut,.012,5);
  }
  for(const y of [.922,2.249]) for(const s of [-1,1]) {
    beam(frame,.042*s,y,.639*s,y,.058,0,.094,chestnut,.008,2);
  }
  // Clip the diamond leaded lights exactly to each half of the reveal.
  // The raised crown on every pane catches its own sliver of light.
  function clip(poly,index,bound,dir) {
    const next=[];
    for(let i=0;i<poly.length;i++) {
      const p=poly[i],q=poly[(i+1)%poly.length];
      const a=(p[index]-bound)*dir,b=(q[index]-bound)*dir;
      if(a>=0) next.push(p);
      if(a*b<0) {
        const t=a/(a-b);
        next.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
      }
    }
    return next;
  }
  for(const xmin of [-.635,.041]) {
    const xmax=xmin+.594,lo=.947,hi=2.223;
    beam(iron,xmin,(lo+hi)/2,xmax,(lo+hi)/2,hi-lo,0,.023,0x233339,.003);
    const rx=(xmax-xmin)/4,ry=(hi-lo)/6;
    for(let i=0;i<=4;i++) for(let j=0;j<=6;j++) {
      if((i+j)%2!==0) continue;
      const x=xmin+i*rx,y=lo+j*ry;
      let poly=[[x-rx,y],[x,y-ry],[x+rx,y],[x,y+ry]];
      for(const args of [[0,xmin,1],[0,xmax,-1],[1,lo,1],[1,hi,-1]]) poly=clip(poly,...args);
      if(poly.length<3) continue;
      const center=poly.reduce(([a,b],[p,q])=>[a+p/poly.length,b+q/poly.length],[0,0]);
      const base=mix(0x215365,0x73b3b4,(y-lo)/(hi-lo)*.89+range(-.09,.14));
      const glare=.5+.5*cos(7*y-8*x);
      const shade=mix(base,0x8ed3d3,.21*glare*glare);
      for(const side of [1,-1]) {
        const front=V(0,0,side);
        const pane=([x,y],k,h)=>V(center[0]+k*(x-center[0]),center[1]+k*(y-center[1]),h*side);
        for(let p=0;p<poly.length;p++) {
          const A=poly[p],B=poly[(p+1)%poly.length];
          const brim=light(shade,B[0]>A[0]?2.79:.74);
          panel(glass,[pane(A,.904,.012),pane(B,.904,.012),pane(B,.839,.018),pane(A,.839,.018)],
            [light(shade,.62),light(shade,.65),brim,brim],front);
          const tone=([,y])=>light(shade,.95+1.15*(y-center[1]));
          panel(glass,[pane(A,.839,.018),pane(B,.839,.018),pane(center,0,.021)],
            [tone(A),tone(B),light(shade,1.08)],front);
        }
        // Slender, broken reflections in the blown glass.
        if(poly.length===4 && cos(x*11+y*9)>-.48) {
          const dx=.12*sin(y*14+x*7);
          const shape=[[-.61,-.16+dx],[-.38,.27+dx],[.13+dx,.6],[-.19,.1]];
          const pts=shape.map(([u,v])=>V(x+u*rx,y+v*ry,side*(.0211-.0027*(abs(u)+abs(v)))));
          const tint=mix(shade,0xb8f3ed,.19+.105*cos(18*x+y*7));
          panel(glass,pts,[shade,tint,tint,shade],front);
        }
      }
    }
  }
  // Shutters shown pinned open. The boards sit forward of the plaster
  // but behind the strapwork, clear of adjacent panels when tiled.
  for(const sign of [1,-1]) {
    const at=x=>sign*x;
    for(let j=0;j<4;j++) {
      const x=.882+.164*(j+.5);
      beam(green,at(x),.902,at(x),2.267,.163,.059,.036,
        mix(0x20584f,0x42816b,rand()),.006,11);
    }
    for(const y of [1.129,2.044]) {
      beam(green,at(.888),y,at(1.531),y,.109,.083,.014,paint,.004,4);
      beam(iron,at(.831),y,at(1.341),y,.039,.092,.008,0x263337,.002);
      for(const k of [-1,1]) beam(iron,at(1.326),y+k*.022,at(1.417),y,.024,.092,.007,0x314042,.001);
      beam(iron,at(.851),y-.091,at(.851),y+.091,.045,.079,.036,0x383d3c,.008);
      for(const x of [.94,1.221,1.34]) peg(iron,at(x),y,.096,.0104,0xa59770);
      peg(pegs,at(1.49),y,.09,.014,0x9f7347);
    }
    for(const y of [.949,2.221]) peg(iron,at(.677),y,.065,.016,0x3c3833);
    // Small wrought-iron shutter dogs pivot into the open boards.
    beam(iron,at(1.595),.99,at(1.595),1.093,.032,.061,.064,0x35413e,.006);
    beam(iron,at(1.466),1.036,at(1.603),1.036,.035,.086,.011,0x313638,.004);
    peg(iron,at(1.473),1.036,.086,.024,0x343933);
    peg(iron,at(1.595),1.036,.092,.016,0xab9765);
  }
  // A simple turn catch on the indoor face of the casement.
  beam(iron,0,1.399,0,1.547,.042,-.068,.014,0x53412c,.005);
  beam(iron,-.091,1.471,.074,1.489,.027,-.08,.014,0x776044,.004);
  peg(iron,0,1.481,.087,.017,0xdbac58,-1);
  for(const b of groups) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.f);
    g.computeVertexNormals();
    const part=new THREE.Mesh(g,b.mat);
    part.name=b.name;
    root.add(part);
  }
  return root;
}
