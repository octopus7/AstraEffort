import * as T from 'three';

// Field shade, metres. X follows the ridge, with the open eave on +Z.
export const view = [.63, .67, 1];

export function createProp() {
  const root = new T.Group();
  root.name = 'Scalloped woodland net shelter';
  const { PI, abs, sin, cos, floor, min, max } = Math;
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const up = V(0,1,0), right = V(1,0,0);
  const shift = (a,b,s) => a.clone().addScaledVector(b,s);
  const lift = (p,y) => shift(p,up,y);
  const lerp = (a,b,t) => a.clone().lerp(b,t);
  const cross = (a,b) => new T.Vector3().crossVectors(a,b);
  const delta = (a,b) => b.clone().sub(a);
  const unit = (a,b) => delta(a,b).normalize();
  const clamp = (x,lim) => max(-lim,min(x,lim));
  function dice(i,j,k=0) {
    let s = Math.imul(i+104,73856093)^Math.imul(j+71,19349663)^Math.imul(k+3,83492791);
    s = Math.imul(s^(s>>>16),0x7feb352d);
    s = Math.imul(s^(s>>>15),0x846ca68b);
    return ((s^(s>>>16))>>>0)/4294967296;
  }

  function finish(name,color,roughness=.86,metalness=0,both=false) {
    const m = new T.MeshStandardMaterial({color,roughness,metalness,side:both?T.DoubleSide:T.FrontSide});
    m.name = name;
    return m;
  }
  const fabric = [
    ['Thicket',0x303c33], ['Pine',0x44553e], ['Fern',0x69794c],
    ['Faded leaf',0x8d8c58], ['Umber',0x644c39], ['Straw',0xb19363]
  ].map(([name,color])=>finish(name+' ripstop',color,.94,0,true));
  const dark = finish('Blackened hardware',0x293236,.56,.53);
  const steel = finish('Exposed steel',0x829094,.4,.7);
  const paint = finish('Sage enamel',0x71795b,.6,.35);
  const boot = finish('Rubber boots',0x242a29);
  const tie = finish('Edge braid',0x383e2f,.96,0,true);
  const strap = finish('Woven binding',0x918861,.94,0,true);
  const cord = finish('Waxed guy line',0x968362,.96);
  const amber = finish('Tangerine tabs',0xe38332,.75,0,true);
  const ivory = finish('Pale bands',0xe5d8b9);

  // Batch by part and finish. Hard facets keep the curled cut-outs readable.
  const batches = new Map();
  let part;
  const uv0 = [[0,0],[1,0],[1,1],[0,1]];
  function tri(m,a,b,c,A=uv0[0],B=uv0[1],C=uv0[2]) {
    const name = part+' / '+m.name;
    let data = batches.get(name);
    if (!data) batches.set(name,data={m,pos:[],uv:[]});
    data.pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    data.uv.push(...A,...B,...C);
  }
  function quad(m,a,b,c,d) {
    tri(m,a,b,c);
    tri(m,a,c,d,uv0[0],uv0[2],uv0[3]);
  }
  function rod(m,a,b,r,r2=r,n=8,caps=true) {
    const w=unit(a,b), u=cross(w,abs(w.y)>.98?right:up).normalize(), v=cross(w,u);
    const lo=[],hi=[];
    for(let i=0;i<n;i++) {
      const t=(i+.5)*PI*2/n;
      const radial=shift(u.clone().multiplyScalar(cos(t)),v,sin(t));
      const p=shift(a,radial,r);
      if(a.y===0) p.y=0;
      lo.push(p); hi.push(shift(b,radial,r2));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad(m,lo[i],lo[j],hi[j],hi[i]);
      if(caps && i>0 && j) {
        tri(m,lo[0],lo[j],lo[i]);
        tri(m,hi[0],hi[i],hi[j]);
      }
    }
  }
  function block(m,p,u,v,w) {
    const pt=(a,b,c)=>shift(shift(shift(p,u,a),v,b),w,c);
    const lo=[pt(-1,-1,-1),pt(1,-1,-1),pt(1,1,-1),pt(-1,1,-1)];
    const hi=[pt(-1,-1,1),pt(1,-1,1),pt(1,1,1),pt(-1,1,1)];
    quad(m,...hi); quad(m,lo[3],lo[2],lo[1],lo[0]);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(m,lo[i],lo[j],hi[j],hi[i]);
    }
  }

  // The backing net hangs from six sockets. The outer rows fold down
  // past the support lines, with deeper valances on the sheltered side.
  const X=12, Z=10;
  function sheet(i,j) {
    const u=clamp(i,X)/X, v=clamp(j,Z)/Z, t=abs(v);
    const fx=1-u*u, fz=sin(PI*t);
    const ox=i-u*X, oz=j-v*Z;
    const dx=abs(ox), dz=abs(oz);
    const ripple=sin(i*1.21+j*.45)+.55*cos(j*1.63-i*.89);
    const x = u*(2.25-.13*fz) + ox*.058 + .045*sin(j*1.62)*min(dx,1) + .033*fx*sin(.59*j+.4*i)
      + .031*fx*sin(2.1*j+.75*i);
    const z = v*(1.68-.10*fx) + oz*.062 + .043*sin(i*1.68)*min(dz,1) + .036*fz*sin(.62*i)
      + .028*fz*cos(2*i-1.3*j);
    const ridge=3.24-.105*u;
    const edge=2.325+.117*v+.062*u*v;
    const y = ridge+(edge-ridge)*t - .168*fz - (.31-.09*v)*fx
      + (.033*fx+.023*fz)*ripple + .06*fz*sin(i*.84+.32*j)
      - .19*Math.hypot(dx,dz) + .034*min(1,dx+dz)*ripple;
    return V(x,y,z);
  }
  function inside(i,j) {
    const x=i+.5,z=j+.5;
    const gx=abs(x)-X,gz=abs(z)-Z;
    const end = 3.25+1.18*sin(.82*z+1.5*Math.sign(x))+.87*cos(.49*z)+1.45*(dice(Math.sign(x),j)-.5);
    const eave = (z>0?1.96:4.79)+.67*sin(.73*x)+.72*cos(.5*x+Math.sign(z))+1.6*(dice(i,Math.sign(z),1)-.5);
    if(gx>0 && (gx>end || abs(z)<1 || abs(z)>Z-1)) return false;
    if(gz>0 && (gz>eave || abs(x)>X-1)) return false;
    return true;
  }

  // Form large interlocking pools of colour before applying individual scuffs.
  function colour(i,j) {
    const u=i+.76*sin(.94*j)+.65*(dice(i,j,9)-.5);
    const v=j+.83*cos(.85*i)+.65*(dice(i,j,7)-.5);
    const a=sin(.66*u+.35*v)+.76*cos(.57*v-.46*u)+.4*sin(.98*v-.15*u);
    const b=cos(.42*u+.77*v)+.57*sin(.33*v-.63*u)+.38*cos(1.3*u+.23*v);
    if(b>1.23) return a>.35?5:4;
    if(b<-.88) return a>.58?2:0;
    if(a<-.72) return 1;
    if(a>.79) return b>.51?5:3;
    return 2;
  }
  part='Leaf-cut camouflage';
  for(let i=-18;i<18;i++) for(let j=-18;j<15;j++) {
    if(!inside(i,j)) continue;
    const R=k=>dice(i,j,k);
    const ring=[sheet(i,j),sheet(i,j+1),sheet(i+1,j+1),sheet(i+1,j)];
    const rotate=floor(R(2)*4);
    const [a,b,c,d]=ring.slice(rotate).concat(ring.slice(0,rotate));
    const n=cross(delta(a,c),delta(b,d)).normalize();
    const P=(s,t,h=0)=>shift(lerp(lerp(a,d,s),lerp(b,c,s),t),n,h);
    const k=colour(i,j), mat=fabric[k];
    const tone=[1,2,3,2,5,3][k];
    const flap=R(3)>.72?fabric[tone]:mat;
    const r=.057+.126*R(4);
    const q=.17+.24*R(5);
    const A=P(r,q), B=P(q,1-r,.005), C=P(1-r,1-q), D=P(1-q,r,.003);
    quad(mat,a,b,B,A); quad(mat,b,c,C,B); quad(mat,c,d,D,C); quad(mat,d,a,A,D);
    // A hinged tongue curls out of each three-sided cut. Some apertures
    // are left fully open, especially on the torn fringe.
    const fringe=abs(i+.5)>X || abs(j+.5)>Z;
    if(R(6)>(fringe ? .26 : .12)) {
      const h=.025+.049*R(8), depth=.44+.49*R(10);
      const tongue=(u,v,w)=>shift(lerp(lerp(A,B,v*depth),lerp(D,C,v*depth),u),n,w*h);
      const p=tongue(.06,.7,.65), q=tongue(.32,.98,.82), s=tongue(.79,.84,1);
      const t=tongue(.90,.48,.32), bend=tongue(.51,.55,.31);
      tri(flap,A,p,bend); tri(flap,p,q,bend); tri(flap,q,s,bend);
      tri(flap,s,t,bend); tri(flap,t,D,bend); tri(flap,A,bend,D);
    }
    // Frayed hanging tape threaded into isolated edge cuts.
    if(R(12)<.61 && fringe) {
      for(let f=0;f<4;f++){
        const [di,dj]=[[-1,0],[0,1],[1,0],[0,-1]][f];
        if(inside(i+di,j+dj) || abs(i+.5)>X && !di || abs(j+.5)>Z && !dj) continue;
        const e=ring[f], g=ring[(f+1)%4];
        const from=lerp(e,g,.26), to=lerp(e,g,.61);
        const bend=V(di*.046,-.085,dj*.046);
        const h=from.clone().add(bend), l=to.clone().add(bend);
        const tip=V(.056*(R(14)-.5),-.036-.15*R(15),.053*(R(16)-.5));
        quad(mat,from,to,l,h);
        quad(fabric[tone],h,l,shift(l,tip,.62),h.clone().add(tip));
      }
    }
  }

  // Inset webbing and the heavier cords below the ridge and edges.
  part='Selvedge and sewn reinforcement';
  function binding(point,start,end,width,radius) {
    let prev;
    for(let i=start;i<=end;i++) {
      const a=lift(point(i,-width),.009), b=lift(point(i,width),.009);
      const rope=lift(point(i,0),-.03);
      if(prev) {
        quad(tie,prev.a,prev.b,b,a);
        if(radius) rod(tie,prev.rope,rope,radius,radius,5,false);
        if(i%3===0) {
          const s=lerp(prev.a,a,.43), t=lerp(prev.b,b,.43);
          quad(strap,lift(s,.004),lift(t,.004),lift(lerp(t,b,.19),.004),lift(lerp(s,a,.19),.004));
        }
      }
      prev={a,b,rope};
    }
  }
  for(const j of [-Z,0,Z]) binding((i,s)=>sheet(i,j+s),-X,X,.145,.023);
  for(const i of [-X,X]) binding((j,s)=>sheet(i+s,j),-Z,Z,.146,.021);

  for(const sx of [-1,1]) for(const sz of [-1,0,1]) {
    const p=sheet(sx*X,sz*Z), H=p.y;
    const base=V(p.x,0,p.z);
    const at=h=>lift(base,h);
    const tube=(m,y0,y1,r,r2=r,n=8)=>rod(m,at(y0),at(y1),r,r2,n);
    const id=(sx>0?'East ':'West ')+(sz===0?'ridge':sz>0?'entry':'rear');
    part=id+' mast';
    tube(boot,0,.056,.174,.168);
    tube(dark,.054,.083,.158,.142);
    tube(paint,.08,.193,.111,.080);
    tube(paint,.15,1.13,.067);
    tube(boot,.19,.266,.073);
    tube(amber,.28,.329,.068);
    tube(paint,1.1,H-.05,.053);
    tube(dark,1.045,1.18,.078);
    tube(steel,1.056,1.082,.08);
    tube(steel,1.161,1.197,.066);
    tube(ivory,1.22,1.25,.055);
    tube(dark,H-.74,H-.63,.076);
    tube(paint,H-.19,H-.027,.095);
    tube(dark,H-.085,H+.016,.101);
    tube(steel,H+.014,H+.041,.078,.056);
    tube(boot,H+.04,H+.08,.056,.029);
    const side=V(0,0,1);
    for(const h of [1.124,H-.686]){
      const eye=at(h);
      rod(dark,shift(eye,side,-.092),shift(eye,side,.093),.032,.032,6);
      rod(steel,shift(eye,side,.092),shift(eye,side,.102),.022,.022,6);
    }
    // Knee braces terminate in the load tape under the canopy.
    const targets=[[sx*(X-3),sz*Z]];
    if(!sz) targets.push([sx*X,-3],[sx*X,3]);
    for(const [i,j] of targets) {
      const a=at(H-.686), b=lift(sheet(i,j),-.055);
      rod(paint,a,b,.035,.035,6);
      rod(dark,lerp(a,b,.81),b,.048,.045,6);
      rod(steel,lerp(a,b,.77),lerp(a,b,.82),.04,.04,6);
    }
    part=id+' tension gear';
    const stake=V(sx*(sz?2.54:3.48),0,sz*2.77);
    const direction=unit(base,stake);
    const axis=shift(up,direction,.22).normalize();
    const peg=y=>shift(stake,axis,y);
    rod(dark,stake,peg(.307),.041,.047,6);
    rod(steel,peg(.295),peg(.323),.068,.064,6);
    rod(amber,peg(.215),peg(.274),.051,.051,6);
    rod(boot,peg(.055),peg(.101),.05,.05,6);
    const top=at(H-.134), anchor=peg(.172);
    const line=t=>lerp(top,anchor,t);
    const L=unit(top,anchor), lateral=cross(L,up).normalize();
    const normal=cross(lateral,L);
    rod(cord,top,anchor,.015,.015,6);
    rod(strap,top,at(H-.088),.099,.098);
    rod(dark,line(.033),line(.078),.028,.026,6);
    rod(amber,line(.05),line(.069),.029,.029,6);
    const adjust=line(.712);
    block(dark,adjust,lateral.clone().multiplyScalar(.049),L.clone().multiplyScalar(.085),normal.clone().multiplyScalar(.022));
    for(const t of [.69,.73]) rod(steel,shift(line(t),normal,-.03),shift(line(t),normal,.03),.018,.018,6);
    rod(cord,shift(adjust,lateral,.034),shift(anchor,lateral,.013),.009,.009,5);
    const tag=shift(adjust,lateral,-.033), mid=shift(lift(tag,-.098),lateral,-.053);
    const tail=shift(lift(mid,-.095),direction,-.024);
    quad(amber,tag,shift(tag,lateral,.05),shift(mid,lateral,.052),mid);
    quad(amber,mid,shift(mid,lateral,.052),shift(tail,lateral,.052),lift(tail,.018));
    // Small strap wound around the foot of the ground pin.
    rod(cord,peg(.135),peg(.188),.058,.055,6);
  }

  for(const [name,{m,pos,uv}] of batches) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,m);
    mesh.name=name;
    root.add(mesh);
  }
  return root;
}
