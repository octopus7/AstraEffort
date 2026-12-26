import * as THREE from 'three';

export const view = [.46, .205, 1];

// A cast-iron affiche column, with six original lithographs on the drum.
export function createProp() {
  const group = new THREE.Group(), tau = Math.PI * 2;
  let state = 793753;
  function rand(){state = (Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296;}
  function material(name,color,metalness,roughness,map) {
    const m = new THREE.MeshStandardMaterial({name,color,roughness,metalness});
    if(map) m.map = map;
    return m;
  }
  const iron = material('Bottle green cast iron',0x214a45,.42,.4);
  const edge = material('Buffed green enamel',0x3b7768,.39,.32);
  const shadow = material('Oxidised moulding recesses',0x183338,.45,.52);
  const brass = material('Worn golden bronze',0xd1984a,.68,.36);
  const copper = material('Rolled verdigris roof',0x488778,.49,.49);
  const seam = material('Raised copper laps',0x72a188,.54,.41);
  const bronze = material('Antique brass fillets',0x915d36,.55,.48);
  const stone = material('Honed granite sill',0x807767,.11,.79);
  function mesh(g,m,x=0,y=0,z=0){
    const o = new THREE.Mesh(g,m);
    o.position.set(x,y,z);group.add(o);
    return o;
  }
  function turn(m,profile,n=64) {
    return mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n),m);
  }
  function bead(m,y,r,w){
    mesh(new THREE.TorusGeometry(r,w,6,64),m,0,y).rotation.x = Math.PI/2;
  }
  const oval = new THREE.SphereGeometry(1,8,5);
  function stamp(m,a,r,y,w,h,t,slope=0){
    const o = mesh(oval,m,r*Math.sin(a),y,r*Math.cos(a));
    o.scale.set(w,h,t);o.rotation.set(0,a,slope,'YXZ');
    return o;
  }
  // Turned stone foot and a fluted cast-iron skirt.
  turn(stone,[[0,0],[.801,0],[.826,.015],[.826,.094],[.802,.118],[0,.118]],32);
  turn(shadow,[[.76,.114],[.799,.12],[.799,.15],[.789,.163],[.746,.176],[.724,.463],[.697,.50]],48);
  turn(iron,[[.795,.14],[.8,.155],[.791,.179],[.756,.196],[.739,.214],[.72,.264],[.714,.417],[.727,.455],[.754,.469],[.764,.487],[.757,.506],[.726,.516],[.714,.552],[.66,.552]],64);
  bead(edge,.211,.741,.014);bead(brass,.464,.738,.01);bead(edge,.511,.734,.011);
  for(let i=0;i<36;i++){
    const a = i*tau/36;
    stamp(i%3===0?edge:iron,a,.724,.334,.032,.115,.022);
    if(i%3===0)stamp(brass,a,.752,.334,.023,.023,.012);
  }

  // Printmaking helpers. The large sheets share one two-row lithograph atlas.
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
  }
  function paperTexture(c) {
    const data = c.getImageData(0,0,c.canvas.width,c.canvas.height);
    for(let j=0;j<data.data.length;j+=4) {
      const d=(rand()-.55)*22;
      for(let k=0;k<3;k++) data.data[j+k]+=d;
    }
    c.putImageData(data,0,0);
    const t=new THREE.CanvasTexture(c.canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    return t;
  }
  let c=canvas(1920,1920);
  function block(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function line(col,w,...p){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.stroke();
  }
  function poly(col,...p){
    c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.fill();
  }
  function disc(x,y,r,col,w=0){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke();}else{c.fillStyle=col;c.fill();}
  }
  function word(str,x,y,col,size,width,face='Georgia'){
    c.save();c.fillStyle=col;c.textAlign='center';c.font='bold '+size+'px '+face;
    c.translate(x,y);c.scale(width/c.measureText(str).width,1);c.fillText(str,0,0);c.restore();
  }
  function wash(w,h,count){
    for(let i=0;i<count;i++){
      const x=rand()*w,y=rand()*h;
      block(x,y,rand()*17+1,rand()*4+.5,rand()>.48?'#f9e7b331':'#6e342b21');
    }
    for(let x of [w*.48,w*.51]){block(x,0,2,h,'#582d1a21');block(x+2,0,3,h,'#fff9c931');}
    for(let y of [h*.32,h*.66]){block(0,y,w,2,'#5c412e32');block(0,y+2,w,4,'#ffffcc32');}
    for(let i=0;i<100;i++){
      const x=rand()*w,y=rand()*h,d=rand()*15+3;
      poly('#b0815277',x,0,x+d,0,x+rand()*d,rand()*6);
      poly('#70442977',0,y,0,y+d,rand()*6,y+rand()*d);
      poly('#79543a59',w,y,w,y+d,w-rand()*7,y+rand()*d);
    }
  }
  const paper='#f4deb3', ink='#162f3b',foam='#f8ecc6',vermilion='#c0462b', ochre='#efaf3b', sea='#226c6b';
  function begin(i,col) {
    c.save();c.translate((i%3)*640,Math.floor(i/3)*960);
    c.beginPath();c.rect(0,0,640,960);c.clip();block(0,0,640,960,paper);
    block(16,16,608,928,ink);block(20,20,600,920,paper);block(28,28,584,904,col);
  }
  function end(){wash(640,960,2100);c.restore();}
  // A three-funnel transatlantic liner, seen bow-on in a low yellow sun.
  begin(0,vermilion);
  word('OCÉANE',324,180,ink,139,552);
  word('OCÉANE',320,174,foam,139,552);
  word('PAQUEBOTS  •  RAPIDES',320,225,foam,37,481,'Arial');
  c.save();c.beginPath();c.rect(28,242,584,551);c.clip();
  block(20,242,600,550,'#e67535');disc(325,509,242,'#ffe08a');
  for(let i=0;i<11;i++)block(28,454+i*16,584,3+i/2,'#e88a39');
  block(28,600,584,250,sea);
  poly(ink,51,595,532,461,441,729,132,694);
  poly(vermilion,115,673,444,683,423,729,132,712);
  poly(foam,65,579,473,444,536,463,54,609);
  poly(ink,102,562,449,450,425,426,124,536);
  poly(foam,129,539,423,428,401,414,148,507);
  for(let i=0;i<3;i++){
    const x=180+i*78, y=495-i*28, h=68+i*16;
    poly(ink,x,y,x+41,y-13,x+34,y-h-16,x-7,y-h);
    poly(vermilion,x+5,y-7,x+34,y-15,x+28,y-h+11,x,y-h+21);
    for(let j=0;j<18;j++)disc(x+9-j*21,y-h-13-j*10+6*Math.sin(j),19+j*1.35,ink);
  }
  line(ink,6,421,481,405,271);line(ink,3,532,461,405,302,93,580);
  poly(vermilion,405,273,343,279,408,295);
  for(let j=0;j<14;j++)disc(94+j*28,614-j*8,3+j*.14,foam);
  for(let j=0;j<6;j++){
    for(let i=0;i<6;i++){
      const x=13+i*125-j%2*60,y=691+j*22+Math.sin(i+j)*14;
      poly(j%2?sea:foam,x,y,x+57,y-20,x+118,y+2,x+152,y+28,x,y+27);
    }
  }
  c.restore();
  block(28,791,584,141,ink);
  word('LE HAVRE',320,854,foam,63,444);
  word('NEW-YORK',320,913,ochre,55,466);end();

  // Bicycle broadside.
  begin(1,ochre);block(37,37,566,886,sea);
  word('CYCLES',320,184,foam,146,524);
  word('DU PORT',320,266,ochre,77,427);
  disc(320,544,245,paper);disc(320,544,231,vermilion,5);
  for(const x of [173,460]){
    for(let j=0;j<20;j++)line(ink,2,x,585,x+113*Math.cos(j*tau/20),585+113*Math.sin(j*tau/20));
    disc(x,585,116,ink,18);disc(x,585,8,ink);
  }
  line(ink,15,173,585,247,434,393,427,460,585,378,393,440,385);
  line(ink,14,173,585,287,582,398,427,243,439,287,582,229,400);
  line(ink,19,203,399,273,396);disc(290,581,35,vermilion,8);line(ink,8,276,557,309,613,338,613);
  word('VÉLOCIPÈDES',320,874,paper,62,481,'Arial');end();

  // Coffeehouse poster with a steaming porcelain cup.
  begin(2,'#f0bc65');
  word('CAFÉ',320,180,ink,159,515);word('DE LA GARE',320,264,vermilion,73,511);
  disc(320,554,251,vermilion);disc(320,554,238,paper,4);
  disc(464,570,65,paper,31);
  c.fillStyle=ink;c.beginPath();c.ellipse(292,681,210,37,0,0,tau);c.fill();
  poly(foam,114,526,467,526,389,682,205,682);
  c.beginPath();c.ellipse(291,524,178,31,0,0,tau);c.fillStyle=paper;c.fill();
  c.beginPath();c.ellipse(291,528,151,19,0,0,tau);c.fillStyle=ink;c.fill();
  for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(242+j*59,494);c.bezierCurveTo(142+j*59,429,347+j*59,421,221+j*59,339);
    c.strokeStyle=foam;c.lineWidth=11;c.stroke();
  }
  word('TORRÉFACTION',320,891,ink,67,515);end();

  // Mountain railway lithograph.
  begin(3,'#90c3b7');word('LES ALPES',320,157,ink,139,551);
  word('TRAINS DIRECTS',320,218,ink,44,425,'Arial');
  disc(455,383,113,vermilion);
  poly(ink,28,597,228,281,331,413,371,378,612,640,612,843,28,843);
  poly(foam,28,597,228,281,331,413,371,378,533,555,378,440,350,487,282,393,268,453,217,350,141,520,132,466);
  poly(sea,28,599,219,474,375,581,521,527,612,595,612,836,28,836);
  for(let j=0;j<6;j++){
    const x=28+j*103;block(x,623,27,175,paper);
    if(j<5){block(x,600,103,34,paper);disc(x+64,670,39,sea);block(x+25,669,77,151,sea);}
  }
  for(let j=0;j<4;j++){block(106+80*j,563,74,34,vermilion);block(105+80*j,555,76,8,ink);}
  block(429,552,109,47,ink);block(515,524,19,34,ink);
  for(let j=0;j<12;j++)disc(518-j*14,515-6*j,14+j*1.8,foam);
  for(let j=0;j<7;j++){
    const x=73+j*78,h=181+96*Math.cos(j);
    poly(ink,x-44,822,x,822-h,x+44,822);
  }
  block(28,817,584,115,ink);word('EXCURSIONS',320,899,paper,83,512);end();

  // Music hall poster with a gilt lyre.
  begin(4,'#723246');word('PALACE',320,184,ochre,146,534);
  word('CONCERT',320,266,paper,82,465);disc(320,538,231,ink);disc(320,538,216,ochre,6);
  for(let x=250;x<=390;x+=23)line(paper,4,x,445,x,648);
  line(ochre,21,190,442,450,442);line(ochre,25,222,692,418,692);
  for(const side of [-1,1]){
    disc(320+side*123,405,28,ochre);
    c.beginPath();c.moveTo(320+side*122,401);c.bezierCurveTo(320+side*69,521,320+side*243,659,320,667);
    c.lineWidth=31;c.strokeStyle=ochre;c.stroke();
  }
  word('CHAQUE SOIR',320,873,paper,70,504);end();

  begin(5,vermilion);
  block(49,61,542,844,foam);block(57,79,526,799,vermilion);
  word('GRAND',320,343,paper,257,349);
  word('CIRQUE',320,750,foam,440,512);
  for(const x of [105,535])poly(ochre,x,132,x+37,263,x,395,x-37,263);end();
  const posters=material('Printed lithographs on pasted rag paper',0xfffdf4,0,.87,paperTexture(c));
  posters.side=THREE.DoubleSide;
  // Torn handbills beneath the newer, individually curved paper sheets.
  c=canvas(2048,1024);
  block(0,0,2048,1024,'#b69d75');
  for(let i=0;i<59;i++){
    const x=i<35?i%7*311-78:rand()*2048,y=i<35?Math.floor(i/7)*218-42:rand()*1024;
    const w=248+rand()*153,h=202+rand()*175;
    c.save(); c.translate(x,y);c.rotate((rand()-.5)*.16);
    const tone=['#c8ac78','#afc5b4','#e6c995','#e4ad73','#e7d6b6'][i%5];
    poly(tone,0,0,w,0,w,h-12,w*.65,h-23,w*.4,h,w*.33,h-11,0,h);
    const col=i%2?'#7e4230':'#3e5351';
    block(15,16,w-29,6,col);word(['BAL','OPÉRA','THÉÂTRE','FOIRE'][i%4],w/2,84,col,64,w-50);
    block(15,95,w-29,3,col);
    for(let j=0;j<11;j++){
      const ww=(.58+rand()*.3)*w;
      block((w-ww)/2,109+j*14,ww,j%4===0?8:4,col);
    }
    c.restore();
  }
  wash(2048,1024,15500);
  const backing=material('Old buff and faded celadon bills',0xf1e4c9,0,.91,paperTexture(c));
  mesh(new THREE.CylinderGeometry(.69,.69,2.22,96,1,true),backing,0,1.62);
  function sheet(i,x,y,w,h,angle,layer,tear){
    const g=new THREE.PlaneGeometry(w,h,26,15);
    const p=g.attributes.position,uv=g.attributes.uv;
    for(let j=0;j<p.count;j++){
      const u=uv.getX(j),v=uv.getY(j);
      const curled=Math.max(0,1-(1-u)*7-v*9);
      const a=p.getX(j)-(u===1?rand()*.005:0)+Math.sin(v*7)*.002;
      const b=p.getY(j)+(v===0?rand()*.014+tear*Math.max(0,1-21*Math.abs(u-.225)):0);
      const r=.694+layer*.003+.032*curled*curled+.0005*Math.sin(u*21+v*5);
      const theta=.43+(x+Math.cos(angle)*a-Math.sin(angle)*b)/.69;
      p.setXYZ(j,r*Math.sin(theta),y+Math.sin(angle)*a+Math.cos(angle)*b,r*Math.cos(theta));
      uv.setXY(j,(i%3+.003+.994*u)/3, (1-Math.floor(i/3)+.003+.994*v)/2);
    }
    p.needsUpdate=true;uv.needsUpdate=true;g.computeVertexNormals();mesh(g,posters);
  }
  sheet(3,1.745,1.62,1.13,1.702,-.04,1,.063);
  sheet(4,-1.788,1.866,.843,1.277,.032,2,.046);
  sheet(2,-.988,1.685,.808,1.245,.072,3,.088);
  sheet(1,.777,1.364,.81,1.181,-.058,3,.071);
  sheet(5,-.183,.809,1.023,.465,-.031,4,.036);
  sheet(0,-.096,1.843,1.061,1.54,.025,5,.027);

  // Brass-beaded drum, egg-and-dart frieze and a rolled sheet-copper cap.
  turn(iron,[[0,2.671],[.726,2.671],[.761,2.693],[.761,2.735],[.73,2.758],[.725,2.926],[.793,2.96],[.852,2.991],[.864,3.016],[.864,3.073],[.845,3.085],[0,3.085]]);
  bead(brass,2.688,.748,.012);bead(edge,2.759,.736,.014);
  bead(bronze,2.918,.734,.011);bead(edge,2.983,.838,.015);bead(brass,3.052,.863,.013);
  for(let j=0;j<20;j++){
    const a=tau*j/20;
    stamp(brass,a,.732,2.844,.031,.055,.016);
    stamp(edge,a+.084,.728,2.841,.019,.06,.012,-.82);
    stamp(edge,a-.084,.728,2.841,.019,.06,.012,.82);
    stamp(brass,a,.866,3.019,.011,.011,.009);
  }
  const roof=[[.847,3.08],[.864,3.1],[.841,3.12],[.754,3.143],[.687,3.18],[.613,3.248],[.53,3.321],[.411,3.388],[.292,3.43],[.125,3.465],[0,3.469]];
  turn(copper,roof);bead(seam,3.096,.858,.015);
  for(let i=0;i<12;i++){
    const a=tau*i/12,points=roof.slice(2,-1).map(([r,y])=>new THREE.Vector3(r*Math.sin(a),y+.004,r*Math.cos(a)));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),14,.011,5,false),seam);
  }
  turn(iron,[[.152,3.45],[.16,3.474],[.126,3.507],[.092,3.525],[.064,3.551],[.063,3.605],[.087,3.625],[.029,3.69],[0,3.69]],32);
  bead(brass,3.507,.123,.009);
  mesh(new THREE.SphereGeometry(.081,20,12),brass,0,3.7).scale.y=1.32;
  turn(bronze,[[.033,3.79],[.042,3.81],[.018,3.837],[0,3.897]],20);
  return group;
}
