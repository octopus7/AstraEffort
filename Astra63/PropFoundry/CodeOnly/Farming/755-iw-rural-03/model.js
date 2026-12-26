import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.56,.32,1];

// A hand-built hayrick. Loose cut hay beneath a weatherproof long-straw cap.
// The crooked hazel spars and bound tip hold the thatch against the wind.
export function createProp(){
  const root=new THREE.Group();
  root.name='Thatched field hayrick';
  const V=THREE.Vector3, C=THREE.Color;
  const pi=Math.PI,tau=2*pi,{cos,sin,pow}=Math;
  let seed=755;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const jitter=n=>(rand()*2-1)*n;
  const finish=(name,color,vertexColors=false,roughness=.88)=>
    new THREE.MeshStandardMaterial({name,color,vertexColors,roughness,metalness:0});
  const hay=finish('Ripe meadow hay',0xffffff,true);
  const thatch=finish('Combed golden long straw',0xffffff,true);
  const ends=finish('Loose straw tips',0xffffff,true);
  const shade=finish('Deep cut hay',0x825127);
  const rope=finish('Weathered flax rope',0x996038,false,.79);
  const light=finish('Twisted hemp highlights',0xd7a563);
  const spar=finish('Split willow switches',0x794523);
  const bark=finish('Oak pole bark',0x59331c);
  const wood=finish('Fresh cut sapwood',0xd39a57);
  const bind=finish('Tarred binding twine',0x763524);
  ends.side=thatch.side=THREE.DoubleSide;
  // Fine marks follow the two different lays of the straw.
  function strawMap(mat,vertical){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');
    canvas.width=2048;canvas.height=512;
    const g=canvas.getContext('2d');
    g.fillStyle=vertical?'#da9e42':'#b98339';g.fillRect(0,0,2048,512);
    let state=vertical?23:97;
    const rnd=()=>(state=(Math.imul(16807,state)+307)>>>0)/4294967296;
    const colors=vertical?['#a7692b','#ffc868','#f8b843','#ffe299','#945221','#e8a841']:
      ['#914f25','#ffd078','#db9d48','#f0bf60','#60341e','#a1692c'];
    g.lineCap='round';
    for(let i=0;i<12500;i++){
      const x=rnd()*2048,y=rnd()*660-90;
      const a=vertical?pi/2+.13*sin(x/120+y/180)+.14*(rnd()-.5):.42*sin(3*x/245+y/35)+1.22*(rnd()-.5);
      const l=(vertical?250:121)*(.2+rnd()*.84),dx=cos(a)*l,dy=sin(a)*l;
      const b=(rnd()-.5)*(vertical?15:30);
      g.strokeStyle=colors[Math.floor(rnd()*colors.length)];
      g.globalAlpha=.15+rnd()*.6;
      g.lineWidth=.5+2.7*pow(rnd(),3);
      for(const off of [0,x<200?2048:-2048]){
        if(off!==0&&x>=200&&x<=1848)continue;
        g.beginPath();g.moveTo(x+off,y);
        g.quadraticCurveTo(x+off+.48*dx+b*sin(a),y+.45*dy+b*cos(a),x+off+dx,y+dy);
        g.stroke();
      }
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=THREE.RepeatWrapping;map.anisotropy=4;mat.map=map;
  }
  strawMap(hay,false);strawMap(thatch,true);

  const batches=new Map();
  function add(g,m){
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function tube(m,path,r,n,sides=6,closed=false){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path,closed),n,r,sides,closed),m);
  }
  function between(m,a,b,r0,r1,n=10) {
    const axis=b.clone().sub(a),c=a.clone().lerp(b,.5);
    const g=new THREE.CylinderGeometry(r1,r0,axis.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
    g.translate(...c.toArray());add(g,m);
  }
  function band(m,nu,nv,point,shadeAt) {
    const pos=[],col=[],uv=[],idx=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,t=j/nv,k=pos.length/3;
      pos.push(...point(u*tau,t).toArray());
      uv.push(u,t);
      if(shadeAt)col.push(...shadeAt(u*tau,t).toArray());
      if(i<nu&&j<nv)idx.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(shadeAt)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.setIndex(idx);g.computeVertexNormals();add(g,m);
  }
  const rough=(a,t)=>.021*sin(5*a+3*t)+.014*cos(13*a-5*t)+.011*sin(29*a+t*3);
  const ringPoint=(a,r,y)=>new V(r*sin(a),y,.955*r*cos(a));
  function stack(a,t,d=0) {
    const h=1.53*t;
    const r=1.08+.142*sin(pi*pow(t,.71))+.041*sin(t*5*pi)-.045*t+.046*cos(3*a+t)+rough(a,t)+d;
    return ringPoint(a,r,h+.025*sin(6*a+6*t)*sin(pi*t)).add(new V(.036*t,0,.027*t));
  }
  band(hay,100,16,(a,t)=>stack(a,t),(a,t)=>{
    const v=.64+.44*sin(pi*pow(t,.84))+.044*sin(a*9+t*7)+.036*sin(24*a-7*t);
    return new C(0xffdf9f).multiplyScalar(v*(.92-.69*THREE.MathUtils.smoothstep(t,.46,.79)));
  });
  // The base and hood return inwards, keeping the underside closed.
  band(shade,100,1,(a,t)=>stack(a,0).multiplyScalar(t));
  const hEdge=a=>1.305+.042*sin(3*a+.3)+.039*sin(7*a)+.025*sin(16*a)+.016*cos(41*a);
  function cap(a,t,d=0) {
    const twist=a+.086*sin(2*t+2*a)*t+.08*t;
    const r=.093+1.393*pow(Math.max(0,1-t),.80)+
      (1-t)*(.039*cos(3*a)+.04*sin(5*a-1)+.023*cos(32*a)+rough(a,t))+
      .019*sin(5*t*pi)*sin(pi*t)+d;
    return ringPoint(twist,r,THREE.MathUtils.lerp(hEdge(a),2.894,t)+.08*sin(pi*t))
      .add(new V(.117*t+.022,.0,-.062*t));
  }
  band(shade,160,2,(a,t)=>cap(a,0).lerp(new V(.022,1.318,0),1-t));
  band(thatch,160,13,(a,t)=>cap(a,t),(a,t)=>{
    const l=.74+.32*sin(pi*t)+.133*cos(32*a)+.06*sin(13*a-2*t)+.06*sin(8*a+3*t)+.04*cos(61*a);
    return new C(0xfff1c4).multiplyScalar(l);
  });
  band(shade,48,1,(a,t)=>cap(a,1).lerp(new V(.139,2.904,-.062),t));

  // The overhanging locks have rolled edges, opening out into jagged tips.
  const pos=[],uv=[],color=[],idx=[];
  function blade(points,width,normal,tint,rootShade=.72) {
    for(let i=0;i<points.length;i++){
      const t=i/(points.length-1),k=pos.length/3;
      const dir=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      const half=dir.cross(normal).normalize().multiplyScalar(width*(i===points.length-1?.09:.47+.16*sin(t*pi)));
      const lum=rootShade+(1-rootShade)*t;
      for(const s of [-1,1]){
        pos.push(...points[i].clone().addScaledVector(half,s).toArray());uv.push((1+s)*.5,t);
        color.push(...tint.clone().multiplyScalar(lum*(s>0?.91:1)).toArray());
      }
      if(i>0)idx.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  const stalks=[0xeeb149,0xc8852c,0xffcb68,0xd69634,0x9c5c23,0xe1a33a,0xf9c86a,0xdda049];
  const tint=()=>new C(stalks[Math.floor(rand()*stalks.length)]);
  const out=a=>new V(sin(a),0,cos(a));
  for(let i=0;i<415;i++){
    const a=(i+jitter(.5))/415*tau;
    const reach=.06+.095*rand()+.028*cos(a*32);
    const b=a+jitter(.034);
    const q=cap(b,0,jitter(.027));
    blade([cap(a,.156+rand()*.1,-.035),cap((a+b)/2,.078,.012),q,
      q.clone().add(new V(.044*sin(b)+jitter(.027),-reach,.044*cos(b)+jitter(.027)))],
      .019+rand()*.042,out(a),tint(),.85);
  }
  for(let i=0;i<340;i++){
    const a=rand()*tau,t=.075+rand()*.73,l=.087+rand()*.114;
    const b=a+jitter(.025),w=.013+rand()*.018;
    blade([cap(a,t+l,-.014),cap((a+b)/2,t+l*.5,.019),cap(b,t,.026+rand()*.028)],w,out(a),tint());
  }
  // Loose ends in the stack itself lean in different directions at each lift.
  for(let i=0;i<650;i++){
    const a=tau*rand(),t=.05+.746*rand(),dx=.08+.116*rand();
    const dt=jitter(Math.min(.063,t-.023)),d=.017+rand()*.051;
    const c=tint().multiplyScalar((.64+.17*rand())*(1-.64*THREE.MathUtils.smoothstep(t,.48,.78)));
    blade([stack(a-dx,t-dt,-.022),stack(a,t,d*.67),stack(a+dx,t+dt,d)],
      .009+rand()*.028,out(a),c);
  }
  for(let i=0;i<183;i++) {
    const a=rand()*tau,b=a+jitter(.107);
    const c=stack(b,0,.061+rand()*.108);
    c.y=.022+rand()*.033;
    blade([stack(a,.20,-.02),stack(a,.089,.021),c],.019+rand()*.046,out(a),tint().multiplyScalar(.67));
  }

  const bundles=7;
  for(let i=0;i<bundles;i++){
    const a=tau*(i+.63)/bundles;
    const b=a+.07*sin(3*a);
    const path=[];
    for(let k=0;k<=18;k++){
      const t=k/19;
      path.push(cap(THREE.MathUtils.lerp(a,b,t)+.03*sin(4*t),t,.029));
    }
    tube(spar,path,.019,22);
    const p=cap(a,.007,.02),q=cap(a+.01,.12,.03);
    between(spar,p.clone().add(new V(.02*sin(a),-.09,.02*cos(a))),q,.025,.021);
  }
  // Two cords holding the courses down, with staggered half hitches at the spars.
  function tension(a,t) {
    const v=new V();
    for(let j=-3;j<=3;j++)v.add(cap(a+.027*j,t,.05));
    return v.multiplyScalar(1/7);
  }
  function circular(m,t,r,shift=0){
    const path=[];
    for(let i=0;i<100;i++){
      const a=tau*i/100;
      path.push(tension(a,t+shift+.009*cos(a*bundles-1.1)+.009*sin(a*3)));
    }
    tube(m,path,r,112,6,true);
  }
  circular(rope,.198,.019);
  circular(light,.198,.011,.015);
  for(let i=0;i<bundles;i++){
    const a=tau*(i+.63)/bundles;
    const ang=a+.018+.013*sin(3*a);
    const p=tension(ang,.198+.009*cos(ang*bundles-1.1)+.009*sin(ang*3));
    for(const d of [-.011,.011]) {
      const knot=new THREE.TorusGeometry(.032,.009,5,10);
      knot.rotateY(pi/2);knot.rotateZ(.35);knot.rotateY(ang);
      knot.translate(p.x+d*cos(ang),p.y+.005,p.z-d*sin(ang));add(knot,bind);
    }
  }

  // A protruding central pole, surrounded by a tied fan of straw.
  between(bark,new V(.13,2.6,-.06),new V(.169,3.116,-.069),.071,.056);
  between(wood,new V(.169,3.113,-.069),new V(.169,3.122,-.069),.05,.05);
  for(let i=0;i<98;i++){
    const a=rand()*tau;
    const p=cap(a,.9,-.018),q=cap(a,.986,.015);
    const tip=q.clone().add(new V(.058*sin(a)+jitter(.041),.125+rand()*.159,.05*cos(a)+jitter(.035)));
    blade([p,q,tip],.024+rand()*.044,out(a),tint(),.8);
  }
  for(let j=0;j<4;j++) {
    const g=new THREE.TorusGeometry(.172-.013*j,.018,6,22);
    g.rotateX(pi/2);g.translate(.132,2.846+.028*j,-.059);add(g,j%3?bind:rope);
  }
  const blades=new THREE.BufferGeometry();
  blades.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  blades.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  blades.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  blades.setIndex(idx);blades.computeVertexNormals();add(blades,ends);
  for(const [mat,geos] of batches) {
    const o=new THREE.Mesh(mergeGeometries(geos,false),mat);
    o.name=mat.name;
    root.add(o);
  }
  const mid=new THREE.Box3().setFromObject(root,true).getCenter(new V());
  for(const o of root.children)o.position.set(-mid.x,0,-mid.z);
  return root;
}
