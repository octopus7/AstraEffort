import * as THREE from 'three';

// 물옥잠 군락 · Monochoria korsakowii. Shallow-water emergent.
// All petioles and inflorescences cross the waterline at y=0.
// The origin is the centre of the colony, with metres as the scene unit.
export const view=[.21,.71,1];

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Y=V(0,1,0),X=V(1,0,0);
const {sin,cos,PI}=Math;
const tau=2*PI;
const radial=(a,h=0)=>V(sin(a),h,cos(a));
const ink=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
const blend=(a,b,t)=>ink(a).lerp(ink(b),t);
const clamp=x=>Math.min(1,Math.max(0,x));

export function createProp(){
  const root=new THREE.Group();
  root.name='물옥잠 군락';
  let s=598;
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const vary=(a,b)=>a+(b-a)*rand();
  const parts=[];
  function material(name,roughness,both=false){
    const m=new THREE.MeshStandardMaterial({
      roughness,vertexColors:true,side:both?THREE.DoubleSide:THREE.FrontSide
    });
    m.name=name;
    const batch={m,p:[],col:[],uv:[],wind:[],index:[]};
    parts.push(batch);
    return batch;
  }
  const stalk=material('Waxy green petioles and flower racemes',.57);
  const leaf=material('Cordate leaf • jade and celadon',.54,true);
  const rib=material('Raised yellow-green leaf veins',.62,true);
  const corolla=material('Six violet-blue tepals',.76,true);
  const heart=material('Golden pollen and indigo stamens',.56);
  const bud=material('Folded indigo buds',.64);

  // Parametric patches share their vertices along a fold. Tubes close around their circumference.
  function patch(m,rows,cols,fn,tube=false){
    const base=m.wind.length,pitch=tube?cols:cols+1;
    for(let i=0;i<=rows;i++)for(let j=0;j<pitch;j++){
      const [p,c,w]=fn(i/rows,j/cols,i,j);
      m.p.push(p.x,p.y,p.z);
      m.col.push(c.r,c.g,c.b);
      m.uv.push(j/cols,i/rows);
      m.wind.push(clamp(w));
      if(i&&j<cols){
        const a=base+(i-1)*pitch+j,b=base+(i-1)*pitch+(j+1)%pitch;
        if(tube)m.index.push(a,b,b+pitch,b+pitch,a+pitch,a);
        else m.index.push(a,a+pitch,b,b,a+pitch,b+pitch);
      }
    }
    return base;
  }

  // Station = centre, radius, vertex colour and inherited bending weight.
  function tube(m,sections,facets=6,striping=.045,capBottom=false,capTop=false){
    const count=sections.length-1;
    const frames=[];
    for(let i=0;i<=count;i++){
      const d=sections[Math.min(count,i+1)][0].clone().sub(sections[Math.max(0,i-1)][0]).normalize();
      if(sections[i][0].y===0)d.copy(Y);
      const ref=i?frames[i-1][0]:(Math.abs(d.x)>.9?Y:X);
      const b=d.clone().cross(ref).normalize(),a=b.clone().cross(d).normalize();
      frames.push([a,b]);
    }
    const base=patch(m,count,facets,(t,f,i)=>{
      const [c,r,tint,w]=sections[i];
      const [a,b]=frames[i];
      const p=c.clone().addScaledVector(a,r*cos(f*tau)).addScaledVector(b,r*sin(f*tau));
      return [p,ink(tint,1+striping*sin(f*3*tau+.9)+.061*sin(f*tau)),w];
    },true);
    for(let i=1;i<facets-1;i++){
      if(capBottom)m.index.push(base,base+i+1,base+i);
      const end=base+count*facets;
      if(capTop)m.index.push(end,end+i,end+i+1);
    }
  }

  function petiole(base,dir,reach,h,radius,tint,weight){
    const drift=V(dir.z,0,-dir.x).multiplyScalar(vary(-.017,.017));
    const sections=[];
    for(const t of [0,.13,.36,.63,.86,1]){
      const r=radius*(1.05+.33*(1-t)**5-.36*t);
      const p=base.clone().addScaledVector(dir,reach*(.42*t+.58*t*t)).addScaledVector(Y,h*t)
        .addScaledVector(drift,sin(PI*t));
      const c=t<.13?ink('#255a42'):blend('#488140',tint,t);
      sections.push([p,r,c,weight*t**1.25]);
    }
    tube(stalk,sections,6,.084,true,true);
    return sections.at(-1)[0];
  }

  const greens=[
    ['#267d52','#71a835','#a5c84b'],['#237557','#59a347','#8cbd57'],
    ['#3e883c','#89b83e','#bbd760'],['#197855','#54a953','#87c368'],
    ['#2c754c','#639c35','#93b844']
  ];
  // Arcuate ribs fan out below the two basal lobes and reunite towards the point.
  // The spread of the rear lobes is independent of the curl at the distal end.
  const profile=[
    [0,.024],[-.117,.144],[-.136,.277],[-.041,.409],[.117,.456],
    [.318,.451],[.535,.353],[.732,.231],[.901,.088],[1,.004]
  ];
  function blade(p,angle,length,tilt,shade,weight,slender=1){
    const d=radial(angle,Math.tan(tilt)).normalize(),side=V(cos(angle),0,-sin(angle));
    const up=d.clone().cross(side);
    const roll=vary(-.38,.38),shape=vary(-.065,.065),curl=vary(.098,.214);
    const wave=vary(0,tau);
    const [cold,mid,light]=greens[shade%greens.length];
    function point(i,v){
      const t=i/9,a=Math.abs(v),[ex,width]=profile[i];
      const xx=t+(ex-t)*a**1.2;
      const zz=width*slender*v*(1+shape*v)+.033*sin(PI*t)*sin(3*t+wave);
      const ripple=.012*sin(wave+11*t+v*2)*v*v+.014*sin(PI*t)*cos(v*4*PI);
      const yy=.115*sin(PI*t)-curl*t**4+(.105*a**1.5-.045*(1-a)**3)*sin(PI*t)
        +zz*(roll+.33*(t-.5))+ripple;
      return p.clone().addScaledVector(d,length*xx).addScaledVector(side,length*zz).addScaledVector(up,length*yy);
    }
    function flex(t,v){return weight+(1-weight)*(.89*t+.24*Math.abs(v)*sin(PI*t));}
    patch(leaf,9,8,(t,u,i)=>{
      const v=u*2-1,a=Math.abs(v);
      const c=blend(cold,mid,.09+.82*t+.09*cos(v*4*PI));
      c.lerp(ink(light),.34*a**5+.18*t+.075*(1-v));
      c.multiplyScalar(.69+.153*sin(PI*t)+.052*cos(v*4*PI));
      return [point(i,v),c,flex(t,v)];
    });
    // Thin vein ridges follow existing mesh edges, so they also follow the twist.
    for(const v of [-.75,-.5,-.25,0,.25,.5,.75]){
      const last=v===0?9:Math.abs(v)>.6?5:7;
      patch(rib,last,1,(u,b,i)=>{
        const t=i/9;
        const w=(v===0?.011:.0068)*(1-.84*u)*length;
        const q=point(i,v).addScaledVector(up,length*.0015).addScaledVector(side,w*(2*b-1));
        const c=blend(mid,light,v===0?.67-.26*u:.38-.19*u);
        return [q,c,flex(t,v)];
      });
    }
  }

  function leafShoot(origin,angle,spread,h,length,slope,shade,width=1){
    const dir=radial(angle);
    const rootp=origin.clone().addScaledVector(dir,vary(.004,.014));
    const w=.28+.72*h;
    const start=petiole(rootp,dir,spread,h,.00335+length*.009,'#a4bd44',w);
    blade(start,angle+.13*sin(3*angle),length,slope,shade,w,width);
  }

  // Each blossom has five short fertile yellow anthers and a contrasting long blue stamen.
  function flower(o,n,r,weight,rotation,tone){
    const side=Y.clone().cross(n).normalize();
    const up=n.clone().cross(side).normalize();
    const offset=(x,y,z)=>o.clone().addScaledVector(side,r*x).addScaledVector(up,r*y).addScaledVector(n,r*z);
    const petalBase=['#5441cd','#4740c4','#5543d2','#6540bf'][tone];
    const pale=['#a49aff','#8f99ff','#9f8bfb','#a189fa'][tone];
    for(let j=0;j<6;j++){
      const a=j*tau/6+rotation+vary(-.058,.058);
      const length=vary(.9,1.08);
      const depth=j%2?.215:.11;
      const width=j%2?.358:.315;
      patch(corolla,4,4,(t,u,i)=>{
        const v=u*2-1,b=[.048,.686,1,.81,.174][i]*width*v;
        const l=(.034+.96*t-.069*v*v*t**3)*length;
        const lift=depth*t+.103*sin(t*PI)+.068*v*v*sin(PI*t)+.035*v*t;
        const p=offset(cos(a)*l-sin(a)*b,sin(a)*l+cos(a)*b,lift);
        const k=t===0?.87:.07+.52*t+.21*v*v+.15*t*t;
        const c=blend(petalBase,pale,k);
        if(i===0)c.lerp(ink('#d1afff'),.42);
        return [p,c,weight+(1-weight)*t];
      });
    }
    for(let j=0;j<6;j++){
      const large=j===5,a=rotation+2.45+j*1.133;
      const d=large?.309:.197;
      const marker=(l,z)=>offset(l*d*cos(a),l*d*sin(a),z);
      const col=large?'#382471':'#ffb816';
      const col2=large?'#8665de':'#ffdd3c';
      const thickness=r*(large?.079:.068);
      tube(heart,[
        [marker(.1,.055),thickness*.45,ink('#efe1ca'),weight],
        [marker(.66,.229),thickness,ink(col),weight+.013],
        [marker(1,large?.426:.35),thickness*.91,ink(col2),weight+.021],
        [marker(1.12,large?.45:.38),thickness*.31,ink(col2),weight+.024]
      ],3,.02,false,true);
    }
  }

  function foldedBud(base,axis,length,w){
    const stations=[];
    for(const [t,r,color] of [[0,.12,'#477c32'],[.23,.22,'#658f55'],[.54,.234,'#5141b8'],[.83,.139,'#7861d7'],[1,.019,'#bcadfc']]){
      const p=base.clone().addScaledVector(axis,length*t).addScaledVector(Y,length*.12*t*t);
      stations.push([p,length*r,ink(color),w+t*(1-w)]);
    }
    tube(bud,stations,6,.17,false,true);
  }

  function spray(origin,theta,spread,height,scale,blooms,buds,phase){
    const d=radial(theta);
    const stemHt=height-.123*scale;
    const start=petiole(origin,d,spread,stemHt,.0054*scale,'#91b443',.51);
    const end=start.clone().addScaledVector(d,.047*scale).addScaledVector(Y,.123*scale);
    const center=t=>start.clone().lerp(end,t).addScaledVector(d,.017*scale*sin(t*PI))
      .addScaledVector(X,.012*scale*t*t);
    const stalkSections=[];
    for(let j=0;j<=7;j++){
      const t=j/7;
      stalkSections.push([center(t),scale*(.00384-.00222*t),blend('#78a734','#7f8e60',t),.51+t*.36]);
    }
    tube(stalk,stalkSections,6,.065,false,true);
    blade(start,theta+1.7,.079*scale,.65,2,.51,.51);
    for(let i=0;i<blooms+buds;i++){
      const isBud=i>=blooms;
      const t=isBud?.84+.16*(i-blooms)/Math.max(1,buds-1):.063+.695*i/(blooms-1);
      const a=phase+i*2.39996;
      const r=radial(a);
      const base=center(t);
      const span=scale*(isBud?.018:.049-.023*t);
      const target=base.clone().addScaledVector(r,span).addScaledVector(Y,(isBud?.021:.015+.014*t)*scale);
      const pivot=base.clone().lerp(target,.55).addScaledVector(Y,-.005*scale);
      const w=.51+t*.36;
      tube(stalk,[
        [base,.0022*scale,ink('#77a138'),w],
        [pivot,.00167*scale,ink('#87a741'),w+.039],
        [target,.00261*scale,ink('#71934c'),w+.085]
      ],5);
      const normal=r.clone().addScaledVector(Y,isBud?1.46:.38+.46*t).normalize();
      if(isBud)foldedBud(target,normal,.0195*scale* vary(.84,1.2),w+.085);
      else flower(target,normal,.0262*scale*vary(.928,1.095),w+.085,.41+.13*i,(i+1)%4);
    }
  }

  // Three unequal rooted crowns. The leaf fans face away from the flowering axes.
  const left=V(-.089,0,-.033),right=V(.091,0,-.042),near=V(.004,0,.09);
  for(const [o,rows] of [
    [left,[
      [-1.37,.099,.192,.136,.215,0],[-1.98,.075,.246,.137,.62,4],[-.47,.074,.135,.115,.095,3],
      [2.59,.065,.232,.131,.72,1],[.72,.041,.224,.113,.216,4],[-.67,.062,.219,.108,.417,1,.81]
    ]],
    [right,[
      [1.32,.081,.144,.131,.135,2],[2.16,.094,.185,.125,.616,1],
      [.14,.064,.179,.111,.026,0],[-2.57,.042,.139,.097,.4,3],[1.40,.079,.25,.115,.49,4,.9]
    ]],
    [near,[
      [-1.12,.079,.105,.111,.113,2],[.25,.053,.11,.115,.09,0],[1.29,.069,.138,.102,.073,3],
      [-.38,.041,.134,.109,.205,1],[2.44,.036,.153,.083,.685,2,.81]
    ]]
  ])for(const row of rows)leafShoot(o,...row);
  spray(left,-.57,.037,.434,1,9,4,.18);
  spray(right,.56,.045,.371,.92,7,3,.83);
  spray(near,-.36,.021,.294,.77,5,3,-.09);
  leafShoot(left,2.22,.053,.094,.095,.36,3);
  leafShoot(right,-1.04,.047,.121,.097,.122,0);
  for(const crowning of [left,near,right]){
    for(let k=0;k<3;k++){
      const dir=radial(k*tau/3+vary(-.41,.41));
      const across=V(dir.z,0,-dir.x);
      const size=vary(.044,.077);
      patch(leaf,4,4,(t,f)=>{
        const side=f*2-1;
        const p=crowning.clone().addScaledVector(dir,.016+size*(.195*t+.245*t**2)-.004*side*side)
          .addScaledVector(across,.012*side*(1-.97*t*t)).addScaledVector(Y,t*size);
        return [p,blend('#245c39','#85bd43',t+.12*side*side),t*.12];
      });
    }
  }

  for(const {m,p,col,uv,wind,index} of parts){
    const g=new THREE.BufferGeometry();
    for(const [name,array,n] of [['position',p,3],['color',col,3],['uv',uv,2],['windWeight',wind,1]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(array,n));
    g.setIndex(index);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}

