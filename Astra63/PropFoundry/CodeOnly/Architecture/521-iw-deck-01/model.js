import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 x 4 m repeat, centred in XZ. Walking datum Y=0, joist bottoms Y=-.343, hoops to -.3495.
// +Z faces the street. Beams run north/south at 0.5 m centres between the rims.
export const view = [.53,.53,1];

// A small timber atlas. Fourteen longitudinal cuts and eight different end-grain
// specimens keep the grain running with the stock, including under the floor.
function timberMap(){
  const n=1024, data=new Uint8Array(n*n*4);
  const sin=Math.sin, cos=Math.cos, clamp=t=>Math.max(0,Math.min(255,t));
  let state=148524;
  function random(){ state=(Math.imul(1664525,state)+1013904223)>>>0; return state/4294967296; }
  function write(x,y,v){
    const i=(y*n+x)*4;
    data[i]=clamp(v+5);data[i+1]=clamp(v);data[i+2]=clamp(v-7);data[i+3]=255;
  }
  for(let i=0;i<14;i++){
    const knots=Array.from({length:4},(_,j)=>[40+j*255+random()*160,12+random()*40,4+random()*5]);
    const streak=Array.from({length:128},()=>random()-.5);
    for(let y=0;y<64;y++)for(let x=0;x<n;x++){
      let w=y+2.7*sin(x*.013+i)+1.22*sin(x*.034+i*2.3+y*.049)+.34*sin(x*.068+y*.42);
      const [kx,ky,r]=knots[x>>8],dx=(x-kx)*.37,dy=y-ky;
      let detail=0;
      const d=Math.sqrt(dx*dx+dy*dy)/r;
      if(d<3){
        const t=Math.max(0,1-d/3);
        w-=dy*t*t*1.68;
        detail+=t*23*sin(10*d+sin(.23*dx)) - 58*Math.max(0,1-d*1.35);
      }
      const p=w*.68+1.3*sin(w*.35+i)+.5*sin(x*.006-i);
      const grain=sin(p)+.31*sin(p*2+.33);
      const scratch=streak[Math.floor(2*w+32)&127];
      const pore=sin(w*3.13+.38*sin(x*.142+i))*sin(w*.37);
      const dry=sin(w*.187+x*.0028+i)*7.6+cos(y*.131-x*.0048)*3.5;
      write(x,64*i+y,220+dry+6*grain-21*Math.max(0,grain-.6)+11*scratch+5*pore+detail+(random()-.5)*9);
    }
  }
  for(let y=0;y<128;y++)for(let x=0;x<n;x++){
    const i=x>>7, dx=(x%128)-64+sin(i*6.1)*31,dy=y-64+cos(i*2.1)*33;
    const d=Math.sqrt(dx*dx+dy*dy)+1.1*sin(.115*dx)*cos(.14*dy);
    const crack=Math.abs(sin(Math.atan2(dy,dx)*2+i+.027*sin(d*.45)))<.028&&d>28;
    write(x,896+y,199+14*sin(d*1.14+.55*sin(d*.28))+6*cos(d*.34)+(random()-.5)*15-(crack?42:0));
  }
  const map=new THREE.DataTexture(data,n,n,THREE.RGBAFormat);
  map.name='Sawn oak and pitch pine grain';
  map.colorSpace=THREE.SRGBColorSpace;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Oak floorboards on exposed timber joists';
  const map=timberMap(), parts=new Map();
  const wood=(name,color)=>new THREE.MeshStandardMaterial({name,color,roughness:.68,map,vertexColors:true});
  const stock=[
    wood('Brushed honey oak',0xcf925b),wood('Seasoned oak',0xac6e43),
    wood('Warm quartered oak',0xc38650),wood('Faded oak',0xbf8b60),
    wood('Pitch pine beam',0x9f633c),wood('Buttered pine rim',0xb07344),
    wood('Sawn spruce bracing',0xbb8751)
  ];
  const nail=new THREE.MeshStandardMaterial({name:'Hammered square iron nails',color:0x544841,roughness:.53,metalness:.55});
  const iron=new THREE.MeshStandardMaterial({name:'Blackened strap iron',color:0x344348,roughness:.49,metalness:.58});
  const wear=new THREE.MeshStandardMaterial({name:'Scuffed rivet faces',color:0x8b8070,roughness:.46,metalness:.58});
  function batch(m,g){
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function piece(m,g,x,y,z,ry=0,rz=0){
    g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);batch(m,g);
  }
  function buffer(p,uv){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  let seed=43;
  const rand=()=>{seed=(Math.imul(48271,seed)+17435)>>>0;return seed/4294967296;};
  let index=0;
  function timber(length,h,w,x,y,z,mat,b,ry=0,rz=0,holes=[]){
    const L=length/2,H=h/2,W=w/2,a=L-b,c=H-b,e=W-b;
    const verts=[],tex=[],colors=[],heads=[],htex=[];
    const cut=(index*5+3)%14,end=(index++*3+1)%8;
    const phase=rand()*(4-length),flip=rand()>.5;
    function tri(p,q,r,face,head=false){
      for(const t of [p,q,r]){
        const [u,v,s]=t;
        if(head){ heads.push(...t);htex.push(u,s);continue; }
        verts.push(...t);
        const shadow=holes.length && (Math.abs(u)>a+.0001||Math.abs(s)>e+.0001) ? .4 :
           holes.length && v<H-.0001 && v>0 ? .43 : face===2 ? .81 : 1;
        colors.push(shadow,shadow,shadow);
        if(face===2){
          tex.push((end*128+64+57*s/W)/1024,(960+57*v/H)/1024);
        }else{
          const len=(u+L+phase)/4;
          tex.push(.004+.992*(flip?1-len:len),(cut*64+32+27*(face===0?s/W:v/H))/1024);
        }
      }
    }
    function quad(p,q,r,s,f){tri(p,q,r,f);tri(p,r,s,f);}
    const section=(u,H,W,t)=>[[u,H,t-W],[u,H,W-t],[u,H-t,W],[u,t-H,W],
      [u,-H,W-t],[u,-H,t-W],[u,t-H,-W],[u,H-t,-W]];
    const rings=[section(-L,c,e,b*.48),section(-a,H,W,b),
      section(a,H,W,b),section(L,c,e,b*.48)];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      for(let k=0;k<3;k++){
        if(i===0&&k===1&&holes.length)continue;
        quad(rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i],i%4===0?0:1);
      }
    }
    for(let i=1;i<7;i++){
      tri(rings[0][0],rings[0][i+1],rings[0][i],2);
      tri(rings[3][0],rings[3][i],rings[3][i+1],2);
    }
    // Nail heads lie below the walking plane in cut sockets, so there are no
    // coplanar decals or protruding metal at tile joins.
    for(let i=0;i<holes.length;i++){
      const X=holes[i],l=i===0?-a:(holes[i-1]+X)*.5,r=i===holes.length-1?a:(holes[i+1]+X)*.5;
      for(const sign of [-1,1]){
        const nx=X+(rand()-.5)*.005, nz=sign*(.052+rand()*.009),lo=sign<0?-e:0,hi=sign<0?0:e;
        const field=[[l,H,lo],[l,H,nz],[l,H,hi],[nx,H,hi],[r,H,hi],[r,H,nz],[r,H,lo],[nx,H,lo]];
        const ring=(t,dy)=>[[-1,-1],[-1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1]].map(([dx,dz])=>{
          const radius=t*(dx*dz?.78:1);
          return [nx+dx*radius,H-dy,nz+dz*radius*.92];
        });
        const edge=ring(.012,0),hole=ring(.0084,.0027);
        for(let j=0;j<8;j++){
          const k=(j+1)%8;
          quad(field[j],field[k],edge[k],edge[j],0);
          quad(edge[j],edge[k],hole[k],hole[j],0);
          tri([nx,H-.0019,nz],hole[j],hole[k],0,true);
        }
      }
    }
    const beam=buffer(verts,tex);
    beam.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    piece(stock[mat],beam,x,y,z,ry,rz);
    if(heads.length)piece(nail,buffer(heads,htex),x,y,z);
  }

  // Staggered butt joints land on the joists. The two boards over a shared
  // support are nailed independently, either side of its centreline.
  const support=[-1.94,-1.5,-1,-.5,0,.5,1,1.5,1.94];
  const breaks=[[],[.5],[-1],[1.5],[-.5],[],[1],[-1.5,.5],[],[-.5],[1],
    [-1.5],[],[.5],[-1,1.5],[0],[],[1.5],[-.5],[1]];
  for(let i=0;i<20;i++){
    const joints=[-2,...breaks[i],2];
    for(let j=1;j<joints.length;j++){
      const left=joints[j-1],right=joints[j];
      const lo=left+(left===-2?0:.002),hi=right-(right===2?0:.002),cx=(lo+hi)*.5;
      const nails=support.filter(u=>u>=left&&u<=right).map(u=>u-cx+(u===left?.026:u===right?-.026:0));
      const width=(i===0||i===19)?.198:.196;
      const z=-1.9+i*.2+(i===0?-.001:i===19?.001:0);
      timber(hi-lo,.047,width,cx,-.0235,z,[2,1,0,2,3,0,1,2,3,1,2][(i*3+j*2)%11],.006,0,0,nails);
    }
  }
  for(let i=0;i<support.length;i++){
    const x=support[i],rim=i===0||i===8;
    timber(4,.296,rim?.094:.1,x,-.195,0,rim?5:4,.006,-Math.PI/2);
    if(i===8)continue;
    const next=support[i+1],gap=next-x-(i===0||i===7?.097:.1),cx=(x+next)/2+(i===0?-.0015:i===7?.0015:0);
    for(const z of [-.76,.76])for(const s of [-1,1]){
      const rise=.197;
      timber(Math.hypot(gap,rise),.047,.053,cx,-.2,z+s*.032,6,.003,0,s*Math.atan2(rise,gap));
    }
  }
  // Thin iron end hoops prevent checking on exposed beam ends.
  for(let i=0;i<support.length;i++)for(const z of i===0||i===8?[-1.885,-.76,.76,1.885]:[-1.885,1.885]){
    const x=support[i],rim=i===0||i===8,half=rim?.047:.05;
    piece(iron,new THREE.BoxGeometry(half*2+.007,.009,.073),x,-.345,z);
    for(const side of [-1,1]){
      const sx=x+side*(half+.001);
      piece(iron,new THREE.BoxGeometry(.008,.29,.073),sx,-.203,z);
      for(const y of [-.107,-.299]){
        const g=new THREE.CylinderGeometry(.009,.013,.008,8).rotateZ(-side*Math.PI/2);
        piece(wear,g,sx+side*.007,y,z);
      }
    }
  }
  for(const [mat,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
