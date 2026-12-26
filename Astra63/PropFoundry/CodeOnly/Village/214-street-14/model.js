import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.37,.53,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Lamplighter’s ash pole, wick, key and snuffer';
  const parts=new Map(), PI=Math.PI, TAU=2*PI;
  const V=(...p)=>new THREE.Vector3(...p);
  const up=V(0,1,0);
  const enamel=(name,color,roughness=.55,metalness=0)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const ash=enamel('Oiled ash',0xc4803b), grain=enamel('Ash latewood',0xa3612b);
  const calf=enamel('Oxblood hide',0x79372a,.63), lace=enamel('Saddle seam',0xa85432,.7);
  const gild=enamel('Polished yellow brass',0xf1b75d,.29,.8);
  const brass=enamel('Mellow brass',0xc79042,.39,.74);
  const copper=enamel('Forged red copper',0xc56037,.36,.69);
  const soot=enamel('Lampblack',0x342623,.8), wick=enamel('Woven cotton',0xead7b1,.92);
  const iron=enamel('Gunmetal steel',0x364856,.43,.66);
  const teal=enamel('Fir green enamel',0x1b5652,.29,.4);
  const patina=enamel('Recessed bronze',0x754628,.48,.64);

  function add(m,g,v=[0,0,0],q){
    if(q)g.applyQuaternion(q);
    g.translate(...v);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function turn(m,y,profile,v=[0,0,0],q,n=24,a=0,b=TAU){
    const geo=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h+y)),n,a,b);
    add(m,geo,v,q);
  }
  function shaft(m,y,h,r,b=r,n=24){
    add(m,new THREE.CylinderGeometry(r,b,h,n),[0,y,0]);
  }
  function rod(m,a,b,r,r2=r,n=12){
    const p=V(...a),end=V(...b);
    add(m,new THREE.CylinderGeometry(r2,r,p.distanceTo(end),n),p.clone().lerp(end,.5).toArray(),
        new THREE.Quaternion().setFromUnitVectors(up,end.sub(p).normalize()));
  }
  function tube(m,points,r,n=20,k=8) {
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p))),n,r,k,false));
  }
  function rib(m,y,r,tube=.003){
    add(m,new THREE.TorusGeometry(r,tube,6,24).rotateX(PI/2),[0,y,0]);
  }
  function knob(m,p,r){
    add(m,new THREE.SphereGeometry(r,12,8),p);
  }
  function tab(m,x,y,z,w,h,d,r=.003){
    add(m,new RoundedBoxGeometry(w,h,d,1,r),[x,y,z]);
  }

  // Ash staff with contrasting longitudinal fibres and replaceable iron shoe.
  const baseR=.0315, tipR=.0245;
  const R=y=>baseR+(tipR-baseR)*(y-.018)/2.37;
  shaft(ash,1.203,2.37,tipR,baseR);
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    for(const y of [.235,1.05,1.75,2.14]) {
      const l=.158+.062*Math.cos(i*5+y*9);
      const p=t=>[Math.sin(a+t*.15)*R(y+t),y+t,Math.cos(a+t*.15)*R(y+t)];
      tube(grain,[p(-l),p(-l*.2),p(l)],.00079,5,4);
    }
  }
  turn(iron,0,[[.001,0],[.029,0],[.037,.012],[.037,.078],[.039,.086],
               [.039,.104],[.031,.108]]);
  shaft(brass,.092,.021,.04);
  shaft(teal,.157,.096,.0345);
  for(const y of [.112,.201,.881,1.551,2.22]) {
    const r=R(y)+.007;
    shaft(brass,y,.042,r);
    shaft(patina,y,.005,r+.0008);
    rib(gild,y+.018,r-.001,.0022);
  }
  // Continuous spiral seam on the lower hand grip.
  shaft(calf,.562,.564,.036,.038);
  const spiral=[];
  for(let i=0;i<=168;i++){
    const t=i/168, a=TAU*t*14, r=.0376-.002*t;
    spiral.push([r*Math.sin(a),.286+.55*t,r*Math.cos(a)]);
  }
  tube(lace,spiral,.0027,196,6);
  for(const y of [.267,.858]){
    shaft(teal,y,.044,.04);
    rib(gild,y-.018,.04);
    rib(gild,y+.018,.04);
    for(const z of [-1,1])knob(brass,[0,y,z*.039],.006);
  }
  shaft(teal,1.5,.064,.032);
  rib(gild,1.472,.032);
  shaft(teal,2.333,.2,.035);
  shaft(brass,2.342,.119,.038,.036);
  for(const y of [2.251,2.289,2.392,2.419])rib(gild,y,.038,.004);

  // A rolled socket carries both the door key and an inverted snuffer.
  shaft(iron,2.444,.048,.055,.046);
  rib(brass,2.46,.054,.006);
  tube(iron,[[.024,2.398,0],[.091,2.414,0],[.148,2.46,0],[.183,2.5,0],
             [.23,2.503,0],[.249,2.489,0]],.015);
  tube(brass,[[.033,2.351,0],[.069,2.357,0],[.122,2.39,0],[.133,2.44,0]],.0078);
  const bellOrigin=[.25,2.491,0], bellPitch=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),.27);
  const bell=(m,profile)=>turn(m,0,profile,bellOrigin,bellPitch);
  bell(copper,[[.102,-.206],[.101,-.198],[.082,-.17],[.057,-.101],[.051,-.063],
               [.041,-.043],[.022,-.033],[.02,-.005],[.005,.003]]);
  bell(soot,[[.005,-.052],[.038,-.065],[.044,-.093],[.071,-.174],[.094,-.205]]);
  bell(gild,[[.093,-.205],[.094,-.214],[.106,-.214],[.108,-.208],[.108,-.198],
             [.102,-.192],[.096,-.192]]);
  bell(teal,[[.064,-.118],[.062,-.103],[.054,-.074],[.048,-.072]]);
  bell(brass,[[.032,-.047],[.033,-.014],[.027,-.004],[.012,0]]);
  knob(gild,[.25,2.493,0],.022);
  // The broad S-shaped key lets a lamplighter catch the latch and turn the gas cock.
  tube(iron,[[-.021,2.429,0],[-.098,2.431,0],[-.175,2.486,0],[-.194,2.594,0],
             [-.219,2.679,0],[-.277,2.719,0],[-.333,2.7,0],[-.347,2.654,0],
             [-.326,2.617,0]],.018,36,10);
  rod(brass,[-.34,2.632,0],[-.309,2.596,0],.019,.014);
  knob(gild,[-.305,2.594,0],.015);
  tube(brass,[[-.037,2.362,0],[-.12,2.383,0],[-.175,2.43,0],[-.18,2.493,0]],.008);
  for(const z of [-1,1]){
    rod(brass,[0,2.434,z*.042],[0,2.434,z*.059],.021,.02,8);
    rod(gild,[0,2.434,z*.056],[0,2.434,z*.063],.012,.012,6);
  }

  // Seamed oil font, filler and working wick adjuster.
  turn(copper,2.458,[[.023,0],[.055,.008],[.088,.03],[.101,.049],[.101,.143],
                    [.094,.166],[.063,.187],[.044,.191]]);
  shaft(teal,2.556,.075,.103);
  for(const y of [2.51,2.52,2.593,2.603])rib(brass,y,.102,.005);
  for(let i=0;i<10;i++) {
    const a=TAU*i/10;
    knob(gild,[.101*Math.sin(a),2.556,.101*Math.cos(a)],.0078);
  }
  rod(patina,[.064,2.615,0],[.111,2.664,0],.023);
  rod(brass,[.101,2.654,0],[.121,2.677,0],.034,.034,10);
  shaft(brass,2.662,.036,.062,.05);
  rib(gild,2.679,.064,.006);
  rod(iron,[0,2.657,.037],[0,2.657,.105],.011);
  rod(brass,[0,2.657,.097],[0,2.657,.119],.035,.035,16);
  rod(gild,[0,2.657,.117],[0,2.657,.126],.019,.019,8);
  tab(patina,0,2.657,.126,.024,.004,.002,.001);
  shaft(patina,2.707,.048,.057,.073);
  // Air gap with twelve open slots, no painted-on vents.
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    turn(copper,2.688,[[.068,0],[.076,0],[.075,.05],[.066,.052],[.068,0]],
         [0,0,0],undefined,3,a,TAU*.047);
  }
  rib(gild,2.735,.078,.006);
  shaft(brass,2.75,.025,.059,.081);
  tab(patina,0,2.785,0,.075,.061,.037);
  tab(brass,0,2.814,0,.083,.023,.042);
  tab(wick,0,2.844,0,.064,.039,.026,.005);
  tab(soot,0,2.865,0,.067,.02,.029,.006);
  // Folded copper wind screen, open towards the mantle.
  const arcStart=1.13, arcSpan=TAU-2*arcStart;
  turn(copper,2.731,[[.071,0],[.087,.014],[.119,.192],[.116,.209],[.108,.21],
         [.107,.199],[.077,.016],[.071,0]],[0,0,0],undefined,28,arcStart,arcSpan);
  turn(gild,2.928,[[.109,0],[.121,0],[.124,.011],[.121,.017],[.108,.017],
       [.106,.01],[.109,0]],[0,0,0],undefined,28,arcStart,arcSpan);
  for(const a of [arcStart,TAU-arcStart]) {
    const p=(r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
    rod(gild,p(.076,2.736),p(.117,2.936),.0078);
    knob(brass,p(.117,2.936),.009);
  }
  for(const [m,geos] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}
