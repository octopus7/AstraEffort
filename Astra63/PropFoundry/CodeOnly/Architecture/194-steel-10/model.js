import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.50, .94, 1];

// Riveted mill platform. 4 m along X (-2 to +2), 1.50 m outside width.
// Bottom flanges at Y=0, walking plane .24, guard crown 1.10 above deck.
// Through access at both ends and removable safety chain at the side opening.
export function createProp() {
  const root = new THREE.Group();
  root.name = 'Mill service platform | expanded steel and chain gate';
  const batch = new Map();
  function material(name, color, metalness, roughness) {
    const mat = new THREE.MeshStandardMaterial({name, color, metalness, roughness});
    batch.set(mat,[]);
    return mat;
  }
  const primer=material('Oxblood iron oxide primer',0x934637,.47,.55);
  const red=material('Sun faded steel angle edges',0xb85b3d,.45,.52);
  const sea=material('Marine green rail stanchions',0x275859,.44,.45);
  const trim=material('Rubbed teal protective angles',0x427876,.45,.43);
  const shadow=material('Dark phosphate on bearers',0x35484d,.58,.52);
  const wire=material('Expanded zinc coated steel',0x91a3a5,.68,.43);
  const wireB=material('Dulled underside of lath',0x697f87,.63,.49);
  const bright=material('Exposed steel and zinc',0xbec6bd,.73,.38);
  const enamel=material('Warm ivory grip enamel',0xf1d590,.22,.35);
  const copper=material('Oil stained gunmetal bronze',0xb47341,.67,.43);
  const nut=material('Yellow brass nuts and eyelets',0xe2ac5e,.71,.32);
  const v=(...a)=>new THREE.Vector3(...a);
  const up=v(0,1,0), X=v(1,0,0);
  const half=Math.PI/2;
  function put(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    g.deleteAttribute('uv');
    batch.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function bar(m,x,y,z,w,h,d,b=0) {
    put(b ? new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function rod(m,a,b,r,n=10,r2=r) {
    const d=b.clone().sub(a), c=a.clone().lerp(b,.5);
    const g=new THREE.CylinderGeometry(r2,r,d.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize()));
    put(g,m,c.x,c.y,c.z);
  }
  function head(m,x,y,z,normal=1,r=.017) {
    rod(m,v(x,y,z),v(x,y,z+normal*.012),r,6,.91*r);
  }
  function strap(m,a,b,h,d) {
    const e=b.clone().sub(a), c=a.clone().lerp(b,.5);
    const geom = new THREE.BoxGeometry(e.length(),h,d);
    geom.rotateY(-Math.atan2(e.z,e.x));
    put(geom,m,c.x,c.y,c.z);
  }

  // Rolled channels with individually riveted web stiffeners. The four
  // removable screens sit on a shoulder inside the angle, not on the rail.
  for (const s of [-1,1]) {
    bar(primer,0,.104,s*.686,4,.184,.028,.005);
    bar(red,0,.016,s*.688,4,.032,.124,.006);
    bar(red,0,.186,s*.688,4,.028,.124,.005);
    bar(shadow,0,.205,s*.644,4,.016,.1);
    bar(trim,0,.22,s*.696,4,.04,.108,.006);
    bar(bright,0,.237,s*.647,4,.006,.016);
    for(const x of [-1.90,-1,-.50,0,.50,1,1.90]){
      bar(primer,x,.102,s*.706,.112,.146,.022,.005);
      for(const h of [.059,.146]) head(copper,x,h,s*.717,s,.016);
    }
    for (const x of [-1.62,-1.32,-.765,-.242,.242,.765,1.32,1.62]) {
      head(shadow,x,.102,s*.7,s,.013);
    }
    for(let k=0;k<4;k++){
      const x=k-1.5;
      strap(shadow,v(x-.46,.065,-s*.631),v(x+.46,.065,s*.631),.047,.041);
    }
  }
  for (const x of [-1.966,-1,0,1,1.966]) {
    const sign=Math.sign(x),edge=Math.abs(x)>1.5;
    bar(primer,x,.109,0,.031,.172,1.364);
    bar(red,x,.03,0,edge?.068:.096,.026,1.327);
    bar(shadow,x,.198,0,edge?.068:.118,.029,1.336);
    bar(sea,x,.222,0,edge?.068:.058,.036,1.309,.005);
    bar(wire,x,.237,0,.025,.006,1.296);
    for(const s of [-1,1]) {
      for(const z of [.248,.593]) rod(copper,v(x,.24,s*z),v(x,.247,s*z),.015,6,.013);
      if(edge) for (const z of [.22,.565]) {
        rod(nut,v(x,.113,s*z),v(x+sign*.029,.113,s*z),.02,6,.018);
      }
    }
  }
  // Bias-cut laths produce open diamond holes across both faces, including
  // at the panel edges. A 5 mm step between the two passes catches highlights.
  for (let k=0;k<4;k++) {
    const cx=1.5-k, limit=(Math.abs(cx)>1?.454:.479);
    const offset=Math.abs(cx)>1?-.023*Math.sign(cx):0;
    for(let s of [-1,1]) for(let j=-12;j<=12;j++){
      const bias=.076*j, pitch=.59;
      const x0=Math.max(-limit,(-.65-bias)/pitch);
      const x1=Math.min(limit,(.65-bias)/pitch);
      if(x1<=x0) continue;
      const at=x=>v(cx+x+offset,.228+s*.0025,s*(bias+pitch*x));
      strap(s===1?wire:wireB,at(x0),at(x1),.017,.015);
    }
  }

  // Side opening is framed by two return bends in the enamel handrail.
  const top=1.296, middle=.782;
  for(const s of [-1,1]) {
    const z=s*.687;
    const segments=s<0 ? [[-2,2]] : [[-2,-.50],[.50,2]];
    const stations=s<0 ? [-1.90,-1,0,1,1.90]:[-1.90,-.50,.50,1.90];
    for(const [l,r] of segments){
      const c=(l+r)/2, w=r-l;
      bar(sea,c,.299,z,w,.122,.027,.005);
      bar(trim,c,.357,z,w,.015,.037,.005);
      bar(copper,c,.272,z+s*.014,w,.01,.004);
      rod(trim,v(l+.012,middle,z),v(r-.012,middle,z),.021,10);
      const ll=l===-2?l+.012:l+.105, rr=r===2?r-.012:r-.105;
      rod(enamel,v(ll,top,z),v(rr,top,z),.032,14);
      for(const a of [l,r]){
        if(Math.abs(a)!==2)continue;
        const u=Math.sign(a);
        for(const y of [top,middle]){
          const rad=y===top?.032:.021;
          rod(copper,v(a-u*.046,y,z),v(a-u*.002,y,z),rad+.004,12);
          rod(shadow,v(a-u*.005,y,z),v(a,y,z),rad*.71,12);
        }
      }
    }
    for(const x of stations){
      const gate=s===1 && Math.abs(x)<1;
      const endHeight=gate?top-.105:top;
      const post=(m,y1,y2,r,r2=r)=>rod(m,v(x,y1,z),v(x,y2,z),r,12,r2);
      bar(sea,x,.304,z,.13,.175,.098,.01);
      bar(trim,x,.389,z,.145,.03,.111,.007);
      for (const h of [.263,.341]) head(nut,x,h,z+s*.05,s,.017);
      post(sea,.403,.445,.056,.037);
      post(copper,.441,.462,.043,.044);
      post(sea,.462,endHeight,.03,.026);
      post(sea,middle-.045,middle+.045,.037);
      post(copper,middle-.05,middle-.034,.038);
      post(copper,middle+.034,middle+.05,.038);
      if(!gate) {
        post(sea,top-.072,top,.027,.043);
        rod(sea,v(x-.06,top,z),v(x+.06,top,z),.042,14);
        for (let i of [-1,1]) rod(copper,v(x+i*.048,top,z),v(x+i*.065,top,z),.044,12);
        head(nut,x,top,z+s*.038,s,.014);
      } else {
        const u=Math.sign(x);
        class Bend extends THREE.Curve {
          getPoint(t) {
            return v(x+u*.105*(1-Math.cos(t*half)),top-.105+.105*Math.sin(t*half),z);
          }
        }
        put(new THREE.TubeGeometry(new Bend(),8,.032,12,false),enamel);
        post(copper,top-.143,top-.101,.038);
        rod(copper,v(x+u*.107,top,z),v(x+u*.145,top,z),.037,12);
        post(copper,1.015,1.077,.036);
        put(new THREE.TorusGeometry(.029,.009,7,14),nut,x-u*.055,1.046,z);
      }
    }
  }
  // Interlocking oval links follow the tangent of the slack chain. Eyes sit
  // in bronze collars so the gate can be unhooked at either stanchion.
  const links=13;
  const curve=t=>v((t-.5)*.891,1.046-.206*4*t*(1-t),.687);
  for(let i=0;i<links;i++){
    const a=curve(i/links), b=curve((i+1)/links), p=a.clone().lerp(b,.5);
    const delta=b.clone().sub(a);
    const oval = new THREE.TorusGeometry(.023,.0065,6,16)
      .scale((delta.length()*.5+.008)/.023,1,1)
      .rotateX(i%2?1.24:-.31)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(X,delta.normalize()));
    put(oval,i===0||i===links-1?nut:copper,p.x,p.y,p.z);
  }
  for(const [m,list] of batch) {
    const obj=new THREE.Mesh(mergeGeometries(list),m);
    obj.name=m.name;
    root.add(obj);
  }
  return root;
}
