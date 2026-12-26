import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.784,.907,1];

export function createProp() {
  const root = new THREE.Group(), batches = new Map();
  const { PI, sin, cos } = Math, X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
  const v = a => new THREE.Vector3(...a);
  function surface(name, color, metalness=.08, roughness=.58, map=null) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  function pattern(w,h,paint) {
    if (typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  // Keep draw calls low, including the small fittings and the repeating parts.
  function put(m,g,p=[0,0,0],rot=null) {
    if (rot) {
      if (rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    }
    g.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for(const [material,parts] of batches) {
      const geom=mergeGeometries(parts);
      const obj=new THREE.Mesh(geom,material);
      obj.name=material.name;
      root.add(obj);
    }
    return root;
  }
  function box(m,p,d,b=0,rot=null) {
    put(m,b ? new RoundedBoxGeometry(...d,1,b) : new THREE.BoxGeometry(...d),p,rot);
  }
  const align = dir => new THREE.Quaternion().setFromUnitVectors(v(Y),v(dir).normalize());
  function beam(m,a,b,w,t,r=0) {
    const vec=v(b).sub(v(a));
    box(m,v(a).lerp(v(b),.5).toArray(),[w,vec.length(),t],r,align(vec.toArray()));
  }
  function cyl(m,p,r,h,dir=Y,n=20,top=r) {
    put(m,new THREE.CylinderGeometry(top,r,h,n),p,align(dir));
  }
  function rod(m,a,b,r,n=12) {
    const vec=v(b).sub(v(a));
    cyl(m,v(a).lerp(v(b),.5).toArray(),r,vec.length(),vec.toArray(),n);
  }
  function lathe(m,p,profile,axis=Y,n=24) {
    put(m,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),p,align(axis));
  }
  function ring(m,p,r,t,d,axis=X,n=32) {
    // Rolled ridges on the lips of pulleys.
    const e=Math.min(d,t)*.17;
    lathe(m,p,[[r-e,-d/2],[r,-d/2+e],[r,d/2-e],[r-e,d/2],
      [r-t+e,d/2],[r-t,d/2-e],[r-t,-d/2+e],[r-t+e,-d/2],[r-e,-d/2]],axis,n);
  }
  function cable(m,points,r,segments=16,n=7) {
    const curve=new THREE.CatmullRomCurve3(points.map(v));
    put(m,new THREE.TubeGeometry(curve,segments,r,n,false));
  }
  function plate(m,shape,p,depth,b=.004,rot=[0,-PI/2,0],resolution=5) {
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:b>0,bevelThickness:b,
      bevelSize:b,bevelSegments:1,curveSegments:resolution});
    put(m,toCreasedNormals(g.translate(0,0,-depth/2),.52),p,rot);
  }
  function woodgrain() {
    return pattern(512,128,(c,w,h)=>{
      c.fillStyle='#fff6e8';c.fillRect(0,0,w,h);
      for(let i=0;i<130;i++) {
        c.strokeStyle=i%8?'rgba(102,48,19,.085)':'rgba(69,26,13,.19)';
        c.beginPath();
        for(let x=0;x<=w;x+=8) {
          const y=i*.99+1.4*sin(x*PI/128+i*.21)+3*cos(x*PI/256+i*.07);
          c.lineTo(x,y);
        }
        c.stroke();
      }
    });
  }
  root.name='Indigo winch dye vat';
  const grain=woodgrain();
  const teal=surface('Teal cast iron',0x205456,.44,.39),
        aqua=surface('Pale green edge enamel',0x448886,.32,.32),
        dark=surface('Dark iron',0x273941,.49,.41),
        band=surface('Blued steel hoops',0x435c68,.59,.37),
        zinc=surface('Zinc rivets',0x9baeb3,.65,.38),
        bronze=surface('Antique bronze',0xa5632c,.59,.39),
        copper=surface('Aged copper',0xc46c41,.57,.37),
        brass=surface('Yellow brass',0xeab653,.62,.32),
        red=surface('Red valve enamel',0xb53223,.38,.37),
        wood=surface('Aged oak battens',0x754129,.06,.66,grain),
        maple=surface('Polished maple',0xe1a55d,.06,.4,grain),
        oak=surface('Oiled oak rollers',0xad6334,.07,.58,grain),
        endgrain=surface('End grain and rim chamfers',0xe6ae69,.04,.58,grain),
        deep=surface('Indigo stained timber',0x384564,.08,.68),
        black=surface('Pipe interiors',0x171c20,.12,.82);
  // Hand-painted vertical oak grain with lap marks and old dye runs.
  const staveMap=pattern(768,640,(c,w,h)=>{
    let seed=738;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const grad=c.createLinearGradient(0,0,0,h);
    for(const [offset,col] of [[0,'#ada69e'],[.077,'#f4eadc'],[.25,'#fff6ef'],
      [.66,'#fffcf5'],[.9,'#dbbe9b'],[1,'#ab927d']]) grad.addColorStop(offset,col);
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<1250;i++) {
      const x=w*rnd(), y=h*rnd()-180;
      c.strokeStyle=i%5?'rgba(91,55,27,.115)':'rgba(255,234,181,.22)';
      c.lineWidth=.65+rnd()*2.6;
      c.beginPath();
      for(let k=0;k<30;k++){
        const t=y+k*15;
        c.lineTo(x+1.8*sin(t*.02+x*.07)+4*cos(t*.009+x*.06),t);
      }
      c.stroke();
    }
    c.lineCap='round';
    for(let j=0;j<18;j++){
      const x=rnd()*w;
      c.strokeStyle='rgba(25,33,76,'+(.27+rnd()*.46)+')';
      c.lineWidth=1+rnd()*8;
      c.beginPath();c.moveTo(x,0);
      c.quadraticCurveTo(x+2,rnd()*76,x+rnd()*5,27+rnd()**3*236);c.stroke();
    }
    for(let j=0;j<190;j++){
      c.fillStyle='rgba(60,34,25,.15)';
      c.fillRect(w*rnd(),h*rnd(),rnd()*2,2+rnd()*9);
    }
  });
  const staves=[0xc88240,0xc78142,0xd2995d,0xbc733f,0xd28a46].map((col,i)=>
    surface('Vat stave '+(i+1),col,.06,.62,staveMap));
  // The tapered shell has bevelled joints and separate wet inner faces.
  const radius=y=>.743+.088*(y-.147);
  const polar=(a,y,r=radius(y))=>[r*sin(a),y,r*cos(a)];
  const count=24, step=2*PI/count;
  function quad(m,a,b,c,d,u=0,v0=0,repeat=1,v1=1) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...d],3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([u,v0,u+repeat,v0,u+repeat,v1,u,v1],2));
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
    put(m,g);
  }
  for(let j=0;j<count;j++){
    const angle=step*j, w=step*.497, A=angle-w, B=angle+w;
    const m=staves[(j*7+Math.floor(j/5))%5], u=(j*.313)%1;
    const low=.151, high=1.077+.003*sin(j*1.7);
    const cross=[
      [-.011,low,w-.005],[0,low+.011,w-.007],[0,high-.012,w-.007],
      [-.011,high,w-.006],[-.046,high,w-.006],[-.057,high-.011,w-.003],
      [-.057,low,w-.003]
    ].map(([r,y,t])=>[-1,1].map(s=>polar(angle+t*s,y,radius(y)+r)));
    for(let k=0;k<cross.length;k++){
      const first=cross[k], last=cross[(k+1)%cross.length];
      const tint=k<2?m:k===5?deep:k===6?wood:endgrain;
      quad(tint,first[0],first[1],last[1],last[0],u,0,.195);
    }
    for(const s of [0,1]){
      const corner=(s?B:A),r=(y)=>polar(corner,y,radius(y)-.009);
      const a=cross[1][s],b=cross[2][s],c=r(high-.012),d=r(low+.011);
      const back=cross[5][s], foot=cross[6][s];
      if(s) {
        quad(m,a,d,c,b,u,0,.012);quad(wood,d,foot,back,c);
      } else {
        quad(m,d,a,b,c,u,0,.012);quad(wood,foot,d,c,back);
      }
    }
  }
  cyl(wood,[0,.179,0],.715,.058,Y,40);
  lathe(deep,[0,0,0],[[.714,.157],[.796,1.069]],Y,48);
  for(const x of [-.412,.412]) {
    box(wood,[x,.075,0],[.207,.15,1.366],.021);
    for(const s of [-1,1]){
      box(dark,[x,.077,s*.607],[.217,.127,.068],.013);
      cyl(bronze,[x,.146,s*.607],.024,.02,Y,6);
    }
  }
  // Overlapping hoops, peened heads and right-hand tension screws.
  for(const y of [.232,.553,.965]){
    const r=radius(y)+.013;
    lathe(band,[0,y,0],[[r-.013,-.045],[r-.005,-.045],[r,-.037],
      [r+.006,.038],[r+.002,.046],[r-.019,.046],[r-.024,-.045],[r-.013,-.045]],Y,48);
    for(let i=0;i<12;i++){
      const a=2*i*step;
      cyl(zinc,polar(a,y,r+.004),.014,.014,[sin(a),0,cos(a)],8,.011);
    }
    const q=.45;
    for(const s of [-1,1]) {
      const a=q+s*.086;
      box(bronze,polar(a,y,r+.025),[.031,.091,.061],.006,[0,a,0]);
      cyl(brass,polar(q+s*.122,y,r+.045),.023,.023,[cos(q),0,-sin(q)],6);
    }
    cyl(dark,polar(q,y,r+.041),.012,.23,[cos(q),0,-sin(q)],10);
  }
  // A shallow relief surface gives the liquor continuous ripples and a darker
  // mark at the walls. The little pale arcs follow the two cloth entry points.
  const liquid=surface('Indigo dye bath',0x155497,.17,.216);
  const foam=surface('Blue bloom on dye',0x8bc4dc,.09,.3);
  const waterLevel=(x,z)=>.931+.0052*sin(16*x+8*z)*cos(22*z)+
      .0067*cos(53*(Math.abs(z-.125)-.35)+sin(11*x))*(1-x*x);
  const pos=[0,waterLevel(0,0),0],uv=[.5,.5],ids=[];
  for(let j=1;j<=17;j++){
    for(let i=0;i<60;i++){
      const a=PI*i/30,r=j*.757/17,x=r*sin(a),z=r*cos(a);
      pos.push(x,waterLevel(x,z),z);
      uv.push(x/1.52+.5,z/1.52+.5);
      const k=1+60*(j-1)+i, next=1+60*(j-1)+(i+1)%60;
      if(j===1) ids.push(0,k,next);
      else ids.push(k-60,k,next,k-60,next,next-60);
    }
  }
  const pool=new THREE.BufferGeometry();
  pool.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  pool.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  pool.setIndex(ids);pool.computeVertexNormals();put(liquid,pool);
  for(let j=0;j<22;j++){
    const start=2.4*j, center=j%2?-.265:.508, r=j%3;
    const strand=[];
    for(let k=0;k<4;k++){
      const a=start+.11*k;
      const x=(.406+.038*r)*cos(a),z=center+(.065+.047*r)*sin(a);
      strand.push([x,waterLevel(x,z)+.007,z]);
    }
    cable(foam,strand,.0031+j%3*.001,5,4);
  }
  const glint=surface('Dye highlights',0x478ab1,.21,.31);
  for(const s of [-1,1]){
    for(const [x,z,size] of [[.492,-.182,.133],[.625,.12,.073],[.447,.359,.154],[.182,.62,.06]]){
      for(let i=0;i<2;i++){
        const set=[];
        for(let k=0;k<7;k++){
          const a=(i?-.6:.91)+k*.211;
          const u=s*(x+size*.673*cos(a)),v=z+size*sin(a);
          set.push([u,waterLevel(u,v)+.006,v]);
        }
        cable(i?glint:foam,set,i?.006:.0031,7,4);
      }
    }
  }
  // The two winch cheeks rise directly from the upper and middle hoops.
  const cheek=new THREE.Shape();
  cheek.moveTo(-.096,.526).lineTo(-.096,.982)
    .quadraticCurveTo(-.059,1.191,-.08,1.447)
    .quadraticCurveTo(-.072,1.546,0,1.555)
    .quadraticCurveTo(.072,1.546,.08,1.447)
    .quadraticCurveTo(.059,1.191,.096,.982)
    .lineTo(.096,.526).closePath();
  const q=-.091,Yroll=1.443;
  cyl(zinc,[0,Yroll,q],.04,2.054,X);
  cyl(oak,[0,Yroll,q],.14,1.398,X,36);
  cyl(wood,[0,1.185,.407],.071,1.248,X,24);
  cyl(zinc,[0,1.185,.407],.022,1.562,X);
  for(const s of [-1,1]){
    const x=.859*s;
    plate(teal,cheek,[x,0,q],.058,.012);
    for(const y of [.553,.965]) {
      box(aqua,[.843*s,y,q],[.137,.113,.236],.011);
      for(const a of [-1,1]) cyl(brass,[s*.92,y,q+a*.063],.024,.024,X,6);
    }
    for(const k of [-1,1]){
      beam(teal,[x,1.37,q],[.739*s,.979,q+k*.339],.044,.058,.007);
      box(teal,[s*.741,.981,q+k*.339],[.123,.082,.091],.008);
      cyl(zinc,[s*.788,.983,q+k*.339],.031,.074,X,8);
    }
    cyl(aqua,[x,Yroll,q],.107,.119,X,22);
    cyl(bronze,[x,Yroll,q],.073,.159,X,20);
    cyl(brass,[s*.944,Yroll,q],.057,.04,X,12);
    cyl(teal,[s*.72,Yroll,q],.139,.102,X,28,.129);
    cyl(brass,[s*.687,Yroll,q],.148,.03,X,36);
    cyl(maple,[s*.501,Yroll,q],.143,.029,X,28);
    cyl(wood,[s*.546,Yroll,q],.143,.02,X,28);
    box(aqua,[s*.697,.978,.407],[.099,.108,.144],.012);
    box(teal,[s*.697,1.088,.407],[.068,.201,.11],.009);
    cyl(bronze,[s*.697,1.185,.407],.08,.087,X);
    cyl(brass,[s*.742,1.185,.407],.034,.046,X,8);
    cyl(maple,[s*.549,1.185,.407],.075,.094,X,22);
    cyl(brass,[s*.603,1.185,.407],.077,.023,X,22);
    cyl(dark,[s*.979,Yroll,q],.042,.084,X,10);
  }
  // Ratchet at the left end, five-spoke hand wheel at the right.
  cyl(bronze,[-.978,Yroll,q],.129,.04,X,24);
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    box(brass,[-.98,Yroll+.13*cos(a),q+.13*sin(a)],[.041,.032,.027],0,[a-.24,0,0]);
  }
  cyl(dark,[-1.013,Yroll,q],.059,.036,X,12);
  cyl(brass,[-1.039,Yroll,q],.031,.022,X,6);
  beam(dark,[-.975,1.228,q],[-.975,1.353,q+.095],.031,.037,.006);
  cyl(brass,[-.92,1.228,q],.028,.172,X,10);
  ring(teal,[1.012,Yroll,q],.262,.039,.046,X,36);
  ring(brass,[1.037,Yroll,q],.25,.011,.01,X,36);
  for(let i=0;i<5;i++){
    const a=PI*2*i/5+.26;
    rod(teal,[1.012,Yroll,q],[1.012,Yroll+.237*cos(a),q+.237*sin(a)],.016,10);
  }
  cyl(aqua,[1.016,Yroll,q],.066,.089,X);
  cyl(bronze,[1.071,Yroll,q],.047,.038,X);
  cyl(brass,[1.094,Yroll,q],.031,.032,X,6);
  cyl(brass,[1.095,Yroll+.013,q+.244],.019,.172,X);
  cyl(maple,[1.148,Yroll+.013,q+.244],.028,.142,X,16,.036);
  cyl(brass,[1.222,Yroll+.013,q+.244],.035,.014,X,14);
  // A resist-printed piece goods loop. Dark submerged edges lighten as the
  // wet cloth drains, with the undyed section currently on the crown.
  const calico=surface('Indigo resist print on linen',0xffffff,0,.76,pattern(640,1024,(c,w,h)=>{
    const dye=c.createLinearGradient(0,0,0,h);
    for(const [i,col] of [[0,'#162d5d'],[.21,'#245183'],[.39,'#409ba8'],
      [.47,'#f5e4ba'],[.528,'#fff0c6'],[.63,'#77b5bb'],
      [.75,'#367c97'],[.83,'#255c92'],[1,'#172f63']]) dye.addColorStop(i,col);
    c.fillStyle=dye;c.fillRect(0,0,w,h);
    for(let i=1;i<12;i++){
      const y=i*84;
      const light=i<5||i>7;
      c.fillStyle=light?'#e1e8d2':'#27537a';
      for(let j=0;j<6;j++){
        const x=80+j*96+(i%2)*14;
        for(let k=0;k<6;k++){
          const a=k*PI/3;
          c.beginPath();
          c.ellipse(x+16*cos(a),y+16*sin(a),9,4,a,0,PI*2);c.fill();
        }
        c.beginPath();c.arc(x,y,4.9,0,PI*2);c.fill();
      }
    }
    for(const end of [0,w]){
      const s=end?1:-1;
      c.fillStyle='#143c60';c.fillRect(end,0,-s*24,h);
      c.fillStyle='#efe4cb';c.fillRect(end-5*s,0,-s*6,h);c.fillRect(end-29*s,0,-s*4,h);
    }
    for(let i=0;i<h;i+=4){
      c.fillStyle='rgba(19,27,68,.12)';c.fillRect(0,i,w,1);c.fillRect(i,0,1,h);
    }
  }));
  calico.side=THREE.DoubleSide;
  const path=[[.876,-.273,.691,.94],[1.062,-.256,.78,.66],[1.274,-.245,.838,.31]];
  for(let j=0;j<=12;j++){
    const a=-PI/2+j*(PI/2+.578)/12;
    path.push([Yroll+.147*cos(a),q+.147*sin(a),.87,.035]);
  }
  path.push([1.422,.14,.865,.228],[1.355,.255,.863,.186],[1.307,.342,.862,.105]);
  for(let j=0;j<=6;j++){
    const a=.578+.165*j;
    path.push([1.185+.078*cos(a),.407+.078*sin(a),.858,.04]);
  }
  path.push([1.112,.49,.847,.31],[1.007,.499,.797,.58],[.874,.512,.733,.96]);
  const pts=[],coords=[],indices=[];
  let length=0;
  const lengths=path.map(([y,z],i)=>{
    if(i>0) length+=Math.hypot(y-path[i-1][0],z-path[i-1][1]);
    return length;
  });
  for(let j=0;j<path.length;j++){
    const [y,z,w,slack]=path[j], t=lengths[j]/length;
    for(let k=0;k<=31;k++){
      const u=k/31, wave=sin(27*u+3*t)+.46*sin(52*u+5*t);
      const x=w*(u-.5)+slack*.01*sin(8*u+5*t);
      pts.push(x,y+.019*slack*(wave-1.2),z+.029*slack*wave);
      coords.push(u,1-t);
      if(k&&j) {
        const p=j*32+k;
        indices.push(p-33,p-1,p-32,p-32,p-1,p);
      }
    }
  }
  const cloth=new THREE.BufferGeometry();
  cloth.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  cloth.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2));
  cloth.setIndex(indices);cloth.computeVertexNormals();put(calico,cloth);
  // Low draw-off cock and swivel spout. The red wheels belong to the valves.
  function valve(p,r,dir) {
    ring(red,p,r,r*.184,r*.152,dir,22);
    const rot=align(dir);
    for(let j=0;j<4;j++){
      const end=v([cos(PI*j/2)*r*.919,0,sin(PI*j/2)*r*.919]).applyQuaternion(rot).add(v(p));
      rod(red,p,end.toArray(),r*.072,7);
    }
    cyl(red,p,r*.274,r*.29,dir,12);
    cyl(brass,p,r*.152,r*.438,dir,6);
  }
  const tap=-.19;
  cyl(dark,[tap,.413,.742],.102,.092,Z,24);
  cyl(bronze,[tap,.413,.788],.089,.031,Z,22);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    cyl(brass,[tap+.069*cos(a),.413+.069*sin(a),.81],.011,.022,Z,6);
  }
  cyl(brass,[tap,.413,.897],.039,.194,Z,18);
  cyl(bronze,[tap,.413,.835],.057,.049,Z,10);
  cyl(bronze,[tap,.439,.918],.053,.111,Y,14);
  cyl(brass,[tap,.491,.918],.046,.031,Y,8);
  cyl(dark,[tap,.531,.918],.016,.094,Y,10);
  valve([tap,.569,.918],.099,Y);
  cable(copper,[[tap,.413,.968],[tap,.412,1.021],[tap,.387,1.059],[tap,.331,1.066]],.039,12,14);
  cyl(brass,[tap,.335,1.065],.048,.041,Y,16);
  cyl(black,[tap,.313,1.065],.032,.005,Y,16);
  // Copper recharging pipe and gate valve on the rear.
  const feed=-.608;
  cable(copper,[[feed,.373,-.426],[feed,.373,-.612],[feed,.445,-.691],
    [feed,.65,-.697],[feed,1.177,-.697],[feed,1.3,-.666],
    [feed,1.355,-.574],[feed,1.355,-.367],[feed,1.3,-.273],[feed,1.207,-.26]],.036,36,14);
  for(const y of [.554,.967]){
    box(teal,[feed,y,-.578],[.077,.073,.256],.012);
    cyl(bronze,[feed,y,-.697],.051,.08,Y,14);
    cyl(brass,[feed,y+.034,-.697],.054,.016,Y,14);
  }
  cyl(brass,[feed,1.208,-.26],.048,.066,Y,16);
  cyl(black,[feed,1.174,-.26],.032,.005,Y,16);
  cyl(bronze,[feed,.766,-.697],.068,.164,Y,18);
  for(const s of [-1,1]) cyl(brass,[feed,.766+s*.074,-.697],.079,.025,Y,14);
  cyl(brass,[feed-.071,.766,-.697],.032,.12,X,14);
  cyl(dark,[feed-.147,.766,-.697],.014,.092,X,10);
  valve([feed-.177,.766,-.697],.112,X);
  return finish();
}

