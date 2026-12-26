import * as THREE from 'three';

// 낮은 축대 직선. Modular run along X, 4.00 m × 1.00 m high × 0.60 m deep.
// Repeat on 4 m centres. The course ends are sawn flush at x = ±2.
// The cap projects beyond both faces, with all growth inside its footprint.
export const view = [1.03,0.64,1];

export function createProp(){
  const root = new THREE.Group();
  root.name = '낮은 축대 직선';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const C = (c,v=1)=>new THREE.Color(c).multiplyScalar(v);
  const mix = (a,b,t)=>a+(b-a)*t;
  const {sin,cos,PI,abs,min,max}=Math;
  let s=76219;
  const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const between=(a,b)=>mix(a,b,r());
  function batch(name,roughness,side=THREE.FrontSide){
    const p=[],n=[],c=[],u=[];
    const geometry=new THREE.BufferGeometry();
    const material=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side});
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;
    root.add(mesh);
    function tri(a,b,d,blend=1){
      const normal=b.p.clone().sub(a.p).cross(d.p.clone().sub(a.p)).normalize();
      for(const pt of [a,b,d]){
        p.push(...pt.p.toArray());
        n.push(...(pt.n?normal.clone().lerp(pt.n,blend).normalize():normal).toArray());
        c.push(pt.c.r,pt.c.g,pt.c.b);
        u.push(...pt.uv);
      }
    }
    return {
      tri,quad:(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k);},
      finish(){
        for(const [key,buf,stride] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])
          geometry.setAttribute(key,new THREE.Float32BufferAttribute(buf,stride));
      }
    };
  }
  const stone=batch('Hewn fieldstone and lime joints',.89);
  const growth=batch('Cushion moss and ochre lichen',.96);
  const leaf=batch('Wall pennywort and stonecrop',.73,THREE.DoubleSide);

  // Sample six connected faces of an irregular chamfered solid. Localised
  // changes to the rounding radius leave small hammer facets at the arrises.
  function block(left,right,low,high,depth,base,course){
    const core=course<0, cap=course===2;
    const seed=r()*18,half=[(right-left)/2,(high-low)/2,depth/2];
    const centre=V((right+left)/2,(high+low)/2,0);
    const bevel=core?.006:between(.036,.060)*(cap?.70:1);
    const radius = Array.from({length:8},()=>between(.63,1.65)*bevel);
    const columns=half.map((h,i)=>{
      if(core) return [-h,h];
      const q=min(h*.47,bevel*1.26);
      const cuts=max(1,Math.ceil((h-q)*2/(i===1?.13:.16)));
      return [-h,-h+q*.28,...Array.from({length:cuts+1},(_,j)=>mix(-h+q,h-q,j/cuts)),h-q*.28,h];
    });
    const skew=between(-.021,.021);
    const shade=C(base);
    function vertex(a,b,c){
      const vec=[a,b,c], [x,y,z]=vec.map((t,i)=>t/half[i]);
      const b0=mix(radius[0],radius[1],.5+x*.5), b1=mix(radius[2],radius[3],.5+x*.5);
      const b2=mix(radius[4],radius[5],.5+x*.5), b3=mix(radius[6],radius[7],.5+x*.5);
      const notch=max(0,cos(x*8+z*5+seed)*sin(y*4+seed)-.4);
      const rad=mix(mix(b0,b1,.5+y*.5),mix(b2,b3,.5+y*.5),.5+z*.5)*(1+.84*notch);
      const cut=vec.map((t,j)=>max(-half[j]+rad,min(half[j]-rad,t)));
      const dir=V(...vec).sub(V(...cut)).normalize();
      const roll=sin(x*3.5+z*3+seed)+cos(y*3.1-x*2+seed*.77);
      const chip=sin(z*5.3+x*6+seed)*sin(y*7.4+seed);
      const p=V(...cut).addScaledVector(dir,rad+(core?0:roll*.0042+chip*.0028));
      if(!core){
        p.x+=(y*skew+sin(z*2+seed)*.004)*min(1,(2-abs(centre.x+a))*9);
        p.y+=sin(x*2.7+z*1.8+seed)*.005+cos(x*5.5-z*2+seed)*.002;
        p.z+=sin(x*2.3+y*1.2+seed)*.008;
      }
      p.add(centre);
      if(left===-2&&a===-half[0]) p.x=min(p.x,-2+(1+dir.x)*rad);
      if(right===2&&a===half[0]) p.x=max(p.x,2-(1-dir.x)*rad);
      p.x=max(-2,min(2,p.x));
      p.y=max(0,min(1,p.y));
      p.z=max(-.3,min(.3,p.z));
      const edge=1-max(abs(dir.x),abs(dir.y),abs(dir.z));
      const grain=sin(7*a+25*b+seed+sin(6*c))*sin(14*b+2*c+seed);
      const damp=max(0,-y)**3*(cap?.15:.28);
      const val=core?.82:(cap?.76:.86)+.098*y+.092*grain+.049*roll+.039*chip+edge*.53-damp;
      const color=shade.clone().multiplyScalar(val);
      if(!core){
        color.lerp(C(0x514c42),.20*max(0,1-p.y*4));
        color.lerp(C(0x748347),max(0,cos(p.x*4.1+.86)+sin(p.y*9)-.81)*.28);
      }
      return {p,n:dir,c:color,uv:[0,0]};
    }
    for(let axis=0;axis<3;axis++){
      const i=(axis+1)%3,j=(axis+2)%3;
      for(const sign of [-1,1]){
        const grid=columns[i].map(v=>columns[j].map(w=>{
          const f=[];
          f[axis]=sign*half[axis];f[i]=v;f[j]=w;
          const pt=vertex(...f);
          pt.uv=[.5+v/(2*half[i]),.5+w/(2*half[j])];
          return pt;
        }));
        for(let a=1;a<grid.length;a++)for(let b=1;b<grid[a].length;b++){
          const p=grid[a-1][b-1],q=grid[a][b-1],t=grid[a][b],v=grid[a-1][b];
          if(sign>0)stone.quad(p,q,t,v,core?0:.55);
          else stone.quad(p,v,t,q,core?0:.55);
        }
      }
    }
  }
  block(-1.964,1.964,.024,.89,.401,0x645f54,-1);
  function row(k,cuts,low,high,depth,colors){
    for(let i=0;i<cuts.length-1;i++){
      block(cuts[i]+(i?.004:0),cuts[i+1]-(i===cuts.length-2?0:.004),
        low,high,depth+between(-.012,.012),colors[i],k);
    }
  }
  row(0,[-2,-1.34,-.48,.13,.94,1.57,2],0,.389,.498,
    [0x9b907e,0x918a7d,0xa49985,0x89877c,0xa39781,0x958f82]);
  row(1,[-2,-1.62,-.95,-.19,.57,1.21,2],.393,.781,.481,
    [0xa49983,0x8b8a81,0xb1a38b,0x99968a,0x9a8e7c,0xaca18b]);
  row(2,[-2,-1.16,-.49,.27,1.04,1.64,2],.787,1,.586,
    [0xb4a584,0xaaa18e,0xbbae91,0xafa48e,0x9b988a,0xada089]);

  // Low velvet hummocks. Tuck each cluster into an actual joint, wrapping
  // it onto a short section of the adjacent block instead of scattering dots.
  function cushion(x,y,z,w,h,d,color){
    const rings=[], count=8,phase=r()*PI;
    for(let k=0;k<=4;k++){
      const a=PI*(k/4-.5),row=[];
      for(let i=0;i<count;i++){
        const t=i*2*PI/count+phase;
        const eps=k===0||k===4?1:between(.83,1.14);
        const n=V(cos(a)*cos(t),sin(a),cos(a)*sin(t));
        const p=V(x+w*eps*n.x,y+h*eps*n.y,z+d*eps*n.z);
        row.push({p,n:n.clone(),c:C(color,.84+.24*n.y+between(-.045,.05)),uv:[.5+n.x/2,.5+n.z/2]});
      }
      rings.push(row);
    }
    for(let j=0;j<count;j++)for(let k=1;k<5;k++){
      const i=(j+1)%count,low=rings[k-1],high=rings[k];
      if(k!==1)growth.tri(low[j],high[j],low[i],.72);
      if(k!==4)growth.tri(low[i],high[j],high[i],.72);
    }
  }
  function sprig(x,y,z,size,count){
    const sign=Math.sign(z);
    const anchor=V(x,y,z);
    const phase=r()*PI;
    for(let i=0;i<count;i++){
      const t=phase+i*2.4;
      const ray=V(cos(t),sin(t)*.87+.14,sign*between(.21,.32)).normalize();
      const cross=V(ray.y,-ray.x,0).normalize();
      const length=size*between(.59,1.23),width=length*between(.21,.31);
      const color=[0x799444,0x557535,0x92a643,0x6a883a][i%4];
      const point=(u,v,s)=>{
        const p=anchor.clone().addScaledVector(ray,u*length).addScaledVector(cross,v*width);
        p.y+=sin(u*PI)*length*.12;
        p.z+=sign*(1-abs(v))*.008*sin(PI*u);
        p.z=sign*min(.298,abs(p.z));
        p.y=max(.004,p.y);
        return {p,c:C(color,s),uv:[u,(v+1)/2]};
      };
      const base=point(0,0,.45),tip=point(1,0,1.35),middle=point(.58,0,1.2);
      for(const sign of [1,-1]){
        const a=point(.35,.76*sign,.7),b=point(.69,sign,.98);
        leaf.tri(base,a,middle);leaf.tri(a,b,middle);leaf.tri(middle,b,tip);
      }
    }
  }
  for(const [x,y,side,span,n] of [
    [-1.35,.39,1,.185,9],[-.95,.78,1,.22,8],[.57,.78,1,.14,5],
    [.93,.39,1,.26,9],[1.57,.034,1,.15,7],[-.50,.026,1,.27,10],
    [-1.63,.77,-1,.24,8],[-.46,.395,-1,.28,10],[.57,.786,-1,.27,7],
    [1.57,.39,-1,.14,8],[.12,.04,-1,.3,11]
  ]){
    const z=y>.7?.237:.241;
    for(let i=0;i<n;i++){
      const q=between(-1,1);
      const w=between(.03,.076);
      const h=between(.016,.046)*(1-.36*abs(q));
      cushion(x+q*span,max(h*1.18,y+between(-.025,.013)),side*z,w,h,between(.022,.033),
        [0x7b873b,0x929941,0x636f32,0x9ca753][i%4]);
    }
    sprig(x,y+.004,side*(z+.013),y<.1?.093:.113,7);
  }
  for(const [x,z,n] of [[-.95,.236,7],[.57,.235,4],[1.57,-.24,3],[-1.62,-.236,5]]){
    for(let i=0;i<n;i++){
      const t=i/n;
      cushion(x+between(-.017,.017),.739-.17*t,z,between(.017,.04),.043,.023,
        i%2?0x809039:0x596f2e);
    }
    sprig(x,.65,z*1.07,.08,5);
  }
  for(const buf of [stone,growth,leaf])buf.finish();
  return root;
}

