import * as THREE from 'three';

// 돼지 여물통. 1.74 m long, 0.48 m tall at the end handles.
export const view = [.64,.635,1];

export function createProp() {
  const root = new THREE.Group();
  root.name='돼지 여물통';
  const {sin,cos,PI,abs,max,min}=Math,tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=(hex,f=1)=>new THREE.Color(hex).multiplyScalar(f);
  const tint=(c,f)=>c.clone().multiplyScalar(f);
  let seed=33763;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rnd(),pick=arr=>arr[Math.floor(rnd()*arr.length)];
  const sets=[];
  function layer(name,roughness,metalness=0) {
    const b={mat:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true}),p:[],n:[],c:[],uv:[]};
    sets.push(b);return b;
  }
  const oak=layer('Hewn oak and seasoned end grain',.81), iron=layer('Oxidised strap iron',.48,.62);
  const sludge=layer('Damp wheat bran and oats',.55),fodder=layer('Chopped roots, vegetable peel and windfalls',.67);
  const warm=C(0x9c592e),dark=C(0x683920),edge=C(0xc4844b),steel=C(0x425259),nail=C(0x88928b),rust=C(0x765445);
  function tri(B,a,b,c,ca,cb=ca,cc=ca,expected) {
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if(n.lengthSq()<.1)return;
    if(expected&&n.dot(expected)<0){[c,b]=[b,c];[cb,cc]=[cc,cb];n.negate()}
    const d=abs(n.y)>.67?1:abs(n.z)>.69?2:0;
    for(const v of [a,b,c]){
      B.p.push(v.x,v.y,v.z);B.n.push(n.x,n.y,n.z);B.uv.push(d?v.x:v.z,d===1?v.z:v.y);
    }
    for(const k of [ca,cb,cc])B.c.push(k.r,k.g,k.b);
  }
  function join(B,L,R,c0,c1=c0,closed=true,dir){
    L.forEach((v,i)=>{
      const j=(i+1)%L.length;
      if(j===0&&!closed)return;
      const a=Array.isArray(c0)?c0[i]:c0,b=Array.isArray(c0)?c0[j]:c0;
      const d=Array.isArray(c1)?c1[i]:c1,e=Array.isArray(c1)?c1[j]:c1;
      tri(B,v,L[j],R[j],a,b,e,dir);tri(B,v,R[j],R[i],a,e,d,dir);
    });
  }
  const circle=(n,f)=>Array.from({length:n},(_,i)=>f(i*tau/n,i));
  function seal(B,L,c,dir,m) {
    const mid=m||L.reduce((s,p)=>s.add(p),V(0,0,0)).divideScalar(L.length);
    L.forEach((p,i)=>tri(B,p,L[(i+1)%L.length],mid,c,c,c,dir));
  }
  function lathe(B,o,n,profile,count=10){
    const ax=n.clone().normalize();
    const X=(abs(ax.x)>.95?V(0,0,-1):V(1,0,0));
    X.addScaledVector(ax,-X.dot(ax)).normalize();
    const Z=X.clone().cross(ax);let L,c0;
    for(const [h,r,c] of profile){
      const R=circle(count,a=>o.clone().addScaledVector(ax,h).addScaledVector(X,sin(a)*r).addScaledVector(Z,cos(a)*r));
      if(L)join(B,L,R,c0,c);else seal(B,R,c,ax.clone().negate());
      L=R;c0=c;
    }
    seal(B,L,c0,ax);
  }
  function rivet(p,d,r=.015){
    lathe(iron,p,d,[[-.001,r,steel],[r*.25,r,nail],[r*.52,r*.72,tint(nail,1.19)]],8);
  }
  // Cutout end cheeks and foot skids are sawn through the grain along X.
  function sawn(outline,holes,centre,width,bevel,col,wash=1){
    const path=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
    for(const points of holes)path.holes.push(new THREE.Path(points.map(([x,y])=>new THREE.Vector2(x,y))));
    const g=new THREE.ExtrudeGeometry(path,{depth:width-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:2});
    const pos=g.getAttribute('position');
    for(let i=0;i<pos.count;i+=3){
      const p=[],c=[];
      for(let j=i;j<i+3;j++){
        const v=V(centre+(width*.5-bevel)-pos.getZ(j),pos.getY(j),pos.getX(j));
        p.push(v);
        const shade=.56+.46*min(1,3.4*v.y)+.07*cos(v.z*14);
        c.push(tint(col,shade*wash*(abs(v.x-centre)<width*.5-.001?1.12:1)));
      }
      tri(oak,...p,...c);
    }
    g.dispose();
  }
  const handle=[[-.097,.379],[.097,.379],[.114,.387],[.118,.401],[.114,.416],[.099,.424],[-.099,.424],[-.114,.416],[-.118,.4],[-.113,.387]];
  for(const s of [-1,1]){
    sawn([[-.191,.076],[.191,.076],[.316,.346],[.306,.371],[.218,.403],[.159,.456],[.126,.469],[-.12,.469],[-.157,.457],[-.219,.403],[-.301,.373],[-.317,.348]],
      [handle],s*.83,.082,.009,C(s>0?0xab6637:0x9c552b));
    sawn([[-.337,.008],[.329,.008],[.349,.034],[.33,.066],[.279,.082],[.217,.086],[-.226,.086],[-.318,.077],[-.353,.044]],[],
      s*.552,.165,.008,C(0x825033),1.24);
    for(const d of [-1,1]){
      for(const y of [.146,.301]) {
        const p=V(.871*s,y,d*(.176+y*.341));
        lathe(iron,p,V(s,0,0),[[-.002,.023,C(0x503e31)],[.003,.022,steel]],10);
        rivet(p.add(V(.003*s,0,0)),V(s,0,0),.0145);
      }
    }
    // Thin end splits stop just below the handle.
    for(let i=0;i<13;i++) {
      const y=range(.093,.364),span=.131+.342*y,start=range(-span,.04),len=range(.036,.16);
      const track=d=>Array.from({length:7},(_,j)=>V(s*.8716,y+.0017*sin(i+j)+d*sin(j*PI/6),start+len*j/6));
      join(oak,track(0),track(range(.002,.007)),C(0x89502b),C(0xc27d46),false,V(s,0,0));
    }
    for(const z of [-.06,.138]){
      const a=V(s*.8716,.068,z),b=V(s*.8716,.125,z+.009*s),c=V(s*.8716,.154,z);
      tri(oak,a,V(s*.8716,.068,z+.008),b,dark,dark,dark,V(s,0,0));
      tri(oak,b,c,V(s*.8716,.124,z+.004*s),dark,dark,warm,V(s,0,0));
    }
  }
  // Floor concealed by the mash, with two broad bevelled shoulders below.
  sawn([[-.19,.091],[.19,.091],[.201,.109],[.196,.12],[-.196,.12],[-.201,.11]],[],0,1.59,.006,dark);
  const slope=.391, wall=(y,d=0)=>.173+slope*y+d;
  // Splayed boards. The end chamfers and top nicks are formed in the
  // actual plank edges, then the grain curls around the dead knots.
  for(const side of [1,-1])for(let tier=0;tier<2;tier++){
    const h0=tier?.218:.087,h1=tier?.358:.219;
    const outside=V(0,-slope,side);
    const plank=(x,y,d=0)=>V(x,y,side*wall(y,d));
    const tintwood=C(tier?side===1?0xab6133:0xa55f2d:side===1?0x95512c:0x91512d);
    const sections=[-.796,-.783,-.719,-.6,-.562,-.483,-.454,-.364,-.34,-.322,-.239,-.129,-.061,.13,.202,.214,.237,.277,.37,.44,.521,.62,.704,.783,.796];
    let A,ac;
    for(const x of sections){
      const shrink=abs(x)>.79?.006:0;
      const chip=.012*max(0,1-abs(x+.34)/.03)+.006*max(0,1-abs(x-.214)/.022);
      const h=h1+(tier?.0022*sin(14*x+side)-chip:.001*sin(23*x));
      const face=[[-.043,h0+shrink,.55],[-.009,h0+shrink,.52],[-shrink,h0+.008,.76],[-shrink,h-.011,1.06],
        [-.01,h-shrink,1.32],[-.044,h-shrink,1.19],[-.052+shrink,h-.009,.89],[-.052+shrink,h0+.009,.41]];
      const B=face.map(([d,y])=>plank(x*side,y,d));
      const bc=face.map(([,y,k])=>tint(tintwood,k*(.967+.047*sin(x*12+side)+.024*rnd())));
      if(A)join(oak,B,A,bc,ac);else seal(oak,B,dark,V(-side,0,0));
      A=B;ac=bc;
    }
    seal(oak,A,dark,V(side,0,0));
    const bumps=tier?[[.242,.285,.043],[-.447,.268,.026]]:[[-.174,.151,.034],[.41,.134,.02]];
    for(const [xo,yo,r] of bumps){
      let R,cr;
      for(const [fac,val] of [[1.54,1],[1.22,.85],[1.13,1.26],[.91,1],[.83,.46],[.59,.77],[.38,.49]]){
        const b=circle(14,a=>plank(xo+r*fac*(sin(a)+.18*cos(a)),yo+.51*r*fac*cos(a)*(1+.17*sin(a)),.0012));
        const c=tint(tintwood,val);
        if(R)join(oak,R,b,cr,c,true,outside);
        R=b;cr=c;
      }
      seal(oak,R,tint(tintwood,.37),outside);
    }
    for(let j=0;j<24;j++){
      const x0=range(-.78,.60),y0=range(h0+.016,h1-.024);
      let x1=min(.772,x0+range(.064,.418));
      const height=range(.0017,.0064),phase=range(.4,5);
      const grain=k=>Array.from({length:10},(_,i)=>{
        const t=i/9,x=x0+t*(x1-x0);
        let y=y0+.002*sin(8*t+phase)+.0018*cos(5*t+j);
        for(const [xo,yo,r] of bumps){
          const u=(x-xo)/(r*1.54),amp=1.03*r*max(0,1-abs(y-yo)/(r*1.2));
          y+=Math.sign(y-yo)*amp*Math.exp(-u*u);
        }
        return plank(x,y+height*k*sin(PI*t),.00055);
      });
      join(oak,grain(0),grain(1),tint(tintwood,pick([.56,.69,1.29])),tint(tintwood,1.02),false,outside);
    }
    for(const s of [-1,1]){
      const y=tier?.297:.152;
      rivet(plank(.754*s,y),outside,.013);
    }
  }
  // Two flat bars wrap the lip and run down into the cross feet.
  for(const s of [-1,1])for(const side of [-1,1]){
    const x=s*.552;
    const rows=[
      [.289,wall(.289,-.05)],[.29,wall(.289,-.062)],[.354,wall(.354,-.064)],[.366,wall(.358,-.052)],
      [.368,wall(.358,-.006)],[.36,wall(.358,.009)],[.325,wall(.325,.01)],[.249,wall(.249,.01)],
      [.179,wall(.179,.01)],[.101,wall(.101,.012)],[.086,.246],[.084,.277],[.078,.291],[.073,.291]
    ];
    let A,c0;
    for(let i=0;i<rows.length;i++){
      const [y,z]=rows[i],w=(i===0||i===rows.length-1)?.024:.034;
      const prev=rows[max(0,i-1)],next=rows[min(rows.length-1,i+1)];
      const tangent=new THREE.Vector2(next[0]-prev[0],next[1]-prev[1]).normalize();
      const spot=(u,d)=>V(x-side*u,y-d*tangent.y,side*(z+d*tangent.x));
      const P=[spot(-w,.003),spot(-w+.003,0),spot(w-.003,0),spot(w,.003),spot(w,.012),spot(-w,.012)];
      const c=[tint(steel,1.27),tint(steel,1.19),tint(steel,1.04),tint(steel,1.4),tint(steel,.8),tint(steel,.88)];
      if(A)join(iron,A,P,c0,c);
      A=P;c0=c;
    }
    for(const y of [.14,.308]){
      const pos=V(x,y,side*wall(y,.0104));
      lathe(iron,pos,V(0,-slope,side),[[-.002,.022,rust],[.002,.022,C(0x5b5043)]],9);
      rivet(pos.add(V(0,-.001,side*.003)),V(0,-slope,side),.014);
    }
  }
  // Uneven bed of bran mash. Small rolled oats collect in drifts between
  // larger hand-chopped bits of carrot, turnip, peel and cabbage.
  const up=V(0,1,0);
  const level=(x,z)=>.263+.014*cos(x*7+z*12)+.009*cos(z*33-x*13)-.024*Math.pow(abs(z)/.235,3)+.01*sin(x*19.2);
  let row,rc;
  for(let i=0;i<=39;i++){
    const x=-.794+1.588*i/39;
    const Q=[],qc=[];
    for(let j=0;j<=15;j++){
      const z=-.244+.488*j/15,y=level(x,z)+range(-.004,.004);
      Q.push(V(x,y,z));qc.push(C(0xbb874b,(.82+.24*rnd())*(.67+.33*sin(PI*j/15))*(.84+.16*sin(PI*i/39))));
    }
    if(row)join(sludge,row,Q,rc,qc,false,up);
    row=Q;rc=qc;
  }
  function bit(B,o,x,y,z,c,n=7,angle=rnd()*tau) {
    let prev,pc;
    for(const [f,h,k] of [[.72,-.8,.71],[1,.14,.89],[.7,.78,1.06]]){
      const Q=circle(n,t=>V(o.x+f*(sin(t)*x*cos(angle)+cos(t)*z*sin(angle)),o.y+h*y,o.z+f*(cos(t)*z*cos(angle)-sin(t)*x*sin(angle))));
      const col=tint(c,k);if(prev)join(B,prev,Q,pc,col);else seal(B,Q,col,V(0,-1,0));
      prev=Q;pc=col;
    }
    seal(B,prev,c,up,V(o.x,o.y+y,o.z));
  }
  for(let i=0;i<204;i++){
    const x=range(-.763,.758),z=range(-.198,.198),r=range(.006,.018);
    bit(sludge,V(x,level(x,z),z),r,r*.52,r*.57,C(pick([0x906235,0xdfb260,0xd59b43,0xe7ba77])),5);
  }
  const carrot=C(0xdb5816),pith=C(0xff9b32),core=C(0xec781d);
  for(const [x,z,r] of [[-.648,.024,.052],[-.384,-.123,.047],[-.242,.113,.042],[.05,.021,.048],[.336,.097,.057],[.403,.024,.04],[.658,-.067,.047]]){
    const p=V(x,level(x,z)-.009,z),d=V(range(-.39,.39),1,range(-.38,.4));
    lathe(fodder,p,d,[[-.012,r*.81,carrot],[.021,r,carrot],[.026,r*.89,pith],[.0266,r*.51,pith],[.027,r*.4,core]],10);
  }
  for(const [x,z] of [[-.59,-.107],[-.45,.096],[-.094,-.101],[.11,.123],[.279,-.116],[.583,.136],[.686,.007]]){
    bit(fodder,V(x,level(x,z)+.005,z),.042,.033,.052,C(pick([0xedcc8b,0xe2bd77,0xc77436])),5);
  }
  for(const [x,z] of [[-.551,.08],[-.18,-.058],[.179,-.055],[.51,.081],[.584,-.069]]){
    const p=V(x,level(x,z),z);
    for(let i=0;i<4;i++){
      const a=range(0,tau),h=range(.045,.078),r=range(.048,.088);
      const tip=p.clone().add(V(sin(a)*r,h,cos(a)*r));
      const mid=p.clone().lerp(tip,.59).add(V(0,-.003,0));
      const leaf=C(pick([0x819531,0x66792e,0x9da735,0x98a850]));
      for(const s of [-1,1]){
        const side=p.clone().lerp(tip,.62).add(V(cos(a)*s*.032,.017,-sin(a)*s*.032));
        const w=p.clone().lerp(tip,.89).add(V(cos(a)*.021*s,.007,-sin(a)*.021*s));
        for(const dir of [up,V(0,-1,0)]){
          tri(fodder,p,mid,side,tint(leaf,.51),leaf,tint(leaf,1.17),dir);
          tri(fodder,side,w,mid,tint(leaf,1.17),tint(leaf,1.44),leaf,dir);
          tri(fodder,mid,w,tip,leaf,tint(leaf,1.44),tint(leaf,1.29),dir);
        }
      }
    }
  }
  for(const B of sets){
    const g=new THREE.BufferGeometry();
    for(const [name,array,n] of [['position',B.p,3],['normal',B.n,3],['uv',B.uv,2],['color',B.c,3]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(array,n));
    const mesh=new THREE.Mesh(g,B.mat);mesh.name=B.mat.name;root.add(mesh);
  }
  return root;
}
