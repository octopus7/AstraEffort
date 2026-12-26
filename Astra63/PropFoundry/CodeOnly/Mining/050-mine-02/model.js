import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.67,.435,1];

// Loaded colliery tub. The treads sit at Y=0 on heads centred at Z=±.324,
// the inside flanges run just below the heads of the 600 mm gauge line.
export function createProp(){
  const cart=new THREE.Group(), parts=new Map(), V=THREE.Vector3;
  cart.name='Oak sided coal tub';
  let state=501907;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const M=(name,color,metalness=.32,roughness=.55,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});

  // Eight separate lengths of sawn oak, with drifting fibres and oil shadows.
  function timber(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'); c.width=1536;c.height=1024;
    const g=c.getContext('2d');
    let seed=89;
    const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let k=0;k<8;k++){
      const y=k*128;
      const tint=g.createLinearGradient(0,y,0,y+128);
      for(const [t,a] of [[0,157],[.08,211],[.32,235],[.77,220],[.96,192],[1,145]])
        tint.addColorStop(t,'rgb('+a+','+(a-4)+','+(a-13)+')');
      g.fillStyle=tint;g.fillRect(0,y,c.width,128);
      const knot=185+r()*1160,ky=32+r()*64;
      for(let i=0;i<280;i++){
        const a=r()*1690-220, b=a+36+700*r()**2, h=128*r();
        const w=(r()**4)*3+.35;
        const line=x=>y+h+1.5*Math.sin(x/71+k+h/59)+1.5*Math.sin(x/121+h/23)+
          Math.exp(-((x-knot)**2/11000))*(h-ky)*Math.exp(-((h-ky)**2/340));
        g.fillStyle=r()<.63?'rgba(76,49,33,'+(.04+.25*r())+')':'rgba(255,245,205,'+(.08+.5*r())+')';
        g.beginPath();
        for(let x=a;x<b;x+=12)g.lineTo(x,line(x));
        for(let x=b;x>=a;x-=12)g.lineTo(x,line(x)+w*Math.sin((x-a)*Math.PI/(b-a)));
        g.fill();
      }
      for(let q=5;q>0;q--){
        g.beginPath();g.ellipse(knot,y+ky,5*q,1.5*q,-.05,0,Math.PI*2);
        g.strokeStyle='rgba(65,45,29,.22)';g.stroke();
      }
      for(let i=0;i<450;i++){
        g.fillStyle='rgba(58,39,28,.18)';
        g.fillRect(r()*1536,y+r()*127,r()*6+.5,r()*2+.5);
      }
    }
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;tex.name='Oak streaks and knots';
    return tex;
  }
  const grain=timber(), wood=['#c88147','#cb8649','#b67342','#d49455'].map((c,i)=>M('Pit oak stave '+(i+1),c,0,.85,grain));
  const sill=M('Tar sealed timber','#73432d',0,.87,grain),
    steel=M('Grease blue frame iron','#37454a',.56),
    paint=M('Worn bottle green enamel','#285353',.35,.52),
    edge=M('Pale exposed green edges','#53807a',.38),
    rust=M('Oxidised bolt shanks','#985638',.46),
    brass=M('Oiled bronze nuts','#c69354',.58,.41),
    rim=M('Turned steel tread','#909293',.78,.31),
    hub=M('Cast wheel centres','#56636a',.65),
    black=M('Packed coal fines','#202228',.02,.83),
    coals=['#30363e','#282b33','#3b4045','#343138','#252934'].map((c,i)=>M('Bituminous coal '+(i+1),c,.14,.46+i*.046));
  const yAxis=new V(0,1,0);
  function put(m,g){
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,a,b,c,bevel=0,angle=0){
    const g=bevel?new RoundedBoxGeometry(a,b,c,1,bevel):new THREE.BoxGeometry(a,b,c);
    put(m,g.rotateZ(angle).translate(x,y,z));
  }
  function rod(m,p,q,r,n=12,r2=r){
    const d=new V(...q).sub(new V(...p)),v=new V(...p).addScaledVector(d,.5);
    put(m,new THREE.CylinderGeometry(r2,r,d.length(),n)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(yAxis,d.normalize())).translate(...v));
  }
  function tube(m,points,r,n=16){
    put(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new V(...p))),n,r,8));
  }
  function paintUV(g,axis,row){
    const pos=g.attributes.position,uv=g.attributes.uv;g.computeBoundingBox();
    const b=g.boundingBox;
    for(let i=0;i<pos.count;i++){
      const a=(pos.getComponent(i,axis)-b.min.getComponent(axis))/(b.max.getComponent(axis)-b.min.getComponent(axis));
      const t=(pos.getY(i)-b.min.y)/(b.max.y-b.min.y);
      uv.setXY(i,.005+.985*a,(row+.015+.97*t)/8);
    }
  }
  // A slight splay is built into the planks and into the ironwork that grips them.
  const base=.46, top=1.15, halfX=y=>.729+(y-base)*.192,halfZ=y=>.376+(y-base)*.146;
  function shell(m,side,s,along,y,offset,w,h,d,b,stretch=false,row=0){
    const A=side?halfX:halfZ,B=side?halfZ:halfX;
    const g=new RoundedBoxGeometry(side?w:d,h,side?d:w,1,b);
    if(m.map)paintUV(g,side?0:2,row);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const Y=p.getY(i)+y,ratio=A(Y)/A(y);
      const L=(side?p.getX(i):p.getZ(i))*(stretch?ratio:1)+along*A(Y),
        N=(side?p.getZ(i):p.getX(i))+s*(B(Y)+offset);
      p.setXYZ(i,side?L:N,Y,side?N:L);
    }
    g.computeVertexNormals();put(m,g);
  }
  function nail(m,side,s,a,y,d,r){
    const l=a*(side?halfX:halfZ)(y),n=(side?halfZ:halfX)(y)+d;
    const at=t=>side?[l,y,s*(n+t)]:[s*(n+t),y,l];
    rod(m,at(0),at(.012),r,8,r*.78);
  }
  for(const s of [-1,1]){
    for(const side of [true,false]){
      for(let i=0;i<4;i++){
        const y=base+.086+i*.172;
        shell(wood[(i+(s===1?0:1)+(side?0:2))%4],side,s,0,y,-.024,
          (side?halfX(y)*2:halfZ(y)*2-.089),.169,.048,.007,true,(i+(side?0:4)+(s<0?2:0))%8);
      }
      // Rolled channel at the mouth and strake around the foot.
      for(const [y,h,d] of [[.489,.065,.071],[1.129,.055,.079]]){
        const length=(side?halfX(y):halfZ(y))*2;
        shell(paint,side,s,0,y,-.008,length+(side?.06:-.04),h,d,.007,true);
        shell(edge,side,s,0,y+h/2-.004,.022,length+(side?.061:.015),.009,.015,.003,true);
        for(const t of (side?[-.74,0,.74]:[0]))nail(hub,side,s,t,y,.025,.013);
      }
      for(const a of (side?[-.954,-.412,.412,.954]:[-.895,.895])){
        const corner=Math.abs(a)>.8;
        shell(paint,side,s,a,.81,.011,corner?(side?.113:.129):.076,.648,.024,.005);
        shell(steel,side,s,a,.493,.03,corner?.127:.092,.067,.021,.004);
        for(let i=0;i<4;i++)nail((i===0||i===3)?brass:hub,side,s,a,.56+.164*i,.021,.016);
        nail(rust,side,s,a,.492,.04,.018);
      }
    }
    // Folded draw handle bolted to the end board.
    for(const a of [-.39,.39]){
      shell(steel,false,s,a,.911,.009,.065,.117,.024,.009);
      nail(brass,false,s,a,.936,.019,.014);
    }
    const grip=[[-.173,.89,.029],[-.173,.89,.082],[-.143,.882,.103],[.143,.882,.103],[.173,.89,.082],[.173,.89,.029]];
    tube(hub,grip.map(([l,y,d])=>[s*(halfX(y)+d),y,l]),.016);
    rod(steel,[s*.913,.882,-.116],[s*.913,.882,.116],.019);
    // Oak sole bars pinned to short transverse buffer beams.
    const beam=new RoundedBoxGeometry(1.69,.104,.128,1,.01);
    paintUV(beam,0,s>0?3:6);put(sill,beam.translate(0,.407,s*.295));
    box(steel,0,.364,s*.295,1.675,.019,.137,.004);
    box(steel,s*.799,.406,0,.119,.122,.807,.012);
    box(paint,s*.857,.406,0,.029,.116,.779,.006);
    for(const a of [-.316,-.237,.237,.316])rod(brass,[s*.87,.406,a],[s*.882,.406,a],.017,6);
    box(hub,s*.881,.406,0,.102,.097,.162,.012);
    tube(steel,[[s*.885,.406,-.05],[s*.999,.406,-.05],[s*1.033,.406,0],[s*.999,.406,.05],[s*.885,.406,.05]],.018);
    rod(brass,[s*.901,.348,0],[s*.901,.464,0],.025,8);
  }
  box(sill,0,.462,0,1.46,.046,.735,.006);

  // Flange, running face and deep rolled inner lip share a single turned profile.
  for(const x of [-.492,.492]){
    const y=.165;
    rod(steel,[x,y,-.407],[x,y,.407],.038,16);
    for(const s of [-1,1]){
      function lathe(m,p){
        const shape=p.map(([r,z])=>new THREE.Vector2(r,z));
        put(m,new THREE.LatheGeometry(shape,28).rotateX(s*Math.PI/2).translate(x,y,0));
      }
      lathe(steel,[[.125,.274],[.18,.274],[.186,.28],[.186,.29],[.164,.297],[.158,.365],[.147,.372],[.124,.372],[.117,.364],[.117,.282],[.125,.274]]);
      lathe(rim,[[.165,.296],[.165,.362],[.159,.369],[.151,.369],[.154,.296],[.165,.296]]);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3+.19;
        box(hub,x+Math.cos(a)*.086,y+Math.sin(a)*.086,s*.324,.102,.028,.048,.006,a);
      }
      rod(hub,[x,y,s*.272],[x,y,s*.388],.062,20,.053);
      rod(rust,[x,y,s*.38],[x,y,s*.397],.048,16);
      rod(brass,[x,y,s*.394],[x,y,s*.41],.037,8,.034);
      rod(steel,[x,y,s*.409],[x,y,s*.414],.016);
      box(steel,x,.271,s*.216,.114,.195,.093,.013);
      box(paint,x,.18,s*.216,.143,.107,.11,.014);
      for(const dx of [-.073,.073])rod(steel,[x+dx,y+.035,s*.226],[x+dx*1.35,.36,s*.235],.015);
      box(steel,x,.393,s*.358,.21,.071,.021,.006);
      for(const dx of [-.071,.071])rod(hub,[x+dx,.395,s*.368],[x+dx,.395,s*.38],.017,6);
    }
  }

  // Two crests of fractured coal. Crack the faces along common vertex positions.
  const rise=(x,z)=>1.109+Math.max(0,1-(x/.83)**2-(z/.43)**2)*(.227+.042*Math.cos(8*x+.5));
  const bed=new THREE.PlaneGeometry(1.55,.792,14,8).rotateX(-Math.PI/2),p=bed.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,rise(p.getX(i),p.getZ(i))-.035+.015*Math.sin(i*33));
  bed.computeVertexNormals();put(black,bed);
  function lump(x,z,r,y){
    const g=rand()<.76?new THREE.IcosahedronGeometry(1):new THREE.DodecahedronGeometry(1);
    const pos=g.attributes.position, seed=rand()*9;
    for(let j=0;j<pos.count;j++){
      const v=new V().fromBufferAttribute(pos,j);
      v.multiplyScalar(.93+.19*Math.sin(v.x*7+v.y*12-v.z*31+seed));pos.setXYZ(j,...v);
    }
    g.computeVertexNormals();
    g.scale(r*(.88+.47*rand()),r*(.6+.48*rand()),r*(.68+.27*rand())).rotateY(rand()*6.28).rotateZ(rand()-.5);
    put(coals[Math.floor(rand()*coals.length)],g.translate(x,y,z));
  }
  for(let i=0;i<11;i++)for(let j=0;j<6;j++){
    const x=(i-5)*.137+.041*(rand()-.5),z=(j-2.5)*.121+.034*(rand()-.5);
    lump(x,z,.079+rand()*.041,rise(x,z));
  }
  for(let k=0;k<56;k++){
    const x=rand()*1.43-.715,z=rand()*.684-.342;
    lump(x,z,.028+.045*rand(),rise(x,z)+.026);
  }
  for(let i=0;i<10;i++)for(let j=0;j<5;j++){
    const x=(i-4.5)*.137+.04*(rand()-.5),z=(j-2)*.121+.036*(rand()-.5);
    lump(x,z,.055+rand()*.04,rise(x,z)+.012);
  }
  for(const s of [-1,1]) for(let i=0;i<18;i++){
    const x=(i-8.5)*.083,z=(.34+rand()*.025)*s;
    lump(x,z,.038+rand()*.02,rise(x,z)+.009);
  }
  for(const [m,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;cart.add(mesh);
  }
  return cart;
}
