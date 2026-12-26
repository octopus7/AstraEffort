import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.83,.47,1];

export function createProp(){
  const root = new THREE.Group(), batches = new Map();
  const { PI, sin, cos } = Math, X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
  const v = a => new THREE.Vector3(...a);
  function surface(name, color, metalness=.08, roughness=.58, map=null) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  function pattern(w,h,paint) {
    if (typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  // Keep draw calls low, including the small fittings and the repeating parts.
  function put(m,g,p=[0,0,0],rot=null) {
    if (rot) {
      if (rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    }
    g.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for(const [material,parts] of batches) {
      const geom=mergeGeometries(parts);
      const obj=new THREE.Mesh(geom,material);
      obj.name=material.name;
      root.add(obj);
    }
    return root;
  }
  function box(m,p,d,b=0,rot=null) {
    put(m,b ? new RoundedBoxGeometry(...d,1,b) : new THREE.BoxGeometry(...d),p,rot);
  }
  const align = dir => new THREE.Quaternion().setFromUnitVectors(v(Y),v(dir).normalize());
  function beam(m,a,b,w,t,r=0) {
    const vec=v(b).sub(v(a));
    box(m,v(a).lerp(v(b),.5).toArray(),[w,vec.length(),t],r,align(vec.toArray()));
  }
  function cyl(m,p,r,h,dir=Y,n=20,top=r) {
    put(m,new THREE.CylinderGeometry(top,r,h,n),p,align(dir));
  }
  function rod(m,a,b,r,n=12) {
    const vec=v(b).sub(v(a));
    cyl(m,v(a).lerp(v(b),.5).toArray(),r,vec.length(),vec.toArray(),n);
  }
  function lathe(m,p,profile,axis=Y,n=24) {
    put(m,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),p,align(axis));
  }
  function ring(m,p,r,t,d,axis=X,n=32) {
    // Rolled ridges on the lips of pulleys.
    const e=Math.min(d,t)*.17;
    lathe(m,p,[[r-e,-d/2],[r,-d/2+e],[r,d/2-e],[r-e,d/2],
      [r-t+e,d/2],[r-t,d/2-e],[r-t,-d/2+e],[r-t+e,-d/2],[r-e,-d/2]],axis,n);
  }
  function cable(m,points,r,segments=16,n=7) {
    const curve=new THREE.CatmullRomCurve3(points.map(v));
    put(m,new THREE.TubeGeometry(curve,segments,r,n,false));
  }
  function plate(m,shape,p,depth,b=.004,rot=[0,-PI/2,0],resolution=5) {
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:b>0,bevelThickness:b,
      bevelSize:b,bevelSegments:1,curveSegments:resolution});
    put(m,g.translate(0,0,-depth/2),p,rot);
  }
  // Ruled textile surface. V follows the actual path length over the rolls.
  function web(m,x,w,pts,unit=1) {
    const vertices=[],uv=[],ids=[];
    let offset=0;
    for(let i=0;i<pts.length;i++) {
      const [y,z]=pts[i];
      if(i) offset+=Math.hypot(y-pts[i-1][0],z-pts[i-1][1]);
      for(const s of [0,1]) {
        vertices.push(x+(s-.5)*w,y,z);
        uv.push(s,1-offset/unit);
      }
      const j=i*2;
      if(i) ids.push(j-2,j,j-1,j,j+1,j-1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ids); g.computeVertexNormals();
    m.side=THREE.DoubleSide;
    put(m,g);
  }
  function woodgrain() {
    return pattern(512,128,(c,w,h)=>{
      c.fillStyle='#fff6e8';c.fillRect(0,0,w,h);
      for(let i=0;i<130;i++) {
        c.strokeStyle=i%8?'rgba(102,48,19,.085)':'rgba(69,26,13,.19)';
        c.beginPath();
        for(let x=0;x<=w;x+=8) {
          const y=i*.99+1.4*sin(x*PI/128+i*.21)+3*cos(x*PI/256+i*.07);
          c.lineTo(x,y);
        }
        c.stroke();
      }
    });
  }
  const grain=woodgrain();
  root.name="Shuttle power loom";
  const green=surface('Deep green castings',0x215758,.43,.38),
        edge=surface('Polished teal enamel',0x39817a,.32,.32),
        dark=surface('Oiled wrought iron',0x28363f,.58,.4),
        steel=surface('Nickelled steel',0x9eaeae,.7,.28),
        gold=surface('Hand polished brass',0xe3a64f,.62,.32),
        bronze=surface('Dull phosphor bronze',0xb5743e,.57,.4),
        red=surface('Oxblood flywheel lacquer',0xb6422d,.37,.33),
        oak=surface('Honey maple',0xb56b38,.04,.51,grain),
        aged=surface('Walnut stained oak',0x774025,.08,.55,grain),
        twine=surface('Unbleached cord',0xe2c48b,0,.95),
        ivory=surface('Flax warp',0xead8b2,0,.88),
        leather=surface('Worn leather',0x8b3c26,.03,.65);
  const broadcloth=surface('Woven indigo and madder damask',0xffffff,0,.87,pattern(1024,768,(c,w,h)=>{
    function stripe(col,y,t){ c.fillStyle=col;c.fillRect(0,y,w,t); }
    stripe('#33638b',0,h);
    for(const y of [225,586]){
      for(const s of [-1,1]){
        stripe('#e5b556',y+s*86-2,4); stripe('#fff3cd',y+s*99-2,5);
        stripe('#172f59',y+s*73-5,10); stripe('#c45a35',y+s*62-6,12);
      }
      stripe('#193f65',y-56,112);
      for(let i=0;i<12;i++){
        const x=72+80*i;
        for(const [r,col] of [[41,'#fff2c3'],[28,'#327181'],[16,'#e2a63a']]){
          c.fillStyle=col;c.beginPath();
          c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.fill();
        }
        c.fillStyle='#ffe0a4';
        for(const s of [-1,1]) c.fillRect(x+34,y+s*36-5,10,10);
      }
    }
    for(const end of [0,w]) {
      const s=end===0?1:-1;
      for(const [x,t,col] of [[0,32,'#182f54'],[2,8,'#efe5c5'],[19,7,'#d39b46'],[39,3,'#f3d799']]){
        c.fillStyle=col;c.fillRect(end+s*x,0,s*t,h);
      }
    }
    for(let i=0;i<w;i+=4){c.fillStyle='rgba(245,235,211,.11)';c.fillRect(i,0,1,h)}
    for(let i=0;i<h;i+=4)stripe('rgba(0,0,0,.18)',i,1);
  }));
  const warp=surface('Warp ends under tension',0xffffff,0,.82,pattern(1024,32,(c,w,h)=>{
    c.fillStyle='#e4c892';c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=8){
      c.fillStyle='#947e62';c.fillRect(i,0,1.5,h);
      c.fillStyle='#ffefd0';c.fillRect(i+2,0,2,h);
    }
    c.fillStyle='#49677b';
    for(let i of [8,22,1002,1016])c.fillRect(i,0,5,h);
  }));
  // The loom's two cast cheeks have arched openings over the tappet shaft.
  const frame=new THREE.Shape();
  frame.moveTo(-.765,.065).lineTo(-.715,.95).quadraticCurveTo(-.71,1.02,-.65,1.02)
    .lineTo(.69,1.02).lineTo(.752,.065).lineTo(.602,.065).lineTo(.55,.37)
    .bezierCurveTo(.515,.602,.245,.586,.195,.345).lineTo(.15,.24).lineTo(-.198,.24)
    .lineTo(-.23,.356).bezierCurveTo(-.31,.62,-.532,.57,-.575,.325)
    .lineTo(-.618,.065).closePath();
  for(const s of [-1,1]){
    const hole=new THREE.Path();
    hole.moveTo(s*.16,.896).lineTo(s*.535,.896).quadraticCurveTo(s*.59,.896,s*.58,.82)
      .lineTo(s*.55,.643).quadraticCurveTo(s*.545,.56,s*.44,.585)
      .lineTo(s*.16,.746).quadraticCurveTo(s*.06,.86,s*.16,.896);
    frame.holes.push(hole);
  }
  for(const s of [-1,1]) {
    const x=.899*s;
    plate(green,frame,[x,0,0],.082,.012);
    for(const t of [-1,1]) {
      box(dark,[x,.027,t*.682],[.214,.054,.267],.016);
      box(edge,[x,.073,t*.682],[.149,.055,.211],.01);
      for(const z of [.585,.778]) cyl(bronze,[x,.06,z*t],.024,.029,Y,6);
      beam(edge,[x+s*.046,.109,t*.693],[x+s*.046,.92,t*.632],.023,.044,.008);
      beam(green,[x,1,t*.47],[x,1.52,-.132],.067,.075,.009);
      box(edge,[x,1.048,t*.47],[.121,.066,.142],.012);
      cyl(gold,[x+s*.064,1.046,.47*t],.016,.015,X,8);
      cyl(green,[x,.58,t*.598],.122,.129,X);
      cyl(bronze,[x+s*.078,.58,t*.598],.082,.047,X);
      cyl(dark,[x+s*.105,.58,t*.598],.044,.03,X,10);
      cyl(steel,[x+s*.125,.58,t*.598],.026,.023,X,6);
      cyl(edge,[x,.963,t*.628],.092,.118,X);
      cyl(dark,[x+s*.064,.963,t*.628],.056,.02,X);
      cyl(gold,[x+s*.082,.963,t*.628],.031,.024,X,8);
    }
    box(edge,[x,.976,0],[.136,.074,1.444],.011);
    box(green,[x,1.294,-.136],[.095,.613,.093],.01);
    box(edge,[x,1.577,-.136],[.14,.108,.196],.013);
    cyl(gold,[s*.978,1.58,-.136],.034,.025,X,6);
    box(edge,[x,.595,-.105],[.135,.245,.244],.024);
    cyl(bronze,[x,.595,-.105],.093,.201,X);
    // Sight-feed lubricator on each crank bearing.
    cyl(gold,[x+s*.052,.755,-.105],.022,.093);
    cyl(bronze,[x+s*.052,.803,-.105],.037,.044,Y,14);
    cyl(gold,[x+s*.052,.825,-.105],.042,.013,Y,14);
    cyl(dark,[x+s*.052,.837,-.105],.014,.019,Y,10);
  }
  for(const z of [-.574,.574]) {
    box(green,[0,.248,z],[1.83,.091,.082],.012);
    box(edge,[0,.263,z+.041],[1.78,.017,.009]);
    for(const s of [-1,1]) box(green,[s*.827,.256,z],[.117,.136,.129],.012);
  }
  cyl(steel,[0,.595,-.105],.046,2.507,X);
  cyl(dark,[0,.335,0],.034,1.927,X);
  for(const s of [-1,1]) {
    cyl(bronze,[.298*s,.58,-.105],.111,.064,X);
    rod(dark,[.32*s,.489,-.105],[.32*s,.336,0],.025);
    cyl(gold,[.32*s,.336,0],.052,.087,X,12);
    beam(aged,[.32*s,.336,0],[.32*s,.155,.724],.055,.056,.009);
  }
  box(oak,[0,.151,.698],[.852,.061,.154],.014,[-.12,0,0]);
  for(const x of [-.322,.322]) cyl(dark,[x,.18,.71],.016,.02,Y,8);
  // Exposed rings with tapered keyed spokes.
  function wheel(x,y,z,r,rim,spokes,d,col,face=1) {
    const p=[x,y,z];
    ring(col,p,r,rim,d,X,40);
    ring(bronze,[x+face*d*.475,y,z],r-.005,.009,.012,X,40);
    for(let i=0;i<spokes;i++){
      const a=2*PI*i/spokes;
      const end=[x,y+(r-rim*.55)*cos(a),z+(r-rim*.55)*sin(a)];
      cyl(col,v(p).lerp(v(end),.5).toArray(),r*.087,v(end).distanceTo(v(p)),[0,cos(a),sin(a)],8,r*.045);
    }
    cyl(col,p,r*.198,d*1.51,X);
    cyl(gold,[x+face*d*.8,y,z],r*.14,.037,X);
    cyl(dark,[x+face*(d*.8+.021),y,z],r*.089,.037,X,8);
    cyl(steel,[x+face*(d*.8+.043),y,z],r*.057,.012,X,10);
  }
  wheel(1.121,.595,-.105,.457,.056,6,.082,red);
  ring(steel,[1.121,.595,-.105],.46,.008,.05,X,48);
  wheel(-1.122,.595,-.105,.36,.042,6,.156,green,-1);
  ring(leather,[-1.122,.595,-.105],.366,.012,.109,X,40);
  wheel(1.076,.58,.598,.182,.035,5,.061,dark);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    box(bronze,[1.076,.58+.19*cos(a),.598+.19*sin(a)],[.056,.031,.025],0,[a,0,0]);
  }
  // Off-centre wrist pins drive the sley via the lower sword pivots.
  for(const s of [-1,1]) {
    const x=s*1.236;
    cyl(bronze,[s*1.191,.711,.096],.043,.128,X);
    beam(aged,[x,.711,.096],[x,.865,.364],.04,.052,.007);
    for(const [y,z] of [[.711,.096],[.865,.364]]) {
      cyl(dark,[x,y,z],.049,.06,X);
      cyl(gold,[x+s*.04,y,z],.027,.028,X,6);
    }
    cyl(steel,[1.038*s,.865,.364],.024,.404,X);
    beam(green,[s*.83,.316,.126],[s*.83,.98,.298],.06,.084,.01);
    cyl(gold,[s*.83,.316,.126],.066,.097,X);
  }
  cyl(steel,[0,.316,.126],.03,1.796,X);
  // Warp beam, back rest, and the fully wound take-up roll.
  for(const s of [-1,1]) {
    cyl(aged,[0,.58,s*.598],.098,1.838,X,24);
    cyl(oak,[0,.963,s*.628],.076,1.838,X,24);
    for(const e of [-1,1]){
      cyl(bronze,[.813*e,.58,.598*s],.121,.044,X);
      cyl(gold,[.815*e,.963,.628*s],.084,.035,X);
      cyl(oak,[.686*e,.58,.598*s],.165,.025,X,30);
    }
  }
  cyl(ivory,[0,.58,-.598],.159,1.33,X,36);
  cyl(surface('Indigo wound cloth',0x254269,0,.86),[0,.58,.598],.157,1.328,X,36);
  web(warp,0,1.336,[[.581,-.759],[.982,-.706],[1.023,-.677],[1.043,-.628],
      [1.059,-.16],[1.05,.02],[1.044,.292]],.64);
  for(let i=0;i<=50;i++) {
    const x=(i-25)*.0264;
    rod(twine,[x,1.043,-.628],[x,1.136,-.21],.0029,4);
    rod(ivory,[x,1.136,-.21],[x,1.044,.292],.0029,4);
  }
  const clothPath=[[1.044,.291],[1.044,.628]];
  for(let i=1;i<=8;i++) {
    const a=i*.181;
    clothPath.push([.963+.081*cos(a),.628+.081*sin(a)]);
  }
  for(let i=0;i<=22;i++) {
    const a=1.44+i*.198;
    clothPath.push([.58+.161*cos(a),.598+.161*sin(a)]);
  }
  web(broadcloth,0,1.332,clothPath,.965);
  // Oak top beam with twin counterbalance pulleys and two heddle leaves.
  box(aged,[0,1.597,-.137],[2.056,.116,.117],.013);
  box(oak,[0,1.651,-.137],[2.064,.044,.14],.009);
  for(const s of [-1,1]) {
    const x=s*.539;
    box(bronze,[s*.89,1.61,-.137],[.055,.148,.156],.006);
    box(green,[x,1.528,-.137],[.103,.067,.13],.01);
    cyl(dark,[x,1.496,-.137],.098,.066,X,24);
    cyl(gold,[x,1.496,-.137],.052,.076,X);
    cable(twine,[[x,1.239,-.239],[x,1.497,-.239],[x,1.579,-.196],
      [x,1.59,-.138],[x,1.574,-.066],[x,1.499,-.035],[x,1.299,-.035]],.011);
  }
  for(const [z,y] of [[-.238,1.245],[-.035,1.306]]){
    for(const Y0 of [y,y-.469]){
      box(oak,[0,Y0,z],[1.642,.061,.052],.008);
      for(const s of [-1,1]){
        box(bronze,[s*.757,Y0,z],[.058,.073,.069],.005);
        cyl(gold,[s*.757,Y0,z+.039],.012,.012,Z,8);
      }
    }
    for(const s of [-1,1]) box(aged,[s*.76,y-.234,z],[.044,.48,.042],.006);
    for(let j=0;j<=40;j++){
      const x=(j-20)*.033+(z<-.1?.006:-.006);
      box(j%4===0?twine:ivory,[x,y-.235,z],[.004,.429,.005]);
    }
  }
  // Reed, race board and the open shuttle with a copper-tipped pirn.
  box(oak,[0,.993,.315],[2.164,.076,.201],.011);
  for(const s of [-1,1]) {
    box(aged,[s*.907,1.065,.315],[.346,.08,.204],.012);
    box(dark,[s*.91,1.097,.312],[.263,.024,.119],.006);
    box(gold,[s*1.035,1.074,.316],[.042,.097,.216],.007);
    box(green,[s*.793,1.102,.177],[.071,.286,.059],.011);
  }
  box(aged,[0,1.214,.175],[1.658,.069,.065],.01);
  box(oak,[0,1.24,.175],[1.67,.032,.071],.008);
  for(let j=-34;j<=34;j++) box(j%5===0?bronze:steel,[j*.022,1.09,.175],[.006,.217,.012]);
  for(const s of [-1,1]){
    box(bronze,[.748*s,1.22,.175],[.057,.091,.079],.005);
    cyl(gold,[.748*s,1.22,.219],.012,.012,Z,8);
  }
  const boat=new THREE.Shape();
  boat.moveTo(-.279,0).quadraticCurveTo(-.149,.101,.228,.022).lineTo(.279,0)
    .quadraticCurveTo(.149,-.101,-.228,-.022).closePath();
  const well=new THREE.Path(); well.absellipse(0,0,.169,.035,0,PI*2);
  boat.holes.push(well);
  plate(aged,boat,[.227,1.079,.351],.048,.005,[-PI/2,0,0],9);
  cyl(gold,[.227,1.079,.351],.009,.385,X,12);
  cyl(red,[.223,1.079,.351],.029,.216,X,14,.018);
  for(const s of [-1,1]) cyl(gold,[.227+s*.235,1.108,.351],.012,.006,Y,8);
  return finish();
}

