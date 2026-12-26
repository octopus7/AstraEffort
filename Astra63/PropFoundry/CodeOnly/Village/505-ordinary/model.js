import * as THREE from 'three';

// 두레박 없는 나무우물 — 1.68 m at the lip, 1.19 m clear shaft.
// Origin at the centre of the staves on the ground. The loose rope has no bucket.
export const view=[.58,.30,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='두레박 없는 나무우물';

  const Vec = THREE.Vector3, v3=(...v)=>new Vec(...v);
  const batches=[];
  const bucket=(name,roughness=.86,metalness=0)=>{
    const out={name,roughness,metalness,p:[],c:[],n:[],uv:[]};
    batches.push(out);return out;
  };
  let state = 177761;
  const rand=()=> (state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
  const r=(a,b)=>a+(b-a)*rand();
  const choice=a=>a[Math.floor(rand()*a.length)];
  const tint=(c,a=1)=> (c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(a);
  const point=(x,y,z,c)=>[x,y,z,c];
  let basis=null;
  function local(o,u,v,callback){
    const old=basis,w=u.clone().cross(v).normalize();
    basis=([x,y,z,c])=>[o.x+x*u.x+y*v.x+z*w.x,o.y+x*u.y+y*v.y+z*w.y,o.z+x*u.z+y*v.z+z*w.z,c];
    callback();
    basis=old;
  }
  function tri(m,a,b,c){
    if(basis){a=basis(a);b=basis(b);c=basis(c);}
    const nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const len=Math.hypot(nx,ny,nz);
    if(len<1e-10)return;
    const xy=Math.abs(nz)>=Math.max(Math.abs(nx),Math.abs(ny));
    const xz=!xy&&Math.abs(ny)>=Math.abs(nx);
    for(const [x,y,z,k] of [a,b,c]){
      m.p.push(x,y,z);m.c.push(k.r,k.g,k.b);
      m.n.push(nx/len,ny/len,nz/len);
      m.uv.push(xy||xz?x:z,xz?z:y);
    }
  }
  const quad=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d);};
  // Polygon in the XY plane, bevel on both faces. Duplicate corner normals retain the chisel cuts.
  function relief(m,poly,back,front,bevel,color,fade=.86,shine=1.12){
    let q=poly.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(q)) q.reverse();
    let lo=Infinity,hi=-Infinity;
    for(const p of q){lo=Math.min(lo,p.y);hi=Math.max(hi,p.y);}
    const N=q.length, ring=[[],[],[],[]];
    const b=Math.min(bevel,(front-back)*.48);
    for(let i=0;i<N;i++){
      const pt=q[i], prev=q[(i+N-1)%N],next=q[(i+1)%N];
      const u=pt.clone().sub(prev).normalize(), v=next.clone().sub(pt).normalize();
      const k=Math.min(1.8,1/Math.max(.01,1+u.dot(v)))*b;
      const dx=-(u.y+v.y)*k, dy=(u.x+v.x)*k;
      const scale=fade+(1-fade)*(pt.y-lo)/Math.max(.00001,hi-lo);
      const put=(j,t,z,f)=>ring[j].push(point(pt.x+t*dx,pt.y+t*dy,z,tint(color,f*scale)));
      put(0,1,back,.83);put(1,0,back+b,.71);put(2,0,front-b,.79);put(3,1,front,shine);
    }
    const faces=THREE.ShapeUtils.triangulateShape(q,[]);
    for(const [i,j,k] of faces){
      tri(m,ring[3][i],ring[3][j],ring[3][k]);
      tri(m,ring[0][k],ring[0][j],ring[0][i]);
    }
    for(let j=0;j<3;j++){
      for(let i=0;i<N;i++){
        const k=(i+1)%N;
        quad(m,ring[j][i],ring[j][k],ring[j+1][k],ring[j+1][i]);
      }
    }
  }
  function rect(x,y,w,h,t=0){
    const x0=x-w*.5,x1=x+w*.5,y0=y-h*.5,y1=y+h*.5;
    if(t===0)return [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    return [[x0+t,y0],[x1-t,y0],[x1,y0+t],[x1,y1-t],[x1-t,y1],[x0+t,y1],[x0,y1-t],[x0,y0+t]];
  }
  const ellipse=(x,y,w,h,n=12)=>Array.from({length:n},(_,i)=>[x+w*Math.cos(i*Math.PI*2/n),y+h*Math.sin(i*Math.PI*2/n)]);
  const rotate=(poly,x,y,a)=>poly.map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]);
  function loop(m,center,major,minor,A,B,radius,color,n=14,sides=6) {
    const axis=major.clone().cross(minor).normalize();
    const ring=[];
    for(let i=0;i<n;i++){
      const t=i*2*Math.PI/n;
      const mid=center.clone().addScaledVector(major,A*Math.cos(t)).addScaledVector(minor,B*Math.sin(t));
      const normal=major.clone().multiplyScalar(B*Math.cos(t)).addScaledVector(minor,A*Math.sin(t)).normalize();
      const row=[];
      for(let j=0;j<sides;j++){
        const b=j*2*Math.PI/sides;
        const v=mid.clone().addScaledVector(normal,radius*Math.cos(b)).addScaledVector(axis,radius*Math.sin(b));
        row.push(point(v.x,v.y,v.z,tint(color,.92+.10*Math.sin(t))));
      }
      ring.push(row);
    }
    for(let i=0;i<n;i++){
      const a=ring[i], b=ring[(i+1)%n];
      for(let j=0;j<sides;j++)quad(m,a[j],b[j],b[(j+1)%sides],a[(j+1)%sides]);
    }
  }
  function finish(){
    for(const m of batches){
      if(!m.p.length)continue;
      const geom=new THREE.BufferGeometry();
      for(const [k,a,n] of [['position',m.p,3],['color',m.c,3],['normal',m.n,3],['uv',m.uv,2]]){
        geom.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
      }
      const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:m.roughness,metalness:m.metalness});
      material.name=m.name;
      const mesh=new THREE.Mesh(geom,material);mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }

  const timber=bucket('Dark oak structural timber',.86);
  const plank=bucket('Honey chestnut well staves',.82);
  const grain=bucket('Worn grain and cut end rings',.89);
  const iron=bucket('Forged blued iron',.5,.64);
  const brass=bucket('Worn bronze fasteners',.46,.56);
  const rope=bucket('Hemp rope',.98);
  const shingle=bucket('Painted cedar shakes',.83);
  const water=bucket('Deep blue well water',.24,.24);
  const X=v3(1,0,0),Y=v3(0,1,0),Z=v3(0,0,1),nZ=v3(0,0,-1);
  const metal=0x41484b,edge=0x626769,gold=0xc28840;
  const dark=0x583323,cocoa=0x754125,honey=0xa56332;
  const staves=[0x97572b,0x854a26,0xa25c31,0xaa6533,0x874928,0x9e6035];
  const capwood=[0xba7741,0xb0713c,0xab632f,0xb76c39];
  const hemp=0xbf8747;
  function lathe(m,base,axis,profile,c,n=16){
    const u=(Math.abs(axis.z)<.95?Z:Y).clone().cross(axis).normalize();
    const v=axis.clone().cross(u);
    const rings=profile.map(([s,R,f=1])=>Array.from({length:n},(_,i)=>{
      const a=2*Math.PI*i/n;
      const p=base.clone().addScaledVector(axis,s).addScaledVector(u,R*Math.cos(a)).addScaledVector(v,R*Math.sin(a));
      return point(p.x,p.y,p.z,tint(c,f*(.97+.03*Math.sin(4*a+.45))));
    }));
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      for(let i=0;i<rings.length-1;i++)quad(m,rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]);
      if(j>0&&j<n-1){
        tri(m,rings[0][0],rings[0][k],rings[0][j]);
        const end=rings[rings.length-1];
        tri(m,end[0],end[j],end[k]);
      }
    }
  }
  const cyl=(m,base,axis,L,R,c,b=.006,n=12)=>lathe(m,base,axis,[[0,R-b,.86],[b,R,.98],[L-b,R,1],[L,R-b,1.10]],c,n);
  function stud(x,y,z,radius=.022){
    relief(brass,ellipse(x,y,radius,radius,8),z-.004,z+.012,.005,gold);
  }
  // Irregular, tapered wood fibres and a pair of growth rings around an occasional knot.
  function fibre(x,y,z,L,w,c,tilt=0){
    const pts=[];
    const f=r(-.9,.9);
    for(let j=0;j<=4;j++){
      const a=j*.25, p=1-Math.abs(2*a-1);
      const xx=x+L*tilt*(a-.5)+f*w*Math.sin(a*6.28),yy=y+L*(a-.5);
      pts.push([point(xx-w*p,yy,z,tint(c,.88)),point(xx+w*p,yy,z,tint(c))]);
    }
    for(let j=0;j<4;j++){
      const a=pts[j], b=pts[j+1];quad(grain,a[0],a[1],b[1],b[0]);
    }
  }
  function knot(x,y,z,R,c){
    const loopPt=(t,s,f)=>point(x+(Math.cos(t)+.13*Math.cos(t*3))*s*R,y+(Math.sin(t)*1.6-.34*Math.cos(t))*s*R,z,tint(c,f));
    for(let i=0;i<11;i++){
      const a=2*Math.PI*i/11,b=2*Math.PI*(i+1)/11;
      quad(grain,loopPt(a,1,.8),loopPt(b,1,.85),loopPt(b,.73,1),loopPt(a,.73,1));
      tri(grain,point(x,y,z,tint(c,.7)),loopPt(a,.41,.65),loopPt(b,.41,.62));
    }
  }
  const count=16, angle=Math.PI*2/count;
  function sector(a,b,ri,ro){
    return [[ro*Math.sin(a),-ro*Math.cos(a)],[ro*Math.sin(b),-ro*Math.cos(b)],[ri*Math.sin(b),-ri*Math.cos(b)],[ri*Math.sin(a),-ri*Math.cos(a)]];
  }
  function hoopedBand(y,h,ri,ro){
    const profile=[[ri,y,1],[ro-.009,y,.8],[ro,y+.008,.93],[ro,y+h-.008,1.04],[ro-.009,y+h,1.24],[ri,y+h,.82]];
    const q=(j,k)=>{
      const [R,h,f]=profile[j],a=(k-.5)*angle;
      return point(R*Math.sin(a),h,R*Math.cos(a),tint(metal,f));
    };
    for(let k=0;k<count;k++)for(let j=0;j<profile.length;j++){
      const n=(j+1)%profile.length;quad(iron,q(j,k),q(j,k+1),q(n,k+1),q(n,k));
    }
  }
  for(let i=0;i<count;i++){
    const a=i*angle, left=a-angle*.5, right=a+angle*.5;
    const u=v3(Math.cos(a),0,-Math.sin(a)),radial=v3(Math.sin(a),0,Math.cos(a));
    const c=choice(staves);
    local(v3(0,0,0),X,nZ,()=>{
      relief(plank,sector(left+.0032,right-.0032,.603,.779),0,.773,.014,c,.51,1);
      relief(plank,sector(left-.009,left+.009,.608,.767),.003,.786,.003,0x462618,.56,.89);
      relief(plank,sector(left,right,.602,.776),.746,.785,.004,0x60351f,.63,.82);
      const wobble=r(-.006,.006);
      relief(plank,sector(left+.002,right-.002,.580,.842),.766,.887+wobble,.019,choice(capwood),.76,1.08);
      if(i%3===0){
        const snap=sector(left+.067,left+.078,.735,.822);
        const p=snap.map(([x,y])=>point(x,y,.8875+wobble,tint(0x74411c)));
        tri(grain,p[3],p[0],p[1]);
      }
    });
    local(v3(0,0,0),u,Y,()=>{
      const front=.779*Math.cos(.5*angle);
      for(let k=0;k<10;k++){
        const z=front+.0005;
        fibre(r(-.128,.128),r(.27,.5),z,r(.09,.4),r(.0015,.0043),tint(c,choice([.46,1.21,.72])),r(-.061,.058));
      }
      if(i%3===1)knot(.038,.372,front+.001,.023,tint(c,.58));
      for(let y of [.146,.625])stud(0,y,.801*Math.cos(angle/2),.019);
      if(i%2===0){
        relief(iron,rect(0,.626,.063,.107,.012),.780,.794,.004,metal);
        stud(0,.625,.795,.019);
      }
    });
  }
  hoopedBand(.099,.094,.749,.801);
  hoopedBand(.577,.096,.749,.801);
  // The inside is finished all the way to the shaded surface of the water.
  cyl(water,v3(0,.195,0),Y,.015,.607,0x174344,.003,32);
  for(let side of [-1,1]){
    const x=side*.887;
    relief(timber,rect(x,1.236,.231,2.466,.027),-.113,.113,.017,choice([0x744026,0x7a4226]),.57);
    relief(timber,rect(x,.119,.267,.238,.021),-.145,.145,.014,dark);
    for(let y of [.201,.791,1.923]){
      relief(iron,rect(x,y,.263,.089,.011),-.134,.134,.009,metal);
      stud(x,y,.134);
    }
    for(const sign of [-1,1]){
      local(v3(x,0,0),v3(sign,0,0),Y,()=>{
        for(let k=0;k<16;k++){
          const t=r(.32,1.913);
          fibre(r(-.094,.094),t,.1134,r(.09,Math.min(.48,t*1.2)),r(.0015,.005),choice([0x4c271b,0xa35d33,0x61361e]),r(-.032,.032));
        }
        knot(-.031,side===1?1.205:1.573,.114,.021,0x4e2917);
      });
    }
    local(v3(x,0,0),v3(0,0,-side),Y,()=>{
      for(let k=0;k<10;k++)fibre(r(-.08,.08),r(.32,1.75),.116,r(.18,.53),r(.0016,.005),choice([0x4a2a19,0x96552b]),.022);
      relief(iron,rect(0,1.447,.212,.249,.037),.108,.138,.009,metal);
      for(let sy of [-1,1])for(let sx of [-1,1])stud(sx*.077,1.447+sy*.086,.138,.012);
    });
    const bracket=[[.46,2.125],[.46,2.047],[.61,2.028],[.742,1.934],[.791,1.813],[.823,1.813],[.856,2.125]];
    relief(timber,bracket.map(([a,b])=>[a*side,b]),-.079,.079,.013,0x91502b);
    stud(.705*side,2.049,.079,.016);
  }
  relief(timber,rect(0,2.134,2.112,.143,.023),-.121,.121,.014,cocoa);
  for(let s of [-1,1]){
    stud(.887*s,2.134,.12,.033);
    relief(iron,rect(.985*s,2.134,.045,.168,.009),-.132,.132,.008,metal);
  }
  // Winch and crank. The wood shaft continues through the iron cheek bearings.
  const cy=1.447;
  const along=(x,y=cy,z=0)=>v3(x,y,z);
  cyl(timber,along(-1.083),X,2.18,.094,0x8a4b27,.011,16);
  for(let j=0;j<16;j++){
    const a=(j+.5)*Math.PI/8;
    local(along(0),v3(0,-Math.sin(a),Math.cos(a)),X,()=>{
      for(let s of [-1,1]){
        fibre(.002,s*(.356+.093*Math.cos(5*a)),.09261,.27,.0028,0x5d331d,-.014);
        fibre(-.007,s*(.521+.051*Math.sin(4*a)),.09264,.209,.0025,0xc27537,.011);
      }
    });
  }
  for(let s of [-1,1]){
    const axis=v3(s,0,0);
    cyl(iron,along(.698*s),axis,.086,.111,metal,.009);
    cyl(iron,along(1.016*s),axis,.055,.117,edge,.009);
    cyl(brass,along(1.061*s),axis,.046,.086,gold,.008);
    if(s<0)cyl(iron,along(-1.094),axis,.048,.052,metal,.009,8);
  }
  for(let j=0;j<11;j++){
    loop(rope,along((j-5)*.033),Y,Z,.111+r(-.003,.003),.112,.018,choice([0xb57f40,0xc58c4c,0xd29a53]),16,6);
  }
  for(let s of [-1,1])cyl(timber,along(s*.189),v3(s,0,0),.036,.135,cocoa,.007,16);
  for(let j=0;j<2;j++)loop(rope,along(-.066+j*.139),v3(.32,1,0).normalize(),Z,.133,.128,.013,0xd29859,16,6);
  cyl(rope,along(.034,.988,.109),Y,.469,.0175,hemp,.003,9);
  for(let i=0;i<4;i++){
    loop(rope,along(.035,1.039+i*.018,.11),X,Z,.023,.024,.013,hemp,10,5);
  }
  for(let j=-1;j<=1;j++){
    const v=v3(.022*j,-.085,.012*j).normalize();
    cyl(rope,along(.034,1.02,.11),v,.081+r(0,.017),.008,hemp,.002,6);
  }
  const rot=2.06,leverLength=.289;
  const leverEnd=along(1.132,cy+leverLength*Math.sin(rot),-leverLength*Math.cos(rot));
  local(along(1.095),nZ,Y,()=>{
    const q=[[0,-.067],[.073,-.046],[.263,-.036],[.305,-.043],[.335,-.021],[.335,.027],[.29,.049],[.255,.035],[.07,.045],[.022,.072],[-.052,.054],[-.067,-.017]];
    relief(iron,rotate(q,0,0,rot),-.005,.058,.01,metal);
    stud(0,0,.058,.03);
  });
  lathe(timber,leverEnd,X,[[0,.031],[.042,.031],[.055,.049],[.082,.055],[.121,.046],[.204,.045],[.228,.056],[.25,.055],[.261,.043]],0xa86734,12);
  cyl(brass,leverEnd.clone().addScaledVector(X,.061),X,.028,.057,gold,.004);
  cyl(iron,leverEnd.clone().addScaledVector(X,.246),X,.034,.039,metal,.005);
  // Gable trusses. Their mortises capture the ends of the wall plate.
  const eave=2.058,halfSpan=.877,rise=.593,len=Math.hypot(halfSpan,rise);
  const ridge=eave+rise,cos=halfSpan/len,sin=rise/len;
  for(const s of [-1,1]){
    local(v3(.904*s,0,0),v3(0,0,-s),Y,()=>{
      relief(timber,rect(0,2.094,1.424,.124,.023),-.093,.093,.014,dark);
      for(const h of [-1,1]){
        const brace=[[.067,1.784],[.067,2.111],[.557,2.111],[.525,2.019],[.374,1.994],[.254,1.928],[.152,1.784]];
        relief(timber,brace.map(([a,b])=>[h*a,b]),-.066,.066,.009,0x91502b);
        const runner=[[-.023,ridge-.17],[.891,eave-.173],[.907,eave-.074],[0,ridge+.033]];
        relief(timber,runner.map(([a,b])=>[h*a,b]),-.091,.091,.012,0x955126);
        stud(.633*h,2.121,.095,.025);
        stud(.156*h,2.459,.095,.025);
      }
      relief(timber,rect(0,2.343,.133,.55,.012),-.108,.108,.012,cocoa);
      relief(iron,rect(0,2.124,.199,.189,.026),.096,.119,.009,metal);
      stud(0,2.124,.119,.031);
    });
  }
  relief(timber,rect(0,ridge-.105,2.257,.175,.018),-.11,.11,.023,0x80482a);
  const tiles=[0x297274,0x357779,0x2d676c,0x3b8081,0x397879,0x327674,0x3c8582,0x346c71];
  for(const s of [-1,1]){
    local(v3(0,eave,s*halfSpan),v3(s,0,0),v3(0,sin,-s*cos),()=>{
      relief(timber,rect(0,len/2,2.265,len,.019),-.084,.005,.015,0x6c3c22);
      relief(timber,rect(0,.024,2.308,.13,.014),-.124,.006,.012,0x874827);
      for(const side of [-1,1]){
        relief(timber,rect(side*1.092,len/2,.127,len+.047,.013),-.151,-.041,.011,cocoa);
      }
      for(let row=0;row<4;row++){
        const w=.234,n=row%2===1?11:10;
        for(let k=0;k<n;k++){
          const left=Math.max(-1.17,-1.17+w*(k-(row%2)*.5))+.002;
          const right=Math.min(1.17,-1.17+w*(k+1-(row%2)*.5))-.002;
          const low=row*.261-r(.033,.069),high=row===3?len-.003:low+.373;
          const z=.043+row*.026+r(-.002,.003), shade=choice(tiles);
          const pts=[[left,high],[left,low+.041],[left+.017,low+.01],[left+.041,low]];
          const split=rand()<.32 && right-left>.18;
          if(split){
            const tear=left+r(.078,.145);
            pts.push([tear-.008,low],[tear+.007,low+r(.041,.075)],[tear+.01,low]);
          }
          pts.push([right-.031,low+.003],[right-.008,low+.017],[right,low+.053],[right,high]);
          relief(shingle,pts,z-.042,z,.008,shade,1.18,1.0);
          for(let j=0;j<3;j++){
            const x=r(left+.018,right-.016);
            fibre(x,low+r(.078,.165),z+.00054,r(.046,.122),r(.001,.0033),tint(shade,choice([.63,1.42,1.24])),r(-.042,.042));
          }
        }
      }
    });
  }
  // Overlapping ridge caps and copper ends shelter the top course.
  for(let i=0;i<9;i++){
    const a=-1.199+i*.2665;
    local(v3(a,ridge,0),nZ,Y,()=>{
      const cap=[[-.23,.023],[-.23,.084],[-.086,.194],[-.049,.207],[.049,.207],[.086,.194],[.23,.084],[.23,.023],[0,.149]];
      relief(shingle,cap,0,.263,.008,choice([0x254d54,0x285d5f,0x236164]),.82);
      if(i===8||i===0){
        const ring=[[-.24,.017],[-.24,.085],[-.084,.201],[-.05,.216],[.05,.216],[.084,.201],[.24,.085],[.24,.017],[0,.139]];
        const z=i===0?-.006:.229;
        relief(brass,ring,z,z+.041,.006,0xa76530);
      }
    });
  }
  return finish();
}
