import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.395,.245,1];

// Pull the door out to the left about its two pintles.
export function setState(root,active){
  root.getObjectByName('Register door').rotation.y=active?-Math.PI*.606:0;
  root.getObjectByName('Lock cam').rotation.z=active?-Math.PI*.5:0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Night watch patrol register';
  const V=(...a)=>new THREE.Vector3(...a), pi=Math.PI;
  const enamel=(name,color,metalness=.27,roughness=.46,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const green=enamel('Deep marine enamel','#215754',.39,.4);
  const edge=enamel('Worn green moulding','#39766a',.34,.41);
  const teal=enamel('Pine green lining','#2c4945',.24,.57);
  const black=enamel('Black iron weather seal','#202c2d',.35,.57);
  const bronze=enamel('Dark bronze fittings','#80502c',.64,.43);
  const brass=enamel('Polished brass hardware','#dda24c',.76,.29);
  const trim=enamel('Warm brass trim','#b58041',.65,.36);
  const rust=enamel('Seamed copper rain cap','#a55734',.62,.43);
  const copper=enamel('Rubbed copper lip','#da7d42',.69,.37);
  const red=enamel('Sealing wax red lacquer','#af3626',.34,.45);
  const glass=enamel('Window glass','#a2d5c7',.12,.16,{transparent:true,opacity:.105,depthWrite:false});
  const oak=enamel('Oil finished oak','#96542c',.02,.61);
  const fibre=enamel('Cut pencil wood','#ecbb77',.01,.72);
  const paper=enamel('Cream ledger leaves','#d9bf8c',0,.87);
  const sheet=enamel('Hand ruled watch sheet','#f5dfb0',0,.88);
  let seed=685;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function paint(m,w,h,draw){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    m.map=new THREE.CanvasTexture(canvas);m.map.colorSpace=THREE.SRGBColorSpace;
    m.map.wrapT=m.map.wrapS=THREE.RepeatWrapping;
    m.color.set(0xffffff);
  }
  paint(green,512,512,(ctx,w,h)=>{
    ctx.fillStyle='#205856';ctx.fillRect(0,0,w,h);
    for(let i=0;i<350;i++){
      const x=random()*w,y=random()*h;
      const haze=ctx.createRadialGradient(x,y,0,x,y,4+random()*43);
      haze.addColorStop(0,random()>.5?'rgba(96,156,134,.15)':'rgba(24,39,33,.17)');
      haze.addColorStop(1,'rgba(15,39,35,0)');
      ctx.fillStyle=haze;ctx.fillRect(x-48,y-48,96,96);
    }
    for(let i=0;i<4700;i++){
      ctx.fillStyle=random()>.5?'rgba(232,192,122,.22)':'rgba(23,30,22,.2)';
      ctx.fillRect(w*random(),h*random(),random()*2.7,random()*1.6);
    }
    for(let i=0;i<49;i++){
      const x=w*random(),y=h*random();
      for(let j=0;j<5;j++){
        ctx.fillStyle=j%2?'#ac6439a0':'#523727ad';
        ctx.fillRect(x+random()*6,y+random()*4,1+random()*3,random()*2);
      }
    }
  });
  // The actual record is an inked, ruled form, with night hours and a hand
  // at each checkpoint. All strokes, including the written figures, are paths.
  paint(sheet,800,1080,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,w,h);
    bg.addColorStop(0,'#cbb589');bg.addColorStop(.3,'#fff1c8');bg.addColorStop(.74,'#f8e6bb');bg.addColorStop(1,'#dfc490');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let i=0;i<38000;i++){
      c.fillStyle=random()>.5?'rgba(188,131,59,.13)':'rgba(246,237,210,.32)';
      c.fillRect(w*random(),h*random(),random()*4,random()*2.6);
    }
    const ink='#2e4547';
    const rule=(x,y,u,v,color,width)=>{
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    };
    c.lineCap='round';c.lineJoin='round';
    c.strokeStyle='#9c4532';c.lineWidth=4;c.strokeRect(42,128,716,891);
    c.lineWidth=1.5;c.strokeRect(50,136,700,875);
    for(let i=0;i<11;i++)rule(50,212+73*i,750,212+73*i,'#557677',2.1);
    for(const x of [154,322,586])rule(x,136,x,1011,'#87593d',2.6);
    for(const x of [147,329])rule(x,136,x,1011,'#bf835c',1.5);
    // Column pictograms of a route, clock, steel nib and a check.
    c.strokeStyle=ink;c.lineWidth=4;
    c.beginPath();c.arc(239,174,21,0,2*pi);c.moveTo(239,157);c.lineTo(239,174);c.lineTo(251,180);c.stroke();
    for(let i=0;i<3;i++){
      c.beginPath();c.arc(79+i*22,185-i*11,5,0,2*pi);c.stroke();
    }
    rule(83,182,120,166,ink,3);
    c.beginPath();c.moveTo(427,191);c.quadraticCurveTo(441,151,485,150);
    c.quadraticCurveTo(473,181,427,191);c.stroke();rule(417,197,469,161,ink,3);
    rule(653,172,667,189,ink,5);rule(667,189,695,155,ink,5);
    const digits=[
      [[7,0],[2,2],[0,8],[1,13],[5,15],[9,11],[10,5],[8,0],[5,0]],
      [[1,4],[6,0],[5,15],[2,15],[9,15]],
      [[0,4],[4,0],[9,1],[10,5],[1,14],[11,14]],
      [[1,2],[5,0],[9,2],[8,6],[4,7],[8,8],[10,11],[6,15],[0,13]],
      [[8,15],[9,0],[0,10],[11,10]],
      [[11,0],[2,0],[1,7],[6,6],[10,8],[8,13],[4,15],[0,13]],
      [[8,0],[5,1],[0,9],[1,13],[6,15],[10,11],[9,8],[4,7],[1,9]],
      [[0,1],[10,1],[3,15]],
      [[4,8],[9,4],[7,0],[2,1],[1,5],[9,10],[7,14],[2,15],[0,10],[6,6]],
      [[2,15],[9,8],[8,2],[5,0],[1,2],[1,7],[5,9],[9,7]]
    ];
    function write(value,x,y){
      c.strokeStyle=ink;c.lineWidth=3.4;
      for(const k of value){
        if(k===':'){
          for(const dy of [11,25]){c.fillStyle=ink;c.fillRect(x+6,y+dy,4,4);}
          x+=17;continue;
        }
        c.beginPath();
        for(const [u,v] of digits[Number(k)])c.lineTo(x+2.05*u-v*.35+random(),y+v*2.3+random()*2);
        c.stroke();x+=28;
      }
    }
    ['18:02','19:01','20:05','21:00','22:03','23:01','00:04'].forEach((time,i)=>{
      const y=229+i*73+random()*7;
      write(String(i+1),88,y);write(time,175,y);
      c.strokeStyle=i%3===2?'#5e473b':ink;c.lineWidth=3;
      c.save();c.translate(444,y+21);c.rotate((random()-.5)*.16);
      c.scale(.85+random()*.18,.73+random()*.45);c.translate(-444,-y-21);
      c.beginPath();c.moveTo(356,y+34);
      c.bezierCurveTo(441,y-27,428,y+8,382,y+38);
      c.bezierCurveTo(358,y+60,392,y-27,406,y+35);
      for(let j=0;j<6;j++){
        const x=405+j*19;
        c.bezierCurveTo(x+15,y+4+random()*17,x-7,y+54,x+19,y+25);
      }
      c.lineTo(542+random()*15,y+12+random()*16);c.lineTo(389+random()*22,y+43);c.stroke();
      c.restore();
      if(i!==6){rule(638,y+16,653,y+34,'#904431',5);rule(653,y+34,690,y-6,'#904431',5);}
    });
    c.strokeStyle='#ac5039a8';c.lineWidth=5;
    for(const r of [49,40]){c.beginPath();c.arc(663,754,r,0,2*pi);c.stroke();}
    c.beginPath();c.moveTo(646,740);c.lineTo(679,740);c.lineTo(679,763);c.lineTo(663,777);c.lineTo(646,763);c.closePath();c.stroke();
  });

  // Fabrication dimensions in mm. Each moving group is batched about its own pivot.
  const fixed=new THREE.Group(),door=new THREE.Group(),cam=new THREE.Group();
  fixed.name='Wall case and writing board';door.name='Register door';cam.name='Lock cam';
  const hinge=V(-205,0,81),key=V(149,92,86);
  root.add(fixed,door);door.add(cam);
  door.position.copy(hinge).multiplyScalar(.001);
  cam.position.copy(key).sub(hinge).multiplyScalar(.001);
  const bins=new Map([[fixed,new Map()],[door,new Map()],[cam,new Map()]]);
  let parent=fixed;
  function put(m,g,p=V()){
    g.translate(...p.toArray());
    if(m===green){
      const {position,normal,uv}=g.attributes;
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
        const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
        uv.setXY(i,(nx>nz?z:x)/510,(ny>nz&&ny>nx?z:y)/510);
      }
    }
    const bin=bins.get(parent);
    if(!bin.has(m))bin.set(m,[]);
    bin.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=1.8){
    put(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),V(x,y,z));
  }
  function rod(m,a,b,r,n=10,r2=r){
    const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r2,r,d.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
    put(m,g,a.clone().lerp(b,.5));
  }
  function stud(m,x,y,z,r,l,n=14){
    put(m,new THREE.CylinderGeometry(r,r,l,n).rotateX(pi/2),V(x,y,z));
  }
  function tube(m,points,r,n=22){
    put(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,8,false));
  }
  function screw(x,y,z,r=4){
    stud(brass,x,y,z,r,2,10);
    put(bronze,new THREE.BoxGeometry(r*1.49,.92,1).rotateZ(.49),V(x,y,z+1.15));
  }
  function cut(m,shape,z,d,b=1.2,n=5){
    put(m,new THREE.ExtrudeGeometry(shape,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:n}),V(0,0,z));
  }
  function rounded(x,y,w,h,r){
    const s=new THREE.Shape(),l=x-w/2,t=y+h/2,k=x+w/2,b=y-h/2;
    s.moveTo(l+r,b);s.lineTo(k-r,b);s.quadraticCurveTo(k,b,k,b+r);
    s.lineTo(k,t-r);s.quadraticCurveTo(k,t,k-r,t);s.lineTo(l+r,t);
    s.quadraticCurveTo(l,t,l,t-r);s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);
    return s;
  }
  function frame(m,x,y,w,h,r,wall,z,d){
    const s=rounded(x,y,w,h,r);s.holes.push(rounded(x,y,w-2*wall,h-2*wall,r-wall));
    cut(m,s,z,d,.7);
  }

  // Rear hanging rails have real through holes for four wall screws.
  box(teal,0,281,-63,405,521,21,6);
  for(const y of [102,465]){
    const rail=rounded(0,y,438,59,12);
    for(const side of [-1,1]){
      const slot=new THREE.Path();
      slot.absarc(side*191,y-5,9,0,2*pi,false);
      rail.holes.push(slot);
    }
    cut(black,rail,-87,14,1.3);
    for(const side of [-1,1]){
      stud(bronze,side*146,y,-87,8,4,6);
      stud(brass,side*146,y,-90,4,3,8);
    }
  }
  for(const side of [-1,1]){
    box(green,side*192,283,0,24,522,137,5);
    for(const y of [77,91,105,119,133]){
      box(black,side*204,y,-4,2,7,76,1);
      box(edge,side*205,y+3,-4,6,6,83,2.4);
    }
    box(edge,side*203,338,-49,6,366,7,2);
    box(edge,side*203,338,43,6,366,7,2);
    for(const y of [158,521])for(const z of [-49,43])rod(trim,V(side*204,y,z),V(side*209,y,z),5,8);
  }
  box(green,0,26,1,419,31,154,6);
  box(black,0,7,1,403,14,142,4);
  box(trim,0,19,1,420,5,155,2);
  box(teal,0,531,0,409,26,146,5);
  box(black,0,543,3,432,13,161,3);
  box(trim,0,550,4,432,4,164,1);
  // Rolled copper weather hood, pressed to a shallow segmental arch.
  const crown=new THREE.Shape();
  crown.moveTo(-216,550);
  crown.quadraticCurveTo(0,665,216,550);
  crown.closePath();
  cut(green,crown,-74,158,2,28);
  const canopy=new THREE.Shape();
  canopy.moveTo(-232,543);
  canopy.quadraticCurveTo(0,675,232,543);
  canopy.lineTo(232,551);
  canopy.quadraticCurveTo(0,687,-232,551);
  canopy.closePath();
  cut(rust,canopy,-90,196,2,32);
  for(const side of [-1,1])rod(copper,V(side*116,602,-90),V(side*116,602,106),2.3,8);
  for(const z of [107,-91]) {
    const points=[];
    for(let j=0;j<=16;j++){
      const t=j/16;
      points.push(V(-232+464*t,548+268*t*(1-t),z));
    }
    tube(copper,points,4.6,30);
  }
  for(const side of [-1,1])rod(copper,V(side*232,546,-90),V(side*232,546,107),5.7);
  for(const x of [-124,-92,-60,60,92,124])box(trim,x,565,86,16,4,3,1);
  // Enamel roundel bearing two crossed ward keys.
  stud(bronze,0,568,86,36,5,32);stud(brass,0,568,90,33,4,32);stud(red,0,568,93,28.6,3,32);
  for(const side of [-1,1]){
    put(brass,new THREE.TorusGeometry(6,2.15,6,14),V(12*side,580,96));
    rod(brass,V(8*side,576,96),V(-16*side,552,96),2.2,7);
    rod(brass,V(-13*side,555,96),V(-18*side,560,96),2.3,7);
  }

  // Recessed pad with a spring clip, a sharpened cedar pencil and a lower pocket.
  for(const y of [205,414])box(teal,-22,y,-6,196,33,104,3);
  box(oak,-22,298,39,245,337,12,5);
  box(paper,-22,298,48,223,298,10,2);
  for(let i=0;i<4;i++)box(paper,-22+i*.64,298+i*.85,53+i*.75,220,294,.72,0);
  put(sheet,new THREE.PlaneGeometry(220,294),V(-20,301.2,56.4));
  box(bronze,-21,451,53,119,30,9,4);
  box(brass,-21,439,60,109,24,6,2.9);
  rod(trim,V(-83,449,64),V(41,449,64),5.3,10);
  for(const side of [-1,1])screw(-21+46*side,438,63,3);
  box(teal,126,300,-15,28,269,83,3);
  box(oak,126,300,33,32,293,28,4);
  rod(red,V(127,210,54),V(127,387,54),7.5,6);
  rod(fibre,V(127,191,54),V(127,210,54),1.7,6,7.5);
  rod(black,V(127,183,54),V(127,193,54),.3,6,2.4);
  rod(brass,V(127,386,54),V(127,395,54),7.6,8);
  for(const y of [253,353])box(trim,126,y,57,24,9,13,2);
  box(edge,0,117,2,356,9,125,2);
  box(teal,-21,63,-11,289,30,47,3);
  // Checkpoint key kept on a captive chain below the form.
  stud(bronze,-117,83,24,9,41);
  stud(brass,-117,83,44,12,6);
  for(let i=0;i<15;i++){
    const t=i/14, x=-117+145*t,y=83-37*4*t*(1-t);
    const g=new THREE.TorusGeometry(5.9,1.35,5,10);
    g.scale(1.36,1,1).rotateX(i%2?.92:0).rotateZ(Math.atan((t-.5)*2.04));
    put(black,g,V(x,y,40));
  }
  stud(bronze,43,85,22,5,42);
  put(brass,new THREE.TorusGeometry(14,4,6,20),V(43,81,41));
  rod(brass,V(55,81,41),V(123,81,41),4.2,10);
  box(brass,113,74,41,15,16,7,1);
  box(black,114,67,42,4,5,8,0);

  // Door, weather strip and the fixed halves of the hinge knuckles.
  for(const y of [146,430]){
    box(black,-199,y,66,18,82,22,2);
    rod(bronze,V(-205,y-48,81),V(-205,y+48,81),5,10);
    for(const side of [-1,1]){
      rod(trim,V(-205,y+side*20,81),V(-205,y+side*43,81),10.8,12);
      rod(brass,V(-205,y+side*39,81),V(-205,y+side*44,81),11.4,12);
    }
  }
  parent=door;
  const surround=rounded(0,286,394,485,13);
  surround.holes.push(rounded(0,300,304,334,14));
  cut(green,surround,69,17,2);
  frame(black,0,300,322,352,19,10,68,4);
  frame(edge,0,300,327,357,23,10,86,6);
  frame(brass,0,300,311,341,16,5,92,1.9);
  box(glass,0,300,80,309,339,3,1);
  frame(trim,0,286,379,469,11,3,87,1);
  for(const y of [146,430]){
    box(bronze,-186,y,90,38,32,6,2);
    rod(brass,V(-205,y-19,81),V(-205,y+19,81),10,14);
    for(const d of [-1,1])screw(-178,y+d*8,94,3.5);
  }
  for(const x of [-176,176])for(const y of [65,507])screw(x,y,90,4.6);
  for(const y of [211,385]){
    stud(bronze,175,y,91,13,7);
    stud(brass,175,y,101,7,19);
  }
  tube(brass,[V(175,211,104),V(175,216,116),V(175,232,126),V(175,299,132),V(175,366,126),V(175,382,116),V(175,385,104)],6.7,24);
  box(teal,-16,95,88,237,35,5,4);
  box(edge,-16,95,92,226,26,5,3);
  for(let j=-2;j<=2;j++)box(green,-16+j*41,95,95,33,6,2,1);
  stud(bronze,149,92,91,27,8,24);
  stud(brass,149,92,97,22,7,24);
  stud(trim,149,92,101,16,4,20);
  for(const side of [-1,1])screw(149+side*18,92,101,2.6);
  parent=cam;
  stud(brass,149,92,104,12,4,18);
  stud(black,149,96,106.4,4.5,1.4,14);
  box(black,149,89,106.3,4,11,1.4,.3);
  stud(bronze,149,92,68,10,17,12);
  box(black,169,92,58,55,15,7,2);
  for(const [group,bin] of bins) {
    const pivot=group===fixed?V():group===door?hinge:key;
    for(const [m,geos] of bin){
      const g=mergeGeometries(geos);
      g.translate(-pivot.x,-pivot.y,-pivot.z).scale(.001,.001,.001);
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      group.add(mesh);
    }
  }
  return root;
}
