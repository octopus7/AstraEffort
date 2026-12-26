import * as THREE from 'three';

// Civic ground floor. 4 x 4 m bay centered on X, repeat at 4 m intervals.
// Datum y=0. Street normal +Z, 350 mm wall incl. ashlar to z=.175.
// Rustication from y=.5 to 3.5 m, cap projects to z=.33, flush cuts at X=±2.
export const view=[.48,.31,1];

function graniteTexture() {
  if(typeof document==='undefined') return null;
  const tile=document.createElement('canvas');
  tile.width=tile.height=512;
  const ctx=tile.getContext('2d');
  let seed=92051;
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const field=ctx.createImageData(512,512);
  for(let i=0;i<field.data.length;i+=4) {
    const l=225+rand()*30;
    field.data.set([l,l,l,255],i);
  }
  ctx.putImageData(field,0,0);
  for(let i=0;i<6600;i++){
    const x=rand()*512, y=rand()*512, r=.4+rand()**3*1.56;
    ctx.fillStyle=rand()<.36?'rgba(255,254,250,.69)':'rgba(79,66,51,.29)';
    ctx.beginPath();
    ctx.ellipse(x,y,r*1.2,r*.72,.12+rand(),0,2*Math.PI);
    ctx.fill();
  }
  for(let i=0;i<240;i++){
    let x=rand()*512,y=rand()*512;
    let len=1+rand()**2*8;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+len,y+len*(rand()-.5));
    ctx.strokeStyle='rgba(113,103,94,.25)';ctx.stroke();
  }
  const tex=new THREE.CanvasTexture(tile);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  tex.name='Mica and fine pick marks';
  return tex;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Rusticated granite | civic ground floor';
  const texture=graniteTexture();
  let seed=12197;
  const rng=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const choose=a=>a[Math.floor(rng()*a.length)];
  const color=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
  const {cos,sin,PI}=Math;
  const finish=[];
  function material(name,roughness,metalness=0,map=null) {
    const xyz=[],uv=[],rgb=[];
    const ab=new THREE.Vector3(),ac=new THREE.Vector3(),n=new THREE.Vector3();
    function face(a,b,c,first,second=first,third=first){
      ab.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      ac.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
      n.crossVectors(ab,ac);
      if(n.lengthSq()<1e-22) return;
      const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
      for(const [v,shade] of [[a,first],[b,second],[c,third]]) {
        xyz.push(...v);
        rgb.push(shade.r,shade.g,shade.b);
        if(z>=x&&z>=y) uv.push(v[0],v[1]);
        else if(y>=x) uv.push(v[0],-v[2]);
        else uv.push(v[2],v[1]);
      }
    }
    function quad(a,b,c,d,col,hi=col){
      face(a,b,c,col,col,hi);face(a,c,d,col,hi,hi);
    }
    function join(from,to,col,hi=col) {
      for(let i=0;i<from.length;i++) {
        const j=(i+1)%from.length;
        quad(from[i],from[j],to[j],to[i],col,hi);
      }
    }
    function cap(poly,col,back=false){
      for(let j=2;j<poly.length;j++)
        if(back) face(poly[0],poly[j],poly[j-1],col);
        else face(poly[0],poly[j-1],poly[j],col);
    }
    finish.push(()=>{
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map});
      const part=new THREE.Mesh(g,m);part.name=name;root.add(part);
    });
    return {face,quad,join,cap};
  }
  const dressed=material('Warm granite with chisel-drafted margins',.84,0,texture);
  const trim=material('Rubbed stone mouldings',.76,0,texture);
  const grout=material('Lime bed and mineral plaster',.94,0,texture);
  const metal=material('Ventilation iron with worn green enamel',.58,.44);
  const brass=material('Bronze rosette and brass fasteners',.35,.72);
  const copper=material('Verdigris copper weathering strip',.58,.5);
  const rect=(l,r,b,t,z)=>[[l,b,z],[r,b,z],[r,t,z],[l,t,z]];
  function outline(l,r,b,t,z,c=.006) {
    return [[l+c,b,z],[r-c,b,z],[r,b+c,z],[r,t-c,z],[r-c,t,z],[l+c,t,z],[l,t-c,z],[l,b+c,z]];
  }
  function box(mat,l,r,b,t,back,front,c) {
    const a=rect(l,r,b,t,back),h=rect(l,r,b,t,front);
    mat.join(a,h,c);mat.cap(a,c,true);mat.cap(h,c);
  }
  function boss(mat,x,y,w,h,back,front,c,edge) {
    const ring=(d,z)=>outline(x-w*.5+d,x+w*.5-d,y-h*.5+d,y+h*.5-d,z,edge);
    const a=ring(0,back),b=ring(0,front-edge),e=ring(edge,front);
    mat.join(a,b,color(c,.76),c);mat.join(b,e,c,color(c,1.07));mat.cap(e,c);mat.cap(a,c,true);
  }
  // Profile coordinates are [elevation, projection]. The end cuts have no mitre.
  function profile(mat,l,r,path,c) {
    const ring=x=>path.map(([y,z])=>[x,y,z]);
    const a=ring(l),b=ring(r);
    const ccw=THREE.ShapeUtils.area(path.map(p=>new THREE.Vector2(...p)))>0;
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      if(ccw) mat.quad(b[i],a[i],a[j],b[j],c);
      else mat.quad(a[i],b[i],b[j],a[j],c);
    }
    const triangles=THREE.ShapeUtils.triangulateShape(path.map(p=>new THREE.Vector2(...p)),[]);
    for(const [i,j,k] of triangles) {
      mat.face(a[k],a[j],a[i],c);mat.face(b[i],b[j],b[k],c);
    }
  }
  function cornice(mat,path,c,divisions) {
    for(let k=0;k<divisions;k++) {
      const a=4*k/divisions-2, b=4*(k+1)/divisions-2;
      const rand=.966+.066*rng();
      profile(mat,a+(k ? .002:0),b-(k<divisions-1 ? .002:0),path,color(c,rand));
    }
  }

  // Leave a through aperture in the inner wall for the cellar vent.
  const lime=color(0xc4b6a0),wash=color(0x89978a);
  box(grout,-2,2,0,.645,-.175,.105,lime);
  box(grout,-2,2,.855,4,-.175,.105,lime);
  box(grout,-2,-.335,.645,.855,-.175,.105,lime);
  box(grout,.335,2,.645,.855,-.175,.105,lime);
  const inner=color(0xdbcbaa);
  box(grout,-2,2,.06,.645,-.177,-.174,wash);
  box(grout,-2,-.335,.645,.855,-.177,-.174,wash);
  box(grout,.335,2,.645,.855,-.177,-.174,wash);
  box(grout,-2,2,.855,1.24,-.177,-.174,wash);
  box(grout,-2,2,1.24,3.9,-.177,-.174,inner);
  cornice(trim,[[0,-.173],[0,-.225],[.12,-.225],[.14,-.207],[.173,-.207],[.182,-.173]],0x958572,4);
  cornice(trim,[[1.2,-.173],[1.2,-.188],[1.226,-.202],[1.26,-.202],[1.273,-.173]],0xb5a58c,2);
  cornice(trim,[[3.81,-.173],[3.81,-.193],[3.842,-.193],[3.885,-.208],[3.92,-.24],[4,-.24],[4,-.173]],0xc4b49f,4);

  // The deep base and stop mould are independent granite courses.
  cornice(trim,[[0,.102],[0,.248],[.082,.248],[.107,.229],[.122,.229],[.122,.102]],0x756859,4);
  cornice(trim,[[.122,.103],[.122,.224],[.135,.236],[.331,.236],[.355,.212],[.355,.103]],0x898073,5);
  cornice(trim,[[.355,.102],[.355,.217],[.369,.221],[.386,.249],[.393,.26],[.426,.26],
    [.445,.248],[.461,.222],[.47,.221],[.483,.203],[.5,.201],[.5,.102]],0xa59a85,4);

  function rusticate(left,right,base,top,depth,shade,margin) {
    const x0=left+(left>-2 ? .005:0), x1=right-(right<2 ? .005:0);
    const y0=base+.005, y1=top-.005;
    const ring=(s,z,c=.008)=>outline(x0+s,x1-s,y0+s,y1-s,z,c);
    const bed=ring(0,.102), rim=ring(0,.123), draft=ring(.031,depth-.009);
    const inner=ring(margin,depth-.009),field=ring(margin+.011,depth,.013);
    const pencil=color(shade,1.135);
    dressed.join(bed,rim,color(shade,.61),color(shade,.9));
    dressed.join(rim,draft,color(shade,.91),pencil);
    dressed.join(draft,inner,pencil);
    // Split faces taper to a regular drafted margin. Small chips along the
    // arris and long traces below the cornice interrupt the machine-cut grid.
    const centre=[(x0+x1)*.5,(y0+y1)*.5,depth];
    rng();
    const localSeed=seed;
    const weather=([x,y])=>{
      const runoff=.5+.5*cos(16*x+.82*sin(13*x)+.24*sin(32*y+x));
      const low=Math.max(0,1-(y-.5)*1.84);
      const high=Math.max(0,1-(3.5-y)*2);
      return 1-(.048+.224*runoff**3)*low-(.05+.18*runoff**5)*high;
    };
    const boundary=[];
    for(let i=0;i<8;i++) {
      let a=field[i],b=field[(i+1)%8];
      const steps=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.081);
      let p=inner[i],q=inner[(i+1)%8];
      for(let k=0;k<steps;k++){
        const t=k===0?0:(k+.38*rng()-.19)/steps;
        const draft=p.map((v,n)=>v+t*(q[n]-v));
        const surf=a.map((v,n)=>v+t*(b[n]-v));
        if(k>0) {
          const chip=rng()**8;
          surf[0]+=(surf[0]-draft[0])*(1.12*chip+.22*rng());
          surf[1]+=(surf[1]-draft[1])*(1.12*chip+.22*rng());
          surf[0]+=.0005*rng();
        }
        boundary.push({draft,surf,shade:color(shade,weather(surf)*(.989+.015*rng()))});
      }
    }
    for(let i=0;i<boundary.length;i++) {
      const a=boundary[i],b=boundary[(i+1)%boundary.length];
      dressed.quad(a.draft,b.draft,b.surf,a.surf,color(shade,.97),a.shade);
      dressed.face(a.surf,b.surf,centre,a.shade,b.shade,color(shade,1.018*weather(centre)));
    }
    seed=localSeed;
  }
  const granite=[0x998f80,0x9d9182,0xa79b89,0xa69885,0xa09485,0xaea18c,0xa29988];
  for(let course=0;course<6;course++) {
    const y=.5+course*.5;
    const joints=course%2===0?[-2,-1.5,-.5,.5,1.5,2]:[-2,-1.25,0,1.25,2];
    for(let j=1;j<joints.length;j++) {
      if(course===0 && j===3) continue;
      const quoin=j===1||j===joints.length-1;
      let v=(quoin?1.08:1)*(course===0 ? .91:course===5 ? .95:1);
      const shade=color(choose(granite),v);
      rusticate(joints[j-1],joints[j],y,y+.5,quoin ? .205:.175+(.5-rng())*.006,
        shade,quoin ? .072:.054);
    }
  }

  // Broad bed moulding, projecting teeth and a cyma under the copper drip.
  cornice(trim,[[3.5,.103],[3.5,.184],[3.514,.205],[3.527,.208],[3.55,.226],
    [3.565,.226],[3.577,.209],[3.589,.209],[3.608,.227],[3.635,.227],[3.635,.103]],0xb1a48e,4);
  cornice(trim,[[3.635,.102],[3.635,.169],[3.786,.169],[3.786,.102]],0x8d806f,4);
  for(let i=0;i<25;i++) {
    const x=-1.92+.16*i;
    boss(trim,x,3.708,.107,.143,.158,.254,color(0xb2a38b,.96+.08*rng()),.006);
  }
  cornice(trim,[[3.776,.102],[3.776,.269],[3.794,.28],[3.815,.28],[3.815,.252],[3.829,.252],
    [3.837,.265],[3.853,.273],[3.875,.277],[3.894,.288],[3.909,.312],[3.92,.317],
    [3.964,.317],[3.967,.289],[3.984,.289],[3.984,.102]],0xbaad99,4);
  cornice(copper,[[3.948,.314],[3.948,.324],[3.956,.33],[3.976,.33],
    [4,.217],[4,.101],[3.981,.101],[3.966,.314]],0x477b71,1);

  // Splayed dressed surround. The two leaves of the grille are separated by
  // a cast sunburst with an inset bronze boss, backed by a bank of angled slats.
  function vent() {
    const y=.75;
    const aperture=(w,h,z,c=.009)=>outline(-w,w,y-h,y+h,z,c);
    const frame=color(0xb5a48b);
    const profiles=[[.495,.245,.102],[.495,.245,.123],[.463,.213,.175],
      [.404,.162,.175],[.394,.152,.19],[.375,.134,.19],[.355,.114,.146],[.335,.105,.142]];
    for(let i=1;i<profiles.length;i++)
      dressed.join(aperture(...profiles[i-1]),aperture(...profiles[i]),color(frame,i===1 ? .73:1));
    const enamel=color(0x285455),highlight=color(0x4b7369),deep=color(0x173132);
    const surround=[[.358,.117,.129],[.358,.117,.154],[.35,.11,.164],
      [.332,.093,.164],[.323,.085,.155],[.323,.085,.116]];
    for(let i=1;i<surround.length;i++)
      metal.join(aperture(...surround[i-1]),aperture(...surround[i]),i===2?highlight:enamel);
    for(let i=0;i<8;i++) {
      const h=.645+i*.026;
      profile(metal,-.335,.335,[[h,.12],[h+.009,.121],[h+.038,.048],[h+.028,.046]],deep);
    }
    for(const side of [-1,1]) {
      for(let i=0;i<5;i++) {
        const x=side*(.108+.046*i);
        boss(metal,x,.75,.014,.178,.125,.159,enamel,.002);
      }
      boss(metal,side*.204,.75,.25,.012,.151,.164,highlight,.002);
    }
    const circle=(r,z,n=32,x=0,h=.75)=>Array.from({length:n},(_,i)=>
      [x+r*cos(2*PI*i/n),h+r*sin(2*PI*i/n),z]);
    metal.join(circle(.096,.125),circle(.096,.159),enamel);
    metal.join(circle(.096,.159),circle(.09,.167),highlight);
    metal.join(circle(.09,.167),circle(.077,.167),enamel);
    metal.join(circle(.077,.167),circle(.077,.125),deep);
    for(let i=0;i<10;i++) {
      const angle=PI*i/5;
      const loop=z=>[[-.003,.016],[-.007,.079],[.007,.079],[.003,.016]].map(
        ([w,h])=>[h*cos(angle)-w*sin(angle),.75+h*sin(angle)+w*cos(angle),z]);
      metal.join(loop(.135),loop(.163),enamel);
      metal.cap(loop(.163),highlight);
    }
    const bronze=color(0xc39650);
    brass.join(circle(.028,.136),circle(.028,.165),color(0x936237));
    brass.join(circle(.028,.165),circle(.022,.172),bronze);
    brass.cap(circle(.022,.172),bronze);
    for(const x of [-.335,.335]) for(const h of [.653,.847]) {
      const a=circle(.009,.164,8,x,h), b=circle(.007,.169,8,x,h);
      brass.join(a,b,bronze);brass.cap(b,bronze);
    }
    // Fillet moulded surround and grille on the room side.
    const back=[aperture(.359,.128,-.171),aperture(.359,.128,-.194),aperture(.344,.113,-.2),
      aperture(.319,.089,-.2),aperture(.319,.089,-.17)];
    for(let i=1;i<back.length;i++) metal.join(back[i],back[i-1],enamel);
    for(let i=-6;i<=6;i++)
      box(metal,i*.047-.005,i*.047+.005,.654,.846,-.193,-.18,enamel);
  }
  vent();
  finish.forEach(build=>build());
  return root;
}
