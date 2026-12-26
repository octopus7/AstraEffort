import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 창가 꽃상자. Origin at sill height under the box. The iron rests span
// 0.82 m. Set the wall at z = -0.178 m, or place on a 0.33 m deep ledge.
export const view=[.43,.44,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='창가 꽃상자';
  const {PI,sin,cos}=Math,tau=2*PI;
  const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), c=h=>new THREE.Color(h);
  const up=v(0,1),front=v(0,0,1);
  let seed=276;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const layers=[];
  function layer(name,roughness,metalness=0){
    const d={p:[],col:[],uv:[],idx:[],mat:new THREE.MeshStandardMaterial({name,roughness,metalness,side:THREE.DoubleSide,vertexColors:true})};
    layers.push(d);return d;
  }
  const cedar=layer('Oiled cedar and endgrain',.71), iron=layer('Verdigris iron and copper rivets',.46,.48);
  const soil=layer('Rich potting compost',.92), leaf=layer('Geranium leaves and trailing ivy',.61), bloom=layer('Geranium and daisy petals',.72);
  function point(d,p,color,u,w){
    d.p.push(p.x,p.y,p.z);d.uv.push(u,w);d.col.push(color.r,color.g,color.b);
  }
  function add(d,g,x,y,z,hex,light=1){
    const {position:p,uv}=g.attributes, start=d.p.length/3;
    for(let i=0;i<p.count;i++){
      const pt=v().fromBufferAttribute(p,i), factor=light*(.8+.14*sin(pt.x*7+pt.y*28+z)+.065*cos(pt.z*21-y)+Math.sign(pt.y)*.14);
      point(d,pt.add(v(x,y,z)),c(hex).multiplyScalar(factor),uv.getX(i),uv.getY(i));
    }
    for(let i=0;i<(g.index?.count??p.count);i++)d.idx.push(start+(g.index?.getX(i)??i));
  }
  function grid(d,U,W,func){
    const first=d.p.length/3;
    for(let j=0;j<=W;j++)for(let i=0;i<=U;i++){
      const u=i/U,t=j/W,[p,col]=func(u,t,i,j);
      point(d,p,col,u,t);
      if(i<U&&j<W){
        const a=first+(U+1)*j+i;
        d.idx.push(a,a+1,a+U+1,a+U+1,a+1,a+U+2);
      }
    }
  }
  function board(d,x,y,z,w,h,depth,r,hex){
    add(d,new RoundedBoxGeometry(w,h,depth,1,r),x,y,z,hex);
  }
  function button(d,p,rx,ry,rz,hex,n=8,m=5){
    add(d,new THREE.SphereGeometry(1,n,m).scale(rx,ry,rz),p.x,p.y,p.z,hex);
  }
  function frame(normal){
    const n=normal.clone().normalize(),x=(Math.abs(n.y)<.98?up:front).clone().cross(n).normalize();
    return [n,x,n.clone().cross(x)];
  }
  function stem(nodes,r=.003,base=0x34651b,tip=0x79a934,sides=4){
    const [n,x,y]=frame(nodes.at(-1).clone().sub(nodes[0]));
    grid(leaf,sides,nodes.length-1,(u,t,i,j)=>{
      const rr=r*(1-.4*t);
      return [nodes[j].clone().addScaledVector(x,rr*cos(tau*u)).addScaledVector(y,rr*sin(tau*u)),c(base).lerp(c(tip),t)];
    });
  }

  // Two courses of planks, with eased edges and tapered cathedrals in the grain.
  const darkIron=0x385054, golden=0xd78a48;
  board(cedar,0,.033,0,1.162,.038,.295,.007,0x7c3e22);
  for(const s of [-1,1]){
    const z=.132*s;
    for(const [row,y,col] of [[0,.098,0xa75129],[1,.190,0xb96432]]){
      board(cedar,0,y,z,1.108,.091,.03,.006,col);
      for(let k=0;k<25;k++){
        const length=.044+.227*rand(), start=rand()*(1.075-length)-.538;
        const height=-.034+.068*rand(), width=.00053+.00159*rand();
        const color=c(rand()<.45?0xd87c39:0x7b3c23).lerp(c(col),.27);
        const bend=rand()*.005,phase=tau*rand();
        grid(cedar,6,1,(u,t)=>{
          const y0=y+height+bend*sin(phase+5*u);
          return [v(start+u*length,y0+width*(2*t-1)*sin(PI*u),s*.14715),color];
        });
      }
      const x0=row?.192:-.27;
      grid(cedar,14,1,(u,t)=>{
        const a=tau*u,r=1+t*.44;
        return [v(x0+.026*cos(a)*r,y+.014+.006*sin(a)*r+.002*sin(2*a),.14734*s),c(0x763719)];
      });
      button(cedar,v(x0,y+.014,.14727*s),.014,.004,.0011,0x874124,7,3);
    }
    board(cedar,0,.253,.136*s,1.204,.041,.055,.008,0xcd7841);
    board(cedar,.563*s,.142,0,.031,.193,.295,.006,0x95552d);
    board(cedar,.573*s,.253,0,.058,.041,.219,.007,0xbc6837);
    const x=.41*s;
    board(iron,x,.008,0,.062,.016,.329,.004,darkIron);
    for(const f of [-1,1]){
      const h=f>0?.221:.328;
      board(iron,x,h/2+.008,.156*f,.062,h,.019,.006,darkIron);
      for(const y of [.083,.184,...(f<0?[.302]:[])]){
        button(iron,v(x,y,.166*f),.014,.014,.006,0x243539);
        button(iron,v(x,y,.171*f),.0096,.0096,.0065,golden);
      }
      for(const off of [-1,1]){
        add(iron,new THREE.BoxGeometry(.0026,.179,.0015),x+off*.023,.123,.1657*f,0x708780);
      }
    }
    for(const y of [.086,.182])for(const z of [-.103,.103]){
      button(iron,v(s*.578,y,z),.004,.008,.008,0x503d2e,7,4);
    }
  }
  board(soil,0,.225,0,1.091,.045,.229,.008,0x3d2117);
  for(let i=0;i<44;i++){
    const x=rand()*1.076-.538,z=rand()*.201-.1;
    add(soil,new THREE.IcosahedronGeometry(.008+rand()*.013).scale(1,.57,.82),x,.246,z,i%2?0x6c4225:0x492c20);
  }
  // Palmate leaves with a darker annular mark and scalloped margins.
  function leafDisk(p,normal,r,ivy=false){
    const [n,x,y]=frame(normal),shade=.71+rand()*.32;
    const sides=ivy?10:16;
    const outline=[1.19,.68,.96,.71,.64,.31,.64,.71,.96,.68,1.19];
    const base=ivy?0x1b6238:0x0d392a,edge=ivy?0xa6c93f:0x6aa52a;
    const twist=ivy?.43*sin(p.x*124):0;
    grid(leaf,sides,4,(u,t,i,j)=>{
      const a=tau*u;
      const rad=(ivy?outline[i]:.84+.08*cos(8*a)+.05*cos(3*a)+.06*cos(a))*(.01+.99*t);
      const w=ivy?-1:1;
      const pos=p.clone().addScaledVector(x,r*rad*sin(a+twist)).addScaledVector(y,w*r*(rad*cos(a+twist)+.2*t))
        .addScaledVector(n,r*(.15*sin(t*PI)+.06*t*cos(7*a)-.11*rad*rad));
      if(pos.z<-.168) pos.z=-.168+(pos.z+.168)*.19;
      const value=ivy?[.07,.24,.28,.48,.8][j]:[.18,.3,.56,.17,.69][j];
      const col=c(base).lerp(c(edge),value).multiplyScalar(shade*(i%2===0?1.04:.75));
      return [pos,col];
    });
  }
  for(let i=0;i<68;i++){
    const x=((i%17)/16-.5)*1.081+.052*(rand()-.5),line=Math.floor(i/17);
    const z= [-.096,.0,.077,.146][line]+.044*(rand()-.5);
    const p=v(x,.325+.076*rand()-.061*(line===3),z);
    const n=v((rand()-.5)*1.29,.18+rand()*.68,line===3?.99:line===0?-.66:.46);
    const root=v(x*.95,.235,z*.42);
    stem([root,p],.0037);
    leafDisk(p,n,.045+.045*rand());
  }
  // Vines spill across the front in three short, uneven clusters.
  for(const [origin,dx,drop,num] of [[-.512,-.063,.152,6],[-.153,.082,.263,9],[-.07,.097,.182,6],[.321,-.063,.129,5],[.505,.069,.19,7]]){
    const path=[v(origin,.238,.048),v(origin,.314,.107)];
    for(let j=0;j<=num;j++){
      const t=j/num;
      const p=v(origin+dx*t+.013*sin(7*t),.321-t*drop,.188+.014*sin(t*5));
      const dir=j%2===0?1:-1,r=.046-.017*t;
      const q=p.clone().add(v(dir*r*.76,-.006,.015+.015*rand()));
      stem([p,q],.0026);
      leafDisk(q,v(dir*.57,.28-.35*t,1),r,true);
      path.push(p);
    }
    for(let i=1;i<path.length;i++)stem([path[i-1],path[i]],.0031);
  }
  function flower(p,normal,r,style){
    const daisy=style<0,count=daisy?10:5;
    const [n,x,y]=frame(normal), turn=rand()*tau;
    const low=daisy?0xf6af39:style?0xa51b39:0x941322;
    const high=daisy?0xfff9df:style?0xff8f9c:0xff4839;
    for(let k=0;k<count;k++){
      const a=turn+tau*k/count;
      const axis=x.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a));
      const across=n.clone().cross(axis);
      const tilt=.09*rand(),length=.91+.17*rand();
      grid(bloom,daisy?2:3,4,(u,t)=>{
        const s=u*2-1;
        const rad=(.079+.88*t+.07*sin(t*PI)-.15*t**4*s*s)*r*length;
        const w=(daisy?.22:.51)*r*(.095+Math.pow(sin(t*2.61),.76));
        const pos=p.clone().addScaledVector(axis,rad).addScaledVector(across,s*w)
          .addScaledVector(n,r*(.228*sin(2.78*t)+t*(tilt+.064*s)+.077*s*s));
        const color=c(low).lerp(c(high),Math.min(1,.06+t*1.18)).multiplyScalar(.97-.09*s*s+.12*cos(a));
        return [pos,color];
      });
    }
    const z=daisy?.22:.126;
    const q=p.clone().addScaledVector(n,r*.18);
    if(daisy)button(bloom,q,r*z,r*z,r*z,0xffad18,8,4);
    else add(bloom,new THREE.IcosahedronGeometry(r*z),q.x,q.y,q.z,0xffbe5a);
  }
  const heads=[
    [-.49,.466,.047,.085,0],[-.352,.519,-.028,.088,1],[-.226,.448,.11,.078,0],
    [-.067,.513,-.01,.099,0],[.081,.451,.094,.079,1],[.23,.545,-.045,.096,1],
    [.354,.471,.074,.094,0],[.493,.438,.073,.082,0]
  ];
  for(const [x,h,z,r,tint] of heads){
    const p=v(x,h,z),base=v(x*.9,.243,z*.59);
    const n=v(x*.85,.85+rand()*.42,.5+rand()*.55).normalize(),[,u,w]=frame(n);
    const fork=p.clone().addScaledVector(n,-r*.55);
    stem([base,v(x+.024,.332,z*.62),fork],.0052,0x35632d,0x83b539,5);
    const turn=rand()*tau;
    for(let j=0;j<7;j++){
      const a=j*tau/6+turn,side=u.clone().multiplyScalar(cos(a)).addScaledVector(w,sin(a));
      const center=p.clone().addScaledVector(side,j===6?0:r*.581).addScaledVector(n,j===6?r*.31:0);
      stem([fork,center],.0023);
      const normal=n.clone().addScaledVector(side,j===6?0:1.124).normalize();
      flower(center,normal,r*(.426+.113*rand()),tint);
    }
  }
  for(const [x,y,z] of [[-.529,.383,.168],[-.409,.412,.17],[-.306,.38,.183],[-.179,.535,-.052],[-.06,.411,.182],[.005,.397,.191],[.126,.524,-.018],[.21,.42,.18],[.261,.372,.191],[.45,.381,.178],[.544,.498,-.004]]){
    const p=v(x,y,z);
    stem([v(x*.95,.24,.03),p],.0029);
    flower(p,v(x*.63,.34+rand()*.61,1),.033+.011*rand(),-1);
  }
  for(const d of layers){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(d.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(d.col,3));
    g.setIndex(d.idx);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,d.mat);mesh.name=d.mat.name;group.add(mesh);
  }
  return group;
}
