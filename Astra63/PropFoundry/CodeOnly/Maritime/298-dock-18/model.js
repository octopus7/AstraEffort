import * as THREE from 'three';

export const view=[.52,.36,1];

// Rope fender to hang against a quay. The horsehair packing is seized in
// tarred canvas. Two banks of hemp lines cross over and under one another.
export function createProp(){
  const result=new THREE.Group(), batches=new Map(), pi=Math.PI, tau=2*pi;
  const V=(...p)=>new THREE.Vector3(...p);
  // One small tile of laid rope, repeated by cable diameter along the tube.
  function fibreTile(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'),N=256;
    c.width=c.height=N;
    const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const a=tau*x/N,b=tau*y/N,q=a*2+b*3;
      const s=(1+Math.cos(q))*.5;
      const yarn=8*Math.sin(q*9+b+Math.cos(q)*2)+5*Math.sin(q*19+b*2)+4*Math.cos(a*14+b*28);
      const f=235-70*s**8+10*Math.sin(q+.37)+yarn;
      const i=(y*N+x)*4;
      im.data[i]=f;im.data[i+1]=f;im.data[i+2]=f;im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.name='Twisted hemp fibres';
    return t;
  }
  const tile=fibreTile();
  function mat(name,color,rope=false,roughness=.77,metalness=0){
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,side:THREE.DoubleSide});
    if(rope&&tile){m.map=tile;m.bumpMap=tile;m.bumpScale=.014;}
    return m;
  }
  const canvas=mat('Pitch-soaked sailcloth',0x423729),
    bedding=mat('Dark rope packing',0x927047,true),old=mat('Quayside grime on cordage',0x956843,true),
    hemp=mat('Honey manila rope',0xe1ad6c,true), straw=mat('Sun-bleached hemp',0xefc080,true),
    ochre=mat('Water-darkened hemp',0xc28a53,true),bronze=mat('Shackle pin bronze',0xd79c4f,false,.39,.69),
    binding=mat('Old green tarred cord',0x2b716b,true),green=mat('Dark teal serving',0x235556,true),
    rust=mat('Brick red flax whipping',0xc95330,true),tan=mat('Oiled chafe leather',0x884625),
    iron=mat('Blued iron thimble',0x364f56,false,.42,.54),steel=mat('Rubbed steel edges',0x819191,false,.37,.58),
    brass=mat('Forged shackle',0x415962,false,.42,.61);
  function add(m,g,p,rot){
    if(rot)g.rotateX(rot);
    if(p)g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    if(!batches.has(m))batches.set(m,{position:[],normal:[],uv:[]});
    const batch=batches.get(m);
    for(const k of Object.keys(batch))batch[k].push(...g.attributes[k].array);
  }
  function cable(m,ps,r,n,k=7,closed=false){
    const path=new THREE.CatmullRomCurve3(ps.map(p=>V(...p)),closed);
    const g=new THREE.TubeGeometry(path,n,r,k,closed);
    const uv=g.attributes.uv,rep=Math.max(1,Math.round(path.getLength()/(r*8.9)));
    for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*rep);
    add(m,g);
  }
  const round=(a,y,r)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  function hoop(m,y,r,w,wave=0,ph=0,k=6,n=32){
    const path=Array.from({length:28},(_,j)=>{
      const a=j*tau/28;
      return round(a,y+wave*Math.sin(7*a+ph),r+.0014*Math.cos(4*a+ph));
    });
    cable(m,path,w,n,k,true);
  }
  function lathe(m,ps,count=28){
    add(m,new THREE.LatheGeometry(ps.map(([x,y])=>new THREE.Vector2(x,y)),count));
  }
  const profile=[[.008,.029],[.063,.031],[.104,.043],[.152,.074],[.185,.112],[.203,.164],
    [.215,.28],[.222,.448],[.219,.593],[.207,.716],[.189,.787],[.161,.84],[.106,.875],[.056,.883],[.004,.883]];
  lathe(canvas,profile);
  const R=y=>{
    const b=profile.findIndex(([r,v])=>v>=y),[r0,y0]=profile[b-1],[r1,y1]=profile[b];
    return r0+(r1-r0)*(y-y0)/(y1-y0);
  };
  // Recessed foundation courses, shaded through the gaps of the sennit.
  for(let j=0;j<17;j++){
    const y=.134+j*.041;
    hoop(j<4?old:bedding,y,R(y)-.012,.021,.0017,.78*j,4,20);
  }
  // Every half pitch crosses a member of the other bank. Alternate the radial
  // rise at these nodes so that crossings are modeled through the full depth.
  const count=10,pitch=tau/count,steps=10;
  for(const hand of [-1,1])for(let i=0;i<count;i++){
    const path=[];
    for(let j=-3;j<=steps*3+3;j++){
      const k=j/3,t=k/steps,a=i*pitch+hand*k*pitch*.5;
      const y=.158+t*.574+.0026*Math.sin(a*3+.4);
      const over=.0186*hand*Math.cos(k*pi);
      const tuck=Math.max(0,-k,k-steps);
      const r=R(y)+.023+over+.0024*Math.sin(4*a+2*y)-.053*tuck*tuck;
      path.push(round(a,y,r));
    }
    const shade=(i+hand+4)%5;
    cable(shade===1?straw:shade===3?ochre:hemp,path,.0297,36,7);
  }
  // Leather wear pads end the weave at its shoulders. Raised protective
  // binding goes round each shoulder in two interlocking passes.
  for(const top of [false,true]){
    const dir=top?1:-1,y0=top?.775:.116;
    lathe(tan,[[.169,y0-.044],[.221,y0-.041],[.237,y0-.035],[.239,y0+.032],[.209,y0+.046],[.174,y0+.046]]);
    for(const d of [-1,1]){
      const ps=[];
      for(let j=0;j<96;j++){
        const a=j*tau/96;
        ps.push(round(a,y0+.014*d*Math.cos(10*a),.243+.011*d*Math.sin(10*a)));
      }
      cable(d>0?binding:green,ps,.0185,80,7,true);
    }
    hoop(top?straw:ochre,y0-.041*dir,.234,.016,.0018);
    hoop(rust,y0+.036*dir,.219,.013,.002);
    hoop(green,y0+.054*dir,.203,.016,.0022);
  }
  // Concentrically finished heel and rounded crown.
  for(const [y,r,w,c] of [[.049,.176,.026,old],[.028,.143,.026,ochre],[.023,.103,.023,old],
    [.026,.063,.023,bedding],[.024,.026,.022,old],[.844,.183,.023,hemp],[.863,.15,.023,ochre],
    [.88,.116,.024,hemp],[.906,.082,.023,ochre]])hoop(c,y,r,w,0,0,6,25);
  // Double rope neck, with a protected teardrop eye.
  const crown=[[.028,.85],[.031,.939],[.044,.986],[.091,1.05],[.114,1.115],
    [.107,1.159],[.082,1.198],[.042,1.221],[0,1.228]];
  function eyePath(scaleX,scaleY,z){
    const half=crown.map(([x,y])=>[x*scaleX,1.107+(y-1.107)*scaleY,z]);
    return half.concat(half.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z]));
  }
  cable(hemp,eyePath(1,1,0),.037,49,10);
  cable(iron,eyePath(.67,.694,.001).slice(1,-1),.0185,32,10);
  for(const d of [-1,1])cable(steel,eyePath(.699,.722,d*.018).slice(1,-1),.0064,32,6);
  lathe(tan,[[.042,.869],[.086,.877],[.081,.984],[.046,.991]],22);
  for(let i=0;i<6;i++)hoop(i===2||i===3?rust:green,.89+i*.0178,.083-i*.0015,.012,.0007,0,6,20);
  // Captive bow shackle. Its worn lower saddle passes through the thimble.
  const shackle=[[0,1.155,0],[0,1.164,.07],[0,1.205,.109],[0,1.263,.101],
    [0,1.31,.066],[0,1.337,.064]];
  cable(brass,shackle.slice(1).reverse().map(([x,y,z])=>[x,y,-z]).concat(shackle),.022,26,9);
  // D-shackle has a narrow throat with opposed forged eyes and a transverse pin.
  for(const s of [-1,1]){
    add(brass,new THREE.CylinderGeometry(.038,.038,.05,16),[0,1.336,s*.065],pi/2);
    add(steel,new THREE.CylinderGeometry(.03,.03,.009,16),[0,1.336,s*.092],pi/2);
  }
  add(bronze,new THREE.CylinderGeometry(.02,.02,.229,14),[0,1.336,0],pi/2);
  add(bronze,new THREE.CylinderGeometry(.032,.032,.021,8),[0,1.336,.113],pi/2);
  add(iron,new THREE.BoxGeometry(.031,.006,.004),[0,1.336,.124]);
  for(const [mat,attribs] of batches){
    const geo=new THREE.BufferGeometry();
    for(const k of Object.keys(attribs))geo.setAttribute(k,new THREE.Float32BufferAttribute(attribs[k],k==='uv'?2:3));
    const part=new THREE.Mesh(geo,mat);part.name=mat.name;result.add(part);
  }
  const bounds=new THREE.Box3().setFromObject(result,true);
  for(const piece of result.children)piece.geometry.translate(0,-bounds.min.y,0);
  return result;
}
