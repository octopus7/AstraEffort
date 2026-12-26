import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.56,.35,1];

// Horse ambulance with double stretcher doors and monitor ventilation.
export function createProp() {
  const parts = new Map();
  const pi = Math.PI, tau = 2 * pi;
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const paint = (name, color, roughness=.42, metalness=.08) =>
    new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
  function place(mat, geo, pos, rot) {
    if (rot) geo.applyQuaternion(rot);
    geo.translate(...pos);
    if (!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  const along = d => new THREE.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize());
  function box(m,p,w,h,d,r=0,a=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if (a) g.rotateZ(a);
    place(m,g,p);
  }
  function rod(m,a,b,r,t=r,n=10) {
    const dir = v(...b).sub(v(...a));
    place(m,new THREE.CylinderGeometry(t,r,dir.length(),n),
      a.map((x,i)=>(x+b[i])/2),along(dir));
  }
  function turn(m,p,profile,n=24,axis=[0,1,0]) {
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    place(m,g,p,along(v(...axis)));
  }
  function ring(m,p,r,t,n=24,axis=[0,0,1],k=6) {
    const g=new THREE.TorusGeometry(r,t,k,n).rotateX(-pi/2);
    place(m,g,p,along(v(...axis)));
  }
  function pipe(m,r,points,n=16,k=8) {
    const c = new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
    place(m,new THREE.TubeGeometry(c,n,r,k,false),[0,0,0]);
  }
  function oval(m,p,w,h=w,d=w,n=12) {
    place(m,new THREE.SphereGeometry(1,n,8).scale(w,h,d),p);
  }

  const milk=paint('Ivory coach enamel',0xf1d9a3,.4,.09);
  const ecru=paint('Painted panel shadow',0xb4905a,.48);
  const lace=paint('Freshly lined window mouldings',0xffecc2);
  const green=paint('Deep peacock carriage paint',0x175355,.36,.24);
  const trim=paint('Jade painted trim',0x34746a,.34,.14);
  const roof=paint('Waxed spruce canvas',0x285051,.64);
  const red=paint('Vermilion medical insignia',0xbf2921,.35,.12);
  const burgundy=paint('Cordovan seat hide',0x70352a,.48);
  const oak=paint('Varnished oak thills',0x9e582c,.5);
  const ash=paint('Blonde ash wheel spokes',0xc89551,.43);
  const brass=paint('Brass handles and ferrules',0xe0a145,.31,.68);
  const steel=paint('Blackened steel',0x353e44,.59,.49);
  const dark=paint('Vent and window recesses',0x192f35,.67);
  const blue=paint('Frosted sea glass',0x7fafa9,.29,.37);
  const white=paint('Opalescent lantern lenses',0xffe7ab,.26,.26);
  const ruby=paint('Red tail glass',0xab3124,.24,.31);
  // Axles with nested leaf springs
  for (const [x,r,n] of [[-1.15,.465,12],[1.083,.642,14]]) {
    rod(steel,[x,r,-.892],[x,r,.892],.047);
    for (const s of [-1,1]) {
      const z=s*.866, axis=[0,0,s];
      for(let j=0;j<2;j++){
        const t=.508-j*.085;
        pipe(steel,.023,[[x-t,.797-j*.069,s*.578],[x-.26,r+.086-j*.036,s*.578],
          [x,r+.018-j*.036,s*.578],[x+.26,r+.086-j*.036,s*.578],[x+t,.797-j*.069,s*.578]],10,6);
      }
      box(green,[x,r,.577*s],.182,.168,.138,.023);
      for(const u of [-1,1]) box(brass,[x+u*.065,r,.577*s],.02,.178,.15);
      // Dark felloe, painted rim and turned brass hubs
      const at=(y,t=0)=>[x,y,z+s*t];
      turn(steel,at(r),[[r-.04,-.045],[r-.008,-.045],[r,-.034],[r,.034],[r-.008,.045],[r-.04,.045]],36,axis);
      turn(green,at(r),[[r-.024,.041],[r-.079,.041],[r-.092,.031],[r-.092,-.031],[r-.079,-.041],[r-.022,-.041]],36,axis);
      turn(milk,at(r,.042),[[r-.044,0],[r-.055,0]],36,axis);
      for(let i=0;i<n;i++) {
        const a=tau*i/n;
        const p=(l,w)=>[x+Math.cos(a)*l,r+Math.sin(a)*l,z+w*s];
        rod(ash,p(.085,.019),p(r-.085,0),.031,.017,7);
        rod(green,p(.068,.021),p(.134,.018),.036,.029,7);
      }
      turn(green,at(r),[[.055,-.121],[.093,-.106],[.094,-.064],[.117,-.048],
        [.117,.054],[.092,.082],[.092,.117],[.059,.139],[.012,.139]],20,axis);
      rod(brass,at(r,.076),at(r,.108),.101,.097,16);
      rod(brass,at(r,.125),at(r,.149),.068,.056,8);
      rod(steel,at(r,.147),at(r,.157),.032,.032,6);
      // Arced splash guards with rolled outer lip and tie braces
      const rim=(a,l=r+.073,z0=.967)=>[x+l*Math.cos(a),r+l*Math.sin(a),z0*s];
      const pts=[];
      for(let j=0;j<=14;j++) {
        const a=.489+2.164*j/14, b=a+2.164/14;
        pts.push(rim(a));
        if(j<14) {
          const k=(b+a)/2;
          box(green,rim(k,r+.066,.833),(r+.068)*(b-a)+.009,.028,.272,0,k+pi/2);
        }
        if(j===1||j===13) rod(brass,rim(a,r+.065,.949),[x+(j===1?.4:-.4),.813,.622*s],.015);
      }
      pipe(trim,.016,pts,20,6);
    }
  }
  box(green,[.052,.815,0],3.404,.166,1.34,.024);
  box(brass,[.079,.903,0],3.405,.024,1.355,.009);
  // Thills and swingle bar
  rod(oak,[-1.887,.658,-.512],[-1.887,.658,.512],.043);
  for(const s of [-1,1]){
    const a=[-1.147,.465,.373*s], b=[-1.899,.661,.462*s], d=[-3.582,.837,.407*s];
    rod(green,a,b,.065,.049);
    rod(oak,b,d,.048,.031);
    for (const u of [0,.079,.74,.955]){
      const pt=t=>b.map((w,i)=>w+(d[i]-w)*t);
      rod(u===.74?burgundy:brass,pt(u),pt(u+(u===.74?.155:.053)),.055-u*.018);
    }
    ring(brass,[-3.607,.84,.407*s],.038,.011,12);
    rod(steel,[-1.155,.451,.596*s],[-1.887,.653,.457*s],.019);
  }
  // Footwell, flared dash, seat and handbrake
  box(oak,[-1.494,.95,0],.54,.071,1.265,.017);
  box(green,[-1.747,1.094,0],.058,.371,1.27,.026,.192);
  rod(brass,[-1.78,1.269,-.64],[-1.78,1.269,.64],.026);
  box(trim,[-.985,1.136,0],.66,.446,1.187,.034);
  box(green,[-.985,1.337,0],.71,.082,1.271,.024);
  box(burgundy,[-1.014,1.448,0],.616,.164,1.20,.061);
  box(burgundy,[-.698,1.599,0],.123,.406,1.192,.05,-.11);
  for (const s of [-1,1]){
    box(green,[-.981,1.143,s*.595],.537,.246,.027,.013);
    rod(brass,[-.972,1.159,s*.603],[-.972,1.159,s*.651],.031);
    pipe(brass,.022,[[-1.231,1.366,s*.614],[-1.22,1.548,s*.614],[-1.143,1.617,s*.614],[-.793,1.617,s*.614],[-.68,1.739,s*.614]],14);
  }
  rod(steel,[-1.355,.952,.622],[-1.527,1.609,.622],.02);
  rod(oak,[-1.502,1.512,.622],[-1.537,1.646,.622],.035,.043);
  // Warm ivory body panels over a contrasting lower body.
  box(green,[.577,1.156,0],2.421,.517,1.419,.041);
  box(milk,[.577,1.865,0],2.41,1.038,1.414,.037);
  box(trim,[.577,1.377,0],2.455,.089,1.46,.016);
  box(brass,[.577,1.419,0],2.46,.021,1.464,.007);
  box(ecru,[.577,2.317,0],2.418,.07,1.437,.018);
  box(lace,[.577,2.354,0],2.448,.082,1.46,.015);

  // Sash inserts have a small segmental arch, a brass rail and privacy blinds.
  function arch(m,p,w,h,d,rear=false){
    const shape=new THREE.Shape();
    shape.moveTo(-w/2,0); shape.lineTo(w/2,0); shape.lineTo(w/2,h-.065);
    shape.quadraticCurveTo(0,h+.065,-w/2,h-.065);
    shape.lineTo(-w/2,0);
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,curveSegments:6,bevelEnabled:false});
    if (rear) g.rotateY(pi/2);
    place(m,g,p);
  }
  function windowUnit(x,z,s,rear=false){
    const p=(y,w)=>rear?[x+w,y,z]:[x,y,z+s*w];
    const panel=(m,y,w,h,off)=>arch(m,p(y,off),w,h,.021,rear);
    const muntin=(m,y,w,h,off)=>box(m,p(y,off),rear?.018:w,h,rear?w:.018);
    const shift=rear||s>0 ? 0 : .021;
    panel(ecru,1.522,.533,.712,.001+shift);
    panel(lace,1.548,.5,.667,.012+shift);
    panel(green,1.574,.44,.612,.024+shift);
    panel(blue,1.609,.37,.537,.036+shift);
    muntin(green,1.911,.4,.032,.063);
    muntin(brass,1.893,.41,.012,.063);
    for(let j=0;j<3;j++) muntin(trim,1.977+.052*j,.367,.026,.064);
    muntin(lace,1.554,.566,.045,.045);
  }
  for (const s of [-1,1]){
    const z=.709*s;
    for(const x of [-.213,1.372]) windowUnit(x,z,s);
    for(const x of [-.574,.126,1.03,1.718]){
      box(ecru,[x,1.875,z],.044,.92,.023,.008);
      box(lace,[x,1.875,z+.012*s],.032,.92,.014);
    }
    // Enamelled medical device, no lettering
    const badge=[.577,1.874,.71*s];
    rod(lace,badge,[.577,1.874,.724*s],.398,.398,40);
    ring(ecru,[.577,1.874,.725*s],.385,.011,40);
    box(red,[.577,1.874,.735*s],.21,.631,.025,.008);
    for(const t of [-1,1]) box(red,[.577+t*.2095,1.874,.735*s],.211,.21,.025,.008);
    box(trim,[.575,1.176,s*.711],2.254,.24,.016);
    box(green,[.575,1.175,s*.721],2.215,.207,.011);
    box(brass,[.575,1.017,s*.712],2.352,.014,.01);
    for (const x of [-.574,1.729]) {
      box(green,[x,1.875,s*.729],.055,.914,.061,.013);
      box(brass,[x,1.479,s*.731],.069,.097,.071,.01);
    }
    // Board steps and brass framed front oil lanterns
    for (const x of [-.487,.178]) {
      pipe(steel,.029,[[x,.809,.61*s],[x,.521,.707*s],[x,.488,.898*s]],7,6);
    }
    box(green,[-.155,.501,.826*s],.85,.053,.353,.02);
    for(const w of [.749,.82,.891]) box(oak,[-.155,.535,s*w],.748,.021,.058);
    box(brass,[-.155,.5,.997*s],.849,.031,.023);
    rod(brass,[-.602,1.872,s*.591],[-.794,1.872,s*.722],.026);
    const l=[-.794,1.918,s*.716];
    turn(brass,l,[[0,-.179],[.059,-.17],[.057,-.111],[.107,-.098],[.107,-.062],[.076,-.044],[.076,.084],[.117,.089],[.119,.104],[.05,.157],[.052,.202],[0,.202]],12);
    rod(white,[-.794,1.841,s*.716],[-.794,2.007,s*.716],.1,.1,8);
    for(const x of [-.858,-.73]) for(const z0 of [.65,.782]) rod(brass,[x,1.836,s*z0],[x,2.011,s*z0],.009,.009,6);
  }
  // Divided front window into the driver's seat
  box(trim,[-.642,2.034,0],.048,.425,.994,.02);
  box(blue,[-.673,2.034,0],.024,.355,.917,.01);
  for(const z of [0,-.316,.316]) box(green,[-.694,2.034,z],.021,.358,.027);
  // Twin rear doors with hinges, latches, lamps and a drop step
  for(const s of [-1,1]){
    const z=s*.317;
    box(dark,[1.788,1.627,z],.025,1.413,.631);
    box(milk,[1.807,1.857,z],.027,.927,.607,.012);
    box(trim,[1.807,1.166,z],.038,.479,.607,.012);
    box(green,[1.83,1.163,z],.02,.377,.504,.01);
    windowUnit(1.822,z,s,true);
    for(const y of [1.07,1.47,2.124]){
      box(brass,[1.852,y,s*.584],.031,.056,.187,.009);
      rod(brass,[1.865,y-.05,.639*s],[1.865,y+.05,.639*s],.024);
    }
    rod(brass,[1.825,1.452,s*.073],[1.902,1.452,.073*s],.027);
    rod(brass,[1.898,1.452,s*.073],[1.898,1.452,.224*s],.022);
    rod(brass,[1.774,1.222,s*.686],[1.898,1.222,s*.686],.071);
    oval(ruby,[1.902,1.222,s*.686],.032,.058,.058);
    rod(steel,[1.609,.794,s*.501],[1.96,.591,s*.501],.033);
    pipe(brass,.02,[[1.796,1.535,.69*s],[1.927,1.535,.69*s],[1.94,1.641,.69*s],
      [1.94,1.96,.69*s],[1.923,2.01,.69*s],[1.791,2.01,.69*s]],16,7);
  }
  box(steel,[1.936,.612,0],.346,.063,1.366,.017);
  for(const x of [1.856,1.975,2.077]) box(oak,[x,.651,0],.092,.025,1.28,.005);
  // Cambered cloth roof and louvred monitor.
  function cap(center,length,w,h,base,m){
    const section=new THREE.Shape();
    section.moveTo(-w,0); section.lineTo(w,0); section.lineTo(w,.049);
    section.quadraticCurveTo(0,2*h+.049,-w,.049); section.closePath();
    const g=new THREE.ExtrudeGeometry(section,{depth:length,bevelSegments:2,steps:1,curveSegments:14,bevelSize:.014,bevelThickness:.014});
    g.rotateY(pi/2);
    place(m,g,[center-length/2,base,0]);
  }
  cap(.56,2.664,.832,.139,2.394,roof);
  for(const s of [-1,1]) {
    box(green,[.56,2.397,.832*s],2.677,.054,.04,.015);
    box(brass,[.56,2.401,.855*s],2.627,.012,.01);
  }
  box(green,[.59,2.607,0],1.625,.136,.603,.02);
  for(const s of [-1,1]){
    box(dark,[.59,2.626,.306*s],1.541,.099,.017);
    for(let i=0;i<16;i++) box(trim,[-.156+.099*i,2.626,.32*s],.026,.105,.021,0,-.27);
  }
  cap(.59,1.735,.371,.054,2.677,roof);
  const root = new THREE.Group();
  for (const [m, geos] of parts) {
    const geom = mergeGeometries(geos,false);
    geom.translate(.774,0,0);
    const part = new THREE.Mesh(geom,m);
    part.name = m.name;
    root.add(part);
  }
  return root;
}
