import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.71,.46,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Seagoing pine case';
  const pi=Math.PI, V=THREE.Vector3;
  let state=10071;
  function random(){ state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296; }
  function finish(name,color,roughness=.72,metalness=0,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }

  // A single block print registers across several boards, including their eased edges.
  function pine(kind) {
    const canvas=document.createElement('canvas');
    canvas.width=1024; canvas.height=512;
    const c=canvas.getContext('2d');
    c.fillStyle='#e9b170'; c.fillRect(0,0,1024,512);
    for(let i=0;i<5;i++){
      c.fillStyle=['#d69b5a','#daa163','#dfa66b','#e3ae72','#d89b5c'][i];
      c.fillRect(0,102.4*i,1024,103);
      const shade=c.createLinearGradient(0,i*102.4,0,(i+1)*102.4);
      shade.addColorStop(0,'#602b1755'); shade.addColorStop(.13,'#ffeaac10');
      shade.addColorStop(.79,'#582a1306');shade.addColorStop(1,'#78391744');
      c.fillStyle=shade; c.fillRect(0,i*102.4,1024,103);
    }
    // Dark kernel, pale sapwood and tapering latewood streaks.
    for(let k=0;k<9;k++){
      let x=80+random()*850,y=60+random()*400;
      for(let j=5;j>0;j--){
        c.beginPath(); c.ellipse(x,y,3+j*7,1+j*1.5,-.04,0,pi*2);
        c.fillStyle=j===1?'#61301777':j%2?'#8e491c44':'#ffd98755'; c.fill();
      }
    }
    for(let i=0;i<2000;i++){
      let x=random()*1290-265,y=random()*512,l=20+random()**3*530,w=.35+random()**3*5;
      c.fillStyle=i%3?'#65281032':'#ffefbc60';
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+l*.38,y+w*1.5,x+l,y-2);
      c.quadraticCurveTo(x+l*.38,y-w*.65,x,y);c.fill();
    }
    if(kind!=='timber'){
      c.save();
      if(kind==='bow'){
        c.translate(231,188); c.scale(1,.91);
        const ring=(r,w,ink)=>{c.beginPath();c.arc(0,0,r,0,pi*2);c.lineWidth=w;c.strokeStyle=ink;c.stroke();};
        ring(95,18,'#133f40'); ring(96,7,'#f5d8a1'); ring(110,4,'#183433');
        c.strokeStyle=c.fillStyle='#103737'; c.lineWidth=15;c.lineJoin='round';
        c.beginPath(); c.moveTo(0,-38); c.lineTo(0,67);
        c.moveTo(-40,-23); c.lineTo(40,-23); c.stroke();
        c.beginPath();c.arc(0,-52,14,0,pi*2);c.lineWidth=10;c.stroke();
        c.beginPath();c.moveTo(-64,5);c.quadraticCurveTo(-54,42,0,69);
        c.quadraticCurveTo(54,42,64,5); c.lineWidth=14;c.stroke();
        for(let s of [-1,1]){
          c.beginPath();c.moveTo(72*s,-9);c.lineTo(74*s,24);c.lineTo(43*s,8);c.fill();
        }
      } else {
        c.translate(0,70); c.scale(1,.86);
        c.fillStyle='#173f3e';
        for(let x of [443,581]){
          c.beginPath();c.moveTo(x,281);c.lineTo(x+55,338);
          c.lineTo(x+20,338);c.lineTo(x+20,410);c.lineTo(x-20,410);
          c.lineTo(x-20,338);c.lineTo(x-55,338);c.fill();
        }
        c.fillRect(384,422,256,14);
      }
      c.restore();
      for(let i=0;i<3600;i++){
        c.fillStyle=i%2?'#e7b36e88':'#dda16577';
        c.fillRect(random()*1024,random()*512,random()*7,random()*1.8);
      }
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
    return t;
  }
  const grain=pine('timber');
  const beam=finish('Planed yellow pine','#f4dfc0',.74,0,grain);
  const brace=finish('Ochre pitch pine','#e2b790',.75,0,grain);
  const runner=finish('Tar sealed skids','#b68868',.85,0,grain);
  const face=finish('Anchor block print on pine','#ffedce',.82,0,pine('bow'));
  const end=finish('Shipping arrows on pine','#f1dec5',.78,0,pine('stern'));
  const dark=finish('Shadow in board joints','#663c28');
  const strap=finish('Bottle green lacquer on iron','#266467',.42,.38);
  const rim=finish('Worn tinned strap edges','#87998c',.42,.62);
  const brass=finish('Yellow brass eyelets','#c88742',.36,.64);
  const nail=finish('Blued clout heads','#4f4840',.51,.65);
  const hemp=['#d8ab66','#bd8750','#edc785'].map((v,i)=>finish('Manila lay '+(i+1),v,.94));
  function place(parent,g,m,x,y,z){
    const o=new THREE.Mesh(g,m); o.position.set(x,y,z);parent.add(o);return o;
  }
  function block(parent,m,x,y,z,w,h,d,r=.005,row=-1){
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    if(m.map){
      const {position:p,uv}=g.attributes;
      const u0=random()*.11,v0=Math.floor(random()*5)/5;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i)/w+.5,v=(d>h?p.getZ(i)/d:p.getY(i)/h)+.5;
        uv.setXY(i,row<0?u0+u*.88:u,row<0?v0+.008+.185*v:(row+v)*.2);
      }
    }
    return place(parent,g,m,x,y,z);
  }
  function stud(parent,m,x,y,z,r=.011,up=false){
    const o=place(parent,new THREE.SphereGeometry(r,8,4),m,x,y,z);
    if(up)o.scale.y=.48; else o.scale.z=.48;
  }
  function handle(parent){
    for(let s of [-1,1]){
      const x=s*.196;
      const pad=place(parent,new THREE.CylinderGeometry(.053,.058,.012,20),strap,x,.667,.461);
      pad.rotation.x=pi/2;
      place(parent,new THREE.TorusGeometry(.031,.01,7,18),brass,x,.667,.471);
      for(let k of [-1,1])stud(parent,rim,x+k*.044,.667,.467,.005);
    }
    const pull=new THREE.CatmullRomCurve3([
      [-.196,.667,.448],[-.196,.661,.508],[-.166,.576,.54],[-.11,.547,.544],
      [0,.54,.545],[.11,.547,.544],[.166,.576,.54],[.196,.661,.508],[.196,.667,.448]
    ].map(p=>new V(...p)));
    const count=112, fr=pull.computeFrenetFrames(count,false);
    hemp.forEach((m,j)=>{
      const pts=[];
      for(let i=0;i<=count;i++){
        let a=2*pi*(i/count*12+j/3);
        pts.push(pull.getPointAt(i/count).addScaledVector(fr.normals[i],.009*Math.sin(a))
          .addScaledVector(fr.binormals[i],.009*Math.cos(a)));
      }
      place(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),count,.0105,6,false),m,0,0,0);
    });
  }
  function diagonal(parent) {
    // Saw the brace to both rails of the opening before easing its edges.
    const outline=[[-.614,-.315],[-.483,-.315],[.614,.242],[.614,.315],[.483,.315],[-.614,-.242]];
    const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:.034,bevelSize:.005,bevelThickness:.004,bevelSegments:1});
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i);
      uv.setXY(i,.5+(x+y*.507)/1.61,.3+(y-x*.507)*1.14);
    }
    place(parent,g,brace,0,.54,.461);
    for(let s of [-1,1]){
      stud(parent,nail,s*.546,.54+s*.256,.5,.012);
      stud(parent,nail,s*.461,.54+s*.255,.5,.012);
    }
  }

  // Bottom runners carry the load below the crimped steel hoop.
  block(root,dark,0,.54,0,1.4,.808,.85);
  block(root,runner,0,.115,0,1.46,.058,.96);
  for(let s of [-1,1]){
    block(root,runner,.66*s,.046,0,.17,.092,.974,.012);
    block(root,brace,0,.966,s*.428,1.498,.058,.143,.006);
    block(root,strap,0,.998,s*.406,1.616,.009,.057,.002);
    for(let x of [-.515,.515])stud(root,brass,x,1.003,s*.406,.011,true);
  }
  for(let i=-2;i<=2;i++)block(root,beam,0,.967,i*.142,1.497,.056,.14,.005);

  for(let s of [-1,1]){
    const front=new THREE.Group(),side=new THREE.Group();root.add(front,side);
    front.rotation.y=s===1?0:pi; side.rotation.y=s*pi/2;
    for(let j=0;j<5;j++){
      const y=.54+(j-2)*.16;
      block(front,face,0,y,.441,1.42,.158,.034,.004,j);
      block(side,end,0,y,.73,.858,.158,.039,.004,j);
    }
    for(let y of [.155,.925]){
      block(front,beam,0,y,.48,1.504,.128,.046,.007);
      block(side,brace,0,y,.77,.921,.128,.044,.007);
      for(let a of [-1,1]){
        stud(front,nail,a*.566,y,.503);
        stud(side,nail,a*.274,y,.792);
      }
    }
    diagonal(front);
    for(let a of [-1,1]){
      const x=a*.686;
      const post=block(front,beam,x,.54,.48,.646,.13,.048,.006);post.rotation.z=pi/2;
      const jamb=block(side,beam,a*.406,.54,.77,.646,.102,.044,.006);jamb.rotation.z=pi/2;
      block(front,strap,x,.543,.51,.078,.91,.015,.004);
      block(side,strap,a*.406,.545,.8,.057,.903,.016,.004);
      for(let y of [.137,.254,.826,.944]){
        stud(front,brass,x,y,.519,.014);
        stud(side,brass,a*.406,y,.808,.012);
      }
      for(let j of [-1,1])block(front,rim,x+j*.032,.54,.518,.003,.893,.002,.0007);
      block(front,strap,x,.402,.522,.09,.122,.014,.004);
      for(let y of [.36,.444]) block(front,rim,x,y,.53,.091,.009,.008,.002);
      stud(front,brass,x,.402,.53,.011);
    }
    const eyelets=new THREE.Group();eyelets.position.z=.293;side.add(eyelets);
    handle(eyelets);
    block(root,strap,s*.686,1.002,0,.078,.015,1.03,.004);
    for(let j of [-1,1]){
      block(root,rim,s*.686+j*.032,1.01,0,.003,.002,1.014,.0008);
      stud(root,brass,s*.686,1.01,.418*j,.015,true);
      block(root,strap,s*.686,.088,.487*j,.079,.013,.062,.003);
    }
  }
  return root;
}
