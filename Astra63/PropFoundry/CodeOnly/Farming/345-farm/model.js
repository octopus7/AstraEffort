import * as THREE from 'three';

// 농부의 괭이 • stored on the cutting edge and the heel of the haft.
// The hoe faces +Z. The handle is oval in section and wedged through its eye.
export const view = [-.84,.91,1.4];

const {sin,cos,abs,pow,PI} = Math;
const TAU=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const clamp=x=>Math.max(0,Math.min(1,x));
const tint=(a,b,t)=>C(a).lerp(C(b),clamp(t));

class Brush {
  xyz=[]; uv=[]; color=[]; index=[];
  p(pos,c,u=pos.x,v=pos.y) {
    this.color.push(c.r,c.g,c.b);
    this.uv.push(u,v);
    return this.xyz.push(pos.x,pos.y,pos.z)/3-1;
  }
  quad(a,b,d,e,flip=false) {
    if(flip) this.index.push(d,b,a,d,e,b);
    else this.index.push(a,b,d,b,e,d);
  }
  strip(m,n,sample,flip=false) {
    const offset=this.xyz.length/3;
    for(let j=0;j<=n;j++) for(let i=0;i<=m;i++) {
      const [p,c]=sample(i/m,j/n,i,j);
      const k=this.p(p,c,i/m,j/n);
      if (k-offset>m && i>0) this.quad(k-m-2,k-m-1,k-1,k,flip);
    }
  }
  addTo(group,name,metalness=0,roughness=.74,sides=false) {
    const geom=new THREE.BufferGeometry();
    for(const [id,attr,num] of [['position',this.xyz,3],['color',this.color,3],['uv',this.uv,2]])
      geom.setAttribute(id,new THREE.Float32BufferAttribute(attr,num));
    geom.setIndex(this.index);
    geom.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true,
      side:sides?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geom,mat);
    mesh.name=name;
    group.add(mesh);
  }
}

export function createProp() {
  const group=new THREE.Group();
  group.name='농부의 괭이';
  let seed=34523;
  const rand=()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
  const range=(a,b)=>a+(b-a)*rand();
  const ash=new Brush(), grain=new Brush(), iron=new Brush(), edge=new Brush();
  const leather=new Brush(), thread=new Brush(), brass=new Brush();

  // Slight draw-knife bow and two subtle palm swells in the ash.
  const rise=z=>.0315+.218*(z+.754)+.009*sin((z+.754)*4.7);
  const center=z=>.008*sin((z+.75)*4.9);
  const oval=(z,angle,r,ratio=1.12) => V(
    center(z)+r*cos(angle),rise(z)+ratio*r*sin(angle)*.978,z-.208*ratio*r*sin(angle)
  );
  function loft(batch,profile,n,paint,ratio=1.12) {
    const rings=[];
    for(const [j,[z,r]] of profile.entries()) {
      const row=[];
      for(let i=0;i<n;i++) {
        const a=i*TAU/n;
        row.push(batch.p(oval(z,a,r,ratio),paint(z,a,j,i),i/n,j/(profile.length-1)));
      }
      if(j>0) {
        const prev=rings[j-1];
        for(let i=0;i<n;i++) {
          const k=(i+1)%n;
          batch.quad(prev[i],prev[k],row[i],row[k]);
        }
      }
      rings.push(row);
    }
    return rings;
  }
  function endGrain(z,r,front) {
    const n=32;
    const c=front?'#c48748':'#93572c';
    const disk=[[z,r],[z,r*.96],[z,r*.83],[z,r*.75],[z,r*.62],[z,r*.58],[z,r*.41],[z,r*.35],[z,r*.05]];
    if(!front) disk.reverse();
    const rings=loft(ash,disk,n,(z,a,j)=>C(c).multiplyScalar((j%2?.75:1.12)+.09*sin(a*3+j)));
    const pole=ash.p(oval(z,0,0),C(c));
    for(let i=0;i<n;++i) {
      const k=(i+1)%n, loop=rings[front?rings.length-1:0];
      if(front) ash.index.push(pole,loop[i],loop[k]);
      else ash.index.push(pole,loop[k],loop[i]);
    }
  }
  const haft=[
    [-.765,.021],[-.763,.025],[-.758,.0278],[-.747,.028],[-.73,.026],[-.706,.0233],
    [-.679,.0225],[-.64,.0222],[-.57,.022],[-.49,.022],[-.448,.0225],[-.412,.0236],
    [-.38,.0237],[-.32,.0229],[-.26,.0222],[-.195,.0218],[-.13,.0219],[-.06,.0221],
    [.006,.0228],[.065,.0234],[.13,.0243],[.205,.0248],[.259,.0256],[.31,.0264],
    [.347,.0275],[.396,.0295],[.434,.03],[.481,.0305],[.51,.0315],[.534,.0318],
    [.573,.0321],[.59,.032],[.598,.031],[.603,.028]
  ];
  function radius(z) {
    for(let i=1;i<haft.length;i++) {
      const [zo,r0]=haft[i-1], [z1,r1]=haft[i];
      if(z<=z1) return r0+(r1-r0)*clamp((z-zo)/(z1-zo));
    }
    return .028;
  }
  loft(ash,haft,32,(z,a,j)=>{
    const w=.48+.21*sin(a*3+z*2.6)+.11*sin(a*8+z*5)+.13*cos(13*a-4*z)+range(-.05,.05);
    const light=z<-.71 || z>.32 ? .73 : 1;
    return tint('#753d20','#df9546',w).multiplyScalar(light*(j===1?1.2:1));
  });
  endGrain(-.765,.021,false);
  endGrain(.603,.028,true);
  for(let k=0;k<69;k++) {
    const a=range(0,TAU), z0=range(-.43,.25), len=Math.min(range(.05,.35),.393-z0);
    const width=range(.012,.055);
    const hue=k%3===0?'#e9aa60':'#844b25';
    grain.strip(1,10,(u,t)=>{
      const z=z0+len*t;
      const theta=a+.056*sin(t*3.72+k)+width*(u-.5)*(.05+sin(t*PI));
      return [oval(z,theta,radius(z)+.00013),C(hue).multiplyScalar(.82+.17*t)];
    });
  }
  // Short grain rings are laid onto the curved handle rather than a flat card.
  for(const [z0,a] of [[-.201,2.21],[.19,1.01],[.032,3.34],[-.346,5.42]]) {
    for(let j=0;j<3;j++) {
      const scale=.44+j*.29;
      grain.strip(18,1,(u,t)=>{
        const a1=TAU*u, z=z0+.044*cos(a1)*(scale+.041*t);
        return [oval(z,a+.205*sin(a1)*(scale+t*.08)+.04*sin(a1*3),radius(z)+.00026),C('#734022')];
      });
    }
  }

  // Russet hide at the grip, a shorter piece of faded blue cloth by the head.
  function binding(z0,z1,thickness,low,high,wraps) {
    const profile=[];
    for(let i=0;i<=wraps*4;i++) {
      const z=z0+(z1-z0)*i/(wraps*4);
      const roll=[0,.0009,.001,.0007][i%4];
      profile.push([z,radius(z)+thickness+roll]);
    }
    profile.unshift([z0-.001,radius(z0)-.0009]);
    profile.push([z1+.001,radius(z1)-.0009]);
    loft(leather,profile,20,(z,a,j)=>tint(low,high,.52+.14*cos(a*2+z*3)+.1*sin(j)).multiplyScalar(j%4===1?.61:1));
    // One continuous, slightly overlapping spiral binding.
    thread.strip(4,wraps*22,(u,t)=>{
      const z=z0+.004+(z1-z0-.008)*t+(u-.5)*.0047;
      const h=thickness+.00063+.00137*sin(u*PI);
      return [oval(z,t*TAU*wraps,h+radius(z)),tint(low,high,.24+.55*sin(u*PI))];
    });
  }
  binding(-.689,-.45,.0038,'#52261c','#a9582b',8);
  binding(.342,.447,.0042,'#153a39','#368384',6);
  // Waxed flax served around the ends of both grips.
  function lash(z,count,r0,side=1) {
    const list=[[z-.0027,radius(z)-.0003]];
    for(let i=0;i<count;i++) {
      const p=z+i*.0053;
      const w=radius(p)+r0;
      list.push([p-.00265,w-.0026],[p-.0019,w-.0005],[p,w+.0005],[p+.0019,w-.0005]);
    }
    const end=z+(count-1)*.0053+.00265;
    list.push([end,list[list.length-1][1]-.003],[end,radius(end)-.0003]);
    loft(thread,list,24,(z,a,j,i)=>tint('#8c572a','#dfae5a',(.56+.19*sin(i*3+side*j))*(j%4===0?.31:1)));
  }
  lash(-.695,4,.0067); lash(-.46,5,.0069,-1);
  lash(.339,3,.0072); lash(.43,5,.0074,-1);

  // Long blacksmith's eye, with raised rims, closely fitted around the wood.
  const eye=[
    [.451,.029],[.450,.039],[.454,.044],[.461,.0455],[.467,.042],[.483,.041],
    [.495,.046],[.521,.049],[.548,.048],[.567,.046],[.573,.048],[.579,.047],
    [.584,.043],[.584,.0315]
  ];
  const ironTone=['#312b28','#563e2f','#91a4aa','#778188','#394851','#354550','#526574',
    '#68767b','#596469','#574b42','#7c898b','#9eada6','#66787f','#423734'];
  loft(iron,eye,24,(z,a,j)=>C(ironTone[j]).multiplyScalar(.87+.096*cos(a*3)+range(-.07,.09)));
  loft(brass,[[.467,.040],[.47,.043],[.475,.043],[.477,.041]],24,
    (z,a,j)=>C(['#714323','#ca8343','#b77036','#654423'][j]).multiplyScalar(.92+.12*cos(a*3)));
  // Hammered steel wedge in the exposed end grain.
  iron.strip(4,6,(u,t)=>{
    const x=(u-.5)*.008, dy=(t-.5)*.049;
    return [V(center(.603)+x+dy*.24, rise(.603)+dy, .6033-dy*.213+.002*sin(u*PI)*sin(t*PI)),
      tint('#3d4143','#99a3a1',sin(u*PI))];
  });

  // Hammered shank, widening out of the socket into the thickened blade spine.
  const neck=[
    [.308,.513,.037,.047],[.280,.515,.036,.044],[.254,.516,.031,.035],
    [.235,.524,.030,.031],[.212,.536,.036,.034],[.191,.547,.046,.032],
    [.174,.556,.048,.028],[.156,.565,.037,.022],[.141,.574,.026,.017],
    [.125,.580,.012,.008],[.118,.585,.005,.003]
  ];
  iron.strip(18,neck.length-1,(u,t,i,j)=>{
    const [h,z,rx,rz]=neck[j],a=u*TAU;
    return [V(center(z)+rx*cos(a),h,z+rz*sin(a)),tint('#314047','#75878f',.46+.21*sin(a*3)+t*.2)];
  });

  // Broad, shallow dish, with a fuller down the front and a slightly nicked edge.
  // Height, half-width, depth, thickness, crown of central rib, face colour.
  const blade=[
    [0,.174,.637,.0009,.0000,'#aab7b6'],
    [.004,.180,.637,.002,.0000,'#d8ded4'],
    [.014,.181,.633,.003,.0001,'#b5c2c0'],
    [.022,.181,.629,.004,.0002,'#93a5a4'],
    [.029,.180,.626,.0048,.0007,'#576f7b'],
    [.041,.178,.621,.005,.001,'#526473'],
    [.077,.171,.604,.0055,.003,'#475d69'],
    [.112,.166,.588,.006,.008,'#3b505f'],
    [.145,.158,.573,.0067,.013,'#40525e'],
    [.163,.151,.563,.007,.015,'#53636b'],
    [.174,.142,.557,.0074,.017,'#626d6b'],
    [.181,.126,.552,.0076,.019,'#7c7d73'],
    [.184,.089,.549,.008,.020,'#626a69'],
    [.192,.059,.544,.008,.021,'#434f59'],
    [.207,.030,.537,.009,.022,'#495b62']
  ];
  const cuts=[-1,-.973,-.911,-.85,-.817,-.792,-.743,-.67,-.57,-.463,-.36,-.25,-.17,-.093,-.041,0,
    .041,.093,.17,.25,.34,.415,.449,.482,.56,.66,.74,.79,.83,.9,.966,1];
  const loops=[];
  for(const side of [1,-1]) {
    const ring=[];
    for(const [j,[y,w,z,th,rib,col]] of blade.entries()) {
      const row=[];
      for(const [i,x] of cuts.entries()) {
        const nick=(i===4?.005:i===22?.004:i===27?.002:0)*clamp(1-j*.51);
        const scuff=(.0012*(1+sin(x*13))+.0008*cos(x*35))*clamp((.045-y)*67);
        const h=y+.009*x*x+nick+scuff+.003*abs(x)*(j>=10?1:0);
        const bulge=pow(Math.max(0,1-abs(x)*2.8),1.65);
        const p=V(center(.58)+x*w,h,z-.017*x*x+side*(th+(side>0?1:.24)*rib*bulge));
        const scale=.93+.06*cos(14*x+y*41)+range(-.053,.058);
        const tone=C(col).multiplyScalar(scale);
        const patina=clamp((abs(x)-.61)*2.31+sin(x*41+y*58)*.36)*clamp((y-.021)*17);
        tone.lerp(C('#96522f'),patina*.73);
        if(i===0 || i===cuts.length-1) tone.lerp(C('#a6ada6'),.49);
        if(i===15 && side>0 && j>6) tone.lerp(C('#899594'),.38);
        if(j===4) tone.lerp(C('#a3b5b4'),.55*rand());
        row.push({p,tone});
      }
      ring.push(row);
    }
    loops.push(ring);
    const panel=(batch,start,stop)=>{
      batch.strip(cuts.length-1,stop-start,(u,t,i,j)=>{
        const {p,tone}=ring[j+start][i]; return [p,tone];
      },side<0);
    };
    panel(edge,0,4);
    panel(iron,4,blade.length-1);
  }
  const lastJ=blade.length-1,lastI=cuts.length-1;
  function rim(axis,idx,flip) {
    iron.strip(axis?lastJ:lastI,1,(u,t,i,j)=>{
      const {p,tone}=axis?loops[j][i][idx]:loops[j][idx][i];
      return [p,tone.clone().multiplyScalar(.88)];
    },flip);
  }
  rim(0,0,true); rim(0,lastJ,false); rim(1,0,false); rim(1,lastI,true);
  // Occasional honing marks and fine drag lines on both faces.
  for(let n=0;n<45;n++) {
    const side=n%4?1:-1;
    const x0=range(-.154,.154), y0=range(.009,.069), length=range(.014,.059), drift=range(-.012,.012);
    const color=n%3? '#99a5a5':'#3b4e54';
    grain.strip(1,5,(u,t)=>{
      const y=y0+t*length;
      const x=x0+(u-.5)*range(.0004,.001)*(.11+sin(t*PI))+drift*t;
      let j=1;
      while(j<lastJ && blade[j][0]<y) ++j;
      const a=blade[j-1],b=blade[j],f=clamp((y-a[0])/(b[0]-a[0]));
      const lerp=k=>a[k]+(b[k]-a[k])*f;
      const dx=x/lerp(1),crest=pow(Math.max(0,1-abs(dx)*2.8),1.65);
      return [V(center(.58)+x,y+.009*dx*dx,lerp(2)-.017*dx*dx+
        side*(lerp(3)+(side>0?1:.24)*lerp(4)*crest+.0002)),C(color)];
    });
  }
  ash.addTo(group,'Oiled ash • oval drawknife haft');
  grain.addTo(group,'Wood grain and fine tool marks',.12,.77,true);
  leather.addTo(group,'Russet grip and faded indigo binding');
  thread.addTo(group,'Hide seam and waxed flax whipping',0,.89,true);
  iron.addTo(group,'Hammered iron • blue oxide and rust',.54,.54);
  edge.addTo(group,'Polished steel • sharpened bevel',.65,.38);
  brass.addTo(group,'Brazed ferrule seam',.54,.56);
  const box=new THREE.Box3().setFromObject(group);
  const pivot=box.getCenter(new THREE.Vector3());
  for(const mesh of group.children) mesh.geometry.translate(-pivot.x,-box.min.y,-pivot.z);
  return group;
}
