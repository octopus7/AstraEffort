import * as THREE from 'three';

// 극락조화 — Strelitzia reginae. Metres, soil at the origin.
export const view=[.29,.175,1];

export function createProp(){
  const plant=new THREE.Group();
  plant.name='극락조화';
  const {PI,cos,sin}=Math, tau=PI*2,rad=PI/180;
  const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), c=h=>new THREE.Color(h);
  const up=v(0,1,0);
  let seed=532;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const parts=[];
  function material(name,roughness){
    const d={p:[],indices:[],uv:[],colors:[],weights:[],mat:new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,side:THREE.DoubleSide})};
    parts.push(d);return d;
  }
  const stalk=material('Waxed stems and papery leaf bases',.61);
  const leaf=material('Sea-green paddle leaves',.58);
  const boat=material('Glaucous spathe with carmine rim',.54);
  const crest=material('Flame orange sepals and porcelain throat',.6);
  const keel=material('Indigo and cobalt nectar petals',.46);

  function grid(d,U,W,point,skip=null){
    const start=d.p.length/3;
    for(let j=0;j<=W;j++)for(let i=0;i<=U;i++){
      const u=i/U,t=j/W,[p,col,weight]=point(u,t,i,j);
      d.p.push(p.x,p.y,p.z);d.uv.push(u,t);
      d.colors.push(col.r,col.g,col.b);d.weights.push(Math.min(1,Math.max(0,weight)));
      if(i<U&&j<W&&!skip?.(j)){
        const k=start+(U+1)*j+i;
        d.indices.push(k,k+1,k+U+1,k+U+1,k+1,k+U+2);
      }
    }
  }
  function cane(base,end,tangent,r0,r1,weight,isFlower=false){
    const path=new THREE.CubicBezierCurve3(base,base.clone().addScaledVector(up,end.y*.43),
      end.clone().addScaledVector(tangent,-end.y*.26),end);
    const count=isFlower?11:7;
    const frames=path.computeFrenetFrames(count,false);
    grid(stalk,7,count,(u,t,i,j)=>{
      const p=path.getPointAt(t);
      let radius=r0+(r1-r0)*Math.pow(t,.54);
      if(isFlower)radius+=r1*.54*t**11;
      p.addScaledVector(frames.normals[j],radius*cos(u*tau)).addScaledVector(frames.binormals[j],radius*.88*sin(u*tau));
      if(j===0)p.y=0;
      const color=c(0x576129).lerp(c(0x709246),Math.min(1,2.8*t)).lerp(c(0x417847),t**2);
      color.multiplyScalar((.62+.46*Math.min(1,t*4))*(.84+.21*sin(u*tau)+.08*cos(2*u*tau)));
      if(i===4)color.lerp(c(0xc0bf5a),.34*t);
      return [p,color,weight*t**1.48];
    });
    return path;
  }

  // Each blade follows a changing inclination and roll. The two halves split
  // independently along specific lateral veins, as in a wind-worn paddle.
  function paddle(x,y,z,len,width,start,end,roll,twist,age,splits){
    const shoulder=v(x,y,z),direction=v(x,0,z).normalize();
    const across=direction.clone().cross(up),phase=rnd()*tau;
    const dir=a=>direction.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a));
    const origin=v(x*.21,0,z*.27);
    const attachment=.09+y*.41,limit=.84+rnd()*.16;
    const petiole=cane(origin,shoulder,dir(start*rad),.015,.0066,attachment);
    const wax=.88+.21*rnd(),light=c(age<.2?0x95c641:age>.8?0x91a239:0x62ad43);
    const dark=c(age<.2?0x348346:age>.8?0x345436:0x0f5a3d);
    const samples=18;
    const frames=[];
    const inclination=t=>rad*(start+(end-start)*t**1.55+2.3*sin(t*5+phase));
    let p=shoulder.clone();
    for(let j=0;j<=samples;j++){
      const t=j/samples,f=inclination(t),a=rad*(roll+twist*t)+.086*sin(t*5+phase);
      const w=width*(.013+sin(PI*t**1.09)**.62*(.98+.06*cos(t*5+phase)));
      const n=up.clone().multiplyScalar(cos(f)).addScaledVector(direction,-sin(f));
      const side=across.clone().multiplyScalar(cos(a)).addScaledVector(n,-sin(a));
      const normal=n.clone().multiplyScalar(cos(a)).addScaledVector(across,sin(a));
      if(j>0)p.addScaledVector(dir(inclination(t-.5/samples)),len/samples)
        .addScaledVector(across,.064*len*sin(phase+t*4)/samples);
      const wet=attachment+(limit-attachment)*t**1.28;
      frames.push({p:p.clone(),w,side,normal,forward:dir(f),wet,t});
    }
    for(const sign of [-1,1]){
      const rows=[];
      for(let j=0;j<=samples;j++){
        const split=splits.includes(sign*j);
        rows.push([j,split?-1:0]);if(split)rows.push([j,1]);
        if(!split&&j%4===0&&j!==0)rows.push([j,0,true]);
      }
      const asym=.93+.125*rnd();
      grid(leaf,5,rows.length-1,(u,t,i,k)=>{
        const [j,tear,rib]=rows[k],f=frames[j],s=[0,.217,.48,.756,.95,1][i];
        const w=f.w*asym;
        const fringe=.066*sin(j*1.26+phase+sign)+.055*cos(j*.74+phase);
        const ridge=(.16+.12*sin(f.t*3.5+phase))*s+.11*s*s;
        const gap=tear*Math.max(0,s-.39)**1.48;
        const q=f.p.clone().addScaledVector(f.side,sign*s*w*(1+s**3*fringe*.51))
          .addScaledVector(f.normal,w*(ridge+s**3*fringe+gap*.25))
          .addScaledVector(f.forward,w*(.56*s+.088*s*s+gap*.23));
        if(rib)q.addScaledVector(f.forward,len*.0041).addScaledVector(f.normal,-.00045*s);
        const value=.15+f.t*.28+.038*sin(j*1.69+phase)+.162*s+.136*sign*cos(phase);
        const col=dark.clone().lerp(light,Math.max(.015,value)).multiplyScalar(wax*(.77+.23*sin(PI*f.t*.87)));
        if(i===5)col.lerp(c(age>.8?0xe1a549:0xa8bf5b),.39);
        if(tear&&s>.48)col.lerp(c(0xb8b951),.19);
        if(i===0)col.lerp(c(0x96b86a),.42);
        if(!tear&&j%4===0&&j!==0)col.multiplyScalar(rib?.83:1.09);
        return [q,col,f.wet+.065*s*sin(f.t*PI)];
      },k=>rows[k][1]===-1);
    }
    grid(leaf,2,samples,(u,t,i,j)=>{
      const f=frames[j],w=.0049*(1-.94*t);
      const q=f.p.clone().addScaledVector(f.side,(2*u-1)*w)
        .addScaledVector(f.normal,w*(i===1?.89:.27));
      return [q,c(i===1?0xb6c966:0x739947).lerp(light,t*.57),f.wet];
    });
    // A short enclosing basal sheath wraps the lower petiole.
    const rim=origin.clone().setY(0).normalize();
    grid(stalk,4,5,(u,t)=>{
      const a=(u-.5)*(3.78-1.85*t),w=(.018+.008*sin(PI*t))*(1-t**4*.99);
      const q=petiole.getPointAt(t*.48).addScaledVector(rim,w*cos(a)).addScaledVector(across,w*sin(a));
      const col=c(0x704625).lerp(c(age>.76?0xbc8841:0x91a750),.11+.72*t).multiplyScalar(.6+.43*sin(u*PI));
      return [q,col,attachment*(t*.48)**1.48];
    });
  }
  // Shoulder, blade length and half-width, slopes, twist and maturity.
  const blades=[
    [-.218,.297,.052,.431,.089,28,-83,-47,20,.82,[7,-11,14]],
    [-.242,.522,-.122,.413,.093,53,2,-39,24,.54,[5,-12]],
    [-.084,.641,-.176,.475,.088,83,46,-33,12,.27,[10]],
    [.262,.609,-.14,.49,.091,57,6,47,-17,.38,[6,-9,13]],
    [.221,.32,.029,.48,.079,31,-62,49,-37,.72,[7,12,-14]],
    [.253,.389,.113,.412,.084,47,-17,45,20,.54,[8,-13]],
    [.15,.55,-.09,.49,.084,77,51,35,-21,.36,[-10]],
    [-.071,.344,.143,.413,.084,67,22,21,-52,.32,[6,-12]],
    [-.114,.367,.123,.419,.089,48,-37,-23,-11,.49,[5,-8,13]],
    [-.114,.556,.003,.321,.075,67,19,-48,-10,.4,[-11]],
    [.017,.44,-.213,.455,.083,66,-24,22,-45,.64,[7,-14]],
    [.06,.174,-.184,.32,.067,28,-35,25,33,.79,[5,12,-9]],
    [.133,.243,.131,.353,.071,46,-57,31,39,.58,[-8,13]],
    [-.075,.165,.111,.255,.062,43,-65,-15,39,.85,[10,-5]],
    [.038,.665,.046,.334,.045,87,66,32,41,.11,[]]
  ];
  for(const blade of blades)paddle(...blade);

  function flower(location,yaw,size,stage){
    const heading=v(cos(yaw*rad),0,sin(yaw*rad)),side=heading.clone().cross(up);
    if(side.z<0)side.negate();
    const b=location.y*.49,extent=stage===2?1:.89;
    const start=location.clone().multiplyScalar(.13).setY(0);
    const tangent=v(location.x*.32,1,location.z*.25).normalize();
    const stem=cane(start,location,tangent,.018*size,.0095*size,b,true);
    const world=(x,y,z)=>location.clone().addScaledVector(heading,x*.01*size)
      .addScaledVector(up,y*.01*size).addScaledVector(side,z*.01*size);
    function weight(x,y){
      return b+(extent-b)*Math.min(1,.65*Math.abs(x)/30+Math.max(0,y)/24);
    }
    // Green bract at the node before the inflorescence.
    grid(boat,5,7,(u,t)=>{
      const a=(u-.5)*3.52,w=.0097*size*(.97+.6*sin(t*PI)-.91*t**5);
      const p=stem.getPointAt(.62+.139*t).addScaledVector(heading,-w*cos(a)*(1+.17*t))
        .addScaledVector(side,w*sin(a)).addScaledVector(heading,-.024*t**3);
      return [p,c(0x3e7643).lerp(c(0xab9b50),t*.74+.06*sin(a)),b*(.62+.139*t)**1.48];
    });
    // The spathe has a broad heel, two deeply folded lips and a long sharp beak.
    const stations=[
      [-2.4,1.35,.04,.04],[-2,1,.98,1.16],[-1.25,.72,1.69,1.95],
      [.1,.38,2.08,2.52],[2.3,.31,2.33,2.97],[4.6,.42,2.52,3.13],
      [7.5,.68,2.49,3.11],[10.6,.98,2.31,2.87],[13.8,1.35,2.04,2.54],
      [17,1.84,1.7,2.19],[20.5,2.49,1.29,1.73],[24,3.31,.91,1.26],
      [27.2,4.21,.56,.76],[30.2,5.31,.23,.34],[32.4,6.11,.018,.022]
    ];
    const bract=(px,py,pz)=>stage?world(px,py,pz):world(.88*px,py+.011*px*px,pz);
    for(const s of [-1,1]){
      grid(boat,10,stations.length-1,(u,t,i,j)=>{
        const [x,y,w,h]=stations[j],a=u*PI;
        const slit=(stage?.19:.023)*w*sin(PI*t)**2;
        const z=s*(w*sin(a)+slit*u**7);
        const yy=y-h*cos(a)-.36*sin(t*PI)*sin(2*a);
        const green=c(0x10494a).lerp(c(0x7aa043),u**1.9).lerp(c(0x104354),t*.61);
        green.lerp(c(0x882039),Math.max(0,1-t*2.41)*.69);
        if(i===5)green.lerp(c(0xabb953),.19);
        if(i===7)green.lerp(c(0xb5c93b),.59);
        if(i===8)green.lerp(c(0xe3742c),.8);
        if(i>=9)green.lerp(c(0xd73224),.91);
        if(i===10)green.lerp(c(0xff9144),.31);
        green.lerp(c(0x6f2639),Math.pow(t,7));
        return [bract(x,yy,z),green.multiplyScalar(.83+.16*sin(t*5+u*3)),weight(x,yy)];
      });
      grid(boat,2,stations.length-1,(u,t,i,j)=>{
        const [x,y,w,h]=stations[j],slit=(stage?.19:.023)*w*sin(PI*t)**2;
        return [bract(x,y+h-.011*h*4*(1-u),s*u*slit),c(0x81202f).lerp(c(0xff8241),u*.75),weight(x,y+h)];
      });
    }
    function petal(d,pts,w,colors,tilt=0,twist=0,ridge=.3,power=.77,samples=10){
      const curve=new THREE.CubicBezierCurve3(...pts.map(p=>v(...p)));
      const frames=Array.from({length:samples+1},(_,j)=>{
        const t=j/samples,p=curve.getPoint(t),tangent=curve.getTangent(t);
        const across=v(tangent.y,-tangent.x,0).normalize();
        const normal=across.clone().cross(tangent).normalize();
        const a=tilt+twist*t;
        const u=across.clone().multiplyScalar(cos(a)).addScaledVector(normal,sin(a));
        const f=normal.clone().multiplyScalar(cos(a)).addScaledVector(across,-sin(a));
        return {p,u,f};
      });
      grid(d,4,samples,(u,t,i,j)=>{
        const {p,u:axis,f}=frames[j],s=2*u-1;
        const r=w*(.012+sin(PI*(.044+.955*t))**power);
        const q=p.clone().addScaledVector(axis,r*s).addScaledVector(f,r*(ridge*(1-Math.abs(s))+.091*s*sin(t*5)));
        const col=c(colors[0]).lerp(c(colors[1]),Math.min(1,t*2.25)).lerp(c(colors[2]),Math.max(0,t*1.88-.88));
        if(i===2)col.lerp(c(colors[3]),.58);
        if(i===0||i===4)col.multiplyScalar(i===0?.91:.76);
        return [world(q.x,q.y,q.z),col,weight(q.x,q.y)];
      });
    }
    const fire=[0xffac19,0xff7410,0xe3400b,0xffba1c];
    const sunny=[0xffce31,0xff9512,0xff500c,0xffe657];
    const garnet=[0xee6620,0xff5b0a,0xd5310b,0xffae19];
    const porcelain=[0xe16623,0xffd973,0xfff6c6,0xffef98];
    const blue=[0x4c2877,0x3931c9,0x292587,0x5d6fff];
    const night=[0x411c6e,0x202171,0x2633b2,0x6262fa];
    if(stage===0){
      petal(crest,[[1.9,3.12,0],[3.9,5.19,.12],[10,5.49,.1],[15.8,6.03,0]],.79,garnet,.23,-.14,.45);
      return;
    }
    // Porcelain throats give way to a fan of three separate flame-like sepals.
    petal(crest,[[1.1,1.7,0],[.86,5.7,.12],[3.05,6.59,.16],[4.7,8.1,.2]],1.78,porcelain,-.21,.56,.41,.39);
    petal(crest,[[2.35,5,.23],[.2,11.21,-.92],[-5.1,12.88,-.61],[-8.65,18.31,-.15]],1.74,garnet,-.49,.4,.35,.89);
    petal(crest,[[2.48,5.43,.1],[.05,11.1,.67],[2.63,19.8,1.2],[-1.6,24.5,.22]],2.04,fire,.06,.73,.33,.83);
    petal(crest,[[3.06,6.11,-.4],[5.35,12.1,-1.1],[5.84,19.3,-1.17],[8.38,22.15,-1.8]],1.81,sunny,-.24,-.5,.29,.88);
    // The keel is made from two apposed cobalt petals and a vertical blade.
    petal(keel,[[3,6.66,.33],[3.13,9.6,.85],[4.28,11.76,.58],[4.9,15.72,.45]],.76,blue,.23,-.21,.27);
    petal(keel,[[2.8,6.52,.4],[6.55,10.88,1.36],[12.74,10.09,.21],[18.95,13.8,.3]],1.35,night,.08,.2,.52,.79);
    petal(keel,[[3,7.07,.8],[6.42,11.09,1.27],[12.51,10.44,.61],[18.62,13.91,.49]],.76,blue,.12,-.37,.39,.73);
    petal(crest,[[14.31,11.98,.6],[16.07,12.56,.47],[18.04,13.26,.43],[19.74,14.32,.38]],.144,porcelain,-.13,.1,.22,.36,6);
    if(stage===2){
      petal(crest,[[6.11,2.24,.31],[6.18,5.59,.67],[8.08,6.21,1.45],[10.28,7.87,1.67]],1.99,porcelain,-.21,.62,.4,.45);
      petal(crest,[[7.32,5.22,.43],[7.61,10.46,-1.62],[10.08,15.17,-1.87],[11.96,19.15,-2.61]],1.68,fire,.35,.35,.41);
      petal(crest,[[8.83,5.73,.13],[10.86,12.02,-1.81],[14.28,14.45,-1.52],[18.18,16.41,-1.24]],1.41,garnet,-.1,-.41,.28);
      petal(crest,[[8.09,5.89,1.41],[5.61,10.41,-1.64],[6.7,14.7,-2.71],[5.16,17.42,-2.06]],1.15,sunny,-.46,.23,.4);
      petal(keel,[[9.01,6.31,1.65],[12.8,8.47,2.55],[19.12,6.24,2.51],[25.41,9.47,1.63]],1.21,night,-.08,.41,.61);
      petal(keel,[[9.46,6.55,1.91],[13.01,9.11,2.7],[19.3,6.68,2.63],[25.4,9.64,1.64]],.84,blue,.11,-.21,.5);
      petal(keel,[[9.07,6.55,1.76],[10.18,8.71,2.04],[11.31,10.41,2.14],[11.22,12.47,2.49]],.57,blue,-.12,.27);
    }
  }
  flower(v(.049,1.201,-.032),-6,1.09,2);
  flower(v(-.238,.954,.056),159,.926,1);
  flower(v(.298,.897,.083),9,.82,0);
  for(const d of parts){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(d.colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(d.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(d.weights,1));
    g.setIndex(d.indices);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,d.mat);mesh.name=d.mat.name;plant.add(mesh);
  }
  return plant;
}
