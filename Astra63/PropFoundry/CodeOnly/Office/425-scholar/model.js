import * as THREE from 'three';

// 필사 책상 — trestle writing desk. The copyist sits on the +Z side.
// The lectern lip is 76 cm above the floor and the horizontal ink shelf is 96 cm.
export const view=[.53,.59,1];

function sequence(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

function finishMap(data,w,h,name){
  const map=new THREE.DataTexture(data,w,h);
  map.name=name;
  map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

function oakGrain(){
  const w=512,h=192,rgba=new Uint8Array(w*h*4);
  const {sin,cos,pow}=Math;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=6.2831853*i/w,y=6.2831853*j/h;
    const wave=y+.064*sin(x+sin(3*y))+.018*cos(4*x-y)+.006*sin(11*x+4*y);
    const cell=15*wave+1.81*sin(wave*4)+.64*sin(wave*7+x);
    const shade=.84+.084*cos(4*wave)+.026*sin(12*wave)
      -.17*pow(.5+.5*cos(cell),7)*(.56+.44*sin(2*x+4*y))
      +.064*pow(.5+.5*cos(cell-1.2),4)-.059*pow(.5+.5*sin(4*cell),5);
    const p=4*(j*w+i);
    rgba[p]=rgba[p+1]=rgba[p+2]=Math.min(255,Math.round(shade*255));rgba[p+3]=255;
  }
  const map=finishMap(rgba,w,h,'Fiddleback figure • sawn chestnut');
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}

// The two leaves share a procedural illuminated herbal. All marks are dots,
// brush strokes and broken pen strokes. No fonts or external images are used.
function herbal(){
  const w=768,h=512,paper=new Uint8Array(w*h*4);
  const rand=sequence(2053), {sin,cos,max,min,floor,ceil,sqrt,pow,PI}=Math;
  function ink(x,y,rgb,alpha=1){
    if(x<0||x>=w||y<0||y>=h)return;
    const k=4*(x+(h-1-y)*w);
    for(let j=0;j<3;j++)paper[k+j]=Math.round(paper[k+j]*(1-alpha)+rgb[j]*alpha);
    paper[k+3]=255;
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const dx=Math.abs(x-w*.5)/384,dy=Math.abs(y-h*.5)/256;
    const value=1-.22*Math.exp(-dx*13)-.085*pow(dx,9)-.09*pow(dy,12)
      +.013*sin(x*.122+7*cos(y*.012))+.026*(rand()-.5);
    ink(x,y,[249*value,224*value,168*value]);
  }
  function dot(x,y,r,hue,alpha=1){
    for(let i=floor(x-r);i<=ceil(x+r);i++)for(let j=floor(y-r);j<=ceil(y+r);j++){
      const d=Math.hypot(i-x,j-y);
      if(d<r+.49)ink(i,j,hue,min(1,r+.5-d)*alpha);
    }
  }
  function stroke(x1,y1,x2,y2,r,c,a=1){
    const count=ceil(Math.hypot(x1-x2,y1-y2))+1;
    for(let i=0;i<=count;i++)dot(x1+(x2-x1)*i/count,y1+(y2-y1)*i/count,r,c,a);
  }
  const sienna=[155,58,37], sepia=[84,58,43], gold=[195,131,52],pine=[54,91,65],teal=[36,89,97];
  function script(x,y,width,c){
    let cursor=x;
    while(cursor<x+width-12){
      const count=floor(2+rand()*8);
      for(let j=0;j<count && cursor<x+width-3;j++){
        const d=3+rand()*4,t=y+rand()*3;
        stroke(cursor,t,cursor+d*.63,t-4-rand()*6,1.38,c,.82);
        stroke(cursor+d*.45,t-3,cursor+d,t,1.06,c,.9);
        cursor+=d;
      }
      cursor+=6+rand()*7;
    }
  }
  for(const left of [25,419]){
    for(const y of [27,477]){
      stroke(left,y,left+316,y,1.4,gold);
      stroke(left,y+5,left+316,y+5,.8,sienna);
    }
    for(const x of [left+1,left+315]) stroke(x,27,x,482,1.15,gold);
  }
  // Botanical specimen on the verso, rubric and two columns on the recto.
  script(91,64,193,sienna);
  for(let j=0;j<4;j++)script(51,400+j*18,j===3?168:268,j===0?teal:sepia);
  function leaf(x,y,a,len,r){
    const dx=cos(a),dy=sin(a);
    for(let i=0;i<=len;i++){
      const t=i/len, b=sin(t*PI)*r;
      const px=x+dx*i-dy*b*.33,py=y+dy*i+dx*b*.33;
      stroke(px,py,px-dy*b,py+dx*b,1.12,pine);
      stroke(px,py,px+dy*b,py-dx*b,1.10,[103,131,70]);
    }
    stroke(x,y,x+dx*len*.82,y+dy*len*.82,.95,[192,180,82]);
  }
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const x=175+j*6, y=316-j*62-(side===1?23:0);
      const ex=x+side*(73-j*9), ey=y-50;
      stroke(x,y,ex,ey,2.6,pine);
      leaf(ex,ey,side===1?-.44:-2.72,54-j*5,14);
      leaf(ex-side*20,ey+13,side===1?-1.36:-1.83,46,10);
      leaf(ex-side*12,ey+12,side===1?.27:-3.40,43,10);
      if(j%2===0)for(let k=0;k<3;k++){
        const a=2*PI*k/3;
        dot(ex+cos(a)*9,ey+sin(a)*9,8,sienna);
        dot(ex+cos(a)*9-2,ey+sin(a)*9-2,3,[234,124,54]);
      }
    }
  }
  stroke(170,367,193,124,3.3,pine);
  leaf(192,144,-1.45,59,15);
  for(let i=0;i<2;i++){
    const x=440+i*146;
    script(x+3,67,114,sienna);
    for(let j=0;j<21;j++){
      const y=97+j*18;
      const small=(i===0&&j<4)||(i===1&&j>=11&&j<14);
      const n=small?59:0;
      script(x+n,y,(j===20?87:130)-n,(j===10||j===16)?sienna:sepia);
    }
    const y=i===0?87:285;
    for(let j=0;j<54;j++)stroke(x,y+j,x+46,y+j,.9,i===0?sienna:teal);
    for(let j=0;j<35;j++){
      const a=j*.162;
      dot(x+23+14*cos(a),y+25+18*sin(a),3.7,[243,193,93]);
    }
    stroke(x+16,y+12,x+16,y+43,3.1,[243,212,143]);
  }
  const map=finishMap(paper,w,h,'Hand inked herbal • vellum spread');
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function createProp(){
  const group=new THREE.Group(); group.name='필사 책상';
  const rand=sequence(425);
  const {PI,sin,cos,abs,max,min,pow,sqrt}=Math;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const plus=(p,d,t)=>p.clone().addScaledVector(d,t);
  const sub=(p,q)=>p.clone().sub(q);
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  const col=(v,k=1)=>(v.isColor?v.clone():new THREE.Color(v)).multiplyScalar(k);
  const batches=[];
  function batch(name,metalness,roughness,map=null){
    const b={mat:new THREE.MeshStandardMaterial({name,metalness,roughness,map,vertexColors:true}),p:[],c:[],n:[],uv:[]};
    batches.push(b);
    return b;
  }
  const wood=batch('Burnished chestnut and walnut',.02,.62,oakGrain());
  const trim=batch('End grain and dowels',.01,.74);
  const brass=batch('Aged satin brass • studs and drawer bails',.65,.37);
  const leather=batch('Bottle green hide and russet bookbinding',.02,.57);
  const paper=batch('Vellum edges, rolls and the quill',0,.72);
  const pages=batch('Painted herbal • ink on vellum',0,.79,herbal());
  const crock=batch('Midnight blue glazed stoneware',.22,.21);
  const cord=batch('Dyed linen ties and bookmark',0,.79);
  const walnut=0x69402f,chestnut=0x985737,honey=0xc0824b,deep=0x452c24;
  const gold=0xd8a052,pale=0xf4c575,old=0x8b562c,red=0x982f28;
  function tri(b,a,d,e,c,hint,uv){
    const n=sub(d,a).cross(sub(e,a));
    if(n.lengthSq()<1e-19)return;
    n.normalize();
    const flip=n.dot(hint)<0;
    if(flip)n.negate();
    const pts=[a,d,e];
    for(const i of flip?[0,2,1]:[0,1,2]){
      const p=pts[i],h=Array.isArray(c)?c[i]:c,t=h.isColor?h:col(h);
      b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);b.c.push(t.r,t.g,t.b);
      if(uv)b.uv.push(...uv[i]);else b.uv.push(p.x+p.z*.23,p.y+p.z*.94);
    }
  }
  function quad(b,a,d,e,f,c,hint,uv){
    tri(b,a,d,e,Array.isArray(c)?[c[0],c[1],c[2]]:c,hint,uv?[uv[0],uv[1],uv[2]]:null);
    tri(b,a,e,f,Array.isArray(c)?[c[0],c[2],c[3]]:c,hint,uv?[uv[0],uv[2],uv[3]]:null);
  }
  function cap(b,points,p,c,n){
    for(let i=0;i<points.length;i++)tri(b,points[i],points[(i+1)%points.length],p,c,n);
  }
  const rect=(w,h,b=0)=>{
    const x=w*.5,y=h*.5;
    if(!b)return [[-x,-y],[x,-y],[x,y],[-x,y]];
    return [[-x+b,-y],[x-b,-y],[x,-y+b],[x,y-b],[x-b,y],[-x+b,y],[-x,y-b],[-x,-y+b]];
  };
  // Bevelled solid from a planar pattern. Grain follows local U, or V on
  // an upright. The back and the end-grain edges are also finished.
  function panel(b,p,u,v,n,path,thick,bev,c,vertical=false){
    const pts=path.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(pts))pts.reverse();
    const inner=pts.map((q,i)=>{
      const prev=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length];
      const a=q.clone().sub(prev).normalize(),d=next.clone().sub(q).normalize();
      const m=new THREE.Vector2(-a.y-d.y,a.x+d.x);
      return q.clone().addScaledVector(m,bev/max(.55,1+a.dot(d)));
    });
    const row=(arr,h)=>arr.map(q=>plus(plus(plus(p,u,q.x),v,q.y),n,h));
    const bot=row(inner,0),back=row(pts,bev),front=row(pts,thick-bev),top=row(inner,thick);
    const r0=rand(),r1=rand();
    const uv=q=>vertical?[r0+q.y,r1+q.x*2.4]:[r0+q.x,r1+q.y*2.4];
    const fuv=inner.map(uv);
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(inner,[])){
      const tex=[fuv[i],fuv[j],fuv[k]];
      tri(b,top[i],top[j],top[k],c,n,tex);
      tri(b,bot[i],bot[j],bot[k],col(c,.73),n.clone().negate(),tex);
    }
    for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length;
      const d=pts[j].clone().sub(pts[i]).normalize();
      const norm=plus(u.clone().multiplyScalar(d.y),v,-d.x);
      const start=r0+pts[i].x+pts[i].y, end=start+pts[i].distanceTo(pts[j]);
      const tex=[[start,r1],[end,r1],[end,r1+thick*2.5],[start,r1+thick*2.5]];
      quad(b,bot[i],bot[j],back[j],back[i],col(c,.76),norm,tex);
      quad(b,back[i],back[j],front[j],front[i],col(c,.86),norm,tex);
      quad(b,front[i],front[j],top[j],top[i],col(c,1.21),norm,tex);
    }
  }
  const box=(p,w,h,d,c,bev=.006,b=wood,vertical=false)=>
    panel(b,plus(p,Z,-d*.5),X,Y,Z,rect(w,h),d,bev,c,vertical);
  function lathe(b,p,n,profile,sides=12){
    const u=n.clone().cross(abs(n.y)>.95?Z:Y).normalize(),v=n.clone().cross(u);
    let ring,center;
    for(const [t,r,c] of profile){
      const centre=plus(p,n,t);
      const row=seq(sides,i=>{
        const a=i*2*PI/sides;
        return plus(plus(centre,u,r*cos(a)),v,r*sin(a));
      });
      if(ring){
        for(let i=0;i<sides;i++){
          const j=(i+1)%sides;
          quad(b,ring[i],ring[j],row[j],row[i],c,sub(ring[i],center));
        }
      }else cap(b,row,centre,c,n.clone().negate());
      ring=row;center=centre;
    }
    cap(b,ring,center,profile.at(-1)[2],n);
  }
  function stud(p,n,r,c=gold,b=brass){
    lathe(b,p,n,[[0,r,col(c,.58)],[r*.2,r,col(c,.72)],[r*.47,r*.82,col(c,1.28)],[r*.53,r*.51,c]],8);
  }
  function cordage(b,pts,r,c,guide=Z,sides=7,closed=false){
    const count=pts.length;
    const rows=pts.map((p,i)=>{
      const low=pts[closed?(i+count-1)%count:max(0,i-1)],high=pts[closed?(i+1)%count:min(i+1,count-1)];
      const d=sub(high,low).normalize(),v=d.clone().cross(guide).normalize(),u=v.clone().cross(d);
      const radius=Array.isArray(r)?r[i]:r;
      return seq(sides,k=>plus(plus(p,u,radius*cos(k*PI*2/sides)),v,radius*sin(k*PI*2/sides)));
    });
    for(let i=0;i<(closed?count:count-1);i++){
      const j=(i+1)%count;
      for(let k=0;k<sides;k++){
        const l=(k+1)%sides;
        quad(b,rows[i][k],rows[i][l],rows[j][l],rows[j][k],c,sub(rows[i][k],pts[i]));
      }
    }
    if(!closed){
      cap(b,rows[0],pts[0],c,sub(pts[0],pts[1]));
      cap(b,rows.at(-1),pts.at(-1),c,sub(pts.at(-1),pts.at(-2)));
    }
  }

  // Sawn trestles and pegged through tenons. The broad, curved sides recede
  // underneath the sloping case, leaving a clear space for the scribe's knees.
  const trestleEdge=[[.216,.095],[.218,.13],[.195,.156],[.159,.177],[.125,.205],[.102,.237],
    [.082,.276],[.073,.322],[.075,.382],[.086,.428],[.108,.472],[.139,.506],
    [.178,.532],[.223,.549],[.256,.558],[.27,.579],[.27,.623]];
  for(const s of [-1,1]){
    const x=.545*s,n=V(s,0,0);
    for(const z of [-.263,.248]) box(V(x,.013,z),.168,.026,.166,deep,.005);
    panel(wood,V(x-.09,0,-.012),Z,Y,X,
      [[-.367,.024],[.367,.024],[.367,.064],[.325,.107],[.288,.118],[-.288,.118],[-.325,.107],[-.367,.064]],
      .18,.009,0x905030);
    panel(wood,V(x-.059,0,-.031),Z,Y,X,
      [...trestleEdge,...trestleEdge.slice().reverse().map(([z,y])=>[-z,y])],.118,.008,0xa45f38,true);
    box(V(x,.122,-.031),.153,.039,.469,walnut,.008);
    box(V(x,.146,-.031),.143,.018,.435,honey,.004);
    box(V(x,.574,-.031),.153,.036,.568,walnut,.007);
    box(V(x,.604,-.031),.185,.039,.631,chestnut,.007);
    // The stretcher shoulders seat against the trestles and a wedge locks it.
    box(V(x+s*.095,.232,-.064),.101,.086,.091,0x854328,.006);
    panel(wood,V(x+s*.091,0,-.064),Z,Y,n,[[-.018,.169],[.018,.169],[.031,.311],[-.031,.311]],
      .023,.004,honey,true);
    for(const z of [-.158,.093])stud(V(x+s*.090,.605,z),n,.012,0x633b24,trim);
    for(const z of [-.263,.238])stud(V(x+s*.09,.067,z),n,.014,0xb57644,trim);
    for(const z of [-.202,.163]){
      const sideShape=[[.497,.432],[.497,.61],[.309,.61],[.309,.592],[.351,.578],
        [.391,.555],[.423,.524],[.448,.49],[.463,.447],[.466,.432]];
      panel(wood,V(0,0,z-.025),X,Y,Z,sideShape.map(([a,y])=>[s*a,y]),.05,.005,0x834b2c);
    }
  }
  box(V(0,.234,-.064),1.004,.128,.112,0x8a4c2b,.010);
  box(V(0,.288,-.064),1.004,.021,.119,0xb47640,.005);
  box(V(0,.204,-.008),.95,.013,.009,walnut,.002);
  box(V(0,.634,-.015),1.292,.045,.736,walnut,.008);
  box(V(0,.659,.324),1.248,.100,.069,deep,.005);
  box(V(0,.774,-.372),1.266,.309,.055,0x82462d,.007);
  box(V(0,.798,-.40),1.124,.156,.018,0x905434,.004);
  for(const s of [-1,1]){
    const n=V(s,0,0),x=.594*s;
    panel(wood,V(x,0,0),Z,Y,n,[[-.40,.632],[.356,.632],[.356,.718],[-.217,.922],[-.40,.922]],.05,.006,0x975635);
    panel(wood,V(x+s*.049,0,0),Z,Y,n,[[-.34,.682],[.285,.682],[.285,.715],[-.229,.881],[-.34,.881]],.010,.004,0x794329);
    for(const z of [-.342,.266])stud(V(x+s*.05,.658,z),n,.010,0x704127,trim);
    const dx=.294*s;
    box(V(dx,.663,.366),.567,.096,.031,0xb56a3c,.006);
    box(V(dx,.663,.383),.526,.068,.011,0x9b5733,.004);
    for(const e of [-1,1]){
      const p=V(dx+e*.055,.671,.389);
      stud(p,Z,.020,old);
      stud(plus(p,Z,.008),Z,.012,pale);
    }
    const arc=seq(13,i=>V(dx-.055*cos(i*PI/12),.671-.033*sin(i*PI/12),.401+.011*sin(i*PI/12)));
    cordage(brass,arc,.0065,gold,Z,8);
    for(const e of [-1,1])stud(V(dx+e*.243,.662,.389),Z,.008,0x704029,trim);
  }

  // Writing plane, local A across the desk, B uphill, F out of the surface.
  const slope=.314, flat=sqrt(1-slope*slope);
  const A=X,B=V(0,slope,-flat),F=V(0,flat,slope),origin=V(0,.858,.094);
  const desk=(x,b=0,h=0)=>plus(plus(plus(origin,A,x),B,b),F,h);
  function slab(b,x,v,h,w,d,t,bev,c,cut=0){
    panel(b,desk(x,v,h),A,B,F,rect(w,d,cut),t,bev,c);
  }
  slab(wood,0,0,-.046,1.402,.655,.046,.009,0xb87240,.019);
  slab(wood,0,.005,-.001,1.209,.577,.006,.002,0x713e29,.022);
  slab(leather,0,.005,.004,1.187,.558,.004,.0014,0x295a54,.018);
  slab(leather,0,.005,.0077,1.143,.521,.0012,.0004,0x9b8544,.017);
  slab(leather,0,.005,.0086,1.133,.511,.0014,.00045,0x275952,.016);
  // Retaining ledge and two brass hinge leaves on the front edge.
  slab(wood,0,-.293,-.002,1.056,.039,.036,.006,0x8e4c2c,.008);
  for(const s of [-1,1]){
    stud(desk(s*.491,-.293,.034),F,.010,gold);
    slab(brass,s*.58,-.302,-.001,.094,.040,.005,.0015,0xb38345,.006);
    lathe(brass,desk(s*.58-.050,-.324,.003),X,[[0,.009,old],[.007,.010,pale],[.093,.010,gold],[.100,.008,old]],10);
    for(const t of [-1,1])stud(desk(s*.58+.025*t,-.299,.004),F,.005,old);
  }
  const shelfY=.961;
  box(V(0,shelfY-.024,-.315),1.405,.048,.231,0xad6638,.007);
  box(V(0,shelfY+.015,-.417),1.397,.047,.026,walnut,.005);

  // Bound herbal. The text block rolls up over the sewing supports at the
  // gutter, and settles back down over the two cover boards at the fore-edges.
  const cx=-.036;
  slab(leather,cx,0,.0098,.798,.517,.019,.005,0x8d2b22,.012);
  slab(leather,cx,0,.026,.781,.503,.004,.0014,0xc18045,.01);
  slab(leather,cx,0,.0295,.767,.493,.003,.001,0x933124,.008);
  for(const sign of [-1,1]){
    const pagePoint=(u,v,l=1)=>{
      const a=.368*u+.004*l*sin(u*PI*.5);
      const edge=.473*(v-.5)+.0018*sin(8*u+sign)*u;
      const roll=.044*(1-Math.exp(-u*14))*Math.exp(-2.8*u);
      const centre=.022*pow(u,.55)+.021*(1-u);
      const height=.032+l*(centre+roll+.004*sin(PI*u)+.005*u*u*pow(abs(2*v-1),3));
      return desk(cx+sign*a,edge,height);
    };
    const gridU=[0,.013,.032,.063,.10,.146,.20,.28,.37,.48,.59,.70,.81,.91,.974,1];
    const gridV=[0,.12,.31,.5,.69,.87,1];
    const tex=(u,v)=>[.5+sign*u*.5,v];
    for(let j=1;j<gridU.length;j++)for(let k=1;k<gridV.length;k++){
      const a=gridU[j-1],d=gridU[j],e=gridV[k-1],f=gridV[k];
      quad(pages,pagePoint(a,e),pagePoint(d,e),pagePoint(d,f),pagePoint(a,f),0xffffff,F,
        [tex(a,e),tex(d,e),tex(d,f),tex(a,f)]);
    }
    const paperLayers=[0,.15,.30,.35,.57,.65,.85,.92,1];
    const paints=[0xb7824e,0xe5bb76,0x986239,0xefd397,0xbb8954,0xf3d69c,0xce9d59,0xffe5a4];
    for(let k=1;k<paperLayers.length;k++){
      const a=paperLayers[k-1],b=paperLayers[k],hue=paints[k-1];
      for(const v of [0,1])for(let i=1;i<gridU.length;i++){
        const u=gridU[i-1],q=gridU[i];
        quad(paper,pagePoint(u,v,a),pagePoint(q,v,a),pagePoint(q,v,b),pagePoint(u,v,b),
          hue,B.clone().multiplyScalar(2*v-1));
      }
      for(let i=1;i<gridV.length;i++){
        const u=gridV[i-1],q=gridV[i];
        quad(paper,pagePoint(1,u,a),pagePoint(1,q,a),pagePoint(1,q,b),pagePoint(1,u,b),hue,V(sign,0,0));
      }
    }
  }
  const bookmark=[
    desk(cx+.029,-.232,.041),desk(cx+.025,-.251,.045),desk(cx+.014,-.272,.043),
    desk(cx+.004,-.313,.041),desk(cx-.003,-.336,.037),V(cx-.010,.771,.445),
    V(cx-.013,.731,.450),V(cx-.007,.685,.445)
  ];
  const ribbon=bookmark.map((p,i)=>[-1,1].map(s=>plus(p,X,s*(i<4?.011:.012))));
  for(let i=1;i<ribbon.length;i++){
    const [a,b]=ribbon[i-1],[d,e]=ribbon[i],n=Y.clone().lerp(Z,i/(ribbon.length-1));
    const c=[0x96231f,0xe3482d,0xca2d25,0x9f1e21];
    quad(cord,a,b,e,d,c,n);
    quad(cord,a,b,e,d,0x7b211e,n.clone().negate());
  }
  for(let i=0;i<2;i++){
    const p=ribbon.at(-1)[i],q=bookmark.at(-1);
    tri(cord,p,q,plus(p,Y,-.017),0xac2421,Z);
    tri(cord,p,q,plus(p,Y,-.017),0x86261e,V(0,0,-1));
  }

  // Ink shelf. The spare roll has layered ends and a double linen tie.
  const roll=V(-.638,shelfY+.049,-.308);
  lathe(paper,roll,X,[[0,.042,0xb47d43],[.006,.046,0xe8bc76],[.035,.046,0xf0d28d],
    [.18,.048,0xffdfa0],[.202,.047,0xe0bd7c],[.383,.045,0xf1d295],[.39,.043,0xdcb271]],18);
  for(const side of [-1,1]){
    const x=side===1?.39:0;
    const face=plus(roll,X,x);
    const line=seq(53,i=>{
      const a=i*PI/8,r=.006+.035*i/52;
      return plus(plus(plus(face,X,.0007*side),Y,r*cos(a)),Z,r*sin(a));
    });
    cordage(paper,line,.00155,0x996235,X,4);
    lathe(cord,plus(roll,X,.19+side*.009),X,[[0,.048,0x522f26],[.003,.051,0xe0ac57],[.008,.051,0xbd6e37],[.01,.048,0x6b432b]],16);
  }
  stud(plus(plus(roll,X,.195),Z,.048),Z,.022,0x9d2b23,cord);
  stud(plus(plus(roll,X,.195),Z,.058),Z,.009,0xc85131,cord);

  const ink=V(.502,shelfY,-.304);
  lathe(brass,ink,Y,[[0,.073,old],[.005,.079,gold],[.013,.079,old],[.016,.073,pale]],8);
  lathe(crock,ink,Y,[[.016,.054,0x142535],[.028,.068,0x253d54],[.064,.068,0x294964],
    [.078,.064,0x39637a],[.092,.042,0x477282],[.10,.035,0x1d374d],[.112,.035,0x183046]],12);
  lathe(brass,ink,Y,[[.092,.04,old],[.096,.042,pale],[.099,.039,gold]],12);
  lathe(brass,ink,Y,[[.109,.036,0x84532b],[.113,.046,gold],[.122,.046,0xbc7d39],[.126,.041,pale]],14);
  lathe(crock,ink,Y,[[.126,.033,0x1e3440],[.1266,.030,0x10182a]],14);

  // A cut goose feather with individual barb splits, arched spine and a
  // slightly scalloped tip. The shaft enters the dark opening of the inkpot.
  const spine=t=>plus(ink,V(.095+.12*t,.123+.339*t,-.024+.05*t),1);
  const featherPath=t=>{
    const p=spine(t);
    p.x=ink.x+.095*t+.125*t*t;
    p.z=ink.z-.028*t+.038*t*t;
    return p;
  };
  const spinePath=seq(17,i=>featherPath(i/16));
  cordage(paper,spinePath,seq(17,i=>.0048-.0039*i/16),0xf3d7a0,Z,7);
  const n=V(.19,.06,1).normalize();
  for(const sign of [-1,1]){
    const splits=sign<0?[4,10,13,25,27,33]:[6,9,16,20,29,34];
    let last,colors;
    for(let i=0;i<=38;i++){
      const u=i/38,t=.19+.81*u;
      const axis=sub(featherPath(t+.002),featherPath(t-.002)).normalize(),across=axis.clone().cross(n).normalize();
      const p=featherPath(t);
      const split=splits.includes(i);
      const width=(sign<0?.056:.040)*pow(max(.001,sin(PI*pow(u,.84))),.76);
      const reach=width*(split?.43+.36*rand():.93+.09*rand());
      function vane(k){
        const q=plus(plus(p,across,sign*reach*k),axis,k*reach*.64);
        return plus(q,n,-.007*sin(PI*u)*k*k+.0012);
      }
      const row=[vane(0),vane(.58),vane(1)];
      const warm=sign<0?0xffedc1:0xe6d098,shade=.88+.105*rand()+.12*sin(PI*u);
      const hue=u>.93?0xc5a16f:warm;
      const paint=[col(0xbe9252,shade),col(hue,shade),col(split?0xbf975c:0xfff6d5,shade)];
      if(last)for(let j=0;j<2;j++){
        const c=[colors[j],colors[j+1],paint[j+1],paint[j]];
        quad(paper,last[j],last[j+1],row[j+1],row[j],c,n);
        quad(paper,last[j],last[j+1],row[j+1],row[j],c,n.clone().negate());
      }
      last=row;colors=paint;
    }
  }

  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [name,array,size] of [['position',b.p,3],['color',b.c,3],['normal',b.n,3],['uv',b.uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(array,size));
    const obj=new THREE.Mesh(g,b.mat);
    obj.name=b.mat.name;obj.castShadow=obj.receiveShadow=true;
    group.add(obj);
  }
  return group;
}
