import * as THREE from 'three';

// Briarheart. The blade, the acorns in the mount and the living bramble
// all grow from the same ogee curves. Dimensions in metres, cutting edge to -X.
export const view = [0.31, 0.32, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = "Briarheart • forester's axe";
  const PI = Math.PI, TAU = 2 * PI, { sin, cos, pow, abs, max, min, sqrt } = Math;
  const vec = (x, y, z) => new THREE.Vector3(x, y, z);
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  function smooth(a,b,x) {
    const u = clamp((x-a)/(b-a));
    return u*u*(3-2*u);
  }
  const color = c => typeof c === 'number' ? new THREE.Color(c) : c.clone();
  const dye = (a,b,t) => color(a).lerp(color(b),clamp(t));
  const lit = (a,t) => color(a).multiplyScalar(max(0,t));
  const cubic = (a,b,c,d,t) => {
    const u = 1-t;
    return a.map((v,i)=>u*u*u*v + 3*t*u*u*b[i] + 3*t*t*u*c[i] + t*t*t*d[i]);
  };
  const path = pts => {
    const spline = new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:vec(...p)));
    return t=>spline.getPoint(clamp(t));
  };

  // One indexed buffer per finish. Seams at changes in the grind and in
  // the goldsmith's bevels keep their hard normals, the long curves stay soft.
  const batches = [];
  function finish(name, metalness, roughness, extra={}) {
    const material = new THREE.MeshStandardMaterial({
      name, vertexColors: true, roughness, metalness, ...extra
    });
    const batch = {material, p:[], c:[], uv:[], indices:[], seams:[]};
    batches.push(batch);
    return batch;
  }
  const green = finish("Verdigris • green-stained pattern steel", .55, .32);
  const grind = finish("Honed mint-silver cutting steel", .69, .235);
  const gild = finish("Burnished antique honey gold", .67, .32);
  const bronze = finish("Warm chased bronze", .52, .415);
  const iron = finish("Blued iron • blackened undercuts", .53, .4);
  const jade = finish("Polished malachite enamel", .36, .24);
  const jewel = finish("Sunset amber • faceted resin", .285, .205, {
    emissive: 0x8e1500, emissiveIntensity: .19, flatShading: true
  });
  const wood = finish("Rift-sawn oak • linseed oil and stain", .025, .53);
  const hide = finish("Oxide-red saddle leather", .038, .59);
  const briar = finish("Bramble bark • olive and moss", .04, .5);
  const foliage = finish("Waxy young thorn leaves", .075, .395);
  const horn = finish("Pale horn • new thorns", .12, .34);

  let mirror = false;
  function twin(fn) {
    const old=mirror;
    mirror=true;
    fn();
    mirror=old;
  }
  function grid(mat, n, m, fn, reverse=false, loop=false) {
    const first=mat.p.length/3, stride=m+1;
    for(let i=0;i<=n;i++) {
      for(let j=0;j<=m;j++) {
        const [p,c] = fn(i/n,j/m,i,j), col=color(c);
        mat.p.push(p.x,p.y,p.z);
        mat.c.push(col.r,col.g,col.b);
        mat.uv.push(i/n,j/m);
      }
      if(loop) mat.seams.push([first+i*stride,first+i*stride+m]);
    }
    function join(offset,flip) {
      for(let i=0; i<n; i++) for(let j=0;j<m;j++) {
        const a=offset+i*stride+j, b=a+stride;
        if(flip) mat.indices.push(a,a+1,b,b,a+1,b+1);
        else mat.indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
    join(first,reverse);
    if(mirror) {
      const end = mat.p.length/3;
      for(let k=first;k<end;k++) {
        mat.p.push(mat.p[3*k],mat.p[3*k+1],-mat.p[3*k+2]);
        mat.c.push(mat.c[3*k],mat.c[3*k+1],mat.c[3*k+2]);
        mat.uv.push(mat.uv[2*k],mat.uv[2*k+1]);
      }
      if(loop) for(let i=0;i<=n;i++) mat.seams.push([end+i*stride,end+i*stride+m]);
      join(end,!reverse);
    }
  }
  const front=vec(0,0,1), right=vec(1,0,0);
  function tube(mat, curve, radius, tint, steps=24, sides=8, guide=front) {
    const points=[], frames=[];
    let normal=guide.clone();
    for(let i=0;i<=steps;i++) {
      const u=i/steps, p=curve(u);
      const tangent=curve(clamp(u+.0005)).sub(curve(clamp(u-.0005))).normalize();
      normal=normal.clone().addScaledVector(tangent,-tangent.dot(normal));
      if(normal.lengthSq()<1e-6) normal.crossVectors(tangent,right);
      normal.normalize();
      points.push(p);
      frames.push([normal,vec().crossVectors(normal,tangent)]);
    }
    grid(mat,steps,sides,(t,v,i)=>{
      const [n,b]=frames[i], a=TAU*v;
      const r=max(.00005,typeof radius==='function'?radius(t):radius);
      const p=points[i].clone().addScaledVector(n,r*cos(a)).addScaledVector(b,r*sin(a));
      const c=typeof tint==='function'?tint(t,v):tint;
      return [p,lit(c,.925+.075*cos(a))];
    },false,true);
  }

  const ochre=0x8b4520, lightGold=0xffdb83, gold=0xe8a341, oldGold=0xbb6926;
  const ink=0x13212b, dark=0x233e43, gun=0x375459, lightIron=0x648687;
  // Embossed leaves are folded along a central keel, with a return on
  // the underside. The same construction makes the leaf-shaped gold mounts.
  function leaf(mat, points, width, height, colors, up=front, segments=14, bias=0) {
    const spine=path(points);
    const profiles=[-1,-.79,-.08,0,.105,.81,1], h=[0,.44,.88,1,.8,.39,0];
    function sample(t,v,j,under=false) {
      const P=spine(t), T=spine(clamp(t+.003)).sub(spine(clamp(t-.003))).normalize();
      const L=up.clone().cross(T).normalize(), N=T.clone().cross(L).normalize();
      const f=pow(max(.0001,sin(PI*t)),.79), q=profiles[j];
      P.addScaledVector(L,q*f*width*(1+bias*(.5-t)));
      P.addScaledVector(N,f*height*(under?-.5*(1-abs(q)):h[j]));
      const tint=under?dye(colors[0],colors[2],1-abs(q)):colors[j===3?3:(j===0||j===6?0:(j<3?1:2))];
      return [P,lit(tint,.72+.28*sin(PI*t)+.26*t)];
    }
    for(let j=0;j<6;j++) grid(mat,segments,1,(t,v)=>sample(t,v,j+v));
    grid(mat,segments,2,(t,v)=>sample(t,v,6*v,true),true);
  }

  // The blank has four distinct curves, from the nicked edge through
  // its concave grind and into the two deeply scooped shoulders of the eye.
  const crown=[-.204,.921], beard=[-.186,-.151];
  const cutting=t=>t<.48 ?
    cubic(crown,[-.485,.884],[-.683,.711],[-.689,.443],t/.48):
    cubic([-.689,.443],[-.695,.171],[-.502,-.108],beard,(t-.48)/.52);
  const grindLine=t=>t<.48 ?
    cubic(crown,[-.435,.812],[-.559,.667],[-.568,.443],t/.48):
    cubic([-.568,.443],[-.576,.212],[-.438,-.006],beard,(t-.48)/.52);
  const shoulder=t=>t<.396 ?
    cubic(crown,[-.377,.692],[-.216,.611],[-.008,.604],t/.396):
    t>.53 ? cubic([-.008,.363],[-.314,.331],[-.385,.041],beard,(t-.53)/.47):
    [-.008,mix(.604,.363,(t-.396)/.134)];
  const chips=[[.135,.0034,.007],[.276,.007,.018],[.286,.002,.006],[.428,.0027,.006],[.617,.0045,.011],[.774,.008,.018],[.862,.0024,.007]];
  function nick(t) {
    let amount=0;
    for(const [center,w,d] of chips) amount+=max(0,1-abs(t-center)/w)*d;
    return amount;
  }
  const bladeSteps=Array.from({length:83},(_,i)=>i/82);
  for(const [c,w] of chips) bladeSteps.push(c-w,c,c+w);
  bladeSteps.push(.396,.53,.48);
  bladeSteps.sort((a,b)=>a-b);
  function bladePoint(t,s,z,damage=true) {
    const a=cutting(t), b=grindLine(t), c=shoulder(t);
    const f=clamp(s), g=max(0,s-1), d=damage?nick(t)*(1-f):0;
    const dX=b[0]-a[0], dY=b[1]-a[1];
    const h=sqrt(dX*dX+dY*dY)+1e-8;
    return vec(mix(a[0],b[0],f)+d*dX/h+(c[0]-b[0])*g,
               mix(a[1],b[1],f)+d*dY/h+(c[1]-b[1])*g,
               z*(.016+.984*pow(min(1,5.3*t,5.3*(1-t)),.82)));
  }
  function bladeBand(mat,a,b,c,d,cols,rows=1) {
    grid(mat,bladeSteps.length-1,rows,(_,v,i)=>{
      const t=bladeSteps[i], p=bladePoint(t,mix(a,c,v),mix(b,d,v));
      const shade=typeof cols==='function'?cols(t,v,p):dye(cols[0],cols[1],v);
      const w= .89+.16*sin(11*t-.4)+.06*sin(30*t+1)+.07*sin(6*p.x+9*p.y);
      return [p,lit(shade,w)];
    });
  }
  function steelTone(t,v,p) {
    const reflection=.22+.52*pow(.5+.5*cos(13*t-2*v-2.85),3)+.12*sin(p.y*38+5*v);
    const enameled=dye(0x05504c,0x3aca8a,reflection);
    const shadow=pow(smooth(.25,.98,v),1.6)*.8;
    return dye(enameled,0x092f38,shadow);
  }
  twin(()=>{
    bladeBand(grind,0,.0016,.052,.0052,[0xffffff,0xbdfddc]);
    bladeBand(grind,.052,.0052,.118,.0084,[0x86ccb5,0xe4fff2]);
    bladeBand(grind,.118,.0084,.91,.032,(t,v)=>{
      const beam=.27+.65*pow(.5+.5*sin(t*37+v*.9),4);
      return dye(dye(0x69d9ab,0xe2fff0,beam),dye(0x28836a,0x83deaf,beam),v);
    },4);
    bladeBand(grind,.91,.032,1,.036,[0x317c68,0xd4ffe0]);
    bladeBand(green,1,.036,1.027,.038,[0x0b4a43,0x21876d]);
    bladeBand(green,1.027,.038,1.89,.045,steelTone,17);
    bladeBand(iron,1.89,.045,1.966,.043,[0x142c32,gun]);
    bladeBand(gild,1.966,.043,2,.035,[lightGold,oldGold]);
    // Slightly irregular burnishing lines. They follow the curve of the
    // edge, interrupted precisely where the polisher has met a chip.
    for(let i=0;i<38;i++) {
      const t=.066+i*.0228+.005*sin(i*44.4);
      if(nick(t)>0) continue;
      const w=.00045+.0014*(.5+.5*cos(i*71.3)), end=.28+.61*(.5+.5*cos(i*36.7));
      grid(grind,3,1,(u,v)=>{
        const s=mix(.126,end,u), b=t+.004*u+w*(v-.5)*(1-u*.95);
        return [bladePoint(b,s,mix(.0084,.032,(s-.118)/.792)+.00026,false),
          i%3?0xa9ebc2:0x55a889];
      },true);
    }
  });
  for(const edge of [0,2]) grid(edge===0?grind:bronze,bladeSteps.length-1,1,(_,v,i)=>{
    const t=bladeSteps[i];
    return [bladePoint(t,edge,(edge===0?.0016:.035)*(1-2*v)),edge===0?0xbaf2de:0x9d5826];
  },edge===0);

  // The poll is a second, smaller hooked thorn. The peaked ridge carries
  // light continuously from the shoulder into the polished point.
  function hook(t,v,h) {
    const tip=[.361,.193];
    const a=cubic([.025,.377],[.145,.418],[.278,.379],tip,t);
    const b=cubic([.025,.608],[.22,.647],[.377,.498],tip,t);
    return vec(mix(a[0],b[0],v),mix(a[1],b[1],v),h*pow(max(.0001,1-t*t),.87));
  }
  twin(()=>{
    const sections=[[0,.027,0x5bb996],[.1,.042,0x74dfb0],[.155,.048,0x276654],[.49,.062,0x156757],
      [.61,.066,0x62cf9c],[.665,.064,0x183f42],[.875,.055,0x253235],[.91,.059,oldGold],[.96,.052,lightGold],[1,.04,oldGold]];
    for(let i=1;i<sections.length;i++) {
      const [a,h,c]=sections[i-1], [b,k,d]=sections[i];
      grid(i>=7?gild:i>=5?iron:green,26,1,(t,v)=>[
        hook(t,mix(a,b,v),mix(h,k,v)),lit(dye(c,d,v),.68+.39*sin(PI*t)+.26*t)]);
    }
  });
  for(const side of [0,1]) grid(side?bronze:green,26,1,(t,v)=>[
    hook(t,side,(side?.04:.027)*(2*v-1)),side?0xaa592a:0x10544b],!!side);

  const goldLeaf=[ochre,0xffd779,0xd98629,0xffedb1];
  const deepLeaf=[0x102929,0x375b53,0x193438,0x658a70];
  const greenLeaf=[0x0a3f37,0x68daa3,0x21986d,0xc8ffc8];
  twin(()=>{
    // Draw the two gold knees around the haft, with a hairline of
    // old blue steel separating the large bright and dark masses.
    const frame=[[1.51,.041,0x0f443a],[1.53,.044,0x0e2c32],
      [1.57,.046,0xf1b75b],[1.594,.049,lightGold],[1.618,.046,0x8b4a25],
      [1.65,.047,ink],[1.81,.051,gun],[1.87,.055,0xae5622],
      [1.914,.058,lightGold],[1.96,.053,gold],[2,.035,oldGold]];
    for(let j=1;j<frame.length;j++) {
      const [a,h,c]=frame[j-1], [b,k,d]=frame[j];
      grid(j<2||j===5||j===6?iron:gild,82,1,(u,v)=>{
        const t=.018+u*.964;
        const flare=(.72-.16*cos(TAU*t)-.095*cos(6*PI*t))*(1-.68*Math.exp(-pow((t-.472)/.171,2)));
        const s=2-(2-mix(a,b,v))*flare;
        return [bladePoint(t,s,mix(h,k,v)),lit(dye(c,d,v),.78+.21*sin(20*t)+.1*cos(41*t))];
      });
    }
    // Chased channels follow the temper line, breaking at the central
    // spear point. The warm flecks at their ends are inlaid brass.
    function chase(from,to,begin,end,width,curve,h,mat,shade) {
      grid(mat,26,2,(u,v)=>{
        const s=1+mix(begin,end,u)+curve*sin(PI*u);
        const t=mix(from,to,u);
        const b=s+(v-.5)*width*pow(max(.0001,sin(PI*u)),.74);
        const z=.038+.007*(b-1.027)/.863;
        return [bladePoint(t,b,z+h),v===.5?shade:lit(shade,.67)];
      },to<from);
    }
    for(const [a,b,direction] of [[.096,.417,1],[.918,.545,-1]]) {
      chase(a,b,.22,.047,.031,-.028,.00038,green,0x0a4740);
      chase(a,b,.22,.06,.009,-.028,.00059,green,0x88e5b5);
      chase(a+direction*.046,b-direction*.033,.25,.076,.013,.01,.00056,green,0x0e594d);
      chase(b-direction*.078,b+.028*direction,.075,.065,.043,-.003,.00077,gild,0xf2bb5c);
      chase(b+direction*.03,b+direction*.046,.064,.062,.028,0,.00084,gild,0xf8d677);
    }
    // A spear leaf, a pair of scrolls and two secondary buds. Keep a
    // generous uninterrupted field of green between them and the grind.
    function mount(pts,w,h,inner=true) {
      leaf(iron,pts,w*1.14,h*.66,deepLeaf,front,18);
      const lift=d=>pts.map(([x,y,z],i)=>[x,y,z+d*sin(i*PI/(pts.length-1))+.001]);
      leaf(gild,lift(h*.27),w,h,goldLeaf,front,20);
      if(inner) {
        const line=path(lift(h*.27));
        const bud=[.08,.30,.52,.70,.9].map(t=>{
          const p=line(t);
          return [p.x,p.y,p.z+pow(sin(PI*t),.79)*h*.87];
        });
        leaf(jade,bud,.64*w,h*.79,greenLeaf,front,16);
      }
    }
    mount([[-.055,.482,.056],[-.174,.493,.05],[-.294,.491,.043],[-.395,.46,.041],[-.517,.426,.0385]],.061,.019);
    mount([[-.07,.52,.061],[-.18,.555,.051],[-.282,.597,.047],[-.335,.665,.045],[-.333,.763,.036]],.032,.012,false);
    mount([[-.069,.437,.056],[-.176,.393,.051],[-.291,.301,.046],[-.354,.195,.044],[-.374,.115,.042]],.036,.014,false);
    mount([[-.178,.401,.050],[-.251,.361,.047],[-.337,.364,.043],[-.421,.332,.041]],.027,.011,false);
    mount([[-.164,.534,.052],[-.242,.555,.048],[-.333,.552,.044],[-.401,.586,.041]],.025,.011,false);
    // Fluted reinforcing rib on the reverse hook.
    mount([[.068,.495,.071],[.165,.494,.063],[.265,.449,.047],[.324,.35,.022],[.35,.257,.008]],.039,.013);
  });

  // The haft is continuous all the way through the socket. A subtle
  // reverse curve keeps the heel of the grip tucked behind the edge.
  function shaftX(y) {
    return .043*Math.exp(-pow((y-.015)/.24,2))*(1-smooth(.12,.32,y))
      -.032*smooth(.23,.81,-y)-.071*pow(smooth(.697,1.0,-y),1.6);
  }
  const shaftRad = y => .035 + .008*smooth(-.22,.3,y)
    + .009*smooth(.64,.85,-y) + .004*sin(6*y+.9);
  function turn(mat,profile,n=20,phase=0,flutes=0) {
    for(let i=1;i<profile.length;i++) {
      const A=profile[i-1], B=profile[i];
      grid(mat,1,n,(u,v,_,j)=>{
        const [y,rx,rz,c,x=shaftX(y)]=u?B:A;
        const a=v*TAU+phase, f=j%2?1:1+flutes;
        return [vec(x+rx*f*cos(a),y,rz*f*sin(a)),lit(c,1+.07*sin(3*a+.3)+.04*cos(7*a))];
      },false,true);
    }
  }
  function ferrule(y,r,h,depth=1.09) {
    const band=[[-.5,.77,ochre],[-.5,.91,oldGold],[-.365,1,lightGold],[-.146,1,gold],
      [-.102,.962,ochre],[.10,.962,0xa75e25],[.15,1,lightGold],[.34,1,0xf7bc5e],[.5,.926,gold],[.5,.775,oldGold]];
    turn(gild,band.map(([t,a,c])=>[y+t*h,a*r,a*r*depth,c]),20,PI/20);
  }
  turn(iron,[
    [.24,.042,.046,ink],[.24,.055,.059,gun],[.26,.063,.071,lightIron],
    [.304,.065,.079,dark],[.355,.089,.09,dark],[.469,.095,.095,gun],
    [.576,.089,.09,dark],[.625,.077,.085,lightIron],[.68,.075,.082,dark],
    [.695,.068,.079,ink],[.695,.001,.001,ink]
  ],20,PI/20,.035);
  ferrule(.28,.072,.047,1.14);
  ferrule(.333,.09,.035,1.1);
  ferrule(.629,.087,.038,1.115);
  ferrule(.691,.086,.044,1.1);
  turn(bronze,[
    [.706,.073,.078,ochre],[.718,.071,.077,gold],[.729,.061,.064,ochre],
    [.73,.048,.051,oldGold],[.738,.043,.046,lightGold],[.751,.035,.038,oldGold],
    [.767,.0002,.0002,0xe9a84c]
  ],16);

  function bezel(x,y,rx,ry,levels,count=16,point=.55,taper=0) {
    for(let i=1;i<levels.length;i++) {
      const A=levels[i-1], B=levels[i];
      grid(B[2],1,count,(u,v,_,j)=>{
        const [r,z,,c]=u?B:A;
        const a=v*TAU, k=r/pow(abs(cos(a))+abs(sin(a)),point);
        const tone=typeof c==='function'?c(j%count,a):lit(c,1+.125*cos(a-1)+.09*cos(4*a-1));
        return [vec(x+rx*k*cos(a)*(1-taper*sin(a)),y+ry*k*sin(a),z),tone];
      },true,true);
    }
  }
  function rivet(x,y,z,r) {
    bezel(x,y,r,r,[[1,z,gild,ochre],[1,z+.19*r,bronze,oldGold],[.82,z+.56*r,gild,lightGold],
      [.37,z+.78*r,gild,gold],[.003,z+.85*r,gild,lightGold]],8,0);
  }
  function amber(x,y,z,rx,ry) {
    const F=(r,h,m,c)=>[r,z+h*rx,m,c];
    bezel(x,y,rx,ry,[F(1.29,-.32,iron,ink),F(1.33,-.026,iron,0x2a3230),
      F(1.27,.04,gild,0xa24a16),F(1.13,.155,gild,0xffda73),
      F(1.048,.14,gild,0xfff4ac),F(.965,.027,bronze,ochre),
      F(.92,.05,iron,ink),F(.004,.06,iron,ink)],16,.14,.245);
    const rim=[0x8c1403,0xb42b02,0x762205,0x891002,0xe52e00,0x7a0f03,0xa82005,0xfb5d00,0xbf2502,0xcb3700,0x951705,0xc32200];
    const heart=[0xf85003,0xff9e0c,0xec4205,0xffeb70,0xff8505,0xe54503,0xfa4b04,0xffb42b,0xffbe17,0xff7004,0xff9927,0xe33803];
    bezel(x,y,rx,ry,[F(.976,.071,jewel,i=>rim[i]),F(.737,.382,jewel,i=>heart[i]),
      F(.48,.53,jewel,0xff6004),F(.001,.61,jewel,0xffb423)],12,.18,.24);
  }
  twin(()=>{
    bezel(0,.483,.158,.199,[
      [1,.04,bronze,ochre],[.991,.067,iron,ink],[.937,.083,gild,oldGold],
      [.868,.094,gild,lightGold],[.819,.095,gild,gold],[.792,.095,bronze,ochre],
      [.737,.099,iron,0x10272b],[.656,.109,jade,0x1c6150],[.001,.114,jade,0x143f36]
    ],20,.455);
    for(const sign of [-1,1]) {
      // Two pairs of cast sepals cradle the amber stone.
      leaf(gild,[[0,.325,.093],[sign*.046,.369,.104],[sign*.079,.41,.11],[sign*.107,.458,.098]],.013,.011,goldLeaf,front,12);
      leaf(gild,[[0,.644,.093],[sign*.032,.603,.102],[sign*.067,.559,.108],[sign*.105,.51,.098]],.013,.011,goldLeaf,front,12);
      rivet(sign*.111,.483,.097,.014);
    }
    amber(0,.478,.112,.062,.089);
    rivet(0,.624,.091,.011);
    rivet(0,.346,.091,.011);
  });

  // Oak grain follows the bend of the stave. Swept ribbons fan around
  // a knot rather than remaining straight on the handle.
  function shaft(y,a,offset=0) {
    const r=shaftRad(y);
    return vec(shaftX(y)+(r+offset)*cos(a),y,(r*1.11+offset)*sin(a));
  }
  function fibre(y,a) {
    const shift=.082*sin(y*12+a*1.9)+.051*cos(y*33+a*3.4);
    const dist=Math.atan2(sin(a-1.32),cos(a-1.32));
    return a+shift+.34*Math.tanh(6*dist)*Math.exp(-pow((y+.233)/.046,2)-dist*dist);
  }
  grid(wood,80,48,(u,v)=>{
    const a=v*TAU,y=mix(-.898,.322,u), angle=a+.12*sin(9*y+2*a);
    const grain=.37+.18*cos(angle*9)+.12*sin(angle*18+y*2)+.08*cos(6*angle-y*7)+.17*sin(PI*u);
    const value=1-.47*smooth(.162,.266,y)-.44*smooth(.315,.408,-y);
    return [shaft(y,a,.00047*cos(angle*9)),lit(dye(0x753411,0xeea54e,grain),value)];
  },false,true);
  for(let i=0;i<41;i++) {
    const a=i*2.3999;
    const base=-.48+.39*(.5+.5*cos(i*1.94));
    const span=.179+.38*(.5+.5*sin(i*5.832));
    grid(wood,20,1,(u,v)=>{
      const y=base+span*u, width=(.011+.026*(1+sin(i*2.9)))*pow(max(.002,sin(PI*u)),.69);
      const theta=fibre(y,a)+(v-.5)*width;
      return [shaft(y,theta,.00058),lit(i%3===1?0xf7bc64:0x8d461b,.86+.15*sin(i+u*5))];
    });
  }
  for(let i=1;i<=3;i++) grid(wood,19,1,(u,v)=>{
    const k=u*TAU,y=-.233+(.010*i-.002*v)*cos(k);
    const a=1.32+(.085*i-.031*v)*sin(k)+.04*cos(2*k)+.046*i*cos(k);
    return [shaft(y,a,.00075),i===2?0xf0a64d:0x713218];
  },true);

  function leatherGrip(start,end,count,thick) {
    const span=(end-start)/count;
    grid(hide,20,22,(t,v)=>[shaft(mix(start-.007,end+.007,t),v*TAU,thick-.005),0x33191a],false,true);
    for(let i=0;i<count;i++) {
      const section=[[.005,-.004,0x4f2120],[.056,-.001,0x904127],[.13,0,0xc6753c],
        [.23,.0007,0x8d3b23],[.68,.0015,0x87331f],[.85,.001,0x692c20],[.96,-.001,0x4c221e],[1,-.004,0x2f171b]];
      for(let j=1;j<section.length;j++) grid(hide,1,24,(u,v)=>{
        const [q,r,c]=section[j-1+u],k=i+q;
        const a=v*TAU,delta=sin(PI*k/count)*(.018*cos(a+.6)+.004*sin(2*a+k*1.5));
        const y=start+k*span+delta;
        return [shaft(y,a,thick+r),lit(c,.84+.15*sin(i*9.3)+.12*sin(4*a+i))];
      },false,true);
      if(count>4) for(const seam of [.82,3.96]) {
        const stitch=(t,depth)=>{
          const k=i+.29+t*.405, a=seam+.11*t+.05*cos(i*2);
          const delta=sin(PI*k/count)*(.018*cos(a+.6)+.004*sin(2*a+k*1.5));
          return shaft(start+k*span+delta,a,thick+depth+.0021*sin(PI*t));
        };
        const ends=u=>stitch(u,-.0016);
        tube(hide,ends,u=>.0036+.0018*cos(TAU*u),0x39181b,6,7);
        tube(hide,u=>stitch(u,.0011),.00197,0xe5a85e,7,6);
      }
    }
  }
  leatherGrip(-.797,-.40,7,.010);
  leatherGrip(.156,.262,3,.006);
  ferrule(.153,.054,.024);
  ferrule(-.395,.054,.038);
  ferrule(-.804,.061,.042);
  turn(iron,[
    [-.432,.044,.048,dark],[-.425,.052,.055,lightIron],[-.410,.053,.054,gun],
    [-.384,.052,.054,dark],[-.371,.045,.052,lightIron],[-.369,.036,.039,ink]
  ]);
  // Split leaf-shaped heel, its hook faces the same way as the blade.
  turn(iron,[
    [-1.012,.00025,.00025,lightIron,-.207],[-1.003,.03,.025,gun,-.173],
    [-.975,.064,.041,0x255752,-.127],[-.937,.074,.062,lightIron,-.092],
    [-.89,.071,.068,0x1a453e,-.069],[-.852,.064,.063,dark,-.049],
    [-.83,.058,.057,gun,-.045],[-.812,.054,.056,dark,-.044]
  ],16,PI/16,.045);
  ferrule(-.852,.069,.032,1.06);
  twin(()=>{
    leaf(gild,[[-.037,-.852,.059],[-.038,-.895,.068],[-.077,-.945,.061],[-.132,-.983,.039],[-.206,-1.011,.0006]],
      .012,.009,goldLeaf,front,18);
    leaf(gild,[[-.078,-.851,.052],[-.108,-.897,.059],[-.13,-.945,.051],[-.168,-.987,.032],[-.206,-1.011,.0006]],
      .013,.01,goldLeaf,front,18);
    amber(-.078,-.91,.066,.025,.034);
  });

  // Live bramble. The bark is fluted in the direction of growth, with
  // little coloured collars swelling at the base of each thorn.
  const vineAngle=t=>-.14+TAU*(2.15*t-.037*sin(TAU*2*t));
  function vine(t) {
    const y=.301-.702*t+.013*sin(TAU*2.7*t);
    const a=vineAngle(t);
    const r=.012+.009*sin(PI*t)+.024*(1-smooth(.08,.3,t))+.011*sin(5*PI*t);
    const under=.039*(1-smooth(0,.047,t))+.015*smooth(.948,1,t);
    return shaft(y,a,r-under);
  }
  const vineSize=t=>.021-.013*t+.002*cos(21*t);
  tube(briar,vine,vineSize,(t,v)=>{
    const rib=pow(.5+.5*sin(TAU*4*v+4*t),2);
    return dye(0x173324,0x799840,.065+.45*rib+.24*sin(23*t)+.145*t);
  },110,14);
  for(const s of [0,1,2]) {
    tube(briar,t=>{
      const p=vine(t),a=vineAngle(t),r=vineSize(t)*.94;
      const f=TAU*s/3+3*t;
      const T=vine(clamp(t+.002)).sub(vine(clamp(t-.002))).normalize();
      const N=vec(cos(a),0,sin(a));
      const B=T.clone().cross(N).normalize();
      N.crossVectors(B,T).normalize();
      return p.addScaledVector(N,cos(f)*r).addScaledVector(B,sin(f)*r);
    },t=>vineSize(t)*.128,0x667d31,70,5);
  }
  function thorn(t,len,lean,sweep=1) {
    const a=vineAngle(t),p=vine(t),N=vec(cos(a),0,sin(a)),T=vec(-sin(a),0,cos(a));
    const b=vineSize(t);
    function branch(u) {
      const r=b*.5+len*(1.3*u-.50*u*u);
      const q=p.clone().addScaledVector(N,r).addScaledVector(T,lean*len*u*u);
      q.y+=sweep*len*(-.04*u+.72*u*u);
      return q;
    }
    const rad=u=>max(.00015,min(.025,b*1.38)*pow(1-u,1.51)+.0013*sin(u*PI));
    tube(horn,branch,rad,(u,v)=>{
      const root=dye(0x39521f,0xba7740,smooth(.01,.27,u));
      return lit(dye(root,0xffecab,smooth(.21,.86,u)),.82+.18*sin(v*TAU));
    },10,8);
  }
  for(const spec of [[.056,.092,.26,-1],[.144,.059,.82],[.225,.088,-.36],[.27,.125,-.21,-.76],
    [.383,.083,-.38],[.457,.132,.41,-.91],[.538,.075,.52],[.633,.056,-.88],[.705,.109,-.1],
    [.782,.069,.51,-1],[.875,.077,-.21],[.93,.087,-.1,-.89]]) thorn(...spec);

  function sprig(t,dx,dy,dz,w,tone=0) {
    const p=vine(t);
    const normal=vec(.16,.35,dz>=0?1:-1).normalize();
    const mid=p.clone().add(vec(dx*.52,dy*.50+.014,dz*.60));
    const tip=p.clone().add(vec(dx,dy,dz));
    const curve=[p,mid,tip];
    const palette=tone?[0x26502c,0xa3c648,0x629534,0xe8e278]:[0x174737,0x59ab46,0x247347,0xb2d457];
    leaf(foliage,curve,w,.012,palette,normal,14,.65);
    const rib=path(curve);
    tube(foliage,u=>rib(u).addScaledVector(normal,.012*pow(max(0,sin(PI*u)),.79)),
      u=>.0024*(1-u),0xbbd769,13,5);
  }
  sprig(.185,-.14,.072,.051,.037);
  sprig(.18,-.118,-.019,.047,.025,1);
  sprig(.49,.103,.078,.051,.03,1);
  sprig(.50,.070,.005,.053,.022);
  sprig(.708,-.085,-.032,.038,.019,1);
  sprig(.36,.086,.066,-.048,.029);
  sprig(.87,-.088,-.037,-.024,.023,1);

  for(const {material,p,c,uv,indices,seams} of batches) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const normals=geometry.getAttribute('normal');
    for(const [i,j] of seams) {
      const n=vec().fromBufferAttribute(normals,i).add(vec().fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,n.x,n.y,n.z);
      normals.setXYZ(j,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=material.name;
    root.add(mesh);
  }
  root.rotation.z=-.786;
  return root;
}

