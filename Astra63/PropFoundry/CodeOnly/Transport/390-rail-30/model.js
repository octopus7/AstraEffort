import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.555,.495,1];

function handleTexture(){
  const c=document.createElement('canvas');c.width=1024;c.height=128;
  const g=c.getContext('2d');
  let n=698;
  const r=()=>(n=n*16807%2147483647)/2147483647;
  g.fillStyle='#bf7642';g.fillRect(0,0,1024,128);
  for(let i=0;i<210;i++){
    const y=132*r()-3;
    g.lineWidth=r()**2*3+.2;g.globalAlpha=r()*.2+.03;
    g.strokeStyle=r()<.58?'#662d16':'#eeca83';
    g.beginPath();
    for(let x=0;x<=1024;x+=8)g.lineTo(x,y+3*Math.sin(x*.006+y*.06)+
      1.5*Math.cos(x*.023+.14*y)+.5*r());
    g.stroke();
  }
  for(let i=0;i<600;i++){
    g.fillStyle=i%2?'#fedeae':'#843a1a';g.globalAlpha=.08+r()*.14;
    g.fillRect(r()*1024,r()*128,r()*43+1,r()*.7);
  }
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4; return tex;
}

export function createProp() {
  const group=new THREE.Group(),P=Math.PI;
  group.name='Station wicket • four-arm counting turnstile';
  function mat(name,color,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const green=mat('Deep Brunswick green cast iron',0x194f4b,.41,.36);
  const sage=mat('Worn edges on enamel',0x347269,.29,.37);
  const dark=mat('Graphite cast iron',0x293e41,.51,.42);
  const bronze=mat('Dark bronze bearings',0x91572a,.61,.37);
  const brass=mat('Railway brass',0xd69b48,.72,.29);
  const buff=mat('Bright brass caps',0xf2c265,.76,.225);
  const red=mat('Signal red lacquer',0xb93c23,.25,.34);
  const black=mat('Black recesses',0x192727,.13,.51);
  const cream=mat('Warm cream stripe',0xffe1ac,.15,.37);
  const ticket=mat('Ochre ticket card',0xffdc8a,.01,.65);
  const walnut=mat('Varnished oak push bars',0xf1d2bd,.06,.38,handleTexture());
  function place(geo,m,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(geo,m);mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  function box(m,x,y,z,w,h,d,b=0){
    return place(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function shaft(m,x,y,z,r,length,axis='y',n=12){
    const a=place(new THREE.CylinderGeometry(r,r,length,n),m,x,y,z);
    if(axis==='x')a.rotation.z=P/2;
    if(axis==='z')a.rotation.x=P/2;
    return a;
  }
  function lathe(m,x,z,profile,n=20) {
    return place(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m,x,0,z);
  }
  function footBolts(x,z,spacing){
    for(const s of [-1,1])for(const t of [-1,1])
      shaft(bronze,x+s*spacing,.038,z+t*spacing,.011,.014,'y',6);
  }
  // Stationary side frames. Clear distance between their top rails is 1.43m.
  for(const hand of [-1,1]){
    const x=hand*.748;
    for(const sign of [-1,1]){
      const z=sign*.628;
      box(dark,x,.016,z,.189,.032,.189,.008);
      footBolts(x,z,.072);
      lathe(green,x,z,[[.087,.027],[.087,.053],[.077,.07],[.067,.085],
        [.057,.224],[.05,.269],[.044,.283],[.044,.758],[.051,.777],[.051,.824],
        [.063,.849],[.063,.927],[.05,.962],[0,.962]],16);
      lathe(brass,x,z,[[.059,.206],[.065,.214],[.065,.234],[.051,.244]],16);
      lathe(brass,x,z,[[.049,.774],[.057,.784],[.057,.798],[.05,.807]],16);
      lathe(sage,x,z,[[.062,.931],[.066,.94],[.066,.958],[.05,.967],[0,.967]],16);
      lathe(buff,x,z,[[.054,.963],[.057,.976],[.052,.991],[.032,1.006],
          [.017,1.011],[0,1.013]],20);
      // Raised escutcheon on the front and back of each newel.
      shaft(bronze,x,.887,z+sign*.058,.033,.017,'z',16);
      shaft(brass,x,.887,z+sign*.068,.024,.012,'z',12);
      shaft(dark,x,.887,z+sign*.075,.01,.005,'z',6);
      shaft(brass,x,.889,sign*.538,.037,.086,'z',16);
      shaft(bronze,x,.889,sign*.497,.039,.019,'z',16);
    }
    shaft(brass,x,.889,0,.031,1.048,'z',20);
    shaft(green,x,.253,0,.022,1.231,'z');
    shaft(green,x,.704,0,.022,1.231,'z');
    for(let i=-3;i<=3;i++){
      const z=i*.147;
      shaft(i%2?green:sage,x,.476,z,.012,.451);
      for(const y of [.284,.674])shaft(bronze,x,y,z,.017,.048,'y',8);
    }
    // A row of openwork arches below the handrail.
    for(let i=-2;i<=1;i++){
      const a=place(new THREE.TorusGeometry(.147,.012,6,14,P),green,x,.711,(i+.5)*.294);
      a.rotation.y=P/2;
      shaft(brass,x,.859,(i+.5)*.294,.016,.038,'y',8);
    }
  }
  // Bolt-down pedestal, unpainted bearing races and stop collar.
  box(dark,0,.017,0,.364,.034,.364,.012);
  footBolts(0,0,.151);
  lathe(green,0,0,[[.174,.028],[.174,.057],[.157,.069],[.15,.107],
    [.127,.144],[.112,.239],[.105,.509],[.109,.574],[.127,.611],[.127,.646],
    [.094,.672],[.094,.737],[0,.737]],32);
  lathe(sage,0,0,[[.158,.07],[.161,.079],[.159,.098],[.147,.107]],28);
  lathe(brass,0,0,[[.126,.147],[.129,.15],[.129,.17],[.12,.175]],28);
  for(let i=0;i<12;i++){
    const a=P*i/6;
    shaft(sage,.105*Math.sin(a),.377,.105*Math.cos(a),.012,.342,'y',8);
  }
  shaft(brass,0,.621,0,.134,.022,'y',28);
  shaft(bronze,0,.665,0,.122,.047,'y',28);
  shaft(dark,0,.701,0,.127,.035,'y',28);
  lathe(green,0,0,[[.125,.708],[.14,.724],[.14,.77],[.136,.804],
    [.136,.918],[.146,.94],[.143,.96],[.129,.971],[0,.971]],32);
  shaft(brass,0,.729,0,.147,.019,'y',32);
  shaft(buff,0,.952,0,.149,.018,'y',32);
  // Each quarter turn indexes a wooden paddle. The curved brace takes the load.
  for(let i=0;i<4;i++){
    const a=P/2*i-.166;
    const arm=m=>{
      m.position.applyAxisAngle(new THREE.Vector3(0,1,0),a);
      m.rotateOnWorldAxis(new THREE.Vector3(0,1,0),a);return m;
    };
    const outline=[[.125,.73,0],[.21,.716,0],[.388,.755,0],[.514,.815,0],[.524,.852,0]];
    const curve=new THREE.CatmullRomCurve3(outline.map(p=>new THREE.Vector3(...p)));
    arm(place(new THREE.TubeGeometry(curve,14,.019,8),green));
    arm(box(bronze,.522,.83,0,.072,.046,.056,.008));
    arm(box(green,.165,.866,0,.143,.133,.125,.015));
    arm(box(brass,.224,.866,0,.034,.136,.126,.008));
    arm(box(walnut,.416,.866,0,.393,.103,.082,.017));
    arm(box(brass,.558,.866,0,.028,.115,.094,.009));
    arm(box(red,.614,.866,0,.102,.113,.091,.018));
    arm(box(cream,.62,.866,0,.018,.115,.093,.014));
    arm(box(brass,.661,.866,0,.027,.111,.087,.013));
    for(const side of [-1,1]){
      arm(shaft(bronze,.17,.866,.065*side,.031,.014,'z',16));
      arm(shaft(buff,.17,.866,.073*side,.021,.011,'z',6));
      arm(shaft(brass,.525,.866,.041*side,.011,.006,'z',10));
    }
  }
  // The stationary counting head carries a locked ticket collecting box.
  shaft(dark,0,.978,0,.114,.044,'y',24);
  box(bronze,0,1.008,0,.347,.046,.314,.012);
  box(green,0,1.132,0,.315,.235,.285,.018);
  box(brass,0,1.24,0,.344,.034,.318,.008);
  box(sage,0,1.265,0,.357,.037,.331,.011);
  box(green,0,1.29,0,.312,.03,.283,.011);
  // Cast winged wheel on the access cover.
  shaft(dark,0,1.306,0,.072,.008,'y',32);
  place(new THREE.TorusGeometry(.051,.006,6,28),brass,0,1.312,0).rotation.x=P/2;
  for(let i=0;i<4;i++)box(brass,0,1.312,0,.101,.005,.006).rotation.y=i*P/4;
  shaft(buff,0,1.315,0,.014,.012,'y',12);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)
      box(brass,s*(.095-.006*i),1.309,.017*i-.017,.062-.012*i,.008,.011,.002);
    for(const t of [-1,1])shaft(bronze,s*.124,1.306,t*.107,.009,.006,'y',6);
  }
  for(const side of [-1,1]){
    box(dark,.156*side,1.13,0,.012,.161,.203,.006);
    box(sage,.162*side,1.13,0,.012,.141,.184,.005);
    for(let j=-2;j<=2;j++)
      box(green,.169*side,1.13,.032*j,.012,.103,.019,.005);
  }
  // Hinges, ticket drawer and a small warded lock face the collector.
  box(dark,0,1.125,-.144,.271,.169,.028,.009);
  box(sage,0,1.125,-.155,.247,.15,.022,.008);
  for(const x of [-.079,.079])box(brass,x,1.054,-.171,.04,.041,.014,.004);
  shaft(bronze,0,1.146,-.171,.035,.018,'z',20);
  shaft(brass,0,1.146,-.181,.028,.014,'z',20);
  shaft(black,0,1.154,-.189,.007,.005,'z');
  box(black,0,1.141,-.189,.007,.022,.004);
  // Letterbox throat and partially surrendered punched ticket.
  box(brass,0,1.135,.144,.261,.132,.029,.011);
  box(bronze,0,1.14,.16,.208,.067,.02,.008);
  box(black,0,1.14,.17,.179,.033,.009,.004);
  box(buff,0,1.182,.174,.222,.018,.052,.007);
  box(buff,0,1.101,.165,.207,.016,.034,.005);
  for(const x of [-.111,.111])for(const y of [1.093,1.177])
    shaft(dark,x,y,.159,.006,.005,'z',8);
  const angle=.245;
  function cardPart(m,x,dy,dz,w,h,d){
    const y=1.128+dy*Math.cos(angle)-dz*Math.sin(angle);
    const z=.156+dy*Math.sin(angle)+dz*Math.cos(angle);
    box(m,x,y,z,w,h,d).rotation.x=angle;
  }
  cardPart(ticket,0,0,.058,.12,.004,.122);
  for(const s of [-1,1])cardPart(red,.048*s,.0025,.068,.003,.001,.095);
  for(let i=-3;i<=3;i++)cardPart(bronze,.012*i,.0024,.085,.005,.001,.003);
  cardPart(red,0,.0025,.103,.099,.001,.003);
  return group;
}
