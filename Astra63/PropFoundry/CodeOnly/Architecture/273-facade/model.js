import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 아치형 대문 · centre on wall plane Z=0 with threshold on Y=0.
// Door opening width 2 m. The semicircle starts at 1.66 m, radius 1 m.
// The projecting masonry fits below a 3 m floor, with a 0.20 m wall at its waist.
export const view = [.39,.215,1];
const {sin,cos,PI,sqrt,abs}=Math;
const V=(...n)=>new THREE.Vector3(...n);
const C=n=>new THREE.Color(n);
const arcY=1.66;
const crown=x=>arcY+sqrt(Math.max(0,.988**2-x*x));

function surface(wood,rand) {
  const tile=document.createElement('canvas');
  tile.width=wood?1024:512; tile.height=wood?1536:512;
  const c=tile.getContext('2d');
  const w=tile.width,h=tile.height;
  c.fillStyle=wood?'#eee4dc':'#eeeae3';
  c.fillRect(0,0,w,h);
  if(wood) {
    // Four cuts of the same timber. The grain parts around individual knots.
    for(let i=0;i<4;i++) {
      c.save(); c.translate(i*256,0);
      c.beginPath(); c.rect(0,0,256,h); c.clip();
      const knots=Array.from({length:1+i%2},(_,j)=>[52+rand()*156,95+628*j+rand()*390,13+rand()*16]);
      for(let j=0;j<66;j++) {
        const center=rand()*256,phase=rand()*6;
        const width=1.25+rand()**3*14;
        const start=-200+rand()*h,length=160+rand()*1100;
        c.beginPath();
        for(let k=0;k<=56;k++) {
          const t=k/56,y=start+t*length;
          let x=center+sin(phase+y*.013)*3+sin(y*.017)*4+sin(y*.003+i)*12;
          for(const [kx,ky,r] of knots) {
            const dx=x-kx,dy=y-ky;
            x+=Math.sign(dx)*r*1.6*Math.exp(-dx*dx/2700-dy*dy/(r*r*6));
          }
          c.lineTo(x+sin(PI*t)*width,y);
        }
        c.lineWidth=width;
        c.strokeStyle=rand()<.5?'#fff6cf78':'#63301b29'; c.stroke();
      }
      for(const [x,y,r] of knots) {
        for(let j=4;j>=0;j--) {
          c.beginPath(); c.ellipse(x-j*.8,y-j*2,r*(.38+.25*j),r*(.51+.39*j),.04,0,PI*2);
          c.fillStyle=j?'#75432a1a':'#6a35197d'; c.fill();
          c.strokeStyle=j%2?'#82402c48':'#fff0d267'; c.lineWidth=2.5; c.stroke();
        }
      }
      c.restore();
    }
  } else {
    // A quiet, mottled stone wash and occasional shallow chisel marks.
    for(let i=0;i<610;i++) {
      const x=rand()*w,y=rand()*h,r=rand()**3*45+1;
      c.beginPath(); c.ellipse(x,y,r,r*(.17+rand()*.63),rand()*.4,0,2*PI);
      c.fillStyle=rand()<.48?'#fffdd93a':'#75665514'; c.fill();
    }
  }
  const t=new THREE.CanvasTexture(tile);
  t.wrapT=t.wrapS=THREE.RepeatWrapping;
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  return t;
}

export function createProp() {
  const root=new THREE.Group(); root.name='아치형 대문';
  let seed=273;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const batches=[];
  function material(name,roughness,metalness=0,map=null) {
    const bin={geos:[],mat:new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true})};
    batches.push(bin); return bin;
  }
  const stone=material('Warm ashlar limestone · worn and dressed',.89,0,surface(false,rand));
  const timber=material('Quarter-sawn oak · honey stain',.71,0,surface(true,rand));
  const iron=material('Hammered iron · blue-black scale',.47,.55);
  const brass=material('Aged brass · burnished pulls and pins',.34,.69);
  const mortar=material('Recessed joints · cool sand and lime',.94);

  function add(g,b,col,paint) {
    if(g.index) g=g.toNonIndexed();
    g.clearGroups();
    const pos=g.attributes.position,normal=g.attributes.normal;
    const colors=[];
    for(let i=0;i<pos.count;i++) {
      const c=C(col);
      if(paint) paint(c,pos.getX(i),pos.getY(i),pos.getZ(i),normal.getX(i),normal.getY(i),
        normal.getZ(i),g.attributes.uv,i);
      colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    b.geos.push(g);
  }
  function cut(poly,z,d,r) {
    const shape=new THREE.Shape(poly.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,steps:1,curveSegments:1,
      bevelEnabled:r>0,bevelSegments:1,bevelSize:r,bevelThickness:r});
    g.translate(0,0,z-d*.5+r);
    return g;
  }
  function rect(a,b,c,d) {return [[a,b],[c,b],[c,d],[a,d]];}
  function rod(a,b,r,bin,col,n=10) {
    const dir=b.clone().sub(a),p=a.clone().lerp(b,.5);
    const tube=new THREE.CylinderGeometry(r,r,dir.length(),n);
    tube.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
    tube.translate(p.x,p.y,p.z);
    add(tube,bin,col);
  }
  function rivet(x,y,z,r,b=iron,col='#857969') {
    const g=new THREE.SphereGeometry(r,7,4);
    g.scale(1,1,.58); g.translate(x,y,z);
    add(g,b,col);
  }
  function chipped(p,size) {
    return p.flatMap(([x,y],i)=>{
      const l=p[(i+p.length-1)%p.length],r=p[(i+1)%p.length];
      return [l,r].map(([a,b])=>{
        const f=Math.min(.26,size*(.1+1.3*rand())/Math.hypot(a-x,b-y));
        return [x+(a-x)*f,y+(b-y)*f];
      });
    });
  }
  const shades=['#9f9888','#aaa594','#9e9789','#b3ab98','#999587','#a5a08f'];
  function block(outline,depth,bevel,base=shades[Math.floor(rand()*shades.length)]) {
    const du=rand(),dv=rand();
    add(cut(chipped(outline,bevel*1.32),0,depth,bevel),stone,base,(c,x,y,z,nx,ny,nz,uv,i)=>{
      uv.setXY(i,x*1.82+z*.65+du,y*1.85+z*.92+dv);
      c.multiplyScalar((.73+.25*Math.min(1,y/.68))*(1+ny*.055+.04*nx)*(.85+.15*Math.min(1,abs(z)*5)));
    });
  }
  function arch(a,b,inner,outer,n) {
    const p=[];
    for(let i=0;i<=n;i++) {
      const t=a+(b-a)*i/n;
      p.push([inner*cos(t),arcY+inner*sin(t)]);
    }
    for(let i=n;i>=0;i--) {
      const t=a+(b-a)*i/n;
      p.push([outer*cos(t),arcY+outer*sin(t)]);
    }
    return p;
  }
  // The jambs and springer blocks are full depth, including the rear reveal.
  add(cut(arch(0,PI,.997,1.24,39),0,.317,0),mortar,'#685d4d');
  for(let k=0;k<13;k++) {
    const b=k===6?.059:rand()*.013;
    block(arch(k*PI/13+.017,(k+1)*PI/13-.017,.999+(k===6?-.036:.012),1.244+b,3),
      k===6?.474:.381+rand()*.032,.014,k===6?'#c2b296':undefined);
  }
  for(const s of [-1,1]) {
    add(cut(rect(.999*s,0,1.247*s,1.66),0,.32,0),mortar,'#67574a');
    block(rect(.98*s,.016,1.307*s,.195),.484,.016,'#938e82');
    block(rect(.99*s,.226,1.279*s,.283),.435,.011);
    for(let i=0;i<4;i++) {
      const y=.303+i*.302;
      block(rect(1.008*s,y+.019,(1.25+rand()*.013)*s,y+.281),.372+rand()*.033,.014);
    }
    block(rect(.998*s,1.523,1.283*s,1.561),.43,.01);
    block(rect(.967*s,1.59,1.314*s,1.645),.479,.012,'#b5a993');
  }
  block(rect(-.976,.01,.976,.043),.41,.01,'#a29e8f');

  function wood(panel,z,d,color,index,u0,v0,angle=0,len=.158,back=false) {
    const offset=rand(),grain=.29+rand()*.117;
    add(cut(panel,z,d,.006),timber,color,(c,x,y,h,nx,ny,nz,uv,i)=>{
      const u=(cos(angle)*(x-u0)+sin(angle)*(y-v0))/len;
      const v=-sin(angle)*(x-u0)+cos(angle)*(y-v0);
      uv.setXY(i,(index%4+.045+.91*u)/4,offset+v*grain);
      let t=(.62+.38*Math.min(1,y/.66))*(.63+.37*abs(nz));
      if(!back) {
        t*=.65+.35*Math.min(1,Math.max(0,(crown(x)-y)*6),Math.max(0,(1-abs(x))*9));
        t*=.87+.11*sin(5*x+index*1.57)+.05*cos(6*y+index*1.2);
      }
      c.multiplyScalar(t);
    });
  }
  const planks=['#a45d2b','#a05625','#ad652c','#b56d30','#a55c2c','#b36b35','#a95f27'];
  for(const s of [-1,1]) {
    const leaf=childPanel(s);
    add(cut(leaf,0,.053,0),mortar,'#462716');
    for(let i=0;i<6;i++) {
      const l=.018+i*.161,r=l+.144;
      const poly=[[s*l,.066],[s*r,.066]];
      for(let t=0;t<=6;t++) {
        const x=r+(l-r)*(t/6);
        poly.push([s*x,crown(x)-.004]);
      }
      wood(poly,0,.127+rand()*.006,planks[(i*3+(s<0?1:0))%7],i+(s<0?1:0),s<0?-r:l,0);
    }
    const strap=(poly,z,d,col='#34404a',bevel=.006)=>{
      add(cut(poly.map(([x,y])=>[s*x,y]),z,d,bevel),iron,col,
        (c,x,y,h,nx,ny,nz)=>c.multiplyScalar(1+.31*(1-abs(nz))+.11*ny));
    };
    for(const y of [.406,1.472]) {
      const edge=[[.176,0],[.246,.064],[.33,.037],[.665,.055],[.747,.08],[.798,.054],[.979,.068],[.979,0]];
      const blade=edge.concat(edge.slice(1,-1).reverse().map(([x,y])=>[x,-y]));
      strap(blade.map(([x,h])=>[x,y+h]),.081,.042);
      strap([[.916,y-.069],[.959,y-.125],[1.064,y-.106],[1.064,y+.106],[.959,y+.125],[.916,y+.069]],.133,.148,'#38434a');
      for(const x of [.264,.478,.738,.863]) rivet(s*x,y,.107,.023,iron,'#98866a');
      rod(V(.961*s,y-.12,.199),V(.961*s,y+.12,.199),.041,iron,'#4b5358');
      for(const k of [-1,1]) {
        const h=y+.094*k;
        rod(V(.961*s,h-.012,.199),V(.961*s,h+.012,.199),.046,brass,'#c88f4a');
      }
    }
    // Iron bosses with hand-worn brass ring knockers.
    const y=1.048,x=.19;
    const shield=[[x,y+.173],[x+.111,y+.072],[x+.089,y-.019],[x+.1,y-.113],[x,y-.219],
      [x-.1,y-.113],[x-.089,y-.019],[x-.111,y+.072]];
    strap(shield,.083,.041,'#37434b');
    for(const k of [-1,1]) {
      rivet((x+.073*k)*s,y+.031,.108,.014,brass,'#e9b969');
      rivet((x+.061*k)*s,y-.096,.108,.014,brass,'#d4a35a');
    }
    rivet(x*s,y+.037,.113,.062,brass,'#cc9046');
    rod(V(x*s,y+.037,.109),V(x*s,y+.037,.186),.037,iron,'#534b3e');
    const loop=new THREE.TorusGeometry(.089,.018,7,24);
    loop.scale(1,1.135,1); loop.rotateX(-.095);
    loop.translate(s*x,y-.064,.168);
    add(loop,brass,'#d19846');
    rivet(x*s,y+.037,.183,.033,brass,'#e2aa56');
    if(s===1) {
      strap([[.157,.755],[.191,.796],[.228,.755],[.232,.663],[.191,.636],[.154,.665]],.08,.033);
      rivet(.192,.738,.099,.018,iron,'#161b1d');
      strap([[.192,.74],[.21,.68],[.174,.68]],.102,.012,'#141514',.001);
    }
    // Rear bracing rises from the hinge side towards the centre seam.
    for(const [j,h] of [.4,1.468,1.942].entries()) {
      const l=j===2?.04:.039,r=j===2?.884:.95;
      const poly=rect(s*l,h-.069,s*r,h+.069);
      wood(poly,-.098,.077,'#8e4e23',j,s<0?-l:l,h+.069,PI/2,.138,true);
      for(const x of [l+.076,r-.069]) rivet(s*x,h,-.139,.02,iron,'#6c6050');
    }
    const low=V(.855*s,.477,0),high=V(.104*s,1.394,0);
    const perp=high.clone().sub(low).normalize(); const u=V(perp.y,-perp.x,0);
    const p=low.clone().addScaledVector(u,-.057);
    const brace=[p,p.clone().addScaledVector(u,.114),high.clone().addScaledVector(u,.057),high.clone().addScaledVector(u,-.057)];
    wood(brace.map(a=>[a.x,a.y]),-.102,.072,'#965426',3,p.x,p.y,Math.atan2(u.y,u.x),.114,true);
    for(const h of [.11,.89]) {
      const a=low.clone().lerp(high,h); rivet(a.x,a.y,-.142,.02);
    }
    strap(rect(.096,.823,.203,1.051),-.111,.103);
    for(const h of [.864,1.016]) rivet(s*.15,h,-.168,.019,brass,'#cb9a5a');
  }
  rod(V(-.302,.936,-.144),V(.265,.936,-.144),.034,iron,'#687176');
  rod(V(-.265,.936,-.144),V(-.265,1.051,-.186),.023,iron,'#555963');
  rivet(-.265,1.051,-.189,.036,brass,'#d09b53');
  function childPanel(s) {
    const points=[[s*.006,.06],[s*.979,.06]];
    for(let j=0;j<=40;j++) {
      const x=.979-j*(.973/40); points.push([x*s,crown(x)-.01]);
    }
    return points;
  }
  for(const {geos,mat} of batches) {
    const item=new THREE.Mesh(mergeGeometries(geos),mat);
    item.name=mat.name; root.add(item);
  }
  return root;
}
