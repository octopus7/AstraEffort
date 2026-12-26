import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.69,.62,1];

// A single bound kiln load. Eight courses of 24 bricks at a 250 by 125 mm
// packing pitch. The three skid shoes sit at ground level. Lashing faces +Z.
export function createProp() {
  const load=new THREE.Group();
  load.name='Wharf consignment | bound stack of red bricks';
  const masonry=new THREE.Group(), packing=new THREE.Group();
  masonry.name='Eight cross-bonded courses';
  packing.name='Oak bearers, iron hoops and rope lashing';
  load.add(masonry,packing);
  const v=(...a)=>new THREE.Vector3(...a), pi=Math.PI;
  function randomStream(seed){
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  }
  const rand=randomStream(706), grain=randomStream(1904);
  // Neutral clay and timber textures pick up the underlying fired colours.
  // The geometric weathering uses its own random stream.
  function painted(w,h,draw,repeat=false) {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=4;
    return t;
  }
  const clayMap=painted(512,512,(ctx,w,h)=>{
    ctx.fillStyle='#f6f4f1';ctx.fillRect(0,0,w,h);
    for(let i=0;i<850;i++){
      const x=grain()*w,y=grain()*h,r=4+grain()*38;
      const wash=ctx.createRadialGradient(x,y,0,x,y,r);
      wash.addColorStop(0,i%4?'rgba(115,72,45,.084)':'rgba(255,255,246,.32)');
      wash.addColorStop(1,'rgba(255,235,211,0)');
      ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<21000;i++){
      const x=grain()*w,y=grain()*h, r=.4+grain()**7*2.2;
      ctx.fillStyle=i%3?'rgba(98,62,41,.22)':'rgba(255,251,225,.69)';
      ctx.fillRect(x,y,r,r*.8);
    }
    for(let i=0;i<100;i++){
      ctx.fillStyle='rgba(132,81,55,.14)';
      ctx.fillRect(w*grain(),h*grain(),3+grain()*22,.4+grain());
    }
  });
  const oakMap=painted(512,160,(ctx,w,h)=>{
    ctx.fillStyle='#f7f1e0';ctx.fillRect(0,0,w,h);
    for(let i=0;i<210;i++){
      const y=h*grain(), x=grain()*w, l=20+grain()*400;
      ctx.lineWidth=.2+grain()**3*3.2;
      ctx.strokeStyle=i%4?'rgba(98,60,31,.2)':'rgba(255,248,226,.68)';
      ctx.beginPath();ctx.moveTo(x-l,y);
      ctx.bezierCurveTo(x-l*.36,y+6*grain(),x+l*.2,y-4*grain(),x+l,y);ctx.stroke();
    }
    for(let i=0;i<3;i++){
      const x=grain()*w,y=grain()*h;
      for(let j=1;j<=5;j++){
        ctx.strokeStyle='rgba(89,53,25,.28)';ctx.lineWidth=1.1;
        ctx.beginPath();ctx.ellipse(x,y,j*4.3,j*1.2,0,0,2*pi);ctx.stroke();
      }
    }
  });
  // A tile of three helical strands. Each lashing samples this in metres,
  // so its lay continues along the knotted portions and the long runs alike.
  const ropeMap=painted(192,128,(ctx,w,h)=>{
    const image=ctx.createImageData(w,h), data=image.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const phase=2*pi*(2*x/w+3*y/h);
      const q=Math.pow((1+Math.cos(phase))/2,.39);
      const l=.53+.45*q+.025*Math.sin(phase*9)+.052*(grain()-.5);
      const n=4*(y*w+x);
      data[n]=255*l;data[n+1]=250*l;data[n+2]=234*l;data[n+3]=255;
    }
    ctx.putImageData(image,0,0);
  },true);
  const material=(name,color,metalness,roughness,map=null,vertexColors=false)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors});
  const clay=material('Variegated kiln fired clay',0xffffff,.015,.85,clayMap,true);
  const oak=material('Rough honey oak battens',0xc08a53,0,.75,oakMap);
  const wood=material('Seasoned skid timber',0x97623b,.01,.78,oakMap);
  const darkWood=material('Sap darkened oak',0x74492e,.02,.8,oakMap);
  const iron=material('Bands of blue black iron',0x354b51,.63,.43);
  const zinc=material('Galvanised band edges',0x70878a,.66,.39);
  const copper=material('Weathered gunmetal clasps',0xa56636,.64,.47);
  const brass=material('Bright rivet caps',0xd59a54,.65,.35);
  const tar=material('Tarred twine and cut ends',0x64432c,.03,.76);
  const rope=material('Sun dried manila lashing',0xe8bf7d,.02,.79,ropeMap);
  const palette=[0xb85b3e,0xbf674b,0xb75a40,0xa9523b,0xc46744,0xad5037,0xcd704f,0xae5d43,0x99503a];
  const points=[], colors=[], uvs=[];
  const pitch=.125, height=.084, base=.094, top=base+8*height;

  // The brick mould is a chamfered octagon lofted through four profiles.
  // Individual knocks remove extra material from occasional corners.
  function brick(col,row,layer,turned){
    const x=(col+(turned?.5:1)-4)*pitch+(rand()-.5)*.0018;
    const z=(row+(turned?1:.5)-3)*pitch+(rand()-.5)*.0018;
    const y=base+(layer+.5)*height, angle=(turned?pi/2:0)+(rand()-.5)*.012;
    const c=Math.cos(angle),s=Math.sin(angle);
    const tone=new THREE.Color(palette[Math.floor(rand()*palette.length)]).multiplyScalar(.96+rand()*.1);
    const offX=.43+rand()*.14,offY=.28+rand()*.42;
    const size=[.1223+rand()*.001,.0601+rand()*.0007];
    const corners=Array.from({length:4},()=>.004+rand()*.004+rand()**9*.014);
    function ring(w,d,h,k) {
      const [a,b,e,f]=corners.map(x=>x*k);
      return [[-w+a,h,-d],[w-b,h,-d],[w,h,-d+b],[w,h,d-e],[w-e,h,d],[-w+f,h,d],[-w,h,d-f],[-w,h,-d+a]];
    }
    // Face-aligned UV projection is independent of the laying direction.
    function face(a,b,e,light) {
      const n=v(...b).sub(v(...a)).cross(v(...e).sub(v(...a)));
      const u=Math.abs(n.x),vY=Math.abs(n.y),w=Math.abs(n.z);
      for(const p of [a,b,e]){
        points.push(x+p[0]*c-p[2]*s,y+p[1],z+p[0]*s+p[2]*c);
        const f=light*(.932+.068*(p[1]/.042));
        colors.push(tone.r*f,tone.g*f,tone.b*f);
        const tx=u>vY&&u>w?p[2]:p[0],ty=vY>=u&&vY>=w?p[2]:p[1];
        uvs.push(offX+tx*3.1,offY+ty*3.1);
      }
    }
    function join(a,b,shade) {
      for(let i=0;i<8;i++){
        const j=(i+1)%8, k=shade*(i%2?1.047:1);
        face(a[i],b[i],b[j],k);face(a[i],b[j],a[j],k);
      }
    }
    function close(a,upper,k) {
      for(let i=1;i<7;i++){
        if(upper)face(a[0],a[i+1],a[i],k); else face(a[0],a[i],a[i+1],k);
      }
    }
    const [a,b]=size, bevel=.0039+rand()*.0032;
    const bottom=ring(a-bevel,b-bevel,-.042,.73);
    const low=ring(a,b,-.042+bevel,1), high=ring(a,b,.042-bevel,1);
    const crown=ring(a-bevel,b-bevel,.042,.74);
    close(bottom,false,.76);join(bottom,low,.84);join(low,high,1);join(high,crown,1.095);
    if(layer===7){
      // Recessed mortar frogs visible between the top bearers.
      const rim=ring(.081,.034,.042,.86),floor=ring(.071,.024,.031,.7);
      join(crown,rim,1.025);join(rim,floor,.76);close(floor,true,.82);
    }else close(crown,true,.91);
  }
  for(let l=0;l<8;l++){
    if(l%4===0) {
      for(let z=0;z<6;z++)for(let x=0;x<8;x+=2)brick(x,z,l,false);
    } else if(l%4===1){
      for(let z=0;z<6;z+=2)for(let x=0;x<8;x++)brick(x,z,l,true);
    } else if(l%4===2){
      for(let z=0;z<6;z+=2)for(const x of [0,7])brick(x,z,l,true);
      for(let z=0;z<6;z++)for(let x=1;x<7;x+=2)brick(x,z,l,false);
    } else {
      for(let z=0;z<6;z+=2)for(let x=0;x<8;x+=2) {
        const side=(x+z)%4===0;
        brick(x,z,l,side);brick(x+(side?1:0),z+(side?0:1),l,side);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  g.computeVertexNormals();
  const bricks=new THREE.Mesh(g,clay);
  bricks.name='192 individual moulded bricks';
  masonry.add(bricks);

  const batches=new Map();
  function put(m,geo,x=0,y=0,z=0){
    geo.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  function box(m,x,y,z,w,h,d,b=0) {
    put(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function rod(m,a,b,r,n=8,end=r){
    const d=b.clone().sub(a), center=a.clone().lerp(b,.5);
    const geo=new THREE.CylinderGeometry(end,r,d.length(),n);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()));
    put(m,geo,center.x,center.y,center.z);
  }
  for(const x of [-.319,0,.319]) {
    const runner=new RoundedBoxGeometry(.746,.062,.115,1,.009).rotateY(pi/2);
    put(x===0?darkWood:wood,runner,x,.031,0);
  }
  for(let j=0;j<4;j++){
    const z=(j-1.5)*.189;
    box(j===2?oak:wood,0,.078,z,1.018,.032,.184,.004);
  }
  for(const s of [-1,1]) {
    const z=.313*s;
    box(oak,0,top+.019,z,1.02,.038,.128,.005);
    for(const x of [-.464,.464]){
      rod(iron,v(x,top+.037,z),v(x,top+.04,z),.009,8);
      box(tar,x,top+.0402,z,.012,.0008,.002);
    }
  }
  // The iron hoops pass under the deck, over the oak edge protectors and
  // back to their hammered double rivet joints on the front.
  const upper=top+.038;
  function hoop(x,width,m,depth=.007) {
    const shape=new THREE.Shape();
    function rounded(path,a,b,t,r){
      path.moveTo(-a+r,b);path.lineTo(a-r,b);path.quadraticCurveTo(a,b,a,b+r);
      path.lineTo(a,t-r);path.quadraticCurveTo(a,t,a-r,t);path.lineTo(-a+r,t);
      path.quadraticCurveTo(-a,t,-a,t-r);path.lineTo(-a,b+r);
      path.quadraticCurveTo(-a,b,-a+r,b);path.closePath();
    }
    rounded(shape,.379+depth,.062-depth,upper+depth,.01+depth);
    const cut=new THREE.Path();
    rounded(cut,.379,.062,upper,.01);shape.holes.push(cut);
    const geo=new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false,curveSegments:5});
    geo.translate(0,0,-width/2).rotateY(pi/2);
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+.85*uv.getX(i),.05+.82*uv.getY(i));
    put(m,geo,x);
  }
  for(const x of [-.319,.319]){
    hoop(x,.049,iron);
    for(const s of [-1,1]){
      hoop(x+s*.0225,.003,zinc,.0081);
      const z=s*.39;
      for(const y of [base+.019,top-.009]){
        box(iron,x,y,z,.072,.057,.009,.003);
        box(copper,x,y+.014,z+s*.005,.072,.008,.007,.001);
      }
      const y=s===1?.625:.255;
      box(zinc,x,y,z,.065,.139,.01,.004);
      box(iron,x,y,z+s*.007,.052,.124,.01,.002);
      for(const a of [-1,1]){
        box(copper,x,y+a*.044,z+s*.013,.074,.022,.016,.004);
        rod(brass,v(x,y+a*.044,z+s*.02),v(x,y+a*.044,z+s*.025),.009,10,.008);
      }
    }
  }

  // Two taut rope turns around the load and a square knot with whipped ends.
  function cord(curve,r,segments,closed=false) {
    const tube=new THREE.TubeGeometry(curve,segments,r,9,closed);
    const uv=tube.attributes.uv, repeats=Math.round(curve.getLength()/.053*2)/2;
    for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*repeats);
    put(rope,tube);
  }
  for(const y of [.414,.445]) {
    const path=new THREE.CurvePath();
    const k=(x,z)=>v(x,y,z);
    let at=k(-.468,.401);
    const straight=b=>{path.add(new THREE.LineCurve3(at,b));at=b;};
    const bend=(mid,b)=>{path.add(new THREE.QuadraticBezierCurve3(at,mid,b));at=b;};
    straight(k(.468,.401));bend(k(.515,.401),k(.515,.354));
    straight(k(.515,-.354));bend(k(.515,-.401),k(.468,-.401));
    straight(k(-.468,-.401));bend(k(-.515,-.401),k(-.515,-.354));
    straight(k(-.515,.354));bend(k(-.515,.401),k(-.468,.401));
    cord(path,.013,160,true);
  }
  for(const side of [-1,1]){
    const at=(x,y,z)=>v(-.038+x*side,.429+y*side,z);
    const end=side>0?v(.11,.313,.422):v(-.153,.342,.427);
    const next=side>0?v(.088,.356,.449):v(-.107,.38,.454);
    const knot=[at(-.122,-.015,.4),at(-.059,-.015,.408),at(.024,-.025,.434),
      at(.044,.004,.432),at(.021,.027,.417),at(-.013,.016,.445),
      at(.043,-.004,.458),next,end];
    cord(new THREE.CatmullRomCurve3(knot),.0128,46);
    const tip=end.clone().sub(next).normalize();
    for(let j=0;j<4;j++) {
      const a=end.clone().addScaledVector(tip,-.016+j*.004);
      rod(tar,a,a.clone().addScaledVector(tip,.0037),.0138,10,.0141);
    }
    rod(wood,end,end.clone().addScaledVector(tip,.007),.0118,8,.013);
  }
  for(const [m,parts] of batches){
    const piece=new THREE.Mesh(mergeGeometries(parts),m);
    piece.name=m.name;
    packing.add(piece);
  }
  return load;
}
