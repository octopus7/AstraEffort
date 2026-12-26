import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.615,.382,1];

export function createProp() {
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
    put(m,b ? new RoundedBoxGeometry(...d,1,Math.min(b,.44*Math.min(...d))) : new THREE.BoxGeometry(...d),p,rot);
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
    put(m,toCreasedNormals(g.translate(0,0,-depth/2),.48),p,rot);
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
  root.name='Dressmaker’s treadle sewing station';
  const grain=woodgrain();
  const frame=surface('Blue black Japanned iron',0x263b42,.54,.32),
        ridge=surface('Cast fillet edges',0x436368,.45,.32),
        black=surface('Deep bottle green lacquer',0x113437,.42,.22),
        shadow=surface('Dark iron recesses',0x1f2528,.52,.43),
        gold=surface('Gilt ornament',0xeab961,.59,.28),
        brass=surface('Antique brass fittings',0xac6630,.61,.32),
        steel=surface('Bright steel',0xc2c9cb,.74,.24),
        walnut=surface('Black walnut',0x834626,.11,.43,grain),
        oak=surface('Polished tiger oak',0xc48346,.06,.35,grain),
        heart=surface('Reddish mahogany',0x693621,.09,.44,grain),
        maple=surface('Turned maple',0xe0b57d,.03,.47,grain),
        belting=surface('Oxhide belt',0x974125,.1,.58),
        thread=surface('Madder red thread',0xbe3c31,0,.88),
        ecru=surface('Ecru thread',0xf7dfaf,0,.92);
  // Pierced cast-iron end standards. The large wheel sits outside the right end.
  const casting=new THREE.Shape();
  casting.moveTo(-.255,.036).lineTo(-.236,.09)
    .quadraticCurveTo(-.201,.115,-.175,.19).lineTo(-.108,.365)
    .bezierCurveTo(-.076,.47,-.194,.551,-.211,.718)
    .lineTo(-.161,.718).bezierCurveTo(-.144,.59,-.026,.545,0,.453)
    .bezierCurveTo(.026,.545,.144,.59,.161,.718)
    .lineTo(.211,.718).bezierCurveTo(.194,.551,.076,.47,.108,.365)
    .lineTo(.175,.19).quadraticCurveTo(.201,.115,.236,.09)
    .lineTo(.255,.036).lineTo(.196,.036)
    .bezierCurveTo(.146,.11,.063,.166,0,.334)
    .bezierCurveTo(-.063,.166,-.146,.11,-.196,.036).closePath();
  const opening=new THREE.Path();
  opening.absarc(0,.396,.054,0,PI*2);
  casting.holes.push(opening);
  for(const s of [-1,1]) {
    const x=.24*s;
    plate(frame,casting,[x,0,0],.024,.004);
    box(frame,[x,.713,0],[.057,.04,.48],.006);
    box(ridge,[x,.695,0],[.042,.013,.412],.003);
    box(frame,[x,.189,0],[.028,.027,.319],.005);
    ring(ridge,[x,.394,0],.09,.026,.041,X,22);
    for(const d of [-1,1]){
      cyl(shadow,[x,.022,.223*d],.022,.033,X,16);
      cyl(brass,[x,.022,.223*d],.009,.039,X,8);
      box(frame,[x,.049,.223*d],[.052,.031,.088],.007);
      cyl(ridge,[x,.19,.149*d],.026,.041,X,14);
      cyl(brass,[x+s*.023,.19,.149*d],.013,.013,X,6);
      rod(frame,[x,.346,.039*d],[x,.193,.067*d],.009,8);
      cable(ridge,[[x+s*.014,.076,.212*d],[x+s*.014,.214,.147*d],
        [x+s*.014,.392,.091*d],[x+s*.014,.636,.174*d],[x+s*.014,.694,.185*d]],.0065,10,6);
      cable(frame,[[x,.682,.061*d],[x,.593,.067*d],[x,.574,.011*d],
        [x,.62,.016*d],[x,.624,.033*d]],.008,10,6);
      rod(frame,[x,.39,.072*d],[x,.39,0],.01,8);
    }
    cyl(frame,[x,.391,0],.036,.054,X,16);
    cyl(brass,[x,.391,0],.018,.064,X,8);
  }
  // Foot board, pivot bar, pitman and cast stretcher with a pierced oval.
  cyl(frame,[0,.194,.073],.012,.52,X,14);
  for(const s of [-1,1]){
    cyl(brass,[.22*s,.194,.073],.017,.035,X,12);
    cyl(brass,[.261*s,.194,.073],.014,.017,X,8);
    box(frame,[s*.171,.195,.077],[.023,.023,.213],.005,[.18,0,0]);
    box(ridge,[0,.195-.0174*s,.077+.095*s],[.352,.029,.022],.005,[.18,0,0]);
  }
  for(let j=-8;j<=8;j++) box(frame,[j*.0181,.198,.077],[.01,.014,.185],0,[.18,0,0]);
  box(ridge,[0,.205,.077],[.326,.009,.014],.003,[.18,0,0]);
  cyl(frame,[0,.192,-.144],.018,.493,X,12);
  box(frame,[0,.559,-.141],[.493,.03,.027],.006);
  for(const s of [-1,1]) {
    cable(frame,[[.237*s,.544,-.128],[.175*s,.442,-.128],
      [.092*s,.401,-.128],[.181*s,.277,-.135],[.237*s,.199,-.144]],.016,11,8);
    rod(ridge,[.23*s,.396,-.129],[.076*s,.396,-.129],.009,8);
    rod(frame,[.24*s,.4,-.135],[.24*s,.39,0],.013);
    rod(frame,[.24*s,.556,-.141],[.24*s,.555,-.103],.013);
    cyl(brass,[s*.204,.396,-.119],.011,.014,Z,8);
  }
  ring(frame,[0,.397,-.131],.104,.017,.032,Z,24);
  ring(brass,[0,.397,-.114],.092,.007,.009,Z,24);
  rod(frame,[0,.56,-.129],[0,.504,-.129],.012);
  rod(frame,[0,.301,-.129],[0,.194,-.144],.012);
  function wheel(x,y,z,r,d,n,paint,lip) {
    const p=[x,y,z];
    ring(paint,p,r,.129*r,d,X,36);
    for(const s of [-1,1]) ring(lip,[x+s*d*.46,y,z],r*1.022,r*.058,d*.17,X,36);
    for(let i=0;i<n;i++){
      const a=2*PI*i/n+.19;
      rod(paint,p,[x,y+.91*r*cos(a),z+.91*r*sin(a)],r*.044,8);
    }
    cyl(paint,p,r*.192,d*1.59,X,18);
    cyl(brass,[x+d*.841,y,z],.137*r,d*.25,X,16);
    cyl(lip,[x+d*1.01,y,z],r*.094,d*.33,X,8);
  }
  wheel(.295,.391,0,.188,.029,7,frame,ridge);
  cyl(steel,[.267,.391,0],.015,.087,X);
  rod(frame,[.308,.391,0],[.308,.286,.119],.012,10);
  cyl(brass,[.316,.286,.119],.017,.054,X,12);
  beam(walnut,[.339,.286,.119],[.339,.174,.162],.012,.018,.003);
  cyl(steel,[.252,.174,.162],.007,.198,X,10);
  for(const [y,z] of [[.286,.119],[.174,.162]]){
    cyl(frame,[.339,y,z],.017,.019,X,14);
    cyl(gold,[.353,y,z],.009,.012,X,8);
  }
  // Breadboard-edged oak top, molded fall and matched drawers.
  box(heart,[0,.728,0],[1.117,.034,.526],.011);
  box(walnut,[0,.746,0],[1.153,.031,.556],.009);
  box(oak,[0,.761,0],[1.165,.023,.567],.009);
  box(maple,[0,.751,0],[1.157,.004,.56],.002);
  for(const s of [-1,1]) {
    const x=.462*s;
    box(walnut,[x,.605,-.023],[.182,.218,.414],.009);
    box(heart,[x,.5,-.023],[.197,.026,.439],.009);
    box(heart,[x,.698,-.023],[.192,.037,.432],.007);
    box(heart,[x,.604,.189],[.176,.181,.022],.004);
    for(const y of [.56,.646]){
      box(oak,[x,y,.202],[.162,.079,.026],.006);
      box(walnut,[x,y,.219],[.135,.055,.013],.005);
      box(oak,[x,y,.225],[.111,.036,.007],.003);
      cyl(brass,[x,y,.23],.017,.007,Z);
      cyl(gold,[x,y,.241],.009,.019,Z,12,.016);
      cyl(gold,[x,y,.25],.015,.005,Z,16,.012);
    }
    box(heart,[x+s*.091,.602,-.021],[.006,.14,.333],.003);
    box(walnut,[x+s*.097,.602,-.021],[.011,.119,.301],.005);
    for(const k of [-1,1]){
      box(heart,[x+.084*k,.6,.207],[.014,.174,.046],.004);
      box(maple,[x+.084*k,.6,.23],[.004,.165,.002]);
    }
    box(heart,[.555*s,.772,0],[.009,.003,.535]);
    box(walnut,[.433*s,.773,0],[.003,.003,.519]);
    box(heart,[0,.773,.255*s],[1.111,.003,.006]);
    box(walnut,[0,.773,.243*s],[1.111,.003,.003]);
  }
  box(walnut,[-.035,.676,.186],[.626,.08,.055],.01);
  box(heart,[-.035,.657,.187],[.635,.014,.057],.006);
  box(oak,[-.035,.68,.213],[.523,.048,.009],.004);
  cyl(brass,[-.035,.677,.22],.016,.009,Z,16);
  cyl(shadow,[-.035,.68,.226],.005,.004,Z,10);
  box(shadow,[-.035,.674,.226],[.005,.01,.003]);
  // Two belt cutouts in the top and the round leather transfer cord.
  for(const [sgn,z1,z2] of [[1,.181,.053],[-1,-.187,-.108]]){
    const slotZ=z1+(z2-z1)*.64;
    box(heart,[.295,.775,slotZ],[.033,.005,.054],.002);
    box(shadow,[.295,.778,slotZ],[.018,.005,.043],.002);
    rod(belting,[.295,.414,z1],[.295,1.003,z2],.0055,7);
  }
  // Swept swan-neck arm with an internal open throat and flared pillar.
  box(heart,[-.024,.773,-.028],[.551,.012,.278],.005);
  box(black,[-.024,.783,-.028],[.521,.019,.248],.008);
  box(gold,[-.024,.792,-.028],[.497,.003,.227],.001);
  box(black,[-.024,.794,-.028],[.491,.003,.221],.001);
  box(steel,[-.191,.796,-.028],[.145,.005,.127],.002);
  box(steel,[.15,.795,-.028],[.128,.004,.079],.001);
  const arm=new THREE.Shape();
  arm.moveTo(.061,.797).lineTo(.221,.797).lineTo(.221,.818)
    .bezierCurveTo(.177,.849,.203,.913,.222,.983)
    .quadraticCurveTo(.239,1.053,.165,1.056)
    .bezierCurveTo(.064,1.066,-.056,1.02,-.145,1.054)
    .quadraticCurveTo(-.21,1.078,-.221,1.027)
    .lineTo(-.211,.927).quadraticCurveTo(-.174,.903,-.139,.932)
    .quadraticCurveTo(-.133,.977,-.072,.966)
    .bezierCurveTo(.061,.952,.11,.959,.095,.864)
    .quadraticCurveTo(.093,.838,.061,.819).closePath();
  plate(black,arm,[0,0,-.028],.081,.012,[0,0,0],8);
  box(black,[.144,.803,-.028],[.195,.026,.142],.011);
  box(gold,[.144,.814,-.028],[.177,.004,.121],.002);
  box(black,[.144,.824,-.028],[.167,.018,.116],.008);
  cyl(black,[-.177,.969,-.028],.059,.084,Y,20,.054);
  cyl(brass,[-.177,.922,-.028],.052,.014,Y,20);
  cyl(steel,[-.177,.914,-.028],.051,.007,Y,20);
  // The inlaid borders are actual geometry on both faces.
  for(const z of [.026,-.082]){
    cable(gold,[[-.197,1.036,z],[-.165,1.044,z],[-.068,1.025,z],
      [.104,1.044,z],[.185,1.039,z],[.213,1.007,z],[.189,.91,z],[.189,.851,z],[.201,.831,z]],.0026,26,6);
    cable(gold,[[-.134,.964,z],[-.086,.981,z],[.043,.979,z],
      [.101,.951,z],[.115,.886,z],[.1,.834,z]],.0024,18,5);
    ring(gold,[.148,.994,z],.028,.004,.003,Z,20);
    cyl(brass,[.148,.994,z],.019,.004,Z,14);
    cyl(gold,[.148,.994,z],.011,.008,Z,8);
    for(let j=0;j<6;j++){
      const x=-.103+j*.036, y=1.003+.008*sin(j*.54-.81);
      box(j%2?brass:gold,[x,y,z],[.014,.014,.004],0,[0,0,.7854]);
    }
    for(const d of [-1,1]){
      cable(gold,[[.142,.843,z],[.15,.872,z],[.151+d*.021,.9,z],
        [.15+d*.019,.92,z],[.15,.935,z]],.0027,10,5);
    }
    box(gold,[.15,.939,z],[.014,.014,.004],0,[0,0,.7854]);
  }
  // Needle carriage, tension spring, lever and pressure foot.
  for(const x of [-.194,-.163]) {
    cyl(steel,[x,.878,-.028],.0066,.112,Y,12);
    cyl(gold,[x,.857,-.028],.009,.018,Y,12);
  }
  cyl(steel,[-.194,.815,-.028],.0021,.041,Y,8);
  box(steel,[-.17,.819,-.028],[.024,.012,.022],.003);
  box(steel,[-.171,.806,-.025],[.016,.009,.046],.003);
  cyl(brass,[-.185,1.067,-.028],.017,.027,Y,14);
  cyl(steel,[-.185,1.091,-.028],.014,.027,Y,12);
  for(const [radius,z,col] of [[.025,.031,brass],[.021,.042,gold],[.014,.055,steel],[.012,.065,brass]])
    cyl(col,[-.176,.977,z],radius,.014,Z,16);
  rod(steel,[-.199,1.018,.014],[-.213,1.082,.043],.0045,8);
  ring(steel,[-.213,1.082,.043],.009,.004,.006,Z,12);
  cyl(brass,[.15,.896,.035],.022,.015,Z,18);
  cyl(steel,[.15,.896,.051],.014,.018,Z,10);
  cyl(steel,[.253,.992,-.028],.019,.099,X,16);
  cyl(brass,[.238,.992,-.028],.045,.023,X,18);
  wheel(.295,.992,-.028,.079,.026,6,black,steel);
  cyl(gold,[.326,.992,-.028],.024,.016,X,16,.019);
  cyl(frame,[.337,.992,-.028],.012,.012,X,8);
  rod(steel,[.328,1.012,.03],[.365,1.012,.03],.005,8);
  cyl(walnut,[.365,1.012,.03],.009,.036,X,10,.011);
  function spool(x,y,z,m,k=1) {
    cyl(maple,[x,y+.039*k,z],.014*k,.076*k,Y,14);
    for(const a of [.006,.069]) cyl(maple,[x,y+a*k,z],.031*k,.012*k,Y,18);
    cyl(m,[x,y+.038*k,z],.026*k,.052*k,Y,20);
    for(let j=0;j<5;j++) cyl(m,[x,y+(.017+j*.009)*k,z],.0267*k,.003*k,Y,16);
    cyl(brass,[x,y+.076*k,z],.006*k,.006*k,Y,10);
  }
  cyl(steel,[.111,1.099,-.029],.005,.122,Y,12);
  cyl(gold,[.111,1.067,-.029],.032,.012,Y,18);
  spool(.111,1.073,-.029,thread);
  cable(thread,[[.11,1.111,-.002],[-.106,1.066,-.01],[-.211,1.082,.043],
    [-.189,.963,.049],[-.197,.892,.005],[-.194,.803,-.028]],.00165,13,5);
  spool(.476,.773,-.145,ecru,1.24);
  spool(.405,.773,-.128,thread,.98);
  // Brass-handled dressmaker's shears on the right extension.
  for(const s of [-1,1]) {
    const p=[.454,.779+s*.002,.113+s*.029];
    ring(gold,p,.028,.006,.007,Y,20);
    beam(brass,[.442,.779+s*.002,.1+s*.012],[.378,.779+s*.002,.066],.009,.006,.002);
    const blade=new THREE.Shape();
    blade.moveTo(.393,-.069).lineTo(.386,-.08)
      .lineTo(.252,-.016).lineTo(.372,-.056).closePath();
    plate(steel,blade,[0,.777+s*.002,0],.002,.0009,[-PI/2,0,0]);
  }
  cyl(brass,[.384,.781,.071],.007,.01,Y,10);
  // A piece of checked shirting folded down over the table's front edge.
  const plaid=surface('Madder checked shirting',0xffffff,0,.84,pattern(512,512,c=>{
    c.fillStyle='#ac3532';c.fillRect(0,0,512,512);
    for(let j=0;j<2;j++){
      c.save();
      if(j){c.translate(0,512);c.rotate(-PI/2);}
      for(let k=0;k<512;k+=128){
        for(const [x,w,col] of [[0,43,'rgba(79,25,37,.58)'],[59,4,'#ecc28b'],[88,12,'#fcd8a5'],
          [112,3,'#e9b373'],[6,4,'#c36c58'],[27,4,'#c36c58']]){
          c.fillStyle=col;c.fillRect(k+x,0,w,512);
        }
      }
      c.restore();
    }
    for(let k=0;k<512;k+=4){
      c.fillStyle='rgba(255,230,191,.12)';c.fillRect(0,k,512,1);
      c.fillStyle='rgba(39,13,40,.12)';c.fillRect(k,0,1,512);
    }
  }));
  plaid.side=THREE.DoubleSide;
  const pos=[],tex=[],idx=[];
  const rows=[[.798,-.147],[.8,-.102],[.801,-.033],[.8,.086],
    [.798,.112],[.784,.158],[.778,.226],[.778,.265],[.773,.28],
    [.766,.289],[.754,.295],[.713,.304],[.628,.307],[.586,.313]];
  let dist=0;
  for(let j=0;j<rows.length;j++){
    const [y,z]=rows[j];
    if(j) dist+=Math.hypot(y-rows[j-1][0],z-rows[j-1][1]);
    for(let i=0;i<=26;i++){
      const u=i/26, k=Math.min(1,Math.max(0,(j-8)/5));
      const fold=(sin(17*u+dist*6)+sin(33*u-2.4*dist)*.48)*.011;
      const x=-.484+u*.313-.043*(z+.034)-k*.023;
      const ease=THREE.MathUtils.smoothstep(-x,.273,.343)*Math.max(0,1-Math.max(0,j-4)/1.6);
      pos.push(x,y+fold*(j<5?.28:0)*(1-u)-.02*ease+k*(.026*u+.009*sin(12*u)),z+fold*k);
      tex.push(u*1.08,dist*3.44);
      if(i&&j){
        const h=j*27+i; idx.push(h-28,h-1,h-27,h-27,h-1,h);
      }
    }
  }
  const swatch=new THREE.BufferGeometry();
  swatch.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  swatch.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
  swatch.setIndex(idx);swatch.computeVertexNormals();put(plaid,swatch);
  return finish();
}

