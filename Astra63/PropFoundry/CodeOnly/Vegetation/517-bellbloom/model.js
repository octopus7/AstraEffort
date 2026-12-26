import * as THREE from 'three';

// 빛나는 종꽃 • the terminal nectaries shine below a fluted five-lobed corolla.
export const view=[.205,.145,1];

export function createProp(){
  const plant=new THREE.Group();
  plant.name='빛나는 종꽃';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0), Z=V(0,0,1);
  const {cos,sin,PI,pow,min,max}=Math, tau=PI*2;
  const C=c=>new THREE.Color(c);
  const lerp=THREE.MathUtils.lerp;
  const point=(p,c,w)=>({p,c:C(c),w});
  let seed=642053;
  const rand=(a=0,b=1)=>{seed=(seed*1664525+1013904223)>>>0;return lerp(a,b,seed/4294967296);};
  const layers=[];
  function finish(name,roughness,emissive=0,metalness=0){
    const mat=new THREE.MeshStandardMaterial({name,roughness,emissive,metalness,vertexColors:true,side:THREE.DoubleSide});
    const layer={mat,position:[],colors:[],uv:[],wind:[],index:[],seams:[]};
    layers.push(layer);
    return layer;
  }
  const stem=finish('Sea green grooved stems',.72);
  const leaf=finish('Satin jade leaves and folded sepals',.62);
  const petal=finish('Indigo bell petals',.46,0x0c1241);
  const rim=finish('Luminous aqua petal hems',.42,0x0d9cbb);
  const throat=finish('Moonlit bell interior',.56,0x22617a);
  const calyx=finish('Golden filaments',.46,0x844306,.15);
  const honey=finish('Luminous nectar pearls',.32,0xe85f05);
  const stars=finish('Star markings in petal tissue',.48,0x8fe8dd);
  // Work in centimetres. Each vertex carries its branch-relative bend weight.
  function put(m,node,u,v){
    m.position.push(node.p.x*.01,node.p.y*.01,node.p.z*.01);
    m.colors.push(...node.c.toArray());m.uv.push(u,v);m.wind.push(node.w);
    return m.wind.length-1;
  }
  function patch(m,rows,closed=false){
    const start=m.wind.length,h=rows.length,w=rows[0].length+(closed?1:0);
    for(let i=0;i<h;i++){
      for(let j=0;j<w;j++){
        put(m,rows[i][j%rows[i].length],j/(w-1),i/(h-1));
        if(i<h-1&&j<w-1){
          const a=start+i*w+j;
          m.index.push(a,a+1,a+w,a+w,a+1,a+w+1);
        }
      }
      if(closed)m.seams.push([start+i*w,start+i*w+w-1]);
    }
  }
  function basis(dir){
    const u=dir.clone().cross(Math.abs(dir.z)>.92?Y:Z).normalize();
    const v=dir.clone().cross(u);
    return a=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
  }
  const path=coords=>new THREE.CatmullRomCurve3(coords.map(p=>p.isVector3?p:V(...p)));
  function sweep(m,centerline,from,to,r1,r2,lo,hi,n=7,k=10){
    const frames=centerline.computeFrenetFrames(k,false),rows=[];
    for(let i=0;i<=k;i++){
      const t=i/k,p=centerline.getPointAt(t);
      const row=[];
      for(let j=0;j<n;j++){
        const a=tau*j/n, d=frames.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[i],sin(a));
        const r=lerp(r1,r2,t)*(1+.066*cos(3*a+2*t));
        const color=C(lo).lerp(C(hi),t).multiplyScalar(.83+.21*d.y+.14*sin(a*3+t));
        const pt=p.clone().addScaledVector(d,r);
        pt.y=max(0,pt.y);
        row.push(point(pt,color,lerp(from,to,t)));
      }
      rows.push(row);
    }
    patch(m,rows,true);
  }
  // Blades have a hollow crease either side of a raised midrib. A gradual
  // twist makes the pale edge alternate with the cooler lower face.
  function blade(points,width,normal,w0,w1,mode=0){
    const curve=new THREE.CubicBezierCurve3(...points.map(p=>p.isVector3?p:V(...p)));
    const k=mode===2?5:10, bend=rand(-.68,.68), hue=rand();
    const ridge=mode===2?[-1,-.16,0,.16,1]:[-1,-.91,-.066,0,.066,.91,1];
    const dark=C(0x073b37).lerp(C(0x145353),hue);
    const mid=C(mode===2?0x197e73:0x0f775d).lerp(C(mode===2?0x409968:0x55a03f),hue);
    const warm=C(mode===2?0x88cad1:0x75bc57).lerp(C(0xbedc65),hue);
    const rows=[];
    for(let i=0;i<=k;i++){
      const t=i/k, p=curve.getPoint(t),dir=curve.getTangent(t);
      const right=dir.clone().cross(normal).normalize().applyAxisAngle(dir,bend*t);
      const up=right.clone().cross(dir).normalize();
      const half=width*(.016+pow(sin(PI*t),.82)*(1.16-.44*t)+.133*(1-t));
      const middle=dark.clone().lerp(mid,min(1,t*1.85)).lerp(warm,pow(t,3.1)*.84);
      const row=[];
      for(const u of ridge){
        const a=Math.abs(u);
        const notch=1-.08*pow(max(0,sin(t*18+u*2)),4);
        const p2=p.clone().addScaledVector(right,u*half*notch)
          .addScaledVector(up,half*(.26*a*a+(a===0?.13:0)+.09*sin(7*t+u*2)));
        p2.y=max(0,p2.y);
        let color=middle.clone().multiplyScalar(u<0?.74:1);
        if(a===0) color.lerp(warm,.39+.15*t);
        else if(a===1)color.lerp(warm,.25*t+.09);
        row.push(point(p2,color,lerp(w0,w1,t)));
      }
      rows.push(row);
    }
    patch(leaf,rows);
  }
  // Staggered rosette, broad arching outer foliage and upright new growth.
  for(let i=0;i<12;i++){
    const a=2.39996*i+.68;
    const d=V(cos(a),0,sin(a)),side=V(-d.z,0,d.x);
    const reach=rand(23,34)*(i<7?1:.69), h=rand(11,20)+(i>=7?12:0);
    const offset=rand(-7.6,7.6);
    const at=(r,y,b)=>d.clone().multiplyScalar(r*reach).addScaledVector(Y,y).addScaledVector(side,b);
    blade([at(.018,0,0),at(.2,h*.74,offset*.3),at(.71,h*1.53,offset),at(1,h*.46+rand(1,8),offset*.46)],
      rand(3.5,5.22),Y,0,1);
  }
  const mains=[
    [[0,0,0],[-3,18,0],[-5,41,-2],[-3,62,-4],[-3.6,79,-3],[-7.3,88.7,-2],
      [-12.7,93.2,-.3],[-18,94.35,1.14],[-22.5,92.72,2.5],[-25.5,86,4]],
    [[0,0,0],[6.4,19,-1],[11,35,-4],[19.4,52,-4],[26,53,-2],[30.5,47,1]],
    [[-.4,0,0],[-6,14,2],[-16,28,2],[-24,33.4,5],[-29,29.7,8]]
  ].map(path);
  const peak=[.74,.57,.45];
  for(let i=0;i<3;i++)
    sweep(stem,mains[i],0,peak[i],1.065-i*.14,.4,0x103e33,0x9ebd43,8,i?27:56);
  const twig=(parent,u,coords,end,thick=.53)=>{
    const a=mains[parent].getPointAt(u);
    const p=path([a,...coords]);
    sweep(stem,p,peak[parent]*u,end,thick,.32,0x1c6d4e,0xbac855,6,21);
    return p;
  };
  const high=twig(0,.58,[[.4,72,-.7],[9.3,77,2],[14.2,72,5]],.655,.7);
  const middle=twig(0,.375,[[-10,51,1],[-15,57,6],[-16.5,52,9.9]],.55,.61);
  const low=twig(1,.352,[[7.8,34,6],[9,40,12],[6.3,38.6,16]],.44,.62);
  const budA=twig(0,.704,[[3.5,87,-4],[10.7,91,-4],[16.1,88,-1]],.76);
  const budB=twig(1,.836,[[28.8,57.8,-3.85],[34.1,60.5,-3.2],[38.2,57.5,-1]],.61);
  const sprout=(which,t,side,length,lift,depth,width)=>{
    const b=mains[which].getPointAt(t),w=peak[which]*t;
    const p=(a,h,z)=>b.clone().add(V(side*a*length,h,z));
    blade([b,p(.25,lift*.36,depth*.3),p(.81,lift*1.49,depth*.84),p(1,lift,depth)],
      width,V(side*.13,.53,.79).normalize(),w,min(1,w+.45),1);
  };
  sprout(0,.16,-1,16,12,-7,3.62);
  sprout(0,.277,1,11.7,13,5,3.53);
  sprout(0,.439,1,12.5,14,-4,2.59);
  sprout(0,.571,-1,12.5,9.7,-3,2.16);
  sprout(0,.682,-1,6.92,8.2,-5,1.68);
  sprout(1,.237,1,16.3,13.8,-5,3.56);
  sprout(1,.471,1,9.4,9.8,2,2.38);
  sprout(2,.356,-1,15.2,6.6,-3.7,2.96);
  // Irregular lanterns on smoothly tapered filaments.
  function pearl(at,d,r,len,w,small=false){
    const side=basis(d),n=small?5:8;
    const profile=small?[[0,.33],[.45,1],[.84,.72],[1,.021]]:
      [[0,.14],[.27,.62],[.58,1],[.82,.84],[.96,.44],[1,.03]];
    const rows=profile.map(([t,rad])=>Array.from({length:n},(_,i)=>{
      const pos=at.clone().addScaledVector(d,len*t).addScaledVector(side(tau*i/n),rad*r);
      const color=C(0xf76514).lerp(C(0xffd362),t);
      return point(pos,color,min(1,w+.016*t));
    }));
    patch(honey,rows,true);
  }
  function blossom(branch,dir,l,w,bud=false){
    const cap=branch.getPointAt(1);
    const down=V(...dir).normalize(),radial=basis(down),phase=rand()*tau;
    const offset=rand(-.04,.04);
    const reach=t=>min(1,w+(1-w)*t*.81);
    const local=(t,a,r)=>cap.clone().addScaledVector(down,t*l).addScaledVector(radial(a),r*l);
    // Five narrow hooked sepals leave a little space for the translucent petal ribs.
    for(let i=0;i<5;i++){
      const a=i*tau/5+phase;
      blade([local(-.048,a,.001),local(.012,a,bud?.245:.3),local(.153,a,bud?.29:.47),
        local(.365,a+.22,bud?.325:.466)],l*.139,radial(a),w,reach(.485),2);
    }
    if(bud){
      const rings=[[0,.1],[.13,.23],[.38,.292],[.66,.241],[.87,.142],[1,.015]];
      const rows=rings.map(([t,r])=>Array.from({length:15},(_,j)=>{
        const a=tau*j/15+phase;
        const c=C(0x29205b).lerp(C(0x7769de),t).lerp(C(0x61d6d1),t*t);
        if(j%3===0)c.lerp(C(0x80e6db),.24);
        return point(local(t,a+.44*t,r*(j%3===0?.91:1)),c,reach(t));
      }));
      patch(petal,rows,true);
      return;
    }
    // A rolled lip and a second, open, inner wall keep each bell readable from below.
    const rings=[
      [.0,.091,0x2a1c51],[.062,.244,0x4b318a],[.185,.359,0x5533a6],
      [.367,.387,0x5449d4],[.559,.379,0x346dea],[.702,.392,0x188bdb],
      [.821,.446,0x15b8d9],[.893,.53,0x49e9d6],[.885,.594,0x9af8da],
      [.92,.592,0xc0fff4],[.922,.52,0x48e4dd],[.831,.417,0x22a9d6],
      [.656,.359,0x4998d5],[.317,.328,0x9379d3],[.1,.129,0xf5b36a]
    ];
    const n=30;
    const rows=rings.map(([t,r,tone],i)=>Array.from({length:n},(_,j)=>{
      const u=tau*j/n, a=u+phase+.111*t, lobe=(1+cos(5*u))*.5;
      const flap=i>=7&&i<=10, d=flap?1:Math.max(0,(t-.45)/.43);
      const lift=d*(.158*pow(lobe,.73)-.054+offset*sin(a*2));
      const radius=r*(1+.072*cos(5*u)-.02*sin(2*u)+.047*sin(a+2*t));
      const pos=local(t+lift,a,radius);
      const color=C(tone).multiplyScalar(.65+.32*lobe+.093*sin(3*u+t));
      if(j%6===0&&i>=1&&i<=6) color.lerp(C(0xa9ffdf),.14*t);
      if(flap) color.lerp(C(0x9ffded),lobe*.34);
      return point(pos,color,reach(t+lift));
    }));
    patch(petal,rows.slice(0,8),true);
    patch(rim,rows.slice(7,11),true);
    patch(throat,rows.slice(10),true);
    // Inlaid four-point specks are tangent to each lobe, never free-floating.
    for(let i=0;i<5;i++){
      const j=6*i;
      const node=rows[4][j],up=rows[5][j].p.clone().sub(rows[3][j].p).normalize();
      const cross=rows[4][(j+1)%n].p.clone().sub(rows[4][(j+n-1)%n].p).normalize();
      const outward=radial(tau*j/n+phase+.06);
      const pos=node.p.clone().addScaledVector(outward,.029);
      const center=put(stars,point(pos,0xfaffff,node.w),.5,.5);
      for(let k=0;k<8;k++){
        const s=k%2?.34:1, a=k*tau/8;
        const p=pos.clone().addScaledVector(cross,l*.033*cos(a)*s).addScaledVector(up,l*.072*sin(a)*s);
        put(stars,point(p,0xb8fff2,node.w),.5+.5*cos(a),.5+.5*sin(a));
        stars.index.push(center,center+1+k,center+1+(k+1)%8);
      }
      for(const side of [-1,1]){
        const idx=(j+side+n)%n,top=rows[5][idx];
        const p=top.p.clone().addScaledVector(outward,.019);
        const corners=[[0,1],[1,0],[0,-1],[-1,0]].map(([dx,dy])=>put(stars,
          point(p.clone().addScaledVector(cross,l*.011*dx).addScaledVector(up,l*.017*dy),0xa8fff2,top.w),
          (dx+1)*.5,(dy+1)*.5));
        stars.index.push(corners[0],corners[1],corners[2],corners[2],corners[3],corners[0]);
      }
    }
    for(let i=0;i<4;i++){
      const a=phase+tau*i/4;
      const A=local(.15,a,.08),B=local(.94+rand(-.04,.046),a,.225);
      sweep(calyx,path([A,B]),reach(.15),reach(.94),l*.018,l*.014,0xef832d,0xffdb56,4,1);
      pearl(B,down,l*.046,l*.145,reach(.94),true);
    }
    const axis=down.clone().lerp(V(0,-1,0),.31).normalize();
    const link=local(.468,0,0),tip=link.clone().addScaledVector(axis,.65*l);
    sweep(calyx,path([cap,link,tip]),w,reach(1.1),.47,.255,0xf48029,0xffdda3,6,4);
    pearl(tip,axis,l*.103,l*.29,reach(1.1));
  }
  blossom(mains[0],[-.34,-.81,.49],16.4,peak[0]);
  blossom(high,[.32,-.77,.54],15.3,.655);
  blossom(middle,[-.095,-.87,.53],13.1,.55);
  blossom(mains[1],[.41,-.79,.49],14.7,peak[1]);
  blossom(low,[-.29,-.74,.65],11.15,.44);
  blossom(mains[2],[-.43,-.83,.37],10.9,peak[2]);
  blossom(budA,[.74,-.81,.57],10.15,.76,true);
  blossom(budB,[.61,-1,.35],8.8,.61,true);
  blade([[.2,0,0],[.46,12.5,11],[12.3,15.7,14],[16.5,8.44,20]],4.03,Y,0,1);
  blade([[-.2,0,0],[-3.49,7.5,9],[-15.7,15.8,14],[-21.6,6.2,15]],3.88,Y,0,1);
  for(const m of layers){
    const g=new THREE.BufferGeometry();
    for(const [key,array,size] of [['position',m.position,3],['color',m.colors,3],['uv',m.uv,2],['windWeight',m.wind,1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
    }
    g.setIndex(m.index);g.computeVertexNormals();
    const n=g.attributes.normal;
    for(const [i,j] of m.seams){
      const v=V(n.getX(i)+n.getX(j),n.getY(i)+n.getY(j),n.getZ(i)+n.getZ(j)).normalize();
      n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(j,v.x,v.y,v.z);
    }
    const mesh=new THREE.Mesh(g,m.mat);
    mesh.name=m.mat.name;plant.add(mesh);
  }
  return plant;
}
