import * as THREE from 'three';

// 웰위치아 · a mature, cone-bearing Welwitschia mirabilis.
// The two continuous basal leaves divide into long weather-torn ribbons.
export const view = [0.24,0.99,1];

export function createProp() {
  const plant=new THREE.Group();
  plant.name='웰위치아';
  const V=THREE.Vector3,C=THREE.Color,pi=Math.PI,tau=2*pi;
  const up=new V(0,1,0),front=new V(0,0,1);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=t=>Math.min(1,Math.max(0,t));
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  const shade=(c,t)=>c.clone().multiplyScalar(t);
  let seed=821584;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*random();
  function batch(name,roughness) {
    const pos=[],tints=[],uv=[],weights=[],ids=[];
    const add=(p,c,u,v,w)=>{
      pos.push(p.x,p.y,p.z);
      tints.push(c.r,c.g,c.b);
      uv.push(u,v);
      weights.push(clamp(w));
      return weights.length-1;
    };
    function join(a,b,closed=false,flip=false) {
      for (let i=0;i<a.length-(closed?0:1);i++) {
        const j=(i+1)%a.length;
        if(flip) ids.push(a[i],b[i],b[j],a[i],b[j],a[j]);
        else ids.push(a[i],a[j],b[j],a[i],b[j],b[i]);
      }
    }
    function finish() {
      const g=new THREE.BufferGeometry();
      for(const [name,data,size] of [['position',pos,3],['color',tints,3],['uv',uv,2],['windWeight',weights,1]])
        g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
      g.setIndex(ids);
      g.computeVertexNormals();
      const material=new THREE.MeshStandardMaterial({
        name,vertexColors:true,side:THREE.DoubleSide,roughness,
      });
      plant.add(new THREE.Mesh(g,material));
    }
    return {add,join,finish,ids};
  }
  const leaf=batch('Welwitschia | waxy blue-green blades and dry split ends',0.71);
  const wood=batch('Welwitschia | cracked caudex and cone stalks',0.92);
  const cones=batch('Welwitschia | coral strobili and straw-edged bracts',0.78);

  // Sweep an irregular solid along its growth axis. Bark grooves stay aligned
  // between adjacent rows even as the stem bends and changes thickness.
  function solid(pool,path,radii,colors,wind,n,depth=1,groove=0,angle=0) {
    let prev,first;
    const phase=random()*tau;
    for(let i=0;i<path.length;i++) {
      const p=path[i],t=path[Math.min(path.length-1,i+1)].clone()
        .sub(path[Math.max(i-1,0)]).normalize();
      const X=t.clone().cross(front).normalize(),Z=t.clone().cross(X);
      const ring=[];
      for(let j=0;j<n;j++) {
        const a=angle+tau*j/n;
        const stria=Math.cos(11*a+phase+0.31*i)*0.61+Math.sin(5*a+phase)*0.35;
        const r=radii[i]*(1+groove*stria);
        const q=p.clone().addScaledVector(X,r*Math.cos(a)).addScaledVector(Z,r*depth*Math.sin(a));
        if(i===0 && p.y===0) q.y=0;
        const c=shade(colors[i],1+groove*(stria*2.5-0.34));
        ring.push(pool.add(q,c,j/n,i/(path.length-1),wind[i]));
      }
      if(prev) pool.join(prev,ring,true);
      else first=ring;
      prev=ring;
    }
    const l=path.length-1;
    for(const i of [0,l]) {
      const p=pool.add(path[i],colors[i],0.5,0.5,wind[i]);
      const ring=i===0?first:prev;
      for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        if(i===0) pool.ids.push(p,ring[k],ring[j]);
        else pool.ids.push(p,ring[j],ring[k]);
      }
    }
  }
  const umber=new C('#573025'),oak=new C('#8d5131'),cork=new C('#b17645');
  const sand=new C('#b68a55'),rust=new C('#9f412e');
  solid(wood,[new V(0,0,0),new V(0,0.055,0),new V(-0.005,0.14,0),
    new V(0,0.201,0),new V(0,0.245,0),new V(0,0.267,0)],
    [0.144,0.172,0.191,0.219,0.194,0.143],
    [shade(umber,0.72),umber,oak,cork,oak,umber],[0,0,0,0,0,0],28,1.62,0.103);
  // The old, dead growing apex remains as two corrugated corky lips.
  for(const s of [-1,1]) {
    for(let i=0;i<5;i++) {
      const z=(i-2)*0.111, f=1-0.105*Math.abs(i-2);
      const x=s*(0.072+between(-0.01,0.01)),h=between(0.278,0.303);
      solid(wood,[new V(x,0.201,z),new V(x,0.266,z),new V(x*1.05,h-0.017,z),
        new V(x*0.97,h,z)],[0.074*f,0.085*f,0.076*f,0.054*f],
        [umber,shade(umber,.78),oak,shade(sand,between(0.65,0.92))],[0,0,0,0],12,1.17,0.21,0.46*i);
    }
  }
  // Short, old leaf scars protecting the bottom of the crown.
  for(let j=0;j<17;j++) {
    const a=tau*j/17;
    const x=Math.cos(a),z=1.65*Math.sin(a);
    const R=between(0.197,0.226),w=between(0.029,0.044);
    solid(wood,[new V(0.139*x,0.052,0.139*z),new V(0.177*x,0.116,0.177*z),
      new V(R*x,0.177,R*z),new V((R+0.016)*x,between(0.193,0.217),(R+0.016)*z)],
      [w*0.3,w,w*0.88,w*0.37],[umber,oak,cork,sand],[0,0,0,0],6,1.04,0.12,a);
  }

  // Each control point is local distance, height, depth and twist in degrees.
  // The rolling of each strip is independent of the curvature of its path.
  const paths=[
    [
      [[.421,.339,-.483,14],[.39,.23,-.76,23],[.21,.091,-.93,9],[.02,.053,-.907,-20],[-.13,.113,-.809,-54]],
      [[.467,.449,-.326,-16],[.571,.459,-.519,-47],[.661,.216,-.695,-69],[.61,.083,-.821,-17],[.51,.066,-.943,19],[.39,.152,-.972,47]],
      [[.533,.341,-.156,10],[.692,.163,-.219,13],[.864,.058,-.417,6],[1.038,.081,-.537,-26],[1.136,.167,-.457,-73],[1.102,.254,-.355,-106]],
      [[.473,.437,.061,4],[.668,.477,.042,28],[.824,.241,.017,44],[.967,.095,-.111,21],[1.175,.069,-.076,9],[1.313,.162,.067,-36],[1.305,.242,.174,-54]],
      [[.497,.287,.247,7],[.651,.136,.256,24],[.76,.065,.367,14],[.941,.061,.417,-24],[1.063,.146,.352,-84],[1.136,.159,.224,-107]],
      [[.446,.329,.454,22],[.514,.257,.603,29],[.426,.147,.738,38],[.262,.062,.811,51],[.097,.049,.791,39],[-.059,.136,.68,13]],
    ],[
      [[.425,.291,-.453,-9],[.524,.143,-.613,14],[.482,.067,-.732,65],[.354,.083,-.788,98],[.239,.17,-.885,70],[.278,.216,-.974,27]],
      [[.478,.345,-.247,6],[.658,.247,-.362,-22],[.794,.105,-.576,-64],[.721,.084,-.801,-108],[.568,.183,-.925,-154]],
      [[.572,.435,-.175,13],[.823,.464,-.196,16],[.95,.318,-.34,9],[1.087,.185,-.175,36],[1.139,.084,.022,27],[1.283,.114,.169,-35],[1.368,.211,.121,-58]],
      [[.532,.337,.045,27],[.706,.14,.01,36],[.859,.064,-.025,3],[.961,.091,.113,-32],[.973,.264,.249,-67],[.936,.313,.308,-82]],
      [[.471,.428,.211,-10],[.618,.532,.273,-5],[.749,.415,.413,8],[.806,.224,.557,39],[.707,.084,.655,68],[.541,.063,.714,83],[.453,.147,.824,99]],
      [[.434,.31,.454,14],[.38,.229,.61,-19],[.218,.136,.73,-47],[.173,.072,.912,-46],[.337,.051,1.004,-5],[.528,.116,.971,31],[.574,.199,.951,57]],
    ],
  ];
  const starts=[-.374,-.257,-.134,.004,.135,.258,.374];
  const us=[0,.047,.182,.207,.347,.49,.546,.721,.753,.953,1];
  const ridges=[.71,1.07,.85,1.18,.93,.81,1.14,.83,1.15,1.01,.69];
  const baseGreen=new C('#40572d'),young=new C('#779646'),sage=new C('#477d4a');
  const jade=new C('#295f55'),sea=new C('#4f7655'),straw=new C('#bb7f39');
  const dry=new C('#99552a'),sun=new C('#e6bc69');
  function ribbon(side,k,controls) {
    const lo=starts[k],hi=starts[k+1],w=hi-lo,z0=(lo+hi)/2;
    const m=side===1?0:1;
    const height=z=>0.327-0.29*z*z+0.012*Math.sin(8*z+m)+m*0.008;
    const base=new V(.338,height(z0),z0);
    const pts=[new V(.199,height(z0)-.036,z0*.91),base,...controls.map(q=>new V(q[0],q[1],q[2]))];
    const curve=new THREE.CatmullRomCurve3(pts);
    const rolls=[0,...controls.map(q=>q[3]*pi/180)];
    const N=Math.ceil((curve.getLength()-.14)*21)+5;
    const tint=between(0.81,1.11);
    const phase=random()*tau;
    const dryAt=between(0.617,0.874)-(k===2||k===5?0.085:0), shadeAt=between(0.23,0.37);
    const endThickness=between(0.52,0.83);
    const middle=jade.clone().lerp(sea,between(0.05,0.89));
    const frayAt=N-5;
    let old,oldTips,previousT,axis=front.clone();
    const forks=[[0,3],[3,7],[7,10]];
    const breaks=forks.map(()=>between(0.006,0.095));
    for(let i=-4;i<=N;i++) {
      const t=Math.max(i,0)/N,b=clamp((i+4)/4);
      let center,a,f,n,spread;
      if(i<0) {
        center=new V(lerp(.152,.338,b),0,z0);
      } else {
        const q=t*controls.length;
        const along=(q+1)/(controls.length+1);
        center=curve.getPoint(along);
        const j=Math.min(rolls.length-2,Math.floor(q));
        const angle=lerp(rolls[j],rolls[j+1],q-j);
        f=curve.getTangent(along);
        if(previousT) axis.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(previousT,f));
        else axis=front.clone().addScaledVector(f,-front.dot(f)).normalize();
        previousT=f;
        a=axis.clone().applyAxisAngle(f,angle);
        n=a.clone().cross(f).normalize();
        spread=1+0.53*Math.sin(t*pi)+0.07*Math.sin(t*15+phase)-
          (1-endThickness)*ease((t-0.64)/0.36);
      }
      const tip=clamp((i-frayAt)/5);
      function crossSection(idx,branch) {
        const u=us[idx],h=u-0.5,z=z0+w*h;
        const corrugation=0.0026*Math.sin((u*3.83+0.107)*tau+0.61*t);
        const p=new V(.152+.186*b,lerp(.223-0.21*z*z,height(z),b)+.012*Math.sin(b*pi),z*(0.85+0.15*b));
        if(i>0) {
          const q=center.clone().addScaledVector(a,w*h*spread)
            .addScaledVector(n,corrugation + h*h*(.044+.021*Math.cos(t*14+phase))-.004);
          const baseEase=ease(t/0.122);
          p.set(center.x,center.y+height(z)-height(z0),center.z+w*h);
          p.lerp(q,baseEase);
          if(tip>0) {
            p.addScaledVector(f,-tip*breaks[branch]+0.009*tip*Math.sin(idx*4.7+phase))
              .addScaledVector(a,(branch-1)*.032*tip*tip)
              .addScaledVector(n,.026*Math.sin(phase+branch*2.7)*tip*tip);
          }
        }
        p.x*=side;
        if(p.y<.062) p.y=0.005+0.057*Math.exp((p.y-.062)/.057);
        let color;
        if(i<0) color=baseGreen.clone().lerp(young,ease(b));
        else {
          color=young.clone().lerp(sage,ease(t/shadeAt)).lerp(middle,ease((t-.08)/.46));
          const age=t+.053*Math.sin(phase+u*8)+.029*Math.cos(21*u)+0.1*Math.pow(2*h,6);
          color.lerp(straw,ease((age-dryAt+.055)/.14));
          color.lerp(dry,ease((age-dryAt-.027)/.16)*0.81);
          if(idx===0||idx===10) color.lerp(sun,0.24+0.42*t);
          if(n.y<0) color.multiplyScalar(1+0.22*n.y);
          if(tip>0) color.lerp(sun,0.12+0.26*tip);
        }
        color.multiplyScalar(lerp(1,tint*ridges[idx],ease((i+4)/7))*(1+.044*Math.cos(phase+14*t)));
        const wind=i<0?0.041*b:.041+.959*Math.pow(t,1.17);
        return leaf.add(p,color,u,(i+4)/(N+4),wind);
      }
      if(i<=frayAt) {
        const row=us.map((_,idx)=>crossSection(idx,1));
        if(old) leaf.join(old,row,false,side<0);
        old=row;
        if(i===frayAt) oldTips=forks.map(([l,h])=>row.slice(l,h+1));
      } else {
        for(let b=0;b<3;b++) {
          const row=[];
          for(let idx=forks[b][0];idx<=forks[b][1];idx++) row.push(crossSection(idx,b));
          leaf.join(oldTips[b],row,false,side<0);
          oldTips[b]=row;
        }
      }
    }
  }
  paths.forEach((side,i)=>side.forEach((path,k)=>ribbon(i?1:-1,k,path)));

  // Narrow lateral shreds of the original pair have weathered more than
  // the broad central strips. Their old ends curl back beneath the canopy.
  function shred(control,width,age) {
    const path=new THREE.CatmullRomCurve3(control.map(p=>new V(...p)));
    const turns=control.map(p=>p[3]*pi/180);
    const steps=30;
    const oldGreen=new C('#637238'), strawShade=new C('#ae7438');
    let prev,axis,tangent;
    for(let i=0;i<=steps;i++) {
      const t=i/steps,q=t*(control.length-1),j=Math.min(Math.floor(q),control.length-2);
      const p=path.getPoint(t),f=path.getTangent(t);
      if(!axis) axis=f.clone().cross(up).normalize();
      else axis.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(tangent,f));
      tangent=f;
      const a=axis.clone().applyAxisAngle(f,lerp(turns[j],turns[j+1],q-j));
      const n=a.clone().cross(f).normalize();
      const W=width*(0.72+0.32*Math.sin(t*6.4+0.3)+0.36*Math.sin(t*pi)-0.46*ease((t-.82)/.18));
      const row=[];
      for(let l=0;l<=4;l++) {
        const u=l/4;
        const Q=p.clone().addScaledVector(a,W*(u-.5))
          .addScaledVector(n,0.009*(l%2)-0.004);
        if(Q.y<.026) Q.y=.002+.024*Math.exp((Q.y-.026)/.024);
        const c=baseGreen.clone().lerp(oldGreen,ease(t/.3))
          .lerp(strawShade,ease((t-age+0.061*Math.sin(9*u))/.26))
          .lerp(sun,ease((t-.73)/.27)*.53);
        row.push(leaf.add(Q,shade(c,[.62,.96,.77,1.28,.81][l]),u,t,Math.pow(t,1.3)));
      }
      if(prev) leaf.join(prev,row);
      prev=row;
    }
  }
  shred([[-.161,.231,.091,0],[-.392,.19,.122,15],[-.605,.112,.138,-24],[-.776,.065,.165,-5],
    [-.95,.074,.227,41],[-1.055,.155,.138,59],[-1.093,.21,.084,91],
    [-1.136,.22,-.007,64],[-1.212,.184,-.125,17]],.102,.38);
  shred([[-.142,.237,-.236,0],[-.283,.191,-.361,-19],[-.41,.088,-.54,11],
    [-.424,.055,-.71,-28],[-.574,.069,-.826,-41],[-.73,.105,-.84,-72],
    [-.903,.14,-.802,-109],[-.992,.104,-.663,-136]],.099,.46);
  shred([[.17,.233,.208,0],[.363,.206,.319,13],[.446,.092,.481,25],
    [.454,.061,.584,-25],[.378,.12,.655,-69],[.299,.178,.611,-83],
    [.247,.2,.511,-52],[.164,.193,.453,7],[.039,.174,.482,48]],.097,.54);
  shred([[.162,.243,-.187,0],[.392,.279,-.197,-13],[.57,.232,-.165,-45],
    [.757,.173,-.223,-34],[.901,.098,-.271,-1],[1.004,.068,-.432,24],
    [1.015,.057,-.584,4],[.943,.102,-.699,-55],[.907,.164,-.734,-100]],.093,.51);
  shred([[.15,.239,-.24,0],[.315,.218,-.371,28],[.313,.121,-.537,16],
    [.198,.061,-.621,43],[.113,.077,-.628,59],[.041,.18,-.583,27],
    [-.019,.232,-.47,11]],.083,.39);
  shred([[-.154,.215,.248,0],[-.238,.171,.387,9],[-.33,.113,.523,12],[-.47,.061,.581,21],
    [-.628,.054,.658,38],[-.808,.079,.623,62],[-.852,.156,.561,29]],.107,.45);

  // Female cones with opposite pairs of broad, overlapping, papery scales.
  const seedRed=new C('#a13129'),coral=new C('#d95834'),apricot=new C('#f79550');
  const blush=new C('#ffd186'),shell=new C('#b04337');
  function cone(p,axis,length,radius,shadeFactor) {
    const f=axis.clone().normalize();
    const x=f.clone().cross(front).normalize(),z=f.clone().cross(x);
    const a0=random()*pi;
    const center=t=>p.clone().addScaledVector(f,length*t);
    const R=t=>radius*(0.47+0.49*Math.sin(pi*clamp(t)))*lerp(1,0.73,t);
    const levels=[0,.17,.38,.6,.79,.94,1];
    const wind=t=>.22+t*.08;
    solid(cones,levels.map(center),levels.map(t=>R(t)*.91),
      [rust,seedRed,shell,coral,coral,apricot,blush],levels.map(wind),8,1,0.025,a0);
    for(let level=0;level<9;level++) {
      const t=level/9;
      for(let i=0;i<2;i++) {
        const a=a0+level*pi*.5+i*pi;
        const face=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a));
        const side=z.clone().multiplyScalar(Math.cos(a)).addScaledVector(x,-Math.sin(a));
        const c=coral.clone().lerp(apricot,0.51*t).multiplyScalar(shadeFactor);
        const edge=apricot.clone().lerp(blush,between(.2,.74));
        function v(u,h,r,color) {
          const l=t+h;
          const q=center(l).addScaledVector(face,R(l)*r).addScaledVector(side,R(l)*u);
          return cones.add(q,color,0.5+u*0.5,h/.19,wind(l));
        }
        const j=v(0,0,.68,seedRed);
        v(-.92,.066,.33,shell); v(.92,.066,.33,shell);
        v(-.91,.155,.73,c); v(.91,.155,.73,c);
        v(0,.135,1.28,c);
        v(-.68,.172,.93,edge); v(.68,.172,.93,edge);
        v(0,.205,1.19,edge);
        for(const id of [0,2,5,0,5,1,1,5,3,5,2,4,3,5,6,5,4,7,6,5,8,5,7,8])
          cones.ids.push(j+id);
      }
    }
  }
  function stalk(start,junction,heads) {
    const p=new V(...start),q=new V(...junction);
    solid(wood,[p,p.clone().lerp(q,.6),q],[.017,.013,.012],[oak,rust,cork],[0,.05,.117],7,1,.032);
    for(const [x,y,z,len,r] of heads) {
      const a=new V(x,y,z);
      const b=q.clone().lerp(a,.45);
      b.y-=.015;
      solid(wood,[q,b,a],[.012,.009,.011],[cork,rust,oak],[.117,.162,.22],6);
      const axis=a.clone().sub(b).normalize().lerp(up,.39).normalize();
      cone(a,axis,len,r,between(.88,1.04));
    }
  }
  stalk([-.105,.239,-.171],[-.107,.389,-.157],[
    [-.175,.453,-.194,.145,.045],[-.064,.512,-.157,.166,.051],[-.13,.473,-.067,.138,.039],
  ]);
  stalk([.093,.246,.102],[.121,.367,.088],[
    [.174,.433,.025,.147,.045],[.159,.476,.139,.169,.054],
  ]);
  stalk([-.026,.238,.207],[-.023,.348,.252],[
    [-.079,.412,.287,.128,.041],[.015,.39,.306,.113,.038],
  ]);
  leaf.finish();
  wood.finish();
  cones.finish();
  return plant;
}
