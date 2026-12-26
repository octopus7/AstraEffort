import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const pi = Math.PI, tau = 2*pi, {cos, sin} = Math;
const v = (x,y,z)=>new THREE.Vector3(x,y,z);
export const view=[0.54,0.318,1];
export function createProp(){
  const root = new THREE.Group();
  const mat = (name,color,metalness=.35,roughness=.45,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  function add(g,m,p=[0,0,0],parent=root){
    const o = g ? new THREE.Mesh(g,m) : new THREE.Group();
    if(p.length)o.position.set(...p);
    parent.add(o);return o;
  }
  const group=(p,parent)=>add(null,null,p,parent);
  function block(m,p,w,h,d,r=0,parent){
    return add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,p,parent);
  }
  function turn(m,profile,p,n=40,parent){
    return add(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),n),m,p,parent);
  }
  function rod(m,a,b,r,n=16,parent,r2=r){
    const off=v(...b).sub(v(...a)), pos=v(...a).addScaledVector(off,.5);
    const obj=add(new THREE.CylinderGeometry(r2,r,off.length(),n),m,pos.toArray(),parent);
    obj.quaternion.setFromUnitVectors(v(0,1,0),off.normalize());return obj;
  }
  function disk(m,p,r,h,n=32,parent,axis='y'){
    const o=add(new THREE.CylinderGeometry(r,r,h,n),m,p,parent);
    if(axis==='z')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.z=pi/2;
    return o;
  }
  function ring(m,p,r,t,n=32,parent,axis='y',sides=6){
    const o=add(new THREE.TorusGeometry(r,t,sides,n),m,p,parent);
    if(axis==='y')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.y=pi/2;
    return o;
  }
  function ball(m,p,r,n=12,parent){
    return add(new THREE.SphereGeometry(r,n,Math.ceil(n*.6)),m,p,parent);
  }
  function pipe(m,path,r,parent,segs=24,sides=10){
    const c=new THREE.CatmullRomCurve3(path.map(p=>v(...p)));
    return add(new THREE.TubeGeometry(c,segs,r,sides,false),m,[0,0,0],parent);
  }
  function radial(count,fn,start=0){
    for(let i=0;i<count;i++){
      const a=i*tau/count+start;fn(sin(a),cos(a),a,i);
    }
  }
  // Batch rigid pieces by finish after posing their local assemblies.
  function finish(){
    root.updateMatrixWorld(true);
    const batches=new Map();
    root.traverse(o=>{
      if(!o.isMesh||o.material.transparent)return;
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      g.applyMatrix4(o.matrixWorld);
      if(!batches.has(o.material))batches.set(o.material,[]);
      batches.get(o.material).push(g);
    });
    const out=new THREE.Group();
    for(const [m,gs] of batches){
      const geo=gs.length===1?gs[0]:mergeGeometries(gs);
      add(geo,m,[0,0,0],out).name=m.name;
    }
    root.traverse(o=>{
      if(o.isMesh&&o.material.transparent){
        add(o.geometry.applyMatrix4(o.matrixWorld),o.material,[0,0,0],out);
      }
    });
    return out;
  }

  const green=mat('Evergreen enamel',0x215650,.47,.37);
  const bevel=mat('Patinated green rims',0x498073,.51,.38);
  const black=mat('Blacklead iron',0x28383e,.55,.48);
  const gasket=mat('Rubber seats',0x322725,.09,.79);
  const brass=mat('Lacquered brass',0xebb760,.72,.30);
  const aged=mat('Aged gunmetal',0x986032,.65,.43);
  const copper=mat('Spun red copper',0xd0744a,.67,.33);
  const tin=mat('Tinned steel',0xc2c6b8,.67,.29);
  const red=mat('Red oxide enamel',0xab3627,.36,.33);
  const ivory=mat('Ivory enamel',0xf3dfac,.19,.34);
  const oak=mat('Oiled oak bottle skid',0xae6534,.11,.57);
  const bottleGreen=mat('Blown malachite glass',0x176246,.22,.13,{transparent:true,opacity:.72});
  const rim=mat('Heavy emerald glass',0x134736,.22,.21);
  const beer=mat('Dark ale',0x412309,.09,.28);
  const clear=mat('Pale bottle glass',0x5d9d76,.15,.21,{transparent:true,opacity:.68});
  // Cast pedestal and the annular track for the bottle lifters.
  turn(black,[[0,0],[.47,0],[.514,.024],[.515,.065],[.493,.086],[0,.086]],[],32);
  turn(green,[[.474,.077],[.486,.093],[.47,.133],[.383,.182],[.341,.237],
    [.325,.342],[.318,.544],[.338,.59],[.411,.64],[.427,.68],[0,.68]],[],40);
  ring(brass,[0,.151,0],.437,.011,36);
  ring(bevel,[0,.211,0],.367,.017,36);
  radial(8,(s,c,a,i)=>{
    const t=group([0,0,0]);t.rotation.y=a;
    if(i%2===0){
      block(black,[0,.042,.455],.246,.084,.277,.017,t);
      block(green,[0,.093,.448],.172,.067,.205,.018,t);
      for(const x of [-.087,.087])disk(brass,[x,.092,.558],.024,.029,6,t);
    }
    block(bevel,[0,.393,.326],.039,.369,.034,.009,t).rotation.x=-.119;
    disk(brass,[0,.406,.351],.019,.025,6,t,'z');
  },pi/8);
  disk(black,[0,.646,0],.448,.081,36);
  disk(aged,[0,.689,0],.486,.05,40);
  turn(green,[[.45,.688],[.578,.712],[.653,.736],[.663,.757],[.663,.81],[.641,.83],[0,.83]],[],48);
  ring(brass,[0,.766,0],.662,.009,48);
  ring(bevel,[0,.811,0],.647,.015,48);
  disk(black,[0,.834,0],.602,.024,44);
  disk(green,[0,.856,0],.394,.057,32);
  ring(brass,[0,.881,0],.366,.012,32);
  radial(24,(s,c)=>rod(brass,[.653*s,.79,.653*c],[.672*s,.79,.672*c],.012,6));
  turn(brass,[[.195,.872],[.201,.901],[.174,.936],[.13,.966],[.119,1.337],
    [.153,1.36],[.208,1.374],[.208,1.421]],[],28);
  disk(green,[0,1.135,0],.14,.279,28);
  for(const y of [1.012,1.259])ring(bevel,[0,y,0],.141,.011,28);

  // Shoulder, crown finish and punt are all part of the blown glass profile.
  function bottle(p,filled,parent,cap=false){
    const b=group(p,parent);
    turn(filled?bottleGreen:clear,[[.054,.003],[.06,.019],[.059,.194],[.057,.217],
      [.05,.235],[.033,.252],[.025,.269],[.021,.342],[.026,.345],[.026,.358],[.017,.36]],[],14,b);
    if(filled)turn(beer,[[.054,.012],[.054,.214],[.047,.231],
      [.022,.258],[.018,.301],[0,.301]],[],10,b);
    disk(rim,[0,.012,0],.058,.02,12,b);
    disk(rim,[0,.337,0],.026,.009,10,b);
    if(cap){
      disk(brass,[0,.357,0],.029,.021,12,b);
      disk(ivory,[0,.368,0],.023,.006,12,b);
    }
  }
  // Spring-supported indexing table. One saddle faces the unloading skid.
  radial(8,(s,c,a,i)=>{
    const head=group([0,0,0]);head.rotation.y=a;
    const z=.534;
    disk(aged,[0,.853,z],.09,.031,12,head);
    disk(tin,[0,.881,z],.047,.046,8,head);
    disk(brass,[0,.905,z],.092,.026,12,head);
    disk(gasket,[0,.919,z],.081,.012,12,head);
    if(i!==7)bottle([0,.925,z],i!==6,head);
    // Fixed backstop, bottle centring fork and the moving valve.
    disk(tin,[0,1.121,z-.11],.021,.542,10,head);
    disk(aged,[0,1.096,z-.11],.034,.078,8,head);
    for(const k of [-1,1]){
      rod(brass,[0,1.085,z-.11],[k*.072,1.085,z-.045],.011,7,head);
      rod(brass,[k*.072,1.085,z-.045],[k*.072,1.085,z+.005],.011,7,head);
    }
    block(green,[0,1.396,.48],.133,.047,.255,0,head);
    disk(brass,[0,1.356,z],.042,.107,10,head);
    disk(tin,[0,1.322,z],.048,.026,12,head);
    disk(gasket,[0,1.296,z],.036,.023,12,head);
    disk(aged,[0,1.435,z],.061,.061,8,head);
    disk(brass,[0,1.487,z],.038,.068,8,head);
    rod(aged,[0,1.486,.448],[0,1.486,.612],.019,9,head);
    rod(brass,[0,1.486,.606],[0,1.55,.652],.015,8,head);
    ball(red,[0,1.55,.652],.023,7,head);
  },-.183);

  // The dished header tank is filled through a swan-neck copper supply.
  disk(black,[0,1.397,0],.506,.04,40);
  turn(green,[[.451,1.385],[.538,1.398],[.57,1.416],[.572,1.455],[.526,1.469],[.46,1.477],[0,1.478]],[],48);
  ring(brass,[0,1.422,0],.568,.011,42);
  turn(copper,[[.389,1.454],[.431,1.466],[.462,1.505],[.478,1.548],[.478,1.686],
    [.461,1.725],[.409,1.758],[.299,1.803],[.188,1.838],[.103,1.854],[0,1.854]],[],48);
  ring(aged,[0,1.56,0],.477,.014,44);
  turn(green,[[.466,1.671],[.495,1.679],[.495,1.718],[.475,1.729],[.441,1.728]],[],44);
  ring(brass,[0,1.671,0],.485,.011,44);
  ring(brass,[0,1.723,0],.482,.01,44);
  radial(16,(s,c)=>rod(brass,[s*.489,1.699,c*.489],[s*.506,1.699,c*.506],.012,6));
  disk(aged,[0,1.863,0],.136,.051,24);
  disk(brass,[0,1.913,0],.089,.059,12);
  const fill=group([0,0,0]);fill.rotation.y=2.45;
  pipe(copper,[[0,1.925,0],[0,2.008,0],[0,2.096,.052],[0,2.132,.15],[0,2.135,.574],
    [0,2.099,.721],[0,2.009,.778],[0,1.82,.784],[0,.477,.784]],.057,fill,32,16);
  for(const y of [.529,1.197,1.866]){
    disk(aged,[0,y,.784],.077,.069,12,fill);
    disk(brass,[0,y,.784],.085,.04,10,fill);
  }
  disk(black,[0,.459,.784],.115,.052,18,fill);
  disk(gasket,[0,.425,.784],.041,.021,14,fill);
  block(green,[0,.563,.557],.126,.083,.468,.013,fill);
  disk(green,[0,.562,.784],.091,.087,14,fill);
  // Pressure gauge sits opposite the inlet bend.
  const meter=group([-.223,1.792,.187]);meter.rotation.y=.477;
  disk(brass,[0,.045,0],.037,.144,10,meter);
  disk(black,[0,.163,0],.113,.081,24,meter,'z');
  disk(ivory,[0,.163,.051],.102,.025,24,meter,'z');
  ring(brass,[0,.163,.063],.103,.014,24,meter,'z');
  for(let i=-5;i<=5;i++){
    const a=i*.48;
    block(i>3?red:black,[sin(a)*.077,.163+cos(a)*.077,.066],.006,.016,.005,0,meter).rotation.z=-a;
  }
  rod(red,[-.01,.148,.072],[.036,.209,.072],.007,6,meter,.003);
  disk(aged,[0,.163,.075],.013,.011,8,meter,'z');

  // Hand-cranked drive with a cast red web and a free-turning wood grip.
  const drive=group([0,.394,0]);drive.rotation.y=.78;
  block(green,[0,0,.321],.321,.289,.149,.038,drive);
  disk(black,[0,0,.413],.146,.181,24,drive,'z');
  disk(aged,[0,0,.518],.103,.141,16,drive,'z');
  disk(tin,[0,0,.634],.049,.207,14,drive,'z');
  ring(red,[0,0,.681],.236,.029,32,drive,'z',8);
  radial(5,(s,c)=>{
    rod(red,[0,0,.645],[.236*s,.236*c,.681],.034,9,drive,.024);
  });
  disk(red,[0,0,.679],.078,.116,16,drive,'z');
  disk(brass,[0,0,.746],.046,.062,6,drive,'z');
  disk(brass,[0,.236,.748],.027,.184,12,drive,'z');
  turn(oak,[[0,.092],[.03,.092],[.036,.117],[.03,.188],[.04,.245],[.033,.27],[0,.27]],[0,.236,.681],12,drive).rotation.x=pi/2;
  disk(brass,[0,.236,.954],.029,.013,12,drive,'z');
  const service=group([0,.398,0]);service.rotation.y=-.318;
  disk(black,[0,0,.334],.13,.068,24,service,'z');
  disk(bevel,[0,0,.369],.105,.03,24,service,'z');
  ring(aged,[0,0,.384],.09,.01,24,service,'z');
  disk(brass,[0,0,.393],.055,.035,6,service,'z');
  for(const k of [-1,1])disk(brass,[k*.112,0,.369],.014,.018,6,service,'z');

  // Short oak run-out skid and brass retaining rails for filled bottles.
  const run=group([-.45,0,.441]);
  block(black,[-.522,.847,0],1.036,.077,.253,.011,run);
  block(oak,[-.519,.901,0],1.037,.044,.218,.009,run);
  for(const k of [-1,1]){
    block(bevel,[-.522,.855,.123*k],1.056,.083,.035,.008,run);
    rod(brass,[-1.049,1.059,.096*k],[.017,1.059,.096*k],.013,9,run);
    for(const x of [-.993,-.484,-.063]){
      disk(aged,[x,.97,k*.096],.014,.19,8,run);
      disk(brass,[x,1.054,k*.096],.022,.046,9,run);
      disk(brass,[x,.856,k*.144],.021,.021,6,run,'z');
    }
  }
  block(green,[-.938,.458,0],.119,.735,.164,.016,run);
  block(black,[-.938,.029,0],.241,.058,.325,.012,run);
  block(bevel,[-.938,.089,0],.17,.081,.24,.013,run);
  block(bevel,[-.938,.784,0],.201,.059,.209,.012,run);
  rod(green,[-.938,.483,0],[-.51,.835,0],.041,8,run);
  rod(green,[-.39,.826,0],[.266,.496,-.236],.052,8,run);
  for(const x of [-.893,-.702,-.511,-.217])bottle([x,.923,0],true,run,true);
  // The auxiliary skid extends left of the rotary table.
  root.position.x=.397;
  return finish();
}
