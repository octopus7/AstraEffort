import * as THREE from 'three';

// The Keeper of Noon. Dimensions below are in centimetres, with the seal at Z=0.
export const view = [0.309, 0.173, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'The Keeper of Noon';
  root.scale.setScalar(.01);
  const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, sqrt, exp, pow } = Math;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const lerp = (a,b,f) => a + f*(b-a);
  const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
  const mix = (p,q,t) => p.map((a,i)=>lerp(a,q[i],t));
  const sample = (rows,t) => {
    let i = 1;
    while(i<rows.length-1 && rows[i][0]<t) ++i;
    const a=rows[i-1], b=rows[i];
    return mix(a,b,clamp((t-a[0])/(b[0]-a[0])));
  };
  const batches = [];
  function finish(name, color, metalness, roughness, glow=0, intensity=0) {
    const material = new THREE.MeshStandardMaterial({
      name, color, metalness, roughness, vertexColors:true,
      emissive: glow, emissiveIntensity: intensity, side: THREE.DoubleSide
    });
    const b = { material, p:[], uv:[], index:[], c:[] };
    batches.push(b);
    return b;
  }
  const gold = finish('Fine gold leaf on cedar',0xf3ae45,.62,.34);
  const light = finish('Polished electrum edges',0xffd572,.66,.275);
  const sun = finish('Mask of satin gold',0xf7b751,.49,.39);
  const ochre = finish('Antique chased gold',0xbc671f,.57,.405);
  const lip = finish('Rose gold',0xe48b48,.46,.39);
  const umber = finish('Incised bronze',0x65321d,.46,.46);
  const blue = finish('Royal lapis lazuli',0x174598,.28,.29);
  const night = finish('Midnight blue champleve',0x102352,.28,.36);
  const black = finish('Obsidian kohl',0x0d1126,.18,.32);
  const aqua = finish('Blue faience',0x11b8c4,.22,.275);
  const green = finish('Peacock turquoise',0x068890,.25,.31);
  const opal = finish('Sunlit chrysocolla',0x46f4db,.19,.19,0x06b2b6,.23);
  const red = finish('Polished carnelian',0xdd4424,.28,.245);
  const ivory = finish('Pale alabaster',0xffedc6,.12,.32);

  // Pack by finish, keeping the painted colour and UV of each individually cut piece.
  function vertex(b,p,u,v,shade=1) {
    const [x,y,z]=p;
    const patina = .961+.024*sin(.215*y+.068*z+.071*x)+.016*cos(.32*x-.149*y)+.008*sin(.81*x+.45*y+.27*z);
    const f=shade*patina;
    b.p.push(x,y,z);
    b.uv.push(u,v);
    b.c.push(f,f*(.925+clamp(y/224)*.105),f*(.86+.17*clamp(y/224)));
  }
  function sheet(b,n,m,fn,s=1) {
    const offset=b.p.length/3;
    for(let j=0;j<=m;++j) for(let i=0;i<=n;++i) {
      const u=i/n,v=j/m;
      vertex(b,fn(u,v),u,v,typeof s==='function'?s(u,v):s);
      if(i && j) {
        const a=offset+j*(n+1)+i;
        b.index.push(a-n-2,a-n-1,a,a-n-2,a,a-1);
      }
    }
  }
  function circle(b,n,fn,center,s=1) {
    const base=b.p.length/3;
    vertex(b,center,.5,.5,s);
    for(let i=0;i<=n;i++) {
      const t=tau*i/n;
      vertex(b,fn(i/n),.5+.5*cos(t),.5+.5*sin(t),s);
      if(i) b.index.push(base,base+i,base+i+1);
    }
  }
  const orb=(b,x,y,z,w,h,d,n=12,m=7,ang=0,s=1) => {
    sheet(b,n,m,(u,v)=>{
      const t=(v-.5)*pi*.999, a=u*tau;
      const X=w*sin(a)*cos(t), Y=h*sin(t);
      return [x+X*cos(ang)-Y*sin(ang),y+X*sin(ang)+Y*cos(ang),z+d*cos(a)*cos(t)];
    },s);
  };
  function turn(b,rows,n=24) {
    const at=(t,j)=>{
      const [y,r,z,d]=rows[j];
      return [sin(t*tau)*r,y,z+d*cos(t*tau)];
    };
    sheet(b,n,rows.length-1,(u,v)=>at(u,Math.round(v*(rows.length-1))),
      (u,v)=>.86+.15*v+.075*cos(tau*u));
    for(const j of [0,rows.length-1]) circle(b,n,u=>at(u,j),[0,rows[j][0],rows[j][2]],.82);
  }
  function sweep(b,path,r,n=8,steps=path.length*2,aspect=1,s=1) {
    const spline=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    const rings=[];
    for(let k=0;k<=steps;k++) {
      const f=k/steps, p=spline.getPoint(f), t=spline.getTangent(f);
      const h=V(0,0,1).cross(t).normalize(), d=t.clone().cross(h).normalize();
      const w=typeof r==='function'?r(f):r;
      rings.push([p,h.multiplyScalar(w),d.multiplyScalar(w*aspect)]);
    }
    const at=(k,u)=>{
      const [p,h,d]=rings[k];
      return p.clone().addScaledVector(h,cos(tau*u)).addScaledVector(d,sin(tau*u)).toArray();
    };
    sheet(b,n,steps,(u,v)=>at(Math.round(v*steps),u),s);
    for(const k of [0,steps]) circle(b,n,u=>at(k,u),rings[k][0].toArray(),typeof s==='function'?s(.5,k/steps):s);
  }
  // Small convex inlays are bevelled on their own local curved support.
  function cut(b,points,F,h=.6,bevel=.11,sign=1) {
    const n=points.length;
    const a=points.reduce((s,p)=>s+p[0]/n,0),c=points.reduce((s,p)=>s+p[1]/n,0);
    const pt=(i,f,d)=>{
      const p=points[i%n], x=lerp(p[0],a,f),y=lerp(p[1],c,f);
      return [x,y,F(x,y)+sign*d];
    };
    sheet(b,n,1,(u,v)=>pt(Math.round(u*n),v*bevel,v*h), (u,v)=>.7+.32*v);
    circle(b,n,u=>pt(Math.round(u*n),bevel,h),[a,c,F(a,c)+sign*h*1.12],1.04);
  }
  function gem(x,y,F,w,h,b,sign=1,tilt=0) {
    const n=10;
    const at=(u,r,d)=>[x+w*r*sin(tau*u),y+h*r*cos(tau*u),F+sign*d+tilt*h*r*cos(tau*u)];
    const l=Math.min(w,h);
    for(const [b0,r,R,d,D] of [[umber,1.22,1.15,-.95,.07],[light,1.15,.99,.07,.26],[ochre,.99,.87,.26,.14]]) {
      sheet(b0,n,1,(u,v)=>at(u,v?R:r,(v?D:d)*l));
    }
    sheet(b,n,1,(u,v)=>at(u,v?.55:.88,l*(v?.6:.18)),(u,v)=>.82+.27*v+.12*cos(tau*u));
    circle(b,n,u=>at(u,.55,l*.6),at(0,0,l*.66),1.06);
  }
  const diamond=(x,y,w,h)=>[[x-w,y],[x,y+h],[x+w,y],[x,y-h]];
  const sides=[-1,1];
  // Fine-stepped join of the lid and case. Each row is [height, half-width, front relief].
  const body=[
    [0,26.5,32],[1.1,28,34],[4,28.6,34.8],[10,28.6,34.8],[13,28.1,34.5],
    [15,27.3,33.4],[16.6,26.4,29],[18.3,25.1,23],[21,24.6,19.5],
    [26,24.5,18.5],[34,24.9,18.1],[45,26.2,18.45],[60,28.4,19.1],
    [78,31.7,20.8],[91,35,22],[109,40.7,23.8],[126,46.5,25],
    [140,50.3,25.5],[148,50.6,25],[153,49.8,24.6],[158,47.3,23.4],
    [163,43,22],[168,36,20],[172,33,19],[192,32,17],[202,30,16],[209,24,16]
  ];
  const width=y=>sample(body,y)[1];
  const front=(x,y)=>{
    const [,w,z]=sample(body,y);
    return z-7.4*(x/w)**2;
  };
  const rear=(x,y)=>-20.8+4.6*(x/width(y))**2;
  function contour(y) {
    const [,w,z]=sample(body,y);
    const cross=[];
    for(let i=-8;i<=8;i++) cross.push([w*.11*i,z-7.4*(i*.11)**2]);
    const flank=[[.93*w,z-6.65],[.966*w,z-7.85],[.982*w,z-9.2],
      [w,5.1],[w,3.4],[w-.5,2.25],[w-1,1.7],[w-1,-.25],
      [w-.1,-1.2],[w,-2],[w,-3.5],[w-.55,-4.3],[w-.55,-11.2],
      [w-.13,-12.2],[w-.32,-13.5],[.96*w,-15.6],[.9*w,-17.05]];
    cross.push(...flank);
    for(let i=7;i>=-7;i--) cross.push([w*.11*i,-20.8+4.6*(.11*i)**2]);
    cross.push(...flank.reverse().map(p=>[-p[0],p[1]]));
    cross.push(cross[0]);
    // Hollow neck inside the flared linen. The upper return fits inside the headdress.
    const tuck=clamp((y-150)/20);
    return cross.map(([x,z])=>[x*(1-.335*tuck),z+Math.max(0,4-z)*.35*tuck]);
  }
  const perimeter=body.map(row=>contour(row[0]));
  const count=perimeter[0].length-1;
  const casing=(b,i,j,s=1)=>sheet(b,j-i,body.length-1,(u,v)=>{
    const k=Math.round(v*(body.length-1));
    const [x,z]=perimeter[k][i+Math.round(u*(j-i))];
    return [x,body[k][0],z];
  },s);
  casing(gold,0,16,(u,v)=>.69+.29*sin(pi*u)+.08*cos(6*pi*v));
  for(const [i,j,b] of [[0,2,light],[2,4,gold],[4,6,light],[6,7,ochre],[7,8,black],[8,9,ochre],
    [9,11,light],[11,12,ochre],[12,13,night],[13,14,ochre],[14,16,gold],[16,17,light]]) {
    casing(b,16+i,16+j);
    casing(b,count-j,count-i);
  }
  casing(ochre,33,count-17);
  for(const k of [0,body.length-1]) {
    const y=body[k][0];
    circle(gold,count,t=>{const [x,z]=perimeter[k][Math.round(t*count)];return [x,y,z]},[0,y,4],.74);
  }
  function belt(y,h,b,d=1) {
    const rings=[contour(y-h/2),contour(y+h/2)];
    for(const [j,k] of [[-.06,0],[0,1],[1,1.06]]) {
      sheet(b,count,1,(u,v)=>{
        const t=v?k:j;
        const [x,z]=rings[clamp(t)][Math.round(u*count)];
        const f=(t===0||t===1)?d:-.09;
        return [x+x/width(y)*f,y+(t-.5)*h,z+(z>1?1:-1)*f*clamp(abs(z)/10)];
      },(u,v)=>j<0?.68:j>0?1.18:1);
    }
  }
  for(const [y,h,b,d] of [[1.85,2.1,light,1.1],[3.65,1.3,night,.65],[12.8,1.5,light,1.1],
    [14.1,1,blue,.55],[23.2,1.7,light,.8],[26.5,4.9,blue,.54],[29.5,1.4,light,.92],
    [62.2,1.4,light,1],[65.2,4.6,night,.6],[68.3,1.6,light,1]]) belt(y,h,b,d);
  function longitudinal(b,y0,y1,u0,u1,F,h,sgn=1,n=2,steps=18) {
    sheet(b,n,steps,(u,v)=>{
      const y=lerp(y0,y1,v),x=width(y)*lerp(u0,u1,u);
      return [x,y,F(x,y)+sgn*h];
    },(u,v)=>.83+.18*sin(pi*u));
  }
  for(const s of sides) {
    for(const [a,b,m,d] of [[.807,.906,night,.38],[.835,.875,aqua,.54],[.775,.8,light,.45]]) {
      longitudinal(m,30.2,61.5,s*a,s*b,front,d);
      longitudinal(m,69.1,151.8,s*a,s*b,front,d);
    }
    for(let y=8;y<150;y+=10) {
      const side=(dy,z,h)=>[s*(width(dy)+h),dy,z];
      const pts=[[y-3.7,-7.7],[y,-5.05],[y+3.7,-7.7],[y,-10.4]];
      circle(y%20<10?light:aqua,4,u=>side(...pts[Math.round(u*4)%4],-.24),side(y,-7.7,.86));
    }
  }
  // The six-piece funerary headdress, with striping carried around the crown.
  const dome=[
    [195.8,40.4,6.3,33.1],[199,40.1,6.2,33.1],[203,39.4,6,32.5],
    [208,37.82,5.6,31],[213,34.67,5,28],[217,30,4.5,24.7],[221,23.3,4,19.6],
    [224,14.5,3.5,12.4],[225.65,7,3,5.7],[226,.7,3,.55]
  ];
  function cap(u,v,d=0) {
    const [y,w,z,r]=dome[Math.round(v*(dome.length-1))],t=u*tau;
    return [(w+d)*sin(t),y+d*v,z+(r+d)*cos(t)];
  }
  sheet(gold,80,dome.length-1,(u,v)=>cap(u,v));
  for(let k=0;k<32;k++) {
    sheet(blue,2,dome.length-1,(u,v)=>cap((k+.52*u-.26)/32,v,.24), (u,v)=>.7+.39*sin(pi*u)+.08*v);
  }
  orb(light,0,225.75,3,6,.9,5,20,4);
  turn(light,[[195.2,40.3,6.3,33],[195.8,40.95,6.3,33.8],[197.1,41,6.3,33.9],[197.8,40.7,6.3,33.6]],56);
  turn(gold,[[197.8,40.7,6.3,33.6],[200,40.4,6.2,33.5],[200.55,40,6.2,33.1]],56);
  turn(night,[[200.5,40,6.2,33.1],[201.3,39.95,6.2,33]],56);
  const cloth=[
    [143,17.6,35.2,31,24],[149,16.6,38,31,21],[158,15,43,30.2,17],
    [167,15,44,29.7,14],[176,17,43.2,29.3,10],[186,18.5,41.8,31,7.8],
    [195.7,18,40.65,35.8,6.3]
  ];
  function hood(s,u,y,d=0) {
    const [,a,b,z,e]=sample(cloth,y);
    const t=pi*.5*u;
    return [s*(a+(b-a)*sin(t)+d*sin(t)),y,e+(z-e+d)*cos(t)+1.1*sin(t*2)];
  }
  const fall=(s,u,y,d=0)=>{
    const [,a,b,z,e]=sample(cloth,y);
    const t=pi*u*.5;
    const flare=clamp((195.7-y)/35);
    return [s*(b+d)*sin(t),y,e-(e+26.5+d-3.66*flare)*cos(t)*(1+.47*flare*sin(t)**2)];
  };
  for(const s of sides) {
    for(const [surface,Y] of [[hood,143],[fall,149]]) {
      sheet(gold,12,19,(u,v)=>surface(s,u,lerp(Y,195.7,v)),(u,v)=>.82+.2*v+.12*sin(u*pi));
      for(let i=0;i<(Y===143?10:9);i++) {
        const y=194-i*5.05;
        sheet(i===9?aqua:blue,12,2,(u,v)=>surface(s,u,y-2.94+v*2.94,.27),(u,v)=>.72+.31*sin(v*pi)+.08*u);
      }
    }
    for(const u of [0,1]) {
      const path=cloth.map(row=>hood(s,u,row[0]));
      sweep(light,path,u===0?1.15:.82,7,11);
    }
    sweep(light,Array.from({length:10},(_,i)=>fall(s,i/9,149.28,.03)),1.13,8,13);
    sheet(ochre,10,1,(u,v)=>{
      const p=hood(s,u,143),q=fall(s,u,149);
      return mix(p,q,v);
    });
    for(const [y,r,b] of [[143.25,1.5,light],[145.15,.66,ochre],[146.25,.72,light]]) {
      sweep(b,Array.from({length:8},(_,i)=>hood(s,i/7,y,.2)),r,7,9);
    }
  }
  // Neck and the multiple rows of a broad wesekh collar.
  turn(ochre,[[138,22,18,11],[151,19,19,12],[164,16,20,12],[176,15,20,12]],30);
  const collar=(u,v,d=0)=>{
    const t=(u-.5)*pi*.87;
    const x=(16+31*v)*sin(t),y=162-(10+35*v)*cos(t);
    return [x,y,front(x,y)+2.15+5*(1-v)+d];
  };
  sheet(night,40,5,(u,v)=>collar(u,v));
  for(const r of [0,.18,.29,.56,.83,1]) {
    sweep(light,Array.from({length:17},(_,i)=>collar(i/16,r,.3)),r===1?1.2:.76,7,24);
  }
  for(const [v0,v1,n,b] of [[.026,.154,23,blue],[.2,.27,27,red],[.31,.54,33,aqua],[.58,.805,37,blue],[.85,.977,43,green]]) {
    for(let j=0;j<n;j++) sheet(j%6===1&&b===aqua?red:b,2,2,(u,v)=>collar((j+.09+.82*u)/n,lerp(v0,v1,v),.32+.48*sin(pi*u)*sin(pi*v)),
      (u,v)=>.78+.27*sin(pi*u));
  }
  // The bridge, alae, malar pads, brow and chin are all part of one continuous mask.
  const skull=[
    [159,5.3,23.5,33],[159.9,8.4,23.5,35.7],[161.6,11.1,24,37.3],
    [165,14.3,24,38],[169,16.45,24,38.3],[175,18.45,24,38.3],
    [181,19.7,24,38.2],[187,20.2,24,37.8],[194,20.6,24,37.55],
    [199,20.3,24,37],[204,18,23,34]
  ];
  const bell=(x,a,r)=>exp(-(((x-a)/r)**2));
  function face(x,y) {
    const [,w,z,f]=sample(skull,y),a=abs(x);
    let d=(f-z)*pow(clamp(1-(a/w)**2),.51);
    d+=1.43*bell(a,10.8,5.35)*bell(y,178.7,4.35);
    d-=1.43*bell(a,8.5,5.7)*bell(y,184,2.95);
    d+=1.38*bell(a,8,7.7)*bell(y,189,2.5);
    d+=bell(a,0,7.5)*(bell(y,169.6,3.7)+1.02*bell(y,162.6,2.3));
    d+=.32*bell(a,1.2,.75)*bell(y,172.3,1.6);
    d+=3.8*bell(a,0,2.19)*bell(y,181.5,7.6);
    d+=4.35*bell(a,0,2.5)*bell(y,176.55,2.05);
    d+=2.57*bell(a,3.02,1.56)*bell(y,175.75,1.42);
    return z+d;
  }
  sheet(sun,112,66,(u,v)=>{
    const y=159+v*42,t=tau*(u-.5),[,w,z]=sample(skull,y);
    const x=sin(t)*w;
    return [x,y,cos(t)<0?z+11*cos(t):face(x,y)];
  },(u,v)=>{
    const y=159+v*42,a=abs(20*sin(tau*u));
    return .91+.09*v-.21*bell(a,8.5,6)*bell(y,184,3.7)+.13*bell(a,11,5)*bell(y,179,3)-.18*bell(y,196,1.7)-.12*bell(y,174,1.1)*bell(a,0,5)-.14*bell(a,19,3.7);
  });
  for(const s of sides) {
    orb(sun,s*19.7,179.9,30.5,3.75,7.9,3.45,14,9,-s*.19);
    orb(ochre,s*20.7,180.4,32.85,2.3,5.45,1.45,12,6,-s*.19);
    sweep(gold,[[s*20,178,34],[s*21.8,181,34],[s*21.35,184,34],[s*20,183.5,34]],.68,6,7);
    gem(18.85*s,173.4,33.06,2.46,2.7,red);
    sweep(light,[[19*s,171.6,33],[19*s,168.1,33]],.75,6,1);
    const drop=[[18.97,170.4],[21.65,165.1],[19,162.4],[16.4,165.1]].map(([x,y])=>[s*x,y]);
    cut(light,drop,()=>32.75,1);
    cut(aqua,drop.map(([x,y])=>[lerp(x,19*s,.24),lerp(y,166,.24)]),()=>33.63,1.4);
    const eye=(u,v,w,ht,z)=>{
      const x=s*(8.72+w*(u-.5)),y=184.04+(u-.5)*1.71+
        (v-.5)*ht*pow(Math.max(0,sin(pi*u)),.79);
      return [x,y,face(x,y)+z];
    };
    // Broad black cosmetic wedges and the polished inner eyelid.
    for(const [b,w,h,z] of [[ochre,14.1,6.77,.27],[light,13.68,6.38,.54],[black,13.3,5.67,.85],[ivory,10.71,3.72,1.34]]) {
      sheet(b,18,4,(u,v)=>eye(.004+.992*u,v,w,h,z+.54*sin(pi*u)*sin(pi*v)),
        (u,v)=>.81+.23*sin(v*pi));
    }
    sheet(black,10,2,(u,v)=>{
      const x=s*(12+7.4*u),y=183.68+u*2.07+v*(2.72-1.67*u);
      return [x,y,face(x,y)+.99];
    });
    // Set iris, pupil and small light-catching chip of shell.
    const xIris=s*8.36;
    for(const [b,r,d] of [[black,2.49,1.99],[green,2.03,2.16],[black,1.42,2.47]]) {
      const pupil=(u,v)=>{
        const x=xIris+r*sin(u*tau)*v,y=184.22+clamp(r*cos(u*tau)*v,-2.19,1.36);
        return [x,y,face(x,y)+d+.16*(1-v)];
      };
      circle(b,18,u=>pupil(u,1),pupil(0,0));
    }
    orb(ivory,xIris-.55,184.82,face(xIris-.55,184.82)+2.69,.4,.39,.2,8,4);
    for (const [b,margin,d] of [[ochre,.37,.34],[night,0,.66]]) {
      sheet(b,18,3,(u,v)=>{
        const x=s*(2.1+17.25*u);
        const y=187.88+3.19*sin(pi*.87*u)-.68*u + (v-.5)*(2.24-1.06*u+.41*sin(tau*u)+margin);
        return [x,y,face(x,y)+d+.38*sin(v*pi)];
      });
    }
    sheet(umber,12,2,(u,v)=>{
      const x=s*(1.22+2.88*u),y=174.63+.44*sin(u*pi)+.07*u+.6*v*sin(u*pi);
      return [x,y,face(x,y)+.25];
    });
  }
  const smile=x=>169.14+.12*(x/7)**2-.28*bell(x,0,1.55);
  for(const [b,k] of [[lip,1],[lip,-1]]) {
    sheet(b,28,5,(u,v)=>{
      const x=(u-.5)*14.45,R=pow(Math.max(sin(pi*u),.0001),.66);
      const h=k>0?1.45+.73*bell(abs(x),2.03,1.46):2.18;
      const y=smile(x)+k*h*R*v;
      return [x,y,face(x,y)+.13+R*(1.58*(1-v)+1.12*sin(pi*v))];
    },(u,v)=>k>0?.72+.21*v:.98+.29*sin(v*pi));
  }
  sheet(umber,28,1,(u,v)=>{
    const x=(u-.5)*14.48,y=smile(x)+(v-.5)*(.21+.41*sin(pi*u));
    return [x,y,face(x,y)+.24+1.84*pow(Math.max(sin(pi*u),0),.64)];
  });
  turn(light,[[158.1,4.42,36,3.61],[159.25,5.15,36,4.16],[161,4.49,35.4,3.93]],20);
  turn(night,[[140.8,5.3,36.65,4.05],[142,5.7,36.9,4.23],[149,4.9,36.5,3.7],[159,4.23,36,3.56]],20);
  for(let i=0;i<6;i++) {
    const y=143.3+i*2.46;
    for(const s of sides) sheet(i%2===0?gold:aqua,8,2,(u,v)=>{
      const t=u*1.73;
      return [s*(5.91-.217*i)*sin(t), y+1.8*u+v*1.19,36.9-.13*i+(4.31-.11*i)*cos(t)];
    });
  }
  turn(light,[[139.5,4.4,37,3.6],[140.22,5.6,37,4.31],[141.5,5.76,36.89,4.42],[142.2,5.55,36.9,4.1]],20);
  // Solar uraeus. The lifted hood casts a shadow down the diadem.
  gem(0,214.72,31.55,8.79,8.52,red,1,-.77);
  turn(gold,[[195.5,2.55,39.7,2],[199.8,3.23,39.5,3.1],[205,6.35,38.7,3.7],
    [209,6.63,38.7,3.66],[211.9,5.05,39.4,3],[213.15,2.51,40.4,2.05]],20);
  for(const s of sides) {
    cut(blue,[[s*2.31,201.3],[s*5.53,206],[s*5.45,209.35],[s*3.02,211.22],[s*2.1,206]],
      x=>43.1-.405*abs(x),.47);
  }
  turn(light,[[195.28,1.41,41.12,1.77],[199,1.82,41.72,1.99],[204,2.1,42.23,1.97],
    [209,2.6,43,2.17],[211.64,2.62,43.54,2.26]],16);
  for(let i=0;i<5;i++) {
    const a=196.35+2.63*i;
    turn(i%2?aqua:blue,[[a,1.72+.22*i,41.35+.35*i,2.02+.08*i],[a+1.12,1.8+.22*i,41.51+.35*i,2.02+.08*i]],12);
  }
  orb(gold,0,211.8,44.55,3.7,3.35,4.6,16,7);
  orb(light,0,211.38,47.87,2.95,1.8,2,14,6);
  for(const s of sides) orb(red,s*2.48,212.92,47,1,.87,.85,10,5);

  // Interlaced forearms follow distinct paths in depth. The left-hand crook
  // continues below its gauntlet, while the threshing flail has a short grip.
  for(const s of sides) {
    const high=s===-1, z=high?47.75:38.75;
    const path=high?
      [[34,119,18],[34,109,23],[29.5,106.9,31],[18.5,112,43.6],[2,120.75,50],[-10,127.7,50.14],[-21.8,134.3,z]]:
      [[-34,119,18],[-34,109,22],[-29.5,106.9,25.4],[-18.5,112,28.2],[-2,120.75,30.2],[10,127.7,34.2],[21.8,134.3,z]];
    orb(gold,-35*s,123,19,9.2,19,8,16,8,.28*s,.76);
    sweep(sun,path,t=>9.8+.87*sin(pi*t)-3.4*t**2,18,25,.85,
      (u,t)=>.88+.12*sin(pi*u)+.06*sin(t*4*pi)-.13*bell(t,.65,.04)-.13*bell(t,.36,.045));
    const curve=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    for(const [a,b,m,r] of [[.351,.382,light,10.81],[.385,.409,blue,10.65],[.413,.434,light,10.75],
      [.644,.905,night,9.33],[.65,.687,light,10.03],[.697,.723,aqua,9.54],[.731,.749,light,9.69],
      [.755,.823,blue,9.5],[.83,.866,light,9.93],[.873,.9,ochre,8.62]]) {
      const points=Array.from({length:4},(_,k)=>curve.getPoint(lerp(a,b,k/3)).toArray());
      sweep(m,points,r,16,b-a>.07?5:2,.88);
    }
    const jewel=curve.getPoint(.786);
    gem(jewel.x,jewel.y,jewel.z+8.32,3.34,3.22,red);
    const grip=(x,y,d=0)=>[s*(22+.947*x+.322*y),135-.322*x+.947*y,z+d];
    const pole=(a,b,r,m)=>sweep(m,[grip(0,a),grip(0,b)],r,12,1);
    const base=high?-32:-12;
    pole(base,26,2.33,night);
    for(let k=base;k<25;k+=5.8) pole(k,k+2.78,2.47,gold);
    for(const h of [base,base+2.3,9.8,23.8]) pole(h,h+1.45,2.87,light);
    orb(aqua,...grip(0,base),2.76,3.2,2.67,12,6,-s*.32);
    // Palm, knuckles and the opposing thumb are modelled around the shaft.
    orb(gold,...grip(-2.28,0,-1),8.44,8.57,6.34,18,9,-s*.33);
    for(let i=0;i<4;i++) {
      const y=5.73-i*3.85,R=2.19-.055*i;
      const p=[[.55,y,-3.37],[3.84,y,-2.6],[5.23,y,.31],[4.55,y,3.44],[1.17,y,4.99],[-2.37+.3*i,y-.36,4.77],[-4.25+.5*i,y-.53,3.98]];
      sweep(sun,p.map(v=>grip(...v)),t=>R*(1-.47*pow(t,12)),10,11,.97,.99-.041*i);
      orb(sun,...grip(-3.52+.45*i,y-.36,4.41),1.68,R*.94,1.68,10,5,-s*.32);
    }
    sweep(sun,[[-6.5,1.6,1.35],[-5.47,5,3.96],[-2.41,5.48,6.65],[.53,3.7,7.52],[1.38,1.81,7.1]].map(p=>grip(...p)),
      t=>3.58-1.63*t,12,11,.9);
    orb(sun,...grip(1.27,1.97,7.14),2.06,2.13,1.78,10,6);
    orb(gold,...grip(.93,2.54,8.62),1.31,1.54,.51,10,4,.42*s);
    if(high) {
      const crook=[[0,24],[.1,27],[2.42,32.65],[7.83,35.81],[14.46,35.08],[19,30.28],[19.41,24.6],[18,21.16]].map(p=>grip(...p));
      sweep(gold,crook,t=>2.59+.43*sin(pi*t),14,25);
      const bend=new THREE.CatmullRomCurve3(crook.map(p=>V(...p)));
      for(let i=0;i<6;i++) {
        const t=.057+i*.163;
        const pts=[t,t+.035,t+.077].map(f=>bend.getPoint(f).toArray());
        sweep(blue,pts,2.67+.43*sin(pi*(t+.03)),14,4);
      }
      orb(light,...crook[7],3.03,3.06,3.1);
      gem(crook[7][0],crook[7][1],z+2.73,1.31,1.32,red);
    } else {
      const cap=grip(0,26);
      orb(ochre,...cap,4.87,4.87,4.34,16,7);
      gem(cap[0],cap[1],z+3.4,3.68,3.71,red);
      for(let k=0;k<3;k++) {
        const x=36.8+6.4*k,y=124.5+2.65*k;
        const line=[cap,[32+3.3*k,154+k*1.68,z-.15],[x-1.66,146.4+k*2.42,z-1],[x,y+4.8,z-1.8]];
        const arc=new THREE.CatmullRomCurve3(line.map(p=>V(...p)));
        sweep(gold,line,1.54,9,14);
        for(let i=0;i<5;i++) {
          const t=.24+i*.151;
          const p=[t,t+.04,t+.084].map(f=>arc.getPoint(f).toArray());
          sweep(i%2===0?blue:aqua,p,1.73,9,2);
        }
        orb(light,x,y+4.53,z-1.83,2.19,2.07,2.19,10,5);
        orb(gold,x+.26,y,z-1.9,2.39,4.44,2.21,12,6,.09);
        gem(x+.26,y,z+.07,1.48,2.47,blue);
      }
    }
  }

  // Recessed panels with a raised gilt border on the shroud and the lid reverse.
  function panel(sign,y0,y1,w0,w1,F,b,h=1) {
    const at=(u,v,d)=>{
      const x=(2*u-1)*lerp(w0,w1,v);
      const y=lerp(y0,y1,v);
      return [x,y,F(x,y)+sign*d];
    };
    sheet(b,12,17,(u,v)=>at(u,v,h),(u,v)=>.7+.31*sin(pi*u)+.075*cos(2*pi*v));
    for(const f of [0,1]) {
      sweep(light,Array.from({length:11},(_,i)=>at(f,i/10,h)),.7,7,15);
      sweep(gold,Array.from({length:9},(_,i)=>at(i/8,f,h)),.74,7,8);
    }
  }
  panel(1,29.4,70.6,8.45,10.1,front,night,1.2);
  panel(-1,30.7,61.15,17.5,20.5,rear,blue,.46);
  panel(-1,69.9,146.1,23.2,33.3,rear,night,.52);
  panel(-1,70.2,145.65,10.2,12.5,rear,blue,.83);

  // The imperishable life sign is cast in relief, with an open teardrop loop.
  function ankh(y,scale,F,sign) {
    const at=(x,h,d)=>[x*scale,y+h*scale,F(x*scale,y+h*scale)+d*sign];
    const loop=Array.from({length:25},(_,k)=>{
      const t=tau*k/24;
      return at(4.26*sin(t)*(1+.27*cos(t)),6.37*(1+cos(t)),2.13);
    });
    sweep(light,loop,1.29*scale,8,24,.78);
    const g=(x,y)=>F(x,y)+1.42*sign;
    for(const p of [[[-7,1.7],[7,1.7],[7.67,-2.3],[0,-1.64],[-7.67,-2.3]],
      [[-1.35,0],[1.35,0],[2.47,-13.8],[-2.47,-13.8]]]) {
      cut(gold,p.map(([x,v])=>[x*scale,y+v*scale]),g,1.34,.22,sign);
    }
    gem(0,y,F(0,y)+sign*2.9,1.86*scale,1.86*scale,aqua,sign);
  }
  ankh(47.5,1,front,1);
  ankh(100,1.26,rear,-1);
  for(const s of sides) {
    for(const [y,w,h] of [[26.5,1.85,1.65],[65.18,1.8,1.78]]) {
      for(let i=0;i<4;i++) {
        const x=s*(i+.5)*(y<30?5.21:5.72);
        if(y>30 && i<2) continue;
        cut(i%2===0?light:aqua,diamond(x,y,w,h),(x,y)=>front(x,y)+.59,.4);
      }
    }
    const x=s*15.52;
    cut(ochre,diamond(x,46.4,4.65,13.54),front,.36,.07);
    cut(light,diamond(x,46.4,4.08,12.68),(x,y)=>front(x,y)+.37,.55,.17);
    cut(blue,diamond(x,46.4,2.8,9.88),(x,y)=>front(x,y)+.88,.43,.23);
    cut(aqua,diamond(x,46.4,1.86,6.48),(x,y)=>front(x,y)+1.34,.89,.15);
  }
  // A scarab, holding the sun on its daily passage. Swept rows of individual
  // faience feathers are set in gold sockets rather than painted on the apron.
  for(const s of sides) {
    const wing=(u,v)=>{
      const x=lerp(8.7+22.62*u,5.1+26.53*u,v);
      const y=lerp(71.8+20.84*u**1.76,94.55+8.24*u**2.11,v);
      return [s*x,y];
    };
    sheet(gold,18,4,(u,v)=>{
      const [x,y]=wing(u,v);
      return [x,y,front(x,y)+1.11+.82*sin(pi*v)];
    });
    const wingZ=(x,y)=>front(x,y)+1.78;
    for(let i=0;i<7;i++) {
      const a=(i+.085)/7,c=(i+.5)/7,b=(i+.915)/7;
      const shape=[wing(a,.59),wing(b,.59),wing(b,.14),wing(c,.028),wing(a,.14)];
      cut(i%2?blue:night,shape,wingZ,.76,.135);
      cut(i%2?aqua:blue,[wing(a+.024,.48),wing(b-.024,.48),wing(c,.104)],
        (x,y)=>wingZ(x,y)+.76,.29,.12);
    }
    for(let i=0;i<9;i++) {
      const a=(i+.054)/9,b=(i+.944)/9;
      cut(i%3===2?green:aqua,[wing(a,.687),wing(a,.938),wing(b,.938),wing(b,.687)],wingZ,.71,.16);
    }
    for(const v of [0,.648,.986]) {
      const path=Array.from({length:11},(_,i)=>{
        const [x,y]=wing(i/10,v);return [x,y,front(x,y)+1.78];
      });
      sweep(light,path,v===.986?.99:.65,7,12);
    }
    for(const points of [[[5,94],[8.7,96.5],[9.56,101.4],[6,105]],
      [[7,87],[11,85.6],[12.7,89.9]],[[5.5,81],[8,78.46],[9.17,74],[6.1,72.68]]]) {
      sweep(ochre,points.map(([x,y])=>[s*x,y,front(x,y)+3.62]),1.36,7,8);
      sweep(light,points.map(([x,y])=>[s*x,y,front(x,y)+4.42]),.84,7,8);
    }
  }
  gem(0,101.84,front(0,101.84)+2.25,6.14,6.1,red);
  orb(ochre,0,86.57,24.41,8.49,11.86,4.23,20,9);
  orb(gold,0,86.55,25.63,8.06,11.3,4.69,22,10);
  orb(blue,0,91.87,28.66,6.48,4.24,3.52,16,7);
  for(const s of sides) {
    orb(green,s*3.48,83.45,28.67,3.61,7.2,2.34,16,7,-s*.16);
    orb(aqua,s*3.44,83.62,29.47,3.04,6.63,2.31,16,7,-s*.16);
    sweep(light,[[s*.54,89,31.4],[s*4.41,89.07,31.26],[s*7.43,87.65,29.4]],.72,7,6);
  }
  sweep(light,[[0,76.42,29.35],[0,82.75,31.55],[0,88.66,31.65]],.62,7,7);
  gem(0,92.06,32,2.63,2.24,opal);

  function lotus(F,sign,y,scale) {
    const origin=(x,y)=>F(x,y)+sign*1.14;
    for(const [i,m] of [[3,blue],[-3,blue],[2,aqua],[-2,aqua],[1,blue],[-1,blue],[0,red]]) {
      const a=i*.353;
      const petal=(x,h)=>[scale*(x*cos(a)+h*sin(a)), y+scale*(h*cos(a)-x*sin(a))];
      const h=14-abs(i)*1.12;
      cut(light,[petal(0,.31),petal(-2.15,7.82),petal(0,h),petal(2.15,7.82)],origin,.65,.12,sign);
      cut(m,[petal(0,2.67),petal(-1.47,7.64),petal(0,h-.96),petal(1.47,7.64)],
        (x,y)=>origin(x,y)+sign*.62,.59,.11,sign);
    }
    gem(0,y+1.19*scale,F(0,y)+sign*2.32,2.31*scale,1.85*scale,aqua,sign);
  }
  lotus(rear,-1,35.15,1.65);
  lotus(front,1,4.6,.68);
  // Low relief on the slope of the toe follows the changing pitch of the lid.
  const toe=(x,y)=>front(x,y)+.66;
  for(const s of sides) {
    const profile=[14.84,15.21,16.6,18.3,19.68,20.94,21.86,22.35];
    for(let i=0;i<5;i++) {
      sheet(i%2?ochre:light,2,profile.length-1,(u,v)=>{
        const y=profile[Math.round(v*(profile.length-1))];
        const x=s*(3.12+i*3.88+(u-.5)*1.15)*(1.09-.27*v);
        return [x,y,toe(x,y)+.37*sin(pi*u)];
      },(u,v)=>.73+.27*sin(pi*u));
    }
    const rim=profile.map((y,i)=>{
      const x=s*(21.76-.32*i);
      return [x,y,front(x,y)+.31];
    });
    sweep(light,rim,.79,7,13);
  }
  for(const [b,w] of [[gold,2.42],[green,1.68]]) {
    const profile=[14.78,15.1,16.6,18.3,19.54,20.35,21,22.54];
    sheet(b,4,7,(u,v)=>{
      const x=(2*u-1)*w,y=profile[Math.round(v*7)];
      return [x,y,toe(x,y)+.48*sin(pi*u)+(b===green?.15:0)];
    });
  }
  for(const s of sides) {
    for(let i=0;i<4;i++) {
      const x=s*(10.13+4.05*i);
      cut(i%2?blue:green,diamond(x,8.31,1.77,3.13),front,.68,.13);
      const heel=s*(2.68+5.37*i);
      cut(i%2?blue:green,diamond(heel,8.31,2.38,3.13),rear,.68,.13,-1);
    }
  }
  gem(0,129.3,rear(0,129.3)-1.36,9.76,9.76,red,-1);
  for(const s of sides) {
    for(let j=0;j<6;j++) {
      const y=126.8-j*8.74;
      const a=12.44-j*.35,b=27.06-j*1.15;
      const p=[[a,y],[a,y+7.7],[b,y+15],[b-.78,y+7.32]].map(([x,y])=>[s*x,y]);
      cut(gold,p,(x,y)=>rear(x,y)-.62,.86,.12,-1);
      cut(j%2?green:aqua,p.map(([x,y])=>[lerp(x,s*(a+b)/2,.22),lerp(y,p[0][1]+7,.25)]),
        (x,y)=>rear(x,y)-1.52,.46,.1,-1);
    }
    const edge=Array.from({length:13},(_,k)=>fall(s,0,149+k*3.89,.55));
    if(s===1) sweep(light,edge,1.95,9,14);
  }
  // Reinforced underside with inlaid runners and a recessed lapis panel.
  sheet(night,2,2,(u,v)=>[44*u-22,-.13,39*v-14]);
  for(const x of [-20,-14,14,20]) {
    sheet(ochre,2,1,(u,v)=>[x+(u-.5)*3.3,u===.5?-.94:-.16,39*v-14]);
  }
  sheet(gold,1,1,(u,v)=>[u*19-9.5,-.29,v*26-6]);
  for(const b of batches) {
    if(!b.p.length) continue;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geometry.setIndex(b.index);
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,b.material);
    mesh.name=b.material.name;
    root.add(mesh);
  }
  return root;
}
