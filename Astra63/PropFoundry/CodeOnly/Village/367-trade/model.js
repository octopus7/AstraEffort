import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 동전 쟁반 | A money changer's walnut tray with a stitched teal leather inset.
// Dimensions below in millimetres. The recessed foot lands at y=0.
export const view = [.32,.84,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='동전 쟁반';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  const TAU=2*Math.PI;
  let seed=76779;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bins=[[],[],[],[],[],[]];
  const materials=[
    ['Rubbed walnut and ebonized foot',.47,.03],
    ['Peacock teal calfskin and linen',.82,0],
    ['Brushed brass handles and binding',.32,.7],
    ['Hammered wheat gold',.32,.76],
    ['Weathered sterling silver',.34,.78],
    ['Red copper pennies',.4,.71]
  ];
  let xf=new THREE.Matrix4();
  function put(g,mat,color){
    if(color){
      const attr=g.attributes.position,colors=[];
      for(let i=0;i<attr.count;i++){
        const v=V().fromBufferAttribute(attr,i);
        const tint=typeof color==='function'?color(v):C(color);
        colors.push(...tint.toArray());
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    g.applyMatrix4(xf);
    bins[mat].push(g.index?g.toNonIndexed():g);
  }
  function ellipsoid(mat,col,p,r,ry=0,res=10){
    const g=new THREE.SphereGeometry(1,res,Math.max(4,Math.floor(res*.5)));
    g.scale(...r);g.rotateY(ry);g.translate(...p);
    put(g,mat,col);
  }
  function pipe(mat,color,path,rad,samples=12,sides=8){
    const curve=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    const g=new THREE.TubeGeometry(curve,samples,rad,sides,false);
    put(g,mat,color);
  }
  // Sweep a turned profile around either a rounded rectangle or a coin.
  // The colour of each shoulder is painted separately to retain the wear line.
  function sweep(mat,rings,point,gain,N,cap=true){
    const pts=[],uv=[],index=[],shade=[];
    rings.forEach(([r,y,tone],j)=>{
      for(let i=0;i<N;i++){
        const v=point(i,r,y),id=j*N+i;
        shade.push(...C(tone).multiplyScalar(gain(i,j,v)).toArray());
        pts.push(...v.toArray());uv.push(i/N,j/(rings.length-1));
        if(j===0)continue;
        const prev=i?id-1:id+N-1;
        index.push(prev-N,prev,id-N,id-N,prev,id);
      }
    });
    for(const row of cap?[0,rings.length-1]:[]){
      const k=row*N;
      for(let i=2;i<N;i++)
        if(row)index.push(k,k+i,k+i-1);
        else index.push(k,k+i-1,k+i);
    }
    const g=new THREE.BufferGeometry();
    for(const [id,vec,size] of [['position',pts,3],['uv',uv,2],['color',shade,3]])
      g.setAttribute(id,new THREE.Float32BufferAttribute(vec,size));
    g.setIndex(index);g.computeVertexNormals();
    put(g,mat);
  }
  // The corner arcs join long straight rails at their tangencies.
  function outline(i,r,y){
    const q=Math.floor(i/16),k=i%16;
    const sx=[1,-1,-1,1][q],sz=[1,1,-1,-1][q];
    const theta=(q+Math.min(1,k/8))*Math.PI/2;
    const t=Math.max(0,(k-8)/8);
    return V(104*sx*(q%2?1:1-2*t)+r*Math.cos(theta),y,
      60*sz*(q%2?1-2*t:1)+r*Math.sin(theta));
  }
  function frame(mat,rings){
    sweep(mat,rings,outline,(i,j,p)=>mat===0?
      .72+.115*Math.sin(5.4*p.y+.038*p.x+.035*p.z)+.05*Math.sin(i*4.72):
      .97+.03*Math.sin(i*.85),64,mat!==2);
  }
  frame(0,[[15,0,'#382426'],[17,0,'#462723'],[19,1,'#673123'],[19.8,3,'#5a2b24'],[20,4,'#432022']]);
  frame(0,[
    [18,3,'#382127'],[22,3,'#532620'],[25,3.8,'#7d3d24'],[29,6,'#a85b30'],
    [31,7.6,'#904627'],[32,10,'#6f3322'],[36,14,'#834426'],[39,19,'#ad5930'],
    [42.6,22,'#a9582a'],[44,24,'#5f3025'],[45,25,'#994323'],[46,26.5,'#b46734'],
    [46,28,'#b35c35'],[45,29.4,'#c97f42'],[43.5,30.3,'#ca7945'],[41,30.4,'#a65932'],
    [38.5,29.4,'#73351d'],[36,27.7,'#8d4529'],[34,26,'#aa6338'],
    [32.5,24,'#8b4524'],[31.7,22.8,'#ae6034'],[30,20,'#88412a'],[24,15,'#632b22'],[19,13.9,'#4b2c25'],[18,13,'#361e22']
  ]);
  frame(2,[[42.7,30.15,'#9a572b'],[42.44,30.7,'#f3c780'],[41.5,30.77,'#dda751'],[41.2,30.2,'#9a572b']]);
  frame(2,[[42,21.9,'#753717'],[43.9,22.7,'#b5722f'],[44.6,24.4,'#ebb556'],[44.4,24.9,'#f6cc83'],[43,25,'#92602f']]);
  frame(2,[[30,7.4,'#a8793b'],[31.7,7.8,'#d6984c'],[32.3,9,'#efc575'],[31,9.6,'#a86634']]);
  frame(1,[[16,13.6,'#122c32'],[18.5,13.9,'#102e32'],[18.5,14.65,'#164040'],
    [17,15.4,'#1d5853'],[15,15.6,'#27635e'],[11,15.6,'#215754'],[10,15.2,'#103737'],
    [8.5,15.45,'#204e4d'],[7,15.6,'#184f4c']]);
  const floor=15.6;
  const stitchPath=[];
  for(let i=0;i<64;i++)stitchPath.push(outline(i,14,15.52));
  const seam=new THREE.CurvePath();
  stitchPath.forEach((a,i)=>seam.add(new THREE.LineCurve3(a,stitchPath[(i+1)%64])));
  for(let i=0;i<76;i++){
    const a=seam.getPoint(i/76),b=seam.getPoint((i+.65)/76);
    const dir=b.clone().sub(a);
    ellipsoid(1,'#c39a5d',a.lerp(b,.5).toArray(),[dir.length()*.51,.49,.58],-Math.atan2(dir.z,dir.x),6);
  }
  // D-shaped brass side handles and turned wooden grips.
  for(const s of [-1,1]){
    const rail=[-1,1];
    for(const t of rail){
      const plate=new THREE.CylinderGeometry(9.1,8.3,2.7,16);
      plate.rotateZ(-s*1.01);
      plate.translate(s*145.4,21.2,t*47);
      put(plate,2,'#be8039');
      pipe(2,'#dba44c',[[s*144,20.8,t*47],[s*154,22.8,t*47],[s*164,29,t*45],
        [s*171,34,t*39],[s*174,35,t*31],[s*174,35,t*23]],3.8,14,8);
      for(const side of [-1,1])
        ellipsoid(2,'#f5c76e',[s*146,22,t*47+side*6.8],[1.7,1.55,1.7],0,8);
    }
    xf.makeRotationX(Math.PI/2).setPosition(s*174,35,0);
    const grip=[[4,-29,'#452423'],[6.2,-28,'#8f4623'],[6.1,-24,'#a96133'],
      [5.5,-21,'#69331f'],[6.4,-13,'#854126'],[7.05,0,'#a8582f'],
      [6.4,13,'#874225'],[5.5,21,'#703423'],[6.1,24,'#ab6333'],[6.2,28,'#914925'],[4,29,'#56241e']];
    const roll=(i,r,y)=>V(Math.cos(i*TAU/14)*r,y,Math.sin(i*TAU/14)*r);
    sweep(0,grip,roll,i=>.87+.21*Math.sin(i*4),14);
    for(const t of rail){
      const band=[[4,24,'#774627'],[6.15,24.1,'#e8aa4c'],[6.6,25,'#f3be68'],[6.6,28,'#cd8336'],[5.35,29,'#ffdc88'],[3.6,29.4,'#925223']];
      sweep(2,t===1?band:band.reverse().map(([r,y,c])=>[r,-y,c]),roll,()=>1,14);
    }
    xf.identity();
  }
  const dies=[
    [19.8,3.55,'#ecaa34','#a75d17','#ffdb79','#af681b'],
    [17.5,3.1,'#bbc5ce','#737a83','#f6f5ed','#757e8b'],
    [17.7,3.28,'#ce7544','#823e2d','#ffac6a','#994523']
  ];
  function coin(type,x,z,y,radian,visible,tilt=0,pitch=0){
    const [r,h,face,dark,edge,stamp]=dies[type],mat=type+3;
    xf.makeRotationFromEuler(new THREE.Euler(pitch,radian,tilt,'ZXY')).setPosition(x,y,z);
    const segments=visible?28:18;
    const jitter=Array.from({length:segments},()=>.984+.022*random());
    const profile=[[r-1.25,0,dark],[r-.42,.17,face],[r,.56,edge],[r,h-.63,dark],[r-.34,h-.33,face],
      [r-1.21,h-.06,edge]];
    if(visible)profile.push([r-2.3,h-.13,edge],[r-2.9,h-.48,stamp],[r-3.1,h-.86,dark],[r-4,h-.88,face]);
    const gain=.86+.19*random();
    sweep(mat,profile,(i,rad,y)=>V(Math.sin(-TAU*i/segments)*rad*jitter[i],y,
      Math.cos(-TAU*i/segments)*rad*jitter[i]),(i,j)=>gain*(j===3&&i%2?.78:1),segments);
    if(!visible)return;
    const level=h-.9;
    // The three dies use wheat ears, pierced lozenges and ring punches.
    if(type===0){
      pipe(mat,stamp,[[0,level,10],[-.85,level,4],[0,level,-7]],1.25,5,5);
      pipe(mat,edge,[[0,level+.43,10],[-.85,level+.43,4],[0,level+.43,-7]],.83,5,5);
      for(let j=0;j<3;j++)for(const s of [-1,1]){
        const x=s*(3.74-j*.26)-.28,z=4.7-4.65*j;
        ellipsoid(mat,stamp,[x,level-.05,z],[4.75,.9,1.97],s*.67,8);
        ellipsoid(mat,edge,[x-.29,level+.28,z-.33],[4.23,1.04,1.47],s*.67,8);
      }
      ellipsoid(mat,edge,[0,level+.2,-8.5],[1.86,1.05,3.78],0,8);
      for(const s of [-1,1])ellipsoid(mat,edge,[s*10,level,0],[1.22,1.02,1.22],0,6);
    }else if(type===1){
      const pts=[[0,-10.2],[8.3,0],[0,10.2],[-8.3,0],[0,-10.2]];
      for(let i=1;i<5;i++){
        const a=pts[i-1],b=pts[i];
        pipe(mat,stamp,[[a[0],level,a[1]],[b[0],level,b[1]]],1.66,1,5);
        pipe(mat,edge,[[a[0],level+.5,a[1]],[b[0],level+.5,b[1]]],1.1,1,5);
      }
      ellipsoid(mat,edge,[0,level,0],[2.3,1.04,3.56],0,8);
    }else{
      for(const [radius,color,height] of [[6.4,stamp,.01],[6.05,edge,.56]]){
        const ring=new THREE.TorusGeometry(radius,1.3,5,14);
        ring.rotateX(-Math.PI/2);ring.translate(0,level+height,0);
        put(ring,mat,color);
      }
      for(let i=0;i<6;i++)ellipsoid(mat,edge,[10*Math.cos(i*TAU/6),level,10*Math.sin(i*TAU/6)],[1.24,1.05,1.24],0,6);
    }
  }
  function stack(kind,x,z,count,rotation){
    const h=dies[kind][1];
    for(let i=0;i<count;i++)
      coin(kind,x+(random()-.5)*3.2,z+(random()-.5)*3.2,floor+i*(h-.075),
        i<count-1?random()*6:rotation,i===count-1);
  }
  stack(0,-75,-27,10,.31);
  stack(0,-30,-42,7,-.81);
  stack(1,27,-37,6,-.28);
  stack(2,79,-12,4,-.45);
  stack(1,88,-51,1,.84);
  stack(0,-52,12,1,-.46);
  stack(1,-81,42,1,.48);
  stack(0,-27,45,1,1.24);
  stack(0,1,6,3,-.31);
  stack(2,74,34,1,.17);
  coin(1,47,36,floor+1.95,.35,true,.117,-.012);
  coin(2,40,-3,floor,.2,true);
  bins.forEach((parts,i)=>{
    const geo=mergeGeometries(parts);geo.scale(.001,.001,.001);
    const [name,roughness,metalness]=materials[i];
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness});
    mat.name=name;
    group.add(new THREE.Mesh(geo,mat));
  });
  return group;
}
