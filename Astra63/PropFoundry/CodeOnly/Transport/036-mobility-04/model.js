import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Two-wheel London hansom. The passenger doors and shafts face +Z.
export const view=[1.12,.50,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='London hansom cab';
  const V=(...a)=>new THREE.Vector3(...a), pi=Math.PI, batches=new Map();
  const paint=(name,color,roughness=.42,metalness=.04)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const green=paint('Bottle green coach enamel',0x12433f,.31),
        sage=paint('Raised malachite panels',0x1f5c53,.35),
        black=paint('Black japanned iron',0x20282b,.36,.47),
        tire=paint('Worn wheel tyres',0x475055,.55,.66),
        spring=paint('Tempered blue spring steel',0x3b4b52,.36,.52),
        plum=paint('Claret painted ash',0x88282a,.34),
        red=paint('Vermilion rim moulding',0xb74631,.37),
        brass=paint('Burnished carriage brass',0xd69a46,.27,.73),
        line=paint('Gilded lining',0xf9c674,.35,.4),
        cloth=paint('Crimson wool curtains',0x803036,.82),
        leather=paint('Burgundy hide',0x73272a,.52),
        welt=paint('Saddle tan piping',0xc67840,.57),
        roof=paint('Waxed leather roof',0x202e31,.57),
        wood=paint('Amber oak boards',0x985331,.71),
        cream=paint('Buff roof lining',0xe1be8a,.63),
        opal=paint('Opaline carriage lamp glass',0xffe1a1,.21);
  function add(g,m,p=[0,0,0],q=null){
    if(q?.isQuaternion)g.applyQuaternion(q);
    else if(q)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)));
    g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  const box=(m,p,w,h,d,r=0,q)=>add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,p,q);
  function ball(m,p,x,y=x,z=x){add(new THREE.SphereGeometry(1,10,6).scale(x,y,z),m,p);}
  function rod(m,a,b,r,t=r,n=10){
    const A=V(...a), B=V(...b), D=B.clone().sub(A);
    add(new THREE.CylinderGeometry(t,r,D.length(),n),m,A.lerp(B,.5).toArray(),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.normalize()));
  }
  function pipe(m,pts,r,n=6,count=(pts.length-1)*3){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    add(new THREE.TubeGeometry(curve,count,r,n,false),m);
  }
  function plate(m,points,axis,offset,d,b=.008){
    const path=new THREE.Shape(points.map(a=>new THREE.Vector2(...a)));
    const g=new THREE.ExtrudeGeometry(path,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1}).translate(0,0,-d/2);
    if(axis==='x')add(g,m,[offset,0,0],[0,-pi/2,0]);
    else add(g,m,[0,0,offset]);
  }
  // Cambered canopy formed by nested rounded horizontal sections.
  function crown(m,levels){
    const pos=[],idx=[],N=24;
    for(const [y,w,l,c,r] of levels){
      let i=pos.length/3;
      for(let k=0;k<4;k++)for(let j=0;j<=5;j++){
        let a=pi/2*(k+j/5);
        pos.push((k===0||k===3?w-r:r-w)+Math.cos(a)*r,y,c+(k<=1?l-r:r-l)+Math.sin(a)*r);
      }
      if(i)for(let j=0;j<N;j++){
        const A=i+j,B=i+(j+1)%N;
        idx.push(A-N,A,B,B,B-N,A-N);
      }
    }
    let k=pos.length/3-N;
    for(let j=1;j<N-1;j++)idx.push(0,j,j+1,k,k+j+1,k+j);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();add(g,m);
  }
  // Rounded, stepped sections on a common wheel axle.
  function wheel(s){
    const x=.812*s, y=.756,z=-.19;
    const turn=(m,profile,n=56)=>{
      const g=new THREE.LatheGeometry(profile.map(([a,r])=>new THREE.Vector2(r,a)),n);
      add(g,m,[x,y,z],[0,0,-s*pi/2]);
    };
    turn(tire,[[-.035,.726],[-.04,.748],[-.035,.756],[.035,.756],[.04,.748],[.035,.726],[-.035,.726]]);
    turn(plum,[[-.034,.729],[-.034,.677],[-.029,.667],[.029,.667],[.034,.677],[.034,.729],[-.034,.729]].reverse());
    turn(red,[[.033,.673],[.039,.679],[.039,.716],[.034,.723]].reverse());
    turn(line,[[.04,.705],[.04,.697]]);
    turn(brass,[[.04,.686],[.04,.682]]);
    turn(plum,[[-.116,.001],[-.116,.075],[-.095,.09],[-.048,.106],[.037,.106],[.085,.089],[.125,.073],[.125,.001]],24);
    for(const a of [-.068,.046]){
      turn(black,[[a-.013,.091],[a-.013,.108],[a+.013,.108],[a+.013,.091]],24);
      turn(brass,[[a-.004,.108],[a-.004,.11],[a+.004,.11],[a+.004,.108]],24);
    }
    turn(brass,[[.082,.06],[.082,.087],[.112,.087],[.127,.074],[.127,.052],[.145,.052],[.151,.04],[.151,.001]],24);
    rod(black,[x+s*.15,y,z],[x+s*.164,y,z],.029,.029,6);
    for(let i=0;i<14;i++){
      const a=i*pi/7,dy=Math.cos(a),dz=Math.sin(a);
      const P=(r,dx=0)=>[x+s*dx,y+dy*r,z+dz*r];
      rod(plum,P(.085),P(.68),.034,.019,8);
      rod(line,P(.125,.033),P(.607,.021),.004,.0028,5);
      rod(red,P(.115),P(.15),.036,.032,8);
      rod(plum,P(.633),P(.676),.022,.029,8);
      if(i%2===0)rod(brass,P(.691,.039),P(.691,.045),.009,.008,8);
    }
  }
  rod(black,[-.95,.756,-.19],[.95,.756,-.19],.047);
  box(black,[0,.43,.14],1.18,.105,1.34,.026);
  for(let j=-4;j<=4;j++)box(wood,[j*.126,.5,.16],.122,.05,1.27,.006);
  box(green,[0,.67,-.41],1.18,.44,.75,.038);
  box(sage,[0,.65,-.025],1.06,.24,.02,.01);
  box(green,[0,1.39,-.789],1.19,1.27,.091,.04);
  box(sage,[0,1.351,-.847],1.046,.854,.023,.011);
  box(leather,[0,1.245,-.658],1.108,.805,.193,.091,[-.105,0,0]);
  box(leather,[0,.914,-.316],1.112,.157,.615,.072);
  rod(welt,[-.5,.93,-.013],[.5,.93,-.013],.009);
  for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
    const x=i*.19+(j===1?.076:0),y=1.093+j*.183;
    ball(welt,[x,y,-.558-(y-1.245)*.105],.017,.017,.011);
  }
  // The canopy rolls over a narrow brass drip strip.
  crown(cream,[[2.007,.595,.678,-.095,.11],[2.05,.625,.693,-.095,.11]]);
  crown(green,[[2.025,.633,.729,-.077,.127],[2.077,.687,.773,-.077,.148]]);
  crown(line,[[2.07,.69,.776,-.077,.15],[2.086,.69,.776,-.077,.15]]);
  crown(roof,[[2.084,.687,.774,-.077,.148],[2.109,.7,.79,-.077,.15],[2.145,.689,.773,-.082,.165],[2.188,.575,.655,-.1,.218],[2.211,.423,.47,-.12,.241]]);
  box(green,[0,2.217,-.334],.426,.028,.268,.014);
  box(black,[0,2.238,-.334],.393,.029,.237,.013);
  rod(brass,[-.149,2.251,-.427],[.149,2.251,-.427],.012);
  // Box seat high on the rear, with a slung backrest and a brake linkage.
  box(black,[0,1.759,-1.115],1,.115,.575,.042);
  box(leather,[0,1.852,-1.123],.953,.139,.545,.062);
  box(leather,[0,2.004,-1.377],.961,.283,.107,.052,[.14,0,0]);
  box(black,[0,1.238,-.978],.96,.072,.273,.019);
  rod(brass,[-.477,1.239,-1.115],[.477,1.239,-1.115],.02);
  rod(welt,[-.43,1.845,-1.395],[.43,1.845,-1.395],.009);
  // Boarding step and swept doors.
  box(black,[0,.324,.903],.94,.063,.254,.026);
  for(let j=-2;j<=2;j++)box(tire,[0,.36,.903+.041*j],.888,.012,.019,.005);
  box(brass,[0,.319,1.024],.892,.026,.019,.008);
  box(green,[0,.475,.725],1.103,.119,.081,.019);
  function lamp(x){
    const stem=(y,h,b,t,m,n=8)=>rod(m,[x,y,.605],[x,y+h,.605],b,t,n);
    stem(1.188,.106,.025,.045,brass);
    stem(1.278,.052,.05,.102,black);
    stem(1.321,.03,.102,.095,brass);
    stem(1.349,.183,.082,.103,opal);
    stem(1.529,.026,.119,.113,brass);
    stem(1.555,.054,.113,.049,black);
    stem(1.6,.042,.052,.049,brass);
    stem(1.642,.022,.066,.032,black);
    ball(brass,[x,1.672,.605],.021);
    for(let i=0;i<8;i+=2){
      const a=i*pi/4+pi/4,u=Math.cos(a),v=Math.sin(a);
      rod(black,[x+.081*u,1.35,.605+.081*v],[x+.104*u,1.534,.605+.104*v],.008);
    }
  }
  for(const s of [-1,1]){
    wheel(s);
    const side=(m,pts,x,d,b)=>plate(m,pts,'x',x*s,d,b);
    const P=(x,y,z)=>[x*s,y,z];
    side(green,[[-.809,.744],[-.734,.566],[-.46,.417],[.48,.414],[.667,.572],[.629,1.297],[-.83,1.297]],.585,.077,.016);
    side(sage,[[-.739,.762],[-.678,.643],[-.426,.491],[.41,.491],[.565,.615],[.539,1.197],[-.746,1.197]],.633,.009,.008);
    side(green,[[-.846,1.247],[-.818,2.048],[.585,2.048],[.587,1.941],[-.34,1.945],[-.463,1.899],[-.519,1.81],[-.515,1.268]],.59,.084,.012);
    side(green,[[.46,1.263],[.433,1.84],[.352,1.933],[.529,2.018],[.583,2.021],[.625,1.26]],.59,.086,.012);
    const glassTrim=[[-.505,1.304],[-.512,1.772],[-.469,1.894],[-.36,1.94],[.316,1.94],[.429,1.861],[.453,1.305]];
    pipe(brass,glassTrim.map(([z,y])=>P(.634,y,z)),.011);
    pipe(line,[P(.645,1.353,-.772),P(.645,1.916,-.757),P(.645,1.962,-.667),P(.645,1.962,-.418)],.006);
    box(green,P(.596,1.286,-.099),.132,.074,1.493,.022);
    box(line,P(.661,1.294,-.099),.009,.014,1.399);
    rod(brass,P(.642,1.179,-.713),P(.642,1.179,.493),.009);
    // Curtain folds gathered with a brass tie.
    for(let i=0;i<4;i++) {
      let a=P(.57+.018*(i%2),1.946,-.498+.069*i),b=P(.574,1.485,-.477+.021*i);
      rod(cloth,a,b,.052,.027,8);
      rod(cloth,b,P(.564,1.285,-.495+.043*i),.026,.045,8);
    }
    box(brass,P(.575,1.486,-.446),.094,.036,.151,.017);
    box(leather,P(.506,1.169,-.233),.132,.108,.609,.05);
    // Elliptical leaf spring, wheel guard and driver seat supports.
    for(let i=0;i<3;i++)for(const h of [-1,1]){
      const yy=.749+h*(.135-.022*i);
      pipe(spring,[P(.681,.745,-.887+.064*i),P(.681,yy,-.269),P(.681,.745,.47-.064*i)],.014,6,10);
    }
    box(black,P(.68,.75,-.19),.075,.319,.122,.015);
    const arch=[];
    for(let i=0;i<=15;i++){
      const a=-1.19+2.27*i/15;
      arch.push(P(.748,.756+.81*Math.cos(a),-.19+.81*Math.sin(a)));
    }
    pipe(black,arch,.023,8,24);
    pipe(brass,arch.map(([x,y,z])=>[x+.021*s,y,z]),.006,5,24);
    for(const i of [0,8,15]){
      const [x,y,z]=arch[i];rod(black,[x,y,z],P(.588,y-.07,Math.max(-.787,z)),.017);
    }
    rod(green,P(.405,.702,-.723),P(.405,1.736,-1.334),.048);
    rod(black,P(.4,1.238,-1.09),P(.4,1.724,-.847),.023);
    pipe(black,[P(.444,1.807,-.884),P(.473,2.014,-.934),P(.477,2.063,-1.311),P(.449,1.765,-1.412)],.019);
    rod(brass,P(.471,2.026,-.971),P(.476,2.058,-1.226),.023);
    rod(black,P(.312,.419,.531),P(.312,.303,.943),.024);
    const door=(m,pts,z,d,b)=>plate(m,pts.map(([x,y])=>[s*x,y]),'z',z,d,b);
    door(green,[[.017,.536],[.482,.537],[.558,.631],[.555,1.352],[.478,1.33],[.351,1.234],[.206,1.202],[.017,1.197]],.671,.062,.011);
    door(sage,[[.071,.603],[.412,.603],[.495,.681],[.495,1.25],[.343,1.175],[.213,1.145],[.071,1.139]],.708,.009,.008);
    pipe(line,[[.101,1.113],[.103,.704],[.131,.642],[.392,.642],[.463,.692],[.463,1.184],[.304,1.128],[.101,1.113]].map(([x,y])=>P(x,y,.725)),.006,5);
    pipe(brass,[[.018,1.206],[.219,1.212],[.351,1.243],[.49,1.345],[.55,1.353]].map(([x,y])=>P(x,y,.674)),.018);
    for(const y of [.64,1.115])rod(brass,P(.556,y-.057,.685),P(.556,y+.057,.685),.018);
    rod(brass,P(.166,1.043,.72),P(.166,1.043,.757),.027);
    rod(brass,P(.166,1.043,.762),P(.283,1.043,.762),.015,.021);
    rod(black,P(.576,1.21,.529),P(.737,1.21,.605),.024);lamp(.737*s);
    // Bent ash horse shafts with brass sockets, trace eyes and leather wraps.
    const shaft=[P(.614,.64,-.169),P(.646,.719,.493),P(.632,.836,.862),P(.533,.926,1.25),P(.484,.972,2.043),P(.43,1.089,2.78)];
    pipe(green,shaft,.036,10,24);
    const curve=new THREE.CatmullRomCurve3(shaft.map(p=>V(...p)));
    const bind=(m,a,b,r)=>rod(m,curve.getPointAt(a).toArray(),curve.getPointAt(b).toArray(),r);
    for(const t of [.24,.39,.56,.74,.9,.983])bind(brass,t,t+.014,.042);
    bind(wood,.751,.902,.038);
    bind(brass,.976,1,.041);
    ball(brass,shaft.at(-1),.041);
    const [x,y,z]=curve.getPointAt(.535).toArray();
    add(new THREE.TorusGeometry(.046,.01,6,16),brass,[x,y-.061,z],[0,pi/2,0]);
  }
  box(green,[0,.482,.798],1.149,.099,.043,.012);
  box(brass,[0,.501,.822],1.117,.012,.008);
  rod(plum,[-.625,.819,.812],[.625,.819,.812],.034);
  for(const s of [-1,1]){
    rod(brass,[s*.539,.819,.812],[s*.629,.819,.812],.041);
    rod(black,[s*.448,.819,.812],[s*.518,.819,.812],.037);
  }
  for(const [mat,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);mesh.name=mat.name;group.add(mesh);
  }
  // Place the midpoint of the complete footprint at the origin.
  for(const mesh of group.children)mesh.geometry.translate(0,0,-.688264);
  return group;
}
