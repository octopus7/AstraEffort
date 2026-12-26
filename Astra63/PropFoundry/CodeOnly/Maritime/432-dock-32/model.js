import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.45,.21,1];
const pi=Math.PI,tau=2*pi;

// A cool, slightly wavy pane. The unequal alpha at the edge leaves the central glass clear.
function glassMap(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=c.height=768;
  const brush=c.getContext('2d');
  const sky=brush.createLinearGradient(180,0,425,768);
  sky.addColorStop(0,'rgba(155,219,231,.85)');
  sky.addColorStop(.43,'rgba(76,164,193,.66)');
  sky.addColorStop(.69,'rgba(45,117,149,.57)');
  sky.addColorStop(1,'rgba(24,72,88,.81)');
  brush.fillStyle=sky;brush.fillRect(0,0,768,768);
  brush.save();
  brush.translate(384,384);brush.rotate(.56);
  const glint=brush.createLinearGradient(0,-432,0,365);
  glint.addColorStop(0,'rgba(222,252,255,.55)');
  glint.addColorStop(.36,'rgba(216,251,255,.17)');
  glint.addColorStop(.93,'rgba(189,238,245,0)');
  brush.fillStyle=glint;
  for(const [x,w] of [[-248,119],[-104,24],[192,58]]) {
    brush.beginPath();brush.moveTo(x,-574);brush.lineTo(x+w,-574);
    brush.quadraticCurveTo(x+w+12,0,x+w-39,530);brush.lineTo(x+10,530);
    brush.quadraticCurveTo(x-7,-6,x,-574);brush.fill();
  }
  brush.restore();
  const edge=brush.createRadialGradient(384,384,288,384,384,384);
  edge.addColorStop(0,'rgba(21,54,55,0)');
  edge.addColorStop(.77,'rgba(25,65,70,.19)');
  edge.addColorStop(1,'rgba(16,47,49,.79)');
  brush.fillStyle=edge;brush.fillRect(0,0,768,768);
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

export function createProp() {
  const port=new THREE.Group();
  port.name='Cabin opening portlight';
  const coat=(name,color,metalness,roughness,vertexColors=false)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  const enamel=coat('Sea green enamel on cast iron',0x20565c,.37,.36,true);
  const blue=coat('Thick green paint at lugs',0x215457,.32,.38);
  const copper=coat('Rain darkened copper alloy',0xaa673b,.7,.4,true);
  const brass=coat('Sand cast marine brass',0xd5a156,.72,.315,true);
  const nut=coat('Worn brass fasteners',0xc9924e,.68,.33);
  const rubbed=coat('Buffed high spots',0xe6b66c,.78,.245);
  const old=coat('Brown patina',0x845733,.61,.42);
  const black=coat('Oiled wrought iron pins',0x414542,.69,.4);
  const rubber=coat('India rubber glazing seal',0x2a2821,.07,.68);
  const glass=new THREE.MeshStandardMaterial({
    name:'Thick blue drawn glass',color:0xd4eef1,map:glassMap(),
    transparent:true,opacity:.77,roughness:.14,metalness:.23,side:THREE.DoubleSide,depthWrite:false
  });
  function place(node,geometry,material,x=0,y=0,z=0) {
    const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);node.add(m);return m;
  }
  // Heat and exposure break up the color on turned parts. The third value marks sheltered grooves.
  function shell(m,profile,segments=80){
    const p=profile.map(([r,d])=>new THREE.Vector2(r,d));
    const g=new THREE.LatheGeometry(p,segments).rotateX(pi/2);
    if(m.vertexColors) {
      const colors=[];
      for(let i=0;i<=segments;i++) {
        const angle=tau*i/segments;
        for(let j=0;j<p.length;j++) {
          const a=Math.cos(angle),b=Math.sin(angle);
          const r=p[j].x;
          const variation=(.93-.052*a+.041*Math.sin(9*angle+8*r)+.038*Math.cos(5*angle+1)
            +.035*Math.sin(13*angle+12*b+43*p[j].y))*(profile[j][2]??1);
          const aging=Math.max(0,.34*a+.16*Math.sin(7*angle)-.2);
          colors.push(variation*(1-1.2*aging),variation,variation+aging*.19);
        }
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    return place(port,g,m);
  }
  function wire(r,t,z,m,n=80) {
    return place(port,new THREE.TorusGeometry(r,t,6,n),m,0,0,z);
  }
  function block(owner,m,w,h,d,x,y,z,e=.004) {
    return place(owner,new RoundedBoxGeometry(w,h,d,1,e),m,x,y,z);
  }
  function pin(owner,m,r,l,x,y,z,n=16) {
    return place(owner,new THREE.CylinderGeometry(r,r,l,n),m,x,y,z);
  }
  function bolt(owner,m,r,l,x,y,z,n=16) {
    return place(owner,new THREE.CylinderGeometry(r,r,l,n).rotateX(pi/2),m,x,y,z);
  }
  function screw(owner,x,y,z,r,a) {
    place(owner,new THREE.CylinderGeometry(r*.83,r,.005,14).rotateX(pi/2),rubbed,x,y,z);
    place(owner,new THREE.BoxGeometry(r*1.35,.17*r,.0006),black,x,y,z+.00253).rotation.z=a;
  }
  function leaf(owner,m,profile,z,depth,bevel) {
    const s=new THREE.Shape(profile.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(s,{depth,bevelSegments:2,
      bevelSize:bevel,bevelThickness:bevel});
    return place(owner,g,m,0,0,z);
  }

  // Through-hull sleeve with rear lip, outer mounting flange and a narrow compression gasket.
  shell(enamel,[[.185,-.1],[.214,-.1],[.218,-.095],[.218,-.087],[.215,-.083],
    [.21,-.081,.78],[.21,-.04],[.22,-.03],[.22,-.01],[.184,-.01,.73],
    [.184,-.096],[.185,-.1]]);
  wire(.212,.003,-.1,old);
  shell(copper,[[.182,-.106],[.202,-.106],[.204,-.1],[.192,-.094],[.186,-.083],
    [.185,-.018],[.177,.023],[.173,.022,.64],[.174,-.089,.75],[.182,-.106]]);
  wire(.183,.003,-.106,rubbed);
  shell(enamel,[[.211,-.03],[.279,-.03],[.286,-.026],[.29,-.02],
    [.29,-.007],[.287,0],[.281,.004],[.232,.004],[.227,.008,.76],[.225,.018],
    [.211,.021],[.193,.015],[.189,-.019],[.211,-.03]],96);
  wire(.282,.003,.004,nut,96);
  wire(.23,.0024,.006,old);
  wire(.216,.006,.019,rubber);
  for(let i=0;i<16;i++){
    const a=(i+.5)*tau/16,x=.257*Math.cos(a),y=.257*Math.sin(a);
    if(i!==7 && i!==8){
      bolt(port,old,.016,.004,x,y,.005);
      screw(port,x,y,.009,.013,i*2.167);
    }
    bolt(port,old,.016,.003,x,y,-.031);
    bolt(port,nut,.012,.011,x,y,-.037,6).rotation.z=a;
    bolt(port,black,.006,.004,x,y,-.043,12);
  }

  // Glazed sash. The polished retaining ring sandwiches the glass between two rubber beads.
  shell(brass,[[.178,.02,.7],[.215,.02,.71],[.22,.024],[.221,.035],
    [.218,.049],[.211,.055],[.194,.055],[.187,.051],[.185,.044,.75],
    [.179,.04],[.178,.02]],96);
  wire(.214,.003,.052,rubbed,96);
  wire(.194,.002,.055,old,96);
  shell(copper,[[.176,.033],[.188,.033],[.192,.04],[.192,.05],[.188,.052],
    [.18,.048],[.176,.043],[.176,.033]]);
  wire(.177,.004,.038,rubber);
  wire(.177,.004,.024,rubber);
  wire(.182,.002,.049,rubbed);
  place(port,new THREE.CircleGeometry(.18,96),glass,0,0,.031);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    if(i!==6) screw(port,.204*Math.cos(a),.204*Math.sin(a),.056,.0052,a*3.25);
  }

  // Fixed hinge ears, three knuckles and the removable vertical pin.
  const hingeX=-.252;
  pin(port,black,.008,.163,hingeX,0,.058);
  for(const side of [-1,1]){
    block(port,blue,.044,.043,.033,hingeX,side*.054,.019,.007);
    block(port,old,.031,.031,.043,hingeX,side*.054,.037,.005);
    pin(port,nut,.018,.035,hingeX,side*.054,.058,24);
    pin(port,rubbed,.019,.005,hingeX,side*.071,.058);
    pin(port,old,.014,.011,hingeX,side*.078,.058,8);
    pin(port,black,.016,.004,hingeX,side*.034,.058);
  }
  leaf(port,nut,[[-.251,-.026],[-.215,-.021],[-.198,-.032],[-.195,-.027],
    [-.195,.027],[-.198,.032],[-.215,.021],[-.251,.026]],.044,.021,.003);
  for(const side of [-1,1]) screw(port,-.208,side*.016,.07,.006,.44);
  pin(port,rubbed,.019,.064,hingeX,0,.058,24);

  for(const side of [-1,1]){
    const dog=new THREE.Group();
    port.add(dog);dog.rotation.z=side*pi/4;
    // A pivoted stud enters the open fork. Its butterfly nut bears on both tines.
    block(dog,blue,.047,.055,.022,.251,0,.015,.006);
    for(const s of [-1,1]){
      block(dog,old,.029,.011,.034,.244,s*.019,.031,.004);
      block(dog,nut,.046,.014,.025,.219,s*.016,.048,.005);
      pin(dog,rubbed,.009,.006,.245,s*.031,.034);
    }
    pin(dog,black,.006,.063,.245,0,.034);
    pin(dog,old,.013,.021,.245,0,.034);
    const stud=bolt(dog,black,.007,.077,.235,0,.067);
    stud.rotation.y=-.258;
    const clamp=new THREE.Group();dog.add(clamp);
    clamp.position.set(.235,0,.067);
    clamp.rotation.y=-.258;
    bolt(clamp,old,.023,.006,0,0,-.003,24);
    bolt(clamp,rubbed,.018,.019,0,0,.009,24);
    bolt(clamp,nut,.013,.009,0,0,.022,8);
    for(let i=0;i<3;i++) {
      place(clamp,new THREE.TorusGeometry(.007,.0008,4,12),old,0,0,.029+i*.0035);
    }
    // Round-ended cast wings, with the two nuts tightened to slightly different angles.
    const wings=new THREE.Group();clamp.add(wings);
    wings.rotation.z=side>0 ? .21 : -.34;
    for(const s of [-1,1]){
      const wing=leaf(wings,nut,[[-.009,.01],[-.007,.021],[-.012,.036],
        [-.011,.043],[-.006,.048],[.005,.048],[.01,.044],[.012,.036],[.006,.021],
        [.008,.01]],.004,.012,.0026);
      wing.rotation.z=s===1 ? 0 : pi;
      wing.rotation.x=.19*s;
    }
  }
  for(const piece of port.children)piece.position.y+=.29;
  return port;
}
