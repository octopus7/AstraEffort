import * as T from 'three';

export const view = [.58, .36, 1];

// Dimensions are authored in millimetres. Each sewn assembly batches its
// panels by material before being converted to metre-scale geometry.
export function createProp() {
  const root = new T.Group();
  root.name = 'Ridgeline plate carrier';
  const mat = (name, color, roughness = .91, metalness = 0) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness});
  const lining = mat('Charcoal spacer mesh', 0x252c28);
  const binding = mat('Edge binding', 0x414b38);
  const body = mat('Ranger green nylon', 0x667050);
  const web = mat('Olive woven tape', 0x85835c);
  const drab = mat('Loden twill', 0x535e42);
  const tape = mat('Coyote webbing', 0xa08757);
  const flap = mat('Brushed canvas', 0xc1a474);
  const thread = mat('Khaki thread', 0xdbbf8a);
  const buckle = mat('Moulded graphite', 0x242a29, .61);
  const tongue = mat('Graphite latch', 0x3b4745, .55);
  const steel = mat('Gunmetal', 0x596465, .44, .6);
  const ember = mat('Safety orange', 0xe66932);
  const rust = mat('Oxide red', 0xa43f29);
  const cream = mat('Unbleached linen', 0xefe4c3);
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const sections = [];
  let part;
  function section(name) {
    part = {name, batches: new Map()};
    sections.push(part);
  }
  function triangle(m,a,b,c) {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if (n.lengthSq() < 1e-10) return;
    if (!part.batches.has(m)) part.batches.set(m, {p:[],uv:[]});
    const {p,uv} = part.batches.get(m);
    // Project onto the face's major plane to keep narrow hems usable.
    const [u,v] = Math.abs(n.x) > Math.max(Math.abs(n.y),Math.abs(n.z)) ?
      ['z','y'] : Math.abs(n.y)>Math.abs(n.z) ? ['x','z'] : ['x','y'];
    for (const q of [a,b,c]) {
      p.push(q.x*.001,q.y*.001,q.z*.001);
      uv.push(.5+q[u]*.001,.5+q[v]*.001);
    }
  }
  function loft(m, rings, curvedCaps=false) {
    const count = rings[0].length;
    const first = rings[0], last = rings.at(-1);
    const mid = r => r.reduce((s,p)=>s.add(p), V(0,0,0)).multiplyScalar(1/count);
    if (curvedCaps) {
      // Pair the inner and outer samples across the thickness. A centre
      // fan would cut across the curved collar and the rolled bottom edge.
      for (const [ring,reverse] of [[first,true],[last,false]]) {
        function quad(i,j,k,l) {
          if (reverse) [j,l]=[l,j];
          triangle(m,ring[i],ring[j],ring[k]);
          triangle(m,ring[i],ring[k],ring[l]);
        }
        const n=(count-4)/2;
        for (let i=0;i<n-1;i++) quad(i,i+1,2*n-i,2*n+1-i);
        quad(n-1,n,n+1,n+2);
        quad(count-3,count-2,count-1,0);
      }
    } else {
      const a = mid(first), b = mid(last);
      for(let i=0;i<count;i++) {
        const j=(i+1)%count;
        triangle(m,a,first[j],first[i]);
        triangle(m,b,last[i],last[j]);
      }
    }
    for (let i=0;i<count;i++) {
      const j=(i+1)%count;
      for (let k=1;k<rings.length;k++) {
        const f=rings[k-1], t=rings[k];
        triangle(m,f[i],f[j],t[i]);
        triangle(m,t[i],f[j],t[j]);
      }
    }
  }
  function tile(m, frame, x,y,z,w,h,d,corner=1,bevel=0) {
    const ring = (dz,shrink) => {
      const a=w/2-shrink, b=h/2-shrink, r=Math.min(a*.92,b*.92,Math.max(.1,corner-shrink*.6));
      return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]]
        .map(([u,v])=>frame(x+u,y+v,z+dz));
    };
    const e = Math.min(bevel,d*.7,w*.33,h*.33);
    const rings = [ring(-d/2,0),ring(d/2-e,0)];
    if (e) rings.push(ring(d/2,e));
    loft(m,rings);
  }
  // A soft rectangular profile swept around the body or over the shoulder.
  // Rows contain a centre point, width, thickness and optional edge radius.
  function strap(m, rows, axis = V(1,0,0), off=0) {
    loft(m,rows.map(([p,w,d,r=3],i) => {
      const prev=rows[Math.max(0,i-1)][0], next=rows[Math.min(rows.length-1,i+1)][0];
      const out=axis.clone().cross(next.clone().sub(prev)).normalize();
      const a=w/2,b=d/2, e=Math.min(r,a*.78,b*.78);
      return [[-a+e,b],[a-e,b],[a,b-e],[a,-b+e],[a-e,-b],[-a+e,-b],[-a,-b+e],[-a,b-e]]
        .map(([s,t])=>p.clone().addScaledVector(axis,s).addScaledVector(out,t+off));
    }));
  }
  function cord(m,points,r,n=6) {
    loft(m,points.map((p,i)=>{
      const tangent=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]).normalize();
      const ax=Math.abs(tangent.z)>.94 ? V(0,1,0) : V(0,0,1);
      const u=ax.cross(tangent).normalize(), v=tangent.clone().cross(u);
      return Array.from({length:n},(_,k)=>p.clone().addScaledVector(u,r*Math.cos(2*Math.PI*k/n)).addScaledVector(v,r*Math.sin(2*Math.PI*k/n)));
    }));
  }
  const front = (x,y,z=0) => V(x,y,144-.00118*x*x-.00036*Math.max(0,y-168)**2+z);
  const back = (x,y,z=0) => V(-x,y,-141+.00106*x*x+.00021*Math.max(0,y-190)**2-z);
  const along = V(0,-1,0);

  for (const [face,label,extra] of [[front,'Chest',0],[back,'Back',14]]) {
    section(label+' armour sleeve');
    // Tapered armholes and a scooped neck. The rim rolls over an inset
    // inner pad, and the woven outside follows the curve of the ribs.
    function plate(m, inset, z, depth) {
      const points = [[0,144],[4,152],[12,158],[27,161],[165,161],[193,155],[212,144],
        [238,130],[315+extra,123],[330+extra,117],[335+extra,109]];
      const rows=points.map(([h,w],i)=>{
        const a=w-inset, y=h+(h<100?inset:h>300?-inset:0);
        const edge = i===0||i===points.length-1?3:i===1||i===points.length-2?1:0;
        const pt=(x,t)=>face(x,y-Math.max(0,(h-245-extra)/90)**2*Math.max(0,24-.003*x*x),z+t);
        const xs=[-a+5,-a*.75,-a*.5,-a*.25,0,a*.25,a*.5,a*.75,a-5];
        return [
          ...xs.map(x=>pt(x,-edge)),pt(a,-4),pt(a,-depth+4),
          ...xs.reverse().map(x=>pt(x,-depth+edge)),pt(-a,-depth+4),pt(-a,-4)
        ];
      });
      loft(m,rows,true);
    }
    plate(lining,3,-17,20);
    plate(binding,0,-4,17);
    plate(body,7,0,12);
    for (const side of [-1,1]) {
      const insetPad=[[15,105,42,8],[25,105,59,16],[44,105,63,18],[175,105,63,18],
        [210,99,54,18],[272,81,41,18],[295,83,39,16],[303,83,30,10],[305,83,23,7]];
      const normal=V(1,0,-side*.218).normalize();
      strap(binding,insetPad.map(([y,x,w,d])=>[face(side*x,y,-38),w,d,6]),normal);
      strap(drab,insetPad.slice(1,-1).map(([y,x,w,d])=>[face(side*x,y,-43),w-9,d-6,4]),normal);
      const sideSeam = [[143,10],[150,20],[150,162],[144,190],[134,208],[120,236],[113,312+extra],[107,324+extra]];
      cord(web,sideSeam.map(([x,y])=>face(side*x,y,.3)),1.15,5);
    }
    section(label+' woven loops');
    function molle(y,n) {
      const pitch=41;
      for (let j=0;j<n;j++) {
        const x=(j-(n-1)*.5)*pitch;
        const rows=[[-20.7,1],[-16,3],[1,4],[16,3],[20.7,1]];
        strap((j+Math.floor(y))%4===0?body:web,rows.map(([dx,z])=>[face(x+dx,y,z),22,3.6]),along);
        tile(binding,face,x-18,y,4,2.5,20,2);
      }
    }
    if (face===front) {
      molle(205,6);
      molle(238,5);
    } else {
      for (const y of [54,93,132,171,210,249]) molle(y,6);
    }
  }

  for(const sign of [-1,1]) {
    section(sign===1?'Right cummerbund':'Left cummerbund');
    const arc=[[125,93],[151,97],[172,90],[192,76],[205,55],[211,30],[213,0],
      [209,-34],[197,-64],[178,-87],[154,-97],[125,-94]];
    const band = (m,y,w,d,z,route=arc) => {
      const path=sign===1?route:[...route].reverse();
      strap(m,path.map(([x,t])=>[V(x*sign,y,t),w,d,4]),along,z);
    };
    band(lining,105,148,20,0);
    band(binding,105,140,12,10);
    band(body,105,124,6,16);
    for(const y of [66,106,146]) band(web,y,22,5,20);
    for(const [start,end] of [[1,3],[5,7],[8,10]]) {
      const piece=arc.slice(start,end+1);
      const [[x,z],[xx,zz]]=piece;
      band(drab,105,134,7,23,[[x*.55+xx*.45,z*.55+zz*.45],[xx,zz]]);
    }
    // Wide quick-release plates at the front corners of the belt.
    const mount=(x,y,z)=>V(sign*194+.8*x+sign*.6*z, y,103-sign*.6*x+.8*z);
    tile(buckle,mount,0,106,1,57,86,12,8,2);
    tile(tongue,mount,0,106,8,46,70,7,6,2);
    for (const y of [87,106,125]) {
      tile(buckle,mount,0,y,11,37,8,4,2);
      tile(body,mount,0,y,13,27,5,3);
    }
    tile(tape,mount,-sign*21,106,13,12,74,8,4,2);
  }

  for(const side of [-1,1]) {
    section((side<0?'Left':'Right')+' padded shoulder');
    const arch=[
      [93,260,129,43],[94,278,132,48],[97,310,128,48],[101,338,120,51],
      [107,359,108,62],[112,382,90,68],[116,399,68,70],[119,410,40,71],
      [120,415,10,72],[120,414,-20,72],[118,407,-46,72],[114,394,-71,71],
      [109,378,-91,69],[103,359,-109,60],[99,337,-125,54],[96,300,-134,50],[96,266,-133,43]];
    const route = (from,to,w,d) => arch.slice(from,to+1).map(([x,y,z,a])=>[V(x*side,y,z),w||a,d,4]);
    strap(binding,route(0,16,0,16));
    strap(lining,route(3,14,0,19),V(1,0,0),-8);
    strap(body,route(4,13,0,16),V(1,0,0),4);
    strap(tape,route(0,16,37,6),V(1,0,0),12);
    strap(web,route(0,16,30,5),V(1,0,0),15);
    for (const [a,b] of [[4,5],[7,8],[11,12]]) {
      strap(drab,route(a,b,75,33),V(1,0,0),2);
      strap(body,route(a,b,72,7),V(1,0,0),18);
      for (const edge of [-1,1]) {
        const bar=route(a,b,2.8,2.4).map(([p,w,d])=>[p.add(V(edge*29,0,0)),w,d]);
        strap(web,bar,V(1,0,0),21.4);
      }
    }
    section((side<0?'Left':'Right')+' shoulder clasp');
    const face = (x,y,z)=>V(95*side+x,301+y+.14*z,146+z-.14*y);
    tile(buckle,face,0,0,1,58,60,10,8,2);
    for (const s of [-1,1]) {
      tile(tongue,face,s*23,6,6,11,35,10,4,2);
      tile(buckle,face,s*14,-4,9,6,19,8,2,1);
    }
    tile(tongue,face,0,16,8,38,11,10,3,2);
    tile(tongue,face,0,-16,8,45,12,9,3,2);
    tile(buckle,face,0,0,11,20,27,6,4,1.5);
    tile(steel,face,0,-2,14,13,4,2);
    tile(tape,face,0,-28,7,34,11,7,2,1);
    tile(ember,face,0,-30,11,23,5,2);
    tile(binding,back,side*96,294,16,55,46,22,6,2);
    tile(buckle,back,side*96,294,27,51,29,9,5,2);
    tile(web,back,side*96,294,31,37,18,8,3,1.5);
  }

  section('Ridgeline embroidered crest');
  tile(binding,front,0,270,3,116,70,10,7,2);
  tile(tape,front,0,270,9,102,58,4,4,1);
  tile(lining,front,0,270,11,97,53,4,3,1);
  // A simple ridge with a rising sun on the hook-and-loop field.
  const marking=(m,outline)=>{
    loft(m,[13,15].map(z=>outline.map(([x,y])=>front(x,y+270,z))));
  };
  marking(cream,[[-39,-14],[-28,-14],[-4,14],[-14,14]]);
  marking(cream,[[-14,14],[11,-14],[22,-14],[-4,14]]);
  marking(web,[[-16,-14],[0,-14],[-8,-4]]);
  marking(ember,[[20,3],[30,3],[35,8],[35,13],[30,18],[20,18],[15,13],[15,8]]);

  for (const i of [-1,0,1]) {
    section(['Left','Centre','Right'][i+1]+' field pocket');
    const cx=i*98, angle=i*.23, c=Math.cos(angle), s=Math.sin(angle);
    const base=front(cx,100);
    const pocket=(x,y,z)=>V(base.x+x*c+z*s, y, base.z+z*c-x*s);
    const lift = i===1?1:i===0?4:0;
    function volume(m,rows) {
      strap(m,rows.map(([y,z,w,d,r])=>[pocket(0,y+lift,z),w,d,r]),V(c,0,-s));
    }
    volume(binding,[[15,24,72,45,7],[19,25,86,55,9],[36,26,90,58,9],[149,26,90,58,8],
      [166,26,87,56,9],[171,25,79,48,8]]);
    volume(i===0?body:drab,[[22,31,76,44,8],[27,34,85,49,9],[45,35,87,50,9],
      [57,35,85,49,10],[70,35,87,50,8],[94,34,86,49,8],[143,34,87,48,9],[160,32,84,47,10]]);
    const patch=(m,x,y,z,w,h,d,r=2,b=1) => tile(m,pocket,x,y+lift,z,w,h,d,r,b);
    patch(binding,0,54,60,83,24,4,4);
    patch(body,0,54,63,80,17,4);
    for (const side of [-1,1]) {
      patch(web,side*30,54,65,3,15,2,1,0);
      const piping=[[33,58],[47,59],[70,58],[87,58],[142,56]];
      cord(web,piping.map(([y,z])=>pocket(side*34,y+lift,z)),1.25,5);
    }
    volume(tape,[[90,63,62,5,2],[97,64,78,9,3],[108,64,86,10,3],
      [148,63,89,11,3],[161,60,91,11,3],[170,52,91,11,3],[175,40,91,12,3],
      [176,19,91,12,3],[173,9,90,10,3],[165,3,88,9,3],[148,1,87,8,3]]);
    volume(flap,[[97,68,62,4,1],[106,69,79,5,2],[146,68,82,6,2],[162,65,84,6,2],
      [174,55,84,6,2],[180,41,84,6,2],[181,19,84,6,2],[178,7,84,6,2]]);
    // Bartacks, deep pull loops and a folded-over canvas lip.
    patch(binding,0,105,72,24,53,6,3);
    patch(web,0,105,76,18,50,4);
    patch(tape,0,88,78,22,14,6);
    patch(thread,0,90,81,16,2,2,1,0);
    for(const y of [119,123]) patch(binding,0,y,78,17,1.6,1.8,.5,0);
    for (const side of [-1,1]) {
      patch(thread,side*23,105,71,19,1.7,1.5,.5,0);
      patch(tape,side*36,129,71,1.7,36,1.5,.5,0);
    }
    if (i!==0) patch(steel,0,34,60,8,8,3,3.5,.6);
    if (i===1) patch(ember,29,141,72,10,16,4,1,0);
  }

  section('Side first aid pouch');
  const med = (x,y,z) => V(228+z,y, -17-x);
  const sideBag = (m,rows) => strap(m,rows.map(([y,z,w,d])=>[med(0,y,z),w,d,8]),V(0,0,-1));
  sideBag(binding,[[34,14,94,39],[39,15,103,53],[53,16,108,56],[146,15,108,55],[166,15,99,53],[174,13,79,42]]);
  sideBag(drab,[[42,26,80,30],[49,27,96,44],[63,28,98,46],[144,27,97,46],[161,26,88,43],[167,24,76,34]]);
  for (const x of [-1,1]) {
    tile(body,med,x*35,99,49,13,100,6,4,2);
    tile(web,med,x*35,121,52,12,28,4);
  }
  const zip=[[-54,63],[-54,139],[-50,159],[-41,170],[-27,175],[27,175],[41,170],[50,159],[54,139],[54,63]];
  cord(buckle,zip.map(([x,y])=>med(x,y,22)),4);
  cord(tape,zip.map(([x,y])=>med(x,y,25)),2);
  tile(steel,med,-54,143,27,10,15,7,3,1);
  cord(ember,[[-54,143,29],[-59,127,28],[-63,110,31],[-61,106,35],[-58,110,37],[-54,143,32]].map(q=>med(...q)),2);
  tile(binding,med,0,111,51,57,57,7,7,1.6);
  tile(rust,med,0,111,55,50,50,5,5,1);
  tile(cream,med,0,111,58,10,32,2.6,1);
  for (const x of [-10,10]) tile(cream,med,x,111,58,11,10,2.6,1);
  tile(tape,med,0,66,53,71,11,6,2,1.5);

  section('Rear lift handle');
  for(const x of [-57,57]) {
    tile(binding,back,x,297,5,42,52,15,4,2);
    tile(tape,back,x,295,14,31,38,9,4,1.5);
    for (const k of [-1,1]) cord(thread,[back(x+k*11,283,19),back(x-k*11,307,19)],1.25,4);
  }
  const handle = [[-59,300,12],[-56,317,22],[-48,329,30],[-36,333,34],
    [36,333,34],[48,329,30],[56,317,22],[59,300,12]];
  strap(binding,handle.map(([x,y,z])=>[back(x,y,z),22,12]),along);
  strap(body,handle.slice(2,6).map(([x,y,z])=>[back(x,y,z),26,15]),along);

  section('Rear retention cord');
  for (const sign of [-1,1]) {
    for(const y of [54,132,210]) {
      const x=sign*106;
      tile(binding,back,x,y,8,23,30,8,3,1);
      tile(buckle,back,x,y,13,13,17,6,4,1);
    }
    const path = [];
    for (let j=0;j<3;j++) {
      const x=(j===1?-106:106)*sign, y=54+j*78;
      if(j>0) {
        path.push(back(-x/2,y-58,16),back(0,y-39,sign<0?15:22),back(x/2,y-20,16));
      }
      path.push(back(x,y,14));
    }
    // Tuck each reversal into the anchor, keeping the outside turn rounded.
    cord(buckle,path.slice(0,5),3.4);
    cord(buckle,path.slice(4),3.4);
  }

  for (const {name,batches} of sections) {
    const g=new T.Group();
    g.name=name;
    for (const [m,{p,uv}] of batches) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,m);
      mesh.name=name+' - '+m.name;
      g.add(mesh);
    }
    root.add(g);
  }
  const box=new T.Box3().setFromObject(root,true);
  const pivot=box.getCenter(new T.Vector3());
  pivot.y=box.min.y;
  for (const group of root.children) group.position.sub(pivot);
  return root;
}
