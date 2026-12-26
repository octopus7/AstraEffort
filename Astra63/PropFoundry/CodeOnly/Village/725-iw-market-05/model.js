import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Twenty-four compartments at 58 mm centres. The two end boards carry the load.
export const view=[.54,1.275,1];
const pi=Math.PI;
function generator(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}
function surface(w,h,draw){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}
function pine(stamped){
  const rand=generator(stamped?11901:412);
  return surface(1024,256,(ctx,w,h)=>{
    ctx.fillStyle='#dca96d';ctx.fillRect(0,0,w,h);
    const knots=[[.234,.42,1],[.795,.81,.64],[.589,.033,.45]];
    // A sawn face, with long growth lines wrapping around the small pin knots.
    function warp(x,y){
      let v=y+3.3*Math.sin(x*.013+y*.041)+1.2*Math.sin(x*.042+y*.056);
      for(const [u,k,r] of knots){
        const dx=(x-u*w)/(94*r),dy=(y-k*h)/(21*r);
        v+=21*r*dy*Math.exp(-dx*dx-dy*dy);
      }
      return v;
    }
    for(let i=0;i<265;i++){
      const y=rand()*h;
      ctx.strokeStyle=i%3===0?'#ffe6a1':'#864726';
      ctx.globalAlpha=.05+rand()*.18;
      ctx.lineWidth=.5+rand()**3*3.5;
      ctx.beginPath();
      for(let x=-8;x<=w+8;x+=8)ctx.lineTo(x,warp(x,y));
      ctx.stroke();
    }
    for(const [u,k,r] of knots){
      for(let i=6;i>0;i--){
        ctx.beginPath();ctx.ellipse(u*w,k*h,6*i*r,1.9*i*r,-.05,0,2*pi);
        ctx.globalAlpha=.19;ctx.fillStyle=i%2?'#723c23':'#fddb97';ctx.fill();
      }
      ctx.globalAlpha=.64;ctx.fillStyle='#713f24';
      ctx.beginPath();ctx.ellipse(u*w,k*h,8*r,3*r,-.05,0,2*pi);ctx.fill();
    }
    for(let i=0;i<2500;i++){
      ctx.globalAlpha=.04+rand()*.12;ctx.fillStyle=i%2?'#fff1be':'#784025';
      ctx.fillRect(rand()*w,rand()*h,1+rand()**4*61,.35+rand());
    }
    if(stamped){
      // A worn, text-free poultry merchant's ink mark on the front plank.
      ctx.save();ctx.translate(w/2,h/2);ctx.scale(.82,1.32);
      ctx.fillStyle=ctx.strokeStyle='#733b25';ctx.globalAlpha=.85;ctx.lineWidth=4;
      ctx.beginPath();ctx.ellipse(0,0,108,72,0,0,pi*2);ctx.stroke();
      ctx.beginPath();ctx.ellipse(0,0,100,65,0,0,pi*2);ctx.lineWidth=1.6;ctx.stroke();
      ctx.beginPath();ctx.moveTo(-36,-9);ctx.quadraticCurveTo(-12,-4,13,-13);
      ctx.bezierCurveTo(27,-23,13,-51,42,-43);ctx.lineTo(47,-51);ctx.lineTo(51,-42);
      ctx.lineTo(58,-47);ctx.lineTo(57,-36);ctx.lineTo(70,-29);ctx.lineTo(54,-26);
      ctx.bezierCurveTo(50,-4,76,20,15,34);ctx.quadraticCurveTo(-26,40,-47,13);
      ctx.lineTo(-71,2);ctx.lineTo(-55,-1);ctx.lineTo(-72,-14);ctx.lineTo(-48,-10);
      ctx.lineTo(-64,-29);ctx.quadraticCurveTo(-40,-26,-36,-9);ctx.fill();
      ctx.strokeStyle='#f6c882';ctx.lineWidth=3;ctx.beginPath();
      ctx.moveTo(-26,3);ctx.bezierCurveTo(0,-10,26,-9,27,11);
      ctx.quadraticCurveTo(9,31,-26,3);ctx.stroke();
      ctx.beginPath();ctx.arc(45,-32,2,0,pi*2);ctx.stroke();
      ctx.strokeStyle='#733b25';ctx.lineWidth=4;
      for(const x of [-9,15]){
        ctx.beginPath();ctx.moveTo(x,30);ctx.lineTo(x-1,44);ctx.lineTo(x+10,44);ctx.stroke();
      }
      for(const s of [-1,1]){
        ctx.save();ctx.scale(s,1);ctx.beginPath();ctx.moveTo(113,0);ctx.lineTo(193,0);ctx.stroke();
        for(let i=0;i<4;i++)for(const side of [-1,1]){
          ctx.beginPath();ctx.ellipse(124+i*19,side*9,13,4,side*.65,0,pi*2);ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
      for(let i=0;i<380;i++){
        ctx.fillStyle='#e5b778';ctx.globalAlpha=.42;
        ctx.fillRect(w*.35+rand()*w*.3,rand()*h,rand()*6,1.1);
      }
    }
  });
}
function shellSurface(){
  const rand=generator(901);
  return surface(512,256,(ctx,w,h)=>{
    ctx.fillStyle='#fffefc';ctx.fillRect(0,0,w,h);
    for(let i=0;i<1100;i++){
      const s=rand(),v=.13+rand()**1.45*.75;
      ctx.fillStyle='#783e27';ctx.globalAlpha=.08+.46*s**3;
      ctx.beginPath();ctx.ellipse(rand()*w,h*v,.24+1.5*s**5,.34+1.1*s**4,.17,0,2*pi);ctx.fill();
    }
  });
}
export function createProp(){
  const root=new THREE.Group();root.name='Two dozen egg carrier';
  const rand=generator(18985);
  const material=(name,color,metalness,roughness,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true,map});
  const woodMap=pine(false),stampMap=pine(true);
  const pinewood=material('Honey pine with worn grain',woodMap?0xffffff:0xd8a265,.04,.62,woodMap);
  const mark=material('Pine with old poultry stamp',stampMap?0xffffff:0xd8a265,.04,.61,stampMap);
  const veneer=material('Thin birch divider stock',0xd7b27a,.02,.62);
  const metal=material('Dull green enamelled corner straps',0x2f625d,.48,.47);
  const rivet=material('Mellow brass rivets',0xc08c4f,.68,.38);
  const nail=material('Blackened steel nail heads',0x465054,.58,.43);
  const straw=material('Oat straw packing',0xe0b763,.02,.83);straw.side=THREE.DoubleSide;
  const shell=material('Speckled farm eggs',0xffffff,.01,.52,shellSurface());
  const parts=new Map();
  function add(g,m,x=0,y=0,z=0,tint=0xffffff){
    g.translate(x,y,z);if(g.index)g=g.toNonIndexed();
    const pos=g.attributes.position,norm=g.attributes.normal,col=[],tone=new THREE.Color(tint);
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i),v=pos.getY(i),w=pos.getZ(i);
      const ao=1-.23*Math.max(0,1-v/.046);
      const k=ao*(1+.11*norm.getY(i)+.023*Math.sin(u*86+w*119+v*34));
      col.push(k*tone.r,k*tone.g,k*tone.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
  }
  function board(g,width,height,depth,stamped=false){
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    const a=rand()*.23,b=rand()*.12;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const end=Math.abs(n.getX(j))>.7,top=Math.abs(n.getY(j))>.7;
      if(stamped&&n.getZ(j)>.5)uv.setXY(j,.5+x/width,.5+y/height);
      else if(stamped)uv.setXY(j,.82+.8*x,.39+y*5);
      else uv.setXY(j,a+.41+(end?z:x)*2.05,b+.43+(top?z:y)*5.8);
    }
    return g;
  }
  function plank(x,y,z,width,height,depth,r,tint,angle=0,stamped=false){
    const g=board(new RoundedBoxGeometry(width,height,depth,1,r),width,height,depth,stamped);
    g.rotateY(angle);add(g,stamped?mark:pinewood,x,y,z,tint);
  }
  function stud(x,y,z,axis,m,r=.0026){
    const g=new THREE.SphereGeometry(1,8,5).scale(r,r,r*.43);
    if(axis==='X')g.rotateY(pi/2);if(axis==='Y')g.rotateX(pi/2);
    add(g,m,x,y,z);
  }
  // Four floor slats resting on two narrow transverse skids.
  for(let i=0;i<4;i++)plank(0,.011,(i-1.5)*.064,.376,.01,.063,.0013,i%2?0xcfaf8a:0xe4c397);
  for(const s of [-1,1]){
    plank(s*.137,.003,0,.251,.006,.031,.0014,0xc89973,pi/2);
    for(const z of [-.096,-.032,.032,.096])stud(s*.137,.001,z,'Y',nail,.0023);
    plank(0,.045,s*.122,.376,.058,.012,.00165,s>0?0xfff5ed:0xfde2ca,0,s>0);
    plank(0,.078,s*.122,.376,.009,.013,.0016,0xc38e69);
    // Small clinch nails in the raised lip and the floor ends.
    for(const x of [-.133,.133]){
      stud(x,.078,s*.1285,'Z',nail,.0019);stud(x,.012,s*.1275,'Z',nail,.0019);
    }
  }
  // Shouldered end boards with actual through-grips and rounded, rubbed edges.
  for(const side of [-1,1]){
    const sh=new THREE.Shape();
    sh.moveTo(-.114,.0175);sh.lineTo(.114,.0175);sh.lineTo(.114,.078);
    sh.bezierCurveTo(.111,.1,.092,.088,.077,.113);
    sh.bezierCurveTo(.07,.127,.061,.13,.049,.13);sh.lineTo(-.049,.13);
    sh.bezierCurveTo(-.061,.13,-.07,.127,-.077,.113);
    sh.bezierCurveTo(-.092,.088,-.111,.1,-.114,.078);sh.closePath();
    const slot=new THREE.Path();
    slot.moveTo(-.04,.09);slot.lineTo(.04,.09);slot.absarc(.04,.102,.012,-pi/2,pi/2,false);
    slot.lineTo(-.04,.114);slot.absarc(-.04,.102,.012,pi/2,pi*1.5,false);slot.closePath();
    sh.holes.push(slot);
    const g=new THREE.ExtrudeGeometry(sh,{depth:.011,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:9});
    g.translate(0,0,-.0055);board(g,.232,.13,.014);g.rotateY(side*pi/2);
    add(g,pinewood,side*.181,0,0,side===1?0xf5e3cd:0xf8e9d9);
    for(const sign of [-1,1]){
      // Bent sheet metal protects the end grain. A pair of domed rivets on each face.
      add(new RoundedBoxGeometry(.031,.067,.0025,1,.0011),metal,side*.174,.044,sign*.129);
      add(new RoundedBoxGeometry(.0025,.067,.033,1,.0011),metal,side*.189,.044,sign*.1135);
      for(const y of [.016,.072]){
        add(new RoundedBoxGeometry(.03,.0017,.0015,1,.0006),metal,side*.174,y,sign*.1302,0xfff1ca);
        add(new RoundedBoxGeometry(.0015,.0017,.032,1,.0006),metal,side*.19,y,sign*.1135,0xfff1ca);
      }
      for(const y of [.026,.063]){
        stud(side*.168,y,sign*.1304,'Z',rivet,.0035);
        stud(side*.19,y,sign*.106,'X',rivet,.0035);
      }
      stud(side*.188,.084,sign*.079,'X',nail,.0023);
    }
  }
  // Thin removable slats. Cross pieces are cut to meet the three continuous blades.
  for(let i=-1;i<=1;i++)add(new RoundedBoxGeometry(.348,.043,.003,1,.00075),veneer,0,.0375,i*.058);
  for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
    add(new RoundedBoxGeometry(.003,.041,.0553,1,.00072),veneer,i*.058,.0365,(j-1.5)*.058,0xf3e6d2);
  }
  // Short folded ribbons catch the light in empty compartments and at the corners.
  function bedding(x,z,count){
    for(let i=0;i<count;i++){
      const theta=rand()*2*pi,r=.012+rand()*.01;
      const cx=x+r*Math.cos(theta),cz=z+r*Math.sin(theta),cy=.016+rand()*.003;
      const a=theta+pi*.5+(rand()-.5)*.48,dx=Math.cos(a),dz=Math.sin(a);
      const half=.006+rand()*.009,width=.001+rand()*.0013;
      const p=[],uv=[],idx=[];
      for(let j=0;j<4;j++){
        const s=(j/3*2-1)*half,h=j===0?.016:cy+rand()*.0026;
        const bend=(j===1||j===2)?.0014:0;
        for(let v=-1;v<=1;v+=2){
          p.push(cx+dx*s-dz*(v*width+bend),h+v*.00065,cz+dz*s+dx*(v*width+bend));uv.push(j/3,.5+v*.5);
        }
        const k=j*2;if(j<3)idx.push(k,k+1,k+2,k+2,k+1,k+3);
      }
      const g=new THREE.BufferGeometry();g.setIndex(idx);
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();add(g,straw,0,0,0,[0xfbe2b0,0xfff4e0,0xc5a46f][i%3]);
    }
  }
  function egg(x,z,index){
    const radius=.0205+rand()*.002,height=.028+rand()*.0042;
    const g=new THREE.SphereGeometry(1,16,12),p=g.attributes.position,n=g.attributes.normal;
    const shade=[0,2,3,5,0,1, 3,1,4,0,2,3, 4,0,2,5,1,0, 1,3,0,4,3,5][index];
    const tint=new THREE.Color([0xead9bc,0xd39668,0xe9b883,0xf1e3ce,0xc98755,0xe6ba95][shade]);
    const colors=[],offset=rand();
    for(let j=0;j<p.count;j++){
      const u=p.getX(j),v=p.getY(j),w=p.getZ(j),taper=1-.155*v;
      p.setXYZ(j,u*radius*taper,v*height,w*radius*taper);
      const normal=new THREE.Vector3(u/radius,(v*taper+.155*(1-v*v))/height,w/radius).normalize();
      n.setXYZ(j,normal.x,normal.y,normal.z);
      const ao=.47+.37*Math.min(1,v+.95)+.016*Math.sin(w*26+u*17);
      colors.push(tint.r*ao,tint.g*ao,tint.b*ao);
      const uv=g.attributes.uv;uv.setX(j,uv.getX(j)+offset);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const item=new THREE.Group();item.name='Egg in cell '+(index+1);
    item.position.set(x+(rand()-.5)*.003,.0175+height,z+(rand()-.5)*.003);
    item.rotation.set((rand()-.5)*.31,rand()*pi,(rand()-.5)*.35);
    const eggMesh=new THREE.Mesh(g,shell);eggMesh.name='Egg shell';item.add(eggMesh);root.add(item);
  }
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const x=(i-2.5)*.058,z=(j-1.5)*.058,index=j*6+i;
    const empty=[1,10,18,21,22].includes(index);
    bedding(x,z,empty?31:10);
    if(!empty)egg(x,z,index);
  }
  for(const [mat,geos] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
