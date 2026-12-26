import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Pier call bell. The crown is fixed; the boatman hauls on the clapper lanyard.
export const view=[.404,.124,1];
export function setState(root,active){
  const arm=root.getObjectByName('Clapper hinge');
  const rope=root.getObjectByName('Lanyard swivel');
  arm.rotation.z=active ? .365 : 0;
  rope.rotation.z=active ? -.174 : 0;
}

function oakTexture(){
  if(typeof document==='undefined')return null;
  let seed=655;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const c=document.createElement('canvas');c.width=512;c.height=1536;
  const ctx=c.getContext('2d');
  const grad=ctx.createLinearGradient(0,0,512,0);
  for(const [t,h] of [[0,'#89522e'],[.06,'#c28950'],[.52,'#ad683b'],[.88,'#c2864f'],[1,'#89522e']])grad.addColorStop(t,h);
  ctx.fillStyle=grad;ctx.fillRect(0,0,512,1536);
  const knots=[[123,402],[323,830],[191,1245]];
  for(let i=0;i<514;i++){
    const x=rnd()*512,a=rnd()*6,h0=rnd()*1500-310;
    ctx.beginPath();
    const len=rnd()*1070+140;
    for(let j=0;j<len;j+=9){
      const y=h0+j;
      let w=x+Math.sin(a+y*.007)*6+1.75*Math.cos(y*.029+a)+rnd()*1.2;
      for(const [kx,ky] of knots)w+=Math.sign(x-kx)*Math.exp(-((x-kx)**2)/2100-((y-ky)**2)/3500)*24;
      ctx.lineTo(w,y);
    }
    ctx.lineWidth=1+rnd()**2*8.6;
    ctx.strokeStyle=rnd()<.53?'rgba(58,35,23,.155)':'rgba(252,214,148,.18)';ctx.stroke();
  }
  for(const [x,y] of knots){
    for(let i=0;i<4;i++){
      ctx.beginPath();ctx.ellipse(x,y,7+5*i,15+7*i,.048,0,2*Math.PI);
      ctx.strokeStyle='rgba(72,32,17,.47)';ctx.lineWidth=2;ctx.stroke();
      if(!i){ctx.fillStyle='#6e361f';ctx.fill();}
    }
  }
  const tex=new THREE.CanvasTexture(c);tex.name='Salt-weathered oak grain';
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}

export function createProp(){
  const root=new THREE.Group();root.name='Ferry landing call bell';
  const arm=new THREE.Group(),rope=new THREE.Group();
  const post=-.379,bell=.226,pivot=1.854,drop=.695;
  arm.name='Clapper hinge';arm.position.set(bell,pivot,0);root.add(arm);
  rope.name='Lanyard swivel';rope.position.y=-drop;arm.add(rope);
  const V=THREE.Vector3,up=new V(0,1,0),xAxis=new V(1,0,0),zAxis=new V(0,0,1),tau=2*Math.PI;
  function finish(name,color,metalness,roughness){
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors:true});m.name=name;return m;
  }
  const gold=finish('Burnished bell bronze',0xe3a352,.748,.307);
  const lip=finish('Hand polished sound bow',0xf4c26a,.74,.252);
  const age=finish('Deep brown bronze patina',0x9b5a2c,.65,.412);
  const inside=finish('Oxidised bell interior',0x6b442e,.52,.47);
  const green=finish('Bottle green iron enamel',0x1d5355,.37,.377);
  const mint=finish('Worn sea green edge',0x418183,.39,.405);
  const blue=finish('Blue black bearing iron',0x32434e,.56,.477);
  const steel=finish('Salt dulled steel',0x899597,.63,.371);
  const red=finish('Maritime red lacquer',0xbc402c,.32,.325);
  const buff=finish('Cream pier paint',0xf7dda6,.18,.437);
  const oak=finish('Pitch sealed oak post',0xffffff,.035,.68);
  oak.map=oakTexture();if(!oak.map)oak.color.setHex(0xbd7841);
  const hemp=finish('Natural hemp strands',0xd5b079,.035,.78);
  const twist=finish('Shaded hemp strands',0x9b744b,.035,.73);
  const batches=new Map([[root,new Map()],[arm,new Map()],[rope,new Map()]]);
  let parent=root;
  function add(g,m,x,y,z,axis=up){
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,axis));g.translate(x,y,z);
    const p=g.attributes.position,col=[];
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
      const noise=.036*Math.cos(a*31+b*47-c*22)+.022*Math.sin(a*148+b*111+c*163);
      const v=.944+noise;
      const oxide=m===gold?Math.max(0,Math.sin(14*a+9*b+21*c)*.65+Math.cos(55*a-35*b+.6*c)*.35):0;
      col.push(v-.158*oxide,v-.076*oxide,v+.017*oxide);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const pool=batches.get(parent);
    if(!pool.has(m))pool.set(m,[]);
    pool.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=.008){
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function cyl(m,x,y,z,r,h,n=18,v=up){
    add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,v);
  }
  function turned(m,x,y,z,prof,n=36,v=up){
    add(new THREE.LatheGeometry(prof.map(([h,r])=>new THREE.Vector2(r,h)),n),m,x,y,z,v);
  }
  function loop(m,x,y,z,R,r,n=24,rot=0){
    const g=new THREE.TorusGeometry(R,r,7,n);g.rotateY(rot);add(g,m,x,y,z);
  }
  function bend(m,r,points,steps=21,n=10){
    const curve=new THREE.CatmullRomCurve3(points.map(pt=>new V(...pt)));
    add(new THREE.TubeGeometry(curve,steps,r,n,false),m,0,0,0);
  }
  function plate(m,z,d,points,b=.006){
    const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelSegments:2,bevelThickness:b,bevelSize:b});
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+2)/4,(uv.getY(i)+3)/6);
    add(g,m,0,0,z-d/2+b);
  }
  // The foot is the anchor casting bolted through the wharf, with four webbed knees.
  box(blue,post,.028,0,.471,.056,.461,.017);
  box(green,post,.066,0,.434,.056,.424,.014);
  box(green,post,.231,0,.281,.326,.281,.024);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=post+s*.172,z=t*.168;
      cyl(blue,x,.095,z,.032,.01,14);
      cyl(gold,x,.111,z,.026,.028,6);cyl(steel,x,.13,z,.012,.014,10);
    }
    plate(green,0,.059,[[post+s*.119,.091],[post+s*.207,.091],[post+s*.19,.133],
      [post+s*.135,.318],[post+s*.119,.318]],.008);
    const web=new THREE.Shape([new THREE.Vector2(.119,.091),new THREE.Vector2(.21,.091),
      new THREE.Vector2(.19,.133),new THREE.Vector2(.135,.318),new THREE.Vector2(.119,.318)]);
    const g=new THREE.ExtrudeGeometry(web,{depth:.05,bevelSize:.008,bevelThickness:.006,bevelSegments:1});
    g.translate(0,0,-.025);g.rotateY(-s*Math.PI*.5);add(g,green,post,0,0);
  }
  box(mint,post,.387,0,.294,.047,.293,.012);
  box(blue,post,.42,0,.262,.037,.262,.008);
  box(oak,post,1.202,0,.219,1.602,.219,.013);
  for(const y of [.325,1.662,1.959]){
    for(const s of [-1,1]){
      const d=y<.5?.142:.133;
      cyl(blue,post,y,d*s,.036,.016,14,zAxis);
      cyl(gold,post,y,(d+.017)*s,.026,.024,6,zAxis);
      cyl(steel,post+d*s,y,0,.025,.024,6,xAxis);
    }
  }
  // Painted tide bands and a small cast anchor badge on each side of the post.
  for(const y of [.559,1.476]){
    box(buff,post,y,0,.225,.131,.225,.011);
    box(red,post,y,0,.23,.076,.23,.01);
  }
  for(const f of [-1,1]){
    const y=1.035,z=f*.136;
    box(blue,post,y,z-f*.022,.195,.288,.032,.014);
    box(gold,post,y,z-f*.006,.181,.271,.014,.006);
    box(green,post,y,z+f*.001,.164,.252,.011,.005);
    for(const t of [-1,1])cyl(lip,post+t*.064,y+.106,z+f*.011,.007,.011,8,zAxis);
    const az=z+f*.015;
    loop(buff,post,y+.067,az,.023,.006,18);
    box(buff,post,y-.006,az,.014,.129,.013,.005);
    box(buff,post,y+.026,az,.088,.014,.014,.005);
    bend(buff,.008,[[post-.059,y-.028,az],[post-.041,y-.054,az],[post,y-.073,az],
      [post+.041,y-.054,az],[post+.059,y-.028,az]],15,7);
    for(const s of [-1,1])plate(buff,az,.01,[[post+s*.04,y-.032],[post+s*.061,y-.013],[post+s*.067,y-.042]],.002);
  }
  // Forged cantilever, double-sided coach line and scroll under the heel.
  box(green,post,1.827,0,.257,.423,.255,.023);
  for(const y of [1.61,1.73,1.916,2.026])box(mint,post,y,0,.278,.031,.277,.009);
  box(gold,post,2.053,0,.258,.03,.258,.009);
  box(blue,post,2.079,0,.277,.041,.277,.012);
  turned(gold,post,2.088,0,[[0,.081],[.026,.081],[.039,.053],[.054,.047],
    [.069,.058],[.099,.067],[.124,.056],[.15,.026],[.154,0]],20);
  const arch=[[-.281,1.938],[-.206,1.993],[-.1,2.052],[.018,2.087],[.146,2.104],
    [.281,2.104],[.421,2.082],[.51,2.043],[.558,2.073],[.51,2.142],
    [.404,2.183],[.257,2.211],[.094,2.214],[-.075,2.185],[-.223,2.13],[-.308,2.067]];
  plate(green,0,.143,arch,.014);
  for(const s of [-1,1]){
    bend(mint,.013,[[-.271,2.045,s*.071],[-.081,2.126,s*.071],[.099,2.161,s*.071],
      [.258,2.161,s*.071],[.405,2.135,s*.071],[.497,2.094,s*.071]],20,8);
    for(const [x,y] of [[-.23,2.049],[.041,2.154],[.409,2.131]])cyl(gold,x,y,.081*s,.019,.022,10,zAxis);
  }
  bend(green,.029,[[-.268,1.689,0],[-.195,1.749,0],[-.146,1.874,0],[-.129,1.978,0],[-.07,2.078,0]]);
  bend(mint,.019,[[-.138,1.921,0],[-.183,1.902,0],[-.231,1.929,0],[-.225,1.966,0],[-.194,1.975,0]],16);
  cyl(green,.506,2.052,0,.079,.149,24,zAxis);
  for(const s of [-1,1]){
    loop(mint,.506,2.052,s*.076,.064,.01);
    cyl(gold,.506,2.052,s*.078,.038,.024,18,zAxis);
  }
  // Solid clevis, transverse pin and crown nut suspend the bell by its top lug.
  box(blue,bell,2.155,0,.121,.157,.176,.017);
  cyl(gold,bell,2.251,0,.048,.044,6);
  cyl(steel,bell,2.281,0,.024,.021,14);
  for(const s of [-1,1]){
    box(blue,bell,2.051,.062*s,.087,.163,.045,.019);
    cyl(gold,bell,2.012,.087*s,.039,.027,14,zAxis);
    cyl(steel,bell,2.012,.107*s,.02,.021,6,zAxis);
  }
  loop(gold,bell,1.977,0,.061,.025);
  cyl(steel,bell,2.012,0,.022,.183,16,zAxis);
  // Bronze sound bow, flared skirt, waist and crown. The casting is open underneath.
  turned(gold,bell,0,0,[[1.3,.337],[1.309,.355],[1.326,.359],[1.346,.346],[1.365,.323],
    [1.403,.292],[1.45,.264],[1.496,.241],[1.561,.219],[1.633,.204],[1.725,.194],
    [1.786,.179],[1.817,.154],[1.846,.106],[1.852,.077],[1.855,0]],56);
  turned(inside,bell,0,0,[[1.812,0],[1.808,.084],[1.784,.136],[1.748,.153],[1.701,.159],
    [1.61,.169],[1.509,.192],[1.438,.224],[1.369,.267],[1.318,.297],[1.30,.307]],48);
  turned(lip,bell,0,0,[[1.302,.305],[1.294,.307],[1.29,.333],[1.297,.353],
    [1.311,.361],[1.323,.359],[1.327,.348]],56);
  turned(gold,bell,0,0,[[1.836,0],[1.837,.108],[1.857,.093],[1.868,.072],[1.884,.072],
    [1.901,.049],[1.925,.032],[1.925,0]],32);
  for(const [h,r,t,m] of [[1.363,.328,.008,age],[1.381,.314,.01,lip],[1.405,.292,.006,age],
    [1.675,.199,.007,age],[1.699,.196,.009,lip],[1.722,.193,.006,age],[1.859,.09,.007,lip]]){
    turned(m,bell,h,0,[[-t,r-.004],[-.65*t,r+t*.6],[0,r+t],[.65*t,r+t*.6],[t,r-.004]],44);
  }
  // The clapper and its rope are separate pivoting assemblies.
  parent=arm;
  cyl(blue,0,-.282,0,.022,.574,16);
  turned(blue,0,0,0,[[-.705,.014],[-.659,.021],[-.646,.028],[-.625,.055],[-.604,.07],
    [-.58,.081],[-.558,.078],[-.535,.066],[-.514,.041],[-.495,.024]],22);
  cyl(steel,0,-.65,0,.033,.023,14);
  loop(age,0,-drop,0,.039,.012,18);
  parent=rope;
  loop(gold,0,-.046,0,.033,.011,18,Math.PI*.5);
  for(let i=0;i<3;i++){
    const pts=[];
    for(let j=0;j<=60;j++){
      const a=tau*(i/3+5.8*j/60);
      pts.push([.011*Math.cos(a),-.074-.363*j/60,.011*Math.sin(a)]);
    }
    bend(i===0?twist:hemp,.0118,pts,60,6);
  }
  for(const y of [-.093,-.411]){
    cyl(twist,0,y,0,.024,.053,16);
    for(let j=-2;j<=2;j++)cyl(hemp,0,y+.011*j,0,.025,.007,14);
  }
  cyl(age,0,-.453,0,.031,.059,12);
  turned(red,0,-.504,0,[[-.126,0],[-.126,.029],[-.119,.039],[-.105,.044],[-.09,.043],
    [-.071,.033],[-.033,.028],[.033,.028],[.071,.033],[.09,.043],[.105,.044],
    [.119,.039],[.126,.029],[.126,0]],22,xAxis);
  for(const s of [-1,1]){
    cyl(gold,s*.083,-.504,0,.042,.014,20,xAxis);
    cyl(lip,s*.126,-.504,0,.027,.012,20,xAxis);
  }
  for(const [node,pool] of batches){
    for(const [mat,geo] of pool){
      const piece=new THREE.Mesh(mergeGeometries(geo,false),mat);
      piece.name=mat.name;node.add(piece);
    }
  }
  return root;
}
