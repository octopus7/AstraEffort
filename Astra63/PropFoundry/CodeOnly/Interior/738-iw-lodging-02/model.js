import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.52,.65,1];

const lidName='Lid on rear hinge pins';

export function setState(root,active) {
  const lid=root.getObjectByName(lidName);
  lid.rotation.x=active ? -Math.PI*.563 : 0;
}

export function createProp() {
  const root=new THREE.Group(), casework=new THREE.Group(), lid=new THREE.Group();
  root.name='Under-bed box for a boarder’s belongings';
  casework.name='Sliding chest and personal effects';
  lid.name=lidName;
  lid.position.set(0,.186,-.241);
  root.add(casework,lid);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {PI,sin,cos}=Math;
  const TAU=PI*2;
  let seed=99301;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;

  function boardTexture(painted) {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=1024; canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=painted?'#8e3e30':'#e2cbaf';ctx.fillRect(0,0,1024,512);
    const line=(x,y)=>y+6*sin(.012*x+.013*y)+2*sin(.023*x-.03*y)+7*sin(.005*x+y*.063);
    for(let n=0;n<600;n++){
      const y=rand()*540-12,x0=-rand()*320+rand()*860,len=50+rand()*850;
      ctx.beginPath();
      for(let x=x0;x<x0+len;x+=13)ctx.lineTo(x,line(x,y)+rand());
      ctx.strokeStyle=painted?(rand()<.5?'rgba(203,117,72,.17)':'rgba(76,32,25,.19)'):
        (rand()<.47?'rgba(255,229,184,.39)':'rgba(116,60,29,.15)');
      ctx.lineWidth=rand()**2*4.2+.48;ctx.stroke();
    }
    for(let i=0;i<4600;i++){
      const x=rand()*1024,y=rand()*512;
      ctx.fillStyle=rand()>.5?'rgba(255,224,172,.25)':'rgba(65,29,15,.19)';
      ctx.fillRect(x,y,1+rand()**2*16,rand()*1.5+.5);
    }
    if(painted) {
      for(let i=0;i<1550;i++){
        const x=rand()*1024,y=rand()**3*29;
        ctx.fillStyle=rand()>.5?'rgba(215,155,85,.62)':'rgba(126,66,36,.53)';
        ctx.fillRect(x,rand()<.5?y:511-y,rand()**2*45,rand()*6+1);
      }
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  const wood=boardTexture(false),paint=boardTexture(true);
  const material=(name,color,roughness=.58,metalness=0,map=null)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const red=material('Worn oxblood milk paint',paint?0xffffff:0x8f4033,.65,0,paint);
  const amber=material('Waxed pine boards',0xd49960,.49,0,wood);
  const oak=material('Honey oak breadboard ends',0xc1874d,.51,0,wood);
  const walnut=material('Walnut runners and rim',0x80442d,.56,0,wood);
  const dovetail=material('End grain dovetails',0xba7546,.68,0,wood);
  const ebony=material('Dark pearwood marquetry',0x47291e,.57);
  const maple=material('Pale maple marquetry',0xffdea1,.54);
  const steel=material('Forged blue steel straps',0x34454b,.43,.66);
  const bronze=material('Antique brass castings',0xbe8245,.41,.69);
  const brass=material('Buffed brass edges',0xf4bb64,.33,.75);
  const recess=material('Deep keyway',0x291e19,.73);
  const cotton=material('Pale blue cotton shirt',0x91adba,.92);
  const fold=material('Stiffened cotton collar',0xd6d0b5,.86);
  const serge=material('Blue wool uniform cloth',0x304d5e,.91);
  const blue=material('Herringbone edging',0x48717b,.84);
  const leather=material('Chestnut calf journal',0x743527,.5);
  const teal=material('Verdigris book cloth',0x28625c,.82);
  const paper=material('Aged writing paper',0xe4ca91,.86);
  const letters=material('Ivory laid paper',0xffe7ba,.87);
  const twine=material('Unbleached string',0xc2995c,.91);
  const wax=material('Crimson sealing wax',0xac3526,.48);
  const sets=new Map([[casework,new Map()],[lid,new Map()]]);
  let current=casework;
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    const bank=sets.get(current);
    if(!bank.has(m))bank.set(m,[]);
    bank.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,w,h,d,x,y,z,r=.002,ry=0,rx=0,rz=0) {
    const geo=new RoundedBoxGeometry(w,h,d,1,Math.min(r,Math.min(w,h,d)*.46));
    if(m.map) {
      const pos=geo.getAttribute('position'),n=geo.getAttribute('normal'),uv=geo.getAttribute('uv');
      for(let i=0;i<pos.count;i++){
        const a=pos.getX(i)/w,b=pos.getY(i)/h,c=pos.getZ(i)/d;
        const top=Math.abs(n.getY(i))>.76, end=Math.abs(n.getX(i))>.76;
        let u=w>d?a:c;
        let v=top?(w>d?c:a):b;
        if(end&&w>d)u=c;
        uv.setXY(i,.5+u*.999,.5+v*.999);
      }
    }
    add(m,geo,x,y,z,rx,ry,rz);
  }
  function pin(m,r,len,x,y,z,axis='y',n=12) {
    add(m,new THREE.CylinderGeometry(r,r,len,n),x,y,z,axis==='z'?PI/2:0,0,axis==='x'?PI/2:0);
  }
  function head(x,y,z,axis='y',r=.005,m=brass) {
    const g=new THREE.SphereGeometry(r,10,4,0,TAU,0,PI/2);
    g.scale(1,.62,1);
    if(axis==='z')g.rotateX(Math.sign(z)*PI/2);
    add(m,g,x,y,z);
  }
  function cord(m,pts,r,segments=20,sides=7){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),segments,r,sides));
  }
  function cut(m,points,depth,x,y,z,flat=false,angle=0,bevel=.001) {
    const outline=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(outline,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});
    g.translate(0,0,-depth/2);
    add(m,g,x,y,z,flat?-PI/2:0,angle);
  }
  // A shallow sliding box on two replaceable skids.
  for(const s of [-1,1])box(walnut,.056,.016,.424,s*.277,.008,0,.005);
  box(walnut,.787,.023,.463,0,.0275,0,.004);
  box(oak,.737,.006,.417,0,.039,0,.002);
  for(const s of [-1,1]){
    box(red,.776,.133,.023,0,.1045,s*.2155,.0026);
    box(red,.024,.133,.408,s*.376,.1045,0,.0026);
    box(ebony,.778,.004,.023,0,.171,s*.216,.0012);
    box(ebony,.024,.004,.407,s*.376,.171,0,.0012);
    box(oak,.778,.011,.024,0,.1775,s*.216,.002);
    box(oak,.024,.011,.408,s*.376,.1775,0,.002);
    for(const e of [-1,1]){
      for(const h of [.063,.1045,.146]) {
        const joint=[[0,-.011],[-e*.026,-.015],[-e*.026,.015],[0,.011]];
        cut(dovetail,joint,.002,e*.387,h,s*.227,false,0,.00065);
      }
    }
  }
  // Cast sockets and a turned pull. The low bow clears the floor when sliding.
  for(const s of [-1,1]) {
    const x=s*.102;
    cut(steel,[[-.023,-.011],[-.012,-.022],[.012,-.022],[.023,-.011],[.023,.015],[.012,.022],[-.012,.022],[-.023,.015]],.006,x,.1,.231);
    pin(bronze,.014,.022,x,.1,.244,'z',16);
    for(const q of [-1,1])head(x+q*.015,.11,.235,'z',.0033);
    head(x,.1,.255,'z',.009);
    cord(bronze,[V(x,.1,.247),V(x,.084,.262),V(s*.087,.065,.267),V(s*.062,.065,.267)],.0065,13,8);
    pin(brass,.011,.011,s*.061,.065,.267,'x');
  }
  pin(walnut,.0105,.118,0,.065,.267,'x',16);
  for(const s of [-1,1])pin(bronze,.011,.005,s*.048,.065,.267,'x');
  // Mortice lock with an inset escutcheon.
  cut(bronze,[[-.034,.012],[-.018,.026],[.018,.026],[.034,.012],[.034,-.012],[.021,-.012],[0,-.028],[-.021,-.012],[-.034,-.012]],.0065,0,.142,.231);
  pin(brass,.018,.004,0,.142,.236,'z',18);
  pin(recess,.006,.0018,0,.146,.2385,'z');
  cut(recess,[[-.002,.003],[.002,.003],[.004,-.007],[-.004,-.007]],.001,0,.138,.2386,false,0,.0003);
  for(const s of [-1,1])head(s*.025,.144,.234,'z',.0035);
  for(const s of [-1,1]){
    const x=s*.268;
    box(steel,.051,.079,.0085,x,.145,-.231,.004);
    for(const y of [.118,.155])head(x,y,-.235,'z',.005,bronze);
    for(const t of [-1,1])pin(steel,.012,.017,x+t*.019,.186,-.241,'x',16);
    pin(bronze,.006,.061,x,.186,-.241,'x',14);
  }
  box(oak,.011,.122,.405,.012,.102,0,.002);

  // The left compartment contains a folded work shirt over a wool garment.
  for(const s of [-1,1]){
    box(serge,.335,.023,.351,-.177,.064+s*.011,0,.01);
    box(blue,.305,.004,.326,-.177,.066+s*.011,.013,.002);
  }
  box(cotton,.307,.036,.321,-.18,.104,0,.014);
  box(cotton,.313,.024,.34,-.18,.13,0,.011);
  box(fold,.025,.004,.261,-.18,.143,.031,.002);
  for(const z of [-.052,.003,.058,.113])pin(maple,.0056,.0035,-.18,.146,z,'y',12);
  cord(cotton,[V(-.246,.145,-.114),V(-.225,.152,-.143),V(-.18,.154,-.154),V(-.135,.152,-.143),V(-.114,.145,-.114)],.009,20,8);
  for(const s of [-1,1]){
    cut(fold,[[s*.061,.012],[s*.05,.047],[s*.004,.004],[s*.037,-.052]],.006,-.18,.15,-.106,true);
    cord(cotton,[V(-.18+s*.118,.142,-.153),V(-.18+s*.126,.142,-.097),V(-.18+s*.124,.142,.058),V(-.18+s*.12,.142,.147)],.0018,16,5);
  }

  // A pair of cloth and leather books, then a bundle of sealed letters.
  function book(x,y,z,w,d,h,m) {
    box(paper,w-.013,h-.008,d-.01,x+.002,y,z,.0025);
    for(const s of [-1,1])box(m,w,.005,d,x,y+s*(h/2-.0025),z,.0023);
    box(m,.013,h,d,x-w/2+.005,y,z,.005);
    for(const s of [-1,1])box(bronze,.015,h+.0008,.004,x-w/2+.005,y,z+s*(d/2-.021),.0013);
  }
  book(.191,.066,.002,.288,.322,.048,leather);
  book(.195,.105,-.01,.239,.287,.032,teal);
  for(const s of [-1,1]) {
    box(bronze,.002,.0013,.249,.195+s*.096,.1213,-.01,.0006);
    box(bronze,.194,.0013,.002,.195,.1213,-.01+s*.124,.0006);
  }
  for(let i=0;i<4;i++)box(i%2?letters:paper,.19,.004,.111,.194,.124+i*.004,-.003,.0015,(i-3)*.027);
  cut(paper,[[-.09,.051],[.09,.051],[0,-.019]],.0015,.194,.139,-.003,true,0,.0004);
  box(twine,.004,.002,.114,.155,.141,-.003,.0009);
  box(twine,.196,.002,.004,.194,.142,-.028,.0009);
  pin(wax,.014,.005,.194,.142,.012,'y',16);
  pin(bronze,.005,.001,.194,.1447,.012,'y',6);

  current=lid;
  // The lid rotates about the centres of the knuckles, including its battens.
  box(amber,.688,.031,.211,0,.1995,0,.003);
  for (const s of [-1,1]) {
    box(oak,.688,.031,.126,0,.1995,s*.169,.003);
    box(amber,.052,.031,.464,s*.37,.1995,0,.0035);
    box(ebony,.003,.0016,.448,s*.351,.2146,0,.0007);
    box(walnut,.038,.014,.35,s*.271,.1775,0,.003);
    for(const z of [-.137,.137]){
      pin(bronze,.005,.002,s*.271,.17,z);
      box(ebony,.006,.0008,.001,s*.271,.1688,z,.0002,.45*s);
    }
    const x=s*.268;
    pin(steel,.012,.02,x,.186,-.241,'x',16);
    box(steel,.045,.029,.009,x,.207,-.238,.003);
    const shape=[[-.023,.237],[.023,.237],[.023,.115],[.015,.086],[.011,-.081],[.02,-.108],[.02,-.126],[0,-.153],[-.02,-.126],[-.02,-.108],[-.011,-.081],[-.015,.086],[-.023,.115]];
    cut(steel,shape,.004,x,.218,0,true,0,.0015);
    for(const z of [-.203,-.118,.017,.117])head(x,.2215,z,'y',.006,bronze);
    for(const z of [-.188,.188])head(s*.373,.215,z,'y',.004,bronze);
  }
  // Two-tone marquetry is set flush into the middle board.
  function inlay(m,pts) {
    const g=new THREE.BufferGeometry();
    const xyz=pts.flatMap(([x,z])=>[x,.21555,z]);
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(pts.flatMap(([x,z])=>[x*5+.5,z*5+.5]),2));
    const [[a,b],[c,d],[e,f]]=pts;
    g.setIndex((c-a)*(f-b)-(d-b)*(e-a)<0?[0,1,2]:[0,2,1]);
    g.computeVertexNormals();add(m,g);
  }
  const ray=(i,r)=>[r*sin(PI*i/4),r*cos(PI*i/4)];
  for(let i=0;i<8;i++){
    const tip=ray(i,i%2?.059:.086);
    inlay(ebony,[[0,0],ray(i-.5,.023),tip]);
    inlay(maple,[[0,0],ray(i+.5,.023),tip]);
  }
  add(ebony,new THREE.RingGeometry(.089,.092,48),0,.2155,0,-PI/2);
  add(maple,new THREE.RingGeometry(.092,.094,48),0,.2155,0,-PI/2);
  head(0,.2155,0,'y',.008,bronze);
  // The short keeper engages the lock inside the front rail.
  box(bronze,.038,.006,.024,0,.182,.193,.002);
  box(steel,.02,.015,.004,0,.174,.201,.0015);

  for(const [group,bank] of sets)for(const [m,gs] of bank) {
    const g=mergeGeometries(gs);
    if(group===lid)g.translate(-lid.position.x,-lid.position.y,-lid.position.z);
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;group.add(mesh);
  }
  setState(root,false);
  return root;
}
