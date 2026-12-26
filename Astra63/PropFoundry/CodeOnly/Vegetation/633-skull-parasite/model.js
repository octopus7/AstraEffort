import * as THREE from 'three';

// 해골을 감싼 기생식물 | coordinates below are centimetres, exported in metres.
// The bone, attached roots and clasping parts of the runners are rigid.
// Soft growth inherits the wind weight of its point of attachment.
export const view=[.38,.244,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='해골을 감싼 기생식물';
  const v=(...p)=>new THREE.Vector3(...p);
  const V=p=>p.isVector3?p.clone():v(...p);
  const PI=Math.PI,TAU=2*PI, up=v(0,1,0),front=v(0,0,1);
  let state=83231;
  const r=(a,b)=>a+(b-a)*((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const color=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
  const mix=(a,b,t)=>color(a).lerp(color(b),t);
  const list=[];
  function batch(name,roughness=.79,emissive=0){
    const b={p:[],c:[],w:[],uv:[],idx:[],name,roughness,emissive};
    list.push(b);return b;
  }
  function vert(b,p,c,w=0,u=p.x*.05,t=p.y*.05){
    b.p.push(.01*p.x,.01*p.y,.01*p.z);
    const f=color(c);b.c.push(f.r,f.g,f.b);
    b.w.push(w);b.uv.push(u,t);
    return b.w.length-1;
  }
  function tri(b,i,j,k,rev=false){
    if(i===j||j===k||k===i)return;
    b.idx.push(i,rev?k:j,rev?j:k);
  }
  function quad(b,a,d,e,f,rev=false){tri(b,a,d,e,rev);tri(b,a,e,f,rev);}
  function join(b,a,d,rev=false,closed=true){
    for(let j=0;j<a.length-(closed?0:1);j++){
      const k=(j+1)%a.length;
      quad(b,a[j],a[k],d[k],d[j],rev);
    }
  }
  function finish(){
    for(const b of list){
      if(!b.idx.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [key,a,size] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2],['windWeight',b.w,1]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(a,size));
      g.setIndex(b.idx);g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:b.roughness,side:THREE.DoubleSide,emissive:b.emissive});
      mat.name=b.name;
      const mesh=new THREE.Mesh(g,mat);mesh.name=b.name;group.add(mesh);
    }
    return group;
  }
  const bone=batch('Old ivory and ochre stains');
  const root=batch('Striped jade rootstock',.67);
  const green=batch('Viridian leaves with lime venation',.63);
  const orchid=batch('Pomegranate red parasitic flowers',.58);
  const gold=batch('Luminous saffron nectaries',.42,0x692404);
  function ball(b,p,R,c,w=0,N=9,M=5){
    const pos=V(p);
    let pre;
    for(let j=0;j<=M;j++){
      const t=j/M, a=(t-.5)*PI, row=[];
      for(let i=0;i<N;i++){
        if((j===0||j===M)&&i>0){row.push(row[0]);continue;}
        const k=TAU*i/N;
        const pt=v(R[0]*Math.sin(k)*Math.cos(a),R[1]*Math.sin(a),R[2]*Math.cos(k)*Math.cos(a)).add(pos);
        row.push(vert(b,pt,color(c,.56+.57*t),w,i/N,t));
      }
      if(pre)join(b,pre,row);pre=row;
    }
  }
  // Parallel-transported rings follow an interpolating curve without twisting at a curl.
  function twig(b,controls,R,c0,c1,W0=0,W1=0,n=7,steps=0){
    const path=new THREE.CatmullRomCurve3(controls.map(V));
    const N=steps||((controls.length-1)*3);
    let norm,pre;
    for(let j=0;j<=N;j++){
      const t=j/N,pathStep=t*(R.length-1),k=Math.min(R.length-2,Math.floor(pathStep));
      const center=path.getPoint(t),axis=path.getTangent(t);
      if(!norm)norm=(Math.abs(axis.z)>.9?up:front).clone();
      norm.addScaledVector(axis,-norm.dot(axis)).normalize();
      const bin=axis.clone().cross(norm).normalize();
      const rad=THREE.MathUtils.lerp(R[k],R[k+1],pathStep-k);
      const row=[];
      for(let i=0;i<n;i++){
        const a=TAU*i/n;
        const dr=norm.clone().multiplyScalar(Math.cos(a)).addScaledVector(bin,Math.sin(a));
        const c=color(mix(c0,c1,t),.90+.20*dr.y+.052*Math.sin(a*3-.7*t));
        row.push(vert(b,center.clone().addScaledVector(dr,rad),c,W0+(W1-W0)*t,i/n,t));
      }
      if(pre)join(b,pre,row);
      if(j===0||j===N)for(let i=1;i<n-1;i++)tri(b,row[0],row[i],row[i+1],j===0);
      pre=row;
    }
    return path;
  }

  // Cranial loft, with branching strips around two orbits and a pyriform aperture.
  // y, half-width, temple depth, face, occiput, nasal half-width, orbital edges
  const skull=[
    [1.23,3.92,6.36,10.22,1.39,0,1.12,2.9],
    [1.71,4.15,6.3,10.57,-2.54,0,1.24,3.0],
    [2.44,4.24,6.2,10.69,-5.98,0,1.42,3.2],
    [3.22,4.45,6.04,10.62,-7.37,0,1.66,3.56],
    [3.56,4.64,5.91,10.51,-7.69,.0,1.87,3.88],
    [3.84,4.85,5.74,10.34,-7.84,1.37,2.11,4.09],
    [4.35,5.49,5.56,10.04,-8.34,1.72,2.32,4.52],
    [4.96,6.91,5.26,9.72,-8.78,1.58,2.37,5.41],
    [5.53,7.51,4.87,9.58,-9.21,1.24,2.74,4.88],
    [5.86,7.67,4.56,9.53,-9.46,.99,4.04,4.04],
    [6.14,7.72,4.1,9.58,-9.64,.86,2.56,5.51],
    [6.68,7.68,3.54,9.71,-9.81,.69,1.78,6.28],
    [7.26,7.58,2.84,9.72,-9.98,.47,1.44,6.66],
    [7.81,7.42,2.12,9.64,-10.06,0,1.24,6.77],
    [8.62,7.34,1.22,9.57,-10.13,0,1.18,6.81],
    [9.48,7.41,.72,9.61,-10.17,0,1.39,6.73],
    [10.14,7.63,.18,9.76,-10.1,0,1.69,6.54],
    [10.71,7.82,-.19,9.86,-9.94,0,2.27,6.03],
    [11.14,7.96,-.47,9.75,-9.79,0,3.13,5.39],
    [11.33,8.03,-.58,9.64,-9.63,0,4.34,4.34],
    [11.86,8.09,-.76,9.34,-9.45,0,2.14,6.31],
    [12.68,8.16,-.93,9.05,-9.11,0,1.91,6.28],
    [13.71,8.01,-1,8.64,-8.82,0,1.89,6.08],
    [14.94,7.61,-1,7.98,-8.24,0,1.86,5.76],
    [16.10,6.94,-1,6.87,-7.47,0,1.74,5.27],
    [17.12,5.99,-1,5.44,-6.23,0,1.51,4.54],
    [17.93,4.79,-1,3.99,-5.22,0,1.19,3.66],
    [18.58,3.13,-1,2.22,-3.84,0,.78,2.39],
    [18.96,1.54,-1,.55,-2.49,0,.38,1.17],
    [19.05,0,-1,-1,-1,0,0,0]
  ];
  function onFace(k,x){
    const [y,width,zSide,zFront]=skull[k];
    const m=width?Math.abs(x)/width:0;
    const p=.49-.19*Math.min(1,Math.max(0,(15-y)/4));
    const z=zSide+(zFront-zSide)*Math.max(0,1-m*m)**p;
    const asym=.104*Math.sin(x*.63)*Math.max(0,1-Math.abs(y-8.5)/7);
    return v(x,y+asym,z);
  }
  const ivory=0xc3ac80;
  function patina(p){
    const top=THREE.MathUtils.smoothstep(p.y,1.2,15.8);
    const warm=THREE.MathUtils.smoothstep(p.z,-6,9);
    const c=mix(0x907049,0xc5ad84,top*.71+warm*.29);
    const s=.045*Math.cos(p.x*1.11-p.y*.35)+.032*Math.sin(p.y*1.8+p.z*.92);
    return color(c,.71+s+.106*warm);
  }
  const nose=[],orbits=[];
  const get=i=>v(bone.p[3*i]*100,bone.p[3*i+1]*100,bone.p[3*i+2]*100);
  const seam=new Map();
  function vertex(p){
    const k=p.toArray().map(x=>Math.round(x*10000)).join('/');
    if(!seam.has(k))seam.set(k,vert(bone,p,patina(p)));
    return seam.get(k);
  }
  for(const s of [-1,1]){
    const inner=[],outer=[],bridge=[];
    let prev;
    for(let k=0;k<skull.length;k++){
      const [y,w,z0,_,back,ns,a,b]=skull[k];
      const row=[];
      const interval=(x1,x2,n,curved=false)=>{
        for(let j=row.length?1:0;j<=n;j++){
          const t=j/n;
          const x=x1+(x2-x1)*(curved?Math.sin(t*PI*.5):t);
          row.push(vertex(onFace(k,x*s)));
        }
      };
      interval(ns,a,3);
      const eye=k>=9&&k<=19;
      if(eye)inner.push(row.at(-1));
      if(k>=4&&k<=13)bridge.push(row[0]);
      if(eye)row.push(row.at(-1),row.at(-1),row.at(-1),row.at(-1),vertex(onFace(k,b*s)));
      else interval(a,b,5);
      if(eye)outer.push(row.at(-1));
      interval(b,w,5,true);
      for(let j=1;j<=9;j++){
        const theta=PI*j/18;
        row.push(vertex(v(s*w*Math.cos(theta),y,z0+(back-z0)*Math.sin(theta))));
      }
      if(prev){
        for(let j=0;j<row.length-1;j++){
          if(k>=10&&k<=19&&j>=3&&j<8)continue;
          quad(bone,prev[j],prev[j+1],row[j+1],row[j],s<0);
        }
      }else{
        const mid=vert(bone,v(0,1.23,6.2),0x6d533a);
        for(let j=0;j<row.length-1;j++)tri(bone,mid,row[j],row[j+1],s===1);
      }
      prev=row;
    }
    const loop=outer.concat(inner.slice(1,-1).reverse());
    orbits.push(s<0?loop.reverse():loop);
    if(s<0)nose.push(...bridge.reverse());else nose.push(...bridge.slice(1,-1));
  }
  function recess(boundary,center,depth,scale){
    let prev=boundary;
    for(const [t,d,c] of [[.06,.28,0xcdb88e],[.132,.22,0xbca077],[.195,-.02,0x7e6044],[.27,-.19,0x493727],[.43,-.52,0x2a2022],[.71,-.88,0x1d161e],[1,-1,0x170f1b]]){
      const row=[];
      for(let i=0;i<boundary.length;i++){
        const p=get(boundary[i]).lerp(center,t);
        p.z+=d*(d>0?scale:depth);
        const col=color(c,.74+.14*Math.cos(i*TAU/boundary.length));
        row.push(t===1&&i>0?row[0]:vert(bone,p,col));
      }
      join(bone,prev,row);prev=row;
    }
  }
  recess(orbits[0],v(-4.13,8.64,8.58),4.1,1);
  recess(orbits[1],v(4.13,8.64,8.58),4.1,1);
  recess(nose,v(0,5.07,9.94),3.35,.72);
  // Individual worn incisors and canines. The central pair touch the ground.
  for(const s of [-1,1])for(let j=0;j<5;j++){
    const x=s*[.552,1.613,2.605,3.418,3.973][j];
    const z=[10.09,9.895,9.49,8.827,7.94][j];
    const base=[0,.15,.036,.327,.41][j];
    const theta=s*[.09,.275,.55,.82,1.156][j];
    let prev;
    const tooth=color(0xcbb48c,r(.73,.94));
    for(const [y,R,k] of [[0,.64,.83],[.145,.94,1],[.41,1,1.01],[1.13,1,.95],[1.58,.88,.73],[1.81,.52,.52]]){
      const row=[];
      for(let i=0;i<10;i++){
        const a=i*TAU/10, squircle=f=>Math.sign(f)*Math.abs(f)**.52;
        const u=.532*R*squircle(Math.sin(a)), t=.56*R*squircle(Math.cos(a));
        const p=v(x+u*Math.cos(theta)+t*Math.sin(theta),base+y, z+t*Math.cos(theta)-u*Math.sin(theta));
        row.push(vert(bone,p,color(tooth,k)));
      }
      if(prev)join(bone,prev,row);
      else for(let i=1;i<9;i++)tri(bone,row[0],row[i+1],row[i]);
      prev=row;
    }
  }
  // Project a little mineral staining and fine crazing onto the bone itself.
  const faceTriangles=[];
  for(let k=0;k<bone.idx.length;k+=3){
    const a=get(bone.idx[k]),b=get(bone.idx[k+1]),c=get(bone.idx[k+2]);
    if(Math.max(a.z,b.z,c.z)<5)continue;
    const det=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);
    if(Math.abs(det)>.00001)faceTriangles.push([a,b,c,det]);
  }
  function under(x,y){
    let best=-1e3;
    for(const [a,b,c,det] of faceTriangles){
      const u=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/det;
      const t=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/det;
      if(u>=-.0001&&t>=-.0001&&u+t<=1.0001)best=Math.max(best,a.z*u+b.z*t+c.z*(1-u-t));
    }
    return v(x,y,best+.03);
  }
  function craze(path,c=0x745438){
    let pre;
    for(const [x,y,width] of path){
      const p=[vert(bone,under(x-width,y),c),vert(bone,under(x+width,y),c)];
      if(pre)join(bone,pre,p,true,false);pre=p;
    }
  }
  craze([[-2.87,10.98,.087],[-2.46,11.52,.073],[-2.71,11.97,.053],[-2.14,12.27,.06],[-1.53,12.93,.032],[-1.78,13.36,.01]]);
  craze([[-2.46,11.52,.041],[-1.88,11.77,.029],[-1.47,11.63,.016],[-1.01,11.84,.005]]);
  craze([[4.17,5.92,.064],[4.05,5.51,.05],[3.58,5.15,.026],[3.93,4.66,.005]]);
  craze([[1.87,1.72,.048],[1.65,2.25,.031],[1.83,2.67,.004]]);
  for(const [x,y,R] of [[-4.93,12.52,.14],[-4.58,12.22,.09],[-4.36,12.62,.057],[.29,12.11,.094],[-3.42,4.6,.091],[-3.02,4.21,.053],[2.66,3.42,.077]]){
    const loop=[];
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      loop.push(vert(bone,under(x+Math.cos(a)*R,y+Math.sin(a)*R*.79),0xa17c4e));
    }
    for(let j=1;j<4;j++)tri(bone,loop[0],loop[j],loop[j+1]);
  }

  const teal=0x144746,jade=0x317f54,lime=0x94ba46;
  const vine=(path,radii,c0=teal,c1=jade,w0=0,w1=0,n=7)=>twig(root,path,radii,c0,c1,w0,w1,n,Math.ceil((path.length-1)*2.65));
  // The thick haustorium emerges from the right orbit and coils across the brow.
  const crown=[-5.27,17.97,4.81], flower=[-5.18,21.63,5.28];
  vine([[4.09,8.36,4.79],[3.48,8,7.14],[3.17,8.48,9.64],[3.65,10.09,9.93],[3.74,11.56,9.07],[2.57,12.57,9.12],[.31,13.44,9.09],[-2.51,14.46,8.31],[-4.53,15.86,6.16],crown],[.65,.83,.76,.63,.58,.55,.65,.69,.63,.51],0x224037,0x29775a);
  vine([crown,[-5.63,19.54,4.91],flower],[.61,.46,.31],jade,teal,0,.29);
  vine([[4.88,8.15,5.54],[5.07,7.55,8.25],[5.52,6.45,9.13],[6.53,5.42,8.49],[6.39,4.26,7.36],[5.69,2.89,5.92],[5.12,1.12,4.11],[4.8,.69,1.74],[3.27,.72,.01],[.43,1.37,-.01]],[.58,.74,.60,.54,.67,.71,.73,.62,.57,.55],teal,0x3c5235);
  vine([[6.49,5.47,8.26],[7.78,6.03,6.14],[8.09,7.91,3.17],[7.83,9.46,.08],[7.1,10.57,-4.24],[4.14,12.46,-8.11],[1.67,14.34,-8.24],[-1.69,16.75,-6.44],[-4.29,17.7,-3.23],[-5.1,17.78,.53],crown],[.44,.53,.62,.64,.49,.54,.49,.39,.44,.5,.48],0x336345,0x268053);
  vine([[-4.92,16.26,5.16],[-6.94,15.13,3.24],[-8.46,12.11,.71],[-7.97,9.23,-1.85],[-6.9,7.56,-4.36],[-3.84,6.38,-8.16],[1.14,4.38,-8.71],[3.9,2.89,-6.13],[3.8,1.57,-3.56],[2.13,.67,-3.53],[.42,.59,-2.25],[-.74,1.68,-1.29]],[.53,.63,.71,.65,.54,.74,.62,.67,.61,.67,.59,.47],0x285f47,0x394124);
  vine([[-7.87,10.74,1.53],[-7.83,8.18,4.68],[-7.19,6.78,7.33],[-6.26,5.56,8.38],[-6.14,3.91,7.46],[-5.56,2.16,4.97],[-4.59,.67,2.56],[-3.26,.54,.05],[-1.01,.64,-2.09],[.86,.93,-2.32]],[.46,.48,.56,.5,.58,.72,.61,.57,.61,.36],teal,0x43512a);
  vine([[-5.62,2.27,5.07],[-5.17,.72,5.97],[-6.11,.45,7.12],[-7.77,.35,6.22],[-8.68,.17,6.39],[-8.71,.06,7.15]],[.41,.49,.39,.27,.13,.025],0x275346,0x748736);
  vine([[5.22,.92,4.35],[5.69,.46,5.19],[7.82,.37,5.62],[9.25,.25,4.91],[9.34,.08,3.9]],[.47,.44,.34,.2,.04],teal,0x92a338);
  vine([[.72,13.31,9.09],[2.43,13.84,8.64],[4.74,13.37,7.27],[6.76,12.84,5.25],[8.04,13.23,3.35],[8.87,14.75,2.97]],[.28,.27,.39,.54,.42,.33],0x48763d,jade);
  const side=[8.87,14.75,2.97],small=[10.36,16.54,4.37];
  vine([side,[9.53,16,3.45],small],[.36,.27,.18],jade,teal,0,.31);
  vine([[7.83,9.45,.1],[8.96,10.53,1.5],[10.61,10.49,2.17],[11.44,9.43,2.94],[10.72,8.57,3.19],[9.89,8.87,3.27],[10.14,9.44,3.37]],[.33,.31,.25,.16,.11,.089,.024],0x1b664b,lime,0,.86,6);
  vine([[-5.22,17.7,.38],[-3.42,18.49,-.56],[-.6,19.48,-1.06],[1.38,20.53,-.34],[1.81,22.42,.76],[.65,23.49,.83],[-.29,22.93,1.03],[.16,22.17,1.18],[.68,22.41,1.31]],[.49,.51,.46,.37,.25,.189,.118,.085,.024],teal,lime,0,.83,6);
  vine([[4.99,7.55,8.23],[4.7,8.24,8.65],[5.24,9.11,8.43],[5.55,9.43,8.26]],[.23,.25,.17,.039],0x417339,lime,0,.29,6);
  vine([[-3.41,6.09,-8.23],[-1.94,4.45,-8.39],[-2.41,2.62,-6.71],[-2.48,1.29,-4.92],[-1.51,.64,-3.3],[-.07,.69,-1.86]],[.39,.58,.68,.74,.68,.55],0x29704f,0x4a4520);
  vine([[2.88,9.02,9.61],[2.98,10.43,10.33],[3.46,11.84,9.71],[2.59,12.61,9.64],[.34,13.97,9.24],[-1.01,14.68,8.24],[-1.26,15.66,7.61],[-.31,16.21,6.97],[.23,15.62,7.31],[-.28,15.34,7.62]],[.175,.199,.155,.17,.205,.177,.123,.092,.071,.016],0x266844,lime,0,.31,5);
  vine([[6.33,4.43,7.31],[6.82,5.62,8.73],[6.24,6.36,8.92],[5.68,6.83,9.44],[5.32,7.44,8.55]],[.18,.154,.142,.138,.03],0x366443,lime,0,.15,5);
  vine([[-6.49,5.72,8.15],[-5.72,4.64,8.37],[-4.83,4.03,8.89],[-4.17,3.03,9.13],[-4.4,2.31,8.82],[-5.42,2.01,7.32],[-6.12,2.38,6.01]],[.26,.25,.19,.17,.097,.081,.028],0x2a6245,lime,0,.04,5);
  // The root-star bears waxy, clasping leaves and small golden sori.
  const greens=[[0x103f42,0x26765d,0x83ad43],[0x113344,0x166664,0x55a86a],[0x164234,0x388d4a,0xb3c744],[0x163643,0x205e62,0x56a271]];
  function leaf(start,end,W,id,curve=.12,face=[.27,.54,1],w0=0){
    const p=V(start),q=V(end),d=q.clone().sub(p),L=d.length(),axis=d.clone().normalize();
    const side=V(face).cross(axis).normalize(),n=axis.clone().cross(side).normalize();
    const [base,mid,tip]=greens[id];
    const bend=r(.12,.25)*L;
    const N=L>4.6?8:6;
    let previous;
    for(let i=0;i<=N;i++){
      const t=i/N, bulge=Math.sin(t*PI);
      const width=W*bulge**.76*(1.12-.32*t)*(i%2===0?1:.91);
      const center=p.clone().addScaledVector(d,t).addScaledVector(n,bend*bulge*(1.2-.47*t)).addScaledVector(side,L*curve*bulge);
      const row=[];
      for(const a of [-1,-.58,-.065,0,.065,.58,1]){
        if((i===0||i===N)&&row.length){row.push(row[0]);continue;}
        const mag=Math.abs(a);
        const off=width*((mag===0?.125:mag===1?.099:-.082)+.19*a*(2*t-1));
        const pos=center.clone().addScaledVector(side,a*width).addScaledVector(n,off);
        const baseCol=t<.49?mix(base,mid,t/.49):mix(mid,tip,((t-.49)/.51)**1.8);
        const c=mag===0?mix(baseCol,0xc4d747,.29+.24*t):color(baseCol,(a>0?.80:.96)*(mag===1?1.16:1)*(i%2?.94:1.02));
        row.push(vert(green,pos,c,w0+(.97-w0)*t**1.43,(a+1)/2,t));
      }
      if(previous)join(green,previous,row,true,false);
      if(L>3.2 && i>1 && i<N-1 && i%2===0){
        const locate=j=>v(...green.p.slice(j*3,j*3+3)).multiplyScalar(100);
        for(const s of [-1,1]){
          const a=previous[3+s],b=previous[3+2*s],c=row[3+s],e=row[3+2*s];
          const lift=(p,k,w)=>vert(green,p.addScaledVector(n,.009),mix(mid,tip,k),w);
          const start=locate(a),end=locate(e);
          const midPoint=s===1?start.clone().lerp(end,.5):locate(b).lerp(locate(c),.5);
          const stem=lift(start,.39,green.w[a]),W=.005*L;
          const l=lift(midPoint.clone().addScaledVector(axis,W),.24,(green.w[a]+green.w[e])*.5);
          const h=lift(midPoint.clone().addScaledVector(axis,-W),.24,(green.w[a]+green.w[e])*.5);
          const tipIndex=lift(end,.09,green.w[e]);
          quad(green,stem,l,tipIndex,h,s>0);
        }
      }
      previous=row;
    }
  }
  const lower=[-6.15,4.11,7.43],right=[6.08,3.58,6.68];
  leaf(crown,[-12.89,19.66,4.32],2.24,0,-.156);
  leaf(crown,[-11.3,14.24,6.11],1.69,1,.18);
  leaf(crown,[-8.87,24.48,2.33],1.76,1,.10);
  leaf(crown,[-3.58,26.09,.27],1.56,2,-.145);
  leaf(crown,[.59,20.92,3.71],1.98,0,.057);
  leaf(crown,[-.31,16.31,7.34],1.44,2,.084);
  leaf(crown,[-7.08,12.42,6.64],1.21,0,-.128);
  leaf([-4.89,17.63,-2.04],[-10.84,17.61,-5.74],2.07,2,-.178,[0,1,-1]);
  leaf([-4.89,17.63,-2.04],[-4.11,21.93,-6.15],1.47,0,.17,[0,.8,-1]);
  leaf([-1.33,16.48,-6.18],[2.83,14.75,-10.28],1.86,1,.06,[.32,1,-1]);
  leaf([2.53,13.99,-8.06],[6.64,9.23,-9.91],1.55,0,-.1,[.32,.45,-1]);
  leaf([2.53,13.99,-8.06],[-.3,10.52,-10.33],1.34,2,.12,[.32,.45,-1]);
  leaf(side,[14.13,12.66,3.01],1.47,0,.16,[.62,.58,1]);
  leaf(side,[11.43,20.84,.28],1.61,1,.16,[.62,.58,1]);
  leaf(side,[5.2,19.67,2.42],1.65,2,-.05,[.62,.58,1]);
  leaf(side,[8.84,10.92,6.31],1.28,1,.19,[.62,.58,1]);
  leaf([4.63,13.45,7.37],[6.58,16.27,6.37],1.18,1,.11);
  leaf([4.63,13.45,7.37],[7.57,12.04,7.74],.923,2,.18);
  leaf([.39,13.42,9.05],[-.87,15.48,8.62],.86,1,-.16);
  leaf([.39,13.42,9.05],[-.62,11.44,10.39],.81,2,.21);
  leaf(lower,[-11.98,5.86,8.48],1.56,3,-.17);
  leaf(lower,[-11.05,1.87,9.69],1.65,0,.135);
  leaf(lower,[-6.37,.59,10.5],1.32,2,-.14);
  leaf(lower,[-9.93,8.03,6.63],1.03,2,-.033);
  leaf(right,[12.13,4.33,7.27],1.67,0,.154);
  leaf(right,[9.67,.58,9.14],1.45,2,.06);
  leaf(right,[4.46,.75,8.94],.79,1,-.04);
  leaf([4.98,7.72,8.47],[5.66,9.31,8.55],.55,0,.08,[0,.42,1],.075);
  leaf([4.99,7.76,8.38],[3.77,7.1,9.37],.48,2,.14,[0,.42,1],.075);
  for(const [x,y,z,R] of [[4.69,8.69,8.74,.46],[5.31,8.14,8.29,.28],[4.39,7.96,8.75,.23]]){
    ball(gold,[x,y,z],[R,.97*R,R],0xff9727,.23,8,4);
  }
  // Five recurved tepals, each with a dark nectary stripe and a pale rolled lip.
  function bloom(center,normal,R,turn,w0){
    const o=V(center),N=V(normal).normalize();
    const e=up.clone().cross(N).normalize(),f=N.clone().cross(e).normalize();
    const at=(a,b,h)=>o.clone().addScaledVector(e,a*R).addScaledVector(f,b*R).addScaledVector(N,h*R);
    const profile=[[.016,.02,-.092],[.18,.141,.02],[.31,.193,.15],[.46,.25,.325],[.65,.351,.396],[.84,.25,.336],[.973,.115,.152],[1.05,0,.024]];
    const hues=[0x410e34,0x640834,0x8c123b,0xb81342,0xe42344,0xeb4341,0xff7d50,0xffba72];
    for(let i=0;i<5;i++){
      const a=turn+TAU*i/5, bend=r(-.14,.16), length=r(.92,1.077);
      let pre;
      for(let j=0;j<profile.length;j++){
        const [l,d,h]=profile[j],t=j/(profile.length-1);
        const row=[];
        const theta=a+t*bend+.15*Math.sin(t*PI);
        for(const m of [-1,-.81,-.18,0,.18,.81,1]){
          if(d===0&&row.length){row.push(row[0]);continue;}
          const x=l*length, y=d*m;
          const z=h+d*(.28*Math.abs(m)**2+.14*m+(m===0?.105:0));
          const c=Math.abs(m)===1?mix(hues[j],0xff9360,.18+t*.15):m===0?mix(hues[j],j<4?0x550e31:0xffca6c,.49):color(hues[j],m<0?1.04:.93);
          row.push(vert(orchid,at(x*Math.cos(theta)-y*Math.sin(theta),x*Math.sin(theta)+y*Math.cos(theta),z),c,w0+(.968-w0)*t**1.35,m*.5+.5,t));
        }
        if(pre)join(orchid,pre,row,true,false);
        if(j===4||j===5){
          for(const s of [-1,1]){
            const m=row[3+s],p=row[3+2*s];
            const a=v(...orchid.p.slice(m*3,m*3+3)),b=v(...orchid.p.slice(p*3,p*3+3));
            const spot=a.lerp(b,s<0?.59:.46).multiplyScalar(100).addScaledVector(N,.005);
            const d=R*(j===4?.033:.019);
            ball(gold,spot,[d,d,.83*d],0xffb636,orchid.w[m],5,3);
          }
        }
        pre=row;
      }
    }
    ball(orchid,o,[R*.241,R*.233,R*.257],0x70112c,w0,10,6);
    for(let i=0;i<6;i++){
      const a=i*TAU/6+turn;
      const x=Math.cos(a),y=Math.sin(a),h=.48+.067*Math.sin(a*3+.3);
      const bud=at(x*.267,y*.267,h);
      twig(orchid,[at(.072*x,.072*y,0),at(.113*x,.113*y,.27),bud],[R*.037,R*.023,R*.017],0xf5792b,0xffce42,w0,w0+.39,4,4);
      ball(gold,bud,[R*.065,R*.084,R*.074],0xffb01e,w0+.39,6,4);
    }
    ball(gold,at(0,0,.254),[R*.146,R*.15,R*.139],0xfaa219,w0+.24,8,5);
  }
  bloom(flower,[.21,.36,1],4.78,.18,.29);
  bloom(small,[.71,.39,.81],2.97,-.435,.31);
  function bud(path,size){
    vine(path,[size*.27,size*.213,size*.126],0x1f6246,0x43854e,0,.48,6);
    const end=V(path.at(-1)),axis=end.clone().sub(V(path.at(-2))).normalize();
    const bot=end.clone().addScaledVector(axis,-.37*size),tip=end.clone().addScaledVector(axis,1.53*size);
    twig(orchid,[bot,end,end.clone().addScaledVector(axis,.74*size),tip],[.206*size,.64*size,.543*size,.021*size],0x901233,0xf75339,.48,.77,8,7);
    const lateral=axis.clone().cross(front).normalize();
    for(const s of [-1,1]){
      const q=end.clone().addScaledVector(lateral,s*.68*size).addScaledVector(axis,.68*size);
      leaf(bot,q,.295*size,2,.141*s,[.27,.5,1],.48);
    }
  }
  bud([[-6.92,15.02,3.26],[-9.78,15.94,4.01],[-11.86,16.83,5.23]],1.267);
  bud([[6.1,3.57,6.58],[8.09,4.56,6.57],[9.42,5.56,7.47]],1.086);
  bud([[-6.21,4.26,7.53],[-7.31,5.18,8.78],[-7.48,6.49,9.12]],.769);
  leaf([-3.49,6.19,-8.13],[-7.81,5.42,-8.66],1.46,1,-.16,[0,.28,-1]);
  leaf([-3.49,6.19,-8.13],[-5.18,2.19,-9.48],1.22,2,-.114,[0,.28,-1]);
  leaf([-3.49,6.19,-8.13],[-1.57,2.28,-10.07],1.19,0,.11,[0,.28,-1]);
  leaf([-.48,14.36,8.83],[.56,16.04,8.56],.49,2,-.24,[.21,.36,1],.18);
  return finish();
}
