import * as THREE from 'three';

export const view = [.45, .27, 1];

export function createProp() {
  const lamp = new THREE.Group();
  lamp.name = 'Quayside six-light gas lantern';
  const V = THREE.Vector3, up = new V(0,1,0), pi = Math.PI;
  const material = (name,color,metalness,roughness,options={}) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...options});
  const green = material('Bottle green stove enamel',0x235653,.4,.38);
  const teal = material('Raised verdigris mouldings',0x3e7770,.44,.38);
  const dark = material('Blackened iron in recesses',0x192f32,.5,.51);
  const gilt = material('Hand-polished brass edges',0xd8a159,.69,.31);
  const bronze = material('Weathered bronze',0x926036,.62,.45);
  const cap = material('Raised seams of old copper',0xd68953,.57,.4);
  const sheet = material('Folded chestnut copper sheet',0xac5b38,.48,.42,{flatShading:true});
  const sheet2 = material('Oxidized copper skirt',0x845236,.54,.45,{flatShading:true});
  const casing = material('Green cast iron flats',0x235451,.36,.42,{flatShading:true});
  const glass = material('Honey etched gas glass',0xffffff,.03,.24,{
    vertexColors:true,emissive:0xffad4c,emissiveIntensity:.19
  });
  const wick = material('Light behind chimney slots',0xffc052,.2,.38,{emissive:0xffaa27,emissiveIntensity:.42});

  function mesh(g,m,x=0,y=0,z=0) {
    const part = new THREE.Mesh(g,m);
    part.position.set(x,y,z);
    lamp.add(part);
    return part;
  }
  // Turned profiles use height, then radius. Polygonal courses share a front flat.
  function turned(m,profile,n=24,x=0,z=0,start=pi/n) {
    return mesh(new THREE.LatheGeometry(profile.map(([y,r])=>new THREE.Vector2(r,y)),n,start),m,x,0,z);
  }
  function band(m,y,h,r,n=24) {
    const b = Math.min(.005,h*.23,r*.12);
    return turned(m,[[y,r-.013],[y+b,r],[y+h-b,r],[y+h,r-.013]],n);
  }
  function rod(m,a,b,r,s=r,n=10) {
    const p = new V(...a), q = new V(...b), dir = q.clone().sub(p);
    const ob = mesh(new THREE.CylinderGeometry(s,r,dir.length(),n),m,...p.lerp(q,.5).toArray());
    ob.quaternion.setFromUnitVectors(up,dir.normalize());
    return ob;
  }
  function bead(m,x,y,z,a,b=a,c=a,n=12) {
    const ob=mesh(new THREE.SphereGeometry(1,n,7),m,x,y,z);
    ob.scale.set(a,b,c);
    return ob;
  }
  const ringPoint = (angle,y,r)=>[Math.sin(angle)*r,y,Math.cos(angle)*r];
  function rail(m,a,y,r,Y,R,t,s=t,n=8) {
    return rod(m,ringPoint(a,y,r),ringPoint(a,Y,R),t,s,n);
  }
  // Octagonal anchor skirt, bolted to the footway.
  turned(casing,[[0,0],[0,.219],[.015,.229],[.047,.229],[.062,.216],[.067,.193],
    [.086,.189],[.102,.172],[.107,0]],8);
  band(bronze,.058,.011,.217,8);
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4;
    rod(bronze,ringPoint(a,.055,.202),ringPoint(a,.078,.202),.014,.014,6);
  }
  turned(green,[[.088,.157],[.11,.174],[.122,.175],[.137,.169],[.148,.15],
    [.17,.15],[.184,.156],[.201,.154],[.22,.143],[.269,.135],
    [.64,.122],[.67,.129],[.685,.145],[.703,.145],[.716,.126],
    [.738,.126],[.754,.139],[.772,.135],[.80,.111],[.846,.091],
    [.87,.087],[.886,.094],[.9,.082],[.912,.068]],28);
  band(teal,.135,.017,.166);
  band(bronze,.176,.018,.158);
  band(teal,.682,.023,.15);
  band(gilt,.715,.012,.132);
  band(bronze,.87,.019,.098);
  for (let i=0;i<14;i++){
    const a=i*pi/7;
    if (i>1&&i<13){
      rail(teal,a,.208,.144,.274,.133,.005,.012);
      rail(teal,a,.274,.133,.616,.12,.012,.009);
      rail(teal,a,.616,.12,.676,.134,.009,.004);
    }
    rail(teal,a,.77,.127,.801,.109,.014,.011);
    rail(teal,a,.801,.109,.856,.087,.011,.002);
  }
  // Shaped hatch over the shut-off tap, with a recessed key socket.
  function hatch(m,w,h,z,d){
    const sh = new THREE.Shape(), k=h/2;
    sh.moveTo(-w,-k+w);
    sh.bezierCurveTo(-w,-k-w*.28,w,-k-w*.28,w,-k+w);
    sh.lineTo(w,k-w);
    sh.bezierCurveTo(w,k+w*.28,-w,k+w*.28,-w,k-w);
    sh.closePath();
    const p=mesh(new THREE.ExtrudeGeometry(sh,{depth:d,bevelSize:.004,bevelThickness:.003,bevelSegments:2,curveSegments:6}),m,0,.449,z);
    p.rotation.x=-.035;
  }
  hatch(dark,.073,.356,.107,.025);
  hatch(teal,.065,.336,.128,.009);
  hatch(green,.055,.314,.135,.007);
  for(const y of [.33,.568])
    rod(gilt,[0,y,.136],[0,y,.154],.012,.01,6);
  rod(bronze,[0,.443,.14],[0,.443,.16],.026,.024,12);
  rod(dark,[0,.443,.159],[0,.443,.162],.012,.012,4);
  // Drawn flutes stop short of the lamplighter's ladder rest.
  turned(green,[[.889,.077],[.907,.081],[.923,.071],[.941,.077],[.96,.078],
    [.978,.067],[1.036,.062],[2.13,.048],[2.161,.053],[2.173,.059],[2.2,.054],
    [2.234,.054],[2.283,.054],[2.299,.057],[2.318,.049],[2.354,.05],[2.39,.072]],24);
  band(gilt,.936,.017,.082);
  band(teal,.966,.018,.075);
  for(let i=0;i<12;i++) {
    const a=pi*i/6;
    rail(i%3===0?teal:green,a,.977,.061,2.166,.048,.008,.005,7);
  }
  band(bronze,2.167,.019,.064);
  band(teal,2.193,.014,.062);
  rod(green,[-.407,2.242,0],[.407,2.242,0],.023,.023,16);
  for(const s of [-1,1]) {
    const out=(m,x,X,r,R)=>rod(m,[x*s,2.242,0],[X*s,2.242,0],r,R,14);
    out(teal,.035,.079,.041,.031);
    out(bronze,.075,.092,.035,.035);
    out(bronze,.314,.354,.024,.034);
    out(gilt,.351,.365,.036,.036);
    out(green,.362,.392,.034,.021);
    bead(gilt,.41*s,2.242,0,.035);
  }
  for(const s of [-1,1]) rod(gilt,[0,2.242,.048*s],[0,2.242,.063*s],.022,.016,6);
  band(gilt,2.28,.014,.06);
  turned(green,[[2.341,.043],[2.356,.065],[2.376,.069],[2.39,.092],[2.411,.104],
    [2.435,.1],[2.457,.089],[2.47,.09],[2.486,.126],[2.494,.128],[2.525,.202],[2.54,.203]]);
  band(teal,2.361,.021,.078);
  band(bronze,2.45,.023,.107);
  band(gilt,2.477,.012,.13);
  // Ventilated tray and brass-framed opal panels.
  turned(casing,[[2.5,.145],[2.526,.23],[2.539,.24],[2.557,.24],[2.561,.217],[2.578,.217],[2.58,0]],6);
  band(bronze,2.534,.021,.246,6);
  band(gilt,2.56,.012,.226,6);
  const bottom=2.565, top=3.179;
  const point=(a,t)=>new V(...ringPoint(a,bottom+(top-bottom)*t,.208+.129*t));
  function etchedPane(a) {
    const pos=[], color=[], uv=[], ix=[], nx=10, ny=14;
    const amber=new THREE.Color(0xd78b45), ivory=new THREE.Color(0xfff2bc);
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
      const u=i/nx, v=j/ny;
      const p=point(a,v).lerp(point(a+pi/3,v),u);
      const light=Math.pow(Math.sin(pi*u),.44)*Math.pow(Math.sin(pi*v),.53);
      const shade=.17+.84*light-.06*Math.cos(a+.4)+.04*Math.sin(v*27)*Math.cos(u*11);
      const col=amber.clone().lerp(ivory,shade);
      pos.push(...p.toArray());
      color.push(...col.toArray());
      uv.push(u,v);
      const k=i+j*(nx+1);
      if(i<nx&&j<ny) ix.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ix);g.computeVertexNormals();
    mesh(g,glass);
  }
  for(let i=0;i<6;i++) {
    const a=(i+.5)*pi/3;
    etchedPane(a);
    rail(green,a,2.548,.213,3.192,.347,.019,.022,10);
    rail(gilt,a,2.557,.231,3.196,.366,.0045);
    rail(bronze,a,2.552,.214,2.613,.226,.027,.017);
    rail(teal,a,3.118,.331,3.185,.345,.021,.035);
    bead(gilt,...ringPoint(a,3.154,.368),.012);
    for (const t of [.064,.86,.89]) {
      const r=.212+.13*t,y=bottom+(top-bottom)*t;
      rod(t===.86?green:bronze,ringPoint(a,y,r),ringPoint(a+pi/3,y,r),t===.86?.009:.005);
    }
  }
  // Hinge and drop latch on the glazed service door.
  for(const t of [.24,.67]) {
    const a=-pi/6;
    rail(bronze,a,bottom+.614*t,.214+.129*t,bottom+.614*(t+.134),.214+.129*(t+.134),.026);
  }
  const a=pi/6;
  bead(bronze,...ringPoint(a,2.865,.302),.021);
  mesh(new THREE.TorusGeometry(.03,.006,6,16),gilt,...ringPoint(a,2.839,.318)).rotation.y=a;
  turned(casing,[[3.161,0],[3.161,.345],[3.173,.365],[3.193,.365],[3.201,.347],[3.219,.362],[3.226,.398]],6);
  band(gilt,3.18,.015,.37,6);
  turned(sheet2,[[3.212,.361],[3.218,.408],[3.232,.415],[3.243,.402]],6);
  const roof=[[3.231,.407],[3.25,.399],[3.273,.32],[3.326,.225],[3.402,.133],[3.435,.111],[3.44,.1]];
  turned(sheet,roof,6);
  for (let i=0;i<6;i++){
    const a=(i+.5)*pi/3;
    for (let j=1;j<roof.length;j++) {
      const [y,r]=roof[j-1], [Y,R]=roof[j];
      rail(cap,a,y,r,Y,R,.007);
    }
    rod(cap,ringPoint(a,3.231,.414),ringPoint(a+pi/3,3.231,.414),.006);
  }
  turned(green,[[3.422,.102],[3.435,.131],[3.449,.131],[3.455,.105],
    [3.537,.105],[3.548,.126],[3.567,.121],[3.576,0]],20);
  band(gilt,3.44,.015,.132,20);
  for(let i=0;i<14;i++){
    const a=2*pi*i/14;
    bead(i%3===0?wick:dark,...ringPoint(a,3.496,.104),.011,.028,.004,8).rotation.y=a;
  }
  turned(sheet,[[3.537,.104],[3.549,.15],[3.561,.15],[3.575,.117],[3.609,.066],[3.623,.038],[3.627,0]],12);
  band(bronze,3.55,.013,.153,12);
  turned(gilt,[[3.608,.038],[3.619,.051],[3.632,.051],[3.638,.029],[3.659,.022],[3.665,.034],
    [3.68,.044],[3.7,.043],[3.72,.029],[3.75,0]],16);
  return lamp;
}
