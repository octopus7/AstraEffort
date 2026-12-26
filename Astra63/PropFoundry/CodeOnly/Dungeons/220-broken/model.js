// 금 간 상인방 | Dressed limestone door head. Seat the flat underside on
// two jambs at least 0.28 m wide, up to a 2 m clear span, 0.5 m wall depth.
// The bearing plane is local y=0. Both long faces are dressed.
import * as THREE from 'three';

export const view = [.5,.445,1];

export function createProp() {
  const root = new THREE.Group();
  root.name='금 간 상인방';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  const mix=(a,b,t)=>a+(b-a)*t;
  const sat=t=>Math.max(0,Math.min(t,1));
  let seed=98721;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const r=(a,b)=>mix(a,b,rnd());
  const pos=[],col=[],uv=[];
  function face(a,b,c,A,B=A,D=A) {
    const normal=V(0,0,0).crossVectors(b.clone().sub(a),c.clone().sub(a));
    if(normal.lengthSq()<1e-16)return;
    const vertical=Math.abs(normal.y)>Math.max(Math.abs(normal.x),Math.abs(normal.z));
    const side=Math.abs(normal.x)>Math.abs(normal.z);
    for(const p of [a,b,c]){
      pos.push(p.x,p.y,p.z);
      uv.push(vertical?p.x:side?p.z:p.x,vertical?p.z:p.y);
    }
    for(const s of [A,B,D]) col.push(s.r,s.g,s.b);
  }
  function join(left,right,flip=false) {
    for(let i=1;i<left.length;i++){
      const [a,A]=left[i-1],[b,B]=left[i],[c,H]=right[i],[d,D]=right[i-1];
      if(!flip){
        face(a,b,c,A,B,H); face(a,c,d,A,H,D);
      } else {
        face(a,c,b,A,H,B); face(a,d,c,A,D,H);
      }
    }
  }

  // Section through the lower arris, fascia, quirks, ogee and cap.
  // The last two values track the meandering center and gape of the fault.
  const courses=[
    [0,  .222,.79, .308,.005],
    [.027,.25,1.04,.294,.006],
    [.055,.25,1.02,.263,.007],
    [.082,.25,.98, .235,.008],
    [.123,.25,1.03,.255,.011],
    [.162,.25,1.02,.181,.009],
    [.193,.25,.96, .110,.013],
    [.241,.25,.94, .134,.012],
    [.263,.25,.94, .064,.012],
    [.317,.25,.96,-.008,.013],
    [.353,.25,.99,-.102,.016],
    [.405,.25,.93,-.059,.021],
    [.448,.25,.88,-.117,.018],
    [.465,.25,.78,-.148,.023],
    [.478,.259,.67,-.144,.023],
    [.489,.281,.93,-.137,.021],
    [.508,.281,1.12,-.126,.024],
    [.519,.268,.83,-.138,.024],
    [.532,.268,.69,-.161,.025],
    [.551,.285,.87,-.190,.022],
    [.563,.31,.97,-.211,.021],
    [.578,.331,1.04,-.216,.022],
    [.603,.337,.96,-.252,.027],
    [.647,.337,1,-.248,.029],
    [.667,.313,1.15,-.267,.034],
  ];
  const weather=(x,y,z)=>.97+.043*Math.sin(9*x+5*y-2*z)
      +.046*Math.sin(16*y-6*x+z)+.022*Math.sin(15*x+13*z+ .6*Math.sin(14*y));
  function stone(p,scale){
    const {x,y,z}=p;
    const warm=.5+.25*Math.sin(4*x-8*y+2*z)+.2*Math.cos(7*x+4*y+7*z);
    const lichen=sat((.07*Math.sin(6*x+z)+.03*Math.cos(15*x+3*z)+y-.635)*6);
    return C(0x878887).lerp(C(0xb09a7a),warm).lerp(C(0x72783e),lichen)
      .multiplyScalar(scale*weather(x,y,z)*r(.958,1.037));
  }
  // Chips are cut into the silhouette, the front edge and the underside.
  // [center, horizontal radius, depth]
  const topDents=[[-1.22,.13,.049],[-.97,.065,.021],[-.69,.056,.018],[-.4,.098,.037],
    [-.216,.127,.082],[.167,.086,.027],[.45,.04,.011],[.74,.098,.017],[1.17,.159,.056]];
  const lowDents=[[-1.171,.108,.045],[-.9,.064,.024],[-.67,.04,.018],[-.459,.14,.067],
    [.012,.06,.02],[.28,.128,.047],[.645,.072,.015],[.943,.115,.053],[1.26,.11,.064]];
  const dent=(x,arr)=>arr.reduce((v,[c,width,h])=>Math.max(v,h*sat(1-Math.abs(x-c)/width)),0);

  function frontRow(course,s) {
    const [y,z,shade]=course;
    const center=course[3]+(s===1?0:.063*Math.sin(y*11)+.126);
    const width=course[4]*r(1.16,1.52);
    const end=1.265+z-.25;
    const result=[];
    function pt(x,offset,light,anchor=0) {
      let a=dent(s>0?x:x+.20,topDents)*sat((y-.55)/.10);
      let b=dent(s>0?x:x-.116,lowDents)*sat((.091-y)/.09);
      const w=sat((Math.abs(x)-end+.087)/.07);
      const crumbled=w*((x<0?.074:.031)*sat((.14-y)/.14)
        +(x>0?.056:.006)*sat((y-.579)/.082)+.007*Math.sin(y*26+x));
      const dy= (y>.64?-a*.46:y<.034?b*.42:0)
        +(y===0?0:Math.min(y,.008)*(Math.sin(x*14+y*6)+Math.sin(x*24+y*13))*.23);
      const p=V(x-Math.sign(x)*crumbled,y+dy,s*(z+offset-a*.81-b*.92-crumbled*.37+
        (.0031*Math.sin(9*x-y*7)+.0015*Math.cos(21*x+y*16))*(!anchor?1:.32)));
      result.push([p,stone(p,shade*light*(1-.17*sat((a+b)*22)))]);
    }
    const bevel=r(.011,.032);
    pt(-end,-.041,.81,1);
    pt(-end+bevel,-.012,1.16);
    pt(-end+.053,0,1.03);
    const dl=r(.013,.039), dr=r(.012,.035);
    for(let i=1;i<22;i++)pt(mix(-end+.053,center-width-dl,(i+r(-.13,.13))/22),0,1);
    // Recessed, angular stone fracture with a broad bruised facet and an
    // occluded inner seam. It continues over the top and below the soffit.
    pt(center-width-dl,0,1.14);
    pt(center-width,-dl*.32,.53);
    pt(center-width*.87,-.014,.105);
    pt(center-width*.52,-.038,.032);
    pt(center+width*.48,-.038,.037);
    pt(center+width,-.014,.107);
    pt(center+width+.007,-.008,.53);
    pt(center+width+dr,0,1.19);
    for(let i=1;i<25;i++)pt(mix(center+width+dr,end-.053,(i+r(-.12,.12))/25),0,1);
    pt(end-.053,0,1.02);
    pt(end-r(.012,.038),-.012,.99);
    pt(end,-.041,.83,1);
    return result;
  }
  const front=courses.map(c=>frontRow(c,1)), back=courses.map(c=>frontRow(c,-1));
  for(let i=1;i<front.length;i++){
    join(front[i-1],front[i]);
    join(back[i-1],back[i],true);
  }
  for (const side of [-1,1]){
    let prev;
    const k=side===-1?0:front[0].length-1;
    for(let i=0;i<courses.length;i++){
      const [a,A]=front[i][k],[b,B]=back[i][k];
      const row=[[a,A]];
      for(let j=1;j<11;j++){
        const p=a.clone().lerp(b,j/11);
        p.x+=side*.003*Math.cos(j*1.5+i*.32);
        row.push([p,stone(p,courses[i][2]*r(.85,1.01))]);
      }
      row.push([b,B]);
      if(prev)join(prev,row,side===-1);
      prev=row;
    }
  }
  for(const k of [0,front.length-1]){
    const top=k!==0;
    let prev=front[k];
    for(let j=1;j<11;j++){
      const t=j/11;
      const row=front[k].map(([a,A],i)=>{
        const [b,B]=back[k][i];
        const p=a.clone().lerp(b,t);
        const edge=i===0||i===front[k].length-1;
        if(edge)p.x+=Math.sign(p.x)*.003*Math.cos(j*1.5+k*.32);
        else {
          const dist=i-27.5;
          p.x+=sat(1-Math.abs(dist)/12)*.041*Math.sin(11*t+.3)*Math.sin(t*Math.PI);
          const outside=(Math.abs(dist)>3.5);
          const depth=outside?0:[.042,.028,.012,.005][Math.floor(Math.abs(dist))];
          p.y+=Math.sin(t*Math.PI)*(top?-depth+r(-.004,.002):depth*.65);
        }
        return [p,A.clone().lerp(B,t).multiplyScalar(r(.88,1.04))];
      });
      join(prev,row,!top); prev=row;
    }
    join(prev,back[k],!top);
  }

  // Thin branching cleavage. Both edges are offset separately so light can
  // catch the raised edge while the fissure narrows to a hairline.
  function split(path,s=1){
    let prev;
    for(let i=0;i<path.length;i++){
      const [x,y,w]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
      const d=V(b[1]-a[1],a[0]-b[0],0).normalize();
      const z=.25+.0031*Math.sin(9*x-y*7)+.0015*Math.cos(21*x+y*16);
      const row=[[-1.74,.002,0xb1a386],[-.8,.0045,0x75614a],[-.45,.003,0x493c32],
        [.64,.0028,0x443c32],[1.02,.006,0xb3a586],[1.62,.0017,0x9c8970]].map(([t,h,c])=>
        [V(x+d.x*t*w,y+d.y*t*w,s*(z+h)),C(c)]);
      if(prev)join(prev,row,s<0);
      prev=row;
    }
  }
  split([[.144,.233,.012],[.191,.24,.012],[.26,.292,.008],[.323,.279,.007],
    [.36,.316,.006],[.465,.331,.004],[.514,.378,.003],[.591,.392,.0004]]);
  split([[.32,.281,.004],[.351,.249,.003],[.416,.239,.0005]]);
  split([[-.135,.352,.008],[-.215,.306,.009],[-.277,.325,.005],
    [-.335,.292,.004],[-.458,.251,.0005]]);
  split([[-.896,.029,.017],[-.869,.083,.01],[-.904,.116,.006],
    [-.879,.17,.004],[-.935,.219,.002],[-.946,.246,.0005]]);
  split([[.846,.466,.009],[.811,.4,.007],[.769,.382,.006],[.796,.349,.003],[.764,.302,.0004]]);
  split([[.083,.323,.011],[.223,.362,.008],[.26,.34,.006],[.33,.392,.002],[.379,.445,.0005]],-1);
  split([[-.81,.467,.014],[-.843,.403,.01],[-.828,.347,.006],[-.721,.291,.0008]],-1);

  // Chisel scars and mineral inclusions in the dressed bed.
  for(const s of [-1,1])for(let i=0;i<55;i++){
    const x=r(-1.156,1.156), y=r(.065,.44), l=r(.006,.037);
    if(Math.abs(x-(.3-y))<.125)continue;
    const z=s*(.252+.0031*Math.sin(9*x-y*7)+.0015*Math.cos(21*x+y*16));
    const a=V(x-l,y,z), b=V(x,y+r(.004,.014),z),c=V(x+l,y+r(-.004,.004),z);
    const m=V(x+l*.4,y-.003,z+s*.002);
    face(a,m,b,stone(a,.82),stone(m,.6),stone(b,.7));
    face(m,c,b,stone(m,.7),stone(c,.97),stone(b,.84));
    face(a,c,m,stone(a,1.07),stone(c,1.03),stone(m,1.24));
  }
  const g=new THREE.BufferGeometry();
  for(const [key,a,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])
    g.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
  g.computeVertexNormals();
  const stoneMat=new THREE.MeshStandardMaterial({name:'Split honey-grey limestone',roughness:.9,vertexColors:true,side:THREE.DoubleSide});
  const block=new THREE.Mesh(g,stoneMat); block.name='Cracked moulded lintel'; root.add(block);

  // A few cushions of old moss in the wet hollows of the cap.
  const mossPos=[],mossColors=[],mossUV=[];
  function cushion(x,y,z,len,h,w){
    const center=V(x,y,z);
    const ring=[], inner=[];
    const green=C(0x3c572c).lerp(C(0x858936),rnd());
    const peak=center.clone().add(V(r(-.16,.16)*len,h,r(-.16,.16)*w));
    for(let i=0;i<7;i++){
      const theta=i*Math.PI*2/7;
      const p=center.clone().add(V(len*Math.cos(theta)*r(.84,1.12),0,w*Math.sin(theta)*r(.77,1.22)));
      ring.push(p);
      const q=p.clone().lerp(peak,.36);
      q.y=y+h*r(.68,.88);
      inner.push(q);
    }
    for(let i=0;i<7;i++){
      const a=ring[i],b=ring[(i+1)%7];
      const m=inner[i],n=inner[(i+1)%7];
      for(const p of [a,b,m,b,n,m,m,n,peak]){
        const c=green.clone().multiplyScalar(p===peak?1.23:p===a||p===b?.36:r(.7,1));
        mossPos.push(p.x,p.y,p.z); mossColors.push(c.r,c.g,c.b); mossUV.push(p.x,p.z);
      }
    }
  }
  for(const [x,z,size] of [[-.862,.234,.184],[-1.09,.113,.103],[-.344,-.127,.069],
    [.349,-.209,.144],[.893,.197,.172],[1.068,.128,.075],[.111,.159,.044]]){
    for(let i=0;i<26;i++){
      const t=Math.sqrt(rnd()), a=r(0,Math.PI*2), spread=(1.2-t)*.39*size;
      cushion(x+size*t*Math.cos(a),.657,z+.45*size*t*Math.sin(a),
        spread+r(.011,.027),r(.016,.027)+spread*.24,spread*.6+.012);
    }
  }
  const moss=new THREE.BufferGeometry();
  for(const [key,a,n] of [['position',mossPos,3],['uv',mossUV,2],['color',mossColors,3]])
    moss.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
  moss.computeVertexNormals();
  const lichen=new THREE.Mesh(moss,new THREE.MeshStandardMaterial({name:'Cushion moss',roughness:1,vertexColors:true,side:THREE.DoubleSide}));
  lichen.name='Moss on cap'; root.add(lichen);
  return root;
}
