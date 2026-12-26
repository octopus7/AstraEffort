import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.51,.41,1];
export function createProp(){
  const root=new THREE.Group(), V=THREE.Vector3, pi=Math.PI;
  function finish(){
    // Bake the small hardware and trim into one triangle mesh per finish.
    root.updateMatrixWorld(true);
    const buckets=new Map(), prop=new THREE.Group();
    root.traverse(o=>{
      if(!o.isMesh)return;
      let geo=o.geometry;
      if(geo.index) geo=geo.toNonIndexed();
      geo.applyMatrix4(o.matrixWorld);
      if(!buckets.has(o.material))buckets.set(o.material,[]);
      buckets.get(o.material).push(geo);
    });
    for(const [m,gs] of buckets){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  function mat(name,color,roughness=.66,metalness=0){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m;
  }
  function place(obj,p,x,y,z,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');p.add(obj);return obj;
  }
  const group=(p,...pose)=>place(new THREE.Group(),p,...pose);
  const add=(p,g,m,...pose)=>place(new THREE.Mesh(g,m),p,...pose);
  function box(p,m,w,h,d,x,y,z,r=0,...rot){
    const g=r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.48,h*.48,d*.48,r)):new THREE.BoxGeometry(w,h,d);
    return add(p,g,m,x,y,z,...rot);
  }
  function cyl(p,m,top,bottom,h,x,y,z,n=16,...rot){
    return add(p,new THREE.CylinderGeometry(top,bottom,h,n),m,x,y,z,...rot);
  }
  function dot(p,m,x,y,z,rx,ry=rx,rz=rx,n=10){
    const s=add(p,new THREE.SphereGeometry(1,n,6),m,x,y,z);
    s.scale.set(rx,ry,rz);return s;
  }
  function rod(p,m,a,b,r,R=r,n=10){
    const A=new V(...a), B=new V(...b),mid=A.clone().lerp(B,.5);
    const o=cyl(p,m,R,r,A.distanceTo(B),...mid.toArray(),n);
    o.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());
    return o;
  }
  function sweep(p,m,pts,r,n=12,sides=7){
    const path=new THREE.CatmullRomCurve3(pts.map(pt=>new V(...pt)));
    return add(p,new THREE.TubeGeometry(path,n,r,sides,false),m,0,0,0);
  }
  function turn(p,m,profile,x,y,z,n=20,...rot){
    const geo=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    return add(p,geo,m,x,y,z,...rot);
  }

  const paint=mat('Sea green cart paint',0x218078,.57), edge=mat('Sun faded rails',0x4ca59a,.61),
    dark=mat('Recessed teal molding',0x195250,.63), elm=mat('Oiled elm',0xab602d,.56),
    tan=mat('Worn ash spokes',0xcf8944,.55), oak=mat('Stained oak shadows',0x703f24,.64),
    iron=mat('Blackened wheel iron',0x374345,.51,.45), brass=mat('Worn brass',0xd2a15e,.37,.66),
    line=mat('Cream pinstriping',0xffe1aa,.75), zinc=mat('Galvanized zinc',0x829da3,.56,.45),
    pewter=mat('Rolled zinc lips',0xb7c6c3,.4,.58), copper=mat('Coppered pails',0xb56940,.49,.43),
    inside=mat('Bucket interiors',0x374e44,.94), kraft=mat('Butchers paper',0xd8ac70,.87);
  let seed=344;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const tau=pi*2;
  // A split ash felloe, shrunk-on tire and keyed axle.
  const wheelX=-.352;
  rod(root,iron,[wheelX,.388,-.528],[wheelX,.388,.528],.027,.027,14);
  for(const s of [-1,1]){
    const w=group(root,wheelX,.388,s*.446,0,s>0?0:pi);
    const rim=(m,a,b,d,z=0)=>turn(w,m,[[a,-d],[b,-d],[b,d],[a,d],[a,-d]],0,0,z,36,pi/2);
    rim(iron,.367,.388,.037);
    rim(elm,.324,.37,.034);
    rim(tan,.339,.351,.036);
    rim(brass,.324,.332,.035);
    for(let j=0;j<12;j++){
      const h=group(w,0,0,0,0,0,j*tau/12);
      rod(h,tan,[0,.057,0],[0,.331,0],.024,.014,7);
      cyl(h,elm,.019,.023,.05,0,.104,0,7);
      if(j%2===0)box(h,brass,.029,.041,.074,0,.347,0);
    }
    for(const [m,r,h,z] of [[oak,.078,.141,0],[brass,.082,.025,.052],[dark,.066,.044,.076],[brass,.049,.02,.103],[iron,.029,.021,.119]]){
      cyl(w,m,r,r,h,0,0,z,m===iron?6:16,pi/2)
    }
    const frame=group(root,0,0,s*.277);
    box(frame,oak,1.402,.083,.077,-.188,.478,0,.009);
    box(frame,iron,.133,.108,.101,wheelX,.432,0,.009);
    for(const x of [-.391,-.312])cyl(frame,brass,.013,.013,.018,x,.377,0,6);
    rod(frame,elm,[.373,.45,0],[.462,.046,0],.045,.032,8);
    cyl(frame,iron,.04,.041,.061,.459,.0305,0,10);
    cyl(frame,brass,.042,.042,.018,.45,.065,0,10);
    rod(frame,dark,[.09,.46,0],[.434,.142,0],.024,.018,7);
    // Splayed handles and their turned grips.
    const shaft=group(frame,.371,.481,0,0,0,.298);
    box(shaft,elm,.561,.066,.064,.273,0,0,.012);
    box(shaft,iron,.056,.074,.071,.25,0,0,.006);
    turn(shaft,oak,[[.031,0],[.034,.023],[.026,.05],[.029,.147],[.034,.168],[.03,.181],[0,.187]],.539,0,0,12,0,0,-pi*.5);
    cyl(shaft,brass,.036,.036,.032,.547,0,0,12,0,0,pi*.5);
  }
  rod(root,elm,[.442,.141,-.279],[.442,.141,.279],.023);
  const bed=group(root,-.18,0,0);
  box(bed,oak,1.48,.066,.746,0,.537,0,.012);
  box(bed,dark,1.43,.183,.708,0,.644,0,.012);
  box(bed,elm,1.4,.133,.331,0,.718,-.167,.009);
  box(bed,tan,1.404,.017,.347,0,.791,-.167,.004);
  box(bed,dark,1.408,.024,.331,0,.725,.167,.004);
  for(const s of [-1,1]){
    const wall=group(bed,0,.653,s*.358,0,s>0?0:pi);
    box(wall,paint,1.446,.183,.034,0,0,0,.008);
    for(const y of [-.094,.096]){
      box(wall,edge,1.49,.036,.062,0,y,0,.008);
      box(wall,line,1.44,.009,.007,0,y*.759,.0185)
    }
    for(const x of [-.679,-.218,.218,.679]){
      box(wall,dark,.042,.209,.019,x,0,.02,.005);
      for(const y of [-.069,.069])cyl(wall,brass,.009,.009,.011,x,y,.034,8,pi/2)
    }
    for(const x of [-.45,0,.45]){
      // Small daisies painted on the sideboards.
      const painted=group(wall,x,0,.019);
      for(let i=0;i<6;i++){
        const daisy=group(painted,0,0,0,0,0,i*pi/3);
        const petal=cyl(daisy,line,.015,.015,.003,0,.031,0,6,pi/2);
        petal.scale.z=1.29
      }
      cyl(painted,tan,.017,.017,.005,0,0,.002,10,pi/2);
      for(const d of [-1,1])box(painted,line,.095,.009,.003,.117*d,0,0)
    }
    const end=group(bed,s*.72,.653,0,0,s*pi/2);
    for(const y of [-.045,.046])box(end,paint,.694,.085,.037,0,y,0,.006);
    box(end,edge,.684,.032,.064,0,.095,0,.005);
    for(const x of [-.291,.291]){
      box(end,dark,.049,.208,.024,x,-.009,.022,.005);
      for(const y of [-.074,.066])cyl(end,brass,.01,.01,.009,x,y,.036,8,pi/2)
    }
  }

  // A folded leaf or petal, with a raised central vein and cupped side edges.
  function dye(name,col){const m=mat(name,col,.86);m.side=THREE.DoubleSide;return m}
  const leaves=[dye('Myrtle greens',0x266142),dye('Sage greens',0x568334),dye('Young chutes',0x92ae40)],
    stems=mat('Cut stems',0x4d7835,.94),heart=mat('Golden pollen',0xe99d24,.93),coal=mat('Sunflower seeds',0x643521,.95),
    petals=[
      [dye('Vermilion poppy',0xe23e35),dye('Deep poppy',0xb32236)],
      [dye('Lemon daisy',0xffdc51),dye('Marigold',0xffac24)],
      [dye('Ivory cosmos',0xfff4d2),dye('Pearl cosmos',0xffebbe)],
      [dye('Purple stock',0x7965cc),dye('Lilac stock',0xb195e2)],
      [dye('Pink tea rose',0xf98394),dye('Rose heart',0xcf3557)],
      [dye('Coral tulip',0xff8250),dye('Peach tulip',0xffb07c)]
    ];
  function blade(p,m,base,angle,len,width,lift,curve,point=false){
    const g=new THREE.BufferGeometry(),a=curve*.47, cup=width*.22;
    const pos=[0,0,0,
      -width*.71,lift*.39+a+cup,len*.38,0,lift*.39+a,len*.38,width*.71,lift*.39+a+cup,len*.38,
      -width,lift*.76+a*.75+cup,len*.78,0,lift*.76+a*.75,len*.78,width,lift*.76+a*.75+cup,len*.78,
      0,lift,len];
    if(point){pos[12]*=.57;pos[18]*=.57}
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([.5,0,0,.38,.5,.38,1,.38,0,.78,.5,.78,1,.78,.5,1],2));
    g.setIndex([0,1,2,0,2,3,1,4,5,1,5,2,2,5,6,2,6,3,4,7,5,5,7,6]);
    g.computeVertexNormals();
    add(p,g,m,...base,0,angle)
  }
  function bead(p,m,x,y,z,rx,ry,rz=rx){
    const q=add(p,new THREE.IcosahedronGeometry(1,0),m,x,y,z);q.scale.set(rx,ry,rz)
  }
  function bloom(p,t,size){
    const colors=petals[t];
    if(t===3){
      // Upright spikes with alternating little bells.
      cyl(p,stems,.002,.004,size*2.6,0,size*1.24,0,5);
      for(let i=0;i<9;i++){
        const b=i*2.4,r=size*(.49-.026*i);
        bead(p,colors[i%2],r*.68*Math.cos(b),i*size*.3,r*.68*Math.sin(b),r,r*1.09)
      }
      return
    }
    const daisy=t===1||t===2, count=daisy?10:7;
    for(let j=0;j<count;j++){
      const length=size*(.95+rand()*.13);
      const rise=(daisy?.2:t===5?1.13:.61)+rand()*.28;
      blade(p,colors[j%3===0?1:0],[0,0,0],j*tau/count,length,length*(daisy?.28:.565),length*rise,-size*(daisy?.26:.62))
    }
    if(t===4||t===5){
      for(let j=0;j<5;j++)blade(p,colors[1],[0,.008,0],j*tau/5+.3,size*.53,size*.358,size*(t===5?1.28:.84),-.012)
    }
    bead(p,t===1||t===0?coal:heart,0,size*(daisy?.19:.41),0,size*.372,size*.245)
  }
  function bucket(x,y,z,h,r,t,wrap=false){
    const bin=group(bed,x,y,z);
    const finish=t===2||t===4?copper:zinc, metal=finish===copper?brass:pewter;
    cyl(bin,finish,r,r*.677,h,0,h/2,0,18);
    for(const [f,k] of [[.05,.71],[.83,.969],[.993,1.034]])cyl(bin,metal,r*k,r*k,.016,0,h*f,0,18);
    cyl(bin,inside,r*.945,r*.94,.008,0,h+.006,0,18);
    for(const u of [-1,1]){
      cyl(bin,metal,.023,.023,.019,u*r*.973,h*.785,0,10,0,0,pi/2);
      cyl(bin,brass,.011,.011,.024,u*r,h*.785,0,8,0,0,pi/2)
    }
    // The wire bails are dropped against the tapered walls.
    const d=z>0?1:-1;
    sweep(bin,metal,[[-r,h*.785,0],[-.92*r,h*.632,d*.53*r],[-.61*r,h*.467,d*.797*r],[0,h*.39,d*.864*r],[.61*r,h*.467,d*.797*r],[.92*r,h*.632,d*.53*r],[r,h*.785,0]],.005,14,5);
    rod(bin,oak,[-.041,h*.39,d*.861*r],[.041,h*.39,d*.861*r],.011,.011,8);
    if(wrap){
      const collar=group(bin,0,h,0,.055);
      cyl(collar,kraft,r*1.16,r*.79,.135,0,.062,0,9);
      cyl(collar,inside,r*1.065,r*1.041,.01,0,.13,0,9);
      cyl(collar,line,r*.912,r*.882,.012,0,.031,0,9);
    }
    const foliage=group(bin,0,h+(wrap?.121:0),0);
    const count=t===3?12:13;
    const height=t===3?.336:t===5?.291:t===0?.25:.229;
    for(let i=0;i<18;i++){
      const a=i*2.399,spread=.068+.023*rand();
      blade(foliage,leaves[i%3],[Math.sin(a)*spread,.009,Math.cos(a)*spread],a,.112+rand()*.061,.029+rand()*.024,i%3===0?-.057:.035+rand()*.134,.102,true)
    }
    for(let i=0;i<count;i++){
      const a=i*2.4+.27, k=i<count-5?1:i===count-1?0:.527;
      const radial=k*(.163+rand()*.039),x=radial*Math.sin(a),z=radial*Math.cos(a);
      const y=height*(1.31-.53*k)+rand()*.076;
      rod(foliage,stems,[x*.375,-.008,z*.375],[x,y,z],.005,.003,5);
      for(const d of [-1,1])blade(foliage,leaves[(i+(d===1?1:0))%3],[x*.673,y*.48,z*.673],a+d*1.14,.069+rand()*.038,.017+rand()*.018,.069,.028,true);
      const flower=group(foliage,x,y,z,(t===3?.26:.73)*k+.236*rand(),a,rand()*.41-.2);
      const size=(t===1?.083:t===3?.057:t===5?.056:.067)*(.8+.32*rand());
      bloom(flower,t,size)
    }
  }
  bucket(-.477,.799,-.165,.326,.154,3);
  bucket(.005,.799,-.171,.38,.159,1);
  bucket(.468,.799,-.164,.29,.154,5,true);
  bucket(-.488,.733,.17,.226,.149,2);
  bucket(.002,.733,.167,.25,.156,0);
  bucket(.471,.733,.172,.213,.142,4);
  // Two trailing bunches hang past the rails.
  for(const s of [-1,1]){
    const x=s*.57;
    const pts=[[x,.967,.242],[x+s*.09,.996,.342],[x+s*.14,.932,.405],[x+s*.124,.82,.421],[x+s*.064,.731,.433],[x+s*.111,.627,.443]];
    sweep(bed,stems,pts,.005,10,5);
    for(const i of [2,4]){
      const [u,v,w]=pts[i],a=group(bed,u,v,w+.01,1.37,i===2?.33*s:-.22*s);
      bloom(a,2,.032)
    }
    for(let i=1;i<6;i++){
      for(const d of [-1,1])blade(bed,leaves[(i+(d>0?1:0))%3],pts[i],d*1.13,.085-i*.006,.042-i*.003,-.043,.042,true)
    }
  }
  return finish();
}
