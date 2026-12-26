import * as THREE from 'three';

// 지하 석벽 직선. Place at floor level every 4 m along X.
// Full 3 m course height. Both skirtings and the drip moulding
// project to Z +/- .25, and all of the horizontal joints repeat.
export const view = [.47,.325,1];

function mineralWash(R) {
  const c=document.createElement('canvas');
  c.width=1408; c.height=1056;
  const g=c.getContext('2d'),w=c.width,h=c.height;
  const patch=(x,y,r,t,shear,ink,n=9)=>{
    g.beginPath();
    for(let k=0;k<n;k++) {
      const phi=2*Math.PI*k/n, dx=r*Math.cos(phi)*(.56+R()*.44);
      g.lineTo(x+dx,y+shear*dx+t*Math.sin(phi)*(.6+.4*R()));
    }
    g.fillStyle=ink; g.fill();
  };
  const brush=(points,ink,weight)=>{
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=ink; g.lineWidth=weight; g.stroke();
  };
  const ground=g.createLinearGradient(0,0,0,h);
  for (const [t,ink] of [[0,'#dedce5'],[.13,'#f6f8ff'],[.18,'#bdbdc9'],[.29,'#e2e3e7'],[.65,'#edebed'],[.83,'#acc6c4'],[.875,'#849696'],[.895,'#ecebea'],[1,'#a6af9e']]) ground.addColorStop(t,ink);
  g.fillStyle=ground; g.fillRect(0,0,w,h);
  for(let i=0;i<660;i++) {
    let x=R()*w,y=R()*h;
    const r=14+R()*140,t=2+R()*40,slant=-.04-R()*.3;
    patch(x,y,r,t,slant,R()>.44?'rgba(92,87,111,.07)':'rgba(255,247,224,.13)');
    if(R()<.33)patch(x,y+5+r*.045,r*.73,t*.19,slant,'rgba(255,255,255,.17)');
  }
  // Seepage below the cornice is interrupted by the bedding planes.
  for (const start of [116,422,512,957,1250]) {
    for(let i=0;i<38;i++) {
      const x=start+(R()-.5)*135, y=141+R()*61;
      const l=30+R()**2*406,a=R()*22+2;
      const ink=g.createLinearGradient(x,y,x,y+l);
      ink.addColorStop(0,R()<.66?'rgba(58,90,80,.11)':'rgba(99,79,54,.08)');
      ink.addColorStop(1,'rgba(95,102,99,0)');
      patch(x,y+l*.4,a,l*.6,0,ink);
    }
  }
  for(let i=0;i<180;i++) {
    const x=R()*w,y=h*R(),s=R()>.48?-1:1;
    for(let j=0;j<4+R()*6;j++){
      let u=x+(R()-.5)*52, v=y+R()*21;
      patch(u,v,1.6+R()*4,.7+R()*2,-.4,'rgba(45,45,63,.33)',5);
      brush([[u-2,v+2],[u+3,v+.4]],'rgba(254,245,211,.4)',1.1);
    }
    if(i<60)for(let j=0;j<3+R()*3;j++) {
      let u=x+j*5.5,v=y+R()*7;
      brush([[u,v],[u+s*7,v+15*R()+3]],'rgba(55,56,64,.22)',1.7);
      brush([[u+1,v+1],[u+2+s*7,v+12*R()+3]],'rgba(255,248,225,.35)',1.4);
    }
  }
  // Broken veins in the slate.
  for(let i=0;i<23;i++){
    let x=R()*w,y=R()*h,sign=R()>.55?-1:1;
    for(let j=0;j<8;j++) {
      let u=x+sign*(R()-.16)*29, v=y+R()*14-3, d=Math.sin(j*Math.PI/8)*2+.4;
      brush([[x,y+1.7],[u,v+1.7]],'rgba(255,252,226,.55)',d);
      brush([[x,y],[u,v]],'rgba(49,45,57,.64)',d);
      if(j===3||j===5)brush([[x,y],[x+3*sign,y-10],[x+16*sign,y-23]],'rgba(42,44,54,.46)',d*.5);
      x=u;y=v;
    }
  }
  for(let i=0;i<46;i++){
    const x=R()*w,y=h-7-R()**2*239;
    for(let j=0;j<12;j++){
      const u=x+(R()-.5)*124,v=y+(R()-.5)*51;
      patch(u,v,4+R()*15,2+R()*6,-.3,'rgba(103,134,81,.34)');
      patch(u,v-1,2+R()*6,2+R()*4,-.28,'rgba(170,181,96,.34)');
    }
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  map.name='Slate layers, cold mineral seepage and lichens'; return map;
}

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const facet=(a,b,c)=>b.clone().sub(a).cross(c.clone().sub(a)).normalize();
const tone=(c,f)=>c.clone().multiplyScalar(f);
function splitStone(R,w,h,d) {
  // Clip a prism on its edges and corners. Random cutting angles
  // leave each block with a different broad face and arrises.
  const size=[w/2,h/2,d/2];
  let faces=[];
  for(let i=0;i<3;i++)for(const side of [-1,1]){
    const a=(i+1)%3,b=(i+2)%3;
    const poly=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
      const p=[];p[i]=size[i]*side;p[a]=size[a]*u;p[b]=size[b]*v;return V(...p);
    });
    if(side<0)poly.reverse();
    faces.push(poly);
  }
  function cut(n,depth){
    const offset=Math.abs(n.x)*size[0]+Math.abs(n.y)*size[1]+Math.abs(n.z)*size[2]-depth;
    const pts=[],next=[];
    for(const poly of faces){
      const q=[];
      for(let i=0;i<poly.length;i++) {
        const a=poly[i],b=poly[(i+1)%poly.length];
        const da=a.dot(n)-offset,db=b.dot(n)-offset;
        if(da<=0) q.push(a);
        if((da<=0)!==(db<=0)){
          const p=a.clone().lerp(b,da/(da-db));q.push(p);
          if(da>0)pts.push(p);
        }
      }
      if(q.length>2)next.push(q);
    }
    if(pts.length>2){
      const o=pts.reduce((sum,p)=>sum.add(p),V(0,0,0)).multiplyScalar(1/pts.length);
      const u=pts[0].clone().sub(o).normalize(),v=n.clone().normalize().cross(u);
      const angle=p=>Math.atan2(p.clone().sub(o).dot(v),p.clone().sub(o).dot(u));
      pts.sort((a,b)=>angle(a)-angle(b)); next.push(pts);
    }
    faces=next;
  }
  for(let i=0;i<3;i++)for(const a of [-1,1])for(const b of [-1,1]){
    const n=[];
    n[i]=.74+R()*.66;n[i]*=a;n[(i+1)%3]=b;n[(i+2)%3]=.035*(R()-.5);
    cut(V(...n),.024+R()*.022);
  }
  for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])
    cut(V(sx*(.72+R()*.57),sy,sz),.061+.097*R()**2.3);
  return faces;
}

export function createProp(){
  let seed=225094;
  const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group = new THREE.Group(); group.name='지하 석벽 직선';
  const P=[],N=[],C=[],U=[];
  function write(p,n,c,uv) {
    P.push(...p.toArray()); N.push(...n.toArray()); C.push(c.r,c.g,c.b); U.push(uv[0],uv[1]);
  }
  function face(poly,color,soft=null,bulge=0) {
    const n=facet(poly[0],poly[1],poly[2]),ax=Math.abs(n.x)>.8,ay=Math.abs(n.y)>.8;
    function put(p,f=1){
      let normal=n;
      if(soft)normal=n.clone().lerp(soft(p),.53).normalize();
      const uv=[(ax?(p.z*.78+p.x*.78):p.x)/4+.5, (ay ? 1.5+p.z*.8+(p.y-1.5)*.82 : p.y)/3];
      write(p,normal,tone(color,f),uv);
    }
    if(bulge){
      const center=poly.reduce((sum,p)=>sum.add(p),V(0,0,0)).multiplyScalar(1/poly.length).addScaledVector(n,bulge);
      for(let i=0;i<poly.length;i++) {
        put(poly[i],.91);put(poly[(i+1)%poly.length],.91);put(center,1.14);
      }
    }else for(let i=2;i<poly.length;i++){put(poly[0]);put(poly[i-1]);put(poly[i]);}
  }
  // A shaped water table at the foot and a two-step, undercut coping.
  function rail(cuts,profile,colors) {
    for(let i=0;i<cuts.length-1;i++){
      const left=cuts[i]+(i?.007:0),right=cuts[i+1]-(i===cuts.length-2?0:.007);
      const color=new THREE.Color(colors[i%colors.length]);
      const mid=(profile[0][0]+profile[profile.length-1][0])*.5;
      const full=[...profile,...[...profile].reverse().map(([y,z])=>[y,-z])];
      const rings=[left,left+.019,right-.019,right].map((x,k)=>full.map(([y,z])=>{
        const edge=k===0||k===3;
        return V(x,mid+(y-mid)*(edge?.922:1),z*(edge?.92:1));
      }));
      const indices=THREE.ShapeUtils.triangulateShape(full.map(([y,z])=>new THREE.Vector2(y,z)),[]);
      for(const ids of indices){
        face(ids.map(j=>rings[3][j]),color);face(ids.map(j=>rings[0][j]).reverse(),color);
      }
      for(let j=0;j<full.length;j++){
        const q=(j+1)%full.length;
        for(let k=0;k<3;k++) {
          const a=rings[k],b=rings[k+1];
          // YZ profile runs clockwise when viewed down -X.
          const c=tone(color,k===1 ? 1 : .89);
          const v=[a[j],b[j],b[q],a[q]];
          face(v,tone(c,.905+.16*facet(v[0],v[1],v[2]).y));
        }
      }
    }
  }
  rail([-2,-.74,.47,2],[[0,.221],[.026,.247],[.212,.247],[.266,.207],[.271,.184],[.298,.184],[.308,.211],[.351,.211],[.368,.196]],
    [0x6f7b7e,0x677582,0x7c838a]);
  rail([-2,-1.34,.01,1.3,2],[[2.586,.182],[2.609,.207],[2.66,.207],[2.672,.179],[2.708,.179],[2.751,.235],[2.782,.25],[2.971,.25],[3,.22]],
    [0x7f8692,0x858d96,0x7a8596,0x838b96]);

  const rows=[.375,.733,1.153,1.488,1.902,2.234,2.58];
  const cuts=[
    [-2,-1.46,-.45,.31,1.11,2],
    [-2,-1.15,-.06,.62,1.49,2],
    [-2,-1.55,-.7,.27,1.21,2],
    [-2,-1.23,-.34,.73,1.56,2],
    [-2,-1.51,-.72,.02,.49,1.19,2],
    [-2,-1.02,-.32,.8,1.54,2]
  ];
  const rock=[0x626c7c,0x616978,0x6f7484,0x505c69,0x5b6872,0x697583,0x737784,0x526673,0x605f6e];
  for(let row=0;row<6;row++) {
    const xs=cuts[row],y=(rows[row]+rows[row+1])/2, h=rows[row+1]-rows[row]-.012;
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1]+(i===1?0:.006),b=xs[i]-(i===xs.length-1?0:.006);
      const x=(a+b)/2,w=b-a,d=.338+.063*R();
      const col=new THREE.Color(rock[Math.floor(R()*rock.length)]);
      const polygons=splitStone(R,w,h,d);
      const normals=new Map();
      const key=p=>p.toArray().map(t=>Math.round(t*1e6)).join('_');
      const origin=V(x,y,0);
      const pieces=polygons.map(poly=>poly.map(p=>p.clone().add(origin)));
      for(const poly of pieces){
        const n=facet(...poly);
        for(const p of poly) {
          const id=key(p);
          if(!normals.has(id))normals.set(id,V(0,0,0));
          normals.get(id).add(n);
        }
      }
      for(const poly of pieces){
        const n=facet(...poly);
        const planar=Math.abs(n.z)>.999;
        const f=planar?1:.82+.22*n.y+R()*.09;
        face(poly,tone(col,f),p=>(normals.get(key(p))||n).clone().normalize(),planar?.008:0);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  for(const [key,data,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])
    geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
  const rockwork=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
    name:'Split blue slate and damp tooled basalt',vertexColors:true,map:mineralWash(R),roughness:.774
  }));
  group.add(rockwork);
  const mortar=new THREE.Mesh(new THREE.BoxGeometry(3.922,2.92,.271),
    new THREE.MeshStandardMaterial({name:'Wet charcoal mortar',color:0x292a33,roughness:.92}));
  mortar.position.y=1.5;group.add(mortar);

  // Short cushions of moss rooted in the recessed, wet joints. At
  // the outer edge the surface divides into lobes and hangs down.
  const mossP=[],mossC=[],mossU=[],mossI=[];
  function moss(x,y,len,sign) {
    const count=Math.ceil(len*47),start=mossP.length/3;
    const a=R()*7,b=R()*7;
    for(let i=0;i<=count;i++){
      const t=i/count, fade=Math.sin(t*Math.PI)**.5;
      const lobe=Math.max(0,Math.sin(1.43*i+b)*.66+.34*Math.sin(i*.78-a));
      const upper=.012+(.019+R()*.012+.009*Math.sin(i*1.47+a))*fade;
      const low=.011+fade*(.025+lobe*.068+R()*.022);
      const rim=.149+fade**.5*.04+fade*(.017+.017*lobe+R()*.013);
      const px=x+len*(t-.5),base=new THREE.Color(0x485f41).lerp(new THREE.Color(0x6d7c41),R());
      const band=[[.124,.001,.28],[rim-.027,upper,.88],[rim-.004,upper*.64,1.18],[rim,-.01,.87],[rim-.01,-low*.82,.55],[rim-.023,-low,.39],[.125,-.01,.26]];
      for(let j=0;j<band.length;j++){
        const [z,d,f]=band[j],col=tone(base,f);
        mossP.push(px,y+d,sign*z); mossC.push(col.r,col.g,col.b);mossU.push(t,j/6);
        if(i>0&&j>0){
          const p=start+i*7+j;
          if(sign>0)mossI.push(p-8,p-7,p,p-8,p,p-1);
          else mossI.push(p-8,p,p-7,p-8,p-1,p);
        }
      }
    }
  }
  for(const sign of [1,-1]){
    moss(-1.41,.735,.37,sign);moss(-1.16,.735,.076,sign);
    moss(.56,.373,.52,sign);moss(.18,.373,.119,sign);
    moss(1.59,1.151,.22,sign);moss(-.57,2.581,.17,sign);
  }
  const cushion=new THREE.BufferGeometry();
  for(const [key,data,n] of [['position',mossP,3],['color',mossC,3],['uv',mossU,2]])
    cushion.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
  cushion.setIndex(mossI);cushion.computeVertexNormals();
  group.add(new THREE.Mesh(cushion,new THREE.MeshStandardMaterial({
    name:'Cushion moss in wet pointing',vertexColors:true,roughness:1,side:THREE.DoubleSide
  })));
  return group;
}
