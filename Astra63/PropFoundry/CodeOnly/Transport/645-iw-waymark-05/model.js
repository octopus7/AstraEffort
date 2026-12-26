import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.49,.245,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Railway kilometre stone No. 37';
  // Profile and lettering are laid out in millimetres. The end result is in metres.
  const mm=.001, PI=Math.PI;
  let seed=13354;
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;

  function limewash() {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=1024;c.height=2048;
    const g=c.getContext('2d');
    g.scale(2,2);
    g.translate(256,1024);
    g.scale(1,-1);
    // Separate wet earth, exposed granite, limestone wash and red lead cap.
    const stone=g.createLinearGradient(0,0,0,228);
    for(const [p,t] of [[0,'#554d42'],[.3,'#726a58'],[.72,'#a3967d'],[1,'#c0b096']])stone.addColorStop(p,t);
    g.fillStyle=stone;g.fillRect(-256,0,512,260);
    const white=g.createLinearGradient(0,174,0,727);
    white.addColorStop(0,'#cbb995');white.addColorStop(.21,'#e4d6b4');
    white.addColorStop(.82,'#efe0be');white.addColorStop(1,'#dac59f');
    g.fillStyle=white;g.beginPath();g.moveTo(-260,197);
    for(let x=-260;x<=260;x+=3)g.lineTo(x,190+rand()*8+Math.sin(x/34)*4);
    g.lineTo(260,1025);g.lineTo(-260,1025);g.closePath();g.fill();
    g.fillStyle='#2a4a45';g.fillRect(-256,208,512,15);
    g.fillStyle='#a33c29';g.fillRect(-256,698,512,9);
    const oxide=g.createLinearGradient(0,727,0,950);
    oxide.addColorStop(0,'#9e3024');oxide.addColorStop(.5,'#b53b27');oxide.addColorStop(1,'#c45c3a');
    g.fillStyle=oxide;g.fillRect(-256,724,512,302);

    function patch(x,y,w,h,paint) {
      g.fillStyle=paint;g.beginPath();
      g.moveTo(x-w*.8,y);g.lineTo(x-w*.35,y+h*.7);g.lineTo(x+w*.15,y+h);
      g.lineTo(x+w,y+.21*h);g.lineTo(x+w*.45,y-h*.9);g.lineTo(x-w*.48,y-h*.62);
      g.closePath();g.fill();
    }
    for(let i=0;i<1900;i++) {
      const x=rand()*512-256,y=rand()*1024;
      patch(x,y,rand()*28,rand()*16,rand()<.46?'#ffedde0b':'#422a1408');
    }
    for(let i=0;i<185;i++){
      const x=rand()*490-245,y=[727,208,655,955][i%4],l=12+rand()*137;
      const stain=g.createLinearGradient(0,y,0,y-l);
      stain.addColorStop(0,'#7d4b2b13');stain.addColorStop(1,'#7d4b2b00');
      g.fillStyle=stain;g.fillRect(x,y-l,.6+rand()*6,l);
    }
    for(let i=0;i<26000;i++){
      const x=rand()*512-256,y=rand()*1024,r=rand()**3*1.28+.18;
      patch(x,y,r*1.21,r,rand()<.58?'#583e2545':'#fff9d858');
    }
    // Scuffs concentrate along the corners, where the paint first wears through.
    for(let i=0;i<800;i++) {
      const x=(198+rand()**2*34)*(rand()>.5?1:-1),y=rand()*936;
      patch(x,y,rand()*4,rand()**2*7,rand()<.6?'#997d5682':'#f3d8ab69');
    }
    for(let i=0;i<390;i++) {
      const x=rand()*506-253,y=193+(rand()-.5)*rand()*80;
      patch(x,y,rand()*4,rand()*6,rand()<.77?'#84735a95':'#dac49eb7');
    }
    for(const [xx,yy,r] of [[-173,122,23],[118,79,29],[182,123,10],[-52,45,19],[-134,157,14],[30,118,12]]) {
      for(let i=0;i<110;i++) {
        const a=rand()*PI*2,d=rand()*r;
        patch(xx+Math.sin(a)*d,yy+Math.cos(a)*d*.75,rand()*4.4,rand()*5,
          ['#716d3c95','#afb06ca6','#5b5c3577','#93884f80'][i%4]);
      }
    }
    const t=new THREE.CanvasTexture(c);
    t.name='Brushwashed granite with weathered rail colours';
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }

  const stone=new THREE.MeshStandardMaterial({name:'Hewn granite and limewash',vertexColors:true,map:limewash(),roughness:.9});
  const material=(name,color,metalness=.22,roughness=.57)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const dark=material('Black green lead numerals',0x163436,.38,.48);
  const shadow=material('Weathering around the leadwork',0x70573c,.09,.83);
  const ivory=material('Cream enamel railway crest',0xffedc5,.26,.37);
  const brass=material('Brass crest boss',0xdaa657,.76,.32);

  // Six sections define a double-faced, splayed monolith with a round head,
  // hand-tooled edge bevels and small knocked-out corners at the buried end.
  function outline(d) {
    const p=[[-236+d,0],[236-d,0],[235-d,31],[231-d,37],[235-d,46],
      [231-d,168],[227-d,177],[229-d,181],[226-d,452],[223-d,463],[225-d,470]];
    for(let j=0;j<=32;j++) {
      const a=PI*j/32;
      p.push([(218-d)*Math.cos(a),742+(219-d)*Math.sin(a)]);
    }
    p.push([-220+d,625],[-219+d,618],[-221+d,610],[-228+d,265],
      [-224+d,258],[-228+d,240],[-231+d,137],[-225+d,124],[-232+d,106]);
    return p;
  }
  const verts=[],uvs=[],shades=[];
  const sections=[[-117,22,.97],[-113,13,1.06],[-99,0,.96],[99,0,.93],[113,13,1.05],[117,22,1]];
  const loops=sections.map(([z,d,v])=>outline(d).map(([x,y])=>[x,y,z,v]));
  function push(p,u,v) {
    verts.push(p[0]*mm,p[1]*mm,p[2]*mm);
    uvs.push(.5+u/512,v/1024);
    const c=p[3];shades.push(c,c,c);
  }
  for(let j=0;j<loops.length-1;j++) {
    const a=loops[j],b=loops[j+1];
    for(let i=0;i<a.length;i++) {
      const k=(i+1)%a.length;
      for(const p of [a[i],a[k],b[k],a[i],b[k],b[i]]) {
        // Unfold the sole separately so that its UVs also retain area.
        if(i===0)push(p,p[0],(p[2]+117)*.42);
        else push(p,j===2?p[2]:p[0],p[1]);
      }
    }
  }
  const plane=outline(22).map(([x,y])=>new THREE.Vector2(x,y));
  const tris=THREE.ShapeUtils.triangulateShape(plane,[]);
  for(const tri of tris) {
    for(const i of tri) {const p=loops[5][i];push(p,p[0],p[1]);}
    for(const i of tri.slice().reverse()){const p=loops[0][i];push(p,-p[0],p[1]);}
  }
  const body=new THREE.BufferGeometry();
  body.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  body.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
  body.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  body.computeVertexNormals();
  const core=new THREE.Mesh(body,stone);core.name='Chisel edged arched monolith';root.add(core);

  const parts=new Map();
  function collect(g,m) {
    if(!parts.has(m))parts.set(m,[]);
    const a=g.index?g.toNonIndexed():g;
    a.scale(mm,mm,mm);
    const list=parts.get(m);
    list.push(a,a.clone().rotateY(PI));
  }
  function path(p) {
    const s=new THREE.Shape();
    s.moveTo(...p[0]);
    for(const xy of p.slice(1)) {
      if(xy.length===2)s.lineTo(...xy);
      else if(xy.length===4)s.quadraticCurveTo(...xy);
      else s.bezierCurveTo(...xy);
    }
    s.closePath();return s;
  }
  function cut(p,m,z,d,b) {
    const g=new THREE.ExtrudeGeometry(path(p),{
      depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:8
    });
    const a=g.attributes.uv;
    for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)/512,a.getY(i)/1024);
    collect(g.translate(0,0,z),m);
  }

  // Hand-drawn foundry numerals, reversed as a complete face on the far side.
  const three=[[-157,595],[-154,631,-130,653,-88,653],
    [-45,653,-18,628,-18,590],[-18,560,-31,543,-57,533],
    [-27,524,-13,505,-13,473],[-13,427,-40,400,-89,400],
    [-133,400,-159,422,-161,466],[-124,471],
    [-121,447,-112,435,-89,435],[-66,435,-53,450,-53,474],
    [-53,501,-63,513,-97,513],[-107,513],[-107,548],[-95,548],
    [-69,548,-57,560,-57,585],[-57,607,-68,619,-88,619],
    [-106,619,-117,609,-121,590]];
  const seven=[[13,647],[164,647],[164,615],
    [133,563,97,491,88,405],[42,405],
    [55,489,88,564,121,611],[50,611],[46,578],[13,578]];
  const k=[[-78,363],[-63,363],[-63,334],[-37,363],[-18,363],
    [-46,332],[-16,288],[-35,288],[-56,321],[-63,313],[-63,288],[-78,288]];
  const m=[[-3,363],[17,363],[35,319],[53,363],[73,363],[73,288],[58,288],[58,338],
    [41,297],[29,297],[12,338],[12,288],[-3,288]];
  for(const glyph of [three,seven,k,m]){
    cut(glyph,shadow,117.05,.35,1.65);
    cut(glyph,dark,118.5,2.1,.72);
  }
  for(const sign of [-1,1]) {
    cut([[sign*95,326],[sign*144,330],[sign*155,326],[sign*144,322]],dark,117.4,.8,.5);
  }

  // An enamel winged locomotive wheel identifies the railway at a glance.
  const cy=822;
  collect(new THREE.TorusGeometry(51,5.1,8,44).translate(0,cy,121),ivory);
  for(let i=0;i<8;i++) {
    const t=i*PI/4;
    collect(new THREE.BoxGeometry(6,42,4).translate(0,27,0).rotateZ(t).translate(0,cy,119),ivory);
  }
  for(const sign of [-1,1]) {
    for(let i=0;i<3;i++) {
      const x=61-i*3,y=cy+15-i*18,w=92-i*23;
      cut([[sign*x,y],[sign*(x+12),y+12],[sign*(x+w),y+23-i*5],
        [sign*(x+w-10),y+8-i*4],[sign*(x+7),y-1]],ivory,117.5,2.5,.8);
    }
  }
  collect(new THREE.CylinderGeometry(15,15,6,20).rotateX(PI/2).translate(0,cy,120),ivory);
  collect(new THREE.CylinderGeometry(8,10,6,8).rotateX(PI/2).translate(0,cy,125),brass);
  for(const [mat,list] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(list),mat);
    mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
