import * as THREE from 'three';

// 갯메꽃 군락 — Calystegia soldanella. A low mat of sand-hugging stolons.
// Measurements below are in centimetres. The first node is the fixed root.
export const view=[.275,.753,1];
const {Vector3:V,Color:C}=THREE;
const tau=Math.PI*2;
const point=(x,y,z)=>new V(x,y,z);
const clamp=x=>Math.max(0,Math.min(1,x));

export function createProp(){
  const root=new THREE.Group();root.name='갯메꽃 군락';
  let seed=594107;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();

  function buffer(name,roughness){
    const p=[],colors=[],uv=[],wind=[],indices=[];
    const vertex=(q,color,u,v,w)=>{
      p.push(q.x*.01,q.y*.01,q.z*.01);
      colors.push(color.r,color.g,color.b);uv.push(u,v);wind.push(clamp(w));
      return wind.length-1;
    };
    const tri=(...ids)=>indices.push(...ids);
    const join=(a,b)=>{
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        tri(a[i],b[i],b[j],a[i],b[j],a[j]);
      }
    };
    const build=()=>{
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(wind,1));
      geo.setIndex(indices);geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(geo,mat);mesh.name=name;root.add(mesh);
    };
    return {vertex,tri,join,build};
  }
  const leaves=buffer('Sea bindweed · waxy reniform foliage',.52);
  const stems=buffer('Rose runners, leaf stalks and bracteoles',.67);
  const petals=buffer('Pleated corolla · ivory rays and rose silk',.79);
  const pollen=buffer('Cream filaments and golden pollen',.63);

  const frame=axis=>{
    const n=axis.clone().normalize();
    const u=point(0,0,1).cross(n);
    if(u.lengthSq()<.008)u.set(0,1,0).cross(n);
    u.normalize();
    return [u,n.clone().cross(u),n];
  };
  // Sweep a tapering stem around its own transported normal. Leave the
  // join inside its leaf, flower or next node, avoiding exposed end caps.
  function sweep(dest,path,r0,r1,c0,c1,w0,w1,sides=5){
    let previous,u;
    const den=path.length-1;
    for(let k=0;k<=den;k++){
      const t=k/den;
      const axis=path[Math.min(k+1,den)].clone().sub(path[Math.max(k-1,0)]).normalize();
      if(!u)u=frame(axis)[0];
      else u.addScaledVector(axis,-u.dot(axis)).normalize();
      const v=axis.clone().cross(u);
      const ring=[];
      for(let i=0;i<sides;i++){
        const a=tau*i/sides,r=r0+(r1-r0)*t;
        const q=path[k].clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a));
        const color=new C(c0).lerp(new C(c1),t).multiplyScalar(.89+.11*Math.cos(a));
        ring.push(dest.vertex(q,color,i/sides,t,w0+(w1-w0)*t));
      }
      if(previous)dest.join(ring,previous);previous=ring;
    }
  }
  // Reniform, emarginate leaf with rounded basal lobes. Radial topology
  // lets the five primary veins follow the uneven blade into the rim.
  const right=[[0,0],[.09,-.217],[.247,-.277],[.405,-.22],[.497,-.097],
    [.514,.073],[.458,.247],[.371,.39],[.238,.489],[.12,.521],[0,.559]];
  const outline=right.concat(right.slice(1,-1).reverse().map(([s,f])=>[-s,f]));
  const leafTints=[0x327b50,0x44823f,0x357858,0x548743,0x4e7c39,0x2b7160];
  function leaf(start,angle,height,size,young,w0){
    const tilt=range(.05,.59)+young*.29;
    const lateral=range(-.31,.31);
    const F=point(Math.cos(angle),0,Math.sin(angle));
    const S=point(-F.z,0,F.x);
    const N=point(0,1,0);
    const stalkLen=size*range(.215,.405);
    const anchor=start.clone().addScaledVector(F,stalkLen);anchor.y=height;
    const middle=start.clone().lerp(anchor,.5).addScaledVector(F,-.29*stalkLen)
      .addScaledVector(S,range(-.32,.32));
    const w1=.21+height*.026+young*.17;
    sweep(stems,[start,middle,anchor],.126,.079,0x9b6540,0x94bf59,w0,w1,4);
    const sideA=range(.93,1.15),sideB=range(.92,1.13),dip=range(.18,.41);
    const twist=range(-.31,.29),flute=range(0,tau);
    const base=new C(leafTints[Math.floor(rand()*leafTints.length)])
      .lerp(new C(0x83ac39),young*.64);
    const low=base.clone().lerp(new C(0x113c38),.71-young*.29);
    const sun=new C(0x92b744).lerp(new C(0xb0c750),young*.5);
    const vein=base.clone().lerp(new C(0xc1d570),.46);
    const rows=[],pts=[];
    const center=anchor.clone().addScaledVector(F,.054*size);
    const hub=leaves.vertex(center,vein,.5,.35,w1);
    const fold=young*.18;
    for(const r of [.36,.711,.954,1]){
      const row=[],positions=[];
      for(let j=0;j<outline.length;j++){
        const [xs,xf]=outline[j];
        const x=xs*r*(xs<0?sideA:sideB),f=.054+(xf-.054)*r;
        const ripple=.017*Math.sin(flute+tau*j*3/20)*r*r;
        const rise=(f-.054)*tilt+x*lateral+x*f*twist+x*x*(dip+fold)*1.24+
          fold*Math.abs(x)-.28*f*f+ripple*1.36+(r===1?-.017:0);
        const q=anchor.clone().addScaledVector(S,x*size).addScaledVector(F,f*size)
          .addScaledVector(N,size*rise);
        const light=.84+.17*(.4+x)+.12*f+.025*Math.cos(j*1.84);
        const c=low.clone().lerp(base,clamp(.25+r*.82+f*.24)).multiplyScalar(light);
        if(r===1)c.lerp(sun,.34+young*.28);
        else if(r>.7)c.lerp(sun,.09+young*.21);
        if([3,6,10,14,17].includes(j))c.lerp(vein,.26*(1.1-r));
        const w=w1+(.89-w1)*r*(.55+Math.max(0,xf)*.74);
        row.push(leaves.vertex(q,c,x+.5,f+.3,w));positions.push({q,w});
      }
      if(!rows.length){
        for(let j=0;j<row.length;j++)leaves.tri(hub,row[j],row[(j+1)%row.length]);
      }else leaves.join(rows[rows.length-1],row);
      rows.push(row);pts.push(positions);
    }
    for(const k of [3,6,10,14,17]){
      const normal=pts[1][k].q.clone().sub(center).cross(N).normalize();
      let edge;
      for(let j=0;j<3;j++){
        const current=j===0?{q:center,w:w1}:pts[j-1][k];
        const width=(k===10?.0095:.0067)*size*(1-.45*j);
        const pair=[-1,1].map(s=>{
          const q=current.q.clone().addScaledVector(normal,s*width).addScaledVector(N,.012);
          return leaves.vertex(q,vein.clone().lerp(base,.3*j),s===1?1:0,j*.5,current.w);
        });
        if(edge)leaves.tri(edge[0],pair[0],pair[1],edge[0],pair[1],edge[1]);
        edge=pair;
      }
    }
  }
  const filaments=(at,w,scale)=>{
    for(let j=0;j<6;j++){
      const a=j*tau/5,r=j===5?0:.435;
      const h=j===5?3.31:range(2.65,3.06);
      const q=at(h,a,r);
      sweep(pollen,[at(1.7,a,.16),q],.091*scale,.047*scale,0xe7b557,0xffe9b4,w,w+.12,4);
      const top=pollen.vertex(at(h+.172,a,r),new C(0xffe0a3),.5,1,w+.13);
      const bottom=pollen.vertex(at(h-.131,a,r),new C(0xbf6619),.5,0,w+.11);
      const mid=[];
      for(let k=0;k<5;k++){
        const t=tau*k/5,rad=.106;
        const b=r*Math.cos(a)+rad*Math.cos(t),c=r*Math.sin(a)+rad*Math.sin(t);
        mid.push(pollen.vertex(at(h,Math.atan2(c,b),Math.hypot(b,c)),
          new C(j===5?0xffe798:0xf4ab21),k/5,.5,w+.125));
      }
      for(let k=0;k<5;k++)pollen.tri(top,mid[k],mid[(k+1)%5],bottom,mid[(k+1)%5],mid[k]);
    }
  };
  const attachment=new Map();
  function flower(start,x,y,z,N,scale,closed=false){
    const base=point(x,y,z),[u,v,axis]=frame(point(...N));
    const phase=range(0,tau);
    const at=(h,t,r)=>base.clone().addScaledVector(axis,h*scale)
      .addScaledVector(u,r*scale*Math.cos(t)).addScaledVector(v,r*scale*Math.sin(t));
    const bend=base.clone().addScaledVector(axis,-1.86*scale);bend.y-=.74;
    const lower=start.clone().lerp(bend,.54).addScaledVector(u,range(-.57,.57));
    sweep(stems,[start,lower,bend,base,at(.43,0,0)],.162,.108,0x99603f,0x90b244,attachment.get(start),.546,6);
    // Overlapping paired bracts embrace the lower part of the corolla.
    for(let j=0;j<4;j++){
      const a=phase+j*Math.PI*.5,len=j%2===0?1.83:1.3;
      const levels=[[-.31,.104,.64],[.19,.5,.92],[.78,.63,.76],[len,.86,.038]];
      let prev;
      for(const [h,r,span] of levels){
        const row=[];
        for(const t of [-1,0,1]){
          const col=new C(0x285c39).lerp(new C(t===0?0xb5cc4c:0x78a93f),clamp((h+.25)/len+.17));
          row.push(stems.vertex(at(h,a+span*t,r+(t===0?.14:0)),col,.5+t*.5,h/len,.48+h*.081));
        }
        if(prev)for(let k=0;k<2;k++)stems.tri(prev[k],prev[k+1],row[k+1],prev[k],row[k+1],row[k]);
        prev=row;
      }
    }
    if(closed){
      let prev;
      const levels=[[0,.26,0x80a03b],[.67,.48,0xb8c75a],[1.41,.661,0xd59b90],
        [2.38,.704,0xda6385],[3.28,.41,0xcf4382],[3.97,.146,0xb72e70],[4.21,.026,0xff98ba]];
      for(const [h,r,c] of levels){
        const row=[];
        for(let i=0;i<15;i++){
          const t=phase+tau*i/15+h*.534;
          const color=new C(c).lerp(new C(0xffddc4),i%3===0?.58:.018);
          row.push(petals.vertex(at(h,t,r*(i%3===2?.79:1)),color,i/15,h/4.21,.52+.105*h));
        }
        if(prev)petals.join(row,prev);prev=row;
      }
      return;
    }
    const tints=[0xb0195d,0xd52a71,0x9e207b,0xba2b85,0xc81f62];
    const rose=new C(tints[Math.floor(rand()*5)]);
    // One continuous throat, five sunlit folds with white radial bands.
    // Profile entries are height, radius, width of the pale ray, and light.
    const profile=[[0,.24,.55,.23],[1.53,.49,.48,.58],[2.44,.798,.42,.77],
      [3.205,1.34,.256,.886],[3.802,2.145,.16,.98],[4.128,3.15,.108,1.008],
      [4.16,3.764,.078,1.11],[4.059,3.946,.049,1.12],[3.977,3.889,.041,.874]];
    const samples=[0,.069,.149,.293,.5,.707,.851,.931];
    const tips=Array.from({length:5},()=>range(.947,1.04));
    let prev;
    for(const [height,radius,width,light] of profile){
      const row=[];
      for(let j=0;j<40;j++){
        const f=samples[j%8],q=(Math.floor(j/8)+f)/5;
        const d=Math.min(f,1-f);
        const a=tau*q+phase+.175*Math.sin(radius*.66);
        const t=radius/4;
        const mainFold=Math.cos(tau*f);
        const wave=Math.sin(a*3+.74)*.108+.083*Math.cos(a*7+phase);
        const crest=tips[(Math.floor(j/8)+(f>.5?1:0))%5];
        const h=height+t*t*(wave+mainFold*.126-.135*Math.max(0,(d-.34)/.16));
        const r=radius*(1+t*t*(.036*mainFold+.034*Math.sin(a*4)+.029*Math.cos(a*2)+(crest-1)*.41));
        const ray=clamp(1-(d/width)**1.41);
        const glow=clamp(.61-radius*.294);
        const color=rose.clone().lerp(new C(0xfa83b2),.035+.29*t+.087*Math.cos(a*3));
        color.lerp(new C(0xffead8),Math.max(glow,ray*(.995-.14*t)));
        if(radius<.81)color.lerp(new C(0xffdf98),1-t*3.1);
        color.multiplyScalar(light*(1+.076*mainFold+.05*Math.cos(a*9)));
        row.push(petals.vertex(at(h,a,r),color,.5+.46*t*Math.cos(a),.5+.46*t*Math.sin(a),.54+.453*t));
      }
      if(prev)petals.join(prev,row);prev=row;
    }
    filaments(at,.576,scale);
  }

  function runner(coords,phase){
    const nodes=[point(0,.128,0)];
    for(const [x,z] of coords)nodes.push(point(x,range(.139,.295),z));
    const curve=new THREE.CatmullRomCurve3(nodes);
    sweep(stems,curve.getPoints(coords.length*2),.165,.084,0x784135,0xba7743,0,.157,5);
    for(let i=1;i<nodes.length;i++){
      const start=nodes[i];
      const tangent=nodes[Math.min(i+1,nodes.length-1)].clone().sub(nodes[i-1]);
      const angle=Math.atan2(tangent.z,tangent.x)+phase*(i%2===0?-1:1)*range(.94,1.64);
      const t=i/coords.length,young=clamp((t-.6)/.39);
      attachment.set(start,t*.157);
      leaf(start,angle,range(5.9,8.75)-t*3.81+young*.97,
        range(6.05,7.94)*(1-.496*young),young,t*.157);
    }
    return nodes;
  }
  const west=runner([[-3,-.3],[-6,-1.9],[-9,-1.4],[-12,.4],[-15,1.5],[-18.1,.8],[-21,-1.2]],1);
  const northEast=runner([[1.1,-2],[3.8,-4.2],[7,-5.8],[10.6,-6.5],[14.3,-6.5],[17.4,-5.7],[19.2,-3.1]],-1);
  const east=runner([[2.5,1],[5.7,2.5],[9,3],[12.1,3.7],[14.4,5.5],[17.2,7.8],[20.8,8],[23.4,6.8]],1);
  const south=runner([[-2,1.5],[-3.7,4.3],[-3.9,7.6],[-6.6,9.8],[-10.5,10.8],[-14.3,11.8],[-17.8,11]],-1);
  const north=runner([[-.2,-2.4],[-1.4,-5.8],[-3.9,-8.3],[-7.6,-9.1],[-10.7,-10.8],[-12,-13.1]],1);
  flower(west[2],-6.4,10.71,-1.65,[-.177,.76,.664],1.117);
  flower(west[5],-15.7,7.18,.94,[-.485,.83,.255],.883);
  flower(northEast[4],11.6,9.18,-6.17,[.36,.84,.38],.916);
  flower(east[2],6.11,6.91,2.25,[.41,.68,.64],1.08);
  flower(east[6],17.93,5.9,7.84,[.087,.925,.49],.752);
  flower(south[4],-5.32,4.62,9.4,[.068,.82,.55],.924);
  flower(west[6],-19.71,8.18,-3.63,[-.56,.94,.16],.846,true);
  flower(northEast[6],17.67,7.83,-5.93,[.33,.95,.14],.87,true);
  flower(south[5],-11.27,5.71,10.46,[-.22,.94,.25],.822,true);
  flower(north[2],-1.34,12.36,-6.3,[-.12,.98,-.055],.934,true);
  const front=runner([[1.66,3.4],[3.18,6.83],[5.44,10.37],[8.79,11.94],[12.62,12.33]],1);
  for(const [branch,bearing] of [[west,3.56],[south,2.93],[east,-.56],[northEast,.067],[front,-.43]]){
    leaf(branch.at(-1),bearing,1.74,2.86,.87,.157);
  }
  for(const b of [stems,leaves,petals,pollen])b.build();
  return root;
}
