import * as THREE from 'three';

// 야생 데이지 · the stems meet at the soil line. Units are metres.
export const view = [.32,.38,1];
const v=(...p)=>new THREE.Vector3(...p);
const C=hex=>new THREE.Color(hex);
const {sin,cos,PI}=Math;
const tau=2*PI;

// A single draw per surface, including the different tints on each flower.
function sheet(root,name) {
  const xyz=[],tint=[],uv=[],tri=[];
  function point(p,c,u,t) {
    xyz.push(p.x,p.y,p.z); tint.push(c.r,c.g,c.b); uv.push(u,t);
    return xyz.length/3-1;
  }
  function quad(a,b,c,d) { tri.push(a,b,c,a,c,d); }
  function finish() {
    const geo=new THREE.BufferGeometry();
    for(const [k,s,d] of [['position',3,xyz],['color',3,tint],['uv',2,uv]]) {
      geo.setAttribute(k,new THREE.Float32BufferAttribute(d,s));
    }
    geo.setIndex(tri); geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.79,side:THREE.DoubleSide});
    root.add(new THREE.Mesh(geo,mat));
  }
  return {point,quad,tri,finish};
}

function axes(N) {
  const x=v(0,0,1).cross(N);
  if(x.lengthSq()<.001) x.set(1,0,0);
  x.normalize();
  return [x,N.clone().cross(x)];
}
function around([x,y],a) {return x.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a));}

// Cross-sections are shared between the stems, green cups and pollen domes.
function sweep(g,sections,n) {
  let last;
  for(let i=0;i<sections.length;i++) {
    const [p,N,r,c]=sections[i];
    const basis=axes(N);
    const row=Array.from({length:n},(_,j)=>{
      const a=tau*j/n;
      return g.point(p.clone().addScaledVector(around(basis,a),r),
        C(c).multiplyScalar(.88+.12*cos(a-.8)),j/n,i/sections.length);
    });
    for(let j=0;j<n;j++) {
      const k=(j+1)%n;
      if(last) g.quad(last[j],last[k],row[k],row[j]);
      if(i===sections.length-1 && j>0 && j<n-1) g.tri.push(row[0],row[j],row[k]);
    }
    last=row;
  }
}

export function createProp() {
  const root=new THREE.Group(); root.name='야생 데이지';
  const green=sheet(root,'Daisy · sage stems and toothed meadow leaves');
  const white=sheet(root,'Daisy · ivory ray florets with lilac tips');
  const yellow=sheet(root,'Daisy · amber disc florets and pollen');
  let seed=145;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);

  function leaf(start,a,length,rise,width,bend,phase) {
    const side=v(-sin(a),0,cos(a)),out=v(cos(a),0,sin(a));
    const left=C('#17482a'),right=C('#76ae37'),rib=C('#b2cd54');
    let last;
    const widths=[.09,.24,.51,.46,.8,.65,1,.76,.84,.55,.02];
    for(let i=0;i<=10;i++) {
      const t=i/10,R=widths[i]*width,T=t*t;
      const p=start.clone().addScaledVector(out,length*(.63*t+.37*T))
        .addScaledVector(side,.16*length*T*sin(phase));
      p.y+=t*rise+sin(t*PI*.8)*bend;
      const c=left.clone().lerp(right,.06+.74*t+.15*sin(phase));
      const row=[-1,0,1].map(k=>{
        const q=p.clone().addScaledVector(side,k*R);
        q.y+=R*(.34*Math.abs(k)+.4*k*sin(phase+t*3));
        return green.point(q,k===0?c.clone().lerp(rib,.27):c.clone().multiplyScalar(k>0?.92:.72),k*.5+.5,t);
      });
      if(last) for(let k=0;k<2;k++) green.quad(last[k],row[k],row[k+1],last[k+1]);
      last=row;
    }
  }

  function flower(end,normal,size,bend,number) {
    const N=normal.normalize(),base=v(.11*end.x,0,.11*end.z);
    const joint=end.clone().addScaledVector(N,-.010*size);
    const stalk=new THREE.CubicBezierCurve3(base,v(bend,.46*end.y,-.02),
      joint.clone().addScaledVector(N,-.046),joint);
    const sections=Array.from({length:8},(_,i)=>{
      const t=i/7;
      return [stalk.getPoint(t),stalk.getTangent(t),.00195*(1-.31*t),
        C('#28572d').lerp(C('#92b438'),.16+.74*t)];
    });
    sweep(green,sections,6);
    for(let j=0;j<3;j++) {
      const p=stalk.getPoint(.19+j*.195);
      const a=number*1.67+j*2.86;
      leaf(p,a,.053-.009*j,.034,.012-.0025*j,.018,random()*tau);
    }
    function cap(geo,profile,sides) {
      sweep(geo,profile.map(([y,r,c])=>[end.clone().addScaledVector(N,y*size),N,r*size,c]),sides);
    }
    cap(green,[[-.012,.0018,'#43691e'],[-.008,.008,'#659328'],[-.002,.013,'#93aa26']],10);
    const basis=axes(N);
    if(number===3) {
      cap(white,[[-.003,.012,'#9baa4f'],[.006,.013,'#f9dc91'],[.014,.008,'#ffedc8'],[.016,.003,'#fff9e8']],9);
      for(let i=0;i<10;i++) {
        const a=i*tau/10, d=around(basis,a),w=around(basis,a+PI/2);
        const p=end.clone().addScaledVector(d,.012*size);
        const top=p.clone().addScaledVector(N,(.006+random()*.007)*size);
        const id=green.point(end.clone().addScaledVector(N,-.009*size),C('#52752a'),.5,0);
        green.point(p.clone().addScaledVector(w,-.004*size),C('#81ad2b'),0,.4);
        green.point(top,C('#aec636'),.5,1);
        green.point(p.clone().addScaledVector(w,.004*size),C('#7fa42a'),1,.4);
        green.quad(id,id+1,id+2,id+3);
      }
      return;
    }
    const count=[19,17,16][number];
    for(let i=0;i<count;i++) {
      const angle=tau*(i+random()*.17)/count;
      const forward=around(basis,angle), side=around(basis,angle+PI/2);
      const len=size*(.041+random()*.007);
      const width=len*(.117+random()*.038);
      const tilt=.011*sin(3*angle+number)+.008*(random()-.5)+(i%2?.005:0);
      const twist=.44*(random()-.5);
      const hue=C('#ffcc78').lerp(C('#af98ca'),random()*.68);
      const gradient=[C('#e59e44'),hue,C('#f9f5ff'),C('#fffdf8'),C('#fff7f0'),C('#ebddf2')];
      let last;
      const profile=[.21,.6,.89,1,.91,.47];
      for(let j=0;j<=5;j++) {
        const t=[0,.24,.59,.82,.93,1][j];
        const p=end.clone().addScaledVector(forward,.008*size+(len-.008*size)*t)
          .addScaledVector(side,twist*len*t*t*.35)
          .addScaledVector(N,size*(tilt*t*t+.003*sin(PI*t)+(i%2?.001:-.002)));
        const row=[-1,0,1].map(k=>{
          const q=p.clone().addScaledVector(side,profile[j]*k*width);
          q.addScaledVector(N,(twist*k+.22*Math.abs(k))*profile[j]*width);
          if(j===5) q.addScaledVector(forward,k===0?-.00165:-.00075);
          return white.point(q,gradient[j].clone().multiplyScalar((k===0?.51:.64)*(i%2?.97:.88)),.5*k+.5,t);
        });
        if(last) for(let k=0;k<2;k++) white.quad(last[k],row[k],row[k+1],last[k+1]);
        last=row;
      }
    }
    cap(yellow,[[-.004,.011,'#9e5214'],[.001,.014,'#d2720a'],[.006,.012,'#ffae0e'],
      [.009,.008,'#ffc328'],[.010,.003,'#e1900d']],15);
    for(let j=0;j<44;j++) {
      const a=j*2.399963,r=.0128*Math.sqrt((j+.5)/44);
      const d=around(basis,a),l=around(basis,a+PI/2);
      const center=end.clone().addScaledVector(d,r*size)
        .addScaledVector(N,size*(.0101-.0057*(r/.013)**2));
      const id=yellow.point(center.clone().addScaledVector(N,.00185*size).addScaledVector(d,r*.06*size),
        C(j%4?'#ffe347':'#ffb317'),.5,.5);
      for(let k=0;k<5;k++) {
        const b=k*tau/5;
        yellow.point(center.clone().addScaledVector(d,.00167*size*cos(b))
          .addScaledVector(l,.00167*size*sin(b)),C('#e7870b'),.5+.5*cos(b),.5+.5*sin(b));
      }
      for(let k=0;k<5;k++) yellow.tri.push(id,id+1+k,id+1+(k+1)%5);
    }
  }
  for(let i=0;i<10;i++) leaf(v(0,.003,0),i*2.4,.069+random()*.039,
    -.008+random()*.053,.012+random()*.007,.035+random()*.024,i*2);
  flower(v(.007,.293,-.012),v(.04,.54,.91),1.065,-.021,0);
  flower(v(-.074,.206,.018),v(-.32,.58,.82),.91,-.056,1);
  flower(v(.078,.171,.029),v(.63,.48,.58),.84,.042,2);
  flower(v(.065,.238,-.022),v(.48,.84,.18),.78,.034,3);
  green.finish(); white.finish(); yellow.finish();
  return root;
}
