import * as THREE from 'three';

// 자갈 산책로 — 4 × 4 m tile; gravel runs along X, between Z = ±1.5 m.
// Place centres four metres apart. All four boundary profiles meet at y = 0.
export const view=[.42,1.06,1];
const TAU=Math.PI*2;
const {abs,min,max,cos,sin,hypot}=Math;
const stops=[0,1.25,1.46,1.62,1.84,1.96,2], depths=[.019,.019,.026,.049,.049,.018,0];
const height=(x,z)=>{
  const u=min(abs(z),2);
  let i=1;
  while(i<stops.length-1&&stops[i]<u)i++;
  const f=(u-stops[i-1])/(stops[i]-stops[i-1]);
  return -THREE.MathUtils.lerp(depths[i-1],depths[i],f)*min(1,(2-abs(x))/.16);
};
const border=(x,side)=>{
  const a=x*Math.PI/2;
  return 1.5+.038*sin(a*2*side)+.016*sin((side>0?5:7)*a)+.008*sin(a*13);
};

// A toroidal spacing grid keeps the painted grit continuous at the two ends.
function quarry(rand){
  const palette=[0xc0ac95,0xbba999,0xd2bca0,0xc89b73,0xa9866c,0xa99889,0x938989,0xbda584,0xd6c1a1,0xb2aba1,0xbfa18d,0xb79b78,0xb9a88d];
  const bins=Array.from({length:16*16},()=>[]),stones=[];
  const support=(stone,dx,dz)=>hypot((stone.c*dx+stone.s*dz)*stone.a,(stone.c*dz-stone.s*dx)*stone.b);
  function scatter(limit,tries,lo,hi,raised,shoulder){
    for(let trial=0;trial<tries&&limit;trial++){
      const a=lo+rand()*(hi-lo), b=a*(.565+rand()*.39);
      const x=(2*rand()-1)*(raised?1.99-a:2);
      const z=(rand()>.5?1:-1)*(shoulder?1.231+.482*rand():rand()*1.55);
      const margin=abs(z)-border(x,Math.sign(z));
      if(margin>0&&rand()<margin*5.5)continue;
      const angle=rand()*TAU,c=cos(angle),s=sin(angle);
      const p={x,z,a,b,c,s,raised,angle};
      const i=Math.floor((x+2)*4), j=Math.floor((z+2)*4);
      let occupied=false;
      for(let m=i-1;m<=i+1&&!occupied;m++)for(let n=j-1;n<=j+1&&!occupied;n++){
        for(const other of bins[((m+16)%16)+16*n]){
          let dx=x-other.x;
          if(dx>2)dx-=4;
          if(dx< -2)dx+=4;
          const dz=z-other.z, d2=dx*dx+dz*dz;
          if(d2>(a+other.a)**2)continue;
          if(d2<=(support(other,dx,dz)+support(p,dx,dz))*(raised?1.01:.92)){
            occupied=true;break;
          }
        }
      }
      if(occupied)continue;
      const tint=.974-.145*abs(z)/1.6+rand()*.064+.05*sin(x*Math.PI+z*4);
      p.color=new THREE.Color(palette[Math.floor(rand()*palette.length)]).multiplyScalar(tint);
      if(!raised)p.color.lerp(new THREE.Color(0xb3997e),.32);
      const n=raised?(a>.068?8:6):7;
      p.points=Array.from({length:n},(_,l)=>{
        const t=TAU*(l+rand()*.33)/n,r=.817+.18*rand();
        return [cos(t)*r,sin(t)*r];
      });
      bins[i+j*16].push(p);stones.push(p);limit--;
    }
  }
  scatter(116,1400,.061,.11,true,true);
  scatter(134,1800,.048,.082,true,false);
  scatter(330,2900,.034,.055,true,false);
  scatter(750,4800,.032,.06,false,false);
  scatter(1490,9200,.018,.036,false,false);
  scatter(900,5700,.011,.022,false,false);
  return stones;
}

function groundPainting(stones,rand){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1536;
  const c=sheet.getContext('2d');
  c.scale(384,384); c.translate(2,2);
  const wash=c.createLinearGradient(0,-2,0,2);
  for(const [t,col] of [[0,'#796243'],[.14,'#977353'],[.25,'#ab886a'],[.44,'#c19e7b'],[.58,'#c7a886'],[.78,'#a68364'],[.88,'#937253'],[1,'#796143']])wash.addColorStop(t,col);
  c.fillStyle=wash; c.fillRect(-2,-2,4,4);
  function repeat(x,r,fn){
    fn(x); if(x+r>2)fn(x-4);if(x-r< -2)fn(x+4);
  }
  function patch(x,z,rx,rz,col){
    c.fillStyle=col;
    repeat(x,rx,cx=>{
      c.beginPath(); c.ellipse(cx,z,rx,rz,0,0,TAU); c.fill();
    });
  }
  for(let i=0;i<250;i++)patch(rand()*4-2,rand()*3.05-1.525,.06+rand()*.32,.018+rand()*.147,i%2?'#885c3714':'#fff0c218');
  function leaf(x,z,a,l,col){
    repeat(x,l,cx=>{
      c.save(); c.translate(cx,z); c.rotate(a);c.fillStyle=col;
      c.beginPath(); c.moveTo(0,0);c.quadraticCurveTo(l*.28,-l*.4,l,0);
      c.quadraticCurveTo(l*.38,l*.36,0,0);c.fill();c.restore();
    });
  }
  for(const side of [-1,1]){
    for(let pass=0;pass<3;pass++){
      c.beginPath(); c.moveTo(-2,2*side);
      for(let i=0;i<=128;i++){
        const x=i/32-2, r=(i>0&&i<128)?(rand()-.5):0;
        const z=border(x,side)+.066*(pass-1)+r*.08;
        c.lineTo(x,z*side);
      }
      c.lineTo(2,2*side);
      const shade=c.createLinearGradient(0,1.45*side,0,1.98*side);
      shade.addColorStop(0,['#817139','#77833a','#6a873f'][pass]);
      shade.addColorStop(.62,'#82a64c'); shade.addColorStop(1,'#86a855');
      c.fillStyle=shade; c.fill();
    }
    for(let i=0;i<205;i++){
      const x=rand()*4-2,z=side*(border(x,side)+rand()*.5);
      const r=.022+rand()*.099;
      patch(x,z,r*1.3,r*.76,i%2?'#a5c86469':'#4b6d3040');
    }
    for(let i=0;i<195;i++){
      const x=rand()*4-2,z=side*(border(x,side)+rand()*.47);
      for(let j=0;j<5;j++)leaf(x,z,rand()*TAU,.024+rand()*.078,['#cbcf736a','#cddd817c','#7b8d3d94','#456e3672','#dbde7666'][j]);
    }
  }
  for(const stone of stones){
    const {x,z,a,b,angle,points,color,raised}=stone;
    repeat(x,a*1.4,u=>{
      c.save(); c.translate(u,z); c.rotate(angle); c.scale(a,b);
      function stoneStamp(col,k,offset=0){
        c.fillStyle=col; c.beginPath();
        for(const [dx,dz] of points)c.lineTo(k*dx,k*dz+offset);
        c.closePath();c.fill();
      }
      stoneStamp(raised?'#6132142e':'#76401f47',1.27);
      stoneStamp(raised?'#61412689':'#71462a79',1.095,.046);
      if(!raised){
        stoneStamp(color.clone().multiplyScalar(.67).getStyle(),1);
        stoneStamp(color.getStyle(),.89,-.07);
        stoneStamp(color.clone().multiplyScalar(1.14).getStyle(),.67,-.17);
      }
      c.restore();
    });
  }
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=THREE.RepeatWrapping;
  map.anisotropy=8;
  return map;
}

export function createProp(){
  let seed=115809;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const root=new THREE.Group();root.name='자갈 산책로';
  const stones=quarry(rand);
  const map=groundPainting(stones,rand);
  function batch(name,map=null,roughness=.82){
    const pos=[],col=[],uv=[],ix=[];
    return {
      point(x,y,z,c,u=.5+x/4,v=.5-z/4){
        pos.push(x,y,z);col.push(c.r,c.g,c.b);uv.push(u,v);
        return pos.length/3-1;
      },
      tri(a,b,c){ix.push(a,b,c);},
      quad(a,b,c,d){ix.push(a,b,d,b,c,d);},
      finish(){
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geo.setIndex(ix);geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,map});
        const mesh=new THREE.Mesh(geo,mat); mesh.name=name;root.add(mesh);
      }
    };
  }
  const bed=batch('Worn gravel • packed grit and grassy verges',map);
  const sides=batch('Earth • compacted cut edge');
  const pebbles=batch('Water-rounded gravel • mixed limestone and shale',null,.69);
  const grass=batch('Meadow grass • young leaves');
  const X=[-2,-1.84,0,1.84,2], Z=[...stops.slice(1).reverse().map(z=>-z),...stops];
  const ground=new THREE.Color(.78,.78,.78);
  for(let j=0;j<Z.length;j++)for(let i=0;i<X.length;i++){
    const x=X[i],z=Z[j],p=bed.point(x,height(x,z),z,ground);
    if(i&&j)bed.quad(p-6,p-1,p,p-5);
  }
  bed.finish();
  for(let k=0;k<4;k++){
    const a=TAU*k/4, cs=Math.round(cos(a)),sn=Math.round(sin(a));
    const rows=[[-.135,0x65452e],[-.088,0x8a6246],[-.032,0x996f4c],[-.025,0xb19368],[0,0xb19b6c]];
    for(let j=0;j<rows.length;j++)for(let i=0;i<=12;i++){
      const [y,color]=rows[j], d=i/3-2;
      const t=j===0||j===4?0:.009*sin(1.4*i);
      const tint=j===4?new THREE.Color(k%2===0||abs(d)>1.49?0x708744:0xa58b6f):new THREE.Color(color);
      const p=sides.point(d*cs+2*sn,y+t,2*cs-d*sn,tint,i/12,j/4);
      if(i&&j)sides.quad(p-14,p-13,p,p-1);
    }
  }
  for(const [x,z] of [[-2,-2],[2,-2],[2,2],[-2,2]])sides.point(x,-.135,z,new THREE.Color(0x614932));
  sides.quad(260,261,262,263);sides.finish();
  for(const p of stones){
    if(!p.raised)continue;
    const {x,z,a,b,c,s,points}=p;
    const color=p.color.clone().multiplyScalar(.785);
    const rings=[],elevation=min(0,height(x,z)+a*(.23+rand()*.19));
    for(let j=0;j<3;j++){
      const ring=[];
      for(const [u,v] of points){
        const r=[.85,1,.71+rand()*.085][j];
        const dx=(c*u*a-s*v*b)*r, dz=(s*u*a+c*v*b)*r;
        const bedY=height(x+dx,z+dz);
        const y=j===0?bedY-.005:j===1?bedY+(elevation-bedY)*.32:min(-.0004,elevation-.001-.003*rand());
        const tint=color.clone().multiplyScalar([.44,.74,.966+rand()*.08][j]);
        ring.push(pebbles.point(x+dx,y,z+dz,tint));
      }
      rings.push(ring);
    }
    const top=pebbles.point(x+a*.06,elevation,z-b*.04,color.clone().multiplyScalar(1.11));
    for(let i=0;i<points.length;i++){
      const h=(i+1)%points.length;
      for(let j=0;j<2;j++)pebbles.quad(rings[j][i],rings[j+1][i],rings[j+1][h],rings[j][h]);
      pebbles.tri(rings[2][i],top,rings[2][h]);
    }
  }
  pebbles.finish();
  for(const sign of [-1,1])for(let i=0;i<40;i++){
    const x=rand()*3.72-1.86, z=sign*(1.593+rand()*.284);
    const y=height(x,z)-.002;
    const leafColor=new THREE.Color([0x88a33c,0x8daf4b,0x9daa40,0x648c3f,0xa3b449][i%5]);
    for(let j=0;j<6;j++){
      const a=j*1.0472+rand()*.67;
      const w=.008+rand()*.017,L=.024+.055*rand();
      const tip=y+(-y)*(.5+rand()*.49);
      const p=(t,v,h,k)=>grass.point(x+t*L*cos(a)+v*w*sin(a),h,z+t*L*sin(a)-v*w*cos(a),leafColor.clone().multiplyScalar(k));
      const start=p(0,0,y,.42),left=p(.46,-1,y+(tip-y)*.58,.79),right=p(.46,1,y+(tip-y)*.58,.97);
      const spine=p(.45,0,y+(tip-y)*.72,1.06),point=p(1,0,tip,1.23);
      grass.tri(start,left,spine);grass.tri(start,spine,right);
      grass.tri(left,point,spine);grass.tri(spine,point,right);
    }
  }
  grass.finish();
  return root;
}
