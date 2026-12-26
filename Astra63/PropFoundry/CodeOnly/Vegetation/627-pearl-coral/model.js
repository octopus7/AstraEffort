import * as THREE from 'three';

// 진주를 품은 산호꽃. The calcified holdfast anchors the colony on the seabed Y=0.
// Only the soft tissue of the corollas, short tentacles and mantle can flutter.
export const view=[.275,.49,1.04];

const V=(...p)=>new THREE.Vector3(...p), C=h=>new THREE.Color(h);
const pi=Math.PI, tau=2*pi;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const ramp=(colors,t)=>{
  const a=clamp(t)*(colors.length-1),i=Math.min(Math.floor(a),colors.length-2);
  return C(colors[i]).lerp(C(colors[i+1]),a-i);
};

class Skin {
  constructor(name,props){
    this.name=name;this.props=props;
    this.p=[];this.c=[];this.w=[];this.uv=[];this.f=[];
  }
  vert(p,color,w,u,v){
    this.p.push(...p.toArray());this.c.push(...color.toArray());
    this.w.push(w);this.uv.push(u,v);return this.w.length-1;
  }
  quad(a,b,c,d){this.f.push(a,b,d,b,c,d)}
  build(){
    const g=new THREE.BufferGeometry();
    for(const [name,values,size] of [['position',this.p,3],['color',this.c,3],['windWeight',this.w,1],['uv',this.uv,2]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
    }
    g.setIndex(this.f);g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:this.name,vertexColors:true,...this.props});
    const obj=new THREE.Mesh(g,m);obj.name=this.name;
    return obj;
  }
}

export function createProp(){
  const root=new THREE.Group();root.name='진주를 품은 산호꽃';
  let seed=627;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const reef=new Skin('Malachite reef skeleton',{roughness:.61});
  const tissue=new Skin('Ruffled salmon coral mantle',{roughness:.45,emissive:0x150306});
  const buds=new Skin('Gold and seafoam polyps',{roughness:.39,emissive:0x100901});
  const jewel=new Skin('Iridescent mother of pearl',{roughness:.2,metalness:.34,emissive:0x121329});

  // Parallel-transported rings form the rounded, forking skeleton. Each control
  // point supplies its radius. A short hemispherical crown closes every branch.
  const jade=[0x206675,0x156673,0x218781,0x43b996,0xa9e3a1];
  const trunk=[0x143d53,0x1f757b,0x21847d,0x277571,0x35475d];
  const crown=[0x255667,0x186978,0x259c94,0x76c3a4];
  function column(skin,controls,colors,steps=6,sectors=8,wind=0,distort=.045){
    const line=new THREE.CatmullRomCurve3(controls.map(p=>V(...p.slice(0,3))));
    const phase=rand()*tau;
    const dir=line.getTangent(0);
    let U=V(0,0,1);if(Math.abs(dir.z)>.9)U=V(1,0,0);
    let prev,tail,rad,lastT;
    function ring(at,tangent,r,t){
      U.addScaledVector(tangent,-U.dot(tangent)).normalize();
      const B=tangent.clone().cross(U);
      const row=[];
      for(let j=0;j<sectors;j++){
        const a=j*tau/sectors;
        const d=r*(1+distort*(Math.cos(a*3+phase+2*t)+.6*Math.sin(5*a-3*t)));
        const p=at.clone().addScaledVector(U,d*Math.cos(a)).addScaledVector(B,d*Math.sin(a));
        if(!wind)p.y=Math.max(0,p.y);
        const shade=ramp(colors,t).multiplyScalar(.93+.16*Math.sin(3*a+phase+2*t)+.09*Math.cos(5*a+3*t));
        row.push(skin.vert(p,shade,wind*t*t,j/sectors,t));
      }
      if(prev){
        for(let i=0;i<sectors;i++){
          const j=(i+1)%sectors;skin.quad(prev[i],prev[j],row[j],row[i]);
        }
      }else{
        const start=skin.vert(at,C(colors[0]),0,.5,0);
        for(let i=0;i<sectors;i++)skin.f.push(start,row[(i+1)%sectors],row[i]);
      }
      prev=row;
    }
    for(let k=0;k<=steps;k++){
      const t=k/steps,q=t*(controls.length-1),i=Math.min(controls.length-2,Math.floor(q));
      rad=THREE.MathUtils.lerp(controls[i][3],controls[i+1][3],q-i);
      tail=line.getPoint(t);lastT=line.getTangent(t);
      ring(tail,lastT,rad,t*.96);
    }
    ring(tail.clone().addScaledVector(lastT,rad*.72),lastT,.67*rad,1);
    const end=skin.vert(tail.clone().addScaledVector(lastT,rad),C(colors.at(-1)),wind,.5,1);
    for(let i=0;i<sectors;i++)skin.f.push(end,prev[i],prev[(i+1)%sectors]);
  }
  const coral=(p,n=6,s=8,colors=jade)=>column(reef,p,colors,n,s);
  // Spreading crust and the central S curve.
  coral([[0,0,0,.111],[-.009,.052,.004,.096],[.026,.161,.008,.063],
    [.01,.246,.005,.045],[-.027,.35,-.015,.048],[-.014,.417,-.029,.062],
    [.012,.47,.008,.088]],12,13,trunk);
  for(let i=0;i<8;i++){
    const a=tau*i/8+.38*rand(),l=.14+.091*rand();
    const at=(d,h,r,k)=>[Math.cos(a+k)*d,h,Math.sin(a+k)*d,r];
    coral([at(.042,.05,.052,.15),at(.093,.039,.047,0),at(l*.81,.026,.034,-.19),
      at(l,.013,.014,-.11)],5,8,[0x204d5a,0x1d6873,0x21817c,0x409888]);
  }
  coral([[0,.1,0,.06],[-.089,.122,.044,.048],[-.161,.151,.079,.042],[-.218,.229,.073,.037],[-.26,.298,.08,.052]],9,10,trunk);
  coral([[0,.076,.01,.064],[.104,.101,.019,.052],[.19,.128,.04,.032],[.25,.193,.063,.038],[.287,.247,.068,.048]],8,9,trunk);

  // Asymmetric antlers frame the flower without crossing the pearl.
  const forks=[
    [[-.012,.101,-.012,.051],[-.107,.154,-.081,.044],[-.227,.218,-.101,.035],[-.30,.324,-.106,.027],[-.346,.455,-.11,.022],[-.376,.529,-.086,.014]],
    [[-.282,.3,-.108,.026],[-.324,.365,-.091,.022],[-.417,.397,-.08,.017],[-.445,.465,-.066,.013]],
    [[-.343,.442,-.106,.02],[-.316,.487,-.133,.017],[-.317,.549,-.114,.012]],
    [[-.409,.401,-.083,.014],[-.463,.409,-.068,.011],[-.485,.428,-.061,.01]],
    [[-.214,.212,-.096,.031],[-.218,.284,-.151,.024],[-.242,.367,-.164,.016],[-.221,.426,-.157,.013]],
    [[.008,.148,-.004,.056],[.097,.212,-.074,.043],[.212,.23,-.089,.032],[.286,.266,-.126,.029],[.34,.35,-.12,.022],[.353,.445,-.103,.017],[.381,.499,-.104,.013]],
    [[.281,.267,-.126,.029],[.353,.296,-.098,.023],[.401,.329,-.045,.018],[.42,.397,-.04,.014]],
    [[.343,.355,-.118,.019],[.311,.402,-.15,.017],[.308,.473,-.155,.013]],
    [[.392,.324,-.051,.017],[.445,.333,-.023,.017],[.472,.367,-.03,.011]],
    [[.352,.432,-.105,.015],[.388,.45,-.075,.012],[.414,.481,-.065,.008]],
    [[-.038,.072,.019,.047],[-.12,.089,.081,.034],[-.184,.121,.163,.025],[-.208,.207,.199,.019],[-.175,.253,.213,.015]],
    [[-.184,.124,.16,.026],[-.245,.155,.205,.022],[-.276,.202,.229,.014]],
    [[-.202,.191,.194,.018],[-.239,.22,.216,.014],[-.239,.246,.222,.009]],
    [[.08,.079,.051,.043],[.136,.104,.142,.031],[.188,.149,.198,.026],[.191,.225,.232,.02]],
    [[.145,.118,.152,.027],[.121,.17,.206,.022],[.134,.217,.225,.014]],
    [[.17,.137,.187,.024],[.233,.15,.209,.017],[.265,.189,.211,.011]],
    [[-.018,.122,-.042,.036],[-.032,.166,-.168,.03],[.044,.213,-.234,.022],[.05,.309,-.269,.017]],
    [[-.028,.174,-.167,.026],[-.066,.239,-.209,.02],[-.059,.291,-.22,.014]],
  ];
  forks.forEach((p,i)=>{
    if([0,5,10,13,16].includes(i))coral(p,Math.max(5,2*p.length-2),i===0||i===5?10:7);
    else{
      p[0][3]*=.68;
      coral(p,Math.max(4,2*p.length-2),7,[0x20807f,0x2a9986,0x53c695,0xb1edad]);
    }
  });
  // Recessed budding corallites grow in uneven little rosettes on older limbs.
  function corallite(x,y,z,a,r,axis,rim){
    const n=V(Math.sin(axis),.2,Math.cos(axis)).normalize();
    const center=V(x,y,z).addScaledVector(n,a);
    const across=V(n.z,0,-n.x).normalize(),up=n.clone().cross(across);
    const rows=[];
    for(const [width,height,color] of [[1.15,-.82,0x247477],[1,.32,0x5ac4a8],[.66,.62,rim]]){
      const row=[];
      for(let j=0;j<6;j++){
        const t=tau*j/6;
        const p=center.clone().addScaledVector(n,r*height).addScaledVector(across,width*r*Math.cos(t)).addScaledVector(up,width*r*Math.sin(t));
        row.push(reef.vert(p,C(color),0,j/6,height*.5+.5));
      }
      if(rows.length)for(let i=0;i<6;i++){
        const j=(i+1)%6,prev=rows.at(-1);reef.quad(prev[i],prev[j],row[j],row[i]);
      }
      rows.push(row);
    }
    const tip=reef.vert(center,C(0x155656),0,.5,.5);
    for(let j=0;j<6;j++)reef.f.push(tip,rows[2][j],rows[2][(j+1)%6]);
  }
  for(const entry of [
    [.02,.196,.008,.053,.013,.04],[.014,.222,.006,.047,.009,.31],[.024,.182,.008,.056,.01,.55],
    [.022,.175,.008,.058,.007,-.2],[-.007,.274,.002,.044,.014,.51],
    [-.161,.151,.079,.04,.011,0],[-.177,.168,.079,.037,.008,.13],[-.138,.138,.078,.039,.007,.1],
    [.098,.212,-.074,.039,.012,.5],[.121,.219,-.08,.038,.008,.66],
    [.25,.193,.063,.036,.011,0],[.235,.175,.06,.036,.008,.15],
    [-.301,.324,-.106,.026,.01,.2],[-.312,.345,-.104,.025,.007,.16],
    [.34,.35,-.12,.022,.009,.2],[.335,.327,-.122,.024,.006,.5]
  ])corallite(...entry,entry[4]>.01?0xadefbc:0xfce6a6);

  const anchor=V(.011,.466,.009),normal=V(.26,.79,.592).normalize();
  function frame(n){
    const x=V(n.z,0,-n.x).normalize();
    return [x,n.clone().cross(x)];
  }
  // Solid fan-shaped mantle lobes. The top folds and their corresponding
  // cooler lower surfaces meet in a narrow rolled, scalloped lip.
  const outer=[0x401338,0x792147,0xaf2346,0xdd3147,0xf24646,0xff9555];
  const inner=[0x7c2344,0xae1d38,0xd73241,0xf3642f,0xff8d42,0xffcf65];
  function petal(center,n,theta,scale,span,stage,rows,cols){
    const [right,up]=frame(n);
    const h=rand()*.028-.014,stretch=.95+rand()*.09;
    const bend=(rand()-.5)*.17;
    const grid=[[],[]];
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      for(let side=0;side<2;side++){
        const row=[];
        for(let i=0;i<=cols;i++){
          const x=i*2/cols-1,fold=Math.cos(3*pi*x),flute=Math.cos(pi*x);
          const f=t*t,tip=f*f,margin=x*x;
          const angle=theta+bend*t+x*span*(.68+.32*Math.sin(t*2.05));
          const dir=right.clone().multiplyScalar(Math.cos(angle)).addScaledVector(up,Math.sin(angle));
          let r,height;
          if(stage===0){
            r=.026+(.264*t-.021*Math.sin(t*pi))*stretch;
            height=.147*ease(t*1.25)+.014*t-.052*tip;
          }else if(stage===1){
            r=.018+.174*Math.pow(t,.68)+.008*Math.sin(pi*t);
            height=.025+.172*ease(t*.98)-.012*tip;
          }else{
            r=.028+.132*Math.sin(2.77*t)+.015*t;
            height=.244*t+.026*ease(t);
          }
          r+=tip*(.007*fold-.024*margin)+.008*f*flute;
          height+=h*f+f*(.004*fold+.015*margin)+.008*x*t+.012*flute*tip;
          const thick=(.016-.011*t)*(1-.22*margin);
          const p=center.clone().addScaledVector(dir,scale*r).addScaledVector(n,scale*(height-side*thick));
          const tint=ramp(stage===1?inner:outer,t*(side?.91:1));
          tint.multiplyScalar((side?.85:.83)*(.85+.16*fold+.09*flute+.12*margin+.09*Math.sin(3*theta)));
          tint.g*=.92+.18*Math.cos(theta*4.3);
          if(j===rows)tint.lerp(C(0xffda85),.12);
          else if(side)tint.lerp(C(0x502449),Math.max(0,.36-.34*t));
          row.push(tissue.vert(p,tint,t**3*(stage===2?.45:1),i/cols,t));
        }
        grid[side].push(row);
      }
    }
    const [top,bottom]=grid;
    for(let j=0;j<rows;j++){
      for(let i=0;i<cols;i++){
        tissue.quad(top[j][i],top[j+1][i],top[j+1][i+1],top[j][i+1]);
        tissue.quad(bottom[j][i+1],bottom[j+1][i+1],bottom[j+1][i],bottom[j][i]);
      }
      tissue.quad(bottom[j][0],bottom[j+1][0],top[j+1][0],top[j][0]);
      tissue.quad(top[j][cols],top[j+1][cols],bottom[j+1][cols],bottom[j][cols]);
    }
    for(let i=0;i<cols;i++){
      tissue.quad(top[rows][i],bottom[rows][i],bottom[rows][i+1],top[rows][i+1]);
      tissue.quad(bottom[0][i],top[0][i],top[0][i+1],bottom[0][i+1]);
    }
  }
  function crownRing(center,n,scale,amount,stage,rot,rows,cols){
    for(let j=0;j<amount;j++){
      const a=rot+j*tau/amount;
      petal(center,n,a,scale,pi/amount*(stage===2?1.21:1.02),stage,rows,cols);
    }
  }
  crownRing(anchor,normal,1,7,0,.13,8,12);
  crownRing(anchor,normal,.99,6,1,.56,7,10);
  const small=V(-.261,.299,.082),sn=V(-.36,.64,.725).normalize();
  crownRing(small,sn,.428,5,0,.34,5,8);
  const bud=V(.287,.247,.068),bn=V(.58,.719,.413).normalize();
  crownRing(bud,bn,.452,5,2,.18,5,8);

  // Gold filaments around the nacre, and a smaller cluster of feeding polyps.
  function filaments(center,n,scale,count,stage){
    const [x,y]=frame(n);
    for(let i=0;i<count;i++){
      const a=tau*i/count+.14;
      const D=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));
      const knot=(r,h,w)=>[...center.clone().addScaledVector(n,h*scale).addScaledVector(D,r*scale).toArray(),w*scale];
      const controls=stage===0?[knot(.084,.069,.012),knot(.114,.115,.008),knot(.133,.173+rand()*.02,.011)]:
        [knot(.026,.016,.025),knot(.068,.12,.019),knot(.104,.213+rand()*.04,.031)];
      column(buds,controls,[0xe65326,0xffb439,0xffef91],4,6,.72,0);
    }
  }
  filaments(anchor,normal,1,11,0);
  filaments(small,sn,.43,7,1);
  const stalk=(p,n,d,r)=>[...p.clone().addScaledVector(n,d).toArray(),r];
  coral([stalk(small,sn,-.02,.039),stalk(small,sn,.056,.043),stalk(small,sn,.099,.018)],4,8,[0xa03638,0xe68835,0xffda61]);
  coral([stalk(bud,bn,-.025,.04),stalk(bud,bn,.036,.05),stalk(bud,bn,.084,.036)],4,9,[0xb63556,0xf4643a,0xfdac4a]);
  // Lower mantle: channels of blue-green tissue continue up the main calyx.
  const [R,U]=frame(normal);
  for(let i=0;i<7;i++){
    const a=i*tau/7+.13;
    const d=R.clone().multiplyScalar(Math.cos(a)).addScaledVector(U,Math.sin(a));
    const node=(r,z,w)=>[...anchor.clone().addScaledVector(d,r).addScaledVector(normal,z).toArray(),w];
    coral([node(.022,-.064,.044),node(.068,-.016,.034),node(.115,.033,.019),node(.152,.079,.009)],5,7,crown);
  }

  // Pearl with hand-shaped bands of interference colour in its nacre.
  const pearlAt=anchor.clone().addScaledVector(normal,.155),pearlRadius=.112;
  const pearlAxis=V(.28,.35,1).normalize();
  const pearlRows=18,pearlCols=32;
  const ring=[];
  for(let j=0;j<=pearlRows;j++){
    const v=j/pearlRows,lat=pi*(v-.5),row=[];
    for(let i=0;i<(j===0||j===pearlRows?1:pearlCols);i++){
      const a=tau*i/pearlCols;
      const n=V(Math.cos(lat)*Math.cos(a),Math.sin(lat),Math.cos(lat)*Math.sin(a));
      const p=pearlAt.clone().addScaledVector(n,pearlRadius);
      const fresnel=1-Math.abs(n.dot(pearlAxis));
      const rings=.5+.5*Math.sin(9*n.y+3*n.x+4*fresnel);
      const nacre=ramp([0x734486,0xa482d3,0x5acde3,0xe4d5ff,0xffebb5],.5+.5*n.y);
      nacre.lerp(C(0xb9feef),.21*rings);
      nacre.lerp(C(0xfeabdf),.59*fresnel**2);
      nacre.lerp(C(0xfffdf2),.49*(1-fresnel)**3);
      row.push(jewel.vert(p,nacre,0,i/pearlCols,v));
    }
    ring.push(row);
  }
  for(let j=0;j<pearlRows;j++)for(let i=0;i<pearlCols;i++){
    const l=(i+1)%pearlCols;
    if(!j)jewel.f.push(ring[0][0],ring[1][i],ring[1][l]);
    else if(j===pearlRows-1)jewel.f.push(ring[j][i],ring[j+1][0],ring[j][l]);
    else jewel.quad(ring[j][i],ring[j+1][i],ring[j+1][l],ring[j][l]);
  }
  for(const skin of [reef,tissue,buds,jewel])root.add(skin.build());
  return root;
}
