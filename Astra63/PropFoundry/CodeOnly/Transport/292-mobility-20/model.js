import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// A dished, fourteen-spoke wheel with a straked elm rim and a bored nave.
// Axis +Z. The underside of the iron tyre touches Y=0.
export const view=[.575,.214,1];
export function createProp(){
  const root=new THREE.Group(),batches=new Map();
  root.name='Pinstriped coach wheel';
  const TAU=Math.PI*2, R=.683, step=TAU/14;
  const material=(name,color,roughness=.44,metalness=.04)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const iron=material('Forged tyre iron',0x303c43,.51,.65),
        polish=material('Polished running surface',0x637075,.41,.69),
        blue=material('Blued clips and washers',0x26343a,.36,.57),
        brass=material('Bronze axle box',0xc38032,.29,.74),
        gold=material('Burnished yellow brass',0xeab859,.26,.65),
        red=material('Oxblood coach enamel',0x8c2624,.37),
        poppy=material('Red lead edge paint',0xba3927,.39),
        stripe=material('Buff coach lining',0xffdb86,.45),
        shade=material('Deep red scotia',0x57211b,.52),
        bore=material('Dark greased bore',0x191f21,.49,.45),
        elm=material('Amber varnished ash',0xc37736,.43),
        elmLight=material('Honey ash',0xcd813e,.46),
        wear=material('Worn end grain',0xb6854e,.64);
  function add(g,m){
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function turn(m,path,n=40,a=0,span=TAU){
    const points=path.map(([r,z])=>new THREE.Vector2(r,z));
    add(new THREE.LatheGeometry(points,n,a,span).rotateX(Math.PI/2),m);
  }
  const point=(a,r,z,w=0)=>[Math.sin(a)*r+Math.cos(a)*w,-Math.cos(a)*r+Math.sin(a)*w,z];
  function mesh(m,vertices,faces){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    add(geo,m);
  }
  function pin(m,p,r,h,n=8){
    const g=new THREE.CylinderGeometry(r*.91,r,h,n);
    add(g.rotateX(Math.PI/2).translate(...p),m);
  }
  // Iron tyre, chamfered shoulders and fine scuff marks along the rolling direction.
  turn(iron,[[.658,-.041],[.664,-.044],[.677,-.044],[.682,-.039],[.682,.039],[.677,.044],[.664,.044],[.658,.039],[.658,-.041]],112);
  turn(polish,[[.678,-.043],[R,-.037],[R,.037],[.678,.043]],112);
  turn(blue,[[.671,.0441],[.664,.0441]],112);
  for(let i=0;i<43;i++){
    const z=.033*Math.sin(i*8.13),l=.03+.087*Math.abs(Math.sin(i*19));
    turn(i%4?iron:polish,[[.68315,z],[.68315,z+.0008+.001*Math.sin(4*i)**2]],4,i*2.39996,l);
  }
  // Seven paired-spoke felloes, separated by dark, hairline end joints.
  turn(shade,[[.601,-.035],[.659,-.035],[.659,.035],[.601,.035],[.601,-.035]],112);
  for(let j=0;j<7;j++){
    const start=(2*j-.5)*step+.112;
    turn(j%3===1?red:poppy,[[.596,-.032],[.603,-.039],[.653,-.039],[.661,-.035],[.661,.035],[.654,.039],[.602,.039],[.595,.033],[.592,.026],[.592,-.026],[.596,-.032]],16,start+.002,step*2-.004);
    turn(red,[[.648,.0393],[.609,.0393]],16,start+.003,step*2-.006);
    turn(stripe,[[.65,.0395],[.645,.0395]],16,start+.003,step*2-.006);
    turn(gold,[[.613,.0395],[.61,.0395]],16,start+.003,step*2-.006);
    turn(stripe,[[.637,-.0392],[.641,-.0392]],16,start+.003,step*2-.006);
    // Shallow splice plates are clipped at each end, clear of the decorative lines.
    for(const s of [-1,1]){
      const outline=[[-.046,-.007],[-.037,-.014],[.037,-.014],[.046,-.007],[.046,.007],[.037,.014],[-.037,.014],[-.046,.007]];
      const g=new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(v=>new THREE.Vector2(...v))),{depth:.003,bevelThickness:.0014,bevelSize:.0014,bevelSegments:1});
      add(g.translate(0,-.628,s*.041-.0015).rotateZ(start),blue);
      for(const w of [-.029,.029]){
        pin(polish,point(start,.628,s*.044,w),.01,.004,10);
        pin(brass,point(start,.628,s*.047,w),.0078,.004,6);
      }
    }
  }
  // Tenon and oval shank of each spoke. A subtle dish carries the load to the inner hub cheek.
  const stations=[
    [.088,.017,.024,.018],[.116,.023,.026,.018],[.137,.024,.026,.017],
    [.155,.024,.025,.016],[.169,.021,.023,.0156],[.198,.0188,.022,.0145],
    [.345,.0165,.019,.009],[.468,.014,.017,.004],[.536,.0146,.0177,.002],
    [.555,.017,.019,.001],[.566,.019,.0195,0],[.585,.0205,.021,0],[.605,.018,.019,0]
  ];
  function spoke(a,i){
    const verts=[],ind=[],sides=12;
    for(const [k,[r,w,d,z]] of stations.entries()){
      for(let j=0;j<sides;j++){
        const phi=TAU*j/sides;
        verts.push(...point(a,r,z+d*Math.sin(phi),w*Math.cos(phi)));
        if(k){
          const u=k*sides+j,v=k*sides+(j+1)%sides;
          ind.push(u-sides,v-sides,v,v,u,u-sides);
        }
      }
    }
    mesh(i%3?elm:elmLight,verts,ind);
    // Flared, hand-lined lancet follows the curve of the ash.
    function lancet(m,s,f,lift){
      const v=[],ix=[];
      for(let j=0;j<stations.length;j++){
        const [r,w,d,z]=stations[j];
        const portion=[.01,.03,.12,.54,.43,.34,.3,.26,.31,.43,.48,.015,.001][j]*f;
        for(const t of [-1,0,1]){
          const t0=t*portion;
          v.push(...point(a,r,z+s*(d*Math.sqrt(1-t0*t0)+lift),w*t0));
        }
        if(j)for(const h of [0,1]){
          const x=j*3+h;
          if(s>0)ix.push(x-3,x,x+1,x+1,x-2,x-3);
          else ix.push(x-3,x-2,x+1,x+1,x,x-3);
        }
      }
      mesh(m,v,ix);
    }
    lancet(red,1,1,.00085);
    lancet(stripe,1,.31,.00145);
    lancet(red,-1,.69,.00086);
    // Shoulder at the mortise, with a tiny brass wedge spanning the cheeks.
    const local=(g,r,z=.017)=>g.translate(0,-r,z).rotateZ(a);
    add(local(new THREE.CylinderGeometry(.0265,.0257,.016,12).scale(1,1,1.066),.128),red);
    add(local(new THREE.CylinderGeometry(.0272,.027,.0037,12).scale(1,1,1.06),.135),gold);
    add(local(new THREE.CylinderGeometry(.022,.0227,.009,12),.583,0),red);
    for(const s of [-1,1]){
      pin(shade,point(a,.626,.04*s),.0105,.0025,10);
      pin(gold,point(a,.626,.042*s),.0071,.004,8);
    }
  }
  for(let j=0;j<14;j++)spoke(.112+step*j,j);
  // Turned red nave, shrunk hoop bands, and two bearing faces with a clear axle bore.
  turn(red,[[.042,-.126],[.071,-.126],[.081,-.116],[.094,-.063],[.108,-.042],[.112,-.024],[.112,.05],[.103,.072],[.089,.091],[.082,.116],[.063,.131],[.042,.131],[.042,-.126]]);
  turn(poppy,[[.111,-.018],[.114,-.013],[.114,.046],[.111,.051]]);
  turn(brass,[[.033,-.155],[.051,-.155],[.054,-.152],[.054,.148],[.052,.154],[.032,.154],[.032,-.155]]);
  turn(bore,[[.033,.154],[.030,.151],[.030,-.15],[.033,-.155]],32);
  turn(gold,[[.042,.1544],[.035,.1544]],32);
  turn(blue,[[.077,-.107],[.089,-.097],[.095,-.061],[.104,-.054],[.106,-.04],[.1,-.034]],36);
  turn(gold,[[.103,-.057],[.109,-.055],[.109,-.047],[.106,-.044]],36);
  turn(blue,[[.054,-.15],[.076,-.15],[.08,-.146],[.082,-.105],[.074,-.103]],32);
  turn(iron,[[.107,.052],[.117,.058],[.117,.074],[.111,.081],[.089,.081],[.088,.096]],40);
  turn(gold,[[.117,.061],[.119,.063],[.119,.068],[.117,.07]],40);
  turn(brass,[[.082,.091],[.093,.092],[.093,.112],[.087,.116],[.08,.12],[.08,.14],[.076,.146],[.05,.146]],40);
  turn(blue,[[.09,.111],[.092,.114],[.092,.123],[.078,.13],[.078,.135],[.076,.139],[.075,.125]],40);
  turn(gold,[[.081,.135],[.081,.143],[.076,.148],[.058,.148],[.052,.145]],40);
  for(let j=0;j<7;j++){
    const a=.112+step*(2*j+.5);
    pin(brass,point(a,.103,.082),.0095,.006,10);
    pin(gold,point(a,.103,.087),.0078,.006,6);
    pin(polish,point(a,.066,-.151),.006,.007,6);
    // Small paint losses beside the iron hoop.
    const m=startAngle=>turn(wear,[[.659,.037],[.652,.0398]],2,startAngle,.011);
    m(a+.088);if(j%2)m(a+.101);
  }
  for(const [mat,geos] of batches){
    const geom=mergeGeometries(geos);
    geom.translate(.0000711,R+.00015,.0003);
    const mesh=new THREE.Mesh(geom,mat);
    mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
