import * as THREE from 'three';

// 접힌 천막 • Packed stall canopy, about 2 m from pole end to pole end.
// The ground pivot is below the middle of the folded canvas. +Z is the valance.
export const view=[.64,.575,1];

export function createProp() {
  const root=new THREE.Group();root.name='접힌 천막';
  const {PI,cos,sin,abs,exp,sqrt}=Math, TAU=2*PI;
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  const color=(s,k=1)=>new THREE.Color(s).multiplyScalar(k);
  const mix=THREE.MathUtils.lerp;
  const bin=(name,rough,metal=0)=>({name,rough,metal,p:[],uv:[],c:[],indices:[]});
  const canvas=bin('Sun-washed striped sailcloth',.95);
  const hem=bin('Ochre herringbone binding',.87);
  const leather=bin('Oiled chestnut hide',.61);
  const wood=bin('Split ash canopy spars',.73);
  const brass=bin('Worn brass buckles and ferrules',.34,.72);
  const line=bin('Tarred flax and waxed thread',.87);
  function vertex(b,v,col,u,w) {
    const i=b.p.length/3;
    b.p.push(v.x,v.y,v.z);b.c.push(col.r,col.g,col.b);b.uv.push(u,w);return i;
  }
  function face(b,a,c,d,e) {b.indices.push(a,c,d,d,e,a)}
  // Orientation follows increasing u cross increasing v. Normals come from
  // neighbouring triangles, including the gentle pressure under the straps.
  function surface(b,n,m,point,paint,rev=false) {
    const start=b.p.length/3;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const u=i/n,v=j/m;
      vertex(b,point(u,v,i,j),paint(u,v,i,j),u,v);
      if(i&&j){
        const d=start+i*(m+1)+j, a=d-m-2;
        if(rev)face(b,a,a+1,d,d-1);else face(b,a,d-1,d,a+1);
      }
    }
  }
  function tube(b,path,r,hex,n=6,closed=false) {
    const chain=new THREE.CatmullRomCurve3(path,closed,'centripetal');
    const count=Math.max(5,path.length*2),frame=chain.computeFrenetFrames(count,closed);
    const centers=chain.getSpacedPoints(count);
    function at(u,v,i) {
      return centers[i].clone().addScaledVector(frame.normals[i],r*cos(TAU*v))
        .addScaledVector(frame.binormals[i],r*sin(TAU*v));
    }
    surface(b,count,n,at,(u,v)=>color(hex,.965+.06*sin(TAU*v)),true);
  }
  // Turn a segmented profile along an arbitrary axis. Two slightly different
  // layers of lathe work make the sockets proud of the spar ends.
  function turn(b,o,axis,profile,hex,n=12,isWood=false) {
    const ex=axis.clone().normalize();
    const ez=ex.clone().cross(vec(0,1,0)).normalize(),ey=ez.clone().cross(ex);
    const at=(i,a)=>o.clone().addScaledVector(ex,profile[i][0]).addScaledVector(ey,profile[i][1]*cos(a))
      .addScaledVector(ez,profile[i][1]*sin(a));
    surface(b,profile.length-1,n,(u,v,i)=>at(i,v*TAU),
      (u,v,i)=>color(hex,(profile[i][2]??1)*(isWood? .96+.11*sin(5*TAU*v+.7*u)+.064*sin(7*TAU*v-u) : 1)),true);
    for(const i of [0,profile.length-1]) {
      const shade=color(hex,i===0?.72:.86);
      const center=vertex(b,o.clone().addScaledVector(ex,profile[i][0]),shade,.5,.5);
      let last;
      for(let j=0;j<=n;j++){
        const a=j/n*TAU,k=vertex(b,at(i,a),shade,.5+.5*cos(a),.5+.5*sin(a));
        if(j) b.indices.push(center,...(i?[last,k]:[k,last]));
        last=k;
      }
    }
  }
  const len=1.66,pitch=len/7,strap=pitch*2;
  const clamp=(x)=>Math.min(1,Math.max(0,x));
  const press=x=>exp(-(((abs(x)-strap)/.071)**2));
  const ink=['#167678','#e3c792','#27868a','#e3c189','#1c8185','#eacb8f','#117373'];
  const puckers=(x,z)=>.008*sin(11*x+3*z)+.0038*cos(21*x-11*z)+.003*cos(42*x+14*z)
    -.011*press(x)+.003*sin(64*x+4*z)*exp(-(((abs(x)-strap)/.143)**2));
  // The state parameter runs around a flattened U fold. Darker seats and
  // indented end leaves distinguish the individual layers even from the side.
  function folded(x,layer,phase,turnIn=0){
    const t=TAU*phase,st=sin(t),ct=cos(t);
    const wave=(a,p)=>Math.sign(a)*abs(a)**p;
    const zShape=wave(st,.49),yShape=-wave(ct,.59);
    const offset=[.004,-.024,.013,-.006][layer];
    const bulge=(1-turnIn*.125)*(1-.035*press(x));
    const z=offset+zShape*(.336+sin(x*9+layer)*.01)*bulge+.009*sin(x*6+layer);
    let y=.059+layer*.098+yShape*.052*(1-turnIn*.43)
      +puckers(x,z)*(layer+.5)*.225+.005*sin(x*6+layer*2+z*5);
    if(layer===0)y=Math.max(0,y-.004);
    return vec(x+.012*sin(4*z+layer*1.77)+turnIn*.004*yShape,y,z);
  }
  for(let layer=0;layer<4;layer++) {
    const shift=[-.012,.008,-.016,0][layer];
    for(let panel=0;panel<7;panel++) {
      const shade=[.80,.69,.9,1][layer];
      const a=-len/2+pitch*panel+shift, k=ink[panel];
      surface(canvas,6,24,(u,v)=>folded(a+pitch*u,layer,v),
        (u,v)=>color(k,shade*(.78+.24*abs(sin(v*TAU))+.043*cos(u*8+v*3))*(1-.078*press(a+pitch*u))));
    }
    for(const side of [-1,1]) {
      const edge=side*(len/2)+shift;
      const profile=[[0,0,.94],[.018,.16,1.08],[.031,.41,1],[.036,.87,.84],[.025,1,.59]];
      surface(canvas,4,24,(u,v,i)=>folded(edge+side*profile[i][0],layer,v,profile[i][1]),
        (u,v,i)=>color(side>0?ink.at(-1):ink[0],profile[i][2]*(.76+.21*layer/3)),side<0);
      const end=profile[4];
      const middle=vertex(canvas,vec(edge+side*.017,.059+layer*.098,[.004,-.024,.013,-.006][layer]),
        color('#0d4847'),.5,.5);
      let last;
      for(let j=0;j<=24;j++) {
        const p=folded(edge+side*end[0],layer,j/24,1);
        const id=vertex(canvas,p,color('#206a69',.78),.5+.5*sin(TAU*j/24),.5-.5*cos(TAU*j/24));
        if(j)canvas.indices.push(middle,...(side>0?[last,id]:[id,last]));
        last=id;
      }
    }
  }

  function flap(x,u,j) {
    const scallop=powLobe(u);
    const crest=folded(x,3,.5);
    const puff=.009*sin(x*14)+.019*scallop+.003*cos(x*44);
    const drop=.28-.071*scallop+.006*sin(15*x);
    const fore=.365+puff-.019*press(x);
    const top=crest.y+.01+.004*cos(x*38);
    const pts=[
      [top-.004,-.21],[top-.002,-.13],[top+.001,.015],[top+.005,.144],
      [top+.003,.244],[top-.002,.293],[top-.014,.328],
      [top-.033,fore-.011],[top-.066,fore-.001],
      [mix(top-.066,drop,.63),fore+.008],
      [drop+.03,fore+.012],[drop+.016,fore+.01],[drop+.004,fore+.008],[drop,fore+.002]
    ];
    const [y,z]=pts[j];
    return vec(x+.009*sin(z*4+5.31),y,z);
  }
  function powLobe(u){return Math.pow(Math.max(0,sin(PI*u)),.55)}
  // Binding curves with the scallops. Narrow woven selvedges flank each stripe.
  const across=[0,.042,.069,.15,.24,.36,.5,.64,.76,.85,.931,.958,1];
  for(let panel=0;panel<7;panel++) {
    const left=-len/2+pitch*panel;
    const point=(u,j)=>flap(left+pitch*u,u,j);
    surface(canvas,12,13,(u,v,i,j)=>point(across[i],j),(u,v,i,j)=>{
      const fold=.81+.19*powLobe(across[i])+.034*cos(3*i+panel);
      return color(ink[panel],fold*(j===13?.84:1)*(i===0||i===12?.83:1));
    },true);
    surface(hem,12,2,(u,v,i,j)=>{
      const p=point(across[i],11+j);
      p.z+=.003;p.y-=j===2?.003:0;
      return p;
    },(u,v)=>color('#d99543',v===1?.8:1.07),true);
    if(!(panel%2))for(const reverse of [0,1]) {
      surface(hem,1,11,(u,v,i,j)=>{
        const p=point(reverse?1-across[2-i]:across[1+i],j);
        p.y+=.002*clamp((9-j)*.4);p.z+=.002*clamp((j-5)*.5);
        return p;
      },()=>color('#edbd69'),true);
    }
    // Short sections of pale thread parallel to the gold facing.
    for(let i=1;i<=10;i++){
      const a=(i-.28)/11,b=(i+.22)/11;
      surface(line,1,1,(u,v)=>{
        const t=mix(a,b,u),p=point(t,10);p.z+=.002;p.y+=v*.0023;return p;
      },()=>color('#ffeabb'));
    }
  }

  const spars=[
    [-.228,.458,.998,.053,'#ad602e'],[-.112,.463,1.037,.053,'#be7234'],[.001,.456,.966,.048,'#b06a35']
  ];
  for(const [z,y,L,r,k] of spars){
    const o=vec(0,y,z),axis=vec(1,0,0);
    turn(wood,o,axis,[[-L,r*.61,.82],[-L+.014,r*.83],[-L+.19,r],[-.59,r*1.02],
      [-.24,r],[.31,r*.99],[.66,r*1.01],[L-.123,r],[L-.078,.878*r],[L-.008,.824*r],[L,.688*r]],k,16,true);
    for(const d of [-1,1]){
      const ax=vec(d,0,0);
      turn(brass,o,ax,[[L-.151,r*.99,.5],[L-.145,r*1.075],[L-.133,r*1.075,1.24],[L-.13,r*1.019,.63],
        [L-.092,r*1.012],[L-.088,r*1.07],[L-.077,r*1.075,1.08],[L-.069,.895*r,.72]],'#bb803a');
      turn(wood,o,ax,[[L-.001,r*.44],[L+.0005,r*.43]],'#774223');
      turn(wood,o,ax,[[L,r*.32],[L+.001,r*.32]],'#ad6531');
      const length=L-.18;
      for(let j=0;j<3;j++) {
        const x=length-.013*j;
        turn(line,o,ax,[[x-.006,r*.974],[x-.003,r*1.046],[x+.003,r*1.052],[x+.007,r*.974]],'#d6aa69');
      }
    }
  }

  // Leather wrap in YZ. The buckle bar bears on the front of the valance.
  const profile=[
    [.011,-.285],[.012,.265],[.019,.313],[.042,.35],[.082,.365],[.152,.371],
    [.227,.379],[.305,.389],[.364,.384],[.393,.362],[.41,.333],[.416,.27],
    [.419,.189],[.432,.131],[.469,.084],[.497,.051],[.516,.015],[.522,-.05],
    [.524,-.122],[.52,-.222],[.514,-.247],[.49,-.293],[.445,-.326],[.39,-.344],
    [.324,-.352],[.18,-.361],[.085,-.365],[.042,-.351],[.022,-.326],[.011,-.285]
  ];
  function strapping(x,contour,width,kind) {
    const cross=[[-1,0],[-.985,.006],[-.896,.009],[-.784,.0092],[-.749,.008],[.749,.008],
       [.784,.0092],[.896,.009],[.985,.006],[1,0],[.94,-.008],[-.94,-.008],[-1,0]];
    function at(i,s,d) {
      const [y,z]=contour[i],a=contour[Math.max(0,i-1)],b=contour[Math.min(contour.length-1,i+1)];
      const len=Math.hypot(b[1]-a[1],b[0]-a[0]);
      return vec(x+s*width*.5,y-d*(b[1]-a[1])/len,z+d*(b[0]-a[0])/len);
    }
    surface(leather,contour.length-1,cross.length-1,(u,v,i,j)=>at(i,...cross[j]),
      (u,v,i,j)=>color(kind,[.68,.9,1.25,.77,1,1,.77,1.25,.9,.68,.54,.54,.68][j]));
    for(const side of [-1,1])for(let i=1;i<contour.length;i++){
      const a=at(i-1,side*.77,.01),b=at(i,side*.77,.01);
      const steps=Math.max(1,Math.round(a.distanceTo(b)/.029));
      for(let q=0;q<steps;q++) {
        const x0=a.clone().lerp(b,(q+.17)/steps),x1=a.clone().lerp(b,(q+.76)/steps);
        surface(line,1,1,(u,v)=>x0.clone().lerp(x1,u).add(vec(v*.0025,0,0)),()=>color('#e4ac68'),side>0);
      }
    }
  }
  for(const x of [-strap,strap]) {
    strapping(x,profile,.104,'#834329');
    const o=vec(x,.331,.405);
    const buckle=[];
    for(const [sx,sy,angle] of [[1,1,0],[-1,1,.5],[-1,-1,1],[1,-1,1.5]]) {
      for(let i=0;i<=3;i++) {
        const a=PI*(angle+i/6);
        buckle.push(o.clone().add(vec(sx*.055+.014*cos(a),sy*.046+.014*sin(a),sy>0?-.014:.004)));
      }
    }
    tube(brass,buckle,.009,'#e2a847',8,true);
    tube(brass,[vec(x-.068,.332,.403),vec(x,.332,.409),vec(x+.068,.332,.403)],.007,'#bc832d',8);
    tube(brass,[vec(x,.331,.41),vec(x,.307,.421),vec(x,.268,.417)],.006,'#f3bc5f',7);
    // Free end doubles back through a narrow keeper below the buckle.
    const end=[[.096,.388],[.15,.389],[.218,.396],[.263,.401],[.304,.397],[.332,.394]];
    strapping(x,end,.078,'#a25b32');
    const axis=vec(0,0,1);
    for(let i=0;i<3;i++){
      const y=.125+i*.038,z=.397+i*.0017;
      turn(leather,vec(x,y,z),axis,[[0,.0075],[.002,.0068]],'#45261d',8);
    }
    for(const side of [-1,1]) {
      const rivet=vec(x+side*.039,.25,.407);
      turn(brass,rivet,axis,[[0,.008],[.004,.01],[.008,.007]],'#d4a053',9);
    }
    const loop=[vec(x-.055,.246,.377),vec(x-.053,.246,.405),vec(x-.036,.246,.411),
      vec(x+.036,.246,.411),vec(x+.053,.246,.405),vec(x+.055,.246,.377)];
    tube(leather,loop,.012,'#643524');
  }
  for(const b of [canvas,hem,leather,brass,wood,line]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setIndex(b.indices);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({roughness:b.rough,metalness:b.metal,vertexColors:true,
      side:THREE.DoubleSide});
    mat.name=b.name;
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
