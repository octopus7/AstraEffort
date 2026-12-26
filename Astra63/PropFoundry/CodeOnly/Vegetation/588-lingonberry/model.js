import * as THREE from 'three';

// 월귤 군락 / Vaccinium vitis-idaea. Branch plans in millimetres, output in metres.
// The independent ramets all emerge from a spreading underground rhizome.
export const view = [.41,.58,1];

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const up=V(0,1,0),east=V(1,0,0);
const tau=Math.PI*2;
const {sin,cos}=Math;
const mix=(a,b,t)=>a.clone().lerp(b,t);
const clamp=x=>Math.min(1,Math.max(0,x));
const radial=a=>V(cos(a),0,sin(a));

function surface(group,name,roughness,double=false){
  const xyz=[],rgb=[],uv=[],weight=[],idx=[];
  return {
    pt(p,c,w,s,t){
      xyz.push(p.x*.001,p.y*.001,p.z*.001);
      rgb.push(c.r,c.g,c.b);uv.push(s,t);weight.push(clamp(w));
      return xyz.length/3-1;
    },
    join(a,b,closed=true){
      for(let i=0;i<a.length-(closed?0:1);i++){
        const j=(i+1)%a.length;
        idx.push(a[i],b[i],a[j],a[j],b[i],b[j]);
      }
    },
    cap(a,center,upper){
      a.forEach((k,i)=>{
        const j=a[(i+1)%a.length];
        if(upper)idx.push(center,j,k);else idx.push(center,k,j);
      });
    },
    finish(){
      const g=new THREE.BufferGeometry();
      for(const [attr,list,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2],['windWeight',weight,1]])
        g.setAttribute(attr,new THREE.Float32BufferAttribute(list,n));
      g.setIndex(idx);g.computeVertexNormals();
      const m=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,side:double?THREE.DoubleSide:THREE.FrontSide});
      const mesh=new THREE.Mesh(g,m);mesh.name=name;group.add(mesh);
    }
  };
}

export function createProp(){
  const group=new THREE.Group();group.name='월귤 군락';
  const stems=surface(group,'Heather wood • cinnamon bark and ruby pedicels',.81);
  const leaves=surface(group,'Lingonberry leaf • waxy evergreen and folded margins',.54,true);
  const fruit=surface(group,'Ripe and blushing lingonberries • red bloom',.29);
  const crown=surface(group,'Dry four-pointed calyx',.85,true);
  const corolla=surface(group,'Porcelain white bells • rose flush',.63,true);
  let seed=588017;
  const r=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const rand=(lo,hi)=>lo+r()*(hi-lo);
  const choose=a=>a[Math.floor(r()*a.length)];

  function axes(d){
    const u=(Math.abs(d.y)>.91?east:up).clone();
    u.addScaledVector(d,-u.dot(d)).normalize();
    return [u,u.clone().cross(d)];
  }

  // A parallel transported frame keeps the thin curved pedicels round.
  function twig(pts,r0,r1,base,tip,w0,w1,n=5,ground=false){
    let u,last;
    pts.forEach((p,i)=>{
      const t=i/(pts.length-1);
      const d=pts[Math.min(pts.length-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
      if(i===0&&ground)d.copy(up);
      if(!u)u=axes(d)[0];
      u.addScaledVector(d,-u.dot(d)).normalize();
      const v=u.clone().cross(d),radius=r0+(r1-r0)*t;
      const c=mix(base,tip,t),w=w0+(w1-w0)*t;
      const row=Array.from({length:n},(_,j)=>{
        const a=tau*j/n;
        const q=p.clone().addScaledVector(u,radius*cos(a)).addScaledVector(v,radius*sin(a));
        return stems.pt(q,c.clone().multiplyScalar(.88+.17*cos(a+.83)),w,j/n,t);
      });
      if(last)stems.join(last,row);
      if((!i&&ground)||i===pts.length-1)stems.cap(row,stems.pt(p,c,w,.5,.5),i!==0);
      last=row;
    });
  }

  // Alternating obovate leaves with a curved midrib, a spooned blade, and a
  // fine rolled-down edge. The short petiole is part of this same surface.
  function leaf(origin,angle,incline,len,width,fresh,w,terminal){
    const d=radial(angle).addScaledVector(up,incline).normalize();
    const flex=terminal?1:.59+.41*fresh;
    const lateral=up.clone().cross(d).normalize();
    const sway=rand(-.13,.13),bend=rand(.087,.161);
    const roll=rand(-.69,.69),sideBias=rand(.89,1.09);
    const green=choose([0x235831,0x174e3b,0x35622b,0x24492d,0x195532]);
    const base=mix(C(0x103329),C(0x3d5b2c),fresh*.61);
    const mid=mix(C(green),C(0x739629),fresh*rand(.53,.88));
    const tip=mix(mid,C(0xb6ce49),.086+fresh*.19);
    const bronze=!terminal&&r()<.038;
    const tipTone=bronze?C(0xc77633):tip;
    const rows=[[0,.048],[.101,.114],[.293,.643],[.546,.94],[.725,1],[.882,.851],[.969,.49],[1,.113]];
    let last,midrib;
    for(const [t,f] of rows){
      const bendVec=up.clone().addScaledVector(d,-d.y).normalize();
      const center=origin.clone().addScaledVector(d,t*len)
        .addScaledVector(bendVec,bend*len*sin(Math.PI*t))
        .addScaledVector(lateral,sway*len*t*t);
      const side=lateral.clone().applyAxisAngle(d,roll*(.31+.69*t));
      const norm=d.clone().cross(side).normalize();
      const color=t<.6?mix(base,mid,t/.6):mix(mid,tipTone,(t-.6)/.4);
      const rib=Math.min(.26,.084/(f+.02));
      const row=[-1,-.835,-rib,rib,.835,1].map((k,i)=>{
        const abs=Math.abs(k);
        const cupping=(i===0||i===5?-.105:i===2||i===3?.011:.065)+.057*abs;
        const q=center.clone().addScaledVector(side,k*width*f*(k>0?sideBias:1))
          .addScaledVector(norm,width*f*cupping)
          .addScaledVector(d,abs*t*t*len*.014*(1-t));
        const c=color.clone().multiplyScalar(k>0?.93:1);
        if(i===2||i===3)c.lerp(C(0x95ad50),.092*(1-.53*t));
        if(i===0||i===5)c.lerp(bronze?C(0xcf6738):C(0xb3c960),.07+.12*t);
        if(t<.12)c.lerp(C(0x956134),.64);
        return leaves.pt(q,c,w+(1-w)*(flex)*t*t,(k+1)/2,t);
      });
      if(last)leaves.join(last,row,false);
      if(t>.05&&t<.96){
        const base=center.clone().addScaledVector(norm,width*f*(.011+.057*rib)+.052);
        const ids=[-1,1].map(k=>leaves.pt(base.clone().addScaledVector(side,k*width*(1.1-t)*.033),
          mix(color,C(0xabb65c),.38),w+(1-w)*(flex)*t*t,(k+1)/2,t));
        if(midrib)leaves.join(midrib,ids,false);
        midrib=ids;
      }
      last=row;
    }
  }

  function berry(p,d,radius,w,stage){
    const [u,v]=axes(d);
    const ripe=choose([0xaa1022,0x970920,0xc81315,0xb30912]);
    const blush=mix(C(ripe),C(0xf6bd77),stage);
    const under=mix(C(0x53091d),C(0x9e3d2a),stage);
    const hot=mix(C(0xe3291b),C(0xf5de8f),stage);
    const n=11,phase=r()*tau;
    const at=(x,a,rad)=>p.clone().addScaledVector(d,x*radius)
      .addScaledVector(u,cos(a)*rad*radius).addScaledVector(v,sin(a)*rad*radius);
    let last;
    // At the blossom end the skin turns inward around the persistent calyx.
    const rings=[[-.92,.29],[-.68,.73],[-.21,.984],[.32,.95],[.713,.692],[.911,.397],[.964,.241],[.882,.117]];
    for(const [j,[x,sz]] of rings.entries()){
      const row=Array.from({length:n},(_,k)=>{
        const a=k*tau/n+phase;
        const q=at(x,a,sz*(1+.023*sin(a*4)));
        const y=(q.y-p.y)/radius;
        const c=mix(under,blush,clamp(.91+.91*y));
        if(y>0)c.lerp(hot,Math.pow(y,1.48)*.76);
        if(j>=6)c.lerp(C(0x4d1416),j===6?.42:.83);
        return fruit.pt(q,c,w,k/n,(x+1)*.5);
      });
      if(last)fruit.join(last,row);
      if(!j||j===rings.length-1){
        const q=at(j?.87:-.96,0,0);
        fruit.cap(row,fruit.pt(q,j?C(0x330e13):blush,w,.5,.5),!!j);
      }
      last=row;
    }
    for(let i=0;i<4;i++){
      const a=phase+i*tau/4;
      const id=(x,angle,f,c)=>crown.pt(at(x,angle,f),C(c),w,.5+.5*cos(angle),.5+.5*sin(angle));
      const base=[id(.936,a-.69,.124,0x48171a),id(.936,a+.69,.124,0x48171a)];
      const mid=[id(.985,a-.5,.204,0x4e1919),id(.985,a+.5,.204,0x5d251b)];
      const end=[id(.958,a-.04,.327,0x81371c),id(.958,a+.04,.327,0x81371c)];
      crown.join(base,mid,false);crown.join(mid,end,false);
    }
  }

  function bell(p,d,R,w){
    const [u,v]=axes(d),n=16;
    const at=(a,x,k)=>p.clone().addScaledVector(d,x*R)
      .addScaledVector(u,R*k*cos(a)).addScaledVector(v,R*k*sin(a));
    let last;
    for(const [j,[x,s,tint]] of [[-.98,.17,0x89432f],[-.76,.57,0xce7176],[-.52,.838,0xf2aba3],[.116,.961,0xffe3cc],[.79,.76,0xfff4e2],[1,.833,0xffdec6],[1.137,1.04,0xfbc9bd]].entries()){
      const row=Array.from({length:n},(_,i)=>{
        const a=i*tau/n;
        const flute=.5+.5*cos(a*4);
        const q=at(a,x+(j>=5?.32*(flute-.53):0),s*(1+(j>=5?.27:.08)*(flute-.53)));
        return corolla.pt(q,C(tint).multiplyScalar(.50+.15*flute),w,i/n,j/6);
      });
      if(last)corolla.join(last,row);
      if(!j)corolla.cap(row,corolla.pt(at(0,-1,0),C(0xad6555),w,.5,.5),false);
      last=row;
    }
    twig([p,at(0,1.28,0),at(0,1.46,.043)],.286,.32,C(0xc8a63a),C(0xe8b845),w,w,5);
  }

  // A short terminal raceme bends over under its load. Blossom and fruit
  // axes point out and down, with the pedicels attached at their inner poles.
  function raceme(o,a,w,type){
    const f=radial(a),side=up.clone().cross(f).normalize();
    const at=(x,y,z)=>o.clone().addScaledVector(side,x).addScaledVector(up,y).addScaledVector(f,z);
    const bloom=type==='flowers';
    const axis=[o,at(-.71,4.8,2.33),at(.38,7.8,8.3),at(.18,7.1,14.8),at(-.53,4.2,20.45)];
    const bark=C(0x945035),rouge=C(0xb4402b);
    if(type==='blush'||type==='small')axis.pop();
    twig(axis,.78,.48,bark,rouge,w,w+(axis.length-1)*.075/4);
    const layout=bloom?
      [[-6.9,2.6,7.1,3.57,1],[4.57,3.5,9.5,3.69,2],[-6.3,-.52,16.43,3.92,3],[5.47,-.83,18.9,3.91,3],[.29,-4.43,25.25,3.94,4]]:
      [[-9.3,1.68,7.25,5.87,1],[7.35,4.13,9.74,6.22,2],[-6.08,2.56,20.27,6.31,3],
       [7.27,-.71,22.9,6.03,3],[.367,-9.53,18.1,6.14,4]];
    const count=type==='small'?3:type==='blush'?4:5;
    for(const [j,[x,y,z,R,k]] of layout.slice(0,count).entries()){
      const q=at(x+rand(-.47,.47),y+rand(-.57,.57),z+rand(-.57,.57));
      if(type==='front'&&j===4)q.addScaledVector(side,2.623).addScaledVector(f,2.5).addScaledVector(up,-2.64);
      const d=f.clone().multiplyScalar(j===4?.48:rand(.6,.98))
        .addScaledVector(side,x*.074).addScaledVector(up,bloom?-1.13:rand(-.54,.04)).normalize();
      const start=axis[k],end=q.clone().addScaledVector(d,-.91*R);
      const mid=mix(start,end,.5).addScaledVector(up,rand(1.42,2.64));
      twig([start,mid,end],.49,.59,rouge,C(0x724832),w+k*.075/4,w+.124,5);
      if(bloom)bell(q,d,R,w+.124);
      else berry(q,d,R,w+.124,type==='blush'?[.63,.243,0,.063][j]:type==='front'&&j===0?.11:0);
    }
  }

  // Alternation and changes in internode length keep adjacent shoots distinct.
  function shoot(nodes,count,angle,size,type,forward,spin=1){
    const pts=nodes.map(a=>V(...a));
    const top=pts[pts.length-1],max=.33+.37*(top.y/139);
    twig(pts,1.68*size,.735*size,C(0x563320),C(0xaa5731),0,max,7,true);
    const gap=type?7:1;
    for(let i=0;i<count;i++){
      const k=i/(count-1);
      const t=(11+(top.y-11-gap)*(1-(1-k)**1.37))/top.y;
      const f=t*(pts.length-1),j=Math.floor(f);
      const origin=mix(pts[j],pts[j+1],f-j);
      let a=angle+i*2.396*spin+rand(-.16,.16);
      if(type&&i>=count-2&&cos(a-forward)>.46)a+=1.33*spin;
      if(type==='red'&&i===count-2)a+=.42;
      const fresh=clamp((k-.45)*1.35+rand(-.11,.18));
      const len=rand(28.2,35.6)*size*(1-.125*k**4);
      const width=len*rand(.234,.315);
      leaf(origin,a,rand(.067,.39)+k**3*(type?.41:.92),len,width,fresh,max*t,i===count-1);
    }
    if(type)raceme(top,forward,max,type);
  }

  shoot([[0,0,0],[-6,23,-3],[-5,47,-9],[-13,67,-12],[-19,91,-13],[-18,114,-16],[-15,130,-13]],15,1.77,1.08,'red',1.09);
  shoot([[-13,0,-1],[-25,18,2],[-36,38,1],[-47,55,4],[-52,76,2],[-56,96,4]],10,-.29,.95,'blush',1.93,-1);
  shoot([[11,0,-8],[18,21,-13],[28,41,-11],[38,66,-16],[47,88,-13],[46,111,-9]],11,.45,1,'flowers',.76);
  shoot([[3,0,11],[-2,16,24],[1,35,31],[6,50,37],[8,68,39],[6,85,38]],10,-.15,.976,'front',1.03,-1);
  shoot([[15,0,8],[29,13,15],[41,26,21],[50,42,22],[55,60,20]],7,1.4,.86,'small',.86);
  shoot([[1,0,-15],[6,23,-27],[13,44,-33],[12,68,-38],[20,90,-36],[20,113,-38]],10,.34,.979,null,0,-1);
  shoot([[-12,0,12],[-24,9,20],[-31,23,29],[-31,37,38],[-34,49,43]],7,-1.1,.84,null,0);
  shoot([[-9,0,-13],[-23,17,-28],[-33,34,-35],[-43,53,-38],[-48,69,-38]],8,.53,.893,null,0,-1);
  shoot([[14,0,-16],[24,14,-28],[42,27,-33],[49,46,-37],[53,61,-42]],7,1.24,.869,null,0);
  shoot([[6,0,1],[7,23,5],[14,44,1],[15,66,4],[18,85,2]],9,1.4,.964,null,0,-1);
  shoot([[-7,0,6],[-15,23,9],[-23,46,11],[-31,69,15]],8,-.61,.876,null,0);
  for(const m of [stems,leaves,fruit,crown,corolla])m.finish();
  return group;
}
