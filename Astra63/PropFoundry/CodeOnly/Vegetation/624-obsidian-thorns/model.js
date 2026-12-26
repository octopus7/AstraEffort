import * as THREE from 'three';

export const view=[.263,.381,1];
const PI=Math.PI, TAU=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(s,gain=1)=>new THREE.Color(s).multiplyScalar(gain);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const up=V(0,1,0);

// The wind field is inherited at each branch node so the thorns, fissures,
// and translucent-looking seed eyes stay together when bent in the game.
function finish(root,name,roughness,metalness,glow=0){
  const position=[],normal=[],color=[],uv=[],wind=[];
  function tri(a,b,c,ca,cb,cc,na,nb,nc){
    const flat=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));
    if(flat.lengthSq()<1e-21)return;
    flat.normalize();
    function vertex(v,tint,n){
      const p=v.p;
      position.push(p.x,Math.max(0,p.y),p.z);
      color.push(tint.r,tint.g,tint.b);
      normal.push(n.x,n.y,n.z);
      wind.push(p.y<=.0001?0:v.w);
      const x=Math.abs(flat.x),y=Math.abs(flat.y),z=Math.abs(flat.z);
      if(x>y&&x>z)uv.push(p.z,p.y);
      else if(y>z)uv.push(p.x,p.z);
      else uv.push(p.x,p.y);
    }
    vertex(a,ca,na||flat);vertex(b,cb||ca,nb||flat);vertex(c,cc||ca,nc||flat);
  }
  function quad(a,b,c,d,ca,cb=ca,cc=ca,cd=ca){
    tri(a,b,c,ca,cb,cc);
    tri(a,c,d,ca,cc,cd);
  }
  function bake(){
    const geometry=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2],['windWeight',wind,1]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,side:THREE.DoubleSide});
    if(glow)material.emissive.setHex(glow);
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;
    root.add(mesh);
  }
  return {tri,quad,bake};
}
const point=(p,w)=>({p,w});
const blend=(a,b,t)=>point(mix(a.p,b.p,t),a.w+(b.w-a.w)*t);

export function createProp(){
  const root=new THREE.Group();
  root.name='흑요석 가시 군락';
  let seed=490624;
  function rnd(a=0,b=1){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+(b-a)*seed/4294967296;
  }
  const obsidian=finish(root,'Fluted midnight obsidian',.289,.354);
  const edge=finish(root,'Silver-violet chipped cutting edges',.236,.412);
  const veins=finish(root,'Vermilion sap sealed under glass',.327,.112,0x6c0914);
  const seedcoat=finish(root,'Carmine crystal seed coat',.196,.225,0x410710);
  const dye=[0x211934,0x383863,0x171936,0x111124,0x1f1e40,0x30284a,0x17172e,0x51476e];
  const blue=[0x655698,0x393268,0x262351,0x2c2652,0x392d5e,0x61518a,0x362354,0x6e5295];
  const normalTo=(axis,v)=>v.clone().addScaledVector(axis,-axis.dot(v)).normalize();
  // A lance tapers to a true point. Each ridge is transported around the
  // curve; shallow flutes between those ridges keep the blade crystalline.
  function lance(points,width,pole,options={}){
    const {type='stem',w0=0,w1=.85,depth=.71,steps=11,twist=.25,hot=false,shine=true}=options;
    const stem=type==='stem',leaf=type==='leaf',bud=type==='bud';
    const gain=rnd(.85,1.118);
    const offset=rnd(-.18,.18);
    const curve=new THREE.CatmullRomCurve3(points);
    const rings=[],axes=[],N=8;
    let front;
    function size(t){
      if(bud)return Math.pow(1-t,.67)*(.457+Math.sin(t*PI)*.994);
      if(leaf)return Math.pow(1-t,.759)*(.5+Math.sin(PI*t)*1.124);
      return Math.pow(1-t,stem?.72:1.114)*(1-.075*Math.sin(PI*3*t));
    }
    function strength(t){return w0+(w1-w0)*Math.pow(t,stem?1.52:1.175)}
    for(let k=0;k<=steps;k++){
      const t=k/steps,axis=curve.getTangentAt(t),p=curve.getPointAt(t);
      front=normalTo(axis,front||pole);
      if(front.lengthSq()<.0001)front=normalTo(axis,Math.abs(axis.y)<.8?up:V(0,0,1));
      const side=axis.clone().cross(front);
      const angle=offset+twist*t;
      const face=front.clone().applyAxisAngle(axis,angle);
      const right=side.clone().applyAxisAngle(axis,angle);
      const row=[],r=width*size(t);
      const w=strength(t);
      for(let j=0;j<N;j++){
        const a=j*TAU/N;
        const flute=(j%2===1?(leaf?.737:.927):1);
        const dir=face.clone().multiplyScalar(Math.cos(a)*depth).addScaledVector(right,Math.sin(a));
        const q=p.clone().addScaledVector(dir,r*flute);
        if(q.y<0)q.y=0;
        row.push(point(q,q.y<.00001?0:w));
      }
      axes.push({face,right,axis,p,w,r});
      rings.push(row);
    }
    function color(j,t){
      if(bud){
        const tint=mix(C(0x8d1038),C(0xff4230),Math.sqrt(t));
        return mix(tint,C(0xffc766),t**4).multiplyScalar([.94,1.33,.61,.407,.68,.88,.752,1.16][j]);
      }
      const pal=leaf?blue:dye;
      const tip=hot?C(0xff5a54):C(leaf?0xbda1e5:0x909ef8);
      const c=mix(C(pal[j]),C(leaf?0x6b347e:0x504385),.299*t);
      return mix(c,tip,t**(hot?2.62:4.68)).multiplyScalar(gain*(.759+.366*t));
    }
    const target=bud?seedcoat:obsidian;
    for(let s=0;s<steps;s++){
      const t=s/steps,u=(s+1)/steps;
      for(let j=0;j<N;j++){
        const k=(j+1)%N;
        const a=rings[s][j],b=rings[s][k],c=rings[s+1][k],d=rings[s+1][j];
        const colA=color(j,t),colB=color(j,u);
        const n=b.p.clone().sub(a.p).cross(d.p.clone().sub(a.p)).normalize();
        const smooth=(i)=>{
          const norm=axes[i].face.clone().multiplyScalar(Math.cos((j+.5)*PI/4)).addScaledVector(axes[i].right,depth*Math.sin((j+.5)*PI/4)).normalize();
          return mix(n,norm,.29).normalize();
        };
        const na=smooth(s),nb=smooth(s+1);
        target.tri(a,b,c,C(colA,.93),colA,colB,na,na,nb);
        target.tri(a,c,d,C(colA,.93),colB,C(colB,.93),na,nb,nb);
      }
    }
    for(let j=1;j<N-1;j++)target.tri(rings[0][0],rings[0][j+1],rings[0][j],color(j,0));
    // A ribbon follows the real facets; luminescence lives in thin seams
    // instead of coloring the entire obsidian surface.
    function ridge(j,start,end,amplitude,kind){
      let prev,prevC;
      for(let s=start;s<=end;s++){
        const t=(s-start)/(end-start);
        const a=rings[s][j],b=rings[s][(j+1)%N];
        const crack=kind==='sap', offset=crack?.163:.015;
        const spread=amplitude*Math.sin(t*PI)**.59*rnd(.61,1.355);
        const lo=crack?rnd(.009,offset):offset;
        const first=blend(a,b,lo),last=blend(a,b,lo+spread);
        const bump=axes[s].face.clone().multiplyScalar(Math.cos((j+.5)*PI/4)).addScaledVector(axes[s].right,Math.sin((j+.5)*PI/4)).normalize();
        first.p.addScaledVector(bump,.000511);
        last.p.addScaledVector(bump,.000511);
        const now=crack?mix(C(0xdb1333),C(0xff7047),Math.sin(PI*t)):mix(C(0x624e88),C(0xb1c5fa),t);
        if(prev)(crack?veins:edge).quad(prev[0],prev[1],last,first,prevC,C(prevC,.7),C(now,.66),now);
        prev=[first,last];prevC=now;
      }
    }
    if(shine){
      ridge(1,0,steps,.109,'edge');
      if(stem||leaf)ridge(5,1,steps,.086,'edge');
      if(stem){
        ridge(0,1,steps-1,.215,'sap');
        ridge(4,Math.floor(steps*.29),steps,.107,'sap');
        // Fine branching inclusions follow the triangulation of each
        // face. Their bases share the motion of the glass below them.
        function inclusion(s,j,reverse,depth,w) {
          const l=j,r=(j+1)%8;
          const a=rings[s][l],b=rings[s][r],c=rings[s+1][r],d=rings[s+1][l];
          const lift=axes[s].face.clone().multiplyScalar(Math.cos((l+.5)*PI/4)).addScaledVector(axes[s].right,Math.sin((l+.5)*PI/4)).normalize();
          const mark=(u,v)=>{
            const p=(v>u)?blend(blend(a,d,(v-u)/(1-u)),c,u):blend(blend(a,b,(u-v)/(1-v)),c,v);
            p.p.addScaledVector(lift,.00093);
            return p;
          };
          const at=(x,y)=>mark(reverse?1-x:x,y);
          const p=at(.106,.126),knee=at(.413,.349),fork=at(.443,.4);
          const ember=C(0xeb3741),tip=C(0xb61e40),straw=C(0xff7d47);
          veins.quad(p,at(.106+w,.126),at(.417+w*.676,.353),knee,straw,straw,ember,ember);
          veins.tri(knee,at(.417+w*.676,.353),at(.376,.654),ember,ember,tip);
          veins.tri(knee,fork,at(depth,.612),ember,ember,tip);
        }
        const step=twist>0?6:4;
        inclusion(step,0,false,.897,.096);
        inclusion(step+3,0,false,.799,.076);
        inclusion(step+1,4,false,.819,.092);
        inclusion(4,7,true,.829,.089);
      }else if(leaf)ridge(0,0,steps-1,.154,'sap');
    }
    return {at:t=>curve.getPointAt(t),axes,
      node:t=>({p:curve.getPointAt(t),axis:curve.getTangentAt(t),w:strength(t),r:width*size(t)})};
  }

  function hook(node,direction,len,bend=.31,hot=false){
    const out=normalTo(node.axis,direction);
    const p=node.p.clone().addScaledVector(out,node.r*.504);
    const tip=p.clone().addScaledVector(out,len).addScaledVector(node.axis,len*(bend+.269));
    const knee=p.clone().addScaledVector(out,len*.631).addScaledVector(node.axis,len*.135);
    const pole=out.clone().cross(node.axis).normalize();
    if(pole.z<0)pole.negate();
    lance([p,knee,tip],len*rnd(.221,.287),pole,{type:'thorn',depth:.62,steps:5,w0:node.w,w1:Math.min(1,node.w+.329),hot,twist:rnd(-.17,.17)});
  }
  // Colored buds, each held by three recurved black sepals.
  function kernel(node,dir,length){
    const axis=dir.clone().normalize();
    const side=axis.clone().cross(Math.abs(axis.y)<.93?up:V(0,0,1)).normalize();
    const front=side.clone().cross(axis).normalize();
    const p=node.p.clone().addScaledVector(axis,node.r*.47);
    const tip=p.clone().addScaledVector(axis,length);
    const m=mix(p,tip,.521).addScaledVector(up,length*.046);
    const w=node.w;
    lance([p,m,tip],length*.318,front,{type:'bud',w0:w,w1:Math.min(1,w+.231),depth:.95,steps:6,twist:.95,shine:false});
    for(let j=0;j<3;j++){
      const dir=side.clone().applyAxisAngle(axis,TAU*j/3+.353);
      const a=mix(p,tip,.298).addScaledVector(dir,length*.271);
      const b=mix(p,tip,rnd(.641,.936)).addScaledVector(dir,length*.348).addScaledVector(up,length*.026);
      lance([p,a,b],length*.197,dir,{type:'leaf',w0:w,w1:Math.min(1,w+.26),depth:.551,twist:.32,steps:5,shine:false});
    }
  }
  function branch(coords,width,pole,tags,twist,w1=.85){
    const points=coords.map(p=>V(...p));
    const stem=lance(points,width,pole,{twist,w1,steps:13});
    for(const [t,x,y,z,len,bend,hot] of tags)hook(stem.node(t),V(x,y,z),len,bend,hot);
    return stem;
  }
  // The old center cane grows left first, then turns up over the colony.
  const leader=branch([[0,0,-.04],[.035,.218,-.065],[-.052,.539,-.064],[-.063,.852,-.121],[.037,1.186,-.074],[.248,1.424,-.005]],.153,V(.09,.08,1),[
    [.292,1,0,.31,.218,.608],[.423,-1,0,-.04,.181,.29],[.547,.82,.09,.481,.215,.56,true],[.689,-1,0,.18,.153,.55],[.794,.71,0,.629,.112,.647]
  ],.532,1);
  const west=branch([[-.059,0,.047],[-.149,.193,.08],[-.361,.433,.076],[-.477,.648,.02],[-.486,.864,.008],[-.382,1.089,.021]],.122,V(-.341,.056,1),[
    [.307,-1,0,.081,.204,.355],[.428,.58,0,.762,.136,.754],[.547,-1,0,.143,.188,.483,true],[.701,1,0,.238,.147,.311],[.832,-1,0,-.23,.106,.341]
  ],-.316,.914);
  const east=branch([[.081,.0,.016],[.174,.156,.013],[.364,.322,.062],[.608,.529,.05],[.704,.744,.003],[.684,.903,.024]],.127,V(.054,.0,1),[
    [.311,-.78,.3,.36,.211,.27],[.443,1,0,.17,.182,.391],[.59,-.812,0,.276,.171,.577],[.766,1,.214,.05,.141,.3]
  ],-.22);
  const rear=branch([[.044,0,-.142],[.073,.209,-.256],[.211,.515,-.399],[.279,.756,-.393],[.25,.98,-.374],[.177,1.154,-.297]],.107,V(.27,.03,1),[
    [.373,-.68,0,-.896,.229,.128],[.486,.934,.132,-.221,.179,.45],[.57,-.898,0,.316,.146,.61],[.769,.93,0,.14,.129,.54]
  ],-.358,.692);
  const sweep=branch([[-.11,0,-.066],[-.309,.153,-.166],[-.571,.274,-.219],[-.792,.46,-.199],[-.869,.647,-.168]],.091,V(-.1,0,1),[
    [.291,0,0,-1,.179,.51],[.559,.3,1,.21,.188,.394],[.779,-.953,.23,.13,.132,.258]
  ],.476,.834);
  const near=branch([[.036,0,.078],[.054,.137,.234],[.162,.274,.371],[.21,.45,.453],[.161,.697,.447]],.094,V(.31,.14,1),[
    [.364,-1,0,.22,.154,.025],[.547,1,.03,.43,.158,.23],[.77,-1,0,.287,.114,.561,true]
  ],.474,.926);
  const arch=branch([[.108,0,-.108],[.31,.149,-.212],[.57,.238,-.329],[.727,.419,-.402],[.747,.597,-.472]],.092,V(.42,.13,1),[
    [.364,-.1,0,-1,.15,.312],[.503,.031,1,.352,.163,.228],[.711,1,0,.25,.112,.511]
  ],-.102,.85);
  kernel(leader.node(.626),V(-.301,.563,.842),.175);
  kernel(west.node(.474),V(-.815,.516,.79),.143);
  kernel(east.node(.583),V(.812,.222,.804),.141);
  kernel(sweep.node(.642),V(-.592,.483,-.784),.104);
  kernel(near.node(.433),V(-.212,.246,.851),.127);
  kernel(rear.node(.644),V(-.279,.385,-.896),.132);
  // Serrated, overlapping lance leaves at the rootstock. Their bases grow
  // from the same offsets as the canes so there is no pedestal or pot.
  for(let i=0;i<16;i++){
    const a=i*TAU/16+rnd(-.12,.12);
    const dir=V(Math.sin(a),0,Math.cos(a)),side=up.clone().cross(dir);
    const largo=i%3===0;
    const len=largo?rnd(.471,.592):rnd(.321,.453);
    const h=i%2===0?rnd(.129,.24):rnd(.282,.441);
    const bend=rnd(-.292,.284);
    const start=dir.clone().multiplyScalar(.075);
    const mid=dir.clone().multiplyScalar(len*.641).addScaledVector(up,h*.359).addScaledVector(side,bend*len);
    const tip=dir.clone().multiplyScalar(len).addScaledVector(up,h).addScaledVector(side,bend*len*.196);
    const plant=lance([start,mid,tip],largo?.118:.087,up,{type:'leaf',steps:8,depth:.339,w0:0,w1:rnd(.712,1),twist:rnd(-.452,.626),hot:i%5===0});
    if(largo)for(const f of [-1,1]){
      const node=plant.node(f>0?.45:.54);
      node.p.addScaledVector(side,f*.022);
      hook(node,side.clone().multiplyScalar(f).addScaledVector(up,.2),.079,.497);
    }
  }
  for(const part of [obsidian,edge,veins,seedcoat])part.bake();
  return root;
}
