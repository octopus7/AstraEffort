import * as THREE from 'three';

// 부서진 목교. 6.4 m span along X, about 1.9 m clear deck width.
// Set the pile feet on the stream bed at Y = 0. Bank approaches meet Y = 1.16.
export const view=[.53,.84,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='부서진 목교';
  const {PI,sin,cos,abs,min,max,hypot}=Math, TAU=PI*2;
  let state=30299;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const vary=r=>(random()*2-1)*r;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const plus=(a,b,k=1)=>a.clone().addScaledVector(b,k);
  const diff=(a,b)=>a.clone().sub(b);
  const UP=V(0,1,0), X=V(1,0,0), Z=V(0,0,1);
  const rgb=x=>new THREE.Color(x);
  const shade=(c,a)=>c.clone().multiplyScalar(a);
  const mats=[];
  function make(name,rough,metal=0){
    const f={name,rough,metal,verts:[],rgb:[],uv:[]};
    mats.push(f);
    return f;
  }
  const oak=make('Hewn oak, rubbed edges and exposed heartwood',.82);
  const bark=make('Tide-stained chestnut piles',.89);
  const cord=make('Worn hemp and unravelled rope ends',.86);
  const metal=make('Dark oxide and worn nail heads',.5,.46);
  const iron=rgb(0x404448),rust=rgb(0x72432c),tin=rgb(0x949289);
  const straw=rgb(0xc99154), fresh=rgb(0xd6a161);
  function tri(m,a,b,c,ca,cb=ca,cc=ca){
    const u=diff(b,a),v=diff(c,a),span=u.length(),area=u.clone().cross(v).length();
    if(area<1e-9) return;
    m.verts.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    for(const l of [ca,cb,cc])m.rgb.push(l.r,l.g,l.b);
    m.uv.push(0,0,span,0,u.dot(v)/span,area/span);
  }
  function quad(m,a,b,c,d,p,q=p,r=q,s=p){
    tri(m,a,b,c,p,q,r); tri(m,a,c,d,p,r,s);
  }
  function washer(at,axis,r=.027,empty=false){
    const u=axis.clone().cross(abs(axis.z)>.87?X:Z).normalize(), w=u.clone().cross(axis);
    const ring=(i,rho,y)=>plus(plus(plus(at,u,r*rho*cos(i*PI/4)),w,r*rho*sin(i*PI/4)),axis,r*y);
    for(let i=0;i<8;i++){
      const p=ring(i,1.37,.024), q=ring(i+1,1.37,.024), a=ring(i,.83,.21), b=ring(i+1,.83,.21);
      if(empty) tri(metal,p,at,q,rgb(0x413128));
      else {
        quad(metal,p,a,b,q,rust,iron);
        tri(metal,a,ring(0,0,.43),b,i%2?iron:shade(tin,.37));
      }
    }
  }
  // A beam is cut from a polygonal blank. The cap bevel follows checks,
  // chipped corners and even the individual teeth of a snapped board.
  function beam(a,b,width,thickness,color,options={}){
    const {fracture=0,back=0,plank=false,braces=false,roll=0,bolts=[],flat=UP}=options;
    const u=diff(b,a).normalize(),w=u.clone().cross(flat).normalize().applyAxisAngle(u,roll),v=w.clone().cross(u);
    const L=diff(b,a).length(),W=width*.5,H=thickness*.5;
    const p=(x,y,z)=>plus(plus(plus(a,u,x),v,y),w,z);
    const B=min(.017,H*.29,W*.19);
    const P=[ [.018,-W+.005],[L*.21,-W+vary(.01)],[L*.39,-W+.001],[L*.71,-W+vary(.008)],[L-.03,-W] ];
    if(fracture) {
      P.push([L+fracture*.05,-W*.91],[L-fracture*.41,-W*.75],[L+fracture*.78,-W*.62],
        [L-fracture*.21,-W*.23],[L+fracture*.26,-W*.09],[L-fracture*.62,W*.07],
        [L+fracture*.08,W*.19],[L+fracture*.5,W*.66],[L-fracture*.28,W*.81],[L,W*.96]);
    } else {
      const chip=.027+random()*.038;
      P.push([L,-W+chip*.6],[L,W*.18],[L-.041,W*.22],[L-.002,W*.29],[L-.004,W-chip*.47]);
    }
    P.push([L-.022,W],[L*.73,W+vary(.006)],[L*.47,W-.005],[L*.17,W+vary(.007)],[.022,W]);
    if(back) P.push([.012,W*.8],[-back*.72,W*.37],[back*.39,W*.23],[-back*.22,-W*.45],[back*.14,-W*.65]);
    else P.push([.002,W-.028],[.003,-W*.08],[.022+random()*.05,-W*.18],[0,-W*.23],[0,-W+.028]);
    const inset=P.map(([x,z],i)=>{
      const [ax,az]=P[(i+P.length-1)%P.length], [bx,bz]=P[(i+1)%P.length];
      const da=hypot(x-ax,z-az),db=hypot(bx-x,bz-z);
      const xx=(az-z)/da+(z-bz)/db, zz=(x-ax)/da+(bx-x)/db;
      const k=min(B,da*.25,db*.25)/max(.67,hypot(xx,zz)*.78);
      return [x+k*xx,z+k*zz];
    });
    const ring=(poly,y)=>poly.map(([x,z])=>p(x,y,z));
    const face=ring(inset,H),top=ring(P,H-B),low=ring(P,-H+B),bot=ring(inset,-H);
    const indices=THREE.ShapeUtils.triangulateShape(inset.map(([x,z])=>new THREE.Vector2(x,z)),[]);
    const grain=random()*TAU;
    const value=([x,z])=>{
      const c=shade(color,.87+.14*sin(x*3.2+z*8+grain)+.12*cos(8*z+x*13));
      const damp=plank?max(0,1-min(x,L-x)/.34)*max(0,.18+.56*sin(grain+21*z)):0;
      return c.lerp(rgb(0x656035),damp);
    };
    const colors=inset.map(value);
    for(const [i,j,k] of indices){
      tri(oak,face[k],face[j],face[i],colors[k],colors[j],colors[i]);
      tri(oak,bot[i],bot[j],bot[k],shade(color,.45));
    }
    for(let i=0;i<P.length;i++){
      const j=(i+1)%P.length;
      const broken=(fracture && i>=4 && i<=14) || (back && i>=P.length-6);
      const end=(P[i][0]<.09 && P[j][0]<.1)||(P[i][0]>L-.096 && P[j][0]>L-.1);
      const col=broken ? fresh : (end ? color.clone().lerp(fresh,.16) : color);
      const hi=shade(col,1.05+random()*.13), dark=shade(col,.53);
      quad(oak,bot[i],low[i],low[j],bot[j],dark);
      quad(oak,low[i],top[i],top[j],low[j],dark,shade(col,.84));
      quad(oak,top[i],face[i],face[j],top[j],shade(col,.89),hi);
    }
    // Wane and annual rings are tapered patches. They follow the grain
    // instead of stretching a single wood texture over unrelated faces.
    const stain=(local,length,z,thick,amp,c)=>{
      const q=(a,b)=>p(local+a*length,H+.0015,z+amp*sin(PI*a)+b*thick);
      const a=q(0,0), b=q(.48,1), k=q(.47,-.63), e=q(1,0);
      tri(oak,a,b,k,c); tri(oak,k,b,e,c);
    };
    if(!braces){
      for(let i=0;i<(plank?11:6);i++){
        const l=L*(.073+.34*random()), x=.056+random()*(L-l-.12);
        if(x+l>L-fracture*.62 || x<back*.5) continue;
        const z=vary(W*.7);
        stain(x,l,z,.003+random()*.005,vary(.012),shade(color,i%3?.58:1.22));
      }
      for(const s of [-1,1]){
        for(let k=0; k<(plank?2:6);k++){
          const x=(.11+random()*.44)*L,end=min(x+L*(.21+.24*random()),L-fracture*.66-.05);
          const y=vary(.42*H);
          const A=p(x,y,s*(W+.005)),B=p((x+end)*.5,y+.008,s*(W+.005)),D=p(end,y-.004,s*(W+.005));
          if(s>0)tri(oak,A,D,B,shade(color,.29));
          else tri(oak,A,B,D,shade(color,.31));
        }
      }
    }
    if(plank && random()>.35){
      const x=L*(.35+.26*random()),z=vary(W*.46), loop=(a,r)=>p(x+r*.104*cos(a),H+.003,z+r*.024*sin(a)*(1+.22*cos(a)));
      for(let i=0;i<10;i++) {
        const s=TAU*i/10,t=TAU*(i+1)/10;
        const c=shade(color,i<5?.42:.72);
        quad(oak,loop(s,1),loop(s,.75),loop(t,.75),loop(t,1),c);
        tri(oak,loop(s,.54),loop(s,0),loop(t,.54),shade(color,.38));
      }
    }
    for(const x of bolts) washer(p(x,H+.002,vary(.026)),v,plank?.026:.041,random()<.08);
    if(fracture){
      for(const f of [-.58,.01,.38]){
        const x=L-fracture*.72,z=W*f;
        const tip=p(L+fracture*(.245+random()*.48),H+fracture*(.17+random()*.48),z+vary(.029));
        const q=[p(x,0,z-.016),p(x,H+.012,z-.016),p(x,H+.019,z+.018),p(x,.005,z+.014)];
        for(let i=0;i<4;i++)tri(oak,q[i],q[(i+1)%4],tip,shade(fresh,.63+i*.1));
      }
    }
  }
  function rope(path,r,ref,base,closed=false,twist=0){
    const sides=7, n=path.length;
    const rings=path.map((q,i)=>{
      const dir=diff(path[min(n-1,i+1)],path[max(0,i-1)]).normalize();
      const u=dir.clone().cross(ref).normalize();
      const w=dir.clone().cross(u);
      return Array.from({length:sides},(_,j)=>{
        const a=j*TAU/sides+twist*i;
        return plus(plus(q,u,r*cos(a)),w,r*sin(a));
      });
    });
    for(let i=0;i<n-1;i++)for(let j=0;j<sides;j++){
      const k=(j+1)%sides;
      const color=shade(base,.76+.22*sin(j*2.65+i*.61)+.1*cos(i*1.57));
      quad(cord,rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j],color);
      if(!i)tri(cord,path[0],rings[0][k],rings[0][j],color);
      if(i===n-2)tri(cord,path[n-1],rings[n-1][j],rings[n-1][k],color);
    }
  }
  const points=(count,f)=>Array.from({length:count+1},(_,i)=>f(i/count));
  const deck=(l)=>1.159+.095*sin((3.2-l)*.88);
  const posts=[];
  function pile(side,edge,inner) {
    const x=(inner?1.37:2.878)*side,z=1.036*edge;
    const h=(inner?2.19:2.10)+vary(.081);
    const slant=(inner?-.042:.025)*side+vary(.028),lean=edge*(.02+random()*.031);
    const at=y=>V(x+slant*y/h,y,z+lean*y/h);
    const n=11,R=(inner?.138:.129)+vary(.009),phase=random()*1.13;
    const center=at(0);
    const foot=rgb(0x434638),base=rgb(0x805136);
    const logRows=[[0,1.1,0x353c38],[.18,1.08,0x465538],[.39,1.05,0x696439],[.68,1.03,0x71452e],
      [1.05,1.01,0x59311f],[1.55,.979,0x8a5638],[h-.054,.961,0x845334],[h,.79,0xb4814b]];
    const jitter=Array.from({length:n},()=>[vary(.056),vary(.021),vary(.132)]);
    const log=(i,j)=>{
      const [y,scale]=logRows[j],a=i*TAU/n+phase, [d,dy]=jitter[i%n];
      const p=at(y);
      p.x+=R*(scale+d)*cos(a);
      p.z+=R*(scale+d)*sin(a);
      if(j>0)p.y+=dy*(j>5?.63:1);
      return p;
    };
    for(let i=0;i<n;i++){
      for(let j=0;j<logRows.length-1;j++){
        const k=.91+jitter[i][2];
        quad(bark,log(i,j),log(i,j+1),log(i+1,j+1),log(i+1,j),shade(rgb(logRows[j][2]),k),shade(rgb(logRows[j+1][2]),k));
      }
      tri(bark,center,log(i,0),log(i+1,0),foot);
      const top=at(h+.003);
      const sawn=(q,r)=>top.clone().lerp(log(q,7),r);
      for(const [a,b,c] of [[0,.34,0x95603a],[.34,.43,0x7d4a2c],[.43,.65,0xb87a48],[.65,.72,0x8a5931],[.72,1,0xc98b57]]){
        quad(bark,sawn(i,b),sawn(i,a),sawn(i+1,a),sawn(i+1,b),rgb(c));
      }
      if(i%2===1){
        const q=(y,k)=>log(i,y).lerp(log(i+1,y),k);
        const lift=(a,j)=>plus(a,diff(a,at(logRows[j][0])).normalize(),.0018);
        tri(bark,lift(q(3,.62),3),lift(q(5,.39),5),lift(q(5,.59),5),shade(base,.41));
        tri(bark,lift(q(5,.39),5),lift(q(6,.58),6),lift(q(5,.59),5),shade(base,.45));
      }
    }
    const around=(a,y,r)=>plus(at(y),V(cos(a),0,sin(a)),r);
    // A narrow riveted iron ferrule holds each checked pile together.
    const band=deck(abs(x))-.247,rad=R*1.085;
    const hoop=[[band-.065,.96],[band-.049,1],[band+.051,1],[band+.061,.96]];
    for(let i=0;i<12;i++){
      for(let j=0;j<3;j++){
        const p=(k,l)=>around(TAU*k/12,hoop[l][0],rad*hoop[l][1]);
        quad(metal,p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),j===1?iron:shade(tin,.39));
      }
    }
    washer(around(edge*PI*.5,band,rad),V(0,0,edge),.033);
    const rail=h-.21;
    const coil=points(37,t=>around(phase+TAU*3.22*t,rail-.073+.155*t,R*1.101));
    rope(coil,.026,UP,straw);
    const low=points(19,t=>around(-phase+TAU*1.83*t,1.261+.086*t,R*1.111));
    rope(low,.023,UP,rgb(0x9a673e));
    const tie=at(rail);
    posts.push({side,edge,inner,tie});
    return tie;
  }

  const beamColors=[0x72422b,0x774b31,0x643924,0x77452b];
  const planks=[0x9e623e,0xad6f45,0x855537,0xab703f,0xac704c,0x8a5238,0x79563a,0xa97145];
  for(const s of [-1,1]){
    for(const edge of [-1,1]){
      const outer=pile(s,edge,false), inner=pile(s,edge,true);
      const sag=.108+random()*.086;
      rope(points(24,t=>{
        const p=outer.clone().lerp(inner,t);
        p.y-=sin(t*PI)*sag;p.z+=edge*.073;
        return p;
      }),.034,Z,straw,false,.156);
      const breakTip=(s<0 ? edge===1?.483:1.018 : edge===1?.931:.435);
      const z=.678*edge;
      beam(V(3.188*s,.945,z),V(breakTip*s,1.035,z+vary(.023)),
        .228,.259,rgb(beamColors[(edge+1)+(s===1?1:0)]),{fracture:.25});
      beam(V(2.872*s,.227,.922*edge),V(1.39*s,.816,.922*edge),.135,.169,rgb(0x754a2f),{braces:true});
      beam(V(1.375*s,.228,.813*edge),V(2.82*s,.799,.813*edge),.106,.133,rgb(0x57382b),{braces:true});
      washer(V(2.15*s,.513,edge*.99),V(0,0,edge),.047);
    }
    for(const x of [2.876,1.367]){
      const y=x>2?.746:.798;
      beam(V(s*x,y,-1.235),V(s*x,y,1.235),.21,.18,rgb(0x70432d),{braces:true});
    }
    // Six full slats and one skewed, loosening slat at either bank.
    for(let i=0;i<7;i++){
      const x=s*(3.043-.311*i), h=deck(abs(x))-.061+(i?vary(.012):0);
      const lean=i===6?s*.021:vary(.009), shift=i===6?.04:vary(.014)*(i?1:0);
      const w=i===0?.3:.26+random()*.03;
      const z=.935+vary(.029);
      beam(V(x+shift,h-lean,-z),V(x-shift,h+lean,z),w,.121,rgb(planks[(i+(s===1?3:0))%planks.length]),
        {plank:true,bolts:[z-.679,z+.679],roll:i===6?s*.12:vary(.03)});
    }
  }
  // Broken slats are still spiked into one of the two stringers. One loose
  // board swings from the last surviving iron dog at the snapped rail.
  beam(V(-.89,1.252,.946),V(-.863,1.066,-.188),.264,.12,rgb(0xa1663b),
    {plank:true,fracture:.236,roll:-.093,bolts:[.27]});
  beam(V(-.72,1.173,.904),V(-.284,.314,.917),.232,.119,rgb(0x90593b),
    {plank:true,fracture:.191,roll:.027});
  washer(V(-.652,1.045,1.021),Z,.041);
  beam(V(.884,1.23,-.97),V(.795,1.136,.374),.262,.118,rgb(0xab7140),
    {plank:true,fracture:.256,roll:.135,bolts:[.302]});
  beam(V(.564,1.318,-.955),V(.407,.955,-.095),.254,.118,rgb(0x96552f),
    {plank:true,fracture:.19,roll:.15,bolts:[.292]});
  beam(V(.989,1.16,.857),V(.584,.615,.829),.141,.138,rgb(0x965f43),
    {fracture:.149,roll:.087});
  washer(V(.91,1.054,.927),Z,.033);
  // One intact but heavily sagging back rope, two frayed front tails.
  const back=posts.filter(p=>p.inner&&p.edge===-1);
  rope(points(34,t=>{
    const p=back[0].tie.clone().lerp(back[1].tie,t);
    p.y-=.823*sin(PI*t); p.z-=.061+.12*sin(PI*t);
    return p;
  }),.033,Z,rgb(0xb5824d),false,.197);
  for(const {side:s,tie} of posts.filter(p=>p.inner&&p.edge===1)){
    const anchor=plus(tie,Z,.105);
    const tail=new THREE.CatmullRomCurve3([anchor,
      plus(anchor,V(-.151*s,-.139,.016)),plus(anchor,V(-.229*s,-.526,.013)),
      plus(anchor,V(-.256*s,-.846,.021)),plus(anchor,V(-.316*s,s<0?-1.34:-1.019,.096))]);
    const strand=tail.getPoints(22);
    rope(strand,.035,Z,straw,false,.189);
    const end=strand.at(-1);
    rope(points(20,t=>plus(end,V(.037*cos(TAU*t*2.2),.107*t,.037*sin(TAU*t*2.2)))),.016,UP,rgb(0x9f6636));
    for(let j=0;j<4;j++){
      const a=j*1.57+.35;
      rope(points(5,t=>plus(end,V(cos(a)*(.011+.048*t),-(.113+j*.023)*t,(.011+.038*t)*sin(a+t)))),
        .009,Z,straw);
    }
  }
  for(const m of mats){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.verts,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:m.rough,metalness:m.metal});
    material.name=m.name;
    const mesh=new THREE.Mesh(g,material);mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
