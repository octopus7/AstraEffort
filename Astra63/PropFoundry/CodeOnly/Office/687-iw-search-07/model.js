import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 13 x 18 centimetre silver-gelatin glass negative, emulsion facing up.
export const view = [.205,1,.443];

// The exposure is painted directly in reversed values. The water reflects
// the same harbour, sliced into small displaced reflections before developing.
function exposure() {
  if(typeof document==='undefined')return null;
  const plate=document.createElement('canvas');
  plate.width=1440;plate.height=1040;
  const c=plate.getContext('2d',{willReadFrequently:true});
  c.scale(1.6,1.6);
  let seed=4687;
  const rnd=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const tone=n=>'rgb('+n+','+n+','+n+')';
  function rect(x,y,w,h,v){ c.fillStyle=tone(v);c.fillRect(x,y,w,h); }
  function line(x,y,X,Y,v,w=1){
    c.strokeStyle=tone(v);c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function poly(v,pts) {
    c.beginPath();for(const p of pts)c.lineTo(...p);
    c.closePath();c.fillStyle=tone(v);c.fill();
  }
  function oval(x,y,w,h,v) {
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=tone(v);c.fill();
  }
  function ramp(y,Y,a,b) {
    const g=c.createLinearGradient(0,y,0,Y);g.addColorStop(0,tone(a));g.addColorStop(1,tone(b));return g;
  }
  // Early morning fog and the industrial shoreline.
  c.fillStyle=ramp(0,423,9,93);c.fillRect(0,0,900,440);
  for(let i=0;i<300;i++){
    c.globalAlpha=rnd()*.042;
    oval(rnd()*900,70+rnd()*302,10+rnd()*121,2+rnd()*17,rnd()>.65?0:92);
  }
  c.globalAlpha=1;
  for(let j=0;j<2;j++) {
    const v=j?141:111;
    for(let i=0;i<33;i++) {
      const x=i*30+rnd()*13, y=323+24*j+rnd()*40,w=37+rnd()*52;
      rect(x,y,w,422-y,v+rnd()*16);
      poly(v+14,[[x-2,y],[x+w*.5,y-rnd()*21],[x+w+3,y]]);
      if(rnd()>.55) {
        const h=17+rnd()**2*110;
        poly(v+8,[[x+2,y],[x+5,y-h],[x+12,y-h],[x+16,y]]);
        rect(x+4,y-h-3,10,4,v+18);
      }
      for(let k=0;k<7;k++)rect(x+5+k*11,y+9,4,7,v-37);
    }
  }
  function crane(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    for(const a of [-1,1]){
      line(a*16,0,a*9,-85,177,4);line(a*12,-48,-a*16,0,166,3);
    }
    rect(-17,-93,34,17,172);rect(-10,-115,21,21,161);
    line(0,-111,10,-161,184,3);line(10,-161,83,-152,186,1.6);
    line(10,-161,-26,-97,188,1.5);line(-26,-97,84,-157,186,5);
    line(84,-157,84,-89,203,1.2);
    c.restore();
  }
  crane(56,405,.84);crane(855,411,1);
  rect(0,403,900,22,135);
  // Smoke lit from behind the stack, growing softer as it spreads downwind.
  for(let j=0;j<450;j++){
    const t=rnd(),r=6+rnd()*22+t*39;
    c.globalAlpha=(1-t)*.119;
    oval(525+345*t+(rnd()-.5)*57,181-75*Math.sqrt(t)-42*t+(rnd()-.5)*59,r,r*.91,80+rnd()*83);
  }
  c.globalAlpha=1;
  // Riveted coastal packet at anchor. The forward stay and bow run to the left.
  const hull=[[111,351],[242,373],[414,382],[660,377],[777,363],[756,414],[711,442],[655,447],[205,447],[161,433]];
  poly(216,hull);
  c.save();c.beginPath();for(const p of hull)c.lineTo(...p);c.closePath();c.clip();
  c.fillStyle=ramp(364,444,247,169);c.fillRect(105,349,695,108);
  for(let i=0;i<34;i++){
    c.globalAlpha=.28;rect(114+i*21,356,1.3,93,152);
    rect(126+i*21,383,3+rnd()*9,15+rnd()*44,225);
  }
  c.globalAlpha=1;
  for(let i=0;i<24;i++){
    const x=130+i*28,y=406-((x-446)/350)**2*20;
    oval(x,y,3.8,4.3,88);oval(x,y,2.5,3,44);
  }
  line(109,436,758,436,104,5);
  c.restore();
  poly(109,[[118,357],[231,378],[451,388],[632,383],[777,370],[774,376],[641,390],[454,394],[226,384]]);
  poly(169,[[164,381],[218,388],[205,422],[185,411]]);
  oval(179,383,6,6,61);line(179,382,38,445,204,2);
  // Upper decks, shadowed windows and open railings.
  function railing(x,y,w,h){
    line(x,y,x+w,y,215,2);
    line(x,y+h*.5,x+w,y+h*.5,195,.86);
    for(let i=0;i<=w/14;i++)line(x+i*14,y,x+i*14,y+h,212,1.52);
  }
  function cabin(x,y,w,h,n) {
    rect(x,y,w,h,75);rect(x+4,y+3,w-4,5,32);
    for(let i=0;i<n;i++){
      const a=x+7+(w-11)/n*i;
      rect(a,y+8,w/n*.62,h*.5,180);
      rect(a+2,y+9,w/n*.27,h*.45,216);
    }
    rect(x-9,y-1,w+18,5,177);
    rect(x-11,y+4,w+22,3,99);
    rect(x-4,y+h-1,w+8,3,197);
  }
  cabin(286,332,382,47,19);
  cabin(354,295,212,37,11);
  cabin(364,261,87,34,5);
  railing(361,245,93,15);railing(281,317,73,16);railing(563,314,118,17);
  railing(210,353,82,21);railing(663,351,89,19);
  for(const x of [353,384,423,454,532,570,601])rect(x,332,3,48,209);
  // Funnel, engine casing, vents and slung clinker lifeboat.
  poly(198,[[468,297],[494,168],[552,168],[525,297]]);
  poly(126,[[471,295],[495,171],[514,171],[490,295]]);
  poly(227,[[489,189],[493,166],[552,166],[548,189]]);
  poly(58,[[483,225],[486,211],[543,211],[540,225]]);
  line(493,168,553,168,240,4);
  for(const x of [330,577,610]){
    rect(x,279,8,54,157);oval(x+3,279,8,9,156);oval(x-1,279,4,8,220);
  }
  for(const x of [564,675]){
    line(x,321,x+7,274,222,4);line(x+7,275,x+20,276,222,3);
    line(x+20,277,x+20,309,209,1);
  }
  poly(101,[[554,293],[694,293],[677,313],[589,313]]);
  line(555,294,694,294,207,2.6);line(570,300,687,300,160,1.5);
  // Fine stays, signal flag and the bowsprit.
  for(const [x,y,l,r] of [[261,107,104,475],[699,158,516,773]]) {
    line(x,y,x-7,375,211,4);
    line(x-4,y+57,x-4,376,123,1.22);
    line(x-42,y+58,x+47,y+58,190,3);
    line(x,y+6,l,361,229,1.3);line(x,y+5,r,364,208,1.3);
    line(x,y+10,x+45,y+58,191,1.2);line(x,y+10,x-42,y+58,222,1.2);
    line(x-40,y+58,x-48,364,210,.86);line(x+45,y+58,x+39,360,205,.85);
    line(x-32,361,x-4,y+63,215,1.22);line(x+33,361,x-4,y+63,231,1.22);
    rect(x-12,y+72,21,8,171);
  }
  poly(188,[[261,108],[283,112],[302,109],[319,115],[314,135],[293,131],[279,135],[261,128]]);
  line(99,345,176,363,209,4);
  // Reflected silhouette and a broken band of silver ripples.
  c.fillStyle=ramp(445,650,83,19);c.fillRect(0,445,900,205);
  for(let i=0;i<201;i++){
    const y=445+i, offset=(rnd()-.5)*(i*.335+10);
    c.globalAlpha=rnd()*.44+.32;
    c.drawImage(plate,0,(442-i)*1.6,1440,1.9,offset,y,900,1.25);
  }
  for(let i=0;i<2400;i++){
    c.globalAlpha=.1+rnd()*.62;
    const x=rnd()*900,y=420+rnd()*230;
    if(y<446&&x>165&&x<740)continue;
    rect(x,y,3+rnd()**3*70,.45+rnd()*1.5,rnd()>.54?34:173);
  }
  c.globalAlpha=1;
  // A thin crescent of chemical tarnish and a handwritten plate number.
  for(let i=0;i<84;i++) {
    const x=rnd()*900,y=rnd()*650;
    c.globalAlpha=.17+rnd()*.32;
    line(x,y,x+.66+rnd()*2,y+5+rnd()**4*101,rnd()>.32?205:13,.18+rnd()*.67);
  }
  c.globalAlpha=.82;
  c.save();c.translate(754,579);c.rotate(-.12);
  for(const [x,y,X,Y] of [[0,21,7,1],[7,1,14,22],[14,22,22,0],[44,3,31,17],[31,17,50,17],[46,8,42,26],[55,3,72,3],[72,3,55,28]])line(x,y,X,Y,213,2.1);
  oval(25,5,3.2,3.2,201);oval(25,5,1.5,1.5,46);c.restore();
  const pixels=c.getImageData(0,0,1440,1040),p=pixels.data;
  for(let y=0,i=0;y<1040;y++)for(let x=0;x<1440;x++,i+=4) {
    const dx=Math.min(x,1439-x),dy=Math.min(y,1039-y);
    const d=Math.min(dx,dy)-31+2*Math.sin((dx>dy?x:y)*.073)+rnd()*4
      -Math.max(0,83-Math.hypot(dx,dy))*.8;
    if(d<=0){p[i+3]=0;continue;}
    const mirroring=Math.max(0,1-d/(22+Math.sin(x*.02)*10+Math.sin(y*.04)*9));
    const vignette=Math.hypot(x/720-1,y/520-1);
    const value=p[i]*.899+8+(rnd()-.5)*18+vignette**3*18+(rnd()>.998?80:0);
    const a=mirroring*(.65+rnd()*.27);
    const slant=x+.55*y;
    const glint=(slant<426?21*(slant/426)**3:0)+(slant>445&&slant<468?7:0)
      +(slant>1748?14*(1-(slant-1748)/280):0);
    p[i]=value*.89+3+a*67+glint;
    p[i+1]=value*.966+14+a*47+glint*1.13;
    p[i+2]=value*.982+24+a*21+glint*1.28;
    p[i+3]=245;
  }
  c.putImageData(pixels,0,0);
  const img=new THREE.CanvasTexture(plate);
  img.colorSpace=THREE.SRGBColorSpace;img.anisotropy=8;
  return img;
}
export function createProp(){
  const root=new THREE.Group();
  root.name='Harbour steamer glass dry plate';
  const plate=new THREE.Group();plate.name='Glass negative';root.add(plate);
  const glass=new THREE.MeshStandardMaterial({name:'Green edge soda lime glass',color:0x35646a,metalness:.28,roughness:.18,transparent:true,opacity:.56});
  const silver=new THREE.MeshStandardMaterial({name:'Silver gelatin emulsion',color:0xe3e6eb,map:exposure(),alphaTest:.39,roughness:.49,metalness:.22,side:THREE.DoubleSide});
  const edge=new THREE.MeshStandardMaterial({name:'Polished glass arris',color:0xf0faf3,roughness:.19,metalness:.28});
  function add(g,m,name,x,y,z){
    const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);mesh.name=name;
    plate.add(mesh);return mesh;
  }
  add(new RoundedBoxGeometry(.18,.0024,.13,2,.00048),glass,'Clear glass substrate',0,.0012,0);
  add(new THREE.PlaneGeometry(.179,.129),silver,'Light-sensitive side',0,.002415,0).rotation.x=-Math.PI/2;
  const pieces=[];
  for(const a of [-1,1]){
    pieces.push(new THREE.BoxGeometry(.1789,.00033,.00025).translate(0,.00219,a*.0646));
    pieces.push(new THREE.BoxGeometry(.00025,.00033,.12914).translate(a*.0896,.00219,0));
    pieces.push(new THREE.BoxGeometry(.0291,.00012,.00052).translate(a*.055,.00237,a*.06429));
    pieces.push(new THREE.BoxGeometry(.00053,.00014,.0152).translate(a*.08929,.00236,a*.034));
  }
  add(mergeGeometries(pieces),edge,'Glazed edge highlights',0,0,0);
  return root;
}
