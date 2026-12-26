import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 청어 나무상자. The two skids sit at Y = 0. Carry slots go all the way through.
export const view=[.498,.953,1];
const pi=Math.PI, tau=2*pi;
const rgb=h=>new THREE.Color(h);
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.min(1,Math.max(0,t));

function boards(rnd,paint){
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d');
  const knots=Array.from({length:9},()=>[48+rnd()*928,18+rnd()*472,17+rnd()*31]);
  g.fillStyle=paint?'#428987':'#daa063';g.fillRect(0,0,1024,512);
  const wood=(x,y)=>{
    let w=4*Math.sin(.009*x+y*.031)+2*Math.cos(.024*x+y*.065);
    for(const [a,b,r] of knots){
      const h=y-b;
      w+=r*.23*Math.sign(h)*Math.exp(-((x-a)**2/r**2+h*h*4/(r*r)));
    }
    return y+w;
  };
  for(let i=0;i<1200;i++){
    const x=rnd()*1300-300,y=rnd()*524-6,l=i<150?1050:19+rnd()*345;
    g.strokeStyle=i%4===0?'rgba(255,237,183,.22)':i%3?'rgba(65,26,7,.116)':'rgba(72,39,20,.065)';
    g.lineWidth=i<150?2+rnd()*7:.36+rnd()*1.6;
    g.beginPath();
    for(let a=x;a<x+l;a+=8)g.lineTo(a,wood(a,y)+rnd()*.78);
    g.stroke();
  }
  for(const [x,y,r] of knots){
    const t=rnd()*.09-.045;
    for(let j=4;j>0;j--){
      g.beginPath();g.ellipse(x,y,r*j*.20,r*j*.048,t,.03,.99*tau);
      g.strokeStyle='rgba(77,30,11,.32)';g.lineWidth=1.3;g.stroke();
      if(j===1){g.fillStyle='rgba(76,35,19,.43)';g.fill()}
    }
  }
  for(let i=0;i<(paint?470:190);i++){
    const x=1024*rnd(),y=512*rnd(),l=2+rnd()**3*67,h=rnd()**2*(paint?5.2:3.3);
    g.fillStyle=paint?(i%2?'#c49660':'#af8259'):'rgba(255,220,145,.31)';
    g.beginPath();g.moveTo(x,y);g.lineTo(x+l*.47,y-h);g.lineTo(x+l,y+.3);g.lineTo(x+l*.36,y+.6);g.fill();
  }
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;return t;
}

function scales(rnd){
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const g=c.getContext('2d');g.fillStyle='#f8fafa';g.fillRect(0,0,512,256);
  for(let j=0;j<24;j++){
    for(let k=0;k<35;k++){
      const x=126+k*10+5*(j%2),y=256*j/24,w=4+rnd()*3;
      g.beginPath();g.moveTo(x,y-5);g.quadraticCurveTo(x+w*2,y,x,y+5);
      g.strokeStyle='rgba(30,68,84,'+(.13+.38*rnd())+')';g.lineWidth=1.25;g.stroke();
      if(rnd()<.45){
        g.beginPath();g.moveTo(x+w-4,y-3);g.lineTo(x+w-2,y);g.strokeStyle='#ffffff';g.lineWidth=2.3;g.stroke();
      }
    }
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function fishMark(rnd){
  const grain=boards(rnd,false);
  const c=document.createElement('canvas');c.width=1024;c.height=128;
  const g=c.getContext('2d');
  g.drawImage(grain.image,0,203,1024,128,0,0,1024,128);
  g.save();g.translate(512,64);
  g.globalAlpha=.89;g.fillStyle='#174d50';g.strokeStyle='#174d50';
  g.lineWidth=5;g.lineCap='round';
  g.beginPath();
  g.moveTo(-104,-5);g.quadraticCurveTo(-62,-24,-15,-26);g.lineTo(21,-43);g.lineTo(18,-26);
  g.quadraticCurveTo(103,-27,134,0);g.quadraticCurveTo(87,39,-25,24);
  g.lineTo(-51,35);g.lineTo(-47,19);g.quadraticCurveTo(-83,10,-104,5);
  g.lineTo(-151,31);g.lineTo(-137,0);g.lineTo(-151,-31);g.closePath();
  g.moveTo(73,-21);g.quadraticCurveTo(57,1,73,21);g.quadraticCurveTo(42,1,73,-21);
  g.moveTo(100,-5);g.arc(94,-5,6,0,tau);
  g.moveTo(40,-4);g.quadraticCurveTo(1,0,-56,-4);g.quadraticCurveTo(14,7,18,6);
  g.fill('evenodd');
  for(const s of [-1,1])for(const h of [-7,7]){
    g.beginPath();g.moveTo(s*169,h);
    for(let i=0;i<3;i++)g.quadraticCurveTo(s*(185+i*30),h+9,s*(199+i*30),h-2);
    g.stroke();
  }
  g.restore();
  for(let i=0;i<220;i++){
    const x=257+rnd()*505,y=29+rnd()*70,w=1+rnd()*13;
    g.drawImage(grain.image,x,203+y,w,.38+rnd()*1.6,x,y,w,.64+rnd()*1.4);
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}

// Construct a herring as a tapered series of body sections. The same sections
// provide the curved drawing surface for lips, gill covers and paired fins.
const sections=[
  [0,.006,.003],[.024,.025,.019],[.053,.043,.029],[.099,.064,.044],
  [.151,.082,.056],[.218,.095,.064],[.29,.103,.067],[.392,.105,.067],
  [.51,.093,.061],[.63,.074,.048],[.74,.046,.033],[.822,.028,.018],[.868,.021,.014],[.898,.019,.005]
];
function geometry(p,c,uv,idx){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

export function createProp(){
  let seed=35622;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const root=new THREE.Group(),oak=[],teal=[],stamp=[],iron=[],ice=[],skin=[],details=[],shiny=[];
  const zero=[0,0,0];
  function place(g,dst,p=zero,rot=zero,tint=null){
    if(tint){
      const c=rgb(tint),v=[];
      for(let i=0;i<g.attributes.position.count;i++)v.push(c.r,c.g,c.b);
      g.setAttribute('color',new THREE.Float32BufferAttribute(v,3));
    }
    g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(...p);
    g.clearGroups();dst.push(g.index?g.toNonIndexed():g);
  }
  function plank(g,dst,tint,p,rot,length){
    const attrib=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    const u=.013+rnd()*(.949-length/.78),v=.022+rnd()*.641,color=rgb(tint);
    const cols=[];
    for(let i=0;i<attrib.count;i++){
      const x=attrib.getX(i),y=attrib.getY(i),z=attrib.getZ(i);
      const side=Math.abs(n.getZ(i))<.6;
      uv.setXY(i,u+(x+length*.5)/.78,v+1.78*(side?z:y));
      if(dst===stamp)uv.setXY(i,.5+(z>0?x:-x)/length,.5+y/.084);
      const wear=1-.11*(Math.abs(x)/length*2)**3;
      const k=wear*(1+.16*n.getY(i))*(Math.abs(n.getX(i))>.7?.72:1);
      const a=dst===teal&&Math.abs(n.getY(i))>.51?.26:0;
      cols.push(color.r*k*(1+a),color.g*k,color.b*k*(1-a*.32));
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    place(g,dst,p,rot);
  }
  function board(l,h,d,p,rot=zero,dst=oak,tint='#ffe6ce',r=.0035){
    plank(new RoundedBoxGeometry(l,h,d,1,r),dst,tint,p,rot,l);
  }
  function nail(x,y,z,s,axis){
    const disk=new THREE.CylinderGeometry(.0058,.0074,.0044,8).rotateX(pi/2);
    const rim=new THREE.CylinderGeometry(.0082,.0088,.0013,8).rotateX(pi/2);
    place(rim,iron,[x,y,z],[0,axis?s*pi/2:s<0?pi:0,0],'#604539');
    place(disk,iron,[x+(axis?s*.002:0),y,z+(axis?0:s*.002)],[0,axis?s*pi/2:s<0?pi:0,0],'#797775');
  }
  for(const s of [-1,1]){
    board(.45,.025,.071,[.241*s,.0125,0],[0,pi/2,0],oak,'#caa584');
  }
  for(let j=-2;j<=2;j++)board(.696,.017,.0875,[0,.0335,j*.089],zero,oak,'#c0997d');
  for(const s of [-1,1]){
    const z=s*.221;
    board(.696,.065,.02,[0,.075,z],zero,oak,'#edc8a4');
    board(.696,.084,.02,[0,.1515,z],zero,stamp,'#ffebd0');
    board(.696,.056,.021,[0,.224,z],zero,teal,'#f1e9d9');
    for(const a of [-1,1]){
      board(.225,.057,.021,[a*.301,.14,z+s*.019],[0,0,pi*.5],oak,'#e6b484');
      board(.201,.034,.033,[a*.311,.142,s*.194],[0,0,pi/2],oak,'#cfaa89');
      for(const y of [.067,.152,.222])nail(a*.301,y,z+s*.0294,s,false);
    }
    board(.422,.055,.021,[s*.338,.07,0],[0,pi/2,0],oak,'#f0ccac');
    board(.422,.074,.021,[s*.338,.1365,0],[0,pi/2,0],oak,'#ffe2ba');
    const end=new THREE.Shape();
    end.moveTo(-.21,-.054);end.lineTo(.21,-.054);end.lineTo(.21,.022);
    end.lineTo(.137,.054);end.lineTo(-.137,.054);end.lineTo(-.21,.022);end.closePath();
    const slot=new THREE.Path();
    slot.moveTo(-.066,-.016);slot.lineTo(.066,-.016);slot.absarc(.066,.008,.024,-pi/2,pi/2,false);
    slot.lineTo(-.066,.032);slot.absarc(-.066,.008,.024,pi/2,pi*1.5,false);slot.closePath();
    end.holes.push(slot);
    const geo=new THREE.ExtrudeGeometry(end,{depth:.015,bevelEnabled:true,bevelSegments:1,bevelSize:.0022,bevelThickness:.0028,curveSegments:5});
    geo.translate(0,0,-.0075);
    plank(geo,teal,'#eee7dc',[s*.338,.232,0],[0,s*pi/2,0],.42);
    for(const a of [-1,1])for(const y of [.071,.137,.222])nail(s*.3485,y,a*.177,s,true);
  }

  // Broken ice bed, opaque to keep the small glints stable in the asset bake.
  const mixIce=['#799eaf','#accad8','#c8e8ed','#b2cbd2','#90adb7','#96b8c7'];
  board(.644,.135,.411,[0,.1095,0],zero,oak,'#817975');
  place(new RoundedBoxGeometry(.645,.041,.405,1,.012),ice,[0,.194,0],zero,'#87a5ae');
  function chip(x,y,z,w,dy,d){
    const g=new THREE.DodecahedronGeometry(1,0);
    g.scale(w,dy,d);
    place(g,ice,[x,y,z],[rnd()*.46,rnd()*3,rnd()*.26],mixIce[Math.floor(rnd()*mixIce.length)]);
  }
  for(let i=0;i<230;i++){
    const side=i%2?1:-1;
    const x=i<80?side*(.223+rnd()*.075):rnd()*.606-.303;
    const z=i>170?side*(.132+rnd()*.053):(rnd()-.5)*.353;
    chip(x,.205+rnd()*.023+(Math.abs(x)>.246?.013:0),.992*z,.015+rnd()*.023,.01+rnd()*.019,.013+rnd()*.016);
  }
  function herring(origin,L,yaw,roll,bend){
    const P=[],C=[],UV=[],IDX=[];
    const local=[];
    const palette=[
      [-1,'#10253f'],[-.82,'#154a60'],[-.58,'#276b86'],[-.32,'#5292aa'],
      [-.15,'#83bfcb'],[.015,'#bcd4dc'],[.43,'#c0bab4'],[1,'#f6deba']
    ];
    const pickColor=d=>{
      const k=palette.findIndex(([q],i)=>i>0&&q>=d);
      const [lo,a]=palette[k-1],[hi,b]=palette[k];
      return rgb(a).lerp(rgb(b),(d-lo)/(hi-lo));
    };
    function bendAt(x){return bend*(Math.sin((x-.16)*5.4)+.55*Math.cos(x*7.06))}
    function body(x,ang,h=0){
      const k=sections.findIndex(([p],i)=>i>0&&p>=x),[x0,r0,w0]=sections[k-1],[x1,r1,w1]=sections[k];
      const t=(x-x0)/(x1-x0);
      const y=Math.sin(ang)*(lerp(w0,w1,t)+h);
      const z=Math.cos(ang)*(lerp(r0,r1,t)+h)+bendAt(x);
      return [x-.5,y,z];
    }
    const n=18;
    for(let j=0;j<sections.length;j++){
      const [x]=sections[j];
      for(let i=0;i<=n;i++){
        const t=i/n*tau,k=P.length/3;
        const c=pickColor(Math.cos(t));
        if(x<.218)c.lerp(rgb('#7d969b'),.25);
        P.push(...body(x,t));C.push(c.r,c.g,c.b);UV.push(x,i/n);
        if(i<n&&j<sections.length-1)IDX.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);
      }
    }
    for(let i=1;i<n-1;i++){
      const j=(n+1)*(sections.length-1);
      IDX.push(0,i,i+1,j,j+i+1,j+i);
    }
    const bodyGeo=geometry(P,C,UV,IDX);
    function sphere(center,r,c){
      const g=new THREE.SphereGeometry(1,10,6);
      g.scale(...r);g.translate(...center);local.push([g,shiny,c]);
    }
    const fp=[],fc=[],ft=[],fi=[];
    function patch(a,b,c,ca,cb=ca,cc=ca){
      const i=fp.length/3;
      fp.push(...a,...b,...c);
      for(const q of [ca,cb,cc])fc.push(...rgb(q).toArray());
      ft.push(0,0,1,0,0,1);fi.push(i,i+1,i+2);
    }
    function fin(base,edge,tip='#3f7190'){
      for(let i=1;i<edge.length;i++){
        patch(base,edge[i-1],edge[i],'#7297a3',i%2===1?'#234e67':tip,tip);
      }
    }
    function at(x,z,h=0){return [x-.5,h+Math.max(x-.85,0)*.102,z+bendAt(x)]}
    fin(at(.844,0),[at(.85,-.019),at(.911,-.059),at(.977,-.095,.008),at(1.051,-.12,.013),
      at(1.022,-.071,.007),at(.972,-.031),at(.938,.004),at(.988,.037),at(1.044,.11,-.008),
      at(.97,.093),at(.918,.062),at(.866,.018)],'#254d68');
    fin(at(.463,-.082),[at(.4,-.093),at(.465,-.143,.013),at(.508,-.158,.017),at(.542,-.113,.008),at(.57,-.085),at(.55,-.071)]);
    fin(at(.664,.052),[at(.621,.068),at(.681,.095,.005),at(.744,.097),at(.781,.044),at(.756,.039)]);
    for(const s of [-1,1]){
      const [x,y,z]=body(.101,s*1.82,-.003);
      sphere([x,y,z],[.031,.011,.031],'#18333a');
      sphere([x,y+s*.004,z],[.025,.011,.025],'#e4b557');
      sphere([x-.003,y+s*.009,z],[.016,.009,.016],'#0e2436');
      sphere([x-.009,y+s*.017,z-.006],[.005,.003,.005],'#fafff7');
      function ribbon(path,w,tint){
        for(let k=1;k<path.length;k++){
          const [u,a]=path[k-1],[v,b]=path[k],q=body(u,a*s,.0029),r=body(v,b*s,.0029);
          const g=body(u+w,a*s,.0029),h=body(v+w,b*s,.0029);
          patch(q,r,g,tint);patch(g,r,h,tint);
        }
      }
      ribbon([[.161,2.19],[.201,1.87],[.217,1.52],[.196,1.12],[.151,.741]],.009,'#315467');
      ribbon([[.158,2.19],[.198,1.87],[.214,1.52],[.193,1.12],[.148,.741]],.004,'#e1e8c7');
      ribbon([[.007,1.5],[.013,1.15],[.038,.997],[.071,.94],[.085,1.08]],.006,'#253b49');
      fin(body(.222,s*1.34,.001),[body(.248,s*1.49,.004),body(.313,s*1.403,.009),body(.409,s*1.207,.006),body(.32,s*1.14,.005),body(.237,s*1.198,.003)]);
    }
    local.push([bodyGeo,skin,null],[geometry(fp,fc,ft,fi),details,null]);
    for(const [g,dst,c] of local){
      g.scale(L,L,L);place(g,dst,origin,[roll,yaw,0],c);
    }
  }
  herring([-.065,.241,-.141],.421,.091,.268,.014);
  herring([ .066,.239,-.045],.413,pi+.048,-.21,-.017);
  herring([-.074,.239, .048],.427,-.054,.23,.019);
  herring([ .065,.243, .144],.431,pi-.085,.078,-.012);
  herring([-.026,.284,-.118],.399,pi+.069,-.18,.018);
  herring([-.028,.287, .104],.436,pi+.205,.165,-.018);
  herring([ .033,.298, .002],.464,-.19,.47,-.035);
  function finish(items,name,roughness,metalness,map=null,twoSided=false){
    const g=mergeGeometries(items);
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,map,side:twoSided?THREE.DoubleSide:THREE.FrontSide});
    m.name=name;root.add(new THREE.Mesh(g,m));
  }
  finish(oak,'Salt worn pine',.79,0,boards(rnd,false));
  finish(teal,'Chipped marine green paint',.68,0,boards(rnd,true));
  finish(stamp,'Fishmonger stamp on pine',.74,0,fishMark(rnd));
  finish(iron,'Square cut nail heads',.56,.52);
  finish(ice,'Crushed sea ice',.24,.066);
  finish(skin,'Pearlescent herring scales',.318,.35,scales(rnd));
  finish(details,'Blue fin rays and gill folds',.47,.22,null,true);
  finish(shiny,'Wet eyes and amber irises',.25,.16);
  return root;
}
