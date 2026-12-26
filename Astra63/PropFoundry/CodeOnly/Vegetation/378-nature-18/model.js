import * as THREE from 'three';

export const view=[.22,.96,1];

export function createProp(){
  const plant=new THREE.Group();
  plant.name='Canal • water lilies';
  const {sin,cos,PI,pow}=Math, tau=2*PI;
  const vec=(...args)=>new THREE.Vector3(...args), color=h=>new THREE.Color(h);
  const radial=(a,r,h=0)=>vec(r*cos(a),h,r*sin(a)),up=vec(0,1,0);
  let state=97123;
  function random(){state=(state*1664525+1013904223)>>>0;return state/4294967296}

  function bundle(name,roughness){
    const xyz=[],rgb=[],idx=[];
    return {
      point(p,c){xyz.push(...p.toArray());rgb.push(...c.toArray());return xyz.length/3-1},
      tris(...faces){idx.push(...faces)},
      join(r,s,wrap=false){
        const n=r.length;
        for(let j=0;j<(wrap?n:n-1);j++){
          const k=(j+1)%n;
          idx.push(r[j],r[k],s[k],r[j],s[k],s[j]);
        }
      },
      mesh(){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        g.setIndex(idx); g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness,vertexColors:true});
        m.name=name;
        const o=new THREE.Mesh(g,m);o.name=name;plant.add(o);
      }
    };
  }
  const pads=bundle('Waxy jade lily pads with copper rolled rims',.55);
  const petals=bundle('Ivory and shell pink perianth',.67);
  const pollen=bundle('Saffron stamens and pollen',.71);
  const beads=bundle('Beaded canal water',.13);

  // A tapered radial section shared by the calyces, carpels and dew beads.
  function section(surface,p,stack,n){
    let last;
    for(const [r,h,c] of stack){
      const ring=[];
      for(let i=0;i<n;i++)ring.push(surface.point(p.clone().add(radial(-tau*i/n,r,h)),color(c)));
      if(last)surface.join(last,ring,true);
      last=ring;
    }
    const cap=surface.point(p.clone().addScaledVector(up,stack[stack.length-1][1]),color(stack[stack.length-1][2]));
    for(let j=0;j<n;j++)surface.tris(last[j],last[(j+1)%n],cap);
  }
  function drop(q,r){
    section(beads,q,[
      [.88*r,-.001,0x285e50],[r,.26*r,0x53a791],[.82*r,.67*r,0x83c2a9],[.42*r,.83*r,0xc5ede0]
    ],9);
  }
  // Pads are split all the way in to the petiole. The notch flares towards the rim.
  function pad(x,z,size,layer,angle,gap,palette,turnUp,wet) {
    const base=vec(x,.0065+.0105*layer,z);
    const [low,high,lip]=palette.map(color);
    const stretch=.88+.15*random(),phase=random()*tau;
    const N=44;
    const surface=(u,t)=>{
      const a=angle+PI+(u-.5)*(tau-gap*t*.46-gap*.54), k=cos(a-angle);
      const r=size*t*(1+.023*sin(3*a+phase)+.012*cos(9*a)+.005*sin(16*a)-.135*pow(Math.max(k,0),5));
      const h=size*(.023*sin(a*3+phase)*t*t+.009*cos(6*a)*t-.017*sin(t*PI)+
        (.035+.043*pow(Math.max(k,0),5))*pow(t,6)+turnUp*pow(t,3)*pow(Math.max(0,cos(a-phase)),4));
      const p=radial(a,r,h);
      p.z*=stretch;p.x+=.046*r*t*sin(phase);
      p.add(base);
      p.y=Math.max(.0036+layer*.0105,p.y);
      if(layer===0)p.y=Math.min(.0127,p.y);
      return p;
    };
    const fractions=[.105,.31,.57,.80,.92,.979,1];
    const rows=fractions.map((t,row)=>{
      const ring=[];
      for(let j=0;j<=N;j++){
        const k=j/N,mark=.5+.21*cos(5*t-7*k+phase)+.083*sin(55*k)+.092*cos(11*k+phase);
        const paint=low.clone().lerp(high,Math.min(1,mark+.13*t)).multiplyScalar(.86);
        if(!row)paint.lerp(high,.67);
        if(t>.97)paint.lerp(lip,t===1?.83:.24);
        if(j===0||j===N)paint.lerp(lip,.62);
        ring.push(pads.point(surface(k,t),paint));
      }
      return ring;
    });
    const heart=pads.point(base,high.clone().lerp(color(0xdfc266),.48));
    for(let j=0;j<N;j++)pads.tris(heart,rows[0][j+1],rows[0][j]);
    for(let j=1;j<rows.length;j++)pads.join(rows[j-1],rows[j]);
    const under=pads.point(base.clone().addScaledVector(up,-.0034),color(0x63383b));
    const underside=fractions.map(t=>{
      const ring=[];
      for(let j=0;j<=N;j++){
        const p=surface(j/N,t);p.y-=.0034;
        ring.push(pads.point(p,color(0x63383b).lerp(color(0x854638),t)));
      }
      return ring;
    });
    const skirt=underside[6];
    pads.join(rows[6],skirt);
    for(let j=0;j<N;j++)pads.tris(under,underside[0][j],underside[0][j+1]);
    for(let i=1;i<rows.length;i++)pads.join(underside[i],underside[i-1]);
    pads.join([heart,...rows.map(r=>r[0])],[under,...underside.map(r=>r[0])]);
    pads.join([under,...underside.map(r=>r[N])],[heart,...rows.map(r=>r[N])]);
    // Raised mid-veins diminish at the margin.
    const vein=high.clone().lerp(color(0xc9c35b),.37);
    for(let j=2;j<N;j+=4){
      let last;
      for(const t of [.036,.105,.31,.57,.80,.92]){
        const p=surface(j/N,t);p.y+=.00077;
        const q=surface(j/N+.01,t).sub(surface(j/N-.01,t)).normalize().multiplyScalar(size*(.012-.011*t));
        const tint=vein.clone().lerp(low,t*.53);
        const row=[pads.point(p.clone().sub(q),tint),pads.point(p.add(q),tint)];
        if(last)pads.join(last,row);
        last=row;
      }
      for(const sign of [-1,1]){
        const hue=vein.clone().lerp(low,.53);
        for(const [t,u] of [[.31,.57],[.57,.8]]){
          const start=surface(j/N,t).addScaledVector(up,.00065);
          const end=surface((j+sign)/N,u).addScaledVector(up,.00066);
          const side=surface(j/N,u).sub(start).normalize().multiplyScalar(size*.015);
          pads.tris(pads.point(start.clone().add(side),hue),pads.point(start.clone().sub(side),hue),pads.point(end,hue));
        }
      }
    }
    for(const [a,b,r] of wet) drop(surface(a,b),r*size);
  }
  const jade=[0x104c40,0x408f54,0xadc15a];
  const teal=[0x154945,0x2e8067,0x75894a];
  const lime=[0x266443,0x79a940,0xd0bc53];
  const plum=[0x392e39,0x976146,0xba6948];
  pad(-.101,-.137,.164,0,1.48,.52,teal,.065,[[.51,.72,.031]]);
  pad(.092,-.24,.114,1,1.87,.43,jade,.15,[]);
  pad(.293,-.049,.147,0,2.54,.52,jade,.082,[[.486,.48,.062],[.454,.62,.027]]);
  pad(-.241,.06,.16,1,-.31,.56,jade,.055,[[.57,.55,.061],[.62,.632,.026],[.31,.73,.036]]);
  pad(.097,.113,.17,1,3.68,.58,teal,.051,[[.41,.58,.053],[.43,.69,.029]]);
  pad(-.074,.235,.102,0,-1.41,.44,lime,.15,[[.44,.39,.046]]);
  pad(.288,.161,.079,0,3.70,.42,plum,.24,[]);
  pad(-.257,-.173,.082,2,.76,.62,lime,.18,[]);

  // Width profiles articulate the narrow heel, broad shoulders and pinched tip.
  function blade(p,a,start,reach,height,width,roll,colors,bud=false){
    const along=radial(a,1),across=radial(a+PI/2,1);
    let last;
    const steps=[0,.17,.37,.61,.81,.949,1], breadth=[.17,.57,.88,1,.76,.34,.018];
    for(let i=0;i<steps.length;i++){
      const row=[],t=steps[i], w=width*breadth[i];
      const advance=bud?.61*sin(PI*t)+.15*t:t*(1.08-.08*t);
      const center=p.clone().addScaledVector(along,start+reach*advance)
        .addScaledVector(up,height*(bud?t:(.22*t+.78*t*t))+.12*reach*sin(PI*t))
        .addScaledVector(across,width*roll*t*t);
      const pigment=t<.4?color(colors[0]).lerp(color(colors[1]),t/.4):
        color(colors[1]).lerp(color(colors[2]),pow((t-.4)/.6,1.3));
      for(let v of [-1,-.5,0,.5,1]){
        const curl=v*v*w*.31+v*w*roll*.47;
        const pt=center.clone().addScaledVector(across,v*w).addScaledVector(up,curl)
          .addScaledVector(along,-w*v*v*.21);
        const paint=pigment.clone().multiplyScalar(.87-.12*Math.abs(v)+.038*v);
        if(v===0)paint.lerp(color(colors[0]),.13*(1-t));
        row.push(petals.point(pt,paint));
      }
      if(last)petals.join(last,row);
      last=row;
    }
  }
  function blossom(x,z,scale,pink,phase){
    const p=vec(x,.032,z);
    section(pads,p,[[.014*scale,-.032,0x395337],[.024*scale,-.013,0x528034],[.033*scale,-.002,0x94a32b],[.028*scale,.009,0xdeb54c]],16);
    const rings=[
      [5,.114,.03,.030,[0x54763d,0x8da04c,0xb63551]],
      [9,.116,.052,.028,[0xdb6c58,pink?0xe77595:0xf3acb3,0xdf4b75]],
      [8,.093,.077,.028,[0xffb959,pink?0xf59bad:0xffdbcc,pink?0xe64e70:0xf37990]],
      [7,.067,.093,.023,[0xffcb5a,pink?0xffc3bf:0xffefd5,pink?0xff8494:0xffc3bc]],
      [6,.041,.068,.016,[0xffb334,0xffdfa6,pink?0xffbcac:0xffecd4]]
    ];
    for(let j=0;j<rings.length;j++){
      const [n,r,h,w,colors]=rings[j];
      for(let i=0;i<n;i++){
        const a=phase+tau*i/n+j*1.815+.041*random();
        const base=p.clone().addScaledVector(up,(j-1)*.0035*scale);
        blade(base,a,.009*scale,r*scale*(.95+.103*random()),h*scale*(.92+.17*random()),
          w*scale*(.92+.18*random()),random()*.67-.33,colors);
      }
    }
    const crown=p.clone().addScaledVector(up,.045*scale);
    section(pollen,crown,[[.026*scale,-.035*scale,0xce6916],[.024*scale,0,0xea830b],[.017*scale,.017*scale,0xffb821],[.013*scale,.02*scale,0xf6cd33]],14);
    for(let i=0;i<32;i++){
      const outer=i<18;
      const a=phase+tau*i/(outer?18:14);
      const start=(outer?.021:.014)*scale;
      const reach=(.011+.004*random())*scale;
      const h=(outer?.050:.043)*(.82+random()*.32)*scale;
      let last;
      for(const [t,w,hue] of [[0,.0026,0xef7c13],[.57,.0023,0xf8b828],[.66,.0046,0xe9930c],[.92,.0038,0xffbb21],[1,.001,0xffda4a]]){
        const center=crown.clone().add(radial(a,start+reach*t*t,h*t-.017*scale));
        const row=[];
        for(let j=0;j<4;j++)row.push(pollen.point(center.clone().add(radial(-j*PI/2,w*scale)),color(hue)));
        if(last)pollen.join(last,row,true);
        last=row;
      }
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      const tip=crown.clone().add(radial(a,.014*scale,.021*scale));
      const p0=pollen.point(tip.clone().add(radial(a+PI/2,.0025*scale)),color(0xffe14f));
      const p1=pollen.point(tip.clone().add(radial(a-PI/2,.0025*scale)),color(0xf8c636));
      const p2=pollen.point(crown.clone().add(radial(a,.001,.022*scale)),color(0xc16a19));
      pollen.tris(p0,p1,p2);
    }
  }
  blossom(-.085,.055,1,false,.36);
  blossom(.171,-.096,.739,true,.52);

  const bud=vec(-.271,.021,-.112);
  section(pads,bud,[[.011,-.021,0x465d28],[.015,-.004,0x639640],[.019,.018,0x98ad38]],10);
  for(let i=0;i<5;i++){
    blade(bud,i*tau/5,.008,.029,.088,.018,.28,[0x8d8330,0xe47687,0xf25a72],true);
    blade(bud,i*tau/5+.55,.012,.032,.069,.022,.23,[0x548436,0x94aa40,0x903b41],true);
  }
  pads.mesh();petals.mesh();pollen.mesh();beads.mesh();
  return plant;
}
