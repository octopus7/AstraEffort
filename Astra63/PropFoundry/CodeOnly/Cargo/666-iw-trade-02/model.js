import * as THREE from 'three';

export const view = [.24,1.34,.62];

// The dispatch clerk punches the tally pip and applies a dated ink cachet.
// The two pieces share the tag's placement and can be reset independently of it.
export function setState(root,active) {
  root.getObjectByName('Dispatch punch core').visible = !active;
  root.getObjectByName('Dispatch cachet').visible = !!active;
}

function drawAtlas() {
  if (typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  const W=1024,H=1152;
  canvas.width=W; canvas.height=H;
  const c=canvas.getContext('2d');
  let state=666;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  // Quarter-sawn maple. The two faces and the end-grain strip have their own UV areas.
  const pixels=c.createImageData(W,H);
  for(let j=0;j<H;j++){
    const wash=random()*5;
    for(let i=0;i<W;i++){
      const k=4*(j*W+i);
      const t=j+3.4*Math.sin(i*.014+j*.023)+6*Math.sin(j*.041+i*.007)+
        6*Math.exp(-((i-746)**2/14000+(j-73)**2/1600));
      const pore=13*Math.max(0,Math.sin(t*.78+i*.005))**9;
      const tone=7*Math.sin(t*.21)+4*Math.cos(t*.31)-pore+wash+(random()-.5)*13;
      pixels.data[k]=212+tone;
      pixels.data[k+1]=157+tone;
      pixels.data[k+2]=93+tone*.8;
      pixels.data[k+3]=255;
    }
  }
  c.putImageData(pixels,0,0);
  const ink='#183f3c', dark='#3e2c20', cream='#f6dfa4', oxide='#983f28';
  function stroke(points,width,color,close=false) {
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(close)c.closePath();
    c.lineWidth=width; c.strokeStyle=color; c.stroke();
  }
  function type(text,x,y,font,color,max) {
    c.font=font; c.fillStyle=color; c.textAlign='center'; c.textBaseline='middle';
    c.fillText(text,x,y,max);
  }
  function ring(x,y,r,w,col) {
    c.beginPath(); c.arc(x,y,r,0,2*Math.PI);
    c.strokeStyle=col; c.lineWidth=w; c.stroke();
  }
  function trim() {
    c.fillStyle=oxide; c.fillRect(211,0,24,512);
    c.fillStyle=dark; c.fillRect(201,0,4,512);
    c.lineJoin='round';
    stroke([[40,158],[160,34],[982,34],[982,478],[160,478],[40,354]],5,dark,true);
    stroke([[52,162],[165,46],[970,46],[970,466],[165,466],[52,350]],2,dark,true);
    ring(147,256,74,5,dark);
    ring(147,256,68,1.7,dark);
  }
  trim();
  type('M E R I D I A N    L I N E',602,95,'bold 51px Georgia, serif',dark,630);
  c.fillStyle=ink; c.fillRect(264,146,681,218);
  c.strokeStyle=cream; c.lineWidth=3; c.strokeRect(274,156,661,198);
  ring(381,255,76,5,cream);
  ring(381,211,12,8,cream);
  stroke([[381,223],[381,311]],10,cream);
  stroke([[349,238],[413,238]],9,cream);
  stroke([[328,263],[343,284],[381,309],[419,284],[434,263]],9,cream);
  stroke([[326,281],[328,262],[347,268]],7,cream);
  stroke([[415,268],[434,262],[436,281]],7,cream);
  stroke([[485,180],[485,330]],3,cream);
  type('264',706,263,'bold 209px "Times New Roman", serif',cream,400);
  type('E A S T   Q U A Y',582,416,'bold 54px Georgia, serif',ink,508);
  ring(905,433,21,3,dark);
  c.save(); c.translate(0,512);
  trim();
  type('CONSIGNMENT',600,99,'bold 61px Georgia, serif',ink,623);
  stroke([[280,142],[922,142]],6,ink);
  type('BERTH',396,190,'bold 34px Georgia, serif',dark,192);
  type('WEIGHT',760,190,'bold 34px Georgia, serif',dark,192);
  type('C 4',396,281,'italic bold 106px Georgia, serif',ink,230);
  type('36 lb',760,281,'italic bold 106px Georgia, serif',ink,267);
  stroke([[566,166],[566,340]],4,dark);
  stroke([[280,353],[922,353]],5,ink);
  type('M. L.     •     1 9 0 4',588,408,'bold 44px Georgia, serif',oxide,552);
  c.restore();
  // Small skips in the ink and grain-following rubbed spots.
  for(let i=0;i<5300;i++){
    const x=random()*W, y=random()*1024;
    c.fillStyle=random()>.55?'rgba(246,206,139,.32)':'rgba(73,43,24,.19)';
    c.fillRect(x,y,1+random()**5*13,.6+random()*1.4);
  }
  for(let i=0;i<90;i++){
    const x=random()*W, y=random()*1024;
    stroke([[x,y],[x+16,y-1.7],[x+29+random()*30,y-1.3]],.7+random()*1.6,'rgba(241,193,109,.33)');
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Meridian Line painted cargo tally • front back and grain';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function dispatchInk() {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.translate(256,256); c.rotate(-.31);
  c.fillStyle=c.strokeStyle='#a12316';
  for(const [r,w] of [[231,13],[210,5],[145,6]]){
    c.beginPath(); c.arc(0,0,r,0,Math.PI*2); c.lineWidth=w; c.stroke();
  }
  c.clearRect(-254,-59,508,118);
  c.lineWidth=9; c.strokeRect(-244,-58,488,116);
  c.font='bold 88px Georgia, serif'; c.textAlign='center'; c.textBaseline='middle';
  c.fillText('SHIPPED',0,6,462);
  c.font='bold 34px Georgia, serif';
  c.fillText('17 AUG',0,-92); c.fillText('1904',0,97);
  c.font='bold 39px Georgia, serif';
  c.fillText('M  •  L',0,177); c.fillText('M  •  L',0,-173);
  let seed=5;
  for(let i=0;i<1600;i++){
    seed=(Math.imul(seed,16807)+13)>>>0;
    c.clearRect((seed%518)-259,((seed>>>14)%518)-259,3+(i%4),1+i%3);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.name='August 1904 shipping cachet';
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Wooden cargo tally with hemp tie';
  const tag=new THREE.Group();
  tag.name='Maple tally and binding';
  const slope=.032;
  tag.rotation.z=-slope;
  tag.position.set(.037,.082*Math.sin(slope),0);
  root.add(tag);
  function finish(name,color,metalness,roughness,extra={}) {
    return Object.assign(new THREE.MeshStandardMaterial({color,metalness,roughness,...extra}),{name});
  }
  const atlas=drawAtlas();
  const maple=finish('Oil sealed maple and letterpress ink',atlas?0xffffff:0xd2a266,.02,.61,{map:atlas});
  const brass=finish('Rolled brass eyelet',0xc48b42,.72,.33);
  const worn=finish('Polished inner rim of eyelet',0xe3b865,.68,.3);
  const patina=finish('Oxide in the rolled seam',0x64412a,.42,.58);
  const punch=finish('Wooden tally pip',0xd5a260,.02,.59);
  const wax=finish('Waxed red linen whipping',0x8c3723,.03,.68);
  function add(name,g,m,parent=tag) {
    g.scale(.001,.001,.001);
    for(const attr of Object.values(g.attributes)) {
      if(!attr.array.every(Number.isFinite)) throw new Error('Invalid tally geometry');
    }
    const mesh=new THREE.Mesh(g,m);
    mesh.name=name; parent.add(mesh); return mesh;
  }
  const outline=new THREE.Shape();
  outline.moveTo(-82,-19);
  outline.lineTo(-82,19);
  outline.quadraticCurveTo(-82,21,-80,23);
  outline.lineTo(-63,39);
  outline.quadraticCurveTo(-61,41,-58,41);
  outline.lineTo(77,41);
  outline.quadraticCurveTo(82,41,82,36);
  outline.lineTo(82,-36);
  outline.quadraticCurveTo(82,-41,77,-41);
  outline.lineTo(-58,-41);
  outline.quadraticCurveTo(-61,-41,-63,-39);
  outline.lineTo(-80,-23);
  outline.quadraticCurveTo(-82,-21,-82,-19);
  for(const [x,y,r] of [[-60,0,7.8],[64.5,-29,3.7]]) {
    const h=new THREE.Path();
    h.absarc(x,y,r,0,Math.PI*2,true);
    outline.holes.push(h);
  }
  const plank=new THREE.ExtrudeGeometry(outline,{depth:5.2,bevelThickness:1,
    bevelSize:1,bevelSegments:3,curveSegments:12});
  plank.translate(0,0,1);
  const {position:p,normal:n,uv}=plank.attributes;
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(Math.abs(n.getZ(i))>.99) {
      const line=n.getZ(i)>0 ? 256-y*512/84 : 768+y*512/84;
      uv.setXY(i,.5+x/168,1-line/1152);
    } else {
      const h=Math.abs(n.getX(i))>.7?y:x;
      uv.setXY(i,.5+h/168,(6+z*16)/1152);
    }
  }
  plank.rotateX(-Math.PI/2);
  add('Clipped maple blank',plank,maple);
  const core=new THREE.Group();
  core.name='Dispatch punch core'; core.position.set(.0645,0,.029); tag.add(core);
  const plug=new THREE.CylinderGeometry(2.74,2.74,7.19,24);
  plug.translate(0,3.6,0);
  add('Removable tally pip',plug,punch,core);
  const cachet=new THREE.Group();
  cachet.name='Dispatch cachet'; cachet.position.set(.033,.007235,.012); tag.add(cachet);
  const map=dispatchInk();
  const ink=finish('Dried vermilion dispatch ink',0xffffff,0,.82,{transparent:true,opacity:.92,map,depthWrite:false});
  const mark=new THREE.PlaneGeometry(54,54);
  mark.rotateX(-Math.PI/2);
  if(map)add('Dispatch impression',mark,ink,cachet);

  function rolled(name,pairs,material) {
    const g=new THREE.LatheGeometry(pairs.map(([r,y])=>new THREE.Vector2(r,y)),48);
    g.translate(-60,0,0); add(name,g,material);
  }
  rolled('Crimped grommet',[[5.7,7.85],[5.3,7.5],[5.3,-.15],[5.7,-.73],[7,-.98],
    [9.4,-.7],[10,-.3],[10,.04],[6.75,.12],[6.75,7.14],[10.3,7.16],[10.6,7.48],
    [10.4,7.78],[9.5,8.04],[7.1,8.43],[5.7,7.85]],brass);
  for(const [r,s,y,m] of [[6.7,.53,8.12,worn],[9.38,.19,8.05,patina],[8.78,.13,8.16,worn]]) {
    const g=new THREE.TorusGeometry(r,s,7,44);
    g.rotateX(Math.PI/2);g.translate(-60,y,0);add('Eyelet rolled bead',g,m);
  }
  // A single closed three-ply cord passes through the bore, wraps around
  // the short edge and doubles back through the linen binding.
  const path=new THREE.CatmullRomCurve3([
    [-59,3.5,0],[-59.8,8.1,0],[-64.6,10.35,-.1],[-72,10.07,-.4],
    [-82,9.15,-1.2],[-90,6.1,-1.25],[-96,3,-1.65],[-104,.5,-2.2],
    [-117,-3.4,-10.5],[-134,-4.6,-16.8],[-151,-5.1,-12.5],[-157,-5.5,-2],
    [-153,-5.1,10.6],[-138,-4.8,17.3],[-120,-4.1,14],[-104,-.2,2.4],
    [-96,1,1.8],[-89,-.2,.75],[-82,-1.88,.2],[-73,-2.32,0],
    [-66,-2.64,0],[-60,-1.95,0]
  ].map(p=>new THREE.Vector3(...p)),true);
  const steps=304,frames=path.computeFrenetFrames(steps,true);
  for(let strand=0;strand<3;strand++) {
    const pts=[];
    for(let i=0;i<steps;i++) {
      const t=i/steps,a=(t*22+strand/3)*Math.PI*2;
      pts.push(path.getPointAt(t).addScaledVector(frames.normals[i],.82*Math.cos(a))
        .addScaledVector(frames.binormals[i],.82*Math.sin(a)));
    }
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),steps,1.01,7,true);
    add('Twisted hemp ply',g,finish(['Bleached flax','Honey hemp','Tar stained hemp'][strand],
      [0xe0bb7d,0xc89756,0xa9763d][strand],.01,.84));
  }
  const turns=[];
  for(let i=0;i<=160;i++) {
    const t=i/160,a=t*16*Math.PI;
    const x=-104+13.4*t;
    turns.push(new THREE.Vector3(x,.24+2.69*t+3.86*Math.cos(a),3.68*Math.sin(a)));
  }
  add('Whipped throat of loop',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(turns),160,.9,7,false),wax);
  setState(root,false);
  return root;
}
