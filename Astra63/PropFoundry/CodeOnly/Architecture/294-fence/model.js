import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 돌담 모서리. Pivot at the intersection of the two wall centre lines, on grade.
// Both 2 m arms terminate flush at x = -2 and z = -2. The 0.5 m wide coping is 1 m high.
export const view=[.78,.56,1];

export function createProp(){
  const wall=new THREE.Group();
  wall.name='돌담 모서리';
  const {sin,cos,PI}=Math,C=n=>new THREE.Color(n),V=(...a)=>new THREE.Vector3(...a);
  let seed=710603;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+rand()*(b-a);
  // Soft washes and the occasional pale mineral seam on the broad dressed faces.
  const tile=document.createElement('canvas');
  tile.width=tile.height=512;
  const brush=tile.getContext('2d');
  brush.fillStyle='#f5f1ee';brush.fillRect(0,0,512,512);
  for(let k=0;k<1450;k++){
    const x=rand()*512,y=rand()*512,r=k<260?range(12,85):range(1.5,12);
    brush.fillStyle=rand()<.58?'#6b533c0c':'#ffffe935';
    brush.beginPath();
    for(let a=0;a<9;a++){
      const R=r*range(.68,1.22);
      brush.lineTo(x+R*cos(a*.698),y+R*.52*sin(a*.698)+.25*R*cos(a*.698));
    }
    brush.fill();
  }
  for(let i=0;i<11;i++){
    const x=range(-200,512),y=rand()*512;
    brush.strokeStyle=i%2?'#fffdda67':'#886a5212';brush.lineWidth=range(1,5);
    brush.beginPath();
    for(let j=0;j<7;j++)brush.lineTo(x+j*47,y+j*9+range(-10,10));
    brush.stroke();
  }
  const stoneMap=new THREE.CanvasTexture(tile);
  stoneMap.wrapS=stoneMap.wrapT=THREE.RepeatWrapping;
  stoneMap.colorSpace=THREE.SRGBColorSpace;stoneMap.anisotropy=4;
  function style(name,map=null){
    return new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.93,side:THREE.DoubleSide,map});
  }
  const face=style('Split fieldstone',stoneMap),cap=style('Buff granite coping',stoneMap);
  const joint=style('Shadowed lime pointing'),stem=style('Oxidised climbing stems'),ivy=style('Evergreen ivy');
  const slots=new Map();
  function put(m,g){
    if(!slots.has(m))slots.set(m,[]);
    slots.get(m).push(g);
  }
  function mesh(m,xyz,rgb,uv,ix){
    const g=new THREE.BufferGeometry();
    for(const [id,a,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(id,new THREE.Float32BufferAttribute(a,n));
    g.setIndex(ix);g.computeVertexNormals();put(m,g);return g;
  }
  const grade=[0,.287,.545,.824,1];
  function bed(n,x,z){
    if(!Number.isInteger(n))return .5*(bed(n-.5,x,z)+bed(n+.5,x,z));
    const h=grade[n];
    if(n===0||n===4)return h;
    const amp=n===3?.013:.028;
    return h+amp*(.64*sin(6*x+5*z+2*n)+.43*cos(9*x-7*z-4*n));
  }
  const palette=[0x8d8074,0x99927f,0x938267,0x84807c,0x74716b,0x756e66,0x987c68,0x6b736f,0x847567,0x7e7e73];
  const topTones=[0xae9a80,0xa79782,0xa4957d,0x9a8975,0xb49f85];
  // Each quoin is cut from the same piece that turns the corner. Bed lines
  // continue around it, and the next course laps over the previous end joint.
  function block(x0,x1,z0,z1,lo,hi,shade){
    const top=hi===4,W=x1-x0,D=z1-z0,H=(hi-lo)*.255;
    const tone=C((top?topTones:palette)[shade%(top?topTones:palette).length]);
    const plane=[],xyz=[],rgb=[],uv=[],ix=[];
    const bevel=Math.min(W*.094,D*.095,H*(top?.095:.15))*range(.83,1.13);
    const rim=top?.006:.014;
    for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const cx=sx<0?x0:x1,cz=sz<0?z0:z1;
      const w=Math.min(.26*W,range(.021,.086)*(top?.65:1));
      const d=Math.min(.26*D,range(.021,.086)*(top?.65:1));
      const turn=sx===sz;
      const dx=range(.001,rim),dz=range(.001,rim);
      const a=[cx-sx*dx,cz-sz*(d+dz)],b=[cx-sx*(w+dx),cz-sz*dz];
      const mid=[cx-sx*(dx+.23*w),cz-sz*(dz+.25*d)];
      const mx=range(.34,.65),mz=range(.34,.65);
      const along=turn?[x0+mx*W,cz-sz*range(0,rim*.6)]:[cx-sx*range(0,rim*.6),z0+mz*D];
      plane.push(...(turn?[a,mid,b,along]:[b,mid,a,along]));
    }
    const layers=[[0,1.18,.66],[.061,.45,.86],[.144,.069,.95],[.51,.0,1],
      [.852,.079,1.01],[.946,.39,1.06],[1,1.08,1.04]];
    const size=plane.length;
    const blemish=Array.from({length:size},()=>[rand(),range(-.017,.017),range(-.017,.017),range(.9,1.09)]);
    const chisel=Math.floor(rand()*size),crease=rand()>.5?0:1;
    const slopeX=range(-.024,.024),slopeZ=range(-.023,.023);
    const u0=rand(),v0=rand();
    function vertex(x,y,z,c){
      xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);
      uv.push(u0+1.26*x-.74*z,v0+1.34*y+.55*z+.45*x);
    }
    for(let j=0;j<layers.length;j++){
      const [q,inset,k]=layers[j];
      for(let i=0;i<size;i++){
        const [x,z]=plane[i],[nick,dx,dz,light]=blemish[i];
        const sx=2*(x-x0)/W-1,sz=2*(z-z0)/D-1;
        const edgeDist=Math.min(Math.abs(chisel-i),size-Math.abs(chisel-i));
        const gouge=Math.max(0,1-edgeDist*.68)*Math.max(0,1-3.8*Math.abs(q-crease));
        const trim=bevel*(inset*(.72+nick*.55)+1.45*gouge);
        const cutX=x0===-2&&x-x0<.026,cutZ=z0===-2&&z-z0<.026;
        const drift=top?.25:1;
        let px=cutX?-2:THREE.MathUtils.clamp(x-trim*sx+(slopeX+dx)*drift*(q-.5)+range(-.003,.003),x0+.002,x1-.002);
        let pz=cutZ?-2:THREE.MathUtils.clamp(z-trim*sz+(slopeZ+dz)*drift*(q-.5)+range(-.003,.003),z0+.002,z1-.002);
        if(top&&j===3){
          if(x1===.25&&i===7)px=.25;
          if(x0===-.25&&i===15)px=-.25;
          if(z1===.25&&i===11)pz=.25;
          if(z0===-.25&&i===3)pz=-.25;
        }
        const bottom=bed(lo,px,pz)+(lo===0?0:.004+nick*.004);
        const summit=bed(hi,px,pz)-(top?0:.003+.004*nick);
        const shift=(dx+dz)*drift*sin(q*PI)*.54;
        const y=THREE.MathUtils.lerp(bottom,summit,q)+shift;
        let c=tone.clone().multiplyScalar(k*light*range(.938,1.047));
        if(lo===0)c.lerp(C(0x524b32),.41*(1-q));
        if(gouge>.15)c.lerp(C(0x716458),.32*gouge);
        if(j===5)c.lerp(C(0xf9d69b),.08*nick);
        vertex(px,y,pz,c);
        if(j!==0){
          const a=(j-1)*size+i,b=(j-1)*size+(i+1)%size;
          if((i+j)%2===0)ix.push(a,a+size,b,b,a+size,b+size);
          else ix.push(a,b+size,b,a,a+size,b+size);
        }
      }
    }
    for(const end of [0,1]){
      const x=.5*(x0+x1),z=.5*(z0+z1),j=end?hi:lo,idx=xyz.length/3;
      vertex(x,bed(j,x,z)+(j===4||j===0?0:(end?-.002:.002)),z,tone.clone().multiplyScalar(end?1.02:.84));
      const offset=end?size*(layers.length-1):0;
      for(let i=0;i<size;i++){
        const a=offset+i,b=offset+(i+1)%size;
        ix.push(idx,end?b:a,end?a:b);
      }
    }
    mesh(top?cap:face,xyz,rgb,uv,ix);
  }
  function batch(zAxis,y,nodes,tones,double=-1){
    for(let i=0;i<nodes.length-1;i++){
      const r=y===3?.25:range(.207,.219),lo=nodes[i],hi=nodes[i+1];
      const bounds=zAxis?[-r,r,lo,hi]:[lo,hi,-r,r];
      if(i===double){
        block(...bounds,y,y+.5,tones[i]);
        block(...bounds,y+.5,y+1,tones[i]+4);
      }else block(...bounds,y,y+1,tones[i]);
    }
  }
  batch(false,0,[-2,-1.56,-.88,-.46,.216],[3,2,5,1]);
  batch(true,0,[-2,-1.42,-1.04,-.66,-.216],[9,6,0,4],2);
  batch(false,1,[-2,-1.29,-.77,-.216],[8,1,7],1);
  batch(true,1,[-2,-1.65,-1.22,-.56,.216],[3,0,9,2]);
  batch(false,2,[-2,-1.61,-1.07,-.42,.216],[2,7,0,3]);
  batch(true,2,[-2,-1.43,-.82,-.216],[8,1,4],1);
  batch(false,3,[-2,-1.41,-.86,-.25],[4,1,2]);
  batch(true,3,[-2,-1.55,-.93,-.345,.25],[2,0,3,1]);
  // Inset pointing closes all gaps through the wall, including the end cuts.
  for(const [w,d,x,z] of [[2.106,.234,-.936,0],[.234,1.872,0,-1.053]]){
    const g=new THREE.BoxGeometry(w,.919,d);
    g.translate(x,.4595,z);
    const attr=g.attributes.position;
    const cols=[];
    for(let i=0;i<attr.count;i++)cols.push(...C(attr.getY(i)===0?0x2f2823:0x3a342e).toArray());
    g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));put(joint,g);
  }
  // The stems emerge from mortar directly under the coping. Foliage stays
  // within its overhang so the corner can be repeated against plain modules.
  function runner(side,pts,sz){
    const cast=(x,y,z)=>side?V(z,y,x):V(x,y,z);
    const path=new THREE.CatmullRomCurve3(pts.map(([x,y],i)=>cast(x,i===0&&y>.8?.846:y,.228)),false,'catmullrom',.47);
    const stalk=new THREE.TubeGeometry(path,18,.0056*sz,5,false);
    const bark=[];
    for(let i=0;i<stalk.attributes.position.count;i++)bark.push(...C(0x767130).toArray());
    stalk.setAttribute('color',new THREE.Float32BufferAttribute(bark,3));put(stem,stalk);
    const count=Math.ceil(path.getLength()/(sz*.052));
    const leaves=[0x44702e,0x52812c,0x637823,0x36652a,0x738439,0x386330];
    for(let i=0;i<count;i++){
      const t=(i+.25)/count,p=path.getPoint(t),o=side?p.z:p.x;
      const angle=(i%2?1:-1)*range(.55,1.29),s=sz*range(.093,.157)*(1-t*.4);
      const shape=[[-.01,0],[-.47,-.043],[-.57,.23],[-.38,.33],[-.58,.684],[-.22,.57],[0,1],
        [.24,.56],[.57,.67],[.38,.33],[.55,.24],[.45,-.034]];
      const xyz=[],rgb=[],uv=[],ix=[];
      const color=C(leaves[Math.floor(rand()*leaves.length)]);
      const place=(x,y,z,c)=>{
        const a=o+s*(x*cos(angle)+y*sin(angle));
        const b=p.y+s*(x*sin(angle)-y*cos(angle));
        const v=cast(a,b,.228+z);
        xyz.push(...v.toArray());rgb.push(...c.toArray());uv.push(x+.5,y);
      };
      place(0,.32,.021,color.clone().lerp(C(0xbbc33c),.42));
      for(let k=0;k<shape.length;k++){
        const [x,y]=shape[k];
        place(x,y,range(-.004,.009)+.007*y,color.clone().multiplyScalar(.75+.58*y+.33*x));
        ix.push(0,k+1,1+(k+1)%shape.length);
      }
      mesh(ivy,xyz,rgb,uv,ix);
    }
  }
  runner(false,[[-.318,.812],[-.22,.753],[-.235,.607],[-.131,.521],[-.127,.37],[-.074,.269]],1.04);
  runner(false,[[-.25,.728],[-.4,.642],[-.47,.665],[-.56,.565],[-.69,.581]],.79);
  runner(true,[[-1.475,.82],[-1.39,.749],[-1.21,.729],[-1.146,.563],[-1.033,.476]],.89);
  runner(true,[[-1.43,.776],[-1.56,.665],[-1.63,.571]],.73);
  const bounds=new THREE.Box3();
  for(const [mat,geos] of slots){
    const g=mergeGeometries(geos,false);
    g.computeBoundingBox();bounds.union(g.boundingBox);
    const part=new THREE.Mesh(g,mat);
    part.name=mat.name;wall.add(part);
    for(const a of geos)a.dispose();
  }
  return wall;
}
