import * as THREE from 'three';

// 무너진 절벽 아래. Grounded outcrop, roughly 6 m across. The scree faces +Z.
export const view = [.48,.47,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const {sin,cos,PI}=Math;

function mineralMap() {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  let state=128;
  const rand=()=> (state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
  ctx.fillStyle='#ebe9e4';
  ctx.fillRect(0,0,512,512);
  // Chiselled, overlapping strokes. Low contrast keeps them quiet at a distance.
  for(let i=0;i<2350;i++){
    const s=i<180?1:i<660?.27:.074;
    const x=rand()*512,y=rand()*512,w=(.25+rand())*109*s,h=(.08+rand())*25*s;
    const k=rand();
    const tint=k<.38?'rgba(253,250,230,.32)':k<.62?'rgba(107,133,131,.18)':'rgba(106,75,68,.13)';
    const tilt=(rand()-.32)*.35;
    for(const dx of [0,-512,512]){
      if(x+dx+w<0||x+dx-w>512)continue;
      ctx.save();
      ctx.translate(x+dx,y);
      ctx.rotate(tilt);
      ctx.fillStyle=tint;
      ctx.beginPath();ctx.moveTo(-w*.8,-h*.2);ctx.lineTo(-w*.29,-h*.7);
      ctx.lineTo(w*.29,-h*.63);ctx.lineTo(w*.83,h*.08);ctx.lineTo(.16*w,h*.4);
      ctx.lineTo(-w*.27,h*.52);ctx.fill();
      if(i>950 && i%3===0){
        ctx.fillStyle='rgba(251,240,208,.62)';
        ctx.fillRect(-w*.28,h*.51,w*.59,.6);
      }
      ctx.restore();
    }
  }
  ctx.fillStyle='rgba(222,220,211,.33)';
  ctx.fillRect(0,0,512,512);
  const tex=new THREE.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.name='Directional slate cleavage';
  return tex;
}

function batch(root,name,roughness,both=false) {
  const xyz=[],uv=[],rgb=[],indices=[];
  return {
    point(p,color,u=0,v=0){
      xyz.push(p.x,p.y,p.z);
      rgb.push(color.r,color.g,color.b);
      uv.push(u,v);
      return xyz.length/3-1;
    },
    quad(a,b,c,d) { indices.push(a,b,d,d,b,c); },
    tri(a,b,c){ indices.push(a,b,c); },
    finish(){
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      geom.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      const material=new THREE.MeshStandardMaterial({
        name,vertexColors:true,roughness,side:both?THREE.DoubleSide:THREE.FrontSide
      });
      const mesh=new THREE.Mesh(geom,material);
      mesh.name=name;
      root.add(mesh);
    }
  };
}

export function createProp() {
  const root=new THREE.Group();
  root.name='무너진 절벽 아래';
  const rock=batch(root,'Weathered greywacke',.94);
  const chips=batch(root,'Fresh fissures and sunlit edges',.92,true);
  const grass=batch(root,'Tufts of rock fescue',.78,true);
  const lichen=batch(root,'Sulphur lichen on ledges',.98,true);
  let state=81375;
  const rnd=()=> (state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
  const jitter=(s=1)=>s*(rnd()*2-1);
  const palette=[0x7b8683,0x667582,0x878d8f,0x918774,0x627384,0x988d7a,0x747681];

  function tuft(p,height,count=9) {
    for(let i=0;i<count;i++) {
      const a=i*2.399+jitter(.35),s=sin(a),q=cos(a);
      const h=height*(.65+.61*rnd()),len=h*(.3+.53*rnd()),width=h*(.056+rnd()*.048);
      const shift=V(h*jitter(.2),-.033,h*jitter(.2)).add(p);
      const hi=C(rnd()<.45?0xe2d66d:0xbfce64);
      let prev;
      for(const t of [0,.52,.84,1]) {
        const stem=V(s*len*t*t,h*t,q*len*t*t).add(shift);
        const color=C(0x265538).lerp(hi,t*t);
        const row=[];
        for (const u of [-1,0,1]){
          const w=width*(1-.99*t*t);
          const fold=u===0?w*.47:0;
          const point=stem.clone().add(V(q*w*u+s*fold,0,-s*w*u+q*fold));
          row.push(grass.point(point,color.clone().multiplyScalar(u===-1?.72:1),(u+1)/2,t));
        }
        if(prev) for(let j=0;j<2;j++) grass.quad(prev[j],prev[j+1],row[j+1],row[j]);
        prev=row;
      }
    }
  }

  function plate(center,p0,p1,tone,size) {
    const u=p0.clone().sub(center),v=p1.clone().sub(center);
    const a=rnd()*.24+.26,b=rnd()*.17+.11;
    const p=center.clone().addScaledVector(u,a).addScaledVector(v,b);
    p.y+=.004;
    const hub=lichen.point(p,C(tone),.5,.5);
    const row=[];
    for(let i=0;i<9;i++){
      const angle=2*PI*i/9,r=size*(.78+.41*rnd());
      const pt=p.clone().addScaledVector(u,r*cos(angle)).addScaledVector(v,r*sin(angle));
      row.push(lichen.point(pt,C(tone).multiplyScalar(.93+jitter(.13)),.5+cos(angle)*.5,.5+sin(angle)*.5));
    }
    for(let i=0;i<9;i++)lichen.tri(hub,row[i],row[(i+1)%9]);
  }

  function block(x,y,z,width,height,depth,yaw,slope,shift,shade,moss=false) {
    const large=width>.75, q=cos(yaw),s=sin(yaw);
    const base=C(palette[shade%palette.length]).multiplyScalar(1+jitter(.1));
    const shadow=C(0x2c394b),bright=C(0xc4af8d);
    // Skew the footprint, then plane off each corner twice to expose the fracture.
    const corners=[[-.34,.49],[.26,.48],[.49,.28],[.5,-.2],
      [.28,-.49],[-.32,-.48],[-.49,-.19],[-.5,.29]];
    const shape=corners.map(([u,v])=>({
      u:u+jitter(.064),v:v+jitter(.064),dart:jitter(.21),cut:.033+rnd()*.33,
      lip:.13+rnd()*.18, line:jitter(.084),head:jitter(.10),
      tint:.94+jitter(.225),green:moss?Math.max(0,rnd()*1.65-.25):0
    }));
    const profile=large?[
      [0,.78,.18],[.066,.972,.23],[.118,1,.48],
      [.4,.986,.6],[.43,.989,.65],[.65,.975,.73],
      [.81,.981,.83],[.962,.847,.89],[1,.755,1]
    ]:[[0,.75,.24],[.13,1,.52],[.57,.945,.68],[.91,.735,.9],[1,.56,1]];
    function corner(i,j){
      const w=shape[(i+8)%8];
      const [h,r,light]=profile[j];
      const tilt=w.u*slope+w.v*.12+w.head;
      const f=1+(h-.25)*w.dart - Math.max(0,(h-.62)/.38)*(w.cut-.165);
      const u=w.u*r*f+shift*(h-.12);
      const v=w.v*r*f-.064*h;
      const t=h+(j===3||j===4?w.line:0)*(large?.83:0);
      const yy=height*(t*(1+tilt)-(j===profile.length-3?w.lip*.2:0));
      const p=V(x+q*u*width+s*v*depth,y+yy,z-s*u*width+q*v*depth);
      const color=shadow.clone().lerp(base,light).multiplyScalar(w.tint);
      if(h<.08)color.multiplyScalar(.72);
      if(h>.65)color.lerp(bright,(h-.65)*.77);
      if(large && j===4)color.lerp(C(0xbcaa90),.02+rnd()*.055);
      if(h>.65 && moss) color.lerp(C(h>.945?0x8c9c41:0x526944),Math.min(1,w.green*(h-.65)*4.4));
      return {p,color};
    }
    const rows=profile.map((_,j)=>{
      const pts=shape.map((w,i)=>corner(i,j)),ring=[];
      for(let i=0;i<8;i++) {
        const center=pts[i],last=pts[(i+7)%8],next=pts[(i+1)%8];
        const bevel=large?.088:.145;
        for(const adjacent of [last,next]){
          const f=bevel*(1+shape[i].dart*2);
          const p=center.p.clone().lerp(adjacent.p,f);
          const color=center.color.clone().lerp(adjacent.color,f);
          ring.push({p,color});
        }
      }
      return ring;
    });
    // Each broad face uses an explicit planar normal. Bevel normals blend with it.
    for(let i=0;i<16;i++){
      const after=(i+1)%16,isBevel=i%2===0;
      let prev;
      for(let j=0;j<rows.length;j++){
        const a=rows[j][i],b=rows[j][after];
        const tint=(isBevel?1.14:1)*(1+.07*sin(3*i));
        const sides=[a,b].map((w,k)=>rock.point(w.p,w.color.clone().multiplyScalar(tint),
          (i+k)/8+.31*x,.16+.61*profile[j][0]+.044*sin((i+k)*PI*.25+x*2)));
        if(prev)rock.quad(prev[0],prev[1],sides[1],sides[0]);
        prev=sides;
      }
    }
    const top=rows[rows.length-1];
    for(const isTop of [false,true]){
      const loop=isTop?top:rows[0],p=V(0,0,0);
      loop.forEach(w=>p.add(w.p));
      p.multiplyScalar(1/16);
      if(isTop)p.y+=.029*height;
      const hub=rock.point(p,isTop?base.clone().lerp(C(moss?0x8c9c42:0xbbab8c),moss?.74:.3):shadow,.5,.5);
      const ring=loop.map(w=>rock.point(w.p,w.color,.5+(w.p.x-p.x)/width,.5+(w.p.z-p.z)/depth));
      for(let i=0;i<16;i++){
        const k=(i+1)%16;
        if(isTop)rock.tri(hub,ring[i],ring[k]);
        else rock.tri(hub,ring[k],ring[i]);
        if(moss && isTop && i%2===1 && rnd()<.58){
          plate(p,loop[i].p,loop[k].p,0x9d9f4d,.106);
          plate(p,loop[i].p,loop[k].p,0x798c4b,.075);
        }
      }
    }
    if(large) {
      // Recessed looking, tapered cracks are drawn along the actual cut facets.
      for(const side of [1,3,13]) {
        if(side!==1&&rnd()>.6) continue;
        let u=.25+.4*rnd(),last;
        const fissure=height>1.42&&((side===1&&x<0)||(side===3&&x>0));
        const steps=3+Math.floor(4*rnd());
        for(let k=0;k<=steps;k++) {
          const row=rows[rows.length-1-k];
          const a=row[side].p,b=row[side+1].p;
          const edge=b.clone().sub(a);
          const out=V(-edge.z,0,edge.x).normalize().multiplyScalar(.013);
          const p=a.clone().lerp(b,u).add(out);
          const size=.015*(1-.96*k/steps);
          const tangent=edge.clone().normalize();
          const stripe=fissure?[[-size*.96,0x313745],[size*.58,0x343943],[size*1.42,0xafa68b]]
            .map(([d,col],i)=>chips.point(p.clone().addScaledVector(tangent,d),C(col),i*.5,k/steps)):null;
          if(last&&fissure)for(let i=0;i<2;i++)chips.quad(stripe[i],stripe[i+1],last[i+1],last[i]);
          last=stripe;
          u=Math.max(.13,Math.min(.85,u+jitter(.136)));
        }
      }
    }
    return top;
  }

  // Overhanging back wall, broken shoulder and progressively finer scree.
  block(-.91,0,-.70,2.55,2.34,1.85,-.13,-.15,.058,1);
  const lip=block(-.86,1.85,-.76,2.41,1.46,1.91,-.1,-.23,-.094,2,true);
  block(.78,0,-.78,1.58,2.55,1.62,.09,-.43,-.13,6,true);
  block(-2.1,0,-.42,1.25,2.27,1.51,-.29,.26,.148,0,true);
  block(1.73,0,-.59,1.36,1.81,1.43,.2,-.58,-.22,4);
  const shelf=block(-1.47,0,.24,1.56,1.41,1.38,.17,.45,-.16,4,true);
  block(-.31,0,.34,1.43,1.08,1.4,-.22,-.69,.19,5);
  const fallen=block(.99,0,.5,1.59,1.37,1.28,.31,.4,.18,2,true);
  block(2.02,0,.12,1.22,.88,1.16,-.23,-.54,.16,5);
  block(-2.26,0,.64,.98,.95,1.08,.33,.34,.08,3);
  block(-1.21,0,1.1,.93,.62,1.02,.37,.41,.15,0);
  block(.39,0,1.24,1.13,.54,.85,-.38,-.31,.09,6);
  block(1.69,0,1.05,1.01,.61,.91,.29,-.37,.22,3);
  for(const [x,z,scale] of [[-2.7,.29,.61],[-1.96,1.25,.52],[-.7,1.37,.44],[-.19,1.02,.65],
      [.12,1.84,.3],[.97,1.45,.33],[2.32,.69,.68],[2.71,.22,.35],[-2.56,-1,.43],[1.86,-1.26,.7]]){
    for(let i=0;i<3;i++){
      const d=scale*[1,.52,.31][i];
      block(x+i*scale*.36,0,z+i*.28*scale,d,d*(.51+.37*rnd()),d*.83,jitter(.94),jitter(.7),jitter(.1),Math.floor(7*rnd()));
    }
  }
  tuft(lip[2].p,.29,10);
  tuft(lip[0].p,.21,6);
  tuft(shelf[3].p,.285,9);
  tuft(fallen[0].p,.24,8);
  tuft(V(-1.71,.01,1.53),.39,11);
  tuft(V(-.45,.01,1.51),.36,11);
  tuft(V(1.25,.01,1.54),.4,15);
  tuft(V(2.56,.01,.63),.46,12);
  for(const [x,z,h] of [[-.72,1.01,.46],[-2.13,1.13,.33],[-2.65,.65,.34],
    [.84,1.24,.38],[2.22,.67,.3],[1.93,-1.05,.42],[.06,1.52,.24],[-1.64,-1.36,.26]]){
    tuft(V(x,.013,z),h);
  }
  for(const mesh of [rock,chips,grass,lichen])mesh.finish();
  root.children[0].material.map=mineralMap();
  // Remove the few centimetres of blade overlap below the root plane.
  const blades=root.children[2].geometry.attributes.position;
  for(let i=0;i<blades.count;i++)if(blades.getY(i)<0)blades.setY(i,0);
  return root;
}
