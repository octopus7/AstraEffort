import * as THREE from 'three';

// 4 x 4 m sidewalk corner, tangent to the -X and -Z cuts. Walking level y=0.
// Outer arris has a 3 m radius and 1 m straight leads. Corner centre (-1,-1).
export const view=[.29,1.29,1];

function grit(rand){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'),size=512;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'), image=ctx.createImageData(size,size);
  const a=Float32Array.from({length:65536},()=>rand()-.5);
  function cloud(u,v){
    const x=Math.floor(u),y=Math.floor(v);
    const p=(i,j)=>a[(i&255)+((j&255)<<8)];
    const f=u-x, g=v-y;
    return (p(x,y)*(1-f)+p(x+1,y)*f)*(1-g)+(p(x,y+1)*(1-f)+p(x+1,y+1)*f)*g;
  }
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++){
    const t=cloud(i*.019,j*.021), sand=cloud(i*.25,j*.25);
    const layer=cloud(.03*i,.09*j+.03*i+t*2), fleck=rand();
    const v=228+26*(fleck-.5)+sand*24+layer*20+t*26-(fleck<.021?53:0);
    image.data[k++]=v+t*10;image.data[k++]=v;image.data[k++]=v-t*12;image.data[k++]=255;
  }
  ctx.putImageData(image,0,0);
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Open grain with pale bedding seams';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}
export function createProp() {
  const corner=new THREE.Group();
  corner.name='Radius corner with keyed kerbstones';
  const stream=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const rand=stream(3218599659);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const tex=grit(stream(192235)), Q=Math.PI/2;
  const P=[], T=[], V=[];
  const mk=(p,y,c,light=1)=>[p[0],y,p[1],c.r*light,c.g*light,c.b*light];
  let offset=[0,0];
  function tri(...vertices){
    for(const [x,y,z,r,g,b] of vertices){
      P.push(x,y,z); T.push(x+y+offset[0],z-y+offset[1]); V.push(r,g,b);
    }
  }
  function quad(a,b,c,d){tri(a,b,c);tri(c,d,a)}
  // Arc parameters continue into linear measures past the tangent points.
  function curve(r,t){
    if(t<0)return [r-1,t-1];
    if(t>Q)return [Q-t-1,r-1];
    return [r*Math.cos(t)-1,r*Math.sin(t)-1];
  }
  // Sweep a tooled profile along each stone, including the two rounded end joints.
  function block(inner,outer,begin,end,steps,tone,kind='flag',straight=false){
    const curved=!straight&&begin>=0&&end<=Q+.000001;
    const curb=kind==='curb', brick=kind==='brick', thin=kind==='filet';
    const scale=thin?.46:brick?.73:1;
    const floor=curb?-.224:-.128;
    const gap=.0046*scale, l=inner+gap, h=outer-(curb?0:gap);
    const C=new THREE.Color(tone).multiplyScalar(.946+rand()*.108);
    const top=curb?-.003:!inner&&begin===0?0:-.001-rand()*.004;
    const w=scale*(.012+rand()*.004);
    const profile=[
      [l,floor,.5],[l,top-1.37*w,.68],[l+.3*w,top-.36*w,.995],
      [l+w,top,1.12],[l+w*1.75,top,.945],[h-(curb?.059:w*1.75),top,.972],
      ...(curb?[[h-.044,top,1.105],[h-.025,-.005,1.02],[h-.011,-.017,.94],
        [h-.003,-.034,.9],[h,-.053,.82],[h,-.169,.76],[h,-.179,.66]]:
        [[h-w,top,1.11],[h-.29*w,top-.36*w,1],[h,top-1.37*w,.72]]),
      [h,floor,.49]
    ];
    const path=straight?((r,t)=>[r-1,t-1]):curve;
    const unit=curved?(l+h)/2:1;
    const bevel=(gap+w)/unit;
    const stations=[[begin+gap/unit,1],[begin+(gap+.29*w)/unit,.32]];
    for(let j=0;j<=steps;j++)stations.push([begin+bevel+(end-begin-2*bevel)*j/steps,0]);
    stations.push([end-(gap+.29*w)/unit,.32],[end-gap/unit,1]);
    offset=[rand(),rand()];
    let prev;
    for(let j=0;j<stations.length;j++){
      const [t,round]=stations[j];
      const row=profile.map(([r,y,shade],index)=>{
        const wear=Math.max(0,1-(top-y)/(.04*scale));
        const corner=index<=1||index>=profile.length-2;
        const s=t+(corner?(j===0?.44:j===stations.length-1?-.44:0):0)*w/unit;
        return mk(path(r,s),y-round*w*wear, C,shade*(1-round*wear*.19)*(.977+rand()*.047));
      });
      const m=row.length;
      if(prev)for(let k=0;k<m;k++){
        const q=(k+1)%m;
        quad(prev[k],row[k],row[q],prev[q]);
      }
      if(j===0||j===stations.length-1){
        const center=mk(path((l+h)/2,t),(floor+top)*.5,C,.65);
        for(let k=0;k<m;k++){
          const a=row[k],b=row[(k+1)%m];
          if(j===0)tri(center,a,b);else tri(center,b,a);
        }
      }
      prev=row;
    }
  }
  const stone=['#ccc0a7','#d2b990','#c4b192','#d8c09a','#bbb299','#ceb495'];
  const bricks=['#b6664b','#aa523c','#bb7252','#a85843','#c4724f'];
  const blue=['#7a909d','#7c8b93','#86949b','#84959c'];
  for(let k=0;k<2;k++)block(-1,0,-1+k*.5,-.5+k*.5,1,pick(stone),'flag',true);
  function course(a,b,radial,lead,palette,style){
    const count=Math.ceil(26/radial);
    for(let i=0;i<radial;i++){
      block(a,b,Q*i/radial,Q*(i+1)/radial,count,pick(palette),style);
    }
    for(let j=0;j<lead;j++){
      block(a,b,j/lead-1,(j+1)/lead-1,1,pick(palette),style);
      block(a,b,Q+j/lead,Q+(j+1)/lead,1,pick(palette),style);
    }
  }
  for(let k=0;k<5;k++)course(k*.458,(k+1)*.458,k+1,k%2?1:2,stone,'flag');
  course(2.29,2.365,6,2,['#505f65','#455961'],'filet');
  course(2.365,2.595,19,5,bricks,'brick');
  course(2.595,2.67,6,2,['#505f65','#455961'],'filet');
  course(2.67,3,6,1,blue,'curb');
  // The haunch is recessed behind the bullnose so that its vertical face is exposed.
  const lime=new THREE.Color('#61584c');
  const loop=[[-2,-2],curve(2.925,-1)];
  for(let j=0;j<=48;j++)loop.push(curve(2.925,Q*j/48));
  loop.push(curve(2.925,Q+1));
  const bed=mk([-1,-1],-.093,lime,.75), sub=mk([-1,-1],-.224,lime);
  for(let i=0;i<loop.length;i++){
    const a=loop[i],b=loop[(i+1)%loop.length];
    const p=mk(a,-.093,lime,.76),q=mk(b,-.093,lime,.76);
    const r=mk(a,-.224,lime,1.32),s=mk(b,-.224,lime,1.32);
    tri(bed,q,p);tri(sub,r,s);quad(r,p,q,s);
  }
  const surface=new THREE.BufferGeometry();
  for(const [n,a,w] of [['position',P,3],['color',V,3],['uv',T,2]])
    surface.setAttribute(n,new THREE.Float32BufferAttribute(a,w));
  surface.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({name:'Buff sandstone, fired clay and blue kerbstone',vertexColors:true,map:tex,bumpMap:tex,bumpScale:.0016,roughness:.85});
  corner.add(new THREE.Mesh(surface,mat));
  // Small leaded iron cramps bridge the cut joints of the radius kerb.
  const iron=new THREE.MeshStandardMaterial({name:'Oxidised wrought iron ties',color:'#505353',metalness:.57,roughness:.65});
  const pins=new THREE.MeshStandardMaterial({name:'Worn iron pin heads',color:'#907963',metalness:.62,roughness:.51});
  const shape=new THREE.Shape();
  [[-.085,-.031],[-.060,-.031],[-.04,-.016],[.04,-.016],[.06,-.031],[.085,-.031],
    [.085,.031],[.06,.031],[.04,.016],[-.04,.016],[-.06,.031],[-.085,.031]]
    .forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));
  shape.closePath();
  const staple=new THREE.ExtrudeGeometry(shape,{depth:.006,bevelSize:.002,bevelThickness:.0016,bevelSegments:1});
  staple.rotateX(-Math.PI/2);
  const bolt=new THREE.CylinderGeometry(.011,.013,.004,8);
  for(let j=0;j<=6;j++){
    const theta=Q*j/6,[x,z]=curve(2.82,theta);
    const tie=new THREE.Group();
    tie.position.set(x,-.008,z); tie.rotation.y=-theta-Q;
    tie.add(new THREE.Mesh(staple,iron));
    for(const side of [-1,1]){
      const pin=new THREE.Mesh(bolt,pins);pin.position.set(side*.065,.006,0);tie.add(pin);
    }
    corner.add(tie);
  }
  return corner;
}
