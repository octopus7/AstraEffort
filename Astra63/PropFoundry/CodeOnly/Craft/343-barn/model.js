import * as THREE from 'three';

// 맷돌. A hand quern with an integral draining bed and an offset crank.
export const view=[.68,.806,1];
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const {PI,cos,sin,pow,abs,min,max}=Math,tau=PI*2;
const lerp=(a,b,t)=>a+(b-a)*t;
const color=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);

export function createProp(){
  const group=new THREE.Group();group.name='맷돌';
  const batches=[];
  function batch(name,roughness,metalness=0) {
    const b={name,roughness,metalness,xyz:[],rgb:[],uv:[],indices:[]};
    batches.push(b);return b;
  }
  const stone=batch('Dressed charcoal granite with mica',.94);
  const wood=batch('Honey coloured worn elm grip',.6);
  const iron=batch('Hammered iron crank and pivot',.57,.63);
  const brass=batch('Tarnished brass ferrules',.44,.63);
  const string=batch('Madder dyed hemp whipping',.95);
  function patch(b,w,h,point,paint) {
    const k=b.xyz.length/3;
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const u=i/w,v=j/h,p=point(u,v);
      const c=typeof paint==='function'?paint(u,v,p):color(paint);
      b.xyz.push(p.x,p.y,p.z);b.rgb.push(c.r,c.g,c.b);b.uv.push(u,v);
      if(i*j){
        const a=k+j*(w+1)+i;
        b.indices.push(a-w-2,a-w-1,a,a-w-2,a,a-1);
      }
    }
  }
  const base=vec(-.018,0,-.067);
  const radial=(a,r,y)=>base.clone().add(vec(r*sin(a),y,r*cos(a)));
  const rough=(a,v)=>.43*sin(11*a+v*.28)+.39*cos(17*a-v)+.18*sin(31*a+v*1.32);
  const fleck=(a,h)=>.08*sin(13*a+2*h)+.04*cos(27*a-4*h)+.093*sin(2*a+h*.18)+.052*cos(6*a+2*h)+.06*cos(41*a-.28*h);
  const damage=[[.77,.073],[1.67,.065],[2.56,.077],[-.81,.095],[-1.31,.057],[-1.96,.11],[-2.84,.068]];
  function nick(a) {
    let m=0;
    for(const [angle,w] of damage)m+=max(0,1-abs(angle-a)/w);
    return m;
  }
  // Every ring has its own local colour and, on the tray, a lip extension and fall.
  const catchBasin=[
    [.000,.000,'#5c5a51',0,0],[.381,.000,'#716e62',.17,0],
    [.417,.019,'#807b69',.42,0],[.44,.066,'#928d7f',.8,.014],
    [.454,.089,'#a7a08c',1,.029],[.45,.127,'#958e7c',1,.065],
    [.446,.158,'#a49d8a',1,.091],[.434,.17,'#b6ae98',1,.095],
    [.418,.168,'#c2b89f',1,.087],[.408,.156,'#948e7d',.92,.076],
    [.402,.114,'#736e65',.62,.035],[.396,.097,'#706c61',.37,.021],
    [.379,.083,'#6c6a5e',.15,.007],[.356,.081,'#494842',0,0],
    [.329,.089,'#58564e',0,0],[.000,.089,'#47453e',0,0]
  ];
  const bed=[
    [.000,.083,'#464039'],[.315,.083,'#504d45'],[.329,.094,'#696153'],
    [.343,.136,'#8a8370'],[.345,.172,'#9d917c'],[.34,.19,'#c1b198'],
    [.328,.196,'#a39a88'],[.264,.196,'#625f54'],[0,.196,'#5e5953']
  ];
  const runner=[
    [0,.196,'#48433c'],[.303,.196,'#514e47'],[.329,.201,'#554f45'],
    [.338,.209,'#858071'],[.347,.229,'#747976'],[.349,.267,'#767b78'],
    [.346,.305,'#808481'],[.34,.332,'#898c85'],[.33,.347,'#a7a998'],
    [.318,.355,'#b5b6a2'],[.307,.359,'#969c94'],[.286,.361,'#999e93'],
    [.251,.365,'#a0a499'],[.216,.369,'#a3a699'],[.18,.374,'#9ca195'],
    [.146,.38,'#a7aa9a'],[.119,.384,'#acafa0'],[.106,.385,'#afb1a1'],
    [.093,.379,'#9c9e8f'],[.079,.368,'#817e70'],[.064,.345,'#64645d'],
    [.055,.318,'#4d4b42'],[.05,.282,'#363735'],[.048,.205,'#242624'],[0,.205,'#282924']
  ];
  function sample(rows,a,row) {
    const [r,h,col,reach,drop]=rows[row];
    const wear=r===0?0:rough(a,row);
    let R=r+.005*wear, y=h+(h>.001&&r>.003?.0026*rough(a+1.34,row*.4):0);
    if(rows===catchBasin){
      // Lower the channel towards the nose while leaving raised lateral curbs.
      const nose=1/(1+(abs(a)/.241)**6);
      const channel=1/(1+(abs(a)/.154)**10);
      y-=drop*(channel+.07*nose);
      const p=radial(a,R,y);
      p.z+=reach*(.152*nose+.003*cos(a*3));
      p.x+=.014*reach*nose*sin(11*a);
      return p;
    }
    if(rows===runner) {
      const dent=nick(a)*max(0,1-abs(row-8)*.35);
      R-=.012*dent;
      y-=.011*dent;
      if(row>=6&&row<11)y+=.0018*sin(32*a+.25*row);
    }
    return radial(a,R,y);
  }
  function wheel(rows,n,steps,scale,tone) {
    for(let idx=1;idx<steps.length;idx++){
      const start=steps[idx-1],length=steps[idx]-start;
      patch(stone,n,length,(u,v)=>sample(rows,tau*(u-.5),start+Math.round(v*length)),
        (u,v)=>{
          const j=start+Math.round(v*length),a=tau*(u-.5);
          const c=color(rows[j][2],scale*(1+fleck(a,j)-.122*nick(a)));
          return c.lerp(color(tone),.19+.079*sin(8*a+21*j));
        });
    }
  }
  wheel(catchBasin,120,[0,1,3,4,6,9,11,14,15],.85,'#757366');
  wheel(bed,80,[0,2,3,4,6,8],.86,'#555554');
  wheel(runner,128,[0,2,4,7,10,17,20,23,24],.63,'#465157');
  // The millwright's pick leaves groups of shallow swept channels and light edges.
  function top(a,r) {
    let j=10;
    while(j<16 && r<runner[j+1][0])j++;
    const t=(runner[j][0]-r)/(runner[j][0]-runner[j+1][0]);
    return sample(runner,a,j).lerp(sample(runner,a,j+1),t);
  }
  for(let i=0;i<12;i++){
    for(let k=0;k<3;k++){
      const from=.128+.027*k+.008*sin(i),to=.305-.002*k;
      const arc=t=>tau*(i/12-.5)+.147*k+.232*t+.022*sin(t*PI);
      patch(stone,3,9,(u,v)=>{
        const angle=arc(v)+(u-.5)*(.061-.009*k)*(.73+.27*sin(PI*v)**.55);
        return top(angle,lerp(from,to,v)).add(vec(0,.00126+(u===2/3?.0012:0),0));
      },(u,v)=>color(['#808077','#505454','#929587','#747c73'][Math.round(u*3)],.88+.075*sin(v*tau+i)));
    }
  }
  // Chisel scars, worn facets and small mineral inclusions round the edge.
  let state=7251;
  function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  function scar(a,k,width,height,light) {
    patch(stone,3,3,(u,v)=>{
      const B=a+(u-.5)*width*(.32+.68*sin(PI*v))+.009*v;
      const row=k+height*v,j=Math.floor(row);
      return sample(runner,B,j).lerp(sample(runner,B,j+1),row-j).add(vec(.0014*sin(B),.0002,.0014*cos(B)));
    },(u,v)=>color(light?'#787f7c':'#4d5455',.87+.17*u+.08*v));
  }
  for(let i=0;i<85;i++)scar(-PI+rand()*tau,4.03+rand()*2.41,.012+.031*rand(),.12+.19*rand(),rand()>.57);
  for(const [a,w] of damage)scar(a,5.4,w*.62,2.1,false);
  // The quarry pick leaves irregular vertical facets beneath the bevel.
  for(let i=0;i<64;i++){
    const a=tau*(i/64-.5)+.012*rand(),height=1.37+rand()*1.39;
    const width=.043+.046*rand(),start=6.94-height;
    patch(stone,3,6,(u,t)=>{
      const angle=a+.019*t+width*(u-.5)*(.74+.26*sin(PI*t));
      const row=start+height*t,j=Math.floor(row);
      const r=-.0011+.0039*sin(PI*u)*sin(PI*t);
      return sample(runner,angle,j).lerp(sample(runner,angle,j+1),row-j).add(vec(sin(angle)*r,0,cos(angle)*r));
    },(u,v)=>color('#626968',.87+.12*u+.13*v+.073*cos(i)));
  }
  function split(a) {
    for(const [b,e,m,n] of [[.128,.181,0,.063],[.181,.207,.063,.009],[.207,.25,.009,.05],[.181,.22,.063,.176]]){
      patch(stone,1,4,(u,v)=>top(a+lerp(m,n,v)+(u-.5)*.018,lerp(b,e,v)).add(vec(0,.0018,0)),'#676b61');
    }
  }
  split(-.805);split(2.36);

  // The two-headed drive strap is forged to the curvature of the upper stone.
  const cx=.416;
  const rotate=(p)=>vec(p.x*cos(.172)+p.z*sin(.172),p.y,p.z*cos(.172)-p.x*sin(.172)).add(base);
  function eyePlate(outline,y0,y1) {
    const center=outline.reduce((p,[x,z])=>p.add(vec(x,0,z)),vec(0,0,0)).multiplyScalar(1/outline.length);
    const rows=[[.935,y0,'#484944'],[1,y0+.006,'#555c5c'],[1,y1-.007,'#888b7e'],[.934,y1,'#67706b']];
    const pt=(i,j)=>{
      const [shrink,y]=rows[j],[x,z]=outline[i%outline.length];
      return rotate(vec(lerp(center.x,x,shrink),y,lerp(center.z,z,shrink)));
    };
    for(let i=0;i<outline.length;i++){
      for(let j=0;j<rows.length-1;j++)patch(iron,1,1,(u,v)=>pt(i+u,j+v),rows[j][2]);
      for(const j of [0,3])patch(iron,1,1,(u,v)=>v?pt(i+u,j):rotate(vec(center.x,rows[j][1],center.z)),rows[j][2]);
    }
  }
  eyePlate([[.215,-.04],[.234,-.075],[.267,-.085],[.338,-.048],[.375,-.048],[.406,-.067],[.457,-.052],[.477,-.023],[.476,.03],[.449,.061],[.402,.066],[.373,.044],[.33,.049],[.263,.083],[.223,.068],[.206,.024]],.339,.384);
  function turning(b,x,z,profile,n,streak=0) {
    const pt=(u,r,h)=>rotate(vec(x+sin(tau*u)*r,h,z+cos(tau*u)*r));
    for(let j=0;j<profile.length-1;j++){
      const [r,y,col]=profile[j];
      patch(b,n,1,(u,v)=>pt(u,profile[j+v][0],profile[j+v][1]),
        (u,v)=>color(col,1+.043*sin(u*tau*3)+streak*(sin(u*tau*7+.15*(j+v))+.36*cos(u*tau*4))));
    }
  }
  for(const side of [-1,1]){
    const x=.262,z=.046*side;
    turning(brass,x,z,[[.02,.381,'#806230'],[.024,.385,'#b38b50'],[.019,.389,'#d8ae64'],[0,.389,'#c49353']],12);
    turning(iron,x,z,[[.015,.388,'#3d4040'],[.015,.399,'#707572'],[.011,.403,'#8a8a81'],[0,.405,'#777670']],6);
  }
  turning(iron,cx,0,[[0,.298,'#414642'],[.03,.299,'#767867'],[.038,.305,'#4b5554'],[.039,.352,'#8c9183'],[.045,.38,'#464f4f'],[.048,.393,'#7c8174'],[.038,.404,'#8c9288'],[0,.409,'#5b5e55']],20);
  const grip=[
    [.031,.394,'#a16b37'],[.035,.427,'#b17137'],[.034,.441,'#db9648'],[.029,.454,'#ce8946'],
    [.027,.489,'#d7914d'],[.026,.531,'#d89655'],[.027,.558,'#da9451'],[.03,.592,'#c37a3a'],
    [.034,.612,'#d5974e'],[.038,.626,'#e2a25d'],[.037,.637,'#e9b472'],[.033,.645,'#da9750'],
    [.023,.649,'#dc9c57'],[.008,.65,'#b77340'],[0,.65,'#bb7f45']
  ];
  turning(wood,cx,0,grip,28,.088);
  turning(brass,cx,0,[[.037,.397,'#77572d'],[.04,.403,'#b28a4e'],[.037,.429,'#d2a95d'],[.035,.433,'#dbc080'],[.033,.434,'#c99758']],20);
  for(let i=0;i<12;i++) {
    const a=tau*i/12,lo=.448+.034*rand(),hi=.571+.017*rand();
    patch(wood,1,7,(u,v)=>{
      const h=lerp(lo,hi,v);
      let j=2;
      while(grip[j+1][1]<h)j++;
      const R=lerp(grip[j][0],grip[j+1][0],(h-grip[j][1])/(grip[j+1][1]-grip[j][1]))+.00034;
      const A=a+.035*sin(tau*v+i)+(u-.5)*.065*sin(v*PI);
      return rotate(vec(cx+R*sin(A),h,R*cos(A)));
    },i%2?'#b1743e':'#edab62');
  }
  patch(string,6,112,(u,t)=>{
    const a=tau*5*t,r=.032+.0031*cos(tau*u)+.004*t;
    return rotate(vec(cx+r*sin(a),.576+.033*t+.0037*sin(tau*u),r*cos(a)));
  },(u,v)=>color('#b23f28',.94+.17*sin(tau*u)+.05*cos(tau*5*v)));
  for(let i=0;i<3;i++)turning(brass,cx,0,[[.036,.403+.01*i,'#976636'],[.04,.406+.01*i,'#d9a254'],[.036,.409+.01*i,'#dcaa65']],20);
  for(const b of batches) {
    const geometry=new THREE.BufferGeometry();
    for(const [key,n,ar] of [['position',3,b.xyz],['color',3,b.rgb],['uv',2,b.uv]])geometry.setAttribute(key,new THREE.Float32BufferAttribute(ar,n));
    geometry.setIndex(b.indices);geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,metalness:b.metalness,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,material);mesh.name=b.name;group.add(mesh);
  }
  return group;
}
