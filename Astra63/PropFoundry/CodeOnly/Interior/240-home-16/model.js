import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.47,.49,1];

export function createProp(){
  // A hand mill with a removable cast bridge and a single sliding grounds drawer.
  // All turning profiles and joinery dimensions below are in millimetres.
  const mill=new THREE.Group();
  mill.name='Oak box coffee mill';
  mill.scale.setScalar(.001);
  const pi=Math.PI;
  const surface=(name,color,roughness=.42,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const iron=surface('Blue blackened steel',0x263b45,.38,.7);
  const edge=surface('Polished steel',0x9fa9a8,.27,.8);
  const enamel=surface('Peacock green japan finish',0x145254,.28,.38);
  const recess=surface('Recesses',0x271c19,.78);
  const brass=surface('Warm spun brass',0xe1a543,.29,.72);
  const bronze=surface('Antique brass',0x9f5625,.48,.61);
  const copper=surface('Polished copper hopper',0xcf6839,.315,.73);
  const inside=surface('Tarnish inside hopper',0xa95430,.46,.56);
  const china=surface('Ivory porcelain',0xffe9bc,.22);
  const dark=surface('Ebonised pear',0x392526,.33);
  const roast=[surface('Vienna roast',0x65331e,.38),surface('City roast',0x7e4125,.4),surface('Espresso roast',0x4c2419,.37)];
  function grain(name,color,offset){
    const mat=surface(name,color,.4);
    if(typeof document==='undefined')return mat;
    const c=document.createElement('canvas');c.width=512;c.height=256;
    const ctx=c.getContext('2d'),data=ctx.createImageData(c.width,c.height);
    let seed=offset*2107;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      seed=seed*16807%2147483647;
      const d=(y-102)**2/920+(x-170-offset*35)**2/13800;
      const t=y+offset+Math.sin(.041*y+x*.009)*6+Math.cos(y*.13-.014*x)*1.5+Math.exp(-d)*32;
      const ring=Math.abs(Math.sin(.271*t+Math.cos(t*.071)));
      const v=227-27*ring**11-5*Math.cos(t*2.35)-12*Math.sin(.1*t)-seed/2147483647*19-7*Math.sin(t*.19);
      const k=4*(512*y+x);
      data.data[k]=v+15;data.data[k+1]=v;data.data[k+2]=v-13;data.data[k+3]=255;
    }
    ctx.putImageData(data,0,0);
    const tex=new THREE.CanvasTexture(c);
    tex.wrapS=tex.wrapT=THREE.MirroredRepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    mat.map=tex;
    return mat;
  }
  const oak=grain('Quartersawn oak',0xd38546,1);
  const trim=grain('Fumed oak',0x8b4024,2);
  const drawer=grain('Golden oak',0xe69a56,3);
  const knob=grain('Turned rosewood grip',0x913c22,4);
  const add=(geo,mat,x=0,y=0,z=0)=>{
    const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,y,z);mill.add(mesh);return mesh;
  };
  function box(m,x,y,z,w,h,d,r=1){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map){
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+Math.abs(y*.038),uv.getY(i)*Math.min(h/54,1)+x*.034);
    }
    return add(g,m,x,y,z);
  }
  const lathe=(m,x,y,z,p,n=32)=>add(new THREE.LatheGeometry(p.map(([r,t])=>new THREE.Vector2(r,t)),n),m,x,y,z);
  function facing(m,x,y,z,p,n=24){const a=lathe(m,x,y,z,p,n);a.rotation.x=pi/2;return a}
  function ring(m,x,y,z,r,t,n=36){
    const a=add(new THREE.TorusGeometry(r,t,6,n),m,x,y,z);a.rotation.x=-pi/2;return a;
  }
  function screw(x,y,z,r){
    lathe(brass,x,y,z,[[r,-1],[r,.5],[r*.79,1],[.01,1]],10);
    box(iron,x,y+1,z,r*1.58,.15,.55,0).rotation.y=(x+z)*.037;
  }
  // Breadboard base, cove and turned button feet.
  for(const x of [-58,58])for(const z of [-58,58]){
    lathe(dark,x,0,z,[[.01,0],[9.6,0],[11,1],[11.8,4],[11,6],[9,7],[9,9]],16);
  }
  box(trim,0,11.5,0,171,8,171,2.5);
  box(oak,0,17,0,166,6,166,2.2);
  box(iron,0,20,0,157,2,157,.86);
  box(trim,0,22,0,153,3,153,1.2);
  box(oak,0,62,0,146,78,146,1.1);
  for(const s of [-1,1]){
    // Through dovetails with exposed end grain at both ends of the carcase.
    for(let j=0;j<5;j++)for(const side of [-1,1]){
      const p=new THREE.Shape();
      p.moveTo(-5,-5);p.lineTo(5,-3.8);p.lineTo(5,3.8);p.lineTo(-5,5);
      const a=add(new THREE.ExtrudeGeometry(p,{depth:.6,bevelEnabled:false}),trim,s*68,30+15.6*j,side*72.65);
      if(s===1)a.rotation.z=pi;
      box(drawer,s*73,37+15.6*j,side*67.7,.7,6,10,.3);
    }
    box(trim,s*73,64,0,2,59,106,1);
    box(oak,s*74,64,0,2.6,55.5,102,1);
    for(const j of [-1,1]){
      box(trim,s*75,64+j*22,0,.8,1.6,90,.3);
      box(trim,s*75,64,j*45,.8,45,1.6,.3);
    }
  }
  // Drawer lip, thumb pull and backing plate.
  box(recess,0,46,73,116,41,2,1);
  box(trim,0,46,74,113,38,4,1.7);
  box(drawer,0,46,77,109,34,6,2.3);
  for(const s of [-1,1]){
    box(trim,0,46+s*12,80,98,1,1,.4);
    box(trim,49*s,46,80,1,24,1,.4);
  }
  facing(bronze,0,46,79.8,[[12.3,0],[12,1.5],[10,2.5],[5,3],[4,7]]);
  facing(brass,0,46,80,[[10,1.8],[11,2.4],[10,3.2],[5,3.2],[5,9],[7,10]]);
  facing(china,0,46,89,[[5,.1],[9,2],[11.5,5],[11.7,8.5],[10,11],[6,12],[.01,12]]);
  facing(brass,0,46,100,[[3.6,0],[3,2.3],[.01,3]],16);
  // Pressed brass escutcheon, with a raised pair of coffee leaves.
  box(trim,0,82,73.6,59,22,3,1.4);
  box(brass,0,82,75,56,20,2.2,1);
  box(enamel,0,82,76,50,16,1.3,.6);
  for(const s of [-1,1]){
    facing(brass,s*21,82,76,[[2,0],[1.85,1.4],[.01,1.8]],10);
    const leaf=add(new THREE.SphereGeometry(1,12,7),brass,6*s,82,77);
    leaf.scale.set(6.8,3,.92);leaf.rotation.z=.6*s;
  }
  box(trim,0,101,0,152,4,152,1.5);
  box(iron,0,103,0,158,2.2,158,.8);
  box(trim,0,107,0,166,6.5,166,2.5);
  box(oak,0,113,0,171,8.3,171,3);
  box(drawer,0,117.6,0,161,3.6,161,1.7);
  for(const x of [-65,65])for(const z of [-65,65]){
    lathe(bronze,x,119,z,[[5,0],[5,.8],[.1,.8]],14);
    screw(x,119.7,z,3.5);
  }
  // Burr housing and rebated copper bowl. The rim curls around brass wire.
  const turn=(m,p,n)=>lathe(m,0,0,0,p,n);
  turn(enamel,[[.01,119],[65,119],[66,120],[66,124],[63,126],[49,126],[46,130],[38,133],[36,138],[36,144]],40);
  ring(brass,0,124,0,64.6,1.35);
  for(let i=0;i<6;i++){
    const a=pi*i/3+pi/6;
    screw(56*Math.sin(a),126,56*Math.cos(a),3.8);
  }
  turn(bronze,[[33,136],[40,138],[40,142],[35,144]]);
  turn(copper,[[34,141],[36,144],[42,149],[56,158],[64,166],[68,174],[70,183],[70,187],[72,189],[72,191],[68,191]],48);
  turn(inside,[[68,191],[66,178],[62,169],[54,161],[34,147],[10,146]],48);
  ring(brass,0,190,0,70,3,48);
  ring(bronze,0,179,0,69,1.1,48);
  ring(brass,0,177,0,68.8,.95,48);
  turn(roast[2],[[57,165],[58,168],[45,171],[12,173],[.1,173]]);
  // Irregular, individually grooved roasted beans.
  const bean=new THREE.SphereGeometry(1,10,7);
  const pos=bean.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    pos.setXYZ(i,7.2*x,y*3.7-(y>0?Math.exp(-82*(z+.14*Math.sin(4*x))**2)*1.5:0),z*4.6);
  }
  bean.computeVertexNormals();
  for(let row=0;row<4;row++){
    const count=7+row*5;
    for(let i=0;i<count;i++){
      const a=i*2*pi/count+row*.56,r=17+row*11.7+1.9*Math.sin(i*3.6);
      const b=add(bean,roast[(row+i*7)%3],r*Math.cos(a),174.4-row*1.24+1.4*Math.cos(i*23),r*Math.sin(a));
      b.rotation.set(.4*Math.cos(i*4.9),-a+pi/2+.57*Math.sin(i*4.2),.35*Math.cos(i*3.34),'YXZ');
    }
  }
  // The cast bridge bolts to lugs on opposite sides of the hopper.
  turn(iron,[[8,166],[8,222],[.01,222]],18);
  const bridge=new THREE.Shape();
  bridge.moveTo(-78,192);bridge.lineTo(-78,199);bridge.lineTo(-60,199);
  bridge.bezierCurveTo(-47,199,-39,215,-14,215);bridge.lineTo(14,215);
  bridge.bezierCurveTo(39,215,47,199,60,199);bridge.lineTo(78,199);bridge.lineTo(78,192);
  bridge.lineTo(59,192);bridge.bezierCurveTo(41,192,38,204,14,204);bridge.lineTo(-14,204);
  bridge.bezierCurveTo(-38,204,-41,192,-59,192);
  add(new THREE.ExtrudeGeometry(bridge,{depth:17,bevelSize:1.3,bevelThickness:1.3,bevelSegments:2,curveSegments:7}),enamel,0,0,-8.5);
  for(const s of [-1,1]){
    box(enamel,69*s,187,0,19,11,19,2);
    lathe(bronze,69*s,200,0,[[6,0],[6,2],[.01,2]],16);
    screw(69*s,202,0,4.4);
  }
  turn(enamel,[[10,196],[14,198],[16,205],[16,214],[14,218],[.01,218]],24);
  turn(brass,[[12,217],[14,219],[14,222],[11,223],[11,225],[.01,225]],24);
  turn(iron,[[8,222],[8,234],[.01,234]],16);
  turn(brass,[[12,224],[15,225],[15,230],[13,232],[.01,232]],24);
  for(let i=0;i<16;i++){
    const a=i*pi/8;
    box(bronze,15*Math.sin(a),227.4,15*Math.cos(a),2.2,4.8,1.2,.45).rotation.y=a;
  }
  // Forged offset crank with an oil-polished turning grip.
  const arm=new THREE.Shape();
  arm.moveTo(-6,234);arm.lineTo(12,234);
  arm.bezierCurveTo(42,234,38,250,69,250);
  arm.lineTo(126,250);arm.lineTo(126,259);arm.lineTo(67,259);
  arm.bezierCurveTo(40,259,43,244,12,244);arm.lineTo(-6,244);
  add(new THREE.ExtrudeGeometry(arm,{depth:12,bevelThickness:1.5,bevelSize:1.6,bevelSegments:2,curveSegments:9}),iron,0,0,-6);
  turn(iron,[[.01,231],[11,231],[13,234],[13,245],[10,246],[.01,246]],24);
  turn(edge,[[8,245],[11,246],[11,248],[.01,248]],20);
  turn(brass,[[8,247],[9,249],[9,255],[8,256],[.01,256]],6);
  turn(iron,[[4.5,255],[4.5,259],[.01,259]],14);
  lathe(iron,126,0,0,[[.01,247],[10,247],[11,250],[11,259],[10,262],[.01,262]],20);
  lathe(brass,126,0,0,[[.1,243],[6,244],[6,247],[5,249],[5,261],[9,262],[9,266],[5,268]],20);
  lathe(knob,126,0,0,[[6,265],[11,267],[11,270],[9,273],[9,281],[12,288],[16,295],
    [17.7,302],[17.3,309],[14.5,315],[10,318],[.01,320]],28);
  ring(brass,126,271,0,10,1.2,24);
  ring(dark,126,284,0,10.35,1.05,24);
  lathe(brass,126,0,0,[[5,318],[5,320],[3,321],[.01,321]],16);
  return mill;
}
