import * as THREE from 'three';

// 반얀나무 • a mature Indian banyan. Coordinates are metres. The origin
// is the original tree at the soil line, between the younger prop trunks.
export const view=[.414,.208,1];

function glaze(name,w,h,pixels) {
  const map=new THREE.DataTexture(pixels,w,h);
  map.name=name;
  map.generateMipmaps=true;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.wrapS=THREE.RepeatWrapping;
  map.needsUpdate=true;
  return map;
}

// Small leaf groups inside the crown are painted from the bottom up.
// The larger outer shoots are individual folded blades in the mesh.
function leafGlaze() {
  const w=512,h=256,pigment=new Uint8Array(w*h*4);
  const {min,max,sin,cos,sqrt,PI,abs,floor,exp}=Math;
  let state=284655;
  function roll() {
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  for(let i=0;i<w*h;i++) {
    const k=4*i;
    pigment[k]=129;pigment[k+1]=151;pigment[k+2]=163;pigment[k+3]=255;
  }
  function dab(x,y,a,length,light,shade) {
    const dx=sin(a),dy=-cos(a),b=length*(.249+.145*roll());
    const qx=x+dx*length*.5,qy=y+dy*length*.5;
    const half=length*.67;
    for(let j=max(0,floor(qy-half));j<=min(h-1,qy+half);j++) {
      for(let i=floor(qx-half);i<=qx+half;i++) {
        const u=(dx*(i-x)+dy*(j-y))/length;
        if(u<=0||u>=1)continue;
        const v=((j-y)*dx-(i-x)*dy)/b;
        const t=2.14*sqrt(u*(1-u))*(1-.16*u);
        if(abs(v)>t)continue;
        const mix=min(1,(t-abs(v))*7)*min(1,u*9)*(shade?.47:.89);
        const value=shade?66:light*(.79+.195*u+.11*(v>0?1:0)+.085*exp(-45*v*v));
        const k=(j*w+(i+w)%w)*4;
        pigment[k]=min(255,pigment[k]*(1-mix)+mix*(value*1.09-15));
        pigment[k+1]=min(255,pigment[k+1]*(1-mix)+value*mix);
        pigment[k+2]=min(255,pigment[k+2]*(1-mix)+mix*(value*.78+39));
      }
    }
  }
  for(let j=0;j<15;j++)for(let i=0;i<18;i++) {
    const x=(i+roll())*w/18,y=j*20+roll()*17;
    const angle=(roll()-.5)*2.06,sz=15+roll()*14;
    const bright=167+roll()*67+17*cos(i*.89+j*.26);
    const cluster=[];
    for(let k=0;k<7;k++)cluster.push([angle+(k-3)*.47+roll()*.25,
      sz*(.73+.48*roll()),bright+27*roll()]);
    for(const [a,s,l] of cluster)dab(x,y-3,a,s*1.02,l,true);
    for(const [a,s,l] of cluster)dab(x,y,a,s,l,false);
  }
  return glaze('Ficus • overlapping flushes',w,h,pigment);
}
function barkGlaze() {
  const w=192,h=256,pigment=new Uint8Array(w*h*4);
  const {sin,cos,min,pow}=Math;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
    const a=i*2*Math.PI/w,t=j/h;
    const f=a+.062*sin(a*4+t*6.2)+.032*sin(a*7-7*t)+.014*cos(3*a+21*t);
    const r=cos(f*13+.46*sin(t*17))+sin(f*6+.66*cos(t*9));
    const val=209+18*r+10*cos(f*35+2*t)-56*pow(.5+.5*cos(f*19+t*2.9),13);
    const k=4*(j*w+i);
    pigment[k]=min(255,val+2);
    pigment[k+1]=min(255,val);
    pigment[k+2]=min(255,val+4);
    pigment[k+3]=255;
  }
  return glaze('Banyan • flowing bark grain',w,h,pigment);
}

export function createProp() {
  const root=new THREE.Group();
  root.name='반얀나무';
  const PI=Math.PI,tau=2*PI,{sin,cos,min,max,abs,pow}=Math;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const vector=p=>V(p[0],p[1],p[2]);
  const C=c=>new THREE.Color(c);
  const clamp=t=>min(1,max(0,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const cross=(a,b)=>a.clone().cross(b).normalize();
  const move=(p,v,k)=>p.clone().addScaledVector(v,k);
  const up=V(0,1,0);
  let seed=546023;
  function rnd(a=0,b=1) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return mix(a,b,seed/4294967296);
  }
  function batch(name,roughness,double=false,map=null) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true,
      side:double?THREE.DoubleSide:THREE.FrontSide});
    const points=[],uv=[],rgb=[],wind=[],indices=[],seams=[];
    return {
      vertex(p,c,u,v,w) {
        points.push(p.x,p.y,p.z);
        uv.push(u,v);rgb.push(c.r,c.g,c.b);wind.push(clamp(w));
        return wind.length-1;
      },
      tri(a,b,c){indices.push(a,b,c)},
      quad(a,b,c,d){indices.push(a,b,c,a,c,d)},
      close(row) {
        const k=row[0],a=points.length/3;
        points.push(points[3*k],points[3*k+1],points[3*k+2]);
        rgb.push(rgb[3*k],rgb[3*k+1],rgb[3*k+2]);
        uv.push(uv[k*2]+1,uv[k*2+1]);wind.push(wind[k]);
        row.push(a);seams.push([k,a]);
      },
      finish() {
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        g.setAttribute('windWeight',new THREE.Float32BufferAttribute(wind,1));
        g.setIndex(indices);g.computeVertexNormals();
        const normals=g.getAttribute('normal');
        for(const [a,b] of seams) {
          const d=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize();
          normals.setXYZ(a,d.x,d.y,d.z);normals.setXYZ(b,d.x,d.y,d.z);
        }
        const o=new THREE.Mesh(g,mat);o.name=name;root.add(o);
      }
    };
  }
  const wood=batch('Banyan • fluted grey ochre bark',.93,false,barkGlaze());
  const silk=batch('Banyan • young copper aerial roots',.84);
  const canopy=batch('Ficus • shaded evergreen crown',.88,false,leafGlaze());
  const leaves=batch('Ficus • waxed leaves and new flush',.68,true);
  function join(b,prev,row) {
    for(let i=0;i<row.length-1;i++) {
      const k=i+1;
      b.quad(prev[i],prev[k],row[k],row[i]);
    }
  }
  const barkA=C(0x493336), barkB=C(0xcba271),lichen=C(0x74803c);
  const youngA=C(0x74402c),youngB=C(0xd08a53);

  // Parallel-transport a fluted section along each bough or root. The
  // fourth coordinate is the local radius. Contact with soil flattens it.
  function limb(control,n,steps,windA=0,windB=.05,mode='wood') {
    const hanging=mode==='hanging', foot=mode==='foot',prop=mode==='prop';
    const b=hanging?silk:wood;
    const curve=new THREE.CatmullRomCurve3(control.map(vector));
    const phase=rnd(0,tau),light=rnd(.84,1.13);
    const start=curve.getTangent(0);
    let normal=cross(start,abs(start.z)>.83?V(1,0,0):V(0,0,1));
    let prev;
    for(let j=0;j<=steps;j++) {
      const t=j/steps,p=curve.getPoint(t);
      const q=t*(control.length-1);
      const k=min(control.length-2,Math.floor(q));
      const r=mix(control[k][3],control[k+1][3],q-k);
      const tangent=curve.getTangent(t);
      normal.addScaledVector(tangent,-normal.dot(tangent)).normalize();
      const side=cross(tangent,normal), row=[];
      const shoulder=mode==='wood'?(.8+.2*clamp(t*4)):1;
      const shade=(.58+.42*clamp(p.y*.49))*(.98-.29*clamp((p.y-5)*.36))*shoulder;
      const wobble=phase+.49*sin(t*3.1+phase)+t*.54;
      const w=mode==='trunk'||prop?windB*t*t:mix(windA,windB,pow(t,1.47));
      for(let i=0;i<n;i++) {
        const a=tau*i/n;
        const d=normal.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a));
        const rib=sin(3*a+wobble)+.67*sin(5*a+phase-t*.91)+.34*cos(8*a+t*1.8);
        const pt=move(p,d,r*(1+rib*(prop||mode==='trunk'?.098:.059)));
        if(j===0&&p.y===0)pt.y=0;
        pt.y=max(0,pt.y);
        const warm=.42+.207*rib+.29*d.y+.084*sin(p.y*3.5+phase)
          +(mode==='wood'?.12*clamp(5.48-p.y):0);
        const hue=hanging?youngA.clone().lerp(youngB,clamp(warm+.13)):
          barkA.clone().lerp(barkB,clamp(warm));
        if(!hanging) {
          const moss=clamp(d.y*.66)*(foot?.84:.49)*(.71+.29*sin(p.x*2.1+p.z*.97));
          hue.lerp(lichen,moss);
        }
        hue.multiplyScalar(shade*light*(.95+.148*sin(5*a+phase+.9*t)));
        row.push(b.vertex(pt,hue,i/n,t,pt.y<.05?0:w));
      }
      b.close(row);
      if(prev)join(b,prev,row);
      if(j===0&&(p.y===0||mode==='wood')) {
        const ix=b.vertex(p,barkA,0,0,windA);
        for(let i=0;i<n;i++)b.tri(ix,row[i+1],row[i]);
      }
      prev=row;
    }
    const ix=b.vertex(vector(control.at(-1)),hanging?youngB:barkB,.5,1,windB);
    for(let i=0;i<n;i++)b.tri(prev[i],prev[i+1],ix);
  }
  function fan(x,z,r,n) {
    const offset=rnd(0,tau);
    for(let i=0;i<n;i++) {
      const a=i*tau/n+offset+rnd(-.13,.13),bend=rnd(-.43,.43),s=rnd(.76,1.22);
      const len=rnd(1.96,2.99)*r;
      function at(u,h,w) {
        const angle=a+u*bend;
        return [x+len*u*cos(angle),h*r*s,z+len*u*sin(angle),w*r*s];
      }
      limb([at(.16,1.73,.16),at(.277,.87,.282),at(.44,.34,.317),
        at(.69,.123,.19),at(1,.027,.041)],6,5,0,0,'foot');
    }
  }
  limb([[0,0,0,1.32],[-.09,.74,.11,1.05],[-.13,1.81,.19,.89],[.19,2.89,.13,.86],
    [.24,3.94,-.06,1.02],[-.18,4.9,-.18,.91],[-.44,5.82,-.26,.65],
    [.19,7.22,-.16,.56],[.43,8.65,-.41,.4],[-.1,10.31,-.45,.19]],18,19,0,.18,'trunk');
  fan(0,0,1.17,9);
  // The fluting on an old trunk is made up of welded, formerly independent
  // prop roots. Leave small openings between the outer strands.
  for(let i=0;i<10;i++) {
    const a=i*tau/10+.13,off=rnd(-.62,.6),s=rnd(.76,1.26);
    const coords=[[0,1.2,.41],[.81,.95,.31],[1.87,.76,.23],[3.07,.72,.25],
      [4.17,.79,.36],[5.16,.51,.22],[5.71,.26,.16]];
    const r=coords.map(([y,radius,w],j)=>{
      const t=j/6,angle=a+t*off+.21*sin(t*5+a);
      const d=radius+(j===2?.19*cos(a*3):0);
      const xc=[0,-.09,-.13,.19,.19,-.2,-.42][j];
      return [xc+d*cos(angle),y,d*sin(angle)+.16*cos(t*2.75),w*s];
    });
    limb(r,7,9,0,.027,'prop');
  }

  const arms=[
    [[-.21,3.03,.19,.72],[-1.28,4.38,.36,.65],[-2.81,5.38,.11,.55],
      [-4.12,5.47,.04,.41],[-5.57,5.12,.57,.47],[-6.67,5.57,.87,.31],[-7.43,7.29,.37,.16]],
    [[.34,3.74,-.09,.73],[1.45,4.56,.06,.63],[2.62,4.83,.38,.52],
      [3.78,4.97,.41,.42],[4.74,5.41,.69,.39],[5.98,5.45,.56,.48],[7.05,5.81,.11,.29],[7.68,7.27,.04,.13]],
    [[-.25,3.8,.38,.58],[-.92,4.6,1.36,.47],[-1.78,5.48,2.36,.45],
      [-3.02,5.79,3.36,.37],[-4.29,5.71,3.67,.29],[-5.19,6.78,3.48,.14]],
    [[.23,3.26,.17,.49],[.66,4.43,.78,.55],[1.39,5.34,1.42,.46],[2.72,5.99,2.39,.41],
      [3.59,6.19,3.3,.34],[4.8,6.72,3.34,.19],[5.56,7.6,3.12,.12]],
    [[-.25,3.86,-.23,.63],[-1.41,4.72,-1.19,.53],[-2.54,5.24,-2.76,.41],
      [-4.11,5.61,-3.09,.38],[-5.78,6.9,-3.19,.22]],
    [[.19,4,-.41,.68],[1.44,4.96,-1.69,.51],[2.79,5.33,-3.48,.44],
      [3.18,6.63,-4.47,.27],[3.52,7.31,-5.14,.15]]
  ];
  for(const arm of arms)limb(arm,10,arm.length*2,.022,.19);
  const branches=[
    [[-3.85,5.34,.1,.35],[-4.24,6.16,-.37,.3],[-5.21,6.93,-.64,.22],[-5.59,8.41,-1.04,.14]],
    [[-6.12,5.24,.7,.31],[-6.49,5.58,1.72,.23],[-6.99,6.64,2.41,.14]],
    [[-4.46,5.69,3.63,.25],[-4.94,6.34,2.4,.18],[-4.88,7.59,1.72,.11]],
    [[-.26,5.75,-.16,.41],[-1.74,6.79,.04,.36],[-2.93,8.41,.54,.19],[-2.76,9.86,.46,.1]],
    [[-.92,4.6,1.36,.32],[-1.37,5.1,2.41,.325],[-1.98,5.81,3.11,.29],
      [-1.83,6.64,3.73,.22],[-1.08,8.41,4.26,.114]],
    [[1.47,5.41,1.47,.35],[1.02,6.38,2.62,.31],[1.76,7.95,4.27,.18]],
    [[3.62,4.97,.42,.31],[4.36,6.26,.26,.25],[5.32,7.22,-.42,.22],[5.99,8.39,-.4,.11]],
    [[5.94,5.51,.51,.31],[6.38,5.83,1.69,.26],[6.35,6.96,2.94,.13]],
    [[6.47,5.48,.29,.25],[7.11,5.96,-.52,.16],[7.94,6.7,-1.88,.1]],
    [[-.1,6.49,-.29,.39],[1.56,7.28,-1.07,.32],[2.51,9.39,-1.55,.12]],
    [[-2.57,5.26,-2.72,.32],[-2.12,6.56,-3.57,.2],[-1.02,8.23,-4.24,.12]],
    [[2.78,5.49,-3.43,.31],[3.97,6.83,-3.1,.21],[4.8,8.31,-3.17,.13]]
  ];
  for(const b of branches)limb(b,6,6,.071,.28);

  function pillar(x,z,h,r,shift,tilt,anchors) {
    const shape=[[0,1.31],[.12,.89],[.32,.74],[.64,.61],[.82,.72],[.944,.97],[1,.47]];
    const main=shape.map(([t,w])=>[x+shift*(1-t)+r*sin(t*6.28)*.27,h*t,
      z+tilt*(1-t)+r*sin(t*5.8)*.21,w*r]);
    limb(main,9,11,0,.049,'prop');
    fan(x+shift,z+tilt,r*1.18,4);
    for(const sign of [-1,1]) {
      const strand=main.map(([x,y,z,w],i)=>{
        const a=y*1.16+sign;
        const d=w*(.9+.63*sin(i*PI/6));
        return [x+d*sign*cos(a*.27),y,z+d*.87*sin(a*.43+sign*.48),w*rnd(.28,.51)];
      });
      limb(strand,5,8,0,.049,'prop');
    }
    for(const [x1,y1,z1] of anchors) {
      limb([main[3].slice(0,3).concat(.28*r),[mix(x,x1,.21),h*.84,mix(z,z1,.24),.49*r],
        [mix(x,x1,.61),mix(h,y1,.58)-.26,mix(z,z1,.64),.44*r],[x1,y1,z1,.24*r]],6,5,.01,.054,'prop');
    }
  }
  pillar(-5.52,.57,5.24,.59,-.18,-.19,[arms[0][5],arms[0][3]]);
  pillar(5.96,.54,5.49,.49,.16,.21,[arms[1][4],arms[1][6]]);
  pillar(-3.04,3.34,5.79,.28,.19,.15,[arms[2][2],arms[2][4]]);
  pillar(2.79,-3.48,5.36,.47,-.29,.16,[arms[5][1],arms[5][3]]);
  pillar(-1.43,-1.19,4.68,.38,-.43,.02,[arms[4][0],arms[4][2]]);

  // Curtains of aerial roots in successive stages of growth.
  function curtain(a,b,count,length) {
    for(let j=0;j<count;j++) {
      const t=j/(count-1);
      const [x,y,z]=a.map((x,i)=>mix(x,b[i],t));
      const reach=length*(.44+.64*pow(sin(t*PI+.3),2))*rnd(.59,1.16);
      const r=rnd(.056,.108),dx=rnd(-.29,.29),dz=rnd(-.18,.18);
      const phase=rnd(0,tau);
      const pts=[];
      for(let k=0;k<=5;k++) {
        const f=k/5;
        pts.push([x+dx*f+.047*sin(k*1.57+phase),y-reach*f,z+dz*f+.046*cos(k+phase),
          r*(k===0?1.53:1.01-.86*f)]);
      }
      limb(pts,4,5,.052,rnd(.54,.88),'hanging');
      if(j===1||j===4) {
        const q=pts[2];
        limb([q,[q[0]+.09,q[1]-.27,q[2]+.03,r*.53],
          [q[0]+.11,q[1]-reach*.53,q[2]-.05,r*.13]],4,3,.16,.83,'hanging');
      }
    }
  }
  curtain([-6.94,6.04,.79],[-6.43,5.49,.75],5,3.06);
  curtain([-4.58,5.33,.23],[-3.33,5.46,.13],7,3.31);
  curtain([-2.18,5.63,2.71],[-1.71,5.44,2.42],4,2.54);
  curtain([1.87,4.66,.24],[2.75,4.82,.37],6,3.03);
  curtain([3.14,6.12,2.84],[3.99,6.33,3.36],5,2.76);
  curtain([6.33,5.53,.54],[7.12,5.91,.1],6,3.21);
  curtain([-4.34,5.78,-3.09],[-3.45,5.38,-2.94],4,2.88);
  curtain([1.86,5.13,-2.31],[2.31,5.24,-2.91],4,2.12);
  curtain([1.44,5.4,1.57],[2.51,5.94,2.29],7,3.74);
  curtain([-4.37,5.73,3.59],[-3.73,5.74,3.52],5,2.57);
  limb([[3.62,0,3.55,.195],[3.71,1.18,3.38,.106],[3.59,2.54,3.34,.096],
    [3.65,4.12,3.3,.109],[3.52,5.64,3.21,.16],[3.59,6.19,3.3,.24]],6,8,0,.063,'prop');
  fan(3.62,3.55,.21,3);
  limb([[-.48,.24,1,.27],[-.86,1.34,.76,.26],[-.69,2.73,.69,.24],
    [-.9,3.45,1.02,.21],[-1.41,4.17,1.03,.23],[-1.9,4.94,.44,.27]],7,10,0,.041,'prop');

  const shade=C(0x113e39),evergreen=C(0x327346),light=C(0x85ad3c),flush=C(0xc0cf52);
  function greens(v) {
    const t=clamp(v);
    return t<.48?shade.clone().lerp(evergreen,t/.48):
      evergreen.clone().lerp(light,pow((t-.48)/.52,1.16));
  }
  // Large, leathery, oval ficus leaves. Diverging pairs share a stem base
  // and have asymmetric folds, a raised central vein and a short drip tip.
  function spray(p,angle,tint,tilt,wind,span,hidden=false) {
    const hue=greens(tint).multiplyScalar(rnd(.71,1.08));
    const n=3;
    for(let i=0;i<n;i++) {
      const a=angle+(i-1)*.84+rnd(-.18,.18);
      const f=V(sin(a),0,cos(a));
      const t=tilt+rnd(-.36,.3);
      const d=V(f.x,t,f.z).normalize();
      const across=cross(d,up);
      across.y=rnd(-.51,.51);across.normalize();
      const axis=cross(across,d);
      const len=span*rnd(.73,1.29),width=rnd(.3,.398)*len;
      const tone=hue.clone().lerp(flush,tint>.54?rnd(0,.14):rnd(0,.019));
      const bend=axis.clone().multiplyScalar(len*rnd(.079,.148));
      const skew=rnd(-.26,.27)*width;
      if(hidden)continue;
      const base=leaves.vertex(p,tone.clone().multiplyScalar(.63),.5,0,wind);
      let last;
      const rings=i===1&&tilt<.1?[[.33,.84],[.655,1]]:[[.536,1]];
      for(const [u,h] of rings) {
        const m=move(p,d,len*u).addScaledVector(bend,sin(u*PI)).addScaledVector(across,skew*u);
        const line=[];
        for(let k=-1;k<=1;k++) {
          const q=move(m,across,width*k*h).addScaledVector(axis,-abs(k)*len*.073);
          const c=tone.clone().multiplyScalar(k===0?1.17:k<0?.84:.94);
          line.push(leaves.vertex(q,c,.5+.5*k,u,mix(wind,1,u)));
        }
        if(last) {
          leaves.quad(last[0],last[1],line[1],line[0]);
          leaves.quad(last[1],last[2],line[2],line[1]);
        } else {
          leaves.tri(base,line[1],line[0]);leaves.tri(base,line[2],line[1]);
        }
        last=line;
      }
      const tip=move(p,d,len).addScaledVector(bend,-.87).addScaledVector(across,skew);
      const end=leaves.vertex(tip,tone.clone().multiplyScalar(1.16),.5,1,1);
      leaves.tri(last[0],last[1],end);leaves.tri(last[1],last[2],end);
    }
  }
  // Each crown lobe grows out of a terminal bough. Bright patches break
  // across the sunward shoulders; the underside stays cool and shaded.
  function crown(x,y,z,w,h,d) {
    const n=18;
    const s=rnd(0,tau), a0=rnd(0,tau),tip=rnd(-.15,.15),lean=rnd(-.16,.16);
    const warm=rnd(-.127,.097)+.052*(y-8);
    const profile=[[.47,-.73,.021],[.84,-.45,.151],[1,-.064,.31],
      [.93,.32,.53],[.67,.7,.73],[.33,.94,.84]];
    const rows=[],anchors=[];
    for(const [j,[r0,y0,value]] of profile.entries()) {
      const row=[],points=[];
      for(let i=0;i<n;i++) {
        const a=a0+tau*(i+(j%2?.38:0)+rnd(-.17,.17))/n;
        const lobe=.119*cos(3*a+s)+.089*sin(5*a+.34*j)+.043*cos(8*a+s);
        const r=r0*(1+lobe+rnd(-.074,.084));
        const rise=tip*sin(2*a)+lean*cos(a);
        const height=y0+r0*(rise+.112*sin(5*a+s)+rnd(-.109,.091));
        const p=V(x+w*(r*sin(a)+lean*y0),y+h*height,z+d*(r*cos(a)+tip*y0));
        const v=value+warm*.68+rise*.45+.57*lobe+rnd(-.099,.078);
        const c=greens(v).multiplyScalar(.81+value*.26+rnd(-.12,.16));
        const wind=.28+.22*r0+.143*value;
        row.push(canopy.vertex(p,c,i/n,.098+.162*j,wind));
        points.push({p,a,v,wind});
      }
      canopy.close(row);
      if(rows.length)join(canopy,rows.at(-1),row);
      rows.push(row);anchors.push(points);
    }
    const south=canopy.vertex(V(x-w*lean,y-.81*h,z-d*tip),greens(.01),.5,0,.17);
    const north=canopy.vertex(V(x+w*lean,y+.99*h,z+d*tip),greens(.91+warm),.5,1,.47);
    for(let i=0;i<n;i++) {
      canopy.tri(south,rows[0][i+1],rows[0][i]);
      canopy.tri(north,rows[5][i],rows[5][i+1]);
    }
    for(let i=0;i<n;i++) {
      const j=[2,3,1,2,4,3,2,4,1,2,3,5,2,1,3,2,4,1][i];
      for(const idx of i%2===0?[j,j===2?4:2]:[j]) {
        const {p,a,v,wind}=anchors[idx][i];
        const dir=[-.67,-.56,-.27,.02,.26,.48][idx];
        const span=rnd(.341,.594);
        const probe=V(p.x+span*.53*sin(a),p.y+span*.74*dir,p.z+span*.53*cos(a));
        const hidden=pads.some(([cx,cy,cz,rx,ry,rz])=>
          cx!==x&&((probe.x-cx)/rx)**2+((probe.y-cy)/ry)**2+((probe.z-cz)/rz)**2<.72);
        spray(p,a,v+.047,dir,wind,span,hidden);
      }
    }
  }
  const pads=[
    [-.73,10.61,-.86,3.31,1.62,2.95],[-3.16,9.81,.67,2.84,1.44,2.54],
    [2.95,9.55,-1.23,2.84,1.67,2.41],[.39,9.24,2.69,2.88,1.42,2.44],
    [-3.03,9.15,-2.67,2.67,1.43,2.32],[1.2,9.68,-3.62,2.96,1.39,2.12],
    [-5.47,8.56,-1.21,3.01,1.47,2.73],[-4.83,7.95,1.63,2.61,1.48,2.39],
    [-7.04,7.46,.19,2.7,1.37,2.26],[-5.69,7.14,-3.25,2.39,1.24,2.21],
    [-1.39,8.17,-4.35,2.94,1.3,2.29],[4.43,8.18,-3.18,2.95,1.31,2.33],
    [5.74,8.34,-.47,2.58,1.49,2.52],[4.18,8.13,2.74,2.58,1.48,2.38],
    [7.49,7.28,.13,2.22,1.26,2.32],[6.34,6.81,2.94,2.41,1.34,2.03],
    [1.73,8.74,4.56,2.37,1.32,2.05],[-1.38,8.66,4.43,2.32,1.26,2.21],
    [-4.37,7.26,4.11,2.31,1.32,1.92],[3.21,7.38,-5.09,2.24,1.38,2.26],
    [-6.85,6.82,2.59,1.74,1.05,1.6],[8.01,6.84,-2.06,1.83,1.05,1.74],
    [-5.36,6.21,4.12,1.78,.94,1.51]
  ];
  for(const pad of pads)crown(...pad);

  // Short epicormic sprays on old forks. Their new foliage is lighter
  // than the leathery evergreen canopy.
  function shoot(start,end,s) {
    const a=vector(start),b=vector(end);
    const m=a.clone().lerp(b,.47);m.y-=.14;
    limb([[...start,.077],[...m.toArray(),.051],[...end,.023]],4,3,.023,.46);
    const heading=Math.atan2(b.x-a.x,b.z-a.z);
    for(const side of [-1,1]) {
      spray(m,heading+side*1.28,.46,.02,.24,s*.83);
      spray(b,heading+side*.68,.73,.18,.46,s);
    }
    spray(b,heading,.89,.97,.46,s*.79);
  }
  shoot([-.41,2.89,.71],[-1.08,3.11,1.24],.375);
  shoot([.89,3.54,.42],[1.39,3.87,.98],.29);
  shoot([-5.53,3.81,.67],[-5.93,4.09,1.24],.31);
  shoot([5.89,4.81,.58],[5.53,4.94,1.46],.41);
  shoot([2.88,4.03,-3.59],[3.43,4.34,-4.22],.31);
  shoot([.17,3.99,-.85],[-.08,4.15,-1.87],.44);
  limb([[.9,0,.94,.39],[.72,.85,.81,.28],[.67,1.99,.69,.19],[.53,3.12,.91,.24],
    [.53,4.04,1,.19],[.87,4.61,1.45,.22],[1.53,5.24,1.77,.26],
    [2.52,5.92,2.33,.16]],7,13,0,.07,'prop');
  for(const b of [wood,silk,canopy,leaves])b.finish();
  return root;
}
