import * as THREE from "three";

// 익은 배나무 • a low, open-centred orchard tree, pruned to picking height.
// Ground pivot is at the root collar. Allow around 4.5 m between trees.
export const view = [.245,.184,1];

export function createProp() {
  const tree=new THREE.Group();
  tree.name="익은 배나무";
  let key=330047;
  const rnd=()=> (key=Math.imul(1664525,key)+1013904223>>>0)/4294967296;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=v=>new THREE.Color(v);
  const tau=Math.PI*2,U=V(0,1,0);
  function batch(name) {
    return {
      p:[],c:[],uv:[],ix:[],n:[],
      count(){return this.p.length/3},
      vertex(p,tint,u,v,normal){
        this.p.push(p.x,p.y,p.z);
        this.c.push(tint.r,tint.g,tint.b);
        this.uv.push(u,v);
        if(normal)this.n.push(normal.x,normal.y,normal.z);
      },
      join(a,b,n){
        for(let i=0;i<n;i++){
          const j=(i+1)%n;
          this.ix.push(a+i,a+j,b+j,a+i,b+j,b+i);
        }
      },
      close(roughness){
        const g=new THREE.BufferGeometry();
        for(const [attr,data,d] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2]])
          g.setAttribute(attr,new THREE.Float32BufferAttribute(data,d));
        g.setIndex(this.ix);
        if(this.n.length)g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
        else g.computeVertexNormals();
        const material=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
        const mesh=new THREE.Mesh(g,material);
        mesh.name=name;
        tree.add(mesh);
      }
    }
  }
  const wood=batch("Furrowed umber bark and pruning scars");
  const crown=batch("Canopy – cool shade to sunlit citron");
  const leaves=batch("Folded orchard leaves");
  const pears=batch("Ripe pear skin – gold with a warm blush");

  // Swept boughs with an irregular cross-section. The radial frame rotates
  // with the tangent so the relief follows the grain through a crook.
  function limb(records,n=9,shade=1,pruned=false) {
    const centers=records.map(([x,y,z])=>V(x,y,z)), start=wood.count();
    let e1=V(1,0,0),e2,axis;
    const spin=rnd()*tau, ridges=Array.from({length:n},()=>rnd()*.24+.85);
    const sections=[];
    for(let j=0;j<records.length;j++) {
      const p=centers[j], f=j/(records.length-1);
      const section=wood.count();
      const ring=[];
      sections.push(ring);
      axis=centers[Math.min(records.length-1,j+1)].clone().sub(centers[Math.max(j-1,0)]).normalize();
      if(Math.abs(e1.dot(axis))>.96)e1=V(0,0,1);
      e2=axis.clone().cross(e1).normalize();
      e1=e2.clone().cross(axis).normalize();
      for(let i=0;i<n;i++){
        const a=i*tau/n+spin+.17*Math.sin(4*f), ridge=ridges[i];
        const radius=records[j][3]*(.61+.39*ridge)*(1+.03*Math.cos(a*3+4*f));
        const q=p.clone().addScaledVector(e1,Math.cos(a)*radius).addScaledVector(e2,Math.sin(a)*radius);
        q.y=Math.max(0,q.y);
        ring.push(q);
        const color=C(0x381d14).lerp(C(0x95512c),Math.min(1,(q.y+.23)/1.08)*.77);
        color.multiplyScalar(shade*(1+(ridge-.968)*2.4)*(.95+.095*Math.sin(a*3+f*5)));
        wood.vertex(q,color,i/n,f);
      }
      if(j)wood.join(section-n,section,n);
    }
    // A small exposed heart and a raised bark lip on cut stubs.
    const end=centers.at(-1), r=records.at(-1)[3];
    const cap=wood.count();
    if(pruned) {
      for(const [radius,tint,off] of [[.92,0x69341c,.003],[.76,0xd59652,.008],[.55,0xf0b267,.009],[.42,0xb87537,.011],[.30,0xe9ad63,.012]]){
        const a0=wood.count();
        for(let i=0;i<n;i++) {
          const a=i*tau/n+spin+.17*Math.sin(4);
          const q=end.clone().addScaledVector(e1,r*radius*Math.cos(a)).addScaledVector(e2,r*radius*Math.sin(a)).addScaledVector(axis,off);
          wood.vertex(q,C(tint),.5+.5*radius*Math.cos(a),.5+.5*radius*Math.sin(a));
        }
        wood.join(a0-n,a0,n);
      }
    }
    const last=wood.count();
    wood.vertex(centers[0],C(0x482516),.5,.5);
    wood.vertex(pruned?end.clone().addScaledVector(axis,.014):end,C(pruned?0x874425:0x653719),.5,.5);
    for(let i=0;i<n;i++) {
      const k=(i+1)%n, top=(pruned?last:cap)-n;
      wood.ix.push(start+i,last,start+k,top+i,top+k,last+1);
    }
    // A few narrow, tapered furrows follow each bend of the cambium.
    if(!pruned && n>=9 && records.length>=4) {
      for(let i=0;i<n;i++){
        const a=1+((i*7+2)%Math.min(3,records.length-2));
        const b=Math.min(records.length-1,a+(n===16?2+i%4:2));
        const shade=C(i%3===0?0x9c592e:0x60311e);
        let previous;
        for(let j=a;j<=b;j++){
          const mid=sections[j][i],next=sections[j][(i+1)%n];
          const u=.29+.135*Math.sin(j*2+3*i);
          const width=(j===a||j===b)?.01:.087+.033*Math.sin(i);
          const id=wood.count();
          for(const v of [-1,1]){
            const start=mid.clone().lerp(next,u+v*width);
            const q=start.clone().lerp(centers[j],-.027);
            wood.vertex(q,shade,(v+1)/2,(j-a)/(b-a));
          }
          if(previous)wood.ix.push(previous,previous+1,id,id,previous+1,id+1);
          previous=id;
        }
      }
    }
  }
  limb([[0,0,0,.345],[-.066,.195,0,.284],[-.167,.46,.025,.213],[-.182,.754,.058,.181],[-.11,1,.055,.218],
    [.084,1.286,.004,.166],[.09,1.58,.02,.168],[-.132,1.995,.06,.116],[-.07,2.281,.01,.109],[.03,2.772,-.185,.071],[.09,3.34,-.21,.039]],16);
  for(let i=0;i<7;i++) {
    const t=i*tau/7, l=.56+rnd()*.28;
    const x=Math.cos(t),z=Math.sin(t);
    limb([[-.125,.373,.039,.125],[.216*x-.09,.158,z*.188+.027,.153],[l*x*.57-.029,.074,l*z*.529,.109],
      [l*x*.759+z*.061,.021,l*z*.78-.043*x,.057],[l*x*.95+z*.057,.009,l*z*.955+.025,.013]],8,.81);
  }
  limb([[-.143,.88,.01,.166],[-.36,1.24,.069,.146],[-.69,1.409,.025,.115],[-.977,1.481,.159,.089],[-1.16,1.67,.26,.071],[-1.23,1.992,.274,.027]]);
  limb([[-.68,1.395,.049,.076],[-.85,1.641,-.326,.062],[-.98,2.29,-.69,.025]]);
  limb([[-.97,1.484,.154,.054],[-1.368,1.603,.078,.036],[-1.587,1.884,.023,.014]]);
  limb([[.042,1.244,.012,.134],[.348,1.479,.015,.128],[.71,1.522,.001,.096],[.973,1.734,.115,.078],[1.221,2.207,.178,.031]]);
  limb([[.697,1.512,.002,.068],[.905,1.799,-.306,.05],[.928,2.286,-.816,.037]]);
  limb([[.074,1.44,.008,.119],[.169,1.727,.422,.075],[.033,1.98,.716,.055],[-.057,2.34,.941,.022]]);
  limb([[-.039,1.736,-.009,.091],[-.154,1.888,-.486,.057],[-.21,2.488,-1.001,.028]]);
  limb([[-.09,1.953,.022,.097],[.451,2.286,.04,.072],[.695,2.8,.092,.036]]);
  limb([[-.148,1.93,.022,.099],[-.588,2.279,.04,.067],[-.812,2.804,.192,.026]]);
  limb([[0,2.677,-.14,.069],[-.174,2.807,.287,.046],[-.238,3.084,.614,.021]]);
  limb([[-.18,.667,.105,.097],[-.076,.72,.179,.101],[-.032,.786,.246,.081]],11,1,true);
  limb([[.325,1.461,.009,.082],[.435,1.594,.184,.071],[.471,1.652,.243,.056]],10,.94,true);
  limb([[-.138,1.049,-.036,.102],[-.233,1.194,-.214,.081],[-.225,1.257,-.282,.059]],10,.91,true);

  function leaf(p,aim,up,length,width,lo,hi) {
    const side=up.clone().cross(aim).normalize();
    if(side.lengthSq()<.1)side.set(1,0,0);
    const lift=aim.clone().cross(side).normalize();
    const a=leaves.count();
    leaves.vertex(p,lo,.5,0);
    for(const t of [.34,.68]){
      const mid=p.clone().addScaledVector(aim,length*t).addScaledVector(lift,t===.34?0:-width*.06);
      const w=width*(t===.34?.97:.82);
      leaves.vertex(mid.clone().addScaledVector(side,-w),lo.clone().lerp(hi,t*.8),0,t);
      leaves.vertex(mid.clone().addScaledVector(lift,w*.36),lo.clone().lerp(hi,t+.27),.5,t);
      leaves.vertex(mid.clone().addScaledVector(side,w),lo.clone().lerp(hi,t*.9),1,t);
    }
    leaves.vertex(p.clone().addScaledVector(aim,length).addScaledVector(lift,-width*.64),hi,.5,1);
    leaves.ix.push(a,a+1,a+2,a,a+2,a+3,a+1,a+4,a+2,a+2,a+4,a+5,a+2,a+5,a+3,a+3,a+5,a+6,
      a+4,a+7,a+5,a+5,a+7,a+6);
  }
  // Scalloped masses overlap in a few broad tiers. Each is lit from within
  // by a continuous cool-to-warm colour wash, with small sprays at the rim.
  const templates=[1,2].map(d=>new THREE.IcosahedronGeometry(1,d).attributes.position);
  const clouds=[];
  function cloud(center,r,grade,d) {
    const src=templates[d], phase=tau*rnd(), split=rnd();
    clouds.push([center,r]);
    for(let i=0;i<src.count;i+=3) {
      const dirs=[], points=[];
      for(let j=0;j<3;j++){
        const v=V().fromBufferAttribute(src,i+j).applyAxisAngle(U,phase);
        const f=1+.073*Math.cos(v.z*3+v.x*5+phase)*Math.sin(v.y*6+v.z*2)+.039*Math.sin(v.x*8-v.z*3+phase);
        points.push(v.clone().multiply(r).multiplyScalar(f).add(center));
        dirs.push(v);
      }
      const flat=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
      for(let j=0;j<3;j++) {
        const p=points[j],v=dirs[j];
        const normal=v.clone().divide(r).normalize().lerp(flat,.39).normalize();
        const value=THREE.MathUtils.clamp(.36+(p.y-2.1)*.26+v.y*.28+.079*Math.cos(v.x*3+phase+v.z)+grade,.025,1);
        const color=C(0x0c3930).lerp(C(0x307c36),Math.min(1,value*1.6)).lerp(C(0x87b72f),Math.max(0,(value-.52)*1.64));
        color.multiplyScalar(.89+.16*split);
        crown.ix.push(crown.count());
        crown.vertex(p,color,v.x*.5+.5,v.y*.5+.5,normal);
      }
    }
  }
  function puff(x,y,z,w,h,depth,hue) {
    const p=V(x,y,z),r=V(w,h,depth);
    cloud(p,r.clone().multiplyScalar(.91),hue,1);
    const theta=tau*rnd();
    for(let i=0;i<6;i++){
      const a=theta+tau*i/6, k=.43+.14*rnd();
      const axis=V(Math.sin(a)*.655,.37*rnd()-.21,Math.cos(a)*.65);
      const c=axis.clone().multiply(r).add(p);
      cloud(c,r.clone().multiplyScalar(k),hue+rnd()*.13-.085,0);
    }
    for(let i=0;i<23;i++) {
      const a=tau*rnd(),b=rnd()*1.67-.55;
      const normal=V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
      const origin=normal.clone().multiply(r).multiplyScalar(.79).add(p);
      const tangent=V(Math.cos(a),0,-Math.sin(a));
      const t=THREE.MathUtils.clamp(.24+.37*(origin.y-1.62),0,1);
      const green=C(0x155330).lerp(C(0x5e861f),t*.81);
      const light=C(0x589c26).lerp(C(0xa0c62f),t*.94);
      for(let k=-1;k<=1;k++){
        const aim=normal.clone().addScaledVector(tangent,.601*k+.146).addScaledVector(U,rnd()*.6-.37).normalize();
        leaf(origin,aim,normal.clone().addScaledVector(U,1.18).normalize(),.189+.105*rnd(),.055+.035*rnd(),green,light);
      }
    }
  }
  puff(-1.21,2.06,.239,.778,.568,.722,-.011);
  puff(1.231,2.158,.131,.777,.614,.716,.021);
  puff(-.071,2.381,.961,.897,.578,.663,-.026);
  puff(-.218,2.426,-1.056,.911,.602,.632,.022);
  puff(-.986,2.307,-.692,.72,.613,.709,-.027);
  puff(.904,2.362,-.814,.832,.607,.666,-.011);
  puff(-.799,2.775,.072,.801,.701,.819,.031);
  puff(.689,2.915,.034,.878,.657,.828,.037);
  puff(.118,3.349,-.221,.836,.596,.721,.052);
  puff(-.237,3.066,.608,.753,.562,.709,.027);

  // Individual pear shoulders, rounded bellies, russet bases and curved stems.
  // Locations are the necks of fruit. Stems join the nearest bearing branchlet.
  function pear(x,y,z,s) {
    const start=V(x,y,z);
    let target,closest=Infinity;
    for(const [c,r] of clouds) {
      const distance=c.distanceTo(start)/r.length()+Math.max(0,y+.22-c.y)*2;
      if(distance<closest){closest=distance;target=c}
    }
    const inward=target.clone().sub(start);inward.y=Math.max(.26,inward.y);
    const base=start.clone().addScaledVector(inward.normalize(),.045*s).addScaledVector(U,.118*s);
    const anchor=base.clone().lerp(target,.60);
    const socket=base.clone().lerp(anchor,.71);
    socket.y=base.y+.037*s;
    const pivot=base.clone().lerp(start,.51).add(V(.015,.021,0));
    limb([[...anchor.toArray(),.017],[...socket.toArray(),.014],[...base.toArray(),.011],[...pivot.toArray(),.009],[x,y-.019,z,.008]],5,.67);
    const side=rnd()<.5?-1:1;
    leaf(base,V(side*.812,-.23,.19*Math.sign(z)+rnd()-.48).normalize(),V(0,.63,Math.sign(z)),.21*s,.062*s,C(0x174628),C(0x83af26));
    leaf(base,V(-side*.715,.23,.34-rnd()).normalize(),V(0,.61,Math.sign(z)),.145*s,.048*s,C(0x20532c),C(0x89bd32));
    const tilt=side*rnd()*.27, blush=rnd()*tau;
    const rings=[
      [0,.015,0x79742a],[-.021,.041,0xd7b52c],[-.068,.048,0xf3c833],[-.132,.089,0xf7b821],
      [-.176,.107,0xf7a421],[-.222,.096,0xf2951a],[-.255,.064,0xd7781a],[-.261,.021,0xa1521e]
    ];
    const n=10, first=pears.count();
    for(const [h,r,col] of rings) {
      const curr=pears.count();
      for(let i=0;i<n;i++) {
        const a=tau*i/n,f=r*s*(1+.036*Math.sin(3*a+x));
        const q=V(f*Math.cos(a),h*s,f*Math.sin(a)).applyAxisAngle(V(0,0,1),tilt).add(start);
        const color=C(col).lerp(C(0xd84813),.62*Math.max(0,Math.cos(a-blush))*(r/.107));
        pears.vertex(q,color,i/n,-h/.261);
      }
      if(curr!==first)pears.join(curr-n,curr,n);
    }
    const cap=pears.count();
    pears.vertex(start,C(0x66521d),.5,0);
    pears.vertex(V(0,-.252*s,0).applyAxisAngle(V(0,0,1),tilt).add(start),C(0x753619),.5,1);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      pears.ix.push(first+i,cap,first+j,cap-n+i,cap-n+j,cap+1);
    }
  }
  [
    [-1.467,2.267,.989,1.11],[-1.201,1.817,.836,1.03],
    [-1.761,1.798,.431,1.08],[-.867,2.312,1.343,.96],
    [-.395,2.536,1.733,1.08],[-.182,2.001,1.393,1.04],[.323,2.369,1.725,1.13],
    [.548,2.09,1.287,.91],[1.322,2.391,.914,1.09],[1.016,2.133,.843,.94],
    [1.683,2.171,.814,.94],[1.154,1.826,.704,1.02],[1.635,1.814,.403,.96],
    [-1.311,2.84,.853,1.04],[-.426,3.048,1.407,1.05],[.038,3.201,1.376,.92],
    [.625,2.96,.991,1.08],[.948,2.803,1.049,.96],[.771,3.505,.482,.91],
    [1.432,2.174,-1.466,.97],[.862,2.416,-1.616,1.04],
    [.206,2.223,-1.729,1.03],[-.381,2.483,-1.766,1.06],[-.683,2.264,-1.675,.91],
    [-1.177,2.533,-1.523,1.08],[-1.486,2.036,-1.276,1.08],[-1.697,2.338,-.628,.98],
    [-.607,3.212,-.948,1.07],[.049,3.425,-1.052,.93],[.858,2.995,-1.121,1]
  ].forEach(a=>pear(...a));
  // Water shoots left below the main scaffold after summer pruning.
  function shoot(a,b,c,phase) {
    limb([[...a,.024],[...b,.016],[...c,.007]],6,1.04);
    const tip=V(...c);
    for(let i=0;i<6;i++) {
      const base=V(...b).lerp(tip,i/5);
      const angle=i*2.4+phase;
      const aim=V(Math.cos(angle),.42+(.14*i),Math.sin(angle)).normalize();
      leaf(base,aim,V(0,1,.7).normalize(),.212-.011*i,.057,C(0x215a2d),C(0x98be31));
    }
  }
  shoot([-.125,.949,.066],[-.319,.983,.227],[-.419,1.077,.249],2.3);
  shoot([-.099,.276,-.127],[.143,.322,-.172],[.21,.355,-.222],3.4);
  shoot([-.894,1.444,.122],[-.929,1.451,.294],[-1.076,1.413,.383],1.04);
  wood.close(.84);
  crown.close(.88);
  leaves.close(.74);
  pears.close(.51);
  return tree;
}
