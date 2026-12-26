import * as THREE from 'three';

// 해초 숲. A stand of giant kelp, all holdfasts rooted on the Y=0 seabed.
export const view = [.365, .216, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '해초 숲';
  const { PI, cos, sin, abs, pow, min, max, hypot } = Math, TAU = 2 * PI;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = (c,f=1) => new THREE.Color(c).multiplyScalar(f);
  const blend = (a,b,t) => C(a).lerp(C(b), t);
  const lerp = (a,b,t) => a+(b-a)*t;
  let seed = 567;
  const rnd = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
  const rand = (a,b) => lerp(a,b,rnd());
  const batches = [];
  function batch(name, roughness, options={}) {
    const material = new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...options});
    const b={material,p:[],uv:[],c:[],w:[],idx:[]};
    batches.push(b);
    return b;
  }
  function add(b,p,c,u,v,wind) {
    const n = b.p.length/3;
    b.p.push(p.x,p.y,p.z);
    b.c.push(c.r,c.g,c.b);
    b.uv.push(u,v);
    b.w.push(wind);
    return n;
  }
  function join(b,a,d,wrap=false) {
    for(let j=0;j<a.length-(wrap?0:1);j++) {
      const k=(j+1)%a.length;
      b.idx.push(a[j],a[k],d[k],a[j],d[k],d[j]);
    }
  }
  // Four hand-drawn patterns of fine striations and faintly luminous sori.
  // Their long axes follow the blade UVs, even around a folded tip.
  function membrane(glow) {
    if (typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=1024; canvas.height=768;
    const g=canvas.getContext('2d');
    let state=345195;
    const f=()=>(state=Math.imul(state,48271)>>>0)/4294967296;
    g.fillStyle=glow?'#000000':'#f0ece3';
    g.fillRect(0,0,1024,768);
    for(let j=0;j<4;j++) {
      g.save();
      g.translate(128+j*256,768);g.scale(1,-1);
      if(!glow) {
        for(let i=0;i<64;i++) {
          const x=(f()-.5)*219,y=f()*817-170,L=168+f()*409;
          g.fillStyle=i%2?'rgba(61,83,41,.154)':'rgba(255,253,203,.60)';
          g.beginPath();g.moveTo(x,y);
          g.bezierCurveTo(x+5,y+L*.23,x-3,y+L*.73,x+2,y+L);
          g.bezierCurveTo(x-7,y+L*.68,x+2,y+L*.29,x,y);
          g.fill();
        }
        for(const s of [-1,1]) {
          for(let i=0;i<10;i++) {
            const y=15+59*i+f()*23;
            g.strokeStyle='rgba(99,111,56,.201)';
            g.lineWidth=1+f()*3;
            g.beginPath();g.moveTo(s*6,y);
            g.bezierCurveTo(s*22,y+32,s*86,y+34,s*107,y+107+f()*48);
            g.stroke();
          }
          g.strokeStyle='#ffefa4';g.lineWidth=3;
          g.beginPath();g.moveTo(111*s,0);g.lineTo(111*s,768);g.stroke();
        }
      }
      g.beginPath();g.moveTo(-8,0);
      g.bezierCurveTo(-3,180,-3,493,0,745);
      g.bezierCurveTo(3,499,4,170,8,0);
      g.fillStyle=glow?'#226960':'#ffffce';g.fill();
      for(const s of [-1,1]) {
        for(let i=0;i<9;i++) {
          const x=s*(32+17*sin(i*.591+j*.386)),y=83+49*i+j*8+f()*13;
          const r=(4.7-2.65*i/9)*(.56+.60*f());
          g.fillStyle=glow?'#bbefff':'#eefff6';
          g.beginPath();g.ellipse(x,y,r,r*1.19,.2*s,0,TAU);g.fill();
          if(i%2===1) {
            g.fillStyle=glow?'#7dd0c6':'#ffeebe';
            g.beginPath();g.ellipse(x+17*s,y+20,r*.46,r*.64,0,0,TAU);g.fill();
          }
        }
      }
      g.restore();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name=glow?'Luminous dots along the rachis':'Fluted sea silk';
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const skin = membrane(false), speckle = membrane(true);
  const stipes = batch('Fluted amber kelp stipes and gripping haptera',.652);
  const floats = batch('Iridescent gas bladders',.239,{metalness:.13,emissive:0x10a9a4,emissiveIntensity:.225});
  const blades = batch('Waving laminae | jade, saffron and sea green',.51,{
    side:THREE.DoubleSide, map:skin, emissive:speckle?0x65f9e3:0, emissiveMap:speckle, emissiveIntensity:1.38
  });

  function sweep(b,centers,profile,colors,weights,n,foot=false) {
    let prev, normal;
    const L=centers.length;
    centers.forEach((point,i)=>{
      const axis=centers[min(i+1,L-1)].clone().sub(centers[max(0,i-1)]).normalize();
      if(!normal) normal=abs(axis.z)<.9 ? V(0,0,1) : V(1,0,0);
      const binormal=axis.clone().cross(normal).normalize();
      normal=binormal.clone().cross(axis).normalize();
      const row=[];
      for(let j=0;j<n;j++) {
        const a=TAU*j/n;
        const r=profile[i]*(1+.048*cos(3*a+.079*i));
        const p=point.clone().addScaledVector(normal,r*cos(a)).addScaledVector(binormal,r*sin(a));
        if(foot) p.y=max(0,p.y);
        const shade=.968+.16*cos(a-.71)+.09*cos(3*a+.24*i);
        row.push(add(b,p,C(colors[i],shade),j/n,i/(L-1),weights[i]));
      }
      if(prev) join(b,prev,row,true);
      if(!i || i===L-1) {
        const mid=add(b,point,C(colors[i]),.5,.5,weights[i]);
        for(let j=0;j<n;j++) {
          const k=(j+1)%n;
          if(i) b.idx.push(mid,row[j],row[k]);
          else b.idx.push(mid,row[k],row[j]);
        }
      }
      prev=row;
    });
  }
  // Help the young and old fronds share a current without moving their roots.
  const stemWeight=(t,m)=>m*(.11*t+.89*pow(t,1.44));
  function anchor(x,z,span,arms) {
    for(let j=0;j<arms;j++) {
      const a=TAU*(j+rand(-.18,.18))/arms;
      const length=span*rand(.74,1.33), curl=rand(-.86,.86);
      const p=(t,y,b=0)=>V(x+length*t*cos(a+curl*t+b),y*span,z+length*t*sin(a+curl*t+b));
      const chain=[p(0,.47),p(.134,.389),p(.337,.295),p(.514,.226),p(.67,.103),p(.882,.054),p(1,.024)];
      const c=blend(0x82512a,0x887631,rnd());
      sweep(stipes,chain,[.164,.157,.13,.096,.077,.062,.026].map(w=>w*span),
        [C(c,.58),c,C(c,1.04),C(c,1.12),c,C(c,.76),C(c,.51)],chain.map(()=>0),5,true);
      if(j%2===0) {
        const branch=[chain[3],p(.639,.17,.232),p(.715,.069,.392),p(.924,.028,.478)];
        sweep(stipes,branch,[.08,.073,.051,.024].map(w=>w*span),
          [C(c,.7),c,C(c,.92),C(c,.63)],[0,0,0,0],4,true);
      }
    }
  }
  const palettes=[
    [0x105646,0x148954,0x7b9f28,0xe5bd40],
    [0x0c4e53,0x0b7864,0x4d9a37,0xaabb3c],
    [0x0b5456,0x107b6e,0x5e9a3f,0xbfb943],
    [0x0c414c,0x006e71,0x189d72,0x72cc8a],
    [0x114c50,0x167965,0x558c39,0xa4b542]
  ];
  function blade(origin,end,wind,palette,maturity,kind,stature) {
    const [dx,dy,dz]=end;
    const side=dx<0?-1:1;
    const L=hypot(dx,dy,dz);
    const tip=origin.clone().add(V(dx,dy,dz));
    const direction=V(.66*side+dx*.21,.985+dy*.26,dz*.91).normalize();
    const scale=min(1.07,max(.52,L*.465+stature*.39));
    const start=origin.clone().addScaledVector(direction,.193*scale);
    // Hollow air floats taper into the midrib of each individual blade.
    const neck=[0,.045,.078,.128,.164,.199].map(t=>origin.clone().addScaledVector(direction,t*scale));
    const aqua=blend(0x21afab,0x5fe9b0,maturity);
    sweep(floats,neck,[.015,.019,.038,.046,.032,.016].map(t=>t*scale),
      [0x886426,0xc3952d,0xacb547,aqua,0xa6dfa2,0xafb849],
      neck.map((_,i)=>wind+(1-wind)*.058*i/5),8);
    const wave=rand(-1.51,1.36);
    const phase=rand(-.61,.61);
    const reach=rand(.162,.282)*L;
    const lift=rand(.116,.32)*L;
    const bend=rand(.55,1.33);
    const p1=start.clone().addScaledVector(direction,max(.13,L*.37));
    const p2=origin.clone().add(V(dx*.753+.063,dy*.67+lift,dz*.71+rand(-.14,.14)));
    if(kind%4===1) { p2.x+=side*reach; p2.y-=.315*L; }
    if(kind%4===2) { p2.x-=.107*side; p2.y+=.14*L; }
    const line=new THREE.CubicBezierCurve3(start,p1,p2,tip);
    const across=V(dy,-dx,dz*.31).normalize();
    const guide=[];
    const k=L>1.02?17:14;
    for(let i=0;i<=44;i++) {
      const t=i/44;
      const p=line.getPoint(t);
      const f=sin(PI*t);
      p.addScaledVector(across,.084*L*sin(t*TAU*1.24+wave)*f);
      p.z+=.113*L*sin(TAU*t+.53+phase)*f;
      guide.push(p);
    }
    const positions=new THREE.CatmullRomCurve3(guide).getSpacedPoints(k);
    const shift=rand(-.282,.19), variant=Math.floor(rnd()*4);
    const width=rand(.094,.134)*min(1.15,.55*L+.48*stature);
    const fold=rand(.12,.41);
    const twist0=rand(-1.033,.466);
    const twist1=rand(-.82,.89);
    const ratio=rand(.87,1.09);
    const [base,low,high,top]=palette;
    const light=blend(0x62ce83,top,min(1,maturity*1.3));
    const leafColor=blend(low,high,min(.95,.21+.7*maturity+shift));
    let prev, frame;
    for(let i=0;i<=k;i++) {
      const t=i/k;
      const axis=positions[min(i+1,k)].clone().sub(positions[max(0,i-1)]).normalize();
      const cameraSide=axis.clone().cross(V(0,0,1)).normalize();
      if(!frame) frame=cameraSide.clone();
      const perp=frame.clone().cross(axis).normalize();
      frame=axis.clone().cross(perp).normalize();
      if(frame.dot(cameraSide)<0) cameraSide.negate();
      frame.lerp(cameraSide,.32).normalize();
      const cross=frame.clone();
      cross.applyAxisAngle(axis,twist0+twist1*t+bend*.72*sin(TAU*.96*t+wave));
      const front=cross.clone().cross(axis).normalize();
      // Pinch the ribbon at tight changes in direction to avoid folding back through itself.
      const before=positions[i].clone().sub(positions[max(0,i-1)]).normalize();
      const after=positions[min(k,i+1)].clone().sub(positions[i]).normalize();
      const pinch=i===0||i===k?1:min(1,.56+.54*before.dot(after));
      const w=width*pinch*(.021+.141*(1-t)+pow(sin(PI*pow(t,.96)),.585)*(.983+.108*sin(TAU*t+.12)));
      const stemTint=blend(base,leafColor,min(1,.15+t*2.19));
      const c=stemTint.lerp(C(light),min(.91,pow(t,2.19)*(.38+maturity*.46)));
      const band=ratio*(.937+.077*sin(t*11+.5)+.047*cos(t*18+phase));
      const row=[];
      for(const s of [-1,-.557,0,.557,1]) {
        const edge=abs(s)===1;
        const ripple=sin(5.14*PI*t+.68*s+phase);
        const ruffle=sin(11.3*PI*t+.57*s+phase);
        const displacement=w*s*(1+(edge?.144:.057)*ripple+(edge?.068:0)*ruffle);
        const relief=w*((1-abs(s))*fold + s*s*(.23*ripple+.119*ruffle));
        const p=positions[i].clone().addScaledVector(cross,displacement).addScaledVector(front,relief);
        const tint=s===0 ? blend(c,light,.32+.103*maturity) : edge ?
          blend(c,s<0?light:low,s<0?.28:.15) : C(c,s<0?.95:.764);
        tint.multiplyScalar(band*(1+.069*s*ripple));
        const weight=wind+(1-wind)*(.055+.945*pow(t,1.194));
        row.push(add(blades,p,tint,(variant+.5+s*.43)*.25,t,weight));
      }
      if(prev) join(blades,prev,row);
      prev=row;
    }
  }
  function stalk(index,path,reach,width,rootArms,fronds) {
    const stem=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    const ratio=width/.043;
    const [x,,z]=path[0];
    anchor(x,z,width*6.37,rootArms);
    const steps=path.length*3;
    const points=stem.getPoints(steps);
    const colors=points.map((p,i)=>{
      const r=i/steps;
      return blend(0x704025,0xb28c36,min(1,.21+1.2*r)).lerp(C(0xb6bd41),r*r*.75);
    });
    sweep(stipes,points,points.map((_,i)=>width*(1.29-.97*pow(i/steps,.69))),colors,
      points.map((_,i)=>stemWeight(i/steps,reach)),7,true);
    fronds.forEach(([t,dx,dy,dz],j)=>{
      const energy=min(1,.11+stem.getPoint(t).y*.23);
      blade(stem.getPoint(t),[dx,dy,dz],stemWeight(t,reach),palettes[index],energy,j+index,ratio);
    });
  }
  // Long emergent fronds, a second tier and young low growth on the front.
  stalk(0,[[-.093,.031,-.09],[-.247,.58,-.149],[.07,1.273,-.227],[-.14,1.915,-.155],
    [-.511,2.659,-.133],[-.443,3.177,-.064],[-.088,3.651,-.028],[.168,3.81,.031]],.812,.043,8,[
    [.095,-.626,.644,-.42],[.174,.589,.672,.154],[.25,-.899,.716,.076],
    [.334,.883,.304,-.407],[.412,-.816,.735,.343],[.492,.755,.718,.448],
    [.56,-.778,.814,-.175],[.639,1.287,.141,-.342],[.707,-1.062,.978,.332],
    [.775,1.17,.301,.507],[.837,-.964,1.034,-.097],[.909,1.429,.094,.125],
    [.95,.405,1.166,.158],[1,.981,.98,.221]
  ]);
  stalk(1,[[.23,.029,.101],[.479,.68,.136],[.548,1.273,.041],[.365,1.907,.162],
    [.62,2.474,.182],[1.02,2.827,.189]],.754,.038,6,[
    [.097,.778,.428,.253],[.185,-.532,.71,.388],[.286,.936,.688,-.157],
    [.389,-.495,.774,-.412],[.482,.987,.652,.42],[.586,-.488,.876,.136],
    [.688,.73,.437,-.192],[.777,.073,.747,.381],[.872,1.18,.287,.228],
    [.934,.327,.672,-.149],[1,1.114,.441,.067]
  ]);
  stalk(2,[[-.391,.024,.103],[-.756,.649,.166],[-.927,1.186,.09],
    [-.902,1.576,.193],[-1.125,2.137,.137],[-1.14,2.46,.24]],.71,.036,6,[
    [.107,-.836,.431,.2],[.215,.454,.667,.458],[.317,-.964,.417,-.21],
    [.42,.312,.929,.346],[.539,-.905,.624,.363],[.663,.635,.568,-.26],
    [.764,-.768,.241,-.188],[.897,-.697,1.11,.376],[1,.092,1.112,.302]
  ]);
  stalk(3,[[.023,.024,.264],[-.072,.469,.467],[.148,1.004,.474],[.055,1.378,.441]],.587,.028,5,[
    [.071,.515,.205,.287],[.154,-.786,.401,.232],[.282,.74,.271,.187],[.428,-.803,.538,-.148],
    [.611,.67,.693,.174],[.77,-.678,.652,.211],[.897,.452,.65,-.093],[1,-.142,.841,.171]
  ]);
  stalk(4,[[.338,.017,-.235],[.846,.434,-.282],[1.043,.96,-.233],[1.251,1.392,-.229]],.546,.031,5,[
    [.161,.472,.626,-.39],[.254,.81,.315,.177],[.391,-.263,.817,-.168],
    [.552,.832,.455,-.066],[.694,.525,.681,.283],[.847,.214,.797,-.311],[1,.779,.543,.115]
  ]);
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.w,1));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.material);
    mesh.name=b.material.name;
    root.add(mesh);
  }
  return root;
}
