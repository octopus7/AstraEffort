import * as THREE from 'three';

export const view=[.31,.50,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Enamel chamber pot with forget-me-nots';
  root.scale.setScalar(.001);
  const pi=Math.PI, V=THREE.Vector3;
  let seed=740;
  function rng(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function glaze(blue=false){
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=blue?128:512;
    const c=canvas.getContext('2d');
    c.fillStyle=blue?'#194978':'#ffefd4';c.fillRect(0,0,2048,canvas.height);
    function brush(d,ink,w){
      const p=new Path2D(d);c.strokeStyle=ink;c.lineWidth=w;c.lineCap='round';c.stroke(p);
    }
    function leaf(x,y,a,len,w,tint){
      c.save();c.translate(x,y);c.rotate(a);
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.18,-w,len*.5,-w,len,-4);
      c.quadraticCurveTo(len*.26,w*1.4,0,0);
      c.fillStyle=tint;c.fill();
      c.beginPath();c.moveTo(3,0);c.quadraticCurveTo(len*.25,-w*.1,len*.83,-2);
      c.lineWidth=1.7;c.strokeStyle='#c9d6b3';c.stroke();
      c.restore();
    }
    function bloom(x,y,r,angle,pale=false){
      c.save();c.translate(x,y);c.rotate(angle);
      for(let t=0;t<5;t++){
        c.rotate(pi*.4);c.beginPath();c.moveTo(0,0);
        c.bezierCurveTo(r*.6,-r*.71,r*1.23,-r*.39,r*.96,0);
        c.bezierCurveTo(r*1.02,r*.43,r*.38,r*.68,0,0);
        const color=c.createLinearGradient(0,0,r,0);
        color.addColorStop(0,pale?'#346c8e':'#1b436b');
        color.addColorStop(.8,pale?'#85b7c7':'#34749b');
        color.addColorStop(1,pale?'#6099ab':'#255682');
        c.fillStyle=color;c.fill();c.strokeStyle='#225376';c.lineWidth=1.7;c.stroke();
        c.strokeStyle='#aec7c59e';c.lineWidth=1.95;c.beginPath();
        c.moveTo(2,0);c.quadraticCurveTo(r*.42,r*.03,r*.72,r*.15);c.stroke();
        c.beginPath();c.ellipse(r*.21,0,r*.18,r*.087,0,0,pi*2);c.fillStyle='#ffedba';c.fill();
      }
      c.beginPath();c.arc(0,0,r*.171,0,pi*2);c.fillStyle='#d48e31';c.fill();
      c.beginPath();c.arc(0,0,r*.077,0,pi*2);c.fillStyle='#783c24';c.fill();
      c.restore();
    }
    function spray(cx,y,scale){
      c.save();c.translate(cx,y);c.scale(scale,scale);
      const stem='#31696b',sage='#639285',teal='#286265';
      brush('M-79 98 Q-26 29 48 47 Q116 64 168 -13 M-66 83 Q-37 43 -115 21 M-17 46 Q0 0 -13 -65 M-5 30 Q48 8 54 -42',stem,5.2);
      brush('M-56 64 Q-133 108 -173 32 M46 49 Q89 21 95 -18 M-57 55 Q-80 7 -73 -59',teal,3.3);
      leaf(-65,76,2.73,64,15,sage);leaf(-47,67,.27,78,18,teal);
      leaf(-120,70,-1.85,61,13,sage);leaf(-120,28,-2.8,63,14,teal);
      leaf(-66,26,-2.37,84,17,teal);leaf(-12,31,-2.12,80,20,sage);
      leaf(-7,-31,-2.19,81,14,teal);leaf(-8,-19,-1.05,71,15,sage);
      leaf(23,46,.54,70,17,sage);leaf(39,44,-.93,81,23,teal);
      leaf(97,42,.02,82,16,teal);leaf(105,31,-1.35,72,14,sage);
      leaf(149,7,-.39,44,10,teal);leaf(-147,60,3,53,10,sage);
      bloom(-105,22,34,-.6,true);bloom(-79,-40,30,.17);
      bloom(105,5,34,-.45,true);bloom(68,-49,43,.75);
      bloom(-7,-57,46,-.3,true);bloom(-19,15,53,.3);
      bloom(160,-20,20,.12,true);bloom(-164,33,17,-.27);
      c.restore();
    }
    if(!blue){
      for(const [y,h] of [[95,5],[107,2],[421,3],[431,8]]){
        c.fillStyle='#23557a';c.fillRect(0,y,2048,h);
      }
      for(const x of [45,1069,2093])spray(x,262,1.01);
      spray(511,262,.58);
    }
    // Isolated worn spots expose dark steel inside an ochre edge.
    for(let i=0;i<(blue?46:22);i++){
      const x=2048*rng(),y=blue?16+rng()*96:rng()>.5?56+rng()*36:445+rng()*53;
      c.save();c.translate(x,y);c.rotate((rng()-.5)*.55);
      const r=.66+rng()**3*(blue?12:4);
      for(let k=0;k<3;k++){
        c.beginPath();c.ellipse(r*k*.33,(rng()-.5)*r,r*(k? .75:1),r*.63,0,0,pi*2);
        c.fillStyle=k===0?'#ad7546':'#443c34';c.fill();
      }
      c.restore();
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t;
  }
  const finish=(name,color,roughness,metalness,map=null)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const flowers=finish('Ivory enamel and blue flower transfer','#fff7eb',.29,.08,glaze());
  const band=finish('Rolled cobalt blue enamel','#d7e4ef',.245,.17,glaze(true));
  const white=finish('Warm ivory vitreous lining','#dfd7c9',.3,.07);
  const basin=finish('Cool grey ivory enamel in basin','#e3dccc',.31,.08);
  basin.vertexColors=true;
  const base=finish('Smoke blue enamel beneath foot','#ccd2cb',.46,.1);
  const navy=finish('Cobalt blue handle piping','#244e77',.27,.16);
  function mesh(name,g,m){
    const o=new THREE.Mesh(g,m);o.name=name;root.add(o);return o;
  }
  // Continuous double wall, from the recessed underside through the rolled
  // seat and back down the inside. Dimensions in millimetres.
  function spun(name,m,profile,steps=96){
    const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),steps,-pi,pi*2);
    const {uv,position}=g.attributes;
    if(m===flowers)for(let i=0;i<uv.count;i++)uv.setY(i,position.getY(i)/150);
    if(m===basin){
      const colors=[];
      for(let i=0;i<position.count;i++){
        const depth=THREE.MathUtils.clamp((132-position.getY(i))/122,0,1);
        colors.push(1-depth*.38,1-depth*.33,1-depth*.25);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    mesh(name,g,m);
  }
  spun('Underside with recessed foot',base,[[0,6],[63,6],[65,5],[70,5],[73,6],[89,6],[93,5],[94,2],[96,0]]);
  spun('Enamel foot roll',band,[[96,0],[101,0],[103,1.2],[104,3],[103.8,5],[102,7]]);
  spun('Deep drawn floral bowl',flowers,[[102,7],[103,10],[106,13],[110,16],[114,21],[118,28],
    [122,38],[124.5,50],[125.5,64],[125.5,80],[124.5,93],[122,108],[120,118],[120.6,123],
    [123,126],[128,129],[135,131],[141,132]]);
  spun('Blue rolled rim',band,[[141,132],[145,132.5],[148,134],[149.4,136],[149.5,138],
    [148.4,140.1],[145.7,141.4],[142.5,141.5],[139,140.6],[136.5,139.4]]);
  spun('Curved seat and washable interior',basin,[[136.5,139.4],[130,137.2],[123,134.5],[118,130.7],
    [116,126],[115.6,119],[118,108],[120.5,93],[121.5,80],[121.5,64],[120.5,51],[118,40],
    [114,30],[109,22],[102,16],[96,12.5],[87,10.8],[76,10.1],[0,10.1]]);

  // The carrying ear is stamped from a strip, wider at both welded terminals.
  const path=new THREE.CatmullRomCurve3([[118,113,0],[137,117,0],[161,113,0],[178,97,0],
    [183,78,0],[179,60,0],[164,45,0],[143,40,0],[120,43,0]].map(p=>new V(...p)));
  const section=[[3.5,0],[2.8,8],[1.9,10],[.2,11],[-1.6,10],[-2.5,8],
    [-2.5,-8],[-1.6,-10],[.2,-11],[1.9,-10],[2.8,-8],[3.5,0]];
  const segments=48,ring=section.length,vertices=[],uvs=[],indices=[],edges=[[],[]];
  for(let i=0;i<=segments;i++){
    const u=i/segments,point=path.getPointAt(u),tangent=path.getTangentAt(u);
    const out=new V(-tangent.y,tangent.x,0);
    const wide=1+Math.pow(2*u-1,8)*.42;
    for(let j=0;j<ring;j++){
      const [d,z]=section[j];
      const p=point.clone().addScaledVector(out,d);p.z=z*wide;
      vertices.push(p.x,p.y,p.z);uvs.push(u,j/(ring-1));
      if(j===3||j===8)edges[j===3?0:1].push(p);
      if(i<segments&&j<ring-1){
        const idx=i*ring+j;
        indices.push(idx,idx+1,idx+ring,idx+1,idx+ring+1,idx+ring);
      }
    }
  }
  const grip=new THREE.BufferGeometry();
  grip.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  grip.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  grip.setIndex(indices);grip.computeVertexNormals();
  mesh('Flattened ear handle',grip,white);
  for(const edge of edges){
    mesh('Rolled edge on ear',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),48,1.28,7,false),navy);
  }
  for(let [x,y,angle] of [[120.5,113,.19],[123.3,43,-.27]]){
    const pad=mesh('Enamelled handle weld',new THREE.SphereGeometry(1,24,12),white);
    pad.position.set(x,y,0);pad.rotation.z=angle;pad.scale.set(3.4,9,18);
  }
  return root;
}
