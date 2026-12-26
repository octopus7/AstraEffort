import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi = Math.PI;
function finish(name,color,metalness=.12,roughness=.53) {
  return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
}

// Bake the fittings on each rigid part by material.
function assembly(name) {
  const bins=new Map();
  function place(g,mat,pos=[0,0,0],rotation=null) {
    if (rotation) g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]);
    g.translate(...pos);
    if (!bins.has(mat)) bins.set(mat,[]);
    bins.get(mat).push(g.index?g.toNonIndexed():g);
  }
  function slab(mat,x,y,z,w,h,d,r=.006,angle=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    place(g,mat,[x,y,z],angle?[0,0,angle]:null);
  }
  function disc(mat,x,y,z,r,d,segments=12) {
    place(new THREE.CylinderGeometry(r,r,d,segments),mat,[x,y,z],[pi/2,0,0]);
  }
  function group() {
    const result=new THREE.Group();
    result.name=name;
    for(const [material,geos] of bins) {
      const part=new THREE.Mesh(mergeGeometries(geos),material);
      part.name=material.name;
      result.add(part);
    }
    return result;
  }
  return {place,slab,disc,group};
}

// Indoor glazed partition bay, 4.0 m along X by 3.0 m tall. Sill center at
// (0,0,0); +Z is the hanging gear side. Both ends fit flush on the 1 m grid.
// Clear opening between jambs is 1.20 m wide, extending up to y=2.30.
export const view=[.35,.22,1];
const leafName=s=>s<0?'Left sliding leaf':'Right sliding leaf';

export function setState(root,active) {
  for (const s of [-1,1]) root.getObjectByName(leafName(s)).position.x=s*(active?.959:.333);
}

export function createProp(){
  const teal=finish('Deep teal partition paint',0x255052);
  const reed=finish('Polished teal bead',0x407273);
  const shade=finish('Dark glazed rebates',0x183237);
  const oak=finish('Fumed oak',0x92512e,.02,.57);
  const honey=finish('Varnished golden oak',0xc08648,.06,.4);
  const walnut=finish('Walnut field moulding',0x683b28,.02,.57);
  const brass=finish('Burnished brass fittings',0xd59c49,.72,.33);
  const aged=finish('Oxidised brass',0x956231,.55,.48);
  const steel=finish('Wrought iron rail',0x394853,.61,.47);
  const silver=finish('Bright steel wheel treads',0x98a3a0,.68,.31);
  const etched=finish('Acid etched opal borders',0xede3bf,.14,.55);
  const glass=finish('Clouded green glass',0xffffff,.17,.29);
  glass.vertexColors=true;
  const sun=finish('Amber leadlights',0xe1af60,.20,.29);
  const sides=[-1,1];

  function surround(a,m,x,y,z,w,h,lip,d,b=.003) {
    const u=w/2-b, v=h/2-b;
    const shape=new THREE.Shape().moveTo(-u,-v).lineTo(u,-v).lineTo(u,v).lineTo(-u,v).closePath();
    const p=u-lip+2*b, q=v-lip+2*b;
    shape.holes.push(new THREE.Path().moveTo(-p,-q).lineTo(-p,q).lineTo(p,q).lineTo(p,-q).closePath());
    a.place(new THREE.ExtrudeGeometry(shape,{
      depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:1,bevelEnabled:b>0
    }),m,[x,y,z-d/2+b]);
  }

  // Each pane has a milky gradient, a leaded amber lozenge and etched borders.
  function light(a,x,y,w,h,moving=false) {
    const base=new THREE.PlaneGeometry(w,h,4,6), colors=[];
    const uv=base.getAttribute('uv');
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      const shade=new THREE.Color(moving?0x719494:0x557e81).lerp(
        new THREE.Color(moving?0xe0e0bc:0xb9d0bf),.13+.87*v);
      shade.multiplyScalar(.88+.13*Math.sin(u*pi)+.05*Math.sin(7*v-3*u));
      colors.push(shade.r,shade.g,shade.b);
    }
    base.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const z0=moving?.015:.02;
    for(const face of sides){
      a.place(base.clone(),glass,[x,y,face*z0],[0,face<0?pi:0,0]);
      surround(a,moving?walnut:shade,x,y,face*(z0+.011),w+.012,h+.012,.036,.038,.006);
      surround(a,moving?honey:reed,x,y,face*(z0+.029),w+.015,h+.015,.017,.012,.003);
      surround(a,etched,x,y,face*(z0+.002),w-.124,h-.122,.006,.002,0);
      const yd=y+.235*h;
      a.slab(etched,x,yd,face*(z0+.003),w-.121,.007,.003,0);
      a.slab(etched,x,yd+.035,face*(z0+.003),w-.121,.006,.003,0);
      a.slab(aged,x,yd+.017,face*(z0+.006),.141,.141,.01,0,pi/4);
      a.slab(sun,x,yd+.017,face*(z0+.012),.12,.12,.008,.003,pi/4);
      a.slab(etched,x,yd+.017,face*(z0+.017),.052,.052,.003,0,pi/4);
    }
  }
  function panel(a,x,y,w,h,moving) {
    a.slab(moving?walnut:shade,x,y,0,w,h,.048,.005);
    for(const face of sides){
      const z=face*(moving?.029:.04);
      surround(a,moving?honey:reed,x,y,z,w+.016,h+.016,.041,.043,.007);
      a.slab(moving?oak:teal,x,y,z*.76,w-.108,h-.108,.046,.021);
      surround(a,moving?aged:reed,x,y,z*.76+face*.022,w-.163,h-.163,.009,.006,.0015);
    }
  }
  function screw(a,x,y,z,r=.012) {
    a.disc(brass,x,y,z,r,.012,10);
    a.slab(walnut,x,y,z+.0065,r*1.5,.003,.002,0,.64);
  }

  const bay=assembly('Fixed lights and sliding gear');
  for(const s of sides){
    const c=1.303*s;
    bay.slab(teal,1.927*s,1.45,0,.146,2.90,.187,.006);
    bay.slab(teal,.662*s,1.15,0,.124,2.3,.173,.005);
    bay.slab(teal,c,.13,0,.098+1.109,.26,.16,.007);
    bay.slab(teal,c,.934,0,1.176,.127,.158,.006);
    bay.slab(teal,c,2.25,0,1.18,.11,.152,.006);
    bay.slab(teal,1.289*s,1.20,0,.077,2.02,.139,.005);
    for(const x of [.9875*s,1.5905*s]){
      panel(bay,x,.564,.54,.623,false);
      light(bay,x,1.595,.54,1.207);
    }
    for(const face of sides){
      bay.slab(shade,1.30*s,.073,face*.088,1.40,.146,.034,.006);
      bay.slab(reed,1.30*s,.165,face*.092,1.40,.046,.038,.005);
      bay.slab(reed,1.30*s,.987,face*.088,1.40,.04,.046,.006);
      bay.slab(aged,1.30*s,.96,face*.083,1.393,.012,.019,.002);
      for(const x of [.663,1.928]){
        bay.slab(reed,s*x,1.64,face*.087,.074,1.205,.021,.006);
        bay.slab(aged,s*x,1.634,face*.099,.011,1.065,.005,0);
      }
    }
    // Gold and black stop blocks at the ends of the sliding travel.
    bay.slab(steel,1.326*s,2.464,.157,.082,.164,.156,.011);
    bay.slab(aged,1.308*s,2.51,.223,.057,.081,.06,.005);
    screw(bay,1.307*s,2.512,.258,.018);
  }
  // Continuous lintel, warm upper lights, and overhanging stepped cornice.
  bay.slab(teal,0,2.448,0,4,.296,.185,.006);
  bay.slab(shade,0,2.723,0,3.738,.282,.08,.005);
  for (let i=0;i<8;i++){
    const x=(i-3.5)*.459;
    bay.slab(sun,x,2.727,0,.422,.221,.102,.006);
    for(const face of sides) {
      surround(bay,aged,x,2.727,face*.054,.424,.221,.017,.019,.003);
      bay.slab(etched,x,2.728,face*.052,.309,.009,.003,0);
    }
  }
  bay.slab(reed,0,2.607,0,4,.051,.205,.005);
  bay.slab(teal,0,2.882,0,4,.088,.194,.005);
  bay.slab(aged,0,2.919,0,4,.018,.209,.003);
  bay.slab(reed,0,2.963,0,4,.074,.245,.007);
  bay.slab(aged,0,2.344,0,3.918,.019,.194,.003);
  bay.slab(steel,0,2.412,.179,2.69,.072,.041,.006);
  bay.slab(silver,0,2.446,.181,2.652,.017,.044,.003);
  bay.slab(aged,0,2.39,.201,2.646,.006,.003,0);
  for (const x of [-.634,0,.634]){
    bay.slab(steel,x,2.413,.124,.061,.087,.101,.006);
    screw(bay,x,2.412,.204,.014);
  }
  // A sill strip and roller guide run beneath both moving leaves.
  bay.slab(aged,0,.006,.178,2.704,.012,.111,.002);
  bay.slab(steel,0,.016,.178,2.594,.01,.022,.002);
  const root=new THREE.Group();
  root.name='Glazed oak sliding partition';
  root.add(bay.group());

  for(const s of sides){
    const a=assembly(leafName(s));
    const w=.662;
    for(const t of sides) a.slab(honey,.28*t,1.176,0,.102,2.314,.081,.006);
    a.slab(honey,0,.151,0,.486,.263,.081,.005);
    a.slab(honey,0,.945,0,.488,.138,.08,.004);
    a.slab(honey,0,2.25,0,.477,.165,.081,.005);
    panel(a,0,.574,.465,.608,true);
    light(a,0,1.59,.465,1.164,true);

    for(const face of sides){
      a.slab(aged,0,.128,.044*face,w-.048,.162,.012,.005);
      for(const x of [-.266,.266]){
        a.disc(brass,x,.127,.051*face,.015,.006,8);
      }
      a.slab(walnut,0,.99,.041*face,.462,.026,.012,.004);
      // Recessed finger pulls clear the fixed wall when the doors slide apart.
      const x=-s*.279;
      a.slab(aged,x,1.056,.043*face,.082,.294,.012,.005);
      a.slab(shade,x,1.056,.05*face,.049,.19,.007,.003);
      surround(a,brass,x,1.056,.055*face,.063,.206,.011,.016,.002);
      for(const y of [.934,1.177]) a.disc(brass,x,y,.053*face,.01,.012,10);
    }
    // Twin wheel straps project forward of the track. The wheel tread runs
    // against the steel rail while its large flange retains each leaf.
    for(const x of [-.219,.219]){
      a.slab(steel,x,2.355,.066,.065,.354,.034,.009);
      a.slab(steel,x,2.257,.049,.105,.14,.032,.009);
      for (const y of [2.218,2.299]) screw(a,x,y,.086,.013);
      a.disc(silver,x,2.515,.007,.061,.039,24);
      a.disc(steel,x,2.515,.036,.071,.022,24);
      a.disc(aged,x,2.515,.051,.05,.016,20);
      a.disc(brass,x,2.515,.081,.031,.019,16);
      a.disc(steel,x,2.515,.094,.017,.015,6);
    }
    const leaf=a.group();
    leaf.position.z=.178;
    root.add(leaf);
  }
  setState(root,false);
  return root;
}
