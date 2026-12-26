import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Factory clerestory. 4 x 4 x .35 m, flush ends at X=+/-2, street on +Z.
// Floor datum Y=0. Two 1.60 m clear openings, springing at 3.375 over 2 m sills.
export const view=[.46,.265,1];

export function createProp(){
  const root=new THREE.Group(),batches=new Map(),V=THREE.Vector3;
  root.name='Twin clerestory mill wall';
  const mat=(name,color,roughness=.72,metalness=.01)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const brick=mat('Kiln fired red brick',0xa7543c);
  const dark=mat('Vitrified clay courses',0x764338);
  const clay=mat('Rubbed terracotta voussoirs',0xbb603b);
  const stone=mat('Warm granite',0x998f80);
  const pale=mat('Honed sandstone',0xc9ae84);
  const mortar=mat('Warm lime mortar',0xb7a68d,.9);
  const frame=mat('Dark teal steel casements',0x255052,.41,.27);
  const bead=mat('Weathered green glazing bead',0x427271,.46,.22);
  const iron=mat('Blued cast iron',0x35454d,.48,.57);
  const brass=mat('Dark brass catches',0xc48b48,.39,.62);
  const glass=mat('Rolled clerestory glass',0xe2f7ff,.26,.16);
  const masonry=new Set([brick,dark,clay,stone,pale,mortar]);
  for(const m of [...masonry,glass])m.vertexColors=true;
  let seed=541;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  // Broad sky reflections over streamed rolled glass shared by both sashes.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=1024;c.height=480;
    const g=c.getContext('2d'),wash=g.createLinearGradient(0,0,0,480);
    for(const [t,v] of [[0,'#83afbc'],[.44,'#b4d4d1'],[.78,'#e0debf'],[1,'#93adac']])
      wash.addColorStop(t,v);
    g.fillStyle=wash;g.fillRect(0,0,c.width,c.height);
    for(const [x,w,alpha] of [[62,69,.16],[153,13,.1],[318,27,.14],[552,110,.12],
      [696,24,.15],[793,50,.13],[996,67,.14],[1081,19,.13],[1255,42,.15]]){
      g.fillStyle='rgba(255,252,234,'+alpha+')';
      g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w-276,480);
      g.lineTo(x-276,480);g.closePath();g.fill();
    }
    const img=g.getImageData(0,0,1024,480);
    for(let x=0;x<1024;x++){
      const v=2*Math.sin(x*.18)+1.5*Math.sin(x*.71);
      for(let y=0;y<480;y++){
        const i=4*(1024*y+x);
        const f=v+3*Math.sin(x*.451+.016*y)+3.7*Math.sin(.105*x+.026*y)+3*Math.sin(y*.064+x*.019);
        for(let j=0;j<3;j++)img.data[i+j]+=f;
      }
    }
    g.putImageData(img,0,0);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=4;glass.map=t;
  }
  function add(g,m,p=[0,0,0],rot){
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    const {position:a,normal:n}=g.attributes;
    const uv=[],colors=[],s=.86+.24*random(),h=(random()-.5)*.086;
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      if(m===glass){
        uv.push((x+2)/4,(y-2)/1.6);
        const l=(.96+.45*(s-1))*(.87+.14*Math.sin((y-2)*2));
        colors.push(l*(1+h),l,l*(1-h));
      }else{
        const aX=Math.abs(n.getX(i)),aY=Math.abs(n.getY(i)),aZ=Math.abs(n.getZ(i));
        uv.push(aX>aZ&&aX>aY?z:x,aY>aZ&&aY>aX?z:y);
        if(masonry.has(m)){
          const l=s*(1+.025*Math.sin(6*x+9*y+z)+.05*Math.cos(29*x-4*y)+.025*n.getY(i));
          colors.push(l*(1+h),l,l*(1-.95*h));
        }
      }
    }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(colors.length)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function plate(coords,depth,m,z=0,r=.002){
    const shape=new THREE.Shape(coords.map(v=>new THREE.Vector2(...v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*r,bevelEnabled:r>0,
      bevelSize:r,bevelThickness:r,bevelSegments:1,curveSegments:4});
    add(g,m,[0,0,z-depth/2+r]);
  }
  function block(x1,x2,y1,y2,d,m,b=.004,z=0){
    if(x2-x1<2*b+.0001||y2-y1<2*b+.0001)return;
    if(!b)add(new THREE.BoxGeometry(x2-x1,y2-y1,d),m,[(x1+x2)/2,(y1+y2)/2,z]);
    else plate([[x1+b,y1+b],[x2-b,y1+b],[x2-b,y2-b],[x1+b,y2-b]],d,m,z,b);
  }
  const bar=(p,q,r,m,n=8)=>{
    const a=new V(...p),b=new V(...q);
    const rot=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize());
    add(new THREE.CylinderGeometry(r,r,a.distanceTo(b),n),m,a.lerp(b,.5).toArray(),rot);
  };
  const disc=(r,d,p,m,n=12)=>add(new THREE.CylinderGeometry(r,r,d,n),m,p,[Math.PI/2,0,0]);
  const ySpring=3.375,R=(.8**2+.225**2)/.45,cy=3.6-R;
  const theta=Math.asin(.8/R),centers=[-.95,.95];
  function curve(cx,r,a){return [cx+r*Math.sin(a),cy+r*Math.cos(a)];}
  function arch(cx,r0,r1,z,d,m){
    const pts=[];
    for(let j=-14;j<=14;j++)pts.push(curve(cx,r0,j*theta/14));
    for(let j=14;j>=-14;j--)pts.push(curve(cx,r1,j*theta/14));
    plate(pts,d,m,z,.001);
  }
  // A solid mortar bed is visible inside the openings and between the units.
  block(-1.991,1.991,.008,2,.33,mortar,0);
  const piers=[[-2,-1.75],[-.15,.15],[1.75,2]];
  for(const [l,r] of piers)block(Math.max(-1.991,l),Math.min(1.991,r),2,ySpring,.33,mortar,0);
  const head=[[-1.991,ySpring]];
  for(const cx of centers)for(let j=-14;j<=14;j++)head.push(curve(cx,R,j*theta/14));
  head.push([1.991,ySpring],[1.991,3.992],[-1.991,3.992]);
  plate(head,.33,mortar,0,0);

  // True running bond. The half headers at the two cuts end on the grid.
  for(let j=0;j<16;j++){
    const y=j*.125;
    const step=j===0||j===1||j===15?.5:j===14?.125:.25;
    const m=j<2?stone:j===15?pale:j===14?clay:j===2||j===13?dark:brick;
    for(let i=-2-(j%2)*step/2;i<2;i+=step){
      const left=i<=-2?-2:i+.0045,right=i+step>=2?2:i+step-.0045;
      const d=j===15||j<2?.35:j===14?.348:j>=7&&j<=9?.335+.002*random():.341+.007*random();
      block(left,right,y+(j?.005:0),y+.120,d,m,j===15?.008:.004);
    }
  }
  for(let j=16;j<27;j++){
    const y=.125*j;
    for(const [l,r] of piers){
      const half=j%2===0&&j!==26;
      const n=half?2:1;
      for(let k=0;k<n;k++){
        const a=l+(r-l)*k/n,b=l+(r-l)*(k+1)/n;
        block(a+(a===-2?0:.004),b-(b===2?0:.004),y+.0045,y+.1205,
          j===26?.35:.345,j===26?pale:j===16?clay:brick,.004);
      }
    }
  }
  for(const [a,b] of piers){
    const l=a===-2?a:a+.004,r=b===2?b:b-.004;
    plate([[l+.003,ySpring+.006],[r-.003,ySpring+.006],
      [r-(b===2?.003:.105),3.542],[l+(a===-2?.003:.105),3.542]],.348,pale,0,.003);
  }
  for(const cx of centers){
    // Hand cut fan voussoirs and a single contrasting keystone.
    const Ro=R+.205;
    for(let i=0;i<15;i++){
      const a=-theta+i*2*theta/15+.003,b=a+2*theta/15-.006;
      const key=i===7,ri=R+.005,ro=Ro-.005;
      const pts=[curve(cx,ri,a),curve(cx,ri,b),curve(cx,ro,b)];
      if(key)pts.push([cx+.063,3.867],[cx-.063,3.867]);
      pts.push(curve(cx,ro,a));
      plate(pts,key?.35:.344,key?pale:i%4===1?brick:clay,0,.0028);
    }
    // Short courses in the spandrels are cut to the extrados of each arch.
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const low=3.55+j*.108,high=low+.099;
      const start=Math.sqrt(Math.max(0,Ro*Ro-(high-cy-.008)**2));
      for(let u=.065-(j%2)*.125;u<1.05;u+=.25){
        const lo=Math.max(.072,u+.005,start),hi=Math.min(u+.245,cx*s>0?1.0483:.945);
        if(hi-lo<.022)continue;
        const points=[];
        for(let k=0;k<=4;k++){
          const x=lo+(hi-lo)*k/4;
          points.push([cx+s*x,Math.max(low,cy+Math.sqrt(Ro*Ro-x*x)+.005)]);
        }
        points.push([cx+s*hi,high],[cx+s*lo,high]);
        plate(points,.343,brick,0,.0017);
      }
    }
    // Recessed steel casement. The arched transom is glazed to the curve.
    arch(cx,R-.071,R,.024,.133,frame);
    arch(cx,R-.074,R-.058,.092,.018,bead);
    for(const s of [-1,1]){
      block(cx+.766*s-.035,cx+.766*s+.035,2,3.38,.13,frame,.003,.024);
      block(cx+.731*s-.009,cx+.731*s+.009,2.05,3.337,.017,bead,.002,.095);
    }
    block(cx-.797,cx+.797,2,2.072,.134,frame,.003,.025);
    const rows=[2.055,2.454,2.853,3.224];
    for(const y of rows.slice(1)){
      const width=y===3.224?.064:.036;
      block(cx-.743,cx+.743,y-width/2,y+width/2,.088,frame,.003,.025);
      block(cx-.738,cx+.738,y-.009,y+.009,.013,bead,.002,.072);
    }
    const edgeY=x=>cy+Math.sqrt((R-.057)**2-x*x);
    for(let i=0;i<5;i++){
      const x=-.74+.296*i;
      if(i){
        block(cx+x-.018,cx+x+.018,2.063,edgeY(x),.09,frame,.002,.02);
        block(cx+x-.008,cx+x+.008,2.063,edgeY(x),.015,bead,.002,.072);
      }
      const l=x+.005,r=x+.291;
      for(let j=0;j<4;j++){
        const y=rows[j],top=rows[j+1];
        const pts=[[cx+l,y],[cx+r,y]];
        if(j===3){
          for(let k=0;k<=4;k++){
            const a=r+(l-r)*k/4;
            pts.push([cx+a,edgeY(a)]);
          }
        }else pts.push([cx+r,top],[cx+l,top]);
        plate(pts,.014,glass,.027,0);
      }
    }
    // Pivoting hopper frame, hinge pins, inner stay arms and transom catch.
    for(const s of [-1,1]){
      const x=cx+s*.448;
      block(x-.023,x+.023,2.431,3.251,.125,frame,.003,.025);
      disc(.03,.019,[x,2.85,.095],iron);
      disc(.016,.025,[x,2.85,.101],brass,10);
      bar([x,2.55,-.04],[x+s*.305,2.72,-.082],.010,brass);
      disc(.024,.07,[x+s*.305,2.72,-.052],iron);
    }
    for(const y of [2.454,3.224])
      block(cx-.45,cx+.45,y-.026,y+.026,.127,frame,.003,.026);
    block(cx-.047,cx+.047,2.42,2.48,.04,iron,.006,-.049);
    bar([cx,2.455,-.07],[cx+.061,2.412,-.116],.011,brass);
    // Cast wall ties at the floor joist line, through-bolted front and rear.
    for(const s of [-1,1]){
      const z=.166*s;
      const tie=[];
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2,c=Math.cos(a),u=Math.sin(a);
        for(const [x,y] of [[-.098,.139],[-.03,.081],[.03,.081],[.098,.139]])
          tie.push([cx+x*c+y*u,1.07-x*u+y*c]);
      }
      plate(tie,.012,iron,z,.002);
      disc(.069,.014,[cx,1.07,z],frame,16);
      disc(.044,.014,[cx,1.07,s*.167],brass);
      disc(.028,.012,[cx,1.07,s*.169],iron,6);
    }
  }
  for(let x=-2;x<2;x+=.5)block(x===-2?x:x+.004,x===1.5?2:x+.496,3.878,4,.35,stone,.005);
  for(const [m,array] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(array),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
