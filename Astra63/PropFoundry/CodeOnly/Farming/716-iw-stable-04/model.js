import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI=Math.PI, TAU=PI*2, V=THREE.Vector3;
function paint(name,color,roughness=.56,metalness=.1,options={}) {
  return new THREE.MeshStandardMaterial({name,color,roughness,metalness,...options});
}
function frame(name,p,x=0,y=0,z=0,ry=0) {
  const q=new THREE.Group(); q.name=name;
  q.position.set(x,y,z); q.rotation.y=ry;
  if(p)p.add(q);
  return q;
}
function add(p,m,g,x=0,y=0,z=0){
  const o = new THREE.Mesh(g,m);o.name=m.name;
  o.position.set(x,y,z);p.add(o);return o;
}
function box(p,m,x,y,z,w,h,d,b=0) {
  return add(p,m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
}
function rod(p,m,a,b,r,t=r,n=10){
  const v=new V(...b).sub(new V(...a)), c=v.clone().multiplyScalar(.5).add(new V(...a));
  const o=add(p,m,new THREE.CylinderGeometry(t,r,v.length(),n),c.x,c.y,c.z);
  o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o;
}
function panel(p,m,points,z,d,bevel=0) {
  const shape=new THREE.Shape(points.map(u=>new THREE.Vector2(...u)));
  return add(p,m,new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1}),0,0,z);
}
function finish(p) {
  p.updateMatrixWorld(true);
  const materials=new Map();
  p.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);
    if(!materials.has(o.material)) materials.set(o.material,[]);
    materials.get(o.material).push(g);
  });
  p.clear();
  for(const [m,gs] of materials)add(p,m,mergeGeometries(gs));
  return p;
}

export const view=[.47,.84,1];
const H=.128, Z=.138;

// The pin through the back edge is the actual lid pivot. Active closes
// the chest. The spare shoe and the nail strips travel with the lid.
export function setState(root,active) {
  root.getObjectByName('Hinged lid').rotation.x=active?0:-1.91;
}
export function createProp() {
  const root=frame("Farrier's shoe and nail chest"), body=frame('Chest and stock'), lid=frame('Hinged lid');
  const enamel=paint('Dark bottle green painted pine',0x245858,.5),
        teal=paint('Weathered green board edges',0x39736a,.52),
        chestnut=paint('Walnut shadows',0x663721,.71),
        oak=paint('Honey oak',0xb7713b,.67),
        grain=paint('Sapwood flecks',0xe1a864,.72),
        ash=paint('Pale ash dividers',0xd89a55,.62),
        boards=[0x995229,0x9d5a2e,0xae652e,0xac5e30].map((c,i)=>paint('Oiled pine board '+(i+1),c,.65)),
        black=paint('Blackened iron',0x303d43,.46,.68),
        rim=paint('Old tinplate',0x65717a,.43,.59),
        heel=paint('Forged scale',0x46545d,.48,.57),
        steel=paint('Brushed shoe steel',0x8799a3,.39,.62),
        bright=paint('Polished hoof iron',0xb8c4c5,.36,.61),
        nails=paint('Cut nail steel',0xb2b8bd,.37,.64),
        facets=paint('Planished nail heads',0xcad2cc,.33,.59),
        brass=paint('Oiled brass hardware',0xc99044,.32,.65),
        gold=paint('Bright brass rivets',0xe6b561,.33,.60),
        leather=paint('Oxblood harness leather',0x873523,.58),
        edge=paint('Burnished leather edge',0xb4562d,.52),
        felt=paint('Dark red felt lining',0x712d24,.89),
        dark=paint('Punch mark shadow',0x222932,.77,.32);
  let seed=48702;
  function random(){seed=seed*16807%2147483647;return seed/2147483647;}
  function stud(p,x,y,z,sign=1,m=gold,r=.005){
    rod(p,m,[x,y,z],[x,y,z+.0032*sign],r,r*.78,8);
  }
  function topStud(p,x,y,z,r=.005,m=gold){
    rod(p,m,[x,y,z],[x,y+.003,z],r,r*.72,8);
  }
  function arc(p,m,points,r,n=15,k=6) {
    add(p,m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>new V(...a))),n,r,k));
  }
  // Draw the shoe in plan, using punched rectangular holes and a gently
  // flattened toe. Positive local Z is the toe, the two heels face back.
  const side=[[.063,-.091],[.072,-.06],[.079,-.022],[.078,.019],
    [.07,.047],[.054,.069],[.027,.087],[0,.09]];
  const centre=new THREE.CatmullRomCurve3(side.map(([x,z])=>new V(x,0,z)));
  function point(t,d,s){
    const p=centre.getPoint(t),v=centre.getTangent(t);
    return [s*(p.x+v.z*d),-(p.z-v.x*d)];
  }
  function shapePt(t,sign,outer){
    return point(t,(outer?1:-1)*(.011+.0044*Math.sin(t*PI*.67)),sign);
  }
  function shoe(p,x,y,z,sz,angle,m,detail=true){
    const q=frame('Punched forged shoe',p,x,y,z,angle); q.scale.setScalar(sz);
    const pts=[],N=detail?20:14;
    for(const s of [1,-1])for(let j=s===1?0:1;j<=N;j++)pts.push(shapePt(s===1?j/N:1-j/N,s,true));
    for(const s of [-1,1])for(let j=s===-1?0:1;j<=N;j++)pts.push(shapePt(s===-1?j/N:1-j/N,s,false));
    const outline=new THREE.Shape(pts.map(v=>new THREE.Vector2(...v)));
    const cuts=[.18,.34,.5,.66];
    for(const s of [-1,1])if(detail){
      for(const t of cuts){
        const rect=[point(t-.021,-.004,s),point(t-.021,.004,s),point(t+.021,.004,s),point(t+.021,-.004,s)];
        const hole=new THREE.Path(rect.map(a=>new THREE.Vector2(...a)));
        outline.holes.push(hole);
      }
    }
    const g=new THREE.ExtrudeGeometry(outline,{depth:.011,bevelEnabled:detail,bevelThickness:.00135,bevelSize:.0014,bevelSegments:1});
    add(q,m,g,0,.00135,0).rotation.x=-PI/2;
    for(const s of [-1,1]) {
      if(detail){
        // A cut fuller on either side links the nail punches. Dark webs
        // between holes leave a bright chamfer around each actual opening.
        const ts=[.077,...cuts,.78];
        for(let i=0;i<ts.length-1;i++){
          const lo=ts[i]+(i?.023:0), hi=ts[i+1]-(i<4?.023:0);
          const shape=[];
          for(const k of [1,-1])for(let j=0;j<=3;j++){
            const t=lo+(hi-lo)*(k===1?j:3-j)/3;
            shape.push(point(t,k*.0029,s));
          }
          const o=panel(q,heel,shape,0,.0005);
          o.rotation.x=-PI/2;o.position.y=.0135;
        }
        for(let j=0;j<3;j++){
          const t=.802+j*.038;
          const [a,b]=point(t,.0048,s);
          box(q,heel,a,.01385,-b,.0024,.00045,.0053).rotation.y=s*(.41-j*.12);
        }
      }
      box(q,heel,s*.063,.014,-.085,.021,.0035,.012,.0012).rotation.y=s*.23;
    }
    return q;
  }
  // Farrier's nails have a tapered rectangular shank and a faceted,
  // beveled head that seats in the fuller. The local head points to -Z.
  function nail(p,x,y,z,length,angle,roll=0) {
    const q=frame('Cut horseshoe nail',p,x,y,z,angle);q.rotation.z=roll;
    const s=length/.082;q.scale.setScalar(s);
    const vertices=[],ids=[],uv=[];
    const rings=[[-.041,.0043,.003],[-.038,.006,.0049],[-.031,.0058,.0044],
      [-.025,.0031,.002],[.027,.0016,.0012],[.041,.0007,.00018]];
    for(let j=0;j<rings.length;j++){
      const [z,w,h]=rings[j];
      for(let i=0;i<4;i++){
        vertices.push(i===0||i===3?-w:w,(i<2?-h:h)+(j===5?.001:0),z);
        uv.push((i===1||i===2)?1:0,j/(rings.length-1));
        if(j){
          const a=j*4+i,b=j*4+(i+1)%4;
          ids.push(a-4,b-4,b,b,a,a-4);
        }
      }
    }
    ids.push(0,2,1,0,3,2,20,21,22,20,22,23);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ids);
    const shape=g.toNonIndexed();shape.computeVertexNormals();
    add(q,nails,shape);
    box(q,facets,0,0,-.0413,.0086,.006,.0007);
  }
  // Bottom, finger-jointed wooden case and painted upper arris.
  box(body,chestnut,0,.013,0,.55,.022,.272,.004);
  box(body,felt,0,.027,0,.521,.012,.244,.003);
  for(const s of [-1,1]){
    box(body,enamel,0,.07,s*.129,.55,.112,.018,.003);
    box(body,oak,0,.07,s*.1195,.522,.096,.003);
    box(body,teal,0,.106,s*.138,.529,.007,.003);
    box(body,ash,0,.123,s*.128,.551,.01,.019,.002);
    box(body,enamel,s*.266,.07,0,.018,.113,.242,.003);
    box(body,ash,s*.266,.123,0,.018,.01,.238,.002);
    box(body,boards[1],s*.256,.072,0,.004,.1,.235);
    for(const t of [-1,1]){
      const x=s*.252,z=t*.117;
      box(body,black,x,.005,z,.051,.01,.049,.002);
      box(body,black,x,.066,t*.14,.052,.116,.005,.0016);
      box(body,black,s*.277,.066,z,.005,.116,.05,.0016);
      for(const y of [.023,.103]){
        stud(body,x-s*.009,y,t*.142,t);
        rod(body,brass,[s*.279,y,z-t*.009],[s*.283,y,z-t*.009],.005,.004,8);
      }
      for(const y of [.039,.116]){
        box(body,rim,x,.0002+y,t*.142,.052,.003,.002);
        box(body,rim,s*.279,y,z,.002,.003,.05);
      }
    }
    // Hinges span the frames. One knuckle turns with the lid.
    box(body,black,s*.184,.101,-.14,.056,.053,.006,.002);
    for(const k of [-1,1]){
      stud(body,s*.184+.017*k,.091,-.143,-1,brass);
      const x=s*.184+.022*k;
      rod(body,brass,[x-.008,H,-Z],[x+.008,H,-Z],.008,.008,12);
    }
    // Folding side bail and iron bosses for lifting the loaded case.
    const side=frame('Cast lifting handle',body,s*.275,.084,0,s*PI/2);
    for(const k of [-1,1]){
      rod(side,black,[k*.049,0,0],[k*.049,0,.008],.014,.014,12);
      stud(side,k*.049,0,.008,1,brass,.008);
    }
    arc(side,brass,[[-.049,0,.011],[-.049,-.036,.018],[-.035,-.044,.018],[.035,-.044,.018],[.049,-.036,.018],[.049,0,.011]],.004,18);
    rod(side,leather,[-.031,-.049,.018],[.031,-.049,.018],.007,.007,10);
  }
  // Brass mortise lock, keyhole and pair of raised rivet bands.
  panel(body,brass,[[-.047,.115],[-.047,.057],[-.026,.044],[.026,.044],[.047,.057],[.047,.115]],.139,.006,.002);
  rod(body,black,[0,.077,.145],[0,.077,.149],.021,.021,16);
  rod(body,gold,[0,.077,.149],[0,.077,.151],.016,.016,16);
  stud(body,0,.081,.151,1,dark,.005);
  box(body,dark,0,.073,.153,.0054,.013,.003);
  for(const s of [-1,1])for(const y of [.064,.101])stud(body,.034*s,y,.147,1,gold,.0035);
  box(body,black,0,.118,.142,.055,.019,.011,.002);
  // Heel and toe stock, separated by size. A felted raised shelf keeps
  // the contents visible without exceeding the lid rebate when closed.
  for(const x of [-.038,.136])box(body,ash,x,.071,0,.011,.091,.236,.002);
  box(body,chestnut,-.149,.044,0,.208,.026,.232);
  box(body,felt,-.149,.059,0,.207,.005,.231);
  box(body,chestnut,.049,.051,0,.162,.043,.232);
  box(body,felt,.049,.074,0,.16,.005,.23);
  for(let i=0;i<4;i++)shoe(body,-.148,.062+i*.015,0,1.015,[.042,-.035,.026,-.076][i],[black,heel,rim,bright][i],i===3);
  for(let i=0;i<4;i++)shoe(body,.049,.077+i*.012,-.004,.806,[-.09,.056,-.037,.114][i],[heel,black,rim,steel][i],i===3);
  box(body,ash,.199,.071,-.012,.113,.09,.01,.002);
  // Two small bins of loose, interleaved cut nails.
  for(const k of [-1,1]){
    const z=k<0?-.068:.054;
    box(body,chestnut,.198,.051,z,.111,.052,.098);
    box(body,leather,.198,.078,z,.111,.005,.098);
    for(let i=0;i<16;i++){
      const layer=Math.floor(i/7),j=i%7;
      nail(body,.157+j*.013+.005*random(),.086+.008*layer,z+.014*(random()-.5),
        .069+random()*.012,PI*(i%2)+.38*(random()-.5),random()*PI);
    }
    for(let j=0;j<3;j++) nail(body,.196,.104+j*.003,z+(j-1)*.023,.085-j*.004,
      (j%2?-.9:1.16)+.35*(random()-.5),random()*PI);
  }
  for(let j=0;j<19;j++){
    const x=-.207+.377*random(),y=.026+.068*random();
    if(Math.abs(x)<.061)continue;
    panel(body,j%4?teal:oak,[[x,y],[x+.006,y+.0015],[x+.043,y+.0008],[x+.019,y-.0004]],.138,.00045);
  }
  // Lid built in its closed position from the rear hinge line, with a
  // recessed board lining, spare front shoe, and two leather nail loops.
  box(lid,enamel,0,.037,Z,.548,.014,.276,.003);
  for(let j=0;j<5;j++){
    box(lid,boards[j%4],(j-2)*.101,.027,Z,.1,.009,.228,.0015);
    for(let i=0;i<2;i++){
      const x=(j-2)*.101+.07*(random()-.5);
      box(lid,j%2?oak:chestnut,x,.0224,.054+.14*random(),.0007,.0008,.044+.014*random());
    }
  }
  for(const s of [-1,1]){
    box(lid,teal,0,.022,Z+s*.128,.55,.044,.02,.003);
    box(lid,teal,s*.265,.022,Z,.02,.044,.236,.003);
    box(lid,ash,0,.0038,Z+s*.125,.505,.009,.011,.001);
    box(lid,ash,s*.253,.004,Z,.01,.009,.239,.0015);
    box(lid,black,s*.184,.022,-.002,.053,.04,.006,.002);
    rod(lid,brass,[s*.184-.014,0,0],[s*.184+.014,0,0],.008,.008,12);
    box(lid,black,s*.184,.044,Z,.046,.006,.272,.002);
    for(const k of [-1,1]){
      topStud(lid,s*.184,.047,Z+k*.113);
      box(lid,black,s*.253,.022,Z+k*.139,.05,.039,.006,.0015);
      box(lid,black,s*.277,.022,Z+k*.116,.006,.04,.048,.0015);
      stud(lid,s*.246,.022,Z+k*.142,k);
    }
    box(lid,teal,0,.044,Z+s*.108,.309,.006,.013,.002);
    box(lid,teal,s*.149,.044,Z,.013,.006,.199,.002);
  }
  for(const s of [-1,1]) for(const k of [-1,1]) {
    const cap=frame('Lid lining screw',lid,s*.234,.0225,Z+k*.098);
    cap.rotation.x=PI;
    topStud(cap,0,0,0,.005,brass);
    box(cap,chestnut,0,.003,0,.006,.001,.001).rotation.y=k*s*.42;
  }
  box(lid,brass,0,.014,.279,.072,.029,.007,.003);
  for(const s of [-1,1])stud(lid,s*.025,.015,.283);
  const liner=frame('Spare shoe and nail pockets',lid,0,.0225,Z);
  liner.rotation.x=PI;
  shoe(liner,0,0,-.002,.963,.012,steel,true);
  for(const s of [-1,1]){
    box(liner,leather,s*.074,.015,-.039,.055,.003,.019,.001);
    for(const k of [-1,1]){
      box(liner,edge,s*.074+k*.025,.008,-.039,.006,.014,.019,.001);
      topStud(liner,s*.074+k*.021,.016,-.039,.0035);
    }
    const x=.174*s;
    box(liner,chestnut,x,.002,.005,.093,.005,.096,.003);
    for(let i=-2;i<=2;i++)nail(liner,x+.016*i,.009,.001+.002*i,.09+.004*(i%2),.02*i,.17*i);
    box(liner,leather,x,.014,.017,.111,.007,.036,.003);
    for(const k of [-1,1]){
      box(liner,edge,x,.018,.017+k*.013,.108,.002,.003);
      box(liner,leather,x+.05*k,.009,.017,.011,.015,.037,.002);
      topStud(liner,x+.048*k,.017,.017,.0045);
    }
  }
  topStud(liner,0,.013,.084,.006,brass);
  root.add(finish(body),finish(lid));
  lid.position.set(0,H,-Z);
  setState(root,false);
  return root;
}
