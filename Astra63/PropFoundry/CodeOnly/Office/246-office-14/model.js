import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.64,.39,1];

export function createProp() {
  const chair=new THREE.Group(), buckets=new Map(), V=THREE.Vector3;
  chair.name='Walnut swivel chair with deep buttoned hide';
  const mat=(name,color,roughness=.42,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const walnut=mat('Oil rubbed walnut',0x924325,.34),sun=mat('Burnished walnut',0xb05b2d,.33),
    edge=mat('Golden wood edge',0xc2793d,.4),dark=mat('Carved recess',0x582e20),
    hide=mat('Deep lagoon hide',0x22665c,.48),piping=mat('Rolled leather seam',0x16423f,.42),
    lift=mat('Turquoise leather highlights',0x398777,.45),brass=mat('Old brass',0xcc8a36,.31,.68),
    tack=mat('Polished nail head',0xedb957,.27,.7),iron=mat('Blued iron',0x39414b,.38,.53),
    steel=mat('Screw steel',0x939699,.28,.78),tire=mat('Hard rubber',0x242527,.66);
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();g.deleteAttribute('uv');g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);
    if(!buckets.has(m))buckets.set(m,[]);buckets.get(m).push(g);
  }
  function bead(m,p,w,h=w,d=w,k=8){
    add(m,new THREE.SphereGeometry(1,k,k<=6?4:6).scale(w,h,d),...p);
  }
  function strut(m,p,q,a,b=a,k=12){
    const A=new V(...p),B=new V(...q),D=B.clone().sub(A);
    const g=new THREE.CylinderGeometry(b,a,D.length(),k);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),D.normalize()));
    add(m,g,...A.lerp(B,.5).toArray());
  }
  function pipe(m,points,r,steps=24,closed=false){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new V(...v)),closed),steps,r,6,closed));
  }
  // Smooth gridded surface, optional closed section at the seam.
  function surface(m,n,k,P,closed=false){
    const g=new THREE.BufferGeometry(),a=[],idx=[],cols=closed?n:n+1;
    for(let j=0;j<=k;j++){
      for(let i=0;i<cols;i++){
        a.push(...P(i/n,j/k,j));
        if(i<n&&j<k){
          const l=j*cols+i,r=j*cols+(i+1)%cols;
          idx.push(l,r,l+cols,r,r+cols,l+cols);
        }
      }
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();add(m,g);
  }
  const tau=2*Math.PI, {sin,cos,abs,pow}=Math;
  const signed=(x,p)=>Math.sign(x)*pow(abs(x),p);
  const radial=(a,r,y,off=0)=>[r*sin(a)+off*cos(a),y,r*cos(a)-off*sin(a)];
  function turned(m,center,levels,count=16){
    surface(m,count,levels.length-1,(t,v,j)=>[center[0]+sin(t*tau)*levels[j][1],levels[j][0],center[1]+cos(t*tau)*levels[j][1]],true);
  }
  function collar(m,x,z,y,r,h){
    turned(m,[x,z],[[y-h,.76*r],[y-.55*h,r],[y+.55*h,r],[y+h,.76*r]],12);
  }
  // A swept chamfered section retains the thick, planed edges of bent timber.
  function bent(m,pts,normal,thick,steps=18,exponent=.53){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)));
    function point(u,v){
      const t=curve.getTangent(v),n=new V(...normal);
      n.addScaledVector(t,-t.dot(n)).normalize();
      const b=t.clone().cross(n),[w,h]=thick(v);
      return curve.getPoint(v).addScaledVector(n,signed(cos(tau*u),exponent)*w)
        .addScaledVector(b,signed(sin(tau*u),exponent)*h).toArray();
    }
    surface(m,12,steps,point,true);
    const caps=[];
    for(const end of [0,1])for(let i=0;i<12;i++){
      caps.push(...curve.getPoint(end).toArray(),...point((i+1-end)/12,end),...point((i+end)/12,end));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(caps,3));g.computeVertexNormals();add(m,g);
  }
  // Four swept feet, brass pivot cups and independently offset roller forks.
  for(let j=0;j<4;j++){
    const a=.36+j*Math.PI/2,b=a-.53+j*.32;
    const arm=[[.023,.182],[.077,.182],[.17,.173],[.266,.14],[.302,.124],[.32,.119],[.33,.119]].map(([r,y])=>radial(a,r,y));
    const normal=[cos(a),0,-sin(a)];
    bent(walnut,arm,normal,t=>[.031-.009*t+.007*t**8,.043-.021*t+.004*t**8],20,.48);
    const end=radial(a,.327,.12);
    bead(walnut,end,.029,.025,.029,12);
    pipe(sun,[[.058,.224],[.112,.218],[.177,.206],[.246,.18],[.306,.15],[.326,.145]].map(([r,y])=>radial(a,r,y)),.005,14);
    const [x,,z]=radial(a,.318,.12);
    strut(brass,[x,.078,z],[x,.108,z],.017,.022);
    collar(tack,x,z,.096,.024,.005);
    const axle=(d,h=.03,f=.013)=>[x+cos(b)*d+sin(b)*f,h,z-sin(b)*d+cos(b)*f];
    strut(tire,axle(-.013),axle(.013),.03,.03,18);
    strut(brass,axle(-.014),axle(.014),.021,.021,16);
    for(const s of [-1,1]){
      strut(brass,axle(.017*s),axle(.015*s,.073,0),.008,.007,8);
      bead(tack,axle(.022*s),.007);
    }
    strut(brass,axle(-.017,.072,0),axle(.017,.072,0),.009);
  }
  turned(dark,[0,0],[[.116,0],[.117,.047],[.13,.055],[.165,.058],[.213,.055],[.224,.047],[.235,.043],[.241,.038]]);
  collar(sun,0,0,.125,.062,.013);collar(edge,0,0,.224,.059,.009);
  turned(walnut,[0,0],[[.228,.047],[.234,.048],[.244,.04],[.248,.037],[.259,.032],[.265,.034],[.27,.041],[.282,.044],[.285,.032]]);
  collar(brass,0,0,.284,.046,.009);
  strut(brass,[0,.284,0],[0,.293,0],.042,.035);
  strut(iron,[0,.278,0],[0,.369,0],.022);
  const spiral=Array.from({length:68},(_,i)=>radial(i*tau/10,.022,.292+.00098*i));
  pipe(steel,spiral,.0028,72);
  collar(brass,0,0,.345,.037,.009);
  turned(iron,[0,0],[[.35,.02],[.356,.039],[.37,.044],[.376,.066],[.383,.081],[.399,.087],[.41,.08]]);
  for(const s of [-1,1]){
    strut(iron,[0,.38,0],[s*.162,.412,0],.021,.025);
    strut(iron,[0,.38,0],[0,.412,s*.152],.02,.025);
  }
  strut(iron,[0,.37,.047],[.118,.34,.133],.008);
  strut(brass,[.107,.343,.123],[.132,.337,.144],.01);
  bead(walnut,[.147,.334,.155],.031,.018,.021,12);
  // The rounded square oak seat and rolled upholstery share a single footprint.
  const rim=(t,r,y)=>[signed(sin(t*tau),.685)*.268*r,y,signed(cos(t*tau),.685)*.241*r+.008];
  function seat(m,levels,n=48){surface(m,n,levels.length-1,(t,v,j)=>rim(t,...levels[j]),true)}
  seat(dark,[[.001,.395],[.84,.396],[.943,.402],[.97,.411],[.965,.42]]);
  seat(walnut,[[.937,.405],[.982,.413],[1,.42],[1,.441],[.99,.447],[.94,.449],[.001,.45]]);
  seat(edge,[[.993,.417],[1.009,.422],[1.008,.425],[.998,.428]]);
  seat(sun,[[.998,.438],[1.01,.442],[1.008,.45],[.99,.454],[.938,.455]]);
  seat(hide,[[.948,.446],[.966,.454],[.973,.465],[.969,.479],[.943,.494],[.891,.504],[.779,.511],[.552,.513],[.15,.51],[.0001,.51]]);
  for(const [r,y] of [[.969,.462],[.931,.497]])pipe(piping,Array.from({length:48},(_,i)=>rim(i/48,r,y)),.003,60,true);
  for(let i=0;i<36;i++)bead(tack,rim((i+.5)/36,.971,.473),.0048,.0048,.0048,6);
  for(const s of [-1,1]){
    // Turned supports with brass ferrules and a carving at the shoulder.
    const x=.239*s;
    turned(walnut,[x,.128],[[.438,.026],[.469,.025],[.48,.029],[.49,.024],[.498,.017],[.527,.015],[.55,.017],[.57,.026],[.583,.029],[.599,.025],[.61,.017],[.617,.017],[.632,.026],[.651,.03]],12);
    collar(brass,x,.128,.465,.028,.008);collar(sun,x,.128,.495,.026,.006);
    collar(edge,x,.128,.616,.023,.005);
    bent(sun,[[x,.445,-.079],[x+.014*s,.527,-.072],[x+.016*s,.605,-.072],[x+.012*s,.68,-.097]],[1,0,0],t=>[.013+.007*(2*t-1)**2,.022],10);
    const arm=[[.211,-.207,.734],[.24,-.153,.703],[.252,-.049,.665],[.253,.066,.657],[.243,.153,.665],[.237,.193,.654],[.237,.196,.641]].map(([x,z,y])=>[s*x,y,z]);
    bent(walnut,arm,[1,0,0],t=>[.026+.013*t+.004*sin(t*6),.024-.006*t],26);
    bead(walnut,[s*.237,.642,.193],.038,.022,.02,14);
    bent(sun,arm.slice(1,-1).map(([x,y,z])=>[x,y+.016,z]),[1,0,0],t=>[.024+.01*t,.008],15,.79);
    for(const z of [-.076,.128])bead(tack,[s*(z>0?.239:.254),z>0?.682:.695,z],.005);
    const upright=[[s*.199,.426,-.157],[s*.213,.58,-.17],[s*.231,.701,-.176],[s*.234,.823,-.204],[s*.239,.914,-.222]];
    bent(walnut,upright,[1,0,0],t=>[.021+.005*t,.026],18);
    bead(sun,[s*.239,.915,-.222],.026,.024,.025,12);
    for(const y of [.731,.895])bead(tack,[s*.236,y,y>.8?-.19:-.156],.007);
  }
  for(let i=-2;i<=2;i++){
    const x=i*.068;
    bent(sun,[[x,.43,-.209+i*i*.006],[x*1.02,.581,-.216+i*i*.006],[x*1.15,.723,-.254+i*i*.009]],[1,0,0],t=>[.014+.008*(2*t-1)**2,.012],10);
  }
  // Bow back with a scrolled crest, curved across the shoulders.
  const back=(u,v,d=0)=>[.235*u,.703+.229*v+.017*(1-u*u)+.019*cos(u*3.8)*v,-.251+.074*u*u-.05*v+d];
  const row=(v,d)=>Array.from({length:17},(_,i)=>back(i/8-1,v,d));
  surface(walnut,24,4,(u,v)=>back(2*u-1,v,-.012));
  surface(sun,24,4,(u,v)=>back(1-2*u,v,-.035));
  for(const v of [0,1]){
    bent(walnut,row(v,-.01),[0,1,0],t=>[v?.022+.009*sin(Math.PI*t):.021,.03],26);
    pipe(edge,row(v+(v?.083:-.066),.005),.005,26);
    pipe(sun,row(v,-.041),.006,24);
  }
  // Compressed hide at each button and soft rolled edges around the panel.
  const buttons=[[-.57,.66],[0,.66],[.57,.66],[-.285,.34],[.285,.34]];
  function pad(x,y){
    const q=Math.max(.0001,(1-x**6)*4*y*(1-y));
    let h=.003+.047*(q**.39);
    for(const [a,b] of buttons){
      const dx=x-a,dy=y-b;
      h-=.028*Math.exp(-43*dx*dx-153*dy*dy);
      h-=.0035*Math.exp(-9*dx*dx-26*dy*dy)*Math.exp(-780*(abs(dy)-abs(dx)*.63)**2);
    }
    return back(x*.926,.045+y*.9,h);
  }
  surface(hide,52,30,(u,v)=>pad(u*2-1,v));
  for(const [u,v] of buttons){
    const [x,y,z]=pad(u,v);
    bead(piping,[x,y,z+.003],.012,.012,.006,10);
    bead(lift,[x,y,z+.007],.009,.009,.005,10);
  }
  for(const s of [-1,1]){
    const cord=[];
    for(let i=0;i<=20;i++){
      const p=pad(s*.98,.025+.95*i/20);cord.push(p);
      if(i%3===1)bead(tack,p,.0048,.0048,.0048,6);
    }
    pipe(piping,cord,.003,20);
  }
  for(const v of [.028,.972])pipe(piping,Array.from({length:29},(_,i)=>pad((i/14-1)*.98,v)),.003,30);
  for(const [m,parts] of buckets){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m);mesh.name=m.name;chair.add(mesh);
  }
  return chair;
}
