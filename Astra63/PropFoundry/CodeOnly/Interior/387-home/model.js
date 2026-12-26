import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 짚 깔린 침대. Single farmhouse bed, foot towards +Z, four feet on y=0.
export const view=[1.12,.908,.849];

export function createProp(){
  const root=new THREE.Group();root.name='짚 깔린 침대';
  const {PI,sin,cos,min,max,pow,abs}=Math, TAU=2*PI;
  const V=(...p)=>new THREE.Vector3(...p);
  const C=c=>c.isColor?c.clone():new THREE.Color(c);
  const shade=(c,f)=>C(c).multiplyScalar(f);
  const lerp=(a,b,t)=>C(a).lerp(C(b),min(1,max(0,t)));
  const sgnPower=(x,p)=>Math.sign(x)*pow(abs(x),p);
  let seed=387006;
  const rand=(lo,hi)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return lo+(hi-lo)*seed/4294967296;
  };
  const choose=list=>list[Math.floor(rand(0,list.length))];

  function paint(name,w,h,fn){
    const surface=document.createElement('canvas');
    surface.width=w;surface.height=h;
    fn(surface.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(surface);
    tex.name=name;tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;
    return tex;
  }
  const oakMap=paint('Split chestnut grain',1024,256,(g,w,h)=>{
    g.fillStyle='#e8ddcf';g.fillRect(0,0,w,h);
    for(let i=0;i<150;i++){
      const y=rand(-4,h+5),x=rand(-210,877),len=rand(116,845);
      g.beginPath();
      for(let j=0;j<=54;j++){
        const u=x+len*j/54;
        const deviation=sin(u*.012+y*.076)*3.6+1.57*sin(u*.031+y*.025);
        const knot=17*Math.sign(y-129)*Math.exp(-(((u-584)/79)**2+((y-129)/28)**2));
        g.lineTo(u,y+deviation+knot);
      }
      g.lineWidth=rand(.64,4.6);
      g.strokeStyle=i%3?'rgba(78,44,20,'+rand(.067,.216)+')':'rgba(255,241,207,.45)';
      g.stroke();
    }
    for(let i=4;i>0;i--){
      g.fillStyle=i%2?'#926849':'#cfab86';
      g.beginPath();g.ellipse(583,129,12*i,4.6*i,-.054,0,TAU);g.fill();
    }
    for(let i=0;i<26;i++){
      const x=rand(-40,w),y=rand(0,h);
      g.beginPath();g.moveTo(x,y);g.lineTo(x+rand(28,162),y+rand(-3,4));g.lineTo(x+22,y+3);
      g.fillStyle='rgba(65,29,12,.4)';g.fill();
    }
  });
  const strawMap=paint('Layered hand drawn rye straw',512,1024,(g,w,h)=>{
    g.fillStyle='#b77a25';g.fillRect(0,0,w,h);
    for(let i=0;i<2110;i++){
      const x=rand(-30,w+30),y=rand(-200,h),d=rand(-58,53),k=rand(37,196);
      const a=rand(2.1,8),q=rand(-12,12);
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+d*.39+q,y+k*.45,x+d,y+k);
      g.lineWidth=a+1;g.strokeStyle='#946027';g.stroke();
      g.lineWidth=a;g.strokeStyle=choose(['#ffd677','#d59735','#efad3a','#ffda70','#d5952f','#edb253','#fbc666']);
      g.stroke();g.lineWidth=.9;g.strokeStyle='rgba(255,234,156,.6)';g.stroke();
    }
  });
  function weave(g,w,h){
    for(let y=0;y<h;y+=4){
      g.fillStyle='rgba(22,12,6,.077)';g.fillRect(0,y,w,1);
      g.fillStyle='rgba(255,244,211,.106)';g.fillRect(0,y+2,w,1);
    }
    for(let x=0;x<w;x+=4){
      g.fillStyle='rgba(46,15,2,.075)';g.fillRect(x,0,1,h);
    }
    for(let i=0;i<530;i++){
      g.fillStyle='rgba(255,253,231,.112)';g.fillRect(rand(0,w),rand(0,h),rand(4,17),1.6);
    }
  }
  const linenMap=paint('Unbleached ticking and faded blue selvedge',512,256,(g,w,h)=>{
    g.fillStyle='#fff2ce';g.fillRect(0,0,w,h);
    for(const s of [-1,1]){
      for(const [x,l] of [[163,3],[170,9],[184,2],[196,4]]){
        g.fillStyle=x===196?'#c7874c':'#568688';g.fillRect(w/2+s*x-l*.5,0,l,h);
      }
    }
    weave(g,w,h);
  });
  const woolMap=paint('Teal wool and woven ochre borders',1024,512,(g,w,h)=>{
    g.fillStyle='#24676b';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=47){
      g.fillStyle='#2b7171';g.fillRect(0,y,w,19);
    }
    for(const s of [1,-1]){
      for(const [p,d,c] of [[172,5,'#e9aa55'],[192,15,'#e8cf8e'],[210,5,'#81ae96'],[227,14,'#103e4d']]){
        g.fillStyle=c;g.fillRect(0,h/2+s*p-d*.5,w,d);
      }
      for(const [p,d,c] of [[342,3,'#96ae88'],[355,5,'#8aaf97'],[371,16,'#efa649'],[397,28,'#e5c38c'],
        [426,6,'#b7843c'],[440,5,'#8ca582']]){
        g.fillStyle=c;g.fillRect(w/2+s*p-d*.5,0,d,h);
      }
    }
    weave(g,w,h);
  });

  const batches=[];
  function finish(name,props={}){
    const mat=new THREE.MeshStandardMaterial({name,roughness:.821,vertexColors:true,...props});
    const obj={mat,p:[],uv:[],n:[],c:[],idx:[]};batches.push(obj);return obj;
  }
  const chestnut=finish('Planed chestnut with oiled edges',{map:oakMap});
  const nails=finish('Forged iron nail heads',{metalness:.63,roughness:.39});
  const straw=finish('Loose rye straw mattress',{map:strawMap,color:0xe5e1d2});
  const blades=finish('Individual dried stalks and ripe ears',{side:THREE.DoubleSide,color:0xebdfcc});
  const pillow=finish('Washed flax pillow tick',{map:linenMap,color:0xeadfc9});
  const thread=finish('Unbleached linen stitching and fringe');
  const wool=finish('Thick folded wool throw',{map:woolMap,side:THREE.DoubleSide,roughness:.98});

  function append(b,p,n,c,u,v){
    b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v);
  }
  function grid(b,m,n,fn,flip=false,closed=false){
    const base=b.p.length/3;
    const rows=[];
    for(let i=0;i<=m;i++){
      const r=[];for(let j=0;j<=n;j++)r.push(fn(j/n,i/m,i,j));rows.push(r);
    }
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const dx=rows[i][j===n?(closed?1:n):j+1][0].clone().sub(rows[i][j===0?(closed?n-1:0):j-1][0]);
      const dy=rows[min(i+1,m)][j][0].clone().sub(rows[max(0,i-1)][j][0]);
      const normal=V().crossVectors(dx,dy).normalize();
      if(flip)normal.negate();
      const [p,c,u=j/n,v=i/m]=rows[i][j];append(b,p,normal,c,u,v);
      if(i<m&&j<n){
        const a=base+i*(n+1)+j,bx=a+1,d=bx+n,e=d+1;
        if(flip)b.idx.push(a,d,bx,bx,d,e);else b.idx.push(a,bx,d,bx,e,d);
      }
    }
  }
  function primitive(b,geo,paint){
    const {normal,position}=geo.attributes;
    const base=b.p.length/3;
    for(let i=0;i<position.count;i++){
      const n=V().fromBufferAttribute(normal,i),p=V().fromBufferAttribute(position,i);
      const [c,u=0,v=0]=paint(p,n);
      append(b,p,n,c,u,v);
      if(!geo.index)b.idx.push(base+i);
    }
    if(geo.index)for(const index of geo.index.array)b.idx.push(base+index);
    geo.dispose();
  }
  function plank(x,y,z,w,h,d,r,col){
    const geo=new RoundedBoxGeometry(w,h,d,1,r);
    geo.translate(x,y,z);
    const start=rand(0,.81),v0=rand(0,.8);
    primitive(chestnut,geo,(p,n)=>{
      const u=w>d?p.x:p.z;
      const edge=1-max(abs(n.x),abs(n.y),abs(n.z));
      const c=shade(col,.906+.26*(p.y-y)/h+edge*.52+.042*sin(9*u));
      return [c,start+.766*u,v0+2.241*(p.y-y)+(w>d?p.z-z:p.x-x)];
    });
  }
  function nail(x,y,z,across,r=.013){
    const geo=new THREE.CylinderGeometry(r*.77,r,.009,8,1);
    if(across)geo.rotateZ(-Math.sign(x)*PI*.5);else geo.rotateX(Math.sign(z)*PI*.5);
    geo.translate(x,y,z);
    primitive(nails,geo,(p,n)=>[shade(0x606056,.74+.43*n.y+.22*abs(across?n.x:n.z))]);
  }
  function pipe(points,r,c,sides=6){
    let prev=V(0,1,0);
    const frames=points.map((pt,i)=>{
      const axis=points[min(i+1,points.length-1)].clone().sub(points[max(0,i-1)]).normalize();
      if(abs(axis.dot(prev))>.965)prev=V(0,0,1);
      const side=V().crossVectors(axis,prev).normalize();
      prev=V().crossVectors(side,axis).normalize();
      return [side,prev];
    });
    grid(thread,points.length-1,sides,(u,v,i)=>{
      const [side,up]=frames[i],a=TAU*u;
      const rad=typeof r==='function'?r(v):r;
      return [points[i].clone().addScaledVector(side,rad*sin(a)).addScaledVector(up,rad*cos(a)),shade(c,.891+.089*cos(a))];
    },false,true);
  }

  // Four hand-chamfered posts carry long tenoned side rails. Leaving a
  // little daylight between the bed slats makes the underside usable too.
  function post(x,z,height){
    const foot=.059,top=height,off=rand(0,1);
    const ring=[[0,.0001,.63],[0,foot-.009,.68],[.014,foot,.8],[.087,.056,.81],
      [.174,.059,.932],[.205,.064,1],[.369,.064,1],[top-.083,.062,.981],
      [top-.055,.063,.865],[top-.049,.058,.69],[top-.042,.066,1.054],
      [top-.021,.066,1],[top,.045,1.19],[top,.0001,.95]];
    const corners=[[-.75,1],[.75,1],[1,.75],[1,-.75],[.75,-1],[-.75,-1],[-1,-.75],[-1,.75]];
    for(let j=0;j<8;j++){
      grid(chestnut,ring.length-1,1,(u,v,i)=>{
        const [y,r,f]=ring[i],[dx,dz]=corners[(j+u)%8];
        return [V(x+dx*r,y,z+dz*r),shade(0x965b32,f*(j%2?1.135:1)),off+y,off+(.5*dx+.34*dz)*.515];
      });
    }
    for(const y of [.249,.335]){
      nail(x+Math.sign(x)*.064,y,z,true);
      nail(x,y,z+Math.sign(z)*.064,false);
    }
    if(z<0)for(const y of [.574,.736])nail(x,y,z-.064,false);
  }
  for(const x of [-.475,.475]){
    for(const z of [-.975,.975])post(x,z,z<0?.879:.536);
    plank(x,.277,0,.074,.152,1.87,.013,0x935a31);
    plank(x,.352,0,.08,.028,1.86,.006,0xb47741);
    plank(x*.904,.217,0,.064,.058,1.87,.006,0x60361f);
    for(const z of [-.816,-.328,.221,.813])nail(x+Math.sign(x)*.037,.248,z,true,.011);
  }
  for(const z of [-.975,.975]){
    plank(0,.277,z,.844,.151,.077,.012,0x955d32);
    plank(0,.381,z,.835,.076,.083,.011,0xb2773c);
  }
  for(let i=0;i<10;i++)plank(0,.252,-.86+i*.191,.885,.037,.149,.006,choose([0x84522d,0x88552c,0x754629]));
  plank(0,.476,-.975,.839,.116,.065,.009,0x7e4828);
  plank(0,.603,-.975,.839,.123,.067,.011,0x986239);
  const crest=[[-.033,.004,.7],[.032,.004,.82],[.042,.022,.98],[.042,.97,1],
    [.031,1,1.16],[-.03,1,1.13],[-.042,.97,1],[-.042,.024,.827],[-.033,.004,.7]];
  for(let j=0;j<8;j++)grid(chestnut,1,24,(u,v)=>{
    const [z,k,f]=crest[j+v],x=(u-.5)*.835;
    const y=.667+k*(.104+.079*sin(u*PI)**2);
    return [V(x,y,-.975+z),shade(0xa86c38,f*(.874+.209*k)),.2+u*.64,k*.56+z];
  });
  // The bedding is tucked under the rails at the edges. The hand
  // spread upper surface is higher in the middle of each loose bundle.
  const level=(x,z)=>.503+.012*sin(11*x+3*z)+.008*sin(17*z-5*x)+.006*cos(49*x+5*z)
    -.065*(pow(x/.465,6)+pow(z/.937,10));
  grid(straw,48,38,(u,v)=>{
    const x=.926*(u-.5),z=.936-v*1.872;
    const col=shade(0xffedbc,.967+.083*cos(29*x+3*z)+.044*sin(11*z));
    return [V(x,level(x,z),z),col,u,v];
  });
  for(const s of [-1,1]){
    grid(straw,5,54,(u,v)=>{
      const z=.936-1.872*u,x=s*(.444+.019*v+.021*sin(v*PI));
      const y=.270+v*(level(.463*s,z)-.27);
      return [V(x,y,z),lerp(0x622b0d,0xffe7a2,v),u*3,v*.5];
    },s<0);
    grid(straw,4,24,(u,v)=>{
      const x=.926*(u-.5),z=s*(.922+.014*v+.019*sin(v*PI));
      const y=.270+v*(level(x,.936*s)-.27);
      return [V(x,y,z),lerp(0x76411a,0xffe8a9,v),u,v*.395];
    },s<0);
  }
  grid(straw,1,1,(u,v)=>[V((u-.5)*.89,.27,(v-.5)*1.855),C(0x824019)]);

  const stalkPalette=[0xf4bb47,0xd89934,0xffdf83,0xf1c660,0xc08330,0xe6a843,0xe7bc56];
  function stalk(path,width,col,tip=.16){
    const delta=path[path.length-1].clone().sub(path[0]);
    const side=V(-delta.z,0,delta.x).normalize();
    grid(blades,path.length-1,2,(u,v,i)=>{
      const w=width*(1-(1-tip)*v*v);
      const p=path[i].clone().addScaledVector(side,(u-.5)*w);
      if(u===.5)p.y+=w*.183;
      return [p,shade(col,(u===.5?1.132:.887)*(.73+.40*v))];
    });
  }
  for(let j=0;j<163;j++){
    const x=rand(-.396,.394),z=rand(-.458,.342),dx=rand(-.108,.111),dz=rand(.059,.337)*(j%2?1:-1);
    const rise=rand(.002,.021),path=[];
    for(let i=0;i<=4;i++){
      const u=i*.25;
      const X=max(-.452,min(.452,x+u*dx+sin(u*PI)*.009));
      const Z=z+dz*u;
      path.push(V(X,level(X,Z)+sin(PI*u)*rise+.002,Z));
    }
    stalk(path,rand(.004,.014),choose(stalkPalette));
    if(j%18===6){
      const [a,b]=[path[2],path[4]];
      const axis=b.clone().sub(a).normalize(),perp=V(-axis.z,0,axis.x).normalize();
      for(let k=0;k<7;k++){
        const A=a.clone().lerp(b,k/9);
        A.y+=.003;
        const B=A.clone().addScaledVector(axis,.016).addScaledVector(perp,.006*(k%2?1:-1));
        B.y+=.005;
        const D=B.clone().addScaledVector(axis,.025).addScaledVector(perp,.005*(k%2?1:-1));
        stalk([A,B,D],.012,0xffdf78,.034);
      }
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<89;j++){
      const z=rand(-.827,.826);
      if(z>.292&&z<.846)continue;
      const dz=max(-.888-z,min(.286-z,rand(-.157,.167))),len=rand(.025,.108);
      const y=rand(.398,.445),h=rand(.012,.124);
      const path=[
        V(.325*s,level(.325*s,z)-.004,z),
        V(.416*s,level(.416*s,z+dz*.34)+rand(.001,.014),z+dz*.34),
        V(.469*s,y+.012,z+dz*.578),
        V((.492+len*.421)*s,y-.018,z+dz*.824),
        V((.504+len)*s,y-h,z+dz)
      ];
      stalk(path,rand(.005,.014),choose(stalkPalette));
    }
    for(let j=0;j<43;j++){
      const z=rand(-.881,.169);
      const y=rand(.368,.419);
      const path=[V(.448*s,y-.021,z),V(.477*s,y,z+.019),V(.494*s,y-.007,z+rand(.041,.119))];
      stalk(path,rand(.006,.017),choose(stalkPalette),.45);
    }
    if(s>0)for(let i=0;i<39;i++){
      const x=rand(-.351,.351),dx=rand(-.061,.061),y=rand(.445,.47);
      const path=[V(x,level(x,s*.837),.837*s),V(x+dx*.4,y,.913*s),
        V(x+dx*.71,y-.009,.989*s),V(x+dx,y-rand(.011,.066),s*rand(1.016,1.076))];
      stalk(path,rand(.007,.014),choose(stalkPalette));
    }
  }

  // Pinched linen corners, a rolled seam and a sunken centre. The ticking
  // stripes use planar cloth coordinates rather than following the rings.
  const profile=[[.002,-.92],[.316,-.85],[.646,-.77],[.828,-.59],[.922,-.338],[.974,-.114],
    [1,0],[.977,.112],[.936,.381],[.879,.656],[.733,.861],[.545,.996],[.32,.988],[.11,.914],[.001,.894]];
  const pillowPoint=(u,r,f)=>{
    const a=u*TAU,q=sgnPower(sin(a),.465),t=sgnPower(cos(a),.473);
    const corner=pow(abs(q*t),2.51);
    const x=q*r*(.375+.037*corner),z=t*r*(.206+.047*corner);
    const crease=(.0047*sin(19*a)+.0049*sin(14*a+1)+.0026*sin(33*a))*pow(r,3.1);
    const rise=.556+.119*f*(1-.46*corner*pow(r,3))-.104*z+.012*sin(8*x+2*z)+crease;
    return V(x+.041*z-.012,rise,z-.651-.081*x);
  };
  grid(pillow,profile.length-1,48,(u,v,i)=>{
    const [r,f]=profile[i],p=pillowPoint(u,r,f);
    const d=.849+.133*f+.019*cos(u*TAU*12)*r;
    return [p,shade(0xfff6e0,d),.512+1.131*p.x,.5+(p.z+.651+.081*p.x)*1.82];
  },false,true);
  const seam=[];
  for(let j=0;j<=64;j++)seam.push(pillowPoint(j/64,1,.005));
  pipe(seam,.0056,0xc0945e);
  for(let i=0;i<34;i++){
    const a=i/34;
    pipe([pillowPoint(a,1.009,.053),pillowPoint(a+.011,1.018,.043)],.0019,0xffedb8,4);
  }
  // Wool hangs a little longer on the near side. Cross-section distances
  // are accumulated before mapping the warp so the selvedges stay straight.
  const drape=[
    [-.551,.269],[-.548,.315],[-.531,.402],[-.518,.456],[-.493,.495],[-.451,.517],
    [-.404,.528],[-.34,.531],[-.273,.532],[-.20,.533],[-.119,.534],[-.044,.534],
    [.032,.534],[.114,.534],[.20,.533],[.281,.536],[.344,.535],[.399,.529],
    [.452,.517],[.49,.498],[.516,.459],[.528,.406],[.535,.349],[.549,.279],[.555,.211]
  ];
  const dist=[0];
  for(let j=1;j<drape.length;j++){
    dist[j]=dist[j-1]+Math.hypot(drape[j][0]-drape[j-1][0],drape[j][1]-drape[j-1][1]);
  }
  function fabric(j,t,layer){
    const [x,y]=drape[j],a=dist[j],edge=min(1,max(0,(abs(x)-.38)/.167));
    const fold=.014*sin(16*t+a*6)+.007*cos(t*25-a*2)+.006*sin(a*22+t*5);
    const lump=.006*sin(a*15+t*3)+.007*cos(a*31-t*2);
    const X=x+Math.sign(x)*edge*(fold+layer);
    const Y=y+layer*(1-.537*edge)+(1-edge)*(fold*.33+lump)+edge*(.041*sin(5*t-.21)+.013*sin(13*t+1))*(.68-y);
    const Z=.836-.529*t+.011*sin(a*9)+.012*sin(4*a+t*2)+.038*x;
    return V(X,Y,Z);
  }
  grid(wool,24,drape.length-1,(u,v,i,j)=>{
    const p=fabric(j,v,0);
    const softness=.851+.12*cos(2*PI*.67*v)+.08*cos(23*v+u*7);
    return [p,shade(0xffffff,softness),dist[j]/dist.at(-1),v];
  });
  // Fold the leading hem back over the top and round its nose.
  const fold=[[.976,-.001],[1.003,.009],[1.015,.026],[.999,.043],[.972,.051],
    [.908,.049],[.849,.047],[.799,.043],[.744,.039],[.686,.032],[.634,.026],[.612,.018],[.611,.012]];
  grid(wool,fold.length-1,drape.length-1,(u,v,i,j)=>{
    const [t,h]=fold[i],p=fabric(j,t,h);
    p.z+=.009*sin(17*dist[j]+t)*v;
    return [p,shade(0xffffff,.82+.223*sin(PI*v)),dist[j]/dist.at(-1),.576+v*.422];
  },true);
  for(const edge of [0,drape.length-1]){
    const s=edge===0?-1:1;
    for(let i=0;i<21;i++){
      const t=.024+i*.0465;
      const p=fabric(edge,t,.001);
      const col=i%4===0?0xd9aa5f:i%4===3?0xf1dfae:0x286069;
      const vec=V(s*rand(-.005,.014),-rand(.038,.078),rand(-.01,.009));
      pipe([p,p.clone().addScaledVector(vec,.265),p.clone().addScaledVector(vec,.508),
        p.clone().add(vec).add(V(.004*s,.001,.003))],v=>.0064*(v>.61?1-.62*v:1.04),col,5);
    }
    const folded=fold.map(([t,h])=>fabric(edge,t,h));
    pipe(folded,.0046,0x477d76);
  }
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx);
    const mesh=new THREE.Mesh(g,b.mat);mesh.name=b.mat.name;root.add(mesh);
  }
  return root;
}
