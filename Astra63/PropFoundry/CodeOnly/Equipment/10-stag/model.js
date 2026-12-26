import * as THREE from 'three';

// White Hart • the high crown of the woodland guard.
// Dimensions throughout the workshop are centimetres.
export const view = [0.369, 0.196, 1];

export function createProp() {
  const helm = new THREE.Group();
  helm.name = 'White Hart';
  const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const X=V(1), Y=V(0,1), Z=V(0,0,1);
  const {sin,cos,abs,pow,PI,max,min} = Math, tau=2*PI;
  const mix = (a,b,t) => (1-t)*a+t*b;
  const clip = a => max(0,min(1,a));
  const C = a => new THREE.Color(a);
  const dye = (a,b,t) => C(a).lerp(C(b),clip(t));
  const tone = (c,v) => C(c).multiplyScalar(v);
  const spline = points => new THREE.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)));
  function ramp(keys,t) {
    const k=clip(t)*(keys.length-1), i=min(keys.length-2,Math.floor(k));
    return mix(keys[i],keys[i+1],k-i);
  }
  function material(name,metalness,roughness,extra={}) {
    return new THREE.MeshStandardMaterial({name,roughness,metalness,side:THREE.DoubleSide,vertexColors:true,...extra});
  }
  const steel=material('Honed moonsteel',.59,.34);
  const iron=material('Tempered blue steel',.52,.39);
  const brass=material('Honey gold chased borders',.68,.32);
  const gild=material('Bright gilded bevels',.63,.27);
  const bronze=material('Patinated bronze rebate',.59,.43);
  const enamel=material('Pine green cloisonne',.31,.24);
  const lining=material('Oxblood leather lining',.04,.69);
  const black=material('Deep velvet shadows',.01,.91);
  const horn=material('Ivory antler with a honey burr',.045,.47);
  const jewel=material('Faceted verdant tourmaline',.23,.18,{flatShading:true,emissive:0x003024,emissiveIntensity:.34});
  const silk=material('Kingfisher green silk plume',.07,.44);
  const honey=0xeca553, gilt=0xffdd8b, gold=0xffbf57, old=0x8c482b, deep=0x381f21;
  const dark=0x203249, green=0x087362, wine=0x6a352c;

  // Parametric patches. Some joins at rings share normals, while the small
  // steps in the chasing have separate normals for a crisp edge highlight.
  function skin(name,mat,n,m,point,paint,closed=false,flip=false) {
    const pos=[],uv=[],rgb=[],ix=[];
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m,p=point(u,v,i,j);
      pos.push(p.x,p.y,p.z);
      uv.push(u,v);
      const col = typeof paint==='function'?paint(u,v,i,j,p):paint;
      const {r,g,b}=col && col.isColor? col : C(col);
      rgb.push(r,g,b);
      if(i<n && j<m) {
        const a=i+j*(n+1),b=a+1,c=a+n+1,d=c+1;
        if(flip) ix.push(a,c,b,b,c,d);
        else ix.push(a,b,c,b,d,c);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    if(closed) {
      const norm=geo.attributes.normal;
      for(let j=0;j<=m;j++) {
        const a=j*(n+1),b=a+n;
        const d=V().fromBufferAttribute(norm,a).add(V().fromBufferAttribute(norm,b)).normalize();
        norm.setXYZ(a,d.x,d.y,d.z); norm.setXYZ(b,d.x,d.y,d.z);
      }
    }
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name; helm.add(mesh);
    return mesh;
  }
  function frame(axis,hint) {
    const b=axis.clone().normalize();
    const a=hint.clone().addScaledVector(b,-hint.dot(b)).normalize();
    return [a,b,a.clone().cross(b)];
  }
  function turn(name,material,base,axis,profile,colour,n=28,scale=1,groove=0) {
    const [a,b,c]=frame(axis,abs(axis.x)>.84?Y:X);
    return skin(name,material,n,profile.length-1,(u,v,i,j)=>{
      const [height,rad]=profile[j],t=u*tau;
      const r=rad*(1+groove*cos(t*8));
      return base.clone().addScaledVector(b,height).addScaledVector(a,sin(t)*r*scale).addScaledVector(c,cos(t)*r);
    },(u,v,i,j)=>tone(profile[j][2]??colour,1+.035*sin(u*tau*5)),true);
  }
  function nail(base,axis,r=.29) {
    turn('Peened pin',brass,base,axis,[[-r*.25,r*.94,deep],[.03,r*1.08,old],[r*.26,r*.82,gold],[r*.57,r*.6,gilt],[r*.7,.01,gilt]],gold,10);
  }
  function stem(name,mat,path,radius,paint,n=10,m=18,hint=Z,flute=0) {
    const curve=spline(path);
    let h=hint;
    const rings=[];
    for(let j=0;j<=m;j++) {
      const v=j/m, p=curve.getPoint(v), axis=curve.getTangent(v);
      const [a,b,c]=frame(axis,h);
      rings.push([a,c,p]); h=a;
    }
    return skin(name,mat,n,m,(u,v,i,j)=>{
      const [a,c,p]=rings[j],t=tau*u;
      const r=ramp(radius,v)*(1+flute*sin(6*t+v*2));
      return p.clone().addScaledVector(a,sin(t)*r).addScaledVector(c,cos(t)*r);
    },paint,true);
  }
  // The nasal carries a sharper keel than the rounded cheek bowls.
  const rim = a => -1.05+3.28*abs(sin(a))-.55*max(0,-cos(a));
  const eye = a => 16.95+3.15*abs(sin(a))-3.5*max(0,-cos(a));
  const brow = a => eye(a)+1.92+.37*sin(abs(sin(a))*PI);
  const normal = a => V(sin(a),0,cos(a));
  const keel = a => max(0,cos(a))*pow(1-abs(sin(a)),1.72);
  function cheek(a,t,d=0) {
    const flare=.89*pow(1-t,5)+.33*t*t-.39*sin(PI*t);
    const x=(13.7+flare+d)*sin(a), y=mix(rim(a),eye(a),t);
    const z=(15.33+flare+d)*cos(a)+(1.25+2.36*t+1.32*sin(PI*t))*keel(a);
    return V(x,y,z);
  }
  function cap(a,t,d=0) {
    const b=t*PI/2,r=cos(b),h=sin(b);
    const x=(14.03+d)*sin(a)*r, y=mix(brow(a),35.1,h)+d*h;
    const z=(15.66+d)*cos(a)*r+3.61*keel(a)*r*r*r;
    return V(x,y,z);
  }
  const patina=(u,v)=>1+.024*sin(43*u+2*sin(6*v))+.018*cos(25*u-5*v)+.014*sin(88*u-4*v);
  function forged(a,v,shade=1) {
    const c=dye(0x45627d,0xa6c6d5,.19+.69*sin(PI*v)+.1*cos(4*a)-.14*sin(7*a));
    return c.multiplyScalar(patina(a,v)*shade);
  }
  // Broad rolled mouldings swept directly over the armour.
  function border(name,mat,section,a0,a1,profile,n=60) {
    return skin(name,mat,n,profile.length-1,(u,v,i,j)=>section(mix(a0,a1,u),profile[j][0],profile[j][1]),
      (u,v,i,j)=>tone(profile[j][2],1+.05*sin(19*mix(a0,a1,u))),abs(a1-a0)>tau-.0001);
  }
  const domeShade = (u,v)=>{
    const a=(u-.5)*tau;
    const l=clip(.12+1.15*sin(v*PI*.8)+.16*sin(6*a+v)*cos(v*1.57));
    return tone(dye(0x20374e,0x85aec5,l),patina(a*cos(PI*v/2),v));
  };
  skin('Spun crown',steel,84,20,(u,v)=>cap((u-.5)*tau,v*.999),domeShade,true);
  border('Brow shadow',iron,cap,-PI,PI,[[-.023,-.96,0x0e1928],[-.023,.17,dark],[.07,.17,0x345068],[.125,.05,0x4a6680]],84);
  border('Crown fillet',brass,cap,-PI,PI,[[-.008,.04,old],[-.008,.29,old],[.008,.46,gilt],[.054,.46,honey],[.071,.32,gilt],[.071,.1,old]],84);
  border('Incised gold thread',gild,cap,-PI,PI,[[.095,.1,old],[.1,.21,gold],[.109,.19,gilt],[.11,.08,old]],84);
  // The underside is open, with a dark eye band, a leather brow cushion
  // and a turned hem. Shadows behind the vents are real recessed surfaces.
  skin('Blackened inner shell',black,72,8,(u,v)=>cheek((u-.5)*tau,.03+v*1.27,-1.44),0x0a0e18,true,true);
  skin('Padded coif',lining,76,10,(u,v)=>{
    const a=(u-.5)*tau;
    return cap(a,.998*v,-1.32-.55*pow(abs(sin(a*9)),.5));
  },(u,v)=>dye(0x23151c,0x54312b,(1-v)*abs(sin(u*tau*9))),true,true);
  border('Inner leather welt',lining,cheek,-PI,PI,[[.31,-1.37,deep],[.24,-1.83,0x341d20],[.12,-2.12,0x522829],[.02,-1.96,wine],[-.01,-1.37,0x92523c],[-.01,-.62,deep]],80);
  border('Rolled gorget rim',brass,cheek,-PI,PI,[[-.018,-1.41,deep],[-.032,-1.03,old],[-.032,.09,honey],[-.017,.33,gilt],[.016,.38,gold],[.064,.34,honey],[.077,.22,gilt],[.077,-.2,old]],92);
  border('Inset at the chin',iron,cheek,-PI,PI,[[.074,.14,0x23394a],[.135,.13,0x2b4558],[.14,.01,0x111e2e]],84);
  border('Chin gold hairline',brass,cheek,-PI,PI,[[.119,.16,old],[.13,.22,gold],[.14,.15,gilt]],84);
  border('Lower sight rebate',iron,cheek,-1.54,1.54,[[.921,.01,dark],[.94,.21,0x355065],[1,.22,dark],[1,-1.59,0x0e1722]],52);
  border('Sharpened sight edge',gild,cheek,-1.51,1.51,[[.951,.13,old],[.957,.3,honey],[.993,.37,gold],[1.002,.25,gilt],[1.002,-.09,old]],52);

  // Pierced bevor. The four corners of every vent tile connect to a
  // pointed, slanted lancet, then turn back into the blackened shell.
  const lo=.155, hi=.965, low=.235, high=.862, count=5;
  const lean = t => .115*(t-.55);
  const slotOutline=[[-1,-1],[-.44,-1],[0,-1],[.44,-1],[1,-1],[1,-.44],[1,0],[1,.44],[1,1],[.44,1],[0,1],[-.44,1],[-1,1],[-1,.44],[-1,0],[-1,-.44],[-1,-1]];
  const cut=[[-.79,-.72],[-.44,-.89],[0,-1],[.44,-.89],[.79,-.72],[.95,-.34],[1,0],[1,.57],[.86,.82],[.56,.95],[0,1],[-.56,.95],[-.86,.82],[-1,.57],[-1,0],[-.95,-.34],[-.79,-.72]];
  function blendCheek(mesh,coord,n,last) {
    const attr=mesh.geometry.attributes.normal;
    for(let k=0;k<=last;k++) {
      const [a,t]=coord(k%(n+1),Math.floor(k/(n+1)));
      const da=cheek(a+.0001,t).sub(cheek(a-.0001,t)),dt=cheek(a,t+.0001).sub(cheek(a,t-.0001));
      const b=da.cross(dt).normalize();
      attr.setXYZ(k,b.x,b.y,b.z);
    }
  }
  for(const s of [-1,1]) {
    function plate(a0,a1,t0,t1,n,m) {
      const bounds=(u,v)=>{
        let t=mix(t0,t1,v);
        if(a0===lo) {
          const col=Math.round(n*u);
          u=(Math.floor(col/4)+[0,.28,.5,.72][col%4])/count;
        } else {
          const j=Math.round(v*m);
          t=j<=5?low*j/5:j>=9?mix(high,1,(j-9)/3):mix(low,high,[.28,.5,.72][j-6]);
        }
        const shift=lean(t);
        const a=mix(a0+(a0===lo||a0===hi?shift:0),a1+(a1===lo||a1===hi?shift:0),u);
        return [a*s,t];
      };
      const side=skin('Bevor',steel,n,m,(u,v)=>cheek(...bounds(u,v)),(u,v)=>forged(...bounds(u,v)),false,s<0);
      blendCheek(side,(i,j)=>bounds(i/n,j/m),n,(n+1)*(m+1)-1);
    }
    plate(0,lo,0,1,3,12); plate(hi,PI,0,1,31,12);
    plate(lo,hi,0,low,20,5); plate(lo,hi,high,1,20,3);
    for(let k=0;k<count;k++) {
      const w=(hi-lo)/count/2, center=lo+w*(2*k+1);
      const h=.220-.018*k,t0=.548+.017*k;
      const depth=[0,0,0,.042,.002,-.132,-.56,-1.64];
      const wt=[1,.57,.09,0,0,0,0,0],size=[1,1,1,1.14,1.05,.925,.865,.82];
      const coords=(i,j)=>{
        const [x,y]=slotOutline[i],[cx,cy]=cut[i];
        const t=mix(t0+cy*h*size[j],mix(low,high,(y+1)/2),wt[j]);
        const a=center+mix(cx*(.034-.001*k)*size[j],x*w,wt[j])+lean(t);
        return [s*a,t];
      };
      const aperture=skin('Recessed lancet',steel,16,7,(u,v,i,j)=>cheek(...coords(i,j),depth[j]),(u,v,i,j)=>{
        if(j<3) return forged(...coords(i,j));
        return [0,0,0,0xbddbe2,0x526a7b,0x223146,0x0a1520,0x080b12][j];
      },true,s<0);
      blendCheek(aperture,coords,16,33);
    }
    for(const a of [.26,.78,1.24,1.67,2.24,2.79]) nail(cheek(a*s,.041,.38),normal(a*s),.235);
  }

  // Three sliding nape lames. A small scallop over each hinge keeps the
  // edge of the lower plate visible when the head is tipped back.
  for(let k=0;k<3;k++) {
    const start=[1.32,1.29,1.19][k];
    const mould=[[0,-.46,deep],[0,.27,old],[.015,.44,gilt],[.038,.42,honey],[.049,.32,gold],[.049,.22,dark],[.076,.21,0x49657c],[.13,.16,0x7695ac],[.245,.08,0x597b95],[.32,.02,0x354b66],[.42,-.18,dark]];
    const edge=(u,j)=>{
      const t=mould[j][0],a=mix(start, tau-start,u),sweep=.135*pow(1-t/.42,2);
      const a1=a+cos(u*PI)*sweep;
      const y=.146+k*.298+t-.071*pow(abs(cos(a)),7);
      const p=cheek(a1,y,.48+mould[j][1]+.24*k);
      if(k===2) p.y+=max(0,t-.27)*8;
      return p;
    };
    skin('Sliding nape lame',iron,50,mould.length-1,(u,v,i,j)=>edge(u,j),
      (u,v,i,j)=>tone(mould[j][2],1+.16*sin(16*u)-.08*cos(23*u)));
    for(const s of [0,1]) {
      skin('Lame return',bronze,1,mould.length-1,(u,v,i,j)=>edge(s,j).addScaledVector(normal(s===0?start:-start),-1.34*u),old);
      for(const f of [.057,.265,.434]) {
        const u=s===0?f:1-f;
        nail(edge(u,7),normal(mix(start,tau-start,u)),.315);
      }
    }
  }
  // Flat-backed interlocked ribs and the high central comb of the crown.
  function rib(name,mat,angle,start,end,width,profile) {
    skin(name,mat,profile.length-1,20,(u,v,i)=>{
      const t=mix(start,end,v);
      const a=angle+width*profile[i][0]/max(.18,cos(t*PI/2));
      return cap(a,t,profile[i][1]);
    },(u,v,i)=>tone(profile[i][2],.89+.16*v));
  }
  const ribs=[[-1,0,deep],[-.94,.19,gold],[-.78,.28,gilt],[-.62,.26,honey],[-.56,.18,deep],[-.51,.22,0x0d635c],[0,.55,0x179080],[.51,.22,green],[.56,.18,deep],[.62,.26,honey],[.78,.28,gilt],[.94,.19,gold],[1,0,deep]];
  for(const a of [0,PI]) rib('The hart’s green crest',enamel,a,.073,.855,.152,ribs);
  for(const s of [-1,1]) {
    for(const a of [1.1,2.12]) {
      rib('Gilded crown seam',brass,a*s,.067,.852,.032,[[-1,-.02,old],[-.75,.124,honey],[0,.21,gilt],[.75,.124,gold],[1,-.02,old]]);
      for(const t of [.146,.575]) nail(cap(a*s,t,.155),V(s*sin(a),sin(t*PI/2),cos(a)).normalize(),.235);
    }
    for(const a of [1.61,2.59]) nail(cap(s*a,.032,.42),normal(s*a),.21);
  }
  // A leaf consists of a folded blade with a convex midrib. Its centreline
  // and edges are sampled on the same armour surface so it wraps the dome.
  function leaf(name,mat,course,half,depth,colors,m=16) {
    const xs=[-1,-.83,-.63,-.06,0,.06,.63,.83,1];
    const relief=[0,.25,.43,.88,1,.92,.52,.25,0];
    skin(name,mat,8,m,(u,v,i)=>{
      const thick=pow(max(.0001,sin(PI*v)),.52);
      return course(v,xs[i]*ramp(half,v),relief[i]*depth*thick);
    },(u,v,i)=>tone(colors[i],.84+.2*sin(PI*v)+.08*v));
  }
  const leafgold=[old,gold,gilt,honey,gilt,gold,gold,honey,old];
  const leafpine=[0x092e38,0x34b298,0x158977,0x0a6c60,0x71c8a2,0x27a486,0x0b776e,0x0c504d,0x092e38];
  const niello=[0x273c50,0x374e61,0x30445b,0x1f3247,0x253545,0x568398,0x6995ac,0xb1cbd0,0x7496ab];
  for(const s of [-1,1]) {
    // Recessed sprigs chased into the rain lip of the visor.
    const sprig=(a,t,w,d)=>cheek(s*a,t+w,.075+d);
    leaf('Engraved stem',iron,(v,w,d)=>sprig(.126+.861*v,.201+.051*v+.104*v*v,w,d),[.001,.009,.011,.007,.001],.039,niello);
    leaf('Chased gold leaf',gild,(v,w,d)=>sprig(.472+.462*v,.234+.046*v+.098*v*v,w,d),[.001,.014,.021,.012,.001],.078,leafgold);
    leaf('Engraved leaf',iron,(v,w,d)=>sprig(.511+.323*v,.234+.027*v-.042*sin(PI*v),w,d),[.001,.016,.014,.001],.051,niello);
    leaf('Engraved bud',iron,(v,w,d)=>sprig(.782+.233*v,.296-.069*v,w,d),[.001,.019,.021,.001],.054,niello);
    nail(cheek(s*.223,.207,.092),normal(s*.253),.187);
    // A hinged cheek guard covers the back end of the sight.
    function guard(u,v,d) {
      const a=s*(mix(.995+.156*(1-v),1.512,u)-.086*sin(v*PI));
      const t=.132+v*1.041+.035*u;
      const p=cheek(a,t,d+.44+.12*sin(PI*u));
      if(t>1) p.y-=(t-1)*5;
      return p;
    }
    skin('Temple guard',iron,9,14,(u,v)=>guard(u,v,0),(u,v)=>dye(0x22394d,0x567990,sin(v*PI)),false,s<0);
    skin('Temple edge',brass,5,14,(u,v,i)=>guard([0,0,.032,.11,.16,.18][i],v,[-.48,.14,.22,.24,.09,-.15][i]),
      (u,v,i)=>[old,honey,gilt,gold,honey,old][i],false,s<0);
    leaf('Chased cheek leaf',brass,(v,w,d)=>guard(.35+.168*v+w,.065+.756*v,d+.01),[.001,.14,.116,.18,.001],.15,leafgold);
    for(const v of [.08,.69]) nail(guard(.73,v,.04),normal(s*1.32),.295);
    // Ornamental antler branches chasing back from the jewel.
    leaf('Arch of the brow',brass,(v,w,d)=>{
      const a=.033+v*.965;
      return cap(s*a,.076+.025*sin(PI*v)+.14*v*v+w,d+.16);
    },[.033,.069,.048,.031,.001],.4,leafgold,23);
    leaf('High brow tine',brass,(v,w,d)=>{
      const a=.079+.594*v;
      return cap(s*a,.124+.134*v+.14*v*v+w,d+.135);
    },[.012,.051,.038,.029,.001],.32,leafgold);
    leaf('Sprig of enamel',enamel,(v,w,d)=>{
      const a=.09+.39*v;
      return cap(s*a,.242+.26*v+w,d+.12);
    },[.001,.034,.046,.033,.001],.205,leafpine);
    leaf('Temple tine',brass,(v,w,d)=>{
      const a=.535+.338*v;
      return cap(s*a,.131+.13*v+.10*v*v+w,d+.108);
    },[.017,.025,.011,.001],.22,leafgold);
    nail(cap(.886*s,.032,.435),normal(.886*s),.245);
  }

  // Ridged nasal, padded behind the bridge. Width increases abruptly at
  // the eyes, then divides into the two chased brows.
  const bridge=[
    [-.025,.96,.58],[.048,1.14,.67],[.137,.94,.78],[.284,.57,.85],[.456,.53,.89],
    [.68,.677,.95],[.83,.807,1.07],[.949,1.10,1.14],[1,1.33,1.16],[1.100,1.62,1.2],
    [1.17,1.95,1.12],[1.251,2.24,.89],[1.36,1.44,.43]
  ];
  const nasal=(x,t,w,h)=>{
    const p=t<=1?cheek(0,t):cap(0,(t-1.106)*.722);
    p.x=x*w; p.y+=.2*w*abs(x);
    p.z+=h-w*.54*abs(x)-.71*abs(x);
    return p;
  };
  const shape=[[-1,-1.53,deep],[-1,-.14,old],[-.91,.095,gilt],[-.78,.09,gold],[-.71,-.034,old],[-.58,.01,honey],[-.08,.06,gilt],[0,.09,gilt],[.08,.06,gold],[.58,.01,honey],[.71,-.034,old],[.78,.09,gold],[.91,.095,gilt],[1,-.14,old],[1,-1.53,deep]];
  skin('Faceted nasal',brass,shape.length-1,bridge.length-1,(u,v,i,j)=>{
    const [t,w,h]=bridge[j], [x,d]=shape[i];
    return nasal(x,t,w,h+d);
  },(u,v,i)=>shape[i][2]);
  nail(nasal(0,.065,.75,.83),Z,.33);
  skin('Nasal enamel point',enamel,4,6,(u,v,i,j)=>{
    const [t,w,h]=bridge[2+j],q=(2*u-1)*[.004,.239,.308,.354,.429,.398,.004][j];
    return nasal(q,t,w,h+.146-.07*abs(2*u-1));
  },(u,v,i)=>leafpine[i*2]);

  // A step-cut green stone backed with a warm, dark gold collet.
  function emerald(name,base,n,halfW,halfH,h,borderWidth=1.36) {
    const up=Y.clone().addScaledVector(n,-Y.dot(n)).normalize(), right=up.clone().cross(n);
    const outline=[[0,1],[-.755,.34],[-1,0],[-.658,-.41],[0,-1],[.658,-.41],[1,0],[.755,.34],[0,1]];
    const at=(i,r,z)=>{
      const [x,y]=outline[i];
      return base.clone().addScaledVector(n,z*h).addScaledVector(right,x*r*halfW).addScaledVector(up,y*r*halfH);
    };
    const frame=[[borderWidth,-1.6,deep],[borderWidth,-.12,old],[borderWidth-.12,.11,gilt],[1.103,.145,gold],[1.076,.225,gilt],[1,.142,old],[.955,-.016,deep]];
    skin(name+' setting',brass,8,frame.length-1,(u,v,i,j)=>at(i,frame[j][0],frame[j][1]),(u,v,i,j)=>frame[j][2],true);
    const tint=[0x0e715a,0x14bc8d,0x63ffbc,0x059365,0x10bf7e,0x087656,0x1eb476,0x087a69,0x0e715a];
    skin(name,jewel,8,3,(u,v,i,j)=>at(i,[1.015,.928,.51,.007][j],[.008,.37,.887,1][j]),
      (u,v,i,j)=>j===0?0x003d3b:j===3?0x50dc95:tint[i],true);
  }
  emerald('Stone of the glade',V(0,23.44,19.11),V(0,.381,1).normalize(),1.88,3.15,1.14,1.42);
  emerald('Nape clasp',V(0,11.078,-16.83),V(0,0,-1),.842,1.316,.453);

  for(const s of [-1,1]) {
    const base=V(s*13.38,18.92,1.12),n=V(s,.021,.073).normalize();
    const up=Y.clone().addScaledVector(n,-Y.dot(n)).normalize(),right=up.clone().cross(n);
    turn('Leather hinge gasket',lining,base,n,[[-.58,4.62,deep],[.65,4.68,wine],[1.02,4.36,deep]],wine,36);
    turn('Hinge boss',brass,base,n,[[.71,4.44,old],[1.14,4.54,gold],[1.46,4.36,gilt],[1.51,4.07,honey],[1.385,3.94,old],[1.43,3.82,0x482429],[1.72,3.66,gold],[1.85,3.54,gilt],[1.8,3.34,old]],old,40);
    turn('Fluted hinge enamel',enamel,base,n,[[1.62,3.4,dark],[1.84,3.36,green],[2.22,2.42,0x147364],[2.29,.01,0x063846]],green,36);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const radial=right.clone().multiplyScalar(sin(a)).addScaledVector(up,cos(a));
      const lateral=radial.clone().cross(n);
      const centre=base.clone().addScaledVector(n,2.19);
      if(i%2) nail(base.clone().addScaledVector(n,1.5).addScaledVector(radial,4.26),n,.193);
      leaf('Sunburst',gild,(v,w,d)=>centre.clone().addScaledVector(radial,.8+v*(i%2?1.72:2.48)).addScaledVector(lateral,w)
        .addScaledVector(n,.183-.485*v*v+d),[.02,.589,.324,.002],.25,leafgold,6);
    }
    emerald('Pivot jewel',base.clone().addScaledVector(n,2.53),n,1.12,1.36,.765);
  }

  // Antlers keep the darker porous cortex at the beam and become smooth
  // ivory near the tips. Different cambers give the tines a natural spread.
  for(const s of [-1,1]) {
    const mirror=points=>points.map(([x,y,z])=>V(s*x,y,z));
    const beam=mirror([[12.06,21.16,-1.46],[15.77,25.95,.06],[19.68,29.65,1.52],[24.44,32.25,1.98],
      [27.21,36.34,1.03],[27.74,41.51,-.76],[26.55,46.84,-2.69],[23.47,51.49,-4.17],
      [19.49,54.15,-4.24],[14.84+s*.6,57.71+s*.41,-3.27]]);
    const branches=[];
    function bone(name,path,radius,base,n,m) {
      const twig=stem(name,horn,path,radius,(u,v,i,j,p)=>{
        const theta=u*tau, w=base+v*(1-base);
        const ring=.59*sin(6*theta+2.8*v)+.26*cos(3*theta-v)+.15*cos(9*theta);
        const bone=dye(0x84512d,0xd9bd94,(p.y-24)*.178+ring*.132);
        bone.lerp(C(0xe0dbcf),clip((p.y-27)*.089+ring*.102));
        return bone.multiplyScalar(.881+(.124-.087*w)*ring+.034*cos(theta*2-v));
      },n,m,Z,.034);
      const line=spline(path);
      const segments=[];
      for(let i=0;i<m;i++){
        const a=line.getPoint(i/m),d=line.getPoint((i+1)/m).sub(a);
        segments.push({a,d,inv:1/d.lengthSq()});
      }
      branches.push({segments,radius,attr:twig.geometry.attributes});
    }
    bone('Ivory main beam',beam,[2.43,2.34,2.27,1.995,1.8,1.655,1.519,1.301,.847,.035],0,20,42);
    bone('Swept brow tine',mirror([[19.21,29.41,1.64],[20.02,32.12,3.88],[19.28,36.02,6.06],[16.6,38.95,6.57],[13.82,41.35,5.85],[12.91+s*.56,44.74,4.19]]),
      [1.837,1.455,1.232,.921,.546,.032],.23,16,24);
    bone('Lower outward tine',mirror([[25.7,34.5,1.51],[28.94,36.345,2.297],[32.58,38.186,2.13],[34.97,41.238,1.302],[35.52+s*.33,45.7+s*.39,-.61]]),
      [1.73,1.305,1.08,.679,.035],.395,16,19);
    bone('Treze tine',mirror([[27.45,39.57,-.04],[25.02,42.26,.319],[21.41,44.61,1.909],[19.12,47.42,2.728],[18.09+s*.317,50.61+s*.51,2.387]]),
      [1.52,1.235,.976,.582,.031],.494,16,18);
    bone('Royal fork',mirror([[26.14,47.06,-2.853],[27.64,49.95,-3.053],[29.232,53.657,-2.344],[29.13,56.64,-1.12],[27.56+s*.53,59.9-s*.51,.132]]),
      [1.42,1.21,.948,.533,.029],.67,16,18);
    bone('Crown point',mirror([[21.67,52.782,-4.194],[20.746,55.29,-4.345],[20.44,58.388,-3.507],[21.27+s*.27,61.126+s*.41,-1.98]]),
      [1.165,.855,.561,.025],.79,14,14);

    // Blend the grain and highlights across the crotch of each branch.
    function fuseNormals(branch,other) {
      const {position,normal}=branch.attr, {segments,radius}=other;
      const p=V(),delta=V(),near=V(),out=V();
      for(let k=0;k<position.count;k++) {
        p.fromBufferAttribute(position,k);
        let gap=1.34;
        for(let i=0;i<segments.length;i++) {
          const {a,d,inv}=segments[i];
          const t=clip(delta.subVectors(p,a).dot(d)*inv);
          delta.addScaledVector(d,-t);
          const distance=delta.length()-ramp(radius,(i+t)/segments.length);
          if(distance<gap){gap=distance; near.copy(delta);}
        }
        if(gap<1.34){
          out.fromBufferAttribute(normal,k).lerp(near.normalize(),.49*clip(1-gap/1.34)**1.6).normalize();
          normal.setXYZ(k,out.x,out.y,out.z);
        }
      }
    }
    for(const branch of branches.slice(1)) {
      fuseNormals(branch,branches[0]); fuseNormals(branches[0],branch);
    }

    const foot=beam[0],axis=beam[1].clone().sub(foot).normalize(),[a,b,c]=frame(axis,Z);
    turn('Antler mount',bronze,foot,axis,[[-1.1,3.18,deep],[.91,3.48,old],[1.31,3.64,gilt],[1.77,3.61,honey],[2.06,3.45,gold],[2.09,3.16,deep],
      [2.67,3.02,old],[4.42,2.83,deep],[5.045,2.71,old],[5.42,2.505,honey],[5.46,2.06,old]],old,40,1,.033);
    turn('Antler socket cloisonne',enamel,foot,axis,[[2.29,3.23,dark],[2.55,3.235,green],[3.88,3.042,0x168578],[4.22,2.869,dark]],green,36);
    turn('Socket coronet',brass,foot,axis,[[3.92,2.91,old],[4.184,3.13,gilt],[4.58,3.224,gold],[4.862,3.112,honey],[4.93,2.604,old]],honey,36);
    for(let k=0;k<10;k++){
      const angle=tau*k/10;
      const normal=a.clone().multiplyScalar(sin(angle)).addScaledVector(c,cos(angle));
      const side=normal.clone().cross(axis);
      const p=foot.clone().addScaledVector(axis,3.18).addScaledVector(normal,3.12);
      nail(p,normal,.218);
      leaf('Calyx prong',brass,(v,w,d)=>foot.clone().addScaledVector(axis,4.343+(k%2?2.683:1.95)*v)
        .addScaledVector(normal,3.04-.78*v+d).addScaledVector(side,w),[.845,.7,.423,.026],.25,leafgold,6);
    }
    const tie=V(s*19.75,34.66,5.529),direction=V(-s*.23,.87,.442).normalize();
    turn('Beam binding',brass,tie,direction,[[-.72,1.26,old],[-.687,1.59,gold],[-.536,1.63,gilt],[-.41,1.53,honey],[-.34,1.527,old],
      [-.292,1.521,green],[.21,1.519,0x128473],[.265,1.536,old],[.36,1.57,gold],[.52,1.566,gilt],[.616,1.265,old]],honey,28);
  }

  // Plume cup — scalloped and folded like the gold on the temple clasps.
  const apex=V(0,34.305,-.44),up=V(.042,1,-.147).normalize();
  turn('Plume seat',brass,apex,up,[[-.66,4.04,old],[.37,4.38,honey],[.72,4.284,gilt],[.94,3.942,gold],[1.16,3.81,old],[1.31,3.221,gilt],[1.59,2.737,honey],[1.764,2.24,old]],honey,40);
  turn('Quill socket',enamel,apex,up,[[1.52,2.59,dark],[2.47,2.52,green],[3.167,2.638,0x1c9b81],[3.72,2.94,dark],[3.83,.01,0x062f35]],green,36);
  turn('Coronet of the plume',brass,apex,up,[[3.03,2.331,old],[3.28,2.927,honey],[3.7,3.106,gilt],[3.928,3.015,gold],[4.01,2.372,old]],gold,36);
  for(let k=0;k<12;k++) {
    const a=tau*k/12,radial=V(sin(a),0,cos(a)),side=radial.clone().cross(up);
    const root=apex.clone().addScaledVector(radial,2.59).addScaledVector(up,1.537);
    leaf('Leaf of the coronet',brass,(v,w,d)=>root.clone().addScaledVector(up,v*(k%2?4.531:5.72)).addScaledVector(side,w)
      .addScaledVector(radial,.996*v*v+.142*sin(PI*v)+d),[.111,.218,.766,.612,.018],.275,leafgold,8);
  }
  // The feather fan is wrapped around a falling S. Long primary feathers
  // enclose the core, shorter overlapping coverts add colour and motion.
  function sweep(t) {
    if(t<=.73) {
      const a=t*PI/.73;
      return V(.16+.65*t+.86*t*t,37.3+15.38*sin(a),-14.25+13.36*cos(a));
    }
    const a=PI+(t-.73)*PI/.54;
    return V(.16+.65*t+.86*t*t,37.3+10.386*sin(a),-35.79-8.18*cos(a));
  }
  const width=[1.751,3.068,4.091,4.48,4.3,3.594,2.623,1.482,.018];
  const cross=V(1,0,.18);
  function quill(t,angle,extrude) {
    const [a,b,c]=frame(sweep(t+.0001).sub(sweep(t-.0001)),cross),r=ramp(width,t)+extrude;
    return sweep(t).addScaledVector(a,sin(angle)*r).addScaledVector(c,cos(angle)*r);
  }
  skin('Dense velvet underplume',silk,48,43,(u,v)=>quill(v,u*tau,.14*sin(PI*v)*sin(tau*8*u+3*v)),
    (u,v)=>dye(0x021f1b,0x09553a,.58+.29*sin(tau*8*u+3*v)),true);
  const colours=[
    [0x073233,0x088359,0x64dd88],[0x0a3434,0x0a604a,0x2cb779],[0x092529,0x0a724b,0x36c987],
    [0x063337,0x139363,0x80e390],[0x063332,0x048050,0x31c66a],[0x0b3541,0x0e664d,0x5bcb75]
  ];
  function feather(idx,phase,start,end,layer,span) {
    const steps=layer===0?27:20, coloursHere=colours[(idx*5+layer*2)%colours.length];
    const [root,mid,tip]=coloursHere;
    const xs=[-1,-.922,-.735,-.42,-.103,-.04,0,.04,.103,.42,.735,.922,1];
    skin('Feather vane',silk,xs.length-1,steps,(u,v,i,j)=>{
      const t=mix(start,end,v),x=xs[i],z=abs(x);
      const notch=(j===steps-4-idx%4&&x>0||j===steps-9-idx%3&&x<0)?.136:0;
      const taper=pow(.0004+sin(PI*(v*.79+.21)),.66);
      const a=phase+.47*v-.266*sin(4.34*v+.304*layer)+.139*sin(idx*4.81)*v;
      const angle=a+x*span*taper*(1-notch*z*z*z);
      const depth=(.727*layer+1.038-.648*z*z+.252*(1-z)+.09*max(0,1-14*z))*pow(max(.01,sin(PI*v*.724)),.82);
      return quill(t,angle,depth+.54*pow(v,6)+(.3-v)*.18*layer);
    },(u,v,i)=>{
      const t=abs(xs[i]), side=xs[i]>0?1:.81;
      const c=dye(root,mid,clip(v*2.04)*(.82+.073*layer));
      c.lerp(C(tip),clip((v-.676)*2.7)*(.724+.06*layer));
      const vein=.124*cos(46*v+3.44*t)*sin(PI*v);
      c.multiplyScalar((1.098-.704*t*t+vein)*side);
      if(i===6) c.lerp(C(0x96dd8c),.217+.176*v);
      if(i===5||i===7) c.multiplyScalar(.744);
      return c;
    });
  }
  for(let i=0;i<8;i++) feather(i,tau*i/8,.012,.91+.073*cos(i*1.717),0,.54);
  for(let i=0;i<7;i++) feather(i,.22+tau*i/7,.031,.618+.102*cos(i*2.08),1,.588);
  for(let i=0;i<7;i++) feather(i,.674+tau*i/7,.019,.36+.064*sin(i*2.85),2,.496);
  helm.scale.setScalar(.01);
  return helm;
}
