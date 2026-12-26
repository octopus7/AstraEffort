import * as THREE from 'three';

// Keld's travelling forge. Dimensions are in metres, with the cut face of the
// elm at 530 mm. The smith works from the decorated (+Z) side.
export const view = [0.35, 0.61, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Keld • the ember anvil';
  const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1), down=V(0,-1,0);
  const {PI, sin, cos, pow, abs, sqrt, max, min} = Math, tau=2*PI;
  const along=(a,b,k)=>a.clone().addScaledVector(b,k);
  const diff=(a,b)=>a.clone().sub(b);
  const cross=(a,b)=>a.clone().cross(b);
  const mix=(a,b,k)=>a*(1-k)+b*k;
  const lerp=(a,b,k)=>a.clone().lerp(b,k);
  const color=(c,k=1)=>(c?.isColor ? c.clone() : new THREE.Color(c)).multiplyScalar(k);
  const tone=(c,k)=>color(c,k);
  const blend=(a,b,k)=>color(a).lerp(color(b),k);
  const sat=t=>max(0,min(1,t));
  const radial=(a,r=1,y=0)=>V(sin(a)*r,y,cos(a)*r);
  const tangent=a=>V(cos(a),0,-sin(a));
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  let seed=413870;
  function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed / 4294967296; }

  // A batch per finish, flat facet normals on the carved parts.
  const batches=[];
  function finish(name,metalness,roughness,extra={}) {
    const material = new THREE.MeshStandardMaterial({name,vertexColors:true,metalness,roughness,...extra});
    const batch={material,p:[],c:[],n:[],uv:[]};
    batches.push(batch);
    return batch;
  }
  const wood=finish('Old elm • adze cut and oiled',0.01,.81);
  const heart=finish('Golden elm end grain',.015,.76);
  const iron=finish('Oxide blue cast iron',.49,.44);
  const edge=finish('Honed steel • polished arrises',.62,.34);
  const chain=finish('Hammered gunmetal • log chain and fittings',.54,.39);
  const brass=finish('Dwarf gold • chased bronze',.62,.36);
  const bronze=finish('Smoked bronze • engraved shadows',.41,.50);
  const leather=finish('Cordovan leather bindings',.01,.65);
  const gem=finish('Glacier opal • rune inlay',.24,.22,{emissive:0x008789,emissiveIntensity:.47});
  const lamp=finish('White embers • eye slits',.08,.28,{emissive:0x32ffe6,emissiveIntensity:1.25});
  // A one-dimensional black-body ramp. Both the reflected and incandescent
  // components are driven by the thermal coordinate on the forged blank.
  const spectrum=[0x30283e,0x652033,0xb71e27,0xf42d10,0xff5205,0xff8109,0xffc02c,0xfff4ac];
  const pixels=new Uint8Array(256*4);
  for(let i=0;i<256;i++){
    const u=i*7/255, j=min(6,Math.floor(u)), c=blend(spectrum[j],spectrum[j+1],u-j).convertLinearToSRGB();
    pixels.set([Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255),255],i*4);
  }
  const ramp = new THREE.DataTexture(pixels,256,1);
  ramp.name='Forging temperatures';
  ramp.colorSpace=THREE.SRGBColorSpace;
  ramp.magFilter=ramp.minFilter=THREE.LinearFilter;
  ramp.needsUpdate=true;
  const hot=finish('Bloom steel • red heat to welding heat',.12,.48,{map:ramp,emissiveMap:ramp,emissive:0xffffff,emissiveIntensity:.78});
  const gold=0xeaa34a, pale=0xffda82, darkGold=0x9a5228, ink=0x182438;
  const steel=0x526782, steelHi=0xabbecd, midnight=0x2e405e;

  function tri(b,a,d,e,c,hint){
    const n=cross(diff(d,a),diff(e,a));
    if(n.lengthSq()<1e-19) return;
    n.normalize();
    const flip=hint && n.dot(hint)<0;
    if(flip) n.negate();
    const vs=[a,d,e], per=Array.isArray(c);
    for(const i of (flip ? [0,2,1] : [0,1,2])){
      const v=vs[i], col=per ? c[i] : c;
      b.p.push(v.x,v.y,v.z); b.n.push(n.x,n.y,n.z);
      if(b===hot){
        b.c.push(1,1,1); b.uv.push(sat(col),.5);
      } else {
        const t=col?.isColor ? col : color(col);
        b.c.push(t.r,t.g,t.b);
        if(abs(n.y)>.64) b.uv.push(v.x,v.z);
        else if(abs(n.z)>abs(n.x)) b.uv.push(v.x,v.y);
        else b.uv.push(v.z,v.y);
      }
    }
  }
  function quad(b,a,d,e,f,c,hint){
    const per=Array.isArray(c);
    tri(b,a,d,e,per?[c[0],c[1],c[2]]:c,hint);
    tri(b,a,e,f,per?[c[0],c[2],c[3]]:c,hint);
  }
  function cap(b,pts,center,c,hint){
    for(let i=0;i<pts.length;i++) tri(b,center,pts[i],pts[(i+1)%pts.length],c,hint);
  }
  function sides(b,lo,hi,center,c){
    for(let i=0;i<lo.length;i++){
      const j=(i+1)%lo.length;
      quad(b,lo[i],lo[j],hi[j],hi[i],c,diff(lo[i],center));
    }
  }
  function disk(b,pos,axis,r,h,c,n=8,bevel=.002,rot=0){
    const u=cross(axis,abs(axis.y)>.95 ? Z : Y).normalize(),v=cross(axis,u).normalize();
    const make=(d,radius)=>seq(n,i=>{
      const a=i*tau/n+rot;
      return along(along(along(pos,axis,d),u,cos(a)*radius),v,sin(a)*radius);
    });
    const low=make(0,r),mid=make(h-bevel,r),top=make(h,r-bevel);
    sides(b,low,mid,pos,tone(c,.72));
    sides(b,mid,top,along(pos,axis,h-bevel),tone(c,1.28));
    cap(b,top,along(pos,axis,h),c,axis);
    cap(b,low,pos,tone(c,.58),axis.clone().negate());
  }
  function tube(b,pts,r,c,guide,n=7,closed=false){
    const count=pts.length;
    const rows=pts.map((p,i)=>{
      const a=pts[closed?(i+count-1)%count:max(0,i-1)],d=pts[closed?(i+1)%count:min(count-1,i+1)];
      const t=diff(d,a).normalize(),v=cross(t,guide).normalize(),u=cross(v,t).normalize();
      const radius=Array.isArray(r)?r[i]:r;
      return seq(n,j=>along(along(p,u,radius*cos(j*tau/n)),v,radius*sin(j*tau/n)));
    });
    for(let i=0;i<(closed?count:count-1);i++) sides(b,rows[i],rows[(i+1)%count],pts[i],c);
    if(!closed){
      cap(b,rows[0],pts[0],c,diff(pts[0],pts[1]));
      cap(b,rows[count-1],pts[count-1],c,diff(pts[count-1],pts[count-2]));
    }
  }
  function rect(l,r,d,k,offset=0){
    return [[l+k,-d],[r-k,-d],[r,-d+k],[r,d-k],[r-k,d],[l+k,d],[l,d-k],[l,-d+k]].map(([x,z])=>[x,z+offset]);
  }
  // Strip of independently coloured chamfers around a horizontal extrusion.
  function casting(levels,b,sealTop=true){
    const loops=levels.map(([y,l,r,d,k])=>rect(l,r,d,k).map(([x,z])=>V(x,y,z)));
    for(let i=1;i<loops.length;i++){
      const [,,, , ,c,m]=levels[i];
      sides(m||b,loops[i-1],loops[i],V(0,levels[i-1][0],0),c);
    }
    cap(b,loops[0],V(0,levels[0][0],0),ink,down);
    if(sealTop) cap(b,loops.at(-1),V(0,levels.at(-1)[0],0),levels.at(-1)[5],Y);
    return loops.at(-1);
  }

  // Bark is made of individually hewn courses with deeply undercut seams.
  // The grain ribbons sample the same triangular surface as the bark itself.
  const sectors=17;
  const split=seq(sectors,i=>tau*i/sectors + (rand()-.5)*.099);
  split.push(split[0]+tau);
  const H=.53;
  const trunkR=(a,y)=>.457+.007*sin(3*a+.41)+.006*sin(5*a+1.9)+.004*cos(a*8+y*5)+
    (.033+.035*pow(.5+.5*sin(a*7+.2),2))*pow(max(0,1-y/.27),2)+.012*pow(y/H,4);
  const knots=[0,.025,.088,.137,.244,.269,.34,.49,.626,.704,.803,.83,.905,.96,1];
  const us=[0,.065,.19,.45,.74,.945,1];
  const barkColors=[0x9a4727,0x874027,0xa8552d,0x9b4c2d,0x783b2b,0xa24c25,0x934329];
  const rim=[],sole=[];
  for(let i=0;i<sectors;i++){
    const base=barkColors[(i*5+3)%barkColors.length], grain=rand()*.008;
    const grid=knots.map((v,l)=>us.map((u,k)=>{
      const a=mix(split[i],split[i+1],u)+.025*sin(6*v+1.1)+.015*sin(3*v+4*((i+u)%sectors));
      const y=H*v, edgeK=(k===0 || k===6);
      let r=trunkR(a,y)+(.002+grain)*sin(u*PI)+.002*cos(21*u+l*.7+i);
      if(edgeK) r=trunkR(a,y)-.017;
      if(l===0||l===knots.length-1) r-=.012;
      return radial(a,r,y);
    }));
    for(let l=0;l<knots.length-1;l++) for(let k=0;k<us.length-1;k++){
      const A=grid[l][k],B=grid[l][k+1],C=grid[l+1][k+1],D=grid[l+1][k];
      const coat=(k,v)=>{
        const f=[.34,1.17,1.04,1,.88,.84,.28][k];
        const tint=.68+.45*v+.18*sin(v*PI)+.09*sin(k*4+i+v*5);
        const wear=v===1?1.33:v===0?.51:1;
        const shadow=1-.46*Math.exp(-pow((v-.719)/.052,2))-.32*Math.exp(-pow((v-.241)/.056,2))-.22*Math.exp(-pow((v-.82)/.039,2));
        return tone(base,f*tint*wear*shadow);
      };
      quad(wood,A,B,C,D,[coat(k,knots[l]),coat(k+1,knots[l]),coat(k+1,knots[l+1]),coat(k,knots[l+1])]);
    }
    for(let k=0;k<us.length-1;k++){ rim.push(grid.at(-1)[k]); sole.push(grid[0][k]); }
    const point=(u,v)=>{
      let k=0,l=0;
      while(k<us.length-2 && us[k+1]<u) k++;
      while(l<knots.length-2 && knots[l+1]<v) l++;
      const du=(u-us[k])/(us[k+1]-us[k]),dv=(v-knots[l])/(knots[l+1]-knots[l]);
      const A=grid[l][k],B=grid[l][k+1],C=grid[l+1][k+1],D=grid[l+1][k];
      const p=du>dv? along(along(A,diff(B,A),du-dv),diff(C,A),dv)
                     : along(along(A,diff(D,A),dv-du),diff(C,A),du);
      return along(p,radial(split[i]),.00115);
    };
    for(let j=0;j<7;j++){
      const u0=.104+.125*j+.041*rand(),v0=.021+rand()*.71;
      const len=min(.985-v0,.15+rand()*.44), w=.005+rand()*.019;
      let last;
      for(let k=0;k<=8;k++){
        const t=k/8, v=v0+t*len, u=u0+.029*sin(v*12+i+j)+.013*sin(v*25-i);
        const half=w*pow(max(.002,sin(t*PI)),.75);
        const pair=[point(u-half,v),point(u+half,v)];
        if(last) quad(wood,...last,pair[1],pair[0],tone(base,j%3===0?1.53:.48),radial(split[i]));
        last=pair;
      }
    }
    if(i%3===1){
      const u0=.39+.21*rand(),v0=.36+.20*rand();
      for(let j=0;j<3;j++){
        const rings=[1,1.23].map(f=>seq(15,k=>{
          const a=k*tau/15, h=(.035+.035*j)*f;
          return point(u0+h*cos(a)*(1-.26*sin(a))+.026*sin(a),v0+h*sin(a)*.84);
        }));
        for(let k=0;k<15;k++){
          const m=(k+1)%15;
          quad(wood,rings[0][k],rings[0][m],rings[1][m],rings[1][k],tone(base,j===1?1.55:.40),radial(split[i]));
        }
      }
    }
  }
  cap(wood,sole,V(),0x562d22,down);
  const core=V(-.036,H,-.052);
  const cuts=[[.09,0xa96533],[.23,0xbe7039],[.242,0x97532c],[.39,0xc87d43],[.405,0xa66131],[.59,0xc57b40],[.61,0x9c592f],[.72,0xd68a46],[.731,0xb36c32],[.813,0xd98a45],[.829,0xb87438],[.906,0xe89e54],[.93,0xeeae63],[.945,0x733b28],[1,0x98502b]];
  let lastCut;
  for(const [k,c] of cuts){
    const row=rim.map((p,i)=>lerp(core,p,k+.011*sin(i*.37)*sin(k*PI)));
    if(lastCut){
      for(let i=0;i<rim.length;i++){
        const j=(i+1)%rim.length;
        quad(heart,lastCut[i],lastCut[j],row[j],row[i],[tone(c,.88),tone(c,.88),c,c],Y);
      }
    }else cap(heart,row,core,c,Y);
    lastCut=row;
  }
  for(let i=0;i<sectors;i++){
    const a=split[i]+.013,r=trunkR(a,H)-.027;
    const p=radial(a,r,H+.0007), q=radial(a+.017,r-.045,H+.0007), t=radial(a-.013,r-.060-.085*rand(),H+.0007);
    tri(heart,along(p,tangent(a),-.007),along(p,tangent(a),.004),q,0x532b21,Y);
    tri(heart,along(q,tangent(a),-.006),along(q,tangent(a),.003),t,0x532b21,Y);
  }

  // Shrink-fitted hoops. Their return edges go into the wood; the lower hoop
  // is wider on its ground side to accommodate the root flare.
  const hoopR=(a,y)=>trunkR(a,y)+.019;
  function hoop(y,h){
    const rows=[
      [0,-.030,ink],[0,-.005,midnight],[.005,0,0x5c7290],
      [.011,0,0x8598a8],[.013,-.001,ink],[h-.013,-.001,midnight],
      [h-.011,0,steel],[h-.005,0,0x7d8ea4],[h,-.006,steelHi],[h,-.031,0x27344d]
    ];
    let previous;
    for(const [dy,pad,c] of rows){
      const pts=seq(64,i=>{
        const a=i*tau/64, b=y+dy+.0013*sin(a*4);
        return radial(a,hoopR(a,b)+pad,b);
      });
      if(previous) for(let i=0;i<64;i++){
        const j=(i+1)%64;
        quad(chain,previous[i],previous[j],pts[j],pts[i],tone(c,.96+.065*cos(i*2.2)));
      }
      previous=pts;
    }
    for(let i=0;i<16;i++){
      const a=.21+i*PI/8, b=y+h*.5;
      if(i%4===2 && y>.2) continue;
      const n=radial(a), pos=radial(a,hoopR(a,b)-.003,b);
      disk(chain,pos,n,.021,.008,ink,8,.002,PI/8);
      disk(brass,along(pos,n,.006),n,.014,.009,gold,6,.003,PI/6);
    }
  }
  hoop(.068,.069);
  hoop(.376,.063);

  // Individual alternating oval links are distributed by arc length, including
  // the rising sections near each of the four square lock plates.
  function link(center,u,v,extent,radius,wire,c,b){
    const loop=[];
    for(let end=0;end<2;end++){
      for(let i=0;i<=6;i++){
        const a=-PI/2+PI*end+i*PI/6;
        loop.push(along(along(center,u,(end===0?1:-1)*extent+radius*cos(a)),v,radius*sin(a)));
      }
    }
    tube(b,loop,wire,c,cross(u,v).normalize(),7,true);
  }
  const anchor=.21-PI/4, links=[], perArc=14;
  for(let k=0;k<4;k++){
    const a=anchor+k*PI/2, n=radial(a), base=radial(a,hoopR(a,.4)-.01,.394);
    disk(chain,base,n,.078,.021,ink,4,.005);
    disk(brass,along(base,n,.019),n,.067,.012,gold,4,.005);
    disk(bronze,along(base,n,.029),n,.050,.009,darkGold,4,.003);
    disk(chain,along(base,n,.036),n,.033,.042,steel,8,.006,PI/8);
    disk(brass,along(base,n,.076),n,.025,.016,pale,6,.004);
    const trail=[], arc=[0];
    for(let j=0;j<=96;j++){
      const t=j/96, u=a+PI/2*t, y=.397-(k%2===0?.205:.179)*4*t*(1-t);
      trail.push(radial(u,trunkR(u,y)+.056+.015*pow(abs(1-2*t),4),y));
      if(j) arc.push(arc[j-1]+trail[j-1].distanceTo(trail[j]));
    }
    let j=1;
    for(let i=0;i<perArc;i++){
      const s=arc.at(-1)*i/perArc;
      while(arc[j]<s) j++;
      links.push(lerp(trail[j-1],trail[j],(s-arc[j-1])/(arc[j]-arc[j-1])));
    }
  }
  links.forEach((p,i)=>{
    const u=diff(links[(i+1)%links.length],links[(i+links.length-1)%links.length]).normalize();
    const n=V(p.x,0,p.z).normalize(), w=cross(n,u).normalize(), o=cross(u,w);
    const a=i%perArc===0?0:i%2===0?.52+.08*cos(i):-.99+.09*sin(i);
    const v=along(w.clone().multiplyScalar(cos(a)),o,sin(a));
    const boss=i%perArc===0, joining=i%perArc===7;
    link(p,u,v,boss ? .028 : .023,boss ? .036 : .023,boss ? .012 : .0114,
       boss?gold:joining?0xd18a39:tone(0x566881,.81+.24*rand()),boss||joining?brass:chain);
  });

  // Main forging. The stepped heel, hollow waist and splayed foot are one
  // sectioned casting; a separate high-carbon striking plate sits above it.
  casting([
    [.530,-.324,.35,.226,.053],
    [.541,-.336,.362,.238,.059,0x263750],
    [.567,-.336,.362,.238,.059,0x445674],
    [.578,-.325,.351,.227,.053,0x8395aa,edge],
    [.579,-.318,.344,.220,.052,ink],
    [.589,-.316,.342,.218,.050,darkGold,bronze],
    [.596,-.312,.338,.214,.046,gold,brass],
    [.601,-.303,.329,.207,.046,pale,brass],
    [.610,-.291,.316,.205,.042,ink],
    [.624,-.264,.289,.196,.043,0x627691],
    [.65,-.228,.247,.18,.041,0x516681],
    [.68,-.203,.218,.17,.041,0x435877],
    [.722,-.191,.207,.164,.040,0x394b6a],
    [.749,-.193,.212,.164,.040,0x354463],
    [.785,-.208,.238,.169,.040,0x32405a],
    [.813,-.240,.281,.177,.040,0x2c3852],
    [.836,-.302,.356,.184,.045,0x27344d],
    [.848,-.322,.431,.192,.039,0x26334c],
    [.867,-.333,.502,.199,.035,0x2b3955],
    [.88,-.334,.521,.204,.030,0x637490],
    [.887,-.334,.521,.204,.030,0x4e6180],
    [.892,-.333,.517,.20,.029,ink],
    [.898,-.334,.52,.203,.03,0xa86032,bronze],
    [.904,-.334,.522,.205,.031,gold,brass],
    [.908,-.334,.518,.201,.029,pale,brass],
    [.914,-.334,.518,.201,.029,ink],
    [.921,-.336,.526,.207,.031,0x435576],
  ],iron);

  const striking=.995;
  const top=casting([
    [.919,-.336,.523,.203,.028],
    [.931,-.344,.537,.214,.03,0x667c99],
    [.972,-.344,.537,.214,.030,0x5a7290],
    [.981,-.342,.535,.212,.030,0x96a9bc],
    [.993,-.332,.525,.202,.026,0xc4d3d8],
    [striking,-.327,.520,.197,.024,0xe3ebea]
  ],edge,false);
  const az=.535, ca=cos(az),sa=sin(az), alongBlade=V(ca,0,sa),acrossBlade=V(-sa,0,ca);
  const seat=V(.004,striking,-.082);
  const bladePoint=(s,h=0,w=0)=>along(along(along(seat,alongBlade,s),Y,h),acrossBlade,w);
  const xy=ring=>ring.map(p=>new THREE.Vector2(p.x,p.z));
  const square=rect(.361,.449,.044,.006,-.093).map(([x,z])=>V(x,striking,z));
  const round=seq(14,i=>along(V(.274,striking,-.106),radial(i*tau/14),.026));
  const faceRings=[top,square,round], all=faceRings.flat();
  const faceTri=THREE.ShapeUtils.triangulateShape(xy(top),[xy(square),xy(round)]);
  function hearth(p){
    const d=diff(p,seat), s=d.dot(alongBlade), w=d.dot(acrossBlade);
    const heat=Math.exp(-pow((s+.135)/.31,2)-pow(w/.128,2));
    const blue=blend(0x758ba2,0xb9c8d0,sat(.51-.86*p.z+.14*sin(32*p.x+6*p.z)));
    return blend(blue,0xff6517,heat);
  }
  function surface(a,b,c,n){
    if(n>0){
      const ab=lerp(a,b,.5), bc=lerp(b,c,.5),ca=lerp(c,a,.5);
      surface(a,ab,ca,n-1); surface(b,bc,ab,n-1);
      surface(c,ca,bc,n-1); surface(ab,bc,ca,n-1);
    }else tri(edge,a,b,c,[hearth(a),hearth(b),hearth(c)],Y);
  }
  for(const f of faceTri) surface(all[f[0]],all[f[1]],all[f[2]],4);
  for(const hole of faceRings.slice(1)){
    const c=hole.reduce((sum,p)=>sum.add(p),V()).multiplyScalar(1/hole.length);
    const inset=hole.map(p=>along(lerp(c,p,hole===square?.84:.79),Y,-.007));
    const low=inset.map(p=>along(p,Y,-.057));
    for(let i=0;i<hole.length;i++){
      const j=(i+1)%hole.length;
      quad(edge,hole[i],hole[j],inset[j],inset[i],0x576b84,Y);
      quad(iron,inset[i],inset[j],low[j],low[i],[0x29394e,0x29394e,0x101929,0x101929],diff(c,hole[i]));
    }
    cap(iron,low,along(c,Y,-.064),0x10182a,Y);
  }
  for(let i=0;i<32;i++){
    const p=V(-.28+rand()*.74,striking+.00035,-.18+.36*rand());
    if(p.x>.20 && p.z<.005) continue;
    const a=rand()*3.1, d=radial(a), n=tangent(a), w=.0006+rand()*.0008;
    tri(edge,along(p,d,-.008),along(p,n,w),along(p,d,.008+rand()*.044),tone(hearth(p),i%3===0?.61:1.28),Y);
  }

  // The horn transitions from a soft rectangular section to a polished cone.
  const signPow=(x,e)=>Math.sign(x)*pow(abs(x),e);
  function horn(sections,b){
    let last,center;
    for(const [x,bottom,crown,w,e,c] of sections){
      const mid=(bottom+crown)*.5,h=(crown-bottom)*.5;
      const row=seq(20,i=>V(x,mid+h*signPow(cos(i*tau/20),e),w*signPow(sin(i*tau/20),e)));
      if(last){
        for(let i=0;i<row.length;i++){
          const j=(i+1)%row.length;
          const k=1+.18*cos((i+.5)*tau/20);
          quad(b,last[i],last[j],row[j],row[i],tone(c,k),diff(last[i],center));
        }
      }else cap(b,row,V(x,mid,0),ink,X);
      center=V(x,mid,0);last=row;
    }
    cap(b,last,center,0x9dabb9,V(-1,0,0));
  }
  horn([
    [-.247,.823,.962,.159,.54],
    [-.306,.813,.965,.186,.59,0x394c6d],
    [-.343,.811,.964,.186,.6,steel],
    [-.392,.819,.961,.166,.72,0x546985],
    [-.46,.834,.961,.143,.85,0x74869d],
    [-.55,.86,.962,.116,.95,0x8194ab],
    [-.653,.891,.964,.082,1,0x91a7b9],
    [-.758,.919,.966,.046,1,0xa1b5c6],
    [-.825,.94,.968,.023,1,0xb3c3cd],
    [-.85,.95,.967,.013,1,0xc0cfd8],
    [-.859,.955,.965,.007,1,0xc7d1d0]
  ],edge);
  horn([
    [-.345,.811,.964,.185,.6],
    [-.351,.798,.974,.195,.6,0x6a391f],
    [-.36,.795,.977,.197,.6,pale],
    [-.369,.797,.976,.194,.62,gold],
    [-.373,.802,.970,.188,.64,0x97552e],
    [-.402,.81,.968,.173,.72,0xaf612b],
    [-.409,.807,.971,.175,.73,pale],
    [-.418,.81,.97,.17,.75,gold],
    [-.422,.824,.958,.153,.77,0xb87537]
  ],brass);

  // Champlevé work on the two flanks. Patterns below are the smith's full
  // size templates in millimetres, measured up from the base of the log.
  function plaque(poly,z0,z1,bevel,c,b,face){
    const pts=poly.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
    const inner=pts.map((p,i)=>{
      const prev=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length];
      const a=p.clone().sub(prev).normalize(), d=next.clone().sub(p).normalize();
      const q=new THREE.Vector2(-a.y-d.y,a.x+d.x);
      return p.clone().addScaledVector(q,bevel/max(.48,1+a.dot(d)));
    });
    const row=(arr,z)=>arr.map(p=>V((p.x+12)*.001,p.y*.001,z*.001*face));
    const low=row(pts,z0), high=row(pts,z1-bevel), top=row(inner,z1), normal=V(0,0,face);
    for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length,d=diff(low[j],low[i]),n=V(d.y,-d.x,0);
      quad(b,low[i],low[j],high[j],high[i],tone(c,.52),n);
      quad(b,high[i],high[j],top[j],top[i],tone(c,1.33+.29*n.normalize().y),normal);
    }
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(inner,[])){
      tri(b,top[i],top[j],top[k],[i,j,k].map(l=>tone(c,.76+sat((pts[l].y-610)/300)*.35)),normal);
    }
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(pts,[])) tri(b,low[i],low[j],low[k],tone(c,.4),V(0,0,-face));
  }
  function relief(poly,pk,c,b,face){
    const v=([x,y,z])=>V((x+12)*.001,y*.001,z*.001*face);
    const p=v(pk), n=V(0,0,face);
    for(let i=0;i<poly.length;i++){
      const a=v(poly[i]),d=v(poly[(i+1)%poly.length]);
      const hue=tone(c,.88+((a.y+d.y)*.5-p.y)*6);
      tri(b,a,d,p,[hue,hue,tone(c,1.21)],n);
    }
  }
  const mirror=(p,s)=>p.map(([x,...v])=>[x*s,...v]);
  const sym=p=>[...p,...mirror(p.slice(1,-1).reverse(),-1)];
  for(const face of [1,-1]){
    const P=(path,z0,z1,bev,c,b=brass)=>plaque(path,z0,z1,bev,c,b,face);
    const R=(path,p,c,b=brass)=>relief(path,p,c,b,face);
    P(sym([[0,923],[97,883],[151,839],[137,730],[91,652],[0,591]]),158,218,8,0x23324a,iron);
    P(sym([[0,914],[95,876],[140,839],[126,732],[84,658],[0,602]]),209,225,5,0xb87030);
    P(sym([[0,901],[91,866],[129,833],[115,732],[75,669],[0,617]]),220,230,4,ink,iron);
    // Paired winged cheek guards, eyebrows, eye slits and beard braids.
    for(const side of [-1,1]){
      const M=p=>mirror(p,side);
      P(M([[98,810],[151,850],[224,883],[203,824],[147,753],[109,728]]),170,219,6,0x915126,bronze);
      P(M([[115,811],[167,853],[221,876],[200,830],[145,772],[118,762]]),211,230,5,gold);
      P(M([[129,803],[178,844],[194,851],[183,831],[135,790]]),229,233,1.4,0x794424,bronze);
      P(M([[95,814],[127,835],[118,738],[91,702],[78,735]]),223,246,5,0xcf8136);
      P(M([[17,782],[92,801],[78,776],[31,765]]),228,240,2,0x24ebd6,lamp);
      P(M([[8,795],[47,818],[132,851],[109,810],[32,781]]),228,254,4,gold);
      R(M([[10,795,253],[48,816,253],[129,847,253],[106,811,253],[32,785,253]]),[side*64,812,266],0xffc963);
      P(M([[20,745],[55,734],[78,680],[54,644],[41,684]]),228,244,4,darkGold,bronze);
      R(M([[19,742,243],[53,733,243],[74,680,243],[54,647,243],[41,685,243]]),[side*46,698,261],0xd89443);
      P(M([[3,723],[32,730],[48,657],[11,617],[2,642]]),228,248,4,0xcb803b);
      R(M([[5,722,247],[31,724,247],[44,657,247],[11,620,247],[5,640,247]]),[side*20,672,268],0xf8b951);
      P(M([[0,744],[43,758],[91,735],[114,694],[68,706],[21,722],[0,716]]),230,262,4,0xd28736);
      R(M([[1,744,261],[43,755,261],[90,733,261],[110,697,261],[68,708,261],[21,726,261],[1,719,261]]),[side*49,736,281],0xffc957);
    }
    P(sym([[0,908],[86,872],[108,839],[42,808],[0,790]]),226,244,5,0x435979,iron);
    P(sym([[0,914],[90,877],[105,852],[44,877],[0,895]]),237,253,3,0xf7b84f);
    const diamond=(x,y,w,h)=>[[x,y+h],[x+w,y],[x,y-h],[x-w,y]];
    P(diamond(0,850,51,62),240,260,5,0x945329,bronze);
    P(diamond(0,850,45,54),254,266,4,pale);
    P(diamond(0,850,35,44),262,269,2,ink,iron);
    R(diamond(0,850,31,39).map(p=>[...p,269]),[-7,859,283],0x10cecc,gem);
    P(sym([[0,811],[16,791],[29,752],[0,727]]),236,269,3,0xcf8638);
    R([[0,808,268],[15,790,268],[27,752,268],[0,730,268],[-27,752,268],[-15,790,268]],[0,765,298],0xffbd57);
    // Dovetail ornament and set pins on the hammer face.
    for(const x of [-274,263,359,455]){
      P(diamond(x,950,20,17),211,217,2,0x293953,iron);
      P(diamond(x,950,12,10),216,221,2,x===359?pale:0xd39345);
    }
    for(const x of [-170,167]){
      const u=Math.sign(x);
      P(mirror([[130,652],[168,703],[193,676],[229,630],[196,630],[168,662],[152,643]],u),155,197,4,0x293950,iron);
      P(mirror([[143,658],[168,690],[210,637],[193,637],[168,672],[154,651]],u),193,204,3,gold);
    }
  }

  // Four dog clamps curl around the ledge of the foot, each retained by a
  // square washer and a peened hexagonal nut in the top of the log.
  for(const side of [-1,1]) for(const sign of [-1,1]){
    const x=.012+side*.253;
    const path=[[.318,.532],[.318,.547],[.308,.559],[.275,.562],[.268,.571],[.258,.600],
                [.247,.611],[.210,.611],[.210,.586],[.238,.581],[.24,.55],[.25,.532]];
    const pts=path.map(([z,y])=>new THREE.Vector2(z,y));
    const rows=[-.033,.033].map(w=>path.map(([z,y])=>V(x+w,y,z*sign)));
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(pts,[])) for(let k=0;k<2;k++){
      tri(chain,rows[k][a],rows[k][b],rows[k][c],0x34445e,V(k*2-1,0,0));
    }
    for(let i=0;i<path.length;i++){
      const j=(i+1)%path.length, d=diff(rows[0][j],rows[0][i]);
      quad(chain,rows[0][i],rows[1][i],rows[1][j],rows[0][j],
        [0x465a73,0xa4b1bd,0x647993,0x8798aa,steel,steelHi,steel,steel,ink,ink,ink,ink][i],V(0,-d.z*sign,d.y*sign));
    }
    disk(bronze,V(x,.558,sign*.291),Y,.023,.008,darkGold,4,.002,PI/4);
    disk(brass,V(x,.565,sign*.291),Y,.019,.015,gold,6,.004);
  }

  // The hot blade is a forged blank: a fine edge land, two high ridges, a
  // shallow central fuller and a thick, unpolished shoulder at the tang.
  const sections=[
    // distance, half-width, half-thickness, heat
    [-.744,.001,.001,.38],[-.711,.016,.005,.52],[-.650,.040,.009,.68],
    [-.571,.065,.014,.79],[-.489,.077,.016,.84],[-.411,.080,.017,.85],
    [-.329,.076,.017,.82],[-.211,.070,.017,.78],[-.084,.069,.017,.74],
    [.028,.071,.017,.67],[.126,.079,.017,.57],[.178,.086,.017,.51],
    [.197,.086,.017,.47],[.214,.064,.017,.42],[.218,.033,.015,.35],
    [.233,.022,.014,.30],[.286,.021,.013,.23],[.349,.021,.013,.14],
    [.395,.018,.012,.073],[.410,.015,.010,.038]
  ];
  const bevels=[[-1,.055,.065],[-.93,.21,.117],[-.71,.60,-.008],[-.26,1,-.104],
    [-.17,.98,.034],[-.113,.75,-.278],[0,.72,-.242],[.113,.75,-.278],[.17,.98,.034],
    [.26,1,-.104],[.71,.60,-.008],[.93,.21,.117],[1,.055,.065]];
  const bladeRows=sections.map(([s,width,h,heat],i)=>{
    const k=sat((.23-s)/.055)*sat((s+.72)/.18);
    return [1,-1].flatMap((sign,j)=>(j?[...bevels].reverse():bevels).map(([f,y,t])=>{
      const height=sign*h*mix(abs(f)>.93?.64:1,y,k);
      return {
        p:bladePoint(s,.017+height,width*f),
        heat:heat+(t-.027)*k+.018*sin(i*4+f*3)*k-.018*j
      };
    }));
  });
  for(let i=1;i<bladeRows.length;i++){
    const row=bladeRows[i], prev=bladeRows[i-1], center=bladePoint(sections[i][0],.017);
    for(let k=0;k<row.length;k++){
      const j=(k+1)%row.length;
      const four=[prev[k],prev[j],row[j],row[k]];
      const n=diff(lerp(row[k].p,row[j].p,.5),center);
      quad(hot,...four.map(u=>u.p),four.map(u=>u.heat),n);
    }
  }
  for(const i of [0,sections.length-1]){
    cap(hot,bladeRows[i].map(u=>u.p),bladePoint(sections[i][0],.017),sections[i][3],alongBlade.clone().multiplyScalar(i?1:-1));
  }
  // Oxide flakes stay close to the shoulder and the unground flats.
  for(let i=0;i<27;i++){
    const k=6+Math.floor(rand()*6), f=.29+rand()*.36, sign=i%2?1:-1;
    const u=rand()*.74+.11;
    const [s,w,h,t]=sections[k].map((value,n)=>mix(value,sections[k+1][n],u));
    const fleck=(ds,dw)=>bladePoint(s+ds,.0176+h*(1-(f+dw-.26)*.4/.45),sign*w*(f+dw));
    tri(hot,fleck(-.004-rand()*.015,0),fleck(.004,-.023),fleck(.004+rand()*.006,.029+rand()*.026),t-.30,Y);
  }

  // Crossed reins of the tongs. As the jaws open into the joint one cheek
  // passes above the other. The reins turn down past the edge of the heel.
  const jointS=.541;
  const centerY=s=>.028-.118*pow(sat((s-.683)/.381),1.28);
  function reinCenter(s,side){
    const t=(s-jointS)/.52;
    const flare=.084*sin(min(1,t*1.38)*PI/2)+.025*pow(t,5);
    return bladePoint(s,centerY(s)-.014*side*max(0,1-t*2.6)-.015*side*t,side*flare);
  }
  function tubeFlat(nodes,b){
    let last,ctr;
    for(const [p,w,h,c] of nodes){
      const loop=rect(-w,w,h,min(w,h)*.35).map(([u,v])=>along(along(p,acrossBlade,u),Y,v));
      if(last) {
        for(let i=0;i<8;i++){
          const j=(i+1)%8;
          quad(b,last[i],last[j],loop[j],loop[i],tone(c,[.54,.98,.88,1.43,1.10,1.33,.84,.89][i]),diff(last[i],ctr));
        }
      }else cap(b,loop,p,c,alongBlade.clone().negate());
      last=loop; ctr=p;
    }
    cap(b,last,ctr,0x57647b,alongBlade);
  }
  function wrapRing(b,pts,radii,c,sidesCount=10){
    let last;
    for(let i=0;i<pts.length;i++){
      const p=pts[i],r=radii[i],d=diff(pts[min(i+1,pts.length-1)],pts[max(0,i-1)]).normalize();
      const v=cross(d,Y).normalize(),u=cross(v,d).normalize();
      const row=seq(sidesCount,j=>along(along(p,u,cos(tau*j/sidesCount)*r),v,sin(tau*j/sidesCount)*r));
      if(last) sides(b,last,row,pts[i-1],Array.isArray(c)?c[i-1]:c);
      else cap(b,row,p,0x543122,d.clone().negate());
      last=row;
      if(i===pts.length-1) cap(b,row,p,Array.isArray(c)?c[i-1]:c,d);
    }
  }
  for(const side of [1,-1]){
    const jaw=[
      [.294,.032,.009,.011,.017,0x774042],[.302,.034,.014,.015,.017,0x8b4940],
      [.363,.034,.014,.015,.017,0x663b45],[.382,.038,.016,.016,.019,0x533548],
      [.406,.057,.016,.015,.024,0x3e354a],[.425,.060,.016,.014,.029,0x414459],
      [.451,.055,.015,.014,.030,0x586778],[.477,.041,.016,.013,.028+side*.008,0x57677e],
      [.508,.018,.018,.012,.028+side*.014,0x43526a],
      [jointS,0,.021,.012,.028+side*.014,0x495a72]
    ].map(([s,w,r,h,y,c])=>[bladePoint(s,y,side*w),r,h,c]);
    for(const s of [.58,.622,.67,.728,.78,.84,.93,1.005,1.055]){
      const r=.012+.007*max(0,1-(s-.54)/.17);
      jaw.push([reinCenter(s,-side),r,.012,0x52627a]);
    }
    tubeFlat(jaw,chain);
    const grip=(a,b,start,end)=>seq(b,i=>reinCenter(mix(start,end,i/(b-1)),a));
    wrapRing(leather,grip(side,6,.766,1.023),[.017,.021,.024,.023,.021,.018],
      [0x4a2325,0x502326,0x632725,0x542024,0x4c2625]);
    for(let i=0;i<8;i++){
      const s=.779+.029*i,r=.022+.0027*sin(i*PI/7);
      wrapRing(leather,grip(side,4,s,s+.028),[r-.002,r+.001,r+.0004,r-.0015],
        [0x8a3e2b,i%3===1?0x994330:0x813327,0x622825]);
    }
    for(const s of [.746,1.010]){
      wrapRing(brass,grip(side,6,s,s+.033),[.017,.025,.025,.022,.025,.019],
        [darkGold,pale,gold,0xaf6534,pale]);
    }
    wrapRing(chain,grip(side,4,1.036,1.071),[.019,.026,.024,.012],
      [0x60738d,0x485d76,0x8192a2]);
  }
  disk(chain,bladePoint(jointS,-.001),Y,.042,.057,0x283146,12,.005);
  disk(bronze,bladePoint(jointS,.054),Y,.040,.009,darkGold,12,.002);
  disk(brass,bladePoint(jointS,.062),Y,.034,.009,gold,12,.003);
  disk(chain,bladePoint(jointS,.070),Y,.022,.007,ink,8,.002,PI/8);
  disk(brass,bladePoint(jointS,.075),Y,.017,.011,pale,6,.003,.2);

  for(const b of batches){
    if(!b.p.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    const obj=new THREE.Mesh(g,b.material);
    obj.name=b.material.name;
    obj.castShadow=obj.receiveShadow=true;
    group.add(obj);
  }
  return group;
}
