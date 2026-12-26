import * as THREE from 'three';

// 얼음판 조각 — a chipped, free-standing sheet of drift ice. Bottom at y=0.
export const view = [.46,.73,1];

const edge = [
  [-1.222,-.132],[-1.092,-.432],[-.874,-.492],[-.847,-.571],
  [-.518,-.831],[-.016,-.742],[.172,-.804],[.591,-.716],[.706,-.584],
  [.667,-.462],[.803,-.516],[1.198,-.21],[1.129,.155],[1.033,.193],
  [1.066,.293],[.732,.553],[.59,.793],[.183,.748],[.061,.682],
  [.137,.404],[-.04,.699],[-.509,.833],[-.871,.58],[-.901,.406],
  [-1.188,.269],[-1.226,.096],[-1.146,.035]
];

function paintings(random) {
  function make(w,h,paint){
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const disk=(c,x,z,r,color)=>{
    c.fillStyle=color; c.beginPath(); c.arc(x,z,r,0,Math.PI*2); c.fill();
  };
  function poly(c,points,col){
    c.fillStyle=col; c.beginPath();
    for(const [x,z] of points)c.lineTo(x,z);
    c.closePath(); c.fill();
  }
  const top=make(1024,768,(c,w,h)=>{
    c.scale(w/2.6,h/1.84); c.translate(1.3,.92);
    const glow=c.createLinearGradient(-.6,-.88,.35,.63);
    glow.addColorStop(0,'#dbf5ff'); glow.addColorStop(.34,'#8bd6f4');
    glow.addColorStop(.72,'#64c9e8'); glow.addColorStop(1,'#9ee9f1');
    c.fillStyle=glow; c.fillRect(-1.3,-.92,2.6,1.84);
    // Broken planes seen below the surface.
    poly(c,[[-1.2,.4],[-.62,-.56],[-.695,.08],[-.067,-.11],[-.29,.55]],'#358bc740');
    poly(c,[[-1.28,-.1],[-.86,-.49],[-.45,-.41],[-.743,-.17]],'#ecfffc49');
    poly(c,[[.16,-.8],[.375,-.52],[.634,-.48],[.773,-.7]],'#ffffff67');
    poly(c,[[1.14,-.44],[.522,-.195],[.29,.317],[.707,.136],[.63,.756],[1.227,.07]],'#3393bf40');
    poly(c,[[.138,.43],[.37,.049],[.223,.06],[.107,-.179],[-.048,.334]],'#f4ffff48');
    poly(c,[[-.04,.715],[-.13,.548],[-.587,.433],[-.756,.731]],'#f2fffc47');
    for(let i=0;i<25;i++){
      const x=random()*2.38-1.19,z=random()*1.62-.81,d=.056+random()*.17;
      poly(c,[[x,z],[x+d*.55,z-d*.24],[x+d,z-d],[x+.21*d,z-d*.76]],i%2?'#dcfaff1d':'#2083ad10');
    }
    // Offset blue shadows cast by a split below the glossier surface.
    const faults=[
      [.018,[[.065,.71],[.132,.395],[.194,.242],[.258,.081],[.217,-.071],[.286,-.162],[.278,-.265],[.406,-.369]]],
      [.009,[[.197,.241],[.033,.228],[-.031,.131],[-.216,.103],[-.32,.012]]],
      [.005,[[.267,.099],[.344,.058],[.466,.083],[.573,-.011]]],
      [.004,[[-.033,.132],[-.104,.195],[-.114,.264]]],
      [.013,[[-1.19,.019],[-.975,-.017],[-.828,-.134],[-.733,-.11],[-.428,-.253],[-.29,-.228],[-.16,-.331]]],
      [.007,[[-.828,-.134],[-.801,-.24],[-.718,-.355],[-.749,-.536]]],
      [.009,[[.77,-.633],[.645,-.441],[.662,-.362],[.535,-.223],[.534,-.147]]],
      [.007,[[1.181,.102],[.982,.19],[.89,.152],[.791,.211],[.705,.209]]],
      [.006,[[-.764,.807],[-.55,.601],[-.576,.496],[-.423,.366],[-.44,.254]]]
    ];
    for(const [width,list] of faults){
      for(const [dx,dz,k,color] of [[-.019,.036,1.83,'#11689138'],[.003,.006,1.65,'#096d9b6c'],[0,0,1,'#edfffffa']]){
        const pts=list.map(([x,z],i)=>{
          const [u,v]=list[Math.max(i-1,0)], [s,t]=list[Math.min(i+1,list.length-1)];
          const f=width*k*(1-i/list.length)/Math.hypot(t-v,s-u);
          return [[x+dx+(t-v)*f,z+dz-(s-u)*f],[x+dx-(t-v)*f,z+dz+(s-u)*f]];
        });
        poly(c,[...pts.map(p=>p[0]),...pts.reverse().map(p=>p[1])],color);
      }
    }
    for(const [x,z,r] of [[-.41,.25,.034],[-.17,-.367,.017],[.698,-.046,.023],[.32,.486,.02],[-.877,.081,.016],[.363,-.527,.016]]){
      for(let i=0;i<6;i++){
        const xx=x+(random()-.5)*.235,zz=z+(random()-.5)*.14,rad=r*(i? .18+.38*random():1);
        disk(c,xx-.005,zz+.008,rad*1.19,'#278eb14c');
        disk(c,xx,zz,rad,'#eaffffbc');
        disk(c,xx-.12*rad,zz+.18*rad,rad*.76,'#81d4e1c4');
        disk(c,xx+.3*rad,zz-.46*rad,rad*.31,'#f6ffff');
      }
    }
    // Clear, wind-polished areas crossing milky ice.
    for(const [a,w,opacity] of [[-.73,.086,.31],[-.604,.017,.36],[.041,.152,.21],[.249,.038,.28],[.995,.064,.2]]){
      const band=c.createLinearGradient(a,-.73,a,.74);
      band.addColorStop(0,'#ffffff00'); band.addColorStop(.47,'rgba(242,255,255,'+opacity+')'); band.addColorStop(1,'#ffffff00');
      poly(c,[[a+.685,-.97],[a+.685+w,-.97],[a-.66+w,.97],[a-.66,.97]],band);
    }
    for(let i=0;i<edge.length;i++){
      const a=edge[i], b=edge[(i+1)%edge.length];
      const frost=i<6||i===14||i===21;
      const points=[];
      for(let j=0;j<=10;j++){
        const k=j/10,d=(.926+.034*random())-(frost?(.122*random()+.032):0);
        points.push([(a[0]*(1-k)+b[0]*k)*d,(a[1]*(1-k)+b[1]*k)*d]);
      }
      poly(c,[a,...points,b],frost?'#f5ffff8e':'#eeffff70');
    }
  });
  const side=make(1024,128,(c,w,h)=>{
    c.fillStyle='#f5fcff'; c.fillRect(0,0,w,h);
    for(let i=0;i<122;i++){
      const x=random()*w, y=random()*h, b=1+random()*22;
      poly(c,[[x,y-78],[x+b,y-65],[x+b*.42,y+26],[x-2,y+55]],i%2?'#1b619323':'#5299c316');
    }
    for(let i=0;i<28;i++){
      const x=random()*w,k=random()*20, y=17+random()*83;
      poly(c,[[x,0],[x+k,0],[x-3,y],[x-12,y+.22*k]],'#ffffff8b');
      poly(c,[[x+k,0],[x+k+2,0],[x-1,y]],'#3783b86c');
    }
  });
  return {top,side};
}

export function createProp(){
  let seed=181371;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const root=new THREE.Group(); root.name='얼음판 조각';
  const maps=paintings(random);
  const cap=[], shell=[];
  const fractions=[.934,.982,1,.993,.998,.991,.961];
  const levels=[0,.022,.061,.17,.22,.247,.267];
  const colors=['#42668d','#5394b6','#197da8','#399fc5','#74d2e5','#a2edf8','#e5ffff'].map(c=>new THREE.Color(c));
  const rings=edge.map(([x,z],i)=>{
    const depth=.012*Math.sin(i*1.8)+.007*Math.cos(i*.68);
    return levels.map((h,j)=>{
      const factor=fractions[j]+(j===6?0:(random()-.5)*.014);
      const elevation=(j===0?0:h+depth*(h/.267)+(j>1&&j<6?(random()-.5)*.014:0));
      return [x*factor,elevation,z*factor];
    });
  });
  const perimeter=[0];
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length];
    perimeter.push(perimeter[i]+Math.hypot(a[0]-b[0],a[1]-b[1]));
  }
  for(let i=0;i<edge.length;i++){
    const k=(i+1)%edge.length, shade=.82+.23*random();
    const u=perimeter[i]/perimeter.at(-1), v=perimeter[i+1]/perimeter.at(-1);
    for(let j=0;j<6;j++){
      const p=(index,layer,uv)=>[...rings[index][layer],uv,levels[layer]/.267,...colors[layer].clone().multiplyScalar(shade).toArray()];
      const a=p(i,j,u),b=p(i,j+1,u),c=p(k,j+1,v),d=p(k,j,v);
      shell.push(a,b,c,a,c,d);
    }
  }
  for(const layer of [0,6]){
    const contour=rings.map(row=>new THREE.Vector2(row[layer][0],row[layer][2]));
    for(const tri of THREE.ShapeUtils.triangulateShape(contour,[])){
      if(layer)tri.reverse();
      for(const i of tri){
        const p=rings[i][layer];
        (layer?cap:shell).push([...p,.5+p[0]/2.6,.5-p[2]/1.84,...(layer?[.72,.758,.86]:[.105,.38,.53])]);
      }
    }
  }
  function part(arr,name,map,roughness){
    const geo=new THREE.BufferGeometry(),pos=[],uv=[],color=[];
    for(const [x,y,z,u,v,r,g,b] of arr){
      pos.push(x,y,z); uv.push(u,v); color.push(r,g,b);
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,map,vertexColors:true,roughness,metalness:.045});
    const mesh=new THREE.Mesh(geo,mat); mesh.name=name; root.add(mesh);
  }
  part(shell,'Glacier blue • fractured strata',maps.side,.31);
  part(cap,'Wind-polished ice • trapped air and frost',maps.top,.25);
  return root;
}
