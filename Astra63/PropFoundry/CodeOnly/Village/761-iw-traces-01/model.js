import * as THREE from 'three';

export const view=[.48,1.04,1];
const V=(...p)=>new THREE.Vector3(...p);
const C=c=>new THREE.Color(c);
const TAU=2*Math.PI;
const {sin,cos,abs,pow}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));

// Red and buff cotton duck. The repeat is a pair of panels, with a woven
// grain, two rows of stitching and narrow ochre selvedges.
function duck(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'),n=384;
  canvas.width=canvas.height=n;
  let s=1903;
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const ctx=canvas.getContext('2d'),img=ctx.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const t=x%(n/2),w=Math.min(t,n/2-t);
    const base=x<n/2?[163,55,39]:[224,188,137];
    let rgb=w<2?[94,53,33]:w<5?[184,123,63]:base;
    if(w===11||w===12)rgb=x<n/2?[204,125,70]:[162,112,72];
    if(w>=6&&w<8&&y%8<5)rgb=[237,192,130];
    const shade=.947+.028*cos(TAU*y/16)+.017*sin(TAU*x/6)+
      .037*cos(TAU*x/64+sin(TAU*y/96))+.104*(rand()-.5);
    const at=(x+y*n)*4;
    for(let i=0;i<3;i++)img.data[at+i]=rgb[i]*shade;
    img.data[at+3]=255;
  }
  ctx.putImageData(img,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.name='Sewn awning stripe and twill';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=8;
  return map;
}

export function createProp(){
  const group=new THREE.Group();
  group.name='Rain-laden market awning';
  function batch(name,roughness=.87,metalness=0,extra={}){
    return {p:[],uv:[],c:[],idx:[],mat:new THREE.MeshStandardMaterial({
      name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide,...extra
    })};
  }
  const map=duck();
  const wood=batch('Linseed-oiled ash poles and knee braces',.69);
  const metal=batch('Bottle-green cast sockets',.46,.41);
  const brass=batch('Warm brass eyelets and retaining pins',.38,.69);
  const canvas=batch('Waxed striped duck | softened by rain',.81,0,{map});
  const tape=batch('Waxed hems, green braid and leather corner patches');
  const water=batch('Rainwater | silver sky and reflected cloth',.18,.11,{transparent:true,opacity:.805,depthWrite:false});
  const ripples=batch('Ring wave highlights',.19,.08);
  const flotsam=batch('Windblown amber leaves');
  const drop=batch('Water beads on the valance',.16,.12);
  function add(b,p,col,u,v){
    b.p.push(...p.toArray());b.c.push(...col.toArray());b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function finish(b){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name;
    group.add(mesh);
  }
  function bridge(b,prev,row,reverse=false){
    for(let j=1;j<row.length;j++){
      if(reverse)b.idx.push(prev[j-1],row[j-1],prev[j],prev[j],row[j-1],row[j]);
      else b.idx.push(prev[j-1],prev[j],row[j-1],prev[j],row[j],row[j-1]);
    }
  }

  // Turned fittings and tapered spars use longitudinal UVs. Cross-sections
  // are distances along the local axis, radius and coat colour.
  let part=0;
  function lathe(b,base,axis,profile,sides=10){
    const t=axis.clone().normalize();
    const ex=(abs(t.z)>.91?V(1,0,0):V(0,0,1)).cross(t).normalize(),ez=t.clone().cross(ex);
    const phase=part++*.723;
    let last;
    for(let j=0;j<profile.length;j++){
      const [d,r,color]=profile[j],center=base.clone().addScaledVector(t,d);
      const row=[];
      for(let i=0;i<=sides;i++){
        const a=i*TAU/sides;
        const p=center.clone().addScaledVector(ex,cos(a)*r).addScaledVector(ez,sin(a)*r);
        const shade=b===wood ? .96+.16*cos(4*a+phase+d*.8)+.09*sin(a*7+phase) : .98+.048*cos(a*4+phase);
        row.push(add(b,p,C(color).multiplyScalar(shade),i/sides,d/(profile.at(-1)[0]-profile[0][0])));
      }
      if(last)bridge(b,last,row);
      if(j===0||j===profile.length-1){
        const k=add(b,center,C(color),.5,.5);
        for(let i=0;i<sides;i++){
          const a=i*TAU/sides;
          const p=center.clone().addScaledVector(ex,cos(a)*r).addScaledVector(ez,sin(a)*r);
          add(b,p,C(color),.5+.5*cos(a),.5+.5*sin(a));
          const q=k+1+i,l=k+1+(i+1)%sides;
          if(j)b.idx.push(k,q,l);
          else b.idx.push(k,l,q);
        }
      }
      last=row;
    }
  }
  const up=V(0,1,0);
  const spar=(a,b,r,col=0xad6432)=>{
    const axis=b.clone().sub(a);
    lathe(wood,a,axis,[[0,r,col],[axis.length(),r,col]],8);
  };
  const shoe=0x214845,edge=0x47706b,lip=0x37625b,inside=0x233a36;
  const aged=0x9d632b,bright=0xd8a751;
  const W=1.57,D=1.09,PX=1.462,PZ=.982;
  const yRail=2.073;
  for(const s of [-1,1]){
    spar(V(-PX,yRail,s*PZ),V(PX,yRail,s*PZ),.044,0xad713a);
    spar(V(s*PX,yRail,-PZ),V(s*PX,yRail,PZ),.043,0x97572c);
  }
  // Four independent wooden uprights joined by iron knees and through pins.
  for(let sx of [-1,1])for(let sz of [-1,1]){
    const x=sx*PX,z=sz*PZ,o=V(x,0,z);
    lathe(wood,o,up,[[.018,.049,0x65432d],[.206,.047,0x83492b],[.57,.045,0xae6530],
      [1.19,.043,0xb87138],[1.71,.042,0xb06d37],[2.28,.039,0x8a542f]],12);
    lathe(metal,o,up,[[0,.071,inside],[.012,.071,lip],[.023,.059,edge],[.038,.056,shoe],
      [.176,.051,shoe],[.184,.054,edge],[.198,.053,lip],[.202,.05,inside]],12);
    lathe(brass,o,up,[[.142,.052,aged],[.157,.052,bright]],12);
    lathe(metal,o,up,[[1.555,.046,inside],[1.564,.053,edge],[1.678,.053,shoe],[1.69,.045,lip]],10);
    lathe(brass,o,up,[[1.568,.054,aged],[1.58,.054,bright]],10);
    lathe(metal,o,up,[[2.024,.04,inside],[2.03,.051,lip],[2.081,.05,shoe],[2.103,.062,edge],
      [2.189,.066,shoe],[2.209,.075,lip],[2.23,.074,shoe],[2.242,.067,edge]],12);
    for(const axis of [V(-sx,0,0),V(0,0,-sz)]){
      const a=V(x,1.622,z).addScaledVector(axis,.017);
      const c=V(x,yRail,z).addScaledVector(axis,.503);
      spar(a,c,.032,0xa26532);
      const v=c.clone().sub(a);
      lathe(metal,a,v,[[0,.039,shoe],[.102,.038,lip],[.113,.039,edge]],8);
      lathe(metal,c,v.negate(),[[0,.036,shoe],[.085,.036,lip],[.096,.038,edge]],8);
      const out=axis.clone().negate();
      for(const h of [.073,1.628,yRail]){
        const y=h>2 ? .064 : .049;
        lathe(brass,V(x,h,z),out,[[y,.014,aged],[y+.008,.014,bright],[y+.013,.008,bright]],6);
      }
      lathe(metal,V(x,yRail,z),axis,[[.038,.054,shoe],[.143,.053,lip],[.154,.052,edge]],8);
    }
    lathe(brass,o,up,[[2.244,.064,aged],[2.277,.067,bright],[2.284,.065,aged]],12);
    lathe(metal,o,up,[[2.27,.047,inside],[2.285,.05,edge],[2.325,.049,shoe],
      [2.339,.059,lip],[2.352,.059,edge],[2.362,.047,shoe]],12);
    lathe(brass,o,up,[[2.359,.042,aged],[2.371,.043,bright],[2.393,.031,bright],[2.401,.014,aged]],12);
  }

  const line=2.005;
  // A water-heavy membrane, with radial stress wrinkles between the four
  // pins and a restrained transverse gather on each hand-sewn panel.
  function cloth(u,v){
    const load=Math.max(0,(1-u*u)*(1-v*v));
    const p=Math.hypot((1-abs(u))*1.45,1-abs(v));
    const a=Math.atan2(1-abs(u),1-abs(v));
    const pleat=.021*sin(a*21+p*1.4)*Math.exp(-p*1.78);
    const hem=.006*cos((u+1)*Math.PI*11)+.004*sin(13*u-4*v);
    return 2.273-.479*pow(load,.96)+pleat+hem+.006*sin(13*v+u);
  }
  function canvasPoint(u,v){
    return V(u*W,cloth(u,v),v*D);
  }
  function colour(u,shade){
    return (map?C(0xffffff):C(Math.floor(u*2)%2?0xddb785:0xa63626)).multiplyScalar(shade);
  }
  const nx=88,nz=56;
  let prev;
  for(let j=0;j<=nz;j++){
    const v=j*2/nz-1,row=[];
    for(let i=0;i<=nx;i++){
      const u=i*2/nx-1,p=canvasPoint(u,v),tile=i/nx*5.5;
      const wet=clamp((p.y-line-.015)/.106);
      const c=colour(tile,.58+.4*wet+.027*sin(u*8+v*3));
      row.push(add(canvas,p,c,tile,j/nz*3.5));
    }
    if(prev)bridge(canvas,prev,row,true);
    prev=row;
  }
  // Each edge has a row of shaped scallops, a bound hem and a folded welt.
  const braid=0x214f4c;
  for(let side=0;side<4;side++){
    const alongX=side%2===0,s=side<2?1:-1,count=alongX?11:7,N=count*10;
    const normal=alongX?V(0,0,s):V(s,0,0);
    function skirt(i,t,lift=0){
      const u=2*i/N-1,p=alongX?canvasPoint(u,s):canvasPoint(s,u);
      const f=i/10%1, scallop=pow(Math.max(0,sin(f*Math.PI)),.63);
      p.y-=t*(.138+.095*scallop+.006*cos(i*.29));
      const d=t*(.026+.012*sin(4*i/N*Math.PI)+.011*cos(i*.63)+.009*scallop)*clamp((1-abs(u))*6);
      return p.addScaledVector(normal,d+lift);
    }
    const reverse=alongX?s<0:s>0;
    let last;
    for(const t of [0,.116,.68,.892,1]){
      const row=[];
      for(let i=0;i<=N;i++){
        const p=skirt(i,t),u=i/20;
        row.push(add(canvas,p,colour(u,.87-.208*t+.072*sin(i*.67)),u,-t*.404));
      }
      if(last)bridge(canvas,last,row,!reverse);
      last=row;
    }
    for(const strip of [[[0,.002,0x905c2f],[.032,.011,0xd5a363],[.072,.008,0xc48242],[.093,.002,0x814526]],
                         [[.862,.002,0xe6c37c],[.89,.004,0xd8aa61],[.912,.006,braid],[.98,.008,braid],[1,.003,0x34716c]]]){
      let last;
      for(const [t,d,c] of strip){
        const row=[];
        for(let i=0;i<=N;i++)row.push(add(tape,skirt(i,t,d),C(c),i/N,t));
        if(last)bridge(tape,last,row,!reverse);
        last=row;
      }
    }
    for(let k=0;k<count;k++){
      if((k+side)%3!==1)continue;
      const p=skirt(k*10+5,1,.006);
      lathe(drop,p,V(0,-1,0),[[0,.003,0x8cbdba],[.018,.008,0x529caa],[.024,.004,0xc8e6d7]],6);
    }
  }
  // Reinforced corners sewn over the canvas and clamped by the post caps.
  for(let sx of [-1,1])for(let sz of [-1,1]){
    let prev;
    for(let j=0;j<=9;j++){
      const row=[];
      for(let i=0;i<=9-j;i++){
        const u=sx*(1-2*i/nx),v=sz*(1-2*j/nz);
        const q=canvasPoint(u,v);q.y+=.0049;
        const c=i+j>=8?0xb0753d:0x6e412b;
        row.push(add(tape,q,C(c),i/9,j/9));
      }
      if(j){
        for(let i=0;i<row.length;i++){
          if(sx*sz<0&&i+1<row.length){
            tape.idx.push(prev[i],row[i+1],row[i],prev[i],prev[i+1],row[i+1]);
          }else{
            if(sx*sz===1)tape.idx.push(prev[i],row[i],prev[i+1]);
            else tape.idx.push(prev[i],prev[i+1],row[i]);
            if(i+1<row.length)tape.idx.push(row[i],row[i+1],prev[i+1]);
          }
        }
      }
      prev=row;
    }
  }

  // Intersect the actual cloth profile with a level free surface. The
  // meniscus follows the displaced fabric instead of a circular decal.
  const rings=[
    [-.316,.152,.136],[.326,-.11,.193],[.471,.273,.072],[-.586,-.222,.082],[.079,.361,.047]
  ];
  function surface(x,z){
    let h=line+.00064*sin(13*x+7*z)+.00077*cos(6*x-18*z);
    for(const [cx,cz,size] of rings){
      const r=Math.hypot(x-cx,z-cz)/size;
      h+=.0034*cos(r*13)*Math.exp(-((r-1)**2)*2.6);
    }
    return h;
  }
  const segments=110,radius=[];
  for(let i=0;i<segments;i++){
    const a=i*TAU/segments;
    let l=0,h=.999;
    for(let j=0;j<17;j++){
      const r=(l+h)/2;
      if(cloth(cos(a)*r,sin(a)*r)<line)l=r;
      else h=r;
    }
    radius.push(.5*(l+h));
  }
  const centre=add(water,V(0,surface(0,0),0),C(0x407f89),.5,.5);
  let previous;
  for(const t of [.097,.19,.28,.37,.46,.55,.64,.73,.82,.89,.945,.973,.994,1.006]){
    const row=[];
    for(let i=0;i<=segments;i++){
      const a=i*TAU/segments,r=t*radius[i%segments],x=W*cos(a)*r,z=D*sin(a)*r;
      let col=C(0x2e667f).lerp(C(0x66a5ae),.54+.21*sin(4*x+3*z)+.16*cos(x*5-z*8));
      col.multiplyScalar(.82+.16*sin(5*x+7*z)+.08*sin(10*z-x*4)+.05*cos(10*x+3*sin(7*z)));
      col.lerp(C(0xacccd1),.22*pow(clamp(cos(8*x-14*z+.18*cos(x*15))),6));
      col.lerp(C(0x2f5657),clamp((t-.79)*5.8));
      if(t>.99)col.lerp(C(0xa1d1c2),.46);
      const p=V(x,surface(x,z)+(t>.99 ? .003 : 0),z);
      row.push(add(water,p,col,.5+x/(2*W),.5+z/(2*D)));
    }
    if(previous)bridge(water,previous,row);
    else for(let i=0;i<segments;i++)water.idx.push(centre,row[i+1],row[i]);
    previous=row;
  }
  function glint(f,w,col,segments){
    let prev;
    for(let i=0;i<=segments;i++){
      const t=i/segments,width=(.02+pow(sin(t*Math.PI),.64))*w*1.45,row=[];
      for(const offset of [-1,1]){
        const [x,z]=f(t,width*offset);
        const p=V(x,surface(x,z)+.0036,z);
        row.push(add(ripples,p,C(col),t,.5+.5*offset));
      }
      if(prev)bridge(ripples,prev,row);
      prev=row;
    }
  }
  for(const [x,z,r] of rings){
    for(const [start,arc,dist,width,col] of [[-.15,3.6,1,.024,0xd1e5d5],[3.69,2.36,1,.024,0x86bdc5],
      [1.78,2.89,.61,.023,0xaccfcb],[-.33,1.4,.61,.022,0xbcd4bf],[4.94,2.6,1.31,.014,0x91bbc2]]){
      glint((t,w)=>[x+(dist*r+w)*cos(start+t*arc),z+(dist*r+w)*sin(start+t*arc)],r*width,col,19);
    }
  }
  for(const [x,z,l,width] of [[-.714,.011,.268,.011],[-.67,.039,.184,.004],[-.567,.008,.099,.005],
    [.064,-.374,.442,.012],[.093,-.331,.146,.005],[.539,.105,.198,.008],[.651,.069,.153,.0036]]){
    glint((t,w)=>[x+(t-.5)*l,z+.076*(t-.5)+.009*sin(8*t)+w],width,0xb6d4cf,13);
  }
  // Two small rain-soaked leaves caught in the meniscus.
  function leaf(x,z,a,L,paint){
    const f=V(cos(a),0,sin(a)),w=V(-sin(a),0,cos(a));
    let prev;
    for(const [t,d] of [[0,.006],[.17,.228],[.41,.28],[.69,.198],[1,.006]]){
      const mid=V(x,line+.007+L*.048*sin(Math.PI*t),z).addScaledVector(f,L*(t-.5));
      const row=[];
      for(const k of [-1,-.05,.05,1]){
        const p=mid.clone().addScaledVector(w,L*d*k).addScaledVector(up,.002*abs(k));
        const col=C(abs(k)<.1?0xe6bd56:paint).multiplyScalar(.81+.29*t);
        row.push(add(flotsam,p,col,(k+1)*.5,t));
      }
      if(prev)bridge(flotsam,prev,row);
      prev=row;
    }
    lathe(flotsam,V(x,line+.008,z).addScaledVector(f,-.81*L),f,[[0,.001,0x79583c],[.36*L,.002,0xa36a29]],5);
  }
  leaf(-.742,.226,-.48,.163,0xdba11e);
  leaf(-.634,.325,.87,.115,0xa14a1b);
  [wood,metal,brass,canvas,tape,water,ripples,flotsam,drop].forEach(finish);
  return group;
}
