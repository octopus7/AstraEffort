import * as THREE from 'three';

// 나무 수문. Insert on the bed of a 1.20 m clear channel; flow along local Z.
// Seat the origin at +.16 m on a 2 m wide stone canal, with the feet on
// its .80 m caps. For a straight X-axis watercourse turn 90 degrees on Y.
export const view=[.566,.32,1];
const TAU=2*Math.PI,{sin,cos}=Math;
const V=(...args)=>new THREE.Vector3(...args);
const C=(h,f=1)=>new THREE.Color(h).multiplyScalar(f);

function timberTexture(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=512;c.height=1024;
  const g=c.getContext('2d');
  g.fillStyle='#f4efdf';g.fillRect(0,0,512,1024);
  const knots=[[109,215,18],[326,712,23],[447,425,9],[180,884,11]];
  for(let i=-2;i<130;i++){
    const x=i*4;
    g.beginPath();
    for(let y=0;y<=1024;y+=4){
      let dx=3*sin(y*.016+i*.12)+2*sin(.031*y+x*.09)+.6*sin(y*.109+i);
      for(const [a,b,r] of knots){
        const d=Math.hypot(x-a,(y-b)*.35);
        dx+=Math.sign(x-a)*r*1.62*Math.exp(-d/(r*1.4));
      }
      g.lineTo(x+dx,y);
    }
    g.lineWidth=1.2+3.8*(.5+.5*cos(i*3.454))**5;
    g.strokeStyle=i%3===0?'rgba(255,253,227,.79)':i%5===0?'rgba(122,63,22,.36)':'rgba(125,64,20,.17)';
    g.stroke();
  }
  for(const [x,y,r] of knots){
    for(let j=4;j>0;j--){
      g.beginPath();g.ellipse(x,y,r*j/4,r*.59*j,.031,0,TAU);
      g.fillStyle=j===1?'rgba(59,25,13,.55)':j%2?'#eddbb0':'#c99d71';
      g.fill();
    }
  }
  const t=new THREE.CanvasTexture(c);
  t.name='Quarter sawn cedar with compressed knots';
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return t;
}

export function createProp(){
  let seed=315;
  const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const root=new THREE.Group();
  root.name='나무 수문';
  const batches=[];
  function make(name,roughness,metalness=0,map=null){
    const m={name,p:[],c:[],uv:[],ix:[],roughness,metalness,map};
    batches.push(m);return m;
  }
  const wood=make('Flood seasoned red cedar',.78,0,timberTexture());
  const steel=make('Blacksmith forged bands',.53,.6);
  const brass=make('Oxidised bronze bearings',.46,.69);
  const rope=make('Oil dressed hemp',.92);
  const ink=0x35414a, iron=0x52606a, shine=0x95a4a6, gold=0xc1843b;
  const cedar=[0xa4592f,0xb66935,0x9e5830,0xbf753d,0xaa5c2a,0xad693b,0xbc733d];
  const A=(x,y,z)=>[x,y,z];
  function frame(a,b,hint=[0,0,1]){
    const o=V(...a),t=V(...b).sub(o),length=t.length();
    t.normalize();
    const x=V().crossVectors(t,V(...hint));
    if(x.lengthSq()<.001)x.crossVectors(t,V(1,0,0));
    x.normalize();
    const z=V().crossVectors(x,t);
    return (v,u,d)=>o.clone().addScaledVector(t,v*length).addScaledVector(x,u).addScaledVector(z,d);
  }
  function vertex(m,p,c,u,v){
    const i=m.p.length/3;
    m.p.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);m.uv.push(u,v);return i;
  }
  // Join successive sections, leaving a separate UV seam for each plank.
  function sweep(m,rows,n,sample){
    const step=n+1;
    for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
      const [p,c,u,v]=sample(rows[j],i%n,i/n,j);
      const a=vertex(m,p,c,u,v);
      if(i<n&&j+1<rows.length)m.ix.push(a,a+1,a+step,a+1,a+step+1,a+step);
    }
    for(const [k,rev] of [[0,true],[rows.length-1,false]]){
      const base=m.p.length/3;
      for(let i=0;i<n;i++){
        const [p,c]=sample(rows[k],i,i/n,k);
        vertex(m,p,c.multiplyScalar(.9),.22+.14*cos(i/n*TAU),.22+.14*sin(i/n*TAU));
      }
      for(let i=1;i<n-1;i++)m.ix.push(base,base+i+(rev?1:0),base+i+(rev?0:1));
    }
  }
  function beam(m,h,a,b,w,d,bev=.009,wet=false,hint){
    const axes=frame(a,b,hint),len=V(...a).distanceTo(V(...b));
    const c=bev/len,rad=Math.min(bev,w*.22,d*.22);
    const x=w*.5,z=d*.5;
    const ring=[[-x+rad,z],[x-rad,z],[x,z-rad],[x,-z+rad],[x-rad,-z],[-x+rad,-z],[-x,-z+rad],[-x,z-rad]];
    const timber=m===wood;
    if(timber){
      ring.splice(5,0,[-x+rad*1.6,-z]);
      ring.splice(5,0,[x-rad*1.6,-z]);
      ring.splice(1,0,[x-rad*1.6,z]);
      ring.splice(1,0,[-x+rad*1.6,z]);
    }
    const uv=rnd()*.61,f=rnd()*.14;
    const layers=[[0,.91,.78],[c,1,1.08],[1-c,1,1.1],[1,.91,.8]];
    const sloped=timber&&a[1]<.19&&b[1]>.61&&b[1]<.72;
    if(wet)layers.splice(2,0,[.15/len,1,.95],[.28/len,1,.93],[.35/len,1,1],[.38/len,1,1],[.46/len,1,.97]);
    if(sloped)layers.splice(2,0,[.15,1,.95],[.26,1,.93],[.36,1,1],[.416,1,1],[.57,1,.97]);
    sweep(m,layers,ring.length,([t,s,l],i,u,j)=>{
      const [w1,d1]=ring[i],point=axes(t,w1*s,d1*s);
      let col=C(h,l*(.94+.07*sin(u*TAU+f)));
      if(wet||sloped){
        const a=.38+.018*sin(point.x*15)+.014*cos(point.x*47);
        if(!sloped&&j===4)point.y=a-.015;
        if(!sloped&&j===5)point.y=a+.006;
        col.lerp(C(0x28483d),j<=3?.72:j===4?.61:j===5?.34:0);
        if(j===5)col.lerp(C(0x8c9d4a),.41);
        if(j===0)col.multiplyScalar(.6);
      }
      if(timber)col.multiplyScalar([.65,1.06,1,.79,.51,.51,.68,1,1.05,.77,.55,.51][i]);
      return [point,col,uv+u*.914,f+t*.74];
    });
  }
  function shaft(m,h,a,b,rad,n=12,hint){
    const axes=frame(a,b,hint),k=Math.min(.24,.12*rad/V(...a).distanceTo(V(...b)));
    sweep(m,[[0,.87,.67],[k,1,1.08],[1-k,1,.98],[1,.87,1.18]],n,([v,s,l],i,u)=>{
      const w=u*TAU;
      return [axes(v,rad*s*sin(w),rad*s*cos(w)),C(h,l*(.94+.06*cos(3*w))),u,v];
    });
  }
  function box(m,h,x,y,z,w,height,d,b=.007){
    beam(m,h,[x,y-height*.5,z],[x,y+height*.5,z],w,d,Math.min(b,height*.29));
  }
  function bolt(x,y,z,f=1,r=.021){
    shaft(steel,ink,[x,y,z-f*.007],[x,y,z+f*.005],r*1.42,8);
    shaft(steel,shine,[x,y,z+f*.004],[x,y,z+f*r*1.02],r,6);
  }
  // Horizontally reinforced sheeting, with a tide line on both faces.
  for(let i=0;i<7;i++){
    const x=(i-3)*.165,top=.837+.011*rnd();
    beam(wood,cedar[i],[x,.009,0],[x,top,0],.163,.104,.006,true);
  }
  box(steel,ink,0,.029,0,1.158,.058,.128);
  box(wood,0x824524,0,.842,0,1.172,.091,.159,.011);
  for(const f of [-1,1]){
    for(const y of [.117,.733]){
      box(steel,y<.19?0x334c4d:iron,0,y,.067*f,1.024,.068,.031,.006);
      for(const x of [-.443,-.208,.208,.443])bolt(x,y,.081*f,f,.016);
    }
    for(const s of [-1,1]){
      beam(wood,0xa25b2e,[s*.419,.178,f*.073],[s*.032,.673,f*.073],.068,.047,.006);
      bolt(s*.372,.23,.096*f,f,.014);
      bolt(s*.068,.63,.096*f,f,.014);
    }
  }
  // Grooved wooden guide rails bolted to independent piers.
  for(const s of [-1,1]){
    const x=s*.746;
    box(wood,s===1?0x91502b:0xa05932,x,1.292,0,.243,1.304,.242,.016);
    box(steel,ink,x,.687,0,.322,.094,.378,.011);
    box(steel,iron,x,.769,0,.268,.125,.266);
    box(brass,0x997044,x,.831,0,.271,.022,.276,.004);
    box(steel,ink,x,1.492,0,.26,.246,.26);
    box(steel,iron,x,1.7,0,.263,.078,.267);
    box(steel,iron,x,1.932,0,.268,.05,.268);
    box(wood,0xaf6c3e,x,1.978,0,.211,.069,.202,.014);
    box(steel,ink,s*.588,.34,0,.023,.676,.242);
    for(const f of [-1,1]){
      beam(wood,0x884722,[s*.568,.01,.118*f],[s*.568,1.383,.118*f],.116,.112,.008,true);
      box(steel,ink,s*.568,.035,.117*f,.127,.061,.126);
      box(steel,iron,s*.568,1.316,.118*f,.13,.097,.126);
      box(steel,ink,s*.678,.786,.169*f,.275,.066,.034);
      bolt(s*.572,.786,.185*f,f);
      bolt(s*.76,.786,.185*f,f);
      bolt(s*.569,1.316,.18*f,f);
      bolt(x,1.496,.131*f,f,.022);
      bolt(x,1.699,.131*f,f,.019);
      beam(wood,0x824022,[x,.702,f*.289],[x,1.15,f*.071],.12,.111,.009);
      box(steel,ink,x,.672,f*.274,.142,.064,.134);
      // The two cheek blocks support the cap lintel against racking.
      beam(wood,0xa3572b,[s*.681,1.626,f*.023],[s*.456,1.781,f*.023],.085,.061,.007);
    }
  }
  box(wood,0xab5f31,0,1.839,0,1.966,.166,.238,.017);
  for(const s of [-1,1]){
    box(steel,ink,s*.931,1.839,0,.071,.18,.258);
    box(steel,iron,s*.745,1.839,0,.125,.182,.26);
    for(const f of [-1,1])bolt(s*.745,1.84,f*.129,f,.031);
  }

  // Winch axle, bronze bushes and the two turns of doubled lifting rope.
  const line=(m,h,x1,x2,r,y=1.501,z=0,n=16)=>shaft(m,h,[x1,y,z],[x2,y,z],r,n);
  line(wood,0x8f4b26,-.625,.625,.081);
  line(steel,ink,-.967,-.612,.049);
  line(steel,ink,.612,1.103,.049);
  for(const s of [-1,1]){
    line(steel,iron,s*.529,s*.62,.093);
    line(brass,gold,s*.867,s*.922,.096);
    line(brass,gold,s*.588,s*.628,.104);
    const x=.327*s;
    for(const q of [-1,1])line(steel,iron,x+q*.105,x+q*.079,.125);
    for(let j=0;j<7;j++){
      line(rope,j%3===0?0xc99d59:0xd4ad6b,x-.079+j*.022,x-.056+j*.022,.103);
    }
    for(const f of [-1,1]){
      // Bent straps cradle both faces of the leaf.
      box(steel,iron,x,.849,.087*f,.064,.172,.021);
      bolt(x,.834,.097*f,f,.014);
      shaft(brass,0xb67d40,[x,.925,.076*f],[x,.925,.111*f],.031,10);
    }
    box(steel,ink,x,.912,0,.064,.032,.174);
    // Three twisted strands touch the tangent of the drum.
    for(let j=0;j<3;j++){
      const phase=j*TAU/3;
      sweep(rope,Array.from({length:33},(_,i)=>i/32),5,(t,i,u)=>{
        const a=phase+t*TAU*5,b=u*TAU;
        return [V(x+.008*sin(a)+.0089*sin(b),.918+t*.596,.092+.008*cos(a)+.0089*cos(b)),C(j===1?0xbb8a50:0xd3aa6e,.94+.1*cos(b)),u,t];
      });
    }
  }
  // A ratchet and bronze pawl hold the sluice at the selected height.
  line(steel,ink,.933,1.008,.185,1.501,0,28);
  line(steel,iron,.997,1.024,.15,1.501,0,24);
  line(brass,0xb2783d,1.02,1.039,.105);
  line(steel,ink,1.031,1.077,.081);
  for(let i=0;i<14;i++){
    const a=i*TAU/14;
    const P=(r,q)=>A(.973,1.501+r*cos(a+q),r*sin(a+q));
    beam(steel,iron,P(.159,-.072),P(.211,.051),.048,.072,.006,false,[1,0,0]);
    if(i%2===0)line(steel,shine,1.019,1.033,.012,1.501+.131*cos(a),.131*sin(a),6);
  }
  beam(brass,0xb78441,[.974,1.811,-.068],[.974,1.666,-.09],.042,.033,.005,false,[1,0,0]);
  line(steel,shine,.98,1.007,.028,1.816,-.069,8);
  beam(steel,iron,[1.077,1.545,-.043],[1.077,1.252,.226],.078,.055,.008,false,[1,0,0]);
  line(steel,shine,1.091,1.13,.044,1.501,0,8);
  line(brass,gold,1.047,1.141,.049,1.267,.209);
  line(wood,0xb5622b,1.125,1.329,.042,1.267,.209);
  line(steel,ink,1.313,1.346,.048,1.267,.209);
  line(steel,shine,1.344,1.356,.021,1.267,.209,6);
  line(steel,iron,-.989,-.941,.067,1.501,0,8);

  for(const {name,p,c,uv,ix,roughness,metalness,map} of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setIndex(ix);g.computeVertexNormals();
    const model=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true}));
    model.name=name;root.add(model);
  }
  return root;
}
