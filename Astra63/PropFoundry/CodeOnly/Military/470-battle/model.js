import * as THREE from 'three';

const V=(...xyz)=>new THREE.Vector3(...xyz);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const TAU=Math.PI*2;
const {cos,sin}=Math;
function workshop(seed){
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const materials=[];
  const root=new THREE.Group();
  function swatch(name,roughness=.75,metalness=0,map=null){
    const mat=new THREE.MeshStandardMaterial({roughness,metalness,map,vertexColors:true});
    mat.name=name;
    const buf={mat,p:[],n:[],uv:[],c:[]};
    materials.push(buf);
    return buf;
  }
  const col=(base,k=1)=>new THREE.Color(base).multiplyScalar(k);
  const uv0=[0,0],uv1=[1,0],uv2=[1,1],uv3=[0,1];
  function tri(m,a,b,c,ca,cb=ca,cc=ca,u=uv0,v=uv1,w=uv2,normals){
    const normal=V().subVectors(b,a).cross(V().subVectors(c,a));
    if(normal.lengthSq()<1e-19)return;
    normal.normalize();
    m.p.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(const n of normals||[normal,normal,normal])m.n.push(...n.toArray());
    m.c.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b);
    m.uv.push(...u,...v,...w);
  }
  function quad(m,a,b,c,d,ca,cb=ca,cc=ca,cd=ca,u=uv0,v=uv1,w=uv2,t=uv3){
    tri(m,a,b,c,ca,cb,cc,u,v,w);
    tri(m,c,d,a,cc,cd,ca,w,t,u);
  }
  function finish(){
    for(const {p,c,uv,n,mat} of materials){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [label,data,k] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])
        g.setAttribute(label,new THREE.Float32BufferAttribute(data,k));
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=mat.name;
      root.add(mesh);
    }
    return root;
  }
  return {root,rand,swatch,col,tri,quad,finish};
}

function timber(rand){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#e6dac9';c.fillRect(0,0,1024,512);
  const knots=[[162,84],[755,232],[508,414],[340,326],[904,40]];
  function wave(x,y){
    let bend=4*sin(x*.013+y*.054)+2*cos(x*.021-y*.032)+5*cos(x*.007+y*.031);
    for(const [kx,ky] of knots){
      const d=y-ky;
      bend+=Math.sign(d)*12*Math.exp(-((x-kx)**2/6100+d**2/320));
    }
    return bend;
  }
  function stroke(x,y,len,w,ink){
    c.beginPath();
    for(let i=0;i<=24;i++){
      const u=x+len*i/24;
      c.lineTo(u,y+wave(u,y));
    }
    for(let i=23;i>0;i--){
      const u=x+len*i/24;
      c.lineTo(u,y+wave(u,y)+w*sin(Math.PI*i/24));
    }
    c.closePath();c.fillStyle=ink;c.fill();
  }
  for(let i=0;i<570;i++){
    const y=rand()*540-14,x=rand()*1350-350,len=55+rand()*470;
    stroke(x,y,len,1+rand()*13,rand()<.56?'#79533726':'#fffbed65');
  }
  for(let i=0;i<380;i++){
    const x=rand()*1160-90,y=rand()*512;
    stroke(x,y,28+rand()*275,.5+rand()*2.7,rand()<.66?'#57362264':'#fffdf6ad');
  }
  for(const [kx,ky] of knots){
    c.save(); c.translate(kx,ky+wave(kx,ky));c.rotate(.028);
    for(let i=4;i>0;i--){
      c.beginPath();c.ellipse(2*i,0,8*i,2.5*i,0,0,TAU);
      c.fillStyle=['','#442411d0','#68411f88','#fff0d944','#84533155'][i];c.fill();
      c.strokeStyle='#6b48354d';c.lineWidth=1.65;c.stroke();
    }
    c.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

function toolsOfTrade({rand,col,tri,quad}){
  function frame(dir,ref){
    const helper=ref&&Math.abs(dir.dot(ref))<.995?ref:Math.abs(dir.y)<.96?Y:Z;
    const h=V().crossVectors(dir,helper).normalize();
    return [V().crossVectors(h,dir).normalize(),h];
  }
  // Sections run along the grain. Keep the faces flat while catching light on narrow hand-cut arrises.
  function join(m,base,rings,wash=1){
    const rev=rand()>.5,u0=rev?1-rand()*.2:rand()*.2,v0=.53*rand(),du=(rev?-1:1)*(.62+rand()*.17);
    const n=rings[0].points.length;
    const last=rings.at(-1).u||1;
    for(let j=1;j<rings.length;j++){
      const A=rings[j-1],B=rings[j];
      const u=u0+du*A.u/last,v=u0+du*B.u/last;
      for(let i=0;i<n;i++){
        const ii=(i+1)%n;
        const tint=(A.tone?.[i]??1)*wash;
        const ca=col(base,tint*(A.k??1)),cb=col(base,tint*(B.k??1));
        const s=v0+.46*i/n,t=v0+.46*(i+1)/n;
        quad(m,A.points[i],A.points[ii],B.points[ii],B.points[i],ca,ca,cb,cb,[u,s],[u,t],[v,t],[v,s]);
      }
    }
    for(const r of [rings[0],rings.at(-1)]){
      const c=col(base,(r.k??1)*.85);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        const a=r===rings[0]?j:i,b=r===rings[0]?i:j;
        tri(m,r.o,r.points[a],r.points[b],c,c,c,[.5,.5],
          [.5+.14*cos(a*TAU/n),.5+.20*sin(a*TAU/n)],[.5+.14*cos(b*TAU/n),.5+.2*sin(b*TAU/n)]);
      }
    }
  }
  function beam(m,base,a,b,width,thick,bevel=.008,ref=Y,endW=width,endT=thick){
    const d=V().subVectors(b,a),L=d.length();d.normalize();
    const [h,s]=frame(d,ref);
    const r=Math.min(bevel,L*.23,Math.min(width,thick,endW,endT)*.27);
    const rings=[0,r,L-r,L].map((u,j)=>{
      const o=a.clone().addScaledVector(d,u);
      const trim=(j===0||j===3)?r*.67:0;
      const w=(width+(endW-width)*u/L)/2-trim,t=(thick+(endT-thick)*u/L)/2-trim;
      const c=r-trim;
      const points=[[w,-t+c],[w,t-c],[w-c,t],[-w+c,t],[-w,t-c],[-w,-t+c],[-w+c,-t],[w-c,-t]]
        .map(([x,y])=>o.clone().addScaledVector(h,x).addScaledVector(s,y));
      return {points,o,u,k:trim?.84:1,tone:[1.07,1.24,1,1.05,.9,1.03,.985,1.18]};
    });
    join(m,base,rings);
  }
  // Turned shafts, pegs and iron ferrules. Profile distances are in metres.
  function turn(m,base,o,axis,profile,n=12,ref=Y){
    const d=axis.clone().normalize();
    const [h,s]=frame(d,ref);
    const rings=profile.map(([u,r,k=1])=>{
      const center=o.clone().addScaledVector(d,u);
      const points=Array.from({length:n},(_,i)=>{
        const a=(i+.5)*TAU/n;
        return center.clone().addScaledVector(h,r*cos(a)).addScaledVector(s,r*sin(a));
      });
      return {points,u,o:center,k};
    });
    join(m,base,rings);
  }
  function pin(m,base,o,axis,r=.013,n=6){
    turn(m,base,o,axis,[[0,r,.62],[r*.31,r],[r*.55,r*.77,1.28]],n);
  }
  return {turn,pin,beam};
}

// The field is laid out flat before the cloth is gathered. All artwork is drawn in weave space.
function heraldry(rand){
  const C=document.createElement('canvas');
  C.width=1024;C.height=640;
  const c=C.getContext('2d');
  const field=c.createLinearGradient(0,0,1024,375);
  for(const [k,v] of [[0,'#8b182a'],[.21,'#bf2430'],[.45,'#c52931'],[.75,'#991d2e'],[1,'#60192a']])field.addColorStop(k,v);
  c.fillStyle=field;c.fillRect(0,0,1024,640);
  const red='#751625',gold='#f0ad4c',bone='#ffe6a1';
  function line(ink,w,x,y,xx,yy){
    c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();
  }
  function stripe(y,sign){
    line(red,36,0,y+sign*8,1024,y+sign*8);
    line(gold,17,0,y+sign*7,1024,y+sign*7);
    line('#ffce6c',4,0,y+sign*28,1024,y+sign*28);
    c.setLineDash([6,5]);line('#f0cc8588',2,0,y-sign*8,1024,y-sign*8);c.setLineDash([]);
  }
  stripe(21,1);stripe(619,-1);
  c.fillStyle='#6f1828';c.fillRect(0,0,45,640);
  line('#ba4041',4,39,0,39,640);
  line(gold,9,49,0,49,640);
  line(gold,3,62,0,62,640);
  for(let i=0;i<3;i++){
    c.setLineDash([4,4]);line('#ffcb7d88',1.4,9+12*i,0,9+12*i,640);c.setLineDash([]);
  }
  function seal(x,y,r,ink,weight=0){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(weight){c.lineWidth=weight;c.strokeStyle=ink;c.stroke();}
    else {c.fillStyle=ink;c.fill();}
  }
  c.save();
  c.translate(124,78);
  // Round sun behind a cut-cloth hound, clear heraldic silhouette at a distance.
  seal(231,237,201,'#8c1427');
  seal(231,237,192,'#d88634');
  seal(231,237,176,'#ac262b');
  seal(231,237,209,'#eab152',4);
  function fill(ink,path,stroke,weight){
    const p=new Path2D(path);c.fillStyle=ink;c.fill(p);
    if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke(p);}
  }
  const hound='M65 337 Q98 305 126 247 L75 269 Q115 207 151 187 L111 189 Q159 145 194 131 L173 41 Q229 67 252 99 L294 29 Q316 67 315 111 L357 134 L381 188 L487 204 L480 250 L434 280 L403 265 L351 276 L382 301 L439 294 L411 343 L355 338 L317 319 L297 377 L273 356 Q257 407 199 461 L205 396 Q156 430 112 427 L151 356 L80 382 L120 322 Z';
  c.lineJoin='round';
  fill(bone,hound,'#780f1f',18);
  fill('#e5a047','M195 67 L249 109 L208 130 Z M284 87 L298 60 L306 110 Z');
  fill('#a31a28','M244 175 L306 185 L346 181 L355 201 L322 208 L300 193 Z M486 205 L448 202 L460 224 L482 230 Z');
  fill('#ffecac','M307 190 L338 192 L325 199 Z');
  fill('#ab2430','M144 252 Q199 197 241 194 L204 231 L271 202 Q196 272 152 293 L188 253 Z');
  fill('#bb2d2f','M153 346 Q222 300 265 240 Q259 283 226 316 L267 300 L205 374 L212 337 Z M286 239 L341 276 L312 275 L303 318 Z');
  fill('#eba64a','M350 276 L383 301 L357 294 L367 313 L329 286 Z M378 188 L393 204 L446 218 L427 202 Z');
  c.restore();
  // Abraded dye and crossing threads. The marks grow stronger towards the torn fly.
  for(let i=0;i<650;i++){
    const x=rand()*1024,y=rand()*640;
    const w=rand()**3*155+4,h=rand()**3*14+.5;
    c.fillStyle=rand()>.5?'#ffb87312':'#4c102018';
    c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+rand()*4);c.lineTo(x+w*.54,y+h);c.closePath();c.fill();
  }
  for(let i=0;i<730;i++){
    const x=rand()*1024,y=rand()*640;
    line(i%2===0?'#60212848':'#ffcb804a',rand()*1.7,x,y,x+3+rand()*13,y-.6+rand()*1.2);
  }
  for(let i=0;i<640;i+=3)line(i%2===0?'#ffd9af15':'#22071817',.9,0,i,1024,i);
  for(let i=0;i<1024;i+=4)line('#fff5d60e',.8,i,0,i,640);
  const map=new THREE.CanvasTexture(C);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

// 찢어진 전투 깃발. The pivot is at the butt of the 2.925 m staff.
export const view=[.28,.16,1];
export function createProp(){
  const shop=workshop(470);
  const {root,rand,swatch,col,tri,quad,finish}=shop;
  const {turn,pin,beam}=toolsOfTrade(shop);
  root.name='찢어진 전투 깃발';
  const wood=swatch('Oiled ash standard',.77,0,timber(rand));
  const steel=swatch('Forged and honed steel',.39,.62);
  const brass=swatch('Tarnished brass ferrules',.41,.56);
  const leather=swatch('Oil-darkened hide',.81);
  const cloth=swatch('Madder field with sun and hound appliqué',.92,0,heraldry(rand));
  const frays=swatch('Exposed fibres at tears',.92);
  const cord=swatch('Twisted hemp lashing',.89);

  // A scan-line tessellation preserves true perforations. Shared row breaks hold
  // both sides together, including where an interior tear branches in two.
  const W=2.10,H=1.28,top=2.51;
  const outline=[[0,0],[.72,0],[.87,.008],[.882,.029],[.945,.016],[1.22,.009],
    [1.28,.047],[1.34,.028],[1.53,.048],[1.73,.037],[1.89,.02],[2.08,.031],
    [2.0,.077],[1.915,.084],[1.854,.128],[1.487,.193],[1.706,.182],[1.86,.156],[1.79,.193],
    [1.86,.216],[2.02,.208],[1.976,.248],[2.10,.264],[1.97,.286],[1.874,.297],[1.74,.34],
    [1.68,.343],[1.3,.404],[1.659,.387],[1.829,.366],[1.777,.408],[1.545,.468],[1.784,.454],
    [1.937,.429],[2.008,.455],[1.94,.50],[1.827,.523],[1.867,.552],[1.719,.601],[1.42,.62],
    [1.774,.635],[1.94,.622],[1.812,.71],[1.908,.733],[1.817,.781],[1.65,.813],
    [1.52,.819],[1.309,.836],[1.052,.901],[1.381,.881],[1.671,.87],[1.576,.917],
    [1.817,.94],[1.988,.897],[1.837,1.008],[1.587,1.059],[1.506,1.096],
    [1.427,1.099],[1.34,1.122],[1.625,1.126],[1.704,1.151],[1.603,1.191],[1.852,1.189],
    [1.951,1.218],[1.645,1.249],[1.521,1.24],[1.409,1.264],[1.163,1.239],
    [1.098,1.266],[1.002,1.247],[.899,1.272],[.75,1.267],[.70,1.241],[.636,1.279],
    [.533,1.254],[.35,1.28],[0,1.28]];
  const holes=[
    [[1.182,.287],[1.376,.24],[1.326,.272],[1.339,.293],[1.292,.278]],
    [[1.369,.526],[1.504,.503],[1.488,.531],[1.449,.525],[1.423,.559]],
    [[.923,.155],[.972,.108],[1.003,.135],[.973,.153]],
    [[.712,1.073],[.86,1.017],[.847,1.049],[.894,1.038],[.878,1.064],[.767,1.075]],
    [[1.019,1.162],[1.18,1.106],[1.124,1.141],[1.135,1.161],[1.076,1.149]],
    [[.165,.657],[.231,.615],[.269,.589],[.261,.62],[.215,.634],[.197,.656]],
    [[1.05,.718],[1.209,.668],[1.168,.708],[1.119,.706],[1.099,.737]]
  ];
  const perimeters=[outline,...holes];
  const edges=[];
  for(const line of perimeters){
    line.forEach(([x,y],i)=>{
      const [xx,yy]=line[(i+1)%line.length];
      edges.push({x,y,xx,yy});
    });
  }
  // Wind piles up into two broad folds. Fine diagonal tension folds start at the lashing.
  function drape(x,y){
    const wind=1-Math.exp(-x*4.25);
    const a=4.6*x-1.45*y+.28*sin(4*y);
    const billow=.168*sin(a)+.058*sin(8.5*x+1.5*y)+.031*cos(8*y+3.5*x);
    const curl=.032*sin(13*x-6.35*y)*x*.5+.018*sin(20*y+6*x)*Math.exp(-2*x);
    const w=.918*x+.025*wind*cos(7*x-2*y)-.018*y*x;
    return V(.044+w,top-y-.114*sin(x*1.42)-.041*x+
      wind*(.054*sin(4.6*x-1.85*y)+.024*cos(8.1*x+.94*y)),wind*(billow+curl));
  }
  const normal=(x,y)=>drape(x,y+.0001).sub(drape(x,y-.0001))
    .cross(drape(x+.0001,y).sub(drape(x-.0001,y))).normalize();
  function point(x,y){
    const p=drape(x,y),n=normal(x,y);
    const dye=.92+.061*cos(9*x-4*y)+.05*sin(15*x+3*y)-.085*(x/W)**2;
    return {p:p.clone().addScaledVector(n,.0025),b:p.clone().addScaledVector(n,-.0025),
      n,rev:n.clone().negate(),uv:[x/W,1-y/H],c:col('#ffffff',dye)};
  }
  function stitch(a,b,c){
    tri(cloth,a.p,b.p,c.p,a.c,b.c,c.c,a.uv,b.uv,c.uv,[a.n,b.n,c.n]);
    tri(cloth,c.b,b.b,a.b,c.c,b.c,a.c,c.uv,b.uv,a.uv,[c.rev,b.rev,a.rev]);
  }
  const levels=[...new Set([...perimeters.flat().map(p=>p[1]),...Array.from({length:14},(_,i)=>H*(i+1)/15)])].sort((a,b)=>a-b);
  const dx=W/39;
  function row(y,left,right){
    const pts=[left];
    for(let j=1;j<39;j++)if(dx*j>left+.000001&&dx*j<right-.000001)pts.push(dx*j);
    for(const v of perimeters.flat()){
      if(y===v[1]&&v[0]>left+.000001&&v[0]<right-.000001)pts.push(v[0]);
    }
    if(right>left+.000001)pts.push(right);
    pts.sort((a,b)=>a-b);
    return pts.map(x=>({x,...point(x,y)}));
  }
  const xAt=(e,y)=>e.x+(e.xx-e.x)*(y-e.y)/(e.yy-e.y);
  for(let i=1;i<levels.length;i++){
    const y0=levels[i-1],y1=levels[i],ym=(y0+y1)*.5;
    const sides=edges.filter(e=>(e.y-ym)*(e.yy-ym)<0).sort((a,b)=>xAt(a,ym)-xAt(b,ym));
    for(let k=0;k<sides.length;k+=2){
      const a=sides[k],b=sides[k+1];
      const hi=row(y0,xAt(a,y0),xAt(b,y0)),lo=row(y1,xAt(a,y1),xAt(b,y1));
      let u=0,v=0;
      while(u<hi.length-1||v<lo.length-1){
        const choose=v===lo.length-1||(u<hi.length-1&&hi[u+1].x<lo[v+1].x);
        stitch(hi[u],lo[v],choose?hi[++u]:lo[++v]);
      }
      for(const [A,B] of [[lo[0],hi[0]],[hi.at(-1),lo.at(-1)]]){
        quad(frays,A.p,B.p,B.b,A.b,col('#6f3023'));
      }
    }
  }
  for(const e of edges){
    if(e.y!==e.yy)continue;
    const pts=row(e.y,Math.min(e.x,e.xx),Math.max(e.x,e.xx));
    if(e.x>e.xx)pts.reverse();
    for(let i=1;i<pts.length;i++){
      const A=pts[i-1],B=pts[i];
      quad(frays,A.p,B.p,B.b,A.b,col('#642623'));
    }
  }

  // Ash staff, shoe and the wrapped handhold below the hoist.
  turn(wood,'#a96534',V(),Y,[[.01,.036],[.106,.042],[.61,.041],[1.36,.037],[2.537,.035]],14,X);
  turn(steel,'#42434a',V(),Y,[[0,.031],[.024,.043],[.143,.046],[.151,.042]],12);
  turn(brass,'#bb833c',V(),Y,[[.121,.045],[.127,.048],[.141,.048],[.143,.044]],12);
  turn(leather,'#663a2b',V(),Y,[[.561,.039],[.572,.047],[.965,.046],[.977,.039]],12);
  for(let i=0;i<13;i++){
    const v=.572+i*.030;
    turn(leather,i%3===0?'#8c4c30':'#88452b',V(),Y,[[v,.047,.69],[v+.006,.049],[v+.028,.049]],10);
  }
  for(const y of [.554,.962,1.18,2.527]){
    turn(steel,'#393f47',V(),Y,[[y,.041],[y+.005,.047],[y+.038,.047],[y+.045,.04]],12);
    turn(brass,'#d29b47',V(),Y,[[y+.012,.047],[y+.016,.05],[y+.027,.05],[y+.03,.047]],12);
  }
  // Socketed lance head with a solid central spine and bright facets.
  const socket=V(0,2.547,0);
  turn(steel,'#556274',socket,Y,[[0,.043],[.048,.046],[.066,.037],[.105,.032]],12);
  turn(brass,'#dba653',socket,Y,[[.037,.047],[.046,.052],[.065,.052],[.073,.036]],12);
  const sections=[[2.631,.024,.024],[2.692,.083,.034],[2.754,.059,.026],[2.925,.003,.002]].map(
      ([h,w,d])=>[V(w,h,0),V(w*.87,h,-d*.31),V(0,h,-d),V(-w*.87,h,-d*.31),V(-w,h,0),
        V(-w*.87,h,d*.31),V(0,h,d),V(w*.87,h,d*.31)]);
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    for(let k=0;k<3;k++){
      const a=sections[k],b=sections[k+1];
      quad(steel,a[i],a[j],b[j],b[i],col(['#b4c3d3','#657b8e','#8598a5','#c8d1cf'][i%4],k===0?.7:1));
    }
    tri(steel,V(0,2.925,0),sections[3][i],sections[3][j],col('#c3ccd4'));
  }
  // Three straps and brass grommets anchor the canvas, plus a knotted tail below the bottom strap.
  for(const v of [.076,.626,1.205]){
    const lift=top-v;
    turn(leather,'#703321',V(0,lift-.029,0),Y,[[0,.039],[.009,.045],[.052,.045],[.059,.04]],12);
    const eye=drape(.046,v);
    for(const s of [-1,1]){
      const tip=eye.clone().addScaledVector(Z,s*.013);
      beam(leather,'#99542d',V(-.007,lift,s*.041),tip,.047,.014,.004);
      turn(brass,'#e5ab4c',eye,V(0,0,s),[[.016,.023],[.021,.026],[.027,.021]],10);
      pin(steel,'#4f4942',eye.clone().addScaledVector(Z,s*.026),V(0,0,s),.012,8);
    }
  }
  function strand(points,r,base){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],d=b.clone().sub(a);
      turn(frays,base,a,d,[[-r*.2,r],[d.length()+r*.2,r*(1-i/points.length*.34)]],5);
    }
  }
  for(const [x,y,l,curve] of [[1.853,.128,.074,.023],[1.736,.34,.092,.004],[1.606,.88,.122,-.026],
      [1.576,.917,.105,-.022],[1.62,1.125,.126,-.033],[1.854,1.189,.066,.008],[.684,1.258,.078,-.023],
      [1.637,1.248,.069,-.044],[.875,.026,.051,-.025],[2.001,.455,.069,.013]]){
    const p=drape(x-.007,y);
    strand([p,p.clone().add(V(l*.47,.009,.014)),p.clone().add(V(l,curve,.033))],.0037,rand()>.55?'#7f1824':'#ba5635');
  }
  for(let k=0;k<5;k++){
    const p=V(0,1.171+k*.016,0);
    turn(cord,'#ddaa63',p,Y,[[0,.049,.8],[.007,.054],[.016,.049]],12);
  }
  for(const s of [-1,1]){
    const pts=Array.from({length:8},(_,i)=>{
      const t=i/7;
      return V(.024+.018*s+t*t*(s>0?.234:.143),1.189-t*(s>0?.133:.228)+.027*sin(t*6),.047+.024*sin(6*t+s));
    });
    for(let j=1;j<pts.length;j++){
      const p=pts[j-1],D=pts[j].clone().sub(p);
      turn(cord,'#ddaa63',p,D,[[-.002,.009],[D.length()+.002,.008]],7);
    }
    const p=pts.at(-1),D=pts.at(-1).clone().sub(pts.at(-2));
    turn(cord,'#b67f40',p,D,[[-.014,.01],[-.009,.015],[.003,.015],[.009,.01],[.034,.015]],8);
  }
  return finish();
}

