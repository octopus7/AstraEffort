import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(s,k=1)=>new THREE.Color(s).multiplyScalar(k);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const PI=Math.PI, TAU=2*PI;
function randomStream(seed){
  return (lo=0,hi=1)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return lo+(hi-lo)*seed/4294967296;
  };
}

// Batch the hand-painted triangles by surface finish.
function surface(root,name,roughness=.85,metalness=0,double=false){
  const xyz=[],rgb=[],uv=[],norm=[];
  function tri(a,b,c,ca,cb=ca,cc=ca,na,nb,nc){
    const n=V(0,0,0).subVectors(b,a).cross(V(0,0,0).subVectors(c,a));
    if(n.lengthSq()<1e-19) return;
    n.normalize();
    const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
    function add(p,col,N){
      xyz.push(p.x,p.y,p.z); rgb.push(col.r,col.g,col.b);
      norm.push(N.x,N.y,N.z);
      if(y>x&&y>z) uv.push(p.x,-p.z);
      else if(x>z) uv.push(-p.z,p.y);
      else uv.push(p.x,p.y);
    }
    add(a,ca,na||n); add(b,cb,nb||n); add(c,cc,nc||n);
  }
  function quad(a,b,c,d,c1,c2=c1,c3=c1,c4=c1){
    tri(a,b,c,c1,c2,c3);tri(a,c,d,c1,c3,c4);
  }
  function finish(){
    if(!xyz.length)return;
    const geo=new THREE.BufferGeometry();
    for(const [key,list,n] of [['position',xyz,3],['color',rgb,3],['normal',norm,3],['uv',uv,2]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(list,n));
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;
    root.add(mesh);
  }
  return {tri,quad,finish};
}

// Extrude a counterclockwise XY contour with a clipped arris on both faces.
function ashlar(batch,contour,z,d,bevel,tint,weather=true){
  const n=contour.length;
  const inner=contour.map(([x,y],i)=>{
    const a=contour[(i+n-1)%n],b=contour[(i+1)%n];
    const e=new THREE.Vector2(a[1]-y,x-a[0]).normalize();
    const f=new THREE.Vector2(y-b[1],b[0]-x).normalize();
    const m=bevel/Math.max(.57,1+e.dot(f));
    return [x+m*(e.x+f.x),y+m*(e.y+f.y)];
  });
  const tris=THREE.ShapeUtils.triangulateShape(inner.map(([x,y])=>new THREE.Vector2(x,y)),[]);
  const ys=contour.map(p=>p[1]), ymin=Math.min(...ys), yr=Math.max(...ys)-ymin;
  const shades=contour.map(([x,y])=>tint.clone().multiplyScalar(weather?.80+.24*(y-ymin)/yr+.032*Math.sin(47*x+38*y):1));
  let prev,prevC;
  for(const [pts,depth,lum] of [[inner,-d/2,1],[contour,-d/2+bevel,.96],[contour,d/2-bevel,.96],[inner,d/2,1]]){
    const ring=pts.map(([x,y])=>V(x,y,z+depth));
    const colors=shades.map(c=>C(c,lum));
    if(prev){
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        batch.quad(prev[i],prev[j],ring[j],ring[i],prevC[i],prevC[j],colors[j],colors[i]);
      }
    }
    if(pts===inner)for(const [a,b,c] of tris){
      if(depth>0)batch.tri(ring[a],ring[b],ring[c],colors[a],colors[b],colors[c]);
      else batch.tri(ring[a],ring[c],ring[b],colors[a],colors[c],colors[b]);
    }
    prev=ring;prevC=colors;
  }
}

const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
function frame(batch,o,i,j){
  const k=i.clone().cross(j).normalize();
  const at=p=>o.clone().addScaledVector(i,p.x).addScaledVector(j,p.y).addScaledVector(k,p.z);
  return {
    at,
    tri:(a,b,c,...cs)=>batch.tri(at(a),at(b),at(c),...cs),
    quad:(a,b,c,d,...cs)=>batch.quad(at(a),at(b),at(c),at(d),...cs)
  };
}
function clipped(w,h,k){
  const a=w/2,b=h/2;
  return [[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];
}
// Wood follows the long local axis. Narrow tapered strokes split and
// dogleg gently past the heart of each knot.
function woodshop(wood,grain,rnd){
  return function board(o,i,j,w,h,d,tone,bev=.006,lines=6,knot=false,extra){
    const box=frame(wood,o,i,j),ink=frame(grain,o,i,j);
    ashlar(box,extra||clipped(w,h,bev*1.54),0,d,bev,tone);
    if(lines===0)return;
    for(const f of [1,-1]){
      const center=rnd(-.291,.27)*w,y0=rnd(-.171,.172)*h;
      const z=f*(d/2+.00032);
      const full=knot&&f===1;
      const scale=Math.min(w*.08,h*.246);
      for(let n=0;n<lines;n++){
        const l=rnd(-w*.491,w*.29),r=Math.min(w*.476,l+w*rnd(.109,.678));
        const y=rnd(-.397,.397)*h,thick=rnd(.006,.045)*h;
        if(Math.abs(y-y0)<scale*.34&&full)continue;
        const c=C(tone,rnd()<.734?rnd(.51,.79):rnd(1.125,1.342));
        let old,top;
        for(let s=0;s<=6;s++){
          const t=s/6,x=l+(r-l)*t;
          const offset=full?Math.exp(-((x-center)**2)/(scale*scale*2.2))*Math.sign(y-y0)*Math.max(0,scale*.83-Math.abs(y-y0)):0;
          const py=y+offset+Math.sin(t*5.3+2*n)*.0091*h+rnd(-.008,.008)*h;
          const point=V(x,py,z),next=V(x,py+thick*Math.sin(PI*t)*rnd(.77,1.2),z);
          if(s)ink.quad(old,point,next,top,c);
          old=point;top=next;
        }
      }
      if(full){
        const loop=(a,t)=>V(center+scale*t*(Math.cos(a)+.091*Math.sin(3*a)),y0+scale*.408*t*Math.sin(a),z+.0001/t);
        for(let n=0;n<13;n++){
          const a=TAU*n/13,b=TAU*(n+1)/13;
          ink.tri(V(center,y0,z+.00047),loop(a,.47),loop(b,.47),C(tone,.318));
          ink.quad(loop(a,.802),loop(b,.802),loop(b,1),loop(a,1),C(tone,.5));
          if(n<6)ink.quad(loop(a,1.017),loop(b,1.017),loop(b,1.21),loop(a,1.21),C(tone,1.218));
        }
      }
    }
  };
}
// Revolved profiles measure from the base along an arbitrary unit axis.
function turn(batch,o,axis,profile,col,n=12,caps=true){
  const ref=Math.abs(axis.y)>.945?X:Y;
  const u=axis.clone().cross(ref).normalize(),v=axis.clone().cross(u).normalize();
  let prev,prevColor;
  for(const [z,r,color=col] of profile){
    const row=[];
    for(let i=0;i<n;i++){
      const a=TAU*i/n;
      row.push(o.clone().addScaledVector(axis,z).addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a)));
    }
    if(prev)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      batch.quad(prev[i],prev[j],row[j],row[i],prevColor,prevColor,color,color);
    }
    if(caps&&!prev)for(let i=2;i<n;i++)batch.tri(row[0],row[i],row[i-1],color);
    prev=row;prevColor=color;
  }
  if(caps)for(let i=2;i<n;i++)batch.tri(prev[0],prev[i-1],prev[i],prevColor);
}

function tendril(surface,points,base,tip,color,steps=10,sides=6){
  const curve=new THREE.CatmullRomCurve3(points);
  const frame=curve.computeFrenetFrames(steps,false);
  let prev;
  for(let i=0;i<=steps;i++){
    const t=i/steps,p=curve.getPointAt(t),r=base+(tip-base)*t, ring=[];
    for(let j=0;j<sides;j++){
      const a=TAU*j/sides;
      ring.push(p.clone().addScaledVector(frame.normals[i],r*Math.cos(a)).addScaledVector(frame.binormals[i],r*Math.sin(a)));
    }
    if(i){
      for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        surface.quad(prev[j],prev[k],ring[k],ring[j],color);
      }
    }
    prev=ring;
  }
  for(let i=2;i<sides;i++)surface.tri(prev[0],prev[i-1],prev[i],color);
  return curve;
}

// A detached shutter resting on its back. Built in elevation first: local
// +X goes right, +Y goes up the shutter, +Z is the outside painted face.
// Lay flat with the fractured ends facing the player, pivot on the ground.
export const view=[.65,1.31,.81];
export function createProp(){
  const root=new THREE.Group();
  root.name='떨어져나간 덧문';
  const rnd=randomStream(496473);
  const pick=a=>a[Math.floor(rnd(0,a.length))];
  const painted=surface(root,'Sun-faded Prussian blue on old cedar',.87);
  const wear=surface(root,'Worn paint, split fibers and exposed cedar',.93,0,true);
  const forged=surface(root,'Oxidized wrought iron straps',.574,.55);
  const caps=surface(root,'Tarnished bronze fasteners',.407,.64);
  const rust=surface(root,'Rust blisters and dark nail holes',.884,.109,true);
  const board=woodshop(painted,wear,rnd);
  const iron=C(0x38383e),steel=C(0x52535a),black=C(0x211f26);
  const brass=C(0xcc8642),oxide=C(0x995238);
  const honey=C(0xa8663e),raw=C(0xd99d60),heart=C(0x6a4230);
  const blue=()=>C(pick([0x437589,0x3c7288,0x427587,0x3b667f,0x48788d,0x468696,0x507e90]));
  const negX=V(-1,0,0);
  // Irregular shoulders of paint with flecks exposed along the grain.
  // Keep the peeled edges on the board itself, including the back.
  function scuff(o,i,j,w,h,d,bev,paint,bad=1){
    const fiber=frame(wear,o,i,j);
    for(const zSign of [1,-1]){
      const z=zSign*(d*.5+.00073);
      for(const side of [-1,1]){
        const edge=side*(h*.5-bev-.0005);
        const n=Math.ceil(w*4*bad);
        for(let m=0;m<n;m++){
          const l=rnd(-.465,.279)*w;
          const r=Math.min(w*.462,l+rnd(.063,.297)*w);
          const height=h*rnd(.031,.149);
          const hue=rnd()<.62?C(honey,rnd(.563,1.24)):C(paint,rnd(1.13,1.529));
          const pt=(t,v,q=.0)=>V(l+(r-l)*t,edge-side*height*v,z+q*zSign);
          const line=[[0,0],[.089,.41],[.274,.328],[.494,.839],[.671,.526],[.632,.314],[.923,.24],[1,0]];
          for(let a=1;a<line.length;a++){
            const [s,p]=line[a-1],[t,q]=line[a];
            fiber.quad(pt(s,0),pt(t,0),pt(t,q),pt(s,p),C(hue,.874),C(hue,.85),hue,hue);
          }
          if(m%2===0){
            fiber.tri(pt(.17,.891,.0001),pt(.529,1.235,.0001),pt(.817,.933,.0001),hue);
            fiber.tri(pt(.21,.199,.0001),pt(.38,.305,.0001),pt(.682,.135,.0001),C(hue,1.37));
          }
        }
      }
      for(let n=0;n<Math.ceil(w*2.1*bad);n++){
        const center=rnd(-.362,.351)*w,along=rnd(.031,.148)*w;
        const off=rnd(-.271,.276)*h, s=h*rnd(.018,.057);
        const a=V(center-along,off,z),b=V(center+along,off-.0002,z);
        fiber.quad(a,V(center,off+s,z),b,V(center+along*.57,off-s*.37,z),C(honey,.86));
        fiber.tri(a,V(center+.005,off+s*.41,z+.0002),V(center+along*.294,off-s*.177,z+.0002),C(heart,.82));
      }
    }
  }
  function aged(o,i,j,w,h,d,tone,bev=.005,lines=7,knot=false,bad=1){
    board(o,i,j,w,h,d,tone,bev,lines,knot);
    scuff(o,i,j,w,h,d,bev,tone,bad);
  }
  // Interrupted mortises and a knocked-off bottom corner. Wood exposed
  // in the new breaks is noticeably lighter than the seasoned end grain.
  const post=V(-.313,.002,.038);
  aged(post,Y,negX,1.326,.12,.076,C(0x3a697d),.006,11,true,1.17);
  const upright=[[.253,-.566],[.267,-.581],[.28,-.46],[.298,-.50],[.309,-.441],[.331,-.548],[.341,-.412],[.357,-.48],[.373,-.443],[.373,.63],[.361,.655],[.273,.659],[.253,.641]];
  ashlar(painted,upright,.038,.076,.0047,C(0x43778c));
  scuff(V(.313,.11,.038),Y,negX,1.051,.12,.076,.005,C(0x49768b),1.16);
  for(let i=0;i<8;i++){
    const [x,y]=upright[i],[x1,y1]=upright[i+1];
    const tone=pick([honey,raw,C(0x976238),C(0xcb8c56)]);
    const top=.0767;
    const a=V(x+.001,y+.006,top),b=V(x1-.001,y1+.006,top);
    wear.tri(a,b,V((x+x1)/2,Math.max(y,y1)+rnd(.02,.115),top),tone,C(tone,.841),C(tone,1.12));
    wear.quad(V(x,y-.0003,.004),V(x1,y1-.0003,.004),V(x1,y1-.0003,.071),V(x,y-.0003,.071),C(tone,.61),C(tone,.51),tone,tone);
  }
  for(let n=0;n<18;n++){
    const x=rnd(.266,.363),y=rnd(-.39,.433);
    const p=V(x,y,.0764),q=V(x+.0007,y+rnd(.054,.19),.0764);
    wear.tri(p,mix(p,q,.45).add(V(rnd(.0006,.0025),0,0)),q,C(rnd()<.55?0x2d5263:0x508196));
  }
  aged(V(0,.578,.038),X,Y,.51,.152,.076,C(0x3b6c80),.005,9,true,1.2);
  aged(V(0,.012,.041),X,Y,.514,.098,.068,C(0x517f90),.0047,6,false,1.06);
  const foot=[[-.249,-.658],[.086,-.658],[.18,-.643],[.084,-.623],[.229,-.61],[.215,-.587],[.161,-.575],[.316,-.543],[.236,-.529],[.227,-.511],[-.241,-.503],[-.252,-.526],[-.252,-.639]];
  ashlar(painted,foot,.038,.076,.004,C(0x3d6680));
  scuff(V(-.082,-.582,.038),X,Y,.346,.149,.076,.009,C(0x446e83),2);
  for(let i=1;i<9;i++){
    const [x,y]=foot[i],[u,v]=foot[i+1];
    const tint=pick([honey,raw,C(0xa4643e)]);
    const z=.0765;
    wear.tri(V(x-.005,y,z),V(u-.005,v,z),V(Math.min(x,u)-rnd(.019,.104),(y+v)/2,z),tint,tint,C(tint,.723));
    wear.quad(V(x+.0004,y,.006),V(u+.0004,v,.006),V(u+.0004,v,.07),V(x+.0004,y,.07),C(tint,.56),C(tint,.66),tint,tint);
  }
  // Open louvers. Each has a profiled lower lip and slightly different
  // pitch. Two are snapped across the lower bank.
  const lip=C(0x538995);
  function slat(y,a,c,width=.536,x=.0,bad=1){
    const j=V(0,Math.cos(a),-Math.sin(a));
    const o=V(x,y,.037);
    aged(o,X,j,width,.112,.014,c,.002,4,false,bad);
    const p=o.clone().addScaledVector(j,-.044).add(V(.0,.004,.006));
    board(p,X,j,width,.008,.005,C(lip,rnd(.81,1.04)),.001,0);
  }
  for(let i=0;i<5;i++)slat(.107+i*.088,rnd(.432,.503),blue());
  for(const y of [-.085,-.177,-.454])slat(y,rnd(.408,.474),blue());
  function broken(y,a,shape,band,tone,jagged){
    const j=V(0,Math.cos(a),-Math.sin(a));
    const o=V(0,y,.038),blade=frame(painted,o,X,j),lost=frame(wear,o,X,j);
    ashlar(blade,shape,0,.015,.0018,tone);
    for(let n=0;n<8;n++){
      const left=band[0],right=band[1];
      const x=rnd(left,right-(right-left)*.301),dy=rnd(-.045,.045),dx=rnd(.034,.275)*(right-left);
      lost.tri(V(x,dy,.00781),V(x+dx*.43,dy+.0027,.00781),V(x+dx,dy,.00781),pick([C(tone,.67),C(tone,1.367),honey]));
    }
    for(const i of jagged){
      const [x1,y1]=shape[i],[x2,y2]=shape[(i+1)%shape.length];
      const end=band[0]<0?Math.min(x1,x2)-rnd(.011,.043):Math.max(x1,x2)+rnd(.011,.038);
      const color=pick([honey,raw,C(0xb87843)]);
      lost.tri(V(x1,y1,.0079),V(x2,y2,.0079),V(end,(y1+y2)/2,.0079),color,C(color,1.207),C(color,.756));
    }
  }
  broken(-.268,.48,[[-.264,-.055],[-.148,-.055],[-.111,-.04],[-.194,-.03],[-.153,-.019],[-.169,.01],[-.063,.021],[-.134,.039],[-.116,.055],[-.264,.055]],[-.25,-.2],C(0x426979),[1,2,3,4,5,6,7]);
  broken(-.268,.48,[[.067,-.055],[.266,-.055],[.266,.055],[.137,.055],[.076,.037],[.145,.026],[.068,-.012],[.115,-.034]], [.17,.251],C(0x416e82),[3,4,5,6,7]);
  broken(-.36,.38,[[-.264,-.054],[.104,-.054],[.161,-.045],[.119,-.014],[.196,-.012],[.114,.009],[.158,.032],[.134,.055],[-.264,.055]],[-.239,.096],C(0x4c7382),[1,2,3,4,5,6]);
  // Ripped-off sliver of the right stile still wedged in the joint.
  const chip=[[.324,-.573],[.332,-.58],[.359,-.494],[.36,-.411],[.348,-.463],[.344,-.431]];
  ashlar(painted,chip,.041,.031,.0018,honey);
  wear.tri(V(.327,-.574,.057),V(.358,-.495,.057),V(.355,-.462,.057),C(0x7e4c35));

  function bolt(x,y,z,r,cap=brass,f=1){
    const p=V(x,y,z),axis=V(0,0,f);
    turn(forged,p,axis,[[-.002,r*1.14],[.001,r*1.18],[.0025,1.07*r]],black,10);
    turn(caps,p,axis,[[.002,r],[.006,.892*r],[.008,.611*r]],cap,7);
    if(f>0)turn(forged,V(x,y,.0001),V(0,0,-1),[[0,r*.739],[-.0013,r*.697]],iron,8);
  }
  function scar(x,y,z,r){
    const p=V(x,y,z);
    turn(rust,p,Z,[[-.0008,r],[.00026,r*.954]],heart,7);
    turn(rust,p,Z,[[.00026,r*.778],[.00048,r*.529]],black,7);
    rust.tri(V(x,y-r,z+.00054),V(x+.002,y,z+.00054),V(x-.003,y-r*3.42,z+.00054),heart);
  }
  // Strap hinges, stepped collars and the lower pin pulled half way out.
  for(const f of [-1,1]){
    const y=f*.58;
    const outline=[[-.377,-.045],[-.345,-.045],[-.297,-.039],[-.257,-.027],[-.152,-.024],[-.096,-.019],[-.078,-.039],[-.05,-.042],[-.012,-.008],[-.012,.009],[-.048,.04],[-.073,.04],[-.094,.019],[-.162,.025],[-.258,.027],[-.293,.039],[-.351,.045],[-.377,.045]];
    const strip=frame(forged,V(0,y,.082),X,Y);
    ashlar(strip,outline,0,.012,.0028,iron,false);
    const x=-.382;
    turn(forged,V(x,y,.085),Y,[[-.064,.019],[-.061,.023],[.056,.023],[.06,.019]],steel,13);
    for(const h of [-.054,.044]){
      turn(caps,V(x,y+h,.085),Y,[[-.001,.023],[.001,.024],[.013,.024],[.015,.023]],C(brass,.717),13);
    }
    const shift=f>0?.0:.042;
    turn(forged,V(x,y+shift,.085),Y,[[-.07,.012],[-.064,.013],[.069,.013],[.069,.018],[.078,.016],[.083,.009]],iron,10);
    for(const px of [-.317,-.185,-.061]){
      if(f<0&&px===-.185)scar(px,y,.0881,.011);
      else bolt(px,y,.088,.0127,px===-.185?steel:brass);
    }
    // Oxidized streaks in the lower edges of the wrought iron.
    for(let k=0;k<16;k++){
      const px=rnd(-.326,-.109),py=y+rnd(-.018,.017);
      const w=rnd(.002,.023),h=rnd(.0009,.0052),z=.08831;
      rust.quad(V(px,py,z),V(px+w*.262,py+h,z),V(px+w,py,z),V(px+w*.451,py-h*.31,z),pick([oxide,C(iron,1.701),C(oxide,.55)]));
    }
  }
  // Ears retaining the latch. A cast ring lets the user slide the bar.
  const plate=frame(forged,V(.312,.015,.081),X,Y);
  ashlar(plate,clipped(.083,.171,.018),0,.011,.0028,iron);
  for(const y of [-.042,.072])bolt(.312,y,.087,.0095);
  const axis=V(0,.005,.106);
  turn(forged,axis,X,[[.134,.012],[.141,.014],[.391,.014],[.401,.01]],steel,10);
  for(const x of [.198,.323]){
    const ear=frame(forged,V(x,.006,.084),X,Y);
    ashlar(ear,clipped(.036,.082,.006),0,.014,.0024,C(0x564746));
    turn(caps,V(x,.005,.106),X,[[-.015,.019],[-.012,.023],[.012,.023],[.015,.019]],C(brass,.76),10);
    for(const f of [-1,1])bolt(x,.006+f*.032,.091,.0058,brass);
  }
  turn(caps,axis,X,[[.134,.014],[.138,.021],[.153,.021],[.158,.014]],brass,11);
  turn(forged,V(.149,.005,.108),Z,[[-.004,.012],[.018,.011],[.026,.013]],iron,11);
  const loop=[];
  for(let k=0;k<=20;k++){
    const a=TAU*k/20;
    loop.push(V(.149+.045*Math.cos(a),-.035+.044*Math.sin(a),.106+.017*Math.sin(a)));
  }
  tendril(caps,loop,.0062,.0062,C(0xb3733a),30,7);
  // Torn-off right corner. A bent iron nail is left in the mortise.
  scar(.185,-.6,.0762,.007);
  scar(.296,-.38,.0763,.0066);
  tendril(forged,[V(.296,-.38,.0764),V(.295,-.382,.094),V(.298,-.388,.111),V(.316,-.412,.121)],.0035,.0034,steel,9,7);
  turn(forged,V(.316,-.412,.121),V(.569,-.769,.29).normalize(),[[0,.009],[.004,.009],[.005,.007]],oxide,8);
  for(const [x,y] of [[-.283,.008],[-.228,.011],[.282,.621],[.29,.54],[-.286,.634],[-.283,-.634],[-.291,-.518]]){
    bolt(x,y,x>-.25&&x<.25?.075:.076,.0069,C(0x695447));
  }
  for(const batch of [painted,wear,forged,caps,rust])batch.finish();
  // Bake the floor alignment into the buffers so the returned transform
  // is the identity even when the shutter is dropped into an editor.
  root.children.forEach(m=>m.geometry.rotateX(-PI*.5));
  const bounds=new THREE.Box3().setFromObject(root);
  const center=bounds.getCenter(V(0,0,0));
  root.children.forEach(m=>m.geometry.translate(-center.x,-bounds.min.y,-center.z));
  return root;
}
