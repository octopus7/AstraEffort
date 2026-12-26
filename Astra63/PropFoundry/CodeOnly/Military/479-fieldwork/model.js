import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x,y,z) => new T.Vector3(x,y,z);
const Y = V(0,1,0), Z = V(0,0,1);
const tint = (c,l) => new T.Color(c).multiplyScalar(l);

export function createProp(){
  const root = new T.Group(), parts = new Map(), facets = new Map();
  let seed = 147;
  const rnd = () => (seed = seed*16807 % 2147483647)/2147483647;
  function material(name,roughness,metalness=0){
    const m = new T.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    parts.set(m,[]);
    return m;
  }
  function emit(m,c,g,pos,rot){
    if(g.index) g = g.toNonIndexed();
    if(rot) g.applyQuaternion(rot);
    if(pos) g.translate(...pos);
    const p = g.attributes.position;
    const cc = new T.Color(c), rgb = new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const l = .98 + .04*Math.sin(3*p.getY(i)+p.getX(i)*.8);
      rgb.set([cc.r*l,cc.g*l,cc.b*l],i*3);
    }
    g.setAttribute('color', new T.BufferAttribute(rgb,3));
    parts.get(m).push(g);
  }
  function face(m,c,...v){
    if(!facets.has(m)) facets.set(m, {p:[],rgb:[],uv:[]});
    const {p,rgb,uv} = facets.get(m);
    const a = new T.Color(c);
    for(let n=2;n<v.length;n++){
      for(const k of [0,n-1,n]){
        p.push(...v[k]); rgb.push(a.r,a.g,a.b);
        uv.push(k===1||k===2?1:0,k>1?1:0);
      }
    }
  }
  function finish(){
    for(const [m,d] of facets){
      const g = new T.BufferGeometry();
      for(const [k,data,s] of [['position',d.p,3],['color',d.rgb,3],['uv',d.uv,2]])
        g.setAttribute(k,new T.Float32BufferAttribute(data,s));
      g.computeVertexNormals(); parts.get(m).push(g);
    }
    for(const [m,gg] of parts){
      if(!gg.length) continue;
      const mesh = new T.Mesh(mergeGeometries(gg),m);
      mesh.name = m.name; root.add(mesh);
    }
    return root;
  }
  function rod(m,c,a,b,r,s=r,n=10){
    const d=V(...b).sub(V(...a)), len=d.length();
    emit(m,c,new T.CylinderGeometry(s,r,len,n),V(...a).lerp(V(...b),.5),new T.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  function line(m,c,points,r,segments=12,n=6,closed=false){
    const spine = new T.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    emit(m,c,new T.TubeGeometry(spine,segments,r,n,closed));
  }
  // Individually hewn timber, with faceted arrises, planing marks and darker end grain.
  function timber(a,b,w,d,c,detail=2,front=Z,bevel=Math.min(w,d)*.125,m=wood){
    const p=V(...a), axis=V(...b).sub(p), L=axis.length();
    axis.normalize();
    const u=axis.clone().cross(Math.abs(axis.dot(front))>.97?Y:front).normalize(), f=u.clone().cross(axis);
    const at = (x,y,z) => p.clone().addScaledVector(u,x).addScaledVector(axis,y).addScaledVector(f,z);
    const h=w*.5, k=d*.5, e=Math.min(bevel,L*.15);
    const ring = (y,l) => [[h-e,-k+l],[h-l,-k+e],[h-l,k-e],[h-e,k-l],[-h+e,k-l],[-h+l,k-e],[-h+l,-k+e],[-h+e,-k+l]].map(([x,z])=>at(x,y,z));
    const rows = [ring(0,e*.55),ring(e*.65,0),ring(L-e*.65,0),ring(L,e*.55)];
    const value = [.91,.93,1.13,1,1.12,.88,.98,.94];
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      for(let t=0;t<3;t++) face(m,tint(c,value[i]*(t===1?1:1.08)),rows[t][i],rows[t+1][i],rows[t+1][j],rows[t][j]);
    }
    face(m,tint(c,.82),...rows[0]); face(m,tint(c,.9),...rows[3].reverse());
    if(!detail) return;
    for(const sign of [-1,1]){
      const mark=(col,pts)=>face(m,col,...pts.map(([x,y])=>at(x*sign,y,(k+.0007)*sign)));
      const x0=(rnd()-.5)*w*.35, y0=L*(.28+.44*rnd());
      for(let j=0;j<detail;j++){
        const x=w*((j+.65-.3*rnd())/detail-.5)*.76;
        const y=L*(.04+rnd()*.44), l=L*(.18+rnd()*.31);
        const r=w*(.009+.019*rnd());
        const col=tint(c,rnd()<.62?.73:1.18);
        const drift=(rnd()-.5)*w*.062;
        mark(col,[[x,y],[x+r,y+l*.46],[x+drift,y+l],[x-r*.35,y+l*.53]]);
      }
      if(detail>3){
        const r=w*.062, l=Math.min(.055,L*.13);
        for(const [scale,col] of [[1,1.18],[.76,.63],[.4,.43]]){
          const pts=Array.from({length:8},(_,i)=>[x0+scale*r*Math.cos(i*Math.PI/4),y0+scale*l*Math.sin(i*Math.PI/4)]);
          face(m,tint(c,col),...pts.map(([x,y])=>at(x*sign,y,(k+.0016-scale*.0006)*sign)));
        }
      }
    }
  }
  root.name='목조 감시탑';
  // Freestanding outpost. Deck 3.16 x 3.16 m, walking surface at 4.32 m.
  // Ladder approaches the opening on +Z. Footings are centred on the XZ origin.
  const wood=material('Weathered fir and oak',.77);
  const iron=material('Blackened iron cramps and nails',.48,.55);
  const hemp=material('Tarred rope lashings',.88), stone=material('Rough-cut footing stones',.94);
  const tile=material('Split blue-grey cedar shingles',.84), cloth=material('Madder red signal pennant',.9);
  cloth.side=T.DoubleSide;
  const dark=0x643526, bark=0x854c31, cut=0xa6693a, charcoal=0x384149, pin=0x9c9c88;
  const boards=[0x955131,0xa86339,0xa46135,0x874831,0x975630,0xb3713f];
  const plank=()=>boards[Math.floor(rnd()*boards.length)];
  const corner=y=>1.233-y*.047;
  const directions=[
    (x,y,z)=>[x,y,z],(x,y,z)=>[z,y,-x],(x,y,z)=>[-x,y,-z],(x,y,z)=>[-z,y,x]
  ];
  for(const i of [-1,1])for(const j of [-1,1]){
    const leg=h=>[i*corner(h),h,j*corner(h)];
    const stoneColour=tint(0x8f8876,.9+rnd()*.1);
    timber([1.22*i,0,1.22*j],[1.22*i,.192,1.22*j],.5,.5,stoneColour,0,Z,.062,stone);
    timber([1.22*i,.184,1.22*j],[1.22*i,.287,1.22*j],.426,.426,0xafa58a,0,Z,.046,stone);
    timber(leg(.239),leg(4.103),.306,.306,plank(),5);
    for(const y of [.286,.79,3.556]){
      timber(leg(y),leg(y+.132),.334,.334,charcoal,0,Z,.016,iron);
    }
    const col=(y)=>[1.385*i,y,1.385*j];
    timber(col(4.225),col(6.612),.206,.206,bark,4);
    for(const y of [4.31,5.17,6.256])timber(col(y),col(y+.126),.225,.225,charcoal,0,Z,.011,iron);
  }
  for(const [k,p] of directions.entries()){
    const front=V(...p(0,0,1));
    const beam=(a,b,w,d,c,detail=2)=>timber(p(...a),p(...b),w,d,c,detail,front);
    const bolt=(x,y,z,r=.039)=>rod(iron,pin,p(x,y,z-.018),p(x,y,z+.021),r,r*.83,6);
    // Splayed legs receive paired braces on opposite faces of their sockets.
    for(const h of [.628,3.87]){
      const r=corner(h);
      beam([-r-.144,h,r+.115],[r+.144,h,r+.115],.19,.145,dark,3);
      for(const s of [-1,1])bolt(s*r,h,r+.188);
    }
    for(const s of [-1,1]){
      const d=s>0?.108:-.103;
      beam([s*1.165,.715,corner(.715)+d],[-s*1.054,3.792,corner(3.792)+d],.211,.154,s<0?bark:cut,3);
      const r=corner(2.25);
      if(s>0){
        rod(iron,charcoal,p(0,2.25,r-.211),p(0,2.25,r+.204),.079,.079,8);
        bolt(0,2.25,r+.205,.049);
      }
      const x=s*1.075;
      beam([x,2.975,1.02],[x,4.082,1.52],.153,.167,plank(),2);
      for(const h of [.354,.856,3.62])bolt(s*corner(h),h,corner(h)+.17,.038);
      beam([s*1.375,5.774,1.386],[s*.734,6.425,1.386],.125,.13,cut,2);
      bolt(s*1.385,6.317,1.502);
      bolt(s*1.385,4.37,1.5);
      // Cord binding at the brace mortise.
      for(let i=0;i<4;i++){
        const y=5.658+i*.032;
        const pts=[[-.109,-.083],[-.082,-.108],[.08,-.11],[.11,-.084],[.11,.085],[.083,.109],[-.079,.109],[-.111,.088]];
        if(s>0)line(hemp,i===0?0xaa794a:0xc4975b,pts.map(([u,v])=>p(s*1.385+u,y+.023*u,1.385+v)),.018,16,5,true);
      }
    }
    beam([-1.568,4.105,1.425],[1.568,4.105,1.425],.221,.211,0x663b2a,4);
    beam([-1.61,6.405,1.38],[1.61,6.405,1.38],.188,.196,dark,3);
    for(const x of [-1.385,1.385]){
      bolt(x,4.105,1.539,.047);bolt(x,6.405,1.488,.043);
    }
    // Boarded breastwork, with a single clear entrance at the head of the ladder.
    const runs=k===0?[[-1.388,-.906],[-.012,1.388]]:[[-1.388,1.388]];
    for(const [a,b] of runs){
      const n=Math.round((b-a)/.21), w=(b-a)/n;
      beam([a,4.448,1.377],[b,4.448,1.377],.153,.145,dark);
      for(let i=0;i<n;i++){
        const x=a+(i+.5)*w;
        beam([x,4.353,1.399],[x+.013*(rnd()-.5),5.102-rnd()*.083,1.399],w-.009,.074,plank(),2);
        if(i%2===0)bolt(x,4.487,1.441,.022);
      }
      beam([a,5.047,1.405],[b,5.047,1.405],.124,.146,0x78402a,3);
      beam([a-.036,5.148,1.405],[b+.036,5.148,1.405],.095,.181,0xb97940,2);
      for(const x of [a+.071,b-.071])bolt(x,5.033,1.488,.031);
    }
    const stanchions=k===0?[-.916,-.004]:[0];
    for(const x of stanchions){
      beam([x,4.279,1.473],[x,5.233,1.473],.129,.118,0x75432a,2);
      bolt(x,4.427,1.53,.029);bolt(x,5.048,1.53,.029);
    }
  }
  for(let i=0;i<15;i++){
    const x=(i-7)*.21;
    timber([x,4.269,-1.577],[x,4.269,1.577],.202,.102,plank(),2,Y);
  }
  for(const x of [-1.06,0,1.06]){
    timber([x,4.098,-1.69],[x,4.098,1.69],.189,.243,bark,1,Y);
  }
  // A raised handhold extends past each ladder cheek at deck level.
  const approach=h=>2.38-.181*h;
  for(const x of [-.807,-.111]){
    timber([x,.011,approach(.011)],[x,5.19,approach(5.19)],.113,.122,0x955531,3);
    for(const h of [.072,4.042,4.32]){
      timber([x,h,approach(h)],[x,h+.081,approach(h+.081)],.128,.131,charcoal,0,Z,.008,iron);
    }
    rod(iron,pin,[x,4.073,approach(4.073)+.062],[x,4.073,approach(4.073)+.088],.032,.03,6);
  }
  for(let i=0;i<14;i++){
    const y=.244+.298*i, z=approach(y)+.019;
    timber([-.896,y,z],[-.022,y,z],.085,.111,i%3===0?0xd89a57:0xba7847,1);
  }

  // Shingled hip roof. Individual overlapping courses fan out from the apex.
  const slate=[0x37515b,0x42636a,0x43636f,0x426172,0x4f737e,0x547785];
  const eave=1.865, pitch=1.336;
  for(const p of directions){
    const front=V(...p(0,0,1));
    const at=(x,t,h)=>p(x,6.545+pitch*t+h,eave*(1-t));
    face(wood,0x71422e,at(eave,0,-.045),at(-eave,0,-.045),at(0,1,-.045));
    face(tile,0x25363b,at(-eave,0,-.044),at(eave,0,-.044),at(0,1,-.044));
    timber(p(-1.88,6.439,eave),p(1.88,6.439,eave),.132,.143,bark,3,front);
    for(const x of [-1.356,-.72,0,.72,1.356]){
      timber(p(x,6.379,eave+.028),p(x,6.866,eave-.64),.098,.137,cut,1,Y);
    }
    for(let j=0;j<6;j++){
      const n=15-j*2;
      const top=(j+1)/6+.012, w1=eave*Math.max(.016,1-top);
      for(let i=0;i<n;i++){
        const low=j/6-.026-rnd()*.014, w0=eave*(1-low);
        const u=i*2/n-1, v=u+2/n;
        const c=slate[Math.floor(rnd()*slate.length)];
        const drop=rnd()*.018;
        const a=at(u*w0+.012,low,.066+drop), b=at(v*w0-.012,low,.066+drop);
        const h=at(u*w1,top,.015), k=at(v*w1,top,.015);
        const under=([x,y,z])=>[x,y-.055,z];
        face(tile,c,a,b,k,h);
        face(tile,tint(c,.59),under(a),under(b),b,a);
        face(tile,tint(c,.65),under(b),under(k),k,b);
        face(tile,tint(c,.65),under(h),under(a),a,h);
        face(tile,tint(c,.45),under(h),under(k),under(b),under(a));
      }
    }
    timber(p(eave+.067,6.572,eave+.067),p(0,7.974,0),.145,.118,0x2d424a,0,Y,.028,tile);
  }
  // Field signal, fastened to the roof pin with two leather loops.
  rod(wood,bark,[0,7.813,0],[0,8.988,0],.067,.046,10);
  rod(iron,charcoal,[0,7.887,0],[0,8.055,0],.161,.092);
  rod(iron,pin,[0,8.959,0],[0,9.043,0],.073,.042,8);
  const flag=(u,v)=>{
    const notch=(1-Math.abs(v*2-1))*.276;
    return [.031+u*(1.357-notch),8.212+.637*v+.07*Math.sin(u*5.65)-u*.059+u*v*.041,
      .122*Math.sin(u*7.45+.28*v)+.029*Math.sin(u*11+v*2)];
  };
  const bounds=[0,.044,.131,.151,.237,.32,.414,.534,.63,.71,.8,.9,1];
  for(let i=0;i<bounds.length-1;i++)for(let j=0;j<6;j++){
    const a=bounds[i], b=bounds[i+1], y=j/6, t=(j+1)/6;
    const c=i===1?0xe5c081:i===0?0x8d3223:0xaf3325;
    face(cloth,tint(c,.88+.087*Math.sin(a*9)+.018*j),flag(a,y),flag(b,y),flag(b,t),flag(a,t));
  }
  for(const h of [8.226,8.816])rod(hemp,0xcea46c,[0,h,0],[0,h+.046,0],.069,.069);
  return finish();
}

export const view = [.64,.26,1];
