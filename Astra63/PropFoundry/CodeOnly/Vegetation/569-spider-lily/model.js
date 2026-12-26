import * as THREE from 'three';

// 붉은 꽃무릇 | Lycoris radiata
// The flowering scapes rise from the ground before the season's foliage.
export const view = [.302,.215,1];

export function createProp() {
  const plant=new THREE.Group();
  plant.name='붉은 꽃무릇';
  let seed=569;
  const random=(a,b)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const {sin,cos,PI}=Math, tau=PI*2;
  const point=(x,y,z)=>new THREE.Vector3(x,y,z);
  const up=point(0,1,0);
  const radial=a=>point(sin(a),0,cos(a));
  const side=a=>point(cos(a),0,-sin(a));
  const blend=(a,b,t)=>a+(b-a)*t;
  const col=h=>new THREE.Color(h);
  const mix=(a,b,t)=>col(a).lerp(col(b),t);
  const shift=(p,u,a,v=up,b=0)=>p.clone().addScaledVector(u,a).addScaledVector(v,b);
  const parts=[];
  function batch(name,roughness,double=false,emissive=0) {
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness,
      side:double?THREE.DoubleSide:THREE.FrontSide,emissive});
    material.name=name;
    const obj={material,pos:[],rgb:[],index:[],uv:[],wind:[]};
    parts.push(obj);
    return obj;
  }
  const stem=batch('Jade green flowering scapes',.66);
  const sheath=batch('Split papery spathes and bulb sheaths',.91,true);
  const velvet=batch('Crimson recurved tepals',.58,true,0x250104);
  const silk=batch('Vermilion filaments and pollen',.46,false,0x200501);
  const buds=batch('Unopened carmine buds',.57);

  function vertex(obj,p,c,w,u,v) {
    obj.pos.push(p.x,p.y,p.z);
    obj.rgb.push(c.r,c.g,c.b);
    obj.uv.push(u,v);
    obj.wind.push(w);
    return obj.wind.length-1;
  }
  function strip(obj,a,b,closed) {
    for(let i=0;i<a.length-(closed?0:1);i++) {
      const j=(i+1)%a.length;
      obj.index.push(a[i],a[j],b[j],b[j],b[i],a[i]);
    }
  }
  function tube(obj,path,sides,ref=point(0,0,1),flute=0) {
    let last;
    for(let j=0;j<path.length;j++) {
      const [p,r,c,weight,flat=1]=path[j];
      const before=path[Math.max(0,j-1)][0],after=path[Math.min(j+1,path.length-1)][0];
      const tangent=after.clone().sub(before).normalize();
      if(Math.abs(tangent.dot(ref))>.986) ref=Math.abs(tangent.x)<.8?point(1,0,0):point(0,0,1);
      const x=tangent.clone().cross(ref).normalize();
      ref=x.clone().cross(tangent);
      const row=[];
      for(let i=0;i<sides;i++) {
        const a=tau*i/sides;
        const pillar=shift(p,x,r*sin(a),ref,r*cos(a)*flat);
        const k=.99+flute*cos(3*a)+.074*cos(a+.54);
        row.push(vertex(obj,pillar,c.clone().multiplyScalar(k),weight,i/sides,j/(path.length-1)));
      }
      if(last)strip(obj,last,row,true);
      else for(let k=2;k<sides;k++) obj.index.push(row[0],row[k],row[k-1]);
      last=row;
    }
    for(let k=2;k<sides;k++) obj.index.push(last[0],last[k-1],last[k]);
  }
  function paper(base,heading,len,hw,tilt,fall,basal=false,weight=.34) {
    const out=radial(heading),across=side(heading);
    const offset=random(-.09,.09);
    let last;
    for(let i=0;i<=6;i++) {
      const t=i/6,k=Math.sin(t*PI)**.8;
      const p=shift(base,out,len*(tilt*t**1.3+.036),up,len*(t-fall*t**2.4))
        .addScaledVector(across,len*offset*t*t);
      const w=hw*(.56*(1-t)+.61*k+.019);
      const color=basal ? mix(0x84502c,0xc8a75c,t):mix(0x74953a,0xce8542,t);
      const row=[-1,0,1].map(u=>{
        const q=shift(p,across,w*u,out,-u*u*w*.43);
        q.y+=u*w*.33*t;
        return vertex(sheath,q,color.clone().multiplyScalar(1-.24*u*u),weight+t*(basal?.036:.19),(u+1)/2,t);
      });
      if(last)strip(sheath,last,row,false);
      last=row;
    }
  }
  // A flattened scape with a warm, translucent neck and overlapping dry scales.
  function stalk(x,z,end,scale,curve) {
    const base=point(x,0,z),path=[];
    const mid1=point(x+curve,.307*end.y,z+.014);
    const mid2=end.clone().lerp(base,.26).add(point(curve,.015,-.033));
    const center=new THREE.CubicBezierCurve3(base,mid1,mid2,end);
    const sections=[[0,.0062,0x795035],[.039,.0066,0x7d7232],[.086,.0056,0x537435],
      [.18,.00518,0x377543],[.32,.00482,0x317047],[.42,.00473,0x3d7843],[.52,.00467,0x477f46],
      [.626,.00452,0x548941],[.73,.00431,0x62943c],[.82,.00428,0x749e43],
      [.91,.00426,0x82a342],[.977,.00418,0xa9b652],
      [.994,.0051,0x99aa40],[1,.0052,0x7c9032]];
    for(const [t,r,hex] of sections) {
      const p=center.getPoint(t);
      if(t===0)p.y=.001;
      path.push([p,r*scale,col(hex),.37*t**1.45,.9]);
    }
    tube(stem,path,9,radial(random(0,tau)),.15);
    for(let i=0;i<3;i++) {
      const a=i*tau/3+x*20;
      paper(shift(base,radial(a),.0049*scale),a,random(.023,.048)*scale,.006*scale,.099,.19,true,0);
    }
    for(let i=0;i<2;i++) {
      paper(shift(end,up,-.006),i*PI+curve*47,.043*scale,.0048*scale,.71,random(.84,1.58));
    }
    return end;
  }
  function pedicel(base,angle,len,lift,scale,isBud) {
    const out=radial(angle),across=side(angle);
    const p=shift(base,out,len*scale,up,lift*scale);
    const path=[
      [base,.00226*scale,col(0x669531),.37],
      [shift(base,out,len*.41*scale,up,lift*.47*scale),.00182*scale,col(0x9fac39),.413],
      [shift(base,out,len*.801*scale,up,lift*.84*scale),.00189*scale,col(0xdca447),.46],
      [p,.00327*scale,col(isBud?0xc56926:0xbb4424),.48]
    ];
    tube(stem,path,6,across,.104);
    return p;
  }
  function bud(base,a,scale,lift,open) {
    const out=radial(a),across=side(a);
    const p=pedicel(base,a,.011+.01*open,.016+.008*open,scale,true);
    const axis=shift(point(0,0,0),out,cos(lift),up,sin(lift));
    const reach=random(.044,.063)*scale;
    const profile=[[0,.0031,0xb26429],[.15,.0047,0xc52c1c],[.47,.0064,0xd92b1f],
      [.73,.0049,0xeb3b2c],[.92,.0021,0xf15330],[1,.0005,0xde3828]];
    const path=profile.map(([t,r,hex])=>[shift(p,axis,t*reach,up,.0065*sin(t*PI)),r*scale,col(hex),.48+.29*t,.77]);
    tube(buds,path,9,across,.33);
  }
  // A perianth curls back toward the ovary while each margin forms a softer wave.
  const sections=[
    [0,-.008,.001,.37],[.115,.002,.002,.61],[.214,.011,.005,.78],
    [.327,.018,.009,.9],[.429,.022,.016,1],[.541,.021,.024,1],
    [.635,.014,.031,.94],[.732,.005,.034,.83],[.826,-.005,.033,.64],
    [.93,-.015,.03,.39],[1,-.021,.024,.015]
  ];
  function petal(center,axis,across,normal,angle,scale,odd) {
    const out=normal.clone().multiplyScalar(cos(angle)).addScaledVector(across,sin(angle));
    const sweep=axis.clone().cross(out).normalize();
    const depth=scale*random(.89,1.13),reach=scale*random(.88,1.138);
    const width=scale*random(.00458,.00595)*(odd?.93:1);
    const phase=random(-PI,PI),turn=random(-.013,.013)*scale;
    const shade=random(.87,1.08);
    let last;
    for(let i=0;i<sections.length;i++){
      const [t,x,y,w]=sections[i];
      const centerline=shift(center,axis,x*depth,out,y*reach).addScaledVector(sweep,t**1.77*turn);
      const pitch=PI*t;
      const facing=axis.clone().multiplyScalar(sin(pitch)).addScaledVector(out,-cos(pitch));
      const color=t<.422 ? mix(0x720727,odd?0xe61917:0xc70e19,t/.422):
        mix(odd?0xe61917:0xc70e19,0xfc412d,(t-.422)/.578);
      const row=[-1,-.087,.16,1].map((u,j)=>{
        const ripple=sin(t*PI*7.9+phase+u*2.5);
        const r=width*w;
        const p=shift(centerline,sweep,r*u*(1+.155*ripple),facing,
          r*(u*u*(.38+.345*ripple)+u*.29*sin(t*4.1+phase)));
        const c=color.clone().multiplyScalar(shade*[.78,1.23,.93,.83][j]);
        if(j===1)c.lerp(col(0xff7450),.106*t);
        return vertex(velvet,p,c,.48+t*.391,(u+1)*.5,t);
      });
      if(last) strip(velvet,last,row,false);
      last=row;
    }
  }

  function filament(p,a,scale,index,tilt) {
    const style=index===6;
    const fraction=style?.022:(index-2.5)/2.5;
    const heading=a+fraction*random(.48,.67);
    const out=radial(heading),across=side(heading);
    const radius=scale*(style?.00093:random(.00078,.00097));
    const length=scale*(style?.079:random(.048,.067));
    const high=scale*(style?.077:random(.055,.072))*(.84+tilt*.54-.175*Math.abs(fraction));
    const bend=random(1.73,2.42);
    const path=[];
    for(let i=0;i<=8;i++) {
      const t=i/8;
      const pos=shift(p,out,length*sin(t*bend),up,high*(.29*t+.71*t*t));
      pos.addScaledVector(across,fraction*(.002+.007*t));
      const c=mix(0xbd1024,style?0xff8e43:0xff432c,t**.66);
      path.push([pos,(1-.26*t)*radius,c,.48+.52*t**1.18]);
    }
    tube(silk,path,3,across);
    const end=path.at(-1)[0];
    const long=scale*(style?.0013:random(.00227,.00319));
    const fat=scale*(style?.00092:.00139);
    const lateral=across.clone().addScaledVector(up,random(-.67,.67)).normalize();
    const pollen=style?0xff9462:random(0,1)>.34?0xf8be54:0xee8731;
    tube(silk,[
      [shift(end,lateral,-long,up,-fat*.28),fat*.31,col(0xc3561d),1],
      [shift(end,lateral,-long*.39),fat,col(pollen),1],
      [shift(end,lateral,long*.611),fat*.84,col(pollen),1],
      [shift(end,lateral,long,up,-fat*.37),fat*.32,col(0xffac3e),1]
    ],3,up);
  }
  function flower(base,a,tilt,scale,upright=false) {
    const out=radial(a),across=side(a);
    const p=pedicel(base,a,upright?.01:random(.025,.036),upright?.041:random(.017,.027),scale,false);
    const axis=out.clone().multiplyScalar(cos(tilt)).addScaledVector(up,sin(tilt));
    const normal=axis.clone().cross(across);
    const center=shift(p,axis,.011*scale);
    tube(buds,[[p,.0035*scale,col(0xbc4422),.48],
      [shift(p,axis,.005*scale),.0024*scale,col(0x98192a),.48],
      [center,.0035*scale,col(0xb41725),.48]],6,across);
    const spin=random(-.35,.35);
    for(let i=0;i<6;i++)petal(center,axis,across,normal,spin+i*PI/3,scale,i%2);
    for(let i=0;i<7;i++)filament(center,a,scale,i,tilt);
  }
  const crown=stalk(.007,-.024,point(-.001,.555,-.082),1,.034);
  for(let i=0;i<5;i++)flower(crown,.32+tau*i/5+random(-.105,.105),random(.19,.517),random(.97,1.116));
  bud(crown,2.18,.953,1.33,.641);
  const left=stalk(-.043,.008,point(-.158,.421,.051),.975,-.043);
  for(let i=0;i<4;i++)flower(left,-.447+tau*i/4+random(-.14,.14),random(.24,.46),random(.943,1.067));
  bud(left,1.964,1,.97,.77);
  const young=stalk(.042,.025,point(.154,.325,.083),.902,.028);
  flower(young,.239,.63,.921);
  flower(young,1.935,.397,1.048);
  bud(young,-1.155,.998,.969,.93);
  bud(young,-.323,.882,1.434,.81);
  bud(young,2.986,.984,1.156,.88);
  flower(left,3.81,.89,.876,true);
  flower(crown,4.78,1.07,.817,true);

  for(const part of parts){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(part.pos,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(part.rgb,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(part.uv,2));
    geometry.setAttribute('windWeight',new THREE.Float32BufferAttribute(part.wind,1));
    geometry.setIndex(part.index);
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,part.material);
    mesh.name=part.material.name;
    mesh.castShadow=mesh.receiveShadow=true;
    plant.add(mesh);
  }
  return plant;
}
