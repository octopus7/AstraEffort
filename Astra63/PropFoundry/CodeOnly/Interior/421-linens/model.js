import * as THREE from 'three';

// 헝겊 베개. Approximately 65 x 44 cm, long axis X, resting on Y=0.
export const view = [.49,.74,1];

const {sin,cos,exp,abs,PI} = Math;
const clamp = x => Math.max(0,Math.min(1,x));

// Dye in the warp rather than a printed motif. Small variations in yarn
// thickness, interrupted slubs and a line of backstitch at the hem.
function ticking() {
  const w=960,h=640, data=new Uint8Array(w*h*4);
  let seed=17321;
  function rand() {
    seed=Math.imul(seed,1664525)+1013904223|0;
    return (seed>>>0)/4294967296;
  }
  const warp=Array.from({length:w},()=>rand()*13-6.5);
  const weft=Array.from({length:h},()=>rand()*13-6.5);
  const flax=[188,163,129], blue=[45,88,102], sky=[69,127,135];
  const saffron=[156,92,45], cord=[227,204,162];
  for(let j=0;j<h;j++) {
    const drift=.69*sin(j*.022)+.48*sin(j*.059-.7)+.67*(rand()-.5);
    for(let i=0;i<w;i++) {
      const x=Math.min(i,w-1-i),y=Math.min(j,h-1-j);
      const k=(j*w+i)*4;
      const d=x+drift;
      let color=flax;
      if (d>105&&d<148) color=blue;
      if (d>112&&d<141) color=sky;
      if (d>123&&d<130) color=flax;
      if ((d>86&&d<93)||(d>160&&d<167)) color=blue;
      if ((d>78&&d<81)||(d>172&&d<175)) color=sky;
      if (d>188&&d<193) color=saffron;
      const edge=Math.min(x,y);
      const t=y>x?j:i;
      const thread=(t%21>2 && t%21<16);
      if(edge<4) color=blue;
      if(edge===10||edge===13) color=thread?[147,117,81]:color;
      if((edge===11||edge===12)&&thread) color=cord;
      const grain=((i>>1)+(j>>1))%2 ? warp[i]*1.65+4:weft[j]*1.67-4;
      const fuzz=(rand()-.5)*10;
      const dye=1+.018*sin(.032*i+.019*j)+.011*cos(.096*i-.038*j)+.014*cos(.067*j+1.23);
      for(let c=0;c<3;c++)
        data[k+c]=Math.max(0,Math.min(255,dye*color[c]+grain+fuzz));
      data[k+3]=255;
    }
  }
  const map=new THREE.DataTexture(data,w,h);
  map.name='Blue ticking • woven flax';
  map.colorSpace=THREE.SRGBColorSpace;
  map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

// The four hems pucker independently. Each tuck starts with a narrow
// valley between two shoulders, spreading and fading toward the filling.
const tucks=[
  [[-.91,.62,.021,.053,.535],[-.71,.21,.013,.046,.466],[-.361,-.04,.009,.06,.316],
    [.189,-.22,.007,.058,.272],[.622,-.22,.012,.051,.403],[.845,-.57,.021,.057,.513]],
  [[-.885,.557,.02,.048,.58],[-.624,.26,.009,.071,.38],[-.29,.075,.009,.055,.271],
    [.085,.12,.006,.061,.223],[.508,-.167,.01,.057,.337],[.788,-.346,.015,.047,.487],
    [.935,-.592,.018,.04,.52]],
  [[-.894,.959,.023,.071,.491],[-.632,.378,.017,.063,.398],[-.154,.105,.009,.071,.221],
    [.29,-.132,.009,.084,.311],[.686,-.344,.012,.077,.32],[.918,-.871,.024,.073,.507]],
  [[-.87,.789,.019,.066,.437],[-.47,.48,.014,.081,.31],[.079,-.138,.008,.079,.199],
    [.597,-.51,.015,.058,.317],[.881,-.81,.022,.078,.551]]
];
function creases(distance,along,edge) {
  if(distance<=0 || distance>.59) return 0;
  let h=0;
  for (const [start,angle,depth,width,range] of tucks[edge]) {
    const f=distance/range;
    if(f>=1) continue;
    const dx=(along-start-angle*distance*(1-.29*f))/(width*(.645+f));
    const k=dx*dx;
    if(k<19) h+=depth*(.772*k-1)*exp(-.756*k)*(8.01*f*(1-f)**2.84);
  }
  return h;
}

function surface(u,v,top) {
  const a=abs(u), b=abs(v);
  const p=a**4,q=b**4;
  const ear=(a*b)**5;
  const loft=((1-a**2.53)*(1-b**2.41))**.547;
  const rise=.075+.0043*sin(4.16*u-3.3*v)+.0027*sin(10.2*u+4.9*v-.64)+
    ear*(.026+.009*u-.012*v)+.0019*sin(19*u+14*v);
  const fold=creases(1-v,u,0)+creases(1+v,u,1)+creases(1-u,v,2)+creases(1+u,v,3);
  const x=.327*u*(.941+.059*q)+.0021*v*sin(5.3*u+v)+.0014*p*sin(11.64*v)-.0048*u*ear**4;
  const z=.222*v*(.913+.087*p)+.0029*u*cos(5.29*v+u)+.0016*q*sin(16.28*u)-.0048*v*ear**4;
  let y;
  if(top) {
    const dent=.0123*exp(-((u+.204)**2+(v-.032)**2)*4.01);
    y=rise*(1-loft)+(.192-dent+.004*sin(3.7*u+.97*v))*loft+fold;
  } else {
    y=Math.max(0,rise*Math.max(0,1-loft*1.279)**1.349-fold*.366*(1-loft));
  }
  return { x:x-fold*u*.157,y,z:z-fold*v*.111,loft,fold };
}

export function createProp() {
  const root=new THREE.Group();
  root.name='헝겊 베개';
  const nx=84,nz=58;
  const positions=[],colors=[],uv=[],faces=[];
  const knot=t=>.19*t+.81*sin(t*PI/2);
  const X=Array.from({length:nx+1},(_,i)=>knot(i*2/nx-1));
  const Z=Array.from({length:nz+1},(_,j)=>knot(j*2/nz-1));
  for(const top of [true,false]) {
    for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++) {
      const u=X[i],v=Z[j];
      const p=surface(u,v,top);
      const k=positions.length/3;
      positions.push(p.x,p.y,p.z);
      uv.push(u*.5+.5,v*.5+.5);
      const shade=(top?.963:.858)+Math.min(0,p.fold)*13.68-.243*exp(-6*p.loft)+
        .014*sin(6.11*u+.584*cos(v*4.9))+.023*cos(4.7*v-u*4.1);
      colors.push(shade,shade*(.985+.015*p.loft),shade*(.952+.048*p.loft));
      if(i&&j) {
        const a=k-nx-2,b=k-nx-1,c=k-1;
        if(top) faces.push(a,c,k,a,k,b);
        else faces.push(a,b,k,a,k,c);
      }
    }
  }
  const cloth=new THREE.BufferGeometry();
  cloth.setIndex(faces);
  cloth.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  cloth.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  cloth.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  cloth.computeVertexNormals();
  const linen=new THREE.MeshStandardMaterial({
    name:'Worn flax • handwoven blue and ochre ticking',
    vertexColors:true, roughness:.926, map:ticking()
  });
  root.add(new THREE.Mesh(cloth,linen));

  // The rolled binding joins both halves all the way around. At each
  // corner the seam bends in a small arc instead of cutting through the ear.
  const knots=[];
  function edge(u,v) {
    const p=surface(u,v,true);
    knots.push(new THREE.Vector3(p.x,p.y,p.z));
  }
  for(let i=2;i<nx-1;i++) edge(X[i],-1);
  for(let j=2;j<nz-1;j++) edge(1,Z[j]);
  for(let i=nx-2;i>1;i--) edge(X[i],1);
  for(let j=nz-2;j>1;j--) edge(-1,Z[j]);
  const border=new THREE.CatmullRomCurve3(knots,true,'centripetal');
  const binding=new THREE.TubeGeometry(border,288,.00327,8,true);
  const yarn=new THREE.MeshStandardMaterial({name:'Deep blue bias binding',color:0x37697b,roughness:.814});
  root.add(new THREE.Mesh(binding,yarn));

  // A single darn in undyed linen, folded under at the four outer edges.
  const dpos=[],duv=[],dcolor=[],dindex=[];
  const n=16;
  for(let j=0;j<=n;j++) for(let i=0;i<=n;i++) {
    const s=i*2/n-1,t=j*2/n-1;
    const x=s*.148*(1-.037*t*t)+.0181*t+.004*sin(t*4.21);
    const z=t*.173*(1-.049*s*s)-.0445*s+.005*cos(s*5.26);
    const p=surface(x-.366,z+.514,true);
    const edge=Math.max(abs(s),abs(t));
    const raised=.00276-.0016*edge**13+.0002*sin(11.51*s+5.81*t);
    dpos.push(p.x,p.y+raised,p.z);
    duv.push(.396+x*.575,.5+z*.71);
    const tone=.85+.051*cos(4.12*t)+.028*sin(7.403*s)-.16*edge**20;
    dcolor.push(tone,.762*tone,.587*tone);
    const k=j*(n+1)+i;
    if(i&&j) dindex.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
  }
  const mending=new THREE.BufferGeometry();
  mending.setIndex(dindex);
  mending.setAttribute('position',new THREE.Float32BufferAttribute(dpos,3));
  mending.setAttribute('uv',new THREE.Float32BufferAttribute(duv,2));
  mending.setAttribute('color',new THREE.Float32BufferAttribute(dcolor,3));
  mending.computeVertexNormals();
  root.add(new THREE.Mesh(mending,linen));
  const threadPos=[], threadFaces=[];
  const stitch=(u,v)=>{
    const x=u*.148*(1-.037*v*v)+.0181*v+.004*sin(v*4.21);
    const z=v*.173*(1-.049*u*u)-.0445*u+.005*cos(u*5.26);
    const p=surface(x-.366,z+.514,true);
    return new THREE.Vector3(p.x,p.y+.00322,p.z);
  };
  for(const dir of [-1,1]) for(const acrossX of [false,true]) {
    const count=acrossX?8:6;
    for(let i=0;i<count;i++) {
      const t=((i+.5)/count-.5)*1.86;
      const len=.559/count;
      const outer=dir*(.886+.013*sin(i*6.84));
      const a=acrossX?stitch(t-len,outer):stitch(outer,t-len);
      const b=acrossX?stitch(t+len,outer):stitch(outer,t+len);
      const axis=b.clone().sub(a).normalize();
      const u=axis.clone().cross(new THREE.Vector3(0,1,0)).normalize();
      const v=axis.clone().cross(u).normalize();
      for(let h=0;h<3;h++) for(let l=0;l<5;l++) {
        const size=h===1?.00104:.000735;
        const p=a.clone().lerp(b,h*.5).addScaledVector(u,cos(l*2*PI/5)*size)
          .addScaledVector(v,sin(l*2*PI/5)*size);
        if(h===1) p.y+=.00049;
        const k=threadPos.length/3;
        threadPos.push(p.x,p.y,p.z);
        if(h>0) {
          const r=l<4?k+1:k-4;
          threadFaces.push(k-5,r-5,r,k-5,r,k);
        }
      }
    }
  }
  const thread=new THREE.BufferGeometry();
  thread.setIndex(threadFaces);
  thread.setAttribute('position',new THREE.Float32BufferAttribute(threadPos,3));
  const threadUV=[];
  for(let i=0;i<threadPos.length/3;i++) threadUV.push(i%5/4,Math.floor(i/5)%3/2);
  thread.setAttribute('uv',new THREE.Float32BufferAttribute(threadUV,2));
  thread.computeVertexNormals();
  root.add(new THREE.Mesh(thread,new THREE.MeshStandardMaterial({name:'Ochre darning thread',color:0x945935,roughness:.9})));
  return root;
}
