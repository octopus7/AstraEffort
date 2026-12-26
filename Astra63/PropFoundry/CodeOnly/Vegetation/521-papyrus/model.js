import * as THREE from 'three';

// 파피루스 · Cyperus papyrus. Root collar / shallow water line at y=0.
export const view = [.38,.204,1];

export function createProp(){
  const group = new THREE.Group();
  group.name='파피루스';
  const {sin,cos,pow,PI,sqrt}=Math, tau=2*PI;
  let state=521297;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const range=(lo,hi)=>lo+(hi-lo)*random();
  const pick=a=>a[Math.floor(a.length*random())];
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=tint=>new THREE.Color(tint);
  const Y=V(0,1,0);
  const mix=(a,b,t)=>a+(b-a)*t;
  const radial=a=>V(cos(a),0,sin(a));
  const move=(a,b,k)=>a.clone().addScaledVector(b,k);
  const cross=(a,b)=>V().crossVectors(a,b).normalize();
  const batches=[];
  function batch(name,roughness){
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
    const b={mat,p:[],c:[],i:[],uv:[],w:[]};
    batches.push(b);
    return b;
  }
  const culms=batch('Papyrus • waxy three-edged culms',.57);
  const foliage=batch('Papyrus • folded bracts and sunlit rays',.73);
  const chaff=batch('Papyrus • ochre spikelets and papery basal sheaths',.85);
  function vertex(m,v,c,u,t,w){
    m.p.push(v.x,v.y,v.z);
    m.c.push(c.r,c.g,c.b);
    m.uv.push(u,t);
    m.w.push(w);
    return m.p.length/3-1;
  }
  function join(m,a,b,wrap=false){
    for(let i=0;i<a.length-(wrap?0:1);i++){
      const k=(i+1)%a.length;
      if(a[i]!==a[k])m.i.push(a[i],a[k],b[i]);
      if(b[i]!==b[k])m.i.push(b[i],a[k],b[k]);
    }
  }
  // A folded blade follows a centreline, with paired shadowed edges and a tapered keel.
  function blade(m,curve,side,depth,width,samples,tones,wind,twist=0){
    let last;
    for(const [t,f] of samples){
      const p=curve(t), w=wind(t);
      const col=t<.46?C(tones[0]).lerp(C(tones[1]),t/.46):C(tones[1]).lerp(C(tones[2]),(t-.46)/.54);
      const roll=side.clone().multiplyScalar(cos(t*twist)).addScaledVector(depth,sin(t*twist));
      const ridge=vertex(m,p,col.clone().multiplyScalar(1.13),.5,t,w);
      let next;
      if(f===0)next=[ridge,ridge,ridge];
      else {
        const b=move(p,depth,-width*f*.55);
        next=[vertex(m,move(b,roll,-width*f),col.clone().multiplyScalar(.58),0,t,w),
          ridge,vertex(m,move(b,roll,width*f),col.clone().multiplyScalar(.87),1,t,w)];
      }
      if(last)join(m,last,next);
      last=next;
    }
  }
  // The stem is a softened triangular prism. Its longitudinal edges turn slightly
  // toward the light, from russet shaded bases to a lime-green collar.
  function culm(base,tip,width,phase,flex,levels){
    const waft=radial(phase), bow=range(.021,.075);
    const path=t=>{
      const p=base.clone().lerp(tip,t*(1.26-.26*t));
      p.y=tip.y*t;
      return p.addScaledVector(waft,bow*sin(PI*t));
    };
    const weight=t=>flex*pow(t,1.64);
    const radius=t=>width*(1-.49*t+.19*pow(t,16)+.10*pow(1-t,10));
    let last;
    const rootTone=C(pick([0x63452f,0x624032,0x58472e]));
    const green=C(pick([0x397739,0x428043,0x317042,0x548333]));
    for(const t of levels){
      const p=path(t),ring=[],k=radius(t);
      const col=t<.29?rootTone.clone().lerp(green,sqrt(t/.29)):green.clone().lerp(C(0x9fbb41),t*.78);
      for(let j=0;j<9;j++){
        const theta=phase+.17*t+Math.floor(j/3)*tau/3+[-.152,.152,PI/3][j%3];
        const q=move(p,radial(theta),k*(j%3===2?.63:1));
        const c=col.clone().multiplyScalar([1.22,1.08,.69][j%3]);
        ring.push(vertex(culms,q,c,j/9,t,weight(t)));
      }
      if(last)join(culms,last,ring,true);
      else{
        for(let j=1;j<8;j++)culms.i.push(ring[0],ring[j],ring[j+1]);
      }
      last=ring;
    }
    for(let j=1;j<8;j++)culms.i.push(last[0],last[j],last[j+1]);
    // Dark, overlapping scale leaves clasp the foot of each otherwise bare culm.
    for(let i=0;i<3;i++){
      const phi=phase+i*tau/3;
      const dist=range(.19,.38), flare=range(.03,.095);
      let lower;
      for(const t of [0,.24,.51,.79,1]){
        const h=t*dist, f=h/tip.y;
        const p=path(f), r=radius(f)*(1.22+.14*sin(PI*t));
        const arc=(1.45-.4*t)*(1-t*t*t);
        const leaf=C(0x412837).lerp(C(i===2?0xb56e36:0x855034),t).lerp(C(0xe1ab53),t**7*.75);
        const row=[];
        for(const dx of [-1,-.54,0,.54,1]){
          if(t===1&&row.length){row.push(row[0]);continue;}
          const q=move(p,radial(phi+arc*dx),r*(1.08-.12*Math.abs(dx)));
          q.addScaledVector(radial(phi+.27*t),flare*t**3);
          row.push(vertex(chaff,q,leaf.clone().multiplyScalar(1.15-.40*Math.abs(dx)),dx*.5+.5,t,
            mix(weight(f),.16,pow(t,4))));
        }
        if(lower)join(chaff,lower,row);
        lower=row;
      }
    }
    return path;
  }
  // Small lance-shaped glumes terminate only some rays of the looser flowering heads.
  function spike(p,d,side,sz,wind,young){
    const q=move(p,d,sz), normal=cross(d,side);
    const bottom=C(young?0x66902d:0x85422a);
    const gold=C(young?0xe0da57:0xe99737);
    const row=[vertex(chaff,p,bottom,.5,0,wind),vertex(chaff,move(p,d,sz*.55).addScaledVector(side,-sz*.102),bottom,0,.55,wind),
      vertex(chaff,move(p,d,sz*.52).addScaledVector(side,sz*.10),gold,1,.52,wind),vertex(chaff,q,gold,.5,1,wind)];
    chaff.i.push(row[0],row[1],row[2],row[1],row[2],row[3]);
    for(const sign of [-1,1]){
      const a=move(p,d,(sign<0?.16:.29)*sz);
      const b=move(a,d,sz*.55).addScaledVector(side,sign*sz*.29).addScaledVector(normal,.07*sz);
      const k=vertex(chaff,a,bottom,.5,0,wind);
      vertex(chaff,move(a,d,.15*sz).addScaledVector(side,sign*.21*sz),gold,1,.34,wind);
      vertex(chaff,b,gold.clone().multiplyScalar(1.18),.6,1,wind);
      chaff.i.push(k,k+1,k+2);
    }
  }
  function crown(tip,axis,r,count,flex,young,phase){
    const u=cross(axis,V(0,0,1)),v=cross(axis,u);
    const along=t=>move(u.clone().multiplyScalar(cos(t)),v,sin(t));
    const growth=young?.87:1;
    // Stiff, broader involucral bracts splay beneath the much finer umbel.
    for(let i=0;i<8;i++){
      const a=phase+i*tau/8+range(-.19,.19),d=along(a),side=cross(axis,d);
      const reach=r*range(.47,.87),drop=r*range(.26,.75);
      const s=move(tip,axis,-.011);
      const handle=t=>move(move(s,d,reach*(1.25*t-.25*t*t)),axis,r*.11*sin(PI*t)-drop*t*t);
      const color=pick([[0x31612f,0x43822f,0x98b43b],[0x335629,0x407a3c,0x78a43b],[0x45612e,0x709736,0xc1c456]]);
      blade(foliage,handle,side,axis,r*range(.029,.048),[[0,.49],[.19,1],[.44,.81],[.74,.52],[1,0]],color,
        t=>mix(flex,.91,t**1.3),range(-.73,.73));
    }
    const shades=young?
      [[0x627b23,0xa1bb32,0xe4da64],[0x457126,0x87b135,0xbdcb3e],[0x48722c,0x8ab93d,0xc5d86a]]:
      [[0x35652a,0x76a936,0xbdca3f],[0x366230,0x5d9a36,0x98b83f],[0x4c722a,0x9bb63d,0xd2c445],
       [0x396a2e,0x88ac2d,0xe3bf4e],[0x406f35,0x6da440,0xacbd3b]];
    for(let j=0;j<count;j++){
      const f=sqrt((j+.43)/count);
      const phi=phase+2.39996323*j+range(-.08,.08);
      const d=along(phi),side=cross(axis,d),reach=r*f*range(.78,1.1);
      const sway=range(-.16,.16)*r;
      const rise=range(.86,1.04)*r*(1-.37*f);
      const sag=r*(f*f*range(.67,1.20))*(young?.69:1);
      const curve=t=>{
        const q=move(tip,axis,rise*t-sag*t*t*t);
        return q.addScaledVector(d,reach*(1.19*t-.19*t*t)).addScaledVector(side,sway*t*t);
      };
      const w=range(.013,.022)*r, flexEnd=range(.91,1)*growth;
      const cap=j%8===0?1:flexEnd;
      const color=pick(shades);
      const weight=t=>mix(flex,cap,t**1.25);
      const normal=move(axis.clone().multiplyScalar(f),d,f-1).normalize();
      blade(foliage,curve,side,normal,w,[[0,.58],[.34,.87],[.61,1],[.84,.66],[1,0]],color,weight,range(-1.23,1.23));
      if(j%2===0){
        const secondary=along(phi+.32);
        const inner=t=>move(move(tip,secondary,r*(.49+.29*f)*t),axis,
          r*(.83*t-(.29+.51*f)*t*t*t));
        blade(foliage,inner,cross(axis,secondary),normal,w*1.22,
          [[0,.72],[.38,1],[.73,.95],[1,0]],[0x1c5737,0x498832,0xb2bc3e],weight,.64);
      }
      if(random()<(young?.18:.56)){
        const tip=curve(1), dir=tip.clone().sub(curve(.84)).normalize();
        spike(tip,dir,side,r*range(.086,.145),cap,young);
        if(j%3===1){
          const off=move(dir,side,.76).normalize();
          spike(curve(.84).lerp(tip,.25),off,normal,r*.095,mix(weight(.84),weight(1),.25),young);
        }
      }
      // Secondary sprays fork on the longer rays and carry russet husks.
      if(j%3!==0&&!young){
        const sign=j%2?-1:1, at=curve(.84), origin=curve(.61).lerp(at,.435);
        const end=move(curve(1),side,r*.127*sign);
        end.addScaledVector(axis,r*(.093*cos(j*1.37)+.038));
        const mid=move(at,side,r*.064*sign).addScaledVector(axis,r*.061);
        const pale=C(color[2]).lerp(C(0xcba241),.37);
        const a=vertex(foliage,origin,C(color[1]),.5,0,mix(weight(.61),weight(.84),.435));
        const b=vertex(foliage,move(mid,side,-r*.0103),pale,0,.54,weight(.84));
        const c=vertex(foliage,move(mid,side,r*.0103),C(color[2]),1,.54,weight(.84));
        const k=vertex(foliage,end,pale,.5,1,cap);
        foliage.i.push(a,b,c,b,k,c);
        if(j%4!==0)spike(end,end.clone().sub(mid).normalize(),side,r*.119,cap,false);
      }
    }
  }
  const clump=[
    // Culm foot, flower head, stalk width, umbel radius and number of rays.
    [-.011,-.05,  -.165,2.10,-.15, .027,.413,79],
    [-.073,.017,  -.714,1.62,.105, .026,.37,69],
    [.07,-.034,   .62,1.81,-.25, .026,.401,76],
    [.03,.062,    .39,1.398,.52, .025,.362,67],
    [-.031,-.096, -.565,1.09,-.53, .022,.29,53],
    [.099,.022,   .484,.859,.545, .021,.273,47],
    [-.062,.085,  -.566,.996,.415, .019,.229,39]
  ];
  for(const [x0,z0,x,h,z,w,r,count] of clump){
    const tilt=V(x-x0,h,z-z0).normalize();
    const axis=V(0,1,0).lerp(tilt,.59).normalize();
    const phase=range(0,tau),tip=V(x,h,z),flex=.34+.146*h;
    culm(V(x0,0,z0),tip,w,phase,flex,[0,.07,.19,.36,.55,.75,.91,.987,1]);
    crown(tip,axis,r,count,flex,h<1.16,phase);
  }
  // Emerging spears with rolled green scale leaves at the waterline.
  for(const [x,z,height] of [[-.32,-.01,.61],[.31,-.24,.74],[.16,.17,.48]]){
    const base=V(x*.4,0,z*.41),tip=V(x,height,z);
    const phase=range(0,tau);
    const path=culm(base,tip,.019,phase,.33,[0,.17,.42,.72,1]);
    for(let i=0;i<4;i++){
      const d=radial(phase+PI*.5*i),side=cross(d,Y);
      const len=range(.092,.223),sweep=range(.041,.097);
      const spear=t=>move(move(path(.72+.28*t),d,.008+sweep*t*t),Y,len*t);
      blade(foliage,spear,side,d,.013,[[0,.64],[.25,1],[.66,.7],[1,0]],[0x326532,0x80a13b,0xd7cd50],
        t=>mix(.19,.68,t),.21);
    }
  }
  for(const {mat,p,c,uv,w,i} of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(w,1));
    g.setIndex(i); g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  return group;
}
