import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Oak tack stand, English saddle and bridle. The saddle flaps face +/- Z.
export const view=[.88,.456,1];
export function createProp(){
  const root=new THREE.Group(),bins=new Map(),PI=Math.PI;
  root.name='Stable tack and saddle stand';
  const V=(...xyz)=>new THREE.Vector3(...xyz);
  const up=V(0,1,0),Q=new THREE.Quaternion();
  function material(name,color,roughness=.6,metalness=.01){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const oak=material('Oiled oak',0xa96230),
        honey=material('Quarter sawn oak',0xc08345),
        end=material('Oak end grain',0x754121),
        paint=material('Green enamel trestle',0x22524f,.46),
        ferrule=material('Japanned iron',0x27363b,.41,.54),
        bronze=material('Antique brass',0xb9823d,.33,.64),
        gold=material('Polished buckle edges',0xefbb66,.26,.67),
        steel=material('Nickel stirrup irons',0xb9c0b4,.31,.76),
        saddle=material('Havana saddle leather',0x874021,.51),
        seat=material('Polished cordovan seat',0x662b1d,.4),
        roll=material('Waxed chestnut knee rolls',0x9f4d26,.46),
        belt=material('Dark bridle leather',0x47241b,.5),
        oxblood=material('Oxblood rein straps',0x753120,.48),
        welt=material('Saddle leather edges',0xc87b42,.51),
        cloth=material('Bottle green wool blanket',0x20635b,.89),
        stripe=material('Woven straw binding',0xe5b568,.81),
        fleece=material('Cream wool lining',0xe0c69e,.91);
  function add(m,g,p,q){
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g);
  }
  function block(m,p,w,h,d,r=.005,q){
    const geom=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    add(m,geom,p,q);
  }
  function beam(m,a,b,w,d,r=.006){
    const p=V(...a),q=V(...b),v=q.clone().sub(p);
    block(m,p.lerp(q,.5).toArray(),w,v.length(),d,r,Q.setFromUnitVectors(up,v.normalize()));
  }
  function rod(m,a,b,r,t=r,n=10){
    const p=V(...a),q=V(...b),v=q.clone().sub(p);
    add(m,new THREE.CylinderGeometry(t,r,v.length(),n),p.lerp(q,.5).toArray(),Q.setFromUnitVectors(up,v.normalize()));
  }
  const bead=(m,p,r)=>add(m,new THREE.SphereGeometry(r,9,6),p);
  function ring(m,p,r,t,normal=[0,0,1]){
    add(m,new THREE.TorusGeometry(r,t,6,18),p,Q.setFromUnitVectors(V(0,0,1),V(...normal).normalize()));
  }
  function cord(m,pts,r,n=6,count=pts.length*2,loop=false){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),loop);
    add(m,new THREE.TubeGeometry(curve,count,r,n,loop));
  }
  function grid(m,n,l,point,loop=false){
    const verts=[],ix=[],size=loop?l:l+1;
    for(let i=0;i<=n;i++)for(let j=0;j<size;j++){
      verts.push(...point(i/n,j/l));
      if(i<n&&j<l){
        const a=i*size+j,b=i*size+(j+1)%size;
        ix.push(a,a+size,b+size,b+size,b,a);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(ix);g.computeVertexNormals();
    m.side=THREE.DoubleSide;add(m,g);
  }
  const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  // A leather band has a real edge so that the reins also read from the rear.
  function strap(m,pts,width,thickness,normal,n=14){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    const shape=[[-.5,-.32],[-.43,-.5],[.43,-.5],[.5,-.32],[.5,.32],[.43,.5],[-.43,.5],[-.5,.32]];
    grid(m,n,8,(u,v)=>{
      const T=curve.getTangent(u),N=V(...normal).projectOnPlane(T).normalize();
      const W=T.clone().cross(N).normalize(),[w,h]=shape[Math.round(v*8)];
      return curve.getPoint(u).addScaledVector(W,w*width).addScaledVector(N,h*thickness).toArray();
    },true);
  }
  // Mortised trestles and slatted tack shelf.
  const lower=.306,upper=.061;
  for(const e of [-1,1]){
    const x=.388*e;
    for(const s of [-1,1]){
      beam(oak,[x,.033,lower*s],[x,1.047,upper*s],.083,.073,.008);
      block(ferrule,[x,.029,.307*s],.098,.058,.094,.009);
      beam(paint,[x,.062,.299*s],[x,.156,.276*s],.087,.078,.005);
      beam(paint,[x,.813,.118*s],[x,.944,.085*s],.087,.079,.005);
      for(const [y,z] of [[.107,.29],[.881,.101]]){
        rod(bronze,[x+.04*e,y,z*s],[x+.052*e,y,z*s],.014,.013,8);
      }
      beam(paint,[x,.334,.236*s],[x-.225*e,.166,.236*s],.041,.046);
    }
    block(paint,[x,.182,0],.074,.072,.548,.007);
    block(paint,[x,.884,0],.077,.096,.281,.009);
    block(honey,[x,.991,0],.073,.078,.259,.007);
    for(const z of [-.201,.201]){
      rod(end,[x+.032,.184,z],[x+.044,.184,z],.013);
      rod(end,[x-.032,.184,z],[x-.044,.184,z],.013);
    }
  }
  for(let i=-2;i<=2;i++){
    block(i%2?honey:oak,[0,.236,i*.091],.86,.04,.082,.005);
    for(const s of [-1,1])rod(bronze,[s*.388,.255,i*.091],[s*.388,.259,i*.091],.006);
  }
  for(const s of [-1,1]){
    block(oak,[0,.171,s*.239],.849,.064,.053,.007);
    block(honey,[0,1.013,s*.084],.927,.063,.181,.008,Q.setFromAxisAngle(V(1,0,0),.442*s));
    block(oak,[0,.908,s*.109],.896,.078,.046,.005);
  }
  block(paint,[0,.815,0],.869,.078,.078,.008);
  // Scalloped saddle cloth. The centre and the bound lower corners follow different radii.
  function blanket(u,v,h=0){
    const a=2*u-1,b=1-2*v,t=Math.abs(b),corner=(a*a*t)**5;
    return [-.025+.442*a-.038*corner*a,
      1.112-.453*t**1.78+.023*a*a+.044*corner+h*(1-t),
      (.307+h)*Math.sin(1.337*b)];
  }
  grid(cloth,18,18,blanket);
  for(const end of [0,1]){
    cord(fleece,steps(18,v=>blanket(end,v)),.011,6,24);
    cord(fleece,steps(18,u=>blanket(u,end)),.013,6,20);
    for(const [at,r] of [[.037,.0075],[.061,.0035]]){
      const k=end?1-at:at;
      cord(stripe,steps(18,v=>blanket(k,v,.002)),r,5,20);
      cord(stripe,steps(14,u=>blanket(u,k,.002)),r,5,18);
    }
  }
  // Curved seat, raised cantle and rounded pommel over a shaped lower apron.
  function seatPoint(u,v,f=0){
    const t=1-2*v,b=Math.abs(t),w=.179-.085*Math.exp(-(((u-.715)/.246)**2))+.008*Math.cos(3*u);
    const x=-.367+.668*u+.064*(1-u)**5*t*t-.048*u**7*t*t;
    const y=1.192+.149*(1-u)**3.5+.098*u**5-.082*t*t+.016*Math.sin(PI*u);
    const edgeY=1.097-.04*t*t;
    return [x*(1-.052*f)+.014*(u*2-1)*Math.sin(PI*f)*(1-b),y+(edgeY-y)*f,(w+(.243-w)*f)*t+.008*t*Math.sin(f*PI)];
  }
  grid(seat,20,14,(u,v)=>seatPoint(u,v));
  grid(belt,12,8,(u,v)=>seatPoint(u,v,1));
  for(const e of [0,1]){
    grid(roll,16,6,(u,v)=>seatPoint(u,e,v));
    grid(saddle,14,6,(u,v)=>seatPoint(e,u,v));
    cord(welt,steps(14,u=>seatPoint(u,e)),.0052,6,20);
    cord(welt,steps(14,u=>seatPoint(e,u)),.006,6,16);
    cord(seat,steps(14,u=>seatPoint(e,u,.23)),.009,6,16);
    cord(welt,steps(14,u=>seatPoint(e,u,.70)),.0028,5,16);
    cord(belt,steps(14,u=>seatPoint(u,e,.86)),.007,6,17);
    cord(belt,steps(12,u=>seatPoint(e,u,.86)),.007,6,14);
  }
  // Shaped hide panels are formed over the side of the stand. A rounded welt closes each edge.
  const profile=y=>.316-.128*Math.pow(Math.min(1,Math.max(0,(y-.668)/.524)),2);
  function panel(s,m,path,cx,cy,h,depth,border,n=30){
    const curve=new THREE.CatmullRomCurve3(path.map(([x,y])=>V(x,y,0)),true);
    function at(f,u,extra=0){
      const pt=V(cx,cy,0).lerp(curve.getPoint(u),f);
      return [pt.x,pt.y,s*(profile(pt.y)+h+depth*Math.sqrt(Math.max(0,1-f*f))+extra)];
    }
    grid(m,6,n,(v,u)=>at(.001+.999*Math.sin(PI*.5*v),u),true);
    grid(m,1,n,(v,u)=>at(1,u,-v*.018),true);
    grid(m,2,n,(v,u)=>at(.001+.999*v,u,-.018-depth*Math.sqrt(Math.max(0,1-v*v))),true);
    cord(border,steps(n-1,i=>at(.985,i*(n-1)/n)),.004,5,n,true);
  }
  for(const s of [-1,1]){
    const P=(x,y,z)=>[x,y,s*z];
    panel(s,saddle,[[-.27,1.108],[-.131,1.161],[.184,1.154],[.279,1.119],[.313,.981],[.257,.816],[.159,.648],[.071,.611],[-.108,.671],[-.177,.803],[-.212,.95]],.012,.891,0,.018,welt);
    panel(s,roll,[[.162,1.094],[.252,1.085],[.273,.977],[.213,.845],[.144,.752],[.095,.788],[.134,.89],[.132,.99]],.19,.933,.015,.041,seat,24);
    panel(s,seat,[[-.336,1.139],[-.229,1.162],[.013,1.153],[.222,1.167],[.257,1.117],[.139,1.005],[.032,1.012],[-.134,1.001],[-.273,1.015]],-.045,1.078,.024,.017,welt,30);
    for(const x of [-.295,.199]){
      rod(bronze,P(x,1.114,.257),P(x,1.114,.278),.014);
      bead(gold,P(x,1.114,.28),.008);
    }
    // Short billet and girth buckle behind each stirrup leather.
    strap(oxblood,[P(-.196,1.046,.261),P(-.186,1.003,.301),P(-.17,.935,.311),P(-.146,.815,.341),P(-.132,.754,.344)],.045,.012,[0,0,s],11);
    const buckle=(x,y,z,w,h)=>{
      const pts=[[x-w,y-h*.71],[x-w*.65,y-h],[x+w*.65,y-h],[x+w,y-h*.66],[x+w,y+h*.68],[x+w*.65,y+h],[x-w*.65,y+h],[x-w,y+h*.66]];
      cord(gold,pts.map(([x,y])=>P(x,y,z)),.005,6,16,true);
      rod(bronze,P(x-w,y,z),P(x+w,y,z),.004);
      rod(bronze,P(x,y,z),P(x,y-h,z+.005),.003);
    };
    buckle(-.163,.89,.332,.03,.027);
    for(let j=0;j<3;j++)rod(belt,P(-.153+.005*j,.858-.023*j,.327+.004*j),P(-.153+.005*j,.858-.023*j,.341+.004*j),.0044);
    // Stitched, doubled stirrup leather running through the eye of a nickel iron.
    const leather=[P(.069,1.115,.24),P(.064,1.073,.294),P(.052,1.001,.311),P(.012,.843,.35),P(-.022,.654,.363),P(-.031,.589,.364)];
    strap(belt,leather,.044,.014,[0,0,s]);
    for(const t of [-1,1])cord(welt,leather.map(([x,y,z])=>[x+t*.017,y,z+s*.006]),.0018,4,13);
    buckle(.053,1.001,.327,.028,.026);
    for(let j=0;j<4;j++)rod(welt,P(.038-.0059*j,.95-.024*j,.32+.0055*j),P(.038-.0059*j,.95-.024*j,.336+.0055*j),.0038);
    block(seat,P(.063,1.07,.294),.07,.035,.028,.011);
    rod(bronze,P(.063,1.07,.305),P(.063,1.07,.316),.009);
    bead(gold,P(.063,1.07,.314),.007);
    buckle(-.03,.591,.363,.032,.016);
    cord(steel,[P(-.109,.443,.359),P(-.099,.507,.362),P(-.061,.565,.364),P(-.03,.573,.364),P(.005,.565,.364),P(.039,.512,.362),P(.047,.443,.359)],.0105,8,21);
    block(steel,P(-.031,.443,.359),.176,.019,.063,.008);
    block(ferrule,P(-.031,.456,.359),.136,.01,.053,.004);
    for(let j=-2;j<=2;j++)block(steel,P(-.031+.025*j,.462,.359),.006,.003,.049,0);
    // Rear crupper rings are held on small tabs riveted to the jockey.
    strap(belt,[P(-.249,1.053,.287),P(-.29,1.025,.29),P(-.314,1.002,.29)],.031,.012,[0,0,s],5);
    ring(gold,P(-.328,.988,.29),.025,.0055);
  }
  // Bridle hanger and the broad crown piece folded over its end.
  block(paint,[.482,.935,0],.286,.099,.083,.011);
  beam(paint,[.404,.718,0],[.606,.92,0],.049,.057,.005);
  rod(oak,[.489,.972,0],[.695,.972,0],.061,.061,20);
  rod(bronze,[.672,.972,0],[.702,.972,0],.077,.077,20);
  rod(gold,[.702,.972,0],[.713,.972,0],.054,.052,20);
  bead(bronze,[.716,.972,0],.025);
  const crown=[[.61,.793,-.148],[.605,.986,-.081],[.604,1.037,-.032],[.604,1.037,.032],[.605,.986,.081],[.61,.793,.148]];
  strap(belt,crown,.054,.016,[1,0,0],22);
  cord(welt,crown.map(([x,y,z])=>[x+.011,y,z]),.0026,5,27);
  for(const s of [-1,1]){
    const B=(x,y,z)=>[x,y,z*s];
    // Rosettes on the cheeks, brass keepers, snaffle and reins.
    strap(oxblood,[B(.61,.823,.14),B(.616,.708,.164),B(.635,.599,.148),B(.647,.481,.091)],.041,.012,[1,0,0],14);
    ring(gold,B(.625,.789,.149),.032,.006,[1,0,0]);
    rod(bronze,B(.608,.789,.149),B(.635,.789,.149),.023,.024,12);
    bead(gold,B(.637,.789,.149),.014);
    for(const [y,z] of [[.719,.164],[.691,.163],[.541,.12]]){
      block(bronze,B(y>.6?.621:.643,y,z),.023,.013,.054,.004);
    }
    ring(steel,B(.644,.453,.089),.046,.0085,[1,0,0]);
    strap(belt,[B(.65,.48,.087),B(.648,.502,.11),B(.643,.55,.124)],.034,.014,[1,0,0],6);
    rod(steel,B(.644,.453,.045),B(.644,.453,.061),.014);
  }
  strap(oxblood,[[.608,.793,-.15],[.663,.762,-.075],[.676,.755,0],[.663,.762,.075],[.608,.793,.15]],.034,.013,[1,0,0]);
  strap(belt,[[.633,.593,-.147],[.69,.553,-.098],[.705,.546,0],[.69,.553,.098],[.633,.593,.147]],.044,.017,[1,0,0]);
  cord(welt,[[.641,.582,-.147],[.697,.542,-.098],[.715,.535,0],[.697,.542,.098],[.641,.582,.147]],.003,5,16);
  rod(steel,[.644,.453,-.049],[.644,.453,.049],.009);
  for(let n=0;n<2;n++){
    const x=.574-.042*n;
    strap(n?oxblood:belt,[[.644,.437,-.132],[x,.394,-.199],[x-.015,.244-.035*n,-.182],[x,.169-.032*n,-.065],[x+.012,.177-.032*n,.124],[x+.045,.295,.209],[.644,.434,.131]],.022,.009,[1,0,0],29);
  }
  // Spare leather girth loop and iron D at the opposite end.
  rod(paint,[-.396,.887,0],[-.557,.887,0],.035);
  rod(bronze,[-.548,.887,0],[-.573,.887,0],.052);
  const girth=[[-.494,.612,-.109],[-.494,.89,-.051],[-.494,.93,0],[-.494,.89,.051],[-.494,.59,.11],[-.494,.399,.077],[-.494,.359,0],[-.494,.399,-.077],[-.494,.615,-.109]];
  strap(oxblood,girth,.064,.035,[1,0,0],36);
  ring(gold,[-.515,.438,.094],.037,.006,[1,0,0]);
  block(bronze,[-.495,.622,.109],.052,.034,.077,.007);
  for(const [mat,pieces] of bins){
    const obj=new THREE.Mesh(mergeGeometries(pieces),mat);obj.name=mat.name;
    root.add(obj);
  }
  const bounds=new THREE.Box3().setFromObject(root,true);
  const offset=bounds.getCenter(V());offset.y=bounds.min.y;
  for(const m of root.children)m.geometry.translate(-offset.x,-offset.y,-offset.z);
  return root;
}
