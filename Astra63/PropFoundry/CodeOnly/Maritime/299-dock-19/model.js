import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Cast quay T-head. 0.98 m anchor plate, 0.83 m to the crown.
export const view=[.591,.518,1];
export function createProp(){
  const P = Math.PI, tau = 2*P;
  const v = a => new THREE.Vector3(...a);
  const bins = new Map();
  function mat(name,color,roughness=.62,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function piece(m,g,p=[0,0,0],rot=[0,0,0]){
    if(g.index) g=g.toNonIndexed();
    g.clearGroups();
    if(Array.isArray(rot)) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    else g.applyQuaternion(rot);
    g.translate(...p);
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(g);
  }
  function rod(m,a,b,R,r=R,n=12){
    const d=v(b).sub(v(a));
    piece(m,new THREE.CylinderGeometry(r,R,d.length(),n),v(a).lerp(v(b),.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
  }
  function pipe(m,pts,r,n=16,k=7){
    piece(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v)),n,r,k,false));
  }
  function finish(){
    const prop=new THREE.Group();
    for(const [m,parts] of bins){
      const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }

  const teal=mat('Deep green dockyard enamel',0x235554,.48,.35);
  const patina=mat('Verdigris along gussets',0x336862,.47,.43);
  const worn=mat('Hawser polished iron',0x637276,.39,.59);
  const metal=mat('Exposed cast iron',0x39474e,.54,.53);
  const gasket=mat('Compressed bituminous bedding',0x272e32,.83);
  const rust=mat('Oxidised steel washers',0x83503a,.72,.32);
  const paint=mat('Safety ochre enamel',0xe19739,.48,.24);
  const lip=mat('Worn yellow rim',0xf4bb57,.55,.29);
  const fibre=[
    mat('Manila long fibre',0xc18c53,.79),
    mat('Manila sunlit strand',0xdab176,.79),
    mat('Manila hemp twist',0xb87b46,.79)
  ];
  const marline=mat('Tarred marline',0x623d2c,.77);
  const tar=mat('Stockholm tar',0x452e29,.84);
  const signs=[-1,1];
  // A painted casting rubbed bare in small broken patches at exposed edges.
  function weather(target,edge,oxide){
    if(typeof document==='undefined')return;
    const sheet=document.createElement('canvas');sheet.width=960;sheet.height=288;
    const c=sheet.getContext('2d');
    let seed=oxide?37519:35042;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    c.fillStyle='#fff';c.fillRect(0,0,960,288);
    for(let j=0;j<420;j++){
      const x=rnd()*960,y=rnd()*288,r=4+rnd()*31;
      const shade=c.createRadialGradient(x,y,0,x,y,r);
      shade.addColorStop(0,'rgba(131,98,73,'+(.043+rnd()*.094)+')');
      shade.addColorStop(1,'rgba(129,103,77,0)');
      c.fillStyle=shade;c.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let j=0;j<2800;j++){
      c.fillStyle='rgba(57,49,54,'+(.045+rnd()*.273)+')';
      c.fillRect(960*rnd(),288*rnd(),.34+rnd()*1.7,.38+rnd()*1.29);
    }
    for(let j=0;j<148;j++){
      let x=rnd()*960,y=edge[j%edge.length]+(rnd()-.5)*16;
      const n=1+Math.floor(rnd()**3*16);
      for(let k=0;k<n;k++){
        const w=1+3.2*rnd(),h=.53+4*rnd();
        c.fillStyle=k<2?'#ac6141':'#564949';
        c.fillRect(x,y,w,h);
        y+=rnd()*2.2-1.1;x+=w*.76;
      }
    }
    for(let j=0;j<124;j++){
      c.fillStyle='#7457422e'; c.fillRect(rnd()*960,288*rnd(),8+rnd()*44,.63+rnd());
    }
    const map=new THREE.CanvasTexture(sheet);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=THREE.RepeatWrapping;
    map.anisotropy=4;
    for(const m of target)m.map=map;
  }
  weather([teal,patina],[6,222,279],true);
  weather([paint,lip],[139,237,249],false);
  // Rounded rectangular anchor plate with chamfered shoulders.
  function plate(m,y,t,w,d,cut,b){
    const s=new THREE.Shape();
    s.moveTo(-w+cut,-d);s.lineTo(w-cut,-d);s.lineTo(w,-d+cut);s.lineTo(w,d-cut);
    s.lineTo(w-cut,d);s.lineTo(-w+cut,d);s.lineTo(-w,d-cut);s.lineTo(-w,-d+cut);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:t-2*b,bevelSize:b,bevelThickness:b,bevelSegments:3,steps:1});
    g.rotateX(-P/2);
    const p=g.attributes.position,u=g.attributes.uv;
    for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)+p.getZ(i)+.5,.23+p.getY(i)*3.61+p.getZ(i)*.358);
    piece(m,g,[0,y+b,0]);
  }
  plate(gasket,0,.022,.469,.344,.079,.005);
  plate(metal,.017,.041,.483,.355,.084,.007);
  plate(teal,.051,.066,.477,.348,.086,.015);
  function bolt(x,z,j){
    const turn=(m,pts,n,a=0)=>piece(m,new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),n),[x,0,z],[0,a,0]);
    turn(rust,[[.065,.115],[.066,.118],[.062,.125],[.049,.127]],20);
    turn(metal,[[.058,.124],[.058,.138],[.054,.141],[.032,.141]],16);
    turn(worn,[[.042,.139],[.048,.146],[.048,.181],[.041,.188],[.021,.188]],6,j*1.142);
    turn(metal,[[.025,.184],[.025,.197],[.022,.202],[0,.202]],12);
    rod(rust,[x,.191,z],[x,.194,z],.026,.026,12);
  }
  let ix=0;
  for(const s of signs){
    for(const t of signs)bolt(.376*s,.252*t,ix++);
    bolt(.417*s,0,ix++);bolt(0,.286*s,ix++);
  }
  // A flared foot, waisted drum and crowned, asymmetric overhanging horns.
  // Rows: elevation, transverse and depth radii, centre of curvature, camber, exponent.
  const foot=[
    [.115,.343,.256,0,0,.91],[.125,.34,.251,0,0,.91],[.142,.327,.242,0,0,.92],
    [.151,.303,.228,0,0,.94],[.163,.289,.222],[.187,.267,.207],[.208,.245,.198],
    [.239,.224,.182],[.259,.216,.176],[.28,.209,.172],[.312,.204,.17],
    [.376,.198,.164],[.439,.199,.163],[.478,.207,.168],[.512,.221,.175],
    [.534,.246,.189,-.008,-.004],[.551,.293,.212,-.024,-.005,.909],
    [.559,.364,.239,-.037,-.006,.86],[.572,.392,.259,-.04,-.006,.846],
    [.584,.396,.267,-.041,-.006,.834]
  ];
  const head=[foot.at(-1),[.597,.412,.277,-.042,-.005,.817],
    [.617,.428,.282,-.048,.005,.792],[.645,.438,.286,-.053,.014,.777],
    [.682,.438,.288,-.053,.017,.775],[.72,.426,.284,-.053,.019,.783],
    [.752,.401,.272,-.049,.018,.79],[.781,.368,.255,-.042,.016,.82],
    [.8,.314,.227,-.036,.01,.865],[.812,.247,.185,-.03,.006,.9],
    [.821,.156,.119,-.028,.003,.96],[.824,.067,.067,-.028,0,1],
    [.824,.039,.039,-.028,0,1]];
  function skin(profile,j0,j1,m){
    const pos=[],uv=[],idx=[],N=56;
    for(let j=j0;j<=j1;j++){
      const [y,w,d,cx=0,lift=0,e=1]=profile[j];
      const arc=t=>Math.sign(t)*Math.abs(t)**e;
      for(let i=0;i<=N;i++){
        const a=tau*i/N,s=arc(Math.sin(a)),z=arc(Math.cos(a));
        pos.push(cx+w*s,y+lift*(s*s-.6*s),d*z*(1+s*(1-e)*.315));
        uv.push(i/N,j/(profile.length-1));
        if(j>j0&&i<N){
          const k=(j-j0-1)*(N+1)+i;
          idx.push(k,k+1,k+N+1,k+N+1,k+1,k+N+2);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    const norm=g.attributes.normal;
    for(let k=0;k<norm.count;k+=N+1){
      const a=new THREE.Vector3().fromBufferAttribute(norm,k).add(new THREE.Vector3().fromBufferAttribute(norm,k+N)).normalize();
      norm.setXYZ(k,...a);norm.setXYZ(k+N,...a);
    }
    piece(m,g);
  }
  skin(foot,0,3,patina);
  skin(foot,3,9,teal);
  skin(foot,9,14,worn);
  skin(foot,14,19,teal);
  skin(head,0,1,lip);skin(head,1,12,paint);
  // Recessed core plug, a square key recess and traces of bare metal.
  const plug=[-.028,.824,0];
  piece(metal,new THREE.LatheGeometry([[.053,-.005],[.053,.001],[.049,.003],[0,.003]].map(p=>new THREE.Vector2(...p)),32),plug);
  rod(worn,[-.028,.826,0],[-.028,.831,0],.041,.038,8);
  piece(gasket,new THREE.BoxGeometry(.027,.002,.027),[-.028,.831,0],[0,.34,0]);
  // Four cast webs blend into the base of the drum.
  for(const a of [.65,P-.65,P+.65,tau-.65]){
    const s=new THREE.Shape();
    s.moveTo(.203,.116);s.lineTo(.362,.116);s.lineTo(.362,.135);
    s.bezierCurveTo(.298,.143,.255,.216,.211,.261);s.lineTo(.174,.266);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:.044,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:8});
    g.translate(0,0,-.022);
    const {position,uv}=g.attributes;
    for(let k=0;k<position.count;k++)uv.setXY(k,position.getX(k),position.getY(k)*2);
    piece(patina,g,[0,0,0],[0,a,0]);
  }
  // Three laid strands around a double turn. A short whipping holds the coil.
  function centre(t){
    const a=-P+.09+t*tau*2.034;
    const k=.009*Math.cos(t*P);
    return new THREE.Vector3((.241+k)*Math.sin(a),.294+t*.17,(.206+k*.83)*Math.cos(a));
  }
  function frame(t){
    const c=centre(t),axis=centre(t+.0001).sub(centre(t-.0001)).normalize();
    const n=axis.clone().cross(new THREE.Vector3(0,1,0)).normalize();
    return [c,n,n.clone().cross(axis).normalize(),axis];
  }
  for(let j=0;j<3;j++){
    const pts=[];
    for(let i=0;i<=264;i++){
      const t=i/264,[c,n,b]=frame(t),a=tau*(16*t+j/3);
      pts.push(c.addScaledVector(n,.0194*Math.cos(a)).addScaledVector(b,.0194*Math.sin(a)));
    }
    piece(fibre[j],new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),264,.0216,6,false));
  }
  for(const t of [0,1]){
    const [c,n,b,a]=frame(t);
    const d=t===0?-1:1;
    for(let j=0;j<7;j++){
      const len=(.011*j-.059)*d;
      rod(j%2?marline:tar,c.clone().addScaledVector(a,len).toArray(),c.clone().addScaledVector(a,len+.011*d).toArray(),.043,.042,12);
    }
    rod(fibre[0],c.clone().addScaledVector(a,d*.017).toArray(),c.clone().addScaledVector(a,d*.024).toArray(),.036,.032,13);
  }
  for(let j=0;j<6;j++){
    const t=.255+j*.01/2.86;
    const [lo,n,b]=frame(t),[hi]=frame(t+1/2.034);
    const loop=[];
    for(let i=0;i<=7;i++)loop.push(hi.clone().addScaledVector(n,.043*Math.cos(P*i/7)).addScaledVector(b,.043*Math.sin(P*i/7)));
    for(let i=0;i<=7;i++)loop.push(lo.clone().addScaledVector(n,-.043*Math.cos(P*i/7)).addScaledVector(b,-.043*Math.sin(P*i/7)));
    piece(j%2?marline:tar,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop,true),24,.0058,6,true));
  }
  return finish();
}
