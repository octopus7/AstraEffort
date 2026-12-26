import * as THREE from 'three';

// 해면 군락 — a colony of lantern sponges. The encrusting tissue fixes the
// colony to the seabed at Y = 0. All coordinates are in metres.
export const view = [.224,.525,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=value=>new THREE.Color(value);
const {sin,cos,min,max,abs,sqrt,floor,PI}=Math;
const TAU=PI*2;
const sat=x=>max(0,min(1,x));
const mix=(a,b,t)=>C(a).lerp(C(b),sat(t));
const tint=(c,k)=>C(c).multiplyScalar(k);
function rng(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

// Smaller inhalant pores are painted into the skin. The larger ostia and
// all excurrent openings are physically recessed in the geometry.
function spongeSkin() {
  const rand=rng(3495791),size=384,n=26;
  const pixels=new Uint8Array(size*size*4);
  const cells=Array.from({length:n*n},()=>[
    .115+.77*rand(),.115+.77*rand(),.042+.158*rand()**2,.18+.82*rand()
  ]);
  for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
    const u=TAU*i/size,v=TAU*j/size;
    const x=i*n/size+.27*sin(v*4+u*2)+.127*cos(v*13+u*4);
    const y=j*n/size+.24*cos(u*4-v)+.09*sin(14*u+v*9);
    const a=floor(x),b=floor(y);
    let first=10,second=10,pore,r;
    for(let p=-1;p<=1;p++) for(let q=-1;q<=1;q++) {
      const cell=cells[(a+p+n)%n+n*((b+q+n)%n)];
      const d=(x-a-p-cell[0])**2+(y-b-q-cell[1])**2;
      if(d<first) {second=first;first=d;r=cell[2];pore=cell[3];}
      else if(d<second) second=d;
    }
    const d=sqrt(first)/r;
    const stipple=sat(1.68-d*1.47)*pore;
    const halo=sat(1-abs(d-1.36)*2.45)*pore;
    const wave=cos(3*u+sin(5*v+u))+cos(7*v+sin(5*u+2*v))+sin(11*u+8*v);
    const k=4*(i+j*size);
    const c=222+wave*6+11*(rand()-.5)-122*stipple+28*halo+11*sat(1-7*(second-first));
    pixels[k]=min(255,c);
    pixels[k+1]=min(255,c-46*stipple+3*wave);
    pixels[k+2]=min(255,c-22*stipple+6*wave);
    pixels[k+3]=255;
  }
  const t=new THREE.DataTexture(pixels,size,size);
  t.name='Sponge cortex • fine pores and spongin fibres';
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.generateMipmaps=true;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.magFilter=THREE.LinearFilter;
  t.needsUpdate=true;
  return t;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='해면 군락';
  const rand=rng(541132);
  const skinMaterial=new THREE.MeshStandardMaterial({
    name:'Lantern sponge • porous vermilion and plum cortex',
    side:THREE.DoubleSide,vertexColors:true,roughness:.763,map:spongeSkin()
  });
  const blueMaterial=new THREE.MeshStandardMaterial({
    name:'Luminous symbionts • lagoon blue',side:THREE.DoubleSide,
    vertexColors:true,roughness:.46,emissive:0x056871,emissiveIntensity:.49
  });
  const batch=m=>({m,p:[],uv:[],col:[],wind:[],idx:[],pairs:[]});
  const skin=batch(skinMaterial),blue=batch(blueMaterial);
  function point(b,p,c,s,t,w) {
    b.p.push(p.x,p.y,p.z);b.col.push(c.r,c.g,c.b);b.uv.push(s,t);
    b.wind.push(sat(w));return b.wind.length-1;
  }
  const quad=(b,i,j,k,l)=>b.idx.push(i,j,k,i,k,l);
  const pos=i=>V().fromArray(skin.p,i*3);
  const col=i=>C(0).fromArray(skin.col,i*3);
  function blend(p,q,r,s,u,v) {return p.clone().lerp(q,u).lerp(s.clone().lerp(r,u),v);}

  // Replace one quadrilateral with a flared, eight-sided intake. The rim
  // interpolates its flexible attachment from the four surrounding vertices.
  function ostium(ids,glowing) {
    const [a,b,c,d]=ids.map(pos);
    const normal=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    const dx=.5*(a.distanceTo(b)+c.distanceTo(d));
    const dy=.5*(d.distanceTo(a)+c.distanceTo(b));
    const radius=min(dx,dy)*((glowing?.268:.21)+.123*rand());
    const u=.42+.16*rand(),v=.42+.16*rand();
    const stretch=.87+.32*rand();
    const tone=blend(...ids.map(col),u,v);
    const x0=skin.uv[ids[0]*2],x1=skin.uv[ids[1]*2];
    const y0=skin.uv[ids[0]*2+1],y1=skin.uv[ids[3]*2+1];
    const wind0=skin.wind[ids[0]],wind1=skin.wind[ids[3]];
    const loop=[],hole=[];
    const rot=(rand()-.5)*.37;
    const depth=glowing?.18:.38;
    for(let k=0;k<8;k++) {
      const angle=(k-3)*PI*.25+rot;
      const h=1+.085*sin(3*angle+.2);
      const x=cos(angle)*h*radius/dx;
      const y=sin(angle)*h*radius*stretch/dy;
      const shade=.5-.5*sin(angle);
      const rim=tone.clone().multiplyScalar(.9+.44*shade);
      if(glowing) rim.lerp(C(0x583469),.5);
      const inn=glowing?mix(0x265475,0x57c0b9,shade):tone.clone().lerp(C(0x311431),.78-.16*shade);
      for(const [r,ring,z,dye] of [[1,loop,.081,rim],[.722,hole,-depth,inn]]) {
        const s=u+x*r,t=v+y*r;
        const p=blend(a,b,c,d,s,t).addScaledVector(normal,z*radius);
        ring.push(point(skin,p,dye,x0+s*(x1-x0),y0+t*(y1-y0),wind0+(wind1-wind0)*t));
      }
    }
    const bottom=blend(a,b,c,d,u,v).addScaledVector(normal,(glowing?.49:-.65)*radius);
    const base=glowing?blue:skin;
    const mid=point(base,bottom,C(glowing?0xc0ffda:0x2e122f),x0+(x1-x0)*u,y0+(y1-y0)*v,wind0+(wind1-wind0)*v);
    for(let k=0;k<4;k++) {
      const a=ids[k],b=ids[(k+1)%4],i=2*k;
      skin.idx.push(a,b,loop[i+1],a,loop[i+1],loop[i],b,loop[(i+2)%8],loop[i+1]);
    }
    const disc=glowing?hole.map((id,i)=>point(blue,pos(id),C(0x24bac4),
      .5+.5*cos(i*PI/4),.5+.5*sin(i*PI/4),skin.wind[id])):hole;
    for(let k=0;k<8;k++) {
      const j=(k+1)%8;
      quad(skin,loop[k],loop[j],hole[j],hole[k]);
      base.idx.push(mid,disc[k],disc[j]);
    }
  }
  function ring(cols,fn) {
    const ids=[];
    for(let i=0;i<=cols;i++) ids.push(point(skin,...fn(i/cols,i)));
    skin.pairs.push([ids[0],ids[cols]]);
    return ids;
  }
  function join(prev,next,chance=0,glow=0) {
    for(let i=0;i<prev.length-1;i++) {
      const ids=[prev[i],prev[i+1],next[i+1],next[i]];
      if(chance>0&&rand()<chance) ostium(ids,rand()<glow);
      else quad(skin,...ids);
    }
  }
  const colourSets=[
    [0x462041,0x972948,0xd94735,0xf27733,0xffb946],
    [0x4b284c,0x892d56,0xcb3746,0xf76640,0xffbc66],
    [0x46204b,0x843962,0xbf304d,0xec533f,0xff9e55]
  ];
  // Mouth profiles run over a rounded lip, then down inside the cavity.
  const rimProfile=[
    [.977,1.008,0xffbd5c],[.998,.987,0xffd575],[1,.921,0xffed9c],
    [.99,.852,0xf8ab51],[.963,.81,0xca5739],[.91,.764,0x882536],
    [.83,.708,0x481e40],[.736,.654,0x251937],[.643,.596,0x162339],
    [.536,.514,0x137589],[.452,.369,0x276a7a],[.421,.19,0x1a364f],
    [.40,.001,0x171835]
  ];
  function vase(start,mid,end,tangent,radius,style,cols,rows,phase) {
    const a=V(...start),b=V(...mid),d=V(...end);
    const dir=V(...tangent).normalize();
    const c=d.clone().addScaledVector(dir,-radius*1.24);
    const path=t=>a.clone().multiplyScalar((1-t)**3)
      .addScaledVector(b,3*t*(1-t)**2).addScaledVector(c,3*t*t*(1-t)).addScaledVector(d,t**3);
    const [bottom,base,body,middle,lip]=colourSets[style];
    const verts=[];
    const s0=rand(),v0=rand();
    const circumference=radius*TAU/.756,length=d.distanceTo(a)/.756;
    function section(t,scale,colour,edge=0) {
      const centre=path(t);
      const axis=path(min(1,t+.001)).sub(path(max(0,t-.001))).normalize();
      const x=axis.clone().cross(V(0,0,1)).normalize();
      const z=x.clone().cross(axis);
      const weight=t*t*min(1,.24+d.y);
      const ids=ring(cols,u=>{
        const theta=u*TAU;
        const roll=theta+.146*sin(t*4.1+phase);
        const lobe=.071*sin(3*roll+phase)+.054*cos(5*roll-phase)+.029*sin(8*theta-3*t+phase);
        const wrinkle=sin(27*t+phase+sin(3*theta+phase))*.022+sin(9*theta-phase+2.2*t)*.018;
        const wave=.123*sin(3*roll+phase*1.24)+.074*cos(5*theta+phase)+.064*sin(theta-phase);
        const a=theta+.028*sin(4*theta+phase+t*2);
        const r=radius*scale*(1+lobe+wrinkle);
        const fold=sat((t-.34)/.59);
        const p=centre.clone().addScaledVector(x,r*sin(a)).addScaledVector(z,.944*r*cos(a))
          .addScaledVector(axis,radius*wave*fold*fold*(3-2*fold));
        p.y=max(p.y,.008);
        const pigment=tint(colour,1+.139*cos(5*roll-phase)+.092*sin(11*theta+3*t+phase)+.064*sin(t*24+phase));
        pigment.lerp(C(0x632251),.15*sat(.27-sin(4*a+phase+t*6))*(1-edge));
        pigment.lerp(C(0x391939),.66*sat((.184-p.y)*10));
        return [p,pigment,s0+u*circumference,v0+t*length,weight];
      });
      verts.push(ids);
    }
    for(let j=0;j<=rows;j++) {
      const t=.94*j/rows;
      const radiusScale=.744+.115*cos(t*TAU+.2)+.081*t+.064*sin(t*11+phase)+.052*t**4+.12*sat(1-t*4);
      let tone=t<.34?mix(bottom,base,t/.34):t<.663?mix(base,body,(t-.34)/.323):mix(body,middle,(t-.663)/.25);
      tone.lerp(C(lip),.69*sat((t-.789)/.17));
      section(t,radiusScale,tone);
      if(j) join(verts[j-1],verts[j],j===1?.028:.098,j===rows?.18:.35);
    }
    // The spreading basal fibres are fixed even where a growing tube extends
    // just beyond the common holdfast.
    const foot=ring(cols,(u,i)=>{
      const p=pos(verts[0][i]).lerp(a,.23);
      p.y=0;
      return [p,C(0x351638),s0+u*circumference,v0-.07,0];
    });
    join(foot,verts[0]);
    const hub=point(skin,V(a.x,0,a.z),C(0x291329),s0,v0-.1,0);
    for(let i=0;i<cols;i++) skin.idx.push(hub,foot[i+1],foot[i]);
    for(let j=0;j<rimProfile.length;j++) {
      const [t,r,c]=rimProfile[j];
      const col=j<4?mix(c,lip,.33):C(c);
      section(t,r,col,1);
      const glowZone=j===6||j===7;
      join(verts[verts.length-2],verts[verts.length-1],glowZone?.097:0,.872);
    }
  }

  // A low, lobed holdfast shared by all the tubular growths.
  const cushion=[
    [0,.001,0x331e38],[0,.73,0x331d3b],[.012,.973,0x502041],
    [.035,1,0x5d2250],[.063,.9,0x552146],[.102,.722,0x431a39],
    [.133,.43,0x3f1a37],[.143,.001,0x391833]
  ];
  let last;
  for(let j=0;j<cushion.length;j++) {
    const [h,r,c]=cushion[j];
    const current=ring(36,u=>{
      const angle=TAU*u;
      const e=r*(1+.145*cos(7*angle+.7)+.076*sin(4*angle)+.068*sin(11*angle-1+.2*j));
      const y=h*(1+.37*cos(5*angle+.58)*r+.124*sin(angle*8+h));
      const p=V(.268*e*sin(angle),y,.19*e*cos(angle));
      return [p,tint(c,1+.164*sin(8*angle)),u*1.9,h*1.4,y*.175];
    });
    if(last) join(last,current,j>2&&j<6?.114:0,.31);
    last=current;
  }
  // Ecological growth direction, rather than a rotated display pose.
  vase([-.017,.043,-.039],[.013,.342,-.14],[-.066,.791,-.094],[-.192,.914,.372],.136,0,24,14,.683);
  vase([-.145,.053,-.01],[-.182,.279,.008],[-.309,.512,.042],[-.605,.753,.399],.121,1,21,11,1.569);
  vase([.118,.044,-.022],[.214,.279,-.035],[.302,.626,-.041],[.481,.804,.357],.13,0,22,12,3.723);
  vase([-.082,.047,-.094],[-.134,.188,-.169],[-.227,.377,-.229],[-.593,.774,-.226],.086,2,16,8,3.159);
  vase([.065,.055,-.109],[.087,.205,-.177],[.148,.32,-.255],[.26,.879,-.405],.091,1,16,7,2.579);
  vase([.003,.054,.068],[.04,.238,.135],[.072,.438,.186],[.103,.826,.608],.128,1,21,10,2.049);
  vase([-.111,.039,.082],[-.106,.127,.124],[-.151,.252,.217],[-.312,.783,.583],.081,0,16,7,4.247);
  vase([.161,.051,.052],[.245,.12,.107],[.321,.242,.133],[.75,.612,.261],.079,2,16,7,5.357);
  for(const b of [skin,blue]) {
    const g=new THREE.BufferGeometry();
    for(const [name,values,size] of [['position',b.p,3],['color',b.col,3],['uv',b.uv,2],['windWeight',b.wind,1]]) {
      g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
    }
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const normals=g.getAttribute('normal');
    for(const [i,j] of b.pairs) {
      const v=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,v.x,v.y,v.z);normals.setXYZ(j,v.x,v.y,v.z);
    }
    const mesh=new THREE.Mesh(g,b.m);
    mesh.name=b.m.name;
    root.add(mesh);
  }
  return root;
}
