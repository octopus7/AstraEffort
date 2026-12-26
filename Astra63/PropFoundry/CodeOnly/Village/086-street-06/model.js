import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.55, .53, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Harbour exchange • twelve pin telegraph pole';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0), batches=new Map();
  function finish(name,color,roughness=.7,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const cedar=finish('Honey red cedar',0xad6033), sap=finish('Sunlit cedar',0xc57842);
  const umber=finish('Heartwood',0x945031), grain=finish('Dry checks',0x683b28);
  const blush=finish('Split fibre',0xd48c50), tar=finish('Creosoted foot',0x513b32,.76);
  const steel=finish('Blued wrought iron',0x304755,.48,.65);
  const edge=finish('Galvanised edges',0x778589,.41,.72);
  const teal=finish('Black green enamel',0x215052,.41,.38);
  const copper=finish('Brown bronze bolts',0xc68645,.38,.72);
  const ruby=finish('Red lead paint',0xaa3e25,.58,.12);
  const cream=finish('Ivory paint',0xe6c594,.6);
  const glass=finish('Sea green glass',0x56b7a2,.17,.22);
  const aqua=finish('Bottle glass rims',0x227569,.21,.27);
  const porcelain=finish('Glazed pale stoneware',0xffebbe,.24,.07);
  const shadow=finish('Insulator groove',0x394444,.46,.4);

  function add(geo,mat,x=0,y=0,z=0,q=null) {
    if(q) geo.applyQuaternion(q);
    geo.translate(x,y,z);
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(geo.index?geo.toNonIndexed():geo);
  }
  function box(m,x,y,z,w,h,d,r=.006) {
    add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  function cyl(m,x,y,z,r,h,n=16,rb=r) {
    add(new THREE.CylinderGeometry(r,rb,h,n),m,x,y,z);
  }
  function beam(m,a,b,w,d) {
    const u=V(...a), v=V(...b), p=u.clone().lerp(v,.5);
    const g=d?new RoundedBoxGeometry(w,u.distanceTo(v),d,1,.006)
             :new THREE.CylinderGeometry(w,w,u.distanceTo(v),10);
    add(g,m,...p.toArray(),new THREE.Quaternion().setFromUnitVectors(Y,v.sub(u).normalize()));
  }
  function revolve(m,x,y,z,profile,n=16) {
    add(new THREE.LatheGeometry(profile.map(([r,t])=>new THREE.Vector2(r,t)),n),m,x,y,z);
  }
  function slice(m,p,q,r) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute([...p,...q,...r],3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1],2));
    geo.computeVertexNormals();
    add(geo,m);
  }

  // A slowly tapering peeled trunk. Streaks follow its actual polygon faces.
  const radius=y=>.198-.0118*y;
  const N=22;
  function point(i,y,t,offset=0) {
    const a=2*Math.PI*i/N,b=a+2*Math.PI/N,r=radius(y)+offset;
    return [r*((1-t)*Math.sin(a)+t*Math.sin(b)),y,r*((1-t)*Math.cos(a)+t*Math.cos(b))];
  }
  for(let i=0;i<N;i++) {
    const m=[cedar,sap,cedar,umber,cedar,sap,cedar][i%7];
    const a=point(i,.01,0),b=point(i,.01,1),c=point(i,6.56,1),d=point(i,6.56,0);
    slice(m,a,b,c);slice(m,c,d,a);
    for(let k=1;k<=7;k++) {
      const y=.98+.705*k+Math.sin(i*11+k)*.26;
      const u=.47+.27*Math.cos(43*i+13*k), len=.25+.16*Math.sin(i+k*7);
      const pt=(dy,du)=>point(i,y+dy,u+du,.001);
      const stain=k%3===0?blush:grain;
      slice(stain,pt(-len,-.1),pt(.02,.06),pt(len*.6,.09));
      slice(stain,pt(-len,-.1),pt(len*.6,.09),pt(0,-.06));
    }
  }
  cyl(tar,0,.425,0,.193,.85,N,.208);
  cyl(ruby,0,1.035,0,.190,.36,N,.195);
  for(const y of [.91,1.16])cyl(cream,0,y,0,radius(y)+.009,.045,N);
  function strap(y,w=.103) {
    const r=radius(y)+.021;
    cyl(steel,0,y,0,r,w,22);
    for(const s of [-1,1])cyl(edge,0,y+s*(w/2-.008),0,r+.003,.015,22);
    box(teal,.008,y,r,.088,w,.042);
    beam(copper,[.008,y,r+.019],[.008,y,r+.046],.024);
  }
  [.16,.801,1.279,4.19,5.38,6.48].forEach(y=>strap(y));
  // Forged alternating climb steps, buried tang and raised stop at the toe.
  for(let k=0;k<7;k++){
    const y=1.61+k*.36,s=k%2?1:-1,x=s*(radius(y)-.004);
    box(steel,x,y,.006,.047,.169,.097,.009);
    beam(edge,[x,y-.03,0],[x+s*.25,y+.01,0],.024);
    beam(steel,[x+s*.235,y,.0],[x+s*.25,y+.073,0],.026);
    for(const dy of [.054,-.064])beam(copper,[x,y+dy,0],[x+s*.036,y+dy,0],.015);
  }

  function pin(x,y,z,clay) {
    cyl(steel,x,y+.052,z,.038,.135,10);
    cyl(edge,x,y+.016,z,.069,.027,12);
    const body=clay?porcelain:glass;
    // Bell skirt, wire saddle and flattened crown.
    revolve(body,x,y,z,[
      [.032,.116],[.074,.087],[.099,.087],[.108,.097],[.107,.115],
      [.085,.137],[.077,.172],[.08,.181],[.101,.187],[.100,.204],
      [.073,.217],[.065,.238],[.067,.253],[.078,.261],[.078,.276],
      [.059,.305],[.033,.316],[.001,.316]
    ],16);
    cyl(clay?cream:aqua,x,y+.105,z,.109,.014,16);
    cyl(shadow,x,y+.238,z,.069,.021,16);
  }
  function arm(y,w,head) {
    const z=.198;
    box(head?sap:cedar,0,y,z,w,.208,.172,.015);
    for(const s of [-1,1]) {
      for(let j=0;j<7;j++){
        const x=s*(.23+j*.157),py=y+.063*Math.sin(j*8+y),pz=z+.087;
        slice(j%3?grain:blush,[x-.141,py,pz],[x+.135,py+.005,pz],[x,py+.012,pz]);
      }
      // Squared iron shoes, cottered brace and a through-bolt at either end.
      box(teal,s*(w/2-.098),y,z,.075,.22,.183);
      box(umber,s*(w/2-.004),y,z,.017,.19,.15,.004);
      const outer=s*w*.328;
      beam(steel,[s*.028,y-.679,.167],[outer,y-.044,.26],.075,.034);
      beam(edge,[s*.03,y-.676,.186],[outer,y-.047,.279],.021,.014);
      box(steel,outer,y-.015,z+.097,.127,.154,.027);
      for(const x of [outer,s*(w/2-.098)]){
        beam(copper,[x,y-.012,z+.09],[x,y-.012,z+.129],.035);
        beam(steel,[x,y-.012,z-.082],[x,y-.012,z-.115],.034);
      }
    }
    box(teal,0,y,z+.096,.265,.249,.044,.015);
    box(steel,0,y,-.129,.181,.26,.062,.013);
    box(teal,0,y-.678,.174,.18,.203,.049,.016);
    for(const t of [-1,1]) {
      beam(edge,[0,y+t*.061,-.178],[0,y+t*.061,.331],.042);
      beam(copper,[0,y+t*.061,.327],[0,y+t*.061,.357],.032);
    }
    beam(copper,[0,y-.679,.185],[0,y-.679,.226],.039);
    const spacing=(w/2-.245)/3;
    for(const s of [-1,1])for(let k=1;k<=3;k++) {
      pin(s*spacing*k,y+.103,z,head?k===3:k!==3);
    }
  }
  arm(4.89,3.06,false);
  arm(6.057,2.66,true);
  revolve(teal,0,6.535,0,[[.001,0],[.158,0],[.166,.018],[.16,.065],[.077,.16],[.001,.195]],22);
  cyl(edge,0,6.574,0,.166,.027,22);
  cyl(copper,0,6.719,0,.041,.05,8,.055);
  for(const [mat,geos] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
