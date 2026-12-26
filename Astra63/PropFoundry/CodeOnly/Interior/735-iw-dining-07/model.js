import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.74,.70,1];
// American pool. The 8 ft bed lies along X, play level 750 mm above the floor.
const R=.028575, play=.75;
const spread=[[-.73,.126],[.82,.32],[.153,-.18],[-.24,.37],[.428,-.402],[-.346,-.281],
              [.758,-.158],[-.847,-.369],[.248,.134],[-.5,.012],[.939,.008],[.121,.42],
              [.643,.19],[-.927,.325],[.391,-.074],[-.152,-.051]];
const order=[1,12,4,2,8,10,9,5,14,7,11,3,13,15,6];
const rack=[[-.56,0]];
for(let r=0;r<5;r++)for(let j=0;j<=r;j++){
  rack[order[r*(r+1)/2+j]]=[.56+Math.sqrt(3)*R*r,(2*j-r)*R];
}
export function setState(root,active){
  const targets=active?rack:spread;
  root.children.forEach(g=>{
    const i=g.userData.ball;
    if(i===undefined)return;
    const [x,z]=targets[i];
    g.position.set(x,play+R,z);
  });
}

// One equirectangular atlas. White fields and numbers are painted on both sides.
function balls(root){
  const palette=['#f3e4be','#e9a11f','#255696','#bc3825','#653b72','#dc652a','#196949','#872f37','#212730'];
  const atlas=typeof document==='undefined'?null:document.createElement('canvas');
  let tex=null;
  if(atlas){
    atlas.width=1024;atlas.height=512;
    const c=atlas.getContext('2d');
    for(let i=0;i<16;i++){
      c.save();c.translate((i%4)*256,(i>>2)*128);
      c.fillStyle=i>8?palette[0]:palette[i];
      c.fillRect(0,0,256,128);
      if(i>8){c.fillStyle=palette[i-8];c.fillRect(0,40,256,48)}
      if(i>0)for(const x of [64,192]){
        c.fillStyle='#fff4d7';
        c.beginPath();c.arc(x,64,17.5,0,Math.PI*2);c.fill();
        c.fillStyle='#242420';
        c.font='bold 23px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
        c.fillText(String(i),x,65);
        if(i===6||i===9)c.fillRect(x-4,74,8,1.3);
      }
      c.restore();
    }
    tex=new THREE.CanvasTexture(atlas);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=8;
  }
  const celluloid=new THREE.MeshStandardMaterial({name:'Polished billiard ivory | inlaid numbers',map:tex,roughness:.235});
  for(let i=0;i<16;i++){
    const pivot=new THREE.Group(),g=new THREE.SphereGeometry(R,16,11);
    pivot.name=i?'Object ball '+i:'Cue ball';
    pivot.userData.ball=i;
    const uv=g.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,((i%4)+.013+uv.getX(k)*.974)/4,(3-(i>>2)+.027+uv.getY(k)*.946)/4);
    let finish=celluloid;
    if(!tex){finish=celluloid.clone();finish.color.set(palette[i>8?i-8:i])}
    const ball=new THREE.Mesh(g,finish);
    ball.name=pivot.name+' | sphere';
    ball.rotation.order='YXZ';
    ball.rotation.set(-.72+.35*Math.sin(4*i),.47+.48*Math.cos(i),.77*Math.cos(i*2.7));
    pivot.add(ball);root.add(pivot);
  }
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Union billiard room | eight foot pool table';
  let heading=0;
  const buckets=new Map();
  const mat=(name,roughness,metalness=0)=>new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
  const vec=(...v)=>new THREE.Vector3(...v);
  const axis=vec(0,1,0);
  const tau=Math.PI*2;
  function add(g,m,tone){
    if(heading)g.rotateY(heading);
    const src=g.index?g.toNonIndexed():g;
    const {position,normal,uv,color}=src.attributes;
    if(!buckets.has(m)) buckets.set(m,{position:[],normal:[],uv:[],color:[]});
    const b=buckets.get(m),p=vec(),n=vec(),c=new THREE.Color(tone);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);
      n.fromBufferAttribute(normal,i);
      b.position.push(...p);
      b.normal.push(...n);
      b.uv.push(uv.getX(i),uv.getY(i));
      b.color.push(c.r*(color?.getX(i)??1),c.g*(color?.getY(i)??1),c.b*(color?.getZ(i)??1));
    }
  }
  function build(){
    for(const [m,b] of buckets){
      const g=new THREE.BufferGeometry();
      for(const k in b)g.setAttribute(k,new THREE.Float32BufferAttribute(b[k],k==='uv'?2:3));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      root.add(mesh);
    }
    return root;
  }
  function rod(a,b,r1,r2,m,col,segments=16){
    const u=vec(...a),v=vec(...b),dir=v.clone().sub(u),center=u.add(v).multiplyScalar(.5);
    const rot=new THREE.Quaternion().setFromUnitVectors(axis,dir.clone().normalize());
    add(new THREE.CylinderGeometry(r2,r1,dir.length(),segments).applyQuaternion(rot).translate(...center),m,col);
  }
  function line(points,r,m,c,n=18,k=8){
    const path=new THREE.CatmullRomCurve3(points.map(p=>vec(...p)));
    add(new THREE.TubeGeometry(path,n,r,k),m,c);
  }
  function bead(p,x,y,z,m,c,n=12,k=8){
    add(new THREE.SphereGeometry(1,n,k).scale(x,y,z).translate(...p),m,c);
  }
  const timber=mat('French-polished walnut',.38), ebony=mat('Ebonised mouldings',.42);
  const brass=mat('Rubbed brass furniture',.33,.72),ivory=mat('Bone sight inlay',.47);
  const leather=mat('Oxblood pocket leathers',.61),net=mat('Braided flax pocket cords',.93);
  const baize=mat('Billiard cloth | bottle green',.99);
  const felt=0x116c4f, lip=0x185f46, walnut=0x723a25, honey=0x9c542d;
  const dark=0x44251d,black=0x2b2523,gold=0xd39d4f,ox=0x6b3022,cream=0xf7e5b4;
  const box=(x,y,z,w,h,d,r,m,c)=>add(new RoundedBoxGeometry(w,h,d,1,r).translate(x,y,z),m,c);
  // Fine combed cloth and the longitudinal figure of the rail timber.
  if(typeof document!=='undefined'){
    let seed=735;
    const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    for(const m of [timber,baize]){
      const canvas=document.createElement('canvas');
      const W=canvas.width=512,H=canvas.height=256;
      const ctx=canvas.getContext('2d'),data=ctx.createImageData(W,H);
      for(let j=0;j<H;j++)for(let i=0;i<W;i++){
        const u=i/W,v=j/H,x=tau*u,y=tau*v;
        const vein=y*17+1.8*Math.sin(x+y*2)+Math.sin(y*3-x*2)*.66;
        const edge=Math.min(Math.min(u,1-u)*2.392-.071,Math.min(v,1-v)*1.316-.103);
        const fade=1-Math.exp(-Math.max(edge,0)*18);
        const value=m===timber
          ?216+Math.sin(vein)*17+Math.sin(vein*2+Math.cos(x+y*2))*11+Math.sin(y*4-x)*12+17*(rnd()-.5)
          :169+fade*65+Math.cos(x*2+y)*5+(rnd()-.5)*28;
        data.data.set([value,value,value,255],(i+j*W)*4);
      }
      ctx.putImageData(data,0,0);
      const grain=new THREE.CanvasTexture(canvas);
      grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
      grain.anisotropy=8;
      m.map=grain;m.bumpMap=grain;m.bumpScale=m===timber?.002:.0015;
    }
  }

  // Cushions and rails sit over one continuous slate. Six true cut-throughs
  // leave a lip under each leather and room below for the cord bags.
  function slab(y,h,m,c){
    const s=new THREE.Shape();
    const a=1.201,b=.658;
    s.moveTo(-a+.06,-b);s.lineTo(a-.06,-b);s.quadraticCurveTo(a,-b,a,-b+.06);
    s.lineTo(a,b-.06);s.quadraticCurveTo(a,b,a-.06,b);
    s.lineTo(-a+.06,b);s.quadraticCurveTo(-a,b,-a,b-.06);
    s.lineTo(-a,-b+.06);s.quadraticCurveTo(-a,-b,-a+.06,-b);
    for(const x of [-1.124,0,1.124])for(const sign of [-1,1]){
      const hole=new THREE.Path();
      hole.absarc(x,sign*(x?.576:.586),.061,0,tau,true);
      s.holes.push(hole);
    }
    const g=new THREE.ExtrudeGeometry(s,{depth:h,curveSegments:10,bevelEnabled:false});
    g.rotateX(-Math.PI/2).translate(0,y,0);
    const {uv,position}=g.attributes;
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/(2*a),.5+position.getZ(i)/(2*b));
    add(g,m,c);
  }
  slab(.692,.045,timber,dark);
  slab(.737,.013,baize,felt);
  // Machine-turned solid walnut legs. The stepped shoulders bear the frame.
  function leg(x,z){
    const profile=[[.079,.012],[.09,.025],[.092,.043],[.084,.058],[.066,.063],[.058,.072],
                   [.054,.11],[.057,.138],[.069,.204],[.09,.252],[.091,.269],[.085,.291],
                   [.069,.306],[.06,.312],[.072,.323],[.073,.337],[.063,.345],[.061,.382],
                   [.071,.398],[.094,.407],[.099,.42],[.096,.441],[.092,.45]];
    const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),16);
    const colors=[];
    for(let i=0;i<g.attributes.position.count;i++){
      const y=g.attributes.position.getY(i),f=.86+.12*Math.sin(i*1.7)+.12*Math.cos(y*43);
      colors.push(f,f*.95,f*.9);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    add(g.translate(x,0,z),timber,walnut);
    for(const [y,r,h] of [[0,.081,.019],[.067,.065,.012],[.334,.074,.01],[.403,.089,.012]]){
      rod([x,y,z],[x,y+h,z],r,r+.002,brass,gold,16);
    }
    box(x,.485,z,.208,.091,.208,.013,timber,honey);
    box(x,.524,z,.237,.04,.237,.009,ebony,dark);
  }
  for(const side of [-1,1])for(const end of [-1,1])leg(.912*end,.388*side);

  // Framed apron panels stand proud of the inset underside. The inward
  // setback leaves the leather pockets free on all four corners.
  box(0,.642,0,2.09,.107,1.01,.009,timber,dark);
  for(const x of [-.88,0,.88])box(x,.558,0,.103,.098,.91,.007,timber,walnut);
  for(let k=0;k<4;k++){
    heading=k*Math.PI/2;
    const long=k%2===0, z=long?.485:1.024, len=long?2.087:.95;
    box(0,.603,z,len,.159,.064,.009,timber,walnut);
    box(0,.532,z+.014,len+.018,.031,.075,.006,timber,honey);
    box(0,.674,z+.021,len+.022,.036,.094,.006,timber,honey);
    box(0,.659,z+.038,len-.011,.012,.047,.003,brass,0xb98139);
    const half=long?.41:0;
    for(const x of long?[-half,half]:[0]){
      const w=long?.707:.604;
      box(x,.602,z+.032,w,.091,.018,.007,ebony,dark);
      box(x,.602,z+.044,w-.03,.07,.015,.007,timber,honey);
      box(x,.602,z+.05,w-.058,.049,.01,.004,timber,walnut);
    }
    const post=long?.916:.387;
    for(const x of [-post,post]){
      box(x,.6,z+.032,.098,.121,.043,.007,timber,walnut);
      rod([x,.601,z+.05],[x,.601,z+.059],.036,.032,brass,gold,16);
      rod([x,.601,z+.059],[x,.601,z+.064],.026,.023,ebony,dark,16);
      bead([x,.601,z+.064],.015,.015,.008,brass,gold,10,5);
    }
    for(const cx of long?[-.562,.562]:[0]){
      const mid=long?.56:1.12;
      const span=long?.978:.974;
      const p=new THREE.Shape();
      p.moveTo(-span/2-.01,mid+.049);p.lineTo(-span/2+.01,mid);
      p.lineTo(span/2-.01,mid);p.lineTo(span/2+.01,mid+.049);
      const g=new THREE.ExtrudeGeometry(p,{depth:.033,bevelSegments:2,bevelThickness:.005,bevelSize:.005});
      add(g.rotateX(Math.PI/2).translate(cx,.791,0),baize,lip);
      box(cx,.741,mid+.096,span,.117,.099,.011,timber,walnut);
      box(cx,.765,mid+.14,span-.014,.011,.012,.003,brass,gold);
      box(cx,.7,mid+.107,span+.009,.028,.084,.006,ebony,dark);
      box(cx,.795,mid+.093,span-.012,.019,.101,.006,timber,honey);
      for(const x of [-.28,0,.28]){
        const sight=new THREE.BoxGeometry(.015,.002,.015).rotateY(Math.PI/4);
        add(sight.translate(cx+x,.805,mid+.092),ivory,cream);
      }
    }
  }
  heading=0;

  function pocket(x,z){
    const side=x===0, a=Math.atan2(Math.sign(x),Math.sign(z));
    const sweep=side?1.66:1.59;
    const lip=[[.058,.751],[.058,.789],[.061,.801],[.071,.807],[.11,.807],[.12,.802],
               [.125,.791],[.125,.718],[.115,.699],[.06,.699],[.058,.751]];
    const rail=new THREE.LatheGeometry(lip.reverse().map(p=>new THREE.Vector2(...p)),16,a-sweep,2*sweep);
    add(rail.translate(x,0,z),leather,ox);
    // Cut leather ends close against the two cushion noses.
    const cut=new THREE.Shape(lip.slice(0,-1).map(p=>new THREE.Vector2(...p)));
    for(const sign of [-1,1]){
      const end=new THREE.ShapeGeometry(cut);
      if(sign===1){
        for(let i=0;i<end.index.count;i+=3){
          const q=end.index.getX(i);
          end.index.setX(i,end.index.getX(i+1));end.index.setX(i+1,q);
        }
        end.computeVertexNormals();
      }
      add(end.rotateY(a+sweep*sign-Math.PI/2).translate(x,0,z),leather,ox);
    }
    const well=new THREE.LatheGeometry([new THREE.Vector2(.061,.752),new THREE.Vector2(.058,.682)],22).translate(x,0,z);
    add(well,leather,0x321d19);
    const at=(b,r,y)=>[x+Math.sin(a+b)*r,y,z+Math.cos(a+b)*r];
    const arc=(r,y)=>Array.from({length:11},(_,k)=>at((k/5-1)*sweep,r,y));
    line(arc(.124,.776),.007,brass,gold,16,5);
    line(arc(.073,.807),.004,leather,0xa95c36,16,5);
    for(const angle of [-1.13,0,1.13]){
      bead(at(angle,.103,.806),.009,.004,.009,brass,gold,6,4);
    }
    for(const sense of [-1,1])for(let i=0;i<7;i++){
      const path=Array.from({length:5},(_,k)=>at((i+.5*sense*k)*tau/7,[.061,.064,.059,.05,.027][k],.692-.042*k));
      line(path,.0031,net,i%2?0xc2a77a:0xa98c65,4,4);
    }
    rod([x,.51,z],[x,.534,z],.023,.036,leather,ox,14);
    bead([x,.513,z],.024,.011,.024,leather,dark,10,5);
  }
  for(const x of [-1.124,0,1.124])for(const sign of [-1,1])pocket(x,sign*(x===0?.586:.576));

  // Flush foot spot and head spot inlaid into the playing cloth.
  for(const x of [-.56,.56])rod([x,.749,0],[x,.7505,0],.009,.009,ivory,0xb4ae8f,16);
  build();
  balls(root);
  setState(root,false);
  return root;
}
