import * as THREE from 'three';

// Straight strip foundation, 4.000 m along X, 0.600 m wide and 0.600 m deep.
// Lay on a 4 m pitch. X ends are flush, +Z is the street, Y=0 is the wall bed.
export const view = [.977,.693,1];

export function createProp(){
  const foundation=new THREE.Group();
  foundation.name='Rusticated granite strip footing';
  let seed=51371;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const range=(a,b)=>a+(b-a)*random();
  // Tileable metre-square mineral wash. Broad feldspar patches under fine
  // mica inclusions, with no dependence on image files or a loaded font.
  function mineralWash(){
    const size=512;
    const pixels=new Uint8Array(size*size*4);
    const lattices=[4,12,32,96].map(n=>{
      const values=Float32Array.from({length:n*n},()=>range(-1,1));
      return (x,y)=>{
        const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v);
        const p=u-i,q=v-j,a=p*p*(3-2*p),b=q*q*(3-2*q);
        const ii=(i+1)%n,jj=(j+1)%n;
        return (1-b)*((1-a)*values[j*n+i]+a*values[j*n+ii])+
          b*((1-a)*values[jj*n+i]+a*values[jj*n+ii]);
      };
    });
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const cloud=lattices[0](i,j),vein=lattices[1](i,j),feldspar=lattices[2](i,j),quartz=lattices[3](i,j);
      const s=random(),flake=s<.036?-113:s<.076?-54:s>.908?34:range(-6,7);
      const gray=221+cloud*14+vein*12+feldspar*16+quartz*14+flake;
      const k=4*(i+size*j);
      pixels[k]=Math.min(255,gray+feldspar*3);
      pixels[k+1]=Math.min(255,gray+vein*2);
      pixels[k+2]=Math.min(255,gray-cloud*6);
      pixels[k+3]=255;
    }
    for(let i=0;i<1640;i++){
      const x=Math.floor(random()*size),y=Math.floor(random()*size);
      const d=random()<.74?-1:1;
      const l=range(1,4),w=range(.6,1.75);
      const level=random()<.35?range(.24,.65):range(1.21,1.72);
      for(let a=0;a<l;a++)for(let b=0;b<w;b++){
        const k=4*(((y+b+Math.floor(d*a*.52)+size)%size)*size+((x+a)%size));
        for(let c=0;c<3;c++)pixels[k+c]=Math.min(255,pixels[k+c]*level);
      }
    }
    const map=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
    map.name='Feldspar and mica grain';
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
    map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
    return map;
  }
  const granite=new THREE.MeshStandardMaterial({name:'Warm hewn granite',color:0x998f80,vertexColors:true,roughness:.89,map:mineralWash()});
  const grout=new THREE.MeshStandardMaterial({name:'Sand and lime mortar',color:0xc1b297,vertexColors:true,roughness:.97});
  const lead=new THREE.MeshStandardMaterial({name:'Lead caulking',color:0x736f65,vertexColors:true,metalness:.36,roughness:.68});
  const iron=new THREE.MeshStandardMaterial({name:'Blackened wrought iron cramps',color:0x4b4e4c,vertexColors:true,metalness:.58,roughness:.59});
  const batches=new Map();
  const V=THREE.Vector3,ab=new V(),ac=new V();
  const point=(x,y,z,t=1)=>[x,y,z,t];
  let hue=0,shade=1,shift=0;
  // Separate stone UV projections avoid stretching over bevels and rough faces.
  function tri(m,a,b,c,axis){
    ab.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    ac.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
    ab.cross(ac);
    if(ab.lengthSq()<1e-21)return;
    if(ab.x*axis[0]+ab.y*axis[1]+ab.z*axis[2]<0)[b,c]=[c,b];
    const nx=Math.abs(ab.x),ny=Math.abs(ab.y),nz=Math.abs(ab.z);
    const top=ny>nx&&ny>nz,end=nx>nz&&!top;
    if(!batches.has(m))batches.set(m,{pos:[],uv:[],col:[]});
    const data=batches.get(m);
    for(const [x,y,z,f=1] of [a,b,c]){
      const s=m===granite,earth=Math.max(0,-y-.394)*1.11;
      const v=f*(s?shade:1)*(1-earth);
      data.pos.push(x,y,z);
      data.col.push(v*(1+(s?hue:0)-earth*.37),v*(1-earth*.025),v*(1.058-(s?hue:0)-earth*.36));
      data.uv.push((end?z:x)+shift,(top?z:y)+shift*.3);
    }
  }
  function quad(m,a,b,c,d,n){tri(m,a,b,c,n);tri(m,c,d,a,n);}
  // Horizontal layers give the water table a sloping arris above a narrow drip.
  function masonry(m,left,right,levels,cut){
    const rings=levels.map(([y,d,trim,k])=>{
      const l=left+(left<=-1.999?0:trim),r=right-(right>=1.999?0:trim);
      const q=cut;
      return [[l+q,-d],[r-q,-d],[r,-d+q],[r,d-q],[r-q,d],[l+q,d],[l,d-q],[l,-d+q]]
        .map(([x,z])=>point(x,y,z,k));
    });
    const n=[[0,0,-1],[1,0,-1],[1,0,0],[1,0,1],[0,0,1],[-1,0,1],[-1,0,0],[-1,0,-1]];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      for(let a=1;a<rings.length;a++){
        const p=rings[a-1],q=rings[a];
        quad(m,p[i],p[j],q[j],q[i],n[i]);
      }
      for(const s of [-1,1]){
        const row=s===1?rings.at(-1):rings[0];
        const mid=point((left+right)/2,row[0][1],0,s===1?1.075:.81);
        tri(m,row[i],row[j],mid,[0,s,0]);
      }
    }
  }
  // A projecting split face bounded by a dressed margin. The uneven perimeter
  // and short chisel strokes are cut separately on the street and cellar sides.
  function boss(l,r,low,high,depth,sign){
    const w=r-l,h=high-low,cols=Math.round(w/.074)+1,rows=5;
    const face=[];
    for(let j=0;j<=rows;j++){
      const line=[];
      for(let i=0;i<=cols;i++){
        const side=i===0||i===cols,edge=j===0||j===rows;
        const rim=side||edge;
        const dx=side?.005:.019,dy=edge?.005:.011;
        const x=l+w*i/cols+range(-dx,dx)+(side&&edge?(i===0?.018:-.018):0);
        const y=low+h*j/rows+range(-dy,dy);
        const f=rim?-.0013:range(.007,.018);
        const k=rim?range(.74,.92):range(.93,1.19);
        line.push(point(x,y,sign*(depth+f),k));
      }
      face.push(line);
    }
    const n=[0,0,sign];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=face[j][i],b=face[j][i+1],c=face[j+1][i+1],d=face[j+1][i];
      if(random()<.5)quad(granite,a,b,c,d,n);else quad(granite,b,c,d,a,n);
    }
    for(let i=0;i<Math.floor(w*40);i++){
      const x=l+range(.01,.024)+i*.024;
      if(x>r-.009)break;
      const t=range(.003,.006),z=sign*(depth+.00048);
      const y=low-.008;
      tri(granite,point(x,y,z,.65),point(x+t,y,z,.83),point(x+.008,low+range(.001,.012),z,.8),n);
    }
  }
  const rows=[
    {low:-.6,high:-.358,d:.282,joints:[-2,-1.222,-.454,.284,1.173,2]},
    {low:-.348,high:-.135,d:.259,joints:[-2,-1.568,-.756,.021,.768,1.587,2]}
  ];
  // Recessed joints are backed by a full mortar core, including the bed joints.
  masonry(grout,-1.995,1.995,[[-.593,.277,0,.69],[-.365,.277,0,.91],[-.356,.256,0,.87],
    [-.354,.253,0,.96],[-.13,.253,0,.87],[-.124,.279,0,.85],[-.009,.26,0,.97]],.002);
  for(const {low,high,d,joints} of rows){
    for(let i=1;i<joints.length;i++){
      const l=joints[i-1]+(i===1?0:.005),r=joints[i]-(i===joints.length-1?0:.005);
      const depth=d-range(.0001,.0027);
      hue=range(-.087,.068);shade=range(.785,1.026);shift=random();
      masonry(granite,l,r,[
        [low,depth-.008,.007,.73],[low+.01,depth,0,.93],
        [high-.011,depth,0,1.10],[high,depth-.009,.009,1.14]
      ],.01);
      for(const sign of [-1,1])boss(l+.026,r-.026,low+.028,high-.024,depth,sign);
    }
  }
  const caps=[-2,-1.038,-.108,.999,2];
  for(let i=1;i<caps.length;i++){
    const l=caps[i-1]+(i===1?0:.004),r=caps[i]-(i===caps.length-1?0:.004);
    hue=range(-.04,.051);shade=range(.855,1.025);shift=random();
    masonry(granite,l,r,[
      [-.126,.282,.006,.68],[-.119,.292,.002,.92],[-.107,.292,.002,.89],
      [-.101,.287,.003,.63],[-.096,.287,.003,.66],[-.089,.3,0,.99],
      [-.039,.3,0,1.09],[-.031,.296,.001,1.22],[-.003,.266,.004,1.12],
      [-.00075,.26,.005,1.025]
    ],.006);
  }
  // Leaded dovetail cramps are let into the wall bed, flush with Y=0.
  for(const x of caps.slice(1,-1)){
    for(const z of [-.153,.153]){
      for(const isIron of [false,true]){
        const scale=isIron?1:1.123,y=isIron?0:-.00041;
        const m=isIron?iron:lead;
        const outline=[[-.101,-.031],[-.091,-.036],[-.05,-.018],[.05,-.018],[.091,-.036],
          [.101,-.031],[.101,.031],[.091,.036],[.05,.018],[-.05,.018],[-.091,.036],[-.101,.031]];
        const p=outline.map(([u,v])=>point(x+u*scale,y,z+v*scale,range(.78,1.28)));
        const center=point(x,y,z,1.36);
        for(let i=0;i<p.length;i++){
          const a=p[i],b=p[(i+1)%p.length];
          tri(m,a,b,center,[0,1,0]);
          quad(m,a,b,point(b[0],-.029,b[2],.71),point(a[0],-.029,a[2],.71),[b[2]-a[2],0,a[0]-b[0]]);
        }
      }
    }
  }
  for(const [m,data] of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(data.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(data.uv,2));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;
    foundation.add(mesh);
  }
  return foundation;
}
