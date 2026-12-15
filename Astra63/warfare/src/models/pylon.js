import * as T from 'three';
import { group, box, cylinder } from '../kit.js';

const TAU = Math.PI*2;
const {smoothstep:ease,lerp} = T.MathUtils;

function surface(parent,material,name,p) {
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);
  mesh.name=name;
  parent.add(mesh);
  return mesh;
}

function loft(parent,material,name,sections,caps=true) {
  const p=[];
  for(let k=1;k<sections.length;k++){
    const a=sections[k-1], b=sections[k];
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      p.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i]);
    }
  }
  if (caps) {
    const a=sections[0], b=sections.at(-1);
    for(let i=1;i<a.length-1;i++) p.push(...a[0],...a[i+1],...a[i],...b[0],...b[i],...b[i+1]);
  }
  return surface(parent,material,name,p);
}

// Section values are height, radius, width, depth, chamfer and optional pitch.
function vane(parent,material,name,profile) {
  const rings=profile.map(([y,r,w,d,c=.03,tilt=0])=>{
    const a=w/2,b=d/2;
    return [[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]]
      .map(([x,z])=>[x,y+z*tilt,r+z]);
  });
  return loft(parent,material,name,rings);
}

function radial(parent,mat,name,profile,n=12,open=false) {
  return loft(parent,mat,name,profile.map(([y,r])=>Array.from({length:n},(_,i)=>{
    const a=(i+.5)*TAU/n;
    return [Math.sin(a)*r,y,Math.cos(a)*r];
  })),!open);
}

function foundation(root,m) {
  const slab=group(root,'Plinth');
  radial(slab,m.navy,'ClippedFoot',[[0,1.628],[.038,1.664],[.302,1.637],[.367,1.551]],12);
  const casing=group(root,'CollectorCasing');
  radial(casing,m.ivory,'BaseCeramic',[[.337,1.389],[.526,1.371],[.651,1.229]]);
  radial(casing,m.team,'FieldHousing',[[.624,1.032],[.863,1.016],[.952,.923]]);
  radial(casing,m.ivory,'AxleCollar',[[.943,.507],[1.062,.507],[1.112,.451]]);
  return b=>{
    slab.scale.y=.418+.582*ease(b,0,.162);
    casing.scale.y=lerp(.345*slab.scale.y,1,ease(b,.105,.349));
    return casing.scale.y;
  };
}

function badges(parent,m) {
  const p=[];
  // The two planar markings on each cheek ride the lower sleeve.
  for(const sign of [-1,1]) for(const offset of [-.073,.073]) {
    const point=(y,edge)=>{
      const width=lerp(.631,.512,(y-1.421)/(2.037-1.421));
      return [sign*(width/2+.004),y,1.447+offset+edge-sign*.463*(y-1.734)];
    };
    const a=point(1.558,-.049), b=point(1.558,.049);
    const c=point(1.91,.049),d=point(1.91,-.049);
    if(sign<0) p.push(...a,...b,...c,...a,...c,...d);
    else p.push(...a,...c,...b,...a,...d,...c);
  }
  surface(parent,m.white,'DoubleInsignia',p);
}

function fieldArm(root,m,index) {
  const id='Arm'+index;
  const arm=group(root,id);
  arm.rotation.y=-Math.PI/6+index*TAU/3;
  const foot=group(arm,id+'_Anchor');
  // The two front feet toe inward so their status lights face the player.
  const toe=index===2 ? 0 : index===0 ? .265 : -.265;
  const rotated=(parent,name)=>{
    const pivot=group(parent,id+'_'+name,0,0,1.321);
    pivot.rotation.y=toe;
    return group(pivot,name,0,0,-1.321);
  };
  vane(rotated(foot,'Pad'),m.navy,'Foot',[
    [.003,1.512,.824,.882,.089],[.301,1.511,.765,.848,.073],[.384,1.494,.696,.77,.054]
  ]);
  const pod=group(arm,id+'_Casing');
  const housing=rotated(pod,'Case');
  vane(housing,m.ivory,'LightCase',[
    [.331,1.412,.683,.993,.042],[.992,1.312,.624,.839,.038],[1.04,1.309,.569,.782,.035]
  ]);
  const light=group(housing,id+'_Lamp',0,.674,1.818);
  light.rotation.x=-.262;
  box(light,m.navy,.373,.524,.062,0,0,0,.026,'Recess');
  box(light,m.amber,.263,.429,.052,0,0,.036,.021,'LampRim');
  box(light,m.glass,.197,.381,.032,0,0,.064,.015,'Lamp');
  const spark=box(light,m.light,.106,.311,.019,0,0,.086,.008,id+'_Charge');

  const hinge=group(pod,id+'_Pivot',0,1.012,1.321);
  const guide=group(hinge,id+'_Guide',0,-1.012,-1.321);
  const base=group(guide,id+'_Outer');
  vane(base,m.team,'EnamelSleeve',[
    [1.012,1.321,.567,.596,.037],[1.421,1.447,.631,.657,.042],[2.037,1.447,.512,.551,.039]
  ]);
  badges(base,m);
  const middle=group(guide,id+'_Middle');
  vane(middle,m.team,'BentSleeve',[
    [2.032,1.447,.512,.551,.039],[2.296,1.444,.469,.487],[2.526,1.411,.438,.442],[2.757,1.36,.421,.402]
  ]);
  const tip=group(guide,id+'_Inner');
  vane(tip,m.team,'IncurvedSleeve',[
    [2.753,1.36,.421,.402],[2.979,1.295,.403,.362],
    [3.188,1.212,.386,.326],[3.396,1.113,.378,.309,.026,-.43]
  ]);
  const cap=group(tip,id+'_Terminal');
  vane(cap,m.gold,'GoldTip',[
    [3.36,1.124,.39,.334,.031,-.43],[3.399,1.105,.439,.362,.039,-.43],
    [3.63,1.009,.418,.347,.042,-.43],[3.662,.996,.364,.303,.045,-.43]
  ]);
  vane(cap,m.oreLight,'CrownHighlight',[[3.651,.996,.355,.295,.037,-.43],[3.667,.996,.35,.29,.036,-.43]]);
  return (t,b,motion)=>{
    const p=b-(index===0?0:index===1?.051:.024);
    foot.scale.y=.435+.565*ease(p,.013,.184);
    const slide=ease(p,.048,.202);
    pod.scale.y=lerp(.228*foot.scale.y,1,ease(p,.096,.321));
    foot.position.z=pod.position.z=-.393*(1-slide);
    // The linked carriers splay out during extension, then lock inwards.
    const x=ease(p,.269,.519), y=ease(p,.436,.674), z=ease(p,.598,.851);
    const lock=ease(p,.727,.937);
    const phase=TAU*t/6+index*TAU/3;
    hinge.rotation.x=.219*x*(1-lock)+.016*lock*motion*Math.sin(phase);
    base.position.y=-.997*(1-x);
    middle.position.y=base.position.y-.719*(1-y);
    tip.position.y=middle.position.y-.623*(1-z);
    middle.position.z=.089*(1-y);
    tip.position.z=middle.position.z+.241*(1-z);
    spark.scale.y=.037+lock*(.82+.131*motion*Math.sin(phase*2));
  };
}

function coil(parent,m,i) {
  const id='Inductor'+i;
  const ring=group(parent,id);
  radial(ring,m.gold,'GoldWindings',[
    [-.099,.703],[-.078,.743],[.054,.743],[.093,.707],
    [.093,.566],[.069,.532],[-.061,.532],[-.099,.572],[-.099,.703]
  ],32,true);
  radial(ring,m.oreLight,'TopFace',[[.093,.711],[.101,.691],[.101,.577],[.093,.564]],32,true);
  const band=group(ring,id+'_Pulse');
  radial(band,m.light,'Current',[[.002,.745],[.037,.748],[.058,.744]],32,true);
  const trace=group(ring,id+'_Trace');
  for(let k=0;k<2;k++){
    const arc=meshArc(trace,m.light);
    arc.rotation.set(Math.PI/2,0,Math.PI*k,'XYZ');
    arc.position.y=.104;
  }
  function meshArc(parent,mat) {
    const mesh=new T.Mesh(new T.TorusGeometry(.635,.014,6,9,.688),mat);
    mesh.name='ChargeArc';
    parent.add(mesh);
    return mesh;
  }
  return (t,b,motion)=>{
    const launch=ease(b,.311+.086*(2-i),.708+.085*(2-i));
    const on=ease(b,.682+.066*(2-i),.842+.066*(2-i));
    const phase=TAU*t/6;
    const wave=Math.sin(phase*2-i*1.542);
    ring.position.y=lerp(1.235+i*.221,1.485+i*.579,launch)+.053*motion*on*wave;
    const r=.647+.353*launch+.023*on*motion*wave;
    ring.scale.set(r,.832+.168*launch,r);
    ring.rotation.x=.053*motion*on*Math.sin(phase*2+i*TAU/3);
    ring.rotation.z=.053*motion*on*Math.cos(phase*2+i*TAU/3);
    band.scale.y=.036+on*(.788+.309*motion*wave);
    trace.rotation.y=(i%2===0?1:-1)*phase*2*motion+i*TAU/3;
    trace.scale.y=.65+.35*on;
  };
}

function mast(root,m) {
  const tower=group(root,'PowerSpine');
  const pole=cylinder(tower,m.navy,.273,.309,1,0,0,0,12,'Shaft');
  const cap=group(tower,'UpperCeramic');
  radial(cap,m.navy,'EndStop',[[-.028,.405],[.005,.454],[.132,.454],[.155,.421]],16);
  radial(cap,m.ivory,'Insulator',[[.145,.354],[.257,.354],[.294,.318]]);
  const rings=[0,1,2].map(i=>coil(tower,m,i));
  return (t,b,motion,height)=>{
    tower.scale.y=height;
    const lift=ease(b,.278,.731);
    cap.position.y=lerp(1.852,2.862,lift);
    pole.position.y=(cap.position.y+1.087)/2;
    pole.scale.y=cap.position.y-1.044;
    for(const ring of rings) ring(t,b,motion);
  };
}

export default function create(m) {
  const root=new T.Group();
  root.name='Pylon';
  const base=foundation(root,m), post=mast(root,m);
  const arms=[0,1,2].map(i=>fieldArm(root,m,i));
  function update(t,build=1,motion=1) {
    const b=T.MathUtils.clamp(build,0,1);
    const height=base(b);
    post(t,b,motion,height);
    for(const deploy of arms) deploy(t,b,motion);
  }
  update(0,1,1);
  return {root,update};
}
