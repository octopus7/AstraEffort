import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 기운 마대자루 · 0.60 m across, resting on its filled bottom.
export const view = [.46,.34,1];

const { sin, cos, PI, exp, sqrt } = Math, tau = PI*2;
const v = (x,y,z) => new THREE.Vector3(x,y,z);
const c = h => new THREE.Color(h);
const sat = a => Math.max(0, Math.min(1,a));
const bell = (x,r) => exp(-(x*x)/(r*r));

// Tileable alternating warp and weft. The two scales are independent of the
// hand-shaped low-frequency creases and dirt painted into the vertex colours.
function linen() {
  const n=128, pixels=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
    const x=i/n*tau, y=j/n*tau;
    const a=x*8+.17*sin(y*2+sin(x*3))+.27*cos(y+x);
    const b=y*8+.25*cos(x*2+sin(y*3))+.19*sin(y-x);
    const cross=cos(a/2)*cos(b/2);
    const z=220+11*cos(a)+10*cos(b)+8*cross+9*(cos(a)-cos(b))*cross
      +5*sin(x*3+y)+4*cos(y*2)+4*sin(a*3+b*2);
    const k=4*(i+n*j);
    pixels[k]=pixels[k+1]=pixels[k+2]=Math.min(255,z);
    pixels[k+3]=255;
  }
  const tex=new THREE.DataTexture(pixels,n,n);
  tex.name='Basket weave | unbleached linen';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=true; tex.needsUpdate=true;
  return tex;
}

export function createProp(){
  const root=new THREE.Group(), parts=new Map();
  root.name='Mended burlap sack';
  const weave=linen();
  function mat(name,map=null,roughness=.94) {
    const m=new THREE.MeshStandardMaterial({name,map,roughness,vertexColors:true,side:THREE.DoubleSide});
    parts.set(m,[]); return m;
  }
  const cloth=mat('Flax sack and faded repair cloth',weave);
  const thread=mat('Saddler’s stitches and linen binding');
  const cord=mat('Twisted indigo hemp',null,.87);
  function surface(material,n,m,sample,wrap=false){
    const pos=[], rgb=[], uv=[], ind=[];
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const [p,col,u,w]=sample(i/n,j/m,i,j);
      pos.push(p.x,p.y,p.z); rgb.push(col.r,col.g,col.b);
      uv.push(u??i/n,w??j/m);
      if(i<n && j<m) {
        const k=j*(n+1)+i;
        ind.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ind);g.computeVertexNormals();
    if(wrap){
      const norm=g.attributes.normal;
      for(let j=0;j<=m;j++){
        const i=j*(n+1), t=v().fromBufferAttribute(norm,i).add(v().fromBufferAttribute(norm,i+n)).normalize();
        norm.setXYZ(i,t.x,t.y,t.z); norm.setXYZ(i+n,t.x,t.y,t.z);
      }
    }
    parts.get(material).push(g);
  }
  function line(points,radius,tint,material=thread,sides=5,sections=points.length-1){
    const path=new THREE.CatmullRomCurve3(points);
    const g=new THREE.TubeGeometry(path,sections,radius,sides,false);
    const colors=[];
    for(let i=0;i<g.attributes.position.count;i++){
      const a=c(tint).multiplyScalar(.95+.05*sin(tau*i/(sides+1)));
      colors.push(a.r,a.g,a.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    parts.get(material).push(g);
  }
  const profile=[[0,.175],[.012,.229],[.042,.268],[.105,.286],[.245,.299],
    [.395,.281],[.515,.254],[.655,.192],[.745,.111],[.79,.076],[.838,.075],[.92,.114],[1,.145]];
  function radius(t){
    let i=0; while(i<profile.length-2 && t>profile[i+1][0]) i++;
    const a=profile[Math.max(0,i-1)], b=profile[i], d=profile[i+1], e=profile[Math.min(i+2,profile.length-1)];
    const span=d[0]-b[0], k=(t-b[0])/span;
    return b[1]+(d[1]-b[1])*k*k*(3-2*k)+span*k*(1-k)*(
      (1-k)*(d[1]-a[1])/(d[0]-a[0])-k*(e[1]-b[1])/(e[0]-b[0]));
  }
  function shape(a,t,offset=0){
    const neck=bell(t-.815,.046), lip=sat((t-.84)/.16);
    const f=a+.065*sin(3*a+5*t)+.13*sin(a-6*t);
    const pleats=.63*sin(9*f+2*t)+.32*cos(14*f-2*t)+.27*sin(6*f);
    const top=sat((t-.43)/.27);
    const base=bell(t-.067,.088);
    let dr=(.023*top*(1-neck)+.014*lip)*pleats;
    dr+=.014*base*(cos(8*a+4*t)+.56*sin(13*a+t*6));
    dr+=(.012*sin(3*a+t*8)+.007*cos(5*a-t*5)+.004*cos(9*a+8*t))*(1-top*.84);
    // Shallow folds fan out above the bottom gussets.
    const cuff=t-.13-.033*sin(3*a+.45)-.019*sin(a+2.3);
    const diagonal=t-.39-.115*sin(2*a-.7);
    const weight=.48+.47*cos(3*a-3.8);
    dr+=(-.017*bell(cuff,.023)+.011*bell(cuff+.033,.031))*(.64+.33*sin(a*4));
    dr+=(-.018*bell(diagonal,.029)+.011*bell(diagonal+.037,.04))*weight;
    const r=radius(t)+dr+offset;
    const y=t*.80+lip*lip*(.016*cos(5*a)+.024*sin(3*a+2.7)+.008*cos(9*a))+
      sin(PI*t)*(.009*sin(a*3+t*4)+.007*cos(5*a-t*3));
    const x=.012*sin(t*5)-.050*t*t-.009*lip;
    const p=v(x+r*sin(a),y,.016*t+r*.894*cos(a));
    const shade=.80+.20*sat(t*5)+Math.min(0,dr)*6-.21*bell(cuff,.025)-.14*bell(diagonal,.03)*weight
       -.27*bell(t-.804,.055)+.041*sin(7*a+6*t)+.028*sin(12*t+4*a);
    return {p,shade};
  }
  const pt=(a,t,o=0)=>shape(a,t,o).p;
  const N=80;
  surface(cloth,N,52,(u,t)=>{
    const a=u*tau, {p,shade}=shape(a,t);
    const col=c('#975732').lerp(c('#d4a762'),.25+.69*sat(t*2.3)+.06*cos(6*a+9*t));
    return [p,col.multiplyScalar(shade),u*40,t*21];
  },true);
  surface(cloth,N,1,(u,t)=>{
    const p=pt(u*tau,0).multiplyScalar(.001+.999*t);
    return [p,c('#8c502c').multiplyScalar(.68+.3*t),p.x*26,p.z*26];
  },true);
  // Folded inner wall, rolled hem and dark gathered cloth at the throat.
  surface(cloth,N,7,(u,w)=>{
    const a=u*tau, t=1-.17*w;
    return [pt(a,t,-.009),c('#d6a561').multiplyScalar(.17+.66*(1-w)**2),u*24,t*21];
  },true);
  surface(cloth,N,2,(u,w)=>{
    const p=pt(u*tau,.83,-.009).lerp(v(-.043,.652,.013),w*.999);
    return [p,c('#664127').multiplyScalar(.45),p.x*24,p.z*24];
  },true);
  const around=(t,o,n=96)=>Array.from({length:n+1},(_,i)=>pt(i*tau/n,t,o));
  line(around(1,-.0045),.0058,'#dbad63',thread,6,112);
  line(around(.961,.001),.0026,'#a76c3c',thread,4,96);
  for(let j=0;j<38;j++){
    const a=j*tau/38;
    line([pt(a,.966,.001), pt(a+.045,.966,.004),pt(a+.09,.966,.001)],.0017,'#ffe3ac');
  }
  for(const a0 of [1.159,1.159-PI]){
    const seam=t=>a0+.071*sin(8*t-.7);
    const strip=(da,r)=>Array.from({length:42},(_,i)=>pt(seam(.012+i*.019)+da,.012+i*.019,r));
    line(strip(0,.0001),.0065,'#79482a');
    line(strip(.015,.002),.0049,'#d29b58');
    for(let k=0;k<27;k++){
      const t=.043+k*.026;
      const a=seam(t), width=.012/radius(t);
      line([pt(a-width,t-.004,-.001),pt(a,t,.009),pt(a+width,t+.004,-.001)],.00215,'#f5d8a3');
    }
  }
  function patch(angle,height,width,length,turn,hue){
    const r=radius(height);
    function local(s,t,o) {
      const x=(s-.5)*width+.003*cos(t*9+angle)*cos(4*s);
      const y=(t-.5)*length+.004*sin(8*s+1)*cos(3*t);
      const a=angle+(x*cos(turn)-y*sin(turn))/r;
      const h=height+(x*sin(turn)+y*cos(turn))/.8;
      return shape(a,h,o);
    }
    surface(cloth,18,14,(s,t)=>{
      const d=Math.min(s,t,1-s,1-t);
      const {p,shade}=local(s,t,.004+.003*bell(d-.06,.05));
      const col=c(hue).multiplyScalar(shade*(1+.07*sin(5*s+3*t)-.19*bell(d,.04)+.14*bell(d-.06,.035)));
      return [p,col,s*width*25,t*length*25];
    });
    for(let face=0;face<4;face++){
      const horizontal=face%2===0, side=face>1?1:0;
      const edge=(u,d,o)=>{
        const k=side?1-d:d;
        return horizontal?local(u,k,o).p:local(k,u,o).p;
      };
      const n=Math.round((horizontal?width:length)/.023);
      line(Array.from({length:2*n+1},(_,j)=>edge(j/(2*n),0,.002)),.0031,'#78432d');
      for(let k=0;k<n;k++){
        const u=(k+.5+.09*sin(11*k+face))/n, gap=.012/(horizontal?length:width);
        line([edge(u-.09/n,-gap,-.002),edge(u,0,.008),edge(u+.09/n,gap,.009),
          edge(u+.12/n,gap*1.17,.001)],.00245,'#ffe6b3',thread,4,3);
      }
    }
  }
  patch(.106,.406,.244,.194,.155,'#bf5938');
  patch(1.565,.249,.143,.121,-.205,'#4c9690');
  patch(3.335,.319,.185,.137,-.355,'#75958b');

  // Three plies run continuously up the neck like a small hawser.
  const turns=3.15, samples=176;
  for(let j=0;j<3;j++){
    const points=[];
    for(let i=0;i<=samples;i++){
      const u=i/samples, a=.23+tau*u*turns, twist=tau*(u*39+j/3);
      const p=pt(a,.779+.07*u,.009+.005*cos(twist));
      p.y+=.005*sin(twist); points.push(p);
    }
    line(points,.0065,['#397d7c','#428987','#4c9990'][j],cord,5);
  }
  const knot=pt(.67,.811,.017);
  const relative=(x,y,z)=>v(x,y,z).add(knot);
  const rope=(pts,r=.009,tint='#3b8786')=>line(pts.map(p=>relative(...p)),r,tint,cord,7,pts.length*4);
  rope([[-.027,.008,.005],[-.02,-.018,.01],[.009,-.017,.02],[.017,.008,.008],[.008,.023,-.007],[-.016,.013,-.001]],.011,'#316c71');
  rope([[-.01,-.018,.003],[-.02,-.003,.023],[.002,.015,.014],[.022,.007,-.012]],.011,'#5fa598');
  rope([[.016,.009,-.012],[.061,.036,-.022],[.095,.026,-.047],[.10,.001,-.056],[.077,-.011,-.04],[.01,.002,.003]]);
  const tails=[
    [[.004,.004,.01],[.038,-.024,.017],[.068,-.071,.037],[.093,-.099,.056],[.126,-.13,.078]],
    [[-.012,.004,.006],[-.03,-.033,.014],[-.026,-.062,.044],[-.005,-.086,.084],[.008,-.122,.125]]
  ];
  for(const t of tails){
    rope(t,.0086,'#408e87');
    const p=relative(...t.at(-1)), dir=p.clone().sub(relative(...t.at(-2))).normalize();
    line([p.clone().addScaledVector(dir,-.011),p.clone().addScaledVector(dir,.002)],.010,'#dfae61',thread,8);
    for(let k=-1;k<=1;k++){
      line([p,p.clone().addScaledVector(dir,.012).add(v(k*.005,0,.002)),p.clone().addScaledVector(dir,.023-.005*k*k).add(v(k*.011,0,.005))],.0032,'#7ab0a2',cord);
    }
  }
  for(const [material,geometries] of parts) {
    const mesh=new THREE.Mesh(mergeGeometries(geometries),material);
    mesh.name=material.name;root.add(mesh);
  }
  return root;
}
