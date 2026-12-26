import * as THREE from 'three';

// 용암 수액 나무. The root crown is at the origin and the woody fans spread
// outward at grade. Units are metres. Weight follows each shoot to its apex.
export const view=[.337,.241,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='용암 수액 나무';
  const {PI,sin,cos,max,min,pow,abs}=Math,TAU=PI*2;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h);
  const clamp=x=>max(0,min(x,1)),gain=(c,k)=>c.clone().multiplyScalar(k);
  const blend=(c,d,t)=>c.clone().lerp(d,clamp(t));
  const Y=V(0,1,0),Z=V(0,0,1);
  let seed=621991;
  const rng=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const r=(a,b)=>a+(b-a)*rng(),pick=a=>a[Math.floor(a.length*rng())];
  const all=[];
  function surface(name,roughness,emission=0,double=false){
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,
      side:double?THREE.DoubleSide:THREE.FrontSide,emissive:emission});
    mat.name=name;
    const q={mat,p:[],c:[],w:[],uv:[],index:[],seams:[]};
    all.push(q);return q;
  }
  const bark=surface('Cooled cinder bark • plum heartwood and ash grey edges',.86);
  const red=surface('Resin • polished carnelian rind',.36,0x750a01,true);
  const fire=surface('Molten sap • golden incandescent core',.26,0xf54804,true);
  const frond=surface('Copper fireleaf • carmine fans and gilded ribs',.68,0x080000,true);
  function vertex(q,p,c,w,u,v){
    q.p.push(p.x,max(p.y,0),p.z);q.c.push(c.r,c.g,c.b);
    q.w.push(clamp(w));q.uv.push(u,v);
    return q.w.length-1;
  }
  function grid(q,m,n,func,loop=false){
    let last;const rows=[];
    for(let j=0;j<=n;j++){
      const row=[];
      for(let i=0;i<=m;i++){
        const u=i/m,v=j/n;
        const [p,c,w]=func(u,v,i,j);
        const id=vertex(q,p,c,w,u,v);
        row.push(id);
        if(j&&i){
          const a=last[i-1],b=last[i],d=row[i-1];
          q.index.push(a,b,id,a,id,d);
        }
      }
      if(loop)q.seams.push([row[0],row[m]]);
      last=row;rows.push(row);
    }
    return rows;
  }
  function close(q,row,p,c,w,up){
    const center=vertex(q,p,c,w,.5,.5);
    for(let i=0;i<row.length-1;i++){
      if(up)q.index.push(center,row[i],row[i+1]);
      else q.index.push(center,row[i+1],row[i]);
    }
  }
  const cold=C('#353041'),ash=C('#625364'),umber=C('#50313a'),heat=C('#9c412a');
  const cherry=C('#931320'),orange=C('#ed4311'),gold=C('#ffb524'),yellow=C('#ffe373');
  // A stable moving frame along each buttress and bough. Surface scars,
  // bark flanges and the parent wood all share this exact parameterisation.
  function limb(nodes,sides,baseWind,tipWind,rootLimb=false){
    const n=nodes.length-1,a=r(0,TAU), twist=r(-.51,.56);
    const pts=nodes.map(([x,y,z])=>V(x,y,z));
    const curve=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.45);
    const frames=[];
    let normal=rootLimb?Y:Z;
    const tangents=[];
    for(let j=0;j<=n;j++){
      const t=curve.getTangent(j/n);
      tangents.push(t);
      const b=t.clone().cross(normal).normalize();
      normal=b.clone().cross(t).normalize();
      frames.push(normal);
    }
    function sample(t){
      t=clamp(t);
      const k=min(n-1,Math.floor(t*n)),v=t*n-k;
      const radius=nodes[k][3]*(1-v)+nodes[k+1][3]*v;
      const p=curve.getPoint(t);
      const dir=tangents[k].clone().lerp(tangents[k+1],v).normalize();
      const f=frames[k].clone().lerp(frames[k+1],v).normalize();
      const b=dir.clone().cross(f).normalize();
      const w=baseWind+(tipWind-baseWind)*pow(t,1.45);
      function skin(theta,lift=0){
        const q=theta+twist*t;
        const vein=.054*cos(q*5+1.9*t+a)+.079*sin(q*3+a-.9*t)+.036*cos(q*9+a+.95*t);
        const distance=radius*(1+vein)+lift;
        return p.clone().addScaledVector(f,distance*cos(q)).addScaledVector(b,distance*sin(q));
      }
      return {p,w,radius,dir,skin};
    }
    const rows=grid(bark,sides,n,(u,v)=>{
      const t=u*TAU,s=sample(v),p=s.skin(t);
      let c=blend(cold,ash,.49+.29*sin(t*3+a-v)+.18*cos(t*8+v*3));
      c.lerp(umber,.22+.2*cos(5*t-v*3+a));
      const hot=.24*max(0,cos(t*4+v*2+a))*(.65+.33*cos(v*9));
      c.lerp(heat,hot);
      const light=(rootLimb?.67+.36*cos(t):.96)+.12*sin(a+v*9+t*2);
      return [p,gain(c,light*min(1,.57+2.7*p.y)),s.w];
    },true);
    close(bark,rows[0],pts[0],cold,baseWind,false);
    close(bark,rows[n],pts[n],umber,tipWind,true);
    return sample;
  }
  // Cleaved bark follows the exposed cambium in tapering scales, with a
  // light-catching bevel running down one side of every ridge.
  function scale(branch,start,end,ang,drift,width,depth){
    const tint=pick([cold,ash,umber,C('#493746'),C('#504958')]);
    grid(bark,3,5,(u,v,i)=>{
      const s=branch(start+(end-start)*v),edge=pow(sin(v*PI),.61);
      const a=ang+drift*v+.081*sin(v*PI);
      const theta=a+[-1,-.37,.39,1][i]*width*(.11+.89*edge);
      const lift=s.radius*(depth*edge*[0,1,.81,0][i]-.053);
      const c=blend(tint,i===1?ash:umber,.31+.26*v);
      return [s.skin(theta,lift),gain(c,[.53,1.25,1.01,.55][i]*(.78+.24*edge)),s.w];
    });
  }
  // A crack consists of a wine-red skin and a flowing hot centre. A single
  // set of knots controls both edges so the sap narrows and pools together.
  function scar(branch,start,end,theta,drift,width,segments,flare=0){
    const keys=[];
    for(let i=0;i<=segments;i++){
      const v=i/segments, f=pow(max(0,sin(v*PI)),.48);
      keys.push({s:branch(start+(end-start)*v),angle:theta+drift*v+.095*sin(v*8)+r(-.069,.069),
        half:width*(.019+f*r(.62,1.17))*(1+flare*max(0,cos(7.3*v+.53)))});
    }
    grid(red,2,segments,(u,v,i,j)=>{
      const {s,angle,half}=keys[j];
      const a=angle+(u*2-1)*half;
      const p=s.skin(a,s.radius*(i===1?.062:.008));
      return [p,i===1?orange:blend(cherry,orange,.36*sin(PI*v)),s.w];
    });
    grid(fire,2,segments,(u,v,i,j)=>{
      const {s,angle,half}=keys[j];
      const p=s.skin(angle+(u*2-1)*half*.57,s.radius*(i===1?.086:.051));
      return [p,i===1?blend(gold,yellow,.49+.47*sin(v*PI*2)):orange,s.w];
    });
  }
  // Hanging, still attached beads of viscous sap. The outer meniscus rolls
  // back under the bead, and the hot centre catches the light.
  function resin(branch,v,angle,length,rad){
    const s=branch(v),p=s.skin(angle,-s.radius*.074);
    const away=p.clone().sub(s.p);away.y=0;away.normalize();
    const drift=r(.68,1.39)*rad;
    const shape=[[0,.78],[.083,.82],[.17,.5],[.49,.32],[.68,.66],[.813,1],[.917,.81],[.978,.48],[1,.052]];
    const points=grid(red,8,shape.length-1,(u,v,i,j)=>{
      const [f,span]=shape[j],t=-u*TAU;
      const q=p.clone().addScaledVector(away,drift*(1-(1-f)**4));
      q.x+=rad*span*sin(t);q.z+=rad*span*cos(t);q.y-=length*f;
      let c=blend(cherry,orange,.19+.62*(1-f)+.22*cos(t));
      c.lerp(gold,.77*pow(max(0,cos(t-.37)),3)*sin(f*PI));
      return [q,c,s.w+.083*f];
    },true);
    const tip=p.clone().addScaledVector(away,drift);tip.y-=length*1.002;
    close(red,points.at(-1),tip,orange,s.w+.083,true);
    for(const azimuth of [.45,3.41])grid(fire,2,shape.length-2,(u,v,i,j)=>{
      const [f,span]=shape[j],t=azimuth+(u-.5)*.64*sin(.1+v*3);
      const q=p.clone().addScaledVector(away,drift*(1-(1-f)**4));
      q.x+=rad*span*1.055*sin(t);q.z+=rad*span*1.055*cos(t);q.y-=length*f;
      return [q,i===1?yellow:gold,s.w+.083*f];
    });
  }
  const trunk=limb([[0,0,0,.597],[-.036,.2,.022,.535],[.074,.524,.033,.447],
    [.139,.949,.067,.396],[.01,1.348,.073,.354],[-.145,1.712,.017,.37],
    [-.138,2.019,-.018,.309],[.141,2.323,-.026,.25],[.337,2.579,-.028,.203],
    [.397,2.873,-.065,.171],[.272,3.147,-.104,.139],[.218,3.512,-.141,.105],
    [.414,3.788,-.163,.084],[.467,4.054,-.159,.046]],19,0,.31);
  for(let i=0;i<13;i++){
    const angle=i*TAU/13;
    scale(trunk,0,r(.205,.478),angle-.27,.43,.306,r(.147,.343));
    scale(trunk,r(.18,.4),r(.54,.82),angle+.17,-.34,.259,r(.143,.236));
    if(i%2===0)scale(trunk,.57,.96,angle-.16,.38,.331,.185);
  }
  for(let j=0;j<8;j++){
    const t=j*TAU/8+r(-.131,.149),span=r(1.026,1.574),bend=r(-.332,.342);
    function at(q,y,radius,side=0){
      const a=t+bend*q+.074*sin(7*q)+side;
      return [span*q*sin(a),y,span*q*cos(a),radius];
    }
    const rootlet=limb([at(.063,r(.564,.852),.163),at(.306,.316,.252),at(.486,.174,.205),
      at(.627,.111,.142),at(.814,.057,.099),at(.949,.026,.049),at(1,.003,.012)],9,0,0,true);
    scale(rootlet,0,.912,-.81,.66,.49,.252);
    if(j%3!==2)scar(rootlet,.107,.849,r(-.31,.18),r(-.29,.37),.119,8);
    if(j%2){
      limb([at(.521,.117,.128),at(.642,.083,.105,.131),at(.762,.033,.061,.242),
        at(.854,.007,.012,.306)],7,0,0,true);
    }
  }
  scar(trunk,.017,.481,.36,-.634,.224,20,.67);
  scar(trunk,.223,.438,.011,.81,.105,8);
  scar(trunk,.129,.271,.098,-.645,.082,6);
  scar(trunk,.439,.753,-.273,.71,.144,13);
  scar(trunk,.1,.579,1.372,.277,.139,17);
  scar(trunk,.039,.465,2.757,.763,.176,14,.34);
  scar(trunk,.253,.742,4.686,-.521,.117,14);
  scar(trunk,.695,.958,.463,-.71,.146,9);
  resin(trunk,.365,.214,.538,.078);
  resin(trunk,.342,.458,.245,.042);
  resin(trunk,.578,.079,.333,.051);

  // A fireleaf fan consists of mature drooping blades, shorter ascending
  // leaves, and a central rolled bud. Ribs and colour follow the blade.
  const plum=C('#571f3d'),russet=C('#a82b2e'),coral=C('#db4826'),sun=C('#ff912f');
  function fan(branch,size,phase,young=false){
    const s=branch(1);
    const up=Y.clone().lerp(s.dir,.48).normalize();
    const right=up.clone().cross(Z).normalize(),front=right.clone().cross(up).normalize();
    const count=young?9:17;
    for(let k=0;k<count;k++){
      const f=k/(count-1),a=phase+2.399963*k+r(-.16,.16);
      const d=front.clone().multiplyScalar(cos(a)).addScaledVector(right,sin(a));
      const cross=up.clone().cross(d).normalize();
      const length=size*r(.741,1.167)*(1-.166*f);
      const width=size*r(.099,.168)*(1-.29*f);
      const lean=(1-f)*r(.89,1.245)+.118;
      const bend=r(-.244,.213)*size;
      const curl=r(.293,.92)*(1-.75*f);
      const start=s.p.clone().addScaledVector(s.dir,-.116*size+.065*size*f);
      const bottom=blend(plum,russet,f*.8);
      const middle=blend(pick([plum,russet]),coral,.04+.866*f);
      const tip=blend(coral,pick([sun,C('#ffc14d'),C('#f67c26')]),.19+.79*f);
      grid(frond,2,5,(u,t,i)=>{
        const side=2*u-1,arc=sin(t*PI),widthProfile=.009+pow(max(0,arc),.783)*(.8+.39*t);
        const p=start.clone().addScaledVector(d,lean*length*(.68*t+.32*t*t))
          .addScaledVector(up,length*((.635+.64*f)*t-curl*t*t+.082*sin(PI*t)));
        p.addScaledVector(cross,bend*t*t+side*width*widthProfile);
        p.addScaledVector(up,(i===1?.037:-.027)*size*widthProfile);
        p.addScaledVector(d,side*.055*size*arc*cos(a+t*2));
        let c=t<.58?blend(bottom,middle,t/.58):blend(middle,tip,(t-.58)/.42);
        if(i===1)c.lerp(sun,.077+.127*f);
        return [p,gain(c,[.63,1.146,.78][i]),s.w+(1-s.w)*pow(t,1.54)];
      });
    }
  }
  const shoots=[];
  function bough(nodes,weight,size,angle,young=false){
    const branch=limb(nodes,young?7:10,weight,.31+(young?.115:.063));
    const a=r(-.33,.068);
    scale(branch,.031,.713,a+.79,-.44,.452,.21);
    scale(branch,.22,.974,a-.733,.44,.349,.266);
    scar(branch,.083,.909,a,.231,.151,9,.61);
    shoots.push([branch,size,angle,young]);return branch;
  }
  const left=bough([[-.116,1.688,.031,.247],[-.512,1.952,.014,.257],
    [-.796,2.248,.051,.205],[-1.139,2.314,.122,.162],[-1.578,2.242,.169,.122],
    [-1.781,2.383,.221,.096],[-1.907,2.659,.242,.047]],.063,.709,.43);
  const leftTop=bough([[-.792,2.236,.032,.156],[-.993,2.572,-.127,.137],
    [-1.042,2.924,-.203,.113],[-1.341,3.106,-.302,.083],[-1.528,3.467,-.373,.041]],.121,.682,1.44);
  bough([[-1.162,2.304,.15,.102],[-1.095,2.352,.419,.092],
    [-.96,2.542,.639,.069],[-1.061,2.711,.747,.035]],.167,.482,2.77,true);
  const right=bough([[.016,1.32,.065,.237],[.378,1.514,.095,.231],
    [.622,1.807,.164,.201],[1.006,1.954,.161,.163],[1.324,1.909,.091,.148],
    [1.626,2.022,.036,.124],[1.842,2.281,.078,.079],[1.849,2.493,.125,.047]],.037,.746,1.11);
  bough([[1.327,1.927,.108,.111],[1.404,1.982,.381,.087],[1.631,2.019,.602,.074],
    [1.661,2.204,.834,.033]],.171,.527,.28,true);
  const rightTop=bough([[.962,1.937,.153,.142],[1.121,2.186,-.094,.111],
    [1.196,2.489,-.306,.102],[1.073,2.683,-.433,.076],[1.159,2.918,-.51,.041]],.141,.528,1.91);
  const upper=bough([[.314,2.57,-.021,.153],[.638,2.904,-.198,.14],
    [.975,3.056,-.275,.123],[1.288,3.081,-.288,.1],[1.424,3.356,-.262,.076],
    [1.38,3.57,-.188,.035]],.173,.715,2.051);
  bough([[.296,3.091,-.118,.122],[-.024,3.254,-.026,.122],
    [-.326,3.187,.082,.111],[-.521,3.343,.153,.077],[-.639,3.659,.211,.047]],.199,.65,1.27);
  bough([[.153,2.326,-.047,.159],[-.096,2.413,-.468,.139],
    [-.243,2.597,-.732,.119],[-.497,2.684,-.976,.083],[-.594,2.942,-1.112,.043]],.137,.629,.41);
  bough([[.246,3.476,-.134,.081],[.262,3.749,-.481,.074],
    [.083,3.81,-.702,.048],[.009,3.963,-.776,.033]],.239,.494,1.45,true);
  scar(left,.284,.812,-.64,.353,.116,8);
  scar(right,.187,.873,.551,-.166,.136,9);
  resin(left,.576,-.495,.607,.083);
  resin(left,.622,-.347,.362,.051);
  resin(left,.789,-.204,.291,.046);
  resin(upper,.557,-.02,.461,.064);
  resin(right,.582,.442,.697,.095);
  resin(right,.641,.34,.387,.054);
  resin(right,.394,-.093,.307,.048);
  resin(rightTop,.699,-.062,.215,.036);
  resin(leftTop,.338,.042,.22,.034);
  fan(trunk,.831,2.8);
  for(const entry of shoots)fan(...entry);
  for(const [j,[branch]] of shoots.entries()){
    if(j%3!==2)scar(branch,.031,r(.597,.966),r(2.624,3.47),r(-.34,.42),.155,9,.57);
    if(j%2===0)scale(branch,.04,.87,2.12,.415,.337,.26);
  }
  resin(leftTop,.615,3.116,.343,.056);
  resin(upper,.369,2.892,.211,.036);
  resin(shoots[8][0],.711,3.507,.387,.063);
  const spur=bough([[-1.498,2.271,.137,.095],[-1.724,2.365,-.146,.087],
    [-1.923,2.429,-.375,.058],[-1.926,2.625,-.496,.036]],.17,.468,.88,true);
  fan(spur,.524,.88,true);
  const stem=bough([[.187,2.373,-.01,.094],[.332,2.512,.222,.077],
    [.544,2.583,.348,.045],[.577,2.706,.502,.024]],.13,.435,1.666,true);
  fan(stem,.407,1.666,true);
  const crown=bough([[.391,3.767,-.17,.076],[.068,3.889,-.208,.073],
    [-.087,4.09,-.274,.051],[-.122,4.21,-.321,.022]],.233,.49,.345,true);
  fan(crown,.475,.345,true);
  for(const q of all){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(q.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(q.uv,2));
    geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(q.w,1));
    geo.setIndex(q.index);
    geo.computeVertexNormals();
    const normals=geo.getAttribute('normal');
    for(const [a,b] of q.seams){
      const n=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize();
      normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(geo,q.mat);mesh.name=q.mat.name;root.add(mesh);
  }
  return root;
}
