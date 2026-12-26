import * as THREE from 'three';

export const view=[-.185,1,.46];

// A coarse carpenter's rip saw. Local X runs from the heel to the toe.
export function createProp(){
  const root=new THREE.Group(),saw=new THREE.Group();
  root.add(saw);
  let seed=28419;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const tau=2*Math.PI;
  function surface(name,color,metalness,roughness,map=null,vertexColors=false){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors});
  }
  // Both textures are drawn in the same coordinates as their milled outlines.
  function texture(w,h,draw){
    if(typeof document==='undefined')return null;
    const el=document.createElement('canvas');el.width=w;el.height=h;
    const ctx=el.getContext('2d');
    draw(ctx,w,h);
    const tex=new THREE.CanvasTexture(el);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  const walnut=texture(512,512,(ctx,w,h)=>{
    const im=ctx.createImageData(w,h),a=im.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const s=x*.014,t=y*.012;
      const eye=Math.hypot((x-305)*.45,y-316);
      const f=y+.45*x+12*Math.sin(s+.7*t)+3.1*Math.sin(1.4*s-t)+
        3.2*Math.cos(2*t+s*.42)+22*Math.exp(-eye*eye/2300);
      const lines=Math.sin(f*.42+.9*Math.sin(f*.087)),dark=Math.pow((lines+1)/2,6);
      const light=.93+.063*Math.sin(.101*f)+.075*Math.cos(f*.029)-.084*dark
        +.038*Math.cos(f*1.58)+.062*rand()-.068*Math.cos(.04*eye);
      const i=(y*w+x)*4;a[i]=182*light;a[i+1]=88*light*light;a[i+2]=39*light*light;a[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    for(let i=0;i<260;i++){
      const x=rand()*w,y=rand()*h;
      ctx.strokeStyle=i%4?'rgba(80,24,11,.20)':'rgba(255,188,96,.25)';
      ctx.lineWidth=.45+rand()*.65;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8,y-4);ctx.stroke();
    }
  });
  const plate=texture(1024,320,(ctx,w,h)=>{
    const im=ctx.createImageData(w,h),a=im.data;
    for(let y=0;y<h;y++){
      const grain=(rand()-.5)*8;
      for(let x=0;x<w;x++){
        const u=x/w,v=y/h;
        const depth=(1-v)/(.944-.61*u),edge=Math.abs(depth-.46);
        const tone=1-.32*edge+.051*Math.sin(u*15+v*4)+.047*Math.sin(u*9-v*11)+.027*Math.sin(u*28+v*15);
        const grime=Math.min(1,Math.max(0,(depth-.78)*4)+Math.max(0,(.22-u)*6));
        const noise=grain+(rand()-.5)*11;
        const i=(y*w+x)*4;a[i]=188*tone+noise-grime*19;
        a[i+1]=200*tone+noise-grime*29;a[i+2]=206*tone+noise-grime*35;a[i+3]=255;
      }
    }
    ctx.putImageData(im,0,0);
    for(let i=0;i<1400;i++){
      const x=rand()*w,y=rand()*h,len=4+rand()**4*91;
      ctx.strokeStyle=i%3?'rgba(236,248,250,.22)':'rgba(48,66,73,.2)';
      ctx.lineWidth=.18+rand()*.63;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y+len*(.02-rand()*.06));ctx.stroke();
    }
    for(let i=0;i<130;i++){
      const x=rand()*w,y=h*(.06+.616*x/w)+rand()**2*40;
      ctx.fillStyle='rgba(94,54,27,.24)';ctx.beginPath();ctx.ellipse(x,y,.6+rand()*3,.5+rand(),0,0,tau);ctx.fill();
    }
  });
  const steel=surface('Hardened and taper-ground steel',plate?0xffffff:0xabbcc6,.69,.36,plate,true);
  const bright=surface('Bright dressed tooth facets',0xdce3e4,.84,.25);
  const scale=surface('Set tooth backs',0x546673,.77,.37);
  const wood=surface('Quartersawn applewood with a rubbed oil finish',walnut?0xffffff:0xb25b2d,.055,.33,walnut,true);
  const cap=surface('Polished saw brass',0xe7b05b,.71,.29);
  const bronze=surface('Tarnished split nut ferrules',0x98572b,.65,.37);
  const dark=surface('Aged brass recesses',0x573621,.43,.46);
  const incised=surface('Hand cut bead shadows',0x713317,.03,.54);
  const edge=surface('Rubbed applewood roundover',0xd38341,.06,.36);
  function add(g,mat,x=0,y=0,z=0){
    const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);saw.add(m);return m;
  }
  function cut(path,t,b,m,segments=5,curves=7){
    const g=new THREE.ExtrudeGeometry(path,{
      depth:t-2*b,curveSegments:curves,bevelSize:b,bevelThickness:b,bevelSegments:segments
    });
    g.translate(0,0,b-t/2);
    const pos=g.attributes.position,c=[],uv=g.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=Math.abs(pos.getZ(i));
      if(m===wood){
        uv.setXY(i,(x+132)/230,(y+15)/210);
        const w=z<t/2-b+.05?.71:z<t/2-.1?1.18:1;
        c.push(w,w*(1+.042*Math.sin(x+y)),w*.97);
      }else{
        uv.setXY(i,x/562,(y+10)/171);
        const k=z>.909?.99:z>.75?1.27:.51;
        c.push(k,k,k);
      }
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    return add(g,m);
  }
  const blade=new THREE.Shape();
  blade.moveTo(5,130);blade.lineTo(27,146);blade.lineTo(116,141);
  blade.bezierCurveTo(279,127,421,84,507,63);
  // Small traditional nib filed into the spine just short of the toe.
  blade.lineTo(518,60.4);blade.bezierCurveTo(522,59.5,522,66.5,525,66.4);
  blade.bezierCurveTo(529,65.6,528,58.9,531,57.8);blade.lineTo(546,53.5);
  blade.quadraticCurveTo(555,52.1,555,43.4);
  blade.lineTo(555,1.1);blade.quadraticCurveTo(555,0,553,0);blade.lineTo(23,0);
  blade.quadraticCurveTo(19,0,18,7);blade.lineTo(5,68);blade.closePath();
  const hang=new THREE.Path();hang.absarc(534,34,7.65,0,tau,false);blade.holes.push(hang);
  cut(blade,1.84,.31,steel,2,12);
  // Alternating left and right tooth set, with a real filed face and a dark gullet.
  const v1=[],v2=[];
  function tri(array,...points){for(const p of points)array.push(...p);}
  const count=65,pitch=530/count;
  for(let j=0;j<count;j++){
    const x=23+pitch*j,set=j%2===0?.51:-.51;
    const a=[x,.52,.82],b=[x+pitch,.52,.82],c=[x+.785*pitch,-6.85,.77+set];
    const d=[x,.52,-.82],e=[x+pitch,.52,-.82],f=[x+.785*pitch,-6.85,-.77+set];
    tri(j%2?v1:v2,a,c,b);tri(j%2?v2:v1,d,e,f);
    tri(v1,c,f,e,c,e,b);
    tri(v2,a,d,f,a,f,c);
  }
  for(const [points,m] of [[v1,bright],[v2,scale]]){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.computeVertexNormals();add(g,m);
  }
  // A sculpted double-horn tote with a canted hand opening and a curled heel.
  const tote=new THREE.Shape();
  tote.moveTo(-107,160);
  tote.bezierCurveTo(-99,163,-88,142,-63,141);
  tote.bezierCurveTo(-47,140,-31,148,-23,157);
  tote.quadraticCurveTo(-18,162,-11,161);
  tote.lineTo(59,157);tote.bezierCurveTo(65,157,69,152,68,146);
  tote.lineTo(64,131);tote.bezierCurveTo(47,125,49,110,58,106);
  tote.bezierCurveTo(49,94,52,82,59,76);
  tote.quadraticCurveTo(64,72,62,66);tote.lineTo(58,44);
  tote.bezierCurveTo(56,36,50,35,43,34);tote.lineTo(-10,26);
  tote.bezierCurveTo(-24,23,-26,16,-42,12);
  tote.bezierCurveTo(-52,10,-71,9,-74,16);
  tote.bezierCurveTo(-80,25,-64,29,-61,40);
  tote.bezierCurveTo(-56,57,-71,92,-82,110);
  tote.bezierCurveTo(-87,121,-98,125,-110,131);
  tote.bezierCurveTo(-119,135,-118,157,-107,160);
  tote.closePath();
  const grip=new THREE.Path();
  grip.moveTo(-52,123);grip.bezierCurveTo(-65,117,-56,98,-52,88);
  grip.lineTo(-37,53);grip.bezierCurveTo(-32,42,-23,39,-12,45);
  grip.bezierCurveTo(2,52,-4,61,-3,75);
  grip.lineTo(-3,106);grip.bezierCurveTo(-4,119,-11,125,-20,126);
  grip.bezierCurveTo(-32,128,-44,128,-52,123);grip.closePath();
  tote.holes.push(grip);
  cut(tote,27,5.2,wood,6,10);
  function boss(x,y,z,r1,r2,h,m,n=28){
    const mesh=add(new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z);
    mesh.rotation.x=Math.PI/2;
    return mesh;
  }
  function ring(x,y,z,r,w,m){
    add(new THREE.TorusGeometry(r,w,8,30),m,x,y,z);
  }
  // Split saw nuts, with the centre one set into a larger turned medallion.
  for(const [x,y,r,a] of [[16,137,8,.22],[46,141,8,-.5],[29,100,15,.8],[17,57,8,-.74],[39,62,8,.4]]){
    for(const sign of [-1,1]){
      const z=sign*13.5;
      boss(x,y,z,r+1.45,r+1.45,.9,incised);
      boss(x,y,sign*14.24,r+.5,r+.5,1.4,bronze);
      ring(x,y,sign*14.84,r-.31,.75,cap);
      boss(x,y,sign*15,r-1,r-1,1.1,cap);
      if(sign<0){
        boss(x,y,-15.56,r*.43,r*.43,.7,bronze);
        for(const f of [-1,1]){
          const q=add(new THREE.BoxGeometry(r*.52,1.55,.33),dark,x+f*.605*r*Math.cos(a),y+f*.605*r*Math.sin(a),-15.61);
          q.rotation.z=a;
        }
      }else if(r>10){
        boss(x,y,15.66,10.9,10.9,.44,dark);ring(x,y,15.93,10.1,.7,cap);
        boss(x,y,15.9,7.15,8.18,1.2,bronze);ring(x,y,16.52,6.33,1,cap);
        boss(x,y,16.44,4.35,5.16,.94,cap,6);
      }else{
        ring(x,y,15.56,r*.67,.37,bronze);
        boss(x,y,15.58,r*.56,r*.63,.59,cap);
      }
    }
  }
  // Paired hand-cut beads on the handle cheeks.
  function bead(path,sign){
    for(const [dx,dz,r,m] of [[0,13.52,.87,incised],[-1.08,13.47,.48,edge]]){
      const curve=new THREE.CatmullRomCurve3(path.map(([x,y])=>new THREE.Vector3(x+dx,y,sign*dz)));
      add(new THREE.TubeGeometry(curve,40,r,5,false),m);
    }
  }
  for(const s of [1,-1]){
    bead([[-95,134],[-81,129],[-72,119],[-62,98],[-53,76],[-46,53],[-46,40],[-52,31]],s);
    bead([[-9,144],[-14,138],[-8,129],[2,119],[4,99],[4,75],[1,56],[-9,42]],s);
  }
  saw.scale.setScalar(.001);
  saw.rotation.set(-Math.PI/2,0,.475,'XYZ');
  const bounds=new THREE.Box3().setFromObject(saw,true),mid=bounds.getCenter(new THREE.Vector3());
  saw.position.set(-mid.x,-bounds.min.y,-mid.z);
  return root;
}
