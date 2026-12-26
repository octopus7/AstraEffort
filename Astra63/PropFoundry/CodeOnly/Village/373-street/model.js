import * as THREE from 'three';
import {joinery,V,C} from './joinery.js';

// 말 매는 가로대 · 2.0 m post centres along X, 1.06 m high to the rail centre.
// Both post bottoms rest at Y=0 and the rings face the animal on the +Z side.
export const view=[.39,.29,1];
const {sin,cos,PI}=Math, tau=2*PI;
export function createProp(){
  const {wood,iron,material,rod,tube,random,add,box,finish}=joinery('Village hitching rail',373);
  const hemp=material('Golden flax lead rope',.96);
  const ironBlue='#37444a',edge='#768287',copper='#c7743c',brass='#dfa255',steel='#57636a';
  const railY=1.058, railZ=.045;
  function skin(mat,n,m,sample,flip=false){
    const pos=[],rgb=[],uv=[],idx=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [p,k,s,t]=sample(i/n,j/m,i,j);
      pos.push(...p.toArray());rgb.push(...k.toArray());uv.push(s??i/n,t??j/m);
      const a=j*(n+1)+i,b=a+n+1;
      if(j<m&&i<n)idx.push(...(flip?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b]));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    const norm=g.attributes.normal;
    for(let j=0;j<=m;j++){
      const a=j*(n+1),p=V().fromBufferAttribute(norm,a).add(V().fromBufferAttribute(norm,a+n)).normalize();
      norm.setXYZ(a,p.x,p.y,p.z); norm.setXYZ(a+n,p.x,p.y,p.z);
    }
    add(g,mat,'white',(k,i)=>k.fromArray(rgb,3*idx[i]));
  }
  function log(horizontal,s=0){
    const length=horizontal?2.545:1.31+.018*s,R=horizontal?.104:.123;
    const axis=t=>horizontal?
      V((t-.5)*length,railY-.008*sin(t*PI),railZ+.004*sin(tau*t)):
      V(s*(1+.014*(1-t)+.008*sin(2*tau*t)),length*t,-.101+.013*t);
    const radial=a=>horizontal?V(0,cos(a),sin(a)):V(sin(a),0,cos(a));
    const at=(t,a,off=0,ratio=1)=>{
      const wave=.0035*sin(5*a+7*t+s)+.0024*cos(3*a+12*t)+.0031*cos(8*a+3*t+s);
      const radius=R+wave+(horizontal?.008*(.5-t):.019*(1-t)**4);
      const p=axis(t).addScaledVector(radial(a),ratio*(radius+off));
      if(!horizontal)p.y+=ratio*t**5*(.013*sin(a-.5*s)+.005*cos(3*a+1));
      return p;
    };
    const n=28,m=horizontal?27:19;
    skin(wood,n,m,(u,t,i,j)=>{
      const a=tau*u;
      const col=horizontal?C('#cd8448'):C('#784128').lerp(C('#b56c3a'),Math.min(1,t*3));
      const shade=.955+.069*sin(7*a+3*t)+.065*cos(5*a+4*t)+.038*cos(13*a+5*t);
      const bottom=horizontal?.87+.13*cos(a):.6+Math.min(.4,t*2.3);
      return [at(t,a),col.multiplyScalar(bottom*shade),t*length*.79,u*3+.1*sin(3*t+s)];
    });
    // Hewn bevel, sapwood, end grain rings and two small radial splits.
    for(const end of [0,1]){
      const sign=end?1:-1, cap=horizontal?V(sign,0,0):V(0,sign,0);
      const p=(a,r)=>at(end,a,0,r).addScaledVector(cap,(horizontal||end)?.014:0);
      skin(wood,n,1,(u,v)=>{
        const a=u*tau;
        return [v?p(a,.881):at(end,a),C(v?'#efb770':'#cc8f53'),u,.23*v];
      },!end);
      const radialBands=[.881,.803,.777,.642,.621,.48,.45,.32,.277,.134,.001];
      const hues=['#d99656','#f4bc73','#c9884e','#ecac65','#c68045','#d89458','#bd733a','#df9652','#b26737','#d2894b','#a65f35'];
      skin(wood,n,radialBands.length-1,(u,v,i,j)=>{
        let a=u*tau;
        return [p(a,radialBands[j]+.01*sin(4*a)*sin(PI*v)),C(hues[j]),u*.2,v*.2];
      },!end);
      if(horizontal||end){
        for(const a of [1.6+end+s,4.3+2*end+s]){
          const corners=[[a,.85],[a+.076,.85],[a+.135,.53],[a,.85],[a+.135,.53],[a+.06,.29]];
          const points=corners.flatMap(([q,r])=>p(q,r).addScaledVector(cap,.002).toArray());
          const g=new THREE.BufferGeometry();
          g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.computeVertexNormals();
          add(g,wood,'#653421');
        }
      }
    }
    // Broad knife marks and eccentric grain. Keep the irregular edge of each
    // streak just above the timber surface.
    const grooves=horizontal?28:12;
    for(let i=0;i<grooves;i++){
      const a0=tau*i/grooves,t0=.049+random()*.69,span=.055+random()*.145;
      const width=.016+.027*random();
      const mark=i%4?'#834224':'#f4bd76';
      const strip=[];
      for(let j=0;j<5;j++){
        const t=j/4;
        const a=a0+.041*sin(4*t+i)+.012*sin(7*t);
        const delta=width*(.08+sin(PI*t));
        strip.push(at(t0+span*t,a-delta,.0021),at(t0+span*t,a+delta,.0021));
      }
      const g=new THREE.BufferGeometry().setFromPoints(strip);
      const tri=[];
      for(let i=0;i<8;i+=2)tri.push(i,i+1,i+2,i+1,i+3,i+2);
      g.setIndex(tri);g.computeVertexNormals();add(g,wood,mark);
    }
    function strap(t,width,trim=false){
      const row=[[0,-.007],[0,.006],[.12,.011],[.88,.011],[1,.006],[1,-.007]];
      const shades=trim?['#67351e','#c07137','#e5a45c','#bd692f','#974929','#60371c']:
        [ironBlue,steel,edge,steel,ironBlue,ironBlue];
      skin(iron,24,row.length-1,(u,v,i,j)=>{
        const q=t+(row[j][0]-.5)*width/length;
        return [at(q,u*tau,row[j][1]),C(shades[j])];
      });
      if(!trim){
        for(let j=0;j<4;j++){
          const a=(j+.12)*PI/2;
          rod(at(t,a,.006),at(t,a,.021),.014,.011,brass,iron,6);
        }
      }
    }
    if(horizontal){
      for(const e of [0,1]){
        const sign=e?-1:1;
        strap(e+sign*.029,.079); strap(e+sign*.056,.025,true);
        strap(e+sign*.109,.094); strap(e+sign*.222,.061);
        const x=e?1:-1;
        rod([x,railY,-.24],[x,railY,.183],.032,.032,ironBlue,iron,12);
        for(const z of [-.247,.165]){
          rod([x,railY,z],[x,railY,z+.026],.044,.043,steel,iron,12);
          rod([x,railY,z-.008],[x,railY,z+.034],.028,.027,copper,iron,6);
        }
      }
    }else{
      strap(.102,.092); strap(.155,.024,true);
      strap(.944,.063);
    }
  }
  log(false,-1); log(false,1); log(true);
  for(const x of [-.705,.705]){
    // Short swivel pins carry loose forged tie rings.
    box(x,railY-.015,.158,.092,.127,.043,ironBlue,iron,.015);
    rod([x,railY,.167],[x,railY,.207],.038,.029,copper,iron,10);
    const ring=Array.from({length:16},(_,j)=>{
      const a=j*tau/16;
      return [x+.073*sin(a),railY-.088+.085*cos(a),.228-.017*cos(a)];
    });
    tube(ring,.0135,edge,iron,9,24,true);
    rod([x-.038,railY-.006,.215],[x+.038,railY-.006,.215],.024,.024,steel,iron,10);
    for(const s of [-1,1]){
      rod([x+.038*s,railY-.006,.215],[x+.044*s,railY-.006,.215],.024,.02,brass,iron,8);
    }
  }
  // The ridges on the hemp use a helically shifted cross section instead of
  // three complete tubes per strand. The thick coil is bound with dyed twine.
  function rope(points,segments,r,shade,closed=false){
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    const f=path.computeFrenetFrames(segments,closed);
    const turns=Math.round(path.getLength()/.104);
    const pts=path.getSpacedPoints(segments);
    skin(hemp,9,segments,(u,t,i,j)=>{
      const a=u*tau;
      const twist=(a-turns*t*tau)*3;
      const d=r*(1+.072*cos(twist));
      const p=pts[j].clone().addScaledVector(f.normals[j],d*cos(a)).addScaledVector(f.binormals[j],d*sin(a));
      return [p,C(shade).multiplyScalar(.87+.15*cos(twist))];
    },true);
  }
  const left=-.24;
  for(let i=0;i<4;i++){
    const points=[];
    for(let j=0;j<16;j++){
      const a=j*tau/16;
      const w=.103+.017*i+.015*sin(a*2+i*.3);
      points.push([left+w*sin(a)-.023*cos(a),.599+.296*cos(a)-i*.014+.008*sin(2*a+i),
        .164+i*.031-.029*cos(a)+.016*sin(2*a+i*.4)]);
    }
    rope(points,92,.0168,['#cb8741','#e2a352','#ebb466','#f4c784'][i],true);
  }
  const wrap=[];
  for(let i=0;i<=32;i++){
    const a=(i/32*3.02+.342)*tau;
    wrap.push([left-.062+.0033*i,railY-.007+.127*cos(a),railZ+.129*sin(a)]);
  }
  wrap.unshift([left-.059,.865,.126],[left-.078,.921,.134]);
  wrap.push([left+.051,.937,.162],[left+.022,.847,.236],[left+.003,.84,.201]);
  rope(wrap,126,.018,'#e8b060');
  for(let i=0;i<3;i++){
    const wrap=Array.from({length:14},(_,j)=>{
      const a=j*tau/14;
      return [left-.023+.102*cos(a),.830+.016*i+.007*cos(a),.204+.074*sin(a)];
    });
    tube(wrap,.0106,['#285b61','#367575','#468885'][i],hemp,6,16,true);
  }
  rope([[left-.068,.846,.213],[left-.066,.788,.28],[left-.067,.642,.303],
    [left-.024,.524,.308],[left-.044,.42,.308]],32,.015,'#f2bd71');
  const end=left-.044;
  rod([end,.405,.308],[end+.004,.438,.308],.018,.017,'#336966',hemp,9);
  for(let i=0;i<5;i++){
    const dx=.017*cos(i*tau/5),dz=.017*sin(i*tau/5);
    tube([[end,.406,.308],[end+dx*.55,.39,.308+dz*.44],[end+dx-.005,.365+.01*sin(i*4),.308+dz]],.0055,'#f4c987',hemp,5,3);
  }
  return finish();
}
