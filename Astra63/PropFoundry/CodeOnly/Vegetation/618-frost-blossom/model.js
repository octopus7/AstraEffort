import * as THREE from 'three';

// 서리 유리꽃 • A tuft of frost glass flowers. The rhizome and all shoots
// share a fixed attachment at the origin. Dimensions are in metres.
export const view=[.225,.298,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='서리 유리꽃';
  const {PI,cos,sin,pow,abs}=Math, TAU=2*PI;
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  const up=vec(0,1,0),right=vec(1,0,0);
  const shade=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const mix=THREE.MathUtils.lerp;
  const palette=(colors,t,k=1)=>{
    const s=THREE.MathUtils.clamp(t,0,1)*(colors.length-1),i=Math.min(colors.length-2,Math.floor(s));
    return shade(colors[i]).lerp(shade(colors[i+1]),s-i).multiplyScalar(k);
  };
  const batch=(name,rough,glow=0)=>({name,rough,glow,p:[],c:[],uv:[],w:[],index:[]});
  const stem=batch('Peacock blue pedicels',.59);
  const leaf=batch('Waxed jade and indigo blades',.43);
  const glass=batch('Glacial crystal perianth',.265,0x030f1c);
  const frost=batch('Hoarfrost dendrites and rims',.29,0x082235);
  const honey=batch('Amber pollen prisms',.24,0x54200a);

  function vertex(b,p,c,w,u,v) {
    const i=b.w.length;
    b.p.push(p.x,Math.max(0,p.y),p.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v);
    b.w.push(THREE.MathUtils.clamp(w,0,1));return i;
  }
  function tile(b,strips,segments,point,tint,weight) {
    const base=b.w.length;
    for(let i=0;i<=strips;i++)for(let j=0;j<=segments;j++) {
      const t=i/strips,s=j/segments;
      vertex(b,point(t,s,i,j),tint(t,s,i,j),weight(t,s),t,s);
      if(i&&j) {
        const d=base+i*(segments+1)+j,a=d-segments-2;
        if((i+j)%2) b.index.push(a,d-1,a+1,a+1,d-1,d);
        else b.index.push(a,d-1,d,d,a+1,a);
      }
    }
  }
  function findBasis(n) {
    const u=right.clone().addScaledVector(n,-right.dot(n));
    if(u.lengthSq()<.01)u.copy(up).addScaledVector(n,-up.dot(n));
    u.normalize();
    const v=n.clone().cross(u);
    return a=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
  }
  function pipe(b,curve,radius,pigment,weight,sections=9,sides=7) {
    const rings=Array.from({length:sections+1},(_,i)=>{
      const t=i/sections;
      return {center:curve.getPoint(t),basis:findBasis(curve.getTangent(t))};
    });
    tile(b,sections,sides,(t,s,i)=>rings[i].center.clone().addScaledVector(rings[i].basis(TAU*s),radius(t)),
      (t,s)=>palette(pigment,t,.84+.16*cos(TAU*(s-.77))+.08*cos(3*TAU*s)),weight);
  }
  // Flat, polished faces on each pollen head, dew bead and bud core.
  function prism(b,o,n,r,h,colors,weight,sides=6) {
    const radial=findBasis(n);
    const layers=[[0,.07],[.31,.91],[.68,1],[1,.018]];
    for(let k=0;k<sides;k++) {
      const a=k/sides*TAU;
      tile(b,3,1,(t,s,i)=>{
        const [z,w]=layers[i];
        return o.clone().addScaledVector(n,h*z).addScaledVector(radial(a+s*TAU/sides+.13*z),r*w);
      },(t,s)=>palette(colors,t,(k%2?.78:1.14)*(.83+.24*s)),weight);
    }
  }

  // Each sword-shaped leaf twists around its tangent. The divergent sides
  // share a raised blue-green midrib and a short frost line at the tip.
  const greens=[
    ['#15214c','#13425a','#197c77','#57c4a6','#bbeac7'],
    ['#24224d','#174468','#176b86','#51bcb3','#c1f1df'],
    ['#1f2356','#294274','#367da0','#71bed0','#d1e7ff']
  ];
  function blade(o,angle,reach,height,fall,width,twist,k,start=0,base=0) {
    const out=vec(cos(angle),0,sin(angle)),cross=vec(-sin(angle),0,cos(angle));
    const weight=t=>base+(.81-base)*pow(t,1.38);
    const curve=new THREE.CubicBezierCurve3(o,
      o.clone().addScaledVector(up,height*.47).addScaledVector(out,reach*.086),
      o.clone().addScaledVector(up,height*1.22).addScaledVector(out,reach*.72).addScaledVector(cross,.043*twist),
      o.clone().addScaledVector(up,height-fall).addScaledVector(out,reach).addScaledVector(cross,.032*twist));
    const pt=(t,s,lift=0)=>{
      const p=curve.getPoint(t),axis=curve.getTangent(t);
      const side=cross.clone().applyAxisAngle(axis,twist*(t-.14));
      const n=side.clone().cross(axis).normalize();
      const span=width*(.015+.982*pow(Math.max(0,sin(PI*(.036+t*.964))),.73))*(1.24-.44*t);
      return p.addScaledVector(side,span*s)
        .addScaledVector(n,span*(.27*abs(s)+.235*Math.max(0,1-abs(s)*2)+.075*sin(t*PI*2+s))+lift);
    };
    const col=greens[k];
    tile(leaf,10,4,(t,s)=>pt(t,s*2-1),(t,s,i,j)=>
      palette(col,t,[.9,.77,1.03,.86,1.15][j]*(1-.22*start)),weight);
    tile(leaf,10,2,(t,s)=>pt(t,0,.00065).addScaledVector(cross,(s-.5)*width*.122*(1-.93*t)),
      (t,s)=>palette(['#205573','#43a89d','#90debc','#d7fcfc'],t,s===.5?1.25:.89),weight);
    if(k!==0) {
      for(const side of [-1,1]) {
        tile(frost,5,1,(t,s)=>pt(.5+.5*t,side*(1-.062*s),.00056),
          (t,s)=>palette(['#448da8','#c2ebec'],t,.95+.17*s),t=>weight(.5+.5*t));
      }
    }
    if(width>.036&&k!==0&&angle>0) {
      for(const [s,r,offset] of [[.51,.0048,0],[-.41,.0028,.093]]) {
        const t=.638+.109*cos(angle*3.2)+offset,axis=curve.getTangent(t);
        const side=cross.clone().applyAxisAngle(axis,twist*(t-.14));
        const normal=side.cross(axis).normalize();
        const p=pt(t,s,-.0018);
        prism(frost,p,normal,r,1.84*r,['#22738f','#4bb4c8','#c8faff'],()=>weight(t),5);
      }
    }
  }

  // Tall sheathing rear leaves, bent lateral fans and a few low front curls.
  const fan=[
    [-2.35,.196,.345,-.027,.036,-.68,1],[-1.20,.116,.342,-.058,.037,.57,2],
    [-.72,.22,.281,.056,.045,.7,0],[-.23,.297,.233,.098,.045,-.63,1],
    [3.02,.291,.242,.062,.044,.45,0],[2.76,.256,.334,.025,.033,-.87,2],
    [.42,.28,.211,.136,.052,.97,1],[2.58,.257,.225,.137,.047,-.6,1],
    [1.06,.201,.168,.141,.039,-.58,0],[1.81,.215,.195,.153,.042,.84,2],
    [2.06,.163,.281,.069,.038,-.97,0],[.33,.156,.269,.022,.04,.32,0],
    [-2.88,.179,.197,.082,.04,-.45,2]
  ];
  fan.forEach((a,i)=>blade(vec(.016*cos(a[0]),0,.016*sin(a[0])),...a,i%3*.27));

  const ice=['#2c1a52','#302d80','#184c9e','#2189c2','#51b3ce','#c2e6ee'];
  const paleIce=['#3b2879','#3249a2','#2483c6','#54bfd5','#8bd6dc','#c5e5eb'];
  const vein=['#497dd0','#87deec','#edffff'];
  const gold=['#cd5421','#ff9e32','#ffda60','#fff8cc'];

  // An open blossom is two offset six-pointed whorls. Ogee folds, a split
  // keel and rime branches are all geometry, including on the small bloom.
  function petal(origin,n,radial,a,size,index,inner,attachment,detail) {
    const forward=radial(a),side=radial(a+PI/2);
    const bend=sin(index*8.13+size)*.19;
    const length=size*(inner?.713:1)*(.973+.057*sin(index*4.6));
    const depth=inner?.596:.304;
    const weight=t=>attachment+(1-attachment)*t;
    function point(t,s,raise=0) {
      const spread=pow(Math.max(0,sin(t*PI)),inner?.99:1.17)*(.84+.37*t);
      const w=size*(inner?.211:.296)*(.021+spread);
      const cup=depth*(.01+1.22*t-.245*t*t)+.074*sin(TAU*t-.16);
      const roll=inner?.103:.168;
      const h=size*(cup+(.08*bend*t)+.06*abs(s)*spread+.09*s*bend*t
        +.065*(1-abs(s))*spread + roll*t*t*t*(index%2?1:-.34));
      return origin.clone().addScaledVector(forward,length*(.047+.977*t-.047*s*s*spread))
        .addScaledVector(n,h+raise)
        .addScaledVector(side,s*w+length*bend*t*t*.46);
    }
    // Cut-glass facets straddle a bright central crease.
    const col=inner?paleIce:ice;
    tile(glass,8,4,(t,s)=>point(t,s*2-1),(t,s,i,j)=>{
      const f=[.89,.72,1.16,.76,1.09][j];
      const tint=palette(col,t,f*(1+.109*cos(i*1.92+j*2+index)));
      if((i===4&&j===1)||(i===6&&j===3))tint.lerp(shade('#bcfaff'),.36);
      return tint;
    },weight);
    for(const sign of [-1,1]) {
      tile(frost,8,1,(t,s)=>point(t,sign*(1-s*.06),.00044),(t,s)=>
        palette(['#4953a5','#67ceff','#f6ffff'],t,s===0?1.19:.92),weight);
    }
    // Frost growing along the midrib, with alternating smaller side branches.
    function dendrite(u0,v0,u1,v1,d) {
      tile(frost,3,1,(t,s)=>point(mix(u0,u1,t),mix(v0,v1,t)+(s-.5)*d*(1-.86*t),.0011),
        t=>palette(vein,mix(u0,u1,t)),t=>weight(mix(u0,u1,t)));
    }
    dendrite(.246,0,.972,0,.082);
    if(!inner&&detail) for(const sign of [-1,1]) {
      dendrite(.397,0,.588,sign*.696,.067);dendrite(.589,0,.747,sign*.616,.058);
    }
  }
  function flower(origin,n,radius,attachment,phase,detail) {
    const radial=findBasis(n);
    for(let j=0;j<6;j++) {
      const a=TAU*j/6+phase;
      petal(origin,n,radial,a,radius,j,false,attachment,detail);
      petal(origin,n,radial,a+PI/6,radius,j,true,attachment,detail);
      const dir=radial(a),side=radial(a+PI/2);
      tile(leaf,6,4,(t,s)=>{
        const spread=pow(Math.max(0,sin(PI*t)),.83);
        return origin.clone().addScaledVector(dir,radius*(.059+.443*t))
          .addScaledVector(n,radius*(-.16+.3*t+.038*cos(6*t)-.052*spread*(1-abs(s*2-1))))
          .addScaledVector(side,radius*(s-.5)*(.257*spread+.02));
      },(t,s)=>palette(greens[1],t,.86+.36*abs(s*2-1)),t=>attachment+.13*t);
    }
    prism(glass,origin.clone().addScaledVector(n,-radius*.18),n,radius*.197,radius*.389,
      ['#115373','#206589','#72e6ed','#91fff3'],t=>mix(attachment,attachment+.07,t));
    for(let j=0;j<6;j++) {
      const dir=radial(TAU*j/6+phase+PI/6),h=radius*(.298+.032*cos(j*2.4));
      const tip=origin.clone().addScaledVector(dir,radius*.188).addScaledVector(n,h);
      const middle=origin.clone().addScaledVector(dir,radius*.082).addScaledVector(n,h*.84);
      const stamen=new THREE.QuadraticBezierCurve3(origin,middle,tip);
      pipe(frost,stamen,t=>radius*(.014-.005*t),['#80aadf','#fff7c9'],t=>attachment+.19*t,4,4);
      const axis=stamen.getTangent(1);
      prism(honey,tip.clone().addScaledVector(axis,-.004),axis,radius*.043,radius*.096,gold,t=>attachment+.19+.06*t,5);
    }
    prism(honey,origin.clone().addScaledVector(n,radius*.144),n,radius*.072,radius*.316,gold,
      t=>attachment+.131+.082*t);
  }

  function bud(o,n,r,attach,phase) {
    const radial=findBasis(n);
    prism(glass,o,n,r*.47,r*1.49,ice,t=>attach+.35*t);
    for(let i=0;i<6;i++) {
      const a=i*PI/3+phase;
      const dir=radial(a),side=radial(a+PI/2);
      const pet=(t,s,sep)=>{
        const b=pow(Math.max(0,sin(t*PI)),.75);
        const span=sep?.31:.294;
        return o.clone().addScaledVector(n,r*((sep?.91:1.56)*t-(sep?.14:0)))
          .addScaledVector(dir,r*((sep?.16:.087)+b*(sep?.41:.411)+t*(sep?.345:.013)-.074*s*s))
          .addScaledVector(side,r*(span*s*b+.103*t));
      };
      for(const sep of [true,false]){
        tile(sep?leaf:glass,6,4,(t,s)=>pet(t,2*s-1,sep),(t,s,i,j)=>
          palette(sep?greens[0]:ice,t,[1.19,.79,1.16,.92,1.27][j]),t=>attach+(sep?.16:.37)*t);
      }
      tile(frost,6,1,(t,s)=>pet(t,(s-.5)*.087,false).addScaledVector(dir,.00064),
        t=>palette(vein,t),t=>attach+.37*t);
    }
  }

  // Every stem is tangent to its receptacle, with wind motion inherited
  // continuously from the fixed basal fan.
  function shoot(base,neck,head,axis,size,isBud,phase,weight,detail=false) {
    const n=axis.normalize();
    const path=new THREE.CubicBezierCurve3(base,neck,head.clone().addScaledVector(n,-size*(isBud?.71:.40)),head);
    const width=isBud?.0064:.0094;
    pipe(stem,path,t=>width*(1.09-.468*t+.492*pow(t,8)),
      ['#172145','#174465','#207b80','#44ad9e','#8cddc0'],t=>weight*pow(t,1.19),15,8);
    if(isBud)bud(head,n,size,weight,phase);
    else flower(head,n,size,weight,phase,detail);
    return path;
  }
  const main=shoot(vec(-.008,0,0),vec(-.139,.235,-.042),vec(-.041,.562,-.017),vec(.09,.68,.85),
    .185,false,.321,.57,true);
  const rightStem=shoot(vec(.013,0,-.002),vec(.054,.153,-.037),vec(.174,.354,.042),vec(.623,.53,.83),
    .135,false,.625,.53);
  const leftStem=shoot(vec(-.015,0,.006),vec(-.031,.22,.08),vec(-.17,.352,.021),vec(-.487,.879,.13),
    .068,true,.2,.491);
  shoot(vec(.01,0,.006),vec(.022,.135,.093),vec(.035,.222,.145),vec(-.13,.81,.58),.043,true,.61,.402);
  blade(main.getPoint(.43),-2.75,.139,.164,.014,.022,-.41,1,0,.21);
  blade(rightStem.getPoint(.425),-.65,.14,.132,.023,.019,.5,1,0,.196);
  blade(leftStem.getPoint(.39),2.73,.106,.112,.02,.016,-.44,1,0,.17);

  for(const b of [stem,leaf,glass,frost,honey]){
    const geo=new THREE.BufferGeometry();
    for(const [name,array,count] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2],['windWeight',b.w,1]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(array,count));
    geo.setIndex(b.index);geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.rough,
      side:THREE.DoubleSide,emissive:b.glow});
    const m=new THREE.Mesh(geo,mat);m.name=b.name;root.add(m);
  }
  return root;
}
