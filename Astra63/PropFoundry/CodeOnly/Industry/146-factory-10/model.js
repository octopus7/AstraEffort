import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.61,.343,1];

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
  root.name='Eight position ring spinning frame';
  const blue=surface('Prussian blue enamel',0x254663,.37,.35),
        blueHi=surface('Slate highlight enamel',0x49748b,.34,.38),
        iron=surface('Forged steel',0x30383e,.54,.42),
        tin=surface('Polished steel',0xb7c4c6,.69,.3),
        red=surface('Claret enamel',0x862b25,.29,.37),
        redHi=surface('Vermilion edge enamel',0xba4c34,.29,.33),
        bronze=surface('Darkened brass',0xa1642c,.58,.4),
        brass=surface('Polished yellow brass',0xe9b258,.63,.3),
        ash=surface('Varnished ash',0xc78b52,.07,.48,grain),
        wood=surface('Oiled beech',0x994a2a,.1,.5,grain),
        belt=surface('Chestnut belting',0x703829,.03,.74),
        yarn=surface('Stretched cotton',0xffffdc,0,.93),
        lacing=surface('Cotton drive tapes',0xc59660,.06,.72);
  const pile=pattern(256,256,(c,w,h)=>{
    c.fillStyle='#fffaed';c.fillRect(0,0,w,h);
    for(let i=0;i<180;i++) {
      c.strokeStyle=i%4?'rgba(119,79,63,.14)':'rgba(99,69,50,.28)';
      c.beginPath();c.moveTo(0,i*1.5);
      c.lineTo(w,i*1.5+6*sin(i*.54));c.stroke();
    }
  });
  const cotton=[0xffe3ad,0xfff0d9,0xf3cd98,0xf8e9c8].map((c,i)=>
    surface('Carded cotton '+(i+1),c,0,.94,pile));
  // Section of an open cast-iron bed end, with a solid gear cover at the head.
  const end=new THREE.Shape();
  end.moveTo(-.461,.076).lineTo(-.337,1.135).quadraticCurveTo(-.32,1.229,-.226,1.229)
    .lineTo(.25,1.229).quadraticCurveTo(.35,1.224,.366,1.103)
    .lineTo(.391,.5).lineTo(.505,.448).lineTo(.53,.076).lineTo(.37,.076)
    .bezierCurveTo(.283,.376,-.165,.376,-.298,.076).closePath();
  const cut=new THREE.Path();
  cut.moveTo(-.282,.489).lineTo(-.203,.98).quadraticCurveTo(-.2,1.076,-.099,1.076)
    .lineTo(.119,1.076).quadraticCurveTo(.193,1.076,.209,1)
    .lineTo(.264,.493).quadraticCurveTo(.267,.402,.173,.402)
    .lineTo(-.183,.402).quadraticCurveTo(-.29,.402,-.282,.489);
  end.holes.push(cut);
  const cap=new THREE.Shape();
  cap.moveTo(-.37,.455).lineTo(-.28,1.153).quadraticCurveTo(-.263,1.21,-.21,1.21)
    .lineTo(.24,1.21).quadraticCurveTo(.325,1.2,.329,1.12)
    .lineTo(.37,.407).quadraticCurveTo(.366,.346,.313,.346).lineTo(-.301,.346)
    .quadraticCurveTo(-.389,.348,-.37,.455);
  const topBrace=new THREE.Shape();
  topBrace.moveTo(-.3,1.203).lineTo(-.269,1.947).lineTo(-.09,2.085)
    .lineTo(.042,2.085).lineTo(.049,2.008)
    .quadraticCurveTo(-.239,1.956,-.176,1.593)
    .lineTo(.059,1.509).lineTo(.059,1.453).lineTo(-.038,1.425)
    .quadraticCurveTo(-.16,1.405,-.103,1.203).closePath();
  for(const s of [-1,1]) {
    const x=1.185*s;
    plate(blue,end,[x,0,0],.083,.014);
    if(s>0) plate(red,cap,[1.239,0,0],.072,.01);
    for(const z of [-.381,.453]){
      box(iron,[x,.029,z],[.24,.058,.263],.014);
      box(blueHi,[x,.081,z],[.166,.059,.189],.01);
      for(const k of [-1,1]) cyl(bronze,[x+k*.094,.064,z],.018,.025,Y,6);
    }
    plate(blue,topBrace,[x,0,0],.049,.008);
    rod(blueHi,[x+s*.028,1.253,-.266],[x+s*.028,1.952,-.23],.018,8);
    for(const [z,y] of [[-.2,1.921],[-.21,1.302],[-.19,1.501]]){
      cyl(brass,[x+s*.036,y,z],.021,.021,X,6);
    }
    box(blueHi,[x,1.196,.008],[.156,.056,.7],.01);
    box(blue,[x,1.261,-.187],[.131,.107,.194],.017);
    box(blueHi,[x,1.487,-.12],[.112,.079,.341],.012);
    box(blueHi,[x,2.04,-.064],[.12,.102,.183],.012);
    cyl(bronze,[x,2.113,-.075],.046,.059,Y,14,.033);
    cyl(brass,[x,2.143,-.075],.041,.023,Y,12,.026);
    for(let j=0;j<2;j++){
      const y=.461+j*.407;
      box(blue,[x,y,.419],[.124,.097,.292],.012);
      cyl(brass,[x+s*.071,y,.436],.025,.026,X,6);
    }
    beam(blueHi,[x,.507,.34],[x,.848,.485],.055,.059,.006);
  }
  // Creel, polished roller stands, and tension rods stiffen the long bed.
  box(wood,[0,2.043,-.075],[2.526,.077,.154],.011);
  box(ash,[0,2.079,-.075],[2.55,.027,.168],.007);
  box(ash,[0,1.498,-.075],[2.52,.071,.248],.008);
  box(wood,[0,1.468,-.076],[2.511,.026,.24],.007);
  box(blue,[0,1.184,-.18],[2.44,.125,.235],.012);
  box(blueHi,[0,1.223,-.298],[2.414,.035,.024]);
  box(blue,[0,.348,-.243],[2.415,.125,.148],.013);
  box(blueHi,[0,.371,-.317],[2.411,.028,.024]);
  box(blue,[0,.413,.444],[2.571,.124,.208],.012);
  box(blueHi,[0,.471,.444],[2.587,.037,.217],.007);
  box(brass,[0,.444,.551],[2.464,.011,.005]);
  box(red,[0,.856,.334],[2.47,.073,.083],.012);
  box(redHi,[0,.884,.34],[2.458,.015,.088]);
  for(const x of [-1.169,0,1.169]) {
    box(blue,[x,1.21,.145],[.086,.133,.382],.014);
    box(bronze,[x,1.317,.177],[.069,.089,.098],.009);
    rod(brass,[x,1.225,.012],[x,1.47,.086],.014);
    rod(iron,[x,1.216,.249],[x,1.095,.447],.016);
    for(const [y,z] of [[1.133,.238],[1.309,.17],[1.246,.017]]) {
      cyl(blueHi,[x,y,z],.064,.093,X,14);
    }
    if(x===0) {
      box(blue,[0,1.651,-.237],[.064,.799,.073],.009);
      box(blueHi,[0,2.026,-.146],[.094,.063,.265],.007);
      box(blueHi,[0,1.495,-.159],[.096,.085,.235],.009);
      box(blue,[0,.601,.236],[.052,.528,.064],.007);
      beam(blue,[0,.348,-.21],[0,.374,.402],.063,.062,.007);
      box(blue,[0,.841,.29],[.057,.063,.154],.006);
    }
  }
  cyl(brass,[0,1.469,.086],.016,2.451,X,14);
  cyl(iron,[0,1.095,.447],.013,2.451,X,14);
  cyl(tin,[0,1.133,.238],.044,2.711,X);
  cyl(tin,[0,1.309,.17],.043,2.476,X);
  cyl(tin,[0,1.246,.017],.048,2.476,X);
  cyl(iron,[0,1.241,.243],.032,2.417,X);
  // Tin cylinder and diagonal spindle bands, visible from both ends.
  cyl(iron,[0,.514,-.108],.048,2.795,X);
  cyl(wood,[0,.514,-.108],.132,2.233,X,24);
  for(const s of [-1,1]) {
    cyl(bronze,[s*1.097,.514,-.108],.147,.069,X,24);
    cyl(blue,[s*1.177,.514,-.108],.101,.152,X,18);
    cyl(blueHi,[s*1.219,.514,-.108],.123,.035,X,22);
  }
  // Eight pairs of roving bobbins and yarn cops. Small variations suggest
  // a running batch and one recently restarted spindle.
  for(let j=0;j<8;j++) {
    const x=(j-3.5)*.278, z=-.075;
    const size=[.091,.115,.111,.118,.076,.105,.115,.106][j];
    const tone=cotton[[0,1,3,1,2,0,3,1][j]];
    cyl(iron,[x,1.778,z],.012,.506,Y,7);
    cyl(wood,[x,1.768,z],.038,.422,Y,9);
    for(const s of [-1,1]) {
      const foot=s===-1?1.576:1.942;
      cyl(bronze,[x,foot+s*.019,z],.054,.026,Y,9);
      cyl(ash,[x,foot,z],.119,.019,Y,18,.114);
      cyl(wood,[x,foot-s*.011,z],.11,.009,Y,13);
    }
    lathe(tone,[x,1.584,z],[[.034,0],[size*.84,.006],[size*.98,.025],
      [size,.097],[size*.99,.286],[size*.925,.316],[size*.694,.337],[.034,.342]],Y,18);
    // Feed folds over the porcelain guide into the drafting nip.
    cable(yarn,[[x+size*.81,1.815,z],[x+size*.8,1.704,.031],
      [x,1.479,.105],[x,1.345,.206],[x,1.268,.213]],.0068,10,5);
    cyl(brass,[x,1.469,.086],.025,.037,X,8);
    cyl(belt,[x,1.309,.17],.052,.154,X,16);
    cyl(ash,[x,1.241,.243],.046,.117,X,14);
    cyl(bronze,[x,1.133,.238],.05,.171,X,16);
    for(const sign of [-1,1]) {
      cyl(brass,[x+.088*sign,1.133,.238],.054,.012,X,10);
      cyl(bronze,[x+.081*sign,1.309,.17],.053,.016,X,10);
    }
    const base=.446;
    rod(yarn,[x,1.213,.277],[x,1.093,.464],.0048,5);
    cyl(brass,[x,1.095,.447],.023,.031,X,8);
    const turn=(j%2?1:-1)*.061;
    cable(yarn,[[x,1.094,.464],[x+turn,1.009,.509],
      [x+turn,.864,.508],[x+.007,j===4?.769:.821,.461]],.0037,7,5);
    cyl(bronze,[x,.51,base],.05,.053,Y,14,.039);
    cyl(iron,[x,.565,base],.033,.082,Y,9);
    cyl(brass,[x,.6,base],.042,.015,Y,9);
    cyl(tin,[x,.779,base],.012,.472,Y,7);
    cyl(wood,[x,.797,base],.025,.382,Y,12,.019);
    cyl(ash,[x,.62,base],.063,.021,Y,14);
    const t=j===4?.036:.059, h=j===4?.17:.307-(j%3)*.017;
    lathe(tone,[x,.631,base],[[.019,0],[t*.94,.001],[t,.026],
      [t,h-.105],[t*.87,h-.061],[.023,h],[.014,h]],Y,14);
    // Traveller ring seats in a cast stirrup projecting from the lifter rail.
    ring(tin,[x,.856,base],.095,.016,.026,Y,14);
    box(iron,[x,.852,.365],[.115,.033,.062]);
    cyl(brass,[x+turn,.87,.51],.013,.023,Y,6);
    cyl(belt,[x,.514,-.108],.139,.074,X,16);
    rod(lacing,[x-.036,.565,.443],[x-.036,.647,-.08],.009,6);
    rod(lacing,[x+.036,.565,.443],[x+.036,.381,-.08],.009,6);
  }
  function pulley(x,y,z,r,width,m,n) {
    const p=[x,y,z], side=Math.sign(x);
    ring(m,p,r,r*.157,width,X,30);
    for(let j=0;j<n;j++){
      const a=2*PI*(j+.22)/n;
      rod(m,p,[x,y+cos(a)*r*.92,z+sin(a)*r*.92],r*.058,8);
    }
    cyl(m,p,r*.244,width*1.2,X,16);
    cyl(brass,[x+side*width*.72,y,z],r*.17,.031,X,14);
    cyl(iron,[x+side*(width*.72+.022),y,z],r*.113,.024,X,8);
    cyl(tin,[x+side*(width*.72+.039),y,z],r*.066,.014,X,6);
  }
  // Flat leather belt with the exact two external tangencies of the wheels.
  const low=[.514,-.108], high=[1.133,.238], r1=.338, r2=.137;
  const dy=high[0]-low[0], dz=high[1]-low[1], a=Math.atan2(dz,dy);
  const t=Math.acos((r1-r2)/Math.hypot(dy,dz)), wrap=[];
  for(const [center,r,start,stop] of [
    [low,r1,a+t,a+2*PI-t],[high,r2,a-t,a+t]
  ]) {
    for(let j=0;j<=21;j++){
      const angle=start+(stop-start)*j/21;
      wrap.push([center[0]+r*cos(angle),center[1]+r*sin(angle)]);
    }
  }
  wrap.push(wrap[0]);
  web(belt,1.357,.092,wrap);
  pulley(1.357,...low,r1-.004,.103,redHi,6);
  pulley(1.357,...high,r2-.004,.103,bronze,5);
  ring(brass,[1.409,...low],r1-.011,.009,.009,X,36);
  for(const [y,z] of [[.38,.302],[1.153,-.221],[.967,.269],[.856,-.264]])
    cyl(brass,[1.298,y,z],.019,.031,X,6);
  for(let j=0;j<4;j++){
    box(iron,[1.288,.909+.051*j,-.075],[.028,.026,.224]);
    box(redHi,[1.295,.922+.051*j,-.075],[.041,.014,.236]);
  }
  // Opposite end: toothed pinion, lifting link, and builder cam.
  pulley(-1.279,.514,-.108,.219,.064,blueHi,6);
  for(let j=0;j<24;j++) {
    const a=2*PI*j/24;
    box(bronze,[-1.282,.514+.225*cos(a),-.108+.225*sin(a)],[.052,.024,.026],0,[a,0,0]);
  }
  cyl(bronze,[-1.28,.809,.024],.091,.059,X,18);
  for(let j=0;j<11;j++) {
    const a=2*PI*j/11;
    box(brass,[-1.282,.809+.098*cos(a),.024+.098*sin(a)],[.05,.023,.021],0,[a,0,0]);
  }
  box(blue,[-1.183,.822,.157],[.066,.076,.372],.008);
  cyl(iron,[-1.22,.809,.024],.033,.234,X,12);
  beam(redHi,[-1.33,.782,.083],[-1.33,.864,.432],.029,.044,.007);
  for(const [y,z] of [[.782,.083],[.864,.432]]) cyl(brass,[-1.316,y,z],.022,.09,X,8);
  return finish();
}

