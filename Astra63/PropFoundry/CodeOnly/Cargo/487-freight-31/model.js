import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[1.17,.77,1];
const tau=Math.PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

function stream(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function paint(name,w,h,fn){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  fn(canvas.getContext('2d'),w,h);
  const tex=new THREE.CanvasTexture(canvas);
  tex.name=name;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=8;
  return tex;
}

// Twelve cuts through the log, from long heartwood arches to straighter edge grain.
function sawFaces(){
  const rnd=stream(2875);
  return paint('Fir heartwood, knots and rip saw marks',2048,1536,(c,w,h)=>{
    const band=h/12;
    for(let k=0;k<12;k++){
      c.save();
      c.translate(0,k*band);
      c.beginPath(); c.rect(0,0,w,band); c.clip();
      c.fillStyle='#f7deb7'; c.fillRect(0,0,w,band);
      const x0=.15+rnd()*.72;
      const bend=20+rnd()*100;
      const knots=[];
      for(let j=0;j<k%4;j++)knots.push([rnd()*w,rnd()*band,10+rnd()*17]);
      const grain=(x,y)=>{
        let v=y+Math.sin(x*.011+y*.01)*3+Math.sin(x*.004+y*.023)*7;
        const dist=(x/w-x0)*5;
        v+=(Math.sqrt(dist*dist+.03+.005*Math.abs(y))-1)*bend;
        for(const [u,b,r] of knots){
          const dx=(x-u)/(r*2),dy=(v-b)/(r*.69);
          v+=r*.64*Math.exp(-dx*dx-dy*dy)*Math.tanh(dy*3);
        }
        return v;
      };
      for(let j=-380;j<260;j+=5+rnd()*6){
        c.lineWidth=.6+rnd()*2.9;
        c.strokeStyle='rgba(153,79,29,'+(.08+rnd()*.25)+')';
        c.beginPath();
        for(let x=0;x<=w;x+=8)c.lineTo(x,grain(x,j));
        c.stroke();
        c.lineWidth=1.3;
        c.strokeStyle='rgba(255,251,203,.54)';
        c.beginPath();
        for(let x=0;x<=w;x+=8)c.lineTo(x,grain(x,j+1));
        c.stroke();
      }
      for(const [x,y,r] of knots){
        for(let i=0;i<6;i++){
          c.beginPath();
          c.ellipse(x,y,r*(1-.157*i),r*(1-.157*i)*.54,.08,0,tau);
          c.fillStyle='rgba(104,46,20,'+(.13+i*.039)+')';
          c.fill(); c.strokeStyle='rgba(128,71,36,.44)'; c.stroke();
        }
      }
      for(let i=0;i<1150;i++){
        const x=rnd()*w,y=rnd()*band,len=rnd()**3*250;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+len,y+2-rnd()*4);
        c.lineWidth=.38+rnd();
        c.strokeStyle=i%3?'rgba(100,51,28,.16)':'rgba(255,249,201,.56)';
        c.stroke();
      }
      for(let x=0;x<w;x+=5+rnd()*3){
        c.strokeStyle='rgba(105,64,31,'+rnd()*.075+')';
        c.beginPath(); c.moveTo(x,0); c.lineTo(x+5,band); c.stroke();
      }
      c.restore();
    }
  });
}
function crosscuts(){
  const rnd=stream(31865);
  return paint('Checked end grain, concentric growth rings and red sealing paint',1536,768,(c)=>{
    for(let i=0;i<64;i++){
      c.save();
      c.translate(i%8*192,Math.floor(i/8)*96);
      c.beginPath();c.rect(0,0,192,96);c.clip();
      c.fillStyle='#efd4ad';
      c.fillRect(0,0,192,96);
      const x=rnd()*260-32,y=rnd()*220-60;
      for(let r=3;r<300;r+=3+rnd()*5){
        c.beginPath();
        c.lineWidth=.8+rnd()*2.6;
        c.strokeStyle='rgba(133,61,28,'+(.16+rnd()*.28)+')';
        for(let j=0;j<=72;j++){
          const a=j*tau/72;
          const d=r*(1+.038*Math.sin(a*4)+.016*Math.sin(a*7));
          c.lineTo(x+Math.cos(a)*d*1.16,y+Math.sin(a)*d);
        }
        c.stroke();
      }
      for(let k=0;k<3;k++){
        const x=8+rnd()*175, top=rnd()<.5?0:96;
        c.beginPath();c.moveTo(x-1.7,top);c.lineTo(x+2,top);
        c.lineTo(x+(rnd()-.5)*19,top+(top?-1:1)*(12+rnd()*35));
        c.fillStyle='rgba(89,44,22,.67)'; c.fill();
      }
      if(i%6===1){
        // Worn end sealer on part of a sawn lot.
        for(let j=0;j<96;j++){
          c.fillStyle='rgba(159,48,29,'+(.55+rnd()*.42)+')';
          c.fillRect(0,j,31+rnd()*10,.96);
        }
      }
      for(let j=0;j<230;j++){
        c.fillStyle='rgba(110,70,33,.16)';
        c.fillRect(rnd()*192,rnd()*96,1,2+rnd()*7);
      }
      c.restore();
    }
  });
}
function tarredFibre(){
  const tex=paint('Tarred flax diagonal lay',384,128,(c,w,h)=>{
    c.fillStyle='#375552'; c.fillRect(0,0,w,h);
    for(let k=-4;k<12;k++){
      for(const [x,t,shade] of [[0,11,'#152d2d'],[8,7,'#819188']]){
        c.beginPath();c.moveTo(k*48+x,0); c.lineTo((k+3)*48+x,h);
        c.strokeStyle=shade; c.lineWidth=t; c.stroke();
      }
    }
  });
  if(tex)tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  return tex;
}

export function createProp(){
  const rnd=stream(2291);
  const pile=new THREE.Group();
  pile.name='Stickered and lashed sawn fir';
  function material(name,color,roughness,metalness=0,extra={}){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
    m.name=name;
    return m;
  }
  const flank=material('Fresh sawn fir faces',0xf6f1ee,.85,0,{map:sawFaces(),vertexColors:true});
  const ends=material('Saw checked fir end grain',0xffffff,.89,0,{map:crosscuts(),vertexColors:true});
  const cord=material('Hawser lashings',0xf9f2de,.85,0,{map:tarredFibre()});
  const iron=material('Forged forest green corner saddles',0x28514d,.58,.42);
  const brass=material('Hammered copper saddle rivets',0xc58044,.47,.63);
  const oak=material('Burnished hardwood winding levers',0x914024,.54);
  const linen=material('Waxed flax stopper knots',0xb98b54,.89);
  function mesh(g,m,x=0,y=0,z=0){
    const part=new THREE.Mesh(g,m);
    part.position.set(x,y,z);
    pile.add(part);
    return part;
  }

  // Long faces and cut faces are separately packed, with a narrow bevel around
  // every board. The two octagons may be slightly offset by the rough saw cut.
  function buf(){return {pos:[],color:[],uv:[],tri:[]}}
  const long=buf(),short=buf();
  function point(b,p,u,v,c){
    b.pos.push(p.x,p.y,p.z); b.uv.push(u,v); b.color.push(c.r,c.g,c.b);
  }
  function flush(b,m){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.tri); g.computeVertexNormals();
    mesh(g,m);
  }
  function beam(x,y,z,length,height,width,across,colour){
    const c=new THREE.Color(colour);
    const y0=height/2,z0=width/2;
    const bevel=.004+rnd()*.0017;
    const tilt=(rnd()-.5)*.056;
    function corner(s,k,tip=false){
      const Y=y0-(tip?.003:0),Z=z0-(tip?.003:0);
      const e=bevel*(tip?.63:1);
      const [u,v]=[[Y-e,-Z],[Y,-Z+e],[Y,Z-e],[Y-e,Z],
        [-Y+e,Z],[-Y,Z-e],[-Y,-Z+e],[-Y+e,-Z]][k%8];
      const t=s*(length/2-(tip?0:.0047))+v*tilt;
      return across?V(x-v,y+u,z+t):V(x+t,y+u,z+v);
    }
    for(let k=0;k<8;k++){
      const stripe=Math.floor(rnd()*12);
      const shift=.024+rnd()*.087;
      const broad=k%2===1;
      const edge=broad?[[0,.54],[.084,1],[.916,1],[1,.54]]:[[0,.72],[1,.88]];
      // A strip of oxidised sap and trapped dirt follows the contacted edges.
      for(let i=0;i<edge.length;i++){
        const [t,light]=edge[i];
        const idx=long.pos.length/3;
        for(const s of [-1,1]){
          const p=corner(s,k).lerp(corner(s,k+1),t);
          const u=shift+(s<0?0:length*.305);
          const v=(stripe+.062+.876*t)/12;
          const tint=c.clone().multiplyScalar(light*(k===1?.91:1));
          point(long,p,u,v,tint);
        }
        if(i)long.tri.push(idx-2,idx,idx+1,idx-2,idx+1,idx-1);
      }
    }
    for(const s of [-1,1]){
      const tile=Math.floor(rnd()*64),offset=short.pos.length/3;
      for(let i=0;i<2;i++)for(let k=0;k<8;k++){
        const p=corner(s,k,i===0);
        const u=(tile%8+.5+(across?x-p.x:p.z-z)/width*.94)/8;
        const v=(Math.floor(tile/8)+.5+(p.y-y)/height*.9)/8;
        point(short,p,u,v,c.clone().multiplyScalar(i===0?1:.51));
      }
      function face(a,b,d){
        short.tri.push(offset+a,offset+(s>0?b:d),offset+(s>0?d:b));
      }
      for(let k=1;k<7;k++)face(0,k,k+1);
      for(let j=0;j<8;j++){
        const next=(j+1)%8;
        face(j,8+j,next);
        face(next,8+j,8+next);
      }
    }
  }

  const stock=[0xecc087,0xc18952,0xd09960,0xe1b17d,0xb27645,0xc38954,0xd8a765];
  let y=0;
  for(let i=0;i<8;i++){
    if(i===0||i===3||i===6){
      const dh=i?.046:.118;
      for(const x of [-1.069,0,1.069]){
        beam(x,y+dh/2,0,i?1.174:1.247,dh,i?.082:.148,true,i?0x935c30:0x774329);
      }
      y+=dh;
    }
    const h=i<3?.116:i<6?.103:.092;
    const count=[6,5,6,6,6,5,6,5][i];
    const starts=[-.556];
    for(let j=1;j<count;j++)starts.push(-.556+1.112*j/count+(rnd()-.5)*.037);
    starts.push(.556);
    for(let j=0;j<count;j++){
      const width=starts[j+1]-starts[j]-.008;
      const z=starts[j]+width/2+.004;
      const length=2.727+rnd()*.155;
      beam((rnd()-.5)*.119,y+h/2,z,length,h-.001,width,false,
        stock[Math.floor(rnd()*stock.length)]);
    }
    y+=h;
  }
  flush(long,flank);flush(short,ends);

  // Metal saddles turn each double lashing over the edges without bruising the fir.
  const top=y, bottom=.118, mid=(top+bottom)*.5;
  function box(m,x,y,z,w,h,d,b){
    return mesh(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function twist(pts,r,mat,segments,sides,closed=false){
    const curve=new THREE.CatmullRomCurve3(pts,closed);
    const g=new THREE.TubeGeometry(curve,segments,r,sides,closed);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*curve.getLength()/.21);
    return mesh(g,mat);
  }
  for(const anchor of [-.816,.816]){
    for(const side of [-1,1]){
      box(iron,anchor,top+.007,side*.503,.143,.014,.128,.004);
      box(iron,anchor,top-.046,side*.559,.143,.112,.014,.005);
      for(const adj of [-1,1]){
        const x=anchor+adj*.053;
        mesh(new THREE.CylinderGeometry(.007,.009,.006,9),brass,x,top+.016,side*.477);
        const rivet=mesh(new THREE.CylinderGeometry(.007,.009,.006,9),brass,x,top-.078,side*.569);
        rivet.rotation.x=side*Math.PI/2;
      }
    }
    for(const s of [-1,1]){
      const x=anchor+s*.021;
      const loop=[V(x,bottom-.015,.486),V(x,bottom-.014,.544),V(x,bottom,.566),
        V(x,bottom+.052,.568),V(x,mid-.133,.575),V(x,mid-.061,.596),
        V(anchor+s*.015,mid,.627),V(x,mid+.052,.598),V(x,top-.132,.582),
        V(x,top-.037,.58),V(x,top+.009,.58),V(x,top+.028,.56),
        V(x,top+.029,.462),V(x,top+.017,0),V(x,top+.029,-.463),
        V(x,top+.028,-.555),V(x,top+.009,-.58),V(x,top-.034,-.58),
        V(x,top-.115,-.582),V(x,bottom+.038,-.569),
        V(x,bottom,-.566),V(x,bottom-.014,-.548),V(x,bottom-.015,-.479),
        V(x,bottom-.015,0)];
      twist(loop,.015,cord,146,9,true);
    }
    // Turn a short bar through the doubled purchase and seize it in place.
    const lever=mesh(new THREE.LatheGeometry([
      [.001,-.162],[.016,-.162],[.022,-.156],[.022,-.13],[.017,-.124],
      [.016,-.075],[.022,-.032],[.022,.037],[.018,.084],
      [.021,.094],[.021,.12],[.016,.125],[.001,.125]
    ].map(p=>new THREE.Vector2(...p)),12),oak,anchor,mid,.595);
    lever.rotation.z=anchor>0?1.04:1.25;
    for(let k=-2;k<=2;k++){
      const strand=[];
      for(let j=0;j<12;j++){
        const a=tau*j/12;
        strand.push(V(anchor+.037*Math.cos(a),mid+.009*k,.603+.039*Math.sin(a)));
      }
      twist(strand,.0053,linen,12,6,true);
    }
    twist([V(anchor+.024,mid+.012,.632),V(anchor+.04,mid-.017,.621),
      V(anchor+.018,mid-.032,.637),V(anchor-.002,mid+.005,.647),
      V(anchor+.013,mid+.014,.645),V(anchor+.019,mid-.041,.643),
      V(anchor+.037,mid-.07,.63)],.006,linen,19,6);
  }
  const b=new THREE.Box3().setFromObject(pile,true),p=b.getCenter(V(0,0,0));
  pile.position.set(-p.x,-b.min.y,-p.z);
  return pile;
}
