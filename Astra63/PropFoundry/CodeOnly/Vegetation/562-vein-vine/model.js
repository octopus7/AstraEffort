import * as THREE from 'three';

// 붉은 광맥 덩굴. A climbing mineral creeper. The ore-bearing root collar
// is the planting pivot, with the growing tips free above it. Units in m.
export const view=[.26,.222,1];

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
const at=(p,d,s)=>p.clone().addScaledVector(d,s);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const unit=v=>v.clone().normalize();
const {sin,cos,PI,abs,min,max}=Math, TAU=2*PI;
const axis=V(0,1,0), front=unit(V(.22,.06,1));

class Surface {
  constructor(name,roughness,metalness,emissive=0) {
    this.mat=new THREE.MeshStandardMaterial({
      name,roughness,metalness,emissive,side:THREE.DoubleSide,vertexColors:true
    });
    this.p=[];this.c=[];this.uv=[];this.wind=[];this.triangles=[];
  }
  patch(nx,ny,sample,closed=false) {
    const stride=closed?nx:nx+1;
    for(let j=0;j<=ny;j++) for(let i=0;i<stride;i++) {
      const [p,col,weight]=sample(i/nx,j/ny,i,j);
      const a=this.wind.length;
      this.p.push(p.x,p.y,p.z);
      this.c.push(col.r,col.g,col.b);
      this.uv.push(i/nx,j/ny);
      this.wind.push(weight);
      if(j===ny||i===nx) continue;
      const b=a+1-(i===stride-1?stride:0);
      this.triangles.push(a,b,a+stride,a+stride,b,b+stride);
    }
  }
  mesh() {
    const g=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',this.p,3],['color',this.c,3],
      ['uv',this.uv,2],['windWeight',this.wind,1]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    g.setIndex(this.triangles);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.mat);
    mesh.name=this.mat.name;
    return mesh;
  }
}

function frame(dir,guide=front) {
  const d=unit(dir);
  const b=d.clone().cross(abs(d.dot(guide))<.982?guide:V(1,0,0)).normalize();
  const a=b.clone().cross(d).normalize();
  return [a,b];
}

export function createProp() {
  const group=new THREE.Group();
  group.name='붉은 광맥 덩굴';
  let seed=2970311;
  function rnd(a,b) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+(b-a)*seed/4294967296;
  }
  const bark=new Surface('Manganese bark with cinnabar seams',.57,.14);
  const leaf=new Surface('Copper-edged malachite foliage',.46,.045);
  const ore=new Surface('Scarlet mineral vessels',.34,.18,0x600009);
  const ruby=new Surface('Faceted vermilion lode',.266,.12,0x310008);
  const shell=new Surface('Oxidized iron scales and bronze buds',.46,.36);

  // Stable radial frames along each arch. The ribs and the branching red
  // fissure follow the same sweep, taper and wind envelope as the bark.
  function vine(control,rootW,tipW,quality=3,rich=true) {
    const pts=control.map(([x,y,z])=>V(x,y,z));
    const path=new THREE.CatmullRomCurve3(pts);
    const rows=(control.length-1)*quality;
    const ring=[],phase=rnd(0,TAU);
    const theta=rich?[0,.152,.21,.42,1.31,2.28,2.83,3.06,3.25,3.51,4.37,5.23,5.87,6.09]:
      [0,.36,1.61,2.6,3.47,4.83,5.83];
    const palette=rich?[0xff362d,0xbd0721,0x4d1231,0xa64b35,0x302b48,0x211934,
      0x7c2837,0xf71726,0x8d1536,0x673048,0x30294d,0x564566,0x894731,0x9e0528]:
      [0xff3c19,0x8c2130,0x55465b,0x35223b,0x902040,0x34314e,0x8b473f];
    const fluting=rich?[1,.94,.87,1.114,.939,1.085,1.05,.974,.95,1.122,.94,1.048,1.131,.983]:
      [1.05,1.08,.935,1.06,.94,1.072,1.035];
    let prev=front;
    for(let j=0;j<=rows;j++) {
      const u=j/rows,k=min(pts.length-2,Math.floor(j/quality)),f=j/quality-k;
      const o=path.getPoint(u), tangent=path.getTangent(u);
      const [a,b]=frame(tangent,prev);
      prev=a;
      const r=control[k][3]*(1-f)+control[k+1][3]*f;
      const w=rootW+(tipW-rootW)*u**1.68;
      const twist=.55*sin(12*u+phase)+.204*sin(37*u+phase)+rnd(-.164,.164);
      const node=r*(1+.063*cos(PI*2*f)+.055*sin(14*u));
      const circle=theta.map((q,i)=>{
        const t=q+twist;
        const rr=node*fluting[i];
        const p=at(o,a,rr*cos(t)).addScaledVector(b,rr*sin(t));
        const c=C(palette[i],.82+.193*sin(19*u+i*.23));
        if(r<.013&&tipW>.2) c.lerp(C(i%2?0xff3418:0xd30c33),1-r/.013);
        return [p,c,w];
      });
      ring.push({o,r,w,a,b,circle});
    }
    bark.patch(theta.length,rows,(u,v,i,j)=>ring[j].circle[i],true);
    if(rich) {
      ore.patch(1,rows,(u,v,i,j)=>{
        const {o,w,circle}=ring[j];
        const [p]=circle[i===0?theta.length-1:1];
        const q=mix(circle[0][0],p,.47+.33*sin(v*74+phase));
        return [mix(o,q,1.028),C(i===0?0xff5729:0xf30916),w];
      });
      for(let j=3;j<rows-3;j+=6) {
        const side=j%4===1;
        const index=side?[0,1,2,3,4]:[0,13,12,11,10];
        ore.patch(1,4,(u,v,i,k)=>{
          const q=ring[j+Math.floor(k*.66)];
          const p=q.circle[index[k]][0], next=ring[j+Math.floor(k*.66)+1];
          const vertex=mix(p,next.circle[index[k]][0],i*(.127-.111*v));
          return [mix(q.o,vertex,1.035),C(k<2?0xff631b:0xdc131c),q.w];
        });
      }
    }
    return i=>ring[Math.round(i*quality)];
  }

  const leader=vine([
    [0,0,0,.074],[-.09,.151,.019,.064],[-.195,.294,.012,.057],
    [-.208,.468,-.039,.05],[-.084,.635,-.06,.047],[.097,.771,-.073,.043],
    [.172,.922,-.051,.039],[.107,1.074,.005,.034],[-.097,1.218,.052,.031],
    [-.239,1.358,.039,.025],[-.247,1.541,.024,.02],[-.116,1.681,-.005,.015],
    [.046,1.699,.017,.011],[.13,1.601,.041,.008],[.089,1.52,.044,.006],
    [.027,1.527,.041,.004],[.014,1.575,.052,.001]
  ],0,.794,4);
  const right=vine([
    [.009,.012,-.011,.048],[.117,.145,-.021,.046],[.122,.282,.073,.039],
    [.215,.433,.115,.036],[.391,.555,.081,.033],[.488,.709,.066,.029],
    [.46,.887,.023,.027],[.375,.99,-.011,.023],[.354,1.12,-.021,.019],
    [.438,1.227,-.075,.016],[.603,1.252,-.107,.011],[.713,1.19,-.101,.009],
    [.711,1.108,-.055,.006],[.639,1.08,-.018,.004],[.61,1.124,.012,.001]
  ],0,.781,4);
  function shoot(node,data,end=.719,rows=3) {
    return vine([[...node.o.toArray(),node.r*.59],...data],node.w,end,rows,false);
  }
  const left=shoot(leader(3),[
    [-.351,.566,.015,.033],[-.495,.565,.071,.028],[-.603,.471,.092,.023],
    [-.62,.343,.104,.018],[-.557,.293,.113,.012],[-.496,.343,.12,.008],
    [-.514,.403,.126,.004],[-.546,.412,.125,.001]
  ],.604,4);
  const curl=shoot(leader(8),[
    [-.262,1.16,.015,.021],[-.432,1.166,.008,.018],[-.548,1.25,.028,.013],
    [-.578,1.368,.029,.01],[-.524,1.429,.018,.007],[-.456,1.412,.021,.005],
    [-.461,1.359,.037,.001]
  ],.867,4);
  const braid=shoot(leader(1),[
    [-.011,.219,.115,.026],[-.038,.342,.139,.023],[-.163,.438,.024,.019],
    [-.253,.522,-.073,.016],[-.197,.632,-.149,.013],[-.025,.66,-.15,.01],
    [.09,.704,-.015,.009],[.109,.793,-.041,.002]
  ],leader(5).w,4);
  const hook=shoot(right(4),[
    [.573,.568,.051,.016],[.684,.497,.063,.012],[.697,.395,.11,.009],
    [.64,.353,.17,.005],[.611,.401,.191,.001]
  ],.67,4);
  for(let j=0;j<6;j++) {
    const a=j*TAU/6+.25, h=rnd(.095,.158), len=rnd(.201,.308);
    const root=(r,y,offset,w)=>[r*cos(a+offset),y,r*sin(a+offset),w];
    vine([root(.039,h,.31,.033),root(.076,h*.6,.12,.044),
      root(.136,.034,-.11,.035),root(.194,.015,.04,.018),
      root(len,-.002,.198,.003)],0,0,2,false);
  }

  // A bronze-green ivy blade with a folded centre and two raised veins.
  // The lobes and raised veins are displaced in the same local frame.
  function blade(node,offset,width,facing,roll,swing) {
    const d=unit(offset), n0=unit(facing);
    const [n,b]=frame(d,n0);
    const len=offset.length();
    const start=at(node.o,d,node.r*.52);
    const base=at(start,d,len*.24).addScaledVector(n,len*.084);
    const startW=node.w, leafW=startW+.076*(1-startW);
    const endW=max(leafW,.834+min(.166,len*.465));
    const stalk=[start,mix(start,base,.48).addScaledVector(axis,.023),base];
    const r0=min(.012,len*.039);
    bark.patch(6,2,(u,v,i,j)=>{
      const r=r0*(1.1-.51*v),t=TAU*u;
      const p=at(stalk[j],b,cos(t)*r).addScaledVector(n,sin(t)*r);
      return [p,C([0x543545,0xb6292a,0xeb6935,0x784034,0x223749,0x322643][i]),startW+(leafW-startW)*v];
    },true);
    const palette=[
      [0x172b42,0x17665e,0x55a288,0xb1b556],
      [0x321d3d,0x115a6b,0x218a90,0x93b249],
      [0x26203c,0x295457,0x598f6b,0xd49640],
      [0x262740,0x285368,0x378889,0x98b95e]
    ][Math.floor(rnd(0,4))];
    const widths=[.04,.847,.699,1,.605,.693,.345,.164,.014];
    const along=[0,.109,.222,.36,.48,.596,.764,.889,1];
    const lobes=[0,-.169,-.062,-.061,.018,.079,.063,.052,0];
    const columns=[-1,-.90,-.134,-.045,0,.045,.134,.90,1];
    function pos(q,j) {
      const v=along[j], span=width*widths[j]*(1+q*.128*sin(roll*3));
      const arch=.122*sin(v*PI)-swing*v**3;
      const s=span*q,lead=v+lobes[j]*q*q;
      const p=at(base,d,len*.78*lead).addScaledVector(b,s+.179*len*roll*v*v);
      p.y-=len*.145*v**3;
      return p.addScaledVector(n,len*arch+span*(.332*(1-abs(q))+.095*q*q+q*roll*(.28+.78*v)));
    }
    function weight(v) {return leafW+(endW-leafW)*v**1.36;}
    leaf.patch(8,8,(u,v,i,j)=>{
      const q=columns[i],t=along[j];
      const shade=i===0||i===8 ? C(palette[3],.419+t*.587) :
        i===4 ? C(0xff371b,1.13-.19*t) :
        i===3||i===5 ? C(0xc50725) :
        i===2||i===6 ? C(palette[0]).lerp(C(palette[1]),t*.83) :
        C(palette[1]).lerp(C(palette[2]),t);
      if(j===8) shade.lerp(C(0xe29242),.48);
      return [pos(q,j),shade.multiplyScalar(1-.123*q),weight(t)];
    });
    for(const side of [-1,1]) for(const row of [2,4]) {
      // Both veins follow triangular edges in the leaf and fade out at
      // separate lobe tips, with a fine bifurcation near the outer edge.
      const A=pos(.061*side,row),B=pos(.134*side,row),D=pos(.90*side,row+1);
      const m=side>0 ? mix(B,D,.46) : mix(pos(.9*side,row),pos(.134*side,row+1),.5);
      const path=[A,B,m,D];
      const spread=[.034,.035,.023,.002];
      ore.patch(1,3,(u,v,i,j)=>{
        const p=at(path[j],d,(2*u-1)*width*spread[j]).addScaledVector(n,.0011);
        return [p,C([0xff4216,0xf53619,0xe84825,0xd49031][j]),weight(along[row]+(along[row+1]-along[row])*v)];
      });
    }
  }
  const addLeaf=(node,dx,dy,dz,w,roll,swing=.084,back=false)=>
    blade(node,V(dx,dy,dz),w,back?V(-.13,.6,-1):V(.18,.61,1),roll,swing);
  addLeaf(leader(1),-.265,.004,.056,.092,.48);
  addLeaf(leader(2),-.229,.046,-.135,.092,-.44,.095,true);
  addLeaf(leader(2),-.229,-.069,.189,.092,-.46,.041);
  addLeaf(leader(3),.076,-.131,.22,.094,.78,.141);
  addLeaf(leader(4),.211,-.07,.143,.107,-.49);
  addLeaf(leader(4),-.188,.062,-.279,.118,.55,.14,true);
  addLeaf(leader(5),-.125,.095,.185,.095,.37);
  addLeaf(leader(6),.138,-.182,.158,.096,-.51);
  addLeaf(leader(6),.157,.087,-.214,.09,.48,.13,true);
  addLeaf(leader(7),.19,.037,-.188,.087,.19);
  addLeaf(leader(7),-.196,-.027,.204,.105,-.54);
  addLeaf(leader(8),.12,.128,-.216,.084,-.32,.098,true);
  addLeaf(leader(9),.165,-.024,.164,.085,.54);
  addLeaf(leader(10),-.107,.132,-.089,.073,-.29);
  addLeaf(leader(11),.026,.141,-.066,.052,.12);
  addLeaf(right(1),.231,-.056,.166,.104,.49,.092);
  addLeaf(right(2),.193,.072,-.136,.107,-.55,.078,true);
  addLeaf(right(3),.117,-.166,.203,.106,-.17);
  addLeaf(right(4),.184,-.168,-.007,.088,-.52,.113);
  addLeaf(right(5),.221,-.011,.121,.077,.53);
  addLeaf(right(6),-.059,-.136,-.201,.081,-.39,.11,true);
  addLeaf(right(7.5),.151,.063,.079,.082,.48);
  addLeaf(right(9),.143,.174,-.006,.061,-.31);
  addLeaf(left(1),-.043,-.157,.074,.072,.48);
  addLeaf(left(2),-.164,.116,-.101,.089,-.46,.156,true);
  addLeaf(curl(2),-.144,-.133,.101,.082,-.38);
  addLeaf(curl(3),-.153,.014,-.074,.057,.52,.1,true);
  addLeaf(braid(2),.024,-.159,.169,.077,.38);
  addLeaf(hook(2),.095,-.098,-.04,.039,-.4);
  addLeaf(leader(12.75),.119,.045,.012,.048,-.279);
  addLeaf(curl(4),-.072,.094,.051,.047,.337);
  addLeaf(left(3),-.128,-.063,.114,.056,-.59);
  addLeaf(right(10.75),.095,.113,.055,.042,-.42);
  addLeaf(right(2.5),.052,.144,-.145,.068,.378,.086,true);

  // Ruby crystals emerge from overlapping iron scales at the old nodes.
  // Facets are deliberately split at the ridges to keep the cuts sharp.
  function crystal(o,d,len,r,weight,phase) {
    const [a,b]=frame(d);
    const n=6,slant=rnd(-.137,.137),swell=rnd(.025,.086);
    function corner(i,j) {
      const t=phase+TAU*i/n;
      const radius=r*[.65,1,.976,.83,.009][j]*(1+swell*cos(3*t));
      const height=[0,.199,.652+.076*cos(t+phase),.739+.073*cos(t+phase),1][j];
      return at(o,d,len*height).addScaledVector(a,radius*cos(t)+slant*r*height)
        .addScaledVector(b,radius*sin(t)+.214*r*height**3);
    }
    const faces=[0xff1c23,0xb20723,0x73072f,0xf60a24,0x7e0018,0xff281c];
    for(let i=0;i<n;i++) {
      ruby.patch(1,4,(u,v,k,j)=>{
        const hue=C(faces[i]);
        if(j===0) hue.lerp(C(0x400e2c),.82);
        if(j===1) hue.multiplyScalar(.44);
        if(j===3) hue.lerp(C(0xff6832),i%2?.065:.244);
        if(j===4) hue.lerp(C(0xffd184),i%2?.147:.763);
        return [corner(i+k,j),hue.multiplyScalar(k?1.12:.854),weight];
      });
    }
    for(const k of [0,4]) {
      ore.patch(1,3,(u,v,i,j)=>{
        const p=mix(corner(k,j+1),corner(k+1,j+1),i*[.019,.045,.105,.007][j]);
        return [mix(o,p,1.005),C(j===0?0xd72128:0xffab70),weight];
      });
    }
  }
  function socket(node,dir,h,rad,count) {
    const d=unit(dir), [a,b]=frame(d), o=at(node.o,d,node.r*.43);
    const origin=at(o,d,rad*.512);
    shell.patch(10,3,(u,v,i,j)=>{
      const t=u*TAU, w=rad*[.58,1.52,1.36,.53][j];
      const p=at(o,d,rad*[-.4,.32,.75,1.12][j]).addScaledVector(a,w*cos(t)).addScaledVector(b,w*sin(t));
      return [p,C([0x282339,0x552437,0x944b35,0xcf7739][j],i%2?.76:1.085),node.w];
    },true);
    crystal(origin,d,h,rad,node.w,.246);
    for(let j=0;j<count;j++) {
      const t=TAU*j/count+.31;
      const side=a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t));
      const pos=at(o,side,rad*.787).addScaledVector(d,rad*.368);
      const shard=unit(at(d,side,rnd(.508,.782)));
      crystal(pos,shard,h*rnd(.526,.819),rad*rnd(.453,.723),node.w,t);
    }
    for(let j=0;j<7;j++) {
      const t=TAU*j/7;
      const side=a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t));
      const across=unit(d.clone().cross(side));
      const reach=rad*rnd(1.719,2.39);
      shell.patch(2,3,(u,v,i,k)=>{
        const p=at(o,side,rad*[.52,1.426,1.702,1.886][k]).addScaledVector(d,reach*v-.01);
        p.addScaledVector(across,(u*2-1)*rad*[.13,.627,.433,.002][k]);
        if(i===1) p.addScaledVector(side,.221*rad);
        return [p,C([0x28263e,0x652239,0x995039,0xe49945][k],i===1?1.29:.79),node.w];
      });
    }
  }
  socket(leader(0.5),V(.34,.754,.89),.213,.047,4);
  socket(left(1.3333),V(-.229,.943,.14),.257,.056,5);
  socket(leader(6.75),V(.225,.941,.379),.263,.056,4);
  socket(leader(9.25),V(-.713,.759,.11),.163,.038,3);
  socket(right(5.25),V(.576,.739,.177),.195,.046,4);
  socket(right(3),V(.289,.21,-1),.128,.029,3);
  socket(leader(3.75),V(-.32,.82,-.58),.115,.025,3);
  for(const mat of [bark,leaf,ore,ruby,shell]) group.add(mat.mesh());
  return group;
}
