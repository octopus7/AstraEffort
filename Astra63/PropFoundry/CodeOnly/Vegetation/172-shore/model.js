import * as THREE from 'three';

// 맹그로브 뿌리. The prop roots touch a flat bank at y=0.
export const view = [.408, .315, 1];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const {sin,cos,PI,max,min}=Math, tau=PI*2;
const clamp=x=>max(0,min(1,x));

class Batch {
  constructor(){this.p=[];this.n=[];this.c=[];this.uv=[];this.f=[];}
  grid(w,h,fn,reverse=false){
    const start=this.p.length/3;
    for(let j=0;j<=h;j++) for(let i=0;i<=w;i++){
      const [p,c,u=i/w,v=j/h]=fn(i/w,j/h,i,j);
      this.p.push(p.x,p.y,p.z);this.c.push(c.r,c.g,c.b);this.uv.push(u,v);
      if(!i||!j) continue;
      const d=start+j*(w+1)+i,a=d-w-2,b=a+1,e=d-1;
      if(reverse)this.f.push(a,e,b,e,d,b);
      else this.f.push(a,b,e,b,d,e);
    }
    return start;
  }
  wrap(w,h,fn,reverse){
    const start=this.grid(w,h,fn,reverse);
    for(let i=0;i<=h;i++){
      const a=start+i*(w+1);
      this.n.push([a,a+w]);
    }
  }
  build(root,name,roughness,extra={}){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    geo.setIndex(this.f);geo.computeVertexNormals();
    const normals=geo.attributes.normal;
    for(const [a,b] of this.n){
      const n=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize();
      normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
    }
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...extra});
    const obj=new THREE.Mesh(geo,mat);obj.name=name;root.add(obj);
  }
}

function barkMap(){
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  const w=canvas.width=640,h=canvas.height=960,ctx=canvas.getContext('2d');
  let state=8912;
  function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}
  ctx.fillStyle='#eee1d8';ctx.fillRect(0,0,w,h);
  // Tapered strokes run along the grain and flow around old scars.
  const knots=[[106,293],[409,710],[513,178],[235,556]];
  function grain(x,y){
    return x+8*sin(y*.009+x*.021)+4*sin(y*.04+x*.037)+1.5*cos(y*.084+x*.13)+
      knots.reduce((d,[a,b])=>d+18*Math.tanh((x-a)/4)*Math.exp(-(((a-x)/62)**2+((b-y)/82)**2)),0);
  }
  for(let i=0;i<320;i++){
    const x=15+rnd()*(w-30),y=rnd()*h-80;
    const len=i<32?980:(35+rnd()*220),s=i<32?8+12*rnd():.75+4*rnd();
    for(let k=0;k<2;k++){
      ctx.fillStyle=k?'rgba(255,237,200,.42)':i<32?'rgba(104,58,36,.2)':'rgba(66,25,22,.38)';
      ctx.beginPath();
      for(let j=0;j<=38;j++){
        const t=j/38,dy=y+len*t;
        ctx.lineTo(grain(x,dy),dy);
      }
      for(let j=38;j>=0;j--){
        const t=j/38,dy=y+len*t;
        ctx.lineTo(grain(x,dy)+(k?-.61:1)*s*sin(t*PI)*(1+.27*cos(t*16)),dy);
      }
      ctx.fill();
    }
  }
  for(const [x,y] of knots){
    for(let k=0;k<3;k++){
      ctx.beginPath();ctx.lineWidth=k===0?6:2.2;
      for(let i=0;i<=30;i++){
        const a=i*tau/30,h=y+(12+k*21)*cos(a);
        ctx.lineTo(grain(x,h)+(3+k*6)*sin(a),h);
      }
      ctx.strokeStyle=k===1?'#f1d69b':'#ae816c';ctx.stroke();
    }
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Mangrove | flowing bark strokes';
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='맹그로브 뿌리';
  const bark=new Batch(), wood=new Batch(), leaves=new Batch(), shells=new Batch();
  const Y=V(0,1,0);
  let id=0;
  const arches=[];
  function limb(rows,segments,sides,kind='root'){
    const phase=(id++*1.987)%tau;
    const curve=new THREE.CatmullRomCurve3(rows.map(r=>V(...r)));
    const ff=curve.computeFrenetFrames(segments,false);
    const pts=curve.getSpacedPoints(segments);
    const width=kind==='trunk' ? .96 : kind==='twig' ? .19 : .52+.13*cos(phase);
    const span=kind==='trunk' ? .91 : .56+.25*cos(phase*2);
    const start=.014+(1-width-.03)*(.5+.5*sin(phase*3));
    const tints=[0xad6b46,0x99563b,0xbd7344,0x985636,0xaa6240];
    const sawn=kind==='trunk'||kind==='stub';
    function where(j,a,f=1){
      const t=j/segments,u=curve.getUtoTmapping(t)* (rows.length-1);
      const k=min(rows.length-2,Math.floor(u));
      const r=THREE.MathUtils.lerp(rows[k][3],rows[k+1][3],u-k);
      const b=a+.27*sin(phase+t*3)+.09*sin(8*t+phase);
      const d=ff.normals[j].clone().multiplyScalar(cos(b)).addScaledVector(ff.binormals[j],sin(b));
      const rib=.071*sin(4*a+phase+3*t)+.039*cos(7*a+phase+t*3);
      const p=pts[j].clone().addScaledVector(d,r*f*(1+rib+.04*cos(2*b)));
      if(kind==='root'){
        if(j===segments)p.y=0;
        else if(j===segments-1)p.y=max(.019,p.y);
      }else if(sawn && j>=segments-2){
        const lip=.19*sin(3*a+.8)+.082*sin(7*a+1)+.06*cos(a*12);
        p.addScaledVector(ff.tangents[j],r*lip*f*((j-segments+2)*.5));
      }
      return p;
    }
    bark.wrap(sides,segments,(u,t,i,j)=>{
      const a=tau*u,p=where(j,a);
      let c=C(tints[id%5]);
      const wet=p.y+.013*sin(p.x*31+phase)+.012*cos(p.z*36);
      if(kind==='root'){
        const water=C(0x47312b).lerp(C(0x675044),clamp(wet/.17));
        water.lerp(C(0x919044),clamp((wet-.084)/.084));
        water.lerp(c,clamp((wet-.164)/.069));c=water;
      }
      if(kind==='twig') c=C(0x734928).lerp(C(0x97993f),t);
      const ridge=.97+.154*sin(4*a+phase+t*3)+.095*cos(7*a+phase+t*3);
      const lichen=clamp(.72*sin(p.x*10+p.y*8)+.58*cos(p.z*13-p.y*6)+.17*cos(a*6)-.44);
      c.lerp(C(0x8d893a),lichen*clamp((p.y-.25)*4)*.87);
      c.multiplyScalar(ridge*(.72+.27*clamp(t*5)));
      if(sawn && j===segments)c.lerp(C(0xce904d),.48);
      return [p,c,start+width*u,.02+(.95-span)*(.5+.5*cos(phase*3))+span*t];
    });
    bark.wrap(sides,1,(u,t)=>[where(0,u*tau,1-.999*t),C(0x533428)],true);
    if(sawn){
      const colors=[0x70381d,0xb16e39,0xebae60,0xd48f47,0xf4c476,0xda9954,0xeaac65,0xbc753e,0xebaa60,0xffca76,0xc48348];
      const radii=[.001,.13,.31,.36,.52,.56,.75,.80,.865,.925,1];
      const top=pts[segments],dir=ff.tangents[segments];
      function face(a,f){
        const b=where(segments,a,f);
        return b.addScaledVector(dir,(f>.92 ? .006: -.036*(1-f))*(kind==='stub' ? .49:1))
          .addScaledVector(ff.normals[segments],.009*(1-f));
      }
      wood.wrap(sides,10,(u,t,i,j)=>{
        const a=u*tau,f=radii[j];
        const p=j===10?where(segments,a):face(a,f);
        return [p,C(colors[j]).multiplyScalar(.97+.09*sin(a*4)),.5+f*cos(a)*.5,.5+f*sin(a)*.5];
      },true);
      for(const index of [2,8,14,21]) {
        if(index>=sides)continue;
        const a=tau*index/sides;
        wood.grid(1,3,(u,t)=>{
          const f=.91-.52*t;
          const p=face(a+(u-.5)*.088*(1-t)+.09*sin(t*6),f).addScaledVector(dir,.003);
          return [p,C(0x673b25)];
        });
      }
    }else {
      bark.wrap(sides,1,(u,t)=>[where(segments,u*tau,1-.999*t),C(0x3b2d25)]);
      if(kind==='root') arches.push({curve,where,segments});
    }
    return {curve,where,segments};
  }
  limb([[.033,.49,-.019,.032],[.043,.565,-.01,.166],[0,.715,.001,.214],
    [-.097,.901,.013,.162],[-.133,1.064,.008,.154],[-.111,1.234,.008,.167]],23,28,'trunk');
  limb([[-.1,.881,.02,.078],[-.195,.973,.089,.079],[-.283,1.03,.151,.065]],8,16,'stub');
  limb([[-.052,.909,.012,.124],[-.252,.768,.07,.114],[-.5,.634,.221,.088],
    [-.603,.454,.282,.072],[-.632,.226,.271,.059],[-.701,0,.305,.071]],24,16);
  limb([[-.569,.513,.267,.067],[-.758,.365,.315,.059],
    [-.865,.198,.331,.042],[-.91,0,.303,.053]],16,12);
  limb([[-.094,1.048,.017,.105],[.074,.91,.042,.108],[.401,.772,.068,.098],
    [.602,.528,.199,.082],[.706,.258,.234,.075],[.797,0,.179,.082]],25,16);
  limb([[.546,.613,.155,.064],[.503,.453,.38,.064],[.529,.286,.528,.05],
    [.624,0,.603,.061]],16,12);
  limb([[-.074,.926,.067,.07],[-.019,.78,.182,.091],[.066,.638,.28,.087],[.043,.434,.452,.066],
    [-.054,.227,.552,.05],[-.061,0,.706,.072]],20,14);
  limb([[.028,.415,.444,.027],[.041,.322,.509,.045],[.11,.203,.596,.041],[.131,.091,.68,.029],[.11,0,.74,.034]],11,10);
  limb([[-.067,.874,-.044,.133],[-.376,.685,-.187,.11],[-.661,.512,-.337,.085],
    [-.776,.267,-.436,.064],[-.875,0,-.477,.071]],22,14);
  limb([[-.24,.766,-.131,.082],[-.322,.564,-.327,.075],[-.277,.307,-.516,.047],
    [-.257,0,-.672,.062]],18,12);
  limb([[.007,.7,-.013,.103],[.188,.544,-.29,.089],[.219,.329,-.477,.062],
    [.174,0,-.612,.075]],18,14);
  limb([[-.023,.781,-.047,.12],[.362,.624,-.252,.097],[.621,.443,-.411,.075],
    [.842,.265,-.5,.062],[.881,0,-.599,.068]],22,14);
  limb([[.536,.524,-.374,.052],[.689,.407,-.296,.053],[.713,.247,-.18,.043],[.67,0,-.175,.044]],15,12);

  // Old root tips bear small clusters of acorn barnacles near the tide mark.
  function barnacle(pos,axis,r,seed){
    const x=axis.clone().cross(Y).normalize(),z=axis.clone().cross(x);
    const course=[[1,-.34,0x784838],[.96,.18,0x9f7653],[.72,.59,0xe0c198],
      [.52,.79,0xffedba],[.35,.72,0xc38453],[.28,.46,0x523627],[.003,.39,0x422920]];
    shells.wrap(8,course.length-1,(u,v,i,j)=>{
      const [w,h,c]=course[j],a=u*tau+seed;
      const p=pos.clone().addScaledVector(x,cos(a)*r*w).addScaledVector(z,sin(a)*r*w);
      p.addScaledVector(axis,r*(h+.08*sin(a*4+.8)));
      return [p,C(c).multiplyScalar(1+.14*cos(u*4*tau))];
    });
  }
  for(const [index,a,size,count] of [[0,1.9,.025,7],[1,.7,.015,2],[2,1.3,.027,5],[3,2.4,.017,1],
    [4,1.65,.021,4],[6,2,.019,2],[8,.4,.018,5],[9,.9,.021,3]]){
    const {curve,where,segments}=arches[index];
    const j=segments-Math.max(2,Math.round(segments*(.138+.041*sin(index*4))/curve.getLength()));
    const n=curve.getPointAt(j/segments);
    const aim=V(cos(a),0,sin(a)).normalize();
    let theta=0,best=-2;
    for(let i=0;i<32;i++){
      const q=where(j,tau*i/32).sub(n).normalize().dot(aim);
      if(q>best){best=q;theta=tau*i/32;}
    }
    const colony=[[0,0,1],[.64,0,.63],[-.32,-1,.81],[-.66,0,.48],[.19,1,.72],[.38,-1,.49],[-.76,1,.41]];
    for (const [delta,dj,s] of colony.slice(0,count)){
      const p=where(j+dj,theta+delta),ax=p.clone().sub(curve.getPointAt((j+dj)/segments)).normalize();
      barnacle(p.addScaledVector(ax,-.005),ax,size*s,index);
    }
  }

  // Thick waxy, paired leaves on a coppice shoot.
  function leaf(base,heading,rise,L,W,seed){
    const forward=V(cos(heading),rise,sin(heading)).normalize();
    const side=forward.clone().cross(Y).normalize();
    const tint=[0x588634,0x96b13a,0x477b36,0x86a735,0x679a39][seed%5];
    function blade(q,t){
      const bulge=.015+.985*Math.pow(max(0,sin(PI*t)),.72)*(.76+.48*t);
      const p=base.clone().addScaledVector(forward,t*L);
      p.addScaledVector(side,(q*W+L*.048*sin(4*t+seed))*bulge);
      p.y+=L*.19*sin(t*PI)+W*bulge*(.21*q*q+q*.46*cos(seed*2+t)-.14*Math.abs(q));
      return p;
    }
    leaves.grid(8,10,(u,t,i)=>{
      const p=blade(2*u-1,t);
      const c=C(0x284627).lerp(C(tint),clamp(t*2.6)).lerp(C(0xd3d94a),t**4*.5);
      c.multiplyScalar(i<4 ? .90:1.04);
      if(i===0||i===8)c.lerp(C(0xa6b744),.29);
      return [p,c];
    });
    leaves.grid(1,10,(u,t)=>{
      const p=blade((u-.5)*.076*(1-.65*t),t);p.y+=.001;
      return [p,C(0xc5c652).multiplyScalar(.9-.39*t)];
    });
  }
  function shoot(pts,count,phase,L){
    const twig=limb(pts,12,9,'twig');
    for(let i=0;i<count;i++){
      const t=.30+.69*i/(count-1),p=twig.curve.getPointAt(t);
      const heading=phase+PI*i+.39*i;
      leaf(p,heading,.07+t*t*.83,L*(1-.29*t+.09*cos(i*6.7)),L*.214,i+1);
    }
  }
  shoot([[-.061,.948,.036,.026],[.109,1.048,.078,.021],[.208,1.181,.139,.013],[.237,1.326,.116,.006]],7,.86,.29);
  shoot([[.101,1.043,.073,.016],[.229,1.092,.018,.011],[.341,1.159,-.025,.005]],5,2.49,.235);
  shoot([[-.443,.661,.197,.019],[-.483,.776,.267,.012],[-.574,.868,.278,.005]],5,1.07,.16);
  bark.build(root,'Mangrove bark | russet ridges and green tide line',.84,{map:barkMap()});
  wood.build(root,'Weathered cut | rippled heartwood',.8,{side:THREE.DoubleSide});
  leaves.build(root,'Waxy salt leaves | lime veins',.47,{side:THREE.DoubleSide});
  shells.build(root,'Barnacle colonies | warm shell',.73);
  return root;
}
