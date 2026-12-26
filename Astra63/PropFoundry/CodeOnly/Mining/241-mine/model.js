import * as THREE from 'three';

const TAU = 2*Math.PI;
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const rgb = (color,k=1)=>new THREE.Color(color).multiplyScalar(k);

// Assemble each finish in one draw call. Rings advance along the length,
// with the angular tangents running clockwise about the longitudinal axis.
function atelier(seed) {
  const root = new THREE.Group(), bins=[];
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function finish(name,roughness=.78,metalness=0) {
    const bin = {name,roughness,metalness, xyz:[],uv:[],colors:[],faces:[]};
    bins.push(bin);
    return bin;
  }
  function vertex(b,p,c,u,v) {
    const i=b.xyz.length/3;
    b.xyz.push(p.x,p.y,p.z);
    b.colors.push(c.r,c.g,c.b);
    b.uv.push(u,v);
    return i;
  }
  function shell(b,m,n,sample,closed=true) {
    const ids=[],points=[];
    for(let i=0;i<=m;i++){
      const ring=[],row=[];
      for(let j=0;j<n;j++){
        const [p,c]=sample(i,j,TAU*j/n);
        ring.push(vertex(b,p,c,j/n,i/m));
        row.push([p,c]);
      }
      ids.push(ring); points.push(row);
      if(i)for(let j=0;j<n;j++){
        const a=ids[i-1],d=ids[i],k=(j+1)%n;
        b.faces.push(a[j],d[j],d[k],a[j],d[k],a[k]);
      }
    }
    if(closed)for(const i of [0,m]){
      const row=points[i],c=V(0,0,0);
      for(const [p] of row)c.add(p);
      const center=vertex(b,c.divideScalar(n),row[0][1],.5,.5);
      const rim=row.map(([p,col],j)=>vertex(b,p,col,.5+.5*Math.cos(TAU*j/n),.5+.5*Math.sin(TAU*j/n)));
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        b.faces.push(center,rim[i?k:j],rim[i?j:k]);
      }
    }
  }
  function tube(b,color,points,radii,sides=7) {
    const last=points.length-1;
    let u;
    const axes=points.map((p,i)=>{
      const w=points[Math.min(last,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      if(!u)u=Math.abs(w.x)<.85?V(1,0,0):V(0,0,1);
      u=u.clone().addScaledVector(w,-w.dot(u)).normalize();
      return [u,u.clone().cross(w)];
    });
    shell(b,last,sides,(i,j,a)=>{
      const r=Array.isArray(radii)?radii[i]:radii;
      const p=points[i].clone().addScaledVector(axes[i][0],r*Math.cos(a)).addScaledVector(axes[i][1],r*Math.sin(a));
      return [p,rgb(color,.93+.12*i/last)];
    });
  }
  function build(){
    for(const b of bins){
      if(!b.xyz.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [key,data,n] of [['position',b.xyz,3],['color',b.colors,3],['uv',b.uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
      g.setIndex(b.faces);
      g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.roughness,metalness:b.metalness});
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=b.name;
      root.add(mesh);
    }
    return root;
  }
  return {rand,finish,vertex,shell,tube,build};
}

// Hewn rectangular stock. Edge support loops retain broad flat tool marks,
// and each intermediate section has its own worn corners.
function joinery(shop) {
  const {rand,shell,tube,vertex}=shop;
  function stock(b,col,start,end,width,depth,edge,opt={}){
    const a=start.clone(),dir=end.clone().sub(a),length=dir.length();
    const w=dir.clone().normalize();
    const u=opt.across?opt.across.clone():Math.abs(w.z)>.999?V(1,0,0):V(w.y,-w.x,0).normalize();
    const v=u.clone().cross(w).normalize();
    const W=width/2,D=depth/2,R=Math.min(W*.43,D*.43,edge), bevel=R*.8/length;
    const p=(t,x,z)=>a.clone().addScaledVector(dir,t).addScaledVector(u,x).addScaledVector(v,z);
    const wearing=opt.hand||0;
    const stops=wearing?[0,bevel*.33,bevel,bevel*1.6,.18,.37,.52,.74,.89,1-bevel*1.6,1-bevel,1-bevel*.33,1]:
      [0,bevel*.33,bevel,bevel*1.5,1-bevel*1.5,1-bevel,1-bevel*.33,1];
    const last=stops.length-1;
    const corners=stops.map((t,i)=>[0,1,2,3].map(j=>{
      const l=Math.min(i,last-i),r=R*(1+wearing*(rand()-.35)*(l<2?.3:1.05));
      const sx=[1,-1,-1,1][j],sz=[1,1,-1,-1][j];
      const inset=l===0?.81*R:l===1?.20*R:0;
      const h=Math.min(r,Math.min(W,D)*.43);
      const points=[[W, D-1.34*h],[W,D-h],[W-.28*h,D-.3*h],[W-h,D],[W-1.34*h,D]];
      if(j%2)points.reverse();
      return points.map(([x,z])=>[(x-inset)*sx,(z-inset)*sz]);
    }));
    const shades=stops.map(t=>(opt.shade?opt.shade(t):1)*(.993+rand()*.014));
    shell(b,last,20,(i,j)=>{
      const [x,z]=corners[i][Math.floor(j/5)][j%5];
      const l=Math.min(i,last-i);
      const gain=[.94,1.04,1.12,1.02,1][j%5]*(l===0?.88:l===1?1.14:1);
      return [p(stops[i],x,z),rgb(col,shades[i]*gain)];
    });
    function face(sign=1,side=false){
      const f=(t,x,lift=.001)=>side?p(t,sign*(W+lift),x):p(t,x,sign*(D+lift));
      f.reverse=side?sign<0:sign>0;
      return f;
    }
    return {w,u,v,W,D,R,length,p,face};
  }
  // Paint narrow, irregular calligraphic streaks directly on a cut face.
  function brush(b,coords,points,c,k=1){
    const idx=points.map(([t,x,r,shade=1],i)=>[-1,1].map(sign=>
      vertex(b,coords(t,x+sign*r),rgb(c,k*shade),sign*.5+.5,i/points.length)));
    for(let i=1;i<idx.length;i++){
      const [a,z]=idx[i-1],[d,e]=idx[i];
      if(coords.reverse)b.faces.push(a,e,d,a,z,e);
      else b.faces.push(a,d,e,a,e,z);
    }
  }
  function grain(b,s,c,n,sign=1,side=false,knotted=false){
    const f=s.face(sign,side),r=(side?s.D:s.W)-1.9*s.R;
    const t0=.28+rand()*.44,q=(rand()-.5)*r*.98,ry=Math.min(.13,.87*r/s.length),rx=.225*r;
    for(let j=0;j<n;j++){
      const x=(((j+rand()*.62)/n)*1.88-.88)*r;
      const k=.55+rand()*.9;
      const start=.04+rand()*.74,span=Math.min(.97-start,.08+.47*rand());
      const phase=rand()*7;
      const mark=[];
      for(let i=0;i<=6;i++){
        const a=i/6,t=start+span*a;
        const rough=(rand()-.5)*.022+.049*Math.sin(5.7*a+phase);
        const bend=knotted?Math.sign(x-q)*.43*rx*Math.exp(-((t-t0)**2/(ry*ry)+(x-q)**2/(rx*rx))*.48):0;
        mark.push([t,x+rough*r+bend,r*k*(.002+.025*Math.sin(a*Math.PI)),.9+rand()*.21]);
      }
      brush(b,f,mark,c,j%3?.56+rand()*.23:1.35+rand()*.19);
    }
    if(knotted){
      for(const [a,hue,wid] of [[1,.65,.038],[.78,1.28,.052],[.5,.5,.09],[.27,.33,.27]]){
        const ids=[];
        for(let j=0;j<=16;j++){
          const t=j*TAU/16;
          ids.push([-1,1].map(m=>{
            const k=(a+wid*m)*(1+.12*Math.sin(t*3+.9)+.03*Math.sin(t*7));
            const dt=ry*k*Math.sin(t),dx=rx*k*(Math.cos(t)+Math.sin(t)*.34);
            return vertex(b,f(t0+dt,q+dx,.0021),rgb(c,hue),j/16,m*.5+.5);
          }));
          if(j){
            const [x,y]=ids[j-1],[z,w]=ids[j];
            if(f.reverse)b.faces.push(x,y,z,y,w,z);
            else b.faces.push(x,z,y,y,z,w);
          }
        }
      }
    }
  }
  function check(b,s,sign,atTop,c){
    const edge=(atTop?1:0), side=atTop?-1:1;
    const x=s.W*(rand()-.5)*.92,w=.043*s.W;
    const m=s.R/s.length;
    const f=s.face(sign);
    const steps=[[m,x,w],[m+.023,x-w*1.58,.74*w],[m+.041,x+w,.64*w],[m+.095,x+1.4*w,.49*w],
      [m+.112,x+3*w,.3*w],[m+.167+rand()*.073,x+w,.016*w]];
    brush(b,f,steps.map(([t,y,r])=>[edge+side*t,y,r]),c,.48);
  }
  function stud(b,col,center,out,size=1){
    const pts=steps=>steps.map(v=>center.clone().addScaledVector(out,v*size));
    tube(b,0x31353a,pts([-.003,.003,.011,.014]),[.049,.056,.055,.046].map(v=>v*size),10);
    tube(b,col,pts([.01,.017,.036,.041]),[.035,.037,.034,.027].map(v=>v*size),6);
  }
  return {stock,grain,brush,check,stud};
}

export const view=[.49,.24,1];

// 갱도 나무 지지대. Repeat along Z, 2.4–3.0 m apart. Rails go
// through the centered opening. Underside of the lintel at 2.765 m.
export function createProp(){
  const shop=atelier(241);
  const {finish,rand,tube,shell,build}=shop;
  const {stock,grain,brush,check,stud}=joinery(shop);
  const oak=finish('Split larch • pitch and adze marks',.84);
  const steel=finish('Blue-black iron shoes and fishplates',.57,.58);
  const bolts=finish('Galvanized bolt heads',.42,.71);
  const paint=finish('Worn yellow pit markings',.93);
  const graphite=0x455261, bright=0x73838d,studColor=0xb2a78c;
  const lintel=stock(oak,0xa05b34,V(-1.96,2.975,0),V(1.96,2.975,0),.42,.495,.041,
    {hand:1,shade:t=>.97-.22*Math.exp(-(((Math.abs(t-.5)-.34)/.054)**2))});
  for(const sign of [-1,1]){
    grain(oak,lintel,0x9d5730,17,sign,false,true);
    grain(oak,lintel,0xab6438,10,sign,true);
    check(oak,lintel,sign,true,0x6c381d);
    check(oak,lintel,sign,false,0x713d21);
    // Old, uneven end-grain growth rings around the heart of the beam.
    for(let n=1;n<6;n++){
      const pts=[];
      for(let i=0;i<=20;i++){
        const a=TAU*i/20,r=n*.028*(1+.032*Math.sin(4*a));
        pts.push(V(sign*1.9608,2.972+r*Math.cos(a),.017+.98*r*Math.sin(a)));
      }
      tube(oak,n===1?0x5f321d:0x794021,pts,n===1?.006:.0032,4);
    }
    const leg=stock(oak,sign<0?0x95512c:0x9d5731,V(1.552*sign,.046,0),V(1.313*sign,2.77,0),.377,.387,.034,
      {hand:1,shade:t=>.33+.66*Math.sin(Math.PI*(t*.89+.045))});
    for(const f of [-1,1]){
      grain(oak,leg,0x844829,13,f,false,true);
      grain(oak,leg,0x7e4426,10,f,true,true);
      const face=leg.face(f);
      // Faded safety paint, applied in two parallel strokes.
      for(const h of [.324,.382]){
        const top=[],bottom=[];
        for(let i=0;i<=13;i++){
          const x=(i/13-.5)*.268;
          const t=h+x*sign*.195;
          const nick=rand()>.68?.007*rand():0;
          top.push([t+.013-nick,x,0]);
          bottom.push([t-.013+rand()*.003,x,0]);
        }
        const ids=top.map(([t,x],i)=>[bottom[i][0],t].map((u,j)=>shop.vertex(paint,face(u,x,.0025),rgb(0xe8a736,.8+.23*rand()),i/13,j)));
        for(let i=1;i<ids.length;i++){
          const [a,b]=ids[i-1],[c,d]=ids[i];
          if(f>0)paint.faces.push(a,c,b,b,c,d);
          else paint.faces.push(a,b,c,b,d,c);
        }
        for(let j=0;j<4;j++){
          const x=(rand()-.5)*.237,t=h+x*sign*.195;
          const chip=(u,q)=>face(u,q,.0033);
          chip.reverse=face.reverse;
          brush(oak,chip,[[t-.016,x,.00012],[t-.006,x+.002,.003],[t+.008,x,.002],[t+.018,x+.002,.0002]],0x914d29);
        }
      }
    }
    const brace=stock(oak,0xb06737,V(1.325*sign,1.92,0),V(.49*sign,2.775,0),.255,.303,.026,
      {hand:1,shade:t=>.68+.39*Math.sin(Math.PI*t)});
    for(const f of [-1,1]){
      grain(oak,brace,0x9e562b,8,f,false,true);
      grain(oak,brace,0x864929,5,f,true);
      for(const t of [.213,.82]){
        const at=brace.face(f)(t,0,0);
        stud(bolts,studColor,at,V(0,0,f),.92);
      }
    }
    // Boxed iron foot, rolled rims and middle reinforcing strap.
    const shoe=(y0,y1,w,d,r,c)=>stock(steel,c,V(sign*1.55,y0,0),V(sign*1.55,y1,0),w,d,r);
    shoe(0,.082,.514,.522,.021,graphite);
    shoe(.062,.33,.436,.446,.025,0x3b4550);
    shoe(.288,.346,.458,.475,.014,bright);
    const band=(t,h,w,d,c)=>stock(steel,c,leg.p(t-h,0,0),leg.p(t+h,0,0),w,d,.013);
    band(.19,.023,.402,.413,graphite);
    band(.841,.025,.407,.421,graphite);
    // Tenon shoulders and iron collar under the cap.
    const x=sign*1.325;
    stock(oak,0x6b391f,V(x,2.59,0),V(x,2.79,0),.45,.43,.024,{hand:.67});
    stock(steel,graphite,V(x,2.688,0),V(x,2.783,0),.49,.487,.018);
    stock(steel,graphite,V(x-.10,2.975,0),V(x+.10,2.975,0),.46,.545,.018);
    for(const side of [-1,1]){
      const n=V(0,0,side);
      stud(bolts,0x9c9884,V(1.55*sign,.188,.223*side),n,1.14);
      stud(bolts,studColor,V(sign*1.768,2.975,side*.247),n,1.07);
      stud(bolts,studColor,V(x,3.03,.273*side),n,1.02);
      stud(bolts,studColor,leg.face(side)(.19,0,.014),n,.82);
      stud(bolts,studColor,leg.face(side)(.841,0,.017),n,.88);
      // Downward keyed tie plate with a broadened shoulder.
      const key=[[2.47,.066,.202],[2.48,.081,.201],[2.52,.088,.201],[2.65,.091,.222],
        [2.72,.091,.258],[2.745,.098,.273],[2.83,.113,.274],[2.88,.108,.274],[2.901,.088,.274]];
      shell(steel,key.length-1,8,(i,j)=>{
        const [y,r,z]=key[i];
        const a=[r,r-.009,-r+.009,-r,-r,-r+.009,r-.009,r];
        const b=[.018,.025,.025,.018,-.006,-.012,-.012,-.006];
        return [V(x+a[j]*side,y,side*(z+b[j])),rgb(0x586470,1+Math.sin(i*1.54)*.09)];
      });
      stud(bolts,0xc4ad80,V(x,2.555,.233*side),n,.91);
      stud(bolts,0xc4ad80,V(x,2.821,.298*side),n,1.05);
    }
    stud(bolts,studColor,V(1.768*sign,.182,0),V(sign,0,0),1.10);
    for(const f of [-1,1])stud(bolts,studColor,leg.face(f,true)(.19,0,.013),leg.u.clone().multiplyScalar(f),.85);
  }
  return build();
}

