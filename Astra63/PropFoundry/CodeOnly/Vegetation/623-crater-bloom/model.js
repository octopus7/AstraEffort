import * as THREE from 'three';

// 화산 분화구 꽃 • A hot nectar well, shielded by black scales and recurved tepals.
// Local metres, rosette at grade. The second, still sealed head keeps its own bend.
export const view = [.35,.61,1];

export function createProp() {
  const plant=new THREE.Group();
  plant.name='화산 분화구 꽃';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=v=>new THREE.Color(v);
  const {sin,cos,PI,pow}=Math;
  const TAU=PI*2,Y=V(0,1,0);
  const sat=x=>Math.max(0,Math.min(1,x));
  let state=62317;
  const roll=(lo,hi)=>lo+(hi-lo)*((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const gradient=(knots,t)=>{
    for(let i=1;i<knots.length;i++){
      const [a,c]=knots[i-1],[b,d]=knots[i];
      if(t<=b)return C(c).lerp(C(d),sat((t-a)/(b-a)));
    }
    return C(knots[knots.length-1][1]);
  };
  function batch(name,roughness,glow=0) {
    return {name,roughness,glow,pos:[],uv:[],wind:[],color:[],index:[]};
  }
  const green=batch('Glaucous basalt leaves and branching stalks',.58);
  const flame=batch('Sulphur yellow and cinnabar tepals',.51);
  const crust=batch('Iridescent husk of the nectary',.42);
  const nectar=batch('Incandescent nectar and anthers',.35,.52);

  // Closed lofts share vertices along the folds. Every ring carries a bend weight.
  function grid(m,n,steps,sample,invert=false,cap=true){
    const first=m.pos.length/3;
    for(let i=0;i<=steps;i++)for(let j=0;j<n;j++){
      const [v,c,w]=sample(i/steps,j,i);
      m.pos.push(v.x,v.y,v.z);
      m.color.push(c.r,c.g,c.b);
      m.uv.push(j/n,i/steps);
      m.wind.push(sat(w));
      if(i){
        const a=first+(i-1)*n+j,b=first+(i-1)*n+(j+1)%n;
        if(invert)m.index.push(a,b,a+n,b,b+n,a+n);
        else m.index.push(a,a+n,b,b,a+n,b+n);
      }
    }
    if(cap){
      const last=first+n*steps;
      for(let j=2;j<n;j++){
        if(invert)m.index.push(first,first+j,first+j-1,last,last+j-1,last+j);
        else m.index.push(first,first+j-1,first+j,last,last+j,last+j-1);
      }
    }
  }
  function frame(n){
    const u=V(1,0,0).addScaledVector(n,-n.x).normalize();
    const v=n.clone().cross(u);
    return a=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
  }
  function stalk(mat,path,radius,tint,wind,segs=12,sides=8){
    const curve=new THREE.CatmullRomCurve3(path);
    const f=curve.computeFrenetFrames(segs,false);
    const centers=curve.getSpacedPoints(segs);
    grid(mat,sides,segs,(t,j,i)=>{
      const a=j*TAU/sides,r=radius(t);
      const p=centers[i].clone().addScaledVector(f.normals[i],cos(a)*r).addScaledVector(f.binormals[i],sin(a)*r);
      if(i===0&&path[0].y===0)p.y=0;
      return [p,tint(t).multiplyScalar(.92+.14*cos(a*3+t*2)+.04*cos(a)),wind(t)];
    },true);
  }
  function seed(mat,at,n,r,h,tint,w,S=8,N=5){
    const polar=frame(n);
    grid(mat,S,N,(t,j)=>{
      const a=(t-.5)*3.07;
      return [at.clone().addScaledVector(n,h*sin(a)).addScaledVector(polar(j*TAU/S),r*cos(a)),tint(t),w];
    },true);
  }

  const bloom=V(-.078,.427,.017),up=V(.064,.823,.562).normalize();
  const bud=V(.231,.266,-.059),budUp=V(.46,.847,.27).normalize();
  const bark=[[0,'#172b37'],[.25,'#1d615c'],[.62,'#2e7771'],[.9,'#643644'],[1,'#3c243f']];
  stalk(green,[V(),V(-.012,.074,-.012),V(-.071,.205,-.055),V(-.09,.303,-.052),bloom],
    t=>.021-.010*t+.014*pow(t,6),t=>gradient(bark,t),t=>.59*pow(t,1.32),17,10);
  stalk(green,[V(),V(.034,.069,-.018),V(.147,.114,-.054),V(.215,.206,-.072),bud],
    t=>.014-.005*t+.011*pow(t,7),t=>gradient(bark,t),t=>.55*pow(t,1.4),13,9);

  const leafRamp=[[0,'#142135'],[.25,'#123949'],[.53,'#15585a'],[.79,'#348271'],[.94,'#977747'],[1,'#ed9741']];
  const outerRamp=[[0,'#902137'],[.16,'#ff751b'],[.36,'#ed5016'],[.61,'#cc2b19'],[.82,'#91162d'],[.94,'#4c1c31'],[1,'#281c2f']];
  const innerRamp=[[0,'#bc3024'],[.24,'#ff9b1a'],[.43,'#ffaa1d'],[.72,'#fc5613'],[.91,'#ce2a11'],[1,'#791f30']];
  const veins=[[0,'#ee871b'],[.34,'#ffdc51'],[.59,'#ff9b21'],[1,'#eb3720']];
  const sepalRamp=[[0,'#173442'],[.36,'#264755'],[.73,'#514258'],[1,'#aa4033']];
  const rib=[-1,-.90,-.5,-.097,0,.097,.50,.90,1,.68,0,-.68];
  // The wide upper face is fluted, the narrower underside rolls over at the edge.
  function blade(kind,origin,axis,az,length,width,rise,arch,hook,sweep,turn,w0,w1,N){
    const leaf=kind==='leaf',calyx=kind==='calyx',cool=leaf||calyx;
    const radial=frame(axis)(az),left=axis.clone().cross(radial);
    const phase=roll(-1.7,1.7),gain=roll(.86,1.04);
    const ramp=leaf?leafRamp:cool?sepalRamp:kind==='outer'?outerRamp:innerRamp;
    function spine(t){
      const r=length*(t+.056*sin(PI*t));
      const h=rise*t+arch*sin(PI*t)+hook*pow(t,4);
      return origin.clone().addScaledVector(radial,r).addScaledVector(axis,h)
        .addScaledVector(left,sweep*t*t+.005*sin(PI*t)*sin(phase));
    }
    function station(t){
      const tangent=spine(t+.0001).sub(spine(t-.0001)).normalize();
      const across=left.clone().addScaledVector(tangent,-tangent.dot(left)).normalize();
      across.applyAxisAngle(tangent,turn*pow(t,1.4)+.11*sin(t*PI*2+phase));
      const normal=tangent.clone().cross(across);
      const widthScale=leaf?1.15-.45*t:1+.075*sin(PI*4*t+phase)-.22*pow(t,3);
      const size=width*(.015+widthScale*pow(Math.max(0,sin(PI*t)),leaf?.86:.72));
      return {mid:spine(t),across,normal,size};
    }
    const cross=Array.from({length:N+1},(_,i)=>station(i/N));
    const begin=flame.pos.length/3;
    grid(cool?green:flame,rib.length,N,(t,j,i)=>{
      const {mid,across,normal,size}=cross[i],x=rib[j],u=Math.abs(x),back=j>8;
      const ruffle=leaf?.074:cool?.04:.098;
      const rollEdge=ruffle*sin(12.3*t+phase+1.4*x)*u*u;
      const wave=.5+.5*sin(7*t+phase+x);
      const y=.29*x*x+rollEdge+(1-u)*.05+(j===4?.097:0)-(back?.175*(1-u*.74):0);
      const breadth=size*x*(1+(.055+.031*sin(21*t))*x*sin(t*4+phase)+wave*ruffle);
      const pos=mid.clone().addScaledVector(across,breadth).addScaledVector(normal,size*y);
      let color=gradient(ramp,sat(t+.052*x*sin(phase+2*t)+.032*x*x));
      const warmth=gradient(veins,t);
      if(back){
        color.lerp(C(cool?'#122b3c':'#4c1d2d'),.66);
        if(j===10)color.lerp(C(cool?'#2c6971':'#db4925'),.24);
      }else if(leaf){
        color.multiplyScalar(.87+.19*u+.04*sin(t*12+phase));
        if(j===4)color.lerp(C('#87b28c'),.24+.49*sin(t*PI));
        if(u===1)color.lerp(C('#e08947'),.16+.54*t);
      }else if(cool){
        if(u===1)color.lerp(C('#cb572c'),.37+.4*t);
        if(j===4)color.lerp(C('#84708a'),.27);
      }else{
        color.multiplyScalar(.85+.16*wave);
        if(u<.1)color.lerp(warmth,j===4?.96:.09);
        if(u===1)color.lerp(C(kind==='outer'?'#281f31':'#762128'),.54+.46*t);
        if(u===.90)color.lerp(C(kind==='outer'?'#381d30':'#ee4321'),sat(.13+.94*pow(t,1.6)+.19*sin(t*31+phase+x)));
        if(kind==='outer'&&u>.1)color.lerp(C('#311b2d'),sat((t-.7)*3.8+u*.08+.11*sin(25*t+x+phase)));
        if(j===2||j===6)color.lerp(warmth,.17*wave);
      }
      return [pos,color.multiplyScalar(gain),w0+(w1-w0)*pow(t,1.44)];
    });
    if(kind==='inner'){
      // Small pollen guides on each cheek. Interpolate directly on the folded faces.
      const mark=(row,j,mult,tint)=>{
        const a=begin+row*rib.length+j,b=a+rib.length,c=a+1;
        const pt=k=>V().fromArray(flame.pos,k*3);
        const o=pt(a),along=pt(b).sub(o),across=pt(c).sub(o);
        const normal=along.clone().cross(across).normalize();
        const start=flame.pos.length/3;
        for(let k=0;k<6;k++){
          const angle=k*TAU/6;
          const u=.36+mult*.33*cos(angle),v=.33+mult*.197*sin(angle)*(1-.39*cos(angle));
          const p=o.clone().addScaledVector(along,u).addScaledVector(across,v).addScaledVector(normal,.00021);
          const col=C(tint).multiplyScalar(.82+.31*u);
          flame.pos.push(...p.toArray());flame.color.push(...col.toArray());flame.uv.push(u,v);
          flame.wind.push(flame.wind[a]*(1-u)+flame.wind[b]*u);
          if(k>=2)flame.index.push(start,start+k-1,start+k);
        }
      };
      mark(7,2,.92,'#be3a12');
      mark(8,1,.68,'#b93115');
      mark(8,2,.44,'#d95210');
      mark(6,6,.83,'#ca4311');
      mark(7,7,.69,'#b73213');
    }
  }
  // A spiral of thick, recurved leaves; the tender new pair hugs the flower stalk.
  const roots=[
    [-.12,.29,.059,.069,.073,-.034,.044,.34],
    [.64,.235,.058,.059,.057,-.038,-.046,-.27],
    [1.29,.241,.047,.122,.054,-.067,.046,.54],
    [2.07,.266,.06,.098,.077,-.052,-.033,-.46],
    [2.88,.338,.061,.078,.073,-.035,.042,.41],
    [3.64,.244,.052,.054,.068,-.035,.061,-.16],
    [4.42,.294,.055,.081,.073,-.053,-.067,.49],
    [5.32,.302,.051,.065,.055,-.041,.035,-.32],
    [.97,.151,.05,.243,.028,-.023,-.044,-.72],
    [2.68,.201,.048,.211,.047,-.02,.048,.61],
    [3.97,.19,.042,.18,.048,-.024,.034,-.55],
    [5.68,.207,.046,.171,.034,-.031,-.038,.44]
  ];
  for(const [a,l,w,h,arch,hook,tw,bank] of roots){
    blade('leaf',V(0,.008,0),Y,a,l,w,h,arch,hook,tw,bank,0,.96,10);
  }
  blade('leaf',V(-.059,.175,-.044),Y,2.97,.184,.047,.107,.054,-.028,-.037,-.4,.20,.9,10);
  blade('leaf',V(.128,.107,-.052),Y,-.62,.157,.033,.063,.048,-.021,.024,.43,.24,.84,9);

  function collar(at,axis,scale,w){
    const polar=frame(axis);
    const profile=[[.017,-.037,'#293844'],[.031,-.02,'#284f53'],[.047,-.002,'#574151'],[.059,.013,'#742936'],[.03,.029,'#8f3027']];
    grid(crust,14,profile.length-1,(t,j,i)=>{
      const [r,y,c]=profile[i];
      return [at.clone().addScaledVector(axis,y*scale).addScaledVector(polar(j*TAU/14),r*scale),C(c).multiplyScalar(j%2?.8:1.08),w];
    },true);
  }
  collar(bloom,up,1,.59);
  collar(bud,budUp,.57,.55);
  for(let j=0;j<6;j++){
    blade('calyx',bloom.clone().addScaledVector(up,-.021),up,j*TAU/6+.14,
      .134,.033,.022,.021,-.035,roll(-.044,.02),.26,.58,.79,7);
  }
  for(let j=0;j<8;j++){
    const a=j*TAU/8+.11+roll(-.053,.053);
    blade('outer',bloom,up,a,roll(.238,.28),roll(.061,.073),roll(.019,.054),roll(.016,.031),
      roll(-.038,.011),roll(.012,.07),roll(.04,.42),.59,1,13);
  }
  for(let j=0;j<7;j++){
    const a=j*TAU/7+.48+roll(-.055,.055);
    blade('inner',bloom.clone().addScaledVector(up,.017),up,a,roll(.165,.202),roll(.044,.052),
      roll(.071,.104),roll(.014,.027),roll(.001,.031),roll(-.045,-.012),roll(-.29,.16),.60,.98,12);
  }

  // Waxy, split walls of the crater with a hot inner throat.
  const polar=frame(up);
  const core=(a,r,y)=>bloom.clone().addScaledVector(polar(a),r).addScaledVector(up,y);
  const rocks=[[.036,.015,'#412138'],[.076,.054,'#311f34'],[.089,.072,'#221e31'],[.083,.09,'#191929'],
    [.073,.106,'#39304a'],[.053,.118,'#453248'],[.048,.097,'#b93c26'],[.039,.084,'#ff8d21']];
  const lips=Array.from({length:12},()=>roll(-.013,.012));
  grid(crust,48,rocks.length-1,(t,j,i)=>{
    const [r,h,col]=rocks[i],a=j*TAU/48;
    const notch=j%4===0,variance=lips[Math.floor(j/4)];
    const kink=.066*sin(i*1.64+a*4);
    const v=core(a+kink,r+variance*.6-(notch?.005:0),h+t*variance-(notch?.016*t:0));
    return [v,notch?C(i>3?'#ff4e17':'#9f240f'):C(col).multiplyScalar(.9+.25*cos(j*1.34)),.60+.06*t];
  },true,false);
  seed(nectar,core(0,0,.085),up,.054,.02,t=>gradient([[0,'#a31410'],[.48,'#ff4d09'],[.82,'#ff9416'],[1,'#ffe65b']],t),.64,18,7);
  for(let i=0;i<7;i++){
    const a=TAU*i/7+.25,r=roll(.09,.108),h=roll(.12,.151);
    const p=core(a,r,h);
    const aim=polar(a).multiplyScalar(.76).addScaledVector(up,.48).normalize();
    stalk(flame,[core(a-.28,.029,.023),core(a-.183,.088,.073),core(a-.077,r+.006,h-.016),p],
      t=>.0039-.002*t,t=>gradient([[0,'#a22723'],[.57,'#ef7021'],[1,'#ffcc45']],t),t=>.6+.29*t,7,5);
    seed(nectar,p,aim,.0066,.014,t=>gradient([[0,'#e24a13'],[.7,'#ffb514'],[1,'#ffdd66']],t),.89,7,5);
  }
  for(let j=0;j<4;j++){
    const r=j===0?0:.023;
    seed(nectar,core(j*2.13,r,.103),up,j===0?.013:.008,j===0?.016:.009,
      t=>C('#ff9920').lerp(C('#fff8a2'),t),.67,7,5);
  }
  // A young ember visible through the longitudinal splits of a closed bud.
  const budRad=frame(budUp);
  const budShape=[[.011,-.009,'#7d2525'],[.038,.029,'#b52c1f'],[.047,.064,'#fa5221'],
    [.043,.101,'#ff9524'],[.025,.132,'#ffcb3d'],[.008,.151,'#ff9b23'],[.001,.155,'#e24719']];
  grid(flame,15,budShape.length-1,(t,j,i)=>{
    const [r,h,c]=budShape[i];
    return [bud.clone().addScaledVector(budUp,h).addScaledVector(budRad(j*TAU/15+t*.54),r),
      C(c).multiplyScalar(j%3===0?1.15:.9),.55+.32*t];
  },true);
  for(let j=0;j<5;j++){
    const az=j*TAU/5+.32,fall=roll(.009,.023);
    grid(crust,rib.length,9,(t,k)=>{
      const x=rib[k],back=k>8;
      const angle=az+.31*t-x*(.601-.583*pow(t,4));
      const h=.006+.15*t-fall*t*t-.012*x*x*t;
      const r=.018+.035*sin(PI*t)+.005*pow(t,3)+.005*(1-x*x)-(back?.006:0);
      const p=bud.clone().addScaledVector(budUp,h).addScaledVector(budRad(angle),r);
      const c=gradient([[0,'#592737'],[.43,'#263844'],[.75,'#463249'],[1,'#ba3d25']],t);
      if(Math.abs(x)===1)c.lerp(C('#fb601a'),.36+.52*t);
      if(k===4)c.lerp(C('#925a64'),.28);
      return [p,c,.55+.34*t];
    });
  }
  for(let j=0;j<4;j++){
    blade('calyx',bud.clone().addScaledVector(budUp,-.015),budUp,j*PI/2+.52,
      .067,.016,.059,-.008,.016,.008,-.23,.55,.71,5);
  }
  for(const m of [green,flame,crust,nectar]){
    const g=new THREE.BufferGeometry();
    for(const [k,a,s] of [['position',m.pos,3],['color',m.color,3],['uv',m.uv,2],['windWeight',m.wind,1]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));
    g.setIndex(m.index);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:m.roughness,emissive:0xff6415,emissiveIntensity:m.glow});
    mat.name=m.name;
    const mesh=new THREE.Mesh(g,mat);mesh.name=m.name;
    plant.add(mesh);
  }
  return plant;
}
