import * as THREE from 'three';

// 층층이 쌓은 사과. Three offset square layers of fruit, with the origin on the counter.
export const view = [.50,.53,1];

export function createProp(){
  const pile=new THREE.Group();
  pile.name='층층이 쌓은 사과';
  let state=40777;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const {sin,cos,PI,abs,pow,exp}=Math, tau=PI*2;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  const mix=(a,b,t)=>C(a).lerp(C(b),t);
  const axis=a=>V(cos(a),0,sin(a));
  const Y=V(0,1,0);

  // One small painterly skin atlas. The brushstrokes taper away from the dimples.
  function paintSkin(){
    const canvas=document.createElement('canvas');
    const width=768, height=256;
    canvas.width=width; canvas.height=height*3;
    const ctx=canvas.getContext('2d');
    const palettes=[
      ['#6c3022','#9e1724','#ce1523','#e92923','#ef3b23','#ed4e23','#f18a2b','#8b4425'],
      ['#64531d','#618125','#81a026','#9fbe30','#b4cc34','#c7d543','#e9d75d','#78622d'],
      ['#804122','#ba5b17','#e57913','#ff9d1c','#ffb029','#ffca40','#e8b844','#89461b']
    ];
    for(let kind=0;kind<3;kind++){
      ctx.save(); ctx.translate(0,kind*height);
      ctx.beginPath(); ctx.rect(0,0,width,height); ctx.clip();
      const grad=ctx.createLinearGradient(0,0,0,height);
      [0,.13,.27,.52,.67,.79,.91,1].forEach((t,i)=>grad.addColorStop(t,palettes[kind][i]));
      ctx.fillStyle=grad; ctx.fillRect(0,0,width,height);
      const light=['#ffbc37','#ffed78','#ffeb60'][kind], deep=['#950621','#4e8329','#c33c16'][kind];
      for(const [x,y,r,t,color] of [[.22,.73,.244,.48,light],[.68,.52,.29,.52,deep],[.26,.26,.15,.25,light]]){
        const blush=ctx.createRadialGradient(x*width,y*height,0,x*width,y*height,width*r);
        blush.addColorStop(0,color); blush.addColorStop(1,color+'00');
        ctx.globalAlpha=t; ctx.fillStyle=blush;ctx.fillRect(0,0,width,height);
      }
      for(let i=0;i<136;i++){
        const x=9+rand()*(width-18),top=rand()>.39,y=top?height*.91:height*.13;
        const len=height*(.12+.56*rand())*(top?-1:1);
        const w=.51+rand()*rand()*8.3, bend=7*(rand()-.5);
        ctx.fillStyle=rand()<.55?light:deep;
        ctx.globalAlpha=.041+.124*rand();
        ctx.beginPath(); ctx.moveTo(x-w,y);
        ctx.bezierCurveTo(x-w+bend,y+len*.31,x-w*.42-bend,y+len*.74,x,y+len);
        ctx.bezierCurveTo(x+w*.61-bend,y+len*.73,x+w*.68+bend,y+len*.33,x+w,y);
        ctx.closePath();ctx.fill();
      }
      // Pale lenticels and a few russet spots, sparse enough to read as a satin surface.
      for(let i=0;i<103;i++){
        const x=width*rand(), y=height*(.13+.704*rand()),r=.54+1.39*rand();
        ctx.beginPath();ctx.ellipse(x,y,r,r*.79,rand()*PI,0,tau);
        ctx.globalAlpha=.19+.37*rand();ctx.fillStyle=rand()>.2?'#fff1b4':deep;ctx.fill();
      }
      ctx.restore();
    }
    const skin=new THREE.CanvasTexture(canvas);
    skin.colorSpace=THREE.SRGBColorSpace;skin.wrapS=THREE.RepeatWrapping;
    skin.name='Scarlet, green and honey apple skins';skin.anisotropy=2;
    return skin;
  }
  function batch(name,roughness,map=null){
    const pos=[],color=[],uv=[],idx=[],seams=[];
    function grid(n,m,point,close=false){
      const k=pos.length/3;
      for(let i=0;i<=n;i++){
        if(close) seams.push([k+i*(m+1),k+i*(m+1)+m]);
        for(let j=0;j<=m;j++){
          const [p,c,u=j/m,v=i/n]=point(i/n,j/m,i,j);
          pos.push(p.x*.01,p.y*.01,p.z*.01); color.push(c.r,c.g,c.b); uv.push(u,v);
          if(i&&j){
            const b=k+i*(m+1)+j,a=b-m-2;
            idx.push(a,b-1,b,a,b,a+1);
          }
        }
      }
    }
    function finish(fruit=null){
      if(fruit){
        // Local colour falloff round adjacent fruit, leaving the exterior and
        // the ground beneath the pile completely independent of the lighting.
        const p=V();
        for(let i=0;i<pos.length;i+=3){
          p.fromArray(pos,i).multiplyScalar(100);
          let light=1;
          for(const {center,radius,first,end} of fruit){
            if(i>=first && i<end)continue;
            const d=p.distanceTo(center)/radius;
            if(d<1.75)light*=1-.49*exp(-pow(Math.max(0,d-.845)/.386,2));
          }
          color[i]*=light; color[i+1]*=light; color[i+2]*=light;
        }
      }
      const geo=new THREE.BufferGeometry();
      for(const [attr,data,sz] of [['position',pos,3],['color',color,3],['uv',uv,2]])
        geo.setAttribute(attr,new THREE.Float32BufferAttribute(data,sz));
      geo.setIndex(idx);geo.computeVertexNormals();
      const N=geo.attributes.normal;
      for(const [i,j] of seams){
        const n=V().fromBufferAttribute(N,i).add(V().fromBufferAttribute(N,j)).normalize();
        N.setXYZ(i,n.x,n.y,n.z);N.setXYZ(j,n.x,n.y,n.z);
      }
      const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,map,
        side:THREE.DoubleSide});
      const obj=new THREE.Mesh(geo,mat);obj.name=name;pile.add(obj);
    }
    return {grid,finish,offset:()=>pos.length};
  }
  const peel=batch('Satin orchard skins',.34,paintSkin());
  const stems=batch('Cut stems and dried calyx',.82);
  const foliage=batch('Waxed apple leaves',.49);
  const fruit=[];

  function twig(path,width,n,cut=true){
    const pt=path.map(p=>p.clone()),curve=new THREE.CatmullRomCurve3(pt);
    const sections=[];
    for(let i=0;i<=n;i++){
      const a=i/n,tangent=curve.getTangent(a);
      const U=V(0,0,1).cross(tangent).normalize(), W=tangent.clone().cross(U);
      sections.push([curve.getPoint(a),U,W]);
    }
    stems.grid(n+2,7,(s,v,i)=>{
      const [p,U,W]=sections[Math.min(i,n)];
      const r=width*(i===n+2?.025:i===n+1?.72:i===0?1.32:1-.21*sin(s*PI));
      const q=p.clone().addScaledVector(U,r*cos(v*tau)).addScaledVector(W,r*sin(v*tau));
      if(i>n) q.addScaledVector(U.clone().cross(W),width*.16);
      const c=i>n&&cut ? C(0xc08b4c):mix(0x46251b,0x906332,.23+.39*s+.17*cos(3*v*tau));
      return [q,c];
    },true);
    return curve;
  }
  function leaf(stem,angle,L,halfWidth,rise,bow,tilt){
    const d=axis(angle),right=axis(angle+PI*.5);
    const start=stem.getPoint(.74),p=start.clone().addScaledVector(d,L*.179);
    p.y+=.37;
    twig([start,start.clone().lerp(p,.44).addScaledVector(Y,.15),p],.072,3,false);
    function point(s,w) {
      const profile=pow(Math.max(.001,sin(PI*s)),.86)*(1.2-.49*s);
      const q=p.clone().addScaledVector(d,s*L).addScaledVector(right,
        halfWidth*profile*w+.125*L*sin(s*PI));
      q.y+=s*rise+bow*sin(PI*s)+halfWidth*profile*(tilt*w-.31*abs(w)+.21*w*w);
      return q;
    }
    foliage.grid(14,6,(s,v,i,j)=>{
      let w=[-1,-.61,-.044,0,.044,.61,1][j];
      if(i%2===0 && abs(w)===1) w*=.92;
      const p=point(s,w); if(j===3) p.y+=.037*sin(PI*s);
      const c=mix(0x1d5827,0x82b62b,.14+.6*s+.16*w);
      if(j===3)c.lerp(C(0xc7d86d),.76);
      if(abs(w)>.73)c.lerp(C(0xb7d53e),.24);
      return [p,c];
    });
    for(const start of [.21,.39,.57]) for(const sign of [-1,1]){
      foliage.grid(4,1,(s,t)=>{
        const p=point(start+s*.23+t*.017*(1-s),sign*s*.79);
        p.y+=.032;return [p,C(0x8dc23e)];
      });
    }
  }

  // Rasterise both faces of each fruit onto a temporary 1.25 mm grid. This lets
  // the next tier settle onto the actual lopsided shoulders, including stem tilt.
  const K=240, step=8, support=new Float32Array(K*K), bottom=new Float32Array(K*K),
    top=new Float32Array(K*K);
  function settle(points,n,m,layer){
    let floor=Infinity;
    bottom.fill(Infinity);top.fill(-Infinity);
    function triangle(A,B,D){
      const ax=A.x*step+K/2, az=A.z*step+K/2;
      const bx=B.x*step+K/2,bz=B.z*step+K/2;
      const dx=D.x*step+K/2,dz=D.z*step+K/2;
      const det=(bx-ax)*(dz-az)-(dx-ax)*(bz-az);
      if(abs(det)<.00001)return;
      const x0=Math.ceil(Math.min(ax,bx,dx)),x1=Math.floor(Math.max(ax,bx,dx));
      const z0=Math.ceil(Math.min(az,bz,dz)),z1=Math.floor(Math.max(az,bz,dz));
      for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++){
        const b=((x-ax)*(dz-az)-(dx-ax)*(z-az))/det;
        const d=((bx-ax)*(z-az)-(x-ax)*(bz-az))/det;
        if(b<0||d<0||b+d>1)continue;
        const k=z*K+x,y=A.y+b*(B.y-A.y)+d*(D.y-A.y);
        if(y<bottom[k])bottom[k]=y;
        if(y>top[k])top[k]=y;
      }
    }
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const k=i*(m+1)+j;floor=Math.min(floor,points[k].y);
      if(i&&j){
        const a=k-m-2;
        triangle(points[a],points[k-1],points[k]);
        triangle(points[a],points[k],points[a+1]);
      }
    }
    let y=-floor;
    if(layer>0) for(let k=0;k<support.length;k++)y=Math.max(y,support[k]-bottom[k]-.014);
    for(let k=0;k<support.length;k++)support[k]=Math.max(support[k],top[k]+y);
    return y;
  }
  const profile=[[.002,-.657],[.14,-.717],[.265,-.822],[.427,-.815],[.589,-.737],
    [.739,-.59],[.862,-.405],[.95,-.201],[.991,-.013],[1,.161],[.973,.376],
    [.897,.561],[.777,.712],[.627,.795],[.464,.827],[.327,.78],[.224,.703],
    [.151,.619],[.081,.56],[.002,.552]];
  function apple(x,z,level,kind,id){
    const n=profile.length-1,m=30,points=[];
    const radius=4.11+.13*rand(), tall=.972+.071*rand(), phase=rand()*tau, hue=rand();
    const rot=new THREE.Euler((rand()-.5)*.191,phase,(rand()-.5)*.178);
    const center=V(x,0,z);
    const local=(a,b,c)=>V(a,b,c).applyEuler(rot).add(center);
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const a=tau*j/m,s=i/n;
      const lobe=cos(5*a+.17*sin(PI*s));
      const r=profile[i][0]*radius*(1+.011*cos(2*a+phase)+
        (.009+.026*pow(abs(2*s-1),2))*lobe+.009*sin(3*a+s));
      const y=radius*tall*(profile[i][1]+.043*lobe*
        (exp(-pow((s-.733)/.15,2))-.78*exp(-pow((s-.127)/.105,2))));
      points.push(local(r*cos(a)+.047*sin(PI*s),y,r*sin(a)));
    }
    center.y=settle(points,n,m,level);
    const bias=kind===0?mix(0xffcde9,0xfff8d7,hue):mix(0xf8efca,0xffffff,hue);
    const first=peel.offset();
    peel.grid(n,m,(s,t,i,j)=>{
      const sun=.94+.058*sin(t*tau+phase)+.036*sin(t*tau*4+phase);
      const ao=1-.33*exp(-pow((s-.09)/.187,2))-.36*exp(-pow((s-1)/.073,2));
      const p=points[i*(m+1)+j].clone().addScaledVector(Y,center.y);
      return [p,bias.clone().multiplyScalar(ao*sun),t+.04*phase,1-(kind+.006+.988*s)/3];
    },true);
    fruit.push({center,radius,first,end:peel.offset()});
    const base=radius*tall*.538, length=level===2?3.31:1.71+rand()*.72;
    const bend=axis(level===2?2.8:phase+rand()).multiplyScalar(length*.328);
    const handle=twig([local(0,base,0),local(.04,base+length*.33,.015),
      local(bend.x*.46,base+length*.72,bend.z*.47),local(bend.x,base+length,bend.z)],.154+rand()*.045,5);
    stems.grid(3,10,(s,t,i,j)=>{
      const r=[.002,.33,j%2===0?.32:.61,.004][i];
      const a=t*tau;return [local(r*cos(a),-radius*tall*(.69+.046*sin(s*PI)),r*sin(a)),
        mix(0x362317,0x78452a,.23+.19*sin(5*a))];
    },true);
    if(level===2) leaf(handle,-.09,5.34,1.56,.87,1.39,-.66);
    if(id===11) leaf(handle,2.9,4.11,1.12,.42,.92,.53);
    if(id===8) leaf(handle,.34,3.91,1.09,-.19,1.14,-.45);
    if(id===3) leaf(handle,-2.33,3.24,.88,-.32,1.01,.55);
    if(id===10) leaf(handle,-.86,4.21,1.22,.14,1.12,-.46);
  }
  const kinds=[0,1,0,0,0,2,1,0,0,0,0,0,0,0];
  let id=0;
  for(let level=0;level<3;level++){
    const count=3-level;
    for(let j=0;j<count;j++)for(let i=0;i<count;i++){
      apple((i-(count-1)/2)*8.61,(j-(count-1)/2)*8.61,level,kinds[id],id);
      id++;
    }
  }
  peel.finish(fruit); stems.finish(); foliage.finish();
  return pile;
}
