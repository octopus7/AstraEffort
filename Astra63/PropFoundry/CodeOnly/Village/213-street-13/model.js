import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m opening module, X = -2 to 2. Each leaf has its origin on its pintles.
export const view=[.395,.215,1];

export function createProp(){
  const root=new THREE.Group();
  const pi=Math.PI;
  const finish=(name,color,metalness=.48,roughness=.44)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const iron=finish('Blackened peacock green iron',0x23474b);
  const steel=finish('Wrought pickets',0x386164,.5,.42);
  const edge=finish('Sea green painted mouldings',0x447673);
  const inset=finish('Deep teal recessed enamel',0x1f3e43,.42,.5);
  const patina=finish('Oxidised copper leaves',0x558777,.57,.43);
  const copper=finish('Weathered red brass',0xab703c,.63,.47);
  const gold=finish('Burnished finial gilding',0xdeb063,.68,.34);
  const bronze=finish('Golden bronze trim',0xc28c48,.68,.38);

  // Batch the freestanding piers separately from the two leaves.
  let parts=new Map();
  function place(geo,mat,x=0,y=0,z=0,angle=0) {
    if(angle)geo.rotateZ(angle);
    geo.translate(x,y,z);
    if(geo.index)geo=geo.toNonIndexed();
    geo.deleteAttribute('uv');
    const a=geo.attributes.position, rgb=[];
    for(let i=0;i<a.count;i++){
      const u=a.getX(i),v=a.getY(i),w=a.getZ(i);
      const age=.5+.23*Math.sin(u*17+v*33+w*7)+.27*Math.cos(v*9+u*4+w*41);
      const shade=.91+age*.13+.025*v-.13*Math.max(0,1-v*2.2);
      rgb.push(shade,shade+.024*age,shade+.016*age);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    if(!parts.has(mat))parts.set(mat,[]);
    parts.get(mat).push(geo);
  }
  function assemble(name,x){
    const o=new THREE.Group();o.name=name;
    o.position.x=x;
    for(const [mat,geos] of parts){
      const g=mergeGeometries(geos);g.translate(-x,0,0);
      o.add(new THREE.Mesh(g,mat));
    }
    parts.clear();root.add(o);
  }
  function block(x,y,z,w,h,d,m,r=.006,ang=0){
    const g=r>0?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    place(g,m,x,y,z,ang);
  }
  function shaft(x,y,z,rt,rb,h,m,n=10){
    place(new THREE.CylinderGeometry(rt,rb,h,n),m,x,y,z);
  }
  function lathe(x,y,z,profile,m,n=14){
    place(new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),n),m,x,y,z);
  }
  function oval(x,y,z,a,b,c,m,ang=0,n=10){
    place(new THREE.SphereGeometry(1,n,6).scale(a,b,c),m,x,y,z,ang);
  }
  function hoop(x,y,z,r,t,m,n=24){
    place(new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
  }
  function plaque(x,y,z,r,d,m) {
    place(new THREE.CylinderGeometry(r,r,d,28).rotateX(pi/2),m,x,y,z);
  }
  // A simple forged square section swept along a variable-width centreline.
  function work(path,z,depth,mat,n){
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.45);
    const section=[[1,.62],[.65,1],[-.65,1],[-1,.62],[-1,-.62],[-.65,-1],[.65,-1],[1,-.62]];
    const pos=[],idx=[];
    for(let i=0;i<=n;i++){
      const p=curve.getPoint(i/n),t=curve.getTangent(i/n);
      const k=.5*p.z/Math.hypot(t.x,t.y);
      for(const [a,b] of section)pos.push(p.x-t.y*k*a,p.y+t.x*k*a,z+b*depth*.5);
      if(i<n)for(let j=0;j<8;j++){
        const a=8*i+j,b=8*i+(j+1)%8;
        idx.push(a,b,b+8,b+8,a+8,a);
      }
    }
    for(let i=1;i<7;i++)idx.push(0,i+1,i,8*n,i+8*n,i+1+8*n);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(idx);geo.computeVertexNormals();place(geo,mat);
  }
  // Faceted, double-edged leaf points on short bronze sockets.
  function lance(x,y,s) {
    const width=Math.abs(x)<.1?.82:s;
    shaft(x,y+.047*s,0,.023*s,.024*s,.097*s,steel,8);
    lathe(x,y+.06*s,0,[[.021,0],[.045,.008],[.046,.027],[.031,.038],[.022,.06]].map(([r,h])=>[r*width,h*s]),bronze,8);
    const g=new THREE.LatheGeometry([[.013,.095],[.049,.132],[.052,.167],[.022,.219],[0,.282]]
      .map(([r,h])=>new THREE.Vector2(r*width,h*s)),6).rotateY(pi/6).scale(1,1,.65).toNonIndexed();
    g.computeVertexNormals();place(g,gold,x,y,0);
  }
  function pier(hand){
    const x=hand*1.828;
    // Boxed cast column on a stacked shoe. All four faces receive a lozenge panel.
    for(const [y,w,h,m] of [[.04,.344,.08,iron],[.094,.331,.038,edge],[.258,.282,.3,iron],
      [.411,.31,.063,steel],[.462,.275,.04,bronze],[.496,.28,.035,edge],[1.25,.235,1.5,iron],
      [1.969,.262,.054,edge],[2.021,.281,.05,bronze],[2.108,.282,.134,iron],[2.191,.338,.047,edge],
      [2.232,.3,.044,steel],[2.264,.236,.036,bronze]])block(x,y,0,w,h,w,m,.012);
    for(const a of [-1,1]){
      for(const b of [-1,1])shaft(x+a*.108,1.235,b*.108,.021,.021,1.468,edge,8);
      for(const side of [false,true]){
        const face=(y,z,w,h,d,m,r=.006)=>side?block(x+a*z,y,0,d,h,w,m,r):block(x,y,a*z,w,h,d,m,r);
        face(1.235,.119,.144,1.313,.011,inset);
        face(1.235,.126,.105,1.259,.012,steel);
        face(1.235,.132,.026,1.112,.012,edge,.004);
        face(.25,.143,.2,.184,.012,steel);
        face(.25,.149,.166,.148,.01,inset);
        for(const y of [.655,1.808,2.11]){
          oval(x+(side?a*.133:0),y,side?0:a*.133,.034,.041,.034,bronze,0,8);
        }
      }
    }
    lathe(x,2.277,0,[[.103,0],[.113,.015],[.108,.043],[.067,.07],[.057,.095],[.075,.123],
        [.11,.14],[.115,.169],[.089,.21],[.05,.23],[0,.24]],iron,16);
    shaft(x,2.418,0,.118,.11,.025,bronze,16);
    oval(x,2.516,0,.094,.118,.094,bronze,0,16);
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      oval(x+Math.sin(a)*.076,2.482,Math.cos(a)*.076,.035,.065,.035,patina,0,8);
    }
    shaft(x,2.633,0,.003,.04,.076,gold,8);
    for(const y of [.3,1.84]){
      block(hand*1.69,y,0,.17,.09,.124,steel,.011);
      shaft(hand*1.645,y,0,.051,.051,.21,iron);
      shaft(hand*1.645,y+.11,0,.044,.049,.03,bronze);
      shaft(hand*1.645,y-.11,0,.049,.044,.03,bronze);
    }
    assemble(hand<0?'West pier':'East pier',x);
  }
  // Shell-like radial ornament riveted over the vertical bars.
  function flower(x,y){
    plaque(x,y,0,.194,.085,inset);
    hoop(x,y,0,.198,.021,edge);
    for(const side of [-1,1]){
      hoop(x,y,side*.046,.17,.013,bronze);
      for(let i=0;i<8;i++){
        const a=pi*i/4;
        oval(x-.096*Math.sin(a),y+.096*Math.cos(a),side*.044,.028,.064,.018,i%2?patina:gold,a,8);
      }
      oval(x,y,side*.052,.06,.06,.028,bronze,0,12);
      oval(x,y,side*.074,.034,.034,.014,gold);
    }
  }
  const top=x=>1.983+.318*(1+Math.cos(x*pi/1.656));
  for(const h of [-1,1]){
    pier(h);
    const x0=.048,step=.174,xc=.831;
    for(let i=0;i<=9;i++){
      const u=x0+i*step,x=h*u,ht=top(u);
      if(i===0||i===9){
        block(x,(ht+.102)/2,0,.076,ht-.102,.09,iron,.008);
        block(x,(ht+.436)/2,.046,.023,ht-.443,.008,edge,.003);
        for(const y of [.153,.496,ht-.235,ht])block(x,y,0,.094,.052,.103,steel,.007);
        lance(x,ht,i===0?1.32:1.18);
      }else{
        block(x,(ht+.45)/2,0,.036,ht-.452,.042,steel,.005);
        shaft(x,.543,0,.024,.042,.102,edge,8);
        lance(x,ht,i%2===0?.94:1.04);
      }
    }
    // Swept crown rails carry a scalloped frieze of small forged arches.
    for(const [off,width,z,d,m] of [[0,.073,0,.079,iron],[.027,.018,0,.087,edge],[-.232,.042,0,.058,steel]]){
      const line=Array.from({length:15},(_,i)=>{const x=x0+i*1.566/14;return [x*h,top(x)+off,width]});
      work(line,z,d,m,29);
    }
    for(let i=0;i<9;i++){
      const x=x0+step*i;
      work([[0,-.21],[.021,-.103],[.087,-.05],[.153,-.103],[.174,-.21]]
        .map(([dx,dy])=>[h*(x+dx),top(x+dx)+dy,.023]),0,.031,edge,10);
    }
    // Solid inset kick plate, with heel straps and strap-end rivets.
    block(h*xc,.302,0,1.522,.34,.059,iron,.009);
    for(const y of [.145,.469]){
      block(h*xc,y,0,1.557,.075,.094,iron,.011);
      block(h*xc,y+.024,0,1.521,.016,.102,edge,.004);
    }
    for(const side of [-1,1]){
      block(h*xc,.306,side*.031,1.41,.211,.021,edge,.009);
      block(h*xc,.306,side*.044,1.354,.173,.019,inset,.009);
      block(h*xc,.306,side*.052,1.265,.13,.018,steel,.007);
      block(h*xc,.306,side*.062,.128,.128,.017,iron,.004,pi/4);
      oval(h*xc,.306,side*.075,.036,.036,.014,bronze);
      for(const x of [.113,1.552,.273,1.387]){
        for(const y of [.146,.467])oval(h*x,y,side*.05,.018,.018,.011,bronze,0,8);
      }
      for(const y of [.3,1.84]){
        block(h*1.525,y,side*.052,.229,.062,.019,steel,.007);
        oval(h*1.431,y,side*.066,.021,.021,.011,copper,0,8);
      }
    }
    // Suspended flower and reverse scrolls. The straps pass over the pickets.
    const center=1.32;
    for(const sign of [-1,1]){
      const map=path=>path.map(([u,v,w])=>[h*(xc+u*sign),v,w]);
      const lower=map([[.035,1.135,.046],[.241,.971,.032],[.481,.907,.032],[.638,.988,.029],[.642,1.118,.031],
        [.555,1.166,.031],[.484,1.118,.034],[.51,1.064,.045]]);
      const upper=map([[.048,1.507,.041],[.229,1.592,.03],[.413,1.61,.027],[.507,1.537,.027],[.483,1.452,.026],
        [.416,1.444,.032],[.391,1.491,.042]]);
      work(lower,.03,.037,edge,25);work(upper,.03,.037,edge,22);
      for(const [u,v] of [[.51,1.064],[.391,1.491]])oval(h*(xc+sign*u),v,.038,.027,.027,.023,bronze);
      work(map([[.172,1.211,.027],[.245,1.164,.052],[.341,1.157,.008]]),.036,.032,patina,8);
      work(map([[.165,1.417,.027],[.246,1.459,.055],[.322,1.449,.005]]),.036,.032,patina,8);
      work(map([[.03,1.126,.026],[.13,.887,.035],[.071,.631,.022],[0,.489,.032]]),.033,.033,steel,16);
    }
    flower(h*xc,center);
    // Functioning arrangement of a drop bolt on one leaf and a lever lock on the other.
    if(h<0){
      block(-.096,1.083,.056,.133,.236,.07,iron,.012);
      block(-.096,1.083,.095,.096,.191,.017,bronze,.008);
      plaque(-.096,1.116,.117,.032,.04,copper);
      oval(-.151,1.116,.149,.09,.018,.02,gold);
      block(-.011,1.08,.052,.112,.037,.021,steel,.004);
      shaft(-.074,.295,-.075,.017,.017,.566,bronze);
      for(const y of [.132,.438])block(-.074,y,-.057,.064,.056,.087,steel);
    }else block(.051,1.08,.053,.09,.152,.04,bronze,.008);
    assemble(h<0?'West gate leaf':'East gate leaf',h*1.645);
  }
  return root;
}
