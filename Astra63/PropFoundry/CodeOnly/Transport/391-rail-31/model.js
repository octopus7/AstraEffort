import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A 4 m end bay. The live end mates at x=+2, z=0. Buffer faces look along +X.
// Sleeper sole y=0, rail top y=.20, clear gauge 1.435 m, buffer centres 1.75 m apart.
export const view=[1.41,.814,1];
export function createProp(){
  const root = new THREE.Group();
  const parts = new Map();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi;
  function finish() {
    for (const [material, shapes] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(shapes), material);
      mesh.name = material.name;
      root.add(mesh);
    }
    return root;
  }
  function paint(name, color, roughness=.72, metalness=0) {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    m.name = name;
    return m;
  }
  function place(g, m, x=0, y=0, z=0, rotation=null) {
    if (rotation) g.applyQuaternion(rotation);
    g.translate(x,y,z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function box(m,x,y,z,w,h,d,r=0,angle=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if (angle) g.rotateY(angle);
    place(g,m,x,y,z);
  }
  function post(m,x,y,z,r,h,n=12) {
    place(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
  }
  function rod(m,a,b,r,n=8) {
    const d=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(d,.5);
    const g=new THREE.CylinderGeometry(r,r,d.length(),n);
    place(g,m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function beam(m,a,b,h,d,r=0) {
    const dir=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(dir,.5);
    const g=r ? new RoundedBoxGeometry(dir.length(),h,d,1,r) : new THREE.BoxGeometry(dir.length(),h,d);
    place(g,m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(V(1,0,0),dir.normalize()));
  }
  function facet(m,vertices) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    const uv=[];
    for(let i=0;i<vertices.length;i+=3) uv.push(vertices[i]+vertices[i+1]*.35,vertices[i+2]+vertices[i+1]*.5);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    place(g,m);
  }
  root.name='Spring buffer stop';
  const wood=[0x7e492d,0x865234,0x76442b,0x8b5333,0x76462e,0x995f39].map((v,i)=>paint('Oil cured oak '+(i+1),v,.85));
  const grain=[0x643e29,0x693e2a,0xaf7444,0x72442c,0xab6a40].map((v,i)=>paint('Oak grain '+(i+1),v,.92));
  const split=paint('Dry timber checks',0x4b3025,.92);
  let seed=9953;
  function random(){
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  }
  // Individually hewn sleepers. A bevelled section and slight tool marks along both edges.
  function sleeper(i,x,a,b,width) {
    const w=width/2, m=wood[i%wood.length], L=b-a;
    const verts=[];
    const rim=(z,wa,wb,cl,cr)=>{
      const l=x-wa,r=x+wb;
      return [[l+.011,0,z],[r-.009,0,z],[r,.009,z],[r,.078-cr,z],
              [r-cr,.078,z],[l+cl,.078,z],[l,.078-cl,z],[l,.011,z]];
    };
    const sections=[rim(a,w-.009,w-.01,.022,.018)];
    for(let j=0;j<9;j++){
      const z=j===0?a+.014:j===8?b-.016:a+L*(j+random()*.5-.25)/8;
      sections.push(rim(z,w-.006*random(),w-.005*random(),.009+.014*random(),.008+.011*random()));
    }
    sections.push(rim(b,w-.01,w-.008,.018,.017));
    for(let k=1;k<sections.length;k++){
      const left=sections[k-1],right=sections[k];
      for(let j=0;j<8;j++){
        const n=(j+1)%8;
        verts.push(...left[j],...left[n],...right[n],...left[j],...right[n],...right[j]);
      }
    }
    for(let j=1;j<7;j++){
      const lo=sections[0],hi=sections.at(-1);
      verts.push(...lo[0],...lo[j+1],...lo[j],...hi[0],...hi[j],...hi[j+1]);
    }
    facet(m,verts);
    // Tapered strokes, checks at the ends and a pin knot.
    const stroke=(m,p,q,d,y=.0785)=>{
      const v=[];
      for(let j=0;j<p.length-1;j++){
        const point=(k,s)=>[p[k]+d[k]*s,y,q[k]];
        v.push(...point(j,-1),...point(j+1,-1),...point(j,1),...point(j,1),...point(j+1,-1),...point(j+1,1));
      }
      facet(m,v);
    };
    for(let j=0;j<15;j++){
      const t=x+(.5-random())*(width-.078),z=a+random()*(L-.45);
      const l=Math.min(.078+random()*.89,b-z-.005),r=.0015+.004*random();
      stroke(grain[Math.floor(random()*5)],[t,t+.005,t+.002,t-.004],[z,z+l*.23,z+l*.69,z+l],[.0002,r,.75*r,.0002],.07822+j*.000013);
    }
    for(const end of [a,b]){
      const k=end===a?1:-1;
      for(let j=0;j<2;j++){
        const t=x+(.5-random())*(width-.09),l=.12+random()*.32;
        const P=[t,t+.005,t-.004,t-.006],Q=[end,end+l*.23*k,end+l*.34*k,end+l*k],R=[.006,.004,.003,.0002];
        if(k<0) [P,Q,R].forEach(arr=>arr.reverse());
        stroke(split,P,Q,R,.07863);
        const z=end-k*.0004;
        facet(split,[t-.005*k,.078,z,t+.005*k,.078,z,t-.009,.018+random()*.048,z]);
      }
    }
    const px=x+(.5-random())*.089, pz=(random()-.5)*.96;
    for(let j=0;j<3;j++){
      const g=new THREE.CylinderGeometry(1,1,.0003,9);
      g.scale([.025,.021,.012][j],1,[.051,.044,.024][j]);
      place(g,[grain[0],m,split][j],px,.0787+j*.00029,pz);
    }
  }
  const crown=paint('Wheel burnished rail crown',0xc8c8bf,.28,.68);
  const steel=paint('Cold rolled edge',0x8899a0,.37,.61);
  const railRust=paint('Old red oxide web',0x8a452b,.72,.32);
  const railBase=paint('Rolled foot scale',0x633d30,.68,.36);
  const chair=paint('Blacked cast steel chair',0x465559,.54,.55);
  const rim=paint('Worn bearing faces',0x778684,.44,.54);
  const oil=paint('Oiled threads',0x393936,.52,.52);
  const heads=paint('Hammered spike heads',0x8a7660,.49,.57);
  const plate=paint('Joint bar patina',0x80553e,.48,.44);
  // Rail section is defined in (transverse offset, height).
  // The face at each listed point continues to the following point.
  const profile=[
    [-.070,.094,railBase],[.070,.094,railBase],[.070,.103,railRust],
    [.019,.112,railRust],[.011,.118,railRust],[.011,.151,railBase],
    [.027,.158,railRust],[.0325,.163,steel],[.0325,.193,steel],
    [.026,.199,crown],[.016,.200,crown],[-.016,.200,crown],
    [-.026,.199,steel],[-.0325,.193,steel],[-.0325,.163,railRust],
    [-.027,.158,railBase],[-.011,.151,railRust],[-.011,.118,railRust],
    [-.019,.112,railRust],[-.070,.103,railBase]
  ];
  const triangles=THREE.ShapeUtils.triangulateShape(profile.map(p=>new THREE.Vector2(p[0],p[1])),[]);
  function rail(start,end,z) {
    const pt=(x,i)=>[x,profile[i][1],z+profile[i][0]];
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length;
      facet(profile[i][2],[...pt(start,i),...pt(end,i),...pt(end,j),...pt(start,i),...pt(end,j),...pt(start,j)]);
    }
    const caps=[];
    for(const [a,b,c] of triangles) caps.push(...pt(start,a),...pt(start,b),...pt(start,c),...pt(end,a),...pt(end,c),...pt(end,b));
    facet(railBase,caps);
  }
  const cast=paint('Bottle green structural paint',0x245b5a,.43,.32);
  const flange=paint('Scuffed flange lips',0x458078,.51,.33);
  const shadow=paint('Recessed iron web',0x1e474b,.63,.27);
  const strap=paint('Brushed strap iron',0x46525a,.36,.61);
  const bright=paint('Silvered nut flats',0xb4b9ac,.36,.63);
  const brass=paint('Aged bronze',0xc48a3e,.32,.56);
  const beamRed=paint('Vermilion headstock',0xb83a24,.55,.15);
  const edgeRed=paint('Faded paint',0xd95831,.6,.11);
  const endRed=paint('Dark oxide primer',0x822c21,.69,.12);
  const ivory=paint('Cream distance markings',0xf0deb6,.55,.12);
  const pad=paint('Buffing steel',0x555f66,.39,.68);
  const rub=paint('Greased face',0x818584,.43,.59);
  const coil=paint('Tempered spring steel',0x536772,.33,.65);
  const glass=paint('Red signal glass',0xe13824,.21,.27);

  function axial(m,x,y,z,length,r,n=16){
    rod(m,[x-length*.5,y,z],[x+length*.5,y,z],r,n);
  }
  // Rivets are upset on both faces of the gusset.
  function rivet(x,y,z,s,r=.021) {
    rod(strap,[x,y,z-.004*s],[x,y,z+.011*s],r*1.23,8);
    rod(rim,[x,y,z+.009*s],[x,y,z+.023*s],r,8);
  }
  function gusset(poly,z,s,bolts) {
    const outline=new THREE.Shape(poly.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(outline,{depth:.025,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1});
    place(g,cast,0,0,z-.0125);
    for(const [x,y] of bolts) rivet(x,y,z+.014*s,s);
  }
  function girder(a,b,z,h){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    const point=(p,k)=>[p[0]-k*dy/len,p[1]+k*dx/len,z];
    beam(shadow,point(a,0),point(b,0),h,.076);
    for(const s of [-1,1]){
      beam(cast,point(a,h*.46*s),point(b,h*.46*s),.037,.168,.007);
      beam(flange,point(a,(h*.46+.018)*s),point(b,(h*.46+.018)*s),.009,.153);
    }
  }

  // Standard rail seats and the longer chairs at the end of the siding.
  for(let i=0;i<6;i++){
    const x=(i-2.5)*2/3;
    sleeper(i,x,-1.31+.046*random(),1.31-.034*random(),i<4 ? .31:.278);
    for(const s of [-1,1]){
      const z=s*.75;
      box(chair,x,.086,z,i<4 ? .252:.212,.016,.348,.006);
      for(const k of [-1,1]){
        box(rim,x,.106,z+k*.08,.166,.026,.024);
        for(const j of [-1,1]){
          const u=x+j*.067,v=z+k*.104;
          box(plate,u,.112,v,.053,.038,.077);
          post(heads,u,.137,v,.026,.025,6);
        }
      }
    }
  }
  for(const s of [-1,1]){
    const z=s*.75;
    rail(-2,2,z);
    // Longitudinal sole and bolted dog clamps around the rail.
    girder([-1.846,.262],[.819,.262],z,.106);
    for(const x of [-1.694,-1.301,.256,.657]){
      for(const k of [-1,1]){
        const v=z+k*.071;
        box(strap,x,.214,v,.202,.138,.052,.011);
        box(rim,x,.152,z+k*.057,.2,.04,.069);
        for(const d of [-.058,.058]) {
          rod(oil,[x+d,.225,v],[x+d,.225,v+k*.047],.027,8);
          rod(heads,[x+d,.225,v+.044*k],[x+d,.225,v+.058*k],.018,6);
        }
      }
    }
    girder([-1.631,.288],[.064,1.235],z,.191);
    girder([.63,.292],[.106,1.201],z,.164);
    beam(cast,[-.718,.29,z],[-.718,.814,z],.104,.101,.012);
    for(const k of [-1,1]){
      const v=z+.094*k;
      gusset([[-1.821,.206],[-1.249,.206],[-1.239,.386],[-1.522,.531],[-1.821,.341]],
        v,k,[[-1.739,.288],[-1.547,.288],[-1.362,.288],[-1.524,.416],[-1.359,.412]]);
      gusset([[.331,.214],[.797,.214],[.797,.321],[.566,.585],[.369,.49]],
        v,k,[[.433,.291],[.572,.29],[.719,.289],[.499,.461],[.605,.442]]);
      gusset([[-.323,.947],[-.22,.891],[.318,.892],[.351,1.042],[.188,1.341],[-.116,1.341]],
        v,k,[[-.217,.989],[-.072,1.062],[.071,1.052],[.217,.992],[.159,1.217],[-.046,1.246]]);
      for(const [x,y] of [[-.718,.357],[-.718,.733]]) rivet(x,y,z+.051*k,k);
    }
  }
  // Cross-braced rear and front ties keep the trusses upright.
  box(cast,-1.576,.303,0,.164,.132,1.524,.018);
  box(cast,.595,.318,0,.143,.12,1.506,.011);
  box(shadow,-.029,1.138,0,.178,.223,2.276,.015);
  for(const side of [-1,1]){
    rod(strap,[-1.586,.293,.677*side],[-.084,1.147,-.683*side],.038,10);
    rod(rim,[-1.574,.309,.661*side],[-1.368,.423,.476*side],.056,10);
    post(steel,-1.573,.399,.493*side,.043,.064,6);
    post(steel,.58,.399,.493*side,.043,.064,6);
  }
  rod(brass,[-.912,.687,0],[-.756,.777,0],.077,10);

  // Painted oak crosshead in retaining bands with brushed and chipped paint.
  const h=1.234;
  box(beamRed,.182,h,0,.283,.394,2.738,.024);
  box(edgeRed,.18,h+.19,0,.265,.019,2.698,.008);
  box(endRed,.18,h-.18,0,.27,.04,2.717,.012);
  box(ivory,.325,h,0,.012,.129,.943,.005);
  box(ivory,.041,h,0,.013,.129,.926,.004);
  for(let i=0;i<26;i++){
    const y=h+(random()-.5)*.318,z=(random()-.5)*2.31;
    const a=Math.abs(y-h)<.065&&Math.abs(z)<.471 ? .3314 : .3242;
    facet(i%2?edgeRed:endRed,[a,y,z,a,y+.002+.005*random(),z+.041,a,y+.004,z+.118]);
  }
  for(const s of [-1,1]){
    const z=s*1.216;
    box(ivory,.181,h,s*1.273,.29,.399,.183,.016);
    box(strap,.18,h,z,.317,.422,.081,.009);
    box(cast,.18,h,s*1.357,.303,.41,.048,.014);
    for(const y of [h-.122,h+.122]){
      axial(oil,.35,y,z,.029,.033,10);
      axial(bright,.369,y,z,.027,.022,6);
      axial(rim,.012,y,z,.036,.026,8);
      axial(plate,.347,y,s*.456,.034,.031,8);
      axial(bright,.366,y,s*.456,.017,.021,6);
    }
    box(strap,.052,h,s*.464,.065,.394,.083,.009);
  }

  // Twin sprung plungers. A turned profile gives the pad a shallow convex face.
  const discProfile=[[0,.841],[.092,.841],[.109,.86],[.221,.868],[.24,.88],
                     [.249,.907],[.244,.929],[.23,.942],[.193,.947],[.114,.955],[0,.959]];
  for(const s of [-1,1]){
    const z=s*.875;
    box(strap,.36,h,z,.092,.357,.423,.027);
    box(cast,.416,h,z,.052,.313,.372,.021);
    for(const k of [-1,1]) for(const j of [-1,1]){
      axial(oil,.447,h+j*.126,z+k*.155,.021,.033,8);
      axial(bright,.465,h+j*.126,z+k*.155,.026,.024,6);
    }
    axial(shadow,.462,h,z,.059,.156,20);
    axial(steel,.64,h,z,.352,.069,20);
    axial(brass,.496,h,z,.035,.132,20);
    axial(brass,.797,h,z,.032,.139,20);
    const spiral=[];
    for(let j=0;j<=64;j++){
      const theta=tau*j/16;
      spiral.push(V(.524+.253*j/64,h+.102*Math.cos(theta),z+.102*Math.sin(theta)));
    }
    const path=new THREE.CatmullRomCurve3(spiral);
    place(new THREE.TubeGeometry(path,72,.023,8,false),coil);
    for(const p of [spiral[0],spiral.at(-1)]) place(new THREE.SphereGeometry(.023,8,5),coil,p.x,p.y,p.z);
    axial(chair,.827,h,z,.055,.157,20);
    for(const [m,a,b] of [[strap,0,5],[steel,5,7],[pad,7,8],[rub,8,10]]){
      const points=discProfile.slice(a,b+1).map(([r,x])=>new THREE.Vector2(r,x));
      const g=new THREE.LatheGeometry(points,32);
      // At either centre the grid collapses to a fan, with one triangle per sector.
      if(a===0 || b===10){
        const idx=g.index.array, pos=g.attributes.position, fan=[];
        const axis=i=>pos.getX(i)===0 && pos.getZ(i)===0 ? 1 : 0;
        for(let j=0;j<idx.length;j+=3){
          const i=idx[j],k=idx[j+1],l=idx[j+2];
          if(axis(i)+axis(k)+axis(l)<2) fan.push(i,k,l);
        }
        g.setIndex(fan);
      }
      g.rotateZ(-pi*.5);
      place(g,m,0,h,z);
    }
  }
  // A railway oil lamp in a slotted socket, with a red bull's-eye lens and a wire bail.
  box(strap,.177,1.451,0,.266,.053,.373,.009);
  post(brass,.177,1.494,0,.12,.057,12);
  box(shadow,.177,1.649,0,.233,.277,.242,.023);
  box(cast,.177,1.768,0,.273,.048,.288,.013);
  for(const s of [-1,1]){
    axial(strap,.177+.117*s,1.645,0,.066,.121,20);
    axial(brass,.177+.158*s,1.645,0,.038,.105,24);
    const g=new THREE.SphereGeometry(.091,20,10);
    g.scale(.327,1,1);
    place(g,glass,.177+.174*s,1.645,0);
    post(rim,.178,1.461,s*.153,.016,.043,6);
    rod(brass,[.177,1.706,s*.111],[.177,1.706,s*.155],.022,8);
    rod(strap,[.177,1.706,s*.149],[.177,1.859,s*.149],.011,8);
  }
  place(new THREE.CylinderGeometry(.067,.152,.064,12),strap,.177,1.816,0);
  post(shadow,.177,1.864,0,.073,.055,12);
  post(brass,.177,1.898,0,.086,.018,12);
  const bail=[];
  for(let j=0;j<=12;j++) bail.push(V(.177,1.859+.149*Math.sin(pi*j/12),.149*Math.cos(pi*j/12)));
  place(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bail),16,.011,6,false),strap);
  return finish();
}
