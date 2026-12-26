import * as THREE from 'three';

export const view = [.64,.494,1];

// 초가 용마루. Repeat every 4 m along X above a pair of 30 degree roofs.
// The open underside seats at z=±0.80, y=0. The roof apex sits at y=0.462.
export function createProp() {
  const root=new THREE.Group();
  root.name='초가 용마루';
  const {sin,cos,PI,abs,pow,max,min}=Math;
  const T=PI*2,V=(...p)=>new THREE.Vector3(...p),C=c=>new THREE.Color(c);
  const mix=(a,b,t)=>a+(b-a)*t;
  const steps=n=>Array.from({length:n+1},(_,i)=>i/n);
  let state=259362;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sRand=()=>2*rand()-1;
  const batch=(name,roughness)=>({name,roughness,p:[],c:[],uv:[],i:[]});
  const straw=batch('Rice straw | sun dried sheaves',.84);
  const core=batch('Packed reed | cut faces and underside',.91);
  const plait=batch('Braided wheat | ridge roll',.74);
  const cord=batch('Hemp | hand twisted shelter bindings',.84);
  function pt(m,p,c,u,v) {
    m.p.push(max(-2,min(2,p.x)),max(0,p.y),p.z); m.c.push(c.r,c.g,c.b); m.uv.push(u,v);
    return m.p.length/3-1;
  }
  function surface(m,U,W,fn,flip=false) {
    const start=m.p.length/3;
    for(let j=0;j<W.length;j++)for(let i=0;i<U.length;i++) {
      const [p,c]=fn(U[i],W[j],i,j);
      const d=pt(m,p,c,U[i],W[j]);
      if(i*j===0)continue;
      const c0=d-U.length-1;
      if(flip)m.i.push(c0,d-1,c0+1,c0+1,d-1,d);
      else m.i.push(c0,c0+1,d-1,c0+1,d,d-1);
    }
    return start;
  }
  const dip=x=>pow(.5-.5*cos(x*T),12);
  const swell=x=>.014*sin(x*PI)+.006*sin(x*3*PI)-.018*dip(x);
  const span=[
    [.462,0],[.341,.208],[.196,.461],[.052,.71],[0,.8],
    [.031,.836],[.153,.853],[.196,.808],[.357,.566],[.563,.319],
    [.713,.162],[.766,.064],[.779,0]
  ];
  // The cut section is a thick inverted V with a soft outer shoulder.
  const coreColor=C(0x96612f);
  for(const side of [1,-1]) {
    surface(core,steps(16),steps(span.length-1),(u,v,i,j)=>{
      const x=u*4-2,[y,z]=span[j];
      const c=coreColor.clone().multiplyScalar((.376+.415*v+.126*cos(6*j))*(1-.31*dip(x)));
      return [V(x,y+(j>4?swell(x)*.5:0),side*z),c];
    },side===1);
    for(const end of [2,-2]) {
      // A comb of compressed fibres is visible on the two flush end cuts.
      surface(core,steps(3),steps(20),(u,v,i,j)=>{
        const lowerZ=.8*(1-v),lowerY=.462*v;
        const k=5+v*7,h=min(11,Math.floor(k));
        const [y0,z0]=span[h],[y1,z1]=span[h+1];
        const z=mix(lowerZ,mix(z0,z1,k-h),u);
        const y=mix(lowerY,mix(y0,y1,k-h),u);
        return [V(end,y,side*z),coreColor.clone().multiplyScalar(.487+.445*u+.08*sRand()+.133*sin(138*v))];
      });
    }
  }

  // The low and high courses are staggered so that exposed butts cover
  // the seams below. Each sheaf has independently tapered and split ends.
  const cuts=[
    [[.013,.806],[.157,.805],[.336,.678],[.534,.519],[.698,.368],
      [.827,.261],[.891,.213],[.9,.174],[.876,.062],[.815,.033]],
    [[.003,.868],[.148,.854],[.272,.777],[.394,.697],[.533,.606],
      [.617,.536],[.664,.497],[.659,.458],[.62,.396],[.554,.383]]
  ];
  for(const end of [2,-2])for(const side of [-1,1])for(const layer of [0,1]) {
    surface(core,steps(2),steps(9),(u,v,i,j)=>{
      const [z,y]=cuts[layer][j],depth=(1-u)*(layer?.152:.112);
      return [V(end-(end>0?1:-1)*depth*(.035+.016*layer),y-depth*(1-v*.73),side*(z-depth*v)),
        C(layer?0xaa7130:0x98602e).multiplyScalar(.546+.362*u+.06*sin(j))];
    });
  }
  const tints=[0x92612d,0xb47635,0xc58f38,0x875124,0xa77837,0xc79349];
  for(const side of [-1,1])for(let layer=0;layer<2;layer++) {
    const count=layer?23:29;
    const boundaries=steps(count).map((v,i)=>4*v-2+((i===0||i===count)?0:.026*sRand()));
    const sections=cuts[layer];
    for(let k=0;k<count;k++) {
      const base=C(tints[Math.floor(rand()*tints.length)]);
      const dx=.049*sRand(),bend=.036*sRand();
      const length=.039*sRand(),thick=.013*sRand();
      const variation=steps(6).map(()=>[sRand(),sRand()]);
      const point=(u,v,j,grain,wisp=0)=>{
        const [z,y]=sections[j],tip=pow(min(1,v*1.54),3),start=boundaries[k],end=boundaries[k+1];
        const spread=u*1.19-.095;
        const wander=dx*v+bend*sin(PI*v)+.013*sin(k*3+v*9);
        let x=mix(start,end,spread)+wander*min(1,(2-abs(mix(start,end,u)))*6);
        x=max(-2,min(2,x));
        const trim=min(1,(2-abs(x))*14);
        const thickening=((.022+.012*layer)*sin(PI*u)+thick+grain*.014+wisp)*trim;
        return V(x,y+swell(x)+thickening-(length*.5+grain*.014)*tip*trim,
          side*(z+(length+.019*grain)*tip*trim+thickening*min(v*1.52,1)));
      };
      const shade=(p,v,g,j)=>{
        const light=[.43,.73,.98,1.05,1.08,1.11,1.173,1.017,.625,.412][j];
        const under=layer?.948:.32+.673*min(1,v*1.532);
        return base.clone().multiplyScalar((light+.112*g)*(1-.39*dip(p.x))*under);
      };
      surface(straw,steps(5),steps(9),(u,v,i,j)=>{
        const [grain,g]=variation[i];
        const p=point(u,v,j,grain);
        return [p,shade(p,v,g,j).multiplyScalar(.657+.402*pow(sin(PI*u),.46))];
      },side===1);
      for(const edge of [0,1]) {
        // Split blades are combed in the same direction, with loose tips.
        const u=.242+.452*edge+.094*sRand(),w=.088+.083*rand(),g=.61*sRand();
        const col=base.clone().lerp(C(0xffcb61),.054+.151*rand());
        const extra=.012+.042*rand(),tip=.046*rand();
        surface(straw,[0,.55,1],[0,.5,.75,1],(s,v,i,j)=>{
          const index=[2,4,5,6][j];
          const p=point(u+(s-.5)*w*(1-v*.56),index/9,index,g,.009+.006*(1-abs(2*s-1)));
          p.z+=side*extra*pow(v,3);
          p.y-=tip*pow(v,4);
          return [p,col.clone().multiplyScalar((1-.36*dip(p.x))*[.704,1.078,.683][i])];
        },side===1);
      }
    }
  }

  // Round, plied ridge cap. The individual strands rotate along X while the
  // joint at either end keeps the same phase on the next roof module.
  const braidColor=[0xa06224,0xcb8932,0xab7232];
  for(let k=0;k<3;k++) {
    const start=plait.p.length/3;
    const strand=(u,v,r=.116)=>{
      const x=4*v-2,a=T*(k/3+4*v),b=T*u+a;
      const radius=r*(1-.128*dip(x)+.035*cos(5*b));
      const y=.917+swell(x)+.092*cos(a)+radius*cos(b);
      const z=.113*sin(a)+radius*1.155*sin(b);
      return V(x,y,z);
    };
    surface(plait,steps(10),steps(72),(u,v,i)=>{
      const p=strand(u,v);
      const c=C(braidColor[k]).multiplyScalar((.865+.169*cos(PI*i)+.175*cos(T*u))*(1-.36*dip(p.x)));
      return [p,c];
    });
    for(let side=0;side<2;side++) {
      const p=pt(plait,strand(0,side,0),C(0x92572d),.5,.5);
      for(let i=0;i<10;i++) {
        const q=start+side*72*11+i;
        plait.i.push(q,q+1,p);
      }
    }
  }

  // Woven tie-downs run over the ridge and interlock with the side ropes.
  function rope(path,r,n,turns,twine=false) {
    const curve=new THREE.CatmullRomCurve3(path);
    let normal=V(.201,.891,.613).normalize();
    const rings=steps(n).map(v=>{
      const axis=curve.getTangent(v);
      normal=normal.clone().addScaledVector(axis,-axis.dot(normal)).normalize();
      return [curve.getPoint(v),normal,axis.clone().cross(normal)];
    });
    const light=C(twine?0xae6c36:0x8c4826),dark=C(twine?0x693116:0x452019);
    surface(cord,steps(n>10?8:5),steps(n),(u,v,i,j)=>{
      const [p,b,c]=rings[j],a=T*(u+turns*v);
      const d=r*(i%4===0?.782:1.048);
      return [p.clone().addScaledVector(b,d*cos(a)).addScaledVector(c,d*sin(a)),
        dark.clone().lerp(light,[.141,.79,1,.48][i%4])];
    });
  }
  for(const s of [-1,1]){
    rope(steps(24).map(t=>{
      const x=t*4-2;
      return V(x,.641+swell(x)-.016*cos(T*x),s*(.61+.014*cos(T*x)));
    }),.033,78,6);
  }
  const profile=[[.806,.031],[.921,.081],[.952,.192],[.875,.287],[.728,.424],
    [.707,.542],[.611,.671],[.358,.787],[.246,.86],[.222,.978],[.138,1.091],[0,1.121]];
  for(const x of [-1.5,-.5,.5,1.5]) {
    const path=profile.map(([z,y],i)=>V(x+.012*sin(i),y+swell(x),z));
    path.push(...profile.slice(0,-1).reverse().map(([z,y],i)=>V(x+.012*cos(i),y+swell(x),-z)));
    rope(path,.039,62,4,true);
    for(const s of [-1,1]) {
      const point=(dx,dy,dz)=>V(x+dx,.655+swell(x)+dy,s*(.628+dz));
      for(let k=-1;k<=1;k++) {
        rope(steps(7).map(v=>{
          const a=T*v;
          return point(k*.031+.013*sin(a),cos(a)*.049-.01*k,.066*sin(a));
        }),.02,8,1);
      }
      rope([point(.016,.02,.04),point(.062,-.042,.056),point(.085,-.103,.112),
        point(.063,-.134,.132)],.014,9,1.5,true);
    }
  }
  for(const m of [straw,core,plait,cord]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setIndex(m.i);
    g.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:m.name,roughness:m.roughness,
      vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,material);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
