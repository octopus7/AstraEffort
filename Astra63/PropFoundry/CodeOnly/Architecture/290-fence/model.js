import * as THREE from 'three';

// 목책 모서리. The corner post is the pivot at (0,0,0). The two runs
// terminate at x=-2 m and z=-2 m. Max height 1.20 m. Each rail is
// 13.6 x 8.2 cm, centred at y=.285/.746 m, offset 10.1 cm outwards.
export const view=[.692,.657,1];

// Eight cuts through figured oak. The rings part around old knots.
function oak() {
  const w=512,h=256,data=new Uint8Array(w*h*4);
  const {sin,cos,exp,abs,sqrt,pow,min,max}=Math;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
    const seed=Math.floor(i/64);
    const x=(i%64-31.5)/64,t=j/255;
    const dx=x-.25*cos(seed*3.58),dy=(t-.5-.33*sin(seed*1.66+.7))*4.88;
    const r2=dx*dx+.46*dy*dy;
    const swell=exp(-13*r2);
    const k=seed*15.391;
    const tr=x+.028*sin(13*t+k)+.011*sin(26*t+1.7*k)+.004*sin(65*t+38*x)
      +.182*swell*Math.tanh(dx*11);
    const p=tr*41.55+k+sin(18*tr+k)+.44*sin(t*18+7*tr+k);
    const ray=pow(.5+.5*cos(p*1.97),7);
    const plate=pow(.5+.5*cos(p*.51),4);
    const r=sqrt(r2+.0001);
    const core=exp(-311*r2);
    const knot=exp(-34*r2)*sin(105*r+.52*cos(41*dy));
    const pores=cos(p*4.21+3*sin(t*18+tr*28));
    const checks=exp(-abs(dx+.01*sin(38*t+k)+.013*sin(t*21+2*k))*127)*exp(-1.6*dy*dy);
    const value=216+18*sin(p*.38)+16*plate-48*ray+7*pores-108*core+39*knot-95*checks;
    const q=4*(i+w*j);
    data[q]=max(24,min(255,value+6));
    data[q+1]=max(22,min(255,value));
    data[q+2]=max(20,min(255,value-9));
    data[q+3]=255;
  }
  const t=new THREE.DataTexture(data,w,h);
  t.name='Hand-hewn oak • flowing quarter grain';
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.needsUpdate=true;
  return t;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='목책 모서리';
  const {sin,cos,PI,abs,min,max}=Math;
  const C=c=>new THREE.Color(c);
  const tint=(c,l)=>c.clone().multiplyScalar(l);
  let state=290341;
  function random(a=0,b=1) {
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return a+(b-a)*state/4294967296;
  }
  let axis=0;
  const geo=[];
  function finish(name,roughness,metalness=0,map=null) {
    const material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    const pos=[],uv=[],color=[],ix=[];
    const b={
      point(p,c,u=0,v=0) {
        const [x,y,z]=p;
        if(axis===1)pos.push(z*.01,y*.01,-x*.01);
        else pos.push(x*.01,y*.01,z*.01);
        uv.push(u,v);color.push(c.r,c.g,c.b);return pos.length/3-1;
      },
      tri(a,b,c){ix.push(a,b,c)},
      quad(a,b,c,d){ix.push(a,b,c,a,c,d)},
      build() {
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
        g.setIndex(ix);g.computeVertexNormals();
        const mesh=new THREE.Mesh(g,material);mesh.name=name;root.add(mesh);
      }
    };
    geo.push(b);
    return b;
  }
  const grain=oak();
  const timber=finish('Weathered oak • palings and arrises',.84,0,grain);
  const cuts=finish('Exposed heartwood • axe facets',.74,0,grain);
  const iron=finish('Hammered iron • blued straps and nail heads',.53,.53);
  const crack=finish('Weather checks • timber splits',.92);

  // Eight-sided rectangular sections let differently worn corners keep
  // their own bevels while the grain follows each length of wood.
  function ring(w,d,b) {
    return [[-w+b,d],[w-b,d],[w,d-b],[w,-d+b],[w-b,-d],[-w+b,-d],[-w,-d+b],[-w,d-b]];
  }
  function cap(batch,pts,col,top) {
    const ids=pts.map((p,i)=>batch.point(p,tint(col,i%3===0?.9:1),
      .056+.049*sin(i*PI/4),.36+.11*cos(i*PI/4)));
    for(let i=1;i<7;i++) {
      if(top)batch.tri(ids[0],ids[i],ids[i+1]);
      else batch.tri(ids[0],ids[i+1],ids[i]);
    }
  }
  function skin(batch,layers,base,start=0,end=layers.length-1) {
    for(let i=0;i<8;i++) {
      const shade=i%2===0?[1,.94,.95,.98][i/2]:1.16;
      const strip=Math.floor(random(0,8));
      let last;
      for(let j=start;j<=end;j++) {
        const level=layers[j], ids=[];
        for(let k=0;k<2;k++) {
          const f=(i+k)%8;
          const factor=typeof level.l==='number'?level.l:level.l[f];
          const col=tint(base,factor*shade);
          if(level.moss)col.lerp(C(0x40482a),level.moss);
          ids.push(batch.point(level.pts[f],col,(strip+.028+.944*k)/8,
            .018+.964*level.v));
        }
        if(last)batch.quad(last[0],last[1],ids[1],ids[0]);
        last=ids;
      }
    }
  }
  function paling(center,half,depth,tip,seed,main=false) {
    const shade=main?C(0x865135):C(0x71422a).lerp(C(0xbf8349),random(.09,.78));
    const z0=main?0:random(-.22,.26);
    const swing=main?0:random(-2.21,2.21);
    const limb=main?0:random(-.38,.41);
    const angle=main?0:random(-.047,.047);
    const topCut=main?108.6:max(88,tip-random(13.3,20.4));
    const drift=main?0:random(-3.07,3.07);
    const cutSkew=main?0:random(-2.69,2.78);
    const notch=main?0:random(.52,2.47);
    const stock=ring(half,depth,main?2.26:random(1.56,3.09));
    const bands=[[0,.99,.41,.44],[4,1,.57,.26],[12,1.008,.82,.06],
      [19.6,1.014,.94,0],[24,1,.88,0],[29,1,.66,0],[36,1.004,.86,0],
      [44,1,1.02,0],[58,1.01,1.03,0],[66,1.006,.97,0],[71,1,.79,0],
      [76,1,.72,0],[82.2,1,.89,0],[topCut,1.006,1.08,0]];
    const apex=main?[[112.4,.95,1,0],[118.9,.44,1.18,0],[120,.34,1.25,0]]:
      [[topCut+(tip-topCut)*.46,.624,.98,0],[tip-1.32,.22,1.18,0],[tip,.138,1.26,0]];
    const levels=[];
    for(const [j,[y,s,l,moss]] of [...bands,...apex].entries()) {
      const a=y/tip;
      const points=[],tints=[];
      const k=max(0,(y-topCut)/(tip-topCut));
      for(const [i,[x,z]] of stock.entries()) {
        const offset=main?0:.16*sin(seed+i*4.3+y*.097)+.075*cos(seed+11*i+y*.24);
        const axe=j>bands.length-1&&!main?.141*sin(seed+i*3.22+k):0;
        const xx=(x+offset)*s*(1+axe),zz=(z+offset)*s*(1-axe);
        const lean=main?0:swing*(a-.43)+.36*sin(8.9*a+seed);
        const X=center+lean+xx*cos(angle)+zz*sin(angle)+drift*k;
        const Z=z0+limb*(a-.5)+zz*cos(angle)-xx*sin(angle);
        let h=y;
        if(j===bands.length-1)h+=cutSkew*x/half+notch*sin(i*1.91+seed);
        if(j===bands.length)h+=cutSkew*.46*x/half;
        points.push([X,h,Z]);
        tints.push((i===0||i===1?l:j===0?l:Math.max(l,.82))*(1+.102*sin(seed+i*3.17)));
      }
      levels.push({pts:points,l:tints,moss,v:a});
    }
    skin(timber,levels,shade,0,bands.length-1);
    const honey=main?C(0xb47b42):C(0xad692e).lerp(C(0xe5af66),random(.03,.71));
    skin(cuts,levels,honey,bands.length-1);
    cap(cuts,levels.at(-1).pts,tint(honey,1.19),true);
    cap(timber,levels[0].pts,tint(shade,.36),false);
    if(!main) {
      // Hairline splits at the root and the break of the chisel cut.
      for(const [idx,direction] of [[0,1],[bands.length-1,-1]]) {
        const a=random(.12,.83),n=direction>0?3:2;
        let last;
        for(let j=0;j<=n;j++) {
          const row=levels[idx+j*direction].pts;
          const u=a+sin(seed+j*4.6)*.03;
          const w=(.036-.033*j/n)*.5;
          const ids=[];
          for(const f of [u-w,u+w]) {
            const q=row[0].map((x,i)=>x*(1-f)+row[1][i]*f);
            q[2]+=.051;
            ids.push(crack.point(q,C(j===0?0x4c281b:0x73432b),f,j/n));
          }
          if(last) {
            if(direction>0)crack.quad(last[0],last[1],ids[1],ids[0]);
            else crack.quad(ids[0],ids[1],last[1],last[0]);
          }
          last=ids;
        }
      }
    }
  }
  const blue=C(0x424653);
  function collar(base) {
    const heights=[[-6.76,15.49,.64],[-6.09,16.55,1.13],[-5.58,16.71,1.41],
      [-4.77,16.61,1.04],[4.88,16.62,.96],[5.63,16.79,1.46],[6.18,16.63,1.34],[6.75,15.51,.87]];
    const layers=heights.map(([y,r,l],i)=>({
      pts:ring(r,r,2.72).map(([x,z])=>[x,y+base,z]),v:i/7,l
    }));
    skin(iron,layers,blue);
  }
  function rail(y) {
    const left=axis?14.9:-200,right=axis?200:-14.9;
    const levels=[];
    const chips=axis===0?[.16,.51,.723]:[.18,.68,.853];
    const breaks=Array.from({length:17},(_,i)=>i/16);
    for(const at of chips)breaks.push(at-.021,at,at+.018);
    breaks.sort((a,b)=>a-b);
    for(const u of breaks) {
      const x=left+(right-left)*u;
      const rise=(.43*sin(7*u+y)+.24*cos(13*u))*sin(PI*u);
      const pts=ring(6.8,4.1,1.09).map(([a,z],k)=>{
        const chip=chips.indexOf(u);
        const edge=((chip+(y<50?1:0))%2)?0:1;
        const gouge=chip>=0&&(k===edge||k===(edge===0?7:2))?1.19+.47*sin(x):0;
        return [x,y-a+rise+.231*sin(k+x*.31)*sin(PI*u)+(edge?-1:1)*gouge,
          10.1+z+.22*sin(11*u+k*.48)*sin(PI*u)-gouge*.67];
      });
      levels.push({pts,v:u,l:[1.13,.84,.82,.81,.75,.89,1,1.07]});
    }
    const shade=C(y<50?0xb16a37:0xbf7941);
    skin(timber,levels,shade);
    cap(cuts,levels[0].pts,C(0xc98f54),false);
    cap(cuts,levels.at(-1).pts,C(0xc98f54),true);
  }
  function nail(x,y,z,size=1) {
    // Dark upset edge, raised octagonal head, and a small polished crown.
    let prev;
    const n=8,shift=random(0,2);
    for(const [radius,d,hue] of [[1.51,-.61,0x251f20],[1.64,.19,0x443333],
      [1.14,.34,0x232938],[1.11,.94,0x59626c],[.77,1.16,0x999a91]]) {
      const row=[];
      for(let j=0;j<n;j++) {
        const a=j*2*PI/n+shift;
        const px=x+size*radius*cos(a),py=y+size*radius*sin(a);
        row.push(iron.point([px,py,z+size*d],tint(C(hue),1+.21*sin(a)),j/n,d/2+.31));
      }
      if(prev)for(let j=0;j<n;j++) {
        const k=(j+1)%n;iron.quad(prev[j],prev[k],row[k],row[j]);
      }
      prev=row;
    }
    const top=iron.point([x,y,z+1.27*size],C(0x777974),.5,.5);
    for(let j=0;j<n;j++)iron.tri(prev[j],prev[(j+1)%n],top);
  }
  function lug(y) {
    const sign=axis?1:-1;
    const ht=[[10.1,4.1,16.49],[14.26,4.1,16.49],[17.76,4.1,15.49],
      [30.2,4.1,15.49],[33.57,2.9,15.49],[34.46,1.71,15.48]];
    if(!axis)ht.reverse();
    const levels=ht.map(([u,w,d],j)=>({
      pts:ring(w,.81,.55).map(([a,q])=>[u*sign,y-a,d+q-.38]),
      v:j/(ht.length-1),l:1.3
    }));
    skin(iron,levels,blue);
    cap(iron,levels[0].pts,blue,false);
    cap(iron,levels.at(-1).pts,blue,true);
    nail(25.42*sign,y,15.97,1.28);
    nail(0,y,16.71,1.47);
  }
  paling(0,15.8,15.8,120,3.15,true);
  for(const y of [28.5,74.6])collar(y);
  for(axis=0;axis<2;axis++) {
    const centers=[];
    for(let i=0;i<8;i++) {
      const d=(26.03+i*23.06+random(-.59,.59))*(axis?1:-1);
      centers.push(d);
      const peak= [111.6,104.8,115.8,109.2,103.3,113.7,110.6,116.6][(i+axis*3)%8];
      paling(d,random(7.41,9.78),random(6.44,8.09),peak+random(-1.6,1.64),random(0,13));
    }
    for(const y of [28.5,74.6]) {
      rail(y);lug(y);
      for(let i=1;i<centers.length;i++)nail(centers[i]+random(-1.11,1.11),y+random(-.58,.58),14.3,random(.86,1.12));
    }
  }
  for(const b of geo)b.build();
  return root;
}
