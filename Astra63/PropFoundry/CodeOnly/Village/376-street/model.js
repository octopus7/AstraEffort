import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 돌 장의자 · gently bowed stone garden seat, seat level 0.475 m.
export const view=[.84,.50,1];
const {sin,cos,abs,exp,PI}=Math;
const C=x=>new T.Color(x), V=(x,y,z)=>new T.Vector3(x,y,z);
const world=(x,y,z)=>V(x-.24*x*z,y,z+.12*x*x-.06);
const falloff=t=>exp(-t*t);
const tau=2*PI;
const chips=[[-.87,.262,.043,.022],[-.561,.268,.034,.013],[-.478,.28,.029,.009],
  [.161,.27,.052,.019],[.287,.267,.031,.007],[.739,.265,.038,.022],[.95,.2,.05,.022],
  [.734,-.268,.035,.012],[-.296,-.266,.045,.022],[-.987,-.079,.038,.014],[.992,-.132,.049,.021]];
function chip(x,z) {
  let sum=0;
  for(const [a,b,w,h] of chips) sum+=h*falloff((x-a)/w)*falloff((z-b)/w);
  return sum;
}
const jitter=(x,z)=>.0017*sin(x*19+z*7)*cos(x*4-29*z)+.0009*cos(11*x+21*z);
const top=(x,z)=>.475+jitter(x,z)-chip(x,z)*.78;
const stem=[
  [0,.137,.226,.027,0x73735d],[.011,.148,.237,.036,0x8c8e69],
  [.048,.148,.237,.038,0xa8a07c],[.064,.136,.224,.036,0xbeb59a],
  [.069,.118,.202,.027,0xa99e83],[.077,.117,.201,.026,0x776c56],
  [.080,.122,.208,.025,0x9f926f],[.089,.122,.208,.025,0xc7b89b],
  [.098,.112,.188,.022,0xaca38c],[.13,.094,.163,.021,0xb4a990],
  [.161,.087,.15,.024,0xbcb29b],[.194,.087,.15,.024,0xaba28e],
  [.216,.091,.16,.024,0xb8ad90],[.247,.105,.179,.026,0xb6a78e],
  [.275,.127,.207,.03,0xa1937c],[.284,.129,.211,.03,0x807863],
  [.293,.146,.233,.032,0xb5a98d],[.309,.154,.238,.032,0xbeb29e],
  [.324,.154,.238,.03,0x887e68],[.331,.14,.224,.03,0x736954]
];
function cheek(y,axis=1) {
  const i=stem.findIndex(row=>row[0]>=y);
  if(i<=0)return stem[0][axis];
  const a=stem[i-1],b=stem[i],t=(y-a[0])/(b[0]-a[0]);
  return a[axis]*(1-t)+b[axis]*t;
}

export function createProp(){
  const obj=new T.Group();
  obj.name='돌 장의자';
  const masonry=[],growth=[];
  function surface(dst,n,k,evalPoint,wrap=false,reverse=false,seal=false) {
    const pts=[],cols=[],uv=[],tri=[];
    for(let j=0;j<=k;j++) for(let i=0;i<=n;i++) {
      const [pos,color]=evalPoint(i/n,j/k,i,j);
      pts.push(...pos); cols.push(...color); uv.push(i/n,j/k);
      const p=j*(n+1)+i;
      if(j&&i) tri.push(p-n-2,p-n-1,p,p-n-2,p,p-1);
    }
    if(seal) for(let i=1;i<n-1;i++) {
      const t=k*(n+1);
      tri.push(0,i+1,i,t,t+i,t+i+1);
    }
    const mesh=new T.BufferGeometry();
    mesh.setIndex(reverse?tri.reverse():tri);
    for(const [name,data,item] of [['position',pts,3],['color',cols,3],['uv',uv,2]])
      mesh.setAttribute(name,new T.Float32BufferAttribute(data,item));
    mesh.computeVertexNormals();
    if(wrap) for(let j=0;j<=k;j++){
      const a=j*(n+1),b=a+n,N=mesh.attributes.normal;
      const v=V().fromBufferAttribute(N,a).add(V().fromBufferAttribute(N,b)).normalize();
      N.setXYZ(a,...v);N.setXYZ(b,...v);
    }
    dst.push(mesh.toNonIndexed());
  }
  // Sample long edges independently of the corners so the bevel and erosion
  // profiles retain their shape on both the seat and the narrow piers.
  function perimeter(w,d,r,l,s,h) {
    const ring=[];
    const line=(x,z,dx,dz,n)=>{for(let i=0;i<n;i++)ring.push([x+dx*i/n,z+dz*i/n])};
    const turn=(x,z,a)=>{for(let i=0;i<h;i++)ring.push([x+r*sin(a+i*PI/2/h),z+r*cos(a+i*PI/2/h)])};
    line(-w+r,d,2*w-2*r,0,l);turn(w-r,d-r,0);
    line(w,d-r,0,-2*d+2*r,s);turn(w-r,-d+r,PI/2);
    line(w-r,-d,-2*w+2*r,0,l);turn(-w+r,-d+r,PI);
    line(-w,-d+r,0,2*d-2*r,s);turn(-w+r,d-r,1.5*PI);
    return ring;
  }
  function carved(cx,profile,l,s,h,caps) {
    const crown=profile.at(-1),base=profile[0],rows=[];
    function cap(row,m) {
      const [y,w,d,r,c]=row;
      return [y,w*m,d*m,r*m,c];
    }
    rows.push(cap(base,.0001),cap(base,.95),...profile);
    for(let j=1;j<=caps;j++) rows.push(cap(crown,1-j/(caps+.0001)));
    const loops=rows.map(([,w,d,r])=>perimeter(w,d,r,l,s,h));
    const n=loops[0].length;
    surface(masonry,n,rows.length-1,(_,__,i,j)=>{
      let [x,z]=loops[j][i%n];
      let [y,w,d,,color]=rows[j];
      const stone=C(color), upper=y>.419;
      if(cx!==0) {
        if(abs(z)>.9*d && y>.1 && y<.283) {
          // Three narrow vertical flutes on the front and rear of each support.
          const q=.5+.5*cos(x/w*4.5*PI);
          const groove=q*q*Math.max(0,sin(PI*(y-.1)/.183));
          z*=1-.04*groove;
          stone.multiplyScalar(1-.22*groove);
        }
        x+=cx;
        if(y>.001)y+=.00085*sin(31*x+26*z+4*y);
      } else {
        const wear=chip(x,z);
        y+=jitter(x,z);
        if(upper) {
          const weight=Math.min(1,(y-.417)*25);
          y-=wear*weight*.78;
          if(j<profile.length+2) {
            x-=Math.sign(x)*wear*.31*weight*abs(x)**14;
            z-=Math.sign(z)*wear*.45*weight;
          }
          stone.multiplyScalar(1-11.1*wear);
          if(z>.195 && y>.458) {
            const scar=Math.max(0,1-abs(x-.716)*19-abs(z-.248)*19);
            y-=scar*.019;
            stone.multiplyScalar(1-scar*.36);
          }
        }
      }
      const mottle=sin(14*x+4*z+2*sin(z*11))+sin(24*z+5*x+2*cos(x*19))*.56;
      const mineral=sin(22*z-7*x+2.1*sin(x*7+z*5)+.23*sin(x*27+z*35)+y*17);
      stone.multiplyScalar(1+.069*mottle+.044*sin(33*x+41*z-49*y)-.123*(.5+.5*mineral)**9);
      const moss=falloff((x+.75)/.27)*falloff((z+.061)/.21)*falloff((y-.45)/.097);
      const baseMoss=Math.max(0,.104-y)*6*(.6+.38*sin(x*37+z*16+cos(z*47)));
      stone.lerp(C(0x78813c),Math.min(1,moss*.83+baseMoss));
      stone.b*=1.12;
      return [world(x,y,z),stone];
    },true,false,true);
  }
  for(const side of [-1,1]){
    const cx=side*.668;
    carved(cx,stem,13,9,5,2);
    // Shallow six-petal relief cut to the curve of the pier.
    for(const face of [-1,1]) {
      const pos=(z,y,h)=>world(cx+face*(cheek(y)+h),y,z);
      const rings=[[.092,-.004,0x95876b],[.089,.003,0x95876b],[.085,.007,0xdac7a0],
        [.081,.008,0xc4b38f],[.075,.003,0x8e7d63],[.067,.002,0x9a896c],[.001,.003,0xb6aa8f]];
      surface(masonry,32,rings.length-1,(t,_,i,j)=>{
        const [r,h,c]=rings[j];
        return [pos(r*cos(t*tau),.188+r*sin(t*tau),h),C(c)];
      },true,face>0);
      for(let p=0;p<6;p++){
        const a=p*PI/3+.53;
        surface(masonry,5,6,(u,v)=>{
          const r=.012+.059*v,t=(u-.5)*.032*sin(PI*v)**.6;
          const y=.188+r*sin(a)+t*cos(a),z=r*cos(a)-t*sin(a);
          const highlight=Math.sin(u*PI)*Math.sin(v*PI);
          return [pos(z,y,.003+.016*highlight),C(0xb7a37e).lerp(C(0xe1ceac),highlight)];
        },false,face<0);
      }
      surface(masonry,14,4,(t,v)=>{
        const r=.017*(1-v*.999);
        return [pos(r*cos(t*tau),.188+r*sin(t*tau),.004+.016*sin(v*PI/2)),C(0xd6bd90)];
      },true,face>0);
    }
  }
  carved(0,[
    [.326,.900,.202,.056,0x746952],[.334,.920,.215,.068,0x9b8c70],
    [.345,.936,.226,.072,0xbaac8e],[.355,.942,.230,.078,0xb0a282],
    [.361,.942,.230,.075,0x89785d],[.368,.941,.227,.072,0x756952],
    [.373,.958,.246,.083,0x887457],[.383,.982,.259,.085,0xc8bca5],
    [.395,.996,.272,.089,0xc9bca1],[.403,1,.275,.091,0xb7a88f],
    [.408,1,.275,.091,0xaca38b],[.411,.996,.271,.091,0x726655],
    [.416,.996,.271,.091,0x7e705d],[.420,1,.275,.091,0xc3b69f],
    [.446,1,.275,.091,0xc3b59a],[.461,.994,.269,.090,0xd3c6a6],
    [.472,.981,.256,.085,0xdacca9],[.475,.965,.240,.079,0xd3c6aa]
  ],57,13,8,16);

  // Small islands of pale crust lichen and two tapered hairline fissures.
  function crust(x,z,r,phase,c) {
    surface(growth,11,2,(t,v)=>{
      const a=t*tau,R=r*(1-.99*v)*(1+.16*sin(3*a+phase)+.12*sin(5*a-phase));
      const dx=x+R*sin(a),dz=z+R*cos(a);
      return [world(dx,top(dx,dz)+.002+.0007*v,dz),C(c).multiplyScalar(v===0?1.12:.93)];
    },true);
  }
  for(const [x,z,k] of [[-.761,-.073,19],[.821,.088,11],[-.47,.165,6]]){
    for(let i=0;i<k;i++){
      const a=i*2.40,r=.019*Math.sqrt(i);
      crust(x+1.28*r*cos(a),z+r*sin(a),.005+.014*(.5+.5*sin(i*3.7)),a,i%3?0xb1b074:0xe1d9af);
    }
  }
  for(const [a,b,angle] of [[.703,.213,-.7],[-.883,-.159,1.01]]){
    surface(masonry,1,10,(u,t,i,j)=>{
      const x=a+t*.144*sin(angle)+.01*sin(j*4)+.019*sin(j*1.7)+(u-.5)*(.0036-.003*t);
      const z=b-Math.sign(b)*t*.105;
      return [world(x,top(x,z)+.0016,z),C(0x8c8066)];
    },false,b<0);
  }
  // A short creeping vine clings to the left end, leaving the seat usable.
  function leaf(x,y,z,angle,len,tilt) {
    surface(growth,6,6,(u,t)=>{
      const width=.47*len*Math.pow(sin(PI*t),.74)*(1.24-.59*t);
      const xr=width*(u*2-1),yr=-t*len;
      const dz=.006*sin(PI*t)*(1+cos(u*tau+PI))+.004*t*t;
      const p=world(x+xr*cos(angle)-yr*sin(angle),y+yr*cos(angle)+xr*sin(angle),z+dz+t*tilt);
      const c=C(0x225b36).lerp(C(0xa6b848),.17+.52*t+.29*sin(angle*7));
      if(abs(u-.5)<.01)c.multiplyScalar(1.28);
      return [p,c];
    },false,true);
  }
  const vine=[
    [-.835,.455,.256],[-.86,.446,.283],[-.844,.392,.281],[-.823,.348,.255],
    [-.808,.302,.239],[-.774,.271,.212],[-.745,.226,.18],
    [-.701,.167,.167],[-.681,.116,.187],[-.67,.074,.224],[-.686,.005,.225]
  ];
  const cord=new T.TubeGeometry(new T.CatmullRomCurve3(vine.map(p=>world(...p))),27,.0048,6);
  const c=[];
  for(let i=0;i<cord.attributes.position.count;i++)c.push(...C(0x637132));
  cord.setAttribute('color',new T.Float32BufferAttribute(c,3));
  growth.push(cord.toNonIndexed());
  for(let i=1;i<vine.length-1;i++) {
    const [x,y,z]=vine[i];
    for(const s of [-1,1]) leaf(x,y,z+.003,s*(.82+.33*sin(1.5*i+s)),
      .061+.017*cos(3*i+s),i>=7?.035:.003);
  }
  for(const [name,pieces] of [['Weathered honey limestone',masonry],['Lichen and trailing ivy',growth]]) {
    const mat=new T.MeshStandardMaterial({name,roughness:.87,vertexColors:true,color:0xb5b5b5,
      side:pieces===growth?T.DoubleSide:T.FrontSide});
    const mesh=new T.Mesh(mergeGeometries(pieces),mat);
    mesh.name=name; obj.add(mesh);
  }
  return obj;
}
