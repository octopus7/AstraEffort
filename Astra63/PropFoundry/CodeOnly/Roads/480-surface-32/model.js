import * as THREE from 'three';

export const view=[.39,.48,1];

// A cart tip of hand-broken road metal. The larger, reusable granite setts
// are picked out into a short, loose stack at the edge of the heap.
export function createProp(){
  const root=new THREE.Group();
  root.name='Road repair stone heap';
  let seed=86711;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(lo,hi)=>lo+(hi-lo)*rng(), pick=a=>a[Math.floor(rng()*a.length)];
  const V=(...v)=>new THREE.Vector3(...v), TAU=Math.PI*2;
  // Sparse quartz grains and darker inclusions in the aggregate.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#eeeae4';ctx.fillRect(0,0,512,512);
  for(let i=0;i<750;i++){
    const x=512*rng(),y=512*rng(),r=range(2,30);
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,rng()<.5?'rgba(82,61,45,.11)':'rgba(255,255,255,.7)');
    grad.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<6600;i++){
    const x=512*rng(),y=512*rng(),r=.48+rng()**4*2.5;
    ctx.fillStyle=rng()<.57?'rgba(62,55,47,.36)':'rgba(255,255,255,.86)';
    ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x,y-r*.75);ctx.lineTo(x+r,y+r*.38);
    ctx.lineTo(x-r*.35,y+r*.6);ctx.closePath();ctx.fill();
  }
  const crystals=new THREE.CanvasTexture(canvas);
  crystals.colorSpace=THREE.SRGBColorSpace;crystals.wrapS=crystals.wrapT=THREE.RepeatWrapping;
  crystals.anisotropy=4;
  const batches=[
    {name:'Compacted granite screenings',p:[],uv:[],c:[]},
    {name:'Broken trap rock and granite',p:[],uv:[],c:[]},
    {name:'Reclaimed dressed granite setts',p:[],uv:[],c:[]},
    {name:'Limestone and flint spalls',p:[],uv:[],c:[]}
  ];
  const greys=[0x849196,0x64777e,0xa1a5a0,0x73878e,0x939ea1,0x65717e,0x828e94,
    0x939591,0xa59885,0x8c8481,0x596c71,0x939e9b,0xb7af98,0x848c90,0x727a89];
  const col=c=>new THREE.Color(c);
  function face(bin,a,b,c,color,k=1){
    for(const v of [a,b,c]){
      bin.p.push(v.x,v.y,v.z);
      const gain=k*(v.shade??1);
      bin.c.push(color.r*gain,color.g*gain,color.b*gain);
      bin.uv.push(v.u,v.v);
    }
  }
  function quad(bin,a,b,c,d,color,gain=1){
    face(bin,a,b,c,color,gain);face(bin,a,c,d,color,gain*.997);
  }
  // A slightly asymmetric scree slope with a much flatter runout on the right.
  function slope(x,z){
    const dx=(x+.116)/.832,dz=(z+.057)/.605;
    const angle=Math.atan2(dz,dx);
    const r=Math.hypot(dx,dz)*(1+.053*Math.sin(3*angle)+.032*Math.sin(5*angle+1));
    const wave=.018*Math.sin(x*12-2*z)+.014*Math.cos(x*6+z*18);
    return Math.max(0,(.479*(1-Math.pow(r,1.18))+wave)*(1-.21*x));
  }
  const rings=[],N=48;
  for(let j=0;j<=11;j++){
    const ring=[];
    for(let i=0;i<N;i++){
      const theta=TAU*(i+(j%2)*.49)/N, r=j===0?.023:j*.088*range(.976,1.024);
      const x=-.116+.832*r*Math.cos(theta),z=-.057+.605*r*Math.sin(theta);
      const pt=V(x,j===11?0:Math.max(.008,slope(x,z)-.034),z);
      pt.u=x*2+.67*pt.y;pt.v=z*2+pt.y;pt.shade=range(.64,1.07);
      ring.push(pt);
    }
    rings.push(ring);
  }
  const axis=V(-.116,.428,-.057);axis.u=-.2;axis.v=-.1;
  const bottom=V(-.116,0,-.057);bottom.u=-.2;bottom.v=-.1;
  for(let i=0;i<N;i++){
    const k=(i+1)%N;
    face(batches[0],axis,rings[0][k],rings[0][i],col(0x626260));
    for(let j=0;j<11;j++){
      const a=rings[j],b=rings[j+1];
      quad(batches[0],a[i],a[k],b[k],b[i],col(pick([0x707374,0x73726b,0x656d6f,0x626669])));
    }
    face(batches[0],bottom,rings[11][i],rings[11][k],col(0x574f49));
  }

  // Sample the actual triangulated tip so small chips rest on the scree.
  const baseFaces=batches[0].p;
  function tipHeight(x,z){
    let h=0;
    for(let i=0;i<baseFaces.length;i+=9){
      const x1=baseFaces[i],z1=baseFaces[i+2],u=baseFaces[i+3]-x1,v=baseFaces[i+5]-z1;
      const r=baseFaces[i+6]-x1,s=baseFaces[i+8]-z1,det=u*s-r*v;
      if(Math.abs(det)<1e-8)continue;
      const b=((x-x1)*s-(z-z1)*r)/det,c=(u*(z-z1)-v*(x-x1))/det;
      if(b>=0&&c>=0&&b+c<=1)h=Math.max(h,(1-b-c)*baseFaces[i+1]+b*baseFaces[i+4]+c*baseFaces[i+7]);
    }
    return h;
  }
  // Cut a different polygon for every stone, then take an irregular chip
  // off each corner and bevel the upper and lower arrises independently.
  function stone(x,z,width,height,depth,yaw,tint,kind=1,base=0,tip=0,bank=0){
    const sett=kind===2, flake=kind===3;
    const batch=batches[kind],color=col(tint).multiplyScalar(range(.91,1.08));
    const count=sett?4:flake?pick([3,4]):pick([4,4,4,5,5,6]);
    const outline=[];
    for(let i=0;i<count;i++){
      if(sett){
        outline.push([[1,1],[-1,1],[-1,-1],[1,-1]][i]);
      } else {
        const a=TAU*(i+.5+range(-.16,.16))/count;
        const radius=range(.92,1.28);
        outline.push([Math.cos(a)*radius,Math.sin(a)*radius]);
      }
    }
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(tip,yaw,bank,'ZXY'));
    const offsetU=rng(),offsetV=rng(),corners=[];
    for(let i=0;i<count;i++){
      const [u,v]=outline[i];
      const cut=sett?range(.045,.128):range(.08,.32);
      const high=sett?range(.89,1):range(.59,1);
      const low=sett?-1:range(-1,-.61);
      for(const j of (flake?[1]:[-1,1])){
        const [du,dv]=outline[(i+count+j)%count];
        const t=flake?.03:cut*range(.75,1.16);
        corners.push([u+(du-u)*t,v+(dv-v)*t,low,high]);
      }
    }
    const points=[];
    function vertex(u,y,v,occlusion){
      const p=V(u*width*.5,y*height*.5,v*depth*.5);
      p.u=offsetU+(p.x+.51*p.y)*1.98;p.v=offsetV+(p.z+.94*p.y)*1.98;
      p.applyQuaternion(q);p.shade=occlusion;
      points.push(p);return p;
    }
    const layers=[[],[],[],[]];
    const taper=sett?.025:range(-.09,.19);
    const dx=sett?0:range(-.25,.21),dz=sett?0:range(-.19,.18);
    for(const [u,v,lo,hi] of corners){
      const sx=sett?range(.92,.965):range(.57,.865),sz=sett?range(.86,.94):range(.58,.87);
      const U=u*(1-taper)+dx,W=v*(1-taper)+dz;
      layers[0].push(vertex(u*sx,lo,v*sz,.38));
      layers[1].push(vertex(u,lo+(sett?.119:.336),v,sett?.68:.54));
      layers[2].push(vertex(U,hi-(sett?range(.115,.24):range(.275,.56)),W,.97));
      layers[3].push(vertex(U*sx,hi,W*sz,range(1.01,1.114)));
    }
    const cap=vertex(dx,sett?.973:.926,dz,1.08),sole=vertex(0,-1,0,.51);
    const minY=Math.min(...points.map(p=>p.y));
    const bury=flake?.23:.25;
    const centerY=sett?base-minY:Math.max(-minY,tipHeight(x,z)+height*bury);
    for(const p of points){p.x+=x;p.y+=centerY;p.z+=z}
    for(let i=0;i<corners.length;i++){
      const k=(i+1)%corners.length;
      face(batch,cap,layers[3][k],layers[3][i],color,range(.974,1.034));
      face(batch,sole,layers[0][i],layers[0][k],color);
      for(let j=0;j<3;j++){
        const lower=layers[j],upper=layers[j+1];
        const facet=j===2?range(1.01,1.139):range(.92,1.015);
        quad(batch,lower[i],upper[i],upper[k],lower[k],color,facet);
      }
    }
  }
  const occupied=[];
  // Place larger fragments first, filling the exposed scree with smaller gravel.
  const sizes=[[.109,.159,24],[.077,.113,45],[.055,.082,62],[.036,.052,93],[.019,.033,130]];
  for(const [lo,hi,target] of sizes){
    let n=0;
    for(let attempt=0;n<target&&attempt<target*32;attempt++){
      const angle=rng()*TAU,rho=Math.sqrt(rng())*1.07;
      const x=-.119+.83*rho*Math.cos(angle),z=-.056+.617*rho*Math.sin(angle);
      if(x>.13&&z>.318&&x<.814)continue;
      const r=range(lo,hi);
      if(occupied.some(o=>Math.hypot(o.x-x,o.z-z)<(o.r+r)*.82))continue;
      occupied.push({x,z,r});n++;
      const flat=slope(x,z)<.05;
      const W=range(1.96,2.75)*r,H=range(.91,1.78)*r,D=range(1.32,2.01)*r;
      const spin=range(-Math.PI,Math.PI);
      const tip=flat?range(-.13,.13):Math.atan((slope(x,z-.04)-slope(x,z+.04))/.08)*.78+range(-.21,.21);
      const bank=flat?range(-.14,.14):Math.atan((slope(x+.04,z)-slope(x-.04,z))/.08)*.83+range(-.28,.28);
      stone(x,z,W,H,D,spin,pick(greys),r>.046?1:3,0,tip,bank);
    }
  }
  // Sorted salvage at the front and a few setts still mixed into the toe.
  stone(.318,.452,.299,.126,.156,.12,0x858d93,2);
  stone(.617,.432,.277,.131,.167,-.08,0xb6a28a,2);
  stone(.409,.285,.285,.154,.158,.065,0x707986,2);
  stone(.384,.438,.271,.135,.163,-.096,0x969f9e,2,.119,.022,-.018);
  stone(.678,.232,.273,.152,.17,-.38,0x616f79,2,0,.046,.08);
  stone(-.343,-.623,.217,.117,.15,.33,0xa49480,2,0,.051,-.12);
  stone(-.674,.352,.25,.133,.158,-.31,0x849297,2,0,.109,-.079);
  // A scattered apron of angular chips, with open gaps between the clusters.
  for(let i=0;i<96;i++){
    const a=rng()*TAU,rho=range(1.016,1.213);
    const x=-.068+.818*rho*Math.cos(a),z=-.03+.598*rho*Math.sin(a);
    const size=range(.019,.064);
    stone(x,z,size*1.29,size*range(.27,.73),size*range(.68,1.14),TAU*rng(),pick(greys),3,0,.1*rng());
  }
  // Fresh fracture flakes packed into hollows between the larger stones.
  for(let i=0;i<580;i++){
    const x=range(-.873,.624),z=range(-.638,.486);
    if(tipHeight(x,z)<.016||occupied.some(o=>Math.hypot(o.x-x,o.z-z)<o.r*.72))continue;
    const a=range(.027,.06),h=range(.019,.038);
    const rx=Math.atan((slope(x,z-.025)-slope(x,z+.025))/.05);
    const rz=Math.atan((slope(x+.025,z)-slope(x-.025,z))/.05);
    stone(x,z,a*1.3,h,a,rng()*TAU,pick(greys),3,0,rx,rz);
    occupied.push({x,z,r:.023});
  }
  const box=new THREE.Box3();
  for(const batch of batches){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(batch.p,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(batch.c,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();box.union(geometry.boundingBox);
    const material=new THREE.MeshStandardMaterial({
      name:batch.name,color:0xffffff,map:crystals,vertexColors:true,roughness:.92,metalness:0
    });
    const mesh=new THREE.Mesh(geometry,material);mesh.name=batch.name;root.add(mesh);
  }
  const center=box.getCenter(V());
  for(const mesh of root.children)mesh.geometry.translate(-center.x,0,-center.z);
  return root;
}
