import * as THREE from 'three';

// 기와 지붕 모서리 | 4 x 4 m hip corner. Eaves at +Z and +X, flush at
// x=-2 and z=-2 for the two adjoining roofs. Their common horizontal run
// is 4 m at 30 degrees. The deck rises 2.3094 m from a 0.30 m deep eave.
export const view=[.536,.412,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const {PI,sin,cos,min,max,abs,sqrt}=Math,tau=2*PI;
const col=c=>typeof c==='number'?new THREE.Color(c):c;
const tint=(c,f)=>col(c).clone().multiplyScalar(f);
const mix=(c,d,t)=>col(c).clone().lerp(col(d),t);
const lerp=(a,b,t)=>a+(b-a)*t;
const pitch=Math.tan(PI/6),invs=Math.SQRT1_2;
const layer=b=>.3+b*pitch;

export function createProp(){
  const roof=new THREE.Group();
  roof.name='기와 지붕 모서리';
  let seed=7281;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function batch(name,roughness,metalness=0){
    const p=[],rgb=[],uv=[],index=[];
    function grid(n,m,at,closed=false){
      const base=p.length/3,k=closed?n:n+1;
      for(let j=0;j<=m;j++)for(let i=0;i<k;i++){
        const [v,c,x=i/n,y=j/m]=at(i/n,j/m,i,j);
        const a=col(c);
        p.push(v.x,v.y,v.z);rgb.push(a.r,a.g,a.b);uv.push(x,y);
      }
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=base+j*k+i,b=base+j*k+(i+1)%k;
        index.push(a,b,a+k,b,b+k,a+k);
      }
    }
    function finish(map=null) {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(index);geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide,map});
      const mesh=new THREE.Mesh(geo,mat);mesh.name=name;roof.add(mesh);
    }
    return {grid,finish};
  }
  const clay=batch('Blue-black kiln-fired giwa',.501,.052);
  const glaze=batch('Satin clay cap tiles',.406,.079);
  const wood=batch('Weathered chestnut eaves and rafters',.736);
  const bed=batch('Dark sanded lime bedding',.914);
  const hip=(x,d,h)=>V(2-d+x*invs,layer(d)+h,2-d-x*invs);
  const cols=12,rows=10,W=4/cols,D=4/rows;
  const slate=()=>mix(0x1e2b45,0x617986,.085+.846*rnd());
  function grain(){
    if(typeof document==='undefined')return null;
    const map=document.createElement('canvas');
    map.width=512;map.height=96;
    const g=map.getContext('2d');
    g.fillStyle='#f2e6d9';g.fillRect(0,0,512,96);
    for(let i=0;i<86;i++){
      const x=rnd()*530-36,y=rnd()*96;
      g.lineWidth=.33+rnd()*1.9;
      g.strokeStyle=i%4?'rgba(74,48,51,.16)':'rgba(255,240,206,.58)';
      g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+21,y-2,x+53,y+5,x+136*rnd()+70,y+1);
      g.stroke();
    }
    const t=new THREE.CanvasTexture(map);
    t.name='Sawn eave grain';t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.RepeatWrapping;return t;
  }
  // Octagonal beam stock. The exposed end grain is a separate bevelled pad.
  function beam(pos,width,height,shade,n=1,end=true){
    const a=width*.5,b=height*.5,r=min(a,b)*.196;
    const corners=[[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r],[-a+r,-b]];
    wood.grid(8,n,(u,v,i)=>{
      const [x,y]=corners[i];
      return [pos(x,y,v),tint(shade,[.577,.837,1.104,1.32,1.17,.985,.841,.589][i]),v*2,u];
    },true);
    for(let j=0;j<2;j++){
      const k=j===0&&end;
      wood.grid(8,k?3:1,(u,v,i,h)=>{
        const [x,y]=corners[i],q=k?[1,.923,.837,.006][h]:1-.994*v;
        return [pos(x*q,y*q,j),k?[0x4b1e17,0x7e3c23,0xba6932,0xa65b28][h]:shade,.5+x*q,y*q];
      },true);
    }
  }
  // Concentric fired-clay plugs fitted to the round tile noses.
  function cap(frame,r,big=false){
    const rings=big?[
      [1.06,.0,0x263649],[1.064,.097,0x455875],[.995,.197,0x7d8f9f],
      [.927,.211,0xa4b2b1],[.873,.15,0x3e4e65],[.805,.116,0x202f47],
      [.368,.137,0x435572],[.296,.237,0x9ba8b2],[.248,.228,0x596d81],[.003,.342,0x9da8af]
    ]:[
      [1,0,0x293449],[1.015,.116,0x526479],[.86,.203,0x909fa3],
      [.706,.162,0x364358],[.53,.112,0x263444],[.02,.207,0x728692]
    ];
    glaze.grid(big?28:11,rings.length-1,(u,v,i,j)=>{
      const [a,d,c]=rings[j];
      return [frame(a*r*cos(u*tau),a*r*sin(u*tau),d*r),c];
    },true);
    if(big)for(let j=0;j<8;j++){
      const theta=tau*j/8;
      glaze.grid(4,5,(u,v,i)=>{
        const along=r*(.256+.561*v),wide=r*(2*u-1)*(.009+.157*sin(v*PI));
        const x=along*cos(theta)-wide*sin(theta),y=along*sin(theta)+wide*cos(theta);
        return [frame(x,y,r*(.144+.104*sin(PI*u)*sin(PI*v))),[0x24374f,0x718998,0x99abb2,0x607488,0x2b415c][i]];
      });
    }
  }
  for(let side=0;side<2;side++){
    const P=(a,b,h)=>side?V(2-b,layer(b)+h,a-2):V(a-2,layer(b)+h,2-b);
    // A flush-cut wooden soffit beneath the clay. Both banks end on the
    // common hip beam, including the shortened jack rafters at the corner.
    for(let i=0;i<16;i++){
      const c=mix(0x824020,0xb07145,rnd());
      wood.grid(1,4,(u,v,k,j)=>{
        const b=(i+[0,.054,.874,.959,1][j])/4;
        return [P(u*max(.00002,4-b),b,[-.088,-.091,-.091,-.082,-.074][j]),
          tint(c,[.58,1,1,.672,.356][j]),u*3,v];
      });
    }
    bed.grid(1,1,(u,v)=>[P((3.99999-3.99998*v)*u,3.99998*v,.003),0x302938]);
    for(const fixed of [0,1]){
      bed.grid(1,3,(u,v,i,j)=>{
        const a=fixed?0:4*u,b=fixed?4*u:0;
        return [P(a,b,(fixed?[-.09,-.021,.002,.042]:[.002,.008,.019,.027])[j]),[0x392120,0x664238,0x433338,0x282737][j]];
      });
    }
    beam((x,y,t)=>P(t*(4-(.19+x)),.19+x,y-.257-(.19+x)*pitch),.137,.086,0x6a3825,8,false);
    beam((x,y,t)=>P(t*(4-(.135+x)),.135+x,y-.165-(.135+x)*pitch),.106,.163,0x793820,8,false);
    beam((x,y,t)=>P(t*(4-(.093+x)),.093+x,y-.222-(.093+x)*pitch),.125,.03,0xaa642e,8,false);
    beam((x,y,t)=>P(t*(4-(.042+x)),.042+x,y-.057-(.042+x)*pitch),.076,.069,0xcf8b44,8,false);
    beam((x,y,t)=>P(t*(4-(.052+x)),.052+x,y-.007-(.052+x)*pitch),.087,.034,0x65301d,8,false);
    for(let i=0;i<6;i++){
      const a=(i*2+.53)*W;
      beam((x,y,t)=>P(a+x,.006+t*(3.9-a),y-.192),.168,.191,mix(0xa86c3b,0x803e27,rnd()));
      glaze.grid(8,2,(u,t,k,h)=>[P(a+.024*cos(tau*u)*(1-.98*t*t),.0055-.005*t,
        -.177+.026*sin(tau*u)*(1-.98*t*t)),[0x382127,0x8e693b,0xd6a159][h]],true);
    }
    // Interlocking concave pan tiles. The plate shoulders disappear under
    // the barrel tiles. A narrow darker lower turn reveals the stepped laps.
    for(let j=0;j<rows;j++){
      const b0=j*D;
      for(let i=0;i<=cols;i++){
        if(j===0&&i===cols)continue;
        const span=j===0&&i===cols-1?1.5*W:W;
        const a0=(i-.5)*W,l=max(0,a0),r=min(4-b0-.007,a0+span);
        if(r-l<.026)continue;
        const c=slate(),porosity=.82+.224*rnd();
        clay.grid(5,4,(u,v,k,g)=>{
          const a=lerp(l,r,u),f=(a-a0)/span;
          const start=b0+(j===0?min(.031,3.996-a):0);
          const b=lerp(start,min(b0+D+.002,4-a),[0,.008,.032,.141,1][g]);
          const curl=.06*(2*f-1)**2;
          const y=curl+[.006,.04,.061,.062,.018][g];
          const shade=[0x14182a,0x293244,mix(tint(c,1.51),0xa49b86,.148),c,tint(c,.537)][g];
          return [P(a,b,y),tint(shade,porosity*(.864+.22*Math.sin((1-f)*PI)))];
        });
      }
      for(let i=0;i<cols;i++){
        const mid=(i+.5)*W;
        if(mid>4-b0-.022||(j===0&&i===cols-1))continue;
        const c=slate();
        glaze.grid(7,4,(u,v,k,g)=>{
          const ang=(u-.5)*PI;
          const radius=[.063,.0735,.076,.073,.065][g];
          const a=mid+radius*sin(ang);
          const first=b0+(j===0?.022:0);
          const b=first+max(.008,min(D-.001,4-first-a))*[0,.015,.041,.088,1][g];
          const y=[.073,.084,.088,.086,.057][g]+radius*cos(ang);
          const shade=[0x1a263a,tint(c,.76),tint(c,1.447),c,tint(c,.815)][g];
          return [P(a,b,y),tint(shade,.835+.39*cos(ang))];
        });
        if(j===0)cap((x,y,d)=>P(mid+x,.021-d,.098+y+d*pitch),.078);
      }
    }
  }
  // Long diagonal timber, mortar seat and a row of much broader ridge tiles.
  beam((x,y,t)=>hip(x,.112+t*(3.888-abs(x)*invs),-.168+y),.307,.257,0xad6936,8);
  const uplift=d=>.174*max(0,1-1.11*d)**2;
  const mould=[
    [-.181,.034,0x202536],[-.179,.087,0x3d424e],[-.167,.128,0x71777d],
    [-.14,.137,0x494854],[0,.156,0x626368],[.14,.137,0x494854],
    [.167,.128,0x71777d],[.179,.087,0x3d424e],[.181,.034,0x202536]
  ];
  bed.grid(8,12,(u,v,i)=>{
    const [x,h,c]=mould[i];
    const d=.181+(3.819-abs(x)*invs)*v;
    return [hip(x,d,h+uplift(d)*min(1,i,8-i)),c];
  });
  bed.grid(8,1,(u,v,i)=>{
    const [x,h,c]=mould[i];
    return [hip(x,.181,lerp(.012,h+uplift(.181)*min(1,i,8-i),v)),c];
  });
  bed.grid(16,3,(u,v)=>{
    const a=PI*(u-.5),x=.178*sin(a);
    return [hip(x,4-abs(x)*invs,lerp(-.024,.128+.178*cos(a),v)),mix(0x352731,0x405369,v)];
  });
  const count=13;
  for(let j=0;j<count;j++){
    const front=.171+j*3.829/count, c=mix(0x293d52,0x51677c,rnd());
    glaze.grid(12,5,(u,v,i,k)=>{
      const a=lerp(-1.687,1.687,u);
      const r=[.168,.196,.207,.208,.193,.178][k];
      const x=r*sin(a);
      const d=lerp(front,min(4-abs(x)*invs,front+3.831/count+.001),[0,.011,.045,.078,.135,1][k]);
      const rise=uplift(d);
      const y=.128+r*cos(a)+rise;
      const shade=[0x1c2538,tint(c,.81),tint(c,1.46),tint(c,1.39),c,tint(c,.77)][k];
      return [hip(x,d,y),tint(shade,.89+.273*cos(a))];
    });
  }
  cap((x,y,d)=>hip(x,.171-d*invs,.256+y+d*invs*pitch),.198,true);
  clay.finish();glaze.finish();bed.finish();wood.finish(grain());
  return roof;
}
