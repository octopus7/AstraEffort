// 블루베리 관목 | fruiting lowbush blueberry. Dimensions in cm converted
// to metres when adding vertices. The basal canes share an unweighted crown.
import * as THREE from 'three';
export const view=[.257,.425,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Blueberry | lowbush in late summer';
  const {PI,sin,cos,abs,pow}=Math, TAU=2*PI;
  const V=(...a)=>new THREE.Vector3(...a),C=c=>new THREE.Color(c),Y=V(0,1,0);
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const move=(a,n,s)=>a.clone().addScaledVector(n,s);
  let seed=589112;
  const rand=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const range=(a,b)=>mix(a,b,rand());
  const layers=[];
  function layer(name,roughness,both=false){
    const g={pos:[],uv:[],indices:[],colors:[],weights:[],
      mat:new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,
        side:both?THREE.DoubleSide:THREE.FrontSide})};
    layers.push(g);return g;
  }
  const canes=layer('Warm brown canes and carmine pedicels',.78);
  const leaf=layer('Alternate blades | jade, chartreuse and russet',.57,true);
  const fruit=layer('Blueberry bloom | dusk indigo and powder blue',.525);
  function vert(g,p,c,w,u,v){
    const i=g.weights.length;
    g.pos.push(.01*p.x,.01*p.y,.01*p.z);
    g.colors.push(c.r,c.g,c.b);g.weights.push(clamp(w));g.uv.push(u,v);
    return i;
  }
  function join(g,A,B){
    for(let j=0;j<A.length;j++){
      const k=(j+1)%A.length;
      g.indices.push(A[j],A[k],B[k],A[j],B[k],B[j]);
    }
  }
  function fan(g,ring,i,flip=false){
    for(let j=0;j<ring.length;j++){
      const a=ring[j],b=ring[(j+1)%ring.length];
      g.indices.push(i,flip?b:a,flip?a:b);
    }
  }
  function plane(n){
    const a=(abs(n.y)<.91?Y:V(0,0,1)).clone().cross(n).normalize();
    return [a,n.clone().cross(a)];
  }
  const circle=(a,b,t)=>a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t));
  // Continuous branch weights are inherited by every petiole and pedicel.
  function shoot(points,r0,r1,w0,w1,from,to,count,n){
    const curve=new THREE.CatmullRomCurve3(points);
    const weight=t=>mix(w0,w1,t*(.64+.36*t));
    const frame=curve.computeFrenetFrames(count,false);
    let prev;
    for(let j=0;j<=count;j++){
      const row=[],t=j/count,p=curve.getPointAt(t);
      let u=frame.normals[j],v=frame.binormals[j];
      if(!j&&!w0){u=V(0,0,1);v=V(1,0,0);}
      const c=C(from).lerp(C(to),t);
      for(let k=0;k<n;k++){
        const a=TAU*k/n;
        const r=mix(r0,r1,t)*(1+.065*sin(a*3+t));
        const lit=c.clone().multiplyScalar(.91+.22*cos(a-.2)+.096*sin(3*a+.2*t));
        row.push(vert(canes,move(p,circle(u,v,a),r),lit,weight(t),k/n,t));
      }
      if(prev)join(canes,prev,row);
      else if(!w0)fan(canes,row,vert(canes,p,C(from),0,.5,.5),true);
      prev=row;
    }
    fan(canes,prev,vert(canes,points.at(-1),C(to),w1,.5,.5));
    return {pos:t=>curve.getPointAt(t),weight};
  }
  const fruitSites=[],clumps=[],foliage=[];
  // Bush architecture. Each row gives a basal bend, high fork, bearing node,
  // leafy extension, raceme direction, then the ends of lateral shoots.
  const plan=[
    [[-3,8,-1],[-5,19,-5],[-8,29.5,-5],[-6,35,-7],[-.25,-.36,1],
      [[-14,26,-9],[-1,29,-11],[-13,34,-4]]],
    [[2.7,6,-2],[6,15,-5],[12,25,-6],[16,32,-8],[.2,-.38,1],
      [[3,24,-11],[15,22,-13],[6,31,-7]]],
    [[-5,6,.8],[-12,13,1],[-19,21,1],[-24.5,25,-.8],[-.5,-.67,.83],
      [[-16,17,8],[-21,18,-8],[-18,28,0]]],
    [[4,5,1],[12,11,4],[20,19,4],[24,23,1],[.49,-.78,.79],
      [[14,17,-2],[15,21,9],[22,25,7]]],
    [[-1,7,3],[1,14,7],[1.3,23.5,9],[4.6,30.1,10],[-.12,-.62,.95],
      [[-7,19,10],[7,21,14],[-4,26,8]]],
    [[-3,4,5],[-8,9,10],[-9,14,16],[-13.5,20,16],[-.62,-.73,.86],
      [[-12,9,8],[-2,16,17],[-7,19,19]]],
    [[3,3.4,4],[8,8,10],[11,13,15],[17,16,19],[.53,-.61,1.1],
      [[3,11,16],[14,12,9],[10,18,17]]],
    [[.2,5,-5],[-3,11,-11],[-3,18,-17],[-6,23,-20],[.03,-.65,-1],
      [[-11,13,-11],[5,18,-16],[-1,24,-17]]]
  ];
  for(let j=0;j<plan.length;j++){
    const [bend,fork,node,tip,direction,sides]=plan[j];
    const start=V(bend[0],0,bend[2]).normalize().multiplyScalar(.83);
    const main=shoot([start,V(...bend),V(...fork),V(...node),V(...tip)],
      range(.39,.52),.065,0,.692,'#4a2c22','#a25937',9,6);
    // Find each control node in arc-length space so the truss meets the wood.
    let at=.75,min=Infinity;
    for(let i=52;i<=92;i++){
      const d=main.pos(i/100).distanceToSquared(V(...node));
      if(d<min){min=d;at=i/100;}
    }
    clumps.push([main.pos(at),main.weight(at),V(...direction).normalize(),j%3===0?7:6]);
    foliage.push([main,.375,10,Math.atan2(bend[0],bend[2]),j]);
    for(let i=0;i<sides.length;i++){
      const t=[.338,.514,.693][i]+range(-.028,.028);
      const origin=main.pos(t),end=V(...sides[i]),dir=end.clone().sub(origin).normalize();
      const bow=origin.clone().lerp(end,.54).add(V(range(-1.3,1.3),range(-1.8,-.3),range(-1,1)));
      const twig=shoot([origin,bow,end],.18,.047,main.weight(t),range(.637,.797),'#6f3926','#a56733',4,4);
      foliage.push([twig,.081,i===2?6:7,Math.atan2(dir.x,dir.z),j+i+1]);
      if((j===1&&i===1)||(j===2&&i===1)||(j===4&&i===1)){
        const down=j===4?V(.94,-.68,.61):V(j===2?-1:.9,-.49,-.92);
        clumps.push([twig.pos(.729),twig.weight(.729),down.normalize(),5]);
      }
    }
  }

  // The five sepals remain on each ripe fruit. Alternate points in the last
  // ring flare into the waxy star; a dark cup sinks into the berry underneath.
  function berry(p,axis,r,w,stage){
    const [a,b]=plane(axis),phase=range(0,TAU);
    const palette=[
      ['#11142d','#1c2254','#314688','#526ba8','#8293ba','#141835'],
      ['#31213b','#592543','#873462','#a25172','#c97f7d','#431c33'],
      ['#515329','#889743','#b4b75b','#d6ca7f','#ebc27b','#68502e']
    ][stage].map(C);
    const side=range(.78,1.097), hue=rand();
    let prev;
    const south=vert(fruit,move(p,axis,-r*.816),palette[0],w,.5,0);
    for(let i=0;i<5;i++){
      const row=[];
      for(let j=0;j<10;j++){
        const a0=TAU*j/10+phase,point=j%2===0;
        const radial=circle(a,b,a0);
        const rr=[.746,.999,.87,.501,point?.395:.236][i];
        const h=[-.602,-.044,.516,.736,point?.942:.794][i];
        const local=radial.multiplyScalar(rr).addScaledVector(axis,h);
        const color=palette[i===4?(point?4:5):i+1].clone();
        if(i>=1&&i<=3)color.lerp(palette[i],hue*.29);
        color.multiplyScalar(side*(.792+.297*local.y+.053*cos(a0+.83)));
        row.push(vert(fruit,move(p,local,r),color,w,j/10,(i+1)/6));
      }
      if(prev)join(fruit,prev,row);else fan(fruit,row,south,true);
      prev=row;
    }
    fan(fruit,prev,vert(fruit,move(p,axis,r*.643),palette[0],w,.5,1));
  }
  function stalk(a,b,r,w0,w1){
    const d=b.clone().sub(a).normalize(), [u,v]=plane(d);
    const h=[],t=[];
    for(let j=0;j<3;j++){
      const n=circle(u,v,j*TAU/3);
      h.push(vert(canes,move(a,n,r),C('#7b302b'),w0,j/3,0));
      t.push(vert(canes,move(b,n,.75*r),C('#bd6550'),w1,j/3,1));
    }
    join(canes,h,t);
  }
  for(let k=0;k<clumps.length;k++){
    const [base,w0,d,count]=clumps[k], [u,v]=plane(d);
    const phase=range(0,TAU),scale=range(.93,1.072);
    const start=move(base,d,2*scale).addScaledVector(Y,.53);
    const end=move(start,d,2.21*scale);
    shoot([base,start,end],.123,.077,w0,w0+.104,'#803425','#b75a40',3,4);
    for(let j=0;j<count;j++){
      const second=j>=3, tip=j===6, t=second?1:0;
      const a=phase+j*TAU/3+t*PI/3+range(-.081,.081);
      const n=circle(u,v,a);
      const node=second?end:start;
      const p=move(node,n,tip?.216:1.476*scale).addScaledVector(d,(tip?2.31:.36+range(-.137,.132))*scale);
      const axis=n.clone().multiplyScalar(tip?.31:1).addScaledVector(d,range(.36,.762)).addScaledVector(Y,-.148).normalize();
      const stage=!second&&j===0&&k%3===1?2:!second&&j===1&&k%2===1?1:0;
      const r=range(1.047,1.242)*scale*(stage===2?.79:stage===1?.91:1);
      const weight=w0+.072+t*.057;
      stalk(node,move(p,axis,-.57*r),.079,w0+.047+t*.057,weight);
      berry(p,axis,r,weight,stage);
      fruitSites.push(p);
    }
  }

  // Alternate, short-petioled leaves. Give the blades some space around the
  // fruit, yet let them overlap in projection from either side of the bush.
  function blade(o,w,angle,len,up,young,bronze,hue){
    const width=len*range(.234,.312), arch=range(.082,.222);
    let best=Infinity,dx,side,lift;
    for(let attempt=0;attempt<6;attempt++){
      const a=angle+[0,.58,-.69,1.32,-1.38,2.5][attempt];
      const rise=up+.108*attempt, d=V(sin(a),rise,cos(a)).normalize();
      const right=V(cos(a),0,-sin(a));
      const p0=move(o,d,len*.27),p1=move(o,d,len*.646),p2=move(o,d,len*.94);
      p0.y+=.75*arch*len;p1.y+=.885*arch*len;p2.y+=.22*arch*len;
      let penalty=0;
      for(const p of fruitSites){
        if(abs(p.x-o.x)>len+3||abs(p.z-o.z)>len+3)continue;
        penalty+=Math.max(0,3.15-p0.distanceToSquared(p))+
          Math.max(0,4.5-p1.distanceToSquared(p))+Math.max(0,2.75-p2.distanceToSquared(p));
      }
      if(penalty<best){best=penalty;dx=d;side=right;lift=d.clone().cross(right).normalize();}
      if(penalty===0)break;
    }
    if(best>2.55)return;
    const twist=range(-.634,.627), bend=range(-.159,.152), cup=range(.097,.262);
    const dark=bronze?C('#6e321f'):C('#193e32').lerp(C('#365c25'),hue);
    const light=bronze?C('#c0662b'):C('#256546').lerp(C('#628730'),hue);
    light.lerp(C('#9bb146'),young*.55*(bronze?0:1));
    const vein=light.clone().lerp(C('#dbc464'),.57);
    const endWeight=Math.min(1,w+.266+.11*young);
    const rib=[];
    let last;
    for(const [s,span] of [[0,0],[.238,.764],[.48,1],[.715,.808],[.894,.404],[1,0]]){
      const center=move(o,dx,len*s).addScaledVector(lift,arch*len*4*s*(1-s)).addScaledVector(side,bend*len*s*s);
      const crossed=side.clone().multiplyScalar(cos(twist*s)).addScaledVector(lift,sin(twist*s));
      const wing=dx.clone().cross(crossed).normalize();
      const weight=mix(w,endWeight,s);
      const c=dark.clone().lerp(light,clamp(.147+1.09*s));
      const middle=vert(leaf,center,c.clone().multiplyScalar(1.043),weight,.5,s);
      if(s<.81){
        const edge=move(center,wing,.014);
        const a=vert(leaf,move(edge,crossed,-.048*(1-s)),vein,weight,.48,s);
        const b=vert(leaf,move(edge,crossed,.048*(1-s)),vein,weight,.52,s);
        if(rib.length){
          const [p,q]=rib.at(-1);
          leaf.indices.push(p,a,b,p,b,q);
        }
        rib.push([a,b]);
      }
      const row=[middle,middle,middle];
      if(span>0)for(const sign of [-1,1]){
        const reach=span*width*(1+sign*(.05+.063*sin(7*s)));
        const p=move(center,crossed,sign*reach).addScaledVector(wing,reach*(cup+.056*cos(10*s+sign)));
        const cc=c.clone().multiplyScalar(sign<0?.83:1.123);
        row[sign+1]=vert(leaf,p,cc,weight,sign<0?0:1,s);
      }
      if(last)for(let j=0;j<2;j++){
        if(span>0)leaf.indices.push(last[j],row[j],row[j+1]);
        if(last[0]!==last[1])leaf.indices.push(last[j],row[j+1],last[j+1]);
      }
      last=row;
    }
  }
  for(const [twig,first,n,theta,variant] of foliage){
    const handed=rand()>.5?1:-1, hue=range(.081,.742);
    for(let j=0;j<n;j++){
      const t=mix(first,1,j/(n-1)),p=twig.pos(t);
      const a=theta+handed*(j%2===0?1:-1)*range(.82,1.65)+.33*sin(.872*j+variant);
      const young=clamp((t-.715)*3.49);
      const length=range(4.6,6.08)*(1-.243*young);
      const tilt=range(-.595,.42)+.325*t+.233*young;
      blade(p,twig.weight(t),a,length,tilt,young,(j===n-1&&variant%5===0)||rand()<.016,
        clamp(hue+range(-.195,.18)+.164*t));
    }
  }
  for(const [twig,first,n,theta,variant] of foliage){
    if(variant%3===0)continue;
    blade(twig.pos(.963),twig.weight(.963),theta+.092*variant,range(2.74,3.94),range(.4,1.37),.982,false,range(.35,.8));
  }
  for(const l of layers){
    const geo=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',l.pos,3],['color',l.colors,3],['uv',l.uv,2],['windWeight',l.weights,1]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    geo.setIndex(l.indices);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,l.mat);mesh.name=l.mat.name;root.add(mesh);
  }
  return root;
}
