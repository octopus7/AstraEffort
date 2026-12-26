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

// Varnished teak balcony coach. Length over buffers 10.92 m, body 8.46 x 2.64 m.
export const view=[.82,.44,1];

export function createProp() {
  const {finish,rot,box,stick,rod,disk,prism,crown,assemble}=workshop();
  const iron=finish('Black lead ironwork',0x30383d,.51,.43);
  const steel=finish('Blued cast steel',0x535f63,.48,.45);
  const tire=finish('Burnished steel treads',0x849191,.33,.66);
  const oil=finish('Oil cap brass',0xd39343,.32,.65);
  const oxide=finish('Red oxide headstock',0x9a3930);
  const frame=finish('Oiled mahogany frames',0x76381e,.48);
  const teak=finish('Varnished teak panels',0xb35d2a,.43);
  const rail=finish('Honey oak mouldings',0xd68639,.47);
  const ebony=finish('Dark walnut beading',0x4c2b22);
  const gold=finish('Gold coach lining',0xffd27c,.37,.29);
  const brass=finish('Polished brass hardware',0xe2a541,.28,.63);
  const glass=finish('Bottle blue carriage glass',0x285266,.21,.3);
  const sheen=finish('Sky reflected in glass',0x507d89,.24,.23);
  const blind=finish('Faded linen shades',0xe3c996,.83);
  const copper=finish('Aged copper sheet roofing',0x456c69,.68,.22);
  const ribs=finish('Patinated roof seams',0x739289,.52,.27);
  const lining=finish('Cream cornice paint',0xf1dbab);
  const lens=finish('Ruby marker lens',0xd44126,.21,.24);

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

  // Axle centres 1.52 m apart on each swivel truck.
  for(const e of [-1,1]) {
    truck(3.08*e,.76);
    bufferBeam(e*4.96,e);
    box(iron,0,1.026,e*1.143,9.84,.185,.168,.022);
    box(steel,0,.955,e*1.146,9.84,.046,.199,.009);
    box(steel,0,.679,e*1.115,2.328,.053,.067);
    for(const s of [-1,1]) {
      rod(steel,[s*1.17,.981,e*1.115],[s*1.17,.658,e*1.115],.036,8);
      rod(tire,[s*1.17,.673,e*1.115],[s*2.41,.996,e*1.115],.027,8);
    }
  }
  box(iron,0,1.081,0,9.91,.129,2.48,.022);
  box(frame,0,1.173,0,10.047,.119,2.667,.024);
  box(steel,-.64,.758,0,1.036,.489,1.688,.046);
  disk(steel,.72,.776,0,.242,1.693,'z');
  for(const s of [-1,1]) {
    disk(iron,.72,.776,.854*s,.188,.04,'z');
    for(const x of [-.948,-.337]) box(iron,x,.758,.852*s,.072,.51,.056);
    for(const x of [.399,1.035]) box(iron,x,.769,.847*s,.064,.413,.086);
    for(let j=0;j<6;j++) box(teak,(4.295+j*.131)*s,1.233,0,.125,.034,2.616,0,.79+.08*(j%3));
  }

  // A shallow arched top and a separate opening light above each sash.
  function arch(w,h) {
    return [[-w/2,0],[w/2,0],[w/2,h-.128],[w*.471,h-.064],[w*.37,h-.018],
      [0,h],[-w*.37,h-.018],[-w*.471,h-.064],[-w/2,h-.128]];
  }
  box(frame,0,2.253,0,8.46,2.102,2.64,.04);
  for(const s of [-1,1]) {
    const z=d=>s*(1.32+d);
    box(ebony,0,1.281,z(.036),8.514,.138,.105,.016);
    box(rail,0,1.35,z(.041),8.538,.065,.113,.009);
    box(teak,0,2.025,z(.043),8.489,.135,.128,.013);
    box(gold,0,1.978,z(.112),8.469,.021,.012);
    box(rail,0,2.09,z(.064),8.524,.052,.168,.01);
    box(ebony,0,3.237,z(.05),8.509,.171,.13,.012);
    box(gold,0,3.192,z(.126),8.494,.022,.017);
    box(rail,0,3.297,z(.068),8.579,.073,.163,.012);
    for(let i=-4;i<=4;i++) {
      const x=i*.924, tone=1+.061*Math.sin(i*38+5);
      box(rail,x,1.674,z(.028),.832,.532,.046,.017,tone);
      box(ebony,x,1.674,z(.049),.787,.484,.022);
      box(teak,x,1.674,z(.061),.733,.431,.046,.022,tone);
      // Short, tapered streaks follow the grain of each panel.
      for(let j=0;j<5;j++){
        const a=Math.sin(i*5.2+j*71.1);
        prism(teak,x+.125*a,1.52+j*.072+.014*a,z(.0845),
          [[-.191,0],[.146,.004],[.189,.011],[-.119,.009]],.002,null,.76+.09*a);
      }
      prism(rail,x,2.071,z(.032),arch(.812,1.088),.086);
      prism(ebony,x,2.093,z(.071),arch(.731,1.02),.048);
      prism(glass,x,2.108,z(.097),arch(.675,.966),.027,null,tone);
      prism(sheen,x,2.112,z(.111),[[-.336,.169],[-.336,.702],[.336,.702],[.336,.456]],.003,null,tone);
      prism(glass,x,2.114,z(.114),[[-.32,.201],[-.21,.232],[.05,.701],[-.06,.701]],.002,null,1.61);
      const drop=[.13,.057,.251,.091,.066,.165,.058,.23,.105][i+4];
      box(blind,x,2.82-drop/2,z(.118),.661,drop,.012,0,tone);
      box(brass,x,2.817-drop,z(.125),.668,.023,.017);
      box(teak,x,2.855,z(.128),.746,.047,.049,.006);
      box(gold,x,2.875,z(.153),.702,.011,.01);
    }
    for(let j=-5;j<=4;j++) {
      const x=(j+.5)*.924;
      box(teak,x,2.272,z(.049),.106,1.8,.103,.013,1+.066*Math.cos(j*2));
      box(rail,x,2.594,z(.094),.055,.813,.043,.007);
      box(rail,x,3.072,z(.064),.153,.104,.115,.012);
    }
    for(const e of [-1,1]) {
      box(ebony,4.194*e,2.297,z(.007),.084,1.994,.14,.012);
      box(gold,4.19*e,2.297,z(.081),.02,1.91,.017);
    }
  }

  // Both open vestibules have two steps, a gangway gate and grab rails.
  for(const e of [-1,1]) {
    const X=t=>e*t;
    box(teak,X(4.246),2.229,0,.078,1.991,.934,.022);
    box(ebony,X(4.294),1.67,0,.042,.625,.785,.018);
    box(teak,X(4.315),1.67,0,.037,.546,.697,.016);
    for(const j of [-1,0,1]) {
      const z=j*.873, offset=j===0?.066:0, w=j===0?.667:.539;
      box(rail,X(4.251+offset),2.586,z,.077,1.033,w+.112,.022);
      box(ebony,X(4.292+offset),2.586,z,.027,.967,w+.045);
      box(glass,X(4.311+offset),2.586,z,.023,.916,w);
      box(sheen,X(4.328+offset),2.743,z,.012,.446,w-.028);
      box(teak,X(4.345+offset),2.91,z,.043,.047,w+.04);
      if(j) {
        box(rail,X(4.261),1.661,z,.065,.611,.617,.016);
        box(teak,X(4.302),1.661,z,.047,.522,.529,.014);
      }
    }
    disk(brass,X(4.35),2.034,.355,.046,.113,'x',10);
    disk(brass,X(4.421),2.034,.355,.057,.053,'x',12);
    for(const s of [-1,1]) {
      for(let j=0;j<2;j++) {
        const z=(1.35+.121*j)*s;
        box(iron,X(4.643),.955-j*.231,z,.761,.076,.296,.012);
        box(teak,X(4.643),.997-j*.231,z,.771,.045,.284,.009);
        box(brass,X(4.643),.989-j*.231,z+s*.147,.779,.043,.023);
      }
      for(const x of [4.381,4.889]) stick(iron,[X(x),.704,1.504*s],[X(x),1.176,1.211*s],.066,.068);
      const z=s*1.212;
      disk(iron,X(4.933),2.306,z,.048,2.195,'y',10);
      for(const y of [1.451,2.124,3.138]) disk(brass,X(4.933),y,z,.067,.092,'y',10);
      rod(iron,[X(4.929),2.906,z],[X(4.506),3.336,z],.032,8);
      rod(iron,[X(4.929),2.906,z],[X(4.929),3.314,z-.415*s],.032,8);
      for(const x of [4.28,4.933]) {
        disk(brass,X(x),1.914,1.416*s,.026,1.168,'y',8);
        for(const y of [1.331,2.49]) {
          disk(brass,X(x),y,1.312*s,.027,.248,'z',8);
          if(x<4.5) disk(brass,X(4.258),y,1.275*s,.049,.095,'x',8);
        }
      }
      for(let j=0;j<4;j++) disk(iron,X(4.934),1.68,s*(.396+j*.202),.024,.861,'y',8);
      box(iron,X(4.934),1.403,s*.797,.07,.115,.814,.008);
      disk(brass,X(4.934),2.116,s*.797,.044,.866,'z',10);
      box(iron,X(4.289),3.036,1.184*s,.162,.269,.186,.03);
      disk(brass,X(4.398),3.032,1.184*s,.098,.071,'x',12);
      disk(lens,X(4.443),3.032,1.184*s,.073,.038,'x',12);
    }
    box(iron,X(4.951),1.653,0,.075,.743,.774,.017);
    box(steel,X(4.997),1.653,0,.032,.597,.631,.014);
    disk(brass,X(4.951),2.043,0,.04,.744,'z',10);
  }

  // Shallow clerestory, segmented copper flashing and torpedo ventilators.
  crown(lining,0,3.37,3.032,10.284,.301,.082);
  crown(copper,0,3.428,3.054,10.32,.301,.063);
  box(ebony,0,3.778,0,8.316,.273,1.343,.042);
  for(const s of [-1,1]){
    box(rail,0,3.681,.687*s,8.348,.06,.086,.009);
    box(lining,0,3.874,.685*s,8.401,.049,.093,.008);
    for(let i=-6;i<=6;i++) {
      box(glass,i*.627,3.78,.676*s,.555,.151,.032);
      box(sheen,i*.627,3.814,.696*s,.524,.055,.014);
      box(brass,i*.627,3.78,.714*s,.027,.151,.027);
    }
  }
  crown(lining,0,3.938,1.612,8.66,.115,.064,1,10);
  crown(copper,0,3.982,1.65,8.708,.115,.049,1,10);
  for(let i=-5;i<=5;i++) crown(ribs,i*.924,3.436,3.056,.039,.302,.025);
  for(let i=-4;i<=4;i++) crown(ribs,i*.924,3.993,1.653,.037,.116,.021,1,10);
  for(const x of [-3.122,-1.563,0,1.563,3.122]) {
    disk(iron,x,4.121,0,.088,.089,'y',12);
    disk(ribs,x,4.192,0,.153,.058,'y',12,.101);
    disk(copper,x,4.229,0,.105,.031,'y',12,.066);
  }
  return assemble('Teak passenger coach');
}
