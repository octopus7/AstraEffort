import * as THREE from 'three';

// Stone balustrade crowning a civic parapet. 4 m repeat along X, +Z street.
// Set y=0 on the masonry below. 0.54 m maximum depth, top handrail y=1.05.
export const view = [.43,.32,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Carved parapet crown | 4 metre bay';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const pi=Math.PI;
  const col=(color,s=1)=>new THREE.Color(color).multiplyScalar(s);
  let seed=606391;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function stoneTexture(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const n=512;
    canvas.width=canvas.height=n;
    const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(n,n);
    const grid=new Float32Array(n*n);
    for(const [nx,ny,weight] of [[6,6,16],[21,18,8],[81,76,8],[111,12,4]]){
      const field=Array.from({length:nx*ny},()=>random()-.5);
      const pick=(x,y)=>field[(x%nx)+(y%ny)*nx];
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const u=x*nx/n,v=y*ny/n,i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j;
        const a=pick(i,j)*(1-fx)+pick(i+1,j)*fx,b=pick(i,j+1)*(1-fx)+pick(i+1,j+1)*fx;
        grid[x+n*y]+=weight*(a+(b-a)*fy);
      }
    }
    for(let k=0;k<n*n;k++){
      const q=grid[k],value=239+q+(random()-.5)*14-(random()<.023?random()*47:0);
      pixels.data.set([value-q*.07,value,value+q*.18,255],k*4);
    }
    ctx.putImageData(pixels,0,0);
    const tex=new THREE.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.name='Silica inclusions and mineral wash';
    return tex;
  }
  const texture=stoneTexture();
  seed=69484;
  const bins=[];
  function make(name,roughness=.88) {
    const out={mat:new THREE.MeshStandardMaterial({name,roughness,map:texture,vertexColors:true}),p:[],c:[],uv:[],normals:[]};
    bins.push(out);return out;
  }
  const freestone=make('Honed cream freestone',.8);
  const granite=make('Warm granite blocks');
  const shadow=make('Deeply tooled shadow lines',.98);
  const ash=make('Cool grey limestone');
  const light=(s=1)=>col(0xdac39f,s*(.96+.09*random()));
  const warm=(s=1)=>col(0x998f80,s*(.94+.1*random()));
  const accent=(s=1)=>col(0x75827d,s);
  const inset=col(0x5c645f);
  const edge=col(0xe4d2ae);
  function surf(bin,polygon,color,uv=null,normals=null) {
    const normal=polygon[1].clone().sub(polygon[0]).cross(polygon[2].clone().sub(polygon[0])).normalize();
    const ax=Math.abs(normal.x),ay=Math.abs(normal.y),az=Math.abs(normal.z);
    const orientation=ay>=Math.max(ax,az)?1:ax>=az?2:0;
    for(let j=2;j<polygon.length;j++)for(const i of [0,j-1,j]){
      const p=polygon[i],n=normals?normals[i]:normal;
      const fade=.86+.14*Math.min(1,p.y*5);
      bin.p.push(p.x,p.y,p.z);
      bin.c.push(color.r*fade,color.g*fade,color.b*fade);
      bin.normals.push(n.x,n.y,n.z);
      if(uv)bin.uv.push(...uv[i]);
      else bin.uv.push(orientation===2?p.z:p.x,orientation===1?-p.z:p.y);
    }
  }
  // Octagonal section corners run continuously through each stepped moulding.
  function molding(x,profile,material,color,corner=.009) {
    const rings=profile.map(([y,w,d])=>{
      const b=Math.min(corner,w*.42,d*.42);
      return [[-w+b,d],[w-b,d],[w,d-b],[w,-d+b],[w-b,-d],[-w+b,-d],[-w,-d+b],[-w,d-b]].map(([a,z])=>V(x+a,y,z));
    });
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      const shade=profile[j][3]??1;
      const shadeColor=color.clone().multiplyScalar(shade);
      for(let i=0;i<8;i++){
        const k=(i+1)%8;
        surf(material,[a[i],a[k],b[k],b[i]],shadeColor);
      }
    }
    surf(material,rings[0].slice().reverse(),color);
    surf(material,rings.at(-1),color);
  }
  function slab(x,y,h,w,d,m,c,b=.009) {
    const r=w*.5,t=d*.5;
    molding(x,[[y,r-b,t-b],[y+b,r,t,.89],[y+h-b,r,t],[y+h,r-b,t-b,1.06]],m,c,b);
  }
  // A turned vase, bell, fillets and astragal. Normals soften around the axis only.
  function spindle(x){
    const c=light(.99);
    const profile=[
      [.204,.097],[.214,.106,.88],[.228,.106,1.02],[.239,.087,1.06],
      [.247,.081,.82],[.258,.085,.9],[.276,.102,.95],[.298,.122],
      [.327,.132],[.356,.130],[.386,.121],[.432,.102],
      [.498,.079],[.571,.063],[.61,.059],[.625,.063,1.03],
      [.631,.078,.76],[.642,.082],[.654,.079,1.03],[.66,.064,.79],
      [.678,.067,.94],[.711,.08],[.727,.095,1.02],[.734,.106,.89],
      [.746,.11],[.754,.1,1.05]
    ];
    const n=18;
    for(let j=1;j<profile.length;j++){
      const [y,r]=profile[j-1],[h,R,s=1]=profile[j];
      const point=(i,t,l)=>V(x+l*Math.sin(i*2*pi/n),t,l*Math.cos(i*2*pi/n));
      const norm=i=>V(Math.sin(i*2*pi/n)*(h-y),r-R,Math.cos(i*2*pi/n)*(h-y)).normalize();
      for(let i=0;i<n;i++){
        const p=point(i,y,r),q=point(i+1,y,r),a=point(i+1,h,R),b=point(i,h,R);
        const edge=norm(i),end=norm(i+1);
        surf(freestone,[p,q,a,b],c.clone().multiplyScalar(s),[[i*.038,y],[(i+1)*.038,y],[(i+1)*.038,h],[i*.038,h]],[edge,end,end,edge]);
      }
    }
  }
  // Eight-petal sunk rosettes, hand cut into the two faces of the central die.
  function rosette(x,y,s,r) {
    const p=(u,v,z)=>V(x+s*u,y+v,s*z);
    function coin(z,d,a,b,m,c,n=24){
      const outer=[];
      for(let i=0;i<n;i++){
        const t=i*2*pi/n,l=(i+1)*2*pi/n;
        const A=p(a*Math.cos(t),a*Math.sin(t),z),B=p(a*Math.cos(l),a*Math.sin(l),z);
        const C=p(b*Math.cos(l),b*Math.sin(l),d),D=p(b*Math.cos(t),b*Math.sin(t),d);
        surf(m,[A,B,C,D],c);outer.push(D);
      }
      surf(m,outer,c);
    }
    coin(.188,.202,r,r*.96,freestone,edge);
    coin(.201,.209,r*.89,r*.86,ash,accent(.87));
    for(let i=0;i<8;i++){
      const theta=2*pi*i/8;
      const petal=(t,b,z)=>p(r*(Math.cos(theta)*t-Math.sin(theta)*b),r*(Math.sin(theta)*t+Math.cos(theta)*b),z);
      const rim=[petal(.08,0,.21),petal(.55,-.167,.209),petal(.78,0,.21),petal(.55,.167,.209)];
      const crest=petal(.49,0,.23);
      for(let j=0;j<4;j++)surf(freestone,[rim[j],rim[(j+1)%4],crest],j%2?edge:light(.89));
    }
    coin(.209,.235,r*.2,r*.13,freestone,edge,12);
  }

  const clear=1.398;
  for(const s of [-1,1]){
    const x=.9*s,w=clear*.5;
    // Below and above each open bay, a recessed bed joint and a rolled drip lip.
    for(const a of [.188,1.612]){
      slab(s*a,.004,.149,.048,.32,shadow,warm(.79),.003);
      slab(s*a,.806,.217,.049,.31,shadow,warm(.8),.003);
    }
    molding(x,[[0,w,.19],[.024,w,.204],[.077,w,.204],[.097,w,.175]],granite,warm(),.007);
    slab(x,.095,.037,clear,.35,ash,accent(),.004);
    slab(x,.126,.04,clear,.371,freestone,light(.88),.008);
    for(let i=0;i<4;i++){
      const u=s*(.375+i*.35);
      slab(u,.162,.052,.258,.258,granite,warm(1.23));
      spindle(u);
      slab(u,.747,.053,.253,.253,granite,warm(1.27));
    }
    slab(x,.792,.044,clear,.343,freestone,light(.83),.006);
    molding(x,[[.833,w,.163],[.861,w,.176,.89],[.904,w,.176],[.921,w,.189,1.09]],granite,warm(1.09),.006);
    slab(x,.913,.03,clear,.385,shadow,inset,.004);
    molding(x,[[.939,w,.191],[.953,w,.207,.75],[.969,w,.224,1.01],[1.018,w,.224],[1.04,w,.2,1.1],[1.05,w,.156]],freestone,light(.90),.009);
  }
  for(let pier=-1;pier<=1;pier++){
    const x=1.8*pier;
    slab(x,0,.108,.4,.489,granite,warm(),.012);
    slab(x,.101,.061,.39,.442,freestone,light(.86));
    molding(x,[[.152,.19,.211],[.169,.192,.216],[.193,.163,.19],[.807,.163,.19],[.846,.194,.216]],granite,warm(1.14),.012);
    slab(x,.189,.029,.343,.403,freestone,light(.83),.004);
    slab(x,.78,.039,.348,.409,freestone,light(.86),.006);
    for(const s of [-1,1]){
      const P=(u,y,z)=>V(x+s*u,y,s*z);
      const panel=(u,y,b,d)=>[P(u-b,y-d,.193),P(u+b,y-d,.193),P(u+b,y+d,.193),P(u-b,y+d,.193)];
      const border=panel(0,.5,.131,.244);
      surf(ash,border,accent(.94));
      const inside=panel(0,.5,.112,.221).map(q=>{q.z=s*.199;return q;});
      for(let i=0;i<4;i++)surf(freestone,[border[i],border[(i+1)%4],inside[(i+1)%4],inside[i]],light(.9));
      surf(granite,inside,warm(1.08));
      const z=.201;
      for(const t of [-1,1]){
        const y=.5+t*.142;
        const pts=[P(0,y-.055,z),P(.042,y,z),P(0,y+.055,z),P(-.042,y,z)];
        for(let k=0;k<4;k++)surf(freestone,[pts[k],pts[(k+1)%4],P(0,y,z+.017)],k%2?edge:light(.89));
      }
      rosette(x,.5,s,.105);
    }
    slab(x,.83,.069,.384,.448,granite,warm(1.18));
    slab(x,.896,.043,.399,.473,ash,accent(),.006);
    molding(x,[[.936,.196,.24],[.972,.2,.27,.89],[1.029,.2,.27],[1.061,.179,.24,1.06]],freestone,light(),.016);
    slab(x,1.055,.048,.332,.404,granite,warm(1.22));
    molding(x,[[1.096,.162,.192],[1.118,.162,.192],[1.166,.082,.107,1.02]],freestone,light(.95),.015);
  }
  for(const {mat,p,c,uv,normals} of bins){
    const geometry=new THREE.BufferGeometry();
    for(const [key,array,stride] of [['position',p,3],['normal',normals,3],['color',c,3],['uv',uv,2]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(array,stride));
    const mesh=new THREE.Mesh(geometry,mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
