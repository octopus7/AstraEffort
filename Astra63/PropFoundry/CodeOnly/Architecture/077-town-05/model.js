import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Party-wall module, 4 m along X by 3 m high. Plaster and joinery occupy
// Z = -.125 ... .125. The display cases, sign relief and coping face +Z.
export const view = [.35,.19,1];

export function createProp() {
  const shop = new THREE.Group();
  shop.name='Dispensary with twin show globes';
  const batches = new Map();
  const mat=(name,color,metalness=0,roughness=.55,extra={})=>{
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,...extra});
    m.name=name;
    return m;
  };
  const green=mat('Bottle green lacquer',0x155451,.09,.37),
        trim=mat('Jade painted beading',0x368474,.12,.4),
        shade=mat('Deep green recessed joinery',0x113c40,.05,.52),
        apron=mat('Teal raised panels',0x206a60,.08,.44),
        gold=mat('Waxed gilt bronze',0xe9b556,.62,.34),
        tarnish=mat('Oxidized bronze',0x9b6937,.53,.46),
        pale=mat('Vanilla porcelain',0xffe8b1,.08,.31),
        milk=mat('Milk glass',0xe3ecd0,.05,.24),
        cross=mat('Pharmacy enamel',0x079055,.16,.27),
        stone=mat('Aged buff limestone',0xbb9d79,.02,.8),
        plaster=mat('Lime wash',0xe1cea4,.01,.76),
        oak=mat('Chestnut door and window boards',0x945335,.05,.5),
        walnut=mat('Oiled door mouldings',0x61372c,.08,.45),
        cap=mat('Verdigris copper flashing',0x488076,.4,.49),
        copper=mat('Hammered copper',0xbf7143,.53,.43),
        gleam=mat('Pale rolled glass',0x9cdcd3,.05,.19,{transparent:true,opacity:.105,depthWrite:false}),
        streak=mat('Daylight in shop glass',0xbefaf0,.12,.21,{transparent:true,opacity:.175,depthWrite:false}),
        amber=mat('Amber fanlight',0xef9f40,.16,.27),
        blue=mat('Turquoise fanlight',0x52b5a8,.18,.29),
        glass=mat('Tinted interior',0xffffff,.1,.33,{vertexColors:true});
  const jars=[['Garnet cordial',0xba3939],['Copper sulphate blue',0x2085b7],
              ['Honey tincture',0xd47724],['Emerald tincture',0x1c9270]].map(
      ([n,c])=>mat(n,c,.23,.16));
  function place(g,m,x,y,z,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    for(const a of Object.keys(g.attributes)) if(!['position','normal','color'].includes(a))g.deleteAttribute(a);
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  // Straight mitred chamfers on the millwork keep the broad faces planar.
  function block(m,x,y,z,w,h,d,b=0,rz=0){
    if(!b) return place(new THREE.BoxGeometry(w,h,d),m,x,y,z,0,0,rz);
    const s=[w/2,h/2,d/2], p=[], f=[];
    b=Math.min(b,...s.map(v=>v*.94));
    for(let i=0;i<8;i++)for(let a=0;a<3;a++)
      p.push(new THREE.Vector3(...s.map((e,j)=>(i&(1<<j)?1:-1)*(e-(a===j?0:b)))));
    const v=(i,a)=>p[3*i+a];
    function tri(A,B,C){
      if(B.clone().sub(A).cross(C.clone().sub(A)).dot(A)<0)[B,C]=[C,B];
      f.push(...A.toArray(),...B.toArray(),...C.toArray());
    }
    function quad(A,B,C,D){tri(A,B,C);tri(A,C,D);}
    for(let i=0;i<8;i++){
      tri(v(i,0),v(i,1),v(i,2));
      for(let a=0;a<3;a++){
        const j=(a+1)%3,k=(a+2)%3,r=i^(1<<a);
        if(!(i&(1<<a)))quad(v(i,j),v(i,k),v(r,k),v(r,j));
        if(i===(i&(1<<a)))quad(v(i,a),v(i^(1<<j),a),v(i^(1<<j)^(1<<k),a),v(i^(1<<k),a));
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(f,3));g.computeVertexNormals();
    place(g,m,x,y,z,0,0,rz);
  }
  const rod=(m,a,b,r,n=7)=>{
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A);
    const g=new THREE.CylinderGeometry(r,r,D.length(),n,1,true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()));
    place(g,m,...A.lerp(B,.5).toArray());
  };
  const medallion=(m,x,y,z,r,d,n=32)=>place(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,Math.PI/2);
  function cut(m,x,y,z,pts,t=.01,b=.002){
    const shape=new THREE.Shape(pts.map(([u,v])=>new THREE.Vector2(u,v)));
    place(new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:!!b,bevelSegments:1,bevelSize:b,bevelThickness:b}),m,x,y,z);
  }
  function emblem(x,y,z,l,m,t){
    cut(m,x,y,z,[[-1,3],[1,3],[1,1],[3,1],[3,-1],[1,-1],[1,-3],[-1,-3],[-1,-1],[-3,-1],[-3,1],[-1,1]].map(([a,b])=>[a*l,b*l]),t,.003);
  }
  function backdrop(x,y,z,w,h,c1,c2) {
    const g = new THREE.PlaneGeometry(w,h,1,1),c=[];
    for(let i=0;i<4;i++)c.push(...new THREE.Color(i<2?c1:c2).toArray());
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    place(g,glass,x,y,z);
  }
  function lathe(m,x,y,z,profile,n=12){
    place(new THREE.LatheGeometry(profile.map(([r,Y])=>new THREE.Vector2(r,Y)),n),m,x,y,z);
  }
  function bottle(x,y,z,w,h,m,shape){
    const globe=shape===1;
    const path=globe?[[0,0],[.52,0],[.52,.11],[.8,.19],[1,.36],[.95,.53],[.72,.65],[.36,.74],[.32,.84],[.4,.88],[0,.88]]:
        shape===2?[[0,0],[.86,0],[1,.08],[1,.72],[.9,.82],[.78,.86],[0,.86]]:
        [[0,0],[.86,0],[1,.07],[1,.61],[.85,.69],[.42,.75],[.42,.88],[0,.88]];
    const profile=(ma,p)=>lathe(ma,x,y,z,p.map(([r,v])=>[r*w,v*h]),globe?18:10);
    profile(m,path);
    if(globe){
      profile(gold,[[.54,0],[.68,.04],[.68,.07],[.53,.09]]);
      profile(gold,[[.39,.8],[.43,.8],[.43,.9],[.3,.91],[.29,.97],[0,1]]);
      profile(pale,[[1.003,.365],[1,.401]]);
      place(new THREE.SphereGeometry(1,8,5).scale(w*.071,h*.061,w*.044),milk,x-w*.433,y+h*.525,z+w*.852,0,0,-.143);
    }else if(shape===2){
      profile(gold,[[.9,.81],[1.07,.83],[1.07,.89],[.35,.92],[.35,.99],[0,.99]]);
      profile(apron,[[1.01,.14],[1.01,.2]]);
    }else{
      profile(tarnish,[[.49,.83],[.52,.95],[0,.98]]);
      profile(pale,[[1.01,.26],[1.01,.49]]);
    }
  }
  block(plaster,0,1.5,-.017,4,2.86,.21);
  block(green,0,1.51,.109,3.99,2.94,.071,.007);
  block(stone,0,.065,.023,4,.13,.296,.01);
  block(stone,0,.066,.207,.99,.128,.173,.012);
  // Four fluted pilasters with stepped plinths and collars.
  for (const [x,w] of [[-1.885,.202],[-.539,.119],[.539,.119],[1.885,.202]]){
    block(shade,x,1.28,.194,w,.26+2.02,.173,.009);
    block(green,x,1.41,.273,w*.88,1.94,.057,.011);
    for(const d of [-1,1])block(trim,x+d*w*.29,1.41,.302,.018,1.824,.017,.004);
    block(gold,x,1.43,.304,.008,1.768,.008);
    for(const [y,h,d,scale,m] of [[.125,.25,.249,1.12,stone],[.347,.197,.228,1.03,green],[.452,.038,.244,1.11,tarnish],[.489,.052,.234,1.07,trim],
        [2.33,.044,.218,1.05,gold],[2.387,.087,.244,1.11,green],[2.45,.047,.262,1.13,trim]]){
      block(m,x,y,.116+d/2,w*scale,y===.125?h-.002:h,d,.007);
    }
  }
  for(const s of [-1,1]){
    const x=s*1.189;
    // Display cases, side returns, glazed shelves and dado.
    block(shade,x,.324,.197,1.184,.398,.155,.011);
    for(const off of [-.283,.283]){
      block(trim,x+off,.324,.277,.536,.293,.025,.011);
      block(green,x+off,.324,.295,.495,.25,.024,.007);
      block(apron,x+off,.324,.308,.428,.184,.019,.009);
      block(gold,x+off,.324,.322,.053,.053,.009,.003,Math.PI/4);
    }
    block(tarnish,x,.531,.253,1.206,.047,.218,.006);
    block(oak,x,.572,.235,1.194,.058,.245,.008);
    backdrop(x,1.467,.149,1.194,1.777,0x275c64,0x152d38);
    for(const side of [-1,1]){
      block(green,x+side*.576,1.471,.215,.049,1.745,.216,.005);
      block(gold,x+side*.543,1.452,.315,.014,1.704,.013,.002);
    }
    const z=.245;
    bottle(x,.602,z,.094,.51,jars[s<0?0:1],1);
    bottle(x-.38,.602,z,.064,.295,jars[2],0);
    bottle(x+.364,.602,z,.069,.32,milk,2);
    bottle(x-.219,.602,z,.052,.235,milk,2);
    bottle(x+.195,.602,z,.045,.204,jars[3],0);
    block(oak,x,1.169,.238,1.119,.034,.193,.006);
    block(gold,x,1.17,.334,1.115,.012,.007);
    for(const off of [-1,1]){
      rod(tarnish,[x+off*.478,1.018,.155],[x+off*.478,1.154,.305],.012);
      bottle(x+off*.425,1.186,z,.055,.298,milk,2);
      bottle(x+off*.264,1.186,z,.062,.247,jars[off<0?2:0],0);
    }
    bottle(x+.072*s,1.186,z,.075,.392,jars[s<0?3:2],1);
    block(gleam,x,1.23,.342,1.101,1.268,.004);
    for(const [offset,w] of [[-.42,.025],[-.308,.068],[.31,.024]]){
      const a=offset>.2?.26:.57;
      cut(streak,x+offset,1.827,.347,[[0,0],[w,0],[w+a*.525,-a],[a*.525,-a]],.0008,0);
    }
    // Elliptical fanlight with radial leadwork and a half sun over each bay.
    const cy=1.86,zc=.286;
    block(shade,x,2.135,.206,1.114,.536,.088);
    const arc=(i,n=24,r=1)=>[.544*Math.cos(i*Math.PI/n)*r,.454*Math.sin(i*Math.PI/n)*r];
    for(let i=0;i<8;i++){
      cut(i===3||i===4?pale:i%2===0?blue:trim,x,cy,zc,[[0,0],...Array.from({length:4},(_,j)=>arc(i*3+j))],.006,0);
      const [u,v]=arc(i,8);
      rod(tarnish,[x,cy,.306],[x+u,cy+v,.306],.011);
    }
    for(let i=0;i<24;i++)rod(gold,[x+arc(i)[0],cy+arc(i)[1],.31],[x+arc(i+1)[0],cy+arc(i+1)[1],.31],.015);
    cut(gold,x,cy,.314,Array.from({length:13},(_,i)=>arc(i,12,.319)),.009,.002);
    cut(amber,x,cy,.326,Array.from({length:13},(_,i)=>arc(i,12,.27)),.008,.002);
    block(green,x,cy,.307,1.143,.068,.092,.01);
    block(gold,x,cy+.026,.353,1.129,.008,.006);
  }
  // Recessed central oak door with brass furniture and an etched cross.
  block(walnut,0,1.265,.151,.977,2.289,.081,.013);
  block(oak,0,1.257,.192,.892,2.22,.055,.007);
  block(walnut,0,1.444,.22,.724,1.388,.043,.016);
  block(gold,0,1.454,.238,.682,1.331,.017,.005);
  backdrop(0,1.454,.25,.65,1.297,0x468b82,0x173643);
  for(const s of [-1,1]){
    block(walnut,.185*s,.453,.219,.329,.483,.04,.011);
    block(oak,.185*s,.453,.237,.272,.421,.033,.013);
    block(gold,.292*s,1.461,.258,.009,1.216,.006);
  }
  for(const y of [.855,2.07])block(gold,0,y,.258,.59,.01,.006);
  medallion(gold,0,1.56,.256,.233,.012);
  medallion(pale,0,1.56,.266,.213,.012);
  emblem(0,1.56,.274,.051,cross,.009);
  block(tarnish,0,.192,.232,.869,.065,.02,.004);
  block(tarnish,.398,1.063,.229,.064,.32,.027,.009);
  for(const y of [.982,1.16]) rod(gold,[.397,y,.236],[.397,y,.31],.018,9);
  rod(gold,[.397,.965,.31],[.397,1.177,.31],.019,10);
  block(walnut,0,2.24,.224,.736,.156,.039,.008);
  for(let i=-2;i<=2;i++)block(i%2?amber:blue,i*.135,2.24,.245,.113,.117,.015,.004);
  // Crown fascia. Gilded mortar and pestle flanked by two enamel crosses.
  block(shade,0,2.64,.21,4,.442,.25,.01);
  block(green,0,2.644,.338,3.872,.323,.035,.009);
  for(const y of [2.491,2.79])block(gold,0,y,.365,3.88,.015,.019,.003);
  for(const s of [-1,1]){
    const x=s*1.65;
    medallion(tarnish,x,2.639,.361,.182,.045);
    medallion(pale,x,2.639,.388,.162,.023);
    emblem(x,2.639,.403,.039,cross,.017);
    for(const sy of [-1,1]){
      block(gold,.86*s,2.64+sy*.035,.36,1.158,.014,.014,.003);
      for(let j=0;j<3;j++){
        const k=.49+j*.145;
        cut(gold,s*k,2.64+sy*.03,.363,[[0,0],[-s*.082,sy*.071],[-s*.166,sy*.08],[-s*.085,sy*.018]],.007,.002);
      }
    }
    for(const n of [.915,1.339])block(gold,s*n,2.64,.366,.081,.081,.017,.004,Math.PI/4);
  }
  block(trim,0,2.435,.26,4,.059,.239,.009);
  block(green,0,2.838,.213,4,.074,.308,.007);
  for(let i=-13;i<=13;i++)block(i%2?trim:apron,i*.145,2.875,.342,.074,.069,.098,.005);
  block(tarnish,0,2.911,.222,4,.037,.363,.006);
  block(cap,0,2.96,.145,4,.08,.536,.011);
  medallion(tarnish,0,2.647,.397,.27,.077,48);
  medallion(gold,0,2.647,.44,.253,.022,48);
  medallion(pale,0,2.647,.456,.23,.017,48);
  block(green,.072,2.702,.475,.041,.239,.023,.009,-.608);
  medallion(green,.14,2.802,.474,.031,.023,16);
  cut(green,0,2.65,.479,[[-.155,.031],[.155,.031],[.139,-.026],[.107,-.069],[.061,-.096],[.054,-.12],[.103,-.145],[.103,-.166],[-.103,-.166],[-.103,-.145],[-.054,-.12],[-.061,-.096],[-.107,-.069],[-.139,-.026]],.013,.004);
  block(copper,0,2.683,.492,.346,.031,.029,.008);
  block(gold,0,2.618,.498,.248,.016,.013,.004);
  // Interior return, including fitted display backs and working door hardware.
  for(const x of [-1.193,1.193]){
    block(walnut,x,1.395,-.134,1.291,2.425,.075,.011);
    block(oak,x,1.4,-.174,1.194,2.318,.03,.006);
    for(const y of [.814,1.945]){
      block(walnut,x,y,-.198,1.087,1.043,.024,.006);
      block(oak,x,y,-.21,1.014,.974,.012,.004);
    }
  }
  block(walnut,0,1.25,-.144,1.027,2.418,.081,.01);
  block(oak,0,1.228,-.19,.899,2.254,.048,.006);
  block(shade,0,1.453,-.215,.737,1.388,.033,.008);
  block(blue,0,1.453,-.234,.66,1.301,.016);
  medallion(gold,0,1.56,-.245,.233,.012);
  medallion(pale,0,1.56,-.256,.213,.012);
  emblem(0,1.56,-.275,.051,cross,.012);
  for(const x of [-.186,.186])block(walnut,x,.438,-.218,.307,.475,.033,.005);
  medallion(gold,.393,1.06,-.24,.041,.085,16);
  for(const y of [.15,2.933])block(stone,0,y,-.148,4,.106,.087,.008);
  for(const [m,parts] of batches)shop.add(new THREE.Mesh(mergeGeometries(parts),m));
  return shop;
}
