import * as THREE from 'three';

// 심해 촉수 해초 • fixed holdfast on the seabed at y = 0 m.
// Arc-following kelp wings and cupular photophores share each stipe’s wind field.
export const view=[.19,.162,1];
const V=(...xyz)=>new THREE.Vector3(...xyz);
const tint=c=>new THREE.Color(c);
const {sin,cos,PI,pow}=Math, TAU=2*PI;
const clamp=n=>Math.min(1,Math.max(0,n));
function ramp(stops,t) {
  let i=1;
  while (i<stops.length-1&&t>stops[i][0])i++;
  const [l,c]=stops[i-1],[h,d]=stops[i];
  return tint(c).lerp(tint(d),clamp((t-l)/(h-l)));
}
const skin=[[0,0x202849],[.12,0x373775],[.31,0x513786],[.57,0x8852a7],[.78,0xb64b9b],[.947,0xe67498],[1,0xffb477]];
const blade=[[0,0x212c58],[.18,0x23607c],[.38,0x167580],[.7,0x26a899],[.91,0x56ceaa],[1,0xadedb1]];
const front=V(0,0,1);

export function createProp() {
  const root=new THREE.Group();
  root.name='심해 촉수 해초';
  const parts=[];
  function batch(name,roughness,emissive=0,double=false){
    const mat=new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,emissive,side:double?THREE.DoubleSide:THREE.FrontSide
    });
    const p=[],rgb=[],uv=[],wind=[],idx=[];
    const b={
      v(q,c,u,v,w){p.push(q.x,q.y,q.z);rgb.push(c.r,c.g,c.b);uv.push(u,v);wind.push(clamp(w));return wind.length-1;},
      face(i,j,k,l){idx.push(i,j,k);if(l!==undefined)idx.push(i,k,l);},
      grid(a,b,loop=false,reverse=false){
        for(let i=0;i<(loop?a.length:a.length-1);i++){
          const j=(i+1)%a.length;
          if(reverse)this.face(a[i],b[i],b[j],a[j]);else this.face(a[i],a[j],b[j],b[i]);
        }
      },
      finish(){
        const g=new THREE.BufferGeometry();
        for(const [name,array,n] of [['position',p,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]]){
          g.setAttribute(name,new THREE.Float32BufferAttribute(array,n));
        }
        g.setIndex(idx);g.computeVertexNormals();
        const m=new THREE.Mesh(g,mat);m.name=mat.name;root.add(m);
      }
    };
    parts.push(b);return b;
  }
  const stipe=batch('Velvet indigo tentacle cuticle',.39);
  const fins=batch('Scalloped malachite kelp blades',.5,0x011111,true);
  const rim=batch('Peach photophore rims',.32,0x4e1206);
  const flesh=batch('Wine-coloured cup walls and holdfast',.48);
  const sparks=batch('Luminous nectar at the growing tips',.27,0x8d370b);

  function spine(points,axis=front,twist=()=>0) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    return t=>{
      const p=curve.getPoint(t),D=curve.getTangent(t);
      const W=V().crossVectors(D,axis).normalize().applyAxisAngle(D,twist(t));
      const F=V().crossVectors(W,D);
      return {p,D,W,F};
    };
  }
  function shape(bin,path,N,K,radius,colorAt,weight,flatten=1) {
    let prev;
    for(let i=0;i<=K;i++){
      const t=i/K,{p,W,F}=path(t),r=radius(t),w=weight(t);
      const ring=[];
      for(let j=0;j<N;j++){
        const a=TAU*j/N;
        const q=p.clone().addScaledVector(W,sin(a)*r).addScaledVector(F,cos(a)*r*flatten);
        ring.push(bin.v(q,colorAt(t,a),j/N,t,w));
      }
      if(prev)bin.grid(prev,ring,true);
      if(!i||i===K){
        const pole=bin.v(p,colorAt(t,0),.5,t,w);
        for(let j=0;j<N;j++)bin.face(pole,ring[(j+(i?0:1))%N],ring[(j+(i?1:0))%N]);
      }
      prev=ring;
    }
  }

  // A photophore is a flared cup with a luminous annulus and a recessed throat.
  function cup({p,W,F,D},r,w,scale=1) {
    const R=r*.58*scale,N=9;
    const profile=[[.91,.58,0x30163b],[1.09,.983,0x6d2356],[.988,1.17,0xc74b6e],
      [.83,1.308,0xff9361],[.566,1.306,0xffde89],[.468,1.121,0xb33458]];
    const ring=(i,bin)=>{
      const [width,h,c]=profile[i];
      return Array.from({length:N},(_,j)=>{
        const a=j*TAU/N;
        const q=p.clone().addScaledVector(F,r*h).addScaledVector(W,R*width*cos(a)).addScaledVector(D,R*width*sin(a));
        return bin.v(q,tint(c).multiplyScalar(.91+.09*sin(a)),.5+.47*width*cos(a),.5+.47*width*sin(a),w);
      });
    };
    let last;
    for(let k=1;k<profile.length;k++){
      const bin=k===3||k===4?rim:flesh;
      const row=ring(k,bin);
      if(k===1||k===3||k===5)last=ring(k-1,bin);
      bin.grid(last,row,true);
      last=row;
    }
    const center=flesh.v(p.clone().addScaledVector(F,1.025*r),tint(0x3a1031),.5,.5,w);
    for(let j=0;j<N;j++)flesh.face(last[j],last[(j+1)%N],center);
  }
  function pigment({p,W,D,F},r,w,side) {
    const dir=W.clone().multiplyScalar(side*.755).addScaledVector(F,.6557).normalize();
    const axis=V().crossVectors(D,dir).normalize();
    const mid=p.clone().addScaledVector(dir,1.035*r);
    const m=stipe.v(mid,tint(0xbcffed),.5,.5,w);
    const ring=[];
    for(let k=0;k<7;k++){
      const a=k*TAU/7;
      const q=p.clone().addScaledVector(dir,.932*r).addScaledVector(D,.293*r*sin(a)).addScaledVector(axis,.21*r*cos(a));
      ring.push(stipe.v(q,tint(0x3fceb9),.5+.5*cos(a),.5+.5*sin(a),w));
    }
    for(let k=0;k<7;k++)stipe.face(m,ring[k],ring[(k+1)%7]);
  }
  function pearl({p,W,D,F},r,w) {
    const axis=t=>({p:p.clone().addScaledVector(D,(t-.5)*r*2.53),W,F});
    shape(sparks,axis,9,5,t=>r*Math.sqrt(.02+4*t*(1-t)),
      (t,a)=>ramp([[0,0xe4625a],[.42,0xffb050],[.76,0xffdc86],[1,0xffeee0]],t),()=>w);
  }

  // Thick basal haptera fork out from a common anchor, thinning as they touch bottom.
  for(let i=0;i<11;i++){
    const a=i*TAU/11+.09*sin(i*7),length=.257+.067*cos(i*2.21);
    const pad=(r,y,d=0)=>[sin(a+d)*r,y,cos(a+d)*r];
    const path=spine([pad(.05,.135),pad(.135,.101,.17),pad(length*.72,.044,-.08),
      pad(length*.91,.018,-.2),pad(length,.006,-.056)],V(0,1,0));
    shape(flesh,path,7,7,t=>.065*pow(1-t,1.46)+.005,
      (t,a)=>ramp([[0,0x402d69],[.58,0x45407f],[1,0x24767c]],t).multiplyScalar(.76+.24*cos(a)),()=>0,.86);
  }
  shape(flesh,t=>({p:V(0,t*.278,0),W:V(1,0,0),F:front}),14,7,
    t=>.092+.097*sin(PI*(t+.105)),
    (t,a)=>ramp([[0,0x1d2352],[.55,0x472e70],[1,0x754082]],t).multiplyScalar(1+.1*sin(5*a)),
    t=>t*.032,.89);

  // Free, folded blades behind the stipes. A pale central vein rides a raised keel.
  function leaf(points,width,phase,tilt,reach,steps=17) {
    const path=spine(points,front,t=>tilt+.52*sin(t*5.7+phase));
    let last;
    for(let i=0;i<=steps;i++){
      const t=i/steps,{p,W,F}=path(t),row=[];
      const w=width*(.008+pow(Math.max(0,sin(PI*t)),.86))*(.73+.36*t);
      for(let x of [-1,-.91,-.41,-.072,0,.072,.41,.91,1]) {
        const ripple=sin(phase+t*19+x*2.97),edge=Math.abs(x);
        const q=p.clone().addScaledVector(W,x*w*(1+.122*ripple*edge))
          .addScaledVector(F,w*(.39*edge*edge+.32*ripple*edge+.23*Math.max(0,1-edge*12)));
        const c=ramp(blade,t*.91+.047*sin(phase+x*3+t*6));
        if(x===0)c.lerp(tint(0x9ff3b0),.52*t+.105);
        if(edge===1)c.lerp(tint(0x72f7c0),.19+.32*t);
        c.multiplyScalar(.77+.2*x+.15*sin(t*12+phase+x*1.3));
        row.push(fins.v(q,c,(x+1)*.5,t,pow(t,1.33)*reach));
      }
      if(last)fins.grid(last,row);last=row;
    }
  }
  leaf([[-.06,.057,-.04],[-.33,.54,-.26],[-.28,1.04,-.24],[-.448,1.36,-.23],[-.527,1.66,-.144]],.148,.58,.34,.88);
  leaf([[.06,.06,-.08],[.27,.43,-.26],[.25,.87,-.35],[.465,1.142,-.308],[.512,1.362,-.26]],.165,2.4,-.63,.78);
  leaf([[-.1,.051,-.01],[-.455,.34,-.15],[-.81,.62,-.16],[-.955,.87,-.124],[-1.107,.996,-.07]],.121,3.91,-.18,.77);
  leaf([[.089,.07,-.001],[.488,.313,-.174],[.824,.567,-.25],[.902,.779,-.24],[1.063,.895,-.172]],.136,5.49,.38,.73);
  leaf([[.05,.057,-.06],[.053,.421,-.43],[-.17,.685,-.52],[-.081,1.092,-.55]],.163,4.18,-1.06,.68,14);
  leaf([[-.04,.062,.03],[-.264,.298,.18],[-.635,.212,.249],[-.831,.304,.196]],.104,3.08,-.2,.62,13);
  leaf([[.051,.052,.03],[.255,.266,.25],[.473,.183,.327],[.703,.23,.34]],.104,1.54,-.24,.57,13);

  // Membranous lateral laminae extend directly from the tentacle skin.
  function wing(path,radius,weight,side,start,stop,width,phase,count){
    let last;
    for(let i=0;i<=count;i++) {
      const u=i/count,t=start+(stop-start)*u,{p,W,D,F}=path(t),row=[];
      const wide=(.006+pow(Math.max(0,sin(u*PI)),.76))*width;
      for(let x of [0,.26,.64,.918,1]){
        const wave=sin(u*17+phase+x*2)+.37*sin(u*34+phase+1);
        const q=p.clone().addScaledVector(W,side*(.87*radius(t)+x*wide*(1+.185*wave)))
          .addScaledVector(F,(.34*wave-.22)*x*wide)
          .addScaledVector(D,(.27+.16*cos(u*11+phase))*x*wide);
        const c=ramp(blade,.21+.45*u+.26*x);
        c.lerp(tint(0x583088),Math.max(0,.7-x));
        if(x===1)c.lerp(tint(0x9af6bc),.54+.25*u);
        if(x===.64)c.lerp(tint(0x4be1c2),.115+.095*sin(u*27));
        c.multiplyScalar(.74+.19*wave+.08*side);
        row.push(fins.v(q,c,x,u,weight(t)+.092*x*wide/width));
      }
      if(last)fins.grid(last,row,false,side<0);last=row;
    }
  }
  function tentacle(points,base,phase,roll,range,flange,step,tiny=false) {
    const path=spine(points,front,t=>roll+.59*sin(t*8.3+phase)+.255*cos(t*13-phase));
    const radius=t=>base*(.066+.94*pow(1-t,1.05))*(1+.038*sin(15*t+phase));
    const weight=t=>pow(t,.94);
    shape(stipe,path,tiny?9:12,step,radius,(t,a)=>{
      const c=ramp(skin,t);
      c.multiplyScalar(.87+.14*cos(a)+.1*sin(3*a+t*10+phase));
      const stripe=pow(Math.abs(sin(a)),12);
      c.lerp(tint(0x67ddd4),stripe*(.16+.39*t));
      if(cos(a)<-.93)c.lerp(tint(0x59cfce),.16+.39*pow(Math.abs(sin(t*24+phase)),4));
      return c;
    },weight,.988);
    wing(path,radius,weight,1,.047,range,flange,phase+1,tiny?11:19);
    wing(path,radius,weight,-1,.032,range-.052,flange*.88,phase+2.61,tiny?11:19);
    let previous=null;
    for(let i=0;i<145;i++) {
      const t=.106+i*.00407,f=path(t),r=radius(t);
      if(previous&&f.p.distanceTo(previous)<r*(tiny?2.52:2.74))continue;
      cup(f,r,weight(t),.85+.17*sin(PI*t*1.3));
      if(!tiny&&t<.48)for(const sign of [-1,1])pigment(f,r,weight(t),sign);
      previous=f.p;
    }
    pearl(path(1),base*.187,1);
  }
  tentacle([[0,.046,-.025],[-.077,.378,-.056],[.085,.775,-.153],[.034,1.172,-.146],
    [-.143,1.54,-.063],[-.086,1.85,.016],[.142,2.01,.074],[.365,1.945,.078],[.434,1.784,.083],
    [.358,1.674,.109],[.229,1.69,.126],[.216,1.778,.145],[.266,1.811,.16]],
    .116,.38,.16,.51,.15,52);
  tentacle([[-.067,.046,.025],[-.194,.39,.047],[-.497,.635,.086],[-.674,.914,.079],
    [-.62,1.16,.114],[-.681,1.368,.07],[-.849,1.426,.085],[-.991,1.303,.116],
    [-.96,1.177,.145],[-.876,1.148,.166],[-.819,1.201,.188],[-.844,1.252,.199]],
    .099,2.03,-.07,.494,.124,42);
  tentacle([[.077,.049,.077],[.233,.409,.154],[.508,.592,.115],[.726,.835,.054],[.744,1.112,-.022],
    [.603,1.307,-.134],[.658,1.486,-.163],[.806,1.52,-.146],[.885,1.442,-.136],
    [.852,1.359,-.122],[.791,1.378,-.1]],
    .097,3.6,.27,.545,.114,42);
  tentacle([[-.053,.063,.088],[-.101,.217,.267],[-.296,.391,.39],[-.339,.623,.455],
    [-.266,.824,.47],[-.117,.859,.472],[-.048,.774,.46],[-.101,.685,.447],[-.165,.696,.428]],
    .077,.65,-.56,.483,.074,28,true);
  tentacle([[.055,.056,.083],[.145,.262,.26],[.364,.339,.359],[.651,.385,.395],
    [.83,.517,.411],[.95,.61,.458],[1.071,.594,.471],[1.102,.508,.439],[1.047,.443,.457]],
    .071,3.52,.5,.563,.066,28,true);
  for(const b of parts)b.finish();
  return root;
}
