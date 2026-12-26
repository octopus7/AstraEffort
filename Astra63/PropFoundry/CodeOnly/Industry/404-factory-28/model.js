import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Belt-driven guillotine for steel plate, with progressive rake and clutch trip treadle.
export const view=[0.656,0.375,1];
export function createProp(){
  const pi=Math.PI, tau=2*pi, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const materials=new Map();
  function mat(name, color, metalness=.43, roughness=.46) {
    const surface=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    materials.set(surface,{p:[],n:[],c:[]});
    return surface;
  }
  // Bake each casting into the batch for its finish. Vary the patina in object space.
  function part(geometry,m,x,y,z,axis='z') {
    if(axis==='x') geometry.rotateY(pi/2);
    else if(axis==='y') geometry.rotateX(-pi/2);
    else if(axis.isQuaternion) geometry.applyQuaternion(axis);
    else if(Array.isArray(axis)) geometry.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...axis)));
    geometry.translate(x,y,z);
    const b=materials.get(m), {position:p,normal:n}=geometry.attributes, idx=geometry.index;
    for(let j=0;j<(idx?idx.count:p.count);j++){
      const i=idx?idx.getX(j):j, x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const nx=n.getX(i), ny=n.getY(i), nz=n.getZ(i);
      const wear= .946+.037*Math.cos(x*8+z*3)*Math.sin(y*9-z*7)+.05*ny-.19*Math.exp(-Math.abs(y)*5);
      b.p.push(x,y,z); b.n.push(nx,ny,nz); b.c.push(wear,wear*.998,wear*.988);
    }
    geometry.dispose();
  }
  function finish() {
    const group=new THREE.Group();
    for(const [surface,b] of materials){
      if(!b.p.length) continue;
      const meshData=new THREE.BufferGeometry();
      for(const [key,data] of [['position',b.p],['normal',b.n],['color',b.c]]) meshData.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
      const mesh=new THREE.Mesh(meshData,surface);
      mesh.name=surface.name; group.add(mesh);
    }
    const center=new THREE.Box3().setFromObject(group,true).getCenter(V(0,0,0));
    for(const m of group.children) m.geometry.translate(-center.x,0,-center.z);
    return group;
  }
  function box(m,x,y,z,w,h,d,bevel=.012,orientation='z'){
    part(bevel?new RoundedBoxGeometry(w,h,d,1,Math.min(bevel,.46*Math.min(w,h,d))):new THREE.BoxGeometry(w,h,d),m,x,y,z,orientation);
  }
  function shape(points) {
    const s=new THREE.Shape();
    for(const [i,[x,y]] of points.entries()) i?s.lineTo(x,y):s.moveTo(x,y);
    s.closePath();
    return s;
  }
  function cast(m,x,y,z,points,depth,axis='z',edge=.01) {
    const s=Array.isArray(points)?shape(points):points;
    const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*edge,bevelEnabled:!!edge,bevelSegments:1,bevelThickness:edge,bevelSize:edge,curveSegments:5});
    part(g.translate(0,0,-depth*.5+edge),m,x,y,z,axis);
  }
  // Turned profile [radius, station] with crisp shoulders and smooth circular faces.
  function turn(m,x,y,z,path,axis='y',count=24) {
    const p=[], n=[], idx=[];
    for(let j=1;j<path.length;j++){
      const [r0,h0]=path[j-1], [r1,h1]=path[j],dh=h1-h0,dr=r0-r1,l=Math.hypot(dh,dr);
      if(l===0)continue;
      for(let i=0;i<=count;i++){
        const a=tau*i/count, c=Math.cos(a), s=Math.sin(a), k=p.length/3;
        p.push(r0*c,r0*s,h0,r1*c,r1*s,h1);
        for(let v=0;v<2;v++)n.push(c*dh/l,s*dh/l,dr/l);
        if(i<count){ if(r0)idx.push(k,k+2,k+1); if(r1)idx.push(k+1,k+2,k+3); }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(idx);
    part(g,m,x,y,z,axis);
  }
  function cyl(m,x,y,z,r,length,axis='y',count=24,chamfer=0) {
    const h=length/2, b=Math.min(h*.8,chamfer,r*.4);
    turn(m,x,y,z, b?[[0,-h],[r-b,-h],[r,-h+b],[r,h-b],[r-b,h],[0,h]]:[[0,-h],[r,-h],[r,h],[0,h]],axis,count);
  }
  function ring(m,x,y,z,inner,outer,width,axis='y',count=28) {
    const h=width/2;
    turn(m,x,y,z,[[inner,-h],[outer,-h],[outer,h],[inner,h],[inner,-h]],axis,count);
  }
  function rod(m,a,b,r,sides=10) {
    const start=V(...a),end=V(...b), mid=start.clone().lerp(end,.5);
    cyl(m,mid.x,mid.y,mid.z,r,start.distanceTo(end),new THREE.Quaternion().setFromUnitVectors(V(0,0,1),end.sub(start).normalize()),sides);
  }
  function pipe(m,points,r,resolution=20) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal');
    part(new THREE.TubeGeometry(curve,resolution,r,8,false),m,0,0,0);
  }


  const pine=mat('Bottle green castings',0x2c685a,.36,.45);
  const rim=mat('Worn green rib edges',0x478872,.41,.4);
  const forest=mat('Shadow green webs',0x1c443e,.42,.51);
  const cream=mat('Pale wheat carriage enamel',0xe5c488,.37,.39);
  const honey=mat('Oxidised ochre rebates',0xb18453,.39,.44);
  const stripe=mat('Ivory edge lining',0xffdf9d,.37,.38);
  const red=mat('Carmine wheel enamel',0xa33625,.39,.39);
  const black=mat('Forged shaft iron',0x2f3d47,.63,.43);
  const steel=mat('Cast steel guide plates',0x687887,.66,.36);
  const knife=mat('Ground shear tool',0xb7c8cf,.76,.27);
  const cut=mat('Honed cutting edge',0xe1eef0,.84,.23);
  const brass=mat('Antique bearing bronze',0xb97b33,.64,.35);
  const gold=mat('New brass fasteners',0xebb65d,.67,.3);
  const sect=p=>p.map(([z,y])=>[-z,y]);

  // C-shaped side castings, with an extended toe at the shear bed and an arch to the shaft.
  const side=sect([[-.822,.085],[.513,.085],[.505,.196],[.408,.3],[.346,.565],[.352,.732],[.463,.808],[.465,.943],[.268,.979],[.091,.979],[.05,1.071],[.051,1.884],[-.049,1.991],[-.316,2.11],[-.563,2.11],[-.683,2.006],[-.691,1.873],[-.623,1.386],[-.598,1.085],[-.649,.614],[-.743,.266],[-.822,.2]]);
  const pattern=sect([[-.714,.194],[.382,.194],[.274,.432],[.247,.723],[.138,.807],[-.434,.807],[-.53,.732],[-.562,.462]]);
  const hood=sect([[-.479,.945],[-.09,.945],[-.065,1.82],[-.419,1.977],[-.545,1.942],[-.495,1.525]]);
  for(const s of [-1,1]){
    const x=1.327*s;
    box(black,x,.031,-.146,.409,.062,1.487,.015);
    box(pine,x,.108,-.146,.402,.119,1.489,.026);
    cast(pine,x,0,0,side,.22,'x',.024);
    for(const off of [-.112,.112]){
      const dir=Math.sign(off);
      cast(rim,x+off,0,0,pattern,.038,'x',.006);
      cast(forest,x+off+dir*.022,0,0,pattern.map(([u,y])=>[.189+.887*(u-.189),.506+.86*(y-.506)]),.022,'x',.004);
    }
    cast(forest,x+s*.116,0,0,hood,.023,'x',.008);
    cast(pine,x+s*.138,0,0,hood.map(([u,y])=>[.275+.679*(u-.275),1.43+.878*(y-1.43)]),.033,'x',.005);
    for(const z of [-.77,.477]){
      for(const a of [-1,1]){
        cyl(black,x+a*.142,.179,z,.046,.034,'y',12);
        cyl(steel,x+a*.142,.212,z,.033,.049,'y',6);
      }
    }
    box(forest,x,.881,-.044,.253,.079,1.052,.012);
    box(rim,x,.939,-.014,.274,.05,1.002,.01);
    // Long slide with adjustable gib, bronze pads and an oil pot at the crown.
    box(black,x,1.535,.064,.258,.888,.127,.012);
    box(pine,x,1.552,.149,.228,.882,.092,.016);
    box(rim,x,1.549,.195,.154,.766,.026,.005);
    box(brass,x-s*.113,1.547,.149,.039,.887,.112,.006);
    for(const y of [1.209,1.53,1.867]){
      cyl(black,x,y,.219,.047,.038,'z',12);
      cyl(gold,x,y,.244,.033,.039,'z',6);
    }
    box(black,x,2.002,.043,.294,.069,.338,.011);
    cyl(brass,x,2.079,.041,.048,.131,'y',12);
    turn(gold,x,2.117,.041,[[.037,0],[.074,.021],[.074,.11],[.061,.125],[0,.125]],'y',16);
    cyl(black,x,2.257,.041,.024,.032,'y',8);
    // Main shaft bearings and the offset drive links.
    cyl(black,x,1.885,-.447,.237,.299,'x',28,.014);
    cyl(brass,x,1.885,-.447,.188,.338,'x',24,.011);
    cyl(steel,x,1.885,-.447,.126,.39,'x',20,.011);
    const ux=s*1.049;
    cyl(black,ux,1.885,-.447,.218,.187,'x',24,.014);
    cyl(brass,ux,1.847,-.406,.162,.215,'x',24,.013);
    rod(steel,[ux,1.848,-.406],[ux,1.589,-.034],.079,12);
    cyl(black,ux,1.623,-.093,.113,.195,'x',20,.009);
    cyl(gold,ux,1.623,-.093,.071,.218,'x',6);
  }
  cyl(steel,0,1.885,-.447,.099,3.861,'x',24);
  cyl(black,0,.429,-.43,.077,2.945,'x',16);
  for(const s of [-1,1]){
    cyl(brass,s*1.491,.429,-.43,.102,.093,'x',16,.01);
    cyl(steel,s*1.561,.429,-.43,.065,.074,'x',6);
  }
  // The front apron is arched high enough for the full-width treadle to swing.
  const apron=shape([[-1.266,.313],[-1.129,.347],[-.996,.496],[-.892,.582],[-.668,.624],[.668,.624],[.892,.582],[.996,.496],[1.129,.347],[1.266,.313],[1.266,.908],[-1.266,.908]]);
  cast(pine,0,0,.239,apron,.194,'z',.019);
  box(forest,0,.762,.341,2.267,.185,.043,.016);
  box(rim,0,.763,.368,2.156,.097,.031,.008);
  for(const s of [-1,1]){
    for(const x of [.339,.991])cyl(gold,s*x,.761,.405,.033,.052,'z',6);
    // Foot linkage passes through the castings to the clutch at the rear.
    const x=1.091*s;
    cyl(brass,x,.429,-.43,.121,.164,'x',17,.009);
    rod(black,[x,.429,-.43],[x,.166,.893],.048,10);
    cyl(steel,x,.165,.893,.066,.162,'x',14);
    cyl(gold,s*1.177,.165,.893,.042,.044,'x',6);
  }
  box(pine,0,.17,.896,2.236,.097,.219,.019,[.123,0,0]);
  box(black,0,.221,.891,1.877,.031,.199,.007,[.123,0,0]);
  for(const z of [.818,.862,.906,.95])box(steel,0,.24-(z-.88)*.123,z,1.826,.014,.015,.003);
  pipe(steel,[[-1.47,.429,-.431],[-1.524,.553,-.492],[-1.52,.928,-.519],[-1.524,1.461,-.539],[-1.573,1.739,-.506]],.026,19);

  // Stationary lower knife and steel infeed bed with adjustable squaring fences.
  box(black,0,.924,.304,2.689,.132,.639,.015);
  box(steel,0,.991,.303,2.734,.058,.645,.01);
  box(knife,0,1.02,.052,2.53,.035,.103,.004);
  box(brass,0,1.019,.558,2.674,.009,.083,.003);
  for(let j=-24;j<=24;j++)box(black,j*.053,1.024,.542,j%4?.003:.006,.003,j%4?.031:.058,0);
  for(const s of [-1,1]){
    const x=s*.907;
    box(pine,x,.915,.872,.152,.144,.738,.012);
    box(steel,x,.991,.897,.157,.057,.705,.008);
    box(black,x,1.019,.922,.044,.011,.543,0);
    box(rim,x,.926,1.224,.181,.133,.065,.007);
    cyl(brass,x,.935,1.275,.042,.055,'z',6);
    rod(black,[x,.645,.26],[x,.861,1.118],.045,8);
    box(black,s*1.22,1.05,.345,.08,.061,.446,.007);
    for(const z of [.189,.487])cyl(gold,s*1.22,1.092,z,.028,.034,'y',6);
  }

  // Moving carriage with the progressively raked upper knife.
  const slope=.106;
  const height=x=>1.303+slope*x;
  const bevel=[[-1.177,height(-1.177)],[1.177,height(1.177)],[1.177,height(1.177)+.183],[-1.177,height(-1.177)+.183]];
  cast(knife,0,0,-.027,bevel,.081,'z',.006);
  cast(cut,0,0,.016,[bevel[0],bevel[1],[1.177,height(1.177)+.029],[-1.177,height(-1.177)+.029]],.015,'z',.002);
  const head=[[-1.201,1.351],[1.201,1.605],[1.201,1.909],[1.066,1.987],[.503,2.012],[.361,2.052],[-.361,2.052],[-.503,2.012],[-1.066,1.987],[-1.201,1.909]];
  cast(cream,0,0,-.033,head,.248,'z',.021);
  const face=[[-1.048,1.483],[1.048,1.705],[1.048,1.882],[.92,1.918],[-.92,1.918],[-1.048,1.882]];
  for(const s of [-1,1]){
    cast(honey,0,0,-.033+.123*s,face,.048,'z',.009);
    cast(stripe,0,0,-.033+.144*s,face.map(([u,v])=>[u*.96,1.782+(v-1.782)*.837]),.028,'z',.005);
    cast(cream,0,0,-.033+.159*s,face.map(([u,v])=>[u*.925,1.782+(v-1.782)*.735]),.018,'z',.004);
    for(const x of [-.882,-.625,-.368,-.111,.146,.403,.66,.917]){
      cyl(black,x,1.703+x*.068,-.033+s*.172,.038,.034,'z',12);
      cyl(brass,x,1.703+x*.068,-.033+s*.197,.025,.03,'z',6);
    }
  }
  for(let j=-5;j<=5;j++){
    const x=j*.214;
    cyl(steel,x,height(x)+.101,.025,.027,.035,'z',8);
  }

  // Six independent spring-loaded hold-down shoes just ahead of the cutting line.
  box(forest,0,1.123,.201,2.606,.107,.123,.012);
  box(rim,0,1.126,.263,2.573,.063,.031,.007);
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.404;
    box(black,x,1.065,.202,.139,.073,.162,.012);
    cyl(brass,x,1.137,.203,.066,.152,'y',16,.006);
    cyl(knife,x,1.243,.203,.029,.207,'y',12);
    const spiral=[];
    for(let a=0;a<=40;a++){
      const th=tau*a/10;
      spiral.push([x+.049*Math.sin(th),1.202+.003*a,.203+.049*Math.cos(th)]);
    }
    const helix=new THREE.CatmullRomCurve3(spiral.map(p=>V(...p)));
    part(new THREE.TubeGeometry(helix,40,.009,5,false),black,0,0,0);
    cyl(gold,x,1.339,.203,.055,.043,'y',6,.006);
  }

  // Flat belt pulley and the heavy wheel with six swept spokes.
  turn(steel,-1.744,1.885,-.447,[[.256,-.178],[.349,-.178],[.369,-.159],[.378,0],[.369,.159],[.349,.178],[.256,.178],[.256,-.178]],'x',36);
  cyl(red,-1.747,1.885,-.447,.287,.151,'x',32,.017);
  cyl(black,-1.808,1.885,-.447,.163,.242,'x',20,.016);
  cyl(brass,-1.935,1.885,-.447,.092,.058,'x',8,.005);
  const fx=1.816,fy=1.885,fz=-.447;
  turn(steel,fx,fy,fz,[[.667,-.12],[.753,-.12],[.782,-.099],[.782,.099],[.753,.12],[.667,.12],[.667,-.12]],'x',48);
  ring(red,fx,fy,fz,.618,.741,.253,'x',48);
  ring(gold,fx,fy,fz,.682,.696,.26,'x',48);
  for(let i=0;i<6;i++){
    const a=tau*i/6+.21,c=Math.cos(a),s=Math.sin(a);
    const spoke=[[.115,-.089],[.222,-.05],[.326,.013],[.43,.051],[.534,.062],[.637,.045],[.633,.158],[.518,.145],[.409,.123],[.307,.097],[.207,.074],[.114,.082]];
    cast(red,fx,fy,fz,spoke.map(([u,v])=>[u*c-v*s,u*s+v*c]),.109,'x',.009);
  }
  cyl(red,fx,fy,fz,.198,.288,'x',26,.021);
  cyl(brass,fx+.152,fy,fz,.166,.054,'x',24,.007);
  cyl(black,fx+.199,fy,fz,.101,.104,'x',8,.009);
  cyl(steel,fx+.251,fy,fz,.06,.029,'x',14,.006);
  for(let j=0;j<6;j++){
    const a=tau*j/6;
    cyl(gold,fx+.186,fy+.128*Math.cos(a),fz+.128*Math.sin(a),.018,.033,'x',6);
  }
  // A pitched rear discharge chute and stop bar clear the drive.
  box(steel,0,.771,-.391,2.204,.038,.91,.008,[-.531,0,0]);
  for(const x of [-1.092,1.092])box(pine,x,.824,-.391,.066,.163,.922,.009,[-.531,0,0]);
  return finish();
}
