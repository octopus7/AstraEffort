import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.405,.21,1];

function makeCanvas(width,height,paint,name) {
  if(typeof document==='undefined')return null;
  const el=document.createElement('canvas');
  el.width=width;el.height=height;
  paint(el.getContext('2d'));
  const texture=new THREE.CanvasTexture(el);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.name=name;
  texture.anisotropy=4;
  return texture;
}
function grainMap(){
  return makeCanvas(512,256,g=>{
    let seed=1611;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    g.fillStyle='#e3dfd9';g.fillRect(0,0,512,256);
    for(let j=0;j<360;j++){
      const y=rand()*256;
      g.beginPath();g.moveTo(0,y);
      const bend=(rand()-.5)*8;
      g.bezierCurveTo(173,y+bend,339,y-bend,512,y);
      g.lineWidth=.6+rand()*2.9;
      g.strokeStyle=rand()<.42?'rgba(86,58,39,.16)':'rgba(255,249,223,.31)';
      g.stroke();
    }
    for(let i=0;i<1900;i++){
      g.fillStyle=rand()<.4?'rgba(71,53,43,.2)':'rgba(255,244,202,.24)';
      g.fillRect(rand()*512,rand()*256,rand()*14,rand()*1.25);
    }
  },'Hand-planed oak fibres');
}
const tiles={
  heading:[0,0,2048,280],open:[0,288,2048,288],closed:[0,584,2048,288],
  coal:[0,888,656,834],dock:[672,888,656,705],cart:[1344,888,656,834],
  slip:[672,1608,656,200]
};
function printMap(){
  const cream='#fbe5b7',ink='#233f3b',rust='#9d3925',ochre='#d6a653';
  return makeCanvas(2048,1824,g=>{
    function path(pts,color,w=4,closed=false) {
      g.beginPath();
      pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));
      g.strokeStyle=g.fillStyle=color;g.lineWidth=w;
      if(closed){g.closePath();g.fill()}else g.stroke();
    }
    function rule(x,y,width,h,color){
      g.fillStyle=color;g.fillRect(x,y,width,h);
    }
    function circle(x,y,r,color,width=0) {
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);
      g.fillStyle=g.strokeStyle=color;
      if(width){g.lineWidth=width;g.stroke()}else g.fill();
    }
    function type(text,x,y,width,size,color,face='Georgia'){
      g.save();
      g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+size+'px '+face+',serif';
      g.translate(x,y); g.scale(width/g.measureText(text).width,1);
      g.fillStyle=color;g.fillText(text,0,0);g.restore();
    }
    function star(x,y,r,col){
      path(Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.43:r;
        return [x+d*Math.cos(a),y+d*Math.sin(a)];
      }),col,1,true);
    }
    function anchor(x,y,r,col){
      g.save();g.translate(x,y);g.scale(r/100,r/100);
      g.lineCap='round';
      circle(0,-76,16,col,10);
      path([[0,-59],[0,77]],col,15);
      path([[-46,-38],[46,-38]],col,11);
      for(const s of [-1,1]){
        g.beginPath();g.moveTo(0,78);g.quadraticCurveTo(s*55,68,s*74,19);
        g.strokeStyle=col;g.lineWidth=12;g.stroke();
        path([[s*48,17],[s*81,-8],[s*88,36]],col,1,true);
      }
      g.restore();
    }
    function panel(key,paper,border,draw){
      const [x,y,w,h]=tiles[key];
      g.save();g.translate(x,y);
      rule(0,0,w,h,paper);
      g.lineWidth=5;g.strokeStyle=border;g.strokeRect(14,14,w-28,h-28);
      g.lineWidth=2;g.strokeRect(24,24,w-48,h-48);
      g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore();
    }
    panel('heading','#153e3b',ochre,()=>{
      for(const x of [146,1902])anchor(x,146,86,ochre);
      type('DAY LABOUR',1028,157,1410,197,'#081e22');
      type('DAY LABOUR',1024,149,1410,197,cream);
      for(const x of [269,1779])star(x,141,25,ochre);
    });
    for(const active of [false,true]){
      panel(active?'closed':'open',active?'#243744':'#a13c27',cream,()=>{
        const line=active?'HIRING CLOSED':'HANDS WANTED';
        type(line,1029,162,1580,181,'#331e17');
        type(line,1024,155,1580,181,cream);
        for(const x of [133,1915])star(x,144,56,ochre);
      });
    }
    panel('coal','#edd198',ink,w=>{
      type('COAL HANDS',w/2,110,536,104,ink);
      rule(53,168,550,8,ink);rule(53,180,550,3,ink);
      type('SIX MEN FOR UNLOADING',328,219,520,36,ink);
      for(const s of [-1,1]){
        g.save();g.translate(328,362);g.rotate(s*.74);
        rule(-9,-122,18,233,ink);rule(-36,-124,72,12,ink);
        path([[-42,45],[42,45],[39,103],[0,137],[-39,103]],ink,1,true);
        g.restore();
      }
      type('4s. 6d.',328,573,405,152,rust);
      type('PER DAY',328,666,296,46,ink);
      rule(63,704,530,4,ink);
      type('APPLY AT BERTH 12',328,757,491,50,ink);
    });
    panel('dock','#d7d1ac',ink,()=>{
      type('PORT OFFICE',328,75,390,44,ink);
      rule(68,109,520,3,ink);
      type('DOCKERS',328,190,528,124,rust);
      anchor(328,363,89,ink);
      for(const s of [-1,1])for(let i=0;i<3;i++)rule(328+165*s-59,346+i*18,118,6,ink);
      type('18 HANDS',328,514,480,92,ink);
      type('REPORT TO THE FOREMAN',328,590,495,32,ink);
      type('NO. 3 SHED',328,641,253,39,rust);
    });
    panel('cart','#f4deb0',rust,()=>{
      type('CARTERS',328,128,527,131,ink);
      type('W A N T E D',328,222,421,61,rust);
      const cx=328,cy=398;
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6;
        path([[cx,cy],[cx+117*Math.cos(t),cy+117*Math.sin(t)]],ink,10);
      }
      circle(cx,cy,118,ink,17);circle(cx,cy,135,ink,6);
      circle(cx,cy,26,rust);circle(cx,cy,14,cream);
      for(const x of [115,541])star(x,cy,31,rust);
      type('5/-',328,631,216,159,rust);
      rule(53,713,550,4,rust);
      type('FIRST BELL AT SIX',328,766,480,51,ink);
    });
    panel('slip','#83422d',cream,()=>{
      type('PAY OFFICE',328,85,440,70,cream);type('EAST GATE',328,148,241,35,cream);
    });
    // Low-contrast laid paper grain, fading and small spots of foxing.
    let seed=476;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<21000;i++){
      g.fillStyle=i%2?'rgba(248,224,179,.15)':'rgba(39,24,15,.11)';
      g.fillRect(rand()*2048,rand()*1824,rand()*6,rand()*2);
    }
    for(let i=0;i<280;i++)
      circle(rand()*2048,888+rand()*910,rand()*6,'rgba(108,58,32,.14)');
  },'Dock office signwriting and letterpress notices');
}
export function setState(root,active){
  const roller=root.getObjectByName('Vacancy roller');
  roller.rotation.x=active?Math.PI:0;
}

export function createProp(){
  const root=new THREE.Group(),roller=new THREE.Group();
  root.name='Day labour hiring stand';
  roller.name='Vacancy roller';
  roller.position.set(0,1.705,.158);
  const grain=grainMap();
  if(grain)grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  const paint=(name,color,metalness=.03,roughness=.62,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
  const oak=paint('Honey oak',0xb37443,.02,.67,grain);
  const oakLight=paint('Rubbed oak edges',0xd59655,.02,.67,grain);
  const oakDark=paint('Oiled oak end grain',0x774125,.02,.67,grain);
  const green=paint('Weathered harbour green',0x2f5c54,.03,.62,grain);
  const deep=paint('Deep sea green trim',0x1a403d,.09,.47);
  const copper=paint('Verdigris copper roof',0x42857c,.39,.47);
  const rim=paint('Folded weathered copper',0x69543c,.56,.38);
  const iron=paint('Graphite cast iron',0x39484c,.59,.43);
  const black=paint('Tarred iron',0x263133,.46,.49);
  const brass=paint('Handled brass',0xc89042,.71,.36);
  const paper=paint('Aged rag stock',0xd4b479);
  const type=paint('Letterpress notices and lettering',0xffffff,.01,.73,printMap());
  type.side=THREE.DoubleSide;
  const pi=Math.PI;
  let target=root;
  function place(mat,g,x,y,z,rot){
    const m=new THREE.Mesh(g,mat);
    m.position.set(x,y,z);
    if(rot)m.rotation.set(...rot);
    target.add(m);
    return m;
  }
  function beam(mat,x,y,z,w,h,d,b=.006,rot){
    const g=b?new RoundedBoxGeometry(w,h,d,1,Math.min(b,.45*Math.min(w,h,d))):
      new THREE.BoxGeometry(w,h,d);
    if(grain&&mat.map===grain){
      const {position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++){
        const u=w>h?p.getX(i):p.getY(i), v=w>h?p.getY(i):p.getX(i);
        uv.setXY(i,u*.89+y+.351,(Math.abs(n.getZ(i))>.6?v:p.getZ(i))*3+x);
      }
    }
    return place(mat,g,x,y,z,rot);
  }
  function pin(mat,axis,x,y,z,r,len,n=12){
    const rot=axis==='x'?[0,0,-pi/2]:axis==='z'?[pi/2,0,0]:undefined;
    return place(mat,new THREE.CylinderGeometry(r,r,len,n),x,y,z,rot);
  }
  function stud(x,y,z,r=.013,mat=brass){
    pin(mat,'z',x,y,z,r,r*.8,8);
  }
  function bar(mat,a,b,r,n=10){
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);
    const v=B.clone().sub(A),c=A.add(B).multiplyScalar(.5);
    const m=pin(mat,'y',c.x,c.y,c.z,r,v.length(),n);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
  }
  function plate(mat,points,z,thick,b=.004){
    const s=new THREE.Shape();
    s.moveTo(...points[0]);
    for(const p of points.slice(1))
      p.length===2?s.lineTo(...p):s.quadraticCurveTo(...p);
    s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:thick-2*b,bevelSize:b,
      bevelThickness:b,bevelSegments:1,curveSegments:7}).translate(0,0,-thick/2+b);
    place(mat,g,0,0,z);
  }
  function artwork(key,x,y,z,w,h,angle=0,turned=false,pinned=false){
    const [sx,sy,tw,th]=tiles[key],nx=pinned?10:1,ny=pinned?9:1;
    const g=new THREE.PlaneGeometry(w,h,nx,ny),uv=g.attributes.uv,p=g.attributes.position;
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      uv.setXY(i,(sx+1+u*(tw-2))/2048,1-(sy+1+(1-v)*(th-2))/1824);
      if(pinned) {
        const curl=Math.pow(1-v,4)*(.011+.034*Math.pow(u,6));
        p.setZ(i,curl+.004*Math.sin(u*9+v*3)*Math.pow(1-v,2));
        if(v===0) p.setY(i,p.getY(i)+.004*Math.sin(u*53));
      }
    }
    g.computeVertexNormals();
    place(type,g,x,y,z,[turned?pi:0,0,angle]);
    if(pinned)for(const s of [-1,1]){
      const dx=s*(w/2-.033),dy=h/2-.031;
      stud(x+dx*Math.cos(angle)-dy*Math.sin(angle),
        y+dx*Math.sin(angle)+dy*Math.cos(angle),z+.003,.011,brass);
    }
  }

  // Oak posts stand in bolted, socketed iron shoes.
  for(const s of [-1,1]){
    const x=s*.928;
    beam(black,x,.022,0,.282,.044,.394,.009);
    beam(iron,x,.054,0,.255,.035,.369,.008);
    beam(iron,x,.164,0,.173,.223,.188,.013);
    beam(black,x,.269,0,.185,.038,.205,.006);
    beam(rim,x,.25,0,.179,.012,.195,.004);
    beam(oak,x,1.233,0,.145,1.96,.159,.009);
    beam(oakLight,x-s*.058,1.221,.078,.015,1.823,.01,.003);
    for(const z of [-.139,.139])for(const dx of [-.085,.085])
      pin(rim,'y',x+dx,.078,z,.017,.017,6);
    for(const y of [.13,.218]){
      stud(x,y,.098,.017,black);stud(x,y,-.098,.017,black);
    }
    for(const y of [.407,.672,1.94,2.093]){
      beam(iron,x,y,0,.158,.055,.173,.005);
      stud(x,y,.091,.014);stud(x,y,-.091,.014);
    }
    beam(oakDark,x,2.132,0,.184,.082,.49,.008);
    for(const f of [-1,1]){
      const z=f*.28;
      bar(iron,[x,1.914,.073*f],[x,2.147,z],.021);
      beam(rim,x,2.123,z*.86,.109,.047,.061,.006);
    }
  }
  // The notice case has a sealed tongue-and-groove back and an oak diagonal.
  beam(oakDark,0,1.334,-.038,1.74,1.382,.067,.006);
  for(let i=0;i<13;i++){
    const x=(i-6)*.131;
    beam(green,x,1.331,.006,.13,1.361,.038,.003);
    beam(i%3===1?oak:oakDark,x,1.331,-.074,.128,1.355,.023,.003);
  }
  for(const y of [.691,1.947]){
    beam(oak,0,y,-.104,1.91,.114,.073,.005);
    for(const x of [-.897,-.751,.751,.897])stud(x,y,-.145,.015,iron);
  }
  beam(oak,0,1.317,-.109,1.916,.104,.046,.006,[0,0,.635]);
  for(const s of [-1,1]){
    for(const k of [1,.85,.66])stud(s*.748*k,1.317+s*.55*k,-.135,.013,iron);
    beam(oakDark,s*.831,1.154,.036,.051,.881,.043,.004);
    beam(oakLight,s*.823,1.154,.06,.013,.888,.012,.002);
  }
  beam(oakDark,0,.663,.018,1.754,.125,.136,.008);
  beam(oak,0,.671,.097,1.859,.089,.043,.006);
  beam(oakLight,0,.725,.093,1.91,.027,.147,.004);
  beam(rim,0,.744,.151,1.909,.016,.036,.004);
  for(const x of [-.799,-.575,.575,.799])stud(x,.669,.123,.014,iron);
  beam(oakDark,0,1.561,.036,1.714,.051,.045,.005);
  beam(oakLight,0,1.558,.061,1.684,.012,.014,.002);

  // Mixed runs from three print shops, with older scraps visible underneath.
  for(const [x,y,w,h,a] of [[-.578,1.173,.389,.608,-.098],[.547,1.188,.425,.608,.091],
    [.008,1.255,.449,.45,.128],[-.018,.908,.432,.124,-.119]])
    beam(paper,x,y,.029,w,h,.004,0,[0,0,a]);
  artwork('coal',-.538,1.15,.036,.475,.622,.056,false,true);
  artwork('dock',-.009,1.246,.039,.476,.502,-.034,false,true);
  artwork('cart',.534,1.158,.037,.472,.628,-.067,false,true);
  artwork('slip',-.025,.883,.042,.46,.137,.049,false,true);

  // Brass journals support the two-sided board above the pinned bills.
  for(const s of [-1,1]){
    beam(iron,s*.839,1.705,.084,.073,.164,.19,.011);
    pin(brass,'x',s*.837,1.705,.158,.055,.09,20);
    pin(black,'x',s*.842,1.705,.158,.031,.121,14);
    beam(rim,s*.84,1.705,.186,.097,.092,.051,.007);
    stud(s*.84,1.705,.217,.018);
  }
  target=roller;
  pin(iron,'x',0,0,0,.021,1.71,14);
  beam(oakDark,0,0,0,1.56,.231,.052,.009);
  artwork('open',0,0,.027,1.512,.211);
  artwork('closed',0,0,-.027,1.512,.211,0,true);
  for(const s of [-1,1]){
    beam(brass,s*.766,0,0,.026,.235,.059,.004);
    for(const y of [-.077,.077]){
      stud(.766*s,y,.032,.008,iron);stud(.766*s,y,-.032,.008,iron);
    }
  }
  target=root;
  // Stencilled green fascia below the pressed copper shelter.
  beam(oakDark,0,1.99,.054,1.79,.285,.113,.011);
  beam(oakLight,0,1.991,.105,1.78,.273,.037,.007);
  beam(deep,0,1.99,.129,1.737,.244,.028,.006);
  artwork('heading',0,1.99,.144,1.708,.229);
  for(const x of [-.853,.853])for(const y of [1.885,2.096])stud(x,y,.145,.01);
  plate(green,[[-.994,2.114],[-.993,2.204],[0,2.42],[.993,2.204],
    [.994,2.114]],0,.145,.008);
  beam(oak,0,2.134,0,2.079,.069,.239,.007);
  for(const s of [-1,1]){
    const incline=-s*.214;
    // Small curved knees under the post caps.
    for(const side of [-1,1]){
      plate(oak,[[s*.827,2.134],[s*1.141,2.134],[s*1.141,2.084],
        [s*.989,2.085,s*.973,1.945],[s*.889,1.945]],side*.098,.046,.005);
      stud(s*1.061,2.103,side*.124,.014,iron);
    }
    for(const f of [-1,1]){
      beam(oakDark,.584*s,2.268,f*.242,1.223,.106,.082,.007,[0,0,incline]);
      beam(oakLight,.584*s,2.268,f*.286,1.218,.034,.018,.004,[0,0,incline]);
    }
    beam(oak,.588*s,2.312,0,1.219,.061,.641,.005,[0,0,incline]);
    beam(copper,.592*s,2.347,0,1.224,.024,.694,.005,[0,0,incline]);
    for(let i=1;i<=5;i++){
      const x=i*.213;
      beam(copper,x*s,2.496-x*.217,0,.019,.034,.701,.004,[0,0,incline]);
    }
    for(const f of [-1,1])
      beam(rim,.593*s,2.336,f*.342,1.228,.046,.02,.004,[0,0,incline]);
    pin(rim,'z',s*1.186,2.213,0,.026,.71,14);
  }
  pin(copper,'z',0,2.477,0,.043,.731,18);
  for(const s of [-1,1]){
    pin(rim,'z',0,2.477,s*.364,.046,.026,16);
    stud(0,2.477,s*.383,.023);
    beam(oakDark,0,2.269,s*.084,.068,.247,.052,.006);
    beam(oakLight,.289*s,2.199,.089,.347,.026,.021,.003,[0,0,-s*.186]);
    stud(.45*s,2.166,.107,.012);
  }
  pin(iron,'z',0,2.268,.117,.082,.037,24);
  pin(brass,'z',0,2.268,.138,.071,.014,24);
  pin(deep,'z',0,2.268,.147,.057,.008,24);
  beam(brass,0,2.268,.156,.047,.047,.012,.004,[0,0,pi/4]);

  // Collapse the fixed and rotating assemblies separately to preserve the trunnion.
  function batch(group){
    const batches=new Map();
    for(const mesh of group.children){
      mesh.updateMatrix();
      const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry;
      g.applyMatrix4(mesh.matrix);
      const p=g.attributes.position,n=g.attributes.normal;
      const array=new Float32Array(p.count*3);
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const tone=mesh.material===type?1:1+.065*n.getY(i)
          +.052*Math.sin(7*y-26*x)*Math.cos(24*z+3*y)+.03*Math.sin(34*y+37*x);
        array.set([tone,tone,tone*.97+.03],3*i);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(array,3));
      if(!batches.has(mesh.material))batches.set(mesh.material,[]);
      batches.get(mesh.material).push(g);
    }
    group.clear();
    for(const [mat,list] of batches){
      const m=new THREE.Mesh(mergeGeometries(list),mat);
      m.name=mat.name;
      group.add(m);
    }
  }
  batch(root);batch(roller);
  root.add(roller);
  setState(root,false);
  return root;
}
