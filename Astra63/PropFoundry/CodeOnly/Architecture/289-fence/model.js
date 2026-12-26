import * as THREE from 'three';

// 목책 직선. 2.00 m pitch along X, 1.20 m tall, centred at the foot.
// The rails have flush, matching sections at X = -1 and +1. Front is +Z.
export const view=[.39,.305,1];

const {sin,cos,PI}=Math;
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
function rng(n) {
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}

// Each split stave and each rail has its own strip of painted grain.
function oak(){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const W=1024,H=128,r=rng(819024);
  canvas.width=W;canvas.height=H*12;
  for(let row=0;row<12;row++) {
    ctx.save();ctx.translate(0,H*row);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
    const fill=ctx.createLinearGradient(0,0,0,H);
    fill.addColorStop(0,'#875135');fill.addColorStop(.2,'#ab693a');
    fill.addColorStop(.48,'#be7c47');fill.addColorStop(.74,'#ab6737');fill.addColorStop(1,'#965636');
    ctx.fillStyle=fill;ctx.fillRect(0,0,W,H);
    const knots=[[W*(.14+r()*.28),36+r()*61,30+43*r(),7+7*r()],
      [W*(.62+r()*.29),43+r()*39,23+34*r(),7+6*r()]];
    function wave(x,y){
      let k=0;
      for(const [cx,cy,w,h]of knots){
        const delta=(x-cx)/w;
        k+=Math.sign(y-cy)*Math.exp(-delta*delta*.63-Math.abs(y-cy)/25)*h*1.36;
      }
      return y+4*sin(x*.014+row+y*.032)+1.4*sin(.031*x+row)+.63*sin(.080*x-y*.08)+k;
    }
    function fibre(x,y,length,thick,d,color){
      ctx.beginPath();
      for(let i=0;i<=48;i++){
        const t=i<=24?i/24:(48-i)/24;
        ctx.lineTo(x+t*length,wave(x+t*length,y+t*d)+(i<24?1:-1)*
          thick*sin(t*PI)*(.74+.26*sin(18*t+x)));
      }
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    for(let i=0;i<104;i++){
      fibre(r()*(W+280)-280,r()*H,54+503*r(),1.2+r()*9,r()*18-9,
        i%2===0?'#55281e26':'#ffcd8135');
    }
    for(let i=0;i<42;i++){
      const x=r()*(W+180)-180,y=r()*H,l=85+374*r(),w=.38+r()*1.47,d=r()*7-3.5;
      fibre(x,y+1.86,l,w*.64,d,'#ffcd818e');fibre(x,y,l,w,d,'#4f211e9c');
    }
    for(const [x,y,w,h] of knots) {
      ctx.save();ctx.translate(x,wave(x,y));ctx.rotate(.1*r()-.05);
      for(const [s,c]of [[1.15,'#5c291f86'],[.98,'#ffbd6870'],[.73,'#532a20a0'],[.46,'#7b361dba'],[.34,'#46211eb0']]){
        ctx.beginPath();ctx.ellipse(0,0,w*s,h*s,0,0,PI*2);
        ctx.lineWidth=1.7;ctx.strokeStyle=c;ctx.stroke();
        if(s<.4){ctx.fillStyle=c;ctx.fill();}
      }
      ctx.restore();
    }
    for(let i=0;i<17;i++){
      const x=r()*W,y=r()*H;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+13,y+2);ctx.lineTo(x+83*r()+22,y);
      ctx.fillStyle='#ffdc9a73';ctx.fill();
    }
    ctx.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Twelve riven oak profiles';tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}
export function createProp() {
  const fence=new THREE.Group();fence.name='목책 직선';
  const rand=rng(52201),range=(a,b)=>a+rand()*(b-a);
  const c=(hex,l=1)=>new THREE.Color(hex).multiplyScalar(l);
  const batch=(name,roughness,metalness=0,map=null)=>({name,roughness,metalness,map,p:[],rgb:[],uv:[]});
  const oakWood=batch('Seasoned oak | split grain',.79,0,oak());
  const endWood=batch('Fresh axe cuts | exposed heartwood',.81);
  const rope=batch('Linen and tarred hemp cord',.89);
  const metal=batch('Blued iron | square nails',.53,.58);
  const uv=(i,u,t)=>[u,1-(i+t)/12];
  function tri(b,a,d,e,ca,cb=ca,cc=ca,ua,ub,uc) {
    for(const p of [a,d,e])b.p.push(p.x,p.y,p.z);
    for(const l of [ca,cb,cc])b.rgb.push(l.r,l.g,l.b);
    if(ua)b.uv.push(...ua,...ub,...uc);
    else for (const p of [a,d,e])b.uv.push(p.x+.41*p.z,p.y+.13*p.z);
  }
  function patch(b,a,d,e,g,ca,cb,cc,cd,u=null){
    tri(b,a,d,e,ca,cb,cc,u?.[0],u?.[1],u?.[2]);
    tri(b,a,e,g,ca,cc,cd,u?.[0],u?.[2],u?.[3]);
  }
  // The cross-section runs clockwise as viewed down the trunk (+Y).
  const section=[[-.46,.98],[.48,.98],[.87,.73],[1,.17],[.965,-.42],[.65,-.89],
    [-.13,-1],[-.68,-.82],[-.97,-.42],[-1,.34],[-.84,.74]];
  const heights=[1.015,1.2,1.081,.993,1.098,1.037,1.13,1.014,1.192,1.043];
  const centers=[];
  for(let i=0;i<10;i++){
    const post=i===1||i===8,x=-.9+i*.2;
    centers.push(x);
    const h=heights[i],r=post?.096:range(.077,.089);
    const thick=post?.094:range(.077,.087),shift=.088-thick;
    const lean=post?0:range(-.019,.019),pinch=range(-.035,.031),zShift=range(-.033,.026);
    const light=[.92,.73,1.17,1.03,.81,1.12,.93,1.12,.81,1.09][i];
    const profile=section.map(([x,z],j)=>[x+range(-.028,.028),z+(j<2?0:range(-.046,.046))]);
    const ax=profile.map((_,j)=>.019*sin(j*.69+i*4.71)+range(-.008,.008));
    const foot=h-(post?.189:.160);
    const layers=[0,.055,.185,.309,.397,.563,.695,.752,Math.min(.827,foot-.033),foot];
    const tints=[.36,.48,.88,.48,.87,1.05,.91,.62,.98,1.07];
    const n=profile.length,flute=profile.map(()=>range(.82,1.13));
    let prev,pc;
    layers.forEach((y,k)=>{
      const current=profile.map(([u,w],j)=>{
        const f=y/foot,diam=1.013-.040*f+.015*sin(y*10+j*2.1);
        return v(x+lean*f+diam*u*r, y+(k===layers.length-1?ax[j]:0),
          shift+thick*w*(1.014-.013*f)+.002*sin(y*6+.82*i));
      });
      const shade=j=>c(0xffffff,tints[k]*light*flute[j]);
      for(let j=0;j<n;j++){
        const next=(j+1)%n;
        if(!k){
          if(j>0&&j<n-1)tri(endWood,current[0],current[next],current[j],c(0x543427));
          continue;
        }
        const color=shade(j),dark=pc(j);
        const at=(p,a)=>uv(i,.047+.77*p.y+(j>3&&j<9?.06:0),
          .50+.44*profile[a%n][0]+(j>3&&j<9?.012:0));
        const aa=at(prev[j],j),bb=at(prev[next],j+1),dd=at(current[j],j),ee=at(current[next],j+1);
        patch(oakWood,prev[j],prev[next],current[next],current[j],
          dark,dark,color,color,[aa,bb,ee,dd]);
      }
      prev=current;pc=shade;
    });
    const controls=profile.map(([u,w],j)=>{
      const k=range(.48,.76);
      return v(x+lean+pinch*.47+r*k*u,foot+.073+ax[j]*.36,shift+zShift*.46+thick*k*w);
    });
    const tip=profile.map(([u,w],j)=>v(x+lean+pinch+.014*u,h-.006*(1+sin(j*.64)),shift+zShift+.013*w));
    tip[0].y=h;
    for(let j=0;j<n;j++){
      const next=(j+1)%n,shade=range(.74,1.14);
      const root=c(0xa15d35,light*shade),mid=c(0xd29353,light*shade),top=c(0xf5be71,light*shade);
      patch(endWood,prev[j],prev[next],controls[next],controls[j],root,root,mid,mid);
      patch(endWood,controls[j],controls[next],tip[next],tip[j],mid,mid,top,top);
      if(j>0&&j<n-1)tri(endWood,tip[0],tip[j],tip[next],c(0xefbb72,light));
      // Slivers left by the last few passes of a drawknife.
      for(let stroke=0;stroke<2;stroke++){
        const u=.18+.37*stroke+.05*sin(5*i+3*j);
        const nrm=prev[next].clone().sub(prev[j]).cross(controls[next].clone().sub(prev[j])).normalize();
        const a=prev[j].clone().lerp(prev[next],u).addScaledVector(nrm,.00035);
        const b=prev[j].clone().lerp(prev[next],u+.048).addScaledVector(nrm,.00035);
        const tip=a.clone().lerp(controls[next],.34+.22*sin(i*j+stroke)).addScaledVector(nrm,.00022);
        tri(endWood,a,b,tip,stroke?c(0x814426,.78):c(0xf0b264,.78),root,mid);
      }
    }
    // Narrow splits on the front hewn face, opening towards a cut end.
    for(const high of [false,true]){
      if(!high&&rand()<.35)continue;
      const base=high?prev[0].clone().lerp(prev[1],.44):v(x,.012,.086);
      const d=high?-1:1;
      const crack=(dx,dy)=>v(base.x+dx,base.y+dy*d,base.z+.0028);
      const a=crack(-.005,0),b=crack(.005,0),m=crack(-.004,.046),t=crack(.012,.098);
      const dark=c(0x49291f),warm=c(0x744126);
      tri(endWood,a,b,m,dark,dark,warm);tri(endWood,b,a,m,dark,dark,warm);
      tri(endWood,m,b,t,warm,dark,warm);tri(endWood,b,m,t,dark,warm,warm);
    }
  }
  function railY(x,row){return (row===0?.301:.752)+(row===0?.006:-.005)*sin(x*PI);}
  const railProfile=[[-.044,-.039],[.044,-.039],[.059,-.024],[.059,.024],
    [.044,.039],[-.044,.039],[-.059,.024],[-.059,-.024]];
  for(let row=0;row<2;row++){
    let prev;
    for(let i=0;i<=40;i++){
      const x=i/20-1,y=railY(x,row);
      const edge=railProfile.map(([dy,dz],j)=>v(x,y+dy*(1+.038*sin(x*3*PI)*sin(j*4)),.121+dz));
      const exposure=.52+(i%4===2?.03:.22);
      for(let j=0;j<8;j++){
        const next=(j+1)%8;
        const u=(x+1)*.473+.028;
        if(i) {
          const old=c(0xffffff,(i%4===3?.55:.74)*(j===3?1.23:1.0));
          const now=c(0xffffff,exposure*(j===3?1.23:1.0));
          const t=[.90,.96,.13,.18,.25,.75,.82,.88,.90];
          patch(oakWood,prev[j],prev[next],edge[next],edge[j],old,old,now,now,
            [uv(10+row,u-.02365,t[j]),uv(10+row,u-.02365,t[j+1]),uv(10+row,u,t[j+1]),uv(10+row,u,t[j])]);
        }
        if((i===40||!i)&&j>0&&j<7){
          const tip=c(0xbd814a,1+.11*sin(2*j));
          if(i)tri(endWood,edge[0],edge[j],edge[next],tip);
          else tri(endWood,edge[0],edge[next],edge[j],tip);
        }
      }
      prev=edge;
    }
  }
  // Uneven, hammered square-shank nails with a dark pressure mark at the rim.
  function nail(x,y){
    const angle=rand()*PI,segments=8;
    function ring(r,z){
      return Array.from({length:segments},(_,j)=>{
        const a=angle+j*PI*.25;
        return v(x+cos(a)*r,y+sin(a)*r*.93,z);
      });
    }
    const rows=[ring(.024,.1602),ring(.019,.162),ring(.018,.169),ring(.013,.174)];
    const colors=[c(0x5a321e),c(0x374044),c(0x92959a)];
    for(let k=0;k<3;k++){
      const a=rows[k],b=rows[k+1];
      for(let j=0;j<segments;j++){
        const l=(j+1)%segments,t=colors[k];
        patch(k?metal:endWood,a[j],a[l],b[l],b[j],t,t,t,t);
      }
    }
    for(let j=1;j<segments-1;j++)tri(metal,rows[3][0],rows[3][j],rows[3][j+1],c(0x5b6970));
  }
  function cord(path,rad,phase){
    const curve=new THREE.CatmullRomCurve3(path,true);
    const n=52,m=6,frames=curve.computeFrenetFrames(n,true);
    let prev;
    for(let i=0;i<=n;i++){
      const center=curve.getPointAt(i/n),ring=[];
      for(let j=0;j<m;j++){
        const a=2*PI*(j/m+3*i/n);
        ring.push(center.clone().addScaledVector(frames.normals[i],rad*cos(a))
          .addScaledVector(frames.binormals[i],rad*sin(a)));
      }
      if(i)for(let j=0;j<m;j++){
        const k=(j+1)%m;
        const tint=c(j%2?0xddad63:0xc18645,.91+.1*sin(phase+.79*i));
        patch(rope,prev[j],prev[k],ring[k],ring[j],tint,tint,tint,tint);
      }
      prev=ring;
    }
  }
  for(const [i,x] of centers.entries()){
    for(let row=0;row<2;row++){
      const y=railY(x,row);
      if(i!==1&&i!==8){
        nail(x+range(-.009,.009),y+range(-.007,.007));
        continue;
      }
      // The paired diagonal turns pass over the rail and around the stake.
      for(const s of [-1,1])for(const p of [-1,1]){
        const offset=.010*p;
        const a=(u,t,z)=>v(x+s*u,y+t+offset,z);
        const high=s===1?.197:.172,low=s===1?-.130:-.106;
        cord([a(-.106,-.080,.000),a(-.105,-.081,.085),a(-.088,-.077,.142),
          a(-.071,-.063,.169),a(0,0,high),a(.071,.063,.169),
          a(.088,.077,.142),a(.103,.081,.085),a(.106,.080,0),
          a(.094,.070,-.063),a(.062,.050,-.099),a(0,0,low),
          a(-.062,-.05,-.099),a(-.094,-.070,-.063)],.0085,rand()*PI);
      }
    }
  }
  for(const b of [oakWood,endWood,metal,rope]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.translate(0,0,-.0335);
    g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,map:b.map,roughness:b.roughness,metalness:b.metalness});
    const mesh=new THREE.Mesh(g,m);mesh.name=b.name;fence.add(mesh);
  }
  return fence;
}
