import * as THREE from 'three';

// 들장미 덤불 — a root-centred clump. Soil line y=0, spread about 1.6 m.
export const view = [.38,.34,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='들장미 덤불';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=h=>new THREE.Color(h);
  const {sin,cos,PI}=Math, TAU=PI*2, Y=V(0,1,0);
  let seed=1379;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const radial=a=>V(cos(a),0,sin(a));
  const unit=v=>v.normalize();
  const offset=(p,v,k)=>p.clone().addScaledVector(v,k);
  const cross=(u,v)=>unit(V().crossVectors(u,v));
  const meshData=[];
  function finish(name,roughness){
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness});
    mat.name=name;
    const obj={mat,p:[],c:[],uv:[],i:[]};
    meshData.push(obj);
    return obj;
  }
  const foliage=finish('Wild briar • olive and fern leaflets',.74);
  const wood=finish('Sun-warmed cinnamon canes and young stems',.85);
  const petals=finish('Wild roses • shell pink to cerise',.60);
  const fruit=finish('Carmine rosehips and saffron pollen',.47);
  function add(m,p,c,u,v){
    m.p.push(p.x,p.y,p.z);
    m.c.push(c.r,c.g,c.b);
    m.uv.push(u,v);
    return m.p.length/3-1;
  }
  function strip(m,a,b,close=false){
    for(let i=0;i<a.length-(close?0:1);i++){
      const k=(i+1)%a.length;
      if(a[i]!==a[k]) m.i.push(a[i],a[k],b[i]);
      if(b[i]!==b[k]) m.i.push(b[i],a[k],b[k]);
    }
  }
  function frame(n){
    const u=cross(n,Math.abs(n.y)>.85?V(1,0,0):Y);
    return [u,cross(n,u)];
  }
  function stem(ps,r0,r1,c0,c1,n=4){
    let ring,angle;
    for(let j=0;j<ps.length;j++){
      const d=unit(ps[Math.min(j+1,ps.length-1)].clone().sub(ps[Math.max(j-1,0)]));
      const a=angle?cross(angle,d):frame(d)[0], b=angle=cross(d,a);
      const t=j/(ps.length-1), radius=r0+(r1-r0)*t, indices=[];
      for(let i=0;i<n;i++){
        const u=i/n, q=offset(offset(ps[j],a,cos(TAU*u)*radius),b,sin(TAU*u)*radius);
        if(ps[j].y===0) q.y=0;
        const col=C(c0).lerp(C(c1),t).multiplyScalar(.84+.16*cos(TAU*u));
        indices.push(add(wood,q,col,u,t));
      }
      if(ring) strip(wood,ring,indices,true);
      ring=indices;
    }
  }
  // A small lathed form around any bud axis.
  function turn(m,base,axis,r,h,palette,n=8){
    const [a,b]=frame(axis);
    let row;
    for(const [y,k,c] of palette){
      const p=offset(base,axis,h*y);
      const next=[];
      for(let i=0;i<n;i++){
        const u=i/n, tint=C(c).multiplyScalar(.95+.06*cos(u*TAU));
        const v=offset(offset(p,a,cos(u*TAU)*k*r),b,sin(u*TAU)*k*r);
        next.push(!k&&i?next[0]:add(m,v,tint,u,y));
      }
      if(row)strip(m,row,next,true);
      row=next;
    }
  }
  // Each leaflet has a folded keel, offset teeth and a hooked, drooping tip.
  const greens=[[0x235442,0x4c9153],[0x255339,0x87ae48],[0x306838,0xadde5b],
    [0x174538,0x579954],[0x3d742e,0xa6c649],[0x315838,0x87a84e]];
  function leaflet(p,d,normal,len,colour){
    const w=cross(d,normal), up=cross(w,d);
    const half=len*range(.285,.371), bend=range(-.09,.14), fall=range(-.29,.02);
    const start=colour[0],end=colour[1];
    const light=range(.75,1.12)*(.67+.24*Math.min(1,p.y));
    const rib=range(1.22,1.41);
    const base=add(foliage,p,C(start).multiplyScalar(light*.74),.5,0);
    let row=[base,base,base];
    const outline=[[.22,.68],[.49,1],[.58,.8],[.72,.84]];
    for(const [t,k] of outline){
      const center=offset(offset(offset(p,d,len*t),up,(sin(PI*t)*.145+fall*t*t)*len),w,t*t*bend*len);
      const color=C(start).lerp(C(end),t*.89).multiplyScalar(light);
      const mid=add(foliage,center,color.clone().multiplyScalar(rib),.5,t);
      const side=(s,v)=>{
        let q=offset(offset(center,w,s*k*half),up,-k*len*(.13+.03*s));
        q.addScaledVector(d,(k>.82?.045:-.015)*len);
        return add(foliage,q,color.clone().multiplyScalar(v),s*.5+.5,t);
      };
      const next=[side(-1,.91),mid,side(1,.69)];
      strip(foliage,row,next);
      row=next;
    }
    const tip=offset(offset(offset(p,d,len),up,fall*len),w,bend*len);
    const i=add(foliage,tip,C(end).multiplyScalar(light*1.09),.5,1);
    strip(foliage,row,[i,i,i]);
  }
  // Opposed leaflet pairs on a fine, arching petiole.
  function spray(p,d,scale,tips){
    const n=unit(Y.clone().addScaledVector(radial(rand()*TAU),range(.17,1.3)));
    const side=cross(d,n);
    const top=offset(offset(p,d,.174*scale),n,.032*scale);
    stem([p,top],.0038*scale,.0015*scale,0x5d6430,0x8aaa42,3);
    const colour=greens[tips?(rand()>.5?2:4):Math.floor(rand()*greens.length)];
    const main=.133*scale;
    for(const sign of [-1,1]){
      for(const k of [0,1]){
        const node=p.clone().lerp(top,.18+.47*k+range(-.03,.03));
        const aim=unit(d.clone().multiplyScalar(.21+.19*k).addScaledVector(side,sign*.82).addScaledVector(n,range(-.27,.51)));
        leaflet(node,aim,unit(n.clone().addScaledVector(d,range(-.46,.32))),main*range(.71,.94),colour);
      }
    }
    leaflet(top,d,n,main*range(.91,1.13),colour);
  }
  function rose(p,n,r,light){
    const [u,v]=frame(n), phi=TAU*rand();
    const palette=light?[0x991d42,0xdf486c,0xf08da1,0xffc9c5]:[0x891237,0xd91846,0xe64b74,0xff94a2];
    for(let k=0;k<5;k++){
      const a=phi+TAU*k/5, d=offset(u.clone().multiplyScalar(cos(a)),v,sin(a));
      const w=cross(n,d), l=r*range(.9,1.1), width=r*range(.51,.6), s=range(.15,.42);
      let row;
      for(const [t,spread,height,j] of [[.075,.09,.04,0],[.36,.63,.10,1],[.72,1,s,2],[.86,.96,s*1.17,2],[1,.77,s*1.27,3]]){
        let next=[];
        for(const fx of [-1,-.51,0,.51,1]){
          const f=t===1?(fx===0?-.042:Math.abs(fx)===1?-.073:.026):0;
          let q=offset(offset(p,d,l*(t+f)),w,(fx*spread+.12*t*t)*width);
          q.addScaledVector(n,(height+fx*.075+fx*fx*.085)*l);
          const color=C(palette[j]).multiplyScalar(1+fx*.12);
          next.push(add(petals,q,color,fx*.5+.5,t));
        }
        if(row)strip(petals,row,next);
        row=next;
      }
      const at=offset(p,n,-.08*r);
      const i=add(foliage,offset(at,w,.18*r),C(0x80a533),0,0);
      add(foliage,offset(at,w,-.18*r),C(0x42712c),1,0);
      add(foliage,offset(offset(at,d,.72*r),n,-.14*r),C(0x75a943),.5,1);
      foliage.i.push(i,i+1,i+2);
    }
    turn(fruit,p,n,r*.32,r*.34,[[0,.5,0x7b4821],[.45,1,0xe77618],[.82,.81,0xffae21],[1,0,0xffd74d]],10);
    for(let k=0;k<8;k++){
      const a=phi+TAU*k/8;
      const tip=offset(offset(offset(p,n,r*.295),u,r*cos(a)*.235),v,r*sin(a)*.235);
      turn(fruit,tip,n,.048*r,.099*r,[[0,.8,0xee7f0c],[.48,1,0xffc937],[1,0,0xfff39f]],4);
    }
  }
  function bud(p,n,hip){
    const h=hip?.056:.081;
    turn(fruit,p,n,hip?.024:.025,h,hip?
      [[0,.3,0x77702d],[.2,.85,0xb42e15],[.59,1,0xf44a17],[.91,.66,0xf88b29],[1,.21,0x941e17],[1.1,0,0x71381f]]:
      [[0,.33,0x39652b],[.29,.85,0x649633],[.42,1,0xac2742],[.8,.68,0xff6081],[1,0,0xffc4c0]],7);
  }
  const canes=[];
  // A few crossing shoots in each whorl give an irregular, open perimeter.
  for(const [count,rise,reach,phase] of [[9,.47,.69,.32],[6,.76,.48,.74],[3,1.01,.24,.1]]){
    for(let i=0;i<count;i++){
      const angle=phase+i*TAU/count+range(-.19,.19), f=radial(angle);
      const ht=rise*range(.77,1.13), len=reach*range(.81,1.10);
      const a=offset(V(),radial(angle+.42),range(.022,.115));
      const b=offset(V(0,ht*.43,0),radial(angle-.55),len*.31);
      const c=offset(V(0,ht+range(.05,.28),0),radial(angle+.48),len*.63);
      const e=offset(V(0,ht,0),f,len);
      const path=new THREE.CubicBezierCurve3(a,b,c,e), ps=path.getPoints(8);
      stem(ps,.014,.0047,0x5d3a2c,0x94623a,6);
      canes.push({path,len,angle,f});
      for(let j=0;j<6;j++){
        const t=.24+j*.135, node=path.getPoint(t);
        const swing=(j%2?1:-1)*range(.84,1.92);
        const direction=unit(radial(angle+swing).addScaledVector(Y,range(-.20,.63)));
        spray(node,direction,range(.75,1.04)*(1-.22*t),j===5);
        if(j===2 || j===4){
          const a=offset(node,radial(angle-swing),.036);
          const point=offset(a,Y,.029);
          stem([node,a,point],.006,.0006,0x9b4952,0xc47038,3);
        }
      }
      const branch=path.getPoint(.58);
      const spur=offset(offset(branch,radial(angle-.65),range(.11,.24)),Y,range(.10,.27));
      stem([branch,spur],.006,.0031,0x71452a,0x9e7142);
      spray(branch.clone().lerp(spur,.47),unit(radial(angle-1.8).addScaledVector(Y,.31)),.86,false);
      spray(spur,unit(radial(angle+.52).addScaledVector(Y,.27)),.68,false);
      const sideAxis=unit(radial(angle-1.1).addScaledVector(Y,.9));
      const pos=offset(spur,sideAxis,.075);
      stem([spur,pos],.0038,.0027,0x7e5732,0x88943d);
      if(i%4===0)rose(pos,sideAxis,.073,i%3===0);
      else bud(pos,sideAxis,i%3!==1);
    }
  }
  canes.forEach(({path,angle},i)=>{
    const start=path.getPoint(1);
    const aim=unit(radial(angle+range(-.61,.61)).addScaledVector(Y,range(.38,1.19)));
    const tip=offset(start,aim,range(.062,.085));
    stem([start,tip],.0047,.0034,0x944326,0x7d972f,4);
    if(i%4!==0)rose(tip,aim,range(.074,.101),i%3!==1);
    else {
      bud(tip,aim,false);
      for(const s of [-1,1]){
        const a=unit(radial(angle+s*.72).addScaledVector(Y,.27));
        const p=offset(start,a,.072);
        stem([start,p],.004,.002,0x753b32,0x7d972f,3);
        bud(p,a,true);
      }
    }
  });
  const spur=canes[16].path.getPoint(.51);
  const budTip=V(.14,.84,.48);
  const twig=[spur,spur.clone().lerp(budTip,.5).add(V(.04,.06,-.03)),budTip];
  stem(twig,.007,.0034,0x814d2b,0x919036);
  spray(twig[1],unit(V(-.8,.28,.2)),.84,false);
  spray(twig[1].clone().lerp(budTip,.45),unit(V(1,.21,.1)),.68,false);
  rose(budTip,unit(V(.13,.45,.91)),.101,false);
  for(const {mat,p,c,uv,i} of meshData){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(i); g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;
    mesh.receiveShadow=mesh.castShadow=true;
    root.add(mesh);
  }
  return root;
}
