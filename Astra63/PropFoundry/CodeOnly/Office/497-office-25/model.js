import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.525,.585,1];

// Ten-station direct-call interphone. The cast housing has a tilted upper lip.
export function createProp(){
  const root=new THREE.Group();
  root.scale.setScalar(.001);
  root.name='Desk interphone';
  const PI=Math.PI, V=THREE.Vector3, slope=.342, pitch=Math.atan(slope);
  const mat=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const green=mat('Deep peacock stove enamel',0x155154,.42,.245);
  const dark=mat('Dark green cast iron returns',0x123135,.33,.36);
  const deck=mat('Baked pine green switch panel',0x214743,.28,.35);
  const walnut=mat('Oxblood stained wooden plinth',0x743523,.12,.37);
  const brass=mat('Worn yellow brass edges',0xedb95e,.8,.25);
  const old=mat('Brown brass castings',0xa46c33,.66,.35);
  const copper=mat('Polished copper bell',0xcf7846,.8,.29);
  const nick=mat('Brushed nickel sockets',0xbcc6c5,.83,.3);
  const black=mat('Hard black rubber',0x232328,.08,.245);
  const dull=mat('Fine fluting on grip',0x343336,.11,.32);
  const inside=mat('Sound holes and unlit recesses',0x13151a,.05,.58);
  const cream=mat('Cream porcelain keys',0xf0d39c,.07,.28);
  const fire=mat('Vermilion enamel ring key',0xb53322,.17,.235);
  const wool=mat('Wine coloured woven cord',0x793830,.02,.87);
  const thread=mat('Buff silk tracer',0xc39257,.04,.74);
  function at(parent,obj,x=0,y=0,z=0){
    parent.add(obj);obj.position.set(x,y,z);return obj;
  }
  function box(p,m,x,y,z,w,h,d,r=0){
    return at(p,new THREE.Mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m),x,y,z);
  }
  function spindle(p,m,shape,s=24){
    return at(p,new THREE.Mesh(new THREE.LatheGeometry(shape.map(([h,r])=>new THREE.Vector2(r,h)),s),m));
  }
  function wire(p,m,path,r,n=12,s=8){
    const curve=new THREE.CatmullRomCurve3(path.map(a=>new V(...a)));
    return at(p,new THREE.Mesh(new THREE.TubeGeometry(curve,n,r,s),m));
  }
  function screw(p,x,y,z,r=2.65){
    const cap=spindle(p,brass,[[-.8,r],[.4,r],[1,r*.71],[1.07,0]],12);
    cap.position.set(x,y,z);
    box(cap,inside,0,1,0,r*1.45,.23,.55).rotation.y=.2*(x+y+z);
  }

  // Rounded rectangular courses, each with its own batter and corner radii.
  function course(m,sections){
    const coords=[],indices=[],uv=[];
    const count=24;
    for(let j=0;j<sections.length;j++){
      const [height,width,length,r,s=0]=sections[j];
      for(let i=0;i<count;i++){
        const c=Math.floor(i/6), angle=(c+(i%6)/5)*PI/2;
        const x=(c===1||c===2?-1:1)*(width/2-r)+Math.cos(angle)*r;
        const z=(c<2?1:-1)*(length/2-r)+Math.sin(angle)*r;
        coords.push(x,height-s*z,z);uv.push(.5+x/260,.5+z/240);
        if(j){
          const a=(j-1)*count+i,b=(j-1)*count+(i+1)%count;
          indices.push(a,a+count,b,b,a+count,b+count);
        }
      }
    }
    const top=(sections.length-1)*count;
    for(let i=1;i<count-1;i++){
      indices.push(0,i,i+1,top,top+i+1,top+i);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
    return at(root,new THREE.Mesh(g,m));
  }

  for(const x of [-90,90])for(const z of [-78,78]){
    const foot=spindle(root,black,[[0,0],[0,12],[1,14],[7,14],[8,0]],16);
    foot.position.set(x,0,z);
  }
  course(walnut,[[6,218,192,22],[6.5,225,199,24],[9,229,203,25],
    [13,229,203,25],[16,225,199,24],[17,219,193,21]]);
  course(old,[[16.5,221,195,22],[17.3,224,198,23],[19,224,198,23],[20,219,193,21]]);
  course(dark,[[19.8,219,193,21],[20.6,225,199,23],[23,227,201,24],
    [26,226,200,24],[29,218,192,21],[30,214,188,20]]);
  course(green,[[29,213,187,19],[31,211,185,18],[37,210,184,18],
    [76,207,181,17,slope],[80,207,181,17,slope],[82,210,184,18,slope]]);
  course(brass,[[81.5,209,183,17,slope],[82.6,213,187,19,slope],[84.7,213,187,19,slope],[85,209,183,17,slope]]);
  course(green,[[84.9,210,184,18,slope],[86.3,215,189,20,slope],
    [88.5,216,190,20,slope],[90,214,188,19,slope],[91,210,184,18,slope],[91.5,205,179,16,slope]]);

  // Inclined selector bank and the separate spring-return call button.
  const keys=at(root,new THREE.Group(),0,91.45,0);
  keys.rotation.x=pitch;
  box(keys,old,0,.85,23,186,3.8,125,4);
  box(keys,brass,0,2.3,23,184,2.1,123,2);
  box(keys,deck,0,3,23,179,2.6,118,3);
  for(const x of [-84,84])for(const z of [-30,76])screw(keys,x,4.3,z);
  for(let row=0;row<2;row++)for(let j=-2;j<=2;j++){
    const key=at(keys,new THREE.Group(),j*34,4.1,row*36-12);
    spindle(key,old,[[0,0],[0,12.5],[2,13.1],[3.3,12.3],[3.3,0]],16);
    spindle(key,brass,[[2.8,11],[3.1,12.7],[4.6,12.1],[4.9,9.2],[3.1,9.2]],18);
    spindle(key,inside,[[3,9.5],[3.6,9.5],[3.6,0]],16);
    spindle(key,nick,[[3.2,6],[9.8,6],[10.5,0]],14);
    spindle(key,cream,[[8,0],[8,7.6],[9.6,9.4],[14,9.4],[15.5,8.6],[16.2,6.6],[16,0]],20);
  }
  box(keys,brass,0,5.6,61,75,5.6,24,3);
  box(keys,inside,0,7.1,61,67,4.5,19,3);
  box(keys,fire,0,12,61,60,12.3,14.6,4.6);
  for(const x of [-58,58])box(keys,old,x,4.65,61,25,1.4,2,.6);

  // Twin posts carry the switch forks. Hook contacts are sprung into the stems.
  for(const x of [-57,57]){
    const fork=at(root,new THREE.Group(),x,112,-59);
    const flange=spindle(fork,old,[[-4,0],[-4,17],[1,18],[3,17],[6,13],[7,0]],22);
    flange.rotation.x=pitch;
    spindle(fork,brass,[[3,0],[3,12],[6,12],[9,10],[11,8],[15,7],[29,7],
      [32,9],[34,10],[37,10],[39,7],[41,5],[42,0]],20);
    spindle(fork,dark,[[13,7],[14,8.4],[17,8.4],[18,7.4],[28,7.4],[29,8.4],[31,8.4],[32,7]],20);
    for(const k of [-1,1]){
      wire(fork,brass,[[0,39,0],[0,42,k*7],[0,47,k*16],[0,56,k*21],
        [0,66,k*21.5],[0,68,k*22]],4.3,11);
      at(fork,new THREE.Mesh(new THREE.SphereGeometry(5.1,10,7),old),0,68,k*22);
    }
    spindle(fork,black,[[38,0],[38,7],[42,7],[43,5],[43,0]],15);
  }
  // Horizontal receiver. Turned hard rubber, end ferrules and copper sound boxes.
  const handle=at(root,new THREE.Group(),0,170,-59);
  handle.rotation.z=-PI/2;
  spindle(handle,black,[[-100,0],[-100,9],[-78,10],[-72,14],[-68,15.3],[-61,15.3],
    [-51,15.5],[-32,14.7],[-15,14.2],[0,14],[15,14.2],[32,14.7],[51,15.5],
    [61,15.3],[68,15.3],[72,14],[78,10],[100,9],[100,0]],28);
  for(let i=-4;i<=4;i++){
    const r=14.28+.105*Math.abs(i);
    spindle(handle,dull,[[-.85,r-.55],[-.4,r],[.4,r],[.85,r-.55]],20).position.y=i*7;
  }
  for(const k of [-1,1]){
    const ferrule=at(handle,new THREE.Group());
    ferrule.rotation.z=k===1?0:PI;
    spindle(ferrule,brass,[[64,14],[65,17],[68,17.5],[70,16.5],[72,14],
      [75,12.6],[80,12.6],[83,15.5],[89,16],[90,10]],22);
    spindle(ferrule,old,[[70,16],[71,16.4],[72.5,14],[73,13]],22);
  }
  const ear=at(root,new THREE.Group(),-108,170,-59);
  ear.rotation.set(PI/2+.135,0,-.095,'ZXY');
  spindle(ear,old,[[-25,0],[-25,10],[-22,17],[-17,23],[-12,26],[4,26],[6,24],[6,0]],30);
  spindle(ear,copper,[[-16,22],[-14,26],[-10,27.5],[2,27.5],[5,27],[6,25]],30);
  spindle(ear,brass,[[-10,27],[-9,28],[-7,28],[-6,27]],30);
  spindle(ear,black,[[4,0],[4,26],[7,29.5],[11,31],[17,31],[21,29.5],
    [23,26],[23,21],[21.5,18],[18,15],[16.5,12],[16,0]],34);
  for(let i=0;i<7;i++){
    const a=i*PI/3,r=i<6?7.1:0;
    spindle(ear,inside,[[16,2.1],[17.4,2.1],[17.4,0]],9).position.set(r*Math.sin(a),0,r*Math.cos(a));
  }
  const speaker=at(root,new THREE.Group(),111,170,-59);
  speaker.rotation.set(PI/2+.14,-.14,0,'YXZ');
  spindle(speaker,copper,[[-29,0],[-29,9],[-27,16],[-22,23],[-16,28],[-10,31],
    [-2,32],[6,32],[9,33],[11,34],[14,34],[16,31],[16,0]],34);
  spindle(speaker,brass,[[8,32],[9,34.7],[11,35.2],[14,35.2],[15,33]],34);
  spindle(speaker,dark,[[15,0],[15,30.5],[17,30],[19,27],[19,0]],30);
  for(let i=0;i<4;i++)screw(speaker,24*Math.sin(PI*.5*i),19,24*Math.cos(PI*.5*i),2.35);
  spindle(speaker,brass,[[18,0],[18,18],[20,20],[23,19],[24,16],[24,0]],26);
  spindle(speaker,black,[[22,0],[22,16],[25,17],[28,14],[34,13.5],[39,15],[45,20],
    [51,27],[55,30],[58,30],[60,28],[60,25],[57,22],[52,18],[47,14],[41,10.5],[36,10],[35,0]],32);
  for(let i=0;i<7;i++){
    const a=i*PI/3, r=i<6?5.9:0;
    spindle(speaker,inside,[[35,1.65],[36.5,1.65],[36.5,0]],8).position.set(r*Math.sin(a),0,r*Math.cos(a));
  }
  for(const [p,y] of [[ear,-25],[speaker,-29]]){
    const cap=at(p,new THREE.Group(),0,y,0);
    cap.rotation.x=PI;
    spindle(cap,brass,[[-2,0],[-2,12],[1,11],[2,8],[2,0]],18);
    screw(cap,0,2,0,4);
  }
  // Rear line terminals and side sound louvers.
  const back=at(root,new THREE.Group(),0,71,-91);
  back.rotation.x=-PI/2;
  box(back,dark,0,1,0,145,6,39,3);
  for(const x of [-50,-25,0,25,50]){
    const post=at(back,new THREE.Group(),x,2,0);
    spindle(post,black,[[0,0],[0,10],[3,10],[6,7],[8,8.6],[10,8.6],[11,0]],14);
    spindle(post,old,[[10,0],[10,5],[15,5],[16,7],[19,7],[20,0]],12);
    screw(post,0,20,0,4);
  }
  for(const k of [-1,1]){
    const vent=at(root,new THREE.Group(),104*k,58,-30);
    vent.rotation.z=-k*PI/2;
    for(let i=0;i<4;i++){
      const w=61-i*6;
      box(vent,inside,(9-i*6)*k,1,-i*3,3.5,2.5,w,1.2);
      box(vent,green,(7.3-i*6)*k,2.1,-i*3,1.8,3,w+1,1);
    }
  }
  for(const [x,y,z] of [[140,170,-62],[103,48,37]]){
    const bush=at(root,new THREE.Group(),x,y,z);
    bush.rotation.z=-PI/2;
    spindle(bush,old,[[-5,0],[-5,9],[0,9],[3,8],[4,6],[11,5],[11,0]],16);
    spindle(bush,brass,[[3,7],[3.6,7.3],[5,7],[5.5,5.8]],16);
  }
  const flex=wire(root,wool,[[149,170,-62],[163,170,-62],[182,156,-57],[190,130,-46],
    [196,99,-28],[201,62,3],[197,32,33],[183,24,53],[160,27,62],
    [135,42,51],[121,48,39],[112,48,37]],3.9,67,10);
  const g=flex.geometry, curve=g.parameters.path, tracer=[];
  for(let i=0;i<=204;i++){
    const t=i/204,a=PI*38*t,j=Math.round(t*67);
    tracer.push(curve.getPointAt(t).addScaledVector(g.normals[j],3.87*Math.cos(a))
      .addScaledVector(g.binormals[j],3.87*Math.sin(a)));
  }
  at(root,new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tracer),204,.5,4),thread));
  return root;
}
