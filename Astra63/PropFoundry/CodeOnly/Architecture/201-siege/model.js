import * as THREE from 'three';

// 성문 쇠창살 · lifting portcullis. Center in a 3 m clear gate opening.
// The head travels in the wall behind a 2 m springline / 3.5 m crown.
// Allow a 0.38 m deep slide. The nine points touch y=0 in closed position.
export const view=[.40,.21,1];
const V=(...x)=>new THREE.Vector3(...x);
const C=x=>new THREE.Color(x);
const tint=(x,f)=>C(x).multiplyScalar(f);
const tau=Math.PI*2;

// A small flat-shaded forge. Sections progress along a right-handed basis.
// Separate painted strips make the long polished bevels catch at a distance.
function stock(){
  const pts=[],cs=[],tex=[],idx=[];
  function face(ps,colors) {
    const base=pts.length/3;
    ps.forEach((p,i)=>{
      const c=C(colors[i]);
      pts.push(p.x,p.y,p.z);cs.push(c.r,c.g,c.b);
      tex.push(i===1||i===2?1:0,i>=2?1:0);
      if(i>=2)idx.push(base,base+i-1,base+i);
    });
  }
  function loft(axis,center,rows,{n=0,edge=1.28,cap=true,angle=0}={}){
    const [x,y,z]=center;
    const point=axis==='y'?(u,v,w)=>V(x+u,y+w,z-v)
                 :axis==='x'?(u,v,w)=>V(x+w,y+u,z+v)
                 :axis==='-z'?(u,v,w)=>V(x-u,y+v,z-w)
                 :(u,v,w)=>V(x+u,y+v,z+w);
    const loop=([w,a,b,r])=>{
      if(n)return Array.from({length:n},(_,i)=>point(a*Math.cos(tau*i/n+angle),a*Math.sin(tau*i/n+angle),w));
      return [[a,r-b],[a,b-r],[a-r,b],[r-a,b],[-a,b-r],[-a,r-b],[r-a,-b],[a-r,-b]]
        .map(q=>point(q[0],q[1],w));
    };
    const count=n||8;
    let prev;
    for(let j=0;j<rows.length;j++){
      const row=rows[j];
      const ring=loop(row);
      if(cap&&(j===0||j===rows.length-1)){
        const end=j?ring:ring.slice().reverse();
        face(end,end.map(()=>row[4]));
      }
      if(j)for(let k=0;k<count;k++){
        const l=(k+1)%count;
        const f= n ? 1 : (k%2===1?edge:1);
        const a=tint(rows[j-1][4],f), b=tint(row[4],f);
        face([prev[k],prev[l],ring[l],ring[k]],[a,a,b,b]);
      }
      prev=ring;
    }
  }
  function build(group,name,metalness,roughness){
    const geom=new THREE.BufferGeometry();
    for(const [label,data,size] of [['position',pts,3],['color',cs,3],['uv',tex,2]])
      geom.setAttribute(label,new THREE.Float32BufferAttribute(data,size));
    geom.setIndex(idx);geom.computeVertexNormals();
    const mesh=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true}));
    mesh.name=name;group.add(mesh);
  }
  return {loft,face,build};
}

export function createProp(){
  const group=new THREE.Group();group.name='성문 쇠창살';
  const iron=stock(), steel=stock(), bronze=stock();
  let seed=201;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ox='#72473a',shadow='#31323a', worn='#79858b', blue='#465365';
  const pins=[.57,1.145,1.72,2.295,2.87,3.447];
  const pitch=.351;
  const yz=(axis,x,y,z,rows)=>iron.loft(axis,[x,y,z],rows);
  // A square bar with rolled corners; the tenons disappear inside the rails.
  for(let i=-4;i<=4;i++){
    const x=i*pitch;
    const f=.84+.29*rng();
    const dark=tint('#2f3947',f), mid=tint(C(blue).lerp(C('#61534b'),rng()*.34),f);
    const w=Math.abs(i)===4?.059:.049;
    const levels=[[.36,ox],[.5,shadow]];
    for(let j=0;j<pins.length-1;j++){
      const y=pins[j];
      const under=j===0?.103:.066;
      const stain=C(dark).lerp(C('#98512c'),.09+.47*rng());
      levels.push([y+under,stain],[y+under+.044,dark],[y+.215,mid],
        [y+.422,tint(mid,.89)],[y+.507,C(shadow).lerp(C(ox),rng()*.52)]);
      // Tapered russet drips under the joint and silvered wear at the arris.
      for(const s of [-1,1]){
        const x0=x+(w-.015)*(rng()>.5?-1:1);
        const Z=.0575*s, y0=y+under, d=x0>x?-1:1;
        const len=.04+.175*rng();
        const pts=[V(x0,y0,Z),V(x0,y0+len*.42,Z),V(x0+d*.004,y0+len,Z),
          V(x0+d*.011,y0+.027,Z),V(x0+d*.02,y0,Z)];
        if(s*d>0)pts.reverse();
        iron.face(pts,[stain,C(stain).lerp(C(ox),.5),mid,dark,stain]);
      }
    }
    levels.push([3.484,shadow]);
    yz('y',x,0,0,levels.map(([y,c])=>[y,w,.057,.012,c]));
    // Forged leaf-shaped points. A front and rear ridge run from point to neck.
    steel.loft('y',[x,0,0],[
      [0,.004,.005,.002,'#c3c5bc'],
      [.075,.028,.04,.025,'#b2b9ba'],
      [.254,.092,.064,.059,'#72869b'],
      [.297,.088,.06,.051,'#5f6a74'],
      [.37,.052,.052,.017,'#383d46'],
      [.401,.049,.051,.012,ox]
    ],{edge:1.64});
    iron.loft('y',[x,0,0],[
      [.335,.063,.063,.015,shadow],[.351,.076,.076,.02,worn],
      [.409,.076,.076,.02,blue],[.424,.064,.064,.015,shadow]
    ]);
    bronze.loft('y',[x,0,0],[
      [.363,.075,.075,.019,'#78452a'],[.367,.078,.078,.021,'#bc8850'],
      [.39,.078,.078,.021,'#ac6d3e'],[.396,.075,.075,.019,'#75432b']
    ]);
  }
  function stud(x,y,s,z,scale,bushed){
    const axis=s===1?'z':'-z';
    const center=[x,y,s*z];
    const radial=(w,r,c)=>[w*scale,r*scale,0,0,c];
    if(bushed)bronze.loft(axis,center,[
      radial(-.003,.049,'#71432e'),radial(.006,.049,'#966136'),
      radial(.012,.044,'#dca35a')
    ],{n:8,angle:tau/16});
    const depth=bushed?.01:0;
    steel.loft(axis,center,[
      radial(depth-.003,.032,'#463d36'),radial(depth+.011,.034,'#6e7473'),
      radial(depth+.022,.022,bushed?'#b7b8a7':'#929c9f')
    ],{n:8,angle:rng()*.7});
  }

  // Paired front / rear straps leave a slot for the square rods.
  pins.forEach((y,j)=>{
    const main=j===0||j===5;
    const h=main?.106:.066;
    const depth=main?.036:.025;
    const z=.056+depth;
    for(const s of [-1,1]){
      const base=main?'#414953':'#566274';
      const rows=[[-1.483,shadow],[-1.465,worn],[-1.353,base],
        [-.963,tint(base,.76)],[-.426,base],[.011,tint(base,1.09)],
        [.657,tint(base,.86)],[1.226,base],[1.462,worn],[1.483,shadow]];
      iron.loft('x',[0,y,s*z],rows.map(([p,color],i)=>{
        const inset=i===0||i===9?.009:0;
        return [p,h-inset,depth-inset,.011,color];
      }),{edge:1.58});
      for(let i=-4;i<=4;i++){
        const x=i*pitch;
        const clamp=main&&(Math.abs(i)===4||j===5&&Math.abs(i)===2);
        const outer=z+depth;
        if(clamp){
          iron.loft(s===1?'z':'-z',[x,y,s*outer],[
            [-.018,.075,.107,.021,shadow],[.009,.075,.107,.021,'#41434a'],
            [.017,.066,.099,.018,'#65707a']
          ]);
        }
        stud(x,y,s,outer+(clamp?.017:0),main?1.08:.89,main||Math.abs(i)===4);
      }
      // Slender intermittent grinder marks and a warm oxide lip below.
      for(let q=0;q<8;q++){
        const x=(rng()-.5)*2.76, len=.032+rng()*.067;
        const Y=y+(h-.018)*(q%3===0?-1:1);
        const Z=s*(z+depth+.0007);
        const c=q%3===0?'#815542':'#93a0a3';
        const points=[V(x-len*.4,Y,Z),V(x,Y-.011,Z),V(x+len,Y+.002,Z),V(x+len*.24,Y+.006,Z)];
        if(s<0)points.reverse();
        iron.face(points,[base,c,base,c]);
      }
    }
    if(main){
      // Solid edge binding between the two cheek straps.
      iron.loft('x',[0,y,0],[
        [-1.475,.104,.0565,.009,'#393a40'],[-1.438,.104,.0565,.009,'#5f6872'],
        [1.438,.104,.0565,.009,'#5f6872'],[1.475,.104,.0565,.009,'#393a40']
      ]);
    }
  });

  // Round wrought shackles forged into two pairs of bronze sockets.
  for(const x of [-2*pitch,2*pitch]){
    const r=.118;
    let prev;
    for(let i=0;i<=16;i++){
      const a=i*Math.PI/16;
      const section=[];
      for(let k=0;k<8;k++){
        const t=k*tau/8,R=r+.031*Math.cos(t);
        section.push(V(x+R*Math.cos(a),3.706+R*Math.sin(a),.031*Math.sin(t)));
      }
      if(prev)for(let k=0;k<8;k++){
        const l=(k+1)%8;
        const c=k===0||k===7?'#818990':'#535c67';
        steel.face([prev[k],section[k],section[l],prev[l]],[c,c,c,c]);
      }
      prev=section;
    }
    for(const d of [-1,1]){
      const pos=[x+d*r,0,0];
      steel.loft('y',pos,[[3.592,.031,0,0,shadow],[3.706,.031,0,0,'#626b74']],{n:8});
      bronze.loft('y',pos,[
        [3.546,.068,.062,.021,'#593a2c'],[3.566,.068,.062,.021,'#95613b'],
        [3.58,.054,.049,.014,'#daa35e'],[3.642,.052,.047,.014,'#93603b'],
        [3.657,.044,.039,.014,'#d1a464']
      ]);
    }
  }
  iron.build(group,'Cold-blued iron • forged bars and crosspieces',.55,.5);
  steel.build(group,'Worn steel • ground points, lifting eyes and peened rivets',.64,.4);
  bronze.build(group,'Aged bronze • washers and socket bindings',.57,.43);
  return group;
}
