import * as THREE from 'three';

export const view=[.29,.16,1];

// Quercus suber, a mature tree with the most recent cork harvest still visible.
// The root collar is the placement point. All dimensions below are in metres.
export function createProp(){
  const root=new THREE.Group();
  root.name='코르크참나무';
  const V=(...p)=>new THREE.Vector3(...p), C=c=>new THREE.Color(c);
  const {PI,sin,cos,sqrt,floor,abs,min,max,pow}=Math,tau=2*PI;
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n));
  let seed=5602514;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const ran=(a,b)=>a+(b-a)*random();
  const clamp=t=>min(1,max(0,t));
  const mix=(a,b,t)=>a+t*(b-a);
  const radial=a=>V(sin(a),0,cos(a));

  // A tiny hand-coloured repeat for the deep longitudinal fissures of cork.
  // The stripped wood has a much finer, smoother version of the same grain.
  function grain(exposed){
    const n=256,d=new Uint8Array(n*n*4);
    const cells=seq(15*5,(k)=>[(k%15+ran(.18,.82))/15,(floor(k/15)+ran(.13,.87))/5]);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=i/n,v=j/n;
      const x=u+.009*sin(tau*(v*2+u*5))+.0031*sin(tau*(u*3-v*9))+.0019*sin(tau*(v*17-u*11));
      const y=v+.025*sin(tau*(3*u-v))+.012*cos(u*tau*12+v*tau*5);
      let near=1e3,next=1e3;
      const a=floor(x*15),b=floor(y*5);
      for(let q=b-1;q<=b+1;q++)for(let p=a-1;p<=a+1;p++){
        const c=cells[(q+5)%5*15+(p+15)%15];
        const dx=(x-c[0]-floor(p/15))*15,dy=(y-c[1]-floor(q/5))*5;
        const h=dx*dx+dy*dy;
        if(h<near){next=near;near=h;}else if(h<next)next=h;
      }
      const dist=sqrt(next)-sqrt(near);
      const line=clamp(6*dist),edge=clamp(2.4*dist);
      const wash=sin(tau*(x*7+.5*sin(tau*2*v)))+sin(tau*(y+4*x));
      const streak=cos(tau*(x*34+v));
      const shade=exposed?225+wash*7+streak*4+ran(-4,4)-13*(1-line):
        104+122*line+32*(line-edge)+wash*8+streak*7+ran(-9,9);
      const k=(j*n+i)*4;
      d[k]=min(255,shade+5);d[k+1]=min(255,shade);d[k+2]=min(255,shade-5);d[k+3]=255;
    }
    const tex=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;
    return tex;
  }
  function finish(name,roughness,map=null,side=THREE.FrontSide){
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,map,side});
    m.name=name;return m;
  }
  // Clustered brush marks under the sculpted sprays suggest the many small
  // interior leaves. The lower edges of each dab are cooler and in shadow.
  function foliageWash(){
    const n=384,values=new Float32Array(n*n);
    const saved=seed;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      values[y*n+x]=180+12*sin(.089*x+.08*y)+11*cos(.052*x-.071*y)+8*sin(.14*x-.17*y);
    }
    function dab(x,y,a,l,w,hue,bend){
      const dx=sin(a),dy=cos(a);
      const cx=x+.5*l*dx,cy=y+.5*l*dy;
      const r=l*.63;
      for(let j=max(0,floor(cy-r));j<min(n,cy+r);j++){
        for(let i=max(0,floor(cx-r));i<min(n,cx+r);i++){
          const t=((i-x)*dx+(j-y)*dy)/l;
          if(t<=0||t>=1)continue;
          const q=((i-x)*dy-(j-y)*dx)/w-bend*t*t;
          const width=sin(t*PI)*.62+min(t,1-t)*.28+.25*sin(t*PI*3)**2;
          if(abs(q)>width)continue;
          const gain=clamp(8*(width-abs(q)));
          const tone=hue+25*t+8*(q>0?1:-1)+13*pow(t,3);
          values[j*n+i]=mix(values[j*n+i],tone,.83*gain);
        }
      }
    }
    for(let pass=0;pass<3;pass++){
      for(let k=0;k<[97,96,68][pass];k++){
        const x=ran(-15,n+15),y=ran(-15,n+15),a=ran(0,tau);
        const hue=ran(135,194)+pass*19,spread=ran(.66,1.37);
        for(let i=-2;i<=2;i++){
          const length=ran(24,48)*spread*(1-.095*pass);
          dab(x+i*1.9,y+i*1.9,a+i*.77+ran(-.35,.35),length,length*ran(.222,.421),
            hue+ran(-17,20),ran(-.65,.65));
        }
      }
    }
    seed=saved;
    const d=new Uint8Array(n*n*4);
    for(let i=0;i<values.length;i++){
      const a=values[i];
      d[i*4]=min(255,1.09*a-16);d[i*4+1]=min(255,.9*a+24);
      d[i*4+2]=min(255,.68*a+65);d[i*4+3]=255;
    }
    const tex=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;
    return tex;
  }
  const bark=finish('Old cork • silver ridges and umber fissures',.94,grain(false));
  const bole=finish('Stripped cork • burnished red ochre',.88,grain(true));
  const core=finish('Evergreen foliage • olive crown and cool recesses',.87,foliageWash());
  const leaf=finish('Cork oak leaves • waxy sunlit sprays',.76,null,THREE.DoubleSide);
  const wood=finish('Weathered branch cuts • dark cambium',.92);
  const bins=new Map();
  function bin(m){
    if(!bins.has(m))bins.set(m,{p:[],c:[],uv:[],w:[],f:[],seams:[]});
    return bins.get(m);
  }
  function point(b,p,c,w,u,v){
    const n=b.w.length;
    b.p.push(...p);b.c.push(...c);b.uv.push(u,v);b.w.push(clamp(w));
    return n;
  }
  const joints=[];

  // Parallel-transport the sections of the boughs around their elbows.
  // Harvest transitions use a recessed dark cut, then a swollen bark lip.
  function limb(nodes,steps,n,opts={}){
    const {w1=.22,cut=-1,raw=false,foot=false,rootlet=false}=opts;
    const axis=new THREE.CatmullRomCurve3(nodes.map(v=>V(...v.slice(0,3))));
    let w0=opts.w0??0;
    if(!rootlet&&!foot){
      const joint=axis.getPoint(0);
      let best=.29;
      for(const sample of joints){
        const d=joint.distanceToSquared(sample.p);
        if(d<best){best=d;w0=sample.w;}
      }
    }
    const phase=ran(0,tau);
    let ts=seq(steps+1,i=>i/steps);
    if(cut>0)ts=ts.filter(t=>abs(t-cut)>.07).concat([cut-.046,cut-.006,cut+.013,cut+.052]).sort((a,b)=>a-b);
    const scale=seq(n,()=>ran(.935,1.083));
    const repeats=max(1,Math.round(nodes[0][3]*3.1));
    const rings=[];
    let ref=abs(axis.getTangent(0).dot(V(1,0,0)))>.9?V(0,0,1):V(1,0,0);
    let length=ran(0,1);
    for(let j=0;j<ts.length;j++){
      const t=ts[j],p=axis.getPoint(t),d=axis.getTangent(t);
      const y=d.clone().cross(ref).normalize();
      ref=y.clone().cross(d).normalize();
      const k=t*(nodes.length-1),i=min(nodes.length-2,floor(k));
      let r=mix(nodes[i][3],nodes[i+1][3],k-i);
      if(cut>0)r*=t<cut?.935:t<cut+.03?1.08:1.045;
      if(j)length+=p.distanceTo(rings[j-1].p);
      const ring=seq(n,(q,s)=>{
        const a=s*tau+.107*sin(t*4+phase)+.12*t;
        let radius=r*scale[q]*(1+.058*cos(5*a-t*2.5)+.037*sin(3*a+phase+4*t));
        if(foot)radius*=1+.2*cos(6*a+.34)*pow(1-t,4);
        const norm=ref.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a));
        const pos=p.clone().addScaledVector(norm,radius);
        if(cut>0&&abs(t-cut)<.065)pos.addScaledVector(d,.047*sin(5*a+1)+.019*sin(2*a));
        if(foot&&j===0)pos.y=0;
        if(foot&&j===2)pos.y+=.075*cos(a*5)+.059*sin(a*3);
        if(rootlet)pos.y=max(0,pos.y);
        const hue=.46+.31*sin(3*a+2*t+phase)+.19*sin(a*7-t*3);
        let grey=C(0x5e4d42).lerp(C(0xb3a388),hue).multiplyScalar((.89+.23*norm.y+.06*cos(a*9))*(rootlet?.79:1));
        let red=C(0x742219).lerp(C(0xe57328),.21+.5*hue+.13*sin(t*6));
        if(foot)red.multiplyScalar(.39+.67*clamp((p.y-.28)/.78));
        if(foot&&j<3)grey=grey.lerp(C(0x68311d),.4).multiplyScalar(j===2?.59:.79);
        if(rootlet)grey=grey.lerp(C(0x66371d),.35).multiplyScalar(.73);
        if(cut>0&&t>cut-.026&&t<cut+.03){
          grey=C(t<cut?0x39211b:0xbd8b56);
          red=C(0x69281a);
        }
        return {pos,grey,red};
      });
      rings.push({p,ring,t,length,w:mix(w0,w1,t*t*.4+t*.6)});
    }
    let last=null,previous=null;
    function row(b,r,useRaw){
      const first=b.w.length;
      for(let i=0;i<=n;i++){
        const v=r.ring[i%n];
        point(b,v.pos,useRaw?v.red:v.grey,r.w,i/n*repeats,r.length*(rootlet?1.03:.56));
      }
      b.seams.push([first,first+n]);
      return first;
    }
    for(let j=1;j<rings.length;j++){
      const useRaw=(raw&&(!foot||j>2))||(cut>0&&rings[j].t<cut);
      const b=bin(useRaw?bole:bark);
      if(last!==b)previous=row(b,rings[j-1],useRaw);
      const next=row(b,rings[j],useRaw);
      for(let i=0;i<n;i++)b.f.push(previous+i,previous+i+1,next+i,previous+i+1,next+i+1,next+i);
      previous=next;last=b;
    }
    if(!rootlet)for(const {p,w} of rings)joints.push({p,w});
    // Close the large fork junctions. Smaller branches end inside their
    // parent or leaf canopy.
    const caps=foot?[true,false]:rootlet?[false]:cut>0?[true]:[];
    for(const first of caps){
      const a=first?rings[0]:rings[rings.length-1];
      const b=bin(wood),base=point(b,a.p,C(0x513326),a.w,.5,.5);
      a.ring.forEach((v,i)=>point(b,v.pos,C(0x73513a),a.w,.5+.5*sin(tau*i/n),.5+.5*cos(tau*i/n)));
      for(let i=0;i<n;i++){
        const q=base+1+i,l=base+1+(i+1)%n;
        if(first)b.f.push(base,l,q);else b.f.push(base,q,l);
      }
    }
    if(foot){
      // Bark scars follow the actual surface of the stripped bole.
      const b=bin(wood);
      function scarPoint(u,v,raise,tone){
        const k=floor(u*n),j=floor(v),s=u*n-k,t=v-j;
        const onRing=h=>rings[h].ring[k%n].pos.clone().lerp(rings[h].ring[(k+1)%n].pos,s);
        const p=onRing(j).lerp(onRing(j+1),t);
        const c=rings[j].p.clone().lerp(rings[j+1].p,t);
        const norm=p.clone().sub(c).normalize();
        return point(b,p.addScaledVector(norm,raise),C(tone),mix(rings[j].w,rings[j+1].w,t),u,v/steps);
      }
      const profile=[[1,.013,0xa5451e],[.84,.027,0xd37632],[.666,.042,0x8f3a1d],
        [.558,.04,0x76301e],[.408,.018,0x622316],[.11,.015,0x542717]];
      let last;
      for(const [r,l,tone] of profile){
        const row=seq(11,(_,t)=>scarPoint(.744+.042*r*(cos(t*tau)+.139*sin(t*tau*3)),
          7.556+1.023*r*sin(t*tau)*(1-.235*cos(t*tau*2)),l,tone));
        if(last)for(let k=0;k<11;k++){
          const n1=(k+1)%11;
          b.f.push(last[k],last[n1],row[k],last[n1],row[n1],row[k]);
        }
        last=row;
      }
      for(const [u,v,len,wide] of [[.777,3.01,2.7,.008],[.83,5.7,2.7,.005],[.859,3.16,1.5,.004],
        [.666,4.51,1.3,.006],[.691,8.51,1.44,.006],[.347,5.164,2.35,.005],[.286,3.1,1.8,.011]]){
        let prev;
        for(let j=0;j<5;j++){
          const a=u+.008*sin(43*u+j*.94),w=wide*(.05+sin(PI*j/4)),h=v+j*len/4;
          const left=scarPoint(a-w,h,.008,0x8e331a),right=scarPoint(a+w,h,.009,0x6e2416);
          if(prev)b.f.push(prev,prev+1,left,prev+1,right,left);
          prev=left;
        }
      }
    }
  }

  // Wide root buttresses fade into the ground, without a terrain patch.
  for(let i=0;i<7;i++){
    const a=tau*i/7+.27, reach=ran(1.14,1.63);
    const nodes=[[.31,.46,.36],[.64,.204,.274],[.89,.104,.204],[reach*.87,.029,.107],[reach,.004,.008]]
      .map(([r,y,z],j)=>[sin(a+sin(i)*j*.055)*r,y,cos(a+sin(i)*j*.055)*r,z]);
    limb(nodes,5,8,{rootlet:true,w1:0});
  }
  limb([[0,0,0,.912],[-.067,.5,.037,.713],[-.238,1.12,.137,.567],[-.369,1.91,.11,.505],
    [-.258,2.36,.035,.564],[-.121,2.763,-.098,.39]],13,19,{foot:true,raw:true,w1:.018});
  limb([[-.261,2.21,.043,.489],[-.728,2.869,.046,.43],[-1.39,3.15,.18,.36],[-2.08,3.45,.097,.301],
    [-2.465,4.01,-.062,.246],[-3.16,4.298,.067,.199],[-3.98,4.43,.334,.131],[-4.684,4.898,.39,.063]],
    16,11,{cut:.249,w0:.013,w1:.33});
  limb([[-.306,2.04,.09,.445],[.414,2.604,.134,.414],[.883,3.069,.203,.356],[1.578,3.155,.14,.303],
    [2.198,3.554,.067,.274],[2.943,3.708,.197,.212],[3.583,4.255,.344,.146],[4.407,4.578,.12,.065]],
    16,11,{cut:.278,w0:.012,w1:.33});
  limb([[-.25,2.36,-.128,.431],[.007,3.137,-.475,.386],[-.161,3.926,-.52,.322],[.247,4.67,-.474,.29],
    [.21,5.332,-.381,.242],[-.384,5.986,-.372,.179],[-.648,6.579,-.25,.133],[-.264,7.205,-.333,.064]],
    17,11,{cut:.148,w0:.014,w1:.33});
  const shoots=[
    [[-1.43,3.14,.16,.257],[-1.564,3.7,.568,.203],[-2.055,4.231,1.001,.177],[-2.102,4.91,1.5,.108],[-2.72,5.42,1.817,.045]],
    [[-2.046,3.423,.138,.239],[-2.415,3.744,-.687,.19],[-3.06,3.879,-1.06,.147],[-3.57,4.539,-1.487,.096],[-4.118,4.88,-1.846,.044]],
    [[-3.2,4.3,.114,.171],[-3.493,4.416,.975,.129],[-3.453,4.277,1.65,.105],[-3.885,4.816,2.146,.051]],
    [[-2.53,4.054,-.063,.195],[-2.866,4.858,-.135,.164],[-2.753,5.265,-.241,.108],[-3.262,5.881,-.156,.04]],
    [[1.584,3.17,.14,.226],[1.699,3.917,.461,.18],[2.12,4.269,1.208,.15],[2.2,4.81,1.786,.106],[2.852,5.15,2.02,.056]],
    [[2.667,3.68,.109,.19],[2.908,4.063,-.833,.147],[3.551,4.109,-1.389,.124],[4.02,4.94,-1.846,.061]],
    [[3.534,4.214,.331,.161],[3.887,4.187,1.181,.136],[4.51,4.45,1.739,.073]],
    [[2.137,3.55,.128,.215],[2.267,4.347,-.098,.167],[2.785,5.032,-.174,.122],[2.806,5.725,.039,.062]],
    [[-.127,3.874,-.49,.223],[-.698,4.333,-1.102,.191],[-1.511,4.38,-1.626,.158],[-2.072,5.23,-2.375,.101],[-2.1,5.546,-2.982,.06]],
    [[.122,4.491,-.497,.236],[.857,4.8,-1.166,.194],[1.651,4.825,-1.59,.157],[2.237,5.57,-2.399,.09],[2.54,5.919,-2.734,.044]],
    [[.216,5.191,-.43,.207],[.949,5.621,-.26,.169],[1.357,6.191,.347,.119],[1.664,6.984,.611,.044]],
    [[-.108,3.881,-.489,.199],[-.741,4.56,-.212,.176],[-1.213,5.286,-.102,.145],[-1.955,5.821,-.337,.113],[-2.093,6.438,.079,.041]],
    [[.153,4.596,-.468,.239],[.441,4.921,.527,.169],[.078,5.296,1.56,.145],[.454,5.818,2.228,.101],[.086,6.382,2.66,.047]],
    [[-.167,4.015,-.591,.207],[-.051,4.482,-1.66,.167],[.205,4.852,-2.476,.122],[-.199,5.32,-3.678,.052]]
  ];
  for(const path of shoots)limb(path,path.length*2-1,7,{w0:.105,w1:.38});

  // Interior forks keep the crown open. The lower lateral boughs are left
  // long and horizontal, typical of cork oaks growing in open pasture.
  function sprig(a,b,mid,r=.105){
    const c=V(...a).lerp(V(...b),.53).add(V(...mid));
    limb([[...a,r],[...c,r*.74],[...b,.034]],4,5,{w0:.196,w1:.43});
  }
  sprig([-4.01,4.456,.389],[-4.382,5.21,-.584],[.122,-.093,-.076]);
  sprig([-3.04,4.279,.066],[-3.619,5.099,.983],[.097,.218,-.06]);
  sprig([-3.454,4.277,1.631],[-3.16,4.792,2.862],[.152,-.048,.041]);
  sprig([-2.109,4.76,1.49],[-1.638,5.583,2.552],[.013,-.092,.117]);
  sprig([-2.774,5.154,-.196],[-3.143,5.895,-1.324],[.188,.095,-.084]);
  sprig([.143,5.22,1.448],[1.461,5.84,2.549],[.077,-.124,-.107]);
  sprig([.444,5.808,2.161],[-.487,5.929,3.44],[-.156,-.121,.023]);
  sprig([2.11,4.271,1.177],[3.194,4.855,2.895],[.027,-.055,.466]);
  sprig([3.85,4.38,.257],[4.899,5.1,-.671],[.023,.316,.165]);
  sprig([2.751,5.012,-.187],[3.65,5.594,.937],[.064,-.033,-.213]);
  sprig([-.613,6.443,-.264],[-1.492,6.897,-1.407],[-.032,.181,.067]);
  sprig([.144,5.267,-.432],[.534,6.752,-1.966],[.197,-.033,-.383],.164);
  sprig([.221,4.846,-2.393],[1.301,5.795,-3.383],[.012,-.194,-.199]);
  sprig([-1.496,4.437,-1.656],[-3.167,5.054,-2.996],[-.06,-.168,.003]);

  // Folded evergreen leaves grouped into fans, with a pale curled tip and
  // cooler reflected colour along the outer margins of the blade.
  function blade(origin,angle,length,lift,tone,wind){
    const b=bin(leaf),i=b.w.length;
    const d=radial(angle),s=radial(angle+PI*.5);
    const width=length*ran(.235,.365),bend=ran(-.28,.29);
    const twist=ran(-.52,.52);
    const colors=[.5,1.14,.68,.91,.88,.81,1.25];
    const points=[[0,0,0],[.462,0,.185],[.334,-.81,.034],[.336,.84,.05],[.697,-.93,.059],[.72,.87,.061],[1,0,-.042]];
    for(let j=0;j<7;j++){
      const [t,x,y]=points[j];
      const p=origin.clone().addScaledVector(d,t*length).addScaledVector(s,x*width+bend*length*t*t);
      p.y+=length*(t*lift+y)+twist*x*width*t;
      const col=tone.clone().multiplyScalar(colors[j]).lerp(C(0xf5d66d),j===6?.206:j===1?.035:0);
      point(b,p,col,mix(wind,1,t),.5+.5*x,t);
    }
    b.f.push(i,i+2,i+1,i,i+1,i+3,i+2,i+4,i+1,i+3,i+1,i+5,i+1,i+4,i+6,i+1,i+6,i+5);
  }
  function crown(x,y,z,rx,rz,h){
    const b=bin(core),n=12;
    const phase=ran(0,tau),c=V(x,y,z),tint=ran(0,1);
    const high=C(0x68903c).lerp(C(0xabc348),.77*tint+.18);
    const mid=C(0x37663a).lerp(C(0x75952b),.72*tint);
    const low=C(0x173a32).lerp(C(0x32532e),tint*.69);
    const skew=ran(-.22,.24);
    const silhouette=seq(n,(_,t)=>ran(.84,1.165)+.109*sin(3*tau*t+phase));
    const angle=seq(n,(q,t)=>phase+tau*t+ran(-.093,.094));
    const rings=[];
    const base=point(b,c.clone().add(V(0,-h*.851,0)),low.clone().multiplyScalar(.75),.35,.5,.5);
    const controls=[[.616,-.67],[.954,-.248],[.953,.323],[.643,.773]];
    controls.forEach(([r,height],j)=>{
      const ring=seq(n,i=>{
        const a=angle[i]+.091*sin(phase+j*2+i);
        const d=r*silhouette[i]*ran(.912,1.056);
        const p=c.clone().add(V(rx*(sin(a)*d+skew*height),h*(height+ran(-.195,.187)+.13*cos(3*a+phase)),rz*cos(a)*d));
        p.y+=.145*(p.x-x)*sin(phase);
        const hue=ran(.71,1.19);
        const color=(j<2?low.clone().lerp(mid,j===0?.16:.67):mid.clone().lerp(high,j===2?.26:.868)).multiplyScalar(hue);
        const weight=.39+.152*d+.098*j/3;
        const uvRadius=[.487,.411,.312,.166][j];
        const id=point(b,p,color,weight,.5+uvRadius*sin(a),.5+uvRadius*cos(a));
        return {p,id,color,a,weight};
      });
      rings.push(ring);
    });
    const top=point(b,c.clone().add(V(rx*skew,h,0)),high.clone().multiplyScalar(1.1),.545,.5,.5);
    for(let i=0;i<n;i++){
      const next=(i+1)%n;
      b.f.push(base,rings[0][next].id,rings[0][i].id);
      b.f.push(top,rings[3][i].id,rings[3][next].id);
      for(let j=0;j<3;j++){
        const m=rings[j],k=rings[j+1];
        b.f.push(m[i].id,m[next].id,k[i].id,m[next].id,k[next].id,k[i].id);
      }
      const j=(i%4===0?1:(i%4===2?3:2)),bud=rings[j][i];
      const size=ran(.271,.443)*min(1.13,.73+rx*.285);
      const lift=j===1?-.46:j===2?.12:.3;
      const tip=bud.p.clone().lerp(c,.043);
      const tone=bud.color.clone().lerp(j===1?mid:high,.203).multiplyScalar(.81);
      for(let k=-1;k<=1;k++){
        blade(tip,bud.a+k*.73+ran(-.24,.24),size*ran(.72,1.27),lift+ran(-.42,.46),
          tone.clone().multiplyScalar(ran(.844,1.249)),bud.weight);
      }
    }
  }
  const canopy=[
    [-4.714,5.061,.176,1.154,1.087,.732],[-4.2,5.324,-.976,1.25,1.198,.87],
    [-3.713,5.188,1.082,1.28,1.23,.783],[-3.934,4.884,2.196,.955,.97,.631],
    [-3.03,4.973,2.875,1.187,1.106,.71],[-2.492,5.689,1.839,1.413,1.348,.907],
    [-1.62,5.746,2.617,1.08,1.26,.704],[-3.28,6.122,-.141,1.51,1.3,.875],
    [-3.005,6.08,-1.59,1.344,1.63,.958],[-4.075,5.155,-2.165,1.037,1.264,.768],
    [-3.26,5.332,-3.12,1.494,1.112,.868],[-1.979,5.849,-3.01,1.274,1.454,.934],
    [-.205,5.685,-3.743,1.681,1.331,.993],[1.461,5.941,-3.349,1.208,1.202,.878],
    [2.47,6.099,-2.645,1.46,1.389,.847],[3.969,5.174,-1.981,1.508,1.363,.911],
    [4.918,5.178,-.601,1.131,1.285,.707],[4.829,4.576,.31,1.369,1.3,.642],
    [4.492,4.425,1.778,1.063,1.329,.576],[3.124,4.836,2.961,1.316,1.114,.671],
    [2.759,5.335,1.963,1.409,1.359,.904],[3.785,5.782,.767,1.314,1.299,.825],
    [2.641,6.047,-.102,1.537,1.426,.96],[1.45,6.022,2.49,1.327,1.269,.846],
    [-.61,6.137,3.579,1.257,.99,.736],[.14,6.558,2.417,1.662,1.503,.966],
    [-2.106,6.844,.287,1.427,1.69,1.016],[-1.679,7.182,-1.436,1.489,1.455,1.016],
    [.578,6.708,-1.916,1.734,1.663,1.038],[1.538,6.794,.586,1.505,1.636,.994],
    [-.714,7.448,-.152,1.743,1.689,.94],
    [-4.866,4.644,1.011,.861,.842,.485],[5.278,4.107,1.247,.877,.76,.496]
  ];
  for(const item of canopy)crown(...item);
  limb([[-4.34,4.616,.376,.104],[-4.676,4.519,.601,.073],[-4.862,4.631,1.046,.028]],3,5,{w1:.42});
  limb([[3.957,4.235,1.265,.109],[4.648,4.113,1.129,.082],[5.25,4.066,1.242,.037]],3,5,{w1:.42});

  for(const [m,b] of bins){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.w,1));
    g.setIndex(b.f);g.computeVertexNormals();
    const norm=g.attributes.normal;
    for(const [i,j] of b.seams){
      const v=V().fromBufferAttribute(norm,i).add(V().fromBufferAttribute(norm,j)).normalize();
      norm.setXYZ(i,...v);norm.setXYZ(j,...v);
    }
    const mesh=new THREE.Mesh(g,m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}
