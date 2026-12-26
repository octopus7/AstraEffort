import * as THREE from 'three';

// 돌담 직선. Repeat every 2 m on X. The two ends share the same cut,
// with the origin on the ground, 1 m of rise and a 0.5 m footprint in Z.
export const view = [.51,.36,1];

// Veins, inclusions and soft islands of lichen. The whole wall shares one
// projection, including the undersides and the back of the coping stones.
function fieldstonePaint() {
  const width=640, height=384, pixels=new Uint8Array(width*height*4);
  const clamp=t=>Math.max(0,Math.min(1,t));
  function sample(i,j) {
    let n=Math.imul(i,0x71a528b7)^Math.imul(j,0x99411147);
    n=Math.imul(n^(n>>>13),0x7453bf1b);
    return ((n^(n>>>16))>>>0)/4294967295;
  }
  function wash(x,y) {
    const i=Math.floor(x),j=Math.floor(y);
    const u=x-i,v=y-j;
    return (sample(i,j)*(1-u)+sample(i+1,j)*u)*(1-v)+
      (sample(i,j+1)*(1-u)+sample(i+1,j+1)*u)*v;
  }
  for(let j=0;j<height;j++) for(let i=0;i<width;i++) {
    const x=i*222/width-111, y=j*136/height-18;
    const a=wash(x*.101,y*.126);
    const b=wash(x*.281-7.6,y*.392+8.17);
    const c=wash(x*.608+y*.247,y*.995);
    const d=wash(x*1.128-.561*y,y*1.84);
    const wet=clamp((y-70)/32)+.61*clamp((18-y)/16);
    const bloom=clamp((.48*a+.234*b+.184*c+.102*d+.192*wet-.741)*8);
    const vein=clamp(1-Math.abs(.64*b+.36*a-.486)*29)*clamp(2.43*(c-.51));
    const tone=Math.min(255,226+26*(a-.5)+19*(b-.5)+13*(c-.5)+14*(d-.5)+
      12*vein-(d>.854?19:0)+(c>.848?17:0));
    const k=(j*width+i)*4;
    pixels[k]=tone*(1-.239*bloom);
    pixels[k+1]=tone*(1-.137*bloom);
    pixels[k+2]=tone*(1-.501*bloom);
    pixels[k+3]=255;
  }
  const tex=new THREE.DataTexture(pixels,width,height,THREE.RGBAFormat);
  tex.name='Mineral washes and orchard lichen';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = '돌담 직선';
  const positions=[], normals=[], uv=[], colors=[];
  const V = (...p) => new THREE.Vector3(...p);
  const {cos,sin} = Math;
  const moss = new THREE.Color(0x7d874c);
  const gold = new THREE.Color(0xb5ac6e);
  const shadow = new THREE.Color(0x524940);
  const mix = (p,q,t) => [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const clamp = t => Math.min(1,Math.max(0,t));
  let serial = 0;

  // The outlines here are the stone setter’s elevation, in centimetres.
  // At each end of a through-stone, create a different weathered face. The
  // broad top edge remains flat enough to support the overlapping course.
  function rock(outline, hex, front, back, small=false) {
    const id = ++serial, phase = id*5.61;
    const xs=outline.map(p=>p[0]), ys=outline.map(p=>p[1]);
    const x0=Math.min(...xs), x1=Math.max(...xs);
    const y0=Math.min(...ys), y1=Math.max(...ys);
    const cx=(x0+x1)*.5, cy=(y0+y1)*.5;
    const rx=(x1-x0)*.5, ry=(y1-y0)*.5;
    const rim = [];
    outline.forEach((p,i)=>{
      const prev = outline[(i+outline.length-1)%outline.length], next=outline[(i+1)%outline.length];
      const f=(Math.abs(p[0])===100 || p[1]===0) ? .086 : .227+.089*cos(phase+i*8.12);
      const a=mix(p,prev,f), b=mix(p,next,f);
      rim.push(a,mix(p,mix(a,b,.5),.37),b);
    });
    const vertices=[], triangles=[];
    function point(x,y,z,brightness,k) {
      const base = new THREE.Color(hex);
      const grain=.049*sin(.63*x+.35*y+phase)+.068*cos(.29*x+.15*z-.3*y);
      const damp=.28*sin(.16*x+.21*z+.07*y)+.38*sin(.123*x-.073*y+phase)+.22*cos(.091*x-.35*z);
      const weather=clamp((damp+.65*(y-y0)/(y1-y0)-.68)*1.33);
      const stain = (y<15?.34:0) + (y>81?.77:.22);
      base.lerp(moss,weather*stain);
      if (y>88) base.lerp(gold,weather*.24);
      if (y<13) base.lerp(shadow,.39*(1-y/13));
      base.multiplyScalar(.951*brightness*(1+grain+.012*cos(k*7.3+id)));
      vertices.push({p:V(x,y,z), c:base, n:V()});
      return vertices.length-1;
    }
    function face(a,b,c,side) {
      if(side<0) [b,c]=[c,b];
      const A=vertices[a], B=vertices[b], C=vertices[c];
      const n=B.p.clone().sub(A.p).cross(C.p.clone().sub(A.p)).normalize();
      A.n.add(n); B.n.add(n); C.n.add(n);
      triangles.push({a,b,c,n});
    }
    const mid=(front+back)*.5;
    const central = rim.map(([x,y],i)=>point(x,y,mid,.656,i));
    const span=(front-back)*.5;
    const scale = Math.min(rx,ry,span);
    for (const side of [1,-1]) {
      let prev = central;
      const rings = small ? [[.67,.04,.793],[1,.23,.981]] :
        [[.658,.005,.751],[.847,.037,.83],[.957,.115,.991],[1,.237,1.016]];
      const sx=.096*sin(phase+side), sy=.082*cos(phase-side);
      for(const [reach,inset,value] of rings) {
        const ring = rim.map(([x,y],i)=>{
          const wave = sin(.273*x+.183*y+phase*side)+.53*cos(.41*y-.19*x+id);
          const bevel = scale*inset*(1+.116*wave);
          let dx=x+(cx-x)*bevel/rx+bevel*sx;
          let dy=y+(cy-y)*bevel/ry+bevel*sy;
          if(Math.abs(x)===100 && reach<.78) dx=x;
          if(y===0 && reach<.78) dy=0;
          const tilt = small || span>24.5 ? 0 : .44+.22*(dx-cx)*sin(phase+side)/rx+.22*(dy-cy)*cos(phase-side)/ry;
          const dz=mid+side*(reach*span-(reach===1?tilt:.023*scale*(1+.55*wave)));
          return point(dx,dy,dz,value+.102*(y-cy)/ry,i);
        });
        for(let i=0;i<ring.length;i++) {
          const j=(i+1)%ring.length;
          if(sin(i*8.7+phase+reach)>.13) {
            face(prev[i],prev[j],ring[j],side);
            face(prev[i],ring[j],ring[i],side);
          } else {
            face(prev[i],prev[j],ring[i],side);
            face(prev[j],ring[j],ring[i],side);
          }
        }
        prev=ring;
      }
      const cap = prev.map(j=>new THREE.Vector2(vertices[j].p.x,vertices[j].p.y));
      for (const [a,b,c] of THREE.ShapeUtils.triangulateShape(cap,[])) {
        face(prev[a],prev[b],prev[c],side);
      }
    }
    for(const v of vertices) v.n.normalize();
    for(const {a,b,c,n} of triangles) {
      const sun=.958+.076*n.y;
      for(const j of [a,b,c]) {
        const {p,c:color,n:avg}=vertices[j];
        const normal=n.clone().lerp(avg,Math.abs(n.z)>.997?.12:.659).normalize();
        positions.push(p.x*.01,p.y*.01,p.z*.01);
        normals.push(normal.x,normal.y,normal.z);
        colors.push(color.r*sun,color.g*sun,color.b*sun);
        uv.push((p.x+.365*p.z+111)/222,(p.y+.568*p.z+18)/136);
      }
    }
  }

  // Large footing stones. Flat sawn planes terminate the modular ends.
  rock([[-100,0],[-57,0],[-55,10],[-58,25],[-65,35],[-83,38],[-100,34]],0x989182,24.1,-24.5);
  rock([[-54,0],[-6,0],[2,7],[5,23],[-1,31],[-18,34],[-48,37],[-56,26],[-53,10]],0x888984,25,-24.1);
  rock([[-4,0],[52,0],[57,13],[48,36],[34,41.5],[10,39],[5,30],[4,7]],0xa89679,24.2,-25);
  rock([[54,0],[100,0],[100,34],[82,31],[54,37.2],[59,16]],0x878884,24.3,-24.2);

  // Staggered bonding course.
  rock([[-100,36],[-82,39],[-68,37],[-62,40],[-67,59],[-77,66],[-100,67]],0x7d8583,22.8,-23.1);
  rock([[-61,37.4],[-45,38.5],[-24,36.23],[-14,38],[-16,53],[-30,67.3],[-53,69.4],[-65.4,59.8]],0xaa9e85,24,-23.3);
  rock([[-12.1,35],[1,32],[8,40],[27,43],[29,62],[22,68],[4,72],[-25,68],[-14.3,54]],0x949388,23.8,-24.2);
  rock([[29,43],[48,38],[64,36.8],[77,44],[73,64],[56,66.5],[31,61]],0x838888,23.5,-23.2);
  rock([[66.6,35.9],[81,33],[100,36],[100,67],[75,64],[78.5,44]],0xaca088,23.3,-23.7);

  // Swept capstones with softer sun-bleached shoulders.
  rock([[-100,69],[-75,68],[-66,62],[-53.6,71.6],[-59,92],[-66,98],[-88,100],[-100,98]],0xa79c83,23.1,-22.6);
  rock([[-52,72],[-29,69],[-10,71.7],[-5,91],[-15,98],[-41,96],[-57,92]],0x92958b,22.6,-23.5);
  rock([[-8,72],[9,74],[22,70],[34,63.6],[47,66.7],[40,93],[31,97],[7,100],[-3,96]],0xb2a891,23.6,-23.1);
  rock([[49,68],[77,66],[100,69],[100,98],[77,100],[51,97],[42,92]],0x97978c,22.9,-23.4);

  // Hand-packed wedge stones come through at the widest junctions.
  function shim(x,y,w,h,shade,z) {
    const pts=[[-.46,-.36],[.2,-.49],[.56,-.16],[.26,.48],[-.22,.32],[-.54,.06]];
    rock(pts.map(([a,b])=>[x+a*w,y+b*h]),shade,z,-z+.67,true);
  }
  shim(-59.42,34.55,12.6,9.6,0x90846b,21.2);
  shim(.24,3.19,9.3,6.1,0x888270,20.13);
  shim(4,32.2,9.1,7.1,0x8f856f,20.43);
  shim(52.8,33.3,9.1,6.9,0x79796e,20.56);
  shim(-26.8,65.6,10.7,7.5,0x897f6c,20.2);
  shim(31,62.74,11.4,7.81,0x8f866f,20.74);

  // Recessed earth and grit in the gaps. Merge all of the colors into a
  // single draw so long runs of garden wall stay inexpensive.
  const fill=new THREE.BoxGeometry(1.976,.873,.346).toNonIndexed();
  fill.translate(0,.4365,0);
  const {position,normal,uv:map}=fill.attributes;
  const grit = new THREE.Color(0x534f44);
  for(let i=0;i<position.count;i++) {
    positions.push(position.getX(i),position.getY(i),position.getZ(i));
    normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
    uv.push(map.getX(i),map.getY(i));
    colors.push(grit.r,grit.g,grit.b);
  }
  fill.dispose();
  let crest=0;
  for(let i=1;i<positions.length;i+=3) crest=Math.max(crest,positions[i]);
  for(let i=1;i<positions.length;i+=3) positions[i]/=crest;
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const mat = new THREE.MeshStandardMaterial({name:'Garden fieldstone • weathered granite and ochre grit',
    vertexColors:true, roughness:.886, map:fieldstonePaint()});
  root.add(new THREE.Mesh(geo,mat));
  return root;
}
