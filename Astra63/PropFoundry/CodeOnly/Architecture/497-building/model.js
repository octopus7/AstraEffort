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

// Hewn rectangular stock. Individually chamfered corners keep the
// repeated framing and siding light enough for scene use.
function joinery(shop) {
  const {rand,shell,tube,vertex}=shop;
  function stock(b,col,start,end,width,depth,edge,opt={}){
    const a=start.clone(),dir=end.clone().sub(a),length=dir.length();
    const w=dir.clone().normalize();
    const u=opt.across?opt.across.clone():Math.abs(w.z)>.999?V(1,0,0):V(w.y,-w.x,0).normalize();
    const v=u.clone().cross(w).normalize();
    const W=width/2,D=depth/2,R=Math.min(W*.43,D*.43,edge), bevel=R*.8/length;
    const p=(t,x,z)=>a.clone().addScaledVector(dir,t).addScaledVector(u,x).addScaledVector(v,z);
    const stops=[0,bevel,1-bevel,1],last=3;
    const shades=stops.map(t=>opt.shade?opt.shade(t):1);
    const radius=stops.map(()=>[0,1,2,3].map(()=>R*(.86+rand()*.34)));
    shell(b,last,12,(i,j)=>{
      const corner=Math.floor(j/3), r=radius[i][corner];
      const sx=[1,-1,-1,1][corner], sz=[1,1,-1,-1][corner];
      const cut=i===0||i===last?R*.7:0;
      const points=[[W,D-r],[W-.293*r,D-.293*r],[W-r,D]];
      const [x,z]=points[corner%2?2-j%3:j%3];
      return [p(stops[i],(x-cut)*sx,(z-cut)*sz),rgb(col,shades[i]*(j%3===1?1.1:1)*(cut?.84:1.03))];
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
  function stud(b,col,center,out,size=1){
    const pts=steps=>steps.map(v=>center.clone().addScaledVector(out,v*size));
    tube(b,0x31353a,pts([-.003,.003,.011,.014]),[.049,.056,.055,.046].map(v=>v*size),10);
    tube(b,col,pts([.01,.017,.036,.041]),[.035,.037,.034,.027].map(v=>v*size),6);
  }
  return {stock,grain,brush,stud};
}

export const view=[.61,.32,1];

// 작은 장작 헛간. Front opening faces +Z. Four post shoes define y=0.
// Post centers span 2.04 by .84 m. The roof overhangs on all four sides.
export function createProp(){
  const shop=atelier(497);
  const {finish,rand,shell,vertex,tube,build}=shop;
  const {stock,grain,stud}=joinery(shop);
  const frame=finish('Chestnut frame • hewn and oiled',.81);
  const boards=finish('Riven oak • siding and rafters',.85);
  const cut=finish('Seasoned firewood • exposed grain',.88);
  const bark=finish('Mixed hardwood • rough bark',.97);
  const iron=finish('Weathered wrought nails',.58,.56);
  const slate=finish('Hand-split blue slate',.77);
  const ridge=finish('Kiln-fired ridge tiles',.64);
  const pick=colors=>colors[Math.floor(rand()*colors.length)];
  const pitch=.515,cs=1/Math.hypot(1,pitch),sn=pitch*cs,top=2.243;
  const slateHues=[0x335664,0x4a7c8c,0x436984,0x3c657a,0x557f8c,0x4d7585,0x345868];
  const plankHues=[0x804626,0x985431,0x995733,0x874427,0x723d23];
  const walnut=0x8d4d2b;
  const pewter=0xa5997c;
  const treenail=(pos,n,k=1)=>{
    const knots=[-.004,.004,.012,.016].map(d=>pos.clone().addScaledVector(n,d*k));
    tube(iron,0x56453a,knots,[.022,.025,.022,.015].map(r=>r*k),7);
  };
  // Ventilated deck, skids, full height corner posts, and side laths.
  for(const x of [-.78,0,.78]){
    stock(frame,0x60341f,V(x, .073,-.505),V(x,.073,.505),.138,.146,.014);
  }
  for(let j=0;j<4;j++){
    const z=(j-1.5)*.238;
    const floor=stock(boards,0x99542e,V(-1.022,.168,z),V(1.022,.168,z),.087,.223,.013);
    if(j===3)grain(boards,floor,0x914422,7);
  }
  for(const s of [-1,1]){
    const x=1.02*s;
    for(const f of [-1,1]){
      const z=.42*f;
      const post=stock(frame,0xa65c32,V(x,0,z),V(x,1.575,z),.149,.151,.018);
      grain(frame,post,0x90502b,7,f,false,true);
      grain(frame,post,0x985832,4,s,true);
      stock(iron,0x414343,V(x,0,z),V(x,.164,z),.174,.175,.014);
      stock(iron,0x5d5b53,V(x,.136,z),V(x,.18,z),.184,.182,.008);
      stud(iron,pewter,V(x,.085,z+f*.088),V(0,0,f),.59);
      const brace=stock(frame,0xbe7942,V(s*1.001,1.145,z),V(s*.665,1.485,z),.098,.1,.013);
      grain(frame,brace,0x9c5934,3,f);
      treenail(brace.face(f)(.28,0,.001),V(0,0,f),.82);
    }
    for(let j=0;j<5;j++){
      const y=.33+j*.238;
      const siding=stock(boards,pick(plankHues),V(1.094*s,y,-.488),V(1.094*s,y+.008*rand(),.488),.053,.161,.011,{across:V(1,0,0)});
      grain(boards,siding,0x834926,5,s,true,j%2===1);
      for(const z of [-.42,.42])treenail(V(s*1.121,y,z),V(s,0,0),.79);
    }
    stock(frame,walnut,V(x,1.501,-.66),V(x,1.501,.66),.157,.128,.015);
  }
  for(let j=0;j<5;j++){
    const y=.33+j*.238;
    const back=stock(boards,pick(plankHues),V(-1.076,y,-.494),V(1.076,y,-.494),.169,.053,.009);
    grain(boards,back,0x854023,6,-1,false,j%2===0);
    for(const x of [-1.02,1.02])treenail(V(x,y,-.522),V(0,0,-1),.78);
  }
  for(const f of [-1,1]){
    const z=.42*f,n=V(0,0,f);
    const tie=stock(frame,0xb26a38,V(-1.18,1.524,z),V(1.18,1.524,z),.156,.158,.017);
    grain(frame,tie,0x9d522c,9,f,false,true);
    for(const s of [-1,1])stud(iron,pewter,V(s*1.021,1.501,f*.66),n,.64);
    const king=stock(frame,0x9e562e,V(0,1.58,z),V(0,2.187,z),.14,.14,.014);
    grain(frame,king,0x884420,4,f);
    stud(iron,pewter,V(0,1.526,z+.08*f),n,.68);
    for(const s of [-1,1]){
      stock(frame,0xa96736,V(.037*s,1.574,z),V(.463*s,1.972,z),.089,.091,.014);
      const p=stock(frame,0x874327,V(-s*.022,2.201,z),V(s*1.317,1.512,z),.129,.134,.016);
      grain(frame,p,0x743418,5,f);
    }
  }
  // Two overlapping courses of material: close-boarded sheathing below
  // pitched rows of slate. The exposed corner chips are cut into every tile.
  const roof=(sign,t,z,h)=>V(sign*(cs*t+sn*h),top-sn*t+cs*h,z);
  for(const sign of [-1,1]){
    stock(boards,0x593422,roof(sign,0,0,.014),roof(sign,1.489,0,.014),1.36,.078,.014,{across:V(0,0,sign)});
    for(const f of [-1,1]){
      const z=.713*f;
      const rake=stock(frame,0x985532,roof(sign,-.022,z,.048),roof(sign,1.565,z,.048),.151,.095,.018);
      grain(frame,rake,0x914520,7,f,false,true);
      for(const t of [.23,1.437])treenail(roof(sign,t,z+.048*f,.048),V(0,0,f),.86);
    }
    stock(frame,0x743a24,roof(sign,1.45,-.668,-.04),roof(sign,1.45,.668,-.04),.105,.13,.014);
    for(let row=0;row<5;row++){
      const count=row%2===0?5:6;
      for(let j=0;j<count;j++){
        const width=1.375/count,center=width*(j+.5-count/2);
        const t0=row*.296-.033;
        const length=.389+(rand()-.5)*.035;
        const shade=pick(slateHues),tilt=(rand()-.5)*.018;
        const radius=width*.492;
        const edge=.035*rand()+.022;
        const warp=.006*rand(),offset=(rand()-.5)*.007;
        const sections=[0,.067,.82,.948,.991,1];
        shell(slate,5,8,(i,j)=>{
          const s=sections[i],w=radius-(i===5?edge:i===4?.56*edge:i===3?.12*edge:0);
          const thick=i===5?.011:i===0?.016:.028;
          const x=[w,w-.014,-w+.014,-w,-w,-w+.014,w-.014,w][j];
          const h=[thick*.52,thick,thick,thick*.52,-thick*.62,-thick,-thick,-thick*.62][j];
          const rise=.073+offset+s*.079+h+warp*x;
          const t=t0+length*s+tilt*x;
          const p=roof(sign,t,center+x*sign,rise);
          return [p,rgb(shade,[.52,.6,1,.99,1.17,.81][i]*(j>=4?.54:1))];
        });
      }
    }
  }
  // Bent clay caps shed water at the ridge. A separate overlapping lip
  // catches the light without a metal strip or any freestanding finial.
  for(let j=0;j<6;j++){
    const z=.79-j*.255;
    const profile=[[.169,-.066],[.169,-.041],[.083,.052],[.041,.075],[0,.081],
       [-.041,.075],[-.083,.052],[-.169,-.041],[-.169,-.066],[-.15,-.071],
       [-.074,.017],[0,.043],[.074,.017],[.15,-.071]];
    shell(ridge,4,profile.length,(i,k)=>{
      const [x,y]=profile[k],h=[.005,.013,.012,0,-.012][i];
      return [V(x,top+.117+y+h,z-[0,.013,.04,.22,.28][i]),rgb(0x345667,[.79,1.24,1.07,1,.82][i]*(k>8?.54:1))];
    });
  }

  // Seasonal split billets. Each one has torn bark, a lighter sapwood
  // boundary and uneven heartwood rings around its own offset center.
  function billet(x,y,r){
    const ct=9;
    const front=(Math.abs(x)>.7&&y>1.12?.213:.30)+.139*rand(),rear=-.42+.123*rand();
    const bx=(rand()-.5)*.023,by=(rand()-.5)*.017;
    const c=pick([0xcf8c4b,0xb46f36,0xe19f54,0xad5b2b,0xd48c40,0xc28048]);
    const dark=pick([0x633a25,0x4e3325,0x764128,0x8a5134,0x5f3c2a]);
    const phi=TAU*rand(),shaved=rand()>.47;
    const section=Array.from({length:ct},(_,k)=>{
      const a=TAU*k/ct+phi;
      const rad=r*(.93+.14*rand())*(shaved&&(k===0||k===1)?.6:1);
      return [Math.cos(a)*rad,-Math.sin(a)*rad,.72+.39*rand()];
    });
    shell(bark,3,ct,(i,k)=>{
      const [u,v,g]=section[k];
      const z=[rear,rear+.019,front-.017,front][i],t=(front-z)/(front-rear);
      const q=[.915,1,1,.939][i];
      return [V(x+u*q+bx*t,y+v*q+by*t,z),rgb(dark,g*(i===3?1.12:.96))];
    },false);
    for(const f of [-1,1]){
      const frontCut=f===1;
      const z=frontCut?front:rear,ox=x+(frontCut?0:bx),oy=y+(frontCut?0:by);
      const cx=(rand()-.5)*r*.31,cy=(rand()-.5)*r*.31;
      const p=(k,scale)=>V(ox+cx*(1-scale)+section[k][0]*scale,oy+cy*(1-scale)+section[k][1]*scale,z);
      const gain=.72+.19*y+.13*Math.sin(phi);
      const center=vertex(cut,p(0,0),rgb(c,.69*gain),.5,.5);
      const ring=.315+.12*Math.sin(phi);
      const scales=frontCut?[ring,ring+.065,.66,.767,.939]:[.49,.8,.915];
      let last;
      for(let j=0;j<scales.length;j++){
        const q=scales[j];
        const row=section.map(([u,v],k)=>{
          const color=j===scales.length-1?rgb(dark,.46):rgb(c,gain*(frontCut?[.96,.68,.97,1.19]:[.87,1.03])[j]*(.91+.19*rand()));
          return vertex(cut,p(k,q),color,.5+.45*q*u/r,.5+.45*q*v/r);
        });
        for(let k=0;k<ct;k++){
          const l=(k+1)%ct;
          const a=frontCut?k:l,b=frontCut?l:k;
          if(last)cut.faces.push(last[a],last[b],row[b],last[a],row[b],row[a]);
          else cut.faces.push(center,row[b],row[a]);
        }
        last=row;
      }
      if(frontCut){
        const k=Math.floor(rand()*ct),a=TAU*k/ct+phi;
        const t=V(Math.sin(a),Math.cos(a),0);
        const chip=(u,v)=>vertex(cut,p(k,u).addScaledVector(t,r*v).add(V(0,0,.0015)),rgb(dark),u,v+.5);
        const i=chip(.81,-.042),j=chip(.81,.042),m=chip(.56,.009),n=chip(.56,.058),e=chip(.15+.22*rand(),-.082);
        cut.faces.push(i,j,n,i,n,m,m,n,e);
      }
    }
  }
  for(let row=0;row<7;row++){
    const n=[9,8,9,8,8,6,4][row];
    for(let k=0;k<n;k++){
      const x=(k-4+(row===6?1:0)+.5*(row%2)+.081*(rand()-.5))*.201;
      const y=.309+row*.1725+.011*(rand()-.5);
      billet(x,y,.101+.006*(rand()-.5));
    }
  }
  return build();
}

