import * as THREE from 'three';

export const view = [0.52,0.80,1];

// 감자밭 | Three hilled rows. Allow 2.30 m across X, 2.40 m along Z.
// The low, uneven ends of each earthen ridge meet the ground at y = 0.
export function createProp() {
  const patch = new THREE.Group();
  patch.name = '감자밭';
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const Y = V(0,1,0);
  const { PI, sin, cos, abs, pow, max, min } = Math;
  const TAU = 2*PI;
  const heading = a => V(sin(a),0,cos(a));
  const C = hex => new THREE.Color(hex);
  let state=8321;
  const dice=()=> (state = Math.imul(state,1664525)+1013904223>>>0)/4294967296;
  const R=(a,b)=>a+dice()*(b-a);
  const pick=arr=>arr[Math.floor(dice()*arr.length)];

  // Small, hand drawn leaflet veins, russet eyes and earth crumbs.
  function paint(name,kind) {
    const cv=document.createElement('canvas');
    cv.width=cv.height=256;
    const g=cv.getContext('2d');
    g.fillStyle=kind===0?'#e6e4d9':'#f0efe9';
    g.fillRect(0,0,256,256);
    if(kind===0) {
      g.lineCap='round';
      for (let i=0;i<6;i++) {
        for (const side of [-1,1]) {
          const y=240-33*i+R(-4,4);
          g.beginPath();
          g.moveTo(128,y);
          g.quadraticCurveTo(128+side*43,y-15,128+side*120,max(y-64,2));
          g.strokeStyle='rgba(255,255,196,0.88)';
          g.lineWidth=4; g.stroke();
        }
      }
      g.fillStyle='#ffffef';
      g.beginPath();
      g.moveTo(121,256);g.lineTo(128,4);g.lineTo(135,256);
      g.closePath();g.fill();
    } else {
      const eyes=kind===1;
      for(let i=0;i<(eyes?175:1040);i++) {
        const x=R(1,255), y=R(1,255), radius=R(.45,eyes?3:4);
        g.fillStyle=pick(['#826450','#b58c6f','#ffffff','#8d725a','#fff8e5']);
        g.globalAlpha=R(.05,.36);
        g.beginPath();g.ellipse(x,y,radius,radius*R(.3,.96),R(0,PI),0,TAU);g.fill();
      }
      if (eyes) for(let i=0;i<13;i++) {
        const x=R(5,251), y=R(35,230), a=R(-1,1);
        g.globalAlpha=.64;
        for(const [dy,w,h,tint] of [[3.1,6.8,6.7,'#fffee2'],[0,6.5,6.8,'#774a25'],[.6,3.4,3,'#543222']]) {
          g.fillStyle=tint;g.beginPath();g.ellipse(x,y+dy,w,h,a,0,TAU);g.fill();
        }
      }
    }
    const m=new THREE.CanvasTexture(cv);
    m.name=name;
    m.wrapS=m.wrapT=THREE.RepeatWrapping;
    m.colorSpace=THREE.SRGBColorSpace;
    return m;
  }

  function batch(name,roughness,map=null,twoSided=false) {
    const p=[],c=[],t=[],ix=[];
    return {
      v(P,color,u=0,v=0) {
        p.push(P.x,P.y,P.z); c.push(color.r,color.g,color.b); t.push(u,v);
        return p.length/3-1;
      },
      f(...ids) {ix.push(...ids);},
      build(){
        const geo=new THREE.BufferGeometry();
        for (const [key,arr,n] of [['position',p,3],['color',c,3],['uv',t,2]]) {
          geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
        }
        geo.setIndex(ix);geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({
          name,roughness,map,side:twoSided?THREE.DoubleSide:THREE.FrontSide,vertexColors:true
        });
        patch.add(new THREE.Mesh(geo,mat));
      }
    };
  }
  const dirt=batch('Freshly hilled loam',.99,paint('Loose earth',2));
  const spud=batch('Russet gold potato skin',.78,paint('Potato eyes',1));
  const foliage=batch('Potato leaflets • pale veins',.82,paint('Branching leaflet veins',0),true);
  const stems=batch('Flowering vine • soft stems, violet petals and pollen',.7,null,true);

  // Irregular clay crumbs and broad, slightly pinched potatoes.
  function lump(bag,center,size,shade,around,levels,roughness,angle=0) {
    size.y=Math.min(size.y,center.y);
    const first=bag.v(center.clone().add(V(0,-size.y,0)),shade.clone().multiplyScalar(.60),.5,0);
    const last=bag.v(center.clone().add(V(0,size.y,0)),shade.clone().multiplyScalar(1.08),.5,1);
    const dir=heading(angle), side=heading(angle+PI/2), phase=R(0,TAU);
    let old;
    for (let k=1;k<levels;k++) {
      const y=k/levels, ar=(y-.5)*PI;
      const row=[];
      const bias=R(-.056,.056);
      for(let j=0;j<=around;j++) {
        const a=j*TAU/around;
        const r=cos(ar)*(1+roughness*(sin(3*a+phase+ar)+.6*cos(a*2.0-3*ar)));
        const pt=center.clone()
          .addScaledVector(dir,size.z*r*(cos(a)+bias))
          .addScaledVector(side,size.x*r*(sin(a)+.07*cos(2*ar+phase)))
          .addScaledVector(Y,size.y*(sin(ar)+.06*r*sin(a+phase)));
        const col=shade.clone();
        if(bag===spud)col.lerp(C(0x855031),1.0-min(1,y*y*2.5));
        row.push(bag.v(pt,col.multiplyScalar((.57+.56*y)*R(.92,1.05)),j/around,y));
      }
      for(let j=0;j<around;j++) {
        if(k===1)bag.f(first,row[j+1],row[j]);
        else bag.f(old[j],old[j+1],row[j],row[j],old[j+1],row[j+1]);
        if (k===levels-1)bag.f(row[j],row[j+1],last);
      }
      old=row;
    }
  }

  // Ridged planting beds, not a slab. u and v run between -1 and 1.
  function bed(i,u,v) {
    const z=v*(1.17+.011*cos(6*u+i)-.072*u*u);
    const x=i*.7+.02*sin(v*5+2*i)+u*(.315+.015*cos(7*v+i)-.084*pow(abs(v),8));
    const rise = pow(max(0,1-u*u),1.16)*pow(max(0,1-pow(v,10)),.99);
    const height = .192+.018*sin(v*12+2*i)+.012*sin(17*u+22*v)+.014*cos(v*23+u*8);
    return V(x,rise*height,z);
  }
  function ridge(i) {
    const cols=10, rows=26, grid=[];
    const shade=pick([0x865137,0x935137,0x855339]);
    for (let k=0;k<=rows;k++) {
      const line=[];
      for(let j=0;j<=cols;j++) {
        const u=j/cols*2-1+(j&&j!==cols?R(-.066,.066):0);
        const v=k/rows*2-1+(k&&k!==rows?R(-.021,.021):0);
        const P=bed(i,u,v);
        const crown=sin((v+.711)*PI/.465);
        const value = (.44+.56*min(1,P.y/.17))*R(.81,1.17)*
          (1-.45*max(0,1-2*u*u-crown*crown));
        const col=C(shade).lerp(C(0xb6774b),dice()*.38).multiplyScalar(value);
        line.push(dirt.v(P,col,P.x*1.6,P.z*1.6));
      }
      grid.push(line);
    }
    for (let k=0;k<rows;k++)for (let j=0;j<cols;j++) {
      const a=grid[k][j], b=grid[k+1][j], c=grid[k+1][j+1], d=grid[k][j+1];
      dirt.f(a,b,c,c,d,a);
    }
    const rim=[...grid.map(row=>row[0]),...grid[rows].slice(1),
      ...grid.slice(0,-1).reverse().map(row=>row[cols]),...grid[0].slice(1,-1).reverse()];
    const under=dirt.v(V(i*.7,0,0),C(0x432c24));
    for(let k=0;k<rim.length;k++)dirt.f(under,rim[(k+1)%rim.length],rim[k]);

    for(let k=0;k<67;k++) {
      const u=R(-.94,.94), v=R(-.97,.97), p=bed(i,u,v);
      const s=R(.015,.051);
      lump(dirt,p,V(s,R(.42,.85)*s,R(.74,1.4)*s),C(pick([0xa16a47,0x805137,0x77503c,0xaf7653])),
           5,3,.19,R(0,TAU));
    }
  }

  function tube(points,radii,shade,n=5) {
    let old;
    for(let i=0;i<points.length;i++) {
      const d=points[min(i+1,points.length-1)].clone().sub(points[max(0,i-1)]).normalize();
      const x=d.clone().cross(V(1,0,.3)).normalize();
      const z=x.clone().cross(d);
      const row=[];
      for(let j=0;j<n;j++) {
        const a=j/n*TAU;
        const p=points[i].clone().addScaledVector(x,radii[i]*sin(a)).addScaledVector(z,radii[i]*cos(a));
        row.push(stems.v(p,shade.clone().multiplyScalar(.58+.62*i/(points.length-1))));
      }
      if(i)for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        stems.f(old[j],old[k],row[j],row[j],old[k],row[k]);
      }
      old=row;
    }
  }

  // Creased ovate leaflets in opposite pairs, ending in a larger terminal leaf.
  function leaf(base,angle,len,half,rise,shade) {
    const dir=heading(angle), across=heading(angle+PI/2);
    const camber=R(.17,.31), twist=R(-.35,.35), sweep=R(-.17,.17);
    const p=(t,f,w)=>{
      const side=f*w*half;
      const q=base.clone().addScaledVector(dir,len*t).addScaledVector(across,side+len*sweep*t*t);
      q.y+=rise*t+camber*len*sin(PI*t)-abs(side)*.32+twist*t*side;
      const col=shade.clone().lerp(C(0xcbdd55),.17*pow(t,2));
      const val=(.68+.34*sin(PI*t*.7))*(f===0?1.13:f===1?.86:.98);
      return foliage.v(q,col.multiplyScalar(val),.5+f*.5,t);
    };
    const start=p(0,0,0);
    let old;
    for(const [t,scale] of [[.21,.75],[.44,1],[.65,.84],[.84,.40]]) {
      const row=[p(t,-1,scale*R(.90,1.12)),p(t,0,0),p(t,1,scale)];
      for(let i=0;i<2;i++) {
        if(!old)foliage.f(start,row[i],row[i+1]);
        else foliage.f(old[i],row[i],row[i+1],row[i+1],old[i+1],old[i]);
      }
      old=row;
    }
    const tip=p(1,0,0);
    foliage.f(old[0],tip,old[1],old[1],tip,old[2]);
  }

  function blossom(center,aim,size,cream) {
    const up=aim.normalize();
    const right=up.clone().cross(V(1,0,0)).normalize();
    const front=right.clone().cross(up);
    const mul=(d,h,a)=>center.clone().addScaledVector(up,h*size)
          .addScaledVector(front,d*size*cos(a)).addScaledVector(right,d*size*sin(a));
    const a0=R(0,TAU);
    const middle=stems.v(center,C(0x9b61af));
    const outer=[], inner=[];
    for(let j=0;j<10;j++) {
      const a=a0+j*TAU/10;
      const tip=(j%2===0);
      outer.push(stems.v(mul(tip?1:.56,tip?.18:.35,a),
        C(cream?(tip?0xfffdf2:0xd9c1e7):(tip?0xe4c1ff:0xad78d4))));
      inner.push(stems.v(mul(.32,.12,a),C(cream?0xeedde5:0x9856bf)));
    }
    for(let j=0;j<10;j++) {
      const k=(j+1)%10;
      stems.f(middle,inner[j],inner[k],inner[j],outer[j],outer[k],outer[k],inner[k],inner[j]);
    }
    tube([mul(0,.08,0),mul(0,.51,0),mul(0,.6,0)], [size*.26,size*.18,.001],C(0xffbb17),6);
  }

  function plant(origin,m,flowering) {
    const phase=R(0,TAU);
    const fork=origin.clone().addScaledVector(Y,.065*m).addScaledVector(heading(phase),.02*m);
    const peak=fork.clone().addScaledVector(Y,.19*m).addScaledVector(heading(phase+.35),.045*m);
    tube([origin,fork,peak],[.019,.014,.008],C(0x7b9d3e),6);
    const verdure=[0x48862f,0x377c3a,0x659c29,0x629435,0x307d3e,0x478530];
    for(let n=-3;n<6;n++) {
      const angle=phase+2.4*n+R(-.17,.17);
      const dir=heading(angle), perp=heading(angle+PI/2);
      const radius=m*R(.19,.232)*(n>3?.70:1);
      const tall=m*(n<0?R(.023,.074):R(.092,.177)), arch=m*R(.071,.125);
      const swerve=R(-.041,.041);
      const base=fork.clone().lerp(peak,max(0,n/5));
      const point=t=>base.clone().addScaledVector(dir,radius*t)
        .addScaledVector(perp,swerve*t*t).addScaledVector(Y,t*tall+arch*sin(t*PI*.84));
      tube([base,point(.41),point(.75),point(1)],[.009,.007,.005,.003],C(0x89ae37));
      const col=C(pick(verdure)).multiplyScalar(.82+.084*n);
      for (const side of [-1,1]) {
        const reach=R(.12,.152)*m;
        leaf(point(.41),angle+side*1.39,reach*.90,.045*m,R(-.015,.054),col);
        leaf(point(.75),angle+side*1.02,reach,.053*m,R(-.05,.021),col);
      }
      leaf(point(1),angle+R(-.19,.19),m*R(.152,.192),m*.066,R(-.075,-.018),col);
    }
    if(!flowering)return;
    const umbel=peak.clone().addScaledVector(Y,.229*m).addScaledVector(heading(phase),.03);
    tube([peak,peak.clone().lerp(umbel,.58),umbel],[.007,.005,.004],C(0x809631));
    for(let i=0;i<3;i++) {
      const dir=heading(phase+i*TAU/3), h=R(.02,.074);
      const p=umbel.clone().addScaledVector(dir,.061*m).addScaledVector(Y,h*m);
      tube([umbel,p],[.004,.003],C(0x90aa44));
      blossom(p,dir.multiplyScalar(R(.46,.95)).add(Y),R(.049,.065)*m,flowering===2);
    }
  }

  for(let i=-1;i<=1;i++)ridge(i);
  // A few shoulders of the new crop just breaking through each hill.
  const visible=[
    [-1,-.29,.892,.085],[-1,.07,.922,.063],[-1,.72,.47,.072],
    [-1,-.64,-.34,.070],[-1,.30,-.86,.076],
    [0,.31,.90,.089],[0,-.13,.93,.072],[0,.73,.64,.058],
    [0,.69,-.08,.082],[0,-.71,-.6,.066],[0,.68,-.52,.064],
    [1,-.61,.58,.074],[1,.36,.93,.070],[1,.64,.85,.051],
    [1,.68,.21,.085],[1,.78,.08,.059],[1,.69,-.61,.075],[1,-.19,-.9,.061]
  ];
  for(const [i,u,v,s] of visible) {
    const p=bed(i,u,v);
    p.y-=s*.1;
    const hue=pick([0xd39b4d,0xedb567,0xc88c42,0xd4a159]);
    lump(spud,p,V(s*.92,s*.82,s*1.26),C(hue),10,7,.049,R(-1.2,1.2));
  }
  const blooming=[[2,0,1,2],[0,1,0,1],[1,0,2,0]];
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++) {
    const base=bed(i,R(-.085,.085),-.711+j*.465+R(-.021,.021));
    base.y-=.039;
    plant(base,R(.83,1.06),blooming[i+1][j]);
  }
  dirt.build();spud.build();stems.build();foliage.build();
  return patch;
}
