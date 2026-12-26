import * as THREE from 'three';

export const view=[.45,.335,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Rail dairy | twin-eared milk churn';
  const tau=2*Math.PI;
  let seed=235417;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const v=(...xyz)=>new THREE.Vector3(...xyz);
  const up=v(0,1,0);
  // Slight variation in the tinning and fine horizontal marks left by spinning.
  function finish(enamel){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'),w=c.width=1024,h=c.height=enamel?256:576;
    const p=c.getContext('2d');
    p.fillStyle=enamel?'#fcf9f3':'#e9e8e4';p.fillRect(0,0,w,h);
    if(!enamel){
      for(let j=0;j<7200;j++){
        const x=w*rnd(),y=h*rnd(),r=1+rnd()*7;
        p.fillStyle=j%3?'#6f787b0e':'#fefffe64';p.beginPath();
        for(let k=0;k<6;k++){
          const a=k*tau/6+j;
          p.lineTo(x+r*Math.cos(a)*(1+rnd()),y+r*Math.sin(a)*(.45+rnd()));
        }
        p.closePath();p.fill();
      }
      for(let j=0;j<790;j++){
        p.fillStyle=j%2?'#72675a22':'#fafbff96';
        p.fillRect(rnd()*w,rnd()*h,18+240*rnd(),.4+rnd()*.5);
      }
      for(let j=0;j<160;j++){
        const x=w*rnd(),y=h*rnd(),l=2+rnd()**3*32,a=tau*rnd();
        p.strokeStyle=j%3?'#6d584533':'#ffffff90';p.lineWidth=.5+rnd();
        p.beginPath();p.moveTo(x,y);
        p.quadraticCurveTo(x+.4*l*Math.sin(a)-.9,y+.4*l*Math.cos(a),x+l*Math.sin(a),y+l*Math.cos(a));p.stroke();
      }
      for(let j=0;j<80;j++){
        const x=w*rnd(),y=j%3?240+22*rnd():490+40*rnd();
        p.fillStyle='#6953420a';p.fillRect(x,y,2+rnd()*18,rnd()*68);
      }
    }else{
      for(let j=0;j<1800;j++){
        const x=w*rnd(),y=h*rnd(),s=.6+rnd()**3*2;
        p.fillStyle=j%3?'#292f373a':'#a98b7696';
        p.beginPath();p.ellipse(x,y,s,s*(.4+rnd()),rnd(),0,tau);p.fill();
      }
    }
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4; return tex;
  }
  const tinMap=finish(false),paintMap=finish(true);
  function mat(name,color,m,r,opts={}){
    return new THREE.MeshStandardMaterial({name,color,roughness:r,metalness:m,...opts});
  }
  const tin=mat('Spun and tinned dairy steel',0xc0c8c9,.68,.44,{map:tinMap,bumpMap:tinMap,bumpScale:.00034,vertexColors:true});
  const paint=mat('Bottle green vitreous enamel',0xffffff,.44,.37,{map:paintMap,vertexColors:true});
  const rim=mat('Polished tin edges',0xcad1cc,.79,.29);
  const brass=mat('Antique brass peens and ferrules',0xc99149,.74,.32);
  const cap=mat('Cast hinge steel',0x65767b,.72,.39);
  const graphite=mat('Blackened joint recess',0x282c2d,.37,.63);
  const oak=mat('Oiled cherry carrying grip',0x8e4826,.05,.43);
  const honey=mat('Polished grain on grip',0xb1622b,.12,.36);
  const sea=0x236262, deep=0x144347, light=0x4f8380, edge=0xa4aba0, shadow=0x454947;
  function add(name,g,m,pos){
    const o=new THREE.Mesh(g,m);o.name=name;
    if(pos)o.position.copy(pos);root.add(o);return o;
  }
  function lathe(name,profile,m,n=64,pos=null,axis=null,angle=0,arc=tau){
    const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n,angle,arc);
    if(m.vertexColors){
      const colors=[],uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++){
        const [,y,col=0xffffff]=profile[i%profile.length];
        const c=new THREE.Color(col);
        if(m===tin)uv.setXY(i,(angle+uv.getX(i)*arc)/tau,y/.59);
        if(m===paint){
          const abrasion=rnd();
          if(y<.595){
            if(abrasion>.94)c.lerp(new THREE.Color(0x9c866a),.28);
            c.multiplyScalar(.93+rnd()*.12);
          }
          if(y>=.576)uv.setXY(i,.5+g.attributes.position.getX(i),.5+g.attributes.position.getZ(i)*4);
          else uv.setY(i,uv.getY(i)*.59);
        }
        colors.push(c.r,c.g,c.b);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    const o=add(name,g,m,pos);
    if(axis)o.quaternion.setFromUnitVectors(up,axis);
    return o;
  }
  lathe('Spun body, rounded shoulder and flared neck',[
    [0,.018],[.141,.018],[.163,.017],[.169,.021],[.175,.031],[.178,.047,0x767568],
    [.178,.067,0x9a9691],[.178,.081],[.178,.094],[.177,.157],[.175,.279],
    [.174,.328],[.1735,.337,0xb4b7b4],[.174,.374,0x919598],[.174,.387,0xf3f3ed],
    [.174,.409],[.173,.42],[.169,.431],[.163,.44],[.138,.478],[.125,.494],
    [.117,.508],[.114,.519,0xbfc1bf],[.113,.524,0x999d9a],
    [.113,.539],[.114,.55],[.119,.557],[.127,.563],[.13,.568],[.13,.573],[.109,.58],[0,.58]
  ],tin,80);
  // The separate crimped foot takes knocks from the loading dock.
  lathe('Deep reinforcing boot',[
    [.16,.024,shadow],[.166,.007,shadow],[.17,.001,edge],[.174,0,light],[.184,0,deep],
    [.189,.003,edge],[.191,.008,light],[.191,.013,sea],[.189,.017,deep],
    [.186,.02,light],[.185,.023,sea],[.184,.046,sea],[.184,.051,light],
    [.185,.054,edge],[.185,.057,light],[.182,.061,sea],[.176,.061,deep]
  ],paint);
  const bead=(name,r,y,a,b,m)=>lathe(name,[[r-.002,y-b],[r+a*.62,y-b*.89],[r+a,y-b*.34],[r+a,y+b*.28],[r+a*.7,y+b*.88],[r-.002,y+b]],m);
  bead('Boot rolled rim',.183,.057,.0031,.0033,rim);
  bead('Lower stiffening rib',.1775,.092,.0048,.007,tin);
  bead('Cove under shoulder',.174,.386,.0048,.0063,tin);
  bead('Neck reinforcement',.113,.529,.004,.0049,rim);
  // Enamel ownership stripe around the collar, bordered by two narrow rules.
  lathe('Dairy green breast band',[
    [.172,.338,deep],[.175,.338,edge],[.1756,.34,light],[.1755,.343,sea],
    [.1751,.369,sea],[.175,.372,light],[.174,.373,edge],[.171,.373,deep]
  ],paint);
  for(const y of [.329,.38])lathe('Coach line',[[.173,y-.0014,deep],[.1748,y-.0012,sea],[.1748,y+.0012,sea],[.173,y+.0014,deep]],paint);
  const boss=(name,pos,dir,size,material)=>lathe(name,[[size,0],[size,.29*size],[size*.67,.63*size],[size*.22,.78*size],[0,.8*size]],material,12,pos,dir);
  for(let j=0;j<14;j++){
    const a=tau*j/14+.028;
    const unit=v(Math.sin(a),0,Math.cos(a));
    boss('Foot clinch',unit.clone().multiplyScalar(.184).add(v(0,.036,0)),unit,.0046,cap);
  }
  // A narrow folded longitudinal seam on the back sits beneath the stiffeners.
  for(const [bottom,top,r1,r2] of [[.06,.092,.178,.178],[.092,.339,.178,.1737],[.372,.386,.174,.174]]){
    lathe('Soldered lap at back',[[r1,bottom],[r1+.0016,bottom+.002,0xd4d8d3],[r2+.0017,top-.002,0xd4d8d3],[r2,top]],tin,4,null,null,3.08,.085);
    if(top-bottom>.1)for(let i=0;i<6;i++){
      const t=(i+.5)/6,dir=v(Math.sin(3.1225),0,Math.cos(3.1225));
      boss('Seamed back rivet',dir.clone().multiplyScalar(r1+(r2-r1)*t+.0015).add(v(0,bottom+t*(top-bottom),0)),dir,.0039,rim);
    }
  }
  // D-shaped handholds with a forged oval section and broad riveted pads.
  for(const side of [-1,1]){
    for(const [x,y,angle] of [[.172,.41,.13],[.134,.482,.61]]){
      const dir=v(side*Math.cos(angle),Math.sin(angle),0),pos=v(side*x,y,0);
      lathe('Cast mounting plate',[[.027,-.005],[.028,0],[.026,.003],[.021,.005],[.014,.009],[0,.009]],cap,28,pos,dir);
      for(const z of [-.018,.018])boss('Handle brass rivet',pos.clone().addScaledVector(dir,.005).add(v(0,0,z)),dir,.0052,brass);
    }
    const curve=new THREE.CatmullRomCurve3([
      [.17,.41],[.201,.411],[.23,.422],[.244,.444],[.247,.479],[.241,.503],
      [.221,.514],[.19,.514],[.16,.504],[.131,.48]
    ].map(([x,y])=>v(side*x,y,0)));
    const pos=[],tint=[],idx=[],uv=[];
    const rings=38,sides=12;
    for(let j=0;j<=rings;j++){
      const u=j/rings,p=curve.getPointAt(u),t=curve.getTangentAt(u);
      const fat=.009+.004*Math.abs(2*u-1)**6;
      for(let k=0;k<=sides;k++){
        const a=tau*k/sides,shift=fat*Math.cos(a);
        const i=pos.length/3;
        pos.push(p.x-t.y*shift,p.y+t.x*shift,.016*Math.sin(a));
        const c=new THREE.Color(k%6===0?edge:k%3===0?sea:k%3===2?light:deep);
        c.multiplyScalar(.91+.17*rnd());
        tint.push(c.r,c.g,c.b);uv.push(u,k/sides);
        if(j&&k)idx.push(i-sides-2,i-sides-1,i,i-sides-2,i,i-1);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',pos,3],['color',tint,3],['uv',uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    g.setIndex(idx);g.computeVertexNormals();
    add('Swept green lifting ear',g,paint);
  }
  // Press-fitted lid with broad rolled edges and an inset crown.
  bead('Lower mouth roll',.127,.568,.007,.006,rim);
  lathe('Shadow beneath lid',[[.12,.573],[.132,.573],[.132,.579],[.12,.58]],graphite);
  lathe('Domed push-in lid',[
    [.119,.577,shadow],[.134,.577,edge],[.138,.579,light],[.139,.582,sea],
    [.139,.59,sea],[.137,.593,light],[.133,.595,edge],[.124,.596,deep],
    [.114,.598,sea],[.105,.602,light],[.101,.606,sea],[.096,.609,light],
    [.091,.61,sea],[.084,.608,deep],[.079,.608,sea],[0,.609,sea]
  ],paint);
  bead('Bright bead on cover',.136,.58,.0034,.003,rim);
  const shaft=v(1,0,0),top=.66;
  const bail=new THREE.CatmullRomCurve3([[-.063,.608],[-.062,.647],[-.056,.658],[-.04,top],[.04,top],[.056,.658],[.062,.647],[.063,.608]].map(([x,y])=>v(x,y,0)));
  add('Iron lid bail',new THREE.TubeGeometry(bail,28,.006,10,false),cap);
  for(const s of [-1,1]){
    lathe('Bail mounting boss',[[.013,0],[.013,.003],[.008,.007],[.006,.012]],brass,18,v(s*.063,.608,0));
  }
  lathe('Turned hardwood lid handle',[[.006,-.045],[.013,-.044],[.015,-.04],[.015,-.034],[.013,-.027],[.012,0],[.013,.027],[.015,.034],[.015,.04],[.013,.044],[.006,.045]],oak,24,v(0,top,0),shaft);
  for(const s of [-1,1]){
    const dir=v(s,0,0);
    lathe('Grip ferrule',[[.014,.04],[.014,.044],[.013,.046],[.006,.047]],brass,20,v(0,top,0),dir);
    lathe('Handle groove',[[.012,.027],[.0136,.028],[.0136,.029],[.013,.03]],honey,20,v(0,top,0),dir);
  }
  // Short keeper chain prevents the loose lid being lost in transit.
  const linkMetal=mat('Bronze keeper links',0xb78549,.72,.36);
  const start=v(.034,.584,.143),end=v(.151,.463,.076);
  for(const [p,axis] of [[start,v(.23,0,.973).normalize()],[end,v(.76,.5,.41).normalize()]]){
    lathe('Keeper eye post',[[.006,-.019],[.008,-.013],[.006,-.007],[.003,0],[0,.001]],brass,14,p,axis);
    const eye=add('Keeper eye',new THREE.TorusGeometry(.006,.00195,6,14),brass,p);
    eye.quaternion.setFromUnitVectors(v(0,0,1),v(axis.z,0,-axis.x).normalize());
  }
  const chain=new THREE.CatmullRomCurve3([start,v(.049,.506,.159),v(.086,.443,.165),v(.115,.418,.152),v(.144,.418,.119),end]);
  const n=Math.round(chain.getLength()/.0142);
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,p=chain.getPointAt(t),y=chain.getTangentAt(t);
    const z=v(p.x,0,p.z).normalize(),x=y.clone().cross(z).normalize();
    z.crossVectors(x,y).normalize();
    const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
    const link=add('Oval keeper link',new THREE.TorusGeometry(.0056,.00165,6,14),linkMetal,p);
    link.scale.y=1.64;link.quaternion.copy(q);link.rotateY(j%2?Math.PI*.46:.07);
  }
  return root;
}
