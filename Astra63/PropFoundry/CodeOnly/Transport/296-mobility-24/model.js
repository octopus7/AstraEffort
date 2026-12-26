import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [1,.53,.772];
export function createProp() {
  const pi = Math.PI, tau = pi * 2, sides = [-1,1], batches = new Map();
  const V = a => new THREE.Vector3(...a);
  const mat = (name, color, roughness=.52, metalness=.05) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  // Bake local transforms and batch the small fittings by finish.
  function add(geo,m,p=[0,0,0],rot=null) {
    if(rot) geo.applyQuaternion(Array.isArray(rot) ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) : rot);
    geo.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    const prop = new THREE.Group();
    for(const [m,geos] of batches) {
      const part = new THREE.Mesh(mergeGeometries(geos),m);
      part.name = m.name;
      prop.add(part);
    }
    return prop;
  }
  function box(m,p,d,r=0,rot=null) {
    add(r ? new RoundedBoxGeometry(...d,1,r) : new THREE.BoxGeometry(...d),m,p,rot);
  }
  function between(a,b) {
    const d = V(b).sub(V(a));
    return [d.length(), V(a).lerp(V(b),.5).toArray(), new THREE.Quaternion().setFromUnitVectors(V([0,1,0]),d.normalize())];
  }
  function rod(m,a,b,r,n=10,r2=r) {
    const [h,p,q] = between(a,b);
    add(new THREE.CylinderGeometry(r2,r,h,n),m,p,q);
  }
  function bar(m,a,b,w,d=w,r=0) {
    const [h,p,q] = between(a,b);
    box(m,p,[w,h,d],r,q);
  }
  function bead(m,p,r,n=10) {
    add(new THREE.SphereGeometry(1,n,6).scale(...r),m,p);
  }
  function tube(m,points,r,n=16,k=7,closed=false) {
    const path = new THREE.CatmullRomCurve3(points.map(V),closed);
    add(new THREE.TubeGeometry(path,n,r,k,closed),m);
  }
  function ring(m,p,R,r,n=40,k=7,axis='x') {
    add(new THREE.TorusGeometry(R,r,k,n),m,p,axis==='x'?[0,pi/2,0]:axis==='y'?[pi/2,0,0]:null);
  }
  function turn(m,p,profile,n=20,axis='y') {
    const g=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n);
    add(g,m,p,axis==='x'?[0,0,-pi/2]:axis==='z'?[pi/2,0,0]:null);
  }
  // Surface sampled along u and v. Preserve UVs for the painted panels and cloth.
  function sheet(m,nu,nv,P,wrap=false) {
    const geo=new THREE.BufferGeometry(),p=[],uv=[],idx=[];
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
      p.push(...P(i/nu,j/nv));
      uv.push(i/nu,j/nv);
      if(i<nu && j<nv) {
        const a=j*(nu+1)+i,b=a+nu+1;
        idx.push(a,a+1,b,b,a+1,b+1);
      }
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    if(wrap) {
      const N=geo.attributes.normal;
      for(let j=0;j<=nv;j++) {
        const a=j*(nu+1),b=a+nu;
        const n=new THREE.Vector3().fromBufferAttribute(N,a).add(new THREE.Vector3().fromBufferAttribute(N,b)).normalize();
        N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z);
      }
    }
    add(geo,m);
  }

  const ox=mat('Weathered red oxide',0x983e29,.59,.09);
  const scarlet=mat('Worn vermilion edges',0xc55634,.52,.11);
  const metal=mat('Blue iron straps',0x394653,.46,.52);
  const steel=mat('Peened iron fastenings',0x798790,.38,.58);
  const cap=mat('Oil darkened bronze',0xb67b3b,.37,.52);
  const walnut=mat('Old walnut',0x683926,.61,0);
  const timber=[0x9f6039,0xb57746,0xbd804d,0xab6534].map((c,i)=>mat('Sawn larch plank '+(i+1),c,.66,0));
  const cane=mat('Golden willow',0xd1924f,.68,0);
  const twine=mat('Waxed binding cord',0xe0bb7d,.8,0);
  const canvas=mat('Oatmeal hessian',0xdab485,.92,0);
  const burlap=mat('Raw jute',0xb38a58,.94,0);
  const towel=mat('Indigo market cloth',0x366777,.86,0);
  const stripe=mat('Unbleached stripe',0xf2daa6,.89,0);
  const greens=[0x416e3e,0x70a54c,0xa7be58].map((c,i)=>mat('Cabbage leaf '+(i+1),c,.74,0));
  const apple=[0xae3626,0xdc482a,0xb92c1d,0xe57330].map((c,i)=>mat('Orchard apples '+(i+1),c,.43,0));

  // Large fixed wheels at the tail, smaller wheels on a swivelling forecarriage.
  for(const [X,R,z,N] of [[.593,.346,-.504,10],[.382,.218,.473,8]]) {
    rod(metal,[-X-.031,R,z],[X+.031,R,z],.031,12);
    for(const s of sides) {
      const x=s*X,p=[x,R,z],deep=R>.3;
      const wheel=(m,points)=>turn(m,p,points.map(([dr,u])=>[R-dr,u]),deep?36:28,'x');
      wheel(metal,[[.019,-.04],[.004,-.04],[0,-.035],[0,.035],[.004,.04],[.019,.04],[.019,-.04]]);
      wheel(ox,[[.053,-.035],[.015,-.035],[.015,.035],[.053,.035],[.053,-.035]]);
      if(deep) ring(scarlet,[x+s*.035,R,z],R-.026,.005,36,5);
      for(let i=0;i<N;i++) {
        const a=tau*i/N, P=(r,u=0)=>[x+s*u,R+r*Math.cos(a),z+r*Math.sin(a)];
        rod(timber[i%2],P(.043),P(R-.045),.025,7,.018);
        if(deep) {
          rod(walnut,P(R-.07),P(R-.05),.021,7,.023);
          rod(steel,P(R-.04,.034),P(R-.04,.04),.007,6);
        }
      }
      rod(ox,[x-.066,R,z],[x+.066,R,z],.061,14);
      rod(metal,[x+s*.031,R,z],[x+s*.077,R,z],.068,16,.055);
      rod(cap,[x+s*.077,R,z],[x+s*.094,R,z],.043,12,.036);
      rod(steel,[x+s*.094,R,z],[x+s*.105,R,z],.023,6);
    }
  }
  box(ox,[0,.354,-.504],[1.026,.091,.103],.008);
  box(ox,[0,.226,.473],[.646,.083,.096],.008);
  rod(metal,[0,.254,.473],[0,.426,.473],.074,14);
  rod(steel,[0,.311,.473],[0,.328,.473],.126,20);
  box(walnut,[0,.439,.473],[.586,.063,.119],.005);
  for(const s of sides) {
    box(walnut,[s*.225,.434,0],[.094,.087,1.441],.005);
    // Forked, pinned ash drawbar with a shaped two-hand grip.
    bar(metal,[s*.254,.226,.473],[s*.046,.244,.86],.04,.061,.004);
    rod(steel,[s*.084,.243,.85],[0,.243,.85],.048,12);
    rod(cap,[s*.084,.243,.85],[s*.094,.243,.85],.021,6);
    bar(ox,[s*.048,.24,.851],[s*.048,.34,1.015],.022,.061,.004);
    rod(metal,[s*.083,.854,1.769],[s*.246,.854,1.769],.03,12,.036);
    rod(walnut,[s*.096,.854,1.769],[s*.233,.854,1.769],.036,12,.04);
    rod(cap,[s*.236,.854,1.769],[s*.255,.854,1.769],.039,10,.037);
  }
  bar(timber[2],[0,.244,.85],[0,.854,1.769],.078,.074,.009);
  bar(ox,[0,.762,1.63],[0,.854,1.769],.096,.095,.008);
  rod(metal,[-.112,.854,1.769],[.112,.854,1.769],.045,12);
  rod(cap,[0,.854,1.80],[0,.854,1.824],.022,6);

  // Fold-down gates, three courses of boards, stake pockets and hinge dogs.
  for(let i=0;i<9;i++) box(timber[i%4],[(i-4)*.108,.504,0],[.106,.055,1.453],.005);
  for(const s of sides) {
    box(ox,[s*.474,.493,0],[.066,.083,1.49],.006);
    box(ox,[0,.493,s*.703],[.889,.083,.072],.005);
    for(let i=0;i<3;i++) {
      const y=.589+i*.125;
      box(timber[[1,3,2][i]],[s*.465,y,0],[.038,.101,1.411],.005);
      box(timber[[2,1,0][i]],[0,y,s*.723],[.969,.101,.038],.005);
      // Broken grain catches the light on the outer boards.
      for(let j=0;j<4;j++) {
        const z=-.62+j*.31+.046*Math.sin(i*4+j),v=y+.027*Math.sin(i+j*5);
        rod(timber[(i+j)%4],[s*.484,v,z],[s*.484,v+.006,z+.184],.0022,4,.00015);
      }
    }
    box(walnut,[s*.466,.913,0],[.056,.045,1.485],.005);
    box(walnut,[0,.913,s*.719],[.902,.045,.048],.005);
    for(const z of [-.689,-.037,.683]) {
      box(ox,[s*.496,.708,z],[.042,.454,.074],.004);
      box(metal,[s*.496,.529,z],[.053,.103,.086],.004);
      box(metal,[s*.486,.921,z],[.075,.051,.084],.005);
      for(const y of [.517,.598,.712,.839,.92])
        rod(steel,[s*.515,y,z],[s*.529,y,z],.011,6,.009);
    }
    for(const t of sides) {
      box(ox,[t*.326,.717,s*.749],[.055,.398,.032],.004);
      box(metal,[t*.326,.583,s*.768],[.047,.14,.014],.004);
      rod(metal,[t*.326-.059,.518,s*.772],[t*.326+.059,.518,s*.772],.021,10);
      for(const y of [.612,.842]) rod(steel,[t*.326,y,s*.763],[t*.326,y,s*.78],.011,6);
    }
  }
  // Two plump grain sacks. The gathered necks each lean into the load.
  function sack(x,z,h,r,lean,m) {
    const profile=[[.01,0],[.75,.005],[.94,.063],[1,.22],[.984,.44],[.951,.59],[.87,.705],
      [.76,.774],[.5,.84],[.22,.878],[.175,.903],[.227,.947],[.324,.994],[.27,1],[.147,.946],[.02,.899]];
    const P=(u,i,off=0)=>{
      const a=tau*u,[w,y]=profile[i],fold=.5+.5*Math.sin(8*a+i*.31);
      const R=r*w*(1+.037*Math.cos(a*3-i*.54)+(.5-fold)*(i<8?.048:.28))+off;
      return [x+R*Math.sin(a)+lean*y*y,.532+h*y+(i===12||i===13?.016:.006)*Math.sin(a*4+i*.34),
        z+R*Math.cos(a)*1.14+.05*y*y];
    };
    sheet(m,32,profile.length-1,(u,v)=>P(u,Math.round(v*(profile.length-1))),true);
    for(const i of [9,10]) {
      const pts=Array.from({length:16},(_,j)=>P(j/16,i,.004));
      tube(twine,pts,.012,20,6,true);
    }
    const tag=P(.072,9);
    tube(twine,[tag,[tag[0]+.05,tag[1]-.019,tag[2]+.018],[tag[0]+.109,tag[1]-.085,tag[2]+.022]],.007,8,6);
    for(const a of [.016,.023]) {
      const patch=i=>P(a+(i-4)*.007,i,.002);
      tube(a>.02?twine:burlap,Array.from({length:8},(_,j)=>patch(j+2)),.005,16,5);
    }
    for(const a of [.189,.204,.209]) {
      const patch=i=>P(a-.025*Math.sin(i*.48),i,.001);
      tube(a<.19?burlap:twine,Array.from({length:7},(_,j)=>patch(j+2)),.004,17,5);
    }
  }
  sack(-.221,-.398,.745,.215,.056,burlap);
  sack(.216,-.408,.846,.208,-.038,canvas);

  // Produce boxes stacked on low packing cases.
  box(timber[0],[-.213,.753,.271],[.431,.444,.689],.008);
  box(timber[1],[.218,.656,.277],[.416,.253,.716],.008);
  for(const s of sides) {
    for(const t of sides) box(timber[3],[-.213+s*.192,.98,.271+t*.318],[.036,.232,.04],.004);
    for(const y of [.928,1.028]) {
      box(cane,[-.213+s*.209,y,.271],[.022,.077,.689],.004);
      box(cane,[-.213,y,.271+s*.347],[.413,.077,.024],.004);
    }
  }
  for(let i=0;i<2;i++) for(let j=0;j<3;j++) {
    const x=-.213+(i-.5)*.187,z=.267+(j-1)*.215,y=1.039+.018*Math.sin(i*5+j);
    bead(greens[2],[x,y,z],[.089,.087,.097],9);
    for(let k=0;k<5;k++) {
      const a=k*tau/5+i+j*1.66;
      // Cupped, flared outer leaves wrapping the lighter heart.
      sheet(greens[(i+j+k)%2],6,4,(u,v)=>{
        const q=a+(u-.5)*1.63,w=.042+.061*Math.sin(v*pi*.8);
        return [x+w*Math.sin(q),y-.062+v*(.112-.04*(u*2-1)**2),z+w*Math.cos(q)];
      });
    }
  }

  // Willow hamper with individual stakes and a rolled rim. Apples form a mound.
  const X=.211,Z=.347;
  turn(timber[1],[X,.782,Z],[[0,0],[.178,0],[.213,.236],[.209,.249],[.191,.249],[.18,.22],[0,.217]],24);
  for(let j=0;j<24;j++) {
    const a=tau*j/24;
    const P=(r,y)=>[X+r*Math.cos(a),y,Z+r*Math.sin(a)];
    rod(cane,P(.177,.782),P(.216,1.022),.009,6,.011);
  }
  for(let i=0;i<5;i++) ring(i===4?twine:cane,[X,.855+i*.044,Z],.191+i*.006,.011,28,5,'y');
  for(const s of sides) {
    tube(cane,[[X-.071,1.01,Z+s*.199],[X-.05,1.102,Z+s*.218],
      [X+.049,1.102,Z+s*.218],[X+.071,1.01,Z+s*.199]],.013,12,6);
  }
  for(const [n,R,H] of [[11,.153,1.052],[6,.087,1.103],[1,0,1.126]]) {
    for(let j=0;j<n;j++) {
      const a=j*tau/n+.72*n,x=X+R*Math.sin(a),z=Z+R*Math.cos(a),y=H+.011*Math.cos(a*4);
      bead(apple[(j+n)%4],[x,y,z],[.049,.043,.048],8);
      rod(walnut,[x,y+.033,z],[x+.014,y+.058,z],.003,5);
      if(j%3===1) bead(greens[0],[x-.017,y+.045,z],[.029,.008,.013],6);
    }
  }

  // Cotton cloth draped over the gunwale, with woven selvage stripes.
  const fall=[[.192,.904],[.301,.919],[.395,.948],[.455,.967],[.521,.976],[.552,.962],
    [.564,.895],[.56,.823],[.56,.748],[.57,.696]];
  const cloth=(u,v)=>{
    const [x,y]=fall[Math.round(v*9)],w=.016*Math.sin(6*pi*u+.29*v)+.005*Math.sin(14*pi*u);
    return [x+w*v,y+w*(1-.74*v)-.085*v*v*u,-.107+.275*u+.064*v*v];
  };
  for(const [a,b,m] of [[0,.07,towel],[.07,.11,stripe],[.11,.87,towel],[.87,.91,stripe],[.91,1,towel]]) {
    m.side=THREE.DoubleSide;
    sheet(m,b-a>.5?20:3,9,(u,v)=>cloth(a+(b-a)*u,v));
  }
  const prop=finish();
  for(const part of prop.children) part.geometry.translate(0,0,-.487);
  return prop;
}
