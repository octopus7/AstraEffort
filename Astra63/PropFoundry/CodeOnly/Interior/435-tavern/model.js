import * as THREE from 'three';

// 세 다리 높은 의자. Seat height 0.765 m, 0.428 m across.
// The centre of the tripod is the ground pivot. Front is +Z.
export const view=[.521,.527,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='세 다리 높은 의자';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),Y=V(0,1,0);
  const {cos,sin,PI,sqrt,min,max,asin}=Math,tau=2*PI;
  const polar=(a,r,y=0)=>V(sin(a)*r,y,cos(a)*r);
  const add=(a,b,t=1)=>a.clone().addScaledVector(b,t);
  const sub=(a,b)=>a.clone().sub(b);
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  const tone=(c,q=1)=>new THREE.Color(c).multiplyScalar(q);
  const blend=(a,b,t)=>tone(a).lerp(tone(b),t);
  let seed=43507;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+rnd()*(b-a);
  const batches=[];
  function mat(name,roughness,metalness=0) {
    const m={name,roughness,metalness,p:[],n:[],c:[],uv:[]};
    batches.push(m);
    return m;
  }
  const oak=mat('Amber oak • planed seat boards',.53);
  const wood=mat('Turned chestnut legs and seat frame',.57);
  const grain=mat('Oak grain, end checks and tool marks',.61);
  const iron=mat('Blackened steel hoop and ferrules',.41,.58);
  const brass=mat('Worn brass rivets and foot rail',.355,.68);
  const metal=0x3b4652,steel=0x59646c,copper=0xb36a2e,gold=0xe4ab52;
  const vertex=(p,c,n)=>({p,c:tone(c),n});
  function tri(m,a,b,c,n,s=0) {
    const normal=sub(b.p,a.p).cross(sub(c.p,a.p));
    if(normal.lengthSq()<1e-19)return;
    if(normal.dot(n)<0) {normal.negate();[b,c]=[c,b];}
    normal.normalize();
    for(const k of [a,b,c]) {
      const d=k.n?mix(normal,k.n,s).normalize():normal;
      m.p.push(k.p.x,k.p.y,k.p.z);
      m.n.push(d.x,d.y,d.z);
      m.c.push(k.c.r,k.c.g,k.c.b);
      m.uv.push(k.p.x+k.p.y*.3,k.p.z+k.p.y*.79);
    }
  }
  function quad(m,a,b,c,d,n,s=0) {
    tri(m,a,b,c,n,s);tri(m,a,c,d,n,s);
  }
  function cap(m,ring,p,c,dir) {
    const n=V(0,dir,0);
    for(let i=0;i<ring.length;i++) tri(m,ring[i],ring[(i+1)%ring.length],vertex(p,c),n);
  }
  // A lathe around a vertical or sloping spindle. Profile rows hold Y,
  // radius and a finish. Closed profiles give real open-centred bands.
  function turned(m,center,profile,n=24,hollow=false,soft=.71,stripes=0) {
    const rings=profile.map(([y,r,c])=>Array.from({length:n},(_,i)=>{
      const a=tau*i/n,shade=1+stripes*(.05*sin(7*a+y*11)+.071*cos(a*5-y*4));
      return vertex(add(center(y),polar(a,r)),tone(c,shade));
    }));
    for(let j=0;j<profile.length-(hollow?0:1);j++) {
      const k=(j+1)%profile.length;
      const [y,r]=profile[j],[y1,r1]=profile[k];
      const delta=sub(center(y1),center(y));
      for(let i=0;i<n;i++) {
        const l=(i+1)%n;
        const ortho=a=>polar(a,y1-y,r-r1-delta.x*sin(a)-delta.z*cos(a)).normalize();
        const a=rings[j][i],b=rings[j][l],c=rings[k][l],d=rings[k][i];
        a.n=d.n=ortho(tau*i/n);
        b.n=c.n=ortho(tau*l/n);
        quad(m,a,b,c,d,ortho(tau*(i+.5)/n),soft);
      }
    }
    if(!hollow){
      cap(m,rings[0],center(profile[0][0]),profile[0][2],-1);
      cap(m,rings.at(-1),center(profile.at(-1)[0]),profile.at(-1)[2],1);
    }
  }
  const center=y=>V(0,y,0);
  function rivet(p,a,r,c=gold){
    const n=polar(a,1),u=polar(a+PI/2,1);
    let prev;
    for(const [dep,radius,t] of [[-.21,.84,.64],[0,1,.82],[.36,.87,1],[.55,.51,1.13]]) {
      const row=Array.from({length:8},(_,i)=>{
        const q=i*tau/8;
        return vertex(add(add(add(p,n,r*dep),u,cos(q)*r*radius),Y,sin(q)*r*radius),tone(c,t));
      });
      if(prev)for(let j=0;j<8;j++) {
        const k=(j+1)%8;quad(brass,prev[j],prev[k],row[k],row[j],sub(row[j].p,p));
      }
      prev=row;
    }
    for(let i=0;i<8;i++) tri(brass,prev[i],prev[(i+1)%8],vertex(add(p,n,r*.61),c),n);
  }

  // The seat is made of five individual fitted planks. Both the outside
  // rounding and little eased edges between boards have their own profiles.
  const seatY=.765;
  const cuts=[-.214,-.125,-.016,.058,.146,.214];
  const colors=[0xb67339,0xc17b38,0xb16a30,0xbe7638,0xa7622e];
  function board(i) {
    const low=cuts[i],high=cuts[i+1],c=colors[i];
    const first=i===0,last=i===4;
    const stations=[
      [.695,.198,.003,.57],[.698,.207,.0018,.65],[.706,.213,.0007,.82],
      [.712,.214,.0005,.93],[.745,.214,.0005,1.01],[.754,.211,.0007,1.15],
      [.761,.206,.0015,1.25],[seatY,.198,.0023,1.08]
    ];
    const loops=[],steps=12;
    function face(y,r,inset,t,side=1) {
      const a=first?-PI/2:asin((low+inset)/r);
      const b=last? PI/2:asin((high-inset)/r);
      const angle=a+(b-a)*t;
      const p=polar(angle,r,y);p.z*=side;return p;
    }
    for(const [y,r,inset,lam] of stations) {
      const row=[];
      for(const s of [1,-1])for(let k=0;k<=steps;k++){
        const t=s===1?k/steps:1-k/steps;
        const p=face(y,r,inset,t,s);
        const shade=.985+.042*sin(137*p.x+2*s)+.026*cos(277*p.x);
        const normal=V(p.x,0,p.z).normalize();
        row.push(vertex(p,tone(c,lam*shade),normal));
      }
      loops.push(row);
    }
    for(let level=1;level<loops.length;level++){
      const old=loops[level-1],row=loops[level];
      for(let k=0;k<row.length;k++) {
        const l=(k+1)%row.length;
        const seam=k===steps||l===0;
        if(seam&&((l===0&&first)||(k===steps&&last)))continue;
        const radial=mix(old[k].n,old[l].n,.5);
        const dir=seam?V(k===steps?1:-1,0,0):radial;
        const shade=seam?(level===7?.78:.48):1;
        const a=[old[k],old[l],row[l],row[k]].map(p=>vertex(p.p,tone(p.c,shade),p.n));
        quad(oak,...a,dir,seam?0:(level===4?.81:.23));
      }
    }
    const xc=(low+high)*.5;
    cap(oak,loops[0],V(xc,.695,0),tone(c,.61),-1);
    cap(oak,loops.at(-1),V(xc,seatY,0),tone(c,1.04),1);
    // Tangential bands and long tapered grain are actual surface geometry.
    for(const side of [1,-1])for(let j=0;j<4;j++) {
      const y=.715+j*.008;
      let prev;
      const start=range(.02,.23),stop=range(.74,.99);
      for(let k=0;k<=16;k++){
        const t=k/16,u=start+(stop-start)*t;
        const dy=.002*sin(k*.47+side*1.9+j*3)+.001*cos(k*1.4-j);
        const p=face(y+dy,.21455,.001,u,side);
        const radius=(j%2?.00091:.00064)*sin(PI*t);
        const tint=tone(c,j%2?.645:1.32);
        const pair=[vertex(add(p,Y,radius),tint),vertex(add(p,Y,-radius),tint)];
        if(prev) quad(grain,prev[0],prev[1],pair[1],pair[0],V(p.x,0,p.z));
        prev=pair;
      }
    }
    const knots=[[-.084,.027,.010,.021],[.098,-.077,.008,.017],[.011,.147,.006,.013]];
    for(let j=0;j<12;j++){
      const f=(j+.4)/12;
      const x=low+.006+f*(high-low-.012),len=sqrt(max(0,.19*.19-x*x));
      if(len<.023)continue;
      const start=-len*range(.29,1),end=len*range(.27,1);
      const baseColor=tone(c,j%4===1?1.38:range(.68,.91));
      let prev;
      const thick=range(.00036,.00121);
      for(let k=0;k<=26;k++){
        const t=k/26,z=start+(end-start)*t;
        const amp=.0035*sin(z*34+i*3+x*17)+.0012*sin(z*121+x*23);
        let drift=0;
        for(const [cx,cz,rx,rz] of knots){
          const d=(x-cx)/(rx*2.7);
          const e=(z-cz)/(rz*1.43);
          drift+=Math.sign(d)*rx*1.23*Math.exp(-d*d-e*e);
        }
        const xx=x+amp+drift,r=thick*sin(PI*t)**.72*(.84+.17*sin(15*t+i));
        const a=vertex(V(xx-r,seatY+.00023,z),baseColor),b=vertex(V(xx+r,seatY+.00023,z),baseColor);
        if(prev) quad(grain,prev[0],prev[1],b,a,Y);
        prev=[a,b];
      }
    }
    for(const [cx,cz,rx,rz] of knots) {
      if(cx<low||cx>high)continue;
      for(const [a,b,shade] of [[.01,.53,.4],[.53,.66,.65],[.82,1,.60],[1,1.13,1.4]]) {
        const at=(j,r)=>vertex(V(cx+rx*r*cos(j)+.17*rx*sin(j*2),seatY+.00041,cz+rz*r*sin(j)),tone(c,shade));
        for(let j=0;j<17;j++){
          const q=tau*j/17,q1=tau*(j+1)/17;
          quad(grain,at(q,a),at(q,b),at(q1,b),at(q1,a),Y);
        }
      }
    }
  }
  for(let i=0;i<5;i++) board(i);
  turned(wood,center,[[.637,.145,0x54311f],[.644,.165,0x844221],[.663,.179,0x945028],[.696,.19,0x70381c]],36);
  turned(iron,center,[[.65,.162,metal],[.65,.176,steel],[.654,.182,metal],[.686,.19,metal],[.69,.188,steel],[.69,.172,steel]],36,true);
  turned(brass,center,[[.685,.186,copper],[.686,.191,copper],[.691,.192,gold],[.694,.187,copper]],36,true);
  for(let j=0;j<12;j++){
    const a=.28+j*tau/12;
    rivet(polar(a,.1865,.67),a,.0078);
  }

  const seatAngles=Array.from({length:3},(_,i)=>PI+.333+i*tau/3);
  // The three wedged through-tenons are also visible on the sitting surface.
  for(const a of seatAngles) {
    const at=y=>polar(a,.124,y);
    turned(wood,at,[[.7635,.016,0x683618],[.7655,.0157,0x592d19],[.7667,.013,0x97512d]],14);
    const q=at(.76688),u=polar(a+.72,.0129),v=polar(a+.72+PI/2,.00154);
    const plug=(i,j)=>vertex(add(add(q,u,i),v,j),0xd19556);
    quad(grain,plug(-1,-1),plug(-1,1),plug(1,1),plug(1,-1),Y);
  }
  // Foot rail, polished along the top outer edge by years of use.
  turned(iron,center,[[.22,.216,steel],[.22,.236,metal],[.224,.242,steel],[.242,.242,metal],
    [.248,.238,steel],[.249,.218,steel],[.246,.215,metal],[.224,.215,metal]],48,true,.83);
  turned(brass,center,[[.236,.241,copper],[.238,.243,copper],[.243,.243,gold],[.248,.24,gold],
    [.2496,.232,0xd6923c],[.247,.23,copper],[.241,.233,copper]],48,true);
  for(let j=0;j<3;j++) {
    const angle=seatAngles[j];
    const leg=y=>polar(angle,.226-.148*y,y);
    const base=[0x8f4725,0x9e5528,0xa35b29][j];
    const profile=[
      [.018,.026,.64],[.044,.03,.92],[.061,.031,1.16],[.078,.027,1],[.14,.025,.88],[.193,.03,1.05],
      [.205,.034,1.17],[.218,.033,.83],[.254,.032,.75],[.267,.035,1.07],[.277,.033,1.16],[.28,.029,.81],
      [.293,.029,.77],[.306,.034,1.13],[.335,.034,1.03],[.408,.028,.96],[.497,.024,1],
      [.541,.027,1.12],[.556,.033,.99],[.565,.034,1.24],[.569,.03,.67],[.579,.03,.74],
      [.583,.037,1.16],[.595,.04,1.05],[.61,.041,.99],[.625,.039,.86],[.669,.038,.65]
    ];
    turned(wood,leg,profile.map(([y,r,c])=>[y,r,tone(base,c)]),16,false,.63,1);
    turned(iron,leg,[[0,.024,metal],[.004,.03,steel],[.009,.032,metal],[.037,.033,metal],[.041,.031,steel]],16);
    turned(brass,leg,[[.034,.032,copper],[.036,.034,copper],[.041,.034,gold],[.044,.03,copper]],16,true);
    turned(iron,leg,[[.207,.032,steel],[.211,.037,metal],[.255,.037,metal],[.26,.032,steel]],16,true);
    turned(iron,leg,[[.606,.038,steel],[.612,.043,metal],[.634,.044,steel],[.643,.039,metal]],16,true);
    turned(brass,leg,[[.605,.039,copper],[.607,.043,copper],[.612,.044,gold],[.614,.041,copper]],16,true);
    rivet(add(leg(.02),polar(angle,.032)),angle,.0066,copper);
    rivet(add(leg(.625),polar(angle,.044)),angle,.0093,gold);
    rivet(polar(angle,.242,.231),angle,.0092,gold);
    // Socket plate tying each leg collar into the rail.
    const arc=y=>polar(angle,.215,y);
    turned(iron,arc,[[.215,.019,steel],[.221,.021,metal],[.247,.021,metal],[.253,.019,steel]],10);
    // Longitudinal grain follows the actual polygon surface of the turning.
    for(const [start,end] of [[1,6],[13,18]]) for(let a=0;a<16;a++) {
      const f=range(.26,.66),shade=tone(base,a%3===1?1.34:.635);
      const p=a*tau/16,q=(a+1)*tau/16;
      const outward=polar((p+q)/2,1);
      let prev;
      for(let t=start;t<end;t++) for(let k=0;k<=4;k++){
        if(t!==start&&k===0) continue;
        const [y0,r0]=profile[t],[y1,r1]=profile[t+1];
        const y=y0+(y1-y0)*k/4,r=r0+(r1-r0)*k/4;
        const g=(t-start+k/4)/(end-start);
        const shift=f+.112*sin(y*37+angle*5+a)+.044*sin(y*83+a*5);
        const width=(a%3===1?.062:.098)*sin(PI*g);
        const at=s=>vertex(add(add(leg(y),mix(polar(p,r),polar(q,r),shift+s*width)),outward,.00024),shade);
        const pair=[at(-1),at(1)];
        if(prev)quad(grain,prev[0],prev[1],pair[1],pair[0],outward);
        prev=pair;
      }
    }
  }
  for(const m of batches){
    const g=new THREE.BufferGeometry();
    for(const [k,a,size] of [['position',m.p,3],['normal',m.n,3],['color',m.c,3],['uv',m.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,size));
    const mat=new THREE.MeshStandardMaterial({name:m.name,roughness:m.roughness,metalness:m.metalness,vertexColors:true});
    const mesh=new THREE.Mesh(g,mat);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
