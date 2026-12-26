import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.645,.486,1];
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

  const oak=mat('French polished oak',0xaa5a29,.49), rail=mat('Worn honey oak edges',0xcf8545,.45),
    dark=mat('Fumed oak',0x60311f,.56), panel=mat('Quarter sawn door panels',0x874128,.53),
    iron=mat('Petrol blue japanned iron',0x203f44,.43,.36), trim=mat('Verdigris enamel',0x346561,.5,.27),
    brass=mat('Polished brass edges',0xe3a455,.33,.72), gold=mat('Brushed foot plates',0xbb7831,.4,.62),
    sole=mat('Scuffed sole pads',0x382e29,.78), leather=mat('Oxblood buttoned hide',0x91302b,.47),
    welt=mat('Glazed russet leather welt',0xc85c36,.44), seam=mat('Sunken leather seams',0x541f21,.55),
    steel=mat('Dull pewter',0x9bafb0,.48,.67), blue=mat('Indigo tin enamel',0x275565,.36,.44),
    black=mat('Black boot polish',0x25272a,.3), hairs=mat('Horsehair',0x533628,.92),
    cotton=mat('Buffing flannel',0xffdda1,.94);
  // The chair is raised on a lockable tool chest. The bottom drawer projects forward.
  const base=group(root,0,0,-.082);
  for(const x of [-.293,.293])for(const z of [-.441,.441]){
    box(base,iron,.105,.082,.112,x,.041,z,.016);
    box(base,gold,.111,.016,.117,x,.051,z,.004)
  }
  box(base,dark,.762,.06,1.057,0,.086,0,.014);
  box(base,oak,.721,.168,1.014,0,.195,0,.008);
  for(const s of [-1,1]){
    const side=group(base,.361*s,.193,0,0,pi/2*s);
    for(const x of [-.237,.237]){
      box(side,dark,.423,.138,.008,x,0,0,.004);
      box(side,rail,.408,.122,.009,x,0,.005,.004);
      box(side,panel,.384,.104,.009,x,0,.011,.004);
      box(side,oak,.365,.088,.009,x,0,.015,.004)
    }
    for(const z of [-.487,.487]){
      box(base,gold,.022,.182,.039,.358*s,.194,z,.003);
      for(const y of [.133,.253])dot(base,brass,s*.369,y,z,.005,.009,.009,8)
    }
    const end=group(base,0,.194,s*.509,0,s===1?0:pi);
    box(end,dark,.655,.142,.018,0,0,0,.006);
    if(s===1){
      box(end,dark,.608,.023,.243,0,-.056,.109,.006);
      for(const x of [-.294,.294])box(end,oak,.024,.103,.235,x,-.001,.114,.005);
      box(end,oak,.649,.134,.035,0,-.009,.228,.009);
      box(end,panel,.568,.092,.016,0,-.009,.246,.006);
      for(const x of [-.178,.178]){
        for(const f of [-1,1])cyl(end,brass,.019,.019,.019,x+f*.057,0,.26,12,pi/2);
        sweep(end,brass,[[x-.057,0,.268],[x-.044,-.028,.292],[x+.044,-.028,.292],[x+.057,0,.268]],.009,9);
      }
      box(end,gold,.043,.063,.011,0,0,.26,.005);
      cyl(end,dark,.007,.007,.004,0,.009,.266,10,pi/2);
      box(end,dark,.006,.018,.004,0,-.002,.266);
      function pot(x,z,r,lid){
        cyl(end,steel,r*.94,r,.061,x,-.009,z,22);
        cyl(end,lid,r,r,.039,x,-.009,z,22);
        cyl(end,brass,r,r,.01,x,.025,z,22);
        cyl(end,lid,r*.93,r*.93,.008,x,.034,z,22);
        cyl(end,cotton,r*.72,r*.72,.002,x,.039,z,22);
        cyl(end,lid,r*.51,r*.51,.002,x,.04,z,22);
      }
      pot(-.205,.124,.068,blue);pot(-.059,.124,.06,leather);
      cyl(end,steel,.062,.059,.049,.078,-.015,.123,22);
      cyl(end,black,.056,.056,.006,.078,.01,.123,22);
      const dauber=group(end,.209,.009,.114,-.12,.2);
      cyl(dauber,hairs,.042,.046,.083,0,-.012,0,12);
      turn(dauber,oak,[[.043,.025],[.047,.035],[.046,.051],[.026,.062],[.018,.082],[.023,.125],[.016,.132],[0,.132]],0,0,0,12);
      cyl(dauber,gold,.047,.047,.013,0,.034,0,14);
    }else{
      box(end,panel,.602,.11,.017,0,0,.01,.006);
      box(end,oak,.558,.085,.012,0,0,.022,.005)
    }
  }
  box(base,dark,.774,.044,1.063,0,.29,0,.009);
  box(base,brass,.769,.009,1.057,0,.299,0,.003);
  for(let i=-3;i<=3;i++)box(base,i%2?oak:rail,.107,.027,1.047,i*.108,.319,0,.005);

  // A turned, fluted casting carries the seat. Four sloping lugs take the bolts.
  const column=group(root,0,.332,-.226);
  turn(column,iron,[[0,0],[.223,0],[.223,.024],[.212,.032],[.19,.039],
    [.151,.054],[.116,.093],[.101,.124],[.076,.143],[.071,.286],[.082,.305],
    [.101,.316],[.132,.353],[.194,.378],[.194,.401],[0,.401]],0,0,0,32);
  for(let i=0;i<14;i++){
    const rib=group(column,0,0,0,0,pi*i/7);
    rod(rib,trim,[0,.138,.077],[0,.292,.072],.011,.009,6);
    if(i%2===0)cyl(rib,brass,.012,.012,.023,0,.034,.201,6)
  }
  for(const [r,y,t] of [[.225,.019,.009],[.12,.098,.015],[.091,.148,.019],[.085,.285,.014],[.113,.328,.015],[.195,.384,.009]]){
    cyl(column,brass,r,r,t,0,y,0,28)
  }
  for(const s of [-1,1]){
    const foot=group(root,.166*s,.332,.235,0,.102*s);
    box(foot,iron,.148,.031,.206,0,.015,0,.013);
    box(foot,trim,.124,.014,.182,0,.035,0,.006);
    for(const x of [-.052,.052])for(const z of [-.076,.076])cyl(foot,brass,.009,.009,.013,x,.045,z,6);
    // Paired oblique shoe lasts with separate heels and toe stops.
    rod(foot,iron,[0,.037,-.032],[0,.188,.036],.048,.031,12);
    rod(foot,gold,[0,.103,-.006],[0,.129,.006],.047,.045,14);
    sweep(foot,iron,[[0,.14,.013],[0,.173,-.009],[0,.157,-.098]],.024,7);
    sweep(foot,iron,[[0,.152,.019],[0,.202,.095],[0,.229,.147]],.025,7);
    const last=group(foot,0,.189,.025,-.284);
    const outline=new THREE.Shape();
    outline.moveTo(-.045,-.065);
    outline.bezierCurveTo(-.045,-.024,-.069,-.026,-.067,.066);
    outline.bezierCurveTo(-.069,.159,.059,.17,.066,.069);
    outline.bezierCurveTo(.068,-.024,.044,-.025,.044,-.065);
    outline.bezierCurveTo(.061,-.169,-.061,-.169,-.045,-.065);
    function platen(m,y,k,d){
      const obj=add(last,new THREE.ExtrudeGeometry(outline,{depth:d,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:6}),m,0,y,0,pi/2);
      obj.scale.set(k,k,1)
    }
    platen(iron,.012,1,.023);platen(brass,.02,.968,.009);platen(sole,.026,.848,.005);
    for(const z of [-.119,-.094,-.069,.011,.039,.067,.095])box(last,gold,z>0?.095:.074,.007,.01,0,.032,z,.003);
    sweep(last,gold,[[-.043,.023,.09],[-.034,.041,.126],[0,.043,.141],[.034,.041,.126],[.043,.023,.09]],.008,9);
    box(last,brass,.081,.04,.021,0,.031,-.132,.008)
  }

  // Carved walnut and oxblood leather. Seams and button recesses are actual relief.
  const chair=group(root,0,.724,-.226);
  box(chair,dark,.613,.062,.556,0,.027,0,.021);
  box(chair,rail,.614,.014,.554,0,.047,0,.006);
  box(chair,leather,.592,.111,.536,0,.106,0,.049);
  function piping(w,d,y,rad,m){
    const path=[];
    for(const [x,z,start] of [[1,1,0],[-1,1,.5],[-1,-1,1],[1,-1,1.5]]){
      for(let j=0;j<=4;j++){
        const a=pi*(start+j/8);
        path.push([x*(w-rad)+rad*Math.cos(a),y,z*(d-rad)+rad*Math.sin(a)])
      }
    }
    sweep(chair,m,[...path,path[0]],.004,52,6)
  }
  piping(.296,.268,.109,.046,welt);
  const back=group(chair,0,.425,-.294,-.17);
  box(back,dark,.524,.52,.067,0,.001,-.012,.031);
  box(back,oak,.475,.454,.023,0,0,-.044,.011);
  box(back,panel,.424,.401,.024,0,0,-.051,.012);
  for(let i=-2;i<=2;i++)
    box(back,dark,.012,.378,.017,i*.078,0,-.062,.006);
  for(const s of [-1,1]){
    box(back,oak,.055,.666,.064,s*.27,-.076,-.007,.016);
    box(back,rail,.016,.54,.013,s*.268,-.015,.027,.005);
    for(const y of [-.214,.212])dot(back,brass,s*.27,y,.038,.013,.013,.007);
    const side=group(chair,s*.29,0,0);
    sweep(side,iron,[[0,.026,.103],[0,.141,.183],[0,.246,.182],[0,.298,.114],[0,.3,-.23]],.026,19,10);
    sweep(side,trim,[[0,.09,.155],[0,.204,.102],[0,.197,.057],[0,.165,.064]],.013,12,7);
    rod(side,iron,[0,.03,-.171],[0,.305,-.23],.023);
    for(const z of [-.214,.146])cyl(side,gold,.034,.034,.02,0,.284,z,14);
    box(side,dark,.105,.044,.515,0,.321,-.014,.02);
    box(side,rail,.11,.024,.523,0,.336,-.014,.012);
    box(side,leather,.094,.048,.41,0,.366,-.021,.022);
    for(const z of [-.258,.226])dot(side,brass,0,.349,z,.012,.006,.012)
  }
  const crown=new THREE.Shape();
  crown.moveTo(-.313,.205);crown.lineTo(.313,.205);crown.lineTo(.313,.266);
  crown.bezierCurveTo(.165,.253,.141,.333,0,.333);
  crown.bezierCurveTo(-.141,.333,-.165,.253,-.313,.266);crown.closePath();
  add(back,new THREE.ExtrudeGeometry(crown,{depth:.074,curveSegments:10,bevelSize:.008,bevelThickness:.008,bevelSegments:2}),oak,0,0,-.047);
  for(const z of [.035,-.055])sweep(back,rail,[[-.299,.249,z],[-.215,.254,z],[-.09,.301,z],[0,.31,z],[.09,.301,z],[.215,.254,z],[.299,.249,z]],.007,22,6);
  box(back,seam,.497,.452,.067,0,-.018,.044,.032);
  const w=.469,h=.423,buttons=[];
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    if((i+j)%2===0)buttons.push([i*.085,j*.072])
  }
  function depth(x,y){
    let z=.076+.035*(1-(2*x/w)**6)*(1-(2*y/h)**6);
    const a=x/.085,b=y/.072;
    z-=.006*(Math.exp(-11*Math.sin((a+b)*pi/2)**2)+Math.exp(-11*Math.sin((a-b)*pi/2)**2));
    for(const [u,v] of buttons)z-=.019*Math.exp(-((x-u)**2+(y-v)**2)/.00049);
    return z
  }
  const face=new THREE.PlaneGeometry(w,h,58,52),pos=face.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i);
    pos.setXYZ(i,x,y-.018,depth(x,y))
  }
  face.computeVertexNormals();
  add(back,face,leather,0,0,0);
  for(const [x,y] of buttons)dot(back,welt,x,y-.018,depth(x,y)+.006,.012,.012,.009,8);
  for(const s of [-1,1]){
    rod(back,welt,[s*w/2,-.23,.076],[s*w/2,.194,.076],.005);
    rod(back,welt,[-w/2,-.018+s*h/2,.076],[w/2,-.018+s*h/2,.076],.005);
  }

  // Long brush and a folded polishing cloth left on the deck.
  const brush=group(root,.296,.333,-.116,0,.12);
  for(let i=0;i<10;i++)box(brush,i%3?hairs:dark,.066,.039,.016,0,.021,(i-4.5)*.017);
  box(brush,oak,.076,.033,.189,0,.055,0,.013);
  box(brush,rail,.068,.018,.18,0,.073,0,.008);
  box(brush,dark,.027,.01,.114,0,.082,0,.005);
  const cloth=group(root,-.279,.332,-.183,0,-.09);
  for(let j=0;j<3;j++)box(cloth,cotton,.143,.016,.222,j*.003,j*.016+.009,j*.007,.008);
  for(const z of [-.071,.099])box(cloth,blue,.141,.002,.006,.006,.05,z);
  return finish();
}
