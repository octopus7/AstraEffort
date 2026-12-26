// 잘 익은 옥수수 | one newly picked ear with folded-back husks.
// In metres, grounded on the cut stem. Local modelling dimensions below are cm.
import * as THREE from 'three';

export const view=[.23,.205,1];

export function createProp(){
  const {PI,cos,sin,pow,abs,sqrt}=Math, turn=2*PI;
  const V=(...x)=>new THREE.Vector3(...x), C=c=>new THREE.Color(c);
  const clamp=x=>Math.max(0,Math.min(1,x));
  let seed=3377;
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const range=(a,b)=>a+(b-a)*random();
  const group=new THREE.Group();
  group.name='Sweetcorn | golden ear';
  const layers=[];
  function surface(name,roughness,both=false) {
    const layer={pos:[],color:[],uv:[],ind:[],mat:new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,side:both?THREE.DoubleSide:THREE.FrontSide
    })};
    layers.push(layer);return layer;
  }
  const corn=surface('Golden maize | translucent butter and honey hues',.42);
  const leaf=surface('Husk | folded grass green fibres with straw tips',.72,true);
  const straw=surface('Ripe silk | curled amber and copper filaments',.63);
  function vert(layer,pos,c,u,v){
    const i=layer.pos.length/3;
    layer.pos.push(pos.x*.01,pos.y*.01,pos.z*.01);
    layer.color.push(c.r,c.g,c.b);layer.uv.push(u,v);return i;
  }
  function stitch(layer,prev,next){
    for(let j=0;j<prev.length;j++){
      const k=(j+1)%prev.length;
      layer.ind.push(prev[j],prev[k],next[k],prev[j],next[k],next[j]);
    }
  }
  const base=3.2, length=21.55, rows=28, cols=14, dy=length/rows, da=turn/cols;
  const center=y=>V(-.83*pow(y/25,2)+.085*sin(y*.235),y,.137*sin(y*.19));
  const point=(y,r,a)=>center(y).add(V(r*sin(a),0,r*cos(a)));
  function radius(t){
    const head=clamp((t-.839)/.167);
    return (3.085-.174*t-.393*t**3-.48*(1-t)**9)*sqrt(1-.976*head*head);
  }
  // Pith, cut stalk and small stepped scars from where the leaves once grew.
  function vessel(profile,n){
    let prev;
    const end=(row,y,c,flip)=>{
      const k=vert(corn,center(y),C(c),.5,.5);
      for(let j=0;j<n;j++){
        const i=row[j],h=row[(j+1)%n];
        corn.ind.push(k,flip?h:i,flip?i:h);
      }
    };
    for(const [y,r,col] of profile){
      const ring=[];
      for(let j=0;j<n;j++){
        const a=j*turn/n;
        const c=C(col).multiplyScalar(.91+.07*cos(a*3)+.08*cos(a*5));
        ring.push(vert(corn,point(y,r*(1+.017*cos(5*a)),a),c,j/n,y/26));
      }
      if(prev)stitch(corn,prev,ring);
      else end(ring,y,'#d1af57',true);
      prev=ring;
    }
    end(prev,profile.at(-1)[0],profile.at(-1)[2],false);
  }
  const core=[[0,.78,'#a78c44'],[.09,.89,'#ddb960'],[.85,.94,'#a8a347'],[1,.984,'#98a83e'],
    [1.19,.97,'#797f24'],[1.23,1.078,'#bbb852'],[1.5,1.11,'#969536'],[2.1,1.41,'#81912e'],[2.83,1.91,'#b98b27']];
  for(let j=0;j<=rows;j++){
    const t=j/rows;
    core.push([base+length*t,radius(t)*.855,t>.958?'#c7903d':'#8f4005']);
  }
  core.push([24.79,.21,'#dfb25d']);
  vessel(core,24);

  // Gently squared kernels with an inset crown and plumper sunlit shoulders.
  const rim=[[1,.51],[.902,.868],[.536,1],[-.48,1],[-.853,.914],[-1,.565],
             [-1,-.48],[-.865,-.86],[-.465,-1],[.56,-1],[.876,-.87],[1,-.53]];
  // The first two ranks, concealed below the husk collar, share its core.
  for(let j=2;j<rows;j++)for(let i=0;i<cols;i++){
    const t=(j+.5)/rows;
    const y=base+length*t+dy*(.066*sin(i*da*2+.48*j)+range(-.038,.038));
    const a=da*(i+range(-.018,.018))+.074*sin(t*3.9)+t*.159;
    const wax=range(.856,1.018), width=range(.976,1.015), height=range(.969,1.027);
    const kernel=C('#ee9609').lerp(C('#f6bf2b'),clamp(.19+.55*t+range(-.33,.27)));
    const edge=kernel.clone().lerp(C('#ffda65'),range(.067,.33)).multiplyScalar(wax);
    const centre=kernel.clone().lerp(C('#ffcc3d'),.09).multiplyScalar(wax);
    const r=radius(t),zJitter=range(-.031,.031);
    const slope=range(-.054,.054);
    let last;
    for(const [spread,inset,col] of [[.899,.506,C('#ae4b03')],[1,.147,kernel],[.775,.036,edge]]){
      const ring=[];
      for(const [x,h] of rim){
        const u=x*spread,v=(h+.044*x)*spread;
        const yy=y+v*height*.506*dy;
        const rr=radius(clamp((yy-base)/length));
        const z=rr*(1-inset/3)+zJitter+slope*u-.017*(x*x+h*h-1);
        const c=col.clone().multiplyScalar(1+.115*v+.045*x);
        ring.push(vert(corn,point(yy,z,a+u*width*.505*da),c,u*.5+.5,v*.5+.5));
      }
      if(last)stitch(corn,last,ring);
      last=ring;
    }
    const k=vert(corn,point(y+dy*.02,r+zJitter+range(-.058,.009),a),centre,.5,.5);
    for(let q=0;q<rim.length;q++)corn.ind.push(last[q],last[(q+1)%rim.length],k);
  }

  // Cupped leaves sweep through hand-set sections (height, radius, angle,
  // angular half-width). Twist increases as the rib peels away from the cob.
  function husk(profile,colors,twist,fold,seed){
    const [root,body,tip]=colors.map(C);
    const spine=new THREE.CatmullRomCurve3(profile.map(([y,r,a])=>V(y,r,a)),false,'catmullrom',.46);
    const width=new THREE.CatmullRomCurve3(profile.map((p,i)=>V(p[3],i,0)),false,'catmullrom',.43);
    const ribs=[-1,-.965,-.81,-.666,-.56,-.4,-.25,-.112,-.052,0,.052,.112,.25,.4,.56,.666,.81,.965,1];
    let prev;
    for(let j=0;j<=18;j++){
      const u=j/18, p=spine.getPoint(u), w=width.getPoint(u).x;
      const [y,r,a]=p, fair=pow(sin(PI*u),.67);
      const row=[];
      for(let k=0;k<ribs.length;k++){
        const v=ribs[k], e=abs(v);
        const micro=.034*sin(v*23+u*2+seed)+.031*cos(v*15+seed);
        const ridge=.121*Math.exp(-v*v*290);
        const loose=fold*(.62*v*v+.24*sin(v*5.5+u*4+seed))*u;
        const rr=r+fair*(ridge+micro+loose+.12*v*sin(u*5+seed));
        const theta=a+w*(v+.012*u*sin(u*20+v*7+seed));
        const yy=y+w*r*(v*twist+.072*sin(u*12+seed)*v*v)*u;
        const color=root.clone().lerp(body,clamp(u*1.85)).lerp(tip,clamp((u-.46)*1.86));
        const highlight=(k===0||k===18)?.63:k===9?.45:(k===8||k===10)?.114:.003;
        color.lerp(C('#e6da7a'),highlight*(.49+.5*u));
        color.multiplyScalar((.834+.114*sin(v*27+seed)+.067*cos(v*13+u*4+seed))*(1-.12*v));
        row.push(vert(leaf,point(yy,rr,theta),color,v*.5+.5,u));
      }
      if(prev)for(let i=0;i<row.length-1;i++)
        leaf.ind.push(prev[i],prev[i+1],row[i+1],prev[i],row[i+1],row[i]);
      prev=row;
    }
  }
  husk([[1.85,1.21,2.78,.82],[4.66,3.06,3,1.38],[10.5,3.21,3.21,1.19],
    [16.94,3,3.46,.75],[20.8,3.18,3.79,.49],[22.1,4.18,3.84,.016]],['#335823','#92aa35','#dcca5e'],-.35,-.26,1);
  husk([[1.92,1.26,1.54,.74],[4.3,3.12,1.63,.98],[8.7,3.26,1.52,1.03],
    [13.51,3.237,1.35,.694],[16.56,4.13,1.24,.425],[18.41,6.04,1.21,.013]],
    ['#7d8826','#bbbf43','#ead76d'],.5,-.41,2);
  husk([[1.81,1.22,-1.62,.84],[4,3.13,-1.48,1.22],[8.27,3.4,-1.38,1.18],
    [11.9,3.69,-1.36,.72],[14.96,5.17,-1.28,.35],[16.43,7.37,-1.53,.013]],
    ['#506f23','#8cb337','#d8c95b'],-.46,-.66,3);
  husk([[1.53,1.17,-2.95,.67],[4.35,3.29,-3.18,1.2],[8.04,3.58,-3.38,1.18],
    [12.34,3.73,-3.62,.89],[17.84,4.67,-3.88,.48],[20.43,5.8,-3.98,.01]],
    ['#2f6124','#4c8629','#a19e37'],-.33,.59,4);
  husk([[1.52,1.17,-.99,1],[4.08,3.29,-1.23,1.26],[8.17,3.68,-1.68,.84],
    [10.32,5.36,-1.64,.46],[9.87,7.05,-1.56,.23],[7.36,8.53,-1.27,.014]],
    ['#254e1e','#579824','#969d35'],-.685,.69,5);
  husk([[1.39,1.16,-.03,.98],[3.98,3.5,.584,1.25],[7.42,3.682,.994,.973],
    [11.6,4.1,1.219,.644],[13.4,5.04,1.181,.385],[13.83,6.69,1.33,.171],[12.99,8.02,1.2,.009]],
    ['#2c571e','#6ca527','#bbbc48'],.695,-.69,6);
  husk([[1.23,1.081,.29,.81],[3.45,3.61,-.28,1.36],[5.39,4.084,-.61,1.01],
    [7.06,4.4,-.784,.68],[7.9,5.06,-.68,.295],[7.52,6.97,-.76,.012]],
    ['#254a22','#578b21','#a5ae3b'],-.38,-.46,7);

  // Fine aged silks bend and taper independently from the cap.
  function fibre(points,r,color,steps){
    const curve=new THREE.CatmullRomCurve3(points);
    const frame=curve.computeFrenetFrames(steps,false);
    let prev;
    for(let i=0;i<=steps;i++){
      const u=i/steps,center=curve.getPointAt(u),row=[];
      const c=C(color).lerp(C('#733620'),u*.59);
      for(let j=0;j<5;j++){
        const a=turn*j/5, width=r*(1-.972*u**1.4);
        const p=center.clone().addScaledVector(frame.normals[i],width*cos(a)).addScaledVector(frame.binormals[i],width*sin(a));
        row.push(vert(straw,p,c,j/5,u));
      }
      if(prev)stitch(straw,prev,row);
      prev=row;
    }
  }
  for(let k=0;k<8;k++){
    const a=k*2.3999,rad=range(.28,.84),h=range(.1,.83);
    const x=range(.525,1.82),z=range(-.71,1.18);
    const tip=center(24.69);
    fibre([point(24.33,.48*rad,a),point(24.93,.74*rad,a),
      tip.clone().add(V(.43+cos(a)*rad,.57+h,z*.64)),
      tip.clone().add(V(.91+x*.55,1.26+h,z)),
      tip.clone().add(V(x+.63,range(.82,1.91),z+.38*sin(a))),
      tip.clone().add(V(x+1.19,range(-.75,1.32),z+.62*sin(a)))],
      range(.062,.108),k%2?'#c57a29':'#ab5420',17);
  }
  for(const s of layers){
    const geo=new THREE.BufferGeometry();
    for(const [key,a,n] of [['position',s.pos,3],['color',s.color,3],['uv',s.uv,2]])geo.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
    geo.setIndex(s.ind);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,s.mat);mesh.name=s.mat.name;group.add(mesh);
  }
  return group;
}
