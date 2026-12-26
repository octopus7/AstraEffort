import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(s,k=1)=>new THREE.Color(s).multiplyScalar(k);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const PI=Math.PI, TAU=2*PI;
function randomStream(seed){
  return (lo=0,hi=1)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return lo+(hi-lo)*seed/4294967296;
  };
}

// Batch the hand-painted triangles by surface finish.
function surface(root,name,roughness=.85,metalness=0,double=false){
  const xyz=[],rgb=[],uv=[],norm=[];
  function tri(a,b,c,ca,cb=ca,cc=ca,na,nb,nc){
    const n=V(0,0,0).subVectors(b,a).cross(V(0,0,0).subVectors(c,a));
    if(n.lengthSq()<1e-19) return;
    n.normalize();
    const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
    function add(p,col,N){
      xyz.push(p.x,p.y,p.z); rgb.push(col.r,col.g,col.b);
      norm.push(N.x,N.y,N.z);
      if(y>x&&y>z) uv.push(p.x,-p.z);
      else if(x>z) uv.push(-p.z,p.y);
      else uv.push(p.x,p.y);
    }
    add(a,ca,na||n); add(b,cb,nb||n); add(c,cc,nc||n);
  }
  function quad(a,b,c,d,c1,c2=c1,c3=c1,c4=c1){
    tri(a,b,c,c1,c2,c3);tri(a,c,d,c1,c3,c4);
  }
  function finish(){
    if(!xyz.length)return;
    const geo=new THREE.BufferGeometry();
    for(const [key,list,n] of [['position',xyz,3],['color',rgb,3],['normal',norm,3],['uv',uv,2]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(list,n));
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;
    root.add(mesh);
  }
  return {tri,quad,finish};
}

// Extrude a counterclockwise XY contour with a clipped arris on both faces.
function ashlar(batch,contour,z,d,bevel,tint,weather=true){
  const n=contour.length;
  const inner=contour.map(([x,y],i)=>{
    const a=contour[(i+n-1)%n],b=contour[(i+1)%n];
    const e=new THREE.Vector2(a[1]-y,x-a[0]).normalize();
    const f=new THREE.Vector2(y-b[1],b[0]-x).normalize();
    const m=bevel/Math.max(.57,1+e.dot(f));
    return [x+m*(e.x+f.x),y+m*(e.y+f.y)];
  });
  const tris=THREE.ShapeUtils.triangulateShape(inner.map(([x,y])=>new THREE.Vector2(x,y)),[]);
  const ys=contour.map(p=>p[1]), ymin=Math.min(...ys), yr=Math.max(...ys)-ymin;
  const shades=contour.map(([x,y])=>tint.clone().multiplyScalar(weather?.80+.24*(y-ymin)/yr+.032*Math.sin(47*x+38*y):1));
  let prev,prevC;
  for(const [pts,depth,lum] of [[inner,-d/2,1],[contour,-d/2+bevel,.96],[contour,d/2-bevel,.96],[inner,d/2,1]]){
    const ring=pts.map(([x,y])=>V(x,y,z+depth));
    const colors=shades.map(c=>C(c,lum));
    if(prev){
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        batch.quad(prev[i],prev[j],ring[j],ring[i],prevC[i],prevC[j],colors[j],colors[i]);
      }
    }
    if(pts===inner)for(const [a,b,c] of tris){
      if(depth>0)batch.tri(ring[a],ring[b],ring[c],colors[a],colors[b],colors[c]);
      else batch.tri(ring[a],ring[c],ring[b],colors[a],colors[c],colors[b]);
    }
    prev=ring;prevC=colors;
  }
}

const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
function frame(batch,o,i,j){
  const k=i.clone().cross(j).normalize();
  const at=p=>o.clone().addScaledVector(i,p.x).addScaledVector(j,p.y).addScaledVector(k,p.z);
  return {
    at,
    tri:(a,b,c,...cs)=>batch.tri(at(a),at(b),at(c),...cs),
    quad:(a,b,c,d,...cs)=>batch.quad(at(a),at(b),at(c),at(d),...cs)
  };
}
function clipped(w,h,k){
  const a=w/2,b=h/2;
  return [[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];
}
// Wood follows the long local axis. Narrow tapered strokes split and
// dogleg gently past the heart of each knot.
function woodshop(wood,grain,rnd){
  return function board(o,i,j,w,h,d,tone,bev=.006,lines=6,knot=false,extra){
    const box=frame(wood,o,i,j),ink=frame(grain,o,i,j);
    ashlar(box,extra||clipped(w,h,bev*1.54),0,d,bev,tone);
    if(lines===0)return;
    for(const f of [1,-1]){
      const center=rnd(-.291,.27)*w,y0=rnd(-.171,.172)*h;
      const z=f*(d/2+.00032);
      const full=knot&&f===1;
      const scale=Math.min(w*.08,h*.246);
      for(let n=0;n<lines;n++){
        const l=rnd(-w*.491,w*.29),r=Math.min(w*.476,l+w*rnd(.109,.678));
        const y=rnd(-.397,.397)*h,thick=rnd(.006,.045)*h;
        if(Math.abs(y-y0)<scale*.34&&full)continue;
        const c=C(tone,rnd()<.734?rnd(.51,.79):rnd(1.125,1.342));
        let old,top;
        for(let s=0;s<=6;s++){
          const t=s/6,x=l+(r-l)*t;
          const offset=full?Math.exp(-((x-center)**2)/(scale*scale*2.2))*Math.sign(y-y0)*Math.max(0,scale*.83-Math.abs(y-y0)):0;
          const py=y+offset+Math.sin(t*5.3+2*n)*.0091*h+rnd(-.008,.008)*h;
          const point=V(x,py,z),next=V(x,py+thick*Math.sin(PI*t)*rnd(.77,1.2),z);
          if(s)ink.quad(old,point,next,top,c);
          old=point;top=next;
        }
      }
      if(full){
        const loop=(a,t)=>V(center+scale*t*(Math.cos(a)+.091*Math.sin(3*a)),y0+scale*.408*t*Math.sin(a),z+.0001/t);
        for(let n=0;n<13;n++){
          const a=TAU*n/13,b=TAU*(n+1)/13;
          ink.tri(V(center,y0,z+.00047),loop(a,.47),loop(b,.47),C(tone,.318));
          ink.quad(loop(a,.802),loop(b,.802),loop(b,1),loop(a,1),C(tone,.5));
          if(n<6)ink.quad(loop(a,1.017),loop(b,1.017),loop(b,1.21),loop(a,1.21),C(tone,1.218));
        }
      }
    }
  };
}
// Revolved profiles measure from the base along an arbitrary unit axis.
function turn(batch,o,axis,profile,col,n=12,caps=true){
  const ref=Math.abs(axis.y)>.945?X:Y;
  const u=axis.clone().cross(ref).normalize(),v=axis.clone().cross(u).normalize();
  let prev,prevColor;
  for(const [z,r,color=col] of profile){
    const row=[];
    for(let i=0;i<n;i++){
      const a=TAU*i/n;
      row.push(o.clone().addScaledVector(axis,z).addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a)));
    }
    if(prev)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      batch.quad(prev[i],prev[j],row[j],row[i],prevColor,prevColor,color,color);
    }
    if(caps&&!prev)for(let i=2;i<n;i++)batch.tri(row[0],row[i],row[i-1],color);
    prev=row;prevColor=color;
  }
  if(caps)for(let i=2;i<n;i++)batch.tri(prev[0],prev[i-1],prev[i],prevColor);
}

function tendril(surface,points,base,tip,color,steps=10,sides=6){
  const curve=new THREE.CatmullRomCurve3(points);
  const frame=curve.computeFrenetFrames(steps,false);
  let prev;
  for(let i=0;i<=steps;i++){
    const t=i/steps,p=curve.getPointAt(t),r=base+(tip-base)*t, ring=[];
    for(let j=0;j<sides;j++){
      const a=TAU*j/sides;
      ring.push(p.clone().addScaledVector(frame.normals[i],r*Math.cos(a)).addScaledVector(frame.binormals[i],r*Math.sin(a)));
    }
    if(i){
      for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        surface.quad(prev[j],prev[k],ring[k],ring[j],color);
      }
    }
    prev=ring;
  }
  for(let i=2;i<sides;i++)surface.tri(prev[0],prev[i-1],prev[i],color);
  return curve;
}

export const view=[.51,.693,1];
export function createProp(){
  const root=new THREE.Group();
  root.name='생선 손질대';
  const rnd=randomStream(368222);
  const choice=arr=>arr[Math.floor(rnd(0,arr.length))];
  const timber=surface(root,'Planed oak and worn sea-green paint',.78);
  const marks=surface(root,'Grain, checks and butcher’s cut marks',.85,0,true);
  const metal=surface(root,'Blacked iron and peened brass',.415,.681);
  const bright=surface(root,'Water-polished steel',.27,.61,true);
  const cloth=surface(root,'Striped flax hand towel',.99,0,true);
  const skin=surface(root,'Glazed, blue-green fish skin',.236,.125,true);
  const details=surface(root,'Striped fins, enamel and iridescent scales',.325,.12,true);
  const board=woodshop(timber,marks,rnd);
  const iron=C(0x41424b),brass=C(0xd39349),dark=C(0x584038);
  const oak=()=>C(choice([0x985635,0xb87545,0x975734,0xab6239,0xa26540]));
  const aqua=()=>C(choice([0x317071,0x337877,0x337774,0x2d6264]));
  const back=V(0,0,-1),left=V(-1,0,0),floor=.89;
  function tack(o,axis,r=.015,color=brass){
    turn(metal,o,axis,[[-.002,r],[.004,r],[.008,r*.651]],color,8);
  }
  // Through-tenons on the front and rear stretchers, wedged legs, iron
  // ferrules at the wet end grain and a shallow slatted draining shelf.
  for(const sign of [1,-1]){
    const x=.659*sign,z=.289*sign;
    for(const dz of [.289,-.289]){
      board(V(x,.41,dz),Y,left,.82,.118,.119,oak(),.009,7,true);
      board(V(x,.083,dz),X,Y,.122,.065,.126,iron,.004,0);
      tack(V(x,.079,dz+Math.sign(dz)*.063),V(0,0,Math.sign(dz)),.011,iron);
      const tilt=sign*.699,up=V(tilt,Math.sqrt(1-tilt*tilt),0);
      board(V(x*.773,.63,dz),V(-up.x,up.y,0),V(-up.y,-up.x,0),.353,.078,.075,oak(),.006,4);
    }
    board(V(0,.754,z),X,Y,1.325,.142,.097,aqua(),.007,9,true);
    board(V(0,.195,z),X,Y,1.36,.089,.084,aqua(),.005,6,true);
    board(V(x,.754,0),back,Y,.538,.142,.09,aqua(),.006,5,true);
    board(V(x,.191,0),back,Y,.542,.092,.088,aqua(),.005,6);
    for(const side of [-1,1]){
      for(const y of [.203,.754]){
        board(V(side*.731,y,z),back,Y,.079,.058,.052,oak(),.004,2);
        tack(V(side*.758,y,z),V(side,0,0),.012,iron);
        const p=V(side*.661,y,z+.059*sign);
        turn(metal,p,V(0,0,sign),[[0,.022],[.004,.023],[.005,.021]],iron,10);
        tack(p.clone().add(V(0,0,.005*sign)),V(0,0,sign),.013);
      }
    }
  }
  for(let k=0;k<5;k++)
    board(V(.0,.252,(k-2)*.118),X,back,1.29,.107,.036,oak(),.0045,3,k===3);
  for(let k=0;k<4;k++){
    const z=(k-1.5)*.199,w=1.586+rnd(-.009,.018);
    board(V(0,.855,z),X,back,w,.197,.07,C([0xad6c3b,0xbf7e4b,0xb47441,0xb77a4a][k]),.006,8,true);
    for(const side of [-1,1]){
      if(side>0||k===0)tack(V(.667*side,.887,z+.029),Y,.011,iron);
    }
  }
  board(V(0,.817,-.317),X,Y,1.44,.054,.102,dark,.005,4);
  // Front edge rubbed to a honey color where hands and tools pass.
  for(let i=0;i<15;i++){
    const x=rnd(-.753,.531),y=rnd(.833,.877);
    const a=V(x,y,.39742),b=V(x+rnd(.087,.193),y+.002,.39742);
    marks.tri(a,mix(a,b,.68).add(V(0,rnd(.001,.004),0)),b,C(0x824d2d));
  }
  // Knife-scarred maple slab, recessed transverse dowels on both sides.
  const level=.953;
  board(V(.119,.921,.046),X,back,1.105,.494,.064,C(0xd99758),.011,9,false);
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const axis=V(s,0,0);
    turn(timber,V(.119+s*.552,.921,(i-1)*.125+.046),axis,[[-.003,.011],[.002,.011]],C(0x985735),10);
  }
  for(let i=0;i<27;i++){
    const x=rnd(-.307,.561),z=rnd(-.14,.186),dx=rnd(-.08,.054);
    const a=V(x,level+.00072,z),b=V(x+dx,a.y,z+rnd(.052,.127));
    const m=mix(a,b,.489);
    marks.tri(a,m.clone().add(V(.002,0,0)),b,C(0x995d31));
    marks.tri(a,m.clone().add(V(-.002,0,0)),b,C(0xf5c88d));
  }
  // A pale linen towel rolled over the edge, with woven checks and fringe.
  {
    const knots=[[-.231,.895],[.009,.895],[.157,.896],[.318,.9],[.384,.902],[.407,.892],[.417,.859],[.419,.805],[.416,.755],[.413,.696],[.414,.683],[.416,.672],[.412,.641],[.411,.631],[.409,.601],[.404,.584]];
    const stripes=[0,.055,.081,.107,.139,.202,.315,.402,.51,.633,.708,.808,.873,.908,.937,.968,1];
    const navy=C(0x235370),blue=C(0x3a8698),flax=C(0xffe1aa);
    let prev;
    for(let j=0;j<knots.length;j++){
      const [z,y]=knots[j],v=j/(knots.length-1);
      const row=stripes.map(u=>{
        const wrinkle=.012*Math.sin(u*PI*5.5+v*1.291)+.007*Math.sin(u*PI*9+v);
        return V(-.751+.259*u+.018*v+.009*Math.sin(PI*v*2),y+(j<6?.001+wrinkle*(j===0?.26:.36):wrinkle*v),z+(j>=5?wrinkle*1.134:.007*Math.sin(8*u)));
      });
      if(prev)for(let k=1;k<row.length;k++){
        const stripe=[2,4,13,15].includes(k),hem=[10,11,13].includes(j);
        const c=stripe&&hem?navy:stripe||hem?blue:flax;
        const shade=t=>C(c,1+.129*Math.cos(16*t+v)-.114*v);
        cloth.quad(prev[k-1],prev[k],row[k],row[k-1],shade(stripes[k-1]),shade(stripes[k]),shade(stripes[k]),shade(stripes[k-1]));
      }
      prev=row;
    }
    for(let i=0;i<prev.length-1;i++){
      const p=prev[i],q=prev[i+1],u=mix(p,q,.33),down=V(.001,-rnd(.012,.031),.002);
      cloth.quad(p,u,u.clone().add(down),p.clone().add(down),C(flax,.84));
    }
  }
  // Galvanized hoop bucket resting on the lower tray.
  {
    const origin=V(.106,.269,.087);
    const at=(a,r,h)=>origin.clone().add(V(Math.cos(a)*r,h,Math.sin(a)*r));
    for(let i=0;i<14;i++){
      const a=TAU*i/14+.004,b=TAU*(i+1)/14-.004;
      const top=.293+rnd(-.005,.005),c=oak();
      const plank=[[.129,.005],[.138,.001],[.166,top-.003],[.16,top+.002],[.148,top],[.12,.024]];
      const l=plank.map(([r,h])=>at(a,r,h)),r=plank.map(([r,h])=>at(b,r,h));
      for(let j=1;j<l.length;j++)timber.quad(l[j-1],l[j],r[j],r[j-1],c,c,c,C(c,.82));
      timber.quad(l[1],l[2],l[4],l[5],C(c,.448));
      timber.quad(r[1],r[5],r[4],r[2],C(c,.448));
    }
    turn(timber,origin,Y,[[.007,.13],[.035,.13]],dark,14);
    for(const h of [.038,.221]){
      const r=.143+h*.10;
      turn(metal,origin,Y,[[h,r-.004],[h+.003,r],[h+.033,r+.002],[h+.037,r-.004]],iron,14,false);
      for(const a of [.27,1.47,2.98,4.53])tack(at(a,r,h+.017),V(Math.cos(a),0,Math.sin(a)),.009);
    }
    const wire=[];
    for(let i=0;i<=10;i++)wire.push(origin.clone().add(V(.171*Math.cos(PI*i/10),.235+.126*Math.sin(PI*i/10),-.143*Math.sin(PI*i/10))));
    tendril(metal,wire,.006,.006,iron,15,6);
    for(const s of [-1,1])tack(origin.clone().add(V(s*.169,.238,0)),V(s,0,0),.016,brass);
    turn(bright,origin,Y,[[.168,.14],[.17,.14]],C(0x2e6573),19);
  }

  // A single freshly landed char. The silhouette, lateral color band and
  // offset crescent marks are built on the same longitudinal sections.
  {
    const origin=V(.067,level,.061);
    const angle=.069;
    const along=V(Math.cos(angle),0,Math.sin(angle)),across=V(along.z,0,-along.x);
    const loc=(x,y,z)=>origin.clone().addScaledVector(along,x).addScaledVector(Y,y).addScaledVector(across,z);
    const desc=[
      [-.264,.012,.019,-.027],[-.223,.018,.024,-.026],[-.18,.032,.048,-.026],
      [-.121,.047,.079,-.019],[-.04,.061,.104,-.01],[.042,.067,.11,-.002],
      [.108,.064,.106,.003],[.16,.058,.093,.006],[.212,.048,.083,.006],
      [.259,.036,.064,.003],[.301,.024,.039,.002],[.323,.01,.02,-.002],[.33,.003,.006,0]
    ];
    function section(x){
      const j=Math.max(1,desc.findIndex(row=>row[0]>=x));
      const a=desc[j-1],b=desc[j],t=(x-a[0])/(b[0]-a[0]);
      return a.map((p,k)=>p+(b[k]-p)*t);
    }
    function on(x,a,h=0){
      const [_,r,w,d]=section(x);
      return loc(x,r+.0017+(r+h)*Math.sin(a),d-(w+h)*Math.cos(a));
    }
    const hues=[0x0c3849,0x0d4761,0x0c5576,0x0e6a84,0x13868f,0x269c9f,0x73b6ae,0xe38873,0xd6b890,0xddd1ad,0xcabc9d,0xcbbb99,0xcfbe9e];
    let prev,prevC;
    for(const [x] of desc){
      let row=[],cols=[];
      for(let i=0;i<24;i++){
        row.push(on(x,TAU*i/24));
        const h=hues[Math.min(i,24-i)];
        cols.push(C(h,(x>.166?.80:.897)*(.982+.061*Math.sin(52*x+i))));
      }
      if(!prev)for(let j=1;j<row.length-1;j++)skin.tri(row[0],row[j+1],row[j],C(0x22536c));
      if(prev)for(let i=0;i<24;i++){
        const j=(i+1)%24;
        skin.quad(prev[i],prev[j],row[j],row[i],prevC[i],prevC[j],cols[j],cols[i]);
      }
      prev=row;prevC=cols;
    }
    for(let j=1;j<prev.length-1;j++)skin.tri(prev[0],prev[j],prev[j+1],C(0xb9805b));
    for(let i=0;i<5;i++){
      const x0=-.194+i%2*.011;
      for(let j=0;j<15;j++){
        const x=x0+j*.022;
        if(x>.135 || (i===4&&x<-.06))continue;
        const angle=.5+i*.244+rnd(-.029,.029);
        const tone=i<2?C(0x4d999b):C(0xa0cfc5);
        const light=C(tone,rnd(.57,1.016));
        const a=on(x,angle-.139,.0018),b=on(x-.009,angle,.0026),c=on(x,angle+.134,.0017);
        details.quad(a,b,c,on(x-.004,angle,.0026),light);
      }
    }
    for(let i=0;i<10;i++){
      const x=-.173+i*.032;
      const color=C(0x0e5867);
      details.tri(on(x,.294,.002),on(x+.019,.209,.002),on(x+.004,rnd(.56,.922),.002),color);
    }
    function fin(base,points,deep,edge){
      const hub=loc(...base),fan=points.map(p=>loc(...p));
      for(let i=1;i<fan.length;i++){
        const a=fan[i-1],b=fan[i],h=mix(a,b,.53);
        h.y+=.006;
        const color=C(edge,i%2?.93:1.078);
        details.tri(hub,a,h,deep,edge,color);
        details.tri(hub,h,b,deep,color,edge);
        details.tri(hub.clone().add(V(0,.0006,0)),mix(a,b,.87).add(V(0,.002,0)),b,C(deep,.668),C(edge,.714),edge);
      }
    }
    fin([-.222,.015,-.027],[[-.248,.018,-.008],[-.323,.004,.056],[-.397,.003,.086],[-.383,.005,.051],[-.353,.008,.009],[-.329,.013,-.027],[-.367,.018,-.082],[-.389,.012,-.139],[-.338,.004,-.123],[-.259,.014,-.065],[-.229,.022,-.029]],C(0x22536c),C(0x498394));
    fin([-.023,.037,-.096],[[-.152,.013,-.077],[-.117,.006,-.113],[-.139,.011,-.149],[-.101,.022,-.164],[-.077,.028,-.158],[-.04,.036,-.146],[.015,.034,-.087]],C(0x154d67),C(0x428798));
    fin([-.089,.032,.045],[[-.031,.023,.064],[-.074,.013,.111],[-.101,.009,.123],[-.137,.006,.113],[-.147,.006,.082],[-.165,.008,.042]],C(0xc25a36),C(0xee9553));
    fin([.14,.115,.038],[[.141,.115,.027],[.076,.135,.046],[-.011,.119,.085],[.042,.097,.088],[.084,.082,.095],[.104,.072,.093],[.154,.088,.067]],C(0xb14c30),C(0xffb46c));
    // Pearl-rimmed gill cover and eye, burnished gold iris with catchlight.
    const gill=[[.213,.39],[.169,.78],[.151,1.279],[.154,1.746],[.169,2.192],[.214,2.598]];
    for(let i=1;i<gill.length;i++){
      const [x,a]=gill[i-1],[x1,a1]=gill[i];
      details.quad(on(x,a,.002),on(x1,a1,.002),on(x1+.007,a1,.002),on(x+.007,a,.002),C(0x285b60));
      details.quad(on(x+.007,a,.002),on(x1+.007,a1,.002),on(x1+.012,a1,.002),on(x+.012,a,.002),C(0xeedaab));
    }
    const eyeAt=on(.242,1.28,.003),axis=V(.49,.845,.213).normalize();
    turn(details,eyeAt,axis,[[-.006,.022],[.003,.022],[.005,.019]],C(0x184152),17);
    turn(details,eyeAt,axis,[[.005,.018],[.009,.015]],C(0xffb437),17);
    turn(details,eyeAt,axis,[[.009,.011],[.012,.009]],C(0x10272b),14);
    turn(details,eyeAt.clone().add(V(.003,.001,.006)),axis,[[.011,.003],[.014,.003]],C(0xfff4dc),8);
    tendril(details,[on(.256,2.219,.002),on(.282,2.072,.003),on(.309,1.927,.003),on(.329,1.83,.002)],.001,.0027,C(0x703a36),7,5);
    for(let i=0;i<13;i++){
      const p=V(rnd(-.233,.208),level+.001,rnd(.206,.269));
      turn(details,p,Y,[[0,.005],[rnd(.0006,.002),rnd(.004,.009)]],choice([C(0x84bdb7),C(0xbce6cf),C(0xdcd7be)]),6);
    }
  }
  // Cleaver, edge down in the rear of the block. Peened pins hold the
  // two scales of the rosewood grip around a continuous dark tang.
  {
    const a=.327,axis=V(Math.cos(a),Math.sin(a),0),normal=V(-axis.y,axis.x,0);
    const o=V(.273,.927,-.124),steel=frame(bright,o,axis,normal);
    const shape=[[.015,0],[.202,.003],[.234,.021],[.233,.137],[.196,.15],[.017,.15],[-.002,.136],[-.002,.036]];
    ashlar(steel,shape,0,.012,.0039,C(0x9eabb6),false);
    for(const f of [-1,1]){
      const z=f*.0063;
      steel.quad(V(.003,.031,z),V(.221,.031,z),V(.233,.022,z),V(.018,.001,z),C(0xd1dedc),C(0xe5f0e9),C(0xf2ece2),C(0xfff4ea));
      const hole=steel.at(V(.031,.119,z));
      turn(metal,hole,V(0,0,f),[[0,.009],[.001,.008]],iron,11);
      turn(metal,hole,V(0,0,f),[[.001,.005],[.0015,.005]],C(0x282936),11);
    }
    const hand=steel.at(V(.22,.112,0));
    turn(metal,hand,axis,[[0,.023],[.032,.025],[.046,.025],[.052,.022]],brass,10);
    turn(timber,hand,axis,[[.045,.019],[.056,.022],[.089,.021],[.175,.024],[.203,.028],[.214,.023]],C(0x812f24),11);
    turn(metal,hand,axis,[[.197,.0275],[.21,.029],[.219,.024]],brass,12);
    for(const len of [.076,.158])for(const side of [1,-1])tack(hand.clone().addScaledVector(axis,len).add(V(0,0,.018*side)),V(0,0,side),.005,brass);
  }
  for(const s of [timber,marks,metal,bright,cloth,skin,details])s.finish();
  return root;
}
