import * as THREE from 'three';

// 천둥 구슬 열매. A rooted, storm-bearing understory herb, about 90 cm tall.
// All dimensions are in metres. Wind load is continuous along each fruiting
// stalk and constant on the heavy berry itself. The blades flutter separately.
export const view=[.32,.27,1];

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=(c,g=1)=>new THREE.Color(c).multiplyScalar(g);
const {sin,cos,abs,PI,max,min,exp}=Math;
const tau=PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>max(0,min(1,t));
const up=V(0,1,0);
const ray=a=>V(sin(a),0,cos(a));

export function createProp(){
  const root=new THREE.Group();
  root.name='천둥 구슬 열매';
  let seed=638;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const finish=[];
  function batch(name,roughness,metalness=.0,emissive=0,glow=0){
    const geom=new THREE.BufferGeometry();
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,
      emissive,emissiveIntensity:glow,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geom,mat);
    mesh.name=name;root.add(mesh);
    const pos=[],shade=[],uv=[],weights=[],indices=[],normals=[];
    finish.push(()=>{
      for(const [key,buf,n] of [['position',pos,3],['color',shade,3],['uv',uv,2],['windWeight',weights,1]])
        geom.setAttribute(key,new THREE.Float32BufferAttribute(buf,n));
      geom.setIndex(indices);geom.computeVertexNormals();
      const attr=geom.attributes.normal;
      for(let i=0;i<normals.length;i++)if(normals[i])attr.setXYZ(i,...normals[i].toArray());
    });
    const vertex=(p,c,w,u,v,n=null)=>{
      pos.push(...p.toArray());shade.push(c.r,c.g,c.b);uv.push(u,v);weights.push(clamp(w));normals.push(n);
      return weights.length-1;
    };
    const join=(a,b,wrap=false)=>{
      for(let i=0;i<(wrap?a.length:a.length-1);i++){
        const j=(i+1)%a.length;
        indices.push(a[i],a[j],b[j],a[i],b[j],b[i]);
      }
    };
    return {vertex,join,triangle:(a,b,c)=>indices.push(a,b,c)};
  }
  const tissue=batch('Storm vine • plum and malachite stems',.65);
  const blade=batch('Storm vine • satin teal leaves',.58,.025);
  const bract=batch('Berry • saffron sepals and honey anthers',.47,.075);
  const rind=batch('Berry • iridescent indigo peel',.23,.14,0x1c39b8,.19);
  const flash=batch('Berry • electric cyan branching veins',.29,.09,0x17d9ff,1.0);
  const spark=batch('Berry • white lightning heart',.18,.04,0xd8fdff,2.1);

  // Sweep a changing radius along a curve while transporting the cross
  // section. Longitudinal colour bands give the stems a fluted, fibrous skin.
  function sweep(buf,curve,steps,sides,radius,shade,wind){
    let x=V(1,0,0),last;
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=curve.getPoint(t),tangent=curve.getTangent(t).normalize();
      x.addScaledVector(tangent,-tangent.dot(x)).normalize();
      const z=tangent.clone().cross(x);
      const row=[];
      for(let j=0;j<sides;j++){
        const a=tau*j/sides;
        const n=x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a));
        const point=p.clone().addScaledVector(n,radius(t)*(1+.044*cos(3*a+t*5)));
        row.push(buf.vertex(point,shade(t,a),wind(t),j/sides,t,n));
      }
      if(last)buf.join(last,row,true);
      else {
        const base=buf.vertex(p,shade(0,0),wind(0),.5,.5,tangent.clone().negate());
        for(let j=0;j<sides;j++)buf.triangle(base,row[(j+1)%sides],row[j]);
      }
      last=row;
    }
    const cap=buf.vertex(curve.getPoint(1),shade(1,0),wind(1),.5,.5,curve.getTangent(1));
    for(let j=0;j<sides;j++)buf.triangle(cap,last[j],last[(j+1)%sides]);
  }
  function stalk(points,r0,r1,w0,w1,steps=14){
    const curve=new THREE.CatmullRomCurve3(points);
    const weight=t=>mix(w0,w1,t*(.77+.23*t));
    sweep(tissue,curve,steps,8,t=>mix(r0,r1,t)+.22*r1*exp(-324*(1-t)**2),
      (t,a)=>C(0x4e2548).lerp(C(0x17765f),clamp(.13+t*.95))
        .lerp(C(0xb0b749),.29*t**5).multiplyScalar(.89+.18*sin(a*3+t*4)+.09*cos(a)),weight);
    return {p:t=>curve.getPoint(t),w:weight};
  }
  // Slightly buttressed root crown and individual woody anchor roots.
  for(let i=0;i<7;i++){
    const a=tau*i/7+.17*rand(),d=.055+.038*rand();
    const curve=new THREE.CatmullRomCurve3([V(0,.093,0),
      ray(a+.19).multiplyScalar(.026).add(V(0,.041,0)),ray(a).multiplyScalar(.57*d).add(V(0,.011,0)),
      ray(a-.065).multiplyScalar(d).add(V(0,.0015,0))]);
    sweep(tissue,curve,7,6,t=>.016*(1-t**1.45)+.001,
      (t,a)=>C(0x593234).lerp(C(0xa36434),t*.68).multiplyScalar(1+.15*cos(a*2)),t=>.035*(1-t));
  }
  const main=stalk([V(),V(-.028,.16,-.018),V(.005,.345,-.024),V(-.036,.477,-.066),
    V(-.097,.555,-.077),V(-.086,.612,-.068)],.032,.011,0,.56,21);
  const east=stalk([main.p(.34),V(.083,.257,-.066),V(.189,.298,-.101),V(.238,.374,-.088),
    V(.246,.417,-.087)],.017,.009,main.w(.34),.475);
  const west=stalk([main.p(.23),V(-.117,.209,.022),V(-.238,.245,.046),V(-.287,.329,.038)],
    .016,.008,main.w(.23),.417);
  const near=stalk([main.p(.18),V(.066,.173,.096),V(.087,.236,.183),V(.073,.304,.197)],
    .014,.008,main.w(.18),.388);
  const far=stalk([main.p(.325),V(-.119,.268,-.178),V(-.211,.304,-.245),V(-.259,.392,-.262)],
    .014,.006,main.w(.325),.417);

  // Pleated lance leaves with a sweeping raised midrib, paired asymmetric
  // notches and a short twisting point that catches the warm skylight.
  function leaf(stem,t,angle,length,lift,drop,width,hue,twist){
    const start=stem.p(t),w0=stem.w(t),phase=rand()*tau;
    const direction=ray(angle),side=ray(angle+PI/2);
    const path=new THREE.CatmullRomCurve3([
      start,
      start.clone().addScaledVector(direction,length*.22).addScaledVector(side,-.08*length*twist).add(V(0,.58*lift,0)),
      start.clone().addScaledVector(direction,length*.61).addScaledVector(side,length*.045*twist).add(V(0,lift,0)),
      start.clone().addScaledVector(direction,length*.87).addScaledVector(side,.12*length*twist).add(V(0,lift-drop*.59,0)),
      start.clone().addScaledVector(direction,length).addScaledVector(side,.25*length*twist).add(V(0,lift-drop,0))
    ]);
    const ts=[0,.09,.21,.34,.423,.46,.57,.68,.725,.82,.899,.955,1];
    const bands=[-1,-.61,-.066,0,.066,.61,1];
    const hues=[0x0d756c,0x0a5e58,0x206f54,0x204868,0x2d7351];
    const base=C(0x221740),bright=C(hues[hue%hues.length]),tip=C(hue===4?0xd7bb4e:0x6fcd70);
    let last;
    for(let i=0;i<ts.length;i++){
      const u=ts[i],p=path.getPoint(u),tangent=path.getTangent(u);
      const cross=side.clone().addScaledVector(tangent,-tangent.dot(side)).normalize()
        .applyAxisAngle(tangent,twist*(u-.25)+.12*sin(u*7+phase));
      const normal=tangent.clone().cross(cross).normalize();
      const breadth=width*max(.007,sin(PI*u**.86))**.89*(1-.34*u);
      const wind=mix(w0,.99,u**1.35);
      const row=[];
      for(const v of bands){
        const notch=(i===5||i===8)&&abs(v)>.9;
        const trim=notch?.83+.08*v+.075*sin(phase+i):1;
        const pt=p.clone().addScaledVector(cross,v*breadth*trim);
        const curl=breadth*(.31*v*v-.18*abs(v)+.16*max(0,1-abs(v)*1.8)+.16*sin(phase+u*9+v)*v);
        pt.addScaledVector(normal,curl);
        if(notch)pt.addScaledVector(tangent,-.024*length);
        const col=base.clone().lerp(bright,clamp(u*2.1+.14))
          .lerp(tip,.70*u**2.35).multiplyScalar(.74+.25*v+.13*sin(u*11+phase+v));
        if(abs(v)>.95)col.lerp(C(0x85ba62),.12+.21*u);
        if(abs(v)<.01)col.lerp(C(0xc6dd77),.31+.24*u);
        if(u>.91)col.lerp(C(0xe5c15b),.59*clamp((u-.91)*13));
        row.push(blade.vertex(pt,col,wind,(1+v)*.5,u));
      }
      if(last)blade.join(last,row);
      last=row;
    }
  }
  for(let i=0;i<9;i++){
    const a=tau*i/9+.073+rand()*.14;
    const lift=.074+.084*rand();
    leaf(main,.054+rand()*.101,a,.28+.15*rand(),lift,lift*(.79+rand()*.41),
      .071+rand()*.039,[1,2,0,3,2,1,4,3,0][i],.85*sin(a*2+.1));
  }
  for(const args of [
    [main,.25,4.01,.304,.206,.132,.082,1,-.68],
    [main,.38,.83,.213,.121,.081,.060,3,.67],
    [main,.57,4.88,.204,.138,.063,.065,0,-.85],
    [main,.625,4.04,.212,.124,.052,.059,3,-.58],
    [main,.655,2.08,.232,.149,.087,.054,1,.79],
    [east,.54,1.72,.286,.081,.088,.082,0,-.48],
    [east,.61,.77,.178,.055,.109,.054,2,.94],
    [west,.54,5.03,.258,.072,.063,.065,3,.71],
    [west,.47,5.83,.215,.058,.087,.064,2,-.65],
    [near,.55,.76,.232,.09,.052,.064,1,-.89],
    [near,.49,5.71,.174,.072,.079,.051,3,.57],
    [far,.57,3.39,.176,.073,.084,.052,2,.81]
  ])leaf(...args);

  // A small number of tendrils continue the curves of the bowed stems.
  function runner(stem,t,a,length,height,flip){
    const p=stem.p(t),d=ray(a),w=stem.w(t);
    const coords=[[0,0],[.32,.34],[.62,.88],[.91,1],[1.046,.916],[1.095,.771],[1.03,.605],[.906,.537],[.761,.581],[.701,.706],[.747,.795],[.835,.816]];
    const curve=new THREE.CatmullRomCurve3(coords.map(([r,h],i)=>p.clone().addScaledVector(d,length*r)
      .addScaledVector(ray(a+flip*PI/2),sin(i*.72)*.014).add(V(0,height*h,0))));
    sweep(tissue,curve,33,5,x=>.0062-.0047*x,
      (x,angle)=>C(0x388371).lerp(C(0xffb036),x).multiplyScalar(.92+.15*cos(angle)),x=>mix(w,1,x));
  }
  runner(main,.64,1.19,.233,.328,1);
  runner(main,.56,4.76,.306,.291,-1);
  runner(east,.56,1.69,.283,.165,1);

  function berry(stem,centre,r,lean,roll,level){
    const w0=stem.w(1);
    const axis=up.clone().lerp(lean,.84).normalize();
    const lateral=V(1,0,0).addScaledVector(axis,-axis.x).normalize();
    const front=lateral.clone().cross(axis).normalize();
    const ring=a=>front.clone().multiplyScalar(cos(a)).addScaledVector(lateral,sin(a));
    const unit=(a,t)=>ring(a).multiplyScalar(sin(t)).addScaledVector(axis,cos(t));
    const point=(a,t,scale=1)=>centre.clone().addScaledVector(unit(a,t),r*scale);
    const bolts=[];
    for(let k=0;k<3;k++){
      const p=roll+k*tau/3,hand=(k===1?-1:1)*(level%2?-1:1);
      const chain=[
        [.0,0],[.19,-.12],[.46,.135],[.78,-.163],[.924,.082],[1.326,-.322],
        [1.276,.125],[1.784,-.21],[1.75,.056],[2.084,-.19],[2.39,-.093],[2.77,.19]
      ].map(([t,d],j)=>[t*(1+.013*level*sin(j*1.7)),p+hand*d+(j===0?0:(rand()-.5)*.105)+.084*sin(t*3+level)]);
      bolts.push(chain);
    }
    // The skin brightens in a wide band where the inner lightning approaches.
    const columns=[32,24,22,20,18][level],rows=[21,16,15,13,12][level];
    let prev;
    for(let i=0;i<=rows;i++){
      const t=.012+(PI-.024)*i/rows,row=[];
      for(let j=0;j<columns;j++){
        const a=tau*j/columns,n=unit(a,t);
        let nearest=2;
        for(const arc of bolts){
          for(let k=1;k<arc.length;k++){
            const [t0,a0]=arc[k-1],[t1,a1]=arc[k];
            if(t<t0||t>t1)continue;
            const target=mix(a0,a1,(t-t0)/(t1-t0));
            nearest=min(nearest,abs(2*sin((a-target)/2))*sin(t));
          }
        }
        const color=C(0x40bede).lerp(C([0x173797,0x5325a0,0x143c92,0x273093,0x1a778b][level]),clamp(t*1.19))
          .lerp(C([0x412080,0x7e267b,0x261e75,0x4f2278,0x174c73][level]),clamp((t-1.1)*1.1))
          .lerp(C(0xbc4f9b),clamp((t-2.35)*1.29))
          .multiplyScalar(.88+.095*sin(4*a+3.1*t)+.08*cos(6*a-4*t));
        color.lerp(C(0x13b6ea),.78*exp(-nearest*nearest*22));
        row.push(rind.vertex(centre.clone().addScaledVector(n,r),color,w0,j/columns,i/rows,n));
      }
      if(prev)rind.join(row,prev,true);
      prev=row;
    }
    // Zig-zag ribbons follow the peel in spherical coordinates. Use extra
    // geodesic subdivisions to keep all the vein edges above the curved skin.
    function discharge(path,width,fork){
      const pts=[];
      for(let i=0;i<path.length-1;i++){
        const [t0,a0]=path[i],[t1,a1]=path[i+1];
        const steps=Math.ceil(Math.hypot(t1-t0,a1-a0)*4.1);
        for(let j=0;j<steps;j++)pts.push(unit(mix(a0,a1,j/steps),mix(t0,t1,j/steps)));
      }
      pts.push(unit(path.at(-1)[1],path.at(-1)[0]));
      for(const [buf,size,above] of [[flash,1,1.010],[spark,.37,1.016]]){
        let previous;
        for(let i=0;i<pts.length;i++){
          const t=i/(pts.length-1),n=pts[i];
          const dir=pts[min(pts.length-1,i+1)].clone().sub(pts[max(0,i-1)]);
          const across=n.clone().cross(dir).normalize();
          const breadth=width*size*(.07+.93*(fork?1-t:sin(PI*t)**.6));
          const col=buf===flash?C(0x29cfea):C(0xbdf8ff);
          const row=[-1,1].map(k=>buf.vertex(centre.clone().addScaledVector(n,r*above)
            .addScaledVector(across,k*breadth*r),col,w0,.5+k*.5,t,n));
          if(previous)buf.join(previous,row);
          previous=row;
        }
      }
    }
    for(let k=0;k<3;k++){
      const arc=bolts[k];
      discharge(arc,.037,false);
      const [t,p]=arc[6],h=k===1?-1:1;
      discharge([[t,p],[t+.126,p+.207*h],[t+.073,p+.344*h],[t+.233,p+.564*h]],.024,true);
      const [t2,p2]=arc[3];
      discharge([[t2,p2],[t2+.164,p2-.3*h],[t2+.308,p2-.35*h]],.018,true);
    }
    // Tiny translucent lenticels form interrupted radial sprays in the rind.
    // The spots stay attached to the fruit and follow its own wind load.
    for(let j=0;j<3;j++){
      for(const [da,t,s] of [[.61,.825,.032],[.75,.913,.021],[.65,1.056,.014],
        [-.58,1.78,.023],[-.68,1.91,.017],[-.56,2.01,.028]]){
        const a=roll+tau*j/3+da+.068*sin(j+level*2+t*6);
        const n=unit(a,t),h=ring(a+PI/2),v=n.clone().cross(h);
        const p=centre.clone().addScaledVector(n,r*1.003);
        const ids=[[0,1.37],[-.86,-.13],[0,-1.24],[.87,-.1]].map(([x,y],i)=>
          rind.vertex(p.clone().addScaledVector(h,r*s*x).addScaledVector(v,r*s*y),
            C(t>1.2?0xee94cd:0x8cfff0,i===0?1.15:.75),w0,x*.5+.5,.5+y*.3,n));
        rind.triangle(ids[0],ids[1],ids[2]);rind.triangle(ids[0],ids[2],ids[3]);
      }
    }
    // Five tapering papery sepals cup each globe. Golden ribs stand proud
    // of the aubergine bases and echo the electric channels above.
    for(let j=0;j<6;j++){
      const a=roll+tau*j/6-.138;
      const stop=1.79+.09*sin(3.6*j+level);
      let previous;
      for(let i=0;i<=7;i++){
        const u=i/7,t=mix(PI-.06,stop,u),row=[];
        for(const v of [-1,-.21,0,.21,1]){
          const arc=a+v*(.512*(1-u*u)+.003)+.152*sin(u*PI)-u*.054;
          const radius=1.041+.112*(1-u)**4+.177*u**4+.082*(1-abs(v))*sin(u*PI);
          const n=unit(arc,t);
          const pos=centre.clone().addScaledVector(n,r*radius);
          const col=C(0x602644).lerp(C(0xe66d27),clamp(1.5*u)).lerp(C(0xffda58),u**1.76);
          if(v===0)col.lerp(C(0xffdc67),.63);
          if(abs(v)>.9)col.multiplyScalar(.62);
          row.push(bract.vertex(pos,col,w0+.034*u*u,(1+v)/2,u,n.clone().lerp(axis,.34).normalize()));
        }
        if(previous)bract.join(previous,row);
        previous=row;
      }
    }
    // Small flared stigma at the pole; the berry retains its dried flower.
    for(let j=0;j<5;j++){
      const a=roll+j*tau/5;
      const path=new THREE.CatmullRomCurve3([
        point(a,.071,.957),point(a,.09,1.055),point(a+.19,.155,1.122),point(a+.24,.267,1.155)
      ]);
      sweep(bract,path,4,5,t=>r*(.082-.076*t),
        (t,b)=>C(0x995036).lerp(C(0xffcf46),clamp(t+.16)).multiplyScalar(.87+.15*cos(b)),t=>w0+.05*t);
    }
  }
  berry(main,V(-.089,.736,-.065),.143,V(-.12,.985,.115),.49,0);
  berry(east,V(.25,.51,-.083),.112,V(.24,.96,.12),-.12,1);
  berry(west,V(-.291,.408,.04),.096,V(-.25,.965,.076),.77,2);
  berry(near,V(.066,.367,.202),.079,V(-.144,.972,.21),.472,3);
  berry(far,V(-.266,.443,-.265),.061,V(-.29,.95,-.159),.16,4);
  for(const close of finish)close();
  return root;
}

