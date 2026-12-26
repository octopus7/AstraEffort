import * as THREE from 'three';

// 종유석 무리 • Y=0 is the lowest needle. Recess the uppermost 0.11 m
// of the outcrop into a ceiling at Y=2.39 m when mounting overhead.
export const view=[.28,-.34,1];

export function createProp() {
  const group=new THREE.Group(); group.name='종유석 무리';
  let rng=23807;
  const rand=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const {sin,cos,PI,pow,abs}=Math, TAU=PI*2;
  const c=hex=>new THREE.Color(hex);
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  const buffer=(name,roughness)=>({name,roughness,points:[],normals:[],uv:[],colors:[]});
  const wall=buffer('Slate and iron-stained ceiling stone',.91);
  const lime=buffer('Fluted travertine deposits',.64);
  const wet=buffer('Pale wet calcite',.33);
  const water=buffer('Hanging water beads',.125);

  // Each ring shares normals across the wrap, with a small plane break
  // retained on major ridges. No collapsed poles or open mounting backs.
  function build(layers,steps,shape,flat) {
    const rows=layers.map((layer,j)=>Array.from({length:steps},(_,i)=>{
      const sample=shape(layer,TAU*i/steps,i,j);
      return {...sample,n:vec(0,0,0)};
    }));
    const faces=[];
    function face(bin,a,b,d,uv,crease=flat) {
      const normal=b.p.clone().sub(a.p).cross(d.p.clone().sub(a.p));
      if(normal.lengthSq()<1e-15)return;
      normal.normalize();
      [a,b,d].forEach(v=>v.n.add(normal));
      faces.push({bin,vertices:[a,b,d],uv,normal,crease});
    }
    for(let j=0;j<rows.length-1;j++) {
      const span=rows[j+1],row=rows[j];
      for(let i=0;i<steps;i++) {
        const k=(i+1)%steps,a=row[i],b=row[k],d=span[i],e=span[k];
        const u=i/steps,U=(i+1)/steps,v=1-j/layers.length,V=1-(j+1)/layers.length;
        face(a.m,a,b,e,[[u,v],[U,v],[U,V]]);
        face(a.m,a,e,d,[[u,v],[U,V],[u,V]]);
      }
    }
    for(const top of [true,false]) {
      const row=top?rows[0]:rows.at(-1),p=vec(0,0,0);
      row.forEach(v=>p.add(v.p));p.divideScalar(steps);
      const mid={p,n:vec(0,0,0),color:row[0].color};
      for(let i=0;i<steps;i++) {
        const a=row[i],b=row[(i+1)%steps];
        const v=top?[mid,b,a]:[mid,a,b];
        face(a.m,...v,v.map(q=>[q.p.x,q.p.z]),.9);
      }
    }
    for(const {bin,vertices,normal,uv,crease} of faces) {
      vertices.forEach((v,i)=>{
        const n=v.n.clone().normalize().lerp(normal,crease).normalize();
        bin.points.push(...v.p.toArray());bin.normals.push(...n.toArray());
        bin.colors.push(...v.color.toArray());bin.uv.push(...uv[i]);
      });
    }
  }

  // Denuded parent rock, with a shallow orange oxidized bed along the break.
  const shoulder=[
    [2.50,.785,'#726c61'],[2.472,.943,'#837a69'],[2.401,1,'#7e786b'],
    [2.321,1.01,'#5b5c5d'],[2.297,.975,'#4c4646'],[2.278,.98,'#9a7754'],
    [2.23,.956,'#b7976b'],[2.135,.812,'#766754'],[2.10,.63,'#635142'],
    [2.094,.34,'#4d4140']
  ];
  const rough=Array.from({length:37},()=>range(-.05,.043));
  build(shoulder,37,([y,r,tint],a,i,j)=>{
    const crag=.061*sin(5*a)+.057*cos(3*a)+.03*cos(9*a-.3)+rough[i];
    const f=r*(1+crag+range(-.013,.013));
    const dy=j===0?0:(.05*cos(a*3-.7)+.032*sin(a*7)+rough[i]*.7)*Math.min(1,j*.43);
    const p=vec(f*1.127*cos(a),Math.min(2.5,y+dy),f*.76*sin(a));
    return {p,m:wall,color:c(tint).multiplyScalar(.96+.13*sin(5*a)+range(-.065,.04))};
  },.65);

  function drop(x,y,z,r) {
    const shape=[[1.8,.18],[1,.51],[.41,.86],[-.02,1],[-.5,.84],[-.82,.59],[-.985,.22]];
    build(shape,9,([h,s],a)=>({p:vec(x+r*s*cos(a),y+r*h,z+r*s*sin(a)),m:water,
      color:c(h>0?'#48989c':'#91dbda').multiplyScalar(1+.28*cos(a*2))}),.09);
  }

  // Calcite accretes in overlapping lips. Each fluted section follows a
  // different mineral run, carrying its vertical striation down to the tip.
  function spire(x,y,z,r,length,leanX,leanZ,shade,bead=false){
    const large=r>.189, thin=r<.105;
    const n=large?20:thin?10:14;
    const phi=range(0,TAU),p2=range(0,TAU),p3=range(0,TAU);
    const scaleZ=range(.78,1.14);
    const lobes=large?6:thin?3:4;
    const bands=thin?[0,.13,.29,.53,.74,.88,.96,.993,1]:
      [0,.067,.135,.21,.28,.354,.45,.545,.652,.772,.867,.935,.974,.995,1];
    const layers=bands.map(v=>[v,1,1]);
    for(const t of (large?[range(.165,.231),range(.394,.476),range(.61,.746)]:thin?[]:[range(.22,.375),range(.51,.63)])) {
      const half=range(.012,.021);
      for(let j=layers.length-1;j>=0;j--)if(abs(t-layers[j][0])<.04)layers.splice(j,1);
      layers.push([t-half*1.47,1.035,.97],[t-half*.38,1.082,1.17],
        [t,1.037,1.07],[t+half*.75,.946,.711],[t+half*1.88,.973,.94]);
    }
    layers.sort((a,b)=>a[0]-b[0]);
    const grain=Array.from({length:n},()=>range(-.054,.046));
    const taper=range(1.2,1.61);
    const tip=thin?.082:.068;
    const base=c('#594634').lerp(c('#55493e'),shade);
    const side=c('#d0a567').lerp(c('#63888c'),shade);
    const pale=c('#ebc990').lerp(c('#91c4b3'),shade);
    const chalk=c('#f3e7cd').lerp(c('#d2eddb'),shade*.8);
    const size=t=> (tip+pow(1-t,taper)*.74+(1-t)*(.08+.33*Math.exp(-t*8)))*
      (t>.995?.48:t>.974?.82:1);
    build(layers,n,([t,g,brightness],a,i)=>{
      const rad=a+.16*t*sin(phi)+.048*sin(t*4.5+p2);
      const rib=sin(lobes*a+p2+.5*t);
      const low=cos(3*a+phi-t*.76);
      const flatter=.62+.38*cos(t*4.5+phi);
      const variation=.089*low+.147*rib+.064*sin(a*2+p3)+grain[i];
      const f=r*size(t)*g*(1+variation*(1-t*.61)+.07*flatter);
      const run=(.042*sin(a*2.0+phi)+.023*low+.047*rib+.012*cos(a*8+p3))*(1-t)*Math.min(1,t*7);
      const wander=sin(t*PI);
      const p=vec(
        x+leanX*t+f*cos(rad)+r*.094*wander*sin(p2+4*t),
        y-length*(t+run),
        z+leanZ*t+scaleZ*f*sin(rad)+r*.089*wander*cos(phi+t*4.1)
      );
      const u=THREE.MathUtils.clamp(t+.063*low+.039*sin(a*5+p3),0,1);
      const color=u<.27 ? base.clone().lerp(side,u/.27) :
        u<.68 ? side.clone().lerp(pale,(u-.27)/.41) : pale.clone().lerp(chalk,(u-.68)/.32);
      const stain=pow(Math.max(0,sin(3*a+phi+t*.53)),6)*(1-t)*.51;
      color.lerp(c('#aa6b38'),stain).multiplyScalar(brightness*(.919+rib*.092+.04*low+.63*grain[i]));
      return {p,color,m:t>.68?wet:lime};
    },large?.37:.31);
    if(bead){
      const dr=r*.063+.005;
      drop(x+leanX,y-length-dr*1.09,z+leanZ,dr);
    }
  }

  // Main ridgeline and satellites, arranged in depth to leave a scalloped
  // line of negative spaces. Longest pendant is plumb despite the bent root.
  spire(-.15,2.363,.029,.422,2.363,.072,-.031,.72);
  spire(.497,2.37,-.082,.354,1.91,.044,.006,.38,true);
  spire(-.675,2.373,.035,.331,1.625,-.044,.061,.22,true);
  spire(.847,2.34,-.135,.163,1.071,.038,.045,.52);
  spire(-.321,2.365,-.378,.219,1.19,-.102,-.038,.56);
  spire(.244,2.381,-.388,.242,1.46,.024,-.079,.79);
  spire(-.436,2.367,.262,.163,1.167,.053,.088,.49);
  spire(.285,2.397,.371,.232,1.115,.024,.048,.32,true);
  spire(-.049,2.396,.414,.178,.813,-.022,.052,.74);
  spire(-.62,2.373,.373,.135,.773,.04,.008,.28);
  spire(.668,2.383,.249,.161,.872,.053,.014,.38);
  spire(-.887,2.353,-.135,.117,.854,-.052,.028,.37);
  // Secondary drips grown from damp ribs, including hollow-looking soda straws.
  for(const args of [
    [-.295,1.914,.145,.106,.992,-.022,.015,.79,true],
    [.047,1.907,.142,.114,.829,.016,.037,.45],
    [.375,1.992,-.013,.112,.912,-.066,.051,.64],
    [.585,1.929,.062,.102,.674,.022,.024,.36],
    [-.77,1.932,.143,.092,.715,-.064,.072,.18],
    [-.573,2.313,-.295,.138,.74,.014,-.04,.9],
    [.703,2.33,-.36,.117,.637,.058,.004,.34],
    [-.071,2.362,-.49,.146,.786,.032,-.051,.32],
    [.126,2.318,.52,.081,.548,.005,.018,.33],
    [-.256,2.301,.461,.084,.607,-.034,.027,.63],
    [.467,2.335,.363,.081,.695,.026,.043,.51],
    [-.028,1.199,-.003,.072,.659,.085,.033,.46],
    [-.08,2.316,.265,.124,1.194,-.061,-.064,.62],
    [.498,2.307,.112,.114,.935,.045,.003,.5],
    [-.78,2.373,.209,.152,.692,-.054,.037,.15]
  ]) spire(...args);

  for(const b of [wall,lime,wet,water]) {
    const geo=new THREE.BufferGeometry();
    for(const [key,arr,n] of [['position',b.points,3],['normal',b.normals,3],['uv',b.uv,2],['color',b.colors,3]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:b.roughness});
    mat.name=b.name;const m=new THREE.Mesh(geo,mat);m.name=mat.name;group.add(m);
  }
  return group;
}
