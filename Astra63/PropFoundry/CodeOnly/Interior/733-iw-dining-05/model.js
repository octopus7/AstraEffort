import * as THREE from 'three';

export const view=[.404,.297,1];

// The centre tankard's cast lid opens about its actual hinge pin.
export function setState(root,active) {
  root.getObjectByName('Centre tankard lid').rotation.z=active?-.82:0;
}

export function createProp() {
  // The cabinetmaker's dimensions and turning profiles below use mm.
  // Positions and pivot translations are converted to metres on output.
  const group=new THREE.Group(), bins=new Map();
  const pi=Math.PI, sin=Math.sin, cos=Math.cos;
  let seed=7331897;
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const color=(hex,gain=1)=>new THREE.Color(hex).multiplyScalar(gain);
  const pick=(a,v=.08)=>color(a[Math.floor(a.length*random())],1+v*(random()-.5));
  function finish(name,roughness,metalness=0,map=null) {
    return new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map});
  }
  let parent=group;
  function part(name,x,y,z,f) {
    const previous=parent, obj=new THREE.Group();
    obj.name=name;
    obj.position.set(x/1000,y/1000,z/1000);
    previous.add(obj);
    parent=obj; f(obj); parent=previous;
    return obj;
  }

  // Build triangle batches per finish, retaining separate local pivots.
  function face(m,c,points,gain=1,ns=null,st=null) {
    if(!bins.has(parent)) bins.set(parent,new Map());
    const list=bins.get(parent);
    if(!list.has(m)) list.set(m,{p:[],n:[],uv:[],rgb:[]});
    const d=list.get(m);
    const [a,b,e]=points;
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const u=e[0]-a[0],v=e[1]-a[1],w=e[2]-a[2];
    const n=[y*w-z*v,z*u-x*w,x*v-y*u], length=Math.hypot(...n);
    if(length<1e-11) return;
    for(let i=0;i<3;i++) n[i]/=length;
    const axis=n.map(Math.abs), major=axis.indexOf(Math.max(...axis));
    function write(i) {
      const p=points[i];
      d.p.push(p[0]/1000,p[1]/1000,p[2]/1000); d.n.push(...(ns?ns[i]:n));
      if(st) d.uv.push(st[i][0]/350,st[i][1]/350);
      else d.uv.push(p[major===0?2:0]/350,p[major===1?2:1]/350);
      d.rgb.push(c.r*gain,c.g*gain,c.b*gain);
    }
    for(let i=2;i<points.length;i++) {write(0);write(i-1);write(i);}
  }
  function join(m,c,from,to,gain=1) {
    for(let i=0;i<from.length;i++) {
      const j=(i+1)%from.length;
      face(m,c,[from[i],from[j],to[j],to[i]],gain);
    }
  }
  const id=p=>p;
  function box(m,c,x,y,z,width,height,depth,b=0,frame=id) {
    const w=width/2,h=height/2,d=depth/2;
    const ring=(l,i)=>[[x-w+i,y-h+i,l],[x+w-i,y-h+i,l],[x+w-i,y+h-i,l],[x-w+i,y+h-i,l]].map(frame);
    const a=ring(z-d,b),q=ring(z+d,b);
    face(m,c,[...a].reverse());face(m,c,q);
    if(!b) join(m,c,a,q);
    else {
      const l=ring(z-d+b,0),r=ring(z+d-b,0);
      join(m,c,a,l,1.055);join(m,c,l,r);join(m,c,r,q,1.055);
    }
  }
  const top=([x,y,z])=>[x,z,-y];
  function slab(m,c,x,y,z,w,h,d,b=0,f=id) {
    box(m,c,x,-z,y,w,d,h,b,p=>f(top(p)));
  }
  function circle(m,c,x,y,z,r,d,n=16,f=id) {
    const ring=l=>Array.from({length:n},(_,j)=>f([x+r*cos(j*2*pi/n),y+r*sin(j*2*pi/n),l]));
    const a=ring(z-d/2),b=ring(z+d/2);
    face(m,c,[...a].reverse());face(m,c,b);join(m,c,a,b);
  }
  // Profile pairs are [elevation, radius]. A third or fourth value sets
  // the material or the tint of the strip that arrives at that course.
  function turn(m,c,profile,count,begin=-pi,end=pi,frame=id,shaded=true) {
    for(let step=1;step<profile.length;step++) {
      const [lo,a]=profile[step-1], [hi,b,mat=m,col=c]=profile[step];
      const len=Math.hypot(hi-lo,b-a), slope=(hi-lo)/len, dr=(a-b)/len;
      const p=(angle,r,h)=>frame([r*sin(angle),h,r*cos(angle)]);
      const norm=t=>[slope*sin(t),dr,slope*cos(t)];
      for(let i=0;i<count;i++) {
        const t=begin+(end-begin)*i/count,s=begin+(end-begin)*(i+1)/count;
        let pts=[p(t,a,lo),p(s,a,lo),p(s,b,hi),p(t,b,hi)];
        let ns=[norm(t),norm(s),norm(s),norm(t)];
        const st=(angle,r,h)=>Math.abs(hi-lo)<Math.abs(b-a)?
          [r*sin(angle),r*cos(angle)]:[(angle-begin)*Math.max(a,b),h];
        let uv=[st(t,a,lo),st(s,a,lo),st(s,b,hi),st(t,b,hi)];
        if(a===0||b===0) {
          const k=a===0?1:3;
          pts.splice(k,1);ns.splice(k,1);uv.splice(k,1);
        }
        face(mat,col,pts,1,shaded?ns:null,uv);
      }
    }
  }
  function build() {
    for(const [node,list] of bins) for(const [m,d] of list) {
      const geo=new THREE.BufferGeometry();
      for(const [label,array,sz] of [['position',d.p,3],['normal',d.n,3],['uv',d.uv,2],['color',d.rgb,3]])
        geo.setAttribute(label,new THREE.Float32BufferAttribute(array,sz));
      const mesh=new THREE.Mesh(geo,m);
      mesh.name=m.name;node.add(mesh);
    }
    return group;
  }

  group.name='Taproom • pewter tankard shelf';
  function surface(wood) {
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const g=c.getContext('2d'),p=g.createImageData(512,512);
    for(let j=0;j<512;j++) for(let i=0;i<512;i++) {
      const x=i*pi/256, y=j*pi/256;
      const bend=y+.043*sin(2*x+sin(4*y))+.02*cos(4*x+2*y)+.017*sin(9*y);
      const cloud=sin(8*x+3*y+cos(5*y))+sin(4*y+cos(5*x));
      const grain=wood?9*sin(31*bend+sin(12*bend))+
        5*sin(81*bend+cos(3*x))+3*sin(107*bend)+4*cloud:2.7*cloud;
      const q=(j*512+i)*4;
      const t=(wood?222:236)+grain+13*(random()-.5);
      p.data[q]=t;p.data[q+1]=t+(wood?.23*grain:0);p.data[q+2]=t+(wood?.45*grain:0);p.data[q+3]=255;
    }
    g.putImageData(p,0,0);
    const tex=new THREE.CanvasTexture(c);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;
    return tex;
  }
  const grain=surface(true), bloom=surface(false);
  const oak=finish('Honey oak with a rubbed oil finish',.57,0,grain);
  const paint=finish('Worn bottle green milk paint',.61,.04,grain);
  const brass=finish('Polished brass gallery rails',.3,.72);
  const dark=finish('Oxidised bronze fittings',.48,.57);
  const pewter=finish('Hand spun and burnished pewter',.335,.76,bloom);
  const silver=finish('Bright turned pewter rims',.243,.8);
  const grey=finish('Oxidised pewter in engraved grooves',.49,.63,bloom);
  const honey=color('#ac6531'), cherry=color('#844627'), pale=color('#cf8c4c'), walnut=color('#62351f');
  const green=color('#295b52'), teal=color('#21463e');
  const gold=color('#e4aa55'), old=color('#a77740'), black=color('#412e22');
  const edge=color('#dee2df'), shadow=color('#656c6c'), inner=color('#8b9699'), relief=color('#aeb6b3');
  const xy=(x,y,t)=>([u,v,z])=>[x+u*cos(t)-v*sin(t),y+u*sin(t)+v*cos(t),z];
  const over=([x,y,z])=>[z,y,-x];
  const offset=(x,z)=>([u,v,w])=>[u+x,v,w+z];

  // Contoured cheek boards and a shaped back. Work in narrow strips so
  // the re-entrant edges of the joinery stay solid from either side.
  function board(m,c,curve,base,z0,z1,frame=id) {
    for(let k=1;k<curve.length;k++) {
      const [a,b]=curve[k-1],[d,e]=curve[k];
      const A=frame([a,base,z0]),B=frame([d,base,z0]),C=frame([d,e,z0]),D=frame([a,b,z0]);
      const E=frame([a,base,z1]),F=frame([d,base,z1]),G=frame([d,e,z1]),H=frame([a,b,z1]);
      face(m,c,[D,C,B,A]);face(m,c,[E,F,G,H]);
      face(m,c,[A,B,F,E],.78); face(m,c,[H,G,C,D],1.16);
      if(k===1) face(m,c,[A,E,H,D]);
      if(k===curve.length-1) face(m,c,[B,C,G,F]);
    }
  }
  const crown=[[-329,409],[-301,414],[-274,430],[-254,451],[-217,455],[-183,446],
    [-127,453],[-92,480],[-63,512],[-24,533],[0,537],[24,533],[63,512],[92,480],
    [127,453],[183,446],[217,455],[254,451],[274,430],[301,414],[329,409]];
  board(oak,cherry,crown,15,-100,-71);
  board(paint,green,crown.map(([x,y])=>[x*.964,y-15]),51,-74,-68);
  for(let k=0;k<8;k++) {
    const x=-275.625+78.75*k;
    box(paint,k%2?teal:green,x,185,-65,78,191,11,2);
  }
  for(const sign of [-1,1]) {
    const x=sign*330;
    const profile=[[-92,101],[-79,134],[-64,145],[-57,168],[-49,224],[-39,249],
      [-34,302],[-26,319],[-1,330],[24,337],[47,358],[54,388],[62,413],[82,428],[98,432]];
    board(oak,honey,profile,60,x-13,x+13,over);
    board(oak,cherry,profile.map(([u,v])=>[u*.904,v-18]),70,
      x+sign*13-2,x+sign*13+2,over);
    box(oak,cherry,x,221,-80,31,409,38,4);
    // Bracket shoes meet the wall-side mounting stiles at the foot.
    const bracket=[[-88,21],[-44,26],[1,37],[26,45],[48,54],[65,60],[81,63]];
    board(oak,honey,bracket,0,x-13,x+13,([u,v,w])=>[w,v, -u]);
    for(const h of [64,270,385]) {
      circle(dark,old,80,h,sign*346,9,5,12,over);
      circle(brass,gold,80,h,sign*349,5,3,8,over);
    }
    // Countersunk keyhole plates for wall hanging, on the rear stiles.
    for(const y of [78,362]) {
      box(dark,old,x,y,-99,24,54,6,2);
      circle(dark,black,x,y-6,-102,6,2,12);
      box(dark,black,x,y+2,-102,6,17,2);
      for(const dy of [-20,20]) circle(brass,gold,x,y+dy,-102.5,2.4,1.8,8);
    }
  }
  // Beaded fascia and two 190 mm-deep shelves. A low brass rail keeps
  // the heavy vessels from walking forward on a busy tavern wall.
  for(const y of [88,290]) {
    slab(oak,cherry,0,y-22,10,709,17,180,4);
    slab(oak,honey,0,y-10,11,717,20,188,4);
    box(oak,pale,0,y-9,103,702,7,6,2);
    box(oak,walnut,0,y-19,98,695,4,6,1);
    for(const x of y===88?[-306,0,306]:[-306,-104,104,306]) {
      turn(brass,gold,[[y,9],[y+5,9],[y+8,5],[y+30,4.5],[y+32,7],[y+39,7],[y+42,4],[y+42,0]],
        10,-pi,pi,offset(x,89));
      circle(dark,old,x,y-13,106,6,5,12);
      circle(brass,gold,x,y-13,109,3,2,8);
    }
    circle(brass,gold,-89,y+30,0,3.4,613,10,over);
  }
  // Carved shell at the crown, above the tallest lidded measure.
  for(let i=-2;i<=2;i++) {
    const t=i*.41;
    box(brass,old,0,15,-65,5,28,8,2,xy(0,483,t));
  }
  circle(brass,gold,0,483,-63,7,7,12);

  // Forged oval strap with varied section and a thumb rest, swept
  // in the plane of the handle. The ends flow into cast lugs.
  function handle(H,R,large) {
    const control=[[.84,.89,1.44],[1.09,.903,1.29],[1.35,.92,1.05],[1.59,.902,1],
      [1.746,.854,1.04],[1.79,.78,1],[1.757,.698,.95],[1.615,.581,.94],
      [1.44,.484,.96],[1.282,.396,.91],[1.237,.331,.87],[1.267,.27,.92],
      [1.345,.22,.95],[1.294,.186,.86],[1.155,.185,1.15],[.902,.237,1.33]];
    const path=new THREE.CatmullRomCurve3(control.map(v=>new THREE.Vector3(...v)),false,'catmullrom',.44)
      .getPoints(30).map(v=>v.toArray());
    const rings=[];
    for(let i=0;i<path.length;i++) {
      const [x,y,width]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
      const dx=(b[0]-a[0])*R,dy=(b[1]-a[1])*H,l=Math.hypot(dx,dy);
      const r=(large?6.4:5.2)*width;
      const loop=[];
      for(let k=0;k<8;k++) {
        const t=(k+.5)*pi/4;
        loop.push([R*x-dy/l*r*cos(t),H*y+dx/l*r*cos(t),r*1.45*sin(t)]);
      }
      rings.push(loop);
      if(i) join(pewter,relief,rings[i-1],loop);
    }
    face(pewter,relief,rings[0].slice().reverse());
    face(pewter,relief,rings.at(-1));
    for(const [x,y] of [[1.04,.225],[.965,.89]])
      circle(silver,relief,R*x,H*y,0,R*.149,19,10);
  }

  function tankard(x,y,z,angle,index,upper) {
    const centre=upper&&index===1;
    const H=upper?[151,171,148][index]:[126,119,128,121][index];
    const R=upper?[58,62,57][index]:[48,47,49,47][index];
    const label=(upper?'Lidded quart ':'Open pint ')+(index+1);
    const body=part(label,x,y,z,()=>{
      const shade=pick(['#bfc5c5','#c3c7c3','#bbc3c4','#cad0cc'],.06);
      const waist=upper?.869:.91;
      turn(pewter,shade,[
        [2,0],[2,R*.85,grey,inner],[0,R*.93],[0,R*1.044],[3,R*1.081,silver,edge],
        [7,R*1.076],[10,R*1.016,silver,edge],[12,R*1.01,grey,shadow],[14,R*1.023,silver,edge],
        [H*.175,R*1.006],[H*.246,R*.99],[H*.279,R*.997,silver,edge],[H*.293,R*.987,grey,shadow],
        [H*.32,R*.992,silver,edge],[H*.532,R*(upper?.922:.965)],
        [H*.742,R*waist],[H*.764,R*(waist+.012),silver,edge],
        [H*.777,R*waist,grey,shadow],[H*.796,R*(waist+.011),silver,edge],
        [H*.89,R*(waist+.016)],[H-9,R*.946],[H-7,R*.99,grey,inner],
        [H-3,R*1.016,silver,edge],[H,R*.975,silver,edge],[H,R*.91,silver,edge],
        [H-4,R*.895,grey,inner],[H*.738,R*(waist-.072),grey,inner],
        [H*.241,R*.915,grey,inner],[8,R*.921,grey,shadow],[7,0,grey,shadow]
      ],24);
      handle(H,R,upper);
      if(upper) {
        // Cast oval assay boss, deep enough to meet the curved wall.
        const oval=([u,v,w])=>[u*.77,v+H*.526,w];
        circle(grey,shadow,0,0,R*.931,23,10,20,oval);
        circle(silver,edge,0,0,R*.994,20,7,20,oval);
        circle(pewter,inner,0,0,R*1.026,16,6,20,oval);
        for(const s of [-1,1]) {
          box(silver,centre?gold:edge,0,5,R*1.094,3.8,14,4,1,xy(0,H*.51,s*.55));
          box(silver,centre?gold:edge,0,4,R*1.094,3.6,10,4,1,xy(0,H*.466,s*.7));
        }
        const pivot=R*1.115;
        box(pewter,shade,R*1.04,H-7,0,18,20,13,3);
        circle(pewter,relief,pivot,H+3,0,7,28,12);
        circle(brass,old,pivot,H+3,0,3.2,31,8);
        part(centre?'Centre tankard lid':label+' lid',pivot,H+3,0,()=>{
          const d=centre?26:18;
          turn(pewter,shade,[[-2,0],[-2,R*.996],[-.4,R*1.041],[3,R*1.043,silver,edge],
            [5,R*.966,grey,shadow],[7,R*.918,silver,edge],[9,R*.775],
            [d-5,R*.516],[d,R*.311],[d+1,R*.163,silver,edge],[d+1,0]],
            24,-pi,pi,offset(-pivot,0));
          turn(brass,centre?gold:relief,[[d,9],[d+5,6],[d+10,9],[d+15,7],[d+17,0]],
            12,-pi,pi,offset(-pivot,0));
          box(pewter,shade,-7,0,0,21,7,16,1.5);
          box(silver,relief,14,0,0,32,7,13,1.4,xy(0,0,.66));
          box(silver,edge,24,19,0,8,11,23,2);
        });
      }
    });
    body.rotation.y=angle;
  }
  for(let i=0;i<4;i++) tankard(-256+i*156,88,[11,14,7,11][i],[.12,-.19,.29,-.16][i],i,false);
  for(let i=0;i<3;i++) tankard([-224,-14,201][i],290,[8,12,6][i],[.18,.07,-.24][i],i,true);
  build();
  // Centre between the rear screw heads and the front shelf fasteners.
  for(const child of group.children) child.position.z-=.0033;
  return group;
}
