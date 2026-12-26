import * as THREE from 'three';

// 갱도 레일 직선. Repeat by 4 m along X. The end cuts at ±2 are flush.
// Rail centres z=±.500, running plane y=.245, foot .140, head .080.
// Sleepers .22 x .105 x 1.60, pitch .50. Ground pivot at centre of track.
export const view=[1.2,1.21,1];
const color=(value)=>new THREE.Color(value);
const tau=Math.PI*2;

function paint(random,cut=false){
  const sheet=document.createElement('canvas');
  const ctx=sheet.getContext('2d');
  const W=sheet.width=cut?192:768,H=sheet.height=cut?192:512;
  ctx.fillStyle='#eee5d7';ctx.fillRect(0,0,W,H);
  function fill(points,tint){
    ctx.fillStyle=tint;ctx.beginPath();
    for(let v of points)ctx.lineTo(...v);
    ctx.closePath();ctx.fill();
  }
  if(cut){
    ctx.translate(75,85);
    for(let i=0;i<12;i++){
      ctx.beginPath();
      for(let j=0;j<=40;j++){
        let a=j*tau/40,r=8+12*i+1.5*Math.sin(6*a+.43*i)+2*Math.sin(3*a+.1*i);
        ctx.lineTo(Math.cos(a)*1.23*r,Math.sin(a)*r);
      }
      ctx.lineWidth=3+2*random();ctx.strokeStyle='#70432d62';ctx.stroke();
    }
    for(let i=0;i<7;i++){
      ctx.rotate(1.12);
      fill([[192,-4],[67,0],[40,4],[12,1],[39,0],[72,-4],[123,-10]],'#361c11ad');
    }
  }else for(let n=0;n<4;n++) {
    ctx.save();ctx.translate(0,128*n);
    ctx.beginPath();ctx.rect(0,0,W,128);ctx.clip();
    // Old iron stains around both rail shoes.
    for(let x of [144,624]){
      const g=ctx.createRadialGradient(x,66,42,x,66,112);
      g.addColorStop(0,'#301709b8');g.addColorStop(.45,'#61250896');g.addColorStop(.89,'#ae4c2831');g.addColorStop(1,'#ae4c2800');
      ctx.fillStyle=g;ctx.fillRect(x-112,-5,224,138);
    }
    const kx=248+random()*258,ky=24+random()*80;
    for(let i=0;i<108;i++){
      let x=1020*random()-280,y=random()*137-3,len=20+random()*410;
      let pts=[],r=i<14?7+random()*8:.9+random()*3;
      for(let j=0;j<=26;j++){
        const xx=x+len*j/26,yy=y+Math.sin(xx*.013+y*.088)*3+Math.cos(xx*.062+.16*y)*.92+
          Math.sign(y-ky)*12*Math.exp(-Math.pow((xx-kx)/49,2)-.05*Math.abs(y-ky));
        pts.push([xx,yy]);pts.unshift([xx,yy+Math.sin(Math.PI*j/26)*r]);
      }
      fill(pts,i%5===2?'#fff5d8bb':i<14?'#81460c30':i%3===2?'#381d118e':'#6a300c37');
    }
    for(let [r,t] of [[1,'#905833'],[.82,'#cc9e72'],[.61,'#704425'],[.38,'#442210']]){
      ctx.beginPath();ctx.ellipse(kx,ky,r*26,r*11,.07,0,tau);ctx.fillStyle=t;ctx.fill();
    }
    for(let side=0;side<2;side++){
      ctx.save();ctx.translate(W*side,0);ctx.scale(1-2*side,1);
      for(let k=0;k<3;k++){
        const y=12+random()*106,dx=35+random()*79;
        fill([[-1,y-6],[22,y-5],[dx*.66,y],[dx,y-1],[dx*.67,y+3],[28,y+2],[-1,y+9]],'#301a13ce');
      }
      ctx.restore();
    }
    ctx.restore();
  }
  const tex=new THREE.CanvasTexture(sheet);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  let seed=807;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const group=new THREE.Group();group.name='갱도 레일 직선';
  const bins=[];
  function surface(name,roughness,metalness,map=null) {
    const b={mat:new THREE.MeshStandardMaterial({name,vertexColors:true,map,roughness,metalness}),p:[],c:[],uv:[]};
    bins.push(b);return b;
  }
  const tie=surface('Oil-soaked chestnut sleepers',.87,0,paint(random));
  const cut=surface('Weathered tie end grain',.88,0,paint(random,true));
  const iron=surface('Patinated iron web and oxidized sole',.65,.31);
  const steel=surface('Wheel-burnished steel crowns',.34,.76);
  const spike=surface('Hammered blue-black rail spikes',.48,.6);
  function emit(b,A,B,C,D){
    for(const [xyz,rgb,uv] of D?[A,B,C,A,C,D]:[A,B,C]){
      b.p.push(...xyz);b.uv.push(...uv);b.c.push(rgb.r,rgb.g,rgb.b);
    }
  }
  // Each ring is [lateral coordinate, height], drawn counterclockwise.
  function loft(stations,shape,point,side,cap){
    const N=shape.length;
    const rings=stations.map((s,k)=>shape.map(([z,y],j)=>point(s,k,z,y,j)));
    for(let k=1;k<rings.length;k++)for(let i=0;i<N;i++){
      const j=(i+1)%N;
      const [batch,style]=side(i,k);
      const vert=(l,h,v)=>[rings[l][h],...style(l,h,v)];
      emit(batch,vert(k-1,i,0),vert(k,i,0),vert(k,j,1),vert(k-1,j,1));
    }
    const tris=THREE.ShapeUtils.triangulateShape(shape.map(([z,y])=>new THREE.Vector2(z,y)),[]);
    for(let s of [0,1]){
      const k=s*(rings.length-1);
      const [b,style]=cap(s);
      const vert=n=>[rings[k][n],...style(...shape[n])];
      for(const [a,c,d] of tris)emit(b,vert(a),vert(s?d:c),vert(s?c:d));
    }
  }
  const sleeperColors=['#935c37','#a1683d','#75472f','#935635','#815132','#9a6843','#835034','#76432c'];
  function sleeper(i) {
    const x=(i-3.5)*.5,angle=.026*(random()-.5),length=1.592-(i%3)*.012;
    const stations=[0,.006,.031,.072,.129,.218,.29,.43,.58,.68,.78,.88,.921,.966,.993,1];
    const base=color(sleeperColors[i]);
    const outline=[[-.103,0],[.102,0],[.11,.008],[.11,.091],[.096,.105],[-.097,.105],[-.11,.092],[-.11,.007]];
    const gouge=2+Math.floor(random()*12);
    const bands=[.7,.78,.86,1.24,1,.98,.82,.77];
    loft(stations,outline,(t,k,z,y,j)=>{
      if(!k||k===stations.length-1){z-=Math.sign(z)*.008;y+=y<.05?.008:-.009;}
      if(k===gouge&&j===3){z-=.006;y-=.014;}
      if(k===gouge&&j===4)z-=.017;
      z+=.0022*Math.sin(t*17+i)+(random()-.5)*.005;
      return [x-z+angle*(t-.5),(y===.105||!y)?y:y+(random()-.5)*.0025,length*(t-.5)+(k===0||k===15?Math.sign(z)*.004:0)];
    },(j,k)=>{
      let slot=(j+i)%4;
      return [tie,(l,h,v)=>{
        let u=stations[l];
        const dark=.75+.25*Math.min(1,Math.abs(u-.1875)*10,Math.abs(u-.8125)*10);
        const t=bands[j]*dark*(.95+.06*Math.sin(23*u+i+j));
        return [base.clone().multiplyScalar(t),[i%3===1?1-u:u,(slot+.03+.94*v)*.25]];
      }];
    },s=>[cut,(z,y)=>[base.clone().multiplyScalar(s?1:.94),[z/.225+.5,y/.11+.024]]]);
  }
  function rail(z){
    // Rolled foot, inset web, fillet and a light polished running edge.
    const p=[[-.064,.117],[.064,.117],[.070,.121],[.070,.130],[.065,.135],[.026,.143],
      [.015,.153],[.015,.194],[.023,.201],[.035,.204],[.040,.210],[.040,.236],
      [.036,.242],[.029,.245],[-.029,.245],[-.036,.242],[-.040,.236],[-.040,.210],
      [-.035,.204],[-.023,.201],[-.015,.194],[-.015,.153],[-.026,.143],[-.065,.135],[-.070,.130],[-.070,.121]];
    const stops=Array.from({length:31},(_,j)=>j/30);
    const rust=['#57362d','#704331','#80482f','#bf7443','#865038','#a7643e','#965739','#683725','#653724','#6b4c3d','#6c5951','#85858a','#bdc1bf','#a3a8aa'];
    const variations=stops.map((v,j)=>j===0||j===30?1:.72+random()*.45);
    loft(stops,p,(t,k,a,h,j)=>[t*4-2,h,z+a],(j,k)=>{
      let h=Math.min(j,p.length-j),polished=h>10;
      return [polished?steel:iron,(l,index,v)=>{
        const t=stops[l],glaze=polished?.92+variations[l]*.08:variations[l];
        const c=color(rust[h]).multiplyScalar(glaze);
        if(h===6)c.lerp(color('#533129'),v===Number(j<13) ? .58 : .08);
        if(h===10)c.lerp(color('#885138'),.2+.18*Math.sin(147*t));
        if(h===13)c.lerp(color('#e6e6de'),.14+.10*Math.sin(27*t+z));
        return [c,[t,(index%p.length)/p.length]];
      }];
    },s=>[iron,(a,y)=>[color('#675349'),[a/.14+.5,(y-.117)/.128]]]);
  }
  // Bevelled forgings: longitudinal chamfers and cropped plate corners.
  function fitting(x,z,batch,halfL,halfW,bottom,top,b,shade,chamfer){
    const o=[[-halfW+b,bottom],[halfW-b,bottom],[halfW,bottom+b],[halfW,top-b],[halfW-b,top],[-halfW+b,top],[-halfW,top-b],[-halfW,bottom+b]];
    const angles=[.7,.89,.96,1.35,1.07,1.28,.86,.76];
    const c=color(shade);
    loft([-halfL,-halfL+chamfer,halfL-chamfer,halfL],o,(t,k,w,y)=>{
      if(!k||k===3){w-=Math.sign(w)*chamfer;y+=Math.sign((top+bottom)*.5-y)*b*.56;}
      return [x+t,y,z+w];
    },(i,k)=>[batch,(j,l,u)=>[c.clone().multiplyScalar(angles[i]*(k===2?1:1.07)),[j/3,u]]],
    ()=>[batch,(a,y)=>[c.clone(),[a/halfW*.5+.5,(y-bottom)/(top-bottom)]]]);
  }
  for(let i=0;i<8;i++){
    sleeper(i);
    for(let z of [-.5,.5]){
      const x=(i-3.5)*.5;
      fitting(x,z,iron,.088,.146,.101,.117,.003,'#604338',.012);
      for(let s of [-1,1]){
        const dx=x+s*(.022+random()*.012);
        const hue=random()<.25?'#6d5040':'#4c4b50';
        fitting(dx,z+s*.095,spike,.018,.02,.11,.148,.003,hue,.003);
        fitting(dx,z+s*.086,spike,.029,.034,.139,.165,.005,hue,.006);
      }
    }
  }
  rail(-.5);rail(.5);
  for(const {mat,p,c,uv} of bins){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const obj=new THREE.Mesh(g,mat);obj.name=mat.name;group.add(obj);
  }
  return group;
}
