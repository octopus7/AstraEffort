import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.73,.41,1];

// One long grain sheet. Each seat and back batten uses a different cut.
function chestnut(){
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=1024;
  const c=canvas.getContext('2d');
  let s=13958;
  const rand=()=>(s=s*16807%2147483647)/2147483647;
  c.fillStyle='#b47544';c.fillRect(0,0,1536,1024);
  for(let i=0;i<10;i++){
    const knotX=120+rand()*1260,knotY=20+rand()*60;
    c.save();c.translate(0,102*i);c.beginPath();c.rect(0,0,1536,102);c.clip();
    for(let j=-20;j<125;j+=1.5){
      const dark=rand()<.59,phase=rand()*6;
      c.strokeStyle=dark?'#6b361a':'#ffd287';
      c.globalAlpha=.045+.17*rand()**2;
      c.lineWidth=rand()**2*3+.45;
      c.beginPath();
      for(let x=0;x<=1540;x+=8){
        const k=Math.exp(-(((x-knotX)/104)**2+((j-knotY)/13)**2));
        const y=j+3*Math.sin(.007*x+i)+1.75*Math.sin(.02*x+j*.045)+
          5*Math.sin(.004*x+.04*j)+k*Math.sign(j-knotY)*8+.5*Math.sin(x*.04+phase);
        c.lineTo(x,y);
      }
      c.stroke();
    }
    for(let j=0;j<235;j++){
      c.fillStyle=j%2?'#ffe2a4':'#502608';c.globalAlpha=.04+rand()*.11;
      c.fillRect(rand()*1536,rand()*102,5+rand()**3*95,rand()*1.7);
    }
    c.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=8;return tex;
}

export function createProp(){
  const group=new THREE.Group(),P=Math.PI;
  group.name='Platform bench • varnished chestnut';
  const material=(name,color,metalness,roughness,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const green=material('Brunswick green castings',0x20504a,.38,.36);
  const pale=material('Worn enamel ribs',0x357369,.37,.35);
  const dark=material('Graphite black tie iron',0x273b3f,.52,.45);
  const bronze=material('Patinated bronze ferrules',0x8b552a,.62,.38);
  const gilt=material('Mellow brass fasteners',0xe2a84d,.72,.26);
  const sheet=chestnut();
  const wood=[material('Warm chestnut oil finish',0xe8cbb9,.04,.46,sheet),
    material('Chestnut honey sapwood',0xffe3c6,.035,.43,sheet),
    material('Reddish chestnut heartwood',0xe2b6a8,.03,.48,sheet)];
  function add(geo,mat,x,y,z) {
    const m=new THREE.Mesh(geo,mat);
    m.position.set(x,y,z);group.add(m);return m;
  }
  function box(mat,x,y,z,w,h,d,b=.005) {
    return add(new RoundedBoxGeometry(w,h,d,1,b),mat,x,y,z);
  }
  function axle(mat,x,y,z,r,len,n=16){
    add(new THREE.CylinderGeometry(r,r,len,n),mat,x,y,z).rotation.z=P/2;
  }
  function pin(mat,x,y,z,r,len,n=16) {
    add(new THREE.CylinderGeometry(r,r*1.07,len,n),mat,x,y,z);
  }
  // Variable-width cast ribs in the end elevation. Points are depth, height, width.
  function casting(mat,x,points,thick,bevel=.005,count=16) {
    const path=new THREE.CatmullRomCurve3(points.map(([z,y,w])=>new THREE.Vector3(-z,y,w)));
    const sides=[[],[]];
    for(let j=0;j<=count;++j){
      const t=j/count,p=path.getPoint(t),v=path.getTangent(t);
      const w=p.z/(2*Math.hypot(v.x,v.y));
      sides[0].push(new THREE.Vector2(p.x-v.y*w,p.y+v.x*w));
      sides[1].push(new THREE.Vector2(p.x+v.y*w,p.y-v.x*w));
    }
    const shape=new THREE.Shape(sides[0].concat(sides[1].reverse()));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:thick-2*bevel,bevelEnabled:bevel>0,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});
    add(geo,mat,x-thick/2+bevel,0,0).rotation.y=P/2;
  }
  // Structural steel tie bar, retained with stop nuts through the cast webs.
  axle(dark,0,.269,-.006,.021,1.92,20);
  for(const side of [-1,1]){
    const x=side*.887;
    axle(bronze,x,.269,-.006,.036,.145,20);
    axle(gilt,side*.962,.269,-.006,.023,.018,6);
    for(const f of [-1,1]){
      const front=f===1, end=front?.265:-.308;
      const leg=[[end,.024,.063],[end-.042*f,.104,.043],[end-.063*f,.235,.058],
        [end-.039*f,.312,.07],[front?.17:-.175,.374,.092]];
      casting(green,x,leg,.068,.006);
      casting(pale,x+side*.033,leg.slice(0,4).map(([z,y])=>[z,y,.014]),.012,.002);
      box(green,x,.018,end,.118,.036,.155,.01);
      box(pale,x,.041,end,.087,.023,.081,.006);
      for(const s of [-1,1]){
        pin(dark,x,.037,end+s*.056,.013,.005);
        pin(bronze,x,.044,end+s*.056,.009,.012,6);
      }
      // C-shaped braces below the seat.
      const brace=[[end-.06*f,.145,.025],[.132*f-.01,.248,.032],
        [.049*f-.01,.268,.035],[-.005,.272,.053]];
      casting(green,x,brace,.05,.004,12);
      casting(green,x,[[.145*f-.01,.38,.025],[.099*f-.01,.308,.021],[-.007,.27,.036]],.038,.004,10);
    }
    // Rising back rail extends almost to the top of the crown batten.
    const upright=[[-.216,.232,.044],[-.253,.366,.071],[-.296,.502,.045],
      [-.34,.697,.04],[-.388,.94,.037]];
    casting(green,x,upright,.055,.005);
    casting(pale,x+side*.027,upright.map(([z,y])=>[z,y,.011]),.009,.0018);
    axle(green,x,.94,-.388,.025,.058);
    axle(gilt,x+side*.03,.94,-.388,.012,.009);
    // Arm sockets share the front bolting flange and rear upright.
    axle(green,.949*side,.367,.219,.037,.184);
    axle(green,.949*side,.646,-.329,.032,.184);
    const arm=side*1.02;
    const outline=[[.21,.354,.048],[.191,.491,.031],[.173,.565,.032],[.209,.62,.044],
      [.187,.65,.042],[.047,.673,.042],[-.115,.671,.04],[-.263,.647,.042],[-.342,.644,.053]];
    casting(green,arm,outline,.065,.007,29);
    casting(pale,arm+side*.032,outline.map(([z,y])=>[z,y,.011]),.012,.002,29);
    // Cast railway wheel and curved spokes form a stiffening web under the arm.
    const hy=.552,hz=-.041;
    for(const s of [-1,1]){
      casting(green,arm,[[hz+s*.084,hy,.016],[hz+s*.14,.567,.022],
        [hz+s*.189,.619,.026],[hz+s*.22,.648,.028]],.037,.003,12);
      casting(green,arm,[[hz+s*.042,hy+.065,.015],[hz+s*.084,.624,.018],
        [hz+s*.155,.658,.022]],.034,.003,8);
    }
    add(new THREE.TorusGeometry(.081,.012,8,32),green,arm,hy,hz).rotation.y=P/2;
    add(new THREE.TorusGeometry(.081,.0038,6,32),gilt,arm+.011*side,hy,hz).rotation.y=P/2;
    for(let i=0;i<4;i++) box(pale,arm,hy,hz,.02,.151,.012,.003).rotation.x=i*P/4;
    axle(bronze,arm,hy,hz,.029,.041,20);
    axle(gilt,arm+side*.021,hy,hz,.019,.012,12);
    for(const [z,y] of [[.221,.367],[-.329,.646],[.208,.601]]){
      axle(green,arm,y,z,.037,.077,20);
      axle(bronze,arm+side*.037,y,z,.027,.012,20);
      axle(gilt,arm+side*.045,y,z,.018,.01,12);
    }
    // Rolled nose.
    axle(green,arm,.608,.228,.041,.067,24);
    axle(gilt,arm+side*.036,.608,.228,.012,.007);
  }
  for(const x of [-.887,0,.887]){
    casting(green,x,[[.289,.375,.031],[.162,.382,.055],[0,.362,.058],[-.146,.357,.064],
      [-.215,.368,.065],[-.277,.452,.033]],.065,.005,23);
    if(!x){
      casting(green,x,[[-.163,.366,.027],[-.01,.269,.041],[.164,.369,.027]],.041,.005);
      axle(bronze,0,.269,-.006,.034,.07);
    }
  }
  const cuts=[
    [.254,.42,.23,.094,1],[.152,.433,-.005,.086,0],[.05,.426,-.085,.086,1],
    [-.052,.418,-.055,.086,2],[-.154,.419,.096,.086,1],[-.238,.455,.82,.09,0],
    [-.265,.55,1.365,.095,1],[-.289,.666,1.365,.108,0],
    [-.314,.789,1.365,.112,2],[-.341,.924,1.365,.132,1]
  ];
  cuts.forEach(([z,y,a,width,tone],i)=>{
    const g=new RoundedBoxGeometry(1.96,.044,width,2,.011);
    const uv=g.getAttribute('uv'),pos=g.getAttribute('position');
    for(let j=0;j<pos.count;j++){
      const X=pos.getX(j),Y=pos.getY(j),Z=pos.getZ(j);
      uv.setXY(j,.5+X/1.975+Y*.09,.1*(i+.5+.68*Z/width+.19*Y/.044));
    }
    add(g,wood[tone],0,y,z).rotation.x=a;
    for(const x of (i<6?[-.887,0,.887]:[-.887,.887])){
      const head=(mat,d,r,h)=>{
        const m=add(new THREE.CylinderGeometry(r,r*1.13,h,12),mat,x,y+Math.cos(a)*d,z+Math.sin(a)*d);
        m.rotation.x=a;
      };
      head(bronze,.022,.0115,.0025);head(gilt,.0237,.009,.0028);
      const slot=add(new THREE.BoxGeometry(.012,.001,.002),dark,x,y+Math.cos(a)*.025,z+Math.sin(a)*.025);
      slot.rotation.set(a,(i+2.04*x)*2,0);
    }
  });
  return group;
}
