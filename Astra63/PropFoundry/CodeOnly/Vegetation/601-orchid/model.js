import * as THREE from 'three';

// 착생 난초 • Phalaenopsis. The short monopodial crown sits at the origin.
// Silver aerial roots follow the attachment surface, with soft green growing tips.
export const view = [.265, .32, 1];

const {sin,cos,abs,pow,PI} = Math;
const TAU = PI*2;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>C(a).lerp(C(b),clamp(t));
const add=(p,a,t,b,s)=>p.clone().addScaledVector(a,t).addScaledVector(b,s);
const up=V(0,1,0);

class Surface {
  positions=[]; colors=[]; uv=[]; wind=[]; indices=[];
  vertex(p,c,w,u,v) {
    this.colors.push(c.r,c.g,c.b);
    this.uv.push(u,v);
    this.wind.push(clamp(w)*clamp(p.y/.006));
    return this.positions.push(p.x,Math.max(0,p.y),p.z)/3-1;
  }
  quad(a,b,c,d,reverse=false) {
    if(reverse) this.indices.push(a,c,b,b,c,d);
    else this.indices.push(a,b,c,b,d,c);
  }
  sheet(cols,rows,sample,flip=false) {
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) {
      const u=i/cols, v=j/rows;
      const [p,c,w]=sample(u,v,i,j);
      const k=this.vertex(p,c,w,u,v);
      if(i&&j) this.quad(k-cols-2,k-cols-1,k-1,k,flip);
    }
  }
  finish(parent,name,roughness=.68,twoSides=true) {
    const g=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',this.positions,3],['color',this.colors,3],
        ['uv',this.uv,2],['windWeight',this.wind,1]]) {
      if (data.length) g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    }
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,
      side:twoSides ? THREE.DoubleSide : THREE.FrontSide});
    const mesh=new THREE.Mesh(g,material);
    mesh.name=name;
    parent.add(mesh);
  }
}

// Parallel-transported rings allow the roots and columns to bend back on
// themselves. Each control point is on the centre line of its stem.
function sweep(batch,points,steps,n,radius,paint,weight) {
  const curve=new THREE.CatmullRomCurve3(points);
  let tangent=curve.getTangent(0);
  let ex=V().crossVectors(tangent,abs(tangent.y)<.93?up:V(0,0,1)).normalize();
  let previous=null;
  for(let j=0;j<=steps;j++) {
    const t=j/steps, p=curve.getPoint(t), dir=curve.getTangent(t);
    ex.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(tangent,dir)).normalize();
    tangent=dir;
    const ey=V().crossVectors(dir,ex);
    const ring=[];
    for(let i=0;i<n;i++) {
      const a=TAU*i/n, r=radius(t,a);
      ring.push(batch.vertex(add(p,ex,r*cos(a),ey,r*sin(a)),paint(t,a),weight(t),i/n,t));
    }
    if(previous) for(let i=0;i<n;i++) {
      const k=(i+1)%n;
      batch.quad(previous[i],previous[k],ring[i],ring[k]);
    }
    if(j===0 || j===steps) {
      const cap=batch.vertex(p,paint(t,0),weight(t),.5,t);
      for(let i=0;i<n;i++) {
        const k=(i+1)%n;
        if(j) batch.indices.push(ring[i],ring[k],cap);
        else batch.indices.push(ring[k],ring[i],cap);
      }
    }
    previous=ring;
  }
}

export function createProp() {
  const group=new THREE.Group();
  group.name='착생 난초';
  const roots=new Surface(), leaves=new Surface(), spikes=new Surface();
  const petals=new Surface(), lip=new Surface(), reproductive=new Surface();

  // A fan of broad, folded, waxy leaves. Blade cross-sections transition
  // from a tight channel at the crown to a rolling, slightly notched tip.
  function blade(i,angle,length,width,arch,tip,bend,twist) {
    const widths=[.31,.46,.59,.76,.90,.99,1,.95,.80,.54,.28,.046];
    const times=[0,.09,.18,.30,.44,.58,.71,.82,.91,.963,.991,1];
    const side=[-1,-.89,-.55,-.14,-.043,0,.043,.14,.55,.89,1];
    const base=.029+.006*i;
    const light=mix('#438447','#77a040',i/6);
    const dark=mix('#0d423c','#226032',i/6);
    const sample=(u,v,j,k,bottom)=>{
      const a=angle+bend*v;
      const t=times[k], s=side[j], w=width*widths[k];
      const run=length*(t-.013*(1-abs(s))*pow(t,11));
      const arc=arch*sin(t*PI)+tip*t;
      const roll=w*(.41*abs(s)-.28*pow(s,4)+s*(twist*t+.11*sin(t*6+i)));
      const y=base+arc+roll-(bottom?.0021*(1-abs(s))*(1-t*t):0);
      const p=V(cos(a)*run+s*w*sin(a), y, sin(a)*run-s*w*cos(a));
      const tint=dark.clone().lerp(light,.16+.56*t+.12*sin(PI*t)+.12*s);
      if (j===5) tint.lerp(C('#91b354'),.56-.23*t);
      else if (j===4 || j===6) tint.multiplyScalar(.74);
      if (abs(s)===1) tint.lerp(C('#94b94f'),.40+.24*t);
      if (bottom) tint.lerp(C('#206455'),.49).multiplyScalar(.71);
      tint.multiplyScalar((.60+.40*clamp(t*3.2))*(.95+.07*cos(i*2.8)));
      return [p,tint,.062+.74*pow(t,1.35)];
    };
    for(const bottom of [false,true])
      leaves.sheet(10,11,(u,v,j,k)=>sample(u,v,j,k,bottom),!bottom);
  }
  blade(0,-.31,.254,.050,.066,.019,-.18,-.34);
  blade(1,2.54,.279,.056,.065,.009,-.28,-.31);
  blade(2,.46,.254,.057,.088,.026,.29,.31);
  blade(3,3.14,.250,.050,.080,.038,.45,-.31);
  blade(4,2.59,.228,.054,.092,.080,-.38,-.47);
  blade(5,.104,.197,.052,.073,.063,-.21,.39);
  blade(6,3.07,.165,.042,.061,.153,-.14,-.17);

  sweep(roots,[V(),V(0,.031,0),V(0,.072,0)],8,10,
    t=>.015+.008*sin(t*PI), (t,a)=>mix('#704c39','#45753c',t+.11*sin(a*4)),t=>t*.085);
  const rootsData=[
    [[-.006,.034,.004],[-.018,.024,.041],[-.066,.015,.061],[-.103,.014,.042],[-.135,.008,.062]],
    [[.011,.037,-.002],[.043,.017,.014],[.054,.007,.059],[.089,.006,.082],[.134,.011,.071],[.152,.008,.046]],
    [[.002,.035,.011],[.021,.027,.055],[.003,.011,.084],[-.027,.007,.092],[-.044,.006,.127]],
    [[-.012,.029,-.005],[-.056,.011,-.03],[-.097,.007,-.012],[-.128,.007,-.014],[-.169,.012,-.047]],
    [[.011,.021,-.013],[.043,.009,-.053],[.096,.007,-.07],[.126,.011,-.051]],
    [[-.004,.043,-.014],[-.024,.021,-.058],[-.008,.009,-.088],[.027,.017,-.104],[.043,.009,-.137]],
    [[-.006,.042,.008],[-.040,.034,.01],[-.061,.014,.026],[-.102,.009,.003],[-.119,.006,.018]]
  ];
  rootsData.forEach((path,i)=>{
    sweep(roots,path.map(p=>V(...p)),14,6,
      t=>(.0052+.0004*cos(i))*(1-.24*t-.59*pow(t,16)+.026*cos(49*t)),
      (t,a)=>mix('#566246','#abc1a3',clamp(t*5)).lerp(C('#75a83f'),clamp((t-.8)*7))
        .multiplyScalar(.91+.14*sin(a+1.1)+.046*sin(t*51)),t=>.054+.092*t);
  });

  // Each bloom has a local floral plane. Tepals cup toward the column;
  // the dorsal sepal and paired lower sepals sit behind the broad petals.
  function flower(base,normal,roll,radius,w,id) {
    const f=normal.clone().normalize();
    const x=V().crossVectors(up,f).normalize().applyAxisAngle(f,roll);
    const y=V().crossVectors(f,x);
    const local=(u,v,d)=>add(base,x,u*radius,y,v*radius).addScaledVector(f,d*radius);
    const rose=mix('#c32c68','#af1753',.25+.22*sin(id*2.9));
    function tepal(angle,length,width,type,hand) {
      const a=angle*PI/180;
      const outer=type==='sepal';
      const low=type==='lower';
      const wing=type==='wing';
      const breadth=wing ? [.084,.44,.74,.93,1,.858,.56,.044] :
        [.059,.424,.714,.935,1,.819,.433,.032];
      const along=[0,.116,.282,.465,.668,.846,.956,1];
      const cross=[-1,-.847,-.52,-.19,0,.19,.52,.847,1];
      petals.sheet(8,7,(u,v,i,j)=>{
        const t=along[j],s=cross[i], as=abs(s);
        const wave=sin(s*7.4+id*.82+angle)*.014*pow(t,1.6);
        const run=length*t+(wing?.041:0)*s*hand*sin(PI*t)+wave;
        const across=s*width*breadth[j]*(1-.16*hand*s*(wing?1:0))-(wing?.056:0)*hand*t;
        const x0=sin(a)*run+cos(a)*across;
        const y0=cos(a)*run-sin(a)*across;
        const fold=(.14*s*s-.028*cos(3*PI*s))*breadth[j];
        const depth=(wing?.086:.007)+t*(wing?.27:.108)+fold+.125*sin(PI*t)
          -pow(t,5)*(wing?.164:.138)+wave*1.4+hand*.036*s*t;
        let color=mix('#eb89a6','#ffdfdc',.18+.8*t);
        if(outer || low) color.lerp(C('#da4279'),.19+.21*as);
        color.lerp(rose,clamp(1.08-t*1.79)*(.95-.39*as));
        color.lerp(C('#d93579'),pow(as,3)*(.59+.18*sin(t*4+.2)));
        if (i===4 || i===2 || i===6)
          color.lerp(C('#b51b58'),(i===4?.49:.28)*(1-t*.82));
        if (j===7) color.lerp(C('#ee4885'),.41);
        if (low) color.lerp(C('#d9417b'),.21);
        color.multiplyScalar(.79+.064*cos(4*s+id)+.072*t);
        return [local(x0,y0,depth),color,w+.13*t];
      });
    }
    tepal(0,.94,.387,'sepal',0);
    for(const side of [-1,1]) tepal(143*side,.91,.35,'lower',side);
    for(const side of [-1,1]) tepal(73*side,1.025,.549,'wing',side);

    // A trilobed lip, rolled side cheeks and a bifid, upturned apron.
    radius*=1.13;
    for(const side of [-1,1]) {
      lip.sheet(5,5,(u,t)=>{
        const a=(u-.5)*2;
        const spread=.06+.197*t;
        const p=local(side*(spread+.032*sin(PI*t)-a*.026),
          -.11-.015*t+.166*a*(.32+.68*sin(t*2.15)),
          .172+.28*t+.058*a*a-.09*pow(t,4));
        const c=mix('#ffc641','#e93d60',clamp(t*1.47+.36*abs(a)));
        if (u<.05||u>.95) c.lerp(C('#921849'),.73);
        return [p,c,w+.09*t];
      },side<0);
    }
    const apron=[.067,.144,.168,.113,.166,.217,.193,.104];
    lip.sheet(8,7,(u,t,i,j)=>{
      const s=2*u-1;
      const x0=s*apron[j];
      const y0=-.094-.51*t+.114*pow(t,6)+.032*s*s+.03*pow(t,4)*cos(s*PI*2);
      const d=.19+.407*t+.068*sin(t*PI)-.094*s*s*sin(t*1.9);
      const c=mix('#ffbc27','#ac0747',clamp(t*2.38));
      c.lerp(C('#f53273'),clamp((t-.47)*2));
      if(i===4) c.lerp(C('#ffd373'),.83-t*.72);
      if(j===7||abs(s)===1) c.lerp(C('#ff89a3'),.60);
      return [local(x0,y0,d),c,w+.115*t];
    },true);

    // Short ivory column, yellow callus ridges, speckled nectar guides and
    // curled whiskers that turn away from the lower lip.
    sweep(reproductive,[local(0,0,.08),local(0,.039,.26),local(0,.08,.365),local(0,.055,.455)],
      7,8,t=>radius*(.074+.029*sin(t*PI)-.053*pow(t,5)),
      (t,a)=>mix('#f39773','#ffebc3',t+.07*cos(a*3)),t=>w+.083*t);
    for(const side of [-1,1]) {
      sweep(reproductive,[local(.039*side,-.13,.29),local(.047*side,-.126,.403),local(.06*side,-.098,.471)],
        4,6,t=>radius*(.029+.013*sin(t*PI)-.023*pow(t,5)),
        t=>mix('#ca5719','#ffcd21',t*1.5),t=>w+.068+.013*t);
      sweep(reproductive,[local(.14*side,-.457,.51),local(.169*side,-.496,.585),
          local(.129*side,-.447,.643),local(.083*side,-.394,.649)],
        6,5,t=>radius*(.024-.019*t),
        t=>mix('#ef3062','#ffe0b9',t),t=>w+.11+.026*t);
      for(let i=0;i<5;i++) {
        const t=.55+.077*i;
        const a=(i%2===0?.26:-.47);
        const px=side*(.06+.197*t+.032*sin(PI*t)-a*.026);
        const py=-.11-.015*t+.166*a*(.32+.68*sin(t*2.15));
        const d=.172+.28*t+.058*a*a-.09*pow(t,4)+.011;
        lip.sheet(4,1,(u,v)=>{
          const r=.018*(v?.98:.05);
          return [local(px+side*cos(TAU*u)*r,py+sin(TAU*u)*r*1.33,d),C('#800734'),w+.09*t];
        });
      }
    }
  }

  function bud(base,tip,r,w) {
    sweep(spikes,[base,base.clone().lerp(tip,.56).addScaledVector(up,.002),tip],8,12,
      (t,a)=>r*(.035+.965*pow(sin(PI*t),.64))*(1+.07*cos(a*3)),
      (t,a)=>mix('#395836','#819645',t*2)
        .lerp(C('#cd4679'),clamp((t-.26)*2.02)*clamp((r-.006)*55))
        .lerp(C('#ef8d97'),.39*t).multiplyScalar(.85+.15*cos(a*3+.23)),
      t=>w+.042*t);
  }

  function raceme(paths,flowers,ends,offset) {
    const nodes=paths.map(p=>V(...p)), last=nodes.length-1;
    const weight=t=>.055+.89*pow(t,.98);
    sweep(spikes,nodes,last*3,7,
      (t,a)=>(.0044-.00255*t)*(1+.045*cos(a*3)+.056*cos(t*last*TAU)),
      (t,a)=>mix('#493d2a','#608235',.13+.82*t+.15*cos(a*2+t*5)),weight);
    for(let i=1;i<=last;i++) {
      const t=i/last;
      const p=nodes[i], d=p.clone().sub(nodes[i-1]).normalize();
      const b=V().crossVectors(d,V(0,0,1)).normalize().multiplyScalar(i%2?1:-1);
      const ex=V().crossVectors(d,b);
      spikes.sheet(3,4,(u,v)=>{
        const s=u*2-1;
        const loc=add(p,d,(v-.38)*.019,b,.001+v*.006+.002*sin(v*PI))
          .addScaledVector(ex,s*.0045*(.98-.92*v*v));
        return [loc,mix('#6d5133','#90a34a',v),weight(t)+.015*v];
      });
    }
    for(const [idx,x,y,z,nx,ny,roll,size] of flowers) {
      const p=nodes[idx], to=V(x,y,z), w=weight(idx/last);
      const mid=p.clone().lerp(to,.54).add(V(-.006,.014,-.007));
      sweep(spikes,[p,mid,to],6,6,t=>.0025+.0015*t+.003*pow(t,5),
        (t,a)=>mix('#60773e','#cd7686',t*t+.07*sin(a*3)),t=>w+.072*t);
      flower(to,V(nx,ny,1),roll,size,w+.072,idx+offset);
    }
    for(const [idx,x,y,z,r] of ends) {
      const p=nodes[idx], to=V(x,y,z), w=weight(idx/last);
      const join=p.clone().lerp(to,.38);
      sweep(spikes,[p,p.clone().lerp(join,.5).add(V(0,.002,0)),join],4,5,
        t=>.0021-.0004*t,t=>mix('#68833d','#859c48',t),t=>w+.013*t);
      bud(join,to,r,w+.013);
    }
  }

  raceme([
    [-.008,.039,-.006],[.006,.138,-.025],[.042,.235,-.034],[.025,.308,-.027],
    [-.031,.365,-.025],[-.116,.382,-.019],[-.221,.334,-.014],[-.263,.296,-.007],
    [-.288,.262,.004],[-.301,.224,.012]
  ],[
    [3,.034,.351,.041,.52,.31,-.14,.071],
    [4,-.081,.417,.015,.115,.218,.083,.076],
    [5,-.203,.373,.027,-.53,.132,.228,.062]
  ],[
    [6,-.289,.298,.041,.024],[7,-.327,.273,.032,.019],
    [8,-.291,.228,.049,.014],[9,-.329,.201,.019,.0095]
  ],1);
  raceme([
    [.009,.045,.016],[.052,.122,.036],[.105,.196,.049],[.166,.229,.042],
    [.231,.222,.027],[.275,.201,.015],[.305,.164,.009],[.309,.139,.008]
  ],[
    [2,.129,.251,.122,.021,.21,.13,.069],
    [3,.243,.283,.076,.69,.13,-.21,.062]
  ],[
    [4,.278,.177,.071,.023],[5,.332,.181,.044,.017],
    [6,.341,.137,.038,.013],[7,.319,.109,.004,.008]
  ],6);

  roots.finish(group,'Velamen • silver aerial roots',.82,false);
  leaves.finish(group,'Folded leaves • waxy jade and cool undersides',.49,false);
  spikes.finish(group,'Racemes, sheathing bracts and swelling buds',.68);
  petals.finish(group,'Moth orchid • blushed ivory tepals',.57);
  lip.finish(group,'Labellum • carmine, gold and spotted side lobes',.56);
  reproductive.finish(group,'Ivory column, pollinia and curled whiskers',.45,false);
  return group;
}
