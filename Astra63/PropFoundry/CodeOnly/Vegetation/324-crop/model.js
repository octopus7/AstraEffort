import * as THREE from 'three';

// 포도 덩굴 지주. An independent trellis bay. Stakes 1.88 m apart on X,
// bottom of stakes and the woody vine at y = 0. Leave about 2.45 m per bay.
export const view = [.17,.235,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='포도 덩굴 지주';
  const P=(x,y,z)=>new THREE.Vector3(x,y,z);
  let seed=324;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const pick=a=>a[Math.floor(rand()*a.length)], TAU=Math.PI*2;
  const C=(h,s=1)=>new THREE.Color(h).multiplyScalar(s);
  const surface=(name,roughness)=>({name,roughness,p:[],f:[],c:[],uv:[]});
  const timber=surface('Split chestnut stakes and rail',.83);
  const coir=surface('Wound flax cord',.94);
  const bark=surface('Knotted grape trunk and shoots',.86);
  const leaf=surface('Folded grape leaves, yellowing at the margins',.8);
  const fruit=surface('Dusty bloom on the ripe grapes',.44);
  function vertex(mat,p,c,u=0,w=0){
    mat.p.push(p.x,p.y,p.z);mat.c.push(c.r,c.g,c.b);mat.uv.push(u,w);
    return mat.p.length/3-1;
  }
  function tri(m,a,b,d,c){
    m.f.push(vertex(m,a,c),vertex(m,b,c,1),vertex(m,d,c,.5,1));
  }

  // Radial cross sections transported along the cord or the growing shoot.
  function tube(m,points,n,N,r0,r1,clr,opts={}){
    const pts=points.map(p=>p.isVector3?p:P(...p));
    const curve=new THREE.CatmullRomCurve3(pts);
    const list=curve.getPoints(n), frames=curve.computeFrenetFrames(n,false);
    const base=m.p.length/3;
    const variance=Array.from({length:N},()=>rand()-.5);
    for(let i=0;i<=n;i++){
      const t=i/n;
      const r=(r0+(r1-r0)*t)*(opts.trunk?1+.055*Math.sin(i*2.7):1);
      for(let j=0;j<N;j++){
        const a=TAU*j/N+t*(opts.twist||0),s=variance[j];
        const dr=r*(1+s*(opts.grain||0));
        const p=list[i].clone().addScaledVector(frames.normals[i],dr*Math.cos(a)).addScaledVector(frames.binormals[i],dr*Math.sin(a));
        if(opts.grounded&&i===0)p.y=0;
        let col=C(clr).lerp(C(opts.tip||clr),t);
        col.multiplyScalar((1+s*(opts.grain||.025)*2)*(opts.grounded?.63+.37*Math.min(1,t*3):1));
        vertex(m,p,col,j/N,t);
        if(i){
          const a=base+(i-1)*N+j,b=base+(i-1)*N+(j+1)%N;
          m.f.push(a,b,b+N,a,b+N,a+N);
        }
      }
    }
    if(opts.cap){
      for(const i of [0,n]){
        const B=base+i*N;
        const at=vertex(m,list[i],C(opts.cap));
        for(let j=0;j<N;j++){
          const k=B+j,b=B+(j+1)%N;
          m.f.push(at,i? k:b,i?b:k);
        }
      }
    }
  }

  // Lopped, thumb-beveled stake ends have a darker band of bark below the cut.
  function wood(a,b,r,h){
    const axis=b.clone().sub(a).normalize();
    const right=h?P(0,1,0):P(1,0,0);
    const out=axis.clone().cross(right).normalize();
    const U=out.clone().cross(axis).normalize();
    const ring=(t,f,angle)=>{
      const p=a.clone().lerp(b,t);
      p.z+=.013*Math.sin(Math.PI*t);
      p.addScaledVector(U,Math.cos(angle)*f*r).addScaledVector(out,Math.sin(angle)*f*r);
      if(t===0&&!h)p.y=0;
      return p;
    };
    const side=9;
    let radii=Array.from({length:side},()=>.91+rand()*.145);
    const faces=['#93582f','#84492b','#91502e','#9d613a','#ad6939','#a15c30','#8c4f2e','#975632','#854526'];
    for(let j=0;j<side;j++){
      const get=(t,q,f=1)=>ring(t,f*(radii[j]*(1-q)+radii[(j+1)%side]*q),(j+q)*TAU/side);
      let prev;
      const sections=[[0,h?.83:1,.55],[.017,h?1:1.02,.61],[.44,1,.99],[.89,.94,1.06],[.983,.93,1.1],[1,.785,1.27]];
      for(const [t,scale,ct] of sections){
        const prevIdx=timber.p.length/3;
        for(let k=0;k<2;k++)vertex(timber,get(t,k,scale),C(faces[j],ct),k,t);
        if(prev!==undefined)timber.f.push(prev,prev+1,prevIdx+1,prev,prevIdx+1,prevIdx);
        prev=prevIdx;
      }
      for(const t of [0,1]){
        const scale=t?.785:h?.83:1;
        const A=get(t,0,scale),B=get(t,1,scale);
        tri(timber,t?b:a,t?A:B,t?B:A,C(t?'#d59756':'#97572f',.91+rand()*.15));
      }
      for(let i=0;i<4;i++){
        const s=.07+rand()*.70, k=.25+rand()*.49, span=.043+rand()*.139;
        const on=(t,q)=>{
          const l=sections.findIndex(row=>row[0]>=t);
          const [t0,s0]=sections[l-1],[t1,s1]=sections[l];
          const a=get(t0,0,s0).lerp(get(t0,1,s0),q);
          const b=get(t1,0,s1).lerp(get(t1,1,s1),q);
          const angle=(j+.5)*TAU/side;
          return a.lerp(b,(t-t0)/(t1-t0)).addScaledVector(out,.00076*Math.sin(angle)).addScaledVector(U,.00076*Math.cos(angle));
        };
        const color=C(i%2?'#b06d3c':'#68371e',.85+rand()*.18);
        tri(timber,on(s,k),on(s+span*.44,k-.115),on(s+span,k+.05),color);
      }
    }
  }
  const rail=t=>1.358+.045*t;
  for(const s of [-1,1]){
    const x=s*.945;
    wood(P(x-s*.04,0,-.062),P(x+s*.014,1.634+s*.054,-.064),.081,false);
  }
  wood(P(-1.152,rail(-1.152),.054),P(1.141,rail(1.141),.054),.058,true);

  // Cross lashings lie over the two timbers, with a small tied-off tail at the side.
  for(const s of [-1,1]){
    const x=s*.946,y=rail(x);
    for(let k=0;k<4;k++) {
      const d=(k-1.5)*.021;
      const p=[
        [x-.101+d,y+.057,-.088],[x-.067+d,y+.097,.042],
        [x-.03+d,y+.062,.116],[x+.03+d,y-.042,.124],
        [x+.078+d,y-.082,.064],[x+.096+d,y-.074,-.072],
        [x+.037+d,y-.033,-.14],[x-.05+d,y+.031,-.138],
        [x-.101+d,y+.057,-.088]
      ];
      tube(coir,p,16,5,.011,.011,k%2?'#ce9750':'#dca760');
    }
    for(const k of [-1,1])tube(coir,[[x+.082,y+.096,.003],[x+.074+k*.011,y+.074,.102],
      [x-.002+k*.011,y+.004,.146],[x-.081+k*.011,y-.078,.104],[x-.098,y-.082,-.039]],9,5,.011,.011,'#efbd72');
    tube(coir,[[x-.08,y-.076,.038],[x-.105,y-.101,.063],[x-.094,y-.162,.05]],4,6,.013,.009,'#b77e43',{cap:'#f3c385'});
    for(let i=0;i<3;i++){
      const X=x-s*.019;
      const a=Array.from({length:11},(_,j)=>[X+.083*Math.cos(TAU*j/10),.771+i*.021+.004*Math.cos(TAU*j/10),-.048+.085*Math.sin(TAU*j/10)]);
      tube(coir,a,10,5,.011,.011,'#dca967');
    }
  }
  tube(coir,[[-.929,.8,.03],[.025,.743,.029],[.93,.8,.032]],12,6,.012,.012,'#aa743e');

  const woodLine=[];
  const nearest=p=>woodLine.reduce((q,k)=>k.distanceToSquared(p)<q.distanceToSquared(p)?k:q).clone();
  function vine(p,r,t,n,col='#694126',tip='#93562d'){
    if(p[0][1]!==0)p[0]=nearest(P(...p[0])).toArray();
    tube(bark,p,n,8,r,t,col,{tip,grain:.235,twist:2.2,trunk:true,grounded:p[0][1]===0,cap:tip});
    woodLine.push(...new THREE.CatmullRomCurve3(p.map(v=>P(...v))).getPoints(n*3));
  }
  const stem=(p,r=.008,t=.004,col='#668237')=>tube(bark,p,Math.max(3,p.length*2),5,r,t,col,{tip:'#b1b443'});
  vine([[-.15,0,.082],[-.087,.2,.1],[-.124,.39,.084],[-.052,.62,.115],[-.094,.773,.103],[.028,.898,.072]],.073,.039,16);
  vine([[-.241,0,.136],[-.159,.103,.106],[-.074,.218,.119],[-.092,.361,.099],[-.057,.503,.116]],.033,.018,11,'#825031');
  vine([[-.076,0,.014],[-.116,.085,.08],[-.087,.18,.132],[-.104,.326,.133],[-.132,.417,.099],[-.071,.559,.069],[-.056,.641,.109]],.039,.015,13,'#6c3821');
  vine([[-.082,.717,.1],[-.259,.764,.09],[-.393,.847,.055],[-.607,.816,.011],[-.836,.862,.024],[-.971,.956,.07],[-1.014,1.094,.092]],.036,.011,15);
  vine([[-.044,.817,.077],[.183,.77,.081],[.398,.79,.023],[.526,.91,.052],[.726,.992,.093],[.817,1.155,.062],[.9,1.33,.072]],.039,.014,16);
  vine([[-.232,0,.074],[-.142,.109,.132],[-.058,.225,.139],[-.07,.322,.122],[-.128,.402,.125],[-.096,.539,.143],[-.04,.621,.149],[-.084,.763,.134],[-.179,.763,.117]],.018,.009,17,'#542d1c','#9b6035');
  vine([[-.01,.863,.076],[.121,1.031,.022],[.079,1.193,.09],[-.075,1.37,.152],[-.273,1.496,.054],[-.484,1.476,-.022],[-.657,1.398,-.019],[-.863,1.33,.136]],.026,.008,17,'#804923','#778534');
  vine([[-.603,.807,.027],[-.544,1.024,.096],[-.657,1.167,.147],[-.621,1.33,.119],[-.526,1.476,.054],[-.563,1.65,.023]],.021,.0065,13,'#86522c','#919630');
  vine([[.491,.86,.048],[.459,1.067,.117],[.555,1.237,.131],[.451,1.392,.13],[.304,1.482,.056],[.13,1.433,-.029],[-.074,1.378,-.008]],.026,.009,12,'#784526','#75802d');
  vine([[.454,1.393,.132],[.59,1.489,.067],[.768,1.449,-.013],[.89,1.331,.066],[1.033,1.231,.105],[1.106,1.132,.115]],.017,.006,13,'#7a6025','#8a9c39');

  // Five lobes with a petiole sinus, serrated shoulders, folded veins and curled tips.
  const rim=[[0,0],[.162,-.118],[.331,-.108],[.32,-.064],[.494,-.028],
    [.594,.113],[.51,.119],[.594,.236],[.302,.276],[.574,.369],
    [.533,.39],[.62,.569],[.466,.524],[.474,.611],[.254,.53],[.191,.443],
    [.215,.713],[.134,.666],[0,1]];
  const border=[...rim,...rim.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  const tones=['#618133','#809234','#396834','#427b3b','#507b29','#65933d','#a9a939','#50833d'];
  function foliage(anchor,base,len,angle,tilt,roll,tone){
    anchor=nearest(anchor);
    len*=Math.abs(base[0])>1?.93:1.13;
    const A=P(...base);
    const n=P(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt));
    const across=P(Math.cos(angle),0,-Math.sin(angle)).applyAxisAngle(n,roll);
    const down=across.clone().cross(n).normalize();
    const at=(x,y,z)=>A.clone().addScaledVector(across,x*len).addScaledVector(down,y*len).addScaledVector(n,z*len);
    const tint=tone||pick(tones);
    const mid=at(0,.177,.063);
    const aim=anchor.clone().lerp(A,.57);aim.y+=.03;
    stem([anchor,aim,A],.0049,.0034,'#79862a');
    const center=vertex(leaf,mid,C(tint,.82),.5,.84);
    const crease=border.map(([x,y],i)=>{
      const d=(i<=18?i:36-i);
      const k=(d===5||d===11||d===18||d===2)?.052:-.007;
      const inner=at(x*.58,y*.58+.177*.42,.05+k*.5-Math.abs(x)*.1);
      const outer=at(x,y,-.04-Math.abs(x)*.1+.082*Math.sin(y*3)+k+rand()*.045);
      const m=vertex(leaf,inner,C(tint,.84+k*3+.15*y+.16*rand()),.5+x*.43,.78-y*.43);
      const e=vertex(leaf,outer,C(tint,1.08).lerp(C('#c1c83e'),.085+.15*Math.max(y,0)),.5+x*.78,.84-y*.78);
      return {m,e,inner,outer};
    });
    for(let i=0;i<border.length;i++){
      const a=crease[i],b=crease[(i+1)%border.length];
      leaf.f.push(center,b.m,a.m,a.m,b.m,b.e,a.m,b.e,a.e);
      if([5,11,18,25,31].includes(i)){
        const lift=n.clone().multiplyScalar(.002);
        const root=mid.clone().add(lift),tip=a.outer.clone().lerp(a.inner,.36).add(lift);
        const side=a.outer.clone().sub(mid).cross(n).normalize().multiplyScalar(len*.014);
        const point=a.inner.clone().add(lift);
        const color=C(tint).lerp(C('#e9d45c'),.42);
        tri(leaf,root.clone().sub(side),root.clone().add(side),point,color);
        tri(leaf,point.clone().sub(side.multiplyScalar(.5)),point.clone().add(side),tip,color);
      }
    }
  }

  const sprays=[
    [-.893,.907,.059,.17],[-.627,.872,.051,.18],[-.32,.813,.071,.157],
    [.195,.784,.065,.17],[.504,.907,.068,.157],[.776,1.057,.08,.168],
    [-.55,1.074,.123,.181],[-.035,.883,.068,.154],[.086,1.162,.074,.182],
    [.458,1.106,.102,.174],[-.74,1.362,.062,.176],[-.465,1.483,.002,.205],
    [-.243,1.486,.053,.183],[-.043,1.397,.137,.169],[.231,1.475,.005,.182],
    [.47,1.423,.122,.204],[.694,1.467,.028,.182],[1.042,1.218,.094,.163]
  ];
  for(const [x,y,z,length] of sprays){
    const p=P(x,y,z);
    for(let i=0;i<3;i++){
      const a=(i===2?Math.PI:0)+(i===0?-.77:i===1?.87:0)+rand()*.6-.3;
      const rise=(i===0?.09:.014)+rand()*.111;
      foliage(p,[x+.113*Math.sin(a),y+rise,z+.134*Math.cos(a)],length*(.8+rand()*.36),a,.25+rand()*.87,(i===0?-.67:.43)+rand()*.86-.43);
    }
  }
  const newGrowth=[
    [[-.566,1.64,.022],[-.64,1.688,.082],.149,-.7,.75,-1.7],
    [[-.566,1.64,.022],[-.51,1.721,.035],.129,.27,.3,2.12],
    [[.582,1.486,.067],[.615,1.675,.056],.143,.35,.36,2.14],
    [[.582,1.486,.067],[.587,1.676,.054],.12,-.4,.31,-2.21],
    [[-.966,.955,.073],[-1.078,1.093,.142],.155,-.4,.66,-.64],
    [[1.104,1.137,.109],[1.11,1.184,.156],.137,.61,.48,-.34],
    [[-.16,.767,.092],[-.172,.876,.184],.176,.47,.45,.62],
    [[.444,1.428,.074],[.315,1.409,.184],.188,.61,.49,.61],
    [[-.559,1.45,.084],[-.672,1.421,.165],.151,-.44,.42,-.83]
  ];
  for(const [p,b,l,a,t,r] of newGrowth)foliage(P(...p),b,l,a,t,r,b[1]>1.61?'#92aa2c':'#608637');
  for(const [x,y,z,sign] of [[-.544,1.605,.042,-1],[.6,1.488,.061,1],[-.288,.764,.09,-1],[1.06,1.199,.099,1]]){
    const path=[nearest(P(x,y,z))];
    for(let i=0;i<=20;i++){
      const t=i/20, a=t*TAU*1.32-2.58,r=.069-.056*t;
      path.push([x+sign*(.098+r*Math.cos(a)),y+.089+r*Math.sin(a),z+t*.103]);
    }
    tube(bark,path,21,4,.0042,.0018,'#8d993e');
  }

  // Berries are set in successively narrower, rotated rings around each stem.
  const unit=new THREE.IcosahedronGeometry(1,1);
  const sphere=unit.attributes.position;
  const ids=new Map(), berryVerts=[], berryIndex=[];
  for(let i=0;i<sphere.count;i++){
    const q=P().fromBufferAttribute(sphere,i), key=q.toArray().join(',');
    if(!ids.has(key)){
      ids.set(key,berryVerts.length);
      berryVerts.push(q);
    }
    berryIndex.push(ids.get(key));
  }
  unit.dispose();
  const shades=['#593a8a','#673c91','#523379','#6e468f','#483677','#68408c','#47376e'];
  function berry(p,r,h){
    const b=fruit.p.length/3;
    for(const {x,y,z} of berryVerts){
      const tint=C(h,.62+.44*(y+.4)).lerp(C('#aa99ce'),.13*Math.max(0,y));
      vertex(fruit,p.clone().add(P(x*r,y*r*1.09,z*r)),tint,.5+x*.5,.5+y*.5);
    }
    for(const i of berryIndex)fruit.f.push(b+i);
  }
  function bunch(origin,top,scale){
    const p=P(...top);
    const A=nearest(P(...origin)),bend=p.clone().lerp(A,.5);bend.y+=.034;
    stem([A,bend,p,p.clone().add(P(.01,-.226*scale,0))],.011,.004,'#859032');
    const offset=rand()*TAU;
    for(const [k,n] of [5,6,5,3,1].entries()){
      for(let i=0;i<n;i++){
        const a=offset+TAU*i/n+k*.58;
        const radius=[.063,.08,.059,.043,0][k];
        const q=p.clone().add(P(radius*Math.cos(a)+k*.008*Math.sin(4*offset),-k*.068+rand()*.021,radius*Math.sin(a)).multiplyScalar(scale));
        berry(q,scale*(.041+rand()*.007),pick(shades));
      }
    }
  }
  bunch([-.721,1.341,.121],[-.757,1.234,.257],1.02);
  bunch([-.296,.793,.08],[-.315,.711,.208],.91);
  bunch([.21,1.47,.032],[.236,1.263,.26],1.08);
  bunch([.759,1.045,.108],[.718,.946,.216],.96);
  bunch([-.31,1.5,.04],[-.259,1.258,-.167],.96);
  bunch([.526,.926,.056],[.5,.862,-.152],.8);

  for(const m of [timber,coir,bark,leaf,fruit]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setIndex(m.f);
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:m.name,roughness:m.roughness,vertexColors:true,side:m===leaf||m===timber?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=m.name;
    group.add(mesh);
  }
  return group;
}
