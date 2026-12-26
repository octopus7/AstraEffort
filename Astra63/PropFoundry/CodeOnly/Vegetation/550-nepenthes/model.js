import * as THREE from 'three';

// 식충식물 네펜데스. The short climbing stem carries both lower, winged traps
// and a more slender upper pitcher. Dimensions used to draw the plant are cm.
export const view = [.235,.325,1];
const {PI,sin,cos,sqrt,abs,pow}=Math, TAU=2*PI;
const V=(...p)=>new THREE.Vector3(...p),C=c=>new THREE.Color(c);
const lerp=THREE.MathUtils.lerp;
const blend=(a,b,t)=>C(a).lerp(C(b),t);
const path=pts=>new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.445);

function pigments(){
  let seed=125477;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function sheet(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
    tx.wrapS=THREE.RepeatWrapping;tx.anisotropy=4;
    const brush=c.getContext('2d');
    brush.fillStyle='white';brush.fillRect(0,0,w,h);
    return [brush,tx];
  }
  const [g,spots]=sheet(768,512);
  // Individually lobed maculations, concentrated on the pitcher shoulders.
  for(let i=0;i<280;i++){
    const x=rng()*768,y=20+452*rng()**1.65;
    const size=(.48+.74*rng())*(y<236?1:.85);
    const rx=(i<92?7+rng()*21:2+rng()*7)*size,ry=rx*(.53+rng()*1.029);
    const phase=TAU*rng(),alpha=.37+rng()*.61;
    const tint=['#922440','#b12d33','#b93832','#7b2033'][Math.floor(rng()*4)];
    for(const offset of [-768,0,768]){
      if(x+offset< -60||x+offset>828)continue;
      g.save();g.translate(x+offset,y);g.rotate(.34*sin(phase));
      g.beginPath();
      for(let j=0;j<33;j++){
        const a=j*TAU/32;
        const r=1+.14*sin(3*a+phase)+.16*cos(5*a+3*phase)+.073*sin(9*a);
        g.lineTo(rx*r*cos(a),ry*r*sin(a));
      }
      g.closePath();g.globalAlpha=.35*alpha;
      g.strokeStyle='#ce6730';g.lineWidth=2.8;g.stroke();
      g.globalAlpha=alpha;g.fillStyle=tint;g.fill();g.restore();
    }
  }
  const [b,ridges]=sheet(768,128);
  for(let i=0;i<90;i++){
    const x=768*i/90;
    b.fillStyle=i%4===0?'#79203e':i%3===0?'#c0644b':'#f7cec0';
    b.beginPath();b.moveTo(x,0);b.quadraticCurveTo(x+2,56,x+4,128);
    b.lineTo(x+8,128);b.quadraticCurveTo(x+6,52,x+3+3*rng(),0);b.fill();
    b.strokeStyle='#880e283e';b.lineWidth=1.16;b.stroke();
  }
  const [l,veins]=sheet(256,512);
  for(const s of [-1,1]){
    for(let i=0;i<25;i++){
      const y=14+i*20+s*4;
      l.lineWidth=i%4?1.5:2.6;l.strokeStyle=i%4?'#8c971a24':'#41863142';
      l.beginPath();l.moveTo(128,y);l.bezierCurveTo(128+s*43,y-6,128+s*103,y-29,128+s*136,y-99);l.stroke();
    }
  }
  return {spots,ridges,veins};
}

export function createProp(){
  const plant=new THREE.Group();
  plant.name='식충식물 네펜데스';
  const {spots,ridges,veins}=pigments();
  const arrays=new Map();
  function finish(name,roughness,map=null){
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide,map});
    arrays.set(mat,{pos:[],color:[],uv:[],wind:[],idx:[],seams:[]});
    return mat;
  }
  const green=finish('Leathery indigo-green leaves',.54,veins);
  const rib=finish('Bronzed midribs and tendrils',.62);
  const freckled=finish('Claret on lime pitcher wax',.46,spots);
  const nectar=finish('Fluted scarlet peristomes',.262,ridges);
  const tissue=finish('Wing fringes and hollow trap interiors',.6);
  function surface(mat,n,k,fn,wrap=false){
    const {pos,color,uv,wind,idx,seams}=arrays.get(mat);
    let offset=wind.length;
    for(let j=0;j<=k;j++){
      const start=offset;
      for(let i=0;i<=n;i++){
        const [p,c,w,u=i/n,v=j/k]=fn(i/n,j/k,i,j);
        pos.push(p.x*.01,Math.max(0,p.y)*.01,p.z*.01);color.push(c.r,c.g,c.b);wind.push(w);uv.push(u,v);
        if(i<n&&j<k){
          const a=offset,b=a+n+1;
          idx.push(a,a+1,b,b,a+1,b+1);
        }
        offset++;
      }
      if(wrap)seams.push([start,start+n]);
    }
  }
  function tube(nodes,r0,r1,w0,w1,base,tip,count=12,section=6){
    const spine=path(nodes),pts=spine.getPoints(count);
    let across=null;
    const frames=pts.map((p,j)=>{
      const axis=pts[Math.min(count,j+1)].clone().sub(pts[Math.max(0,j-1)]).normalize();
      if(!across)across=(abs(axis.z)<.93?V(0,0,1):V(1,0,0)).cross(axis).normalize();
      across=across.clone().addScaledVector(axis,-axis.dot(across)).normalize();
      return [across,axis.clone().cross(across)];
    });
    const start=arrays.get(rib).wind.length;
    surface(rib,section,count,(u,v,i,j)=>{
      const r=lerp(r0,r1,v),[a,b]=frames[j],q=pts[j].clone();
      q.addScaledVector(a,r*cos(u*TAU)).addScaledVector(b,r*sin(u*TAU));
      return [q,blend(base,tip,v).multiplyScalar(.9+.116*sin(u*TAU)),lerp(w0,w1,v)];
    },true);
    const {idx}=arrays.get(rib);
    const last=start+count*(section+1);
    for(let i=1;i<section-1;i++)idx.push(start,start+i+1,start+i,last,last+i,last+i+1);
  }
  const stem=y=>[1.72*sin(y*.134),y,-.069*y];
  const stiffness=y=>.21*Math.max(0,y/40)**1.21;
  tube([stem(0),[0,2,0],stem(7),stem(17),stem(26),stem(33),stem(40)],1.58,.62,0,.211,0x66322c,0x729d2a,18,9);
  // Parallel frames follow the swept midrib. The lamina cups beside the central
  // vein, drops at the edges, then twists in the last third of the blade.
  let seq=0;
  function leaf(y,controls,breadth,facing,twist,endWeight,age=.5){
    const id=seq++,spine=path([stem(y),...controls]);
    const front=V(...facing).normalize(),w0=stiffness(y),count=13;
    const light=C(0x3a862b).lerp(C(0x97b739),age);
    const shade=C(0x0d5446).lerp(C(0x1b6a2c),age);
    const rows=[];
    let across=null;
    for(let j=0;j<=count;j++){
      const t=j/count,axis=spine.getTangent(t),p=spine.getPoint(t);
      if(!across)across=front.clone().cross(axis).normalize();
      across=across.clone().addScaledVector(axis,-axis.dot(across)).normalize();
      const side=across.clone().applyAxisAngle(axis,twist*t*t+.15*sin(t*TAU));
      const normal=axis.clone().cross(side);
      const r=breadth*(.13*(1-t)+.015*t+pow(sin(PI*t),.86)*(.7+.48*t));
      const w=lerp(w0,endWeight,t**1.48);
      rows.push({p,side,normal,r,w});
    }
    surface(green,8,count,(u,v,i,j)=>{
      const {p,side,normal,r,w}=rows[j];
      const a=[-1,-.938,-.57,-.038,0,.038,.57,.938,1][i];
      const shape=1+.039*sin(v*16+3*a+id)+.022*sin(28*v+2*a);
      const fold=.35*abs(a)-.23*a*a+.093*sin(PI*v*4+a+id)*a+.067*sin(v*21+a)*a*a;
      const q=p.clone().addScaledVector(side,r*a*shape).addScaledVector(normal,r*fold+(i===4?.101:0));
      let c=shade.clone().lerp(light,.48*pow(v,.72)+.165*(a+1)).multiplyScalar(.66+.33*sin(PI*v)+.15*v);
      if(i===0||i===8)c.lerp(C(0xedb745),.28+.23*v);
      if(i===4)c=blend(0x8caa36,0xe4c549,v);
      if(i===1||i===7)c.multiplyScalar(.79);
      if(i===3||i===5)c.multiplyScalar(.76);
      return [q,c,w,(a+1)/2,v];
    });
    return rows[count].p.toArray();
  }
  leaf(2.8,[[-9.5,6,1],[-26,7,-3],[-36,3.3,1],[-37.4,2.2,6]],4.8,[0,1,.19],.5,.72,.08);
  leaf(4.7,[[10,6.8,-2],[21,8.7,-3],[29,5,3],[33.2,2.25,10]],5.35,[0,1,.22],-.65,.66,.24);
  leaf(6.5,[[-1,8,8],[.6,6,17],[3.7,3.1,25],[3.8,1.25,30]],3.79,[.2,1,0],.38,.62,.16);
  leaf(8.6,[[-3,9,-10],[-9,6.71,-20],[-15,5,-28],[-19,3,-30]],5.17,[0,1,-.2],.39,.78,.22);
  leaf(14.2,[[9,20,-8],[18,17,-14],[23,10,-22],[30,7,-24]],5.8,[.22,1,-.3],-.83,.87,.28);
  leaf(17.5,[[-11,24,2],[-25,23,-1],[-36,17,-3],[-42,12,1]],5.28,[0,.63,1],-.51,.82,.39);
  leaf(19,[[1,23,-9],[10,24,-19],[11,17,-30],[8,11,-32]],5.3,[.15,.91,-.33],-.69,.87,.39);
  leaf(22.3,[[-6,28,9],[-9.3,27,17],[-10,23,20],[-9,19.9,21.5]],4.12,[.78,.74,-.1],.38,.94,.32);
  leaf(25.3,[[6,30,0],[13,32,2],[19,28,5],[21.6,23,11]],4.1,[0,.71,1],-.81,.92,.42);
  const loop=leaf(30,[[-11,36,-5],[-23,43,-7],[-31,42,-6],[-36,39,-4]],5.8,[-.12,.79,1],.94,.87,.59);
  tube([loop,[-38,36.2,-1],[-38.5,32.6,2],[-36.3,30.4,3],[-35,31.6,3.7]],.24,.044,.87,1,0xb69b28,0x95392c,10,5);
  leaf(31.6,[[1,39,-12],[10,43,-19],[14.5,40,-28],[14,36,-30]],5.3,[.42,.68,-.71],.28,.96,.47);
  const curl=leaf(34.2,[[-6,42,2],[-10,51,-1],[-16,56,-6],[-23,57,-6]],4.91,[.1,.4,1],-.72,.91,.78);
  tube([curl,[-26,56.2,-5.5],[-28.2,53.1,-4.82],[-28.6,51.2,-4.67]],.206,.052,.91,1,0xc5a237,0xb55627,8,5);
  leaf(36,[[3,43.1,.6],[12,51.5,1.4],[18,53.6,2],[21,51.7,4.6]],4.61,[0,.37,1],1.24,.99,.76);
  leaf(38,[[-2.1,45.2,-1.8],[-1.8,51.9,-5],[-3,57.8,-8],[-2.35,61.2,-6.9]],2.65,[-.8,.3,.48],1.61,1,.91);

  const big=leaf(10.9,[[10,14.4,1],[18.5,16,3.2],[23,9.8,9],[22.4,5.6,16.5]],4.68,[0,1,.22],-.69,.37,.3);
  const left=leaf(12.5,[[-11,19,-1],[-22,18.9,-.7],[-28.9,14.5,1.8],[-30.4,11,5.6]],4.61,[0,1,.43],.66,.4,.23);
  const small=leaf(7,[[-6.7,11.6,5.8],[-12,10,12.8],[-12,6,18],[-10.6,4.2,21.8]],3.26,[.2,1,.16],.25,.31,.38);
  const high=leaf(28.6,[[7,33,-7],[22,37,-13],[33,37.7,-9],[37.6,30.3,-3.8]],5.19,[0,.6,1],-.62,.52,.63);
  const back=leaf(21.3,[[-8,28,-8],[-18,27,-21],[-20,21,-23],[-21,16,-23]],4.59,[0,1,-.4],.54,.48,.56);

  // All trap geometry shares the same tilted rim curve, including the inner
  // wall and the dorsal hinge of the lid. The tendril grows into its blind end.
  function pitcher(route,h,r,yaw,lean,weight,weightEnd,phase,upper=false,bud=false){
    const origin=V(...route[route.length-1]),Q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yaw,lean,'YXZ'));
    const P=(x,y,z)=>V(x,y,z).applyQuaternion(Q).add(origin);
    const wind=t=>lerp(weight,weightEnd,t);
    const local=(x,t,z)=>P(r*x,h*t,r*(z-.135*sin(PI*t)+.076*t));
    tube(route,.184+r*.018,.306+r*.037,weight-.18,weight,0x98972d,0x803129,17,6);
    const ts=[0,.047,.117,.23,.341,.473,.582,.684,.792,.898,.966,1];
    const radii=upper?[.102,.42,.59,.71,.76,.73,.68,.68,.738,.813,.886,.91]:
      [.096,.481,.781,.976,1,.925,.782,.708,.738,.825,.884,.91];
    const tones=[0x5c7a28,0x7a9823,0x9db136,0xc2b348,0xda9240,0xe7643d,0xd73836,0xc72937,0xb9202f,0xb3212d,0x942131,0x851733];
    const lemon=[0x688c2e,0x87a62a,0x98af24,0xb2c43e,0xbfd056,0xdac361,0xedb360,0xf7ae55,0xe78f3b,0xd85f33,0xc24921,0xa22729];
    const tilt=(a,t)=>r*t**3.15*(.045-.439*cos(a)+.191*pow(.5-.5*cos(a),6));
    function cross(a,t,d,lift=0){
      const bias=1+.028*cos(3*a+t*2)+.011*sin(5*a-3*t);
      const w=d*bias*(1-.115*cos(a)*t*t);
      return local(w*sin(a),t+(tilt(a,t)+r*lift)/h,d*1.036*cos(a)*bias);
    }
    const count=bud?16:24;
    surface(freckled,count,ts.length-1,(u,v,i,j)=>{
      const a=u*TAU,t=ts[j];
      const c=blend(tones[j],lemon[j],bud?.88:upper?.71:phase*.34);
      c.multiplyScalar(.871+.102*sin(PI*t)+.09*cos(a-.72)+.035*sin(4*a+1.9*t));
      return [cross(a,t,j===0?.043:radii[j]),c,wind(.78*t),u+phase,.035+.96*t];
    },true);
    const n=bud?24:36;
    const rim=[[.9,-.179,0xaf2330],[1.015,-.163,0xcc1730],[1.086,-.048,0xf43d3c],[1.061,.074,0xff7549],
      [.982,.132,0xffad6e],[.86,.121,0xff643f],[.767,.052,0xf53930],[.738,-.044,0xfca74a],[.725,-.119,0xffce69]];
    surface(nectar,n,rim.length-1,(u,v,i,j)=>{
      const a=u*TAU,[d,l,c]=rim[j];
      const wave=(i%2?.011:-.011)*sin(v*PI);
      const tone=C(c).lerp(C(0xff9226),bud?.42:upper?.139:0);
      return [cross(a,1,d+wave,l+.01*sin(a*8)),tone,wind(.78),u,1-v];
    },true);
    const inside=[[1,.726,-.119,0xf9ba6b],[.952,.732,-.051,0xb46930],[.86,.685,0,0x661329],[.731,.614,0,0x370c1f],[.56,.44,0,0x1c0c12],[.496,.001,0,0x150907]];
    surface(tissue,n,inside.length-1,(u,v,i,j)=>{
      const [t,d,hue,c]=inside[j];
      return [cross(TAU*u,t,d,hue),C(c),wind(.78*t)];
    },true);
    // Pair of narrow fringed wings characteristic of the lower traps.
    for(const side of [-1,1]){
      const margin=[];
      surface(tissue,3,ts.length-2,(u,v,i,j)=>{
        const t=ts[j],width=upper?.042:.164,dist=width*(.22+sin(PI*t));
        const a=side*(.212+.181*t+.031*sin(8*t));
        const rad=radii[j]-.069+(dist+.069)*u;
        const q=cross(a+side*u*.132,t,rad);
        let c=blend(0x74842c,0xae1e26,t);
        if(i===3){
          c.lerp(C(0xffbc4e),.79-t*.31);
          margin.push(q);
        }
        return [q,c,wind(.78*t)];
      });
      if(!upper)for(let j=1;j<=10;j++){
        const t=ts[j],a=side*(.344+.181*t+.031*sin(8*t));
        const radius=radii[j]+.164*(.22+sin(PI*t));
        surface(tissue,1,1,(u,v)=>{
          const tip=v===1;
          const q=tip?cross(a+side*.076,t+(u-.5)*.003+.026,radius+.142):
            margin[j].clone().lerp(margin[j-1],.51*(1-u));
          return [q,blend(0xb63c22,0xffce56,v),wind(.78*t)];
        });
      }
    }
    // The open hoods are subtly spoon-shaped with a thick central rib. The
    // youngest trap still has its lid folded down over the mouth.
    const hood=(a,t)=>{
      const span=.862*pow(sin(t*PI),.48)*(.87+.31*t)+.082*(1-t)+.023*t;
      const x=span*a+.093*t*t;
      const y=bud?.193*sin(PI*t)-.986*t*t:1.796*t+.074*sin(PI*t);
      const z=bud?1.94*t:-.26*sin(t*PI)+.191*t**3;
      const ripple=span*(.173*a*a-.102+.054*sin(t*14+a*3)*a*a);
      return P(x*r,h+r*(.562+y+(bud?-.63:1)*.09*a*a),r*(-.871+z+ripple));
    };
    surface(freckled,8,9,(u,v,i)=>{
      let c=blend(0xaa2b2c,0xf5a738,sin(PI*v)*.78);
      if(i===0||i===8)c=C(0xb82c24);
      if(i===4)c.lerp(C(0xffef95),.61);
      return [hood(2*u-1,v),c,wind(.771+.229*v),phase+u*.413,.125+.522*v];
    });
    const hinge=cross(PI,1,.92).toArray();
    const hoodPath=[hinge,...[0,.22,.51,.76,1].map(t=>hood(0,t).toArray())];
    tube(hoodPath,r*.068,r*.011,wind(.78),wind(1),0xc54826,0xffb245,10,5);
    tube([hinge,P(.01*r,h+.729*r,-1.159*r).toArray(),P(-.065*r,h+.844*r,-1.409*r).toArray()],
      r*.069,r*.008,wind(.78),wind(.86),0xbb5028,0xff9f35,5,5);
  }
  pitcher([big,[22.21,3.38,20.62],[19.72,2.26,24.46],[14.53,1.47,24.82],[11.17,1.41,21.66],[11.06,2.71,17.3]],
    27.9,8.23,-.284,-.068,.55,.863,.08);
  pitcher([left,[-30.1,8.55,11.4],[-26.26,5.85,15.55],[-21.15,4.84,15.41],[-19.6,7.1,11.7]],
    21.2,6.315,.82,.145,.58,.87,.516);
  pitcher([high,[39.58,27.75,1.65],[38.37,23.56,4.52],[33.5,19.77,4.03],[27,17.2,-.49],[26.55,19.13,-3.25]],
    24.9,6.26,.466,-.087,.7,.993,.274,true);
  pitcher([small,[-10.29,2.39,24.08],[-7.26,1.029,25.18],[-5.26,.755,23.37],[-4.95,1.514,21.1]],
    14.41,4.145,.451,.149,.49,.781,.738,false,true);
  pitcher([back,[-20.66,13.84,-26.9],[-15.8,11.95,-27.18],[-12.16,11.63,-22.65],[-12.34,13.97,-18.2]],
    19.12,5.24,-2.76,-.045,.66,.937,.325,true);

  for(const [m,{pos,color,uv,wind,idx,seams}] of arrays){
    const g=new THREE.BufferGeometry();
    for(const [key,a,n] of [['position',pos,3],['color',color,3],['uv',uv,2],['windWeight',wind,1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
    }
    g.setIndex(idx);g.computeVertexNormals();
    const N=g.attributes.normal;
    for(const [a,b] of seams){
      const v=V().fromBufferAttribute(N,a).add(V().fromBufferAttribute(N,b)).normalize();
      N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z);
    }
    const ob=new THREE.Mesh(g,m);ob.name=m.name;plant.add(ob);
  }
  return plant;
}
