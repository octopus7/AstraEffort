import * as THREE from 'three';

// A three-decker tinned lunch carrier. Dimensions below are in the
// tinsmith's millimetres. All buffers and hinge pivots are stored in metres.
export const view=[.63,.475,1];

export function setState(root,active){
  root.getObjectByName('Spring catch').rotation.z=active ? -2.29 : 0;
  root.getObjectByName('Hinged lid and clamp').rotation.z=active ? 1.82 : 0;
  root.getObjectByName('Folding carrying bow').rotation.x=active ? -1.51 : 0;
}

export function createProp(){
  const box=new THREE.Group();
  box.name='Three-tier tinned lunch carrier';
  const mm=.001;
  const surfaces=new Map();
  // Brush lines on the rolled metal run around the can, while the grain
  // on the turned grip follows the length of its spindle.
  function texture(wood){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=512;
    const ctx=canvas.getContext('2d');
    let seed=wood?43011:5703;
    const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    ctx.fillStyle=wood?'#fff2d8':'#fafbf9';ctx.fillRect(0,0,1024,512);
    if(wood){
      for(let i=0;i<580;i++){
        const x=r()*1024,y=r()*580-100;
        ctx.strokeStyle=r()>.2?'rgba(104,45,13,.13)':'rgba(255,244,195,.42)';
        ctx.lineWidth=.5+4*r();ctx.beginPath();ctx.moveTo(x,y);
        ctx.bezierCurveTo(x+17,y+104,x-22,y+210,x+5,y+390*r());ctx.stroke();
      }
    }else{
      for(let i=0;i<4600;i++){
        const x=r()*1140-120,y=r()*512;
        ctx.fillStyle=r()<.74?'rgba(78,87,85,.044)':'rgba(255,253,248,.57)';
        ctx.fillRect(x,y,8+r()*280,r()*1.35+.27);
      }
      for(let i=0;i<160;i++){
        const x=r()*1024,y=r()*512,w=2+r()*28;
        const grad=ctx.createRadialGradient(x,y,0,x,y,w);
        grad.addColorStop(0,'rgba(113,85,54,.082)');grad.addColorStop(1,'rgba(116,106,79,0)');
        ctx.fillStyle=grad;ctx.fillRect(x-w,y-w,w*2,w*2);
      }
      for(let k=0;k<205;k++){
        const x=1024*r(),y=512*r(),l=3+13*r();
        ctx.strokeStyle='rgba(91,78,63,.13)';ctx.lineWidth=.55;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+l,y+(r()-.5)*l);ctx.stroke();
      }
    }
    const t=new THREE.CanvasTexture(canvas);
    t.name=wood?'Oak growth lines':'Horizontal tinplate brushing';
    t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
    return t;
  }
  const tinplate=texture(false);
  function finish(name,colour,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color:colour,roughness,metalness,vertexColors:true,map});
  }
  const tin=finish('Brushed silver tinplate',0xb8c4c2,.65,.37,tinplate);
  const rim=finish('Burnished rolled tin edges',0xe4e3d7,.76,.25);
  const interior=finish('Satin tinned lining',0xc7c9bd,.49,.41,tinplate);
  const seam=finish('Tarnished solder seams',0x505953,.68,.48);
  const enamel=finish('Bottle green baked enamel',0x17645c,.22,.29);
  const stripe=finish('Ivory enamel lining',0xe7d8a8,.21,.32);
  const steel=finish('Blued spring steel',0x394d50,.64,.35);
  const brass=finish('Honey brass hinge furniture',0xd29444,.69,.29);
  const darkBrass=finish('Worn bronze catches',0x956230,.61,.39);
  const wood=finish('Oiled oak hand grip',0xac602c,.035,.44,texture(true));
  function assembly(parent,name,x=0,y=0,z=0){
    const group=new THREE.Group();group.name=name;
    group.position.set(x*mm,y*mm,z*mm);
    parent.add(group);return group;
  }
  function collection(group,material){
    if(!surfaces.has(group))surfaces.set(group,new Map());
    const list=surfaces.get(group);
    if(!list.has(material))list.set(material,{pos:[],normal:[],uv:[],c:[]});
    return list.get(material);
  }
  function vertex(batch,p,n,uv,shade){
    batch.pos.push(p[0]*mm,p[1]*mm,p[2]*mm);
    batch.normal.push(...n);batch.uv.push(...uv);batch.c.push(shade,shade,shade);
  }
  // Positive local Y is the turning axis. Each entry contains radius,
  // height, the finish up to the next ring, and its lightness at the edge.
  function turned(group,origin,axis,rows,segments=48){
    const orient=([x,y,z])=>{
      switch(axis){
        case 'X':return [y,-x,z];
        case '-X':return [-y,x,z];
        case 'Z':return [x,-z,y];
        case '-Z':return [x,z,-y];
        default:return [x,y,z];
      }
    };
    const dist=[0];
    for(let j=1;j<rows.length;j++)dist.push(dist[j-1]+Math.hypot(rows[j][0]-rows[j-1][0],rows[j][1]-rows[j-1][1]));
    for(let j=0;j<rows.length-1;j++){
      const [r,y,mat,v=1]=rows[j],[R,Y,,w=1]=rows[j+1];
      const batch=collection(group,mat);
      const d=dist[j+1]-dist[j],dr=(R-r)/d,dy=(Y-y)/d;
      function put(k,i){
        const a=i/segments*2*Math.PI,s=Math.sin(a),c=Math.cos(a);
        const rad=k===0?r:R,h=k===0?y:Y;
        const p=orient([rad*s,h,rad*c]);
        vertex(batch,[p[0]+origin[0],p[1]+origin[1],p[2]+origin[2]],orient([dy*s,-dr,dy*c]),
          [i/segments,dist[j+k]/dist.at(-1)],k===0?v:w);
      }
      for(let i=0;i<segments;i++){
        if(r>0){put(0,i);put(0,i+1);put(1,i+1)}
        if(R>0){put(0,i);put(1,i+1);put(1,i)}
      }
    }
  }
  // A small, centred extrusion. The outline is expressed in the two
  // in-plane axes, so bent ears, latch plates and straps share this tool.
  function press(group,mat,axis,origin,outline,depth,edge=.52){
    const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:depth-2*edge,steps:1,bevelEnabled:true,
      bevelThickness:edge,bevelSize:edge,bevelSegments:1,curveSegments:2});
    geo.translate(0,0,edge-depth/2);
    if(axis==='X')geo.rotateY(Math.PI*.5);
    const {position:p,normal:n,uv}=geo.attributes;
    const batch=collection(group,mat);
    for(let j=0;j<p.count;j++){
      vertex(batch,[origin[0]+p.getX(j),origin[1]+p.getY(j),origin[2]+p.getZ(j)],
        [n.getX(j),n.getY(j),n.getZ(j)],[uv.getX(j)/100,uv.getY(j)/100],1);
    }
    geo.dispose();
  }
  function plate(group,mat,axis,p,w,h,d,clip=2,edge=.44){
    const x=w/2-edge,y=h/2-edge;
    press(group,mat,axis,p,[[-x,-y+clip],[-x+clip,-y],[x-clip,-y],[x,-y+clip],[x,y-clip],[x-clip,y],[-x+clip,y],[-x,y-clip]],d,edge);
  }
  function wire(group,mat,points,r,n=24){
    const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)),false,'centripetal');
    const pipe=new THREE.TubeGeometry(curve,n,r,10,false);
    const g=pipe.toNonIndexed(),{position:p,normal:nor,uv}=g.attributes,b=collection(group,mat);
    for(let i=0;i<p.count;i++){
      vertex(b,[p.getX(i),p.getY(i),p.getZ(i)],[nor.getX(i),nor.getY(i),nor.getZ(i)],[uv.getX(i),uv.getY(i)],1);
    }
    pipe.dispose();g.dispose();
  }
  function pin(group,o,axis,r,len,material=brass){
    turned(group,o,axis,[[0,0,material],[r*.9,0,material],[r,.31,material],[r,len-.3,material],
      [r*.8,len,material],[0,len]],14);
  }
  function rivet(group,o,axis,r){
    turned(group,o,axis,[[0,0,steel],[r*1.14,0,steel],[r*1.14,.3,brass],[r,.54,brass],
      [r*.9,1.18,brass],[r*.6,1.67,brass],[0,1.91]],12);
  }
  // The recessed foot seats in the rolled rim immediately below it.
  // The return of the sheet runs down into each bowl and across its floor.
  for(let tier=0;tier<3;tier++){
    const tray=assembly(box,['Lower dinner pan','Middle stacking pan','Upper stacking pan'][tier],0,tier*47,0);
    turned(tray,[0,0,0],'Y',[
      [0,2.3,tin],[44,2.3,tin],[45,1.5,rim],[46,1.3,rim],[47.5,2.3,tin],[68,2.3,tin],
      [70,1.9,tin],[72,.35,rim],[73.2,0,rim],[75.3,0,rim],[76.9,.68,tin],[77.7,2.5,tin],
      [78.7,2.92,seam,.65],[81.01,3,rim,.84],[81.8,4.05,rim],[81.9,5.52,rim],[81.12,6.38,tin],
      [79.82,6.85,tin,.8],[79.82,9.05,tin],[80.69,10.06,tin],[80.72,11.67,tin],[80.02,12.45,tin],
      [80.72,31.65,tin],[81.55,32.41,rim],[81.5,33.75,seam,.95],[80.96,34.43,enamel,.85],
      [81.02,37.35,stripe],[81.06,38.19,enamel],[81.22,43.78,seam,.88],[81.45,44.53,rim,.86],
      [82.61,45.1,rim],[83.26,46.61,rim],[83.04,48.13,rim],[82.27,49.24,rim],
      [81.01,50,rim],[80.03,49.86,interior],[79.21,48.78,interior,.8],[79.14,44.12,interior],
      [78.12,13.43,interior],[77.32,9.84,interior],[74.88,6.78,interior],[71.51,5.14,interior],
      [66.3,4.62,interior],[0,4.62]
    ],44);
    // A folded and soldered lap at the back of each can.
    plate(tray,tin,'Z',[0,22.09,-80.33],4.46,18.61,1.02,.72,.18);
  }
  // A pair of steel cheeks riveted through the bottom can retain the
  // stack. The hinge is on the left, sprung retaining clasp on the right.
  const frame=assembly(box,'Riveted carrier cheeks');
  for(const side of [-1,1]){
    const axis=side===1?'X':'-X';
    plate(frame,steel,'X',[85.20*side,21,0],23,25,11.25,4.14,.82);
    plate(frame,steel,'X',[88.74*side,87.2,0],16.92,139.5,3.12,2.3,.48);
    plate(frame,tin,'X',[90.27*side,71.9,0],11.45,76.65,1.02,1.35,.27);
    for(const z of [-6,6])rivet(frame,[90.74*side,19,z],axis,3.1);
    for(const y of [57.5,105])rivet(frame,[90.75*side,y,0],axis,2.15);
    plate(frame,steel,'X',[86.99*side,130,0],19.38,14.5,6.63,3.13,.6);
  }
  // The pressed lid and upper crosspiece lift about a real barrel hinge.
  const cover=assembly(box,'Hinged lid and clamp',-89,159);
  const lid=assembly(cover,'Fluted enamel cover',89,-159);
  turned(lid,[0,0,0],'Y',[
    [0,160.65,interior],[36,160.65,interior],[46,159.72,interior],[63.8,155.82,interior],
    [73.4,151.87,interior],[78.3,147.38,interior],[79.6,144.05,seam],[83.32,143.78,seam],
    [83.72,141.49,rim],[84.6,141.01,rim],[85.67,141.4,rim],[86.13,142.49,rim],
    [85.74,143.84,enamel],[85.09,144.48,enamel],[84.87,147.54,enamel],[83.91,149.21,enamel],
    [81.71,150.69,enamel],[78.68,151.49,stripe],[77.71,152.08,enamel],[75.69,152.81,enamel],
    [74.13,154.43,enamel],[71.62,155.76,enamel],[64.46,158.14,enamel],[60.75,158.8,brass],
    [59.44,159.11,enamel],[56.83,159.1,enamel],[53.06,158.8,enamel,.79],[51.1,159.34,enamel],
    [49.72,161.06,enamel],[47.61,162.19,enamel],[42.22,163.06,enamel],[0,163.14]
  ],52);
  press(lid,steel,'Z',[0,0,0],[
    [-89,157.1],[-76,157.1],[-51,163.9],[-40,164.7],[40,164.7],[51,163.9],[76,157.1],[94,157.1],
    [94,161.27],[76.6,161.27],[52.3,168.12],[40,169.05],[-40,169.05],[-52.3,168.12],[-76.6,161.27],[-89,161.27]
  ],16.22,.55);
  for(const side of [-1,1]){
    plate(lid,darkBrass,'Z',[side*32,163.98,0],13.6,1.68,13.67,.38,.16);
    rivet(lid,[side*32,169.58,0],'Y',3.44);
    plate(lid,brass,'X',[side*60,171.17,0],15,24.1,4.43,3.45,.58);
    pin(lid,[side*57.5,178,0],side===1?'X':'-X',3.16,11.64);
    rivet(lid,[side*69.09,178,0],side===1?'X':'-X',3.75);
  }
  // Three knuckles around a full-length brass hinge pin.
  pin(frame,[-89,159,-14.4],'Z',2.78,28.8);
  pin(lid,[-89,159,-7.82],'Z',5.59,15.64,darkBrass);
  for(const s of [-1,1]){
    plate(frame,steel,'X',[-88.42,151.2,s*10.89],5.54,17.32,4.66,1.53,.41);
    pin(frame,[-89,159,s*8.04],s>0?'Z':'-Z',5.28,5.72);
    rivet(frame,[-89,159,s*13.9],s>0?'Z':'-Z',2.52);
  }
  // The catch has an inward-folded lip so the clamp cannot jump free.
  plate(frame,steel,'X',[89.23,121,0],23.02,13.94,6,2.77,.66);
  pin(frame,[92,122,-12.56],'Z',3.18,25.12);
  const latch=assembly(box,'Spring catch',92,122);
  press(latch,brass,'Z',[0,0,0],[
    [-2,-2],[1.8,-3.3],[4.25,-1.6],[5.74,24.61],[6.21,34.15],[8.96,37.84],
    [8.96,40.56],[6.31,42.72],[-5.24,42.72],[-5.24,39.87],[2.71,39.87],
    [2.71,34.16],[1.12,9.01],[-2.72,4.4]
  ],15.18,.49);
  pin(latch,[0,0,-8.18],'Z',4.87,16.36,darkBrass);
  for(const s of [-1,1])rivet(frame,[92,122,s*12.47],s>0?'Z':'-Z',2.8);
  for(let k=0;k<4;k++)plate(latch,darkBrass,'X',[5.06+.18*k,14.5+3.3*k,0],11.46,1.48,1.37,.23,.21);

  const bow=assembly(cover,'Folding carrying bow',89,19);
  wire(bow,rim,[[-65.91,0,0],[-65.91,24,0],[-64.34,34.12,0],[-58.67,41.7,0],[-48,45,0],[-30,45,0],
    [30,45,0],[48,45,0],[58.67,41.7,0],[64.34,34.12,0],[65.91,24,0],[65.91,0,0]],2.92,48);
  for(const s of [-1,1]){
    plate(bow,rim,'X',[s*65.91,3.1,0],10.59,16.85,5.36,2.77,.71);
  }
  turned(bow,[0,45,0],'X',[
    [0,-47.71,brass],[6.39,-47.71,brass],[7.9,-46.76,brass],[8.45,-43.1,darkBrass],[8.49,-42.25,wood],
    [9.06,-41.28,wood],[9.33,-38.14,wood],[8.32,-36.86,wood,.51],[9.23,-35.41,wood,.94],
    [9.72,-27.13,wood],[10.46,-14.45,wood],[10.74,0,wood],[10.46,14.45,wood],[9.72,27.13,wood],
    [9.23,35.41,wood,.94],[8.32,36.86,wood,.51],[9.33,38.14,wood],[9.06,41.28,wood],
    [8.49,42.25,darkBrass],[8.45,43.1,brass],[7.9,46.76,brass],[6.39,47.71,brass],[0,47.71]
  ],24);
  for(const [group,list] of surfaces)for(const [material,b] of list){
    const g=new THREE.BufferGeometry();
    for(const [key,array,size] of [['position',b.pos,3],['normal',b.normal,3],['uv',b.uv,2],['color',b.c,3]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
    }
    const mesh=new THREE.Mesh(g,material);mesh.name=material.name;
    group.add(mesh);
  }
  setState(box,false);
  return box;
}
