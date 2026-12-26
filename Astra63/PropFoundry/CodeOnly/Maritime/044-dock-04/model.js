import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.42, .31, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Slewing quay crane';
  const bins = new Map(), V = (a)=>new THREE.Vector3(...a), Y=V([0,1,0]);
  const mat=(name,color,metalness=.33,roughness=.53)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const iron=mat('Deep blue iron','#304653',.56), dark=mat('Oil blackened steel','#203039',.48),
    blue=mat('Marine green castings','#236264'), blue2=mat('Verdigris paint edges','#408482'),
    boom=mat('Red lead girder paint','#b44930'), boom2=mat('Sunlit red oxide edges','#d56139'),
    rust=mat('Aged red oxide','#803328'), copper=mat('Worn bronze','#c58034',.64,.39),
    brass=mat('Yellow brass fittings','#ecaf50',.56,.35), silver=mat('Steel rims','#8a9694',.61),
    cream=mat('Canvas white enamel','#ffe3a5',.21), wood=mat('Varnished pine','#b86528',.06),
    honey=mat('Pine panel highlights','#dc903b',.07), glass=mat('Smoked blue glass','#255063',.42,.21),
    gleam=mat('Skyblue transom glass','#528295',.27,.29), rope=mat('Wire rope','#394045',.51,.67),
    ochre=mat('Hoist yellow enamel','#ef9f21',.28);
  function add(g,m,p,q) {
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  const box=(p,s,m,r=0,q)=>add(r?new RoundedBoxGeometry(...s,1,r):new THREE.BoxGeometry(...s),m,p,q);
  const orient = d=>new THREE.Quaternion().setFromUnitVectors(Y,d.normalize());
  function join(a,b,section,m){
    const d=V(b).sub(V(a)), l=d.length();
    add(section(l),m,V(a).lerp(V(b),.5).toArray(),orient(d));
  }
  const rod=(a,b,r,m,n=10,r2=r)=>join(a,b,l=>new THREE.CylinderGeometry(r2,r,l,n),m);
  const beam=(a,b,w,h,m)=>join(a,b,l=>new THREE.BoxGeometry(w,l,h),m);
  const disc=(x,y,z,r,l,m,n=16)=>rod([x,y,z-l/2],[x,y,z+l/2],r,m,n);
  const drum=(y,r,l,m,t=r)=>rod([0,y-l/2,0],[0,y+l/2,0],r,m,40,t);
  const plate=(xy,z,t,m)=>{
    const path=new THREE.Shape(xy.map(a=>new THREE.Vector2(...a)));
    add(new THREE.ExtrudeGeometry(path,{depth:t,bevelEnabled:false}),m,[0,0,z-t/2]);
  };
  function curve(points,r,m,n=18) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(V)),n,r,8,false),m);
  }
  const both=[-1,1], TAU=2*Math.PI;
  // Bell-mouth pedestal, inspection port and the two halves of the thrust bearing.
  drum(.115,1.44,.23,iron,1.41); drum(.264,1.3,.09,blue2,1.21);
  drum(.47,1.19,.33,blue,.98); drum(1.68,.98,2.1,blue,.805);
  drum(.73,1.002,.102,iron); drum(.835,.981,.043,copper);
  drum(2.65,.85,.105,blue2); drum(2.81,.865,.22,blue,1.15);
  drum(2.96,1.235,.12,iron); drum(3.06,1.158,.095,copper);
  drum(3.18,1.265,.17,dark); drum(3.292,1.337,.082,blue2);
  for(let i=0;i<24;i++){
    const a=TAU*i/24,u=Math.cos(a),v=Math.sin(a);
    const polar=(y,r)=>[r*u,y,r*v];
    rod(polar(.22,1.31),polar(.302,1.31),.059,silver,6);
    if(i%2===0){
      beam(polar(.3,1.171),polar(.97,.946),.103,.098,blue2);
      rod(polar(2.967,1.07),polar(2.81,.91),.062,blue2,6);
    }
    rod(polar(3.18,1.252),polar(3.18,1.298),.034,silver,6);
  }
  for(const z of both){
    disc(0,1.72,.887*z,.405,.09,iron,24);
    disc(0,1.72,.946*z,.32,.061,blue2,24);
    disc(0,1.72,.984*z,.255,.037,dark,24);
    for(let j=-2;j<=2;j++)box([0,1.72+j*.087,1.013*z],[.47-.055*Math.abs(j),.034,.046],silver);
  }
  // Access ladder runs up the back of the column.
  for(const z of both){
    rod([1.36,.14,.245*z],[1.36,2.98,.245*z],.043,iron);
    for(const y of [.47,1.4,2.54])rod([.79,y,z*.245],[1.36,y,z*.245],.047,blue2);
  }
  for(let i=0;i<10;i++)rod([1.36,.27+i*.286,-.245],[1.36,.27+i*.286,.245],.032,silver);
  box([.65,3.45,0],[4.4,.265,3.12],blue,.065);
  box([.65,3.59,0],[4.46,.087,3.16],iron,.027);
  box([.65,3.337,0],[4.41,.053,3.15],blue2);
  for(const s of both){
    for(let i=0;i<14;i++)disc(-1.39+i*.314,3.45,1.57*s,.032,.038,copper,6);
    for(let i=0;i<=4;i++)rod([-1.46+1.064*i,3.62,1.465*s],[-1.46+1.064*i,4.325,1.465*s],.034,blue2);
    for(const y of [3.968,4.31]){
      rod([-1.49,y,1.465*s],[2.81,y,1.465*s],.028,y>4?brass:iron);
      rod([2.796,y,1.46*s],[2.796,y,.432*s],.028,y>4?brass:iron);
    }
    rod([2.796,3.62,s*.43],[2.796,4.34,s*.43],.034,blue2);
    for(let i=0;i<3;i++)box([2.22,3.20-.189*i,s*.96],[1.16,.173,.81],i===1?blue:iron,.035);
    box([2.38,3.05,s*1.351],[.151,.62,.043],copper);
  }
  // Cab sides with jointed timber infill, framed glazing and a barrel roof.
  box([1.61,4.663,0],[1.98,2.09,2.04],wood,.045);
  for(const s of both) {
    box([1.61,4.055,1.037*s],[1.985,.737,.066],honey,.029);
    for(let j=0;j<9;j++)box([.772+j*.21,4.062,s*1.078],[.018,.66,.022],wood);
    for(const y of [3.71,4.406,5.506])box([1.61,y,s*1.083],[2.055,.112,.106],blue,.012);
    box([1.498,4.965,1.041*s],[1.665,1.004,.071],cream);
    for(let i=0;i<3;i++) {
      const x=.964+.537*i;
      box([x,4.865,s*1.083],[.467,.684,.034],glass);
      box([x,5.327,s*1.083],[.467,.142,.034],gleam);
    }
    for(const x of [.631,2.583]) box([x,4.612,1.056*s],[.123,1.959,.13],blue);
    for(let j=0;j<6;j++)box([2.438,4.738+j*.112,1.078*s],[.172,.048,.081],rust);
    box([1.495,4.447,1.134*s],[1.728,.07,.127],cream,.011);
    for(const x of [.593,2.625]) {
      box([x,4.928,.519*s],[.096,.966,.94],cream);
      for(let j=0;j<2;j++)box([x+(x>2?.058:-.058),4.928,(.3+j*.434)*s],[.044,.835,.382],glass);
    }
    box([2.638,4.024,.548*s],[.098,.591,.827],blue);
    for(let k=0;k<5;k++)box([2.715,3.84+.094*k,.548*s],[.092,.043,.687],blue2);
  }
  box([2.744,4.594,0],[.099,1.934,.794],blue,.017);
  box([2.799,4.583,0],[.024,1.768,.644],honey);
  box([2.821,4.969,0],[.035,.821,.534],cream);
  box([2.844,4.969,0],[.019,.737,.455],glass);
  box([2.818,4.022,0],[.035,.488,.498],wood,.017);
  rod([2.865,4.437,-.143],[2.865,4.437,-.256],.033,brass);
  box([2.84,4.437,-.224],[.083,.116,.079],iron);
  box([2.95,3.59,0],[.455,.097,.902],blue2,.021);
  const roof=(offset,t,m)=>{
    const pts=[];
    for(let i=-6;i<=6;i++)pts.push([i*.217,5.816+offset-.192*(i/6)**2]);
    for(let i=6;i>=-6;i--)pts.push([i*.217,5.816+offset-t-.192*(i/6)**2]);
    const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:2.37,bevelEnabled:false});
    g.rotateY(Math.PI/2);
    add(g,m,[.42,0,0]);
  };
  roof(-.022,.132,cream); roof(.094,.135,blue);
  box([1.595,5.824,0],[2.06,.153,.299],blue2,.036);
  for(const s of both)box([1.61,5.682,s*1.292],[2.43,.118,.092],blue2,.021);
  function stack(y,r,l,m,t=r) {rod([2.199,y,-.382],[2.199,y+l,-.382],r,m,18,t);}
  stack(5.84,.337,.19,iron,.224);stack(6.03,.2,.773,dark);
  stack(6.07,.217,.077,copper);stack(6.71,.24,.157,iron,.286);
  stack(6.84,.297,.064,copper); stack(6.902,.224,.008,dark);
  curve([[2.207,5.845,.357],[2.207,6.03,.357],[2.207,6.181,.244],[2.207,6.181,.09]],.091,copper,10);
  // Exposed winding engine, pawl gear, and gantry knees.
  disc(-.185,4.23,0,.37,1.591,rope,24);
  for(let i=-5;i<=5;i++)disc(-.185,4.23,.123*i,.388,.048,silver);
  for(const s of both) {
    disc(-.185,4.23,.773*s,.503,.095,rust,28);
    disc(-.185,4.23,.866*s,.409,.089,iron,24);
    for(let j=0;j<15;j++) {
      const a=TAU*j/15;
      disc(-.185+.411*Math.cos(a),4.23+.411*Math.sin(a),.866*s,.05,.079,copper,6);
    }
    disc(-.185,4.23,.933*s,.175,.1,copper);disc(-.185,4.23,.991*s,.103,.069,brass,8);
    box([-.984,3.748,.937*s],[.879,.212,.36],iron,.039);
    plate([[-1.411,3.79],[-1.24,4.318],[-.969,4.486],[-.724,4.355],[-.556,3.79]],1.033*s,.129,blue);
    disc(-.985,4.14,s*1.119,.253,.107,iron);disc(-.985,4.14,s*1.19,.153,.061,copper,8);
    disc(-.985,4.14,s*1.231,.078,.048,brass,6);
    const peak=[.019,7.565,.491*s], toe=[-1.062,4.115,.871*s];
    beam(toe,peak,.211,.161,rust);
    beam([-.99,4.125,.949*s],[.068,7.55,.569*s],.091,.052,boom2);
    beam([.641,3.69,1.216*s],peak,.179,.161,boom);
    beam([2.582,3.643,1.139*s],[2.582,5.65,1.139*s],.133,.112,blue2);
    box([2.582,5.869,1.038*s],[.208,.367,.228],iron,.029);
    disc(2.582,5.999,1.038*s,.13,.232,iron);
    disc(2.582,5.999,1.168*s,.063,.076,brass,8);
    beam([2.582,5.999,1.038*s],[.019,7.565,.539*s],.107,.117,iron);
    beam([-.63,5.524,.788*s],[.357,5.524,.89*s],.112,.123,boom2);
    beam([-.366,6.362,.689*s],[.222,6.362,.711*s],.11,.136,boom2);
    disc(.019,7.565,.576*s,.254,.121,boom2);
    disc(.019,7.565,.653*s,.124,.071,brass,8);
  }
  disc(.019,7.565,0,.099,1.244,iron);
  for(const z of [-.29,.29]) {
    disc(.019,7.565,z,.263,.168,iron,20);
    disc(.019,7.565,z,.277,.061,copper,20);
  }
  // Riveted box lattice jib. Identical stations on both sides keep the tapered chords aligned.
  const port=(t,k,s)=> {
    const offset=(.396+.177*Math.sin(t*Math.PI)-.193*t)*k;
    return [-.985-6.454*t+.559*offset,4.14+4.351*t+.829*offset,s*(.822-.549*t)];
  };
  const point=(t,k,s)=>port(t,k,s);
  for(const s of both){
    for(let j=0;j<9;j++){
      const t=j/9, f=(j+1)/9, side=j%2?1:-1;
      for(const k of both){
        const a=point(t,k,s),b=point(f,k,s);
        beam(a,b,.145,.133,boom);
        beam([a[0],a[1],a[2]+.066*s],[b[0],b[1],b[2]+.066*s],.146,.026,boom2);
        if(s===1){
          beam(point(t,k,-1),a,.1,.108,rust);
          beam(point(t,k,side),point(f,k,-side),.075,.072,boom);
        }
      }
      const a=point(t,side,s),b=point(f,-side,s);
      beam(a,b,.104,.108,boom2);
      const [x,y,z]=a;
      plate([[x-.157,y+.013],[x+.066,y-.136],[x+.157,y-.032],[x-.018,y+.152]],z+s*.089,.041,rust);
      disc(x,y,z+s*.124,.041,.043,brass,6);
    }
    const end=point(8/9,1,s);
    rod(end,[.015,7.674,.473*s],.042,rope);
    rod(end,V(end).lerp(V([.015,7.674,.473*s]),.087).toArray(),.071,silver);
    disc(...end,.149,.21,iron);
    disc(end[0],end[1],end[2]+s*.127,.068,.091,copper,8);
    plate([[-7.709,8.59],[-7.44,8.836],[-6.743,8.299],[-6.983,7.976],[-7.6,8.197]],.282*s,.143,boom);
    disc(-7.439,8.491,.372*s,.153,.1,iron);disc(-7.439,8.491,.432*s,.084,.078,brass,8);
  }
  // Reeved lifting cable, cheek plates and forged tapered hook.
  disc(-7.439,8.491,0,.336,.459,iron,28);
  for(const s of both){
    disc(-7.439,8.491,.145*s,.359,.059,copper,24);
    rod([.014,7.813,.223*s],[-7.439,8.823,.154*s],.027,dark);
    rod([.019,7.61,.254*s],[-.55,4.269,.315*s],.029,dark);
    rod([-7.669,8.69,.12*s],[-7.669,4.648,.072*s],.032,rope);
  }
  rod([-7.243,8.645,0],[-7.243,4.642,0],.034,dark);
  disc(-7.456,4.64,0,.262,.331,iron,22);
  for(const s of both){
    plate([[-7.739,4.729],[-7.588,4.963],[-7.316,4.963],[-7.168,4.729],[-7.261,4.298],[-7.648,4.298]],.183*s,.083,ochre);
    disc(-7.456,4.64,.242*s,.139,.068,rust);
    disc(-7.456,4.64,.285*s,.071,.064,brass,6);
  }
  rod([-7.456,4.354,0],[-7.456,4.144,0],.164,iron);
  rod([-7.456,4.188,0],[-7.456,4.093,0],.186,copper);
  curve([[-7.456,4.148,0],[-7.476,4.001,0],[-7.658,3.778,0],[-7.548,3.556,0],[-7.301,3.577,0],[-7.224,3.71,0]],.086,iron);
  rod([-7.224,3.68,0],[-7.248,3.916,0],.089,silver,10,.019);

  for(const [material,parts] of bins)root.add(new THREE.Mesh(mergeGeometries(parts),material));
  return root;
}

