import * as T from 'three';

export const view = [1.025, .845, 1.31];

const V = (x,y,z) => new T.Vector3(x,y,z);
const mix = (a,b,t) => a + (b-a)*t;
const lerp = (a,b,t) => a.clone().lerp(b,t);
const mean = pts => pts.reduce((v,p)=>v.add(p), V()).multiplyScalar(1/pts.length);
const tau = Math.PI*2;
const up = V(0,1,0), down = V(0,-1,0), front = V(0,0,1), aft = V(0,0,-1);

// A single airframe with individually articulated covers and a telescopic jack.
export function createProp(){
  const root = new T.Group();
  root.name = 'Gannet | twin-fan interceptor';
  const paint = (name,color,metalness=.28,roughness=.52) =>
    new T.MeshStandardMaterial({name,color,metalness,roughness});
  const ice = paint('Cloud grey',0xc3d1d2);
  const mist = paint('Sea mist',0x9aafb8);
  const rain = paint('Rain blue',0x7f97a5);
  const slate = paint('Slate',0x536c80);
  const grey = paint('Oxide blue',0x445c6c);
  const navy = paint('Squadron blue',0x263d51);
  const seal = paint('Ceramic gasket',0x192936,.16);
  const chalk = paint('Pearl paint',0xf8f0cf,.19);
  const ember = paint('Flare orange',0xfa5c24,.18,.43);
  const gold = paint('Rescue yellow',0xffb746,.17);
  const black = paint('Deep shadow',0x0d161c,.08,.76);
  const rubber = paint('Rubber',0x202932,.03,.84);
  const nickel = paint('Nickel',0xbfd0d4,.72,.27);
  const steel = paint('Oxidized titanium',0x53606b,.71,.4);
  const iron = paint('Graphite',0x2b3540,.54,.54);
  const brass = paint('Annealed bronze',0x986749,.61,.46);
  const red = paint('Port',0xe83d34,.26,.2);
  const green = paint('Starboard',0x18dba9,.26,.2);
  const glass = [
    paint('Tint | sill',0x102b3b,.35,.16), paint('Tint | deep',0x124259,.36,.15),
    paint('Tint | horizon',0x206581,.38,.17), paint('Tint | sky',0x438ca5,.39,.19),
    paint('Tint | zenith',0x75bac7,.37,.18)
  ];
  const batches = new Map();
  function assembly(name,origin=V(),parent=root){
    const g = new T.Group();
    g.name=name;
    g.position.copy(origin);
    parent.add(g);
    batches.set(g,{origin,parts:new Map()});
    return g;
  }
  // Flat, hard-edged facets. Each named component shares a draw per surface finish.
  function face(g,mat,pts,normal){
    const {origin,parts} = batches.get(g);
    if(!parts.has(mat)) parts.set(mat,{pos:[],uv:[]});
    const {pos,uv} = parts.get(mat);
    for(let i=1;i<pts.length-1;i++){
      let a=pts[0],b=pts[i],c=pts[i+1];
      const n = b.clone().sub(a).cross(c.clone().sub(a));
      if(n.lengthSq()<1e-15) continue;
      if(n.dot(normal)<0) [b,c]=[c,b];
      const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
      const u=x>y && x>z ? 'z':'x', v=y>=x && y>z ? 'z':'y';
      for(const p of [a,b,c]){
        pos.push(p.x-origin.x,p.y-origin.y,p.z-origin.z);
        uv.push(.5+p[u]/20,.5+p[v]/20);
      }
    }
  }
  function belt(g,a,b,mat,inside=false){
    const mid=mean([mean(a),mean(b)]);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      const quad=[a[i],a[j],b[j],b[i]];
      const n=mean(quad).sub(mid).multiplyScalar(inside?-1:1);
      face(g,typeof mat==='function'?mat(i):mat,quad,n);
    }
  }
  function loft(g,rings,material,ends=true){
    for(let i=1;i<rings.length;i++) belt(g,rings[i-1],rings[i],typeof material==='function'?j=>material(i-1,j):material);
    if(ends){
      const a=rings[0], b=rings.at(-1);
      const axis=mean(b).sub(mean(a));
      face(g,typeof material==='function'?material(0,0):material,b,axis);
      face(g,typeof material==='function'?material(0,0):material,a,axis.negate());
    }
  }
  function tube(g,m,a,b,r,rb=r,sides=10){
    const dir=b.clone().sub(a).normalize();
    const i=dir.clone().cross(Math.abs(dir.y)<.95?up:front).normalize();
    const j=dir.clone().cross(i);
    const ring = (p,rad) => Array.from({length:sides},(_,k)=>{
      const ang=k*tau/sides;
      return p.clone().addScaledVector(i,Math.cos(ang)*rad).addScaledVector(j,Math.sin(ang)*rad);
    });
    loft(g,[ring(a,r),ring(b,rb)],m);
  }
  function block(g,m,x,y,z,w,h,d,bevel=0){
    const a=w*.5,b=d*.5,c=Math.min(a*.8,b*.8,bevel);
    const corners=c ? [[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c],[-a+c,-b],[a-c,-b],[a,-b+c]] :
      [[a,b],[-a,b],[-a,-b],[a,-b]];
    loft(g,[-h/2,h/2].map(dy=>corners.map(([u,v])=>V(x+u,y+dy,z+v))),m);
  }
  function sample(table,x){
    const k=table.findIndex(row=>row[0]>=x);
    if(k<0) return table.at(-1);
    if(k===0) return table[0];
    const a=table[k-1],b=table[k];
    return a.map((v,j)=>mix(v,b[j],(x-a[0])/(b[0]-a[0])));
  }
  const body=assembly('Chined fuselage');
  // Stations give width, dorsal height, chine and ventral height from aft to nose.
  const hull=[
    [-7.70,.09,2.03,1.96,1.86],[-7.20,.34,2.26,2.03,1.65],
    [-6.06,.84,2.42,2.04,1.42],[-4.57,1.31,2.53,2.07,1.13],
    [-3.09,1.54,2.61,2.09,.99],[-.20,1.40,2.61,2.13,.98],
    [.66,1.23,2.56,2.13,.97],[1.73,1.02,2.44,2.12,.98],
    [2.88,.87,2.44,2.1,1.03],[4.13,.80,2.44,2.04,1.11],
    [5.02,.725,2.44,1.98,1.22],[5.41,.68,2.37,1.96,1.26],
    [5.95,.61,2.27,1.93,1.34],[6.04,.601,2.256,1.925,1.352],
    [6.12,.59,2.245,1.92,1.365],[6.74,.50,2.139,1.884,1.425],
    [7.44,.35,2.005,1.81,1.52],[8.06,.15,1.87,1.767,1.63],
    [8.33,.039,1.79,1.756,1.72]
  ];
  const halfHull=([z,w,t,h,b],s)=>{
    const f=Math.min(.56,w*.70);
    return [[f,t],[mix(f,w,.6),mix(t,h,.38)],[w,h],[w*.904,mix(h,b,.49)],
      [w*.59,mix(h,b,.87)],[w*.315,b]].map(([x,y])=>V(x*s,y,z));
  };
  const hullRing=row=>[...halfHull(row,1),...halfHull(row,-1).reverse()];
  loft(body,hull.map(hullRing),(i,j)=>{
    const k=Math.min(j,10-j);
    if(i===12) return seal;
    if(i===13) return nickel;
    if(i>=14) return [navy,grey,grey,slate,slate,grey,grey][k+1];
    if(k<0) return i>=11?navy:mist;
    if(k===0) return i>8?slate:rain;
    if(k===1) return mist;
    return k===2?rain:k===3?mist:ice;
  });
  tube(body,steel,V(0,1.756,8.30),V(0,1.756,8.49),.047,.019,10);
  tube(body,nickel,V(0,1.756,8.485),V(0,1.756,8.73),.021,.009,8);
  for(const s of [-1,1]){
    const side=(z,t,h=.009)=>{
      const row=halfHull(sample(hull,z),s);
      const i=Math.floor(t);
      return lerp(row[i],row[i+1],t-i).add(V(h*s,0,0));
    };
    const mark=(mat,pts,h)=>face(body,mat,pts.map(([z,t])=>side(z,t,h)),V(s,0,0));
    mark(navy,[[3.6,2.03],[4.38,2.03],[4.91,2.39],[4.34,2.39]]);
    mark(ember,[[4.53,2.04],[4.72,2.04],[5.17,2.39],[4.98,2.39]]);
    mark(chalk,[[4.86,2.04],[4.94,2.04],[5.36,2.39],[5.28,2.39]]);
    for(let i=0;i<5;i++){
      const z=3.46+i*.115;
      mark(seal,[[z,2.56],[z+.057,2.56],[z+.166,2.91],[z+.112,2.91]]);
    }
    mark(slate,[[4.19,2.62],[5.21,2.62],[5.36,2.99],[4.21,2.99]]);
    mark(rain,[[4.223,2.665],[5.181,2.665],[5.31,2.957],[4.247,2.957]],.014);
    for(const z of [4.32,4.46,5.10]) mark(navy,[[z,2.70],[z+.04,2.70],[z+.04,2.78],[z,2.78]],.022);
    tube(body,steel,side(5.52,2.46),side(5.74,2.51).add(V(.13*s,0,0)),.045,.021,7);
  }

  const pit=assembly('Cockpit and dorsal fairing');
  function ridge(z,w,h,b){
    return [[-w,b],[-w*.83,mix(b,h,.54)],[-w*.46,h],[w*.46,h],[w*.83,mix(b,h,.54)],[w,b]].map(([x,y])=>V(x,y,z));
  }
  loft(pit,[ridge(-.34,.65,2.59,2.34),ridge(.36,.68,2.73,2.34),ridge(1.14,.62,2.855,2.3),
    ridge(1.72,.53,2.898,2.34)],(_,j)=>[rain,slate,navy,slate,rain,mist][j]);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const z=.53+.11*i;
      const [a,b]=ridge(z,mix(.68,.62,(z-.36)/.78),mix(2.73,2.855,(z-.36)/.78),mix(2.34,2.3,(z-.36)/.78)).slice(0,2);
      const p=lerp(a,b,.96),q=lerp(a,b,.36);
      p.x=s*(-p.x+.01); q.x=s*(-q.x+.01);
      tube(pit,seal,p,q,.024,.024,6);
    }
  }
  const hood=assembly('Canopy hinge',V(0,2.865,1.71));
  const blister=[[1.705,.443,.405],[1.935,.538,.678],[2.4,.604,.873],[2.98,.623,.96],
    [3.47,.614,.92],[3.93,.569,.787],[4.24,.508,.65],[4.69,.405,.416],[5.10,.268,.182],[5.36,.095,.038]];
  const hoop=([z,w,h],grow=0)=>{
    const arc=[[1,0],[.993,.255],[.866,.535],[.657,.776],[.37,.944],[0,1]];
    return [...arc,...arc.slice(0,-1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>V((w+grow)*x,2.474+(h+grow)*y,z));
  };
  const rim=(z,f,y)=>V(sample(blister,z)[1]*f,y,z);
  for(let i=1;i<blister.length;i++){
    const z0=blister[i-1][0],z1=blister[i][0];
    for(const s of [-1,1]){
      const strip=(f1,f2,y1,y2)=>[rim(z0,s*f1,y1),rim(z0,s*f2,y2),rim(z1,s*f2,y2),rim(z1,s*f1,y1)];
      face(pit,seal,strip(0,1.09,2.449,2.449),up);
      face(pit,navy,strip(1.09,1.135,2.449,2.38),V(s,.4,0));
      face(pit,slate,strip(1.135,1,2.38,2.32),V(s,-.4,0));
      face(hood,navy,strip(.89,1.05,2.479,2.479),up);
      face(hood,brass,strip(1.05,1.055,2.479,2.457),V(s,0,0));
      face(hood,seal,strip(1.055,1.04,2.457,2.445),V(s,0,0));
      face(hood,navy,strip(1.04,.90,2.445,2.445),down);
    }
  }
  // Independent inner and outer tint surfaces allow the open hood to read from below.
  function arch(g,rows,coat,offset=0,inner=false){
    const rings=rows.map(row=>hoop(row,offset));
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      for(let j=0;j<10;j++){
        const q=[a[j],a[j+1],b[j+1],b[j]];
        const n=mean(q); n.z=0; n.y-=2.47;
        face(g,typeof coat==='function'?coat(i,Math.min(j,9-j)):coat,q,n.multiplyScalar(inner?-1:1));
      }
    }
    face(g,navy,rings[0],inner?front:aft);
    face(g,navy,rings.at(-1),inner?aft:front);
  }
  arch(hood,blister,(i,j)=>i===1||i===9?navy:glass[j]);
  arch(hood,blister,glass[0],-.011,true);
  for(const [z,t] of [[1.96,.088],[4.242,.082],[5.11,.048]]){
    arch(hood,[z-t,z,z+t].map(k=>sample(blister,k)),navy,.023);
    arch(hood,[z-.026,z,z+.026].map(k=>sample(blister,k)),slate,.028);
  }
  tube(pit,nickel,V(-.55,2.856,1.708),V(.55,2.856,1.708),.046,.046,10);
  block(pit,iron,0,2.519,2.823,.75,.15,1.33,.12);
  block(pit,rubber,0,2.617,2.97,.64,.14,.86,.065);
  block(pit,navy,0,2.762,2.466,.686,.578,.23,.047);
  block(pit,black,0,3.084,2.446,.447,.216,.26,.048);
  for(const s of [-1,1]){
    const x=.19*s;
    tube(pit,brass,V(x,3,2.59),V(x,2.68,2.62),.047,.045,6);
    tube(pit,gold,V(x,2.693,2.625),V(.08*s,2.699,3.05),.04,.036,6);
    block(pit,steel,.422*s,2.538,3.28,.122,.151,.877,.03);
    for(let i=0;i<6;i++) block(pit,[black,gold,black,black,ember,black][i],.422*s,2.631,3.05+.094*i,.066,.048,.046);
  }
  block(pit,nickel,0,2.71,3.065,.155,.038,.103);
  block(pit,black,0,2.632,3.994,.775,.36,.411,.078);
  for(let j=-1;j<=1;j++) block(pit,glass[3],j*.216,2.66,3.784,.165,.14,.027);
  block(pit,glass[4],0,2.894,4.064,.28,.191,.039,.012);
  tube(pit,nickel,V(0,2.45,3.54),V(0,2.71,3.478),.038,.026);
  tube(pit,rubber,V(0,2.71,3.478),V(0,2.846,3.518),.057,.047);

  // Clip insignia and access lines to each facet of the lifting surfaces.
  // This keeps the paint sitting on the tapered and canted panels at every station.
  function clip(poly,a,b){
    const d=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
    const out=[];
    for(let k=0;k<poly.length;k++){
      const p=poly[k],q=poly[(k+1)%poly.length],i=d(p),j=d(q);
      if(i>=0) out.push(p);
      if((i<0)!==(j<0)) out.push([mix(p[0],q[0],i/(i-j)),mix(p[1],q[1],i/(i-j))]);
    }
    return out;
  }
  function foil(g,s,stations,kind){
    const tail=kind==='fin',wing=kind==='wing';
    const profile=[[0,.23],[.061,.73],[.24,1],[.61,.94],[.764,.75],[.976,.28],[1,.16]];
    function point(u,t,sgn){
      const [,lead,trail,depth,base]=sample(stations,u);
      const offset=sample(profile,t)[1]*depth*sgn;
      return tail?V(s*(base+offset),u,mix(lead,trail,t)):V(s*u,base+offset,mix(lead,trail,t));
    }
    const faces=[];
    for(const side of [-1,1]){
      const n=tail?V(s*side,0,0):V(0,side,0);
      for(let k=1;k<stations.length;k++){
        const u=stations[k-1][0],v=stations[k][0];
        for(let j=1;j<profile.length;j++){
          const t=profile[j-1][0],r=profile[j][0];
          const uv=[[u,t],[v,t],[v,r],[u,r]];
          const q=uv.map(([x,y])=>point(x,y,side));
          const upper=side===1;
          const mat=tail?[rain,slate,slate,slate,navy,grey]:
            upper?[ice,mist,rain,rain,slate,grey]:[mist,mist,ice,mist,rain,slate];
          face(g,mat[j-1],q,n);
          if(upper||tail){
            for(const ids of [[0,1,2],[0,2,3]]) faces.push({
              uv:ids.map(i=>uv[i]),p:ids.map(i=>q[i]),n
            });
          }
        }
        if(side===1) for(const a of [0,1]){
          face(g,a?seal:mist,[point(u,a,1),point(v,a,1),point(v,a,-1),point(u,a,-1)],a?aft:front);
        }
      }
    }
    for(const [u,f] of [[stations[0][0],-1],[stations.at(-1)[0],1]]){
      for(let j=1;j<profile.length;j++){
        const a=profile[j-1][0],b=profile[j][0];
        face(g,navy,[point(u,a,1),point(u,b,1),point(u,b,-1),point(u,a,-1)],tail?V(0,f,0):V(s*f,0,0));
      }
    }
    function decal(mat,shape,lift=.008){
      const max=Math.max(...shape.map(p=>p[0])),min=Math.min(...shape.map(p=>p[0]));
      for(const {uv:[a,b,c],p:[p,q,r],n} of faces){
        if(a[0]>=max||b[0]<=min) continue;
        let poly=clip(clip(clip(shape,a,b),b,c),c,a);
        if(poly.length<3) continue;
        const det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
        const knots=poly.map(([x,y])=>{
          const w1=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/det;
          const w2=((y-a[1])*(b[0]-a[0])-(x-a[0])*(b[1]-a[1]))/det;
          return p.clone().multiplyScalar(1-w1-w2).addScaledVector(q,w1).addScaledVector(r,w2).addScaledVector(n,lift);
        });
        face(g,mat,knots,n);
      }
    }
    const band=(m,a,b,t=0,r=1,h)=>decal(m,[[a,t],[b,t],[b,r],[a,r]],h);
    if(wing){
      decal(slate,[[1.33,.34],[2.51,.16],[3.72,.195],[2.56,.49],[1.45,.61]]);
      decal(mist,[[2.60,.48],[3.76,.199],[4.83,.22],[4.02,.36],[2.93,.567]]);
      decal(grey,[[2.20,.67],[3.4,.467],[4.59,.391],[4.02,.63],[3.39,.705]]);
      decal(slate,[[4.14,.594],[4.88,.270],[5.8,.198],[5.81,.563]]);
      band(navy,5.52,6.35,0,1,.012);
      band(chalk,5.635,5.713,0,.735,.016);
      band(ember,5.824,6.18,0,.735,.016);
      band(navy,2.05,5.52,.061,.065,.014);
      band(grey,2.1,5.5,.143,.147,.014);
      band(seal,2.11,6.19,.753,.768,.019);
      band(grey,2.087,2.114,.15,.756,.016);
      band(slate,4.24,4.277,.061,.707,.017);
      for(const u of [2.884,4.243,5.523]){
        band(seal,u,u+.034,.73,1,.022);
        band(mist,u+.042,u+.080,.795,.93,.023);
      }
      for(let i=0;i<4;i++) band(ice,3.073+i*.136,3.123+i*.136,.68,.715,.018);
      // Split kite insignia
      decal(navy,[[4.21,.354],[4.636,.177],[4.781,.441],[4.576,.374]],.021);
      decal(chalk,[[4.19,.323],[4.573,.159],[4.727,.403],[4.546,.331]],.026);
      decal(chalk,[[4.264,.369],[4.525,.366],[4.643,.46],[4.428,.433]],.026);
      const pos=point(6.35,.27,1);
      tube(g,grey,V(6.351*s,pos.y-.053,-4.063),V(6.351*s,pos.y-.053,-2.085),.081,.093,8);
      tube(g,s===1?green:red,V(6.351*s,pos.y-.053,-2.097),V(6.351*s,pos.y-.053,-1.937),.094,.044,8);
      tube(g,iron,V(6.351*s,pos.y-.053,-4.06),V(6.351*s,pos.y-.053,-4.214),.076,.034,8);
      for(const u of [2.95,4.327]){
        const [,lead,trail,,y]=sample(stations,u);
        const z=mix(lead,trail,.75);
        tube(g,grey,V(s*u,y-.09,z),V(s*u,y-.063,trail-.23),.093,.017,7);
      }
    }else if(tail){
      decal(navy,[[2.22,.44],[3.05,.281],[4.49,.141],[4.51,.742],[2.22,.7]]);
      decal(ice,[[2.649,.355],[3.864,.111],[4.147,.105],[3.805,.185]],.016);
      band(ember,4.398,4.703,0,.756,.015);
      band(chalk,4.29,4.344,0,.75,.018);
      band(navy,4.703,4.855,0,1,.012);
      band(seal,2.417,4.816,.738,.757,.021);
      band(slate,2.865,4.482,.781,.982,.014);
      band(grey,2.597,2.631,.761,1,.016);
      // Open-diamond tail flash
      decal(chalk,[[3.072,.475],[3.866,.29],[3.718,.477],[3.529,.436]],.022);
      decal(ember,[[3.123,.511],[3.644,.515],[3.861,.641],[3.432,.608]],.022);
      for(let i=0;i<3;i++) band(ice,2.703,2.774,.425+i*.073,.458+i*.073,.018);
    }else{
      decal(slate,[[1.375,.28],[2.30,.096],[3.687,.19],[2.192,.561]]);
      decal(mist,[[2.149,.631],[3.741,.336],[3.743,.571],[2.42,.682]]);
      band(navy,3.715,3.99,0,1,.013);
      band(ember,3.792,3.89,.04,.65,.018);
      band(seal,1.791,3.91,.754,.771,.02);
      band(grey,2.421,2.449,.073,.745,.02);
    }
  }
  for(const s of [-1,1]){
    const label=s>0?'Starboard':'Port';
    const wing=assembly(label+' | cranked wing');
    foil(wing,s,[
      [.482,5.00,-4.715,.209,2.102],[.987,4.044,-4.659,.215,2.132],
      [1.93,2.35,-4.366,.211,2.142],[2.914,1.257,-3.773,.162,2.123],
      [4.945,-.704,-3.803,.117,2.063],[6.35,-2.056,-3.937,.072,2.016]
    ],'wing');
    foil(assembly(label+' | tailplane'),s,[
      [.934,-3.668,-7.634,.162,1.912],[1.781,-4.468,-8.314,.139,1.925],
      [3.99,-6.489,-7.885,.064,1.938]
    ],'elevator');
    foil(assembly(label+' | canted stabilizer'),s,[
      [2.024,-2.256,-7.049,.161,1.317],[2.62,-3.097,-7.093,.125,1.552],
      [3.322,-4.306,-7.285,.099,1.838],[4.855,-5.931,-7.577,.067,2.462]
    ],'fin');
  }
  for(const s of [-1,1]){
    const label=s>0?'Starboard':'Port';
    const g=assembly(label+' | inlet and blended fairing');
    const mouth=(scale=1,setback=0)=>{
      const pts=[[1.154,2.14],[1.934,2.14],[2.077,1.99],[1.814,1.184],
        [1.649,1.058],[1.141,1.058],[1.037,1.197],[1.032,1.982]];
      return pts.map(([x,y])=>V(s*mix(1.474,x,scale),mix(1.61,y,scale),2.58+.32*(y-1.61)+.11*(x-1.46)-setback));
    };
    const duct=(z,x,w,h,b,skew=0)=>{
      const y=h-b;
      return [[-.65,1],[.57,1],[1,.74],[.87,.214],[.526,0],[-.506,0],[-.924,.227],[-1,.772]]
        .map(([p,t])=>V(s*(x+w*p+skew*(t-.5)),b+t*y,z));
    };
    const shoulders=[mouth(1,.14),duct(1.37,1.443,.718,2.263,.966,.12),
      duct(.18,1.396,.835,2.457,.903),duct(-1.48,1.298,.893,2.559,.898),
      duct(-3.173,1.131,.942,2.649,.931),duct(-4.584,1.037,.88,2.628,.96),
      duct(-5.788,.962,.827,2.518,1),duct(-6.771,.928,.749,2.458,1.044)];
    loft(g,shoulders,(i,j)=>[i>3?slate:mist,i<3?rain:grey,slate,mist,ice,mist,rain,slate][j],false);
    belt(g,mouth(),mouth(1,.14),ice);
    const inletLip=(outer,inner,m)=>{
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        face(g,m,[outer[i],outer[j],inner[j],inner[i]],front);
      }
    };
    inletLip(mouth(),mouth(.877,.023),nickel);
    inletLip(mouth(.877,.023),mouth(.824,.081),navy);
    belt(g,mouth(.824,.081),mouth(.754,.37),iron,true);
    belt(g,mouth(.754,.37),mouth(.67,.835),black,true);
    face(g,black,mouth(.67,.835),front);
    for(let i=0;i<4;i++){
      const y=1.317+i*.179;
      const z=1.865+.32*(y-1.61);
      tube(g,iron,V(s*1.20,y,z-.049),V(s*(1.685+.046*i),y,z+.045),.027,.027,6);
    }
    const deflector=mouth(.942,.027);
    tube(g,slate,deflector[6],deflector[7],.051,.066,6);
    // Flush maintenance covers, formation strip and spill vents.
    function flank(k,u,t,h=.008){
      const a=shoulders[k],b=shoulders[k+1];
      return lerp(lerp(a[2],a[3],t),lerp(b[2],b[3],t),u).add(V(h*s,0,0));
    }
    function panels(m,k,a,b,f,t,h){
      face(g,m,[[a,f],[b,f],[b,t],[a,t]].map(([u,v])=>flank(k,u,v,h)),V(s,0,0));
    }
    panels(navy,0,.08,.747,.13,.269,.02);
    panels(ember,0,.139,.45,.162,.229,.032);
    panels(chalk,0,.49,.676,.163,.23,.033);
    for(let i=0;i<5;i++) panels(iron,0,.176+i*.107,.215+i*.107,.399,.746,.026);
    panels(navy,1,.149,.848,.095,.77,.016);
    panels(rain,1,.18,.817,.148,.728,.029);
    panels(ice,1,.251,.497,.258,.326,.045);
    for(let i=2;i<7;i++) panels(grey,i,.05,.944,.195,.789,.016);
    for(let i=0;i<3;i++) panels(mist,5,.2+i*.104,.259+i*.104,.28,.447,.029);
    for(const k of [2,3,4]){
      const a=shoulders[k],b=shoulders[k+1];
      const p=(u,t)=>lerp(lerp(a[0],a[1],t),lerp(b[0],b[1],t),u).add(V(0,.011,0));
      const panel=(mat,u,v,l,r)=>face(g,mat,[p(u,l),p(v,l),p(v,r),p(u,r)],up);
      if(k===2){
        panel(navy,.168,.817,.333,.861);
        for(let i=0;i<6;i++){
          const u=.213+i*.096;
          tube(g,grey,p(u,.368).add(V(0,.015,0)),p(u,.825).add(V(0,.015,0)),.029,.029,5);
        }
      }else{
        panel(slate,.04,.965,.114,.366);
        panel(rain,.081,.95,.4,.976);
      }
    }
    const engine=assembly(label+' | layered vector nozzle');
    const circle=(z,r,n=24,ang=tau/16)=>Array.from({length:n},(_,i)=>{
      const a=ang+i*tau/n;
      return V(s*(.928+r*Math.sin(a)),1.752+r*Math.cos(a),z);
    });
    // Convert the angular nacelle to a circular turbine at the heat shield.
    const e8=circle(-7.046,.731,8,-tau/16);
    belt(engine,shoulders.at(-1),e8,(i)=>i%2?slate:grey);
    const e24=circle(-7.124,.72,24,-tau/16);
    for(let i=0;i<8;i++){
      const q=[e8[i],e8[(i+1)%8],e24[(3*i+3)%24],e24[3*i+2],e24[3*i+1],e24[3*i]];
      const n=mean(q).sub(V(s*.928,1.752,-7.08));
      face(engine,steel,q,n);
    }
    const stack=[[-7.124,.72],[-7.233,.717],[-7.264,.698],[-7.317,.704],[-7.385,.683],[-8.05,.586]];
    loft(engine,stack.map(([z,r])=>circle(z,r)),(i,j)=>[iron,nickel,brass,iron,j%2?iron:steel][i],false);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      const v=(z,r,b)=>V(s*(.928+Math.sin(a+b)*r),1.752+Math.cos(a+b)*r,z);
      const n=V(s*Math.sin(a),Math.cos(a),0);
      const petal=[v(-7.352,.707,-.235),v(-7.352,.707,.235),
        v(-7.969,.639,.223),v(-8.145,.601,.19),v(-8.145,.601,-.19),v(-7.969,.639,-.223)];
      face(engine,i%2?steel:grey,petal,n);
      face(engine,nickel,[v(-7.423,.711,-.139),v(-7.423,.711,-.055),
        v(-8.035,.64,-.045),v(-8.035,.64,-.125)],n);
      face(engine,iron,[petal[3],petal[4],v(-8.062,.545,-.19),v(-8.062,.545,.19)],aft);
    }
    const lip=circle(-8.05,.586);
    const throat=circle(-8.072,.51);
    belt(engine,lip,throat,brass);
    belt(engine,throat,circle(-7.757,.475),i=>i%2?black:iron,true);
    belt(engine,circle(-7.757,.475),circle(-7.691,.424),brass,true);
    face(engine,black,circle(-7.691,.424),aft);
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      const tip=(r,d)=>V(s*(.928+Math.sin(a+d)*r),1.752+Math.cos(a+d)*r,-7.713);
      face(engine,iron,[tip(.117,0),tip(.403,.18),tip(.403,.401),tip(.117,.23)],aft);
    }
    tube(engine,steel,V(.928*s,1.752,-7.684),V(.928*s,1.752,-7.964),.163,.034,12);
  }
  const gear=assembly('Undercarriage | oleos and wheel hubs');
  function wheel(s,x,z,r,w){
    const station=(p,k)=>Array.from({length:20},(_,i)=>{
      const a=tau*i/20;
      return V(s*(x+p*w),r+k*r*Math.cos(a),z+k*r*Math.sin(a));
    });
    const casing=[[-.495,.625],[-.5,.827],[-.335,.973],[-.21,1],[.21,1],[.335,.973],[.5,.827],[.495,.625]];
    loft(gear,casing.map(v=>station(...v)),(_,j)=>rubber,false);
    for(const f of [-1,1]){
      const out=V(s*f,0,0);
      const rim=(p,t)=>station(f*p,t);
      const trim=(a,b,m)=>{
        for(let i=0;i<20;i++){
          const j=(i+1)%20;
          face(gear,m,[a[i],a[j],b[j],b[i]],out);
        }
      };
      trim(rim(.495,.625),rim(.542,.526),steel);
      trim(rim(.542,.526),rim(.532,.431),ice);
      trim(rim(.532,.431),rim(.401,.363),grey);
      face(gear,iron,rim(.401,.363),out);
      tube(gear,nickel,V(s*(x+w*.345*f),r,z),V(s*(x+w*.639*f),r,z),r*.278,r*.185,10);
      if(f>0){
        for(let i=0;i<6;i++){
          const p=V(s*(x+w*.386),r+.321*r*Math.sin(tau*i/6),z+.321*r*Math.cos(tau*i/6));
          tube(gear,nickel,p,p.clone().addScaledVector(out,.059),r*.043,r*.043,6);
        }
      }
    }
  }
  for(const s of [-1,1]){
    wheel(s,1.922,-1.783,.391,.284);
    wheel(s,.152,4.321,.289,.158);
    const base=V(1.193*s,1.125,-1.704),axle=V(1.692*s,.391,-1.783);
    tube(gear,nickel,base,axle,.104,.082,10);
    tube(gear,ice,base,lerp(base,axle,.583),.149,.123);
    tube(gear,iron,lerp(base,axle,.453),lerp(base,axle,.566),.137,.136);
    tube(gear,steel,axle,V(1.872*s,.391,-1.783),.138,.117);
    tube(gear,ice,lerp(base,axle,.651),V(1.223*s,1.126,-.865),.057,.091);
    tube(gear,grey,lerp(base,axle,.823),V(1.481*s,1.159,-2.476),.045,.071);
    block(gear,steel,1.239*s,.961,-1.612,.423,.194,1.639,.065);
    const cover=[V(1.842*s,1.327,-.979),V(1.921*s,1.37,-2.612),V(2.101*s,.898,-2.328),
      V(2.093*s,.861,-1.392),V(2.012*s,1.009,-1.006)];
    loft(gear,[cover,cover.map(p=>p.clone().add(V(.059*s,0,0)))],mist);
    tube(gear,iron,cover[2],cover[3],.027,.027,6);
    tube(gear,ice,V(.545*s,1.238,3.811),V(.064*s,.66,4.275),.054,.042,8);
  }
  block(gear,iron,0,1.222,4.065,.614,.138,1.318,.091);
  tube(gear,steel,V(-.242,.289,4.321),V(.242,.289,4.321),.08,.08,10);
  tube(gear,nickel,V(0,.29,4.321),V(0,1.259,4.132),.069,.093,10);
  tube(gear,ice,V(0,.647,4.249),V(0,1.26,4.132),.113,.137,10);
  tube(gear,grey,V(0,.652,4.255),V(0,.758,4.233),.122,.119,10);
  tube(gear,steel,V(0,.875,4.19),V(0,.875,4.439),.099,.119);
  tube(gear,chalk,V(0,.875,4.43),V(0,.875,4.473),.095,.085);
  const door=[V(.392,1.323,4.792),V(.361,1.108,3.394),V(.485,.692,3.706),V(.49,.767,4.574)];
  loft(gear,[door,door.map(p=>p.clone().add(V(.052,0,0)))],ice);
  tube(gear,slate,door[2],door[3],.025,.025,6);

  const bay=assembly('Speed brake | dorsal recess');
  const brake=assembly('Airbrake hinge',V(0,2.681,-.331));
  const leaf=[[-.353,-.331],[.353,-.331],[.517,-.664],[.52,-2.406],[.299,-2.946],
    [-.299,-2.946],[-.52,-2.406],[-.517,-.664]];
  const tier=(y,w=1,d=1)=>leaf.map(([x,z])=>V(x*w,y,-1.639+(z+1.639)*d));
  loft(bay,[tier(2.599,1.08,1.04),tier(2.637,1.07,1.025)],seal);
  face(bay,iron,tier(2.64,.92,.945),up);
  for(const s of [-1,1]){
    block(bay,grey,.341*s,2.657,-1.561,.116,.041,1.876,.038);
    for(let i=0;i<6;i++){
      block(bay,black,.341*s,2.677,-.845-.276*i,.075,.024,.159,.02);
    }
    tube(bay,steel,V(.207*s,2.69,-.33),V(.454*s,2.69,-.33),.064,.064,8);
  }
  const lower=tier(2.701),upper=tier(2.767,.913,.964);
  belt(brake,lower,upper,slate);
  face(brake,navy,lower,down);
  face(brake,rain,upper,up);
  face(brake,mist,tier(2.775,.809,.903),up);
  for(const s of [-1,1]){
    const flash=(m,points,y,n)=>face(brake,m,points.map(([x,z])=>V(x*s,y,z)),n);
    flash(navy,[[.088,-.61],[.335,-.929],[.335,-2.23],[.088,-1.69]],2.781,up);
    flash(ember,[[.088,-1.797],[.334,-2.335],[.26,-2.46],[.088,-2.103]],2.781,up);
    flash(ember,[[.134,-.635],[.39,-.988],[.39,-2.359],[.134,-2.546]],2.694,down);
    block(brake,slate,.262*s,2.687,-1.639,.042,.04,1.561,.014);
  }
  const jack=assembly('Brake actuator',V(0,2.648,-.845));
  tube(jack,nickel,V(0,2.648,-.845),V(0,3.648,-.845),.039,.039);
  tube(jack,steel,V(0,2.648,-.845),V(0,3.114,-.845),.058,.058);
  tube(jack,brass,V(0,3.091,-.845),V(0,3.135,-.845),.063,.063);
  for(const [g,{parts}] of batches){
    for(const [mat,{pos,uv}] of parts){
      if(!pos.length) continue;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,mat);
      mesh.name=g.name+' | '+mat.name;
      g.add(mesh);
    }
  }
  for(const group of root.children) group.position.z-=.208;
  setState(root,false);
  return root;
}

export function setState(root,active){
  root.getObjectByName('Canopy hinge').rotation.x=active?-.687:0;
  const angle=active?.94:0;
  root.getObjectByName('Airbrake hinge').rotation.x=angle;
  const jack=root.getObjectByName('Brake actuator');
  const y=.033+.011*Math.cos(angle)+1.749*Math.sin(angle);
  const z=.514+.011*Math.sin(angle)-1.749*Math.cos(angle);
  jack.rotation.x=Math.atan2(z,y);
  jack.scale.y=Math.hypot(y,z);
}
