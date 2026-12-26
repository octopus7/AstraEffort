import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.555, .315, 1];

export function createProp(){
  const lamp = new THREE.Group();
  lamp.name = 'Starboard oil sidelight';
  const parts = new Map(), pi=Math.PI;
  const V=(...p)=>new THREE.Vector3(...p);
  const radial=(a,r,y)=>V(Math.sin(a)*r,y,Math.cos(a)*r);
  const material=(name,color,metalness,roughness,more={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...more});
  const gilt=material('Polished brass edges','#e5ae5d',.78,.29);
  const brass=material('Cast yellow brass','#c7954b',.75,.39);
  const brown=material('Oil darkened bronze','#754127',.69,.47);
  const copper=material('Folded copper lip','#cc7142',.74,.35);
  const marine=material('Verdigris on solder','#376c60',.54,.61);
  const iron=material('Gunmetal pivots','#354548',.72,.37);
  const black=material('Lampblack inside vents','#1f2726',.16,.75);
  const wood=material('Waxed ebony grip','#4a3021',.08,.38);
  const shell=material('Worked and pickled copper','#b65d34',.67,.46);
  const glass=material('Green optical crown glass','#16b789',.22,.155,{emissive:0x056c43,emissiveIntensity:.63});
  let seed=301;
  const rnd=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;

  if(typeof document!=='undefined'){
    function surface(w,h,draw){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      draw(c.getContext('2d'),w,h);
      const t=new THREE.CanvasTexture(c);
      t.colorSpace=THREE.SRGBColorSpace;
      t.wrapS=THREE.RepeatWrapping;
      return t;
    }
    // The oldest oxide is left in the turned grooves and along the fold lines.
    shell.map=surface(1024,256,(ctx,w,h)=>{
      const g=ctx.createLinearGradient(0,0,0,h);
      for(const [p,t] of [[0,'#784126'],[.05,'#ab532c'],[.24,'#bc6538'],[.57,'#c17545'],[.87,'#b65a31'],[1,'#643e2b']])g.addColorStop(p,t);
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      for(let i=0;i<3600;i++){
        const x=rnd()*w,y=rnd()*h;
        ctx.fillStyle=rnd()>.5?'rgba(107,49,22,.07)':'rgba(255,207,148,.06)';
        ctx.fillRect(x,y,rnd()*21,rnd()*1.4+.4);
      }
      for(let i=0;i<1400;i++){
        const x=rnd()*w,y=rnd()>.45?rnd()**4*h:h-rnd()**4*h;
        const side=Math.min(y,h-y);
        ctx.fillStyle=side<16?'rgba(51,106,92,.39)':'rgba(85,42,20,.22)';
        for(let j=0;j<17;j++)ctx.fillRect(x+rnd()*10,y+rnd()*4,rnd()*2.7,rnd()*1.8);
      }
    });
    shell.color.set(0xffffff);
    // A soft image of the wick is stretched sideways by each prism.
    glass.map=surface(512,384,(ctx,w,h)=>{
      const field=ctx.createLinearGradient(0,0,0,h);
      for(const [p,t] of [[0,'#03342b'],[.09,'#006548'],[.29,'#019568'],[.47,'#27dab2'],[.56,'#38dbac'],[.8,'#048956'],[.93,'#086248'],[1,'#03342d']])field.addColorStop(p,t);
      ctx.fillStyle=field;ctx.fillRect(0,0,w,h);
      const spread=ctx.createRadialGradient(w*.514,h*.49,5,w*.505,h*.5,186);
      spread.addColorStop(0,'rgba(206,255,180,.87)');
      spread.addColorStop(.22,'rgba(102,255,177,.67)');
      spread.addColorStop(.52,'rgba(22,239,155,.45)');
      spread.addColorStop(1,'rgba(4,56,41,0)');
      ctx.fillStyle=spread;ctx.fillRect(0,0,w,h);
      const edges=ctx.createLinearGradient(0,0,w,0);
      edges.addColorStop(0,'rgba(2,20,19,.94)');edges.addColorStop(.25,'rgba(2,29,22,.01)');
      edges.addColorStop(.75,'rgba(2,29,22,.01)');edges.addColorStop(1,'rgba(2,20,19,.94)');
      ctx.fillStyle=edges;ctx.fillRect(0,0,w,h);
      for(let i=0;i<28;i++){
        const x=rnd()*w;
        ctx.fillStyle='rgba(198,255,220,.1)';ctx.fillRect(x,0,1.3*rnd(),h);
      }
    });
    glass.color.set(0xffffff);
    glass.emissiveMap=glass.map;
    glass.emissive.set(0xb6ffe3);
    glass.emissiveIntensity=.31;
  }

  // Workshop dimensions in millimetres. Convert to metres only after assembly.
  function add(m,g,p=V(0,0,0),q){
    if(q)g.applyQuaternion(q);
    g.translate(...p.toArray());
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function lathe(m,points,n=48,a=0,arc=2*pi){
    const g=new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),n,a,arc);
    if(m===glass){
      const pos=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<pos.count;i++)uv.setY(i,(pos.getY(i)-83)/200);
    }
    add(m,g);
  }
  function hoop(m,r,y,t,n=48,a=0,arc=2*pi){
    const g=new THREE.TorusGeometry(r,t,6,n,arc);
    g.rotateX(pi/2);g.rotateY(-pi/2+a+arc);
    add(m,g,V(0,y,0));
  }
  function rod(m,a,b,r,n=10){
    const d=b.clone().sub(a);
    add(m,new THREE.CylinderGeometry(r,r,d.length(),n),a.clone().lerp(b,.5),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function disc(m,r,y,h,n=40){add(m,new THREE.CylinderGeometry(r,r,h,n),V(0,y,0));}
  function plate(m,a,r,y,w,h,d){add(m,new THREE.BoxGeometry(w,h,d).rotateY(a),radial(a,r,y));}
  function ringBolt(m,a,r,y,radius=4.8){
    const g=new THREE.SphereGeometry(radius,8,4,0,pi*2,0,pi/2);
    g.scale(1,.69,1).rotateX(pi/2).rotateY(a);
    add(m,g,radial(a,r,y));
  }
  function studRow(m,count,r,y,size){
    for(let i=0;i<count;i++)ringBolt(m,2*pi*(i+.5)/count,r,y,size);
  }
  function bent(m,points,r,n=28) {
    const path = new THREE.CatmullRomCurve3(points);
    add(m,new THREE.TubeGeometry(path,n,r,8,false));
  }

  // Rolled base, removable oil reservoir, and the screw filler on the side.
  lathe(iron,[[0,0],[136,0],[143,2],[146,6],[146,11],[143,14],[0,14]]);
  lathe(shell,[[0,11],[144,11],[149,15],[149,22],[146,26],[137,30],[134,36],[134,62],[138,66],[142,69],[142,74],[0,74]],56);
  hoop(gilt,146,23,2.6);
  hoop(marine,134,35,1.8);
  studRow(copper,18,133,49,4.2);
  lathe(brass,[[0,70],[147,70],[151,74],[151,81],[146,85],[134,88],[0,88]]);
  hoop(brown,148,72,1.8);
  hoop(gilt,147,84,2.2);
  hoop(iron,132,88,2.8);
  const plug=1.315;
  rod(brown,radial(plug,130,49),radial(plug,149,49),18,20);
  rod(brass,radial(plug,147,49),radial(plug,159,49),16,20);
  rod(gilt,radial(plug,157,49),radial(plug,162,49),12,8);
  plate(brown,plug,162,49,14,2.9,1.6);
  for(let i=0;i<14;i++){
    const a=2*pi*i/14, tangent=V(Math.cos(plug)*15*Math.cos(a),15*Math.sin(a),-Math.sin(plug)*15*Math.cos(a));
    rod(copper,radial(plug,148,49).add(tangent),radial(plug,158,49).add(tangent),1.9,5);
  }

  // The covered part of the drum cuts off the light aft of the beam.
  const cut=1.16;
  lathe(shell,[[127,82],[132,85],[134,95],[134,269],[132,279],[127,286]],38,cut,2*pi-2*cut);
  for(const y of [107,255])lathe(copper,[[133,y-4],[136,y-2],[136,y+2],[133,y+4]],38,cut,2*pi-2*cut);
  const profile=[[108,83],[122,87],[122,94]];
  for(let i=0;i<5;i++){
    const y=95+i*12.1, r=128+i*1.4;
    profile.push([r,y],[r,y+3.7],[120+i*1.3,y+10.2]);
  }
  profile.push([128,158],[134,162],[139,172],[140.5,183],[139,194],[134,204],[128,208]);
  for(let i=0;i<5;i++){
    const y=210+i*12.1, r=134-i*1.4;
    profile.push([125-i*1.25,y],[r,y+7],[r,y+10.4]);
  }
  profile.push([122,273],[122,279],[108,283]);
  lathe(glass,profile,36,-cut,2*cut);
  for(const sign of [-1,1]){
    const a=sign*cut;
    plate(brown,a,126,182,21,201,34);
    plate(brass,a,141,182,18,198,12);
    for(const y of [101,182,262]){
      ringBolt(gilt,a,147,y,5.8);
      plate(brown,a,150.9,y,6.2,1.2,.82);
    }
    rod(gilt,radial(a,151,85),radial(a,151,280),3.3,8);
    const b=sign*.782;
    bent(brass,[radial(b,140,82),radial(b,149,106),radial(b,151,177),radial(b,149,254),radial(b,140,282)],3.45,18);
    for(const y of [155,211])ringBolt(gilt,b,151,y,4.6);
  }
  for(const y of [155,211])hoop(brass,148,y,2.9,28,-cut,2*cut);

  // Hinged access panel and the spring latch on the rear shell.
  const flap=.677;
  lathe(brown,[[133,98],[138,98],[138,267],[133,267]],20,pi-flap,flap*2);
  lathe(shell,[[137,105],[140,108],[140,259],[137,263]],20,pi-flap+.046,2*flap-.092);
  for(const sign of [-1,1]){
    const a=pi+sign*flap;
    plate(copper,a,137,182,8,168,8);
    for(const y of [117,246])ringBolt(brass,a-sign*.1,140,y,4.5);
  }
  for(const y of [136,225]){
    const a=pi+flap;
    rod(brown,radial(a,142,y-20),radial(a,142,y+20),5.8);
    rod(brass,radial(a,142,y-14),radial(a,142,y+14),7);
    plate(brass,a-.095,142,y,25,18,4);
    ringBolt(brown,a-.143,144,y,3.7);
  }
  plate(brown,pi-flap,141,181,44,30,6);
  plate(gilt,pi-flap,148,181,52,10,8);
  plate(brass,pi-flap+.129,155,186,9,23,10);
  ringBolt(copper,pi-flap-.123,152,181,5.3);
  for(const y of [134,229]){
    plate(brass,pi,141,y,49,17,6);
    for(const sign of [-1,1])ringBolt(brown,pi+sign*.13,144,y,3);
    bent(brass,[V(-13,y,-142),V(-13,y,-158),V(0,y,-163),V(13,y,-158),V(13,y,-142)],3.3,12);
  }

  // Rain hood, heat shield and open louvres under the chimney cap.
  disc(black,136,281,10);
  lathe(brass,[[0,279],[143,279],[150,283],[152,287],[152,296],[148,300],[0,300]],56);
  hoop(gilt,149,284,2.5);
  lathe(shell,[[135,297],[153,297],[158,300],[159,305],[154,310],[145,311],[136,318],[124,336],[105,349],[84,357],[74,358],[72,360],[0,360]],56);
  hoop(copper,156,307,3.2);
  hoop(marine,143,314,2);
  hoop(brass,78,357,3);
  lathe(brown,[[0,356],[76,356],[79,360],[79,364],[75,369],[0,369]],40);
  disc(black,62,386,44,36);
  hoop(gilt,74,368,3.1,36);
  for(let i=0;i<16;i++) {
    const a=2*pi*i/16;
    lathe(shell,[[69,368],[74,368],[74,372],[73,375],[73,394],[74,397],[74,401],[68,401]],3,a-.085,.17);
    for(const end of [-1,1])plate(copper,a+end*.085,70,384,2,31,8);
  }
  lathe(shell,[[0,399],[75,399],[86,403],[89,408],[87,414],[81,418],[64,420],[51,428],[29,433],[0,434]],44);
  hoop(brass,85,405,3,40);
  disc(brown,22,434,6,20);
  disc(gilt,14,439,7,8);
  add(brown,new THREE.BoxGeometry(18,1.1,2.4).rotateY(.38),V(0,442.6,0));

  // Folding bail, turned wood grip, ferrules and slotted pivot screws.
  for (const side of [-1,1]){
    const a=side*pi/2;
    plate(brown,a,135,281,41,52,7);
    plate(brass,a,137,263,37,32,6);
    for(const j of [-1,1])ringBolt(gilt,a+j*.076,140,256,4.4);
    rod(brass,radial(a,131,282),radial(a,156,282),17,20);
    rod(iron,radial(a,151,282),radial(a,170,282),8,16);
    add(brass,new THREE.TorusGeometry(13,4.8,8,20).rotateY(pi/2),V(side*162,282,0));
    rod(gilt,radial(a,166,282),radial(a,175,282),10,16);
    plate(brown,a,175,282,2,13,1.4);
    const path=[[162,294],[171,311],[173,347],[158,391],[115,473],[83,510],[57,519],[42,519]];
    bent(brass,path.map(([x,y])=>V(side*x,y,-(y-294)*.092)),4.85,26);
    rod(gilt,V(side*43,519,-20.7),V(side*53,519,-20.7),11,16);
    rod(brown,V(side*41,519,-20.7),V(side*44,519,-20.7),13,16);
  }
  const grip=[[0,-43],[10,-43],[13,-38],[12,-32],[10,-29],[14,-19],[15,0],[14,19],[10,29],[12,32],[13,38],[10,43],[0,43]];
  add(wood,new THREE.LatheGeometry(grip.map(p=>new THREE.Vector2(...p)),18).rotateZ(pi/2),V(0,519,-20.7));
  for(const [m,geos] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geos).scale(.001,.001,.001),m);
    mesh.name=m.name;
    lamp.add(mesh);
  }
  return lamp;
}
