import * as THREE from 'three';

// Two stable-door leaves hung on a common vertical pintle line.
// Ground Y=0, +Z faces the aisle. Clear post spacing 1.28 m.
export const view=[.426,.237,1];
export function createProp(){
  const pi=Math.PI, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const root=new THREE.Group();
  let group=root, frame=new THREE.Matrix4();
  const buckets=new Map();
  function local(x,y,z,yaw,fn){
    const old=frame;
    frame=old.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    fn();frame=old;
  }
  function material(name,color,roughness=.68,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function piece(geo,mat,x=0,y=0,z=0){
    if(!buckets.has(group))buckets.set(group,new Map());
    const draws=buckets.get(group);
    if(!draws.has(mat))draws.set(mat,{pos:[],nor:[],uv:[]});
    const {pos,nor,uv}=draws.get(mat);
    geo.translate(x,y,z).applyMatrix4(frame);
    const a=geo.attributes;
    for(let i=0;i<(geo.index?.count??a.position.count);i++){
      const j=geo.index?geo.index.getX(i):i;
      pos.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));
      nor.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));
      uv.push(a.uv.getX(j),a.uv.getY(j));
    }
    geo.dispose();
  }
  function finish(){
    for(const [target,draws] of buckets) for(const [mat,b] of draws){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.nor,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      const mesh=new THREE.Mesh(geo,mat);mesh.name=mat.name;target.add(mesh);
    }
    return root;
  }
  function block(mat,x,y,z,w,h,d,bevel=0,angle=0){
    let g;
    if(!bevel)g=new THREE.BoxGeometry(w,h,d);
    else{
      const b=Math.min(bevel,Math.min(w,h,d)*.45);
      const q=w/2-b,p=h/2-b;
      const s=new THREE.Shape([[-q,-p],[q,-p],[q,p],[-q,p]].map(v=>new THREE.Vector2(...v)));
      g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:1});
      g.translate(0,0,b-d/2);
      const {position:P,normal:N,uv:U}=g.attributes;
      for(let i=0;i<P.count;i++){
        let u=P.getX(i)/w,v=P.getY(i)/h;
        if(Math.abs(N.getZ(i))<.5){
          if(Math.abs(N.getY(i))>.5)v=P.getZ(i)/d;
          else u=P.getZ(i)/d;
        }
        U.setXY(i,u+.5,v+.5);
      }
    }
    if(angle)g.rotateZ(angle);
    piece(g,mat,x,y,z);
  }
  function bar(mat,a,b,r,n=8,R=r){
    const v=V(...b).sub(V(...a)),m=V(...a).lerp(V(...b),.5);
    const g=new THREE.CylinderGeometry(R,r,v.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
    piece(g,mat,m.x,m.y,m.z);
  }
  function disk(mat,x,y,z,r,d,n=16){
    piece(new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),mat,x,y,z);
  }
  function sweep(mat,points,r,n=12,s=7){
    const path=new THREE.CatmullRomCurve3(points.map(v=>V(...v)));
    piece(new THREE.TubeGeometry(path,n,r,s,false),mat);
  }
  function cut(mat,points,z,d,b=0){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,
      bevelThickness:b,bevelSize:b,bevelSegments:1});
    piece(g,mat,0,0,z+b);
  }
  function surface(mat,w,h,draw){
    if(typeof document==='undefined')return mat;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    mat.map=tex;mat.color.set(0xffffff);return mat;
  }
  root.name='Split stall gate';
  const iron=material('Blue black forged steel',0x273943,.42,.52),
    steel=material('Rubbed iron edges',0x58666a,.36,.62),
    tin=material('Tinned fixings',0x9d9e91,.4,.52),
    green=material('Bottle green enamel',0x22504b,.46,.16),
    high=material('Green enamel arrises',0x396d65,.52,.19),
    low=material('Deep green channels',0x133532,.5,.24),
    brass=material('Antique saddle brass',0xc99348,.36,.65),
    gold=material('Polished brass rims',0xf3bb63,.26,.64),
    shoes=material('Dark cast iron sockets',0x343d42,.62,.44),
    inside=material('Oak joint shadow',0x55311f,.8),
    russet=material('Cut oak edge',0x9b512f,.67);
  let seed=71523;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  // Draw the longitudinal pores around the knot rather than over it.
  function plank(name,tone,knotY){
    const m=material(name,tone,.65);
    const tint='#'+m.color.getHexString();
    return surface(m,192,768,(ctx,w,h)=>{
      ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
      const knotX=47+rand()*101;
      for(let i=0;i<235;i++) {
        const x=w*rand(),v=rand()*2*pi;
        ctx.strokeStyle=i%4?'rgba(62,29,11,.103)':'rgba(255,215,135,.154)';
        ctx.lineWidth=.41+rand()*2.4;
        ctx.beginPath();
        for(let y=-8;y<h+10;y+=6){
          const u=x-knotX;
          const divert=21*(u<0?-1:1)*Math.exp(-Math.pow((y-knotY)/85,2)-Math.abs(u)/25);
          const a=x+Math.sin(y*.024+v)*2.4+Math.sin(y*.041)*1.7+divert;
          if(y===-8)ctx.moveTo(a,y);else ctx.lineTo(a,y);
        }
        ctx.stroke();
      }
      for(let i=1;i<=4;i++){
        ctx.fillStyle='rgba(59,22,11,.145)';ctx.beginPath();
        ctx.ellipse(knotX,knotY,i*3.8,i*9.2,.02,0,pi*2);ctx.fill();
      }
      for(let i=0;i<670;i++){
        ctx.fillStyle=i%3?'rgba(59,21,3,.18)':'rgba(254,231,165,.22)';
        ctx.fillRect(rand()*w,rand()*h,.75+rand(),1+rand()*11);
      }
      const wash=ctx.createLinearGradient(0,0,0,h);
      wash.addColorStop(0,'#31140e36');wash.addColorStop(.12,'#31140e00');
      wash.addColorStop(.8,'#31140e00');wash.addColorStop(1,'#2c0e0a4d');
      ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
    });
  }
  const honey=plank('Honey oak',0xcd8040,167),aged=plank('Nut brown oak',0x9e562b,523),
    oak=plank('Warm oiled oak',0xbc7138,356),light=plank('Quarter sawn oak',0xd58f4c,-144),
    frameOak=plank('Hard oak rails',0x9d522a,848);
  function ring(mat,x,y,z,r,t,n=20){
    piece(new THREE.TorusGeometry(r,t,6,n),mat,x,y,z);
  }
  function bolt(x,y,z,s=1,r=.014,mat=brass){
    disk(iron,x,y,z,r*1.38,.007,10);
    disk(mat,x,y,z+.006*s,r,.011,6);
  }
  function band(m,x,z,y,w,d,h,b=.003){
    block(m,x,y,z,w,h,d,b);
  }
  function turned(mat,x,y,z,profile,n=14){
    piece(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),mat,x,y,z);
  }
  // Socket feet, capped standards and the two keepers are fixed.
  const pivotX=-.641,pivotZ=.126;
  for(let s of [-1,1]){
    const x=.721*s;
    block(green,x,1.101,0,.162,2.097,.184,.013);
    for(let q of [-1,1]){
      block(low,x,1.033,.092*q,.105,1.698,.011,.004);
      block(high,x,1.06,.098*q,.081,1.681,.011,.004);
      block(low,x,1.154,.103*q,.027,1.528,.007,.002);
    }
    block(low,x+s*.079,1.08,0,.012,1.793,.116,.003);
    block(high,x+s*.085,1.081,0,.012,1.756,.083,.004);
    band(shoes,x,0,.022,.235,.282,.044,.008);
    band(steel,x,0,.055,.209,.25,.027);
    band(iron,x,0,.153,.185,.206,.184,.009);
    band(steel,x,0,.231,.199,.227,.042,.006);
    band(brass,x,0,.258,.189,.215,.019);
    for(let q of [-1,1]) {
      bolt(x,.143,q*.104,q,.016,tin);
      for(let a of [-1,1])bar(steel,[x+a*.088,.044,q*.114],[x+a*.088,.059,q*.114],.014,6);
    }
    band(low,x,0,1.977,.186,.211,.063,.006);
    band(brass,x,0,2.012,.192,.222,.019);
    band(high,x,0,2.071,.189,.214,.109,.009);
    band(iron,x,0,2.148,.209,.235,.062,.008);
    band(brass,x,0,2.187,.18,.207,.023);
    turned(green,x,2.198,0,[[.094,0],[.089,.023],[.061,.04],[.052,.073],[.071,.088]],14);
    turned(gold,x,2.28,0,[[.053,0],[.073,.008],[.074,.023],[.049,.033]],14);
    piece(new THREE.SphereGeometry(.071,16,9).scale(1,1.13,1),brass,x,2.368,0);
    bolt(x,2.071,.111,1,.019,gold);
    bolt(x,2.071,-.111,-1,.019,brass);
  }
  const axes=[.219,1.028,1.315,1.948];
  for(const y of axes){
    block(iron,-.721,y,.108,.142,.134,.022,.004);
    block(steel,-.668,y,.119,.079,.087,.022,.003);
    bar(iron,[pivotX,y-.083,pivotZ],[pivotX,y+.083,pivotZ],.029,12);
    for(let q of [-1,1]){
      bar(brass,[pivotX,y+q*.064,pivotZ],[pivotX,y+q*.078,pivotZ],.032,12);
      bolt(-.751,y+.039*q,.125,1,.011,tin);
    }
  }
  function keeper(y){
    block(iron,.708,y,.107,.094,.124,.026,.004);
    for(const s of [-1,1]) {
      block(steel,.693,y+s*.029,.137,.064,.016,.058,.004);
      bolt(.737,y+.041*s,.125,1,.009,tin);
    }
    block(iron,.693,y,.17,.064,.069,.014,.003);
    block(brass,.692,y,.178,.015,.063,.006,.002);
  }
  keeper(1.022);keeper(1.431);
  function leaf(name,fn){
    const g=new THREE.Group();g.name=name;root.add(g);
    g.position.set(pivotX,0,pivotZ);group=g;
    local(-pivotX,0,-pivotZ,0,fn);
    group=root;
  }
  function catchBolt(y,id){
    // Sliding brass rod in two collars. The thumb lever moves with it.
    block(iron,.44,y,.086,.321,.118,.02,.006);
    block(steel,.442,y,.099,.279,.089,.012,.005);
    for(let i of [-1,1]){
      for(let j of [-1,1])bolt(.44+i*.137,y+j*.041,.101,1,.008,tin);
    }
    for(const x of [.335,.555]){
      block(iron,x,y,.133,.041,.079,.063,.008);
      bar(brass,[x-.025,y,.14],[x+.025,y,.14],.025,10);
    }
    const slide=new THREE.Group();slide.name=id;
    group.add(slide);
    const apart=group;group=slide;
    bar(brass,[.307,y,.14],[.716,y,.14],.015,12);
    bar(gold,[.706,y,.14],[.724,y,.14],.016,12,.01);
    bar(iron,[.488,y,.14],[.488,y,.185],.013);
    bar(brass,[.488,y,.185],[.488,y-.076,.185],.013,10,.018);
    piece(new THREE.SphereGeometry(.022,10,6),gold,.488,y-.081,.185);
    group=apart;
  }
  function hinge(y,xEnd){
    const neck=xEnd<-.4?-.522:-.455;
    const pts=[[-.64,y-.037],[-.535,y-.051],[neck,y-.036],[xEnd-.057,y-.019],
      [xEnd-.028,y-.03],[xEnd+.014,y],[xEnd-.028,y+.03],[xEnd-.057,y+.019],
      [neck,y+.036],[-.535,y+.051],[-.64,y+.037]];
    cut(iron,pts,.079,.023,.003);
    block(steel,-.604,y,.106,.079,.091,.037,.006);
    bar(steel,[pivotX,y-.046,pivotZ],[pivotX,y+.046,pivotZ],.034,12);
    const rivets=xEnd<-.4?[-.55,xEnd-.031]:[-.549,-.421,xEnd-.037];
    for(const x of rivets)bolt(x,y,.105,1,.012,tin);
  }
  leaf('Oak lower gate',()=>{
    block(inside,0,.603,0,1.081,.906,.034);
    const boards=[honey,oak,light,oak,honey,aged,honey,oak,light];
    for(let j=0;j<boards.length;j++){
      const x=(j-4)*.111;
      block(boards[j],x,.617,0,.1095,.812,.056,.005);
      for(let s of [-1,1]){
        for(let y of [.319,.921])disk(shoes,x,y,.029*s,.005,.007,7);
      }
    }
    for(let s of [-1,1]){
      block(frameOak,s*.559,.619,0,.133,1.124,.146,.008);
      for(let t of [-1,1]){
        block(russet,s*.492,.619,t*.054,.018,.765,.036,.005);
        for(let y of [.318,.913])bolt(s*.558,y,t*.074,t,.013,steel);
      }
      // Vertical grain in the stile. Cross rails are cut from the same stock.
      block(frameOak,0,.621+s*.452,0,.195,1.012,.145,.008,pi/2);
      for(let j of [-1,1])block(honey,0,.621+s*.351,j*.05,.027,1.003,.044,.005,pi/2);
    }
    block(green,0,.098,0,1.248,.096,.156,.007);
    block(iron,0,.065,0,1.251,.034,.164,.005);
    block(iron,0,1.156,0,1.248,.054,.158,.006);
    block(high,0,1.19,0,1.256,.031,.168,.006);
    block(brass,0,1.134,.078,1.231,.012,.013,.003);
    // Compression brace bears directly against the hinge-side bottom rail.
    const angle=-Math.atan2(.891,.657);
    block(oak,0,.621,.054,.119,1.117,.053,.006,angle);
    for(let j of [-1,1]){
      bolt(j*.404,.621+j*.297,.084,1,.014,tin);
      for(let s of [-1,1]){
        if(j===1)for(let i=-3;i<=3;i+=2)bolt(i*.188,.1,.079*s,s,.011,brass);
        bolt(j*.517,1.152,s*.082,s,.01,brass);
      }
    }
    // Rolled corner plates and the rear ends of the carriage bolts.
    for(let y of [.214,1.024]){
      for(let x of [-.542,.542]){
        block(iron,x,y,-.077,.12,.128,.016,.004);
        bolt(x,y,-.087,-1,.017,steel);
      }
      for(let x of [-.36,.36])bolt(x,y,-.075,-1,.012,steel);
    }
    cut(iron,[[.493,.149],[.615,.149],[.615,.343],[.583,.343],[.55,.231],[.493,.196]],.074,.015,.002);
    bolt(.591,.277,.089,1,.012,tin);
    hinge(.219,-.175);hinge(1.028,-.236);catchBolt(1.022,'Lower slide bolt');
    // A reused shoe is fastened through its original nail holes.
    local(-.24,.752,0,0,()=>{
      const outline=[[-.099,.112],[-.118,.037]];
      for(let i=0;i<=18;i++){
        let a=pi+i*pi/18;outline.push([.121*Math.cos(a),.119*Math.sin(a)]);
      }
      outline.push([.118,.037],[.099,.112],[.066,.104],[.083,.034]);
      for(let i=18;i>=0;i--){
        let a=pi+i*pi/18;outline.push([.084*Math.cos(a),.078*Math.sin(a)]);
      }
      outline.push([-.083,.034],[-.066,.104]);
      cut(brass,outline,.03,.024,.004);
      for(let s of [-1,1]){
        block(gold,s*.083,.098,.049,.036,.026,.017,.004,s*.23);
        for(let [x,y] of [[.096,.053],[.101,-.009],[.083,-.057],[.042,-.089]]){
          disk(iron,x*s,y,.056,.009,.009,8);
          disk(tin,x*s,y,.061,.005,.006,6);
        }
      }
    });
  });

  leaf('Curved upper grille',()=>{
    block(green,0,1.289,0,1.241,.112,.151,.008);
    block(low,0,1.251,0,1.244,.037,.157,.003);
    block(high,0,1.339,0,1.169,.026,.121,.005);
    block(iron,0,1.431,0,1.162,.046,.085,.004);
    for(const s of [-1,1]){
      block(green,s*.575,1.671,0,.099,.839,.148,.009);
      block(high,s*.576,1.708,.075,.055,.706,.018,.006);
      block(low,s*.576,1.7,-.071,.047,.679,.016,.004);
      block(iron,s*.573,2.074,0,.112,.076,.16,.008);
      for(let y of [1.375,1.991]){
        block(brass,s*.575,y,0,.104,.026,.156,.004);
      }
      for(let y of [1.442,1.917])bolt(s*.572,y,-.079,-1,.013,steel);
      for(let y of [1.514,1.931])bolt(s*.576,y,.085,1,.01,brass);
    }
    const line=x=>1.812+.268*Math.pow(x/.573,2);
    for(let j=-5;j<=5;j++){
      const x=j*.096,top=line(x)-.035;
      bar(iron,[x,1.44,0],[x,top+.021,0],.0145,10);
      for(const y of [1.465,top-.039]){
        bar(steel,[x,y-.008,0],[x,y+.009,0],.019,10);
        bar(brass,[x,y-.003,0],[x,y+.013,0],.022,10);
      }
      ring(steel,x,1.378,0,.031,.007,14);
      if(j%2===0)bolt(x,1.429,.044,1,.009,brass);
    }
    // Built-up bowed rail with a rounded brass handhold along the crest.
    const rail=(m,a,b,depth)=>{
      const p=[];
      for(let i=0;i<=24;i++){const x=(i-12)*.048;p.push([x,line(x)+b]);}
      for(let i=24;i>=0;i--){const x=(i-12)*.048;p.push([x,line(x)+a]);}
      cut(m,p,-depth/2,depth,.003);
    };
    rail(green,-.036,.031,.116);
    rail(high,-.039,-.017,.126);
    const arch=Array.from({length:13},(_,i)=>{const x=(i-6)*.096;return [x,line(x)+.035,0];});
    sweep(brass,arch,.023,30,10);
    for(let i of [-1,1]){
      block(green,.575*i,2.111,0,.102,.05,.139,.009);
      bolt(.575*i,2.084,.082,1,.013,brass);
    }
    hinge(1.315,-.276);hinge(1.948,-.449);catchBolt(1.431,'Upper slide bolt');
    block(steel,.437,1.429,.051,.266,.072,.059,.006);
  });
  return finish();
}

// Both shoot bolts withdraw into their guides before the leaves swing
// toward the aisle. Absolute transforms make repeated calls reversible.
export function setState(root,active){
  for(const name of ['Lower slide bolt','Upper slide bolt']){
    root.getObjectByName(name).position.x=active?-.108:0;
  }
  root.getObjectByName('Oak lower gate').rotation.y=active?-1.417:0;
  root.getObjectByName('Curved upper grille').rotation.y=active?-1.531:0;
}
