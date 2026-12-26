import * as THREE from 'three';

export const view=[.395,.36,1];
const {PI,sin,cos}=Math;
const tau=PI*2;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rgb=c=>new THREE.Color(c);

// The ceramic slip is painted on the wheel in millimetres. Leave uneven
// skirts where the glaze stops and the red earthenware shows through.
function paint() {
  if(typeof document==='undefined') return null;
  const c=document.createElement('canvas');
  c.width=1536;
  c.height=1024;
  const g=c.getContext('2d');
  g.setTransform(c.width/600,0,0,-c.height/310,0,c.height);
  let state=397177;
  const rand=()=>(state=Math.imul(state,1664525)+1013904223>>>0)/4294967296;
  const gradient=stops=>{
    const fill=g.createLinearGradient(0,0,0,310);
    for (const [y,col] of stops) fill.addColorStop(y/310,col);
    return fill;
  };
  const red=gradient([[0,'#9c503b'],[10,'#9e5031'],[19,'#cd794c'],[30,'#c07042'],[62,'#8a3f28']]);
  const slip=gradient([[0,'#bd7e50'],[30,'#d69765'],[52,'#e5b981'],
    [82,'#f2d49a'],[102,'#f5dfad'],[136,'#f4d79e'],[160,'#edc783']]);
  const sea=gradient([[108,'#142e3a'],[139,'#14424c'],[154,'#186567'],[179,'#25817c'],
    [201,'#46948a'],[220,'#257574'],[252,'#1b5e66'],[271,'#287b7b'],[279,'#114051'],
    [289,'#14495a'],[296,'#236975'],[300,'#205d66'],[303,'#b6814e'],[308,'#cc9c63']]);
  const lower=t=>35+1.9*sin(7*t)+.69*cos(13*t)+.78*sin(26*t)+.43*sin(60*t);
  const upper=t=>148+1.76*sin(6*t+.2)+1.15*cos(11*t)+.65*sin(19*t)+.31*sin(43*t)
    -5.8*Math.pow(.5+.5*cos(9*t+1.93),13)-3.7*Math.pow(.5+.5*sin(13*t+.25),20);
  function dip(edge,offset,color) {
    g.beginPath();
    g.moveTo(0,310);
    for(let i=0;i<=960;i++) g.lineTo(i*600/960,edge(tau*i/960)+offset);
    g.lineTo(600,310);
    g.closePath();
    g.fillStyle=color;
    g.fill();
  }
  g.fillStyle=red; g.fillRect(0,0,600,310);
  dip(lower,-1.7,'#98502e');
  dip(lower,-.44,'#d59153');
  dip(lower,.29,slip);
  dip(upper,-1.05,'#cca06c');
  dip(upper,-.24,'#183e47');
  dip(upper,1.8,sea);
  // Long runs of kaolin and copper oxide in the shoulder glaze.
  for(let j=0;j<2400;j++) {
    const x=rand()*600, y=rand()*305;
    g.fillStyle=j%2?'rgba(255,237,191,.039)':'rgba(63,31,25,.035)';
    g.beginPath();
    g.ellipse(x,y,.2+rand()*2.65,1.2+rand()**2*20,.04*(rand()-.5),0,tau);
    g.fill();
  }
  function stripe(y,w,col,drift) {
    g.fillStyle=col;
    g.beginPath();
    for(const s of [-1,1]) for(let i=0;i<=450;i++){
      const u=s<0?i/450:1-i/450;
      const a=tau*u;
      const h=y+drift*(.62*sin(a*3)+.34*cos(6*a+y*.3)+.17*sin(13*a+y*.54))
        +s*w*(.5+.042*sin(8*a+y*.8)+.021*cos(33*a+y));
      g.lineTo(u*600,h);
    }
    g.closePath();
    g.fill();
  }
  stripe(17,1.1,'#a35633',.37);
  stripe(25,1.6,'#dc8d57',.59);
  stripe(51,4.2,'#255961',.74);
  stripe(57,1.38,'#21505c',.89);
  stripe(135,1.9,'#285666',.84);
  stripe(269,1.9,'#edcd93',.66);
  stripe(274,1.13,'#d1a969',.44);
  stripe(300.9,1.1,'#dcbc7f',.58);

  // One painted olive sprig per sixth of the circumference. The brush
  // tapers slightly differently on each stroke and skips a little at the tip.
  function leaflet(x,y,rise,run,width,ink) {
    g.save();
    g.translate(x,y);
    g.rotate(Math.atan2(rise,run));
    const l=Math.hypot(rise,run);
    const h=width*(.86+.26*rand());
    g.fillStyle=ink;
    g.beginPath();
    g.moveTo(0,0);
    g.bezierCurveTo(.28*l,.62*h,.49*l,.75*h,l,.079*h);
    g.bezierCurveTo(.69*l,.05*h,.61*l,-.58*h,.21*l,-.25*h);
    g.lineTo(.02*l,0);
    g.fill();
    g.beginPath();
    g.moveTo(.04*l,0);
    g.quadraticCurveTo(.33*l,.25*h,.79*l,.13*h);
    g.quadraticCurveTo(.36*l,.18*h,.04*l,-.025*h);
    g.fillStyle='rgba(235,224,174,.56)';
    g.fill();
    g.restore();
  }
  const seamSeed=state;
  for(let i=0;i<=6;i++) {
    if(i===6) state=seamSeed;
    g.save();
    g.translate(32+100*i,95+1.6*sin(tau*i/6));
    g.rotate(.06*sin(i*PI/3));
    g.scale(1-.07*Math.abs(sin(i*PI/3)),1+.08*cos(i*PI/3));
    g.fillStyle='#19475a';
    g.beginPath();
    g.moveTo(-42,-17);
    g.bezierCurveTo(-28,-3,4,-8,30,19);
    g.bezierCurveTo(13,-4,-27,-7,-40,-20);
    g.fill();
    leaflet(-31,-11,24,-6,12,'#256660');
    leaflet(-23,-8,-17,22,13,'#2a716c');
    leaflet(-14,-5,28,4,15,'#185060');
    leaflet(-5,-3,-14,27,14,'#164c5c');
    leaflet(5,2,25,11,13,'#286e6b');
    leaflet(14,6,-5,28,13,'#337b6d');
    leaflet(22,12,12,24,11,'#224f5a');
    for(const [x,y,r] of [[-29,22,3.55],[-21,18,2.35],[32,-13,3.21],[40,-9,1.93]]) {
      g.beginPath();
      g.ellipse(x,y,r,r*.95,.25,0,tau);
      g.fillStyle='#b86134';
      g.fill();
    }
    g.restore();
  }
  // Subtle throwing marks, iron spots and occasional missing specks of slip.
  for(let j=0;j<230;j++) {
    const y=rand()*307;
    stripe(y,.08+rand()*.51,j%2?'rgba(255,219,160,.075)':'rgba(76,34,28,.064)',.53);
  }
  for(let j=0;j<2200;j++) {
    const x=rand()*600,y=rand()*304,r=.07+rand()**6*.52;
    g.beginPath();
    g.ellipse(x,y,r*1.28,r,0,0,tau);
    g.fillStyle=j%3?'rgba(98,49,24,.24)':'rgba(253,219,155,.28)';
    g.fill();
  }
  const map=new THREE.CanvasTexture(c);
  map.name='Sea green glaze | olive brushwork on cream slip';
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  map.wrapS=THREE.RepeatWrapping;
  return map;
}

export function createProp() {
  const group=new THREE.Group();
  group.name='빈 도기 물병';
  const map=paint();
  const body=new THREE.MeshStandardMaterial({name:'Wheel-thrown ceramic | copper glaze and cream slip',
    color:map?0xf8f8f8:0xdcaf79,map,roughness:.329,vertexColors:true});
  const foot=new THREE.MeshStandardMaterial({name:'Foot ring | unglazed red clay',map,
    color:map?0xffffff:0xae5031,roughness:.75,vertexColors:true});
  const interior=new THREE.MeshStandardMaterial({name:'Inside | dark celadon lining',
    vertexColors:true,roughness:.47});
  const handle=new THREE.MeshStandardMaterial({name:'Pulled handle | pooled teal glaze',
    vertexColors:true,roughness:.328});
  // Duplicate seam positions for UVs, average their normals to keep the
  // hand-thrown contour smooth all the way around.
  function sweep(mat,n,m,point) {
    const p=[],uv=[],col=[],ix=[];
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m;
      const [q,c,t=v]=point(u,v,i,j);
      p.push(q.x*.001,q.y*.001,q.z*.001);
      col.push(c.r,c.g,c.b);
      uv.push(u,t);
      if(i<n&&j<m) {
        const a=j*(n+1)+i, b=a+n+1;
        ix.push(a,a+1,b,a+1,b+1,b);
      }
    }
    if(mat===foot||mat===interior) {
      const start=mat===foot?0:m*(n+1), center=p.length/3;
      const sum=V(),sample=V();
      for(let i=start;i<start+n;i++) sum.add(sample.fromArray(p,3*i));
      p.push(sum.x/n,sum.y/n,sum.z/n);
      col.push(col[start*3],col[start*3+1],col[start*3+2]);
      uv.push(.5,uv[start*2+1]);
      for(let i=start;i<start+n;i++) {
        if(mat===foot) ix.push(center,i+1,i);
        else ix.push(center,i,i+1);
      }
    }
    const geom=new THREE.BufferGeometry();
    for(const [name,data,stride] of [['position',p,3],['color',col,3],['uv',uv,2]])
      geom.setAttribute(name,new THREE.Float32BufferAttribute(data,stride));
    geom.setIndex(ix);
    geom.computeVertexNormals();
    const normals=geom.getAttribute('normal');
    for(let j=0;j<=m;j++) {
      const i=j*(n+1);
      const q=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,i+n)).normalize();
      normals.setXYZ(i,q.x,q.y,q.z);
      normals.setXYZ(i+n,q.x,q.y,q.z);
    }
    const mesh=new THREE.Mesh(geom,mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  const base=[
    [.01,4.6,.58],[24,4.52,.66],[44,4,.78],[49,3.5,.65],[50,2.16,.58],
    [50.8,.68,.64],[52,0,.74],[57,0,.78],[59.6,.8,.83],[61.2,2.7,.88],[61.7,5,1],
    [61,6.7,.97],[59.1,8.4,.69],[59,10.3,.66],[60,12,.83],
    [63.5,15.4,.91],[65,17,.82],[66,18.7,.94],[70,24,.99],[73.7,30,1]
  ];
  const outside=[
    base[base.length-1],[77.3,36],[81.1,44],[84.5,52],[88.3,63],[91.1,74],
    [93.5,86],[94.9,98],[95.5,109],[95.2,119],[94,131],[92,141.3],[89.3,151.2],
    [85.8,160],[81.3,169],[75.2,177],[68,184.5],[60.5,191.2],[52.6,197.1],
    [45.5,202.8],[39.8,208.8],[36.4,214.9],[34.2,221],[33.2,228],[32.4,236],
    [31.7,244],[31.2,252],[31,260],[31.6,266],[32.2,269.7],[32.8,272.4],
    [33.1,274.9],[32.7,276.6,.89],[31.9,277.8,.74],[31.7,279.2,.71],
    [32.8,280.5,.91],[36.2,282],[39,284.3],[40.1,287.3],[40.3,291.6],
    [40.2,296],[39.1,299.1],[37.4,301.2],[34.6,302.9],[31,303.4],[28.1,302.9],
    [25.8,301.6],[24.55,299.7,.96],[23.9,297.2,.86],[23.7,294,.77]
  ];
  const inside=[
    outside[outside.length-1],[24,288,.54],[24.5,280,.38],[24.6,274,.27],
    [24.2,263,.19],[24.5,251,.13],[25.3,239,.102],[26.6,225,.074],[29,214,.06],
    [34,205,.051],[47,192,.051],[61,181,.05],[72,167,.048],[80,150,.046],
    [85,133,.045],[87,116,.042],[86.5,97,.042],[83,77,.041],[76,55,.04],
    [66,36,.04],[54,23,.039],[39,17.5,.039],[23,15,.038],[.01,15,.038]
  ];
  function turn(mat,profile) {
    sweep(mat,96,profile.length-1,(u,v,i,j)=>{
      const a=tau*u-PI;
      const [radius,y,shadow=1]=profile[j];
      const h=y+Math.min(y/33,1)*(.57*sin(3*a+y*.019)+.35*cos(2*a-y*.013)+.13*sin(a*7));
      // The handle was pressed into the vessel with two pads of wet clay.
      const contact=(center,dy,dx)=>Math.exp(-(((a-PI/2-.18)*radius/dx)**2+((y-center)/dy)**2));
      const pad=mat===body?contact(245,17.8,23.4)+contact(171,14.8,21.8):0;
      const r=radius*(1+.008*sin(3*a+y*.023)+.005*cos(5*a-y*.017)+.002*sin(9*a+y*.04))+5.1*pad;
      const x=r*sin(a)+1.65*(y/304)**2;
      const z=r*cos(a)+.54*sin(y*.029);
      const color=mat===interior?rgb(0x164353):rgb(0xffffff);
      color.multiplyScalar(shadow*(1-.55*pad)*(.986+.029*sin(a*3+y*.038)+.014*sin(8*a-y*.087)));
      return [V(x,h,z),color,y/310];
    });
  }
  turn(foot,base);
  turn(body,outside);
  turn(interior,inside);
  // A thumb-pulled loop with two shallow ridges and flattened pads pressed
  // into the clay while wet. Radii widen as each end meets the bottle.
  const path=[
    [29,245,11.3,11],[33,245,14.5,20],[40,250,12.7,17.2],[50,255,10.6,15.2],
    [62,258,9.7,13.5],[74,258,9.45,13.3],[85,254,9.4,13.5],[94.5,246,9.63,13.3],
    [100,235,9.75,13.3],[102,223,9.9,13.35],[101,209.5,10,13.8],[97.5,197,10.37,14.2],
    [92,185,10.7,14.8],[86,176.6,11.6,16.5],[80.4,171.7,12.3,18.8],[74,166,13.6,19.9],
    [69,161,12.7,18]
  ];
  const spine=new THREE.CatmullRomCurve3(path.map(([x,y])=>V(x,y,0)));
  const dimensions=new THREE.CatmullRomCurve3(path.map(([x,y,a,b],i)=>V(a,b,i)));
  const radial=V(cos(.18),0,-sin(.18)), side=V(sin(.18),0,cos(.18));
  const handleFrames=Array.from({length:49},(_,i)=>{
    const t=i/48,d=spine.getTangent(t);
    return [spine.getPoint(t),dimensions.getPoint(t),radial.clone().multiplyScalar(-d.y).add(V(0,d.x,0))];
  });
  sweep(handle,24,48,(u,v,i,j)=>{
    const [p,r,n]=handleFrames[j], a=tau*u;
    const ridge=1-.196*Math.pow(Math.max(0,cos(a)),13)+.07*cos(4*a);
    const width=Math.sin(a);
    const q=radial.clone().multiplyScalar(p.x).add(V(0,p.y,0))
      .addScaledVector(n,r.x*ridge*cos(a)).addScaledVector(side,r.y*width*(1+.11*cos(a)**2));
    const color=rgb(0x15505b).lerp(rgb(0x48978b),.43+.31*cos(v*5+1.43)+.17*sin(v*18.4+a));
    color.multiplyScalar((.6+.48*Math.sin(v*PI)**.45)*(.97-.17*cos(4*a)));
    return [q,color];
  });
  return group;
}
