import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.46,.57,1];

// 4 x 4 m hip. The +Z and +X eaves are at y=0, with 30 degree roof planes.
// Centre on a 4 m bay. The -X and -Z cuts mate to straight runs.
// The high end of the hip at (-2,-2) in plan rises 4/sqrt(3) m.
export function createProp(){
  const roof=new THREE.Group();
  roof.name='Hipped pantile roof corner';
  const V=THREE.Vector3, C=THREE.Color, pi=Math.PI,tau=pi*2,k=Math.tan(pi/6);
  const batches=new Map();
  let seed=89613;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const materials=(name,color,roughness,metalness=0,params={})=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,...params});
  function grain(kind){
    const c=document.createElement('canvas');c.width=c.height=256;
    const p=c.getContext('2d');
    p.fillStyle='#f3eee7';p.fillRect(0,0,256,256);
    if(kind==='fired'){
      for(let i=0;i<480;i++){
        const x=rand()*256,y=rand()*256,r=rand()**3*25+2;
        const g=p.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,i%3?'#65371215':'#fff6c84b');g.addColorStop(1,'#5e4b3400');
        p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r);
      }
      for(let i=0;i<2400;i++){
        p.fillStyle=i%2?'#5c443026':'#fffaeb80';
        p.fillRect(rand()*256,rand()*256,.4+rand()*1.3,.5+rand()*2.7);
      }
    }else{
      for(let i=0;i<510;i++){
        const x=rand()*256-75,y=rand()*256;
        p.strokeStyle=i%4?'#6e48292a':'#ffedc45f';p.lineWidth=rand()*2+.2;
        p.beginPath();p.moveTo(x,y);
        p.bezierCurveTo(x+40,y+2,x+100,y-3,x+rand()*280,y+rand()*3);p.stroke();
      }
    }
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return tex;
  }
  const clayMap=grain('fired'),woodMap=grain('timber');
  const fired=materials('Variegated kiln fired clay',0xedede8,.78,0,{vertexColors:true,map:clayMap});
  const hipClay=materials('Hand moulded terracotta ridge',0xf3ede9,.62,0,{vertexColors:true,map:clayMap});
  const boarding=materials('Oil stained sarking boards',0xffffff,.85,0,{vertexColors:true,map:woodMap});
  const oak=materials('Hewn oak jack rafters',0xffffff,.73,0,{vertexColors:true,map:woodMap});
  const green=materials('Dark teal fascia',0xffffff,.58,.04,{vertexColors:true,map:woodMap});
  const alloy=materials('Patinated bronze fascia pins',0xbc9451,.44,.65);
  const stop=materials('Red clay hip stop',0xa7472c,.79,.02,{map:clayMap});
  const rim=materials('Pale fired rolled edge',0xde8450,.74,.02,{map:clayMap});
  function add(m,g){
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  // Gather triangle fans by finish. Each face has a physical UV projection.
  const buffers=new Map();
  function triangle(m,a,b,c,n,col,normals=null,tint=null){
    const face=b.clone().sub(a).cross(c.clone().sub(a));
    if(face.lengthSq()<1e-18)return;
    const flip=face.dot(n)<0;
    if(!buffers.has(m))buffers.set(m,{p:[],n:[],uv:[],c:[]});
    const out=buffers.get(m),points=[a,b,c];
    face.normalize();if(flip)face.negate();
    const j=Math.abs(face.x),q=Math.abs(face.y),l=Math.abs(face.z);
    for(const i of flip?[0,2,1]:[0,1,2]){
      const pt=points[i],norm=normals?normals[i]:face;
      out.p.push(pt.x,pt.y,pt.z);out.n.push(norm.x,norm.y,norm.z);
      const h=tint?tint[i]:1;
      out.c.push(col.r*h,col.g*h,col.b*h);
      if(normals)out.uv.push(pt.x*2.4,pt.z*2.4);
      else if(q>=j&&q>=l)out.uv.push(pt.x,pt.z);
      else if(l>=j)out.uv.push(pt.x,pt.y);
      else out.uv.push(pt.z,pt.y);
    }
  }
  function quad(m,a,b,c,d,n,color,nm=null,tone=null){
    triangle(m,a,b,c,n,color,nm&&[nm[0],nm[1],nm[2]],tone&&[tone[0],tone[1],tone[2]]);
    triangle(m,a,c,d,n,color,nm&&[nm[0],nm[2],nm[3]],tone&&[tone[0],tone[2],tone[3]]);
  }
  const up=new V(0,1,0),down=new V(0,-1,0);
  // Each course is laid up to the actual diagonal cut. The two halves
  // have complementary mitres even on the concealed decking and rails.
  for(const mirror of [false,true]){
    const vec=(x,y,z)=>mirror?new V(z,y,x):new V(x,y,z);
    const map=(x,v,h)=>vec(x,k*v+h,2-v);
    const front=vec(0,0,1),back=vec(0,0,-1),left=vec(-1,0,0),right=vec(1,0,0);
    const layout=(m,corners,y0,y1,shades)=>{
      const c=new C(shades),dark=c.clone().multiplyScalar(.72);
      const low=corners.map(([x,v])=>map(x,v,y0)),high=corners.map(([x,v])=>map(x,v,y1));
      for(let i=1;i<corners.length-1;i++){
        triangle(m,high[0],high[i],high[i+1],up,c);
        triangle(m,low[0],low[i],low[i+1],down,dark);
      }
      for(let i=0;i<corners.length;i++){
        const j=(i+1)%corners.length;
        const normal=vec(corners[j][1]-corners[i][1],0,corners[j][0]-corners[i][0]);
        quad(m,low[i],low[j],high[j],high[i],normal,i%2?dark:c);
      }
    };
    for(let i=0;i<16;i++){
      const v0=i/4,v1=(i+1)/4;
      layout(boarding,[[-2,v0],[2-v0,v0],[2-v1,v1],[-2,v1]],-.092,-.049,
        [0x94522d,0x915633,0x985b37,0x88502f][i%4]);
    }
    for(let i=0;i<8;i++){
      const x0=-1.847+i*.50,x1=x0+.103;
      layout(oak,[[x0,.055],[x1,.055],[x1,1.882-x1],[x0,1.882-x0]],-.251,-.089,0xb3794c);
    }
    layout(oak,[[-2,3.882],[1.808,.074],[1.926,.074],[-2,4]],-.277,-.088,0xb17b49);
    // The visible faces of the mitred ogee trim remain flush at the module ends.
    const trim=[[0,-.008,-.042,.055,0x386660],[.005,-.042,-.055,.045,0x153d40],
      [.008,-.055,-.182,.064,0x255052],[0,-.182,-.205,.071,0x40726a],
      [.009,-.205,-.224,.057,0x224345]];
    for(const [v0,y1,y0,v1,c] of trim){
      layout(green,[[-2,v0],[2-v0,v0],[2-v1,v1],[-2,v1]],y0-k*v0,y1-k*v0,c);
    }
    for(let i=0;i<8;i++){
      const g=new THREE.SphereGeometry(.0135,8,5).scale(1,1,.55);
      if(mirror)g.rotateY(pi/2);
      const p=vec(-1.796+.5*i,-.112,1.992);
      add(alloy,g.translate(p.x,p.y,p.z));
    }

    const cols=16,rows=14,w=4/cols,pitch=4/rows;
    const palette=[0xc36940,0xc4643c,0xbc603b,0xc76a43,0xb25536,0xc97043,0xb96139,0xb65432];
    for(let row=0;row<rows;row++){
      const v0=row*pitch,v1=(row+1)*pitch;
      for(let j=0;j<cols;j++){
        const start=-2+j*w,end=Math.min(start+w,2-v0);
        if(end-start<.00001)break;
        const mix=new C(palette[Math.floor(rand()*palette.length)]).multiplyScalar(.94+.13*rand());
        const shadow=mix.clone().multiplyScalar(.49),edge=mix.clone().multiplyScalar(.79);
        const xs=[start,end];
        for(let i=1;i<9;i++){
          const x=start+w*i/9;if(x<end-.00001)xs.push(x);
        }
        if(2-v1>start+.00001&&2-v1<end-.00001)xs.push(2-v1);
        xs.sort((a,b)=>a-b);
        const ribs=xs.map(x=>{
          const a=tau*((x-start)/w-.21),p=.034*(1-Math.cos(a))+.005*Math.cos(a*2);
          const dx=tau/w*(.034*Math.sin(a)-.01*Math.sin(2*a));
          const far=Math.min(v1,2-x),fraction=(far-v0)/pitch;
          const h=p+.004-.029*fraction;
          const n=vec(-dx,1,k-.1).normalize();
          return {a:map(x,v0,p-.022),b:map(x,v0,p),
            c:map(x,Math.min(v0+.009,far),p+.004),d:map(x,far,h),
            e:map(x,far,h-.022),n};
        });
        for(let i=0;i<ribs.length-1;i++){
          const r=ribs[i],s=ribs[i+1];
          quad(fired,r.a,s.a,s.b,r.b,front,edge);
          quad(fired,r.b,s.b,s.c,r.c,up,mix.clone().multiplyScalar(1.12));
          quad(fired,r.c,s.c,s.d,r.d,up,mix,[r.n,s.n,s.n,r.n],[1.07,1.07,.73,.73]);
          quad(fired,r.d,s.d,s.e,r.e,back,shadow);
          quad(fired,r.e,s.e,s.a,r.a,down,shadow);
        }
        for(const [r,n] of [[ribs[0],left],[ribs.at(-1),right]]){
          quad(fired,r.a,r.b,r.d,r.e,n,shadow);
          triangle(fired,r.b,r.c,r.d,n,edge);
        }
      }
    }
  }

  // Raised barrel caps. The lip of each covers the top of the preceding one.
  const a=1/Math.sqrt(2),axis=new V(1,0,1).normalize();
  const hip=(u,v,h)=>new V(2-v+u*a,k*v+h,2-v-u*a);
  const runs=16,step=3.72/runs;
  for(let i=0;i<runs;i++){
    const v=.14+i*step,base=new C([0xc85d36,0xce6c42,0xbf5934,0xca6338][i%4]);
    const dark=base.clone().multiplyScalar(.53),lip=base.clone().multiplyScalar(1.27);
    const section=[[v,.178,.16],[v+.011,.184,.168],[v+.026,.184,.168],
      [v+.037,.17,.154],[v+step,.158,.133]];
    function vault(t,b){
      const [s,w,h]=section[b];
      return hip(Math.cos(t)*w,s,.003+h*Math.sin(t));
    }
    for(let j=0;j<12;j++){
      const t0=pi*j/12,t1=pi*(j+1)/12;
      for(let b=0;b<section.length-1;b++){
        quad(hipClay,vault(t0,b),vault(t1,b),vault(t1,b+1),vault(t0,b+1),up,b===0?lip:b===2?dark:base);
      }
      triangle(hipClay,hip(0,v,.003),vault(t0,0),vault(t1,0),axis,dark);
      if(i===runs-1){
        triangle(hipClay,hip(0,4,.022),vault(t0,4),vault(t1,4),up,base);
      }else{
        triangle(hipClay,hip(0,v+step,.003),vault(t0,4),vault(t1,4),axis.clone().negate(),dark);
      }
    }
    quad(hipClay,vault(0,0),vault(pi,0),vault(pi,4),vault(0,4),down,dark);
  }
  // Pressed end roundel on the low hip, integral to the fired end tile.
  function nose(material,g,h,v){
    const p=hip(0,v,h);
    add(material,g.rotateY(pi/4).translate(p.x,p.y,p.z));
  }
  nose(stop,new THREE.CylinderGeometry(.069,.074,.029,28).rotateX(pi/2),.082,.133);
  nose(rim,new THREE.TorusGeometry(.059,.005,6,28),.09,.123);
  nose(stop,new THREE.SphereGeometry(.032,18,9).scale(1,1,.47),.091,.12);

  for(const [m,d] of buffers){
    const g=new THREE.BufferGeometry();
    for(const [key,array,size] of [['position',d.p,3],['normal',d.n,3],['color',d.c,3],['uv',d.uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
    add(m,g);
  }
  for(const [m,items] of batches){
    const all=items.map(g=>g.index?g.toNonIndexed():g);
    const mesh=new THREE.Mesh(mergeGeometries(all),m);mesh.name=m.name;roof.add(mesh);
  }
  return roof;
}
