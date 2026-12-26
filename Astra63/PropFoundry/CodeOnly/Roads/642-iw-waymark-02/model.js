import * as THREE from 'three';

function randomStream(seed) {
  return () => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

// Periodic grain at three scales. Each planar projection covers 0.72 m.
function mineralGrain(seed) {
  if(typeof document==='undefined') return null;
  const rand=randomStream(seed);
  const size=256,canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'), data=ctx.createImageData(size,size);
  function field(n) {
    const v=Array.from({length:n*n},()=>rand()-.5);
    const sample=(x,y)=>v[(x%n)+n*(y%n)];
    return (u,v)=>{
      const x=u*n,y=v*n, a=Math.floor(x),b=Math.floor(y);
      const f=x-a,g=y-b;
      const top=sample(a,b)*(1-f)+sample(a+1,b)*f;
      const low=sample(a,b+1)*(1-f)+sample(a+1,b+1)*f;
      return top*(1-g)+low*g;
    };
  }
  const patch=field(4),vein=field(17),chip=field(67);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const u=x/size,v=y/size, i=(y*size+x)*4;
    const p=patch(u,v),q=vein(u,v),r=chip(u,v),salt=rand();
    const value=238+p*17+q*11+r*23+(rand()-.5)*14+(salt<.024?-46:salt>.934?19:0);
    data.data.set([value+p*7,value,value-p*13,255],i);
  }
  ctx.putImageData(data,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.name='Quarried stone | mineral flecks';
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}

function sculpt(name) {
  const group=new THREE.Group();
  group.name=name;
  const layers=new Map();
  function material(name,color,roughness=.86,metalness=0,map=null) {
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors:true});
    layers.set(m,{position:[],normal:[],uv:[],color:[]});
    return m;
  }
  const a=new THREE.Vector3(),b=new THREE.Vector3(),n=new THREE.Vector3();
  function triangle(mat,p,q,r,facing,tint=1) {
    const layer=layers.get(mat);
    a.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
    b.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);
    n.crossVectors(a,b);
    if(n.lengthSq()<1e-18) return;
    n.normalize();
    if(n.x*facing[0]+n.y*facing[1]+n.z*facing[2]<0) {
      [q,r]=[r,q];
      n.negate();
    }
    const dx=Math.abs(n.x),dy=Math.abs(n.y),dz=Math.abs(n.z);
    const onX=dx>=dy&&dx>=dz;
    const u=onX?2:0, v=!onX&&dy>=dz?2:1;
    for(const point of [p,q,r]) {
      layer.position.push(...point);
      layer.normal.push(n.x,n.y,n.z);
      layer.uv.push(point[u]/.72,point[v]/.72);
      layer.color.push(tint,tint,tint);
    }
  }
  function quad(mat,a,b,c,d,normal,tint=1) {
    triangle(mat,a,b,c,normal,tint);
    triangle(mat,a,c,d,normal,tint);
  }
  function done() {
    for(const [m,attributes] of layers) {
      if(!attributes.position.length) continue;
      const g=new THREE.BufferGeometry();
      for(const [key,values] of Object.entries(attributes))
        g.setAttribute(key,new THREE.Float32BufferAttribute(values,key==='uv'?2:3));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }
  return {material,triangle,quad,done};
}

// Municipal road marker, 1.21 m tall, ground at y = 0. Recessed lettering
// on both approaches gives distances along the road in opposite directions.
export const view=[.546,.321,1];

export function createProp() {
  const {material,triangle,quad,done}=sculpt('Harbour road kilometre stone');
  const grain=mineralGrain(18827), random=randomStream(834589);
  const granite=material('Granite shaft',0x998f80,.87,0,grain);
  const foot=material('Rain darkened granite',0x756e62,.93,0,grain);
  const lime=material('Ivory limewash',0xe2d0aa,.91,0,grain);
  const cap=material('Oxide red crown paint',0xac3326,.84,0,grain);
  const edge=material('Weathered red fillet',0x803226,.79,0,grain);
  const incise=material('Incised letter walls',0x544633,.91,0,grain);
  const ink=material('Dark green mineral paint',0x143c38,.89,0,grain);
  const oxide=material('Aged brass recesses',0x7b5025,.54,.42);
  const metal=material('Cast brass insignia',0xe0a44b,.38,.57);
  const green=material('Harbour green enamel',0x155250,.39,.18);
  const moss=material('Lichen on granite',0x77764e,.94,0,grain);

  // Eight-sided profiles run continuously round the stone. The lower courses
  // swell slightly at the foot, where this marker would be bedded beside a road.
  function profile(y,w,d,b){
    return [[-w+b,y,d],[w-b,y,d],[w,y,d-b],[w,y,-d+b],
      [w-b,y,-d],[-w+b,y,-d],[-w,y,-d+b],[-w,y,d-b]];
  }
  function section(m,p,q,tone,skipFaces=false){
    for(let i=0;i<p.length;i++) {
      if(skipFaces&&(i===0||i===4)) continue;
      const j=(i+1)%p.length;
      const v=[p[i][0]+p[j][0],0,p[i][2]+p[j][2]];
      quad(m,p[i],p[j],q[j],q[i],v,tone);
    }
  }
  const rings=[
    [0,.282,.184,.038,foot,.68],
    [.028,.29,.192,.039,foot,.76],
    [.121,.289,.19,.037,foot,.954],
    [.158,.283,.184,.036,foot,1.02],
    [.188,.254,.16,.032,granite,1.026],
    [.202,.251,.157,.031,foot,1.05],
    [.219,.251,.157,.031,granite,1.11],
    [.85,.251,.157,.031,granite,1.107],
    [.863,.256,.162,.03,granite,1.086],
    [.884,.256,.162,.03,lime,.991],
    [.901,.263,.169,.029,edge,1.01]
  ];
  let last;
  rings.forEach(([y,w,d,b,m,k],i)=>{
    const next=profile(y,w,d,b);
    if(i===0) for(let j=0;j<8;j++) triangle(m,[0,0,0],next[j],next[(j+1)%8],[0,-1,0],k);
    else section(m,last,next,k,i===7);
    last=next;
  });

  // A dressed, arched head, with a protective red mineral wash over the top.
  const arch=(r,z)=>{
    const a=[[-r,.901,z],[-r,.947,z]];
    for(let j=1;j<=32;j++) {
      const t=Math.PI*(1-j/32);
      a.push([r*Math.cos(t),.947+r*Math.sin(t),z]);
    }
    a.push([r,.901,z]);
    return a;
  };
  const linkArch=(m,a,b,f,k)=>{
    for(let i=0;i<a.length-1;i++) {
      const p=a[i], q=a[i+1];
      quad(m,p,q,b[i+1],b[i],[p[0]+q[0],Math.max(0,p[1]+q[1]-1.894),f],k);
    }
  };
  linkArch(cap,arch(.263,-.14),arch(.263,.14),0,1.025);

  // All markings below are cut into the stone face, without fonts or labels.
  function drawFace(s) {
    const normal=[0,0,s];
    const to3D=(p,z)=>[s*p[0],p[1],s*z];
    function polygon(m,contour,depth,tint=1,holes=[]) {
      const vectors=a=>a.map(p=>new THREE.Vector2(p[0],p[1]));
      const faces=THREE.ShapeUtils.triangulateShape(vectors(contour),holes.map(vectors));
      const all=[...contour,...holes.flat()];
      for(const [i,j,k] of faces)
        triangle(m,to3D(all[i],depth),to3D(all[j],depth),to3D(all[k],depth),normal,tint);
    }
    function link(m,a,z,b,w,k=1,inner=false){
      const mid=a.reduce((p,q)=>[p[0]+q[0]/a.length,p[1]+q[1]/a.length],[0,0]);
      for(let i=0;i<a.length;i++) {
        const j=(i+1)%a.length;
        const dx=a[j][0]-a[i][0],dy=a[j][1]-a[i][1];
        const outward=dy*(a[i][0]-mid[0])-(a[i][1]-mid[1])*dx>0 ? 1 : -1;
        const dir=inner?-outward:outward;
        quad(m,to3D(a[i],z),to3D(a[j],z),to3D(b[j],w),to3D(b[i],w),
          [s*dy*dir,-dx*dir,s*(.0001+Math.abs(a[i][0]-b[i][0])+Math.abs(a[i][1]-b[i][1]))],k);
      }
    }
    function relief(m,p,z,t,tone=1){
      polygon(m,p,z+t,tone);
      const area=p.reduce((v,[x,y],i)=>v+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0);
      const dir=area>0?1:-1;
      for(let i=0;i<p.length;i++) {
        const a=p[i], b=p[(i+1)%p.length];
        quad(m,to3D(a,z),to3D(b,z),to3D(b,z+t),to3D(a,z+t),
          [s*dir*(b[1]-a[1]),dir*(a[0]-b[0]),0],.84*tone);
      }
    }
    const outer=arch(.263,.14*s), inner=arch(.234,.169*s);
    linkArch(cap,outer,inner,s*.65,1.16);
    for(let j=0;j<inner.length-1;j++)
      triangle(cap,[0,.977,.169*s],inner[j],inner[j+1],normal,1.059);
    triangle(cap,[0,.977,.169*s],inner.at(-1),inner[0],normal,1.059);

    function disc(x,y,r,n=48) {
      return Array.from({length:n},(_,i)=>[x+r*Math.cos(i*Math.PI*2/n),y+r*Math.sin(i*Math.PI*2/n)]);
    }
    const round=(r)=>disc(0,1.036,r);
    relief(oxide,round(.122),.168,.013);
    link(metal,round(.122),.181,round(.116),.188);
    polygon(metal,round(.116),.188,1,[round(.102)]);
    link(oxide,round(.102),.188,round(.098),.184,1,true);
    polygon(green,round(.098),.184);
    // The small anchor is a civic foundry casting on a green enamel ground.
    const emblem=[
      [0,-.082],[-.048,-.054],[-.065,-.035],[-.079,-.038],[-.07,-.005],
      [-.041,-.023],[-.051,-.028],[-.035,-.042],[-.012,-.05],[-.01,.023],
      [-.048,.023],[-.048,.038],[-.01,.038],[-.009,.053],[.009,.053],
      [.01,.038],[.048,.038],[.048,.023],[.01,.023],[.012,-.05],
      [.035,-.042],[.051,-.028],[.041,-.023],[.07,-.005],[.079,-.038],
      [.065,-.035],[.048,-.054]
    ].map(([x,y])=>[x,y+1.036]);
    relief(metal,emblem,.183,.011,1.13);
    relief(metal,disc(0,1.095,.021,20),.184,.011,1.14);
    relief(green,disc(0,1.095,.009,16),.195,.001);
    for(const e of [-1,1]){
      relief(oxide,disc(.173*e,.982,.015,12),.169,.006);
      relief(metal,disc(.173*e,.982,.011,6),.175,.006);
    }

    const panel=(x,b,t,c)=>[[-x+c,b],[x-c,b],[x,b+c],[x,t-c],[x-c,t],[-x+c,t],[-x,t-c],[-x,b+c]];
    const frame=panel(.22,.219,.85,0).filter((v,i)=>[0,1,3,5].includes(i));
    const lip=panel(.203,.241,.828,.032), face=panel(.192,.252,.817,.027);
    polygon(granite,frame,.157,1.089,[lip]);
    link(foot,lip,.157,face,.149,1.05,true);

    const markings=[];
    function glyph(points,x,y,w,h) {
      markings.push(points.map(([a,b])=>[x+w*a/100,y+h*b/100]));
    }
    if(s>0) {
      glyph([[0,0],[0,9],[29,12],[29,76],[1,71],[1,81],[59,100],[72,100],
        [72,12],[100,9],[100,0]],-.146,.541,.109,.239);
      glyph([[0,0],[0,10],[9,19],[40,43],[55,58],[61,70],[59,81],[52,87],
        [42,89],[31,88],[23,84],[19,78],[29,74],[28,66],[21,61],[10,61],
        [3,66],[1,74],[4,83],[12,91],[24,97],[42,100],[62,100],[78,97],
        [90,92],[97,84],[99,74],[95,64],[88,57],[72,46],[45,33],[23,19],
        [78,19],[87,30],[99,30],[96,0]],-.005,.541,.153,.239);
    } else {
      glyph([[2,100],[99,100],[99,91],[81,67],[69,42],[65,0],[36,0],[39,23],
        [53,50],[79,82],[22,82],[12,67],[2,67]],-.091,.541,.181,.239);
    }
    glyph([[0,0],[0,10],[12,13],[12,87],[0,91],[0,100],[47,100],[47,91],[35,87],
      [35,56],[70,88],[60,91],[60,100],[99,100],[99,91],[89,88],[57,57],[89,12],
      [100,10],[100,0],[55,0],[55,10],[63,12],[40,45],[35,40],[35,12],[47,10],[47,0]],
      -.097,.426,.083,.082);
    glyph([[0,0],[0,10],[9,12],[9,88],[0,90],[0,100],[34,100],[51,42],[70,100],[100,100],
      [100,90],[92,88],[92,12],[100,10],[100,0],[62,0],[62,10],[70,12],[70,73],[48,0],
      [40,0],[20,73],[20,12],[29,10],[29,0]],-.001,.426,.098,.082);
    glyph([[0,19],[8,36],[70,36],[65,0],[100,50],[65,100],[70,64],[8,64],[0,81],[3,50]],
      -.14,.288,.28,.098);
    polygon(lime,face,.149,.997,markings);
    for(const p of markings) {
      const area=p.reduce((v,[x,y],i)=>v+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0);
      const dir=area>0?1:-1;
      polygon(ink,p,.144,1);
      for(let i=0;i<p.length;i++) {
        const a=p[i], b=p[(i+1)%p.length];
        quad(incise,to3D(a,.144),to3D(b,.144),to3D(b,.149),to3D(a,.149),
          [s*dir*(a[1]-b[1]),dir*(b[0]-a[0]),0]);
      }
    }
    // Wind wear along the exposed arrises of the painted crown.
    for(let i=0;i<40;i++){
      const t=(.025+random()*.949)*Math.PI, r=.227-random()*.014;
      const x=r*Math.cos(t),y=.947+r*Math.sin(t);
      const a=.001+random()*.008,b=.001+random()*.003;
      polygon(granite,[[x-a,y],[x-a*.13,y+b],[x+a,y+b*.4],[x+a*.56,y-b],[x-a*.65,y-b*.73]],.16925,.911);
    }
  }
  drawFace(1);
  drawFace(-1);

  // Small groups of lichen follow the taper of the damp lower stone.
  for(const s of [-1,1]) for(const side of [false,true]) {
    const onFoot=(u,y,k)=>{
      const t=(y-.028)/.093, relief=.000057+k*.000005;
      return side ? [s*(.29+relief-.001*t),y,u] : [u,y,s*(.192+relief-.002*t)];
    };
    const n=side ? [s,.011,0] : [0,.022,s];
    for(const [u0,y0,count] of (side ? [[.095,.059,13],[-.061,.084,7]] : [[-.19,.093,16],[-.121,.071,4],[.108,.065,8]])) {
      for(let k=0;k<count;k++) {
        const u=u0+(random()-.5)*.085, y=y0+(random()-.5)*.031;
        const tx=.003+random()*.011, ty=.002+random()*.005;
        const fleck=Array.from({length:9},(_,i)=>{
          const t=2*Math.PI*i/9,r=.56+.6*random();
          return onFoot(u+tx*Math.cos(t)*r,y+ty*Math.sin(t)*r,k);
        });
        const tone=.65+.57*random();
        for(let i=0;i<fleck.length;i++)
          triangle(moss,onFoot(u,y,k),fleck[i],fleck[(i+1)%fleck.length],n,tone);
      }
    }
  }
  return done();
}
