import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 x 3 m house bay. The 250 mm coursed wall occupies Z ±0.125 m.
// Repeat every 4 m along X. Only the dressed stone and sill project outwards.
export const view = [.39,.24,1];
export function createProp() {
  const result = new THREE.Group(), parts = new Map();
  const pi = Math.PI, c = Math.cos, s = Math.sin;
  function finish(name,color,roughness=.72,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function put(m,geo,x=0,y=0,z=0,roll=0) {
    if (roll) geo.rotateZ(roll);
    geo.translate(x,y,z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function box(m,x,y,z,w,h,d,b=0,roll=0) {
    put(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),x,y,z,roll);
  }
  function bar(m,x1,y1,x2,y2,z,w,d,b=0) {
    box(m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),w,d,b,Math.atan2(y2-y1,x2-x1));
  }
  function relief(m,outline,z,d,b=0) {
    const shape = new THREE.Shape(outline.map(v=>new THREE.Vector2(...v)));
    put(m,new THREE.ExtrudeGeometry(shape,{depth:d-2*b, bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:1}),0,0,z-d/2+b);
  }
  function arc(m,x,y,z,inside,outside,a0,a1,d,n=16,b=0) {
    const outline = [];
    for (let i=0;i<=n;i++) {
      const a=a0+(a1-a0)*i/n;
      outline.push([x+outside*c(a),y+outside*s(a)]);
    }
    if (inside===0) outline.push([x,y]);
    else for (let i=n;i>=0;i--) {
      const a=a0+(a1-a0)*i/n;
      outline.push([x+inside*c(a),y+inside*s(a)]);
    }
    relief(m,outline,z,d,b);
  }
  function circle(m,x,y,z,r,d,n=24) {
    put(m,new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),x,y,z);
  }
  const mortar=finish('Warm lime mortar','#796655'),
    blocks=['#b99171','#bb997b','#ab8b71','#b58d71','#bc9470','#a9866a','#b4947e']
      .map((h,i)=>finish('Riven sandstone '+(i+1),h)),
    rock=finish('Buff dressed stone','#debf90'),
    trim=finish('Pale carved stone','#efd8af'),
    damp=finish('Weathered brownstone','#957058'),
    gray=finish('Granite foot course','#746c65'),
    cord=finish('Russet string course','#a15b3c'),
    copper=finish('Oxidized drip edging','#357570',.62,.26),
    teal=finish('Deep green sash paint','#194748',.44),
    rim=finish('Sunlit sash edges','#37706b',.46),
    mull=finish('Blackened lead came','#243a3e',.45,.29),
    brown=finish('Oiled wood frame','#81482a',.52),
    metal=finish('Aged brass casements','#daa755',.3,.57),
    honey=finish('Amber jewel glass','#ef962a',.23,.27),
    blue=finish('Reeded blue glass','#5594a0',.23,.19),
    cyan=finish('Sea glass','#72c4bd',.22,.21),
    deep=finish('Indigo glass','#315465',.21,.20),
    gold=finish('Wheat glass','#ffdc89',.24,.21),
    flare=finish('Sky reflections','#85afbe',.19,.26);

  const cy=1.69,r=.91,r2=1.153, sill=.596;
  function radiusAt(y,rad=r2) {
    return Math.sqrt(Math.max(0,rad*rad-(y-cy)**2));
  }
  function slab(m,a,b,h1,h2,d=.25,z=0,cut=false) {
    const outline=[[a,h1],[b,h1],[b,h2],[a,h2]];
    if (cut) {
      outline.pop();
      outline.shift();
      for (let i=10;i>=0;i--) {
        const y=h1+(h2-h1)*i/10;
        outline.push([cut*radiusAt(y,Math.abs(a)),y]);
      }
    }
    relief(m,outline,z,d,d<.24?0:.007);
  }
  // The back also has individual stones, including shaped returns above the spring.
  for (const k of [-1,1]) {
    slab(mortar,k*r,k*2,sill,cy,.226);
    slab(mortar,k*r2,k*2,cy,cy+r2,.226,0,k);
  }
  box(mortar,0,sill/2,0,4,sill,.226);
  box(mortar,0,2.92,0,4,.154,.226);
  for(const [j,[a,b]] of [[0,.178],[.178,.406],[.406,.596],[2.843,3]].entries()) {
    const limits=j%2?[-2,-1.29,-.71,.16,.82,1.43,2]:[-2,-1.65,-.97,-.16,.48,1.24,2];
    for(let i=0;i<limits.length-1;i++) {
      slab(j===0?gray:blocks[(j+2*i)%7],limits[i]+.011,limits[i+1]-.011,a+(j===0?.007:.011),b-(j===3?.007:.011));
    }
  }
  for(const k of [-1,1]) {
    for(let j=0;j<4;j++){
      const h=(cy-sill)/4,y=sill+j*h;
      const split=(j%2?1.64:1.415)+k*.037;
      slab(blocks[(j+3+k)%7],1.128*k,split*k,y+.011,y+h-.011);
      slab(blocks[(j*2+2+k)%7],(split+.022)*k,1.993*k,y+.011,y+h-.011);
      slab(j%2?rock:trim,.922*k,1.108*k,y+.011,y+h-.011,.314,.024);
      box(rock,k*.95,y+h/2,.176,.062,h-.022,.075,.007);
    }
    for(let j=0;j<4;j++) {
      const y=cy+r2*j/4,high=y+r2/4;
      const split=[1.45,1.7,1.39,1.041][j]+k*.04;
      slab(blocks[(j*2+4+k)%7],(r2+.011)*k,split*k,y+.011,high-.011,.25,0,k);
      if(j===3) {
        slab(blocks[3],(split+.022)*k,1.625*k,y+.011,high-.011);
        slab(blocks[0],1.647*k,1.993*k,y+.011,high-.011);
      } else slab(blocks[(j*3+1+k)%7],(split+.022)*k,1.993*k,y+.011,high-.011);
    }
    box(damp,k*1.598,1.652,.125,.804,.064,.048,.005);
    box(rock,k*1.598,1.69,.134,.804,.045,.079,.007);
    box(rock,k*1.024,1.647,.032,.321,.089,.385,.011);
    box(trim,k*1.024,1.699,.045,.355,.056,.427,.008);
    box(damp,k*1.024,1.58,.034,.253,.049,.328,.007);
  }
  for(const [y,h,z,d,m] of [[.184,.061,.110,.093,damp],[.222,.035,.134,.088,rock],
    [2.901,.071,.126,.073,cord],[2.958,.084,.115,.146,rock]]) box(m,0,y,z,4,h,d,.006);
  // Deep segmented hood, an inset archivolt and tapered carved keystone.
  arc(mortar,0,cy,0,r,r2,0,pi,.227,56);
  for(let j=0;j<17;j++) {
    const a=pi*j/17,b=a+pi/17;
    arc(j%3===1?trim:rock,0,cy,.027,.934,r2-.009,a+.011,b-.011,.32,3,.006);
    arc(j%3===1?rock:trim,0,cy,.183,.949,1.105,a+.023,b-.023,.038,3,.004);
  }
  arc(damp,0,cy,.041,.883,.93,0,pi,.325,40,.004);
  arc(trim,0,cy,.202,.913,.953,0,pi,.042,44,.005);
  arc(rock,0,cy,.172,1.139,1.178,0,pi,.079,46,.004);
  relief(trim,[[-.073,2.54],[.073,2.54],[.128,2.883],[-.128,2.883]],.222,.128,.008);
  relief(rock,[[-.043,2.583],[.043,2.583],[.082,2.83],[-.082,2.83]],.289,.035,.005);
  box(damp,0,2.711,.307,.071,.071,.021,.005,pi/4);
  box(trim,0,2.711,.312,.047,.047,.024,.006,pi/4);

  // Projecting sill with ogee corbels, drip lip and stepped footings.
  for(const k of [-1,1]) {
    box(damp,k*.883,.353,.164,.212,.271,.165,.018);
    box(rock,k*.883,.406,.196,.18,.139,.18,.021);
    box(rock,k*.883,.46,.214,.233,.076,.211,.012);
    box(rock,k*1.014,.653,.031,.285,.107,.352,.008);
    box(trim,k*1.014,.706,.041,.299,.035,.37,.006);
  }
  box(damp,0,.489,.102,2.293,.071,.362,.008);
  box(rock,0,.545,.105,2.466,.078,.443,.011);
  box(trim,0,.594,.106,2.497,.043,.457,.007);
  box(copper,0,.619,.182,2.191,.021,.24,.005);

  // Sashes fit into a continuous curved reveal.
  for(const k of [-1,1]) {
    box(brown,k*.883,1.149,-.006,.082,1.11,.215,.009);
    box(teal,k*.839,1.149,.011,.075,1.11,.169,.007);
    box(rim,k*.824,1.149,.099,.032,1.11,.039,.005);
    box(metal,k*.862,1.149,.108,.013,1.11,.019);
    box(teal,k*.883,1.149,-.108,.105,1.11,.051,.005);
  }
  arc(brown,0,cy,-.006,.851,.919,0,pi,.21,40,.005);
  arc(teal,0,cy,.012,.8,.857,0,pi,.163,40,.005);
  arc(rim,0,cy,.099,.808,.84,0,pi,.037,40,.004);
  arc(metal,0,cy,.108,.855,.868,0,pi,.016,40);
  arc(teal,0,cy,-.105,.817,.92,0,pi,.049,40,.004);
  // Continuous panes with clipped diagonal glints and leaded floral transom.
  const paneW=.544;
  for (let i=-1;i<=1;i++) {
    const x=paneW*i;
    box(blue,x,1.16,-.025,paneW,1.07,.054);
    const strip=1.168-i*.252;
    for(const sign of [-1,1]) {
      const z=sign*.028-.025;
      for (const [u,v] of [[0,.117],[.142,.173]]) {
        const y1=strip+u,y2=strip+v;
        relief(flare,[[x-.256,y1+.118],[x+.256,y1-.118],[x+.256,y2-.118],[x-.256,y2+.118]],z,.003);
      }
      for (const j of [-1,1]) {
        box(mull,x+j*.187,1.14,z+.022*sign,.016,1,.026);
      }
      for (const y of [.752,1.522]) box(mull,x,y,z+.022*sign,.51,.016,.026);
      for(const j of [-1,1]) for(const y of [.704,1.573])
        box(cyan,x+.222*j,y,z+.009*sign,.06,.09,.014);
      box(mull,x,1.523,z+.039*sign,.125,.125,.022,0,pi/4);
      box(honey,x,1.523,z+.051*sign,.094,.094,.009,0,pi/4);
      box(metal,x,1.523,z+.057*sign,.033,.033,.006,0,pi/4);
    }
  }
  for(const k of [-1,1]) {
    const x=k*paneW*.5;
    box(teal,x,1.155,-.005,.064,1.065,.198,.007);
    box(rim,x,1.155,.099,.031,1.065,.04,.006);
    box(rim,x,1.155,-.103,.033,1.065,.036);
    box(metal,x,.928,.12,.032,.094,.032,.007);
    bar(metal,x-.005,.947,x+.085*k,.952,.148,.026,.042,.006);
  }
  for (const y of [.65,cy-.012]) {
    box(teal,0,y,-.004,1.704,.081,.201,.007);
    box(rim,0,y+.011,.092,1.703,.038,.061,.005);
    box(metal,0,y+.024,.124,1.67,.011,.012);
    box(rim,0,y-.01,-.104,1.684,.029,.039,.004);
  }
  arc(deep,0,cy,-.025,0,.829,0,pi,.055,48);
  for(const k of [-1,1]) {
    const z=-.025+k*.03;
    arc(mull,0,cy,z+.01*k,.656,.693,0,pi,.033,40);
    arc(mull,0,cy,z+.011*k,.77,.818,0,pi,.038,40);
    for(let i=0;i<9;i++) {
      const a=pi*(i+.5)/9;
      const lens=(length,offset)=>[c(a)*length-s(a)*offset,cy+s(a)*length+c(a)*offset];
      const loop=[lens(.195,0),lens(.386,-.055),lens(.558,-.075),lens(.67,0),lens(.558,.075),lens(.386,.055)];
      relief(i%2?blue:cyan,loop,z+k*.014,.013);
      relief(i%2?honey:gold,[lens(.433,0),lens(.555,-.041),lens(.622,0),lens(.555,.041)],z+k*.023,.01);
      for(let j=0;j<6;j++) bar(mull,...loop[j],...loop[(j+1)%6],z+k*.024,.014,.016);
    }
    for(let j=0;j<17;j++) {
      const step=pi/17;
      arc(j%2?cyan:honey,0,cy,z+.011*k,.691,.773,j*step+.013,(j+1)*step-.013,.018,3);
    }
    arc(mull,0,cy,z+.032*k,0,.224,0,pi,.046,24);
    arc(metal,0,cy,z+.054*k,.174,.198,0,pi,.024,24);
    arc(honey,0,cy,z+.06*k,0,.161,0,pi,.013,24);
    arc(gold,0,cy,z+.066*k,0,.115,0,pi,.009,24);
  }

  // Darken the sill's drip line, joints under the projecting arch and wet lower courses.
  for(const [m,geos] of parts) {
    const geo=mergeGeometries(geos), tint=[];
    const p=geo.attributes.position;
    if([rock,trim,gray,damp,...blocks,blue,flare].includes(m)) {
      for(let i=0;i<p.count;i++) {
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const l=Math.hypot(x,Math.max(y-cy,0));
        const a=.97+.035*c(12*x+17*z-y*11)+.052*c(6*y+7*x)
          -.19*Math.exp(-4*y)-.19*Math.exp(-Math.abs(l-1.18)*12)
          -.13*Math.exp(-Math.abs(y-.47)*9)-.07*Math.exp(-7*Math.abs(y-2.82));
        const b=[blue,flare].includes(m)?.31+1.0*(y-.63)+.08*c(4*x):a;
        tint.push(b,b,.055+b*.945);
      }
      geo.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
      m.vertexColors=true;
    }
    const mesh=new THREE.Mesh(geo,m);
    mesh.name=m.name;
    result.add(mesh);
  }
  return result;
}
