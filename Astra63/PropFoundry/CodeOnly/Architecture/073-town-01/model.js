import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Three two-up, two-down workers' houses. Street to +Z, 4.16 m between party walls.
export const view = [.47, .37, 1];

export function createProp() {
  const row = new T.Group(), batches = new Map(), pi = Math.PI;
  let seed = 53819;
  const dice = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const paint = (name,color,roughness=.78,metalness=.0,map=null) =>
    new T.MeshStandardMaterial({name,color,roughness,metalness,map});
  function canvas(w,h,draw) {
    if(typeof document==='undefined') return null;
    const sheet=document.createElement('canvas');
    sheet.width=w; sheet.height=h;
    draw(sheet.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(sheet);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4;
    return tex;
  }
  // Hand-struck clay. Shaded beds and irregular arrises keep the bond readable at a distance.
  const masonry=canvas(1536,768,(c,w,h)=>{
    c.fillStyle='#af8972'; c.fillRect(0,0,w,h);
    const clays=['#ad5842','#a74f37','#a94e39','#b85a3b','#bd674c','#a84b31','#954634','#b25741','#af563f','#ba5f46','#984b39'];
    for(let j=0;j<16;j++) for(let i=0;i<16;i++) {
      const d=clays[Math.floor(dice()*clays.length)], k=dice()*.8;
      const flecks=Array.from({length:22},()=>[dice()*88,dice()*36,dice()*6,dice()*4]);
      for(const shift of [0,-w]){
        const x=(i+(j%2)*.5)*96+shift,y=j*48;
        if(x < -96)continue;
        c.fillStyle='#784334'; c.fillRect(x+1,y+1,94,45);
        c.fillStyle=d; c.fillRect(x+3,y+2,91,42);
        c.fillStyle='#ffb77e66'; c.fillRect(x+4,y+2,88,1.5+k);
        c.fillStyle='#752a2330'; c.fillRect(x+3,y+41,91,3);
        for(const [a,b,p,q] of flecks){
          c.fillStyle=p>3?'#ebac821f':'#411c202e'; c.fillRect(x+4+a,y+5+b,p,q);
        }
      }
    }
  });
  const brick=paint('Burnt red common brick',masonry?0xffffff:0xa9543d,.91,0,masonry);
  const pane=(warm,shade,drawn)=>canvas(256,320,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#162f3d');g.addColorStop(.39,shade);g.addColorStop(.6,'#364e56');g.addColorStop(1,'#223235');
    c.fillStyle=g; c.fillRect(0,0,w,h);
    if(warm)for(let t=0;t<2;t++){
      c.save();if(t){c.translate(w,0);c.scale(-1,1)}
      const fold=c.createLinearGradient(0,0,95,0);
      ['#785944','#b99773','#9d7255','#c1a481','#976c50','#ccb08a'].forEach((v,i)=>fold.addColorStop(i/5,v));
      c.fillStyle=fold;c.beginPath();c.moveTo(0,0);c.lineTo(104,0);
      c.quadraticCurveTo(110,133,42,211);c.lineTo(78,320);c.lineTo(0,320);c.fill();
      c.restore();
    }
    if(drawn) {
      c.fillStyle='#b29d79'; c.fillRect(0,0,w,drawn);c.fillStyle='#e0c99b';c.fillRect(0,drawn,256,6);
    }
    for(const [x,r] of [[-15,49],[44,11],[202,25]]){
      c.fillStyle='#c7e8e828';c.beginPath();c.moveTo(x,0);c.lineTo(x+r,0);c.lineTo(x+r-179,h);c.lineTo(x-179,h);c.fill();
    }
  });
  const glasses=[[true,'#55777e',0],[false,'#607e88',75],[false,'#426c75',0],[true,'#47707a',44]].map(([w,c,n],i)=>{
    const t=pane(w,c,n);return paint(['Drawn calico curtains','Lowered linen shade','Old blue window glass','Tied cottage curtains'][i],t?0xffffff:0x4f7277,.32,.13,t);
  });
  const buff=paint('Honey sandstone',0xd9b88e), cream=paint('Lead white joinery',0xf5dbb0,.56),
    sand=paint('Buff cut brick',0xc68f65), sill=paint('Portland stone',0xcbb79d),
    base=paint('Weathered stone plinth',0x766e68), foot=paint('Street step stone',0x988c7d),
    shadow=paint('Deep, tarred reveals',0x242e32), metal=paint('Blue black rainwater iron',0x2d464b,.47,.43),
    lead=paint('Lead saddle flashing',0x728080,.64,.35), gold=paint('Rubbed yellow brass',0xd79c49,.36,.65),
    ridge=paint('Blue clay ridge',0x48525a), clay=paint('Hand thrown chimney pot',0xbd6341),
    hot=paint('Oxide edge tile',0x833f2b), coal=paint('Flue soot',0x252420), 
    foliage=[paint('Ivy in shade',0x305b3d),paint('Geranium leaf',0x668344),paint('New growth',0x91a457)],
    blooms=[paint('Scarlet geranium',0xce4930),paint('Late marigold',0xf4b148)];
  const panels=[['Spruce green',0x24584e,0x356f60],['Red oxide',0x843e31,0xa54934],['Bottle blue',0x205261,0x33717a]]
    .map(([name,d,l])=>[paint(name+' woodwork',d,.52),paint(name+' raised panels',l,.54)]);
  const slates=[0x455365,0x424f61,0x4c5c6c,0x505e70,0x455968,0x48596d,0x3d4e5c]
    .map((v,i)=>paint('Welsh slate '+(i+1),v,.69));
  // Keep the shape stream independent of whether a canvas is available.
  seed=2347125819;
  let basis=new T.Matrix4();
  const transform=(x,y,z,ax=0,ay=0,az=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(ax,ay,az,'YXZ')).setPosition(x,y,z);
  function local(x,y,z,rx,ry,fn) {
    const old=basis;basis=old.clone().multiply(transform(x,y,z,rx,ry));fn();basis=old;
  }
  function place(mat,geom,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    const g=geom.index ? geom.toNonIndexed() : geom;
    g.applyMatrix4(basis.clone().multiply(transform(x,y,z,rx,ry,rz)));
    if(mat===brick) {
      const {position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.55?p.getZ(i):p.getX(i))/4.16,p.getY(i)/1.84);
    }
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(g);
  }
  function block(m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0) {
    place(m,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
  }
  const drum=(m,x,y,z,r,h,rx=0,rz=0,n=12)=>place(m,new T.CylinderGeometry(r,r,h,n),x,y,z,rx,0,rz);
  function shape(m,points,depth,x,y,z,ry=0){
    const path=new T.Shape(points.map(v=>new T.Vector2(...v)));
    const g=new T.ExtrudeGeometry(path,{depth,bevelEnabled:false});
    place(m,g,x,y,z,0,ry);
  }
  const A=6.24,D=3.12,E=5.72,R=E+D*Math.tan(pi/6);
  shape(brick,[[-D,.36],[D,.36],[D,E],[0,R],[-D,E]],2*A,-A,0,0,pi/2);
  block(base,0,.2,0,2*A+.11,.4,2*D+.11,.025);
  block(foot,0,.425,0,2*A+.17,.095,2*D+.17,.018);
  block(hot,0,3.07,0,2*A+.085,.13,2*D+.085);
  block(sand,0,3.14,0,2*A+.135,.078,2*D+.135,.011);
  block(sand,0,5.55,0,2*A+.13,.115,2*D+.13);
  // Shallow segmental jack arches with a projecting central stone.
  function arch(x,y,w){
    const span=w+.34;
    const point=(j,top)=>{const a=(j-3.5)/3.5;return [a*(span/2+.051*top),.095*(1-a*a)+.173*top];};
    for(let i=0;i<7;i++){
      const k=i===3;
      shape(k?buff:i%2?sand:buff,[point(i+.024,k?-.25:0),point(i+.024,k?1.27:1),point(i+.976,k?1.27:1),point(i+.976,k?-.25:0)],k?.167:.126,x,y,-.01);
    }
  }
  function light(x,y,w,h,v,wide) {
    const k=y+h*.5;
    block(shadow,x,k,.014,w+.112,h+.1,.077);
    block(glasses[v],x,k,.059,w-.064,h-.078,.016);
    for(const side of [-1,1]) {
      block(cream,x+side*(w-.061)/2,k,.096,.068,h,.088);
      block(cream,x,k+side*(h-.068)/2,.097,w-.068,.073,.092);
    }
    block(cream,x,k+.015,.114,w-.06,.079,.104);
    for(const a of wide?[-1,1]:[0])block(cream,x+a*w*.156,k,.092,.033,h-.075,.047);
    block(cream,x,k+h*.237,.091,w-.083,.029,.049);
    block(sill,x,y-.058,.11,w+.34,.131,.293,.016);
    block(base,x,y-.143,.064,w+.17,.057,.153);
    arch(x,y+h+.022,w);
  }
  function entrance(x,house,back) {
    const [deep,face]=panels[house];
    const w=1.13;
    block(shadow,x,1.495,.041,w+.16,2.47,.115);
    block(deep,x,1.35,.111,.965,2.025,.057);
    for(const s of [-1,1]){
      block(buff,x+s*.567,1.525,.113,.122,2.386,.213,.014);
      block(cream,x+s*.495,1.525,.157,.065,2.383,.116);
      block(sill,x+s*.568,.55,.134,.166,.401,.218,.016);
      block(buff,x+s*.569,2.376,.153,.181,.113,.238,.011);
      for(const [y,h] of [[.803,.613],[1.805,.825]]){
        block(face,x+s*.213,y,.162,.351,h,.063,.015);
        block(deep,x+s*.213,y,.193,.273,h-.092,.025);
      }
    }
    block(cream,x,2.372,.104,1.068,.104,.172);
    block(glasses[2],x,2.546,.102,.956,.259,.051);
    for(const a of [-1,1])block(cream,x+a*.158,2.551,.148,.041,.271,.051);
    block(buff,x,2.703,.128,1.37,.105,.23,.016);
    arch(x,2.743,w+.086);
    block(gold,x,1.267,.17,.311,.102,.056,.008);
    block(shadow,x,1.267,.202,.244,.025,.018);
    drum(gold,x+.369,1.304,.217,.048,.087,pi/2,0,10);
    block(foot,x,.081,.372,1.61,.162,.82,.027);
    block(sill,x,.244,.278,1.39,.171,.573,.02);
    if(!back){
      for(const a of [-1,1])drum(metal,x+.785+a*.128,.194,.42,.022,.352,0,0,7);
      block(metal,x+.785,.328,.42,.3,.088,.036);
    }
  }
  function boxGarden(x,y,i){
    block(metal,x,y,.275,1.19,.196,.287,.021);
    block(lead,x,y+.085,.282,1.253,.059,.326,.012);
    block(coal,x,y+.113,.28,1.171,.033,.272);
    for(let j=0;j<24;j++) {
      const a=x-.512+dice()*1.024,b=y+.105+dice()*.134,z=.31+(dice()-.5)*.253;
      const leaf=new T.IcosahedronGeometry(.061+.058*dice(),0).scale(1,.89,1);
      place(foliage[j%3],leaf,a,b,z,dice(),dice(),dice());
      if(j%3===0)place(blooms[i],new T.IcosahedronGeometry(.062,0),a,b+.09,z+.044);
    }
  }
  function pipe(x) {
    drum(metal,x,2.795,.163,.062,5.04);
    for(const h of [.52,1.53,3.28,4.78,5.25]) {
      block(metal,x,h,.083,.19,.085,.145);
      drum(lead,x,h,.163,.082,.079);
    }
    drum(metal,x,5.4,.247,.065,.29,.76);
    drum(metal,x,5.56,.333,.079,.187);
    drum(metal,x,.229,.215,.068,.19,-.9);
    drum(shadow,x,.164,.296,.074,.045,-.9);
  }
  for(const side of [1,-1]) local(0,0,side*D,0,side===1?0:pi,()=>{
    const rear=side===-1;
    for(let i=0;i<3;i++) {
      const x=4.16*(i-1),hand=i===1?-1:1;
      const upstairs=rear?[1,3,2,1,0,1]:[2,0,3,2,1,0];
      for(const j of [-1,1])light(x+j*.96,3.612,rear?1.03:1.173,1.489,upstairs[2*i+(j+1)/2],false);
      entrance(x-.982*hand,rear?2-i:i,rear);
      light(x+.79*hand,rear?1.207:.947,rear?1.273:1.502,rear?1.457:1.717,(i+1+(rear?1:0))%4,true);
      if(!rear&&i!==1)boxGarden(x+.79*hand,.955,+!!i);
      if(rear)boxGarden(x-.96,3.596,i%2);
    }
    for(const x of [-6.076,-2.08,2.08,6.076])pipe(x);
    block(buff,0,5.626,.08,2*A+.275,.164,.265,.015);
    for(let j=-23;j<=23;j++)block(hot,j*.26,5.463,.032,.138,.12,.098);
    block(metal,0,5.677,.257,2*A+.398,.16,.144,.021);
    drum(metal,0,5.676,.342,.075,2*A+.415,0,pi/2);
    drum(lead,0,5.723,.386,.024,2*A+.453,0,pi/2,8);
  });
  // Gable wall: attic ventilator, stair windows, iron tie plates.
  for(const side of [1,-1])local(A*side,0,0,0,side*pi/2,()=>{
    for(const h of [1.181,3.752])light(1.56*side,h,.872,1.323,h>2?1:3,false);
    for(const x of [-2.89,2.89])for(const h of [2.86,5.25]){
      block(metal,x,h,.052,.229,.229,.041,0,0,0,pi/4);
      drum(lead,x,h,.084,.049,.039,pi/2,0,6);
    }
    drum(hot,0,6.287,.033,.523,.085,pi/2,0,24);
    drum(buff,0,6.287,.094,.456,.113,pi/2,0,24);
    drum(shadow,0,6.287,.16,.349,.049,pi/2,0,24);
    for(let i=-2;i<=2;i++)block(metal,0,6.29+i*.114,.193,2*Math.sqrt(.117-(i*.114)**2),.062,.058,.0,.22);
    for(const x of [-1,1])block(sand,x*1.54,6.483,.043,3.565,.093,.129,0,0,0,-x*pi/6);
  });
  // Overlapping cropped slates, with separate cast edge and a sheltered lead lining.
  const ext=3.409,run=ext/Math.cos(pi/6);
  for(const sign of [1,-1])local(0,R,0,pi/6,sign===1?0:pi,()=>{
    block(shadow,0,.04,run/2,2*A+.342,.149,run);
    for(let i=0;i<13;i++) {
      const count=36,step=(A*2+.334)/count;
      for(let j=0;j<count+(i%2);j++) {
        const l=Math.max(0,j-.5*(i%2)), r=Math.min(count,j+1-.5*(i%2));
        const x=(l+r-count)*step/2, z=(i+.5)*run/13, m=slates[(dice()*slates.length)|0];
        block(m,x,.121+.005*dice(),z,(r-l)*step-.009,.048,run/13+.028,0,-.094);
      }
    }
    for(const x of [-A-.117,A+.117]){
      block(cream,x,.018,run*.5,.134,.222,run,.016);
      block(ridge,x,.169,run*.5,.206,.099,run,.017);
    }
    for(const x of [-2.08,2.08])block(lead,x,.151,run*.5,.105,.04,run);
  });
  drum(ridge,0,R+.159,0,.172,2*A+.463,0,pi/2,16);
  for(let n=-12;n<=12;n++)drum(lead,n*.52,R+.16,0,.176,.022,0,pi/2,12);
  function flue(x,z,w) {
    block(lead,x,R-.158,z,w+.19,.599,.971,.022);
    block(brick,x,R+.312,z,w,1.706,.781);
    block(hot,x,R+.803,z,w+.055,.119,.836,.018);
    block(sand,x,R+.996,z,w+.118,.113,.881,.014);
    block(hot,x,R+1.125,z,w+.205,.171,.967,.027);
    block(foot,x,R+1.228,z,w+.236,.082,1.002,.017);
    for(const a of [-1,1]) {
      const pot=new T.LatheGeometry([[.177,0],[.18,.093],[.139,.135],[.121,.46],[.158,.468],[.159,.542],[.115,.542],[.108,.422],[.104,.36]].map(p=>new T.Vector2(...p)),14);
      const px=x+a*w*.248, height=x>5?.88:x<0&&x>-3?1.16:1;
      pot.scale(1,height,1);
      place(clay,pot,px,R+1.255,z);
      drum(coal,px,R+1.255+.375*height,z,.107,.014);
      drum(hot,px,R+1.255+.14*height,z,.151,.039);
    }
  }
  flue(-5.69,.025,.95);flue(-1.99,-.126,1.09);flue(2.154,.022,1.069);flue(5.69,-.05,.95);
  for(const [material,parts] of batches) {
    const mesh=new T.Mesh(mergeGeometries(parts),material);mesh.name=material.name;row.add(mesh);
  }
  row.name='Three adjoining dockworkers’ cottages';
  return row;
}
