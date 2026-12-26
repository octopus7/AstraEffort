import * as THREE from 'three';

export const view = [.24,.16,1];

export function createProp() {
  const tree=new THREE.Group();
  tree.name='Riverbank • weeping willow';
  let state=5212994;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const v=(x,y,z)=>new THREE.Vector3(x,y,z), C=h=>new THREE.Color(h);
  const {sin,cos,PI,pow}=Math, turn=2*PI;
  const polar=(a,r,h=0)=>v(cos(a)*r,h,sin(a)*r);
  const up=v(0,1,0);
  function batch(name,roughness) {
    const xyz=[],rgb=[],idx=[];
    return {
      pt(p,c){ xyz.push(...p.toArray());rgb.push(...c.toArray());return xyz.length/3-1; },
      tri(...t){idx.push(...t)},
      finish(){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        g.setIndex(idx);
        g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness});
        m.name=name;
        const o=new THREE.Mesh(g,m);o.name=name;tree.add(o);
      }
    };
  }
  const wood=batch('Furrowed willow bark and exposed heartwood',.94);
  const twigs=batch('Honey green willow switches',.84);
  const leaves=batch('Willow leaves • silver green to citron',.74);

  // Transport each ring along its bough so the grooves continue around the bends.
  function bough(path,sides=11,root=false,scar=false) {
    const p=path.map(a=>v(...a)), radius=path.map(a=>a[3]);
    const n=sides, phase=rand()*turn;
    let side=v(.75,.25,.29).normalize(),last,oldRing;
    const flute=Array.from({length:n},(_,j)=>
      .65+.26*rand()+.17*cos(2.36*j)+.10*sin(1.77*j));
    const tones=flute.map(f=>C(0x51352b).lerp(C(0xa57448),Math.max(0,1.35*f-.59)));
    for(let i=0;i<p.length;i++){
      const axis=p[Math.min(p.length-1,i+1)].clone().sub(p[Math.max(0,i-1)]).normalize();
      if(!i&&!root&&p[0].y===0)axis.copy(up);
      side.addScaledVector(axis,-side.dot(axis)).normalize();
      const perp=axis.clone().cross(side), r=radius[i], row=[],ring=[];
      for(let j=0;j<n;j++){
        const a=turn*j/n+phase+.14*sin(i*.71+phase)+.034*i;
        const s=r*(.75+.30*flute[j]+.07*sin(4*a+.33*i)+.026*rand());
        const q=p[i].clone().addScaledVector(side,cos(a)*s).addScaledVector(perp,sin(a)*s);
        q.y=Math.max(0,q.y);
        const col=tones[j].clone().multiplyScalar(.84+.25*rand());
        if(q.y<1.6) col.lerp(C(0x667038),Math.min(.72,Math.max(0,(.77-q.y)*(.89+.25*sin(a*5)))));
        if(q.y<.14)col.multiplyScalar(.6);
        row.push(wood.pt(q,col));ring.push(q);
      }
      if(last) for(let j=0;j<n;j++){
        const k=(j+1)%n;
        wood.tri(last[j],last[k],row[k],last[j],row[k],row[j]);
        // Pointed fissures follow the two planes of each bark facet.
        if(!root && r>.18 && n>=14 && cos(i*13.31+j*21.73)>.03){
          const a=oldRing[j],b=oldRing[k],c=ring[k],d=ring[j];
          const f=.36+.18*cos(i+j*2),l=.06+.065*(1+sin(j*7+i*14));
          const offset=a.clone().lerp(c,f).sub(p[i-1].clone().lerp(p[i],f)).normalize().multiplyScalar(.0037);
          const low=a.clone().lerp(b,f).lerp(a.clone().lerp(c,f),l).add(offset);
          const high=d.clone().lerp(c,f).lerp(a.clone().lerp(c,f),l*2).add(offset);
          const left=a.clone().lerp(c,f-l*.57).add(offset), right=a.clone().lerp(c,f+l*.57).add(offset);
          const color=tones[j].clone().multiplyScalar(.54);
          const u=wood.pt(low,tones[j]), q=wood.pt(right,color),w=wood.pt(high,tones[j]),e=wood.pt(left,color);
          wood.tri(u,q,e,e,q,w);
        }
      }
      if(!i){
        const center=wood.pt(p[i],C(0x50392b));
        for(let j=0;j<n;j++)wood.tri(center,row[(j+1)%n],row[j]);
      }
      last=row;oldRing=ring;
      if(i===p.length-1){
        const end=p[i].clone();
        if(scar) for(const [s,h,paint] of [[.78,.09,0xc79a69],[.64,.08,0xe0b27c],[.56,.06,0x95623f],[.44,.045,0xb87b4c],[.26,.0,0x9d633d]]){
          const line=[];
          for(let j=0;j<n;j++){
            const a=turn*j/n+phase+.14*sin(i*.71+phase)+.034*i;
            const q=end.clone().addScaledVector(axis,h*r).addScaledVector(side,r*(s*cos(a)+.055))
              .addScaledVector(perp,r*s*sin(a)*.94);
            line.push(wood.pt(q,C(paint)));
          }
          for(let j=0;j<n;j++){
            const k=(j+1)%n;
            wood.tri(last[j],last[k],line[k],last[j],line[k],line[j]);
          }
          last=line;
        }
        const c=wood.pt(end,C(scar?0x613424:0x604234));
        for(let j=0;j<n;j++)wood.tri(c,last[j],last[(j+1)%n]);
      }
    }
  }
  // Wide buttressed foot, a leaning trunk and the permanent scaffold limbs.
  bough([[-.65,0,0,.91],[-.73,.42,0,.72],[-.94,1,.06,.55],[-1.15,1.56,.05,.51],
    [-1.25,2.12,.01,.52],[-1.11,2.59,0,.59],[-.76,3.07,-.07,.52],[-.61,3.56,-.18,.42],
    [-.39,3.98,-.22,.4],[-.18,4.46,-.1,.32],[-.29,5.08,-.17,.31],
    [-.21,5.8,-.35,.25],[.02,6.51,-.48,.18],[.57,7.32,-.26,.11],[.7,7.84,-.25,.04]],34);
  for(let i=0;i<10;i++){
    const a=turn*(i+.22*rand())/10, s=.75+.61*rand(),t=rand()-.5;
    const foot=(d,h,w,b)=>[cos(a+b)*d*s-.65-.36*h,h,sin(a+b)*d*s,w*s];
    bough([foot(.21,.75+.55*rand(),.28,0),foot(.52,.47,.245,.08),foot(.8,.26,.20,.1),
      foot(1.22,.125,.14,t*.4),foot(1.52,.107,.095,t*.75),foot(1.79,.03,.056,t*.77),
      foot(2.04,.005,.014,t*.62)],10,true);
  }
  bough([[-1.04,2.32,0,.39],[-1.65,2.88,.09,.37],[-2.05,3.54,.15,.31],
    [-2.57,3.78,.19,.26],[-3.08,4.26,.25,.22],[-3.4,4.99,.54,.15],[-3.85,5.43,.56,.07]],17);
  bough([[-2.4,3.73,.16,.19],[-2.69,4.46,-.43,.19],[-2.87,5,-1.1,.14],[-3.13,5.8,-1.67,.09],[-3.6,6,-2,.035]]);
  bough([[-3.06,4.21,.23,.135],[-3.61,4.19,-.13,.11],[-4.32,4.67,-.47,.074],[-4.5,4.85,-.6,.03]]);
  bough([[-2,3.48,.14,.16],[-2.18,3.88,.81,.13],[-2.51,4.68,1.32,.11],[-2.43,5.8,1.94,.044]]);
  bough([[-.76,3.04,-.12,.38],[-.06,3.45,.21,.34],[.57,3.63,.29,.29],[1.09,3.65,.26,.25],
    [1.66,3.96,.21,.22],[2.33,4.06,.13,.19],[2.96,4.61,-.03,.15],[3.64,5.45,.02,.07]],17);
  bough([[1.58,3.92,.18,.155],[1.95,4.49,.74,.13],[2.49,4.99,1.11,.11],[2.7,5.72,1.67,.06]]);
  bough([[2.92,4.57,.0,.12],[3.36,4.66,-.56,.106],[3.94,5.49,-1,.08],[4.1,5.55,-1.4,.04]]);
  bough([[.41,3.63,.23,.153],[.57,4.26,-.29,.135],[1.1,4.91,-1.02,.114],[1.25,5.51,-1.93,.073],[1.8,5.97,-2.49,.04]]);
  bough([[-.51,3.87,-.22,.27],[-.94,4.55,-.86,.245],[-1.03,5.27,-1.6,.21],
    [-1.34,5.92,-2.06,.17],[-1.18,6.74,-2.52,.08]],14);
  bough([[-.17,4.48,-.06,.24],[.58,5.28,.22,.215],[1.17,5.68,.38,.2],[1.81,6.29,.04,.147],[2.1,6.88,-.58,.09],[2.48,7.11,-.83,.04]],14);
  bough([[1.15,5.65,.39,.13],[1.6,6.49,1.04,.12],[1.62,7.13,1.76,.05]]);
  bough([[-.25,5.04,-.17,.225],[-.97,5.61,.27,.214],[-1.21,6.39,.42,.175],[-2.03,6.98,.25,.12],[-2.27,7.24,.07,.07]],14);
  bough([[-.98,5.61,.28,.13],[-1.23,6.04,1.28,.119],[-.92,6.64,2.01,.076],[-.98,6.94,2.24,.035]]);
  bough([[-.29,5.74,-.29,.16],[-.72,6.46,-.71,.14],[-1.14,7.26,-.93,.094],[-1.04,7.75,-.85,.054]]);
  bough([[-1.16,2.18,.15,.265],[-1.29,2.51,.45,.24],[-1.28,2.66,.62,.181]],16,false,true);
  bough([[.57,3.63,.32,.12],[.92,3.88,.65,.106],[1.07,4.21,.91,.07]],12,false,true);
  bough([[-1.23,2,-.26,.245],[-1.49,2.26,-.74,.17],[-1.85,2.79,-1.06,.112],[-1.87,3.16,-1.23,.07]],12,false,true);

  // Alternate long folded lanceolate leaves down each flexible switch.
  function leaf(base,tangent,side,a,len,width,paint){
    const d=tangent.clone().multiplyScalar(.6).addScaledVector(side,.57)
      .addScaledVector(up,-.44).add(polar(a,.16)).normalize();
    const edge=d.clone().cross(polar(a+.4,.93,.42)).normalize().multiplyScalar(width*.5);
    const roll=edge.clone().cross(d).multiplyScalar(.29);
    const mid=base.clone().addScaledVector(d,len*.37).addScaledVector(up,.022);
    const lower=base.clone().addScaledVector(d,len*.72).addScaledVector(up,-.025);
    const tip=base.clone().addScaledVector(d,len*.89).addScaledVector(up,-len*.24);
    const p=leaves.pt(base,paint.clone().multiplyScalar(.68));
    const q=leaves.pt(mid.clone().add(edge),paint);
    const r=leaves.pt(mid.clone().add(roll),paint.clone().multiplyScalar(1.09));
    const s=leaves.pt(mid.clone().sub(edge),paint.clone().multiplyScalar(.85));
    const t=leaves.pt(lower.clone().addScaledVector(edge,.61),paint);
    const u=leaves.pt(lower.clone().addScaledVector(edge,-.62),paint);
    const w=leaves.pt(tip,paint.clone().lerp(C(0xd7d96a),.22));
    leaves.tri(p,q,r,p,r,s,q,t,r,s,r,u,r,t,w,r,w,u);
  }
  function spray(x,y,z,reach,hang,number,offset){
    const origin=v(x,y,z), startAngle=rand()*turn;
    for(let j=0;j<number;j++){
      const angle=startAngle+j*2.4;
      const ring=Math.sqrt((j+1)/number), span=reach*(.13+.97*ring)*(.81+.33*rand());
      const drop=hang*(.50+.5*ring)*(.66+.54*rand());
      const pitch=.38+.29*(1-ring)+rand()*.56;
      const drift=rand()*.67-.335, phase=turn*rand();
      const radial=polar(angle,1), lateral=polar(angle+PI*.5,1);
      const points=[origin];
      for(let k=1;k<=4;k++){
        const f=k*.25;
        points.push(origin.clone().addScaledVector(radial,span*sin(f*PI*.5))
          .addScaledVector(lateral,f*drift).addScaledVector(up,pitch*sin(f*PI*.70)));
      }
      for(let k=1;k<=6;k++){
        const f=k/6;
        points.push(points[4].clone().addScaledVector(radial,.10*sin(PI*f)+.09*f)
          .addScaledVector(lateral,.16*sin(f*4.1+phase)*f+.05*sin(f*8.3)).addScaledVector(up,-f*drop)
          .add(v(.33*f*f,.0,.05*f)));
      }
      let last;
      const tone=rand(), sun=offset+.27*(rand()-.5);
      const top=C(0x377a42).lerp(C(0xb3ca44),Math.min(1,.91*sun+.30*tone));
      const under=C(0x154f40).lerp(C(0x72a03c),.19+.49*sun+.18*tone);
      let flip=1;
      for(let k=0;k<points.length;k++){
        const p=points[k], frac=k/(points.length-1);
        const dir=points[Math.min(points.length-1,k+1)].clone().sub(points[Math.max(0,k-1)]).normalize();
        const axis=dir.clone().cross(lateral).normalize(),row=[];
        for(let b=0;b<3;b++){
          const s=.008+.029*pow(1-frac,3);
          const q=p.clone().addScaledVector(lateral,cos(turn*b/3)*s).addScaledVector(axis,sin(turn*b/3)*s);
          row.push(twigs.pt(q,C(0x705133).lerp(C(0xc0aa41),frac*.85)));
        }
        if(last)for(let b=0;b<3;b++){
          const m=(b+1)%3;
          twigs.tri(last[b],last[m],row[b],row[b],last[m],row[m]);
        }
        if(last){
          const seg=p.clone().sub(points[k-1]), count=Math.max(1,Math.round(seg.length()/.155));
          const heading=seg.clone().normalize();
          for(let i=0;i<count;i++){
            const f=(i+.3+.52*rand())/count;
            const base=points[k-1].clone().addScaledVector(seg,f);
            const u=(k-1+f-4)/6;
            const paint=under.clone().lerp(top,Math.max(.0,Math.min(1,1.04-1.31*Math.abs(u+.06))));
            paint.multiplyScalar(.85+.27*rand());
            const size=(.41+rand()*.24)*(1-.44*Math.max(0,u));
            leaf(base,heading,lateral.clone().multiplyScalar(flip),angle+rand()*1.82-.91,size,size*(.235+.10*rand()),paint);
            flip=-flip;
          }
        }
        last=row;
      }
    }
  }
  // Each head has a different crown height, reach, length of trailing curtains and tint.
  [
    [-3.13,5.8,-1.67,1.85,3.55,21,.31],[-4.32,4.67,-.47,1.36,3.84,18,.37],
    [-3.4,4.99,.54,1.82,4.06,25,.49],[-2.43,5.8,1.94,1.63,3.81,22,.55],
    [-1.18,6.74,-2.52,1.84,4.25,20,.32],[1.8,5.97,-2.49,1.89,3.75,22,.36],
    [3.94,5.49,-1,1.49,4.07,20,.42],[3.64,5.45,.02,1.94,4.19,24,.56],
    [2.7,5.72,1.67,1.75,3.85,23,.49],[2.1,6.88,-.58,2.05,3.92,23,.6],
    [1.62,7.13,1.76,1.8,3.02,21,.75],[-.92,6.64,2.01,1.62,2.89,20,.64],
    [-2.03,6.98,.25,1.93,3.23,23,.68],[-1.04,7.75,-.85,1.7,3.5,22,.74],
    [.57,7.32,-.26,1.78,3.16,23,.91]
  ].forEach(params=>spray(...params));
  wood.finish();twigs.finish();leaves.finish();
  return tree;
}
