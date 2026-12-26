import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Isolated pier footing. Place at a 1 m grid intersection, centered in XZ.
// 1 m square spread, 1 m deep. Seven .125 m brick courses under a .125 m
// bearing assembly. All four cast-in sockets finish below the y=0 datum.
export const view=[.75,.68,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Stepped brick spread footing';
  let seed=51861;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const color=hex=>new THREE.Color(hex);

  // Broken washes and flecks cover a large repeat. Every brick uses a different crop.
  function wash(stone) {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=768;
    const g=canvas.getContext('2d');
    g.fillStyle='#f4f0eb';
    g.fillRect(0,0,768,768);
    for(let i=0;i<800;i++){
      const x=roll()*768,y=roll()*768,w=8+roll()*74,h=4+roll()*25;
      g.fillStyle=roll()<.54?'rgba(255,255,255,.24)':'rgba(112,85,62,.050)';
      g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.46,y-h*.16);
      g.lineTo(x+w,y+4);g.lineTo(x+w*.7,y+h*.67);g.lineTo(x+w*.13,y+h);
      g.closePath();g.fill();
    }
    for(let i=0;i<(stone?17200:6800);i++){
      const x=roll()*768,y=roll()*768,r=.35+roll()*roll()*2.5;
      const dark=roll()<.57;
      g.fillStyle=dark?(stone?'#65554776':'#6e47334a'):'#fffff5cd';
      g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r*.6,y-r*.8);
      g.lineTo(x+r*1.46,y+r*.42);g.lineTo(x,y+r);
      g.closePath();g.fill();
      if(!stone && i%7===0) {
        g.fillStyle='#73483225';g.fillRect(x-4,y,r*5,.85);
      }
    }
    const t=new THREE.CanvasTexture(canvas);
    t.name=stone?'Mica and chisel flecks':'Fired clay slip and pores';
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=4;
    return t;
  }
  const clay=wash(false),grain=wash(true);
  seed=5094;
  function masonry(name,map,roughness=.86) {
    return new THREE.MeshStandardMaterial({name,vertexColors:true,map,roughness});
  }
  const brick=masonry('Red orange kiln fired brick',clay);
  const mortar=masonry('Recessed warm lime joints',grain);
  const granite=masonry('Dressed warm granite',grain,.76);
  const slate=masonry('Blue slate damp course',clay,.66);
  const socket=new THREE.MeshStandardMaterial({name:'Oxidised socket iron',color:0x465352,metalness:.65,roughness:.55});
  const lip=new THREE.MeshStandardMaterial({name:'Rubbed bronze ferrules',color:0xb78751,metalness:.64,roughness:.39});
  const well=new THREE.MeshStandardMaterial({name:'Recess inside anchor sockets',color:0x222a2c,roughness:.94});
  const bins=new Map();
  function keep(mat,g) {
    if(!bins.has(mat))bins.set(mat,[]);
    bins.get(mat).push(g.index?g.toNonIndexed():g);
  }
  // Each course is bonded all the way through. Individual arrises are clipped
  // by hand at different depths, including the exposed step shoulders.
  function ashlar(mat,x,z,w,d,sections,corner,base,rough=0,top=true) {
    const points=[],tints=[],uv=[],ox=roll(),oy=roll();
    const cut=Array.from({length:8},()=>corner+rough*roll()**3);
    const c=color(base);
    const rings=sections.map(([y,inset,tone])=>{
      const [left,right,rear,front]=Array.isArray(inset)?inset:Array(4).fill(inset);
      const x0=-w*.5+left,x1=w*.5-right,z0=-d*.5+rear,z1=d*.5-front;
      const run=[
        [x0+cut[0],z0],[x1-cut[1],z0],[x1,z0+cut[2]],[x1,z1-cut[3]],
        [x1-cut[4],z1],[x0+cut[5],z1],[x0,z1-cut[6]],[x0,z0+cut[7]]
      ];
      return run.map(([i,j])=>[i+x,y,j+z,tone*(1+rough*(roll()-.5)*7)]);
    });
    function tri(p,q,r,axis) {
      for(const a of [p,q,r]){
        points.push(...a.slice(0,3));
        tints.push(c.r*a[3],c.g*a[3],c.b*a[3]);
        uv.push(ox+1.6*(axis===0?a[2]:a[0]),oy+1.6*(axis===1?a[2]:a[1]));
      }
    }
    for(let i=0;i<rings.length-1;i++) for(let j=0;j<8;j++) {
      const k=(j+1)%8,a=rings[i],b=rings[i+1];
      const axis= Math.abs(a[k][0]-a[j][0])>Math.abs(a[k][2]-a[j][2])?2:0;
      tri(a[j],b[j],b[k],axis);tri(a[j],b[k],a[k],axis);
    }
    for(let j=0;j<8;j++) {
      const k=(j+1)%8,B=rings[0],T=rings.at(-1);
      tri([x,B[0][1],z,B[0][3]],B[j],B[k],1);
      if(top)tri([x,T[0][1],z,T[0][3]],T[k],T[j],1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();keep(mat,g);
    return rings.at(-1);
  }
  const colors=[0xa7543c,0xb2573c,0xad5337,0xa14b35,0xae603e,0x994937,0xb35c44,0xa7543c,0xbe6848];
  const widths=[1,1,.75,.75,.5,.5,.5];
  for(let row=0;row<7;row++) {
    const size=widths[row],y=-1+row*.125,shoulder=size>widths[row+1];
    // Queen closers beside each end header stagger the vertical joints.
    const headers=[.125,.0625,...Array(size/.125-3).fill(.125),.0625,.125];
    const stretch=Array(size/.25).fill(.25);
    const lengths=row%2?headers:stretch,depths=row%2?stretch:headers;
    const topCut=shoulder?.014:.004;
    const top=y+.12,shade=row===0?.76:row===1?.91:1;
    // Bed joint has a shallower shelf at a setback.
    ashlar(mortar,0,0,size,size,
      [[y+(row===0?.002:-.006),.006,.86],[top-topCut,.006,.97],[top-.003,.006+topCut,.9]],
      .003,0xc4b298);
    const next=widths[row+1]||.5;
    ashlar(mortar,0,0,next-.012,next-.012,[[top-.003,0,.9],[top+.014,0,.98]],.005,0xcbb9a0);
    for(let i=0;i<lengths.length;i++)for(let j=0;j<depths.length;j++) {
      const outside=[i===0,i===lengths.length-1,j===0,j===depths.length-1];
      const [xl,xr,zl,zr]=outside.map(edge=>edge?0:.0045+roll()*.0005);
      const dx=lengths[i]-xl-xr,dz=depths[j]-zl-zr;
      const x=lengths.slice(0,i).reduce((a,b)=>a+b,0)+xl+dx*.5-size*.5;
      const z=depths.slice(0,j).reduce((a,b)=>a+b,0)+zl+dz*.5-size*.5;
      const base=colors[Math.floor(roll()*colors.length)];
      const bottom=row===0?y:y+.005+roll()*.0015;
      const h=top-roll()*.001;
      const chipped=roll()<.18;
      const brightness=shade*(.95+roll()*.11);
      ashlar(brick,x,z,dx,dz,
        [[bottom,.004,.68*brightness],[bottom+.006,0,.96*brightness],
         [h-topCut,0,1.12*brightness],[h,outside.map(b=>b?topCut:.0025),1.22*brightness]],
        .003,base,chipped&&Math.min(dx,dz)>.08?.018:.005);
    }
  }
  ashlar(slate,0,0,.525,.525,[[-.126,.003,.72],[-.123,0,1],[-.112,0,1.24],[-.11,.002,1.2]],.011,0x474f53,.003);
  const rim=ashlar(granite,0,0,.562,.562,
    [[-.111,.013,.83],[-.101,0,1.04],[-.076,0,1.17],[-.071,.006,.86],
     [-.066,.006,1.08],[-.06,0,1.23],[-.012,0,1.37],[0,.013,1.56]],
    .013,0x998f80,.003,false);
  const outer=new THREE.Shape(rim.map(([x,y,z])=>new THREE.Vector2(x,-z)));
  for(const x of [-.172,.172]) for(const z of [-.172,.172]) {
    const hole=new THREE.Path();
    hole.absarc(x,-z,.034,0,Math.PI*2);
    outer.holes.push(hole);
    function turned(mat,profile) {
      keep(mat,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),24).translate(x,0,z));
    }
    turned(socket,[[.035,-.011],[.035,-.002],[.031,-.001],[.023,-.003],[.022,-.045]]);
    turned(lip,[[.031,-.002],[.030,-.0006],[.025,-.0006],[.024,-.0025]]);
    turned(lip,[[.023,-.015],[.021,-.016],[.021,-.019],[.023,-.02]]);
    keep(well,new THREE.CircleGeometry(.023,24).rotateX(-Math.PI/2).translate(x,-.042,z));
  }
  const face=new THREE.ShapeGeometry(outer,12).rotateX(-Math.PI/2);
  const tones=[],p=face.attributes.position;
  for(let i=0;i<p.count;i++) {
    const c=color(0x998f80).multiplyScalar(1.43+roll()*.09);
    tones.push(c.r,c.g,c.b);
    face.attributes.uv.setXY(i,1.6*p.getX(i)+.5,1.6*p.getZ(i)+.5);
  }
  face.setAttribute('color',new THREE.Float32BufferAttribute(tones,3));keep(granite,face);

  for(const [mat,list] of bins) {
    const mesh=new THREE.Mesh(mergeGeometries(list),mat);
    mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
