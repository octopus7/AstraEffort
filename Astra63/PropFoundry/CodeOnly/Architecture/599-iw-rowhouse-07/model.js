import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Rear-yard kitchen extension, 4 m bay x 3 m depth. FFL is y=0.
// Butt the open -Z end (z=-1.50) against the rowhouse. Courtyard faces +Z.
// 250 mm walls, a 1.2 x 2.3 m door and a 1.6 m square sash, 30 degree lean-to.
export const view=[.53,.40,1];
export function createProp(){
  const prop=new THREE.Group();
  const pi=Math.PI,tau=2*pi,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,roughness=.74,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const parts=new Map();
  let transform=new THREE.Matrix4();
  function frame(x,y,z,rot,fn){
    const previous=transform;
    const matrix=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(x,y,z);
    transform=previous.clone().multiply(matrix); fn(); transform=previous;
  }
  function add(m,g,x=0,y=0,z=0,rot){
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(x,y,z).applyMatrix4(transform);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=0,rot){
    add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rot);
  }
  function rod(m,a,b,r,n=12,rb=r){
    const p=V(...a),q=V(...b),mid=p.clone().lerp(q,.5),delta=q.sub(p);
    add(m,new THREE.CylinderGeometry(rb,r,delta.length(),n),...mid.toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
  }
  function tube(m,points,r,n=10,sides=8){
    const c=new THREE.CatmullRomCurve3(points.map(v=>V(...v)));
    add(m,new THREE.TubeGeometry(c,n,r,sides,false));
  }
  function plate(m,points,d,b,x=0,y=0,z=0,rot){
    const shape=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!!b,bevelSegments:1,bevelSize:b,bevelThickness:b});
    add(m,g.translate(0,0,-d/2),x,y,z,rot);
  }
  function finish(){
    for(const [m,pieces] of parts){
      const o=new THREE.Mesh(mergeGeometries(pieces,false),m);
      o.name=m.name; prop.add(o);
    }
    return prop;
  }

  prop.name='Rowhouse yard kitchen • brick lean-to';
  const terra=['#a7543c','#ae5a3f','#994c39','#b16146','#a5523a','#a8553c'].map((c,i)=>mat('Fired red brick '+(i+1),c,.92));
  const slate=['#536069','#56656e','#576b76','#465966','#4e626e'].map((c,i)=>mat('Blue Welsh roof slate '+(i+1),c,.84));
  const mortar=mat('Warm hydraulic lime','#beaa92',.94),
    granite=mat('Sawn foundation granite','#998f80',.89),
    sand=mat('Honed sandstone dressings','#c1ad8b',.86),
    lime=mat('Limewashed plaster','#ded4b7',.82),
    cream=mat('Cream vitreous enamel','#e1d6b7',.4),
    putty=mat('Painted glazing bars','#c9b98f',.54),
    teal=mat('Dark teal joinery','#255052',.58),
    green=mat('Aged teal paint','#37696a',.55),
    sage=mat('Veranda edge paint','#5c8981',.52),
    black=mat('Gray ironwork','#36484c',.54,.49),
    soot=mat('Soot darkened firebox','#293237',.83,.17),
    lead=mat('Lead flashings','#758182',.46,.59),
    copper=mat('Aged copper pipe','#9c5935',.43,.55),
    brass=mat('Brass hardware','#c89148',.31,.62),
    oak=mat('Oiled beech worktops','#a76b41',.66),
    wood=mat('Tobacco red stained oak','#75462d',.68),
    linen=mat('Cotton half curtains','#ddd0ad',.96),
    quarry=mat('Salt glazed quarry tile','#945444',.67),
    fireclay=mat('Terracotta chimney pots','#b35b39',.87),
    rosemary=mat('Rosemary tips','#638158',.87),
    herb=mat('Kitchen sage','#8b9f5e',.85),
    leaf=mat('Herb shadow','#3c6547',.86),
    glass=mat('Drawn blue glass','#7aa7ae',.21,.24);
  glass.transparent=true; glass.opacity=.60; glass.depthWrite=false;
  const rand=(i,j)=>.5+.499*Math.sin(i*57.137+j*17.27+.81);
  const brick=(i,j)=>terra[Math.floor(rand(i,j)*terra.length)];
  const pitch=pi/6, rise=z=>2.918+(1.375-z)*Math.tan(pitch);

  // Closed floor, with a clay tile finish and a stone threshold.
  box(granite,0,-.088,-.059,4,.138,2.882,.008);
  for(let i=0;i<12;i++)for(let j=0;j<9;j++)
    box((i+j)%2?quarry:terra[2],-1.6042+.29167*i,-.011,-1.356+.29*j,.287,.022,.285);

  // Return faces and jambs share the 250 x 125 mm bond. The last course
  // of each rake is cut to the sloping verge on site.
  function wall(a,b,y0,top){
    const outline=[[a,y0],[b,y0],[b,top(b)],[a,top(a)]];
    plate(lime,outline,.19,0,0,0,-.155);
    plate(mortar,outline,.048,0,0,0,-.038);
    for(let j=Math.floor(y0*8);j<Math.ceil(Math.max(top(a),top(b))*8);j++){
      const start=-2.125+(j%2)*.125;
      for(let i=0;i<19;i++){
        const l=Math.max(a,start+.25*i)+.009,r=Math.min(b,start+.25*(i+1))-.009;
        const low=Math.max(y0,j/8)+.009,h=j/8+.116;
        if(r-l<.029||Math.min(top(r),top(l))<low+.027)continue;
        const hl=Math.min(h,top(l)-.009),hr=Math.min(h,top(r)-.009);
        plate(brick(i,j),[[l,low],[r,low],[r,hr],[l,hl]],.021,.004,0,0,-.0146);
      }
    }
  }
  function plinth(a,b) {
    const n=Math.max(1,Math.round((b-a)/.5));
    const w=(b-a)/n;
    box(granite,(a+b)/2,.123,-.128,b-a,.246,.229);
    for(let i=0;i<n;i++)box(i%3?granite:sand,a+(i+.5)*w,.119,-.021,w-.008,.227,.055,.008);
    box(granite,(a+b)/2,.246,-.018,b-a,.037,.068,.006);
  }
  frame(0,0,1.375,[0,0,0],()=>{
    const high=()=>2.895;
    for(const [a,b] of [[-1.96,-1.625],[-.425,0],[1.6,1.96]])wall(a,b,.25,high);
    wall(-1.625,-.425,2.3,high);
    wall(0,1.6,.25,()=>.875); wall(0,1.6,2.475,high);
    plinth(-1.998,-1.625);plinth(-.425,1.998);
  });
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const w=i%2?.165:.257,d=i%2?.256:.167;
      box(i%3?sand:granite,side*(1.99-w/2),.374+.25*i,1.4-d/2,w,.242,d,.008);
    }
    frame(1.96*side,0,0,[0,side*pi/2,0],()=>{
      const a=side===1?-1.353:-1.5,b=side===1?1.5:1.353;
      wall(a,b,.25,u=>rise(-u*side)-.029);
      // The plinth and the cast ventilators stop inside the flush party line.
      frame(0,0,-.017,[0,0,0],()=>plinth(a,b));
      const cx=-side*.45;
      box(teal,cx,2.304,-.001,.735,.465,.021,.01);
      box(soot,cx,2.304,.009,.642,.379,.012);
      for(let j=0;j<6;j++) box(green,cx,2.154+.058*j,.016,.62,.034,.035,.004,[pi*.194,0,0]);
      box(sand,cx,2.561,.002,.801,.084,.046,.009);
      box(granite,cx,2.055,.002,.759,.05,.04,.006);
      for(const t of [-1,1]){
        box(teal,cx+t*.344,2.304,.012,.056,.446,.031,.007);
        for(const y of [2.151,2.447])rod(brass,[cx+t*.344,y,.024],[cx+t*.344,y,.038],.013,7);
      }
    });
  }
  // Dressed lintels, with a slightly projecting key and drip course.
  for(const [x,y,w] of [[-1.025,2.3,1.2],[.8,2.475,1.6]]){
    box(sand,x,y+.081,1.344,w+.227,.151,.153,.011);
    box(granite,x,y+.165,1.35,w+.278,.046,.175,.008);
    plate(sand,[[-.087,0],[.087,0],[.122,.178],[-.122,.178]],.086,.006,x,y-.011,1.401);
    for(const s of [-1,1])box(granite,x+s*(w/2+.049),y+.082,1.419,.014,.128,.017);
  }
  box(sand,-1.025,.026,1.303,1.255,.068,.379,.012);
  box(sand,.8,.853,1.306,1.866,.107,.398,.015);
  box(granite,.8,.796,1.378,1.764,.043,.171,.006);
  // Inward opening kitchen door with divided lights and a bottom weatherboard.
  frame(-1.025,0,1.252,[0,0,0],()=>{
    for(const s of [-1,1])box(teal,s*.552,1.152,0,.093,2.292,.166,.009);
    box(teal,0,2.248,0,1.197,.099,.172,.008);
    box(green,0,.556,0,1.012,1.005,.079,.01);
    box(glass,0,1.583,0,.843,1.042,.021);
    for(const s of [-1,1]){
      box(green,s*.459,1.124,0,.096,2.12,.092,.006);
      box(teal,s*.23,.545,.045,.368,.694,.03,.008);
      box(green,s*.23,.545,.064,.308,.616,.026,.01);
      box(teal,s*.23,.545,-.049,.334,.672,.031,.01);
      box(putty,s*.142,1.58,0,.032,1.084,.058,.003);
    }
    box(putty,0,1.609,0,.848,.032,.058,.004);
    for(const y of [1.008,2.146])box(teal,0,y,0,.993,.091,.106,.008);
    box(green,0,.123,.063,.976,.081,.083,.009,[.21,0,0]);
    for(const s of [-1,1]){
      box(black,.382,.921,s*.056,.099,.237,.023,.009);
      rod(brass,[.382,.972,s*.065],[.382,.972,s*.145],.026);
      add(brass,new THREE.SphereGeometry(.047,12,8),.382,.972,.141*s);
      rod(brass,[.382,.873,s*.067],[.382,.873,s*.079],.013,10);
    }
    for(const y of [.359,1.916])rod(brass,[-.506,y,0],[-.506,y+.121,0],.021);
  });
  // Four-over-four sash with gathered half curtains set back from the glass.
  frame(.8,.875,1.261,[0,0,0],()=>{
    box(glass,0,.8,0,1.47,1.504,.015);
    for(const s of [-1,1]){
      box(teal,s*.752,.8,0,.091,1.597,.167,.009);
      box(green,s*.703,.8,.043,.041,1.452,.078,.006);
      box(putty,s*.361,.795,.024,.035,1.444,.062,.005);
      for(const y of [.391,1.171])box(putty,s*.354,y,.024,.694,.032,.058,.003);
      box(teal,0,.8+s*.748,0,1.596,.101,.172,.008);
    }
    box(teal,0,.799,.021,.068,1.47,.096,.006);
    box(green,0,.782,.045,1.491,.078,.123,.008);
    box(sage,0,.774,.106,1.462,.019,.022,.003);
    rod(brass,[-.774,.658,-.079],[.774,.658,-.079],.014,9);
    for(const s of [-1,1]){
      const g=new THREE.PlaneGeometry(.537,.517,20,3);
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),v=p.getY(i);
        p.setXYZ(i,u*(1-v*.38),v+.016*Math.cos(62*u),.027*Math.sin(62*u));
      }
      g.computeVertexNormals();
      linen.side=THREE.DoubleSide;
      add(linen,g,s*.503,.376,-.089);
      for(let i=0;i<5;i++)add(brass,new THREE.TorusGeometry(.024,.005,5,8),s*(.292+i*.101),.656,-.082,[0,pi/2,0]);
    }
  });

  // Cedar window trough secured to cast brackets, planted with culinary herbs.
  box(wood,.8,.656,1.465,1.31,.18,.184,.013);
  box(oak,.8,.741,1.465,1.363,.053,.208,.008);
  box(soot,.8,.768,1.469,1.288,.011,.149);
  for(const s of [-1,1]){
    box(black,.8+s*.49,.61,1.467,.039,.131,.197,.005);
    box(black,.8+s*.49,.652,1.562,.046,.172,.018,.004);
    box(black,.8+s*.49,.477,1.374,.04,.19,.026,.003);
    rod(black,[.8+s*.49,.406,1.375],[.8+s*.49,.558,1.526],.015,7);
    rod(brass,[.8+s*.49,.689,1.568],[.8+s*.49,.689,1.582],.013,6);
  }
  for(let i=0;i<11;i++){
    const x=.229+.115*i,z=1.484+.024*Math.sin(6.91*i);
    for(let k=0;k<6;k++){
      const a=k*2.4+i*.839, h=.094+.153*rand(i,k), d=.035+.13*rand(k,i);
      const g=new THREE.SphereGeometry(1,6,4).scale(.047,h*.61,.025);
      add([leaf,rosemary,herb][(i+k)%3],g,x+d*Math.cos(a)*.5,.765+h*.45,z+d*Math.sin(a)*.5,
        new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(d*Math.cos(a),h,d*Math.sin(a)).normalize()));
    }
  }

  // Interior scullery, including a fixed butler sink and a flued coal range.
  box(green,.8,.411,.842,1.501,.815,.562,.013);
  for(const s of [-1,1]){
    box(teal,.8+s*.358,.394,.555,.685,.707,.038,.009);
    box(green,.8+s*.358,.394,.53,.58,.601,.021,.009);
    rod(brass,[.8+s*.091,.636,.537],[.8+s*.091,.636,.485],.023);
  }
  box(oak,.8,.82,.82,1.588,.072,.61,.01);
  box(cream,.8,.745,.645,.81,.266,.481,.039);
  box(putty,.8,.882,.661,.68,.027,.315,.009);
  for(const t of [-1,1]){
    box(cream,.8+t*.369,.892,.658,.069,.055,.476,.016);
    box(cream,.8,.892,.658+t*.205,.756,.055,.071,.014);
  }
  tube(brass,[[.81,.847,.969],[.81,1.125,.969],[.81,1.163,.91],[.81,1.16,.779],[.81,1.078,.747]],.019,10);
  rod(copper,[.823,.53,1.353],[.823,.53,1.472],.031);
  rod(copper,[.823,.537,1.472],[.823,-.016,1.472],.031);
  for(const y of [.058,.42])rod(black,[.823,y,1.472],[.823,y+.047,1.472],.044);
  frame(1.386,0,-.602,[0,-pi/2,0],()=>{
    box(black,0,.414,0,1.026,.818,.666,.023);
    box(soot,0,.853,0,1.125,.071,.747,.012);
    for(let j=0;j<2;j++){
      box(teal,0,.27+j*.361,.338,.846,.297,.041,.009);
      box(black,0,.27+j*.361,.364,.747,.236,.026,.008);
      rod(brass,[-.237,.334+j*.361,.404],[.237,.334+j*.361,.404],.018);
      for(const t of [-1,1])rod(brass,[t*.207,.334+j*.361,.368],[t*.207,.334+j*.361,.404],.013,8);
    }
    rod(brass,[-.577,.806,.409],[.577,.806,.409],.021);
    for(const s of [-1,1]){
      rod(black,[s*.22,.879,0],[s*.22,.906,0],.163,20);
      rod(brass,[s*.454,.806,.298],[s*.454,.806,.409],.024);
    }
    rod(black,[0,.884,-.22],[0,4.074,-.22],.114,16);
    for(const y of [1.067,2.155,3.189])rod(lead,[0,y,-.22],[0,y+.083,-.22],.128,14);
  });

  // Overlapping slates with cut shoulders and alternating half-bond.
  const run=3, len=run/Math.cos(pitch);
  frame(0,rise(0),0,[pitch,0,0],()=>{
    function rafter(m,x,w,top,bottom){
      const cut=y=>-len/2-y*Math.tan(pitch)+.001;
      plate(m,[[cut(bottom),bottom],[len/2,bottom],[len/2,top],[cut(top),top]],w,0,
        x,0,0,[0,-pi/2,0]);
    }
    rafter(wood,0,4,-.002,-.094);
    for(let i=-3;i<=3;i++)rafter(oak,i*.566,.075,-.071,-.181);
    for(const s of [-1,1])rafter(teal,s*1.944,.11,.0445,-.1485);
    for(let j=0;j<12;j++){
      const row=.288, stagger=(j%2)*.1667;
      for(let i=0;i<12+j%2;i++){
        const l=Math.max(-1.988,-2+i/3-stagger),r=Math.min(1.988,-2+(i+1)/3-stagger);
        const w=(r-l)/2-.005, z=len/2-j*row-.152;
        plate(slate[Math.floor(rand(i,j+3)*5)],[[-w,.156],[-w,-.129],[-w+.02,-.154],
          [w-.02,-.154],[w,-.129],[w,.156]],.024,.003,(l+r)/2,.036,z,[-pi/2+.046,0,0]);
      }
    }
    box(lead,0,.054,-len*.5+.036,3.999,.047,.103,.007);
  });
  box(teal,0,2.817,1.416,3.999,.172,.099,.011);
  box(sage,0,2.788,1.468,3.982,.037,.021,.004);
  rod(black,[-1.997,2.801,1.526],[1.997,2.801,1.526],.09,16);
  for(let i=0;i<7;i++){
    const x=-1.862+i*.616;
    rod(lead,[x-.021,2.801,1.526],[x+.021,2.801,1.526],.097,16);
  }
  tube(black,[[-1.844,2.779,1.526],[-1.844,2.579,1.52],[-1.844,2.415,1.479],[-1.844,.299,1.479],
      [-1.844,.151,1.493],[-1.844,.076,1.567]],.06,20,12);
  for(const y of [.358,1.486,2.329]){
    box(black,-1.844,y,1.422,.181,.058,.098,.005);
    rod(lead,[-1.844,y-.041,1.479],[-1.844,y+.041,1.479],.072);
  }
  // Flashed chimney and twin flared clay flue pots.
  const cx=1.506,cz=-.602;
  box(lead,cx,rise(cz)+.062,cz,.798,.136,.92,.011,[pitch,0,0]);
  box(mortar,cx,4.394,cz,.662,.931,.621);
  for(let i=0;i<8;i++){
    for(const s of [-1,1]){
      for(let j=-1;j<=1;j++)
        box(brick(i+s,j+3),cx+j*.223,3.958+i*.125,cz+s*.312,.217,.115,.051,.005);
      for(let j=-1;j<=1;j++)
        box(brick(i+3,j+s),cx+s*.334,3.958+i*.125,cz+j*.19,.037,.115,.184,.004);
    }
  }
  box(terra[2],cx,4.88,cz,.754,.085,.713,.009);
  box(granite,cx,4.952,cz,.807,.086,.745,.013);
  for(const s of [-1,1]){
    const x=cx+s*.169;
    const g=new THREE.LatheGeometry([[.149,4.98],[.148,5.051],[.118,5.071],[.104,5.311],
      [.137,5.345],[.137,5.415],[.094,5.415],[.083,5.275]].map(([a,b])=>new THREE.Vector2(a,b)),16);
    add(fireclay,g,x,0,cz);
    rod(soot,[x,5.269,cz],[x,5.373,cz],.088,16);
  }
  return finish();
}
