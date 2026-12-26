import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.50,.52,1];

// The whole picking is removable. Both states retain the woven basket and its floor.
export function setState(root,active){
  root.getObjectByName('Orchard cargo').visible=!active;
}

export function createProp(){
  const root=new THREE.Group(),cargo=new THREE.Group(),basket=new THREE.Group();
  root.name='Willow fruit hamper';
  basket.name='Bound willow basket';
  cargo.name='Orchard cargo';
  root.add(basket,cargo);
  const pi=Math.PI,tau=2*pi,V=THREE.Vector3,bins=new Map();
  const mat=(name,color,roughness=.74)=>
    new THREE.MeshStandardMaterial({name,color,roughness,vertexColors:true});
  const straw=mat('Peeled golden osier',0xb87c40);
  const heart=mat('Natural brown willow',0x784229);
  const pale=mat('Sun bleached split willow',0xd6a460);
  const red=mat('Red bark bindings',0x903e29);
  const skin=mat('Blushed orchard fruit',0xffffff,.44);
  const stem=mat('Russet apple twigs',0x63351b);
  const green=mat('Leaf blades',0x498039,.62);
  let seed=571153;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function append(m,p,n,uv,colors,idx){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(idx);
    if(n)g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    else g.computeVertexNormals();
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g);
  }
  // Elliptical splints, oriented by the local surface normal. Arc length UVs
  // keep the same fibre scale on the tall uprights and the bent willow hoops.
  function splint(m,path,normal,r,w,count,sides,tone=1){
    const p=[],n=[],uv=[],colors=[],idx=[];
    let d=0,prev;
    for(let i=0;i<=count;i++){
      const t=i/count,point=path(t),tangent=path(t+.0001).sub(path(t-.0001)).normalize();
      const b=normal(t);b.addScaledVector(tangent,-b.dot(tangent)).normalize();
      const c=tangent.clone().cross(b).normalize();
      if(prev)d+=point.distanceTo(prev);
      prev=point;
      const shade=tone*(.93+.12*rand());
      for(let j=0;j<=sides;j++){
        const a=j*tau/sides,x=Math.cos(a),y=Math.sin(a);
        const v=point.clone().addScaledVector(b,r*x).addScaledVector(c,w*y);
        const N=b.clone().multiplyScalar(x*w).addScaledVector(c,y*r).normalize();
        const tint=shade*(.95+.08*Math.cos(a+.7));
        p.push(...v.toArray());n.push(...N.toArray());
        uv.push(d*4,j/sides);colors.push(tint,tint,tint);
        if(i<count&&j<sides){
          const k=i*(sides+1)+j;
          idx.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1);
        }
      }
    }
    append(m,p,n,uv,colors,idx);
  }
  const Y=()=>new V(0,1,0),X=()=>new V(1,0,0);
  const outward=a=>new V(.68*Math.cos(a),0,Math.sin(a)).normalize();
  function wall(a,h,extra=0){
    const f=(h-.01)/.2,bulge=.006*Math.sin(f*pi);
    return new V((.214+.063*f+bulge)*Math.cos(a),h,(.143+.044*f+bulge)*Math.sin(a))
      .addScaledVector(outward(a),extra);
  }
  // Cross-plaited flat base, interleaved through the perimeter foot hoop.
  for(let i=-6;i<=6;i++){
    const x=.032*i,b=.142*Math.sqrt(1-((Math.abs(x)+.007)/.214)**2);
    splint(i%3?straw:pale,t=>{
      const z=b*(2*t-1);
      return new V(x,.014+.0035*Math.cos(pi*(z/.032+i)),z);
    },Y,.0035,.017,18,6,.84+rand()*.16);
  }
  for(let i=-4;i<=4;i++){
    const z=.032*i,b=.214*Math.sqrt(1-((Math.abs(z)+.006)/.144)**2);
    splint(straw,t=>{
      const x=b*(2*t-1);
      return new V(x,.014-.0035*Math.cos(pi*(x/.032+i)),z);
    },Y,.0035,.017,26,6,.8+rand()*.14);
  }
  splint(heart,t=>wall(tau*t,.011),Y,.011,.011,54,8);
  // Twenty-four stakes. Adjacent rows change phase at each one, so the strips
  // genuinely pass over and under each upright on the inside as well.
  const stakes=24,step=.0153;
  for(let i=0;i<stakes;i++){
    const a=i*tau/stakes;
    splint(i%3===0?heart:pale,t=>wall(a,.01+.2*t),()=>outward(a),
      .0058,.0086,6,7,.9+rand()*.15);
  }
  for(let i=0;i<12;i++){
    const h=.024+i*step;
    const m=i===1||i===9?red:i===2||i===10?pale:straw;
    splint(m,t=>{
      const a=tau*t,wave=Math.cos(pi*(t*stakes+i));
      return wall(a,h+.0007*Math.sin(a*4+i),.0101*wave);
    },t=>outward(t*tau),.0049,.0083,stakes*3,6,.92+rand()*.16);
  }
  // Double overbound rim, laid in opposite phases around a darker core.
  splint(heart,t=>wall(tau*t,.207),Y,.0105,.011,56,8);
  for(const phase of [0,pi]){
    splint(phase===0?pale:straw,t=>{
      const a=t*tau,spin=a*30+phase;
      return wall(a,.207,.008*Math.cos(spin)).add(new V(0,.008*Math.sin(spin),0));
    },t=>outward(t*tau),.0077,.0077,180,6);
  }
  // End loops are bound around a bent rod, with a wrapped central grip.
  for(const s of [-1,1]){
    const handle=t=>{
      const a=pi*t;
      return new V(s*(.241+.061*Math.sin(a)),.184+.115*Math.sin(a),.081*Math.cos(a));
    };
    splint(heart,handle,X,.014,.014,24,9);
    for(const side of [-1,1]){
      splint(straw,t=>handle(t).add(new V(.009*s*side,0,0)),X,.008,.008,24,6);
    }
    for(const a of [.066,.080,.094,.108,.26,.31,.36,.41,.46,.51,.56,.61,.66,.71,.892,.906,.920,.934]){
      const origin=handle(a),f=handle(a+.001).sub(handle(a-.001)).normalize();
      const up=f.clone().cross(X()).normalize(),right=up.clone().cross(f);
      const band=t=>origin.clone().addScaledVector(right,.017*Math.cos(tau*t)).addScaledVector(up,.014*Math.sin(tau*t));
      splint(a<.12||a>.88?red:pale,band,()=>f.clone(),a<.12||a>.88?.003:.0067,.0022,10,5);
    }
    for(const z of [-.081,.081]){
      const base=new V(.256*s,.211,z);
      splint(heart,t=>new V(s*(.226+.035*t),.121+.09*t,z),X,.010,.012,6,6);
      for(const q of [-.009,0,.009]){
        const loop=t=>base.clone().add(new V(.024*Math.cos(tau*t),.026*Math.sin(tau*t),q));
        splint(pale,loop,()=>new V(0,0,1),.0045,.0047,12,6);
      }
    }
  }

  // Each apple has a tapered blossom end, five soft lobes, a recessed stem,
  // and a sun-facing blush graduated over the cooler ground colour.
  const apples=[],varieties=[
    [0xec8d31,0xb91f1c],[0xdc6425,0x87201b],[0xdda13e,0xb32921],
    [0xa6b939,0x648035],[0xeac14e,0xc57021]
  ];
  function apple(x,y,z,r,layer,variety,leaf){
    const a=tau*rand(),turn=.56*(rand()-.5),tilt=.38*(rand()-.5);
    const center=new V(x,y,z),euler=new THREE.Euler(turn+(layer===2?z*4:0),a,tilt);
    const pos=(X,Y,Z)=>new V(X*r,Y*r,Z*r).applyEuler(euler).add(center);
    const [base,blush]=varieties[variety].map(k=>new THREE.Color(k));
    const p=[],n=[],uv=[],colors=[],idx=[];
    const slices=[8,10,16,16][layer],rings=[5,7,10,10][layer];
    function surface(t,q){
      const theta=t*pi,s=Math.sin(theta),c=Math.cos(theta),wave=Math.cos(5*q);
      const radius=s*(1+.102*c+.026*wave);
      const h=.96*c-.286*Math.exp(-20*t*t)+.145*Math.exp(-20*(1-t)**2)+.032*wave*s*c;
      return pos(radius*Math.cos(q),h,radius*Math.sin(q));
    }
    for(let j=0;j<=rings;j++){
      const t=j/rings;
      for(let i=0;i<=slices;i++){
        const q=tau*i/slices,b=.59+.41*Math.cos(q+.2);
        const c=base.clone().lerp(blush,Math.min(1,b+.18*Math.sin(3*t*pi)));
        c.multiplyScalar((layer<2?.75:1)*(.68+.33*Math.sin((t+.16)*pi))*(.96+rand()*.07));
        p.push(...surface(t,q).toArray());
        let N;
        if(j===0||j===rings)N=new V(0,j===0?1:-1,0).applyEuler(euler);
        else{
          const along=surface(t+.001,q).sub(surface(t-.001,q));
          const around=surface(t,q+.001).sub(surface(t,q-.001));
          N=around.cross(along).normalize();
        }
        n.push(...N.toArray());uv.push(i/slices,t);colors.push(c.r,c.g,c.b);
        if(j<rings&&i<slices){
          const k=j*(slices+1)+i;
          if(j>0)idx.push(k,k+1,k+slices+1);
          if(j<rings-1)idx.push(k+1,k+slices+2,k+slices+1);
        }
      }
    }
    append(skin,p,n,uv,colors,idx);
    apples.push({center,r});
    if(layer<2)return;
    splint(stem,t=>pos(.13*t*t,.64+(layer===2?.45:.55)*t,.026*t),()=>new V(1,0,0).applyEuler(euler),
      .0024,.0024,3,5);
    if(leaf){
      const P=[],C=[],U=[],I=[];
      for(let i=0;i<6;i++)for(let j=-1;j<=1;j++){
        const t=i/5,w=(.03+Math.sin(t*pi))*.31;
        const v=pos(-1.25*t+.085,1.066+.25*Math.sin(t*2.55)-Math.abs(j)*.07,t*.2+w*j);
        P.push(...v.toArray());U.push(t,(j+1)/2);
        C.push(j===0?1.58:.83,j===0?1.25:.80,.75);
        const k=i*3+j+1;
        if(i<5&&j<1)I.push(k,k+3,k+1,k+1,k+3,k+4);
      }
      append(green,P,null,U,C,I);green.side=THREE.DoubleSide;
    }
  }
  for(let layer=0;layer<=2;layer++)for(let row=-1;row<=1;row++){
    const count=(layer===1?5:4)-Math.abs(row);
    for(let k=0;k<count;k++){
      const x=(k-(count-1)*.5)*.094+(rand()-.5)*.005;
      const z=row*.082+(rand()-.5)*.005;
      const y=.065+layer*.078+(rand()-.5)*.006;
      const variety=layer===2?[2,0,3,0,4,1,2,1,3,0][row<0?k:row===0?k+3:k+7]:Math.floor(rand()*5);
      apple(x,y,z,.0468+.0019*rand(),layer,variety,layer===2&&(k+row*2===1||k+row*2===4));
    }
  }
  apple(-.092,.29,.024,.048,3,2,true);
  apple(.003,.291,-.023,.047,3,0,false);
  apple(.094,.289,.025,.046,3,3,true);
  // Darken the recesses between neighbouring pieces of fruit.
  bins.get(skin).forEach((geometry,i)=>{
    const {position,color}=geometry.attributes,P=new V();
    for(let k=0;k<position.count;k++){
      P.fromBufferAttribute(position,k);
      let amount=1;
      for(const [j,other] of apples.entries()){
        if(i===j)continue;
        const gap=P.distanceTo(other.center)-other.r;
        if(gap<.039)amount*=1-.61*Math.min(1,1-gap/.039)**2;
      }
      color.setXYZ(k,color.getX(k)*amount,color.getY(k)*amount,color.getZ(k)*amount);
    }
  });
  for(const [material,parts] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(parts),material);
    mesh.name=material.name;
    ([skin,stem,green].includes(material)?cargo:basket).add(mesh);
  }
  return root;
}
