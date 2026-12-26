import * as THREE from 'three';

// 흙에 묻힌 투구. A fallen field helm, about 31 cm between pivots.
// Soil and metal meet at the same cut, Y=0, for placement on terrain.
export const view = [.585,.30,1];
const TAU=2*Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const {sin,cos,PI,abs,pow}=Math;
const shade=(c,f)=>c.clone().multiplyScalar(f);
const polar=(a,y,x,z)=>V(x*sin(a),y,z*cos(a));
const white=new THREE.Color(0xffffff);

function plateTexture(R){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=576;
  const b=canvas.getContext('2d');
  const grad=b.createLinearGradient(0,0,0,576);
  for(const [t,c] of [[0,'#88959a'],[.3,'#677786'],[.47,'#495969'],[.58,'#697d89'],[.72,'#5b6e78'],[.84,'#755445'],[1,'#60412e']])grad.addColorStop(t,c);
  b.fillStyle=grad;b.fillRect(0,0,1024,576);
  function flake(x,y,w,h,ink,d=0) {
    b.beginPath();
    for(let i=0;i<10;i++){
      const a=TAU*i/10,u=cos(a)*w*(.59+.41*R());
      b.lineTo(x+u,y+h*sin(a)*(.55+R()*.45)+d*u);
    }
    b.fillStyle=ink;b.fill();
  }
  function stroke(points,width,color) {
    b.beginPath();points.forEach(([x,y],i)=>i===0?b.moveTo(x,y):b.lineTo(x,y));
    b.lineWidth=width;b.strokeStyle=color;b.stroke();
  }
  for(let i=0;i<530;i++){
    const x=R()*1024,y=R()*576;
    flake(x,y,8+R()*100,2+R()*28,R()>.5?'rgba(208,219,216,.07)':'rgba(12,32,52,.093)',R()*.31-.15);
  }
  for(let i=0;i<720;i++){
    const x=R()*1024,y=R()*576;
    stroke([[x,y],[x+3,y+4],[x+R()*8,y+R()*75]],.7+R()*2.8,R()>.5?'rgba(213,222,236,.10)':'rgba(42,42,43,.18)');
  }
  for(let i=0;i<82;i++){
    const x=R()*1024,y=i<42?576-R()*182:R()*576,scale=y>371?1.6:.77;
    for(let j=0;j<19;j++){
      const u=x+(R()-.5)*51*scale,v=y+(R()-.5)*44*scale;
      const w=1+R()**2*14*scale,h=1+R()*9*scale;
      flake(u,v,w+2,h+2,'rgba(48,31,21,.27)',-.28);
      flake(u,v,w,h,'rgba(152,69,37,.61)',-.28);
      if(j%3===0)flake(u,v,w*.57,h*.55,'rgba(202,115,58,.74)',-.28);
    }
  }
  for(let i=0;i<80;i++){
    const x=R()*1024,y=R()*545,len=6+R()**2*40;
    const p=[[x,y],[x+len*.68,y-len*.47],[x+len,y-len*.80]];
    stroke(p,2,'rgba(24,29,38,.43)');stroke(p.map(([u,v])=>[u,v+1.8]),.9,'rgba(228,230,210,.66)');
  }
  // Old blows below the comb.
  for(const [x,y,len] of [[548,211,85],[560,217,68],[365,246,79],[816,155,62],[779,247,34]]) {
    let p=[[x,y],[x+len*.46,y-len*.52],[x+len*.74,y-len*.79],[x+len,y-len*1.17]];
    stroke(p,5,'rgba(22,30,39,.65)');stroke(p.map(([u,v])=>[u+1,v+2]),2.2,'rgba(243,222,184,.74)');
  }
  const map=new THREE.CanvasTexture(canvas);
  map.name='Brushed blue steel, old cuts and oxidation';
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
}

function clayTexture(R){
  const c=document.createElement('canvas');c.width=c.height=512;
  const b=c.getContext('2d');
  b.fillStyle='#efebe6';b.fillRect(0,0,512,512);
  for(let i=0;i<3700;i++){
    const x=R()*512,y=R()*512,r=i<175?9+R()*30:.9+R()**3*6;
    b.beginPath();
    for(let j=0;j<6;j++) {
      const a=TAU*j/6+.1;
      b.lineTo(x+cos(a)*r*(.67+R()*.5),y+sin(a)*r*(.4+R()*.47));
    }
    b.closePath();b.fillStyle=i<175?'rgba(175,149,137,.15)':R()>.51?'rgba(93,72,59,.21)':'rgba(255,251,221,.46)';b.fill();
  }
  const map=new THREE.CanvasTexture(c);map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;map.name='Clay flecks and grit';return map;
}

export function createProp(){
  let seed=481004;
  const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new THREE.Group();root.name='흙에 묻힌 투구';
  // The right cheek is embedded more deeply. Cut every intersecting
  // triangle at the soil, including the visor returns and the rivets.
  const rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.101,0,-.25));
  const sink=p=>p.clone().applyQuaternion(rot).add(V(-.026,-.056,-.008));
  function surface(name,roughness,metalness=0,map=null,buried=true){
    const p=[],uv=[],n=[],c=[];
    function emit(v,face) {
      const norm=v.n?v.n.clone().lerp(face,v.hard).normalize():face;
      p.push(...v.p.toArray());uv.push(...v.uv);c.push(v.c.r,v.c.g,v.c.b);n.push(...norm.toArray());
    }
    function interp(a,b) {
      const t=-a.p.y/(b.p.y-a.p.y);
      const pt=a.p.clone().lerp(b.p,t);pt.y=0;
      return {p:pt,c:a.c.clone().lerp(b.c,t),uv:a.uv.map((v,i)=>v+(b.uv[i]-v)*t),
        n:a.n&&b.n?a.n.clone().lerp(b.n,t).normalize():null,hard:a.hard};
    }
    return {
      v(point,color=white,normal=null,hard=0,tex){
        const pos=buried?sink(point):point;
        const nm=buried&&normal ? normal.clone().applyQuaternion(rot) : normal;
        const u=.5+Math.atan2(point.x,point.z)/TAU,v=(point.y+.027)/.354;
        return {p:pos,n:nm,c:color,hard,uv:tex||[u,v]};
      },
      tri(a,b,d,flip=false) {
        if(flip)[a,d]=[d,a];
        if(a.p.y<0&&b.p.y<0&&d.p.y<0)return;
        const normal=b.p.clone().sub(a.p).cross(d.p.clone().sub(a.p));
        if(normal.lengthSq()<1e-21)return;
        normal.normalize();
        if(a.p.y>=0&&b.p.y>=0&&d.p.y>=0) {
          emit(a,normal);emit(b,normal);emit(d,normal);return;
        }
        const poly=[a,b,d],q=[];
        for(let i=0;i<3;i++){
          const A=poly[i],B=poly[(i+1)%3];
          if(A.p.y>=0)q.push(A);
          if((A.p.y<0)!==(B.p.y<0))q.push(interp(A,B));
        }
        for(let i=2;i<q.length;i++){emit(q[0],normal);emit(q[i-1],normal);emit(q[i],normal);}
      },
      quad(a,b,d,e,flip=false){this.tri(a,b,d,flip);this.tri(a,d,e,flip)},
      finish(){
        const geo=new THREE.BufferGeometry();
        for(const [key,values,count] of [['position',p,3],['uv',uv,2],['color',c,3],['normal',n,3]])
          geo.setAttribute(key,new THREE.Float32BufferAttribute(values,count));
        root.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,map,roughness,metalness,vertexColors:true})));
      }
    };
  }
  const steel=surface('Scarred blued sallet steel',.479,.63,plateTexture(R));
  const edge=surface('Worn bright steel on rolled edges',.38,.74);
  const bronze=surface('Dented brass bindings and pivots',.45,.71);
  const dark=surface('Shadowed leather lining and vent bores',.91);
  const soil=surface('Crumbly earth and red clay',.98,0,clayTexture(R),false);
  const sprig=surface('Young grass in the disturbed soil',.86,0,null,false);
  const bright=new THREE.Color(0x84929d),gold=new THREE.Color(0xb18a53),black=new THREE.Color(0x10151d);
  const scar=(a,t)=>.0014*sin(a*7+t*5)*cos(a*3+.5*t)+.0007*sin(a*4-3*t);

  // Raised skull, with a shallow dent on the exposed temple.
  const skull=[
    [-.035,.149,.149,-.007],[.031,.148,.154,-.006],[.055,.146,.15,-.008],
    [.066,.14,.143,-.009],[.103,.132,.133,-.006],[.142,.129,.132,-.004],
    [.17,.134,.143,-.003],[.178,.139,.152,-.003],[.195,.137,.149,-.005],
    [.217,.132,.143,-.006],[.24,.122,.132,-.007],[.258,.108,.12,-.008],
    [.276,.092,.106,-.008],[.29,.072,.086,-.008],[.30,.049,.063,-.008],
    [.306,.026,.037,-.008],[.308,.001,.001,-.008]
  ];
  function domePoint(a,i){
    const [y,rx,rz,oz]=skull[i];
    const dent=.0068*Math.exp(-pow((a-.92)/.148,2)-pow((y-.232)/.023,2));
    const d=(scar(a,i)-dent)*Math.min(1,rx/.04);
    return polar(a,y,rx+d,rz+d).add(V(0,0,oz));
  }
  const around=64;
  for(let i=0;i<skull.length-1;i++){
    const under=i<7;
    let pair;
    for(let j=0;j<=around;j++){
      const a=TAU*(j/around-.5);
      const row=[i,i+1].map(k=>{
        const p=domePoint(a,k);
        const n=domePoint(a+.009,k).sub(domePoint(a-.009,k)).cross(
          domePoint(a,Math.min(skull.length-1,k+1)).sub(domePoint(a,Math.max(0,k-1)))).normalize();
        if(k===skull.length-1)n.set(0,1,0);
        const uv=[j/around,(p.y+.027)/.354];
        return [steel.v(p,shade(white,k===7?.65:1),n,.105,uv),dark.v(p,black,n,.14,uv)];
      });
      if(j){
        const hidden=under&&abs(a-PI/around)<1.32;
        const m=hidden?dark:steel,id=hidden?1:0;
        m.quad(pair[0][id],row[0][id],row[1][id],pair[1][id]);
      }
      pair=row;
    }
  }
  const apex=steel.v(V(0,.308,-.008));
  for(let i=0;i<around;i++)steel.tri(apex,steel.v(domePoint(i*TAU/around,16)),steel.v(domePoint((i+1)*TAU/around,16)));
  // The comb is forged up over the crown and tapers into the nape.
  const span=[
    [.151,.176],[.149,.195],[.144,.218],[.134,.241],[.122,.259],[.105,.279],
    [.084,.294],[.061,.306],[.035,.314],[-.008,.318],[-.048,.314],[-.075,.306],
    [-.099,.294],[-.121,.278],[-.138,.26],[-.151,.234],[-.157,.21],[-.159,.179]];
  let prev;
  for(let i=0;i<span.length;i++){
    const [z,y]=span[i];
    const [za,ya]=span[Math.max(i-1,0)],[zb,yb]=span[Math.min(i+1,span.length-1)];
    const n=V(0,za-zb,yb-ya).normalize();
    const row=[[-.015,-.017],[-.016,-.004],[-.006,.004],[-.003,.006],[.003,.006],[.006,.004],[.016,-.004],[.015,-.017]].map(([x,h])=>{
      const p=V(x,y,z).addScaledVector(n,h);
      return [steel.v(p,shade(white,1.09)),edge.v(p,bright)];
    });
    if(i)for(let j=1;j<row.length;j++){
      const k=j>2&&j<6?1:0,m=k?edge:steel;
      m.quad(prev[j-1][k],prev[j][k],row[j][k],row[j-1][k]);
    }
    prev=row;
  }

  const limit=1.425;
  function visor(a,t,offset=0){
    const s=abs(a)/limit,bottom=.019+.105*pow(s,2.35),top=.153-.007*sin(PI*s)+.011*pow(s,6);
    const y=bottom+t*(top-bottom);
    const z=.16+.012*t+(.015+.027*t)*pow(Math.max(0,1-s),2.3);
    return polar(a,y,.145+.003*t+offset,z+offset);
  }
  const faceNormal=(a,t)=>visor(a+.0002,t).sub(visor(a-.0002,t)).cross(visor(a,t+.0002).sub(visor(a,t-.0002))).normalize();
  function plate(a,t,f=1){
    return steel.v(visor(a,t),shade(white,f),faceNormal(a,t),.035);
  }
  function panel(a0,a1){
    for(let k=0;k<4;k++){
      const a=a0+(a1-a0)*k/4,b=a0+(a1-a0)*(k+1)/4;
      for(let j=0;j<4;j++)steel.quad(plate(a,j/4),plate(b,j/4),plate(b,(j+1)/4),plate(a,(j+1)/4));
    }
  }
  panel(-.108,.108);
  for(const sign of [-1,1]){
    const starts=[.108,.286,.466,.646,.83,1.018];
    panel(sign<0?-limit:1.018,sign<0?-1.018:limit);
    // Real pierced breaths. A narrow filed bevel turns into the
    // blackened bore, with a second shadow surface behind it.
    for(let i=1;i<starts.length;i++){
      const center=sign*(starts[i]+starts[i-1])*.5,w=(starts[i]-starts[i-1])*.5;
      const ring=[];
      for(let j=0;j<16;j++){
        const phi=TAU*j/16,c=cos(phi),s=sin(phi),q=Math.max(abs(c),abs(s));
        const u=Math.sign(c)*pow(abs(c),.61),v=Math.sign(s)*pow(abs(s),.61);
        const x=center+u*.051,y=.632+v*(.214-.011*i),a=center+u*.039,t=.632+v*(.19-.011*i);
        ring.push([
          plate(center+w*c/q,.5+.5*s/q),plate(x,y,.92),
          edge.v(visor(x,y),bright),edge.v(visor(a,t,-.002),shade(bright,.61)),
          dark.v(visor(a,t,-.002),shade(black,2.3)),dark.v(visor(a,t,-.012),black)
        ]);
      }
      const cp=dark.v(visor(center,.632,-.013),black);
      for(let j=0;j<16;j++){
        const a=ring[j],b=ring[(j+1)%16];
        steel.quad(a[0],b[0],b[1],a[1]);edge.quad(a[2],b[2],b[3],a[3]);
        dark.quad(a[4],b[4],b[5],a[5]);dark.tri(cp,a[5],b[5]);
      }
    }
  }
  // Rolled lips under the sight and a projecting brow, open between.
  function brow(a,y,d) {
    const s=abs(a)/limit;
    return polar(a,y+.003*cos(a*4)-.008*pow(s,4),.149+d,.162+.051*pow(1-s,2.35)+d);
  }
  function trim(mesh,base,profile){
    let last;
    for(let j=0;j<=64;j++){
      const a=limit*(j/32-1),row=profile(a).map(([p,f])=>mesh.v(p,shade(base,f)));
      if(j)for(let k=1;k<row.length;k++)mesh.quad(last[k-1],row[k-1],row[k],last[k]);
      last=row;
    }
  }
  trim(edge,bright,a=>[[visor(a,.978),.84],[visor(a,.997,.001),1.24],[visor(a,1.014,-.001),1.1],[visor(a,1.014,-.013),.36]]);
  trim(steel,white,a=>[[brow(a,.175,-.043),.32],[brow(a,.175,-.002),.67],[brow(a,.18,.003),1.12],[brow(a,.186,.001),1.32],[brow(a,.195,-.016),1.13],[polar(a,.203,.124,.127),.73]]);
  trim(bronze,gold,a=>[[brow(a,.174,-.004),.51],[brow(a,.176,.002),1],[brow(a,.179,.004),1.4],[brow(a,.182,.002),1],[brow(a,.183,-.001),.61]]);
  trim(steel,white,a=>[[visor(a,-.04,-.018),.3],[visor(a,-.04),.62],[visor(a,0,.003),1.28],[visor(a,.029),1.08]]);
  for(const sign of [-1,1]){
    const a=sign*limit;
    const cheek=steel.v(visor(a,-.036),shade(white,.71)),temple=steel.v(brow(a,.182,.001),white);
    const cap1=steel.v(V(.126*sign,.112,-.012),shade(white,.57)),cap2=steel.v(V(.128*sign,.176,-.012),shade(white,.61));
    steel.quad(cheek,cap1,cap2,temple,sign<0);
    // Leather behind either end of the sight opening.
    for(let i=0;i<13;i++){
      const u=sign*i*limit/13,v=sign*(i+1)*limit/13;
      const inset=(t,y)=>dark.v(polar(t,y,.142,.149+.016*pow(1-abs(t)/limit,2)),black);
      dark.quad(inset(u,.118),inset(v,.118),inset(v,.181),inset(u,.181),sign<0);
    }
  }
  // Narrow central face guard. The ridge runs into the comb.
  let last;
  for(const [y,width,z] of [[.057,.003,.19],[.073,.006,.196],[.124,.009,.211],[.151,.009,.219],[.18,.011,.222],[.186,.012,.221],[.193,.012,.211],[.199,.012,.201],[.203,.012,.175],[.206,.012,.154],[.209,.01,.145]]){
    const row=[[-1,-.008,.46],[-1,-.003,.91],[-.64,0,1.28],[0,.002,1.15],[.64,0,1.1],[1,-.003,.74],[1,-.008,.42]].map(([u,d,f])=>bronze.v(V(u*width,y,z+d),shade(gold,f)));
    if(last)for(let j=1;j<row.length;j++)bronze.quad(last[j-1],last[j],row[j],row[j-1]);
    last=row;
  }

  function fastener(center,dir,r,mesh,base,profile,segments=14){
    const x=V(dir.z,0,-dir.x).normalize(),y=dir.clone().cross(x).normalize();
    let prev;
    for(const [depth,width,light] of profile){
      const row=[];
      for(let i=0;i<segments;i++){
        const t=i*TAU/segments;
        const p=center.clone().addScaledVector(dir,r*depth).addScaledVector(x,r*width*cos(t)).addScaledVector(y,r*width*sin(t));
        row.push(mesh.v(p,shade(base,light)));
      }
      if(prev)for(let j=0;j<segments;j++)mesh.quad(prev[j],prev[(j+1)%segments],row[(j+1)%segments],row[j]);
      prev=row;
    }
    const [d,,f]=profile.at(-1),cp=mesh.v(center.clone().addScaledVector(dir,r*d),shade(base,f));
    for(let j=0;j<segments;j++)mesh.tri(cp,prev[j],prev[(j+1)%segments]);
  }
  for(const side of [-1,1]){
    const pivot=V(side*.145,.151,.021),dir=V(side,0,.07).normalize();
    fastener(pivot,dir,.037,steel,shade(white,.78),[[-.46,.94,.43],[-.06,1,.59],[.09,.96,1.11],[.15,.85,1.22],[.154,.73,.48]],24);
    fastener(pivot,dir,.025,bronze,gold,[[.14,.95,.54],[.28,.99,1],[.39,.87,1.22],[.39,.67,.97],[.34,.59,.6]],22);
    fastener(pivot,dir,.013,edge,bright,[[.44,.94,.34],[.92,1,.73],[1.25,.78,1.32],[1.26,.47,1]],8);
    for(const a of [.86,1.6,2.05,2.58,3.01]){
      const p=polar(a*side,.204,.136,.149).add(V(0,0,-.006));
      fastener(p,polar(a*side,.12,1,1).normalize(),.006,bronze,gold,[[-.52,1,.5],[.25,.98,.9],[.7,.58,1.27]],10);
    }
  }

  // Loose clods, gravel and a pair of hardy shoots at the break.
  function clod(x,y,z,rx,ry,rz,col,steps=9){
    const firstCut=[];
    y=Math.min(y,.37*ry);
    const offsets=Array.from({length:steps},()=>.79+.37*R());
    let previous=[];
    for(const [v,r] of [[-.89,.56],[-.27,1],[.27,.95],[.73,.64],[.97,.25]]){
      const row=[];
      for(let i=0;i<steps;i++){
        const a=i*TAU/steps+.15*v;
        const f=offsets[i]*(.91+R()*.18)*r,h=v+(R()-.5)*.22;
        const q=V(x+rx*sin(a)*f,Math.max(0,y+h*ry),z+rz*cos(a)*f);
        const n=V(sin(a)*r/rx,v/ry,cos(a)*r/rz).normalize();
        row.push(soil.v(q,shade(col,(.79+h*.24)*(.88+.23*R())),n,.41,[(q.x+.4*q.y)*4.2,(q.z+.56*q.y)*4.2]));
      }
      if(previous.length)for(let i=0;i<steps;i++)soil.quad(previous[i],previous[(i+1)%steps],row[(i+1)%steps],row[i]);
      if(!previous.length)firstCut.push(...row);
      previous=row;
    }
    const cut=soil.v(V(x,0,z),shade(col,.59),V(0,-1,0),.3,[x*4.2,z*4.2]);
    for(let j=0;j<steps;j++)soil.tri(cut,firstCut[(j+1)%steps],firstCut[j]);
    const top=soil.v(V(x,y+ry,z),shade(col,1.18),V(0,1,0),.38,[(x+.4*(y+ry))*4.2,(z+.56*(y+ry))*4.2]);
    for(let j=0;j<steps;j++)soil.tri(top,previous[j],previous[(j+1)%steps]);
  }
  const earth=[0x805138,0x815139,0x694332,0x603b2c,0x875637,0x895338,0x6b4031];
  function footing(a){return .151+.016*cos(a)+.004*sin(a*6);}
  const buriedCut=soil.v(V(-.014,.0003,0),new THREE.Color(0x492f24));
  function rimAt(a){
    const r=footing(a)+.012;
    return soil.v(V(r*sin(a)-.014,.0003,r*cos(a)),new THREE.Color(0x573a2b));
  }
  for(let j=0;j<42;j++)soil.tri(buriedCut,rimAt((j+1)*TAU/42),rimAt(j*TAU/42));
  for(let j=0;j<21;j++){
    const a=TAU*j/21,r=footing(a),h=.038+.019*pow(.5+.5*sin(2*a+.6),2)+.014*R()-.014*Math.max(0,cos(a*3-.54));
    clod(r*sin(a)-.014,-.008,r*cos(a),.044+R()*.019,h,.045+R()*.016,new THREE.Color(earth[j%7]),10);
  }
  for(let j=0;j<76;j++){
    const a=R()*TAU,r=footing(a)+.031+.05*pow(R(),2),s=.005+R()**1.6*.028;
    const tint=R()<.18?new THREE.Color(0x8f7c64):new THREE.Color(earth[Math.floor(R()*7)]);
    clod(r*sin(a)-.014,-.001,r*cos(a),s*1.1,s*(.55+.45*R()),s,tint,7);
  }
  for(let j=0;j<40;j++){
    const a=TAU*R(),r=footing(a)+.024+R()*.014,s=.005+R()*.013;
    clod(r*sin(a)-.014,.006,r*cos(a),s*1.14,s*1.1,s,new THREE.Color(earth[j%7]),6);
  }
  for(const [x,z,h] of [[-.168,.064,.073],[.142,.123,.083],[.145,-.083,.065],[-.052,-.158,.077]]){
    for(let i=0;i<8;i++){
      const a=TAU*i/8+R()*.32,l=.35+R()*.59;
      const origin=V(x,0,z).add(polar(a,0,.018,.018));
      const side=V(cos(a),0,-sin(a)),width=.004+.002*R();
      const g=new THREE.Color(0x748638).lerp(new THREE.Color(0xa7a653),R());
      let prev;
      for(const t of [0,.49,.81,1]){
        const p=origin.clone().add(polar(a,t*l*h+.011,t*t*.032,t*t*.032));
        const row=[-1,0,1].map(k=>sprig.v(p.clone().addScaledVector(side,k*width*(1-t**1.8)).add(V(0,k===0?.002*(1-t):0,0)),shade(g,(.54+.7*t)*(k<0?.84:1)),null,0,[(k+1)/2,t]));
        if(prev)for(let k=1;k<3;k++){
          sprig.quad(prev[k-1],prev[k],row[k],row[k-1]);
          sprig.quad(prev[k-1],prev[k],row[k],row[k-1],true);
        }
        prev=row;
      }
    }
  }
  for(const m of [steel,edge,bronze,dark,soil,sprig])m.finish();
  return root;
}
