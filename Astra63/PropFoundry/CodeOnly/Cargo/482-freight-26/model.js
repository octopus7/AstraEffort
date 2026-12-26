import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.66,.60,1];

export function createProp() {
  const crate=new THREE.Group();
  crate.name='Orchard apple crate';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {PI,sin,cos,exp,abs}=Math;
  const TAU=PI*2;
  let seed=43711;
  const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  // Every face samples a sawn board lengthwise. The last two strips are
  // painted battens, with the green worn back to pale wood at the arrises.
  function plankAtlas() {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'); c.width=1024;c.height=1024;
    const g=c.getContext('2d');
    const base=['#ba804a','#c18a55','#aa713f','#ce9052','#b47c49','#bd8855','#315d51','#426859'];
    for(let i=0;i<8;i++){
      g.save();g.translate(0,i*128);
      g.beginPath();g.rect(0,0,1024,128);g.clip();
      g.fillStyle=base[i];g.fillRect(0,0,1024,128);
      const paint=i>=6;
      const knotX=130+random()*764,knotY=22+random()*84;
      const grain=(x,y)=>{
        const d=y-knotY;
        return y+sin(x*.011+i+y*.015)*2.45+sin(x*.017+i+y*.096)*1.5+
          15*d/(abs(d)+2)*exp(-((x-knotX)**2)/11500-d*d/1800);
      };
      for(let j=0;j<255;j++){
        const y=random()*146-7, left=random()*1340-410, width=38+random()*744;
        g.beginPath();
        for(let x=left;x<=left+width;x+=14)g.lineTo(x,grain(x,y)+random()*.7);
        g.lineWidth=.7+random()**3*4;
        g.strokeStyle=random()>.55?'rgba(255,216,153,.24)':paint?'rgba(18,47,41,.24)':'rgba(102,55,30,.24)';
        g.stroke();
      }
      if(!paint){
        for(let j=0;j<6;j++){
          g.beginPath();
          g.ellipse(knotX,knotY,36-j*6,13-j*2,-.035,0,TAU);
          g.strokeStyle='#86532f';g.lineWidth=1.55;g.stroke();
          g.fillStyle='rgba(110,55,19,.11)';g.fill();
        }
      }
      for(let j=0;j<320;j++) {
        const x=random()*1024,y=random()*128;
        g.fillStyle=random()<.5?'rgba(235,188,128,.32)':'rgba(76,32,15,.115)';
        g.fillRect(x,y,random()*33+1,random()*1.8+.4);
      }
      for(const s of [-1,1]){
        const y=s>0?0:128;
        for(let j=0;j<180;j++){
          g.fillStyle=paint?'rgba(225,163,102,.55)':'rgba(255,209,137,.33)';
          g.fillRect(random()*1024,y+s*random()*4,random()*90,s*(random()*4+1));
        }
        const x=s===1?0:1024;
        for(let j=0;j<10;j++){
          let v=random()*128, d=random()*62;
          g.fillStyle=paint?'rgba(208,152,93,.68)':'rgba(99,51,21,.49)';
          g.beginPath();g.moveTo(x,v);g.lineTo(x+s*d,v+1.4);g.lineTo(x,v+3);g.fill();
        }
      }
      g.restore();
    }
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    return t;
  }
  const timber=plankAtlas();
  // Keep the fruit arrangement independent of whether a canvas is available.
  seed=95026;
  const mat=(name,color,roughness=.63,metalness=0,opts={})=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,...opts});
  const pine=mat('Resawn orchard pine',timber?0xffffff:0xbc824f,.75,0,{map:timber});
  const green=mat('Scuffed green batten paint',timber?0xffffff:0x355645,.7,0,{map:timber});
  const iron=mat('Hand driven iron nails',0x4b4744,.43,.58);
  const rust=mat('Oxidised nail rims',0x74442e,.68,.23);
  const skin=mat('Apple skins with sun blush',0xffffff,.4,0,{vertexColors:true});
  const leaves=mat('Orchard foliage',0xffffff,.59,0,{vertexColors:true,side:THREE.DoubleSide});
  const stems=mat('Apple stalks',0x684124,.79);
  const groups=new Map();
  function add(m,g) {
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g.index?g.toNonIndexed():g);
  }
  function atlasUV(g,w,h,d,strip) {
    const p=g.getAttribute('position'), uv=g.getAttribute('uv'), n=g.getAttribute('normal');
    for(let i=0;i<p.count;i++){
      const a=p.getX(i)/w,b=p.getY(i)/h,z=p.getZ(i)/d;
      let u=a,v=b;
      if(abs(n.getY(i))>.85)v=z;
      else if(abs(n.getX(i))>.85)u=z*d/w;
      uv.setXY(i,.5+u*.995,1-(strip+.5-v*.965)/8);
    }
  }
  function board(w,h,d,p,strip,ry=0,rz=0,withGrip=false) {
    let g;
    if(withGrip) {
      const shape=new THREE.Shape();
      shape.moveTo(-w/2,-h/2);shape.lineTo(w/2,-h/2);
      shape.lineTo(w/2,h/2);shape.lineTo(-w/2,h/2);shape.closePath();
      const hole=new THREE.Path();const r=.0152, a=.049;
      hole.moveTo(-a,r);
      hole.lineTo(a,r);hole.absarc(a,0,r,PI/2,-PI/2,true);
      hole.lineTo(-a,-r);hole.absarc(-a,0,r,-PI/2,PI/2,true);
      shape.holes.push(hole);
      g=new THREE.ExtrudeGeometry(shape,{depth:d-.0036,bevelThickness:.0018,bevelSize:.0018,bevelSegments:1,curveSegments:6});
      g.translate(0,0,-(d-.0036)/2);
    } else {
      g=new RoundedBoxGeometry(w,h,d,1,.0021);
    }
    atlasUV(g,w,h,d,strip);
    g.rotateY(ry);g.rotateZ(rz);g.translate(p.x,p.y,p.z);add(strip>5?green:pine,g);
  }
  function nail(p,axis,sign) {
    const r=.00435+random()*.00065;
    const head=new THREE.SphereGeometry(r,9,4,0,TAU,0,PI/2);
    head.scale(1,.55,1);
    const rim=new THREE.CylinderGeometry(r*1.25,r*1.42,.0009,9);
    for(const g of [head,rim]) {
      g.rotateY(TAU*random());
      if(axis==='x')g.rotateZ(-sign*PI/2);
      else g.rotateX(sign*PI/2);
      g.translate(p.x,p.y,p.z);
    }
    add(iron,head);add(rust,rim);
  }
  // Slotted end boards sit between the two runs of horizontal laths.
  const rows=[[.042,.058],[.115,.055],[.1935,.065]];
  for(let i=0;i<5;i++)board(.519,.014,.07,V(0,.02,(i-2)*.0723),[2,1,5,0,3][i]);
  for(const s of [-1,1]) {
    board(.386,.013,.052,V(s*.223,.0065,0),2,PI/2);
    for(let i=0;i<rows.length;i++){
      const [y,h]=rows[i];
      board(.553,h,.016,V(0,y,s*.189),s===1?[0,3,1][i]:[1,0,4][i]);
      board(i===2?.3584:.362,i===2?h-.0036:h,.016,V(s*.268,y,0),
        s>0?[5,2,4][i]:[4,1,2][i],PI/2,0,i===2);
      for(const end of [-1,1]) {
        for(const side of [-1,1]){
          nail(V(end*.242+random()*.002,y+.016*side+random()*.0014,s*.211),'z',s);
          nail(V(s*.276,y+.017*side, end*(.153+random()*.003)),'x',s);
        }
      }
    }
    for(const end of [-1,1]){
      board(.227,.041,.014,V(end*.242,.126,s*.204),end*s===1?6:7,0,PI/2);
      // The end laths are fixed into solid interior corner blocks.
      board(.212,.016,.020,V(end*.252,.12,s*.171),2,0,PI/2);
    }
  }

  function colored(m,p,c,uv,idx) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();add(m,g);
  }
  function stalk(points,r) {
    add(stems,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),4,r,6,false));
  }
  function leaf(root,angle,length,rise) {
    const p=[],c=[],uv=[],index=[];
    const dir=V(sin(angle),0,cos(angle)), perp=V(dir.z,0,-dir.x);
    const pale=new THREE.Color(0x97b249), dark=new THREE.Color(0x335d27);
    for(let j=0;j<=7;j++){
      const v=j/7, width=.013*sin(v*PI)**.78+.00023;
      for(let i=0;i<5;i++){
        const u=(i-2)/2;
        const pt=root.clone().addScaledVector(dir,v*length).addScaledVector(perp,width*u+.005*sin(v*PI));
        pt.y+=rise*v+(.009+.0045*(1-abs(u)))*sin(PI*v)+.005*u*v;
        const color=dark.clone().lerp(pale,i===2?.95:.21+.31*v+.19*u);
        p.push(pt.x,pt.y,pt.z);c.push(color.r,color.g,color.b);uv.push(.5+u*.5,v);
        const id=j*5+i;
        if(i<4 && j<7)index.push(id,id+5,id+1,id+5,id+6,id+1);
      }
    }
    colored(leaves,p,c,uv,index);
  }
  const cultivars=[
    [0xaa2220,0xe58427],[0x992125,0xd84427],[0xc8361c,0xffba42],
    [0x9da52f,0xeac444],[0xb02721,0xef692c],[0x961820,0xcd391b]
  ];
  const topProfile=[[.055,.663],[.185,.783],[.375,.869],[.607,.853],[.823,.704],[.963,.443],[1,.133],[.964,-.185],[.84,-.515],[.642,-.766],[.378,-.862],[.145,-.733],[.041,-.681]];
  const insideProfile=[[.055,.7],[.71,.792],[1,.234],[.96,-.266],[.69,-.77],[.075,-.68]];
  function apple(center,r,layer,kind,hasLeaf) {
    const top=layer===2;
    const rings=top?topProfile:insideProfile,n=top?16:9;
    const base=new THREE.Color(cultivars[kind][0]), blush=new THREE.Color(cultivars[kind][1]);
    const tone=random()*TAU;
    const tilt=new THREE.Quaternion().setFromEuler(new THREE.Euler(random()*.68-.34,random()*TAU,random()*.72-.36));
    const place=(x,y,z)=>V(x*r,y*r,z*r).applyQuaternion(tilt).add(center);
    const p=[],c=[],uv=[],idx=[];
    function vertex(pt,color,u,v){
      p.push(pt.x,pt.y,pt.z);c.push(color.r,color.g,color.b);uv.push(u,v);
    }
    for(let j=0;j<rings.length;j++){
      const [rad,h]=rings[j];
      for(let i=0;i<n;i++){
        const a=i*TAU/n,lobes=sin(5*a+tone);
        const d=rad*(1+.023*lobes+.012*cos(3*a+tone));
        const y=h*(1+.047*lobes*abs(h)*rad);
        const pt=place(d*sin(a),y,d*cos(a));
        const red=base.clone().lerp(blush,.045+.64*((1+sin(a+tone))*.5)**3+.052*sin(7*a+.32*j));
        const surface=.69+.27*h+.125*random();
        red.multiplyScalar((top?1:layer===1?.64:.47)*surface*(.48+.52*Math.min(1,rad*2.1)));
        vertex(pt,red,i/n,(h+1)/2);
        const q=j*n+i,b=j*n+(i+1)%n;
        if(j<rings.length-1)idx.push(q,q+n,b,b,q+n,b+n);
      }
    }
    for(const s of [-1,1]){
      const pole=p.length/3,start=s===1?0:n*(rings.length-1);
      vertex(place(0,s*.645,0),base.clone().multiplyScalar(.45),.5,(1+s)/2);
      for(let i=0;i<n;i++) {
        const j=start+i,k=start+(i+1)%n;
        if(s===1)idx.push(pole,j,k);else idx.push(pole,k,j);
      }
    }
    colored(skin,p,c,uv,idx);
    if(!top)return;
    const joint=place(.02,.942,0),tip=place(.15,1.215,.057);
    stalk([place(0,.59,0),joint,tip],.0019);
    if(hasLeaf)leaf(joint.clone().lerp(tip,.52),tone,.035+random()*.016,.005+random()*.019);
  }
  const selection=[0,2,1,4,3,1, 4,1,3,2,4,0, 2,0,4,1,2,3, 1,4,2,3,0,4];
  for(let k=0;k<3;k++)for(let j=0;j<4;j++)for(let i=0;i<6;i++) {
    const x=(i-2.5)*.085+random()*.0028-.0014,z=(j-1.5)*.086+.003*random()-.0015;
    const y=.063+k*.074+(k===2?random()*.012:random()*.003);
    const corner=(i===0||i===5)&&(j===0||j===3);
    const r=(corner?.0395:.041)+random()*.0027;
    const index=j*6+i;
    apple(V(x,y,z),r,k,k===2?selection[index]:Math.floor(random()*6),[0,2,5,7,10,12,15,17,19,22].includes(index));
  }
  for(const [m,parts]of groups)crate.add(new THREE.Mesh(mergeGeometries(parts),m));
  return crate;
}
