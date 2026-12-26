import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const Y=vec(0,1,0), Z=vec(0,0,1);
const alongZ=new THREE.Quaternion().setFromAxisAngle(vec(1,0,0),Math.PI/2);

function workshop(name) {
  const root=new THREE.Group();
  root.name=name;
  const batches=new Map();
  function surface(name,color,metalness=.48,roughness=.52){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
  }
  function add(m,g,p,q=null,tint=1,parent=root){
    if(g.index)g=g.toNonIndexed();
    if(!g.attributes.normal)g.computeVertexNormals();
    if(q)g.applyQuaternion(q);
    g.translate(...p);
    const v=g.attributes.position,n=g.attributes.normal,c=[];
    for(let i=0;i<v.count;i++){
      const x=v.getX(i), y=v.getY(i), z=v.getZ(i);
      const cloud=Math.sin(17*y+3*x+13*z)*Math.cos(19*x-9*y+5*z);
      const age=Math.sin(x*93+5*y-26*z)*Math.cos(17*y+z*69);
      const f=tint*(.965+.074*cloud+.044*age+.096*n.getY(i));
      c.push(f*(1+.027*age),f,f*(1-.021*age));
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    if(!batches.has(parent))batches.set(parent,new Map());
    const materials=batches.get(parent);
    if(!materials.has(m))materials.set(m,[]);
    materials.get(m).push(g);
  }
  function block(m,p,size,r=.003,q=null,parent=root){
    add(m,new RoundedBoxGeometry(...size,1,r),p,q,1,parent);
  }
  function rod(m,start,end,r,count=12,r2=r,parent=root){
    const a=vec(...start), b=vec(...end), d=b.clone().sub(a);
    const q=new THREE.Quaternion().setFromUnitVectors(Y,d.clone().normalize());
    add(m,new THREE.CylinderGeometry(r2,r,d.length(),count),[...a.lerp(b,.5)],q,1,parent);
  }
  // Build hollow fittings as revolved sections. Arc length gives V its proper
  // proportions across the bead, the fillet and the straight part of the collar.
  function turned(m,p,profile,count=32,q=null,tint=1,parent=root) {
    const curve=profile.map(([r,y])=>new THREE.Vector2(r,y));
    const geo=new THREE.LatheGeometry(curve,count);
    const v=geo.attributes.uv, acc=[0];
    for(let i=1;i<curve.length;i++)acc.push(acc[i-1]+curve[i].distanceTo(curve[i-1]));
    for(let i=0;i<v.count;i++)v.setY(i,acc[i%curve.length]/acc[acc.length-1]);
    add(m,geo,p,q,tint,parent);
  }
  function finish(){
    for(const [group,materials] of batches)for(const [mat,list] of materials){
      const mesh=new THREE.Mesh(mergeGeometries(list),mat);
      mesh.name=mat.name;
      group.add(mesh);
    }
    return root;
  }
  return {root,surface,add,rod,block,turned,finish};
}

export const view=[.343,.527,1];

// Vertical cast-iron rain pipe. A one-metre repeat fits either three- or
// four-metre storeys. Stack open ends at y=0 and y=1 on the XZ origin.
// Barrel OD .120 m, bore .102 m. Mounting pads seat against the wall z=-.125.
export function createProp(){
  const {surface,add,rod,block,turned,finish}=workshop('Quayside rainwater downpipe');
  const enamel=surface('Deep teal iron enamel',0x255052,.39,.45),
        light=surface('Polished high spots on enamel',0x49817e,.48,.48),
        inner=surface('Oxidised cast iron bore',0x233438,.36,.78),
        iron=surface('Forged blue iron stays',0x30434a,.59,.58),
        copper=surface('Annealed copper strapping',0xb46039,.62,.48),
        old=surface('Dark red weathered copper',0x803c2b,.49,.57),
        bronze=surface('Worn gunmetal fasteners',0xd39851,.66,.39),
        green=surface('Verdigris runoff',0x528875,.37,.66);
  const sides=[-1,1];
  const band=(mat,y,list,n=36)=>turned(mat,[0,y,0],list,n);
  // An unbroken wet bore with a turned-under lip, no cap at either end.
  const barrel=[[.051,0],[.058,0],[.06,.002]];
  for(let i=1;i<=24;i++)barrel.push([.06,i*.036]);
  barrel.push([.06,.952],[.061,.993],[.059,1],[.051,1]);
  band(enamel,0,barrel);
  band(inner,0,[[.051,1],[.051,.992],[.051,.91],[.051,.75],[.051,.25],[.051,.007],[.051,0]]);
  band(light,.037,[[.059,-.008],[.061,-.006],[.063,-.003],[.063,.003],[.061,.006],[.059,.008]]);
  // Heavy socket with a belled shoulder, double rolled lip and caulk joint.
  band(enamel,0,[[.059,.85],[.063,.853],[.065,.864],[.065,.87],
    [.069,.881],[.076,.89],[.078,.897],[.078,.961],[.079,.966],
    [.082,.971],[.082,.984],[.079,.988],[.066,.989],[.061,.993],[.059,.994]]);
  band(light,0,[[.074,.887],[.079,.889],[.08,.892],[.08,.898],[.078,.9],[.077,.901]]);
  band(copper,0,[[.077,.933],[.079,.936],[.08,.94],[.08,.957],[.078,.96],[.077,.961]]);
  band(bronze,0,[[.079,.942],[.081,.944],[.081,.948],[.079,.95]]);
  band(iron,0,[[.06,.991],[.065,.991],[.065,.997],[.063,.999],[.059,.999]]);
  band(light,0,[[.081,.976],[.083,.978],[.083,.983],[.081,.986],[.079,.987]]);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const ring=(r,h)=>[r*Math.sin(a),h,r*Math.cos(a)];
    rod(bronze,ring(.078,.946),ring(.083,.946),.0047,8,.0038);
  }

  // Each ear has two split-band lugs, a clearance pad and a masonry coach bolt.
  function hanger(y,ornate){
    const wing=new THREE.Shape();
    wing.moveTo(0,.069);
    wing.bezierCurveTo(.032,.068,.027,.035,.071,.035);
    wing.lineTo(.119,.035);
    wing.bezierCurveTo(.139,.035,.156,.021,.156,0);
    wing.bezierCurveTo(.156,-.021,.139,-.035,.119,-.035);
    wing.lineTo(.071,-.035);
    wing.bezierCurveTo(.027,-.035,.032,-.069,0,-.069);
    wing.bezierCurveTo(-.032,-.069,-.027,-.035,-.071,-.035);
    wing.lineTo(-.119,-.035);
    wing.bezierCurveTo(-.139,-.035,-.156,-.021,-.156,0);
    wing.bezierCurveTo(-.156,.021,-.139,.035,-.119,.035);
    wing.lineTo(-.071,.035);
    wing.bezierCurveTo(-.027,.035,-.032,.069,0,.069);
    const wall=new THREE.ExtrudeGeometry(wing,{depth:.012,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:6});
    add(iron,wall,[0,y,-.122]);
    block(enamel,[0,y,-.083],[.08,.091,.06],.008);
    for(const s of sides){
      const x=s*.122;
      rod(light,[x,y,-.108],[x,y,-.099],.027,16,.024);
      rod(bronze,[x,y,-.102],[x,y,-.087],.018,6,.016);
      rod(iron,[x,y,-.088],[x,y,-.083],.009,10,.008);
      // Pinch bolt, with bolt thread ends showing beyond the nut.
      const k=s*.084;
      for(const t of sides){
        block(ornate?old:iron,[s*.078,y,t*.012],[.048,.047,.016],.004);
        rod(bronze,[k,y,t*.019],[k,y,t*.024],.015,12);
        rod(iron,[k,y,t*.023],[k,y,t*.034],.012,6,.011);
      }
      rod(bronze,[k,y,-.042],[k,y,.036],.0066,10);
    }
    band(inner,y,[[.059,-.032],[.063,-.031],[.064,-.029],[.064,.029],[.063,.031],[.059,.032]]);
    band(ornate?copper:iron,y,[[.063,-.026],[.067,-.026],[.07,-.022],[.07,.022],[.067,.026],[.063,.026]]);
    for(const t of sides)band(ornate?bronze:light,y+t*.018,[[.069,-.004],[.071,-.003],[.071,.003],[.069,.004]]);
    if(!ornate)band(copper,y,[[.069,-.009],[.071,-.008],[.071,.008],[.069,.009]]);
    for(const s of sides){
      rod(ornate?old:iron,[.026*s,y,-.087],[.074*s,y,-.016],.014,8);
      rod(bronze,[.046*s,y,.05],[.05*s,y,.055],.0064,8,.0053);
    }
  }
  hanger(.763,true);
  hanger(.172,false);
  // Straight drag seams from the casting mould and thin rain marks below collars.
  for(const s of sides)rod(enamel,[s*.059,.044,0],[s*.059,.86,0],.003,7);
  for(const [a,y,h,w] of [[.28,.73,.106,.004],[.43,.731,.051,.0028],[-.9,.731,.071,.0024],
                           [1.93,.732,.13,.003],[-2.76,.141,.034,.003],[2.58,.732,.05,.0034],
                           [-.41,.141,.06,.0026],[.846,.14,.023,.003]]){
    const x=.05991*Math.sin(a),z=.05991*Math.cos(a);
    rod(green,[x,y-h,z],[x,y,z],.00026,6,w*.58);
  }
  return finish();
}
