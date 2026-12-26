import * as THREE from 'three';

// 봉인된 석실 문 — dungeon bay 4 m wide, 3 m high, .5 m thick.
// Occupies x = ±2, z = ±.25. Floor at zero, chained side facing +Z.
export const view=[.34,.23,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='봉인된 석실 문';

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
  function tri(m,a,b,c){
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

  const stone=bucket('Weathered grey green ashlar');
  const slab=bucket('Blue slate door leaves',.8);
  const trim=bucket('Sandstone arch and threshold');
  const iron=bucket('Blackened iron staples and hasps',.48,.71);
  const steel=bucket('Hammered chain links',.38,.75);
  const bronze=bucket('Aged brass lock and pins',.44,.64);
  const mark=bucket('Oxidation and stone fissures');
  const dy=1.555;
  const wallColors=[0x726e67,0x6d706c,0x747975,0x7d7c70,0x69706b,0x807969,0x777973];
  const archColors=[0xaf9d7f,0xa4977e,0xb4a689,0xac9f84,0xa9977e,0xafa189];
  const ironTint=0x3f4446, brass=0xb17b39;
  const polar=(radius,t)=>[radius*Math.cos(t),dy+radius*Math.sin(t)];
  const ring=(a,b,inner,outer,n=2)=>{
    const pts=[];
    for(let j=0;j<=n;j++)pts.push(polar(outer,a+(b-a)*j/n));
    for(let j=n;j>=0;j--)pts.push(polar(inner,a+(b-a)*j/n));
    return pts;
  };
  const silver=0x75716c;
  function rivet(x,y,z,size=.025,c=brass){
    relief(bronze,ellipse(x,y,size,size,8),z-.003,z+.014,.006,c);
  }
  function surface(poly,z,c){
    let q=poly.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(q))q.reverse();
    const vs=q.map(t=>point(t.x,t.y,z,tint(c)));
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(q,[]))tri(mark,vs[i],vs[j],vs[k]);
  }
  function fissure(x,y,z,scale,sign,c){
    const path=[[0,0,.02],[.10,-.12,.015],[.075,-.18,.011],[.235,-.34,.005],[.25,-.43,.0004]];
    const side=(p,t)=>[x+scale*sign*(p[0]+t*p[2]),y+scale*p[1]];
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1];
      surface([side(a,-1),side(b,-1),side(b,1),side(a,1)],z,c);
    }
    surface([[.08,-.186],[-.041,-.21],[-.12,-.32],[-.066,-.215],[.077,-.16]].map(([a,b])=>[x+a*scale*sign,y+b*scale]),z,c);
  }
  // The dark mortar core has continuous, matching cuts at either end.
  relief(stone,rect(0,1.5,3.995,2.99),-.194,-.075,.008,0x393837);
  function tile(poly,z,c,b=.022){
    relief(stone,poly,-r(.222,.244),z,b,c,.70,1.03);
  }
  for(const s of [-1,1]){
    const mirror=pts=>pts.map(([x,y])=>[s*x,y]);
    // Side courses are individually scribed into the curved arch reveal.
    const edge=y=> y<=dy?1.178 : Math.sqrt(Math.max(0,1.207**2-(y-dy)**2));
    const heights=[0,.36,.775,1.19,1.585,1.99,2.374,2.661,2.807];
    for(let i=0;i<heights.length-1;i++){
      const y0=heights[i]+.007,y1=heights[i+1]-.007;
      const edgeTop=edge(y1),edgeBottom=edge(y0);
      const split=i===1||i===3||i>=5;
      const right=split ? r(1.49,1.71) : 2;
      const face=r(.036,.079);
      const col=choice(wallColors);
      const shape=[[edgeBottom,y0],[right-.04,y0],[right,y0+.037],[right,y1-.025],[right-.029,y1],[edgeTop,y1]];
      if(i>=4){
        for(let j=3;j>=1;j--){const y=y0+(y1-y0)*j/4;shape.push([edge(y),y]);}
      }
      tile(mirror(shape),face,col);
      if(split){
        const w=2-right-.013;
        tile(rect((2-w/2)*s,(y1+y0)/2,w,y1-y0,.032),r(.04,.069),choice(wallColors));
      }
      if((i===2&&s===-1)||(i===4&&s===1))fissure(1.58*s,y1-.022,face+.0007,.66,s,0x4a4943);
      if(!split||i>4){
        const px=right-r(.12,.2),py=y0+r(.08,.17);
        surface(mirror([[px-.038,py],[px+.014,py-.011],[px+.027,py+.01],[px,py+.034]]),face+.0003,tint(col,.70));
      }
    }
    tile(rect(s*1.49,2.908,.998,.184,.025),.057,choice(wallColors),.014);
    tile(rect(s*.49,2.908,.968,.184,.025),.043,choice(wallColors),.014);
  }
  const casing=(q,z,c,b=.022)=>relief(trim,q,-.25,z,b,c,.75);
  const leaf=(s,a,b,radius,n=11)=>{
    const pts=[[s*a,b],[s*radius,b]];
    for(let i=0;i<=n;i++){
      const [x,y]=polar(radius,Math.acos(a/radius)*i/n);
      pts.push([x*s,y]);
    }
    return pts;
  };
  for(const s of [-1,1]){
    casing(rect(s*1.095,.142,.477,.284,.033),.183,0x907f68,.032);
    casing(rect(s*1.095,.318,.434,.084,.015),.153,0xb4a281,.017);
    for(let j=0;j<3;j++){
      const cy=.367+(j+.5)*.34;
      const z=r(.115,.137);
      casing(rect(1.094*s,cy,.356,.334,.024),z,choice(archColors));
      if(j===2 && s===1)fissure(1.07,cy+.139,z+.0004,.49,-1,0x6d604e);
    }
    casing(rect(s*1.09,1.43,.406,.089,.019),.154,0x9b8e76,.012);
    casing(rect(s*1.09,1.527,.454,.11,.017),.175,0xc0ad8c,.017);
    // Twin inset stone leaves and their stepped, carved borders.
    relief(slab,leaf(s,.012,.065,.919),-.233,-.017,.022,0x465258,.68);
    relief(slab,leaf(s,.050,.115,.845),-.031,-.003,.014,0x293638,.78);
    relief(slab,leaf(s,.085,.162,.797),-.014,.015,.014,0x536265,.65);
    relief(slab,leaf(s,.133,.204,.75),.008,.028,.009,s<0?0x4c595b:0x46575d,.66);
    for(let j=0;j<5;j++){
      const y=.27+j*.274;
      relief(bronze,rect(s*.092,y,.016,.265),.011,.024,.003,0x9b753e);
    }
    for(let j=0;j<9;j++){
      const a=(j+.03)*1.435/9,b=(j+.97)*1.435/9;
      relief(bronze,ring(a,b,.778,.792).map(([x,y])=>[x*s,y]),.009,.022,.003,0x9b753e);
    }
    if(s===-1)fissure(s*.38,dy+Math.sqrt(.75**2-.38**2)-.016,.0287,.72,-s,0x28383c);
    if(s===1)fissure(s*.736,.83,.0287,.74,-s,0x29383d);
    else fissure(s*.27,.518,.0287,.43,-s,0x29383d);
    relief(slab,leaf(s,.072,.131,.84),-.243,-.228,.006,0x343d40,.72);
    relief(slab,leaf(s,.112,.169,.798),-.245,-.24,.002,0x58605f,.75);
    for(const y of [.375,1.655]){
      relief(iron,rect(.587*s,y,.554,.099,.027),-.248,-.234,.004,ironTint);
      for(const k of [.38,.762])relief(bronze,ellipse(k*s,y,.022,.022,8),-.25,-.243,.003,brass);
    }
    for(let j=0;j<2;j++){
      const y=j===0?.374:1.655;
      const strap=[[.24,y],[.331,y-.071],[.41,y-.052],[.738,y-.052],[.791,y-.086],[.876,y-.086],[.876,y+.086],[.791,y+.086],[.738,y+.052],[.41,y+.052],[.331,y+.071]];
      relief(iron,strap.map(([x,y])=>[s*x,y]),-.02,.061,.011,ironTint);
      relief(steel,rect(.831*s,y,.079,.207,.011),.026,.095,.021,silver);
      for(const px of [.345,.682])rivet(s*px,y,.061);
    }
  }
  relief(trim,rect(0,.054,1.842,.108,.017),-.245,.136,.015,0x82745f);
  for(let j=0;j<13;j++){
    const a=(j+.018)*Math.PI/13,b=(j+.982)*Math.PI/13;
    const key=j===6;
    const z=key?.192:r(.132,.153);
    const q=ring(a,b,key?.87:.918,key?1.389:1.271);
    casing(q,z,key?0xc3ad86:choice(archColors),.021);
    if(key){
      relief(trim,ring(a+.042,b-.042,.952,1.325),z-.003,z+.019,.009,0xaf9571);
    }
    if(j===3||j===10){
      const [x,y]=polar(1.209,(a+b)/2);
      fissure(x,y,z+.0003,.33,j===3?-1:1,0x7d7160);
    }
  }
  // Each oval alternates between the plane of the wall and an edge-on link.
  for(const s of [-1,1]){
    for(const top of [false,true]){
      const y=top?1.535:.539;
      const x=s*1.097;
      const mount=top?.179:.139;
      relief(iron,rect(x,y,.191,.17,.046),.105,mount+.021,.012,ironTint);
      relief(bronze,ellipse(x,y,.070,.070,10),mount+.016,mount+.038,.009,brass);
      relief(steel,ellipse(x,y,.042,.042,8),mount+.018,mount+.055,.011,silver);
      const count=10;
      const sy=top?1.176:.982;
      const path=t=>v3(x*(1-t)+.043*s*t,y*(1-t)+sy*t-(top?.097:.083)*Math.sin(t*Math.PI),mount+.024+(.129-mount)*t);
      for(let i=0;i<count;i++){
        const t=(i+.5)/count;
        const mid=path(t);
        const vec=path(t+.001).sub(path(t-.001)).normalize();
        let side=v3(0,0,1).cross(vec).normalize();
        const turn=(i%2===0?.29:-1.24)+r(-.09,.09);
        side.applyAxisAngle(vec,turn);
        loop(steel,mid,vec,side,.078,.039,.016,choice([0x797877,0x827e77,0x888179,0x767a7b]),12,6);
      }
    }
  }
  // Padlock with a bevelled brass cover, visible iron shackle and deep keyway.
  loop(steel,v3(0,1.168,.148),v3(1,0,0),v3(0,1,0),.117,.16,.035,0x8d8580,20,8);
  relief(iron,rect(0,.991,.435,.354,.065),.07,.194,.028,0x292d32);
  relief(bronze,rect(0,.991,.39,.321,.055),.165,.224,.017,0xb47a30,.80);
  relief(bronze,rect(0,.991,.305,.235,.035),.219,.246,.010,0xdd9d46);
  const slot=[[.021,1.001],[.032,.934],[-.032,.934],[-.021,1.001]];
  for(let j=0;j<=10;j++){const a=-2.1-j*5.22/10;slot.push([.038*Math.cos(a),1.033+.038*Math.sin(a)]);}
  relief(iron,slot,.245,.25,.001,0x191d20);
  for(const x of [-.155,.155])for(const y of [.921,1.058])rivet(x,y,.224,.015,0x775338);
  return finish();
}
