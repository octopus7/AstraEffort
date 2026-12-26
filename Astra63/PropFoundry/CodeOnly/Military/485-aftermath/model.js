import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const PI = Math.PI;
const {sin,cos,sqrt} = Math;

// Cut polygon stock with two small chamfer planes on each rim.
function stock(points,d,b=0) {
  const p=points.map(([x,y])=>new THREE.Vector2(x,y));
  if(THREE.ShapeUtils.isClockWise(p)) p.reverse();
  const n=p.length, pos=[], uv=[];
  const directions=p.map((v,i)=>p[(i+1)%n].clone().sub(v).normalize());
  const offset=p.map((v,i)=>{
    const a=directions[(i+n-1)%n], c=directions[i];
    return new THREE.Vector2(-a.y-c.y,a.x+c.x).divideScalar(Math.max(.34,1+a.dot(c)));
  });
  const ring=(z,r)=>p.map((v,i)=>V(v.x+offset[i].x*r,v.y+offset[i].y*r,z));
  const emit=(v,x=v.x,y=v.y)=>{pos.push(v.x,v.y,v.z);uv.push(x,y)};
  const a=d/2;
  b=Math.min(b,a*.9);
  const rings=b ? [ring(-a,b),ring(-a+.36*b,.21*b),ring(-a+b,0),
    ring(a-b,0),ring(a-.36*b,.21*b),ring(a,b)] : [ring(-a,0),ring(a,0)];
  const front=rings.at(-1), back=rings[0];
  for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(p,[])){
    emit(front[i]);emit(front[j]);emit(front[k]);
    emit(back[k]);emit(back[j]);emit(back[i]);
  }
  let u=0;
  for(let i=0;i<n;i++){
    const j=(i+1)%n, next=u+p[i].distanceTo(p[j]);
    for(let h=1;h<rings.length;h++){
      const l=rings[h-1],r=rings[h];
      emit(l[i],u,l[i].z); emit(l[j],next,l[j].z); emit(r[j],next,r[j].z);
      emit(l[i],u,l[i].z); emit(r[j],next,r[j].z); emit(r[i],u,r[i].z);
    }
    u=next;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  return g;
}
function rectangle(w,h,c=0) {
  const x=w/2,y=h/2;
  return c ? [[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]]
    : [[-x,-y],[x,-y],[x,y],[-x,y]];
}

function workshop(seed) {
  const batches=new Map();
  const random=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const paint=(name,roughness=.8,metalness=0,other={})=>{
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...other});
    batches.set(m,[]);
    return m;
  };
  function put(geometry,m,tone,x=0,y=0,z=0,rot=null,shade=null){
    const g=geometry.index?geometry.toNonIndexed():geometry;
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(x,y,z);
    const p=g.attributes.position,n=g.attributes.normal,c=new THREE.Color(tone);
    const colors=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const a=shade?shade(p.getX(i),p.getY(i),p.getZ(i),n.getY(i)):1;
      colors[3*i]=c.r*a;colors[3*i+1]=c.g*a;colors[3*i+2]=c.b*a;
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    batches.get(m).push(g);
  }
  const box=(m,c,x,y,z,w,h,d,b=0,rot=null,edge=0,shade=null)=>
    put(stock(rectangle(w,h,edge),d,b),m,c,x,y,z,rot,shade);
  const rod=(m,c,p,q,r,t=r,n=8)=>{
    const a=V(...p), b=V(...q), dir=b.clone().sub(a), center=a.add(b).multiplyScalar(.5);
    put(new THREE.CylinderGeometry(t,r,dir.length(),n),m,c,...center.toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  };
  const curve=(m,c,points,r,n=5,k=points.length*2)=>{
    const path=new THREE.CatmullRomCurve3(points.map(a=>V(...a)));
    put(new THREE.TubeGeometry(path,k,r,n,false),m,c);
  };
  const ball=(m,c,x,y,z,w,h=w,d=w,n=8)=>{
    put(new THREE.SphereGeometry(1,n,Math.max(4,n>>1)).scale(w,h,d),m,c,x,y,z);
  };
  function finish(name) {
    const root=new THREE.Group();
    root.name=name;
    for(const [material,pieces] of batches) if(pieces.length){
      const mesh=new THREE.Mesh(mergeGeometries(pieces),material);
      mesh.name=material.name;
      root.add(mesh);
    }
    return root;
  }
  return {paint,put,box,rod,curve,ball,random,finish};
}

// 불탄 나무 수레 — axle parallel to Z. Drawbars point toward +X.
// The iron tires and the two parking shoes rest on y=0.
export const view=[.58,.55,1];

// Four planks painted into one strip, longitudinally graded from heartwood
// into char. Jagged transverse checks interrupt the finer wood grain.
function burnedTimber(random){
  const W=768,H=112, canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=4*H;
  const ctx=canvas.getContext('2d');
  const stroke=(p,col,w)=>{
    ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
    for(const [x,y] of p)ctx.lineTo(x,y);
    ctx.stroke();
  };
  for(let k=0;k<4;k++){
    ctx.save();
    ctx.translate(0,k*H);
    ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
    const grd=ctx.createLinearGradient(0,0,W,H*.7);
    for(const [u,c] of [[0,'#b3794d'],[.24,'#9c5e36'],[.415,'#8b4b29'],[.552,'#683523'],
      [.687,'#472d27'],[.78,'#342c2c'],[.89,'#463e3b'],[1,'#635c56']])
      grd.addColorStop(u,c);
    ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
    for(let j=0;j<75;j++){
      const x=random(0,W),y=random(0,H),width=random(9,178);
      ctx.beginPath();ctx.moveTo(x-width*.56,y-.7);ctx.lineTo(x,y-random(1,6));
      ctx.lineTo(x+width*.48,y+random(-3,3));ctx.lineTo(x-width*.23,y+random(0,3));ctx.closePath();
      ctx.fillStyle=j%3===1?'rgba(255,220,177,.081)':'rgba(37,24,22,.138)';
      ctx.fill();
    }
    for(let j=0;j<26;j++){
      const x=random(0,W),y=random(2,H-2),w=random(12,114);
      const p=[[x,y],[x+.26*w,y+random(-3,3)],[x+.76*w,y+random(-2,2)],[x+w,y]];
      stroke(p,'rgba(20,13,12,.39)',random(.8,2.1));
      stroke(p.map(([x,y])=>[x,y+2]),'rgba(236,213,173,.17)',.95);
    }
    for(let j=0;j<10;j++){
      const y=j*12+random(-4,4),x=random(266,516),p=[];
      let h=y;
      for(let i=x;i<W+20;i+=random(14,64)){
        p.push([i,h]);h+=random(-2.5,2.5);
      }
      stroke(p,'rgba(15,14,16,.66)',random(1.3,3.1));
      if(j%3===0)stroke(p.slice(2,4),'rgba(227,101,47,.75)',1.2);
    }
    for(let j=0;j<39;j++){
      const y=random(3,H),x=random(405,W),h=random(7,27);
      const p=[[x,y],[x+random(-5,9),y-h*.63],[x+random(-9,6),y-h]];
      stroke(p,'rgba(13,14,17,.68)',random(1.3,3));
      stroke(p.map(([x,y])=>[x+2,y]),'rgba(206,187,158,.21)',1);
    }
    for(let j=0;j<11;j++){
      const x=random(450,W),y=random(0,H),w=random(11,33);
      ctx.fillStyle='rgba(203,195,184,.12)';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y-1);ctx.lineTo(x+w-5,y+6);ctx.lineTo(x+4,y+7);ctx.fill();
    }
    ctx.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.name='Split oak, heat checks and ash blooms';
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function createProp(){
  const {paint,put,box,rod,curve,ball,random:r,finish}=workshop(485);
  const wood=paint('Scorched oak • heat gradient',.92,0,{map:burnedTimber(r)});
  const oak=paint('Weathered running gear',.82);
  const coal=paint('Carbonised splinters',.93);
  const steel=paint('Hammered iron',.51,.59);
  const oxide=paint('Oxidised iron banding',.64,.35);
  const brass=paint('Heat darkened ferrules',.53,.45);
  const ember=paint('Banked embers',.91,0,{emissive:0xc6370b,emissiveIntensity:.45});
  const iron=0x464045, black=0x383033, rust=0x85442c, smoked=0x504543;
  const X=-.647,R=.56,axle=.705;
  const shade=(x,y,z,n)=>.85+.11*n+.14*Math.min(1,y*1.38)+.036*cos(8*z+11*x);
  // Project the burn band across the board's own local coordinates.
  function board(p,d,b,x,y,z,rot=null,u0=0,u1=1,tone=0xffffff){
    const g=stock(p,d,b);
    g.computeBoundingBox();
    const {min,max}=g.boundingBox,{position,uv}=g.attributes,part=Math.floor(r(0,4));
    const span=Math.max(max.y-min.y,max.z-min.z);
    for(let k=0;k<position.count;k++){
      const U=(position.getX(k)-min.x)/(max.x-min.x);
      const V=.5+(position.getY(k)+position.getZ(k)*.28-(min.y+max.y)*.5)/(span*1.42);
      uv.setXY(k,.01+.98*(u0+U*(u1-u0)),(part+.055+.89*V)/4);
    }
    put(g,wood,tone,x,y,z,rot,shade);
  }
  const metal=(x,y,z,w,h,d,c=iron,rot=null)=>
    box(steel,c,x,y,z,w,h,d,.004,rot,.005);
  function bolt(x,y,z,s=1,rad=.015){
    rod(steel,0x28272b,[x,y,z-.005*s],[x,y,z+.005*s],rad*1.35,rad*1.35,8);
    rod(brass,0xab7950,[x,y,z+.005*s],[x,y,z+.016*s],rad,rad*.86,6);
  }
  function cinder(x,y,z,len,angle=0){
    put(stock([[-len*.5,0],[-len*.14,-.005],[len*.5,.002],[len*.25,.007],[-len*.18,.004]],.005),
      ember,r()>.53?0xff7925:0xd13608,x,y,z,[0,0,angle]);
  }

  // Chassis, two slightly dissimilar shafts and the hand stop on the surviving one.
  for(const s of [-1,1]){
    const z=.358*s;
    board([[-1.582,-.057],[-1.518,-.076],[.815,-.065],[.918,-.044],[1.137,-.011],[1.231,.057],
      [1.161,.087],[.945,.067],[-1.514,.073],[-1.582,.059]],.104,.012,0,.561,z,null,.76,.025);
    board([[-.127,-.043],[.402,.027],[.435,.056],[.419,.095],[-.099,.046]],.087,.01,
      1.136,.562,z,null,.27,.026);
    rod(oak,0x9d6037,[1.481,.615,z],[1.642,.641,z],.041,.039,12);
    rod(oxide,0x76513d,[1.397,.606,z],[1.446,.614,z],.052,.049,10);
    rod(steel,0x504444,[1.609,.637,z],[1.651,.644,z],.046,.043,10);
    metal(.232,.566,z,.058,.148,.112,0x604b41);
    metal(.774,.558,z,.059,.151,.112,0x65463a);
    bolt(.774,.558,z+s*.057,s,.012);
    metal(-1.396,.564,z,.07,.158,.113);
    for(const x of [-1.399,.232])bolt(x,.568,z+s*.057,s,.013);
    const foot=[[-.033,0],[.047,0],[.028,.082],[.021,.526],[-.093,.526],[-.064,.129]];
    board(foot,.093,.007,.254,0,z,null,.015,.401);
    metal(.26,.033,z,.099,.066,.103,0x494144,[0,0,0]);
    board(rectangle(.523,.063,.011),.055,.006,.031,.32,z+.057*s,[0,0,-.855],.571,.155);
    bolt(.212,.121,z+.087*s,s,.011);
  }
  for(const x of [-1.431,.139,X]){
    box(oak,0x643c2b,x,.565,0,.135,.152,1.12,.011,null,.017,shade);
    for(const s of [-1,1])bolt(x,.532,s*.56,s,.018);
  }
  rod(oak,0x5d3828,[X,R,-.921],[X,R,.921],.076,.076,12);
  for(let j=0;j<8;j++){
    const z=(j-3.5)*.131;
    const p=[[-1.576,-.063],[.311,-.063],[.327,-.042],[.324,.051],[.311,.061],[-1.575,.061]];
    if(j===3||j===4)p.splice(1,4,[.068,-.063],[-.136,-.043],[.093,-.025],[-.067,.006],[.17,.018],[.144,.061]);
    board(p,.061,.007,0,.671,z,[PI/2,0,0],.484,.955,0xe9e4e0);
  }

  // Each break follows the fibres. Deep narrow teeth are left where the fire
  // has weakened summer growth first, along with one or two hanging fragments.
  const boardHeight=.154;
  function broken(l,u,left,right,h=boardHeight){
    const a=h/2;
    const d=r(.57,1.09),f=r(.42,1.12);
    const p=left ? [[l+.046*d,a],[l-.038*f,.69*a],[l+.061*d,.42*a],[l-.101*f,.21*a],
      [l+.015,-.03*a],[l-.052*d,-.45*a],[l+.08*d,-.54*a],[l+.019,-a]]:
      [[l+.014,a],[l,a-.013],[l,-a+.016],[l+.014,-a]];
    if(right)p.push([u-.025,-a],[u+.092*d,-.79*a],[u-.082*f,-.55*a],[u+.012,-.36*a],
      [u-.138*d,-.17*a],[u+.071*f,.26*a],[u+.093*f,.49*a],[u-.056*f,.57*a],[u-.039,a]);
    else p.push([u-.015,-a],[u,-a+.014],[u,a-.018],[u-.014,a]);
    return p;
  }
  const sideZ=y=>.531+.096*(y-.699);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const y=.793+j*.17,z=sideZ(y)*s,rot=[s*.095,0,0];
      const split=s===1?[-.01,-.16,-.445,-.786][j]:[-.01,-.01,-.071,-.374][j];
      const burnt=j>0&&(j>1||s===1);
      const profile=broken(-1.574,burnt?split:.312,false,burnt);
      if(j===0)profile.push([-.214,.077],[-.292,.049],[-.416,.055],[-.533,.077]);
      if(j===2&&s===-1)profile.push([-.47,.077],[-.675,.054],[-.777,.069],[-.86,.021],[-1.056,.077]);
      board(profile,.052,burnt?.0035:.007,0,y,z,rot,.099+j*.162,.977,0xfaf3eb);
      if(burnt&&(j<3||s<0)){
        const left=s===1?(j===1?.061:.105):(j===2?.108:-.083);
        const tilted=s===1&&j===2?.102:0;
        board(broken(left,.322,true,false),.052,.003,.001,y-.011,z,[s*.095,0,tilted],.986,.544);
      }
      if(burnt&&j>1){
        cinder(split-.154,y-.024,z+s*.024,.085,.03);
        cinder(split-.179,y+.022,z+s*.029,.054,-.084);
      }
    }
    for(const [x,h] of [[-1.46,.887],[.209,s===1?.676:.853]]){
      const y=.568+h/2,z=sideZ(y)+.056;
      const end=x>0;
      const rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(s*.095,0,PI/2));
      const p=end?broken(-h/2,h/2-.047,false,true,.091):rectangle(h,.093,.011);
      board(p,.068,end?.003:.009,x,y,s*z,rot,end?.175:.075,end?.957:.607);
      for(let j=0;j<(end&&s===1?3:4);j++){
        const yy=.791+.17*j,zz=sideZ(yy)+.089;
        bolt(x,yy,zz*s,s,.014);
      }
      for(const yy of (end?[.676,.994]:[.68,1.226,1.382])){
        const zz=sideZ(yy)+.056;
        metal(x,yy,zz*s,.103,.056,.079,end?iron:0x584841,[s*.095,0,0]);
      }
    }
  }
  // Fire climbed the frame from the front box and the top of the wheel.
  // A few glowing seams break through where the charcoal has checked.
  for(const [x,y,l] of [[-.681,1.117,.11],[-.742,1.087,.044],[-.082,.785,.067],
    [-.383,.983,.121],[-.972,1.294,.054],[-.324,.926,.053],[-.84,1.072,.045]]){
    const z=sideZ(y)+.027;
    cinder(x,y,z,l,-.047);
    cinder(x+l*.3,y+.01,z+.002,.032,.916);
  }
  const strap=[[.003,-.328],[.046,-.317],[.045,.279],[.022,.314],[0,.328],
    [-.025,.308],[-.045,.271],[-.044,-.318]];
  for(const s of [-1,1]){
    put(stock(strap,.017,.004),oxide,0x60463c,-1.289,1.031,.596*s,[s*.095,0,0]);
    for(const y of [.789,.96,1.131,1.302])
      bolt(-1.289,y,(.604+.095*(y-1.031))*s,s,.012);
  }
  // Tailboard and cracked front board, with long corner straps.
  for(let j=0;j<4;j++){
    const y=.793+j*.17,w=sideZ(y)*2-.056;
    board(rectangle(w,.155,.011),.054,.006,-1.545,y,0,[0,PI/2,0],.174+j*.154,.078+j*.076);
    if(j===0)board(rectangle(w,.155,.011),.055,.008,.291,y,0,[0,PI/2,0],.57,.909);
    if(j===1){
      board(broken(-w/2,-.174,false,true),.052,.003,.287,y,0,[0,PI/2,0],.53,.94);
      board(broken(.263,w/2,true,false),.052,.003,.287,y,0,[0,PI/2,0],.898,.395);
    }
  }
  for(const s of [-1,1]){
    box(oxide,0x694637,-1.582,1.016,.417*s,.03,.704,.071,.005);
    box(oxide,0x603f32,.327,.858,.431*s,.03,.32,.065,.005);
    for(let j=0;j<4;j++){
      const y=.793+j*.17;
      rod(steel,0x514749,[-1.594,y,.417*s],[-1.612,y,.417*s],.018,.017,7);
      if(j<2)rod(brass,0x976442,[.333,y,.431*s],[.352,y,.431*s],.015,.015,7);
    }
  }

  // Wheelwright construction: segmented felloes, broad spoke roots, iron
  // hoop, compression rings and pinned endcaps. One spoke has burnt through.
  function arc(a,b,r1,r2,n){
    const p=[];
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n;
      p.push([r2*cos(t),r2*sin(t)]);
    }
    for(let i=n;i>=0;i--){
      const t=a+(b-a)*i/n;
      p.push([r1*cos(t),r1*sin(t)]);
    }
    return p;
  }
  for(const s of [-1,1]){
    const z=s*axle;
    for(let j=0;j<4;j++){
      const a=j*PI*.5;
      put(stock(arc(a+.002,a+PI/2-.002,.534,R,12),.108,.004),steel,j===0?0x494345:0x554b49,X,R,z);
    }
    for(let j=0;j<10;j++){
      const angle=(j+.5)*PI/5;
      const high=sin(angle)>.45&&s===1;
      put(stock(arc(j*PI/5+.004,(j+1)*PI/5-.004,.457,.538,6),.09,.006),
        high?coal:oak,high?[0x514341,0x675551,0x514644][j-1]:[0x895132,0x9c5833,0x8c492d,0x995834][j%4],X,R,z,null,shade);
      if(j===1&&s===1){
        board([[.081,-.036],[.171,-.032],[.236,-.024],[.191,-.013],[.247,.008],[.17,.015],[.205,.03],[.081,.035]],
          .06,.002,X,R,z,[0,0,angle],.344,.963);
        board([[.38,-.029],[.494,-.029],[.494,.029],[.312,.025],[.409,.007],[.351,0],[.395,-.015]],
          .056,.0018,X,R,z,[0,0,angle],.979,.829);
      }else{
        const p=[[.081,-.04],[.175,-.038],[.279,-.025],[.413,-.024],[.464,-.031],[.479,-.026],
          [.479,.026],[.464,.031],[.413,.024],[.272,.025],[.181,.039],[.081,.04]];
        board(p,.059,.006,X,R,z,[0,0,angle],.263,high?.934:r(.081,.483));
      }
      const a=(j+1)*PI/5;
      bolt(X+cos(angle)*.498,R+sin(angle)*.498,z+s*.046,s,.011);
      if(j%2===1){
        metal(X+cos(a)*.497,R+sin(a)*.497,z,.083,.047,.1,0x674b3d,[0,0,a]);
        bolt(X+cos(a)*.495,R+sin(a)*.495,z+s*.052,s,.009);
      }
      if(high&&j<3)cinder(X+cos(angle)*.497,R+sin(angle)*.497,z+.046,.072,angle+PI/2);
    }
    const hub=(m,c,a,b,ra,rb)=>rod(m,c,[X,R,z+s*a],[X,R,z+s*b],ra,rb,14);
    hub(oak,0x794128,-.111,.093,.131,.116);
    hub(steel,0x53484a,-.111,-.071,.138,.134);
    hub(oxide,0x76503b,.046,.087,.127,.124);
    hub(oak,0x904f30,.087,.139,.105,.084);
    hub(steel,0x484044,.118,.154,.096,.091);
    hub(brass,0x996241,.154,.17,.073,.065);
    hub(steel,0x524a47,.17,.233,.046,.041);
    rod(oxide,0xb27948,[X-.014,R-.066,z+.207*s],[X+.017,R+.068,z+.207*s],.012,.016,7);
    for(let j=0;j<5;j++){
      const a=j*PI*.4;
      bolt(X+.099*cos(a),R+.099*sin(a),z+s*.086,s,.009);
    }
  }

  // The last splinters have fallen in the box. Restrained orange coals
  // collect along some of the newly opened checks.
  board(broken(-.452,.369,false,true,.104),.047,.003,-.662,.787,-.124,
    [1.09,-.95,-.21,'YXZ'],.565,.985);
  board(broken(-.372,.278,true,false,.125),.054,.003,-.443,.746,.175,
    [1.43,.43,.18,'YXZ'],.986,.663);
  for(let j=0;j<19;j++){
    const x=r(-1.14,-.195),z=r(-.395,.39),a=r(-1.27,1.27),len=r(.109,.33);
    const y=.723+r(-.002,.001);
    const p=[[-len*.55,-.025],[-len*.26,-.036],[len*.5,-.023],[len*.19,.004],[len*.46,.023],[-len*.43,.025]];
    const rot=[PI/2,a,0,'YXZ'];
    put(stock(p,.047,.005),coal,[0x403637,0x67605a,0x493e3c,0x2d292a][j%4],x,y,z,rot);
    if(j%3===0)put(stock(rectangle(len*.72,.008),.004),ember,0xea591b,x,y+.024,z,rot);
  }
  const result=finish('불탄 나무 수레');
  const mid=new THREE.Box3().setFromObject(result,true).getCenter(V(0,0,0));
  for(const mesh of result.children)mesh.geometry.translate(-mid.x,0,-mid.z);
  return result;
}
