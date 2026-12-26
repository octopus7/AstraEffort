import * as THREE from 'three';

export const view=[.31,.25,1];

// Typha, a small colony with older seed heads behind the new fans.
export function createProp(){
  const plant=new THREE.Group(),vec=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const Y=vec(0,1,0),X=vec(1,0,0),dir=a=>vec(Math.cos(a),0,Math.sin(a));
  const c=n=>new THREE.Color(n),mix=(a,b,t)=>a.clone().lerp(b,t);
  let key=2546981;
  function rand(a=0,b=1){
    key^=key<<13;key^=key>>>17;key^=key<<5;
    return a+(b-a)*(key>>>0)/4294967296;
  }
  class Surface {
    constructor(name,roughness=.89){this.name=name;this.roughness=roughness;this.v=[];this.c=[];this.t=[]}
    add(p,col){
      this.v.push(p.x,Math.max(0,p.y),p.z);this.c.push(col.r,col.g,col.b);return this.v.length/3-1;
    }
    face(a,b,d){this.t.push(a,b,d)}
    quad(a,b,d,e){this.face(a,b,d);this.face(a,d,e)}
    build(){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.v,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
      g.setIndex(this.t);g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:this.roughness,vertexColors:true});
      mat.name=this.name;
      const m=new THREE.Mesh(g,mat);m.name=this.name;plant.add(m);
    }
  }
  const leaf=new Surface('Waxed blue green leaf ribbons',.61),shaft=new Surface('Smooth bulrush stalks',.70);
  const husk=new Surface('Split bronze basal leaves'),velvet=new Surface('Cinnamon velvet flower spikes',1);
  const fibre=new Surface('Loose cattail down and chaff',.98);

  // Swept ribbed leaf with pale edges. The outside ranks arch over the fan.
  function strap(base,az,length,width,angle,curve,dry=false){
    const surf=dry?husk:leaf, f=dir(az), side=vec().crossVectors(Y,f);
    const dark=dry?c(0x81472b):c(0x27483a);
    const mid=dry?mix(c(0x9a5629),c(0xd4a556),rand()):mix(c(0x367565),c(0x789940),rand(-.08,1.1));
    const light=dry?c(0xebc681):mix(c(0x75b197),c(0xb5c65c),rand());
    const turn=rand(-1.36,1.36), bend=rand(-.14,.14);
    const hole=rand(), chopped=dry&&hole<.42;
    let o=base.clone(),prev;
    const cuts=dry?8:11;
    for(let j=0;j<=cuts;j++){
      const t=j/cuts;
      const pitch=s=>angle+curve*(.23*s+.77*s*s)+.048*Math.sin(s*6.28);
      const tangent=s=>Y.clone().multiplyScalar(Math.cos(pitch(s))).addScaledVector(f,Math.sin(pitch(s)))
        .addScaledVector(side,bend*s).addScaledVector(X,.078*s).normalize();
      if(j)o.addScaledVector(tangent(t-.5/cuts),length/cuts);
      const T=tangent(t);
      const W=vec().crossVectors(vec().crossVectors(T,side),T).normalize().applyAxisAngle(T,turn*t*t);
      const N=vec().crossVectors(T,W);
      const size=(1-.16*t-.83*t**5)*width*.5;
      const col=t<.46?mix(dark,mid,t/.46):mix(mid,light,((t-.46)/.54)**1.6);
      if(!dry&&hole<.25&&t>.83)col.lerp(c(0xddb35a),(t-.83)*4.6);
      if(j===cuts&&!chopped){
        const end=surf.add(o,col);
        for(let k=0;k<4;k++)surf.face(prev+k,end,prev+k+1);
        break;
      }
      const wid=chopped&&j>cuts-2?width*.21:size;
      const xx=[-1,-.81,0,.82,1],yy=[.14,.02,-.16,.02,.14],tone=[1.49,.96,.83,1.06,1.55];
      let index;
      for(let k=0;k<5;k++){
        const p=o.clone().addScaledVector(W,wid*xx[k]).addScaledVector(N,wid*yy[k]);
        if(chopped&&j===cuts)p.addScaledVector(T,rand(-.016,.012));
        const id=surf.add(p,col.clone().multiplyScalar(tone[k]));
        if(!k)index=id;
        else if(j)surf.quad(prev+k-1,id-1,id,prev+k);
      }
      prev=index;
    }
  }

  function rings(surf,centers,axis,n,velour=false){
    const u=vec(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u);
    let start,prev;
    for(let j=0;j<centers.length;j++){
      const [center,radius,col]=centers[j];
      let first;
      for(let k=0;k<n;k++){
        const a=k*2*Math.PI/n+(velour?rand(-.045,.045):0);
        const d=radius*(velour?rand(.974,1.029):1);
        const p=center.clone().addScaledVector(u,d*Math.cos(a)).addScaledVector(v,d*Math.sin(a));
        if(velour&&j>1&&j<centers.length-2)p.addScaledVector(axis,rand(-.003,.003));
        const id=surf.add(p,col.clone().multiplyScalar(velour?rand(.79,1.21):1));
        if(!k)first=id;
        if(j){
          const e=(k+1)%n;
          surf.quad(prev+k,prev+e,first+e,id);
        }
      }
      if(!j)start=first;prev=first;
    }
    for(let k=1;k<n-1;k++){
      surf.face(start,start+k+1,start+k);
      surf.face(prev,prev+k,prev+k+1);
    }
  }

  function flower(base,height,lean,depth,long,rad,age){
    const tilt=vec(lean,0,depth);
    const at=t=>base.clone().addScaledVector(Y,height*t).addScaledVector(tilt,t*(.67+.33*t));
    const axis=at(1).sub(at(.999)).normalize(), origin=at(1), along=t=>origin.clone().addScaledVector(axis,t);
    const dried=age===2;
    const stalk=[];
    for(let j=0;j<10;j++){
      const t=j/9;
      const col=t<.4?mix(c(0x4a5835),c(0x789747),t/.4):mix(c(0x789747),c(0xb0ad5b),(t-.4)/.6);
      if(dried)col.lerp(c(0xb37240),.52);
      stalk.push([at(t),.014*(1-.35*t),col]);
    }
    stalk.push([along(.01),.0125,c(0xab8c4a)]);
    rings(shaft,stalk,Y,9);
    const low=c(0x452019),brown=mix(c(0x632a19),c(0x914227),rand()),top=mix(c(0x934421),c(0xc57a3b),rand());
    if(dried){brown.lerp(c(0xab764f),.67);top.lerp(c(0xddb477),.68)}
    const cap=[[along(-.003),rad*.35,low],[along(.002),rad*.70,low],
      [along(.011),rad*.91,mix(low,brown,.4)]];
    for(let j=0;j<=20;j++){
      const t=j/20;
      const col=t<.32?mix(low,brown,.62+t):mix(brown,top,.58*(t-.32));
      const rr=rad*(1+.043*Math.sin(4*t+.21)-.035*t);
      cap.push([along(.019+(long-.039)*t),rr,col]);
    }
    cap.push([along(long-.01),rad*.91,mix(brown,top,.56)],
        [along(long-.003),rad*.72,top],[along(long+.001),rad*.39,top]);
    rings(velvet,cap,axis,19,true);
    const spikeLen=age===0?rand(.117,.178):rand(.05,.119);
    const ochre=c(0xcb9852);
    rings(husk,[[along(long),.0058,c(0x804120)],[along(long+.012),.0043,ochre],
      [along(long+spikeLen*.76),.0033,c(0x9b6133)],[along(long+spikeLen),.0016,c(0xe2bc70)]],axis,6);
    if(age===0){
      const pollen=[];
      for(const [t,s] of [[.09,.2],[.13,.81],[.2,1],[.42,.93],[.61,.85],[.81,.56],[.91,.15]])
        pollen.push([along(long+t*spikeLen),rad*.35*s,mix(ochre,c(0xf6d28b),t)]);
      rings(fibre,pollen,axis,9,true);
    }
    // Tufts follow the skin. A broken old spike shows pale seed silk.
    const u=vec(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u);
    for(let j=0;j<(dried?225:111);j++){
      const t=rand(.06,.945),a=rand(0,Math.PI*2);
      const normal=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
      const w=axis.clone().cross(normal);
      const tuft=dried&&Math.sin(t*14+a*1.6)+Math.sin(t*9-a*2)>-.15;
      const o=along(t*long).addScaledVector(normal,rad*(1+.043*Math.sin(4*t+.21)-.035*t)-.002);
      const tip=o.clone().addScaledVector(normal,tuft?rand(.008,.025):rand(.003,.005))
        .addScaledVector(axis,tuft?rand(-.004,.027):rand(-.003,.008));
      const size=tuft?rand(.007,.014):rand(.0011,.0022);
      const hue=tuft?mix(c(0xd6ac77),c(0xffebc3),rand()):mix(brown,top,rand());
      const q=fibre.add(o.clone().addScaledVector(w,-size),hue);
      fibre.add(o.clone().addScaledVector(w,size),hue);
      fibre.add(o.clone().addScaledVector(axis,size*1.2).addScaledVector(normal,.003),hue);
      fibre.add(tip,hue.clone().multiplyScalar(1.23));
      fibre.face(q,q+1,q+3);fibre.face(q+1,q+2,q+3);fibre.face(q+2,q,q+3);
    }
  }
  // Each fan is nearly planar near the crown. Alternate the fan direction.
  function fan(x,z,az,height,count){
    const center=vec(x,0,z);
    for(let j=0;j<count;j++){
      const t=(j+.45)/count,s=j%2?-1:1;
      const a=az+(s<0?Math.PI:0)+rand(-.46,.46);
      const base=center.clone().addScaledVector(dir(a),.051*t);
      const len=height*rand(.82,1.04)*(1-.42*t*t);
      strap(base,a,len,rand(.038,.062),rand(.0,.095)+t*.25,rand(.09,.39)+2.04*t**2.6);
    }
    for(let j=0;j<4;j++){
      const a=az+j*1.95;
      strap(center.clone().addScaledVector(dir(a),.034),a,rand(.26,.62),rand(.027,.05),rand(.11,.67),rand(1.39,2.66),true);
    }
  }
  const flowers=[
    [-.49,-.05,1.01,-.203,.016,.251,.034,1],[-.345,-.21,1.31,-.196,-.041,.308,.039,2],
    [-.06,-.13,1.53,-.045,-.078,.346,.041,1],[.32,-.22,1.31,.198,-.024,.297,.038,0],
    [.53,.016,1.04,.234,.017,.242,.034,1],[-.22,.21,1.10,.047,.089,.292,.039,0],
    [.16,.14,1.25,.093,.118,.321,.043,1],[.37,.26,.86,.121,.127,.235,.032,1]
  ];
  for(const [x,z,h,dx,dz,l,w,age] of flowers)flower(vec(x,0,z),h,dx,dz,l,w,age);
  for(const [x,z,h] of flowers)fan(x,z,rand(0,Math.PI),h*rand(.91,1.07),10);
  for(const data of [[-.52,.16,.3,.77,8],[.055,.31,.81,.66,8],[.63,-.17,1.74,.85,7],
      [.014,-.34,.22,1.14,7],[-.105,.025,1.21,1.04,9]])fan(...data);
  [leaf,shaft,husk,velvet,fibre].forEach(b=>b.build());
  return plant;
}
