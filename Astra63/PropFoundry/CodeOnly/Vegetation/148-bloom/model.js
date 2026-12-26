import * as THREE from 'three';

// 산나리. The soil line passes through the origin. One perennial, two open
// flowers and one young flower, sized for a naturally staggered meadow.
export const view = [0.25,0.16,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='산나리';
  const V=THREE.Vector3, vec=(x,y,z)=>new V(x,y,z),c=h=>new THREE.Color(h);
  const {sin,cos,PI}=Math, tau=2*PI, up=vec(0,1,0);
  let seed=124864;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const layers=[];
  function layer(name,roughness=.68){
    const mat=new THREE.MeshStandardMaterial({name,roughness,side:THREE.DoubleSide,vertexColors:true});
    const d={mat,p:[],uv:[],col:[],i:[]}; layers.push(d);return d;
  }
  const foliage=layer('Wild lily leaves and stems',.58);
  const petals=layer('Vermilion recurved tepals');
  const heart=layer('Saffron filaments and rust pollen',.78);
  function vertex(d,pos,u,v,color){
    d.p.push(...pos.toArray());d.uv.push(u,v);d.col.push(...color.toArray());
  }
  function grid(d,n,m,f){
    const first=d.p.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const u=i/n,v=j/m, [pos,color]=f(u,v,i,j);
      vertex(d,pos,u,v,color);
      if(i<n&&j<m){
        const k=first+j*(n+1)+i;
        d.i.push(k,k+1,k+n+1, k+n+1,k+1,k+n+2);
      }
    }
  }
  function rod(d,points,radii,colors,n=6){
    const axis=points.at(-1).clone().sub(points[0]).normalize();
    let right=axis.clone().cross(Math.abs(axis.x)<.87?vec(1,0,0):up).normalize();
    const frames=points.map((p,j)=>{
      const a=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(j-1,0)]).normalize();
      const f=a.clone().cross(right).normalize();
      right=f.clone().cross(a).normalize();
      return [right,f];
    });
    grid(d,n,points.length-1,(u,v,i,j)=>{
      const [r,b]=frames[j],w=radii[j];
      return [points[j].clone().addScaledVector(r,w*cos(tau*u)).addScaledVector(b,w*sin(tau*u)),c(colors[j]).multiplyScalar(.92+.09*cos(tau*u))];
    });
  }
  const stemAt=h=>vec(.028*sin(6.5*h)*sin(4.15*h),h,-.024*sin(4.7*h));
  const samples=Array.from({length:14},(_,j)=>j*.045);
  rod(foliage,samples.map(stemAt),samples.map(h=>.0059-.004*h),
    samples.map(h=>h<.07?0x753c26:h<.15?0x806038:h<.4?0x537533:0x78a731),8);

  function leaf(root,angle,length,width,rise,sag,twist){
    const along=vec(sin(angle),0,cos(angle)),across=vec(cos(angle),0,-sin(angle));
    const sway=(random()-.5)*.39;
    const dark=c(0x195134),light=c(0x83ad30);
    grid(foliage,4,8,(u,t,i)=>{
      const s=u*2-1, w=width*(.016+sin(t*PI)**.69)*(1.07-.16*t),roll=twist*t;
      const mid=root.clone().addScaledVector(along,length*(t-.105*t*t))
        .addScaledVector(across,length*sway*t*t)
        .addScaledVector(up,length*(rise*t-sag*t*t*t));
      mid.addScaledVector(across,s*w*cos(roll)).addScaledVector(up,s*w*sin(roll)+s*s*w*.285);
      const color=dark.clone().lerp(light,.06+.68*t+.13*s+.075*sin(4*t));
      if(i===2)color.lerp(c(0xb6ce44),.38);
      if(i===4||i===0) color.lerp(c(0xbee45f),.07);
      return [mid,color.multiplyScalar(.65+.35*Math.min(1,5*t))];
    });
  }
  for(let i=0;i<23;i++){
    const t=i/22,h=.029+i*.0233,angle=i*2.399+.47;
    const length=(.16+.052*sin(t*PI)-.072*t)*(.87+.24*random());
    leaf(stemAt(h),angle,length,length*(.086+.046*random()),.61+.48*t+.26*random(),.71+.27*random()-.53*t-(i===0?.24:0),.86*(random()-.5));
    if(i>6&&i%3===0){
      const p=stemAt(h).add(vec(.005*sin(angle),.002,.005*cos(angle)));
      rod(foliage,[p,p.clone().addScaledVector(up,.006),p.clone().addScaledVector(up,.013)],
        [.002,.006,.00015],[0x643d23,0x492433,0xa55927],6);
    }
  }
  // Interpolate a point on the actual tessellated tepal for each painted spot.
  function dot(surface,x,y,rx,ry){
    const k=petals.p.length/3;
    for(let i=0;i<6;i++){
      const a=tau*i/6;
      const u=x+rx*cos(a),v=y+ry*sin(a);
      const X=u*6,Y=v*14,U=Math.floor(X),V=Math.floor(Y);
      const du=X-U,dv=Y-V,second=du+dv>1;
      const corner=surface[V+(second?1:0)][U+(second?1:0)];
      const b=surface[V][U+1], d=surface[V+1][U];
      const p=corner.p.clone().multiplyScalar(Math.abs(1-du-dv))
        .addScaledVector(b.p,second?1-dv:du)
        .addScaledVector(d.p,second?1-du:dv)
        .addScaledVector(corner.out,.00037);
      vertex(petals,p,u,v,c(i<3?0x7c2021:0x561922));
    }
    for(let i=1;i<5;i++)petals.i.push(k,k+i,k+i+1);
  }
  function flower(base,axis,size,turn){
    axis.normalize();
    const right=up.clone().cross(axis).normalize(),vertical=axis.clone().cross(right).normalize();
    const radial=a=>right.clone().multiplyScalar(cos(a)).addScaledVector(vertical,sin(a));
    const at=(a,r,z)=>base.clone().addScaledVector(radial(a),size*r).addScaledVector(axis,z*size);
    const R=[.003,.008,.016,.026,.039,.052,.065,.078,.088,.095,.098,.097,.092,.081,.067];
    const Z=[0,.015,.031,.045,.057,.065,.071,.074,.074,.071,.064,.052,.037,.022,.013];
    for(let k=0;k<6;k++){
      const a=tau*k/6+turn, length=.945+.106*random(),tilt=(random()-.53)*.022;
      const surface=Array.from({length:15},()=>[]);
      grid(petals,6,14,(u,t,i,j)=>{
        const theta=a+.05*sin(PI*t+k)+t*t*.077;
        const s=2*u-1,w=(k%2?.026:.037)*(.014+sin(PI*t)**1.03)*(.92+.16*sin(t*PI));
        const fold=w*(.225*s*s+.1*sin(13*t+a)*s+.068*(i===3));
        const z=Z[j]+fold+tilt*t+(k%2?-.003:.003);
        const p=at(theta,R[j]*length,z).addScaledVector(radial(theta+PI/2),w*s*size);
        const dr=R[Math.min(14,j+1)]-R[Math.max(j-1,0)],dz=Z[Math.min(14,j+1)]-Z[Math.max(0,j-1)];
        const out=axis.clone().multiplyScalar(dr).addScaledVector(radial(theta),-dz).normalize();
        surface[j].push({p,out});
        const color=c(0xffd245).lerp(c(0xff6710),Math.min(1,t*2));
        color.lerp(c(0xcd2224),Math.min(.96,Math.pow(t,2.35)*.93+.34*s*s));
        if(i===3)color.lerp(c(0xffcb38),.42*(1-t));
        if(j===0)color.set(0x789125);
        return [p,color.multiplyScalar(.87+.11*sin(t*PI)+.06*cos(a))];
      });
      for(let n=0;n<12;n++){
        const f=random(), x=.5+(.37+.23*f)*(random()-.5)*1.29;
        dot(surface,x,.21+.44*f,.016+.024*random(),.006+.011*random());
      }
    }
    for(let k=0;k<=6;k++){
      const a=tau*k/6+turn+.28, central=k===6,len=central?.157:.117+.023*random();
      const path=Array.from({length:6},(_,j)=>{
        const t=j/5,w=central?.006:.035;
        return at(a,w*(.09+1.02*t*t),t*len).addScaledVector(up,.012*size*t*t*t);
      });
      rod(heart,path,[.002,.0021,.0019,.00165,.0014,.00132],[0xdca52b,0xffda53,0xffcc32,0xfcaf26,0xf0892b,0xd96420],5);
      const p=path[5],half=central?.004:.0106;
      const dir=radial(a+PI/2).multiplyScalar(.91).addScaledVector(axis,.4).normalize();
      rod(heart,[-1,-.7,.26,.85,1].map(t=>p.clone().addScaledVector(dir,t*half).addScaledVector(axis,-.003*t*t)),
        [.0003,.0034,.0039,.0027,.0003],central?[0xbb6919,0xb8871c,0xdcb426,0x987c1b,0xa7751c]:[0x8d3020,0x6b1720,0x952717,0xc15b10,0x70221d],5);
    }
  }
  const b1=vec(.105,.536,.032),b2=vec(-.106,.658,-.01);
  const n1=vec(.44,-.215,1),n2=vec(-.59,-.248,.89);
  for(const [b,n,h] of [[b1,n1,.38],[b2,n2,.5265]]){
    const start=stemAt(h),v=b.x;
    const curve=new THREE.CubicBezierCurve3(start,vec(v*.74,h+.133,-.051),b.clone().addScaledVector(n,-.069).addScaledVector(up,.02),b);
    const path=curve.getPoints(10);
    rod(foliage,path,path.map((_,j)=>.0041+(j===10?.003:0)),path.map((_,j)=>j<7?0x649333:0x97ba31));
    leaf(path[3],v>0?1.14:4.72,.087,.0095,1.21,.46,.38);
  }
  flower(b1,n1,1,.28);
  flower(b2,n2,.91,-.21);

  const start=stemAt(.585),bud=vec(.024,.702,-.068),dir=vec(.56,.805,-.21).normalize();
  const neck=new THREE.CatmullRomCurve3([start,vec(.002,.643,-.046),bud.clone().addScaledVector(dir,-.026),bud]).getPoints(7);
  rod(foliage,neck,neck.map(()=>.0034),neck.map(()=>0x7ba431));
  leaf(neck[2],1.92,.092,.01,.89,.335,.15);
  const x=dir.clone().cross(up).normalize(),z=dir.clone().cross(x);
  const radii=[.0035,.011,.016,.019,.0198,.018,.014,.009,.0002];
  grid(petals,24,8,(u,t,i,j)=>{
    const a=u*tau+.34*t,r=radii[j]*(i%4===0?.86:1);
    const p=bud.clone().addScaledVector(dir,.115*t).addScaledVector(x,r*cos(a)).addScaledVector(z,r*sin(a)).addScaledVector(up,-.016*t*t);
    const color=c(0x779c20).lerp(c(0xffaf21),Math.min(1,t*1.34)).lerp(c(0xfc5617),t**2);
    if(i%4===0)color.lerp(c(0x728326),.53);
    return [p,color];
  });
  for(const d of layers){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(d.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(d.uv,2));
    g.setIndex(d.i);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,d.mat);mesh.name=d.mat.name;group.add(mesh);
  }
  return group;
}
