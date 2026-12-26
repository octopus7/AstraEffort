import * as THREE from 'three';

export const view = [.423,.547,1];

// 식기 바구니. The two oak runners are the contact surface at y=0.
// Dimensions below are in centimetres, converted to metres on assembly.
export function createProp() {
  const group=new THREE.Group();
  group.name='식기 바구니';
  const {cos,sin,PI,pow,abs,min,max}=Math,TAU=2*PI;
  const V=(...a)=>new THREE.Vector3(...a),C=h=>new THREE.Color(h);
  const unit=(...a)=>V(...a).normalize();
  const steps=n=>Array.from({length:n+1},(_,i)=>i/n);
  const mix=(a,b,t)=>a+(b-a)*t;
  const batch=(name,r)=>({name,r,p:[],i:[],c:[],uv:[]});
  const willow=batch('Willow | honey split weave',.659);
  const frame=batch('Willow | dark ribs and bent rim',.61);
  const china=batch('Slipware | milk glaze and cobalt rings',.244);
  const jade=batch('Stoneware | celadon and exposed clay feet',.28);
  const towel=batch('Twill | madder stripe kitchen cloth',.927);
  const wood=batch('Utensils | oiled walnut and maple',.455);
  function patch(m,U,H,fn,reverse=false){
    const n=U.length;
    for(let j=0;j<H.length;j++) for(let i=0;i<n;i++) {
      const [p,c]=fn(U[i],H[j],i,j);
      const d=m.p.length/3;
      m.p.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);m.uv.push(U[i],H[j]);
      if(i*j===0)continue;
      let a=d-n-1;
      if(reverse)m.i.push(a,d-1,a+1,a+1,d-1,d);
      else m.i.push(a,a+1,d-1,a+1,d,d-1);
    }
  }
  function tube(m,points,r,n,s,base,dir=V(0,1,0)) {
    const curve=new THREE.CatmullRomCurve3(points);
    const frames=steps(n).map(t=>{
      const a=curve.getTangent(t);
      dir=dir.clone().addScaledVector(a,-dir.dot(a)).normalize();
      return [curve.getPoint(t),dir,a.clone().cross(dir)];
    });
    patch(m,steps(s),steps(n),(u,v,i,j)=>{
      const [p,b,c]=frames[j],a=TAU*u;
      const radius=typeof r==='function'?r(v):r;
      return [p.clone().addScaledVector(b,radius*cos(a)).addScaledVector(c,radius*sin(a)),
        C(base).multiplyScalar(.896+.115*cos(a*3)+.07*sin(7*v))];
    });
  }
  // Arclength around a rounded rectangle. The straight faces keep a
  // consistent spacing between the spokes as the weft goes around a corner.
  function wall(t,y,offset=0) {
    const corner=7,x=15.22,z=8.19,L=x+z+corner*PI/2;
    const q=((t%1)+1)%1*4,k=Math.floor(q),s=L*(k%2===0?q-k:k+1-q);
    const sx=k<2?1:-1,sz=k===1||k===2?-1:1;
    const curve=max(0,min(PI/2,(s-x)/corner));
    const width=.845+.155*y/12.25;
    const a=(min(s,x)+corner*sin(curve))*width+offset*sin(curve);
    const b=(min(z,L-s)+corner*cos(curve))*width+offset*cos(curve);
    return V(a*sx,y,b*sz);
  }
  // Oak supports and a compressed oval woven base.
  for(const z of [-8.7,8.7]) {
    tube(frame,[V(-15,.607,z),V(0,.607,z),V(15,.607,z)],
      t=>.607*(.722+.278*min(1,min(t,1-t)*8)),10,8,0x764225);
  }
  patch(frame,steps(64),[0,.1,.24,.39,.794,1],(u,v,i,j)=>{
    let p=wall(u,[.811,.652,.783,1.393,1.551,1.53][j]);
    const f=[.001,.935,1.003,1.004,.931,.001][j];
    p.x*=f;p.z*=f;
    return [p,C(0x804124).multiplyScalar(.743+.112*cos(16*TAU*u))];
  });
  const count=36;
  for(let k=0;k<count;k++) {
    const t=k/count,d=.00625+.00042*sin(2.81*k);
    const shade=.972+.154*cos(4.7*k);
    patch(frame,[0,.25,.5,.75,1],steps(4),(u,v,i)=>{
      const h=.82+11.46*v;
      const s=t+d*[-1,1,1,-1,-1][i]+.000967*sin(k*12+v*TAU);
      const p=wall(s,h,[-.286,-.286,.231,.231,-.286][i]);
      return [p,C(0x9d5a29).multiplyScalar(shade*(.686+.239*v))];
    });
  }
  const section=[[-.694,-.132],[-.61,.038],[-.438,.185],[.302,.213],
    [.551,.142],[.681,.011],[.666,-.261],[-.694,-.132]];
  const shades=[0xb87532,0xb57536,0xdf9f52,0xb56b2d,0xc48135,0xcf9045,0xbd7331,0xd0914b];
  for(let k=0;k<8;k++) {
    patch(willow,steps(count*2),steps(section.length-1),(u,v,i,j)=>{
      const [dy,d]=section[j],wave=cos(u*PI*count+k*PI);
      const y=1.837+k*1.316+dy+.084*sin(6*TAU*u+.42*k);
      const p=wall(u,y,.414*wave+d);
      const illumination=[.423,.685,.963,1.062,1.133,.965,.668,.423][j];
      return [p,C(shades[k]).multiplyScalar(illumination*(.766+.222*wave+.11*sin(34*u+.4*k)))];
    });
  }
  for(const y of [1.071,12.024]){
    const lower=y<3;
    patch(frame,steps(76),steps(8),(u,v)=>{
      const r=lower?.692:.816,b=v*TAU;
      const p=wall(u,y,r*cos(b));
      p.y+=r*sin(b);
      return [p,C(lower?0x88401c:0xa45c29).multiplyScalar(.891+.169*sin(b)+.071*sin(TAU*32*u))];
    });
    for(let k=0;k<32;k++){
      if(lower && k%2)continue;
      patch(willow,[0,.23,1],steps(7),(u,v,i)=>{
        const a=v*TAU,b=(lower?.731:.887)+.068*sin(u*PI);
        const p=wall(k/32+(u-.5)*.00365+.00205*sin(a),y,b*cos(a));
        p.y+=b*sin(a);
        return [p,C(0xd39244).multiplyScalar([.55,1.11,.69][i])];
      });
    }
  }
  for(const side of [-1,1]) {
    const handle=[[-7,10.841],[-6.8,13.48],[-5.21,16.49],[-2.86,17.32],
      [2.86,17.32],[5.21,16.49],[6.8,13.48],[7,10.841]].map(([z,y])=>V(side*(22.25+.176*(y-11)),y,z));
    tube(frame,handle,.577,25,8,0x975324,V(1,0,0));
    for(const z of [-7,7]) {
      for(let i=0;i<3;i++) {
        const h=12.853+i*.382;
        const path=steps(10).map(t=>V(side*(22.25+.176*(h-11))+.587*sin(TAU*t),h,z*.964+.653*cos(TAU*t)));
        tube(willow,path,.207,10,5,0xc98641);
      }
    }
  }

  // Tableware profiles include the unglazed foot, round lip and recessed
  // well. The rings are thrown into the profile to survive distant views.
  const milk=0xdbcba9,cobalt=0x143867,duck=0x307676;
  function thrown(m,origin,normal,radius,profile,n=32) {
    const b=V(1,0,0).addScaledVector(normal,-normal.x).normalize(),c=normal.clone().cross(b);
    patch(m,steps(n),steps(profile.length-1),(u,v,i,j)=>{
      const [r,h,color]=profile[j],a=u*TAU;
      const w=radius*r*(1+.005*cos(3*a)+.004*sin(4*a));
      const p=origin.clone().addScaledVector(normal,h).addScaledVector(b,cos(a)*w).addScaledVector(c,sin(a)*w);
      return [p,C(color).multiplyScalar(.944+.036*cos(4*a)+.014*sin(a*7))];
    });
  }
  function dish(x,z,r,offset,band) {
    const profile=[
      [.001,.005,0xc7af91],[.456,0,0xdac7a7],[.568,-.38,0xb08055],[.619,-.306,0xcfaf87],
      [.637,.182,0xd8c6aa],[.831,.89,milk],[.991,1.895,0xe3d1ab],[1,2.085,band],
      [.991,2.302,band],[.973,2.366,milk],[.921,2.14,milk],[.919,2.126,band],
      [.88,1.919,band],[.872,1.896,milk],[.811,1.476,milk],[.654,.878,0xdfcea9],
      [.614,.773,band],[.587,.756,milk],[.459,.708,0xc4bca8],[.001,.725,0xcdbf9f]];
    const n=unit(.095,.28+offset,1);
    const origin=V(x,1.49+r*.949,z);
    thrown(china,origin,n,r,profile,34);
    if(r>10)return;
    // One brush-painted olive spray in the well of the smallest plate.
    const right=V(1,0,0).addScaledVector(n,-n.x).normalize(),up=n.clone().cross(right);
    const tex=(a,b,offset=0)=>origin.clone().addScaledVector(right,a).addScaledVector(up,b)
      .addScaledVector(n,.745+offset);
    function leaf(x1,y1,x2,y2,w,hue) {
      const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
      patch(china,[0,.46,1],steps(7),(u,v)=>{
        const d=(u-.38)*w*(.01+pow(sin(PI*v),.84));
        return [tex(mix(x1,x2,v)-dy*d/len,mix(y1,y2,v)+dx*d/len,.006),
          C(hue).multiplyScalar(.7+.48*u+.12*sin(v*2*PI))];
      });
    }
    patch(china,[0,1],steps(14),(u,v)=>{
      return [tex(-2.728+5.382*v+.571*sin(v*PI),-2.541+5.291*v+.124*u),
        C(0x245474)];
    });
    leaf(-1.597,-1.636,-2.492,1.477,1.166,cobalt);
    leaf(-1.258,-1.396,1.865,-1.914,1.084,duck);
    leaf(-.226,-.53,-.807,2.526,1.018,duck);
    leaf(.112,-.23,3.092,.256,1.037,cobalt);
    leaf(1.061,.656,2.582,3.792,1.113,0x346e80);
  }
  dish(-8.71,-6.93,11.24,.008,cobalt);
  dish(-8.89,-3.137,10.47,0,duck);
  dish(-8.62,.603,9.82,.026,cobalt);

  function bowl(y,r,offset,tint) {
    const light=C(tint).lerp(C(0xe1e6be),.263),dark=C(tint).multiplyScalar(.487);
    const profile=[
      [.001,.173,0x907256],[.322,.173,0xd1ab7d],[.355,0,0x936849],[.438,0,0xc6854b],
      [.466,.584,tint],[.634,1.09,dark],[.814,2.159,tint],[.948,3.728,tint],[.99,5.018,light],
      [1,5.234,0x335759],[.99,5.412,0x284f53],[.958,5.497,0xb6decc],[.933,5.271,0xd2dcb6],
      [.912,4.743,0xb6d1bb],[.909,4.622,duck],[.896,4.46,duck],[.877,4.291,0xc9d6bc],
      [.74,2.362,0x9cb7a3],[.523,1.44,0x8aa99b],[.323,1.19,0x739b8c],[.001,1.121,0x89a89c]];
    thrown(jade,V(10.13+offset,y,3.371+offset),V(0,1,0),r,profile,28);
  }
  bowl(1.567,7.67,0,0x276864);
  bowl(4.092,7.69,.079,0x378579);
  bowl(6.613,7.547,-.048,0x347b77);
  bowl(9.148,7.513,.04,0x35857c);

  const cupCentre=V(10.372,1.544,-8.707);
  thrown(china,cupCentre,V(0,1,0),3.712,[
    [.001,.21,0xb1a58c],[.524,0,0xae8057],[.821,.21,0x8c6649],[.869,.483,0xd29e70],
    [.951,6.39,0xd7be8e],[.985,9.11,milk],[1,9.43,cobalt],[1,9.8,cobalt],[.939,9.995,milk],
    [.893,9.831,milk],[.841,6.291,0xaa8a61],[.701,.883,0x855b3b],[.001,.873,0x9a683d]
  ],26);
  // Hand carved serving spoon. The concavity is formed by two dish-shaped
  // shells that meet on a smoothly rolled edge.
  const shaft=[V(9.328,2.623,-8.97),V(9.213,7.6,-8.84),V(8.819,12.832,-8.76),
    V(7.983,17.172,-8.737),V(7.427,18.923,-8.933)];
  tube(wood,shaft,t=>.438+.125*t+.116*t*t,15,9,0x914320,V(1,0,0));
  const ovalBase=V(6.544,21.546,-8.572),scoopNormal=unit(.277,.09,1);
  const lengthAxis=unit(-.309,.951,.001),widthAxis=lengthAxis.clone().cross(scoopNormal).normalize();
  const scoopProfile=[[.001,-.974,.572],[.54,-.703,.776],[.914,-.209,.923],[1,.218,1.041],
    [.979,.409,1.24],[.908,.43,1.341],[.747,.093,1.012],[.398,-.266,.683],[.001,-.371,.612]];
  patch(wood,steps(22),steps(8),(u,v,i,j)=>{
    const [r,d,l]=scoopProfile[j],a=TAU*u;
    const p=ovalBase.clone().addScaledVector(lengthAxis,3.415*r*sin(a))
      .addScaledVector(widthAxis,2.287*r*cos(a)*(1+.214*sin(a))).addScaledVector(scoopNormal,d);
    return [p,C(0xa5552a).multiplyScalar(l*(1+.097*cos(a*8)))];
  });
  for(let k=0;k<4;k++) {
    const from=V(10.13+.587*k,2.514,-8.671-.24*k),to=V(11.91+1.456*k,23.015+.741*sin(k*3.7),-9.507+.296*k);
    tube(wood,[from,from.clone().lerp(to,.5),to],t=>.167+.134*t,5,8,k<2?0x94461d:0xd18d44,V(1,0,0));
    tube(wood,[from.clone().lerp(to,.921),to],t=>t>.669?.303*(1-(t-.67)*2.985):.304,
      5,8,k<2?0x622322:0x8c4b26,V(1,0,0));
  }

  // Striped linen folded over the near edge. The two hems follow the raised
  // flutes across the fold, separating the fabric from the wicker.
  const clothPath=[[8.582,3.112],[10.64,5.602],[11.64,10.664],[12.932,12.597],
    [13.524,13.163],[14.703,13.462],[15.957,13.371],[16.538,12.933],[16.857,12.191],
    [17.02,10.463],[16.978,8.588],[16.772,5.462],[16.879,4.658],[17.021,4.412],
    [16.967,4.166],[16.819,3.937]];
  const clothU=[0,.022,.048,.09,.127,.173,.193,.212,.271,.357,.432,.5,.563,.613,.684,.753,
    .804,.824,.858,.909,.934,.975,1];
  patch(towel,clothU,steps(clothPath.length-1),(u,v,i,j)=>{
    const [z,y]=clothPath[j],wave=.291*sin(u*TAU*2.813+.943*v)+.109*cos(u*TAU*5.821);
    const x=-15.823+11.87*u+.657*v+.357*sin(PI*v*1.17+u*2);
    const fall=max(0,(v-.597)*2.48);
    const p=V(x,y+wave*sin(v*PI)-fall*(.834*cos(5.44*u)+.668*u),z+wave+.381*fall*fall);
    const stripe=i===2||i===3||i===5||i===6||i===16||i===17||i===19||i===20;
    const col=C(stripe?0xe9c89a:0x9c3528).multiplyScalar((.841+wave*.484)*(j===14?.641:1));
    return [p,col];
  });

  for(const m of [willow,frame,china,jade,wood,towel]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setIndex(m.i);
    g.computeVertexNormals();
    g.scale(.01,.01,.01);
    const mat=new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,
      roughness:m.r,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=m.name;
    group.add(mesh);
  }
  return group;
}
