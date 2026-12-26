import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.55,.275,1];

// Interior bay 4 m along X, 3 m high. Floor centre at the origin. The
// mouldings stay inside the 250 mm wall envelope. End grain is flush at ±2 m.
export function createProp(){
  const wall=new THREE.Group(), batches=new Map(), pi=Math.PI;
  wall.name='Lime plaster partition, four metre bay';
  const surface=(name,color,roughness=.7,metalness=.01)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const skim=surface('Warm lime skim',0xd4bd95,.93);
  const body=surface('Horsehair backing plaster',0xb29773,.97);
  const core=surface('Sawn stud ends',0x925f3b,.82);
  const lath=surface('Riven chestnut laths',0xb87f4d,.8);
  const cream=surface('Polished plaster beads',0xe4cba4,.64);
  const dark=surface('Recesses in the joinery',0x422e24,.55);
  const green=surface('Dark teal gloss paint',0x255052,.49);
  const highlight=surface('Worn painted arrises',0x477972,.52);
  const oak=surface('Shellac on brown oak',0x8f492a,.47);
  const honey=surface('Rubbed oak edges',0xbe7841,.42);
  const pin=surface('Old brass nail heads',0xd3994e,.34,.54);
  const plaster=surface('Two coat limewash and stencilled frieze',0xe0ceac,.91);
  let state=5213;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);

  function canvasMap(w,h){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return [canvas.getContext('2d'),map];
  }
  if(typeof document!=='undefined'){
    const W=1536,H=1152;
    const [c,map]=canvasMap(W,H);
    // Build up the lime and oil paint in layers at several scales. Each noise
    // grid wraps in X so adjoining lengths have no seam in the colour wash.
    const value=new Float32Array(W*H);
    for(const [cols,rows,amplitude] of [[6,4,15],[16,10,12],[32,29,8],[76,63,8],[192,136,6],[384,256,7]]){
      const grid=Float32Array.from({length:cols*(rows+1)},()=>random()-.5);
      for(let y=0;y<H;y++){
        const iy=y/H*rows,j=Math.floor(iy),dy=iy-j,v=dy*dy*(3-2*dy);
        for(let x=0;x<W;x++){
          const ix=x/W*cols,i=Math.floor(ix),dx=ix-i,u=dx*dx*(3-2*dx);
          const a=j*cols+i,b=j*cols+(i+1)%cols;
          value[y*W+x]+=amplitude*((1-v)*(grid[a]*(1-u)+grid[b]*u)+v*(grid[a+cols]*(1-u)+grid[b+cols]*u));
        }
      }
    }
    const im=c.createImageData(W,H);
    for(let y=0;y<H;y++){
      const level=3*(1-y/H),paint=level<.915;
      const shade=23*Math.exp(-Math.abs(level-.956)*28)+21*Math.exp(-Math.abs(level-.19)*21)+28*Math.exp(-Math.abs(level-2.832)*21);
      for(let x=0;x<W;x++){
        const i=y*W+x;
        const f=value[i]+(random()-.5)*11-shade;
        im.data[i*4]=(paint?70:221)+f;
        im.data[i*4+1]=(paint?121:204)+f;
        im.data[i*4+2]=(paint?112:173)+f;
        im.data[i*4+3]=255;
      }
    }
    c.putImageData(im,0,0);
    for(let j=0;j<1400;j++){
      const x=random()*W,y=random()*H;
      c.save();c.translate(x,y);c.rotate((random()-.5)*1.9);
      const len=random()**2*71+1;
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.65,-random()*6,len,0);
      c.strokeStyle=random()>.5?'rgba(255,250,201,.105)':'rgba(94,64,35,.08)';
      c.lineWidth=.8+random()*2;c.stroke();c.restore();
    }
    // A two-colour rush stencil with hand dabbed seed heads. The repeat
    // divides the bay into half metres without a vertical stop at either end.
    for(const [y,h,col] of [[77,4,'#766342'],[82,9,'#406456'],[96,2,'#b68043'],[156,2,'#9c6639'],[161,6,'#406456'],[173,2,'#ae7545'],[741,5,'#997343'],[750,2,'#ad7d4e'],[817,3,'#d3ae6c']]){
      c.fillStyle=col;c.globalAlpha=.83;c.fillRect(0,y,W,h);
    }
    for(let j=0;j<16;j++){
      c.save();c.translate(j*96+48,128);c.globalAlpha=.82+random()*.14;
      c.fillStyle='#456557';
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        c.beginPath();c.moveTo(1,18);c.bezierCurveTo(20,18,28,7,35,-6);
        c.bezierCurveTo(17,-5,9,-2,1,18);c.fill();
        c.beginPath();c.moveTo(2,8);c.bezierCurveTo(12,2,16,-7,18,-20);
        c.bezierCurveTo(7,-15,3,-6,2,8);c.fill();c.restore();
      }
      c.fillStyle='#a05231';c.beginPath();c.moveTo(0,-25);c.lineTo(6,-13);c.lineTo(0,1);c.lineTo(-6,-13);c.fill();
      c.beginPath();c.arc(0,17,4.2,0,2*pi);c.fill();c.restore();
    }
    c.globalAlpha=1;
    // Irregular plaster fractures taper to hairline ends, leaving most of the
    // surface intact. Small flecks catch the light at the edges of old chips.
    for(const [x,y,theta,n] of [[182,177,1.14,17],[1173,747,-1.43,11],[640,177,1.08,7],[1307,175,2.17,13],[381,1065,-1.36,8]]){
      let u=x,v=y;
      for(let i=0;i<n;i++){
        const a=theta+(random()-.5)*1.81,d=3+random()*10;
        const nx=u+Math.cos(a)*d,ny=v+Math.sin(a)*d;
        c.lineWidth=2.35*(1-i/n);c.beginPath();c.moveTo(u,v);c.lineTo(nx,ny);c.strokeStyle='rgba(76,50,29,.4)';c.stroke();
        u=nx;v=ny;
      }
    }
    for(let j=0;j<1500;j++){
      const x=random()*W,y=random()<.47?815+random()**2*28:1066-random()**3*92;
      c.fillStyle=random()<.6?'rgba(239,197,128,.38)':'rgba(31,60,52,.31)';
      c.fillRect(x,y,random()**3*11+.5,random()*2+.8);
    }
    plaster.map=map;plaster.color.setHex(0xffffff);
    const [wood,grain]=canvasMap(1024,128);
    wood.fillStyle='#93532e';wood.fillRect(0,0,1024,128);
    for(let j=0;j<470;j++){
      const x=random()*1310-345,y=random()*128;
      wood.beginPath();wood.moveTo(x,y);wood.bezierCurveTo(x+104,y+random()*9-4,x+155,y+random()*9-4,x+444,y+random()*4-2);
      wood.lineWidth=random()*1.5+.25;
      wood.strokeStyle=random()>.5?'rgba(255,198,128,.12)':'rgba(72,35,21,.24)';wood.stroke();
    }
    oak.color.setHex(0xffffff);oak.map=grain;
  }
  function add(g,m,x=0,y=0,z=0){
    if(!batches.has(m))batches.set(m,[]);
    g.translate(x,y,z);batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function layer(m,lo,hi,a,b){
    add(new THREE.BoxGeometry(4,hi-lo,Math.abs(b-a)),m,0,(lo+hi)/2,(a+b)/2);
  }
  // Extrude the actual ogee sections along the run. The mitre is left
  // square so another straight bay can be butted directly against it.
  function mould(m,s,profile){
    const shape=new THREE.Shape(profile.map(([y,z])=>new THREE.Vector2(-s*z,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:4,bevelEnabled:false}).rotateY(pi/2).translate(-2,0,0);
    const p=g.attributes.position,t=g.attributes.uv,n=g.attributes.normal;
    const y0=Math.min(...profile.map(a=>a[0])),y1=Math.max(...profile.map(a=>a[0]));
    const z0=Math.min(...profile.map(a=>a[1])),z1=Math.max(...profile.map(a=>a[1]));
    for(let i=0;i<p.count;i++){
      const u=.5+p.getX(i)/4,v=(p.getY(i)-y0)/(y1-y0),w=(s*p.getZ(i)-z0)/(z1-z0);
      if(Math.abs(n.getX(i))>.8)t.setXY(i,w,v);
      else t.setXY(i,u,Math.abs(n.getY(i))>.707?w:v);
    }
    add(g,m);
  }
  layer(core,0,3,-.055,.055);
  for(const s of [-1,1]){
    layer(body,0,3,.065*s,.078*s);
    layer(skim,0,3,.078*s,.084*s);
    for(let j=0;j<48;j++){
      const y=j*.0625;
      layer(lath,y,y+.052,s*.055,s*.065);
      layer(body,y+.052,y+.0625,s*.055,s*.065);
    }
    const face=new THREE.PlaneGeometry(4,3,32,24);
    const p=face.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j);
      const depth=.0016*(1+Math.sin(3*pi*x+.8*y)*Math.cos(7*y-x*pi))+.00025;
      p.setZ(j,depth*Math.min(1,8*(2-Math.abs(x))));
    }
    face.computeVertexNormals();
    if(s<0)face.rotateY(pi);
    add(face,plaster,0,1.5,s*.084);
    // Skirting, a narrow oak bead and the high oil-painted dado.
    mould(green,s,[[0,.083],[0,.12],[.02,.12],[.026,.113],[.126,.113],[.138,.11],[.145,.102],[.166,.099],[.166,.083]]);
    mould(highlight,s,[[.022,.112],[.026,.118],[.032,.118],[.037,.113],[.037,.109],[.022,.109]]);
    mould(dark,s,[[.14,.086],[.14,.109],[.151,.109],[.154,.105],[.154,.086]]);
    mould(oak,s,[[.15,.083],[.15,.11],[.154,.115],[.162,.115],[.174,.102],[.19,.1],[.19,.083]]);
    mould(honey,s,[[.178,.098],[.18,.106],[.186,.107],[.192,.102],[.193,.098]]);
    mould(dark,s,[[.873,.083],[.873,.096],[.882,.101],[.94,.101],[.949,.095],[.95,.083]]);
    mould(oak,s,[[.88,.098],[.88,.106],[.888,.114],[.921,.114],[.928,.109],[.937,.103],[.945,.099],[.945,.098]]);
    mould(honey,s,[[.932,.101],[.935,.116],[.939,.12],[.946,.12],[.953,.108],[.953,.085],[.943,.085]]);
    for(let i=0;i<8;i++){
      const x=-1.75+.5*i;
      for(const y of [.075,.906]){
        const g=new THREE.CylinderGeometry(.0065,.008,.004,10).rotateX(s*pi/2);
        add(g,pin,x,y,s*(y<.1?.114:.115));
      }
    }
    // A run cornice, with a recessed cove between its top and bottom beads.
    mould(green,s,[[2.823,.082],[2.823,.099],[2.83,.105],[2.853,.105],[2.862,.099],[2.864,.082]]);
    mould(highlight,s,[[2.831,.105],[2.833,.109],[2.839,.109],[2.842,.105]]);
    mould(cream,s,[[2.857,.082],[2.857,.103],[2.863,.108],[2.869,.107],[2.875,.096],[2.894,.094],[2.91,.097],[2.923,.102],[2.935,.111],[2.942,.12],[2.948,.12],[2.954,.11],[2.963,.11],[2.965,.082]]);
    mould(green,s,[[2.959,.082],[2.959,.12],[2.968,.123],[2.971,.123],[2.975,.125],[3,.125],[3,.082]]);
    mould(highlight,s,[[2.963,.12],[2.967,.125],[2.971,.125],[2.973,.12]]);
  }
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m),pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,THREE.MathUtils.clamp(pos.getY(i),0,3));
    mesh.name=m.name;wall.add(mesh);
  }
  return wall;
}
