import * as THREE from 'three';

// 독액을 담은 포자낭 · three maturing sporangia on a single rooted thallus.
// +Y is up, the mycelium touches the ground at Y=0. Weights are continuous
// from each rigid root through its stalk to the moving sacs and recurved tips.
export const view=[.275,.375,1];

const {sin,cos,PI,pow,abs}=Math, tau=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const col=h=>new THREE.Color(h);
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const lerp=(a,b,t)=>a+(b-a)*t;
const polar=(a,r,h=0)=>V(sin(a)*r,h,cos(a)*r);
function ramp(colors,t){
  const x=clamp(t)*(colors.length-1),i=Math.min(Math.floor(x),colors.length-2);
  return col(colors[i]).lerp(col(colors[i+1]),x-i);
}
function profile(samples,t){
  const x=clamp(t)*(samples.length-1),j=Math.min(samples.length-2,Math.floor(x));
  const p=samples[Math.max(0,j-1)],q=samples[j],r=samples[j+1],s=samples[Math.min(j+2,samples.length-1)];
  const f=x-j;
  return q+.5*f*(r-p+f*(2*p-5*q+4*r-s+f*(3*q-p-3*r+s)));
}

export function createProp(){
  const root=new THREE.Group(),batches=new Map();
  root.name='Vesicles of the venom spore';
  function material(name,roughness,options={}){
    const m=new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,roughness,...options});
    batches.set(m,{p:[],n:[],c:[],uv:[],w:[],tri:[]});
    return m;
  }
  const cuticle=material('Waxy plum and indigo husks',.46);
  const rhizome=material('Verdigris mycelium',.69);
  const liquid=material('Virulent yellow-green sap',.24,{emissive:0x316a08,emissiveIntensity:.24});
  const glass=material('Translucent green spore membrane',.22,{transparent:true,opacity:.48,depthWrite:false});
  const sap=material('Luminous venom beads',.18,{emissive:0x659208,emissiveIntensity:.36});

  // Bake each parametric patch into a single material batch. Joined seams
  // retain separate UVs but share a normal to avoid breaks in the gloss.
  function grid(mat,n,m,sample,loop=true,reverse=false){
    const batch=batches.get(mat), offset=batch.w.length;
    const pts=[],normals=[],indices=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [p,c,w]=sample(i/n,j/m,i,j);
      pts.push(p); normals.push(V(0,0,0));
      batch.p.push(...p.toArray());batch.c.push(c.r,c.g,c.b);
      batch.uv.push(i/n,j/m);batch.w.push(clamp(w));
      if(i<n&&j<m){
        const a=j*(n+1)+i, b=a+n+1;
        indices.push(...(reverse?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b]));
      }
    }
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2];
      const face=pts[b].clone().sub(pts[a]).cross(pts[c].clone().sub(pts[a]));
      normals[a].add(face);normals[b].add(face);normals[c].add(face);
      batch.tri.push(a+offset,b+offset,c+offset);
    }
    if(loop)for(let j=0;j<=m;j++){
      const k=j*(n+1);
      normals[k].add(normals[k+n]);normals[k+n].copy(normals[k]);
    }
    for(const normal of normals)batch.n.push(...normal.normalize().toArray());
  }
  function stem(points,radii,gradient,startWeight,endWeight,steps=12,n=8,mat=rhizome){
    const path=new THREE.CatmullRomCurve3(points);
    // Retain dense samples in the tightly wound tips of the croziers.
    const centres=path.getPoints(steps);
    const normals=[],binormals=[];
    let axis=V(0,0,1);
    for(let j=0;j<=steps;j++){
      const tangent=path.getTangent(j/steps);
      axis=axis.clone().addScaledVector(tangent,-axis.dot(tangent)).normalize();
      normals.push(axis);
      binormals.push(tangent.clone().cross(axis));
    }
    grid(mat,n,steps,(u,t,i,j)=>{
      const a=u*tau+.75*t;
      const r=profile(radii,t)*(1+.082*sin(3*a+t*3));
      const p=centres[j].clone().addScaledVector(normals[j],r*cos(a))
        .addScaledVector(binormals[j],r*sin(a));
      const c=ramp(gradient,t).multiplyScalar(.91+.14*cos(4*a+3*t));
      return [p,c,lerp(startWeight,endWeight,t)];
    });
  }
  function pearl(center,radius,stretch,base,highlight,weight,mat=sap,n=8,m=5){
    grid(mat,n,m,(u,t)=>{
      const a=u*tau,phi=(t-.5)*3.115;
      const p=center.clone().add(polar(a,cos(phi)*radius,radius*stretch*sin(phi)));
      return [p,col(base).lerp(col(highlight),ease(t)),weight];
    });
  }

  // Swollen, streaked root collar and creeping rhizomorphs.
  grid(rhizome,22,8,(u,t)=>{
    const a=tau*u;
    const r=profile([.095,.121,.11,.081,.04,.002],t)*(1+.11*cos(7*a+3*t));
    return [polar(a,r,.171*t),ramp(['#19223e','#31304c','#653556','#ad4965'],t),.11*t];
  });
  for(let i=0;i<8;i++){
    const a=i*tau/8+.19+.12*sin(i*7), l=.211+.083*(.5+.5*sin(i*5.571));
    stem([polar(a,.04,.079),polar(a+.08,.103,.06),polar(a-.08,l*.65,.029),
      polar(a-.22,l*.83,.012),polar(a-.12,l,.002)],
      [.043,.036,.019,.009,.0008],['#422249','#323653','#2c6060','#61825e'],0,.035,8,6);
  }

  // Hooked leaves on the outer whorl are folded down their keel. The tip
  // doubles back while the two edges curl away from the midrib.
  for(let i=0;i<10;i++){
    const a=i*tau/10+.33,l=.225+.115*(.5+.5*cos(i*3.81));
    const h=.116+.112*(.5+.5*sin(i*5.45))+(cos(a)<-.3?.126:0);
    const spin=.35*cos(i*2.49);
    grid(rhizome,6,8,(u,t)=>{
      const q=2*u-1;
      const theta=a+spin*t+.09*sin(t*5);
      const width=.081*(pow(Math.max(.001,sin(t*PI)),.74)+.014)*(1.12-.34*t);
      const edge=abs(q),y=.065+.029*sin(1.65*PI*t)+h*pow(t,2.35);
      const p=polar(theta,.031+l*(1.23*t-.18*t*t*t),y)
        .add(polar(theta+PI/2,q*width,width*(.42*edge+.52*q*sin(t*4+a))));
      const c=ramp(['#271f41','#253758','#237477','#54a47b','#bfd560'],t);
      if(edge>.9)c.lerp(col('#86b354'),.33);
      if(edge<.1)c.lerp(col('#94d270'),.29);
      return [p,c,t*.87];
    },false,true);
  }
  const stalkPalette=['#2d2c4b','#255650','#397068','#502455'];
  const huskPalette=['#202341','#31244e','#45234e','#803059','#ca4060','#ff9f56'];
  const poisonPalette=['#15545a','#2e8053','#4f9d36','#88bc23','#b3dc23','#deef53'];

  function sac(origin,drift,R,H,seed,fill,wt,large=false){
    const n=large?32:24;
    const neckWeight=.22*wt;
    const bend=t=>origin.clone().addScaledVector(drift,ease(t)).add(V(0,H*t,0));
    const weight=t=>wt*(.22+.78*clamp(t));
    function radius(a,t){
      const shape=profile([.218,.619,.839,.959,1,.989,.928,.787,.585,.349,.233],t);
      const lobes=1+.03*sin(5*a-1.4*t+seed)+.015*sin(3*a+3*t)+.009*cos(9*a+2*t);
      return R*shape*lobes;
    }
    function point(a,t,offset=0){
      return bend(t).add(polar(a,radius(a,t)+offset*R));
    }
    const level=a=>fill+.007*sin(4*a+seed)+.004*cos(7*a);
    const collar=a=>.795-.083*(.5+.5*cos(6*a+seed))**3;
    const stalkTop=origin.clone().add(V(0,.062*H,0));
    const middle=V(origin.x*.43,.105+(origin.y-.105)*.43,origin.z*.38);
    stem([V(0,.082,0),middle,origin.clone().add(V(-.026,.004,-.018)),stalkTop],
      [.068,.052,R*.305,R*.377],stalkPalette,.04,neckWeight,10,10);
    // Opaque fluid body and shallow concave meniscus within the thin dome.
    grid(liquid,n,11,(u,t)=>{
      const a=tau*u,h=level(a)*t;
      const p=point(a,h);
      const c=ramp(poisonPalette,.045+.935*t+.045*sin(5*a-3*t+seed));
      const vein=(.5+.5*cos(7*a-1.8*t+seed))**5;
      c.multiplyScalar(.94+.095*sin(3*a+2*t)-.34*vein*(1-t*t));
      return [p,c,weight(h)];
    });
    grid(liquid,n,3,(u,t)=>{
      const a=tau*u, k=(1-t)*.999+.001;
      const p=point(a,level(a)).lerp(bend(fill-.013),1-k);
      p.y-=.014*H*sin(PI*t);
      return [p,ramp(['#e6fd50','#9edc28','#7ebf29'],t),weight(fill)];
    });
    grid(glass,n,8,(u,t)=>{
      const a=tau*u, h=lerp(level(a)-.004,collar(a)+.022,t);
      const c=ramp(['#9ee351','#5abb86','#237376','#4a2256'],t);
      return [point(a,h,.003-.033*t**6),c,weight(h)];
    });
    grid(sap,n,5,(u,t)=>{
      const a=tau*u,b=tau*t;
      return [point(a,level(a)+.008*sin(b),.009+.014*cos(b)),col('#d6f247'),weight(fill)];
    });
    // Spores appear under the glass, concentrated in the rising surf.
    for(let i=0;i<(large?8:5);i++){
      const a=i*2.4+seed;
      const t=fill+.037+.145*(.5+.5*sin(i*5.78+seed));
      const size=(.041+.047*(.5+.5*sin(i*3.51+seed)))*R;
      pearl(point(a,t,-.153),size,1.06,'#408439','#dfed65',weight(t),liquid,7,4);
    }
    for(let i=0;i<(large?8:4);i++){
      const a=i*2.399+seed+.18*sin(i),t=.33+.24*(.5+.5*cos(i*3.54+.41));
      const r=R*(.019+.032*(.5+.5*sin(i*6.98+seed)));
      pearl(point(a,t,-.006),r,1.08,'#538724','#def75d',weight(t),liquid,6,4);
    }

    // Five hooked sepals cup the sporangium. Overlapping broad bases narrow
    // to swept claws, revealing the luminous reservoir between them.
    for(let i=0;i<6;i++){
      const a0=tau*i/6+seed*.71;
      const reach=.318+.20*(.5+.5*cos(a0*3+seed));
      grid(cuticle,6,9,(u,t)=>{
        const q=2*u-1,e=abs(q);
        const a=a0+q*(.722*pow(1-t,.87)+.002)+.17*sin(3*t+seed)+.163*t;
        const h=reach*t-.042*e*sin(PI*t);
        const o=.03+.106*(1-e)*sin(PI*t)+.161*t**6;
        const p=point(a,h,o);
        p.y-=.014*H*(1-t);
        const c=ramp(huskPalette,.035+.96*t);
        if(e<.01)c.lerp(col('#ff9661'),.25+.18*t);
        if(e>.92)c.lerp(col('#aa72cc'),.27);
        return [p,c,weight(h)+.2*t**6];
      },false);
    }
    // Widening, fluted peristome with a dark recessed pore and a rolled lip.
    const rows=[
      [.795,.005,'#244650'],[.864,.04,'#432248'],[.939,.045,'#65244c'],
      [.986,.08,'#973255'],[1.015,.19,'#cc3e5b'],[1.041,.22,'#f78b61'],
      [1.043,.167,'#ec5f52'],[1.006,.076,'#762641'],[.98,-.036,'#441638'],
      [.982,-.215,'#211733']
    ];
    function rimPoint(a,j){
      const [height,r]=rows[j];
      const ripple=.63*sin(5*a+seed)+.24*cos(3*a+seed)+.2*sin(a);
      const flare=clamp((height-.82)*5);
      const h=j===0?collar(a):height-(j===1?.024*ripple:0);
      const rad=j===9?.002*R:radius(a,Math.min(h,1))+R*(r+flare*ripple*.083);
      return bend(h).add(polar(a,rad,rad*(.215*ripple-.369*cos(a-.31))*flare));
    }
    grid(cuticle,n,rows.length-1,(u,t,i,j)=>{
      const a=tau*u;
      return [rimPoint(a,j),col(rows[j][2]).multiplyScalar(.92+.123*cos(5*a+seed)),weight(rows[j][0])];
    });
    pearl(bend(1.006),R*.207,.53,'#658718','#e6f749',weight(1),sap,12,6);
    // Connected rivulets creep down the throat and gather into heavy drops.
    for(let i=0;i<(large?3:2);i++){
      const a0=.49+seed*.21+i*2.098;
      const a1=a0+.071*sin(i+seed);
      const end=Math.max(fill+.023,collar(a1)-.038+.018*sin(1.17*i+seed));
      const qs=[rimPoint(a0,3),rimPoint(a0,2).add(polar(a0,.022*R)),
        rimPoint(a1,1).add(polar(a1,.02*R)),point(a1,collar(a1),.031),point(a1,end,.021)];
      stem(qs,[.025*R,.043*R,.035*R,.039*R,.052*R],['#bcdf21','#94ca26','#d6fb43'],
        weight(.99),weight(end),8,6,sap);
      pearl(qs[4],.064*R,1.35,'#7db70b','#ddf73d',weight(end),sap,7,5);
    }
  }

  sac(V(-.042,.216,-.07),V(-.088,0,.014),.215,.543,.21,.602,1,true);
  sac(V(.196,.125,.057),V(.082,0,.019),.144,.363,1.12,.67,.79);
  sac(V(-.166,.105,.173),V(-.045,0,.063),.104,.264,-.91,.538,.69);

  // A pair of recurved fertile croziers frame, rather than mirror, the sacs.
  const curls=[
    [[-.04,.057,-.048],[-.216,.109,-.082],[-.346,.194,-.057],[-.418,.336,-.037],
      [-.409,.418,-.05],[-.366,.447,-.061],[-.337,.419,-.051],[-.349,.386,-.032]],
    [[.025,.066,-.03],[.149,.165,-.142],[.206,.343,-.145],[.273,.527,-.15],
      [.317,.576,-.133],[.347,.568,-.093],[.338,.526,-.074],[.312,.522,-.067]]
  ];
  for(const points of curls){
    stem(points.map(p=>V(...p)),[.026,.025,.019,.013,.008,.004],
      ['#25334c','#27525b','#65416b','#bb4365','#eb815c'],.02,.96,26,7,cuticle);
    pearl(V(...points.at(-1)),.012,1.36,'#8abd36','#edfa57',1,sap,7,4);
  }
  for(const [mat,data] of batches){
    const g=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',data.p,3],['color',data.c,3],['normal',data.n,3],['uv',data.uv,2],['windWeight',data.w,1]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    g.setIndex(data.tri);
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
