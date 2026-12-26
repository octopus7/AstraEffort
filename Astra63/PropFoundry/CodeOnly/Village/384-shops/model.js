import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 마구간 간판. Two-faced sign for a wall perpendicular to X at x=-0.825.
// Place the pivot at the desired clearance above the road.
export const view = [.37,.18,1];

export function createProp() {
  const model=new THREE.Group();
  model.name='마구간 간판';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const PI=Math.PI;
  const wood=[],metal=[],inlay=[],paint=[];
  let seed=48276;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function timber(planks) {
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const g=c.getContext('2d');
    g.fillStyle='#f5f2e9';g.fillRect(0,0,512,512);
    for(let k=0;k<640;k++){
      const x=rand()*512,y=rand()*512,l=7+rand()*131, bend=(rand()-.5)*9;
      g.strokeStyle=rand()<.25?'#fffcd0':'#674437';
      g.globalAlpha=.02+rand()*.145;
      g.lineWidth=k<48?rand()*18:.35+rand()*1.35;
      for(const dx of [0,-512]) {
        g.beginPath();g.moveTo(x+dx,y);
        g.bezierCurveTo(x+.3*l+dx,y+bend,x+.7*l+dx,y-bend,x+l+dx,y);
        g.stroke();
      }
    }
    for(const [x,y] of [[174,381],[98,187],[335,241],[414,425]]) {
      for(let r=4;r<29;r+=4+rand()*4) {
        g.strokeStyle='#623923';g.globalAlpha=.09+rand()*.2;g.lineWidth=1.2;
        g.beginPath();g.ellipse(x,y,r,r*.27,-.08,-2.7,2.6);g.stroke();
      }
    }
    if(planks) for(let j=0;j<7;j++) {
      const y=(j+.5)*512/7;
      g.fillStyle='#442e21';g.globalAlpha=.46;g.fillRect(0,y,512,1.4);
      g.fillStyle='#fffcc3';g.globalAlpha=.39;g.fillRect(0,y+1.5,512,.9);
    }
    const tex=new THREE.CanvasTexture(c);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;
    tex.colorSpace=THREE.SRGBColorSpace;
    return tex;
  }

  // One batch for each finish, with the relief colours carried on vertices.
  let reverse=false;
  function add(batch,geo,color) {
    if(geo.index) geo=geo.toNonIndexed();
    const pt=geo.attributes.position,normal=geo.attributes.normal;
    const c=new THREE.Color(color);
    const tint=[];
    for(let i=0;i<pt.count;i++){
      const y=pt.getY(i),x=pt.getX(i),z=pt.getZ(i);
      let k=.85+Math.min(1,y)*.16;
      if(batch===wood||batch===paint){
        const u=Math.abs(normal.getX(i))>.75?z:x;
        geo.attributes.uv.setXY(i,.5+u*.77,.5+(Math.abs(normal.getY(i))>.74?z:y-.491)*.86);
        k*=.83+.17*Math.abs(normal.getZ(i));
      }
      if(batch===inlay) k*=.78+.22*Math.abs(normal.getZ(i));
      tint.push(k*c.r,k*c.g,k*c.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    if(reverse) geo.rotateY(PI);
    batch.push(geo);
  }
  function batch(list,name,m,r,tex=null){
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,metalness:m,roughness:r,map:tex});
    const mesh=new THREE.Mesh(mergeGeometries(list),mat);
    mesh.name=name;
    model.add(mesh);
  }
  function box(b,x,y,z,w,h,d,r,col){
    add(b,new RoundedBoxGeometry(w,h,d,1,r).translate(x,y,z),col);
  }
  function path(data) {
    const s=new THREE.Shape();
    s.moveTo(...data[0]);
    for(const p of data.slice(1)) {
      if(p.length===2)s.lineTo(...p);
      else if(p.length===4)s.quadraticCurveTo(...p);
      else s.bezierCurveTo(...p);
    }
    s.closePath();
    return s;
  }
  function carve(b,data,z,d,t,col,seg=5) {
    const shape=Array.isArray(data)?path(data):data;
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d,steps:1,bevelEnabled:t>0,
      bevelSegments:1,bevelThickness:t,bevelSize:t,curveSegments:seg});
    add(b,geo.translate(0,0,z),col);
  }
  function oval(b,x,y,z,w,h,d,col,angle=0) {
    add(b,new THREE.SphereGeometry(1,10,6).scale(w,h,d).rotateZ(angle).translate(x,y,z),col);
  }
  function ring(x,y,z,r,t,angle=0,sy=1,col='#80543b') {
    const g=new THREE.TorusGeometry(r,t,6,16).scale(1,sy,1).rotateY(angle);
    add(metal,g.translate(x,y,z),col);
  }
  function curve(data,r,col) {
    const p=new THREE.CatmullRomCurve3(data.map(q=>V(...q)));
    add(metal,new THREE.TubeGeometry(p,18,r,7,false),col);
  }
  const brass='#df9c46',gold='#f5c46b',iron='#404650',ink='#342330';

  // Wall plate and forged brace fastened to the end-grain of the beam.
  box(metal,-.805,1.194,0,.04,.398,.206,.018,iron);
  box(wood,-.013,1.214,0,1.555,.096,.102,.013,'#a8562a');
  box(wood,.728,1.214,0,.11,.12,.125,.022,'#794023');
  for(const x of [-.735,-.378,.378,.69]){
    box(metal,x,1.214,0,.065,.126,.126,.008,iron);
    for(const s of [-1,1]) oval(metal,x,1.212,s*.063,.014,.014,.008,brass);
  }
  for(const y of [1.044,1.351]) for(const z of [-.066,.066]) {
    oval(metal,-.785,y,z,.013,.018,.018,'#a4794b');
  }
  box(metal,.77,1.214,0,.04,.132,.14,.014,brass);
  curve([[-.791,1.348,0],[-.664,1.358,0],[-.494,1.338,0],[-.22,1.27,0]],.016,iron);
  curve([[-.454,1.325,0],[-.53,1.304,0],[-.546,1.27,0],[-.48,1.263,0]],.013,iron);
  box(metal,-.226,1.267,0,.092,.028,.075,.009,iron);
  box(metal,-.498,1.263,0,.062,.019,.057,.007,iron);
  box(metal,-.784,1.349,0,.022,.067,.076,.008,iron);
  for(const x of [-.378,.378]){
    ring(x,1.147,0,.03,.009,0,1,iron);
    ring(x,1.083,0,.027,.009,PI/2,1.49,'#976543');
    ring(x,1.013,0,.028,.009,0,1.34,iron);
    ring(x,.949,0,.027,.009,PI/2,1.39,'#976543');
    box(metal,x,.899,0,.045,.063,.055,.009,iron);
  }
  // The outer blank has a shallow crown and concave returns around the corners.
  const outline=[[0,.971],[.176,.971,.212,.886,.446,.886],[.519,.886],
    [.538,.811,.632,.788],[.632,.225],[.542,.203,.519,.133],[.451,.133],
    [.26,.133,.169,.011,0,.011],[-.169,.011,-.26,.133,-.451,.133],[-.519,.133],
    [-.542,.203,-.632,.225],[-.632,.788],[-.538,.811,-.519,.886],[-.446,.886],
    [-.212,.886,-.176,.971,0,.971]];
  const panel=(sx,sy)=>outline.map(row=>row.map((v,i)=>i%2?.491+(v-.491)*sy:v*sx));
  carve(wood,panel(1,1),-.046,.092,.011,'#844224',8);

  function horse(){
    const mane='#542e28',lock='#934c2e',cream='#f6dda8',honey='#e5a55c';
    const relief=(data,z,d,b,c)=>carve(inlay,data,z,d,b,c);
    // Sable mane curls behind the ivory neck. The last lock curls back over itself.
    relief([[-.067,.74],[.109,.86,.238,.761,.29,.654],[.326,.606,.37,.607],
      [.338,.576,.293,.59],[.372,.528,.304,.466,.393,.42],
      [.335,.386,.298,.416],[.322,.339,.376,.342],
      [.302,.208,.17,.261],[.036,.508]],.078,.032,.006,mane);
    relief([[.013,.749],[.148,.79,.229,.694,.276,.65],
      [.157,.723,.158,.746,.013,.749]],.116,.003,.001,lock);
    relief([[.129,.714],[.282,.66,.223,.516,.333,.465],
      [.216,.497,.239,.614,.129,.714]],.111,.005,.0015,lock);
    relief([[.181,.544],[.226,.471,.219,.331,.331,.349],
      [.207,.282,.201,.466,.181,.544]],.112,.005,.0015,lock);
    // Far ear, cheek, muzzle and a sweeping neck cut.
    relief([[-.126,.741],[-.144,.791,-.122,.847],[-.072,.819,-.04,.754]],.083,.029,.003,honey);
    relief([[-.093,.747],[-.153,.743,-.166,.702,-.19,.639],[-.338,.487],
      [-.38,.449,-.366,.396,-.324,.385],[-.293,.34,-.245,.376,-.22,.408],
      [-.095,.477],[-.057,.478,-.022,.498],[-.024,.412,-.114,.328,-.175,.271],
      [-.087,.179,.153,.185,.256,.278],[.166,.423,.236,.721,.009,.754],
      [.007,.801,-.02,.829,-.067,.858],[-.086,.806,-.091,.77,-.071,.75]],
      .089,.041,.007,cream);
    relief([[-.065,.776],[-.072,.813,-.065,.837],[-.026,.809,-.021,.779]],.137,.002,.0012,'#bd6543');
    relief([[.045,.676],[.191,.552,.082,.327,.229,.277],
      [.122,.223,-.05,.219,-.121,.268],[.015,.296,.141,.485,.045,.676]],
      .136,.004,.001,'#ecc185');
    relief([[-.352,.46],[-.322,.49,-.292,.497],[-.236,.41],
      [-.251,.368,-.303,.364,-.326,.396],[-.359,.404,-.37,.438,-.352,.46]],
      .136,.006,.0015,'#ebb787');
    relief([[-.329,.397],[-.294,.386,-.267,.413],[-.287,.381,-.313,.385,-.329,.397]],
      .144,.003,.0005,ink);
    oval(inlay,-.327,.441,.145,.017,.01,.005,ink,.52);
    // A carved eye under the forelock.
    relief([[-.174,.634],[-.147,.665,-.1,.65],[-.116,.61,-.15,.6,-.174,.634]],
      .137,.006,.001,ink);
    oval(inlay,-.14,.632,.145,.014,.013,.006,'#261d21');
    oval(inlay,-.146,.638,.151,.005,.005,.002,'#fff6cf');
    relief([[-.061,.756],[-.162,.82,-.175,.728,-.233,.722],
      [-.21,.695,-.186,.691,-.151,.704],[-.17,.681,-.203,.678],
      [-.135,.65,-.055,.728,-.061,.756]],.138,.01,.0025,mane);
    // Red leather cheekpiece, noseband and loose rein.
    const leather='#aa3922';
    relief([[-.052,.748],[-.018,.733],[-.081,.55],[-.102,.526],[-.235,.409],
      [-.25,.427],[-.112,.558]],.144,.009,.0017,leather);
    relief([[-.306,.517],[-.285,.54],[-.244,.454,-.202,.422],
      [-.239,.404],[-.298,.46,-.306,.517]],.145,.009,.002,leather);
    carve(inlay,[[-.234,.434],[-.112,.298,.122,.311,.265,.453],
      [.148,.276,-.091,.248,-.247,.413]],.135,.015,.0015,'#7c3826',12);
    ring(-.226,.424,.159,.026,.006,0,1,gold);
    ring(-.096,.546,.157,.022,.005,0,1,brass);
    oval(metal,-.096,.546,.156,.013,.013,.006,gold);
    oval(metal,.249,.433,.135,.014,.014,.022,brass);
    oval(metal,-.042,.724,.155,.009,.009,.005,gold);
    for(const [x,y] of [[-.255,.456],[-.184,.463],[-.152,.491],[-.079,.597],[-.064,.645]]) {
      oval(metal,x,y,.155,.005,.005,.004,brass);
    }
  }
  for(const back of [false,true]) {
    reverse=back;
    carve(wood,panel(.963,.945),.054,.009,.005,'#bf7037',8);
    carve(metal,panel(.914,.882),.064,.005,.003,brass,8);
    carve(paint,panel(.879,.839),.07,.006,.002,'#176260',8);
    for(const s of [-1,1]) {
      for(const y of [.272,.738]) {
        oval(metal,.469*s,y,.078,.022,.022,.007,iron);
        oval(metal,.469*s,y,.085,.013,.013,.007,gold);
      }
      box(metal,.378*s,.865,.059,.04,.077,.038,.006,iron);
      oval(metal,.378*s,.846,.079,.01,.01,.006,brass);
      // A pair of open, punched brass horseshoes flank the carved horse.
      const x=.464*s;
      const shoe=[[-.054,.566],[-.038,.579],[-.021,.569],[-.025,.552],[-.033,.551],
        [-.063,.433,.063,.433,.033,.551],[.025,.552],[.021,.569],[.038,.579],[.054,.566],
        [.112,.379,-.112,.379,-.054,.566]];
      carve(metal,shoe.map(row=>row.map((v,i)=>i%2?v:x+v)),.079,.009,.002,gold,9);
      for(const k of [-1,1])for(const [u,v] of [[.049,.538],[.05,.5],[.033,.468]]) {
        oval(inlay,x+k*u,v,.09,.005,.005,.002,ink);
      }
    }
    horse();
  }
  batch(wood,'Hand cut chestnut',.02,.68,timber(false));
  batch(paint,'Distressed green sign paint',.04,.63,timber(true));
  batch(metal,'Blackened steel and saddle brass',.61,.39);
  batch(inlay,'Carved polychrome horse relief',.04,.56);
  return model;
}
