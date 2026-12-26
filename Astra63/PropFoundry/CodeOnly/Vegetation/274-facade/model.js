import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 창문 덧문 한 쌍 · closed pair for a 1.20 × 1.32 m opening.
// Sill centre is at (0,0,0). Face out towards +Z. Each child pivots at its hinge pin.
export const view=[.59,.25,1];

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const tau=Math.PI*2;

function grainMap(){
  // Eight distinct boards on a single sheet. Fibres bend around the knots.
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=1024;
  const c=canvas.getContext('2d');
  let seed=274;
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const hues=['#41968c','#378983','#378e85','#4d9c8f','#247671','#23706e','#347e77','#a2673e'];
  for(let slot=0;slot<8;slot++){
    c.save();
    c.translate(slot*128,0);
    c.beginPath(); c.rect(0,0,128,1024); c.clip();
    c.fillStyle=hues[slot]; c.fillRect(0,0,128,1024);
    const knots=[];
    for(let i=0;i<2;i++)knots.push([24+76*r(),(i+.21+r()*.63)*509,3.1+3.4*r()]);
    const xAt=(x,y)=>{
      let x2=x+3.1*Math.cos(y*.026+x*.033+slot)+1.37*Math.cos(.052*y-.048*x);
      for(const [u,v,s] of knots) {
        const a=x-u,b=y-v;
        x2+=a*s*2.94/Math.sqrt(a*a+3)*Math.exp(-a*a/694-b*b/3000);
      }
      return x2;
    };
    c.lineCap='round';
    for(let i=0;i<89;i++){
      const x=r()*128,y=r()*1420-390,l=120+r()*510;
      const width=i<17?3+r()*8:.7+r()*2.4;
      c.beginPath();
      for(let j=0;j<=30;j++){
        const t=j/30;
        const h=y+l*t;
        const p=xAt(x,h);
        if(!j)c.moveTo(p,h);
        else c.lineTo(p+width*Math.sin(Math.PI*t),h);
      }
      for(let j=30;j>=0;j--){
        const t=j/30,h=y+l*t;
        c.lineTo(xAt(x,h)-.3*width*Math.sin(Math.PI*t),h);
      }
      c.fillStyle=i%3?'rgba(17,33,32,.115)':'rgba(235,239,184,.124)';
      c.fill();
    }
    for(const [x,y,s] of knots){
      for(let i=2;i>=0;i--){
        c.beginPath();
        c.ellipse(x+.5*i,y-2*i,s*(1+.47*i),s*(2.7+1.55*i),.032,0,tau);
        c.fillStyle=i===0?'rgba(21,33,29,.43)':'rgba(30,51,39,.12)';
        c.fill();
        c.strokeStyle='rgba(227,213,145,.27)';
        c.lineWidth=1;
        c.stroke();
      }
    }
    for(let edge=0;edge<2;edge++){
      c.save();
      if(edge){c.translate(128,0);c.scale(-1,1);}
      for(let i=0;i<20;i++){
        const x=r()*7,y=r()*1070-54;
        const w=(1-r()**.52)*7,l=10+r()*70;
        c.beginPath();
        c.moveTo(x*.35,y);c.lineTo(x+w,y+.31*l);c.lineTo(x+w*.28,y+.48*l);
        c.lineTo(x*.4+w*.6,y+l);c.lineTo(-2,y+.87*l);
        c.fillStyle=i%3?'#d8a362aa':'#f2cf89b8';
        c.fill();
      }
      c.restore();
    }
    const shadow=c.createLinearGradient(0,0,0,1024);
    for(const [at,col] of [[0,'#1b241f57'],[.16,'#193e3700'],[.77,'#120b0000'],[1,'#0c28234d']])
      shadow.addColorStop(at,col);
    c.fillStyle=shadow;c.fillRect(0,0,128,1024);
    c.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=6;
  return tex;
}

function heart(shape,x,y,s) {
  const hole=new THREE.Path();
  hole.moveTo(x,y-s*.76);
  hole.bezierCurveTo(x-s*.24,y-s*.42,x-s,y-s*.09,x-s,y+s*.43);
  hole.bezierCurveTo(x-s,y+s*.94,x-s*.36,y+s*1.11,x,y+s*.54);
  hole.bezierCurveTo(x+s*.31,y+s*1.06,x+s,y+s,x+s,y+s*.43);
  hole.bezierCurveTo(x+s,y-.18*s,x+s*.29,y-s*.37,x,y-s*.76);
  shape.holes.push(hole);
}

function made(name,color,roughness,metalness,map=null){
  const m=new THREE.MeshStandardMaterial({color,roughness,metalness,map,vertexColors:true});
  m.name=name; return m;
}

function extrude(shape,d,b) {
  const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:true,bevelSize:b,
    bevelThickness:b,bevelSegments:1,curveSegments:5});
  return g.translate(0,0,-d/2+b);
}

export function createProp(){
  const parent=new THREE.Group();
  parent.name='창문 덧문 한 쌍';
  const wood=made('Weathered verdigris paint on fir',0xffffff,.81,0,grainMap());
  const iron=made('Hammered blue-black iron',0x3e434a,.49,.57);
  const bronze=made('Worn bronze pins and pulls',0xc58443,.37,.63);
  for(const side of [-1,1]){
    const leaf=new THREE.Group();
    leaf.name=side<0?'Left shutter':'Right shutter';
    const pivot=V(side*.624,0,.055);
    leaf.position.copy(pivot);
    parent.add(leaf);
    const buckets=new Map();
    function append(g,mat,x,y,z,angle=0,color=0xffffff){
      if(g.index)g=g.toNonIndexed();
      g.rotateZ(angle);
      g.translate(x-pivot.x,y,z-pivot.z);
      if(!g.getAttribute('color')) {
        const arr=[],v=new THREE.Color(color);
        for(let i=0;i<g.getAttribute('position').count;i++)arr.push(v.r,v.g,v.b);
        g.setAttribute('color',new THREE.Float32BufferAttribute(arr,3));
      }
      if(!buckets.has(mat))buckets.set(mat,[]);
      buckets.get(mat).push(g);
    }

    function timber(x,y,z,w,h,d,slot,ang=0,vent=false,b=.004) {
      const a=w/2-b,e=h/2-b;
      const rect=new THREE.Shape();
      rect.moveTo(-a+.003,-e);rect.lineTo(a-.004,-e);
      rect.lineTo(a,-e+.006);rect.lineTo(a,e-.006);rect.lineTo(a-.006,e);
      rect.lineTo(-a+.004,e);rect.lineTo(-a,e-.005);rect.lineTo(-a,-e+.004);
      rect.closePath();
      if(vent)heart(rect,0,.24,.057);
      const geom=extrude(rect,d,b);
      const P=geom.attributes.position,N=geom.attributes.normal,T=geom.attributes.uv,colors=[];
      // Bake a narrow worn lip, deeper corner shade and small variations per plank.
      for(let i=0;i<P.count;i++){
        const u=P.getX(i)/w+.5, v=P.getY(i)/h+.5;
        const val=Math.abs(N.getZ(i)),edge=Math.min(u,1-u,v,1-v);
        const tint=new THREE.Color(0xffffff);
        if(val<.2)tint.multiplyScalar(.49);
        else if(val<.98)tint.setRGB(1.29,1.14,.99);
        if(slot<4)tint.multiplyScalar(1-.24*Math.exp(-Math.max(0,edge)*28));
        let across=u,along=v;
        if(val<.2){
          if(Math.abs(N.getX(i))>.8)across=.5+.66*P.getZ(i)/d;
          else along=.5+.45*P.getZ(i)/d;
        }
        if(side<0)along=1-along;
        if(y>.7)across=1-across;
        if(x>.4 && slot>3)along=1-along;
        T.setXY(i,(slot+.018+across*.964)/8,.004+along*.992);
        if(slot===7 && Math.abs(ang)<1) {
          // Horizontal saw cuts land flat on the upper and lower rails.
          P.setY(i,P.getY(i)-P.getX(i)*Math.tan(ang));
        }
        colors.push(...tint.toArray());
      }
      geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      append(geom,wood,x*side,y,z,ang);
    }

    function disc(mat,x,y,z,r1,r2,d,vertical=false,n=16){
      const geo=new THREE.CylinderGeometry(r2,r1,d,n);
      if(!vertical)geo.rotateX(Math.PI/2);
      append(geo,mat,x*side,y,z);
    }
    function rivet(x,y,z,s=1){
      disc(iron,x,y,z,.016*s,.014*s,.006);
      disc(bronze,x,y,z+.005,.0105*s,.008*s,.008,false,10);
    }

    // Tongued centre boards lie behind the stout edge rails.
    const order=side>0?[3,0,2]:[1,2,0];
    for(let i=0;i<3;i++)timber(.303+(i-1)*.155,.66,-.011,.154,1.205,.039,order[i],0,i===1);
    for(const x of [.039,.567])timber(x,.66,0,.072,1.32,.063,x<.1?4:5);
    for(const y of [.046,1.274])timber(.303,y,0,.091,.455,.063,5,-Math.PI/2);
    for(const y of [.194,1.126]){
      timber(.303,y,.021,.108,.46,.032,6,-Math.PI/2);
      timber(.303,y,-.044,.105,.566,.03,7,Math.PI/2);
      for(const x of [.055,.553])disc(iron,x,y,-.063,.012,.015,.012,false,8);
    }
    // Diagonal brace on the back transfers the load toward the lower hinge.
    timber(.303,.66,-.044,.076,.902,.03,7,side*.412);
    for(const t of [-1,1])disc(iron,.303-t*.16,.66+t*.368,-.063,.011,.013,.011,false,8);

    function strap(y) {
      const shape=new THREE.Shape();
      shape.moveTo(.626,-.037);
      shape.lineTo(.562,-.037);shape.lineTo(.542,-.026);
      shape.quadraticCurveTo(.366,-.023,.275,-.014);
      shape.lineTo(.235,-.014);
      shape.bezierCurveTo(.205,-.033,.189,-.035,.171,-.019);
      shape.lineTo(.142,0);
      shape.lineTo(.171,.019);
      shape.bezierCurveTo(.189,.035,.205,.033,.235,.014);
      shape.lineTo(.275,.014);
      shape.quadraticCurveTo(.366,.023,.542,.026);
      shape.lineTo(.562,.037); shape.lineTo(.626,.037);shape.closePath();
      append(extrude(shape,.015,.0025),iron,0,y,.044,side<0?Math.PI:0);
      rivet(.575,y,.054);rivet(.446,y,.054,.9);rivet(.194,y,.054,.85);
      // Rolled knuckle, pin barrel and cast finials.
      disc(iron,.624,y,.055,.0235,.0235,.147,true);
      for(const t of [-1,1]){
        disc(bronze,.624,y+t*.043,.055,.024,.024,.008,true);
        disc(iron,.624,y+t*.074,.055,.027,.027,.009,true);
        disc(iron,.624,y+t*.082,.055,t>0?.022:.012,t>0?.012:.022,.012,true);
      }
    }
    strap(.194);strap(1.126);

    const shield=new THREE.Shape();
    shield.moveTo(0,-.104);
    shield.lineTo(.03,-.067);
    shield.lineTo(.03,.065);
    shield.lineTo(0,.103);
    shield.lineTo(-.03,.065);
    shield.lineTo(-.03,-.067);shield.closePath();
    append(extrude(shield,.012,.0025),iron,side*.04,.623,.036);
    for(const y of [.556,.688])rivet(.04,y,.043,.74);
    disc(bronze,.04,.627,.054,.018,.014,.024);
    disc(iron,.04,.627,.069,.018,.015,.009);
    const ring=new THREE.TorusGeometry(.0285,.0058,8,28);
    ring.rotateX(-.13);
    append(ring,bronze,.04*side,.6,.069);

    for(const [material,parts] of buckets){
      const geom=mergeGeometries(parts,false);
      const mesh=new THREE.Mesh(geom,material);
      mesh.name=material.name;
      leaf.add(mesh);
      for(const g of parts)g.dispose();
    }
  }
  return parent;
}
