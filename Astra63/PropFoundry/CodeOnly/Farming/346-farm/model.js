// 나무 손잡이 삽 • round-point garden shovel. Plant the cutting edge at Y=0.
// Forged steel shoe and yoke, turned ash shaft and D grip.
import * as THREE from 'three';

export const view=[.43,.255,1];
const {PI,sin,cos,pow,abs,min,max,exp}=Math;
const tau=2*PI;
const C=c=>new THREE.Color(c);
const clamp=x=>min(1,max(0,x));
const eased=x=>clamp(x)**2*(3-2*clamp(x));
const sp=(x,n)=>Math.sign(x)*pow(abs(x),n);

function paint(wood){
  if(typeof document==='undefined')return null;
  let s=wood?3993:197;
  const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;
  const g=canvas.getContext('2d');
  g.fillStyle=wood?'#c69f76':'#dadcde';g.fillRect(0,0,512,1024);
  g.lineCap='round';
  const line=(x,y,a,b,c,d,w,col)=>{
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(a,b,c,d);
    g.lineWidth=w;g.strokeStyle=col;g.stroke();
  };
  if(wood){
    for(let i=0;i<200;i++){
      const x=10+rand()*492,y=rand()*1460-560,len=100+rand()*880;
      const wave=sin(.038*x)*11;
      line(x,y,x+wave+rand()*4,y+.56*len,x-wave,y+len,1+pow(rand(),2)*9,
        i%2?'rgba(101,48,24,.35)':'rgba(255,220,171,.36)');
    }
    for(const [x,y] of [[232,220],[417,583],[81,799],[286,638]]){
      for(let i=0;i<7;i++){
        const l=24+i*16,w=6+i*3.2;
        line(x,y-l,x+w*1.6,y-11,x-2,y+l,3,'rgba(147,86,42,.48)');
        line(x,y-l,x-w*1.45,y,x-2,y+l,3,'rgba(138,77,39,.28)');
      }
    }
  }else{
    for(let i=0;i<1600;i++){
      const x=rand()*512, y=1024-(rand()**1.46)*1080,l=rand()**2*111+4;
      const drift=(x-256)*.002+rand()*.16;
      line(x,y,x+.6*l*drift,y+.45*l,x+l*drift,y+l,.55+rand()**4*4.4,
        i%3?'rgba(255,252,230,.24)':'rgba(94,73,57,.19)');
    }
    for(let i=0;i<100;i++){
      const x=rand()*512, y=rand()*1024,l=16+rand()**2*74;
      line(x,y,x+l*.84,y+l*.23,x+l,y+l*.4,.6+rand(),'rgba(255,255,249,.5)');
    }
  }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.name=wood?'Longitudinal ash figure':'Fine grind marks and soil wear';
  return texture;
}

export function createProp(){
  const root=new THREE.Group();root.name='나무 손잡이 삽';
  const buckets=[];
  function material(name,metalness,roughness,map=null){
    const b={p:[],uv:[],c:[],indices:[],mat:new THREE.MeshStandardMaterial({
      name,metalness,roughness,map,vertexColors:true,side:THREE.DoubleSide
    })};
    buckets.push(b);return b;
  }
  const wood=material('Oiled honey ash',0,.53,paint(true));
  const iron=material('Parkerized blue-black iron',.48,.43);
  const brass=material('Hammered brass pins',.54,.38);
  const scoop=material('Scoured spring steel',.47,.43,paint(false));
  const edge=material('Newly honed edge',.59,.35);
  const wrap=material('Waxed russet leather',0,.79);

  // A common pitch brings the handle just behind the cutting line.
  function surface(b,U,V,fn,flip=false){
    for(let i=0;i<=V;i++)for(let j=0;j<=U;j++){
      const u=j/U,v=i/V;
      const [x,y,z,col,s=u,t=v]=fn(u,v,i,j);
      const k=b.p.length/3;
      b.p.push(x,y,z-.096*(y-.32));b.uv.push(s,t);b.c.push(...col.toArray());
      if(i&&j){
        const a=k-U-2;
        if(!flip)b.indices.push(a,a+1,k,a,k,k-1);
        else b.indices.push(a,k,a+1,a,k-1,k);
      }
    }
  }
  // Lathe with optional sculpted cross sections, local axial coordinates in m.
  function turned(b,profile,axis='y',center=[0,0,0],steps=26){
    surface(b,steps,profile.length-1,(u,v,i)=>{
      const [h,r,tone,aspect=1,offset=0]=profile[i], phi=tau*u-PI;
      let x=r*sin(phi),z=aspect*r*cos(phi),y=h;
      if(axis==='x'){y=-x;x=h;}
      if(axis==='z'){y=-z;z=h;}
      const col=C(tone).multiplyScalar(1+.025*sin(8*phi)+.023*sin(3*phi+i*.37));
      const a=profile[0][0],d=profile.at(-1)[0]-a;
      return [x+center[0],y+center[1],z+center[2]+offset,col,u,d?(h-a)/d:v];
    });
  }
  function pin(x,y,z,r,axis='z'){
    turned(brass,[[-.002,r*.9,'#73512e'],[0,r,'#ab6d32'],[r*.28,.91*r,'#e8b864'],
      [r*.39,r*.62,'#f3ce79'],[r*.46,.00005,'#d99b4f']],axis,[x,y,z],14);
  }

  // Deep-drawn scoop, with a hollow back, flared sides and a raised central swage.
  function blade(u,t){
    const a=abs(u), low=.107*pow(a,1.48)+.046*pow(a,10);
    const top=.33-.014*a**2-.017*pow(a,16)-.017*exp(-u*u*39);
    const x=u*(.14+.008*sin(t*PI)-.002*pow(t,5));
    const y=low+(top-low)*t;
    const ridge=.013*exp(-sq(x/(.006+.026*t)))*eased((t-.11)/.6);
    const z=.051*sq(1-t)*sq(1-.48*u*u)+(.036+.008*sin(t*PI))*u*u+ridge;
    return [x,y,z];
  }
  function sq(x){return x*x;}
  const rows=[0,.012,.051,.062,.088,.145,.21,.285,.39,.51,.63,.75,.83,.91,.965,.99,1];
  const N=52;
  for(let side of [-1,1]){
    surface(scoop,N,rows.length-1,(s,v,i)=>{
      const u=2*s-1,t=rows[i],[x,y,z]=blade(u,t);
      const r=abs(u);
      const wear=clamp(1-4.8*t+.058*sin(u*30));
      const col=C('#566f80').lerp(C('#334653'),.6*eased((t-.46)/.5)+.3*exp(-sq((r-.76)*6)));
      col.lerp(C('#899ca5'),wear+.12*eased((r-.65)*4));
      col.lerp(C('#ad7960'),.23*clamp(sin(u*11+t*8)+.27)*eased((t-.72)/.4));
      col.lerp(C('#b9ccce'),.23*exp(-sq(x/.016))*t);
      if(t<=.051)col.copy(C(t<.05?'#eceddb':'#b7c1c0'));
      if(i===3)col.multiplyScalar(.77);
      if(r>.97)col.lerp(C('#acc0c8'),.47);
      if(side===-1)col.multiplyScalar(.81);
      const thickness=.001+.0028*eased(t/.06);
      return [x,y,z+side*thickness,col,s,t];
    },side<0);
  }
  for(const end of [0,1]){
    surface(edge,N,2,(u,v)=>{
      const [x,y,z]=blade(2*u-1,end);
      return [x,y+(v===.5?(end?.0016:-.0006):0),z+(2*v-1)*(end?.0038:.001),
        C(v===.5?'#dee0d9':'#97a7ae')];
    },!!end);
  }
  for(const side of [-1,1]){
    surface(edge,2,rows.length-1,(u,v,i)=>{
      const t=rows[i],[x,y,z]=blade(side,t);
      return [x+(u===.5?side*.0013:0),y,z+(u*2-1)*(.001+.0028*eased(t/.06)),C('#8fa4ae')];
    },side===1);
    // Bent-over foot pad, following the curved top of each shoulder.
    const lip=[[-.013,.002],[-.004,.004],[.001,.003],[.005,-.002],[.005,-.023],[.003,-.028],
      [-.001,-.029],[-.006,-.028],[-.007,-.025],[-.003,-.021],[-.004,-.005],[-.013,-.003],[-.013,.002]];
    surface(iron,15,lip.length-1,(u,v,i)=>{
      const [x,y,z]=blade(side*(.16+.817*u),1);
      const k=i;
      const [h,d]=lip[k];
      const col=C(['#374858','#758993','#a6afae','#b8bab6','#77858c','#899697',
        '#506071','#394b5a','#657782','#3d4a51','#2e3945','#4a5963','#374858'][k]);
      return [x,y+h,z+d,col];
    },side<0);
    for(const u of [.16,.977]){
      const [x,y,z]=blade(side*u,1);
      const start=iron.p.length/3;
      const flat=lip.slice(0,-1).map(([h,d])=>new THREE.Vector2(h,d));
      for(const [h,d] of lip.slice(0,-1)){
        iron.p.push(x,y+h,z+d-.096*(y+h-.32));
        iron.uv.push(h*40,d*26);iron.c.push(...C('#6a7577').toArray());
      }
      for(const tri of THREE.ShapeUtils.triangulateShape(flat,[])){
        iron.indices.push(...tri.map(i=>start+i));
      }
    }
  }
  turned(iron,[[.131,.001,'#778897',.5,.020],[.157,.006,'#627585',.65,.016],
    [.199,.015,'#506371',.72,.011],[.255,.0222,'#536a77',.78,.006],
    [.308,.0296,'#465967'],[.326,.0289,'#536373'],[.35,.0262,'#506677'],
    [.412,.0249,'#425565'],[.441,.0243,'#445569'],[.445,.0253,'#91a1a2'],
    [.449,.0254,'#7c8d91'],[.452,.0235,'#adb3ac'],[.452,.019,'#303c43']]);
  for(const h of [.362,.414]){
    pin(0,h,h===.362?.025:.024,.0067);
    turned(brass,[[-.028,.0001,'#c8924a'],[-.027,.005,'#b87934'],[-.024,.006,'#9f6333']],
      'z',[0,h,0],12);
  }

  turned(wood,[[.423,.0188,'#995325'],[.45,.0199,'#995426'],[.458,.0202,'#cf813d'],
    [.48,.0206,'#f0ae61'],[.526,.0217,'#f2b369'],[.636,.0204,'#f6c47a'],[.75,.0198,'#e9a856'],
    [.83,.0208,'#ffc775'],[.91,.022,'#f8bc67'],[.963,.022,'#b87839'],[.995,.0205,'#a06331']]);
  // A short leather binding lies below the yoke, with an overlapped spiral seam.
  turned(wrap,[[.857,.0208,'#592c1c'],[.86,.0227,'#894329'],[.865,.023,'#a8542d'],
    [.928,.0234,'#8d4025'],[.935,.023,'#632f1d'],[.938,.021,'#522a1e']]);
  for(let i=0;i<4;i++){
    surface(wrap,36,4,(u,v)=>{
      const a=tau*u;
      const h=.862+.0165*i+.0165*u+.0055*(v-.5);
      const r=.0229+.0005*i/4+.00137*sin(v*PI);
      return [r*sin(a),h,r*cos(a),C(['#5b2c1e','#ad5c33','#ad5833','#8e4229','#562818'][4*v])];
    });
  }
  turned(iron,[[.93,.021,'#374249'],[.934,.0252,'#7f8b91'],[.939,.0253,'#657886'],
    [.943,.0247,'#3c5060'],[.98,.0253,'#4e6473'],[.991,.0255,'#3a4954'],[.995,.021,'#556b76'],[.996,.001,'#354652']]);
  pin(0,.961,.0248,.0075);
  turned(brass,[[-.028,.0001,'#cc9645'],[-.027,.0056,'#b87d32'],[-.024,.0067,'#925628']],
    'z',[0,.961,0],14);

  const gripY=1.111;
  for(const side of [-1,1]){
    const path=new THREE.CatmullRomCurve3([[.012,.98],[.021,.999],[.059,1.027],[.078,1.053],[.081,1.083],[.081,gripY]].map(([x,y])=>new THREE.Vector3(side*x,y,0)));
    surface(iron,18,24,(u,t)=>{
      const p=path.getPoint(t), tangent=path.getTangent(t);
      const a=tau*u,dx=sp(sin(a),.53)*(.008+.0054*pow(1-t,4)+.0015*t);
      const dz=sp(cos(a),.61)*(.017+.0032*cos(tau*t));
      const c=C('#405464').lerp(C('#85949b'),.3+.3*cos(a*4+.4));
      return [p.x+tangent.y*dx,p.y-tangent.x*dx,dz,c];
    });
    turned(iron,[[-.012,.008,'#374a55'],[-.012,.021,'#59717a'],[-.009,.023,'#76868b'],
       [.007,.023,'#546777'],[.01,.021,'#7e909a'],[.011,.004,'#435768'],[.011,.00001,'#344650']],
       'x',[side*.081,gripY,0]);
  }
  pin(.092,gripY,0,.009,'x');
  turned(brass,[[-.096,.0001,'#da9d47'],[-.095,.008,'#daa053'],[-.091,.009,'#945226']],
    'x',[0,gripY,0]);
  turned(wood,[[-.075,.018,'#aa622b'],[-.067,.022,'#d0833f'],[-.06,.022,'#ffc171'],
    [-.052,.0198,'#e5a256'],[-.043,.0191,'#edaa62'],[0,.0225,'#ffd186'],
    [.044,.0191,'#f2b569'],[.052,.0197,'#df9c54'],[.06,.022,'#ffc16f'],
    [.067,.022,'#d0833e'],[.075,.018,'#aa642b']],'x',[0,gripY,0]);

  for(const b of buckets){
    const g=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',b.p,3],['uv',b.uv,2],['color',b.c,3]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    }
    g.setIndex(b.indices);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.mat);mesh.name=b.mat.name;root.add(mesh);
  }
  const box=new THREE.Box3().setFromObject(root);
  const center=box.getCenter(new THREE.Vector3());
  for(const m of root.children)m.geometry.translate(-center.x,-box.min.y,-center.z);
  return root;
}

