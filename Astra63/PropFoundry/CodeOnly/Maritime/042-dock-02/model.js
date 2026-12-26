import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[1.65,.76,1];

// A shallow-draught excursion steamer. The bow faces +Z, with the shaft
// running athwart the main saloon and a promenade on its roof.
export function createProp(){
  const group=new THREE.Group(), batches=new Map(), pi=Math.PI, tau=pi*2;
  const V=(...p)=>new THREE.Vector3(...p), up=V(0,1,0);
  function paint(name,color,roughness=.56,metalness=.04){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,side:THREE.DoubleSide});
  }
  const hull=paint('Deep marine green plating',0x12434a,.36,.24),
    black=paint('Anthracite iron',0x202c35,.43,.39),
    soot=paint('Soot in smoke uptake',0x131e24,.9),
    copper=paint('Weathered red antifouling paint',0x9e422d),
    red=paint('Vermilion paddle enamel',0xc33924,.4,.17),
    cayenne=paint('Oxblood paddle boards',0x963225),
    white=paint('Warm linen paint',0xffefc7),
    shade=paint('Parchment raised panels',0xdeb880),
    teal=paint('Emerald coaming',0x16665f,.39,.18),
    roof=paint('Verdigris standing seam',0x428878,.51,.24),
    glint=paint('Tarnished seam caps',0x73aa8c,.47,.26),
    gold=paint('Brushed ships brass',0xe3a548,.29,.69),
    walnut=paint('Varnished mahogany',0x733521,.39),
    oak=paint('Honey oak trim',0xb86934,.44),
    plank=paint('Teak deck',0xcd9559),
    seam=paint('Tarred plank seams',0x744b33),
    glass=paint('Shaded bottle glass',0x13404d,.16,.35),
    glass2=paint('Sky reflected in glass',0x336574,.22,.37),
    rope=paint('Oiled steel cable',0x3f3934,.67,.32),
    green=paint('Starboard lens',0x26b484,.25);
  function put(mat,g,p,rot){
    if(rot) {
      if(rot.isQuaternion)g.applyQuaternion(rot);
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    }
    if(p)g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(g);
  }
  function box(m,p,d,r=0,rot){
    put(m,r?new RoundedBoxGeometry(...d,1,r):new THREE.BoxGeometry(...d),p,rot);
  }
  const cyl=(m,p,rt,h,rb=rt,n=16,rot)=>put(m,new THREE.CylinderGeometry(rt,rb,h,n),p,rot);
  const ball=(m,p,r)=>put(m,new THREE.SphereGeometry(r,10,6),p);
  function span(m,a,b,w,d=0,n=7){
    const va=V(...a),vb=V(...b),diff=vb.clone().sub(va);
    const l=diff.length(), mid=va.lerp(vb,.5).toArray();
    const q=new THREE.Quaternion().setFromUnitVectors(up,diff.normalize());
    if(d)box(m,mid,[w,l,d],0,q);else cyl(m,mid,w,l,w,n,q);
  }
  const tor=(m,p,r,t,rot,n=32)=>put(m,new THREE.TorusGeometry(r,t,6,n),p,rot);
  const ax=[0,pi/2,0];
  function surface(m,A,B,close=true){
    const pos=[];
    for(let i=0;i<A.length-(close?0:1);i++){
      const j=(i+1)%A.length;
      pos.push(...A[i],...A[j],...B[i], ...B[i],...A[j],...B[j]);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
    put(m,g);
  }
  function piping(m,pts,r,loop=false){
    for(let i=0;i<pts.length-(loop?0:1);i++)span(m,pts[i],pts[(i+1)%pts.length],r);
  }
  // Stations from the round counter to the narrow, flared stem.
  const stations=[[-9.2,0],[-9.1,.86],[-8.86,1.42],[-8.5,1.88],[-7.96,2.19],
    [-7.23,2.36],[-6.2,2.45],[-5,2.48],[4.85,2.48],[5.9,2.4],[6.86,2.18],
    [7.75,1.84],[8.57,1.34],[9.25,.79],[9.78,.26],[9.99,0]];
  const shear=z=>.044*Math.max(0,Math.abs(z)-6.25)**1.75;
  const outline=stations.concat(stations.slice(1,-1).reverse().map(([z,x])=>[z,-x]));
  const row=(y,w=1,l=1)=>outline.map(([z,x])=>[x*w,y+shear(z)*y/2.1,z*l]);
  const rings=[[0,.69,.79],[.12,.80,.828],[.63,.92,.888],[.77,.94,.901],[.84,.95,.909],
    [1.74,.997,.974],[1.78,1.018,.98],[1.92,1.018,.989],[1.97,1,.993],[2.035,1,1],[2.1,.995,1]];
  const plates=[black,copper,copper,white,hull,black,oak,gold,hull,teal];
  const loops=rings.map(r=>row(...r));
  for(let i=0;i<plates.length;i++)surface(plates[i],loops[i],loops[i+1]);
  function closeHull(m,ring){surface(m,ring.slice(1,stations.length-1),ring.slice(stations.length).reverse(),false);
    const a=stations.length-1,g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...ring[0],...ring[1],...ring.at(-1),
      ...ring[a],...ring[a-1],...ring[a+1]],3));g.computeVertexNormals();put(m,g);}
  closeHull(black,loops[0]);closeHull(plank,loops.at(-1));
  piping(walnut,row(2.108,.986,.996),.052,true);
  function deckY(z){
    const i=Math.max(1,stations.findIndex(([s])=>s>=z)), [z0]=stations[i-1],[z1]=stations[i];
    return 2.1+THREE.MathUtils.lerp(shear(z0),shear(z1),(z-z0)/(z1-z0));
  }
  for(let k=-10;k<=10;k++){
    const x=k*.22, q=Math.abs(x)/.995;
    const pts=[];
    for(let j=1;j<stations.length;j++){
      const [z0,w0]=stations[j-1],[z1,w1]=stations[j];
      if(Math.max(w0,w1)<q)continue;
      const c=z0+(z1-z0)*(q-w0)/(w1-w0);
      const a=w0<q?c:z0,b=w1<q?c:z1;
      if(b-a>.004){pts.push([x,deckY(a)+.002,a],[x,deckY(b)+.002,b]);}
    }
    for(let i=0;i<pts.length;i+=2)span(seam,pts[i],pts[i+1],.014,.012);
  }
  // The broad, sheltered passenger saloon and the smaller varnished pilothouse.
  function cabin(y,xw,zc,len,h,n,bridge=false){
    const frame=bridge?walnut:white, sill=bridge?.47:.69, wh=h-.26-sill;
    box(frame,[0,y+h/2,zc],[2*xw,h,len],.085);
    box(bridge?oak:teal,[0,y+.13,zc],[xw*2+.12,.25,len+.12],.045);
    box(bridge?gold:oak,[0,y+sill-.038,zc],[xw*2+.15,.097,len+.145],.026);
    box(bridge?oak:teal,[0,y+h-.13,zc],[xw*2+.15,.23,len+.12],.028);
    function side(s,end){
      const bays=end?3:n,L=end?2*xw:len,W=(L-.16)/bays;
      function tile(m,u,v,w,d,t=.05,offset=.025,r=0){
        box(m,end?[u,y+v,zc+s*(len/2+offset)]:[s*(xw+offset),y+v,zc+u],end?[w,d,t]:[t,d,w],r);
      }
      for(let i=0;i<bays;i++){
        const u=(i-(bays-1)*.5)*W,door=(end&&i===1)||(!end&&i===0);
        const edge=bridge?.081:.145, w=W-edge;
        if(door)tile(walnut,u,(h-.16)/2,w+.08,h-.16,.086,.057,.025);
        tile(door?oak:bridge?oak:shade,u,sill*.57,w*.82,sill*.5,.029,door?.11:.032);
        tile(door?walnut:bridge?teal:white,u,sill*.57,w*.70,sill*.37,.034,door?.125:.052);
        tile(bridge?oak:walnut,u,sill+wh*.5,w,wh,.064,.092);
        tile((i+Number(end))%3===0?glass2:glass,u,sill+wh*.5,w-.11,wh-.13,.04,.13);
        tile(bridge?gold:oak,u,sill+wh*.76,w-.07,.048,.035,.166);
        if(bridge||end)tile(bridge?oak:walnut,u,sill+wh*.40,.044,wh*.69,.034,.161);
        if(door)tile(gold,u+w*.32,sill+.13,.06,.13,.05,.182);
      }
    }
    for(const s of [-1,1]){side(s,false);side(s,true);}
    for(const s of [-1,1])for(const t of [-1,1]){
      const p=[s*xw,y+h*.5,zc+t*len/2];
      box(bridge?oak:white,p,[.17,h,.17],.034);
    }
  }
  cabin(2.09,1.67,-.61,12.1,2.3,11);
  box(teal,[0,4.385,-.61],[4.32,.19,13.02],.072);
  box(white,[0,4.51,-.61],[4.42,.17,13.12],.064);
  box(plank,[0,4.605,-.61],[4.19,.065,12.93],.028);
  for(let k=-9;k<=9;k++)box(seam,[.213*k,4.639,-.61],[.013,.005,12.88]);
  cabin(4.645,1.39,3.25,2.84,1.98,3,true);
  box(white,[0,6.634,3.25],[3.55,.165,3.58],.07);
  box(teal,[0,6.752,3.25],[3.65,.134,3.68],.058);
  box(roof,[0,6.84,3.25],[3.49,.083,3.5],.035);
  for(let k=-4;k<=4;k++)box(glint,[.365*k,6.885,3.25],[.03,.034,3.36]);

  // Stanchions are interrupted at the paddle boxes.
  function rail(path,h,material=white){
    for(const [x,y,z] of path){
      cyl(material,[x,y+h/2,z],.035,h,.041,7);
      cyl(teal,[x,y+.062,z],.06,.126,.066,8);
    }
    for(const f of [.39,.7,1]){
      piping(f===1?oak:material,path.map(([x,y,z])=>[x,y+h*f,z]),f===1?.044:.024);
    }
  }
  for(const s of [-1,1]){
    for(const a of [stations.slice(0,7).concat([[-5,2.48],[-3.94,2.48],[-3.09,2.48]]),
      [[1.62,2.48],[2.58,2.48],[3.72,2.48],...stations.slice(8)]]){
      rail(a.map(([z,x])=>[s*x*.956,deckY(.986*z),.986*z]),.91);
    }
    rail(Array.from({length:13},(_,i)=>[s*2.033,4.618,-6.955+i*1.055]),.84);
    rail([[.485*s,4.618,-6.955],[1.24*s,4.618,-6.955],[2.04*s,4.618,-6.955]],.84);
    for(const z of [-6.82,-5.25,-3.47,1.98,3.72,5.57]){
      cyl(white,[s*2.065,3.25,z],.05,2.28,.063,9);
      for(const t of [-1,1])span(white,[s*2.065,3.92,z],[s*2.065,4.3,z+t*.36],.04);
    }
  }
  rail(Array.from({length:5},(_,i)=>[i*1.02-2.04,4.618,5.705]),.84);
  // Companionway rising from the fantail to the promenade.
  for(const s of [-1,1]){
    const x=s*.47;
    span(teal,[x,2.21,-8.37],[x,4.62,-7.06],.078,.138);
    span(white,[x,2.21,-8.37],[x,3.09,-8.37],.039);
    span(oak,[x,3.09,-8.37],[x,5.46,-6.955],.044);
  }
  for(let i=0;i<10;i++)box(oak,[0,2.378+i*.241,-8.28+i*.132],[.94,.088,.245],.022);
  // Twin open-rim, raked stacks, stays, and the steam whistle.
  for(const s of [-1,1]){
    const x=s*1.045,base=[x,4.62,.11],rate=.096;
    const point=t=>[x,4.62+t,.11-rate*t];
    for(const [a,b,r,m] of [[0,.4,.567,teal],[.38,.49,.562,gold],[.46,4.01,.433,black],[.75,.82,.45,gold],
      [2.33,2.4,.45,gold],[2.75,3.49,.453,red],[2.72,2.8,.47,gold],[3.46,3.53,.47,gold],
      [3.86,4.02,.511,black],[3.82,3.89,.49,gold],[4.015,4.032,.413,soot]]){
      span(m,point(a),point(b),r,0,24);
    }
    tor(black,point(4.04),.467,.054,[pi/2-.0957,0,0],24);
    span(rope,point(2.36),[s*1.88,4.66,-4.25],.019);
    span(rope,point(2.36),[s*1.91,4.66,2.72],.017);
    // Signal lanterns on the bridge wings.
    box(black,[s*1.74,6.87,4.36],[.29,.09,.4],.02);
    cyl(s<0?red:green,[s*1.74,7.04,4.36],.118,.27);
    cyl(gold,[s*1.74,7.205,4.36],.059,.09,.17);
    cyl(gold,[s*.42,5.95,1.09],.049,2.65);
    cyl(gold,[s*.42,7.43+s*.11,1.09],.126,.47+s*.24,.122);
    cyl(black,[s*.42,7.27,1.09],.134,.036);
  }
  // Sidewheel frames turn on the transverse shaft. Narrow cream guard arches
  // expose the red cast spokes, the wooden floats and both running rims.
  const cy=2.16,cz=-.74;
  function wheel(s){
    const at=(x,r,t)=>[s*x,cy+Math.cos(t)*r,cz+Math.sin(t)*r];
    const hub=(x,r,len,m,n=24)=>cyl(m,at(x,0,0),r,len,r,n,[0,0,pi/2]);
    function arc(m,x0,x1,ri,ro,a,b,n){
      const loop=(x,r)=>Array.from({length:n+1},(_,i)=>at(x,r,THREE.MathUtils.lerp(a,b,i/n)));
      const rings=[loop(x0,ri),loop(x0,ro),loop(x1,ro),loop(x1,ri)];
      for(let j=0;j<4;j++)surface(m,rings[j],rings[(j+1)%4],false);
      if(b-a<tau-.005){
        for(const j of [0,n])surface(m,[rings[0][j],rings[1][j]],[rings[3][j],rings[2][j]],false);
      }
    }
    hub(3.11,.218,1.74,black);hub(3.87,.425,.216,cayenne);
    hub(4.01,.366,.111,gold);hub(4.087,.26,.081,teal);hub(4.16,.145,.113,gold);
    for(const x of [2.73,3.876]){
      for(const r of [.44,1.50,1.825])arc(red,x-.059,x+.059,r-.058,r+.058,0,tau,40);
      for(let j=0;j<14;j++){
        const t=j*tau/14;
        box(red,at(x,.995,t),[.117,1.71,.135],0,[t,0,0]);
        if(x>3)for(const r of [1.49,1.827]){
          cyl(gold,at(x+.07,r,t),.052,.04,.052,8,[0,0,pi/2]);
        }
      }
    }
    for(let j=0;j<14;j++){
      const t=j*tau/14;
      for(const r of [1.664,1.897])box(r>1.8?red:cayenne,at(3.3,r,t),[1.15,.206,.091],.022,[t,0,0]);
      box(black,at(3.29,1.785,t),[1.07,.073,.084],0,[t,0,0]);
    }
    arc(teal,2.22,4.052,2.088,2.209,-1.564,1.564,32);
    arc(white,3.997,4.11,1.889,2.226,-1.555,1.555,32);
    arc(teal,4.106,4.148,1.964,2.156,-1.52,1.52,32);
    arc(gold,4.11,4.17,2.158,2.194,-1.515,1.515,32);
    for(let j=-6;j<=6;j++)cyl(gold,at(4.173,2.062,j*.234),.046,.04,.046,8,[0,0,pi/2]);
    for(const t of [-1,1]){
      box(teal,[s*3.19,2.12,cz+t*2.16],[1.87,.2,.29],.045);
      span(black,[s*2.39,1.25,cz+t*2.12],[s*3.96,2.085,cz+t*2.12],.064);
      span(teal,[s*4.014,cy,cz],[s*4.014,cy,cz+t*2.18],.115,.142);
      span(teal,[s*4.021,cy+.06,cz],[s*4.021,cy+1.49,cz+t*1.484],.05);
      box(gold,[s*4.07,2.14,cz+t*2.144],[.176,.231,.271],.025);
    }
  }
  for(const s of [-1,1])wheel(s);
  // Pilot bench, skylight, and two ventilator cowls on the promenade.
  box(walnut,[0,4.86,-3.19],[1.78,.44,2.98],.064);
  for(const s of [-1,1]){
    const tilt=s*.29;
    box(oak,[s*.454,5.187,-3.19],[1.03,.1,3.102],.043,[0,0,-tilt]);
    for(let k=-2;k<=2;k++)box(glass2,[s*.469,5.247,-3.19+k*.572],[.8,.034,.467],.013,[0,0,-tilt]);
    for(let j=0;j<4;j++)box(oak,[s*(1.22+.134*j),5.076,-5.67],[.117,.077,1.75],.019);
    for(const z of [-6.21,-5.1])span(teal,[s*1.46,4.63,z],[s*1.46,5.075,z],.062);
    for(const y of [5.26,5.46])box(oak,[s*1.665,y,-5.67],[.078,.155,1.75],.02);
    for(const z of [-6.38,-4.995])span(teal,[s*1.45,4.65,z],[s*1.68,5.51,z],.04);
    cyl(white,[s*1.24,5.24,-1.29],.164,1.19,.181);
    ball(white,[s*1.24,5.81,-1.29],.21);
    cyl(white,[s*1.24,5.81,-1.505],.302,.334,.165,16,[-pi/2,0,0]);
    cyl(cayenne,[s*1.24,5.81,-1.676],.258,.025,.258,16,[-pi/2,0,0]);
    tor(gold,[s*1.24,5.81,-1.673],.288,.03,undefined,20);
  }
  function belt(x,y,z){
    tor(red,[x,y,z],.331,.087,ax,24);
    for(let i=0;i<4;i++){
      const t=i*pi/2+.75;
      cyl(white,[x,y+.329*Math.cos(t),z+.329*Math.sin(t)],.091,.144,.091,10,[pi/2+t,0,0]);
    }
  }
  for(const s of [-1,1]){
    for(const z of [-5.4,3.83])belt(2.361*s,2.786,z);
    belt(2.074*s,5.178,-4.24);
    for(const z of [-6.64,-5.54,-4.43,-3.32,2.78,3.89,5.0,6.11]){
      const at=z/.9487,i=stations.findIndex(([f])=>f>=at);
      const [a,u]=stations[i-1],[b,v]=stations[i],slope=(v-u)/(b-a);
      const x=(.979*(u+(at-a)*slope)+.019)*s;
      const yaw=-s*Math.atan(slope*1.03);
      const rot=[0,pi/2-yaw,0];
      cyl(black,[x,1.39,z],.139,.082,.139,14,[pi/2,pi/2-yaw,0,'YXZ']);
      tor(gold,[x+.034*s,1.39,z],.135,.033,rot,14);
    }
    for(const z of [-7.47,7.27]){
      const y=deckY(z);
      box(black,[s*1.17,y+.05,z],[.381,.107,.876],.04);
      for(const d of [-.23,.23]){
        cyl(black,[s*1.17,y+.245,z+d],.103,.32);
        cyl(gold,[s*1.17,y+.413,z+d],.131,.071);
      }
    }
  }
  // Forward warping drum and small bell on the wheelhouse roof.
  cyl(teal,[0,2.43,7.01],.342,.57,.425);
  for(const y of [2.38,2.669,2.764])cyl(gold,[0,y,7.01],.412,.077);
  cyl(walnut,[0,3.03,8.09],.077,1.46,.099);
  ball(gold,[0,3.787,8.09],.108);
  cyl(black,[0,7.076,4.237],.051,.41);
  cyl(gold,[0,7.377,4.237],.128,.357,.191);
  cyl(gold,[0,7.21,4.237],.227,.049);
  ball(gold,[0,7.57,4.237],.08);
  // A wind-filled house pennant streamed astern.
  span(oak,[0,2.265,-8.601],[0,6.44,-9.35],.054);
  ball(gold,[0,6.44,-9.35],.097);
  for(let i=0;i<3;i++){
    const edge=j=>Array.from({length:10},(_,k)=>{
      const t=k/9;
      return [.134*Math.sin(t*8),6.277-.27*j*(1-.35*t)+.091*Math.sin(5*t)-.16*t,-9.32-1.5*t+.052*j];
    });
    surface(i===1?white:red,edge(i),edge(i+1),false);
  }
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;group.add(mesh);
  }
  return group;
}
