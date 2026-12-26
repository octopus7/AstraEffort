import * as THREE from 'three';

export const view = [.39,.726,1];
const TAU=Math.PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=x=>new THREE.Color(x);

// One half of a lamina, read around the junction of its veins.
// Distinct blade profiles keep an irregular outline even at street scale.
const maple={
  half:[[180,.344],[155,.341],[138,.329],[128,.467],[117,.405],[112,.438],
    [98,.274],[91,.319],[84,.297],[78,.499],[71,.583],[64,.463],[49,.558],
    [47,.41],[39,.272],[34,.327],[22,.466],[14,.427],[0,.654]],
  veins:[180,128,71,0],width:1
};
const plane={
  half:[[180,.378],[152,.398],[135,.45],[126,.46],[104,.367],[98,.402],
    [84,.282],[79,.402],[65,.59],[54,.441],[41,.493],[34,.318],
    [29,.342],[19,.404],[0,.624]],
  veins:[180,126,65,0],width:1.03
};
const lime={
  half:[[180,.372],[162,.425],[139,.458],[119,.441],[108,.448],[99,.401],
    [81,.415],[71,.398],[62,.418],[42,.425],[24,.462],[0,.627]],
  veins:[180,119,62,0],width:.875
};
const fan={
  half:[[180,.218],[121,.123],[97,.153],[73,.26],[56,.53],[45,.699],
    [37,.744],[31,.738],[29,.765],[17,.785],[11,.759],[6,.778],[0,.573]],
  veins:[180,45,29,11],width:1.08
};

export function createProp(){
  const root=new THREE.Group();
  root.name='Autumn street sweepings';
  let seed=50501;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const choose=a=>a[Math.floor(a.length*rand())];
  const batch=name=>({name,p:[],c:[],i:[]});
  const pile=batch('Copper beech and umber | lower leaf litter');
  const gold=batch('Ocher and saffron | curled lime and fan leaves');
  const red=batch('Burnt scarlet and persimmon | palmate leaves');
  const ribs=batch('Amber veins and aged petioles');
  function point(b,p,c){
    b.p.push(p.x,p.y,p.z);
    b.c.push(c.r,c.g,c.b);
    return b.p.length/3-1;
  }
  function finish(b){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setIndex(b.i);
    g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:.89,side:THREE.DoubleSide}));
    m.name=b.name;root.add(m);
  }
  // A windrow swept higher at its left shoulder, feathering out at the ends.
  function drift(x,z){
    const u=(x+.069)/.639, v=(z+.028*Math.cos(x*8))/.47;
    const r2=u*u+v*v+.064*Math.sin(7*x-4*z);
    return .317*Math.pow(Math.max(0,1-r2),1.25)+.064*Math.max(0,1-((x-.304)**2+z*z)/.115);
  }
  const ochres=[0xe1941a,0xcc7015,0xd88911,0xe1a51c,0xc28f15,0xdd8a22,0xe1ad30,0xa48124,0xb9a22c];
  const russets=[0x9b3014,0xab3819,0xbf3316,0xcf5618,0xdc5916,0xae2417,0xc04a12,0x9b3323,0xc74714];
  const dry=[0x6c3120,0x983e19,0x844322,0xa7551c,0x815126,0x904121,0xb3641f];
  function leaf(x,z,layer,L,angle,species,explicit,ground=false,hero=false){
    const rich=layer>.8||ground||hero;
    const copper=species===maple||species===plane;
    const b=layer<.43&&!ground?pile:copper?red:gold;
    const chroma=explicit??choose(b===pile?dry:copper?russets:ochres);
    const tint=C(chroma).multiplyScalar((.50+.37*rand())*(.48+.52*layer));
    const vein=tint.clone().lerp(C(0xf1ab4b),.27+.16*rand());
    const veinDark=tint.clone().lerp(C(0x763413),.26);
    const long=V(Math.cos(angle),0,Math.sin(angle));
    const side=V(-Math.sin(angle),0,Math.cos(angle));
    const fold=(.14+rand()*.44)*(rand()>.72?-1:1);
    const sweep=(rand()-.5)*.18;
    const roll=(rand()-.5)*(ground ? .21 : .85);
    const slope=(rand()-.5)*(ground ? .21 : .39);
    const curl=(rand()-.28)*(ground ? .51 : 1.04);
    const irregular=(rand()-.5)*.61;
    const phase=TAU*rand();
    const h0=drift(x,z);
    const elevate=ground?0:(.004+layer*(h0+.023))+L*(rand()-.5)*.098;
    function warp(u,v){
      const w=u*species.width;
      const ax=L*(v+sweep*u*u);
      const cross=L*(w-.32*w*w*w+irregular*w*v*.43);
      const q=V(x,0,z).addScaledVector(long,ax).addScaledVector(side,cross);
      const flex=fold*Math.abs(w)+curl*v*v+roll*w+slope*v+irregular*v*w+
        .048*Math.sin(10*w+3*v+phase)*(Math.abs(w)+Math.abs(v));
      q.y=elevate+L*flex+(ground?0:.77*layer*(drift(q.x,q.z)-h0));
      return q;
    }
    const outline=species.half.concat(species.half.slice(1,-1).reverse().map(([a,r])=>[-a,r]));
    const origin=warp(0,0);
    const verts=outline.map(([deg,r],j)=>{
      const a=deg*Math.PI/180,dist=r*(.953+.09*rand())*(1+irregular*Math.sin(a)*.19);
      const u=Math.sin(a)*dist,v=Math.cos(a)*dist;
      const p=warp(u,v);
      p.y+=L*.035*Math.sin(3*a+phase);
      const m=rich?warp(u*.61,v*.61):null;
      return {p,m,deg:Math.abs(deg),u,v};
    });
    const base=species.half[0][1],len=base+(species===fan ? .43 : .25)+rand()*.091;
    const stem0=verts[0].p;
    const stem1=warp(.054*Math.sin(phase),-(base+len)*.5);
    const stem2=warp(.113*Math.sin(phase),-len);
    if(!ground){
      stem1.y=stem0.y*.66+stem1.y*.34;
      stem2.y=stem1.y*.75+stem0.y*.25+L*slope*.34;
    }
    const minY=Math.min(origin.y,stem1.y,stem2.y,...verts.map(e=>Math.min(e.p.y,e.m?.y??Infinity)));
    const shift=ground?-minY:Math.max(0,-minY);
    origin.y+=shift;stem1.y+=shift;stem2.y+=shift;
    for(const v of verts){
      v.p.y+=shift;
      if(v.m)v.m.y+=shift;
    }
    const mid=point(b,origin,tint.clone().multiplyScalar(.88));
    const inside=[],outside=[];
    for(let i=0;i<verts.length;i++){
      const {p,m,u,v}=verts[i];
      const edge=tint.clone().multiplyScalar(.88+.24*v+u*.34+.174*Math.sin(i+phase));
      if(rand()<.23)edge.lerp(C(0x663116),.29+rand()*.32);
      outside.push(point(b,p,edge));
      if(rich)inside.push(point(b,m,tint.clone().multiplyScalar(1.13+.32*v+.15*u)));
    }
    for(let i=0;i<verts.length;i++){
      const j=(i+1)%verts.length;
      if(rich)b.i.push(mid,inside[i],inside[j],inside[i],outside[i],outside[j],inside[i],outside[j],inside[j]);
      else b.i.push(mid,outside[i],outside[j]);
    }

    // Tapered raised veins follow the folds rather than crossing the air.
    function stripe(path,width,surface){
      let last;
      for(let i=0;i<path.length;i++){
        const p=path[i],t=i/(path.length-1);
        const tangent=(path[i+1]||p).clone().sub(path[i-1]||p).normalize();
        const w=V(-tangent.z,0,tangent.x).normalize().multiplyScalar(width*(1-.91*t));
        const q=p.clone();q.y+=surface ? .00044 : .00027;
        const c=surface?vein.clone().lerp(tint,t*.5):veinDark.clone().lerp(C(0x6e3514),t);
        const left=point(ribs,q.clone().sub(w),c),right=point(ribs,q.clone().add(w),c);
        if(last)ribs.i.push(last[0],last[1],left,last[1],right,left);
        last=[left,right];
      }
    }
    if(rich){
      for(const {p,m,deg} of verts){
        if(!species.veins.includes(deg))continue;
        const width=L*(deg===0||deg===180 ? .012 : .007);
        stripe([origin,m,p.clone().lerp(m,.21)],width,true);
      }
    }
    stripe([stem0,stem1,stem2],L*(rich ? .013 : .009),false);
  }

  // Several overlapping courses of actual leaves, including the underside.
  for(const [layer,count,rx,rz] of [[.065,91,.611,.426],[.36,78,.584,.419],[.65,83,.561,.396],[.882,72,.546,.404],[.985,36,.474,.327]]){
    const angle0=TAU*rand();
    for(let i=0;i<count;i++){
      const a=angle0+i*2.399963;
      const r=Math.sqrt((i+rand())/count);
      const x=rx*r*Math.cos(a)-.024+(rand()-.5)*.058;
      const z=rz*r*Math.sin(a)+(rand()-.5)*.043;
      const hot=.43+.17*Math.sin(x*9-z*8)+.13*Math.cos(z*13);
      const species=rand()<hot?choose([maple,maple,plane]):choose([lime,lime,fan]);
      const len=(.141+.087*rand())*(species===fan ? .85 : 1);
      leaf(x,z,layer,len,TAU*rand(),species);
    }
  }
  // Tumbled leaves just breaking away from the heap, settled on the ground.
  [
    [-.692,-.012,.196,-1.22,maple,0xb4391d],[-.605,.241,.177,.24,plane,0xb64419],
    [-.451,.343,.16,-2.42,fan,0xe8aa1b],[-.375,.43,.193,2.31,lime,0xc75d18],
    [-.039,.489,.211,.98,maple,0xb93b1d],[.113,.434,.148,2.57,fan,0xd9990b],
    [.357,.42,.196,.99,plane,0xdf841b],[.457,.35,.179,-.35,maple,0xc54014],
    [.649,.232,.173,1.52,lime,0xd7970b],[.695,.184,.132,-.76,fan,0xd18412],
    [.736,-.031,.174,.09,maple,0xa12e1d],[.568,-.205,.172,-.39,plane,0xe19718],
    [.457,-.335,.192,.78,maple,0xb84413],[.131,-.454,.166,.64,fan,0xdd9417],
    [-.213,-.458,.199,1.77,plane,0xa74412],[-.417,-.342,.146,.44,lime,0xcb931b],
    [-.634,-.217,.173,2.9,maple,0xcc6717]
  ].forEach(([x,z,L,a,s,c])=>leaf(x,z,.91,L,a,s,c,true));
  // Broader, recently fallen specimens make a readable crown of scarlet.
  [
    [-.296,.016,.21,-1.89,plane,0xcb5718],
    [-.13,.13,.244,.827,maple,0xb32013],
    [.062,.078,.214,-.51,fan,0xefaa16],
    [.17,.23,.206,.95,maple,0xb83315],
    [.31,-.022,.209,-.994,plane,0xd48813],
    [-.03,-.125,.187,-2.24,lime,0xa2a12d],
    [-.388,.231,.175,1.5,fan,0xe89e0b],
    [-.448,-.066,.193,-1.68,maple,0xc22b11]
  ].forEach(([x,z,L,a,s,c])=>leaf(x,z,1.065,L,a,s,c,false,true));
  [pile,gold,red,ribs].forEach(finish);
  return root;
}
