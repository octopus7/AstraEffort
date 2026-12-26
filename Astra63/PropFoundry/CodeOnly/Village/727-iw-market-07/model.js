import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.466,.49,1];

// The front stock drawers run toward the customer along +Z, on fixed oak runners.
export function setState(root,active){
  root.getObjectByName('Soap stock drawer').position.z=.242+(active?.265:0);
  root.getObjectByName('Spare cakes drawer').position.z=.242+(active?.127:0);
}

export function createProp(){
  const prop=new THREE.Group();
  const pi=Math.PI,tau=2*pi,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,roughness=.74,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  let parts=new Map();
  let transform=new THREE.Matrix4();
  function frame(x,y,z,rot,fn){
    const previous=transform;
    const matrix=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(x,y,z);
    transform=previous.clone().multiply(matrix); fn(); transform=previous;
  }
  function add(m,g,x=0,y=0,z=0,rot){
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(x,y,z).applyMatrix4(transform);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=0,rot){
    add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rot);
  }
  function rod(m,a,b,r,n=12,rb=r){
    const p=V(...a),q=V(...b),mid=p.clone().lerp(q,.5),delta=q.sub(p);
    add(m,new THREE.CylinderGeometry(rb,r,delta.length(),n),...mid.toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
  }
  function tube(m,points,r,n=10,sides=8){
    const c=new THREE.CatmullRomCurve3(points.map(v=>V(...v)));
    add(m,new THREE.TubeGeometry(c,n,r,sides,false));
  }
  function plate(m,points,d,b,x=0,y=0,z=0,rot){
    const shape=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!!b,bevelSegments:1,bevelSize:b,bevelThickness:b});
    add(m,g.translate(0,0,-d/2),x,y,z,rot);
  }
  function finish(group=prop){
    for(const [m,pieces] of parts){
      const o=new THREE.Mesh(mergeGeometries(pieces,false),m);
      o.name=group.name+' / '+m.name; group.add(o);
    }
    return group;
  }

  prop.name='Chandler and soapmaker • stepped market display';
  const deep=mat('Bottle green enamel','#204945',.56,.09),
    green=mat('Painted spruce','#34645b',.59,.06),
    trim=mat('Rubbed celadon edges','#69917b',.57,.05),
    oak=mat('Oiled oak','#aa663a',.68),
    honey=mat('Amber maple nosings','#c2894e',.62),
    mahogany=mat('Oxidised cherry','#703d2a',.75),
    shadow=mat('Darkened plank joints','#4b3930',.8),
    gold=mat('Gilt beading','#dfad60',.35,.49),
    brass=mat('Antique brass','#b37a3d',.36,.64),
    linen=mat('Old linen bands','#ddcca8',.86),
    string=mat('Braided jute ties','#a06b39',.97),
    red=mat('Vermilion paper','#a74333',.65),
    indigo=mat('Indigo paper','#395569',.69),
    leaf=mat('Juniper paper','#346a5d',.66),
    ivory=mat('Filtered tallow','#e2c894',.58),
    wax=mat('Honey beeswax','#d99d47',.54),
    white=mat('Stearin candles','#e4d8c3',.55),
    wick=mat('Waxed cotton wick','#4c372d',.9),
    soap=mat('Olive soap','#98af8b',.59),
    cream=mat('Buttermilk soap','#e9cc92',.49),
    rose=mat('Rose oil cakes','#cd8871',.55),
    salt=mat('Castile bars','#dfdcc2',.51),
    amber=mat('Rosin laundry soap','#bc7339',.52);
  const ball=(m,x,y,z,r,n=10)=>add(m,new THREE.SphereGeometry(r,n,6),x,y,z);
  function turn(m,x,y,z,profile,n=12){
    const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n);
    add(m,g,x,y,z);
  }
  function pin(m,x,y,z,r){
    rod(m,[x,y,z-.003],[x,y,z+.004],r,10,r*.86);
  }
  // Small reliefs are part of the casting, with no printed lettering.
  function bee(x,y,z,k){
    for(const t of [-1,1]){
      add(gold,new THREE.SphereGeometry(1,10,6).scale(.026*k,.012*k,.006*k),
        x+t*.027*k,y+.009*k,z,[0,0,.48*t]);
      add(brass,new THREE.SphereGeometry(1,8,5).scale(.018*k,.008*k,.004*k),
        x+t*.021*k,y-.006*k,z,[0,0,-.29*t]);
      rod(gold,[x+t*.003*k,y+.017*k,z],[x+t*.012*k,y+.032*k,z],.0016*k,6);
    }
    add(brass,new THREE.SphereGeometry(1,10,6).scale(.012*k,.024*k,.009*k),x,y-.006*k,z);
    ball(gold,x,y+.017*k,z,.009*k);
    for(const v of [-.014,-.005,.004])rod(gold,[x-.009*k,y+v*k,z+.006*k],[x+.009*k,y+v*k,z+.006*k],.002*k,6);
  }
  // Grounded turned feet with brass ferrules. The dark backing is visible
  // through the clearance around the drawers and through the rear panel joints.
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*.482,z=.231*t;
    turn(mahogany,x,0,z,[[.034,0],[.038,.012],[.046,.025],[.038,.053],
      [.053,.076],[.048,.112]],12);
    rod(brass,[x,.008,z],[x,.021,z],.043,12);
    box(deep,x,.231,z,.074,.279,.075,.006);
    box(green,x,.123,z,.091,.082,.092,.006);
  }
  box(mahogany,0,.121,0,1.096,.073,.57,.012);
  box(honey,0,.147,0,1.079,.023,.558,.005);
  box(shadow,0,.166,-.01,1.018,.028,.475);
  box(deep,0,.284,-.231,1.028,.246,.064,.011);
  box(deep,0,.284,0,.037,.241,.53,.005);
  for(const t of [-1,1]){
    box(deep,.518*t,.284,0,.048,.244,.545,.006);
    box(green,.546*t,.278,0,.018,.183,.43,.008);
    for(const z of [-.195,.195])for(const y of [.207,.349])
      rod(brass,[.553*t,y,z],[.561*t,y,z],.01,6);
  }
  box(mahogany,0,.406,0,1.109,.05,.582,.008);
  box(oak,0,.446,0,1.14,.048,.621,.009);
  box(honey,0,.464,.291,1.144,.021,.046,.005);
  box(deep,0,.404,.292,1.094,.025,.015,.005);

  // The boxed drawers are real sliding assemblies, including bottoms and stock.
  function drawer(x,name,contents){
    const old=parts;
    parts=new Map();
    const group=new THREE.Group();
    group.name=name;
    group.position.set(x,.17,.242);
    box(oak,0,.021,-.202,.437,.027,.405,.004);
    for(const t of [-1,1])box(honey,.207*t,.096,-.197,.023,.155,.395,.004);
    box(oak,0,.097,-.389,.425,.148,.023,.004);
    box(deep,0,.108,.005,.459,.208,.037,.009);
    box(green,0,.108,.029,.405,.161,.024,.008);
    box(trim,0,.108,.042,.339,.117,.011,.005);
    box(green,0,.108,.049,.322,.101,.011,.005);
    for(const s of [-1,1]){
      pin(brass,.077*s,.123,.061,.018);
      rod(brass,[.077*s,.123,.061],[.077*s,.123,.083],.009,8);
      ball(gold,.077*s,.123,.083,.011);
    }
    tube(brass,[[-.077,.123,.082],[-.067,.086,.096],[-.035,.075,.099],[.035,.075,.099],
       [.067,.086,.096],[.077,.123,.082]],.0085,14,8);
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      const u=.126*i,z=-.083-j*.109;
      box(contents,u,.071,z,.118,.072,.097,.011);
      box(linen,u,.072,z,.038,.074,.099,.006);
      box(x<0?red:leaf,u,.11,z,.031,.004,.044);
    }
    finish(group);prop.add(group);parts=old;
  }
  drawer(-.252,'Soap stock drawer',salt);
  drawer(.252,'Spare cakes drawer',cream);

  // Carved backboard and brass pinstripe following the scalloped shoulders.
  const crown=[[-.503,0],[-.503,.624],[-.457,.624],[-.422,.593],[-.348,.588],
    [-.319,.602],[-.258,.645],[-.205,.651],[-.162,.671],[-.127,.708],[-.069,.739],
    [0,.748],[.069,.739],[.127,.708],[.162,.671],[.205,.651],[.258,.645],[.319,.602],
    [.348,.588],[.422,.593],[.457,.624],[.503,.624],[.503,0]];
  plate(deep,crown,.042,.006,0,.572,-.278);
  plate(green,crown.map(([x,y])=>[.955*x,y*.968]),.015,.004,0,.572,-.25);
  tube(gold,crown.slice(1,-1).map(([x,y])=>[x*.953,y+.567,-.239]),.0042,56,6);
  for(let j=-4;j<=4;j++){
    const x=.108*j;
    box(j%2?oak:mahogany,x,.759,-.309,.103,.623,.025,.004);
  }
  for(const y of [.559,1.041])box(mahogany,0,y,-.328,1.028,.069,.032,.005);
  pin(brass,0,1.232,-.232,.072);
  pin(deep,0,1.232,-.225,.063);
  bee(0,1.234,-.217,1);
  for(const s of [-1,1]){
    const x=.518*s;
    box(deep,x,.811,-.256,.058,.737,.079,.008);
    box(trim,x,.814,-.211,.021,.672,.012,.004);
    box(green,x,1.157,-.256,.082,.055,.092,.007);
    turn(brass,x,1.175,-.256,[[.03,0],[.033,.027],[.022,.032],[.022,.043]],10);
    ball(oak,x,1.238,-.256,.04);
    ball(gold,x,1.278,-.256,.012,8);
    const cheek=[[-.245,.459],[.294,.459],[.294,.511],[.256,.531],[.187,.542],
       [.111,.582],[.067,.636],[.036,.689],[-.003,.71],[-.052,.724],[-.093,.787],
       [-.139,.844],[-.187,.858],[-.215,.904],[-.245,.931]];
    plate(deep,cheek,.041,.005,x,0,0,[0,-pi/2,0]);
    plate(green,cheek.map(([u,v])=>[u*.93,.481+(v-.459)*.83]),.011,.003,x+s*.025,0,0,[0,-pi/2,0]);
    for(const [z,y] of [[.205,.498],[-.008,.626],[-.173,.741]])
      rod(brass,[x+s*.026,y,z],[x+s*.037,y,z],.013,8);
  }

  // Recessed rows with brass guard rails retained by socketed pins.
  const levels=[{top:.47,z:.199},{top:.64,z:.012},{top:.802,z:-.165}];
  for(let j=0;j<3;j++){
    const {top,z}=levels[j],front=z+.085;
    if(j!==0){
      box(oak,0,(top+.458)/2,z,1.002,top-.464,.178);
      box(honey,0,top-.017,z,1.024,.034,.192,.005);
      box(mahogany,0,top-.094,front,1.013,.069,.009);
      box(green,0,top-.093,front+.008,.979,.046,.012,.004);
    }
    box(mahogany,0,top+.018,front+.002,1.014,.038,.024,.005);
    box(honey,0,top+.037,front+.003,1.008,.016,.024,.004);
    rod(brass,[-.493,top+.067,front],[.493,top+.067,front],.005,8);
    for(let k=-1;k<=1;k++){
      const x=k*.468;
      rod(brass,[x,top+.038,front],[x,top+.073,front],.0075,8);
      ball(gold,x,top+.074,front,.01,8);
    }
  }
  // Palm-size rectangular cakes with moulded shoulders and contrasting wrappers.
  function bar(m,band,x,y,z,yaw=0,tilted=false){
    frame(x,y,z,[tilted?1.169:0,yaw,0,'YXZ'],()=>{
      box(m,0,0,0,.143,.052,.102,.014);
      if(band){
        box(band,0,0,0,.057,.054,.104,.006);
        for(const s of [-1,1])box(linen,.023*s,0,0,.004,.055,.105);
        rod(gold,[0,.027,0],[0,.029,0],.017,10);
        rod(band,[0,.029,0],[0,.03,0],.012,8);
        box(gold,0,.031,0,.008,.001,.008,0,[0,pi/4,0]);
      }else{
        const stamp=m===soap?leaf:amber;
        add(stamp,new THREE.TorusGeometry(.031,.0019,5,18).scale(1.59,1,1),0,.026,0,[-pi/2,0,0]);
        for(let j=0;j<6;j++) {
          const a=j*pi/3;
          add(stamp,new THREE.SphereGeometry(1,6,4).scale(.011,.0017,.004),.014*Math.cos(a),.026,-.014*Math.sin(a),[0,a,0]);
        }
        rod(honey,[0,.026,0],[0,.029,0],.006,8);
      }
    });
  }
  const colors=[soap,salt,cream,rose,ivory,soap];
  for(let i=0;i<6;i++){
    const x=-.394+.1576*i,n=[3,2,2,2,3,2][i];
    for(let j=0;j<n;j++)bar(colors[i],j===n-1?[null,red,leaf,indigo,red,linen][i]:linen,x,
      .498+j*.055,.19-.004*j,.054*Math.sin(47*i+j));
  }
  function ovalCake(m,x,y,z,rot){
    frame(x,y,z,[0,rot,0],()=>{
      const g=new THREE.LatheGeometry([[.001,-.028],[.051,-.028],[.064,-.022],[.069,-.012],
        [.069,.012],[.065,.021],[.052,.028],[.001,.028]].map(([r,h])=>new THREE.Vector2(r,h)),16);
      add(m,g.scale(1,1,.772));
      add(honey,new THREE.TorusGeometry(.031,.002,5,16).scale(1,.69,1),0,.028,0,[-pi/2,0,0]);
    });
  }
  for(let i=0;i<3;i++){
    ovalCake(cream,-.392,.668+i*.056,.003,.163*i);
    ovalCake(rose,.385,.668+i*.056,.003,-.131*i);
  }
  bar(soap,indigo,-.23,.667,.004,.08);
  bar(salt,red,-.237,.724,.001,-.089);
  bar(cream,leaf,.226,.662,.009,-.085);
  bar(cream,null,.226,.748,.006,.019,true);

  // Dipped candles taper toward the wick. The raised shoulders surround a sunken wax pool.
  function candle(m,x,y,z,h,r){
    const profile=r>.03
      ? [[.001,0],[r,0],[r,h-.005],[r*.94,h],[r*.6,h],[r*.25,h-.003],[.001,h-.004]]
      : [[.001,0],[r,0],[r,h*.51],[r*.927,h-.98*r],[r*.78,h-.40*r],
          [r*.48,h-.123*r],[r*.265,h],[.001,h-.058*r]];
    turn(m,x,y,z,profile,12);
    rod(wick,[x,y+h-.005,z],[x+.003,y+h+.014,z+.002],.0027,7,.0019);
  }
  function tie(x,y,z,r,m){
    rod(m,[x,y-.02,z],[x,y+.02,z],r,16);
    for(const k of [-1,1])add(linen,new THREE.TorusGeometry(r,.0027,5,16),
      x,y+k*.013,z,[-pi/2,0,0]);
    add(gold,new THREE.TorusGeometry(r,.002,5,16),x,y,z,[-pi/2,0,0]);
    pin(brass,x,y,z+r,.014);
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.188,z=-.155,top=.802;
    const m=[wax,white,ivory,wax,white][i];
    const h=[.302,.354,.271,.333,.29][i];
    if(i%2){
      candle(m,x,top,z,h,.0203);
      for(let j=0;j<6;j++){
        const a=tau*j/6;
        candle(j%3?m:ivory,x+.041*Math.sin(a),top,z+.041*Math.cos(a),h-.008-.023*Math.sin(8*j),.0199);
      }
      tie(x,top+.104,z,.0617,i===1?red:leaf);
      tie(x,top+.218,z,.0616,i===1?red:leaf);
    }else{
      for(let j=-1;j<=1;j++)
        candle(j===0?m:ivory,x+j*.046,top,z-.03,h-.044*Math.abs(j),.022);
      for(const t of [-1,1])candle(m,x+t*.029,top,z+.027,h*.737+(t===1?.011:0),.027);
      tie(x,top+.081,z,.073,indigo);
    }
  }
  // Freestanding molded pillars in the lower recess.
  for(let i=-1;i<=1;i++){
    const x=.088*i,h=i===0?.206:i===1?.147:.123;
    candle(i===0?wax:white,x,.64,i===0?-.021:.017,h,.041);
    tie(x,.706,i===0?-.021:.017,.0419,i===1?red:leaf);
  }
  // Paired tapers suspended by their uncut cotton wick over each side hook.
  for(const s of [-1,1]){
    const x=s*.592;
    tube(brass,[[s*.532,1.051,-.249],[s*.584,1.051,-.249],[s*.613,1.054,-.249],
      [s*.625,1.078,-.249]],.009,8);
    ball(gold,s*.625,1.08,-.249,.012,8);
    for(const t of [-1,1]){
      const z=-.249+t*.046;
      candle(t<0?ivory:wax,x,.716,z,.284,.0195);
    }
    tube(string,[[x,1.006,-.295],[x,1.052,-.273],[x,1.066,-.249],
      [x,1.052,-.226],[x,1.006,-.203]],.003,10,6);
  }
  return finish();
}
