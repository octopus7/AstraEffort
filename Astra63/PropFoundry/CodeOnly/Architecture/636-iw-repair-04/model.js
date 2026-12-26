import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.39,.207,1];

// I636. Sill pivot at (0,0,0). Fits a 1.20 x 2.30 m opening in a
// 250 mm wall, +Z outdoors. The applied architraves lap over both faces.
export function createProp(){
  const group=new THREE.Group();
  group.name='Boarded dock office door';
  let seed=786391;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const span=(a,b)=>a+rnd()*(b-a);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const PI=Math.PI,TAU=2*PI;
  const tint=(v,k=1)=>new THREE.Color(v).multiplyScalar(k);

  // Fibres flow around each knot, and long thin flakes expose the old primer.
  function grain(painted){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=1024;c.height=256;
    const g=c.getContext('2d');
    let state=painted?132:49;
    const r=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const knots=[[134,65,18],[438,192,14],[734,121,24],[952,218,10]];
    const warp=(x,y)=>{
      let w=2*Math.sin(.021*x+y*.106)+2*Math.cos(.009*x+y*.075);
      for(const [a,b,s] of knots){
        const k=(y-b)/s,d=(x-a)/(s*2.5);
        w+=Math.sign(k)*s*.84*Math.exp(-d*d-k*k*.83);
      }
      return w;
    };
    g.fillStyle=painted?'#eaeeeb':'#f3e5d5';
    g.fillRect(0,0,1024,256);
    for(let i=0;i<1400;i++){
      const x=1040*r()-150,y=r()*269-6,len=r()**2*670;
      g.strokeStyle=i%4?'rgba(69,46,26,.20)':'rgba(255,255,239,.37)';
      g.globalAlpha=painted?.32:.78;
      g.lineWidth=.36+r()**4*2.6;g.beginPath();
      for(let j=0;j<len;j+=5)g.lineTo(x+j,y+warp(x+j,y)+r()*.61);
      g.stroke();
    }
    g.globalAlpha=painted?.13:.53;
    for(const [x,y,s] of knots){
      for(let i=1;i<8;i++){
        g.strokeStyle='#704631';g.lineWidth=.8+r()*1.8;
        g.beginPath();g.ellipse(x,y,s*1.51*i/8,s*.69*i/8,-.117,0,TAU);g.stroke();
      }
      g.fillStyle='#562f1b';
      g.beginPath();g.ellipse(x,y,s*.63,s*.28,-.125,0,TAU);g.fill();
    }
    g.globalAlpha=1;
    for(let i=0;i<3200;i++){
      const x=r()*1024,y=r()*256,l=.4+r()**5*13;
      g.fillStyle=i%3?'rgba(65,40,36,.14)':'rgba(255,246,215,.27)';
      g.fillRect(x,y,l,.49+r()**2*1.12);
    }
    if(painted){
      for(let i=0;i<125;i++){
        const x=r()*1024,y=r()*256;
        g.fillStyle=i%2?'rgba(255,245,211,.44)':'rgba(63,46,31,.37)';
        for(let j=0;j<6;j++)g.fillRect(x+r()*14,y+r()*7,1+r()**3*18,.25+r()*2.2);
      }
    }
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;
    return texture;
  }
  const lumber=grain(false),enamel=grain(true);

  function rolledGlass(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=256;c.height=384;
    const ctx=c.getContext('2d');
    const film=ctx.createLinearGradient(0,0,122,385);
    for(const [p,c] of [[0,'#9dbdc5'],[.22,'#edf7fa'],[.44,'#ccdbdc'],[.63,'#a6c1cb'],[1,'#7796a3']])
      film.addColorStop(p,c);
    ctx.fillStyle=film;ctx.fillRect(0,0,256,384);
    for(let i=0;i<160;i++){
      const x=128+121*Math.sin(i*2.761);
      ctx.fillStyle=i%3?'rgba(70,88,82,.046)':'rgba(241,246,235,.077)';
      ctx.fillRect(x,0,1.42,94+267*Math.abs(Math.cos(i*4.87)));
    }
    for(const [y,w] of [[242,25],[267,6],[313,3]]){
      ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y-165);ctx.lineWidth=w;
      ctx.strokeStyle='rgba(243,252,250,.137)';ctx.stroke();
    }
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;return map;
  }

  // Batch the solids by finish. Each piece gets its own grain orientation.
  const batches=[];
  function finish(name,roughness,metalness=0,map=null) {
    const xyz=[],uv=[],norm=[],colors=[];
    const material=new THREE.MeshStandardMaterial({name,map,vertexColors:true,metalness,roughness});
    const g=new THREE.BufferGeometry(),m=new THREE.Mesh(g,material);
    group.add(m);m.name=name;
    const batch={
      add(geometry,color,x,y,z,rx=0,ry=0,rz=0,vertical=false){
        const flat=geometry.index?geometry.toNonIndexed():geometry;
        const {position,normal,uv:tex}=flat.attributes;
        const a=V(),b=V(),rot=new THREE.Euler(rx,ry,rz,'ZYX');
        const sx=rnd(),sy=rnd(),base=tint(color);
        for(let i=0;i<position.count;i++){
          a.fromBufferAttribute(position,i);b.fromBufferAttribute(normal,i);
          if(map===lumber&&lumber||map===enamel&&enamel){
            let u=a.x,v=a.y;
            if(Math.abs(b.x)>.7)u=a.z;
            else if(Math.abs(b.y)>.7)v=a.z;
            uv.push((vertical?v:u)*.61+sx,(vertical?u:v)*2.44+sy);
          } else uv.push(tex.getX(i),tex.getY(i));
          a.applyEuler(rot);b.applyEuler(rot);
          xyz.push(a.x+x,a.y+y,a.z+z);
          norm.push(b.x,b.y,b.z);
          const tone=map?Math.min(1,.72+Math.max(0,y+a.y)*.32):1;
          colors.push(base.r*tone,base.g*tone,base.b*tone);
        }
        if(flat!==geometry)flat.dispose();geometry.dispose();
      },
      end(){
        for(const [key,buf,n] of [['position',xyz,3],['normal',norm,3],['color',colors,3],['uv',uv,2]])
          g.setAttribute(key,new THREE.Float32BufferAttribute(buf,n));
      }
    };
    batches.push(batch);return batch;
  }
  const paint=finish('Dark teal • weathered gloss paint',.62,.03,enamel);
  const timber=finish('Saw-cut pitch pine • heartwood and knots',.84,0,lumber);
  const brass=finish('Old gold brass • rubbed high points',.36,.71);
  const black=finish('Black iron • forged straps and square nails',.56,.61);
  const chips=finish('Paint losses and checking',.94);
  const sill=finish('Buff granite • worn sill',.9);
  const panes=finish('Smoky blue rippled glazing',.23,.22,rolledGlass());
  const teal=0x255052,shadow=0x163336,light=0x39706d,mid=0x2d5c5d;

  function block(mat,color,w,h,d,x,y,z,r=.004,rot=0){
    mat.add(new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.45,h*.45,d*.45)),
      color,x,y,z,0,0,rot,h>w);
  }
  function pin(mat,color,x,y,z,r,h,axis='z',sides=12,end=r){
    mat.add(new THREE.CylinderGeometry(end,r,h,sides),color,x,y,z,axis==='z'?PI/2:0,0,0);
  }
  function polygon(mat,color,outline,depth,x,y,z,r=0,rot=0){
    const shape=new THREE.Shape(outline.map(([u,v])=>new THREE.Vector2(u,v)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:depth-2*r,bevelEnabled:r>0,bevelSegments:1,bevelSize:r,bevelThickness:r});
    geo.translate(0,0,-depth/2+r);
    mat.add(geo,color,x,y,z,0,0,rot);
  }
  function scar(x,y,z,len,w,angle,tone){
    polygon(chips,tone,[[0,0],[len*.5,w],[len*.82,w*.22],[len,0],[len*.32,-w*.6]],.0007,x,y,z,0,angle);
  }
  function stud(x,y,z,face=1,mat=brass,color=0xd4a254,r=.006){
    pin(mat,color,x,y,z,r,.004,'z',8);
    block(black,0x533e29,r*1.31,r*.19,.0013,x,y,z+face*.0024,.0004,span(-1,1));
  }

  // Rebate, projecting jamb mouldings and layered drip cap.
  block(sill,0x998f80,1.438,.066,.353,0,.033,0,.011);
  block(sill,0x756b59,1.414,.014,.024,0,.034,.168,.004);
  block(paint,shadow,1.194,2.227,.081,0,1.184,.022,.006);
  for(const side of [-1,1]){
    block(paint,mid,.026,2.241,.251,side*.587,1.183,0);
    block(paint,shadow,.035,2.213,.078,side*.57,1.174,-.066);
    for(const face of [-1,1]){
      const z=face*.15;
      block(paint,teal,.129,2.276,.055,side*.639,1.194,z);
      block(paint,light,.018,2.208,.022,side*.598,1.175,z+face*.028);
      block(paint,shadow,.017,2.189,.015,side*.674,1.175,z+face*.025);
      block(paint,mid,.038,2.211,.026,side*.689,1.183,z+face*.03,.006);
      block(paint,mid,.151,.256,.077,side*.638,.194,z,.007);
      block(paint,light,.153,.025,.084,side*.638,.32,z,.005);
      block(paint,mid,.147,.154,.078,side*.636,2.332,z,.007);
      block(paint,light,.151,.025,.082,side*.636,2.252,z,.004);
    }
  }
  block(paint,teal,1.17,.128,.252,0,2.355,0);
  for(const f of [-1,1]){
    block(paint,mid,1.127,.11,.055,0,2.353,f*.152,.006);
    block(paint,light,1.141,.033,.065,0,2.29,f*.155);
    block(paint,shadow,1.127,.037,.012,0,2.355,f*.182);
    block(paint,light,1.115,.018,.015,0,2.352,f*.186);
  }
  block(paint,shadow,1.444,.044,.398,0,2.423,0,.007);
  block(paint,light,1.485,.037,.421,0,2.46,0,.006);
  block(paint,mid,1.534,.043,.448,0,2.493,0,.009);
  block(black,0x455353,1.55,.016,.464,0,2.519,0,.005);

  // Moulded rails and stiles, with inset panels on both faces.
  for(const f of [-1,1]){
    const face=.022+f*.047;
    for(const side of [-1,1]){
      block(paint,teal,.127,2.207,.021,side*.499,1.18,face);
      const px=.219*side;
      block(paint,0x214648,.396,.637,.028,px,.544,face-f*.006,.018);
      block(paint,mid,.316,.55,.037,px,.544,face+f*.001,.013);
      for(const edge of [-1,1]){
        block(paint,light,.022,.642,.027,px+edge*.185,.544,face+f*.012,.006);
        block(paint,light,.369,.021,.027,px,.544+edge*.31,face+f*.012);
        block(paint,light,.024,1.046,.026,px+edge*.185,1.662,face+f*.012,.006);
        block(paint,light,.378,.024,.026,px,1.662+edge*.517,face+f*.012,.005);
      }
      for(const upper of [-1,1]){
        const py=1.663+upper*.254;
        block(panes,upper===1?0x789ca1:0x56777f,.35,.492,.019,px,py,face,.005);
        for(let k=0;k<3;k++){
          const y=py+span(-.17,.07);
          scar(px+span(-.141,.141),y,face+f*.00984,span(.027,.114),.001,1.54,upper>0?0x9db0ad:0x6f8888);
        }
      }
      block(paint,teal,.371,.038,.034,px,1.663,face+f*.01);
      block(paint,light,.357,.014,.014,px,1.663,face+f*.028,.003);
    }
    block(paint,mid,1.033,.137,.021,0,.149,face);
    block(paint,mid,1.057,.231,.019,0,1.001,face);
    block(paint,mid,1.076,.089,.021,0,2.232,face);
    block(paint,mid,.053,1.069,.025,0,1.655,face+f*.006);
    block(paint,mid,.06,.679,.025,0,.548,face+f*.005);
    block(paint,teal,1.112,.033,.044,0,1.125,face+f*.008);
    block(paint,light,1.11,.019,.028,0,.881,face+f*.008);
    block(brass,0x976c37,1.089,.106,.012,0,.14,face+f*.015,.003);
    for(const x of [-.517,-.241,.241,.517])stud(x,.154,face+f*.023,f);
  }

  // A star crack and missing chip in the upper left pane.
  for(const f of [-1,1]){
    const z=.022+f*.05695;
    for(const [x,y] of [[-.377,2.064],[-.337,2.167],[-.173,2.166],[-.059,2.1],[-.122,1.947],[-.327,1.977]]){
      const elbow=[(x-.256)*.5+span(-.014,.014),(y+2.07)*.5];
      for(const [a,b] of [[[-.256,2.07],elbow],[elbow,[x,y]]]){
        const dx=b[0]-a[0],dy=b[1]-a[1];
        scar(a[0],a[1],z,Math.hypot(dx,dy),.002,Math.atan2(dy,dx),0xabc0b7);
      }
    }
    polygon(chips,0x223636,[[-.04,.016],[.012,.026],[.027,.001],[.01,-.026],[-.019,-.018]],.001,-.256,2.07,z);
  }

  // Recessed post slot, keyhole, fluted brass rose, two turned knobs.
  for(const f of [-1,1]){
    const z=.022+f*.06;
    block(brass,0x9c6934,.381,.105,.013,0,1.003,z,.006);
    block(black,0x342e26,.32,.062,.012,0,.998,z+f*.008);
    block(brass,0xb78041,.327,.046,.019,0,1.006,z+f*.014,.006);
    pin(brass,0xab7736,.496,1.029,z+f*.008,.052,.014,'z',16);
    polygon(brass,0xa67336,[[-.034,-.082],[-.028,-.109],[0,-.126],[.028,-.109],
      [.034,-.08],[.034,.082],[.025,.103],[0,.118],[-.027,.096],[-.034,.079]],.012,.496,.988,z,.003);
    pin(black,0x302c23,.496,.934,z+f*.008,.011,.006);
    polygon(black,0x2f2820,[[-.012,-.027],[.012,-.027],[.004,0],[-.004,0]],.003,.496,.933,z+f*.01);
    pin(brass,0xdeb256,.496,1.029,z+f*.024,.039,.019,'z',16);
    pin(brass,0x744d2b,.496,1.029,z+f*.046,.019,.051,'z',12);
    brass.add(new THREE.SphereGeometry(.046,16,10).scale(1,1,.89),0xc0863e,.496,1.029,z+f*.088);
    for(const x of [-.173,.173])stud(x,1.004,z+f*.009,f);
    for(const y of [.887,1.087])stud(.496,y,z+f*.008,f);
  }
  // Interior iron straps and working hinge knuckles.
  for(const y of [.39,1.029,2.226]){
    block(black,0x353b39,.087,.175,.032,-.629,y,-.183);
    polygon(black,0x384040,[[0,-.04],[.085,-.042],[.157,-.021],[.298,-.017],[.338,-.039],[.381,0],
      [.338,.037],[.298,.018],[.157,.021],[.085,.043],[0,.04]],.017,-.569,y,-.055,.002);
    block(black,0x414b48,.025,.097,.161,-.568,y,-.12,.006);
    for(const k of [-1,0,1])pin(black,k===0?0x626055:0x333936,-.582,y+k*.056,-.191,.024,.051,'y',12);
    for(const x of [-.515,-.435,-.231])stud(x,y,-.067,-1,black,0x737469,.009);
    for(const dy of [-.056,.056])stud(-.632,y+dy,-.201,-1,black,0x777466,.011);
  }

  for(const s of [-1,1]){
    for(let i=0;i<23;i++){
      const y=span(.337,2.226),len=span(.016,.117);
      const x=s*(rnd()<.5?.598:.686);
      scar(x+span(-.005,.005),y,(Math.abs(x)>.63?.193:.189),len,span(.0006,.0035),
        PI/2+span(-.048,.048),rnd()<.54?0xad8054:0x7e6441);
    }
    for(let i=0;i<19;i++){
      const x=s*span(.072,.363);
      scar(x,span(.29,.71),.088,span(.02,.111),span(.0006,.002),PI*.5,0x766846);
    }
  }

  // Three unequal rough-sawn barricades, packed out at the two upper
  // crossings so that the shanks land on the jambs, not in thin air.
  function board(x0,y0,x1,y1,width,z,tone,packed){
    const x=(x0+x1)*.5,y=(y0+y1)*.5,a=Math.atan2(y1-y0,x1-x0);
    const half=Math.hypot(x1-x0,y1-y0)*.5,h=width*.5;
    const points=[];
    for(const s of [-1,1]){
      for(const [du,dv] of [[-.009,-1],[.004,-.79],[-.004,-.48],[-.086,-.46],
        [-.003,-.38],[.01,.04],[-.016,.21],[-.011,.55],[-.006,.74],[-.044,.84],[-.031,1]]){
        const drift=.17*Math.sin(37*x0+17*y0+8*s);
        points.push([s*(half+du*(.71+.49*Math.cos(5*dv+27*y1+s))*span(.69,1.41)),
          s*((dv+drift*(1-dv*dv))*h)]);
      }
      for(let j=0;j<12;j++)points.push([s*half*(1-(j+1)/6.7),s*(h+span(-.004,.004))]);
    }
    polygon(timber,tone,points,.047,x,y,z,.0029,a);
    const xy=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)];
    for(const s of [-1,1]){
      const along=(.649*s-x)/Math.cos(a);
      if(packed)block(timber,0x946339,.113,.109,.054,...xy(along,0),z-.049,.005,a);
      for(const dy of [-1,1]){
        const [nx,ny]=xy(along+span(-.017,.017),h*dy*span(.42,.61));
        pin(chips,0x694429,nx,ny,z+.024,.0161,.002,'z',8);
        pin(black,0x3e3b33,nx,ny,z+.026,.0128,.007,'z',7,.0116);
        pin(black,0x74706a,nx-.001,ny+.001,z+.030,.0083,.002,'z',5,.0069);
      }
      for(let j=0;j<5;j++){
        const [sx,sy]=xy(s*(half-span(.036,.115)),span(-.87,.87)*h);
        scar(sx,sy,z+.0238,span(.058,.22),span(.001,.0043),a+(s>0?PI:0)+span(-.025,.025),0x785036);
      }
      for(let j=0;j<12;j++){
        const [sx,sy]=xy(span(-half+.068,half-.26),h*s*span(.86,.99));
        scar(sx,sy,z+.0238,span(.028,.216),span(.001,.003),a+span(-.02,.02),0xdda768);
      }
    }
  }
  board(-.743,1.965,.746,1.76,.201,.217,0xc58c54,false);
  board(-.764,1.622,.743,.315,.185,.217,0xb67a48,false);
  board(-.77,.368,.772,1.516,.218,.268,0xdaa164,true);
  for(const batch of batches)batch.end();
  return group;
}
