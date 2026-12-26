import * as THREE from 'three';

// Elbow tile, 4 x 4 m. Road level and embedded rail crowns y=0.
// Radius 2 m from (-2,-2) in XZ. 3 m carriageway, rail spacing 1.435 m.
// Tangencies on -X and -Z, so the ends mate with the straight bay.
export const view = [.84,1.58,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='Tramway quarter-turn with iron inspection cover';
  const q=Math.PI/2, whole=4*q;
  let seed=21807;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const choose=a=>a[Math.floor(rand()*a.length)];
  const tint=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);

  function mottling(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const ctx=canvas.getContext('2d');
    let seed=2671;
    const r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
    ctx.fillStyle='#faf9f8';ctx.fillRect(0,0,512,512);
    for(let i=0;i<9300;i++){
      const x=r()*512,z=r()*512,size=(i<1200?16:3)*r();
      ctx.fillStyle=i<1200?'rgba(85,72,62,.040)':r()>.35?'rgba(64,60,53,.14)':'rgba(255,255,255,.66)';
      ctx.beginPath();
      ctx.moveTo(x-size,z);
      ctx.lineTo(x,z-size*.75);ctx.lineTo(x+size,z-size*.45);ctx.lineTo(x,z+size*.45);
      ctx.fill();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    map.name='Mottled quarry finish';
    return map;
  }
  const grain=mottling();
  const batch=(name,roughness,metalness=0,map=null)=>({
    mat:new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true}),
    p:[],c:[],uv:[]
  });
  const rock=batch('Blue setts and cut sandstone',.84,0,grain);
  const brick=batch('Radial red clay paving',.78,0,grain);
  const base=batch('Pitch joints and rolled ballast',.95,0,grain);
  const iron=batch('Oxidised grooved rail',.58,.44);
  const metal=batch('Burnished tram rail crown',.26,.55);
  const grate=batch('Greenish grey sand-cast iron',.59,.53);
  const bronze=batch('Worn bronze access fittings',.4,.61);
  const leaves=batch('Autumn leaves',.86);
  function tri(m,a,b,c,A,B=A,C=A){
    for(const p of [a,b,c]){
      m.p.push(...p);m.uv.push(p[0]+p[1]*.62,p[2]+p[1]);
    }
    for(const t of [A,B,C])m.c.push(t.r,t.g,t.b);
  }
  function quad(m,a,b,c,d,A,B=A,C=A,D=A){
    tri(m,a,b,c,A,B,C);tri(m,a,c,d,A,C,D);
  }
  const point=(a,r,y)=>[-2+Math.sin(a)*r,y,-2+Math.cos(a)*r];

  // Curved prismatic sections, capped on the exposed ends. Along the
  // pavement the flangeway has a separate lower lip and a dark well.
  function sweep(m,section,tones,cap,a=0,b=q,n=40,origin=point,closed=false){
    const p=t=>section.map(([r,y])=>origin(t,r,y));
    const first=p(a),last=p(b);
    let l=first;
    for(let h=1;h<=n;h++){
      const r=h===n?last:p(a+(b-a)*h/n);
      for(let i=0;i<section.length;i++){
        const j=(i+1)%section.length,c=tones[i]??cap;
        quad(Array.isArray(c)?metal:m,l[i],l[j],r[j],r[i],tint(Array.isArray(c)?c[0]:c));
      }
      l=r;
    }
    if(!closed)for(let i=1;i<section.length-1;i++){
      tri(m,first[0],first[i+1],first[i],tint(cap));tri(m,last[0],last[i],last[i+1],tint(cap));
    }
  }
  function annulus(m,r,R,y,Y,c,a=0,b=q,n=40){
    sweep(m,[[r,y],[r,Y],[R,Y],[R,y]],[tint(c,.84),c,tint(c,.84)],c,a,b,n);
  }
  // A rectangular subgrade with one continuous cross-section on each cut.
  function slab(y,Y,c){
    const h=t=>[[-2,t,-2],[-2,t,2],[2,t,2],[2,t,-2]];
    const a=h(y),b=h(Y);
    quad(base,...a.reverse(),tint(c,.65));a.reverse();
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(base,a[i],a[j],b[j],b[i],tint(c,.79),tint(c,.79),tint(c),tint(c));
    }
    quad(base,...b,tint(c));
  }
  slab(-.214,-.122,0x695a50);slab(-.122,-.113,0x968571);
  slab(-.113,-.062,0x524740);
  annulus(base,.33,1.22,-.062,-.021,0x534b46);
  annulus(base,1.394,2.606,-.062,-.021,0x534b46);
  annulus(base,2.78,4,-.062,-.021,0x534b46);
  annulus(base,3.526,4,-.021,.037,0x837765);
  for(const s of [-1,1]){
    const center=2+.7175*s;
    function rail(points,colors,cap=0x694435){
      const path=points.map(([r,y])=>[center+s*r,y]);
      if(s<0){path.reverse();colors.reverse()}
      sweep(iron,path,colors,cap);
    }
    rail([[-.102,-.062],[-.095,-.049],[.050,-.049],[.059,-.062]],[0x684538,0x332d2c,0x936044]);
    rail([[-.027,-.049],[-.028,-.028],[.027,-.028],[.024,-.049]],[0x624238,0x744d39,0x7c4c34]);
    rail([[-.028,-.028],[-.036,-.017],[-.036,-.006],[-.031,-.001],[-.023,0],[.023,0],[.031,-.002],[.036,-.008],[.036,-.028]],
      [0x795035,0x57483e,[0x909596],[0xc5c3b6],[0xe8e9df],[0xb8b9b5],0xa07251,0x8d5638],0x625b55);
    rail([[-.102,-.049],[-.102,-.015],[-.098,-.007],[-.079,-.007],[-.075,-.014],[-.074,-.049]],
      [0x916244,0x9f6b4b,0x9f8269,0x88715c,0x58443a]);
    for(const [lo,hi] of [[-.1115,-.102],[.036,.0625]])annulus(base,center+s*(s<0?hi:lo),center+s*(s<0?lo:hi),-.062,-.009,0x392f2b);
  }
  // Radial blocks. The inset and chip are measured in metres on both
  // arcs, keeping a constant mortar width even on the inside of the bend.
  function voussoir(m,a,b,r,R,y,Y,c,w=.01){
    const seg=Math.max(1,Math.ceil((b-a)*Math.sqrt(62*R)/1.15));
    const chip=[0,1,2,3].map(()=>w*(.68+rand()));
    const ring=(inset,h)=>{
      const inner=r+.003+inset,outer=R-.003-inset;
      const u=(.003+inset)/inner,v=(.003+inset)/outer;
      const path=[point(a+u,inner+chip[0],h),point(a+v,outer-chip[1],h)];
      const arc=(x0,x1,rad)=>{
        for(let i=0;i<=seg;i++)path.push(point(x0+(x1-x0)*i/seg,rad,h));
      };
      arc(a+v+chip[1]/outer,b-v-chip[2]/outer,outer);
      path.push(point(b-v,outer-chip[2],h),point(b-u,inner+chip[3],h));
      arc(b-u-chip[3]/inner,a+u+chip[0]/inner,inner);
      return path;
    };
    const floor=ring(0,y),edge=ring(0,Y-w),face=ring(w*.81,Y);
    const tones=face.map(()=>tint(c,.88+rand()*.18));
    const low=tint(c,.44),mid=tint(c,.71),high=tint(c,1.06);
    const crown=point((a+b)/2,(r+R)/2,Y+rand()*.002);
    for(let i=0;i<edge.length;i++){
      const j=(i+1)%edge.length;
      quad(m,floor[i],floor[j],edge[j],edge[i],low,low,mid,mid);
      quad(m,edge[i],edge[j],face[j],face[i],mid,mid,tones[j],tones[i]);
      tri(m,face[i],face[j],crown,tones[i],tones[j],high);
    }
  }
  const oxides=[0xad6551,0xa05b45,0xae6d53,0x905544,0xb87455,0xb57459,0xa36148,0xa36c55];
  const greys=[0x78817f,0x8e8d81,0x777979,0x858884,0x798385,0x777975,0x93948a];
  const flags=[0xbaa990,0xbcb198,0xb8b19c,0xb7ab94,0xb5a58f];
  const curb=[0xcabfa7,0xd3c6ad,0xd2bfa5,0xc6b99e];
  function row(m,r,R,count,shift,y,Y,palette,w=.01,tone=1){
    for(let i=0;i<count+shift;i++){
      const a=q*Math.max(0,i-shift)/count,b=q*Math.min(count,i+1-shift)/count;
      voussoir(m,a,b,r,R,y,Y-rand()*.003,tint(choose(palette),tone),w);
    }
  }
  // Alternate dark header and stretcher courses echo the straight paving.
  for(let i=0;i<8;i++){
    const r=1.394+i*.1515;
    row(brick,r,r+.1515,Math.round((r+.076)*q/.278),i%2*.5,-.029,-.003,oxides,.009,[.71,.99,1,.95,.95,1,.99,.71][i]);
  }
  for(let i=0;i<4;i++){
    for(const r of [.64+i*.145,2.78+i*.145]){
      row(rock,r,r+.145,Math.round((r+.0725)*q/.282),i%2*.5,-.029,-.002,greys,.01,(r<1?[.88,1,1,.69]:[.69,1,1,.88])[i]);
    }
  }
  row(rock,.5,.64,3,0,-.029,-.01,greys,.007,.63);
  row(rock,.328,.5,2,0,-.026,.102,curb,.015);
  row(rock,3.5,3.672,9,0,-.022,.102,curb,.016);
  row(rock,3.672,4,12,.5,.032,.097,flags,.009);
  for(let k=0;k<14;k++){
    const a=q*k/14,b=q*(k+1)/14;
    if(k!==3&&k!==11){
      voussoir(rock,a,b,3.36,3.5,-.026,-.012,tint(choose(greys),.67),.007);
    }else{
      annulus(grate,3.363,3.497,-.021,-.018,0x252726,a,b,4);
      for(const r of [3.364,3.477])annulus(grate,r,r+.019,-.018,-.006,0x666962,a,b,4);
      for(let j=0;j<=10;j++){
        const t=a+.003+j*(b-a-.006)/10;
        annulus(grate,3.382,3.478,-.018,-.005,0x62706c,t-.0023,t+.0023,1);
      }
    }
  }
  // Quadrant of the inner walk. True radial faces at the two end cuts.
  function quarter(R,y,Y,c){
    const a=point(0,0,Y),b=point(0,0,y);
    for(let i=0;i<20;i++){
      const p=point(i*q/20,R,Y),r=point((i+1)*q/20,R,Y);
      tri(rock,a,p,r,tint(c));
      quad(rock,[p[0],y,p[2]],[r[0],y,r[2]],r,p,tint(c,.7));
    }
    quad(rock,b,point(0,R,y),point(0,R,Y),a,tint(c,.79));
    quad(rock,a,point(q,R,Y),point(q,R,y),b,tint(c,.79));
  }
  quarter(.33,-.062,.032,0x81725f);
  quarter(.325,.032,.096,0xbcb198);
  // Split the broad outside corner into stone flags cut to the circular
  // spring line on one edge and to the two square tile boundaries on the other.
  const radius=a=>4/Math.max(Math.sin(a),Math.cos(a));
  for(let i=0;i<40;i++){
    const a=q*i/40,b=q*(i+1)/40,ra=radius(a),rb=radius(b);
    const l=point(a,4,.093),r=point(b,4,.093),L=point(a,ra,.093),R=point(b,rb,.093);
    const c=tint([0xbbaa90,0xbbaf99,0xb9ae99,0xb4a68d][Math.floor(i/5)%4]);
    if(i>0)tri(rock,l,L,R,c);
    if(i<39)tri(rock,l,R,r,c);
    quad(rock,point(a,ra,-.062),point(b,rb,-.062),R,L,tint(c,.72));
    quad(rock,point(b,4,.037),point(a,4,.037),l,r,tint(c,.65));
  }
  for(const i of [5,10,15,25,30,35]){
    const t=q*i/40;
    quad(base,point(t-.00086,4,.0934),point(t-.00086,radius(t-.00086),.0934),
      point(t+.00086,radius(t+.00086),.0934),point(t+.00086,4,.0934),tint(0x726655));
  }

  // Service cover with a recessed border, bronze lifting eyes, and
  // radial cast ribs. No lettering: the foundry pattern is in the relief.
  const polar=(t,r,y)=>[1.26+r*Math.sin(t),y,1.26+r*Math.cos(t)];
  function collar(m,r,R,y,Y,c,n=48,origin=polar){
    const e=Math.min(.006,(R-r)/3,(Y-y)*.44);
    sweep(m,[[r,y],[r,Y-e],[r+e,Y],[R-e,Y],[R,Y-e],[R,y]],
      [tint(c,.61),tint(c,1.2),c,tint(c,1.2),tint(c,.65)],c,0,whole,n,origin,true);
  }
  function disk(m,r,y,c,n=48,origin=polar){
    for(let i=0;i<n;i++)tri(m,origin(0,0,y),origin(i*whole/n,r,y),origin((i+1)*whole/n,r,y),tint(c));
  }
  disk(grate,.408,.096,0x2c3330);
  collar(grate,.358,.412,.09,.104,0x685d4d);
  collar(grate,.308,.349,.095,.106,0x69736c);
  disk(grate,.31,.098,0x43514e);
  collar(grate,.215,.228,.097,.108,0x788178);
  collar(grate,.088,.111,.097,.108,0x717771);
  collar(bronze,.063,.076,.097,.107,0xaa8356,24);
  disk(grate,.064,.101,0x55594d,24);
  for(let j=0;j<24;j++){
    const t=j*whole/24;
    sweep(grate,[[.232,.097],[.239,.107],[.30,.107],[.31,.097]],[0x525d5a,0x757c74,0x525d5a],0x444b46,t-.052,t+.052,1,polar);
    if(j%2)continue;
    sweep(grate,[[.111,.097],[.116,.106],[.206,.106],[.217,.097]],[0x525d5a,0x707b73,0x525d5a],0x444b46,t-.078,t+.078,1,polar);
    const [x,,z]=polar(t,.329,0);
    const bolt=(a,r,y)=>[x+Math.sin(a)*r,y,z+Math.cos(a)*r];
    disk(bronze,.011,.109,0xc29559,6,bolt);
  }
  for(const t of [q*.5,q*2.5]){
    const [x,,z]=polar(t,.162,0);
    const eye=(a,r,y)=>[x+Math.sin(a)*r,y,z+Math.cos(a)*r];
    collar(bronze,.019,.032,.097,.112,0xb58c53,12,eye);
    disk(grate,.019,.1,0x252925,12,eye);
  }
  for(const [t,r] of [[.22,3.46],[.245,3.433],[.597,3.453],[1.25,3.44],[1.215,3.46],[.67,.54],[.78,.565]]){
    const [x,,z]=point(t,r,0),rot=whole*rand(),c=choose([0xe7a642,0xbb6727,0xc98138]);
    const p=(i,j)=>[x+i*Math.cos(rot)-j*Math.sin(rot),.001,z+i*Math.sin(rot)+j*Math.cos(rot)];
    const a=[p(-.038,0),p(-.01,.018),p(.014,.015),p(.035,0),p(.008,-.016),p(-.015,-.012)];
    for(let i=0;i<6;i++)tri(leaves,a[i],a[(i+1)%6],[x,.009,z],tint(c,i<3?1.12:.78));
  }
  for(const m of [rock,brick,base,iron,metal,grate,bronze,leaves]){
    const g=new THREE.BufferGeometry();
    for(const [k,a,n] of [['position',m.p,3],['color',m.c,3],['uv',m.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m.mat);mesh.name=m.mat.name;
    group.add(mesh);
  }
  return group;
}
