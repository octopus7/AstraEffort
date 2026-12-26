import * as THREE from 'three';

// The Meridian Glass. Dimensions below are in centimetres.
export const view = [0.44, 0.30, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Meridian Glass';
  const pi = Math.PI, tau = pi*2, sin = Math.sin, cos = Math.cos;
  const V = THREE.Vector3, C = THREE.Color, M = THREE.Matrix4;
  const tr = (x,y,z) => new M().makeTranslation(x,y,z);
  const ry = a => new M().makeRotationY(a);
  const rz = a => new M().makeRotationZ(a);
  const flip = (x,y,z) => new M().makeScale(x,y,z);
  const face = new M().makeRotationX(pi/2);
  let transform = new M(), state = 201642;
  const rand = () => ((state = (1664525*state + 1013904223) >>> 0)/4294967296);
  function frame(mat,draw){
    const saved=transform;
    transform=saved.clone().multiply(mat);
    draw();
    transform=saved;
  }
  const mat = (name,color,metalness,roughness,params={}) => new THREE.MeshStandardMaterial({
    name,color,metalness,roughness,vertexColors:true,...params
  });
  const brass=mat('Brushed amber orichalcum',0xe89537,.58,.32);
  const light=mat('Lemon gold burnished bevels',0xffd97c,.56,.25);
  const bronze=mat('Patinated umber brass',0x8c4526,.55,.39);
  const copper=mat('Rose copper movement',0xe57638,.58,.31);
  const lapis=mat('Vitreous midnight lapis',0x182552,.34,.34);
  const enamel=mat('Indigo peacock enamel',0x235387,.3,.26);
  const gem=mat('Cut Paraiba crystal',0x26efdc,.26,.17,{emissive:0x013d43,flatShading:true});
  const air=mat('Blown sapphire crystal',0xffffff,.25,.24,{transparent:true,depthWrite:false});
  const luster=mat('Silvered crystal glints',0xffffff,.08,.13,{transparent:true,depthWrite:false,emissive:0x4e8da3});
  const sand=mat('Luminous powdered turquoise',0xffffff,.03,.72,{emissive:0x001f27});
  const grains=mat('Seafoam star dust',0xa0fff7,.12,.38,{emissive:0x5bf6ec,flatShading:true});

  // Bake the rigid components into one indexed draw per finish.
  const batches = new Map();
  function add(g,m,paint){
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    let b=batches.get(m);
    if(!b) {
      b={p:[],n:[],c:[],uv:[],i:[]};
      batches.set(m,b);
    }
    const base=b.p.length/3, p=g.attributes.position, n=g.attributes.normal;
    const {uv,color}=g.attributes;
    const v=new V(), norm=new V(), normalMat=new THREE.Matrix3().getNormalMatrix(transform);
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(transform);
      norm.fromBufferAttribute(n,j).applyNormalMatrix(normalMat);
      b.p.push(v.x,v.y,v.z); b.n.push(norm.x,norm.y,norm.z);
      if(uv) b.uv.push(uv.getX(j),uv.getY(j));
      else b.uv.push(v.x*.1,v.y*.1);
      const value=paint ? paint(v,norm,j) : (.94+.07*sin(v.y*.82+v.x*.31)+.032*cos(v.z*1.4+v.y*.68));
      if(color) b.c.push(color.getX(j),color.getY(j),color.getZ(j));
      else if(typeof value === 'number') b.c.push(value,value,value);
      else b.c.push(value.r,value.g,value.b);
      if(m.transparent) b.c.push(color?.itemSize===4 ? color.getW(j) : 1);
    }
    const inv=transform.determinant()<0, a=g.index?.array, count=a?.length ?? p.count;
    for(let i=0;i<count;i+=3){
      const p0=base+(a?a[i]:i),p1=base+(a?a[i+1]:i+1),p2=base+(a?a[i+2]:i+2);
      b.i.push(p0,inv?p2:p1,inv?p1:p2);
    }
  }
  function grid(U,W,point,ring=false){
    const g=new THREE.BufferGeometry(), pos=[],uv=[],cols=[],idx=[];
    for(let j=0;j<=W;j++) for(let i=0;i<=U;i++){
      const [x,y,z,color,alpha]=point(i/U,j/W,i,j);
      pos.push(x,y,z); uv.push(i/U,j/W);
      if(color) cols.push(color.r,color.g,color.b);
      if(alpha!==undefined) cols.push(alpha);
      if(i<U && j<W){
        const q=j*(U+1)+i;
        idx.push(q,q+1,q+U+1, q+U+1,q+1,q+U+2);
      }
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(cols.length) g.setAttribute('color',new THREE.Float32BufferAttribute(cols,cols.length/(pos.length/3)));
    g.setIndex(idx);
    g.computeVertexNormals();
    if(ring){
      const n=g.attributes.normal;
      for(let j=0;j<=W;j++){
        const a=j*(U+1),b=a+U;
        const t=new V().fromBufferAttribute(n,a).add(new V().fromBufferAttribute(n,b)).normalize();
        n.setXYZ(a,t.x,t.y,t.z); n.setXYZ(b,t.x,t.y,t.z);
      }
    }
    return g;
  }
  function lathe(m,profile,count=56,offset=0,paint){
    add(grid(count,profile.length-1,(u,v,i,j)=>{
      const [r,y]=profile[j], a=u*tau+offset;
      return [r*sin(a),y,r*cos(a)];
    },true),m,paint);
  }
  function ridge(m,y,r,h,w,count=56){
    lathe(m,[[r-w,y-h],[r-w*.3,y-h],[r,y-h*.55],[r,y+h*.5],[r-w*.28,y+h],[r-w,y+h]],count);
  }
  function plate(m,y,r,h,d=.14,count=48){
    const e=Math.min(h*.55,d);
    lathe(m,[[.001,y-h],[r-e,y-h],[r,y-h+e],[r,y+h-e],[r-e,y+h],[.001,y+h]],count);
  }
  function cut(m,points,z,h,bevel=.04){
    const outline=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(outline,{depth:h,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,bevelEnabled:bevel>0,steps:1});
    g.translate(0,0,z);
    add(g,m);
  }
  function stone(x,y,z,r,h=r,sides=6){
    frame(tr(x,y,z).multiply(flip(r,h,r)).multiply(face),()=>{
      lathe(bronze,[[1.1,-.19],[1.2,0],[1.18,.18],[.98,.32],[.01,.32]],sides);
      lathe(light,[[1.17,.12],[1.19,.23],[1.09,.34],[.86,.35],[.84,.23]],sides);
      lathe(gem,[[.9,.3],[.85,.47],[.46,.76],[.003,.84]],sides,0,(v,n,i)=>.72+.54*sin(2*i+v.y));
    });
  }
  function rivet(x,y,z,r,finish=light){
    const g=new THREE.SphereGeometry(r,8,5);
    g.scale(1,1,.64);g.translate(x,y,z);add(g,finish);
  }

  // Crystal vessel, drawn to a smooth radius profile from throat to socket.
  const silhouette = [[0,1.04],[.55,1.1],[1.32,1.47],[2.3,2.52],[4,4.9],
    [5.6,6.73],[7.3,8.1],[9.15,8.99],[11,9.31],[12.8,9.18],[14.38,8.64],
    [15.7,7.69],[16.75,6.33],[17.3,5.5]];
  const profile = new THREE.SplineCurve(silhouette.map(([x,y])=>new THREE.Vector2(x,y))).getPoints(180);
  function radius(y){
    y=Math.abs(y);
    const q=profile.findIndex(pt=>pt.x>=y);
    if(q<=0) return q===0 ? profile[0].y : 5.5;
    const a=profile[q-1],b=profile[q];
    return a.y+(b.y-a.y)*(y-a.x)/(b.x-a.x);
  }
  const pathAngle=.142;
  function vessel(u,v){
    const y=(v-.5)*34.58,r=radius(y),a=tau*u;
    const slope=(radius(y+.055)-radius(y-.055))/.11;
    const facing=Math.abs(cos(a-pathAngle)-.258*slope)/Math.sqrt((1+slope*slope)*1.067);
    const fresnel=Math.pow(1-Math.min(1,facing),2.05);
    const col=new C(0x113558).lerp(new C(0xb8f7ff),Math.pow(fresnel,1.12));
    return [r*sin(a),y,r*cos(a),col,.105+.73*fresnel];
  }
  add(grid(68,66,vessel,true),air);
  // Narrow, tapered window reflections that follow the physical glass.
  function streak(y0,y1,theta,skew,width,opacity,sharp=.58){
    add(grid(4,18,(u,v)=>{
      const w=Math.pow(Math.max(.0005,sin(pi*v)),sharp);
      const y=y0+(y1-y0)*v, r=radius(y)+.033;
      const a=theta+skew*(v-.45)+(u-.5)*width*w;
      return [r*sin(a),y,r*cos(a),new C(0xbaf4ff),opacity*w*(.65+.34*sin(pi*u))];
    }),luster);
  }
  for(const a of [pathAngle,pathAngle+pi]){
    for(const side of [-1,1]){
      const ends=(l,h)=>side>0?[l,h]:[-h,-l];
      streak(...ends(6,15.55),a-.90,-.17*side,.138,.9);
      streak(...ends(8.8,14.83),a-1.075,-.12*side,.04,.79);
      streak(...ends(3.4,13.8),a+1.08,.08*side,.045,.74);
      streak(...ends(11.35,14.9),a+.88,.17*side,.072,.44);
      streak(...ends(1.3,6.84),a-.76,-.14*side,.072,.62);
    }
  }

  // The two surfaces have different slopes. The charge sinks into a whirlpool,
  // while the receiving mound has a steep, freshly deposited peak.
  function beach(a,r,top){
    const w=(.1*sin(3*a+1.37*r)+.06*cos(5*a-.7*r))*r/9;
    return (top ? 10.62-2.7*Math.exp(-r*.72) : -5.28-.56*r-.1*sin(.75*r)) +w;
  }
  for(const top of [true,false]){
    const rMax=top?9.05:9.0;
    add(grid(64,28,(u,v)=>{
      const a=u*tau, r=rMax*(1-v)+.0005, y=beach(a,r,top);
      const swirl=sin(2.65*r+2*a+sin(a*3));
      const c=new C(top?0x03bab1:0x00bba7).lerp(new C(0x86ffcf),
        Math.max(.005,.15+.14*swirl+.08*cos(a+.3*r))+.51*Math.pow(1-v,17)+.53*Math.pow(v,6));
      if(top) c.lerp(new C(0x006584),.95*Math.pow(v,7));
      return [r*sin(a),y,r*cos(a),c];
    },true),sand);
    add(grid(64,22,(u,v)=>{
      const a=u*tau,e=beach(a,rMax,top), b=top?.18:-17.21, y=b+(e-b)*v;
      const r=radius(y)-.19+(rMax-radius(e)+.19)*Math.pow(v,9);
      const flow=sin((y+.25*sin(a*4)+.38*sin(a*2+y*.46))*2.94);
      const c=new C(top?0x00707d:0x014461).lerp(new C(0x07c6b2),
        Math.max(0,.095+.66*Math.pow(v,1.6)+.125*sin(a*3-.23*y)+.097*flow));
      c.lerp(new C(0x7affcb),.77*Math.pow(v,23));
      if(top) c.lerp(new C(0x51ffe0),.78*(1-v)**4);
      return [r*sin(a),y,r*cos(a),c];
    },true),sand);
  }
  add(grid(14,22,(u,v)=>{
    const y=-5.48+v*5.75,a=u*tau,r=.224+.047*sin(y*7+a*3)+.624*v**10+.15*(1-v)**8;
    return [r*sin(a)+.047*sin(y*4),y,r*cos(a),new C(0xb5ffdc)];
  },true),grains);
  for(let k=0;k<132;k++){
    const a=tau*rand(),t=rand(),free=k<44,top=k>=86;
    const r=free ? .24+(1-t)*rand()*1.03 : Math.sqrt(t)*8.88;
    const y=free ? -.24-t*5.03 : beach(a,r,top)+.028;
    const g=new THREE.OctahedronGeometry((free?.045:.054)+.075*rand());
    g.scale(1,free?1.79:1,1);g.translate(r*sin(a),y,r*cos(a));add(g,grains);
  }
  // Tiny flashes on the surface and in the spray.
  function glint(x,y,z,size){
    const c=.12*size, d=.59*size;
    frame(tr(x,y,z).multiply(rz(-.14)),()=>{
      cut(grains,[[0,size],[c,c],[d,0],[c,-c],[0,-size],[-c,-c],[-d,0],[-c,c]],0,.023,0);
    });
  }
  glint(-.74,-3.79,.22,.4);
  glint(.93,-4.67,-.29,.275);
  for(const a of [pathAngle,pathAngle+pi]){
    frame(ry(a),()=>{
      for(const [theta,y,s] of [[-.86,13.35,.58],[-.75,12.68,.22],[1.1,-9.81,.4]]){
        frame(ry(theta),()=>glint(0,y,radius(y)+.13,s));
      }
    });
  }

  // Swept, bevelled metal bands. Width is the half-width of the moulding.
  function bow(m,points,z,thickness,edge=.12,steps=16){
    const spine=new THREE.CatmullRomCurve3(points.map(([x,y,w])=>new V(x,y,w)));
    const sections=[];
    for(let i=0;i<=steps;i++){
      const q=spine.getPoint(i/steps), t=spine.getTangent(i/steps);
      const len=Math.hypot(t.x,t.y), nx=t.y/len, ny=-t.x/len,w=Math.max(q.z,.012);
      const d=Math.min(w*.6,edge),h=thickness;
      sections.push({x:q.x,y:q.y,nx,ny,strip:[[-w+d,0],[-w,d],[-w,h-d],[-w+d,h],[w-d,h],[w,h-d],[w,d],[w-d,0],[-w+d,0]]});
    }
    const at=(i,j)=>{
      const q=sections[j], [a,b]=q.strip[i]; return [q.x+q.nx*a,q.y+q.ny*a,z+b];
    };
    add(grid(8,steps,(u,v,i,j)=>at(i,j)),m);
    for(const j of [0,steps]){
      const vertices=[];
      for(let t=1;t<7;t++){
        const k=j!==0?t:7-t;
        vertices.push(...at(0,j),...at(k,j),...at(j!==0?k+1:k-1,j));
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));add(g,m);
    }
  }
  // A watch face on the lid, with a matching compass rose on the reverse.
  function dial(top){
    plate(lapis,22.35,11.92,.48,.2,64);
    ridge(brass,22.86,11.26,.23,.91);
    ridge(light,22.94,10.41,.12,.24);
    ridge(brass,22.86,8.04,.12,.22);
    ridge(enamel,22.86,7.47,.09,.31);
    ridge(light,22.86,4.06,.1,.18,48);
    frame(new M().makeRotationX(-pi/2),()=>{
      for(let j=0;j<48;j++){
        const major=j%4===0;
        frame(rz(j*pi/24),()=>{
          if(major){
            cut(light,[[0,8.15],[.28,9.24],[.18,9.89],[-.18,9.89],[-.28,9.24]],22.85,.13,.042);
            cut(j%12?enamel:brass,[[0,2.25],[.61,4.42],[0,j%12?6.33:7.43],[-.61,4.42]],22.86,.09,.036);
          } else {
            const g=new THREE.BoxGeometry(.116,.65,.13);
            g.translate(0,9.56,22.88);add(g,brass);
          }
        });
      }
      if(top){
        for(const [ang,length,level] of [[.97,6.45,23.11],[-.41,8.64,23.46]]){
          frame(rz(ang),()=>{
            cut(bronze,[[0,-2.68],[.47,-1.89],[.22,2.6],[.6,length-1.9],[0,length],[-.6,length-1.9],[-.22,2.6],[-.47,-1.89]],level,.15,.07);
            cut(light,[[0,-2.52],[.32,-1.82],[.13,2.74],[.44,length-1.85],[0,length-.17],[-.44,length-1.85],[-.13,2.74],[-.32,-1.82]],level+.19,.055,.026);
          });
        }
      }
      stone(0,0,top?23.71:23.04,1.36,1.36,12);
    });
  }
  for(const sy of [-1,1]) frame(flip(1,sy,1),()=>{
    // A scalloped collet supports the blown lip of each bulb.
    lathe(bronze,[[.001,16.86],[6.6,16.86],[8.04,17.65],[10.54,18.42],[10.8,19.38],[.001,19.38]]);
    ridge(light,16.68,7.11,.27,.78);
    ridge(brass,17.16,7.76,.34,1.01);
    lathe(enamel,[[7.24,17.15],[7.62,17.31],[8.73,17.84],[10.68,18.34],[11.17,18.95]]);
    for(let j=0;j<16;j++)frame(ry((j+.5)*pi/8),()=>{
      add(grid(5,5,(u,v)=>{
        const a=(u-.5)*.308*(.16+.84*v);
        const r=7.42+3.42*v+.18*sin(u*pi);
        return [r*sin(a),17.22+1.26*v+.075*sin(u*pi)-.28*sin(pi*v),r*cos(a)];
      }),brass);
    });
    ridge(light,18.38,11.29,.2,1.17);
    lathe(bronze,[[.001,18.6],[11.49,18.6],[12.14,19.04],[12.14,21.77],[11.49,22.22],[.001,22.22]]);
    ridge(brass,18.91,12.49,.45,1.45);
    ridge(light,19.16,12.56,.15,.28);
    lathe(lapis,[[12,19.26],[12.24,19.48],[12.24,21.41],[12,21.61]]);
    ridge(brass,21.86,12.61,.47,1.36);
    ridge(light,21.61,12.67,.14,.4);
    ridge(light,22.31,12.03,.15,.57);
    for(let j=0;j<36;j++){
      if(Math.min(j%18,18-j%18)<=3 || j%9===0) continue;
      frame(ry(j*tau/36),()=>{
        const s=j%3===0;
        cut(s?light:brass,[[0,s?19.59:19.99],[s?.46:.25,20.38],[0,s?21.21:20.8],[s?-.46:-.25,20.38]],12.195,.11,.04);
      });
    }
    // Crest wings curve around the bezel instead of floating off a flat tangent.
    for(const sz of [1,-1])frame(flip(1,1,sz),()=>{
      for(const sx of [-1,1])frame(flip(sx,1,1),()=>{
        for(let k=0;k<2;k++){
          const span=k?.32:.465;
          add(grid(16,5,(u,v)=>{
            const a=.09+u*span,w=(1-u*.93)*(.54-k*.16);
            const y=20.23+.7*u**2-.97*k+.42*k*u+(v-.5)*2*w;
            const r=12.43+.27*sin(v*pi)+.17*(1-u);
            return [r*sin(a),y,r*cos(a)];
          }),k?brass:light);
        }
      });
      cut(bronze,[[0,16.96],[1.56,19.1],[2.66,20.46],[1.18,21.49],[0,22.99],[-1.18,21.49],[-2.66,20.46],[-1.56,19.1]],11.74,.97,.16);
      cut(light,[[0,17.04],[1.25,19.14],[2.44,20.46],[1.02,21.36],[0,22.97],[-1.02,21.36],[-2.44,20.46],[-1.25,19.14]],12.72,.19,.105);
      cut(lapis,[[0,17.78],[.9,19.26],[1.87,20.41],[.89,21.1],[0,22.48],[-.89,21.1],[-1.87,20.41],[-.9,19.26]],12.97,.13,.066);
      stone(0,20.23,13.18,1.05,1.55,4);
    });
    dial(sy===1);
  });
  // Cast yokes with recessed enamel, and narrow inner braces.
  function yoke(top){
    const arch=[[13.36,2.75,1.28],[13.92,5.02,1.11],[15.02,8.3,1.02],[15.62,11.94,1.2],
      [15.12,15.63,1.45],[13.47,18.06,1.66],[11.13,19.46,1.55]];
    const inlay=[[13.43,3.4,.87],[14.05,5.34,.69],[15.11,8.75,.58],[15.59,12.04,.81],
      [15.02,15.51,1.06],[13.4,17.94,1.14],[11.33,19.35,.77]];
    bow(brass,arch,-1.66,3.32,.26,22);
    bow(bronze,[[11.52,2.89,.52],[11.84,5.39,.44],[12.47,9.23,.36],[12.3,13.61,.41],[10.81,16.77,.56],[9.55,18.25,.6]],-.53,1.06,.15,14);
    bow(light,[[11.52,2.89,.24],[11.85,5.39,.21],[12.47,9.23,.18],[12.3,13.61,.23],[10.82,16.71,.34],[9.56,18.18,.29]],-.68,1.36,.11,14);
    for(const sz of [1,-1])frame(flip(1,1,sz),()=>{
      bow(lapis,inlay,1.57,.28,.1,19);
      bow(enamel,[[13.92,4.88,.04],[15.04,8.2,.38],[15.57,11.58,.56],[15.47,13.7,.22]],1.81,.11,.043,12);
      bow(light,[[13.37,3.96,.26],[14.15,6.19,.11],[15.18,10.5,.028]],1.82,.19,.064,9);
      rivet(12.1,18.86,1.89,.38);
    });
    // A gilded leaf turns up at the shoulder, or down to form a foot.
    const plume=[[15.03,12.12,.23],[15.58,14.48,1.04],[16.51,17.24,1.16],
      [16.53,19.54,.84],top?[15.64,22.02,.39]:[15.4,22.15,.85],top?[14.12,23.77,.033]:[14.6,23.95,1.02]];
    bow(brass,plume,-1.91,3.82,.24,16);
    for(const sz of [1,-1])frame(flip(1,1,sz),()=>{
      const stripe=[[15.65,15.33,.15],[16.55,17.37,.73],[16.5,19.47,.48],top?[15.73,21.81,.05]:[15.5,22.01,.42]];
      bow(lapis,stripe,1.83,.2,.077,11);
      bow(light,[[15.74,15.66,.25],[16.58,17.76,.14],[16.56,19.85,.02]],1.98,.16,.056,8);
      cut(bronze,[[15.28,10.53],[16.08,12.99],[17.11,14.24],[15.57,16.72],[13.87,14.33],[14.83,12.81]],1.53,.61,.12);
      stone(15.5,14.19,2.18,1.16,1.69,4);
    });
    if(!top){
      frame(tr(14.44,23.96,0).multiply(flip(.79,1,1.48)),()=>{
        plate(bronze,0,2.32,.62,.26,12);
        ridge(light,-.26,2.36,.16,.48,12);
        plate(lapis,.62,2.11,.21,.11,12);
      });
    }
  }
  for(const sx of [-1,1])for(const sy of [-1,1]){
    frame(flip(sx,sy,1),()=>yoke(sy===1));
  }
  // The movement is mirrored front to back. Each pierced wheel has a bevel
  // around its entire tooth profile and polished spoke faces.
  function wheel(large,phase){
    const teeth=large?16:9,n=teeth*6;
    const m=large?brass:copper;
    frame(rz(phase),()=>{
      add(grid(n,6,(u,v,i,j)=>{
        const tooth=i%6;
        const angle=(Math.floor(i/6)+[0,.19,.29,.63,.73,.84][tooth])*tau/teeth;
        const height=tooth===2||tooth===3?3.98:3.38;
        const radii=[2.72,height-.12,height,height,height-.105,2.88,2.72];
        const z=[0,0,.14,.48,.63,.63,.48][j];
        const c=new C([0xa16344,0xad744a,0xb7794b,0xf3be77,0xffffff,0xffe7ad,0xbc7051][j]);
        return [radii[j]*sin(angle),-radii[j]*cos(angle),z,c];
      },true),m);
      frame(face,()=>ridge(light,.56,2.98,.13,.3,large?48:30));
      const count=large?6:4;
      for(let k=0;k<count;k++)frame(rz(k*tau/count),()=>{
        cut(m,[[-.52,.86],[.4,.86],[.18,2.28],[.42,2.8],[-.31,2.8],[-.13,2.16]],.03,.42,.071);
      });
      frame(face,()=>plate(large?copper:brass,.28,1.61,.4,.12,large?24:16));
      if(large){
        frame(face,()=>ridge(light,.67,1.43,.11,.3,24));
        stone(0,0,.73,1.03,1.03,8);
      }else{
        frame(face,()=>plate(lapis,.71,1.07,.27,.11,12));
        rivet(0,0,.99,.61,light);
      }
    });
  }
  for(const sx of [-1,1]) frame(flip(sx,sx,1).multiply(tr(13.38,0,0)),()=>{
    // A fixed bridge carries the spindle between the two wheels.
    bow(lapis,[[-3.39,0,.86],[-2.17,.19,.62],[0,0,.81],[2.17,-.19,.62],[3.39,0,.86]],-.57,1.14,.17,12);
    frame(face,()=>{
      lathe(lapis,[[2.98,-1.63],[4.1,-1.63],[4.51,-1.24],[4.51,1.24],[4.1,1.63],[2.98,1.63],[2.98,-1.63]],48);
      plate(bronze,0,1.16,2.05,.13,20);
      ridge(copper,.73,1.35,.22,.41,20);
      ridge(copper,-.73,1.35,.22,.41,20);
    });
    const x=-4.49,y=3.8;
    bow(bronze,[[-2.87,.1,.4],[-4.64,1.88,.51],[x,y,1.14],[-2.98,5.36,.52],[-1.38,6.5,.21]],-1.2,2.4,.17,13);
    frame(tr(x,y,0).multiply(face),()=>plate(lapis,0,1.62,1.93,.25,24));
    for(const sz of [1,-1]) frame(flip(1,1,sz),()=>{
      frame(face,()=>ridge(light,1.59,4.46,.27,.48,48));
      frame(tr(0,0,1.96),()=>wheel(true,.022));
      frame(tr(x,y,1.96).multiply(flip(.56,.56,1)),()=>wheel(false,0));
    });
  });
  for(const [m,b] of batches){
    const g=new THREE.BufferGeometry();
    g.setIndex(b.i);
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,m.transparent?4:3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    const part=new THREE.Mesh(g,m);
    part.name=m.name;
    part.renderOrder=m===luster?2:m===air?1:0;
    root.add(part);
  }
  root.rotation.y=Math.atan2(view[0],view[2])-pathAngle;
  root.scale.setScalar(.01);
  return root;
}
