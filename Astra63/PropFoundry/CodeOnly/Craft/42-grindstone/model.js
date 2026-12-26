import * as THREE from 'three';

// The Embermill. One actual, continuous axle links the two pillow blocks.
export const view = [0.64, 0.415, 1];

const TAU = Math.PI * 2, { sin, cos, sqrt, exp, abs, floor, min, max } = Math;
const xyz = (...v) => new THREE.Vector3(...v);
const clamp = n => min(1, max(0, n));
const mix = (a,b,t) => a+(b-a)*t;
const bell = n => exp(-n*n);

// Two little hand-paint palettes, both periodic. Long split pores follow the
// rings of the oak around knots. Stone uses much shorter, tiny mineral blooms.
function surfaces() {
  let state = 918743;
  const random = () => ((state = Math.imul(state,1664525) + 1013904223 >>> 0) / 4294967296);
  const field = Float32Array.from({length: 65536}, () => random()-0.5);
  function cloud(u,v,nx,ny=nx) {
    let x = u*nx, y = v*ny, i = floor(x), j = floor(y);
    x -= i; y -= j;
    x *= x*(3-2*x); y *= y*(3-2*y);
    const l = (i & (nx-1)) & 255, r = (i+1 & (nx-1)) & 255;
    const t = ((j & (ny-1)) & 255)*256, b = ((j+1 & (ny-1)) & 255)*256;
    return mix(mix(field[t+l],field[t+r],x),mix(field[b+l],field[b+r],x),y);
  }
  function paint(w,h,title,pixel) {
    const data = new Uint8ClampedArray(4*w*h);
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const k=4*(i+j*w), rgb = pixel(i/w,j/h);
      data[k]=rgb[0]; data[k+1]=rgb[1]; data[k+2]=rgb[2]; data[k+3]=255;
    }
    const tex = new THREE.DataTexture(new Uint8Array(data.buffer),w,h,THREE.RGBAFormat);
    tex.name=title;
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.magFilter=THREE.LinearFilter;
    tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;
    tex.anisotropy=4;
    tex.needsUpdate=true;
    return tex;
  }
  const knots=[[.25,.28,.105,.056],[.78,.73,.152,.073],[.91,.16,.054,.032],[.38,.89,.064,.042],[.52,.52,.088,.055]];
  const wood=paint(512,256,'Rift oak • long grain and knots',(u,v)=>{
    let y=v+.045*cloud(u,v,2,4)+.014*cloud(u,v,4,8)+.002*cloud(u,v,16,16), core=0;
    for(const [x0,y0,w,h] of knots) {
      let x=(u-x0)/w, dy=(v-y0)/h;
      if(abs(x)>2.3 || abs(dy)>2.4) continue;
      const l=x*x+dy*dy;
      y+=dy*h*exp(-l*.77)*1.9;
      core+=(-51*exp(-l*9)-24*bell((l-.42)*7)+12*bell((l-.61)*7));
    }
    const wave=TAU*(18*y+.41*cloud(u,y,4,16)+.26*cloud(u,y,8,32));
    const pores=cloud(u,y,16,256);
    const t=core+33*cloud(u,y,4,16)+18*cloud(u,y,8,64)+14*pores+
      5*sin(wave)-24*bell((1+cos(wave)) * 6)+10*bell((1+cos(wave+.62))*10)
      +15*cloud(u,v,2,4)-20*clamp((pores-.28)*7);
    return [197+t,117+t*.91,57+t*.53];
  });
  const grit=paint(512,512,'Honed sandstone • mineral wash',(u,v)=>{
    const vein=cloud(u,v,8)+.34*cloud(u,v,16)+.23*cloud(u,v,32);
    const seed=random();
    const wash=16*cloud(u,v,4)+14*vein+13*cloud(u,v,32)+12*cloud(u,v,64)
      +11*cloud(u,v,128)+14*(seed-.5)-12*clamp((.038-seed)*29);
    const cool=cloud(u,v,4,8)*10;
    return [193+wash-cool,185+wash,167+wash+cool];
  });
  return {wood,grit};
}

function polygon(w,h,r=0) {
  const a=w/2,b=h/2;
  return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]];
}

export function createProp() {
  const root = new THREE.Group();
  root.name='Embermill • treadle whetstone';
  const {wood,grit}=surfaces();
  const mat=(name,color,metalness=.0,roughness=.61,options={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...options});
  const oak=mat('Golden heartwood • oiled oak',0xf5edd8,0,.64,{map:wood,vertexColors:true});
  const oak2=mat('Burnished chestnut oak',0xe3baaf,0,.58,{map:wood,vertexColors:true});
  const toe=mat('Treadle • madder stained oak',0xf39072,0,.51,{map:wood,vertexColors:true});
  const end=mat('Split oak • end grain',0x955028);
  const groove=mat('Gouged timber shadow',0x65331e);
  const honey=mat('Polished golden oak edge',0xeba55a);
  const iron=mat('Blued iron',0x425669,.56,.39);
  const slate=mat('Forged indigo iron',0x283946,.48,.43);
  const steel=mat('Honed grey steel',0x99adba,.72,.31);
  const edge=mat('Worn satin steel',0x657f8e,.59,.35);
  const dark=mat('Blackened iron • recessed joints',0x1c252b,.37,.52);
  const brass=mat('Hammered marigold brass',0xe99a38,.61,.32);
  const gold=mat('Gold bronze • worn high points',0xffcf72,.61,.28);
  const bronze=mat('Aged red bronze',0x984a24,.51,.42);
  const copper=mat('Water pan • hammered copper',0xcd693f,.51,.38,{vertexColors:true});
  const patina=mat('Weathered copper • old green patina',0x387173,.44,.47);
  const oxblood=mat('Wrapped oxblood rawhide',0xb8341d,.07,.52);
  const stitch=mat('Tooled hide edge',0xe35f2c,.05,.54);
  const sandstone=mat('Emery stone • dressed face',0xd3dce4,.035,.83,{map:grit,vertexColors:true});
  const scratch=mat('Stone fissure',0x6d6970,.02,.86);
  const chalk=mat('Fresh edge • stone',0xd6cdbb,0,.86);
  const water=mat('Deep turquoise quench water',0x289caa,.21,.20,{vertexColors:true});
  const ripple=mat('Silvered water lip',0x88e6dd,.17,.22);
  let counter=0;
  function part(g,m,x=0,y=0,z=0,p=root) {
    const obj=new THREE.Mesh(g,m);
    obj.name=m.name;
    obj.position.set(x,y,z);
    p.add(obj);
    return obj;
  }
  function assembly(name,x=0,y=0,z=0,p=root){
    const a=new THREE.Group(); a.name=name; a.position.set(x,y,z); p.add(a); return a;
  }
  function surface(pos,idx,uv,col) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(col) g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  function plate(points,d,b,m,x=0,y=0,z=0,p=root) {
    const shape = new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});
    g.translate(0,0,-d/2+b);
    const uv=g.attributes.uv, position=g.attributes.position, norm=g.attributes.normal;
    const ox=(++counter*.3928)%1, oy=(counter*.7781)%1, colors=[];
    const low=min(...points.map(p=>p[1])), high=max(...points.map(p=>p[1]));
    for(let i=0;i<position.count;i++) {
      const a=position.getX(i), h=position.getY(i), t=position.getZ(i);
      uv.setXY(i,a*.994+ox,(abs(norm.getY(i))>.72?t:h)*2.66+oy);
      if(m.vertexColors) {
        const age=clamp((h-low)/(high-low));
        const c=.707+.266*age+.105*norm.getY(i)+.122*sin(4.5*a+ox*15)+.061*cos(15*h-oy*12);
        colors.push(c,c*(.865+.155*age),c*(.83+.156*age));
      }
    }
    if(colors.length) g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    return part(g,m,x,y,z,p);
  }
  function block(x,y,z,w,h,d,b,m,p=root) {
    return plate(polygon(w-2*b,h-2*b,min(w-2*b,h-2*b)*.095),d,b,m,x,y,z,p);
  }
  function beam(a,b,h,d,r,m,p=root) {
    const delta=xyz(...b).sub(xyz(...a)), c=xyz(...a).lerp(xyz(...b),.5);
    const q=block(c.x,c.y,c.z,delta.length(),h,d,r,m,p);
    q.quaternion.setFromUnitVectors(xyz(1,0,0),delta.normalize());
    return q;
  }
  function tube(points,r,m,p=root,s=6) {
    const path=new THREE.CatmullRomCurve3(points.map(v=>xyz(...v)));
    return part(new THREE.TubeGeometry(path,max(3,2*points.length-2),r,s,false),m,0,0,0,p);
  }
  function disc(x,y,z,r,d,m,p=root,n=24,axis='z') {
    const g=new THREE.CylinderGeometry(r,r,d,n);
    if(axis==='z') g.rotateX(Math.PI/2);
    if(axis==='x') g.rotateZ(-Math.PI/2);
    return part(g,m,x,y,z,p);
  }
  function ring(x,y,z,r,t,m,p=root,n=36,axis='z') {
    const g=new THREE.TorusGeometry(r,t,7,n);
    if(axis==='y')g.rotateX(Math.PI/2);
    if(axis==='x')g.rotateY(Math.PI/2);
    return part(g,m,x,y,z,p);
  }
  function stud(x,y,z,r,m,p=root,axis='z') {
    const g=new THREE.SphereGeometry(r,10,6);
    g.scale(axis==='x'?.52:1,axis==='y'?.52:1,axis==='z'?.52:1);
    return part(g,m,x,y,z,p);
  }
  function nut(x,y,z,r,m=brass,p=root) {
    disc(x,y,z,r*1.23,.007,dark,p,14);
    disc(x,y,z+.005,r,.013,m,p,6).rotation.z=.23;
  }

  const Y=1.035, wheel=assembly('Dressed sandstone wheel',0,Y,0);
  // A continuous stone section, including the small turned grooves, the
  // worn shoulders, a slightly cambered grinding surface and the rear face.
  {
    const half=[
      [.03,.112,.52],[.170,.112,.64],[.206,.112,.85],[.221,.112,.91],
      [.238,.112,.89],[.243,.109,.74],[.247,.113,1.13],[.267,.113,1.0],
      [.307,.113,1.03],[.350,.113,1.01],[.404,.113,.97],
      [.456,.113,.94],[.463,.113,1.01],[.467,.109,.64],[.472,.112,1.04],
      [.479,.112,.96],[.488,.112,.94],[.501,.112,.93],[.519,.112,.97],
      [.529,.111,1.12],[.541,.105,1.08],[.551,.094,.96],
      [.555,.083,.87],[.556,.063,.93],[.557,.026,.95]];
    const profile=[...half.map(([r,z,f])=>[r,-z,f]),[.5575,0,1],...half.reverse()];
    const chips=[[.22,.052,.009,.085],[1.27,.044,.015,.075],[2.03,.025,.006,.096],
      [2.72,.065,.011,.095],[3.17,.031,.015,.07],[4.25,.032,.008,-.096],
      [5.68,.062,.012,.07],[.88,.038,.013,-.08],[1.95,.056,.011,-.066]];
    const pos=[],idx=[],uv=[],col=[], N=160, R=profile.length;
    for(let i=0;i<=N;i++) {
      const a=i*TAU/N;
      const wobble=.00145*sin(5*a+.8)+.0012*sin(14*a)+.0007*cos(37*a)+.00045*sin(72*a);
      for(let j=0;j<R;j++) {
        const [r,z,f]=profile[j];
        let bite=0;
        for(const [th,w,s,t] of chips)bite+=bell((a-th)/w)*bell((z-t)/.055)*s;
        const wear=clamp((r-.496)/.052);
        const rad=r+wear*(wobble-bite);
        const x=rad*cos(a), y=rad*sin(a);
        pos.push(x,y,z-wear*bite*z*3);
        if(abs(z)>.095)uv.push(.5+x*.854,.5+y*.854);
        else uv.push(i/N*3,.5+z*.9);
        const lower=clamp((-y-.205)*3.4);
        const c=(.93+.16*y+.038*sin(7*a+.44)*wear-.29*lower)*f;
        col.push(c*(.98-.12*lower+.089*wear),c*(1.012-.022*lower+.061*wear),c*(1.06+.10*lower));
        if(i<N && j<R-1) {
          const k=i*R+j; idx.push(k,k+R,k+1,k+1,k+R,k+R+1);
        }
      }
    }
    part(surface(pos,idx,uv,col),sandstone,0,0,0,wheel);
    for(const side of [-1,1]) {
      const face=assembly('Turned face',0,0,0,wheel);
      if(side<0)face.rotation.y=Math.PI;
      // Shallow radial chip carving. Each lip catches light on one edge.
      const marks=[], faces=[], coords=[], tints=[];
      for(let j=0;j<16;j++){
        const a=j*TAU/16, long=j%2===0;
        const mark=long ? [[.259,0],[.294,-.018],[.356,0],[.294,.018],[.295,0]]
                        : [[.26,0],[.275,-.009],[.302,0],[.275,.009],[.276,0]];
        for(let i=0;i<4;i++){
          const shade=[.97,.77,.67,1.23][i];
          const k=marks.length/3;
          for(const n of [i,(i+1)%4,4]){
            const [r,t]=mark[n], x=r*cos(a)-t*sin(a), y=r*sin(a)+t*cos(a);
            marks.push(x,y,n===4?.11328:.11372);
            tints.push(shade,shade*1.012,shade*1.06);
            coords.push(.5+.854*x,.5+.854*y);
          }
          faces.push(k,k+1,k+2);
        }
      }
      part(surface(marks,faces,coords,tints),sandstone,0,0,0,face);
      for(const [angle,depth,s] of [[1.27,.061,1],[2.72,.087,-1],[.22,.04,1],[3.17,.029,1],[5.68,.05,-1]]) {
        const a=assembly('Small hewn edge',0,0,0,face); a.rotation.z=angle;
        const crack=[[.528,.002],[.511,-.003*s],[.502,.003*s],[.525-depth,-.015*s],[.501,.007*s],[.51,.002*s],[.525,.008*s]];
        plate(crack,.00075,0,scratch,0,0,.11235,a);
        plate([[.527,.008*s],[.501,.007*s],[.527,.011*s]],.0006,0,chalk,0,0,.1129,a);
      }
      disc(0,0,.116,.184,.014,bronze,face,48);
      disc(0,0,.124,.173,.014,iron,face,48);
      ring(0,0,.132,.163,.006,brass,face,48);
      const flange=[];
      for(let k=0;k<8;k++)for(const [a,r] of [[-.39,.127],[-.23,.137],[-.128,.193],[-.066,.207],[.066,.207],[.128,.193],[.23,.137]]) {
        const theta=a+k*TAU/8;
        flange.push([r*cos(theta),r*sin(theta)]);
      }
      plate(flange,.014,.003,slate,0,0,.134,face);
      for(let j=0;j<8;j++) {
        const t=TAU*j/8;
        stud(.178*cos(t),.178*sin(t),.142,.011,gold,face);
      }
      disc(0,0,.144,.13,.012,brass,face,40);
      ring(0,0,.149,.117,.005,gold,face,40);
    }
  }
  disc(0,Y,0,.056,.693,slate,root,32);

  // Broad mortised feet sit flat. The projecting steel toes keep the end
  // grain out of puddles. Both trestles are finished on the outside.
  const feet=assembly('Oak runners');
  for(const s of [-1,1]) {
    const foot=assembly('Shoe',s*.555,0,0,feet);
    foot.rotation.y=-Math.PI/2;
    const sill=[[-.416,.012],[.416,.012],[.416,.064],[.371,.122],[.319,.134],
      [-.319,.134],[-.372,.122],[-.416,.064]];
    plate(sill,.195,.010,oak2,0,0,0,foot);
    for(const k of [-1,1]) {
      block(k*.361,.031,0,.138,.062,.211,.009,slate,foot);
      block(k*.326,.091,0,.041,.111,.208,.005,iron,foot);
      block(k*.326,.149,0,.033,.009,.202,.003,edge,foot);
      for(const side of [-1,1]) stud(k*.326,.088,side*.104,.012,brass,foot);
      stud(k*.43,.038,0,.013,steel,foot,'x');
    }
  }
  for(const side of [1,-1]) {
    const post=assembly('Splayed oak trestle');
    if(side<0) post.rotation.y=Math.PI;
    for(const sign of [-1,1]) {
      const a=xyz(.557*sign,.111,.243), b=xyz(.291*sign,.837,.243);
      const angle=Math.atan2(b.y-a.y,b.x-a.x);
      const leg=assembly('Haunched leg',a.x,a.y,a.z,post); leg.rotation.z=angle;
      const L=b.distanceTo(a);
      const legs=[[0,-.074],[.081,-.073],[.26,-.063],[L-.22,-.064],[L-.09,-.076],[L,-.076],
        [L,.076],[L-.09,.076],[L-.22,.064],[.26,.063],[.081,.073],[0,.074]];
      plate(legs,.149,.008,oak,0,0,0,leg);
      for(const k of [-1,1]){
        const n=k*.044;
        plate([[.224,n],[.239,n+.0025],[.574,n+.0025],[.614,n],[.568,n-.002],[.25,n-.002]],.002,0,groove,0,0,.0745,leg);
        plate([[.224,n-.003],[.53,n-.006],[.57,n-.003]],.002,0,honey,0,0,.0746,leg);
      }
      block(.102,0,0,.056,.169,.163,.0055,slate,leg);
      block(.124,0,0,.011,.172,.166,.003,edge,leg);
      stud(.098,0,.083,.014,gold,leg);
      block(.424,0,0,.062,.155,.157,.005,iron,leg);
      block(.399,0,0,.01,.157,.16,.002,brass,leg);
      nut(.427,0,.083,.017,brass,leg);
    }
    const rail=[[-.491,.722],[-.46,.708],[-.36,.708],[-.3,.727],[-.175,.746],
      [.175,.746],[.3,.727],[.36,.708],[.46,.708],[.491,.722],
      [.491,.826],[.456,.866],[-.456,.866],[-.491,.826]];
    plate(rail,.189,.009,oak,0,0,.237,post);
    // Shallow bead underneath the top rail, finished with a rubbed light edge.
    plate([[-.28,.752],[-.162,.770],[.162,.770],[.28,.752],[.16,.761],[-.16,.761]],.002,0,groove,0,0,.3319,post);
    plate([[-.218,.759],[-.165,.764],[.165,.764],[.218,.759],[.16,.768],[-.16,.768]],.002,0,honey,0,0,.333,post);
    block(0,.252,.214,1.119,.117,.104,.008,oak2,post);
    for(const k of [-1,1]) {
      const joint=assembly('Pinned iron binding',k*.338,0,0,post);
      plate([[-.045,.886],[-.045,.824],[-.06,.792],[-.046,.756],[-.045,.716],[0,.691],
        [.045,.716],[.046,.756],[.06,.792],[.045,.824],[.045,.886]],.017,.003,iron,0,0,.337,joint);
      block(0,.881,.241,.096,.017,.205,.004,slate,joint);
      block(0,.872,.152,.095,.038,.015,.003,slate,joint);
      block(0,.779,.349,.071,.071,.009,.002,brass,joint).rotation.z=Math.PI/4;
      nut(0,.779,.357,.022,steel,joint);
      stud(0,.852,.347,.01,steel,joint);
      stud(0,.717,.347,.009,steel,joint);
      // A dark end grain tenon and a warm brass pin in each lower joint.
      block(k*.16,.271,.314,.08,.053,.021,.005,end,joint);
      nut(k*.16,.271,.328,.016,brass,joint);
      for(const h of [0,.028])
        plate([[-k*.067,.789+h],[-k*.127,.783+h],[-k*.067,.783+h]],.002,0,groove,0,0,.332,joint);
    }
    // Cast bearing bridge. Paired ears clamp it to the beam.
    const saddle=assembly('Split bearing housing',0,Y,.231,post);
    const pillow=[[-.206,-.152],[-.206,-.123],[-.154,-.107],[-.114,-.025],[-.113,.017],
      [-.095,.065],[-.066,.094],[-.025,.114],[.025,.114],[.066,.094],[.095,.065],
      [.113,.017],[.114,-.025],[.154,-.107],[.206,-.123],[.206,-.152]];
    plate(pillow,.147,.006,iron,0,0,0,saddle);
    block(0,-.149,0,.454,.028,.174,.005,slate,saddle);
    block(0,-.134,0,.427,.008,.167,.002,edge,saddle);
    for(const k of [-1,1]){
      disc(k*.177,-.106,0,.021,.024,brass,saddle,6,'y');
      stud(k*.177,-.092,0,.012,steel,saddle,'y');
      nut(k*.122,-.096,.077,.013,steel,saddle);
    }
    disc(0,0,.076,.099,.021,slate,saddle,36);
    disc(0,0,.091,.087,.021,brass,saddle,36);
    ring(0,0,.103,.077,.005,gold,saddle,36);
    disc(0,0,.107,.065,.017,bronze,saddle,24);
    if(side<0) {
      disc(0,0,.126,.055,.037,iron,saddle,8);
      disc(0,0,.151,.037,.020,steel,saddle,6);
      stud(0,0,.163,.02,brass,saddle);
    }
  }
  // Lateral stretchers support both ends of the copper cooling pan.
  for(const k of [-1,1]) {
    const support=assembly('Pan support',k*.462,0,0);
    support.rotation.y=-Math.PI/2;
    block(0,.345,0,.485,.085,.105,.008,oak2,support);
    block(0,.387,0,.353,.019,.095,.004,slate,support);
  }
  const cooling = assembly('Copper quenching trough');
  function contour(u,v,r) {
    const points=[];
    for(let i=0;i<4;i++)for(let j=0;j<=5;j++) {
      const a=(i+j/5)*Math.PI/2;
      points.push([(i===0||i===3?1:-1)*(u-r)+r*cos(a),(i<2?1:-1)*(v-r)+r*sin(a)]);
    }
    return points;
  }
  // A continuous wall comes back down inside the trough. The folded lip
  // catches a warm highlight even from the far side.
  function pan(levels,m) {
    const pos=[],uv=[],idx=[],col=[],N=24;
    for(let j=0;j<levels.length;j++) {
      const [y,x,z,f,ratio]=levels[j];
      const points=contour(x,z,min(z*.86,ratio || .09));
      for(let k=0;k<N;k++) {
        const [a,b]=points[k];
        const w=.98+.045*sin(k*7)+.04*cos(a*8);
        pos.push(.111+a,y,b);uv.push(k/N,j/levels.length);
        col.push(w*f,w*f,w*f);
        if(j+1<levels.length) {
          const h=j*N+k, g=j*N+(k+1)%N;
          idx.push(h,h+N,g,g,h+N,g+N);
        }
      }
    }
    return part(surface(pos,idx,uv,col),m,0,0,0,cooling);
  }
  pan([[.389,.001,.0003,.46],[.389,.567,.098,.52],[.395,.580,.111,.62],
    [.415,.603,.124,.78],[.473,.624,.135,.9],[.555,.640,.147,1.01],
    [.582,.642,.151,.9],[.594,.644,.152,1.03],[.594,.631,.138,.81],
    [.577,.629,.137,.60],[.443,.584,.106,.46],[.413,.571,.096,.41],[.411,.001,.0003,.34]],copper);
  pan([[.569,.640,.147,1],[.578,.646,.156,1],[.595,.646,.156,1],[.604,.640,.148,1],
    [.604,.631,.139,1],[.596,.625,.133,1],[.581,.628,.135,1]],brass);
  pan([[.532,.632,.141,1],[.535,.638,.148,1],[.549,.642,.152,1],[.554,.638,.145,1]],bronze);
  pan([[.546,.640,.149,1],[.548,.642,.153,1],[.552,.641,.152,1]],gold);
  pan([[.414,.601,.122,1],[.418,.611,.132,1],[.434,.617,.135,1],[.444,.615,.13,1]],patina);
  pan([[.581,.63,.137,.72],[.58,.616,.127,1.25],[.579,.582,.108,1.2],[.578,.561,.098,.93],
    [.58,.549,.082,1.12],[.579,.480,.067,1],[.578,.407,.059,1.13],[.579,.23,.043,.93],
    [.579,.004,.001,1]],water);
  for(const k of [-1,1]) {
    for(const x of [-.399,.0,.39,.619]) {
      beam([x,.425,k*.132],[x,.567,k*.147],.036,.012,.003,patina,cooling);
      for(const h of [.457,.519])stud(x,h,k*(.143+(h-.46)*.155),.011,gold,cooling);
    }
    for(const x of [-.305,-.216,-.119,.135,.246,.491])stud(x,.51,k*.140,.0086,brass,cooling);
    for(let j=0;j<2;j++) {
      const wave=[];
      for(let i=0;i<=9;i++) {
        const t=(i/9-.5)*Math.PI*.81;
        wave.push([k*(.308+(.042+j*.044)*cos(t)),.5813,(.113+j*.024)*sin(t)]);
      }
      tube(wave,.00195,ripple,cooling,5);
    }
  }
  for(let j=0;j<3;j++) {
    const x=.531+.026*j,y=.582,z=.04-.019*j;
    ring(x,y,z,.008+j*.002,.0017,ripple,cooling,15,'y');
  }
  // A little reinforced lip and a square loop at the drain end.
  for(const k of [-1,1]) {
    disc(.748,.508,k*.062,.023,.032,bronze,cooling,12,'x');
    disc(.767,.508,k*.062,.016,.016,brass,cooling,8,'x');
  }
  tube([[.772,.508,-.062],[.790,.495,-.064],[.801,.45,-.055],[.802,.442,0],
    [.801,.45,.055],[.790,.495,.064],[.772,.508,.062]],.0085,gold,cooling,7);

  const crank=assembly('Offset crank and pitman');
  const angle=-.491, span=.245, px=span*cos(angle), py=Y+span*sin(angle);
  const throwArm=assembly('Crank web',0,Y,.367,crank); throwArm.rotation.z=angle;
  plate([[-.054,-.044],[.004,-.067],[.078,-.048],[.156,-.036],[.234,-.05],[.265,-.042],
    [.285,-.019],[.285,.021],[.259,.047],[.226,.053],[.145,.044],[.06,.06],
    [.004,.070],[-.052,.045]],.046,.006,iron,0,0,0,throwArm);
  plate([[.049,-.033],[.153,-.021],[.22,-.035],[.222,.035],[.163,.027],[.05,.044]],
    .007,.002,brass,0,0,.023,throwArm);
  plate([[.09,-.018],[.16,-.009],[.20,-.018],[.20,.023],[.155,.014],[.09,.025]],
    .004,.001,bronze,0,0,.027,throwArm);
  disc(0,0,.026,.072,.021,slate,throwArm,24);
  disc(0,0,.04,.062,.014,brass,throwArm,24);
  ring(0,0,.048,.054,.004,gold,throwArm,24);
  disc(0,0,.054,.04,.027,steel,throwArm,6).rotation.z=.45;
  disc(0,0,.069,.023,.009,slate,throwArm,12);
  stud(0,0,.075,.013,brass,throwArm);

  const bottom=[-.017,.265], top=[px,py];
  const len=Math.hypot(px-bottom[0],py-bottom[1]);
  const link=assembly('Forged connecting rod',...bottom,.417,crank);
  link.rotation.z=Math.atan2(py-bottom[1],px-bottom[0]);
  plate([[0,-.041],[.074,-.023],[.121,-.016],[len-.122,-.016],[len-.083,-.02],[len,-.042],
    [len,.042],[len-.083,.02],[len-.122,.016],[.121,.016],[.074,.023],[0,.041]],.028,.004,edge,0,0,0,link);
  plate([[.068,0],[.116,-.007],[len-.11,-.007],[len-.067,0],[len-.11,.007],[.116,.007]],
    .004,.001,slate,0,0,.015,link);
  const wrap=len*.52;
  block(wrap,0,0,.183,.047,.039,.006,oxblood,link);
  for(const k of [-1,1]){
    block(wrap+k*.095,0,0,.021,.055,.044,.004,bronze,link);
    block(wrap+k*.102,0,0,.008,.057,.046,.002,gold,link);
  }
  for(let j=0;j<5;j++)
    beam([wrap-.08+j*.032,-.019,.020],[wrap-.052+j*.032,.019,.020],.004,.003,.001,stitch,link);
  for(const [x,y] of [top,bottom]) {
    disc(x,y,.412,.052,.047,slate,crank,22);
    disc(x,y,.438,.042,.016,brass,crank,22);
    ring(x,y,.446,.035,.003,gold,crank,22);
    disc(x,y,.451,.028,.021,iron,crank,8);
    stud(x,y,.462,.016,steel,crank);
  }
  // The forged clevis sits on a pair of hinge ears. Local Z runs down
  // the sloped board, local Y is the normal to the tread.
  const footX=.073;
  const treadle=assembly('Hinged oak treadle',footX,.217,.339);
  treadle.rotation.x=.210;
  for(const k of [-1,1]) {
    block(footX+k*.132,.225,.299,.052,.113,.120,.008,iron);
    disc(footX+k*.165,.217,.339,.033,.032,brass,root,12,'x');
    disc(footX+k*.184,.217,.339,.022,.018,steel,root,6,'x');
  }
  disc(0,0,0,.035,.328,slate,treadle,20,'x');
  block(0,-.025,.271,.158,.040,.543,.008,slate,treadle);
  const flat=assembly('Splayed paddle',0,0,0,treadle);
  flat.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xyz(0,0,1),xyz(1,0,0),xyz(0,1,0)));
  const board=[[.004,-.091],[.125,-.091],[.207,-.075],[.263,-.085],[.347,-.143],[.501,-.151],
    [.56,-.139],[.598,-.095],[.607,0],[.598,.095],[.56,.139],[.501,.151],[.347,.143],
    [.263,.085],[.207,.075],[.125,.091],[.004,.091]];
  plate(board,.058,.008,toe,0,0,0,flat);
  plate([[.518,-.152],[.56,-.15],[.606,-.101],[.617,0],[.606,.101],[.56,.15],[.518,.152],
    [.524,.109],[.565,.077],[.573,0],[.565,-.077],[.524,-.109]],.066,.005,iron,0,0,0,flat);
  for(const k of [-1,1]) {
    stud(.549,k*.114,.033,.014,gold,flat);
    plate([[.301,k*.099],[.341,k*.118],[.51,k*.127],[.526,k*.113],[.354,k*.106]],
      .004,.001,bronze,0,0,.030,flat);
    plate([[.303,k*.095],[.356,k*.113],[.508,k*.116],[.526,k*.111],[.357,k*.105]],
      .003,.0009,gold,0,0,.032,flat);
  }
  for(let j=0;j<3;j++) {
    const d=.073*j, w=.072+j*.008;
    const grip=[[.319+d,-w],[.34+d,-w],[.369+d,0],[.34+d,w],[.319+d,w],[.346+d,0]];
    plate(grip,.014,.003,brass,0,0,.035,flat);
  }
  block(.231,0,0,.054,.184,.069,.005,iron,flat);
  for(const k of [-1,1]) stud(.231,k*.066,.035,.011,steel,flat);
  block(.077,0,.031,.088,.201,.021,.004,slate,flat);
  block(-.081,.049,.073,.043,.101,.052,.006,iron,treadle);
  disc(bottom[0],bottom[1],.399,.024,.095,bronze,crank,16);
  stud(.077,.062,.043,.015,brass,flat);

  const ledge=assembly('Adjustable iron tool rest');
  // Right-hand forged cheeks and the transverse blade support.
  for(const k of [-1,1]){
    const cheek=[[.404,.752],[.455,.743],[.491,.774],[.496,.824],[.543,.895],[.635,.953],
      [.665,.983],[.641,1.010],[.590,.999],[.552,.968],[.481,.902],[.43,.829],[.403,.815]];
    plate(cheek,.026,.005,slate,0,0,k*.344,ledge);
    plate([[.454,.811],[.509,.889],[.590,.957],[.55,.938],[.506,.902]],
      .005,.001,edge,0,0,k*.359,ledge);
    disc(.449,.79,k*.364,.036,.017,brass,ledge,12);
    disc(.449,.79,k*.379,.020,.020,steel,ledge,6);
    disc(.622,.99,k*.36,.028,.028,bronze,ledge,12);
    stud(.622,.99,k*.376,.016,gold,ledge);
  }
  disc(.622,.99,0,.031,.682,iron,ledge,16);
  block(.639,1.023,0,.139,.039,.471,.007,iron,ledge);
  block(.641,1.047,0,.155,.017,.475,.005,steel,ledge);
  block(.71,1.022,0,.015,.026,.446,.004,brass,ledge);
  for(const k of [-1,1]) stud(.676,1.055,k*.191,.012,iron,ledge,'y');
  return root;
}
