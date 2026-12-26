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
  return {finish,rot,box,stick,rod,disk,prism,crown,assemble};
}

// Railway post office with recessed collection boxes and stowed exchange gear.
// Body 10.8 x 2.64 m, bogie centres 7.24 m, compressed corridor connections at both ends.
export const view=[.671,.409,1];

export function createProp() {
  const {finish,rot,box,stick,rod,disk,prism,crown,assemble}=workshop();
  const iron=finish('Graphite ironwork',0x283338,.54,.48);
  const steel=finish('Gunmetal castings',0x4c5d61,.47,.48);
  const tire=finish('Wheel treads',0x849095,.36,.62);
  const oil=finish('Oil caps',0xbf8537,.37,.58);
  const oxide=finish('Crimson headstocks',0x903129);
  const green=finish('Bottle green coach lacquer',0x125248,.43,.12);
  const shadow=finish('Juniper green recesses',0x163b38,.58);
  const emerald=finish('Enamelled door panels',0x227064,.47,.1);
  const cream=finish('Cream window band',0xf6dcab,.51);
  const ivory=finish('Porcelain mail emblem',0xffefc4,.36,.17);
  const scarlet=finish('Vermilion collection box',0xb63527,.44,.1);
  const garnet=finish('Oxide red border',0x7e2822,.48,.17);
  const brass=finish('Polished brass',0xeaad4e,.27,.69);
  const bronze=finish('Aged bronze hardware',0x9e5e29,.42,.55);
  const lining=finish('Gold coach lining',0xffce66,.36,.35);
  const timber=finish('Oak thresholds',0xa56c39,.62);
  const bellows=finish('Bituminous canvas bellows',0x363436,.88);
  const glass=finish('Smoke blue glass',0x224451,.22,.38);
  const sky=finish('Sky on glazing',0x5d8990,.28,.23);
  const roof=finish('Warm grey lead roof',0x8f9a99,.67,.22);
  const edge=finish('Dark rolled lead seams',0x687576,.62,.32);
  const red=finish('Ruby glass tail markers',0xe84023,.21,.22);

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
  function truck(x,span) {
    for(const s of [-1,1]) {
      wheelset(x+s*span);
      const z=s*1.036;
      box(iron,x,.75,z,2*span+.65,.162,.172,.022);
      box(steel,x,.832,z,2*span+.72,.053,.208,.01);
      box(steel,x,.364,z,span*1.49,.082,.156,.012);
      box(iron,x,.531,z,.6,.286,.173,.022);
      for(const e of [-1,1]) {
        stick(steel,[x+e*span*.64,.36,z],[x+e*span*1.23,.73,z],.096,.122);
        for(let j=0;j<4;j++) disk(tire,x+e*.165,.425+.06*j,z+.061*s,.092,.04,'y',8);
      }
    }
    box(steel,x,.874,0,.57,.149,2.16,.031);
    disk(iron,x,.95,0,.33,.075,'y',14);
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

  // Longitudinal underframe truss, battery boxes, and reservoir.
  box(iron,0,1.067,0,10.82,.143,2.551,.021);
  box(shadow,0,1.178,0,10.912,.135,2.672,.024);
  box(steel,-.716,.735,0,1.083,.537,1.904,.042);
  disk(iron,.761,.781,0,.271,2.016,'z',16);
  for(const s of [-1,1]){
    truck(3.62*s,.832);
    bufferBeam(5.423*s,s);
    box(steel,0,.995,1.183*s,10.734,.156,.147,.011);
    box(iron,0,.919,1.184*s,10.734,.044,.181);
    box(iron,-.716,.738,.963*s,.919,.392,.04,.012);
    for(const x of [-1.042,-.397]) box(steel,x,.751,.988*s,.063,.448,.048);
    disk(steel,.761,.781,1.021*s,.225,.043,'z',14);
    disk(oil,.761,.781,1.047*s,.054,.041,'z',6);
    disk(steel,0,.526,1.146*s,.039,2.53,'x',8);
    for(const e of [-1,1]) {
      disk(steel,1.243*e,.734,1.146*s,.043,.509,'y',8);
      rod(tire,[1.243*e,.526,1.146*s],[2.699*e,.959,1.146*s],.028,8);
    }
  }
  box(green,0,2.273,0,10.8,2.125,2.64,.066);
  box(cream,0,2.727,0,10.81,1.083,2.658,.033);
  for(const s of [-1,1]) {
    const z=t=>s*(1.32+t);
    box(shadow,0,1.317,z(.017),10.815,.148,.091,.017);
    box(lining,0,1.413,z(.044),10.793,.026,.03);
    box(lining,0,2.124,z(.033),10.792,.024,.025);
    box(emerald,0,2.183,z(.032),10.811,.072,.094,.01);
    box(shadow,0,3.264,z(.024),10.832,.127,.094,.008);
    box(lining,0,3.214,z(.078),10.823,.027,.018);

    // Letter aperture under a rain hood with a raised, folded-envelope crest.
    box(shadow,0,2.317,z(.046),1.763,1.998,.146,.029);
    box(garnet,0,2.317,z(.116),1.6,1.929,.096,.037);
    box(scarlet,0,2.317,z(.165),1.48,1.862,.052,.023);
    for(const e of [-1,1]) {
      box(lining,.684*e,2.317,z(.193),.024,1.722,.018);
      box(lining,0,2.317+.85*e,z(.193),1.373,.024,.018);
      for(const y of [1.556,3.071]) disk(brass,.601*e,y,z(.205),.031,.025,'z',8);
    }
    box(garnet,0,2.549,z(.208),1.141,.796,.049,.018);
    box(brass,0,2.549,z(.239),1.036,.703,.044,.018);
    box(ivory,0,2.549,z(.263),.951,.613,.026,.011);
    for(const e of [-1,1]) {
      stick(bronze,[e*.457,2.832,z(.283)],[0,2.494,z(.283)],.037,.023);
      stick(bronze,[e*.457,2.263,z(.281)],[e*.151,2.602,z(.281)],.027,.019);
    }
    box(brass,0,1.881,z(.206),1.035,.317,.108,.033);
    box(iron,0,1.866,z(.265),.852,.113,.024,.01);
    box(bronze,0,1.992,z(.245),1.107,.071,.133,.018);
    box(lining,0,2.019,z(.259),1.061,.024,.099);
    disk(brass,0,1.586,z(.214),.069,.058,'z',12);
    box(iron,0,1.582,z(.245),.022,.066,.018);

    for(const e of [-1,1]) {
      // Mail-sorting compartment with high guarded windows.
      for(const x of [1.463*e,2.503*e]) {
        box(shadow,x,1.76,z(.022),.991,.619,.068,.023);
        box(green,x,1.76,z(.054),.887,.529,.036,.014);
        box(emerald,x,2.723,z(.03),.873,.853,.105,.043);
        box(shadow,x,2.723,z(.077),.781,.772,.056,.023);
        box(glass,x,2.723,z(.112),.703,.692,.039,.016);
        prism(sky,x,2.723,z(.132),[[-.35,-.093],[-.35,.33],[.35,.33],[.35,.158]],.005);
        for(const i of [-1,0,1]) disk(iron,x+i*.166,2.727,z(.153),.014,.731,'y',7);
        for(const y of [2.368,3.08]) box(brass,x,y,z(.151),.747,.031,.042);
        box(emerald,x,2.298,z(.061),.931,.065,.171,.01);
      }
      // Twin sliding leaves, transom lights, guide rollers and locking bar.
      const X=t=>e*(4.067+t);
      box(shadow,X(0),2.235,z(.036),1.967,2.073,.127,.019);
      for(const j of [-1,1]) {
        const x=X(.462*j);
        box(green,x,2.249,z(.114),.897,1.978,.121,.017);
        box(shadow,x,1.868,z(.172),.716,.976,.042,.01);
        for(let i=-2;i<=2;i++) box(emerald,x+.129*i,1.874,z(.201),.12,.882,.038,.006,.94+.061*Math.sin(i*1.9));
        box(cream,x,2.788,z(.178),.741,.694,.051,.014);
        box(glass,x,2.788,z(.205),.63,.584,.033);
        prism(sky,x,2.788,z(.223),[[-.311,-.079],[-.311,.29],[.311,.29],[.311,.137]],.005);
        for(let i=-1;i<=1;i++) box(iron,x+.157*i,2.788,z(.24),.028,.635,.033);
        box(lining,x,3.172,z(.18),.782,.024,.021);
        box(lining,x,1.335,z(.18),.782,.024,.021);
        box(brass,X(.085*j),2.303,z(.197),.051,.512,.063,.011);
        disk(iron,X(.706*j),3.257,z(.162),.085,.103,'z',10);
        disk(brass,X(.706*j),3.257,z(.221),.039,.037,'z',8);
        box(steel,X(.706*j),3.199,z(.215),.069,.159,.042);
      }
      box(bronze,X(0),2.097,z(.24),.487,.084,.05,.013);
      box(brass,X(0),2.099,z(.274),.14,.136,.039,.01);
      box(steel,X(0),3.318,z(.129),2.167,.051,.207,.008);
      box(iron,X(0),1.196,z(.098),2.12,.115,.191,.011);
      box(timber,X(0),1.243,z(.209),2.084,.075,.19,.01);
      for(const i of [-1,1]) {
        stick(iron,[X(.816*i),.844,z(.17)],[X(.816*i),1.174,z(-.08)],.077,.067);
        const x=X(1.053*i);
        for(const y of [1.411,2.409]) disk(brass,x,y,z(.128),.033,.253,'z',8);
        disk(brass,x,1.906,z(.243),.031,1.018,'y',9);
      }
      box(iron,X(0),.861,z(.173),1.976,.071,.246,.012);
      box(timber,X(0),.922,z(.186),1.984,.061,.243,.013);
    }
    // Exchange arm folded for travel, with a return spring and a forked jaw.
    const A=x=>s*x;
    box(iron,A(2.861),1.769,z(.113),.176,.611,.132,.017);
    disk(steel,A(2.861),1.763,z(.18),.132,.17,'z',12);
    rod(steel,[A(2.861),1.763,z(.24)],[A(1.365),1.763,z(.24)],.052,10);
    rod(iron,[A(2.846),1.513,z(.201)],[A(1.928),1.763,z(.219)],.032,8);
    for(let i=0;i<6;i++) disk(steel,A(2.541-.06*i),1.763,z(.239),.082,.037,'x',8);
    disk(brass,A(2.861),1.763,z(.269),.077,.054,'z',8);
    for(const j of [-1,1]) {
      rod(brass,[A(1.381),1.763,z(.24)],[A(1.007),1.763+j*.213,z(.24)],.037,8);
      disk(brass,A(1.013),1.763+j*.207,z(.24),.054,.096,'x',8);
    }
  }
  // End vestibules with pleated canvas, brass thresholds and vacuum hoses.
  for(const e of [-1,1]) {
    const X=x=>e*x;
    box(shadow,X(5.405),2.223,0,.105,2.081,1.445,.024);
    box(bellows,X(5.627),2.221,0,.434,2.041,1.239,.042);
    for(let i=0;i<5;i++) box(iron,X(5.469+i*.094),2.239,0,.049,2.116,1.397,.021);
    box(steel,X(5.878),2.238,0,.07,2.071,1.273,.018);
    box(iron,X(5.912),2.238,0,.028,1.947,1.167);
    box(green,X(5.934),2.231,0,.034,1.83,.903,.016);
    box(brass,X(5.957),2.616,0,.023,.704,.644,.009);
    box(glass,X(5.975),2.616,0,.033,.603,.545,.012);
    disk(brass,X(5.982),2.083,.322*e,.053,.109,'x',10);
    box(timber,X(5.751),1.273,0,.692,.075,1.107,.012);
    for(const s of [-1,1]) {
      box(emerald,X(5.426),2.734,s*.981,.066,.748,.433,.023);
      box(glass,X(5.47),2.734,s*.981,.041,.64,.343);
      box(sky,X(5.496),2.871,s*.981,.019,.29,.335);
      box(iron,X(5.473),2.22,s*1.107,.208,.28,.22,.034);
      disk(brass,X(5.598),2.22,s*1.107,.114,.095,'x',12);
      disk(red,X(5.657),2.22,s*1.107,.087,.039,'x',12);
      disk(brass,X(5.541),1.771,s*.861,.028,.724,'y',8);
      for(const y of [1.417,2.127]) disk(brass,X(5.481),y,s*.861,.031,.151,'x',8);
      rod(iron,[X(5.438),1.048,s*.52],[X(5.702),.582,s*.459],.033,8);
      rod(iron,[X(5.702),.582,s*.459],[X(5.844),.593,s*.392],.033,8);
      disk(oil,X(5.872),.594,s*.385,.06,.075,'x',10);
    }
  }
  // Rolled roof, longitudinal rain channels and pairs of clerks' ventilators.
  crown(shadow,0,3.393,2.989,11.128,.462,.096);
  crown(roof,0,3.485,3.054,11.187,.452,.098);
  for(const s of [-1,1]) {
    disk(edge,0,3.496,1.523*s,.043,11.201,'x',10);
    box(edge,0,3.875,.611*s,10.983,.053,.053,.008);
  }
  for(let i=-5;i<=5;i++) crown(edge,i*1.012,3.503,3.049,.031,.451,.03);
  for(let i=-3;i<=3;i++) {
    const x=i*1.458;
    disk(edge,x,3.946,0,.213,.094,'y',14,.139);
    disk(iron,x,4.012,0,.117,.097,'y',14);
    disk(steel,x,4.093,0,.201,.074,'y',14,.14);
    disk(roof,x,4.135,0,.137,.038,'y',14,.071);
  }
  return assemble('Railway post office');
}
