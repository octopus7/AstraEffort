import * as THREE from 'three';

// 벚나무  |  an open-grown spring cherry in full bloom.
// Metres, Y up. The centre of the root flare is the planting point.
export const view=[.44,.122,1];

const {cos,sin,PI,min,max,abs,sqrt}=Math,tau=2*PI;
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const tint=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);
const clip=t=>max(0,min(1,t));
const mix=(a,b,t)=>tint(a).lerp(tint(b),clip(t));

function randomSequence(seed) {
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

function paintedTexture(canvas,name) {
  const texture=new THREE.CanvasTexture(canvas);
  texture.name=name;
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

// Four different sprays. Open flowers have five heart-notched petals,
// a deep pink throat and small golden anthers. Buds are a stronger rose.
function flowerTexture() {
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=canvas.height=1024;
  const rnd=randomSequence(4891);
  function flower(x,y,r,tone,tilt) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(tau*rnd());
    ctx.scale(r,r*tilt);
    const palettes=[
      ['#ba375d','#dc6483','#f48fa1','#ffc5c8'],
      ['#c93b60','#e5758e','#ffbfcf','#ffded5'],
      ['#cb4866','#ff9bab','#ffd6d7','#fff1e5'],
      ['#ef7085','#ffb6c1','#ffe2df','#fff8ed']
    ];
    const palette=palettes[tone];
    for(let k=0;k<5;k++) {
      ctx.save();
      ctx.rotate(tau*k/5+.107*(rnd()-.5));
      ctx.scale(.92+.16*rnd(),.93+.12*rnd());
      const grad=ctx.createLinearGradient(0,0,0,-1);
      grad.addColorStop(0,palette[0]);
      grad.addColorStop(.28,palette[1]);
      grad.addColorStop(.68,palette[2]);
      grad.addColorStop(1,palette[3]);
      ctx.beginPath();
      ctx.moveTo(.02,.06);
      ctx.bezierCurveTo(-.24,-.09,-.56,-.47,-.456,-.795);
      ctx.bezierCurveTo(-.39,-1.01,-.167,-1.06,-.047,-.962);
      ctx.lineTo(.015,-.841);
      ctx.bezierCurveTo(.128,-1.03,.275,-1.01,.422,-.832);
      ctx.bezierCurveTo(.595,-.552,.274,-.131,.02,.06);
      ctx.fillStyle=grad;
      ctx.fill();
      ctx.strokeStyle='rgba(172,49,89,.22)';
      ctx.lineWidth=.023;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-.03,-.12);
      ctx.quadraticCurveTo(-.13,-.43,-.255,-.608);
      ctx.moveTo(.052,-.16);
      ctx.lineTo(.12,-.53);
      ctx.strokeStyle='rgba(197,67,103,.21)';
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle='#b83357';
    ctx.beginPath();ctx.arc(0,0,.142,0,tau);ctx.fill();
    for(let i=0;i<10;i++) {
      const a=tau*i/10,s=.16+.145*rnd(),x=s*cos(a),y=s*sin(a);
      ctx.strokeStyle='#ffd8ad';
      ctx.lineWidth=.019;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle='#ffc143';
      ctx.beginPath();ctx.arc(x,y,.039,0,tau);ctx.fill();
    }
    ctx.restore();
  }
  for(let k=0;k<4;k++) {
    ctx.save();
    ctx.translate((k%2)*512+256,Math.floor(k/2)*512+256);
    const sockets=[];
    for(let i=0;i<9;i++) {
      const angle=i*tau/9+rnd()*.35;
      const d=90+75*rnd(),x=cos(angle)*d,y=sin(angle)*d;
      if(k!==i%7) sockets.push([x,y,49+32*rnd(),rnd()<.45?0:1,.59+.31*rnd()]);
      ctx.beginPath();
      ctx.moveTo(0,0);ctx.quadraticCurveTo(x*.8,y*.25,x,y);ctx.strokeStyle='#8e4654';ctx.lineWidth=5;ctx.stroke();
      if(i%3===k%3) {
        ctx.save();
        ctx.translate(x,y);ctx.rotate(angle+.24);
        ctx.fillStyle='#cc4562';
        ctx.beginPath();ctx.ellipse(41,28,36,22,0,0,tau);ctx.fill();
        ctx.fillStyle='#fa93a3';
        ctx.beginPath();ctx.ellipse(55,20,20,11,0,0,tau);ctx.fill();
        ctx.restore();
      }
    }
    for(const args of sockets) flower(...args);
    for(let i=0;i<6;i++) {
      const angle=i*tau/6+rnd()*.31, d=91+25*rnd();
      flower(cos(angle)*d,sin(angle)*d,56+30*rnd(),rnd()<.5?1:2,.74+.24*rnd());
    }
    flower(11*rnd(),10*rnd(),72+25*rnd(),k%2===0?2:3,.9+.09*rnd());
    ctx.restore();
  }
  return paintedTexture(canvas,'Painted cherry flower umbels');
}

function barkTexture() {
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=512; canvas.height=768;
  const rnd=randomSequence(277);
  ctx.fillStyle='#d9c8c1';ctx.fillRect(0,0,512,768);
  for(let k=0;k<106;k++) {
    const x=rnd()*512,y=rnd()*768,w=4+rnd()*27,h=43+rnd()*191;
    ctx.fillStyle=k%3===0?'rgba(248,222,209,.21)':'rgba(93,74,83,.11)';
    ctx.beginPath();ctx.moveTo(x,y-h*.5);
    ctx.quadraticCurveTo(x+w*1.21,y,x+w*.5,y+h*.5);
    ctx.quadraticCurveTo(x-w*.24,y,x,y-h*.5);
    ctx.fill();
  }
  for(let i=0;i<191;i++) {
    const x=rnd()*512,y=rnd()*768,w=4+29*rnd(),h=1.3+3.2*rnd();
    for(const offset of [-512,0]) {
      ctx.save();
      ctx.translate(x+offset,y);ctx.rotate(.2*(rnd()-.5));
      ctx.fillStyle='rgba(75,48,60,.61)';
      ctx.beginPath();ctx.ellipse(0,0,w,h,0,0,tau);ctx.fill();
      ctx.fillStyle='rgba(253,231,207,.89)';
      ctx.beginPath();ctx.ellipse(w*.09,h*.84,.87*w,h*.87,0,0,tau);ctx.fill();
      ctx.restore();
    }
  }
  const tex=paintedTexture(canvas,'Cherry bark and silvery lenticels');
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  return tex;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='벚나무';
  const rnd=randomSequence(123201);
  const layers=[];
  function layer(name,mat) {
    const batch={p:[],c:[],n:[],uv:[],wind:[],faces:[],
      material:new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.84,metalness:0,...mat})};
    layers.push(batch);
    return batch;
  }
  const bark=layer('Reddish cherry bark',{map:barkTexture(),roughness:.79});
  const sprays=layer('Blush pink cherry blossom sprays',{map:flowerTexture(),alphaTest:.43,side:THREE.DoubleSide});
  const leaf=layer('Copper spring foliage',{side:THREE.DoubleSide});
  const petals=layer('Individual silk pink petals',{side:THREE.DoubleSide});
  function add(b,p,n,c,u,v,w) {
    b.p.push(p.x,max(0,p.y),p.z);
    b.c.push(c.r,c.g,c.b);
    b.n.push(n.x,n.y,n.z);
    b.uv.push(u,v);
    b.wind.push(clip(w)*clip(p.y/.48));
    return b.wind.length-1;
  }
  const weight=p=>clip(.015*p.y+.0231*p.y*p.y+.039*(p.x*p.x+p.z*p.z));
  function basis(n) {
    const a=vec(0,1,0);
    if(abs(n.y)>.86) a.set(0,0,1);
    const axis=a.cross(n).normalize();
    return [axis,n.clone().cross(axis).normalize()];
  }
  // Swept branch sections. The root flare and trunk have stronger ridges.
  function limb(points,sides=7,stride=2,kind=0) {
    const seed=rnd()*tau;
    const curve=new THREE.CatmullRomCurve3(points.map(a=>vec(a[0],a[1],a[2])),false,'catmullrom',.46);
    const steps=(points.length-1)*stride;
    const scales=new THREE.CatmullRomCurve3(points.map(a=>vec(a[3],0,0)),false,'catmullrom',.26);
    let n=basis(curve.getTangent(0))[0],last,prev=curve.getPoint(0),length=seed;
    for(let i=0;i<=steps;i++) {
      const t=i/steps,c=curve.getPoint(t),axis=curve.getTangent(t),r=max(.001,scales.getPoint(t).x);
      const binormal=axis.clone().cross(n).normalize();
      n=binormal.clone().cross(axis).normalize();
      length+=prev.distanceTo(c);
      const row=[];
      for(let k=0;k<=sides;k++) {
        const u=k/sides,a=tau*u+.24*t+.086*sin(t*5+seed);
        const f=sin(4*a+t+seed)*.079+cos(3*a-seed+6*t)*.072+sin(7*a+seed)*.084;
        const dir=n.clone().multiplyScalar(cos(a)).addScaledVector(binormal,sin(a));
        const p=c.clone().addScaledVector(dir,r*(1+f));
        if(kind===1&&i===0) p.y=0;
        const c1=mix(0x4b3446,0xac6750,.26+dir.y*.38+.21*sin(a+seed)+.25*t);
        const strength=(.9+.21*cos(4*a+seed)+.16*sin(7*a+9*t))*(.47+.53*clip(c.y));
        c1.multiplyScalar(strength);
        const w=weight(c)+(kind===2?.074*t*t:0);
        row.push(add(bark,p,dir,c1,u,length*.44,w));
      }
      if(last) for(let j=0;j<sides;j++) bark.faces.push(last[j],last[j+1],row[j+1],last[j],row[j+1],row[j]);
      if(i===0||i===steps) {
        const cap=add(bark,c,axis.clone().multiplyScalar(i?1:-1),tint(0x714134),.5,.5,weight(c)+(i&&kind===2?.074:0));
        for(let j=0;j<sides;j++) bark.faces.push(cap,row[j+(i?0:1)],row[j+(i?1:0)]);
      }
      last=row;prev=c;
    }
    return points;
  }
  const trunk=limb([[0,0,0,.432],[.028,.235,-.017,.351],[.131,.63,.014,.291],
    [.151,1.08,.061,.253],[.034,1.453,.072,.232],[-.146,1.794,.024,.225],
    [-.303,2.081,-.084,.207],[-.279,2.409,-.201,.163],[-.069,2.764,-.258,.135],
    [.251,3.138,-.214,.108],[.518,3.504,-.089,.08],[.539,3.88,-.12,.061],
    [.717,4.235,-.136,.038],[.674,4.557,-.221,.017]],14,2,1);
  for(let i=0;i<8;i++) {
    const a=tau*(i+.24*rnd())/8,s=.81+.36*rnd();
    const point=(d,y,r,k)=>[s*d*sin(a+k),y,s*d*cos(a+k),r*s];
    limb([point(.146,.428,.134,0),point(.28,.183,.158,.03),point(.483,.098,.115,.047),
      point(.694,.045,.073,.146),point(.895,.018,.032,.12),point(.977,.001,.005,.05)],7,1);
  }
  const right=limb([[.027,1.441,.055,.171],[.428,1.818,.213,.143],[.71,2.05,.29,.119],
    [1.163,2.22,.19,.105],[1.648,2.241,.141,.081],[2.037,2.421,.106,.066],
    [2.292,2.746,.046,.048],[2.65,2.886,-.082,.02]],9);
  const rightNear=limb([[1.135,2.217,.194,.086],[1.346,2.538,.539,.067],
    [1.399,2.719,.905,.046],[1.806,2.878,1.173,.023]]);
  const rightFar=limb([[1.635,2.24,.15,.065],[1.81,2.613,-.397,.048],
    [2.001,2.721,-.783,.039],[2.164,3.056,-1.051,.021]]);
  const high=limb([[1.138,2.216,.19,.087],[1.378,2.608,.041,.077],
    [1.411,2.951,-.06,.064],[1.338,3.401,-.197,.05],[1.581,3.725,-.013,.029]]);
  const left=limb([[-.282,2.004,-.078,.158],[-.705,2.259,.028,.138],
    [-1.179,2.325,.276,.117],[-1.485,2.535,.554,.082],[-2.048,2.605,.661,.06],
    [-2.23,2.808,.631,.049],[-2.497,2.935,.617,.025]],9);
  const leftNear=limb([[-1.17,2.322,.255,.084],[-1.33,2.513,.681,.057],
    [-1.257,2.597,.965,.042],[-1.098,2.626,1.486,.026]]);
  const leftUp=limb([[-2.04,2.601,.659,.063],[-2.284,2.836,.403,.05],
    [-2.349,3.068,.155,.037],[-2.323,3.407,-.26,.021]]);
  const leftFar=limb([[-.282,2.092,-.09,.102],[-.675,2.436,-.717,.078],
    [-1.216,2.606,-1.252,.058],[-1.522,2.976,-1.583,.025]]);
  const upper=limb([[-.265,2.37,-.195,.107],[-.565,2.808,-.188,.093],[-.684,3.07,-.155,.072],
    [-1.013,3.39,-.08,.056],[-1.304,3.801,.194,.028]]);
  const rear=limb([[-.079,2.758,-.255,.092],[.116,3.055,-.625,.079],
    [.32,3.219,-.982,.06],[.387,3.54,-1.5,.035]]);
  const front=limb([[.22,3.122,-.214,.079],[.102,3.357,.28,.058],[.211,3.48,.746,.045],[.422,3.684,.978,.03]]);

  // An umbel is folded away from its attachment. Its normal follows the
  // surrounding spray as well as the individual fold, keeping the crown soft.
  function card(center,direction,size,shade,weightAtBase) {
    const tile=Math.floor(4*rnd()),ox=(tile%2)*.5,oy=Math.floor(tile/2)*.5;
    const rot=tau*rnd(),n=direction.clone().normalize();
    const a=basis(n)[0].applyAxisAngle(n,rot);
    const b=n.clone().cross(a).normalize();
    const r=size*.5,depth=.12+.14*rnd();
    const centerIndex=add(sprays,center.clone().addScaledVector(n,depth*r),n,shade,ox+.25,oy+.25,weightAtBase);
    const row=[];
    for(let i=0;i<4;i++) {
      const u=i===0||i===3?-1:1,v=i<2?-1:1;
      const p=center.clone().addScaledVector(a,r*u).addScaledVector(b,r*v*(.9+.18*rnd()))
        .addScaledVector(n,(i%2===0?.16:-.16)*r);
      const normal=n.clone().addScaledVector(a,.23*u).addScaledVector(b,.23*v).normalize();
      row.push(add(sprays,p,normal,shade.clone().multiplyScalar(.88+.15*rnd()),ox+.25+u*.247,oy+.25+v*.247,weightAtBase+.1));
    }
    for(let k=0;k<4;k++) sprays.faces.push(centerIndex,row[k],row[(k+1)%4]);
  }
  // A few fully sculpted flowers break the edge of the larger sprays.
  function flower(p,n,r,w) {
    const [a,b]=basis(n),offset=tau*rnd();
    for(let i=0;i<5;i++) {
      const t=tau*i/5+offset;
      const out=a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t)),side=n.clone().cross(out);
      const at=(u,v,y,col)=>add(petals,p.clone().addScaledVector(out,v*r).addScaledVector(side,u*r).addScaledVector(n,r*y),
        n.clone().addScaledVector(side,u*.61).normalize(),tint(col),u+.5,v,w+.09*v);
      const stem=at(0,.038,0,0xb82c52),l=at(-.415,.56,.106,0xed829e),r1=at(.441,.56,.099,0xf897ac);
      const p0=at(-.272,.96,.26,0xffe6df),p1=at(.014,.813,.229,0xffb6c1),p2=at(.282,.963,.255,0xffe7de);
      petals.faces.push(stem,r1,l,l,r1,p1,l,p1,p0,p1,r1,p2);
    }
    const heart=add(petals,p.clone().addScaledVector(n,.14*r),n,tint(0xffe5a1),.5,.5,w);
    for(let k=0;k<6;k++) {
      const t=tau*k/6;
      add(petals,p.clone().addScaledVector(a,.148*r*cos(t)).addScaledVector(b,.148*r*sin(t)).addScaledVector(n,.075*r),
        n,tint(0xef8936),.5+.2*cos(t),.5+.2*sin(t),w);
      petals.faces.push(heart,heart+1+k,heart+1+(k+1)%6);
    }
  }
  function leaflet(p,dir,size,w) {
    const axis=dir.clone().normalize(),side=axis.clone().cross(vec(.2,1,.05)).normalize();
    const n=side.clone().cross(axis).normalize(),z=axis.z;
    let prev;
    for(let j=0;j<=3;j++) {
      const t=j/3,row=[];
      for(let s=-1;s<=1;s++) {
        const q=p.clone().addScaledVector(axis,t*size).addScaledVector(side,(sin(t*PI)*.23+.003)*s*size)
          .addScaledVector(n,size*(.16*sin(PI*t)-.07*abs(s)*sin(PI*t)-.083*t*t));
        const c=mix(z>.13?0x703f36:0x584539,z>.13?0xe29a54:0xacac5a,t);
        row.push(add(leaf,q,n.clone().addScaledVector(side,.46*s).normalize(),c.multiplyScalar(s===0?1.11:.82),s*.5+.5,t,w+.11*t));
      }
      if(prev) for(let i=0;i<2;i++) leaf.faces.push(prev[i],prev[i+1],row[i+1],prev[i],row[i+1],row[i]);
      prev=row;
    }
  }
  // Short flowering spurs leave the low, spreading arms in loose arches.
  function spur(p,end,droop,scale) {
    const axis=end.clone().sub(p),arc=p.clone().lerp(end,.54);
    arc.y+=droop;
    const middle=arc.clone().sub(p).multiplyScalar(.42).add(p);
    middle.x+=(rnd()-.5)*.08;
    limb([[p.x,p.y,p.z,.018*scale],[middle.x,middle.y,middle.z,.015*scale],
      [arc.x,arc.y,arc.z,.009*scale],[end.x,end.y,end.z,.003]],4,1,2);
    const side=vec(axis.z,.1,-axis.x).normalize();
    for(let j=0;j<8;j++) {
      const t=.1+.128*j;
      const at=t<.54?p.clone().lerp(arc,t/.54):arc.clone().lerp(end,(t-.54)/.46);
      const n=side.clone().multiplyScalar((j%2===0?1:-1)*(.4+rnd())).add(vec(rnd()-.5,rnd()*2-1,rnd()-.5)).normalize();
      const shade=mix(0x99567a,0xffd7cf,.34+t*.31+n.y*.24+.11*rnd());
      card(at.clone().addScaledVector(n,.048*scale),n,(.21+.087*rnd())*scale,shade,.69+.22*t);
    }
    const dir=axis.normalize().add(vec(.1,.28,.02)).normalize();
    const n=dir.clone().add(vec(.32,.17,1.03)).normalize();
    flower(end.clone().addScaledVector(n,.052*scale),n,.075*scale,.89);
    for(let j=0;j<2;j++) {
      leaflet(end,dir.clone().addScaledVector(side,j===0?-.9:.72),.17*scale,.86);
    }
  }
  function cloud(p,r) {
    const count=Math.round(47*r*r+4),angle=tau*rnd(),ca=cos(angle),sa=sin(angle);
    const tone=rnd(),wave=tau*rnd();
    for(let i=0;i<count;i++) {
      const y=1-2*(i+.5)/count,q=sqrt(1-y*y),a=2.399963*i+angle+.18*rnd();
      const x=sin(a)*q,z=cos(a)*q;
      const texture=.737+.34*rnd()+.139*cos(a*3+wave);
      const d=vec((.515+.123*tone)*x,(.152+.098*tone)*y,.422*z).multiplyScalar(r*texture);
      d.y+=.095*r*sin(a*2+wave)*q+.18*d.x-.14*d.z-.11*(x*x+z*z);
      const c=p.clone().add(vec(d.x*ca+d.z*sa,d.y,d.z*ca-d.x*sa));
      const dir=vec(x*ca+z*sa,y*1.73+.31,z*ca-x*sa);
      dir.normalize();
      const n=dir.clone().add(vec((rnd()-.5)*1.03,(rnd()-.5)*.81,(rnd()-.5)*1.05)).normalize();
      const col=mix(0x925578,0xffdbd0,.29+.32*y+.19*tone+.138*(p.y-3.9)+.19*rnd());
      const w=.55+.29*(p.y/5)+.078*rnd();
      card(c,n,(.311+.13*rnd())*(.76+.24*r),col,w);
      if(i===Math.floor(count*.56)) {
        const edge=c.clone().addScaledVector(n,.057);
        flower(edge,n,.065+.031*rnd(),w);
      }
    }
    if(rnd()<.74) {
      const fade=cos(angle)>.27?1:-1;
      const side=vec(ca*fade,-.31-.34*rnd(),-sa*fade).multiplyScalar(r*(.52+.287*rnd()));
      spur(p,p.clone().add(side),.087,.86+.23*rnd());
    }
  }
  function spray(branch,index,tips) {
    const knot=branch[index<0?branch.length+index:index];
    const start=vec(...knot.slice(0,3));
    for(const [x,y,z,r] of tips) {
      const p=vec(x,y,z),d=p.clone().sub(start);
      const length=d.length();
      const w=min(.036,.014+length*.015,knot[3]);
      const x0=start.x+d.x*.53+(rnd()-.5)*.167,z0=start.z+d.z*.55+(rnd()-.5)*.154;
      limb([[start.x,start.y,start.z,w],[x0,start.y+d.y*.29,z0,.68*w],[x,y,z,.005]],5,2,2);
      cloud(p,r);
    }
  }
  spray(trunk,-1,[[.76,4.941,-.173,1.15],[.196,4.765,.392,.97],[1.34,4.743,-.36,.95]]);
  spray(trunk,-3,[[.87,4.531,.678,.921],[.45,4.508,-.864,1.07],[-.18,4.585,-.503,.94]]);
  spray(right,-1,[[3.144,3.155,-.214,1.04],[2.729,3.279,.386,1.05],[3.108,2.896,.68,.73]]);
  spray(rightNear,-1,[[2.23,3.107,1.39,.95],[1.984,2.824,1.737,.72],[2.568,3.364,1.126,.82]]);
  spray(rightNear,-2,[[1.487,3.388,1.421,1.01],[1.269,3.051,1.95,.73]]);
  spray(rightFar,-1,[[2.479,3.453,-1.378,1.079],[2.968,3.08,-.944,.794],[1.884,3.48,-1.679,.96]]);
  spray(high,-1,[[1.78,4.19,.28,1.056],[1.73,4.202,-.651,1.07],[2.226,3.883,.13,.946],[1.43,3.965,.95,.95]]);
  spray(high,-3,[[2.28,3.598,-.522,.857],[1.884,3.567,.712,.912]]);
  spray(left,-1,[[-2.88,3.24,.764,1.02],[-2.54,3.09,1.151,.8],[-3.04,3.06,.141,.79]]);
  spray(leftNear,-1,[[-1.366,2.968,1.916,.873],[-.811,3.108,2.196,.94],[-1.798,3.045,1.648,.82]]);
  spray(leftUp,-1,[[-2.924,3.618,-.383,.948],[-2.31,3.829,-.616,.996],[-2.079,3.677,.182,.955]]);
  spray(leftFar,-1,[[-1.927,3.251,-1.873,.928],[-1.384,3.425,-2.132,1.047],[-2.297,3.248,-1.279,.99]]);
  spray(upper,-1,[[-1.864,4.162,.495,.884],[-1.259,4.27,.729,.934],[-1.166,4.467,-.18,1.114],[-1.772,4.038,-.556,1.022]]);
  spray(upper,-2,[[-.61,4.587,.119,.923],[-.708,3.99,-.961,.91],[-1.372,3.634,1.155,.863]]);
  spray(rear,-1,[[.626,3.886,-1.921,1.1],[1.175,3.531,-2.295,.945],[.18,3.687,-2.466,.96],[-.585,3.542,-2.161,.919],[-.461,4.024,-1.588,1.05]]);
  spray(rear,-2,[[1.155,4.225,-1.405,1.023],[.164,4.403,-1.607,.916]]);
  spray(front,-1,[[.64,4.067,1.566,1.063],[.181,3.755,1.815,1.04],[-.414,3.865,1.384,.91]]);
  spray(front,-2,[[-.387,3.456,1.47,.801],[.727,3.37,1.962,.84]]);
  const shoot=(branch,i,x,y,z,bow=.133,size=1)=>spur(vec(...branch[i].slice(0,3)),vec(x,y,z),bow,size);
  shoot(right,4,2.17,2.373,.846,.087,.935);
  shoot(right,6,3.167,2.586,.197,.186);
  shoot(right,3,.991,2.57,.918,-.12,.866);
  shoot(rightFar,2,2.916,2.956,-.877,.164);
  shoot(left,4,-2.724,2.49,.792,.151);
  shoot(left,3,-1.726,2.526,1.273,.164);
  shoot(leftNear,2,-.618,2.601,1.38,.168,.891);
  shoot(upper,2,-.885,3.215,.679,.163);
  shoot(leftUp,3,-2.997,3.716,-.619,.079);
  shoot(leftFar,2,-1.861,2.793,-1.497,.108,.852);
  shoot(rear,3,.96,3.483,-2.333,.166);
  shoot(high,3,2.112,3.636,.084,.174);
  // Older wood can carry a handful of flower buds directly on short spurs.
  function spurScar(c,axis,r) {
    const [a,b]=basis(axis);
    const profile=[[1,0,0x4b3340],[.86,.32,0xb97c62],[.66,.42,0x9c6451],
      [.46,.23,0x482933],[.1,.2,0x724736]];
    let last;
    for(const [s,h,col] of profile) {
      const row=[];
      for(let i=0;i<10;i++) {
        const angle=tau*i/10,dir=a.clone().multiplyScalar(cos(angle)).addScaledVector(b,sin(angle));
        const normal=axis.clone().addScaledVector(dir,(s-.52)*3.3).normalize();
        const p=c.clone().addScaledVector(dir,r*s*(1+.077*sin(3*angle))).addScaledVector(axis,r*h);
        row.push(add(bark,p,normal,tint(col),.5+s*.2*sin(angle),.5+s*.2*cos(angle),weight(c)));
      }
      if(last) for(let i=0;i<10;i++) {
        const j=(i+1)%10;
        bark.faces.push(last[i],last[j],row[j],last[i],row[j],row[i]);
      }
      last=row;
    }
    for(let k=1;k<9;k++) bark.faces.push(last[0],last[k],last[k+1]);
  }
  spurScar(vec(.214,1.18,.272),vec(.41,.32,.86).normalize(),.078);
  spurScar(vec(-.284,1.863,-.186),vec(-.41,.32,-.86).normalize(),.072);
  const budShoot=limb([[-.13,1.859,.064,.041],[-.294,1.902,.26,.029],
    [-.426,1.945,.328,.016],[-.462,2.049,.419,.008]],6,2,2);
  const bud=vec(...budShoot[3].slice(0,3));
  card(bud,vec(.54,.12,.76),.278,tint(0xffdfde),.35);
  flower(bud.clone().add(vec(.04,.017,.042)),vec(.46,.21,.83).normalize(),.062,.36);
  leaflet(bud,vec(-1,.18,.4),.134,.36);
  leaflet(bud,vec(-.57,.86,.13),.122,.36);
  for(const batch of layers) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(batch.p,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(batch.n,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(batch.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
    geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(batch.wind,1));
    geo.setIndex(batch.faces);
    root.add(new THREE.Mesh(geo,batch.material));
  }
  return root;
}
