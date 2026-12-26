import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.49,.276,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='The Anchor | folding tavern bill of fare';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const pi=Math.PI;
  let seed=739421;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const cream='#f4ead0',gold='#f0be65',sage='#92c7bd';
  function paint(name,w,h,draw){
    if(typeof document==='undefined')return null;
    const cv=document.createElement('canvas');
    cv.width=w;cv.height=h;
    draw(cv.getContext('2d'),w,h);
    const texture=new THREE.CanvasTexture(cv);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=4;texture.name=name;
    return texture;
  }
  function nameplate(ctx,w,h){
    ctx.fillStyle='#194042';ctx.fillRect(0,0,w,h);
    ctx.fillStyle=gold;
    ctx.textAlign='center';
    ctx.font='bold 112px Georgia,serif';
    ctx.fillText('T H E   A N C H O R',w/2,126,1084);
    for(const k of [-1,1]){
      ctx.save();ctx.translate(w/2+k*640,h/2);
      ctx.strokeStyle=gold;ctx.lineWidth=8;
      ctx.beginPath();ctx.arc(0,-44,13,0,2*pi);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-32,-22);ctx.lineTo(32,-22);
      ctx.moveTo(0,-34);ctx.lineTo(0,49);
      ctx.moveTo(-43,8);ctx.quadraticCurveTo(-45,47,0,52);
      ctx.quadraticCurveTo(45,47,43,8);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-57,14);ctx.lineTo(-29,17);ctx.lineTo(-44,-3);
      ctx.moveTo(29,17);ctx.lineTo(57,14);ctx.lineTo(44,-3);ctx.fill();
      ctx.restore();
    }
  }
  function chalkboard(drinks){
    return paint(drinks?'Hand-lettered draught list':'Chalk drawing of the daily menu',1024,1344,(g,w,h)=>{
      const gradient=g.createRadialGradient(480,485,67,532,628,885);
      gradient.addColorStop(0,'#27443f');gradient.addColorStop(1,'#102a28');
      g.fillStyle=gradient;g.fillRect(0,0,w,h);
      g.lineCap='round';g.lineJoin='round';
      // Soft erased marks and chalk dust.
      for(let i=0;i<102;i++){
        g.strokeStyle='rgba(217,234,210,.017)';g.lineWidth=8+29*random();
        const x=random()*w,y=random()*h;
        g.beginPath();g.moveTo(x,y);g.lineTo(x+random()*344-20,y+random()*74-37);g.stroke();
      }
      const line=(shape,color=cream,width=7)=>{
        g.strokeStyle=color;g.lineWidth=width;
        g.stroke(new Path2D(shape));
      };
      const fill=(shape,color)=>{g.fillStyle=color;g.fill(new Path2D(shape));};
      const arc=(x,y,r,color,b=6)=>{
        g.lineWidth=b;g.strokeStyle=color;g.beginPath();g.arc(x,y,r,0,pi*2);g.stroke();
      };
      const text=(str,x,y,size,color,width,align='center',style='bold')=>{
        g.textAlign=align;g.font=style+' '+size+'px Georgia,serif';
        g.fillStyle='#112927';g.fillText(str,x+4,y+7,width);
        g.fillStyle=color;g.fillText(str,x,y,width);
        g.save();g.globalAlpha=.3;g.fillText(str,x-1,y-2,width);g.restore();
      };
      function flourish(y,size){
        g.save();g.translate(512,y);g.scale(size,size);
        for(const s of [-1,1]){
          g.save();g.scale(s,1);line('M36 0 Q130 -5 232 0 Q130 5 36 0',gold,4);
          line('M263 0 Q335 -14 374 0 Q335 14 263 0',gold,4);g.restore();
        }
        fill('M0 -15 L25 0 L0 15 L-25 0 Z',gold);g.restore();
      }
      for(const side of [-1,1]){
        g.save();g.translate(512,0);g.scale(side,1);
        line('M474 227 L474 91 Q424 86 421 43 L280 43 M474 1220 L474 1264 Q430 1267 420 1302 L278 1302',sage,6);
        line('M449 172 L449 113 Q413 109 399 68 L341 68',sage,4);
        g.restore();
      }
      text(drinks?'F R E S H':'T O D A Y ’ S',512,171,108,cream,668);
      const title=drinks?'ON TAP':'MENU';
      g.font='bold 230px Georgia,serif';g.textAlign='center';
      g.strokeStyle='#101f1e';g.lineWidth=12;g.strokeText(title,515,381,872);
      g.fillStyle='#ab643e';g.fillText(title,516,378,872);
      g.fillStyle=gold;g.fillText(title,510,369,872);
      flourish(425,1.08);
      if(!drinks){
        // A whole harbour herring with fins, gill, scales and a hatched back.
        fill('M173 640 Q378 420 727 605 L884 531 Q836 633 884 700 L732 647 Q380 841 173 640Z','#446d67');
        line('M173 640 Q378 420 727 605 L884 531 Q836 633 884 700 L732 647 Q380 841 173 640Z',cream,10);
        line('M179 645 Q240 653 251 641 M307 555 Q377 638 302 707 M335 548 Q406 633 330 715',cream,7);
        line('M362 534 L467 476 L560 541 M463 732 L548 764 L543 715 M553 539 L613 507 L646 568',cream,7);
        arc(258,618,22,cream);arc(254,616,6,gold,10);
        line('M367 634 Q443 593 516 628 Q478 678 367 634',gold,7);
        line('M409 639 L486 633 M204 650 Q387 798 703 645',cream,4);
        for(let i=0;i<8;i++){
          const x=771+i*11;
          line('M738 624 L'+x+' '+(606-(x-741)*.39),sage,4);
        }
        for(let i=0;i<8;i++)for(let j=0;j<4;j++){
          const x=373+i*41+(j%2)*17,y=553+j*32+i*3;
          if((i<4&&j>1)||(i>4&&j===3)||(i===7&&j===0))continue;
          line('M'+x+' '+y+' q28 14 0 30',sage,5);
        }
        for(let k=0;k<7;k++)line('M'+(406+k*15)+' '+(532+k*.35)+' l-12 '+(-17-16*Math.sin(k*.49)),cream,4);
        for(const side of [-1,1]){
          g.save();g.translate(512,0);g.scale(side,1);
          line('M226 728 Q262 716 291 730 T361 731 M306 508 Q333 494 361 508 T417 508',sage,6);
          g.restore();
        }
      } else {
        // Stoneware tankard with a foamy head, hops and a bright brass band.
        g.save();g.translate(499,619);g.rotate(-.11);
        line('M99 -54 C268 -86 262 102 109 84',cream,35);
        fill('M-122 -74 L103 -74 L116 117 L-132 117 Z','#b77333');
        line('M-122 -74 L103 -74 L116 117 L-132 117 Z',gold,12);
        for(const u of [-85,-32,21,74])line('M'+u+' -36 v117',gold,13);
        line('M-124 91 L112 91 M-124 -49 L103 -49',cream,10);
        fill('M-132 -43 Q-181 -123 -99 -122 Q-54 -210 13 -143 Q112 -168 117 -96 Q163 -60 97 -42 Q55 -22 35 -59 Q-1 -36 -33 -63 L-37 8 Q-53 30 -68 7 L-72 -59 Q-104 -29 -132 -43Z',cream);
        g.restore();
        for(const s of [-1,1]){
          g.save();g.translate(512,0);g.scale(s,1);
          line('M253 739 Q360 639 325 503',sage,8);
          for(let i=0;i<5;i++){
            g.save();g.translate(283+50*Math.sin(i*.49),704-i*40);g.rotate(.38-i*.18);
            line('M0 0 Q-53 -2 -64 -58 Q-6 -47 0 0 M0 0 Q54 -5 66 -55 Q15 -52 0 0',gold,6);g.restore();
          }
          g.restore();
        }
      }
      flourish(804,1.14);
      const fare=drinks?[['Porter','4d'],['Pale Ale','3d'],['Bitter','3d']]:[['Fish & Chips','6d'],['Beef Pie','5d'],['Brown Ale','3d']];
      fare.forEach(([dish,price],i)=>{
        const y=948+i*133;
        text(dish,86,y,96,cream,637,'left','bold italic');
        const extent=Math.min(637,g.measureText(dish).width);
        for(let x=782;x>112+extent;x-=22){
          g.fillStyle=sage;g.beginPath();g.arc(x,y-9,4,0,pi*2);g.fill();
        }
        text(price,942,y,105,gold,138,'right','bold italic');
      });
      flourish(1281,.82);
      for(let i=0;i<55000;i++){
        g.fillStyle=random()<.5?'rgba(22,41,33,.15)':'rgba(248,247,224,.055)';
        g.fillRect(random()*w,random()*h,random()*3+1,random()*3+1);
      }
    });
  }

  const grain=paint('Quarter sawn English oak',256,1024,(g,w,h)=>{
    g.fillStyle='#f7ebd6';g.fillRect(0,0,w,h);
    for(let j=0;j<950;j++){
      const x=random()*w,y=random()*h,r=random()*320+25;
      g.strokeStyle=j%5?'rgba(93,38,15,.092)':'rgba(254,255,224,.29)';
      g.lineWidth=.8+random()*3;
      g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+random()*9-4,y-r*.25,x+3,y-r*.65,x-1,y-r);g.stroke();
    }
  });
  function material(name,color,roughness=.65,metalness=0,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const oak=material('Red oak with a shellac finish',0xb36634,.53,0,grain);
  const dark=material('Ebonised edge mouldings',0x542e20,.6,0,grain);
  const brass=material('Brushed brass fittings',0xc58b42,.36,.67);
  const bright=material('Polished brass bevels',0xe5ae5b,.31,.72);
  const green=material('Deep sea green enamel',0x205450,.41,.24);
  const iron=material('Blued steel screws and hinges',0x37403d,.47,.65);
  const backing=material('Honed slate edges',0x22312d,.81);
  const label=paint('Gilt tavern lettering',1450,180,nameplate);
  const sign=material('Gilded sign on painted wood',label?0xffffff:0x164441,.64,0,label);
  const chalk=material('Stick of white chalk',0xe9e0c3,.94);
  const objects=new Map();
  let parent=root;
  function add(geo,mat,x,y,z,orientation=null){
    if(orientation)geo.applyQuaternion(orientation);
    geo.translate(x,y,z);
    if(!objects.has(mat))objects.set(mat,[]);
    objects.get(mat).push(geo.index?geo.toNonIndexed():geo);
  }
  function combine(){
    for(const [mat,geos] of objects){
      const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
      mesh.name=mat.name;
      parent.add(mesh);
    }
    objects.clear();
  }
  function plank(m,x,y,z,w,h,d,b=.004,horizontal=false){
    b=Math.min(b,.43*Math.min(w,h,d));
    const shape=b?new RoundedBoxGeometry(horizontal?h:w,horizontal?w:h,d,1,b):new THREE.BoxGeometry(w,h,d);
    if(horizontal)shape.rotateZ(pi*.5);
    add(shape,m,x,y,z);
  }
  function bar(m,a,b,r,n=12,R=r){
    const dir=b.clone().sub(a);
    const mid=a.clone().lerp(b,.5);
    const geo=new THREE.CylinderGeometry(R,r,dir.length(),n,1);
    add(geo,m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  }
  function rivet(x,y,z,r=.006){
    bar(iron,V(x,y,z-.001),V(x,y,z+.001),r*1.18,10);
    bar(bright,V(x,y,z+.0009),V(x,y,z+.004),r,10,r*.76);
    plank(iron,x,y,z+.004,r*.94,.0014,.0006,0);
  }
  const length=1.23,angle=.267,height=length*Math.cos(angle)-.003*Math.sin(angle);
  const leaf=(back)=>{
    parent=new THREE.Group();parent.name=back?'Ale board | rear hinge':'Daily menu | front hinge';
    parent.position.set(0,height,0);
    parent.rotation.set(-angle,back?pi:0,0,'YXZ');
    root.add(parent);
    // Mortised stiles rise to two brass knuckles. The frame conceals the slate edges.
    for(const s of [-1,1]){
      const x=.336*s;
      plank(oak,x,-.618,.033,.074,1.192,.054,.007);
      plank(dark,x+s*.032,-.602,.059,.006,1.075,.007,.002);
      plank(brass,x+s*.028,-.543,.061,.003,1.002,.003,.001);
      plank(brass,x,-1.188,.033,.078,.077,.06,.005);
      plank(iron,x,-1.222,.033,.08,.016,.066,.003);
      plank(bright,x,-1.155,.033,.081,.009,.064,.002);
      rivet(x,-1.181,.063);
      plank(green,x,-.067,.033,.077,.114,.06,.006);
      plank(brass,x,-.014,.033,.08,.026,.064,.005);
      plank(brass,x,-.125,.033,.078,.012,.062,.003);
      rivet(x,-.063,.063,.008);
      // Folded metal straps, pinned into the top rail and the corner blocks.
      plank(brass,x,-.036,.007,.049,.073,.01,.003);
      for(const y of [-.18,-.916]){
        plank(brass,x,-.001+y,.061,.041,.069,.004,.003);
        plank(brass,x-.018*s,y,.062,.066,.026,.004,.003);
        rivet(x+.005*s,y,.064);
      }
      // Paired eye bolts for an articulated chain stay.
      bar(brass,V(.367*s,-.808,.033),V(.391*s,-.808,.033),.011);
      const ring=new THREE.TorusGeometry(.014,.0032,6,12);ring.rotateY(pi/2);
      add(ring,bright,.391*s,-.808,.033);
    }
    plank(oak,0,-.084,.033,.614,.14,.053,.007,true);
    plank(dark,0,-.146,.039,.607,.021,.058,.005,true);
    plank(brass,0,-.079,.06,.575,.096,.01,.005);
    plank(green,0,-.079,.064,.566,.087,.009,.004);
    add(new THREE.PlaneGeometry(.545,.068),sign,0,-.079,.0688);
    for(const x of [-.276,.276])rivet(x,-.079,.0685,.004);
    plank(oak,0,-.992,.033,.614,.115,.054,.008,true);
    plank(dark,0,-1.04,.035,.604,.018,.058,.004,true);
    plank(green,0,-1.006,.061,.601,.042,.011,.004);
    plank(brass,0,-1.025,.067,.59,.004,.005,.001);
    for(const x of [-.267,-.197,.197,.267])rivet(x,-1.005,.067,.005);
    // Recessed slate and stepped brass bead.
    const y=-.548;
    plank(backing,0,y,.033,.607,.79,.023,.003);
    plank(dark,0,y,.017,.598,.781,.014,.003);
    const texture=chalkboard(back);
    const art=material(back?'Chalk and ochre ale list':'Chalk and ochre daily specials',texture?0xffffff:0x163632,.94,0,texture);
    add(new THREE.PlaneGeometry(.581,.762),art,0,y,.0449);
    for(const s of [-1,1]){
      plank(green,s*.2975,y,.051,.021,.792,.02,.004);
      plank(brass,s*.288,y,.051,.004,.771,.012,.001);
      plank(green,0,y+s*.389,.051,.6,.019,.023,.003);
      plank(brass,0,y+s*.38,.05,.58,.005,.014,.001);
    }
    // Board ledge with a shallow lip. One stick of chalk rests against its stop.
    plank(oak,0,-.958,.077,.583,.028,.064,.005,true);
    plank(brass,0,-.952,.107,.59,.032,.007,.002);
    for(const s of [-1,1])plank(brass,s*.286,-.95,.085,.015,.036,.051,.003);
    if(!back)bar(chalk,V(.116,-.937,.091),V(.204,-.937,.091),.007,10);
    combine();
  };
  leaf(false);leaf(true);
  parent=root;
  for(const side of [-1,1]){
    const p=side*.335;
    bar(iron,V(p-.05,height,0),V(p+.05,height,0),.014);
    for(let i=0;i<3;i++){
      const x=p-.045+i*.03;
      bar(i===1?brass:bright,V(x,height,0),V(x+.0285,height,0),.021);
    }
    bar(bright,V(side*.382,height,0),V(side*.39,height,0),.012,8,.01);
    // Interlocked elliptical chain, sagging under its own weight.
    const Y=height-.808*Math.cos(angle)+.033*Math.sin(angle);
    const D=.808*Math.sin(angle)+.033*Math.cos(angle);
    const count=19;
    const point=i=>{
      const t=2*i/count-1;
      return V(.391*side,Y-.06*(1-t*t),D*t);
    };
    for(let i=0;i<count;i++){
      const P=point(i),Q=point(i+1),center=P.clone().lerp(Q,.5);
      const chain=new THREE.TorusGeometry(.0088,.0023,5,12);
      chain.scale(1,1.98,1);chain.rotateY(i%2?pi*.5:0);
      const rot=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),Q.sub(P).normalize());
      add(chain,bright,center.x,center.y,center.z,rot);
    }
  }
  combine();
  return root;
}
