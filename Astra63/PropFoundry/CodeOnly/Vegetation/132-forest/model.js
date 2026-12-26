import * as THREE from 'three';

// 키 큰 전나무. The origin is the centre of the root flare at soil level.
export const view = [.57, .16, 1];

export function createProp() {
  const tree = new THREE.Group();
  tree.name = '키 큰 전나무';
  const { sin, cos, PI } = Math, tau = PI * 2;
  let seed = 130207;
  function rand() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const vary = (lo,hi) => lo+(hi-lo)*rand();
  const vec = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const rgb = c=>new THREE.Color(c);
  const radial = a=>vec(cos(a),0,sin(a));
  const axes = y=>vec(.069*sin(.91*y)+.036*sin(1.78*y),y,.059*sin(1.42*y));
  const bark = {pos:[],col:[],uv:[],ix:[]};
  const needles = {pos:[],col:[],uv:[],ix:[]};
  function point(buf,p,c,u,v) {
    buf.pos.push(p.x,p.y,p.z);
    buf.col.push(c.r,c.g,c.b);
    buf.uv.push(u,v);
  }
  // A tapered section, with split normals on the closing faces.
  function sweep(buf,rows,n,at) {
    const k=buf.pos.length/3;
    for(let i=0;i<rows;i++) {
      for(let j=0;j<=n;j++) {
        const [p,c]=at(i,j%n);
        point(buf,p,c,j/n,i/(rows-1));
        if(i&&j){
          const d=k+i*(n+1)+j,a=d-n-2;
          buf.ix.push(a,d-1,d,a,d,a+1);
        }
      }
    }
    for(const end of [0,rows-1]){
      const b=buf.pos.length/3;
      for(let j=0;j<n;j++){
        const [p,c]=at(end,j);
        point(buf,p,c,.5+.49*cos(j*tau/n),.5+.49*sin(j*tau/n));
        if(j>1) {
          if(end) buf.ix.push(b,b+j,b+j-1);
          else buf.ix.push(b,b+j-1,b+j);
        }
      }
    }
  }
  function branch(points,radii,n,light,cut=false) {
    const dir=points[points.length-1].clone().sub(points[0]).normalize();
    const u=Math.abs(dir.y)>.88 ? vec(1,0,0) : vec(0,1,0);
    const v=u.clone().cross(dir).normalize();
    u.copy(dir).cross(v).normalize();
    const phase=vary(-.32,.32);
    sweep(bark,points.length,n,(i,j)=>{
      const t=i/(points.length-1);
      const a=tau*j/n+phase+.07*sin(t*6);
      const radius=radii[i]*(1+.088*sin(5*a+1.13*t)+.04*sin(3*a+4.1*t));
      const p=points[i].clone().addScaledVector(u,radius*cos(a)).addScaledVector(v,radius*sin(a));
      p.y=Math.max(0,p.y);
      const c=rgb(0x502833).lerp(rgb(0xa66738),.28+.21*sin(3*a-t)+.28*cos(7*a+2*t)+.21*t);
      if(cut && i===points.length-1) c.copy(rgb(0xe3a769));
      return [p,c.multiplyScalar(light)];
    });
  }

  // Scalloped root buttresses merge into the lightly twisting trunk.
  const shaft=[0,.17,.46,.87,1.42,2.17,3.25,4.6,6.15,7.3,8.53,9.11];
  branch(shaft.map(axes),[.355,.31,.251,.221,.207,.189,.17,.14,.114,.086,.042,.011],15,.97);
  for(let i=0;i<7;i++){
    const a=i*2.39996, len=vary(.47,.83);
    branch([axes(.65),radial(a).multiplyScalar(.23).setY(.28),
      radial(a+.14).multiplyScalar(.37).setY(.112),radial(a+.23).multiplyScalar(len).setY(.01)],
      [.121,.16,.095,.017],6,.85);
  }
  for(let i=0;i<5;i++){
    const angle=1+2.399*i, axis=axes(.69+i*.199), reach=vary(.22,.39);
    const tip=axis.clone().addScaledVector(radial(angle),reach);
    tip.y+=vary(.085,.26);
    branch([axis,axis.clone().lerp(tip,.68),tip],[.094,.063,.037],6,.83,true);
  }
  // Flattened, overlapping boughs. Each one carries paired lateral sprays,
  // with a turned-up terminal bud and a darker reflected-light underside.
  const mainSection=[
    [0,.07,.09],[.26,.82,.84],[.51,1,1],[.78,.62,.63],[1,.021,.028]
  ];
  const sideSection=[[0,.13,.22],[.41,1,1],[.77,.6,.63],[1,.025,.034]];
  const big=[[1,.04],[.53,.67],[.03,1],[-.55,.61],[-1,.04],[-.32,-.67],[.52,-.54]];
  const small=[[1,.03],[.04,1],[-1,-.08],[-.03,-.68]];
  function spray(origin,angle,length,width,height,drop,lift,level,young=false) {
    const forward=radial(angle), across=radial(angle+PI/2);
    const curve=vary(-.28,.28)*width, twist=vary(-.12,.12);
    const section=young?sideSection:mainSection, profile=young?small:big;
    const shade=vary(.69,1.045);
    const lo=rgb(0x062639).lerp(rgb(0x0f3d3f),level);
    const mid=rgb(0x0b4749).lerp(rgb(0x28734a),level);
    const tip=rgb(0x288d6f).lerp(rgb(0x9fc644),level);
    function axis(t) {
      const pt=origin.clone().addScaledVector(forward,length*t)
        .addScaledVector(across,curve*t*t);
      pt.y+=-drop*t*(1.32-.32*t)+lift*Math.pow(t,4)+height*.18*sin(PI*t);
      return pt;
    }
    sweep(needles,section.length,profile.length,(i,j)=>{
      const [t,w,h]=section[i], [s,d]=profile[j];
      const p=axis(t).addScaledVector(across,s*w*width);
      const up=vec(0,length,0).addScaledVector(forward,drop*(1.32-.64*t)-4*lift*t**3).normalize();
      p.addScaledVector(up,(d+h*s*twist)*h*height);
      p.addScaledVector(forward,w*width*.13*(s*s-.22));
      const tone=drop<0 ? .53+Math.abs(d)*.31 : d;
      const c=lo.clone().lerp(mid, Math.min(1,.25+.57*t+.32*tone));
      c.lerp(tip, Math.min(1, Math.max(0,(t-.57)*1.82+.19*tone+.09*s)));
      return [p,c.multiplyScalar(shade*(young?1.025:1))];
    });
    return axis;
  }
  const tiers=[
    // radius, socket height, count, drop, rise, shoulder thickness
    [1.75,2.27,7,1.07,.17,.405],[1.99,2.86,8,1.18,.21,.46],
    [1.88,3.54,8,1.13,.22,.48],[1.81,4.16,8,1.03,.235,.45],
    [1.65,4.78,7,1,.26,.44],[1.56,5.39,7,.94,.255,.43],
    [1.39,6.01,7,.88,.216,.38],[1.26,6.59,6,.78,.24,.35],
    [1.03,7.12,6,.67,.23,.32],[.84,7.59,6,.59,.22,.28],
    [.72,8.04,6,.56,.16,.29],[.52,8.42,5,.44,.19,.28],
    [.39,8.78,5,.34,.16,.25]
  ];
  tiers.forEach(([r,y,n,fall,rise,h],i)=>{
    const level=i/(tiers.length-1);
    for(let j=0;j<n;j++) {
      const a=tau*j/n+i*2.17+vary(-.15,.15), len=r*vary(.855,1.115);
      const base=axes(y+vary(-.135,.135)*(1-.44*level));
      const w=r*PI/n*.565, drop=fall*vary(.84,1.21), lift=rise*vary(.34,.99);
      const thickness=h*(.85-.08*level);
      const stem=spray(base,a,len,w,thickness,drop,lift,level);
      if(i<5) {
        const wood=[base,stem(.24),stem(.58),stem(.88)];
        wood[1].y-=h*.24; wood[2].y-=h*.45; wood[3].y-=h*.17;
        branch(wood,[.089,.069,.047,.009],5,.72);
      }
      if(i<11) for(const sign of [1,-1]) {
        const t=vary(.21,.37), offset=stem(t);
        offset.y+=vary(.07,.27)*h;
        spray(offset,a+sign*vary(.48,.82),len*vary(.57,.74),w*.78,h*.594,
          drop*vary(.54,.79),lift*.89,level,true);
        if(i<8) {
          const t2=vary(.5,.62), p=stem(t2);
          p.y+=vary(.15,.25)*h;
          spray(p,a+sign*vary(.53,.84),len*vary(.39,.5),w*.606,h*.435,
            drop*vary(.25,.45),lift*.68,level,true);
        }
      }
    }
  });
  for(let i=0;i<6;i++) {
    const y=8.45+i*.082;
    spray(axes(y),i*2.4,.25-i*.027,.133,.126,-.21,.17+i*.016,.94);
  }
  spray(axes(8.76),1.35,.034,.117,.11,-.71,.09,1);
  for(const [b,name,rough] of [[bark,'Sienna fir bark',.92],[needles,'Fir needles • emerald to spring tips',.9]]) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.ix);
    geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,roughness:rough,vertexColors:true}));
    m.name=name;
    tree.add(m);
  }
  return tree;
}
