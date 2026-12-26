import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.51,.34,1];

export function setState(root,active){
  const gate=root.getObjectByName('Five bar gate leaf');
  const lever=gate.getObjectByName('Lift latch');
  lever.rotation.z=active?.69:0;
  gate.rotation.y=active?-Math.PI/2:0;
  root.updateMatrixWorld(true);
}

// Farm cart entrance, 3.34 m clear between the posts. The two pintles
// define the swing axis. Gate and latch geometry are local to their hinges.
export function createProp(){
  const root=new THREE.Group(),pi=Math.PI,R=pi/2;
  root.name='Oak field gate';
  const buckets=[];
  function part(parent,name,x,y,z){
    const group=new THREE.Group(),pivot=new THREE.Vector3(x,y,z);
    group.name=name;group.position.copy(pivot);
    if(parent){group.position.sub(parent.pivot);parent.group.add(group);}
    else root.add(group);
    const item={group,pivot,batches:new Map()};buckets.push(item);return item;
  }
  const fixed=part(null,'Gateposts and iron keepers',0,0,0);
  const leaf=part(null,'Five bar gate leaf',-1.647,0,.116);
  const catchArm=part(leaf,'Lift latch',1.505,1.034,.166);
  const metal=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const black=metal('Coal black forge scale',0x252526,.48,.44);
  const iron=metal('Oil blued wrought iron',0x354650,.54,.39);
  const worn=metal('Rubbed steel edges',0x72848a,.6,.35);
  const rust=metal('Brown oxide washers',0x8a482a,.44,.57);
  const brass=metal('Aged brass ferrules',0xc38b47,.56,.38);
  const rivet=metal('Warm forged rivet heads',0xa69a82,.57,.33);
  const grip=metal('Turned beech handgrip',0x7d3c22,.06,.43);

  // Grain, knots and end grain are painted in board space. The growth
  // lines divide around knots and continue down every exposed long edge.
  function timber(name,tones,seed){
    const c=document.createElement('canvas');c.width=2048;c.height=384;
    const p=c.getContext('2d');
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const knots=[];
    for(let k=0;k<7;k++)knots.push([112+k*244+random()*105,27+random()*320,15+random()*22,7+random()*9]);
    const g=p.createLinearGradient(0,0,45,384);
    for(let i=0;i<tones.length;i++)g.addColorStop(i/(tones.length-1),tones[i]);
    p.fillStyle=g;p.fillRect(0,0,2048,384);
    function warped(x,y){
      let t=y+4*Math.sin(.008*x+y*.051)+2*Math.sin(.018*x-y*.026);
      for(const [x0,y0,w,h] of knots){
        const d=((x-x0)/(w*2.6))**2+((y-y0)/(h*2.2))**2;
        t+=Math.sign(y-y0)*h*1.4*Math.exp(-d);
      }
      return t;
    }
    p.lineCap='round';
    for(let i=0;i<228;i++){
      const y=random()*420-18,x0=random()*120-120,step=12;
      p.strokeStyle=i%3===0?'#6c311529':i%3===1?'#fff0b823':'#75391420';
      p.lineWidth=.8+random()**5*7;p.beginPath();
      for(let x=x0;x<1810;x+=step)p.lineTo(x,warped(x,y)+random()*1.4);
      p.stroke();
    }
    for(const [x,y,w,h] of knots){
      p.save();p.translate(x,y);p.rotate(random()*.24-.12);
      for(let k=4;k>=1;k--){
        p.beginPath();p.ellipse(0,0,w*k*.33,h*k*.33,0,0,2*pi);
        p.fillStyle=k===1?'#532915c9':'#773b1d39';p.fill();
        p.lineWidth=1.8;p.strokeStyle='#602c1759';p.stroke();
      }
      p.restore();
    }
    for(let i=0;i<1600;i++){
      const x=random()*1792,y=random()*384;
      p.fillStyle=i%3?'#fff1c224':'#4f220f38';p.fillRect(x,y,random()*28+1,random()*1.8+.6);
    }
    for(let i=0;i<38;i++){
      const x=random()*1650,y=random()*380;
      p.beginPath();p.moveTo(x,y);p.lineTo(x+35,y-3);p.lineTo(x+52,y+1);p.lineTo(x+70+random()*99,y+random()*4);
      p.lineWidth=random()*2.8+.6;p.strokeStyle='#4c251358';p.stroke();
    }
    p.fillStyle=tones[1];p.fillRect(1792,0,256,384);
    p.save();p.beginPath();p.rect(1792,0,256,384);p.clip();
    for(let i=0;i<38;i++){
      const r=i*7+1;
      p.beginPath();p.ellipse(1939,142,r,r*.85,0,0,2*pi);p.strokeStyle=i%3?'#7b421844':'#fff5bd40';p.lineWidth=random()*2+1;p.stroke();
    }
    for(const a of [.06,2.06,4.45]){
      p.beginPath();p.moveTo(1939+74*Math.sin(a),142+74*Math.cos(a));p.lineTo(1939+225*Math.sin(a),142+225*Math.cos(a));
      p.lineWidth=3;p.strokeStyle='#6c371a94';p.stroke();
    }p.restore();
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
    return new THREE.MeshStandardMaterial({name,map,vertexColors:true,metalness:.018,roughness:.68});
  }
  const honey=timber('Sun warmed oak rails',['#a36738','#dba568','#c8884a','#e1b97b','#b87640'],929);
  const oak=timber('Weathered split oak posts',['#754329','#b97845','#d5965a','#ae7142','#96512f'],5827);
  const pale=timber('Silvering oak battens',['#b07947','#d8a667','#cd995f','#edc68b','#ae7849'],7983);
  function add(owner,m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);
    g.translate(x-owner.pivot.x,y-owner.pivot.y,z-owner.pivot.z);
    if(!owner.batches.has(m))owner.batches.set(m,[]);
    owner.batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(owner,m,x,y,z,w,h,d,b=0,rz=0){
    add(owner,m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z,0,0,rz);
  }
  function disc(owner,m,x,y,z,r,d,rx=0,ry=0,n=16){
    add(owner,m,new THREE.CylinderGeometry(r,r,d,n),x,y,z,rx,ry);
  }
  function board(owner,m,x0,y0,x1,y1,z,w,d,variant,b=.009){
    const len=Math.hypot(x1-x0,y1-y0);
    const g=new RoundedBoxGeometry(len,w,d,1,b);
    const {position:pos,normal:normal,uv}=g.attributes,colors=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)/len+.5,y=pos.getY(i)/w+.5,v=pos.getZ(i)/d+.5;
      const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i));
      const uSize=Math.min(.858,len*.35),vSize=Math.min(.92,(ny>.6?d:w)*2.51);
      const u=.011+(.858-uSize)*(.5+.48*Math.sin(variant*8.6))+x*uSize;
      const t=(.98-vSize)*(.5+.48*Math.cos(variant*2.1+ny*3))+vSize*(ny>.6?v:y);
      if(nx>.65)uv.setXY(i,.881+y*.112,.021+v*.64);
      else uv.setXY(i,u,t+.01);
      const value=ny>.5?1.07:.90+.14*y;
      colors.push(value,value,value);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    add(owner,m,g,(x1+x0)/2,(y1+y0)/2,z,0,0,Math.atan2(y1-y0,x1-x0));
  }
  function post(cx,side){
    const bands=[[0,.13,.37],[.145,.13,.58],[.38,.13,.9],[1.464,.13,1],[1.495,.126,.97],[1.522,.126,.97],[1.53,.13,1],[1.59,.13,1.06],[1.724,.016,1.09]];
    const points=[],uv=[],colors=[],indices=[];
    const outline=[[-1,.87],[-.87,1],[.87,1],[1,.87],[1,-.87],[.87,-1],[-.87,-1],[-1,-.87]];
    for(let j=0;j<8;j++){
      for(let k=0;k<bands.length;k++){
        const [y,r,f]=bands[k];
        const a=points.length/3;
        for(let s=0;s<2;s++){
          const [x,z]=outline[(j+s)%8];
          points.push(cx+x*r,y,z*r);
          if(k===8)uv.push(.918+s*.021,.33);
          else uv.push(.022+y*.469,.022+(j%2===0?.09:.635)*s+.14*(1+Math.sin(j*5+side)));
          colors.push(f,f*.985,f*.94);
        }
        if(k>0)indices.push(a-2,a-1,a,a-1,a+1,a);
      }
    }
    for(const k of [0,8]){
      const [y,r,f]=bands[k],base=points.length/3;
      for(let j=0;j<8;j++){
        const [x,z]=outline[j];points.push(cx+x*r,y,z*r);
        uv.push(.937+.054*x,.4+.28*z);colors.push(f,f,f);
        if(j>1)indices.push(base,base+(k?j-1:j),base+(k?j:j-1));
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();add(fixed,oak,g);
  }
  function bolt(owner,x,y,z,s=1,r=.024,patina=false){
    const ry=s===1?0:pi;
    disc(owner,patina?rust:black,x,y,z+s*.003,r*1.32,.008,R,ry,14);
    disc(owner,patina?iron:worn,x,y,z+s*.01,r,.014,R,ry,8);
    disc(owner,patina?rivet:iron,x,y,z+s*.019,r*.58,.009,R,ry,6);
  }
  function cut(owner,m,pts,x,y,z,d,b){
    const shape=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:2});
    add(owner,m,g.translate(0,0,-d/2),x,y,z);
  }
  // Hand-hewn posts with four pitched weather cuts and iron binding straps.
  for(const s of [-1,1]){
    const x=1.8*s;
    post(x,s);
    for(const t of [-1,1]){
      box(fixed,iron,x,1.495,t*.13,.256,.057,.014,.005);
      box(fixed,iron,x+t*.13,1.495,0,.014,.057,.26,.005);
      bolt(fixed,x,1.495,t*.137,t,.014,true);
      disc(fixed,rivet,x+t*.139,1.495,0,.012,.012,R,R,8);
    }
  }
  // Mortised rails, paired vertical stiles and opposed diagonal braces.
  const heights=[.235,.502,.768,1.034,1.302];
  for(const [i,y] of heights.entries()){
    const w=i===0?.146:i===4?.16:.104;
    board(leaf,[honey,pale,honey,pale,honey][i],-1.47,y,1.47,y,0,w,.091,i);
  }
  for(const s of [-1,1]){
    const x=s*1.521;
    board(leaf,oak,x,.117,x,s===1?1.425:1.474,0,.175,.11,10+s,.014);
    for(const [i,y] of heights.entries()){
      if(!(s===-1&&(i===0||i===4))&&!(s===1&&i===3))bolt(leaf,x,y,.055,1,.021,i%2===0);
      bolt(leaf,x,y,-.055,-1,.019,i%2===1);
    }
    for(const y of [.235,1.302]){
      box(leaf,iron,x,y,-.06,.15,.091,.016,.007);
    }
  }
  board(leaf,honey,-1.426,.32,1.426,1.216,.071,.141,.054,14,.009);
  board(leaf,oak,-1.426,1.263,1.426,.273,-.071,.127,.054,11,.008);
  board(leaf,pale,0,.173,0,1.369,0,.125,.086,17);
  for(const s of [-1,1]){
    for(const y of [.235,.502,1.034,1.302])bolt(leaf,0,y,.047*s,s,.015,true);
  }
  for(const [i,y] of heights.entries()){
    const x=[-1.375,-.848,0,.848,1.375][i];
    bolt(leaf,x,i===0?.296:i===4?1.244:y,.098,1,.023,true);
    bolt(leaf,[-x,.767,0,-.767,-x][i],i===0?.292:i===4?1.257:y,-.098,-1,.023,true);
  }
  // Fixed pintles and long, tapered forged hinges. Bent ends reach forward
  // from the stile faces to the two revolving knuckles.
  for(const y of [.235,1.302]){
    box(fixed,black,-1.8,y,.133,.192,.231,.024,.009);
    box(fixed,iron,-1.798,y,.148,.171,.216,.022,.008);
    for(const off of [-.073,.073]){
      bolt(fixed,-1.836,y+off,.16,1,.022,true);
      box(fixed,iron,-1.701,y+off,.125,.145,.048,.066,.008);
    }
    disc(fixed,worn,-1.647,y,.116,.025,.248);
    for(const a of [-1,1]){
      disc(fixed,iron,-1.647,y+a*.088,.116,.047,.051);
      disc(fixed,brass,-1.647,y+a*.061,.116,.044,.009);
      disc(fixed,black,-1.647,y+a*.121,.116,.031,.021,0,0,8);
    }
    disc(leaf,iron,-1.647,y,.116,.044,.111,0,0,20);
    disc(leaf,worn,-1.647,y,.116,.046,.018);
    box(leaf,iron,-1.59,y,.088,.111,.092,.04,.008);
    const upper=y>1;
    const l=upper?.688:.608;
    const strap=[[0,-.05],[.098,-.05],[.14,-.037],[l-.095,-.024],[l-.062,-.041],[l,-.009],[l,.009],[l-.062,.041],[l-.095,.024],[.14,.037],[.098,.05],[0,.05]];
    cut(leaf,iron,strap,-1.58,y+(upper?0:-.026),.063,.024,.004);
    for(const dx of [.063,.31,l-.056])bolt(leaf,-1.58+dx,y+(upper?0:-.026),.08,1,.018);
  }
  // Gravity latch, forked keeper and polished timber handle.
  box(fixed,iron,1.795,.997,.146,.181,.175,.029,.011);
  box(fixed,worn,1.753,1.001,.181,.183,.029,.094,.007);
  box(fixed,iron,1.752,1.042,.223,.14,.105,.025,.009);
  for(const x of [1.742,1.846])bolt(fixed,x,.949,.16,1,.018,true);
  bolt(fixed,1.752,1.039,.236,1,.02,true);
  box(leaf,iron,1.505,1.034,.063,.138,.167,.027,.013);
  disc(leaf,black,1.505,1.034,.111,.047,.081,R);
  disc(leaf,brass,1.505,1.034,.145,.054,.02,R);
  cut(catchArm,iron,[[-.3,-.016],[-.11,-.02],[-.044,-.029],[.061,-.029],[.282,-.018],[.304,.008],[.274,.024],[.075,.021],[0,.038],[-.075,.025],[-.3,.015]],1.505,1.034,.166,.035,.004);
  bolt(leaf,1.505,1.034,.188,1,.029,true);
  disc(catchArm,grip,1.237,1.034,.166,.039,.201,R,R,20);
  for(const x of [1.144,1.328])disc(catchArm,brass,x,1.034,.166,.041,.02,R,R);
  disc(catchArm,iron,1.126,1.034,.166,.024,.023,R,R,8);
  for(const owner of buckets)for(const [mat,gs] of owner.batches){
    const g=mergeGeometries(gs);
    for(const key of ['position','normal','uv'])if(!g.attributes[key].array.every(Number.isFinite))throw Error('Non-finite '+key);
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;owner.group.add(mesh);
  }
  setState(root,false);
  return root;
}
