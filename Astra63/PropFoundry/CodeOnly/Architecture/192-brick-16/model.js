import * as THREE from 'three';

// Free-standing brick gate lodge. Service counter to +Z, staff entrance to +X.
// The 2.8 by 2.36 metre footprint excludes the projecting sill and rainwater goods.
export const view=[.76,.47,1];
export function createProp(){
  const {orient,material,add,faces,box,turned,rod,finish}=workshop();
  const bricks=['#a7543c','#ac5238','#b65e40','#a8513c','#974635','#bb634a'].map((c,i)=>material('Fired clay '+(i+1),c));
  const mortar=material('Warm grey pointing','#988578');
  const stone=material('Honey sandstone','#dabe91');
  const ivory=material('Ivory painted joinery','#f7dfaf',.05,.56);
  const granite=material('Granite foundation','#64615f');
  const green=material('Teal enamel','#255052',.23,.45);
  const edge=material('Worn paint on arrises','#427b77',.23,.48);
  const deep=material('Deep green shadow paint','#183639',.14,.59);
  const roof=material('Verdigris roof pans','#3a706d',.36,.59);
  const cap=material('Raised copper roof seams','#529087',.41,.52);
  const copper=material('Tarnished rainwater fittings','#a96039',.48,.47);
  const brass=material('Spun bell brass','#e3a44a',.64,.32);
  const oak=material('Sawn oak','#a55e31',0,.6);
  const oak2=material('Sunlit varnished oak','#c8813f',.04,.42);
  const dark=material('Brown oak end grain','#633924');
  const black=material('Gunmetal','#2b353a',.49,.38);
  const clay=material('Salt glazed fireclay','#b05834',0,.6);
  const glass=material('Uneven blue window glass','#ffffff',.32,.22);
  glass.vertexColors=true;
  const pi=Math.PI,pair=[-1,1],half=pi/2;
  const zpin=(m,x,y,z,r,l,sides)=>rod(m,[x,y,z-l/2],[x,y,z+l/2],r,sides);
  const ring=(m,x,y,z,r,t,n=20)=>add(m,new THREE.TorusGeometry(r,t,6,n),x,y,z);
  // A band of hazy sky reflected in each handmade pane.
  function pane(x,y,z,w,h){
    const g=new THREE.PlaneGeometry(w,h,9,12).toNonIndexed();
    const P=g.attributes.position,col=[];
    const top=new THREE.Color('#243440'),sky=new THREE.Color('#73939a'),ground=new THREE.Color('#354e59');
    for(let i=0;i<P.count;i++){
      const t=P.getY(i)/h+.5,u=x+P.getX(i);
      const color=(t>.25?sky.clone().lerp(top,(t-.25)/.75):ground.clone().lerp(sky,t*4));
      const streak=(u*.86-t+1.26)%1;
      const glint=Math.exp(-Math.pow((streak-.55)/.093,2));
      color.multiplyScalar(.95+.15*Math.cos(u*6+t*2.21)+.28*glint);
      col.push(...color.toArray());
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    add(glass,g,x,y,z);
  }
  // Splayed front brick edges let the mortar joints catch a shadow at any distance.
  function stretcher(m,x,y,z,w,h){
    const a=w/2,b=h/2,p=[],v=.004;
    const ring=(x,y,z)=>[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
    const outer=ring(a,b,-.003),inner=ring(a-v,b-v,.005);
    const quad=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
    quad(...inner);
    for(let i=0;i<4;i++)quad(outer[i],outer[(i+1)%4],inner[(i+1)%4],inner[i]);
    faces(m,p,x,y,z);
  }
  function masonry(j,span,depth,center,w,door){
    for(let row=0;row<21;row++){
      const y=.24+(row+.5)*.11;
      const hasOpening=door?y<2.35:(y>1 && y<2.37);
      const intervals=hasOpening?[[-span,center-w/2+.02],[center+w/2-.02,span]]:[[-span,span]];
      const pitch=span/(j%2?4:5);
      for(const [a,b] of intervals){
        for(let k=-1;k<11;k++){
          const edge=-span+(k+(row%2)*.5)*pitch;
          const left=Math.max(a,edge),right=Math.min(b,edge+pitch);
          if(right-left<.022)continue;
          const i=(k*17+31*row+j*13+3*k*row+Math.floor(row/2)+60)%bricks.length;
          stretcher(bricks[i],(left+right)/2,y,depth,right-left-.007,.102);
        }
      }
    }
  }
  function windowSash(x,z,w,cols,service){
    box(stone,x,1.006,z+.041,w+.19,.117,.201,.012);
    box(black,x,1.672,z+.021,w,1.31,.061,.01);
    const dz=z+.092;
    for(const f of pair)box(green,x+f*(w/2-.041),1.68,dz,.099,1.35,.125,.009);
    for(const y of [1.072,2.02,2.302])box(green,x,y,dz,w,.078,.126,.007);
    const dx=(w-.162)/cols;
    for(let n=0;n<cols;n++){
      const u=x+(n-(cols-1)/2)*dx;
      pane(u,2.16,z+.068,dx-.015,.207);
      if(service&&n===1){
        pane(u,1.705,z+.071,dx,.584);
        pane(u,1.25,z+.074,dx,.318);
        for(const h of [1.117,1.421])box(edge,u,h,dz+.055,dx,.049,.053,.004);
        box(brass,u,1.392,dz+.105,.171,.032,.065,.006);
      }else{
        pane(u,1.546,z+.068,dx-.009,.88);
        box(edge,u,1.575,dz,dx,.032,.07,.004);
      }
      if(n===cols-1) continue;
      box(green,u+dx/2,1.68,dz,.055,1.25,.098,.005);
      box(edge,u+dx/2,1.68,dz+.053,.024,1.25,.019,.003);
    }
    box(stone,x,2.412,z+.045,w+.232,.157,.169,.013);
    box(ivory,x,2.483,z+.059,w+.288,.056,.196,.007);
    for(const s of pair)box(ivory,x+s*(w/2+.005),2.395,z+.133,.136,.128,.038,.007);
    if(!service)return;
    // Cantilever counter, with iron shelf brackets and a grooved oak lip.
    for(const s of pair){
      box(deep,.801*s,.787,z+.047,.074,.338,.074,.008);
      box(green,.801*s,.804,z+.212,.072,.425,.067,.007,.84);
      box(green,.801*s,.945,z+.208,.09,.064,.41,.008);
      for(const y of [.657,.899])zpin(brass,.801*s,y,z+.09,.017,.02);
    }
    box(oak,x,.999,z+.247,w+.2,.076,.421,.01);
    box(oak2,x,1.04,z+.248,w+.22,.029,.425,.007);
    box(brass,x,.994,z+.462,w+.173,.017,.015,.003);
  }
  function staffDoor(x,z,w){
    box(deep,x,1.232,z+.029,w+.027,2.226,.092,.012);
    box(dark,x,1.229,z+.072,w-.126,2.127,.048,.006);
    for(const s of pair){
      box(green,x+s*(w/2-.034),1.25,z+.092,.11,2.236,.131,.012);
      box(edge,x+s*(w/2-.064),1.26,z+.154,.046,2.19,.027,.004);
      box(oak,x+s*.386,1.214,z+.102,.09,2.055,.052,.008);
      box(oak,x+s*.159,.703,z+.103,.248,.791,.052,.01);
      box(oak2,x+s*.159,.703,z+.132,.201,.715,.035,.009);
      box(oak,x+s*.159,.703,z+.152,.158,.666,.019,.006);
      pane(x+.166*s,1.718,z+.099,.326,.957);
    }
    box(oak,x,.673,z+.112,.065,.921,.058,.007);
    for(const y of [.247,1.16,2.191])box(oak,x,y,z+.105,.842,.123,.063,.009);
    box(oak2,x,1.71,z+.109,.039,.943,.044,.006);
    box(oak2,x,1.727,z+.11,.699,.041,.051,.006);
    box(green,x,2.296,z+.111,w+.072,.134,.113,.012);
    box(stone,x,2.416,z+.041,w+.23,.153,.168,.01);
    box(ivory,x,2.48,z+.043,w+.276,.043,.198,.006);
    box(ivory,x,2.395,z+.135,.154,.208,.051,.006);
    for(const y of [.39,1.963]){
      box(black,x+.324,y,z+.154,.221,.051,.036,.006);
      rod(black,[x+.441,y-.076,z+.161],[x+.441,y+.076,z+.161],.022);
      zpin(brass,x+.258,y,z+.176,.012,.017);
    }
    box(black,x-.377,1.076,z+.14,.074,.194,.027,.006);
    zpin(brass,x-.377,1.104,z+.188,.023,.083);
    add(brass,new THREE.SphereGeometry(.043,10,7),x-.377,1.104,z+.234);
    zpin(brass,x-.377,1.018,z+.162,.013,.02);
    box(granite,x,.089,z+.109,w+.143,.178,.386,.015);
    box(stone,x,.149,z+.132,w+.168,.048,.395,.008);
  }
  box(mortar,0,1.414,0,2.797,2.348,2.357);
  box(granite,0,.093,0,2.886,.186,2.446,.02);
  box(stone,0,.211,0,2.847,.079,2.406,.009);
  for(let j=0;j<4;j++){
    orient(j*half);
    const z=j%2?1.4:1.18,a=j%2?1.18:1.4;
    const w=[2.01,1.074,1.195,1.706][j],x=[0,.227,.308,.027][j];
    masonry(j,a,z,x,w,j===1);
    if(j===1)staffDoor(x,z,w);
    else windowSash(x,z,w,j===0?3:2,j===0);
    for(const s of pair){
      box(stone,s*(a-.048),1.409,z,.102,2.327,.063,.006);
      for(const h of [.29,.951,2.45])box(ivory,s*(a-.066),h,z+.014,.15,.129,.072,.007);
      // Painted console beneath the hipped eaves.
      box(green,(a-.24)*s,2.528,z+.126,.078,.355,.086,.008,.814);
      box(green,(a-.24)*s,2.47,z+.035,.09,.29,.099,.009);
      box(edge,(a-.24)*s,2.64,z+.159,.103,.059,.301,.006);
    }
  }
  orient(0);

  box(stone,0,2.552,0,2.878,.09,2.437,.012);
  box(deep,0,2.607,0,2.994,.065,2.553,.01);
  box(ivory,0,2.67,0,3.234,.074,2.794,.012);
  box(green,0,2.733,0,3.341,.117,2.901,.01);
  box(copper,0,2.775,0,3.394,.036,2.954,.008);
  // Four rolled roof pans, the short ends tapering to meet a horizontal ridge.
  const low=2.79, rise=.749, run=1.484;
  for(let j=0;j<4;j++){
    orient(j*half);
    const a=run+(j%2?0:.22), z=run+(j%2?.22:0);
    const v=(x,d)=>[x,low+rise*d/run,z-d];
    const A=v(-a,0),B=v(a,0),C=v(a-run,run),D=v(-a+run,run);
    faces(roof,j%2?[...A,...B,...C]:[...A,...B,...C,...A,...C,...D]);
    rod(cap,A,D,.029,8);
    for(let k=-4;k<=4;k++){
      const x=k*.306,depth=Math.min(run,a-Math.abs(x));
      if(depth>0)rod(cap,v(x,0),v(x,depth),.013,6);
    }
    rod(deep,[-a,low,z],[a,low,z],.022,8);
  }
  orient(0);
  rod(cap,[-.259,low+rise,0],[.259,low+rise,0],.036);
  // Single flue and flashings above the watchman's stove.
  const cx=-.827, cz=-.64;
  box(mortar,cx,3.47,cz,.418,.873,.394);
  for(let j=0;j<8;j++) for(const s of pair){
    const t=j%2;
    box(bricks[(j*3+s+2+Math.floor(j/2))%6],cx+(t?.108*s:0),3.113+j*.104,cz+(t?0:.103*s),t?.21:.43,.098,t?.411:.2,.006);
  }
  // Lead apron steps along the pitched surface where the chimney breaks through.
  const pitch=Math.atan(rise/run);
  const flashing=(x,z)=>low+rise*(1+Math.min(x+.22,z)/run)+.034;
  box(deep,cx,flashing(cx,cz-.213),cz-.213,.503,.107,.049,.005);
  box(deep,cx+.222,flashing(cx+.222,cz),cz,.049,.105,.502,.005,-pitch);
  box(deep,cx-.222,flashing(cx-.222,cz),cz,.049,.107,.448,.005);
  box(deep,-.858,flashing(-.858,cz+.213),cz+.213,.468,.105,.049,.005,0,0,pitch);
  box(deep,-.622,flashing(-.622,cz+.213),cz+.213,.085,.107,.049,.005);
  box(stone,cx,3.93,cz,.52,.109,.494,.013);
  box(granite,cx,3.99,cz,.476,.049,.46,.009);
  turned(clay,cx,4.006,cz,[[.145,0],[.15,.046],[.125,.062],[.112,.22],[.14,.227],[.14,.274],[.088,.274],[.081,.048]],16);
  rod(black,[cx,4.119,cz],[cx,4.139,cz],.1,16);
  // Copper downpipe at the far corner, with a swan neck and wall shoes.
  const px=1.483, pz=-.995;
  turned(copper,1.607,2.47,pz,[[.046,0],[.047,.067],[.095,.152],[.098,.209],[.113,.219],[.11,.257]],12);
  rod(copper,[px,2.33,pz],[1.607,2.5,pz],.048);
  rod(copper,[px,.223,pz],[px,2.366,pz],.048);
  rod(copper,[px,.237,pz],[px+.118,.121,pz],.048);
  for(const y of [.25,1.273,2.341]){
    box(black,1.433,y,pz,.084,.072,.161,.009);
    rod(brass,[px,y-.026,pz],[px,y+.026,pz],.056,12);
  }
  // Cast brass timepiece hung from the front fascia.
  box(black,0,2.643,1.466,.136,.197,.18,.008);
  zpin(green,0,2.553,1.552,.284,.111,40);
  zpin(ivory,0,2.553,1.618,.243,.023,40);
  ring(brass,0,2.553,1.621,.247,.022,36);
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    box(black,-.195*Math.sin(a),2.553+.195*Math.cos(a),1.634,.014,i%3?.034:.056,.013,0,0,0,a);
  }
  for(const [a,l] of [[1.012,.124],[-.572,.169]]){
    box(black,-l*.45*Math.sin(a),2.553+l*.45*Math.cos(a),1.643,.02,l*1.19,.018,.003,0,0,a);
  }
  zpin(copper,0,2.553,1.655,.027,.032,12);
  // A rope-operated visitor's bell alongside the sliding wicket.
  box(black,1.161,1.843,1.213,.099,.247,.061,.009);
  rod(black,[1.161,1.911,1.212],[1.161,1.911,1.45],.023);
  rod(black,[1.161,1.781,1.221],[1.161,1.912,1.401],.014);
  turned(brass,1.161,1.662,1.436,[[.12,0],[.123,.019],[.084,.065],[.068,.163],[.061,.183],[.025,.199],[.023,.243]],16);
  rod(dark,[1.161,1.699,1.436],[1.161,1.366,1.436],.009,6);
  add(brass,new THREE.SphereGeometry(.031,10,7),1.161,1.66,1.436);
  ring(brass,1.161,1.318,1.436,.047,.011,14);
  return finish();
}

function workshop(){
  const root=new THREE.Group(), batches=new Map(), V=THREE.Vector3;
  function material(name,color,metalness=0,roughness=.81){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  let side=0;
  function orient(r){side=r;}
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index) g=g.toNonIndexed();
    if(!g.attributes.normal) g.computeVertexNormals();
    if(rx) g.rotateX(rx);
    if(ry) g.rotateY(ry);
    if(rz) g.rotateZ(rz);
    g.translate(x,y,z);
    if(side) g.rotateY(side);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g);
  }
  function faces(m,pts,...transform){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    add(m,g,...transform);
  }
  // Four sloped arrises, with diagonal facets meeting at each corner.
  function box(m,x,y,z,w,h,d,r=0,...angles){
    if(!r) return add(m,new THREE.BoxGeometry(w,h,d),x,y,z,...angles);
    const a=w/2,b=h/2,c=d/2, e=Math.min(r,.9*a,.9*b,.9*c), u=a-e,v=b-e,t=c-e;
    const corners=[[-u,-t],[u,-t],[u,t],[-u,t]];
    const ring=[[-u,-c],[u,-c],[a,-t],[a,t],[u,c],[-u,c],[-a,t],[-a,-t]];
    const layer=(list,Y)=>list.map(([X,Z])=>[X,Y,Z]);
    const p=layer(corners,-b),q=layer(corners,b),l=layer(ring,-v),k=layer(ring,v),pts=[];
    const quad=(a,b,c,d)=>pts.push(...a,...b,...c,...a,...c,...d);
    quad(...p);quad(q[3],q[2],q[1],q[0]);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad(l[i],k[i],k[j],l[j]);
      const s=i>>1,n=(s+1)%4;
      if(i%2===0){quad(p[s],l[i],l[j],p[n]);quad(k[i],q[s],q[n],k[j]);}
      else pts.push(...p[n],...l[i],...l[j],...k[i],...q[n],...k[j]);
    }
    faces(m,pts,x,y,z,...angles);
  }
  function turned(m,x,y,z,profile,sides=12,rx=0,rz=0) {
    add(m,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),sides),x,y,z,rx,0,rz);
  }
  function rod(m,p,q,r,sides=10){
    const a=new V(...p),b=new V(...q),dir=b.clone().sub(a),mid=a.lerp(b,.5);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
    add(m,g,...mid.toArray());
  }
  function finish(){
    for(const [m,parts] of batches){
      const geo=new THREE.BufferGeometry();
      for(const channel of ['position','normal']){
        const array=new Float32Array(parts.reduce((n,g)=>n+g.attributes.position.count*3,0));
        let offset=0;
        for(const g of parts){array.set(g.attributes[channel].array,offset);offset+=g.attributes[channel].array.length;}
        geo.setAttribute(channel,new THREE.BufferAttribute(array,3));
      }
      if(m.vertexColors){
        const colors=[];
        for(const part of parts)colors.push(...part.attributes.color.array);
        geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      }
      const obj=new THREE.Mesh(geo,m);obj.name=m.name;
      root.add(obj);
    }
    return root;
  }
  return {orient,material,add,faces,box,turned,rod,finish};
}
