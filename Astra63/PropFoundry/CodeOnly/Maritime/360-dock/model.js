import * as THREE from 'three';

// 닻줄 감은 쇠닻 • a fisherman's stock anchor. The timber stock lies across
// the plane of the flukes, along Z. Set the crown at the deck, Y=0.
export const view = [0.54,0.32,1];
export function createProp(){
  const anchor = new THREE.Group();
  anchor.name='닻줄 감은 쇠닻';
  const P=(x,y,z=0)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  const T=(c,s)=>c.clone().multiplyScalar(s);
  const X=P(1,0),Y=P(0,1),Z=P(0,0,1);
  const pi=Math.PI,tau=2*pi;
  const iron=[],brass=[],wood=[],cord=[],binding=[];
  const forged=C(0x43586a),dark=C(0x2d3a48),edge=C(0x82919a),gold=C(0xd29950),bronz=C(0x966031),oak=C(0x925332);
  let seed=15196;
  const rnd=()=> ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rnd();
  function tri(buf,a,b,c,A,B=A,D=A,reverse=false){
    buf.push(a,A);
    if(reverse)buf.push(c,D,b,B);
    else buf.push(b,B,c,D);
  }
  function quad(buf,a,b,c,d,A,B=A,D=A,E=A,rev=false){
    tri(buf,a,b,c,A,B,D,rev);tri(buf,c,d,a,D,E,A,rev);
  }
  // Rings of varying radius and cross-section make the forged edges catch light.
  const oct=[[-.67,-1],[.67,-1],[1,-.67],[1,.67],[.67,1],[-.67,1],[-1,.67],[-1,-.67]];
  const circular=n=>Array.from({length:n},(_,i)=>[Math.cos(tau*i/n),Math.sin(tau*i/n)]);
  const round=circular(16);
  function rim(o,U,V,a,b,tone,shape=oct) {
    return shape.map(([u,v],i)=>[o.clone().addScaledVector(U,a*u).addScaledVector(V,b*v),T(tone,1+u*.025+v*.067+Math.sin(i*3.41)*.028)]);
  }
  function span(buf,rings,reverse=false,cap=true) {
    const n=rings[0].length;
    for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
      const h=(i+1)%n;
      const [a,A]=rings[j-1][i],[b,B]=rings[j-1][h],[c,D]=rings[j][h],[d,E]=rings[j][i];
      const k=range(.965,1.035);
      quad(buf,a,b,c,d,T(A,k),T(B,k),T(D,k),T(E,k),reverse);
    }
    if(cap)for (let j of [0,rings.length-1]){
      const ring=rings[j];
      for(let i=1;i<n-1;i++){
        const [[a,A],[b,B],[c,D]]=[ring[0],ring[i],ring[i+1]];
        tri(buf,a,b,c,A,B,D,(j===0)!==reverse);
      }
    }
  }
  function upright(buf,stops,shape=oct) {
    span(buf,stops.map(([y,r,t,b=r])=>rim(P(0,y),Z,X,b,r,t,shape)));
  }
  function shaft(buf,origin,axis,stops,shape=round){
    const u=(Math.abs(axis.dot(Y))<.9?Y:Z).clone().cross(axis).normalize();
    const v=axis.clone().cross(u);
    span(buf,stops.map(([h,r,t,b=r])=>rim(origin.clone().addScaledVector(axis,h),u,v,r,b,t,shape)));
  }
  // Heavy crown and drawn-out iron shank. The eye is forged through, not a disk.
  upright(iron,[
    [0,.075,dark,.067],[.019,.112,forged,.099],[.09,.143,forged,.114],
    [.156,.126,forged,.099],[.225,.099,forged,.087],[.4,.086,forged,.079],
    [.74,.077,forged,.073],[.99,.072,T(forged,1.19)],[1.077,.108,forged,.1],
    [1.267,.093,forged],[1.35,.067,forged,.081]
  ]);
  // Curled arms are built on the same centreline as the crown's shoulders.
  for(const sign of [-1,1]){
    const arc=[[.048,.119,.102,.086],[.14,.11,.098,.083],[.237,.122,.086,.079],[.323,.153,.078,.072],[.407,.201,.074,.068],[.48,.261,.068,.065],[.547,.336,.065,.061],[.593,.42,.061,.059],[.618,.498,.034,.023]];
    const ring=arc.map(([x,y,h,d],i)=>{
      const a=arc[Math.max(i-1,0)],b=arc[Math.min(i+1,arc.length-1)];
      const normal=P(-sign*(b[1]-a[1]),b[0]-a[0]).normalize();
      const verts=rim(P(sign*x,y),normal,Z,h,d,T(forged,.88+.21*i/arc.length));
      for(const [p,c] of verts) c.lerp(edge,.05+.13*(p.y>y));
      return verts;
    });
    span(iron,ring,sign<0);
    // Broad wedge flukes with a sharp ridge and polished cutting edges.
    const loop=[[.407,.405,.054],[.51,.444,.067],[.663,.717,.026],[.693,.724,.014],[.777,.295,.048],[.631,.361,.07]];
    const outline=[...loop].reverse();
    const f=outline.map(([x,y,d])=>P(sign*x,y,d*.42));
    const b=f.map(p=>P(p.x,p.y,-p.z));
    const pivot=P(.619*sign,.453,.093);
    const back=P(pivot.x,pivot.y,-.079);
    for(let i=0;i<f.length;i++){
      const k=(i+1)%f.length;
      const mid=outline[i][0]>.69 ? C(0x617684):forged;
      const a=f[i],e=f[k],c=b[i],d=b[k];
      const inset=p=>p.clone().lerp(pivot,.093).addScaledVector(Z,.008);
      const aa=inset(a),ee=inset(e);
      const cc=aa.clone().setZ(-aa.z),dd=ee.clone().setZ(-ee.z);
      quad(iron,a,c,d,e,edge,mid,mid,edge,sign<0);
      quad(iron,a,e,ee,aa,edge,edge,mid,mid,sign<0);
      quad(iron,d,c,cc,dd,edge,edge,mid,mid,sign<0);
      tri(iron,aa,ee,pivot,mid,T(mid,.89),T(forged,1.44),sign<0);
      tri(iron,dd,cc,back,mid,mid,T(forged,1.15),sign<0);
    }
  }
  function hoop(center,U,V,major,minor,paint,segments,radial,buf){
    const axis=U.clone().cross(V).normalize();
    const rings=[];
    for(let j=0;j<=segments;j++){
      const t=tau*j/segments;
      const normal=U.clone().multiplyScalar(Math.cos(t)).addScaledVector(V,Math.sin(t));
      const o=center.clone().addScaledVector(normal,major);
      rings.push(rim(o,axis,normal,minor,minor,T(paint,1+.15*Math.sin(t)),circular(radial)));
    }
    span(buf,rings,false,false);
  }
  hoop(P(0,1.389),Y,Z,.077,.04,forged,28,8,iron);
  hoop(P(0,1.543),X,Y,.154,.026,C(0x77939a),40,10,iron);
  // Stock, adzed oak with tapered ends, straps, seat and drift pins.
  const stock=P(0,1.16);
  const stops=[[-.767,.061,T(oak,1.37),.059],[-.747,.073,oak,.073],[-.672,.079,oak,.079],[-.214,.099,T(oak,1.18),.1],[0,.112,oak,.106],[.214,.099,T(oak,1.18),.1],[.672,.079,oak,.079],[.747,.073,oak,.073],[.767,.061,T(oak,1.37),.059]];
  shaft(wood,stock,Z,stops,oct);
  for(const sign of [-1,1]){
    const z=P(0,0,sign);
    for(const [q,r] of [[.379,.102],[.676,.089]]){
      shaft(iron,stock,z,[[q-.038,r-.004,edge],[q-.032,r,forged],[q+.032,r,dark],[q+.038,r-.004,edge]],oct);
      for(const s of [-1,1]){
        const o=P(s*(r-.002),1.16,sign*q);
        shaft(brass,o,P(s,0),[[0,.018,bronz],[.007,.0175,gold],[.012,.012,T(gold,1.13)]],circular(8));
      }
    }
    shaft(brass,stock,z,[[.631,.084,bronz],[.635,.087,gold],[.648,.086,gold],[.653,.082,bronz]],oct);
    // The cut end shows eccentric growth rings and a hairline seasoning check.
    for(let j=1;j<=4;j++){
      const edge=(i,h)=>{
        const a=tau*i/15,rad=.012*j*(1+.109*Math.sin(3*a+.3*j))+h;
        return P(.006+rad*Math.cos(a),1.156+.85*rad*Math.sin(a),sign*.7673);
      };
      for(let i=0;i<15;i++){
        const c=T(oak,.86+.16*Math.cos(i*.93));
        quad(wood,edge(i,0),edge(i,.0022),edge(i+1,.0022),edge(i+1,0),c,c,c,c,sign<0);
      }
    }
    const cut=T(oak,.49);
    tri(wood,P(.055,1.111,sign*.7675),P(.059,1.116,sign*.7675),P(.019,1.143,sign*.7675),cut,cut,oak,sign<0);
    // Long grain and pores follow the taper on the broad faces.
    for(const s of [-1,1]){
      for(let i=0;i<9;i++){
        const y=range(-.05,.05),a=range(.155,.495),b=range(a+.09,.72),width=range(.0015,.0044);
        const grain=T(oak,range(.47,.76));
        function point(q,t){
          const h=q<.214?.112-.013*q/.214:q<.672?.099-(q-.214)*.020/.458:.079-(q-.672)*.006/.075;
          return P(s*(h+.00038),1.16+t,sign*q);
        }
        const m=(a+b)*.5,n=y*range(.88,1.06);
        const l=point(a,y),p=point(m,n+width),u=point(b,y*.69),k=point(m,n-width);
        quad(wood,l,p,u,k,oak,grain,grain,grain,sign*s<0);
      }
    }
  }
  upright(iron,[[1.038,.102,dark,.139],[1.055,.128,forged,.155],[1.265,.128,forged,.155],[1.282,.104,edge,.139]]);
  for(const h of [1.035,1.276]){
    upright(brass,[[h-.011,.111,bronz,.145],[h-.006,.118,gold,.15],[h+.008,.118,T(gold,1.07),.15],[h+.013,.11,bronz,.143]]);
  }
  // Collars and the peened-through pin on the crown.
  for(const s of [-1,1]){
    const at=P(0,.119,s*.097),axis=P(0,0,s);
    shaft(iron,at,axis,[[0,.072,dark],[.015,.072,dark],[.023,.06,edge]],round);
    shaft(brass,at,axis,[[.022,.053,bronz],[.031,.053,gold],[.045,.043,gold],[.05,.029,T(gold,1.18)]],circular(8));
    shaft(iron,P(.121*s,1.16),P(s,0),[[0,.051,dark],[.016,.049,edge],[.022,.043,forged]],circular(8));
    shaft(brass,P(.143*s,1.16),P(s,0),[[0,.029,bronz],[.008,.027,gold],[.014,.021,gold]],circular(8));
  }

  // Three-laid hemp; parallel transport prevents sudden flips on the bight.
  const knots = [
    [.182,1.336,-.045],[.175,1.433,-.042],[.147,1.527,-.063],[.102,1.587,-.033],
    [.105,1.586,.036],[.164,1.55,.067],[.198,1.461,.042],[.201,1.345,.021],
    [.194,1.224,.009],[.185,1.089,-.013],[.154,.972,-.052]
  ];
  for(let i=0;i<=55;i++){
    const t=i*tau/13, r=.112+i*.000122;
    knots.push([r*Math.cos(t),.913-t*.01085,r*Math.sin(t)]);
  }
  knots.push([-.081,.621,.137],[-.187,.557,.159],[-.295,.472,.162],[-.386,.353,.148],
             [-.414,.235,.124],[-.392,.128,.086],[-.366,.068,.003],[-.352,.098,-.088],
             [-.358,.213,-.122],[-.355,.297,-.07],[-.336,.323,.028],[-.316,.285,.108],
             [-.266,.201,.148],[-.233,.125,.171],[-.228,.076,.204]);
  const curve=new THREE.CatmullRomCurve3(knots.map(a=>P(...a)));
  curve.arcLengthDivisions=1050;
  const length=curve.getLength(),N=Math.ceil(length/.013);
  const pos=curve.getSpacedPoints(N);
  const frames=curve.computeFrenetFrames(N,false);
  const strandColors=[0xd7a562,0xe3b675,0xc99753];
  for(let k=0;k<3;k++){
    const strips=[];
    for(let j=0;j<=N;j++){
      const phase=j/N*length*tau/.158+tau*k/3;
      const unit=frames.normals[j].clone().multiplyScalar(Math.cos(phase)).addScaledVector(frames.binormals[j],Math.sin(phase));
      const centre=pos[j].clone().addScaledVector(unit,.0165);
      const perp=frames.tangents[j].clone().cross(unit);
      const strand=rim(centre,unit,perp,.0181,.0189,C(strandColors[k]),circular(6));
      for(let m=0;m<6;m++)strand[m][1].multiplyScalar(.83+.22*Math.cos(m*pi/3));
      strips.push(strand);
    }
    span(cord,strips);
  }
  // Red tarred whipping holds the cut ends together.
  const whip=C(0x983829);
  for(let i=0;i<5;i++){
    const a=P(.19,1.36+.0105*i,-.009);
    shaft(binding,a,Y,[[-.006,.055,T(whip,.76),.082],[-.002,.057,whip,.084],[.003,.057,T(whip,1.19),.084],[.006,.055,T(whip,.78),.082]],round);
  }
  for(const distance of [length-.048]){
    for(let i=-2;i<3;i++){
      const t=(distance+i*.01)/length,o=curve.getPointAt(t),axis=curve.getTangentAt(t);
      shaft(binding,o,axis,[[-.0065,.034,T(whip,.73)],[-.002,.037,whip],[.003,.037,T(whip,1.23)],[.006,.035,T(whip,.8)]],circular(12));
    }
  }
  for(const [buf,name,m,r] of [
    [iron,'Salt worn blued iron',.75,.44],[brass,'Burnished bronze fittings',.62,.38],
    [wood,'Oiled heart oak stock',.025,.71],[cord,'Laid golden hemp',0,.96],[binding,'Red waxed sail twine',.01,.79]
  ]){
    const g=new THREE.BufferGeometry(),pos=[],clr=[],uv=[];
    for(let i=0;i<buf.length;i+=2){
      const p=buf[i],c=buf[i+1];
      pos.push(p.x,p.y,p.z);clr.push(c.r,c.g,c.b);uv.push(p.x+.43*p.z,p.y+.56*p.z);
    }
    for(const [n,data,s] of [['position',pos,3],['color',clr,3],['uv',uv,2]]) g.setAttribute(n,new THREE.Float32BufferAttribute(data,s));
    g.computeVertexNormals();
    // Soften the yarn fibres and bent iron rings, keeping chiseled blade planes.
    if(buf===cord || buf===iron){
      const norm=g.getAttribute('normal'),smooth=new Map();
      for(let i=0;i<norm.count;i++){
        const p=buf[i*2];
        if(buf===iron && (p.y<1.31 || Math.abs(p.z)>.128))continue;
        if(!smooth.has(p))smooth.set(p,P(0,0));
        smooth.get(p).add(P(norm.getX(i),norm.getY(i),norm.getZ(i)));
      }
      for(const n of smooth.values())n.normalize();
      for(let i=0;i<norm.count;i++){
        const n=smooth.get(buf[i*2]);if(!n)continue;
        const w=P(norm.getX(i),norm.getY(i),norm.getZ(i)).lerp(n,.84).normalize();
        norm.setXYZ(i,w.x,w.y,w.z);
      }
    }
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:m});
    mat.name=name;
    const mesh=new THREE.Mesh(g,mat);mesh.name=name;anchor.add(mesh);
  }
  return anchor;
}
