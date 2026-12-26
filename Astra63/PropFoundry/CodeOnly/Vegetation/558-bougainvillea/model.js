import * as THREE from 'three';

// 부겐빌레아 — a free-standing, repeatedly pruned bougainvillea in full flush.
// Measurements in metres. The old root collar sits at the origin.
export const view=[.37,.27,1];

export function createProp(){
  const shrub=new THREE.Group();
  shrub.name='부겐빌레아';
  const {sin,cos,PI,abs,min,max,pow}=Math, TAU=PI*2;
  let seed=558071;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const vary=r=>(2*random()-1)*r;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
  const add=(a,b,k=1)=>a.clone().addScaledVector(b,k);
  const sub=(a,b)=>a.clone().sub(b);
  const unit=a=>a.normalize();
  const cross=(a,b)=>a.clone().cross(b);
  const C=c=>new THREE.Color(c);
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  const tint=(c,k)=>c.clone().multiplyScalar(k);
  const axis=n=>unit(cross(n,abs(n.y)>.91 ? Z:Y));
  const radial=(u,v,a)=>add(u.clone().multiplyScalar(cos(a)),v,sin(a));

  const layers=[];
  function layer(name,roughness,twoSided=false){
    const m={name,roughness,twoSided,p:[],c:[],uv:[],w:[],f:[]};
    layers.push(m);
    return m;
  }
  const wood=layer('Sun-bleached twisting bark and russet shoots',.87);
  const foliage=layer('Bougainvillea leaves and fine lime veins',.65,true);
  const tissue=layer('Papery cerise and carmine bracts',.77,true);
  const flowers=layer('Ivory tubular flowers and amber throats',.65,true);
  function vertex(m,p,c,w,u=0,v=0) {
    const i=m.w.length;
    m.p.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);
    m.uv.push(u,v);m.w.push(w>.99?1:min(1,max(0,w)));
    return i;
  }
  const tri=(m,a,b,c)=>m.f.push(a,b,c);
  const quad=(m,a,b,c,d)=>m.f.push(a,b,c,a,c,d);
  const triangle=(m,a,b,c,col,wa,wb,wc)=>tri(m,vertex(m,a,col,wa),vertex(m,b,col,wb,1,0),vertex(m,c,col,wc,.5,1));
  const grain=[C(0x513329),C(0x7b5037),C(0x966945),C(0x684530),C(0x795640),C(0xad8355)];
  const stemGreen=C(0x637134),copper=C(0x944834),berry=C(0x912033);
  const node=(p,w,r=0)=>({p,w,r});
  // An irregular tapered sweep, with the bark flutes carried continuously
  // around a fork. Each child samples both the position and parent flex.
  function cane(start,points,r0,r1,tipWeight,n,sides,age=0) {
    const curve=new THREE.CatmullRomCurve3([start.p,...points.map(p=>V(...p))],false,'centripetal');
    const sample=t=>{
      const r=r1+(r0-r1)*pow(1-t,.79)*(1+.043*sin(t*14));
      const a=node(curve.getPoint(t),start.w+(tipWeight-start.w)*pow(t,1.26),r);
      a.d=curve.getTangent(t);
      return a;
    };
    const bark=Array.from({length:sides},(_,i)=>grain[(i*3+Math.floor(random()*4))%grain.length]);
    const waviness=bark.map(()=>vary(.116));
    let u=axis(sample(0).d);
    const rings=[];
    for(let j=0;j<=n;j++){
      const t=j/n, q=sample(t);
      const dir=j===0 && !start.w ? Y : q.d;
      u=unit(add(u,dir,-dir.dot(u)));
      const v=cross(dir,u),ring=[];
      for(let i=0;i<sides;i++){
        const a=TAU*i/sides+(age===2?.81:.44)*t+.097*sin(7*t);
        const r=q.r*(1+waviness[i]+.059*sin(a*3+t*9))*(age===2&&j===0?1.13:1);
        const color=age===0 ? mix(stemGreen,copper,.22+.6*t) : mix(bark[i],stemGreen,age===1?.51*t:.084*t);
        color.multiplyScalar((age===0?.78+.31*t:.71+.33*t)*(.95+.1*cos(a*3+4*t)));
        if(age===2)color.multiplyScalar((i%3===1?.54:i%3===2?1.24:.94)*(.93+.11*cos(j*1.35+i)));
        ring.push(vertex(wood,add(q.p,radial(u,v,a),r),color,q.w,i/sides,t));
      }
      if(j) for(let i=0;i<sides;i++){
        const k=(i+1)%sides;
        quad(wood,rings[j-1][i],rings[j-1][k],ring[k],ring[i]);
      }
      rings.push(ring);
    }
    for(let k=1;k<sides-1;k++){
      tri(wood,rings[0][0],rings[0][k+1],rings[0][k]);
      tri(wood,rings[n][0],rings[n][k],rings[n][k+1]);
    }
    return sample;
  }
  // Short attachments for flower stalks and hooked thorns.
  function stalk(p,q,r1,r2,c1,c2){
    const d=unit(sub(q.p,p.p)),u=axis(d),v=cross(d,u);
    const a=[],b=[];
    for(let i=0;i<3;i++){
      const dir=radial(u,v,i*TAU/3);
      a.push(vertex(wood,add(p.p,dir,r1),c1,p.w,i/3,0));
      b.push(vertex(wood,add(q.p,dir,r2),c2,q.w,i/3,1));
    }
    for(let i=0;i<3;i++)quad(wood,a[i],a[(i+1)%3],b[(i+1)%3],b[i]);
  }
  function thorn(base,a){
    const u=axis(base.d),v=cross(base.d,u),r=radial(u,v,a);
    const elbow=node(add(add(base.p,r,base.r+.011),base.d,-.003),base.w+.005);
    const tip=node(add(add(elbow.p,r,.009),base.d,-.014),base.w+.011);
    stalk(base,elbow,.006,.0032,grain[0],grain[1]);
    stalk(elbow,tip,.0032,.00017,grain[1],copper);
  }
  const greens=[
    [0x113f34,0x226639,0x63943d],[0x153d30,0x397637,0x85a044],
    [0x113a36,0x225a38,0x46834a],[0x224b29,0x528433,0x96b94c]
  ].map(row=>row.map(C));
  const pinks=[
    [0x710937,0xc61259,0xf14a75],[0x740e47,0xc4106a,0xef4c94],
    [0x73113c,0xcd1c4a,0xef5360],[0x74154e,0xb51662,0xe74188]
  ].map(row=>row.map(C));
  // The same folded lamina is used for the ordinary foliage and its
  // modified, much more delicate, three-coloured leaves around the flowers.
  function blade(base,d,n,length,palette,bract=false,bud=false) {
    const m=bract?tissue:foliage;
    const lateral=unit(cross(d,n)), normal=unit(cross(lateral,d));
    const [root,mid,highlight]=palette;
    const light=.94+vary(.17);
    const arch=bract?.47+vary(.18):.28+vary(.07);
    const curl=bract?.27+vary(.22):.19+vary(.137);
    const bank=vary(bract?.36:.42), sway=vary(.151);
    const width=bract?(bud?.225:.414+vary(.047)):.341+vary(.042);
    const lengths=bract?[0,.21,.51,.81,1]:[0,.13,.33,.588,.801,1];
    const widths=bract?[0,.775,1,.563,0]:[0,.34,.865,.97,.59,0];
    const tail=base.w+(1-base.w)*(bract?.78+random()*.22:.5+random()*.41);
    const color=mix(mid,highlight,.22+vary(.115));
    const rows=[];
    for(let j=0;j<lengths.length;j++){
      const t=lengths[j],span=widths[j],rise=sin(t*PI);
      const h=bract ? (bud?1.3*t:arch*rise*.73+curl*t+.21*t*t) : arch*rise*.72-curl*t*t;
      const p=add(add(add(base.p,d,t*length),normal,h*length),lateral,sway*length*t*t);
      const w=base.w+(tail-base.w)*pow(t,1.46);
      const c=t<.53?mix(root,color,t/.53):mix(color,highlight,((t-.53)/.47)*.81);
      const center=vertex(m,p,tint(c,light*(bract?1.12:1.06)),w,.5,t);
      const row={p,w,center,arms:[]};
      if(j!==0 && j!==lengths.length-1) {
        for(const s of [-1,1]) {
          const extent=span*width*length*(1+vary(.081));
          const folded=(bract?.176:-.235)+bank*s*(t-.19)+vary(bract?.25:.094);
          const q=add(add(add(p,lateral,s*extent),normal,folded*extent),d,length*(s*bank*.093+vary(.037)));
          const sideColor=tint(mix(c,highlight,bract?.19:.034),light*(s<0?.71:.93)*(.97+vary(.133)));
          row.arms.push({p:q,index:vertex(m,q,sideColor,w,(s+1)*.5,t)});
        }
      }
      rows.push(row);
      if(!j)continue;
      const prev=rows[j-1];
      const A=prev.center, B=row.center;
      if(j===1){
        tri(m,A,row.arms[1].index,B);tri(m,A,B,row.arms[0].index);
      }else if(j===lengths.length-1){
        tri(m,prev.arms[0].index,A,B);tri(m,A,prev.arms[1].index,B);
      }else{
        quad(m,prev.arms[0].index,A,B,row.arms[0].index);
        quad(m,A,prev.arms[1].index,row.arms[1].index,B);
      }
    }
    if(!bract) {
      const col=mix(highlight,C(0xd3cb68),.22);
      const rib=(j,s)=>add(add(rows[j].p,normal,.00037),lateral,s*.009*length*(1-lengths[j]));
      for(let j=0;j<3;j++){
        const p=rows[j],q=rows[j+1],c=tint(col,.62+.12*j);
        const a=vertex(m,rib(j,-1),c,p.w,0,j*.25), b=vertex(m,rib(j,1),c,p.w,1,j*.25);
        const l=vertex(m,rib(j+1,-1),col,q.w,0,(j+1)*.25), r=vertex(m,rib(j+1,1),col,q.w,1,(j+1)*.25);
        quad(m,a,b,r,l);
      }
      if(length>.096)for(const side of [0,1]) {
        const p=rows[2],q=rows[3];
        triangle(m,rib(2,0),add(rib(2,0),d,.0018),add(q.arms[side].p,normal,.00039),tint(col,.65),p.w,p.w,q.w);
      }
    }
  }
  function leaf(base,angle,size,fresh=false){
    const u=axis(base.d),v=cross(base.d,u);
    const out=radial(u,v,angle);
    const d=unit(add(add(out,base.d,.34+random()*.55),Y,.207+vary(.254)));
    const n=unit(add(add(Y,out,.26),radial(u,v,angle+PI/2),vary(.57)));
    const palette=greens[fresh?3:Math.floor(random()*3)];
    blade(base,d,n,size*(fresh?1.14:1.21),palette);
  }
  const yellow=C(0xd28520),cream=C(0xffefbf),white=C(0xfffaf0);
  function trumpet(origin,n,r){
    const u=axis(n),v=cross(n,u), h=r*(2.79+vary(.56));
    const end=add(origin.p,n,h),tip=origin.w+(1-origin.w)*.42;
    const foot=[],points=[];
    for(let j=0;j<5;j++){
      const e=radial(u,v,TAU*j/5);
      foot.push(vertex(flowers,add(origin.p,e,r*.284),berry,origin.w,j/5,0));
      points.push(vertex(flowers,add(end,e,.637*r),cream,tip,j/5,.66));
    }
    const center=vertex(flowers,end,yellow,tip,.5,.5);
    for(let j=0;j<5;j++){
      const k=(j+1)%5;
      const e=radial(u,v,TAU*(j+.5)/5);
      const peak=vertex(flowers,add(add(end,n,r*.21),e,r),white,tip,.5+.5*e.x,.5+.5*e.y);
      quad(flowers,foot[j],foot[k],points[k],points[j]);
      tri(flowers,points[j],peak,points[k]);
      tri(flowers,center,points[j],points[k]);
    }
  }
  function triad(base,dir,size,hue,bud=false) {
    const u=axis(dir),v=cross(dir,u),phase=random()*TAU;
    for(let j=0;j<3;j++){
      const a=phase+TAU*j/3+vary(.15),ray=radial(u,v,a);
      const n=unit(add(dir,ray,.156+vary(.19)));
      const c=pinks[random()<.16?(hue+1)%4:hue];
      blade(base,ray,n,size*(1+vary(.136)),c,true,bud);
      if(!bud && (j===0||random()<.185)){
        const h=node(add(add(base.p,ray,.058*size),dir,.044*size),base.w);
        trumpet(h,unit(add(dir,ray,.29+vary(.09))),size*(.146+vary(.018)));
      }
    }
  }

  // Separate canes arch away from a small, knotted rootstock. Leave
  // intervals between the flushes so the old climbing habit stays visible.
  const foot=node(V(0,0,0),0);
  const main=cane(foot,[[.007,.093,.018],[-.035,.19,.037],[.008,.313,.005],[-.072,.455,-.012],
    [-.096,.596,-.038],[-.034,.736,-.058],[.047,.829,-.031],[.036,.91,.014]],.041,.008,.34,19,9,2);
  const east=cane(main(.327),[[.084,.353,-.026],[.16,.478,-.061],[.301,.583,-.046],[.41,.632,-.023],[.526,.605,-.047]],.022,.006,.34,12,7,2);
  const west=cane(main(.251),[[-.135,.297,.039],[-.214,.393,.071],[-.316,.446,.025],[-.466,.492,.005]],.019,.006,.315,10,6,2);
  const upper=cane(main(.591),[[-.193,.613,.016],[-.25,.732,-.023],[-.359,.785,-.076]],.014,.006,.389,8,6,1);
  const near=cane(main(.334),[[.011,.388,.121],[.069,.429,.196],[.158,.478,.234]],.014,.005,.327,8,6,1);
  const rear=cane(main(.467),[[-.15,.5,-.177],[-.17,.667,-.26],[-.092,.744,-.326],[.037,.777,-.345]],.016,.005,.385,9,6,1);
  const low=cane(main(.174),[[-.099,.197,.097],[-.173,.25,.093],[-.24,.242,.122]],.011,.004,.24,7,5,1);
  for(let i=0;i<4;i++){
    const a=i*TAU/4+.33;
    cane(node(V(.043*cos(a),0,.044*sin(a)),0),
      [[.032*cos(a),.032,.037*sin(a)+.006],[.008+.022*cos(a),.089,.017+.021*sin(a)]],
      .019,.006,.013,3,5,2);
  }
  for(const [branch,count] of [[main,7],[east,6],[west,6],[upper,4],[near,4],[rear,6],[low,4]]){
    const phase=random()*TAU;
    for(let j=0;j<count;j++){
      const t=.274+.67*j/count,a=phase+j*2.65;
      const q=branch(t);
      leaf(q,a,.104+vary(.019));
      if(j%2===0)thorn(q,a+.44);
    }
  }
  // The last segments of each spray bear clusters of three papery bracts.
  // The tiny pale trumpets at their bases are the actual flowers.
  function spray(parent,t,goal,tip,count,hue,scale=1){
    const start=parent(t),target=V(...goal),endDir=unit(V(...tip));
    const reach=sub(target,start.p).length();
    const elbow=add(add(mix(start.p,target,.38),Y,.04+vary(.021)),X,vary(.06));
    const last=add(target,endDir,-.29*reach);
    const path=cane(start,[elbow.toArray(),last.toArray(),goal],.0058,.00157,.68+random()*.096,6,4);
    const phase=random()*TAU;
    const total=count===0 ? 8 : 6;
    for(let i=0;i<total;i++){
      const f=(i+.28)/total;
      leaf(path(f*.95),phase+i*2.72,(.117-.045*f+vary(.018))*scale,f>.69);
    }
    if(!count){
      thorn(path(.265),phase-.23);
      triad(path(.974),endDir,.024,1,true);
      return;
    }
    for(let j=0;j<count;j++){
      const f=(j+1)/count;
      const q=path(.189+f*.808),u=axis(q.d),v=cross(q.d,u);
      const lateral=radial(u,v,phase+2.4*j+.39);
      const n=f===1?unit(add(q.d,Y,.187)):unit(add(add(lateral,q.d,.41),Y,.31));
      const attach=node(add(q.p,n,scale*(.024+random()*.019)),q.w+.061);
      stalk(q,attach,.0023,.0015,copper,berry);
      triad(attach,n,(.063+vary(.009))*scale,hue);
    }
  }
  spray(main,.87,[.23,1.015,-.004],[1,.24,-.09],5,1,1.04);
  spray(main,.97,[-.166,.99,.103],[-1,.18,.4],5,0,1.05);
  spray(main,.776,[.106,.866,.204],[.56,.12,1],4,2);
  spray(main,.84,[.072,.947,-.247],[.54,.35,-1],4,1);
  spray(main,.967,[.1,1.162,-.035],[-.62,1,.19],0,0,.85);
  spray(east,.892,[.656,.454,.071],[.16,-1,.41],5,2,1.076);
  spray(east,.743,[.515,.832,.024],[.67,.93,-.03],5,0,1.016);
  spray(east,.49,[.401,.618,.18],[1,-.16,.59],5,0,1.044);
  spray(east,.37,[.221,.72,.055],[.13,1,.54],4,3);
  spray(east,.624,[.49,.591,-.279],[.76,-.37,-.697],4,3);
  spray(east,.934,[.694,.697,-.098],[1,.57,-.29],0,1,.813);
  spray(west,.891,[-.61,.436,.066],[-.78,-.51,.34],5,3,1.085);
  spray(west,.647,[-.434,.641,.106],[-.43,1,.312],4,1,1.02);
  spray(west,.591,[-.378,.36,.278],[-.56,-.59,.8],4,0);
  spray(upper,.866,[-.537,.83,-.085],[-.89,.28,.165],4,1);
  spray(upper,.421,[-.244,.751,.157],[-.31,.39,.93],4,2);
  spray(upper,.683,[-.354,.752,-.276],[-.58,-.14,-.88],3,1);
  spray(near,.613,[.063,.408,.387],[-.46,-.52,.94],4,0,1.045);
  spray(near,.906,[.319,.407,.307],[.93,-.57,.41],3,3);
  spray(rear,.871,[.211,.673,-.35],[.98,-.45,-.37],4,1);
  spray(rear,.381,[-.377,.517,-.331],[-.88,-.52,-.57],4,0);
  spray(low,.65,[-.293,.237,.198],[-.9,-.58,.27],3,2,.85);
  const clamber=cane(node(V(.022,0,.022),0),[[.035,.082,.038],[.002,.152,.062],[-.062,.217,.059],
    [-.041,.268,.043],[.009,.331,.04],[.026,.448,.1],[.086,.553,.095]],.015,.004,.25,15,6,2);
  for(let i=0;i<4;i++)leaf(clamber(.633+.09*i),i*2.49,.087);
  spray(clamber,.866,[-.069,.572,.195],[-.68,.13,.76],4,1,.95);
  spray(east,.723,[.551,.486,.178],[.414,-.52,.72],4,1,1.01);
  spray(upper,.784,[-.314,.945,-.005],[.19,1,.29],3,0,.94);
  spray(near,.719,[.223,.543,.369],[.67,.4,.76],3,2,.84);
  const sprig=cane(east(.23),[[.116,.49,.001],[.088,.568,.012],[.124,.622,.032]],.005,.0017,.57,5,4);
  for(let j=0;j<3;j++)leaf(sprig(.18+.26*j),j*2.73,.077);
  triad(sprig(.993),unit(V(.42,.83,.7)),.052,1);
  triad(sprig(.75),unit(V(-.46,.26,.93)),.044,0);

  for(const m of layers){
    const g=new THREE.BufferGeometry();
    for(const [name,data,k] of [['position',m.p,3],['color',m.c,3],['uv',m.uv,2],['windWeight',m.w,1]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,k));
    }
    g.setIndex(m.f);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({
      vertexColors:true,roughness:m.roughness,side:m.twoSided?THREE.DoubleSide:THREE.FrontSide
    });
    mat.name=m.name;
    const mesh=new THREE.Mesh(g,mat);mesh.name=m.name;shrub.add(mesh);
  }
  return shrub;
}
