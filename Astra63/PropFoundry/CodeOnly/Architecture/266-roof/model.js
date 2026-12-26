import * as THREE from 'three';

// 기와 용마루. Repeat every 4 m on X. Both skirts sit on 30 degree
// roof planes meeting on the ridge at y=.40, z=0. The toes sit at y=0.
export const view=[.814,.633,1];

export function createProp() {
  const ridge=new THREE.Group();ridge.name='기와 용마루';
  const {PI,sin,cos,abs,pow}=Math, V=(...p)=>new THREE.Vector3(...p);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const colour=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const dye=(a,b,t)=>colour(a).lerp(colour(b),THREE.MathUtils.clamp(t,0,1));
  const clay='Smoke-fired roof tiles', ash='Lime and charcoal bedding', cap='Slate-blue glazed ridge caps';
  let seed=62013;
  function rand() { seed=(seed*16807)%2147483647;return seed/2147483647; }
  const groups=new Map();
  function sheet(name,n,m,point,flip=false){
    if(!groups.has(name)) groups.set(name,{pos:[],uv:[],rgb:[],ix:[]});
    const {pos,uv,rgb,ix}=groups.get(name),base=pos.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m,[p,c]=point(i,j,u,v);
      pos.push(p.x,p.y,p.z);uv.push(u,v);rgb.push(c.r,c.g,c.b);
      if(i<n&&j<m) {
        const a=base+j*(n+1)+i,b=a+1,d=b+n,e=d+1;
        if(flip) ix.push(a,d,b,b,d,e);
        else ix.push(a,b,d,b,e,d);
      }
    }
  }
  // The cover and pan axes follow the fall of the roof. The two
  // independent courses have a relief lip at each leading edge.
  const pitch=Math.sqrt(3)*.5;
  const plane=(s,x,t,h)=>V(x,(.8-t)*.5+h*pitch,s*(pitch*t+.5*h));
  const run=4/12;
  const oxides=[0x435467,0x4d6571,0x495b70,0x394d60,0x696f78,0x4e6277];
  const kiln=()=>oxides[Math.floor(rand()*oxides.length)];
  for(const s of [-1,1]) {
    for(let k=0;k<=12;k++) {
      const x=-2+k*run, left=k===0?0:-1,right=k===12?0:1;
      for(let row=0;row<2;row++){
        const tile=kiln(),patina=rand(), bias=.94+rand()*.104;
        const to=row?.519:.80,from=row?.108:.441;
        const edge=row?.035:.0, width=run*.4992;
        const cross=[
          [from,.008,.29],[from+.032,.035,.53],[lerp(from,to,.61),.036,.93],
          [to-.022,.037,.99],[to-.007,.04,1.17],[to,.031,.95],[to,.007,.61],
          [to,0,.37],[from,0,.27]
        ];
        sheet(clay,k===0||k===12?3:6,cross.length-1,(i,j,u)=>{
          const a=lerp(left,right,u),[t,h,lum]=cross[j];
          const warp=.0031*cos(a*PI)*sin(patina*PI*2)*sin(PI*(t-from)/(to-from));
          const p=plane(s,x+a*width,t,h+edge+pow(abs(a),2.1)*.048+warp);
          const c=colour(tile,lum*bias*(.95-.55*a*a));
          if(j===4||j===5) c.lerp(colour(0xb5aa96),.149+.116*cos(4*a+5*patina));
          if(patina>.545) c.lerp(colour(0x79804b),.77*abs(a)*sin(j*PI/8));
          return [p,c];
        },s>0);
        if(k===0||k===12) sheet(clay,cross.length-1,1,(i,j)=>{
          const [t,h,l]=cross[i];
          return [plane(s,x,j?t:lerp(from,to,.54),j?h+edge:edge+.02),colour(tile,.43+.25*l)];
        });
        if(patina>.68 && k>0 && k<12){
          const sign=patina>.84?1:-1;
          const tip=row?.413+.057*sin(patina*6):.666+.088*cos(patina*16);
          const root=row?.251:.543;
          sheet(clay,3,5,(i,j,u,v)=>{
            const a=sign*(.43+.11*cos(j*1.361+patina)+(u-.5)*(.36+.1*sin(8*j))*(1.02-v))*(1-.15*v);
            const t=lerp(root,tip,v), z=.0391+edge+.048*pow(abs(a),2.1);
            return [plane(s,x+a*width,t,z),dye(0x435241,0x7c824d,sin(PI*u)*(.61-.26*v))];
          },s>0);
        }
      }
    }
    for(let k=0;k<12;k++) for(let row=0;row<2;row++) {
      const x=-2+(k+.5)*run,oxide=kiln(),light=.88+.24*rand();
      const from=row?.105:.403, to=row?.544:.80;
      const lift=row?.018:0;
      const cuff=[
        [from,.068,.37],[from+.077,.076,.56],[to-.061,.083,.92],
        [to-.024,.084,.96],[to-.014,.088,1.17],[to-.004,.087,1.02],
        [to,.08,.82],[to,.062,.54],[to-.008,.056,.25],[from,.046,.19]
      ];
      const lean=(rand()-.5)*.007, scar=rand();
      sheet(clay,9,cuff.length-1,(i,j,u)=>{
        const angle=(u-.5)*PI,[t,r,l]=cuff[j];
        const offset=lean*(to-t);
        const rad=(r+lift)*(1-.015*cos(angle*5+scar*4));
        const p=plane(s,x+rad*sin(angle)+offset,t,.067+lift*.45+rad*cos(angle));
        const c=colour(oxide,light*l*(.51+.714*cos(angle)));
        if(j===5||j===6)c.lerp(colour(0xbab39d),.166+.124*cos(5*angle+scar*18));
        return [p,c];
      },s>0);
      // Dark clay at the contact strips occludes the thin joint between pans.
      for(const face of [-1,1]) sheet(clay,1,2,(i,j,u,v)=>{
        const d=i?.067:0, t=lerp(from,to,v), spread=lerp(.056,.081,v)+lift;
        return [plane(s,x+spread*face,t,d+lift*.45),colour(0x283340,.523+.46*u)];
      });
    }
  }
  // Bedding below the stack. A small scallop follows each rounded cover.
  const bedBase=[
    [-.237,.264,0x46453f],[-.231,.431,0x827963],[-.213,.464,0xc0af90],
    [-.19,.622,0x686455],[.19,.622,0x6e6958],[.213,.464,0xb8ab93],
    [.231,.431,0x8f897b],[.237,.264,0x46453f],[0,.4,0x50483d],[-.237,.264,0x46453f]
  ];
  sheet(ash,96,bedBase.length-1,(i,j,u)=>{
    const [z,y,c]=bedBase[j],a=PI*i/8;
    const ripple=.0047*sin(a*2)+.0023*sin(13*u);
    return [V(-1.993+3.986*u,y+(j===1||j===6?.008*cos(2*a):0),z*(1+ripple*3)),
      colour(c,.946+.068*cos(3*a)+.054*sin(64*u))];
  });
  for(const s of [-1,1]) sheet(ash,bedBase.length-1,1,(i,j)=>{
    const [z,y,c]=bedBase[i];
    return [V(1.993*s,j?.438:y,j?0:z),colour(c,.78)];
  },s<0);
  // Bonded courses of flat ridge tiles, alternating the half bond.
  for(let layer=0;layer<4;layer++){
    const y0=.439+layer*.054,half=.26-layer*.0118;
    const intervals=layer%2?9:8;
    for(let tile=0;tile<intervals;tile++){
      const start=Math.max(-2,-2+tile*.5-(layer%2)*.25);
      const end=Math.min(2,-2+(tile+1)*.5-(layer%2)*.25);
      const val=kiln(), strength=.793+rand()*.207;
      const bow=(rand()-.55)*.011;
      const section=[
        [-1+.045,.003,.72],[-1,.013,.91],[-1,.036,1.082],[-.97,.046,1.333],
        [-.832,.051,.655],[.832,.051,.655],[.97,.046,1.333],[1,.036,1.082],
        [1,.013,.91],[.955,.003,.72],[.873,-.004,.37],[-.873,-.004,.37],[-.955,.003,.72]
      ];
      const x0=start< -1.999?-2:start+.0019, x1=end>1.999?2:end-.0019;
      const point=(i,j)=>{
        const [z,y,lum]=section[j], ratio=[0,.029,.51,.971,1][i];
        const bevel=i===0||i===4;
        const h=y0+y+(bevel?(.023-y)*.36:0)+bow*sin(PI*ratio);
        return [V(lerp(x0,x1,ratio),h,half*z*(bevel?.956:1)),
          colour(val,strength*lum*(bevel?.57:1))];
      };
      sheet(clay,4,section.length-1,point);
      for(const s of [0,4]) sheet(clay,section.length-1,1,(i,j)=>{
        const [p,c]=point(s,i);
        return [j?p:V(p.x,y0+.022,0),c.multiplyScalar(.846)];
      },s===4);
    }
  }
  // Raised barrel caps. The lip sweeps over the next cap, with a
  // shallow turned band catching the light along each lap.
  const capY=.638;
  const crown=(x,a,r)=>V(x,capY+cos(a)*r,sin(a)*r);
  for(let k=0;k<9;k++){
    const x0=-2+k*4/9, x1=-2+(k+1)*4/9;
    const tile=kiln(),oxide=.646+.216*rand(),p=.12+rand();
    const profile=[
      [x0,.199,.39],[x0+.013,.202,.673],[x0+.066,.207,.783],
      [x0+.232,.216,.961],[x1-.087,.222,1.084],[x1-.078,.221,.84],[x1-.057,.225,1.035],
      [x1-.046,.234,1.284],[x1-.023,.235,.986],[x1-.008,.231,1.205],
      [x1,.222,.947],[x1,.195,.453],[x1-.012,.183,.249],[x0,.166,.207]
    ];
    const vertex=(i,j,u)=>{
      const [x,r,lum]=profile[j], ang=(u-.5)*PI;
      const radius=r+.0015*sin(5*ang)*sin(PI*j/13);
      const c=colour(tile,oxide*lum*(.497+.727*Math.sqrt(Math.max(0,cos(ang))))*(1+.105*sin(p*8+9*u)));
      if(j===9||j===10)c.lerp(colour(0xadad9c),.196+.106*cos(ang*4+p*2));
      if(u<.22||u>.78) c.lerp(colour(0x57634a),.104+.117*sin(4*p));
      return [crown(x,ang,radius),c];
    };
    sheet(cap,16,profile.length-1,vertex);
    for(const s of [-1,1]) sheet(cap,profile.length-1,1,(i,j)=>{
      const [p,c]=vertex(0,i,s===1?1:0);
      if(j)p.z*=.75;
      return [p,c.multiplyScalar(.85)];
    },s===1);
  }
  // The ends are recessed. The kiln stamps stay inside the four-metre cut.
  for(const side of [-1,1]){
    const x=2*side;
    const profile=[
      [.195,-.014,0x35414d],[.18,-.002,0x7c8690],[.157,-.002,0x657986],
      [.153,-.011,0x46515e],[.144,-.012,0x313f4d],[.135,-.009,0x85969b],
      [.124,-.019,0x475965],[.079,-.022,0x4c606f],[.065,-.021,0x374450],
      [.051,-.007,0x788898],[.035,-.003,0x6e7c88],[0,-.003,0x657983]
    ];
    sheet(cap,24,profile.length-1,(i,j,u)=>{
      const [r,d,c]=profile[j];
      return [crown(x+d*side,(u-.5)*PI,r),colour(c)];
    },side<0);
    for(let n=0;n<7;n++) {
      sheet(cap,4,4,(i,j,u,v)=>{
        const a=PI*((n+.5)/7-.5)+(u-.5)*.32*pow(.0003+sin(v*PI),.574);
        const radius=.067+.06*v;
        const depth=-.021+.012*sin(v*PI)*sin(u*PI);
        return [crown(x+side*depth,a,radius),dye(0x465765,0x84959e,sin(PI*u))];
      });
    }
  }
  for(const [name,b] of groups){
    const geometry=new THREE.BufferGeometry();
    for(const [key,array,count] of [['position',b.pos,3],['uv',b.uv,2],['color',b.rgb,3]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(array,count));
    geometry.setIndex(b.ix);geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name,metalness:.014,roughness:name===cap?.48:name===ash?.89:.626,
      vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;ridge.add(mesh);
  }
  return ridge;
}
