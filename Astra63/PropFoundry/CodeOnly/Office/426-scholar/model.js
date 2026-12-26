import * as THREE from 'three';

// 두꺼운 장부 더미 — three closed folio ledgers, origin on the tabletop.
export const view=[.65,.66,1];
const {PI,cos,sin,abs,min,max,pow,sqrt}=Math;
const V=(...args)=>new THREE.Vector3(...args), C=c=>new THREE.Color(c);
const clamp=x=>max(0,min(1,x));
const blend=(a,b,x)=>a*(1-x)+b*x;

function leather(){
  const n=256, bytes=new Uint8ClampedArray(n*n*4);
  let state=436051;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const field=Float32Array.from({length:n*n},random);
  function noise(x,y,N){
    const a=Math.floor(x*N),b=Math.floor(y*N);
    const p=x*N-a,q=y*N-b;
    const a1=(a+1)%N,b1=(b+1)%N;
    return blend(blend(field[a+n*b],field[a1+n*b],p),blend(field[a+n*b1],field[a1+n*b1],p),q)-.5;
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/n,v=j/n;
    const pools=noise(u,v,4)*31+noise(u,v,8)*17;
    const wrinkles=noise(u,v,32)*12+noise(u,v,64)*12+noise(u,v,128)*10;
    const c=226+pools+wrinkles+11*random();
    bytes.set([c+3,c,c-3,255],4*(i+j*n));
  }
  const map=new THREE.DataTexture(new Uint8Array(bytes.buffer),n,n);
  map.name='Tumbled calfskin • hand dyed';
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

export function createProp(){
  const root=new THREE.Group();root.name='두꺼운 장부 더미';
  const batches=[];
  function palette(name,roughness,metalness=0,map=null){
    const b={name,metalness,roughness,map,vertices:[],uv:[],rgb:[],idx:[]};
    batches.push(b);
    return b;
  }
  const hide=palette('Hand dyed calf • scuffed edges',.62,.015,leather());
  const pages=palette('Deckled wove paper • uneven gatherings',.85);
  const brass=palette('Brushed brass • corner guards and tooled lines',.39,.55);
  const fabric=palette('Book linen • ribbon markers and index flags',.79);
  const gilt=0xd89e49,bright=0xffcf6c,burnt=0x945522;
  let position=V(),rot=0;
  function vertex(b,p,c,u,v){
    b.vertices.push(position.x+p.x*cos(rot)+p.z*sin(rot),position.y+p.y,position.z+p.z*cos(rot)-p.x*sin(rot));
    b.rgb.push(c.r,c.g,c.b);b.uv.push(u,v);
    return b.vertices.length/3-1;
  }
  function sheet(b,n,m,sample,flip=false){
    const first=b.vertices.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [p,c,u=i/n,v=j/m]=sample(i/n,j/m,i,j);
      vertex(b,p,c,u,v);
      if(i<n&&j<m){
        const a=first+j*(n+1)+i,d=a+n+1;
        if(flip)b.idx.push(a,a+1,d,a+1,d+1,d);
        else b.idx.push(a,d,a+1,a+1,d,d+1);
      }
    }
  }
  function rounded(k,w,d,r,segments=4) {
    const q=Math.floor(k/(segments+1))%4;
    const a=(q+(k%(segments+1))/segments)*PI*.5;
    return [(q===0||q===3?1:-1)*(w*.5-r)+r*cos(a),(q<2?1:-1)*(d*.5-r)+r*sin(a)];
  }
  // Rounded boards, with an independent turn-in of lighter hide on the edge.
  function cover(x,y,z,w,d,h,r,base){
    const stages=[[-.5,.0022,.64],[-.422,.0008,.78],[-.259,0,.93],[.17,0,1.02],
      [.36,.00052,1.27],[.47,.0016,1.21],[.5,.00245,1.15],[.5,.007,1.04]];
    const count=20;
    sheet(hide,count,stages.length-1,(u,v,i,j)=>{
      const [t,o,light]=stages[j];
      const [a,b]=rounded(i,w-2*o,d-2*o,max(.001,r-o));
      const color=C(base).multiplyScalar(light*(1+.074*sin(i*1.87)));
      if(j===4||j===5)color.lerp(C(0xc38045),.056+.048*cos(i*2.53));
      return [V(x+a,y+h*t,z+b),color,1.7+a*3.9,b*4.1+t*.045];
    });
    for(const k of [-1,1]){
      const o=k<0?.0022:.007;
      const c=vertex(hide,V(x,y+k*h/2,z),C(base).multiplyScalar(k<0?.66:.89),1.7,k>0?.022:-.022);
      for(let i=0;i<=count;i++){
        const [a,b]=rounded(i,w-2*o,d-2*o,max(.001,r-o));
        const tint=C(base).multiplyScalar(k<0?.64:1.04*(1+.074*sin(i*1.87)));
        const n=vertex(hide,V(x+a,y+k*h/2,z+b),tint,1.7+a*3.9,b*4.1+k*.022);
        if(i>0)hide.idx.push(c,k>0?n:n-1,k>0?n-1:n);
      }
    }
  }
  function border(b,x,y,z,w,d,r,thick,hue){
    sheet(b,20,1,(u,v,k)=>{
      const [a,c]=rounded(k,w-v*2*thick,d-v*2*thick,r-v*thick);
      return [V(x+a,y+v*.00008,z+c),C(hue).multiplyScalar(.9+.10*sin(k*7.65)+.08*v)];
    });
  }
  function pin(x,y,z,r){
    sheet(brass,10,3,(u,v)=>{
      const a=u*PI*2,rad=r*(.018+.982*cos(v*PI/2));
      return [V(x+rad*cos(a),y+r*.52*sin(v*PI*.5),z+rad*sin(a)),C(v<.33?burnt:bright)];
    });
  }
  function edgeGuard(x,z,dir,y){
    // An L-shaped folded protector follows the rounded exposed corners.
    const rail=[[0,.039],[.007,.030],[.010,.018],[.015,.012],[.025,.010],[.038,.006],[.043,0]];
    sheet(brass,6,4,(u,v,i,j)=>{
      const [a,b]=rail[i], t=[.0,.13,.21,.89,1][j];
      const s=[.0006,.0006,.0012,.0012,.00052][j];
      const px=blend(.001+a,i===0?.004:.002+a*.69,t);
      const pz=blend(.001+b,i===6?.004:.002+b*.69,t);
      return [V(x-dir*px,y+s,z+pz),C([burnt,gilt,bright,gilt,burnt][j])];
    });
    const arc=[[0,.038],[0,.010],[.000761,.00617],[.00293,.00293],[.00617,.000761],
      [.010,0],[.042,0]];
    sheet(brass,6,5,(u,v,i,j)=>{
      const [a,b]=arc[i],inset=[.0022,-.00055,-.00074,.0003,.004,.009][j];
      const h=[-.008,-.007,-.001,.00069,.0011,.0008][j];
      const ix=inset*(1-clamp((i-3)/3)),iz=inset*clamp(i/3);
      return [V(x-dir*(a+ix),y+h,z+b+iz),C([burnt,0xab642c,gilt,bright,gilt,0xbe7c36][j])];
    });
    pin(x-dir*.0095,y+.0011,z+.010,.0035);
  }
  function signatureBlock(w,d,h,board,level){
    const rows=[];
    const count=23+level*2;
    for(let j=0;j<=count;j++){
      const t=j/count;
      const offset=.00041*sin(j*61.37+2.77*level)+.00023*cos(j*12.21);
      const tint=.90+.074*sin(3.82*j+level)+.062*cos(j*2.16);
      rows.push([t,offset,tint]);
      if(j<count)rows.push([t+.28/count,offset+.00014,tint*(j%4===0?.60:.82)]);
    }
    sheet(pages,16,rows.length-1,(u,v,i,j)=>{
      const [t,off,f]=rows[j];
      const concave=.0045*sin(PI*t);
      const [a,b]=rounded(i,w-.019+2*off,d-.016+2*off,.004,3);
      const mark=sin(11*j+1.31*i)*.00022;
      const x=a+mark-.30*concave*Math.sign(a);
      const z=b-.001+concave*(b<0?1:.2)+.00038*cos(i+3*level+j*.67);
      const y=board-.00054+(h-2*board+.00108)*t;
      const c=C(level===1?0xf3d09b:0xead4aa).multiplyScalar(f*(.64+.32*pow(sin(PI*t),.47)));
      c.lerp(C(0xb77e4b),.064+.039*sin(i*8.03));
      return [V(x,y,z),c];
    });
  }
  function spine(w,d,h,tone,level){
    const zBase=d/2-.016;
    // Cross-section goes around the rounded back and returns across the hinge.
    function profile(v,lift=0) {
      const a=PI*(v-.5);
      return [(h*.5-.00065+lift)*sin(a)+h*.5,zBase+(.025+lift)*cos(a)];
    }
    const xs=[-.5,-.496,-.483,-.37,-.27,-.13,0,.13,.27,.37,.483,.496,.5];
    sheet(hide,xs.length-1,16,(u,v,i)=>{
      const x=xs[i]*w;
      const [y,z]=profile(v,i===0||i===12?-.0026:0);
      const c=C(tone).multiplyScalar((.82+.36*v)*(.94+.065*cos(i*5.25)));
      if(i===1||i===11)c.lerp(C(0xf7a851),.12);
      return [V(x,y,z),c,x*4.7,v*.49];
    });
    for(const k of [-1,1]){
      const endX=k*w*.5;
      const p=vertex(hide,V(endX,h/2,zBase-.004),C(tone).multiplyScalar(.54),.5,.5);
      for(let j=0;j<=16;j++){
        const [y,z]=profile(j/16,-.0026);
        const n=vertex(hide,V(endX,y,z),C(tone).multiplyScalar(.86),y*5,z*5);
        if(j)hide.idx.push(p,k>0?n:n-1,k>0?n-1:n);
      }
      // The dark crescent at the end of the binding exposes a narrow
      // striped linen headband underneath the turned-in leather.
      sheet(fabric,3,18,(u,v)=>{
        const a=PI*(v-.5);
        const y=h*.5+sin(a)*(h*.5-.0108+.0035*u);
        const z=zBase+(.0134+.0037*u)*cos(a);
        const tint=[0x7c4c36,0xdaa461,0xb85933][level];
        return [V(endX+.00042*k,y,z),C(u>.50?tint:0xd8ba84).multiplyScalar(.79+.19*u)];
      });
      for(let j=0;j<11;j++)sheet(fabric,1,1,(u,v)=>{
        const a=PI*((j+.17+v*.47)/11-.5);
        return [V(endX+.00061*k,h*.5+sin(a)*(h*.5-.0108+.0035*u),
          zBase+(.0134+.0037*u)*cos(a)),C(0xbd9154)];
      });
      // Raised cords under the leather, bordered with rubbed gilt.
      for(const q of [.425,.273,.168]){
        const band=[[-.0087,.0002,.76],[-.006,.0013,.80],[-.0034,.0033,1.22],
          [.002,.0036,1.32],[.005,.0021,1.10],[.0087,.0001,.74]];
        const x=q*w*k;
        sheet(hide,band.length-1,14,(u,v,i)=>{
          const [dx,lift,f]=band[i];
          const [y,z]=profile(.073+.854*v,lift*(.25+.75*sin(v*PI)));
          return [V(x+dx,y,z),C(tone).multiplyScalar(f),u*.09,v*.46];
        });
        sheet(brass,1,10,(u,v)=>{
          const [y,z]=profile(.154+.692*v,.00398*(.72+.28*sin(v*PI)));
          return [V(x+(u-.5)*.0024,y,z),C(gilt)];
        });
      }
      sheet(hide,1,6,(u,v,i,j)=>{
        const sections=[[zBase-.041,.00014,.68],[zBase-.039,.0011,1.30],
          [zBase-.036,.0013,1.18],[zBase-.011,.0012,1.0],[zBase-.006,.0003,.60],
          [zBase-.002,.0014,1.21],[zBase+.004,.00029,.94]];
        const [z,off,f]=sections[j];
        return [V((u-.5)*(w-.004),k>0?h+off:.0015-off,z),C(tone).multiplyScalar(f),u,z*5];
      });
      if(k>0) {
        sheet(brass,1,1,(u,v)=>[V((u-.5)*(w-.014),h+.00156,zBase-.035+.0012*v),C(gilt)]);
        for(let j=0;j<44;j++){
          const stitch=(w-.016)/44;
          sheet(fabric,1,1,(u,v)=>[V((j+.1+u*.69-22)*stitch,
            h+.00153,zBase-.0302+.00089*v+.00055*u),C(0xc49763)]);
        }
      }
    }
    // Recessed blind-tooled spine field, with no lettering.
    const inset=level===2?0x7e3025:0x49322c;
    sheet(hide,4,9,(u,v)=>{
      const [y,z]=profile(.291+v*.418,.00087);
      return [V((u-.5)*w*.264,y,z),C(inset).multiplyScalar(.75+v*.44)];
    });
    for(const sign of [-1,1]){
      sheet(brass,1,8,(u,v)=>{
        const [y,z]=profile(.317+v*.366,.00117);
        return [V((.12*w+u*.00139)*sign,y,z),C(gilt)];
      });
      sheet(brass,1,1,(u,v)=>{
        const [y,z]=profile(.5+sign*(.173+.009*v),.00123);
        return [V((u-.5)*w*.247,y,z),C(gilt)];
      });
    }
  }
  function clothTab(w,h,z,side,t,base,width) {
    const x=w*.5-.017;
    sheet(fabric,4,5,(u,v,i,j)=>{
      const length=[0,.013,.018,.031,.036,.038][j];
      const end=(j>3?.004:0)*pow(abs(2*u-1),2);
      const y=t*h-.0028*v*v+.0011*cos(u*PI)*v;
      const c=C(base).multiplyScalar(.78+.30*v+(i===0||i===4?.24:0));
      return [V(side*(x+length-end),y,z+(u-.5)*width),c];
    });
  }
  function slip(w,d,h,level,t,side,offset,ribbon,tint){
    // A strip runs between two signatures, over the edge, then falls free.
    const width=ribbon?.017:.066;
    const length=ribbon?.089:.058;
    const where=(u,v,off=0)=>{
      const a=clamp((v-.25)/.55)*1.41, h0=h*t;
      const curl=level===1?1:.93;
      const slit=ribbon?.006*(1-abs(u*2-1))*pow(v,9):0;
      const edge=length*(min(v,.25)+.55*sin(a)/1.41+max(0,v-.8)*cos(a));
      const drop=length*(.55*(1-cos(a))/1.41+max(0,v-.8)*sin(a));
      const across=(u-.5)*width+v*v*(ribbon?.013:.005)+v*(ribbon?-.007:.004);
      const dy=.0014*sin(u*5+v*3)*v-.0004;
      if(level===1)return V(offset+across,h0-drop+slit+dy+off*cos(a),-(d*.5-.012+edge+off*sin(a)));
      return V((w*.5-.014+edge+off*sin(a))*side,h0-drop*curl+slit+dy+off*cos(a),offset+across);
    };
    const b=ribbon?fabric:pages;
    sheet(b,6,10,(u,v)=>{
      const c=C(tint).multiplyScalar(.78+.28*v+.06*sin(PI*u));
      if(!ribbon)c.lerp(C(0xbd7f41),v*.06+.07*abs(2*u-1));
      return [where(u,v),c];
    });
    if(ribbon){
      for(const k of [.12,.82])sheet(fabric,1,10,(u,v)=>
        [where(k+u*.046,v,.00024),C(0xffc877)]);
    }else{
      for(const k of [.28,.67,.80])sheet(pages,1,10,(u,v)=>
        [where(k+u*.012,.93*v,.00024),C(k>.7?0xb65535:0x928063)]);
      for(let j=0;j<5;j++)sheet(pages,6,1,(u,v)=>
        [where(.066+.875*u,.35+j*.128+.011*v,.00026),C(0xb2926d)]);
    }
  }
  const books=[
    // size, position on table, rotation, cover, spine
    [.395,.294,.090,-.005,.005,-.038,0xa4422e,0x743429],
    [.365,.280,.078,.006,-.003,PI+.116,0x99501e,0x62322a],
    [.359,.258,.085,-.009,.008,-.119,0x227072,0x204956]
  ];
  let bottom=0;
  books.forEach(([w,d,h,x,z,angle,color,back],level)=>{
    position=V(x,bottom,z);rot=angle;
    const board=.009,bodyD=d-.016,bodyZ=-.008;
    for(const y of [board/2,h-board/2])cover(0,y,bodyZ,w,bodyD,board,.012,color);
    signatureBlock(w,d,h,board,level);
    spine(w,d,h,back,level);
    // Double blind rule at the edge of the cloth.
    border(hide,0,h+.00019,-.027,w-.024,d-.079,.006,.0028,back);
    border(brass,0,h+.00039,-.027,w-.033,d-.088,.006,.00125,gilt);
    for(const s of [-1,1])edgeGuard(s*w/2,-d/2,s,h);
    if(level===0) {
      clothTab(w,h,.029,1,.36,0x48817b,.027);
      clothTab(w,h,.002,1,.56,0xb69e42,.027);
      slip(w,d,h,0,.66,1,-.069,true,0x23777c);
    }else if(level===1){
      slip(w,d,h,1,.63,-1,-.063,true,0xb7271e);
      slip(w,d,h,1,.56,1,.045,false,0xffe6bd);
      for(const s of [-1,1])clothTab(w,h,.039,s,.39,0x764f33,.037);
    }else{
      slip(w,d,h,2,.73,1,.064,false,0xffe5ab);
      for(let i=0;i<4;i++)clothTab(w,h,.011-i*.032,1,.25+.111*i,
        [0xc94a2b,0xb78b27,0x497c65,0xaa4b31][i],.030);
      const cy=h+.00105;
      // Worn leather writing panel and an inset gilt rule on the top ledger.
      cover(-.013,cy,-.028,.158,.09,.00225,.006,0x164451);
      border(brass,-.013,h+.00259,-.028,.146,.079,.005,.0015,gilt);
      border(hide,-.013,h+.00268,-.028,.137,.070,.004,.0012,0x0f303d);
      for(const s of [-1,1])for(const k of [-1,1])
        pin(-.013+.067*s,h+.0026,-.028+.034*k,.00215);
      for(const k of [-1,1]){
        sheet(brass,1,1,(u,v)=>[V(-.013+.087*(u-.5),h+.00275,-.028+k*(.018+.0008*v)),C(gilt)]);
      }
    }
    bottom+=h+.00135;
  });
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',b.vertices,3],['uv',b.uv,2],['color',b.rgb,3]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    g.setIndex(b.idx); g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,metalness:b.metalness,
      vertexColors:true,map:b.map,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m); mesh.name=b.name; root.add(mesh);
  }
  return root;
}
