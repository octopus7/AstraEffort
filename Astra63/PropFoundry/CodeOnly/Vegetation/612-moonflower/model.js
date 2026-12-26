import * as THREE from 'three';

// 달빛 초승달 꽃 • a pair of open crescent corollas and one furled bud.
// All three scapes and the basal leaf rosette grow from the origin, in meters.
export const view=[.265,.236,1];
const pi=Math.PI,tau=2*pi;
const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=x=>Math.max(0,Math.min(1,x));
const bez=(a,b,c,d)=>{
  const curve=new THREE.CubicBezierCurve3(a,b,c,d);
  return t=>curve.getPoint(t);
};
const axis=a=>v(Math.cos(a),0,Math.sin(a));
const wind=p=>Math.min(.81,Math.max(0,p.y*1.25));
const tint=(a,b,t)=>C(a).lerp(C(b),clamp(t));

class Fabric{
  p=[]; c=[]; uv=[]; w=[]; idx=[];
  // One indexed grid per blade, tube or petal. Every sample carries its own
  // attachment weight so different leaf and stem bends meet at the same value.
  weave(m,n,sample,pointed=false){
    let prev;
    for(let i=0;i<=m;i++){
      const row=[],tip=pointed&&(i===0||i===m);
      for(let j=0;j<=n;j++){
        if(tip&&j>0){row.push(row[0]);continue}
        const t=i/m,s=tip?.5:j/n;
        const [p,c,w]=sample(t,s,i,j);
        row.push(this.w.length);
        this.p.push(p.x,Math.max(0,p.y),p.z);this.c.push(c.r,c.g,c.b);
        this.uv.push(t,s);this.w.push(clamp(w));
      }
      if(prev)for(let j=0;j<n;j++){
        if(prev[j]!==prev[j+1])this.idx.push(prev[j],row[j],prev[j+1]);
        if(row[j]!==row[j+1])this.idx.push(prev[j+1],row[j],row[j+1]);
      }
      prev=row;
    }
  }
  strand(path,width,color,weight,count=10,sides=6){
    let x,y;
    this.weave(count,sides,(t,s,i,j)=>{
      if(j===0){
        const dir=path(clamp(t+.001)).sub(path(clamp(t-.001))).normalize();
        if(!x)x=Math.abs(dir.z)<.89?v(0,0,1):v(0,1,0);
        y=dir.clone().cross(x).normalize();x=y.clone().cross(dir).normalize();
      }
      const r=width(t),p=path(t).addScaledVector(x,r*Math.cos(s*tau)).addScaledVector(y,r*Math.sin(s*tau));
      return [p,color(t,s),weight(t)];
    });
  }
  add(group,name,roughness,metalness=0,glow='#000000',power=0){
    const g=new THREE.BufferGeometry();
    for(const [k,arr,stride] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2],['windWeight',this.w,1]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(arr,stride));
    g.setIndex(this.idx);g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness,metalness,emissive:glow,emissiveIntensity:power});
    m.name=name;group.add(new THREE.Mesh(g,m));
  }
}

export function createProp(){
  const root=new THREE.Group(),greens=new Fabric(),iris=new Fabric(),silk=new Fabric(),gold=new Fabric();
  let seed=167612;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);

  function stalk(path,r,steps){
    greens.strand(path,t=>r*(1-.43*t+.32*t**7),(t,s)=>{
      const k=.45+.28*Math.cos(tau*(s+.22*t));
      return tint('#184247','#58ae8b',k).lerp(C('#6860a7'),t**4*.94);
    },t=>wind(path(t)),steps,8);
  }

  // A blade bends upward at the petiole and rolls around the midrib toward
  // the point. The branching veins are narrow strips following the same skin.
  function leaf(start,angle,length,lift,tip,width,tilt,variant){
    const d=axis(angle),side=axis(angle+pi/2),up=v(0,1,0);
    const bend=length*(rnd()-.5)*.38,twist=(rnd()-.44)*1.25;
    const path=bez(start,start.clone().addScaledVector(d,length*.18).addScaledVector(up,lift*.92),
      start.clone().addScaledVector(d,length*.8).addScaledVector(side,bend).addScaledVector(up,lift),
      start.clone().addScaledVector(d,length).addScaledVector(side,bend*.61).addScaledVector(up,tip));
    const weight=t=>mix(wind(start),1,t**1.28);
    function blade(t,q,dz=0){
      const dir=path(clamp(t+.001)).sub(path(clamp(t-.001))).normalize();
      const cross=side.clone().applyAxisAngle(dir,tilt+twist*t*t+.13*Math.sin(pi*t*2));
      const normal=cross.clone().cross(dir).normalize();
      const scale=width*(.019+Math.sin(pi*t)**.82*(1.13-.35*t));
      const h=(.12-.31*Math.abs(q)+.36*q*q+.048*Math.sin(9*t+q)*q*q)*scale;
      return path(t).addScaledVector(cross,q*scale).addScaledVector(normal,h+dz);
    }
    const light=['#33a498','#4aadb3','#4377aa','#53b490'][variant%4];
    const blue=['#0b4749','#10545f','#263d65','#18524e'][variant%4];
    const spacing=[-1,-.634,-.237,-.046,0,.046,.237,.634,1];
    greens.weave(14,8,(u,s,i,j)=>{
      const q=spacing[j],t=u+.18*Math.abs(q)*Math.sin(pi*u);
      const c=tint('#12313a',blue,Math.min(1,t*4));
      c.lerp(C(light),clamp(t*.72+.15*Math.cos(q*6+t*3)-.18*q));
      if(Math.abs(q)>.96)c.lerp(C('#83d9bb'),.24+t*.29);
      if(q===0)c.lerp(C('#bee7ae'),.24+.59*t);
      if(i%3===1)c.lerp(C('#a3e3cc'),.145*(1-Math.abs(q)));
      return [blade(t,q),c,weight(t)];
    });
  }

  for(let i=0;i<11;i++){
    const a=i*2.399+.096,low=i<6;
    const r=low?.264+.063*rnd():.14+.105*rnd();
    const h=low?.153+.099*rnd():.221+.117*rnd();
    const end=low?.035+.058*rnd():.11+.174*rnd();
    leaf(v(),a,r,h,end,low?.041+.014*rnd():.033+.013*rnd(),(rnd()-.5)*1.14,i);
  }
  // A ribbed sepal or a narrow petal, grown along a curved midline.
  function lance(path,side,normal,width,depth,colors,w,n=10){
    iris.weave(n,4,(t,s)=>{
      const q=s*2-1,f=.008+Math.sin(pi*t)**.73*(1.26-.66*t);
      const p=path(t).addScaledVector(side,q*f*width).addScaledVector(normal,depth*f*(.43-q*q));
      const c=tint(colors[0],colors[1],t*.92+.11*q);
      if(q===0)c.lerp(C(colors[2]),.49);
      if(Math.abs(q)>.99)c.lerp(C(colors[2]),.22+.23*t);
      return [p,c,w(t)];
    });
  }

  function flower(center,R,yaw,pitch,turn,mirror,control1,control2){
    const horizontal=v(Math.cos(yaw),0,-Math.sin(yaw));
    const face=v(Math.sin(yaw),0,Math.cos(yaw));
    const Y=v(0,Math.cos(pitch),0).addScaledVector(face,-Math.sin(pitch));
    const Z=horizontal.clone().cross(Y);
    const X=horizontal.clone().multiplyScalar(mirror);
    const world=(x,y,z)=>center.clone().addScaledVector(X,R*(x*Math.cos(turn)-y*Math.sin(turn)))
      .addScaledVector(Y,R*(x*Math.sin(turn)+y*Math.cos(turn))).addScaledVector(Z,R*z);
    const d=.413,r=.85,cosA=(1-r*r+d*d)/(2*d);
    const outer=Math.acos(cosA),inner=Math.acos((cosA-d)/r);
    const junction=(pi/2+turn-outer)/(tau-2*outer);
    function petal(t,s,side=1){
      const ao=mix(tau-outer,outer,t),ai=mix(tau-inner,inner,t),k=Math.sin(pi*t);
      const x=mix(Math.cos(ao),d+r*Math.cos(ai),s);
      const y=mix(Math.sin(ao),r*Math.sin(ai),s);
      const cup=.154*Math.sin(pi*s)**.75*(1+.064*Math.cos(5*pi*s))+.079*s*s;
      return world(x,y,.06*Math.sin(tau*t)+.13*(1-t)**4-.073*t**5+(side*cup-.038*s)*k);
    }
    const rootPoint=petal(junction,.041,-1);
    const stem=bez(v(),control1,control2,rootPoint);
    stalk(stem,R*.061,21);
    const w0=wind(rootPoint),pw=t=>mix(w0,1,Math.abs(t-junction)/(t>junction?1-junction:junction));
    if(mirror===1){
      leaf(stem(.5),2.83,.151,.143,.178,.033,-.53,1);
      leaf(stem(.635),.41,.116,.075,.121,.023,.48,2);
    }else{
      leaf(stem(.54),-.44,.187,.119,.126,.033,.25,0);
      leaf(stem(.72),.91,.122,.086,.072,.027,-.26,2);
    }
    // Thin, solid crescent. Close the two curved halves at the inner lip.
    for(const side of [-1,1]){
      silk.weave(34,12,(t,s)=>{
        const cool=side>0?'#574db1':'#5347a4';
        const c=tint(cool,'#64a7d9',s*2.13+.17*Math.sin(pi*t));
        c.lerp(C(side>0?'#f6e3bb':'#b1d3e8'),clamp((s-.38)*1.72+.32*Math.abs(2*t-1)));
        c.lerp(C('#efd58b'),.36*s**8);
        c.multiplyScalar(.91+.055*Math.cos(6*pi*s));
        return [petal(t,s,side),c,pw(t)];
      },true);
    }
    silk.weave(34,1,(t,s)=>[petal(t,1,2*s-1),C('#ffc575'),pw(t)],true);
    gold.strand(t=>petal(t,.993,1),t=>R*(.0012+.016*Math.sin(pi*t)**.64),
      t=>tint('#e29736','#fff2b0',t),pw,34,5);
    for(const s of [.192,.343]){
      silk.weave(23,1,(t,u)=>{
        const a=t*.855+.068,b=s+.032*Math.sin(t*pi)+(u-.5)*.021*Math.sin(pi*t);
        return [petal(a,b).addScaledVector(Z,R*.0036),C('#9ddbea'),pw(a)];
      },true);
    }
    // Pearl-colored spots along the throat, nestled against the outer folds.
    for(const [u,q,size] of [[.132,.39,.014],[.155,.53,.018],[.185,.46,.024],
      [.439,.42,.019],[.481,.375,.025],[.522,.483,.013],[.532,.299,.018],[.589,.241,.011]]){
      const center=petal(u,q).addScaledVector(Z,.001*R);
      silk.weave(4,6,(t,s)=>{
        const r=size*(.004+.996*Math.sin(pi*t)),a=s*tau;
        const p=center.clone().addScaledVector(X,R*r*Math.cos(a)).addScaledVector(Y,R*r*Math.sin(a))
          .addScaledVector(Z,R*size*.69*Math.cos(pi*t));
        return [p,tint('#ffeab2','#96c9ea',t),pw(u)];
      });
    }

    // The outer tepals fold around the crescent instead of encircling its opening.
    const colors=['#373774','#7c9ee7','#a3ebef'],lavender=['#483781','#9b81d8','#d8bcff'];
    function bract(at,s,reach,z,broad,palette,tilt){
      const end=petal(at,s).addScaledVector(X,reach*R).addScaledVector(Z,z*R);
      const mid=petal(mix(junction,at,.58),.13).addScaledVector(X,reach*R*.9).addScaledVector(Z,z*R*1.46);
      const from=rootPoint.clone().addScaledVector(Y,-.044*R);
      const path=bez(from,from.clone().addScaledVector(Y,R*.18).addScaledVector(X,R*reach).addScaledVector(Z,.22*R*Math.sign(z)),mid,end);
      const side=Z.clone().cross(end.clone().sub(from)).normalize().applyAxisAngle(end.clone().sub(from).normalize(),tilt);
      lance(path,side,Z,broad*R,.085*R,palette,t=>mix(w0,pw(at),t));
    }
    bract(.58,.06,-.217,-.18,.159,lavender,.27);
    bract(.482,.012,-.261,-.085,.19,colors,-.12);
    bract(.073,.105,.156,-.12,.153,lavender,.3);
    bract(.551,.137,-.024,.13,.129,colors,.08);
    bract(.119,.035,.054,.132,.135,colors,-.18);
    bract(.372,.388,-.136,.224,.147,lavender,.23);
    bract(.262,.632,.116,.202,.108,colors,-.3);

    // Slender filaments carry one luminous, star-ridged stigma and two grains.
    function pistil(x,y,z,h,a,main){
      const base=petal(.309,.687).addScaledVector(Z,-.092*R),top=world(x,y,z);
      const path=bez(base,world(-.17,-.49,.22),world(x-.096,y-.16,z+.051),top);
      const weight=t=>mix(w0,.993,t);
      gold.strand(path,t=>R*a*(.184-.098*t),t=>tint('#ae582a','#f8cd64',t),weight,13,5);
      const H=R*h,A=R*a;
      gold.weave(main?12:8,main?12:8,(t,s)=>{
        const u=tau*s,burst=main?.49+.62*Math.pow(Math.abs(Math.cos(u*2)),6):1;
        const r=A*Math.max(.008,main?.19*Math.sin(pi*t)+.85*Math.sin(pi*t)**9:Math.sin(pi*t)**.68)*burst;
        const p=top.clone().addScaledVector(Y,H*(2*t-.60)).addScaledVector(X,r*Math.cos(u)).addScaledVector(Z,r*Math.sin(u));
        return [p,tint('#f8ab3d','#fff9c2',t*1.52),weight(1)];
      });
    }
    pistil(.198,.034,.04,.169,.133,true);
    pistil(.362,-.315,.084,.058,.043,false);
    pistil(-.074,.135,.094,.056,.038,false);
    return stem;
  }
  flower(v(-.066,.66,.009),.171,.176,.17,.584,1,v(.046,.16,-.051),v(-.213,.32,-.045));
  flower(v(.216,.442,.085),.116,.619,.275,.701,-1,v(.045,.1,.022),v(.272,.171,.025));

  // Closed bud. The gold seams between indigo sepals follow the turn of its tip.
  const base=v(-.254,.366,.061);
  const branch=bez(v(),v(-.042,.156,.032),v(-.205,.174,.067),base);
  stalk(branch,.0064,18);
  leaf(branch(.636),2.47,.114,.098,.118,.025,.1,3);
  const B=v(-.429,.887,.167).normalize(),U=v(0,0,1).cross(B).normalize(),V=B.clone().cross(U);
  const bud=t=>base.clone().addScaledVector(B,.131*t).addScaledVector(U,-.028*t**3);
  const bw=t=>mix(wind(base),1,t);
  silk.weave(11,15,(t,s)=>{
    const a=tau*s+1.1*t,r=.001+.036*Math.sin(pi*t)**.86*(1.39-.93*t)*(.923+.08*Math.cos(5*tau*s));
    const p=bud(t).addScaledVector(U,r*Math.cos(a)).addScaledVector(V,r*Math.sin(a));
    return [p,tint('#7471cf','#fff2b4',t*1.3),bw(t)];
  });
  for(let i=0;i<5;i++){
    const dir=t=>U.clone().multiplyScalar(Math.cos(tau*i/5+t)).addScaledVector(V,Math.sin(tau*i/5+t));
    const k=.618+.187*rnd();
    const path=t=>bud(t*k).addScaledVector(dir(t),.001+.039*Math.sin(pi*t*k)**.835*(1.408-.93*t*k)+.009*t**5);
    lance(path,B.clone().cross(dir(.45)),dir(.56),.023,.012,['#213d66','#8983da','#5abfb5'],t=>bw(t*k),9);
  }
  greens.add(root,'Night jade foliage and silver leaf ribs',.59,.021);
  iris.add(root,'Blue violet calyx and curled tepals',.52,.033);
  silk.add(root,'Pearl blue moon petals',.48,.047,'#90b5ff',.114);
  gold.add(root,'Honey pollen and luminous inner arcs',.39,.048,'#ffc450',.355);
  return root;
}
