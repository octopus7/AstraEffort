import * as THREE from 'three';

// Along X, 4 x 4 m. Walk at y=0, 75 mm reveal above the setted gutter.
// Curb runs from z=1.24 to 1.52. Six stone channel units include one gully.
export const view=[.32,.99,1];

function ceramic(rand){
  if(typeof document==='undefined')return null;
  const n=512,c=document.createElement('canvas');c.width=c.height=n;
  const ctx=c.getContext('2d'), d=ctx.createImageData(n,n);
  const f=Float32Array.from({length:65536},()=>rand()-.5);
  const get=(i,j)=>f[(i&255)+256*(j&255)];
  function grain(x,z){
    const i=Math.floor(x), j=Math.floor(z),u=x-i,v=z-j;
    return (get(i,j)*(1-u)+get(i+1,j)*u)*(1-v)+(get(i,j+1)*(1-u)+get(i+1,j+1)*u)*v;
  }
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++){
    const scorch=grain(x/37,y/29),dust=grain(x/7,y/7),firing=grain(x*.052,y*.55);
    const p=rand();
    const l=230+(p-.5)*31+scorch*29+dust*24+firing*18+(p<.023?-53:p>.974?41:0);
    d.data[k++]=l+scorch*9;d.data[k++]=l;d.data[k++]=l-scorch*19;d.data[k++]=255;
  }
  ctx.putImageData(d,0,0);
  const tex=new THREE.CanvasTexture(c);
  tex.name='Salt bloom, coal flecks and firing streaks';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const group=new THREE.Group();group.name='Brick footway and low rolled kerb';
  const stream=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const rand=stream(1448886795);
  const map=ceramic(stream(475659));
  const pick=a=>a[Math.floor(rand()*a.length)];
  const P=[],V=[],U=[];
  let offset=[0,0],across=false;
  const point=(x,y,z,c,v)=>[x,y,z,c.r*v,c.g*v,c.b*v];
  function tri(a,b,c){
    for(const [x,y,z,r,g,blue] of [a,b,c]){
      P.push(x,y,z);V.push(r,g,blue);
      U.push((across?z:x)+offset[0]+y,(across?x:z)+offset[1]-y);
    }
  }
  function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
  // Cut and slightly chipped arrises cast a narrow highlight on the clay.
  function brick(left,right,back,front,tone){
    const C=new THREE.Color(tone).multiplyScalar(.955+rand()*.102);
    const gap=.0037,cx=(left+right)/2,cz=(back+front)/2;
    const h=(right-left)/2-gap,w=(front-back)/2-gap;
    const y=-.001-rand()*.0035;
    const cut=()=>.004+rand()**2*.011;
    const rim=[[-h,-w+cut()],[-h+cut(),-w],[h-cut(),-w],[h,-w+cut()],
      [h,w-cut()],[h-cut(),w],[-h+cut(),w],[-h,w-cut()]];
    offset=[rand(),rand()];across=h<w;
    const foot=[],wall=[],lip=[],cap=[];
    for(let [x,z] of rim){
      const a=Math.sign(x), b=Math.sign(z), d=.005+rand()*.002;
      foot.push(point(cx+x,-.093,cz+z,C,.44));
      wall.push(point(cx+x,y-.010-rand()*.004,cz+z,C,.71+rand()*.13));
      lip.push(point(cx+x-d*.41*a,y-.0023,cz+z-d*.41*b,C,1.06));
      cap.push(point(cx+x-d*a,y,cz+z-d*b,C,.95+.11*rand()));
    }
    const rings=[foot,wall,lip,cap];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      for(let l=0;l<3;l++)quad(rings[l][i],rings[l+1][i],rings[l+1][j],rings[l][j]);
    }
    for(let j=1;j<7;j++){
      tri(cap[0],cap[j+1],cap[j]);tri(foot[0],foot[j],foot[j+1]);
    }
  }
  const red=['#ac5b44','#aa5942','#a4513d','#af6248','#ac563d','#b26750','#b66b4d','#984733','#a65944','#c27753','#a95941'];
  const dark=['#4e6369','#56686a','#4c5d65','#53656c','#5c666b'];
  const unit=1/7,z0=-1.7857142857142856;
  // Two by one vitrified pavers in herringbone bond. Split just the boundary units.
  for(let i=-1;i<28;i++)for(let j=-1;j<20;j++){
    const parity=(i+j+4)%4;
    if(parity%2)continue;
    const a=Math.max(i,0),b=Math.min(i+(parity===0?2:1),28);
    const k=Math.max(j,0),l=Math.min(j+(parity===2?2:1),20);
    if(a<b&&k<l)brick(-2+a*unit,-2+b*unit,z0+k*unit,z0+l*unit,pick(red));
  }
  for(let i=0;i<16;i++){
    brick(-2+i/4,-2+(i+1)/4,-2,z0,pick(dark));
    brick(-2+i/4,-2+(i+1)/4,z0+20*unit,1.24,pick(dark));
  }

  // Cross-sections in (z,y) carry the worn nose, concave rain channel and damp toe.
  function profile(left,right,section,tone){
    const C=new THREE.Color(tone),rings=[];
    offset=[rand(),rand()];across=false;
    const bottom=section[0][1];
    for(const [x,roll] of [[left+.005,1],[left+.008,.35],[left+.017,0],
      [right-.017,0],[right-.008,.35],[right-.005,1]]){
      const line=section.map(([z,y,v])=>point(x,y===bottom?y:y-.011*roll,z,C,v*(1-.19*roll)*(.976+.05*rand())));
      rings.push(line);
    }
    const count=section.length;
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      for(let k=0;k<rings.length-1;k++){
        const a=rings[k],b=rings[k+1];quad(a[i],a[j],b[j],b[i]);
      }
    }
    for(const side of [0,rings.length-1]){
      const line=rings[side];
      const cap=THREE.ShapeUtils.triangulateShape(line.map(p=>new THREE.Vector2(p[2],p[1])),[]);
      for(const [a,b,c] of cap)side?tri(line[a],line[c],line[b]):tri(line[a],line[b],line[c]);
    }
  }
  const kerb=[[1.244,-.176,.36],[1.244,-.016,.79],[1.25,-.005,1],[1.262,0,1.12],
    [1.283,0,.969],[1.456,0,1],[1.478,-.001,1.1],[1.493,-.004,1.06],
    [1.507,-.014,1],[1.514,-.025,.93],[1.517,-.038,.82],[1.517,-.067,.61],
    [1.517,-.088,.45],[1.517,-.176,.38]];
  for(let j=0;j<5;j++)profile(-2+j*.8,-2+(j+1)*.8,kerb,pick(['#d0c6ab','#c6bdab','#cac4b7','#c3beae']));
  const trough=[[1.526,-.175,.37],[1.526,-.092,.6],[1.535,-.078,.78],[1.55,-.075,.82],
    [1.63,-.091,.77],[1.709,-.099,.69],[1.778,-.1,.72],[1.884,-.094,.85],
    [1.978,-.079,.99],[1.99,-.083,.88],[1.997,-.093,.81],[1.997,-.175,.5]];
  for(let j=0;j<6;j++)if(j!==4)profile(-2+2*j/3,-2+2*(j+1)/3,trough,pick(['#809198','#798c91','#849395','#78868e']));
  const paving=new THREE.BufferGeometry();
  for(const [name,array,width] of [['position',P,3],['color',V,3],['uv',U,2]])
    paving.setAttribute(name,new THREE.Float32BufferAttribute(array,width));
  paving.computeVertexNormals();
  const surface=new THREE.MeshStandardMaterial({name:'Kiln brick, pale granite and water-worn basalt',vertexColors:true,map,bumpMap:map,bumpScale:.0017,roughness:.81});
  group.add(new THREE.Mesh(paving,surface));

  const mix=new THREE.MeshStandardMaterial({name:'Mortar and brick dust',map,color:'#635954',roughness:.95});
  const base=new THREE.MeshStandardMaterial({name:'Hard-packed bed',map,color:'#807464',roughness:.95});
  function bed(x,y,z,sx,sy,sz,mat){
    const box=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);
    box.position.set(x,y,z);group.add(box);
  }
  bed(0,-.185,0,4,.048,4,base);
  bed(0,-.116,-.38,4,.09,3.24,mix);
  // Cast gully grate. The two banks of slot holes are open down to the sump.
  const iron=new THREE.MeshStandardMaterial({name:'Oil-blackened cast iron',color:'#394849',roughness:.61,metalness:.61});
  const lip=new THREE.MeshStandardMaterial({name:'Abraded grating surround',color:'#6b726e',roughness:.55,metalness:.63});
  const rust=new THREE.MeshStandardMaterial({name:'Oxide on iron fixings',color:'#98694c',roughness:.67,metalness:.51});
  const sump=new THREE.MeshStandardMaterial({name:'Inside of catch basin',color:'#242728',roughness:.98});
  bed(1,-.152,1.761,.651,.024,.465,sump);
  function rectangle(x,z,w,h,r,shape=new THREE.Shape()){
    const a=x-w/2,b=x+w/2,c=z-h/2,d=z+h/2;
    shape.moveTo(a+r,c);shape.lineTo(b-r,c);shape.quadraticCurveTo(b,c,b,c+r);
    shape.lineTo(b,d-r);shape.quadraticCurveTo(b,d,b-r,d);
    shape.lineTo(a+r,d);shape.quadraticCurveTo(a,d,a,d-r);
    shape.lineTo(a,c+r);shape.quadraticCurveTo(a,c,a+r,c);shape.closePath();return shape;
  }
  function cast(shape,h,y,mat){
    const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:2});
    geo.rotateX(-Math.PI/2);
    const piece=new THREE.Mesh(geo,mat);piece.position.set(1,y-h,1.76);group.add(piece);
  }
  const outer=rectangle(0,0,.65,.457,.026);
  outer.holes.push(rectangle(0,0,.595,.402,.019,new THREE.Path()));
  cast(outer,.071,-.079,lip);
  const grate=rectangle(0,0,.582,.389,.016);
  for(let j=-4;j<=4;j++)for(const side of [-1,1]){
    grate.holes.push(rectangle(.061*j,.083*side,.034,.127,.015,new THREE.Path()));
  }
  cast(grate,.043,-.083,iron);
  const washer=new THREE.CylinderGeometry(.016,.017,.005,12);
  const head=new THREE.CylinderGeometry(.009,.011,.008,6);
  for(const u of [-1,1])for(const v of [-1,1]){
    for(const [geometry,material,y] of [[washer,rust,-.08],[head,lip,-.077]]){
      const part=new THREE.Mesh(geometry,material);
      part.position.set(1+.262*u,y,1.76+.168*v);group.add(part);
    }
  }
  return group;
}
