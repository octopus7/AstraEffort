import * as THREE from 'three';

// 동굴 대형 버섯 • One mature cave fruiting body. Place the basal flare at floor level.
export const view = [.36,.18,1];
export function createProp(){
  const prop=new THREE.Group();
  prop.name='동굴 대형 버섯';
  const tau=Math.PI*2, {cos,sin,pow,exp}=Math;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mix=(a,b,t)=>a+(b-a)*t;
  const color=h=>new THREE.Color(h);
  const blend=(a,b,t)=>color(a).lerp(color(b),Math.min(1,Math.max(0,t)));
  const batch=()=>({pos:[],rgb:[],uv:[],idx:[],seams:[]});
  const crown=batch(), stalk=batch(), gills=batch(), veil=batch(), scales=batch();
  let seed=45377;
  function sample(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function strip(b,rows,cols,f,wrap=false,rev=false){
    const off=b.pos.length/3;
    for(let i=0;i<=rows;i++){
      for(let j=0;j<=cols;j++){
        const [p,c]=f(i/rows,j/cols,i,j);
        b.pos.push(p.x,p.y,p.z); b.rgb.push(c.r,c.g,c.b); b.uv.push(j/cols,i/rows);
        if(i<rows && j<cols) {
          const l=off+i*(cols+1)+j,h=l+cols+1;
          if(rev)b.idx.push(l,h+1,h,l,l+1,h+1);
          else b.idx.push(l,h,h+1,l,h+1,l+1);
        }
      }
      if(wrap)b.seams.push([off+i*(cols+1),off+i*(cols+1)+cols]);
    }
  }
  function finish(b,name,opts) {
    const g=new THREE.BufferGeometry();
    for(const [k,data,n] of [['position',b.pos,3],['color',b.rgb,3],['uv',b.uv,2]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(data,n));
    // Collapse the polar fans at the centre of the cap and the scale tips.
    const faces=[];
    const equal=(i,j)=>b.pos[3*i]===b.pos[3*j]&&b.pos[3*i+1]===b.pos[3*j+1]&&b.pos[3*i+2]===b.pos[3*j+2];
    for(let k=0;k<b.idx.length;k+=3){
      const a=b.idx[k],p=b.idx[k+1],c=b.idx[k+2];
      if(!equal(a,p)&&!equal(p,c)&&!equal(c,a))faces.push(a,p,c);
    }
    g.setIndex(faces);
    g.computeVertexNormals();
    const norm=g.attributes.normal;
    for(const [a,end] of b.seams){
      const n=V(0,0,0).fromBufferAttribute(norm,a).add(V(0,0,0).fromBufferAttribute(norm,end)).normalize();
      norm.setXYZ(a,n.x,n.y,n.z);norm.setXYZ(end,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,vertexColors:true,...opts}));
    mesh.name=name;
    prop.add(mesh);
  }
  const gradient=(palette,t)=>{
    const a=Math.min(palette.length-1,t*(palette.length-1)), i=Math.floor(a);
    return blend(palette[i],palette[Math.min(i+1,palette.length-1)],a-i);
  };
  // The foot bends away from the direction of the overhanging lip.
  const x0=.082,z0=-.022, ht=1.235;
  const bend=t=>V(x0*t-.197*sin(t*Math.PI)+.047*sin(t*t*tau),ht*t,z0*t+.069*sin(tau*t));
  const radial=(p,a,r)=>p.add(V(cos(a)*r,0,sin(a)*r));
  const growth=(t,a)=>{
    const b=a+.52*sin(t*3)+.85*t;
    const basal=pow(.5+.5*cos(b*7+.55*sin(a*4)),2.35)*exp(-10*t);
    const r=.108+.091*pow(1-t,1.65)+.098*pow(t,7)+.04*exp(-6*t);
    const rib=.012*cos(5*b)+.009*cos(8*b-.35)+.005*sin(3*b);
    return radial(bend(t),a,r+.124*basal+rib*(.43+exp(-6*t)+.53*pow(t,6)));
  };
  const stemColors=['#354651','#485c66','#6e807e','#a3a087','#c1ad8d','#e4c59a','#e5ad71','#9b4837'];
  const stemTone=(t,a)=>{
    const b=a+.52*sin(t*3)+.85*t;
    const f=.93+.12*sin(b*7)+.04*sin(16*b)+.08*cos(5*b)+.045*cos(31*b);
    return gradient(stemColors,t).multiplyScalar(f);
  };
  strip(stalk,25,64,(t,u)=>{
    const a=u*tau;
    return [growth(t,a),stemTone(t,a)];
  },true);
  // Inset bottom seals the stem.
  strip(stalk,1,64,(t,u)=>{
    const a=u*tau;
    return [growth(0,a).multiplyScalar(t),color('#384142')];
  },true);
  // Fibres grow in short, tapering pairs parallel to the twist of the stalk.
  for(let i=0;i<42;i++) {
    const a=tau*(i+.5*sample())/42;
    const start=sample()*.62,end=Math.min(.99,start+.14+sample()*.51);
    const w=.018+.043*sample(),v=.94+.33*sample();
    strip(stalk,8,2,(t,u)=>{
      const y=mix(start,end,t), taper=.04+.96*sin(t*Math.PI);
      const theta=a+(u-.5)*2*w*taper-.50*sin(3*y)-.84*y;
      const pos=radial(growth(y,theta),theta,(u===.5?.0046:-.003)*taper);
      return [pos,stemTone(y,theta).multiplyScalar(u===.5?v:1)];
    });
  }

  // A torn partial veil unrolls from the narrow neck, with curled, uneven scallops.
  const skirt=[[.112,.914],[.138,.906],[.157,.872],[.19,.844],[.249,.803],[.263,.776],[.244,.777],[.202,.795],[.147,.832],[.118,.849]];
  strip(veil,skirt.length-1,96,(_,u,i)=>{
    const a=tau*u, [r,t]=skirt[i], petal=.52+.48*cos(13*a+.76*sin(4*a));
    const weight=(r-.112)/.151;
    const theta=a-.26*weight;
    const pos=radial(bend(t),theta,r+(.013*sin(3*a)+.027*petal-.013)*weight);
    pos.y+=weight*(.026*sin(3*a)+.012*cos(7*a)-.044*petal);
    const base=['#b77348','#c98c57','#ddb574','#ebc57d','#f3cea1','#ffe3aa','#c98557','#a86449','#905242','#653c39'];
    return [pos,color(base[i]).multiplyScalar(.86+.14*petal)];
  },true,true);

  // Both sides of the cap share the same plan deformation and chipped rolled lip.
  const bite=(a,t,w)=>exp(-2*(1-cos(a-t))/(w*w));
  const contour=a=>.921+.055*cos(3*a+.5)+.032*sin(5*a+1.2)
      +.017*cos(9*a-.6)+.006*sin(23*a)-.088*bite(a,.63,.071)-.049*bite(a,3.3,.08)-.044*bite(a,5.4,.10);
  const point=(r,a,y)=>{
    const d=contour(a)*r;
    const sway=-.116*d*cos(a)+.111*d*sin(a)+r*r*(.064*sin(3*a-1)+.025*cos(7*a)+.008*cos(17*a));
    return V(x0+d*cos(a)-.125*pow(1-r,2),y+sway,z0+d*sin(a)-.083*pow(1-r,2));
  };
  const under=(t,a)=>{
    const r=mix(.058,.979,t);
    const y=1.15+.186*t+.126*sin(t*Math.PI)+.014*sin(tau*t)+.047*t;
    const p=point(r,a,y);
    p.x+=.029*pow(1-t,2);p.z+=.041*pow(1-t,2);
    return p;
  };
  const topAt=(r,a)=>{
    const y=1.422+.542*pow(Math.max(0,1-r*r),.74)+.014*sin(3*a+r*2)*sin(r*Math.PI)
      +(.005*sin(19*a+.8*r)+.003*sin(37*a))*(r*r);
    return point(r,a,y);
  };
  const topPalette=['#3fc7b9','#309fa1','#237990','#22537b','#283e65','#353756','#605064','#ee9955'];
  const topHue=(r,a)=>{
    const edge=Math.max(0,Math.min(1,(r-.953)/.048));
    const val=.82*r+.18*edge+.035*sin(a*6+2*r)*r+.027*cos(4*a)*r;
    let c=gradient(topPalette,Math.min(1,val));
    const fibres=.90+.07*sin(19*a+.8*r)*r+.045*sin(37*a+.5)*r+.07*cos(a*3)*r;
    return c.multiplyScalar(fibres);
  };
  strip(crown,20,112,(t,u)=>{
    const a=u*tau,r=1-t*t;
    return [topAt(r,a),topHue(r,a)];
  },true);
  strip(gills,12,112,(t,u)=>{
    const a=u*tau;
    return [under(t,a),gradient(['#a84533','#ab4332','#c55b32','#df7636','#eb9355'],t)];
  },true);
  strip(gills,4,112,(t,u,i)=>{
    const a=u*tau,p=under(1,a),q=topAt(1,a);
    const pos=p.lerp(q,t);
    radial(pos,a,.032*sin(t*Math.PI));
    return [pos,color(['#d96f3e','#ffb861','#ffca76','#fcad5f','#ed9959'][i])];
  },true);
  // Lamellae alternate full and partial length. The thinner blade grows on the fork.
  for(let k=0;k<92;k++) {
    const angle=tau*k/92, short=k%2, start=short?.30+.25*sample():.074+.032*sample();
    const width=short?.021:.026, depth=short?.044:.075+.018*sample();
    const offset=sample()*.031;
    strip(gills,11,4,(v,u,j,i)=>{
      const t=mix(start,.998,v),theta=angle+(u-.5)*width*2+.114*t+.024*sin(5*t+3*angle)+offset*t;
      const p=under(t,theta);
      const edge=[-.006,.51,1,.47,-.006][i];
      p.y-=depth*pow(sin(v*Math.PI)*.96+.01,.63)*edge + (i===0||i===4?-.005:0);
      const c=blend('#8c362b','#ffcb83',Math.max(0,edge)*.94+.06*t);
      return [p,c.multiplyScalar(short?.87:1)];
    });
  }

  // Individually grown flecks, each conforming to the slope of the cap.
  function flake(r,a,size,ratio,h,base) {
    const tangent=size*ratio;
    strip(scales,3,9,(t,u,i,j)=>{
      const theta=tau*u, d=[1,.88,.64,0][i]*(1+.13*cos(theta*3+a)+.085*sin(theta*5+r*12));
      const dr=size*d*cos(theta),da=tangent*d*sin(theta);
      const rho=Math.hypot(r+dr,da), phi=a+Math.atan2(da,r+dr);
      const p=topAt(rho,phi); p.y+=h*[-.31,.30,.81,1][i];
      const c=blend(topHue(rho,phi),base,[.17,.67,1,.93][i]);
      return [p,c];
    },true);
  }
  const studs=[[.17,1.2,.085],[.38,1.7,.083],[.48,.44,.061],[.55,2.47,.055],[.65,1.13,.056],[.43,4.4,.068],[.34,3.52,.055],[.68,5.4,.067],[.58,3.8,.046],[.73,2.9,.046],[.76,.18,.040]];
  for(const [r,a,size] of studs) {
    flake(r,a,size,.68+.32*sample(),.022,'#8dd3ba');
    flake(r+.032,a+1.32*size/r,size*.42,.94,.009,'#7be6ce');
    flake(r-.043,a+1.95*size/r,size*.22,.85,.007,'#e2f3c8');
  }
  for(let k=0;k<64;k++){
    const a=tau*(k+.6*sample())/64,r=.788+.15*sample();
    const size=.008+.025*pow(sample(),2);
    flake(r,a,size,.44+.4*sample(),.008,pow(sample(),2)>.38?'#ffcc8d':'#6fbabd');
  }
  finish(stalk,'Fibrous stipe · blue ash to honey',{roughness:.79});
  finish(veil,'Torn annular veil',{roughness:.64,side:THREE.DoubleSide});
  finish(crown,'Waxed peacock blue cuticle',{roughness:.43});
  finish(scales,'Mint coloured velar scales',{roughness:.66});
  finish(gills,'Apricot spore gills',{roughness:.62,emissive:0xe35b29,emissiveIntensity:.18});
  return prop;
}
