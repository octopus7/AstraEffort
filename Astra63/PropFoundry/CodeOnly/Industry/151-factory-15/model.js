import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const pi = Math.PI, tau = 2*pi, {cos, sin} = Math;
const v = (x,y,z)=>new THREE.Vector3(x,y,z);
export const view=[0.42,0.57,1];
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

  const iron=mat('Bottle green riveted hoops',0x214d4a,.56,.39);
  const edge=mat('Exposed hoop edges',0x5f8074,.59,.38);
  const cast=mat('Heavy iron feet',0x293e42,.54,.53);
  const shadow=mat('Wet stave joints',0x45261a,.04,.9);
  const brass=mat('Antique brass fittings',0xd7a157,.73,.31);
  const copper=mat('Polished cooler pipe',0xdb7448,.71,.30);
  const brown=mat('Bronze compression nut',0x91533a,.62,.42);
  const red=mat('Bakelite red grip',0x922d21,.33,.34);
  const ale=mat('Amber pale ale',0xb15012,.22,.23);
  const yeast=mat('Golden yeast fringe',0xc58d48,.07,.54);
  const foam=mat('Rising head',0xd2ae79,.04,.62);
  const cream=mat('Fresh foam peaks',0xe8c896,.03,.59);
  const face=mat('Ivory glass thermometer',0xffefbd,.12,.29);
  let seq=14296;
  const rand=()=>((seq=(seq*1664525+1013904223)>>>0)/4294967296);
  // Continuous grain, sampled from different quarters of a sheet by each stave.
  const grain=(()=>{
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const c=canvas.getContext('2d');
    c.fillStyle='#fffaf3';c.fillRect(0,0,512,512);
    for(let i=0;i<630;i++){
      const x=rand()*512, y=rand()*574-130, len=rand()*355+22;
      const weight=rand();
      c.beginPath();c.strokeStyle='rgba(100,51,18,'+(.036+rand()*.16)+')';
      c.lineWidth=weight*weight*3.4+.33;
      for(let j=0;j<26;j++){
        const h=y+len*j/25;
        c.lineTo(x+sin(x*.096+h*.016)*2.5+sin(x*.08+h*.044)*1.2,h);
      }c.stroke();
    }
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    return tex;
  })();
  const oak=[0xbf7d44,0xc68146,0xb46a3d,0xa96633,0xcf8d4e,0xb3723e].map((col,i)=>
    mat('Kilned oak stave '+(i+1),col,.08,.66,{map:grain}));
  const rim=mat('Waxed oak end grain',0xe0a060,.07,.6);
  const beam=mat('Dark oak bearers',0x75432a,.08,.68);

  for(const x of [-.739,.739]){
    block(beam,[x,.292,0],.279,.169,1.92,.025);
    for(const s of [-1,1]){
      const z=.723*s;
      block(cast,[x,.033,z],.393,.066,.406,.015);
      block(iron,[x,.129,z],.264,.179,.285,.026);
      block(edge,[x,.204,z],.32,.048,.352,.012);
      block(iron,[x,.292,.945*s],.301,.198,.113,.013);
      disk(brass,[x,.291,1.007*s],.048,.043,6,root,'z');
    }
  }
  const low=.357, high=2.50;
  const R=y=>1.268-.058*(y-low);
  disk(beam,[0,.404,0],1.228,.112,48);
  // Coopered shell. Narrow bevels on both shoulders leave a sharp dark joint.
  const count=32;
  const layers=[low,low+.024,.602,.80,1.26,1.92,2.32,2.43,high-.018,high];
  const dark=[.5,.72,.88,.99,.99,1,.96,.89,.91,1];
  function faceQuad(a,b,c,d,uvs,brightness,arr){
    for(const k of [0,1,2,0,2,3]){
      arr.p.push(...[a,b,c,d][k]);arr.uv.push(...uvs[k]);
      const l=brightness[k];arr.col.push(l,l,l);
    }
  }
  function sheet(m,arr){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(arr.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(arr.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(arr.col,3));
    g.computeVertexNormals();m.vertexColors=true;add(g,m);
  }
  const ends={p:[],uv:[],col:[]};
  radial(count,(s,c,a,i)=>{
    const arr={p:[],uv:[],col:[]};
    const top=(rand()-.5)*.011, variation=(rand()-.5)*.009;
    const h=pi/count;
    const u0=rand()*.79;
    const pt=(a,y,dr=0)=>[(R(y)+dr+variation)*sin(a),y,(R(y)+dr+variation)*cos(a)];
    const sections=[[-h+.0001,-.013,.51],[-h+.009,0,1],[h-.009,0,1],[h-.0001,-.013,.48]];
    for(let k=0;k<3;k++)for(let j=0;j<layers.length-1;j++){
      const l=layers[j],r=layers[j+1]+(j===layers.length-2?top:0);
      const [a1,dr1,t1]=sections[k],[a2,dr2,t2]=sections[k+1];
      const u=u0+.21*(a1+h)/(2*h),w=u0+.21*(a2+h)/(2*h);
      const v=(l-low)/2.15,t=(r-low)/2.15;
      const bot=j===0?-.012:0, up=j===layers.length-2?-.011:0;
      faceQuad(pt(a+a1,l,dr1+bot),pt(a+a2,l,dr2+bot),pt(a+a2,r,dr2+up),pt(a+a1,r,dr1+up),
        [[u,v],[w,v],[w,t],[u,t]],[dark[j]*t1,dark[j]*t2,dark[j+1]*t2,dark[j+1]*t1],arr);
    }
    const y=high+top;
    faceQuad(pt(a-h,y,-.013),pt(a+h,y,-.013),pt(a+h,y,-.104),pt(a-h,y,-.104),
      [[0,0],[1,0],[1,1],[0,1]],[.70,1,1,.79],ends);
    faceQuad(pt(a+h,2.15,-.106),pt(a-h,2.15,-.106),pt(a-h,y,-.104),pt(a+h,y,-.104),
      [[u0,0],[u0+.21,0],[u0+.21,.23],[u0,.23]],[.32,.32,.80,.87],arr);
    sheet(oak[Math.floor(rand()*oak.length)],arr);
  },pi/count);
  sheet(rim,ends);
  turn(shadow,[[R(low)-.026,low],[R(high)-.026,high-.02]],[],48);
  // Five steel hoops are cinched at alternating seams with pairs of bolts.
  for(const [y,w,index] of [[.49,.153,0],[.836,.091,1],[1.536,.108,2],[2.105,.089,3],[2.356,.167,4]]){
    const r=R(y);
    turn(iron,[[r-.025,-w*.5],[r+.014,-w*.5],[r+.026,-w*.5+.011],[r+.02,w*.5-.009],[r+.014,w*.5],[r-.033,w*.5]],[0,y,0],48);
    ring(edge,[0,y+w*.5-.009,0],r+.017,.009,48,root,'y',4);
    radial(14,(s,c,a)=>{
      rod(brass,[s*(r+.011),y,c*(r+.011)],[s*(r+.038),y,c*(r+.038)],.023,7);
    },(index%2)*.18);
    for(const a of [-.8+index*.027,pi-.8+index*.027]){
      const joint=group([(r+.025)*sin(a),y,(r+.025)*cos(a)]);joint.rotation.y=a;
      block(iron,[0,0,0],.208,w+.01,.036,.008,joint);
      for(const x of [-.067,.067])disk(brass,[x,0,.033],.031,.038,6,joint,'z');
    }
  }
  // The patchy head has a wet edge, an irregular centre and raised clusters.
  disk(ale,[0,2.278,0],1.083,.121,56);
  const froth=(a)=>.442+.106*sin(3*a+.4)+.044*cos(8*a)+.056*sin(5*a+.86)+.032*cos(13*a);
  function headStrip(material,inside,outside,ya,yb){
    const pos=[],uv=[];
    for(let i=0;i<96;i++){
      function p(j,outer){
        const a=j*tau/96,r=outer?outside(a):inside(a);
        return [r*sin(a)-.105*(1-r), (outer?yb:ya)+.007*cos(11*a)+.006*sin(7*a), r*cos(a)+.082*(1-r)];
      }
      for(const point of [p(i,false),p(i,true),p(i+1,true),p(i,false),p(i+1,true),p(i+1,false)]){
        pos.push(...point);uv.push(point[0],point[2]);
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();add(g,material);
  }
  headStrip(yeast,a=>froth(a)-.048,froth,2.343,2.366);
  headStrip(foam,froth,a=>.875+.046*cos(7*a),2.366,2.376);
  headStrip(cream,a=>.875+.046*cos(7*a),()=>1.062,2.376,2.397);
  radial(112,(s,c,a,i)=>{
    const r=i%3===0?.84+rand()*.16:froth(a)+.044;
    const cluster=ball(i%3===0||i%5===0?cream:foam,[r*s-.105*(1-r),2.375,r*c+.082*(1-r)],.033+rand()*.085,8);
    cluster.scale.y=.31+rand()*.39;
  });
  radial(31,(s,c,a,i)=>{
    const r=rand()*.35;
    ball(i%2?cream:yeast,[r*s-.055,2.34,r*c+.025],.009+rand()*.026,6).scale.y=.4;
  });
  // Twin insulated copper runs serve a submerged temperature control coil.
  const coil=group([0,0,0]);coil.rotation.y=1.29;
  for(const k of [-1,1]){
    const x=k*.145, y=1.41+k*.222,h=2.865+k*.069;
    pipe(copper,[[x,2.239,.796],[x,h-.215,.796],[x,h-.075,.836],[x,h-.011,.946],
      [x,h,1.264],[x,h-.041,1.391],[x,h-.161,1.446],[x,y+.26,1.446],
      [x,y+.106,1.461],[x,y+.026,1.516],[x,y,1.726]],.058,coil,28,12);
    for(const h of [2.031,2.468]){
      disk(brass,[x,h,1.446],.083,.104,8,coil);
      disk(brown,[x,h,1.446],.071,.136,12,coil);
    }
    disk(brass,[x,y,1.732],.110,.067,18,coil,'z');
    disk(shadow,[x,y,1.773],.043,.016,14,coil,'z');
    block(iron,[x,2.1,1.324],.092,.078,.244,.012,coil);
  }
  block(iron,[0,2.103,1.451],.471,.105,.133,.018,coil);
  for(const x of [-.14,.14])disk(brass,[x,2.102,1.524],.034,.027,6,coil,'z');

  // Removable rear bridge and stirring oar.
  const wood=mat('Oil rubbed hardwood',0xc38142,.055,.56,{map:grain});
  block(wood,[0,2.554,-.681],2.051,.12,.258,.02);
  for(const x of [-.891,.891]){
    block(iron,[x,2.614,-.681],.106,.04,.273,.01);
    for(const z of [-.754,-.615])disk(brass,[x,2.64,z],.024,.023,6);
  }
  const oar=group([-.52,2.51,-.48]);oar.rotation.z=.363;oar.rotation.x=-.12;
  pipe(brass,[[-.638,2.548,-.571],[-.616,2.548,-.432],[-.536,2.548,-.4],
    [-.452,2.548,-.432],[-.43,2.548,-.571]],.022,root,14);
  disk(beam,[0,.17,0],.042,.89,12,oar);
  turn(wood,[[.04,.40],[.055,.479],[.079,.548],[.083,.632],[.07,.661],[0,.661]],[],16,oar);
  disk(brass,[0,.427,0],.058,.082,16,oar);

  // Sampling cock and temperature scale installed beside the cleaning door.
  const tap=group([0,.684,0]);tap.rotation.y=-.328;
  disk(brown,[0,0,1.236],.128,.15,20,tap,'z');
  disk(brass,[0,0,1.344],.088,.157,8,tap,'z');
  pipe(brass,[[0,0,1.409],[0,0,1.599],[0,-.029,1.704],[0,-.136,1.741],[0,-.24,1.741]],.058,tap,12);
  disk(brass,[0,-.233,1.74],.077,.052,16,tap);
  disk(shadow,[0,-.259,1.74],.048,.01,14,tap);
  disk(brass,[0,.036,1.554],.084,.212,12,tap);
  disk(cast,[0,.17,1.554],.043,.101,10,tap);
  rod(red,[-.157,.211,1.554],[.157,.211,1.554],.036,12,tap);
  for(const x of [-.15,.15])ball(red,[x,.211,1.554],.046,10,tap);
  const thermo=group([0,1.642,1.273]);thermo.rotation.y=.02;thermo.rotation.x=-.058;
  block(iron,[0,0,0],.194,.87,.099,.035,thermo);
  block(brass,[0,0,.045],.168,.803,.033,.013,thermo);
  block(face,[0,0,.061],.119,.69,.022,.012,thermo);
  block(red,[0,-.082,.077],.018,.406,.02,0,thermo);
  ball(red,[0,-.283,.081],.036,9,thermo);
  for(let i=0;i<15;i++)block(cast,[.036,i*.037-.222,.076],i%2?.021:.042,.008,.006,0,thermo);
  for(const y of [-.39,.39])disk(brass,[0,y,.012],.042,.204,8,thermo,'z');
  const door=group([0,1.176,0]);door.rotation.y=.551;
  const cover=group([0,0,1.196],door);cover.scale.x=1.24;cover.rotation.x=-.056;
  disk(cast,[0,0,0],.293,.092,32,cover,'z');
  disk(iron,[0,0,.042],.233,.06,32,cover,'z');
  ring(brass,[0,0,.075],.219,.013,36,cover,'z');
  radial(10,(s,c)=>disk(brass,[s*.261,c*.261,.057],.023,.027,6,cover,'z'));
  for(const x of [-.223,.223])block(brown,[x,0,.103],.056,.106,.147,.01,cover);
  block(edge,[0,0,.155],.559,.073,.069,.018,cover);
  disk(brass,[0,0,.143],.055,.195,8,cover,'z');
  block(brass,[0,0,.244],.156,.036,.038,.012,cover).rotation.z=.463;
  return finish();
}
