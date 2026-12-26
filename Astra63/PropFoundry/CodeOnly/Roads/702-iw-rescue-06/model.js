import * as THREE from 'three';

// Paraffin roadworks lantern. The fill cap, oil control and bail have their
// own mechanical axes. Resting on the rolled steel foot with the wick lit.
export const view=[.305,.304,1];

export function createProp(){
  const root=new THREE.Group();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {sin,cos,PI:pi}=Math;
  const paint=(name,roughness,metalness,options={})=>new THREE.MeshStandardMaterial({
    name,roughness,metalness,vertexColors:true,...options
  });
  const tone=(c,amount)=>new THREE.Color(c).multiplyScalar(amount);
  let frame=new THREE.Matrix4(), part=root;
  const batches=new Map();
  function at(x,y,z,rx,ry,rz,build){
    const old=frame;
    frame=old.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    build();
    frame=old;
  }
  // Each continuous skin or cap gets a chart in metres. Pack per material
  // at a common scale with gutters, ready for a later material bake.
  function chart(mat,w,h){
    if(!batches.has(part))batches.set(part,new Map());
    const inventory=batches.get(part);
    if(!inventory.has(mat))inventory.set(mat,{pos:[],norm:[],rgb:[],uv:[],charts:[]});
    const b=inventory.get(mat);
    b.charts.push({w,h,start:b.uv.length});
    return (p,n,c,u,v)=>{
      const q=p.clone().applyMatrix4(frame), f=n.clone().transformDirection(frame), rgb=new THREE.Color(c);
      b.pos.push(q.x,q.y,q.z);
      b.norm.push(f.x,f.y,f.z);
      b.rgb.push(rgb.r,rgb.g,rgb.b);
      b.uv.push(u,v);
    };
  }
  function finish(){
    for(const [node,inventory] of batches)for(const [mat,b] of inventory){
      const gap=.0017;
      const charts=b.charts.map((c,i)=>({...c,end:b.charts[i+1]?.start??b.uv.length})).sort((a,d)=>d.h-a.h);
      const width=Math.max(...charts.map(c=>c.w+2*gap),Math.sqrt(charts.reduce((s,c)=>s+(c.w+gap)*(c.h+gap),0))*1.18);
      let x=gap,y=gap,row=0;
      for(const c of charts){
        if(x+c.w+gap>width){y+=row+gap; x=gap; row=0;}
        for(let k=c.start;k<c.end;k+=2){b.uv[k]+=x;b.uv[k+1]+=y;}
        row=Math.max(row,c.h); x+=c.w+gap;
      }
      const scale=Math.max(width,y+row+gap);
      const g=new THREE.BufferGeometry();
      for(const [name,values,size] of [['position',b.pos,3],['normal',b.norm,3],['color',b.rgb,3],['uv',b.uv.map(q=>q/scale),2]]){
        g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
      }
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=mat.name;
      node.add(mesh);
    }
    return root;
  }
  function cap(row,mat,c,reverse=false){
    const points=reverse?row.slice().reverse():row;
    const center=points.reduce((a,p)=>a.add(p),V(0,0,0)).multiplyScalar(1/points.length);
    const u=points[0].clone().sub(center).normalize();
    const n=u.clone().cross(points[1].clone().sub(center)).normalize();
    const v=n.clone().cross(u).normalize();
    const r=Math.max(...points.map(p=>p.distanceTo(center)));
    const vertex=chart(mat,2*r,2*r);
    for(let i=0;i<points.length;i++)for(const p of [center,points[i],points[(i+1)%points.length]]){
      const d=p.clone().sub(center);
      vertex(p,n,c,r+d.dot(u),r+d.dot(v));
    }
  }
  function skin(rows,mat,color,smooth=true){
    const n=rows[0].length, U=[0], H=[0];
    for(let i=0;i<n;i++)U.push(U[i]+rows.reduce((s,r)=>s+r[i].distanceTo(r[(i+1)%n]),0)/rows.length);
    for(let k=1;k<rows.length;k++)H.push(H[k-1]+rows[k].reduce((s,p,i)=>s+p.distanceTo(rows[k-1][i]),0)/n);
    const vertex=chart(mat,U[n],H[H.length-1]);
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j];
      const normals=a.map((p,i)=>a[(i+1)%n].clone().sub(p).cross(b[i].clone().sub(p)).normalize());
      for(let i=0;i<n;i++){
        for(const [ds,dt] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
          const k=(i+ds)%n, h=j-1+dt;
          const normal=smooth?normals[(k+n-1)%n].clone().add(normals[k]).normalize():normals[i];
          const c=typeof color==='function'?color(h,k):color;
          vertex(rows[h][k],normal,c,U[i+ds],H[h]);
        }
      }
    }
  }
  function circle(y,r,n=32){
    return Array.from({length:n},(_,k)=>V(r*sin(2*pi*k/n),y,r*cos(2*pi*k/n)));
  }
  function turned(profile,m,c,n=32,solid=false){
    const rows=profile.map(([y,r])=>circle(y,r,n));
    skin(rows,m,c,n>8);
    if(solid){
      cap(rows[0],m,typeof c==='function'?c(0,0):c,true);
      cap(rows.at(-1),m,typeof c==='function'?c(rows.length-1,0):c);
    }
  }
  function bolt(x,y,z,r,h,m,c,n=8){
    at(x,y,z,pi/2,0,0,()=>turned([[0,r*.85],[h*.16,r],[h*.81,r],[h,r*.8]],m,c,n,true));
  }
  function rect(y,w,d,b){
    return [[w-b,d],[w,d-b],[w,-d+b],[w-b,-d],[-w+b,-d],[-w,-d+b],[-w,d-b],[-w+b,d]].map(([x,z])=>V(x,y,z));
  }
  function block(x,y,z,w,h,d,b,m,c){
    at(x,y,z,0,0,0,()=>{
      const end=l=>rect(l,w/2-b*.56,d/2-b*.56,b*.48);
      const rows=[end(-h/2),rect(-h/2+b,w/2,d/2,b),rect(h/2-b,w/2,d/2,b),end(h/2)];
      skin(rows,m,c,false);
      cap(rows[0],m,c,true);
      cap(rows[3],m,c);
    });
  }
  function tube(path,r,m,c,steps=14,sides=8){
    const pts=path.map(p=>V(...p));
    const axis=pts.length===2?new THREE.LineCurve3(...pts):new THREE.CatmullRomCurve3(pts);
    const frames=axis.computeFrenetFrames(steps,false);
    const rings=Array.from({length:steps+1},(_,j)=>{
      const p=axis.getPointAt(j/steps),a=frames.normals[j],b=frames.binormals[j];
      return Array.from({length:sides},(_,i)=>p.clone().addScaledVector(a,r*cos(2*pi*i/sides)).addScaledVector(b,r*sin(2*pi*i/sides)));
    });
    skin(rings,m,c);
    cap(rings[0],m,c,true);
    cap(rings[steps],m,c);
  }

  root.name='Night works warning lantern';
  function separate(name,x,y,z,rx,ry,rz,build){
    const prev=part;
    part=new THREE.Group();
    part.name=name;
    part.position.set(x,y,z);
    part.rotation.set(rx,ry,rz,'YXZ');
    prev.add(part);
    build();
    part=prev;
  }
  const enamel=paint('Deep teal vitreous enamel',.36,.47);
  const bright=paint('Worn enamel edges',.42,.4);
  const iron=paint('Oiled steel guard wires',.41,.65);
  const bronze=paint('Drawn brass and folded seams',.35,.72);
  const red=paint('Hand painted red oxide stripes',.6,.22);
  const ivory=paint('Aged cream enamel',.49,.24);
  const vent=paint('Smoke darkened vent recesses',.84,.17);
  const wood=paint('Turned varnished ash',.49,.09);
  const glint=paint('Reflections on polished glass',.21,.13);
  const coal=0x27383a, green=0x204b4d, bottle=0x2d6060, worn=0x467567;
  const steel=0x43494a, litSteel=0x596362, brass=0xbf8c4b, gold=0xd9ad68, aged=0x865630;
  function glass(name,emission,power){
    const m=paint(name,.2,.14,{emissive:emission,emissiveIntensity:power});
    m.userData.flamePower=power;
    return m;
  }
  const ruby=glass('Ruby signal glass',0xf62206,.34);
  const heart=glass('Central fire of the red bullseye',0xff2c08,.75);
  const rim=glass('Pressed scarlet glass steps',0xf92c08,.46);
  // Rolled tank and its recessed bottom. The central seam allows the reservoir
  // to be removed for filling without dismantling the glass gallery.
  turned([[.003,.049],[.008,.053],[.008,.089],[0,.098],[0,.103],[.003,.107],[.01,.107],
          [.014,.104],[.015,.099],[.021,.096],[.062,.096],[.069,.1],[.074,.1],
          [.08,.096],[.087,.083],[.089,.065],[.094,.059],[.098,.056]],
          enamel,(k,i)=>tone(k<6?coal:green,[.76,.92,.87,.96,.82,1,1.24,1.08,.85,.95,1.12,1,1.17,1.15,1.2,.81,.86,.69][k]*(.985+.045*cos(i*1.06))),48,true);
  turned([[.003,.032],[.003,.037],[.005,.04],[.006,.035]],iron,steel,32,true);
  turned([[.009,.107],[.011,.108],[.0125,.107],[.013,.105]],bright,worn,48);
  turned([[.017,.098],[.019,.099],[.021,.0985],[.022,.096]],bronze,brass,40);
  turned([[.061,.096],[.064,.099],[.065,.1],[.067,.099]],bright,0x457674,48);
  turned([[.071,.1],[.072,.101],[.074,.101],[.075,.099]],bronze,brass,48);
  // Broad old enamel hazard flashes rolled around the tank. The brass edge
  // and unpainted steel between stripes and foot keep the underside legible.
  const stripeCount=16,segments=6;
  for(let i=0;i<stripeCount;i++){
    const rows=[.026,.0357,.0453,.055].map((y,k)=>Array.from({length:segments+1},(_,j)=>{
      const theta=(i+j/segments+(k/3-.5)*.59)*2*pi/stripeCount;
      return V(.09656*sin(theta),y,.09656*cos(theta));
    }));
    const col=i%2?0xa43d27:0xdac59a;
    const vertex=chart(i%2?red:ivory,.038,.029);
    for(let u=0;u<3;u++)for(let j=0;j<segments;j++)for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const p=rows[u+b][j+a];
      vertex(p,V(p.x,0,p.z).normalize(),tone(col,(.93+.017*(u+b)+.04*cos(2.8*i))),.038*(j+a)/segments,.029*(u+b)/3);
    }
  }
  for(const y of [.026,.055]){
    turned([[y-.001,.0959],[y-.0005,.09695],[y+.0005,.09695],[y+.001,.0959]],bronze,aged,56);
  }
  // Punched sheet with actual curved slots and a recessed, soot-black baffle.
  function vents(y,r,n,slotWidth,height,holeHeight,m,c){
    const a=pi*r/n,b=height/2,w=slotWidth/2,h=holeHeight/2;
    const border=[[a,0],[a,b*.65],[a,b],[0,b],[-a,b],[-a,b*.65],[-a,0],[-a,-b*.65],[-a,-b],[0,-b],[a,-b],[a,-b*.65]];
    const hole=[[w,0],[w,h*.55],[w*.68,h],[0,h],[-w*.68,h],[-w,h*.55],[-w,0],[-w,-h*.55],[-w*.68,-h],[0,-h],[w*.68,-h],[w,-h*.55]];
    const curve=(pts,d)=>pts.map(([x,v])=>V(d*sin(x/r),v,d*cos(x/r)));
    for(let i=0;i<n;i++)at(0,y,0,0,2*pi*i/n,0,()=>{
      skin([curve(border,r),curve(hole,r),curve(hole,r-.0028)],m,(k,j)=>tone(c,k<2?(1+.06*sin(i*1.44)):.53),false);
    });
    turned([[y-b,r-.0025],[y+b,r-.0025]],vent,0x172526,n*2,true);
  }
  // The wick chamber takes air from the narrow band under the gallery.
  turned([[.088,.057],[.091,.064],[.093,.064]],bronze,aged,40);
  vents(.098,.064,20,.009,.015,.0085,bronze,0x996538);
  turned([[.104,.067],[.106,.078],[.108,.084],[.113,.084],[.115,.081],[.117,.069]],enamel,green,48,true);
  turned([[.109,.084],[.11,.085],[.112,.085],[.113,.084]],bronze,gold,48);
  // Six ground prism bands framing the broad central annular lens.
  // Warm bands are emissive glass only, with no light object in the model.
  const lensSteps=56;
  turned([[.114,.062],[.119,.067],[.124,.07]],ruby,0x97231a,lensSteps,true);
  const y0=.124, pitch=.011;
  for(let dir of [0,1])for(let i=0;i<3;i++){
    const base=y0+i*pitch;
    const row=[[base,.069+i*.001],[base+.0035,.075+i*.001],[base+.007,.076+i*.001],
          [base+.0095,.074+i*.001],[base+pitch,.07+i*.001]];
    const shape=dir?row.map(([y,r])=>[.37-y,r]).reverse():row;
    turned(shape,i===0?ruby:rim,(k,j)=>{
      const stripe=[0x87121a,0xb72421,0xf14b29,0xcb251b,0x94161f];
      return tone(stripe[dir?4-k:k],(.91+.09*i)*(.95+.105*cos(.46*j)+.03*sin(1.04*j)));
    },lensSteps);
  }
  turned([[.157,.072],[.161,.076],[.168,.079],[.177,.081],[.185,.082],[.193,.081],[.202,.079],[.209,.076],[.213,.072]],
        heart,(k,j)=>{
          const a=2*pi*j/lensSteps, bloom=.63+.37*cos(4*a-.34)**6;
          const glassColors=[0xb42422,0xdf3322,0xf95021,0xff601f,0xff7526,0xff6526,0xf94322,0xd02d1e,0xb32422];
          return tone(glassColors[k],bloom+.08*sin(3*a));
        },lensSteps);
  turned([[.246,.07],[.251,.067],[.257,.063]],ruby,0xa42117,lensSteps,true);
  // Small catches of sky on the polished, bulging middle band.
  for(const angle of [-.12,1.64,3.2,4.9])at(0,0,0,0,angle,0,()=>{
    tube([[-.006,.177,.0811],[-.006,.185,.0821],[-.005,.194,.0811],[-.003,.2,.0798]],.0016,glint,0xffc99d,7,6);
    tube([[-.001,.191,.0817],[.001,.198,.0805]],.00082,glint,0xf9a767,1,5);
  });
  // Six guard uprights splay from the brass seat. The two binding rings are
  // fixed outside the uprights so the central red signal is unobscured.
  const curve=[[.074,.108],[.082,.119],[.089,.147],[.091,.185],[.089,.223],[.082,.251],[.075,.26]];
  for(let k=0;k<6;k++){
    at(0,0,0,0,(k+.5)*pi/3,0,()=>{
      tube(curve.map(([r,y])=>[0,y,r]),k%3===1?.0042:.0032,iron,litSteel,14,8);
      for(const y of [.112,.258])block(0,y,.079,.012,.01,.009,.002,bronze,brass);
    });
  }
  for(const y of [.144,.226]){
    turned([[y-.0026,.089],[y-.0025,.092],[y-.001,.093],[y+.001,.093],[y+.0025,.092],
        [y+.0026,.089],[y-.0026,.089]],iron,steel,40);
    for(const a of [-pi/6,pi/6,5*pi/6,7*pi/6])at(0,y,0,0,a,0,()=>bolt(0,0,.092,.004,.003,bronze,gold,8));
  }
  // Upper gallery, ventilated chimney and overhanging storm cowl.
  turned([[.252,.064],[.254,.081],[.257,.089],[.262,.09],[.267,.087],[.272,.075],
          [.278,.064],[.282,.056],[.284,.056]],enamel,(j,i)=>tone(green,(1+.064*cos(i*1.64))*[.83,.92,1.12,1.22,1,1.18,1.14,1.09,.88][j]),48,true);
  turned([[.254,.082],[.255,.088],[.257,.09],[.259,.09],[.26,.089]],bronze,brass,48);
  turned([[.269,.081],[.2695,.083],[.271,.081],[.272,.077]],bright,worn,40);
  turned([[.278,.054],[.282,.057],[.285,.057],[.287,.054]],enamel,coal,40,true);
  turned([[.282,.057],[.284,.058],[.2855,.057]],bronze,brass,40);
  vents(.297,.054,15,.0135,.023,.013,enamel,0x345658);
  turned([[.307,.049],[.305,.065],[.307,.068],[.31,.068],[.315,.063],[.321,.051],
          [.327,.037],[.33,.022],[.332,.015]],enamel,(j,i)=>tone(bottle,[.67,.78,1,1.22,1.09,1,1.04,1,.84][j]+.037*sin(i)),44,true);
  turned([[.306,.067],[.307,.0685],[.309,.0685],[.31,.067]],bright,worn,44);
  turned([[.331,.013],[.332,.015],[.334,.015],[.336,.009]],bronze,gold,24,true);
  turned([[.334,.009],[.338,.009],[.34,.007]],iron,steel,8,true);
  // Swaged side pivots for the bail.
  for(const s of [-1,1]){
    at(s*.085,.264,0,0,s*pi/2,0,()=>{
      block(0,0,.004,.041,.028,.012,.003,iron,steel);
      bolt(0,0,.008,.014,.01,bronze,brass,20);
      bolt(0,0,.014,.009,.021,iron,litSteel,16);
      bolt(0,0,.031,.012,.008,bronze,brass,12);
      bolt(0,0,.037,.006,.005,iron,steel,6);
    });
  }
  separate('Carry bail',0,.264,0,-.11,0,0,()=>{
    for(const s of [-1,1]){
      at(.109*s,0,0,0,s*pi/2,0,()=>{
        bolt(0,0,-.004,.015,.008,iron,steel,20);
      });
      tube([[.109*s,.004,0],[.119*s,.035,0],[.125*s,.078,0],[.118*s,.112,0],[.094*s,.143,0],[.068*s,.155,0],[.043*s,.156,0]],
        .0042,iron,litSteel,19,9);
    }
    at(0,.156,0,0,0,-pi/2,()=>{
      turned([[-.056,.008],[-.054,.011],[-.047,.0125],[-.042,.0115],[-.034,.011],[-.019,.012],
          [0,.013],[.019,.012],[.034,.011],[.042,.0115],[.047,.0125],[.054,.011],[.056,.008]],
        wood,(k,j)=>tone(0xb1713a,.94+.145*sin(j*1.8+.11*k)+.04*cos(k+j)),20,true);
      for(const s of [-1,1]){
        at(0,s*.052,0,0,0,0,()=>turned([[-.003,.011],[-.002,.012],[.002,.012],[.003,.011]],bronze,brass,20));
      }
    });
  });
  // Inclined oil filler and a separately pivoted knurled thumb wheel.
  const a=-.58;
  separate('Oil filler cap',.082*sin(a),.078,.082*cos(a),-.814,a,0,()=>{
    bolt(0,0,-.009,.019,.014,bronze,aged,20);
    bolt(0,0,.001,.016,.012,bronze,brass,16);
    bolt(0,0,.01,.017,.009,bronze,gold,10);
    bolt(0,0,.018,.012,.0025,bronze,brass,16);
    block(0,0,.021,.017,.0028,.0014,.0004,iron,steel);
  });
  separate('Wick wheel',.059,.096,.035,0,1.035,0,()=>{
    bolt(0,0,-.012,.005,.031,iron,steel,12);
    bolt(0,0,.014,.012,.009,bronze,brass,20);
    bolt(0,0,.019,.009,.005,bronze,gold,16);
    for(let k=0;k<12;k++){
      const a=pi*k/6;
      at(0,0,0,0,0,a,()=>block(0,.011,.019,.002,.0035,.007,.0007,bronze,0xbc8445));
    }
    bolt(0,0,.022,.0048,.004,iron,steel,6);
    block(0,.006,.024,.0015,.004,.002,.0004,iron,steel);
  });
  return finish();
}

// An engaged snuffer puts the flame out and folds the handle back for storage.
export function setState(root,active){
  root.getObjectByName('Carry bail').rotation.x=active?-1.576:-.11;
  root.getObjectByName('Wick wheel').rotation.z=active?-1.18:0;
  root.traverse(o=>{
    if(!o.isMesh||o.material.userData.flamePower===undefined)return;
    const m=o.material;
    m.emissiveIntensity=active?0:m.userData.flamePower;
    m.color.setRGB(active?.52:1,active?.31:1,active?.36:1);
  });
}
