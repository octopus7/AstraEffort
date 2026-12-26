import * as THREE from 'three';
import { paintChart } from './atlas.js';

export const view = [0.34, 0.43, 1];
const pi = Math.PI, tau = pi*2, {sin,cos,pow,exp,abs} = Math;
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const B=.288, H=.216, turns=3.23;
const rollRadius = s=>s<0?.052:.045;
const angle = s=>s<0?.041:.036;
const clamp = t=>Math.min(1,Math.max(0,t));
const square = a=>a*a;

function finish(name,color,roughness,metalness=0,extra={}) {
  const mat = new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
  mat.name=name;
  return mat;
}
function mount(parent,geometry,material,name) {
  const obj = new THREE.Mesh(geometry,material);
  obj.name=name;
  parent.add(obj);
  return obj;
}
function part(parent,name,x=0,y=0,z=0) {
  const group=new THREE.Group();
  group.name=name;
  group.position.set(x,y,z);
  parent.add(group);
  return group;
}
function surface(positions,uv,colors,indices) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if (colors) geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function quad(index,a,b,c,d,reverse=false) {
  if(reverse) index.push(a,c,b, a,d,c);
  else index.push(a,b,c, a,c,d);
}
function pipe(parent,pts,radius,material,name,steps=24,radial=7,closed=false) {
  const path = new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed);
  return mount(parent,new THREE.TubeGeometry(path,steps,radius,radial,closed),material,name);
}
function gem(parent,name,material,x,y,z,rx,ry,rz,segments=12) {
  const obj=mount(parent,new THREE.SphereGeometry(1,segments,7),material,name);
  obj.position.set(x,y,z);
  obj.scale.set(rx,ry,rz);
  return obj;
}
function flatRelief(parent,outline,material,name,z,height=.0018,bevel=.00065) {
  const shape = new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
  const geom = new THREE.ExtrudeGeometry(shape,{steps:1,depth:height,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
  const obj=mount(parent,geom,material,name);
  obj.position.z=z;
  return obj;
}

// The body is one continuous double-faced sheet. Its outer edges follow two
// Archimedean spirals, so the spiral lines in the cut ends are actual layers.
const tears=[
  [1,.156,.013,.013],[1,.207,.005,.005],[1,.38,.026,.014],[1,.395,.007,.006],
  [1,.675,.011,.008],[1,.794,.02,.016],[1,.825,.007,.006],
  [-1,.201,.009,.008],[-1,.245,.024,.016],[-1,.268,.009,.007],
  [-1,.481,.012,.007],[-1,.557,.021,.011],[-1,.855,.018,.016]
];
function edgeHeight(u,t,side,top,cut=true) {
  const q=top===1?0:2.1;
  const wave=sin(u*pi);
  let d=wave*(.006*sin(u*15+q)+.0036*cos(u*33+q+1)+.0015*sin(u*89+q)+.0007*cos(u*188-q));
  if(t===0 && cut) {
    for(const [e,c,height,w] of tears) if(e===top) d-=height*pow(clamp(1-abs((u-c)/w)),1.25);
  } else if(t!==0) {
    d=.0011*sin(t*1.2)*cos(4*t+side+q)+.00095*sin(2.7*t);
  }
  return (H+d)*top;
}
function openHeight(u,v) {
  const wave=square(sin(u*pi));
  const fold=.0031*exp(-square((u-.48-.038*(v-.5))/.028));
  return wave*(.0175+.01*cos(u*tau*1.2+.72)+.006*sin(u*17+v*2.9)
    +.003*sin(v*6.4+u*4)+fold
    +.021*pow(v,7)*(.6+.48*sin(u*24+.9))
    +.017*pow(1-v,7)*(.68+.46*cos(u*25)));
}
function makePaper(root) {
  const front=finish('Golden vellum • ink and verdigris wash',0xefdfcd,.85,0,{map:paintChart(),vertexColors:true});
  const reverse=finish('Rolled hide • umber stamped compass',0xe7d1b6,.86,0,{map:paintChart(true),vertexColors:true});
  const trim=finish('Exposed fibers • cut edge',0xe99b49,.93,0,{vertexColors:true,side:THREE.DoubleSide});
  const cols=[];
  const nTurn=106;
  for(let i=nTurn;i>0;i--) cols.push([0,tau*turns*i/nTurn,-1]);
  const samples=new Set();
  for(let i=0;i<=156;i++) samples.add(i/156);
  for(const [,c,,w] of tears) {
    samples.add(c); samples.add(c-w); samples.add(c+w);
  }
  for(const u of [...samples].sort((a,b)=>a-b)) cols.push([u,0,u<.5?-1:1]);
  for(let i=1;i<=nTurn;i++) cols.push([1,tau*turns*i/nTurn,1]);
  const rows=[0,.012,.027,.049,.08,.12,.17,.23,.295,.36,.43,.5,.57,.64,.705,.77,.83,.88,.92,.951,.973,.988,1];
  const n=rows.length;
  const paper=[];
  for(const face of [1,-1]) {
    const positions=[],uv=[],colors=[],indices=[];
    cols.forEach(([u,t,s],i)=>{
      const r0=rollRadius(s);
      const slope=(r0-.023)/(tau*turns);
      const radius=r0-slope*t;
      const length=(r0-.5*slope*t)*t;
      const alpha=(1-u)*angle(-1)+u*angle(1);
      const y0=edgeHeight(u,t,s,-1),y1=edgeHeight(u,t,s,1);
      const smooth0=edgeHeight(u,t,s,-1,false),smooth1=edgeHeight(u,t,s,1,false);
      const margin=face===1?200:700;
      const U=(margin+1600*(u+s*length/(2*B)))/(1600+2*margin);
      for(let j=0;j<n;j++) {
        const v=rows[j];
        const bottom=pow(1-v,12),top=pow(v,12);
        const y=(2*v-1)*H+(y0+H)*bottom+(y1-H)*top;
        const patternV=v+((y0-smooth0)*bottom+(y1-smooth1)*top)/(2*H);
        const dist=face*.00091;
        const over=s*(radius-dist)*sin(t);
        const x=(u*2-1)*B+over*cos(alpha)-y*sin(alpha);
        const z=t===0?openHeight(u,v)+dist:r0-(radius-dist)*cos(t);
        positions.push(x,y*cos(alpha)+over*sin(alpha),z);
        uv.push(U,patternV);
        // Residual pigment and bounced amber light between the curled layers.
        let ao=1;
        if(t===0) {
          const h=(s<0?u:1-u)*B*2;
          if(face===1) {
            ao=1-.65*exp(-square(h/(r0*1.28)));
            const rim=Math.hypot(x-.185,y+.127);
            ao*=1-.63*exp(-pow(rim/.078,7));
          }
          ao*=1-.04*sin(33*u+2*v)*cos(5*v+3*u);
        } else {
          const outer=clamp(1-(t-5.3)*.4);
          ao=face===1?.46:.55+.45*outer;
          ao*=1-.26*exp(-t*1.6);
          if(s===1) ao*=1-.46*exp(-square((y+.104)/.014));
        }
        const edge=pow(abs(v*2-1),21);
        ao*=1-edge*.14;
        colors.push(ao,ao*(.99-.15*edge),ao*(.94-.18*edge));
        if(i&&j) {
          const a=n*(i-1)+j-1;
          quad(indices,a,a+n,a+n+1,a+1,face===-1);
        }
      }
    });
    paper.push(positions);
    mount(root,surface(positions,uv,colors,indices),face===1?front:reverse,face===1?'Cartographer’s face':'Vellum verso');
  }
  const positions=[],colors=[],uv=[],indices=[];
  const rim=(ids)=>{
    ids.forEach((id,i)=>{
      const offset=positions.length/3;
      for(let j=0;j<2;j++) {
        positions.push(...paper[j].slice(id*3,id*3+3));
        const a=.78+.17*cos(id*153.25);
        colors.push(a,.89*a,.83*a);
        uv.push(i/(ids.length-1),j);
      }
      if(i) quad(indices,offset-2,offset-1,offset+1,offset);
    });
  };
  rim(cols.map((_,i)=>i*n)); rim(cols.map((_,i)=>i*n+n-1));
  rim(rows.map((_,i)=>i)); rim(rows.map((_,i)=>(cols.length-1)*n+i));
  mount(root,surface(positions,uv,colors,indices),trim,'Deckled spiral edges');
}

// Turn a succession of bevels about a spindle. The walnut's streaks meander
// longitudinally around the carvings instead of being rings of constant color.
function turn(parent,name,mat,profile,segments=28,flute=0) {
  const positions=[],uv=[],colors=[],indices=[];
  const len=profile.length;
  for(let i=0;i<=segments;i++) {
    const a=tau*i/segments;
    profile.forEach(([r,y,value=1],k)=>{
      const ridge=flute*pow(.5+.5*cos(10*a),2)*square(sin(k*pi/(len-1)));
      positions.push((ridge+r)*sin(a),y,(ridge+r)*cos(a));
      uv.push(i/segments,(y-profile[0][1])/(profile[len-1][1]-profile[0][1]));
      const grain=mat.metalness<.1?.8+.14*sin(9*a+68*y)+.12*cos(a*19+sin(120*y))+.12*sin(3*a+33*y):1;
      const shade=value*grain;
      colors.push(shade,shade*(.9+.1*grain),shade*(.8+.2*grain));
      const idx=len*i+k;
      if(k&&i) quad(indices,idx-len-1,idx-1,idx,idx-len);
    });
  }
  const geo=surface(positions,uv,colors,indices);
  // Match the shading at the UV seam.
  const normals=geo.getAttribute('normal');
  for(let i=0;i<len;i++) {
    const j=i+segments*len;
    const normal=new THREE.Vector3().fromBufferAttribute(normals,i)
      .add(new THREE.Vector3().fromBufferAttribute(normals,j)).normalize();
    normals.setXYZ(i,...normal); normals.setXYZ(j,...normal);
  }
  return mount(parent,geo,mat,name);
}
function rollers(root,m) {
  for(const side of [-1,1]) {
    const radius=rollRadius(side);
    const pivot=part(root,side===-1?'Western spindle':'Eastern spindle',B*side,0,radius);
    pivot.rotation.z=angle(side);
    turn(pivot,'Solid walnut core',m.walnut,[[.021,-H-.009,.47],[.021,H+.009,.47]],24);
    for(const end of [-1,1]) {
      const handle=part(pivot,end===1?'North finial':'South finial',0,H*end,0);
      if(end<0) handle.rotation.x=pi;
      turn(handle,'Spiral spindle • fluted heartwood',m.walnut,[
        [.020,-.003,.5],[.021,.003,.75],[.023,.005,.95],[.033,.009,.94],
        [.035,.011,1.43],[.0355,.014,1.27],[.034,.017,.7],[.026,.021,.5],
        [.024,.024,.75],[.026,.026,1.1],[.026,.029,1.32],[.023,.031,.67],
        [.019,.034,.65],[.018,.039,.95],[.0195,.044,1.16],[.024,.049,1.34],
        [.027,.054,1.23],[.027,.061,1],[.024,.065,.79],[.019,.069,.65],[.015,.072,.82]
      ],40,.00155);
      turn(handle,'Cast brass • base rim',m.brass,[
        [.0325,.0105,.52],[.0355,.011,.9],[.0365,.0125,1.3],[.0365,.015,1.15],[.0357,.0162,.8],[.033,.017,.56]
      ],32);
      turn(handle,'Gilt bead and fillet',m.brass,[
        [.0235,.023,.53],[.026,.0245,.82],[.0273,.026,1.1],[.027,.0278,1.2],[.025,.028,.9]
      ],26);
      turn(handle,'Crown cup',m.brass,[
        [.024,.060,.58],[.0275,.061,1.26],[.028,.063,1.1],[.0265,.065,.72],
        [.0255,.067,.75],[.021,.071,1.17],[.017,.072,1],[.015,.072,.47],
        [.0145,.074,.67],[.015,.075,1.27],[.014,.076,1],[.011,.076,.7],[.001,.074,.52]
      ],30);
      gem(handle,'Polished chrysocolla',m.turquoise,0,.075,0,.0125,.0075,.0125,14);
      for(let i=0;i<10;i++) {
        const angle=i*tau/10;
        const stud=gem(handle,'Tenon rosette',m.foil,.0278*sin(angle),.055,.0278*cos(angle),.0025,.0038,.0018,7);
        stud.rotation.y=angle;
      }
    }
  }
}

function sealRibbon(root,m,side) {
  const x0=.185,y0=-.127;
  const p=[],uv=[],col=[],index=[];
  const widths=[-1,-.87,-.73,-.64,-.4,0,.4,.64,.73,.87,1];
  const strips=24;
  const point=(u,t)=>{
    const long=side===1?.175:.145;
    const length=long-(1-abs(u))*.024*pow(t,6);
    const width=(.018+.005*t)*(1+.09*sin(t*8));
    const arc=side*(.014+.048*t)+.016*sin(6*t+side*.35)-.016*t;
    const x=x0+arc+width*u;
    const y=y0-length*t+.006*u*side;
    const base=openHeight(.5+(x+y*.038)/(2*B),clamp(.5+y/(2*H)));
    const free=clamp((t-.32)*3.6);
    const z=base+.0032+free*(.016+.008*sin(t*9+side*.6)+.011*t+.003*sin(u*3+t*6)+.004*cos(4.5*t)*u+.002*side);
    return [x,y,z];
  };
  for(let i=0;i<=strips;i++) for(let j=0;j<widths.length;j++) {
    const t=i/strips, u=widths[j], w=widths.length;
    p.push(...point(u,t)); uv.push(.5+.5*u,t);
    const f=(.83+.17*cos(4*t-u*2))*(abs(u)>.9?.62:1)*(.6+.4*clamp(t*2.6));
    col.push(f,f*.97,f*.88);
    const id=i*w+j;
    if(i&&j) quad(index,id-w-1,id-1,id,id-w);
  }
  mount(root,surface(p,uv,col,index),m.velvet,'Forked silk tail');
  for(const u of [-.75,.75]) {
    const path=Array.from({length:strips+1},(_,i)=>point(u,i/strips));
    pipe(root,path,.00095,m.thread,'Woven silk border',24,5);
  }
}

function seal(root,m) {
  for(const s of [-1,1]) sealRibbon(root,m,s);
  const position=part(root,'Royal wax • Auric diadem',.185,-.127,.0245);
  position.rotation.y=.154;
  position.rotation.z=-.11;
  // A hand-pressed raised lip around the sunken impression.
  const rings=[[.0001,-.008,0,.37],[.049,-.008,.13,.43],[.061,-.006,.79,.7],
    [.066,-.002,.96,.8],[.066,.003,1,.99],[.064,.008,1,1.13],[.059,.012,.87,1.18],
    [.054,.014,.46,1.07],[.0515,.013,.16,.81],[.049,.009,.06,.69],
    [.048,.007,0,.55],[.046,.0063,0,.79],[.041,.0065,0,1],[.001,.0065,0,1],[0,.0065,0,.94]];
  const points=[],uv=[],colors=[],indices=[],sides=78;
  for(let i=0;i<=sides;i++) {
    const a=tau*i/sides;
    const ripple=.0029*sin(7*a+.53)+.0023*cos(5*a+2.45)+.0018*sin(11*a)+.0014*cos(17*a+1.2);
    rings.forEach(([r,z,amount,val],k)=>{
      const rr=r+amount*ripple;
      points.push(rr*cos(a),rr*sin(a),z+.42*ripple*amount);
      uv.push(.5+rr*cos(a)*6,.5+rr*sin(a)*6);
      const f=val*(1+.12*sin(6*a)*amount);
      colors.push(f,f*.99,f);
      const j=i*rings.length+k;
      if(i&&k) quad(indices,j-rings.length-1,j-rings.length,j,j-1,true);
    });
  }
  const sealGeo=surface(points,uv,colors,indices);
  mount(position,sealGeo,m.wax,'Crimped lacquer');
  const circle=(r,z,n=48)=>Array.from({length:n},(_,i)=>[cos(tau*i/n)*r,sin(tau*i/n)*r,z]);
  pipe(position,circle(.044,.0071),.00165,m.foil,'Impressed gold leaf',54,7,true);
  pipe(position,circle(.0515,.0136),.00155,m.claret,'Embossed lip',52,7,true);
  const diadem=[[-.024,-.008],[-.032,.017],[-.014,.004],[0,.026],[.014,.004],[.032,.017],[.024,-.008],[.014,-.005],[0,-.008],[-.014,-.005]];
  flatRelief(position,diadem,m.foil,'The lost crown',.0071,.0024,.0011);
  flatRelief(position,[[-.023,-.013],[-.012,-.01],[0,-.013],[.012,-.01],[.023,-.013],
    [.02,-.019],[.009,-.017],[0,-.02],[-.009,-.017],[-.02,-.019]],m.foil,'Coronet band',.007,.0024,.001);
  flatRelief(position,[[0,.011],[-.005,.003],[0,-.0035],[.005,.003]],m.claret,'Ruby in the crown',.0103,.002,.0006);
  for(const s of [-1,1]) {
    const vine=[];
    for(let i=0;i<=7;i++) {
      const a=.13+1.06*i/7;
      vine.push([s*.036*cos(a),-.036*sin(a),.0076]);
      if(i%2===1) {
        const [x,y]=vine[i];
        const bead=gem(position,'Laurel leaf',m.foil,x,y,.0082,.0023,.004,.0015,8);
        bead.rotation.z=-s*(a+.28);
      }
    }
    pipe(position,vine,.001,m.foil,'Laurel',12,6);
  }
  for(const [x,y] of [[-.032,.022],[.032,.022],[0,.032],[0,-.031]]) {
    gem(position,'Fire gilding',m.foil,x,y,.0083,.003,.003,.0019,8);
  }
}

// Two braided loops tie the right scroll to the seal.
function lacing(root,m) {
  const a=angle(1),r=rollRadius(1)+.0024;
  const clasp=part(root,'Reinforced tie point',.221,-.116,.0017);
  clasp.rotation.y=pi+.139;
  clasp.rotation.z=-.08;
  const plate=[[-.014,.017],[-.007,.022],[0,.029],[.007,.022],[.014,.017],
    [.017,0],[.014,-.017],[.007,-.022],[0,-.029],[-.007,-.022],[-.014,-.017],[-.017,0]];
  flatRelief(clasp,plate,m.umber,'Leather reinforcement',0,.002,.0011);
  flatRelief(clasp,plate.map(([x,y])=>[.84*x,.87*y]),m.foil,'Brass lacing plate',.002,.001,.0007);
  gem(clasp,'Eyelet recess',m.umber,0,0,.003,.011,.014,.0018);
  for(const end of [-1,1]) gem(clasp,'Eyelet rivet',m.claret,0,end*.019,.004,.0027,.0027,.0016,8);
  const point=(t,k)=>{
    const y=-.104+k*.0055+.005*sin(t+.25);
    const h=r*sin(t);
    return [B+h*cos(a)-y*sin(a),y*cos(a)+h*sin(a),rollRadius(1)-r*cos(t)];
  };
  for(const k of [-1,1]) {
    const path=[[.221,-.116+k*.004,-.003],[.235,-.114+k*.0045,-.0086],[.259,-.109+k*.005,-.0067]];
    for(let i=0;i<24;i++) path.push(point(-.15+i*(1.5*pi+.15)/23,k));
    path.push([.244,-.104+.004*k,.019],[.237,-.110+.003*k,.0095],[.219,-.118+.003*k,.01]);
    pipe(root,path,.0038,m.umber,'Twined silk cord',52,8);
    const center=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    const segments=184;
    const {normals,binormals}=center.computeFrenetFrames(segments,false);
    const helix=[];
    for(let i=0;i<=segments;i++) {
      const t=i/segments;
      const v=center.getPointAt(t);
      v.addScaledVector(normals[i],.0032*sin(t*tau*33));
      v.addScaledVector(binormals[i],.0032*cos(t*tau*33));
      helix.push(v.toArray());
    }
    pipe(root,helix,.00143,m.thread,'Twisted gold filament',segments,5);
  }
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Chart of the lost kingdom';
  const m={
    walnut:finish('Spindle • oil-polished walnut',0x89401f,.53,.02,{vertexColors:true}),
    brass:finish('Aged brass • lathe work',0xeab355,.35,.68,{vertexColors:true}),
    turquoise:finish('Kingfisher chrysocolla',0x08a599,.22,.31),
    wax:finish('Hand-pressed cinnabar wax',0xc02125,.38,.06,{vertexColors:true,side:THREE.DoubleSide}),
    claret:finish('Vermilion wax • raised lip',0xe72f23,.36),
    foil:finish('Diadem • pressed gold leaf',0xffcc58,.31,.55),
    umber:finish('Caramel silk',0x99451b,.64),
    thread:finish('Saffron silk with gold thread',0xffbd55,.4,.33),
    velvet:finish('Pomegranate silk',0xb82027,.56,0,{vertexColors:true,side:THREE.DoubleSide}),
  };
  makePaper(root);
  rollers(root,m);
  lacing(root,m);
  seal(root,m);
  root.rotation.z=.277;
  return root;
}
