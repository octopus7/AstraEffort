import * as THREE from 'three';

// The Gloaming Revel. All carving dimensions are in millimetres.
export const view = [0.34, 0.185, 1];

export function createProp() {
  const mask = new THREE.Group();
  mask.name = 'The Gloaming Revel | night owl domino';
  const { sin, cos, abs, pow, PI } = Math;
  const tau = 2 * PI;
  const mix = (a,b,t) => a + (b-a)*t;
  const clamp = t => Math.max(0,Math.min(1,t));
  const colors = new Map();
  function paint(c,k = 1) {
    if(typeof c === 'number') {
      if(!colors.has(c)) colors.set(c, new THREE.Color(c).toArray());
      c = colors.get(c);
    }
    return [c[0]*k,c[1]*k,c[2]*k];
  }
  const blend = (a,b,t) => {
    a=paint(a); b=paint(b);
    return a.map((n,i)=>mix(n,b[i],clamp(t)));
  };
  const ramp = (stops,t) => {
    const k = clamp(t)*(stops.length-1);
    const a = Math.min(Math.floor(k), stops.length-2);
    return blend(stops[a],stops[a+1],k-a);
  };
  const point = (p,col) => [p,paint(col)];
  const V = p => new THREE.Vector3(...p);
  const batches = [];
  function surface(name, metalness, roughness) {
    const material = new THREE.MeshStandardMaterial({
      name, vertexColors:true, metalness, roughness, side: THREE.DoubleSide
    });
    const b = { material, pos:[], rgb:[], uv:[], index:[] };
    batches.push(b);
    return b;
  }
  const lacquer = surface('Peacock lacquer | carved midnight limewood', .15, .38);
  const ivory = surface('Honey and pearl | polished horn inlay', .08, .39);
  const brass = surface('Fire-gilt chased brass | polished edges', .61, .265);
  const bronze = surface('Antiqued brass | engraved recesses', .43, .39);
  const gem = surface('Pomegranate spinel | rose cut facets', .29, .16);
  const leather = surface('Oxblood chamois | padded lining', .02, .66);
  const silk = surface('Shot silk | garnet and vermilion', .14, .42);
  const thread = surface('Silk braid | woven gold selvage', .36, .37);
  let side = 1;
  // Patches share vertices within each carving, with separate bevels at sharp rims.
  function grid(mat,nu,nv,fn) {
    const start=mat.pos.length/3;
    for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++) {
      const [p,c]=fn(i/nu,j/nv,i,j);
      mat.pos.push(side*p[0]*.001,p[1]*.001,p[2]*.001);
      mat.rgb.push(...c); mat.uv.push(i/nu,j/nv);
      if(i && j) {
        const d=start+i*(nv+1)+j, a=d-nv-2, b=d-1, e=a+1;
        if(side===1) mat.index.push(a,b,d,a,d,e);
        else mat.index.push(a,d,b,a,e,d);
      }
    }
  }
  // The front follows the wearer's temples, including the overhanging feather tips.
  const face=(x,y,z=0)=>[x,y,5-.00338*x*x-.00112*y*y+z];
  function pipe(mat,fn,radius,color,n=14,m=6) {
    const frames=[];
    for(let i=0;i<=n;i++) {
      const t=i/n;
      const tng=V(fn(Math.min(1,t+.001))).sub(V(fn(Math.max(0,t-.001)))).normalize();
      const axis=new THREE.Vector3(0,0,1);
      if(abs(tng.z)>.96) axis.set(0,1,0);
      const right=axis.cross(tng).normalize();
      const normal=tng.clone().cross(right);
      const r=typeof radius==='function' ? radius(t) : radius;
      frames.push([V(fn(t)),right.multiplyScalar(r),normal.multiplyScalar(r)]);
    }
    grid(mat,n,m,(u,v,i)=>{
      const [o,a,b]=frames[i];
      return point(o.clone().addScaledVector(a,cos(tau*v)).addScaledVector(b,sin(tau*v)).toArray(),
        typeof color==='function' ? color(u,v) : color);
    });
  }
  function cab(mat,p,r,col,nu=12,nv=6) {
    grid(mat,nu,nv,(u,v)=>{
      const a=u*tau, b=(v-.5)*(PI-.004);
      return point([p[0]+r[0]*cos(a)*cos(b),p[1]+r[1]*sin(a)*cos(b),
        p[2]+r[2]*sin(b)],col);
    });
  }
  const gold=0xf3ad44, glint=0xffdf88, shade=0x9c4c1d, umber=0x4f251d;
  const night=0x101930;
  // Socket, from the open almond aperture to the outer bronze fillet.
  function eye(a,r,z=0) {
    const c=cos(a),s=sin(a);
    const x=36+2*r+(24+9*r)*c;
    const h=s>0?mix(12.8,21,r):mix(15.1,25,r);
    const y=(5+1.6*r)*c+h*s*(1-(.29-.16*r)*c*c-.09*c);
    return face(x,y,z);
  }
  const edge=[[87,5],[86,21],[79,32],[62,35],[43,36],[27,37],[13,39],[0,40],
    [0,10],[0,-15],[8,-26],[18,-36],[34,-39],[52,-37],[67,-29],[80,-19],[87,5]];
  function shell(a,f,z=0) {
    const t=clamp(a/tau)*16, i=Math.min(Math.floor(t),15);
    const [x,y]=eye(a,0);
    const [ex,ey] = i===7 || i===8 ? [0,mix(edge[i][1],edge[i+1][1],t-i)]
      : along([edge[i===0?15:i-1],edge[i],edge[i+1],edge[i===15?1:i+2]],(1+t-i)/3);
    return face(mix(x,ex,f),mix(y,ey,f),z);
  }
  function foundation() {
    grid(lacquer,80,7,(u,v)=>point(shell(tau*u,v,1.6),blend(night,0x24425a,v)));
    grid(leather,80,8,(u,v)=>point(shell(tau*u,v,-3.5-.8*sin(v*PI)),
      ramp([0x482632,0x803e35,0x643336,0x351e2a],v)));
    grid(lacquer,80,2,(u,v)=>point(shell(tau*u,1,mix(-3.5,1.6,v)),0x1d2139));
    // A continuous saddle-stitched binding, interrupted only at the bridge.
    for(const [b,e] of [[0,7],[9,16]]) {
      const rim=(t,r,z)=>shell((b+(e-b)*t)*tau/16,r,z);
      pipe(leather,t=>rim(t,.979,-3.84),1.35,0x512637,42,6);
      pipe(leather,t=>rim(t,.92,-4.12),.43,0xb75b37,42,5);
      for(let i=0;i<24;i++)
        pipe(thread,t=>rim((i+.24+t*.53)/24,.864+.016*t,-4.26),.26,0xc4784c,2,4);
    }
    // Rolled leather cushion and hand-stitched seam at the back.
    const lining=[[.0,-3.35,0x4d2630],[.05,-4.95,0x723433],[.27,-6.55,0xa75a40],
      [.54,-6.8,0x8a4139],[.81,-5.7,0x743638],[.92,-4.65,0x472537],[.94,-3.3,0x311927]];
    grid(leather,64,lining.length-1,(u,v,i,j)=>{
      const [r,z,c]=lining[j]; return point(eye(u*tau,r,z),c);
    });
    for(let i=0;i<34;i++) {
      pipe(thread,t=>eye(tau*(i+t*.55)/34,.72+.08*t,-6.39+.32*t),.32,0xe8a452,2,4);
    }
    // Raised stepped bezel. The bands continue down into the thickness of the hole.
    const rings=[
      [bronze,[[.03,-4,0x64351f],[0,-2,0x995523],[0,5,0x462629],[.015,8.7,0x744120]]],
      [brass,[[.014,8.65,shade],[.04,9.8,gold],[.12,10.35,glint],[.19,9.85,gold],[.2,9.15,shade]]],
      [bronze,[[.198,9.2,0x3e1f25],[.27,9.18,0x783919],[.32,9.5,shade]]],
      [brass,[[.31,9.4,0xbc712c],[.39,10.6,0xffe582],[.69,10,0xffbd4c],[.82,8.95,0xc87820]]],
      [bronze,[[.82,8.95,0x51271e],[.87,9.12,0x80411e]]],
      [brass,[[.87,9.1,0xdd862d],[.935,9.75,glint],[1.02,9.3,0xf2a034],[1.08,8,shade],[1.08,4,umber]]]
    ];
    for(const [m,p] of rings) grid(m,72,p.length-1,(u,v,i,j)=>{
      const [r,z,c]=p[j];
      return point(eye(u*tau,r,z),paint(c,.94+.065*sin(u*tau*4+.8)));
    });
    // Repeating lozenges cut into the wide lower band.
    for(let i=0;i<23;i++) {
      const angle=PI*.98+i*1.13*PI/22;
      grid(bronze,2,2,(t,v)=>{
        const r=.568+(v-.5)*.34*(1-abs(2*t-1)*.98);
        return point(eye(angle+(t-.5)*.108,r,11.47-2*r),
          v>.5?0xffdf79:0x944721);
      });
    }
  }

  const palette={
    dusk:[0x10162c,0x172444,0x24466c,0x39648a],
    iris:[0x0c2039,0x15395a,0x176483,0x40a4aa],
    jade:[0x0b2543,0x164e67,0x189392,0x69d9bf],
    shell:[0x633922,0xb97a42,0xe8c397,0xffebc9],
    moon:[0x99502c,0xe6a862,0xffdfae,0xffca76]
  };
  // A feather is a closed blade on a quadratic or cubic centre line. Its sections
  // have a dark bevel, a convex vane, and a raised central quill.
  function feather(path,w,z0,z1,kind,style=0,relief=3.6) {
    const bone=kind==='shell'||kind==='moon';
    const mat=bone?ivory:lacquer, pal=palette[kind];
    const [x0,y0,x1,y1,x2,y2,x3,y3]=path;
    const cubic=path.length===8;
    const cut=style>=1 && style!==3;
    function frame(t) {
      const s=1-t;
      const Q=(a,b,c)=>a*s*s+2*b*t*s+c*t*t;
      const x=cubic?s*Q(x0,x1,x2)+t*Q(x1,x2,x3):Q(x0,x1,x2);
      const y=cubic?s*Q(y0,y1,y2)+t*Q(y1,y2,y3):Q(y0,y1,y2);
      const dx=cubic?Q(x1-x0,x2-x1,x3-x2):s*(x1-x0)+t*(x2-x1);
      const dy=cubic?Q(y1-y0,y2-y1,y3-y2):s*(y1-y0)+t*(y2-y1);
      const len=Math.hypot(dx,dy);
      const f=pow(Math.max(0,sin(t*PI)),.69+.31*t);
      const wd=w*(.145*s+f*(1.05-.22*t)+.009);
      return { x,y, nx:-dy/len,ny:dx/len,wd, f, z:mix(z0,z1,t)+.6*f };
    }
    function pos(t,u,back=false,lift=0) {
      const {x,y,nx,ny,wd,f,z}=frame(t);
      const q=abs(u), notch=cut?Math.max(0,1-abs(t-(u>0?.58:.72))/.028):0;
      const d=wd*u*(1-.24*notch*q*q);
      const h=back?-.44*relief*(1-.66*q):relief*(1-.80*q*q+.16*Math.max(0,1-q*6));
      return face(x+d*nx,y+d*ny,z+h*(.12+f)+lift);
    }
    const U=[-1,-.88,-.52,-.12,0,.12,.52,.88,1];
    const T=cut?[0,.10,.21,.32,.43,.53,.58,.598,.67,.72,.738,.81,.89,.96,1]
      :[0,.12,.23,.34,.45,.56,.67,.78,.87,.95,1];
    grid(mat,T.length-1,U.length-1,(a,b,i,j)=>{
      const t=T[i], u=U[j], q=abs(u);
      const base=ramp(pal,.09+.84*t+.09*(1-q)-.13*q*q);
      const k=q> .97?.25:(1+.17*u+.08*sin(PI*t)-.29*q*q+(j===4?.19:0));
      return point(pos(t,u),paint(base,k*(bone?.78:1)));
    });
    grid(lacquer,T.length-1,6,(a,b,i,j)=>{
      const t=T[i], u=[-1,-1,-.63,0,.63,1,1][j];
      return point(pos(t,u,j>0 && j<6),paint(ramp(palette.dusk,t),j===3?1.38:.65));
    });
    for (const end of [0,1]) grid(mat,8,1,(a,b,i,j)=>point(pos(end,U[i],!!j),pal[end*3]));
    // Fine barbs are carved on the forward side rather than printed on the silhouette.
    function stroke(t0,t1,u0,u1,rad,c,material,n=5) {
      grid(material,n,2,(v,k)=>{
        const t=mix(t0,t1,v);
        const u=mix(u0,u1,v*v*.35+v*.65)+(k-.5)*rad*(.04+sin(PI*v));
        return point(pos(t,u,false,.16+(k===.5?.13:0)),c);
      });
    }
    if(style) {
      for(const sign of [-1,1]) {
        const t=sign>0?.23:.36;
        stroke(t,t+.32,.13*sign,.84*sign,.105,
          bone?0xbd834b:kind==='jade'?0x164256:0x0f223e,mat);
        stroke(t+.04,t+.34,.1*sign,.77*sign,.063,
          bone?0xfff4d3:kind==='jade'?0x62cebc:0x4d91af,mat);
      }
    }
    if(style>=2) {
      pipe(brass,t=>pos(.075+.87*t,0,false,.035),t=>.055+(style===3?.92:.62)*pow(sin(t*PI),.64),
        t=>blend(0xb3692a,glint,t),13,6);
    } else {
      stroke(.08,.89,0,0,.105,bone?0xc79059:0x74b9bd,mat,10);
    }
    if(style===2) {
      stroke(.58,.88,0,0,.38,0xffce68,brass);
      stroke(.62,.81,0,0,.155,0xb46628,bronze);
    }
    return pos;
  }

  function plumage() {
    // Dark flight feathers lend weight to the cut-out silhouette.
    const outer=[
      [51,19,90,39,106,92,15],[57,16,96,35,116,58,14],
      [62,12,100,22,118,32,13],[64,7,98,10,112,5,12],
      [62,1,93,-8,102,-19,12.5],[56,-8,82,-22,87,-41,13],
      [46,-14,70,-37,66,-58,13],[35,-19,48,-42,42,-68,12],
      [22,-18,20,-39,23,-56,10]
    ];
    outer.forEach((p,i)=>{
      const pos=feather(p.slice(0,6),p[6],-.45,3.1+i%2,
        i%3===0?'iris':'dusk',i===0 || i===6?2:1,3.2);
      pipe(lacquer,t=>pos(.23+.73*t,0,true,-.11),t=>.055+.62*sin(t*PI),0x486484,13,5);
      grid(bronze,8,2,(t,q)=>point(pos(.68+.23*t,(q-.5)*.45*sin(PI*(.01+.98*t)),true,
        -.28-(q===.5?.58:0)),q===1?0xd89043:0x965c35));
    });
    const middle=[
      [42,19,79,39,88,76,12],[55,16,84,31,105,48,13],
      [62,11,91,21,105,20,12],[63,5,85,6,99,-6,11.4],
      [59,-3,79,-14,85,-30,11.5],[51,-12,66,-28,67,-47,11.5],
      [39,-18,51,-34,48,-55,11.4],[27,-20,31,-33,30,-51,10],
      [16,-16,10,-33,17,-47,8.5]
    ];
    middle.forEach((p,i)=>feather(p.slice(0,6),p[6],3.1-i%2,9.3-i%2*2.8,
      i%2===1?'iris':'jade',i%2===0?2:1));
    const ruff=[
      [65,8,80,10,88,13,8.6],[64,2,78,0,84,-8,8.9],
      [59,-6,72,-13,75,-21,8.7],[51,-13,61,-21,62,-31,8.6],
      [43,-16,50,-30,50,-37,8.5],[34,-18,36,-33,36,-39,8.3],
      [24,-18,23,-29,22,-37,7.9],[15,-14,10,-25,13,-33,7.3]
    ];
    ruff.forEach((p,i)=>feather(p.slice(0,6),p[6],4.6,12.4+i%2*1.12,'shell',0,2.9));
    // Short feathers below the central crest.
    feather([7,18,16,38,35,58],12,3,6,'iris',2);
    feather([15,19,38,30,58,63],13,5,8,'jade',2);
    feather([24,22,58,30,82,67],11,7,10,'dusk',1);
    // The brows sweep low towards the beak and separate into two raised tips.
    const under=feather([5,6,24,36,69,13,105,55],15,11,11.7,'dusk',3,3.65);
    pipe(brass,t=>under(.05+.925*t,-.82,false,.1),t=>.12+1.07*sin(t*PI),gold,24,7);
    const brow=feather([4,10,24,40,70,17,98,73],11.9,15.2,16.5,'moon',3,3.9);
    pipe(brass,t=>brow(.025+.95*t,-.83,false,.1),t=>.12+.84*sin(t*PI),glint,24,6);
  }

  // Each mirrored half of the bill is hollow, so the inside can nest over the nose.
  const bill=[
    [16,5,11,23],[11,11,10,25],[6,13.5,9.8,29],[0,13.7,9.6,35],
    [-8,13.2,10,40],[-16,12.5,11,44],[-23,11.5,13,47.6],[-29,10,15,49],
    [-35,8.7,17,49.6],[-40,7.5,20,48.9],[-45,6.1,23.5,47.3],[-50,4.4,28,44.7],
    [-54,2.6,31.6,42],[-57,1.1,34.5,39],[-58.6,.08,36.6,36.9]
  ];
  const helm=[
    [61,.1,7,7.4],[53,6,8,11],[46,12,9.4,15],[40,20,13.6,18.7],
    [34,27,19.6,23],[29,23,21,25],[23,18,21.7,26],[15,14,21.3,27],
    [9,9,20,29.4],[5,5,25,31.5],[1,.1,34,34.2]
  ];
  function section(data,t) {
    const a=clamp(t)*(data.length-1), i=Math.min(Math.floor(a),data.length-2);
    return data[i].map((v,j)=>mix(v,data[i+1][j],a-i));
  }
  function bridge() {
    function nose(t,q,back=false,lift=0) {
      const [y,w,z,b]=section(bill,t);
      const zed=mix(b,z,.5*q+.5*pow(q,2.1));
      return face(w*q,y,zed-(back?Math.min(2.8,(1-t)*29+.1):0)+lift);
    }
    const Q=[0,.075,.16,.31,.53,.72,.85,.94,1];
    const filigree=[0xffeda3,0xffdb70,0xffbf43,0xffb83b,0xf69c2e,0xba6425,0x874021,0x67301c,0xffc95a];
    grid(brass,bill.length-1,Q.length-1,(t,v,i,j)=>point(nose(t,Q[j]),
      paint(filigree[j],.63+.49*sin(t*2.76))));
    grid(bronze,bill.length-1,6,(t,v)=>point(nose(t,v,true),blend(0x884126,0x351b22,v)));
    grid(brass,bill.length-1,1,(t,v)=>point(nose(t,1,v===1),gold));
    grid(bronze,8,1,(t,v,i)=>point(nose(0,Q[i],v===1),shade));
    pipe(brass,t=>nose(t*.98,.979,false,.13),t=>.15+.73*sin(PI*t),0xffbf51,17);
    pipe(brass,t=>nose(.415+.511*t,.835-.18*t,false,.24),
      t=>.03+.48*sin(t*PI),0xffbe50,14,5);
    // Long, recessed oval nostril with a polished lip.
    function vent(a,r) {
      const t=.286+.098*cos(a)*r;
      const q=.674+.128*cos(a)*r+.123*sin(a)*r*(1-.43*cos(a));
      const p=nose(t,q,false,.39);
      p[0]+=.2;
      return p;
    }
    grid(bronze,18,4,(u,v)=>point(vent(tau*u,.02+.98*v),blend(0x221826,0x752f18,v*v)));
    pipe(brass,t=>vent(tau*t,1),.46,0xffbf5b,18,5);
    function plate(t,q,back=false) {
      const [y,w,z,b]=section(helm,t);
      return face(q*w,y,back ? Math.min(z-1.7,3) : mix(b,z,pow(q,1.5)));
    }
    grid(lacquer,10,6,(t,q)=>point(plate(t,q),ramp([0x35949a,0x18516e,0x101a35],.6*q+.46*t)));
    grid(lacquer,10,4,(t,q)=>point(plate(t,q,true),0x1a2942));
    grid(lacquer,10,1,(t,q)=>point(plate(t,1,q===1),0x122642));
    pipe(bronze,t=>plate(.034+.32*t,.75,true),.62,0xcf8536,10,6);
    pipe(brass,t=>plate(t,.952),t=>.24+1.07*sin(PI*t),t=>blend(gold,glint,t),20,7);
    // Fine secondary lines follow the curves of the shield.
    for(const shift of [0,.155]) {
      pipe(brass,t=>plate(.12+.63*t, (.72-shift)*(.19+.81*sin(PI*t))),
        t=>.03+.6*sin(PI*t),shift?0xd89731:glint,20,5);
    }
  }
  function brooch() {
    // The central leaf-shaped setting tilts back to meet the brow.
    function oval(a,r,z) {
      const x=8.6*r*cos(a)*(1-.39*sin(a)**2), y=13.1*r*sin(a);
      return [x,30+y,31+z-.264*y];
    }
    const collar=[[1.28,-9,0x813720],[1.31,-2,0xb86a21],[1.25,-.6,0xffcb56],
      [1.17,.15,0xffe28c],[1.11,.05,0xb0691c],[1.055,.6,0xffca5b],[.97,.22,0x8e3916]];
    grid(brass,40,collar.length-1,(u,v,i,j)=>{
      const [r,z,c]=collar[j]; return point(oval(u*tau,r,z),c);
    });
    const facets=[0x881535,0xf93244,0xff684f,0xc31136,0xf01c3d,0xa40735,0xff764c,0xdc1744];
    for(let i=0;i<12;i++) {
      const a=tau*i/12;
      for(let k=0;k<2;k++) {
        const c=facets[(i+k*3)%8];
        grid(gem,1,1,(u,v)=>{
          const f=k+v;
          const p=oval(a+(u+(f===1?.34:0))*tau/12,[1,.72,.32][f],[.1,3.7,5.9][f]);
          return point(p,paint(c, .71+.32*k+.35*v));
        });
      }
    }
    grid(gem,12,1,(u,v)=>point(oval(u*tau,.32-.319*v,5.9),blend(0xff4560,0xff7963,u)));
    for(const i of [1,5,7,11]) cab(brass,oval(i*tau/12,1,1.2),[1.05,1.32,1.1],glint,8,4);
    cab(brass,face(0,48,14),[2.15,2.2,1.85],gold);
    cab(brass,face(0,11,29.3),[1.9,2.7,1.8],glint);
    // A diamond reinforcement patch hides the back seam above the bridge.
    const patch=(a,r,z)=>face(13*r*cos(a)*(1-.35*sin(a)**2),23+14.8*r*sin(a),z);
    grid(leather,32,5,(t,v)=>point(patch(t*tau,.01+.99*v,-5.9+2.46*v**4),
      ramp([0xb96341,0x7c3932,0x4a2330],v)));
    pipe(thread,t=>patch(t*tau,.795,-4.98),.38,0xc68a53,38,5);
    cab(bronze,face(0,23,-5.87),[3.4,4.35,1.47],0xc77936);
  }

  // Cubic interpolation for depth, width and twist of a draped sash.
  function along(knots,t) {
    const end=knots.length-1, a=clamp(t)*end, i=Math.min(Math.floor(a),end-1), f=a-i;
    return knots[i].map((b,j)=>{
      const a=knots[Math.max(0,i-1)][j], c=knots[i+1][j], d=knots[Math.min(end,i+2)][j];
      return b+.5*f*((c-a)+f*((2*a-5*b+4*c-d)+f*(3*(b-c)+d-a)));
    });
  }
  function streamer(knots,small) {
    function cloth(t,q,lift=0) {
      const notch=Math.max(0,(t-.8)*5)**2*(1-abs(q));
      t-=notch*(small?.075:.049);
      const [x,y,z,w,a]=along(knots,t);
      const p=along(knots,t-.0008), n=along(knots,t+.0008);
      const dir=V(n.slice(0,3)).sub(V(p.slice(0,3))).normalize();
      const axis=new THREE.Vector3(-dir.y,dir.x,0).normalize().applyAxisAngle(dir,a);
      const front=dir.clone().cross(axis).normalize();
      const ripple=sin(q*6+t*8)*(.28+.95*(1-t)**6)+(1-q*q)*1.65;
      return new THREE.Vector3(x,y,z).addScaledVector(axis,w*q)
        .addScaledVector(front,ripple+lift).toArray();
    }
    const n=small?32:48;
    grid(silk,n,14,(t,v)=>{
      const q=2*v-1, glow=.72+.23*cos(t*12+.6)+.12*sin(q*6+t*7)+.1*sin(q*11-t*12);
      const c=ramp(small?[0x611329,0x981437,0xb51a36,0x7e102a]:[0x931436,0xef2543,0xff4240,0xd01536,0x9a1636],v);
      return point(cloth(t,q),paint(c,glow));
    });
    for(const s of [-1,1]) {
      pipe(thread,t=>cloth(t,.985*s),small?.23:.33,small?0xc15b32:0xffb442,n,5);
      if(!small) pipe(thread,t=>cloth(t,.827*s),.13,0xffab53,n,4);
    }
    // Woven chevrons set into the hem, aligned with the swallowtail.
    for(const f of [-1,1]) {
      for(const [at,width] of [[.878,.009],[.919,.022]]) {
        grid(thread,14,1,(q,r)=>point(cloth(at+width*r,(q*2-1)*.98,f*.165),0xffb845));
      }
    }
    // Tiny woven spearheads continue the quill motif of the mask.
    if(!small) {
      for(const s of [-1,1]) pipe(thread,t=>cloth(.732+.132*t,s*.56*(1-abs(t*2-1))),
        .43,0xffd066,14,5);
      pipe(thread,t=>cloth(.762+.076*t,0),t=>.04+.89*sin(PI*t),0xffcf6c,8,6);
    }
  }
  function ties() {
    // A riveted leather tongue passes through the brass ring on each temple.
    const loop=t=>[94+12.7*cos(t*tau),-9.8+8.3*sin(t*tau),-32.6-2.7*cos(t*tau)+3*sin(t*tau)];
    pipe(brass,loop,1.9,gold,30,8);
    grid(leather,15,5,(u,v)=>{
      const a=PI*(.16+1.69*u);
      const x=81.3+11*sin(a);
      return point([x,-9.8+(v-.5)*12,-30.4+4*cos(a)-.19*(x-81.3)],
        ramp([0x56302d,0x9e4b30,0x793328],v));
    });
    cab(brass,[72,-10,-32.2],[2.8,2.8,2.1],gold);
    const L = side===1 ?
      [[104,-9,-35,5,.7],[116,-23,-30,7,.32],[124,-38,-25,8.7,-.5],
       [121,-56,-23,9.2,-.27],[108,-77,-28,9.7,.5],[108,-91,-39,10,.83],[122,-108,-43,10,.22]] :
      [[104,-9,-35,5,-.3],[118,-26,-37,7,-.62],[120,-45,-38,8.8,.25],
       [105,-62,-34,9.3,.57],[87,-76,-22,9.6,-.35],[83,-92,-11,10,-.82],[89,-104,-4,10,-.16]];
    const S = side===1 ?
      [[104,-8,-36,4,1.1],[124,-16,-41,6,.67],[140,-30,-45,7,-.35],[144,-48,-42,7.5,.03],[137,-65,-35,8,-.72]] :
      [[104,-8,-35,4,-.38],[127,-18,-42,6,.55],[138,-38,-38,7,.75],
       [138,-61,-26,7.7,-.19],[125,-82,-22,8,-.42]];
    streamer(S,true); streamer(L,false);
    // Bunched ends of silk, held by a diagonal wrap and a chased clasp.
    cab(silk,[108,-11,-34.4],[10.5,7.4,8.3],0x9d152d,14,10);
    grid(silk,24,9,(u,v)=>{
      const a=u*tau, r=8.1+.65*sin(v*PI*3), t=(v-.5)*10;
      return point([109+t+r*.27*cos(a),-11+r*cos(a)-.27*t,-34.5+r*sin(a)],
        ramp([0xb81231,0xff4650,0xcd1b38,0xfc3845,0x8b0d28],v));
    });
    pipe(brass,t=>[108+2.3*cos(tau*t),-11.2+8.7*cos(tau*t),-34.4+8.9*sin(tau*t)],
      .86,glint,24,6);
    cab(brass,[108,-11,-25.6],[2.6,3.7,1.4],gold);
  }

  for(side of [1,-1]) {
    foundation();
    plumage();
    bridge();
    ties();
  }
  side=1;
  brooch();
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.index);
    g.computeVertexNormals();
    const obj=new THREE.Mesh(g,b.material);
    obj.name=b.material.name;
    mask.add(obj);
  }
  return mask;
}
