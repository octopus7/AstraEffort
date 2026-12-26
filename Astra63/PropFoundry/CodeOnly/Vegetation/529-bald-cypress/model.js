import * as THREE from 'three';

// 낙우송과 기근 · Taxodium distichum at the autumn colour change.
// Metres. Centre the waterline or wet soil at the collar, Y = 0.
export const view=[.36,.208,1];
const {PI,sin,cos,abs,pow,exp,sqrt,min,max}=Math;
const tau=PI*2;
const V=(...args)=>new THREE.Vector3(...args), C=hex=>new THREE.Color(hex);
const up=V(0,1,0),out=a=>V(cos(a),0,sin(a));
const clamp=v=>min(1,max(0,v));
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

function atlas(width,height,paint) {
  const cv=document.createElement('canvas'); cv.width=width; cv.height=height;
  paint(cv.getContext('2d'),width,height);
  const map=new THREE.CanvasTexture(cv);
  map.anisotropy=4; map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}
function barkAtlas() {
  const random=rng(9183);
  return atlas(512,1024,(c,w,h)=>{
    c.fillStyle='#e5dace'; c.fillRect(0,0,w,h);
    for(let i=0;i<162;i++) {
      const x=random()*w,y=random()*h,length=70+random()**2*426;
      const thick=1.1+pow(random(),3)*9;
      const phase=tau*random(),left=random()>.5;
      for(const sx of [-w,0,w]) for(const sy of [0,-h]) {
        if(sx+x<-22||sx+x>w+22||sy+y+length<0) continue;
        const p=new Path2D();
        const mid=t=>x+sx+sin(t*4+phase)*4+sin(t*7+phase)*2+sin(t*13+phase)*1.2;
        for(let n=0;n<=12;n++) {
          const t=n/12;
          p.lineTo(mid(t),y+t*length+sy);
        }
        for(let n=12;n>=0;n--) {
          const t=n/12;
          p.lineTo(mid(t)+thick*sin(PI*t)*(left?1:-1),y+t*length+sy);
        }
        p.closePath(); c.fillStyle=i%3?'#51332380':'#fff1bbc0';c.fill(p);
        c.strokeStyle='#fff2d23d'; c.lineWidth=1.05;c.stroke(p);
      }
    }
  });
}

// Four hand-shaped deciduous sprays. Narrow alternate leaves grow in two ranks
// from each lateral twig. The lateral twigs themselves alternate on the shoot.
function sprays() {
  const random=rng(501976);
  return atlas(1280,1280,(c,w)=>{
    const tile=w/2;
    function pinna(x,y,angle,len,width,curve,tone) {
      c.save(); c.translate(x,y); c.rotate(angle);
      const spine=t=>len*curve*t*t;
      const n=11+Math.floor(random()*4);
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(len*.5,0,len,spine(1));
      c.lineWidth=6; c.strokeStyle='#bb956c'; c.stroke();
      for(const sign of [-1,1]) for(let j=0;j<n;j++) {
        const t=(j+(sign>0?.1:.565))/n;
        const r=width*(.25+.75*pow(max(0,sin(PI*(.05+t*.94))),.64))*(.83+.37*random());
        const dx=.66*r+len*(t*.102+.018);
        c.save(); c.translate(len*t,spine(t)); c.rotate(Math.atan2(2*curve*t,1)); c.scale(1,sign);
        const p=new Path2D();
        p.moveTo(-3,-2);
        p.quadraticCurveTo(-2,.49*r,dx,r);
        p.quadraticCurveTo(dx*.69,.34*r,10,-3); p.closePath();
        const b=round(158+tone+22*t+random()*46);
        c.fillStyle='rgb('+b+','+(b-6)+','+(b-19)+')';c.fill(p);
        c.restore();
      }
      c.restore();
    }
    function round(x) {return min(255,Math.round(x));}
    for(let q=0;q<4;q++) {
      c.save(); c.translate((q%2)*tile,(q>>1)*tile);
      c.beginPath();c.rect(3,3,tile-6,tile-6);c.clip();
      const bend=[.09,-.085,.037,-.04][q];
      const stemX=t=>320+bend*500*sin(PI*t);
      c.beginPath();c.moveTo(317,637);c.lineTo(325,637);
      for(let i=0;i<=20;i++) c.lineTo(stemX(i/20)+6*(1-i/20),637-i*27);
      for(let i=20;i>=0;i--) c.lineTo(stemX(i/20)-6*(1-i/20),637-i*27);
      c.fillStyle='#8e5739';c.fill();
      for(let j=0;j<6;j++) for(const sign of [-1,1]) {
        const t=(.34+j+(sign===1?.34:0))/6.9;
        const len=(214+random()*48)*(.58+.42*sin(PI*(t+.08)));
        const angle=.85+.42*(1-t)+.17*random();
        const a=-PI*.5+sign*angle;
        const x=stemX(t),y=637-t*540;
        pinna(x,y,a,len,23+random()*10,-sign*(.04+.19*random()),3+16*t);
        if(j%2===0) pinna(x,y+3,a-sign*.47,len*.61,24,-sign*.11,18+17*t);
      }
      for(let j=0;j<5;j++) {
        const t=.14+.147*j;
        pinna(stemX(t),637-t*540,-PI/2+(j%2?-.42:.47),159,32,(j%2?.06:-.06),29);
      }
      pinna(stemX(.76),637-.76*540,-PI/2,185,31,-.037,36);
      c.restore();
    }
  });
}

function batch(group,name,map,leaves=false) {
  const xyz=[],tint=[],uv=[],index=[],wind=[];
  function vertex(p,c,u,v,w=0) {
    xyz.push(p.x,p.y,p.z); tint.push(c.r,c.g,c.b); uv.push(u,v); wind.push(clamp(w));
    return wind.length-1;
  }
  function quad(a,b,c,d) {index.push(a,b,c,a,c,d);}
  function close() {
    const geometry=new THREE.BufferGeometry();
    for(const [key,list,n] of [['position',xyz,3],['color',tint,3],['uv',uv,2],['windWeight',wind,1]]) {
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(list,n));
    }
    geometry.setIndex(index);geometry.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,map,vertexColors:true,roughness:leaves?.77:.91,
      side:THREE.DoubleSide,alphaTest:leaves?.34:0});
    const o=new THREE.Mesh(geometry,mat);o.name=name;group.add(o);
  }
  return {vertex,quad,index,close};
}

export function createProp() {
  const root=new THREE.Group();root.name='낙우송과 기근';
  const random=rng(529);
  const bark=batch(root,'Cypress · fluted bark, water stain and lichen',barkAtlas());
  const canopy=batch(root,'Cypress · flat copper sprays and amber leaf tips',sprays(),true);
  const axis=y=>V(-.21*sin(y*.96)+.032*y,y,.114*sin(y*1.21));
  const wind=y=>.14*pow(clamp((y-2.2)/8.8),2);
  const flutes=[-.38,.57,1.36,2.16,2.87,3.64,4.41,5.2];

  // A cambium ring loft. Bark grooves follow the curve of the trunk or limb.
  function loft(n,rows,fn,repeats=1,vertical=1) {
    let base,prev;
    const shift=random();
    for(let j=0;j<=rows;j++) {
      const row=[];
      for(let i=0;i<=n;i++) {
        const a=tau*i/n,t=j/rows,[p,col,weight=0]=fn(a,t,i,j);
        row.push(bark.vertex(p,col,shift+i/n*repeats,t*vertical,weight));
      }
      if(j===0) base=row;
      if(prev) for(let i=0;i<n;i++) bark.quad(prev[i],row[i],row[i+1],prev[i+1]);
      prev=row;
    }
    for(let i=1;i<n-1;i++) {
      bark.index.push(base[0],base[i],base[i+1]);
      bark.index.push(prev[0],prev[i+1],prev[i]);
    }
  }
  function timber(h,phase,grain) {
    const cold=C('#4d4335').lerp(C('#8b6648'),clamp(h/1.03));
    const warm=cold.lerp(C('#88553d'),clamp((h-.75)/2.3));
    const moss=max(0,.51+.34*sin(phase*9+.5*h)+.23*cos(phase*14-1.3*h));
    warm.lerp(C('#597939'),.84*moss*clamp(1.32-h*.76));
    return warm.multiplyScalar((.58+.42*clamp(h*3.1))*(.94+grain*.38));
  }
  const levels=[
    [0,.89],[.17,.84],[.54,.77],[1.03,.67],[1.62,.58],[2.24,.53],
    [3.14,.493],[3.79,.431],[4.57,.38],[5.46,.33],[6.32,.289],[7.18,.252],
    [8.04,.201],[8.79,.151],[9.65,.112],[10.36,.072],[11.05,.019]
  ];
  loft(40,levels.length-1,(a,t,i,j)=>{
    const [height,r]=levels[j],p=axis(height);
    const phase=a+.031*height+.04*sin(height*2+a*2);
    let lobe=0;
    for(const f of flutes) lobe+=pow((1+cos(phase-f))*.5,107);
    const groove=.57*sin(17*a+.4*height)+.43*cos(10*a+height*.25);
    const radius=r*(1+.072*groove+.033*sin(3*a+height))+.49*lobe*exp(-height*.88);
    p.addScaledVector(out(phase),radius);
    return [p,timber(height,phase,groove).multiplyScalar(.88+.19*lobe),wind(height)];
  },4,3.2);

  // Raised roots run into the knees instead of leaving isolated pegs at ground level.
  function rootRidge(a,length,curve,height) {
    let last;
    const path=t=>{
      const d=.48+(length-.48)*t;
      return out(a).multiplyScalar(d).addScaledVector(out(a+PI/2),curve*t*t+.065*sin(t*PI*2));
    };
    for(let j=0;j<=8;j++) {
      const t=j/8;
      const row=[];
      const peak=.065+height*pow(1-t,3.7)+.15*(1-t)+.079*sin(PI*t*1.25)**2;
      for(let i=0;i<=7;i++) {
        const k=i*PI/7,p=path(t);
        p.addScaledVector(out(a+PI/2),cos(k)*(.105+.254*(1-t)**2));
        p.y=peak*pow(max(0,sin(k)),1.35);
        const color=timber(p.y,a+.26*cos(k),.9*sin(k)-.3);
        row.push(bark.vertex(p,color,i/7,1.47*t));
      }
      if(last) for(let i=0;i<7;i++) bark.quad(last[i],row[i],row[i+1],last[i+1]);
      last=row;
    }
    for(let k=1;k<7;k++) bark.index.push(last[0],last[k],last[k+1]);
    return path;
  }
  function knee(base,h,r,a) {
    const phase=tau*random(),lean=out(a+.24).multiplyScalar(.11*h);
    const rings=[[0,1.16],[.15,1.04],[.37,.86],[.62,.77],[.82,.65],[.965,.4],[1,.135]];
    loft(10,6,(angle,t,i,j)=>{
      const [f,scale]=rings[j],p=base.clone().addScaledVector(lean,sin(f*PI*.8));
      const groove=.59*cos(5*angle+phase)+.49*sin(3*angle+f*1.9);
      p.addScaledVector(out(angle+.23*f),r*scale*(1+.15*groove+.09*sin(phase+angle)));
      p.addScaledVector(out(a+1.1),r*(.28*sin(f*6)+.16*f));
      p.y=h*f+r*.11*sin(angle+phase)*f;
      const tint=timber(p.y,angle+phase,groove).lerp(C('#b38758'),.4*f**3);
      return [p,tint];
    },1,1.4);
  }
  const roots=[
    [2.78,.32,2.02,[[.69,1.23,.238],[.91,.52,.187]]],
    [2.12,-.33,2.32,[[.85,.82,.227]]],
    [2.45,.25,1.94,[[.73,.57,.15],[.976,.42,.19]]],
    [2.04,.28,2.31,[[.94,.77,.22]]],
    [2.88,.17,2.58,[[.58,.46,.222],[.794,1.45,.258],[1,.79,.164]]],
    [2.21,-.41,1.95,[[.91,.87,.216]]],
    [2.07,-.24,1.88,[[.8,.58,.175]]],
    [2.64,.33,2.41,[[.79,.83,.2],[.97,.42,.142]]]
  ];
  for(let i=0;i<roots.length;i++) {
    const [len,offset,h,cluster]=roots[i],a=flutes[i];
    const path=rootRidge(a,len,offset,h);
    for(const [u,height,r] of cluster) knee(path(u),height,r,a);
  }

  function branch(points,r0,r1,segments,n,w0,w1) {
    const path=new THREE.CatmullRomCurve3(points);
    const dirs=[];
    for(let j=0;j<=segments;j++) {
      const t=j/segments,aim=path.getTangent(t),p=path.getPoint(t);
      const x=aim.clone().cross(up).normalize();
      const z=x.clone().cross(aim);
      dirs.push([p,x,z]);
    }
    loft(n,segments,(a,t,i,j)=>{
      const [p,x,z]=dirs[j];
      const r=(r0*(1-t)**1.27+r1*t)*(1+.062*sin(3*a+2*t));
      const q=p.clone().addScaledVector(x,r*cos(a)).addScaledVector(z,r*sin(a));
      const col=C('#855238').lerp(C('#ac7243'),t*.65).multiplyScalar(.87+.13*sin(3*a)+.18*sin(a));
      return [q,col,w0+(w1-w0)*t*t];
    },1,1.6);
    return path;
  }
  // Curved spray surfaces are staggered around each secondary shoot.
  const colours=['#b64412','#e26816','#e9a123','#de7516','#cb4213','#ec5511','#bf8420'];
  function spray(p,a,slope,len,width,roll,shade,weight,hue) {
    const f=out(a),side=out(a+PI/2);
    const drift=.38*(random()-.5),bend=.44+random()*.46;
    const id=Math.floor(random()*4);
    const tint=C(colours[hue%colours.length]);
    const base=tint.clone().lerp(C('#6c361b'),.41);
    const tip=tint.clone().lerp(C('#ffb634'),.32);
    let last;
    for(let j=0;j<=3;j++) {
      const t=j/3,row=[];
      const cent=p.clone().addScaledVector(f,len*t)
        .addScaledVector(side,len*drift*t*t).addScaledVector(up,len*(t*slope-bend*t*t));
      for(let m=-1;m<=1;m++) {
        const x=width*m*(.36+.14*sin(t*PI));
        const pos=cent.clone().addScaledVector(side,x*cos(roll));
        pos.y+=x*sin(roll)-width*abs(m)*(.08+.11*t);
        const color=base.clone().lerp(tip,t).multiplyScalar(shade*(1-.11*abs(m)));
        row.push(canopy.vertex(pos,color,(id%2+.004+(m+1)*.496)*.5,
          1-((id>>1)+.996-.992*t)*.5,weight+(1-weight)*t*(.87+.13*abs(m))));
      }
      if(last) for(let i=0;i<2;i++) canopy.quad(last[i],last[i+1],row[i+1],row[i]);
      last=row;
    }
  }
  function fan(path,a,size,w0,w1,hue,exposure) {
    const phase=random()*tau;
    for(let i=0;i<6;i++) {
      const t=.31+.136*i;
      const sign=i%2?1:-1;
      const turn=i===5?.06:sign*(.69+random()*.63);
      const slope=.27+random()*.58+(i===5?.21:0);
      const len=size*(.89+random()*.42);
      const shade=exposure*(.8+.27*t+.12*cos(phase+2*i));
      spray(path.getPoint(t),a+turn,slope,len,len*(.87+.18*random()),
        sign*(.29+.74*random()),shade,w0+(w1-w0)*t*t,random()<.23?hue+1:hue);
    }
  }
  // The lower tiers have wide, swept elbows and an open space around the trunk.
  // Above the forks, branch angles steepen towards a softly rounded leader.
  const tiers=[
    [3.43,2.79,3.13,1.27,0],[3.83,-.26,3.04,1.31,1],[4.07,4.42,2.96,1.83,6],
    [4.48,1.16,2.47,1.61,0],[4.71,3.76,3.56,1.88,1],[5.13,.1,3.48,2.09,2],
    [5.45,2.04,2.54,1.86,4],[5.88,5.22,3.03,2.19,4],[6.21,3.04,3.26,2.21,3],
    [6.47,.93,2.82,2.32,5],[6.83,4.27,2.71,2.3,2],[7.14,-.34,2.16,2.56,3],
    [7.52,2.24,2.33,2.31,5],[7.84,5.74,1.76,2.42,4],[8.17,3.4,1.95,2.35,1],
    [8.56,1.03,1.41,2.21,1],[8.85,4.67,1.28,1.98,3],[9.21,2.46,.87,1.92,5],
    [9.4,-.34,.83,1.81,2]
  ];
  for(const [y,az,r,rise,hue] of tiers) {
    const a=az-.34;
    const D=out(a),L=out(a+PI/2),origin=axis(y);
    const kink=(random()-.5)*.31*r;
    const points=[[0,0,0],[.24,.36,.43],[.49,.47,1],[.79,.7,.17],[1,1,-.22]].map(
      ([x,h,k])=>origin.clone().addScaledVector(D,r*x).addScaledVector(L,k*kink).addScaledVector(up,rise*h));
    const w0=wind(y),w1=w0+.19;
    const b=branch(points,.05+.045*r,.019,6,7,w0,w1);
    const size=.87+.083*r;
    fan(b,a,size,w0,w1,hue,1);
    for(let j=0;j<4;j++) {
      const t=.36+j*.157;
      const p=b.getPoint(t),angle=a+(j%2?-1:1)*(.73+.35*random());
      const len=(.29*r+.22)*(.88+.25*random());
      const end=p.clone().addScaledVector(out(angle),len).addScaledVector(up,.53+.38*random());
      const mid=p.clone().lerp(end,.56).addScaledVector(out(a),-.1).addScaledVector(up,.12);
      const w=w0+(w1-w0)*t*t;
      const twig=branch([p,mid,end],.035+.017*r*(1-t),.009,3,4,w,w+.16);
      fan(twig,angle,size*(.91+.13*random()),w,w+.16,hue,.77+.21*t);
    }
  }
  for(let i=0;i<10;i++) {
    spray(axis(10.27+i*.085),i*2.4,1.04+random()*.45,.84,.81,.56*sin(i),1,wind(11),i%2?3:2);
  }
  bark.close();canopy.close();
  return root;
}
