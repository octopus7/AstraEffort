import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.64,.51,1.22];

// The lid rotates about the common axis of the two knuckles at the back of the copper.
export function setState(root,active){
  root.getObjectByName('Wash copper lid hinge').rotation.x=active?-1.38:0;
  root.updateMatrixWorld(true);
}

export function createProp(){
  const pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const R=(a,r,y)=>V(r*S(a),y,r*C(a));
  const root=new THREE.Group();root.name='Communal washhouse copper';
  const batches=new Map();
  function part(name,pos,parent=root){
    const o=new THREE.Group();o.name=name;o.position.copy(pos);parent.add(o);batches.set(o,new Map());
    return o;
  }
  const base=part('Fire jacket, feet and flue',V());
  const bowl=part('Riveted wash copper and water',V());
  const lid=part('Wash copper lid hinge',V(0,.947,-.456));
  const door=part('Stoke door hinge',V(-.197,.384,.45));
  const valveAngle=1.013;
  const valve=part('Draw-off cock',R(valveAngle,.425,.722));valve.rotation.y=valveAngle;
  const wheel=part('Valve spindle and handwheel',V(0,.119,.159),valve);
  const grip=part('Fire door catch',V(.36,.004,.031),door);

  // An uneven fired enamel and a fine layer of dark scale on the spun metal.
  function patina(){
    if(typeof document==='undefined')return null;
    const el=document.createElement('canvas');el.width=el.height=512;
    const ctx=el.getContext('2d'),im=ctx.createImageData(512,512);
    let seed=744;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    for(let y=0,k=0;y<512;y++)for(let x=0;x<512;x++,k+=4){
      const u=x*tau/512,v=y*tau/512;
      const mottling=4*S(6*u+5*C(4*v))+3*C(9*v+S(11*u))+4*S(3*v+2*u)+3*C(v*21+S(26*u));
      const d=241+mottling+(rand()-.5)*15-(rand()<.014?rand()*52:0);
      im.data[k]=d;im.data[k+1]=d;im.data[k+2]=d;im.data[k+3]=255;
    }
    ctx.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(el);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
    return t;
  }
  const map=patina();
  function finish(name,color,metalness,roughness,opts={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true,...opts});
  }
  const enamel=finish('Deep green vitreous enamel',0x246260,.29,.37);
  const trim=finish('Worn green stove beading',0x487d75,.34,.32);
  const iron=finish('Black leaded iron',0x303b42,.51,.51);
  const steel=finish('Blued iron edges',0x59656a,.58,.43);
  const coal=finish('Carbon scale',0x251e1c,.18,.98);
  function coalBed(){
    if(typeof document==='undefined')return null;
    const el=document.createElement('canvas');el.width=160;el.height=80;
    const ctx=el.getContext('2d'),im=ctx.createImageData(160,80);
    for(let y=0,k=0;y<80;y++)for(let x=0;x<160;x++,k+=4){
      const heat=Math.max(0,Math.min(1,(y-6)/65+.16*C(x*.18+2*S(y*.065))+.09*S(.34*x-.16*y)+.05*C(.53*x+.39*y)));
      im.data[k]=58+210*heat;im.data[k+1]=18+131*heat**2;im.data[k+2]=7+39*heat**3;im.data[k+3]=255;
    }
    ctx.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(el);t.colorSpace=THREE.SRGBColorSpace;return t;
  }
  const glow=coalBed();
  const ember=finish('Ember glow beneath the grate',0x9d6231,.09,.87,{map:glow,emissive:glow?0xffebc9:0xdc4918,emissiveMap:glow,emissiveIntensity:.84});
  const copper=finish('Planished red copper',0xd27a49,.68,.34);
  const rolled=finish('Burnished copper rim',0xeea36a,.72,.28);
  const bronze=finish('Tarnished bronze',0x8b5430,.58,.47);
  const brass=finish('Polished brass fittings',0xe4ad56,.68,.29);
  const red=finish('Oxblood valve paint',0xac3b28,.31,.41);
  const oak=finish('Oil darkened oak grips',0x99562c,.05,.47);
  const water=finish('Hot wash water',0x4e8c91,.19,.18,{map:null});
  const tinned=finish('Tinned copper lining',0x95978d,.55,.44);

  // Keep movable pieces in their own coordinates. Batch all rigid pieces by finish.
  function put(g,m,owner=base,value=1){
    const geo=g.index?g.toNonIndexed():g;
    const p=geo.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const f=value*(.969+.042*S(15*y+12*x)+.025*C(33*z-11*y)+.014*S(53*x+22*z));
      colors.push(f,f,f);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const b=batches.get(owner);
    if(!b.has(m))b.set(m,[]);
    b.get(m).push(geo);
  }
  function spin(P,m,owner=base,offset=V(),steps=48,rot=0){
    const pts=P.map(([r,y])=>new THREE.Vector2(r,y));
    const g=new THREE.LatheGeometry(pts,steps);
    const lengths=[0];
    for(let j=1;j<pts.length;j++)lengths.push(lengths[j-1]+pts[j-1].distanceTo(pts[j]));
    for(let i=0;i<g.attributes.uv.count;i++){
      const v=lengths[i%pts.length]/lengths.at(-1);
      g.attributes.uv.setXY(i,g.attributes.uv.getX(i)*2,v);
    }
    put(g.rotateX(rot).translate(offset.x,offset.y,offset.z),m,owner);
  }
  function bar(a,b,r,m,owner=base,n=12,rt=r){
    const axis=b.clone().sub(a),center=a.clone().lerp(b,.5);
    const g=new THREE.CylinderGeometry(rt,r,axis.length(),n,1);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()));
    put(g.translate(...center.toArray()),m,owner);
  }
  function block(p,w,h,d,m,owner=base,r=.006,yaw=0){
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    put(g.rotateY(yaw).translate(...p.toArray()),m,owner);
  }
  function tube(points,r,m,owner=base,steps=15,n=8){
    const path=new THREE.CatmullRomCurve3(points);
    put(new THREE.TubeGeometry(path,steps,r,n,false),m,owner);
  }
  function torus(p,r,thick,m,owner=base,horizontal=true,n=36,segments=6){
    const g=new THREE.TorusGeometry(r,thick,segments,n);
    if(horizontal)g.rotateX(pi/2);
    put(g.translate(...p.toArray()),m,owner);
  }
  function boss(p,r,m,owner=base){
    const g=new THREE.SphereGeometry(r,8,5);
    put(g.translate(...p.toArray()),m,owner);
  }
  // Four splayed iron feet and a thick ash-catching floor.
  for(const a of [pi*.25,pi*.75,pi*1.25,pi*1.75]){
    block(R(a,.353,.019),.12,.038,.115,iron,base,.011,a);
    bar(R(a,.36,.023),R(a,.324,.151),.045,iron,base,8,.064);
    bar(R(a,.331,.088),R(a,.327,.134),.058,steel,base,8,.063);
    block(R(a,.316,.119),.15,.04,.118,iron,base,.009,a);
  }
  bar(V(0,.108,0),V(0,.142,0),.378,iron,base,48);
  spin([[.369,.108],[.398,.108],[.408,.115],[.412,.127],[.412,.141],[.404,.151],
    [.399,.162],[.395,.181],[.388,.186]],iron);
  spin([[.386,.153],[.399,.17],[.402,.204],[.402,.274],[.416,.509],[.421,.57],
    [.438,.631],[.437,.655],[.422,.68]],enamel);
  spin([[.398,.173],[.405,.176],[.405,.185],[.399,.189]],trim);
  spin([[.414,.544],[.431,.549],[.434,.561],[.431,.58],[.424,.589]],iron);
  spin([[.433,.559],[.438,.562],[.438,.569],[.433,.572]],bronze);
  spin([[.427,.616],[.447,.623],[.453,.635],[.453,.653],[.446,.662],[.424,.667]],trim);
  for(let j=0;j<20;j++){
    const a=(j+.5)*tau/20;
    boss(R(a,.449,.644),.0095,brass);
    if(j>1&&j<18)boss(R(a,.409,.132),.008,steel);
  }
  for(const angle of [1.81,-1.81]){
    bar(R(angle,.396,.177),R(angle,.414,.549),.013,trim,base,8);
    for(let j=0;j<5;j++)boss(R(angle,.41+j*.0038,.212+j*.076),.0085,steel);
  }
  // Front firing arch with real open draught slots above an ash drawer.
  function arch(width,h,depth,bottom,z,m,owner,offset=0,slotted=false){
    const r=width/2,b=h-.101;
    const shape=new THREE.Shape();
    shape.moveTo(-r,0);shape.lineTo(-r,b);
    shape.bezierCurveTo(-r,b+.063,-r*.45,h,0,h);
    shape.bezierCurveTo(r*.45,h,r,b+.063,r,b);
    shape.lineTo(r,0);shape.closePath();
    if(slotted){
      for(let j=-2;j<=2;j++){
        const h=.083-Math.abs(j)*.014,x=j*.045;
        const path=new THREE.Path();
        path.moveTo(x-.01,.061);path.lineTo(x-.01,.061+h);
        path.absarc(x,.061+h,.01,pi,0,true);
        path.lineTo(x+.01,.061);path.absarc(x,.061,.01,0,-pi,true);path.closePath();
        shape.holes.push(path);
      }
    }
    const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:10});
    put(geo.translate(offset,bottom,z),m,owner);
  }
  arch(.43,.279,.109,.264,.313,steel,base);
  arch(.407,.263,.009,.272,.421,iron,base);
  arch(.373,.246,.008,.279,.428,bronze,base);
  arch(.348,.225,.004,.288,.436,coal,base);
  block(V(0,.382,.441),.231,.107,.004,ember,base,.001);
  arch(.333,.213,.014,-.088,-.005,iron,door,.197,true);
  for(const sign of [-1,1]){
    boss(V(.197+sign*.139,-.06,.01),.009,steel,door);
    boss(V(.197+sign*.111,.064,.01),.009,steel,door);
  }
  for(const y of [.309,.431]){
    bar(V(-.197,y-.028,.45),V(-.197,y+.028,.45),.017,steel);
    bar(V(-.197,y-.032,.45),V(-.197,y+.032,.45),.0095,brass);
    block(V(.05,y-.384,.012),.102,.03,.014,steel,door,.004);
    boss(V(.089,y-.384,.021),.008,brass,door);
  }
  bar(V(.163,.388,.44),V(.163,.388,.492),.02,brass);
  block(V(.04,0,0),.121,.023,.016,bronze,grip);
  bar(V(.078,0,0),V(.15,0,0),.014,oak,grip,12,.019);
  bar(V(.15,0,0),V(.157,0,0),.019,brass,grip);
  block(V(0,.225,.394),.337,.071,.062,iron,base,.009);
  block(V(0,.226,.428),.311,.053,.012,steel,base,.005);
  for(let j=-3;j<=3;j++)block(V(.035*j,.232,.436),.021,.007,.004,coal,base,.002);
  tube([V(-.08,.22,.431),V(-.074,.217,.464),V(0,.216,.471),V(.074,.217,.464),V(.08,.22,.431)],.008,brass);

  // The stove pipe sweeps out behind the vat, with a socket for the washhouse flue.
  const fa=pi-.44;
  const flue=R(fa,.637,0);
  bar(R(fa,.35,.455),R(fa,.464,.455),.115,iron,base,24,.092);
  bar(R(fa,.455,.455),R(fa,.485,.455),.101,steel,base,24);
  tube([R(fa,.47,.455),R(fa,.525,.455),R(fa,.59,.474),R(fa,.627,.529),R(fa,.637,.61),R(fa,.637,.7)],.076,iron,base,18,20);
  spin([[.076,.659],[.076,1.426],[.081,1.44],[.081,1.475],[.073,1.482],
    [.064,1.482],[.063,1.45],[.063,1.18]],iron,base,flue,32);
  bar(flue.clone().add(V(0,1.16,0)),flue.clone().add(V(0,1.187,0)),.064,coal,base,24);
  for(const y of [.689,1.137,1.45]){
    spin([[.075,y-.022],[.085,y-.018],[.086,y+.013],[.082,y+.022],[.074,y+.023]],steel,base,flue,28);
    for(let i=0;i<5;i++)boss(flue.clone().add(R(i*tau/5,.084,y)),.006,bronze);
  }

  // The spun basin sits on its own seat. Lining and water show when the cover opens.
  spin([[.406,.65],[.435,.654],[.446,.668],[.446,.684],[.435,.69]],iron,bowl);
  spin([[.422,.679],[.432,.688],[.442,.707],[.449,.737],[.452,.797],[.46,.86],
    [.475,.895],[.481,.908],[.477,.923],[.451,.93],[.437,.924]],copper,bowl);
  spin([[.437,.925],[.427,.886],[.405,.779],[.383,.707],[.322,.677]],tinned,bowl);
  bar(V(0,.666,0),V(0,.843,0),.408,water,bowl,56,.42);
  torus(V(0,.843,0),.416,.004,water,bowl);
  torus(V(0,.915,0),.477,.015,rolled,bowl,true,56,8);
  torus(V(0,.697,0),.44,.007,bronze,bowl);
  torus(V(0,.877,0),.468,.005,rolled,bowl);
  for(let j=0;j<24;j++)boss(R(j*tau/24,.466,.874),.008,bronze,bowl);
  for(const sign of [-1,1]){
    for(const z of [-.108,.108]){
      bar(V(sign*.411,.81,z),V(sign*.465,.81,z),.036,bronze,bowl);
      bar(V(sign*.461,.81,z),V(sign*.473,.81,z),.028,brass,bowl);
    }
    const path=[V(.459,.811,-.108),V(.503,.815,-.111),V(.542,.833,-.103),V(.553,.832,-.069),
      V(.553,.832,.069),V(.542,.833,.103),V(.503,.815,.111),V(.459,.811,.108)];
    tube(path.map(p=>V(sign*p.x,p.y,p.z)),.013,iron,bowl,18);
    bar(V(sign*.553,.832,-.078),V(sign*.553,.832,.078),.023,oak,bowl,16);
    for(const z of [-.077,.077])bar(V(sign*.553,.832,z-.006),V(sign*.553,.832,z+.006),.0235,brass,bowl);
  }
  // Draw-off cock, downward bell mouth and red wheel on a square spindle.
  const Z=z=>V(0,0,z),Y=y=>V(0,y,.159);
  bar(Z(.001),Z(.043),.06,bronze,valve,18,.056);
  bar(Z(.041),Z(.051),.048,brass,valve,18);
  bar(Z(.05),Z(.084),.038,bronze,valve,6);
  bar(Z(.08),Z(.171),.025,brass,valve,16,.028);
  bar(Y(-.029),Y(.05),.037,brass,valve,16);
  bar(Y(.043),Y(.07),.032,bronze,valve,6);
  bar(Y(.058),Y(.121),.011,brass,valve);
  tube([Z(.155),Z(.198),Z(.23),V(0,-.013,.251),V(0,-.049,.254)],.022,brass,valve,13,12);
  spin([[.016,-.06],[.026,-.06],[.027,-.051],[.022,-.043],[.022,-.029]],brass,valve,V(0,0,.254),16);
  bar(V(0,-.059,.254),V(0,-.053,.254),.016,coal,valve);
  torus(V(),.062,.009,red,wheel,true,28);
  for(let i=0;i<4;i++)bar(V(),R(pi*i/2,.062,0),.005,red,wheel,8);
  bar(V(0,-.008,0),V(0,.009,0),.019,red,wheel);
  bar(V(0,.009,0),V(0,.017,0),.012,brass,wheel,6);

  // Domed copper lid with a hollow folded return and a cool wooden bridge handle.
  const O=V(0,0,.456);
  spin([[.006,.089],[.178,.074],[.335,.034],[.425,-.008],[.442,-.02],[.459,-.02],[.465,-.013],
    [.465,-.004],[.447,.002],[.401,.026],[.313,.06],[.189,.087],[.071,.1],[.006,.1]],copper,lid,O,56);
  torus(V(0,-.009,.456),.462,.008,rolled,lid,true,56);
  torus(V(0,.049,.456),.342,.005,rolled,lid,true,48);
  bar(V(0,.085,.456),V(0,.104,.456),.076,bronze,lid,32);
  for(const sign of [-1,1]){
    const x=sign*.113;
    bar(V(x,.082,.456),V(x,.107,.456),.035,bronze,lid,16);
    tube([V(x,.1,.456),V(x,.149,.456),V(sign*.102,.17,.456),V(sign*.078,.174,.456)],.012,iron,lid,12);
    bar(V(sign*.096,.174,.456),V(sign*.078,.174,.456),.024,brass,lid,16);
    bar(V(sign*.149,.947,-.456),V(sign*.055,.947,-.456),.019,iron,bowl,12);
    block(V(sign*.125,.922,-.444),.042,.066,.029,bronze,bowl);
    put(new RoundedBoxGeometry(.036,.013,.134,1,.004).rotateX(-.424).translate(sign*.082,.026,.058),bronze,lid);
    boss(V(sign*.082,.053,.098),.009,brass,lid);
    boss(V(sign*.082,.027,.038),.008,brass,lid);
  }
  bar(V(-.083,.174,.456),V(.083,.174,.456),.025,oak,lid,18);
  for(const [owner,byFinish] of batches)for(const [m,pieces] of byFinish){
    const geo=mergeGeometries(pieces,false);
    for(const a of Object.values(geo.attributes))if(!a.array.every(Number.isFinite))throw Error('Invalid wash copper geometry');
    const mesh=new THREE.Mesh(geo,m);mesh.name=m.name;owner.add(mesh);
  }
  return root;
}
