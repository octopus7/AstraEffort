import * as THREE from 'three';

// 돌길 사거리. Place at grade, with 4 m grid spacing on X and Z.
// Each approach is 3 m across. Top y = 0, sub-base y = -0.16 m.
export const view=[.47,1.44,1];

const {sin,cos,PI,abs,min,max,hypot}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tint=(c,gain=1)=>new THREE.Color(c).multiplyScalar(gain);
const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const polar=(r,a)=>[r*sin(a),r*cos(a)];
const dist=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
const turn=([x,z],d)=>[[x,z],[z,-x],[-x,-z],[-z,x]][d];
function seed(x) {
  return ()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296);
}
function mineralWash(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d'),rand=seed(311832);
  g.fillStyle='#faf6f0';g.fillRect(0,0,1024,1024);
  for(let i=0;i<2500;i++){
    const x=rand()*1024,z=rand()*1024,a=rand()*1.1-.6;
    const r=i<350?12+rand()*38:2+rand()*9;
    const f=i<350?.075:.15;
    g.save();g.translate(x,z);g.rotate(a);
    g.beginPath();
    for(let j=0;j<9;j++){
      const t=2*PI*j/9, l=r*(.47+.55*rand());
      g.lineTo(l*sin(t),l*cos(t)*.61);
    }
    g.closePath();
    g.fillStyle=rand()>.68?'#ffffff':rand()<.52?'#9a9a98':'#b8a081';
    g.globalAlpha=f;
    g.fill();
    g.restore();
  }
  for(let i=0;i<72;i++) {
    const x=rand()*1024,y=rand()*1024,r=6+32*rand();
    g.save(); g.translate(x,y);g.rotate(PI*rand());
    g.fillStyle='rgba(152,134,113,.19)';
    g.beginPath();g.moveTo(0,0);g.lineTo(r*.5,2);g.lineTo(r*.66,1);g.lineTo(r,3);g.lineTo(r*.48,.6);g.closePath();
    g.fill();g.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Natural flecks and pale quartz in the setts';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Four-way stone lane';
  const rand=seed(310),choose=a=>a[Math.floor(a.length*rand())];
  const batches=[];
  function surface(name,r,map=null) {
    const data={name,p:[],c:[],uv:[],i:[],r,map};
    batches.push(data); return data;
  }
  const paving=surface('Weathered granite and honey limestone',.82,mineralWash());
  const base=surface('Compacted sand and dark joint mortar',.95);
  const green=surface('Tiny patches of moss in sheltered joints',.93);
  const granite=['#9d9fa0','#a3a6a4','#b3b4ac','#96a0a3','#a6a8a6','#b3b0a3','#a6a7a1'];
  const sandstone=['#c3ac83','#c5b79c','#cfbd9d','#c3ad90','#d2be99'];
  const curb=['#818b8d','#8f928f','#839094','#8e9897','#7b888e'];
  function put(b,p,c) {
    const k=b.p.length/3;
    b.p.push(p.x,p.y,p.z);
    b.c.push(c.r,c.g,c.b);
    b.uv.push(.5+.25*p.x,.5-.25*p.z);
    return k;
  }
  function face(b,list,colors) {
    const k=b.p.length/3;
    for(const [j,p] of list.entries())put(b,p,colors[j]);
    b.i.push(k,k+1,k+2);
    if(list.length===4)b.i.push(k,k+2,k+3);
  }
  // In plan, wind the boundary so the upper face normal points along +Y.
  function orient(poly) {
    let area=0;
    for(let j=0;j<poly.length;j++){
      const [x,z]=poly[j], [xx,zz]=poly[(j+1)%poly.length];
      area+=x*zz-z*xx;
    }
    return area<0?poly:poly.reverse();
  }
  function apron(points) {
    const outline=orient(points);
    const n=outline.length;
    const a=tint('#5e584c'),d=tint('#554f48',.79);
    for(let j=0;j<n;j++){
      const [x,z]=outline[j],[s,t]=outline[(j+1)%n];
      const p=V(x,-.061,z),q=V(s,-.061,t),r=V(s,-.16,t),u=V(x,-.16,z);
      face(base,[p,u,r,q],[a,d,d,a]);
      face(base,[p,q,V(0,-.061,0)],[a,a,a]);
      face(base,[u,V(0,-.16,0),r],[d,d,d]);
    }
  }
  apron([[-2,-1.5],[-1.5,-1.5],[-1.5,-2],[1.5,-2],[1.5,-1.5],[2,-1.5],[2,1.5],[1.5,1.5],[1.5,2],[-1.5,2],[-1.5,1.5],[-2,1.5]]);
  // Offset each edge separately to preserve the joint width around radial blocks.
  function inset(poly,offset) {
    const n=poly.length;
    return poly.map(([x,z],j)=>{
      const [a,b]=poly[(j+n-1)%n],[c,d]=poly[(j+1)%n];
      const u=hypot(x-a,z-b),v=hypot(c-x,d-z);
      const nx=(z-b)/u+(d-z)/v,nz=(a-x)/u+(x-c)/v;
      const scale=offset*2/max(.78,nx*nx+nz*nz);
      return [x+nx*scale,z+nz*scale];
    });
  }
  function cutCorners(poly,approach=false) {
    const n=poly.length,result=[];
    for(let j=0;j<n;j++){
      const a=poly[(j+n-1)%n],b=poly[j],d=poly[(j+1)%n];
      const l=dist(a,b),r=dist(b,d);
      const bend=((a[0]-b[0])*(d[0]-b[0])+(a[1]-b[1])*(d[1]-b[1]))/(l*r);
      if(bend<-.91) {result.push(b);continue;}
      const wear=approach?.032:.027+.023*rand();
      result.push(blend(b,a,min(.23,wear/l)),blend(b,d,min(.23,wear*(approach?1:.78+.39*rand())/r)));
    }
    return result;
  }
  function sett(outline,clr,flag=0){
    const rough=orient(outline);
    const sides=cutCorners(inset(rough,flag?.0058:.0047+.0022*rand()),flag);
    const n=sides.length,top=flag?0:-.007*rand(), strength=.754+.213*rand();
    const center=sides.reduce(([a,b],[c,d])=>[a+c/n,b+d/n],[0,0]);
    const crown=V(center[0],flag?0:top,center[1]);
    const tilt=2*PI*rand();
    const shade=sides.map((q,j)=>.926+.092*rand()+.045*sin(tilt+2*PI*j/n));
    const wear=sides.map(([x,z])=>max(abs(x),abs(z))>1.9?0:rand()>.9?.007+.006*rand():.0015*rand());
    const levels=[
      [.002,-.086,.46],
      [0,-.034,.735],
      [.006,-.019,.99],
      [.019,-.0038,1.086]
    ];
    let old,oldColors;
    for(let j=0;j<levels.length;j++){
      const [off,y,l]=levels[j];
      const loop=inset(sides,off);
      const ring=loop.map(([x,z],k)=>V(x,top+y-(j?wear[k]:0),z));
      const colors=shade.map(x=>tint(clr,x*strength*l));
      if(old){
        for(let k=0;k<n;k++) {
          const next=(k+1)%n;
          face(paving,[ring[k],old[k],old[next],ring[next]],[colors[k],oldColors[k],oldColors[next],colors[next]]);
        }
      }else {
        const mid=V(crown.x,-.086+top,crown.z);
        for(let k=0;k<n;k++){
          const next=(k+1)%n;
          face(paving,[ring[k],mid,ring[next]],[colors[k],colors[k],colors[next]]);
        }
      }
      old=ring; oldColors=colors;
    }
    const c=put(paving,crown,tint(clr,.989*strength));
    for(let j=0;j<n;j++)put(paving,old[j],tint(clr,shade[j]*strength));
    for(let j=0;j<n;j++)paving.i.push(c,c+1+j,c+1+(j+1)%n);
  }
  // The centre rosette uses short, staggered voussoirs around a single flag.
  const tau=PI*2;
  sett(Array.from({length:24},(_,j)=>polar(.254,tau*j/24)),'#c7b48f',1);
  for(const [inner,outer,count,phase,palette] of [
    [.254,.531,8,0,granite],[.531,.772,12,PI/12,granite],
    [.772,1.053,16,0,granite],[1.053,1.225,20,PI/20,sandstone]
  ]){
    const offset=(k)=>phase+tau*(k+.055*cos(k*tau*3/count+outer*10))/count;
    for(let j=0;j<count;j++) {
      const a=offset(j),b=offset(j+1);
      const n=inner<.3?4:3;
      const path=[];
      for(let i=0;i<=n;i++)path.push(polar(outer,a+(b-a)*i/n));
      for(let i=n;i>=0;i--)path.push(polar(inner,a+(b-a)*i/n));
      sett(path,choose(palette));
    }
  }
  // Fan out into the four matching approaches. Edge courses always end
  // on the same six half-metre intervals, whichever way the tile turns.
  for(let d=0;d<4;d++){
    const stone=(poly,choice,align=false)=>sett(poly.map(q=>turn(q,d)),choice,align);
    const toSquare=(t,v)=>blend(polar(1.225,-PI*.25+t*PI*.5),[-1.5+3*t,1.5],v);
    for(let k=0;k<6;k++){
      const a=k/6,b=(k+1)/6,arc=[toSquare(b,0),toSquare((a+2*b)/3,0),toSquare((2*a+b)/3,0),toSquare(a,0)];
      if(k===0||k===5) {
        stone([toSquare(a,.48),toSquare(b,.48),...arc],choose(granite));
        stone([toSquare(a,1),toSquare(b,1),toSquare(b,.48),toSquare(a,.48)],choose(curb));
      }else stone([toSquare(a,1),toSquare(b,1),...arc],choose(granite));
    }
    const spans=[-1.5,-1.238,-.75,-.279,.265,.748,1.228,1.5];
    for(let j=0;j<7;j++){
      const a=spans[j],b=spans[j+1];
      stone([[a,1.5],[b,1.5],[b,1.75],[a,1.75]],choose(j===0||j===6?curb:granite));
    }
    for(let j=0;j<6;j++){
      const a=-1.5+.5*j,b=a+.5;
      stone([[a,1.75],[b,1.75],[b,2],[a,2]],choose(granite),true);
    }
  }

  // Dark low cushions settle into a few shaded joints, below walking grade.
  function moss(x,z,rx,rz,angle) {
    const c=cos(angle),s=sin(angle);
    const at=(u,v,y)=>V(x+u*c-v*s,y,z+u*s+v*c);
    const gain=.72+.35*rand();
    const crown=at(0,0,-.003-rand()*.007);
    const mid=tint('#83954d',gain);
    const sprig=tint('#687942',gain);
    const edge=tint('#505633',.82);
    for(let i=0;i<8;i++) {
      const a=tau*i/8,b=tau*(i+1)/8;
      const point=(t,f,y)=>at(rx*cos(t)*f,rz*sin(t)*f,y);
      const l=point(a,.69,-.014),r=point(b,.69,-.014);
      face(green,[crown,r,l],[mid,sprig,sprig]);
      face(green,[l,r,point(b,1,-.042),point(a,1,-.042)],[sprig,sprig,edge,edge]);
    }
  }
  for(let d=0;d<4;d++){
    for(const [pp,q] of [[1.234,1.75],[-1.248,1.75],[-.5,1.50],[-1.489,1.478]]){
      if(rand()>.84)continue;
      for(let j=0;j<3;j++){
        const [x,z]=turn([pp+(.032*j-.06),q],d);
        moss(x,z,.032+.027*rand(),.013+.01*rand(),PI*.5*d);
      }
    }
    for(const r of [.53,1.052,1.228]) {
      const phase=rand()*1.54+d*PI/2;
      if(rand()>.73)continue;
      for(let j=0;j<4;j++){
        const a=phase+j*.035/r,[x,z]=polar(r,a);
        moss(x,z,.034+.015*rand(),.012+.012*rand(),-a);
      }
    }
  }

  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    g.setIndex(b.i);g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:b.name,roughness:b.r,vertexColors:true,map:b.map,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m);
    mesh.name=b.name;mesh.castShadow=mesh.receiveShadow=true;
    root.add(mesh);
  }
  return root;
}
