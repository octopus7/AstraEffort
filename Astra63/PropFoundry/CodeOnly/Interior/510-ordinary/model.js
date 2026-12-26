import * as THREE from 'three';

// 나무 바닥 발판. A free standing wooden doorstep or duckboard, ~1.24 × .74 m.
// Long grain and walking edge run along X. Four runner pads meet y=0.
// Position by the centre between the two runners. Deck height is 155 mm.
export const view=[1,.75,1];

const {sin,cos,abs,min,max,PI,exp,sqrt}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const clamp=x=>min(1,max(0,x));

// Hand-placed heartwood knots, elliptical growth rings and interrupted dark
// grain. Each of the five upper boards has its own strip in a single small atlas.
function makeGrain(){
  const knots=[
    [[.356,.62,.91],[.815,.235,.46]],
    [[.76,.39,.94]],
    [[.265,.16,.55],[.654,.65,.77]],
    [[.533,.41,1.05],[.07,.736,.4]],
    [[.167,.44,.63],[.673,.17,.42]],
    [[.19,.65,.56],[.728,.1,.86]], [[.43,.68,.63]], []
  ];
  const W=768,H=96,raw=new Uint8Array(W*H*8*4);
  const mark=(a,b,x)=>clamp((x-a)/(b-a));
  for(let row=0;row<8;row++)for(let i=0;i<H;i++)for(let j=0;j<W;j++){
    const u=j/(W-1),v=i/(H-1),q=row*3.412;
    const wave=sin(u*PI*3.3+q+cos(8*v-q)*.44);
    let g=v+.049*wave+.021*sin(u*16+v*9-q)+.008*cos(u*27+2*q+5*v);
    let stain=0;
    for(const [x,y,scale] of knots[row]){
      const a=(u-x)*4.9/scale,b=(v-y)/scale;
      const d=sqrt(a*a+b*b)+.006*sin(23*b+q);
      const sway=exp(-a*a*4.9-b*b*7.4);
      g-=b*.86*sway;
      const rings=sin(d*62+cos(a*14+q)*.55);
      stain+=(-42*max(0,rings)**4+13*sin(d*38))*clamp((.32-d)*7);
      stain-=61*clamp((.106-d)*39)+27*clamp((.055-d)*31);
    }
    if(row===7)g=.53*sqrt((u-.53)**2*1.64+(v-1.24)**2)+.013*sin(u*11+3*v)+.005*cos(u*22+5*v);
    const f=g*PI*15.9+q+.56*sin(21*g+u*3.2);
    const broad=sin(f+.17*sin(f*2));
    const streak=(.35+.65*mark(-.5,.7,sin(8*u+q+cos(v*23))));
    const pencil=max(0,cos(f*2.4+u*5.3+cos(f*.63)))**11;
    const dark=max(0,broad)**6;
    const gleam=max(0,sin(f-.72))**8;
    let value=226+8*sin(g*16+q)+8*cos(g*6+u*9)+4*sin(u*8+v*13+q);
    value+=stain+streak*(14*gleam-28*dark-19*pencil);
    if(row===7)value-=29*max(0,cos(49*g+.3*sin(7*u)))**6;
    if(row<7){
      const edge=min(u,1-u);
      value-=14*exp(-edge*48);
      // Short season checks, a few of which reach the edges.
      for(let crack=0;crack<2;crack++){
        const at=crack?1-u:u;
        const limit=.041+.033*(1+sin(row*9+crack));
        if(at<limit){
          const y=.49+.285*cos(q+crack*7.4)+sin(at*80+q)*.014+sin(at*205+q)*.006;
          const width=.026*(1-at/limit)+.005;
          value-=91*clamp(1-abs(y-v)/width)+21*clamp(1-abs(y-v)/(.022+width));
          value+=18*clamp(1-abs(y-v-width)/.012);
        }
      }
    }
    const k=((row*H+i)*W+j)*4;
    const warm=clamp((221-value)/113);
    raw[k]=max(0,min(255,value+5*warm));
    raw[k+1]=max(0,min(255,value-11*warm));
    raw[k+2]=max(0,min(255,value-21*warm));
    raw[k+3]=255;
  }
  const tex=new THREE.DataTexture(raw,W,8*H,THREE.RGBAFormat);
  tex.name='Planed oak and cut end grain';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipMapLinearFilter;tex.magFilter=THREE.LinearFilter;
  tex.needsUpdate=true;return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='나무 바닥 발판';
  const finished=[];
  function batch(name,roughness,metalness=0,map=null){
    const p=[],n=[],c=[],u=[],idx=[];
    const g=new THREE.BufferGeometry();
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map}));
    mesh.name=name;root.add(mesh);
    function add(v,normal,color,uv){
      p.push(...v.toArray());n.push(...normal.toArray());c.push(color.r,color.g,color.b);u.push(...uv);
      return p.length/3-1;
    }
    finished.push(()=>{
      for(const [key,array,d] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(array,d));
      g.setIndex(idx);
    });
    return {add,tri:(a,b,c)=>idx.push(a,b,c),quad:(a,b,c,d)=>idx.push(a,b,c,a,c,d)};
  }
  const oak=batch('Hand-smoothed amber oak',.76,0,makeGrain());
  const hardware=batch('Peened clout nails and oxidised rims',.57,.57);
  const dowel=batch('Dark oak tenons and split wedges',.88);
  let seed=510;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function uv(row,a,b){return [.003+.994*clamp(a),(row+.024+.952*clamp(b))/8];}

  // Eight-sided planks with paired bevel rings, curved edge wear, softened
  // end cuts and an optional arched relief underneath the two runners.
  function plank({p,len,width,height,b=.007,color,row,across=false,arch=false,deck=false}){
    const phase=2.1*row+random()*3,half=width*.5,high=height*.5;
    const local=(x,y,z)=>across?V(z,y,-x):V(x,y,z);
    const sections=[-len*.5,-len*.5+b*.34,-len*.5+b];
    for(let i=1;i<32;i++)sections.push((len-2*b)*(i/32-.5));
    sections.push(len*.5-b,len*.5-b*.34,len*.5);
    const cuts=Array.from({length:deck?4:2},()=>[.05+random()*.90,.018+random()*.043,random()>.5?1:-1]);
    function ring(x){
      const t=x/len+.5;
      const s=max(0,(abs(x)-len/2+b)/b);
      const inset=b*(1-sqrt(max(0,1-s*s)));
      const bevel=b-inset*.64;
      const wave=deck?.0019*sin(x*12+phase)+.0013*sin(x*27+phase):.0008*cos(x*19+phase);
      const foot=arch?.039*(1-(clamp((abs(x)-.156)/.119)**2)*(3-2*clamp((abs(x)-.156)/.119))):0;
      const rise=deck?.0013*cos(t*10+phase):0;
      const shift=deck?.0014*cos(phase+23*x):0;
      const edge=half-inset+wave;
      const t0=high+rise-inset,l0=-high+foot+inset;
      let plus=bevel,minus=bevel;
      for(const [q,span,side] of cuts){
        const chip=clamp(1-abs(t-q)/span)**2*b*1.6;
        if(side>0)plus+=chip;else minus+=chip;
      }
      const points=[
        [t0,-edge+minus], [t0+.0013,0], [t0,edge-plus],
        [t0-plus*.29,edge-plus*.25],[t0-plus,edge],[l0+bevel,edge],
        [l0,edge-bevel],[l0,-edge+bevel],[l0+bevel,-edge],
        [t0-minus,-edge],[t0-minus*.29,-edge+minus*.25]
      ];
      return points.map(([y,z],i)=>{
        const tilt=deck?.014*cos(phase)*z:0;
        const skew=deck?z*.031*sin(phase+x*3):0;
        const pos=p.clone().add(local(x+skew,y+tilt,z+shift));
        const tone=(i===3||i===10?1.14:i===4||i===9?.75:i===5||i===8?.54:i>5&&i<8?.64:1);
        const colorAt=C(color).multiplyScalar(tone*(1+.032*cos(phase+x*8)+.046*random()-.05*s));
        return {pos, y,z,t,colorAt,s};
      });
    }
    const rings=sections.map(ring),cnt=rings[0].length;
    for(let j=0;j<cnt;j++){
      const next=(j+1)%cnt;
      let last;
      for(let i=0;i<rings.length;i++){
        const pts=rings[i],a=pts[j],d=pts[next];
        const acrossEdge=d.pos.clone().sub(a.pos);
        const along=rings[min(rings.length-1,i+1)][j].pos.clone().sub(rings[max(0,i-1)][j].pos);
        const normal=acrossEdge.cross(along).normalize();
        const edgeNormal=local(Math.sign(a.t-.5),0,0);
        normal.lerp(edgeNormal,.48*a.s).normalize();
        const pair=[a,d].map(pt=>{
          const sideFace=j===4||j===8;
          const boardUV=sideFace?uv(5+(row%2),pt.t,pt.y/height+.5):uv(row,pt.t,pt.z/width+.5);
          return oak.add(pt.pos,normal,pt.colorAt,boardUV);
        });
        if(last)oak.quad(last[0],last[1],pair[1],pair[0]);
        last=pair;
      }
    }
    for(const sign of [-1,1]){
      const points=sign<0?rings[0]:rings[rings.length-1];
      const normal=local(sign,0,0);
      const centre=oak.add(p.clone().add(local(sign*len/2,0,0)),normal,C(color).multiplyScalar(.89),uv(7,.5,.5));
      const outline=points.map(pt=>oak.add(pt.pos,normal,pt.colorAt.clone().multiplyScalar(.91),uv(7,.5+pt.z/width,.5+pt.y/height)));
      for(let i=0;i<cnt;i++){
        const a=outline[i],d=outline[(i+1)%cnt];
        if(sign>0)oak.tri(centre,a,d);else oak.tri(centre,d,a);
      }
    }
    return x=>{
      const h=high+.0013*cos((x/len+.5)*10+phase);
      return q=>p.y+h+.0012*(1-abs(q/half))+.014*cos(phase)*q;
    };
  }
  // Lathed heads vary subtly in shape and tonality. Each sits in a dished,
  // darkened counterbore. The short shaft disappears into the top board.
  function fastener(p,scale,side=0){
    const count=side?10:8,angle=random()*PI;
    const part=side?dowel:hardware;
    const profile=side?[[.018,-.007,0x4e2e1b],[.018,.003,0x653a1e],[.014,.006,0xac6a34],[0,.006,0xa36231]]:
      [[.0146,-.003,0x412d20],[.013,.0008,0x392921],[.0105,.0017,0x4a4340],[.0095,.003,0x837263],[.0065,.0045,0x594d43],[0,.0048,0x605248]];
    let last;
    const aim=(x,y,z)=>side?V(side*y,-side*x,z):V(x,y,z);
    for(let j=0;j<profile.length;j++){
      const [radius,h,tone]=profile[j];
      const rim=[];
      for(let i=0;i<count;i++){
        const t=angle+2*PI*i/count;
        const slope=j?j===1?.81:j===2?.6:.21:1;
        const norm=aim(cos(t)*slope,1-slope,sin(t)*slope).normalize();
        if(!radius)norm.copy(aim(0,1,0));
        const pos=p.clone().add(aim(cos(t)*radius*scale,h*scale,sin(t)*radius*scale));
        rim.push(part.add(pos,norm,C(tone).multiplyScalar(.84+.22*random()),[.5+cos(t)*.49,.5+sin(t)*.49]));
      }
      if(last)for(let i=0;i<count;i++){
        const k=(i+1)%count;
        if(radius)part.quad(last[i],rim[i],rim[k],last[k]);
        else part.tri(last[i],rim[i],last[k]);
      }
      last=rim;
    }
  }
  for(const side of [-1,1]){
    plank({p:V(side*.516,.0545,0),len:.716,width:.133,height:.109,b:.009,
      color:0x88512b,row:side>0?5:6,across:true,arch:true});
    plank({p:V(0,.0765,side*.243),len:.92,width:.061,height:.058,b:.006,
      color:0x82512d,row:side>0?6:5});
    for(const z of [-.243,.243])fastener(V(side*.5825,.0765,z),1.09,side);
  }
  const boards=[0xb9783f,0xcf8d4e,0xbe7a43,0xcd8a48,0xb6743d];
  for(let i=0;i<5;i++){
    const z=(i-2)*.154;
    const ht=plank({p:V([.004,-.004,.003,-.006,.003][i],.1315,z),
      len:[1.234,1.239,1.241,1.234,1.232][i],width:.137,height:.048,b:.006,
      color:boards[i],row:i,deck:true});
    for(const side of [-1,1]){
      const x=side*.493+random()*.009-.0045;
      const dz=(i%2?1:-1)*side*.013+random()*.005;
      fastener(V(x,ht(x)(dz),z+dz),.95+.12*random());
    }
  }
  for(const finalize of finished)finalize();
  return root;
}

