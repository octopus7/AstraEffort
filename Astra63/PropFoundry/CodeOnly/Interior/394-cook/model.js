import * as THREE from 'three';

// 검댕 묻은 냄비. A spun, tin-lined copper pot, resting on the flat
// of its bottom. Profiles are in millimetres before the final scale.
export const view = [.261,.478,1];

const {sin,cos,abs,PI,max,min,pow}=Math;
const clip=x=>max(0,min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>clip(x)*clip(x)*(3-2*clip(x));

// Seamless value noise, periodic around the circumference. The shorter
// frequencies run down the copper like smoke marks from a wood fire.
function grain(u,y,f,g) {
  const x=u*f,h=y*g+9,i=Math.floor(x),j=Math.floor(h);
  const hsh=(a,b)=>{
    let t=Math.imul((a+f)%f,374761393)+Math.imul(b,668265263);
    t=Math.imul(t^(t>>>13),1274126177);
    return ((t^(t>>>16))>>>0)/4294967296;
  };
  const s=smooth(x-i),t=smooth(h-j);
  return mix(mix(hsh(i,j),hsh(i+1,j),s),mix(hsh(i,j+1),hsh(i+1,j+1),s),t);
}
function patina() {
  const w=640,h=160;
  const canvas=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');};
  const paint=canvas(),gloss=canvas();
  const image=paint.createImageData(w,h),surface=gloss.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=(i+.5)/w,y=1-(j+.5)/h,k=4*(i+j*w);
    const streak=grain(u,y,16,1.7),fleck=grain(u,y,68,9),pore=grain(u,y,192,31),dust=grain(u,y,439,113);
    const bloom=grain(u,y,7,1),shade=grain(u,y,42,3);
    const edge=.264+.265*bloom+.21*(streak-.5)+.185*(shade-.5)+.154*(fleck-.5)+.083*(pore-.5);
    const depth=edge-y+.054*(dust-.5);
    const soot=smooth(.47+depth*9.64);
    const rusty=smooth(.69+depth*4.2);
    const light=.882+.158*streak+.056*shade+.044*cos(y*PI*44)*streak+.046*(pore+dust-1);
    const charcoal=.41+.35*fleck+.32*shade+.174*pore+.09*dust-.13*clip(depth*5)
      +.137*cos(y*52+2*streak)*shade;
    const c=image.data;
    c[k]=mix(mix(212,111,rusty)*light,49*charcoal,soot);
    c[k+1]=mix(mix(113,52,rusty)*light+8*pore,47*charcoal,soot);
    c[k+2]=mix(mix(62,37,rusty)*light+4*fleck,52*charcoal,soot);
    c[k+3]=255;
    const s=surface.data;
    s[k]=255;s[k+1]=mix(87+28*fleck,218+20*dust,soot);s[k+2]=mix(139,9,soot);s[k+3]=255;
  }
  paint.putImageData(image,0,0);gloss.putImageData(surface,0,0);
  let seed=31415;
  const rnd=()=>{seed=(seed*48271)%2147483647;return seed/2147483647;};
  // Marks from scouring and a few bright chips on the spun shoulder.
  for(let n=0;n<128;n++){
    const x=rnd()*w,y=8+91*rnd()**1.8,bow=(rnd()-.5)*7,len=1+9*rnd();
    paint.lineWidth=.4+.83*rnd();paint.lineCap='round';
    paint.strokeStyle=n%4===1?'rgba(54,24,20,.4)':'rgba(255,207,143,.37)';
    paint.beginPath();paint.moveTo(x,y);paint.quadraticCurveTo(x+.57*len,y+.39*bow-.4,x+len,y+bow);paint.stroke();
  }
  const map=new THREE.CanvasTexture(paint.canvas),mask=new THREE.CanvasTexture(gloss.canvas);
  map.name='Copper with flame soot';map.colorSpace=THREE.SRGBColorSpace;
  mask.name='Scoured metal and charcoal roughness';
  map.wrapS=mask.wrapS=THREE.RepeatWrapping;
  return {map,roughnessMap:mask,metalnessMap:mask};
}

export function createProp() {
  const pot=new THREE.Group();pot.name='검댕 묻은 냄비';
  const V=(...xyz)=>new THREE.Vector3(...xyz),tau=2*PI;
  const C=(c,l=1)=>new THREE.Color(c).multiplyScalar(l);
  const groups=[];
  function batch(name,metalness,roughness,extra={}){
    const b={material:new THREE.MeshStandardMaterial({
      name,metalness,roughness,vertexColors:true,side:THREE.DoubleSide,...extra
    }),pos:[],uv:[],rgb:[],index:[],seams:[]};
    groups.push(b);return b;
  }
  const body=batch('Soot-stained spun copper',1,1,patina());
  const copper=batch('Planished copper lid',.52,.359);
  const iron=batch('Blackened wrought iron',.573,.46);
  const tin=batch('Burnished tin edging',.665,.322);
  const brass=batch('Aged brass rivets',.604,.338);
  const wood=batch('Oiled pearwood',.015,.558);
  function grid(b,n,m,point,loop=false,flip=false) {
    const {pos,rgb,uv,index,seams}=b,start=pos.length/3;
    for(let j=0;j<=m;j++) {
      const row=start+j*(n+1);
      if(loop) seams.push([row,row+n]);
      for(let i=0;i<=n;i++){
        const u=i/n,v=j/m,[p,c,h=v]=point(i,j,u,v);
        pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uv.push(u,h);
        if(i<n&&j<m) {
          const a=row+i,d=a+1,e=d+n,f=e+1;
          if(flip)index.push(a,e,d,e,f,d);else index.push(a,d,e,e,d,f);
        }
      }
    }
  }
  function lathe(b,profile,sides=56,paint=null,rumple=0) {
    grid(b,sides,profile.length-1,(i,j,u)=>{
      const [h,r,c]=profile[j],a=u*tau;
      const drift=rumple*(.484*sin(7*a+.008*h)+.319*sin(11*a-.017*h)+.19*sin(17*a+.026*h));
      const radius=r+min(r/48,1)*drift;
      const col=paint?paint(a,h,r,c,j):C(c,.969+.027*cos(7*a)+.016*sin(13*a));
      return [V(sin(a)*radius,h,cos(a)*radius),col,b===body?h/147:j/(profile.length-1)];
    },true);
  }
  const carbon=0x201f23,black=0x262934,shadow=0x394552,ironGrey=0x515e6c,edge=0x92a4ab;
  const darkCu=0x7a3824,redCu=0xb95931,brightCu=0xe99056,wornCu=0xffbc7e;
  const bronze=0x894729,gold=0xd69a53,high=0xffcf82;
  lathe(body,[
    [0,.01,.56],[0,69,.68],[0,91,.655],[1,102,.74],[3,111,.779],[8,121,.87],
    [15,130,.919],[24,137,.941],[35,142,.982],[48,145.6,1],[59,147,1],
    [71,147,.993],[93,145.9,.99],[108,144.1,.985],[116,143.6,.89],
    [120,143.5,.82],[121.7,144.22,1.048],[123,144.39,1.152],[124.1,143.61,.923],
    [126,143.3,.98],[135,143.4,.911],[139,144.6,.749],[142,146.3,.64]
  ],80,(a,h,r,l)=>C(0xffffff,l),.69);
  // Tin wash on the inside and rolled lip, with the return visible
  // under the lid when it is lifted from the matching ledge.
  lathe(tin,[
    [138,144.2,0x572f21],[139.1,147.3,shadow],[140.2,150.1,0x7f888e],[142.3,151.4,edge],
    [145.2,151,0xb5bdbe],[147.5,148.6,0xd1ced0],[148,145.1,0xa1aaac],[146.9,142.6,ironGrey],
    [145,141.1,shadow],[138,140.3,black],[110,140.3,shadow],[66,143,ironGrey],[40,139,ironGrey],
    [24,132,shadow],[13,118,shadow],[7,102,shadow],[6,84,shadow],[6,.01,black]
  ],64,null,.332);
  lathe(iron,[[147.2,137,carbon],[147.6,146.6,carbon],[149.6,146.4,black],[151.2,144.8,shadow]]);
  lathe(copper,[
    [182,.01,darkCu],[181,41,darkCu],[177,74,darkCu],[168,102,darkCu],[154,122,darkCu],
    [147,131,bronze],[134,133.4,darkCu],[133,136,darkCu],[144,137.9,redCu],
    [148.8,141.1,redCu],[149.8,144.8,brightCu],[151.6,146.2,wornCu],[153.4,145.9,brightCu],
    [154.7,144.6,brightCu],[155.1,140.6,redCu],[155.4,134.7,redCu],
    [156.3,132,brightCu],[158.4,128.5,brightCu],[163.1,121.4,0xd17441],[167.5,113.7,0xc66536],
    [168.9,109,redCu],[168.8,106,bronze],[169.1,103.2,darkCu],[170.6,101,brightCu],
    [172.7,99,brightCu],[174.7,94.2,0xd97640],[175.78,89.6,0xb65e35],[175.82,88.3,0xa45336],
    [176.31,87.31,0xe38852],[177.95,78,0xc66d40],[179.36,70,0xc9693e],[180.55,63,0xc86a3c],
    [181.5,52,0xbd6037],
    [182.3,44.5,redCu],[182.65,36,darkCu],[182.75,30,darkCu],[183,.01,bronze]
  ],80,(a,h,r,c,j)=>C(c,.947+.041*sin(a*17+r*.011)+.045*cos(a*5+r*.061)
      +.027*sin(9*a-j*.928)+.071*(grain(a/tau,h*.033,39,21)-.5)),.414);
  // The knob's foot is isolated by two metal washers.
  lathe(iron,[
    [182,12,carbon],[182.32,34,carbon],[183.64,36.53,shadow],[185.56,35.14,edge],
    [186.7,30.26,ironGrey],[187,23.34,black],[188,19.6,ironGrey],[189.17,15.81,shadow]
  ]);
  lathe(brass,[[186,16,bronze],[187.4,22.3,bronze],[189,22.4,gold],[190.1,20.2,high],[191,16.9,bronze]],40);
  lathe(wood,[
    [189.6,15.8,0x472316],[191,18,0x622a16],[194,17.65,0x85401e],[197,15.92,0x532518],
    [200,15.12,0x5e2918],[203,16.12,0x652e1a],[207,20.13,0x8e4726],[210,25.25,0x944323],
    [213,27.3,0x7f3e23],[217.55,27.79,0x843f1d],[219.55,27.3,0x974c25],[221.35,26,0x984c25],
    [222.7,24.18,0x934520],[223.9,22.07,0x8a4425],[224.83,18.54,0x904a27],
    [225.34,15.24,0x964923],[225.78,12.27,0x944521],[226,9.25,0x864523],[226,.01,0x7a3c1d]
  ],56,(a,h,r,c)=>C(c,.85+.113*sin(r*.563*sin(a)+h*.24)+.123*cos(r*.947*sin(a+.38)+h*.32)
    +.059*sin(a*5+.363*r)));
  lathe(brass,[[225,5,bronze],[226.38,5.07,bronze],[227.18,4.63,gold],[227.61,3.08,high],[227.78,.01,gold]],18);
  // The three rolled steam eyelets sit over the shallow part of the dome.
  function boss(group,origin,axis,profile,segments) {
    const T=axis.clone().normalize(),L=V(0,0,1).cross(T).normalize(),M=L.clone().cross(T);
    grid(group,segments,profile.length-1,(i,j,u)=>{
      const [h,r,c]=profile[j],a=tau*u;
      return [origin.clone().addScaledVector(T,h).addScaledVector(L,r*sin(a)).addScaledVector(M,r*cos(a)),C(c)];
    },true);
  }
  for(const a of [-.894,-.724,-.554]) {
    boss(iron,V(80*sin(a),177.58,80*cos(a)),V(.175*sin(a),1,.175*cos(a)),
      [[-1,4.5,darkCu],[.91,4.3,ironGrey],[1.38,3.5,edge],[1.1,2.62,shadow],[.61,2.27,carbon],[.58,.01,0x121820]],14);
  }
  // An iron strap bends around the wall. Tapered cheeks hold each
  // flattened loop, which rises slightly to give room for the fingers.
  for(const s of [-1,1]) {
    const mount=(t,r,y)=>V(s*r*cos(t),y,r*sin(t));
    const contour=[[-1,-1.62,carbon],[-1,2.16,black],[-.82,3.75,ironGrey],
      [-.53,4.85,0x53616c],[0,5.15,ironGrey],[.54,4.64,ironGrey],[.859,4.29,0x69767f],
      [1,3.24,edge],[1,1.15,shadow],[1,-1.51,black]];
    grid(iron,30,contour.length-1,(i,j,u)=>{
      const t=2*u-1,[f,r,c]=contour[j];
      const h=15.63*pow(max(.0001,1-t**6),.51);
      const y=104.27+h*f+3.3*t*t;
      const a=t*.461;
      return [mount(a,144.59-.084*(y-104)+r*min(1,1.5*h/15.63),y),C(c,.793+.151*cos(t*PI*2))];
    },false,s<0);
    for(const t of [-.364,.364]) {
      boss(brass,mount(t,148.29,106.89),V(s*cos(t),.061,sin(t)),[
        [-.82,7.73,carbon],[1.17,7.76,bronze],[1.69,6.83,high],[2.52,5.85,bronze],
        [4.39,5.13,gold],[5.21,3.15,high],[5.58,.01,gold]
      ],14);
    }
    const haft=new THREE.CatmullRomCurve3([
      [138,104,-32],[149,105,-34],[162,113,-38],[176,122,-40],[194,130,-37],
      [204,134,-28],[207,135,-14],[207,135,0],[207,135,14],[204,134,28],
      [194,130,37],[176,122,40],[162,113,38],[149,105,34],[138,104,32]
    ].map(([x,y,z])=>V(s*x,y,z)));
    const cross=[
      [-.73,-1,black],[.73,-1,shadow],[1,-.58,ironGrey],[1,.44,ironGrey],[.918,.814,0x84939f],
      [.64,1,0x667381],[0,1.065,0x5d6b78],[-.64,1,0x697380],[-.93,.806,edge],[-1,.42,ironGrey],
      [-1,-.6,shadow],[-.73,-1,black]
    ];
    grid(iron,cross.length-1,32,(i,j,u,v)=>{
      const T=haft.getTangent(v),L=V(0,1,0).cross(T).normalize(),N=T.clone().cross(L);
      const thick=1.074+.405*pow(abs(2*v-1),6);
      const [x,y,c]=cross[i];
      const p=haft.getPoint(v).addScaledVector(L,x*7.42*thick).addScaledVector(N,y*4.47*thick);
      return [p,C(c,.709+.39*sin(v*PI)+.038*cos(v*32))];
    },true);
  }
  for(const b of groups) {
    const geo=new THREE.BufferGeometry();
    for(const [k,a,n] of [['position',b.pos,3],['uv',b.uv,2],['color',b.rgb,3]])
      geo.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    geo.setIndex(b.index);geo.computeVertexNormals();
    const normal=geo.attributes.normal;
    for(const [i,j] of b.seams){
      const v=V().fromBufferAttribute(normal,i).add(V().fromBufferAttribute(normal,j)).normalize();
      normal.setXYZ(i,v.x,v.y,v.z);normal.setXYZ(j,v.x,v.y,v.z);
    }
    const mesh=new THREE.Mesh(geo,b.material);mesh.name=b.material.name;pot.add(mesh);
  }
  pot.scale.setScalar(.001);
  return pot;
}
