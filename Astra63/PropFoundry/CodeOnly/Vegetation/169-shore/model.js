import * as THREE from 'three';

// 습지 골풀 — soft rush. Plant the centre of the crown at the mud line, Y=0.
// The brown flower heads sit on lateral forks; the green stem continues above.
export const view = [.38,.28,1];

export function createProp() {
  const plant=new THREE.Group();
  plant.name='습지 골풀';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const {sin,cos,PI,pow}=Math;
  const ray=(a,r=1,y=0)=>V(sin(a)*r,y,cos(a)*r);
  const shift=(p,d,r)=>p.clone().addScaledVector(d,r);
  const sub=(p,q)=>p.clone().sub(q);
  const mix=(a,b,k)=>a.clone().lerp(b,k);
  const c=(v,k=1)=>(v.isColor?v.clone():new THREE.Color(v)).multiplyScalar(k);
  const yAxis=V(0,1,0);
  let seed=1221169;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const bunches=[];
  function make(name,roughness){
    const batch={name,roughness,position:[],normal:[],uv:[],color:[],index:[]};
    bunches.push(batch);
    return batch;
  }
  const green=make('Rush • waxy round culms',.54);
  const husk=make('Sun-dried sheaths and straw',.78);
  const fruit=make('Chestnut capsules and gold glumes',.68);

  // The axes follow the shoot. One shared row of vertices per section keeps
  // even thin, curved rushes smooth when repeated along a bank.
  function shoot(b,points,radii,colors,n,phase=0,flatness=1){
    const first=b.position.length/3;
    let axis=ray(phase);
    for(let i=0;i<points.length;i++){
      const d=sub(points[Math.min(points.length-1,i+1)],points[Math.max(i-1,0)]).normalize();
      if(Math.abs(axis.dot(d))>.985) axis=ray(phase+1.57);
      const v=d.clone().cross(axis).normalize();
      const u=v.clone().cross(d).normalize();
      axis=u;
      const end=radii[i]===0;
      const start=b.position.length/3;
      for(let j=0;j<(end?1:n);j++){
        const a=2*PI*j/n;
        const p=shift(shift(points[i],u,cos(a)*radii[i]),v,sin(a)*radii[i]*flatness);
        if(points[i].y===0) p.y=0;
        const N=end?d:shift(u.clone().multiplyScalar(cos(a)),v,sin(a)/flatness).normalize();
        const k=.92+.10*cos(a+.5)+.032*sin(2*a+phase);
        b.position.push(p.x,p.y,p.z);
        b.normal.push(N.x,N.y,N.z);
        b.uv.push(j/n,i/(points.length-1));
        b.color.push(colors[i].r*k,colors[i].g*k,colors[i].b*k);
        if(i){
          const next=(j+1)%n;
          if(!end) b.index.push(start-n+j,start-n+next,start+j,start+j,start-n+next,start+next);
        }
      }
      if(end) for(let j=0;j<n;j++) b.index.push(start-n+j,start-n+(j+1)%n,start);
    }
    if(points[0].y===0) for(let j=2;j<n;j++) b.index.push(first,first+j,first+j-1);
  }
  const pedicel=(a,b,r)=>shoot(husk,[a,b],[r,r*.60],[c(0x996229),c(0xd6a448)],3,.36);
  function capsule(p,d,r,light){
    const tip=shift(p,d,r*3.65);
    const warm=c(light?0xd39848:0x98522c,1.03+rand()*.24);
    shoot(fruit,[p,mix(p,tip,.39),mix(p,tip,.71),tip],[r*.34,r,r*.88,0],
      [c(0x743622),warm,c(light?0xffc55e:0xaa6031),c(0xffdf86)],3,rand()*PI,.94);
  }
  function head(p,a,scale){
    const dir=ray(a),side=ray(a+PI/2);
    const joint=shift(shift(p,dir,.013*scale),yAxis,.011*scale);
    pedicel(p,joint,.0022*scale);
    // A compressed, uneven umbel, with one longer arching pedicel.
    for(let k=0;k<5;k++){
      const offset=(k-2)/2, dist=scale*(k===2?.047:.015+rand()*.023);
      const tip=shift(shift(shift(joint,dir,dist),side,offset*.031*scale),yAxis,
        scale*(k===1?.044:k===3?.006:.012+rand()*.022));
      pedicel(joint,tip,scale*(k===2?.00165:.0013));
      const axis=sub(tip,joint).normalize();
      for(let j=0;j<(k===2?4:3);j++){
        const d=shift(shift(axis,side,(j-1)*.84),yAxis,.4+rand()*.95).normalize();
        if(j===3) d.copy(shift(axis,yAxis,-.28).normalize());
        const q=shift(tip,d,scale*(j===1?.010:.004));
        pedicel(tip,q,.0011*scale);
        capsule(q,d,scale*(.0034+.0022*rand()),rand()<.42);
      }
    }
  }

  const palette=[0x6f9a3c,0x528c3a,0x539549,0x5f9a43,0x789e37,0x8ba437,0x468944];
  const headed=new Set([2,7,11,16,20,24,28,33,36,43]);
  const count=61;
  for(let i=0;i<count;i++){
    const a=2.399963*i+.23*rand(), f=Math.sqrt((i+.45)/count);
    const a2=a+.61*(rand()-.5);
    const h=(.92-.42*pow(f,2.3))*(.80+.25*rand());
    const tilt=.025+f*f*(.16+.125*rand()), out=ray(a2), across=ray(a+1.57);
    const base=ray(a,.072*f,0);
    const curve=rand()-.50, phase=rand()*6;
    const stem=t=>{
      const p=shift(shift(base,out,tilt*(.16*t+.84*t*t)),across,
         (.086*curve*sin(t*PI)+.013*sin(t*5+phase)*t));
      p.x+=.054*t*t*t;
      p.z-=.024*t*t;
      p.y=h*t;
      return p;
    };
    const radius=.0046+.0027*rand()+(headed.has(i)?.001:0);
    const leaf=c(palette[Math.floor(rand()*palette.length)],.79+.32*rand());
    const dry=rand()<.105 && !headed.has(i);
    const tip=dry?c(0xe7b457):mix(leaf,c(0xd7d655),rand()*.64+.18);
    const lit=dry?c(0xae762e):leaf;
    const ts=[0,.115,.275,.55,.765,.932,1];
    shoot(dry?husk:green,ts.map(stem),[1.05,1,.99,.91,.75,.51,0].map(k=>k*radius),
      [c(0x5a3d21),c(0x536427),c(lit,.60),lit,c(lit,1.12),tip,c(dry?0x93502c:0xe5d763)],5,a);
    if(headed.has(i)){
      const t=.766+rand()*.066;
      head(stem(t),i%2===0?1.67+.91*(rand()-.5):-1.32+.93*(rand()-.5),.84+rand()*.22);
    }
    if(i>=18){
      // Russet leaf sheaths are closed at the base and split at the tip.
      const len=.099+.125*rand();
      const p=stem(len*.78), q=shift(stem(len),out,radius*1.25);
      shoot(husk,[base,stem(len*.40),p,q],[radius*1.35,radius*1.29,radius*1.09,0],
        [c(0x693623),c(0x945024),c(0xc58e39),c(0xf3cc66)],5,a);
    }
    if(i>40 && i%2){
      const r=rand(), t=rand()*.22+.22;
      if(i===49 || i===57) continue;
      const p=stem(.04), q=shift(stem(t+.09),out,.039);
      const bend=shift(shift(q,out,.066+.051*r),yAxis,.058);
      const end=shift(shift(bend,out,.056),yAxis,-.110-.070*r);
      const curve=[0,.21,.4,.56,.7,.85,1].map(u=>{
        const lo=mix(p,q,u),mid=mix(q,bend,u),hi=mix(bend,end,u);
        return mix(mix(lo,mid,u),mix(mid,hi,u),u);
      });
      const olive=i%3===0;
      shoot(husk,curve,[.005,.008,.011,.010,.008,.004,0],
        [c(0x89502d),c(0xa9702b),c(olive?0x9ca437:0xc08c33),c(olive?0xacb03d:0xdaa445),
         c(olive?0xc2c34f:0xe8be5b),c(0xc4923e),c(0x89502d)],4,a+PI/2,.29);
    }
  }

  for(const b of bunches){
    const g=new THREE.BufferGeometry();
    for(const attr of ['position','normal','uv','color'])
      g.setAttribute(attr,new THREE.Float32BufferAttribute(b[attr],attr==='uv'?2:3));
    g.setIndex(b.index);
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.roughness});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=b.name; mesh.castShadow=mesh.receiveShadow=true;
    plant.add(mesh);
  }
  return plant;
}
