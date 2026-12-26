import * as THREE from 'three';

// 거대 대황 • Gunnera. The crown of the rhizome sits on y = 0.
// Petiole, lamina and veins meet at the same wind weight at each leaf's sinus.
export const view=[.16,.429,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='거대 대황';
  const {PI,cos,sin,abs,min,max,pow}=Math, tau=2*PI;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z),Y=v(0,1,0);
  const clamp=t=>max(0,min(1,t));
  const mix=(a,b,t,k=1)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp(t)).multiplyScalar(k);
  const ring=(n,f)=>Array.from({length:n},(_,j)=>f(j,tau*j/n));
  const pools=[];
  function surface(name,roughness) {
    const xyz=[],rgb=[],uv=[],wind=[],indices=[];
    const mesh={
      pt(p,c,w,u=.5,t=.5) {
        xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uv.push(u,t);wind.push(clamp(w));
        return wind.length-1;
      },
      band(a,b,closed=false) {
        for(let i=0;i<a.length-(closed?0:1);++i) {
          const j=(i+1)%a.length;
          indices.push(a[i],b[i],b[j],a[i],b[j],a[j]);
        }
      },
      fan(i,row,closed=true) {
        for(let j=0;j<row.length-(closed?0:1);++j)indices.push(i,row[j],row[(j+1)%row.length]);
      }
    };
    pools.push(()=>{
      const g=new THREE.BufferGeometry();
      g.setIndex(indices);
      for(const [key,array,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(array,n));
      g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
      const m=new THREE.Mesh(g,mat);m.name=name;root.add(m);
    });
    return mesh;
  }
  const blades=surface('Quilted giant rhubarb foliage',.69);
  const petioles=surface('Prickly rose petioles and ribs',.71);
  const buds=surface('Russet inflorescences and crown scales',.84);

  // Thorny, grooved stalks flare out of a stout central crown.
  function stalk(end,size,seed,weight) {
    const radial=v(end.x,0,end.z).normalize(), across=radial.clone().cross(Y);
    const base=radial.clone().multiplyScalar(.102).addScaledVector(Y,.074);
    const curve=new THREE.CubicBezierCurve3(base,
      v(end.x*.21,end.y*.38,end.z*.21).addScaledVector(across,.098*sin(seed*4)),
      v(end.x*.93,end.y*.64,end.z*.93).addScaledVector(across,.07*cos(seed)),end);
    let previous;
    const getWeight=t=>weight*t*t;
    const radius=t=>(.053+.028*size)*(1-.53*t+.105*cos(6*t));
    for(let i=0;i<=8;++i) {
      const t=i/8,p=curve.getPoint(t),dir=curve.getTangent(t);
      const normal=across.clone().cross(dir).normalize(),side=dir.clone().cross(normal);
      const row=ring(8,(j,a)=>{
        const n=side.clone().multiplyScalar(cos(a)).addScaledVector(normal,sin(a));
        const q=p.clone().addScaledVector(n,radius(t)*(1+.105*(j%2)));
        const c=mix(0x873125,0x809937,t*t+.095*cos(j*4+seed),.59+.19*t+.27*(j%2));
        return petioles.pt(q,c,getWeight(t),j/8,t);
      });
      if(previous)petioles.band(previous,row,true);
      else petioles.fan(petioles.pt(p,new THREE.Color(0x563528),0),row);
      previous=row;
    }
    petioles.fan(petioles.pt(end,new THREE.Color(0xb9bd5f),weight),previous.slice().reverse());
    for(let i=0;i<16;++i) {
      const t=.11+.83*i/16,a=seed+2.399*i;
      const p=curve.getPoint(t),dir=curve.getTangent(t);
      const side=across.clone().cross(dir).normalize();
      const n=side.clone().multiplyScalar(sin(a)).addScaledVector(dir.clone().cross(side),cos(a));
      const b=n.clone().cross(dir),r=radius(t);
      p.addScaledVector(n,r*.92);
      const row=ring(4,(k,u)=>petioles.pt(p.clone().addScaledVector(dir,.27*r*cos(u)).addScaledVector(b,.19*r*sin(u)),
        mix(0x823527,0xb65929,t),getWeight(t),k/4,0));
      const point=p.clone().addScaledVector(n,(.58+.17*cos(i*3))*r).addScaledVector(dir,-.3*r);
      petioles.fan(petioles.pt(point,new THREE.Color(0xe6b95f),getWeight(t),.5,1),row);
    }
  }

  // Broad kidney-shaped blades with nine major veins. Independent perimeter and
  // fold perturbations keep the lobes of neighbouring leaves from matching.
  const palette=[
    [0x0c392e,0x236135,0x5b8e2b,0x9ab946],
    [0x0d342e,0x185e43,0x408538,0x8da945],
    [0x173b27,0x3a6926,0x74942c,0xabbf40],
    [0x284d24,0x5d8827,0x9db639,0xc5cc5b]
  ];
  function leaf(x,y,z,size,azimuth,lift,roll,age,seed,fold,sections=8) {
    const hub=v(x,y,z),windBase=.155+.16*y;
    stalk(hub,size,seed,windBase);
    const F=v(sin(azimuth)*cos(lift),sin(lift),cos(azimuth)*cos(lift));
    const side=v(cos(azimuth),0,-sin(azimuth));
    const L=side.clone().multiplyScalar(cos(roll)).addScaledVector(F.clone().cross(side),sin(roll));
    const N=F.clone().cross(L);
    const [dark,mid,light,lime]=palette[age];
    const extent=[.593,.788,.951,.99,1.04,.98,.952,.803,.583];
    const depths=[0,.202,.426,.644,.813,.938,1];
    const lobes=9, count=sections*lobes;
    const anchor=blades.pt(hub,mix(mid,lime,.47),windBase,.5,.319);
    let previous;
    const grid=[];
    for(let i=1;i<depths.length;++i) {
      const t=depths[i],row=[];
      const path=[];
      for(let j=0;j<=count;++j) {
        const h=j/sections, k=min(8,Math.floor(h)), f=h-k;
        const a=-3.004+6.008*h/lobes+.032*sin(h*2.78+seed)*t+.047*sin(3.5*t+seed)+.018*sin(2.3*j+seed)*sin(t*PI);
        const belly=sin(PI*f), primary=pow(belly,9);
        const length=extent[k]*(1+.069*cos(k*8.41+seed));
        const adjacent=extent[max(0,min(8,k+(f<.5?-1:1)))];
        const lobe=length*(.813+.171*pow(belly,.66))+(.006+.061*(1-belly))*sin(h*4.18+seed);
        const smoothEdge=THREE.MathUtils.lerp(lobe,min(length,adjacent)*.797,pow(1-belly,4));
        const bowl=.806+.213*cos(a)+.093*sin(a)**2;
        const edge=(j===0||j===count)?.084:THREE.MathUtils.lerp(bowl,smoothEdge,.73*t*t);
        const tooth=.034*((j+sections/2)%2?-1:1)+.013*sin(j*4+seed);
        const r=t*edge*(1+pow(t,7)*tooth+.023*sin(j*1.3+seed)*t);
        const u=r*sin(a),w=r*cos(a);
        const wave=.023*sin(4*a+seed)+.045*cos(7*a+seed+t*1.29);
        const wrinkle=.024*cos(j*1.15+t*12+seed)+.037*sin(7.4*j+17*t);
        const cup=fold*u*u+.135*r+.149*sin(PI*r)-.146*pow(r,4);
        const fan=.133*belly-.102*primary-.042;
        const curl=pow(t,6)*(.086*sin(4.8*a+seed)+.021*cos(3.68*j+seed));
        const height=cup+(fan+wave+wrinkle)*r*1.37+curl;
        const p=hub.clone().addScaledVector(F,size*w).addScaledVector(L,size*u*(1-.23*fold))
          .addScaledVector(N,size*height);
        const weight=windBase+(1-windBase)*pow(t,.95)*(.83+.17*length);
        const brightness=.19*sin(4.3*h+seed)+.13*cos(11.2*h+8*t+seed)+.133*sin(j*5+t*20);
        const c=mix(dark,mid,.36+.47*t+.46*belly-.37*primary+brightness);
        c.lerp(new THREE.Color(light),clamp(.59*t+.17*belly-.23*primary+brightness));
        if(i===6)c.lerp(new THREE.Color(lime),.12+.081*sin(j*2));
        if(i===1)c.lerp(new THREE.Color(lime),.14);
        c.multiplyScalar(.79+.083*sin(seed+t*8));
        row.push(blades.pt(p,c,weight,.5+u*.52,.319+w*.61));
        path.push({p,weight});
      }
      if(previous)blades.band(previous,row);
      else blades.fan(anchor,row,false);
      previous=row;grid.push(path);
    }

    // Sculpted main veins are pale and narrow above, broad and salmon-tinged below.
    for(let k=0;k<lobes;++k) {
      const j=k*sections+sections/2;
      const a=-3.004+6.008*(k+.5)/lobes;
      const tangent=L.clone().multiplyScalar(cos(a)).addScaledVector(F,-sin(a));
      let old;
      for(let i=0;i<depths.length;++i) {
        const t=depths[i];
        const {p,weight}=i?grid[i-1][j]:{p:hub,weight:windBase};
        const width=(.0017+.019*pow(1-t,1.27))*size;
        const edge=sign=>i?p.clone().lerp(grid[i-1][j+sign].p,min(.45,width/p.distanceTo(grid[i-1][j+sign].p))).addScaledVector(N,.002*size):
          p.clone().addScaledVector(tangent,sign*width*.61);
        const row=[edge(-1),p.clone().addScaledVector(N,.52*width),edge(1),p.clone().addScaledVector(N,-1.86*width)]
          .map((q,r)=>{
            const c=r===3?mix(0xb56538,0xafb84f,t):mix(0xacbe52,light,t*.91,r===1?1:.79);
            return petioles.pt(q,c,weight,r/4,t);
          });
        if(old)petioles.band(old,row,true);old=row;
      }
      for(const s of [-1,1]) {
        if(size<.84)continue;
        old=null;
        for(let i=0;i<4;++i) {
          const m=j+s*min(sections/2-1,i),{p,weight}=grid[i+1][m];
          if(i>0 && s<0) {
            const middle=grid[i][m].p.clone().lerp(grid[i+1][m+1].p,.5);
            const half=[-1,1].map(q=>petioles.pt(middle.clone().addScaledVector(tangent,size*q*(.0074-.00175*i)).addScaledVector(N,.003*size),
              mix(lime,mid,.38+.12*i),(grid[i][m].weight+grid[i+1][m+1].weight)/2,.5+.5*q,(i-.5)/3));
            petioles.band(old,half);old=half;
          }
          const width=size*(.0065-.00194*i);
          const row=[-1,1].map(q=>petioles.pt(p.clone().addScaledVector(tangent,width*q).addScaledVector(N,.003*size),
            mix(lime,mid,.41+.16*i),weight,.5+.5*q,i/3));
          if(old)petioles.band(old,row);old=row;
        }
      }
    }
  }
  leaf(-.352,1.653,-.386,1.11,-2.835,.752,-.141,0,1.57,.114,10);
  leaf(.871,1.383,-.287,1.086,2.062,.381,.213,2,3.18,.159,10);
  leaf(-.965,1.105,.096,1.069,-1.183,-.104,-.249,0,6.414,.156,10);
  leaf(1.019,.788,.687,.95,.961,-.139,.313,1,2.158,.226);
  leaf(-.679,.595,.847,.747,-.489,-.098,-.126,2,5.38,.186,6);
  leaf(-.746,.711,-.707,.804,-2.483,.251,.041,1,4.02,.136,6);
  leaf(.398,.576,-.882,.756,2.829,.093,.094,0,9.54,.178,6);
  leaf(.366,.998,.246,.392,2.963,.947,.116,3,7.33,.81,6);

  // Dense branching flower spikes grow directly from the rhizome.
  function plume(start,end,radius,levels,arms,seed) {
    const axis=end.clone().sub(start).normalize(),x=axis.clone().cross(v(0,0,1)).normalize(),z=x.clone().cross(axis);
    const center=t=>start.clone().lerp(end,t).addScaledVector(x,.026*sin(t*PI));
    const weight=t=>.25*t*t;
    let old;
    for(let j=0;j<=levels;++j) {
      const t=j/levels,p=center(t),r=radius*(.354-.322*pow(t,1.9));
      const row=ring(8,(i,a)=>buds.pt(p.clone().addScaledVector(x,r*cos(a)).addScaledVector(z,r*sin(a)),
        mix(0x8f3822,0xb97723,t),weight(t),i/8,t));
      if(old)buds.band(old,row,true);
      old=row;
      if(!j)continue;
      const h=.133+.836*(j-1)/levels;
      for(let i=0;i<arms;++i) {
        const a=seed+tau*i/arms+j*2.391;
        const n=x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a));
        const cross=n.clone().cross(axis);
        const len=radius*(.93-.766*pow(h,1.7))*(1+.093*cos(i*7+j));
        const p=center(h).addScaledVector(n,r*.68);
        let previous;
        for(const [d,w] of [[0,.65],[.58,1]]) {
          const row=ring(4,(l,b)=>{
            const q=p.clone().addScaledVector(n,len*d).addScaledVector(axis,len*(.22+.64*h)*d);
            const rad=(.271-.113*h)*radius*w;
            q.addScaledVector(cross,cos(b)*rad).addScaledVector(axis,sin(b)*rad*.74);
            const c=mix(0x631523,0xf36723,.09+.37*d+.43*h,.75+.14*cos(j*17+i)+.09*sin(b));
            return buds.pt(q,c,weight(h),i/arms,h);
          });
          if(previous)buds.band(previous,row,true);
          previous=row;
        }
        const tip=p.clone().addScaledVector(n,len).addScaledVector(axis,len*(.39+.8*h));
        buds.fan(buds.pt(tip,mix(0xa92922,0xffb541,h*.77+.16*cos(i*5+j)),weight(h),i/arms,h),previous);
      }
    }
    buds.fan(buds.pt(end.clone().addScaledVector(axis,radius*.168),new THREE.Color(0xe69a41),.25),old);
  }
  plume(v(.035,.178,.069),v(.095,1.269,.731),.177,14,8,2.04);
  plume(v(-.03,.118,.082),v(-.262,.879,.594),.132,10,7,3.23);
  // Persistent brown sheaths, with coppery scales protecting new shoots.
  let old;
  for(const [h,r,k] of [[0,.168,.13],[.071,.192,.24],[.174,.18,.48],[.275,.097,.69],[.309,.046,.74]]) {
    const row=ring(14,(i,a)=>buds.pt(v(r*cos(a),h,r*sin(a)),mix(0x48291e,0x90552a,k+.09*sin(6*i)),0,i/14,h*3));
    if(old)buds.band(old,row,true);
    else buds.fan(buds.pt(v(0,0,0),new THREE.Color(0x452617),0),row);
    old=row;
  }
  for(let i=0;i<23;++i) {
    const a=i*2.399,h=.196+.152*(.5+.5*sin(i*15.36));
    const r=v(cos(a),0,sin(a)),s=r.clone().cross(Y);
    let previous;
    for(const [t,w,d] of [[0,.041,.14],[.37,.064,.194],[.8,.029,.226],[1,.002,.272]]) {
      const row=[-1,0,1].map(j=>{
        const q=r.clone().multiplyScalar(d+.017*(1-abs(j))).addScaledVector(Y,.018+t*h)
          .addScaledVector(s,w*j+.067*t*t*sin(i*4));
        return buds.pt(q,mix(0x54251a,0xc06d32,.73*t+.16*(1-abs(j))),.125*t,j*.5+.5,t);
      });
      if(previous)buds.band(previous,row);
      previous=row;
    }
  }
  pools.forEach(f=>f());
  return root;
}
