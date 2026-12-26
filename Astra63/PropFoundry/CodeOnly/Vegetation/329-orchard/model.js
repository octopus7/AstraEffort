import * as THREE from 'three';

// 열매 맺은 사과나무 · a low spreading, spur-pruned orchard apple.
// Set the flattened ends of the root flare at ground level.
export const view=[.28,.153,1];
const vec=(...p)=>new THREE.Vector3(...p);
const col=c=>new THREE.Color(c);
const mix=(a,b,f)=>col(a).lerp(col(b),f);
const up=vec(0,1,0), right=vec(1,0,0), forward=vec(0,0,1);
const {cos,sin,PI}=Math, tau=PI*2;
const sat=x=>Math.min(1,Math.max(0,x));

function batch(){
  const pos=[],colors=[],uv=[],ind=[];
  function v(p,c,u,w){
    pos.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);uv.push(u,w);
    return pos.length/3-1;
  }
  function strip(a,b,n){
    for(let k=0;k<n;k++){
      const j=(k+1)%n;
      ind.push(a+k,a+j,b+j,a+k,b+j,b+k);
    }
  }
  function fan(s,n,i,flip=false){
    for(let k=0;k<n;k++)ind.push(i,s+(flip?(k+1)%n:k),s+(flip?k:(k+1)%n));
  }
  function finish(parent,name,roughness,double=false){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ind);g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(g,m);mesh.name=name;parent.add(mesh);
  }
  return {v,strip,ind,fan,finish};
}

export function createProp(){
  const tree=new THREE.Group();tree.name='열매 맺은 사과나무';
  const wood=batch(),crown=batch(),leaves=batch(),fruit=batch();
  let seed=329;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const jitter=()=>rand()*2-1;

  // Tapered boughs. A transported frame follows the crooks and keeps
  // the long flutes of the bark aligned all the way out to the forks.
  function limb(rows,n=9,kind='branch'){
    const pts=rows.map(a=>vec(...a.slice(0,3)));
    const stripes=Array.from({length:n},(_,i)=>.81+.36*rand()+(i%3===0?-.22:.09));
    let u,prev;
    const bark=[];
    for(let i=0;i<rows.length;i++){
      const p=pts[i],r=rows[i][3];
      const w=pts[Math.min(pts.length-1,i+1)].clone().sub(pts[Math.max(i-1,0)]).normalize();
      if(!u)u=Math.abs(w.x)<.8?right.clone():forward.clone();
      u.addScaledVector(w,-u.dot(w)).normalize();
      const b=w.clone().cross(u);
      const t=i/(rows.length-1);
      const bend=sin(4*t+.5)*.115+t*.12;
      let first;
      const ring=[];
      for(let j=0;j<n;j++){
        const a=j*tau/n+bend;
        const radial=u.clone().multiplyScalar(cos(a)).addScaledVector(b,sin(a));
        const pt=p.clone().addScaledVector(radial,r*(.95+.055*stripes[j]+jitter()*.046));
        if((kind==='trunk'&&i===0)||(kind==='root'&&i===rows.length-1))pt.y=0;
        pt.y=Math.max(0,pt.y);
        const shade=kind==='stem'?.83:.76+.25*sat(pt.y*.88)+.18*radial.y;
        let c=mix('#734325','#a96836',sat(t*.77+radial.y*.3));
        if(pt.y<.26)c.lerp(col('#55402a'),1-pt.y/.26);
        c.multiplyScalar(shade*stripes[j]);
        ring.push(pt);
        const id=wood.v(pt,c,j/n,t);
        if(j===0)first=id;
      }
      bark.push(ring);
      if(i)wood.strip(prev,first,n);
      if(i===0&&kind==='trunk')wood.fan(first,n,wood.v(vec(0,0,0),col('#483024'),.5,.5),true);
      prev=first;
      if(i===rows.length-1&&kind==='cut'){
        for(const [size,offset,c] of [[.98,.007,'#673b25'],[.81,.013,'#c98b4d'],[.60,.0135,'#e9b673'],
          [.54,.014,'#ba7941'],[.45,.014,'#ecba78'],[.14,.016,'#c78c52']]){
          let start;
          for(let j=0;j<n;j++){
            const a=j*tau/n+bend;
            const pt=p.clone().addScaledVector(u,r*size*cos(a)).addScaledVector(b,r*size*sin(a)).addScaledVector(w,offset);
            const id=wood.v(pt,col(c),.5+.5*size*cos(a),.5+.5*size*sin(a));
            if(!j)start=id;
          }
          wood.strip(prev,start,n);prev=start;
        }
        wood.fan(prev,n,wood.v(p.clone().addScaledVector(w,.017),col('#a16839'),.5,.5));
      }
    }
    // Bark furrows follow individual faces, then fade into the next bend.
    if(kind==='stem'||kind==='cut'||rows[0][3]<.081)return;
    for(let k=0;k<n;k++){
      const shift=(k*13)%7;
      if(shift===2)continue;
      for(let j=kind==='root'?1:0;j<bark.length-1;j++){
        if((k*4+j*3)%5===1||j>6&&kind==='trunk')continue;
        const w=(.11+.035*(shift%3));
        const s=.24+.068*shift;
        const point=(height,width)=>{
          const a=bark[j][k],b=bark[j][(k+1)%n],c=bark[j+1][k],d=bark[j+1][(k+1)%n];
          const u=s+width*w;
          const p=height+u<1?a.clone().multiplyScalar(1-u-height).addScaledVector(b,u).addScaledVector(c,height):
            b.clone().multiplyScalar(1-height).addScaledVector(c,1-u).addScaledVector(d,height+u-1);
          const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
          return p.addScaledVector(normal,.0025);
        };
        const ink=col('#512e20'),gold=col('#a36336');
        const id=wood.v(point(.12,.29),col('#795036'),0,0);
        wood.v(point(.38,-.49),ink,0,.5);
        wood.v(point(.48,.46),ink,.5,.5);
        wood.v(point(.925,-.14),col('#80502c'),1,1);
        wood.v(point(.47,.99),gold,1,.5);
        wood.ind.push(id,id+2,id+1,id+1,id+2,id+3,id,id+4,id+2,id+2,id+4,id+3);
      }
    }
  }

  limb([[0,0,0,.325],[-.022,.163,-.008,.263],[-.004,.35,-.008,.224],
    [.063,.605,.017,.195],[.044,.779,.01,.204],[-.039,.963,-.016,.223],
    [-.095,1.126,-.035,.183],[-.079,1.325,-.072,.163],[.016,1.595,-.142,.138],
    [.179,1.908,-.162,.113],[.306,2.28,-.25,.078],[.261,2.966,-.163,.038]],16,'trunk');
  for(let j=0;j<7;j++){
    const a=j*tau/7+.13*jitter(), d=.56+rand()*.26;
    const out=(r,h,radius,bend=0)=>[r*cos(a+bend),h,r*sin(a+bend),radius];
    limb([out(.114,.332+rand()*.13,.068),out(.186,.205,.122),out(.285,.118,.135,.06),
      out(d*.66,.056,.099,.15),out(d*.87,.026,.052,.185),out(d,0,.015,.118)],8,'root');
  }
  limb([[-.019,.909,.004,.171],[-.251,1.117,.034,.157],[-.478,1.265,.005,.127],[-.781,1.325,-.057,.098],
    [-1.051,1.49,.005,.079],[-1.214,1.747,.067,.054],[-1.282,2.034,.109,.029]],12);
  limb([[-.469,1.247,.01,.094],[-.565,1.439,.211,.081],[-.59,1.66,.495,.061],[-.664,2.02,.853,.021]]);
  limb([[-.733,1.319,-.038,.081],[-.854,1.55,-.241,.073],[-.786,1.904,-.342,.053],[-.814,2.44,-.334,.021]]);
  limb([[-.03,1.197,-.108,.13],[.25,1.383,-.057,.134],[.499,1.444,.009,.125],[.735,1.453,.071,.108],
    [1.008,1.602,.134,.091],[1.105,1.806,.127,.068],[1.34,2.243,.163,.03]],11);
  limb([[.691,1.444,.085,.084],[.824,1.641,.249,.076],[.787,1.833,.464,.054],[.742,2.12,.702,.026]]);
  limb([[.998,1.587,.114,.072],[1.112,1.777,-.164,.061],[1.06,2.07,-.41,.044],[.976,2.34,-.635,.02]]);
  limb([[.037,1.539,-.127,.12],[-.186,1.78,-.29,.099],[-.369,2.04,-.42,.082],[-.665,2.63,-.311,.036]]);
  limb([[-.061,1.08,-.071,.135],[-.124,1.305,-.405,.113],[-.083,1.54,-.677,.09],
    [.12,1.7,-.89,.065],[.235,2.129,-1.134,.027]]);
  limb([[-.098,1.492,-.635,.085],[-.309,1.66,-.877,.065],[-.669,2.028,-1.034,.025]]);
  limb([[-.065,1.28,-.056,.096],[-.148,1.439,.19,.088],[-.124,1.63,.479,.064],[.081,1.769,.712,.052],[.18,2.2,.929,.024]]);
  limb([[-.03,.903,.071,.107],[.111,.994,.195,.096],[.191,1.082,.248,.074]],11,'cut');
  limb([[.59,1.427,.031,.066],[.567,1.594,.006,.053],[.494,1.721,-.014,.048]],9,'cut');
  limb([[-1.04,1.494,.006,.052],[-1.233,1.558,-.008,.039],[-1.499,1.876,-.038,.014]],7);
  limb([[1.104,1.776,.105,.051],[1.28,1.852,.314,.038],[1.378,2.258,.46,.016]],7);

  // Short folded leaves. The center keel has its own bright paint.
  function leaf(origin,dir,normal,L,W,c,depth=0){
    const front=normal.clone().normalize();
    const b=dir.clone().cross(front).normalize();
    const id=leaves.v(origin.clone().addScaledVector(front,-depth),mix(c,'#21582c',.44),.5,0);
    const m=origin.clone().addScaledVector(dir,L*.49).addScaledVector(front,L*.17);
    const tip=origin.clone().addScaledVector(dir,L).addScaledVector(front,L*.045);
    tip.y-=L*.086;
    const center=leaves.v(m.clone().addScaledVector(front,W*.34),col(c).multiplyScalar(1.16),.5,.5);
    const end=leaves.v(tip,col(c).multiplyScalar(1.18),.5,1);
    for(const s of [-1,1]){
      const a=leaves.v(m.clone().addScaledVector(b,W*s).addScaledVector(dir,-.153*L),col(c).multiplyScalar(.88),.5+s*.47,.33);
      const k=leaves.v(m.clone().addScaledVector(b,W*s*.83).addScaledVector(dir,.216*L),col(c),.5+s*.39,.71);
      if(s===1)leaves.ind.push(id,a,center,center,a,k,center,k,end);
      else leaves.ind.push(id,center,a,center,k,a,center,end,k);
    }
  }

  const shades=[
    ['#144730','#307334','#6b9f35','#9dbb3f'],
    ['#13412e','#246f40','#589233','#79ae38'],
    ['#1b542a','#387e2d','#75a22c','#adc347'],
    ['#133d2a','#226036','#488530','#76a238']
  ];
  const masses=[
    [-1.34,2.056,.114,.617,.466,.618,0],
    [-.911,2.342,.038,.704,.593,.752,1],
    [-.657,2.084,.813,.616,.473,.628,1],
    [.183,2.21,.987,.648,.536,.595,0],
    [.887,2.133,.727,.598,.452,.576,3],
    [1.332,2.343,.172,.603,.504,.649,0],
    [1.043,2.304,-.576,.657,.55,.634,1],
    [.354,2.157,-.98,.773,.539,.608,3],
    [-.584,2.067,-.972,.698,.466,.563,0],
    [-1.134,2.185,-.563,.539,.447,.59,3],
    [-.506,2.547,.645,.633,.55,.566,0],
    [.507,2.637,.566,.755,.57,.636,2],
    [.851,2.757,-.149,.706,.613,.679,0],
    [.28,2.716,-.623,.736,.547,.674,1],
    [-.561,2.705,-.326,.723,.595,.753,0],
    [-.118,3.06,.023,.745,.571,.687,2]
  ];
  for(const [x,y,z,rx,ry,rz,palette] of masses){
    const center=vec(x,y,z),size=vec(rx,ry,rz),phase=rand()*tau;
    const [dark,mid,light,sun]=shades[palette];
    const color=h=>h<-.22?mix(dark,mid,sat((h+1)/.78)):h<.49?
      mix(mid,light,(h+.22)/.71):mix(light,sun,sat((h-.49)/.51));
    const n=15;
    let prev;
    const bottom=crown.v(vec(x,y-ry,z),col(dark),.5,0);
    // Uneven scallops and a slightly flattened, layered underside.
    for(const [j,h] of [-.898,-.668,-.38,-.04,.273,.579,.816,.948].entries()){
      let first;
      for(let i=0;i<n;i++){
        const a=phase+i*tau/n+(j%2)*.144;
        const r=Math.sqrt(1-h*h)*(1+.084*cos(4*a+phase+h)+.046*sin(7*a-h*3)+.055*jitter());
        const H=h+.067*cos(5*a+phase)*(.9-h*.34)+jitter()*.044;
        const p=vec(cos(a)*r,H,-sin(a)*r).multiply(size).add(center);
        const c=color(H+jitter()*.109).multiplyScalar(.96+.08*jitter());
        const u=crown.v(p,c,i/n,(h+1)*.5);
        if(!i)first=u;
      }
      if(j)crown.strip(prev,first,n);
      else crown.fan(first,n,bottom,true);
      prev=first;
    }
    crown.fan(prev,n,crown.v(vec(x,y+ry,z),col(sun),.5,1));

    // Clusters of leaves open along the form and break up its silhouette.
    for(let j=0;j<36;j++){
      const h=-.69+1.63*(j+.15)/36;
      const a=phase+j*2.39996;
      const r=Math.sqrt(1-h*h);
      const normal=vec(r*cos(a),h,r*sin(a));
      const anchor=normal.clone().multiply(size).multiplyScalar(.939).add(center);
      const side=normal.clone().cross(up).normalize();
      const tangent=side.clone().cross(normal).normalize();
      const sweep=jitter()*1.2;
      const base=color(h+.13).multiplyScalar(.81+.30*rand());
      const lobe=.183+.089*rand();
      for(let k=-1;k<=1;k++){
        const angle=sweep+.77*k;
        const dir=side.clone().multiplyScalar(sin(angle)).addScaledVector(tangent,-cos(angle)*(h>.48?-1:1))
          .addScaledVector(normal,.32+jitter()*.105).normalize();
        const L=lobe*(k===0?1.12:.877);
        leaf(anchor,dir,normal,L,L*(.221+rand()*.078),col(base).multiplyScalar(.87+.28*rand()),.116);
      }
    }
  }

  function apple(x,y,z,r){
    const center=vec(x,y,z),a=tau*rand();
    const axis=vec(jitter()*.153,1,jitter()*.158).normalize();
    const U=axis.clone().cross(forward).normalize();
    const B=axis.clone().cross(U);
    const n=10;
    const sunny=rand();
    const red=mix('#b4101c','#e22a15',sunny);
    const rings=[[-.767,.12,'#7b2916'],[-.85,.422,'#a91816'],[-.606,.709,red],[-.068,.978,red],
      [.396,1,'#ed291a'],[.742,.811,'#fa4c20'],[.856,.523,'#ff6832'],[.658,.163,'#bf411c']];
    let prev;
    for(let j=0;j<rings.length;j++){
      const [h,w,c]=rings[j];
      let first;
      for(let k=0;k<n;k++){
        const t=k*tau/n+a;
        const f=cos(5*(t-a));
        const H=h+(j===6?.061:j<=1?-.048:.014)*f;
        const radius=r*w*(1+f*.037);
        const p=center.clone().addScaledVector(U,radius*cos(t)).addScaledVector(B,radius*sin(t)).addScaledVector(axis,r*H);
        const tint=mix(c,'#ffb547',Math.pow(sat(cos(t-a)),5)*sunny*.27).multiplyScalar(1+jitter()*.072);
        const id=fruit.v(p,tint,k/n,(j+.5)/rings.length);
        if(!k)first=id;
      }
      if(!j)fruit.fan(first,n,fruit.v(center.clone().addScaledVector(axis,-r*.717),col('#723025'),.5,0),true);
      else fruit.strip(prev,first,n);
      prev=first;
    }
    fruit.fan(prev,n,fruit.v(center.clone().addScaledVector(axis,r*.596),col('#88441e'),.5,1));
    const p=center.clone().addScaledVector(axis,r*.605);
    const q=center.clone().addScaledVector(axis,r*1.221).addScaledVector(U,.16*r*cos(a));
    // Direct the stem back under the nearest tuft so the fruit stays attached.
    let end,nearest=Infinity;
    for(const [x0,y0,z0,rx,ry,rz] of masses){
      const delta=q.clone().sub(vec(x0,y0,z0));
      const ds=vec(delta.x/rx,delta.y/ry,delta.z/rz).length();
      if(ds<nearest){
        nearest=ds;
        end=vec(x0,y0,z0).addScaledVector(delta,Math.min(.88,.81/ds));
      }
    }
    limb([[...p.toArray(),r*.086],[...q.toArray(),r*.064],[...end.toArray(),r*.04]],5,'stem');
    const leafDir=vec(cos(a),.155+rand()*.291,sin(a)).normalize();
    leaf(q.clone().lerp(p,.31),leafDir,up,r*1.53,r*.457,mix('#388333','#78ad32',rand()));
  }
  // Fruiting spurs in small groups, with long gaps left between them.
  for(const [x,y,z,r] of [
    [-1.706,1.749,.494,.104],[-1.394,1.986,.772,.114],[-1.157,1.708,.594,.111],
    [-1.022,2.221,1.322,.112],[-.747,1.705,1.302,.121],[-.469,1.824,1.419,.094],
    [-.23,2.529,1.30,.104],[.011,2.156,1.593,.12],[.391,1.828,1.469,.103],
    [.81,1.736,1.153,.119],[1.13,2.041,1.29,.116],[1.266,1.932,.707,.112],
    [1.56,2.327,.808,.113],[1.86,2.11,.447,.103],[1.247,2.793,.474,.105],
    [.774,2.635,1.231,.102],[.398,2.794,1.21,.117],[-.704,2.69,1.226,.119],
    [-1.311,2.571,.595,.1],[-.4,3.146,.728,.112],[.229,3.196,.658,.104],
    [-1.761,2.105,-.395,.103],[-1.401,1.948,-.941,.101],[-1.149,2.274,-1.271,.107],
    [-.852,1.751,-1.324,.111],[-.357,2.19,-1.492,.122],[-.064,1.806,-1.361,.1],
    [.352,2.076,-1.578,.113],[.949,1.957,-1.348,.105],[1.283,2.384,-1.132,.11],
    [1.666,2.203,-.701,.096],[1.813,2.335,-.196,.11],[1.136,2.756,-.81,.112],
    [.541,2.846,-1.242,.109],[.243,2.642,-1.307,.102],[-.56,2.655,-1.076,.12],
    [-1.055,2.811,-.834,.113],[.107,3.217,-.59,.115]
  ])apple(x,y,z,r);
  wood.finish(tree,'Orchard • fluted apple bark and pruning scars',.91);
  crown.finish(tree,'Foliage • shaded leaf masses',.96);
  leaves.finish(tree,'Foliage • curled sunlit leaves',.8,true);
  fruit.finish(tree,'Fruit • waxy scarlet and honey blush',.375);
  return tree;
}
