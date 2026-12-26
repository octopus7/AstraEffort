import * as THREE from 'three';

export const view = [.49,.49,1];

export function createProp(){
  const root=new THREE.Group();
  root.scale.setScalar(.001);
  const V=THREE.Vector3, TAU=Math.PI*2;
  function mat(name,color,metalness,roughness,opacity=1) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true,
      transparent:opacity<1,opacity,depthWrite:opacity===1});
  }
  const verde=mat('Deep sea green cast iron',0x17605c,.37,.37);
  const jade=mat('Bottle green raised ribs',0x328979,.33,.38);
  const dark=mat('Patinated green undersides',0x154343,.44,.49);
  const gold=mat('Brushed brass ornament',0xc19348,.71,.38);
  const bright=mat('Polished brass faucet',0xe6a957,.72,.25);
  const copper=mat('Planished copper cup',0xba6236,.65,.36);
  const tin=mat('Tinned cup lining',0xb5bfbb,.81,.31);
  const china=mat('Pale ivory glazed enamel',0xe6d9b4,.17,.32);
  const iron=mat('Drain openings and underside',0x202f32,.57,.56);
  const water=mat('Shallow clear water',0x30a8b4,.12,.16,.66);
  const jet=mat('Flowing water',0x87dddf,.17,.19,.77);
  const glint=mat('Silver water ripples',0xd4fbf9,.14,.15,.78);

  function add(g,geom,m,x=0,y=0,z=0){
    const p=geom.attributes.position,cols=[];
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
      const k=.949+.05*Math.cos(.033*a+.016*b-.03*c)+.021*Math.sin(.07*a-.038*b+.016*c);
      const sh=m===verde || m===jade ? .87+.13*Math.min(1,Math.max(0,(y+b)/350)) : 1;
      cols.push(k*sh,k*sh,k*(.95+.05*sh));
    }
    geom.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    const o=new THREE.Mesh(geom,m); g.add(o); o.position.set(x,y,z);return o;
  }
  function group(g,x=0,y=0,z=0){
    const sub=new THREE.Group();sub.position.set(x,y,z);g.add(sub);return sub;
  }
  function turned(g,m,p,n=32,x=0,z=0){
    return add(g,new THREE.LatheGeometry(p.map(t=>new THREE.Vector2(...t)),n),m,x,0,z);
  }
  function ring(g,m,y,r,h,b,n=32){
    return turned(g,m,[[r-b*2,y],[r,y+b],[r,y+h-b],[r-2*b,y+h]],n);
  }
  function bead(g,m,x,y,z,r,sy=1,sx=1,sz=1){
    const o=add(g,new THREE.SphereGeometry(r,12,8),m,x,y,z);
    o.scale.set(sx,sy,sz); return o;
  }
  function pipe(g,m,pts,r,n=12,k=8){
    return add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n,r,k,false),m);
  }
  function loop(g,m,x,y,z,r,w,n=20){
    return add(g,new THREE.TorusGeometry(r,w,6,n),m,x,y,z);
  }

  // Rounded plinth, recessed foot ring and fluted shaft.
  turned(root,dark,[[0,0],[204,0],[212,6],[212,23],[210,30],[199,33],[195,38],[194,50],[175,57],[0,57]],40);
  ring(root,gold,33,201,8,2,40);
  turned(root,verde,[[0,51],[184,51],[191,56],[190,65],[182,70],[170,73],[151,90],[135,120],[130,145],[131,163],[139,171],[139,181],[130,189],[115,195],[103,213],[102,229],[94,242],[86,262],[77,558],[83,586],[96,599],[103,602],[108,612],[107,622],[99,632],[104,649],[139,678],[0,682]],40);
  ring(root,gold,184,138,11,3,40);
  ring(root,dark,228,106,16,4);
  ring(root,jade,243,99,10,3);
  ring(root,gold,593,102,9,2);
  ring(root,dark,621,109,12,3);
  for(let i=0;i<16;i++) {
    const a=i*TAU/16, x=Math.sin(a),z=Math.cos(a);
    pipe(root,i%2?jade:verde,[[x*92,249,z*92],[x*86,280,z*86],[x*78,560,z*78],[x*88,594,z*88]],8,4,7);
    pipe(root,jade,[[x*173,70,z*173],[x*148,91,z*148],[x*134,119,z*134],[x*130,155,z*130],[x*135,170,z*135]],6,6,6);
    if(i%2===0) bead(root,gold,x*132,175,z*132,9,.84);
  }

  // A series of curved cast petals supports the rolled basin.
  const bowl=[[114,656],[140,664],[152,678],[191,688],[229,707],[269,740],[296,773],[317,811],[318,824],[329,829],[330,840],[327,848],[318,854]];
  turned(root,verde,[[0,656],...bowl,[295,852],[235,785],[130,736],[0,696]],48);
  function surface(m,uCount,vCount,fn,reverse=false) {
    const points=[],index=[];
    for(let j=0;j<=vCount;j++){
      for(let i=0;i<=uCount;i++){
        points.push(...fn(i/uCount,j/vCount));
        if(!i||!j)continue;
        const a=j*(uCount+1)+i, b=a-1,c=b-uCount-1,d=c+1;
        if(reverse) index.push(c,a,d,c,b,a); else index.push(c,d,a,c,a,b);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setIndex(index);g.computeVertexNormals();add(root,g,m);
  }
  for(let i=0;i<18;i++) {
    surface(i%2?jade:verde,6,7,(u,v)=>{
      const [r,y]=bowl[Math.round(7*v)],a=TAU*(i+(u-.5)*.955)/18;
      const h=Math.sin(Math.PI*v)**.6*Math.sin(Math.PI*u)**.7;
      return [(r+17*h-1.2)*Math.sin(a),y-8*h,(r+17*h-1.2)*Math.cos(a)];
    });
  }
  ring(root,gold,668,153,15,4,40);
  ring(root,dark,812,324,16,5,48);
  ring(root,gold,826,332,9,2,48);
  turned(root,china,[[326,845],[326,853],[319,859],[301,859],[291,855],[277,837],[246,816],[210,797],[159,778],[99,766],[47,761],[0,761]],48);
  loop(root,bright,0,854,0,324,6,48).rotation.x=Math.PI/2;

  // Concave fan-shaped splashback with nine scallops. The back fits to the bowl with a shoe.
  const origin=844, count=9;
  function fan(a,t,offset=0){
    const u=(a-.5)*2.31;
    const lobe=Math.sin(Math.PI*a*count)**2;
    const h=400+27*lobe;
    return [Math.sin(u)*.666*h*t,origin+Math.cos(u)*h*t,-260+offset];
  }
  const silhouette=new THREE.Shape();
  silhouette.moveTo(-119,811);
  for(let i=0;i<=count*6;i++) {
    const [x,y]=fan(i/(count*6),1);
    silhouette.lineTo(x,y);
  }
  silhouette.lineTo(119,811); silhouette.closePath();
  add(root,new THREE.ExtrudeGeometry(silhouette,{depth:46,bevelSize:7,bevelThickness:6,bevelSegments:2}),dark,0,0,-278);
  const shoe=group(root,0,0,-264);
  turned(shoe,verde,[[30,746],[42,754],[52,777],[57,845],[72,863],[72,881],[63,886],[44,886]],24).scale.x=1.94;
  ring(shoe,gold,866,75,10,3,24).scale.x=1.88;
  for(let i=0;i<count;i++){
    surface(jade,8,6,(u,v)=>{
      const a=(i+u)/count,t=.15+v*.805;
      const p=fan(a,t,33+Math.sin(Math.PI*u)**.7*Math.sin(Math.PI*v)**.5*17);
      p[2]+=8*(1-v);
      return p;
    });
    const pts=[];
    for(let j=0;j<=8;j++) pts.push(fan((i+j/8)/count,.972,35));
    pipe(root,gold,pts,4.1,9,6);
  }
  for(let i=0;i<=count;i++){
    pipe(root,i===0||i===count?gold:verde,[fan(i/count,.08,45),fan(i/count,.54,38),fan(i/count,.978,35)],i===0||i===count?5:4,3,6);
    // Recessed ribs on the reverse tie into the feed pipe.
    pipe(root,verde,[fan(i/count,.12,-24),fan(i/count,.58,-25),fan(i/count,.95,-24)],5,3,6);
  }
  const supply=group(root,0,0,-287);
  turned(supply,verde,[[28,849],[34,864],[34,909],[26,929],[22,1085],[26,1096],[21,1115],[0,1124]],20);
  ring(supply,gold,898,36,11,3,20);
  ring(supply,dark,1030,27,19,4,20);

  // Pressed brass rosette and bibcock with porcelain grips.
  const valve=group(root,0,1089,-234);
  valve.rotation.x=Math.PI/2;
  turned(valve,gold,[[0,0],[82,0],[86,17],[84,24],[73,29],[68,36],[50,43],[46,49],[0,49]],32);
  ring(valve,dark,28,72,8,3);
  turned(valve,bright,[[0,42],[41,42],[44,48],[39,55],[27,57],[23,66],[22,119],[30,132],[29,160],[19,177],[0,177]],24);
  ring(valve,gold,76,29,16,3,8);
  ring(valve,gold,113,26,8,2,24);
  bead(root,bright,0,1088,-80,35,.96);
  pipe(root,bright,[[0,1089,-79],[0,1089,-43],[0,1082,-18],[0,1064,-5],[0,1037,-4]],20,12,14);
  const tip=group(root,0,0,-4);
  turned(tip,bright,[[11,1022],[23,1022],[27,1026],[26,1041],[19,1046],[16,1050]],20);
  turned(tip,iron,[[0,1024],[17,1024],[17,1028],[0,1028]],16);
  const handle=group(root,0,0,-82);
  turned(handle,bright,[[16,1100],[24,1110],[23,1122],[14,1128],[11,1157],[18,1163],[17,1181],[9,1188],[0,1188]],20);
  ring(handle,dark,1117,25,9,2,8);
  handle.rotation.y=.23;
  pipe(handle,bright,[[-73,1170,0],[0,1170,0],[73,1170,0]],8,3);
  for(const d of [-1,1]){
    bead(handle,china,d*68,1170,0,16,1,1.44);
    bead(handle,gold,d*89,1170,0,7);
  }

  // Visible strainer and a very thin sheet of still water below the stream.
  turned(root,gold,[[0,760],[50,760],[49,765],[41,768],[0,768]],24);
  for(let i=0;i<9;i++){
    const a=TAU*i/9;
    turned(root,iron,[[0,768.4],[6,768.4],[6,768.9],[0,768.9]],8,31*Math.sin(a),31*Math.cos(a));
  }
  const pool=turned(root,water,[[224,805],[217,802],[206,801],[176,801],[153,801.4],[130,800.5],[98,801],[84,800.3],[63,801.3],[49,800.3],[28,801.3],[18,800],[9,804],[0,805]],40);
  const poolPoints=pool.geometry.attributes.position, tint=pool.geometry.attributes.color;
  for(let i=0;i<poolPoints.count;i++){
    const x=poolPoints.getX(i),z=poolPoints.getZ(i),r=Math.hypot(x,z);
    const k=1-.44*(r/225)**3+.04*Math.cos(x*.08+z*.044);
    tint.setXYZ(i,k,k,k);
  }
  pool.renderOrder=-2;
  const stream=group(root,0,0,-4);
  turned(stream,jet,[[16,800],[12,809],[8,818],[7.6,889],[9,981],[10,1024]],12);
  pipe(stream,glint,[[-4,814,2],[-3,859,2],[-4,976,3],[-4,1024,4]],1.45,7,5);
  for(const [r,w] of [[19,3],[40,2.5],[65,1.9],[94,1.2]]){
    const wave=loop(stream,glint,0,802,0,r,w,30);
    wave.rotation.x=Math.PI/2;
    wave.renderOrder=1;
  }

  // A single dipping cup hangs by its handle from the rim cleat.
  const hook=group(root); hook.rotation.y=1.3;
  pipe(hook,gold,[[0,821,319],[0,830,345],[0,817,362],[0,801,367],[0,790,359],[0,802,345]],7,12);
  const cup=group(hook,0,674,425);
  turned(cup,copper,[[0,0],[40,0],[45,6],[47,21],[55,108],[59,117],[59,121],[55,126],[53,126]],24);
  turned(cup,tin,[[55,125],[52,123],[41,14],[37,9],[0,9]],24);
  ring(cup,gold,10,48,9,2,24);
  ring(cup,gold,99,57,8,2,24);
  loop(cup,bright,0,123,0,56,4,24).rotation.x=Math.PI/2;
  pipe(cup,bright,[[0,113,-52],[0,128,-70],[0,122,-89],[0,91,-96],[0,52,-77],[0,39,-44]],6,14);
  // The keeper chain has sufficient slack to let the cup travel up to the spout.
  const chainPath=new THREE.CatmullRomCurve3([[0,830,332],[-42,728,332],[-81,631,310],[-72,598,320],[-45,627,338],[0,742,330]].map(t=>new V(...t)));
  const steps=Math.round(chainPath.getLength()/15);
  for(let i=0;i<=steps;i++){
    const t=i/steps, p=chainPath.getPointAt(t);
    const link=loop(hook,gold,p.x,p.y,p.z,7,2.15,10);
    link.scale.y=1.47;
    link.quaternion.setFromUnitVectors(new V(0,1,0),chainPath.getTangentAt(t));
    link.rotateY(i*Math.PI/2+.4);
  }
  return root;
}
