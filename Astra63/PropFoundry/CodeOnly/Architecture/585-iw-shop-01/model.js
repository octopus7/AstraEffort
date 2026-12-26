import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Shopfront insert for a 1.6 x 1.6 m opening. Sill-centre pivot at (0,0,0).
// Fits the 0.25 m wall, +Z street face. The weathered sill projects to the street.
export const view=[.355,.212,1];
const ventName='Bottom-hung overlight';

export function setState(root,active){
  root.getObjectByName(ventName).rotation.x=active?-.365:0;
}
export function createProp(){
  const T=THREE,pi=Math.PI,frame=new T.Group(),vent=new T.Group();
  frame.name='Quarter-sawn oak shop display frame';
  vent.name=ventName;
  vent.position.set(0,1.171,-.048);frame.add(vent);
  const batches=new Map();
  let seed=78501;
  const rng=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  function sheet(w,h,draw,wrap=false){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;
    if(wrap)m.wrapS=m.wrapT=T.RepeatWrapping;
    m.anisotropy=4;return m;
  }
  const rays=sheet(640,384,(c,w,h)=>{
    c.fillStyle='#efebe9';c.fillRect(0,0,w,h);
    for(let i=0;i<660;i++){
      const x=rng()*w,y=rng()*h,f=rng(),l=12+rng()*221;
      c.strokeStyle=f>.6?'#fffdf042':'#4d2a1817';c.lineWidth=.5+rng()*1.8;
      c.beginPath();c.moveTo(x-l,y+1.7);c.bezierCurveTo(x-l*.5,y-2,x+5,y+1,x+l,y-1.3);c.stroke();
    }
    for(let i=0;i<120;i++){
      const x=rng()*w,y=rng()*h;
      c.fillStyle='#fff8e952';c.beginPath();c.ellipse(x,y,3+rng()*12,rng()*2,.15,0,pi*2);c.fill();
    }
  },true);
  // The plate has just a few cool, elongated reflections and the shadow of the
  // glazing rebate. There is no scenery or lettering baked into the opening.
  const plate=sheet(768,576,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#203941');g.addColorStop(.32,'#618087');g.addColorStop(.53,'#7e9da1');
    g.addColorStop(.65,'#4c7079');g.addColorStop(1,'#243c42');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const [x,b,a] of [[57,153,.13],[231,27,.16],[494,72,.07],[595,25,.08],[832,129,.13]]){
      c.fillStyle='rgba(221,246,237,'+a+')';c.beginPath();c.moveTo(x,0);c.lineTo(x+b,0);
      c.lineTo(x+b-.45*w,h);c.lineTo(x-.45*w,h);c.fill();
    }
    const s=c.createLinearGradient(0,0,w,0);
    s.addColorStop(0,'#0923219c');s.addColorStop(.04,'#09232100');
    s.addColorStop(.956,'#09232100');s.addColorStop(1,'#09232194');
    c.fillStyle=s;c.fillRect(0,0,w,h);
  });
  function finish(name,color,roughness=.65,metalness=0,map=null){
    return new T.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const oak=finish('Honey oak in spar varnish',0xb3723f,.54,0,rays),
    light=finish('Golden oak moulding',0xcf8a4d,.5,0,rays),dark=finish('Fumed oak',0x6d3826,.61,0,rays),
    amber=finish('Quartered walnut rails',0x94512e,.54,0,rays),deep=finish('Shadow in the flutes',0x663b2a),
    paint=finish('Recessed dark teal enamel',0x255052,.49),bronze=finish('Darkened bronze',0x594232,.46,.53),
    gold=finish('Hand rubbed brass',0xdda854,.33,.71),putty=finish('Old ivory glazing putty',0xe4c89c),
    seam=finish('Tarred glazing tape',0x263738,.72),copper=finish('Hammered copper flashing',0x9b5331,.45,.53),
    lead=finish('Milled lead cames',0x425454,.41,.5),
    sea=finish('Sea green rolled glass',0x448379,.27,.22),straw=finish('Amber cast glass',0xd5974b,.27,.17),
    frost=finish('Ice flower glass',0x9ab0a0,.36,.12),
    glass=finish('Plate glass',plate?0xffffff:0x628287,.22,.15,plate);
  glass.transparent=true;glass.opacity=.61;glass.depthWrite=false;glass.side=T.DoubleSide;
  let parent=frame;
  function put(m,geo,x=0,y=0,z=0,ax=0,ay=0,az=0){
    const g=geo.index?geo.toNonIndexed():geo;
    g.rotateX(ax);g.rotateY(ay);g.rotateZ(az);g.translate(x,y,z);
    if(m===oak||m===light||m===dark||m===amber){
      const {position:p,uv}=g.attributes;
      g.computeBoundingBox();
      const size=g.boundingBox.getSize(new T.Vector3()),vertical=size.y>size.x;
      // Project the whole facet together, even on the narrow bevels.
      const a=new T.Vector3(),b=a.clone(),c=a.clone();
      for(let i=0;i<p.count;i+=3){
        a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);
        const n=b.cross(c),nx=Math.abs(n.x),ny=Math.abs(n.y),nz=Math.abs(n.z);
        const xFace=nx>=ny&&nx>=nz,yFace=!xFace&&ny>=nz;
        for(let j=i;j<i+3;j++){
          const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j);
          const u=vertical?(yFace?Z:Y):(xFace?Z:X);
          const v=vertical?(xFace?Z:X):(yFace?Z:Y);
          uv.setXY(j,u/.57,v/.196);
        }
      }
    }
    if(!batches.has(parent))batches.set(parent,new Map());
    const bin=batches.get(parent);
    if(!bin.has(m))bin.set(m,[]);bin.get(m).push(g);
  }
  function bar(m,x,y,z,w,h,d,r=0,angle=0){
    put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,0,0,angle);
  }
  function cyl(m,x,y,z,r,h,axis='z',n=14){
    put(m,new T.CylinderGeometry(r,r,h,n),x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0);
  }
  function rim(m,x,y,z,w,h,v,d,r=.002){
    for(const s of [-1,1]){
      bar(m,x+s*(w-v)/2,y,z,v,h,d,r);
      bar(m,x,y+s*(h-v)/2,z,w-2*v,v,d,r);
    }
  }
  function gem(m,x,y,z,a,b,r){
    const path=new T.Shape([[-a,0],[0,b],[a,0],[0,-b]].map(p=>new T.Vector2(...p)));
    put(m,new T.ExtrudeGeometry(path,{depth:r,bevelEnabled:true,bevelSegments:1,bevelSize:.0012,bevelThickness:.0012}),x,y,z);
  }
  // Stepped sill, rounded drip nose and ventilated head casing.
  bar(dark,0,.013,0,1.6,.026,.247,.004);
  bar(oak,0,.047,.018,1.594,.048,.277,.006);
  bar(light,0,.077,.034,1.6,.024,.314,.006);
  bar(amber,0,.099,.034,1.597,.026,.327,.006);
  bar(gold,0,.098,.197,1.55,.007,.004);
  bar(oak,0,.116,.004,1.549,.018,.254,.003);
  bar(dark,0,1.49,.002,1.6,.049,.249,.005);
  bar(amber,0,1.526,.009,1.598,.042,.261,.005);
  bar(paint,0,1.533,.145,1.598,.033,.033,.003);
  bar(light,0,1.555,.021,1.6,.02,.296,.004);
  bar(oak,0,1.578,.024,1.599,.035,.307,.006);
  bar(copper,0,1.593,.028,1.6,.014,.319,.003);
  bar(copper,0,1.583,.185,1.58,.02,.008,.002);
  // Jambs have stop-chamfered applied reeds and recessed brass corner bosses.
  for(const s of [-1,1]){
    const x=.74*s;
    bar(amber,x,.797,.001,.12,1.376,.244,.005);
    bar(dark,s*.693,.791,-.089,.032,1.367,.085,.005);
    bar(oak,s*.737,.791,-.113,.091,1.362,.025,.003);
    bar(light,s*.773,.793,-.13,.012,1.36,.013,.003);
    bar(oak,x,.798,.122,.11,1.36,.031,.003);
    bar(dark,x,.659,.142,.079,.909,.016,.003);
    for(let i=-1;i<=1;i++){
      bar(deep,x+i*.024,.658,.152,.019,.862,.012,.004);
      cyl(light,x+i*.024,.661,.158,.0076,.851,'y',9);
    }
    for(const side of [-1,1])bar(light,x+.046*side,.796,.146,.014,1.292,.029,.003);
    for(const [cy,h] of [[.163,.094],[1.113,.085],[1.433,.064]]){
      bar(oak,x,cy,.146,.119,h,.054,.006);
      for(const a of [-1,1])bar(amber,x,cy+a*h*.411,.15,.12,.013,.066,.002);
      bar(light,x,cy,.176,.094,h*.643,.012,.003);
      cyl(bronze,x,cy,.187,.016,.012);
      cyl(gold,x,cy,.195,.012,.009,'z',8);
    }
    bar(paint,x,1.28,.154,.067,.245,.019,.005);
    for(const t of [-1,1])bar(gold,x+t*.027,1.28,.166,.004,.212,.006);
    gem(gold,x,1.28,.164,.021,.041,.007);
    gem(amber,x,1.28,.172,.013,.027,.004);
    for(const y of [.169,.538,.979,1.422]){
      cyl(bronze,x,y,-.128,.009,.009);
      bar(amber,x,y,-.133,.011,.002,.002,0,s*.46);
    }
  }
  bar(amber,0,1.123,.001,1.375,.089,.205,.006);
  bar(paint,0,1.127,.117,1.38,.049,.04,.004);
  bar(gold,0,1.126,.14,1.381,.006,.006);
  bar(light,0,1.155,.119,1.395,.018,.069,.004);
  bar(dark,0,1.119,-.106,1.393,.055,.028,.004);
  // Removable plate retained by the broad exterior stop and four interior beads.
  rim(seam,0,.603,.009,1.378,.972,.027,.054,.004);
  rim(putty,0,.603,.044,1.356,.95,.014,.032);
  rim(light,0,.603,.082,1.379,.972,.022,.052,.005);
  rim(dark,0,.603,-.044,1.365,.956,.018,.034,.003);
  rim(oak,0,.603,-.077,1.388,.982,.024,.05,.004);
  put(glass,new T.PlaneGeometry(1.344,.934),0,.603,.005);
  // Narrow gilt lines are painted on the plate, inset from the rebate.
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const X=sx*.608,Y=.603+sy*.407;
    bar(gold,X-sx*.081,Y,.009,.162,.003,.001);
    bar(gold,X,Y-sy*.079,.009,.003,.158,.001);
    bar(gold,X-sx*.012,Y-sy*.012,.009,.016,.016,.001,0,pi/4);
  }
  // Two fixed leaded lights flank a wider bottom-hung ventilation sash.
  for(const s of [-1,1]){
    const x=s*.5175;
    bar(oak,s*.355,1.315,.003,.045,.31,.178,.006);
    bar(light,s*.355,1.315,.101,.022,.296,.021,.004);
    rim(putty,x,1.315,.044,.287,.296,.012,.027);
    rim(dark,x,1.315,-.042,.301,.293,.019,.051,.004);
    bar(frost,x,1.315,-.002,.289,.286,.013);
    rim(sea,x,1.315,.009,.269,.277,.035,.012,0);
    rim(lead,x,1.315,.021,.206,.211,.007,.014,0);
    gem(lead,x,1.315,.018,.092,.099,.008);
    gem(straw,x,1.315,.03,.079,.087,.006);
    gem(lead,x,1.315,.037,.04,.046,.005);
    gem(sea,x,1.315,.043,.031,.037,.004);
    for(const ax of [-1,1])for(const ay of [-1,1])bar(lead,x+ax*.116,1.315+ay*.118,.022,.045,.006,.012,0,ax*ay*pi/4);
    rim(sea,x,1.315,-.011,.269,.277,.035,.012,0);
    rim(lead,x,1.315,-.018,.206,.211,.007,.012,0);
    gem(lead,x,1.315,-.021,.092,.099,.008);
    gem(straw,x,1.315,-.026,.079,.087,.006);
    gem(lead,x,1.315,-.032,.04,.046,.005);
    gem(sea,x,1.315,-.035,.031,.037,.004);
    for(const ax of [-1,1])for(const ay of [-1,1])bar(lead,x+ax*.116,1.315+ay*.118,-.018,.045,.006,.012,0,ax*ay*pi/4);
    bar(bronze,s*.233,1.151,-.107,.077,.036,.028,.004);
    bar(bronze,s*.233,1.163,-.074,.046,.044,.061,.004);
    cyl(gold,s*.233,1.171,-.048,.014,.092,'x');
  }
  parent=vent;
  rim(amber,0,.139,.047,.66,.276,.029,.086,.004);
  rim(light,0,.139,.091,.634,.253,.015,.02,.003);
  rim(putty,0,.139,.07,.608,.229,.011,.026);
  put(glass,new T.PlaneGeometry(.602,.227),0,.139,.049);
  for(const s of [-1,1]){
    bar(lead,s*.203,.139,.068,.007,.219,.016);
    bar(sea,s*.247,.139,.054,.079,.207,.01);
    bar(bronze,s*.233,.011,.002,.058,.032,.01,.002);
    cyl(gold,s*.233,.017,-.006,.005,.006);
  }
  bar(bronze,0,.252,-.006,.083,.036,.021,.005);
  cyl(gold,0,.251,-.024,.015,.032);
  bar(gold,0,.251,-.041,.073,.012,.019,.005);
  for(const [group,objects] of batches)for(const [material,pieces] of objects){
    const mesh=new T.Mesh(mergeGeometries(pieces),material);mesh.name=material.name;group.add(mesh);
  }
  return frame;
}
