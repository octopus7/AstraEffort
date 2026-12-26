import * as THREE from 'three';

// 설산 눈향나무 • creeping alpine juniper. One low, wind-pruned shrub.
// Collar centred at (0,0,0). Weights follow the woody forks into each spray.
export const view=[.445,.635,1];

const {sin,cos,max,min,abs,PI}=Math,TAU=PI*2;
const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const up=v(0,1,0);
const paint=n=>new THREE.Color(n);
const shade=(c,f)=>c.clone().multiplyScalar(f);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const lerp=(a,b,t)=>a+(b-a)*t;
const anchor=(p,w)=>({p,w});
const joint=(x,y,z,w=0)=>anchor(v(x,y,z),w);
const step=(p,x,a,y=up,b=0,z=up,c=0)=>p.clone().addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,c);
const vert=(p,c,w)=>({p,c,w});

export function createProp(){
  const shrub=new THREE.Group();
  shrub.name='설산 눈향나무';
  let seed=74361;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>lerp(a,b,rand());
  const batches=[];
  function surface(name,roughness,twosided=false){
    const m={pos:[],c:[],uv:[],wind:[],mat:new THREE.MeshStandardMaterial({
      name,vertexColors:true,roughness,side:twosided?THREE.DoubleSide:THREE.FrontSide
    })};
    batches.push(m);
    return m;
  }
  const timber=surface('Juniper • fluted cinnamon bark and silvered sapwood',.865);
  const sprays=surface('Juniper • overlapping winter scales and young tips',.745,true);
  const snow=surface('Wind-packed snow • blue hollows and sun crust',.79);
  const cones=surface('Berry cones • powdery indigo bloom',.53);
  function tri(m,a,b,d){
    for(const {p,c,w} of [a,b,d]){
      m.pos.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);
      m.uv.push(.5+p.x*.7-p.z*.26,p.y*1.4+p.z*.88+.29);
      m.wind.push(w);
    }
  }
  const quad=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d);};

  // The trunk creeps along the surface, then repeatedly turns up out of the
  // wind. Winding strands of different colours follow the grain of each fork.
  const bark=[0x572c20,0x713727,0x9c552c,0x89452d,0x442027,0x753a29,0x9d5633,0xb78358,0x9e5d3c,0x723a26,0x622d22].map(paint);
  function stem(nodes,radii,n=8,sub=2){
    const count=(nodes.length-1)*sub,curve=new THREE.CatmullRomCurve3(nodes.map(k=>k.p),false,'catmullrom',.446);
    const rings=[];
    const twist=range(-1.66,1.66),phase=rand()*TAU;
    const flutes=Array.from({length:n},(_,i)=>range(.9,1.086)*(i%2?.96:1.05));
    let X;
    for(let j=0;j<=count;j++){
      const t=j/count,p=curve.getPoint(t),Z=curve.getTangent(t);
      if(!X)X=(abs(Z.y)<.966?up:v(1,0,0)).clone().cross(Z).normalize();
      X=X.clone().addScaledVector(Z,-X.dot(Z)).normalize();
      const Y=Z.clone().cross(X).normalize();
      const k=min(nodes.length-2,Math.floor(j/sub)),f=j/sub-k;
      const r=lerp(radii[k],radii[k+1],f);
      const w=lerp(nodes[k].w,nodes[k+1].w,f);
      const points=[];
      for(let i=0;i<n;i++){
        const a=TAU*i/n+twist*t+phase;
        const R=r*flutes[i]*(1+.061*sin(8*t+i*2.4));
        const q=step(p,X,R*cos(a),Y,R*sin(a));
        q.y=max(0,q.y);
        points.push(q);
      }
      if(j){
        const prev=rings[j-1];
        for(let i=0;i<n;i++){
          const h=(i+1)%n;
          const tone=bark[i%bark.length];
          const color=P=>shade(tone,(.48+.5*min(1,P.y*9))*(.92+.13*sin(P.x*13+P.y*25+phase)));
          const face=(P,index,W)=>vert(P[index],color(P[index]),W);
          quad(timber,face(prev.points,i,prev.w),face(prev.points,h,prev.w),face(points,h,w),face(points,i,w));
          if(n>=8&&(i===2||i===7||i===5)){
            const divot=(k,l)=>.39+.25*sin(phase+4.15*k+i)+l*.192*sin(PI*k);
            const a=prev.points[i],b=prev.points[h],c=points[h],d=points[i];
            const offset=b.clone().sub(a).cross(d.clone().sub(a)).normalize().multiplyScalar(.00038);
            const scratch=(A,B,t,k,w)=>vert(mix(A,B,divot(t,k)).add(offset),shade(tone,.41),w);
            const s0=scratch(a,b,(j-1)/count,0,prev.w),s1=scratch(a,b,(j-1)/count,1,prev.w);
            const s2=scratch(d,c,t,1,w),s3=scratch(d,c,t,0,w);
            if(j>1)tri(timber,s0,s1,s2);
            if(j<count)tri(timber,s0,s2,s3);
          }
        }
      }
      if(j===0||j===count){
        const c=paint(j===0?0x68412a:0xca955b);
        for(let i=0;i<n;i++){
          const h=(i+n+(j===0?-1:1))%n;
          tri(timber,vert(p,c,w),vert(points[i],c,w),vert(points[h],c,w));
        }
      }
      rings.push({points,w});
    }
  }
  const base=joint(0,0,0),fork=joint(-.017,.074,-.004,.018);
  const bend=joint(-.137,.118,-.036,.056), elbow=joint(-.192,.159,-.081,.079);
  const high=joint(-.113,.291,-.088,.193);
  const left=joint(-.306,.17,-.025,.185), low=joint(-.193,.104,.157,.154);
  const crook=joint(.175,.077,.033,.082),east=joint(.321,.153,-.013,.174);
  const fore=joint(.147,.106,.182,.157),rear=joint(.128,.215,-.19,.172);
  const lee=joint(-.134,.116,-.24,.144);
  stem([base,joint(.002,.036,.005),fork,joint(-.076,.102,-.021,.033),bend,elbow,
        joint(-.185,.21,-.107,.117),joint(-.151,.245,-.081,.152),high],
        [.051,.047,.043,.032,.028,.024,.02,.015,.009],11);
  for(const [x,z,r] of [[-.148,.052,.021],[.076,.107,.019],[.108,-.112,.018],[-.048,-.113,.021],[-.082,.115,.014]]){
    stem([joint(x*.062,.044,z*.062),joint(x*.39,.016,z*.39),joint(x*.77,.009,z*.77),joint(x,.0013,z)],
      [r*1.28,r,r*.47,.0012],6,1);
  }
  stem([bend,joint(-.219,.128,-.028,.105),joint(-.263,.141,-.003,.141),left],
       [.021,.017,.012,.007],8);
  stem([fork,joint(-.084,.063,.042,.039),joint(-.128,.061,.105,.085),low],
       [.026,.02,.014,.007],9);
  stem([fork,joint(.049,.06,.033,.041),joint(.119,.047,.027,.061),crook,
        joint(.249,.098,.02,.117),joint(.283,.141,-.006,.153),east],
       [.032,.027,.022,.02,.014,.011,.007],10);
  stem([crook,joint(.186,.08,.091,.109),joint(.141,.085,.135,.141),fore],
       [.016,.013,.009,.006],7);
  stem([fork,joint(.034,.105,-.062,.056),joint(.092,.122,-.118,.09),joint(.092,.174,-.157,.124),rear],
       [.023,.019,.016,.012,.006],8);
  stem([bend,joint(-.102,.096,-.109,.093),joint(-.107,.098,-.187,.115),lee],
       [.015,.011,.009,.005],7);
  // Short dead spurs are the remnants of frost damage.
  stem([elbow,joint(-.228,.2,-.043,.098),joint(-.243,.23,-.056,.109)],[.012,.007,.0028],6);
  stem([crook,joint(.209,.12,.074,.124),joint(.197,.149,.099,.14)],[.01,.006,.0025],6);

  const shadow=paint(0x0f2623);
  const palettes=[
    [0x103932,0x266449,0x81a756],[0x10453f,0x26735d,0x6ca871],
    [0x223f39,0x3c6744,0x8aab51],[0x0a3637,0x13625a,0x70a290],
    [0x113f31,0x2c6441,0x81a358]
  ].map(p=>p.map(paint));

  // A flattened, curving shoot. Each folded sidelet represents several
  // overlapping scale leaves, alternating in a decussate arrangement.
  function spray(from,end,width,pal,energy){
    const axis=end.p.clone().sub(from.p),L=axis.length();
    const F=axis.normalize();
    const X=F.clone().cross(up).normalize().applyAxisAngle(F,range(-.88,.88));
    const Y=X.clone().cross(F).normalize();
    const arc=range(-.086,.086),bow=range(.035,.135);
    const point=(t,dx=0,h=0)=>step(mix(from.p,end.p,t),X,dx+L*arc*sin(PI*t),Y,h+L*bow*sin(PI*t));
    const wind=t=>lerp(from.w,end.w,t);
    const [dark,mid,tip]=pal;
    const cap=shade(tip,energy);
    const tone=shade(mid,energy*.94);
    const r=width*.39;
    let last;
    for(const [t,b] of [[.34,1],[.723,.963]]){
      const P=point(t);
      const c=t<.7?dark:tone;
      const cur=[vert(step(P,X,-r*b,Y,-r*b*.29),c,wind(t)),vert(step(P,Y,r*b*.94),shade(c,1.24),wind(t)),
                 vert(step(P,X,r*b,Y,-r*b*.29),c,wind(t))];
      for(let i=0;i<3;i++){
        if(last)quad(sprays,last[i],last[(i+1)%3],cur[(i+1)%3],cur[i]);
        else tri(sprays,vert(from.p,shadow,from.w),cur[(i+1)%3],cur[i]);
      }
      last=cur;
    }
    for(let i=0;i<3;i++)tri(sprays,last[i],last[(i+1)%3],vert(end.p,cap,end.w));
    for(let j=0;j<8;j++){
      const side=j%2?1:-1;
      const t=.068+j*.084+range(-.022,.022);
      const to=min(.968,t+range(.24,.372));
      const span=width*range(.78,1.27)*(1-.31*t);
      const climb=width*range(-.23,.676);
      const crease=lerp(t,to,.474);
      const P=point(t),B=point(crease,side*span*.47,climb*.23);
      const T=point(to,side*span,climb+width*.08);
      const along=T.clone().sub(P).normalize(),wing=along.cross(Y).normalize();
      const w=width*(.391-.05*t);
      const src=vert(P,shade(dark,.92+t*.14),wind(t));
      const leafTip=vert(T,mix(tone,cap,.30+.64*t),wind(to));
      const l=vert(step(B,wing,w),shade(tone,.81),wind(crease));
      const h=vert(step(B,Y,w*.70),shade(tone,1.16),wind(crease));
      const r=vert(step(B,wing,-w),shade(tone,.91),wind(crease));
      if(j%4===1||j%4===2){
        l.p.addScaledVector(Y,-w*.43);r.p.addScaledVector(Y,-w*.43);
        tri(sprays,src,l,leafTip);tri(sprays,src,leafTip,r);
      }else{
        tri(sprays,src,l,h);tri(sprays,h,l,leafTip);
        tri(sprays,src,h,r);tri(sprays,r,h,leafTip);
      }
    }
    return [anchor(point(.693),wind(.693)),anchor(point(.918),wind(.918))];
  }

  // Glaucous berry cones develop singly or in little pairs under the tips.
  function berry(P,r,w){
    const rows=[];
    const tones=[0x1c2941,0x343e73,0x697aa0].map(paint);
    for(let j=0;j<3;j++){
      const row=[];
      for(let i=0;i<6;i++){
        const a=(i+j*.39)*TAU/6;
        const R=r*[.58,1,.696][j];
        row.push(vert(step(P,v(cos(a),0,sin(a)),R,up,[-.754,-.046,.678][j]*r),tones[j],w));
      }
      rows.push(row);
    }
    for(let i=0;i<6;i++){
      const k=(i+1)%6;
      for(let j=0;j<2;j++)quad(cones,rows[j][k],rows[j][i],rows[j+1][i],rows[j+1][k]);
      tri(cones,rows[0][i],rows[0][k],vert(step(P,up,-r),tones[0],w));
      tri(cones,rows[2][k],rows[2][i],vert(step(P,up,r*.83),i%2?paint(0x7889b0):paint(0x9faac6),w));
    }
  }
  // Snow mantles follow the axes of their host sprays. The broken lee edge
  // hangs low, while the sunlit side is thin and raked by the wind.

  const ice=[0x42618b,0x708fa8,0x91a6b9,0xa6b3bf,0xabbac3].map(paint);
  function mantle(o,F,U,length,breadth,rise,slope,wind,small=false){
    const n=small?8:13,phase=TAU*rand(),k=TAU*rand();
    const rim=Array.from({length:n},(_,i)=>{
      const a=TAU*i/n;
      return 1+.12*cos(a*3+k)+.119*cos(a*5+phase)+range(-.092,.083);
    });
    const shape=(u,x,h,tone)=>vert(step(o,F,u*length,U,x*breadth,up,rise*h+slope*u*length),tone,min(1,wind+.102*u));
    let last;
    for(const [j,[R,H]] of [[.78,-.53],[1,-.161],[.90,.307],[.57,.83]].entries()){
      const row=[];
      for(let i=0;i<n;i++){
        const a=i*TAU/n+phase*.066;
        const r=R*rim[i];
        const h=H+.106*sin(3*a+phase)+.094*cos(2*a+k)+(j===1?.09*sin(5*a):0);
        row.push(shape(r*cos(a),r*sin(a),h,shade(ice[j],range(.963,1.038))));
      }
      for(let i=0;i<n;i++){
        const b=(i+1)%n;
        if(j===0)tri(snow,row[b],row[i],shape(0,0,-.68,ice[0]));
        if(last)quad(snow,last[i],last[b],row[b],row[i]);
        if(j===3)tri(snow,row[i],row[b],shape(.087,-.055,1,ice[4]));
      }
      last=row;
    }
  }

  function pad(root,dx,dz,L,W,H,palette,cover,fruit=false,compact=false){
    const F=v(dx,0,dz).normalize(),X=up.clone().cross(F);
    const P=(u,x=0,h=0)=>step(root.p,F,L*u,X,W*x,up,H*u+L*(.043*sin(PI*u)+h));
    const backbone=t=>anchor(P(t),lerp(root.w,.488,t));
    stem([root,backbone(.298),backbone(.621)],[.0075,.004,.0018],4,1);
    const wingPairs=[
      [.002,.223,.705,.143],[.095,.503,.92,.175],[.244,.701,.936,.196],
      [.412,.879,.677,.15],[.577,.937,.348,.091]
    ];
    const coneSites=[];
    const cluster=(t,u,x,h,factor)=>{
      const end=anchor(P(u,x,h),min(1,range(.812,1.009)));
      const swatch=rand()<.30?(palette+1)%palettes.length:palette;
      const sites=spray(backbone(t),end,L*factor*range(1.05,1.26),palettes[swatch],range(.73,1.08));
      if(fruit&&t===.095)coneSites.push(sites);
    };
    for(const [t,u,x,h] of compact?wingPairs.filter((_,i)=>i%2===0):wingPairs){
      for(const f of [-1,1]){
        cluster(t,u+range(-.051,.042),f*(x+range(-.094,.096)),h+range(-.046,.058),.106);
      }
    }
    cluster(.012,.454,.106,.334,.134);
    if(!compact)cluster(.161,.654,-.307,.293,.136);
    cluster(.226,.749,.273,.311,.125);
    cluster(.432,1.075,-.096,.193,.125);
    for(const [a,b] of coneSites){
      berry(step(a.p,up,-.0105),.0112,a.w);
      berry(step(b.p,up,-.0082),.0093,b.w);
    }
    if(cover>0){
      const shift=range(-.121,.121);
      const centre=P(.502,shift,.247);
      mantle(centre,F,X,L*cover*.48,W*cover*.753,L*.143,H/L*.65,.673);
      if(cover>.799){
        mantle(P(.334,shift-.561,.145),F,X,L*.219,W*.321,L*.094,H/L*.53,.649,true);
        mantle(P(.69,shift+.497,.233),F,X,L*.171,W*.286,L*.083,H/L*.43,.718,true);
      }
    }
  }
  // Keep broad layers offset, leaving windows onto the contorted trunk.
  pad(lee,-.45,-1,.175,.109,.054,0,0);
  pad(lee,.806,-.75,.176,.089,.044,3,.55);
  pad(rear,.984,-.23,.22,.112,.062,3,.917);
  pad(rear,-.11,-.97,.169,.10,.054,0,0);
  pad(left,-.695,-.773,.183,.097,.052,0,.51);
  pad(left,-1,.265,.216,.115,.026,1,.941,true);
  pad(low,-.844,.484,.207,.117,.029,0,.755,true);
  pad(low,.002,.97,.166,.08,.046,2,0);
  pad(east,.779,-.456,.19,.106,.075,2,.625);
  pad(east,.944,.316,.209,.117,.041,0,.881,true);
  pad(fore,.946,.353,.172,.109,.062,3,.681,true);
  pad(fore,-.046,.958,.146,.087,.041,0,0);
  pad(high,-.947,-.312,.198,.12,.064,1,.916);
  pad(high,.786,.223,.185,.117,.057,0,.579,true);
  pad(elbow,-.83,.611,.175,.132,.048,0,0,false,true);
  pad(elbow,.21,.97,.178,.103,.047,4,.461,false,true);
  pad(joint(-.128,.061,.105,.085),-.991,-.21,.174,.111,.056,3,0,false,true);
  pad(fork,.135,1,.166,.101,.044,2,0,false,true);
  pad(crook,.808,.453,.181,.124,.146,0,0,false,true);
  pad(joint(.092,.122,-.118,.09),.904,.372,.203,.114,.082,3,.628,false,true);
  pad(rear,-.719,.48,.163,.085,.106,0,0,false,true);
  pad(joint(.049,.06,.033,.041),.768,-.408,.17,.136,.11,2,0,false,true);
  pad(lee,-1,.03,.199,.11,.089,2,.613,false,true);

  for(const {mat,pos,c,uv,wind} of batches){
    const g=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',pos,3],['color',c,3],['uv',uv,2],['windWeight',wind,1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    }
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;
    shrub.add(mesh);
  }
  return shrub;
}
