import * as THREE from 'three';

// 야자수 • date palm. Plant at ground level under the butt of the stem.
export const view = [.22,.113,1];
const TAU = Math.PI*2;
const {sin,cos}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const up=V(0,1,0);
const radial=a=>V(sin(a),0,cos(a));
const tint=(hex,l=1)=>new THREE.Color(hex).multiplyScalar(l);

export function createProp(){
  const tree = new THREE.Group();
  tree.name='야자수';
  let seed=187;
  const r=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const layers=[];
  function layer(name,two=false){
    const m={name,two,p:[],c:[],uv:[],f:[]};
    layers.push(m);
    return m;
  }
  const wood=layer('Sun-cured palm bark');
  const leaf=layer('Emerald pinnae',true);
  const fruit=layer('Ripening medjool dates');
  const ribs=layer('Reed green midribs');
  function grid(m,n,h,closed,f){
    const start=m.p.length/3,w=closed?n:n+1;
    for(let j=0;j<=h;j++)for(let i=0;i<w;i++){
      const [p,c]=f(i/n,j/h,i,j);
      m.p.push(p.x,p.y,p.z);
      m.c.push(c.r,c.g,c.b);
      m.uv.push(i/n,j/h);
      if(j<h&&i<n){
        const a=start+i+j*w,b=start+(i+1)%w+j*w;
        m.f.push(a,b,a+w,b,b+w,a+w);
      }
    }
  }
  function cane(m,pts,rs,n,c,side=V(1,0,0)){
    let x=side.clone(),z;
    grid(m,n,pts.length-1,true,(u,v,i,j)=>{
      if(i===0){
        const t=pts[Math.min(pts.length-1,j+1)].clone().sub(pts[Math.max(0,j-1)]).normalize();
        z=x.clone().cross(t).normalize();x=t.cross(z);
      }
      return [pts[j].clone().addScaledVector(x,rs[j]*sin(TAU*u)).addScaledVector(z,rs[j]*cos(TAU*u)),
        c.clone().multiplyScalar((.64+.43*v)*(.84+.16*cos(u*TAU)))];
    });
  }

  // Slight wind bow. Older leaf bases leave flattened overlapping diamonds.
  const crownY=4.18;
  const axis=t=>V(.637*t-.235*sin(4.68*t),t*crownY,.174*sin(4.3*t));
  const width=t=>.128+.104*Math.exp(-8*t)+.058*t**5+.008*cos(t*9);
  const rootColors=[0x92643d,0x9e6c42,0xac7748,0x906040,0x875938];
  grid(wood,10,26,true,(u,t,i,j)=>{
    const a=u*TAU+sin(t*4)*.061;
    const p=axis(t).addScaledVector(radial(a),width(t)*(1+.04*cos(a*5+.55)+.019*cos(t*100)));
    return [p,tint(0x784a2a,.56+.2*r()+.18*cos(j*Math.PI))];
  });
  for(let j=0;j<26;j++){
    const t=j/26, count=7;
    for(let i=0;i<count;i++){
      const a=TAU*(i+(j%2)*.5)/count+.035*sin(j*.71)+r()*.036;
      const color=t>.85?(r()<.5?0xb47838:0x906032):rootColors[Math.floor(r()*5)];
      const height=.16+.034*r(), d=.031+.022*r()+.059*t**8;
      const offset=.028*r();
      const bands=[[.0,.14,-.009,.51],[.52,.98,d*.68,.86],[.84,1,d,1.08],[1,.72,d*.77,1.32],[1.09,.3,-.014,.7]];
      const lum=.78+.29*r();
      grid(wood,2,4,false,(u,v,k,b)=>{
        const [h,w,depth,l]=bands[b], side=Math.abs(2*u-1);
        const y=Math.max(0,t*crownY+height*h+offset-.025+.025*side*(1-v));
        const theta=a+(u-.5)*w*TAU/count;
        const protrude=depth-.042*side**3+.007*cos(theta*18+j);
        const p=axis(y/crownY).addScaledVector(radial(theta),width(y/crownY)+protrude);
        return [p,tint(color,l*lum*(1-.22*side**2))];
      });
    }
  }
  const foot=axis(0);
  grid(wood,12,1,true,(u,v)=>[foot.clone().addScaledVector(radial(u*TAU),.245*v),tint(0x50311d)]);
  for(let i=0;i<9;i++){
    const a=i*TAU/9+.14*r(), d=radial(a), length=.33+.133*r();
    const pts=[[.122,.412],[.171,.247],[.245,.111],[length-.052,.038],[length,.004]];
    grid(wood,7,4,true,(u,v,k,j)=>{
      const w=[.033,.062,.078,.051,.005][j],p=V(0,pts[j][1],0).addScaledVector(d,pts[j][0]);
      p.addScaledVector(radial(a+Math.PI/2),w*sin(u*TAU)).addScaledVector(d,w*cos(u*TAU)*(.86-v));
      p.y=Math.max(0,p.y+w*v*cos(u*TAU));
      return [p,tint(rootColors[i%5],.62+.26*cos(u*TAU)+.1*r())];
    });
  }

  // Each plume carries staggered groups of leaflets folded along a keel.
  const crown=axis(1);
  function plume(a,reach,arch,drop,level,shade,n,swirl,dry=false){
    const d=radial(a),side=radial(a+Math.PI/2);
    const start=crown.clone().addScaledVector(d,.04);
    start.y+=level;
    const P=t=>start.clone().addScaledVector(d,reach*(.2*t+.8*(1-(1-t)**1.51)))
      .addScaledVector(up,Math.sin(Math.PI*t)*arch+drop*t)
      .addScaledVector(side,swirl*t*t);
    const stem=dry?0xbb7d3d:0xa5aa43;
    const points=[],sizes=[];
    for(let j=0;j<12;j++){
      points.push(P(j/11));sizes.push(.049*(1-j/11)**1.42+.003);
    }
    cane(ribs,points,sizes,5,tint(stem),side);
    const color=tint(shade,.85+.22*r()),tip=tint(dry?0xe8ad5a:0xc5d451);
    for(const sign of [-1,1]){
      for(let j=0;j<n;j++){
        const t=.104+j*.825/n+.02*r();
        const w=(.28+.32*sin(t*3.57))*(.82+.21*r())*(.39+reach*.31);
        const len=(.097+.25*t+.055*r())*(.65+reach*.21);
        const fall=(.077+r()*.162+(.5*t)**2)*(dry?1.68:1);
        const along=P(Math.min(.999,t+.037)).sub(P(t)).normalize();
        const darken=.82+.25*r(),cut=r()<.18;
        grid(leaf,2,3,false,(u,v,k,b)=>{
          const spread=(u-.5)*(.835+reach*.075)*[1.72,1.34,.85,.019][b];
          const base=P(t+.82*spread/n);
          const p=base.addScaledVector(along,len*v).addScaledVector(side,sign*w*(v**.79))
            .addScaledVector(up,(-fall*v*v+.04*sin(v*Math.PI)+(k===1?.041:-.002)*sin((v*.88+.12)*Math.PI)));
          const c=color.clone().lerp(tip,.18*v**4+.11*t**4+(cut?.18:0));
          c.multiplyScalar(darken*(.66+.42*v)*(k===1?1.22:k===2?.94:.8));
          return [p,c];
        });
      }
    }
    // The midrib ends in a single narrow, twisted spear.
    grid(leaf,2,4,false,(u,v,k)=>{
      const p=P(.771+.229*v).addScaledVector(side,(u-.5)*.172*(1-v*v));
      if(k===1)p.y+=.022*(1-v);
      return [p,color.clone().lerp(tip,.31*v).multiplyScalar(k===1?1.21:.83)];
    });
  }
  for(let i=0;i<3;i++)plume(1.49+i*TAU/3,.64+r()*.33,.24,-.81-.29*r(),-.098,0xa47529,8,.24*(r()-.4),true);
  for(let i=0;i<5;i++)plume(.891+i*TAU/5+.1*r(),1.58+.43*r(),.37+.18*r(),-.76-.41*r(),-.042,[0x59812b,0x428033,0x637c24][i%3],12,.52*(r()-.5));
  for(let i=0;i<6;i++)plume(.22+i*TAU/6+.12*r(),2.03+.46*r(),.52+.33*r(),-.21+.41*r(),.015,[0x368847,0x328455,0x548e32][i%3],14,.7*(r()-.5));
  for(let i=0;i<6;i++)plume(.456+i*TAU/6+.13*r(),1.52+.56*r(),.55+.21*r(),.36+.41*r(),.052,[0x7aa532,0x579c36,0x4b9945][i%3],12,.51*(r()-.5));
  for(let i=0;i<3;i++)plume(i*TAU/3,.59+r()*.36,.32,1.18+.4*r(),.06,0x94b934,9,.067);

  // Pendulous date bunches just below the green crown.
  for(const a of [.46,2.52,4.71]){
    const d=radial(a),center=crown.clone().addScaledVector(d,.391);
    const offset=.56+.21*r();
    const pts=[[.1,-.035],[.291,.04],[.381,-.068],[.391,-offset],[.395,-offset-.285]];
    cane(ribs,pts.map(([x,y])=>crown.clone().addScaledVector(d,x).addScaledVector(up,y)),
      [.035,.027,.019,.013,.006],6,tint(0xcda23c));
    for(let i=0;i<26;i++){
      const t=i/26;
      const cc=center.clone().addScaledVector(radial(i*2.4),.044+.071*sin((.15+.86*t)*Math.PI));
      cc.y-=offset+.318*t;
      const w=.039+.026*r();
      const c=[0xbd581d,0xd47917,0xf2a01e,0xeb831a][Math.floor(4*r())];
      grid(fruit,5,3,true,(u,v)=>{
        const p=cc.clone().addScaledVector(radial(TAU*u),w*Math.sin(.002+(Math.PI-.004)*v)**.77);
        p.y+=w*1.49*sin((v-.5)*Math.PI);
        return [p,tint(c,.58+.49*v+.24*cos(TAU*u))];
      });
    }
  }
  for(const m of layers){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.setIndex(m.f);
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,roughness:m===fruit?.61:.86,side:m.two?THREE.DoubleSide:THREE.FrontSide});
    const item=new THREE.Mesh(g,mat);
    item.name=m.name;
    tree.add(item);
  }
  return tree;
}
