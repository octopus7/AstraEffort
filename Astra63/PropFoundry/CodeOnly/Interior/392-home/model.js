import * as THREE from 'three';

// 벽걸이 직물. The bottom of the longest fringe marks Y=0.
// Hang at Y=1.632 on the pin, with the wall at Z=-.052. Front is +Z.
export const view=[.32,.12,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
const {sin,cos,PI,abs,max,min,floor,sqrt}=Math;
const TAU=PI*2;
const lerp=(a,b,k)=>a+(b-a)*k;
const mix=(a,b,t)=>a.clone().lerp(b,t);
const fract=x=>x-floor(x);
const clamp=x=>min(1,max(0,x));

// Each cell of the cartoon specifies the weft colour at a pair of threads.
// Build it scanline by scanline, then shade the over-and-under weave.
function tapestry(){
  const yarn=[
    0x173541,0x20555b,0x47807b,0x6ba49a,0x9fbb9e,0xd99143,0xf7c173,
    0xffe4a7,0xc05937,0x9d392d,0x853f3d,0x934e46,0xbb6951,0x535777,
    0x36596b,0x245064,0x183846,0x0e2834,0x326976,0xede1bc,0x9f5238
  ].map(c=>[c>>16,(c>>8)&255,c&255]);
  const W=384,H=480;
  const draft=new Uint8Array(W*H);
  const row=(j,l,r,c)=>{
    if(j<0||j>=H) return;
    draft.fill(c,j*W+Math.round(clamp(l)*W),j*W+Math.round(clamp(r)*W));
  };
  const rect=(a,b,x,y,c)=>{
    for(let j=Math.round(b*H);j<Math.round(y*H);j++) row(j,a,x,c);
  };
  const poly=(points,c)=>{
    const lo=floor(min(...points.map(p=>p[1]))*H),hi=floor(max(...points.map(p=>p[1]))*H);
    for(let j=lo;j<=hi;j++){
      const v=(j+.5)/H;
      const crossings=[];
      for(let i=0;i<points.length;i++) {
        const [x,y]=points[i],[r,s]=points[(i+1)%points.length];
        if((y>v)!==(s>v))crossings.push(lerp(x,r,(v-y)/(s-y)));
      }
      crossings.sort((a,b)=>a-b);
      for(let i=0;i+1<crossings.length;i+=2)row(j,crossings[i],crossings[i+1],c);
    }
  };
  const ridge=(a,c)=>poly([[0,0],...a,[1,0]],c);
  // A late summer sun and horizontal bands of lit cloud.
  for(let j=0;j<H;j++){
    const y=(j+.5)/H;
    row(j,0,1,y>.84?10:y>.775?9:y>.687?8:y>.621?5:6);
    const r=(y-.707)/.119;
    if(abs(r)<1)row(j,.608-.15*sqrt(1-r*r),.608+.15*sqrt(1-r*r),7);
  }
  for(const [a,y,b,h,c] of [
    [.02,.789,.226,.012,8],[.251,.759,.414,.007,5],[.046,.71,.29,.019,5],
    [.146,.73,.335,.007,6],[.704,.765,.914,.009,8],[.751,.754,.977,.018,8],
    [.72,.648,.922,.028,6],[.649,.638,.981,.013,6],[.405,.674,.556,.009,5],
    [.04,.621,.32,.01,7],[.516,.602,.785,.008,5],[.593,.591,.824,.005,5]
  ])rect(a,y,b,y+h,c);
  ridge([[0,.58],[.215,.603],[.383,.662],[.415,.633],[.462,.612],[.535,.56],
    [.569,.574],[.631,.543],[.707,.593],[.838,.661],[1,.58]],12);
  ridge([[0,.616],[.171,.581],[.272,.686],[.348,.621],[.396,.612],[.497,.521],
    [.551,.536],[.61,.52],[.787,.638],[.882,.61],[1,.676]],13);
  // Broken snowfields and shadow planes on the high pass.
  poly([[.272,.686],[.347,.62],[.396,.612],[.445,.57],[.349,.582],[.298,.615],
    [.322,.583],[.273,.621],[.25,.611]],14);
  poly([[.185,.599],[.272,.686],[.347,.62],[.302,.64],[.315,.616],
    [.274,.647],[.257,.629],[.249,.643]],19);
  poly([[.706,.584],[.787,.638],[.871,.613],[.811,.615],[.78,.604],[.787,.618]],6);
  ridge([[0,.604],[.152,.59],[.21,.53],[.292,.555],[.332,.53],[.38,.535],
    [.495,.47],[.585,.49],[.633,.473],[.744,.557],[.771,.533],[.91,.632],[1,.595]],18);
  ridge([[0,.574],[.215,.478],[.257,.493],[.35,.452],[.483,.43],[.584,.434],
    [.79,.525],[.806,.519],[1,.581]],2);
  // Lake, with broken bars of reflected light beneath the warm sky.
  for(let j=0;j<.437*H;j++){
    const y=j/H;
    row(j,0,1,y>.416?4:y>.334?3:2);
    const k=y*H;
    if(j%7<3)row(j,.44+.033*cos(k),.61+.064*sin(k*.76),j%9<3?7:6);
    if(j%13<2)row(j,.24+.08*cos(k+.4),.427+.034*cos(k*.83),18);
    if(j%8<2)row(j,.57+.05*cos(k),.83+.03*cos(k),4);
  }
  function pine(x,y,h,c) {
    const w=h*.209;
    rect(x-w*.073,y,x+w*.073,y+h*.90,c);
    for(let n=0;n<5;n++){
      const b=y+h*(.7-.14*n),l=w*(.325+.18*n),r=l*(1+.12*sin(n*7+x*31));
      poly([[x,b+h*(.3+n*.014)],[x-l,b],[x-l*.34,b+.021*h],[x-l*.68,b-.048*h],
        [x,b+.019*h],[x+r*.74,b-.034*h],[x+r*.56,b+.006*h],[x+r,b-.018*h]],c);
    }
  }
  poly([[0,.536],[.286,.403],[.466,.379],[.258,.369],[0,.348]],15);
  for(let i=0;i<15;i++)pine(.114+.019*i,.392+.012*cos(5*i),.068-.002*i+.025*cos(2.22*i),15);
  poly([[1,.478],[.856,.428],[.595,.377],[.754,.37],[.926,.36],[1,.387]],1);
  for(let i=0;i<12;i++)pine(.699+.023*i,.389+.003*i,.037+.006*i+.022*sin(7*i),1);
  // A sweep of dark trees frames the water, with the near bank at the hem.
  ridge([[0,.369],[.144,.348],[.282,.305],[.5,.279],[.379,.263],[.253,.257],
    [.443,.218],[.653,.235],[.721,.277],[.581,.319],[.845,.352],[1,.445]],1);
  for(const [x,y,h] of [[.129,.319,.178],[.184,.296,.163],[.25,.297,.257],[.32,.28,.174],
    [.396,.286,.067],[.706,.313,.097],[.772,.325,.171],[.852,.34,.231],[.911,.32,.13]]) pine(x,y,h,16);
  ridge([[0,.387],[.183,.344],[.233,.311],[.298,.299],[.176,.265],[.312,.243],[.45,.21],
    [.53,.224],[.602,.208],[.759,.281],[.683,.301],[.903,.359],[1,.416]],16);
  for(const [x,y,h] of [[.125,.24,.34],[.181,.22,.245],[.248,.22,.157],[.324,.195,.118],
    [.748,.23,.195],[.793,.232,.214],[.872,.28,.314]]) pine(x,y,h,17);
  ridge([[0,.34],[.169,.271],[.3,.214],[.581,.181],[.691,.214],[.786,.261],[1,.319]],17);

  // Narrow selvedge. The diamonds are woven in integer steps with two
  // nested warp stripes and a running sawtooth at the horizontal hems.
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){
    const x=(i+.5)/W,y=(j+.5)/H;
    const a=min(x,1-x),b=min(y,1-y),k=j*W+i;
    const d=min(a,b*1.25);
    if(d<.013)draft[k]=0;
    else if(d<.021)draft[k]=5;
    else if(d<.073){
      const vertical=a<b*1.25;
      const r=vertical?(y-.04)/.92*13:(x-.05)/.9*10;
      const q=abs(fract(r)-.5)*2+abs(d-.047)*37;
      draft[k]=q<.29?0:q<.55?7:q<.81?5:1;
    } else if(d<.079)draft[k]=9;
    else if(d<.085)draft[k]=6;
    else if(d<.096)draft[k]=0;
    else if(b<.125){
      const t=abs(fract((x-.5)*11)-.5)*2;
      const z=(b-.0768)/.0482;
      draft[k]=z>.87?0:z<.16?5:abs(z-.24-.49*t)<.115?6:z<.24+.49*t?9:8;
    }
  }
  const pixels=new Uint8Array(4*W*H*4);
  for(let j=0;j<H*2;j++)for(let i=0;i<W*2;i++){
    const x=i>>1,y=j>>1;
    const c=yarn[draft[x+y*W]];
    const twill=(x+y)%2?(j%2?.96:1.03):(i%2?.93:1.05);
    const shade=.847*twill*(.99+.028*cos(y*23.1)+.024*sin(y*.323)+.021*cos(7.31*x+.23*y));
    const k=4*(i+j*W*2);
    for(let n=0;n<3;n++)pixels[k+n]=min(255,Math.round(c[n]*shade));
    pixels[k+3]=255;
  }
  const tex=new THREE.DataTexture(pixels,W*2,H*2);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  tex.name='Handwoven summer lake, weft chart';
  return tex;
}

function batch(root,name,roughness,metalness=0,map=null){
  const pts=[],rgb=[],uv=[],idx=[];
  function grid(m,n,fn,flip=false){
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const u=i/m,v=j/n,[p,c]=fn(u,v,i,j);
      const k=pts.length/3,q=C(c);
      pts.push(p.x,p.y,p.z);rgb.push(q.r,q.g,q.b);uv.push(u,v);
      if(i&&j){
        const a=k-m-2,b=a+1,d=k-1;
        if(flip)idx.push(a,k,b,a,d,k);
        else idx.push(a,b,k,k,d,a);
      }
    }
  }
  function finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,map});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=name;
    root.add(mesh);
  }
  return {grid,finish};
}

const rodY=1.346, tabCenters=[.069,.2845,.5,.7155,.931];
function cloth(u,v,side=1) {
  const tuck=.5+.5*cos((u-.069)*TAU/.2155);
  const a=sin(7*PI*u+2*v)+.6*sin(13*PI*u-v)+.28*cos(19*PI*u+4*v);
  const x=.92*(u-.5)*(1-.01*sin(PI*v))+.004*cos(v*7+u*8)*(1-v);
  const y=.15+1.142*v+.009*sin(13*u+2*v)*((1-v)**3)-.014*(1-tuck)*v**6-.008*sin(PI*u);
  const z=.004+.018*a*(1-.87*v**4)+.012*sin(PI*v)+.011*tuck*v**4+side*.0038;
  return V(x,y,z);
}

function hanging(face,trim) {
  for(const side of [-1,1]) {
    face.grid(64,28,(u,v)=>{
      const k=(side===1?1:.62)*(.92+.078*sin(7*PI*u+2*v)+.046*sin(19*PI*u+3*v));
      return [cloth(u,v,side),C(0xffffff,k)];
    },side<0);
  }
  for(const i of [0,1]) {
    trim.grid(64,2,(u,v)=>[cloth(u,i,1-2*v),C(0x26424b,.73+.25*sin(PI*v))],!i);
    trim.grid(2,28,(u,v)=>[cloth(i,v,1-2*u),C(0x26424b,.73+.25*sin(PI*u))],!i);
  }
  // The webbing tabs fold over the dowel and are sewn down on both sides.
  for(const t of tabCenters) {
    const path=[[.95,1],[.956,1],[.965,1],[.978,1],[1,1]];
    for(let k=0;k<=10;k++){
      const a=k*PI/10;
      path.push([rodY+.031*sin(a),.031*cos(a)]);
    }
    path.push([1,-1],[.978,-1],[.965,-1],[.956,-1],[.95,-1]);
    function at(u,j,inner=0){
      const s=t+(u-.5)*.075;
      const [g,h]=path[j];
      if(g<=1){
        const p=cloth(s,g,h);
        p.z+=h*(.0025+.0027*sin(u*PI)-inner+(h<0?.029*g**34:0));
        return p;
      }
      const r=(.031+.002*sin(u*PI)-inner)/.031;
      return V((s-.5)*.92,rodY+(g-rodY)*r,h*r);
    }
    for(const back of [0,1]){
      trim.grid(8,path.length-1,(u,v,i,j)=>{
        const c=i===1||i===7?0xc6914e:j===1||j===path.length-2?0xb9763b:0x225360;
        return [at(u,j,.0037*back),C(c,.83+.23*sin(PI*u))];
      },!!back);
    }
    for(const side of [0,1]) trim.grid(1,path.length-1,(u,v,i,j)=>
      [at(side,j,.0037*u),0x173442],side===0);
  }
}

function fringe(wool){
  const groups=35;
  for(let i=0;i<groups;i++){
    const t=(i+.5)/groups;
    const p=cloth(t,0,0);
    const tip=i===17?0:.012+.008*sin(7*i)+.005*cos(2.7*i)+.006*abs(t-.5);
    const base=i%6===2?0xb35831:i%6===4?0x246270:0xe3bd82;
    const rows=[[0,.007,.56],[.035,.011,.89],[.13,.009,.94],[.18,.0095,.72],
      [.223,.0075,.52],[.26,.009,.95],[.52,.010,1.07],[.88,.012,.92],[1,.011,.82]];
    const bend=.0043*sin(8*i);
    function tuft(a,v,r,k){
      const ang=TAU*a+.4*v+.52*i;
      const x=p.x+r*cos(ang)+bend*v;
      const y=lerp(p.y+.004,tip+.003,v)+.0018*v*sin(ang*3+5*i);
      const z=p.z+r*.67*sin(ang)+.009*v*v+.006*sin(i)*v;
      return [V(x,y,z),C(base,k*(.92+.15*cos(ang*3+.3*i)))];
    }
    wool.grid(9,rows.length-1,(u,v,k,j)=>tuft(u,...rows[j]));
    wool.grid(9,1,(u,v)=>tuft(u,1,.011*(1-v*.99),.54));
    // Two loose cords splay away from each tied bundle.
    for(const side of [-1,1]){
      wool.grid(4,3,(u,v)=>{
        const a=TAU*u, f=.22+.78*v;
        const y=lerp(p.y+.004,tip,f)+(i===17&&side===1?0:.005+.004*sin(i*5+side))*v;
        const x=p.x+(side*.0097+bend)*f+.0025*cos(a);
        const z=p.z+.0056+.0025*sin(a)+.009*f*f+.006*sin(i)*f;
        return [V(x,y,z),C(base,1.16-.27*v)];
      });
    }
  }
}

function pole(wood,metal){
  const warm=0x8f4828,edge=0xbe6a37,shade=0x5d2b1e;
  function turn(batch,side,profile) {
    batch.grid(16,profile.length-1,(u,v,i,j)=>{
      const [x,r,c]=profile[j],a=TAU*u;
      const shade=.87+.105*sin(a*6+v*.5)+.09*cos(3*a-2*v);
      return [V(x*side,rodY+r*cos(a),r*sin(a)),C(c,shade)];
    },side<0);
  }
  turn(wood,1,[[-.5,.0264,shade],[-.464,.027,edge],[-.271,.027,warm],[0,.027,edge],
    [.28,.027,warm],[.46,.027,edge],[.50,.0264,shade]]);
  for(const side of [-1,1]){
    turn(wood,side,[[.496,.025,shade],[.503,.033,warm],[.508,.037,edge],
      [.522,.037,warm],[.532,.024,shade],[.539,.021,warm],[.545,.027,warm],
      [.562,.036,edge],[.576,.034,warm],[.585,.028,warm],[.593,.013,shade],[.594,.0001,shade]]);
    turn(metal,side,[[.507,.036,0x6d4024],[.509,.039,0xb17138],[.518,.039,0xd7964e],
      [.521,.036,0x855128]]);
  }
  const pin=[[-.052,.009,0x69452e],[.004,.009,0xa56b34],[.009,.019,0x704226],
    [.014,.022,0xd3994d],[.022,.016,0xb1733d],[.026,.0002,0xe4ac5e]];
  metal.grid(13,pin.length-1,(u,v,i,j)=>{
    const [z,r,c]=pin[j],a=TAU*u;
    return [V(r*cos(a),1.632+r*sin(a),z),c];
  });
}

function rope(cord) {
  function tube(fn,n,r,color,ref,m=6) {
    const sections=Array.from({length:n+1},(_,j)=>{
      const f=j/n,p=fn(f),d=fn(min(f+.001,1)).sub(fn(max(f-.001,0))).normalize();
      const v=d.clone().cross(ref).normalize(),w=v.clone().cross(d);
      return {p,v,w};
    });
    cord.grid(m,n,(s,t,i,j)=>{
      const {p,v,w}=sections[j],a=s*TAU;
      return [p.clone().addScaledVector(w,r*cos(a)).addScaledVector(v,r*sin(a)),
        C(color,.89+.127*cos(2*a+t*12.8)+.05*sin(4*a+t*32))];
    });
  }
  for(const side of [-1,1]){
    const a=V(.48*side,rodY+.016,.021),b=V(.009*side,1.643,0);
    const w=b.clone().sub(a).normalize().cross(V(0,0,1));
    for(const strand of [-1,1]){
      tube(t=>{
        const turns=t*TAU*17;
        const p=mix(a,b,t).addScaledVector(w,strand*.0031*cos(turns));
        p.z+=strand*.0031*sin(turns);
        p.y-=.006*sin(PI*t);
        return p;
      },74,.0043,strand===1?0xcc8f50:0xb07641,V(0,0,1),5);
    }
    tube(t=>{
      const q=t*TAU*2.73+.92;
      return V(side*(.468+.025*t),rodY+.031*cos(q),.031*sin(q));
    },39,.0058,0xb47945,V(1,0,0));
    // A binding around the standing part of each cord.
    const anchor=a.clone().lerp(b,.04);
    for(let i=0;i<3;i++) {
      tube(t=>{
        const p=anchor.clone().lerp(b,.01*i).addScaledVector(w,.0077*cos(t*TAU));
        p.z+=.0077*sin(t*TAU);
        return p;
      },10,.0033,0xd39957,b.clone().sub(a).normalize(),5);
    }
  }
  tube(t=>{
    const a=lerp(-.70,.70,t);
    return V(.014*sin(a),1.632+.014*cos(a),0);
  },9,.0068,0xbe8753,V(0,0,1));
}

export function createProp(){
  const root=new THREE.Group();
  root.name='벽걸이 직물';
  const face=batch(root,'Wool tapestry with a mountain lake at sunset',.98,0,tapestry());
  const trim=batch(root,'Folded indigo selvedge and stitched tabs',.94);
  const wool=batch(root,'Knotted linen fringe',.93);
  const wood=batch(root,'Turned walnut dowel',.57);
  const metal=batch(root,'Antiqued brass ferrules and pin',.42,.59);
  const cord=batch(root,'Twisted hemp suspension cord',.9);
  hanging(face,trim);
  fringe(wool);
  pole(wood,metal);
  rope(cord);
  [face,trim,wool,wood,metal,cord].forEach(b=>b.finish());
  return root;
}
