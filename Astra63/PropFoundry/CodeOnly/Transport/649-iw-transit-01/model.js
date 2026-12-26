import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Twin mechanical notice case. Each enamel tablet has a face for each service.
// The side handle indexes the tablet train by half a turn.
export const view = [.284,.139,1];
export function setState(root,active){
  const evening=Boolean(active), angle=evening?Math.PI:0;
  root.traverse(o=>{
    switch(o.userData.movement){
      case 'tablet':
      case 'winder': o.rotation.x=angle;break;
      case 'hour': o.rotation.z=-(evening?4+40/60:9+10/60)*Math.PI/6;break;
      case 'minute': o.rotation.z=-(evening?40:10)*Math.PI/30;break;
    }
  });
  root.userData.eveningService=evening;
}

// The type, lining, paper grain and dial are drawn at creation. Headless
// geometry consumers can still traverse every moving part without a DOM.
function canvasMap(name,w,h,paint){
  const canvas=typeof document!=='undefined'?document.createElement('canvas'):
    typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):null;
  if(!canvas)return null;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  paint(ctx);
  const t=new THREE.CanvasTexture(canvas);
  t.name=name;
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  return t;
}
function print(c,text,x,y,size,color,width,font='Georgia, "Times New Roman", serif'){
  c.font='bold '+size+'px '+font;
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
  c.fillText(text,x,y,width);
}
function rowSheet(c){
  const services=[
    [
      ['9.15','Ferry Wharf',2],['9.25','Ashcombe',1],['9.42','North Pier',4],['9.55','Dunlow',3],
      ['10.12','Kingscross Bay',1],['10.30','Westerly',4],['10.46','Ironbridge',2],['11.00','Port Elton',3]
    ],[
      ['9.18','Harbour Gate',3],['9.30','Blackwater',4],['9.50','High Moor',2],['10.05','Ferry Wharf',2],
      ['10.20','Dry Dock',3],['10.36','North Pier',1],['10.50','Kingscross Bay',4],['11.09','Ashcombe',2]
    ],[
      ['4.48','Ironbridge',3],['5.00','Dunlow',2],['5.12','West Quay',1],['5.28','Kingscross Bay',4],
      ['5.42','Dry Dock',2],['6.00','Ferry Wharf',1],['6.16','Ashcombe',3],['6.35','North Pier',4]
    ],[
      ['4.51','West Quay',1],['5.05','Ashcombe',4],['5.21','Ferry Wharf',3],['5.40','Port Elton',2],
      ['5.55','Harbour Gate',1],['6.07','Ironbridge',2],['6.23','High Moor',3],['6.48','Westerly',2]
    ]
  ];
  let state=148;
  const rand=()=>{ state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296; };
  for(let k=0;k<4;k++)for(let j=0;j<8;j++){
    const night=k>1,arrive=k%2, [time,town,platform]=services[k][j];
    c.save();c.translate(night?1024:0,(j+arrive*8)*128);
    c.fillStyle=night?(j%2?'#254443':'#203e3e'):(j%2?'#f6deb2':'#fff0cb');
    c.fillRect(0,0,1024,128);
    c.fillStyle=arrive?'#245853':'#88392e';c.fillRect(0,0,235,128);
    c.fillStyle=night?'#bc9658':'#937040';
    c.fillRect(235,0,5,128);c.fillRect(888,0,4,128);
    c.fillStyle='rgba(105,68,34,.11)';
    for(let i=0;i<227;i++)c.fillRect(1023*rand(),128*rand(),rand()*5+.5,rand()*1.6+.5);
    print(c,time,93,69,83,'#fff1cb',164);
    print(c,night?'PM':'AM',204,72,36,'#f4d494',51);
    print(c,town.toUpperCase(),564,69,74,night?'#fae5b4':'#1d383a',597);
    print(c,String(platform),957,69,85,night?'#f4be6d':'#792c23',91);
    c.restore();
  }
}
function lettering(c){
  for(let i=0;i<2;i++){
    c.save();c.translate(i*1024,0);
    c.fillStyle=i?'#195851':'#86362d';c.fillRect(0,0,1024,198);
    c.strokeStyle='#d3a155';c.lineWidth=5;
    c.strokeRect(16,15,992,167);
    print(c,i?'ARRIVALS':'DEPARTURES',512,107,119,'#ffedbb',828);
    for(const x of [62,962]){
      c.save();c.translate(x,99);c.rotate(Math.PI/4);
      c.fillStyle='#efbe70';c.fillRect(-14,-14,28,28);
      c.restore();
    }
    c.fillStyle='#183c3c';c.fillRect(0,198,1024,72);
    for(const [label,x] of [['TIME',118],[i?'FROM':'FOR',562],['PLAT.',954]])
      print(c,label,x,236,46,'#edc980',115);
    c.restore();
  }
  c.save();c.translate(367,648);
  const shade=c.createRadialGradient(-81,-43,70,0,0,350);
  shade.addColorStop(0,'#fff8db');shade.addColorStop(1,'#ead4a4');
  c.fillStyle=shade;c.fillRect(-367,-367,734,734);
  c.strokeStyle='#8d6539';c.lineWidth=5;
  c.beginPath();c.arc(0,0,331,0,Math.PI*2);c.stroke();
  c.lineWidth=3;
  c.beginPath();c.arc(0,0,174,0,Math.PI*2);c.stroke();
  for(let i=0;i<60;i++){
    const hour=i%5===0,a=Math.PI*i/30,w=hour?12:5;
    c.save();c.rotate(a);
    c.fillStyle='#1b2b2e';c.fillRect(-w/2,-315,w,hour?37:22);c.restore();
    if(hour)print(c,String(i===0?12:i/5),226*Math.sin(a),-226*Math.cos(a)+6,92,'#122429',109);
  }
  c.restore();
}
function finishStock(group){
  const packed=new Map();
  for(const o of [...group.children]){
    if(!o.isMesh)continue;
    o.updateMatrix();
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    if(!packed.has(o.material))packed.set(o.material,[]);
    packed.get(o.material).push(g.applyMatrix4(o.matrix));
    group.remove(o);
  }
  for(const [mat,geometries] of packed){
    const o=new THREE.Mesh(mergeGeometries(geometries),mat);
    o.name=mat.name;group.add(o);
  }
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Harbour station arrivals and departures';
  const mat=(name,color,metalness=.32,roughness=.4,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const mahogany=mat('French polished mahogany',0x924e2a,.1,.39);
  const darkwood=mat('Shadowed walnut mouldings',0x562e21,.12,.45);
  const oak=mat('Golden oak edge bead',0xc58242,.14,.39);
  const brass=mat('Burnished brass',0xe0a94f,.68,.29);
  const bronze=mat('Antique bronze',0x966133,.68,.36);
  const cream=mat('Painted cream pinstripe',0xf3d495,.19,.44);
  const green=mat('Baked bottle green enamel',0x205654,.38,.34);
  const bright=mat('Green cast edging',0x3b7770,.39,.37);
  const dark=mat('Oil black iron',0x1e3036,.6,.38);
  const slate=mat('Shaded tablet frame',0x20393b,.27,.57);
  const blue=mat('Blued clock hands',0x152d36,.6,.26);
  const rows=mat('Two-sided printed train tablets',0xeee6d8,.04,.57,canvasMap('Station service cards',2048,2048,rowSheet));
  const ink=mat('Clock face and enamel legends',0xfff5e5,.08,.48,canvasMap('Station lettering and dial',2048,1024,lettering));
  const axes=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)];
  const [X,Y,Z]=axes;
  function moving(name,movement,x,y,z){
    const g=new THREE.Group();
    g.name=name;g.userData.movement=movement;g.position.set(x,y,z);root.add(g);return g;
  }
  function mesh(g,m,x,y,z,group=root){
    const obj=new THREE.Mesh(g,m);
    obj.position.set(x,y,z);group.add(obj);return obj;
  }
  function box(x,y,z,w,h,d,m,r=0,group=root){
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,group);
  }
  function cyl(x,y,z,axis,r,h,m,n=18,group=root){
    const o=mesh(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,group);
    o.quaternion.setFromUnitVectors(Y,axis);return o;
  }
  function turn(x,y,z,axis,path,m,n=22){
    const o=mesh(new THREE.LatheGeometry(path.map(([r,t])=>new THREE.Vector2(r,t)),n),m,x,y,z);
    o.quaternion.setFromUnitVectors(Y,axis);return o;
  }
  function shape(points,z,t,m,b=.005,group=root){
    const poly=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(poly,{depth:t-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
    return mesh(g,m,0,0,z-t/2+b,group);
  }
  function stroke(x,y,u,v,z,r,m,n=8){
    const d=new THREE.Vector3(u-x,v-y,0),o=cyl((x+u)/2,(y+v)/2,z,Y,r,d.length(),m,n);
    o.quaternion.setFromUnitVectors(Y,d.normalize());
  }
  function enamel(g,m,u,v,w,h,height,x,y,z,group=root){
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(u+2+uv.getX(i)*(w-4))/2048,1-(v+2+(1-uv.getY(i))*(h-4))/height);
    }
    return mesh(g,m,x,y,z,group);
  }

  // Clawed feet, a stretcher and turned iron standards carry the cabinet.
  cyl(0,.282,0,X,.026,2.411,green);
  for(const s of [-1,1]){
    const x=s*1.203;
    box(x,.029,0,.259,.058,.636,dark,.014);
    box(x,.067,0,.229,.042,.573,green,.013);
    box(x,.093,0,.171,.029,.41,bright,.012);
    for(const sign of [-1,1])cyl(x,.099,sign*.251,Y,.023,.028,bronze,6);
    turn(x,0,0,Y,[[.111,.1],[.111,.141],[.09,.155],[.074,.218],[.074,.244],
       [.086,.26],[.086,.303],[.063,.338],[.056,.471],[.073,.496],[.073,.519],
       [.089,.551],[.114,.577],[.114,.619],[0,.619]],green,20);
    for(const y of [.145,.284,.504,.582])cyl(x,y,0,Y,y>.57?.116:.088,.014,brass,18);
    cyl(x,.274,0,Z,.061,.157,green,18);
    cyl(x,.274,0,Z,.043,.173,bronze,14);
    cyl(x,.274,0,Z,.027,.191,brass,8);
    const brace=[[.737,.603],[1.19,.603],[1.176,.315],[1.077,.378],[1.01,.451],[.91,.514],[.762,.558]];
    shape(brace.map(([u,v])=>[s*u,v]),0,.077,green,.008);
    for(const sign of [-1,1]){
      stroke(.80*s,.578,1.054*s,.47,sign*.039,.009,bright);
      stroke(1.054*s,.47,1.15*s,.379,sign*.039,.009,bright);
    }
  }

  // Rebated jambs, brass beading and the rear inspection doors.
  box(0,.633,0,2.696,.102,.321,darkwood,.017);
  box(0,.675,0,2.734,.043,.348,oak,.009);
  box(0,.714,0,2.681,.059,.305,mahogany,.011);
  box(0,.721,.156,2.61,.013,.009,brass);
  box(0,1.429,-.071,2.589,1.389,.051,slate,.013);
  for(const x of [-1.277,0,1.277]){
    const outer=!!x;
    box(x,1.433,0,outer?.114:.101,1.425,.269,mahogany,.016);
    box(x,1.427,.132,outer?.092:.074,1.354,.029,darkwood,.01);
    box(x,1.427,.149,outer?.069:.052,1.327,.019,oak,.007);
    box(x,1.427,.16,outer?.013:.008,1.306,.006,brass);
    for(const y of [.795,2.061])cyl(x,y,.161,Z,.021,.021,brass,12);
    box(x,1.441,-.128,outer?.105:.089,1.379,.047,darkwood,.01);
  }
  for(const s of [-1,1]){
    const x=s*.636;
    box(x,1.43,-.119,1.153,1.352,.041,mahogany,.009);
    box(x,1.43,-.14,1.03,1.212,.042,darkwood,.008);
    box(x,1.43,-.157,.982,1.164,.026,oak,.006);
    for(let j=0;j<6;j++)box(x+(j-2.5)*.157,1.43,-.174,.153,1.118,.025,j%2?mahogany:darkwood,.008);
    for(const y of [.955,1.895]){
      box(s*1.183,y,-.173,.218,.069,.044,bronze,.011);
      cyl(s*1.22,y,-.191,Y,.022,.117,brass,12);
      for(const dx of [-.07,.07])cyl(s*1.183+dx,y,-.198,Z,.011,.012,brass,8);
    }
    box(s*.135,1.416,-.194,.069,.154,.029,bronze,.012);
    cyl(s*.135,1.443,-.215,Z,.025,.051,brass,12);
    cyl(s*.135,1.443,-.249,Z,.037,.028,brass,16);
  }

  // Fixed service legends above two banks of numbered pivoting tablets.
  const first=1.745,pitch=.132,axle=.041;
  for(let k=0;k<2;k++){
    const x=k?.635:-.635;
    box(x,1.967,.06,1.185,.302,.108,bronze,.009);
    enamel(new THREE.PlaneGeometry(1.154,.216),ink,k*1024,0,1024,198,1024,x,2.005,.116);
    enamel(new THREE.PlaneGeometry(1.154,.073),ink,k*1024,198,1024,72,1024,x,1.859,.116);
    for(let i=0;i<8;i++){
      const y=first-pitch*i;
      const pin=moving((k?'Arrival ':'Departure ')+(i+1),'tablet',x,y,axle);
      box(0,0,0,1.144,.123,.036,slate,.005,pin);
      for(const side of [-1,1]){
        const face=enamel(new THREE.PlaneGeometry(1.129,.116),rows,side>0?0:1024,
          (k*8+i)*128,1024,128,2048,0,0,side*.0186,pin);
        if(side<0)face.rotation.x=Math.PI;
        cyl(x+side*.58,y,axle,X,.013,.048,brass,8);
      }
      finishStock(pin);
    }
  }
  // The operating crank shares the pivot of the sixth departure/arrival pair.
  const cy=first-5*pitch;
  cyl(1.342,cy,axle,X,.085,.046,bronze,20);
  cyl(1.373,cy,axle,X,.053,.064,brass,20);
  const winder=moving('Changeover crank','winder',1.406,cy,axle);
  box(0,-.084,0,.032,.187,.046,bronze,.011,winder);
  cyl(.002,0,0,X,.034,.05,dark,8,winder);
  cyl(.071,-.168,0,X,.017,.166,brass,12,winder);
  cyl(.097,-.168,0,X,.028,.097,darkwood,16,winder);
  cyl(.152,-.168,0,X,.021,.018,brass,12,winder);
  finishStock(winder);

  // Moulded ogee crest with a hood over the enamel clock.
  box(0,2.135,0,2.697,.072,.331,darkwood,.013);
  box(0,2.181,0,2.773,.057,.377,mahogany,.014);
  box(0,2.21,0,2.797,.023,.386,oak,.007);
  const crest=[[1.23,2.216],[1.156,2.287],[.966,2.303],[.806,2.306],[.65,2.324],
    [.519,2.37],[.41,2.428],[.306,2.499],[.226,2.564],[.141,2.614],[.079,2.635],[0,2.644]];
  const contour=crest.concat(crest.slice(0,-1).reverse().map(([x,y])=>[-x,y]));
  shape(contour,0,.21,green,.012);
  for(const s of [-1,1]){
    for(let i=0;i<crest.length-1;i++){
      const [x,y]=crest[i],[u,v]=crest[i+1];
      stroke(x*s,y+.013,u*s,v+.013,0,.03,mahogany,10);
      stroke(x*s,y-.018,u*s,v-.018,.111,.011,brass);
    }
    for(const z of [-.112,.112]){
      stroke(s*.343,2.274,s*.793,2.274,z,.01,brass);
      stroke(s*.343,2.307,s*.597,2.307,z,.008,cream);
    }
    const x=s*1.276;
    turn(x,2.212,0,Y,[[.051,0],[.051,.025],[.032,.04],[.029,.064],[.048,.079],
      [.048,.105],[.032,.127],[.016,.137],[0,.139]],brass,16);
    cyl(x,2.244,0,Y,.046,.015,bronze,16);
  }
  const y=2.332;
  cyl(0,y,.02,Z,.305,.306,darkwood,48);
  cyl(0,y,-.141,Z,.265,.042,bronze,42);
  cyl(0,y,-.163,Z,.229,.031,green,42);
  cyl(0,y,-.187,Z,.053,.022,bronze,18);
  cyl(0,y,.17,Z,.285,.055,bronze,48);
  turn(0,y,0,Z,[[.237,.181],[.277,.181],[.283,.192],[.281,.204],
      [.273,.214],[.254,.223],[.242,.221],[.237,.213],[.237,.181]],brass,56);
  enamel(new THREE.CircleGeometry(.241,56),ink,0,281,734,734,1024,0,y,.2);
  for(const hour of [true,false]){
    const hand=moving(hour?'Hour hand':'Minute hand',hour?'hour':'minute',0,y,hour?.208:.219);
    const h=hour?.142:.199,w=hour?.014:.008;
    shape([[-w*.77,-.052],[w*.77,-.052],[w*.51,h*.57],[w,h*.718],
      [0,h],[-w,h*.718],[-w*.51,h*.57]],0,.007,blue,.001,hand);
    cyl(0,-.048,0,Z,hour?.016:.012,.008,blue,12,hand);
    finishStock(hand);
  }
  cyl(0,y,.222,Z,.019,.026,bronze,16);
  cyl(0,y,.239,Z,.012,.014,brass,16);
  finishStock(root);
  setState(root,false);
  return root;
}
