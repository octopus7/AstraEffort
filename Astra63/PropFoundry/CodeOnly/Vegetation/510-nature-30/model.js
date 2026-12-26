import * as THREE from 'three';

export const view=[.46,.99,1];

// An irregular sweep of bank grass, cut short along the drier margin.
// All crowns sit at grade, so swathes can interlock on the terrain.
export function createProp(){
  const group=new THREE.Group(),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0),X=V(1,0,0),toward=a=>V(Math.cos(a),0,Math.sin(a));
  const C=n=>new THREE.Color(n),mix=(a,b,t)=>a.clone().lerp(b,t);
  const tau=2*Math.PI;
  let seed=5107238;
  function r(a=0,b=1){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+(b-a)*seed/4294967296;
  }
  const surfaces=[];
  function surface(name,roughness=.83){
    const p=[],v=[],indices=[];
    const target={
      vertex(pos,col){p.push(pos.x,Math.max(0,pos.y),pos.z);v.push(col.r,col.g,col.b);return p.length/3-1},
      tri(a,b,c){indices.push(a,b,c)},
      quad(a,b,c,d){indices.push(a,b,c,a,c,d)},
      finish(){
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(v,3));
        geo.setIndex(indices);geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness});
        mat.name=name;
        const mesh=new THREE.Mesh(geo,mat);mesh.name=name;group.add(mesh);
      }
    };
    surfaces.push(target);return target;
  }
  const grass=surface('Fresh riverbank turf'),shade=surface('Deep new growth and dry stubble');
  const leaves=surface('Broad ribbed plantain leaves',.65),stem=surface('Meadow stalks and sepals');
  const seeds=surface('Ripe wheat gold grass spikelets'),daisy=surface('Milk white daisy rays');
  const cups=surface('Polished golden buttercup petals',.48),disks=surface('Marigold pollen florets');

  function grassBlade(o,a,h,width,bend,wind,color,endColor,stub=false){
    const f=toward(a),s=Y.clone().cross(f).applyAxisAngle(Y,r(-.25,.25));
    const low=color.clone().multiplyScalar(stub?.32:.27);
    const point=t=>o.clone().addScaledVector(Y,h*t*(1.26-(.21+.75*bend*bend)*t*t))
      .addScaledVector(f,h*bend*t*(.62+.54*t)).addScaledVector(X,h*wind*t*t);
    const offset=width*.5;
    if(stub){
      const mid=point(.58);
      const id=shade.vertex(o.clone().addScaledVector(s,-offset),low);
      shade.vertex(o.clone().addScaledVector(s,offset),low);
      shade.vertex(mid.clone().addScaledVector(s,-offset*.81),color);
      shade.vertex(mid.clone().addScaledVector(s,offset*.81),color);
      shade.vertex(point(1),endColor);
      shade.quad(id,id+2,id+3,id+1);shade.tri(id+2,id+4,id+3);
      return;
    }
    const twist=r(-.82,.82);
    let last;
    for(const t of [0,.39,.77]){
      const pos=point(t),kink=pos.clone().addScaledVector(f,width*(.21-.1*t));
      const w=offset*(1-.66*t*t);
      const cross=s.clone().applyAxisAngle(Y,t*twist);
      const col=t===0?low:t===.39?color:mix(color,endColor,.5);
      const id=grass.vertex(pos.clone().addScaledVector(cross,-w),col.clone().multiplyScalar(1.14));
      grass.vertex(kink,col);grass.vertex(pos.clone().addScaledVector(cross,w),col.clone().multiplyScalar(.74));
      if(t>0){
        grass.quad(last,id,id+1,last+1);grass.quad(last+1,id+1,id+2,last+2);
      }
      last=id;
    }
    const tip=grass.vertex(point(1),endColor);
    grass.tri(last,tip,last+1);grass.tri(last+1,tip,last+2);
  }
  function climate(x,z){
    return .5+.25*Math.cos(6.1*x+5.4*z-.3)+.25*Math.sin(12*z-4*x+.3);
  }
  const moss=C(0x739838),deep=C(0x386e43),sun=C(0xacbf48),cool=C(0x85b757);
  for(let j=0;j<205;j++){
    const a=2.39996*j+r(-.055,.055),d=Math.sqrt((j+.24)/205)*r(.945,1.052);
    const x=1.16*d*Math.cos(a),z=.65*d*Math.sin(a)+.113*Math.sin(4*x)-.07*x;
    const lush=climate(x,z),sunny=1-lush,wind=.22+.23*Math.cos(4*x+3*z);
    const crop=1-.39*Math.pow(d,4),height=(.135+.155*lush)*crop*r(.75,1.16);
    const center=V(x,0,z),az=r(0,tau);
    const tone=mix(deep,moss,sunny),high=mix(cool,sun,sunny);
    for(let k=0;k<7;k++){
      const angle=az+k*2.39996+r(-.5,.5),t=(k+.28)/7;
      const o=center.clone().addScaledVector(toward(angle),r(.007,.054));
      const dry=r()<(.036+.104*sunny*sunny);
      const col=dry?C(0xb28738):tone.clone().multiplyScalar(r(.78,1.26));
      const tip=dry?C(0xe5c065):mix(high,C(0xe4ce58),r(0,.27));
      grassBlade(o,angle,height*(1-t*.14)*r(.78,1.26),r(.019,.038),
        r(.06,.27)+.64*t,wind,col,tip);
    }
    for(let k=0;k<8;k++){
      const angle=az+k*2.39996;
      const o=center.clone().addScaledVector(toward(angle),r(.021,.077));
      grassBlade(o,angle,height*r(.44,.78),r(.023,.045),r(.3,.95),wind,
        tone.clone().multiplyScalar(.72),high,true);
    }
  }
  // Broad rosettes interrupt the fine meadow grasses near the damp edge.
  function rosette(x,z,H){
    const base=V(x,0,z),phase=r(0,tau);
    for(let j=0;j<9;j++){
      const a=phase+j*2.39996,f=toward(a),side=Y.clone().cross(f),t=j/9;
      const len=H*(.38+.77*t),lift=H*(1.4-t)*r(.82,1.16),width=r(.16,.22)*H;
      let prev;
      const col=mix(C(0x2c7150),C(0x648c39),r());
      for(let k=0;k<6;k++){
        const u=k/5,pos=base.clone().addScaledVector(f,u*len)
          .addScaledVector(Y,lift*Math.sin(u*2.05)).addScaledVector(X,.04*u*u);
        const w=width*[.08,.22,.73,1,.78,0][k];
        const hue=u<.6?mix(C(0x1d492e),col,u/.6):mix(col,C(0x93b955),(u-.6)*1.72);
        if(k===5){
          const end=leaves.vertex(pos,hue);
          leaves.tri(prev,end,prev+1);leaves.tri(prev+1,end,prev+2);
        }else{
          const id=leaves.vertex(pos.clone().addScaledVector(side,-w),hue);
          leaves.vertex(pos.clone().addScaledVector(Y,.42*w),hue.clone().multiplyScalar(1.55));
          leaves.vertex(pos.clone().addScaledVector(side,w),hue.clone().multiplyScalar(.73));
          if(k>0)for(let i=0;i<2;i++)leaves.quad(prev+i,id+i,id+i+1,prev+i+1);
          prev=id;
        }
      }
    }
  }
  for(const data of [[-.93,.025,.205],[-.66,.23,.18],[-.43,-.37,.225],[-.25,.284,.17],
      [.09,.48,.18],[.54,-.09,.23],[.68,.303,.19],[.92,-.32,.162]])rosette(...data);

  function tube(surface,points,radii,colors,count,axis=Y){
    const u=axis.clone().cross(V(0,0,1)).normalize(),w=axis.clone().cross(u);
    let prev,first;
    for(let i=0;i<points.length;i++){
      let left;
      for(let k=0;k<count;k++){
        const a=tau*k/count;
        const id=surface.vertex(points[i].clone().addScaledVector(u,Math.cos(a)*radii[i])
          .addScaledVector(w,Math.sin(a)*radii[i]),colors[i]);
        if(!k)left=id;
        if(i)surface.quad(prev+k,prev+(k+1)%count,left+(k+1)%count,id);
      }
      prev=left;if(!i)first=left;
    }
    for(let k=1;k<count-1;k++){
      surface.tri(first,first+k+1,first+k);surface.tri(prev,prev+k,prev+k+1);
    }
  }
  function wildflower(x,z,h,radius,yellow){
    const o=V(x,0,z),a=r(0,tau),splay=toward(a).multiplyScalar(r(.04,.11));
    const pos=t=>o.clone().addScaledVector(Y,h*t).addScaledVector(splay,t*t).addScaledVector(X,h*.127*t);
    const center=pos(1),axis=V(r(-.47,.5),1,r(-.4,.82)).normalize();
    const u=axis.clone().cross(X).normalize(),w=axis.clone().cross(u);
    tube(stem,[o,pos(.52),center],[.0033,.0028,.0022],[C(0x395331),C(0x799738),C(0x91aa3c)],4);
    const surf=yellow?cups:daisy,count=yellow?5:12;
    const low=yellow?C(0xe37810):C(0xe3bc79),mid=yellow?C(0xffb20b):C(0xffefd0),hi=yellow?C(0xffdd3e):C(0xfff9e9);
    for(let j=0;j<count;j++){
      const az=j*tau/count+a;
      const out=u.clone().multiplyScalar(Math.cos(az)).addScaledVector(w,Math.sin(az));
      const side=axis.clone().cross(out),L=radius*r(.85,1.1),height=r(-.2,.11)+(yellow?.58:.12);
      const pt=(t,s,h)=>center.clone().addScaledVector(out,t*L).addScaledVector(side,s*L)
        .addScaledVector(axis,h*L);
      const wide=yellow?.48:.163;
      const id=surf.vertex(pt(.14,0,0),low);
      surf.vertex(pt(.66,-wide,.11),mid);surf.vertex(pt(.67,wide,.055),mid);
      surf.vertex(pt(.88,-wide*.91,height),hi);surf.vertex(pt(.93,wide*.79,height+.02),hi);
      surf.vertex(pt(1,0,height+.02),hi);
      surf.tri(id,id+1,id+2);surf.quad(id+1,id+3,id+4,id+2);surf.tri(id+3,id+5,id+4);
    }
    tube(disks,[center.clone().addScaledVector(axis,-radius*.14),center,
      center.clone().addScaledVector(axis,radius*.145)],[radius*.17,radius*.35,radius*.245],
      [C(0x598333),C(0xd67109),C(0xffc627)],9,axis);
  }
  for(const [cx,cz,num,height,yellow] of [
    [-.73,-.19,5,.307,false],[-.34,.182,3,.317,true],[.132,-.293,6,.361,true],
    [.396,.211,6,.313,false],[.85,-.19,3,.297,true],[-.064,.439,3,.227,false],
    [-.87,.121,3,.24,true],[-.251,-.39,2,.31,false],[.815,.078,2,.245,false]]){
    for(let j=0;j<num;j++){
      const phi=2.39996*j,dist=.065*Math.sqrt(j);
      wildflower(cx+dist*Math.cos(phi),cz+dist*Math.sin(phi),height*r(.79,1.22),r(.042,.057)*(yellow?.79:1),yellow);
    }
  }
  // Fine heads bend together in the breeze above the shorter blades.
  for(const [x,z,num] of [[-.82,-.23,4],[-.44,-.16,4],[.335,-.32,5],[.775,-.145,4],[.025,.11,3],[-.548,.119,3],[.61,.263,2]]){
    for(let j=0;j<num;j++){
      const root=V(x+r(-.154,.154),0,z+r(-.133,.133));
      const h=r(.298,.506),offset=V(r(.008,.19),0,r(-.068,.068));
      const at=t=>root.clone().addScaledVector(Y,h*t).addScaledVector(offset,t*t);
      const p=at(1),f=p.clone().sub(at(.92)).normalize();
      tube(stem,[root,at(.52),p,p.clone().addScaledVector(f,.091)],[.0026,.0022,.0019,.0008],
        [C(0x52642d),C(0x90ab42),C(0xb5a547),C(0xdeb957)],3);
      const raw=C(0xa77720),gold=mix(C(0xb6b03a),C(0xe6ad49),r()),light=C(0xf4da8d);
      for(let k=0;k<14;k++){
        const t=k/14,d=f.clone().cross(X).normalize().applyAxisAngle(f,2.39996*k);
        const side=f.clone().cross(d),s=p.clone().addScaledVector(f,t*.079);
        const e=s.clone().addScaledVector(f,.033-t*.009).addScaledVector(d,(1-.69*t)*.017);
        const mid=mix(s,e,.57);
        const id=seeds.vertex(s,raw);
        seeds.vertex(mid.clone().addScaledVector(side,.0055),gold);
        seeds.vertex(mid.clone().addScaledVector(side,-.0055),gold);
        seeds.vertex(mid.clone().addScaledVector(d,.0067),light);
        seeds.vertex(e,light);
        seeds.tri(id,id+1,id+3);seeds.tri(id,id+3,id+2);seeds.tri(id,id+2,id+1);
        seeds.tri(id+1,id+4,id+3);seeds.tri(id+2,id+3,id+4);seeds.tri(id+1,id+2,id+4);
      }
    }
  }
  surfaces.forEach(b=>b.finish());
  return group;
}
