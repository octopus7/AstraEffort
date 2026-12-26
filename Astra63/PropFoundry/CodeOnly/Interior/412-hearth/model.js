import * as THREE from 'three';

// 불붙은 장작 | a free-standing burn pile for a hearth. Ground centre, +Z front.
// Dimensions in the sculpt are centimetres. There is no base or light source.
export const view=[.39,.34,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='불붙은 장작';
  root.scale.setScalar(.01);
  const {sin,cos,PI,pow,min,max,abs}=Math,tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const random=i=>{const s=sin(i*171.293+67.402)*8632.94;return s-Math.floor(s);};
  const clamp=x=>max(0,min(1,x));
  const tone=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const mix=(a,b,t)=>tone(a).lerp(tone(b),clamp(t));
  const sets=[];
  function surface(name,roughness,emissive=0,emissiveIntensity=0) {
    const set={p:[],c:[],uv:[],i:[],material:new THREE.MeshStandardMaterial({
      name,vertexColors:true,roughness,metalness:0,emissive,emissiveIntensity
    })};
    sets.push(set);
    return set;
  }
  const bark=surface('Oak bark, split grain and charcoal',.89);
  const embers=surface('Glowing seams beneath the char',.93,0xc72007,.16);
  const copper=surface('Vermilion flame tips',.96,0xf22d00,.46);
  const gold=surface('Marigold flame',.97,0xff7504,.72);
  const light=surface('Bright yellow heart and sparks',1,0xffb91a,.83);
  const grain=new Uint8Array(192*256*4);
  for(let j=0,i=0;j<256;j++) for(let k=0;k<192;k++,i+=4) {
    const u=k/192*tau,v=j/256*tau;
    const w=u+.023*sin(u*5-v*4)+.014*sin(v*9+u*3)+.006*cos(11*u+19*v);
    const relief=.76+.074*sin(16*w+v)+.083*cos(37*w-.45*sin(v*2))+.043*sin(68*w+4*v)
      -.18*pow(max(0,sin(22*w+cos(2*u+4*v))),6)+.047*cos(7*w+6*v);
    grain[i]=max(0,min(255,256*relief));
    grain[i+1]=max(0,min(255,251*relief));
    grain[i+2]=max(0,min(255,239*relief));
    grain[i+3]=255;
  }
  const grainMap=new THREE.DataTexture(grain,192,256,THREE.RGBAFormat);
  grainMap.name='Split oak fibres';
  grainMap.wrapS=grainMap.wrapT=THREE.RepeatWrapping;
  grainMap.magFilter=THREE.LinearFilter;
  grainMap.minFilter=THREE.LinearMipmapLinearFilter;
  grainMap.generateMipmaps=true;
  grainMap.needsUpdate=true;
  bark.material.map=grainMap;
  function grid(set,U,W,fn,reverse=false) {
    const start=set.p.length/3;
    const step=U+1;
    for(let j=0;j<=W;j++) {
      for(let i=0;i<=U;i++) {
        const u=i/U,v=j/W,[p,color,s=u,t=v]=fn(u,v,i,j);
        set.p.push(p.x,max(0,p.y),p.z);
        set.c.push(color.r,color.g,color.b);
        set.uv.push(s,t);
        if(i&&j) {
          const d=start+i+step*j,a=d-step-1,b=a+1,c=d-1;
          if(!reverse) set.i.push(a,b,d,a,d,c);
          else set.i.push(a,d,b,a,c,d);
        }
      }
    }
  }
  // The char is divided into overlapping strips with bevelled faces. A hot
  // orange underlayer shows through a network of deep transverse fissures.
  function log(start,end,r,seed,flat=null) {
    const base=V(...start),axis=V(...end).sub(base),length=axis.length();
    const along=axis.clone().normalize();
    const side=along.clone().cross(V(0,1,0)).normalize(),up=side.clone().cross(along).normalize();
    const sectors=12;
    const angle=(a,t)=>a+.046*sin(a*4+seed+t*11)+.059*sin(2*a+t*4+seed)+.027*sin(6*a+t*32);
    const shape=a=>1+.04*sin(3*a+seed)+.028*cos(a*5-seed)+.025*sin(a*7+.5*seed);
    function profile(a,t) {
      const natural=shape(a)*(.995+.034*sin(seed+7*t+a*2)-.035*sin(PI*t));
      return flat===null?natural:min(natural,.54/max(.12,cos(a-flat)));
    }
    function at(a,t,f,raise=0) {
      const radius=r*profile(a,t)*f;
      const p=base.clone().addScaledVector(axis,t)
        .addScaledVector(up,radius*cos(a)+.24*sin(PI*t))
        .addScaledVector(side,radius*sin(a)+.33*sin(t*PI*2));
      return p.addScaledVector(along,raise);
    }
    const heat=(a,t)=>clamp(pow(max(0,sin(t*PI)),.8)*1.32-.17+.09*sin(7*a+t*13)+.09*cos(3*a-22*t));
    grid(embers,36,13,(u,v)=>{
      const a=tau*u,h=heat(a,v);
      const coal=mix(0x2a0f0a,0xf34a0c,h*h);
      coal.lerp(tone(0xffb823),pow(h,4)*(.45+.35*cos(v*27+a*5)));
      return [at(a,v,.933),coal];
    });
    for(let k=0;k<sectors;k++) {
      const key=k*13+seed;
      const cuts=[0,.128+.168*random(key),.326+.149*random(key+9),.512+.134*random(key+5),
        .699+.13*random(key+11),1];
      const hue=mix(0x623225,0xb0612f,random(key));
      for(let j=0;j<cuts.length-1;j++) {
        const a0=cuts[j],a1=cuts[j+1],id=seed*29+k*3+j*61;
        const burned=tone(0x402e37,.63+.58*random(id));
        const gap=.001+.001*random(id+2);
        const x=[.005,.067,.52,.948,.996],y=[.003,.036,.37,.657,.968,.997];
        grid(bark,4,5,(u,v,i,m)=>{
          const t=a0+gap+(a1-a0-gap*2)*y[m]
            +sin(PI*u)*.011*sin(4*j+12*k+2*v)*sin((a0+(a1-a0)*v)*PI);
          const a=angle(tau*(k+x[i])/sectors,t);
          const h=heat(a,t);
          const bevel=i===0||i===4||m===0||m===5;
          const ridge=1.024+.042*sin(a*10+t*3)+.033*cos(a*7+t*23)+.021*random(id);
          const f=bevel?.909:ridge-.037*abs(u-.5);
          let color=hue.clone().lerp(burned,clamp(1.23*h-.15));
          if(flat!==null&&cos(a-flat)>.56) color=mix(0xc8894c,0x5d3027,h);
          if(h>.58) color.lerp(tone(0x826b63),max(0,.62*sin(a*13+2*seed+t*23)));
          if(bevel) color=mix(0x321614,0xde4213,h*h*.85);
          else color.multiplyScalar(.76+.28*sin(a*11+seed+t*8)+.32*random(id+7*i));
          return [at(a,t,f),color,a/PI,t*1.7+seed*.49];
        });
      }
    }
    const rings=[
      [.958,0x48211b,0],[.887,0x642819,.19],[.837,0xb66a32,.23],
      [.787,0xe49950,.27],[.727,0xcf7336,.27],[.682,0x9c4d26,.27],
      [.612,0xc97b40,.27],[.515,0xe09751,.27],[.448,0xa0562b,.27],
      [.373,0xcf7636,.27],[.26,0xe3964e,.27],[.15,0xa64e27,.27],[.008,0x7f3c22,.27]
    ];
    for(const t of [0,1]) {
      const direction=t===1?1:-1;
      grid(bark,30,rings.length-1,(u,v,i,j)=>{
        const a=tau*u,[f,hex,offset]=rings[j];
        const p=at(a,t,f*(1+.024*cos(a*6+3*v)),offset*direction);
        p.addScaledVector(side,(1-f)*r*.065).addScaledVector(up,-(1-f)*r*.043);
        return [p,tone(hex,.81+.12*sin(a*2+seed)+.13*random(i+seed*2)),.5+.27*f*cos(a),.5+.3*f*sin(a)];
      },!t);
      for(let k=0;k<4;k++) {
        const a0=tau*(.25*k+.17*random(seed+6*k));
        const reach=k===0?.87:.28+.37*random(seed+3*k);
        grid(bark,2,4,(u,v)=>{
          const a=a0+.074*sin(9*v+seed)+.119*(u-.5)*(1-v);
          const f=.879-reach*v;
          return [at(a,t,f,.282*direction),tone(u>.6?0x62331f:0x361c19)];
        },!t);
      }
    }
  }
  log([-39.5,7.25,11.2],[39.9,7.28,16],7.55,3);
  log([-37.5,6.48,-12.8],[31.4,6.48,-17.9],6.74,7);
  log([-17.1,22,29.9],[-4.8,20.5,-31.3],7.62,4,-.48);
  log([34,16.8,28.5],[-8.2,31.7,-15.3],6.52,8,.54);
  // Small, collapsed remnants of the previous pieces of wood.
  const coals=[
    [-28,1,6.3,7.6,6],[-21,-2,7.6,8,7],[-8,.4,7,8,8],[5,1,10,8.7,6],[20,-3,7,8,8],
    [29,2,6,6,4],[27,-7,5.2,6,4.3],[-32,-5,6,5.7,4.3],[-27,19,4.5,3.2,2.5],
    [-22,20,2.3,1.5,1.4],[-14,21,3,2.4,1.8],[-4,21,6,3.8,3.4],[2,22,3.5,4.4,2.7],
    [10,23.1,3.2,2,1.8],[25,21.7,4.7,3.7,4.7],[36,10,2.6,3,2],
    [-9,-20.7,4.3,3.6,2.5],[2,-21.3,5.9,5.6,3.5],[7,-24.5,3.1,3.3,1.9]
  ];
  coals.forEach(([x,z,w,d,h],k)=>{
    grid(embers,8,5,(u,v,i,j)=>{
      const a=tau*u+.74*k;
      const s=[.035,.79,1,.84,.46,.006][j]*(.79+.32*random(8*k+i%8));
      const col=[0x3a1211,0x892218,0xf05a15,0x401b1b,0x41242b,0x776768][j];
      return [V(x+w*s*sin(a),h*[0,0,.31,.67,.92,1][j]*(.85+.2*random(i%8+12*k)),z+d*s*cos(a)),
        tone(col,.42+.78*random(i%8+k*9))];
    });
  });
  // The tongues are full spiralling volumes, with a separate incandescent centre.
  // Each control gives the local centre, horizontal width and depth.
  let serial=0;
  function flame(set,keys,twist=0) {
    const id=++serial;
    const path=new THREE.CatmullRomCurve3(keys.map(q=>V(q[0],q[1],q[2])),false,'catmullrom',.46);
    const size=new THREE.CatmullRomCurve3(keys.map(q=>V(q[3],q[4],0)),false,'catmullrom',.39);
    const steps=(keys.length-1)*4;
    const shades=set===copper ? [0xffa400,0xff6504,0xbc1508] : set===gold ?
      [0xffdf38,0xff9e12,0xf44c00]:[0xfff8b1,0xffe74e,0xffa018];
    grid(set,13,steps,(u,v)=>{
      const c=path.getPoint(v),s=size.getPoint(v),a=tau*u,b=twist+.31*sin(v*6+id);
      const ripple=1+.083*cos(3*a+v*7+id)+.063*cos(2*a+v*8);
      const x=max(.007,s.x)*sin(a)*ripple,z=max(.007,s.y)*cos(a)*ripple;
      const p=c.add(V(x*cos(b)+z*sin(b),sin(3*a+v*9)*max(0,s.y)*.08,z*cos(b)-x*sin(b)));
      const heat=clamp(.95*v+.095*cos(a*2+v*7+id));
      const col=heat<.47?mix(shades[0],shades[1],heat/.47):mix(shades[1],shades[2],(heat-.47)/.53);
      return [p,col.multiplyScalar((set===copper?.37:.5)+.16*cos(3*a+v*4))];
    });
  }
  flame(copper,[[-3,4,0,.01,.01],[-4,16,0,19,14],[1,33,-1,18,14],[-4,49,-2,12,9],
    [-2,63,-2,7,6],[4,76,-1,3.4,2.6],[1,88,0,.01,.01]]);
  flame(copper,[[-13,5,-2,.01,.01],[-15,22,-2,14,12],[-24,39,-4,8,6],[-22,51,-4,4.5,3],[-28,64,-3,.01,.01]],.22);
  flame(copper,[[10,4,2,.01,.01],[11,18,1,13,12],[19,36,2,10,8],[25,48,3,5.6,4.1],[21.7,57,4,2.4,2.2],[24,64,3,.01,.01]],-.13);
  flame(copper,[[3,9,-14,.01,.01],[5,26,-17,10,8],[13,41,-18,7,4.6],[14,46,-16,3,2.6],[15,51,-15,.01,.01]]);
  flame(gold,[[-5,10,3,.01,.01],[-6,25,7,15,12],[-1,39,6,11,9],[-5,51,4,7.8,6.5],
    [-2,60,3,4,3.6],[1,70,3,.01,.01]]);
  flame(gold,[[-8,7,-5,.01,.01],[-13,22,-11,12,10],[-9,38,-9,9,7],[-4,52,-7,4,3],[-8,62,-6,.01,.01]]);
  flame(gold,[[-5,11,-12,.01,.01],[-7,24,-18,10,6],[-6,38,-17,9,6],[-1,47,-15,5,4],[-4,55,-12,.01,.01]]);
  flame(gold,[[-22,7,3,.01,.01],[-25,20,7,8,7],[-23,33,5,7,4.5],[-18,39,3,3.8,3],[-23,51,1,.01,.01]],-.5);
  flame(gold,[[9,9,10,.01,.01],[8,21,11,12,10],[13,33,10,8,6],[20,41,9,5,3],[21,50,8,.01,.01]]);
  flame(gold,[[25,7,-5,.01,.01],[26,17,-4,7,5],[32,28,-2,3.7,2.9],[31,38,0,.01,.01]]);
  flame(light,[[3,7,13,.01,.01],[3,18,15,12,6.9],[1,29,16,9.3,5.2],[4,36,14,6,3.2],[-1,44,13,2.7,1.8],[0,52,11,.01,.01]]);
  flame(light,[[-5,10,13,.01,.01],[-6,17,16,5,4],[-9,25,15,3,3],[-7,32,14,.01,.01]]);
  flame(light,[[-12,8,-9,.01,.01],[-11,18,-17,10,6],[-15,31,-16,5,4],[-13,41,-15,.01,.01]]);
  flame(light,[[7,6,-9,.01,.01],[5,20,-17,8,6.5],[10,30,-18,5,5],[9,41,-19,.01,.01]]);
  flame(light,[[-24,9,7,.01,.01],[-26,18,10,5.5,4.6],[-29,23,9,3,3],[-27,33,8,.01,.01]]);
  flame(light,[[7,10,13,.01,.01],[11,17,15,7,4.2],[16,25,14,3,3],[14,34,13,.01,.01]]);
  // A few incandescent flying cinders echo the curvature of the larger flames.
  for(const [x,y,z,s,drift] of [[-18,67,4,1.45,-2],[-15,55,11,.79,.82],[13,66,5,1.21,1.45],
    [16,73,3,.61,-.6],[-5,77,1,.97,-1],[34,44,0,1.32,1.23],[-33,41,4,.98,-1.14],
    [-10,31,24,.73,.6],[25,31,19,.68,.5],[-29,50,9,.53,.5]]) {
    grid(gold,6,5,(u,v)=>{
      const r=s*pow(max(0,sin(v*PI)),.84)*(1.22-.83*v);
      return [V(x+drift*(2*v-1)+sin(tau*u)*r,y+s*(v-.5)*3.4,z+r*cos(tau*u)),mix(0xffe944,0xf43404,v)];
    });
  }
  for(const set of sets) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(set.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(set.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(set.uv,2));
    g.setIndex(set.i);
    g.computeVertexNormals();
    root.add(new THREE.Mesh(g,set.material));
  }
  return root;
}
