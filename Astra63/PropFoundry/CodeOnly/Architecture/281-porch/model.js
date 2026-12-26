import * as THREE from 'three';

// Place the rear edge at the door plane (z = -.69 m). The landing is at .54 m.
// Clear entrance width 1.54 m. Three .18 m risers and .34 m going, +Z downhill.
export const view = [.61,.53,1];

function limestone() {
  let seed=1457;
  const random=() => ((seed=(Math.imul(1103515245,seed)+12345)>>>0)/4294967296);
  const basis=Array.from({length:256*256},random);
  const ease=t=>t*t*(3-2*t);
  function noise(x,y,n) {
    const u=x*n,v=y*n;
    const i=Math.floor(u),j=Math.floor(v);
    const k=ease(u-i), h=ease(v-j);
    const a=i&255, b=((i+1)%n)&255, c=(j&255)*256, d=(((j+1)%n)&255)*256;
    return (1-h)*((1-k)*basis[a+c]+k*basis[b+c])+h*((1-k)*basis[a+d]+k*basis[b+d]);
  }
  const w=384, data=new Uint8Array(w*w*4);
  for(let i=0;i<w*w;i++){
    const x=(i%w)/w, y=Math.floor(i/w)/w;
    const wash=noise(x,y,5), grain=noise(x,y,83);
    const chips=noise(x,y,29), s=noise(x,y,175);
    const pitting=(s>.81&&grain>.51)?23:0;
    const clay = Math.max(0,noise(x,y,9)-.41);
    const value=Math.min(247,184+34*wash+20*grain+20*chips+11*s+(chips>.8?7:0)-pitting);
    data[4*i]=value+6*clay;
    data[4*i+1]=value;
    data[4*i+2]=value-11*clay;
    data[4*i+3]=255;
  }
  const map=new THREE.DataTexture(data,w,w,THREE.RGBAFormat);
  map.name='Hand dressed limestone • kettle holes and ochre wash';
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='현관 돌계단';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=s=>new THREE.Color(s);
  const mix=(a,b,t)=>a+(b-a)*t;
  const {min,max,sin,cos,PI}=Math;
  const texture=limestone();
  const stone={p:[],uv:[],c:[],name:'Weathered threshold • limestone and cool fieldstone',roughness:.84};
  const pointing={p:[],uv:[],c:[],name:'Recessed lime mortar and damp joints',roughness:.94};
  let state=305373;
  const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  let ox=0,oz=0;
  function tri(b,a,c,d,ca,cc=ca,cd=ca) {
    for(const [p,rgb] of [[a,ca],[c,cc],[d,cd]]){
      b.p.push(p.x,p.y,p.z);
      b.uv.push(ox+p.x*.92+.37*p.y+.06*p.z,oz-p.z*1.01+.73*p.y+.13*p.x);
      b.c.push(rgb.r,rgb.g,rgb.b);
    }
  }
  function quad(b,a,c,d,e,ca,cc=ca,cd=ca,ce=ca){
    tri(b,a,c,d,ca,cc,cd);
    tri(b,a,d,e,ca,cd,ce);
  }
  function core(x0,x1,z0,z1,y0,y1,shade=0x4c4740) {
    const ring=y=>[V(x0,y,z1),V(x1,y,z1),V(x1,y,z0),V(x0,y,z0)];
    const bottom=ring(y0),top=ring(y1), c=C(shade);
    for(let i=0;i<4;i++) {
      const k=(i+1)%4;
      quad(pointing,bottom[i],bottom[k],top[k],top[i],c);
    }
    quad(pointing,...top,c);
    quad(pointing,...bottom.reverse(),c);
  }
  // Each stone has its own drafted corners, chipped arrises and warm rubbed lip.
  function block(x0,x1,z0,z1,y0,y1,color,bevel,kind='block',chip=0) {
    const tread=kind==='tread', cap=kind==='cap', exposed=tread||cap;
    const base=C(color);
    const h=y1-y0, w=x1-x0, depth=z1-z0;
    const b=min(bevel,h*.285,w*.142,depth*.142);
    const corners=Array.from({length:4},()=>b*(1.8+rng()*1.08));
    const bounds=[[x1,z1],[x1,z0],[x0,z0],[x0,z1]];
    const contour=[];
    const chipAt=.21+.56*rng(),chipW=min(.19,.062/w);
    function add(x,z,nx,nz,dent=0) {
      contour.push({x,z,nx,nz,dent,wear:rng(),chip:rng()});
    }
    const frontMin=x0+corners[3], frontMax=x1-corners[0];
    const samples=[.09,.46,.82];
    if(chip){
      for(const t of [chipAt-chipW,chipAt-.34*chipW,chipAt+chipW*.23,chipAt+chipW]) samples.push(t);
    }
    for(const t of samples.sort((a,d)=>a-d)) {
      const dent=chip?max(0,1-Math.abs((t-chipAt)/chipW))*chip:0;
      add(mix(frontMin,frontMax,t),z1,0,1,dent);
    }
    for(let i=0;i<4;i++) {
      const [x,z]=bounds[i], r=corners[i];
      const sx=(i<2?1:-1),sz=(i===0||i===3?1:-1);
      const cx=x-sx*r,cz=z-sz*r;
      for(const f of [0,.22,.57,.84,1]){
        const a=(i+f)*PI/2, nx=sin(a), nz=cos(a);
        add(cx+nx*r,cz+nz*r,nx,nz);
      }
      if(i===0||i===2){
        for(const t of [.24,.72]){
          const zPos=i===0?mix(z1-corners[0],z0+corners[1],t):mix(z0+corners[2],z1-corners[3],t);
          add(x,zPos,sx,0);
        }
      } else if(i===1) add((x0+x1)*.5,z,0,-1);
    }
    const rows=exposed?[
      [1.1,0,.54],[.36,.32,.78],[.08,.94,.97],[0,h/b-1.27,1.01],
      [.27,h/b-.53,1.18],[.77,h/b-.13,1.24],[1.3,h/b,1.08]
    ]:[
      [1.08,0,.6],[.25,.55,.8],[.04,1,.92],[.02,h/b-1.05,1],
      [.37,h/b-.42,1.1],[1.11,h/b,1.02]
    ];
    const ring=rows.map(([inset,y,luma],j)=>contour.map(p=>{
      const top=j===rows.length-1, f=y*b/h;
      const rough=.15+.2*p.wear, g=f>.55?1:0;
      const dent=g*p.dent, worn=(.035+.48*p.chip)*b;
      const k=b*inset+(top?worn:rough*b*.46)+b*dent*(.16+f*1.5);
      const dy=(j===0||top)?0:(p.wear-.5)*b*.23-b*min(dent,.83)*.78;
      const x=p.x-p.nx*k, z=p.z-p.nz*k;
      const t=V(x,y0+y*b+dy,z);
      const under=max(0,1-(t.y/.19));
      const damp=max(0,1-(1.1-Math.abs(x))/.36)*under;
      const shade=base.clone().multiplyScalar((.904+.134*p.wear+.06*p.chip)*luma);
      shade.multiplyScalar(1-.24*under-(top?.022:.25)*dent);
      if(damp>0) shade.lerp(C(0x666839),damp*.58);
      if(tread){
        const weather=max(0,Math.abs(x)-.51)/.3;
        const recess=max(0,(z0+.15-z)/.15);
        shade.lerp(C(0x707454),weather*.34);
        shade.multiplyScalar(1-weather*.06-recess*.10);
      }
      return {t,shade};
    }));
    ox=rng(); oz=rng();
    const bottom=V((x0+x1)/2,y0,(z0+z1)/2), top=V((x0+x1)/2,y1,(z0+z1)/2);
    const middle=base.clone().multiplyScalar(tread?1.13:1.025);
    const count=contour.length;
    for(let i=0;i<count;i++) {
      const k=(i+1)%count;
      for(let j=1;j<ring.length;j++){
        const a=ring[j-1][i], c=ring[j-1][k], d=ring[j][k],e=ring[j][i];
        quad(stone,a.t,c.t,d.t,e.t,a.shade,c.shade,d.shade,e.shade);
      }
      const a=ring.at(-1)[i], c=ring.at(-1)[k];
      tri(stone,a.t,c.t,top,a.shade,c.shade,middle);
      tri(stone,ring[0][k].t,ring[0][i].t,bottom,base.clone().multiplyScalar(.51));
    }
  }

  // The stepped rubble backing is set back from the tread noses and all joints.
  const cool=[0x737971,0x8a9288,0x838884,0x918c83,0x788078,0x81857f,0x8b877a];
  const buff=[0xa29782,0xb49f85,0xac9e85,0xa49a88,0xb7a789,0xa59a89];
  const gaps=.0038;
  for(let row=0;row<3;row++){
    const z=.69-.34*row;
    const y=.18*row;
    const lo=row===0?0:y-.007;
    core(-.815,.815,-.674,z-.084,lo,y+.156);
    const splits=[[-.802,-.162,.353,.802],[-.802,-.41,.18,.802],[-.802,-.19,.318,.802]][row];
    for(let i=1;i<splits.length;i++){
      block(splits[i-1]+gaps,splits[i]-gaps,z-.21,z-.057,y,y+.087,cool[(row*3+i)%7],.012);
    }
    // Solid sill stones at the door. Alternating bond at the treads.
    const joints=[[-.801,-.375,.33,.801],[-.801,.137,.801],[-.801,-.42,.432,.801]][row];
    for(let i=1;i<joints.length;i++){
      block(joints[i-1]+gaps,joints[i]-gaps,row===2?-.69:z-.452,z,y+.084,y+.18,
        buff[(i+2*row)%6],.019,'tread',row===0&&i===2?.86:row===2&&i===3?1.21:0);
    }
    if(row<2) core(-.797,.797,-.663,z-.406,y+.142,y+.174,0x595453);
    const rear=[[-.789,-.23,.31,.789],[-.789,-.448,.036,.51,.789],[-.789,-.06,.789]][row];
    for(let i=1;i<rear.length;i++) {
      block(rear[i-1]+gaps,rear[i]-gaps,-.689,-.553,y,y+(row===2?.083:.176),cool[(row+i+3)%7],.011);
    }
  }
  // Independent capped cheek stones let this sit freely against a wall or porch.
  for(const side of [-1,1]) {
    const left=side===1?.796:-1.055,right=side===1?1.055:-.796;
    const x0=left-.022, x1=right+.022;
    for(let row=0;row<3;row++){
      const z=.69-.34*row;
      const y=.18*row, lo=row===0?0:y+.031;
      core(left+.017,right-.017,-.669,z-.077,lo-.002*(row>0),y+.243);
      const divs=[[-.69,-.262,.193,.655],[-.69,-.18,.315],[-.69,-.025]][row];
      for(let i=1;i<divs.length;i++) {
        const shade=cool[(i+row*2+(side===1?3:0))%cool.length];
        block(left,right,divs[i-1]+.003,divs[i]-.003,lo,y+.211,shade,.018);
      }
      const back=row===2?-.689:z-.377;
      block(x0,x1,back,z,y+.212,y+.328,buff[row*2+(side>0?1:0)],.021,'cap',
        side<0&&row===1?.73:0);
    }
  }
  for(const b of [stone,pointing]) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({
      name:b.name,map:texture,vertexColors:true,roughness:b.roughness,metalness:0
    });
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=b.name;
    root.add(mesh);
  }
  return root;
}
