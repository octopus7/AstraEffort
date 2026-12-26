// 열대 여행자나무 | Ravenala madagascariensis. The leaf fan spreads in XY,
// broadside towards +Z. Plant at the foot of the scarred stem, y=0.
import * as THREE from 'three';

export const view = [.235,.146,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='열대 여행자나무';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  const mix=(a,b,t)=>a+(b-a)*t;
  const colorMix=(a,b,t)=>a.clone().lerp(b,t);
  const shade=(a,t)=>a.clone().multiplyScalar(t);
  const clamp=t=>Math.min(1,Math.max(0,t));
  const tau=Math.PI*2, rad=Math.PI/180;
  const {sin,cos,pow}=Math;
  const Z=V(0,0,1);
  const along=(p,d,l)=>p.clone().addScaledVector(d,l);
  const axis=a=>V(sin(a),cos(a),0);
  const across=a=>V(cos(a),-sin(a),0);
  let seed=103174;
  const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const range=(a,b)=>mix(a,b,rand());

  // Grids are split only at actual folds, sheaths and torn margins. Each
  // blade and its petiole have a common wind value at their junction.
  function batch(name,roughness,glow) {
    const vertices=[],color=[],uv=[],wind=[],index=[];
    function row(prev,points,reverse=false) {
      const ids=[];
      for(const [p,c,u,v,w] of points){
        ids.push(wind.length);
        vertices.push(p.x,p.y,p.z);color.push(c.r,c.g,c.b);uv.push(u,v);wind.push(clamp(w));
      }
      if(prev)for(let i=1;i<ids.length;i++) {
        const a=prev[i-1],b=prev[i],c=ids[i],d=ids[i-1];
        if(reverse)index.push(a,c,b,a,d,c);else index.push(a,b,c,a,c,d);
      }
      return ids;
    }
    function add() {
      const g=new THREE.BufferGeometry();
      for(const [key,data,size] of [['position',vertices,3],['color',color,3],['uv',uv,2],['windWeight',wind,1]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
      g.setIndex(index);g.computeVertexNormals();
      const m=new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,roughness,emissive:glow});
      const mesh=new THREE.Mesh(g,m);mesh.name=name;
      root.add(mesh);
    }
    return {row,add};
  }
  const bark=batch('Weathered ring scars and leaf bases',.89,0x0d0602);
  const stalk=batch('Waxed celery-green petioles',.57,0x080d03);
  const blade=batch('Pleated jade leaf blades',.64,0x041203);
  const bloom=batch('Cream flowers and red-edged boat spathes',.58,0x140e04);

  // Low tapered trunk, deeply stepped where the oldest petioles fell away.
  const barkRadius=(a,y)=>.165+.063*pow(1-clamp(y/.86),3)+.019*sin(a*5+1.2*y)
    +.039*pow(Math.abs(1-y/.57),2)+.009*sin(9*a+3*y);
  let last;
  const scarLayers=[[0,.014,.6],[.065,.013,.82]];
  for(let i=0;i<8;i++){
    const y=.095+i*.095;
    scarLayers.push([y,.004,.56],[y+.018,.025,1.25],[y+.066,.016,1]);
  }
  scarLayers.push([.89,.016,.81],[1.036,.025,.67],[1.092,.001,.52]);
  for(const [y,lip,value] of scarLayers){
    const points=[];
    for(let j=0;j<=16;j++){
      const a=tau*j/16;
      const radius=barkRadius(a,y)+lip;
      const py=y+clamp(y*5)*(.014*sin(a*3+y*5)+.021*cos(a+y*11));
      const p=V(radius*cos(a)+.014*sin(4*y),py,radius*sin(a));
      const c=colorMix(C(0x675040),C(0x9e663b),clamp(y+.17*sin(a*6)));
      points.push([p,shade(c,value*(.91+.15*cos(a*7+y*4)+.07*sin(a*4+y*18))),j/16,y,.036*y]);
    }
    last=bark.row(last,points,true);
  }
  // Shallow root flutes at ground level.
  for(let i=0;i<8;i++){
    const a=tau*i/8+.05*cos(i);
    let prev;
    for(const [y,dist,w] of [[0,.285,.088],[.042,.258,.073],[.114,.207,.058],[.228,.174,.02]]){
      const points=[];
      for(let j=0;j<=5;j++){
        const f=Math.PI*j/5;
        const p=V(cos(a)*dist,y,sin(a)*dist)
          .add(V(w*cos(f)*sin(a)+w*sin(f)*cos(a),0,-w*cos(f)*cos(a)+w*sin(f)*sin(a)));
        points.push([p,shade(C(0x725039),(.6+.39*sin(f))*(.76+y)),j/5,y/.23,.036*y]);
      }
      prev=bark.row(prev,points);
    }
  }

  // The basal sheath is a broad folded trough. It becomes a narrow rounded
  // stalk with a brighter ridge on its front and a glaucous, cooler back.
  function petiole(deg,length,depth,phase) {
    const a=deg*rad, s=Math.sign(deg), out=Math.abs(deg)/80;
    const low=.75+.32*(1-out), base=V(s*(.026+.029*out),low,.008*sin(phase));
    const endpoint=V((length+.14)*sin(a)+base.x,low+.38+length*cos(a),depth);
    const wind=.31+.053*out;
    const ochre=colorMix(C(0x945323),C(0xb77533),.55+.42*sin(phase));
    const green=colorMix(C(0x4b7e39),C(0x9daa35),.55+.42*cos(phase));
    const values=[
      [0,.165,.188,shade(ochre,.65)],[.079,.187,.182,ochre],
      [.174,.148,.139,colorMix(ochre,C(0xc38c39),.72)],[.295,.083,.076,colorMix(green,C(0xd1ba58),.33)],
      [.47,.058,.051,shade(green,.91)],[.74,.045,.041,green],[.94,.034,.031,shade(green,1.19)],
      [1,.023,.021,colorMix(green,C(0xdbe07a),.47)]];
    let prev;
    for(const [t,w,h,c] of values){
      const p=base.clone().lerp(endpoint,t);
      p.x-=s*sin(t*Math.PI)*(.041+.071*out);
      p.y+=sin(t*Math.PI)*.116*out;
      p.z+=.058*sin(t*Math.PI)*sin(phase);
      const horizontal=across(a*(.64+.36*t));
      const sections=[[1,0],[.7,.74],[.2,1],[-.41,.94],[-.88,.52],[-1,0],[-.71,-.79],[.08,-.99],[.8,-.69],[1,0]];
      const points=sections.map(([x,z],j)=>{
        const v=along(p,horizontal,w*x).addScaledVector(Z,h*z);
        const blue=colorMix(c,C(0x31705a),z<0?.34:0);
        const colored=shade(blue,[1.15,1.21,.86,.52,.91,1.34,1.01,.72,.76,1.15][j]);
        return [v,colored,j/9,t,mix(.036*low,wind,pow(t,1.45))];
      });
      prev=stalk.row(prev,points,true);
    }
    return {endpoint,wind};
  }

  // Lateral veins run obliquely toward the tip. A rip follows a vein, starting
  // a variable distance from the midrib, leaving two independently curled lips.
  function leaf(deg,reach,length,width,depth,bend){
    const phase=range(0,tau),theta=deg*rad, turn=bend*rad;
    const {endpoint,wind}=petiole(deg,reach,depth,phase);
    const age=Math.abs(deg)/80;
    const twist=range(-.59,.53), wave=range(-.51,.55), tipRoll=range(-.21,.23);
    const baseHue=rand();
    const cool=colorMix(C(0x095341),C(0x1b784c),baseHue);
    const green=colorMix(C(0x168751),C(0x69a833),baseHue);
    const young=deg===6?.45:deg===-6?.18:0;
    const pale=colorMix(C(0x75b83b),C(0xb2c746),age*.68+.3*baseHue);
    const weathered=age>.71;
    const cuts=14;
    for(const sign of [-1,1]){
      const tears=new Map();
      const count=weathered?Math.floor(range(3,6)):Math.floor(range(.42,2.71));
      for(let i=0;i<count;i++){
        const row=Math.floor(range(3,14));
        tears.set(row,{start:[.115,.39,.75][Math.floor(range(0,2.46))],
          spread:range(.008,.032),lift:range(-.21,.32),dry:rand()<age*.49});
      }
      if(age>.9)tears.set(10,{start:.115,spread:.032,lift:.25,dry:true});
      const widthFactor=range(.92,1.04);
      const hue=colorMix(cool,green,sign===1?.81:.27);
      const back=sign<0?colorMix(hue,C(0x176158),.28):hue;
      const baseTint=colorMix(back,C(0x83b832),young);
      const vein=C(0xd3d75e).lerp(C(0xe9d56e),age);
      const margin=range(.065,.12);
      function rowAt(t,tear,dir,crease) {
        const arr=[];
        for(const u of [0,.045,.115,.39,.75,1]){
          const f=tear?clamp((u-tear.start)/(1-tear.start)):0;
          const k=clamp(t+dir*(tear?tear.spread*f:0));
          const angle=theta+turn*k;
          const center=endpoint.clone().addScaledVector(axis(theta),length*sin(turn*k)/turn)
            .addScaledVector(across(theta),length*(1-cos(turn*k))/turn);
          center.z+=length*(.076*sin(Math.PI*k)*cos(phase)+tipRoll*k*k*k);
          const curl=twist+wave*sin(Math.PI*k)+.59*k*k*sin(phase+.48);
          const H=across(angle).multiplyScalar(cos(curl)).addScaledVector(Z,sin(curl));
          const N=Z.clone().multiplyScalar(cos(curl)).addScaledVector(across(angle),-sin(curl));
          const envelope=pow(Math.max(.00006,sin(Math.PI*k)),.37)*(.78+.22*clamp(4*k));
          const half=.5*width*envelope*widthFactor;
          const w=u*half*(1+u*u*(.034*sin(17*k+phase+sign)+.022*cos(38*k+sign)));
          const lift=tear?tear.lift*dir*f*f:0;
          const creaseDepth=.26*u-.4*u**3+.142*sin(4.3*k+phase+sign)*u*u;
          const roll=creaseDepth+lift+margin*sin(16*k+phase)*u**3;
          const pos=along(center,H,sign*w).addScaledVector(axis(angle),.29*w*(1-k*.66));
          pos.addScaledVector(N,half*(roll+.074*sin(Math.PI*u))+(u===0?.013*(1-k):0));
          pos.y-=.075*k**4*age+.013*f;
          let col=colorMix(baseTint,pale,clamp(.32*k**2+.12*sin(k*2+phase)+.10+young*.37));
          col=shade(col,(.75+.26*Math.sin(2.65*k+.1))*(.86+.17*u+.07*sin(14*k+phase+u))*
            (crease?1.11:.95));
          if(u===0)col=shade(vein,1.08-.24*k);
          else if(u===.045)col=colorMix(col,vein,.29*(1-k*.5));
          else if(u===1)col=colorMix(col,pale,.44);
          if(tear&&tear.dry)col=colorMix(col,C(0xd69b38),f*.77);
          if(weathered)col=colorMix(col,C(0xb88435),clamp((k-.866)*6.8)*(.61+u*.25));
          arr.push([pos,col,.5+.5*sign*u,k,wind+(1-wind)*clamp(k+.12*u*(1-k)*clamp(k*3))]);
        }
        return arr;
      }
      let prev;
      for(let i=0;i<=cuts;i++){
        const t=i/cuts, tear=tears.get(i);
        if(tear){
          blade.row(prev,rowAt(t,tear,-1,false),sign<0);
          prev=blade.row(null,rowAt(t,tear,1,true));
        }else prev=blade.row(prev,rowAt(t,null,0,true),sign<0);
        if(i<cuts){
          const offset=tear?.spread>.013?.49:.23;
          prev=blade.row(prev,rowAt((i+offset)/cuts,null,0,false),sign<0);
          if(i===cuts-1){
            prev=blade.row(prev,rowAt(.983,null,0,false),sign<0);
            prev=blade.row(prev,rowAt(.995,null,0,false),sign<0);
          }
        }
      }
    }
  }

  // Alternating ranks leave their broad paddles in a single shallow fan.
  const fan=[
    [-76,1.67,1.68,.578,.08,-51],[-64,1.84,1.834,.68,-.215,-36],
    [-52,1.975,2.02,.723,.245,-31],[-41,2.05,2.09,.72,-.25,-24],
    [-29,2.15,2.142,.756,.092,-18],[-17,2.10,2.213,.752,-.108,-12],
    [-6,2.17,2.246,.768,.218,-10],[6,2.08,2.23,.71,-.11,6],
    [17,2.153,2.284,.807,.244,11],[28,2.052,2.20,.775,-.11,17],
    [39,2.114,2.076,.756,.172,24],[50,1.934,2.05,.71,-.235,27],
    [62,1.94,1.857,.672,.17,37],[75,1.685,1.79,.646,-.136,50]
  ];
  fan.forEach(data=>leaf(...data));

  // An upright, still rolled blade at the heart of the fan.
  const spear=petiole(.5,2.15,-.02,.05);
  let prior;
  for(let i=0;i<=16;i++){
    const t=i/16;
    const p=spear.endpoint.clone().add(V(.096*t*t-.043*sin(Math.PI*t),2.34*t,.11*sin(t*Math.PI)));
    const row=[];
    for(let j=0;j<=10;j++){
      const u=j/10;
      const radius=(.026+.057*sin(Math.PI*t)**.53)*(1-.67*t**5)*(.64+.36*u);
      const a=u*7.2+1.68*t;
      const v=along(p,V(cos(a),0,sin(a)),radius);
      const c=colorMix(C(0x5a9239),C(0xc2db52),clamp(u*.47+t*.49));
      row.push([v,shade(c,.68+.46*u),u,t,mix(spear.wind,1,t)]);
    }
    prior=blade.row(prior,row,true);
  }

  // The overlapping scales immediately below the fan are the remains of
  // earlier leaf sheaths. Each one wraps from the center to one shoulder.
  for(const face of [-1,1])for(const s of [-1,1])for(let level=0;level<3;level++){
    const bias=s===1?.035:0;
    const rise=level*.12+bias;
    let prev;
    for(let k=0;k<=8;k++){
      const t=k/8;
      const row=[];
      for(const u of [0,.12,.55,.9,1]){
        const w=(.09+.08*sin(Math.PI*t))*(1-.82*t**3);
        const p=V(s*(-.069+.53*t+.046*level*t),
          .735+rise+.223*t+.112*t*t+w*u,
          face*(.21+.057*level-.131*t*t+.022*sin(Math.PI*u)-.024*u-.029*(1-t)**3));
        const brown=colorMix(C(0x5d3525),C(0xbb6933),u);
        const color=colorMix(brown,C(0xa49738),clamp(.38*t+.13*level));
        row.push([p,shade(color,u===1?1.45:.78+.26*t),u,t,.03+.05*t]);
      }
      prev=bark.row(prev,row,s*face>0);
    }
  }
  // Narrow folded white flowers emerge together from a stack of green
  // boat-shaped bracts. The lower bract has already passed its prime.
  function spathe(base,sign,len,height,ripe) {
    let prev;
    for(let i=0;i<=9;i++){
      const t=i/9;
      const p=base.clone().add(V(sign*len*t,height*t*t+.008*t,.117*t));
      const w=.083*sin(Math.PI*t)**.75+.006;
      const points=[];
      for(let j=0;j<=8;j++){
        const u=(j-4)/4;
        const v=p.clone().add(V(0,w*(1.56*u*u-1.07),w*u));
        let c=colorMix(ripe?C(0x785535):C(0x447338),C(0xb8b540),t*.85+.14*Math.abs(u));
        if(j===0||j===8)c=C(0xb95227);
        points.push([v,c,j/8,t,.059+.105*t]);
      }
      prev=bloom.row(prev,points);
    }
  }
  function petal(p,a,h,w,bias){
    let prev;
    for(let i=0;i<=5;i++){
      const t=i/5;
      const center=p.clone().add(V(h*(sin(a)*t+bias*t*t),h*cos(a)*t,.077*t*t));
      const half=w*(.07+sin(Math.PI*t)**.75);
      const color=colorMix(C(0xceb848),C(0xfffbe2),clamp(t*2.5));
      const rows=[-1,0,1].map(s=>[
        along(center,across(a),s*half).addScaledVector(Z,s===0?half*.77:0),
        shade(color,s===1?.79:s===0?1.13:.95),(s+1)/2,t,.117+t*.15]);
      prev=bloom.row(prev,rows);
    }
  }
  for(const s of [-1,1]){
    const p=V(.026*s,1.24+(s>0?.14:0),.242);
    let prev;
    for(let j=0;j<=5;j++){
      const t=j/5;
      const q=p.clone().add(V(s*.163*t,.62*t-.302,.12*t-.097));
      const pts=[];
      for(let k=0;k<=7;k++){
        const a=tau*k/7;
        pts.push([q.clone().add(V(.04*cos(a),0,.04*sin(a))),C(0x638333),k/7,t,.044+.055*t]);
      }
      prev=bloom.row(prev,pts);
    }
    spathe(p,s,.697,.207,true);
    spathe(p.clone().add(V(s*.06,.13,.03)),s,.571,.219,false);
    spathe(p.clone().add(V(s*.121,.27,.043)),s,.396,.289,false);
    if(s>0)for(let j=0;j<8;j++){
      const start=p.clone().add(V(.158+.033*j,.282+.005*j,.098+.013*cos(j)));
      petal(start,range(-.41,.57),range(.27,.464),range(.022,.047),.18);
    }
  }
  bark.add();stalk.add();blade.add();bloom.add();
  return root;
}
