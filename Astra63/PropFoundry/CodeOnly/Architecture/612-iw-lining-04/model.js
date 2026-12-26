import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.43,.27,1];

// Fixed 4 m bay, x = -2..2. Floor datum y = 0, head at y = 3.
// Stand on z = 0, finished face +Z. 0.124 m stiles on 0.286 m deep anchor shoes.
export function createProp(){
  const root=new THREE.Group();
  root.name='Warehouse security partition';
  const pi=Math.PI;
  const batches=new Map();
  let seed=612;
  function next(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function stockMap(isOak){
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=768;
    const c=canvas.getContext('2d');
    c.fillStyle=isOak?'#eac6a4':'#e5e5da';c.fillRect(0,0,256,768);
    if(isOak){
      for(let i=0;i<530;i++){
        const x=next()*256,y=next()*960-200,len=16+next()**3*376;
        c.fillStyle=i%3?'#702b1437':'#fff2c762';
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,y+len*.25,x-1,y+len);
        c.quadraticCurveTo(x-2,y+len*.5,x,y);c.fill();
      }
      for(let j=0;j<6;j++){
        const x=next()*236+10,y=next()*702+31;
        for(let k=4;k>0;k--){
          c.beginPath();c.ellipse(x,y,2*k,5*k,.04,0,2*pi);
          c.fillStyle=k===1?'#69351894':k%2?'#995b3366':'#fbd39977';c.fill();
        }
      }
    }
    for(let i=0;i<1100;i++){
      const x=i%2?next()**4*252:256-next()**4*252;
      c.fillStyle=i%3?'#74452952':'#fff9de81';
      c.fillRect(x,next()*768,next()*3+.4,next()**4*26+.8);
    }
    const shade=c.createLinearGradient(0,0,0,768);
    shade.addColorStop(0,'#351f17aa');shade.addColorStop(.13,'#45251004');
    shade.addColorStop(.81,'#4c2b1607');shade.addColorStop(1,'#2c1d1588');
    c.fillStyle=shade;c.fillRect(0,0,256,768);
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    return t;
  }
  const mat=(name,color,roughness,metalness,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const paint=stockMap(false),grain=stockMap(true);
  const green=mat('Old teal oil paint','#255052',.52,.34,paint);
  const raised=mat('Polished green enamel edges','#43807c',.46,.36,paint);
  const shadow=mat('Black iron in channels','#283e42',.69,.5);
  const zinc=mat('Drawn zinc coated wire','#92a7aa',.45,.67);
  const zincBack=mat('Oxidised wire reverse','#768e92',.56,.59);
  const cap=mat('Bronzed gussets','#96704e',.53,.61);
  const brass=mat('Burnished brass dome nuts','#e4ae60',.37,.68);
  const cleat=mat('Machined shoe bolts','#a4b2aa',.43,.64);
  const oak=['#de985c','#c48b55','#d89862','#e1a868'].map((tone,i)=>mat('Oak kickboard grade '+(i+1),tone,.78,0,grain));
  function add(m,g,x=0,y=0,z=0,rz=0,rx=0){
    if(rx)g.rotateX(rx);
    if(rz)g.rotateZ(rz);
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function piece(m,x,y,z,w,h,d,b=.004){
    const g=new RoundedBoxGeometry(w,h,d,1,b);
    if(m.map){
      const {uv,position:p}=g.attributes;
      const u0=next()*.29;
      for(let i=0;i<p.count;i++){
        const longitudinal=w>h?p.getX(i)/w:p.getY(i)/h;
        const across=w>h?p.getY(i)/h:p.getX(i)/w;
        uv.setXY(i,u0+.7*(across+.5),.5+longitudinal);
      }
    }
    add(m,g,x,y,z);
  }
  function rivet(x,y,z,r=.013,m=brass){
    add(m,new THREE.CylinderGeometry(r*.76,r,r*.7,8),x,y,z,0,Math.sign(z)*pi/2);
  }
  // The two wire runs are tangent at each intersection. Their cut ends seat
  // just inside the four rebates, including at the transom.
  function weave(x,lo,hi,pitch){
    const a=.898,b=(hi-lo)/2;
    for(let sign of [-1,1]){
      for(let n=-Math.floor((a+b)/pitch);n<=(a+b)/pitch;n++){
        const c=pitch*n,left=Math.max(-a,-b-c),right=Math.min(a,b-c);
        if(right-left<.015) continue;
        const u=(left+right)/2;
        add(sign>0?zinc:zincBack,new THREE.CylinderGeometry(.0076,.0076,(right-left)*Math.SQRT2,6,1,true),
          x+u,(hi+lo)/2+sign*(u+c),sign*.0076,-sign*pi/4);
      }
    }
  }
  function gusset(x,y,sx,sy,face){
    const profile=[[0,0],[.199,0],[.199,.047],[.052,.173],[0,.173]];
    const path=new THREE.Shape(profile.map(([px,py])=>new THREE.Vector2(px*sx,py*sy)));
    const g=new THREE.ExtrudeGeometry(path,{depth:.009,bevelSize:.002,bevelThickness:.002,bevelSegments:1});
    add(cap,g,x,y,face*.063-.0045);
    for(let [u,v] of [[.028,.028],[.151,.024],[.025,.126]])
      rivet(x+sx*u,y+sy*v,face*.071,.013);
  }
  for(let x of [-1.94,0,1.94]){
    const cx=x===0?0:Math.sign(x)*1.888;
    const shoeWidth=x===0?.292:.224;
    piece(shadow,cx,.016,0,shoeWidth,.032,.286,.006);
    piece(green,cx,.046,0,shoeWidth-.008,.03,.278,.005);
    piece(shadow,x,1.5,0,.119,2.94,.124,.006);
    for(let f of [-1,1]){
      piece(green,x,1.5,f*.061,.12,2.928,.016,.005);
      piece(raised,x,1.5,f*.072,.069,2.9,.01,.003);
      for(let y of [.116,.651,2.355,2.881]){
        piece(green,x,y,f*.074,.12,.109,.018,.005);
        rivet(x,y,f*.088,.021);
      }
      for(let bx of [-1,1]){
        add(cleat,new THREE.CylinderGeometry(.015,.017,.015,6),cx+bx*(shoeWidth/2-.035),.069,f*.106);
      }
    }
    piece(shadow,x,2.975,0,.12,.05,.176,.004);
    piece(raised,x,2.94,0,.12,.025,.16,.004);
  }
  for(let bay of [-1,1]){
    const x=.97*bay;
    piece(shadow,x,.345,0,1.826,.579,.032);
    for(let j=0;j<12;j++){
      const a=x+(j-5.5)*.1515;
      piece(oak[(j*3+(j>>2)+(bay===1?1:0))%4],a,.365,0,.15,.504,.058,.005);
    }
    weave(x,.687,2.318,.191);
    weave(x,2.392,2.866,.163);
    for(let [h,height] of [[.096,.11],[.654,.106],[2.355,.108],[2.913,.12]]){
      piece(green,x,h,0,1.825,height,.108,.006);
      for(let f of [-1,1]){
        piece(raised,x,h,f*.055,1.825,height*.55,.012,.0035);
        for(let dx of [-.56,.56])rivet(x+dx,h,f*.064,.014);
      }
    }
    for(let s of [-1,1]){
      const edge=x+s*.897;
      piece(green,edge,1.789,0,.037,2.176,.072,.003);
      for(let f of [-1,1]){
        gusset(x+s*.909,.623,-s,1,f);
        gusset(x+s*.909,2.387,-s,-1,f);
        piece(raised,x+s*.894,.372,f*.032,.033,.451,.021,.003);
        for(let y of [.216,.52])rivet(x+s*.894,y,f*.045,.011);
      }
    }
  }
  for(const [material,parts] of batches){
    const g=mergeGeometries(parts,false);
    const mesh=new THREE.Mesh(g,material);mesh.name=material.name;root.add(mesh);
    for(const p of parts)p.dispose();
  }
  return root;
}
