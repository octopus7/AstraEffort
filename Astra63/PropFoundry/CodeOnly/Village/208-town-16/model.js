import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.48,.26,1];

export function createProp(){

  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=0,roughness=.77)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  // Keep each finish in one draw call, including small rivets and mouldings.
  const parts=new Map();
  function add(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish(){
    const group=new THREE.Group();
    for(const [m,gs] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }
  // Plane-cut arrises, including a triangular mitre at each corner.
  function hewn(w,h,d,r){
    if(!r)return new THREE.BoxGeometry(w,h,d);
    const a=[w/2,h/2,d/2],pos=[],uv=[];
    function face(...p){
      const [v,b,c]=p.map(q=>V(...q));
      if(b.sub(v).cross(c.sub(v)).dot(v)<0)p.reverse();
      for(const i of p.length===4?[0,1,2,0,2,3]:[0,1,2]){
        const [x,y,z]=p[i]; pos.push(x,y,z);
        uv.push(.5+x/w+.04*z/d,.5+y/h+.04*z/d);
      }
    }
    const pt=(i,s)=>a.map((n,k)=>(n-(i===k?0:r))*s[k]);
    const signs=[-1,1];
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      for(const t of signs){
        const s=[1,1,1]; s[i]=t;
        const ring=[];
        for(const [u,v] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
          s[j]=u;s[k]=v;ring.push(pt(i,s));
        }
        face(...ring);
        for(const u of signs){
          s[j]=u;s[k]=1; const p=pt(i,s),q=pt(j,s);
          s[k]=-1; face(p,q,pt(j,s),pt(i,s));
          if(i===0)for(const v of signs){s[k]=v;face(pt(0,s),pt(1,s),pt(2,s));}
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  function box(m,x,y,z,w,h,d,r=.004,rz=0){
    add(hewn(w,h,d,r).rotateZ(rz),m,x,y,z);
  }

  const iron=mat('Galvanized shoes and eyelets','#3e565c',.6,.51);
  const steel=mat('Zinc bolt heads','#9daca8',.67,.45);
  const tar=mat('Coal tar seal','#344244',.23,.71);
  const pine=mat('Sun-worn fir','#a5693e');
  const split=mat('Open wood fibres','#73472e');
  const twine=mat('Hemp clothes rope','#bb965e');
  const peg=mat('Unvarnished willow pins','#e9ba78');
  const pegEnd=mat('Peg shadow','#9a6033');
  const button=mat('Horn buttons','#724422',.1,.42);
  function cloth(name,col){
    const m=mat(name,col,0,.92);
    m.side=THREE.DoubleSide;
    return m;
  }
  const flax=cloth('Bleached linen shirt','#e1d6bc');
  const seam=cloth('Double linen seam','#c5ab84');
  const collar=cloth('Starched collar','#f4e6cc');
  const twill=cloth('Indigo work trousers','#34526f');
  const blue=cloth('Wear on indigo seams','#53708e');
  const navy=cloth('Doubled twill','#293d55');
  const wool=cloth('Sage wool stockings','#547975');
  const red=cloth('Turkey red towel','#b63e33');
  const yellow=cloth('Saffron tea cloth','#e6a04a');
  const cream=cloth('Unbleached damask stripes','#f3dbaf');
  const pi=Math.PI, sin=Math.sin;
  function lathe(m,x,y,z,profile,n=10){
    add(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m,x,y,z);
  }
  function cord(m,points,r,n=24){
    const c=new THREE.CatmullRomCurve3(points);
    add(new THREE.TubeGeometry(c,n,r,7),m);
  }
  function loop(m,x,y,z,r,t,sx=1,sy=1,n=16){
    add(new THREE.TorusGeometry(r,t,6,n).scale(sx,sy,1),m,x,y,z);
  }
  // Line and both eyes follow the same shallow catenary.
  const level=x=>1.674+.084*x*x;
  cord(twine,Array.from({length:25},(_,i)=>{
    const x=(i-12)*.15;
    return V(x,level(x),0);
  }),.009,48);
  for(const s of [-1,1]){
    const x=s*1.89;
    box(pine,x,1.138,0,.129,2.25,.129,.009);
    box(iron,x,.155,0,.154,.31,.154,.011);
    box(tar,x,.064,0,.165,.127,.165,.01);
    for(const y of [.305,1.94,2.183])box(iron,x,y,0,.15,.069,.15,.006);
    for(const t of [-1,1]){
      for(const y of [.197,.307,1.94,2.182])
        add(new THREE.CylinderGeometry(.014,.016,.015,6).rotateX(t*pi/2),steel,x,y,t*.077);
      for(let i=0;i<5;i++){
        const a=.45+i*.245+s*t*.12;
        const q=x+((i*3)%5-2)*.02;
        const len=.08+.132*(1+sin(i*2+s*t));
        cord(split,[V(q,a,.064*t),V(q+.003,a+len*.52,.064*t),V(q,a+len,.063*t)],.0019,4);
      }
    }
    box(tar,x,2.251,0,.157,.052,.157,.006);
    add(new THREE.CylinderGeometry(.047,.106,.067,4,1,false,pi/4),iron,x,2.307,0);
    box(steel,x,2.343,0,.069,.012,.069,.004);
    const eyex=x-s*.111;
    loop(iron,eyex,1.94,0,.046,.011);
    box(iron,x-s*.081,1.94,0,.059,.03,.035,.004);
    for(let i=0;i<3;i++)
      add(new THREE.TorusGeometry(.014,.006,6,9).rotateY(pi/2),twine,s*(1.685+i*.015),level(1.708),0);
    cord(twine,[V(s*1.70,level(1.70),.01),V(s*1.759,1.96,.017),V(s*1.826,1.942,0),V(s*1.783,1.898,-.008),
      V(s*1.74,1.916,-.007)],.008,15);
  }
  // Lash the surplus line over a short oak peg.
  box(split,1.89,1.358,.129,.044,.043,.173,.006);
  cord(twine,[V(1.77,1.92,0),V(1.81,1.851,.098),V(1.89,1.373,.119),V(1.961,1.291,.114)],.009);
  for(let i=0;i<5;i++){
    const g=new THREE.TorusGeometry(.125+i*.003,.009,6,26);
    g.scale(.72+i*.034,1.38,1).rotateZ((i-2)*.038);
    add(g,twine,1.89,1.207-i*.004,.102+i*.018);
  }
  box(split,-1.89,1.664,.104,.045,.04,.116,.006);
  cord(twine,[V(-1.786,1.916,.003),V(-1.851,1.716,.1),V(-1.918,1.669,.103),V(-1.874,1.631,.116),
    V(-1.865,1.49,.13),V(-1.88,1.43,.121)],.009,18);

  // Draw a sewn panel in material coordinates, then let all its seams
  // follow the same wind field. Variable stretch keeps pinned corners taut.
  function sheet(m,nu,nv,f){
    const pos=[],uv=[],ix=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,k=j*(nu+1)+i;
      const p=f(u,v); pos.push(p.x,p.y,p.z); uv.push(u,1-v);
      if(i<nu&&j<nv)ix.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ix);g.computeVertexNormals();add(g,m);
  }
  function folds(x,d,z,phase){
    const k=35*x+d*4+phase;
    return V(x+.098*d*d+.027*d*sin(9*x+phase),
      level(x)-d+.028*d*sin(k*.57)+.017*d*sin(27*x+phase),
      z+d*(.134+.102*sin(4.26*d+phase))+
      (.004+.043*d)*sin(k)+.021*d*sin(1.92*k-11*d)+.035*d*sin(12*x+2*d));
  }
  function pin(x){
    const y=level(x);
    const g=new THREE.LatheGeometry([[.014,-.018],[.013,.013],[.008,.026],[.016,.04],[.014,.055],[.009,.06],[0,.062]]
      .map(p=>new THREE.Vector2(...p)),8);
    add(g,peg,x,y,0);
    for(const t of [-1,1])box(peg,x,y-.031,t*.016,.021,.067,.013,.003);
    add(new THREE.CylinderGeometry(.014,.014,.007,8),pegEnd,x,y+.013,0);
  }
  function towel(x,w,l,phase,colors){
    const panel=(u,v,side=1)=>{
      const k=u-.5;
      const a=x+k*w*(1+.074*v)+sin(phase)*v*.058;
      const d=v*l+.031*(1-v)*sin(pi*u)**2+.089*v*k;
      return folds(a,d,.015*side,phase);
    };
    let from=0;
    for(const [to,c] of colors){
      sheet(c,22,Math.ceil((to-from)*18),(u,v)=>panel(u,from+(to-from)*v));
      from=to;
    }
    sheet(colors[0][1],22,4,(u,v)=>panel(u,.158*v,-1));
    sheet(cream,22,1,(u,v)=>panel(u,.158+.018*v,-1));
    sheet(colors[0][1],22,5,(u,v)=>{
      const p=panel(u,0);
      p.z+=.015*(Math.cos(pi*v)-1);p.y+=.016*sin(pi*v);
      return p;
    });
    for(const s of [-1,1])pin(x+s*(w/2-.037));
  }
  towel(-1.462,.49,.738,2.4,[[.11,yellow],[.135,red],[.17,cream],[.21,yellow],[.228,cream],[.793,yellow],
    [.82,cream],[.849,yellow],[.932,cream],[.948,red],[1,yellow]]);
  towel(1.408,.592,.985,.39,[[.127,red],[.153,cream],[.19,red],[.207,cream],[.764,red],[.785,cream],
    [.82,red],[.88,cream],[.908,red],[.93,cream],[1,red]]);
  // Button front work shirt, pegged at the shoulders.
  const cx=-.68,phase=.71;
  function front(u,v,z=.029){
    const x=(u-.5)*(.46+.083*v+.022*sin(6*v));
    const cut=.087*Math.max(0,1-(x/.108)**2);
    return folds(cx+x,.762*v+(1-v)*(cut+.01)+.027*v*sin(5*u),z,phase);
  }
  for(const s of [-1,1]){
    sheet(flax,24,19,(u,v)=>front(u,v,s*.024));
    sheet(seam,24,1,(u,v)=>front(u,.975+.025*v,s*.027));
    sheet(flax,2,17,(u,v)=>front((s+1)/2,v,(u-.5)*.048));
    sheet(collar,24,3,(u,v)=>front(u,0,.024*(2*v-1)));
    pin(cx+s*.199);
    function arm(u,v){
      const a=.186+.14*v+(.028+.064*v+.078*(1-v)*sin(pi*Math.sqrt(v)))*u;
      const d=.182+.376*v-u*(.169-.13*v);
      return folds(cx+s*a,d,.001,phase);
    }
    sheet(flax,9,14,arm);
    sheet(seam,9,2,(u,v)=>arm(u,1+.015*v));
    sheet(collar,9,3,(u,v)=>arm(u,1.015+.068*v));
    sheet(collar,6,5,(u,v)=>{
      const a=.008+.107*u+.044*v*(1-u);
      const d=.078*(1-u)+.01+.089*v*(1-.37*u);
      return folds(cx+s*a,d,.05+.019*sin(pi*v),phase);
    });
  }
  sheet(seam,3,19,(u,v)=>front(.463+.074*u,v,.034));
  for(let i=0;i<5;i++){
    const p=front(.5,.154+.172*i,.04);
    add(new THREE.CylinderGeometry(.012,.012,.009,8).rotateX(pi/2),button,p.x,p.y,p.z);
  }
  // Indigo trousers, with shaped crotch, pressed cuffs and patch pockets.
  const waist=.192;
  for(const s of [-1,1]){
    pin(waist+.209*s);
    function leg(u,v,z=.019){
      const x=waist+s*(.238*u+.094*Math.max(v-.266,0)*(1-.8*u));
      return folds(x,1.02*v+.016*(1-u)*sin(2*v)+.023*(1-v)*(1-u),z,4);
    }
    sheet(twill,12,7,(u,v)=>leg(u,.266*v));
    sheet(twill,12,14,(u,v)=>leg(u,.266+.675*v));
    sheet(blue,12,2,(u,v)=>leg(u,.941+.059*v));
    sheet(navy,12,2,(u,v)=>leg(u,.064*v,.03));
    sheet(blue,12,1,(u,v)=>leg(u,.064+.012*v,.03));
    sheet(blue,8,6,(u,v)=>leg(.216+.588*u,.099+v*(.123+.029*sin(u*pi)),.035));
    sheet(navy,8,1,(u,v)=>leg(.216+.588*u,.105+.016*v,.04));
    sheet(blue,2,6,(u,v)=>leg(.951+.049*u,.08+.855*v,.024));
  }
  // Stockings droop under their own weight with toes blown to one side.
  for(const x of [.681,.92]){
    const l=x<.8?.478:.421;
    pin(x);
    const sock=(u,v)=>{
      const t=Math.max(0,(v-.71)/.29);
      const a=(u-.5)*(.11+.015*sin(pi*v))+.043*sin(pi*v)-.127*t*(1-u);
      return folds(x+a,v*l+.021*(u-.5)**2+.051*t*sin(u*pi)-.022*t*u,.014,3.38);
    };
    let from=0;
    for(const [to,c] of [[.055,wool],[.104,cream],[.143,wool],[.172,cream],[.847,wool],[1,cream]]){
      sheet(c,9,Math.ceil((to-from)*19),(u,v)=>sock(u,from+v*(to-from)));
      from=to;
    }
  }
  return finish();
}
