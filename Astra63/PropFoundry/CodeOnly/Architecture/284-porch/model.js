import * as THREE from 'three';

// 나무 계단참 | half-storey landing for a 3 m timber house.
// A 2.0 × 1.6 m bay, floor origin at the centre of the four feet.
// Both runs meet the deck at Y=1.50, Z=±0.80, with a 1.54 m clear opening.
export const view=[.71,.56,1];

const tau=Math.PI*2;
const {sin,cos,abs,min,max,pow,hypot}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tone=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
const rand=k=>{const n=sin(132.279*k+1.85)*7824.87;return n-Math.floor(n);};
const wrap=x=>x-Math.round(x);

// A small, endlessly repeating cut of oak. The grain divides around the eyes.
function oak(end=false) {
  const W=end?128:256,H=end?128:512, pixels=new Uint8Array(W*H*4);
  const eyes=[[.17,.54,.072],[.61,.77,.053],[.76,.133,.083],[.34,.322,.036]];
  for(let j=0,p=0;j<H;j++) for(let i=0;i<W;i++,p+=4) {
    const u=i/W,v=j/H;
    let value;
    if(end) {
      const dx=u-.412,dz=v-.355,a=Math.atan2(dz,dx);
      const r=hypot(dx,dz*1.15)*(1+.043*sin(4*a+.7)+.021*cos(6*a));
      const phase=tau*(r*12.3+.31*cos(r*14));
      value=.79+.084*sin(phase)-.2*pow(max(0,cos(phase)),6)+.043*sin(3*phase);
      if(r>.2 && abs(sin(a*2+.09*sin(17*r)))<.022) value*=.6;
    } else {
      let x=u+.015*sin(tau*(v+2*u))+.014*cos(tau*(v*2+u))+.005*sin(tau*(v*5-u));
      let knot=0;
      for(const [cx,cy,r] of eyes) {
        const dx=wrap(u-cx)/r,dz=3.07*wrap(v-cy)/r,rr=hypot(dx,dz);
        if(rr>3.3) continue;
        const w=Math.exp(-rr*rr*.62);
        x+=dx*r*w*1.29;
        knot+=w*(.08-.14*cos(17*rr))-.41*max(0,1-rr*2.1);
      }
      const wave=tau*x,phase=wave*19+.71*sin(3*wave-2*v*tau)+.49*sin(6*wave);
      const split=pow(max(0,sin(phase+.24*sin(7*wave))),6);
      value=.78+.049*sin(3*wave)+.075*cos(7*wave+sin(v*tau))+.067*cos(phase)
        -.145*split+.027*sin(phase*3+.33*sin(tau*v*7))+.021*sin(41*wave+tau*v)+knot;
    }
    value=max(.19,min(1,value));
    pixels[p]=255*value;
    pixels[p+1]=255*value*(.87+.13*value);
    pixels[p+2]=255*value*(.79+.21*value);
    pixels[p+3]=255;
  }
  const texture=new THREE.DataTexture(pixels,W,H,THREE.RGBAFormat);
  texture.name=end?'Saw cut oak rings':'Sawn English oak grain';
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.anisotropy=4;
  texture.needsUpdate=true;
  return texture;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='나무 계단참';
  function batch(name,roughness,metalness,map=null) {
    return {pos:[],uv:[],col:[],idx:[],mat:new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true})};
  }
  const wood=batch('Seasoned warm oak',.74,0,oak());
  const ends=batch('Exposed oak end grain',.83,0,oak(true));
  const iron=batch('Blued iron straps and nail heads',.43,.59);
  const at=(b,p,c,u=0,v=0)=>{
    b.pos.push(p.x,p.y,p.z);
    b.uv.push(u,v);
    b.col.push(c.r,c.g,c.b);
    return b.pos.length/3-1;
  };
  const connect=(b,i,j,k,l)=>b.idx.push(i,j,k,i,k,l);
  let serial=0;
  function axes(y) {
    const x=abs(y.z)>.4 ? V(1,0,0) : y.clone().cross(V(0,0,1)).normalize();
    const z=x.clone().cross(y).normalize();
    return [x,z];
  }
  // The local Y axis follows the grain, including on the diagonal braces.
  // All arrises have a small cut. Extra rings define mouldings and wear.
  function timber(a,b,width,depth,hex,profile=null,material=wood) {
    const v0=V(...a),dir=V(...b).sub(v0),len=dir.length();
    dir.normalize();
    const [right,front]=axes(dir);
    const k=serial++,du=rand(k),dv=rand(k+180);
    const metallic=material===iron;
    const hw=width*.5,hd=depth*.5;
    const deckPlank=width===.072;
    const bevel=deckPlank?.009:min(.014,min(hw,hd)*.19);
    const q=min(.014,bevel*.95,len*.09);
    const cutX=1-q/hw,cutZ=1-q/hd;
    const rings=profile||[
      [0,cutX,cutZ,.8],[q*.36,1-q*.32/hw,1-q*.32/hd,1.12],
      [q,1,1,1.02],[len*.53,1,1,.98],[len-q,1,1,1.05],
      [len-q*.36,1-q*.32/hw,1-q*.32/hd,1.15],[len,cutX,cutZ,.9]
    ];
    const makePoint=(u,v,w)=>v0.clone().addScaledVector(right,u).addScaledVector(dir,v).addScaledVector(front,w);
    let prev;
    for(let j=0;j<rings.length;++j) {
      const [t,sx,sz,light]=rings[j];
      const x=hw*sx,z=hd*sz,o=min(bevel,.49*x,.49*z);
      const coords=[[-x+o,z],[x-o,z],[x,z-o],[x,-z+o],[x-o,-z],[-x+o,-z],[-x,-z+o],[-x,z-o]];
      const points=coords.map(([u,w])=>makePoint(u,t,w));
      const row=[];
      let distance=0;
      for(let i=0;i<8;++i) {
        const n=(i+1)%8;
        const tint=(i%2 ? 1.11:1)*(.935+.108*rand(k+21*i))*light;
        const worn=i===5 || i===7;
        const sideA=deckPlank && worn ? (i===5?.48:1.13):1;
        const sideB=deckPlank && worn ? (i===5?1.13:.48):1;
        const edgeTint=1+(metallic ? .04:.086)*sin(1.73*j+3*i+k);
        const v=dv+t*.413;
        const l=at(material,points[i],tone(hex,tint*edgeTint*sideA),du+distance,v);
        distance+=points[i].distanceTo(points[n])*1.96;
        const r=at(material,points[n],tone(hex,tint*(2-edgeTint)*sideB),du+distance,v);
        if(j) connect(material,prev[i][0],prev[i][1],r,l);
        row.push([l,r]);
      }
      prev=row;
      if(!j||j===rings.length-1) {
        const cap=metallic?iron:ends;
        const center=at(cap,makePoint(0,t,0),tone(hex,.94),.5,.5);
        const face=points.map((p,i)=>at(cap,p,tone(hex,.98),.5+.48*coords[i][0]/x,.5+.48*coords[i][1]/z));
        for(let i=0;i<8;i++) {
          const m=face[i],n=face[(i+1)%8];
          cap.idx.push(center,j?m:n,j?n:m);
        }
      }
    }
  }
  function strap(a,b,w,d,hex=0x454149) {
    const L=V(...a).distanceTo(V(...b));
    timber(a,b,w,d,hex,[[0,.95,.95,.62],[.005,1,1,1.21],[L-.005,1,1,.95],[L,.95,.95,1.44]],iron);
  }
  function fastener(p,normal,r,peg=false) {
    const axis=V(...normal),[right,front]=axes(axis),origin=V(...p);
    const profile=peg ? [[-.09,1,0x553224],[.10,.95,0x72432c],[.21,.79,0x946043]]:
      [[-.12,1,0x25232e],[.12,1,0x403941],[.21,.83,0x5f5c62],[.33,.66,0x817d7a]];
    const material=peg?ends:iron;
    const start=tau*rand(++serial);
    let previous;
    for(const [height,scale,c] of profile) {
      const row=[];
      for(let i=0;i<8;i++) {
        const a=tau*i/8+start;
        const v=origin.clone().addScaledVector(axis,height*r).addScaledVector(right,r*scale*sin(a)).addScaledVector(front,r*scale*cos(a));
        row.push(at(material,v,tone(c),.5+.46*sin(a),.5+.46*cos(a)));
      }
      if(previous) for(let i=0;i<8;i++) connect(material,previous[i],previous[(i+1)%8],row[(i+1)%8],row[i]);
      previous=row;
    }
    for(let i=1;i<7;i++) material.idx.push(previous[0],previous[i],previous[i+1]);
  }
  const oakTones=[0x834626,0x91552f,0x874e2e,0x824827];
  const floorTones=[0xbb7841,0xb36f3e,0xc0804b,0xac6636,0xb77845,0xb06c3d,0xc4834a,0xb67442];
  const sides=[-1,1];
  for(const sx of sides) for(const sz of sides) {
    const x=sx*.866,z=sz*.68;
    const shade=oakTones[(sx+1)+(sz+1)*.5];
    timber([x,0,z],[x,2.421,z],.18,.18,shade,[
      [0,.92,.92,.48],[.019,1,1,.53],[.13,1,1,.66],[.21,.97,.97,.77],
      [.59,.99,.99,1.02],[.87,.995,.995,.94],[1.197,1,1,.77],
      [1.427,1,1,.9],[1.53,1,1,1.1],[1.576,.93,.93,.91],[1.61,.9,.9,.93],
      [1.94,.91,.91,1.13],[2.252,.9,.9,.94],[2.286,1,1,1.14],
      [2.36,1,1,.86],[2.407,1.03,1.03,.8],[2.421,1.03,1.03,.74]
    ]);
    // A pyramid cap sheds water. The end grain is visible on the small flat.
    timber([x,2.406,z],[x,2.532,z],.225,.225,0xac6534,[
      [0,.83,.83,.6],[.014,.99,.99,.93],[.026,1,1,1.13],[.058,1,1,1],
      [.069,.95,.95,1.12],[.119,.38,.38,1.05],[.126,.26,.26,.96]
    ]);
    strap([x,0,z],[x,.125,z],.192,.192);
    strap([x,1.49,z],[x,1.556,z],.195,.195);
    strap([x,2.33,z],[x,2.404,z],.196,.196);
    for(const [cy,cw,r] of [[.074,.096,.019],[1.523,.0975,.013],[2.369,.098,.014]]) {
      fastener([x,cy,z+sz*cw],[0,0,sz],r);
      fastener([x+sx*cw,cy,z],[sx,0,0],r);
    }
    // Four-way bracing under the landing. Through pegs mark the joints.
    timber([x-sx*.022,.704,z],[x-sx*.527,1.305,z],.129,.14,shade);
    timber([x,.736,z-sz*.025],[x,1.277,z-sz*.421],.132,.122,shade);
    fastener([x,.797,z+sz*.089],[0,0,sz],.023,true);
    fastener([x+sx*.089,.84,z],[sx,0,0],.021,true);
    fastener([x-sx*.47,1.277,z+sz*.096],[0,0,sz],.022,true);
    fastener([x+sx*.09,1.272,z-sz*.38],[sx,0,0],.023,true);
    // Flat iron tie across the joint, with a pair of hammered heads.
    const center=x-sx*.07;
    strap([center,1.3,z+sz*.096],[center,1.382,z+sz*.096],.271,.021);
    for(const dx of [-.088,.088]) fastener([center+dx,1.341,z+sz*.1065],[0,0,sz],.022);
  }
  for(const s of sides) {
    timber([-.787,1.323,.68*s],[.787,1.323,.68*s],.218,.192,0x87502b);
    timber([.866*s,1.323,-.603],[.866*s,1.323,.603],.18,.218,0x864826);
    timber([s*.866,1.464,-.59],[s*.866,1.464,.59],.178,.072,0xa36337);
  }
  for(const x of [-.572,0,.572]) timber([x,1.345,-.59],[x,1.345,.59],.119,.168,0x6d3926);
  for(let k=0;k<8;++k) {
    const z=(k-3.5)*.2+(k===0?-.003:k===7?.003:0);
    timber([-.776,1.464,z],[.776,1.464,z],.072,(k===0||k===7)?.194:.19,floorTones[k]);
    for(const x of [-.572,.572]) fastener([x,1.5,z+.009*sin(9*k+x)],[0,1,0],.0118);
  }
  for(const s of sides) {
    const x=s*.866;
    timber([x,1.632,-.614],[x,1.632,.614],.098,.094,0x995b33);
    timber([x,2.295,-.612],[x,2.295,.612],.093,.135,0x925029);
    timber([x,2.373,-.59],[x,2.373,.59],.158,.073,0xb9733c);
    for(let i=-2;i<=2;++i) {
      const z=.198*i;
      timber([x,1.675,z],[x,2.237,z],.087,.087,i%2?0x96552d:0xa76135,[
        [0,1,1,.75],[.087,1,1,.91],[.104,.91,.91,1.1],[.113,.73,.73,.73],
        [.178,.74,.74,.98],[.285,.86,.86,1.1],[.396,.75,.75,.96],
        [.447,.73,.73,.85],[.468,.94,.94,1.08],[.48,1,1,.92],[.562,1,1,.69]
      ]);
    }
    for(const side of sides) {
      fastener([x+s*.05,1.631,side*.513],[s,0,0],.016,true);
      fastener([x+s*.048,2.295,side*.514],[s,0,0],.016,true);
    }
  }
  for(const batch of [wood,ends,iron]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(batch.pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(batch.col,3));
    g.setIndex(batch.idx);
    g.computeVertexNormals();
    root.add(new THREE.Mesh(g,batch.mat));
  }
  return root;
}
