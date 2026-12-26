import * as THREE from 'three';

// 그을린 문짝 • a single 1.12 m door leaf. Hinge pins are on the left
// when viewed from +Z. The lost corner and mortise splinters cut through.
export const view=[.35,.19,1];

function random(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
const clamp=v=>Math.max(0,Math.min(1,v));

// One projected colour sheet. The fire runs up the lock side, exposing
// progressively coarser charcoal scales over the original planed oak.
function burnedOak(){
  const rand=random(67386);
  const W=784,H=1440,C=W/7;
  function sheet(){
    const c=document.createElement('canvas');c.width=W;c.height=H;
    return c.getContext('2d',{willReadFrequently:true});
  }
  const wood=sheet(),coal=sheet();
  const oak=['#7a4228','#9c5c36','#8b4b2d','#ab6b40','#824127','#9b5c36','#804124'];
  coal.fillStyle='#211e21';coal.fillRect(0,0,W,H);
  function polygon(ctx,pts,fill){
    ctx.fillStyle=fill;ctx.beginPath();
    for(const [x,y] of pts)ctx.lineTo(x,y);
    ctx.closePath();ctx.fill();
  }
  for(let i=0;i<7;i++){
    const l=i*C;
    wood.save();wood.beginPath();wood.rect(l,0,C,H);wood.clip();
    const g=wood.createLinearGradient(l,0,l+C,0);
    g.addColorStop(0,'#562a1e');g.addColorStop(.06,oak[i]);g.addColorStop(.45,oak[(i+3)%7]);
    g.addColorStop(.91,oak[i]);g.addColorStop(1,'#713619');wood.fillStyle=g;wood.fillRect(l,0,C,H);
    const knots=Array.from({length:3},(_,j)=>[l+22+rand()*(C-44),130+j*473+rand()*194,8+rand()*6]);
    for(let j=0;j<135;j++){
      const x=l+rand()*C,y=rand()*H,phase=rand()*6.28,off=rand()*5;
      const len=(.04+rand()**2*.35)*H,w=.5+rand()**2*4.2;
      const path=[];
      for(const sign of [1,-1])for(let k=0;k<=22;k++){
        const t=sign>0?k/22:1-k/22,py=y+(t-.5)*len;
        let px=x+w*sign*Math.sin(t*Math.PI)+off*Math.sin(py*.025+phase);
        for(const [a,b,r] of knots){
          const d=((py-b)/(r*5))**2+((a-x)/(r*1.8))**2;
          px+=Math.sign(x-a)*Math.exp(-d)*r*1.6;
        }
        path.push([px,py]);
      }
      polygon(wood,path,['#ffca7c3b','#6f2d1f44','#602d214a','#ffcf883c'][j%4]);
    }
    for(const [x,y,r] of knots){
      for(let k=0;k<6;k++){
        const t=r*(1.1-k*.17);
        wood.beginPath();wood.ellipse(x,y+k,t,t*2.25,.098,0,6.29);
        wood.fillStyle=['#753619','#ca7242','#813e25','#ca6a30','#71301a','#412020'][k];
        wood.fill();
      }
    }
    for(let k=0;k<14;k++){
      const x=l+rand()*C,y=rand()*H,h=31+rand()*118;
      polygon(wood,[[x,y],[x+3,y-h*.43],[x+1,y-h*.55],[x+6,y-h],[x+5,y-h*.59],[x+7,y-h*.43]],'#59251add');
    }
    wood.restore();
    // Charcoaled wood breaks into short articulated lengths along the grain.
    const n=6+i%3;
    for(let j=0;j<n;j++){
      const edge=(k,y)=>l+k*C/n+3.7*Math.sin(y*.033+k*2)+3.2*Math.sin(y*.095+i*4);
      let y=-rand()*50;
      while(y<H){
        const h=13+rand()*59;
        const x0=edge(j,y),x1=edge(j+1,y),x2=edge(j+1,y+h),x3=edge(j,y+h);
        const shade=Math.floor(34+rand()*24),slant=rand()*7;
        polygon(coal,[[x0+2,y+2],[x1-3,y+1+slant],[x1-1,y+6],[x2-1,y+h-4],[x2-4,y+h-2],
          [x3+1,y+h],[edge(j,y+.4*h),y+h*.4]],'rgb('+shade+','+(shade-2)+','+(shade+1)+')');
        polygon(coal,[[x0+2,y+2],[x1-3,y+1+slant],[x0+5,y+5],[x0+3,y+h*.41]],'#c2afa53c');
        if(rand()<.47)polygon(coal,[[x3,y+h*.57],[x2-8,y+h*.42],[x3+7,y+h*.54],[x3,y+h*.67]],'#141113bb');
        y+=h;
      }
    }
  }
  const surface=wood.getImageData(0,0,W,H),blocks=coal.getImageData(0,0,W,H);
  const s=surface.data,b=blocks.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x/W,v=1-y/H;
    const w=.029*Math.sin(x*.091+y*.012)+.018*Math.sin(.19*x-.023*y)+.023*Math.cos(y*.038+x*.046);
    const burn=Math.max(
      v-.85+.39*u*u+.075*Math.cos(8*u)+w,
      u-.985+.125*Math.sin(8*v+3.1)+w,
      .241-.32*u-v+.083*Math.cos(9*u)+w,
      .064-.39*u+.025*Math.sin(22*v)+w*.4,
      .06-.20*v+.076*Math.sin(12*u+1.4)+w*.46
    );
    const index=(y*W+x)*4, scorch=clamp((burn+.171)*5.6),char=clamp((burn+.012)*8.8);
    const edge=4*scorch*(1-scorch);
    const ash=1+.16*Math.sin(.05*x+Math.cos(.032*y))+.19*Math.sin(.026*y-.015*x);
    for(let k=0;k<3;k++){
      const c=s[index+k]*(1-scorch*(k===0?.54:.65))+edge*[19,2,-3][k];
      const edgeShade=.66+.34*clamp(Math.min(x%C,C-x%C)*.145);
      s[index+k]=edgeShade*(c*(1-char)+b[index+k]*char*ash);
    }
  }
  wood.putImageData(surface,0,0);
  const tex=new THREE.CanvasTexture(wood.canvas);tex.colorSpace=THREE.SRGBColorSpace;
  tex.name='Blistered oak and cold charcoal';tex.anisotropy=4;return tex;
}

export function createProp(){
  const group=new THREE.Group();group.name='그을린 문짝';
  const rand=random(4693);
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const col=(t,k=1)=>new THREE.Color(t).multiplyScalar(k);
  const iron=col(0x525664),edge=col(0x948780),dark=col(0x33323a);
  const brass=col(0xb8793b),gold=col(0xd0964a),copper=col(0x96562d);
  function batch(name,roughness,metalness=0,map=null){
    const points=[],colors=[],uv=[];
    function triangle(a,b,c,tint,v=tint,w=tint){
      const n=b.clone().sub(a).cross(c.clone().sub(a));
      if(n.lengthSq()<1e-19)return;
      for(const [p,t] of [[a,tint],[b,v],[c,w]]){
        points.push(p.x,p.y,p.z);colors.push(t.r,t.g,t.b);
        if(map)uv.push((p.x+.56)/1.12,p.y/2.06);
        else if(Math.abs(n.z)>Math.max(Math.abs(n.x),Math.abs(n.y)))uv.push(p.x,p.y);
        else if(Math.abs(n.y)>Math.abs(n.x))uv.push(p.x,p.z);
        else uv.push(p.z,p.y);
      }
    }
    function quad(a,b,c,d,t,u=t,v=t,w=t){
      triangle(a,b,c,t,u,v);triangle(a,c,d,t,v,w);
    }
    function finish(){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness,metalness});
      mat.name=name;const mesh=new THREE.Mesh(g,mat);mesh.name=name;group.add(mesh);
    }
    return {triangle,quad,finish};
  }
  const wood=batch('Singed oak boards',.91,0,burnedOak());
  const brace=batch('Smoke-stained oak battens',.91);
  const steel=batch('Fire-scaled wrought iron',.62,.62);
  const bronze=batch('Sooted brass latch and hinge pins',.47,.65);
  function slab(target,path,z0,z1,bevel,tint,lip=col(tint,1.31)){
    const pts=path.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(pts))pts.reverse();
    const n=pts.length,at=i=>pts[(i+n)%n];
    const inset=pts.map((p,i)=>{
      const u=p.clone().sub(at(i-1)),v=at(i+1).clone().sub(p);
      const limit=Math.min(u.length(),v.length())*.24;
      u.normalize();v.normalize();
      const d=u.clone().add(v);
      const h=Math.min(limit,bevel/Math.max(.48,Math.sqrt(.5+.5*u.dot(v))));
      return p.clone().add(new THREE.Vector2(-d.y,d.x).normalize().multiplyScalar(h));
    });
    const layer=(p,z)=>p.map(v=>V(v.x,v.y,z));
    const B=layer(inset,z0),F=layer(inset,z1),a=layer(pts,z0+bevel),b=layer(pts,z1-bevel);
    const faceTone=inset.map(p=>target===steel?col(tint,.9+.24*Math.sin(p.x*11+p.y*14)):tint);
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(inset,[])){
      target.triangle(F[i],F[j],F[k],faceTone[i],faceTone[j],faceTone[k]);target.triangle(B[k],B[j],B[i],col(tint,.87));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,t=col(tint,.61+.17*rand()),w=col(lip,.78+.28*rand());
      target.quad(a[i],a[j],b[j],b[i],t);
      target.quad(b[i],b[j],F[j],F[i],w);
      target.quad(B[i],B[j],a[j],a[i],col(w,.86));
    }
  }
  const top=[
    [[0,2.01],[.08,2.043],[.53,2.042],[.66,2.028],[.73,2.051],[1,2.04]],
    [[0,2.036],[.29,2.052],[.43,2.045],[.49,1.953],[.54,2.046],[1,2.053]],
    [[0,2.046],[.52,2.033],[.67,1.993],[.78,2.027],[.93,2.019],[1,1.969]],
    [[0,1.991],[.21,2.032],[.46,1.998],[.56,1.934],[.63,1.956],[.72,1.858],[.87,1.944],[1,1.881]],
    [[0,1.913],[.16,1.882],[.26,1.807],[.4,1.84],[.51,1.774],[.65,1.798],[.73,1.701],[.9,1.792],[1,1.722]],
    [[0,1.709],[.13,1.766],[.23,1.579],[.39,1.677],[.48,1.542],[.66,1.624],[.74,1.608],[.9,1.662],[1,1.519]],
    [[0,1.58],[.13,1.546],[.26,1.494],[.32,1.391],[.42,1.483],[.63,1.451],[.8,1.387],[.94,1.41],[1,1.342]]
  ];
  const base=[
    [[0,.24],[.25,.214],[.35,.126],[.43,.172],[.57,.071],[.61,.132],[.8,.046],[.97,.076],[1,.021]],
    [[0,.045],[.16,0],[.52,0],[.71,.059],[.81,.012],[1,.007]],
    [[0,.006],[.37,.003],[.73,.01],[1,.006]],
    [[0,.016],[.12,0],[.72,0],[.88,.024],[1,.012]],
    [[0,.023],[.39,.035],[.52,.116],[.63,.004],[1,.006]],
    [[0,.005],[.65,.01],[.82,.002],[1,.023]],
    [[0,.033],[.29,.022],[.45,.057],[.62,.026],[.81,.115],[1,.144]]
  ];
  for(let i=0;i<7;i++){
    const x=-.558+.16*i;
    const board=([u,y])=>[x+.156*u,y];
    const right=i===6?[[1,.335],[.95,.412],[.98,.508],[.74,.597],[.86,.644],[.85,.707],[.98,.816],[1,.98],[.93,1.119],[1,1.14],[.91,1.292]]
      :i===4?[[1,1.121],[.87,1.27],[.65,1.352],[.71,1.382],[.54,1.498],[.83,1.427],[1,1.518]]:[];
    const left=i===0?[[0,1.92],[.082,1.865],[0,1.802],[.03,1.148],[.174,.906],[.041,.947],[0,.754]]
      :i===5?[[0,1.481],[.19,1.375],[.11,1.368],[.34,1.327],[.13,1.242],[0,1.15]]:[];
    const outline=[...base[i],...right,...top[i].slice().reverse(),...left].map(board);
    slab(wood,outline,-.04,.04+rand()*.003,.006,col(0xffffff,.94+.08*rand()));
  }
  function turn(batch,o,axis,profile,div=12){
    const u=V(1),v=axis.clone().cross(u);
    const point=([h,r],i)=>o.clone().addScaledVector(axis,h).addScaledVector(u,r*Math.cos(i*Math.PI*2/div)).addScaledVector(v,r*Math.sin(i*Math.PI*2/div));
    for(let i=0;i<div;i++){
      const a=profile[0],b=profile[profile.length-1];
      batch.triangle(o.clone().addScaledVector(axis,a[0]),point(a,i+1),point(a,i),a[2]);
      batch.triangle(o.clone().addScaledVector(axis,b[0]),point(b,i),point(b,i+1),b[2]);
      for(let j=1;j<profile.length;j++){
        const c=profile[j-1],d=profile[j];
        batch.quad(point(c,i),point(c,i+1),point(d,i+1),point(d,i),c[2],c[2],d[2],d[2]);
      }
    }
  }
  function rivet(x,y,z,r,sign=1){
    turn(steel,V(x,y,z),V(0,0,sign),[[0,r,dark],[r*.24,r,iron],[r*.39,r*.87,edge],[r*.72,r*.63,iron],[r*.85,r*.28,edge]],9);
  }
  // Back battens and a compression brace running away from the lower hinge.
  const ys=[.355,1.609];
  for(let k=0;k<2;k++){
    const y=ys[k],e=k===0?.533:.235;
    slab(brace,[[-.53,y-.063],[e-.03,y-.066],[e,y-.049],[e-.007,y+.06],[-.506,y+.064],[-.533,y+.045]],
      -.096,-.036,.009,col(k?0x483131:0x643921));
    for(let j=0;j<22;j++){
      const x=-.51+rand()*(e+.22),v=y+rand()*.09-.045,d=.044+rand()*.23;
      brace.triangle(V(x,v,-.097),V(x+d*.27,v+.004,-.097),V(x+d,v,-.097),col(j%2?0x291f20:0x845034));
    }
    for(let i=0;i<(k?5:7);i++)rivet(-.478+i*.16,y,-.095,.014,-1);
  }
  slab(brace,[[-.494,.417],[-.367,.417],[.202,1.548],[.08,1.548]],-.093,-.038,.009,col(0x744022));
  for(let j=0;j<16;j++){
    const q=rand()*.83,r=.041+rand()*.12,p=rand()*.075;
    const P=t=>V(-.461+p+.57*t,.439+1.08*t,-.094);
    brace.triangle(P(q),P(q+r*.41).add(V(-.006)),P(q+r),col(j%2?0x381c17:0xbb7138));
  }
  for(const [x,y] of [[-.385,.5],[.094,1.458]])rivet(x,y,-.092,.017,-1);
  for(const y of ys){
    const points=[[-.589,-.081],[-.525,-.081],[-.492,-.093],[-.418,-.092],[-.362,-.061],
      [.063,-.039],[.102,-.061],[.17,-.058],[.235,0],[.166,.058],[.101,.061],[.063,.039],
      [-.362,.061],[-.418,.092],[-.492,.092],[-.525,.081],[-.589,.081]];
    slab(steel,points.map(([x,v])=>[x,y+v]),.036,.074,.008,iron,edge);
    for(const x of [-.458,-.278,-.087,.136])rivet(x,y,.073,x<-.4?.026:.019);
    // Peened rims and interrupted russet scale on the edges of the iron.
    for(const sign of [1,-1]){
      for(let i=1;i<=7;i++){
        const [a,b]=points[i],[x,v]=points[i+1];
        const P=(t,depth)=>V(a+(x-a)*t,y+sign*(b+(v-b)*t+depth),.07438);
        const c=i%2?col(0x784e39):col(0x8c5840);
        const A=P(.15,.0095),B=P(.61,.0095),D=P(.42,.013+rand()*.008);
        if(sign===1)steel.triangle(A,B,D,c);else steel.triangle(B,A,D,c);
      }
      const h=.031*sign;
      const p=V(-.376,y+h,.0744),q=V(.078,y+h*.7,.0744);
      const w=V(0,.004);
      steel.quad(p,q,q.clone().add(w),p.clone().add(w),sign===1?col(iron,1.38):col(iron,.57));
    }
    for(const s of [1,-1]){
      for(let j=0;j<5;j++){
        const x=-.336+rand()*.35;
        const p=V(x,y+s*(.018+rand()*.012),.0744);
        steel.triangle(p,p.clone().add(V(.055)),p.clone().add(V(.019,.003)),col(j%2?0x86543c:0x989287));
      }
    }
    const o=V(-.584,y,.05);
    turn(steel,o,V(0,1),[[-.122,.027,dark],[-.11,.036,edge],[-.09,.036,iron],[-.081,.041,dark],
      [.082,.041,iron],[.094,.035,edge],[.115,.035,iron],[.126,.026,dark]],14);
    for(const s of [-1,1]){
      turn(bronze,o,V(0,s),[[.082,.039,copper],[.091,.041,brass],[.102,.038,copper]],14);
    }
    turn(steel,o,V(0,1),[[.115,.024,iron],[.13,.031,edge],[.143,.025,iron],[.15,.011,edge]],12);
  }
  // Plate, swinging ring, pivot keeper and keyway on the lock stile.
  const cx=.35,cy=.984;
  const plate=[[-.061,-.173],[-.088,-.133],[-.084,.1],[-.053,.153],[0,.173],[.053,.153],
    [.084,.1],[.088,-.133],[.061,-.173]];
  const shift=(pts,z=0)=>pts.map(([x,y])=>[x+cx,y+cy+z]);
  slab(steel,shift(plate),.036,.067,.008,iron,edge);
  slab(steel,shift(plate),-.061,-.037,.006,dark,edge);
  slab(steel,shift([[-.064,-.054],[.066,-.054],[.066,.024],[-.064,.024]]),-.085,-.058,.005,iron,edge);
  slab(steel,shift([[-.11,-.034],[.147,-.034],[.147,.002],[-.11,.002]]),-.103,-.078,.004,iron,edge);
  for(const x of [.299,.395]){
    slab(bronze,[[x-.011,.943],[x+.011,.943],[x+.011,.997],[x-.011,.997]],-.11,-.076,.003,copper,brass);
  }
  turn(bronze,V(.262,.967,-.101),V(0,0,-1),[[0,.014,copper],[.021,.013,brass],[.03,.021,gold],[.04,.018,brass]],12);
  for(let s of [-1,1]){
    for(let y of [-.129,.09]){
      rivet(cx+s*.059,cy+y,.066,.012);
      rivet(cx+s*.059,cy+y,-.06,.011,-1);
    }
  }
  turn(bronze,V(cx,cy+.075,.065),V(0,0,1),[[0,.042,copper],[.012,.046,gold],[.024,.039,brass],[.039,.023,copper],[.056,.019,brass]],16);
  turn(bronze,V(cx,cy-.11,.066),V(0,0,1),[[0,.033,copper],[.01,.032,brass],[.015,.028,gold]],16);
  const key=[[-.009,-.021],[.009,-.021],[.005,.001],[.012,.008],[.009,.016],[0,.02],[-.009,.016],[-.012,.008],[-.005,.001]];
  slab(steel,shift(key,-.11),.08,.083,.001,col(0x17171a));
  const ringPoint=(i,j)=>{
    const a=2*Math.PI*i/32,b=2*Math.PI*j/10,w=.0125+.0045*((1-Math.sin(a))*.5);
    return V(cx+(.084+w*Math.cos(b))*Math.cos(a),cy-.004+(.084+w*Math.cos(b))*Math.sin(a),.118+w*Math.sin(b)+.012*Math.sin(a));
  };
  for(let i=0;i<32;i++)for(let j=0;j<10;j++){
    const tone=col(brass,.88+.2*Math.cos(i*.8)+.14*Math.cos(j*.63));
    bronze.quad(ringPoint(i,j),ringPoint(i+1,j),ringPoint(i+1,j+1),ringPoint(i,j+1),tone);
  }
  slab(bronze,shift([[-.016,.051],[.016,.051],[.021,.088],[.014,.104],[-.014,.104],[-.021,.088]]),
    .098,.149,.005,brass,gold);
  wood.finish();brace.finish();steel.finish();bronze.finish();
  const bounds=new THREE.Box3().setFromObject(group),ctr=bounds.getCenter(V());
  group.children.forEach(m=>m.geometry.translate(-ctr.x,-bounds.min.y,-ctr.z));
  return group;
}
