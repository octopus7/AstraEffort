import * as T from 'three';

export const view = [1.08, .52, .94];

export function setState(root, active) {
  root.getObjectByName('Port steering knuckle').rotation.y = active ? -.49 : 0;
  root.getObjectByName('Starboard steering knuckle').rotation.y = active ? -.39 : 0;
  root.getObjectByName('Hinged end board').rotation.x = active ? -1.59 : 0;
  root.traverse(part => {
    if (part.isMesh && part.material.name === 'Headlamp glass')
      part.material.emissiveIntensity = active ? 1.75 : .11;
  });
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Long range cargo carrier 6x6';
  const pi = Math.PI, V = T.Vector3;
  const sides = [-1, 1];
  const materials = {};
  function pigment(key, name, color, roughness=.73, metalness=.13, glow=0, intensity=0) {
    materials[key] = new T.MeshStandardMaterial({
      name, color, roughness, metalness, emissive:glow, emissiveIntensity:intensity
    });
  }
  pigment('body','Fern green enamel',0x606e4e,.57,.24);
  pigment('edge','Sun faded paint',0x7c8860,.59,.21);
  pigment('low','Forest green primer',0x414d39);
  pigment('shadow','Deep green recess',0x2b372d);
  pigment('tire','Tire casing',0x25292c,.9,0);
  pigment('lug','Rubber tread',0x313538,.87,0);
  pigment('bead','Rubber sidewall lettering band',0x3d3f40,.89,0);
  pigment('steel','Parkerized steel',0x303940,.63,.49);
  pigment('black','Black oxide',0x171f23,.71,.25);
  pigment('metal','Gunmetal',0x576464,.47,.57);
  pigment('silver','Polished corners',0xb6b9a6,.37,.67);
  pigment('glass','Smoked blue glazing',0x234758,.22,.38);
  pigment('sky','Sky in glass',0x406978,.25,.32);
  pigment('shine','Grazing reflection',0x66909a,.31,.36);
  pigment('salt','Buff field markings',0xede5c3,.81,.04);
  pigment('amber','Orange marker lens',0xf38c2e,.28,.13,0xf26d11,.18);
  pigment('red','Brake light',0xb33023,.26,.26,0x951514,.13);
  pigment('tow','Red lead',0xb5472e,.54,.28);
  pigment('lamp','Headlamp glass',0xffebaf,.23,.18,0xffda7c,.11);
  pigment('cloth','Khaki sailcloth',0x94865f,.96,0);
  pigment('fold','Duck canvas fold',0x857750,.97,0);
  pigment('seam','Canvas piping',0xb7a479,.95,0);
  pigment('binding','Waxed hems',0x685f41,.98,0);
  pigment('web','Tie down webbing',0x514e35,.94,0);
  pigment('cord','Hemp line',0xb49b69,.95,0);
  pigment('wood','Bed planks',0x756348,.9,0);

  // Batch each assembly by finish, keeping the moving pivots independent.
  const batches = new Map();
  function assembly(name, x=0, y=0, z=0) {
    const part = new T.Group();
    part.name=name;
    part.position.set(x,y,z);
    root.add(part);
    batches.set(part,{});
    return part;
  }
  let part=assembly('Ladder frame and suspension');
  const vec = a => new V(...a);
  const shift = (a,b) => a.map((e,i)=>e+b[i]);
  function triangle(m,a,b,c) {
    const set=batches.get(part);
    const data=set[m]??={xyz:[],uv:[]};
    const u=vec(b).sub(vec(a)),v=vec(c).sub(vec(a));
    const cross=new V().crossVectors(u,v);
    if(cross.lengthSq()<1e-17) return;
    // Orthogonal local coordinates in metres, including cut corners and cloth.
    const l=u.length();
    data.xyz.push(...a,...b,...c);
    data.uv.push(0,0,l,0,u.dot(v)/l,cross.length()/l);
  }
  function quad(m,a,b,c,d) { triangle(m,a,b,c);triangle(m,c,d,a); }
  function bridge(m,a,b) {
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(m,a[i],a[j],b[j],b[i]);
    }
  }
  function loft(m,a,b,cap=true) {
    const n = new V();
    for(let i=0;i<a.length;i++){
      const p=a[i], q=a[(i+1)%a.length];
      n.x+=(p[1]-q[1])*(p[2]+q[2]);
      n.y+=(p[2]-q[2])*(p[0]+q[0]);
      n.z+=(p[0]-q[0])*(p[1]+q[1]);
    }
    if(n.dot(vec(b[0]).sub(vec(a[0])))<0){
      a=[...a].reverse();b=[...b].reverse();
    }
    bridge(m,a,b);
    if(!cap)return;
    const axis=n.toArray().map(Math.abs);
    const i=(axis.indexOf(Math.max(...axis))+1)%3;
    const outline=a.map(pt=>new T.Vector2(pt[i],pt[(i+1)%3]));
    const flip=b[0][(i+2)%3]<a[0][(i+2)%3];
    for(const [j,k,l] of T.ShapeUtils.triangulateShape(outline,[])){
      triangle(m,a[l],a[flip?j:k],a[flip?k:j]);
      triangle(m,b[l],b[flip?k:j],b[flip?j:k]);
    }
  }
  function slab(m,face,d) {loft(m,face,face.map(p=>shift(p,d)));}
  function bevel(x,y,w,h,r=0) {
    const l=x-w/2,b=y-h/2,t=y+h/2,f=x+w/2;
    if(!r)return [[l,b],[f,b],[f,t],[l,t]];
    return [[l+r,b],[f-r,b],[f,b+r],[f,t-r],[f-r,t],[l+r,t],[l,t-r],[l,b+r]];
  }
  function xy(m,z,depth,shape){slab(m,shape.map(([x,y])=>[x,y,z-depth/2]),[0,0,depth]);}
  function zy(m,x,width,shape){slab(m,shape.map(([z,y])=>[x-width/2,y,z]),[width,0,0]);}
  function xz(m,y,height,shape){slab(m,shape.map(([x,z])=>[x,y-height/2,z]),[0,height,0]);}
  function box(m,x,y,z,w,h,d,r=0){xy(m,z,d,bevel(x,y,w,h,r));}
  function basis(a,b) {
    const axis=vec(b).sub(vec(a)).normalize();
    const u=new V().crossVectors(Math.abs(axis.x)<.85?new V(1,0,0):new V(0,1,0),axis).normalize();
    return [u,new V().crossVectors(axis,u)];
  }
  function rod(m,a,b,r,count=8,r2=r,cap=true) {
    const [u,v]=basis(a,b);
    const ring=(o,rad)=>Array.from({length:count},(_,i)=>{
      const angle=i*2*pi/count;
      return vec(o).addScaledVector(u,rad*Math.cos(angle)).addScaledVector(v,rad*Math.sin(angle)).toArray();
    });
    const A=ring(a,r),B=ring(b,r2);
    bridge(m,A,B);
    if(cap)for(let i=1;i<count-1;i++){
      triangle(m,A[0],A[i+1],A[i]);
      triangle(m,B[0],B[i],B[i+1]);
    }
  }
  function line(m,coords,r,n=7) {
    for(let i=1;i<coords.length;i++)rod(m,coords[i-1],coords[i],r,n);
  }
  function pinX(m,x,y,z,h,r,n=8) {rod(m,[x-h/2,y,z],[x+h/2,y,z],r,n);}
  function pinY(m,x,y,z,h,r,n=8) {rod(m,[x,y-h/2,z],[x,y+h/2,z],r,n);}
  function pinZ(m,x,y,z,h,r,n=8) {rod(m,[x,y,z-h/2],[x,y,z+h/2],r,n);}
  const axles=[2.56,-1.47,-2.88];
  for(const s of sides){
    box('steel',s*.44,.945,-.105,.16,.275,7.07);
    box('black',s*.44,.83,-.105,.19,.046,7.07);
    box('metal',s*.44,1.07,-.105,.19,.046,7.07);
  }
  for(const z of [-3.53,-2.14,-.92,.23,1.51,3.33])box('black',0,.953,z,1.02,.19,.12);
  box('shadow',0,1.064,2.40,1.10,.66,1.86,.1);
  box('black',0,.82,1.135,.78,.48,1.65,.1);
  pinZ('steel',0,.65,-.75,4.20,.075,10);
  for(const z of axles) {
    pinX('steel',0,.601,z,1.94,.12,10);
    pinX('black',0,.596,z,.42,.223,10);
    pinZ('metal',0,.6,z,.36,.185,10);
    for(const s of sides) {
      pinX('metal',s*.689,.601,z,.215,.152);
      for(let i=0;i<3;i++){
        const r=.649-i*.115, y=.684+i*.038;
        zy('steel',s*.505,.126,[[z-r,y+.087],[z-.16,y],[z+.16,y],[z+r,y+.087],
          [z+r,y+.13],[z+.16,y+.041],[z-.16,y+.041],[z-r,y+.13]]);
      }
      for(const a of [-.6,.6])box('metal',s*.49,.85,z+a,.15,.24,.1);
    }
  }

  // Tapered casing, staggered bar treads, inset dish and studded hub.
  function wheel(side) {
    const n=24, tau=pi*2;
    const circle=(x,r)=>Array.from({length:n},(_,i)=>{
      const a=tau*i/n;
      return [x,r*Math.cos(a),r*Math.sin(a)];
    });
    function profile(m,path) {
      for(let i=1;i<path.length;i++){
        const a=circle(...path[i-1]), b=circle(...path[i]);
        bridge(m,a,b);
      }
    }
    profile('tire',[[-.19,.28],[-.205,.425],[-.193,.512],[-.155,.555],[.155,.555],[.193,.512],[.205,.425],[.19,.28]]);
    for(const h of sides) {
      for(let i=0;i<n;i++){
        const a=(i+(h===1?.04:.5))*tau/n;
        const point=(x,r,k)=>[h*x,Math.max(-.597,r*Math.cos(a)-k*Math.sin(a)),r*Math.sin(a)+k*Math.cos(a)];
        const foot=[[-.022,-.033],[.205,-.093],[.205,.016],[-.022,.051]];
        const toe=foot.map(([x,k])=>point(x,.509,k));
        const ridge=foot.map(([x,k])=>point(x,.597,k));
        loft((i+4*h)%8===0?'bead':'lug',toe,ridge);
      }
    }
    pinX('low',0,0,0,.391,.31,n);
    const lip=(m,path)=>profile(m,(side>0?path:path.slice().reverse()).map(([x,r])=>[x*side,r]));
    lip('bead',[[.201,.463],[.209,.456],[.209,.446],[.203,.44]]);
    lip('edge',[[.192,.318],[.221,.313],[.224,.286],[.197,.274]]);
    lip('body',[[.201,.259],[.236,.219],[.24,.175],[.208,.165],[.193,.15]]);
    pinX('steel',side*.228,0,0,.081,.14,12);
    pinX('body',side*.269,0,0,.047,.108,10);
    pinX('edge',side*.295,0,0,.013,.068,10);
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      pinX('black',side*.235,.202*Math.cos(a),.202*Math.sin(a),.017,.031,7);
      pinX('silver',side*.268,.12*Math.cos(a+.2),.12*Math.sin(a+.2),.022,.015,6);
    }
  }
  for(const z of axles) for(const s of sides) {
    const hand=s>0?'Port':'Starboard';
    const name=z>0?hand+' steering knuckle':hand+' bogie '+(z===axles[1]?'forward':'aft');
    part=assembly(name,s*1.021,.597,z);
    wheel(s);
  }
  // The cab
  part=assembly('Cab shell and split windscreen');
  const cab=[[.54,1.24],[.66,1.1],[1.725,1.1],[1.915,1.45],[2.12,1.87],[1.955,2.746],[.54,2.746]];
  zy('body',0,2.15,cab);
  xz('low',2.756,.088,bevel(0,1.282,2.318,1.64,.084));
  const roof=(w,d,h)=>bevel(0,1.255,w,d,.115).map(([x,z])=>[x,h,z]);
  loft('edge',roof(2.28,1.578,2.8),roof(2.095,1.415,2.908));
  box('body',-.19,2.921,1.248,1.163,.047,.866);
  xz('low',2.956,.053,bevel(-.19,1.248,1.097,.831,.082));
  xz('body',2.991,.035,bevel(-.19,1.248,1.016,.749,.074));
  for(const z of [.983,1.49])box('edge',-.19,3.013,z,.832,.023,.047);
  line('steel',[[-.33,3,1.217],[-.33,3.067,1.217],[-.05,3.067,1.217],[-.05,3,1.217]],.018);
  for(const x of [-.9,-.20,0,.20,.90]){
    box('steel',x,2.831,1.996,.139,.088,.205,.021);
    box('amber',x,2.836,2.099,.098,.063,.043,.016);
  }
  const screen=(x,y,d)=>[x,y,2.12-(y-1.87)*(.165/.876)+d];
  function windshield(m,shape,d,h=.012){
    slab(m,shape.map(([x,y])=>screen(x,y,d)),[0,0,h]);
  }
  for(const s of sides) {
    windshield('low',bevel(s*.528,2.332,1.002,.743,.044),.002,.025);
    windshield('black',bevel(s*.528,2.332,.951,.702,.039),.025);
    windshield('glass',bevel(s*.528,2.332,.885,.64,.035),.036);
    const sheen=(m,p)=>windshield(m,p.map(([x,y])=>[s*x,y]),m==='shine'?.052:.047,.004);
    sheen('sky',[[.091,2.62],[.121,2.648],[.932,2.648],[.966,2.619],[.966,2.438],[.516,2.38],[.274,2.396],[.091,2.37]]);
    sheen('shine',[[.65,2.647],[.72,2.647],[.576,2.479],[.507,2.479]]);
    sheen('shine',[[.756,2.647],[.784,2.647],[.727,2.58],[.698,2.58]]);
    const wiper=(u,v)=>screen(s*u,v,.078);
    rod('black',wiper(.79,1.951),wiper(.471,2.13),.018,6);
    rod('steel',wiper(.168,2.107),wiper(.808,2.165),.019,6);
    pinZ('metal',s*.79,1.953,2.162,.088,.044);
    box('low',s*.625,1.91,2.108,.124,.104,.083);
  }
  box('low',0,1.897,2.024,2.22,.11,.245,.031);

  part=assembly('Door skins, paired mirrors and step wells');
  for(const s of sides){
    function door(m,x,w,p){zy(m,s*x,w,p);}
    door('shadow',1.084,.028,[[.65,1.206],[1.659,1.206],[1.83,1.506],[1.996,1.894],[1.847,2.676],[.65,2.676]]);
    door('body',1.106,.04,[[.686,1.243],[1.624,1.243],[1.797,1.53],[1.956,1.903],[1.815,2.639],[.686,2.639]]);
    door('black',1.134,.024,[[.757,1.944],[1.898,1.944],[1.782,2.574],[.757,2.574]]);
    door('glass',1.149,.014,[[.798,1.99],[1.84,1.99],[1.748,2.536],[.798,2.536]]);
    door('sky',1.157,.004,[[.8,2.314],[1.1,2.354],[1.789,2.308],[1.747,2.535],[.8,2.535]]);
    door('shine',1.16,.003,[[1.086,2.38],[1.213,2.535],[1.29,2.535],[1.163,2.38]]);
    door('steel',1.161,.017,[[1.553,1.971],[1.59,1.971],[1.563,2.56],[1.526,2.56]]);
    box('edge',s*1.139,1.909,1.314,.039,.048,1.18);
    door('low',1.127,.016,bevel(1.209,1.517,.858,.393,.08));
    door('body',1.139,.019,bevel(1.209,1.517,.795,.33,.073));
    // Two matched angular field marks pressed into the door panels.
    for(const dz of [-.122,.033]){
      door('salt',1.15,.007,[[1.20+dz,1.391],[1.28+dz,1.391],[1.406+dz,1.515],[1.28+dz,1.64],[1.2+dz,1.64],[1.319+dz,1.515]]);
    }
    box('shadow',s*1.147,1.804,.893,.05,.082,.221);
    box('metal',s*1.183,1.816,.894,.047,.041,.19);
    for(const [y,z] of [[1.527,1.817],[1.909,1.981]]){
      box('low',s*1.131,y,z,.043,.108,.166);
      pinY('edge',s*1.16,y,z,.115,.027);
    }
    for(const y of [2.067,2.526]){
      box('low',s*1.108,y,1.914,.108,.105,.105,.02);
      rod('steel',[s*1.145,y,1.921],[s*1.445,y,2.064],.027);
    }
    pinY('steel',s*1.439,2.304,2.066,.525,.025);
    box('steel',s*1.461,2.31,2.036,.236,.398,.108,.039);
    box('metal',s*1.461,2.31,2.096,.183,.333,.022,.022);
    box('shine',s*1.461,2.31,1.975,.198,.358,.023,.026);
    box('glass',s*1.461,2.196,1.965,.19,.093,.011,.01);
    box('amber',s*1.461,2.13,2.099,.124,.032,.023);
    // Running boards recessed below the cabin.
    box('shadow',s*.797,.866,1.123,.512,.554,1.079,.062);
    for(const z of [.71,1.579])box('steel',s*1.044,.822,z,.099,.573,.078);
    for(let j=0;j<2;j++){
      const y=.56+j*.342, x=1.137-j*.083;
      box('metal',s*x,y,1.145,.31,.078,.995,.025);
      box('black',s*(x+.024),y+.041,1.145,.248,.03,.939);
      for(let n=0;n<7;n++)box('steel',s*(x+.025),y+.061,.769+n*.126,.248,.016,.043);
    }
  }

  part=assembly('Tapered bonnet and wing decks');
  const nose=(width,h,z)=>[[-width,1.066,z],[width,1.066,z],[width,h-.121,z],[width-.136,h,z],[-width+.136,h,z],[-width,h-.121,z]];
  loft('low',nose(.75,1.825,2.073),nose(.665,1.693,3.554));
  const lid=(w,h,z)=>[[-w,h-.179,z],[w,h-.179,z],[w,h-.101,z],[w-.142,h,z],[-w+.142,h,z],[-w,h-.101,z]];
  loft('body',lid(.804,1.951,2.084),lid(.707,1.83,3.554));
  const hoodP=(x,z)=>[x,1.951-(z-2.084)*.121/1.47,z];
  slab('edge',[hoodP(-.42,2.222),hoodP(.42,2.222),hoodP(.314,3.449),hoodP(-.314,3.449)],[0,.019,0]);
  for(let j=0;j<5;j++){
    const z=2.308+j*.076;
    box('low',0,hoodP(0,z)[1]+.026,z,.622,.021,.033);
  }
  for(const s of sides){
    const wing=[[1.55,.897],[1.55,1.071],[1.837,1.436],[3.265,1.436],[3.573,1.293],[3.573,.927],
      [3.312,.927],[3.192,1.178],[3.067,1.274],[1.986,1.274],[1.759,.897]];
    zy('body',s*.957,.696,wing);
    zy('low',s*1.297,.044,[[1.60,.897],[1.844,1.333],[3.21,1.333],[3.405,.927],[3.306,.927],[3.165,1.181],[3.054,1.253],[1.986,1.253],[1.762,.897]]);
    zy('edge',s*1.294,.046,[[1.829,1.43],[3.268,1.43],[3.341,1.40],[1.804,1.40]]);
    box('tire',s*1.056,.743,1.765,.486,.487,.046);
    box('low',s*1.072,1.01,1.768,.468,.11,.118);
    // Recessed louvres wrapping the conical sides.
    for(let i=0;i<6;i++){
      const z=2.446+.093*i,x=.755-(z-2.073)*.0574,y=1.586-.089*(z-2.07);
      box('shadow',s*x,y,z,.029,.182,.056);
      box('edge',s*(x+.024),y+.011,z-.021,.035,.168,.032);
    }
    for(const z of [2.28,3.25]){
      const x=.811-(z-2.084)*.066,y=1.788-.082*(z-2.084);
      box('metal',s*x,y,z,.035,.075,.098);
      box('steel',s*x,y-.086,z,.039,.144,.047);
      box('black',s*x,y-.15,z,.073,.052,.089);
    }
    box('steel',s*1.133,1.465,3.073,.16,.07,.225,.022);
    box('amber',s*1.133,1.523,3.112,.127,.072,.151,.029);
    for(const z of [2.59,2.973])box('low',s*1.243,1.449,z,.095,.03,.094);
    line('metal',[[s*1.245,1.449,2.59],[s*1.245,1.557,2.649],[s*1.245,1.557,2.914],[s*1.245,1.449,2.973]],.018,6);
  }
  // Radiator and recovery gear
  part=assembly('Radiator, guarded lamps and recovery bumper');
  box('low',0,1.367,3.569,1.39,.872,.107,.102);
  box('edge',0,1.363,3.613,1.278,.746,.049,.071);
  box('black',0,1.363,3.632,1.185,.668,.047,.057);
  for(let i=-3;i<=3;i++)box('steel',0,1.362+i*.072,3.656,1.115,.016,.012);
  for(let i=-5;i<=5;i++)box('body',i*.101,1.363,3.666,.045,.653,.038,.009);
  box('low',0,1.666,3.69,1.137,.087,.065,.028);
  box('metal',0,1.666,3.729,.202,.073,.038,.02);
  for(const s of sides){
    const x=s*.981;
    box('shadow',x,1.166,3.574,.566,.394,.096,.063);
    pinZ('black',x,1.161,3.627,.117,.182,14);
    pinZ('metal',x,1.161,3.682,.053,.151,14);
    rod('lamp',[x,1.161,3.707],[x,1.161,3.747],.124,14,.103);
    pinZ('black',s*1.212,1.254,3.63,.062,.054);
    pinZ('amber',s*1.212,1.254,3.664,.034,.044);
    line('steel',[[s*.734,.93,3.755],[s*.734,1.315,3.755],[s*.79,1.386,3.755],
      [s*1.182,1.386,3.755],[s*1.239,1.31,3.755],[s*1.239,.93,3.755]],.023,6);
    for(const y of [1.093,1.238])pinX('steel',x,y,3.767,.505,.012,6);
    box('steel',s*.473,.817,3.484,.191,.203,.591);
  }
  xz('steel',.817,.307,bevel(0,3.696,2.712,.324,.109));
  xz('metal',.957,.049,bevel(0,3.697,2.72,.333,.111));
  box('black',0,.803,3.859,1.145,.241,.061,.045);
  box('metal',0,.804,3.883,.689,.19,.039,.03);
  box('black',0,.802,3.909,.556,.099,.033,.023);
  pinX('silver',0,.806,3.918,.399,.024);
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=.82+i*.146;
      xy('salt',3.861,.012,[[x,.699],[x+.064,.699],[x+.153,.93],[x+.089,.93]].map(([a,b])=>[s*a,b]));
    }
    const x=s*.469;
    box('tow',x,.782,3.902,.099,.14,.11,.023);
    pinX('metal',x,.801,3.955,.202,.028,6);
    line('tow',[[x-.075,.801,3.955],[x-.075,.663,3.985],[x-.042,.632,3.985],
      [x+.042,.632,3.985],[x+.075,.663,3.985],[x+.075,.801,3.955]],.024,7);
    for(const dx of [.686,.751])pinZ('silver',s*dx,.803,3.866,.04,.025,6);
  }

  part=assembly('Raised intake and shrouded exhaust');
  pinY('low',.768,2.94,.798,.12,.093,8);
  pinY('steel',.768,3.04,.798,.115,.058,8);
  rod('steel',[.768,3.054,.798],[.799,3.586,.681],.017,7,.009);
  pinY('black',.798,3.586,.681,.068,.016,6);
  pinY('steel',-1.011,2.298,2.263,1.75,.098,10);
  pinY('black',-1.011,2.984,2.263,.167,.147,10);
  pinY('metal',-1.011,3.063,2.263,.081,.155,10);
  rod('steel',[-1.011,3.103,2.263],[-1.011,3.142,2.263],.14,10,.086);
  for(const y of [1.663,2.688,2.933])pinY('metal',-1.011,y,2.263,.059,.114,10);
  line('steel',[[.367,.739,.459],[1.019,.739,.388],[1.019,3.067,.388]],.083,10);
  pinY('metal',1.019,1.908,.388,1.891,.122,12);
  for(const y of [1.022,1.87,2.815])pinY('black',1.019,y,.388,.06,.136,12);
  for(let i=0;i<10;i++){
    const y=1.279+i*.145;
    box('black',1.14,y,.388,.011,.052,.065);
    box('steel',1.129,y,.388,.017,.057,.109);
  }
  for(const y of [1.237,2.531])box('low',1.015,y,.515,.175,.097,.183);
  rod('steel',[1.019,3.023,.388],[1.019,3.188,.268],.085,10);
  rod('black',[1.019,3.174,.278],[1.019,3.194,.264],.069,10);

  part=assembly('Saddle tanks and paired wheel arches');
  for(const s of sides){
    // The aft tandem shares a single folded guard.
    const guard=[[-3.751,.86],[-3.502,1.336],[-.85,1.336],[-.604,.86],[-.681,.86],[-.895,1.268],[-3.46,1.268],[-3.675,.86]];
    zy('low',s*.995,.603,guard);
    zy('body',s*1.293,.053,[[-3.756,.846],[-3.51,1.348],[-.84,1.348],[-.594,.846],[-.683,.846],[-.901,1.241],[-3.455,1.241],[-3.668,.846]]);
    box('tire',s*1.009,.632,-3.709,.549,.481,.046);
    box('low',s*1.009,.86,-3.725,.553,.082,.07);
    box('bead',s*1.009,.435,-3.733,.437,.017,.012);
    for(const z of [-2.201,-.788,-3.584]){
      box('steel',s*.737,1.186,z,.338,.376,.135,.029);
      pinX('metal',s*.917,1.151,z,.057,.047);
    }
    for(const z of [-3.267,-.993])box('amber',s*1.328,1.298,z,.028,.041,.131);
    if(s>0){
      const shape=bevel(-.036,.891,1.057,.67,.123);
      zy('metal',.909,.636,shape);
      zy('steel',1.232,.035,bevel(-.036,.891,.964,.577,.104));
      zy('metal',1.252,.024,bevel(-.036,.891,.88,.481,.079));
      for(const z of [-.362,.29]){
        box('steel',.889,.532,z,.808,.07,.123);
        box('black',1.273,.898,z,.044,.683,.094);
        box('low',1.292,.898,z,.036,.65,.044);
        box('silver',1.311,.914,z,.017,.1,.073);
      }
      pinX('steel',1.269,1.013,.064,.1,.082);
      pinX('amber',1.324,1.013,.064,.026,.052);
      box('low',.877,1.262,-.052,.538,.11,.89);
    }else{
      zy('low',-.89,.702,bevel(-.053,.914,.999,.679,.065));
      box('shadow',-1.244,.924,-.053,.033,.569,.887);
      box('body',-1.263,.924,-.053,.028,.531,.842);
      for(const z of [-.317,.204]){
        box('metal',-1.297,1.168,z,.056,.148,.096);
        box('steel',-1.318,1.134,z,.041,.091,.062);
      }
      for(const y of [.852,.957])box('edge',-1.286,y,-.054,.034,.036,.482);
      box('steel',-.812,1.281,-.059,.656,.078,.858);
    }
  }
  // Bed and side boards
  part=assembly('Drop sides, deck and rear frame');
  const ribs=Array.from({length:6},(_,i)=>.165-.786*i);
  box('shadow',0,1.362,-1.804,2.52,.128,4.074,.022);
  box('low',0,1.431,-1.804,2.579,.082,4.103);
  for(let i=-6;i<=6;i++)box('wood',i*.18,1.483,-1.787,.173,.037,3.967);
  box('body',0,1.813,.176,2.373,.694,.091);
  for(const z of ribs)box('steel',0,1.214,z,2.348,.19,.138);
  for(const s of sides){
    box('low',s*1.208,1.757,-1.803,.102,.639,4.064);
    for(let i=0;i<3;i++){
      const y=1.568+i*.211;
      box('body',s*1.26,y,-1.803,.057,.198,4.04);
      box('edge',s*1.288,y+.076,-1.803,.011,.015,4.021);
    }
    box('edge',s*1.234,2.066,-1.803,.194,.063,4.047);
    for(const z of ribs){
      box('low',s*1.294,1.762,z,.072,.655,.11);
      box('body',s*1.317,1.777,z,.047,.582,.061);
      box('metal',s*1.321,1.491,z,.089,.129,.104);
      pinZ('steel',s*1.356,1.468,z,.19,.036,7);
      pinX('metal',s*1.346,1.904,z,.023,.024,6);
    }
    for(const z of [.13,-3.742])box('amber',s*1.345,1.733,z,.034,.081,.069);
    // Folded seats, with a narrow gap to the flap and its hinges.
    box('wood',s*.974,1.807,-2.35,.313,.061,2.361);
    for(const z of [-3.241,-2.34,-1.45])box('low',s*1.033,1.653,z,.225,.309,.073);
    box('steel',s*.458,1.124,-3.626,.207,.397,.292);
    box('metal',s*.454,.9,-3.767,.176,.314,.155,.034);
    pinZ('black',s*.454,.855,-3.848,.076,.051);
    box('steel',s*.917,1.176,-3.786,.612,.223,.164,.035);
    box('black',s*.917,1.176,-3.871,.549,.178,.033,.034);
    for(const [x,m] of [[1.082,'amber'],[.916,'red'],[.752,'salt']]){
      box(m,s*x,1.179,-3.902,.138,.103,.046,.017);
    }
  }
  box('steel',0,.728,-3.774,1.41,.102,.163,.024);
  box('metal',0,1.159,-3.796,.622,.204,.16,.026);
  box('shadow',0,1.165,-3.879,.566,.151,.02);
  for(const s of sides)for(let i=0;i<3;i++){
    const x=.387+i*.117;
    xy('salt',-3.858,.009,[[s*x,.699],[s*(x+.062),.699],[s*(x+.102),.764],[s*(x+.04),.764]]);
  }

  part=assembly('Stowed provisions');
  for(const [x,y,z,w,h,d] of [[-.503,1.776,-.502,.95,.573,.972],[.512,1.767,-.503,.913,.553,.994],
    [.046,2.297,-.551,1.104,.487,.841]]){
    box('low',x,y,z,w,h,d,.045);
    box('body',x,y+h*.422,z,w+.051,.093,d+.045,.025);
    for(const s of sides){
      box('binding',x+s*w*.27,y,z,w*.082,h+.04,d+.069);
      box('metal',x+s*w*.27,y+.059,z-d*.5-.04,.067,.074,.031);
    }
    box('shadow',x,y,z-d*.5,.236,.078,.028);
  }

  part=assembly('Hinged end board',0,1.472,-3.809);
  box('low',0,.291,0,2.283,.589,.111);
  for(let i=0;i<3;i++){
    box('body',0,.099+i*.191,-.058,2.289,.182,.045);
    box('edge',0,.157+i*.191,-.079,2.273,.013,.009);
  }
  for(const x of [-1.083,-.489,.489,1.083]){
    box('low',x,.277,-.089,.116,.577,.063);
    box('body',x,.269,-.126,.074,.438,.028);
    pinZ('metal',x,.461,-.148,.019,.026,6);
    pinX('steel',x,.016,-.076,.173,.051,8);
  }
  box('edge',0,.578,.004,2.31,.054,.161,.021);
  line('metal',[[-.152,.439,-.063],[-.152,.439,-.149],[.152,.439,-.149],[.152,.439,-.063]],.022,6);
  for(const s of sides){
    box('metal',s*.89,.48,-.095,.101,.125,.066);
    box('red',s*.883,.238,-.092,.182,.067,.037,.013);
    for(let i=0;i<3;i++){
      const x=.546+.139*i;
      xy('salt',-.083,.008,[[x,.053],[x+.067,.053],[x+.14,.163],[x+.073,.163]].map(([u,v])=>[s*u,v]));
    }
  }
  // Sailcloth
  part=assembly('Bowed cargo cover and tie lines');
  materials.cloth.side=T.DoubleSide;
  materials.fold.side=T.DoubleSide;
  materials.binding.side=T.DoubleSide;
  const half=[
    [1.35,1.976,1,-.2],[1.369,2.035,1,0],[1.343,2.126,1,0],[1.311,2.323,1,0],
    [1.302,2.645,1,0],[1.301,2.964,.96,.19],[1.222,3.16,.779,.55],
    [.973,3.346,.43,.896],[.533,3.471,.12,.985]
  ];
  // Shaped like a sheet under tension with lower scallops between the grommets.
  function bow(i,t=0,inflate=0,dz=0){
    const w=Math.sin(pi*t), r=Math.sin(2*pi*t);
    const z=ribs[i]-.786*t+dz;
    const profile=s=>half.map(([x,y,nx,ny],k)=>{
      const f=w*Math.sin(i*4.8+k*2.2+s*.9);
      const dx=[-.019,-.031,.011,-.017,.003,-.01,-.018,-.02,-.012][k]*w+f*(k<5?.019:.006);
      const dy=[.068,.066,.046,.033,.015,-.01,-.027,-.041,-.051][k]*w + (k<5?.013:.005)*r;
      return [s*(x+nx*inflate+dx),y+ny*inflate+dy,z-.082*f];
    });
    return [...profile(-1),[0,3.5-.054*w+inflate,z],...profile(1).reverse()];
  }
  function span(a,b,material){
    for(let k=0;k<a.length-1;k++){
      const m=typeof material==='function'?material(k):material;
      quad(m,a[k],a[k+1],b[k+1],b[k]);
    }
  }
  for(let i=0;i<5;i++){
    let a=bow(i);
    for(let j=1;j<=6;j++) {
      const b=bow(i,j/6);
      span(a,b,k=>(k===0||k===17)?'binding':((k===2||k===15)&&j===1?'fold':'cloth'));
      a=b;
    }
  }
  xy('fold',ribs[0]-.012,.033,bow(0).map(([x,y])=>[x,y]));
  for(let i=0;i<6;i++){
    const b=bow(i),z=ribs[i],end=i===0||i===5;
    const band=(m,r,w)=>span(bow(i,0,r,w/2),bow(i,0,r,-w/2),m);
    band(end?'binding':'fold',.016,end?.107:.083);
    band(end?'seam':'cloth',.023,end?.055:.046);
    if(!end)band('seam',.028,.013);
    // Tube sections trace each bow on the underside.
    const inside=bow(i,0,-.041).slice(3,-3);
    for(let j=1;j<inside.length;j++)rod('low',inside[j-1],inside[j],.052,6,.052,false);
    for(const s of sides){
      rod('low',[s*1.248,2.03,z],inside[s<0?0:inside.length-1],.052,6,.052,false);
      zy('binding',s*1.369,.052,[[z-.085,1.976],[z+.085,1.976],[z+.063,2.063],[z,2.151],[z-.063,2.063]]);
      pinX('metal',s*1.401,2.039,z,.029,.048,8);
      pinX('black',s*1.418,2.039,z,.018,.023,6);
      if(i===5)continue;
      const eye=[s*1.331,1.835,z-.393];
      box('low',s*1.305,1.834,z-.393,.078,.095,.083);
      pinX('metal',s*1.347,1.836,z-.393,.059,.034,6);
      line('cord',[[s*1.419,2.039,z],eye,[s*1.419,2.039,z-.786]],.016,6);
    }
  }
  // Overlapping weather flaps with dark vent slits under the eaves.
  for(const s of sides) for(const i of [0,4]){
    const z=ribs[i]-.393;
    zy('binding',s*1.304,.054,bevel(z,2.747,.515,.218,.025));
    zy('web',s*1.336,.022,bevel(z,2.772,.457,.138,.017));
    zy('fold',s*1.348,.035,[[z-.26,2.706],[z+.267,2.706],[z+.241,2.916],[z-.24,2.916]]);
    zy('seam',s*1.368,.009,[[z-.26,2.706],[z+.267,2.706],[z+.263,2.733],[z-.258,2.733]]);
    for(const e of sides){
      const a=z+e*.162;
      box('binding',s*1.373,2.742,a,.027,.207,.038);
      pinX('metal',s*1.389,2.676,a,.018,.019,6);
    }
  }
  part=assembly('Rolled rear curtain and keepers');
  const rear=bow(5);
  const valance=rear.slice(5,-5).map(([x,y])=>[x,y]);
  xy('cloth',-3.748,.049,[...valance,[1.113,2.953],[.662,3.002],[0,2.949],[-.79,3.015],[-1.11,2.948]]);
  for(const s of sides){
    xy('fold',-3.753,.042,[[1.32,2.042],[1.294,2.973],[1.218,3.117],[1.019,3.049],
      [1.091,2.796],[1.062,2.351],[1.089,2.121]].map(([x,y])=>[x*s,y]));
    rod('seam',[s*1.095,2.116,-3.785],[s*1.076,2.965,-3.786],.026,6);
  }
  const roll=[[-1.174,2.928,.109],[-1.013,2.951,.138],[-.771,2.973,.116],
    [-.415,2.933,.127],[0,2.902,.139],[.416,2.943,.135],[.795,2.98,.116],[1.152,2.937,.138]];
  for(let i=1;i<roll.length;i++){
    const [x,y,r]=roll[i-1], [u,v,s]=roll[i];
    rod('seam',[x,y,-3.811],[u,v,-3.811],r,10,s);
  }
  for(const x of [-.787,.003,.787]){
    const y=Math.abs(x)>.4?2.967:2.911;
    pinX('web',x,y,-3.811,.085,.152,10);
    box('binding',x,y+.158,-3.802,.075,.31,.047);
    box('metal',x,y+.026,-3.962,.072,.077,.021);
  }
  // Scuffs on edges that see boots, tools and loose tie-downs.
  part=assembly('Chipped corners and field wear');
  const scuff=(u,v,w,h)=>[[u,v],[u+.3*w,v+h],[u+w,v+.61*h],
    [u+.71*w,v+.42*h],[u+.66*w,v+.05*h],[u+.38*w,v+.29*h]];
  for(const s of sides){
    for(const [z,y,w] of [[1.05,.896,.167],[1.234,.898,.049],[.71,.557,.128],[.863,.554,.032]]){
      zy('silver',s*(y>.8?1.21:1.293),.004,scuff(z,y,w,.013));
    }
    for(const [z,y,w] of [[2.681,1.403,.12],[2.863,1.411,.043],[1.882,1.404,.048]]){
      zy('silver',s*1.318,.005,scuff(z,y,w,.012));
    }
    const sideScratches=s>0?[[-2.462,1.78,.14],[-2.31,1.788,.057],[-.125,1.517,.086],[-3.64,1.83,.096]]:
      [[-.446,1.579,.132],[-.295,1.584,.045],[-2.786,1.832,.132]];
    for(const [z,y,w] of sideScratches)zy('low',s*1.29,.006,scuff(z,y,w,.021));
    xy('metal',3.861,.01,scuff(s*.633,.913,s*.186,.016));
    xy('silver',3.868,.01,scuff(s*.643,.918,s*.067,.012));
  }
  for(const [group,set] of batches){
    for(const [key,{xyz,uv}] of Object.entries(set)){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,materials[key]);
      mesh.name=group.name+' - '+materials[key].name;
      group.add(mesh);
    }
  }
  return root;
}
