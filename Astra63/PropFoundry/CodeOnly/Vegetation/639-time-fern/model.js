import * as THREE from 'three';

// 시간의 나선 양치류. A rhizome, nine mature fronds and three successive
// stages of circinate vernation. The twelve sori around each crozier ripen
// clockwise. Origin is the centre of the crown where it breaks the soil.
export const view=[.235,.397,1.08];

export function createProp(){
  const root=new THREE.Group();
  root.name='시간의 나선 양치류';
  const V=(...p)=>new THREE.Vector3(...p);
  const Y=V(0,1,0),TAU=2*Math.PI;
  const C=c=>new THREE.Color(c);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const sat=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>C(a).lerp(C(b),sat(t));
  let seed=89527639;
  const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const rand=(a,b)=>lerp(a,b,rnd());
  function layer(name,params){
    const xyz=[],rgb=[],uv=[],weights=[],ids=[];
    function vertex(p,c,w,u,v){
      xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);
      uv.push(u,v);weights.push(sat(w));
      return weights.length-1;
    }
    function tri(a,b,c){ ids.push(a,b,c); }
    function quad(a,b,c,d){ tri(a,b,c);tri(a,c,d); }
    function finish(){
      const g=new THREE.BufferGeometry();
      for(const [name,data,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2],['windWeight',weights,1]]){
        g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
      }
      g.setIndex(ids);g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,...params});
      const mesh=new THREE.Mesh(g,mat);mesh.name=name;root.add(mesh);
    }
    return {vertex,tri,quad,finish};
  }
  const leaf=layer('Jade pinnae with moonlit veins',{roughness:.69});
  const stem=layer('Fluted viridian rachis and russet scales',{roughness:.58});
  const sun=layer('Luminous amber hour spores',{roughness:.32,metalness:.19,emissive:0xff730d,emissiveIntensity:.29});
  const dew=layer('Aqua meristem light',{roughness:.38,metalness:.09,emissive:0x20e3c2,emissiveIntensity:.23});

  // Polygonal sections follow a supplied transverse vector, allowing the
  // ridges to keep their orientation right round the unfurling spiral.
  function pipe(points,guide,radius,palette,weight,sides,layer=stem){
    let first,last;
    const count=points.length;
    for(let i=0;i<count;i++){
      const t=i/(count-1),p=points[i];
      const tangent=points[Math.min(count-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      const b=tangent.clone().cross(guide).normalize(),a=b.clone().cross(tangent).normalize();
      const ring=[];
      for(let j=0;j<sides;j++){
        const angle=j*TAU/sides,r=radius(t)*(j%2===0?1:.944);
        const v=p.clone().addScaledVector(a,Math.cos(angle)*r).addScaledVector(b,Math.sin(angle)*r);
        ring.push(layer.vertex(v,palette(t,Math.cos(angle),Math.sin(angle)),weight(t),j/sides,t));
      }
      if(!i)first=ring;
      else for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        layer.quad(last[j],last[k],ring[k],ring[j]);
      }
      last=ring;
    }
    for(let i=2;i<sides;i++){
      layer.tri(first[0],first[i],first[i-1]);
      layer.tri(last[0],last[i-1],last[i]);
    }
  }
  // A folded leaf with a fine chartreuse costa and staggered, lobed edges.
  function blade(origin,reach,side,bow,width,base,tip,wind,twist=0,rib=.58){
    const forward=reach.clone().normalize();
    const normal=forward.clone().cross(side).normalize();
    const left=normal.clone().cross(forward).normalize();
    const levels=[0,.17,.31,.46,.59,.73,.86,1];
    const half=[.065,.85,.75,1,.72,.75,.4,0];
    let prev;
    for(let i=0;i<levels.length;i++){
      const f=levels[i],h=half[i]*width;
      const p=origin.clone().addScaledVector(reach,f).addScaledVector(bow,4*f*(1-f));
      const axis=left.clone().applyAxisAngle(forward,f*twist);
      const up=normal.clone().applyAxisAngle(forward,f*twist);
      const color=mix(base,tip,Math.pow(f,.9));
      const row=[];
      if(i===7){
        const apex=leaf.vertex(p,color,1,.5,1);
        for(let j=0;j<3;j++)leaf.tri(prev[j],prev[j+1],apex);
        break;
      }
      for(const x of [-1,-.083,.083,1]){
        const center=Math.abs(x)<.1;
        const v=p.clone().addScaledVector(axis,h*x)
          .addScaledVector(up,h*(center?.23:(x>0?.035:-.12)));
        if(!center && i>0 && i<7)v.addScaledVector(forward,h*(i%2?.2:-.19)*(x>0?1:.63));
        const col=center?color.clone().lerp(C('#c6ed85'),rib*(1-f*.66)):
          color.clone().multiplyScalar(x>0?1.11:.76);
        row.push(leaf.vertex(v,col,lerp(wind,1,f*.86),.5+x*.5,f));
      }
      if(i>0)for(let j=0;j<3;j++){
        leaf.quad(prev[j],prev[j+1],row[j+1],row[j]);
      }
      prev=row;
    }
  }
  // The pinnae have small alternating offsets along each arching rachis.
  function frond(angle,length,height,pairs,curve,tone){
    const outward=V(Math.cos(angle),0,Math.sin(angle));
    const side=V(-outward.z,0,outward.x);
    function path(t){
      return outward.clone().multiplyScalar(.018+length*(.19*t+.81*t**1.45))
        .addScaledVector(Y,.012+height*(2.48*t-1.87*t*t))
        .addScaledVector(side,curve*t*t);
    }
    const points=Array.from({length:17},(_,i)=>path(i/16));
    pipe(points,side,t=>.0115*(1-.91*t),
      (t,a,b)=>mix('#372044','#48ab85',t*1.45).lerp(C('#d7cf64'),.54*Math.max(0,-b)),
      t=>.86*t**1.25,5);
    for(let i=0;i<pairs;i++)for(const s of [-1,1]){
      const t=.126+.795*(i+(s===1?.31:0))/pairs;
      const origin=path(t),tangent=path(t+.002).sub(origin).normalize();
      const cross=side.clone().applyAxisAngle(tangent,Math.sin(t*4+angle)*.45);
      const lift=cross.clone().cross(tangent).normalize();
      const pinnaLength=length*(.167+.112*Math.sin(Math.PI*t))*(1-.36*t**4)*rand(.94,1.05);
      const direction=cross.clone().multiplyScalar(s*(1-.44*t))
        .addScaledVector(tangent,.28+.74*t).addScaledVector(lift,.06-.18*t)
        .normalize().multiplyScalar(pinnaLength);
      const width=length/pairs*rand(.39,.46)*(1-.42*t**3);
      const tip=mix(tone,'#91db91',t*.56).multiplyScalar(rand(.8,1.135));
      const base=mix('#212b51','#116e6b',.15+.71*t);
      blade(origin,direction,tangent.clone().multiplyScalar(s),
        lift.multiplyScalar(.17*pinnaLength),width,base,tip,.86*t**1.25,s*rand(-.68,.51),.28);
    }
    const last=path(.92),tip=path(1.1).sub(last);
    blade(last,tip,side,Y.clone().multiplyScalar(.015),.018,'#23887a','#a2dd82',.803,.31,.34);
  }
  frond(-2.59,.487,.399,8,-.075,'#279d9f');
  frond(-1.41,.418,.435,8,.091,'#1eab9f');
  frond(-.31,.613,.315,9,.081,'#3aa699');
  frond(2.975,.592,.316,9,.048,'#37b9ad');
  frond(.695,.491,.22,7,-.054,'#71c36e');
  frond(2.215,.524,.257,8,.034,'#42bc8c');
  frond(1.477,.389,.181,6,-.053,'#54bb8c');
  frond(.225,.448,.321,7,-.068,'#177d76');
  frond(2.619,.403,.362,7,-.041,'#388897');

  // Cut-gem sporangia, attached by their basal point. The longitudinal
  // ridge travels from antique gold to an almost white seed tip.
  function spore(p,reach,normal,radius,w,cool=false){
    const l=cool?dew:sun;
    const axis=reach.clone().normalize(),side=normal.clone().cross(axis).normalize();
    const cross=axis.clone().cross(side);
    const col=cool?['#0d5c68','#1ad7bd','#cbffde']:['#a94415','#f9a931','#fff5ad'];
    const a=l.vertex(p,C(col[0]),w,.5,0);
    const b=l.vertex(p.clone().add(reach),C(col[2]),Math.min(1,w+.045),.5,1);
    const ring=[];
    for(let j=0;j<6;j++){
      const t=TAU*j/6;
      const v=p.clone().addScaledVector(reach,.43)
        .addScaledVector(side,Math.cos(t)*radius).addScaledVector(cross,Math.sin(t)*radius*.83);
      ring.push(l.vertex(v,mix(col[1],col[2],.12+.22*Math.sin(t)),w+.022,j/6,.43));
    }
    for(let j=0;j<6;j++){
      const k=(j+1)%6;
      l.tri(a,ring[k],ring[j]);l.tri(b,ring[j],ring[k]);
    }
  }
  function crozier(center,R,angle,s,thickness,age){
    const horizontal=V(Math.cos(angle),0,-Math.sin(angle)),normal=V(Math.sin(angle),0,Math.cos(angle));
    const rise=1.51*TAU;
    function direction(a){return horizontal.clone().multiplyScalar(Math.cos(a)*s).addScaledVector(Y,Math.sin(a));}
    function spiral(a){
      return center.clone().addScaledVector(direction(a),R*(1-a/rise))
        .addScaledVector(normal,.013*Math.sin(a*.67));
    }
    const at=spiral(0);
    const base=V(at.x*.12,0,at.z*.2);
    const bend=new THREE.CubicBezierCurve3(base,
      V(at.x*.24,at.y*.42,at.z*.66+.035),
      at.clone().addScaledVector(Y,-at.y*.35).addScaledVector(horizontal,s*at.y*.04),at);
    const points=bend.getPoints(16);
    const sc=age===0?57:45;
    for(let i=1;i<=sc;i++)points.push(spiral(rise*i/sc));
    const split=16/(sc+16);
    const w=t=>t<split?.62*(t/split)**1.45:.62+.355*(t-split)/(1-split);
    pipe(points,normal,t=>thickness*(t<split?1.08-.08*t/split:1-.61*((t-split)/(1-split))**1.25),
      (t,a,b)=>{
        const color=t<split?mix('#274451','#25997b',t/split):
          mix('#168976','#4ecbbc',(t-split)/(1-split));
        color.multiplyScalar(.77+.23*a);
        return color.lerp(C(t<split?'#b0cf62':'#b2db85'),.61*Math.max(0,1-Math.abs(b)*1.85));
      },w,age===0?9:7);
    const pairs=age===0?7:5;
    for(let i=0;i<pairs;i++)for(const d of [-1,1]){
      const t=.15+(i+(d===1?.25:0))*.68/pairs;
      const p=bend.getPoint(t),axis=bend.getTangent(t);
      const flank=normal.clone().cross(axis).normalize().multiplyScalar(d);
      const reach=flank.clone().multiplyScalar(.86-.39*t)
        .addScaledVector(axis,.34+.56*t).addScaledVector(normal,Math.sin(5*t+d)*.27)
        .normalize().multiplyScalar(R*(.9-.39*t)*rand(.93,1.08));
      const side=normal.clone().multiplyScalar(.74).addScaledVector(axis,.74*d);
      blade(p,reach,side,normal.clone().multiplyScalar(.02),.155*R*(1-.38*t),
        '#104653',mix('#24ad94','#bee17a',t*.78),w(split*t),d*.55,.42);
    }
    // Rows of golden sori divide the coiled frond into twelve intervals.
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      const v=direction(a),p=spiral(a);
      const d=thickness*(1-.61*(a/rise)**1.25);
      const length=(j%3===0?2.15:1.36)*d;
      spore(p.clone().addScaledVector(v,.72*d),
        v.clone().multiplyScalar(length),normal,d*(j%3===0?.55:.4),.62+.355*a/rise);
    }
    // A faintly luminous strand grows along the forward ridge of the roll.
    const crest=[];
    for(let j=0;j<=42;j++){
      const a=rise*j/42,r=thickness*(1-.61*(a/rise)**1.25);
      crest.push(spiral(a).addScaledVector(normal,r*.93));
    }
    pipe(crest,normal,t=>thickness*.18*(1-.4*t),(t)=>mix('#4bc8b3','#d1ffcd',t),
      t=>.62+.355*t,4,dew);
    const bud=spiral(rise);
    const tip=bud.clone().addScaledVector(normal,thickness*.65);
    spore(bud.clone().addScaledVector(Y,-thickness*1.02),Y.clone().multiplyScalar(2.18*thickness),
      normal,thickness*1.13,.965);
    for(const [a,len] of [[-.99,.359],[-2.65,.25]]){
      spore(tip,direction(a).multiplyScalar(len*R),normal,thickness*.308,.975);
    }
  }
  crozier(V(-.038,.784,-.06),.176,.16,1,.023,0);
  crozier(V(-.319,.514,.017),.119,-.235,1,.017,1);
  crozier(V(.349,.526,.039),.109,.65,-1,.0158,2);
  // Crown scales envelop the meeting point of all the stipes.
  pipe([V(0,0,0),V(0,.041,0),V(0,.087,0)],V(1,0,0),t=>.062-.026*t,
    t=>mix('#422638','#704638',t),t=>t*.056,10);
  for(let i=0;i<14;i++){
    const a=i*2.4,side=V(-Math.sin(a),0,Math.cos(a));
    const radial=V(Math.cos(a),0,Math.sin(a));
    const p=radial.clone().multiplyScalar(.03);
    const reach=radial.clone().multiplyScalar(rand(.021,.09)).addScaledVector(Y,rand(.088,.196));
    blade(p,reach,side,radial.multiplyScalar(.024),rand(.012,.024),'#44223a',
      i%3?'#46b39c':'#db9138',0,.52,.44);
  }
  leaf.finish();stem.finish();sun.finish();dew.finish();
  return root;
}
