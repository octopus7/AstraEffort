import * as THREE from 'three';

// 대추야자 열매 다발 — hanging Phoenix dactylifera infructescence.
// The cut peduncle is centred at the origin. All offsets are in metres.
export const view = [.27,.093,1];

export function createProp(){
  const bunch=new THREE.Group();
  bunch.name='대추야자 열매 다발';
  let seed=608831;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const X=V(1),Z=V(0,0,1),down=V(0,-1);
  const C=(tone,gain=1)=>new THREE.Color(tone).multiplyScalar(gain);
  const tau=2*Math.PI;
  const data=Array.from({length:3},()=>({position:[],color:[],uv:[],windWeight:[],indices:[],seams:[]}));
  const vertex=(m,p,c,s,t,w)=>{
    const b=data[m],id=b.windWeight.length;
    b.position.push(...p.toArray()); b.color.push(...c.toArray());
    b.uv.push(s,t);b.windWeight.push(THREE.MathUtils.clamp(w,0,1));
    return id;
  };
  const tri=(m,...indices)=>data[m].indices.push(...indices);
  const axes=(d,ref)=>{
    const v=d.clone().cross(ref).normalize();
    return [v.clone().cross(d).normalize(),v];
  };
  // Build each surface with an explicit longitude seam, stitching its normals
  // after smoothing. The rachilla at every fruit's seat shares its wind weight.
  function sweep(m,n,levels,point,start,end){
    const base=data[m].windWeight.length;
    for(let i=0;i<levels;i++){
      const row=base+i*(n+1);
      for(let j=0;j<=n;j++){
        const {p,c,t,w}=point(i,j%n,tau*(j%n)/n);
        vertex(m,p,c,j/n,t,w);
        if(i&&j){
          const a=row+j-n-2;
          tri(m,a,a+1,row+j-1,a+1,row+j,row+j-1);
        }
      }
      data[m].seams.push([row,row+n]);
    }
    for(const [k,cap] of [[0,start],[levels-1,end]]){
      if(!cap)continue;
      const b=base+k*(n+1),id=vertex(m,cap.p,cap.c,.5,k?1:0,cap.w);
      for(let j=0;j<n;j++)k?tri(m,id,b+j,b+j+1):tri(m,id,b+j+1,b+j);
    }
  }
  const node=V(.037,-.085,-.011);
  const stemCurve=new THREE.CubicBezierCurve3(V(),V(0,-.029,0),V(.045,-.039,-.007),node);
  // Longitudinal fluting and two warm-coloured ridges run down the stalk.
  const stemWind=t=>.104*t*t;
  const stalkColors=['#779240','#899645','#839744','#a1a946','#8b9c41','#738839','#8c9e40'];
  sweep(1,14,13,(i,j,a)=>{
    const t=i/12,d=stemCurve.getTangent(t);
    const [u,v]=axes(d,Z);
    const r=(.0148+.0041*t+.0042*Math.pow(t,5))*(1+.037*Math.sin(a*3+t*2));
    const p=stemCurve.getPoint(t).addScaledVector(u,r*.806*Math.cos(a)).addScaledVector(v,r*Math.sin(a));
    if(i===0)p.y=0;
    const c=C(stalkColors[j%7]).lerp(C('#dba232'),t*t).multiplyScalar(.92+.12*Math.cos(a+.34));
    return {p,c,t,w:stemWind(t)};
  },{p:V(),c:C('#e2c776'),w:0},{p:node,c:C('#ad601f'),w:.104});
  // Papery, split remnants of the spathe curl up as the fruiting sprays drop.
  function husk(controls,width,rot,green){
    const curve=new THREE.CubicBezierCurve3(...controls);
    const last=[];
    const sections=[-1,-.943,-.656,-.338,-.044,0,.044,.338,.656,.943,1];
    for(let i=0;i<=14;i++){
      const t=i/14,d=curve.getTangent(t);
      const [u,v]=axes(d,rot);
      const r=width*(.23*(1-t)+Math.pow(Math.sin(t*Math.PI),.80)+.014);
      const center=curve.getPoint(t);
      for(let j=0;j<sections.length;j++){
        const s=sections[j];
        const rib=j===5?.072:0;
        const curl=s*s*(.54+.145*Math.sin(5*t))+.43*s*Math.sin(t*5.13)+rib;
        const p=center.clone().addScaledVector(u,s*r).addScaledVector(v,r*curl);
        const c=C(green?'#47682d':'#a56a27').lerp(C(green?'#aeb74a':'#e6ad4c'),t*.62+s*s*.28);
        c.lerp(C('#bd7529'),Math.pow(t,6)).multiplyScalar(j===5?1.8:j%2?.81:1.06);
        if(j===5||Math.abs(s)===1)c.lerp(C('#e6c24e'),.42);
        const id=vertex(2,p,c,(1+s)/2,t,.071+t*t*.572);
        if(i&&j)tri(2,last[j-1],last[j],id-1,last[j],id,id-1);
      }
      for(let j=0;j<sections.length;j++)last[j]=data[2].windWeight.length-sections.length+j;
    }
  }
  const spatheBase=stemCurve.getPoint(.78);
  husk([spatheBase,V(-.049,-.096,-.034),V(-.122,-.005,-.026),V(-.144,-.127,-.044)],.026,V(-.04,.59,.89),true);
  husk([spatheBase,V(.078,-.098,-.031),V(.164,-.031,.011),V(.165,-.136,.038)],.019,V(.26,.46,.73),true);
  husk([spatheBase,V(.037,-.083,.013),V(.023,-.039,.061),V(-.042,-.099,.092)],.014,V(.91,.32,.1),false);

  // Stages from honey-gold khalal fruit to soft brown-red rutab dates.
  const palette=[
    ['#c39524','#efa923','#c46a14'],
    ['#da9822','#eb7920','#b43d13'],
    ['#e68f24','#e75518','#9f2e19'],
    ['#d46f21','#c6361b','#84221c'],
    ['#bd5723','#ad2f1c','#711e1c'],
    ['#ad471d','#902620','#591b1c'],
    ['#92351e','#782324','#4c1a1c']
  ];
  const profile=[[.046,.479],[.17,.85],[.392,1],[.651,.975],[.837,.826],[.962,.44]];
  function date(base,axis,side,w,ripe,size,inside){
    const [u,v]=axes(axis,side);
    const r=.0165*size*(.93+rand()*.14),h=.0532*size*(.93+rand()*.17);
    const center=base.clone().addScaledVector(axis,.0023);
    const tilt=(rand()-.5)*r*.5,phase=rand()*tau;
    const tones=palette[ripe],light=.89+rand()*.18;
    const wc=Math.min(1,w+.072);
    const pos=t=>center.clone().addScaledVector(axis,h*t).addScaledVector(u,tilt*t*t);
    const n=inside?7:9;
    sweep(0,n,profile.length,(i,j,a)=>{
      const [t,rad]=profile[i];
      const ridge=Math.cos(a*3+t*1.26+phase);
      const rr=r*rad*(1+.039*ridge+.016*Math.cos(a*5.1-t*4+phase));
      const p=pos(t).addScaledVector(u,rr*Math.cos(a)).addScaledVector(v,rr*.94*Math.sin(a));
      const c=C(tones[0]).lerp(C(tones[1]),THREE.MathUtils.smoothstep(t,.002,.501));
      const shade=.946+.12*Math.cos(a+.6)+ridge*(.023+.006*ripe);
      c.lerp(C(tones[2]),THREE.MathUtils.smoothstep(t,.51+.072*ridge,1)*.83).multiplyScalar(light*shade);
      return {p,c,t,w:w+(wc-w)*t};
    },{p:center,c:C(tones[0],.54),w},{p:pos(1),c:C(tones[2],.54),w:wc});
    // Persistent three-lobed calyx. The shallow cup seats directly on the strand.
    const attach=vertex(1,base,C('#95612a'),.5,0,w);
    const sepals=[];
    for(let j=0;j<6;j++){
      const a=tau*j/6+phase;
      const p=base.clone().addScaledVector(axis,r*.392)
        .addScaledVector(u,r*Math.cos(a)*.792)
        .addScaledVector(v,r*Math.sin(a)*.792);
      sepals.push(vertex(1,p,C('#b98b30'),.5+.35*Math.sin(a),.5+.35*Math.cos(a),w+.006));
    }
    for(let j=0;j<6;j++)tri(1,attach,sepals[(j+1)%6],sepals[j]);
    for(let j=0;j<6;j+=2){
      const a=(j+.5)*tau/6+phase;
      const p=base.clone().addScaledVector(axis,r*.78)
        .addScaledVector(u,r*Math.cos(a)*.985)
        .addScaledVector(v,r*Math.sin(a)*.985);
      const tip=vertex(1,p,C('#c59c3d'),.5+.5*Math.sin(a),.5+.5*Math.cos(a),w+.014);
      tri(1,sepals[j],sepals[j+1],tip);
    }
  }

  // The outside strands arch away from the rachis before descending under
  // their load. Inner strands are longer and trail below the mass of dates.
  function spray(theta,length,radius,sway,count,inside,initial){
    const ray=V(Math.cos(theta),0,Math.sin(theta));
    const tangent=V(-Math.sin(theta),0,Math.cos(theta));
    const start=node.clone().addScaledVector(ray,.0127).addScaledVector(down,-.0045);
    const elbow=node.clone().addScaledVector(ray,radius*.97).addScaledVector(down,.011);
    const shoulder=node.clone().addScaledVector(ray,radius*(1.29+.12*rand())).addScaledVector(tangent,sway*.26).addScaledVector(down,length*.49);
    const end=node.clone().addScaledVector(ray,radius*(.61+.21*rand())).addScaledVector(tangent,sway).addScaledVector(down,length);
    end.x-=.043;
    const curve=new THREE.CubicBezierCurve3(start,elbow,shoulder,end);
    const positions=[0,.083,.173];
    for(let i=0;i<count;i++)positions.push(.221+(.757*i/(count-1))+(rand()-.5)*.027);
    positions.push(1);
    const wind=t=>.104+.88*Math.pow(t,1.42)*(.6+.4*length/.356);
    const radiusRoot=inside?.0041:.0048;
    const hues=['#d98e1c','#efaf2f','#f0a82b','#bd741c','#c58722'];
    sweep(1,5,positions.length,(i,j,a)=>{
      const t=positions[i],p=curve.getPoint(t);
      const d=curve.getTangent(t);
      const [u,v]=axes(d,tangent);
      const rr=radiusRoot*(1-.68*t);
      p.addScaledVector(u,rr*Math.cos(a)).addScaledVector(v,rr*Math.sin(a));
      const c=C(hues[j]).lerp(C('#ab5d1b'),t*.49);
      return {p,c,t,w:wind(t)};
    },null,{p:end,c:C('#ae7521'),w:wind(1)});
    const parity=rand()<.5?-1:1;
    for(let i=0;i<count;i++){
      const t=positions[i+3],p=curve.getPoint(t),j=i%2?parity:-parity;
      const fan=(inside?.81:.645)+rand()*.214;
      const axis=ray.clone().multiplyScalar((inside?.33:.64)+(rand()-.5)*.44)
        .addScaledVector(tangent,j*fan).addScaledVector(down,.218+.904*t+.29*rand()).normalize();
      if(i===count-1)axis.lerp(down,.361).normalize();
      const ripe=THREE.MathUtils.clamp(Math.round(initial+2.77*t+(rand()-.5)*2.92),0,6);
      const size=(.902+.188*rand())*(inside?.898:1);
      date(p,axis,ray,wind(t),ripe,size,inside);
    }
  }
  for(let i=0;i<5;i++){
    const angle=tau*i/5+.448;
    spray(angle,.301+rand()*.054,.041+rand()*.012,(rand()-.5)*.027,8,true,2.35);
  }
  const lengths=[.224,.284,.253,.272,.323,.247,.288,.233,.311];
  for(let i=0;i<lengths.length;i++){
    const angle=tau*i/lengths.length+.046+(rand()-.5)*.084;
    const length=lengths[i];
    spray(angle,length,.097+rand()*.023,(rand()-.5)*.026,Math.round(length/.036),false,.13+1.871*rand());
  }
  const names=['Waxed date skin','Golden rachillae and calyces','Split olive spathe'];
  data.forEach((b,i)=>{
    const g=new THREE.BufferGeometry();
    for(const [key,d] of [['position',3],['uv',2],['color',3],['windWeight',1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(b[key],d));
    }
    g.setIndex(b.indices);
    g.computeVertexNormals();
    const normals=g.attributes.normal;
    for(const [a,z] of b.seams){
      const n=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,z)).normalize();
      normals.setXYZ(a,n.x,n.y,n.z);
      normals.setXYZ(z,n.x,n.y,n.z);
    }
    const material=new THREE.MeshStandardMaterial({
      name:names[i],vertexColors:true,roughness:[.395,.69,.76][i],side:i===0?THREE.FrontSide:THREE.DoubleSide
    });
    const mesh=new THREE.Mesh(g,material);
    mesh.name=names[i];bunch.add(mesh);
  });
  return bunch;
}
