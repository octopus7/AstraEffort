import * as THREE from 'three';

// 아치 돌다리. Span along X, 8 m between landing faces. Seat the bridge on
// the streambed (y=0). Both approach paths meet it at y=.62, clear width 3 m.
export const view = [.415, .247, 1];
const {sin,cos,sqrt,PI,min,max,abs}=Math;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const clamp=t=>min(1,max(0,t));
const mix=(a,b,t)=>a+(b-a)*t;
function deck(x){
  const k=cos(PI*x/8);
  return .62+1.94*k*(1+.165*(1-k));
}
const span=2.887, rise=1.66, spring=.091;
const archX=3.363, archY=2.086;

function limestone(rnd){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  const w=canvas.width=canvas.height=512,ctx=canvas.getContext('2d');
  ctx.fillStyle='#f8f5ee';ctx.fillRect(0,0,w,w);
  // Broad chisel planes, a few finer mineral inclusions and chipped edges.
  for(let i=0;i<240;i++){
    const x=rnd()*w,y=rnd()*w,r=i<80?8+rnd()*53:2+rnd()*10;
    const a=rnd()*6.28;
    ctx.fillStyle=i%3 ? 'rgba(97,81,67,.078)' : 'rgba(255,255,255,.51)';
    ctx.beginPath();
    for(let j=0;j<6;j++){
      let t=a+j*PI/3;
      ctx.lineTo(x+r*cos(t)*(1+.41*rnd()),y+r*.48*sin(t));
    }
    ctx.fill();
  }
  for(let i=0;i<41;i++){
    const x=rnd()*w,y=rnd()*w,r=4+rnd()*16;
    ctx.fillStyle='rgba(87,69,57,.31)';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.62*r,y-2);
    ctx.lineTo(x+r,y+2);ctx.lineTo(x+.17*r,y+4);ctx.fill();
    ctx.fillStyle='rgba(255,255,245,.85)';
    ctx.fillRect(x,y+4,r*.53,1.5);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;
  tex.name='Limestone | cleft and dressed planes';tex.anisotropy=4;
  return tex;
}

class Masonry {
  constructor(){this.p=[];this.c=[];this.uv=[];this.f=[];}
  facet(points,colors,offset=0){
    const start=this.p.length/3;
    const normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
    const nx=abs(normal.x),ny=abs(normal.y),nz=abs(normal.z);
    for(let i=0;i<points.length;++i){
      const p=points[i],c=colors[i]||colors[0];
      this.p.push(p.x,p.y,p.z);this.c.push(c.r,c.g,c.b);
      this.uv.push((nx>max(ny,nz)?p.z:p.x)*.82+offset,(ny>max(nx,nz)?p.z:p.y)*.82+.32*offset);
    }
    for(let i=2;i<points.length;++i)this.f.push(start,start+i-1,start+i);
  }
  install(root,name,roughness,extra={}){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    geo.setIndex(this.f);geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...extra});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=name;root.add(mesh);
  }
}

export function createProp(){
  let state=34082;
  function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
  function sample(p){return C(p[Math.floor(rnd()*p.length)]).multiplyScalar(.94+.1*rnd());}
  const root=new THREE.Group();root.name='아치 돌다리';
  const stone=new Masonry(),foliage=new Masonry(),roots=new Masonry();
  const pale=[0xb5a888,0xbcac8f,0xcab998,0xb9b39d,0xc5b796];
  const ash=[0x908c7e,0x999588,0x969587,0x78807d,0xa99d8c,0x8c8b80];
  const granite=[0x817d71,0x817666,0x737972,0x918b77,0x767971];
  const pavement=[0xaca491,0xb0a588,0x989483,0xb4a994,0xb9ad92];
  const cool=C(0x656960);
  const dark=C(0x49473e);

  // A convex ashlar, outlined in the XY plane. Cut each corner back by a
  // different amount, then chamfer the front and rear arrises separately.
  function block(poly,z0,z1,color,b=.024,kind='wall'){
    const n=poly.length;
    const loop=poly.map(([x,y])=>new THREE.Vector2(x,y));
    const front=[],sides=[],u0=rnd();
    for(let i=0;i<n;i++){
      const p=loop[i],q=loop[(i+n-1)%n],r=loop[(i+1)%n];
      const prev=q.clone().sub(p),next=r.clone().sub(p);
      const len=min(prev.length(),next.length());
      prev.normalize();next.normalize();
      const cut=min(len*.235,b*(.63+rnd()*.97)*(rnd()<.095?1.8:1));
      const a=prev.clone().add(next);
      const inset=a.multiplyScalar(b/max(.25,abs(prev.x*next.y-prev.y*next.x)));
      for(const v of [prev,next]){
        sides.push(p.clone().addScaledVector(v,cut));
        front.push(p.clone().add(inset).addScaledVector(v,cut*.56));
      }
    }
    const rings=[front,sides,sides,front].map((set,j)=>set.map(p=>V(p.x,p.y,[z0,z0+b,z1-b,z1][j])));
    function pigment(p,j,i){
      const c=color.clone();
      const stain=clamp((.42-p.y+.08*sin(9*p.x+p.z*3))/.35);
      c.lerp(C(0x626341),.61*stain);
      if(kind==='course'||kind==='ring'){
        const moss=clamp(.72*cos(p.x*2.24+p.z*1.7)+.54*sin(p.y*6.1+p.x*.9)-.39);
        c.lerp(C(0x859242),moss*.52);
      }
      if(kind==='road')c.multiplyScalar(1-.39*clamp((abs(p.z)-1.07)/.45));
      if(kind==='vault')c.multiplyScalar(.74+.17*abs(p.z)/1.8);
      return c.multiplyScalar((j===0||j===3?1:.97)*(.94+.076*sin((i>>1)*1.63+u0*6.2)));
    }
    const tint=rings.map((set,j)=>set.map((p,i)=>pigment(p,j,i)));
    stone.facet([...rings[0]].reverse(),[...tint[0]].reverse(),u0);
    stone.facet(rings[3],tint[3],u0);
    for(let i=0;i<n*2;i++){
      const k=(i+1)%(n*2);
      for(let j=0;j<3;j++){
        const pts=[rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i]];
        const glint=j===1 ? .98 : 1.12;
        const cs=[tint[j][i],tint[j][k],tint[j+1][k],tint[j+1][i]].map(c=>c.clone().multiplyScalar(glint));
        stone.facet(pts,cs,u0);
      }
    }
  }
  function band(a,b,y0,y1,z0,z1,color,bevel,kind){
    const h=(y,x)=>typeof y==='function'?y(x):y;
    block([[a,h(y0,a)],[b,h(y0,b)],[b,h(y1,b)],[a,h(y1,a)]],z0,z1,color,bevel,kind);
  }
  function shoulder(sign,a,b){return sign>0?[a,b]:[-b,-a];}
  // The backing is a continuous mortared arch with a matching barrel vault.
  const body=new THREE.Shape();
  body.moveTo(-3.925,0);body.lineTo(-span-.032,0);
  for(let i=0;i<=40;i++){
    const t=PI*i/40;
    body.lineTo(-(span+.032)*cos(t),spring+(rise+.032)*sin(t));
  }
  body.lineTo(span+.032,0);body.lineTo(3.925,0);
  for(let i=40;i>=0;i--){
    const x=-3.925+i*.19625;body.lineTo(x,deck(x)-.057);
  }
  body.closePath();
  const core=new THREE.ExtrudeGeometry(body,{depth:3.5,bevelEnabled:false});
  core.translate(0,0,-1.75);
  const mortar=new THREE.Mesh(core,new THREE.MeshStandardMaterial({name:'Deep limestone joints',color:0x58564c,roughness:.94}));
  mortar.name='Vault | backing and mortar';root.add(mortar);

  // A segmented arch with a slightly raised central keystone. The inner
  // surfaces are lined with depthwise rows of wedge-shaped vault blocks.
  const count=19;
  function theta(i){
    const t=PI*i/count;
    return t+.11*sin(2*t);
  }
  function arc(a,r,h){return [-r*cos(a),spring+h*sin(a)];}
  for(let i=0;i<count;i++){
    const a=theta(i)+.0026,b=theta(i+1)-.0026,key=i===9;
    const outer=key ? .062 : 0;
    const ir=span-(key ? .038 : 0),ih=rise-(key ? .062 : 0);
    const wedge=[arc(a,ir,ih),arc(b,ir,ih),arc(b,archX+outer,archY+outer),arc(a,archX+outer,archY+outer)];
    const extra=key ? .08 : .018*rnd();
    for(const sign of [-1,1]){
      block(wedge,...shoulder(sign,1.305,1.858+extra),key?C(0xe0c99f):sample(pale),.028,'ring');
    }
    const cuts=[-1.302,-.437,.437,1.302];
    for(let k=0;k<3;k++)block(wedge,cuts[k]+.005,cuts[k+1]-.005,sample(ash),.019,'vault');
  }
  for(const sign of [-1,1]){
    band(...shoulder(sign,span-.045,archX+.055),0,.103,-1.886,1.886,sample(granite),.018);
  }
  // Irregular spandrel blocks tucked between the arch and the paving.
  for(const s of [-1,1]){
    const z=shoulder(s,1.62,1.795);
    for(const sign of [-1,1]){
      const stops=[0,.71,1.379,1.99,2.477,2.928,3.211,3.362];
      const boundary=x=>spring+archY*sqrt(max(0,1-(x/archX)**2))+.009;
      for(let k=0;k<stops.length-1;k++){
        const [a,b]=shoulder(sign,stops[k]+.006,stops[k+1]-.006);
        band(a,b,boundary,x=>deck(x)-.169,...z,sample(granite),.011,'course');
      }
      const [a,b]=shoulder(sign,3.37,4);
      band(a,b,0,.325,...z,sample(ash),.019);
      band(a,b,.333,x=>deck(x)-.116,...z,sample(ash),.014);
    }
    // Two offset masonry courses and a separate continuous top coping.
    function row(parts,lo,hi,d0,d1,palette,bevel,stagger=false){
      const width=6.785/parts;
      let x=-3.392;
      const n=parts+(stagger?1:0);
      for(let i=0;i<n;i++){
        const next=i===n-1?3.392:-3.392+width*(i+1-(stagger ? .52:0))+(rnd()-.5)*.046;
        const h=(rnd()-.5)*.018;
        const depth=shoulder(s,d0,d1+.011*rnd());
        band(x+.006,next-.006,t=>deck(t)+lo,t=>deck(t)+hi+h,...depth,sample(palette),bevel,'course');
        x=next;
      }
    }
    row(12,-.164,.018,1.5,1.886,pale,.022);
    row(11,.02,.254,1.519,1.818,ash,.021);
    row(11,.257,.481,1.519,1.818,ash,.022,true);
    row(10,.484,.64,1.5,1.872,pale,.032);
    // A darker spine behind the parapet joints.
    for(let i=0;i<20;i++){
      const x=-3.393+i*.3393,y=x+.3393;
      const [near,far]=shoulder(s,1.538,1.791);
      const a=V(x,deck(x)-.01,near),b=V(y,deck(y)-.01,near);
      const c=V(x,deck(x)+.588,near),d=V(y,deck(y)+.588,near);
      stone.facet([a,c,d,b],[dark]);
      stone.facet([V(x,a.y,far),V(y,b.y,far),V(y,d.y,far),V(x,c.y,far)],[dark]);
    }
  }
  // Broad, level terminal posts meet the curved parapets.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const post=(width,thickness,low,high,mat,bev)=>{
      const x=shoulder(sx,3.67-width/2,3.67+width/2);
      const z=shoulder(sz,1.75-.427*thickness,1.75+.427*thickness);
      band(...x,low,high,...z,mat,bev,'course');
    };
    post(.66,.584,0,.224,cool,.031);
    post(.604,.526,.226,.444,sample(granite),.026);
    post(.573,.492,.447,.77,sample(ash),.026);
    post(.584,.485,.773,1.12,sample(ash),.027);
    post(.591,.483,1.123,1.474,sample(ash),.028);
    post(.629,.54,1.477,1.594,sample(granite),.019);
    post(.659,.577,1.598,1.82,sample(pale),.045);
  }
  // Both landing faces are dressed, even if buried into the riverbanks.
  for(const side of [-1,1]){
    const [a,b]=shoulder(side,3.876,4);
    for(let row=0;row<2;row++){
      let z=-1.533;
      const n=5+row;
      for(let i=0;i<n;i++){
        const end=i===n-1?1.533:-1.533+.6132*(i+1-.48*row);
        band(a,b,.251*row,.251*(row+1)-.004,z+.004,end-.004,sample(row?ash:granite),.016,'course');
        z=end;
      }
    }
  }
  // Staggered paving with slightly worn edges, flush landings at x=±4.
  for(let k=0;k<8;k++){
    const z=-1.5+k*.375;
    const N=11+(k%2);
    let x=-4;
    for(let i=0;i<N;i++){
      const y=i===N-1?4:-4+8*(i+1-(k%2 ? .5:0))/11+.103*(rnd()-.5);
      const h=.009*rnd();
      band(x+(i ? .006:0),y-(i===N-1?0:.006),a=>deck(a)-.137,a=>deck(a)+h*clamp(4-abs(a)),z+.005,
        z+.37,sample(pavement),.019,'road');
      x=y;
    }
  }

  // A few self-sown ivy trails cascade from damp coping joints.
  function blade(p,L,angle,dir,seed){
    const along=V(sin(angle),-cos(angle),0),across=V(cos(angle),sin(angle),0);
    const poly=[[0,0],[-.36,-.124],[-.53,.235],[-.34,.27],[-.33,.58],
      [0,1],[.34,.57],[.33,.32],[.52,.195],[.3,-.093]];
    const points=poly.map(([x,y])=>p.clone().addScaledVector(across,L*x)
      .addScaledVector(along,y*L).add(V(0,0,L*dir*(.088*sin(x*4+seed)+.053*y))));
    const center=p.clone().addScaledVector(along,L*.33).add(V(0,0,L*dir*.222));
    const col=sample([0x4d7934,0x688936,0x668634,0x406127,0x829b31]);
    const mid=col.clone().lerp(C(0xc4c957),.46);
    for(let j=0;j<points.length;j++){
      const i=(j+1)%points.length;
      foliage.facet([center,points[j],points[i]],[mid,col,col.clone().multiplyScalar(.87+.24*sin(i))]);
    }
  }
  function ivy(x,s,len,angle,scale){
    const y0=deck(x)+.635;
    const z0=1.897;
    const points=[];
    for(let i=0;i<8;i++){
      const t=i/7;
      points.push(V(x+angle*t+.041*sin(8*t),y0-t*len,s*(z0+.014*sin(8*t))));
    }
    const a=V(x-.041,y0-.021,s*1.772),b=V(x-.025,y0+.025,s*1.873);
    const c=V(x+.01,y0,s*1.9);
    roots.facet([a,b,c,c.clone().add(V(.021,0,0)),b.clone().add(V(.02,0,0))],[C(0x556227)]);
    for(let i=0;i<7;i++){
      const p=points[i],q=points[i+1];
      roots.facet([p,q,q.clone().add(V(.014,0,0)),p.clone().add(V(.014,0,0))],[C(0x566027)]);
      for(const d of [-1,1]){
        const a=p.clone().lerp(q,d===1 ? .5:0);
        a.z+=s*.014;
        blade(a,scale*(.76+.27*rnd())*(1-.048*i),d*(.6+rnd()*.77),s,6*rnd());
      }
    }
    blade(points[7],scale*.58,0,s,4);
  }
  ivy(-2.781,1,1.19,-.186,.173);
  ivy(-2.668,1,.761,.186,.147);
  ivy(-2.994,1,.641,-.11,.14);
  ivy(1.344,1,.91,.22,.142);
  ivy(1.462,1,.52,.24,.155);
  ivy(2.702,-1,1.39,.266,.18);
  ivy(2.594,-1,.991,-.251,.158);
  ivy(-1.127,-1,.552,.091,.13);

  function tuft(x,y,z,s){
    for(let k=0;k<10;k++){
      const a=2*PI*rnd(),r=s*(.36+.68*rnd());
      const dir=V(cos(a),0,sin(a)),perp=V(-sin(a),0,cos(a));
      const p=V(x,y-.023,z).addScaledVector(dir,.013);
      const mid=p.clone().addScaledVector(dir,.36*r).add(V(0,r*.69,0));
      const tip=mid.clone().addScaledVector(dir,.59*r).add(V(0,r*(.81-rnd()*.86),0));
      const l=mid.clone().addScaledVector(perp,.013),h=mid.clone().addScaledVector(perp,-.013);
      const c=sample([0x738033,0x949638,0x667934,0x849e3c]);
      foliage.facet([p,l,h],[C(0x475329),c,c]);
      foliage.facet([l,tip,h],[c,C(0xc2bc52),c]);
    }
  }
  for(const [x,s,size] of [[-2.73,1,.177],[1.38,1,.12],[-.674,1,.082],[-1.35,-1,.114],
      [2.717,-1,.156],[-3.28,-1,.109],[3.29,1,.082]]){
    tuft(x,deck(x)+.622,1.77*s,size);
  }
  for(const [x,s] of [[2.37,-1],[-1.56,1],[-3.35,1],[.46,-1],[3.34,1]]){
    tuft(x,deck(x),s*1.489,.136);
  }

  stone.install(root,'River limestone | chiseled masonry',.82,{map:limestone(rnd)});
  foliage.install(root,'Ivy | fresh leaves',.68,{side:THREE.DoubleSide});
  roots.install(root,'Ivy | stems',.86,{side:THREE.DoubleSide});
  return root;
}
