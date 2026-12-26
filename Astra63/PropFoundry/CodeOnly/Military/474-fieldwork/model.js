// 흙 포대 방벽 • a four-course earthbag barricade. Face +Z, run along X.
// Running bond on a 0.60 m pitch, with header bags at the returns.
import * as THREE from 'three';

export const view=[.54,.46,1];
const {PI,sin,cos,abs,max,min,pow,exp}=Math;
const TAU=2*PI;
const C=c=>new THREE.Color(c);
const sat=x=>max(0,min(1,x));
const square=x=>x*x;

function sackcloth(stripe){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=512;c.height=1024;
  const g=c.getContext('2d');
  let s=8817;
  const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  function stroke(x,y,u,v,w,shade){
    g.strokeStyle=shade;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  g.fillStyle='#dfdfd9';g.fillRect(0,0,512,1024);
  for(let i=0;i<350;i++){
    const x=r()*512,y=r()*1024,len=r()**3*110;
    stroke(x,y,x+len,y+len*.04,r()*21,'rgba(129,104,80,.05)');
  }
  if(stripe){
    for (const [x,w] of [[113,8],[130,21],[160,5]]){
      g.fillStyle='rgba(147,79,60,.76)';g.fillRect(x,0,w,1024);
      for(let i=0;i<170;i++){
        const y=r()*1024;
        stroke(x-1,y,x+w+1,y-2,r()*4,'rgba(242,219,192,.17)');
      }
    }
  }
  // Interleaved threads with slight changes in value along the yarn.
  for(let y=0;y<1024;y+=5){
    stroke(0,y,512,y+r()*1.3,1.4,'rgba(116,81,55,.32)');
    for(let x=(y%2)*4;x<512;x+=8){
      stroke(x,y+2,x+3,y+2,1+r(),'rgba(255,253,245,.65)');
    }
  }
  for(let x=0;x<512;x+=4){
    stroke(x,0,x+r(),1024,1+r()*.6,'rgba(132,102,76,.3)');
  }
  // Lockstitch along either folded selvage, with a shadow caught underneath.
  g.lineCap='round';
  for(const y of [256,768]){
    stroke(0,y+4,512,y+4,7,'rgba(84,53,33,.51)');
    stroke(0,y-2,512,y-2,7,'rgba(255,246,230,.74)');
    for(let x=0;x<512;x+=16){
      const off=2*r();
      stroke(x,y+8,x+7,y-3-off,5,'#876951');
      stroke(x+1,y+7,x+8,y-3-off,3.7,'#fff4ce');
    }
  }
  const map=new THREE.CanvasTexture(c);
  map.name=stripe?'Faded madder stripe on coarse burlap':'Coarse woven jute and whipstitch';
  map.colorSpace=THREE.SRGBColorSpace;map.wrapT=THREE.RepeatWrapping;
  return map;
}

export function createProp(){
  const root=new THREE.Group();root.name='흙 포대 방벽';
  const batches=[];
  function cloth(name,texture=null){
    const b={name,texture,p:[],rgb:[],uv:[],tri:[]};
    batches.push(b);return b;
  }
  const jute=cloth('Mud-stained flax sacking',sackcloth(false));
  const striped=cloth('Salvaged red-stripe feed sacks',sackcloth(true));
  const cords=cloth('Twisted hemp and frayed mouths');
  const vertex=(b,p,c,u,v)=>{
    b.p.push(...p);b.uv.push(u,v);b.rgb.push(...c.toArray());return b.p.length/3-1;
  };
  const grid=(b,n,m,fn,reverse=false)=>{
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const id=vertex(b,...fn(j/n,i/m,i,j));
      if(i&&j){
        const a=id-n-2;
        if(!reverse)b.tri.push(a,a+1,id,a,id,id-1);
        else b.tri.push(a,id,a+1,a,id-1,id);
      }
    }
  };

  // Transverse cloth loops. Concentrate vertices on the end folds and seams.
  const axial=[-1,-.987,-.963,-.921,-.862,-.78,-.68,-.55,-.41,-.23,-.05,.14,.32,.49,.61,.72,.817,.89,.937,.968,.988,1];
  const arc=[0,.052,.098,.143,.179,.208,.23,.242,.25,.261,.276,.299,.33,.37,.415,.46,
    .5,.54,.585,.63,.67,.701,.724,.739,.75,.758,.77,.792,.821,.857,.902,.948,1];

  function sack(x0,y0,z0,length,rise,depth,yaw,tone,seed,{tie=0,band=false,lean=0}={}){
    const b=band?striped:jute;
    const base=C(tone), c=cos(yaw),s=sin(yaw);
    const place=(x,y,z)=>[x0+c*x-s*z,max(0,y0+y+lean*x),z0+s*x+c*z];
    const point=(t,v)=>{
      const a=TAU*v;
      const e=abs(t), end=sat((e-.70)/.30), tight=t*t*t*t;
      const tied=t*tie>0;
      // Flatten each sack where compressed by a neighbour. The creases draw
      // in tightly at each end, then relax across the bulging belly.
      const ca=-cos(a),sa=sin(a);
      const q=pow(ca**4+sa**4,-.25);
      const flute=sin(a*6+seed+3.6*t)+.57*sin(11*a-6.2*t-seed)+.23*cos(16*a+seed);
      const gather=(tied?.97:.945)*pow(end,tied?1.81:3.5);
      const pucker=pow(sat(.39+.56*flute),3);
      const crease=(.033-.186*pucker)*(.17+.61*e*e+.27*tight);
      const fold=.046*flute*end+.02*sin(3*a+t*7+seed);
      const fullness=1-.083*t*t+.046*sin(4*t+seed);
      const pleat=exp(-square((e-.71-.14*sin(3*a+seed))/.089));
      const pleat2=exp(-square((e-.45-.11*cos(4*a-seed))/.12));
      const shell=max(.019,fullness-gather+crease+fold-.072*pleat-.032*pleat2);
      const ripple=.012*sin(4*seed+13*t+a)+.018*sin(9*t-seed+2*a);
      const roll=(.146*sin(2.67*t+seed)+.046*cos(6*t+seed))*sa;
      const seam=exp(-square(ca/.053));
      const seamDip=exp(-square((abs(ca)-.071)/.031));
      const y=rise*.5*((ca*q+ripple+roll)*(shell+.05*tight*(1-end))-.048*cos(4*t+seed));
      const z=depth*.5*(sa*q*(shell+.034*seam-.022*seamDip)+.019*sin(4*t+seed));
      const x=length*.5*(t+.018*sin(3*a+seed)*tight+.022*ca*cos(seed)+.009*sin(7*a-t*4)*end);
      const col=base.clone();
      const ambient=.91+.094*ca-.215*tight-.096*seamDip+.048*seam-.148*e*e*pucker-.097*pleat;
      const muck=sat(.53*exp(-square((x0+x+.43)/.25))+.34-.58*ca+.16*sin(13*t+7*a+seed));
      col.lerp(C('#775038'),muck*sat((.5-y0-y)*1.08));
      col.multiplyScalar(ambient*(1+.04*sin(5*a+seed+t*15)+.025*flute));
      return [place(x,y,z),col,(seed%2===0?1-t:1+t)*.5,v];
    };
    const start=b.p.length/3;
    grid(b,axial.length-1,arc.length-1,(u,v,i,j)=>point(axial[j],arc[i]));
    for(const dir of [-1,1]){
      const center=vertex(b,place(dir*.5*length,0,0),base.clone().multiplyScalar(.65),dir===1?1:0,.5);
      for(let i=0;i<arc.length-1;i++){
        const a=start+i*axial.length+(dir===1?axial.length-1:0);
        if(dir>0)b.tri.push(center,a+axial.length,a);
        else b.tri.push(center,a,a+axial.length);
      }
    }
    if(seed===9){
      // A crooked field repair, fitted to the actual triangles of the bag.
      function mend(u,v,dz){
        const x=-.39+.403*u+.049*v;
        const y=.195+.114*v-.025*u;
        const i=arc.findIndex(k=>k>y)-1,j=axial.findIndex(k=>k>x)-1;
        const a=start+i*axial.length+j;
        const k=(x-axial[j])/(axial[j+1]-axial[j]),l=(y-arc[i])/(arc[i+1]-arc[i]);
        const p=[0,0,0];
        for(const [id,w] of [[a,1-max(k,l)],[a+1,max(k-l,0)],[a+axial.length,max(l-k,0)],[a+axial.length+1,min(k,l)]]){
          for(let n=0;n<3;n++)p[n]+=b.p[id*3+n]*w;
        }
        p[2]+=dz;
        return p;
      }
      grid(jute,10,12,(u,v)=>{
        const lip=min(u,v,1-u,1-v);
        return [mend(u,v,.004+.003*sat(14*lip)),C('#795736').lerp(C('#896c48'),sat(lip*11)),u*.21,.42+v*.093];
      });
      for(const side of [0,1])for(let i=0;i<6;i++){
        for(const turned of [false,true]){
          grid(cords,1,3,(u,v)=>{
            const x=(i+.35+v*.39+u*.16)/6;
            const y=side+(1-2*side)*(v*.14-.04);
            return [mend(turned?y:x,turned?x:y,.006+.002*sin(v*PI)),C('#dbc08a'),u,v];
          });
        }
      }
    }
    if(!tie)return;
    // Excess cloth gathered into a short, crumpled knot beyond the neck.
    const knot=(x,y,z)=>place(tie*(length*.5+x),y+.006-.41*x,z+sin(seed)*x*.43);
    const neck=[[-.087,.026,.05],[-.065,.029,.051],[-.038,.027,.044],[-.012,.026,.035],
      [.009,.022,.031],[.022,.026,.035],[.043,.042,.065],[.058,.048,.085],[.055,.037,.069],
      [.04,.021,.041],[.021,.002,.004]];
    grid(cords,26,neck.length-1,(u,v,i)=>{
      const a=u*TAU,[x,h,w]=neck[i];
      const f=sin(6*a+seed)+.43*cos(10*a-seed+.34*i);
      const fold=1+f*(.145+.073*cos(v*TAU));
      const color=base.clone().multiplyScalar((.78+.12*f)*(i>=8?.53:(i<5?.56:1)));
      return [knot(x+(i>=6?.007:.002)*f,-h*cos(a)*fold,w*sin(a)*fold),color,u,v];
    },tie>0);
    for(let j=0;j<3;j++){
      grid(cords,22,6,(u,v)=>{
        const a=TAU*u,p=v*TAU+.18*sin(a*8);
        const r=.0038+.0006*cos(9*a);
        const x=-.005+j*.0066+.0026*sin(a+seed)+r*cos(p);
        const col=C('#976332').lerp(C('#f7d994'),.49+.26*sin(p)+.14*sin(12*a));
        return [knot(x,-cos(a)*(.027+r*sin(p)),sin(a)*(.037+r*sin(p))),col,u,v];
      });
    }
  }

  // Slightly racked, compressed lower courses and plumper top bags.
  sack(-.603,.087,.012,.634,.213,.476,-.018,'#b99261',1,{tie:-1,lean:.013});
  sack( .004,.092,.027,.622,.222,.482, .019,'#c8ab74',2,{band:true});
  sack( .61,.092,-.005,.637,.221,.485,-.044,'#ad875a',3,{tie:1});
  sack(-.762,.267,-.003,.495,.221,.332,-PI*.5+.028,'#978258',4,{tie:-1});
  sack(-.304,.269,.005,.636,.217,.47, .053,'#d5b67d',5,{lean:-.024});
  sack( .307,.27,.009,.626,.224,.468,-.027,'#b89664',6,{lean:.02});
  sack( .764,.266,.003,.493,.226,.323,PI*.5-.04,'#c09f6b',7,{band:true});
  sack(-.606,.446,-.012,.639,.225,.454,.042,'#cba777',8,{band:true,lean:.044});
  sack( .002,.45,.005,.632,.228,.461,-.062,'#a18c61',9,{lean:-.007});
  sack( .614,.444,-.018,.631,.218,.459,.028,'#dabb86',10,{tie:1,lean:-.042});
  sack(-.302,.633,-.022,.652,.225,.443,-.059,'#b3a170',11,{tie:-1,lean:.045});
  sack( .315,.635,-.013,.658,.227,.44,.061,'#cfa876',12,{tie:1,band:true,lean:-.039});

  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [k,a,n] of [['position',b.p,3],['color',b.rgb,3],['uv',b.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    g.setIndex(b.tri);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:.97,map:b.texture,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat);mesh.name=b.name;root.add(mesh);
  }
  const center=new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3());
  root.children.forEach(m=>m.geometry.translate(-center.x,0,-center.z));
  return root;
}

