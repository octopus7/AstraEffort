import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.32,.295,1];

// 4 m repeating oak dado, 1.22 m high, 0.15 m deep. Butt ends at X = ±2.
// The unfinished wall face is Z = -0.075, the floor is Y = 0, +Z faces the room.
export function createProp(){
  const root=new THREE.Group();
  root.name='Six-panel oak wainscot';
  let seed=610;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const {sin,exp,PI,abs}=Math;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);

  // Long ribbons of earlywood, darker latewood and shorter flecks of oak ray.
  // The longitudinal coordinate repeats on the four-metre boundary.
  function oakSurface(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    const W=c.width=2048,H=c.height=1024;
    const g=c.getContext('2d');
    g.fillStyle='#ebded0';g.fillRect(0,0,W,H);
    const grain=(x,y)=>{
      const a=2*PI*x/W, b=2*PI*y/H;
      return y+10*sin(a+4*b+.3*sin(5*b))+5*sin(4*a+3*b)+2*sin(9*a+5*b)+15*sin(2*a-2*b);
    };
    for(let i=0;i<665;i++){
      const y=rand()*H;
      g.strokeStyle=rand()<.53?'rgba(255,240,210,.37)':'rgba(118,66,30,.138)';
      g.lineWidth=rand()**3*9+.65;
      for(const shift of [-H,0,H]){
        if(shift && y>40 && y<H-40)continue;
        g.beginPath();
        for(let x=0;x<=W;x+=8)g.lineTo(x,grain(x,y)+shift+rand()*.4);
        g.stroke();
      }
    }
    for(let i=0;i<230;i++){
      const x=100+rand()*(W-200),y=rand()*H;
      g.beginPath();
      for(let j=0;j<5;j++) {
        g.ellipse(x,grain(x,y)+j*3,28+j*14,2+j*2,.032,0,2*PI);
        g.strokeStyle='rgba(127,76,39,.036)';g.lineWidth=1.2;g.stroke();
      }
    }
    for(let i=0;i<28000;i++){
      const x=rand()*W,y=rand()*H;
      g.fillStyle=rand()>.42?'rgba(120,64,30,.17)':'rgba(255,246,223,.48)';
      g.fillRect(x,y,1+rand()**3*19,.4+rand()**2*2.3);
    }
    const t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    return t;
  }
  const oak=oakSurface();
  const timber=(name,color,r=.55)=>new THREE.MeshStandardMaterial({name,color,map:oak,roughness:r});
  const rails=timber('Amber oil on quartered oak',0xb07143);
  const stile=timber('Seasoned red oak stiles',0xa2643d);
  const field=[0xc1804e,0xc5824b,0xb77542].map((c,i)=>timber('Raised oak field '+(i+1),c));
  const bead=timber('Burnished bead edges',0xd6985f,.43);
  const dark=timber('Fumed oak coves',0x703920,.57);
  const plinth=timber('Scuffed walnut-stained oak skirting',0x894a2c);
  const shadow=timber('Oiled joinery recesses',0x4e2c1c);
  const green=timber('Bottle green inlay',0x245550,.48);
  const back=timber('Unfinished panel backs',0xaa7a52,.77);
  const peg=timber('Oak drawbore pegs',0x75482d);
  const parts=new Map();
  function insert(m,g) {
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function facet(m,points,uv,reverse=false) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p=>[p.x,p.y,p.z]),3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));
    g.setIndex(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3]);
    g.computeVertexNormals();insert(m,g);
  }
  // Swept profiles are solid including the exposed end grain of a terminal bay.
  function moulding(profile,base,phase=0) {
    const rear=-.075;
    const loop=[[profile[0][0],rear],...profile,[profile.at(-1)[0],rear]];
    let run=0;
    for(let i=0;i<loop.length;i++){
      const [y,z]=loop[i], [h,d,m]=loop[(i+1)%loop.length];
      const t=run+Math.hypot(h-y,d-z);
      const p=phase+run*.79,q=phase+t*.79;
      facet(m||base,[V(-2,y,z),V(2,y,z),V(2,h,d),V(-2,h,d)],[[0,p],[1,p],[1,q],[0,q]]);
      run=t;
    }
    const path=loop.map(([y,z])=>new THREE.Vector2(y,z));
    const indices=THREE.ShapeUtils.triangulateShape(path,[]);
    for (const sign of [-1,1]) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(loop.flatMap(([y,z])=>[2*sign,y,z]),3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(loop.flatMap(([y,z])=>[y*.6,z+.5]),2));
      g.setIndex(indices.flatMap(f=>sign>0?f:[f[0],f[2],f[1]]));
      g.computeVertexNormals();insert(base,g);
    }
  }
  function board(m,x,y,z,w,h,d,vertical=true,offset=0,r=.002) {
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    const a=g.getAttribute('position'), uv=g.getAttribute('uv');
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      uv.setXY(i,(vertical?y:x)*.295+offset,(vertical?x:y)*.83+.52+offset*.67+z*.32);
    }
    g.translate(x,y,z);insert(m,g);
  }
  // Quarter-round foot and a scotia at the upper edge of the kickboard.
  moulding([
    [0,.048],[.004,.056],[.013,.056],[.022,.053],[.03,.043],[.033,.035],
    [.033,.022,dark],[.037,.019],[.127,.019],[.131,.016],[.134,.011,dark],
    [.138,.011,dark],[.142,.021],[.15,.028,bead],[.155,.026,bead],
    [.16,.017],[.16,.009],[.167,.009,dark]
  ],plinth,.16);
  moulding([[.167,.008],[.171,.015],[.237,.015],[.241,.011]],rails,.43);
  moulding([[.949,.011],[.953,.015],[1.026,.015],[1.03,.01]],rails,.83);
  // Chair rail with a deep green fillet set between carved beads.
  moulding([
    [1.03,.016],[1.036,.026],[1.043,.027,bead],[1.051,.018,bead],
    [1.055,.013,dark],[1.063,.013,dark],[1.063,.018],[1.073,.019,bead],
    [1.076,.014,dark],[1.112,.014,green],[1.115,.019,dark],[1.121,.019,bead],
    [1.125,.016,bead],[1.13,.016,dark],[1.133,.023],[1.142,.026],
    [1.154,.033],[1.164,.047],[1.168,.056,bead],[1.175,.056,dark],
    [1.18,.069],[1.187,.075],[1.202,.075],[1.212,.07,bead],[1.22,.058]
  ],rails,.61);
  const step=4/6, opening=step-.092, mid=.595;
  // The two half-stiles join as one when adjacent lengths are snapped together.
  for(let i=0;i<=6;i++){
    const x=-2+i*step, edge=i===0||i===6;
    const width=edge?.046:.092, center=x+(i===0?.023:i===6?-.023:0);
    board(stile,center,mid,-.03,width,.708,.09,true,i*.169);
    for(const s of [-1,1]){
      const u=x+s*.022;
      if(abs(u)>2)continue;
      board(dark,u,mid,.015,.004,.621,.0017,true,i*.133,.0007);
      board(bead,u+s*.0026,mid,.015,.0018,.619,.002,true,i*.18,.0006);
      for(const y of [.204,.99]){
        const head=new THREE.CylinderGeometry(.0067,.0067,.0023,10);
        head.rotateX(PI/2);head.translate(u,y,.0153);insert(peg,head);
      }
    }
  }

  // A mitred ogee surround followed by the bevels of the raised panel.
  // Every moulding edge has its own long-grain UV direction.
  function surround(x,outerW,outerH,profile,base,phase) {
    for(let j=1;j<profile.length;j++){
      const [a,za]=profile[j-1],[b,zb,m]=profile[j];
      const ring=(inset,z)=>{
        const w=outerW*.5-inset,h=outerH*.5-inset;
        return [V(x-w,mid-h,z),V(x+w,mid-h,z),V(x+w,mid+h,z),V(x-w,mid+h,z)];
      };
      const prev=ring(a,za),next=ring(b,zb);
      for(let k=0;k<4;k++){
        const l=(k+1)%4,points=[prev[k],prev[l],next[l],next[k]];
        const uv=points.map(p=>[(k%2?p.y:p.x)*.34+phase,(k%2?p.x:p.y)*.92+p.z*.57+phase+k*.13]);
        facet(m||base,points,uv);
      }
    }
  }
  for(let i=0;i<6;i++){
    const x=-2+(i+.5)*step, material=field[[1,2,0,1,0,2][i]];
    board(back,x,mid,-.049,opening,.708,.038,true,i*.173);
    surround(x,opening+.019,.727,[
      [0,.014],[.003,.021,bead],[.008,.024,bead],[.014,.024],
      [.019,.019],[.022,.008],[.028,.002,dark],[.034,-.001,dark],
      [.036,.003],[.042,.005,bead],[.046,.003,bead],[.049,-.007],
      [.049,-.021,shadow],[.058,-.021,shadow],[.062,-.019,dark],
      [.081,-.006,rails],[.086,-.004,bead],[.089,-.006,dark],
      [.09,-.004],[.101,.003,material],[.107,.005,material]
    ],stile,.17*i);
    const w=opening+.019-.214,h=.727-.214;
    // Keep the field's raised face continuous, with vertical quarter-sawn grain.
    const corners=[V(x-w/2,mid-h/2,.005),V(x+w/2,mid-h/2,.005),V(x+w/2,mid+h/2,.005),V(x-w/2,mid+h/2,.005)];
    facet(material,corners,corners.map(p=>[p.y*.39+i*.137,p.x*.91+.11*i]));
    // Small returns on the unfinished side of the framing.
    for(const s of [-1,1]){
      board(dark,x+s*(opening/2-.012),mid,-.069,.024,.704,.009,true,i*.32);
      board(back,x,mid+s*.342,-.069,opening-.048,.024,.009,false,i*.19);
    }
  }
  for(const [m,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}
