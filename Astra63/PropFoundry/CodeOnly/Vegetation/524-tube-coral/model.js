import * as THREE from 'three';

// 관형 산호 • A colony of rigid, fluted corallites, fused at the base.
// Patterns are in centimetres; place the origin directly on the sea floor.
export const view=[.32,.575,1];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const add=(p,v,m=1)=>p.clone().addScaledVector(v,m);
const cross=(a,b)=>V().crossVectors(a,b).normalize();
const {sin,cos,pow,min,max,PI}=Math,tau=PI*2;
const saturate=t=>min(1,max(0,t));
const col=c=>typeof c==='number'?new THREE.Color(c):c;
const shade=(c,f)=>col(c).clone().multiplyScalar(f);
const paint=(a,b,t)=>col(a).clone().lerp(col(b),saturate(t));

export function createProp(){
  const colony=new THREE.Group();
  colony.name='관형 산호';
  let state=90439;
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  function material(name,roughness,emissive=0){
    const pos=[],tint=[],uv=[],index=[];
    function ring(n,m,sample,reverse=false,closed=true){
      const first=pos.length/3,row=closed?n:n+1;
      for(let j=0;j<=m;j++)for(let i=0;i<row;i++){
        const [p,c]=sample(i*tau/n,j,i);
        const rgb=col(c);
        pos.push(.01*p.x,.01*max(0,p.y),.01*p.z);
        tint.push(rgb.r,rgb.g,rgb.b);uv.push(i/n,j/m);
      }
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=first+j*row+i,b=first+j*row+(i+1)%row;
        if(reverse)index.push(a,b,a+row,b,b+row,a+row);
        else index.push(a,a+row,b,b,a+row,b+row);
      }
    }
    function finish(){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      // Calcified walls and inset luminous septa stay fixed in the current.
      g.setAttribute('windWeight',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3),1));
      g.setIndex(index);g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
        emissive,emissiveIntensity:.48,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(g,mat);mesh.name=name;colony.add(mesh);
    }
    return {ring,finish};
  }
  const calcium=material('Vermilion reef limestone',.627);
  const pearl=material('Honey calcite rims',.498,0x381906);
  const light=material('Luminous turquoise septa',.428,0x004859);
  const front=V(0,0,1);
  const base=[
    [.001,0,0x351736],[.94,0,0x321636],[1.008,1.45,0x3b1953],
    [.821,4.25,0x492057],[.011,8.46,0x61224c]
  ];
  calcium.ring(28,base.length-1,(a,j)=>{
    const [s,h,c]=base[j];
    const f=1+.097*cos(7*a-.108*j)+.112*cos(3*a+.32)+.054*cos(13*a+j*.12);
    const p=V(18.136*s*f*cos(a),h*(.768+.21*sin(5*a+j*.23)),12.23*s*f*sin(a));
    return [p,shade(c,f*f*(.919+.092*sin(a*9)))];
  });

  // Cubic axes, crown radius and degree of rose pigmentation. Independent
  // axes leave open water between the cups even in a dense central cluster.
  const corallites=[
    [[-5,3,-4],[-5,30,-8],[-17,53,-9],[-14,75,-5],10.43,.12],
    [[4,3,-6],[2,29,-10],[13,40,-22],[19,61,-13],11.27,.444],
    [[-12,3,-4],[-15,18,4],[-23,43,-1],[-34,50,7],10.38,.29],
    [[15,3,0],[29,16,-4],[29,29,0],[43,41,7],10.63,.117],
    [[0,3,4],[4,25,11],[0,35,7],[4,48,20],12.02,.035],
    [[9,3,7],[11,11,13],[21,20,17],[25,25,27],8.62,.63],
    [[-11,3,5],[-18,8,11],[-13,18,16],[-21,28,23],8.97,.267],
    [[-17,4,1],[-20,10,6],[-32,11,8],[-38,22,12],6.19,.73],
    [[9,4,2],[13,14,10],[20,28,7],[24,37,9],5.96,.42],
    [[-3,3,9],[1,6,14],[-1,10,17],[0,15,27],5.93,.08],
    [[6,3,-8],[4,11,-20],[-1,17,-30],[-8,24,-36],7.53,.42]
  ];
  for(const [id,[p0,p1,p2,p3,R,rose]] of corallites.entries()){
    const stem=new THREE.CubicBezierCurve3(...[p0,p1,p2,p3].map(p=>V(...p)));
    const n=R>9?28:R>8?24:18,phase=rnd()*tau;
    const depth=R/stem.getLength();
    const arc=t=>{
      const d=stem.getTangentAt(saturate(t));
      const a=cross(d,front),b=cross(a,d);
      return [stem.getPointAt(saturate(t)),a,b,d];
    };
    const pivot=t=>1-t*depth;
    const radial=(a,x,z)=>add(x.clone().multiplyScalar(cos(a)),z,sin(a));
    function lip(a){
      return .083*sin(3*a+phase)+.042*cos(5*a-.53*phase)+.023*cos(8*a+phase);
    }
    function warp(a,t){
      return 1+.045*cos(2*a+phase+t)+.029*sin(5*a+phase-1.152*t)+.018*cos(a*9+2*t);
    }
    // Rows double back around the rounded rolled edge, into the dark interior.
    const body=[
      [.009,1.15,0x421f50,0x302250],
      [pivot(1.93)*.263,.932,0x612453,0x422656],
      [pivot(1.93)*.584,.813,0x9c2552,0x72245f],
      [pivot(1.93)*.814,.763,0xc4354b,0x98225e],
      [pivot(1.93),.766,0xe94530,0xbd2c5d],
      [pivot(1.328),.791,0xf4632d,0xdd3a57],
      [pivot(.972),.852,0xe9502d,0xe74263],
      [pivot(.603),.906,0xff8034,0xf35a63],
      [pivot(.304),.954,0xff9138,0xfb785c],
      [pivot(.147),1.019,0xffaf47,0xff9969],
      [pivot(.04),.992,0xffb953,0xffab4c],
      [1,.914,0xffdf7d,0xffdb8a],
      [pivot(.043),.819,0xffa853,0xfa9463],
      [pivot(.141),.773,0xe06538,0xdc536b],
      [pivot(.271),.731,0x862848,0x842858],
      [pivot(.436),.712,0x422149,0x512552],
      [pivot(.715),.623,0x163555,0x223859],
      [pivot(1.162),.555,0x123757,0x1b3252],
      [pivot(1.713),.517,0x07506a,0x174261],
      [pivot(1.782),.003,0x138282,0x137c87]
    ];
    const frame=body.map(([t])=>arc(t));
    function place(a,j){
      const [t,r]=body[j], [p,x,z,d]=frame[j];
      const flute=cos(a*n*.5);
      const mod=j<9?.028:j<13?.012:.021;
      const radius=R*r*warp(a,t)*(1+mod*flute);
      if(j===0)return V(p.x+radius*cos(a),0,p.z+radius*sin(a));
      const delta=j>4?min(1,max(0,(t-pivot(1.329))/(1.329*depth))):0;
      return add(add(p,radial(a,x,z),radius),d,R*delta*lip(a));
    }
    function surface(a,j){
      const [t,r,c,d]=body[j];
      const f=cos(a*n*.5),streak=pow(max(0,sin(a*6+phase-1.53*t)),4);
      const wave=sin(3*a+phase+1.95*t);
      const honey=streak*pow(sin(PI*t),.723)*(j<10?.294:.031);
      const band=pow(max(0,sin(a*4.0+phase+t*13.83)),4)*pow(max(0,cos(a*2.0-phase)),2);
      const hue=paint(paint(c,d,rose),0xffac45,honey+(j>3&&j<10?.208*band:0));
      return [place(a,j),shade(hue,.805+.133*f+.093*cos(7*a+3.57*t)+.119*wave)];
    }
    calcium.ring(n,9,surface);
    pearl.ring(n,4,(a,j)=>surface(a,j+9));
    calcium.ring(n,6,(a,j)=>surface(a,j+13));

    // Raised septa spring directly from the walls and fade into deep blue.
    // Their sides follow the chord of the corresponding facets of the cup.
    for(let i=0;i<n/2;i++){
      const a=(2*i+1)*tau/n;
      const size=.626+.353*rnd();
      light.ring(2,4,(u,j,k)=>{
        const h=13+j;
        const r=place(a,h),s=place(a+(k-1)*tau/n,h);
        const p=r.lerp(s,[.103,.461,.633,.576,.195][j]);
        const [,x,z]=frame[h];
        const inward=[-.043,.087,.174,.132,-.037][j];
        const c=[0xc45234,0x7cdaca,0x26e8d2,0x0d95a7,0x174662][j];
        const hue=paint(c,0x3467dc,.326*(1-size));
        return [add(p,radial(a,x,z),R*(k===1?-size*inward:.015)),shade(hue,k===1?1.07:.439)];
      },false,false);
    }
    // Small budding pores, grouped along oblique growth lines on the wall.
    function facet(a,j){
      const i=Math.floor(a*n/tau);
      return place(i*tau/n,j).lerp(place((i+1)*tau/n,j),a*n/tau-i);
    }
    function bud(a,s,b,turquoise,size){
      const j=Math.floor(s),t=s-j;
      const c=facet(a,j).lerp(facet(a,j+1),t);
      const v=place(a,j+1).sub(place(a,j)).normalize();
      const x=place(a+.016,j).sub(place(a-.016,j)).normalize();
      const d=cross(v,x),y=cross(x,d);
      const hues=turquoise?[0x8c2e5b,0x24beb6,0xa1fae5,0x42ecdd]:
        [0x952d43,0xf58542,0xffbe64,0xb53837];
      const rows=size<2?3:2;
      (turquoise?light:calcium).ring([8,6,5,5,4][size],rows,(q,l)=>{
        const k=l===rows?3:l;
        const r=b*[1.118,.926,.711,.012][k];
        const pos=add(add(c,x,r*cos(q)),y,r*1.21*sin(q));
        return [add(pos,d,b*[-.762,.327,.527,.324][k]),hues[k]];
      },true);
    }
    const count=R>8?2:1;
    for(let k=0;k<count;k++){
      const a=1.69+k*2.94+(rnd()-.5)*1.31;
      const s=2.117+2.76*rnd();
      for(let j=0;j<5;j++){
        const scale=[.116,.077,.057,.047,.036][j];
        bud(a+[0,.226,-.138,.344,-.25][j],s+[0,.367,.686,-.09,.062][j],scale*R,(id+k)%3===0,j);
      }
    }
  }
  calcium.finish();pearl.finish();light.finish();
  return colony;
}
