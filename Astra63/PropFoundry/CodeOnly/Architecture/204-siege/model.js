import * as THREE from 'three';

// 도개교 상판. 4 m gate leaf (4.151 m clear across the hinge pins).
// 3.16 m riding surface, top Y 0.455 m. Allow 5.14 m deep when lowered.
// Set into a bridge rebate with the abutment at -Z. If rigged, rotate
// around the local X line through (0, .302, -2.463), free end +Z.
export const view=[.76,1.14,1];

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const tau=Math.PI*2;
const lerp=(a,b,t)=>a.clone().lerp(b,t);

function surface(group,name,roughness,metalness=0,doubles=false){
  const pos=[],rgb=[],indices=[],uv=[];
  return {
    vert(v,c,s=0,t=0){
      pos.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);uv.push(s,t);
      return pos.length/3-1;
    },
    tri(a,b,c){indices.push(a,b,c);},
    bridge(a,b){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        indices.push(a[i],b[i],a[j],a[j],b[i],b[j]);
      }
    },
    finish(){
      const g=new THREE.BufferGeometry();
      for(const [k,a,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
      g.setIndex(indices);g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,side:doubles?THREE.DoubleSide:THREE.FrontSide});
      const m=new THREE.Mesh(g,mat);m.name=name;group.add(m);
    }
  };
}

export function createProp(){
  const group=new THREE.Group();
  group.name='도개교 상판';
  let seed=785231;
  const rnd=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const rand=(a,b)=>a+rnd()*(b-a);
  const timber=surface(group,'Oiled oak • hewn beams and treads',.72);
  const grain=surface(group,'Oak • rays, knots and splits',.8,0,true);
  const iron=surface(group,'Blue-black forged iron • rubbed edges',.47,.58);
  const brass=surface(group,'Weathered brass pins & bearing bushes',.37,.68);
  const steel=C(0x435865), bright=C(0x6a8289), black=C(0x263540), gold=C(0xd19850);
  const heart=C(0x633721), chestnut=C(0x884c27);
  const up=V(0,1,0), right=V(1,0,0), front=V(0,0,1);
  // Sculpted arrises, with a narrow highlight and independent horizontal shading.
  function block(mat,x,y,z,l,h,w,b,c,angle=0){
    const cs=Math.cos(angle),sn=Math.sin(angle);
    const vertex=(u,v,t)=>V(x+cs*u-sn*t,y+v,z+sn*u+cs*t);
    const L=l/2,H=h/2,W=w/2;
    const chamfer=Math.min(b*1.53,W*.33,L*.33);
    const profile=[[ -1,-1,0,1 ],[-1,-1,1,0],[1,-1,1,0],[1,-1,0,1],[1,1,0,1],[1,1,1,0],[-1,1,1,0],[-1,1,0,1]];
    const wood=mat===timber;
    const cornerLights=profile.map(()=>rand(.93,1.055));
    const plane=(v,inset,lit)=>profile.map(([sx,sz,dx,dz],i)=>{
      const u=sx*(L-inset-dx*(chamfer-inset*.6)),t=sz*(W-inset-dz*(chamfer-inset*.6));
      const col=c.clone().multiplyScalar(lit*cornerLights[i]);
      return mat.vert(vertex(u,v,t),col,u/l+.5,t/w+.5);
    });
    const layer=[
      plane(-H,b,.55),plane(-H+b,0,.65),plane(H-b,0,.88),
      plane(H-b*.32,b*.26,wood?1.14:1.36),plane(H,b,wood?1.04:1.19)
    ];
    for(let i=1;i<layer.length;i++)mat.bridge(layer[i-1],layer[i]);
    // Separate cap normals keep the broad wooden planes flat.
    for(const side of [-1,1]){
      const rim=plane(side*H,b,side===1?1:.53);
      const center=mat.vert(vertex(0,side*H,0),c.clone().multiplyScalar(side===1?1.04:.57),.5,.5);
      rim.forEach((j,i)=>{
        const k=rim[(i+1)%rim.length];
        if(side===1)mat.tri(center,k,j);else mat.tri(center,j,k);
      });
    }
    return vertex;
  }

  // Axially turned fittings. The sectional profile supplies the chamfers.
  function turn(mat,center,axis,sections,c,N=10,phase=0){
    const a=Math.abs(axis.y)<.9 ? up : right;
    const b=a.clone().cross(axis);
    let last;
    const rim=(u,R,value)=>Array.from({length:N},(_,i)=>{
      const phi=i*tau/N+phase,cs=Math.cos(phi),sn=Math.sin(phi);
      const pt=center.clone().addScaledVector(axis,u).addScaledVector(a,cs*R).addScaledVector(b,sn*R);
      return mat.vert(pt,c.clone().multiplyScalar(value),i/N,u);
    });
    sections.forEach(([u,R,f],i)=>{
      const ring=rim(u,R,f);
      if(last)mat.bridge(last,ring);
      if(i===0||i===sections.length-1){
        const row=rim(u,R,f*.89),t=mat.vert(center.clone().addScaledVector(axis,u),c.clone().multiplyScalar(f*.94));
        row.forEach((j,k)=>{
          const next=row[(k+1)%N];
          if(i===0)mat.tri(t,j,next);else mat.tri(t,next,j);
        });
      }
      last=ring;
    });
  }
  function pin(p,normal,R,warm=true){
    const material=warm?brass:iron;
    turn(material,p,normal,[
      [-.16*R,R,.57],[.19*R,R,.91],[.43*R,R*.81,1.29],[.57*R,R*.57,1.03]
    ],warm?gold:bright,7,rnd()*.75);
  }
  // A planed surface with intermittent rays. Longer marks bend around the knots.
  function figure(point,l,w,H,c,amount,hasKnot=false){
    const knotX=rand(-.32,.32)*l, knotZ=rand(-.17,.17)*w;
    const dark=c.clone().multiplyScalar(.49),pale=lerp(c,C(0xe5aa59),.19);
    function ribbon(curve,n,color,width){
      let last;
      for(let i=0;i<=n;i++){
        const t=i/n,[x,z]=curve(t),s=width*(.025+.975*Math.sin(Math.PI*t)**.72);
        const row=[-1,1].map(k=>grain.vert(point(x,H+.0014,z+s*k),color.clone().multiplyScalar(1-.08*t),t,(k+1)/2));
        if(i){grain.tri(last[0],last[1],row[0]);grain.tri(last[1],row[1],row[0]);}
        last=row;
      }
    }
    for(let i=0;i<amount;i++){
      const len=rand(.046,.34)*l;
      const x0=rand(-.47*l,.47*l-len),z0=w*rand(-.39,.39),k=rand(-.016,.016);
      const ink=i%3===0?pale:lerp(c,dark,rand(.45,.97));
      ribbon(t=>{
        const x=x0+len*t;
        const bend=hasKnot?Math.exp(-(((x-knotX)/.23)**2))*Math.sign(z0-knotZ)*.033:0;
        return [x,z0+bend+k*(t-.5)+Math.sin(x*8+4*z0)*.004];
      },6,ink,rand(.002,.0067));
    }
    if(hasKnot){
      for(const [size,tint] of [[1,pale],[.86,dark],[.63,c],[.37,dark]]){
        let last;
        for(let i=0;i<=12;i++){
          const t=i/12,a=t*Math.PI;
          const u=.124*size*Math.cos(a),v=.032*size*Math.sin(a)+.0002;
          const row=[-1,1].map(k=>grain.vert(point(knotX+u,H+.0018+.001*(1-size),knotZ+v*k+u*.08),tint,t,k));
          if(last){grain.tri(last[0],last[1],row[0]);grain.tri(last[1],row[1],row[0]);}
          last=row;
        }
      }
    }
    const sign=rnd()>.5?-1:1, z0=rand(-.21,.21)*w;
    const length=rand(.18,.54);
    ribbon(t=>[sign*(l/2-.019-t*length),z0+t*.017+.01*Math.sin(11*t)],7,c.clone().multiplyScalar(.29),.0074);
  }

  // Three runners and two braces support the transverse treads.
  for(const x of [-1.38,0,1.38])
    block(timber,x,.153,0,4.31,.306,.218,.015,heart,Math.PI/2);
  for(const s of [-1,1]){
    block(timber,s*.693,.18,0,4.40,.232,.172,.017,C(0x784327),Math.PI/2+s*.279);
    const end=block(timber,0,.252,s*2.30,3.206,.46,.32,.026,chestnut);
    figure(end,3.206,.32,.23,chestnut,12);
    // Growth rings on the face of the crossbeam.
    const side=(x,y,z)=>V(x,.252+z,s*(2.46+y));
    figure(side,3.19,.46,0,chestnut,19,true);
    for(const x of [-1.38,0,1.38]){
      block(iron,x,.207,s*2.47,.147,.243,.036,.009,steel);
      pin(V(x,.199,s*2.488),V(0,0,s),.043);
    }
  }

  const palette=[0x91502d,0x975e36,0x99613b,0x8f522e,0x7d492b,0x995f38,0x905231];
  const count=15,pitch=4.28/count;
  for(let i=0;i<count;i++){
    const z=(i-(count-1)/2)*pitch;
    const col=C(palette[(5*i+3)%palette.length]).multiplyScalar(rand(.945,1.07));
    const top=.455+rand(-.0055,.0055), w=pitch-rand(.013,.020), H=top-.303;
    const origin=block(timber,0,top-H*.5,z,3.185,H,w,.016,col);
    figure(origin,3.185,w,H*.5,col,13,[1,4,8,10,13].includes(i));
    for(const x of [-1.38,1.38]){
      const p=V(x+rand(-.011,.011),top,z+rand(-.026,.026));
      turn(iron,p,up,[[-.004,.033,.5],[.004,.033,.7],[.014,.024,1.2]],black,7,rnd());
    }
  }

  // Forged lifting eyes. The base of each ring is trapped by a transverse
  // shackle bolt, so the eyes can take a rope or chain from the gatehouse.
  function eye(x,z){
    block(iron,x,.522,z,.414,.063,.508,.016,steel);
    for(const a of [-1,1])for(const b of [-1,1])
      pin(V(x+a*.131,.5535,z+b*.17),up,.031);
    const center=V(x,.838,z-.014);
    const tangent=V(.982,0,x>0?-.19:.19).normalize();
    const normal=up.clone().cross(tangent);
    const count=24,tube=9;
    const loops=[];
    for(let j=0;j<count;j++){
      const t=tau*j/count, dir=tangent.clone().multiplyScalar(Math.cos(t)).addScaledVector(up,Math.sin(t));
      const p=center.clone().addScaledVector(tangent,Math.cos(t)*.167).addScaledVector(up,Math.sin(t)*.181);
      const row=[];
      for(let k=0;k<tube;k++){
        const a=tau*k/tube;
        const q=p.clone().addScaledVector(dir,.041*Math.cos(a)).addScaledVector(normal,.041*Math.sin(a));
        row.push(iron.vert(q,lerp(steel,bright,.53+.38*Math.cos(a)),j/count,k/tube));
      }
      loops.push(row);
    }
    loops.forEach((row,i)=>iron.bridge(loops[(i+1)%count],row));
    // Strap across the foot of the ring; heavy rounded lugs each side.
    for(const side of [-1,1]){
      const p=V(x,.716,z+side*.09-.014);
      block(iron,p.x,.625,p.z,.137,.182,.064,.015,black);
      turn(iron,p,front,[[-.032,.064,.84],[-.025,.074,1],[.025,.074,1.08],[.032,.065,1.37]],steel,12);
      pin(V(x,.716,p.z+side*.033),V(0,0,side),.038);
    }
    turn(brass,V(x,.716,z-.014),front,[[-.06,.027,.83],[.06,.027,1.1]],gold,10);
  }
  for(const side of [-1,1]){
    const x=1.78*side;
    const wood=block(timber,x,.254,0,4.906,.482,.399,.023,heart,Math.PI/2);
    figure(wood,4.906,.399,.241,heart,26,true);
    const cheek=(u,v,t)=>V(x+side*(.1995+v),.254+t,u);
    figure(cheek,4.82,.465,0,heart,26,true);
    // Broad iron hoops enclosing both ends and the middle of each stringer.
    for(const [z,w] of [[-2.286,.352],[-.859,.212],[.736,.209],[2.259,.409]]){
      const top=z>2;
      if(!top)block(iron,x,.508,z,.432,.048,w,.011,steel);
      block(iron,x,.032,z,.432,.048,w,.011,steel);
      for(const s of [-1,1])block(iron,x+s*.201,.266,z,.032,.478,w,.009,steel);
      if(!top&&z>-2){
        for(const a of [-1,1])pin(V(x+a*.122,.532,z),up,.037);
      }
      for(const y of [.147,.39])pin(V(x+side*.217,y,z),V(side,0,0),.041);
      pin(V(x,.023,z),V(0,-1,0),.039,false);
    }
    block(iron,x,.263,2.455,.432,.516,.039,.009,steel);
    for(const y of [.15,.383])pin(V(x,y,2.475),front,.048);
    eye(x,2.217);
    // Forged heel with a long bolted strap and a segmented bearing barrel.
    block(iron,x,.51,-1.925,.213,.047,1.054,.012,steel);
    block(iron,x,.545,-2.239,.214,.052,.42,.01,steel);
    for(const z of [-1.49,-1.835,-2.176])pin(V(x,z< -2?.571:.533,z),up,.042);
    const heel=V(x,.302,-2.463);
    block(iron,x,.392,-2.429,.218,.359,.143,.025,steel);
    turn(iron,heel,right,[[-.258,.121,.83],[-.244,.145,1],[.244,.145,1],[.258,.121,1.16]],black,16);
    for(const a of [-1,1]){
      turn(brass,heel.clone().addScaledVector(right,a*.158),right,[[-.029,.146,.79],[-.021,.155,1.12],[.021,.155,.91],[.029,.146,.89]],gold,16);
      turn(iron,heel.clone().addScaledVector(right,a*.266),right,[[-.025,.08,.81],[.025,.08,1],[.034,.063,1.25]],bright,8);
    }
  }
  for(const m of [timber,grain,iron,brass])m.finish();
  return group;
}
