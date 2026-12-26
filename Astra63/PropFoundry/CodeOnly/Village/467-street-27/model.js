import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.54,.264,1];

// An empty, freshly stripped bill hoarding on a pair of braced timber feet.
export function createProp(){
  const root=new THREE.Group(), frame=new THREE.Group();
  root.add(frame);
  // Balance the long rear stays about the ground pivot.
  frame.position.z=.45;
  let seed=751936;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const tau=2*Math.PI;
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
  }
  function texture(c){
    const t=new THREE.CanvasTexture(c.canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function material(name,color,metalness,roughness,map) {
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness});
    if(map)m.map=map;
    return m;
  }
  function add(g,m,x,y,z){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);frame.add(o);return o;
  }
  const iron=material('Blue black iron ties',0x263b43,.54,.5);
  const steel=material('Dulled steel fixings',0x718387,.57,.45);
  const gold=material('Bronze moulding beads',0xc88b44,.59,.4);
  const green=material('Brunswick green oil paint',0x1b504b,.24,.43);
  const high=material('Sage green moulding',0x427a69,.29,.41);
  const dark=material('Dark green paint in shadow',0x173b39,.28,.54);
  const oxide=material('Red lead painted fascia',0xa64b31,.18,.47);
  const copper=material('Weathered copper flashing',0x4a8377,.46,.39);

  // Sawn timber grain. The grain coordinates are oriented along each beam.
  const wc=canvas(512,1024);
  wc.fillStyle='#c58953';wc.fillRect(0,0,512,1024);
  for(let i=0;i<540;i++){
    const x=rnd()*540-14,h=i<120?1024:100+620*rnd(),y=i<120?0:rnd()*(1024-h);
    wc.lineWidth=i<120?rnd()*17+1:1+rnd()*2.5;
    wc.strokeStyle=i%3?'#71351a22':'#f5d39436';
    wc.beginPath();wc.moveTo(x,y);
    wc.bezierCurveTo(x-27*Math.sin(x/41),y+h*.28,x+32*Math.sin(x/38),y+h*.78,x,y+h);wc.stroke();
  }
  for(let i=0;i<11;i++){
    const x=24+rnd()*464,y=91+rnd()*842;
    for(let k=1;k<7;k++){
      wc.strokeStyle=k>3?'#6c3c2231':'#763d2770';
      wc.beginPath();wc.ellipse(x,y,k*2.1,5+k*6,.05*Math.sin(i),0,tau);wc.stroke();
    }
  }
  const grain=texture(wc);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  const oak=material('Oiled oak beams',0xe8c3a3,0,.76,grain);
  const wood=[
    material('Chestnut boarding',0xd7a783,0,.82,grain),
    material('Faded oak boarding',0xe4bb9d,0,.81,grain),
    material('Dark sawn sapwood',0xc9977b,0,.82,grain)
  ];
  function plank(m,x,y,z,w,h,d,r=.008){
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    if(m.map===grain){
      const {position:p,normal:n,uv}=g.attributes;
      const axis=w>h&&w>d?0:(h>d?1:2),offset=rnd();
      for(let i=0;i<p.count;i++){
        let a=(axis+1)%3,b=(axis+2)%3;
        if(Math.abs(n.getComponent(i,a))>Math.abs(n.getComponent(i,b)))[a,b]=[b,a];
        uv.setXY(i,p.getComponent(i,a)*1.96+offset,p.getComponent(i,axis)*.38+offset);
      }
    }
    return add(g,m,x,y,z);
  }
  function brace(m,x1,y1,z1,x2,y2,z2,w,d){
    const v=new THREE.Vector3(x2-x1,y2-y1,z2-z1);
    const o=plank(m,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,v.length(),d,.009);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;
  }
  function bolt(m,x,y,z,r,axis='z',type=6) {
    const o=add(new THREE.CylinderGeometry(r*.95,r,r*.61,type),m,x,y,z);
    if(axis==='z')o.rotation.x=Math.PI/2;
    if(axis==='x')o.rotation.z=Math.PI/2;
    return o;
  }
  // Aged cream paper, entirely blank. Old paste tide marks are confined
  // to the margins, leaving the full central field clear for a new bill.
  const c=canvas(2048,1024);
  c.fillStyle='#e8d6b3';c.fillRect(0,0,2048,1024);
  for(let i=0;i<68;i++){
    const x=rnd()*2048,y=rnd()*1024,r=110+rnd()*306;
    const wash=c.createRadialGradient(x,y,0,x,y,r);
    wash.addColorStop(0,i%3?'#fff3d51b':'#b4946d14');wash.addColorStop(1,'#e9ddba00');
    c.fillStyle=wash;c.fillRect(x-r,y-r,r*2,r*2);
  }
  for(const s of [503,1029,1528]){
    c.fillStyle='#885d3c27';c.fillRect(s,0,3,1024);c.fillStyle='#fff4d940';c.fillRect(s+3,0,3,1024);
    c.fillStyle='#97775812';c.fillRect(s-10,0,10,1024);
  }
  function triangle(col,x,y,dx,dy,ex,ey){
    c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(dx,dy);c.lineTo(ex,ey);c.closePath();c.fill();
  }
  for(let i=0;i<4;i++){
    c.save();
    if(i===1){c.translate(2048,0);c.rotate(Math.PI/2);}
    if(i===2){c.translate(2048,1024);c.rotate(Math.PI);}
    if(i===3){c.translate(0,1024);c.rotate(-Math.PI/2);}
    const n=i%2===1?1024:2048;
    const stain=c.createLinearGradient(0,0,0,127);
    stain.addColorStop(0,'#92633887');stain.addColorStop(.3,'#a17d5125');stain.addColorStop(1,'#92683c00');
    c.fillStyle=stain;c.fillRect(0,0,n,127);
    for(let k=0;k<95;k++){
      const x=rnd()*n,h=10+rnd()**4*68,w=4+rnd()*36;
      triangle('#a3836039',x,0,x+w,0,x+w*.54,h);
      triangle('#88654583',x,0,x+w*.82,0,x+9,h*.32);
      if(i===0){
        const run=c.createLinearGradient(0,0,0,h*4);
        run.addColorStop(0,'#9c744c29');run.addColorStop(1,'#79562a00');
        c.fillStyle=run;c.fillRect(x,0,rnd()*6+1,h*4);
      }
    }
    c.restore();
  }
  for(let j=0;j<12000;j++){
    const x=rnd()*2048,y=rnd()*1024;
    c.fillStyle=j%2?'#fef4dc4c':'#76593f24';
    c.fillRect(x,y,rnd()*4+.5,rnd()*2+.5);
  }
  // Exposed layers under the two dog-eared corners.
  triangle('#af8058',0,1024,145,1024,0,893);
  triangle('#c99b6b',16,1009,105,1009,16,913);
  triangle('#a47d59',2048,1024,1942,1024,2048,974);
  const paper=material('Warm unprinted bill paper',0xede9e0,.01,.89,texture(c));
  const fold=material('Curled back of linen paper',0xf4e1bd,.01,.94);fold.side=THREE.DoubleSide;
  // Tongue-and-groove backing. Slight variation on each vertical board.
  const count=21;
  for(let j=0;j<count;j++){
    const x=(j-10)*.19;
    plank(wood[(j*7+(j%4))%3],x,2.065,.116,.1906,2.144,.055,.0048);
  }
  plank(wood[1],0,2.06,.146,3.928,2.063,.014,.004);
  add(new THREE.PlaneGeometry(3.899,2.014),paper,0,2.06,.1545);
  function ear(a,b,tip){
    const geo=new THREE.BufferGeometry();
    const positions=[],indices=[];
    for(let j=0;j<=6;j++){
      const t=j/6;
      for(const corner of (j===6?[a]:[a,b])){
        positions.push(corner[0]+t*(tip[0]-corner[0]),corner[1]+t*(tip[1]-corner[1]),.1555+.026*t*t+.009*Math.sin(t*Math.PI));
      }
      if(j<6){
        const i=2*j;indices.push(i,i+1,i+2);if(j<5)indices.push(i+2,i+1,i+3);
      }
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);
    geo.computeVertexNormals();add(geo,fold,0,0,0);
  }
  ear([-1.94,1.311],[-1.678,1.064],[-1.744,1.235]);
  ear([1.94,1.15],[1.749,1.066],[1.774,1.14]);

  // Horizontal battens let the main post and the boards be drawn up tight.
  for(const h of [1.043,2.064,3.073]){
    plank(oak,0,h,.044,4.116,.121,.091);
    for(const x of [-1.931,-.69,0,.69,1.931])bolt(iron,x,h,-.006,.021,'z',12);
  }
  plank(dark,0,.961,-.07,4.164,.138,.16,.01);
  for(const side of [-1,1]){
    const x=side*1.36;
    // Ground sleeper, iron shoe and angled rear stay.
    plank(oak,x,.089,-.45,.286,.178,1.901,.014);
    for(const z of [.438,-1.338]){
      plank(iron,x,.093,z,.304,.186,.129,.009);
      bolt(steel,x,.19,z,.028,'y');
      for(const s of [-1,1])bolt(steel,x+s*.155,.092,z,.022,'x');
    }
    plank(oak,x,1.669,-.092,.204,3.044,.19,.013);
    plank(iron,x,.193,-.092,.299,.061,.425);
    plank(iron,x,.325,-.092,.235,.248,.228);
    plank(steel,x,.439,-.092,.241,.032,.24,.006);
    for(const y of [.264,.384]){
      bolt(steel,x,y,.024,.028);
      bolt(steel,x+side*.123,y,-.092,.028,'x');
    }
    brace(oak,x,.192,-1.211,x,2.745,-.171,.154,.154);
    plank(iron,x,.221,-1.196,.227,.115,.245);
    bolt(steel,x+.115,.216,-1.196,.026,'x');
    bolt(steel,x-.115,.216,-1.196,.026,'x');
    for(const t of [.045,.88]){
      plank(iron,x,.192+2.553*t,-1.211+1.04*t,.179,.101,.179,.005).rotation.x=.387;
      bolt(steel,x+side*.091,.192+2.553*t,-1.211+1.04*t,.02,'x');
    }
    // Through-bolted gusset plates at the upper joints.
    const tab=new THREE.Shape();
    tab.moveTo(-.162,0);tab.lineTo(.131,0);tab.lineTo(.108,.329);tab.lineTo(.046,.373);
    tab.lineTo(-.057,.362);tab.lineTo(-.221,.066);tab.closePath();
    const gusset=new THREE.ExtrudeGeometry(tab,{depth:.019,bevelSize:.005,bevelThickness:.003,bevelSegments:2});
    add(gusset,iron,x+side*.112+.0095,2.375,-.153).rotation.y=-Math.PI/2;
    for(const [v,z] of [[.075,-.29],[.085,-.082],[.272,-.11]])bolt(steel,x+side*.136,2.375+v,z,.025,'x');
    // A pair of diagonal knees below the posting surface.
    for(const dir of [-1,1]){
      brace(oak,x,.527,-.069,x+dir*.467,.956,-.069,.101,.121);
      plank(iron,x+dir*.433,.876,-.063,.139,.099,.16);
      bolt(gold,x+dir*.437,.873,.023,.022);
      bolt(steel,x+dir*.437,.873,-.148,.022);
    }
    plank(iron,x,.583,-.092,.229,.109,.216);
    bolt(steel,x,.58,.023,.029);
    for(const y of [1.043,2.064,3.073]){
      plank(iron,x,y,-.188,.178,.119,.018,.005);
      bolt(steel,x,y,-.209,.033);
    }
  }
  // Cross-ties on the reverse prevent racking in a crosswind.
  for(const dir of [-1,1]){
    brace(iron,dir*1.36,1.045,-.217,-dir*1.36,3.074,-.217,.049,.018);
    for(const h of [1.045,3.074])bolt(steel,dir*1.36,h,-.234,.027);
  }
  bolt(iron,0,2.059,-.223,.066,'z',16);
  bolt(gold,0,2.059,-.249,.028);

  // Lacquered frame and the shallow lower ledge.
  plank(dark,0,.961,.114,4.212,.138,.262,.014);
  plank(oxide,0,.949,.245,4.143,.068,.025,.006);
  plank(high,0,1.038,.145,4.274,.07,.321,.011);
  plank(gold,0,1.075,.182,3.942,.021,.045,.005);
  for(let i=-4;i<=4;i++)bolt(gold,i*.483,.949,.261,.013,'z',12);
  for(const side of [-1,1]){
    const x=2.016*side;
    plank(green,x,2.075,.104,.163,2.191,.222,.012);
    plank(high,x+side*.069,2.079,.203,.034,2.033,.038,.007);
    plank(gold,x-side*.069,2.058,.2,.023,2.006,.053,.004);
    plank(dark,x,2.074,.21,.073,1.774,.021,.008);
    for(const h of [1.154,2.989]){
      plank(high,x,h,.104,.184,.122,.237,.011);
      bolt(gold,x,h,.227,.035,'z',14);
      bolt(iron,x,h,.24,.019);
      bolt(iron,x+side*.095,h,.11,.027,'x');
    }
    for(const h of [1.305,2.076,2.846])bolt(gold,x,h,.225,.019,'z',12);
  }
  plank(gold,0,3.041,.186,3.95,.026,.044,.005);
  plank(green,0,3.101,.091,4.237,.116,.283,.009);
  plank(oxide,0,3.163,.093,4.291,.101,.309,.011);
  for(let i=-9;i<=9;i++)plank(dark,i*.222,3.17,.252,.084,.084,.052,.006);
  plank(high,0,3.243,.076,4.429,.077,.408,.012);
  // Seamed sheet-metal rain cap with rolled drips on both eaves.
  const slope=.16;
  for(const s of [-1,1]){
    const z=.068+s*.151;
    plank(copper,0,3.325,z,4.484,.042,.315,.009).rotation.x=s*slope;
    plank(dark,0,3.277,.068+s*.302,4.494,.061,.04,.008);
    for(let j=-3;j<=3;j++){
      plank(high,j*.717,3.35,z,.023,.019,.314,.005).rotation.x=s*slope;
    }
  }
  plank(high,0,3.353,.068,4.523,.054,.058,.016);
  for(const side of [-1,1]){
    const x=side*2.015;
    add(new THREE.CylinderGeometry(.054,.09,.085,16),dark,x,3.392,.067);
    add(new THREE.SphereGeometry(.067,16,10),gold,x,3.469,.067).scale.y=1.18;
    add(new THREE.CylinderGeometry(.004,.026,.052,12),dark,x,3.562,.067);
  }
  return root;
}
