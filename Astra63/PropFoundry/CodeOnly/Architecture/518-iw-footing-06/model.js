import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Straight 4 m footing from x=-2 to +2. Top datum y=0, bed y=-0.6,
// width 0.6 m. The louvres drain towards the street (+Z).
export const view=[.47,.36,1];

function quarryGrain(rand){
  const c=document.createElement('canvas');
  c.width=c.height=768;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#efeeeb';ctx.fillRect(0,0,768,768);
  // Periodic clouds and mineral inclusions, at three different scales.
  for(const [n,size,strength] of [[360,52,.095],[5400,5,.18],[39000,1.45,.33]]){
    for(let i=0;i<n;i++){
      const x=rand()*768,y=rand()*768,w=(.25+rand())*size,h=w*(.16+rand()*.6);
      ctx.globalAlpha=rand()*strength;
      ctx.fillStyle=['#7b746e','#c6a680','#656465','#ffffff','#ffffff'][i%5];
      for(const dx of x+w>=768?[0,-768]:[0]){
        for(const dy of y+h>=768?[0,-768]:[0]){
          if(size>4){
            ctx.beginPath();ctx.ellipse(x+dx+w/2,y+dy+h/2,w/2,h/2,0,0,Math.PI*2);ctx.fill();
          }else ctx.fillRect(x+dx,y+dy,w,h);
        }
      }
    }
  }
  const texture=new THREE.CanvasTexture(c);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  return texture;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Ventilated granite footing • straight bay';
  const batches=new Map(),P=Math.PI;
  let n=47211;
  const rand=()=>(n=n*16807%2147483647)/2147483647;
  const texture=quarryGrain(rand);
  const mat=(name,color,roughness=.5,metalness=0,map=null)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const stone=mat('Warm grey split granite',0x998f80,.885,0,texture);
  stone.vertexColors=true;
  const mortar=mat('Warm hydraulic lime bedding',0xafa392,.97,0,texture);
  const frame=mat('Deep teal painted air brick',0x255052,.424,.4);
  const dark=mat('Graphite inside the duct',0x26383c,.61,.32);
  const ribs=mat('Weathered green cast arrises',0x427269,.47,.38);
  const blade=mat('Oiled iron weather vanes',0x233f43,.44,.52);
  const patina=mat('Old bronze bolt washers',0x8d5432,.51,.56);
  const brass=mat('Worn square brass heads',0xcc9853,.35,.65);

  function add(g,m,x=0,y=0,z=0,ax=0,az=0){
    if(g.index)g=g.toNonIndexed();
    if(ax)g.rotateX(ax);
    if(az)g.rotateZ(az);
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,b=0,a=0){
    add(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z,a);
  }

  // Course joints are continuous, but the centre is a real through-opening.
  for(const [x,y,w,h] of [[0,-.051,4,.102],[0,-.546,4,.108],
    [-1.289,-.297,1.422,.39],[1.289,-.297,1.422,.39]]){
    box(mortar,x,y,0,w,h,.542);
  }
  // Map the rock in metres, keeping each block's grain independent.
  function dress(geo,c,du,dv){
    if(geo.index)geo=geo.toNonIndexed();
    const {position:v,normal:n}=geo.attributes;
    const uv=[],cols=[];
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
      const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));
      uv.push(du+1.25*(X>Y&&X>Z?z:x),dv+1.25*(Y>X&&Y>Z?z:y));
      const damp=1-.17*Math.max(0,(-y-.42)/.18);
      cols.push(c.r*damp,c.g*damp,c.b*damp);
    }
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    add(geo,stone);
  }
  function block(l,r,low,high,depth,shade,rough=true){
    const left=l===-2?l:l+.005, right=r===2?r:r-.005;
    const base=low===-.6?low:low+.004,top=high===0?high:high-.004;
    const w=right-left,h=top-base;
    const tint=new THREE.Color(1.05+rand()*.1,1.04+rand()*.1,1.02+rand()*.12).multiplyScalar(shade);
    const u=rand(),v=rand();
    const g=new RoundedBoxGeometry(w,h,2*depth,1,.009);
    g.translate((left+right)/2,(top+base)/2,0);
    dress(g,tint,u,v);
    if(!rough)return;
    // Rock-faced central fields leave a narrow, dressed margin for the mason.
    for(const side of [-1,1]){
      const pos=[],W=w-.045,H=h-.052, slope=(x,y,t,b)=>{
        const z=side*(depth+t);
        return [(left+right)/2+x,(top+base)/2+y,z+b*side];
      };
      function tri(a,b,c){
        if(side===1)pos.push(...a,...b,...c);
        else pos.push(...a,...c,...b);
      }
      const nx=Math.ceil(W/.093),ny=Math.ceil(H/.079),grid=[],edge=[];
      for(let j=0;j<=ny;j++){
        const row=[];grid.push(row);
        for(let i=0;i<=nx;i++){
          const a=i===0||i===nx,b=j===0||j===ny;
          const x=((i+(a?0:.51*(rand()-.5)))/nx-.5)*W;
          const y=((j+(b?0:.54*(rand()-.5)))/ny-.5)*H;
          const p=slope(x-(a?Math.sign(x)*(.01+rand()*.016):0),
            y-(b?Math.sign(y)*(.007+rand()*.017):0),a||b?.006:.01,rand()*.007);
          row.push(p);
          if(a||b){
            const index=j===0?i:i===nx?nx+j:j===ny?2*nx+ny-i:2*nx+2*ny-j;
            edge[index]=[slope(x,y,-.002,0),p];
          }
          if(!i||!j)continue;
          const bl=grid[j-1][i-1],br=grid[j-1][i],tl=row[i-1];
          if(rand()>.5){tri(bl,br,p);tri(bl,p,tl);}
          else{tri(bl,br,tl);tri(br,p,tl);}
        }
      }
      for(let i=0;i<edge.length;i++){
        const [a,b]=edge[i],[d,c]=edge[(i+1)%edge.length];
        tri(a,d,c);tri(a,c,b);
      }
      const rock=new THREE.BufferGeometry();
      rock.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      rock.computeVertexNormals();
      dress(rock,tint,u,v);
    }
  }
  for(const [cuts,lo,hi,d,tone] of [
    [[-2,-1.405,-.744,.744,1.405,2],-.102,0,.3,1.14],
    [[-2,-1.72,-.793,.025,.793,1.72,2],-.6,-.492,.296,.95]
  ]){
    for(let i=1;i<cuts.length;i++)block(cuts[i-1],cuts[i],lo,hi,d,tone+.08*rand(),false);
  }
  for(const s of [-1,1]){
    for(const [a,b,depth,tone,split] of [[.578,.789,.296,1.15,false],
      [.789,1.297,.279,.99,true],[1.297,2,.28,1.025,true]]){
      block(s===1?a:-b,s===1?b:-a,-.492,-.102,depth,tone,split);
    }
  }
  // Continuous duct with an angle frame on both faces.
  for(const s of [-1,1]){
    box(dark,.564*s,-.297,0,.033,.39,.5);
    box(dark,0,-.297+s*.181,0,1.102,.031,.5);
    const z=s*.252;
    for(const t of [-1,1]){
      box(frame,0,-.297+t*.168,z,1.16,.055,.055,.005);
      box(ribs,0,-.297+t*.145,z+s*.024,1.112,.013,.014,.003);
      box(frame,t*.555,-.297,z,.051,.289,.055,.005);
      box(ribs,t*.532,-.297,z+s*.024,.014,.285,.014,.003);
    }
    for(let i=-2;i<=2;i++){
      const x=.268*i;
      if(Math.abs(i)<2){
        box(frame,x,-.297,z,.032,.317,.047,.005);
        box(ribs,x,-.297,z+.022*s,.014,.281,.011,.003);
      }
      for(const t of [-1,1]){
        const y=-.297+t*.168;
        add(new THREE.CylinderGeometry(.016,.016,.006,12),patina,x,y,z+s*.029,P/2);
        add(new THREE.CylinderGeometry(.0105,.0115,.009,6),brass,x,y,z+s*.035,P/2,i*.23);
      }
    }
  }
  // Packed, downward-facing weather blades with rolled leading edges.
  for(let i=0;i<4;i++){
    const y=-.402+i*.07;
    box(blade,0,y,.167,1.102,.012,.121,.004,.5236);
    box(ribs,0,y-.0295,.218,1.098,.015,.013,.0035);
  }
  for(let i=-5;i<=5;i++){
    box(dark,.091*i,-.297,-.218,.011,.31,.023,.003);
  }
  for(const [material,geos] of batches){
    const g=mergeGeometries(geos);
    for(const attr of Object.values(g.attributes))
      if(!attr.array.every(Number.isFinite))throw new Error('Invalid footing vertex');
    const mesh=new THREE.Mesh(g,material);mesh.name=material.name;root.add(mesh);
  }
  return root;
}
