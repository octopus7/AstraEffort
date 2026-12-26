import * as THREE from 'three';

// 자른 치즈 바퀴 · a 30 cm wheel with one 82° wedge pulled out of the cut.
// Both sides of the knife share exactly the same eyes and rind profile.
export const view=[.157,.72,1];

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Y=V(0,1),tau=Math.PI*2,deg=tau/360;
const radial=a=>V(Math.sin(a),0,Math.cos(a));
const rgb=x=>new THREE.Color(x);
const half=41*deg;

// Distances in the section are mm. The central press is slightly dished and
// the narrow lip is pinched where the sides met the mould.
const section=[
  [0,0,0xb6591b],[72,0,0xd57b25],[119,0,0xd8791e],[131,0,0xc5701d],
  [138,.68,0xcb641b],[143,2.1,0xdf7219],[147,4.8,0xe99026],[149,8,0xe47a1e],
  [150,12,0xc45d19],[150.1,15,0xc75516],[150.5,19,0xe17a1f],[151.3,32,0xe58925],
  [151.6,45,0xe87f1b],[151,62,0xde7318],[150.1,71,0xd36a13],[149.7,76,0xca5d19],
  [149.2,79,0xe47821],[147.5,82.6,0xf09328],[143,86,0xf6a63a],[137,88,0xf6b343],
  [132,88.7,0xe5972e],[128,88.8,0xe49332],[125,88.6,0xe79832],
  [123,88.1,0xdc8026],[121,88.45,0xec9f31],[118,88.65,0xf2ac38],
  [114,88.4,0xea9c30],[101,88,0xeaa537],[79,87.7,0xe9a33c],[55,87.6,0xefae3b],
  [28,87.8,0xf1b646],[0,88,0xf4b847]
];

function rindWash(){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=736;
  const ctx=canvas.getContext('2d');
  let s=402;
  const r=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#fff4dc';ctx.fillRect(0,0,1024,736);
  for(let i=0;i<1230;i++){
    const x=r()*1024,y=r()*736,w=5+41*r(),h=3+r()*(y<512?36:23);
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,i%3?'rgba(191,110,44,.24)':'rgba(255,255,238,.84)');
    g.addColorStop(1,i%3?'rgba(188,102,45,0)':'rgba(255,255,238,0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  // A faint impression of the hoop cloth along the belly of the wheel.
  for(let i=0;i<130;i++) {
    const x=r()*1024, y=550+r()*148, l=14+r()*87;
    ctx.lineWidth=.7+r()*.9;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+.35*l,y+1,x+.6*l,y-1.5,x+l,y-.5);
    ctx.strokeStyle=i%2?'#ffdda933':'#9c4c2435';
    ctx.stroke();
  }
  for(let i=0;i<604;i++){
    const x=r()*1024,y=8+720*r(),w=.55+r()*2.65;
    ctx.fillStyle='rgba(174,93,23,.25)';
    ctx.beginPath();ctx.ellipse(x,y,w*1.24,w*.56,r()-.5,0,tau);ctx.fill();
  }
  const t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=THREE.RepeatWrapping;t.anisotropy=5;
  return t;
}

class MeshSheet {
  p=[]; n=[]; uv=[]; c=[]; indices=[];
  add(p,n,u,v,color) {
    this.p.push(p.x,p.y,p.z);
    this.n.push(n.x,n.y,n.z);
    this.c.push(...color.toArray());
    this.uv.push(u,v);
    return this.p.length/3-1;
  }
  quad(a,b,c,d,flip=false) {
    if(flip)this.indices.push(a,c,b,a,d,c);
    else this.indices.push(a,b,c,a,c,d);
  }
  finish(group,name,map,roughness) {
    const g=new THREE.BufferGeometry();
    for(const [key,data,stride] of [['position',this.p,3],['normal',this.n,3],
      ['color',this.c,3],['uv',this.uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,stride));
    g.setIndex(this.indices);
    const m=new THREE.MeshStandardMaterial({vertexColors:true,map,roughness});
    m.name=name;
    const mesh=new THREE.Mesh(g,m);
    mesh.name=name;
    group.add(mesh);
  }
}

function press(a) {
  const rim=.94*Math.cos(a*4+.18)+.73*Math.sin(a*7)+.43*Math.sin(a*13);
  const rise=.8*Math.sin(a*3-.52)+.58*Math.sin(a*6)+.36*Math.cos(a*11-.72);
  return section.map(([r,h])=>[r+rim*(r/152)**2,h+rise*(r/152)*(h/88)]);
}

const holes=[
  [[14,54,5,4.8],[29,20,8.3,7.1],[38,68,3.2,3.7],[40,43,4.5,3.7],[58,60,11.8,10.6],
    [63,25,4.4,4],[78,38,2.7,2.8],[89,21,9.6,8.2],[91,66,6.6,7.1],[111,44,12.9,12.2],
    [126,70,3.6,4.2],[132,19,5.8,4.8],[136,56,3,2.7]],
  [[15,21,4.5,4.3],[27,60,10.1,9.3],[41,31,6.3,5.7],[48,51,3,3.4],[63,18,3.8,3.5],
    [69,46,12,11.6],[82,68,4.7,4.3],[88,23,4.1,3.8],[101,45,6.3,5.2],
    [112,66,9.1,8.3],[118,20,10,9.4],[133,45,3.2,3.2]]
];

export function createProp() {
  const parent=new THREE.Group();
  parent.name='자른 치즈 바퀴';
  const wax=new MeshSheet(),paste=new MeshSheet();

  function sector(center,start,end,turn,n){
    const place=(f,r,y)=>center.clone().addScaledVector(f,r).addScaledVector(Y,y);
    // Separate plane and circumference projections keep the pressed centre smooth.
    for(const [lo,hi] of [[0,5],[5,18],[18,section.length-1]])for(let i=0;i<=n;i++){
      const a=start+(end-start)*i/n;
      const f=radial(a+turn), profile=press(a);
      const N=hi-lo+1;
      for(let j=lo;j<=hi;j++){
        const [radius,height]=profile[j];
        const [q,h]=profile[Math.max(0,j-1)],[p,g]=profile[Math.min(j+1,section.length-1)];
        const norm=f.clone().multiplyScalar(g-h).addScaledVector(Y,q-p).normalize();
        const pigment=rgb(section[j][2]).multiplyScalar(1+radius/152*(
          .061*Math.sin(a*4+height*.049)+.036*Math.cos(a*8+j*.76)+.019*Math.cos(a*19+j)));
        const u=lo===5?a/tau:((lo?256:768)+1.6*radius*Math.sin(a))/1024;
        const v=1-(lo===5?624-(height-44)*2:256+1.6*radius*Math.cos(a))/736;
        const id=wax.add(place(f,radius,height),norm,u,v,pigment);
        if(i<n && j<hi) {
          if(j)wax.indices.push(id,id+N,id+N+1);
          if(j<section.length-2)wax.indices.push(id,id+N+1,id+1);
        }
      }
    }
    for(let k=0;k<2;k++){
      const a=k?end:start,f=radial(a+turn);
      const normal=radial(a+turn+(k?1:-1)*Math.PI/2);
      const profile=press(a);
      function vertex(x,y,shade,depth=0,direction=normal) {
        return paste.add(place(f,x,y).addScaledVector(normal,-depth),direction,x/152,y/89,shade);
      }
      const polygon=[], ids=[];
      for(let j=0;j<section.length;j++){
        const [r,y]=profile[j];
        const r1=r*.972,y1=3.1+y*.928;
        const amber=vertex(r,y,rgb(0xe98c20));
        const cream=vertex(r1,y1,rgb(0xffd66e));
        polygon.push(new THREE.Vector2(r1,y1));ids.push(cream);
        if(j)paste.quad(amber-2,amber,cream,cream-2,k===1);
      }

      // Cut eyes are actual recessed bowls. Each has its own skew and outline.
      const cuts=[];
      const layer=(a%tau)>Math.PI?1:0;
      for(const [x,y,rx,ry] of holes[layer]){
        const count=rx>6?17:11;
        const hole=[],rim=[];
        function point(j,s,t) {
          const b=-j/count*tau;
          const d=s*(1+.047*Math.sin(3*b+y)+.038*Math.sin(5*b+x));
          const u=d*Math.cos(b), v=d*Math.sin(b);
          const px=x+rx*(u+.085*v),py=y+ry*v;
          if(s===1)hole.push(new THREE.Vector2(px,py));
          const dip=normal.clone().addScaledVector(f,-u*t).addScaledVector(Y,-v*t).normalize();
          return [px,py,dip];
        }
        for(let j=0;j<count;j++) {
          const [u,v]=point(j,1,0);
          const index=vertex(u,v,rgb(0xffd970));
          ids.push(index);rim.push(index);
        }
        cuts.push(hole);
        let last=rim;
        for(const [scale,depth,slope,tone] of [[.91,.045,.61,0xffc34c],[.72,.34,1.47,0xe59025],
          [.41,.532,1.12,0xc86f1a]]){
          const row=[];
          for(let j=0;j<count;j++) {
            const [u,v,dip]=point(j,scale,slope);
            const shade=rgb(tone).multiplyScalar(1-.119*(v-y)/ry);
            row.push(vertex(u,v,shade,depth*rx,dip));
          }
          for(let j=0;j<count;j++){
            const q=(j+1)%count;
            paste.quad(last[j],row[j],row[q],last[q],k===1);
          }
          last=row;
        }
        const hub=vertex(x,y,rgb(0xb96320),.61*rx);
        for(let j=0;j<count;j++){
          const q=(j+1)%count;
          paste.indices.push(hub,last[k?j:q],last[k?q:j]);
        }
      }
      const faces=THREE.ShapeUtils.triangulateShape(polygon,cuts);
      for(const [a,b,c] of faces)paste.indices.push(ids[a],ids[k?c:b],ids[k?b:c]);
    }
  }

  sector(V(0,0,-79),half,tau-half,0,78);
  sector(V(-24,0,151),tau-half,tau+half,99*deg,25);
  wax.finish(parent,'Amber washed rind and pressed mould lip',rindWash(),.56);
  paste.finish(parent,'Butter-yellow cut faces and cheese eyes',null,.76);
  parent.scale.setScalar(.001);
  return parent;
}
