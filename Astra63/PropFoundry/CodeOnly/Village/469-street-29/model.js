import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.525,.29,1];

// Red-lead carriage stop. The procedural paint is mapped in metres around
// the casting so a scrape continues across separate mouldings.
function paintSurface(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  const n=c.width=c.height=768,ctx=c.getContext('2d');
  let seed=71905;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const row=y=>(1-y)*n;
  const gradient=ctx.createLinearGradient(0,n,0,0);
  for(const [y,col] of [[0,'#612f29'],[.14,'#8c3528'],[.28,'#a24130'],[.48,'#a6412f'],
    [.57,'#8b3529'],[.695,'#9d3a2f'],[.825,'#893429'],[.89,'#aa4834'],[1,'#b85940']])gradient.addColorStop(y,col);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,n,n);
  for(let i=0;i<1550;i++){
    const x=random()*n,y=random()*n;
    ctx.fillStyle=i%2?'rgba(255,192,128,.037)':'rgba(53,30,18,.049)';
    ctx.fillRect(x,y,random()*5+.5,random()**3*49+1);
  }
  for(let i=0;i<22000;i++){
    ctx.fillStyle=i%2?'rgba(250,196,125,.08)':'rgba(38,35,33,.09)';
    ctx.fillRect(n*random(),n*random(),1+random()*1.2,1+random());
  }
  // Broken enamel and polished wheel contacts, concentrated near the shoe.
  function nick(u,y,w,h,slope){
    const px=u*n,py=row(y),pts=[];
    for(const sign of [-1,1]){
      for(let j=0;j<8;j++){
        const t=(sign<0?j:7-j)/7;
        const dx=(t-.5)*w;
        pts.push([px+dx,py+dx*slope+sign*h*(.18+.48*random())*Math.sin(pi*t)]);
      }
    }
    for(const [dy,col] of [[1.3,'#ca7850'],[0,'#754332'],[-.8,'#4c4840']]){
      ctx.fillStyle=col;
      ctx.beginPath();
      for(const [x,y] of pts)ctx.lineTo(x,y+dy);
      ctx.closePath();ctx.fill();
    }
  }
  const pi=Math.PI;
  for(const y of [.064,.104,.148,.199,.257,.34,.512,.544,.739,.836,.852,.872]){
    for(let k=0;k<6;k++){
      const u=random(),m=y<.36?1:.55;
      for(let i=0;i<4;i++)nick(u+.028*(random()-.5),y+.014*(random()-.5),m*(3+random()**2*25),1+random()*3*m,(random()-.5)*.4);
    }
  }
  for(let i=0;i<11;i++)nick(.63+random()*.063,.221+random()*.033,12+random()*41,1+random()**2*3,-.2);
  const map=new THREE.CanvasTexture(c);
  map.wrapS=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function createProp(){
  const root=new THREE.Group(),pi=Math.PI;
  function finish(name,color,metalness,roughness){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const paint=paintSurface();
  const red=new THREE.MeshStandardMaterial({name:'Wheel-scuffed red lead enamel',map:paint,
    color:paint?0xffffff:0xa34231,metalness:.36,roughness:.44,vertexColors:true});
  const iron=finish('Blackened cast iron',0x374346,.61,.46);
  const shoe=finish('Weathered base casting',0x414849,.56,.52);
  const steel=finish('Rubbed forged steel',0x72807c,.72,.36);
  const copper=finish('Antique bronze mouldings',0xac6b39,.68,.41);
  const brass=finish('Hand polished brass',0xd9a45c,.73,.34);
  const ivory=finish('Warm ivory visibility paint',0xebce96,.19,.5);
  const shield=finish('Harbour green vitreous enamel',0x225052,.41,.37);
  function add(parent,g,m,x=0,y=0,z=0){
    const a=new THREE.Mesh(g,m);
    a.position.set(x,y,z);parent.add(a);return a;
  }
  // Turned profiles are specified as radius, height and optional flute depth.
  // The flutes fade back into the shaft at each end, as in a sand-cast pattern.
  function cast(profile,mat,n=48){
    const pos=[],idx=[],uv=[],colors=[];
    for(let j=0;j<profile.length;j++){
      const [r,y,f=0]=profile[j];
      for(let i=0;i<=n;i++){
        const a=2*pi*(i/n-.5);
        const channel=Math.pow(.5+.5*Math.cos(a*12),.66);
        const radius=r-f*channel;
        pos.push(Math.sin(a)*radius,y,Math.cos(a)*radius);
        uv.push(i/n,y);
        const k=1-f*channel*22+.027*Math.sin(a*7+y*36);
        colors.push(k,k,k);
        if(i<n&&j<profile.length-1){
          const q=j*(n+1)+i,t=q+n+1;
          if(r!==0)idx.push(q,q+1,t);
          if(profile[j+1][0]!==0)idx.push(q+1,t+1,t);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(idx);g.computeVertexNormals();
    const norm=g.attributes.normal;
    for(let j=0;j<profile.length;j++){
      const u=j*(n+1),v=u+n;
      if(profile[j][0]===0){
        for(let i=u;i<=v;i++)norm.setXYZ(i,0,j===0?-1:1,0);
      }else{
        const a=new THREE.Vector3().fromBufferAttribute(norm,u).add(new THREE.Vector3().fromBufferAttribute(norm,v)).normalize();
        norm.setXYZ(u,a.x,a.y,a.z);norm.setXYZ(v,a.x,a.y,a.z);
      }
    }
    add(root,g,mat);
  }
  function bead(y,r,t,m){
    add(root,new THREE.TorusGeometry(r,t,8,48),m,0,y).rotation.x=pi/2;
  }
  // Broad anchoring flange and six recessed washer seats.
  cast([[0,0],[.193,0],[.199,.007],[.199,.029],[.196,.036],[.192,.039],[.151,.039],[.141,.046],[0,.046]],shoe);
  cast([[.147,.037],[.149,.043],[.149,.053],[.145,.061],[.138,.065],[.133,.079],
    [.131,.102],[.129,.114],[.124,.119],[.119,.124],[.116,.141]],red);
  bead(.054,.144,.004,iron);
  for(let i=0;i<6;i++){
    const a=pi/6+i*pi/3,r=.171,x=r*Math.sin(a),z=r*Math.cos(a);
    add(root,new THREE.CylinderGeometry(.021,.022,.005,16),iron,x,.041,z);
    add(root,new THREE.CylinderGeometry(.016,.017,.013,6),steel,x,.049,z).rotation.y=a;
    add(root,new THREE.CylinderGeometry(.009,.009,.003,12),shoe,x,.056,z);
  }
  cast([[.115,.113],[.136,.119],[.138,.126],[.137,.138],[.132,.144],[.12,.15],[.116,.156]],iron);
  bead(.139,.132,.0045,copper);
  cast([[.121,.14],[.122,.154],[.121,.166],[.12,.179,.003],[.119,.192,.009],
    [.118,.211,.014],[.116,.261,.014],[.113,.32,.014],[.109,.391,.014],[.106,.461,.013],
    [.104,.491,.01],[.104,.507,.004],[.104,.516],[.105,.532],[.107,.54]],red,120);
  bead(.157,.12,.004,copper);
  cast([[.102,.521],[.111,.526],[.116,.536],[.116,.546],[.112,.551],[.107,.557]],iron);
  bead(.531,.112,.003,steel);
  cast([[.104,.548],[.108,.558],[.114,.571],[.116,.596],[.116,.713],[.121,.734],[.127,.746]],red);
  bead(.565,.11,.0045,copper);
  // Broad rolled rim shields the cream band from glancing carriage blows.
  cast([[.11,.725],[.122,.733],[.134,.739],[.138,.746],[.138,.759],[.134,.764],[.121,.768]],iron);
  cast([[.119,.758],[.123,.766],[.123,.808],[.12,.817]],ivory);
  bead(.764,.125,.0045,brass);
  cast([[.112,.81],[.131,.815],[.139,.82],[.142,.826],[.142,.834],[.139,.84],[.13,.844]],iron);
  bead(.838,.137,.003,steel);
  cast([[.125,.831],[.132,.84],[.132,.85],[.127,.857],[.12,.861],[.117,.872],[.112,.885],
    [.103,.9],[.09,.914],[.074,.925],[.056,.933],[.034,.939],[.014,.942],[0,.943]],red,64);
  bead(.853,.127,.004,copper);
  // Integral eyes take a removable barrier chain. A loose oval link remains on one side.
  for(const h of [-1,1]){
    const x=.149*h;
    add(root,new THREE.CylinderGeometry(.04,.042,.023,20),iron,.114*h,.65,0).rotation.z=pi/2;
    add(root,new THREE.TorusGeometry(.034,.013,10,28),iron,x,.65,0);
    add(root,new THREE.TorusGeometry(.034,.004,7,28),steel,x,.65,.01);
    add(root,new THREE.TorusGeometry(.034,.004,7,28),steel,x,.65,-.01);
  }
  const shackle=new THREE.CurvePath();
  const v=(y,z)=>new THREE.Vector3(.149,.571+y,z);
  shackle.add(new THREE.LineCurve3(v(.032,.034),v(-.032,.034)));
  shackle.add(new THREE.CubicBezierCurve3(v(-.032,.034),v(-.077,.034),v(-.077,-.034),v(-.032,-.034)));
  shackle.add(new THREE.LineCurve3(v(-.032,-.034),v(.032,-.034)));
  shackle.add(new THREE.CubicBezierCurve3(v(.032,-.034),v(.077,-.034),v(.077,.034),v(.032,.034)));
  add(root,new THREE.TubeGeometry(shackle,42,.008,9,true),steel);
  // Harbour authority badge, raised on both sides, with a forged stock anchor.
  for(const side of [0,pi]){
    const face=new THREE.Group();face.rotation.y=side;root.add(face);
    const disk=(r,d,z,mat)=>add(face,new THREE.CylinderGeometry(r,r,d,32),mat,0,.649,z).rotation.x=pi/2;
    disk(.074,.031,.105,copper);disk(.067,.008,.123,shield);
    add(face,new THREE.TorusGeometry(.067,.004,8,32),brass,0,.649,.127);
    add(face,new THREE.TorusGeometry(.009,.0033,7,16),brass,0,.687,.131);
    function relief(x,y,w,h,angle=0){
      add(face,new RoundedBoxGeometry(w,h,.009,1,.0025),brass,x,y,.131).rotation.z=angle;
    }
    relief(0,.644,.009,.079);relief(0,.669,.049,.008);
    const path=new THREE.CatmullRomCurve3([[-.041,.64],[-.03,.624],[0,.609],[.03,.624],[.041,.64]]
      .map(([x,y])=>new THREE.Vector3(x,y,.13)));
    add(face,new THREE.TubeGeometry(path,16,.005,7,false),brass);
    for(const h of [-1,1]){
      add(face,new THREE.ConeGeometry(.011,.02,4),brass,h*.04,.64,.131).rotation.z=-h*.42;
      for(const dy of [-.045,.045]){
        add(face,new THREE.SphereGeometry(.0045,8,5),copper,h*.035,.649+dy,.128);
      }
    }
  }
  return root;
}
