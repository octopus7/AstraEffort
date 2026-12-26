import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.275,.191,1];

// Lettering is paint on the frieze. The same mask is used for the arabesques
// on both sides of the cabinet name.
function paintedFrieze(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=1536;c.height=224;
  const p=c.getContext('2d');
  p.translate(768,112);
  p.textBaseline='middle';p.textAlign='center';
  p.font='bold 133px Georgia, serif';
  p.fillStyle='#f8e2ae';p.fillText('LOST  PROPERTY',0,12,1170);
  p.lineWidth=6;p.lineCap='round';p.strokeStyle='#e4b25a';
  for(const s of [-1,1]){
    p.save();p.scale(s,1);
    for(const f of [-1,1]){
      p.beginPath();p.moveTo(622,9*f);p.bezierCurveTo(647,44*f,667,12*f,718,6*f);p.stroke();
      p.beginPath();p.moveTo(624,82*f);p.lineTo(47,82*f);p.stroke();
    }
    p.beginPath();p.arc(703,0,8,0,Math.PI*2);p.fill();p.restore();
    p.beginPath();p.moveTo(-24,82*s);p.lineTo(0,73*s);p.lineTo(24,82*s);p.lineTo(0,91*s);p.fill();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}

function timber(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const p=c.getContext('2d');
  p.fillStyle='#faeddb';p.fillRect(0,0,512,256);
  for(let k=0;k<147;k++){
    p.lineWidth=.6+Math.sin(k*34.93)**2;
    p.strokeStyle=k%4?'rgba(93,38,12,.12)':'rgba(255,252,222,.46)';
    p.beginPath();
    for(let i=0;i<=64;i++){
      const u=i*Math.PI/32;
      p.lineTo(i*8,k*1.84-6+Math.cos(k*85.29)+3.2*Math.cos(u+k*.17)+2*Math.sin(2*u+k*.24)+Math.sin(5*u+k*.32));
    }
    p.stroke();
  }
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}

export function setState(root,active){
  root.getObjectByName('Left glazed door').rotation.y=active?-1.33:0;
  root.getObjectByName('Right glazed door').rotation.y=active?1.33:0;
  root.getObjectByName('Middle property drawer').position.z=active?.188:0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Port lost property cabinet';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),Y=V(0,1,0),Z=V(0,0,1),tau=Math.PI*2;
  const oakGrain=timber(),paint=paintedFrieze();
  const mat=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const frame=mat('Petrol green painted joinery',0x215354,.41,.08);
  const field=mat('Blue green inset panels',0x367673,.42,.075);
  const trim=mat('Worn green beading',0x4a8b80,.38,.15);
  const shade=mat('Deep green drawer reveals',0x142f33,.61,.08);
  const walnut=mat('Waxed walnut moulding',0x88482c,.4,0,oakGrain);
  const oak=mat('Quarter sawn honey oak',0xba7847,.48,0,oakGrain);
  const lining=mat('Cedar interior',0x764327,.59,0,oakGrain);
  const bronze=mat('Patinated bronze',0x89542f,.38,.66);
  const brass=mat('Worn brass locks and pulls',0xdca64c,.29,.75);
  const gold=mat('Polished brass trim',0xf1cb79,.32,.61);
  const enamel=mat('Ivory enamel knob',0xf5e5be,.26,.05);
  const iron=mat('Blackened iron',0x2b393f,.41,.52);
  const glaze=mat('Faint green rolled glass',0xabdfdf,.16,.11);
  glaze.transparent=true;glaze.opacity=.085;glaze.depthWrite=false;glaze.side=THREE.DoubleSide;
  const tan=mat('Russet saddle leather',0xb05229,.51);
  const chocolate=mat('Oxblood leather binding',0x713225,.47);
  const felt=mat('Blue black bowler felt',0x304151,.74);
  const silk=mat('Garnet hat ribbon',0x9d342e,.53);
  const navy=mat('Cobalt rain silk',0x395382,.58);
  const crimson=mat('Claret rain silk',0x9f3c38,.63);
  const scarf=mat('Honey yellow wool scarf',0xe2a14b,.83);
  const linen=mat('Warm ivory twill',0xe9d1a7,.84);
  const lettering=mat('Gilded frieze lettering',0xe6d7bc,.47,.07,paint);
  lettering.alphaTest=.35;
  const batches=new Map();
  let target=root;
  function moving(name,x,z){
    const node=new THREE.Group();node.name=name;node.position.set(x,0,z);root.add(node);return node;
  }
  function add(g,m,p,axis){
    if(axis)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,axis.clone().normalize()));
    if(p)g.translate(p.x,p.y,p.z);
    g.translate(-target.position.x,-target.position.y,-target.position.z);
    if(!batches.has(target))batches.set(target,new Map());
    const parts=batches.get(target);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function board(m,x,y,z,w,h,d,r=.005,axis='x'){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(oakGrain&&m.map===oakGrain){
      const {position:p,normal:n,uv}=g.attributes;
      for(let k=0;k<p.count;k++){
        const a=p.getX(k)+x,b=p.getY(k)+y,c=p.getZ(k)+z;
        const top=Math.abs(n.getY(k))>.66,side=Math.abs(n.getX(k))>.66;
        const u=axis==='y'&&!top?b:side?c:a;
        const v=top?c:axis==='y'?a+c:b;
        uv.setXY(k,u*1.31+.48,v*2.21+.4);
      }
    }
    add(g,m,V(x,y,z));
  }
  function boss(m,x,y,z,r,h=r,d=r){
    add(new THREE.SphereGeometry(1,12,7).scale(r,h,d),m,V(x,y,z));
  }
  function disk(m,x,y,z,r,h,axis=Z,n=12){
    add(new THREE.CylinderGeometry(r,r,h,n),m,V(x,y,z),axis);
  }
  function turn(m,x,y,z,profile,n=16){
    add(new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n),m,V(x,y,z));
  }
  function bent(m,path,r,n=16,s=7){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),n,r,s),m);
  }
  function outline(m,x,y,z,w,h,t,d){
    for(const f of [-1,1]){
      board(m,x+f*(w-t)/2,y,z,t,h,d,.003,'y');
      board(m,x,y+f*(h-t)/2,z,w-2*t,t,d,.003);
    }
  }
  // Turned feet and the lower mortised carcase.
  for(const x of [-.477,.477])for(const z of [-.186,.186]){
    turn(bronze,x,0,z,[[0,0],[0,.041],[.008,.044],[.019,.044],[.024,.037]],12);
    turn(walnut,x,0,z,[[.019,.037],[.029,.04],[.036,.036],[.051,.032],[.066,.042],
      [.078,.05],[.089,.05],[.102,.043],[.114,.046]],14);
    disk(brass,x,.031,z,.041,.009,Y);
  }
  board(walnut,0,.122,0,1.138,.043,.533,.012);
  board(oak,0,.151,0,1.113,.026,.515,.008);
  board(frame,0,.174,0,1.084,.022,.486);
  board(shade,0,.27,-.206,1.055,.194,.055);
  board(frame,0,.38,0,1.08,.032,.475);
  board(oak,0,.407,0,1.139,.026,.514,.008);
  // Panelled ends, rear stiles and recessed cedar boarding.
  for(const s of [-1,1]){
    board(frame,s*.523,.79,0,.045,1.247,.467,.006,'y');
    board(field,s*.548,.883,-.004,.017,.958,.364,.006,'y');
    for(const z of [-.181,.173]){
      board(trim,s*.559,.883,z,.012,.956,.015,.004,'y');
    }
    for(const y of [.413,1.352])board(trim,s*.559,y,-.004,.012,.016,.351,.003);
    for(const z of [-.221,.219]){
      board(frame,s*.519,.792,z,.056,1.24,.053,.005,'y');
      board(brass,s*.54,.901,z+.026,.006,.892,.004,.001);
    }
    board(frame,s*.524,.277,.232,.049,.201,.051,.005,'y');
  }
  board(shade,0,.879,-.219,1.031,1.065,.027);
  for(let k=0;k<9;k++){
    const x=(k-4)*.111;
    board(lining,x,.895,-.197,.11,.984,.023,.003,'y');
    board(field,x,.783,-.239,.11,1.208,.015,.003,'y');
  }
  for(const y of [.199,.399,.894,1.357])board(frame,0,y,-.247,1.034,.042,.022,.004);
  board(oak,.124,.911,-.002,.036,.988,.389,.004,'y');
  board(oak,-.197,.905,-.006,.619,.036,.397,.006);
  board(walnut,-.197,.9,.184,.613,.044,.025);
  board(frame,.124,.902,.192,.043,.977,.038);
  for(const x of [-.168,.168])board(frame,x,.272,.011,.02,.183,.452);

  // Moulded pediment. Both curved rails follow the arched wooden crest.
  board(frame,0,1.397,0,1.104,.049,.51,.011);
  board(brass,0,1.422,0,1.119,.011,.515,.004);
  board(walnut,0,1.445,0,1.153,.038,.551,.012);
  const crest=new THREE.Shape();
  crest.moveTo(-.526,1.459);crest.lineTo(-.526,1.52);
  crest.bezierCurveTo(-.405,1.51,-.44,1.626,-.319,1.626);
  crest.bezierCurveTo(-.231,1.626,-.215,1.654,0,1.654);
  crest.bezierCurveTo(.215,1.654,.231,1.626,.319,1.626);
  crest.bezierCurveTo(.44,1.626,.405,1.51,.526,1.52);
  crest.lineTo(.526,1.459);crest.closePath();
  add(new THREE.ExtrudeGeometry(crest,{depth:.038,curveSegments:9,bevelSize:.005,bevelThickness:.005,bevelSegments:2}),frame,V(0,0,.206));
  const line=crest.getPoints(9).slice(1,-2);
  bent(walnut,line.map(p=>V(p.x,p.y,.225)),.0125,44);
  bent(brass,line.map(p=>V(p.x,p.y-.008,.245)),.004,44,6);
  if(paint)add(new THREE.PlaneGeometry(.89,.13),lettering,V(0,1.541,.2505));
  for(const s of [-1,1]){
    turn(walnut,s*.524,1.462,.225,[[0,.027],[.01,.031],[.019,.026],[.058,.019],[.066,.026],[.074,.018]],12);
    boss(brass,.524*s,1.55,.225,.024,.028,.024);
  }

  // The two adjustable glazed doors have independent hinge axes.
  for(const s of [-1,1]){
    const left=s<0,hinge=s*.485,free=.124+s*.004;
    const w=Math.abs(free-hinge),cx=(hinge+free)/2,cy=.897,h=.942;
    target=moving(left?'Left glazed door':'Right glazed door',hinge,.253);
    outline(frame,cx,cy,.224,w,h,.052,.045);
    outline(trim,cx,cy,.248,w-.082,h-.082,.013,.012);
    outline(brass,cx,cy,.247,w-.109,h-.109,.005,.008);
    add(new THREE.PlaneGeometry(w-.1,h-.1),glaze,V(cx,cy,.219));
    for(const y of [.522,1.283]){
      board(bronze,hinge-s*.014,y,.25,.053,.061,.007,.003);
      disk(brass,hinge,y,.254,.011,.092,Y);
      for(const u of [-1,1])disk(gold,hinge,y+u*.031,.254,.012,.007,Y);
    }
    const latch=free+s*.026;
    board(bronze,latch,.898,.25,.034,.123,.012,.006);
    for(const y of [.851,.942])disk(gold,latch,y,.258,.004,.003);
    disk(brass,latch,.913,.261,.018,.016);
    disk(bronze,latch,.913,.278,.009,.018);
    boss(enamel,latch,.913,.293,.019,.019,.016);
    disk(iron,latch,.876,.257,.006,.003);
    board(iron,latch,.869,.258,.006,.011,.003,.001);
  }
  // Small valuables are stored separately below the glazed compartments.
  for(let k=-1;k<=1;k++){
    const x=.333*k;
    target=moving(['Left property drawer','Middle property drawer','Right property drawer'][k+1],x,0);
    board(oak,x,.197,.018,.299,.019,.39);
    board(oak,x,.259,-.173,.299,.138,.018);
    for(const d of [-1,1])board(lining,x+d*.14,.259,.014,.019,.133,.372,.003);
    board(frame,x,.274,.22,.313,.168,.047,.006);
    board(field,x,.274,.245,.282,.135,.014,.005);
    outline(trim,x,.274,.253,.282,.136,.009,.008);
    board(bronze,x,.282,.257,.153,.067,.012,.007);
    board(brass,x,.282,.264,.144,.059,.007,.003);
    for(const d of [-1,1])disk(gold,x+d*.056,.283,.274,.009,.015);
    bent(brass,[V(x-.056,.283,.285),V(x-.043,.261,.302),V(x,.256,.308),
      V(x+.043,.261,.302),V(x+.056,.283,.285)],.007,14);
  }
  target=root;

  // Unclaimed articles remain in their own cabinet compartments.
  // A compact leather document case with a reinforced flap and buckles.
  const bx=-.191;
  board(chocolate,bx,.579,.008,.413,.303,.177,.024);
  board(tan,bx,.58,.03,.402,.296,.159,.02);
  board(tan,bx,.679,.013,.42,.129,.205,.018);
  board(chocolate,bx,.623,.113,.392,.014,.008,.004);
  for(const d of [-1,1]){
    const x=bx+.132*d;
    board(chocolate,x,.59,.114,.038,.273,.014,.005,'y');
    board(chocolate,x,.741,.012,.038,.016,.2,.005);
    outline(brass,x,.615,.125,.055,.052,.007,.008);
    for(const y of [.553,.581,.621])disk(brass,x,y,.127,.0045,.004);
    disk(brass,bx+d*.08,.746,.021,.016,.019,Y);
  }
  bent(chocolate,[V(bx-.08,.751,.021),V(bx-.057,.791,.021),V(bx,.796,.021),
    V(bx+.057,.791,.021),V(bx+.08,.751,.021)],.013);
  // Punched claim ticket tied through the case handle.
  bent(linen,[V(bx-.069,.781,.015),V(bx-.058,.777,.044),V(bx-.039,.749,.109),
    V(bx-.015,.695,.135)],.0024,12,5);
  const ticket=new THREE.Shape();
  ticket.moveTo(-.032,-.092);ticket.lineTo(.032,-.092);ticket.lineTo(.032,0);
  ticket.lineTo(.017,.015);ticket.lineTo(-.017,.015);ticket.lineTo(-.032,0);ticket.closePath();
  const at=V(bx-.015,.695,.135);
  add(new THREE.ExtrudeGeometry(ticket,{depth:.003,bevelEnabled:false}).rotateZ(.31),linen,at);
  disk(bronze,at.x,at.y,.139,.006,.003);
  disk(iron,at.x,at.y,.141,.003,.002);
  for(const h of [.068,.076]){
    add(new THREE.PlaneGeometry(.064,.004).translate(0,-h,0).rotateZ(.31),frame,V(at.x,at.y,.139));
  }
  // The hat rests on a folded wool scarf.
  for(let j=0;j<2;j++){
    board(scarf,bx+j*.012,.941+j*.034,.01,.405-j*.028,.04,.28-j*.02,.018);
    for(const d of [-1,1])for(const off of [.121,.141]){
      board(linen,bx+j*.012+d*off,.941+j*.034,.01,.009,.042,.283-j*.02,.004);
    }
  }
  const brim=new THREE.LatheGeometry([[.0001,0],[.114,0],[.143,.005],[.179,.014],[.184,.022],
    [.179,.029],[.17,.027],[.146,.019],[.105,.018],[.0001,.018]].map(([r,h])=>new THREE.Vector2(r,h)),36);
  brim.scale(1,1,.865);
  add(brim,felt,V(bx,.995,.009));
  const crown=new THREE.LatheGeometry([[.124,.014],[.126,.058],[.123,.099],[.112,.139],
    [.09,.165],[.067,.176],[.038,.181],[0,.183]].map(([r,h])=>new THREE.Vector2(r,h)),36);
  add(crown.scale(1,1,.865),felt,V(bx,.995,.009));
  add(new THREE.CylinderGeometry(.128,.128,.038,32).scale(1,1,.865),silk,V(bx,1.04,.009));
  board(silk,bx+.032,1.04,.12,.097,.041,.016,.006);
  board(chocolate,bx+.032,1.04,.128,.021,.044,.011,.004);

  // Two furled umbrellas. Each fold is pulled toward the ferrule and
  // gathered under a leather strap, with a steam-bent wooden crook.
  for(let j=0;j<2;j++){
    const x=.208+j*.142,z=j?.066:.1,top=j?1.09:1.196;
    const side=j?-1:1;
    const rows=[[.468,.011],[.5,.017],[.615,.027],[.85,.047],[.952,.043],[.968,.044],
      [1.08,.055],[1.153,.063],[1.169,.059],[1.158,.012]];
    const shorten=h=>.46+(h-.46)*(top-.46)/.773;
    const pos=[],uv=[],idx=[],n=40;
    for(let i=0;i<rows.length;i++)for(let k=0;k<=n;k++){
      const h=shorten(rows[i][0]),r=rows[i][1],a=tau*k/n;
      const radius=r*(1+.119*Math.sin(8*a+h*6));
      const wave=i>=7?.014*Math.cos(8*a+h*6):0;
      pos.push(x+Math.sin(a)*radius,h+wave,z+Math.cos(a)*radius);uv.push(k/n,(h-.46)*1.3);
      if(k<n&&i){
        const b=(i-1)*(n+1)+k;
        idx.push(b,b+1,b+n+1,b+1,b+n+2,b+n+1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    add(g,j?crimson:navy);
    disk(iron,x,(.42+top)/2,z,.009,top-.42,Y);
    disk(brass,x,.466,z,.013,.031,Y);
    disk(chocolate,x,shorten(.956),z,.051,.029,Y,18);
    disk(gold,x,shorten(.956),z+.051,.007,.006);
    disk(brass,x,top-.037,z,.014,.034,Y);
    bent(j?walnut:oak,[V(x,top-.021,z),V(x,top+.032,z),V(x+.018*side,top+.066,z),
      V(x+.056*side,top+.066,z),V(x+.074*side,top+.04,z),V(x+.074*side,top+.017,z)],.013,20,8);
    boss(brass,x+.074*side,top+.017,z,.013);
  }
  disk(brass,.32,.796,.163,.009,.364,V(1,0,0));
  for(const [parent,parts] of batches){
    for(const [m,gs] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;parent.add(mesh);
    }
  }
  return root;
}
