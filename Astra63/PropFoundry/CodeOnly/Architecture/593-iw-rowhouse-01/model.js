import * as THREE from 'three';

// Residential party wall. Place on the property line with the street at +Z.
// 4 m along X, y = 0..3 m, max depth 0.25 m. Two half piers make a full
// pier at each 4 m repeat. Courses measure 250 x 125 mm including pointing.
export const view = [.47,.27,1];

export function createProp() {
  const wall = new THREE.Group();
  wall.name='Terrace boundary wall with paired blind arches';
  let state=593;
  function rand(){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  const materials=[];
  function batch(name,base,roughness=.84,metalness=.01){
    const item={material:new THREE.MeshStandardMaterial({name,color:base,roughness,metalness,vertexColors:true}),
      positions:[],colors:[],uv:[]};
    materials.push(item);
    return item;
  }
  const clay=batch('Hand pressed terrace brick',0xa7543c);
  const burnt=batch('Iron rich arch voussoirs',0x8a4030);
  const ochre=batch('Buff brick dressings',0xcc915f);
  const stone=batch('Dressed warm granite',0x998f80,.77);
  const key=batch('Honed keystone faces',0xcab594,.75);
  const mortar=batch('Warm lime pointing',0xb5a085,.94);
  const iron=batch('Painted teal iron pattress',0x255052,.46,.38);
  const oxide=batch('Oxidised iron edges',0x172f31,.56,.48);
  const bronze=batch('Bronze tie nut',0xb27c48,.42,.6);
  const white=[1,1,1];
  const tint=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
  // Darken brick near the plinth, beneath the arches and at the sheltered
  // edges of the reveals. The two exposed faces share the same courses.
  function weather(batch,p,c){
    const [x,y,z]=p;
    if(batch===stone)return tint(c,.86+.11*Math.min(1,y/.36));
    if(batch!==clay&&batch!==burnt&&batch!==mortar)return c;
    let value=.94-.29*Math.max(0,1-y/1.07);
    const offset=Math.abs(Math.abs(x)-1);
    if(Math.abs(z)<.095&&offset<=.75&&y<2.44){
      const edge=1.175+Math.sqrt(1.026**2-offset**2);
      const gap=edge-y;
      if(gap>0)value-=.25*Math.max(0,1-gap/.25);
      value-=.18*Math.max(0,(offset-.61)/.14);
    }
    return tint(c,value);
  }
  // Facets keep their own normals and local planar UVs. All pieces of the
  // same finish are written into one triangle buffer, including the reverse.
  function tri(b,a,p,q,c,uvA,uvP,uvQ) {
    b.positions.push(...a,...p,...q);
    b.colors.push(...weather(b,a,c),...weather(b,p,c),...weather(b,q,c));
    b.uv.push(...uvA,...uvP,...uvQ);
  }
  function surface(b,loop,z,c){
    const xs=loop.map(p=>p[0]),ys=loop.map(p=>p[1]);
    const x0=Math.min(...xs),y0=Math.min(...ys);
    const w=Math.max(...xs)-x0,h=Math.max(...ys)-y0;
    const uv=loop.map(([x,y])=>[(x-x0)/w,(y-y0)/h]);
    const pts=loop.map(([x,y])=>new THREE.Vector2(x,y));
    const faces=THREE.ShapeUtils.triangulateShape(pts,[]);
    for(const [a,p,q] of faces){
      tri(b,[...loop[a],z],[...loop[p],z],[...loop[q],z],c,uv[a],uv[p],uv[q]);
      tri(b,[...loop[a],-z],[...loop[q],-z],[...loop[p],-z],c,uv[a],uv[q],uv[p]);
    }
  }
  function sweep(b,A,z0,B,z1,c){
    const u=[0,0],v=[1,0],w=[1,1],t=[0,1];
    for(let i=0;i<A.length;i++){
      const j=(i+1)%A.length;
      const a=[...A[i],z0],p=[...A[j],z0],q=[...B[j],z1],f=[...B[i],z1];
      tri(b,a,p,q,c,u,v,w);
      tri(b,a,q,f,c,u,w,t);
    }
  }
  function project(b,edge,z,bevel,c=white,start=0) {
    const area=THREE.ShapeUtils.area(edge.map(p=>new THREE.Vector2(...p)));
    if(area<0) edge.reverse();
    if(!bevel){
      surface(b,edge,z,c);
      sweep(b,edge,-z,edge,z,c);
      return;
    }
    const xs=edge.map(p=>p[0]),ys=edge.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const x=(x0+x1)*.5,y=(y0+y1)*.5;
    const inside=edge.map(([u,v])=>[x+(u-x)*(1-2*bevel/(x1-x0)),y+(v-y)*(1-2*bevel/(y1-y0))]);
    surface(b,inside,z,c);
    const end=z-bevel,lip=tint(c,1.095),shade=tint(c,.81);
    sweep(b,edge,end,inside,z,lip);
    sweep(b,inside,-z,edge,-end,lip);
    if(start) {
      sweep(b,edge,start,edge,end,shade);
      sweep(b,edge,-end,edge,-start,shade);
    } else sweep(b,edge,-end,edge,end,shade);
  }
  function block(b,x,X,y,Y,z,k=.004,c=white,chip=0) {
    const points=[[x,y],[X,y],[X,Y],[x,Y]];
    if(chip) {
      const i=Math.floor(rand()*4),p=points[i],a=points[(i+3)%4],q=points[(i+1)%4];
      const towards=([u,v])=>[p[0]+Math.sign(u-p[0])*chip,p[1]+Math.sign(v-p[1])*chip];
      points.splice(i,1,towards(a),towards(q));
    }
    project(b,points,z,k,c);
  }
  function glaze(value=1) {
    const warm=(rand()-.5)*.085;
    return tint([1+warm,1-warm*.62,1-warm],value*(.89+.23*rand()));
  }
  function course(b,left,right,y,h,d,step,offset=false,value=1) {
    const seam=.0047;
    for(let a=left-(offset?step*.5:0);a<right-.0001;a+=step) {
      const x=Math.max(left,a),X=Math.min(right,a+step);
      if(X-x<.02)continue;
      const tone=glaze(value);
      const chip=rand()<.15?.006+.008*rand():0;
      block(b,x===-2?x:x+seam,X===2?X:X-seam,y+.0045,y+h-.0045,d+rand()*.002,.0048,tone,chip);
    }
  }
  // Lime core set back behind the arrises, visible through the joints.
  block(mortar,-1.994,1.994,.019,2.976,.073,0);
  for(const [a,b] of [[-2,-1.75],[-.25,.25],[1.75,2]]){
    block(mortar,a+.003,b-.003,.37,1.875,.101,0);
    block(mortar,a+.003,b-.003,1.875,2.5,.093,0);
  }
  // Granite base and projecting weather course. Flush-cut ends maintain the grid.
  block(stone,-2,2,0,.049,.122,.006,tint(white,.71));
  block(mortar,-1.996,1.996,.042,.374,.101,0);
  for(let i=0;i<8;i++){
    const x=i*.5-2;
    block(stone,i===0?-2:x+.004,i===7?2:x+.496,.05,.28,.114,.009,glaze(.91),rand()<.3?.014:0);
  }
  course(stone,-2,2,.278,.097,.122,.625,true,1.08);
  // Staggered red stretchers in the two recessed fields.
  for(let j=0;j<17;j++) {
    const y=.375+j*.125;
    for(const x of [-1,1]){
      course(clay,x-.75,x+.75,y,.125,.082,.25,j%2===1,j<2?.84+.072*j:1);
    }
    const style=j===11?key:j%4===0?burnt:clay;
    const depth=j===11?.121:j>11?.099:.113;
    for(const [a,b] of [[-2,-1.75],[-.25,.25],[1.75,2]]){
      const step=j===11?.5:j%2?.25:.125;
      course(style,a,b,y,.125,depth,step,false,j===11?.94:1.03);
    }
  }
  // Segmental relief arches laid with radial joints over the solid party wall.
  function arcade(x){
    const base=1.875,span=.75,h=.326;
    const radius=(span*span+h*h)/(2*h), k=base+h-radius, half=Math.asin(span/radius);
    const point=(r,a)=>[x+r*Math.sin(a),k+r*Math.cos(a)];
    const wedge=(r,R,a,b)=>[point(r,a),point(R,a),point(R,b),point(r,b)];
    const width=.167;
    for(let j=0;j<15;j++){
      const a=(2*j/15-1)*half,b=(2*(j+1)/15-1)*half;
      project(mortar,wedge(radius,radius+width,a,b),.104,0);
      const center=j===7;
      const r=radius-(center?.034:0),R=radius+width+(center?.045:0);
      project(center?key:burnt,wedge(r,R,a+.005,b-.005),center?.124:.116,.005,glaze(center?1.02:1.10),.094);
      if(!center)project(ochre,wedge(R+.002,R+.035,a+.004,b-.004),.108,.003,glaze(.91),.091);
    }
    // The forged X tie is bedded in both faces. A through-rod binds the courses.
    const yy=1.724;
    function cross(s){
      return [[-.12,-.16],[-.054,-.16],[0,-.069],[.054,-.16],[.12,-.16],[.12,-.124],
        [.044,0],[.12,.124],[.12,.16],[.054,.16],[0,.069],[-.054,.16],
        [-.12,.16],[-.12,.124],[-.044,0],[-.12,-.124]].map(([u,v])=>[x+s*u,yy+s*v]);
    }
    project(oxide,cross(1.06),.098,.003,white,.081);
    project(iron,cross(1),.106,.004,white,.094);
    function bolt(b,px,py,r,n,z,from){
      const edge=Array.from({length:n},(_,i)=>{
        const a=Math.PI*(2*i+1)/n;
        return [px+r*Math.cos(a),py+r*Math.sin(a)];
      });
      project(b,edge,z,.002,white,from);
    }
    bolt(oxide,x,yy,.063,12,.11,.101);
    bolt(bronze,x,yy,.043,6,.122,.108);
    bolt(oxide,x,yy,.022,8,.125,.119);
    for(const sx of [-1,1])for(const sy of [-1,1])
      bolt(bronze,x+sx*.086,yy+sy*.135,.011,6,.111,.102);
  }
  arcade(-1);arcade(1);
  // Header corbels and jointed stone coping carry across module seams.
  block(mortar,-1.995,1.995,2.5,2.981,.092,0);
  course(burnt,-2,2,2.5,.125,.097,.25,true,1.1);
  course(clay,-2,2,2.625,.125,.104,.25,false,.96);
  for(let j=0;j<16;j++) {
    const x=j*.25-2;
    block(clay,x+.063,x+.187,2.507,2.618,.119,.006,glaze(1.1));
  }
  course(stone,-2,2,2.748,.084,.11,.5,true,1.08);
  for(let i=0;i<6;i++){
    const x=-2+i*2/3;
    block(stone,i===0?-2:x+.003,i===5?2:x+2/3-.003,2.833,3,.125,.012,glaze(1.06),rand()<.3?.018:0);
  }
  for(const b of materials){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3));
    g.computeVertexNormals();
    const m=new THREE.Mesh(g,b.material);
    m.name=b.material.name;
    wall.add(m);
  }
  return wall;
}
