import * as THREE from "three";

// 갈대 다발 • a patch of common reed in late summer. Plant at the waterline.
export const view = [0.32, 0.22, 1];
export function createProp() {
  const reed = new THREE.Group();
  reed.name = "갈대 다발";
  let seed = 7419;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const U = new THREE.Vector3(0,1,0), V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = x => new THREE.Color(x);
  const dir = t => V(Math.cos(t),0,Math.sin(t));
  const geometry = name => ({
    name, p:[], c:[], uv:[], i:[],
    put(p,c,u,v) {this.p.push(p.x,p.y,p.z);this.c.push(c.r,c.g,c.b);this.uv.push(u,v)},
    strip(start,n) {
      for(let i=start;i<start+n-1;i++) this.i.push(i,i+1,i+n,i+n,i+1,i+n+1);
    },
    finish(rough) {
      const g = new THREE.BufferGeometry();
      g.setIndex(this.i);
      for (const [k,b,d] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2]])
        g.setAttribute(k,new THREE.Float32BufferAttribute(b,d));
      g.computeVertexNormals();
      const m = new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,roughness:rough});
      const mesh = new THREE.Mesh(g,m);
      mesh.name = name;
      reed.add(mesh);
    }
  });
  const stems=geometry("Jointed olive culms"), leaves=geometry("Folded reed flags – sage, jade and straw"),
        tufts=geometry("Silky panicles – toasted oat and cream");
  // A sequence of horizontal sections, with a little faceting on all sides.
  function stalk(batch, curve, sections, n=6) {
    for(let k=0;k<sections.length;k++) {
      const [f,r,tint] = sections[k], origin = curve(f), first = batch.p.length/3;
      for(let a=0;a<=n;a++){
        const th = a*Math.PI*2/n;
        batch.put(origin.clone().addScaledVector(dir(-th),r), C(tint).multiplyScalar(.95+.10*Math.cos(th)),a/n,f);
      }
      if(k)batch.strip(first-n-1,n+1);
    }
  }
  const flags = [
    ["#284e3d","#4b9163","#bacc68"], ["#315940","#85ae4d","#e1d26d"],
    ["#264e48","#49885e","#9ec671"], ["#354d2c","#a8ad44","#e9c965"],
    ["#485732","#c99945","#e2bb6a"]
  ];
  function blade(base,theta,span,rise,droop,width,palette) {
    const side = dir(theta), cross = dir(theta+Math.PI/2);
    const roll = random()*1.7-.85, twist=random()*1.8-.9, sway=random()*.24-.12;
    const [lo,mid,hi] = flags[palette].map(C);
    let prev;
    for (const [t,w] of [[0,.18],[.165,.66],[.36,1],[.5,.98],[.62,.89],[.72,.72],[.83,.51],[.91,.32],[1,.008]]) {
      const p = base.clone().addScaledVector(side,span*(.22*t+.78*t*t*(1.67-.67*t)))
        .addScaledVector(cross,sway*t*t)
        .addScaledVector(U,t*(rise-droop*t*t));
      const normal = side.clone().multiplyScalar(-rise+3*droop*t*t)
        .addScaledVector(U,span*(.22+.78*t*(3.34-2.01*t))).normalize();
      const a=roll+twist*t, edge=cross.clone().multiplyScalar(Math.cos(a)).addScaledVector(normal,Math.sin(a));
      normal.multiplyScalar(Math.cos(a)).addScaledVector(cross,-Math.sin(a));
      const tint = t<.46?lo.clone().lerp(mid,t/.46):mid.clone().lerp(hi,(t-.46)/.54);
      const first=leaves.p.length/3;
      for (const j of [-1,0,1]){
        const q = p.clone().addScaledVector(edge,j*width*w*.5).addScaledVector(normal,(j===0?-.12:.04)*width*w);
        if (base.y===0 && t===0) q.y=0;
        leaves.put(q,tint.clone().multiplyScalar([.85,1.16,.97][j+1]),(j+1)*.5,t);
      }
      if(t>0)leaves.strip(prev,3);
      prev=first;
    }
  }

  // Loose, feathery crowns. Each spray follows its parent arc as it opens.
  function plume(root,bend,length,width,tone) {
    const axis = t => root.clone().addScaledVector(U,t*length).addScaledVector(bend,t*(.46+.54*t));
    const hues = [
      ['#98532e','#df9852','#ffe4a4'],
      ['#8d4832','#d88a55','#ffd698'],
      ['#a76c34','#e5b260','#ffefbe']
    ][tone].map(C);
    stalk(tufts,axis,[[0,.005,hues[0]],[.19,width*.47,hues[0]],[.47,width*.62,hues[1]],[.76,width*.38,hues[2]],[1,.0006,hues[2]]],6);
    const spin = random()*5;
    for(let s=0;s<31;s++) {
      const t=.013+s*.027, theta=spin+s*2.4;
      const tilt=dir(theta), tangent=dir(theta+Math.PI*.5);
      const reach = width*(.65+random()*.71)*(1.08-.84*t);
      const extent = (.26+random()*.24)*(1-t*.73);
      const r=width*(.145+.189*random())*(1-.65*t);
      const first = tufts.p.length/3;
      const shade = .78+random()*.39;
      for(const [f,w] of [[0,.16],[.4,1],[.74,.67],[1,.012]]) {
        const center=axis(t+extent*f).addScaledVector(tilt,reach*(.12+1.45*f-.54*f*f));
        const col = hues[0].clone().lerp(hues[1],Math.min(1,.25+t+f*.95)).lerp(hues[2],(t*.4+f*.6)**1.2).multiplyScalar(shade);
        for (const j of [-1,1]) tufts.put(center.clone().addScaledVector(tangent,j*r*w),col,(j+1)/2,f);
        if(f)tufts.strip(tufts.p.length/3-4,2);
      }
      // Slender awns extend past some spikelets at slightly different angles.
      if(s%3===0) {
        const end=axis(t+extent*1.14).addScaledVector(tilt,reach*1.27);
        tufts.put(end,hues[2],.5,1);
        tufts.i.push(first+4,first+5,first+8);
      }
    }
  }
  const crowns = [
    [-.117,-.035,1.07,-.40,-.05,.312,-.063,1],
    [ .012,-.123,1.50,-.073,-.19,.393,.126,2],
    [ .116,-.024,1.32, .27,-.09,.355,.190,0],
    [-.078, .081,1.33,-.21, .17,.349,.055,0],
    [ .117, .081, .96, .34, .15,.298,.195,2],
    [ .015, .118,1.09, .079,.25,.325,.159,1]
  ];
  let upperFlag;
  crowns.forEach(([x,z,h,dx,dz,size,lean,pal],i)=>{
    const arc = t=> V(x+dx*t*(.75+.25*t)-.045*Math.sin(t*Math.PI),h*t,z+dz*t);
    const steps = [0,.17,.42,.72,1];
    const path = t=>{
      const end = steps.findIndex((value,index)=>index>0 && value>=t);
      const lo = steps[end-1], hi = steps[end];
      return arc(lo).lerp(arc(hi),(t-lo)/(hi-lo));
    };
    if(i===1) upperFlag = path(.809);
    stalk(stems,path,[[0,.015,"#614430"],[.17,.013,"#71602c"],[.42,.0095,"#86a047"],[.72,.0075,"#bcaf4b"],[1,.005,"#dda45a"]]);
    for(let j=0;j<3;j++){
      const f=.235+j*.214+random()*.066;
      const r=.015-.009*f;
      stalk(stems,path,[[f-.012,r*.92,"#667c38"],[f,r*1.25,"#d1c260"],[f+.006,r,"#737531"]]);
      blade(path(f),i*1.81+j*3.25,.35+random()*.19-.051*j,.5+random()*.15-.095*j,.24+random()*.22-.05*j,.08-.014*j, (i+j)%4);
    }
    plume(path(1),V(lean,0,dz*.14),size,.072*size/.35,pal);
  });
  for(let j=0;j<23;j++) {
    const a=j*2.399, age=(j%6)/5;
    const start = dir(a).multiplyScalar(.04+.117*age);
    blade(start,a+random()*.55-.275,.19+.358*age+random()*.11,.68-.24*age+.24*random(),.195+.17*age,.075+random()*.036,(j%6===5)?4:j%4);
  }
  blade(upperFlag,3.42,.244,.28,.22,.049,1);
  blade(V(-.082,0,.091),2.78,.574,.99,.32,.083,1);
  blade(V(.062,0,-.11),5.53,.518,.94,.24,.081,0);
  stems.finish(.79);
  leaves.finish(.7);
  tufts.finish(.93);
  return reed;
}
