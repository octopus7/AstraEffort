import * as THREE from 'three';

// 블랙베리 덩굴 • root crown on y=0. Heights and cane lengths are in metres.
export const view=[.363,.372,1];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const add=(p,v,s=1)=>p.clone().addScaledVector(v,s);
const dir=(p,q)=>q.clone().sub(p).normalize();
const cross=(a,b)=>V().crossVectors(a,b).normalize();
const up=V(0,1,0),front=V(0,0,1);
const {PI,sin,cos,pow}=Math, tau=PI*2;
const bearing=(a,h=0)=>V(cos(a),h,sin(a)).normalize();
const colour=c=>typeof c==='number'?new THREE.Color(c):c;
const tone=(c,s)=>colour(c).clone().multiplyScalar(s);
const blend=(a,b,t)=>colour(a).clone().lerp(colour(b),t);

export function createProp(){
  let state=14037;
  function rand(){ state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296; }
  const group=new THREE.Group();
  group.name='블랙베리 덩굴';
  function batch(name,roughness){
    const pos=[],tint=[],uv=[],idx=[];
    function vertex(p,c,u=0,v=0){
      const col=colour(c);
      pos.push(p.x,p.y,p.z); tint.push(col.r,col.g,col.b); uv.push(u,v);
      return pos.length/3-1;
    }
    const triangle=(a,b,c)=>idx.push(a,b,c);
    function patch(nx,ny,fn,ring=false){
      const width=ring?nx:nx+1,base=pos.length/3;
      for(let j=0;j<=ny;j++) for(let i=0;i<width;i++){
        const [p,c]=fn(i/nx,j/ny,i,j);
        vertex(p,c,i/nx,j/ny);
      }
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        const a=base+j*width+i,b=base+j*width+(i+1)%width;
        triangle(a,b,a+width);triangle(b,b+width,a+width);
      }
    }
    function save(map=null){
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geometry.setIndex(idx);
      geometry.computeVertexNormals();
      const material=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(geometry,material); mesh.name=name; group.add(mesh);
    }
    return {vertex,triangle,patch,save};
  }
  const wood=batch('Red-barked canes and prickles',.68);
  const foliage=batch('Serrated bramble leaflets',.613);
  const fruit=batch('Bloom on glossy blackberry drupelets',.207);
  const petals=batch('Cream flowers and ochre pollen',.59);
  function shoot(at,N,radius,c,segments=5){
    let axis=front;
    const profiles=[];
    for(let i=0;i<=N;i++){
      const t=i/N, d=dir(at(Math.max(0,t-.003)),at(Math.min(1,t+.003)));
      const b=cross(d,Math.abs(axis.dot(d))>.987?up:axis);
      axis=cross(b,d);
      profiles.push([at(t),axis,b,radius(t)]);
    }
    wood.patch(segments,N,(u,v,i,j)=>{
      const [p,a,b,r]=profiles[j];
      const q=add(add(p,a,cos(u*tau)*r),b,sin(u*tau)*r);
      if(p.y===0)q.y=0;
      return [q,tone(c(v),.81+.185*cos(tau*u+.38))];
    },true);
  }
  function sprig(p,end,thick,arch=.009){
    shoot(t=>add(p.clone().lerp(end,t),up,sin(t*PI)*arch),2,t=>thick*(1-.45*t),
      t=>blend(0xb06035,0x9ebb49,t),4);
  }
  const unitBall=new THREE.IcosahedronGeometry(1,0).getAttribute('position');
  const corners=[],links=[];
  for(let i=0;i<unitBall.count;i++){
    const p=V().fromBufferAttribute(unitBall,i);
    let k=corners.findIndex(q=>q.equals(p));
    if(k<0) k=corners.push(p)-1;
    links.push(k);
  }
  function pip(m,p,r,c,h=1){
    const az=rand()*tau,co=cos(az),si=sin(az);
    const ids=corners.map(q=>{
      const x=q.x*co-q.z*si,z=q.z*co+q.x*si;
      return m.vertex(add(p,V(x,q.y*h,z),r),tone(c,.948+.247*q.y-.13*x),.5+x*.5,.5+q.y*.5);
    });
    for(let i=0;i<links.length;i+=3)m.triangle(ids[links[i]],ids[links[i+1]],ids[links[i+2]]);
  }
  // A single small painted vein mask shared by every leaflet.
  function leafVeins(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=128;canvas.height=256;
    const ctx=canvas.getContext('2d');
    const dry=ctx.createLinearGradient(0,0,128,0);
    dry.addColorStop(0,'#ffffee');dry.addColorStop(.24,'#eeefd6');
    dry.addColorStop(.46,'#dfdfca');dry.addColorStop(.51,'#fcfcf6');
    dry.addColorStop(.84,'#ebeccd');dry.addColorStop(1,'#fdfef6');
    ctx.fillStyle=dry;ctx.fillRect(0,0,128,256);
    ctx.lineCap='round';
    for(let j=0;j<6;j++)for(const s of [-1,1]){
      const p=230-j*36,e=42-j*3;
      ctx.beginPath();ctx.moveTo(64,p);
      ctx.bezierCurveTo(64+18*s,p-8,64+34*s,p-e+16,64+63*s,p-e);
      ctx.lineWidth=5;ctx.strokeStyle='rgba(87,101,56,.24)';ctx.stroke();
      ctx.lineWidth=2.6;ctx.strokeStyle='rgba(255,255,238,.88)';ctx.stroke();
    }
    ctx.fillStyle='#ffffe5';ctx.beginPath();ctx.moveTo(60,256);ctx.lineTo(68,256);
    ctx.lineTo(64,8);ctx.fill();
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    map.name='Bramble midrib and lateral veins';return map;
  }
  // The teeth are part of the outline. Offset the flanks slightly along the
  // midrib to suggest the pairs of oblique lateral veins in a blackberry leaf.
  function blade(p,az,L,base,tip,tilt,twist){
    const x=bearing(az),z=bearing(az+PI/2),bend=(rand()-.5)*.29;
    const W=L*(.302+.05*rand()),sag=.131+.093*rand();
    function center(t){
      return add(add(add(p,x,t*L),z,bend*t*t*L),up,L*(t*tilt+sag*sin(t*PI)));
    }
    const N=12;
    foliage.patch(2,N,(u,t,i,j)=>{
      const f=2*u-1,teeth=j%2?1.092:.873;
      const wide=W*pow(sin(t*PI)+.0007,.698)*teeth*(1.127-.271*t);
      const lead=Math.abs(f)*(.023+(j%2?.045:-.038))*sin(t*PI);
      const k=center(t+lead);
      k.addScaledVector(z,f*wide);
      k.y+=wide*(twist*f+.136*f*f)+.009*L*sin(t*PI*6+az);
      const c=blend(base,tip,.07+.88*t);
      return [k,tone(c,[.87,1.22,1.117][i]*(j%2?1.064:.92))];
    });
  }
  function hand(p,az,L,freshness){
    const stemEnd=add(p,bearing(az,.38+.72*rand()),L*.497);
    sprig(p,stemEnd,.00242,.003);
    const dark=blend(0x093d33,0x447b27,freshness*.71+.245*rand());
    const light=blend(0x1f7851,0xbfd93d,freshness*.692+.285*rand());
    const tilt=-.739+.544*rand()+.172*freshness, twist=(rand()-.5)*1.22;
    for(const side of [-1,0,1]){
      const a=az+side*(.928+.25*rand());
      const l=1.133*(side===0?L:L*(.68+.194*rand()));
      blade(stemEnd,a,l,tone(dark,.862+.194*rand()),tone(light,.83+.24*rand()),
        tilt+rand()*.14,twist+side*.373);
    }
  }
  function calyx(p,n,r){
    const a=cross(n,front),b=cross(n,a);
    for(let i=0;i<5;i++){
      const d=tau*i/5, u=add(a.clone().multiplyScalar(cos(d)),b,sin(d));
      const v=cross(u,n);
      foliage.patch(2,2,(s,t)=>{
        const x=add(add(p,u,r*t),v,r*(s-.5)*.644*(.03+sin(t*PI)));
        return [add(x,n,r*(.347*t-.37*sin(t*PI)+.146*Math.abs(s-.5))),blend(0x517032,0xa7bc55,t)];
      });
    }
  }
  function berry(p,r,red){
    const axis=V((rand()-.5)*.48,-1,.14+rand()*.3).normalize();
    const b=cross(axis,front),a=cross(b,axis);
    const lo=red?0x680e2b:0x060820,hi=red?0xf84037:0x38355e;
    const phase=rand()*tau;
    for(const [j,count] of [5,7,7,5,1].entries()){
      const off=[.446,.695,.657,.44,0][j]*r;
      for(let i=0;i<count;i++){
        const t=tau*(i+.433*j)/count+phase;
        const k=add(add(add(p,axis,(.293+.452*j+rand()*.087)*r),a,off*cos(t)),b,off*sin(t));
        const c=blend(lo,hi,.16+.46*rand()+.081*(4-j));
        pip(fruit,k,(.367+.042*rand())*r,c,.987);
      }
    }
    calyx(p,axis.clone().negate(),r*.92);
  }
  function truss(p,az,n=3,scale=1){
    const h=bearing(az),s=bearing(az+PI/2);
    const q=add(add(p,h,.132*scale),up,.046);
    sprig(p,q,.0043,.024);
    for(let i=0;i<n;i++){
      const at=add(add(add(q,s,[0,-.054,.055,.012][i]*scale),up,[-.082,-.028,-.023,.023][i]*scale),
        h,[.051,.024,.007,-.046][i]*scale);
      sprig(q,at,.00224,.014);
      berry(at,scale*(.027+.005*rand())*(i===2?.885:1),i===2||i===3);
    }
  }
  function blossom(p,az){
    const d=bearing(az,.631+rand());
    const a=cross(d,up),b=cross(d,a);
    const r=.02+rand()*.011;
    calyx(p,d.clone().negate(),r*.83);
    for(let i=0;i<5;i++){
      const h=i*tau/5,d1=add(a.clone().multiplyScalar(cos(h)),b,sin(h));
      const d2=cross(d,d1);
      petals.patch(2,4,(u,t)=>{
        const k=add(add(p,d1,r*(t+.092)),d2,r*(2*u-1)*(.03+.428*sin(piRound(t))));
        k.addScaledVector(d,r*(.331*t*t+.087*Math.abs(2*u-1)));
        return [k,blend(0xf7b17a,0xfff9ec,Math.min(1,t*1.8))];
      });
    }
    pip(petals,add(p,d,r*.163),r*.356,0xffb736,.747);
    function piRound(t){return pow(t,1.47)*PI*.943;}
  }
  // Each vine grows from the same root crown and arches under its fruit.
  const canes=[
    [[-.02,0,.01],[-.31,.56,-.09],[-.45,.72,.02],[-.592,.302,.229],9,.145],
    [[.024,0,-.022],[.208,.776,-.345],[.475,1.02,-.077],[.496,.519,.142],11,.153],
    [[-.012,0,-.018],[-.176,.412,-.24],[-.14,1.198,-.072],[-.368,.797,.041],10,.153],
    [[.011,0,.018],[-.135,.632,.195],[.236,.649,.317],[.376,.177,.325],8,.148],
    [[-.023,0,.002],[-.274,.273,.111],[-.253,.402,.382],[-.343,.156,.364],6,.131],
    [[.01,0,-.025],[.345,.333,-.285],[.49,.374,-.37],[.58,.12,-.303],6,.149],
    [[0,0,-.012],[-.29,.52,-.03],[-.51,.455,-.315],[-.62,.211,-.314],6,.146]
  ];
  const paths=canes.map(([a,b,c,d,count,L],i)=>{
    const curve=new THREE.CubicBezierCurve3(...[a,b,c,d].map(arr=>V(...arr)));
    const at=t=>curve.getPoint(t);
    shoot(at,15,t=>(.0124-.0086*t)*(i>3?.78:1),t=>blend(0x70372b,0x95aa40,t**2),7);
    const start=rand()*tau;
    for(let j=0;j<count;j++){
      const t=.165+.829*j/(count-1);
      const az=start+2.412*j+.404*rand();
      hand(at(t),az,L*(1.1-.339*t+.118*rand()),Math.min(1,.028+at(t).y*.639+.477*t*t));
      for(let k=0;k<2;k++){
        const u=t-.036*k,n=curve.getTangent(u),p=at(u);
        const h=cross(n,bearing(az+2.64*k,.284)),s=cross(n,h);
        const R=(1.13-.433*u)*(i>3?.76:1);
        const tip=add(add(p,h,.028*R),n,-.014*R);
        const a0=wood.vertex(tip,0xd7ac74,.5,1),base=[];
        for(let m=0;m<4;m++){
          const q=add(add(add(p,h,.0069*R),s,cos(m*PI*.5)*.0066*R),n,sin(m*PI*.5)*.010*R);
          base.push(wood.vertex(q,0x933735,m/4,0));
        }
        for(let m=0;m<4;m++)wood.triangle(base[m],base[(m+1)%4],a0);
      }
    }
    return at;
  });
  for(const [i,t,a,n,k] of [
    [0,.676,1.825,3,1.062],[1,.695,.812,4,1.128],[2,.632,1.29,3,1],
    [3,.482,1.433,3,1.12],[4,.621,1.56,2,.884],[5,.62,.27,2,.933],[6,.774,3.995,2,.912]
  ])truss(paths[i](t),a,n,k);
  for(const [i,t,a] of [[2,.893,2],[1,.38,.84],[3,.865,1.33],[0,.87,2.6]]){
    const p=paths[i](t);
    for(let j=0;j<3;j++){
      const d=a+(j-1)*.608,q=add(p,bearing(d,.39+rand()*.65),.113+rand()*.038);
      sprig(p,q,.00166);
      blossom(q,d);
    }
  }
  // Young side shoots fill the lower canopy without another arch of fruit.
  for(const [i,t,x,y,z] of [
    [2,.361,.21,.247,-.102],[3,.248,-.298,.165,.051],[0,.235,-.245,.064,.22],
    [1,.291,.312,.036,.167],[4,.154,.099,.065,.25],[0,.611,-.084,.208,-.146]
  ]){
    const p=paths[i](t),d=V(x,y,z);
    const at=u=>add(add(p,d,u),up,.065*sin(PI*u));
    shoot(at,6,s=>.005-.003*s,s=>blend(0x94462a,0x839c43,s),5);
    const az=Math.atan2(z,x);
    for(let j=0;j<3;j++)hand(at(.38+.31*j),az+[1.13,-1.076,.232][j],.141-.009*j,.032+.488*at(.5).y+.082*j);
  }
  wood.save(); foliage.save(leafVeins());fruit.save();petals.save();
  return group;
}
