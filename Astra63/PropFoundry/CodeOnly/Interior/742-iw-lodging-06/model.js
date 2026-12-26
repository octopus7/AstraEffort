import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi = Math.PI;
function finish(name,color,metalness=.12,roughness=.53) {
  return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
}

// Bake the fittings on each rigid part by material.
function assembly(name) {
  const bins=new Map();
  function place(g,mat,pos=[0,0,0],rotation=null) {
    if (rotation) g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]);
    g.translate(...pos);
    if (!bins.has(mat)) bins.set(mat,[]);
    bins.get(mat).push(g.index?g.toNonIndexed():g);
  }
  function slab(mat,x,y,z,w,h,d,r=.0006,angle=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    place(g,mat,[x,y,z],angle?[0,0,angle]:null);
  }
  function disc(mat,x,y,z,r,d,segments=12) {
    place(new THREE.CylinderGeometry(r,r,d,segments),mat,[x,y,z],[pi/2,0,0]);
  }
  function group() {
    const result=new THREE.Group();
    result.name=name;
    for(const [material,geos] of bins) {
      const part=new THREE.Mesh(mergeGeometries(geos),material);
      part.name=material.name;
      result.add(part);
    }
    return result;
  }
  return {place,slab,disc,group};
}

// Laid flat, with a cotton backing and an 83 mm wide horsehide stropping face.
// The two end fittings hinge about their respective Z axes in the leather folds.
export const view=[1.18,1.13,1];
export function setState(root,active) {
  root.getObjectByName('Spring loaded thumb bolt').position.x=active?-.043:-.060;
}

export function createProp(){
  const face=finish('Burnished russet horsehide',0xffffff,.03,.57);
  face.vertexColors=true;
  const lining=finish('Underside of tanned hide',0xbd8053,.02,.81);
  const edge=finish('Waxed edge dye',0x582820,.04,.52);
  const keeper=finish('Oxblood folded leather',0x853c29,.04,.51);
  const channel=finish('Tooled leather channels',0x60251b,.03,.67);
  const buff=finish('Honed leather grain',0xbe6740,.01,.69);
  const flax=finish('Unbleached cotton web',0xdec6a0,.01,.91);
  const weft=finish('Red selvage yarn',0xa6492d,.02,.89);
  const thread=finish('Waxed linen stitches',0xf3c98b,.03,.61);
  const gold=finish('Chased brass',0xd59c45,.68,.37);
  const patina=finish('Aged brass folds',0x99622f,.57,.46);
  const nickel=finish('Nickel spring bolt',0xbec4b9,.73,.32);
  const copper=finish('Peened copper rivets',0xc47245,.62,.37);
  const wood=finish('Oiled walnut handhold',0x8c4527,.03,.44);
  const signs=[-1,1];
  const a=assembly('Horsehide and cotton strop');
  const len=.217, pivot=.0132;
  const V=(...p)=>new THREE.Vector3(...p);
  // Smooth parametric strips keep the grain and the edge binding on the leather.
  function patch(mat,nu,nv,point,flip=false,tint=null){
    const pos=[],uv=[],indices=[],colors=[];
    for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){
      const u=i/nu,v=j/nv,k=i*(nv+1)+j;
      pos.push(...point(u,v));
      uv.push(u,v);
      if(tint) colors.push(...tint(u,v).toArray());
      if(i<nu&&j<nv) {
        const b=k+1,c=k+nv+1,d=c+1;
        if(flip) indices.push(k,c,b,b,c,d);
        else indices.push(k,b,c,b,d,c);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(tint)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    a.place(g,mat);
  }
  function cord(part,m,pts,r,steps=28,segments=8){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    part.place(new THREE.TubeGeometry(path,steps,r,segments),m);
  }
  function bar(part,m,p,q,r,n=12,endRadius=r){
    const start=V(...p),dir=V(...q).sub(start);
    const g=new THREE.CylinderGeometry(endRadius,r,dir.length(),n);
    start.addScaledVector(dir,.5);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
    part.place(g,m,start.toArray());
  }
  const cotton=x=>.00232+.00768*(x/len)**2;
  function hide(x){
    const t=(x+len)/(2*len);
    return cotton(x)+.006+.029*Math.sin(t*pi)**2*Math.exp(-(((t-.38)/.295)**2));
  }
  const top=(x,z)=>hide(x)+.003-.00027*(z/.0415)**2;
  const along=t=>(2*t-1)*len;

  // The canvas rests on the counter. The leather has retained its slight roll.
  patch(flax,36,1,(u,v)=>[along(u),cotton(along(u))+.00225,(2*v-1)*.0398]);
  patch(flax,36,1,(u,v)=>[along(u),cotton(along(u))-.00225,(2*v-1)*.0398],true);
  for(const s of signs){
    patch(flax,36,1,(u,v)=>[along(u),cotton(along(u))+(2*v-1)*.00225,.0398*s],s>0);
    patch(weft,36,1,(u,v)=>[along(u),cotton(along(u))+(2*v-1)*.00065,.0399*s],s>0);
    for(const y of signs){
      patch(weft,36,1,(u,v)=>[along(u),cotton(along(u))+y*.00232,.0361*s+v*.0011],y<0);
    }
  }
  patch(face,60,24,(u,v)=>{
    const x=along(u), z=(2*v-1)*.0404;
    return [x,top(x,z),z];
  },false,(u,v)=>{
    const middle=Math.sin(v*pi)**.44;
    const sheen=.57+.14*Math.sin(8*u)+.05*Math.sin(31*v+21*u)+.026*Math.cos(71*v+84*u);
    return new THREE.Color(0x5a1c17).lerp(new THREE.Color(0xbc5730),middle*sheen+.11);
  });
  patch(lining,60,1,(u,v)=>[along(u),hide(along(u))-.0028,(2*v-1)*.0404],true);
  for(const s of signs){
    patch(edge,60,3,(u,v)=>{
      const x=along(u);
      return [x,hide(x)-.0028+v*.00555,s*(.0404+.0011*Math.sin(pi*v))];
    },s>0);
    for(const ofs of [.0342,.0367]){
      patch(channel,60,1,(u,v)=>{
        const x=along(u),z=s*(ofs+.00068*v);
        return [x,top(x,z)+.00009,z];
      },s<0);
    }
  }
  for(let j=0;j<17;j++){
    const z0=.028*Math.sin(j*15.41), x0=-.143+.17*(.5+.5*Math.cos(j*32.1));
    const l=.048+.062*(.5+.5*Math.sin(j*46.68));
    patch(j%3===0?buff:keeper,12,1,(u,v)=>{
      const x=x0+u*l,z=z0+(v-.5)*.00062*Math.sin(u*pi)+.0007*u;
      return [x,top(x,z)+.00012,z];
    });
  }

  // Bound ends curl fully around the bars, reinforced on both faces.
  for(const s of signs){
    const cut=v=>.145+.019*(2*v-1)**2;
    const lower=(x)=>cotton(x)-.00515;
    const upper=(x)=>hide(x)+.0056;
    const w=.0415;
    patch(keeper,14,24,(u,v)=>{
      const x=cut(v)+(len-cut(v))*u;
      return [s*x,upper(s*x),w*(2*v-1)];
    },s<0);
    patch(keeper,14,24,(u,v)=>{
      const x=cut(v)+(len-cut(v))*u;
      return [s*x,lower(s*x),w*(2*v-1)];
    },s>0);
    for(const b of signs) {
      patch(edge,1,24,(u,v)=>{
        const x=s*cut(v);
        return [x,(b>0?upper(x):lower(x))-b*u*.0033,w*(2*v-1)];
      },b*s>0);
      patch(edge,14,1,(u,v)=>{
        const x=s*(cut(1)+u*(len-cut(1)));
        return [x,upper(x)-.0035*v,b*w];
      },s*b<0);
      patch(edge,14,1,(u,v)=>{
        const x=s*(cut(1)+u*(len-cut(1)));
        return [x,lower(x)+v*.0043,b*w];
      },s*b>0);
    }
    for (const radius of [.0084,.00523]){
      patch(keeper,20,1,(u,v)=>[s*(len+radius*Math.sin(u*pi)),pivot+radius*Math.cos(u*pi),w*(2*v-1)],s* (radius>.007?1:-1)<0);
    }
    for(const b of signs) {
      patch(edge,20,1,(u,v)=>{
        const r=.00523+v*.00317;
        return [s*(len+r*Math.sin(u*pi)),pivot+r*Math.cos(u*pi),b*w];
      },s*b>0);
    }
    // Curved saddle stitching, with a distinct impression under each loop.
    for(let j=0;j<16;j++){
      const end=v=>{
        const x=s*(cut(v)+.0053);
        return [x,upper(x)+.00017,w*(2*v-1)];
      };
      bar(a,thread,end(.058+j*.055),end(.058+(j+.68)*.055),.00058,6);
    }
    for(const b of signs) {
      for(let j=0;j<7;j++){
        const pt=t=>[s*t,upper(s*t)+.00021,b*.0367];
        const x=.169+j*.0063;
        bar(a,thread,pt(x),pt(x+.0039),.00057,6);
      }
      const x=s*.187, z=b*.0244, h=upper(x);
      bar(a,patina,[x,h-.001,z],[x,h+.0009,z],.0074,20);
      bar(a,gold,[x,h+.0009,z],[x,h+.0015,z],.0064,20,.0055);
      bar(a,copper,[x,h+.0015,z],[x,h+.0027,z],.0048,16,.0038);
      bar(a,copper,[x,lower(x)+.00025,z],[x,lower(x)-.0009,z],.0062,16,.0047);
    }
  }

  // Debossed rosette on the reinforced head, clear of the stropping surface.
  for (const [n,r,inner,m] of [[48,.0142,.0131,channel],[48,.0119,.0112,patina],[16,.009,.0039,channel]]){
    patch(m,n,1,(u,v)=>{
      const phi=2*pi*u;
      const outer=n===16&&Math.round(u*n)%2?.0055:r;
      const radius=inner+v*(outer-inner);
      const x=-.185+radius*Math.cos(phi);
      return [x,hide(x)+.00586,radius*Math.sin(phi)];
    },true);
  }
  const root=new THREE.Group();
  root.name='Hanging barber strop';
  root.add(a.group());

  // Brass bow and turned walnut tensioning handle.
  const bow=assembly('Tensioning handle');
  bar(bow,patina,[0,0,-.045],[0,0,.045],.0049);
  for(const s of signs) {
    cord(bow,gold,[[0,0,s*.042],[.002,0,s*.05],[.011,.0001,s*.052],
      [.081,.0022,s*.055],[.095,.0023,s*.055]],.0045,22,10);
    bar(bow,patina,[.095,.0023,s*.045],[.095,.0023,s*.0585],.0112,16,.0124);
    bar(bow,gold,[.095,.0023,s*.058],[.095,.0023,s*.061],.0126,20,.0101);
    bar(bow,nickel,[.095,.0023,s*.061],[.095,.0023,s*.063],.006,14,.0054);
    bow.slab(edge,.095,.0023,s*.063,.008,.0017,.0007,0,.51);
    bar(bow,gold,[.095,.0023,s*.041],[.095,.0023,s*.048],.014,20,.0135);
    for(const z of [.029,.034,.038]){
      bar(bow,patina,[.095,.0023,s*z],[.095,.0023,s*(z+.0012)],.0125,18);
    }
  }
  const profile=[[0,-.046],[.013,-.046],[.0138,-.041],[.0121,-.039],
    [.012,-.028],[.0147,-.022],[.0155,-.009],[.0155,.009],[.0147,.022],
    [.012,.028],[.0121,.039],[.0138,.041],[.013,.046],[0,.046]];
  bow.place(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),24),wood,[.095,.0023,0],[pi/2,0,0]);
  const tension=bow.group();
  tension.position.set(len,pivot,0);
  root.add(tension);

  // The D ring, swivelling bolt snap and spring catch are distinct rigid parts.
  const dee=assembly('Suspension D ring');
  bar(dee,patina,[0,0,-.044],[0,0,.044],.0049);
  cord(dee,gold,[[0,0,.043],[-.003,0,.048],[-.011,0,.047],[-.029,0,.037],
    [-.042,0,.019],[-.044,0,.009],[-.044,0,-.009],[-.042,0,-.019],
    [-.029,0,-.037],[-.011,0,-.047],[-.003,0,-.048],[0,0,-.043]],.0045,42,10);
  const hinge=dee.group();
  hinge.position.set(-len,pivot,0);
  root.add(hinge);
  const snap=assembly('Swivel snap hook');
  snap.disc(patina,0,0,0,.009,.018,20);
  for(const s of signs) snap.disc(gold,0,0,s*.009,.008,.003,18);
  bar(snap,gold,[-.002,0,0],[-.022,0,0],.008,24,.0068);
  bar(snap,patina,[-.011,0,0],[-.017,0,0],.0102,20);
  bar(snap,gold,[-.012,0,0],[-.016,0,0],.0107,20);
  bar(snap,gold,[-.017,0,0],[-.044,0,0],.0084,18,.0064);
  cord(snap,gold,[[-.032,0,-.003],[-.046,0,-.01],[-.056,0,-.018],[-.069,0,-.0185],
    [-.079,0,-.009],[-.078,0,.004],[-.07,0,.011],[-.063,0,.009],[-.06,0,.0045]],.0051,36,10);
  bar(snap,patina,[-.04,0,0],[-.045,0,0],.0075,18);
  const swivel=snap.group();
  swivel.position.x=-.044;
  hinge.add(swivel);
  const catchPart=assembly('Spring loaded thumb bolt');
  bar(catchPart,nickel,[.022,0,0],[-.0015,0,0],.0037,14);
  bar(catchPart,nickel,[.012,0,.003],[.012,0,.013],.0025,10);
  catchPart.slab(gold,.012,0,.014,.011,.006,.0035,.0014);
  const plunger=catchPart.group();
  plunger.position.x=-.06;
  swivel.add(plunger);
  return root;
}
