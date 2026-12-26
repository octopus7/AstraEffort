import * as THREE from 'three';

// Cobalt transfer decoration on a lidded, pressed-steel enamel casserole.
export const view=[.4,.46,1];

function transfer(){
  const canvas=document.createElement('canvas');
  canvas.width=3072;canvas.height=600;
  const c=canvas.getContext('2d');
  const tau=2*Math.PI;
  let seed=489;
  const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  const ink='#244b79',cobalt='#30679a',wash='#548cad',fawn='#c59147';
  const ground=c.createLinearGradient(0,0,0,600);
  ground.addColorStop(0,'#e5d4ac');ground.addColorStop(.19,'#f6eacf');
  ground.addColorStop(.7,'#f6ebd1');ground.addColorStop(.94,'#e7d3ae');ground.addColorStop(1,'#b89170');
  c.fillStyle=ground;c.fillRect(0,0,3072,600);
  function spot(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function stroke(color,w){
    c.lineWidth=w;c.lineCap='round';c.strokeStyle=color;c.stroke();
  }
  function leaf(x,y,a,length,width,color){
    c.save();c.translate(x,y);c.rotate(a);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(length*.16,-width*.75,length*.68,-width*.66,length,-width*.27);
    c.bezierCurveTo(length*.68,-width*.21,length*.29,width*.79,0,0);
    c.fillStyle=color;c.fill();
    c.beginPath();c.moveTo(3,-1);c.quadraticCurveTo(length*.28,-width*.13,length*.71,-width*.28);
    stroke('#bdd0c1',2.3);c.restore();
  }
  function flower(x,y,r,offset){
    c.save();c.translate(x,y);c.rotate(offset);c.scale(r/80,r/80);
    for(let i=0;i<8;i++){
      c.rotate(tau/8);
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-13,-16,-34,-49,-17,-75);
      c.lineTo(-7,-69);c.lineTo(0,-82);c.lineTo(8,-70);c.lineTo(17,-75);
      c.bezierCurveTo(31,-53,17,-26,0,0);
      c.fillStyle=i%2===0?cobalt:ink;c.fill();
      c.beginPath();c.moveTo(0,-18);c.quadraticCurveTo(-7,-34,-2,-64);
      c.quadraticCurveTo(3,-54,0,-18);c.fillStyle=wash;c.fill();
    }
    spot(0,0,23,'#f1dfb6');spot(0,0,17,fawn);spot(0,0,8,'#935632');
    for(let i=0;i<8;i++)spot(13*Math.cos(i*tau/8),13*Math.sin(i*tau/8),2.6,ink);
    c.restore();
  }
  function bouquet(cx,cy,s){
    c.save();c.translate(cx,cy);c.scale(s,s);
    c.beginPath();c.moveTo(0,136);c.bezierCurveTo(-38,64,18,11,0,-62);stroke(ink,8);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      c.beginPath();c.moveTo(-39,146);
      c.bezierCurveTo(42,82,171,124,219,-2);
      c.bezierCurveTo(245,-71,303,-85,317,-41);
      c.bezierCurveTo(327,-5,288,7,282,-16);stroke(cobalt,6);
      c.beginPath();c.moveTo(56,103);c.bezierCurveTo(109,72,80,-28,152,-28);stroke(ink,6);
      leaf(28,113,-1.16,90,41,ink);
      leaf(99,45,-1.48,71,34,wash);
      leaf(98,50,-.43,62,31,cobalt);
      leaf(116,90,.6,84,37,ink);
      leaf(170,62,.13,97,46,cobalt);
      leaf(217,1,.62,67,31,wash);
      leaf(221,-14,-1.59,72,33,ink);
      leaf(238,-44,-.82,73,30,cobalt);
      leaf(25,118,.89,63,31,wash);
      flower(152,-37,48,.24);
      spot(282,-16,10,fawn);
      spot(337,-22,7,cobalt);spot(354,-17,4,ink);
      spot(219,101,9,fawn);spot(240,98,5,ink);
      c.restore();
    }
    flower(0,-61,88,.13);
    c.restore();
  }
  // The repeat crosses the back seam to give matching front and rear bouquets.
  for(const cx of [0,1536,3072]) bouquet(cx,291,1.025);
  for(const cx of [768,2304]){
    flower(cx,366,48,0);
    for(const s of [-1,1]){
      c.save();c.translate(cx,366);c.scale(s,1);
      leaf(49,8,-.24,74,34,cobalt);leaf(46,13,.57,44,22,wash);
      spot(135,-18,6,fawn);c.restore();
    }
  }
  for(const [y,h,color] of [[63,10,ink],[83,4,cobalt],[483,4,cobalt],[501,12,ink],[527,4,fawn]]){
    c.fillStyle=color;c.fillRect(0,y,3072,h);
  }
  // Speckling in the fired glaze and a few irregular chips around the foot.
  for(let i=0;i<5100;i++){
    c.globalAlpha=.08+.24*rand();
    spot(3072*rand(),600*rand(),.3+rand()*1.25,rand()<.7?'#473525':'#fff7ec');
  }
  c.globalAlpha=1;
  for(let j=0;j<27;j++){
    const x=3072*rand(),y=j%5===0?22+rand()*54:518+rand()*59;
    const r=rand()*4+1.8;
    for(let i=0;i<5;i++){
      const u=x+(rand()-.5)*r*3.6,v=y+(rand()-.5)*r;
      spot(u,v,r,'#ac7454');spot(u,v,r*.65,'#494640');
    }
  }
  const t=new THREE.CanvasTexture(canvas);t.name='Cornflowers and cobalt rules';
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;
  return t;
}

export function createProp(){
  const pot=new THREE.Group();
  pot.name='Cornflower enamel pot';
  const pi=Math.PI;
  function enamel(name,color,metalness=.18,roughness=.29){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const ivory=enamel('Porcelain enamel on steel',0xddcfaf,.24,.36);
  const painted=enamel('Cobalt transfer enamel',0xf6eacf);
  if(typeof document!=='undefined'){
    painted.color.setHex(0xffffff);
    painted.map=transfer();
  }
  const blue=enamel('Cobalt dipped edges',0x193963,.28,.27);
  const handle=enamel('Deep blue handle enamel',0x234d78,.3,.27);
  const sky=enamel('Blue pinstriping',0x3e7298);
  const rim=enamel('Exposed rolled steel',0x74797a,.69,.38);
  const worn=enamel('Heat stained base',0x574132,.38,.62);
  const recess=enamel('Dark lid joint',0x1b222b,.28,.63);
  function mesh(g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);pot.add(o);return o;
  }
  function spin(profile,m,n=96){
    return mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n,-pi),m);
  }
  function ring(r,y,t,m,n=96){
    const o=mesh(new THREE.TorusGeometry(r,t,8,n),m,0,y);
    o.rotation.x=pi/2;return o;
  }
  function stud(x,y,z,r,m,sx=1,sy=1,sz=1){
    const o=mesh(new THREE.SphereGeometry(r,16,8),m,x,y,z);
    o.scale.set(sx,sy,sz);return o;
  }
  function stamp(shape,d,b,m){
    return mesh(new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,
      bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:9}),m);
  }
  spin([[0,.0015],[.082,.0015],[.086,0],[.103,0],[.105,.001],[.105,.003]],worn);
  const shell=spin([[.101,.0005],[.106,.0012],[.11,.0025],[.114,.005],
    [.117,.008],[.12,.013],[.122,.021],[.123,.033],[.126,.125],
    [.127,.14],[.128,.144],[.131,.147],[.129,.15]],painted);
  const points=shell.geometry.attributes.position,uv=shell.geometry.attributes.uv;
  for(let i=0;i<points.count;i++)uv.setY(i,points.getY(i)/.15);
  ring(.130,.148,.0046,blue);
  ring(.131,.151,.0013,rim);
  spin([[.123,.143],[.13,.147],[.133,.152],[.13,.154],[0,.154]],recess);

  // Ears are thin pressings with a rounded profile and enamelled rivet seats.
  for(const s of [-1,1]){
    const ear=new THREE.Shape();
    ear.moveTo(.11,.047);
    ear.bezierCurveTo(.124,.045,.14,.048,.165,.048);
    ear.bezierCurveTo(.184,.048,.19,.03,.19,0);
    ear.bezierCurveTo(.19,-.03,.184,-.048,.165,-.048);
    ear.bezierCurveTo(.14,-.048,.124,-.045,.11,-.047);
    ear.lineTo(.114,-.03);
    ear.bezierCurveTo(.137,-.029,.149,-.032,.16,-.031);
    ear.bezierCurveTo(.172,-.03,.173,-.019,.173,0);
    ear.bezierCurveTo(.173,.019,.172,.03,.16,.031);
    ear.bezierCurveTo(.149,.032,.137,.029,.114,.03);
    ear.closePath();
    const o=stamp(ear,.004,.0018,handle);
    o.rotation.order='YZX';o.rotation.set(-pi/2,s<0?pi:0,.217);
    o.position.y=.088;
    for(const k of [-1,1]){
      const x=.119*s,z=.039*k;
      const tab=stud(x,.11,z,.015,blue,.35,1.29,1);
      tab.rotation.y=-s*k*.321;
      const bolt=stud(.124*s,.103,.041*k,.0052,rim,.53,1,1);
      bolt.rotation.y=-s*k*.321;
    }
  }
  // Rolled lid, step in the pressing and a shallow domed crown.
  spin([[.117,.152],[.129,.152],[.133,.153],[.134,.1555],[.132,.158],
    [.122,.159],[.117,.16],[.115,.163],[.113,.167],[.109,.17],
    [.099,.174],[.081,.178],[.061,.181],[.045,.182],[.036,.1824],
    [.031,.181],[0,.181]],ivory);
  ring(.133,.1553,.0021,blue);
  ring(.1148,.163,.0016,blue);
  ring(.102,.1731,.00088,sky);
  ring(.042,.182,.00084,blue,64);
  // A bent strap handle with flat mounting flanges and two domed pin heads.
  const strap=new THREE.Shape();
  strap.moveTo(-.054,.181);
  strap.lineTo(-.039,.182);
  strap.bezierCurveTo(-.028,.183,-.035,.208,-.02,.211);
  strap.bezierCurveTo(-.007,.213,.007,.213,.02,.211);
  strap.bezierCurveTo(.035,.208,.028,.183,.039,.182);
  strap.lineTo(.054,.181);strap.lineTo(.054,.185);strap.lineTo(.041,.186);
  strap.bezierCurveTo(.034,.186,.041,.214,.021,.217);
  strap.bezierCurveTo(.01,.219,-.01,.219,-.021,.217);
  strap.bezierCurveTo(-.041,.214,-.034,.186,-.041,.186);
  strap.lineTo(-.054,.185);strap.closePath();
  stamp(strap,.017,.0015,handle).position.z=-.0085;
  for(const s of [-1,1])stud(.046*s,.187,0,.0043,rim,1,.43,1);
  const vent=mesh(new THREE.TorusGeometry(.0033,.00088,8,24),blue,.029,.1788,.071);
  vent.rotation.set(-pi/2+.196,0,-.082);
  const hollow=stud(.029,.1788,.071,.00295,recess,1,.34,1);
  hollow.rotation.set(.19,0,-.077);
  return pot;
}
