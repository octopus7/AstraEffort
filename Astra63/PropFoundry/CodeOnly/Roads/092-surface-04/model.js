import * as THREE from 'three';

// Dressed granite promenade. X is the run, 4 x 4 m, finished grade y=0.
// The ashlar bond and both 1 m lozenge courses repeat through the X cuts.
export const view=[.49,1.34,1];

function granite(rand) {
  if (typeof document==='undefined') return null;
  const n=512, canvas=document.createElement('canvas');
  canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d'), im=ctx.createImageData(n,n);
  const field=new Float32Array(n*n);
  for(let i=0;i<field.length;i++) field[i]=rand()-.5;
  const f=(a,b)=>field[(a&511)+((b&511)<<9)];
  function mineral(x,y) {
    const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
    return (1-v)*(f(a,b)*(1-u)+f(a+1,b)*u)+v*(f(a,b+1)*(1-u)+f(a+1,b+1)*u);
  }
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const t=f(x,y), grain=mineral(x*.39,y*.5);
    const fold=mineral(x*.021+y*.026,y*.036);
    const lobe=mineral(x*.099+fold*4,y*.12+fold*3);
    const quartz=grain+lobe*.32+t*.23;
    const mica=quartz<-.294 ? -69 : quartz>.308 ? 49 : 0;
    const v=224+mica+grain*42+t*42+fold*22+lobe*20;
    const pink=Math.max(0,lobe+fold*.5)*29;
    const i=4*(x+y*n);
    im.data[i]=v+pink; im.data[i+1]=v; im.data[i+2]=v-pink*.65; im.data[i+3]=255;
  }
  ctx.putImageData(im,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  map.name='Feldspar, quartz and dark mica';
  return map;
}

export function createProp(){
  const group=new THREE.Group();
  group.name='Granite walk with double lozenge edging';
  const stream=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const rand=stream(3738347251);
  const map=granite(stream(960243));
  const pos=[], uv=[], rgb=[];
  const mix=(a,b,t)=>a+(b-a)*t;
  const pt=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  function cornerCut(poly,amount) {
    const P=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],c=poly[(i+poly.length-1)%poly.length];
      const dist=v=>Math.hypot(v[0]-a[0],v[1]-a[1]);
      const r=amount*(.47+rand()*.82)*(rand()<.09?2:1);
      const before=pt(a,c,Math.min(.19,r*(.68+rand()*.62)/dist(c)));
      const after=pt(a,b,Math.min(.19,r/dist(b)));
      P.push(before,pt(pt(before,after,.5),a,.52),after);
    }
    return P;
  }
  // Offset each dressed edge independently, preserving the irregular arrises.
  function inset(P,r) {
    const edges=P.map((a,i)=>{
      const b=P[(i+1)%P.length], dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz);
      return [-dz/l,dx/l];
    });
    return P.map((a,i)=>{
      const u=edges[(i+P.length-1)%P.length],v=edges[i];
      const d=r/(1+u[0]*v[0]+u[1]*v[1]);
      return [a[0]+(u[0]+v[0])*d,a[1]+(u[1]+v[1])*d];
    });
  }
  function piece(outline,color,size=1,grade=-.003*rand()){
    const cx=outline.reduce((v,a)=>v+a[0],0)/outline.length;
    const cz=outline.reduce((v,a)=>v+a[1],0)/outline.length;
    const off=[rand(),rand()], C=new THREE.Color(color).multiplyScalar(.935+.125*rand());
    const foot=inset(outline,.004*size), poly=cornerCut(foot,.019*size);
    const wear=poly.map(()=>rand()*.0026);
    const point=(p,y,t)=>[p[0],y,p[1],t];
    function tri(a,b,c,side=0){
      for(const p of [a,b,c]){
        pos.push(p[0],p[1],p[2]);
        rgb.push(C.r*p[3],C.g*p[3],C.b*p[3]);
        uv.push((p[0]+side*p[1])*.85+off[0],(p[2]+side*p[1])*.85+off[1]);
      }
    }
    const ring=(d,h,light,w=0)=>{
      const M=inset(foot,d*size);
      return poly.map((p,i)=>{
        const k=Math.floor(i/3), c=foot[k];
        const q=[M[k][0]+(p[0]-c[0])*(1-d*11),M[k][1]+(p[1]-c[1])*(1-d*11)];
        return point(q,grade+h*size-w*wear[i],light*(.965+.07*rand()));
      });
    };
    const rings=[poly.map(p=>point(p,-.113,.49)),ring(0,-.017,.76,1),
      ring(.004,-.006,1,.6),ring(.012,0,1.09),ring(.028,0,.94)];
    const center=point([cx,cz],grade,1.045);
    const under=point([cx,cz],-.113,.48);
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length;
      for(let k=0;k<rings.length-1;k++){
        const a=rings[k],b=rings[k+1];
        tri(a[i],b[i],b[j],k===0?1:0);
        tri(a[i],b[j],a[j],k===0?1:0);
      }
      tri(center,rings[4][j],rings[4][i]); tri(under,rings[0][i],rings[0][j]);
    }
  }
  const rect=(x,z,w,d,...args)=>piece([[x,z],[x+w,z],[x+w,z+d],[x,z+d]],...args);
  const pick=a=>a[Math.floor(rand()*a.length)];
  // Header half-flags at alternate ends. A warm shell-grey stone occurs in the cool field.
  const flag=['#c2c4c0','#c6c4ba','#aeb9bc','#b4bec0','#c5b9ab','#a4b1b6','#c5c8c3'];
  for(let row=0;row<5;row++){
    for(let x=-2-(row%2)*.5;x<2;x++){
      const l=Math.max(x,-2), r=Math.min(x+1,2);
      rect(l,-1.4+row*.56,r-l,.56,pick(flag),1,row===2&&x===0?0:-rand()*.004);
    }
  }
  const basalt=['#536574','#556676','#455864','#4c5d6a','#576572'];
  for(const dir of [-1,1]){
    function strip(x,z,w,d,col,b){
      rect(x,dir===1?z:-z-d,w,d,col,b);
    }
    for(let i=0;i<8;i++){
      strip(i*.5-2,1.4,.5,.081,pick(['#b47b60','#a46552','#b9785d']),.51);
      strip(i*.5-2,1.751,.5,.249,pick(['#8d9ea7','#97a5ae','#8598a3']),.84);
    }
    for(let i=-2;i<2;i++){
      const z=dir*1.616, x=i+.5;
      for (const shift of [0,.635]) strip(i+shift,1.481,.365,.27,pick(basalt),.73);
      const corners=[[x-.135,z-.135],[x+.135,z-.135],[x+.135,z+.135],[x-.135,z+.135]];
      const mid=corners.map((p,k)=>pt(p,corners[(k+1)%4],.5));
      for(let k=0;k<4;k++)piece([corners[k],mid[k],mid[(k+3)%4]],pick(basalt),.4);
      piece(mid,'#efce92',.56);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.computeVertexNormals();
  const skin=new THREE.MeshStandardMaterial({name:'Bush-hammered granite and porphyry',map,bumpMap:map,bumpScale:.002,vertexColors:true,roughness:.81});
  group.add(new THREE.Mesh(geo,skin));
  function course(y,h,tone,name){
    const mat=new THREE.MeshStandardMaterial({name,color:tone,map,roughness:.97});
    const base=new THREE.Mesh(new THREE.BoxGeometry(4,h,4),mat);
    base.position.y=y; group.add(base);
  }
  course(-.117,.045,'#645e54','Dark lime pointing');
  course(-.163,.047,'#8b8277','Compacted granite fines');
  return group;
}
