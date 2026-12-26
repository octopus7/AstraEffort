import * as THREE from 'three';

// Group the metalwork, panels and trim by finish, keeping the individual parts
// in local metre coordinates while building the model.
function workshop() {
  const batches = new Map();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const finish = (name,color,roughness=.63,metalness=0) => {
    const m = new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
    batches.set(m,{position:[],normal:[],tone:[]});
    return m;
  };
  const rot = (x,y,z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
  function place(m,g,x,y,z,q=null,k=1) {
    if(q) g.applyQuaternion(q);
    g.translate(x,y,z);
    const batch=batches.get(m), {position,normal}=g.attributes;
    for(let i=0;i<(g.index?.count ?? position.count);i++) {
      const j=g.index ? g.index.getX(i) : i;
      batch.position.push(position.getX(j),position.getY(j),position.getZ(j));
      batch.normal.push(normal.getX(j),normal.getY(j),normal.getZ(j));
      batch.tone.push(k,k,k);
    }
    g.dispose();
  }
  // Flat broad faces with a single small plane catching light along each edge.
  function bevel(w,h,d,r) {
    if(!r) return new THREE.BoxGeometry(w,h,d);
    const a=[w/2,h/2,d/2], p=[];
    r=Math.min(r,...a.map(x=>x*.92));
    function corner(s,i) {return s.map((v,j)=>v*(a[j]-(j===i?0:r)))}
    function face(s,...points) {
      const [a,b,c,d]=points;
      const n=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a)));
      if(n.dot(V(...s))<0) p.push(...c,...b,...a,...(d?[...a,...d,...c]:[]));
      else p.push(...a,...b,...c,...(d?[...c,...d,...a]:[]));
    }
    for(let i=0;i<3;i++) {
      const j=(i+1)%3, l=(i+2)%3;
      for(const t of [-1,1]) {
        const s=[0,0,0]; s[i]=t;
        face(s,...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
          const e=s.slice(); e[j]=u; e[l]=v; return corner(e,i);
        }));
        for(const v of [-1,1]) {
          s[j]=v;
          const e=s.slice(), f=s.slice(); e[l]=1; f[l]=-1;
          face(s,corner(e,i),corner(f,i),corner(f,j),corner(e,j));
        }
      }
    }
    for(const x of [-1,1]) for(const y of [-1,1]) for(const z of [-1,1]) {
      const s=[x,y,z]; face(s,corner(s,0),corner(s,1),corner(s,2));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.computeVertexNormals();
    return g;
  }
  function box(m,x,y,z,w,h,d,r=0,k=1,q=null) {
    place(m,bevel(w,h,d,r),x,y,z,q,k);
  }
  function stick(m,a,b,w,d,r=0) {
    const dir=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(dir,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    box(m,...mid.toArray(),w,dir.length(),d,r,1,q);
  }
  function rod(m,a,b,r,n=10,r2=r) {
    const dir=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(dir,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    place(m,new THREE.CylinderGeometry(r2,r,dir.length(),n),...mid.toArray(),q);
  }
  function disk(m,x,y,z,r,h,axis='y',n=14,r2=r) {
    const offset={x:[h/2,0,0],y:[0,h/2,0],z:[0,0,h/2]}[axis];
    rod(m, [x,y,z].map((v,i)=>v-offset[i]),[x,y,z].map((v,i)=>v+offset[i]),r,n,r2);
  }
  function prism(m,x,y,z,points,depth,q=null,k=1) {
    const path=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(path,{depth,bevelEnabled:false});
    g.translate(0,0,-depth/2);
    place(m,g,x,y,z,q,k);
  }
  function crown(m,x,y,w,length,rise,h,k=1,n=16) {
    const a=Array.from({length:n+1},(_,i)=>[w*(i/n-.5),rise*(1-(2*i/n-1)**2)]);
    prism(m,x,y,0,[...a,...a.slice().reverse().map(([u,v])=>[u,v-h])],length,rot(0,Math.PI/2,0),k);
  }
  function hoop(m,x,y,z,r,t,q=null,n=24) {
    place(m,new THREE.TorusGeometry(r,t,6,n),x,y,z,q);
  }
  function assemble(name) {
    const group=new THREE.Group();
    group.name=name;
    for(const [material,b] of batches) {
      if(!b.position.length) continue;
      const g=new THREE.BufferGeometry();
      for(const [key,values] of [['position',b.position],['normal',b.normal],['color',b.tone]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(values,3));
      const mesh=new THREE.Mesh(g,material);
      mesh.name=material.name;
      group.add(mesh);
    }
    return group;
  }
  return {finish,rot,box,stick,rod,disk,prism,crown,hoop,assemble};
}

// Two-axle guard's van. 6.72 m deck, 3.86 m wheelbase, high lookout at the brake end.
export const view=[.87,.403,1];

export function createProp() {
  const {finish,rot,box,stick,rod,disk,prism,crown,hoop,assemble}=workshop();
  const iron=finish('Graphite forged iron',0x30373a,.53,.47);
  const steel=finish('Gunmetal suspension castings',0x515c5e,.49,.54);
  const tire=finish('Wheel steel',0x899392,.36,.59);
  const oil=finish('Oiled bronze',0xbd8037,.39,.56);
  const oxide=finish('Vermilion headstocks',0xa83626);
  const main=finish('Oxide red weatherboards',0xac3c2c,.67);
  const trim=finish('Deep red corner battens',0x752422,.54);
  const light=finish('Vermilion handwheel enamel',0xe24c2f,.39,.19);
  const oak=finish('Worn oak treads',0xb87943,.65);
  const dark=finish('Tarred joint shadows',0x462420);
  const white=finish('Warm ivory paint',0xf4deb4,.56);
  const brass=finish('Brass fittings',0xe7aa48,.33,.62);
  const roof=finish('Smoked zinc sheets',0x414d56,.52,.37);
  const seam=finish('Weathered zinc ribs',0x63717a,.52,.36);
  const glass=finish('Deep blue lookout glass',0x264855,.23,.35);
  const sky=finish('Glazing reflections',0x508495,.24,.26);
  const ruby=finish('Red lamp lenses',0xf02c1d,.22,.25);
  const amber=finish('Amber lamp lenses',0xf8a53c,.24,.34);

  // 1435 mm gauge. The running surfaces touch y = 0, with the inner 
  // shoulders directly inside the rail heads at z = +/- 0.7175 m.
  function wheelset(x) {
    disk(iron,x,.43,0,.085,2.12,'z',12);
    for(const s of [-1,1]) {
      disk(tire,x,.43,s*.755,.43,.135,'z',24);
      disk(iron,x,.43,s*.827,.352,.021,'z',20);
      disk(steel,x,.43,s*.862,.177,.084,'z',14);
      disk(iron,x,.43,s*.945,.117,.14,'z',12);
      box(steel,x,.455,s*1.054,.302,.307,.178,.035);
      box(iron,x,.455,s*1.149,.257,.206,.067,.021);
      box(tire,x,.553,s*1.16,.282,.04,.085,.009);
      disk(oil,x,.456,s*1.19,.044,.025,'z',6);
      for(const e of [-1,1]) box(iron,x+e*.198,.547,s*1.036,.055,.354,.143);
    }
  }
  function bufferBeam(x,s) {
    box(oxide,x,1.018,0,.16,.26,2.54,.021);
    for(const e of [-1,1]) {
      const z=e*.875;
      box(iron,x+.084*s,1.018,z,.056,.24,.263,.01);
      disk(steel,x+.216*s,1.018,z,.101,.25,'x',12);
      disk(tire,x+.365*s,1.018,z,.072,.13,'x',12);
      disk(iron,x+.45*s,1.018,z,.173,.074,'x',16);
      disk(tire,x+.49*s,1.018,z,.156,.015,'x',16);
    }
    box(iron,x+.131*s,1.018,0,.142,.197,.226,.019);
    box(steel,x+.27*s,1.04,0,.257,.097,.08,.013);
    box(steel,x+.38*s,1.081,0,.083,.162,.08,.012);
    for(const j of [-1,1]) rod(iron,[x+s*.193,.994,.077*j],[x+s*.394,.738,.065*j],.023,7);
    disk(tire,x+.393*s,.735,0,.031,.175,'z',8);
  }

  // Anchored brake shoes, hanger bars and stacks of graduated leaf springs.
  box(iron,0,1.071,0,6.524,.141,2.45,.013);
  box(dark,0,1.159,0,6.721,.085,2.594,.015);
  for(const e of [-1,1]) {
    const x=e*1.93;
    wheelset(x);
    bufferBeam(3.271*e,e);
    box(steel,0,.986,1.121*e,6.485,.219,.171,.022);
    box(iron,0,.879,1.114*e,6.527,.055,.222,.008);
    box(iron,0,1.092,1.114*e,6.527,.055,.222,.008);
    for(const s of [-1,1]){
      const z=s*1.064;
      for(let i=0;i<4;i++) {
        const half=.869-i*.151, h=.658+.043*i;
        const a=[x-half,h+.112,z],b=[x,h,z],c=[x+half,h+.112,z];
        stick(i%2?steel:iron,a,b,.046,.132);
        stick(i%2?steel:iron,b,c,.046,.132);
      }
      box(iron,x,.726,z,.169,.182,.186,.008);
      for(const a of [-1,1]) {
        box(steel,x+a*.819,.836,z,.116,.221,.196,.017);
        disk(oil,x+a*.819,.768,z+s*.114,.04,.05,'z',8);
        stick(iron,[x+a*.147,.327,z],[x+a*.481,.927,z],.083,.117);
        box(iron,x+a*.471,.438,s*.785,.115,.259,.146,.014);
        stick(steel,[x+a*.503,.429,s*.842],[x+a*.61,.973,s*.842],.05,.084);
        rod(tire,[x+a*.503,.459,s*.881],[x,.374,s*.579],.026,8);
      }
      rod(steel,[x,.374,s*.579],[0,.485,s*.533],.031,8);
      for(const a of [-.94,0,.94]) disk(tire,x+a,.979,s*1.22,.045,.043,'z',6);
    }
    box(steel,0,.653,.688*e,1.295,.483,.52,.04);
    box(iron,0,.653,.949*e,1.158,.334,.038,.014);
    for(const a of [-.411,.411]) box(steel,a,.659,.976*e,.062,.37,.035,.005);
    for(let j=0;j<6;j++) box(oak,(2.555+.15*j)*e,1.207,0,.144,.042,2.605,0,.79+.07*(j%3));
  }
  // Horizontal siding over a recessed carcass. Narrow streaks mimic end checking.
  box(dark,0,2.257,0,4.953,2.122,2.456,.052);
  for(let i=0;i<15;i++){
    const y=1.295+.142*i;
    box(main,0,y,0,5.015,.14,2.531,.008,.933+.071*Math.sin(i*11.85));
    for(const s of [-1,1]) {
      for(let j=0;j<4;j++) {
        const a=Math.sin(i*3.157+j*9.79+s);
        prism(main,-1.918+j*1.21+.245*a,y+.036*a,s*1.266,
          [[-.202,0],[.145,.004],[.285,.01],[-.092,.013]],.002,null,.724+.157*a);
      }
    }
  }

  function sideWindow(x,y,z,w,h,s,divided=false){
    const Z=t=>z+t*s;
    box(trim,x,y,Z(.018),w+.238,h+.246,.105,.018);
    box(white,x,y,Z(.072),w+.154,h+.146,.077,.017);
    box(dark,x,y,Z(.109),w+.046,h+.046,.033);
    box(glass,x,y,Z(.127),w,h,.031);
    prism(sky,x,y,Z(.144),[[-w*.5,-h*.2],[-w*.5,h*.5],[w*.5,h*.5],[w*.5,h*.14]],.006);
    box(white,x,y+.091,Z(.161),w+.03,.044,.043,.005);
    if(divided) box(white,x,y,Z(.163),.042,h+.017,.036);
    box(white,x,y-h*.5-.061,Z(.086),w+.234,.089,.239,.014);
    box(iron,x,y+h*.5+.105,Z(.065),w+.268,.033,.202,.008);
  }
  for(const s of [-1,1]) {
    box(trim,0,1.3,s*1.268,5.094,.159,.103,.016);
    box(white,0,1.485,s*1.269,5.048,.071,.047,.007);
    box(white,0,1.579,s*1.269,5.048,.023,.044);
    box(trim,0,3.251,s*1.274,5.097,.157,.109,.012);
    for(const e of [-1,1]){
      const x=2.459*e;
      box(trim,x,2.277,s*1.22,.157,2.089,.24,.019);
      for(const y of [1.379,1.659,2.904,3.172]) disk(oil,x,y,1.346*s,.028,.018,'z',7);
    }
    sideWindow(-1.608,2.465,s*1.265,.735,.838,s,true);
    sideWindow(.4,2.465,s*1.265,.498,.838,s);
    sideWindow(1.237,2.465,s*1.265,.498,.838,s);
    for(const x of [-.605,2.024]) {
      box(trim,x,2.415,1.292*s,.075,1.632,.073,.01);
      for(const y of [1.743,2.981]) disk(steel,x,y,1.34*s,.03,.03,'z',7);
    }
    box(iron,0,.818,s*1.282,5.444,.089,.165,.014);
    box(oak,0,.874,s*1.298,5.489,.058,.235,.011);
    for(const x of [-2.151,0,2.151]) stick(steel,[x,.778,s*1.324],[x,1.034,s*1.102],.089,.073);
  }
  // End doors and the two open brake platforms.
  for(const e of [-1,1]){
    const X=x=>e*x;
    box(trim,X(2.53),2.259,0,.128,2.088,1.123,.014);
    box(white,X(2.579),2.235,0,.094,2.033,1.018,.018);
    box(main,X(2.627),2.219,0,.057,1.979,.893,.012);
    box(trim,X(2.66),1.674,0,.064,.625,.696,.013);
    box(main,X(2.698),1.676,0,.03,.518,.57,.012);
    box(white,X(2.669),2.574,0,.087,.939,.707,.009);
    box(glass,X(2.731),2.574,0,.047,.796,.592);
    box(sky,X(2.759),2.758,0,.012,.352,.592);
    box(white,X(2.766),2.574,0,.057,.037,.667);
    disk(brass,X(2.722),2.041,e*.366,.05,.113,'x',10);
    for(const y of [1.387,2.308,3.124]) box(iron,X(2.684),y,-e*.424,.05,.062,.133);
    for(const s of [-1,1]){
      const z=s*1.201;
      for(let i=0;i<2;i++){
        box(iron,X(2.969),.939-.247*i,s*(1.343+.129*i),.804,.083,.286,.014);
        box(oak,X(2.969),.996-.247*i,s*(1.343+.129*i),.794,.052,.296,.012);
      }
      for(const x of [2.667,3.265]) stick(iron,[X(x),.673,s*1.493],[X(x),1.165,s*1.196],.066,.084);
      disk(iron,X(3.276),2.285,z,.047,2.148,'y',10);
      rod(iron,[X(3.276),2.983,z],[X(2.964),3.364,z],.03,8);
      for(const x of [2.552,3.276]){
        disk(white,X(x),1.907,1.381*s,.031,1.249,'y',9);
        for(const y of [1.291,2.528]) disk(white,X(x),y,1.25*s,.033,.294,'z',9);
      }
      disk(iron,X(3.276),1.592,.546*s,.034,.78,'y',8);
      box(steel,X(3.276),1.342,s*.611,.083,.132,1.181,.014);
      box(iron,X(3.276),1.77,s*.611,.062,.049,1.181);
      // Recessed side and tail lamps mounted on the corner standards.
      box(iron,X(3.276),2.721,z,.216,.349,.217,.039);
      disk(steel,X(3.276),2.909,z,.149,.098,'y',10,.089);
      disk(brass,X(3.389),2.722,z,.105,.042,'x',12);
      disk(ruby,X(3.416),2.722,z,.082,.039,'x',12);
      disk(amber,X(3.276),2.722,z+s*.111,.072,.041,'z',10);
    }
    disk(white,X(3.276),1.987,0,.039,2.452,'z',10);
    // Guard's spindle with a six-spoke ratchet wheel, and roof access ladder on the other side.
    const W=e*.438;
    disk(iron,X(3.216),1.644,W,.057,1.36,'y',10);
    box(steel,X(3.216),2.268,W,.246,.239,.245,.04);
    disk(brass,X(3.391),2.294,W,.093,.197,'x',12);
    hoop(light,X(3.459),2.294,W,.362,.033,rot(0,Math.PI/2,0),28);
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3;
      rod(light,[X(3.459),2.294,W],[X(3.459),2.294+.362*Math.sin(t),W+.362*Math.cos(t)],.021,8);
    }
    disk(brass,X(3.49),2.294,W,.078,.074,'x',10);
    for(const j of [-1,1]){
      const z=e*(-.561+j*.278);
      disk(iron,X(3.524),2.496,z,.035,3.064,'y',8);
      const lip=3.394+.264*(1-(z/1.49)**2);
      for(const y of [1.023,1.984,lip]) disk(iron,X(3.396),y,z,.035,.293,'x',8);
      rod(iron,[X(3.524),4.02,z],[X(3.353),4.127,z],.035,8);
      disk(iron,X(3.16),4.133,z,.036,.403,'x',8);
      disk(iron,X(2.964),(4.145+lip)*.5,z,.037,4.145-lip,'y',8);
      disk(iron,X(2.964),lip+.048,z,.075,.044,'y',8);
    }
    for(let i=0;i<9;i++) disk(i>6?white:steel,X(3.524),1.194+.304*i,-.561*e,.032,.566,'z',8);
  }
  // Crowned zinc roof, timber roof walk, and the stove pipe on its flashing.
  crown(white,0,3.377,2.958,6.9,.265,.086);
  crown(roof,0,3.438,2.99,6.934,.265,.072);
  for(let i=-4;i<=4;i++) crown(seam,i*.802,3.454,2.996,.037,.265,.046);
  for(const [x,w] of [[-1.826,3.201],[2.51,1.817]]){
    for(const j of [-1,0,1]) box(oak,x,3.767,.195*j,w,.058,.187,.009,1+.1*j);
    for(const j of [-.424,0,.424]) box(iron,x+j*w,3.714,0,.103,.075,.659,.009);
  }
  const cx=-1.744, cz=.793;
  disk(iron,cx,3.611,cz,.211,.142,'y',12,.143);
  disk(roof,cx,3.968,cz,.092,.632,'y',14);
  for(const y of [3.73,4.155]) disk(seam,cx,y,cz,.113,.062,'y',14);
  disk(iron,cx,4.255,cz,.144,.084,'y',14);
  disk(roof,cx,4.354,cz,.204,.12,'y',14,.072);
  // Raised lookout with side-by-side opening lights.
  const C=.741;
  box(trim,C,4.009,0,1.907,.962,2.096,.048);
  box(main,C,4.002,0,1.841,.869,2.155,.021);
  for(const s of [-1,1]){
    for(const j of [-1,1]) {
      sideWindow(C+j*.388,4.061,1.077*s,.529,.481,s);
      box(white,C+s*.962,4.107,.443*j,.097,.565,.751,.017);
      box(glass,C+s*1.022,4.107,.443*j,.043,.459,.637);
      box(sky,C+s*1.049,4.201,.443*j,.018,.196,.635);
    }
    box(white,C+s*1.011,3.805,0,.134,.066,1.74,.008);
  }
  crown(white,C,4.512,2.573,2.234,.147,.078);
  crown(roof,C,4.574,2.619,2.277,.149,.063);
  for(const i of [-1,0,1]) crown(seam,C+i*.848,4.591,2.621,.039,.149,.033);
  return assemble('Lookout brake van');
}
