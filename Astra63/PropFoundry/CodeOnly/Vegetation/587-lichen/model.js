import * as THREE from 'three';

// 지의류 군락. A patch of foliose thalli intergrown with a group of pixie cups.
// 1 model unit = 1 m. Seat the underside on soil, bark or stone at y=0.
export const view = [.36,.91,1];

export function createProp() {
  const colony = new THREE.Group();
  colony.name='지의류 군락';
  const {PI,sin,cos,abs,pow}=Math, TAU=2*PI;
  const C=x=>new THREE.Color(x), V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mix=(a,b,t)=>C(a).lerp(C(b),Math.min(1,Math.max(0,t)));
  let seed=0x587acc;
  const rand=(lo=0,hi=1)=>lo+((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*(hi-lo);
  function polar(o,a,r,h) { return V(o.x+cos(a)*r,o.y+h,o.z+sin(a)*r); }

  const groups=[];
  function batch(name,roughness) {
    const m={name,roughness,p:[],c:[],uv:[],wind:[],idx:[]};
    groups.push(m);return m;
  }
  const body=batch('Lichen • fluted sage thallus',.83);
  const scales=batch('Lichen • chalky pixie cups',.89);
  const fruit=batch('Lichen • cinnabar apothecia',.61);
  // Emit one strip at a time, consolidating poles and the seam of each closed ring.
  function grid(m,w,h,fn,loop=false){
    let prev;
    for(let j=0;j<=h;j++){
      const row=[];
      for(let i=0;i<=w;i++){
        if(loop&&i===w)row.push(row[0]);
        else {
          const [p,c,weight]=fn(i/w,j/h,i,j), k=row[0]*3;
          if(i&&abs(p.x-m.p[k])+abs(p.y-m.p[k+1])+abs(p.z-m.p[k+2])<1e-11)row.push(row[0]);
          else{
            row.push(m.wind.length);m.p.push(p.x,p.y,p.z);
            m.c.push(c.r,c.g,c.b);m.uv.push(i/w,j/h);
            m.wind.push(Math.max(0,Math.min(1,weight)));
          }
        }
        if(i&&j){
          if(prev[i-1]!==prev[i])m.idx.push(prev[i-1],prev[i],row[i]);
          if(row[i-1]!==row[i])m.idx.push(prev[i-1],row[i],row[i-1]);
        }
      }
      prev=row;
    }
  }

  const palette=[
    [0x173832,0x367664,0x7fa68a,0xb0ca77],
    [0x263d27,0x487755,0x8ea66a,0xd7c96c],
    [0x123733,0x356f70,0x578d80,0xa0c785]
  ];
  // An expanding ribbon splits into rounded terminal lobules. Scallops, clefts
  // and alternating ridges continue back from the rim towards each attachment.
  function lobe(o,r,a,angle,layer,pal){
    const bend=rand(-.18,.18), phase=rand(0,TAU), asym=rand(-.08,.08);
    const roll=rand(.023,.081)+.026*layer;
    const n=rand()>.75?3:2, w=n*4+(layer===0?2:0), h=4, depth=r*.022;
    const pale=rand(.69,1.06), start=.095+layer*.055;
    const rad=r*rand(.83,1.14);
    function sample(u,t,i,j){
      const s=u*2-1, flute=n*u*TAU;
      const groove=.5+.5*cos(flute);
      const fork=groove*(.084+.05*sin(phase+flute*.32));
      const offset=t*t*(.049*sin(s*3.4+phase)-.18*pow(s,4))-pow(t,4)*fork;
      const length=start+t*(1-start)+offset;
      const dir=a+bend*t+angle*s*(1.09-.18*t+.09*sin(t*PI));
      const rise=roll*t*t+.09*t*sin(t*PI)+.027*cos(phase+5*t)
           + t*(asym*s+s*s*.036+.028*sin(flute+phase*.32)+.018*groove)
           -.08*pow(t,6)*sin(phase+u*5);
      const p=polar(o,dir,rad*length,rad*rise);
      p.y=Math.max(depth+.00035,p.y);
      const hue=.4+.23*t+.16*sin(phase+u*5+t*2.4)-.24*groove;
      let c=mix(pal[1],pal[2],hue);
      if(j<2)c.lerp(C(pal[0]),.67-.3*j);
      c.multiplyScalar(pale*(.82+.19*t+.05*layer));
      if(j===h||i===0||i===w)c.lerp(C(pal[3]),j===h?.67:.21);
      return [p,c,.012+t*t*(.17+.06*layer)];
    }
    const strips=[];
    for(let j=0;j<=h;j++){
      const strip=[];for(let i=0;i<=w;i++)strip.push(sample(i/w,j/h,i,j));strips.push(strip);
    }
    grid(body,w,h,(_,__,i,j)=>strips[j][i]);
    // Rolled light lip with a narrow, shaded lower cortex.
    const border=[];
    for(let j=0;j<h;j++)border.push(strips[j][0]);
    border.push(...strips[h]);
    for(let j=h-1;j>=0;j--)border.push(strips[j][w]);
    grid(body,border.length-1,1,(u,t,i)=>{
      const [p,c,k]=border[i],q=p.clone();
      if(t){ q.y-=depth; q.lerp(o,.019); }
      return [q,t?mix(pal[0],pal[1],.43):c,k];
    });
  }

  // Pressed-in, irregular lower cortex, rooted continuously in the support.
  function mat(o,r,pal,phase){
    const profile=[[0,0],[.31,0],[.54,.034],[.63,.085],[.42,.164],[.27,.27],[0,.34]];
    grid(body,20,profile.length-1,(u,t,i,j)=>{
      const a=u*TAU,q=1+.1*sin(4*a+phase)+.08*cos(7*a);
      const [d,y]=profile[j];
      const p=polar(o,a,r*d*q,r*y*(1+.135*sin(a*6)));
      return [p,mix(pal[0],pal[1],t*.58),y===0?0:.025*t];
    },true);
  }

  function colonyHead(x,z,r,paletteIndex,layers) {
    const o=V(x,0,z),pal=palette[paletteIndex];
    mat(o,r,pal,rand(0,TAU));
    for(let l=0;l<layers.length;l++){
      const n=layers[l], a=rand(0,TAU);
      for(let i=0;i<n;i++){
        const theta=a+TAU*(i+rand(-.08,.08))/n;
        lobe(V(x,r*(.085+.092*l),z),r*(1-.267*l),theta,PI/n*rand(1.065,1.193),l,pal);
      }
    }
    return o;
  }
  const main=colonyHead(-.036,.009,.063,0,[11,8,5]);
  const back=colonyHead(.036,-.024,.054,1,[9,7,5]);
  const front=colonyHead(.041,.033,.042,2,[8,6,4]);
  const small=colonyHead(-.064,-.041,.029,1,[6,4]);

  // Copper-coloured discs sit directly on the central, older tissue.
  function disc(o,r,angle,tilt){
    const rim=rand(0,TAU), warm=rand(.25,.83);
    const d=mix(0x983b1a,0xcd5718,warm),light=mix(0xe16c18,0xffae25,warm);
    const cross=[
      [.51,-1.18,0x496244],[.82,-.27,0xbc8939],[1,.13,0xe19831],
      [.94,.32,0xffce57],[.77,.29,light],[.70,.085,d],[0,.029,0x903612]
    ];
    grid(fruit,r>.0054?11:8,cross.length-1,(u,v,i,j)=>{
      const a=u*TAU,[width,depth,color]=cross[j];
      const radius=r*width*(1+.059*cos(3*a+rim)+.047*sin(5*a));
      const y=depth*r+radius*(sin(a+angle)*tilt+.084*cos(4*a+rim));
      const c=C(color).multiplyScalar(.92+.11*cos(2*a+rim));
      const p=polar(o,a,radius,y);
      if(j===0)p.y=o.y*.59;
      return [p,c,.095+.031*v];
    },true);
  }
  function discs(o,r,layout){
    for(const [x,z,size,y] of layout){
      disc(V(o.x+x*r,r*(y-.035),o.z+z*r),r*size,rand(0,TAU),rand(.04,.29));
    }
  }
  discs(main,.063,[
    [-.23,-.13,.137,.453],[.055,-.128,.112,.416],[-.057,.108,.161,.454],
    [-.357,.103,.084,.383],[.21,.053,.068,.424],[.191,.25,.093,.385],
    [-.11,.347,.058,.391],[-.501,-.029,.057,.359]
  ]);
  discs(front,.042,[
    [-.18,.078,.147,.42],[.104,.005,.13,.43],[.115,.258,.082,.402],
    [-.13,-.191,.087,.40],[.032,-.268,.052,.38]
  ]);
  discs(small,.029,[[.08,-.07,.125,.371],[-.18,.061,.128,.348]]);
  discs(back,.054,[[.25,.293,.129,.396],[.451,.176,.085,.374],[-.1,.331,.077,.417]]);

  // Cladonia podetia widen from powdery stalks into deep hollow trumpets.
  // Several bear bead-like fertile margins. One smaller cup sprouts from a rim.
  function bead(o,r,weight){
    const profile=[[0,-.78],[.84,-.46],[1,.28],[.61,.81],[0,.9]];
    grid(fruit,6,4,(u,t,i,j)=>{
      const [w,y]=profile[j],a=u*TAU;
      return [polar(o,a,r*w*(1+.1*sin(3*a)),r*y),mix(0x8d1d1c,0xf94f27,t),weight];
    },true);
  }
  function cup(start,dx,dz,height,r,nodes,weight=0){
    const phase=rand(0,TAU),pale=rand(.86,1.12);
    const profile=[
      [.34,0,0x254839],[.29,.36,0x488460],[.25,.59,0x61966c],
      [.37,.72,0x74aa7c],[.64,.83,0x8dbc7c],[.95,.93,0xbbd482],
      [1,1,0xe1e79c],[.84,.984,0xb6d278],[.61,.91,0x669450],
      [.36,.829,0x386f4e],[0,.807,0x365c43]
    ];
    const topWeight=Math.min(1,weight+height/.059);
    const stemFactor=1.12*(1-weight);
    function point(u,j){
      const [w,t]=profile[j],a=u*TAU;
      const rad=w*r*(1+.096*sin(3*a+phase)+.053*cos(a*5));
      const x=start.x+t*dx-r*stemFactor*sin(t*PI)*.45;
      const z=start.z+t*dz+r*.24*sin(t*PI);
      const lift=rad*(.21*cos(a+phase)+.104*sin(4*a+.54)+.047*sin(7*a));
      return polar(V(x,start.y+t*height,z),a,rad,lift);
    }
    grid(scales,12,profile.length-1,(u,t,i,j)=>{
      const [,y,c]=profile[j];
      return [point(u,j),C(c).multiplyScalar(pale*(.93+.12*cos(u*TAU*4+phase))),weight+(topWeight-weight)*y*y];
    },true);
    for(const p of nodes)bead(point(p/12,6),r*rand(.122,.226),topWeight);
    return {lip:point(.58,6),weight:topWeight};
  }
  const fork=cup(V(.021,.002,-.048),-.012,-.002,.053,.012,[1,6,7,8,10]);
  cup(fork.lip,-.003,.001,.012,.005,[4,6,7],fork.weight);
  cup(V(.036,.002,-.039),.01,-.001,.047,.009,[2,4,7,8]);
  cup(V(.061,.002,-.024),.019,.004,.041,.009,[4,8]);
  cup(V(.042,.002,-.025),.006,.007,.035,.0076,[]);
  cup(V(.024,.002,-.017),-.001,.006,.039,.01,[2,3,9,10]);
  cup(V(.009,.001,-.032),-.016,.008,.032,.007,[1]);
  cup(V(-.041,.001,-.03),-.012,-.001,.034,.0065,[4,5,7]);
  cup(V(-.061,.001,-.028),-.009,-.003,.027,.006,[8,9]);
  cup(V(-.032,.001,-.033),-.004,-.013,.028,.0055,[]);

  for(const d of groups) {
    const g=new THREE.BufferGeometry();
    for(const [key,a,n] of [['position',d.p,3],['color',d.c,3],['uv',d.uv,2],['windWeight',d.wind,1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
    }
    g.setIndex(d.idx);g.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:d.name,vertexColors:true,roughness:d.roughness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,material);mesh.name=d.name;colony.add(mesh);
  }
  return colony;
}
