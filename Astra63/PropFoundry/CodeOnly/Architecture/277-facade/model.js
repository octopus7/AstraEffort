import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Exterior repair for plaster or timber walls. Centered at floor XZ, back at
// z=-.031: place pivot 3.1 cm in front of the wall, at the bottom of the patch.
export const view = [.44,.34,1];
const {sin,cos,PI} = Math;
const texWidth = 1.5, rowHeight = .25;

// Coordinates for the cut ends, the pair of grain eyes, and the old iron spikes.
const boards = [
  {
    y:.089, depth:.049, palette:['#714127','#ad6839','#b77743','#dfa062'],
    outline:[[-.514,-.079],[-.321,-.082],[.082,-.079],[.465,-.083],[.487,-.077],
      [.577,-.075],[.589,-.038],[.537,-.035],[.539,-.024],[.626,-.018],
      [.62,.021],[.632,.035],[.62,.076],[.367,.081],[.236,.077],[.157,.081],
      [-.257,.08],[-.528,.074],[-.538,.046],[-.53,.008],[-.541,-.049]],
    eyes:[[.128,-.009,.052,.025],[-.25,.047,.022,.011]],
    fasteners:[[-.408,-.017,.016], [.454,.026,.015]],
    splits:[[-.543,.029,.143,.006],[.626,-.028,-.245,.012],[.59,-.066,-.049,.006]]
  },
  {
    y:.286, depth:.052, palette:['#77422b','#ba7445','#c5864f','#da9f6b'],
    outline:[[-.664,-.077],[-.635,-.094],[-.526,-.091],[-.452,-.082],[-.373,-.09],
      [.06,-.095],[.395,-.089],[.65,-.09],[.669,-.065],[.666,-.01],[.673,.054],
      [.666,.089],[.432,.09],[.145,.085],[-.194,.093],[-.526,.086],[-.645,.09],
      [-.651,.057],[-.674,.05],[-.66,.015],[-.58,.01],[-.577,.001],
      [-.657,-.009]],
    eyes:[[-.203,.003,.07,.028],[.338,-.044,.031,.015]],
    fasteners:[[-.43,.042,.014],[-.408,-.04,.016],[.458,-.022,.017]],
    splits:[[-.674,.005,.248,.011],[.674,.062,-.225,.008],[.671,.023,-.109,.006]]
  },
  {
    y:.48, depth:.043, palette:['#714932','#966340','#b17c4a','#d29f6c'],
    outline:[[-.584,-.08],[-.443,-.082],[-.295,-.078],[.194,-.084],[.525,-.076],
      [.552,-.064],[.547,.011],[.531,.07],[.474,.077],[.219,.082],[.126,.072],
      [.084,.078],[-.249,.077],[-.543,.082],[-.59,.062],[-.588,.025],[-.606,.013],
      [-.607,-.037]],
    eyes:[[-.075,-.019,.036,.017],[.23,.041,.029,.012]],
    fasteners:[[-.413,.011,.018],[.425,-.029,.015],[.447,.036,.014]],
    splits:[[-.612,-.039,.178,.009],[-.593,.035,.089,.005],[.552,-.004,-.189,.008]]
  }
];

function paintOak() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const density = 1024;
  canvas.width = texWidth*density;
  canvas.height = rowHeight*density*3;
  const c = canvas.getContext('2d');
  let seed=277;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  c.lineCap='round';
  c.lineJoin='round';
  function paint(points,fill,w=0) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    if (w) {
      c.strokeStyle=fill;
      c.lineWidth=w;
      c.stroke();
    } else {
      c.closePath();
      c.fillStyle=fill;
      c.fill();
    }
  }
  function pool(x,y,w,h,color,rotation=0,phase=0) {
    const points=[];
    for (let i=0;i<30;++i) {
      const t=2*PI*i/30;
      const r=1+.059*sin(3*t+phase)+.032*cos(t*5-.84*phase);
      const u=w*r*cos(t),v=h*r*sin(t);
      points.push([x+cos(rotation)*u-sin(rotation)*v,y+sin(rotation)*u+cos(rotation)*v]);
    }
    paint(points,color);
  }
  for (const [index,board] of boards.entries()) {
    c.setTransform(density,0,0,-density,canvas.width/2,canvas.height-density*(index+.5)*rowHeight);
    const base=c.createLinearGradient(0,-.102,0,.095);
    board.palette.forEach((tone,i)=>base.addColorStop([0,.21,.74,1][i],tone));
    c.fillStyle=base;
    c.fillRect(-.75,-.125,1.5,.25);
    c.save();
    c.beginPath();
    c.rect(-.75,-.125,1.5,.25);
    c.clip();

    // A common grain field bends sapwood and heartwood around the same knots.
    function warp(x,y) {
      let out=y+.005*sin(x*12+2.6*index+24*y)+.0024*cos(x*25-43*y)+.0014*sin(34*x+26*y);
      for (const [kx,ky,w,h] of board.eyes) {
        const dx=(x-kx)/(w*1.9),dy=(y-ky)/h;
        out+=Math.sign(dy)*h*1.26*Math.exp(-dx*dx-.49*Math.abs(dy));
      }
      return out;
    }
    function stroke(left,len,y,width,color) {
      const points=[], returnEdge=[];
      const steps = Math.max(6,Math.floor(83*len));
      for(let j=0;j<=steps;j++) {
        const t=j/steps, x=left+t*len, a=warp(x,y);
        const w=width*sin(t*PI)**.52*(.64+.17*sin(x*64)+.19*rand());
        points.push([x,a+w]);
        returnEdge.push([x,a-w]);
      }
      paint(points.concat(returnEdge.reverse()),color);
    }
    for (let j=0;j<27;j++)
      stroke(-.94+rand()*.53,.5+rand()*1.19,rand()*.214-.107,.004+rand()*.017,
        j%3 ? '#5325181a' : '#ffdc9f32');
    for (let j=0;j<98;j++) {
      const len=.12+rand()*.75, x=-.8+rand()*1.45, y=.204*rand()-.102;
      if (j%6===0) stroke(x,len,y-.002,.0021,'#ffcc873b');
      stroke(x,len,y,.00055+rand()**2*.0027,j%4 ? '#4f211944' : '#ffe0ae4d');
    }
    for (const [x,y,w,h] of board.eyes) {
      for (let i=0;i<9;++i) {
        const r=1.22-i*.132;
        const color=['#51271b90','#f8bc7455','#773b28cf','#c4824c','#632d1d',
          '#de904c','#874727','#61321f','#46261a'][i];
        pool(x+.003*sin(i),y+.001*cos(i),w*r,h*r,color,.081,index*.42+i*.19);
      }
      paint([[x-w*.48,y-h*.07],[x+.004,y-.004],[x+w*.89,y+.004]],'#361a16aa',.002);
    }
    // Localized chalky streaks on exposed ends, split fibers and fine checks.
    for (let i=0;i<95;i++) {
      const s=i%2?1:-1, y=.203*rand()-.101;
      const x=.47+.21*rand(), l=.032+.19*rand();
      stroke(s*x-l/2,l,y,.0008+rand()*.0037,i%5 ? '#f2dbad36' : '#6958452e');
    }
    for (const [x,y,len,w] of board.splits) {
      const lower=[[x,y-w*.7],[x+len*.21,y-w*.59],[x+len*.61,y-w*.07],
        [x+len*.72,y-w*.33],[x+len,y+w*.07]];
      paint(lower,'#ffcc80ae',.003);
      paint(lower.concat([[x+len*.7,y],[x+len*.38,y+w*.33],[x+len*.3,y+w*.11],
        [x,y+w*.64]]),'#47261cd9');
      paint([[x+.26*len,y],[x+.47*len,y+w],[x+.6*len,y+w*.96]],'#5a241987',.0016);
    }
    for (const [x,y,r] of board.fasteners) {
      pool(x,y-.012,r*.6,r*2.42,'#80452964');
      const g=c.createRadialGradient(x,y,r*.35,x,y,r*2.34);
      g.addColorStop(0,'#231410ed');
      g.addColorStop(.37,'#37180f99');
      g.addColorStop(.74,'#80381228');
      g.addColorStop(1,'#79300800');
      c.fillStyle=g;
      c.fillRect(x-.05,y-.05,.1,.1);
    }
    c.restore();
  }
  const result=new THREE.CanvasTexture(canvas);
  result.colorSpace=THREE.SRGBColorSpace;
  result.anisotropy=4;
  return result;
}

export function createProp() {
  const group = new THREE.Group();
  group.name='외벽 덧대는 판자';
  const wood=[], hardware=[];
  for (const [i,b] of boards.entries()) {
    const bevel=.006;
    const shape = new THREE.Shape(b.outline.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:b.depth-2*bevel,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:2,steps:1});
    g.clearGroups();
    const {position:p,normal:n,uv}=g.attributes;
    const colors=[];
    for (let j=0;j<p.count;j++) {
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)+bevel;
      const nx=n.getX(j),ny=n.getY(j),nz=n.getZ(j);
      const dx=Math.abs(nx)>.88 ? (z-b.depth*.5)*nx : 0;
      const dy=Math.abs(ny)>.88 ? (z-b.depth*.5)*ny*.8 : 0;
      uv.setXY(j,.5+(x+dx)/texWidth,(i+.5+(y+dy)/rowHeight)/3);
      const bright=1+.048*sin(25*x+18*y+i);
      const edge=nz>.24 && nz<.96;
      const c = new THREE.Color(edge ? 0xffefcc : 0xffffff)
        .multiplyScalar(bright*(edge ? 1.24 : nz>.9 ? 1 : .79));
      colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.translate(0,b.y,-.03+bevel);
    wood.push(g);

    for (const [x,y,r] of b.fasteners) {
      const f=x*16+b.y*32;
      const spike=new THREE.LatheGeometry([
        [0,-.005],[r*.81,-.005],[r*1.1,-.001],[r*1.04,.003],
        [r*.83,.008],[r*.7,.009],[0,.01]
      ].map(v=>new THREE.Vector2(...v)),7).toNonIndexed();
      spike.rotateX(PI/2);
      const p=spike.attributes.position, col=[];
      for (let k=0;k<p.count;++k) {
        const px=p.getX(k),py=p.getY(k),pz=p.getZ(k);
        const tone=pz<.002?0x40282a:pz<.007?0x6c5444:pz<.009?0x9e9a8d:0x626568;
        const color=new THREE.Color(tone).multiplyScalar(.92+.14*sin(f+px*142));
        col.push(color.r,color.g,color.b);
        p.setXYZ(k,px*.98,py*(.92+.16*sin(f+px*125)),pz+.09*py);
      }
      spike.computeVertexNormals();
      spike.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
      spike.rotateZ(f);
      spike.translate(x,y+b.y,b.depth-.03);
      hardware.push(spike);
    }
  }
  function add(parts,name,options) {
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,...options});
    mat.name=name;
    const mesh = new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=name;
    group.add(mesh);
  }
  const map=paintOak();
  add(wood,'Weathered split oak • exterior patch',{map,color:map?0xe9e2da:0xa96c43,roughness:.84});
  add(hardware,'Hand forged iron • oxidized nail heads',{metalness:.58,roughness:.56});
  // Register the lowest bevel and keep the patch centered around the XZ origin.
  const bounds = new THREE.Box3().setFromObject(group);
  for (const child of group.children) {
    child.geometry.translate(-(bounds.min.x+bounds.max.x)*.5,-bounds.min.y,-(bounds.min.z+bounds.max.z)*.5);
  }
  return group;
}
