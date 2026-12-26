import * as THREE from 'three';

// 지도 제작 도구함 | A travelling cartographer's case, in centimetres.
// The four leather feet rest at Y = 0. The lock and handle face +Z.
export const view=[.36,1.04,1];

// A small survey of an imaginary inlet, painted into a single mipmapped
// chart. Texture coordinates run directly from the top left of the paper.
function drawSurvey() {
  const W=800,H=488,data=new Uint8Array(W*H*4);
  const {PI,sin,cos,round,ceil,floor,hypot,min,max}=Math;
  let seed=723651;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const paper=[219,181,120], sea=[93,155,152], ink=[53,63,62], rust=[164,51,29], indigo=[37,81,91];
  function dot(x,y,c,a=1) {
    if(x<0||x>=W||y<0||y>=H)return;
    const k=4*(x+y*W);
    for(let i=0;i<3;i++)data[k+i]=data[k+i]*(1-a)+c[i]*a;
    data[k+3]=255;
  }
  function nib(x,y,r,c,a=1){
    for(let j=ceil(y-r);j<=floor(y+r);j++) for(let i=ceil(x-r);i<=floor(x+r);i++)
      if((i-x)**2+(j-y)**2<=r*r)dot(i,j,c,a);
  }
  function stroke(p,q,c,w=1,a=1){
    const n=ceil(hypot(p[0]-q[0],p[1]-q[1]))||1;
    for(let i=0;i<=n;i++)nib(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,w,c,a);
  }
  function trace(poly,c,w=1,a=1,closed=false){
    for(let i=1;i<poly.length;i++)stroke(poly[i-1],poly[i],c,w,a);
    if(closed)stroke(poly[poly.length-1],poly[0],c,w,a);
  }
  function fill(poly,c) {
    for(let y=0;y<H;y++){
      const x=[];
      for(let i=0;i<poly.length;i++){
        const [p,q]=poly[i],[s,t]=poly[(i+1)%poly.length];
        if((q<=y&&t>y)||(q>y&&t<=y))x.push(p+(y-q)*(s-p)/(t-q));
      }
      x.sort((a,b)=>a-b);
      for(let j=0;j<x.length;j+=2)for(let i=ceil(x[j]);i<=x[j+1];i++)dot(i,y,c);
    }
  }
  function circle(x,y,r,c,w=1) {
    trace(Array.from({length:72},(_,i)=>[x+r*cos(i*PI/36),y+r*sin(i*PI/36)]),c,w,1,true);
  }
  function jitter(p,q,depth){
    if(depth===0)return [p];
    const r=(rand()-.5)*.59;
    const mid=[(p[0]+q[0])*.5+r*(q[1]-p[1]),(p[1]+q[1])*.5-r*(q[0]-p[0])];
    return [...jitter(p,mid,depth-1),...jitter(mid,q,depth-1)];
  }
  for(let y=0;y<H;y++) for(let x=0;x<W;x++)dot(x,y,sea);
  const shores=[
    [[-12,-8],[582,-14],[533,69],[495,92],[413,65],[375,112],[344,171],[271,188],
      [287,232],[238,257],[216,215],[166,216],[128,287],[82,339],[-12,312]],
    [[824,206],[745,254],[682,220],[628,264],[643,325],[563,357],[506,339],[475,404],
      [416,382],[383,433],[319,417],[286,500],[815,506]],
    [[389,226],[433,166],[482,162],[503,201],[470,268],[406,305],[367,272]],
    [[235,324],[270,311],[312,343],[282,370],[219,359]],
    [[530,250],[566,212],[590,227],[571,254],[539,279]],
    [[633,155],[659,130],[682,141],[677,170],[649,191]]
  ];
  for(const island of shores){
    let outline=[];
    island.forEach((p,i)=>outline.push(...jitter(p,island[(i+1)%island.length],3)));
    trace(outline,[145,186,151],13,.44,true);
    trace(outline,[183,200,153],6,.67,true);
    fill(outline,paper);
    trace(outline,indigo,1.9,1,true);
  }
  for(let i=0;i<10;i++){
    const x=48+i*78;
    stroke([x,19],[x,468],indigo,.94,.19);
  }
  for(let i=0;i<6;i++)stroke([18,54+i*76],[782,54+i*76],indigo,.88,.22);
  for(const [x,y] of [[108,85],[172,137],[716,329],[599,401],[334,69],[433,207]]){
    for(let i=0;i<5;i++){
      const u=x-24+rand()*52,v=y-10+rand()*30,r=7+rand()*10;
      fill([[u-r,v+1],[u,v-r],[u+4,v+1]],[142,106,64]);
      trace([[u-r,v],[u,v-r],[u+r,v]],ink,1.1);
    }
  }
  const trail=[[187,227],[209,288],[321,266],[369,329],[470,311],[520,270],[523,187],[647,181]];
  for(let i=1;i<trail.length;i++){
    const p=trail[i-1],q=trail[i],n=round(hypot(q[0]-p[0],q[1]-p[1])/13);
    for(let j=0;j<n;j++) {
      const point=t=>[p[0]+(q[0]-p[0])*t/n,p[1]+(q[1]-p[1])*t/n];
      stroke(point(j),point(j+.53),rust,2.7);
    }
  }
  for(const i of [0,3,7]){
    const [x,y]=trail[i];
    nib(x,y,10,rust);nib(x,y,5,[248,211,144]);
  }
  const cx=126,cy=394;
  circle(cx,cy,47,ink,2);circle(cx,cy,41,paper,1.3);
  for(let i=0;i<8;i++){
    const a=PI*i*.25,len=i%2?37:67;
    const p=[cx,cy],q=[cx+len*cos(a),cy+len*sin(a)];
    for(const s of [-1,1]){
      const b=[cx+17*cos(a+s*PI/8),cy+17*sin(a+s*PI/8)];
      fill([p,q,b],s===1?i%2?indigo:rust:[252,213,142]);
      trace([p,q,b],ink,1.2,1,true);
    }
  }
  nib(cx,cy,5,ink);
  for(let i=0;i<8;i++){
    const x=537+i*23;
    fill([[x,430],[x+23,430],[x+23,440],[x,440]],i%2?paper:ink);
  }
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const b=min(x,y,W-1-x,H-1-y);
    if(b<=18)dot(x,y,paper);
    if(b===8||b===18||b===19)dot(x,y,ink);
    const patina=.967+sin(x*.021+y*.032)*.046+cos(x*.093-y*.035)*.021+rand()*.029-.19*max(0,1-b/19);
    const k=4*(x+y*W);
    for(let j=k;j<k+3;j++)data[j]=min(255,data[j]*patina);
  }
  const texture=new THREE.DataTexture(data,W,H,THREE.RGBAFormat);
  texture.name='Hand inked coastal chart';
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

export function createProp(){
  const root=new THREE.Group(); root.name='지도 제작 도구함'; root.scale.setScalar(.01);
  const {sin,cos,PI,abs,hypot,min,max}=Math,TAU=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1);
  const add=(p,q,t=1)=>p.clone().addScaledVector(q,t);
  const sub=(p,q)=>p.clone().sub(q);
  const same=p=>p;
  const C=c=>new THREE.Color(c);
  const shade=(c,t)=>c.clone().multiplyScalar(t);
  const walnut=C(0x773d24), trim=C(0xa26439), dark=C(0x44261e), edge=C(0xb07445);
  const leather=C(0x793325), oxblood=C(0x512022), brass=C(0xd3943c), polished=C(0xffcd69), tarnish=C(0x845026);
  const slate=C(0x273848), nickel=C(0xbac5c4), red=C(0xc63221), blue=C(0x15576c);
  const cream=C(0xe7c784), felt=C(0x135557), feltDark=C(0x0c343b);
  const materials=[];
  function mat(name,roughness,metalness=0){
    const m={name,roughness,metalness,p:[],c:[],uv:[]};
    materials.push(m);return m;
  }
  const timber=mat('Oiled walnut and boxwood scale',.63);
  const hide=mat('Saddle leather bindings',.66);
  const gold=mat('Brushed yellow brass',.35,.64);
  const metal=mat('Nickel steel and blued instrument tips',.32,.7);
  const cloth=mat('Sea green wool baize',.91);
  const paint=mat('Painted enamel, ink and ivory',.47);
  function tri(m,a,b,c,ca,cb=ca,cc=ca){
    const x=sub(b,a),z=sub(c,a),d=x.length(),area=x.clone().cross(z).length();
    if(area<1e-8)return;
    m.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    for(const k of [ca,cb,cc])m.c.push(k.r,k.g,k.b);
    m.uv.push(0,0,d*.01,0,.01*x.dot(z)/d,.01*area/d);
  }
  function quad(m,a,b,c,d,f,g=f,h=g,i=f){
    tri(m,a,b,c,f,g,h);tri(m,a,c,d,f,h,i);
  }
  const tilt=.305, ca=cos(tilt),sa=sin(tilt);
  const lid=p=>V(p.x,8.45+(13.8-p.z)*ca+p.y*sa,-13.8-(13.8-p.z)*sa+p.y*ca);
  const front=p=>V(p.x,4.35-p.z,14+p.y);
  const lidN=V(0,sa,ca);
  const shift=(x,z,turn=0)=>p=>V(x+cos(turn)*p.x+sin(turn)*p.z,p.y,z-sin(turn)*p.x+cos(turn)*p.z);
  function rectangle(x,z,w,d,b) {
    const a=w/2,c=d/2;
    return [[x-a+b,z-c],[x+a-b,z-c],[x+a,z-c+b],[x+a,z+c-b],
      [x+a-b,z+c],[x-a+b,z+c],[x-a,z+c-b],[x-a,z-c+b]];
  }
  function solid(m,c,area,bot,top,b,xf=same){
    const pts=area.slice();
    if(THREE.ShapeUtils.area(pts.map(([x,z])=>new THREE.Vector2(x,z)))<0)pts.reverse();
    const cap=pts.map(([x,z],i)=>{
      const [ax,az]=pts[(i+pts.length-1)%pts.length],[bx,bz]=pts[(i+1)%pts.length];
      const u=hypot(x-ax,z-az),v=hypot(x-bx,z-bz),dx=(az-z)/u+(z-bz)/v,dz=(x-ax)/u+(bx-x)/v;
      const f=min(b,u*.38,v*.38)/max(.47,.5*(dx*dx+dz*dz));
      return [x+dx*f,z+dz*f];
    });
    const at=(q,y)=>q.map(([x,z])=>xf(V(x,y,z)));
    const foot=at(cap,bot),lo=at(pts,bot+b),hi=at(pts,top-b),face=at(cap,top);
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(cap.map(([x,z])=>new THREE.Vector2(x,z)),[])){
      tri(m,foot[i],foot[j],foot[k],shade(c,.67));
      tri(m,face[k],face[j],face[i],shade(c,.96),shade(c,1.047),c);
    }
    for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length;
      quad(m,foot[i],lo[i],lo[j],foot[j],shade(c,.51),shade(c,.72));
      quad(m,lo[i],hi[i],hi[j],lo[j],shade(c,.72),shade(c,.91));
      quad(m,hi[i],face[i],face[j],hi[j],shade(c,.92),shade(c,1.28));
    }
  }
  const box=(m,c,x,z,w,d,bottom,top,b=.1,cut=.2,xf=same)=>solid(m,c,rectangle(x,z,w,d,cut),bottom,top,b,xf);
  function frame(m,c,w,d,y0,y1,thick,bevel,xf=same){
    const rows=[[0,y0],[0,y1-bevel],[bevel,y1],[thick-bevel,y1],[thick,y1-bevel],[thick,y0],[0,y0]];
    const frames=rows.map(([s,y])=>rectangle(0,0,w-s*2,d-s*2,max(.13,1.05-.54*s)).map(([x,z])=>xf(V(x,y,z))));
    const tint=[.67,1,1.21,.94,.7,.43,.67];
    for(let j=0;j<6;j++)for(let i=0;i<8;i++){
      const k=(i+1)%8;
      quad(m,frames[j][i],frames[j+1][i],frames[j+1][k],frames[j][k],shade(c,tint[j]),shade(c,tint[j+1]));
    }
  }
  function turn(m,c,origin,axis,profile,n=16){
    const u=axis.clone().cross(abs(axis.z)<.89?Z:X).normalize(),w=u.clone().cross(axis);
    function at(i,j){
      const [r,h]=profile[j],a=TAU*i/n;
      return add(add(add(origin,u,cos(a)*r),w,sin(a)*r),axis,h);
    }
    for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){
      const l=shade(c,profile[j][2]??1),r=shade(c,profile[j+1][2]??1);
      quad(m,at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),l,r);
    }
  }
  const cap=(m,c,p,axis,r,h,n=12)=>turn(m,c,p,axis,[[0,0],[r,0,.54],[r,h*.74],[r*.82,h,1.28],[0,h,.97]],n);
  const stud=(p,axis=Y,r=.23)=>cap(gold,polished,p,axis,r,r*.68,8);
  function loop(p,axis,r,h,m=gold,c=brass,n=24){
    const rows=Array.from({length:9},(_,i)=>[r+h*cos(i*PI/4),h*sin(i*PI/4),.94+.22*cos(i*PI/4)]);
    turn(m,c,p,axis,rows,n);
  }
  // The lower tray and shallow hinged lid have matching rounded corners.
  box(timber,walnut,0,0,43,28,.47,6.76,.41,.97);
  frame(timber,trim,43,28,6.35,8.43,1.55,.21);
  frame(timber,dark,43.08,28.08,1.38,1.95,.23,.075);
  frame(timber,dark,43.06,28.06,6.02,6.42,.23,.071);
  frame(gold,brass,42.21,27.21,8.38,8.49,.19,.035);
  box(cloth,feltDark,0,0,40.07,25.11,6.42,6.95,.13,.5);
  box(timber,walnut,0,0,43,28,-3.53,-1.51,.35,1.04,lid);
  frame(timber,trim,43,28,-1.82,.13,1.67,.23,lid);
  frame(gold,brass,42.28,27.28,.067,.2,.17,.04,lid);
  frame(hide,oxblood,42.64,27.64,-3.74,-3.48,.93,.091,lid);
  box(cloth,felt,0,0,39.82,24.86,-1.75,-1.09,.14,.44,lid);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      box(hide,dark,18.32*s,11.44*t,3.38,2.23,0,.58,.13,.44);
      const corner=[[17.12,14.13],[17.12,13.23],[20.45,13.17],[20.69,12.87],[20.71,10.24],[21.61,10.24],[21.61,13.05],[20.54,14.13]];
      const plate=corner.map(([x,z])=>[x*s,z*t]);
      solid(gold,brass,plate,.75,2.87,.139);
      solid(gold,brass,plate,6.06,8.51,.119);
      solid(gold,brass,plate,-3.31,.19,.11,lid);
      for(const y of [1.9,7.22]){
        stud(V(s*18.51,y,t*14.12),V(0,0,t));
        stud(V(s*21.603,y,t*11.46),V(s,0,0));
      }
      stud(lid(V(s*18.62,-1.52,t*14.123)),V(0,-ca*t,sa*t));
      stud(lid(V(s*21.606,-1.52,t*11.39)),V(s,0,0));
    }
    // Hinges use alternating rolled knuckles, with two visible hinge leaves.
    for(let j=0;j<3;j++){
      const x=12.8*s-2.3+1.53*j;
      cap(gold,j===1?tarnish:brass,V(x,8.4,-13.57),X,.552,1.49,12);
    }
    box(gold,brass,12.8*s,12.57,4.6,2.35,.091,.326,.07,.17,lid);
    for(const a of [-1,1])stud(lid(V(12.8*s+a*1.51,.312,12.2)),lidN,.18);
    // The two locking catches line up with the top edge of the open lid.
    box(gold,tarnish,12.2*s,-1.31,3.18,4.47,-.1,.4,.12,.34,front);
    box(gold,brass,12.2*s,-1.84,2.34,3.65,.3,.85,.135,.42,front);
    box(gold,polished,12.2*s,-.73,2.87,.66,.71,1.12,.12,.15,front);
    cap(metal,slate,front(V(12.2*s,.84,-2.45)),Z,.43,.07,10);
    stud(front(V(12.2*s,.91,-2.45)),Z,.15);
    box(gold,brass,12.2*s,-13.76,2.7,.88,-2.64,.16,.13,.21,lid);
    // Handle feet and saddle-stitched leather pull.
    box(hide,oxblood,s*6.55,.56,2.69,3.26,-.09,.42,.14,.47,front);
    box(gold,brass,s*6.55,.56,2.04,2.47,.37,.89,.17,.28,front);
    for(const y of [-.28,1.36])stud(front(V(s*6.55,.88,y)),Z,.22);
    cap(gold,brass,V(s*6.55,2.81,15.4),Y,.49,1.8);
  }
  const pull=[[-7.1,15.01],[-5.97,14.89],[-4.8,17.25],[4.8,17.25],[5.97,14.89],[7.1,15.01],
    [5.92,18.19],[4.82,18.88],[-4.82,18.88],[-5.92,18.19]];
  solid(hide,leather,pull,2.87,4.61,.24);
  box(hide,dark,0,18.052,8.61,1.94,2.61,4.89,.24,.55);
  for(const s of [-1,1])box(gold,brass,s*4.13,18.032,.48,2.04,2.57,4.94,.11,.17);
  // Hand planing marks on the front rail and rear of the lid.
  for(let j=0;j<16;j++){
    const x=-19+(j*17.1)%32,z=1.73-3.51*((j*7)%15)/15;
    tri(timber,front(V(x,.017,z)),front(V(x+2,.017,z+.064)),front(V(x+4.8,.017,z-.12)),j%3?shade(walnut,.64):trim);
    tri(timber,lid(V(x,-3.553,z*5)),lid(V(x+5,-3.553,z*5-.05)),lid(V(x+3,-3.553,z*5+.1)),shade(walnut,.65));
  }

  // Survey sheet with a slight rolled edge beneath four leather corner tabs.
  const paperXYZ=[],uv=[],faces=[];
  for(let j=0;j<=16;j++)for(let i=0;i<=28;i++){
    const u=i/28,v=j/16;
    const y=-.9+.033*sin(9*u+3*v)+.02*sin(24*u-12*v)+.11*(abs(2*u-1)**10+abs(2*v-1)**10);
    const p=lid(V((u-.5)*37.7+.057*sin(v*22),y,(v-.5)*22.97+.074*sin(u*36)));
    paperXYZ.push(p.x,p.y,p.z);uv.push(u,v);
    const a=j*29+i;
    if(j<16&&i<28)faces.push(a,a+29,a+1,a+1,a+29,a+30);
  }
  const pg=new THREE.BufferGeometry();
  pg.setAttribute('position',new THREE.Float32BufferAttribute(paperXYZ,3));
  pg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  pg.setIndex(faces);pg.computeVertexNormals();
  const paperMat=new THREE.MeshStandardMaterial({map:drawSurvey(),roughness:.84,color:0xeae9dc});
  paperMat.name='Hand inked chart on rag paper';
  const paper=new THREE.Mesh(pg,paperMat);
  paper.name='Coastal survey';root.add(paper);
  for(const a of [-1,1])for(const b of [-1,1]){
    solid(hide,leather,[[15.36,12.29],[17.63,12.29],[19.84,10.07],[19.84,7.83]].map(([x,z])=>[a*x,b*z]),-1.02,-.36,.083,lid);
    stud(lid(V(a*18.05,-.352,b*10.54)),lidN,.27);
  }
  // Divided baize tray, shallow enough to leave every tool accessible.
  for(const [x,w] of [[-12.18,14.72],[-1.23,6.26],[10.94,17.22]]){
    box(cloth,felt,x,-2.39,w,19.51,6.85,7.12,.113,.39);
  }
  for(const x of [-4.65,2.19])box(timber,trim,x,-2.38,.47,20.36,6.74,8.05,.088,.126);
  box(timber,trim,0,7.79,40.07,.47,6.66,8.05,.08,.147);
  // Identical leather stays are anchored on the side rails.
  for(const s of [-1,1]){
    const stay=p=>V(20.55*s+p.y*s,8.27-p.z, -3.6+p.x*s);
    solid(hide,leather,[[-.66,0],[.78,0],[-11.37*s,-8.55],[-12.97*s,-8.55]],-.17,.17,.073,stay);
    stud(V(20.718*s,8.43,-3.68),V(s,0,0),.29);
    stud(V(20.718*s,16.53,-15.45),V(s,0,0),.29);
  }
  // A brass-capped boxwood rule, engraved at three scale intervals.
  box(timber,C(0xc9914f),0,10.18,37.77,3.54,6.95,7.85,.126,.24);
  for(const s of [-1,1])box(gold,brass,s*18.23,10.18,1.47,3.65,6.92,7.91,.087,.18);
  for(let i=0;i<=100;i++){
    const x=-16.5+.33*i,l=i%10===0?1.82:i%5===0?1.31:.67,w=i%5===0?.057:.032;
    quad(paint,V(x-w,7.868,8.65),V(x-w,7.868,8.65+l),V(x+w,7.868,8.65+l),V(x+w,7.868,8.65),dark);
  }
  box(paint,tarnish,0,11.29,33.52,.118,7.84,7.88,.009,.022);
  cap(metal,slate,V(18.23,7.914,10.16),Y,.44,.04);
  loop(V(18.23,7.974,10.16),Y,.48,.07,gold,polished,12);
  // Brass drawing dividers with a turned screw feed and steel needle points.
  const cx=-12.14;
  cap(gold,tarnish,V(cx,7.11,-8.31),Y,1.97,.5,20);
  for(const s of [-1,1]){
    const leg=p=>V(cx+s*.52+p.x*cos(.313)+p.z*sin(.313)*s,p.y,-8.26+p.z*cos(.313)-p.x*sin(.313)*s);
    solid(gold,brass,[[-.81,.1],[.81,.1],[.66,3.9],[.49,5.02],[.53,10.46],[.34,11.75],[-.34,11.75],[-.53,10.46],[-.49,5],[-.66,3.9]],
      7.11,8.2,.124,leg);
    box(gold,polished,0,4.68,.28,6.91,8.175,8.29,.042,.09,leg);
    const along=V(s*sin(.313),0,cos(.313));
    cap(metal,slate,leg(V(0,7.63,10.47)),along,.689,1.87);
    cap(gold,polished,leg(V(0,7.63,11.14)),along,.737,.49);
    turn(metal,nickel,leg(V(0,7.63,12.22)),along,[[0,0],[.47,0],[.297,1.46],[.047,3.51],[0,3.52]],10);
    stud(leg(V(0,8.217,6.46)),Y,.29);
  }
  cap(metal,nickel,V(cx-3.98,7.68,-2.23),X,.171,8.01);
  turn(gold,brass,V(cx,7.67,-2.23),X,[[0,-.59],[.49,-.59],[.89,-.39],[.89,.39],[.49,.59],[0,.59]],14);
  cap(gold,tarnish,V(cx,7.87,-11.97),Z,.485,3.2);
  for(let j=0;j<4;j++)cap(gold,polished,V(cx,7.87,-11.95+j*.41),Z,.551,.24);
  cap(gold,brass,V(cx,8.12,-8.31),Y,1.725,.48,24);
  cap(metal,slate,V(cx,8.58,-8.31),Y,1.117,.24,16);
  cap(gold,polished,V(cx,8.8,-8.31),Y,.727,.24);
  box(metal,tarnish,cx,-8.31,1.01,.124,9.025,9.069,.009,.03);
  // Two sharpened drafting pencils held by one short leather keeper.
  for(const s of [-1,1]){
    const x=-1.22+s*1.37;
    cap(paint,s===1?red:slate,V(x,7.89,-11.41),Z,.78,15.4,6);
    cap(gold,brass,V(x,7.89,-11.6),Z,.79,1.38,10);
    cap(gold,polished,V(x,7.89,-10.41),Z,.813,.22,10);
    turn(timber,cream,V(x,7.89,3.83),Z,[[.766,0],[.191,2.04]],6);
    turn(paint,s===1?red:slate,V(x,7.89,5.84),Z,[[.2,0],[.04,.67],[0,.67]],6);
  }
  box(hide,leather,-1.22,-3.17,5.94,1.87,8.439,8.91,.126,.23);
  for(const s of [-1,1]){
    stud(V(-1.22+s*2.54,8.9,-3.17),Y,.22);
    box(hide,oxblood,-1.22+s*2.69,-3.17,.49,1.87,7.03,8.61,.111,.14);
  }
  // Pocket compass, pivoting two-colour needle and sighting ring.
  const face=V(10.92,7.11,.259),onFace=(a,r,y)=>add(face,V(cos(a)*r,y,sin(a)*r));
  const center=h=>add(face,Y,h);
  loop(V(10.92,7.64,-9.57),Y,1.83,.36);
  cap(gold,brass,V(10.92,7.92,-8.26),Z,.89,2.53,16);
  turn(gold,brass,face,Y,[[0,0],[6.34,0,.48],[6.97,.48,.67],[6.97,1.45],[6.57,1.98,1.34],[5.92,1.98],[5.57,1.51,.62],[0,1.51]],48);
  cap(paint,cream,center(1.494),Y,5.64,.102,48);
  loop(center(1.695),Y,5.637,.126,gold,tarnish,36);
  for(let i=0;i<48;i++){
    const a=TAU*i/48,q=i%6===0?.035:.016,r=i%6===0?4.36:i%3===0?4.68:4.98;
    quad(paint,onFace(a-q,5.37,1.62),onFace(a-q,r,1.62),onFace(a+q,r,1.62),onFace(a+q,5.37,1.62),slate);
  }
  for(let i=0;i<8;i++){
    const a=TAU*i/8,l=i%2===0?4.33:3.23;
    for(const s of [1,-1]){
      const p=onFace(a,l,1.66),q=onFace(a+s*.3927,1.44,1.66);
      tri(paint,center(1.66),s===1?q:p,s===1?p:q,s===1?blue:slate);
    }
  }
  for(const s of [-1,1]){
    const ptr=shift(face.x,face.z,.549);
    const a=ptr(V(-.732,8.931,0)), b=ptr(V(.732,8.931,0)), t=ptr(V(0,9.057,s*4.985)), p=ptr(V(0,9.545,0));
    const c=s===1?nickel:red;
    tri(paint,a,s>0?t:p,s>0?p:t,shade(c,.8));
    tri(paint,b,s>0?p:t,s>0?t:p,shade(c,1.18));
  }
  cap(gold,brass,center(1.792),Y,.677,.84);
  stud(center(2.611),Y,.369);
  // Cobalt and vermilion watercolour wells in the two upper corners.
  for(const s of [-1,1]){
    const p=V(10.92+s*5.84,7.06,-9.61);
    cap(metal,slate,p,Y,1.862,1.42);
    loop(add(p,Y,1.4),Y,1.544,.224,gold,brass,16);
    cap(paint,s===1?red:blue,add(p,Y,1.414),Y,1.364,.132,16);
  }
  for(const m of materials){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:m.roughness,metalness:m.metalness});
    material.name=m.name;
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
