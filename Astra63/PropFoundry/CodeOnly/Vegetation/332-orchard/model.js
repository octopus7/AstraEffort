import * as THREE from 'three';

// 올리브 나무 — orchard spacing 5–6 m. Root flare sits on Y=0.
export const view=[.32,.168,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const tau=Math.PI*2;
const mix=(a,b,t)=>a.clone().lerp(b,t);
const clamp=t=>Math.min(1,Math.max(0,t));
const up=V(0,1,0),east=V(1,0,0);
function batch(group,name,roughness,double=false){
  const positions=[],tints=[],uvs=[],indices=[];
  return {
    point(p,c,u=0,v=0){
      positions.push(p.x,p.y,p.z);tints.push(c.r,c.g,c.b);uvs.push(u,v);
      return positions.length/3-1;
    },
    join(a,b){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        indices.push(a[i],b[i],a[j],a[j],b[i],b[j]);
      }
    },
    tri(...ids){indices.push(...ids);},
    finish(){
      const g=new THREE.BufferGeometry();
      for(const [k,arr,n] of [['position',positions,3],['color',tints,3],['uv',uvs,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(arr,n));
      g.setIndex(indices);g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
      const mesh=new THREE.Mesh(g,mat);mesh.name=name;group.add(mesh);
    }
  };
}

export function createProp(){
  const group=new THREE.Group();group.name='올리브 나무';
  const wood=batch(group,'Olive heartwood • twisted bark',.91);
  const crown=batch(group,'Evergreen olive • shaded foliage',.94);
  const tips=batch(group,'Silvery folded olive leaves',.76,true);
  const fruit=batch(group,'Olives • violet and green wax bloom',.41);
  let seed=36492;
  const r=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const rand=(a,b)=>a+(b-a)*r();
  const radial=(a,y=0)=>V(Math.cos(a),y,Math.sin(a));
  // Parallel transport along a bent limb, with long twisting flutes in the old bark.
  function limb(nodes,n=8,turn=0,shade=1,base=false){
    const points=nodes.map(([x,y,z])=>V(x,y,z));
    const ribs=Array.from({length:n},(_,i)=>i%3===0?rand(.7,.86):rand(.96,1.11));
    let ax,last;
    points.forEach((p,j)=>{
      const t=j/(points.length-1),radius=nodes[j][3];
      const dir=points[Math.min(points.length-1,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize();
      if(!j&&base)dir.copy(up);
      if(!ax)ax=Math.abs(dir.dot(east))>.94 ? up.clone() : east.clone();
      ax.addScaledVector(dir,-ax.dot(dir)).normalize();
      const by=ax.clone().cross(dir);
      const bark=mix(C(0x482d1c),C(0x886345),.12+.74*clamp(p.y/2.25));
      const ring=ribs.map((rib,i)=>{
        const a=tau*i/n+turn*t;
        const rr=radius*(1+(rib-1)*(n>7?.9:.39));
        const q=p.clone().addScaledVector(ax,rr*Math.cos(a)).addScaledVector(by,rr*Math.sin(a));
        if(q.y<0)q.y=0;
        const c=bark.clone().multiplyScalar(rib**3.4*rand(.81,1.21)*shade);
        return wood.point(q,c,i/n,t);
      });
      if(last)wood.join(last,ring);
      if(j===0||j===points.length-1){
        const b=wood.point(p,bark);
        ring.forEach((v,i)=>{
          const next=ring[(i+1)%n];
          if(!j)wood.tri(b,v,next);else wood.tri(b,next,v);
        });
      }
      last=ring;
    });
  }
  // An old pruning scar, with a lip of rolled bark around the exposed grain.
  function scar(p,normal,w,h,slant,open){
    const n=normal.clone().normalize(),axis=up.clone().cross(n).normalize();
    const a=axis.applyAxisAngle(n,slant),b=a.clone().cross(n);
    const bands=open ?
      [[1.23,-.65,0x65412d],[1,-.04,0x9b7951],[.78,.17,0xae8b5b],[.6,.12,0x543728],[.42,-.16,0x34231c]] :
      [[1.18,-.62,0x533527],[1,.03,0x805436],[.86,.12,0x493125],[.76,.14,0xce9656],[.52,.15,0xac7142],[.36,.16,0xc99153]];
    let last;
    for(const [s,depth,tint] of bands){
      const row=Array.from({length:12},(_,i)=>{
        const f=i*tau/12,m=1+.079*Math.sin(f*3+1);
        const q=p.clone().addScaledVector(a,Math.cos(f)*s*w*m).addScaledVector(b,Math.sin(f)*s*h*m).addScaledVector(n,depth*w);
        return wood.point(q,C(tint),i/12,s);
      });
      if(last)wood.join(last,row);
      last=row;
    }
    const center=wood.point(p.clone().addScaledVector(n,open?-.11*w:.17*w),C(open?0x251c19:0x9b6439));
    last.forEach((id,i)=>wood.tri(center,last[(i+1)%last.length],id));
  }

  limb([[0,0,0,.452],[-.046,.155,.026,.379],[-.134,.35,.072,.32],[-.175,.56,.094,.289],[-.141,.77,.055,.262],[-.062,.981,.012,.249],[.087,1.213,-.026,.222],[.135,1.415,-.066,.177],[.153,1.61,-.17,.136],[.047,1.944,-.35,.119],[-.173,2.26,-.45,.085],[-.348,2.59,-.417,.074],[-.332,2.921,-.352,.051],[-.513,3.19,-.277,.024]],18,2.16,1,true);
  for(let i=0;i<8;i++){
    const a=tau*i/8+.15, f=rand(.69,1.02),s=rand(.78,1.13);
    const root=[[.115,.556,.154],[.221,.317,.173],[.367,.159,.152],[.578,.083,.097],[.766,.046,.059],[.901,.018,.018]];
    limb(root.map(([d,y,w],j)=>{
      const p=radial(a+.08*Math.sin(j*1.6+i)+.227*y).multiplyScalar(d*f);
      return [p.x-.25*y,y*s,p.z+.12*y,w*s];
    }),8,-.49,rand(.8,1.16));
  }
  // Long ridges riding the trunk, swept up out of the roots.
  for(let i=0;i<6;i++){
    const path=[[0,.114,.02,.354],[-.095,.312,.068,.293],[-.17,.56,.093,.26],[-.138,.79,.052,.23],[-.04,1,.005,.206],[.082,1.202,-.025,.174],[.141,1.405,-.072,.145]];
    limb(path.map(([x,y,z,d],j)=>{
      const a=tau*i/6+j*.17;
      return [x+d*Math.cos(a),y,z+d*Math.sin(a),[.095,.076,.061,.052,.059,.057,.034][j]];
    }),6,.52,rand(.97,1.31));
  }
  scar(V(-.073,.606,.416),V(.31,.05,1),.127,.207,-.15,true);
  limb([[-.15,.82,.043,.203],[-.31,1.173,.057,.191],[-.68,1.393,.093,.141],[-.864,1.458,.093,.12],[-1.067,1.768,.16,.088],[-1.38,1.938,.169,.073],[-1.57,2.22,.12,.032]],12,.71);
  limb([[-.676,1.396,.08,.111],[-.827,1.79,-.084,.096],[-.763,2.064,-.229,.072],[-.92,2.387,-.432,.056],[-1.278,2.66,-.623,.022]],9,.68);
  limb([[-1.074,1.758,.163,.067],[-1.198,1.975,.451,.056],[-1.219,2.067,.787,.032]]);
  limb([[-1.392,1.947,.169,.049],[-1.81,2.052,.019,.041],[-1.943,2.173,.031,.024]]);
  limb([[-.824,1.784,-.096,.065],[-1.018,1.927,-.317,.06],[-1.248,2.036,-.297,.04],[-1.52,2.531,-.797,.024]]);
  limb([[-.328,1.174,.065,.11],[-.413,1.262,.251,.083],[-.453,1.37,.319,.07]]);
  scar(V(-.453,1.373,.321),V(-.26,.59,.64),.075,.075,.13,false);
  limb([[.095,1.38,-.065,.121],[.22,1.683,-.456,.089],[.157,1.848,-.8,.063],[-.104,2.165,-1.19,.055],[-.19,2.49,-1.18,.025]]);
  limb([[.162,1.847,-.791,.048],[.419,2.05,-1.091,.049],[.41,2.33,-1.074,.024]]);
  limb([[-.177,2.264,-.446,.079],[.239,2.536,-.589,.068],[.566,2.92,-.65,.046],[.643,3.073,-.627,.018]]);
  limb([[-.349,2.59,-.421,.065],[-.378,2.751,-.13,.048],[-.216,3.126,.075,.025]]);
  limb([[.239,2.545,-.591,.062],[.028,2.881,-.511,.056],[.088,3.26,-.407,.027]]);
  limb([[.03,1.142,-.011,.197],[.292,1.322,.048,.176],[.58,1.463,.111,.151],[.731,1.727,.065,.127],[.88,1.923,-.078,.09],[1.103,2.121,-.123,.075],[1.358,2.529,-.165,.044]],12,-.88);
  limb([[.73,1.709,.047,.106],[1.041,1.834,.225,.086],[1.434,1.886,.316,.066],[1.674,2.068,.424,.035]],9,.58);
  limb([[1.067,1.831,.227,.066],[1.178,1.908,.515,.047],[1.29,2.146,.717,.023]]);
  limb([[1.096,2.115,-.123,.072],[1.532,2.227,-.276,.05],[1.638,2.457,-.369,.021]]);
  limb([[.872,1.929,-.076,.073],[.79,2.302,-.39,.054],[.928,2.644,-.487,.029]]);
  limb([[.118,1.405,-.057,.118],[.008,1.662,.188,.099],[.121,1.925,.443,.078],[.292,2.071,.684,.056],[.33,2.385,1.088,.029]],9,-.63);
  limb([[.129,1.918,.425,.063],[-.114,2.043,.779,.048],[-.151,2.414,.988,.022]]);
  limb([[.281,2.073,.688,.052],[.598,2.162,.902,.041],[.611,2.292,1.27,.021]]);
  limb([[.562,1.484,.092,.091],[.625,1.564,.281,.07]]);
  scar(V(.625,1.564,.281),V(.34,.37,1),.072,.073,.41,false);

  function leaf(base,dir,len,width,c,roll){
    const d=dir.clone().normalize();
    const s=d.clone().cross(up).normalize().applyAxisAngle(d,roll);
    const mid=base.clone().addScaledVector(d,len*.46);
    const t=base.clone().addScaledVector(d,len);
    t.y-=len*.155;
    const baseId=tips.point(base,c.clone().multiplyScalar(.52),.5,0);
    const a=tips.point(mid.clone().addScaledVector(s,-width),c,0,.48);
    const b=tips.point(mid.clone().addScaledVector(up,width*.35),c.clone().multiplyScalar(1.13),.5,.48);
    const e=tips.point(mid.clone().addScaledVector(s,width),c.clone().multiplyScalar(.74),1,.48);
    const end=tips.point(t,mix(c,C(0xd2d69a),.21),.5,1);
    tips.tri(baseId,a,b,baseId,b,e,a,end,b,b,end,e);
  }
  function olive(p,s,green){
    const base=green?C(0x91a52c):C(0x362640);
    const rowCount=7;
    let last;
    for(const [y,w,k] of [[-.87,.54,.57],[-.31,.95,.76],[.49,.9,1.11],[.89,.44,1.39]]){
      const row=Array.from({length:rowCount},(_,i)=>{
        const a=i*tau/rowCount;
        const q=p.clone().addScaledVector(radial(a),s*w);
        q.y+=s*1.38*y;q.x-=y*s*.13;
        const c=mix(base,C(green?0xb3c546:0x695574),k*.27).multiplyScalar(k);
        return fruit.point(q,c,i/rowCount,.5*y+.5);
      });
      if(last)fruit.join(last,row);
      if(y<-.8||y>.8){
        const end=fruit.point(p.clone().addScaledVector(up,Math.sign(y)*s*1.38),base);
        row.forEach((j,i)=>{const next=row[(i+1)%rowCount];if(y<0)fruit.tri(end,j,next);else fruit.tri(end,next,j);});
      }
      last=row;
    }
  }
  // A canopy is built from irregular overlapping billows. Colour transitions
  // from cool inner leaf shadows to dusty yellow-green in the upper shoots.
  function bough(x,y,z,rx,ry,rz,tint,bearing){
    const p=V(x,y,z),n=12,phase=r()*tau;
    const shadow=C(0x1f493a),sun=mix(C(tint),C(0x588b74),.32).multiplyScalar(.78);
    const lum=t=>mix(shadow,sun,clamp((t+.83)/1.83));
    const axes=Array.from({length:n},()=>rand(.78,1.17));
    const surface=(angle,h,scale=1)=>{
      const f=scale*Math.sqrt(1-h*h);
      return V(x+rx*f*Math.cos(angle),y+ry*h,z+rz*f*Math.sin(angle));
    };
    let last;
    const heights=[-.87,-.54,-.05,.37,.754,.919];
    const lattice=[];
    for(const [j,h] of heights.entries()){
      const vertices=[];
      const row=axes.map((a,i)=>{
        const t=h+rand(-.07,.07);
        const pt=surface(phase+tau*(i+.24*(j%2))/n,t,a*rand(.82,1.14));
        vertices.push(pt);
        const c=lum(t).multiplyScalar(rand(.66,1.26));
        return crown.point(pt,c,i/n,t*.5+.5);
      });
      lattice.push(vertices);
      if(last)crown.join(last,row);
      if(!j||j===5){
        const id=crown.point(p.clone().addScaledVector(up,Math.sign(h)*ry),lum(h));
        row.forEach((v,i)=>{const k=row[(i+1)%n];if(!j)crown.tri(id,v,k);else crown.tri(id,k,v);});
      }
      last=row;
    }
    const sprays=Math.floor(90*rx);
    for(let i=0;i<sprays;i++){
      // Bind each spray to an actual canopy edge, even in the scalloped valleys.
      const t=rand(-.71,1), k=i*5%n;
      const j=Math.min(heights.length-1,heights.findIndex(h=>t<h)<0?heights.length-1:heights.findIndex(h=>t<h));
      const f=clamp((t-heights[j-1])/(heights[j]-heights[j-1]));
      const v=mix(lattice[j-1][k],lattice[j][k],f).lerp(p,.104);
      const a=Math.atan2(v.z-z,v.x-x);
      const c=lum(t).lerp(C(0xa5bc80),rand(.02,.21)).multiplyScalar(rand(.92,1.16));
      const length=rand(.164,.259);
      for(const s of [-1,0,1]){
        const dir=radial(a+s*rand(.48,.91),.29+rand(-.27,.26));
        leaf(v,dir,length*rand(.85,1.24),rand(.033,.055),c,rand(-.57,.57));
      }
    }
    if(bearing===null)return;
    for(let g=0;g<2;g++){
      const a=bearing+g*rand(.78,1.31);
      const src=surface(a,-.37,.49);
      const elbow=surface(a,-.478,1.04);
      const v=elbow.clone().addScaledVector(radial(a,-.76),.079);
      const stalk=[src,elbow,v].map((pt,i)=>[pt.x,pt.y,pt.z,[.013,.012,.007][i]]);
      limb(stalk,5,0,.76);
      for(const s of [-1,1])leaf(elbow,radial(a+s*1.12,.06),.233,.039,lum(.32),s*.65);
      const green=r()>.65;
      for(let j=0;j<2;j++){
        const dest=v.clone().addScaledVector(radial(a+1.57),j?-.043:.035);
        dest.y-=j?.108:.067;
        limb([[v.x,v.y,v.z,.007],[dest.x,dest.y+.023,dest.z,.004]],4,0,.9);
        olive(dest,rand(.035,.043),green&&!(j===1&&x>1));
      }
    }
  }
  bough(-1.581,2.131,.175,.646,.396,.55,0x899f48,1.45);
  bough(-1.24,2.365,.37,.578,.395,.509,0x8fa951,null);
  bough(-1.905,2.141,.028,.412,.288,.415,0x859d4d,2.82);
  bough(-1.178,2.048,.799,.423,.276,.383,0x99aa52,.54);
  bough(-1.196,2.709,-.578,.647,.409,.587,0x98af57,1.19);
  bough(-1.557,2.578,-.802,.475,.323,.454,0x779954,3.09);
  bough(-.188,2.39,-1.184,.723,.469,.605,0x829d44,4.16);
  bough(.451,2.291,-1.105,.551,.38,.497,0x81954a,5.02);
  bough(-.461,3.105,-.35,.77,.502,.626,0x91a951,2.21);
  bough(.101,3.271,-.394,.652,.416,.616,0xa9b956,4.45);
  bough(-.242,3.131,.151,.572,.387,.513,0x9aaf4d,.66);
  bough(.603,3.013,-.654,.579,.411,.49,0x7f9d4e,null);
  bough(1.251,2.652,-.173,.606,.437,.586,0x8aab55,.19);
  bough(1.625,2.421,-.373,.532,.368,.531,0x759355,4.24);
  bough(.893,2.711,-.544,.5,.36,.482,0x96a847,null);
  bough(1.739,2.045,.434,.53,.341,.507,0x98a447,.036);
  bough(1.299,2.118,.741,.502,.358,.432,0x829e4a,1.07);
  bough(.283,2.422,1.074,.6,.444,.529,0x9cae58,.117);
  bough(-.148,2.378,1.021,.413,.317,.463,0x789a57,1.698);
  bough(.633,2.259,1.298,.411,.286,.358,0x8ea947,.887);
  for(const b of [wood,crown,tips,fruit])b.finish();
  return group;
}
