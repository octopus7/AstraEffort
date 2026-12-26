import * as THREE from 'three';

export const view = [.58,.361,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Claret velvet reading chair';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tau=2*Math.PI;
  const smooth=(x,a,b)=>THREE.MathUtils.smoothstep(x,a,b);
  function pileTexture(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    c.width=c.height=256;
    const ctx=c.getContext('2d'),p=ctx.createImageData(256,256);
    let seed=371;
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const tone=223+29*(seed/4294967296)+4*Math.sin((i+j)*tau/17);
      p.data.set([tone,tone,tone,255],(j*256+i)*4);
    }
    ctx.putImageData(p,0,0);
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  function mat(name,color,roughness,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const velvet=mat('Garnet cotton velvet with brushed pile',0xffffff,.715);
  velvet.vertexColors=true;
  velvet.map=pileTexture();
  const cord=mat('Corded burgundy welt',0x711228,.7);
  const piping=mat('Raised velvet binding',0xab3941,.64);
  const button=mat('Silk covered buttons',0x971f31,.47);
  const brass=mat('Aged gilt upholstery nails',0xe7a14c,.39,.7);
  const frame=mat('Shellac finished walnut',0x6a321e,.35);
  const rim=mat('Exposed walnut heartwood',0x9b5227,.4);
  const red=new THREE.Color(0x8f1929);
  function add(g,m,pt){
    const mesh=new THREE.Mesh(g,m);
    if(pt)mesh.position.copy(pt);
    root.add(mesh);
    return mesh;
  }
  // Soft continuous panels. Tone follows compression and the direction of the nap.
  function panel(n,m,point,flip=false,loop=false,material=velvet){
    const xyz=[],rgb=[],uv=[],idx=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m;
      const [p,gain]=point(u,v,i,j);
      xyz.push(...p.toArray());
      rgb.push(red.r*gain,red.g*gain**1.24,red.b*gain**1.1);
      uv.push(p.x*5+p.z*2.2,p.y*5-p.z*4);
      const a=j*(n+1)+i;
      if(i&&j) {
        const b=a-1,c=a-n-1,d=c-1;
        if(flip)idx.push(d,a,c,d,b,a);
        else idx.push(d,c,a,d,a,b);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();
    if(loop){
      const normals=g.attributes.normal;
      for(let j=0;j<=m;j++){
        const k=j*(n+1);
        const v=V().fromBufferAttribute(normals,k).add(V().fromBufferAttribute(normals,k+n)).normalize();
        for(const i of [k,k+n])normals.setXYZ(i,v.x,v.y,v.z);
      }
    }
    add(g,material);
  }
  function seam(points,r,m,segments=points.length){
    const path=new THREE.CatmullRomCurve3(points,true,'centripetal');
    add(new THREE.TubeGeometry(path,segments,r,6,true),m);
  }
  const dome=new THREE.SphereGeometry(1,8,3,0,tau,0,Math.PI/2);
  function tack(p,r,m){
    const mesh=add(dome,m,p);
    mesh.scale.set(r,r*.64,r);
    mesh.rotation.x=Math.PI/2;
  }
  // Alternating button rows. Diamond folds meet at the sunk covered buttons.
  function back(x,y,rear=false){
    const px=x*(.322+.037*y+.018*Math.sin(y*Math.PI)-.038*y**9);
    const py=.255+.732*y+.063*y**4*(1-x*x)-.041*x**8*y**7;
    if(rear)return [V(px,py,-.354-.083*y+.031*x*x-.008*Math.sin(Math.PI*y)),.77+.12*y];
    const a=4*x,b=8*y-2;
    const w=smooth(y,.18,.345)*smooth(1-y,0,.11)*smooth(1-Math.abs(x),0,.20);
    const s=Math.abs(Math.sin((a+b)*Math.PI*.5));
    const t=Math.abs(Math.sin((a-b)*Math.PI*.5));
    const puff=Math.pow(s*t,.54);
    const tuft=Math.exp(-3.4*(s*s+t*t));
    const gather=.0017*Math.sin(a*16+b*4)*(1-puff);
    const pz=-.178-.116*y+.103*x*x+(.029*puff-.023*tuft+gather)*w;
    const shade=(.62+(.64*puff-.30*tuft)*w+.16*y)*(.6+.4*smooth(y,.135,.36));
    return [V(px,py,pz),shade];
  }
  panel(64,56,(u,v)=>back(2*u-1,v));
  panel(16,14,(u,v)=>back(2*u-1,v,true),true);
  const boundary=[];
  for(let i=0;i<64;i++)boundary.push([i/32-1,0]);
  for(let i=0;i<56;i++)boundary.push([1,i/56]);
  for(let i=0;i<64;i++)boundary.push([1-i/32,1]);
  for(let i=0;i<56;i++)boundary.push([-1,1-i/56]);
  function cove(i,v){
    const [x,y]=boundary[i%boundary.length];
    // The rear face uses every fourth edge vertex of the front grid.
    const i0=i-i%4;
    const p0=back(...boundary[i0%boundary.length],true)[0];
    const p1=back(...boundary[(i0+4)%boundary.length],true)[0];
    const pos=back(x,y)[0].lerp(p0.lerp(p1,i%4*.25),.5-.5*Math.cos(Math.PI*v));
    const n=V(x**9,y**8-(1-y)**8,0).normalize();
    return pos.addScaledVector(n,.051*Math.sin(Math.PI*v));
  }
  panel(boundary.length,8,(u,v,i)=>[cove(i,v),.79+.34*Math.sin(Math.PI*v)],true,true);
  seam(boundary.filter((p,i)=>i%3===0).map((p,i)=>cove(i*3,.53)),.004,cord,104);
  for(let i=0;i<5;i++)for(let x=-3+i%2;x<=3;x+=2){
    const p=back(x/4,(3+i)/8)[0];
    if(Math.abs(x)===3&&i<3)continue;
    p.z+=.014;
    const o=add(new THREE.SphereGeometry(1,10,6),button,p);
    o.scale.set(.0136,.0136,.010);
    o.rotation.y=-x*.12;
  }
  // Boxed feather cushion, lower upholstered deck, and the exposed walnut rail.
  const power=t=>Math.sign(t)*Math.pow(Math.abs(t),.38);
  function pad(w,d,z,sections,lines,m=velvet){
    const n=40;
    // Sample the outline by length, so that the rolled corners hold their form.
    const outline=new THREE.CatmullRomCurve3(Array.from({length:64},(_,i)=>
      V(w*power(Math.cos(i*tau/64)),0,d*power(Math.sin(i*tau/64)))),true);
    const edge=outline.getSpacedPoints(n);
    function sample(i,j){
      const [scale,y,light]=sections[j];
      const p=edge[i].clone().multiplyScalar(scale);
      p.z+=z;p.y=y;
      const ripple=m===velvet?.018*Math.sin(i*2.4+j*.3):0;
      return [p,light+ripple];
    }
    panel(n,sections.length-1,(u,v,i,j)=>sample(i,j),true,true,m);
    for(const [j,r,trim] of lines)seam(edge.slice(0,n).map((p,i)=>sample(i,j)[0]),r,trim);
  }
  pad(.414,.367,.003,[
    [0,.144,1],[.98,.144,1],[1,.15,1],[1,.171,1],[.988,.178,1],[0,.178,1]
  ],[[2,.004,rim]],frame);
  pad(.415,.372,.004,[
    [0,.171,.7],[.972,.171,.78],[.997,.181,.84],[1,.211,.93],[.995,.269,.9],
    [.979,.288,.68],[.923,.298,.62],[0,.299,.62]
  ],[[2,.0043,cord],[5,.0045,piping]]);
  pad(.288,.325,.076,[
    [0,.285,.52],[.91,.286,.64],[.974,.298,.83],[.989,.308,.88],[1,.34,.91],
    [1,.379,1.02],[.98,.412,1.09],[.945,.423,1],[.89,.436,1.02],[.74,.45,1.03],
    [.57,.455,1.08],[.35,.45,1],[0,.444,.91]
  ],[[3,.0042,cord],[6,.0045,piping]]);
  // A stuffed roll grows higher toward the shoulder. Its cut end is gathered
  // around an inset horseshoe of brass upholstery tacks.
  for(const sign of [-1,1]){
    const curve=new THREE.CatmullRomCurve3([
      [.257,.289],[.258,.397],[.251,.546],[.246,.619],[.278,.669],[.344,.692],
      [.413,.689],[.465,.655],[.477,.602],[.457,.561],[.425,.535],
      [.414,.477],[.412,.36],[.410,.290],[.38,.253],[.306,.25]
    ].map(([x,y])=>V(x,y,0)),true);
    function arm(u,scale,z){
      const point=curve.getPointAt(u);
      const t=Math.max(0,(.31-z)/.65);
      const rise=smooth(point.y,.24,.58)*(.153*t**2.35-.021*Math.sin(t*Math.PI));
      const x=.35+(point.x-.35)*scale-.019*smooth(t,.78,1);
      return V(x*sign,.553+(point.y-.553)*scale+rise,z+.019);
    }
    const sections=[
      [0,-.349,.69],[.8,-.347,.79],[.94,-.325,.89],[1,-.285,.93],[1,-.219,.99],
      [1,-.135,1],[1,-.03,1],[1,.073,1.03],[1,.184,1.05],[1,.282,1.05],
      [.995,.316,1.04],[.971,.344,1.03],[.925,.356,.95],[.883,.36,.76],
      [.815,.363,.86],[.72,.369,.99],[.5,.376,1.07],[.23,.38,1.02],[0,.381,.96]
    ];
    panel(48,sections.length-1,(u,v,i,j)=>{
      const [scale,z,light]=sections[j];
      const p=arm(u,scale,z);
      return [p,light*(.7+.35*smooth(p.y,.22,.67))];
    },sign>0,true);
    const row=(scale,z)=>Array.from({length:48},(_,i)=>arm(i/48,scale,z));
    seam(row(.89,.361),.0046,cord);
    seam(row(.995,-.256),.004,cord);
    for(let i=0;i<26;i++){
      const p=arm((i+.5)/26,.78,.365);
      if(p.y>.278)tack(p,.0062,brass);
    }
  }
  for(let i=-9;i<=9;i++){
    const x=i*.033;
    const z=.004+.372*(1-Math.abs(x/.415)**5.26)**.19;
    tack(V(x,.213,z-.001),.0058,brass);
  }
  const leg=new THREE.LatheGeometry([
    [0,0],[.028,0],[.032,.007],[.031,.016],[.026,.023],[.024,.046],
    [.031,.052],[.032,.059],[.029,.065],[.043,.075],[.05,.086],[.051,.098],
    [.045,.109],[.036,.115],[.039,.121],[.05,.13],[.053,.144],[.05,.153],[0,.153]
  ].map(([r,y])=>new THREE.Vector2(r,y)),16);
  for(const x of [-.318,.318]) for(const z of [-.274,.274]){
    add(leg,frame,V(x,0,z));
    add(new THREE.CylinderGeometry(.032,.032,.009,18),brass,V(x,.012,z));
    add(new THREE.CylinderGeometry(.033,.033,.005,18),rim,V(x,.056,z));
  }
  const bounds=new THREE.Box3().setFromObject(root,true);
  for(const piece of root.children)piece.position.z-=(bounds.min.z+bounds.max.z)*.5;
  return root;
}
