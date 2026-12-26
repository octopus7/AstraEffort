import * as THREE from 'three';

export const view=[-.41,.48,1];

// A half-rosette for the damp foot of a wall. Leave the straight back
// toward -Z against the masonry, with the drooping fronds over the path.
export function createProp(){
  const group=new THREE.Group();
  group.name='Wall-foot fern • young croziers';
  let seed=321148;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const span=(a,b)=>a+rnd()*(b-a);
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const col=(v,k=1)=>new THREE.Color(v).multiplyScalar(k);
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  const TAU=2*Math.PI;
  const curve=points=>new THREE.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)));

  function pinnaVeins(){
    if(typeof document==='undefined')return null;
    const cvs=document.createElement('canvas');
    cvs.width=256;cvs.height=96;
    const g=cvs.getContext('2d');
    const wash=g.createLinearGradient(0,0,0,96);
    for(const [t,tone] of [[0,'#efefbf'],[.08,'#e0e2c9'],[.4,'#e2e6d4'],[.48,'#d2dec4'],
      [.49,'#fdf9c8'],[.51,'#fffed3'],[.52,'#d2dec4'],[.85,'#f0f2d5'],[1,'#fffed1']])wash.addColorStop(t,tone);
    g.fillStyle=wash;g.fillRect(0,0,256,96);
    for(let i=0;i<14;i++){
      const x=16*i;
      for(const s of [-1,1]){
        g.lineWidth=1.65;
        g.strokeStyle='#faf9dc';
        g.beginPath();g.moveTo(x,48);g.quadraticCurveTo(x+28,48+s*16,x+32,48+s*44);g.stroke();
        g.lineWidth=1.2;
        g.beginPath();g.moveTo(x+14,48+s*12);g.lineTo(x+40,48+s*31);g.stroke();
      }
    }
    const map=new THREE.CanvasTexture(cvs);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  function surface(name,roughness,map=null,two=false){
    const geom=new THREE.BufferGeometry();
    const material=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true,
      side:two?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geom,material);
    mesh.name=name;group.add(mesh);
    const xyz=[],rgb=[],uv=[],ix=[];
    return {
      vertex(p,tone,u=0,v=0) {
        xyz.push(p.x,p.y,p.z);rgb.push(tone.r,tone.g,tone.b);uv.push(u,v);
        return xyz.length/3-1;
      },
      face(a,b,c){ix.push(a,b,c);},
      patch(a,b,c,d){ix.push(a,b,c,c,d,a);},
      finish(){
        geom.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
        geom.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geom.setIndex(ix);geom.computeVertexNormals();
      }
    };
  }
  const rachis=surface('Fluted stalks • chestnut to olive',.73);
  const leaves=surface('Lanceolate pinnae • herringbone veins',.58,pinnaVeins(),true);
  const scales=surface('Cinnamon scales and unfurling leaflets',.85,null,true);
  const sori=surface('Sporangia • copper underside',.73,null,true);

  // Tapered fluted stalk swept through a changing local frame.
  function shaft(points,rad,tone,sides){
    let prior=null,axis=V(0,.22,1);
    for(let i=0;i<points.length;i++){
      const t=i/(points.length-1),p=points[i];
      const dir=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      axis.addScaledVector(dir,-axis.dot(dir)).normalize();
      const across=dir.clone().cross(axis);
      const row=[];
      for(let k=0;k<sides;k++){
        const a=TAU*k/sides;
        const q=p.clone().addScaledVector(axis,rad(t)*Math.cos(a)).addScaledVector(across,rad(t)*Math.sin(a));
        row.push(rachis.vertex(q,tone(t).multiplyScalar(k%2===0?.86:1.15)));
      }
      if(prior){
        for(let k=0;k<sides;k++){
          const j=(k+1)%sides;
          rachis.patch(prior[k],prior[j],row[j],row[k]);
        }
      }
      if(!prior||i===points.length-1){
        for(let k=1;k<sides-1;k++) {
          if(prior)rachis.face(row[0],row[k],row[k+1]);else rachis.face(row[0],row[k+1],row[k]);
        }
      }
      prior=row;
    }
  }

  function scale(start,axis,across,length,width,tint) {
    const a=scales.vertex(start,tint.clone().multiplyScalar(.55));
    const midpoint=start.clone().addScaledVector(axis,length*.47);
    const b=scales.vertex(midpoint.clone().addScaledVector(across,width),tint);
    const c=scales.vertex(start.clone().addScaledVector(axis,length),tint.clone().multiplyScalar(1.4));
    const d=scales.vertex(midpoint.clone().addScaledVector(across,-width),tint.clone().multiplyScalar(.9));
    const m=scales.vertex(midpoint.addScaledVector(axis.clone().cross(across),width*.46),tint.clone().multiplyScalar(1.1));
    scales.face(a,b,m);scales.face(b,c,m);scales.face(c,d,m);scales.face(d,a,m);
  }
  // The two flanks have offset teeth and a forward-projecting basal ear.
  const stations=[[.066,.57,.85],[.151,.95,1.34],[.24,.83,.81],[.386,1,.99],
    [.468,.83,.81],[.615,.82,.86],[.688,.61,.65],[.822,.51,.5]];
  function pinna(p,dir,side,normal,L,halfW,tint,edge,hasSpores){
    const bend=span(.11,.22),fall=span(.04,.23);
    const angle=span(-.3,.3),lateral=side.clone().multiplyScalar(edge);
    const start=leaves.vertex(p,tint.clone().multiplyScalar(.77),0,.5);
    let prev;
    for(let j=0;j<stations.length;j++){
      const [t,w0,w1]=stations[j];
      const offset=Math.sin(t*Math.PI)*bend-fall*t*t;
      const center=p.clone().addScaledVector(lateral,L*t)
        .addScaledVector(normal,offset*L).addScaledVector(dir,L*t*t*.15);
      const mid=leaves.vertex(center,mix(tint,col(0xc2db59),.104),t,.5);
      const wings=[];
      for(const s of [-1,1]){
        const w=(s<0?w0:w1)*halfW;
        const q=center.clone().addScaledVector(dir,s*w)
          .addScaledVector(normal,w*(angle*s-.27)).addScaledVector(lateral,halfW*s*(j===1?.29:-.17));
        const shade=(s===1?.96:.84)*span(.95,1.09);
        wings.push(leaves.vertex(q,tint.clone().multiplyScalar(shade),t,s===1?1:0));
        if(hasSpores&&(j===2||j===4||j===6)){
          const origin=mix(center,q,.62).addScaledVector(normal,-.00048);
          const dark=col(0x985328),light=col(0xd8903e);
          const radius=Math.min(.0024,halfW*.19);
          const a=sori.vertex(origin.clone().addScaledVector(dir,radius),light);
          const b=sori.vertex(origin.clone().addScaledVector(lateral,radius),dark);
          const c=sori.vertex(origin.clone().addScaledVector(dir,-radius),dark);
          const d=sori.vertex(origin.clone().addScaledVector(lateral,-radius),light);
          sori.patch(a,b,c,d);
        }
      }
      if(!prev){
        leaves.face(start,wings[0],mid);leaves.face(start,mid,wings[1]);
      } else {
        leaves.patch(prev[0],wings[0],mid,prev[1]);
        leaves.patch(prev[1],mid,wings[1],prev[2]);
      }
      prev=[wings[0],mid,wings[1]];
    }
    const tipPos=p.clone().addScaledVector(lateral,L).addScaledVector(normal,-fall*L).addScaledVector(dir,L*.16);
    const tip=leaves.vertex(tipPos,mix(tint,col(0xe5df68),.16),1,.5);
    leaves.face(prev[0],tip,prev[1]);leaves.face(prev[1],tip,prev[2]);
  }

  const greens=[
    [0x1d4c3c,0x328259,0x7bb143],
    [0x335b31,0x639337,0xaac247],
    [0x1b5541,0x2d8051,0x619f49],
    [0x35632f,0x7aa536,0xc4ce54],
    [0x354923,0x70802f,0xae872d],
    [0x245043,0x3e8053,0x86ab47]
  ];
  // Each frond has a hand-directed arc, bank and twist. Pinning its normal
  // gently upward near the tips reveals the backs of the low, spent fronds.
  function frond(path,aim,n,width,colors,twist,fertile=false){
    const spine=curve(path),total=spine.getLength();
    const radius=Math.min(.0085,total*.0122);
    const palette=greens[colors];
    shaft(spine.getSpacedPoints(n+7),t=>radius*(1-.87*t),
      t=>t<.24?mix(col(0x744429),col(0x94a741),t/.24):mix(col(0x97a743),col(0xc9d962),t),6);
    const face=V(...aim).normalize();
    const side=V();
    const start=span(.135,.215);
    const stride=(.963-start)/n;
    for(let j=0;j<n;j++){
      for(const sign of [-1,1]){
        const u=(j+(sign===1?.52:.12))/n;
        const t=start+(j+(sign===1?.52:.12)+span(-.05,.05))*stride;
        const p=spine.getPointAt(t),dir=spine.getTangentAt(t);
        const guide=mix(face,V(0,1,.13),.48*t*t);
        const transverse=dir.clone().cross(guide).normalize();
        if(transverse.dot(side)<0)transverse.negate();
        side.copy(transverse);
        transverse.applyAxisAngle(dir,twist*(2*t-.6)+Math.sin(5*t)*.155);
        const normal=transverse.clone().cross(dir).normalize();
        const advance=.165+.35*u+.39*u**4+span(-.085,.085);
        const lateral=transverse.clone().addScaledVector(dir,sign*advance)
          .addScaledVector(normal,sign*span(.064,.267)).normalize();
        const bladeAxis=normal.clone().cross(lateral).normalize();
        const envelope=(.71+.34*Math.sin(Math.min(1,u*2.4)*Math.PI*.72))*(1-.84*u**2);
        const L=width*envelope*span(.94,1.075);
        const half=Math.min(L*.3,total*stride*(.377+.086*Math.sin(u*3)))*span(.92,1.09);
        const c=u<.51?mix(col(palette[0]),col(palette[1]),u*1.94):
          mix(col(palette[1]),col(palette[2]),(u-.51)*2.02);
        pinna(p,bladeAxis,lateral,normal,L,half,c.multiplyScalar(span(.9,1.09)),sign,
          fertile&&u>.2&&u<.72);
      }
    }
    const p=spine.getPointAt(.932),d=spine.getTangentAt(.945);
    pinna(p,side.clone().negate(),d,side.clone().cross(d),.089*total,.012*total,col(palette[2]),1,false);
    for(let i=0;i<10;i++){
      const u=span(.02,.16);
      const stem=spine.getPointAt(u),dir=spine.getTangentAt(u);
      const v=V(Math.cos(i*2.4),.02,Math.sin(i*2.4)).normalize();
      scale(stem,dir.clone().addScaledVector(v,.37),v.clone().cross(dir).normalize(),
        span(.021,.043),span(.002,.005),col(i%3===0?0xb17235:0x91592c));
    }
  }
  // Upright wall-side fans.
  frond([[-.03,.012,.006],[-.048,.223,-.018],[-.034,.532,.009],[-.106,.779,.063],
    [-.185,.86,.157]],[-.18,.02,1],17,.103,1,-.12,true);
  frond([[.025,.016,.004],[.133,.298,-.012],[.314,.54,.036],[.474,.662,.078],
    [.589,.653,.159]],[.08,.03,1],17,.105,2,.26,true);
  frond([[-.049,.013,.012],[-.184,.266,.023],[-.342,.511,.05],[-.527,.591,.066],
    [-.655,.563,.162]],[-.16,.02,1],16,.113,0,-.23,true);
  frond([[.044,.017,.002],[.238,.179,.029],[.441,.311,.044],[.613,.362,.093],[.752,.315,.132]],
    [.08,.44,1],16,.101,1,-.17);
  frond([[-.051,.015,.008],[-.2,.194,.01],[-.485,.318,.016],[-.688,.277,.054],[-.769,.203,.129]],
    [-.08,.38,1],15,.092,5,.15);
  // Radiating middle tier.
  frond([[.006,.02,.011],[.026,.25,.052],[.123,.493,.105],[.116,.669,.197],[.069,.723,.267]],
    [.19,.03,1],14,.09,3,.34);
  frond([[-.033,.014,.021],[-.105,.197,.154],[-.257,.398,.245],[-.398,.454,.286],
    [-.526,.391,.322]],[-.18,.21,1],14,.095,1,.14);
  frond([[.039,.019,.02],[.168,.206,.104],[.339,.343,.167],[.491,.34,.305],[.551,.254,.416]],
    [.2,.55,1],14,.091,0,.19);
  frond([[.009,.014,.039],[.044,.223,.183],[.112,.373,.318],[.231,.427,.405],[.338,.39,.459]],
    [.39,.24,1],13,.09,1,-.32);
  // Overhanging foreground tier, plus an older, bronzing frond on the left.
  frond([[-.039,.012,.036],[-.175,.128,.116],[-.341,.182,.144],[-.512,.126,.239],
    [-.579,.067,.31]],[-.35,.98,.76],13,.079,4,.11,true);
  frond([[.051,.012,.033],[.224,.127,.125],[.413,.186,.163],[.561,.145,.204],[.641,.073,.254]],
    [.11,.81,.98],13,.083,5,-.11);
  frond([[-.025,.014,.042],[-.117,.182,.19],[-.159,.276,.355],[-.222,.21,.492],
    [-.233,.099,.547]],[-.15,.41,1],13,.086,2,.24,true);
  frond([[.034,.014,.039],[.068,.169,.211],[.107,.237,.353],[.163,.197,.486],
    [.203,.084,.552]],[.13,.48,1],13,.087,3,-.19);
  frond([[-.004,.014,.046],[-.003,.159,.183],[.007,.31,.246],[-.041,.379,.316],[-.096,.366,.382]],
    [.16,.28,1],11,.073,5,-.27);
  frond([[-.046,.015,.04],[-.18,.134,.177],[-.287,.222,.26],[-.387,.186,.34],[-.441,.108,.38]],
    [-.29,.48,1],11,.071,1,.14);
  frond([[.023,.012,.035],[.14,.099,.119],[.233,.137,.198],[.322,.129,.29],[.367,.07,.357]],
    [.16,.36,1],10,.059,2,.16);
  frond([[-.009,.016,.042],[-.056,.173,.097],[-.096,.299,.143],[-.194,.48,.166],[-.28,.547,.233]],
    [-.16,.04,1],13,.076,3,-.19);

  function fiddle(path,sign,radius) {
    const stem=curve(path),p=stem.getPointAt(1),coil=[p];
    shaft(stem.getSpacedPoints(23),t=>.0071+t**3*.0028,
      t=>mix(col(0x914d25),col(0xaeae3c),Math.sqrt(t)),7);
    for(let i=1;i<=53;i++){
      const f=i/53,t=f*TAU*1.39;
      const r=radius*(1-.91*f);
      coil.push(p.clone().add(V(sign*(radius-r*Math.cos(t)),Math.sin(t)*r,.009*f)));
    }
    shaft(coil,t=>.0105-t*.0052,t=>mix(col(0xc2c449),col(0x76922a),t),8);
    for(let i=0;i<29;i++){
      const u=.07+i*.031;
      const a=i*2.4,side=V(Math.cos(a),0,Math.sin(a));
      const t=stem.getTangentAt(u);
      scale(stem.getPointAt(u),t.clone().addScaledVector(side,.59),side.clone().cross(t).normalize(),
        .017+.017*u,.004+.004*u,col(i%3===0?0xd18d35:0xa98a31));
    }
    for(let i=0;i<36;i++){
      const p=coil[i],t=coil[i+1].clone().sub(p).normalize();
      const s=i%2===0?1:-1;
      const n=t.clone().cross(V(0,0,-sign));
      const d=t.clone().multiplyScalar(.7).addScaledVector(n,span(.26,.5)).add(V(0,0,s*.57));
      scale(p,d,n.clone().cross(d).normalize(),(.016+.012*(1-i/36)),.0075,
        mix(col(0xe1ce53),col(0x749131),i/36));
    }
  }
  fiddle([[.026,.018,.01],[.117,.296,.047],[.222,.517,.089],[.254,.715,.115],
    [.225,.793,.128]],1,.051);
  fiddle([[-.033,.02,.016],[-.172,.287,.073],[-.246,.492,.113],[-.216,.639,.16]],-1,.041);

  // Papery overlapping stipules wrap the exposed crown at ground level.
  for(let i=0;i<78;i++){
    const a=i*2.39996,rad=.074*Math.sqrt(i/78);
    const side=V(Math.cos(a),0,Math.sin(a));
    const p=V(rad*side.x,0,.025+rad*side.z*.79);
    scale(p,V(side.x*.46,1,side.z*.55),V(-side.z,0,side.x),
      span(.064,.151)*(1.15-rad*6),span(.008,.019),
      col([0x74472a,0x744025,0x9b652f,0x886031,0x6e6c2d][i%5]));
  }
  for(const surface of [rachis,leaves,scales,sori])surface.finish();
  const bounds=new THREE.Box3().setFromObject(group,true);
  const center=bounds.getCenter(V());
  for(const mesh of group.children)mesh.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return group;
}
