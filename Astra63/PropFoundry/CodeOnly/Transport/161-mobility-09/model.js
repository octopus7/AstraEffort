import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Large two-cylinder farm tractor. Left-hand flat pulley drives the separator.
export const view=[.59,.407,1];

export function createProp(){
  const PI=Math.PI, tau=2*PI, sin=Math.sin, cos=Math.cos;
  const V=p=>new THREE.Vector3(...p), X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
  const batches=new Map();
  function finish(){
    const root=new THREE.Group();
    for(const [m,parts] of batches){
      const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
      mesh.name=m.name;
      root.add(mesh);
    }
    root.updateMatrixWorld();
    const b=new THREE.Box3().setFromObject(root,true);
    for(const o of root.children) o.geometry.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);
    return root;
  }
  const mat=(name,color,metalness=.35,roughness=.44)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  function put(m,g,p=[0,0,0],r){
    if(r) g.applyQuaternion(r.isQuaternion?r:new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)));
    g.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  const align=(from,to)=>new THREE.Quaternion().setFromUnitVectors(V(from),V(to).normalize());
  const box=(m,p,d,b=0,r)=>put(m,b?new RoundedBoxGeometry(...d,1,b):new THREE.BoxGeometry(...d),p,r);
  const cyl=(m,p,a,R,h,n=18,t=R)=>put(m,new THREE.CylinderGeometry(t,R,h,n),p,align(Y,a));
  const tor=(m,p,a,R,t,n=28,k=6)=>put(m,new THREE.TorusGeometry(R,t,k,n),p,align(Z,a));
  const ball=(m,p,d,n=12,k=8)=>put(m,new THREE.SphereGeometry(1,n,k).scale(...d),p);
  const mid=(p,q)=>p.map((v,i)=>(v+q[i])/2);
  const delta=(p,q)=>V(q).sub(V(p));
  function rod(m,p,q,R,n=10,T=R){
    const d=delta(p,q);
    cyl(m,mid(p,q),d.toArray(),R,d.length(),n,T);
  }
  function bar(m,p,q,w,t,b=0){
    const d=delta(p,q);
    box(m,mid(p,q),[d.length(),w,t],b,align(X,d.toArray()));
  }
  function pipe(m,P,r,n=7,k=18){
    const curve=new THREE.CatmullRomCurve3(P.map(V));
    put(m,new THREE.TubeGeometry(curve,k,r,n,false));
  }
  // Cross sections are written as [axial distance, radius].
  function turn(m,p,a,section,n=32){
    put(m,new THREE.LatheGeometry(section.map(([h,r])=>new THREE.Vector2(r,h)),n),p,align(Y,a));
  }
  function rim(m,p,a,R,i,h,b=.008,n=40){
    const w=h/2;
    turn(m,p,a,[[-w,i+b],[-w,R-b],[-w+b,R],[w-b,R],[w,R-b],[w,i+b],[w-b,i],[-w+b,i],[-w,i+b]],n);
  }
  function plate(m,pts,thick,p,rot,b=0){
    const shape=new THREE.Shape(pts.map(v=>new THREE.Vector2(...v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
    put(m,g.translate(0,0,-thick/2),p,rot);
  }

  const body=mat('Oxide red coach paint',0x96362b,.34,.41);
  const red=mat('Vermilion edges',0xc94b2e,.31);
  const maroon=mat('Plum enamel shadows',0x612724);
  const yellow=mat('Ochre wheel enamel',0xe09a3e,.31,.42);
  const clay=mat('Earth stained paint',0x9a5723,.27,.59);
  const brass=mat('Brass ferrules',0xe9ac4f,.66,.32);
  const cream=mat('Warm lining yellow',0xffd880,.37,.4);
  const steel=mat('Polished steel',0x9ca7a6,.71,.33);
  const iron=mat('Charcoal cast iron',0x343c43,.51,.48);
  const shoe=mat('Worn cleat faces',0x696560,.53,.59);
  const dark=mat('Blackened forged steel',0x202934,.4,.52);
  const cool=mat('Blue green engine enamel',0x275259,.4,.37);
  const edge=mat('Painted cylinder heads',0x377073,.4,.42);
  const copper=mat('Aged copper feed lines',0xb5663d,.64,.41);
  const mesh=mat('Oil cooler fins',0x515c61,.52,.54);
  const wood=mat('Waxed hickory',0xb26b34,.03,.56);
  const black=mat('Deep cooling passages',0x181f24,.18,.68);
  const leather=mat('Saddle brown leather',0x61351e,.09,.58);
  const at=(x,y,z,r,a)=>[x-r*sin(a),y+r*cos(a),z];
  // Two stepped centre flanges lace the wheel to the outer belly band.
  function wheel(rear,s){
    const x=rear?-1.327:1.665, y=rear?1.038:.572, z=(rear?1.044:.931)*s;
    const w=rear?.471:.243, R=rear?y-.047:y-.025, h=rear?.186:.118, c=[x,y,z];
    rim(shoe,c,Z,R,R-.041,w,.008,48);
    for(const side of [-1,1]){
      const f=z+side*(w/2-.032);
      rim(yellow,[x,y,f],Z,R-.029,R-.096,.072,.008,48);
      tor(cream,[x,y,f+side*.038],Z,R-.064,.008,40,5);
    }
    rim(clay,c,Z,R-.037,R-.075,w*.36,.006,36);
    for(let i=0;i<(rear?16:12);i++){
      const sign=(i%2?1:-1)*s, a=(i+.48)*tau/(rear?16:12);
      const A=at(x,y,z+sign*w*.283,h*.78,a-sign*.25);
      const B=at(x,y,z+sign*w*.35,R-.057,a);
      rod(yellow,A,B,rear?.044:.033,8,rear?.03:.024);
      box(yellow,at(x,y,z+sign*w*.352,R-.092,a),[rear?.109:.08,.085,w*.228],.01,[0,0,a]);
      cyl(iron,at(x,y,z+sign*(w*.5+.003),R-.065,a),Z,.014,.016,6);
      if(rear&&i%2===0)rod(yellow,at(x,y,z-sign*w*.339,h*.89,a-.1),at(x,y,z-sign*w*.35,R-.079,a),.024,8);
    }
    cyl(clay,c,Z,h*.77,w*1.02,24);
    for(const k of [-1,1]) cyl(yellow,[x,y,z+k*w*.279],Z,h,.087,24);
    cyl(yellow,[x,y,z+s*(w/2)],Z,h*.856,.185,24);
    cyl(iron,[x,y,z+s*(w/2+.099)],Z,h*.655,.046);
    cyl(brass,[x,y,z+s*(w/2+.136)],Z,h*.466,.061,6);
    for(let i=0;i<8;i++)cyl(shoe,at(x,y,z+s*(w/2+.096),h*.747,i*PI/4),Z,.014,.026,6);
    if(rear){
      for(let i=0;i<26;i++){
        const a=i*tau/26;
        box(i%5===1?iron:dark,at(x,y,z,R+.017,a),[.07,.051,.496],0,[0,-s*.417,a,'ZYX']);
        box(shoe,at(x,y,z,R+.042,a),[.093,.015,.498],0,[0,-s*.417,a,'ZYX']);
      }
    }else for(const d of [-1,1])rim(iron,[x,y,z+d*.062],Z,y,y-.032,.034,.005,32);
  }
  for(const s of [-1,1]){wheel(true,s);wheel(false,s)}
  // Exposed oak frame rails, flitch plates, outriggers and draw eye.
  for(const s of [-1,1]){
    const z=s*.441;
    box(wood,[.038,.854,z],[4.339,.215,.169],.018);
    for(const y of [.754,.956])box(maroon,[.021,y,z],[4.432,.036,.194],.008);
    for(const x of [-2.013,-1.667,-.939,-.358,.369,1.129,1.928]){
      box(iron,[x,.854,s*.534],[.086,.239,.032],.008);
      for(const y of [.794,.913])cyl(steel,[x,y,s*.56],Z,.023,.027,6);
    }
    bar(iron,[-1.354,.802,z],[-2.342,.459,s*.117],.131,.113,.014);
    bar(iron,[-2.003,.786,z],[-2.369,.508,s*.102],.095,.107,.01);
  }
  for(const x of [-2.135,-1.04,.348,1.641,2.198])box(iron,[x,.86,0],[.15,.202,1.218],.025);
  box(body,[2.265,.866,0],[.09,.207,1.297],.018);
  for(const s of [-1,1])for(const z of [.324,.556])cyl(steel,[2.318,.869,z*s],X,.038,.043,6);
  box(maroon,[-2.356,.476,0],[.504,.131,.285],.017);
  rim(shoe,[-2.584,.476,0],Y,.151,.078,.124,.014,20);
  cyl(dark,[-1.327,1.038,0],Z,.117,2.186,24);
  box(cool,[-1.34,1.051,0],[.679,.462,.881],.126);
  // Bull gears, intermediate shaft and differential.
  for(const s of [-1,1]){
    const z=s*.683;
    for(const [x,y,r,count] of [[-1.327,1.038,.571,40],[-.592,1.05,.166,12]]){
      const p=[x,y,z];
      if(r>.25){
        rim(body,p,Z,r,r-.11,.105,.009,36);
        for(let k=0;k<6;k++)bar(body,p,at(x,y,z,r-.069,k*PI/3),.101,.073);
      }else cyl(maroon,p,Z,r,.106,20);
      cyl(iron,p,Z,.118,.187);
      for(let k=0;k<count;k++)box(shoe,at(x,y,z,r,k*tau/count),[.042,.04,.092],0,[0,0,k*tau/count]);
    }
  }
  cyl(steel,[-.592,1.05,0],Z,.066,1.684);
  box(iron,[1.656,.572,0],[.185,.165,1.871],.035);
  cyl(steel,[1.665,.572,0],Z,.066,1.899);
  cyl(iron,[1.654,.713,0],Y,.171,.227);
  cyl(brass,[1.654,.689,0],Y,.185,.037);
  for(const s of [-1,1]){
    const z=s*.708;
    cyl(iron,[1.655,.566,z],Y,.105,.277);
    cyl(brass,[1.655,.689,z],Y,.081,.054,10);
    bar(iron,[1.654,.499,z],[1.279,.495,s*.602],.057,.058);
    bar(maroon,[1.677,.615,z],[.245,.712,s*.357],.071,.071);
  }
  rod(steel,[1.28,.496,-.626],[1.28,.496,.626],.028);
  rod(iron,[1.276,.493,-.628],[-.529,1.197,-.591],.033);
  // Side flywheel carries a broad polished belt drum for the threshing machine.
  const cx=.302, cy=1.448;
  box(cool,[.287,1.13,0],[1.561,.361,.766],.088);
  box(edge,[.271,1.02,0],[1.758,.122,.879],.034);
  box(iron,[cx,1.275,0],[.394,.4,1.052],.05);
  cyl(iron,[cx,cy,0],Z,.088,2.01,20);
  for(const s of [-1,1]){
    const z=s*.691, p=[cx,cy,z], r=s>0?.586:.532;
    cyl(brass,[cx,cy,s*.502],Z,.139,.144,20);
    rim(body,p,Z,r,r-.093,.167,.01,44);
    rim(steel,p,Z,r+.01,r-.013,.131,.005,44);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      plate(red,[[-.078,.083],[-.034,.214],[-.028,r-.139],[-.07,r-.076],[.052,r-.076],[.032,r-.169],[.043,.178],[.076,.083]],.07,p,[0,0,a],.008);
    }
    cyl(maroon,p,Z,.131,.212,18);
    tor(cream,[cx,cy,z+s*.084],Z,r-.053,.009,36);
  }
  rim(steel,[cx,cy,.986],Z,.325,.285,.347,.013,40);
  for(const z of [.824,1.148])tor(iron,[cx,cy,z],Z,.319,.011,32,5);
  for(let j=0;j<5;j++)bar(iron,[cx,cy,1.034],at(cx,cy,1.034,.309,j*tau/5),.064,.062,.011);
  cyl(iron,[cx,cy,1.035],Z,.092,.26);
  cyl(brass,[cx,cy,1.188],Z,.065,.066,8);
  // Horizontal valve chests, elbows, glass drip cups and spark plugs.
  for(const s of [-1,1]){
    const z=s*.204;
    cyl(cool,[.952,cy,z],X,.2,.732,28);
    for(const x of [.64,1.215])cyl(edge,[x,cy,z],X,.215,.059,24);
    for(let i=0;i<7;i++)cyl(iron,[.734+i*.063,cy,z],X,.208,.028,24);
    box(edge,[1.122,cy+.126,z],[.342,.214,.253],.039);
    box(brass,[1.128,cy+.244,z],[.284,.048,.195],.014);
    cyl(steel,[1.147,cy+.322,z],Y,.033,.128,12);
    cyl(brass,[1.147,cy+.391,z],Y,.061,.066,12);
    rod(steel,[.768,1.452,z],[.434,1.452,z],.047);
    bar(steel,[.447,1.45,z],[.205,1.586,z],.096,.058);
    cyl(iron,[cx,cy,z],Z,.183,.12,22);
    pipe(copper,[[.73,1.59,z],[.821,1.892,z],[.728,1.923,z*1.66],[.391,1.922,z*1.883],[.247,1.792,z*1.883]],.023);
    box(edge,[.679,1.619,z],[.387,.055,.109],.012);
    for(let j=0;j<3;j++){
      const x=.531+j*.112;
      cyl(brass,[x,1.684,z],Y,.038,.125,10);
      cyl(cream,[x,1.759,z],Y,.028,.043,10);
      cyl(brass,[x,1.799,z],Y,.038,.037,10);
    }
  }
  // Saddle mounted fuel reservoir with retaining straps and a hand filler.
  for(const s of [-1,1]){
    box(iron,[-.521,1.28,s*.319],[.122,.61,.093],.012);
    bar(iron,[-.789,1.034,s*.319],[.348,1.937,s*.319],.071,.074,.011);
    bar(iron,[-.521,1.41,s*.319],[-.862,1.749,s*.319],.076,.081);
  }
  box(iron,[-.345,1.751,0],[1.167,.089,.839],.025);
  box(body,[-.345,1.983,0],[1.143,.442,.784],.135);
  for(const x of [-.71,.026]){
    box(maroon,[x,1.983,0],[.109,.462,.799],.051);
    box(brass,[x,2.194,0],[.075,.054,.64],.015);
    for(const s of [-1,1]){
      box(brass,[x,1.985,s*.398],[.074,.379,.026],.012);
      rod(brass,[x,2.171,s*.397],[x,2.199,s*.295],.02,8);
      cyl(steel,[x,1.836,s*.419],Z,.024,.03,6);
    }
  }
  for(const s of [-1,1]){
    for(const y of [1.893,2.071])box(red,[-.341,y,s*.392],[.597,.014,.01]);
    pipe(copper,[[-.888,1.938,.185*s],[-1.003,1.801,.271*s],[-.958,1.498,.427*s],[-.744,1.315,.43*s],[-.222,1.292,.335*s]],.023);
  }
  cyl(iron,[-.417,2.222,0],Y,.104,.076);
  cyl(brass,[-.417,2.269,0],Y,.122,.044,12);
  box(steel,[-.417,2.305,0],[.146,.046,.031],.012);
  // The square oil-cooling tower has an arched brass grille and side shutters.
  box(maroon,[1.742,1.709,0],[.813,1.456,.969],.064);
  box(body,[1.746,1.168,0],[.907,.375,1.118],.046);
  box(body,[1.743,2.347,0],[.927,.294,1.155],.084);
  box(red,[1.737,2.479,0],[.903,.052,1.099],.021);
  box(red,[1.734,1.319,0],[.924,.069,1.136],.019);
  cyl(iron,[1.779,2.535,0],Y,.122,.085);
  cyl(brass,[1.779,2.59,0],Y,.14,.046,12);
  for(const s of [-1,1]){
    const z=s*.508;
    box(black,[1.749,1.801,z],[.753,.896,.066],.023);
    for(let i=0;i<7;i++)box(i<6?body:red,[1.744,1.415+i*.116,z+s*.047],[.642,.099,.05],.009,[-s*.344,0,0]);
    for(const x of [1.376,2.12]){
      box(red,[x,1.783,s*.54],[.078,.888,.084],.014);
      for(const y of [1.412,1.807,2.131])cyl(brass,[x,y,s*.59],Z,.022,.019,6);
    }
    box(cream,[1.743,2.36,s*.579],[.714,.022,.01]);
    box(cream,[1.743,1.226,s*.562],[.721,.022,.01]);
    for(const y of [1.064,2.267])for(const x of [1.466,2.035])cyl(steel,[x,y,s*.566],Z,.022,.036,6);
    pipe(copper,[[1.425,2.344,s*.316],[1.246,2.274,s*.349],[1.203,1.982,s*.402],[1.173,1.727,s*.371],[1.021,1.567,s*.35]],.038);
    cyl(brass,[1.208,2.038,s*.398],Y,.052,.088,12);
  }
  const contour=[[-.472,1.307],[-.472,2.194],[-.424,2.269],[-.19,2.354],[.19,2.354],[.424,2.269],[.472,2.194],[.472,1.307]];
  plate(brass,contour,.055,[2.213,0,0],[0,-PI/2,0],.016);
  plate(black,contour.map(([z,y])=>[z*.914,1.807+(y-1.807)*.927]),.035,[2.253,0,0],[0,-PI/2,0],.009);
  for(let j=0;j<17;j++){
    const z=(j-8)*.048, h=.949-.069*Math.pow(z/.39,4);
    box(mesh,[2.274,1.36+h/2,z],[.023,h,.024]);
  }
  for(let i=0;i<5;i++)box(iron,[2.285,1.443+.167*i,0],[.032,.038,.867]);
  for(const z of [-.331,-.171,0,.171,.331])box(brass,[2.306,1.817,z],[.028,.921,.024],.008);
  box(red,[2.312,1.757,0],[.066,.198,.198],.019,[PI/4,0,0]);
  cyl(brass,[2.358,1.757,0],X,.073,.034,8);
  // A tall offset silencer, topped by a weighted hinged rain flap.
  pipe(iron,[[.935,1.497,-.361],[.931,1.629,-.494],[.901,1.875,-.499],[.907,2.247,-.499]],.071,10);
  cyl(iron,[.908,2.418,-.499],Y,.086,.656);
  cyl(dark,[.908,2.399,-.499],Y,.142,.474,24);
  for(const y of [2.183,2.61])cyl(shoe,[.908,y,-.499],Y,.155,.049,22);
  rim(shoe,[.908,2.791,-.499],Y,.087,.062,.132,.006,18);
  cyl(black,[.908,2.759,-.499],Y,.066,.015);
  cyl(iron,[.908,2.894,-.499],[.309,1,0],.115,.038);
  cyl(brass,[1.006,2.853,-.499],Z,.026,.212,8);
  bar(iron,[1.007,2.853,-.499],[1.13,2.798,-.499],.041,.059);
  // Arched sheet mudguards and braces.
  for(const s of [-1,1]){
    const arc=[], inner=[], z=s*1.027;
    for(let j=0;j<=22;j++){
      const a=-.69+j*.065;
      arc.push([-1.327+1.152*sin(a),1.038+1.152*cos(a)]);
      inner.unshift([-1.327+1.099*sin(a),1.038+1.099*cos(a)]);
    }
    plate(body,arc.concat(inner),.572,[0,0,z],null,.009);
    for(const t of [-1,1])pipe(red,arc.map(([x,y])=>[x,y,z+t*.288]),.019,6,22);
    for(const a of [-.524,.487]){
      const x=-1.327+1.091*sin(a),y=1.038+1.091*cos(a);
      bar(iron,[-1.327,1.038,s*.718],[x,y,s*.72],.066,.038);
      rod(iron,[x,y,s*.711],[x,y,s*1.269],.031,8);
      cyl(brass,[x,y,s*1.326],Z,.035,.028,6);
    }
  }
  // Rear platform, dished driving seat, worm steering and speed quadrant.
  for(let j=0;j<6;j++)box(wood,[-1.628,.997,(j-2.5)*.163],[1.104,.077,.15],.01);
  for(let k=0;k<2;k++){
    const y=.395+.29*k, x=-2.398+k*.147;
    box(iron,[x,y,0],[.24,.052,.761],.016);
    for(const s of [-1,1])bar(iron,[-2.115,.937,s*.328],[x,y,s*.328],.049,.066);
  }
  box(body,[-1.765,1.202,0],[.443,.348,.516],.039);
  plate(iron,[[-1.923,1.366],[-1.466,1.366],[-1.437,1.434],[-1.646,1.745],[-1.706,1.726],[-1.536,1.431],[-1.923,1.421]],.119,[0,0,0],null,.012);
  cyl(iron,[-1.705,1.713,0],Y,.124,.228);
  for(let k=0;k<4;k++)tor(shoe,[-1.705,1.635+.042*k,0],Y,.124,.018,16,5);
  ball(maroon,[-1.725,1.855,0],[.354,.073,.382],22,9);
  ball(leather,[-1.741,1.889,0],[.322,.074,.349],22,9);
  box(leather,[-2.012,1.997,0],[.104,.322,.583],.049,[0,0,.193]);
  for(const s of [-1,1]){
    bar(iron,[-1.793,1.816,s*.19],[-2.087,2.103,s*.19],.047,.061);
    cyl(brass,[-2.088,2.084,s*.19],X,.024,.054,6);
  }
  const stage=[-1.213,2.061,.073];
  rod(iron,[-.937,1.031,.073],stage,.034);
  tor(wood,stage,[-.259,.966,0],.258,.024,28);
  for(let j=0;j<4;j++){
    const a=.366+j*PI/2;
    rod(brass,stage,[-1.213+.249*cos(a),2.061+.067*cos(a),.073+.258*sin(a)],.015,8);
  }
  cyl(brass,stage,[-.259,.966,0],.053,.079,12);
  for(const s of [-1,1]){
    const z=s*.437;
    rod(steel,[-1.344,1.173,z],[-1.475,1.988,z],.023);
    ball(wood,[-1.475,1.997,z],[.046,.073,.046]);
    rod(steel,[-1.191,1.051,z*.7],[-1.065,1.344,z*.7],.025);
    box(iron,[-1.068,1.355,z*.7],[.103,.045,.164],.009,[0,0,-.391]);
  }
  return finish();
}
