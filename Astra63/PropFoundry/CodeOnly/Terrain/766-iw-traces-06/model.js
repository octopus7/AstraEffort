import * as THREE from 'three';

// A returnable quart bottle, broken across the belly. All distances in metres.
export const view=[.32,.79,1];

export function createProp(){
  const root=new THREE.Group();root.name='Spilled milk and shattered dairy glass';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=hex=>new THREE.Color(hex);
  const tau=Math.PI*2, mix=(p,q,t)=>p.clone().lerp(q,t);
  let seed=7660549;
  const r=(a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
  const batches=[];
  function batch(name,options={}){
    const p=[],c=[],uv=[],idx=[];
    const mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,roughness:.4,...options});
    mat.name=name;
    const b={
      v(o,col,u,v){
        p.push(o.x,o.y,o.z);c.push(col.r,col.g,col.b);uv.push(u,v);return p.length/3-1;
      },
      tri(a,b,c){idx.push(a,b,c)},
      quad(a,b,c,d){idx.push(a,b,c,a,c,d)},
      build(){
        const g=new THREE.BufferGeometry();
        for(const [key,attr,n] of [['position',p,3],['color',c,3],['uv',uv,2]])
          g.setAttribute(key,new THREE.Float32BufferAttribute(attr,n));
        g.setIndex(idx);g.computeVertexNormals();
        const mesh=new THREE.Mesh(g,mat);mesh.name=name;
        if(mat.transparent)mesh.renderOrder=mat.opacity<.5?1:2;
        root.add(mesh);
      }
    };
    batches.push(b);return b;
  }
  const glass=batch('Pale aqua blown glass',{transparent:true,opacity:.61,depthWrite:false,roughness:.22,metalness:.16});
  const inner=batch('Glass interior and mineral bloom',{transparent:true,opacity:.39,depthWrite:false,roughness:.27});
  const heavy=batch('Thick moulded heel and lip',{transparent:true,opacity:.88,depthWrite:false,roughness:.21,metalness:.21});
  const edge=batch('Bright flaked fracture lines',{roughness:.19,metalness:.18});
  const milk=batch('Glossy ivory milk',{roughness:.23}),foam=batch('Creamy residue and bubbles',{roughness:.36});
  const card=batch('Fibre milk cap and oxblood printing',{roughness:.79});
  const ivory=C(0xc7c1af),milkWhite=C(0xe3dfd0),skim=C(0x998367);
  const aqua=C(0x40888b),ice=C(0x85c1c2),light=C(0xd5f9f4),deep=C(0x134251);

  function rings(b,count,rows,sample,closed=true){
    let prev;
    for(let k=0;k<rows;k++){
      let start;
      for(let i=0;i<=count;i++){
        const u=i/count,[o,col]=sample(k,u);
        const id=b.v(o,col,u,k/(rows-1));
        if(i===0)start=id;
        if(i&&k)closed?b.quad(prev+i-1,id-1,id,prev+i):b.quad(prev+i-1,prev+i,id,id-1);
      }
      prev=start;
    }
  }
  function disk(b,center,ring,color,n=32,reverse=false){
    const origin=b.v(center,color,.5,.5),ids=[];
    for(let j=0;j<n;j++){
      const a=j*tau/n;
      ids.push(b.v(ring(a),color,.5+.5*Math.cos(a),.5+.5*Math.sin(a)));
    }
    for(let i=0;i<n;i++)reverse?b.tri(origin,ids[(i+1)%n],ids[i]):b.tri(origin,ids[i],ids[(i+1)%n]);
  }

  // Blunt meniscus, thin outside edge, and small satellites instead of a
  // perfectly flat decal. The spill runs towards the front of the asset.
  function occlusion(p){
    const segment=(ax,az,bx,bz,w)=>{
      const dx=bx-ax,dz=bz-az;
      const t=Math.max(0,Math.min(1,((p.x-ax)*dx+(p.z-az)*dz)/(dx*dx+dz*dz)));
      return Math.exp(-(((p.x-ax-dx*t)/w)**2+((p.z-az-dz*t)/w)**2));
    };
    return .53*segment(-.156,-.042,-.063,-.029,.038)
      +.51*segment(.039,-.025,.109,.046,.032)
      +.27*segment(-.094,.061,-.073,.067,.019)+.22*segment(.008,.056,.029,.043,.019)
      +.22*segment(-.044,.026,-.016,.009,.023);
  }
  function pool(x,z,rx,rz,angle,height,complexity,phase=0){
    const n=complexity===2?112:complexity===1?40:14;
    const shape=a=>{
      const s=a+phase;
      return 1+complexity*(.069*Math.sin(3*s+.6)+.063*Math.sin(5*s+1.8)+.038*Math.cos(8*s)
         +.017*Math.sin(13*s+.4)+.009*Math.cos(18*s+1.25));
    };
    const p=(a,t,y)=>{
      const rad=shape(a)*t,u=rx*rad*Math.cos(a),v=rz*rad*Math.sin(a);
      return V(x+u*Math.cos(angle)-v*Math.sin(angle),y*height,z+u*Math.sin(angle)+v*Math.cos(angle));
    };
    const levels=[[.974,0,skim],[1,.31,skim],[.993,.64,ivory],[.966,.89,milkWhite],[.872,1,ivory]];
    if(complexity)for(let j=8;j>0;j--)levels.push([j/10,1,ivory]);
    rings(milk,n,levels.length,(j,u)=>{
      const [s,y,col]=levels[j],o=p(u*tau,s,y);
      return [o,col.clone().multiplyScalar(1-occlusion(o))];
    },false);
    disk(milk,V(x,height,z),a=>p(a,complexity?.1:.872,1),ivory.clone().multiplyScalar(1-occlusion(V(x,0,z))),n,true);
    disk(milk,V(x,0,z),a=>p(a,.974,0),skim,n);
  }
  pool(-.008,.008,.109,.084,.16,.00232,2,.27);
  pool(-.061,.067,.074,.039,-.27,.0021,1,1.36);
  pool(.07,.048,.061,.029,.41,.00192,1,.72);
  pool(.043,-.052,.077,.036,-.3,.00213,1,2.64);
  pool(-.122,.038,.027,.015,.42,.00149,1,.52);
  const drops=[
    [-.169,.029,.0082],[-.158,.046,.0031],[-.144,.069,.0045],[-.131,.093,.0024],
    [-.112,.114,.0066],[-.098,.119,.0029],[-.071,.122,.0034],[-.048,.114,.0078],
    [-.044,.128,.0024],[.011,.117,.0054],[.034,.099,.0031],[.057,.127,.0048],
    [.132,.094,.0082],[.15,.108,.0029],[.142,.07,.0041],[.157,.066,.0023],
    [.153,-.016,.0046],[.145,-.045,.0062],[.119,-.089,.0036],[.087,-.11,.0062],
    [.063,-.118,.0031],[.019,-.096,.0034],[-.016,-.106,.007],[-.032,-.12,.0023],
    [-.062,-.095,.0057],[-.089,-.106,.0027],[-.141,-.094,.0039]
  ];
  for(const [x,z,s] of drops)pool(x,z,s*r(1,1.51),s*r(.73,.95),Math.atan2(z,x),s*.24,0);
  for(const [x,z,size,h] of [[-.057,.069,.0023,.0021],[-.052,.064,.0013,.0021],[-.05,.069,.0012,.0021],
    [-.087,.037,.0026,.00232],[-.091,.036,.0013,.00232],[.004,.029,.003,.00232],
    [.008,.026,.00165,.00232],[.036,.063,.0025,.00232],[.043,.064,.0014,.00232]]){
    rings(foam,12,4,(k,u)=>{
      const rad=size*[1,.97,.78,.16][k];
      return [V(x+Math.cos(u*tau)*rad,h+size*[0,.26,.43,.59][k],z+Math.sin(u*tau)*rad),k===1?milkWhite:ivory];
    });
    disk(foam,V(x,h+.59*size,z),a=>V(x+.16*size*Math.cos(a),h+.59*size,z+.16*size*Math.sin(a)),ivory,12,true);
  }

  // The two large fragments lie on independent axes. The heel is flat on
  // its rolled foot, while the neck touches the ground at shoulder and rim.
  function piece(origin,yaw,pitch){
    const axis=V(Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch));
    const side=V(-Math.sin(yaw),0,Math.cos(yaw)),up=side.clone().cross(axis);
    return (x,radius,theta)=>origin.clone().addScaledVector(axis,x)
      .addScaledVector(side,radius*Math.cos(theta)).addScaledVector(up,radius*Math.sin(theta));
  }
  const body=piece(V(-.166,.0468,-.043),.12,0);
  const neck=piece(V(.039,.0483,-.025),.785,-.176);
  const cutsA=[.116,.087,.098,.074,.112,.122,.089,.071,.092,.114,.09,.125,.101,.136,.093,.111];
  const cutsB=[.005,-.013,-.004,-.027,-.009,.005,-.008,-.002,-.024,-.018,.004,-.006,-.014,.006,-.008,-.011];
  function cut(cuts,u){
    const i=u*cuts.length,j=Math.floor(i);
    return cuts[j%cuts.length]+(cuts[(j+1)%cuts.length]-cuts[j%cuts.length])*(i-j);
  }
  function glazed(col,a,x){
    const lightStrip=t=>Math.pow(Math.max(0,Math.cos(a-t+.08*Math.sin(x*47))),94);
    let hue=mix(deep,col,.73+.22*Math.sin(a+.64));
    hue=mix(hue,light,.74*lightStrip(1.28)+.58*lightStrip(.18)+.48*lightStrip(2.79));
    return hue;
  }
  function turn(b,frame,levels){
    rings(b,64,levels.length,(k,u)=>{
      let [x,rad,col]=levels[k];
      if(typeof x==='function')x=x(u);
      const a=tau*u;
      return [frame(x,rad,a),glazed(col,a,x)];
    });
  }
  const low=u=>cut(cutsA,u),high=u=>cut(cutsB,u);
  turn(heavy,body,[
    [.004,.008,ice],[.0038,.029,aqua],[.0024,.036,deep],[.0005,.039,aqua],[0,.042,ice],
    [.0009,.044,aqua],[.0034,.0462,ice],[.0056,.0468,ice],[.0082,.0468,aqua],[.0103,.046,deep],
    [.0117,.0458,aqua],[.0127,.0464,ice],[.0147,.0464,ice],[.016,.0459,aqua]
  ]);
  disk(heavy,body(.004,0,0),a=>body(.004,.008,a),aqua);
  turn(glass,body,[[.016,.0459,aqua],[.02,.046,ice],[.043,.046,aqua],[u=>low(u)-.0012,.046,ice]]);
  // Moulded medallion, raised just above the cylinder wall.
  for(const drop of [false,true]){
    rings(edge,48,5,(k,u)=>{
      const a=tau*u,t=[1,.968,.937,.905,.874][k];
      const xx=drop?.047+t*.0125*Math.cos(a):.047+t*.022*Math.cos(a);
      const theta=drop?.66+.194*t*Math.sin(a)*(1+.66*Math.cos(a)):.66+.49*t*Math.sin(a);
      return [body(xx,[.046,.0467,.0471,.0467,.046][k],theta),[deep,aqua,ice,aqua,deep][k]];
    });
  }
  turn(inner,body,[[u=>low(u)-.0011,.0424,aqua],[.027,.0424,ice],[.014,.042,ice],[.009,.039,aqua],[.0078,.029,aqua]]);
  disk(inner,body(.0078,0,0),a=>body(.0078,.029,a),aqua,48,true);
  turn(edge,body,[[u=>low(u)-.0012,.046,aqua],[low,.0453,light],[u=>low(u)+.0003,.0433,ice],[u=>low(u)-.0011,.0424,deep]]);
  turn(edge,neck,[[u=>high(u)+.001,.0423,aqua],[high,.0432,light],[u=>high(u)-.0005,.0451,ice],[u=>high(u)+.0013,.046,aqua]]);
  turn(glass,neck,[
    [u=>high(u)+.0013,.046,ice],[.014,.046,aqua],[.02,.0455,ice],[.027,.0436,ice],
    [.037,.0394,aqua],[.047,.0329,ice],[.056,.0279,aqua],[.063,.0253,aqua],
    [.071,.0241,ice],[.083,.0239,aqua],[.087,.0242,deep]
  ]);
  turn(inner,neck,[
    [.087,.0203,ice],[.07,.0203,ice],[.059,.0224,aqua],[.052,.0257,aqua],[.041,.0322,ice],
    [.03,.0381,aqua],[.02,.0415,ice],[.014,.0423,aqua],[u=>high(u)+.001,.0423,ice]
  ]);
  turn(heavy,neck,[
    [.087,.0242,aqua],[.088,.0263,ice],[.09,.0266,ice],[.091,.0252,deep],[.093,.0252,deep],
    [.094,.0274,ice],[.096,.029,ice],[.1015,.0294,aqua],[.104,.0289,ice],[.106,.0268,ice],
    [.1065,.0245,light],[.106,.0221,ice],[.104,.021,deep],[.102,.0212,aqua],[.101,.0187,ice],
    [.098,.0184,deep],[.094,.0201,ice],[.087,.0203,aqua]
  ]);
  // Remaining milk follows the bottom of the broken bottle. The scalloped
  // upper line is a drying film left on the inside of the bottle.
  rings(foam,42,4,(k,u)=>{
    const a=(u-.5)*2.77+1.51*Math.PI+Math.sin(34*u)*.029;
    const m=low(a/tau),x=[.011,.029,.052,m-.0019][k];
    const rad=.0418-.0006*Math.sin(u*32);
    return [body(x,rad,a),mix(ivory,skim,Math.abs(u-.5)*1.03)];
  });
  rings(milk,30,2,(k,u)=>{
    const a=1.5*Math.PI+(u-.5)*1.31;
    const x=k?low(a/tau)-.0018:.011;
    const point=body(x,.0418,a);point.y=.0136;
    return [point,ivory];
  });
  rings(foam,22,3,(k,u)=>{
    const a=1.51*Math.PI+(u-.5)*1.65;
    const x=[.063,.085,.099+.003*Math.sin(u*13)][k];
    return [neck(x,.019-.001*k,a),milkWhite];
  });

  // Curved pieces are thick shells with real cut faces. Each rests on its
  // own low point; the liquid partially buries a few of the smaller chips.
  const shapes=[
    [[-1,-.31],[-.35,-.93],[.85,-.62],[.39,-.17],[1,.63],[-.12,.82]],
    [[-1,.13],[-.68,-.6],[.57,-.86],[.97,.08],[.07,.47],[-.13,.95]],
    [[-1,-.65],[.41,-.49],[1,.13],[-.57,.93]],
    [[-1,-.38],[.26,-.97],[.47,-.06],[1,.3],[-.34,.85]],
    [[-.79,-.59],[1,-.47],[-.52,.95]]
  ];
  function shard(x,z,rx,rz,a,form,wet){
    const outline=shapes[form].map(([u,v])=>new THREE.Vector2(u*rx,v*rz));
    const slope=r(-.27,.27),twist=r(-.33,.33),th=Math.min(.003,rx*.25);
    const samples=rx>.022?5:rx>.013?3:rx>.008?2:1;
    const height=p=>.044-Math.sqrt(.044**2-p.y*p.y)+p.x*slope+p.y*twist;
    const center=new THREE.Vector2();
    for(const p of outline)center.add(p);
    center.divideScalar(outline.length);
    const hue=mix(ice,aqua,r()),other=mix(light,ice,r());
    const faces=THREE.ShapeUtils.triangulateShape(outline,[]);
    const triangles=[];
    for(const [aa,bb,cc] of faces){
      const A=outline[aa],B=outline[bb],D=outline[cc];
      const coord=(i,j)=>A.clone().multiplyScalar(1-(i+j)/samples)
        .addScaledVector(B,i/samples).addScaledVector(D,j/samples);
      for(let i=0;i<samples;i++)for(let j=0;j<samples-i;j++){
        triangles.push([coord(i,j),coord(i+1,j),coord(i,j+1)]);
        if(i+j+1<samples)triangles.push([coord(i+1,j),coord(i+1,j+1),coord(i,j+1)]);
      }
    }
    const lift=-Math.min(...triangles.flat().map(height))+(wet?.0014:0);
    const point=(p,h=0)=>V(x+p.x*Math.cos(a)-p.y*Math.sin(a),Math.max(0,height(p)+lift+h),z+p.x*Math.sin(a)+p.y*Math.cos(a));
    const memo=new Map();
    function vertex(p){
      const key=p.x.toFixed(7)+'|'+p.y.toFixed(7);
      if(memo.has(key))return memo.get(key);
      const u=p.x/rx*.5+.5,v=p.y/rz*.5+.5;
      const id=glass.v(point(p),mix(deep,hue,.72),u,v);
      glass.v(point(p,th),mix(aqua,other,.16+.62*v),u,v);
      memo.set(key,id);return id;
    }
    for(const tri of triangles){
      const [i,j,k]=tri.map(vertex);
      glass.tri(i,j,k);glass.tri(i+1,k+1,j+1);
    }
    for(let j=0;j<outline.length;j++){
      const A=outline[j],B=outline[(j+1)%outline.length];
      for(let k=0;k<samples;k++){
        const p=mix(A,B,k/samples),q=mix(A,B,(k+1)/samples);
        const id=edge.v(point(p),deep,0,0);edge.v(point(q),aqua,1,0);
        edge.v(point(q,th),ice,1,1);edge.v(point(p,th),light,0,1);
        edge.quad(id,id+1,id+2,id+3);
        const bevel=edge.v(point(p,th),ice,0,0);edge.v(point(q,th),light,1,0);
        edge.v(point(mix(q,center,.057),th+.0003),other,1,1);
        edge.v(point(mix(p,center,.057),th+.0003),other,0,1);
        edge.quad(bevel,bevel+1,bevel+2,bevel+3);
      }
    }
  }
  for(const row of [
    [-.029,.015,.032,.025,-.37,0,true],[-.08,.065,.032,.019,.43,1,true],
    [.023,.051,.027,.019,-.59,3,true],[.063,-.079,.03,.016,.62,2,true],
    [-.013,-.062,.019,.018,1.14,2,true],[-.12,.037,.014,.009,.43,4,true],
    [-.14,.085,.02,.011,-.86,2,false],[-.137,.018,.008,.007,-1.15,4,false],
    [-.029,.094,.023,.012,.46,1,true],[.012,.11,.014,.009,-.08,3,false],
    [-.075,.118,.011,.006,.62,4,false],[.138,-.04,.016,.012,-.93,0,false],
    [.097,-.053,.011,.008,.15,4,true],[.067,.044,.011,.008,.39,2,true],
    [.045,.097,.012,.009,.37,2,false],[.163,.04,.013,.009,-.58,3,false],
    [.003,-.093,.01,.007,.12,2,false],[-.059,-.106,.012,.007,-.42,4,false],
    [-.154,-.103,.009,.006,.41,2,false],[.145,-.079,.01,.006,-.49,4,false]
  ])shard(...row);
  for(let i=0;i<14;i++){
    const a=tau*(i+.3)/14;
    shard(.159*Math.cos(a),.119*Math.sin(a),r(.003,.006),r(.002,.004),a,4,false);
  }

  // A loose pressed-paper closure with two ink rings and a miniature
  // oxblood dairy cow. The pull tab curls up from the wet card.
  const cap=V(.087,.0018,.096),R=.0205;
  const paper=C(0xe0b77a),printed=C(0x9e3024),stock=C(0xffe4af);
  function cp(x,y,h=.0011){
    const angle=-.21;return V(cap.x+R*(x*Math.cos(angle)+y*Math.sin(angle)),cap.y+h,
      cap.z+R*(x*Math.sin(angle)-y*Math.cos(angle)));
  }
  const levels=[[.994,-.0018,paper],[1,-.0004,paper],[.985,.0005,stock],[.935,.001,printed],
    [.839,.001,printed],[.8,.001,stock],[.742,.001,stock],[.709,.001,printed],[.67,.001,stock]];
  rings(card,44,levels.length,(k,u)=>{
    const [radius,height,color]=levels[k];
    return [cp(radius*Math.cos(tau*u),radius*Math.sin(tau*u),height),color];
  });
  disk(card,cp(0,0,.001),a=>cp(.67*Math.cos(a),.67*Math.sin(a),.001),stock,44);
  disk(card,cp(0,0,-.0018),a=>cp(.994*Math.cos(a),.994*Math.sin(a),-.0018),paper,44,true);
  function print(poly,col,h=.00122){
    const ids=poly.map(([u,v])=>card.v(cp(u,v,h),col,.5+u*.5,.5+v*.5));
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(poly.map(([x,y])=>new THREE.Vector2(x,y)),[]))
      card.tri(ids[a],ids[b],ids[c]);
  }
  print([[-.47,.21],[-.28,.19],[-.26,.31],[-.16,.24],[.01,.27],[.16,.24],[.29,.34],
    [.25,.17],[.51,.2],[.44,.025],[.24,-.01],[.22,-.17],[.3,-.31],[.21,-.44],[-.21,-.44],
    [-.29,-.32],[-.22,-.18],[-.3,-.01],[-.46,.055]],printed);
  print([[-.077,.207],[.137,.196],[.032,.05],[.063,-.212],[-.112,-.2],[-.04,.056]],stock,.0013);
  print([[-.206,-.251],[.195,-.247],[.228,-.316],[.16,-.385],[-.163,-.389],[-.213,-.328]],stock,.0013);
  for(const x of [-.115,.115])disk(card,cp(x,-.31,.00134),a=>cp(x+.034*Math.cos(a),-.31+.036*Math.sin(a),.00134),printed,8);
  rings(card,4,4,(k,u)=>{
    const height=[.0013,.0019,.0042,.0048][k];
    return [cp(.32*(u-.5)*2,.82+.157*k,height),k===2?printed:stock];
  });
  batches.forEach(b=>b.build());
  return root;
}
