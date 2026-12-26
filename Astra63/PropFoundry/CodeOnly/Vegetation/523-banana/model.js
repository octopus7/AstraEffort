import * as THREE from 'three';

// 바나나나무 | Musa. The origin lies at the foot of the pseudostem.
// Dimensions in metres. The parent plant and the new sucker share a corm.
export const view = [0.404, 0.275, 1];

export function createProp() {
  const plant = new THREE.Group();
  plant.name = '바나나나무';
  const {sin, cos, abs, pow, PI, min, max, sqrt} = Math;
  const TAU=PI*2;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0);
  const radial=a=>V(sin(a),0,cos(a));
  const across=a=>V(cos(a),0,-sin(a));
  const C=x=>new THREE.Color(x);
  const tint=(c,v)=>c.clone().multiplyScalar(v);
  const mix=(a,b,u)=>a+(b-a)*u;
  const clamp=v=>max(0,min(1,v));
  const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  let seed=52346;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const batches=[];
  // A very light wash of parallel fibres. The visible colour, modelling of
  // the ribs and the scalloped tears are carried by the geometry itself.
  function fibres(transverse) {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=256;
    canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fafbf9';
    ctx.fillRect(0,0,256,512);
    let local=transverse?523:1138;
    const rand=()=>((local=(Math.imul(local,1664525)+1013904223)>>>0)/4294967296);
    ctx.lineCap='round';
    if(transverse){
      for(const sign of [-1,1]) for(let i=0;i<43;i++) {
        const y=6+i*12.5+3*rand();
        const sweep=9+10*rand();
        const L=98+40*rand();
        for(let k=0;k<3;k++){
          const b=y+k*1.6;
          ctx.strokeStyle=['#486328','#224222','#ffffbc'][k];
          ctx.lineWidth=[5.5,1.2,1.3][k];
          ctx.globalAlpha=[0.038,0.15,0.47][k]*(0.72+0.51*rand());
          ctx.beginPath();
          ctx.moveTo(128,b);
          ctx.quadraticCurveTo(128+L*sign*0.36,b-sweep*0.84,128+L*sign,b-sweep);
          ctx.stroke();
        }
      }
    } else for(let i=0;i<130;i++){
      const x=256*rand(),y=635*rand()-122;
      const dx=(rand()-0.5)*6;
      ctx.lineWidth=0.51+rand()*3.8;
      ctx.strokeStyle=rand()<0.4?'#fff3af':'#532615';
      ctx.globalAlpha=0.055+rand()*0.135;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+dx,y+72,x+dx*0.6,y+72+rand()*210);
      ctx.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name=transverse?'Musa | Lateral veins':'Musa | Sheath fibres';
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  function layer(name,roughness,side=THREE.FrontSide,map=null) {
    const pos=[],col=[],uv=[],index=[],wind=[];
    const m={
      vertex(p,c,w,u,v) {
        pos.push(p.x,p.y,p.z);
        col.push(c.r,c.g,c.b);
        wind.push(clamp(w));
        uv.push(u,v);
        return wind.length-1;
      },
      triangle(i,j,k) {index.push(i,j,k);},
      quad(i,j,k,l) {index.push(i,j,k,i,k,l);},
      bake() {
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(wind,1));
        geo.setIndex(index);
        geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({name,side,roughness,vertexColors:true,map});
        const mesh=new THREE.Mesh(geo,mat);
        mesh.name=name;
        plant.add(mesh);
      }
    };
    batches.push(m);
    return m;
  }
  const blade=layer('Musa | Broad waxy leaves',0.56,THREE.FrontSide,fibres(true));
  const stalk=layer('Musa | Leaf ribs and peduncle',0.59);
  const stem=layer('Musa | Fibrous green pseudostem',0.72);
  const papery=layer('Musa | Peeling leaf sheaths',0.79,THREE.DoubleSide,fibres(false));
  const fruit=layer('Musa | Ripening banana skins',0.53);
  const blossom=layer('Musa | Heart bracts and florets',0.53,THREE.DoubleSide);

  function bridge(m,a,b,reverse=false) {
    for(let i=1;i<a.length;i++) {
      if(reverse) m.quad(a[i-1],b[i-1],b[i],a[i]);
      else m.quad(a[i-1],a[i],b[i],b[i-1]);
    }
  }
  function pipe(m,path,radii,colors,weights,n=6,up=V(1,0,0),flute=0) {
    let prev,B=up.clone();
    for(let j=0;j<path.length;j++) {
      const t=j/(path.length-1);
      const T=path[min(path.length-1,j+1)].clone().sub(path[max(0,j-1)]).normalize();
      B.addScaledVector(T,-B.dot(T)).normalize();
      const N=T.clone().cross(B);
      const row=arr(n,i=>{
        const a=i*TAU/n;
        const r=radii[j]*(1+flute*sin(5*a+2*t));
        const p=path[j].clone().addScaledVector(B,r*cos(a)).addScaledVector(N,r*sin(a));
        const shade=0.93+0.13*sin(a)+0.06*cos(3*a);
        return m.vertex(p,tint(colors[j],shade),weights[j],i/n,t);
      });
      if(prev) {
        for(let i=0;i<n;i++) {
          const k=(i+1)%n;
          m.quad(prev[i],prev[k],row[k],row[i]);
        }
      }
      if(!j||j===path.length-1) {
        const center=m.vertex(path[j],colors[j],weights[j],0.5,t);
        for(let i=0;i<n;i++){
          const k=(i+1)%n;
          if(j===0) m.triangle(center,row[k],row[i]);
          else m.triangle(center,row[i],row[k]);
        }
      }
      prev=row;
    }
  }

  const axis=y=>V(0.047*sin(y*1.48)+0.043*y,y,-0.035*y+0.02*sin(2.9*y));
  const radius=y=>0.224-0.042*y+0.061*Math.exp(-y*6.3);
  const fixed=y=>0.157*pow(clamp(y/2.62),1.67);
  function trunkPoint(y,a,r=0) {
    return axis(y).addScaledVector(radial(a),radius(y)*(1+0.024*sin(a*7+y))+r);
  }
  const heightColors=[
    [0,0x69412a],[0.09,0x925232],[0.23,0xb3793e],[0.56,0xb18b45],
    [0.94,0x938539],[1.35,0x838932],[1.82,0x8d9e37],[2.23,0x5c8632],[2.59,0x365e2b]
  ];
  let last;
  for(const [y,hex] of heightColors) {
    const row=arr(17,i=>{
      const a=i*TAU/16;
      const p=trunkPoint(y,a);
      return stem.vertex(p,tint(C(hex),0.8+0.16*cos(7*a)+0.12*sin(a)),fixed(y),i/16,y/2.59);
    });
    if(last) bridge(stem,last,row);
    if(y===0||y===2.59) {
      const center=stem.vertex(axis(y),C(hex),fixed(y),0.5,y/2.59);
      for(let i=0;i<16;i++){
        if(y===0) stem.triangle(center,row[i+1],row[i]);
        else stem.triangle(center,row[i],row[i+1]);
      }
    }
    last=row;
  }

  // Old leaves do not leave woody branches. Their bases lap in a spiral,
  // with narrow weathered edges separating where each sheath curls away.
  function sheath(a,lo,hi,span,old,peel) {
    const b=C(old?0x71341c:0x495819), g=C(old?0xc48340:0x73932e);
    const m=C(old?0xd9a357:0xb9ac49);
    let prev;
    const phase=rnd()*TAU;
    const steps=[0,0.21,0.47,0.68,0.9,1];
    for(const t of steps) {
      const row=arr(8,i=>{
        const u=i/7,s=2*u-1;
        const y=lo+(hi-lo)*t-pow(t,3)*(0.086*s+0.06*s*s+0.025*sin(i*2.3+phase));
        const angle=a+0.39*(t-0.48)+span*s*(0.57-0.2*t);
        const offset=0.006+0.009*sin(t*PI)+0.005*sin(u*PI)+0.007*abs(s)-(lo===0?0:0.022*pow(1-t,7))
          +peel*pow(t,6)*(0.6+0.4*sin(u*PI));
        const p=trunkPoint(y,angle,offset);
        let color=b.clone().lerp(g,clamp(t+0.37*sin(phase+i*1.62)));
        if(i===0||i===7||t===1) color.lerp(m,0.64);
        if(i===1||i===6) color.multiplyScalar(0.63);
        if(t===0) color.multiplyScalar(0.62);
        return papery.vertex(p,color,fixed(y)+pow(t,6)*peel,u,t);
      });
      if(prev) bridge(papery,prev,row);
      prev=row;
    }
  }
  for(let i=0;i<8;i++) sheath(i*TAU/8,0,0.57+0.63*rnd(),0.91,true,0.025+0.07*rnd());
  for(let i=0;i<7;i++) sheath(0.21+i*TAU/7,0.3+0.55*rnd(),1.27+0.96*rnd(),1.03,i===2||i===5,0.018+0.055*rnd());
  for(let i=0;i<5;i++) sheath(-0.19+i*TAU/5,1.23+0.25*rnd(),2.03+0.52*rnd(),1.41,false,0.015);
  function husk(a,h,L,spread) {
    const origin=trunkPoint(h,a,0.012), D=radial(a), B=across(a);
    let prev;
    for(let j=0;j<=9;j++){
      const t=j/9;
      const row=arr(4,i=>{
        const s=i/1.5-1;
        const p=origin.clone().addScaledVector(D,spread*(sin(t*2.2)+0.1*t)-0.027*s*s)
          .addScaledVector(Y,L*(0.24*sin(t*PI)-0.91*t*t)+0.028*sin(s*2+t*4))
          .addScaledVector(B,0.126*s*(1-0.74*t)+0.066*sin(t*5))
          .addScaledVector(D,0.083*s*t*sin(PI*t));
        const col=C(0x8f4926).lerp(C(0xd49145),0.45*t+0.32*abs(s));
        return papery.vertex(p,tint(col,i===1?0.69:1),fixed(h)+0.21*t,i/3,t);
      });
      if(prev)bridge(papery,prev,row);
      prev=row;
    }
  }
  husk(1.02,1.31,0.58,0.16);
  husk(-0.48,1.74,0.69,0.184);
  husk(2.97,0.67,0.47,0.14);
  husk(-0.13,0.55,0.355,0.11);

  // The transverse fibres in a banana blade split independently from
  // each edge. Duplicate that cross section at a tear and open the ends
  // into two curling flaps while keeping the central rib intact.
  function leaf(a,H,reach,end,rise,width,roll,twist,age,splits,child=null) {
    const D=radial(a),B=across(a);
    const scale=child?0.41:1;
    const base=child?child.clone():trunkPoint(H,a,-0.036);
    const start=child?0.095:0.14+0.035*age;
    const low=child?0.022:fixed(H);
    const bend=(rnd()-0.5)*0.38*scale;
    const lilt=(rnd()-0.5)*0.32*scale;
    const baseColor=C(0x0b593e).lerp(C(0x395827),age);
    const rich=C(0x28832c).lerp(C(0x02614a),rnd()*0.91);
    const hue=child?C(0x8fc336):C(0x80bc2c).lerp(C(0xbd8e26),age);
    const upper=C(0x17763a).lerp(rich,0.85).lerp(C(0x6c9126),age*0.49);
    const p1=base.clone().addScaledVector(D,reach*0.18).addScaledVector(Y,rise*0.91)
      .addScaledVector(B,bend);
    const p2=base.clone().addScaledVector(D,reach*(end>0.65?0.82:1.085)).addScaledVector(Y,rise)
      .addScaledVector(B,lilt);
    const tip=base.clone().addScaledVector(D,reach).addScaledVector(Y,end).addScaledVector(B,bend*0.75);
    const spline=new THREE.CubicBezierCurve3(base,p1,p2,tip);
    const center=t=>spline.getPoint(t);
    const frame=t=>{
      const p=center(t), T=spline.getTangent(t);
      const S=B.clone().addScaledVector(T,-B.dot(T)).normalize();
      S.applyAxisAngle(T,roll+twist*t+0.13*sin(5.4*t+a));
      const N=T.clone().cross(S);
      return {p,S,N};
    };
    const weight=(t,u=0)=>low+(1-low)*(0.2*t+0.8*t*t+0.14*u*sin(t*PI));
    const count=child?9:17;
    const midrib=arr(count+1,j=>frame(j/count));
    const radii=arr(count+1,j=>scale*(0.005+0.045*pow(1-j/count,1.24)));
    pipe(stalk,midrib.map(f=>f.p),radii,
      arr(count+1,j=>C(0x4b752a).lerp(C(0xb7cf47),clamp(j*2.2/count))),
      arr(count+1,j=>weight(j/count)),5,B);
    const n=child?10:22;
    for(const side of [-1,1]) {
      const neg=side<0;
      const cuts=new Map();
      for(let k=0;k<splits;k++){
        const j=3+Math.round((n-6)*(k+0.12+0.73*rnd())/splits);
        cuts.set(j,{depth:0.14+0.49*rnd(),gap:0.01+0.02*rnd(),curl:scale*(0.038+0.086*rnd())});
      }
      const colorShift=0.91+0.16*rnd();
      let prev;
      for(let j=0;j<=n;j++) {
        const cut=cuts.get(j), s=j/n;
        const main=mix(start,1,s);
        const oval=0.017+0.983*pow(max(0,sin(PI*s)),0.535)*(1.11-0.19*s);
        const asym=0.99+0.056*sin(9*s+a*2+side)+0.024*cos(24*s+a);
        const span=width*oval*asym;
        const shade=0.94+0.109*cos(PI*j)+0.061*rnd();
        for(const edge of cut?[-1,1]:[0]){
          const top=[],bottom=[];
          const coords=[0,0.29,0.76,1];
          for(const u of coords) {
            const tear=cut?clamp((u-cut.depth)/(1-cut.depth)):0;
            const delta=cut?edge*tear*cut.gap:0;
            const t=main+0.03*sin(PI*s)*u+delta;
            const {p,S,N}=frame(t);
            const wave=0.046*sin(j*0.88+a+side)+0.017*sin(j*1.63);
            const curl=span*(0.16*sin(u*PI)-0.26*pow(u,2.65)+wave*u)
              -tear*(cut?cut.curl:0)*(edge===1?1:-0.19);
            const pos=p.addScaledVector(S,span*u*side*(1-0.048*tear)).addScaledVector(N,curl);
            const color=baseColor.clone().lerp(upper,clamp(0.22+1.25*s));
            color.lerp(hue,clamp(0.095*u+0.255*pow(s,2)+0.16*sin(a+s*PI)));
            if(age>0.52&&u===1) color.lerp(C(0xe0af4b),0.08+0.28*rnd());
            if(s>0.89&&age>0.61) color.lerp(C(0xb56c2a),0.46*(s-0.89)/0.11);
            if(u===0) color.multiplyScalar(0.66);
            if(u===0.29) color.multiplyScalar(1.16);
            if(u===1) color.multiplyScalar(1.09);
            color.multiplyScalar(shade*colorShift);
            const underside=color.clone().lerp(C(0x16705b),0.21).multiplyScalar(0.78);
            const w=weight(main,u);
            top.push(blade.vertex(pos,color,w,0.5+side*u*0.5,s));
            bottom.push(blade.vertex(pos,underside,w,0.5+side*u*0.5,s));
          }
          if(prev&&edge!==1) {
            bridge(blade,prev.top,top,!neg);
            bridge(blade,prev.bottom,bottom,neg);
          }
          prev={top,bottom};
        }
      }
    }
  }
  leaf(-1.21,2.08,1.91,-0.89,0.82,0.394,-0.64,-0.27,0.46,4);
  leaf(1.23,2.105,1.63,-1.09,0.79,0.362,0.32,0.44,0.84,4);
  leaf(2.94,2.14,1.72,-0.51,1.19,0.342,-0.13,0.52,0.58,3);
  leaf(-1.71,2.26,2.27,0.08,1.02,0.416,-0.62,-0.16,0.34,3);
  leaf(1.96,2.29,2.27,-0.29,1.16,0.414,0.42,0.45,0.35,3);
  leaf(0.62,2.32,1.26,-0.37,0.96,0.345,-0.44,0.94,0.38,3);
  leaf(2.48,2.42,1.61,0.94,1.31,0.405,0.52,-0.12,0.12,2);
  leaf(-0.63,2.39,1.73,0.65,1.38,0.397,-0.57,0.44,0.15,2);
  leaf(-2.15,2.485,1.45,1.34,1.57,0.366,-0.3,0.45,0.035,1);
  leaf(1.05,2.53,1.02,1.51,1.54,0.302,0.56,0.22,0.025,1);

  // Rolled newest leaf, with one free edge beginning to fan out.
  const cigarStart=axis(2.44);
  let previous;
  for(let j=0;j<=12;j++) {
    const t=j/12;
    const row=arr(9,i=>{
      const u=i/8;
      const a=0.97+u*TAU*(1.23-0.43*t);
      const r=(0.025+0.068*sin(PI*t))*(0.64+0.83*u)*(1+t*u*u);
      const p=cigarStart.clone().add(V(-0.072*t*t,1.779*t,0.08*t))
        .addScaledVector(radial(a),r).addScaledVector(Y,-0.18*pow(t,4)*(1-u));
      const c=C(0x2e7227).lerp(C(0xc5dd46),0.31*t+0.65*u*u);
      return papery.vertex(p,c,0.145+0.855*t,u,t);
    });
    if(previous)bridge(papery,previous,row);
    previous=row;
  }

  // The inflorescence exits the centre of the plant, bends under its load
  // and bears four spiralling hands. The fruit turn upwards as they swell.
  const neck=new THREE.CatmullRomCurve3([
    axis(2.31),V(0.02,2.59,0.047),V(-0.133,2.693,0.235),
    V(-0.375,2.694,0.466),V(-0.518,2.576,0.573),V(-0.549,2.36,0.618)
  ]);
  const raceme=t=>V(-0.549-0.064*sin(t*2.6),2.36-0.91*t,0.618+0.067*t);
  const path=neck.getPoints(12).concat(arr(12,i=>raceme((i+1)/12)));
  pipe(stalk,path,arr(path.length,i=>mix(0.063,0.028,i/24)),
    arr(path.length,i=>C(0x688427).lerp(C(0xada93b),i/24)),
    arr(path.length,i=>mix(0.153,0.338,i/24)),8,V(0.77,0,0.65));
  for(let j=0;j<4;j++) {
    const p=0.086+0.164*j;
    const count=j===3?7:8;
    const ripeness=j/3;
    for(let i=0;i<count;i++){
      const angle=i*TAU/count+0.44*j+0.055*rnd();
      const D=radial(angle),S=across(angle);
      const size=1.12-0.061*j+0.048*rnd();
      const h=0.033*sin(angle+0.76*j)+0.018*rnd();
      const anchor=raceme(p);
      const hue=C(0xffca29).lerp(C(0xadbc24),0.7*ripeness);
      const bright=C(0xffe55d).lerp(C(0xd7da45),ripeness*0.6);
      const shape=[
        [0.018,0,0.014,0x6f8927],[0.071,0.004,0.022,0xb2be32],
        [0.113,0.024,0.044,hue],[0.168,0.064,0.049,bright],
        [0.203,0.129,0.046,bright],[0.214,0.187,0.036,hue],
        [0.212,0.216,0.019,0xb99937],[0.21,0.22,0.012,0x613d23],[0.207,0.233,0.008,0x492823]
      ];
      const pts=shape.map(([r,y],k)=>anchor.clone().addScaledVector(D,r*size)
        .addScaledVector(Y,y*size+h*k/8).addScaledVector(S,0.025*pow(k/8,2)));
      pipe(fruit,pts,shape.map(row=>size*row[2]),shape.map(row=>C(row[3])),
        shape.map((row,k)=>0.239+0.092*p+0.018*k/8),5,S,0.038);
    }
  }
  for(let i=0;i<4;i++) {
    const t=0.69+i*0.067;
    pipe(stalk,[raceme(t),raceme(t+0.011),raceme(t+0.028)],[0.031,0.045,0.032],
      [C(0x6b7132),C(0xb9863e),C(0x73682f)],[0.313,0.314,0.317],7);
  }
  const heart=raceme(1);
  function bract(a,open,vary){
    const D=radial(a),B=across(a);
    const start=heart.clone().addScaledVector(Y,vary);
    let last;
    for(let i=0;i<=7;i++) {
      const t=i/7;
      const r=open?0.043+0.169*t:0.021+0.102*pow(sin(PI*pow(t,0.74)),0.85);
      const y=open?0.026-0.042*sin(PI*t)+0.17*t*t:-0.375*t;
      const w=open?0.014+0.068*sin(PI*t):0.004+0.083*pow(sin(PI*pow(t,0.76)),0.78);
      const row=arr(5,k=>{
        const s=k/2-1;
        const p=start.clone().addScaledVector(Y,y-0.011*s*s+(open?0.5*w*s:0))
          .addScaledVector(D,r-0.37*w*s*s).addScaledVector(B,w*s);
        const col=C(open?0xaf2041:0x721e43).lerp(C(open?0xf46357:0xcd304c),0.22+0.76*t);
        if(i===7||k===0||k===4) col.lerp(C(0xff8267),open?0.52:0.24);
        return blossom.vertex(p,tint(col,k===2?1.18:0.96),0.337+0.115*t,k/4,t);
      });
      if(last)bridge(blossom,last,row);
      last=row;
    }
  }
  pipe(blossom,arr(6,i=>heart.clone().addScaledVector(Y,-i*0.074)),
    [0.053,0.096,0.102,0.083,0.043,0.01],
    [0xca4652,0xa53052,0x8c2242,0xaa2b45,0x922041,0x641b32].map(C),
    [0.338,0.354,0.382,0.405,0.423,0.45],9);
  for(let i=0;i<6;i++) bract(i*TAU/6,false,rnd()*0.013);
  bract(1.36,true,0);
  bract(-0.82,true,0.04);
  for(let i=0;i<9;i++) {
    const a=i*TAU/9;
    const base=heart.clone().addScaledVector(Y,0.061);
    const D=radial(a);
    const end=base.clone().addScaledVector(D,0.106+0.02*rnd()).addScaledVector(Y,-0.056);
    pipe(blossom,[base,base.clone().lerp(end,0.7).addScaledVector(Y,0.03),end],
      [0.012,0.019,0.011],[C(0xb7952e),C(0xffce5f),C(0xffedb4)],[0.329,0.345,0.351],4,across(a));
  }

  const sucker=V(0.376,0.412,0.054);
  pipe(stem,[V(0.175,0.09,0.032),V(0.297,0.133,0.058),V(0.344,0.246,0.056),sucker],
    [0.087,0.079,0.063,0.028],[C(0x784628),C(0xa67028),C(0x939639),C(0x75912c)],
    [0,0.011,0.017,0.022],8,V(0,0,1));
  leaf(1.89,0,0.586,0.25,0.54,0.153,0.66,0.21,0.04,1,sucker);
  leaf(0.35,0,0.45,0.37,0.54,0.156,0.32,0.12,0.02,0,sucker);
  leaf(2.26,0,0.23,0.69,0.57,0.142,0.69,0.31,0,0,sucker);

  batches.forEach(m=>m.bake());
  return plant;
}
