import * as THREE from 'three';

// 청색 마나 갈대. Five flowering culms and two shoots share a wetland crown.
// The reed bed begins at Y = 0, with the tallest awns about two metres up.
export const view = [.29, .24, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = '청색 마나 갈대';
  let seed = 614072;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const between = (a,b) => a+(b-a)*random();
  const pick = a => a[Math.floor(a.length*random())];
  const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const Y = V(0,1,0), tau = Math.PI*2;
  const around = a => V(Math.cos(a),0,Math.sin(a));
  const C = (hex,k=1) => new THREE.Color(hex).multiplyScalar(k);
  const mix = (a,b,t) => a.clone().lerp(b,t);
  const bezier = (a,b,c,d) => new THREE.CubicBezierCurve3(a,b,c,d);
  const batches=[];
  function material(name,roughness,double=false,emissive=0){
    const b = {name,roughness,double,emissive,positions:[],colors:[],uv:[],wind:[],indices:[]};
    batches.push(b);
    return b;
  }
  const cane=material('Indigo reed culms and waxy sheaths',.71);
  const blade=material('Folded blue teal leaf blades',.72,true);
  const plumes=material('Cobalt silk panicles',.66,true,0x021130);
  const glow=material('Luminous cyan awns and leaf veins',.47,true,0x08647e);
  const nectar=material('Crystallized mana dew',.25,false,0x1c939e);
  const chaff=material('Honey coloured ligules and pollen',.62,false,0x261002);
  function vertex(m,p,c,u,v,w){
    m.positions.push(p.x,p.y,p.z);
    m.colors.push(c.r,c.g,c.b);
    m.uv.push(u,v);
    return m.wind.push(Math.min(1,Math.max(0,w)))-1;
  }
  function join(m,a,b){
    for(let j=1;j<a.length;j++)m.indices.push(a[j-1],a[j],b[j],a[j-1],b[j],b[j-1]);
  }
  function basis(axis,angle=0){
    const u = axis.clone().cross(Math.abs(axis.y)<.96?Y:V(0,0,1)).normalize().applyAxisAngle(axis,angle);
    return [u,axis.clone().cross(u).normalize()];
  }
  // Radius profiles are explicit at each internode and at the culm foot.
  function stalk(m,curve,profile,n,weight,tilt=0){
    let last;
    const axis=curve.getTangent(.5),ref=basis(axis,tilt)[0];
    for(let j=0;j<profile.length;j++){
      const [t,r,hex]=profile[j],p=curve.getPoint(t),dir=curve.getTangent(t);
      const v=dir.clone().cross(ref).normalize(),u=v.clone().cross(dir).normalize();
      const ids=[],w=weight(t);
      for(let k=0;k<=n;k++){
        const a=k*tau/n;
        const q=p.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a));
        if(t===0 && p.y===0) q.y=0;
        ids.push(vertex(m,q,C(hex,.92+.13*Math.cos(a)+.055*Math.sin(3*a)),k/n,t,w));
      }
      if(last)join(m,last,ids);
      if(j===0||j===profile.length-1){
        const hub=vertex(m,p,C(hex,.79),.5,.5,w);
        for(let k=0;k<n;k++)m.indices.push(hub,ids[j?k:k+1],ids[j?k+1:k]);
      }
      last=ids;
    }
  }
  // Tiny faceted grains are kept attached to the rachis or the lamina.
  function drop(m,p,dir,r,len,hex,tip,w,facets=5){
    const axis=dir.clone().normalize(),[u,v]=basis(axis,random()*tau);
    const lower=vertex(m,p,C(hex,.7),.5,0,w);
    const upper=vertex(m,p.clone().addScaledVector(axis,len),C(tip),.5,1,w);
    const ring=[];
    for(let i=0;i<facets;i++){
      const a=i*tau/facets;
      const q=p.clone().addScaledVector(axis,.37*len).addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a));
      ring.push(vertex(m,q,C(hex,.71+.51*random()),i/facets,.37,w));
    }
    for(let i=0;i<facets;i++){
      const j=(i+1)%facets;
      m.indices.push(lower,ring[j],ring[i],upper,ring[i],ring[j]);
    }
  }

  // A leaf has a folded spine, differently coloured halves and a turning tip.
  // Its weight starts at the exact wind weight of the supporting node.
  const palettes=[
    ['#142655','#124f72','#148d96','#51cbb1','#9ee5b4'],
    ['#222659','#193c79','#2265a2','#3699bc','#7edbd0'],
    ['#102954','#165974','#137875','#3fa18a','#9ddc94'],
    ['#212753','#174273','#197f9c','#38b5b4','#8cdecb'],
    ['#23275f','#203a83','#226fa8','#398cc0','#9bbadf']
  ];
  function leaf(start,angle,length,width,rise,fall,attach,kind,marked=false){
    const radial=around(angle),lateral=radial.clone().cross(Y);
    const hook=between(-.24,.24),twist=between(-.97,.97);
    const at=(f,h,bend)=>start.clone().addScaledVector(radial,length*f).addScaledVector(Y,length*h)
      .addScaledVector(lateral,length*bend);
    const curve=bezier(start,at(.18,rise*.82,-hook*.23),at(.69,rise,hook*.24),at(1,rise-fall,hook));
    const colors=palettes[kind], rows=[];
    const flex=Math.max(attach+.145,Math.min(.93,.32+.57*length+.21*start.y));
    const times=[0,.075,.16,.257,.365,.475,.58,.69,.79,.887,.957,1];
    let prev;
    for(const t of times){
      const p=curve.getPoint(t),dir=curve.getTangent(t);
      const side=lateral.clone().addScaledVector(dir,-lateral.dot(dir)).normalize()
        .applyAxisAngle(dir,twist*(t*t-.12)+.14*Math.sin(t*5));
      const normal=side.clone().cross(dir).normalize();
      const wide=width*(.028+.97*(.38+.83*Math.sin(Math.pow(t,.8)*Math.PI))*(1-Math.pow(t,2.2)));
      const wind=attach+(flex-attach)*Math.pow(t,1.32);
      const f=Math.min(3,Math.floor(t*4)),base=mix(C(colors[f]),C(colors[f+1]),t*4-f);
      const row=[];
      for(const [u,r,k] of [[-1,.1,.8],[-.12,.21,.83],[0,.305,1.57],[.12,.19,1.06],[1,.06,1.24]]){
        const q=p.clone().addScaledVector(side,u*wide).addScaledVector(normal,r*wide);
        if(t===0&&start.y===0)q.y=0;
        const col=base.clone().multiplyScalar(k);
        if(u===0)col.lerp(C('#92e6c5'),.17+.24*t);
        row.push(vertex(blade,q,col,.5+.5*u,t,wind));
      }
      rows.push({p,normal,side,wide,wind,t});
      if(prev)join(blade,prev,row);
      prev=row;
    }
    if(!marked)return;
    // Points of condensed blue light follow a narrow vein on older leaves.
    let line;
    for(let i=2;i<rows.length-1;i++){
      const {p,normal,side,wide,wind,t}=rows[i];
      const pair=[];
      for(const f of [-1,1]){
        const q=p.clone().addScaledVector(normal,wide*.315+.00035)
          .addScaledVector(side,wide*f*(i===2||i===10?.008:.055));
        pair.push(vertex(glow,q,C('#5debd5'),.5+f*.5,t,wind));
      }
      if(line)join(glow,line,pair);
      line=pair;
    }
    const {p,normal,wide,wind}=rows[8];
    drop(nectar,p.clone().addScaledVector(normal,.29*wide),normal,.007,.016,'#5dedeb','#f2ffef',wind);
  }

  // Each branching spray contains several recurved, folded spikelets.
  function feather(a,b,c,d,width,side,colors,w0,w1,bright){
    const curve=bezier(a,b,c,d);
    const times=[0,.24,.5,.78,1];
    let prev,trace;
    for(let j=0;j<times.length;j++){
      const t=times[j],p=curve.getPoint(t),axis=curve.getTangent(t);
      const u=side.clone().addScaledVector(axis,-axis.dot(side)).normalize();
      const v=u.clone().cross(axis).normalize();
      const wide=width*[.09,.92,1,.51,.016][j];
      const w=w0+(w1-w0)*t;
      const row=[];
      for(const k of [-1,0,1]){
        const q=p.clone().addScaledVector(u,k*wide).addScaledVector(v,(k===0?.46:-.06)*wide);
        const color=C(colors[j],k===0?1.13:k===1?1.02:.74);
        row.push(vertex(plumes,q,color,.5+.5*k,t,w));
      }
      if(prev)join(plumes,prev,row);
      prev=row;
      if(bright&&j>0){
        const pair=[];
        for(const k of [-1,1]){
          const q=p.clone().addScaledVector(u,k*wide*.095).addScaledVector(v,wide*.49+.00028);
          pair.push(vertex(glow,q,C(j>2?'#beffef':'#48cfff'),.5+.5*k,t,w));
        }
        if(trace)join(glow,trace,pair);
        trace=pair;
      }
    }
  }
  // Back-swept silk filaments curl away from the compact seed clusters.
  function silk(stem,offset,dir,side,scale,w0,w1,lit){
    const a=stem.getPoint(.39),b=stem.getPoint(.78).addScaledVector(offset,.23);
    const c=stem.getPoint(.91).addScaledVector(offset,.71).addScaledVector(dir,.056*scale);
    const d=stem.getPoint(1).addScaledVector(offset,1.1).addScaledVector(dir,.077*scale);
    const curve=bezier(a,b,c,d);
    const m=lit?glow:plumes;
    let last;
    for(const t of [0,.28,.56,.82,1]){
      const p=curve.getPoint(t),row=[];
      const hue=mix(C(lit?'#168ddd':'#3654c6'),C(lit?'#ccfff8':'#7cd9ff'),t);
      for(const s of [-1,1]){
        const q=p.clone().addScaledVector(side,s*(.00027+.0047*(1-t))*scale);
        row.push(vertex(m,q,hue,.5+.5*s,t,w0+(w1-w0)*(.39+.61*t)));
      }
      if(last)join(m,last,row);
      last=row;
    }
  }
  const sprays=[
    ['#35258b','#2942b6','#256ee0','#47c2ec','#b2fff5'],
    ['#282673','#263289','#2b52ca','#3888e5','#83d8ff'],
    ['#243694','#2851c3','#197fdd','#31d7ef','#e5ffff'],
    ['#272268','#3937af','#3651c3','#6378ea','#b3c9ff'],
    ['#172e85','#1b5dc2','#148ddd','#62def8','#daffff']
  ];
  function panicle(base,tip,scale,windAtBase,phase,n){
    const length=tip.distanceTo(base);
    const axis=bezier(base,base.clone().add(V(0,length*.43,0)),
      mix(base,tip,.7).add(V(0,length*.19,0)),tip);
    const weight=t=>windAtBase+(1-windAtBase)*t;
    stalk(cane,axis,[[0,.009*scale,'#226a9d'],[.3,.0065*scale,'#2569bc'],[.62,.0045*scale,'#379dd6'],
      [.87,.0028*scale,'#77deec'],[1,.0008,'#dbfff4']],6,weight);
    const [x,z]=basis(axis.getTangent(.34));
    for(let i=0;i<n;i++){
      const t=.02+.79*Math.pow(i/(n-1),1.07),p=axis.getPoint(t),a=phase+i*2.39996+between(-.22,.22);
      const dir=axis.getTangent(t);
      const radial=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a));
      const side=dir.clone().cross(radial).normalize().applyAxisAngle(dir,between(-.48,.48));
      const span=scale*(.113+.052*Math.sin(t*4.8))*(1-.53*t)*between(.77,1.08);
      const rise=scale*(.23-.115*t)*between(.83,1.16);
      const bend=between(-.042,.042)*scale;
      const q=(r,h,k)=>p.clone().addScaledVector(radial,span*r).addScaledVector(dir,rise*h).addScaledVector(side,k*bend);
      const b=q(.4,.24,-.17),c=q(.96,.57,.3),end=q(1,1,1);
      const w0=weight(t),w1=weight(Math.min(1,t+.3));
      const colors=sprays[t>.6?pick([2,4,0]):pick([0,1,2,3])];
      const width=scale*between(.018,.031)*(1-.35*t);
      feather(p,b,c,end,width,side,colors,w0,w1,true);
      const stem=bezier(p,b,c,end);
      const flick=side.clone().multiplyScalar(.044*scale).addScaledVector(radial,.028*scale);
      silk(stem,flick,dir,side,scale,w0,w1,i%3===1);
      if(i%2===0)silk(stem,flick.clone().multiplyScalar(-.89),dir,side,scale,w0,w1,false);
      for(const f of [-1,1]){
        const s=f===1?.28:.14,start=stem.getPoint(s);
        const spread=side.clone().multiplyScalar(f*scale*between(.032,.068));
        const u=start.clone().addScaledVector(dir,rise*.23).addScaledVector(spread,.61);
        const v=q(.76,.61,.35).addScaledVector(spread,.85);
        const dest=q(f===1?.83:1.03,f===1?.9:.72,.59).add(spread);
        const facing=side.clone().applyAxisAngle(dir,f*.72);
        feather(start,u,v,dest,width*between(.48,.72),facing,sprays[pick([0,1,3,4])],
          w0+(w1-w0)*s,w1,f===1&&i%3===0);
      }
      const point=stem.getPoint(.57);
      const focal=stem.getTangent(.57).addScaledVector(radial,.31);
      const crystal=point.clone().addScaledVector(radial,width*.24);
      drop(nectar,crystal,focal,.014*scale,.053*scale,'#39b9ff','#bfffee',w0+(w1-w0)*.57);
      if(i%3===0){
        drop(chaff,stem.getPoint(.23),dir.clone().addScaledVector(side,.46),.010*scale,.033*scale,
          '#f3ad4f','#ffebb3',w0+(w1-w0)*.23);
      }
    }
    // Tuft of silvery awns at the head. The apex is the most flexible part.
    for(let j=0;j<3;j++){
      const s=.73+.055*j,p=axis.getPoint(s),d=axis.getTangent(s);
      const side=x.clone().applyAxisAngle(d,j*2.1);
      feather(p,mix(p,tip,.3),mix(p,tip,.65).addScaledVector(side,.032*scale),
        tip.clone().addScaledVector(side,(j-1)*.019*scale),.018*scale,side,sprays[4],weight(s),1,true);
    }
  }

  function culm(foot,neck,tip,scale,a,count){
    const bend=around(a).multiplyScalar(.062*scale);
    const curve=bezier(foot,mix(foot,neck,.36).sub(bend),mix(foot,neck,.75).add(bend),neck);
    const r=.014*scale,wind=t=>(.29+.18*scale)*t**1.39;
    const profile=[[0,1.34*r,'#241942'],[.061,1.22*r,'#2e2a68'],[.18,1.11*r,'#234370'],
      [.34,r,'#145c75'],[.5,.93*r,'#207a87'],[.64,.85*r,'#16658a'],[.79,.79*r,'#2a93a7'],
      [.92,.69*r,'#338498'],[1,.64*r,'#2c7591']];
    stalk(cane,curve,profile,8,wind,a);
    for(let j=0;j<4;j++){
      const t=.098+j*.194+between(-.022,.022),f=t+.035;
      const h=r*(1.21-.52*t);
      const sheath=[[t-.027,h,'#22587a'],[t,h*1.32,'#408b93'],[f-.007,h*1.18,'#427e85'],
        [f,h*1.32,'#80ccab'],[f+.006,h*.87,'#164e70']];
      stalk(cane,curve,sheath,7,wind);
      if(j===3||j===1){
        stalk(chaff,curve,[[f-.006,h*1.26,'#ac6c32'],[f,h*1.39,'#f0ae48'],
          [f+.006,h*1.06,'#ebb75f']],7,wind);
      }
      let angle=a+j*2.92+between(-.19,.19);
      if(j===3&&scale>1)angle=.32;
      else if(j===3&&neck.x>.32)angle=-.64;
      else if(j===3&&neck.x<-.3)angle=3.45;
      const length=scale*between(.38,.53)*(1-.062*j);
      leaf(curve.getPoint(f),angle,length,.044*scale*(1-.064*j),between(.61,1.11),
        between(.45,.83),wind(f),pick([0,1,2,3,4]),j===1||j===3);
      if(j===3||j===2) {
        const radial=around(angle),p=curve.getPoint(f).addScaledVector(radial,h*.85);
        const tangent=curve.getTangent(f).addScaledVector(radial,.29);
        drop(nectar,p,tangent,.0095*scale,.034*scale,'#24bfd2','#acf5ff',wind(f));
      }
    }
    if(tip)panicle(neck,tip,scale,wind(1),a,count);
    else leaf(neck,a+.3,.32*scale,.027*scale,1.54,.27,wind(1),3,true);
  }
  culm(V(-.017,0,-.069),V(-.05,1.292,-.063),V(.153,1.965,-.1),1.07,.18,18);
  culm(V(-.127,0,.017),V(-.36,1.041,.009),V(-.577,1.649,.092),.946,3.02,16);
  culm(V(.113,0,-.049),V(.388,.968,-.078),V(.63,1.457,-.008),.883,-.43,14);
  culm(V(-.066,0,.112),V(.003,.701,.252),V(-.048,1.143,.308),.764,2.79,13);
  culm(V(.09,0,.093),V(.234,.64,.221),V(.35,1.028,.327),.664,.55,11);
  culm(V(-.069,0,-.141),V(-.242,.68,-.243),null,.81,2.74);
  culm(V(.15,0,.042),V(.227,.293,.102),null,.68,.46);
  for(let i=0;i<14;i++){
    const a=i*2.39996,base=around(a).multiplyScalar(between(.025,.115));
    const h=between(.6,1.47);
    leaf(base,a+between(-.28,.28),between(.204,.419),between(.021,.044),h,h*between(.24,.84),0,
      pick([0,1,2,3]),i%4===1);
  }
  for(const b of batches){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3));
    geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    geo.setIndex(b.indices);
    geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,emissive:b.emissive,
      side:b.double?THREE.DoubleSide:THREE.FrontSide,vertexColors:true});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=b.name;group.add(mesh);
  }
  return group;
}
