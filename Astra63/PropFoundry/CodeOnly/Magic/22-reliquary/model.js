import * as THREE from 'three';

// The Ossuary of the Last Vigil. Design dimensions below are centimetres.
export const view = [0.60, 0.265, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Ossuary of the Last Vigil';
  const TAU = 2 * Math.PI;
  const { sin, cos, sqrt, abs } = Math;
  const plus = (a,b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const minus = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const times = (a,k) => [a[0]*k, a[1]*k, a[2]*k];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => times(a,1/Math.max(1e-8,Math.hypot(...a)));
  const mix = (a,b,t) => plus(times(a,1-t),times(b,t));
  const sequence = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const curve = (p,n) => sequence(n+1,i => {
    let q = p;
    while (q.length>1) q = sequence(q.length-1,j=>mix(q[j],q[j+1],i/n));
    return q[0];
  });
  const X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
  let transform = p=>p;
  function frame(o,right,up,out,fn) {
    const base=transform;
    transform = ([x,y,z])=>base(plus(o,plus(times(right,x),plus(times(up,y),times(out,z)))));
    fn();
    transform=base;
  }
  const face = (angle,d,fn) => {
    const normal=[sin(angle),0,cos(angle)];
    frame(times(normal,d),[cos(angle),0,-sin(angle)],Y,normal,fn);
  };
  const sets=[];
  function finish(name,metalness,roughness,emissive=0,emissiveIntensity=1) {
    const m={ p:[], c:[], uv:[], i:[], settings:{ name, metalness, roughness, emissive, emissiveIntensity, vertexColors:true } };
    sets.push(m);
    return m;
  }
  const iron=finish('Blackened silver | midnight patina',.65,.46);
  const tin=finish('Chased silver | burnished edges',.69,.34);
  const gold=finish('Old gilt | worn brass inlay',.67,.38);
  const bone=finish('Antique ivory | polished bone',.035,.54);
  const slate=finish('Blued silver | fish-scale roof',.5,.4);
  const glass=finish('Soul glass | violet fire',.09,.24,0x5c139e,.55);
  const jewel=finish('Amethyst | heart of the ward',.26,.2,0x971dff,.32);
  const spark=finish('Spectral light | imprisoned wisps',.04,.22,0xe2acff,.95);
  const hollow=finish('Recesses | umber-black shadow',.03,.72);
  const ink=0x14162a,coal=0x25334c,blue=0x354969,sea=0x466479;
  const pewter=0x6a8093,silver=0x98adbb,frost=0xd6dfe2,white=0xfff6df;
  const brass=0xb17441, gilt=0xe7ae62,light=0xffda8c;
  const old=0x966847,ochre=0xc79962,cream=0xf2d097,ivory=0xffe9bc;
  const violet=0xb349fa,lilac=0xe597ff,plum=0x491889;
  const colors=new Map();
  function rgb(c) {
    if (Array.isArray(c)) return c;
    if (!colors.has(c)) colors.set(c,new THREE.Color(c).toArray());
    return colors.get(c);
  }
  const dye=(a,b,t)=>mix(rgb(a),rgb(b),t);
  function vertex(m,p,c,k=1,u,v) {
    const a=transform(p);
    let t=rgb(c);
    if(m===tin || m===iron) {
      const tarnish=.5+.26*cos(a[0]*.9+a[1]*.84)+.24*sin(a[0]*.33-a[2]*.41+a[1]*.89);
      t=dye(t,0x396567,(m===tin ? .26 : .13)*tarnish**2);
      k*=.95+.07*cos(a[1]+a[2]*.4);
    }
    m.p.push(a[0]*.01,a[1]*.01,a[2]*.01);
    if(m===bone) k*=.79;
    m.c.push(t[0]*k,t[1]*k,t[2]*k);
    m.uv.push(u??(.5+a[0]/52),v??(a[1]/52));
    return m.p.length/3-1;
  }
  const quad=(m,a,b,c,d)=>m.i.push(a,b,c,a,c,d);
  function stitch(m,a,b,loop=true) {
    for(let i=0;i<a.length-(loop?0:1);i++) {
      const j=(i+1)%a.length;
      quad(m,a[i],a[j],b[j],b[i]);
    }
  }
  function cap(m,row,rev=false) {
    for(let i=1;i<row.length-1;i++) m.i.push(row[0],row[rev?i+1:i],row[rev?i:i+1]);
  }
  function lathe(m,x,z,profile,n=8,phase=Math.PI/n,aspect=1) {
    let last;
    profile.forEach(([y,r,c,d=r*aspect],j)=>{
      const ring=sequence(n,i=>{
        const t=TAU*i/n+phase;
        return vertex(m,[x+sin(t)*r,y,z+cos(t)*d],c,1+.045*cos(t*3+.6),i/n,y/45);
      });
      if(last) stitch(m,last,ring);
      else cap(m,ring,true);
      last=ring;
    });
    cap(m,last);
  }
  function tiers(m,profile) {
    let last;
    for(const [y,w,d,k,c] of profile) {
      const ring=[[-w+k,d],[w-k,d],[w,d-k],[w,k-d],[w-k,-d],[k-w,-d],[-w,k-d],[-w,d-k]];
      const indices=ring.map(([x,z],i)=>vertex(m,[x,y,z],c,1-.06*(i%2)));
      if(last) stitch(m,last,indices);
      else cap(m,indices,true);
      last=indices;
    }
    cap(m,last);
  }
  // Tapered round bars and cast mouldings. The first axis can be compressed
  // to make a blade or broadened to give a ridge a pronounced bevel.
  function sweep(m,p,r,c,n=7,axis=Z,closed=false,aspect=1) {
    let last,first;
    const l=p.length;
    p.forEach((a,j)=>{
      const b=p[closed?(j+1)%l:Math.min(l-1,j+1)];
      const h=p[closed?(j-1+l)%l:Math.max(j-1,0)];
      const dir=unit(minus(b,h));
      if(abs(dot(dir,axis))>.999) axis=abs(dir[0])>.85?Y:X;
      const v=unit(cross(dir,axis));
      const u=cross(v,dir);
      axis=u;
      const rad=typeof r==='function'?r(j/(l-1),j):r;
      const col=typeof c==='function'?c(j/(l-1),j):c;
      const row=sequence(n,i=>{
        const t=(i+.5)*TAU/n;
        const off=plus(times(u,cos(t)*rad*aspect),times(v,sin(t)*rad));
        return vertex(m,plus(a,off),col,1+.075*cos(t),i/n,j/(l-1));
      });
      if(!last) first=row;
      else stitch(m,last,row);
      last=row;
    });
    if(closed) stitch(m,last,first);
    else {cap(m,first,true);cap(m,last);}
  }
  function loop(m,x,y,z,a,b,r,c,segments=18,n=6) {
    sweep(m,sequence(segments,i=>[x+a*cos(TAU*i/segments),y+b*sin(TAU*i/segments),z]),r,c,n,Z,true);
  }
  function button(m,x,y,z,r,c,d=r*.59,n=8) {
    frame([x,y,z],X,Z,[0,-1,0],()=>{
      lathe(m,0,0,[[-d*.29,r*.85,times(rgb(c),.5)],[d*.16,r,c],[d*.77,r*.74,c],[d,r*.41,times(rgb(c),1.1)]],n);
    });
  }
  function area(p) {
    return p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0);
  }
  function inset(p,d) {
    return p.map(([x,y],i)=>{
      const a=p[(i+p.length-1)%p.length], b=p[(i+1)%p.length];
      const u=unit([a[1]-y,x-a[0],0]), v=unit([y-b[1],b[0]-x,0]);
      const k=d/Math.max(.37,1+dot(u,v));
      return [x+(u[0]+v[0])*k,y+(u[1]+v[1])*k];
    });
  }
  const triangulate=(p,holes=[])=>{
    const to2=path=>path.map(a=>new THREE.Vector2(...a));
    return THREE.ShapeUtils.triangulateShape(to2(p),holes.map(to2));
  };
  function plate(m,points,z,depth,c,bevel=0,edge=c,side=times(rgb(c),.53)) {
    const p=area(points)>0?points:points.slice().reverse();
    const row=(q,h,t)=>q.map(([x,y])=>vertex(m,[x,y,h],t));
    const back=row(p,z,side), wall=row(p,z+depth-bevel,side);
    stitch(m,back,wall);
    const q=bevel?inset(p,bevel):p;
    if(bevel) stitch(m,row(p,z+depth-bevel,edge),row(q,z+depth,edge));
    const front=row(q,z+depth,c);
    for(const [a,b,f] of triangulate(q)) {
      m.i.push(front[a],front[b],front[f],back[f],back[b],back[a]);
    }
  }
  function lozenge(m,x,y,z,w,h,d,c) {
    const p=[[x-w,y],[x,y-h],[x+w,y],[x,y+h]];
    const rear=p.map(q=>vertex(m,[...q,z],times(rgb(c),.5)));
    const edge=p.map(q=>vertex(m,[...q,z+.28*d],c));
    stitch(m,rear,edge);
    cap(m,rear,true);
    for(let i=0;i<4;i++) {
      const k=[.5,.76,1.23,1.02][i];
      m.i.push(vertex(m,[...p[i],z+.28*d],c,k),vertex(m,[...p[(i+1)%4],z+.28*d],c,k),vertex(m,[x,y+.07*h,z+d],c,k*1.15));
    }
  }
  // The coffin shell, outward-stepping plinth, and the lip of the hinged lid.
  tiers(iron,[[2.35,18.4,10.1,1.9,ink],[2.55,20.6,12.1,2.3,coal],[2.85,21.3,12.65,2.5,pewter],
    [3.23,21.3,12.65,2.5,sea],[3.6,20.6,12.1,2.3,coal],[3.8,20.3,11.95,2.1,ink],
    [5.47,20.15,11.8,2.1,blue],[5.9,20.55,12.12,2.35,sea],[6.26,20.55,12.12,2.35,coal],
    [7.13,19.1,10.65,1.65,ink],[21.56,19.1,10.65,1.65,coal],[21.83,19.47,10.91,1.7,ink]]);
  tiers(tin,[[2.8,21.33,12.7,2.54,pewter],[2.97,21.48,12.82,2.55,frost],[3.26,21.45,12.77,2.54,silver],[3.45,21.03,12.47,2.46,sea]]);
  tiers(gold,[[3.74,20.45,12.08,2.2,brass],[3.9,20.49,12.12,2.22,light],[4.06,20.41,12.05,2.2,brass]]);
  tiers(tin,[[5.62,20.37,11.97,2.15,sea],[5.98,20.82,12.31,2.33,silver],[6.19,20.85,12.34,2.4,frost],[6.56,20.46,12,2.31,pewter],[6.75,19.92,11.48,1.9,coal]]);
  tiers(tin,[[6.89,19.5,10.97,1.88,pewter],[7.12,19.65,11.12,1.88,frost],[7.43,19.58,11.03,1.85,pewter],[7.6,19.1,10.68,1.64,ink]]);
  tiers(tin,[[21.2,19.17,10.72,1.75,coal],[21.5,19.96,11.32,2.1,pewter],[21.8,19.98,11.35,2.2,silver],[21.97,19.72,11.19,2.08,sea]]);
  tiers(iron,[[21.94,19.63,11.1,2,ink],[22.26,19.68,11.17,2.1,ink],[22.58,20.41,11.78,2.25,blue],[23.54,20.4,11.78,2.26,coal],[24.03,20.01,11.36,2.3,sea]]);
  tiers(gold,[[22.12,19.69,11.19,2,brass],[22.29,19.91,11.39,2.1,light],[22.45,20.1,11.52,2.16,brass]]);
  tiers(tin,[[23.2,20.45,11.82,2.3,sea],[23.42,20.77,12.04,2.45,frost],[23.75,20.6,11.94,2.35,silver],[23.96,20.07,11.59,2.23,blue]]);
  // Recessed bottom plate with a four-point ward and riveted perimeter.
  frame([0,2.38,0],X,Z,[0,-1,0],()=>{
    const edge=[[-16.45,-9.56],[16.45,-9.56],[17.86,-8.12],[17.86,8.12],[16.45,9.56],[-16.45,9.56],[-17.86,8.12],[-17.86,-8.12]];
    plate(tin,edge,-.03,.32,sea,.14,silver);
    plate(iron,inset(edge,.73),.23,.23,coal,.1,pewter);
    loop(tin,0,0,.42,6.76,6.76,.22,pewter,32);
    loop(gold,0,0,.44,5.93,5.93,.105,brass,32,5);
    for(const s of [-1,1]) {
      for(const x of [-15.43,-8.12,0,8.12,15.43]) button(tin,x,s*7.83,.45,.39,silver);
      for(const x of [-16,16]) button(tin,x,s*2.7,.44,.39,silver);
      lozenge(tin,s*10.72,0,.43,4.74,1.09,.33,pewter);
    }
    plate(tin,[[0,5.92],[-1.76,1.76],[-6.03,0],[-1.76,-1.76],[0,-5.92],[1.76,-1.76],[6.03,0],[1.76,1.76]],.41,.4,pewter,.18,silver);
    lozenge(iron,0,0,.78,2.51,2.51,.58,blue);
    button(gold,0,0,1.15,.86,brass);
  });
  // Lancets. Poured coloured glass darkens at the leading, with a pale flame
  // towards the bottom of each pane. Profiles share a spring line.
  function arch(x,w,y,spring,peak,n=7) {
    const side=sequence(n+1,j=>{
      const t=j/n;
      return [w*(1-t*t),spring+(peak-spring)*t*(1.22-.22*t)];
    });
    return [[x-w,y],[x+w,y],...side.map(([u,v])=>[x+u,v]),...side.slice(0,-1).reverse().map(([u,v])=>[x-u,v])];
  }
  function mould(m,x,spring,rows,n=7) {
    let last;
    for(const [w,y,peak,z,c] of rows) {
      const q=arch(x,w,y,spring,peak,n).map(([a,b])=>vertex(m,[a,b,z],c,1+.045*cos(b*.74+a)));
      if(last) stitch(m,last,q);
      last=q;
    }
  }
  function pane(x,w,y,spring,peak,z,offset=0) {
    const strips=[[0,plum],[.16,0x9841ec],[.39,0xe98fff],[.55,0xd77cff],[.82,0x9523f5],[1,0x7313db]].map(([t,c])=>[y+(spring-y)*t,w,c]);
    for(let i=1;i<=7;i++) {
      const t=i/7;
      strips.push([spring+(peak-spring)*t*(1.22-.22*t),w*Math.max(.005,1-t*t),dye(0xac46ff,plum,t)]);
    }
    let last;
    strips.forEach(([v,b,c],j)=>{
      const q=[-1,-.8,-.42,0,.42,.8,1].map(u=>{
        const glow=1-Math.pow(abs(u),2.4);
        const t=glow*(.87+.12*cos(4*u+v*1.1+offset));
        return vertex(glass,[x+b*u,v,z+.055*glow],dye(0x41107e,c,t));
      });
      if(last) stitch(glass,last,q,false);
      last=q;
    });
  }
  function window(x,w=2.42,dh=0) {
    const sp=17.02+dh, top=20.79+dh;
    mould(tin,x,sp,[[w,7.54,top,.003,coal],[w-.14,7.77,top-.16,.39,pewter],
      [w-.32,7.96,top-.48,.56,frost],[w-.48,8.11,top-.68,.47,silver],[w-.68,8.31,top-.93,.14,coal]]);
    pane(x,w-.53,8.15,sp,top-.76,.08,x*3);
    // Cast-iron two-light grilles end in a pointed vesica.
    for(const s of [-1,1]) {
      const px=x+s*.6;
      sweep(iron,[[px,8.12,.28],[px,8.68,.28],[px,12.3,.28],[px,16.55,.28],
        [px,17.36,.28],[x+.44*s,17.93,.28],[x,18.55+dh,.28]],(t,j)=>[.19,.124,.112,.115,.136,.125,.104][j],t=>dye(blue,ink,t),5);
      sweep(iron,[[px,16.49,.28],[x+s*.85,16.96,.28],[x+s*1.4,17.38,.28],[x+s*1.74,17.52,.28]],.11,coal,5);
      lozenge(gold,px,12.32,.36,.188,.335,.21,gilt);
    }
    sweep(iron,[[x-w+.38,12.32,.27],[x+w-.38,12.32,.27]],.13,coal,6);
    lozenge(iron,x,18.84+dh,.24,.37,.72,.31,blue);
    lozenge(gold,x,18.84+dh,.44,.18,.41,.25,light);
    lozenge(tin,x,top-.13,.31,.41,.67,.46,silver);
    plate(tin,[[x-w,7.74],[x+w,7.74],[x+w-.25,8.21],[x-w+.25,8.21]],0,.8,pewter,.12,frost);
  }
  function colonnette(x) {
    lathe(tin,x,.33,[[7.43,.73,sea],[8.51,.6,silver],[8.69,.74,frost],[8.95,.66,pewter],[9.21,.5,sea]],8);
    lathe(bone,x,.38,[[9.08,.52,old],[9.67,.41,cream],[14.4,.34,ivory],[16.94,.46,cream],[17.44,.49,ochre]],8);
    lathe(gold,x,.36,[[16.72,.47,brass],[16.91,.55,light],[17.21,.51,brass]],8);
    lozenge(tin,x,18.79,.12,.73,2.23,.86,silver);
    lozenge(iron,x,18.82,.62,.31,1.05,.47,coal);
  }
  for(const angle of [0,Math.PI,TAU/4,-TAU/4]) {
    const end=abs(sin(angle))>.5;
    face(angle,end?19.1:10.65,()=>{
      if(end) window(0,2.49,.13);
      for(const s of [-1,1]) {
        if(end) window(5.04*s,2.46);
        else { window(9.14*s,2.44); window(14.14*s,2.46); }
        colonnette((end?2.52:11.64)*s);
      }
      // A raised fillet fitted with small alternating bosses around the foot.
      const len=end?9.3:17;
      sweep(tin,[[-len,4.85,1.31],[len,4.85,1.31]],.104,pewter,5);
      for(let i=end?-2:-4;i<=(end?2:4);i++) {
        const x=i*3.62;
        lozenge(iron,x,4.85,1.23,1.04,.63,.32,coal);
        if(i%2===0) {
          lozenge(gold,x,4.85,1.46,.76,.49,.25,gilt);
          lozenge(jewel,x,4.85,1.64,.46,.32,.27,violet);
        } else button(tin,x,4.85,1.42,.38,silver);
      }
    });
  }
  // Each corner pier is a small censer, its lower socket held up by a
  // splayed three-toed claw. The tips meet the same ground plane.
  function pinnacle(x,z,y,h,r) {
    const pointColors=[sea,silver,blue,sea,pewter,frost];
    const levels=[[0,1],[.066,1.06],[.132,.89],[.32,.56],[.67,.23],[.77,.13]];
    lathe(iron,x,z,levels.map(([f,m],j)=>[y+f*h,r*m,pointColors[j]]),8);
    for(let j=0;j<4;j++) {
      const a=j*TAU/4;
      sweep(tin,levels.map(([f,m])=>[x+r*m*.936*cos(a),y+h*f,z+r*m*.936*sin(a)]),
        t=>r*(.107-.069*t),t=>dye(frost,silver,t),5,[cos(a),0,sin(a)]);
    }
    lathe(gold,x,z,[[y+.64*h,.269*r,brass],[y+.68*h,.31*r,light],[y+.723*h,.245*r,brass]],7);
    lathe(bone,x,z,[[y+.70*h,.2*r,old],[y+.79*h,.34*r,cream],[y+.87*h,.17*r,ivory],[y+h,.024*r,white]],6);
  }
  for(const sx of [-1,1]) for(const sz of [-1,1]) {
    const x=sx*18.43,z=sz*10.07;
    const ang=Math.atan2(sx,sz);
    frame([x,0,z],[cos(ang),0,-sin(ang)],Y,[sin(ang),0,cos(ang)],()=>{
      lathe(iron,0,.24,[[.45,1.53,ink],[1,2.09,coal],[2.1,2.47,pewter],[3.26,2.16,blue],[3.74,2,ink]],8);
      for(const s of [-1,0,1]) {
        const k=1-.26*abs(s);
        const p=curve([[s,3.93,1.58],[s*2.13,3.4,3.03*k],[s*2.46,1.3,4.42*k],[s*2.4,.42,4.17*k],[s*2.14,.078,3.88*k]],9);
        sweep(bone,p,t=>(1.18-.18*abs(s))*(1-.94*t*t),t=>t<.45?dye(old,cream,t/.45):dye(cream,white,(t-.45)/.55),8,X,false,.77);
        sweep(tin,p.slice(0,4),t=>(1.28-.18*abs(s))*(1-.06*t*t),t=>dye(blue,pewter,t),8,X,false,.8);
        sweep(gold,p.slice(2,4),t=>(1.27-.17*abs(s))*(1-.02*t),t=>dye(brass,gilt,t),8,X,false,.8);
      }
      lathe(tin,0,.31,[[2.52,2.58,coal],[3.18,2.8,pewter],[3.74,2.62,silver],[4.52,2.51,sea],
        [5.73,2.29,coal],[6.24,2.47,pewter],[6.51,2.39,frost],[6.76,2.14,sea]],8);
      lozenge(gold,0,4.88,2.4,1.4,1.69,.87,gilt);
      lozenge(iron,0,4.89,2.91,.91,1.16,.71,ink);
      button(tin,0,4.88,3.46,.43,silver);
      lathe(tin,0,0,[[6.3,2.35,pewter],[6.83,2.54,frost],[7.19,2.29,sea],[7.54,2.27,silver],
        [9.26,2.02,pewter],[9.62,1.97,sea],[10.36,1.67,blue],[10.54,1.72,pewter]],8);
      lathe(iron,0,0,[[10.47,1.66,coal],[14.93,1.38,sea],[19.85,1.51,coal],[20.56,1.67,blue]],8);
      for(const off of [-1,0,1]) {
        const a=.95*off;
        const rows=[[9.72,1.84,.78,old],[10.88,1.61,.71,ochre],[12.65,1.46,.46,cream],[16.33,1.39,.47,ivory],[18.67,1.53,.59,cream],[20.16,1.56,.75,old]];
        sweep(bone,rows.map(([y,r])=>[r*sin(a),y,r*cos(a)]),(t,j)=>rows[j][2],(t,j)=>rows[j][3],7,[sin(a),0,cos(a)],false,.81);
      }
      for(const y of [9.2,18.85]) {
        const r=y<11?2.22:2.09;
        lathe(gold,0,0,[[y,r*.96,brass],[y+.2,r,light],[y+.57,r*.92,brass]],8);
      }
      lozenge(tin,0,10.71,1.24,1.1,3.49,1.27,silver);
      lozenge(iron,0,10.71,2.02,.69,1.83,.73,coal);
      lozenge(gold,0,10.71,2.56,.3,.86,.42,gilt);
      lathe(tin,0,0,[[19.36,1.91,coal],[19.89,2.03,silver],[20.45,2.47,frost],[21.04,2.49,pewter],[21.73,2.38,sea],[21.92,2.07,coal],
        [22.33,2.08,ink],[22.61,2.43,silver],[23.4,2.51,sea],[23.77,2.63,frost],[24.16,2.56,silver],[24.7,2.04,coal]],8);
      lozenge(iron,0,21.55,2.04,1.47,2,.99,coal);
      lozenge(gold,0,21.55,2.55,1.12,1.61,.72,light);
      lozenge(jewel,0,21.55,2.88,.79,1.23,.83,violet);
      lathe(gold,0,0,[[24.42,2.12,brass],[24.59,2.18,gilt],[24.87,2.1,light],[25.1,2.04,brass]],8);
      pinnacle(0,0,24.98,9.6,2.11);
    });
  }
  // A transverse gable roof of overlapping, individually bevelled scales.
  const roof=[[-11.57,23.64],[11.57,23.64],[0,34.39]];
  frame([0,0,0],[0,0,-1],Y,X,()=>plate(iron,roof,-19.22,38.44,blue,.11,pewter,coal));
  const length=Math.hypot(11.57,10.75);
  for(const side of [0,Math.PI]) face(side,0,()=>{
    const a=10.75/length,b=11.57/length;
    frame([0,23.64,11.57],X,[0,a,-b],[0,b,a],()=>{
      const unitW=38.72/12, unitH=length/5;
      for(let row=0;row<5;row++) {
        const start=-19.36-(row%2)*unitW/2;
        for(let col=0;col<12+row%2;col++) {
          const l=Math.max(-19.36,start+unitW*col)+.052, r=Math.min(19.36,start+unitW*(col+1))-.052;
          const x=(l+r)/2,y=row*unitH;
          const hi=Math.min(y+unitH+1.28,length);
          const tone=dye(0x273555,0x52658b,.37+.12*sin(8.82*row+col*3.7)+.04*row);
          // A dished scale, with a curled blue-silver edge and the darker
          // brushed area where the next course casts a shadow.
          let last;
          for(const [v,depth,shade] of [[0,-.1,ink],[0,.215,sea],[.032,.267,dye(tone,silver,.39)],
            [.071,.25,tone],[.36,.21,dye(tone,blue,.2)],[.77,.145,dye(tone,ink,.53)],[1,.07,ink]]) {
            const q=[-1,-.93,-.54,0,.54,.93,1].map(u=>{
              const edge=y+.09+.685*abs(u)**1.65;
              const c=abs(u)===1?dye(shade,ink,.57):shade;
              return vertex(slate,[x+u*(r-l)*.5,edge+(hi-edge)*v,.14+depth+.048*row-.107*u*u],c,
                1+.11*cos(4.6*u+col*.96+row));
            });
            if(last) stitch(slate,last,q,false);
            last=q;
          }
        }
      }
      for(const s of [-1,1]) {
        const x=s*11.64;
        plate(iron,[[x-1.02,-.12],[x+1.02,-.12],[x+1.02,length],[x-1.02,length]],-.06,.81,coal,.14,pewter);
        for(const o of [-1,1]) sweep(tin,[[x+o*.78,0,.74],[x+o*.78,length,.74]],.135,silver,6);
        for(const t of [1.18,7.44,13.85]) {
          lozenge(tin,x,t,.68,.86,1.43,.56,frost);
          button(gold,x,t,1.12,.4,gilt);
        }
        for(const t of [4.16,10.48]) lozenge(gold,x,t,.68,.38,1.09,.32,gilt);
      }
    });
  });
  function rose(x,y,z,r) {
    frame([x,y,z],X,Y,Z,()=>{
      button(iron,0,0,0,r*1.09,ink,.19,28);
      const center=vertex(glass,[0,0,.26],lilac);
      let prev;
      for(const [rad,c] of [[.36,0xed97ff],[.76,0xb54aff],[.97,plum]]) {
        const ring=sequence(36,i=>vertex(glass,[r*rad*cos(i*TAU/36),r*rad*sin(i*TAU/36),.25],c,1+.23*cos(i*TAU/6)));
        if(!prev) for(let i=0;i<ring.length;i++) glass.i.push(center,ring[i],ring[(i+1)%ring.length]);
        else stitch(glass,ring,prev);
        prev=ring;
      }
      loop(tin,0,0,.26,r,r,.114*r,silver,28,7);
      loop(gold,0,0,.39,r*.872,r*.872,r*.035,gilt,28,5);
      for(let j=0;j<6;j++) {
        const q=j*TAU/6;
        frame([0,0,.4],[cos(q),-sin(q),0],[sin(q),cos(q),0],Z,()=>{
          const petal=[[0,.13],[.165,.267],[.24,.49],[.185,.682],[0,.868],[-.185,.682],[-.24,.49],[-.165,.267]];
          sweep(tin,petal.map(([a,b])=>[r*a,r*b,0]),r*.047,pewter,5,Z,true);
          lozenge(glass,0,.504*r,-.1,r*.115,r*.253,.18,lilac);
        });
      }
      button(gold,0,0,.28,.255*r,gilt,r*.14,12);
      button(jewel,0,0,.53,.166*r,violet,r*.18,8);
    });
  }
  for(const angle of [-TAU/4,TAU/4]) face(angle,19.22,()=>{
    plate(iron,[[-10.87,23.85],[10.87,23.85],[0,34.26]],-.17,.47,blue,.13,silver);
    rose(0,27.9,.33,3.46);
    for(const s of [-1,1]) {
      sweep(tin,[[s*10.93,24.22,.08],[s*7.16,27.88,.3],[s*3.24,31.67,.38],[0,34.85,.38]],
        t=>.93-.15*t,t=>dye(sea,frost,t),8,Z,false,1.26);
      sweep(bone,[[s*9.72,24.49,.94],[s*6.78,27.44,1.15],[s*3.11,30.99,1.21],[0,34.05,1.21]],
        t=>.49-.15*t,t=>dye(ochre,ivory,t),7);
      lozenge(tin,s*5.38,25.22,.27,1.26,1.32,.55,silver);
      button(gold,s*5.38,25.22,.76,.42,gilt);
    }
    lathe(tin,0,0,[[33.02,1.04,coal],[34.1,1.39,pewter],[34.46,1.51,frost],[34.88,1.46,pewter],[35.36,1.13,sea]],8);
    pinnacle(0,0,35.21,5.43,1.19);
  });
  const axle=(y,z,fn)=>frame([0,y,z],Y,X,[0,0,-1],fn);
  axle(34.38,0,()=>{
    lathe(tin,0,0,[[-19.69,1.22,sea],[-18.25,1.12,silver],[-17.58,.92,pewter],[0,.84,sea],[17.58,.92,pewter],[18.25,1.12,silver],[19.69,1.22,sea]],10);
    for(let s=-1;s<=1;s+=2) for(const x of [7.63,11.92,16.72]) {
      const a=s*x;
      lathe(gold,0,0,[[a-.32,1.04,brass],[a-.17,1.2,light],[a+.16,1.19,gilt],[a+.32,1.01,brass]],10);
    }
  });
  // The handle's hinge pins go through the ends of the two chased straps.
  for(const s of [-1,1]) {
    const x=s*11.19;
    lathe(iron,x,0,[[33.57,1.59,coal],[34.24,1.92,sea],[35.46,1.71,pewter],[36.05,1.26,blue]],8);
    const h=curve([[x,35.52,0],[s*12.58,39.6,0],[s*10.45,42.46,0],[s*8.36,42.73,0],[s*5.56,42.66,0]],12);
    sweep(tin,h,t=>.81+.27*cos(t*TAU),t=>dye(sea,frost,Math.min(1,t*1.55)),9);
    for(const angle of [0,Math.PI]) face(angle,0,()=>{
      button(tin,x,35.64,1.13,1.56,silver,.75,10);
      button(iron,x,35.64,1.76,1.07,coal,.39,10);
      button(gold,x,35.64,2.07,.68,light,.52,8);
      sweep(gold,h.map(([a,b])=>[a,b,.68]),.115,gilt,5);
    });
  }
  axle(42.69,0,()=>{
    lathe(bone,0,0,[[-6.45,1.09,old],[-5.67,1.12,ochre],[-4.8,1.05,cream],[-2.62,1.12,ivory],[0,1.18,white],[2.62,1.12,ivory],[4.8,1.05,cream],[5.67,1.12,ochre],[6.45,1.09,old]],10);
    for(const s of [-1,1]) {
      const x=6.35*s;
      lathe(tin,0,0,[[x-.78,1.03,sea],[x-.49,1.39,frost],[x+.49,1.39,pewter],[x+.76,1.04,sea]],10);
      lathe(gold,0,0,[[x-.32,1.39,brass],[x-.12,1.46,light],[x+.19,1.46,gilt],[x+.31,1.39,brass]],10);
    }
  });
  for(const angle of [0,Math.PI]) face(angle,10.65,()=>{
    // Arched dormer of the central transept. Its front moulding continues
    // down onto the clasp, above the shoulder of each smaller window.
    const archTop=arch(0,6.91,21.16,21.84,33.36,10);
    plate(iron,archTop,-10.65,12.42,blue,.21,sea,blue);
    plate(iron,arch(0,6.78,7.22,21.84,33.19,10),-.16,1.99,coal,.21,pewter,sea);
    mould(tin,0,21.84,[[6.86,7.24,33.28,1.55,coal],[6.76,7.36,33.18,2.02,frost],
      [6.46,7.55,32.82,2.12,silver],[6.23,7.67,32.54,2.01,sea],[5.48,8.12,31.45,2.14,ink],
      [5.13,8.41,30.86,2.34,silver],[4.85,8.64,30.47,1.93,coal]],10);
    mould(bone,0,21.84,[[6.24,7.61,32.52,2.02,old],[6.08,7.79,32.27,2.48,cream],[5.75,7.9,31.8,2.54,ivory],[5.5,8.15,31.45,2.26,ochre],[5.48,8.19,31.39,2.14,old]],10);
    pane(0,5.03,8.44,21.84,30.74,1.89);
    for(const s of [-1,1]) {
      const x=s*5.92;
      lathe(tin,x,2.18,[[6.9,1.02,coal],[7.45,1.06,frost],[7.86,.88,pewter],[9.08,.78,sea],[9.33,.96,silver],[9.73,.71,coal]],8);
      lathe(gold,x,2.2,[[20.95,.65,brass],[21.3,.9,light],[21.92,.89,brass],[22.3,.69,gilt]],8);
      const pts=arch(0,6.91,21.53,21.84,33.36,10).slice(2,13);
      for(const d of [-5.2,-1.55]) {
        sweep(tin,pts.map(([a,b])=>[s*a,b,d]),.32,pewter,7);
        sweep(tin,pts.map(([a,b],j)=>[s*(a+.24*cos(.142*j)),b+.24*sin(.142*j),d]),.115,silver,6);
      }
      for(const j of [3,5,7,9]) {
        const [u,v]=pts[j];
        sweep(iron,[[s*u,v,-9.28],[s*u,v,1.73]],.145,sea,6,Y);
      }
      for(const j of [1,2]) {
        const u=j*1.74*s;
        const tip=30.2-1.76*j;
        sweep(iron,[[u,8.51,2.12],[u,17,2.12],[u,21.41,2.12],[u,tip-1.94,2.12],[u*.82,tip-.47,2.12],[u*.48,tip+.77,2.12]],.19,blue,6);
        sweep(iron,[[u,tip-1.94,2.12],[u+s*.44,tip-1.05,2.12],[u+s*1.09,tip-.52,2.12]],.15,coal,5);
        for(const y of [12.66,18.35]) lozenge(gold,u,y,2.21,.29,.51,.25,gilt);
      }
    }
    for(const y of [12.66,18.35]) sweep(iron,[[-4.98,y,2.1],[4.98,y,2.1]],.19,blue,6);
    sweep(tin,[[0,34.3,-10.68],[0,33.92,-7],[0,33.54,-2.5],[0,33.62,1.42],[0,34.5,2.18]],
      t=>.48+.17*cos(t*TAU),t=>dye(pewter,silver,t),8,X);
    lathe(tin,0,2.03,[[33.3,.82,coal],[34.08,.93,silver],[34.44,.88,frost],[34.81,.6,sea]],8);
    pinnacle(0,2.03,34.74,2.36,.64);
    for(const y of [7.84,32.44]) {
      lozenge(tin,0,y,1.73,1.53,2.21,1.45,silver);
      lozenge(gold,0,y,2.39,.89,1.43,1.11,gilt);
      lozenge(jewel,0,y,3.03,.55,.93,.87,violet);
    }
    sweep(iron,[[0,8.48,2.09],[0,30.49,2.09]],.16,coal,6);
    if(angle===0) {
      plate(tin,[[0,23.71],[1.77,26.88],[0,30.05],[-1.77,26.88]],1.98,.61,sea,.225,silver);
      plate(gold,[[0,24.41],[1.36,26.88],[0,29.35],[-1.36,26.88]],2.44,.58,brass,.18,light);
      lozenge(jewel,0,26.88,2.91,1.02,1.88,.99,violet);
      lozenge(spark,0,26.93,3.74,.23,.81,.33,lilac);
    } else {
      rose(0,22.15,2.43,4.15);
      for(const s of [-1,1]) {
        const x=s*11.64;
        plate(tin,[[x-1.22,23.83],[x-1.18,20.86],[x,18.79],[x+1.18,20.86],[x+1.22,23.83]],.53,1.11,pewter,.21,frost);
        button(gold,x,20.68,1.62,.52,gilt);
        axle(22.68,1.61,()=>{
          lathe(tin,0,0,[[x-1.68,.59,pewter],[x-1.42,.82,frost],[x+1.42,.82,silver],[x+1.68,.59,pewter]],8);
          for(const d of [-.84,.84]) lathe(gold,0,0,[[x+d-.161,.81,brass],[x+d,.89,light],[x+d+.161,.81,brass]],8);
        });
      }
      plate(tin,[[0,12.27],[1.24,15.33],[0,18.39],[-1.24,15.33]],2.08,.67,sea,.175,silver);
      lozenge(gold,0,15.33,2.67,1.04,2.39,.77,gilt);
      lozenge(jewel,0,15.33,2.93,.73,1.88,.96,violet);
    }
  });
  // The keystone is a carved skull. The face is a continuous domed surface
  // perforated by the three sockets, with separate bevels down into the void.
  frame([0,17.77,13.44],X,Y,Z,()=>{
    const half=[[0,-4.69],[1.45,-4.59],[2.49,-4.25],[2.69,-3.56],[2.97,-3.06],[3.89,-2.85],
      [4.59,-2.32],[4.77,-1.67],[4.51,-.96],[4.74,-.41],[5.06,.58],[5.19,1.72],[5.01,2.94],
      [4.49,4.02],[3.72,4.86],[2.67,5.44],[1.35,5.78],[0,5.89]];
    const outline=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
    const eye=[[.66,-.18],[.82,-.89],[1.28,-1.56],[2.11,-1.97],[2.88,-1.96],[3.68,-1.53],[4.12,-.84],
      [4.33,.12],[4.16,1.01],[3.82,1.34],[3.16,1.26],[2.23,.86],[1.22,.42],[.75,.16]];
    const nose=[[0,-3.42],[.62,-3.71],[.92,-3.53],[.92,-3.13],[.51,-1.93],[.21,-1.49],[0,-1.42],
      [-.21,-1.49],[-.51,-1.93],[-.92,-3.13],[-.92,-3.53],[-.62,-3.71]];
    const holes=[eye,eye.slice().reverse().map(([x,y])=>[-x,y]),nose];
    function relief(x,y) {
      const cheek=Math.exp(-((abs(x)-3.7)**2+(y+2.06)**2)*1.32);
      const brow=Math.exp(-((y-.26-.29*abs(x))**2)*.92);
      const dome=1-x*x/30-(y-.66)**2/32;
      const snout=Math.max(0,-y-1.6)/3.1*Math.exp(-(x*x)/7.7);
      return .76+3.42*sqrt(Math.max(.029,dome))+.45*cheek+.41*brow+1.45*snout;
    }
    const pts=[...outline,...holes.flat()];
    let tris=triangulate(outline,holes);
    for(let n=0;n<2;n++) {
      const mid=new Map();
      const halfEdge=(a,b)=>{
        const key=Math.min(a,b)*100000+Math.max(a,b);
        if(mid.has(key)) return mid.get(key);
        const id=pts.push([(pts[a][0]+pts[b][0])*.5,(pts[a][1]+pts[b][1])*.5])-1;
        mid.set(key,id);
        return id;
      };
      const more=[];
      for(const [a,b,c] of tris) {
        const i=halfEdge(a,b),j=halfEdge(b,c),k=halfEdge(c,a);
        more.push([a,i,k],[i,b,j],[k,j,c],[i,j,k]);
      }
      tris=more;
    }
    const front=pts.map(([x,y])=>{
      const h=relief(x,y);
      const t=Math.min(1,Math.max(.04,(h+.11*y-.83)/3.4));
      const shade=dye(0xa46742,0xffe4b4,t);
      const socket=Math.exp(-((y-.16-.29*abs(x))**2)*5.8)*.13;
      const temple=Math.exp(-((abs(x)-4.63)**2+(y+.78)**2)*1.07)*.23;
      return vertex(bone,[x,y,h],shade,1+.046*cos(y*2.5+x*.8)-socket-temple);
    });
    for(const t of tris) bone.i.push(...t.map(i=>front[i]));
    function refine(p) {
      return p.flatMap(([x,y],i)=>{
        const [u,v]=p[(i+1)%p.length];
        return sequence(4,j=>[x+(u-x)*j/4,y+(v-y)*j/4]);
      });
    }
    let last;
    const contour=refine(outline);
    for(const [scale,z,c] of [[.8,-.74,old],[.98,.05,ochre],[1.019,.52,cream],[1,1,cream]]) {
      const row=contour.map(([x,y])=>vertex(bone,[x*scale,y*scale,z<=0?z:z*relief(x,y)],c));
      if(last) stitch(bone,last,row);
      last=row;
    }
    for(const [index,hole] of holes.entries()) {
      const nasal=index===2;
      const px=index===0?2.5:index===1?-2.5:0,py=nasal?-2.79:-.36;
      const p=refine(hole);
      last=null;
      for(const [scale,z,c] of [[1,0,cream],[.93,.02,ivory],[.85,-.24,ochre],[.74,-.66,old]]) {
        const row=p.map(([x,y])=>vertex(bone,[px+(x-px)*scale,py+(y-py)*scale,relief(x,y)+z],c));
        if(last) stitch(bone,last,row);
        last=row;
      }
      const rim=p.map(([x,y])=>vertex(hollow,[px+(x-px)*.758,py+(y-py)*.758,relief(x,y)-.57],nasal?0x26191f:0x251832));
      const center=vertex(hollow,[px,py,relief(px,py)-1.69],0x0c0618);
      for(let j=0;j<rim.length;j++) hollow.i.push(rim[j],rim[(j+1)%rim.length],center);
    }
    for(const s of [-1,1]) {
      const brow=[[.18,.61],[.88,.63],[1.93,1.11],[3.09,1.56],[3.94,1.78],[4.48,1.62],[4.94,1.36]];
      sweep(bone,brow.map(([x,y])=>[s*x,y,relief(x,y)-.075]),t=>.10+.31*sin(Math.PI*t),
        t=>dye(white,cream,t*t),8,Z,false,.79);
      frame([s*2.39,-.37,3.13],[.966,0,-s*.259],Y,[.259*s,0,.966],()=>{
        const aura=sequence(12,i=>[.79*cos(i*TAU/12),.65*sin(i*TAU/12)+s*.17*cos(i*TAU/12)]);
        plate(jewel,aura,-.48,.58,0xac37ff,.13,0x9018eb,plum);
        lozenge(glass,0,0,.07,.53,.7,.31,lilac);
        lozenge(spark,0,.04,.29,.185,.503,.24,white);
      });
      for(const [x,h,w] of [[.48,1.69,.52],[1.41,1.56,.46],[2.25,2.11,.43]]) {
        const y=-4.35+.092*x*x;
        const z=relief(x,y)-.42;
        const fang=x>2;
        sweep(bone,[[x*s,y+.45,z-.13],[x*s,y-.4,z+.19],[x*s,y-h*.74,z+.22],[(x-.08)*s,y-h,z+.07]],
          (t,j)=>w*[.85,1.08,fang?.68:1.01,fang?.18:.73][j],(t,j)=>[old,cream,ivory,white][j],7,Z,false,1.14);
      }
    }
    for(const line of [[[1.37,5.61],[1.09,4.8],[1.56,4.62],[1.24,4.1],[1.31,3.77]],
      [[-4.39,3.91],[-3.98,3.46],[-4.11,3.02],[-3.34,2.56]],
      [[3.93,-2.41],[3.41,-2.37],[3.1,-2.57],[2.71,-2.46]]]) {
      sweep(bone,line.map(([x,y])=>[x,y,relief(x,y)+.018]),t=>.073-.061*t,old,4);
    }
    lozenge(gold,0,3.17,3.42,.88,1.64,.84,gilt);
    lozenge(jewel,0,3.17,3.99,.52,1.1,.57,violet);
  });
  // Linked ovals follow equal arc-length intervals on the sagging chains.
  for(const s of [-1,1]) {
    button(tin,s*18.21,19.74,12,1.21,pewter,.88);
    button(gold,s*18.21,19.74,12.59,.72,light,.87);
    loop(tin,s*18.21,18.96,13.27,.9,1.2,.24,silver,14);
    loop(gold,s*4.18,15.5,15.22,.98,1.32,.28,gilt,14);
    const path=curve([[s*4.03,14.82,15.43],[s*6.13,7.01,15.27],[s*14.39,8.38,13.35],[s*18.26,18.41,13.23]],90);
    const lengths=[0];
    for(let i=1;i<path.length;i++) lengths.push(lengths[i-1]+Math.hypot(...minus(path[i],path[i-1])));
    const n=15,span=lengths[lengths.length-1]/(n-1);
    for(let i=0;i<n;i++) {
      const v=i*span;
      let k=1;
      while(k<lengths.length-1 && lengths[k]<v) k++;
      const center=mix(path[k-1],path[k],(v-lengths[k-1])/(lengths[k]-lengths[k-1]));
      const u=unit(minus(path[k],path[k-1])),a=unit(cross(Z,u)),b=cross(u,a);
      const side=unit(plus(times(a,i%2?.36:1),times(b,i%2?1:-.36)));
      const link=sequence(12,j=>plus(center,plus(times(u,(span*.5+.335)*cos(TAU*j/12)),times(side,.57*sin(TAU*j/12)))));
      sweep(tin,link,.203,i%2?pewter:0xd0c9ac,6,cross(u,side),true);
    }
  }
  frame([0,8.48,13.76],X,Y,Z,()=>{
    const shield=[[-3.03,2.34],[-1.77,3.36],[-1.26,5.21],[1.26,5.21],[1.77,3.36],[3.03,2.34],
      [2.66,.09],[2.1,-1.68],[0,-3.92],[-2.1,-1.68],[-2.66,.09]];
    plate(tin,shield,-1.26,2.37,silver,.26,frost,sea);
    plate(iron,shield.map(([x,y])=>[x*.81,y*.82]),1.06,.38,coal,.15,pewter);
    loop(gold,0,.13,1.49,1.85,1.94,.225,gilt,18);
    button(gold,0,.13,1.33,1.74,brass,.38,14);
    const opening=sequence(16,j=>[.749*cos(-1.09+5.32*j/15),.6+.749*sin(-1.09+5.32*j/15)]);
    opening.push([-.58,-1.16],[.58,-1.16]);
    plate(hollow,opening,1.69,.24,0x170f21,.047,0x352334);
    for(const s of [-1,1]) button(gold,s*2.21,1.98,1.26,.29,light);
    lozenge(gold,0,-2.52,1.19,.43,.63,.35,gilt);
  });

  for (const {p,c,i,uv,settings} of sets) {
    if(!p.length) continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(i);
    g.computeVertexNormals();
    const obj=new THREE.Mesh(g,new THREE.MeshStandardMaterial(settings));
    obj.name=settings.name;
    root.add(obj);
  }
  return root;
}
