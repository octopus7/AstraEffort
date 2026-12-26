import * as THREE from 'three';

// 마차 바퀴 한 짝. 1.24 m diameter. Axle is parallel to Z through (0, .62, 0).
// The open, sleeved bore fits a 68 mm axle. No pitch or roll is baked into the prop.
export const view=[.53,.235,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='마차 바퀴 한 짝';
  const {PI,sin,cos,pow,abs}=Math, TAU=2*PI, R=.620;
  const C=x=>new THREE.Color(x),V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mix=(c,d,t)=>C(c).lerp(C(d),THREE.MathUtils.clamp(t,0,1));
  function polar(r,a,z){ return V(r*cos(a),R+r*sin(a),z); }
  let seed=278581;
  const rand=(x=0,y=1)=>x+(y-x)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const groups=[];
  function mat(name,roughness,metalness){
    const batch={name,roughness,metalness,p:[],c:[],uv:[],idx:[]};
    groups.push(batch);
    return batch;
  }
  const wood=mat('Wheelwright • adzed ash and elm',.74,0);
  const iron=mat('Wheelwright • heat-blued shrunk iron tyre',.48,.64);
  const bright=mat('Wheelwright • burnished tread and peened heads',.37,.72);
  const copper=mat('Wheelwright • warm gunmetal bushings',.35,.68);

  function vertex(b,p,c,u,v){
    b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v);
  }
  function grid(b,w,h,fn){
    let k=b.p.length/3;
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++,k++){
      const [p,c]=fn(i/w,j/h,i,j);
      vertex(b,p,c,i/w,j/h);
      if(i&&j)b.idx.push(k-w-2,k-w-1,k,k-w-2,k,k-1);
    }
  }
  function ring(batch,profile,n=48){
    grid(batch,n,profile.length-1,(u,v,i,j)=>{
      const [r,z,color]=profile[j], a=TAU*u;
      const k=1+.052*cos(7*a)+.028*sin(a*14+z*30)+.038*sin(a*3+z);
      return [polar(r,a,z),C(color).multiplyScalar(k)];
    });
  }
  // Slightly crowned tread with a polished contact strip, two rounded arrises
  // and a reveal where the hot iron was set onto the timber.
  ring(iron,[
    [.587,-.052,0x322e30],[.591,-.06,0x55545a],[.601,-.06,0x60626a],
    [.603,-.059,0x383e47],[.608,-.059,0x444b52],[.616,-.054,0x8b9094],
    [.619,-.044,0x6b737e],[.619,.044,0x5c6670],[.616,.054,0x909297],
    [.608,.059,0x5b626d],[.603,.059,0x353c42],[.601,.060,0x797679],
    [.591,.060,0x57595f],[.587,.052,0x353233],[.587,-.052,0x322e30]
  ],96);
  ring(bright,[[.6187,-.036,0x4c535d],[.62,-.023,0x82878a],[.62,.022,0x8c8b86],[.6187,.036,0x525969]],96);

  // Six individually cut felloes. The cross section changes colour with the bevel.
  const section=[
    [.503,-.039,.53],[.505,-.047,.73],[.511,-.052,1.15],[.524,-.052,1.01],
    [.568,-.052,1.0],[.585,-.052,.75],[.593,-.045,.48],[.593,.045,.48],
    [.585,.052,.75],[.568,.052,1.01],[.524,.052,1.0],[.511,.052,1.15],
    [.505,.047,.72],[.503,.039,.54],[.503,-.039,.53]
  ];
  const oak=[0x99532c,0x864624,0xa86132,0xa2592e,0x954d29,0xaf6835];
  const step=TAU/6,phase=.087;
  for(let s=0;s<6;s++){
    const a=phase+step*s, b=a+step, base=oak[s];
    function sectionPoint(t,j){
      const [r,z,f]=section[j], q=a+.004+t*(step-.008);
      const k=t===0||t===1;
      return [polar(r,q,z*(k?.91:1)),C(base).multiplyScalar(f*(k?.68:1)*(.97+.05*cos(q*12)))];
    }
    grid(wood,20,section.length-1,(u,v,i,j)=>sectionPoint(u,j));
    for(const t of [0,1]){
      const center=polar(.547,t?b-.004:a+.004,0),k=wood.p.length/3;
      vertex(wood,center,C(0x68371c),.5,.5);
      for(let j=0;j<section.length;j++){
        const [p]=sectionPoint(t,j);
        vertex(wood,p,C(0x59341e),(section[j][0]-.503)/.09,.5+p.z*9);
        if(j)wood.idx.push(k,k+j,k+j+1);
      }
    }
    for(const side of [-1,1]){
      // Drawn through-grain and checks on the front and rear faces.
      for(let streak=0;streak<7;streak++){
        const start=rand(.04,.55), span=rand(.18,.94-start), r=rand(.517,.577), w=rand(.00065,.00165);
        const color=mix(base,streak%3===0?0xd7944e:0x51271b,rand(.35,.69));
        grid(wood,11,1,(u,v)=>{
          const angle=a+(start+span*u)*step,d=r+.0024*sin(angle*16+streak)+.0008*cos(angle*34);
          const width=(2*v-1)*w*(.016+.984*sin(PI*u));
          return [polar(d+width,angle,side*(.05225+.000032*streak)),color];
        });
      }
    }
  }

  function rivet(r,theta,z,size,side,metal=bright) {
    const cx=r*cos(theta),cy=r*sin(theta)+R, p=V(cx,cy,z);
    const shape=[[1.19,-.001,0x282429],[1.18,.002,0x333236],[.89,.003,0x535353],[.84,.009,0x8e8c83],[.56,.011,0x9b9892],[.005,.011,0x797c7e]];
    grid(metal,8,shape.length-1,(u,v,i,j)=>{
      const [d,h,c]=shape[j],a=TAU*u+theta;
      return [p.clone().add(V(cos(a)*d*size,sin(a)*d*size,h*side*size/.011)),C(c)];
    });
  }
  // Flush splice straps secure the end-grain joints to the tyre.
  for(let s=0;s<6;s++){
    const a=phase+s*step;
    for(const f of [1,-1]){
      const tab=[[.51,.058,.050],[.512,.06,.056],[.517,.054,.061],
         [.543,.043,.062],[.581,.048,.062],[.594,.062,.062],[.604,.062,.061],[.608,.054,.058]];
      grid(iron,6,tab.length-1,(u,v,i,j)=>{
        const [r,w,z]=tab[j], outside=i===0||i===6;
        const angle=(2*u-1)*w+a;
        return [polar(r,angle,f*(z-(outside?.011:0))),C(outside?0x383a41:i===1||i===5?0x757777:0x494851)];
      });
      rivet(.53,a,.061*f,.011,f);rivet(.58,a,.062*f,.010,f);
    }
  }

  // Twelve dished spokes. Broad angled shoulders, faceted waist and recessed tenons.
  const shape=[[-.65,-1],[.65,-1],[1,-.69],[1,.69],[.65,1],[-.65,1],[-1,.69],[-1,-.69],[-.65,-1]];
  const profile=[
    [.108,.026,.027,-.012,.47],[.139,.028,.032,-.011,.67],
    [.154,.028,.032,-.01,1.05],[.168,.023,.027,-.009,.85],
    [.219,.020,.021,-.007,1.04],[.318,.019,.016,-.004,1.07],
    [.425,.023,.018,-.003,1.05],[.459,.026,.022,-.002,1.09],
    [.473,.03,.026,0,1.18],[.499,.031,.029,0,.77],[.517,.027,.027,0,.53]
  ];
  const colors=[0xc58649,0xb77139,0xb76d3c,0xc17c43,0xaa6635,0xb9743c];
  for(let k=0;k<12;k++){
    const a=phase+(k+.5)*PI/6, base=colors[k%6], scale=rand(.965,1.035);
    const cross=(r,x,z)=>V(r*cos(a)-x*sin(a),R+r*sin(a)+x*cos(a),z);
    grid(wood,8,profile.length-1,(u,v,i,j)=>{
      const [r,w,d,z,c]=profile[j], [x,y]=shape[i];
      const f=[.88,1.02,.70,.78,1.12,1.05,.86,.68,.88][i];
      return [cross(r,x*w*scale,z+y*d),C(base).multiplyScalar(f*c)];
    });
    for(const side of [-1,1])for(let h=0;h<3;h++){
      const col=mix(base,h===2?0xf5c477:0x783b20,.47), wav=rand(0,TAU);
      grid(wood,1,8,(u,v,i,j)=>{
        const [r,w,d,z,c]=profile[j+1], q=.36*(h-1)+.093*sin(wav+7*v);
        const x=w*(q+.067*(2*u-1)*(.02+.98*sin(v*PI)));
        return [cross(r,x,z+side*(d+.00035)),col.clone().multiplyScalar(c)];
      });
    }
    // Heads driven through the spoke ends.
    for(const f of [-1,1])rivet(.545,a,f*.052,.0115,f);
  }

  // Swelled elm nave. The end-grain around the axle is visible on both sides.
  ring(wood,[
    [.037,-.145,0x472416],[.072,-.145,0x945630],[.081,-.141,0xbb7c40],
    [.091,-.126,0x98532e],[.104,-.088,0x794524],[.125,-.06,0x95542e],
    [.134,-.044,0x6e3820],[.134,.039,0x70341b],[.127,.051,0xb4783b],
    [.115,.069,0x99552c],[.101,.11,0x98532a],[.089,.133,0xb87039],
    [.081,.143,0xcf8a42],[.071,.146,0xb77336],[.041,.146,0x7f4120],
    [.037,.143,0x45271a],[.037,-.145,0x39251d]
  ]);
  for(const f of [-1,1]){
    const band=(d,seq)=>seq.map(([r,z,c])=>[r,(d+z)*f,c]);
    ring(iron,band(.04,[[.125,-.011,0x282b32],[.135,-.009,0x41434a],[.139,-.005,0x797d7d],
      [.139,.014,0x494d50],[.134,.024,0x79776a],[.118,.026,0x363b42],[.114,.019,0x292c31]]));
    for(let i=0;i<6;i++)rivet(.127,phase+i*step,f*.066,.0075,f);
    ring(iron,band(.099,[[.099,-.017,0x352d2c],[.111,-.016,0x50505a],[.114,-.01,0x696863],
      [.109,.018,0x44444a],[.101,.023,0x87847a],[.087,.023,0x322e2d]]));
    ring(copper,band(.128,[[.078,-.003,0x693e20],[.097,-.004,0xbd8343],[.099,.003,0xe5ac61],
      [.091,.011,0xb67433],[.082,.011,0x805027],[.079,.004,0x483023]]));
  }
  ring(iron,[[.034,-.157,0x1d191b],[.054,-.157,0x818182],[.059,-.151,0x48474a],
    [.059,-.14,0x28262a],[.04,-.139,0x25232a],[.04,.144,0x232329],
    [.058,.144,0x484444],[.064,.15,0x85827c],[.064,.164,0x555357],
    [.057,.17,0x8d887e],[.039,.17,0x555452],[.034,.163,0x27252b],
    [.034,.095,0x211d1d],[.034,-.128,0x100e11],[.034,-.157,0x342a25]]);
  ring(copper,[[.041,.169,0x6a4826],[.042,.172,0xb78144],[.052,.172,0xc59456],[.053,.169,0x735229]],32);
  // Soft, thin wear along the tread from travel over stone.
  for(let i=0;i<52;i++){
    const a=rand(0,TAU),span=rand(.018,.19),z=rand(-.02,.02),w=rand(.0005,.002);
    const col=mix(0x505456,0xb0b0a7,rand());
    grid(bright,5,1,(u,v)=>{
      const theta=a+u*span;
      const r=.62032-.00032*pow(Math.max(0,-sin(theta)),90);
      return [polar(r,theta,z+.0035*u+w*(2*v-1)*(.02+.98*sin(PI*u))),col];
    });
  }

  for(const b of groups){
    const g=new THREE.BufferGeometry();
    g.setIndex(b.idx);
    for(const [key,data,n] of [['position',b.p,3],['uv',b.uv,2],['color',b.c,3]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({roughness:b.roughness,metalness:b.metalness,vertexColors:true,side:THREE.DoubleSide}));
    m.name=m.material.name=b.name;root.add(m);
  }
  return root;
}
