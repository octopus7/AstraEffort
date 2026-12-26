import * as THREE from 'three';

// 해안 함초 군락 | Salicornia on a salt flat, just as the autumn flush starts.
// Shape parameters in mm. Eight root crowns sit on the y=0 sediment plane.
export const view = [.36, .405, 1];

export function createProp() {
  const clump = new THREE.Group();
  clump.name = '해안 함초 군락';
  const {PI,cos,sin,max,min}=Math, tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=h=>new THREE.Color(h);
  const up=V(0,1,0);
  let state=5936301;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const span=(a,b)=>a+(b-a)*rand();
  const clamp=x=>max(0,min(1,x));
  const mix=(a,b,x)=>a.clone().lerp(b,clamp(x));
  const smooth=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
  function batch(name,roughness){
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true});
    const data={position:[],normal:[],uv:[],color:[],windWeight:[]},idx=[];
    function vertex(p,n,c,w,u,v){
      data.position.push(.001*p.x,.001*p.y,.001*p.z);
      data.normal.push(n.x,n.y,n.z);
      data.color.push(c.r,c.g,c.b);
      data.uv.push(u,v);
      return data.windWeight.push(w)-1;
    }
    function connect(a,b){
      for(let i=0;i<a.length-1;i++)idx.push(a[i],a[i+1],b[i+1],a[i],b[i+1],b[i]);
    }
    function cap(a,center,top=true){
      for(let i=0;i<a.length-1;i++)idx.push(center,top?a[i]:a[i+1],top?a[i+1]:a[i]);
    }
    function finish(){
      const g=new THREE.BufferGeometry();
      for(const [key,array] of Object.entries(data))g.setAttribute(key,new THREE.Float32BufferAttribute(array,key==='uv'?2:key==='windWeight'?1:3));
      g.setIndex(idx);
      const m=new THREE.Mesh(g,mat);m.name=name;clump.add(m);
    }
    return {vertex,connect,cap,finish};
  }
  const flesh=batch('Glasswort | waxy articulated shoots',.526);
  const bloom=batch('Glasswort | recessed flowers and amber anthers',.71);
  const low=C(0x633c30),shade=C(0x28724d),spring=C(0x629f39),lime=C(0xb0bc42);
  const copper=C(0x953e31),ruby=C(0xb2283b),salmon=C(0xe93b2c),blush=C(0xff9c53);
  // The sides of a flower cluster are sunk into a fleshy segment. Only
  // the paired yellow anthers project above the boat-shaped calyx.
  function flowers(p,radial,tangent,r,base,wind) {
    const side=tangent.clone().cross(radial).normalize();
    const normal=side.clone().cross(tangent).normalize();
    const at=(x,y,z)=>p.clone().addScaledVector(side,x*r).addScaledVector(tangent,y*r).addScaledVector(normal,z*r);
    const shade=mix(base,C(0x673726),.68);
    const flank=mix(base,C(0xffd075),.39);
    const oval=(x,y,z,w,h,c)=>{
      const cuts=5,indices=[];
      for(let k=0;k<=cuts;k++){
        const t=tau*k/cuts;
        const pos=at(x+w*cos(t),y+h*sin(t),z);
        indices.push(bloom.vertex(pos,normal,c,wind,.5+.5*cos(t),.5+.5*sin(t)));
      }
      return indices;
    };
    const outside=oval(0,0,.77,.45,.52,flank);
    const inside=oval(0,0,1.012,.29,.34,shade);
    bloom.connect(outside,inside);
    bloom.cap(inside,bloom.vertex(at(0,0,1.036),normal,shade,wind,.5,.5));
    for(const k of [-1,1]){
      const tips=[];
      for(let j=0;j<=3;j++){
        const t=tau*j/3;
        const pos=at(k*.135+.168*cos(t),.085*k+.28*sin(t),1.02);
        tips.push(bloom.vertex(pos,normal,C(0xffb732),wind,(1+cos(t))*.5,(1+sin(t))*.5));
      }
      bloom.cap(tips,bloom.vertex(at(k*.15,.1*k,1.22),normal,C(0xfff1a8),wind,.5,.5));
    }
  }
  // All colours are carried on the vertices. Older shoots turn from
  // jade through olive and copper to crimson before their neighbours.
  function pigment(t,age,heat) {
    const v=mix(low,shade,smooth(0,.24,t));
    const green=mix(mix(v,spring,smooth(.12,.68,t)),lime,.69*smooth(.56,1,t));
    const red=mix(mix(copper,ruby,smooth(.25,.68,age)),salmon,.8*smooth(.72,1,t));
    const c=mix(green,red,smooth(.24,.83,age+heat));
    return mix(c,blush,.24*smooth(.88,1,t)*smooth(.6,1,age+heat));
  }

  // A tooth on each side of the upper sheath and an alternating plane
  // of compression distinguish the fused leaf pairs from a string of beads.
  function shoot(path,count,radius,age,startHeight,startWeight,order,azimuth){
    const sides=order===0?6:5;
    const length=path.getLength();
    const time=t=>1-Math.pow(1-t,1.19);
    const coords=Array.from({length:count+1},(_,i)=>path.getPointAt(time(i/count)));
    const weights=coords.map((_,i)=>startWeight+(1-startWeight)*Math.pow(i/count,1.24));
    const taste=span(-.07,.065),wet=span(.88,1.052);
    const az=azimuth+span(-.27,.27);
    const jitter=Array.from({length:count},()=>span(.965,1.064));
    const pollen=order!==2&&rand()<.61;
    let X=V(cos(az),0,-sin(az)),last;
    for(let i=0;i<count;i++){
      const a=coords[i],b=coords[i+1],stem=b.clone().sub(a);
      const L=stem.length(),dir=stem.normalize();
      X.addScaledVector(dir,-X.dot(dir)).normalize();
      const Z=X.clone().cross(dir);
      const radial=t=>X.clone().multiplyScalar(sin(t)).addScaledVector(Z,cos(t));
      const terminal=i===count-1;
      const f=(i+.5)/count;
      const baseR=radius*jitter[i]*(1-.166*f+.064*sin(PI*f));
      const r=baseR*(terminal?.93:1.075);
      const nudge=i*PI*.5+.09*sin(3*i)+az*.25;
      const vertical=startHeight+f*(1-startHeight);
      const col=pigment(vertical,age, .48*(vertical-.52)+taste);
      const pad=min(.126,.36*r/L);
      const offset=span(-.15,.15);
      const line=(t,size,ny,value,tooth,highlight)=>{
        const row=[];
        for(let j=0;j<=sides;j++){
          const ang=tau*j/sides;
          const through=cos(2*(ang-nudge));
          const u=t+pad*tooth*through;
          const D=radial(ang);
          const rad=size*r*(1+.055*through+.044*cos(3*ang+offset));
          const p=a.clone().addScaledVector(dir,L*u).addScaledVector(D,rad);
          if(!i&&!t&&!order){
            p.copy(a).addScaledVector(V(D.x,0,D.z).normalize(),rad);
          }
          const n=D.clone().addScaledVector(dir,ny).normalize();
          const stripe=.953+.045*cos(3*ang-.2)+.064*sin(ang+.28*i);
          const c=mix(col,age>.58?blush:lime,highlight).multiplyScalar(value*wet*stripe);
          const w=weights[i]+(weights[i+1]-weights[i])*clamp(u);
          row.push(flesh.vertex(p,n,c,w,j/sides,(i+t)/count));
        }
        if(last)flesh.connect(last,row);
        else flesh.cap(row,flesh.vertex(a,dir.clone().negate(),low,startWeight,.5,0),false);
        last=row;
      };
      if(!i)line(0,order?.52:.71,-.13,.55,0,0);
      if(i||!order)line(.53,1.01,-.133,.966,.11,.016);
      line(terminal?.85:.91,terminal?.902:1.038,.15,1.126,terminal?.19:.91,.18);
      line(terminal?.985:1,terminal?.54:.685,.56,terminal?1.22:.6,0,terminal?.34:.034);
      if(terminal){
        const tip=b.clone().addScaledVector(dir,r*.102);
        flesh.cap(last,flesh.vertex(tip,dir,mix(col,blush,.3),1,.5,1));
      }
      if(pollen&&i>=count-2&&i>0){
        const center=a.clone().lerp(b,.56),wind=.5*(weights[i]+weights[i+1]);
        const theta=Math.round(nudge*sides/tau)*tau/sides;
        const reverse=theta+Math.round(sides*.5)*tau/sides;
        const rows=order?[i%2?theta:reverse]:[theta,reverse];
        for(const side of rows)flowers(center,radial(side),dir,r,col,wind);
      }
    }
    return {coords,weights,length};
  }

  function mainStem(start,end,age,radius,n,az){
    const a=V(...start),d=V(...end);
    const b=mix(a,d,.27),c=mix(a,d,.61);
    b.x+=(d.x-a.x)*.26+span(-8,8);b.z+=(d.z-a.z)*.22+span(-8,8);
    c.x+=span(-13,13)+(d.x-a.x)*.16;c.z+=span(-14,14);
    const trunk=new THREE.CubicBezierCurve3(a,b,c,d);
    const {coords,weights,length}=shoot(trunk,n,radius,age,0,0,0,az);
    const nodes=n>=9?[1,2,4,5,7]:n>=7?[1,2,4,5]:[1,3,4];
    for(const i of nodes){
      if(i>=n-1)continue;
      const origin=coords[i];
      const f=i/n, lean=span(-.23,.21);
      const spin=az+PI*.5*(i%2)+lean+.13*i;
      const localAxis=coords[i+1].clone().sub(coords[i-1]).normalize();
      for(const sign of [-1,1]){
        if(sign===1&&rand()<.145)continue;
        const travel=length*(1-f)*span(.54,.76)+span(8,18);
        const a=spin+span(-.24,.24);
        const out=V(cos(a)*sign,.02,sin(a)*sign);
        const start=origin.clone().addScaledVector(localAxis,-1.6);
        const initial=out.clone().multiplyScalar(.72-.28*f).addScaledVector(localAxis,.67+.17*f);
        const sway=span(-.125,.125);
        const final=initial.clone().lerp(up,span(.69,.88));
        final.z+=sway;final.x+=span(-.16,.15);
        const p=start.clone().addScaledVector(initial,.33*travel);
        const q=p.clone().addScaledVector(initial,.29*travel).addScaledVector(final,.082*travel);
        const end=q.clone().addScaledVector(final,.337*travel);
        const curve=new THREE.CubicBezierCurve3(start,p,q,end);
        const count=max(3,min(6,Math.round(travel/19.5)));
        const childAge=age+span(-.125,.103),childR=radius*span(.659,.849);
        const lateral=shoot(curve,count,childR,childAge,.82*f,weights[i],1,spin);
        if(count>=5&&i<=2&&rand()<.69){
          const j=2,tipStart=lateral.coords[j];
          const dir=out.clone().multiplyScalar(.72).add(V(-.51*sin(a),.78,.51*cos(a))).normalize();
          const h=span(33,57);
          const tipB=tipStart.clone().addScaledVector(dir,h*.4);
          const tipC=tipB.clone().addScaledVector(dir,h*.29);
          const tipEnd=tipC.clone().addScaledVector(up,h*.34);
          shoot(new THREE.CubicBezierCurve3(tipStart,tipB,tipC,tipEnd),3,childR*.79,childAge+.03,.58,lateral.weights[j],2,a);
        }
      }
    }
  }

  mainStem([-7,0,-53],[-52,201,-110],.16,5.56,8,.18);
  mainStem([41,0,-36],[119,226,-63],.59,6.43,9,1.14);
  mainStem([-57,0,-23],[-140,165,-33],.24,6.02,8,1.36);
  mainStem([1,0,-13],[-20,268,-21],.83,6.61,10,-.23);
  mainStem([-35,0,27],[-94,128,100],.34,5.42,7,.02);
  mainStem([45,0,23],[138,148,69],.86,5.91,7,.28);
  mainStem([10,0,43],[35,105,102],.39,5.31,6,1.09);
  mainStem([27,0,12],[83,157,48],.32,5.63,7,1.48);
  flesh.finish();bloom.finish();
  return clump;
}
