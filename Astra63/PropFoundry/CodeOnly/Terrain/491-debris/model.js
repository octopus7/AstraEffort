import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 부서진 항아리 — hand-thrown storage jar, 54 cm tall, with loose matching sherds.
// The jar and the displaced pieces sit on the same y=0 plane.
export const view=[-.177,.49,1];

export function createProp() {
  const group=new THREE.Group();group.name='부서진 항아리';
  const {sin,cos,PI,abs,max,min}=Math,TAU=2*PI;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  let seed=31284;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const rnd=(a,b)=>a+(b-a)*rand();
  const height=.54;
  // Wheel profile, outer radius and inner radius. The rolled lip and foot
  // are integral to the shell so their fracture faces expose the clay body.
  const profile=[
    [0,.116,.106],[.004,.124,.107],[.011,.127,.111],[.018,.127,.115],
    [.024,.122,.117],[.029,.125,.118],[.04,.141,.119],[.057,.155,.132],
    [.08,.171,.151],[.107,.187,.168],[.13,.2,.181],[.153,.212,.193],
    [.174,.223,.203],[.194,.232,.213],[.212,.238,.219],[.238,.245,.226],
    [.258,.248,.23],[.276,.249,.231],[.301,.247,.229],[.318,.244,.226],
    [.34,.238,.22],[.358,.232,.214],[.373,.225,.207],[.388,.217,.199],
    [.404,.207,.188],[.419,.194,.175],[.437,.173,.156],[.449,.157,.141],
    [.46,.144,.128],[.47,.138,.122],[.48,.137,.12],[.5,.139,.121],
    [.505,.142,.122],[.507,.151,.122],[.513,.156,.123],[.525,.156,.124],
    [.532,.153,.125],[.537,.148,.127],[.54,.143,.131]
  ];
  const gap=[
    [0,.645,.645],[.13,.645,.645],[.153,.506,.756],[.174,.535,.947],
    [.212,.387,1.015],[.238,.082,1.248],[.258,.114,1.229],[.301,-.103,1.564],
    [.318,-.208,1.495],[.34,-.163,1.51],[.373,-.393,1.802],
    [.388,-.297,1.83],[.404,-.266,1.987],[.437,-.318,2.084],
    [.449,-.47,2.19],[.48,-.38,2.042],[.5,-.154,2.12],
    [.513,-.176,2.196],[.54,-.233,2.26]
  ];
  function interpolate(points,h,i) {
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j];
      if(h<=b[0])return THREE.MathUtils.lerp(a[i],b[i],(h-a[0])/(b[0]-a[0]));
    }
    return points[points.length-1][i];
  }
  const bound=(h,i)=>interpolate(gap,h,i);
  const radius=(h,inside)=>interpolate(profile,h,inside?2:1);
  function wheel(a,h,inward=0) {
    const r=radius(h,false)*(1-inward)+radius(h,true)*inward;
    const radial=r*(1+.006*sin(3*a+7*h)+.008*cos(a*2-3*h)+.002*sin(11*a+23*h));
    return V(sin(a)*radial,h+min(1,h*20)*.0017*sin(a*3+h*21),cos(a)*radial);
  }
  // Iron-rich slip, wheel lines, worn bands of blue-green glaze and cream brushwork.
  const W=1024,H=512;
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');
  const row=h=>H*(1-h/height),column=a=>W*(.5+a/TAU);
  const grad=ctx.createLinearGradient(0,0,0,H);
  for(const [p,col] of [[0,'#b3532e'],[.21,'#c86939'],[.41,'#bf6236'],[.6,'#af522f'],[.92,'#944328'],[1,'#733322']])
    grad.addColorStop(p,col);
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  function stripe(y,w,col,offset=0,amp=0,k=12) {
    ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=w*H/height;
    for(let i=0;i<=W;i+=2){
      const a=i*TAU/W;
      const v=row(y)+.54*cos(7*a+offset)+.84*sin(3*a)+amp*sin(k*a+offset)+.19*sin(24*a+offset);
      ctx.lineTo(i,v);
    }
    ctx.stroke();
  }
  for(const [h,w,col] of [
    [.014,.015,'#743122'],[.039,.004,'#edae72'],[.066,.019,'#63301f'],
    [.068,.013,'#326465'],[.082,.004,'#e6b77c'],[.095,.002,'#6e3526'],
    [.286,.004,'#7d3520'],[.298,.007,'#edbc82'],[.345,.074,'#70301f'],
    [.345,.068,'#285253'],[.346,.054,'#317571'],[.321,.003,'#80a18a'],
    [.368,.003,'#8bb09c'],[.391,.007,'#e9ba80'],[.403,.003,'#813d27'],
    [.44,.005,'#883623'],[.448,.004,'#eabd82'],[.487,.004,'#602b21'],
    [.505,.009,'#743825'],[.524,.034,'#235252'],[.53,.014,'#3d817a'],[.537,.005,'#e5bb82']
  ])stripe(h,w,col);
  stripe(.344,.0056,'#ecc892',.4,14);
  for(let i=0;i<24;i++){
    const a=(i+.5)*PI/12-.4/12;
    const y=row(.344)+(i%2?1:-1)*7;
    ctx.fillStyle='#f0cf9c';ctx.beginPath();
    ctx.ellipse(a*W/TAU,y,3.4,3.1,rnd(-.25,.25),0,TAU);
    ctx.fill();
  }
  // Parallel brush striations and small losses to the glaze.
  for(let i=0;i<1680;i++){
    const x=rnd(-160,W),y=rnd(0,H),l=rnd(1,223),b=rnd(.18,1.85);
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+l*.35,y+rnd(-2,2),x+l*.7,y+rnd(-1.1,1.1),x+l,y+rnd(-1.5,1.5));
    ctx.lineWidth=b;
    ctx.strokeStyle=rand()<.5?'rgba(71,29,20,.116)':'rgba(255,218,163,.108)';ctx.stroke();
  }
  for(let i=0;i<230;i++){
    const x=rnd(0,W),y=rand()<.82?row(rnd(.304,.382)):row(rnd(.506,.54));
    ctx.fillStyle='rgba(173,94,60,.57)';
    ctx.beginPath();ctx.ellipse(x,y,rnd(.51,3),rnd(.3,1.6),rnd(-1,1),0,TAU);ctx.fill();
  }
  function crack(pts,width) {
    ctx.lineJoin='round';ctx.lineCap='round';
    for(let i=1;i<pts.length;i++){
      const [a,y]=pts[i-1],[b,z]=pts[i];
      const w=width*(1-.8*i/pts.length);
      for(const off of [w*.51,0]){
        ctx.beginPath();ctx.moveTo(column(a)+off,row(y)+off*.56);
        ctx.lineTo(column(b)+off,row(z)+off*.56);
        ctx.lineWidth=off?w*1.14:w;
        ctx.strokeStyle=off?'#df9668':'#52271b';ctx.stroke();
      }
    }
  }
  crack([[.18,.255],[-.012,.229],[-.124,.239],[-.188,.235],[-.371,.203],
    [-.39,.183],[-.458,.174],[-.417,.156],[-.46,.128],[-.619,.107],[-.584,.096],[-.657,.064]],3.7);
  crack([[-.37,.203],[-.467,.205],[-.54,.193],[-.695,.199],[-.815,.185],[-.904,.189]],2);
  crack([[-.268,.439],[-.509,.417],[-.521,.403],[-.734,.382],[-.711,.36],
    [-.785,.345],[-.792,.319],[-.895,.306]],3.3);
  crack([[1.187,.266],[1.436,.243],[1.59,.243],[1.71,.209],[1.805,.191],[1.876,.148],[1.795,.114]],3);
  crack([[-2.75,.545],[-2.82,.515],[-2.72,.478],[-2.796,.457],[-2.69,.427],[-2.734,.407]],2.6);
  function softenSeam(layer,width,h,fade){
    const pixels=layer.getImageData(0,0,width,h);
    for(let y=0;y<h;y++)for(let x=0;x<fade;x++)for(let k=0;k<3;k++){
      const i=4*(width*y+x)+k,j=4*(width*(y+1)-x-1)+k;
      const avg=.5*(pixels.data[i]+pixels.data[j]);
      pixels.data[i]=THREE.MathUtils.lerp(avg,pixels.data[i],x/fade);
      pixels.data[j]=THREE.MathUtils.lerp(avg,pixels.data[j],x/fade);
    }
    layer.putImageData(pixels,0,0);
  }
  softenSeam(ctx,W,H,21);
  const map=new THREE.CanvasTexture(canvas);map.wrapS=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
  const burn=document.createElement('canvas');burn.width=512;burn.height=256;
  const kiln=burn.getContext('2d');
  kiln.fillStyle='#e7d8cd';kiln.fillRect(0,0,512,256);
  for(let i=0;i<520;i++){
    const x=rnd(-210,508),y=rnd(0,256);
    kiln.beginPath();
    kiln.strokeStyle=rand()<.56?'rgba(84,43,35,.094)':'rgba(255,246,237,.17)';
    kiln.lineWidth=rnd(.3,2.6);
    kiln.moveTo(x,y);
    kiln.bezierCurveTo(x+30,y+rnd(-2,2),x+111,y+rnd(-2.5,2.5),x+rnd(130,331),y+rnd(-2,2));
    kiln.stroke();
  }
  softenSeam(kiln,512,256,40);
  const unglazed=new THREE.CanvasTexture(burn);unglazed.wrapS=THREE.RepeatWrapping;
  unglazed.colorSpace=THREE.SRGBColorSpace;
  const material=(name,roughness,map=null)=>new THREE.MeshStandardMaterial({name,vertexColors:true,map,roughness,side:THREE.DoubleSide});
  const body=material('Wheel-thrown redware • brushed slip',.78,map);
  const glaze=material('Worn turquoise glaze • cream wave',.47,map);
  const clay=material('Unglazed interior and strap handles',.91,unglazed);
  const raw=material('Fresh break • exposed earthenware core',.96);
  const batches=new Map();
  // Build continuous strips with shared normals, separate where the glaze ends.
  function strip(grid,finish,reverse=false) {
    const g=new THREE.BufferGeometry(),pos=[],uv=[],colors=[],idx=[];
    const m=grid[0].length;
    grid.forEach((row,j)=>row.forEach(([v,c,u,t],i)=>{
      pos.push(...v.toArray());colors.push(...c.toArray());uv.push(u,t);
      if(j&&i) {
        const n=m*j+i,a=n-m-1,b=n-m,d=n-1;
        if(!reverse)idx.push(a,b,n,a,n,d);
        else idx.push(a,n,b,a,d,n);
      }
    }));
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    if(!batches.has(finish))batches.set(finish,[]);
    batches.get(finish).push(g);
  }
  const origin=V(-.048,0,-.059);
  const uvPoint=(pt,c,a,y)=>[pt,c,.5+a/TAU,y/height];
  function potShell(heights,limits,n,move,main=false) {
    const outer=[],inner=[];
    for(let j=0;j<heights.length;j++){
      const y=heights[j],[a,b]=limits(y);
      const rowO=[],rowI=[];
      for(let i=0;i<=n;i++){
        const t=i/n,ang=a+(b-a)*t;
        const isEdge=(!main||y>.13)&&(i===0||i===n);
        const cut=isEdge?rnd(-.018,.014):0;
        const p=move(wheel(ang,y)),q=move(wheel(ang+cut,y,1));
        const edge=isEdge?rnd(.8,.97):1;
        const value=(1+.045*sin(ang*5-y*9)+.029*sin(ang*13+y*4))*edge;
        rowO.push(uvPoint(p,C(0xffffff).multiplyScalar(value),ang,y));
        const color=C(0x44221c).lerp(C(0xb96338),.06+.84*Math.pow(y/height,2.2));
        rowI.push(uvPoint(q,color.multiplyScalar(edge*(.96+.056*cos(ang*7+y*3))),ang,y));
      }
      outer.push(rowO);inner.push(rowI);
    }
    strip(inner,clay,true);
    let start=0;
    const glass=y=>y>.306&&y<.384||y>.506;
    for(let j=1;j<heights.length;j++) {
      const enamel=glass((heights[j]+heights[j-1])/2);
      if(j===heights.length-1||glass((heights[j]+heights[j+1])/2)!==enamel){
        strip(outer.slice(start,j+1),enamel?glaze:body);
        start=j;
      }
    }
    // Buff chips along a darker fired core. Inset the inside edge irregularly.
    function fracture(A,B,reverse) {
      const rows=[];
      for(let j=0;j<A.length;j++){
        const a=A[j][0],b=B[j][0];
        const tone=rnd(.81,1.12);
        rows.push([0,.14,.72,.9,1].map((s,i)=>{
          const p=a.clone().lerp(b,s);
          if(i>0&&i<4&&j>0&&j<A.length-1)p.add(V(rnd(-.0016,.0016),rnd(-.0018,.0018),rnd(-.0017,.0017)));
          const c=C([0xf3b77e,0xe7a16c,0xcd7f4c,0xe7a46c,0xb35b35][i]).multiplyScalar(tone);
          return [p,c,s,j/(A.length-1)];
        }));
      }
      strip(rows,raw,reverse);
    }
    const k=main?heights.indexOf(.13):0;
    for(const side of [0,n])fracture(outer.slice(k).map(r=>r[side]),inner.slice(k).map(r=>r[side]),side===0);
    const top=heights.length-1;
    if(heights[top]===height) {
      const rim=inner[top].map(([pt,c,u,t])=>[pt,C(0xefbb7e),u,t]);
      strip([outer[top].map(([p,c,u,t])=>[p,C(0xf7cf94),u,t]),rim],raw);
    }else fracture(outer[top],inner[top],true);
    if(!main)fracture(outer[0],inner[0],false);
    else for(const [ring,y,color,rev] of [[outer[0],0,0x833a24,true],[inner[6],.038,0x5f291a,false]]){
      const center=ring.map((_,i)=>[origin.clone().add(V(.0001*sin(TAU*i/n),y,.0001*cos(TAU*i/n))),C(color),i/n,1]);
      strip([ring.map(([p],i)=>[p,C(color),i/n,0]),center],clay,rev);
    }
  }
  potShell(profile.map(p=>p[0]),y=>[bound(y,2),TAU+bound(y,1)],64,p=>p.add(origin),true);
  // Thick, thumb-flattened ear and the surviving stump on the other side.
  function strap(a,broken) {
    const route=broken?
      [[.227,.345,.019],[.241,.348,.025],[.263,.354,.022],[.277,.363,.017]]:
      [[.227,.346,.019],[.245,.349,.029],[.27,.356,.023],[.298,.373,.021],
       [.316,.396,.019],[.32,.425,.018],[.314,.451,.019],[.297,.471,.018],
       [.276,.48,.018],[.244,.483,.017],[.209,.477,.018],[.172,.462,.024],[.149,.446,.021]];
    const path=new THREE.CatmullRomCurve3(route.map(([r,y])=>V(r*sin(a),y,r*cos(a))));
    const side=V(cos(a),0,-sin(a)),rows=[];
    const seg=broken?6:31;
    for(let i=0;i<=seg;i++){
      const t=i/seg,p=path.getPoint(t),n=path.getTangent(t).cross(side).normalize();
      const j=t*(route.length-1),r=THREE.MathUtils.lerp(route[Math.floor(j)][2],route[Math.ceil(j)][2],j%1);
      const row=[];
      for(let k=0;k<=14;k++){
        const b=k/14*TAU;
        const v=p.clone().addScaledVector(n,r*cos(b)).addScaledVector(side,r*1.33*sin(b)).add(origin);
        if(broken&&i===seg){v.y+=rnd(-.004,.004);v.x+=rnd(-.005,.005)}
        const col=C(0xcf6836).multiplyScalar(.84+.16*cos(b)+.17*sin(t*PI)+.036*cos(b*4));
        if(!broken&&i===12)col.lerp(C(0xe9ae69),.66);
        if(!broken&&i>12&&i<16)col.copy(C(0x37716d));
        if(!broken&&i===16)col.lerp(C(0xe9ae69),.66);
        row.push([v,col,k/14,t]);
      }
      rows.push(row);
    }
    strip(rows,clay,true);
    if(broken)strip([rows[seg],rows[seg].map((_,i)=>[path.getPoint(1).add(origin),C(0xe8a671),i/14,1])],raw);
  }
  strap(-1.226,false);strap(PI-1.226,true);
  // Piecewise cuts use portions of the same throwing profile and painted bands.
  function sherd(edges,x,z,spin,insideUp=false) {
    const hs=edges.map(p=>p[0]);
    for(const [h] of profile)if(h>edges[0][0]&&h<edges[edges.length-1][0]&&!hs.includes(h))hs.push(h);
    hs.sort((a,b)=>a-b);
    const limits=y=>[interpolate(edges,y,1),interpolate(edges,y,2)];
    const mid=(hs[0]+hs[hs.length-1])*.5;
    const [a,b]=limits(mid),angle=(a+b)*.5;
    const center=wheel(angle,mid,.5);
    const outward=wheel(angle,mid);
    const normal=wheel(angle+.002,mid).sub(outward).cross(wheel(angle,mid+.001).sub(outward)).normalize();
    const rot=new THREE.Quaternion().setFromUnitVectors(normal,V(0,insideUp?-1:1,0));
    rot.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),spin));
    const starts=new Map(Array.from(batches,([m,list])=>[m,list.length]));
    potShell(hs,limits,10,v=>v.sub(center).applyQuaternion(rot));
    const parts=[],verts=[],mean=V();
    for(const [m,list] of batches)for(const g of list.slice(starts.get(m)||0)){
      parts.push(g);
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++){
        const v=V().fromBufferAttribute(p,i);verts.push(v);mean.add(v);
      }
    }
    mean.divideScalar(verts.length);verts.forEach(v=>v.sub(mean));
    // Settle each uneven convex fragment on its own lowest supporting plane.
    let axis=V(0,1,0),floor=-Infinity;
    for(let step=.18;step>.0003;step*=.5){
      const current=axis.clone().divideScalar(axis.y);
      for(let ix=-2;ix<=2;ix++)for(let iz=-2;iz<=2;iz++){
        const up=V(current.x+ix*step,1,current.z+iz*step).normalize();
        let low=Infinity;
        for(const v of verts)low=min(low,v.dot(up));
        if(low>floor){axis=up;floor=low}
      }
    }
    const settle=new THREE.Quaternion().setFromUnitVectors(axis,V(0,1,0));
    for(const g of parts)g.translate(-mean.x,-mean.y,-mean.z).applyQuaternion(settle).translate(x,-floor,z);
  }
  sherd([[.267,.928,1.02],[.294,.668,1.164],[.336,.337,1.377],[.36,.486,1.187],[.393,.585,.965],[.406,.713,.775]],.263,.04,-.18);
  sherd([[.454,.317,.38],[.488,.163,.762],[.516,-.102,.867],[.54,-.176,.927]],.143,.198,1.64);
  sherd([[.163,.636,.698],[.212,.491,.964],[.236,.439,.641],[.249,.483,.518]],-.003,.217,-1.76,true);
  sherd([[.319,-.015,.012],[.343,-.107,.179],[.366,-.059,-.012]],-.102,.198,.32);
  sherd([[.367,1.348,1.49],[.385,1.297,1.581],[.414,1.456,1.521]],.267,.168,1.14,true);
  for(const [finish,items] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(items,false),finish);
    mesh.name=finish.name;group.add(mesh);
  }
  return group;
}
