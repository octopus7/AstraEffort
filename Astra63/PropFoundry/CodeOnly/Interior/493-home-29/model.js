import * as THREE from 'three';

export const view=[.31,.38,1];
const pi=Math.PI, tau=2*pi;
function enamel(width,height,draw){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const c=canvas.getContext('2d'); c.translate(width/2,height/2);
  draw(c);
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return t;
}
function line(c,r,color,w){
  c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function dialArt(c){
  const paper=c.createRadialGradient(-130,-160,10,0,0,512);
  paper.addColorStop(0,'#fff9e3');paper.addColorStop(.91,'#f9ebc7');paper.addColorStop(1,'#dbb077');
  c.fillStyle=paper;c.fillRect(-512,-512,1024,1024);
  const ink='#191e2a',red='#953421',brass='#c29555';
  line(c,482,ink,3);line(c,446,ink,2);line(c,407,ink,2);line(c,278,ink,2.5);line(c,270,brass,2);
  line(c,207,brass,1.8);line(c,197,brass,1.2);
  const roman=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  c.textAlign='center';c.textBaseline='middle';
  for(let j=0;j<60;j++){
    c.save();c.rotate(tau*j/60);
    c.fillStyle=ink;c.fillRect(j%5?-2:-4.5,-446,j%5?4:9,j%5?25:39);
    if(!(j%5)){
      c.save();c.scale(.78,1.21);c.font='bold 110px "Times New Roman",serif';
      c.fillText(roman[j/5],0,-278,200);c.restore();
      c.font='bold 34px "Times New Roman",serif';c.fillStyle=red;c.fillText(String(j||60),0,-462);
      c.fillStyle=ink;c.beginPath();c.arc(0,-429,8,0,tau);c.fill();
    }
    c.restore();
  }
  for(let i=0;i<108;i++){
    c.rotate(tau/108);c.beginPath();c.ellipse(0,-229,8,19,.73,0,tau);c.strokeStyle=brass;c.lineWidth=1.5;c.stroke();
  }
}
function seconds(c) {
  c.fillStyle='#eee2c7';c.fillRect(-256,-256,512,512);
  const ink='#273042';line(c,230,ink,4);line(c,188,'#a6824a',2);
  for(let j=0;j<60;j++){
    c.save();c.rotate(tau*j/60);c.fillStyle=ink;c.fillRect(j%5?-1.7:-3,-230,j%5?3.4:6,j%5?25:42);
    if(!(j%10)){
      c.translate(0,-139);c.rotate(-tau*j/60);c.textAlign='center';c.textBaseline='middle';c.font='bold 66px "Times New Roman",serif';
      c.fillText(String(j||60),0,0);
    }
    c.restore();
  }
}
// Engine turning in a translucent green ground. Both shutters have their own
// guilloche patterns, with a relief anchor inside the hunter cover.
function engraving(c,back) {
  const shade=c.createRadialGradient(-155,-121,35,0,0,550);
  shade.addColorStop(0,back?'#468f89':'#387c6e');shade.addColorStop(.74,back?'#205051':'#134e4e');shade.addColorStop(1,'#112f37');
  c.fillStyle=shade;c.fillRect(-512,-512,1024,1024);
  for(let i=0;i<101;i++){
    c.beginPath();
    for(let j=0;j<=1024;j++){
      const a=tau*j/1024, r=49+4.08*i+Math.sin(18*a+.165*i)*12.6;
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    c.strokeStyle=i%2?'#90ada05a':'#0d25266d';c.lineWidth=1.65;c.stroke();
  }
  const gold='#e2ba70';
  for(const r of [208,217,394,410,471,481])line(c,r,gold,r%2?5:2);
  for(let i=0;i<48;i++){
    c.beginPath();c.moveTo(0,-471);c.lineTo(24,-442);c.lineTo(0,-411);c.lineTo(-24,-442);c.closePath();
    c.strokeStyle=gold;c.lineWidth=3;c.stroke();c.fillStyle=gold;
    c.beginPath();c.arc(0,-442,5,0,tau);c.fill();c.rotate(tau/48);
  }
  for(let i=0;i<36;i++){
    c.beginPath();c.ellipse(0,-305,21,77,back?.35:.59,0,tau);c.lineWidth=2.7;c.strokeStyle='#ecc47ab8';c.stroke();
    c.beginPath();c.ellipse(0,-305,21,77,back?-.35:-.59,0,tau);c.stroke();
    c.rotate(tau/36);
  }
  if(back){
    for(let i=0;i<16;i++){
      c.rotate(pi/8);c.beginPath();c.moveTo(0,-194);c.lineTo(20,-45);c.lineTo(0,0);c.lineTo(-20,-45);c.closePath();
      if(i%2)c.stroke();
      else {c.fillStyle=gold;c.fill()}
    }
    line(c,66,gold,5);
  }
}
function milling(c){
  c.fillStyle='#235452';c.fillRect(-512,-64,1024,128);
  for(let i=0;i<24;i++){
    const x=i*1024/24-512;
    c.beginPath();c.moveTo(x,-55);c.lineTo(x+20,0);c.lineTo(x,55);c.lineTo(x-20,0);c.closePath();
    c.strokeStyle='#dda750';c.lineWidth=2.5;c.stroke();
    c.beginPath();c.ellipse(x,0,4,13,0,0,tau);c.fillStyle='#ecbe67';c.fill();
  }
}
export function createProp(){
  const root=new THREE.Group();root.scale.setScalar(.001);
  const cy=27.5;
  function finish(name,color,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const gold=finish('Polished rolled gold','#edb355',.78,.28);
  const glint=finish('Chamfer highlights in pale gold','#ffda88',.76,.24);
  const bronze=finish('Antiqued recesses and chain','#bb7034',.69,.36);
  const gun=finish('Oxidised steel seat','#3a3836',.6,.41);
  const blue=finish('Heat blued Breguet hands','#122740',.59,.28);
  const stone=finish('Garnet crown cabochon','#9c2926',.26,.23);
  const dial=finish('Ivory enamel with oxblood minute figures','#ffffff',.04,.38,enamel(1024,1024,dialArt));
  const small=finish('Sunk seconds in cream enamel','#ffffff',.05,.42,enamel(512,512,seconds));
  const lidArt=finish('Engine turned emerald enamel inside cover','#ffffff',.31,.3,enamel(1024,1024,c=>engraving(c,false)));
  const backArt=finish('Starburst on bottle green enamel','#ffffff',.33,.3,enamel(1024,1024,c=>engraving(c,true)));
  const band=finish('Lozenge champleve case band','#ffffff',.3,.32,enamel(1024,128,milling));
  band.map.wrapS=THREE.RepeatWrapping;band.map.repeat.x=3;
  function put(g,m,x,y,z,ax=0,ay=0,az=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(ax,ay,az);root.add(o);return o;
  }
  function disc(x,y,z,r,d,m,n=48){
    return put(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,pi/2);
  }
  function ring(x,y,z,r,t,m,n=64,k=6){
    return put(new THREE.TorusGeometry(r,t,k,n),m,x,y,z);
  }
  function lathe(x,y,z,p,m,n=64,ax=pi/2){
    return put(new THREE.LatheGeometry(p.map(([r,h])=>new THREE.Vector2(r,h)),n),m,x,y,z,ax);
  }
  function paint(x,y,z,r,m,back=false){
    return put(new THREE.CircleGeometry(r,80),m,x,y,z,0,back?pi:0);
  }
  function engravingStroke(coords,r,m,n=18){
    const spline=new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p)));
    return put(new THREE.TubeGeometry(spline,n,r,6),m,0,0,0);
  }
  function punch(points,m,x,y,z,angle=0,h=.21,b=.029) {
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    return put(new THREE.ExtrudeGeometry(shape,{depth:h,bevelThickness:b,bevelSize:b,bevelSegments:1}),m,x,y,z,0,0,angle);
  }
  // The profile includes the snap grooves and the turned rear cuvette.
  lathe(0,cy,0,[[0,-6.31],[22.62,-6.31],[24.3,-5.83],[25.85,-4.86],[26.61,-3.58],[27.17,-2.24],[27.21,2.24],[26.44,3.78],[25.81,4.79],[24.43,5.72],[23.43,5.91],[22.86,5.44],[22.86,4.21],[0,4.21]],gold,80);
  disc(0,cy,0,27.36,3.61,band,80);
  for(const s of [-1,1]){
    ring(0,cy,s*1.93,27.1,.4,glint,64);
    ring(0,cy,s*3.63,26.42,.24,bronze,64);
  }
  paint(0,cy,-6.43,22.82,backArt,true);
  ring(0,cy,-6.28,22.78,.48,glint,64);
  ring(0,cy,-6.39,9.23,.19,gold,48);
  disc(0,cy,-6.46,2.55,.44,gold,20);
  ring(0,cy,5.68,23.45,.58,glint,72);
  ring(0,cy,5.11,22.84,.25,bronze,72);
  paint(0,cy,4.53,23,dial);
  // At six o'clock a separate seconds chapter, with its own pinion.
  const sy=cy-7.95;
  disc(0,sy,4.62,5.56,.29,bronze,44);
  paint(0,sy,4.84,5.25,small);
  ring(0,sy,4.83,5.41,.2,gold,40);
  punch([[0,4.8],[.22,.3],[.16,-1.75],[0,-2.58],[-.16,-1.75],[-.22,.3]],stone,0,sy,5.06,2.36,.111);
  disc(0,sy,5.27,.57,.32,blue,16);
  function breguet(L,a,z,w){
    const R=w*1.45, dy=L-3.34;
    punch([[-.39*w,-2.62],[.39*w,-2.62],[.28*w,dy-R+.17],[-.28*w,dy-R+.17]],blue,0,cy,z,a);
    const x=-Math.sin(a)*dy,y=cy+Math.cos(a)*dy;
    put(new THREE.RingGeometry(R-.55*w,R+.15*w,28),blue,x,y,z+.24);
    ring(x,y,z+.13,R-.16*w,.27*w,blue,24);
    punch([[0,L],[.42*w,dy+R-.23],[-.42*w,dy+R-.23]],blue,0,cy,z,a);
  }
  breguet(13.52,-.986,5.58,1.11);
  breguet(19.78,.726,6.12,.83);
  disc(0,cy,5.42,1.24,1.84,gold,24);
  disc(0,cy,6.49,1.59,.42,blue,24);
  disc(0,cy,6.86,.94,.43,glint,24);
  disc(0,cy,7.1,.41,.16,bronze,16);

  // Side knuckle hinge. Create the lid in local space, then turn every
  // surface about the common hinge line before adding the hinge barrels.
  const hinge=-27.37, hz=4.48;
  const coverStart=root.children.length;
  lathe(0,0,0,[[0,-1.52],[23.74,-1.52],[25.57,-1.25],[26.71,-.77],[27.35,-.22],[27.5,.45],[27.23,.85],[25.66,1.23],[24.11,1.23],[23.28,.79],[22.63,.54],[0,.54]],gold,80);
  paint(0,0,.681,23.43,lidArt);
  paint(0,0,-1.64,24.34,backArt,true);
  ring(0,0,-1.5,24.26,.44,glint,64);
  ring(0,0,1.13,25.87,.42,glint,64);
  ring(0,0,.82,23.41,.39,bronze,64);
  ring(0,0,.83,23.06,.19,glint,64);
  ring(0,0,.78,10.18,.36,gold,48);
  // Low relief maritime medallion.
  ring(0,6.35,1,1.57,.48,glint,20);
  engravingStroke([[0,4.9,1.01],[0,1.16,1.01],[0,-6.67,1.01]],.66,gold,8);
  engravingStroke([[-4.11,3.54,1.04],[0,3.54,1.04],[4.11,3.54,1.04]],.57,glint,8);
  engravingStroke([[-6.78,-1.37,1.01],[-4.84,-4.9,1.01],[0,-6.73,1.01],[4.84,-4.9,1.01],[6.78,-1.37,1.01]],.67,glint);
  for(const s of [-1,1]){
    punch([[s*7.29,.24],[s*4.28,-2.86],[s*7.94,-3.55]],gold,0,0,.83,0,.79,.11);
    disc(s*4.13,3.54,1.03,.72,1.1,gold,14);
  }
  for(const obj of root.children.slice(coverStart)){
    obj.position.x-=27.54;
    obj.position.applyAxisAngle(new THREE.Vector3(0,1,0),.893);
    obj.position.add(new THREE.Vector3(hinge,cy,hz));
    obj.rotateOnWorldAxis(new THREE.Vector3(0,1,0),.893);
  }
  for(let i=-2;i<=2;i++){
    lathe(hinge,cy+i*2.46,hz,[[0,-1.18],[1.37,-1.18],[1.46,-1.07],[1.46,1.05],[1.35,1.18],[0,1.18]],i%2?bronze:gold,16,0);
  }
  put(new THREE.CylinderGeometry(.88,.88,13.32,14),gun,hinge,cy,hz);
  put(new THREE.BoxGeometry(3,9.41,1.83),gold,-25.82,cy,3.56);
  // Pendant bow, crown flutes, push release and cabochon.
  lathe(0,54.12,0,[[0,0],[4.35,0],[4.27,1.4],[3.32,2.3],[2.73,3.1],[3.03,4.15],[3.28,4.63],[2.5,5.65],[0,5.65]],gold,32,0);
  ring(0,63.39,-.13,7.04,1.21,gold,48,9);
  lathe(0,59.18,0,[[0,0],[2.83,0],[3.57,.57],[4.19,1.69],[4.27,2.63],[3.64,3.81],[2.48,4.38],[0,4.38]],bronze,36,0);
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    engravingStroke([[3.01,.28],[4.1,1.57],[4.22,2.32],[3.66,3.65],[2.52,4.34]].map(([r,h])=>[r*Math.sin(a),59.18+h,r*Math.cos(a)]),.285,glint,6);
  }
  put(new THREE.CylinderGeometry(2.36,2.5,.8,24),glint,0,63.79,0);
  const jewel=put(new THREE.SphereGeometry(1,16,7),stone,0,64.14,0);jewel.scale.set(1.84,.87,1.84);
  // Oval curb links along a short Albert chain, with a transverse buttonhole bar.
  const strand=new THREE.CatmullRomCurve3([[7.22,64.7,-.04],[10.86,57.1,.37],[18.67,50.48,1.05],[25.33,42.1,.23],[29.21,30.42,.03],[30.85,11.47,1.47],[33.27,3.21,3.12],[39.6,1.62,8.74],[40.97,1.62,18.8],[36.49,1.62,26.16],[23.93,1.62,30.21],[13.62,1.62,36.77],[9.26,1.62,45.69]].map(v=>new THREE.Vector3(...v)));
  const count=Math.round(strand.getLength()/3.74);
  const link=new THREE.EllipseCurve(0,0,1.49,2.39);
  const loop=new THREE.CatmullRomCurve3(link.getPoints(16).slice(0,-1).map(p=>new THREE.Vector3(p.x,p.y,0)),true);
  const links=new THREE.TubeGeometry(loop,16,.478,6,true);
  for(let i=0;i<=count;i++){
    const u=i/count,v=strand.getPointAt(u), axis=strand.getTangentAt(u);
    const cross=new THREE.Vector3(1,1,1).cross(axis).normalize();
    const third=cross.clone().cross(axis).normalize();
    const o=put(links,i%3?gold:glint,v.x,v.y,v.z);
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(cross,axis,third));
    o.rotateY(i%2?pi/2:0);
    if(v.y<2.4) {
      o.updateMatrix();
      const point=new THREE.Vector3(), p=links.attributes.position;
      let low=Infinity;
      for(let j=0;j<p.count;j++) low=Math.min(low,point.fromBufferAttribute(p,j).applyMatrix4(o.matrix).y);
      o.position.y-=low;
    }
  }
  const end=strand.getPointAt(1);
  ring(end.x,1.46,end.z+1.88,1.71,.55,gold,18).rotation.x=pi/2;
  const bar=lathe(end.x,1.47,end.z+4.68,[[0,-12.5],[1.2,-12.41],[1.47,-12.12],[1.47,-10.89],[1.04,-10.51],[1.16,-9.52],[1.1,-1.8],[1.47,-1.22],[1.47,1.22],[1.1,1.8],[1.16,9.52],[1.04,10.51],[1.47,10.89],[1.47,12.12],[1.2,12.41],[0,12.5]],gold,16,0);
  bar.rotation.z=pi/2;
  bar.rotation.y=.21;
  const bounds=new THREE.Box3().setFromObject(root,true);
  const pivot=bounds.getCenter(new THREE.Vector3());
  root.position.set(-pivot.x,-bounds.min.y,-pivot.z);
  return root;
}
