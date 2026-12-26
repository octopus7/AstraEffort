import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.27,.225,1];

export function createProp(){
  const pi=Math.PI,V=THREE.Vector3,root=new THREE.Group();
  const finish=(name,color,metalness=.03,roughness=.44)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const green=finish('Deep green enameled castings',0x1e514d,.44,.34);
  const rim=finish('Worn green edges',0x377264,.46,.38);
  const gun=finish('Blued steel fittings',0x283a43,.58,.31);
  const bronze=finish('Antique bronze',0xa16735,.64,.39);
  const gold=finish('Burnished instrument brass',0xdfa651,.74,.29);
  const bright=finish('Bright turned brass',0xffce74,.73,.24);
  const silver=finish('Silvered graduation',0xe3d8b6,.48,.34);
  const oxide=finish('Ferric red lacquer',0x92351f,.25,.45);
  const rubber=finish('Blackened lens tube',0x191e24,.2,.55);
  const glass=finish('Deep blue objective glass',0x154358,.53,.115);
  const glow=finish('Reflected light in the lens',0x78bbc5,.5,.18);
  const leather=finish('Oiled leather leg stays',0x744024,.03,.63);
  const walnut=finish('Walnut leg core',0x914522,.04,.41);
  const oak=finish('Varnished ash staves',0xbb6d34,.03,.42);
  let seed=47415;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function texture(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
  }
  const ash=finish('Fine longitudinal ash grain',0xffffff,.03,.43);
  ash.map=texture(256,1024,(c,w,h)=>{
    c.fillStyle='#be763b';c.fillRect(0,0,w,h);
    for(let i=0;i<300;i++){
      const x=w*rand(),y=rand()*h*1.8-h*.8,l=rand()*h*1.55;
      c.strokeStyle=rand()<.5?'rgba(118,55,18,.18)':'rgba(255,206,114,.2)';
      c.lineWidth=1+4*rand();c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+22*rand(),y+l*.24,x-20*rand(),y+l*.83,x,y+l);c.stroke();
    }
    for(let i=0;i<120;i++){
      c.fillStyle='rgba(89,39,17,.17)';c.fillRect(w*rand(),h*rand(),1+rand()*1.7,rand()*29);
    }
  });
  function group(parent,x,y,z){
    const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function put(p,g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;
  }
  const box=(p,m,x,y,z,w,h,d,r=.002)=>put(p,
    r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function bar(p,m,a,b,r,s=r,n=16){
    const u=new V(...a),v=new V(...b).sub(u);u.addScaledVector(v,.5);
    const o=put(p,new THREE.CylinderGeometry(s,r,v.length(),n),m,u.x,u.y,u.z);
    o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o;
  }
  const cylinder=(p,m,y,h,r,s=r,n=32)=>bar(p,m,[0,y-h/2,0],[0,y+h/2,0],r,s,n);
  const pin=(p,m,x,y,z,r,l,n=16)=>bar(p,m,[x,y,z-l/2],[x,y,z+l/2],r,r,n);
  const axle=(p,m,x,y,z,r,l,n=16)=>bar(p,m,[x-l/2,y,z],[x+l/2,y,z],r,r,n);
  const ring=(p,m,x,y,z,r,d,n=32)=>put(p,new THREE.TorusGeometry(r,d,6,n),m,x,y,z);
  function turning(p,m,points,n=28){
    return put(p,new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),n),m);
  }
  // Three folding ash legs. Each leg's local +Y runs uphill towards the head.
  const tilt=Math.atan2(.444,1.167),length=Math.hypot(.444,1.167);
  const eyes=[];
  for(let i=0;i<3;i++){
    const a=.256+pi/3+2*pi*i/3;
    const arm=group(root,0,0,0);arm.rotation.y=a;
    const foot=group(arm,0,.002,.539);foot.rotation.x=-tilt;
    // Central sliding staff, relieved cheeks, and cast iron ground spike.
    box(foot,walnut,0,.372,0,.048,.574,.046,.006);
    box(foot,oak,0,.349,.023,.033,.478,.004,.002);
    bar(foot,gun,[0,-.0015,0],[0,.069,0],.0013,.025,8);
    bar(foot,bronze,[0,.065,0],[0,.106,0],.026,.032,8);
    box(foot,green,0,.116,0,.058,.053,.056,.006);
    box(foot,gold,0,.139,0,.059,.009,.057,.003);
    box(foot,gun,0,.091,.036,.066,.015,.065,.004);
    pin(foot,gold,0,.113,.031,.009,.009,8);
    // Widen the upper fork slightly at the hinge.
    for(const side of [-1,1]){
      const stave=box(foot,ash,side*.046,.832,0,.033,.842,.047,.005);
      stave.rotation.z=-side*.013;
      box(foot,bronze,side*.05,length-.061,0,.038,.05,.052,.004);
      box(foot,green,side*.05,length-.028,0,.04,.07,.055,.005);
      axle(foot,green,side*.05,length,0,.028,.041);
      axle(foot,bronze,side*.078,length,0,.019,.016);
      axle(foot,bright,side*.089,length,0,.012,.009,6);
      pin(foot,gold,side*.05,length-.058,.028,.006,.007,10);
      pin(foot,gun,side*.042,.465,.029,.006,.009,8);
    }
    axle(foot,gun,0,length,0,.014,.169);
    box(foot,oak,0,1.108,0,.083,.047,.035,.004);
    box(foot,oxide,0,.456,0,.126,.072,.06,.006);
    box(foot,green,0,.464,.031,.119,.041,.012,.003);
    box(foot,bronze,0,.499,0,.128,.012,.061,.004);
    box(foot,bronze,0,.419,0,.127,.013,.061,.004);
    box(foot,green,0,.628,0,.12,.042,.055,.004);
    box(foot,bronze,0,.634,0,.122,.012,.056,.003);
    pin(foot,gun,0,.464,.041,.012,.032);
    pin(foot,gold,0,.464,.059,.022,.017,12);
    pin(foot,bronze,0,.464,.069,.014,.005,12);
    box(foot,gun,0,.464,.072,.019,.004,.001,0).rotation.z=.5;
    pin(foot,bronze,0,.628,-.039,.01,.035);
    ring(foot,gold,0,.628,-.059,.014,.003,16).rotation.y=pi/2;
    const at=new V(0,.619,-.059).applyAxisAngle(new V(1,0,0),-tilt);
    at.add(foot.position).applyAxisAngle(new V(0,1,0),a);eyes.push(at);
    // Hinged saddle and level screws on each corner of the head.
    box(arm,gun,0,1.187,.094,.058,.052,.073,.008);
    box(arm,bronze,0,1.21,.094,.109,.021,.066,.005);
    bar(arm,gun,[0,1.226,.093],[0,1.292,.093],.013);
    bar(arm,gold,[0,1.248,.093],[0,1.266,.093],.031,.031,16);
    bar(arm,bronze,[0,1.266,.093],[0,1.275,.093],.023,.021);
    bar(arm,green,[0,1.28,.093],[0,1.298,.093],.025,.032);
  }
  // Leather stays sag between the brass eyes.
  for(let i=0;i<3;i++){
    const a=eyes[i],b=eyes[(i+1)%3],mid=a.clone().lerp(b,.5);
    mid.y-=.085;
    const curve=new THREE.QuadraticBezierCurve3(a,mid,b),p=curve.getPoint(.21);
    const strap=put(root,new THREE.TubeGeometry(curve,14,.006,6,false),leather);
    strap.name='Tripod stay';
    const clasp=box(root,bronze,p.x,p.y,p.z,.039,.016,.015,.003);
    clasp.quaternion.setFromUnitVectors(new V(1,0,0),curve.getTangent(.21));
  }
  // Centering screw and rotating tribrach.
  cylinder(root,gun,1.176,.066,.021,.039,20);
  cylinder(root,bronze,1.152,.019,.041,.041,16);
  cylinder(root,green,1.216,.032,.126,.139);
  cylinder(root,bronze,1.237,.012,.133);
  cylinder(root,gun,1.268,.056,.049);
  cylinder(root,green,1.305,.028,.123,.134);
  cylinder(root,gold,1.323,.011,.139);
  cylinder(root,gun,1.335,.013,.136);
  const alidade=finish('Engraved horizontal angle circle',0xffffff,.49,.37);
  alidade.map=texture(2048,64,(c,w,h)=>{
    c.fillStyle='#e9d39e';c.fillRect(0,0,w,h);
    c.fillStyle='#3b3123';
    for(let i=0;i<180;i++){
      const l=i%15===0?52:i%5===0?37:20;
      c.fillRect(i*w/180,0,i%5===0?4.5:3,l);
    }
    c.fillRect(0,56,w,3);
  });
  cylinder(root,alidade,1.349,.024,.138,.138,48);
  cylinder(root,bronze,1.362,.006,.142);
  cylinder(root,green,1.377,.026,.134,.117);
  cylinder(root,rim,1.389,.007,.113);
  const head=group(root,0,1.396,0);head.rotation.y=-.71;
  box(head,bronze,.127,-.037,.002,.039,.071,.051,.006);
  pin(head,gun,.143,-.051,0,.008,.145);
  pin(head,gold,.143,-.051,.084,.019,.031,14);
  pin(head,bronze,.143,-.051,.102,.015,.008);
  box(head,green,0,-.019,.131,.049,.047,.018,.004);
  pin(head,gold,0,-.024,.141,.008,.012,10);
  // Two hollow yoke castings support the telescope trunnions.
  for(const side of [-1,1]){
    const outline=new THREE.Shape();
    outline.moveTo(-.08,.008);outline.lineTo(.08,.008);outline.lineTo(.08,.02);
    outline.quadraticCurveTo(.039,.103,.029,.197);
    outline.lineTo(-.029,.197);outline.quadraticCurveTo(-.03,.106,-.08,.02);
    outline.closePath();
    const void1=new THREE.Path();
    void1.moveTo(-.03,.043);void1.lineTo(.03,.043);
    void1.quadraticCurveTo(.011,.091,.009,.126);
    void1.quadraticCurveTo(0,.143,-.009,.126);
    void1.quadraticCurveTo(-.011,.089,-.03,.043);outline.holes.push(void1);
    const cast=new THREE.ExtrudeGeometry(outline,{depth:.022,bevelThickness:.003,
      bevelSize:.004,bevelSegments:2,curveSegments:6});
    put(head,cast,green,side*.077-.011,0,0).rotation.y=pi/2;
    box(head,green,side*.077,.005,0,.05,.023,.174,.006);
    axle(head,bronze,side*.078,.194,0,.037,.036,24);
    axle(head,gun,side*.078,.194,0,.023,.079,20);
    for(const s of [-1,1]){
      bar(head,gold,[side*.077,.014,s*.069],[side*.077,.025,s*.069],.008,.008,8);
    }
  }
  // Vertical angle circle and the fixed index arm.
  const disk=group(head,.119,.194,0);disk.rotation.y=pi/2;
  pin(disk,bronze,0,0,0,.112,.016,48);
  pin(disk,gun,0,0,.009,.105,.006,48);
  pin(disk,silver,0,0,.013,.101,.005,48);
  pin(disk,green,0,0,.016,.071,.004,40);
  ring(disk,bright,0,0,.017,.071,.003,40);
  ring(disk,gold,0,0,.009,.109,.004,48);
  for(let i=0;i<72;i++){
    const a=i*pi/36,L=i%9===0?.024:i%3===0?.017:.01;
    const r=.097-L/2;
    box(disk,gun,r*Math.sin(a),r*Math.cos(a),.0157,i%3===0?.0038:.002,L,.0007,0).rotation.z=-a;
  }
  for(let i=0;i<4;i++){
    const a=i*pi/2+.52;
    pin(disk,bronze,.052*Math.cos(a),.052*Math.sin(a),.019,.007,.006,10);
  }
  box(disk,bronze,0,-.083,.019,.018,.169,.014,.003);
  const index=new THREE.Shape();
  index.moveTo(-.012,-.057);index.lineTo(.012,-.057);index.lineTo(0,-.096);index.closePath();
  put(disk,new THREE.ExtrudeGeometry(index,{depth:.003,bevelEnabled:false}),oxide,0,0,.027);
  pin(disk,gun,0,0,.025,.033,.02,24);
  pin(disk,gold,0,0,.044,.025,.023,16);
  pin(disk,bronze,0,0,.058,.017,.007);
  pin(disk,bright,0,0,.064,.009,.007,8);
  box(head,green,.119,.025,0,.082,.035,.05,.005);
  // Telescope and its retractable shade are turned about local Z.
  const scope=group(head,0,.194,0);scope.rotation.x=-.112;
  const barrel=group(scope,0,0,0);barrel.rotation.x=pi/2;
  turning(barrel,gold,[[0,-.216],[.031,-.216],[.037,-.21],[.037,-.091],
    [.042,-.085],[.042,.146],[.048,.153],[.05,.198],[.05,.21],[0,.21]],32);
  pin(scope,green,0,0,0,.05,.127,32);
  for(const z of [-.068,.068]){
    pin(scope,bronze,0,0,z,.052,.019,28);
    ring(scope,bright,0,0,z,.051,.003);
  }
  for(const [z,r] of [[-.205,.038],[-.159,.038],[.137,.043],[.164,.05]]){
    ring(scope,bronze,0,0,z,r,.0034);
  }
  // Sunshade, recessed glass and retaining ring.
  turning(barrel,green,[[.048,.182],[.057,.182],[.061,.19],[.061,.261],
    [.059,.265],[.054,.265],[.052,.262],[.052,.194],[.048,.19]],36);
  ring(scope,bright,0,0,.19,.061,.0035);
  ring(scope,gold,0,0,.259,.059,.0046);
  pin(scope,rubber,0,0,.227,.0525,.033,36);
  ring(scope,bronze,0,0,.244,.048,.0025);
  pin(scope,glass,0,0,.244,.045,.003,36);
  const lens=put(scope,new THREE.SphereGeometry(.044,24,12),glass,0,0,.245);
  lens.scale.z=.152;
  const glint=put(scope,new THREE.SphereGeometry(.009,10,6),glow,-.018,.022,.2501);
  glint.scale.set(1,.44,.12);glint.rotation.z=.48;
  pin(scope,gun,0,0,-.235,.027,.067,24);
  pin(scope,bronze,0,0,-.242,.031,.017,24);
  pin(scope,gold,0,0,-.267,.033,.019,20);
  pin(scope,rubber,0,0,-.285,.023,.019,20);
  pin(scope,glass,0,0,-.295,.016,.004,20);
  ring(scope,gun,0,0,-.292,.023,.004);
  axle(scope,gun,.043,0,-.125,.009,.034);
  axle(scope,gold,.061,0,-.125,.021,.02,16);
  axle(scope,bronze,.073,0,-.125,.016,.008);
  // Brass spirit level carried above the telescope.
  for(const z of [-.101,.101]){
    box(scope,bronze,0,.055,z,.021,.039,.023,.003);
    pin(scope,green,0,.075,z,.017,.026);
    pin(scope,gold,0,.075,z*1.17,.015,.011);
  }
  pin(scope,gold,0,.075,0,.013,.193);
  box(scope,green,0,.086,0,.018,.008,.09,.003);
  box(scope,silver,0,.09,0,.01,.004,.072,.002);
  for(const z of [-.014,.014])box(scope,gun,0,.093,z,.013,.003,.002,0);
  return root;
}
