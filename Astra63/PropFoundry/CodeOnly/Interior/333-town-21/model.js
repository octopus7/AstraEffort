import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.46,.247,1];

// A cabinetmaker's ruled grain, laid along the long axis of each board.
function grain(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=512;c.height=256;
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(c.width,c.height);
  for(let y=0;y<256;y++)for(let x=0;x<512;x++){
    const i=(y*512+x)*4,a=x*Math.PI/256,b=y*Math.PI/128;
    const v=b+.023*Math.sin(a*2+b*3)+.014*Math.sin(a+b*6)+.006*Math.cos(4*a-2*b);
    const f=Math.sin(41*v+.6*Math.sin(19*v)+1.3*Math.sin(a+17*v));
    const pore=Math.pow(Math.max(0,Math.cos(117*v+Math.sin(8*a+v))),5);
    const t=238+5*Math.cos(7*v)+6*f-9*pore+3*Math.cos(87*v+2*Math.cos(a));
    pixels.data[i]=t;pixels.data[i+1]=t+3;pixels.data[i+2]=t+4;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.colorSpace=THREE.SRGBColorSpace;
  t.name='Rift cut walnut figure';
  return t;
}
export function createProp(){
  const group=new THREE.Group(),pile=new Map();
  group.name='Twenty drawer apothecary press';
  const pi=Math.PI;
  function mat(name,color,metalness=0,roughness=.5,params={}) {
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,...params});m.name=name;return m;
  }
  const grainMap=grain();
  const board=(n,c)=>mat(n,c,.05,.47,{map:grainMap});
  const oak=board('Warm oak rails',0xa9572c),mahogany=board('Red walnut carcass',0x804027),
      shadow=board('Dark waxed end grain',0x522d24),burl=board('Satinwood veneer',0xc17842),
      cherry=board('Cherry veneer',0xae5e32),bead=board('Carved heartwood fillets',0xa15831);
  const green=mat('Bottle green shelf lining',0x214b48,.05,.53),ebony=mat('Ebony edging',0x30262a,.09,.4),
      gold=mat('Polished brass edges',0xf6bd61,.66,.31),bronze=mat('Antiqued label holders',0xa86632,.55,.39),
      brass=mat('Brass cup pulls',0xd79644,.61,.36),cream=mat('Deckled paper',0xedd4a2,0,.8),
      amber=mat('Amber glass',0xc15827,.19,.21),flint=mat('Blue green flint glass',0x238a85,.19,.21),
      ruby=mat('Ruby glass',0xaa3033,.17,.18),blue=mat('Cobalt blue glass',0x22548c,.24,.17),
      milk=mat('Ivory faience',0xffeeca,.05,.24),indigo=mat('Under glaze cobalt trim',0x225575,.16,.28),
      cork=mat('Beeswax sealed cork',0xcd965c,.03,.64),leaf=mat('Malachite enamel',0x177960,.26,.28),
      glass=mat('Cabinet glazing',0x85c8bd,.1,.14,{transparent:true,opacity:.085,depthWrite:false}),
      streak=mat('Sky reflection in glazing',0xc4eee8,.17,.21,{transparent:true,opacity:.13,depthWrite:false});
  function put(g,m,x,y,z,rx=0,ry=0,rz=0,vertical=false) {
    if(g.index)g=g.toNonIndexed();
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);
    if(m.map){
      const pos=g.attributes.position,normal=g.attributes.normal,uv=[];
      for(let i=0;i<pos.count;i++){
        const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i);
        const a=Math.abs(normal.getX(i))>.6?Z:X;
        const b=Math.abs(normal.getY(i))>.6?Z:Y;
        uv.push((vertical?b:a)*1.56+y*4.173,(vertical?a:b)*2.54+x*1.633+z);
      }
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    }else g.deleteAttribute('uv');
    g.translate(x,y,z);
    if(!pile.has(m))pile.set(m,[]);
    pile.get(m).push(g);
  }
  // The four profiled rings make flat bevels at both ends of a board.
  function box(m,x,y,z,w,h,d,r=0,rz=0,ry=0){
    if(!r)return put(new THREE.BoxGeometry(w,h,d),m,x,y,z,0,ry,rz,h>w);
    r=Math.min(r,Math.min(w,h,d)*.475);
    const verts=[],idx=[];
    for(const [b,Z] of [[r,-d/2],[0,-d/2+r],[0,d/2-r],[r,d/2]]){
      for(const [X,Y] of [[-1,-1],[1,-1],[1,1],[-1,1]])verts.push((w/2-b)*X,(h/2-b)*Y,Z);
    }
    for(let k=0;k<12;k++){
      const j=k%4===3?k-3:k+1;
      idx.push(k,j,k+4,k+4,j,j+4);
    }
    idx.push(0,2,1,0,3,2,12,13,14,12,14,15);
    let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    geo.setIndex(idx);geo=geo.toNonIndexed();geo.computeVertexNormals();
    put(geo,m,x,y,z,0,ry,rz,h>w);
  }
  function carve(m,x,y,z,p,d,b=.003){
    const shape=new THREE.Shape(p.map(P=>new THREE.Vector2(...P)));
    put(new THREE.ExtrudeGeometry(shape,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1,bevelEnabled:!!b}),m,x,y,z);
  }
  function turn(m,x,y,z,list,n=12,rz=0) {
    const g=new THREE.LatheGeometry(list.map(p=>new THREE.Vector2(...p)),n);
    put(g,m,x,y,z,0,0,rz);
  }
  function disc(m,x,y,z,r,d,n=14) {
    put(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,pi/2);
  }
  // Low feet and bolection moulding.
  for(const s of [-1,1])for(const t of [-1,1]){
    turn(shadow,s*.826,0,t*.213,[[0,0],[.055,0],[.066,.012],[.069,.035],[.061,.057],[.042,.074],[.062,.083],[.062,.104]],12);
  }
  const mould=(x,y,z,w,d,slices)=>{
    for(const [m,h,l] of slices){box(m,x,y+h/2,z,w+l,h,d+l,.005);y+=h;}
  };
  mould(0,.082,0,1.843,.536,[[shadow,.034,.068],[oak,.054,.038],[burl,.017,.018],[shadow,.017,0]]);
  box(shadow,0,.526,-.008,1.806,.666,.502,.006);
  for(const s of [-1,1]){
    box(mahogany,s*.855,.53,.236,.1,.671,.084,.006);
    box(oak,s*.855,.536,.28,.069,.558,.02,.005);
    box(burl,s*.855,.536,.29,.012,.495,.008,.003);
    for(const y of [.237,.818])box(oak,s*.855,y,.252,.12,.072,.099,.007);
  }
  function drawer(x,y,z,index) {
    const wood=[burl,cherry,oak,cherry,burl,oak,cherry][(index*3)%7];
    box(mahogany,x,y,z,.311,.151,.046,.006);
    box(wood,x,y,z+.027,.292,.135,.024,.009);
    box(wood,x,y,z+.041,.251,.104,.011,.004);
    box(bronze,x,y+.018,z+.049,.141,.057,.012,.005);
    box(gold,x,y+.018,z+.055,.122,.045,.007,.003);
    box(cream,x,y+.018,z+.059,.107,.031,.004);
    // Rolled cup handle, open underneath, with raised fixing ears.
    const cup=new THREE.SphereGeometry(1,10,4,0,pi,0,pi/2);
    put(cup.scale(.055,.034,.04),brass,x,y-.036,z+.048);
    box(gold,x,y-.036,z+.067,.115,.008,.043,.003);
    for(const side of [-1,1])disc(brass,x+side*.058,y-.031,z+.05,.012,.011,8);
  }
  for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){
    const x=i*.319,y=.282+.162*j,open=j===2&&i===1;
    const z=open?.418:.255;
    if(open){
      box(oak,x,y-.053,.32,.287,.016,.218,.003);
      for(const side of [-1,1])box(burl,x+side*.135,y+.002,.32,.016,.121,.202,.003);
      box(mahogany,x,y-.008,.318,.256,.032,.169);
      for(let a=0;a<4;a++)box(cream,x+(a-1.5)*.058,y+.039,.338,.05,.069,.072,.004,.015*(a-2),a*.023);
    }
    drawer(x,y,z,5*j+i+2);
  }
  mould(0,.848,.01,1.82,.559,[[mahogany,.033,0],[burl,.018,.045],[shadow,.024,.075],[oak,.048,.112],[burl,.013,.104]]);
  // Cabinet back, fielded panels, and a repeated light-catching brass string.
  box(mahogany,0,1.489,-.236,1.79,1.034,.06,.008);
  box(green,0,1.49,-.194,1.714,1.024,.03);
  for(const x of [-.588,0,.588]){
    box(shadow,x,1.486,-.265,.542,.918,.021,.006);
    box(oak,x,1.486,-.278,.497,.873,.019,.005);
    box(mahogany,x,.537,-.264,.542,.549,.026,.005);
  }
  for(const s of [-1,1]){
    for(const [y,h,d,z] of [[.53,.655,.488,0],[1.493,1.024,.368,-.058]]){
      box(mahogany,s*.879,y,z,.057,h,d,.006);
      box(shadow,s*.91,y,z,d-.067,h-.108,.017,.005,0,s*pi/2);
      box(oak,s*.92,y,z,d-.097,h-.139,.015,.005,0,s*pi/2);
      box(cherry,s*.927,y,z,d-.152,h-.204,.011,.004,0,s*pi/2);
    }
  }
  for(const x of [-.863,-.296,.296,.863]){
    box(mahogany,x,1.484,-.037,.073,1.04,.364,.006);
    box(ebony,x,1.484,.141,.08,1.019,.022,.006);
    turn(oak,x,.974,.16,[[.046,0],[.046,.057],[.036,.063],[.033,.111],[.043,.126],[.029,.148],[.024,.825],
      [.034,.841],[.038,.859],[.03,.877],[.03,.893],[.046,.925],[.048,1.02]],12);
    for(const dy of [.058,.123,.856,.924])
      turn(brass,x,.974+dy,.16,[[.035,0],[.046,.003],[.046,.011],[.035,.014]],12);
  }
  const boardHeights=[.993,1.306,1.619];
  for(const y of boardHeights){
    box(oak,0,y-.021,-.037,1.735,.042,.294,.004);
    box(burl,0,y-.021,.111,1.708,.022,.017,.003);
  }
  // Antique chemist's stock. Porcelain flasks carry invected cobalt bands,
  // the stoppered glass ones have a short wrapped paper collar.
  function stock(x,y,z,r,h,m,type){
    const jar=type===0,show=type===2;
    const shape=jar?[[.001,0],[.82,0],[.977,.048],[.972,.113],[.861,.185],[.88,.631],[.993,.723],[.966,.762],[.865,.797],[.86,.83]]:
      show?[[0,0],[.56,0],[.611,.07],[.339,.127],[.81,.235],[.982,.354],[1,.452],[.905,.577],[.695,.679],[.276,.757],[.246,.874]]:
      [[0,0],[.864,0],[1,.057],[1,.602],[.907,.671],[.438,.745],[.431,.86],[.53,.862],[.53,.906],[.315,.906]];
    const section=(material,profile)=>turn(material,x,y,z,profile.map(([u,v])=>[r*u,h*v]),show?16:12);
    section(m,shape);
    if(jar){
      section(indigo,[[.936,.085],[.99,.085],[.989,.125],[.926,.153]]);
      section(indigo,[[.949,.677],[1.004,.716],[1.004,.75],[.963,.764]]);
      section(milk,[[.862,.8],[1.081,.814],[1.081,.852],[.851,.88],[.241,.907],[.288,.964],[.215,1],[0,1]]);
      section(gold,[[1.084,.82],[1.084,.845]]);
      box(indigo,x,y+.413*h,z+.866*r,.51*r,.51*r,.006,.002,pi/4);
      box(gold,x,y+.413*h,z+.905*r,.237*r,.237*r,.004,.001,pi/4);
    }else if(show){
      section(brass,[[.648,0],[.699,.039],[.699,.069],[.514,.106]]);
      section(gold,[[1.006,.39],[1.012,.438]]);
      section(brass,[[.289,.764],[.35,.78],[.35,.856],[.215,.869],[.286,.921],[.23,.972],[0,1]]);
    }else{
      section(cream,[[1.012,.21],[1.012,.484]]);
      section(cork,[[.358,.88],[.397,.983],[0,1]]);
    }
  }
  for(const s of [-1,1]){
    const center=s*.577;
    for(let i=-1;i<=1;i++){
      stock(center+i*.148,.993,-.025,.063,.247,milk,0);
      stock(center+i*.147,1.619,-.025,.058,i===0?.257:.229,i===0?blue:flint,1);
    }
    for(let i=0;i<4;i++)stock(center+(i-1.5)*.11,1.306,.007,.046,[.187,.224,.224,.187][i],i%3===0?ruby:amber,1);
    // Glazed side doors with beaded stiles, brass hinges and half-turn knobs.
    for(const v of [-1,1]){
      box(bead,center+v*.226,1.467,.126,.032,.952,.037,.005);
      box(gold,center+v*.207,1.466,.148,.006,.905,.006);
      box(oak,center,1.467+v*.459,.136,.487,.047,.041,.005);
      box(bronze,center+s*.229,1.474+v*.329,.154,.041,.078,.018,.004);
      turn(brass,center+s*.246,1.474+v*.329-.047,.168,[[.011,0],[.011,.094]],8);
    }
    box(glass,center,1.467,.14,.435,.894,.004);
    for(const [d,w] of [[-.183,.015],[-.148,.038],[.079,.012]]){
      const h=d<0?.296:.182;
      carve(streak,center+d,1.89,.151,[[0,0],[w,0],[w+h*.528,-h],[h*.528,-h]],.0008,0);
    }
    disc(bronze,center-s*.22,1.435,.158,.024,.019);
    disc(gold,center-s*.22,1.435,.183,.017,.038);
  }
  for(const s of [-1,1]){
    stock(s*.18,.993,-.022,.057,.209,amber,1);
    stock(s*.108,1.306,-.019,.085,.256,s<0?flint:ruby,2);
    stock(s*.173,1.619,-.022,.049,.172,amber,1);
  }
  stock(0,.993,-.027,.086,.285,milk,0);
  stock(0,1.619,-.026,.084,.29,milk,0);
  // The central bay is open under a carved segmental arch.
  const arch=[[-.272,.096],[.272,.096],[.272,-.125]];
  for(let i=0;i<=20;i++){const u=i/20*pi;arch.push([.259*Math.cos(u),-.125+.16*Math.sin(u)]);}
  arch.push([-.272,-.125]);
  carve(oak,0,1.899,.113,arch,.047,.004);
  put(new THREE.TorusGeometry(.257,.008,6,24,pi).scale(1,.613,1),burl,0,1.78,.163);
  mould(0,1.942,-.044,1.837,.427,[[shadow,.022,.022],[mahogany,.069,0],[burl,.022,.027],[shadow,.022,.075],[oak,.031,.101],[burl,.014,.115]]);
  for(const s of [-1,1]){
    box(brass,s*.57,1.999,.173,.578,.008,.01,.002);
    turn(mahogany,s*.839,2.119,.101,[[.045,0],[.045,.019],[.031,.026],[.022,.045],[.038,.073],[.033,.097],[0,.127]],12);
    turn(brass,s*.839,2.132,.101,[[.047,0],[.047,.01],[.037,.016]],12);
  }
  const crest=[[-.489,0],[-.41,.044],[-.312,.064],[-.211,.074],[-.132,.114],[-.084,.161],[0,.186],
    [.084,.161],[.132,.114],[.211,.074],[.312,.064],[.41,.044],[.489,0]];
  carve(mahogany,0,2.111,.045,crest,.098,.008);
  carve(oak,0,2.109,.147,crest.map(([x,y])=>[x*.858,y*.885]),.019,.005);
  disc(shadow,0,2.102,.18,.155,.062,32);
  disc(brass,0,2.102,.215,.14,.024,32);
  disc(leaf,0,2.102,.232,.119,.018,32);
  carve(milk,0,2.102,.243,[[-1,3],[1,3],[1,1],[3,1],[3,-1],[1,-1],[1,-3],[-1,-3],
      [-1,-1],[-3,-1],[-3,1],[-1,1]].map(([a,b])=>[.029*a,.029*b]),.011,.002);
  for(const [m,parts] of pile)group.add(new THREE.Mesh(mergeGeometries(parts),m));
  return group;
}
