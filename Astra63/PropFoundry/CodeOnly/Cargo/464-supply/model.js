import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const v = (x,y,z) => new THREE.Vector3(x,y,z);
const X = v(1,0,0), Y = v(0,1,0), Z = v(0,0,1);
const tau = 2*Math.PI;
const mix = (a,b,t) => a + (b-a)*t;
const samples = (n, fn) => Array.from({ length:n+1 }, (_,i) => fn(i/n,i));
function randomStream(seed) {
  return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
}

// Long, tapered brush marks, growth lines and occasional closed knots in the timber.
function timber() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const w = canvas.width = 1024, h = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const rand = randomStream(805);
  ctx.fillStyle = '#ebdfcc';
  ctx.fillRect(0,0,w,h);
  const marks = [[198,59,35,11],[681,186,48,13],[838,86,24,7],[368,223,29,8]];
  function wave(x,y) {
    let f = 3*Math.sin(.019*x+y*.085)+2*Math.sin(.035*x-y*.025);
    for (const [cx,cy,a,b] of marks) {
      const dy = (y-cy)/b, dx = (x-cx)/a;
      f += b*dy*1.8*Math.exp(-.68*(dx*dx+dy*dy));
    }
    return f;
  }
  function streak(x,y,l,r,ink) {
    ctx.fillStyle = ink; ctx.beginPath();
    const n = Math.ceil(l/9)+3, phase = 6*rand();
    for (const side of [-1,1]) for (let i=0;i<=n;i++) {
      const t = side<0 ? i/n : 1-i/n;
      const u = x+l*t;
      const d = Math.sin(Math.PI*t)**.64*(.9+.12*Math.sin(.21*u+phase));
      ctx.lineTo(u,y+wave(u,y)+d*r*side);
    }
    ctx.closePath(); ctx.fill();
  }
  for (let i=0;i<145;i++) {
    streak(-200+rand()*1200,rand()*h,140+rand()*740,1+rand()**3*9,
      i%2 ? 'rgba(255,251,218,.19)' : 'rgba(79,45,31,.10)');
  }
  for (const [cx,cy,a,b] of marks) {
    for(let i=5;i>0;i--) {
      ctx.beginPath();
      ctx.ellipse(cx,cy,a*.16*i,b*.16*i,-.05,0,tau);
      ctx.fillStyle = i%2 ? 'rgba(69,31,20,.35)' : 'rgba(246,225,176,.35)';
      ctx.fill();
    }
  }
  for(let i=0;i<515;i++){
    streak(rand()*1190-140,rand()*h,10+rand()**2*250,.3+rand()**3*1.7,
      i%3 ? 'rgba(64,26,13,.23)' : 'rgba(255,240,206,.46)');
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function workshop(seed) {
  const rand = randomStream(seed), bins = new Map();
  function mat(name,color,roughness=.77,metalness=0,map=null) {
    return new THREE.MeshStandardMaterial({ name,color,roughness,metalness,map,vertexColors:true });
  }
  function add(g,m,shade=1) {
    if(!g.attributes.color) {
      const colors = new Float32Array(g.attributes.position.count*3).fill(shade);
      g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    }
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(g);
  }
  function finish(name) {
    const group = new THREE.Group();
    group.name = name;
    for (const [m,parts] of bins) {
      const mesh = new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name = m.name;
      group.add(mesh);
    }
    return group;
  }
  // Closed lofts with independent face strips, smooth along the length and crisp at the bevels.
  function loft(m,frames,shape,{shade=1,wrap=1,band=.34,light=()=>1}={}) {
    const g = new THREE.BufferGeometry();
    const p=[],uv=[],tint=[],idx=[];
    const n=shape.length, end=frames.length-1;
    const start = rand()*(1-wrap), v0 = rand()*(1-band);
    const distances = frames.map(([c],i) => i ? c.distanceTo(frames[i-1][0]) : 0);
    for(let i=1;i<=end;i++) distances[i] += distances[i-1];
    const rings = frames.map(([c,u,b])=>shape.map(([a,d])=>c.clone().addScaledVector(u,a).addScaledVector(b,d)));
    const flip = frames[0][1].clone().cross(frames[0][2]).dot(frames[1][0].clone().sub(frames[0][0]))<0;
    function vert(pt,u,b,s){
      p.push(pt.x,pt.y,pt.z); uv.push(u,b); tint.push(s,s,s);
    }
    function face(a,b,c){ if(flip) idx.push(a,c,b); else idx.push(a,b,c); }
    for(let j=0;j<n;j++) {
      const k=(j+1)%n, base=p.length/3;
      const axis = Math.abs(shape[j][0]-shape[k][0])>Math.abs(shape[j][1]-shape[k][1]) ? 0 : 1;
      for(let i=0;i<=end;i++){
        for(const q of [j,k]){
          const t=distances[i]/distances[end];
          vert(rings[i][q],start+t*wrap,v0+band*(shape[q][axis]+1)/2,
            shade*(frames[i][3]??1)*light(t,shape[q],j));
        }
        const b=base+2*i;
        if(i<end) {face(b,b+1,b+2); face(b+1,b+3,b+2);}
      }
    }
    for(const i of [0,end]){
      const b=p.length/3;
      for(let j=0;j<n;j++){
        vert(rings[i][j],.5+shape[j][0]*.05,.5+shape[j][1]*.1,.69*shade);
      }
      for(let j=1;j<n-1;j++) i===end ? face(b,b+j,b+j+1) : face(b,b+j+1,b+j);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    g.setIndex(idx); g.computeVertexNormals(); add(g,m);
  }
  function rect(a=.14,b=.14) {
    return [[-1+a,-1],[1-a,-1],[1,-1+b],[1,1-b],[1-a,1],[-1+a,1],[-1,1-b],[-1,-1+b]];
  }
  function beam(m,a,b,width,depth,axis=Z,bevel=.008,options={}) {
    const dir=b.clone().sub(a), length=dir.length(); dir.normalize();
    const u=axis.clone().addScaledVector(dir,-dir.dot(axis)).normalize();
    const cross=dir.clone().cross(u);
    const r=Math.min(bevel,width*.32,depth*.32,length*.2);
    const frames=[0,r,length-r,length].map((d,i)=>{
      const f=i===0||i===3 ? r*.8 : 0;
      return [a.clone().addScaledVector(dir,d),u.clone().multiplyScalar(width/2-f),cross.clone().multiplyScalar(depth/2-f),f ? .84 : 1];
    });
    loft(m,frames,rect(2*r/width,2*r/depth),options);
  }
  function turned(m,a,b,profile,sides=10,opts={}) {
    const dir=b.clone().sub(a).normalize();
    const u=dir.clone().cross(Math.abs(dir.y)<.97 ? Y : Z).normalize(), cross=dir.clone().cross(u);
    const frames=profile.map(([t,r,s])=>[a.clone().lerp(b,t),u.clone().multiplyScalar(r),cross.clone().multiplyScalar(r),s]);
    loft(m,frames,Array.from({length:sides},(_,i)=>[Math.cos(i*tau/sides),Math.sin(i*tau/sides)]),opts);
  }
  function tube(m,path,radius,steps,sides=7,shade=1) {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),steps,radius,sides,false);
    add(g,m,shade);
  }
  return {rand,mat,loft,rect,beam,turned,tube,finish,add};
}

// 전령의 새장 · travel cage for a courier pigeon. Pivot under the tray,
// with the hinged wicket and the sealed dispatch facing positive Z.
export const view = [.395,.397,1];

export function createProp() {
  const {rand,mat,loft,rect,beam,turned,tube,finish,add}=workshop(464);
  const wood=timber();
  const walnut=mat('Oil-rubbed walnut',0x975634,.59,0,wood);
  const beech=mat('Pale beech perch and removable tray',0xd29a65,.75,0,wood);
  const blue=mat('Weathered petrol blue lacquer',0x20656b,.43,.12);
  const rail=mat('Blackened bronze cage wire',0x56626a,.46,.62);
  const copper=mat('Spun brown copper',0xa95f36,.45,.66);
  const gold=mat('Brushed honey brass',0xd59b49,.4,.66);
  const trim=mat('Burnished brass rims',0xf0bd68,.32,.7);
  const leather=mat('Chestnut hide hand grip',0x713628,.71);
  const paper=mat('Cream linen dispatch',0xefce99,.88);
  const shadow=mat('Folds of the sealed letter',0xc08c55,.9);
  const wax=mat('Oxblood sealing wax',0xc62e22,.52);
  const line=mat('Flax retaining cord',0xba864e,.88);
  const radial=(a,y,r)=>v(r*Math.sin(a),y,r*Math.cos(a));
  const outward=a=>radial(a,0,1), across=a=>v(Math.cos(a),0,-Math.sin(a));
  const count=28, pitch=tau/count;
  function revolve(m,profile,n=48,shift=null,shade=1){
    const g=new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),n);
    if(shift)g.translate(...shift.toArray());
    const tints=[];
    for(let i=0;i<=n;i++){
      for(const [x,y,k] of profile){
        const s=shade*(k??1)*(.972+.028*Math.cos(i*tau*7/n));
        tints.push(s,s,s);
      }
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
    add(g,m);
  }
  function rim(m,r,y,h,w,b=.002) {
    const a=r-w,d=y-h/2,u=y+h/2;
    revolve(m,[[r,d+b,.81],[r,u-b,1.04],[r-b,u,1.11],[a+b,u],[a,u-b],[a,d+b,.8],[a+b,d,.66],[r-b,d,.74],[r,d+b,.81]]);
  }
  function ring(m,r,y,w,offset=v(0,0,0),n=48){
    const g=new THREE.TorusGeometry(r,w,6,n);
    g.rotateX(-Math.PI/2);g.translate(offset.x,y+offset.y,offset.z);add(g,m);
  }
  function tack(m,p,axis,r=.007,depth=.005){
    turned(m,p.clone().addScaledVector(axis,-depth*.46),p.clone().addScaledVector(axis,depth),
      [[0,r],[.44,r],[.85,r*.79],[1,r*.45]],8,{shade:.88+.2*rand()});
  }
  // Turned feet and a stepped wooden tray with a blue enamel retaining lip.
  for(let i=0;i<4;i++) {
    const q=radial(tau*(i+.5)/4,0,.234);
    turned(walnut,q,q.clone().add(v(0,.062,0)),
      [[0,.028],[.08,.032],[.18,.032],[.32,.026],[.67,.034],[.81,.034],[1,.026]],12,{wrap:.34});
    turned(gold,q.clone().add(v(0,.008,0)),q.clone().add(v(0,.016,0)),[[0,.033],[1,.033]],12);
  }
  turned(walnut,v(0,.043,0),v(0,.093,0),[[0,.288],[.077,.304],[.23,.312],[.41,.312],[.49,.306],[1,.297]],48);
  turned(beech,v(0,.086,0),v(0,.099,0),[[0,.279],[1,.279]],48,{band:1,shade:.78});
  rim(blue,.31,.094,.054,.037,.004);
  rim(gold,.314,.075,.014,.013);
  ring(trim,.308,.118,.0052);
  rim(walnut,.302,.129,.023,.032,.003);
  ring(gold,.299,.138,.0047);
  // Seven heavy meridians support finer rods. Their sections follow the roof curve.
  const section=n=>Array.from({length:n},(_,j)=>[Math.cos(tau*j/n),Math.sin(tau*j/n)]);
  const spring=.474, high=.216, radius=.286;
  const archSide=.294, archRise=.122;
  const archY=t=>archSide+archRise*Math.sqrt(Math.max(0,1-t*t));
  for(let i=-13;i<=14;i++) {
    const a=i*pitch, structural=(i+2)%4===0, door=Math.abs(i)<2;
    const thick=structural?.0076:.00475;
    const u=across(a).multiplyScalar(thick);
    const low=door?archY(i/2):.127;
    const frames=[[radial(a,low,door?.291:radius),u,radial(a,0,thick),.75],
      [radial(a,spring,radius),u,radial(a,0,thick)]];
    for(let j=1;j<=11;j++){
      const theta=1.32*j/11;
      const pt=radial(a,spring+high*Math.sin(theta),radius*Math.cos(theta));
      const normal=radial(a,radius*Math.sin(theta),high*Math.cos(theta)).normalize();
      frames.push([pt,u,normal.multiplyScalar(thick),1+.07*Math.sin(theta*3)]);
    }
    loft(structural?gold:rail,frames,section(structural?8:6),{shade:.89+.22*rand()});
    if(structural) {
      for(const base of [.135,.441]) {
        turned(gold,radial(a,base,radius),radial(a,base+.03,radius),[[0,.012],[.17,.014],[.74,.0115],[1,.01]],10);
      }
      for (const y of [.096,.472]){
        const r=y>.2?.303:.313;
        const p=radial(a,y,r);
        beam(gold,p.clone().add(v(0,-.019,0)),p.clone().add(v(0,.019,0)),.027,.009,across(a),.003);
        tack(trim,radial(a,y,r+.004),outward(a),.007);
      }
    } else if(i%2===0) tack(gold,radial(a,.096,.309),outward(a),.006);
  }
  rim(blue,.301,.472,.034,.028,.003);
  ring(gold,.299,.454,.0047);
  ring(trim,.299,.49,.005);
  const brace=.74;
  ring(gold,radius*Math.cos(brace),spring+high*Math.sin(brace),.0057);
  // Spun rain cap and a folding leather-covered carrying bail.
  revolve(blue,[[.14,.66,.71],[.141,.668],[.132,.675],[.104,.689],[.071,.699],[.046,.712],[.029,.718],
    [.027,.703],[.065,.688],[.127,.662,.78],[.14,.66,.71]]);
  ring(gold,.138,.667,.0067);
  ring(trim,.094,.693,.0032);
  turned(gold,v(0,.695,0),v(0,.738,0),[[0,.041],[.2,.051],[.34,.051],[.59,.034],[.91,.038],[1,.033]],24);
  turned(blue,v(-.057,.732,0),v(.057,.732,0),[[0,.018],[.1,.022],[.9,.022],[1,.018]],12);
  for(const s of [-1,1]){
    const q=v(.037*s,.731,0);
    turned(gold,q.clone().add(v(0,0,-.019)),q.clone().add(v(0,0,.019)),
      [[0,.014],[.15,.021],[.8,.021],[1,.014]],12);
    tack(trim,q.clone().add(v(0,0,.019)),Z,.011);
    tube(gold,[q,v(.095*s,.751,0),v(.119*s,.797,0),v(.108*s,.84,0),v(.074*s,.863,0),v(.059*s,.863,0)],.008,20,8);
    turned(trim,v(.058*s,.863,0),v(.078*s,.863,0),[[0,.02],[.84,.019],[1,.014]],12);
  }
  turned(leather,v(-.065,.863,0),v(.065,.863,0),
    [[0,.018],[.11,.018],[.3,.0145],[.48,.014],[.74,.015],[.89,.018],[1,.018]],14);
  // A removable perch with ferrules, plus a little spun cup on a side bracket.
  const z=-.063, h=.273;
  turned(beech,v(-.293,h,z),v(.293,h,z),[[0,.016],[.13,.016],[.43,.014],[.73,.015],[1,.016]],12);
  for(const s of [-1,1]){
    turned(copper,v(s*.263,h,z),v(s*.301,h,z),[[0,.021],[.15,.023],[.84,.023],[1,.018]],12);
    tack(trim,v(s*.302,h,z),v(s,0,0),.012);
  }
  const cup=radial(-1.142,.152,.204);
  turned(copper,cup,cup.clone().add(v(0,.012,0)),[[0,.047],[1,.045]],24);
  revolve(copper,[[.04,0],[.05,.008],[.059,.022],[.064,.051],[.06,.06],[.055,.058],[.052,.027,.61],[.039,.012,.5],[.039,0]],28,cup);
  ring(trim,.061,.058,.004,cup,28);
  beam(gold,radial(-1.142,.157,.224),radial(-1.142,.157,.288),.054,.017,across(-1.142),.003);
  // The front three wires stop at the arched lintel above a separate curved gate.
  const span=pitch*2;
  const arch=samples(22,t=>radial(-span*Math.cos(t*Math.PI),archSide+archRise*Math.sin(t*Math.PI),.297));
  tube(gold,[radial(-span,.138,.297),radial(-span,.25,.297),...arch,radial(span,.25,.297),radial(span,.138,.297)],.0098,42,8);
  for(let i=-1;i<=1;i++){
    const a=i*pitch;
    turned(gold,radial(a,.143,.299),radial(a,archY(i/2)-.005,.299),[[0,.0047],[1,.0047]],8);
  }
  for(const [y,r] of [[.149,.299],[.177,.298]]){
    tube(gold,samples(12,t=>radial((2*t-1)*span,y,r)),.0056,12,7);
  }
  for(const y of [.198,.282]){
    const q=radial(-span,y,.298);
    turned(copper,q.clone().add(v(0,-.021,0)),q.clone().add(v(0,.021,0)),[[0,.011],[.11,.014],[.85,.014],[1,.011]],10);
    tack(trim,q.clone().addScaledVector(outward(-span),.013),outward(-span));
  }
  const latchA=span+.054;
  const latch=radial(latchA,.221,.302), tangent=across(latchA), normal=outward(latchA);
  const slide=(d,y,z)=>latch.clone().addScaledVector(tangent,d).addScaledVector(Y,y).addScaledVector(normal,z);
  // A forged keeper carries the outer end of the sliding bolt on the adjacent post.
  const catchA=pitch*3;
  beam(copper,radial(catchA,.221,.281),radial(catchA,.221,.307),.022,.032,across(catchA),.003);
  beam(rail,slide(-.051,0,0),slide(.052,0,0),.024,.011,Y,.003);
  for(const x of [-.032,.029]) {
    beam(gold,slide(x,-.021,.005),slide(x,.021,.005),.016,.014,tangent,.003);
    tack(trim,slide(x,0,.011),normal,.005);
  }
  {
    const g=new THREE.TorusGeometry(.0175,.0036,6,18);
    g.rotateY(latchA);g.translate(...slide(.009,-.017,.017).toArray());add(g,trim);
    tack(copper,slide(.009,-.002,.009),normal,.007,.009);
  }
  // A small folded message hangs on two cords. Raised triangular paper folds
  // meet beneath the pressed wax seal, without any printed glyphs.
  const slip=(x,y,z)=>v(x*.996-.085*y,.265+x*.085+.996*y,.322+z);
  for(const s of [-1,1]){
    const eye=slip(.054*s,.028,.004);
    const tie=radial(.212*s,archY(.212/span),.298);
    tube(line,[eye,slip(.06*s,.062,-.007),tie.clone().add(v(.005*s,.006,.004)),tie.clone().add(v(0,.005,-.012)),tie.clone().add(v(0,-.008,-.009))],.0029,12,6);
    tack(gold,eye,Z,.006,.003);
  }
  beam(shadow,slip(-.077,0,-.004),slip(.077,0,-.004),.094,.011,v(-.085,.996,0),.002);
  beam(paper,slip(-.075,0,.002),slip(.075,0,.002),.091,.006,v(-.085,.996,0),.0016);
  const fold=(m,coords,z)=>{
    const pos=[],uv=[];
    for(const [x,y] of coords) {
      pos.push(...slip(x,y,z).toArray());uv.push(x/.15+.5,y/.09+.5);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex([0,1,2]);g.computeVertexNormals();add(g,m);
  };
  fold(shadow,[[-.074,-.044],[.074,-.044],[0,.017]],.0054);
  fold(paper,[[-.074,-.044],[.074,-.044],[0,.013]],.0058);
  fold(shadow,[[-.074,.043],[0,-.019],[.074,.043]],.0061);
  fold(paper,[[-.074,.045],[0,-.013],[.074,.045]],.0065);
  const seal=slip(0,-.004,.005);
  turned(wax,seal,seal.clone().add(v(0,0,.008)),[[0,.014],[.32,.016],[.68,.016],[1,.013]],13);
  const stamp=new THREE.TorusGeometry(.009,.0016,6,16);
  stamp.translate(...seal.clone().add(v(0,0,.008)).toArray());add(stamp,wax,.8);
  return finish('전령의 새장');
}
