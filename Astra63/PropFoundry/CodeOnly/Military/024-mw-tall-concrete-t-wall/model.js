import * as T from 'three';

export const view = [.84, .46, 1];

// Precast wall. The outside edges, including the shoes, stay on a 2.24 m pitch.
export function createProp() {
  const root = new T.Group();
  root.name = 'Switchback | precast T-wall';
  const W = 1.12, D = .187, F = .78, tau = 2 * Math.PI;
  let seed = 240326;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = a => a[Math.floor(rand() * a.length)];
  const stone = new T.MeshStandardMaterial({name:'Limestone aggregate concrete', vertexColors:true, roughness:.96});
  const enamel = new T.MeshStandardMaterial({name:'Scuffed traffic paint', vertexColors:true, roughness:.8});
  const metal = new T.MeshStandardMaterial({name:'Oxidised lifting steel', vertexColors:true, roughness:.59, metalness:.5});
  const batches = [];
  function batch(name, material = stone) {
    const position = [], color = [], uv = [];
    batches.push({name,material,position,color,uv});
    // Dominant-axis UVs preserve scale across the facets of the casting.
    function tri(a,b,c,tint,sa=1,sb=1,sc=1) {
      const n = new T.Triangle(...[a,b,c].map(v=>new T.Vector3(...v))).getNormal(new T.Vector3());
      if (!n.lengthSq()) return;
      const facing = n.toArray().map(Math.abs);
      const drop = facing.indexOf(Math.max(...facing));
      const rgb = new T.Color(tint);
      function put(v,s) {
        position.push(...v);
        color.push(rgb.r*s,rgb.g*s,rgb.b*s);
        uv.push(v[drop===0 ? 2 : 0],v[drop===1 ? 2 : 1]);
      }
      put(a,sa);put(b,sb);put(c,sc);
    }
    function quad(a,b,c,d,tint,low=1,high=1) {
      tri(a,b,c,tint,low,low,high);
      tri(a,c,d,tint,low,high,high);
    }
    function patch(shape,tint,project,holes=[],shade=()=>1) {
      const vec = xy => xy.map(v=>new T.Vector2(...v));
      const pts = [shape,...holes].flat();
      const xyz = pts.map(v=>project(...v));
      const light = pts.map(v=>shade(...v));
      const faces = T.ShapeUtils.triangulateShape(vec(shape),holes.map(vec));
      for (const [i,j,k] of faces) tri(xyz[i],xyz[j],xyz[k],tint,light[i],light[j],light[k]);
    }
    return {tri,quad,patch};
  }
  const sole = batch('Flared base and fork passages');
  const form = batch('Chamfered pours and keyed edges');
  const ties = batch('Impressed form ties');
  const grain = batch('Spalls, aggregate and water streaks');
  const paint = batch('Worn wayfinding chevrons and clearance band',enamel);
  const rust = batch('Oxide blooms around lift sockets');
  const wire = batch('Forged hoisting bails and ferrules',metal);

  // Loop around the plan. The narrow steps on both ends form the recessed joint.
  function section(y,z=D,w=W,c=.056) {
    const end = s=>[
      [s*(w-c),y,s*z],[s*w,y,s*(z-c)],[s*w,y,s*.084],
      [s*(w-.032),y,s*.051],[s*(w-.032),y,-s*.051],
      [s*w,y,-s*.084],[s*w,y,-s*(z-c)],[s*(w-c),y,-s*z]
    ];
    return [...end(1),...end(-1)];
  }
  const tieRows = [.835,1.688,2.525,3.288], tieX = .798;
  const faceAt = (s,z) => (x,y)=>[x*s,y,z*s];
  const circle = (x,y,r,n=10) => Array.from({length:n},(_,i)=>[x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n)]);
  function socket(s,x,y) {
    const rings = [[.045,0],[.034,.007],[.032,.025],[.022,.025],[.019,.021]];
    let previous;
    for (const [i,[r,d]] of rings.entries()) {
      const next = circle(x,y,r).map(v=>faceAt(s,D-d)(...v));
      if (previous) {
        for (let k=0;k<10;k++) {
          const j=(k+1)%10;
          ties.quad(previous[k],previous[j],next[j],next[k],['',0x938f81,0x59574f,0x454742,0x847c6b][i]);
        }
      }
      previous=next;
    }
    ties.patch(circle(x,y,.019),0x766e60,faceAt(s,D-.021));
  }
  function course(bottom,top,tint,low=1,high=1,mode='plain',chip=-1) {
    for (let i=0;i<16;i++) {
      const j=(i+1)%16, k=i%8;
      if (k===7 && mode==='sole') continue;
      if (k===7 && mode==='holes') {
        const s=i===15?1:-1;
        const outline=[bottom[i],bottom[j],top[j],top[i]].map(([x,y])=>[s*x,y]);
        const openings=[];
        for (const y of tieRows) if (y>bottom[i][1] && y<top[i][1]) {
          for (const x of [-tieX,tieX]) {
            openings.push(circle(x,y,.045));
            socket(s,x,y);
          }
        }
        const gradient=(_,y)=>T.MathUtils.lerp(low,high,(y-bottom[i][1])/(top[i][1]-bottom[i][1]));
        form.patch(outline,tint,faceAt(s,D),openings,gradient);
        continue;
      }
      if (i===chip) {
        form.tri(bottom[i],bottom[j],top[j],0x898174);
        form.tri(bottom[i],top[j],top[i],0x938d80);
        continue;
      }
      const shade=[1.047,.94,.83,.38,.65,.94,1.047,1][k];
      (mode==='sole'?sole:form).quad(bottom[i],bottom[j],top[j],top[i],tint,low*shade,high*shade);
    }
  }
  // The fork slots run all the way through the foot. Both entrances have a bevel.
  const aperture = (x,b) => [[x-.229-b,0],[x-.198-b,.032],[x-.198-b,.129+b],
    [x-.168-b,.159+b],[x+.168+b,.159+b],[x+.198+b,.129+b],[x+.198+b,.032],[x+.229+b,0]];
  const shoeBottom=section(0,F),shoeEdge=section(.312,F);
  course(shoeBottom,shoeEdge,0x928d7f,.57,1,'sole');
  for (const s of [1,-1]) {
    const outline=[[-1.064,0],...aperture(-.55,.018),...aperture(.55,.018),[1.064,0],[1.064,.312],[-1.064,.312]];
    sole.patch(outline,0x969183,faceAt(s,F),[],(_,y)=>.59+1.4*y);
    const outside=aperture(.55,.018), throat=aperture(.55,0);
    for (let k=0;k<throat.length-1;k++) {
      const a=throat[k], b=throat[k+1];
      for (const depth of [1,-1]) {
        const lip=faceAt(s,F*depth),inside=faceAt(s,(F-.025)*depth);
        const v=[lip(...outside[k]),inside(...a),inside(...b),lip(...outside[k+1])];
        if (depth<0) v.reverse();
        sole.quad(...v,0x898474,.88,.88);
      }
      const near=faceAt(s,F-.025),far=faceAt(s,-F+.025);
      sole.quad(near(...a),far(...a),far(...b),near(...b),0x58584f);
    }
    const end = shoeBottom.slice(s===1?0:8,s===1?8:16).map(([x,,z])=>[x*s,z*s]);
    sole.patch([[.797,F],...end,[.797,-F],[.779,-F+.025],[.779,F-.025]],0x5f5c55,(x,z)=>[s*x,0,s*z]);
  }
  sole.patch([[-.303,F],[.303,F],[.321,F-.025],[.321,.025-F],[.303,-F],[-.303,-F],[-.321,.025-F],[-.321,F-.025]],
    0x5f5c55,(x,z)=>[x,0,z]);
  let last=shoeEdge;
  function add(next,tint,low,high,mode,chip) {
    course(last,next,tint,low,high,mode,chip);
    last=next;
  }
  add(section(.352,.74),0xaaa592);
  add(section(.379,.624),0x969282,1,.96);
  add(section(.465,.335),0x8d897c,1,.91);
  add(section(.613,.222),0x969080,.81,.95);
  add(section(.713),0x9f9b8d,.95,1);
  function seam(y) {
    add(section(y-.007,D-.017,W-.013,.05),0x7c796e,.84,.69);
    add(section(y+.007,D-.017,W-.013,.05),0x605f57,.81,.86);
    add(section(y+.022),0xb6b19e,.78,1);
  }
  function fracture(y,corner,tint,shade) {
    // Irregular broken chamfer exposing a darker aggregate core.
    const a=corner>0?0:8;
    add(section(y),tint,shade-.042,shade,'holes');
    for(const [dy,dx,dz] of [[.031,.059,.011],[.058,.036,.028],[.093,.112,.041],[.142,.057,.027],[.153,.039,.009],[.191,0,0]]) {
      const ring=section(y+dy);
      ring[a][0]-=corner*dx;
      ring[a+1][2]-=corner*dz;
      add(ring,tint,shade,shade,'plain',a);
    }
  }
  seam(.735);
  add(section(1.535),0xa29e92,.85,1,'holes');
  seam(1.557);
  fracture(2.208,-1,0xaaa798,.94);
  add(section(2.643),0xaaa798,.94,1,'holes');
  seam(2.665);
  fracture(2.872,1,0xaba899,.968);
  add(section(3.464),0xaba899,.968,1,'holes');
  seam(3.486);
  add(section(3.601),0xaba79a,.88,.99);
  add(section(3.64,D-.039,W-.039,.039),0xc6c0b1);
  form.patch(last.map(([x,,z])=>[x,z]),0xb6b1a3,(x,z)=>[x,3.64,-z]);

  // Hand-cut paint stencils and small islands of exposed aggregate.
  function fleck(layer,s,x,y,z,rx,ry,tint,skew=0) {
    const poly=[];
    for (let i=0;i<6;i++) {
      const a=tau*(i+.17)/6, r=.6+.49*rand(), t=Math.sin(a)*r;
      poly.push([x+rx*(Math.cos(a)*r+t*skew),y+ry*t]);
    }
    layer.patch(poly,tint,faceAt(s,z));
  }
  function stripeClip(points,side,edge) {
    const result=[];
    for(let i=0;i<points.length;i++) {
      const [x,y]=points[i], [u,v]=points[(i+1)%points.length];
      if (x*side<edge) result.push([x,y]);
      if ((x*side<edge)!==(u*side<edge)) result.push([edge*side,y+(v-y)*(edge*side-x)/(u-x)]);
    }
    return result;
  }
  for (const s of [1,-1]) {
    const chipY=s===1?2.965:2.301;
    const grit = [0x969081,0x888479,0xc4bfb0,0xcbc5b6,0xaba798];
    for (let i=0;i<176;i++) {
      const x=(rand()-.5)*2.068,y=.806+rand()*2.61;
      if (Math.abs(Math.abs(x)-tieX)<.088 && tieRows.some(t=>Math.abs(t-y)<.09)) continue;
      if (x>.92 && Math.abs(y-chipY)<.139) continue;
      if (Math.abs(y-1.557)<.068||Math.abs(y-2.665)<.064||(y>.917&&y<1.451)) continue;
      const r=.004+rand()**3*.023;
      fleck(grain,s,x,y,D+.00022+i*.0000014,r,r*(.27+.54*rand()),pick(grit),rand()-.5);
    }
    for (const y of [1.535,2.643,3.464]) {
      for(let i=0;i<16;i++) {
        const x=rand()*2-.99, w=.008+rand()*.048;
        const h=.01+rand()**3*.22;
        if (Math.abs(Math.abs(x)-tieX)<.12 || x>.922 && y===2.643 && s<0) continue;
        grain.patch([[x-w,y],[x-.45*w,y-h*.32],[x-.09*w,y-h],[x+.4*w,y-h*.27],[x+w,y]],
          pick([0xaba798,0x9e9a8c,0xa39d90]),faceAt(s,D+.0005+i*.000018));
      }
    }
    function fissure(path,width) {
      const a=path.map(([x,y])=>[x,y+chipY]);
      const b=a.map(([x,y],i)=>[x,y+width*(1-i/a.length)]);
      grain.patch([...a,...b.reverse()],0x635d54,faceAt(s,D+.00094));
    }
    fissure([[.946,-.006],[.886,.034],[.835,.021],[.759,.088],[.636,.114],[.628,.145],[.523,.202]],.014);
    fissure([[.755,.084],[.722,.045],[.624,.042],[.588,-.031],[.478,-.062]],.008);
    fleck(grain,s,.889,chipY-.047,D+.00094,.031,.018,0x807a6c);
    fleck(grain,s,.93,chipY+.089,D+.00094,.029,.021,0x756e61);
    // A faded pair of white arrows points consistently along the tiled run.
    for (const x of [-.232,.232]) {
      const arrow=[[x-.235,1.809],[x-.014,1.809],[x+.266,2.104],[x-.014,2.399],[x-.235,2.399],[x+.047,2.104]];
      paint.patch(arrow.map(([u,v])=>[s*u,v]),s>0?0xf6ebc8:0xeee4c7,faceAt(s,D+.00125));
      for (let i=0;i<19;i++) {
        const h=(rand()-.5)*.574;
        fleck(paint,s,s*(x+.16-Math.abs(h)*.95+(rand()-.5)*.218),2.104+h,D+.00155+i*.000018,
          .008+rand()*.029,.004+rand()*.017,pick([0xb5b0a4,0xaca698,0xc6c1af]));
      }
    }
    const y0=.96, y1=1.4;
    paint.patch([[-1.064,y0],[1.064,y0],[1.064,y1],[-1.064,y1]],0x353e3e,faceAt(s,D+.0012),[],(_,y)=>y===y0?.87:1.07);
    for(let n=-3;n<2;n++) {
      const x=.56*n-.205;
      let polygon=[[x,y0],[x+.279,y0],[x+.68,y1],[x+.401,y1]];
      polygon=stripeClip(stripeClip(polygon,-1,1.064),1,1.064);
      if (polygon.length>=3) paint.patch(polygon,0xe2a63c,faceAt(s,D+.00165),[],(_,y)=>y===y0?.86:1.08);
    }
    for(let i=0;i<86;i++) {
      const x=(rand()-.5)*2.042, edge=rand();
      const y=edge<.38 ? y0+rand()*.023:edge<.74 ? y1-rand()*.024:y0+rand()*.44;
      const w=.007+rand()**3*.039;
      fleck(paint,s,x,y,D+.002+i*.000009,w,.004+rand()*.018,pick([0xaba698,0x908d80,0xb7b2a1,0x7c776d]),.25);
    }
    for (const x of [-.55,.55]) {
      paint.patch([[x-.149,.22],[x+.149,.22],[x+.149,.272],[x-.149,.272]],0x433f39,faceAt(s,F+.00085));
      paint.patch([[x-.125,.227],[x+.125,.227],[x+.125,.265],[x-.125,.265]],0xd9a340,faceAt(s,F+.00122));
    }
    for (let i=0;i<60;i++) {
      const x=(rand()-.5)*2.045, y=rand()*.285+.012;
      if(Math.abs(Math.abs(x)-.55)<.27) continue;
      fleck(grain,s,x,y,F+.00026+i*.000006,.009+rand()*.028,.004+rand()*.012,pick([0x716b60,0x6b665e,0xaaa394]));
    }
    // Rain scours down the battered shoulder and chips the toe along the outer edges.
    for (let i=0;i<44;i++) {
      const x=rand()*1.96-.98, v=rand()*.242+.359;
      const project=(u,z)=>[-s*u,.379+(.624-z)*(.086/.289)+.00058+i*.000009,s*z];
      const w=rand()*.029+.004;
      grain.patch([[x-w,v],[x,v-.011],[x+w,v+.002],[x+w*.2,v+.017]],
        pick([0x706e61,0x7c776c,0xa5a190,0xaca998]),project);
    }
  }

  // Two hoisting bails, each with worn shoulders and flared socket collars.
  function lathe(x,levels) {
    let before;
    for(const [y,r,tint] of levels) {
      const row=circle(x,0,r,12).map(([u,v])=>[u,y,v]);
      if (before) for(let k=0;k<row.length;k++) {
        const j=(k+1)%row.length;
        wire.quad(before[j],before[k],row[k],row[j],tint);
      }
      before=row;
    }
  }
  for (const x0 of [-.675,.675]) {
    for (const x of [x0-.119,x0+.119]) {
      lathe(x,[[3.638,.069],[3.649,.069,0x503d33],[3.657,.056,0x886044],[3.657,.045,0x997356],
        [3.671,.041,0x715240],[3.682,.041,0x514943],[3.687,.034,0x938171],[3.687,.029,0x534e49]]);
      for (const s of [1,-1]) {
        const v=s*x;
        for (let i=0;i<4;i++) {
          const u=v+rand()*.086-.043,h=.018+.072*rand(),w=.005+rand()*.016;
          rust.patch([[u-w,3.601],[u-.003,3.601-h],[u+.004,3.601-h*.64],[u+w,3.601]],
            pick([0x89654b,0x997656,0xa38568]),faceAt(s,D+.0005+i*.00008));
        }
      }
    }
    const path=[[-.119,3.68,Math.PI]];
    for(let i=0;i<=12;i++) {
      const a=Math.PI-i*Math.PI/12;
      path.push([.119*Math.cos(a),3.766+.119*Math.sin(a),a]);
    }
    path.push([.119,3.68,0]);
    let prev;
    for (const [i,[dx,y,a]] of path.entries()) {
      const row=circle(0,0,.032).map(([r,z])=>[x0+dx+r*Math.cos(a),y+r*Math.sin(a),z]);
      if(prev) for (let k=0;k<10;k++) {
        const j=(k+1)%10;
        const base=i<=2 || i>=13;
        let tint=base?0x80553c:i>=5 && i<=9 && k>=4 && k<=6?0xb1afa2:0x514b43;
        if (rand()<.13) tint=pick([0x99633f,0x6f5040,0x685541]);
        wire.quad(prev[k],prev[j],row[j],row[k],tint);
      }
      prev=row;
    }
  }
  for (const {name,material,position,color,uv} of batches) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    root.add(mesh);
  }
  return root;
}
