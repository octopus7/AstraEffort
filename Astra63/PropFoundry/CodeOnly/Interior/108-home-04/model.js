import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.36,.52,1];

// Table gramophone with a twelve-gore flower horn, a 10-inch disc and a side-wind motor.
export function createProp(){
  const group=new THREE.Group();
  const pi=Math.PI, tau=2*pi, Y=new THREE.Vector3(0,1,0);
  const vec=a=>new THREE.Vector3(...a);
  const make=(name,color,metalness=0,roughness=.5,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  function put(g,m,p=[0,0,0]){
    const obj=new THREE.Mesh(g,m);
    obj.position.set(...p);group.add(obj);return obj;
  }
  const block=(m,x,y,z,w,h,d,b=.002)=>put(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,[x,y,z]);
  const disk=(m,x,y,z,r,h,n=40,axis=Y)=>{
    const o=put(new THREE.CylinderGeometry(r,r,h,n),m,[x,y,z]);
    o.quaternion.setFromUnitVectors(Y,axis);return o;
  };
  function rod(m,a,b,r,n=12){
    const v=vec(b).sub(vec(a)),p=vec(a).lerp(vec(b),.5);
    return disk(m,...p.toArray(),r,v.length(),n,v.normalize());
  }
  const turn=(m,x,y,z,p,n=24,axis=Y)=>{
    const o=put(new THREE.LatheGeometry(p.map(t=>new THREE.Vector2(...t)),n),m,[x,y,z]);
    o.quaternion.setFromUnitVectors(Y,axis);return o;
  };
  function pipe(m,p,r,s=18,n=8,loop=false){
    const c=new THREE.CatmullRomCurve3(p.map(vec),loop);
    return put(new THREE.TubeGeometry(c,s,r,n,loop),m);
  }
  function insert(m,p,t,colors){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    if(colors) g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(t);g.computeVertexNormals();return put(g,m);
  }
  const trim=make('Polished yellow brass',0xe5ac50,.69,.27);
  const bronze=make('Antiqued bell metal',0xac652c,.61,.36);
  const steel=make('Nickel plate',0xc2cac7,.78,.25);
  const enamel=make('Bottle green ironwork',0x1d4041,.41,.3);
  const dark=make('Ebonised maple',0x2b2020,.09,.35);
  const walnut=make('Walnut end grain',0x653622,.04,.42);
  const raised=make('Honey walnut mouldings',0xa85b2c,.03,.36);
  const band=make('Boxwood inlaid stringing',0xe5b15d,0,.4);
  const burl=make('Quarter-sawn walnut veneer',0x964926,.02,.38);
  // Grain follows the long edge of each panel.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas'); c.width=512;c.height=256;
    const a=c.getContext('2d'),im=a.createImageData(c.width,c.height);
    let seed=14;
    for(let y=0;y<256;y++)for(let x=0;x<512;x++){
      const d=(y-99)/51,k=(x-184)/90;
      const v=y*.52+4*Math.sin(x*.021+Math.cos(y*.03))+11*Math.exp(-k*k-d*d)+Math.sin(x*.009+y*.27);
      seed=seed*16807%2147483647;
      const t=5*Math.sin(v*2.5)+10*Math.sin(v*.7)+19*Math.sin(v*.12)+9*seed/2147483647;
      im.data.set([149+t,71+t*.77,37+t*.53,255],4*(x+y*512));
    }
    a.putImageData(im,0,0); const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    burl.color.set(0xffffff);burl.map=tex;
  }

  // Four turned feet and the ogee borders of the spring motor case.
  for(const x of [-.15,.15])for(const z of [-.129,.129]){
    turn(walnut,x,0,z,[[0,0],[.019,0],[.021,.004],[.018,.006],[.026,.012],[.026,.019],[.021,.024],[.02,.031],[0,.031]],16);
    disk(bronze,x,.006,z,.022,.003,16);
  }
  for(const [y,w,h,d,b,m] of [
    [.035,.407,.019,.36,.006,walnut],[.046,.399,.008,.352,.0035,raised],
    [.053,.383,.01,.338,.003,walnut],[.059,.378,.004,.33,.0015,band],
    [.113,.358,.108,.307,.005,walnut],[.168,.373,.01,.327,.003,raised],
    [.175,.39,.006,.344,.002,walnut],[.179,.397,.004,.351,.001,band],
    [.187,.407,.015,.361,.005,walnut],[.196,.39,.008,.346,.002,burl]
  ]) block(m,0,y,0,w,h,d,b);
  for(const s of [-1,1]){
    for(const [z,w,h,d,m] of [[.155,.287,.087,.007,raised],[.159,.274,.074,.004,dark],[.162,.263,.067,.008,burl]]){
      block(m,0,.112,s*z,w,h,d,.003);
      block(m,s*(z+.0255),.112,0,w-.05,h,d,.003).rotation.y=pi/2;
    }
    for(const z of [-.144,.144]){
      const x=.17*s;
      turn(raised,x,.06,z,[[.018,0],[.018,.008],[.015,.012],[.013,.02],[.012,.081],[.016,.089],[.018,.092],[.018,.106]],12);
      for(const y of [.072,.148,.156])disk(trim,x,y,z,.017,.004,14);
      for(let i=0;i<5;i++){
        const a=i*pi/4;
        const u=x+s*.012*Math.sin(a),v=z+.012*Math.cos(a);
        rod(walnut,[u,.081,v],[u,.14,v],.0017,5);
      }
    }
  }
  // Marquetry on the front rail, surrounding a pressed sunburst rosette.
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const pts=[[.014,.013],[.04,.018],[.068,.005],[.099,.011],[.111,.005],[.104,.0025]];
      pipe(band,pts.map(([x,y])=>[s*x,.112+y*k,.166]),.00116,14,5);
      block(raised,s*.083,.112+k*.02,.1665,.006,.006,.001,0).rotation.z=.785;
    }
    block(band,s*.12,.112,.166,.007,.007,.001,0).rotation.z=.785;
  }
  const Z=vec([0,0,1]),X=vec([1,0,0]);
  disk(bronze,0,.112,.167,.024,.005,28,Z);
  disk(trim,0,.112,.17,.021,.003,28,Z);
  disk(enamel,0,.112,.172,.017,.002,28,Z);
  for(let i=0;i<8;i++){
    let a=tau*i/8;block(trim,.008*Math.cos(a),.112+.008*Math.sin(a),.174,.012,.002,.0014,0).rotation.z=a;
  }
  disk(trim,0,.112,.175,.005,.002,12,Z);

  // Side winding key and black pearwood grip.
  disk(bronze,.195,.114,.038,.024,.01,28,X);
  disk(trim,.201,.114,.038,.019,.005,24,X);
  disk(enamel,.207,.114,.038,.011,.011,18,X);
  rod(steel,[.209,.114,.038],[.238,.114,.038],.006);
  pipe(trim,[[.225,.114,.038],[.24,.114,.038],[.244,.11,.037],[.246,.059,.015],[.252,.051,.012],[.263,.051,.012]],.005,14,8);
  turn(dark,.26,.051,.012,[[0,0],[.012,0],[.012,.005],[.008,.009],[.009,.027],[.014,.042],[.014,.05],[.009,.055],[0,.055]],16,X);
  disk(trim,.315,.051,.012,.005,.003,12,X);

  // Felt, platter and impressed playing grooves.
  const cx=-.023,cz=.015;
  disk(dark,cx,.205,cz,.117,.012,48);
  disk(bronze,cx,.214,cz,.142,.009,72);
  disk(trim,cx,.219,cz,.143,.003,72);
  disk(make('Moss green baize',0x34564b,0,.92),cx,.222,cz,.14,.005,72);
  disk(make('Black shellac',0x161b23,.18,.24),cx,.226,cz,.131,.003,88);
  const groove=make('Shellac groove glints',0x353944,.28,.42);
  for(let i=0;i<13;i++){
    const r=.044+i*.0065;
    put(new THREE.RingGeometry(r,r+.001,60),groove,[cx,.22765,cz]).rotation.x=-pi/2;
  }
  disk(make('Carmine record paper',0xab3322,0,.58),cx,.228,cz,.039,.0012,52);
  for(const [r,b] of [[.035,.0016],[.031,.0006],[.015,.001]]){
    put(new THREE.RingGeometry(r,r+b,48),band,[cx,.22875,cz]).rotation.x=-pi/2;
  }
  disk(trim,cx,.23,cz,.01,.004,22);
  disk(steel,cx,.235,cz,.004,.009,18);
  // Brake lever.
  disk(bronze,-.156,.204,.118,.014,.008,18);
  disk(steel,-.156,.214,.118,.005,.017,12);
  rod(trim,[-.156,.221,.118],[-.121,.221,.113],.0035);
  disk(dark,-.121,.22,.113,.006,.009,12);

  // Cast bracket, rear swivel and nickel gooseneck leading to the reproducer.
  const px=.137,pz=-.123;
  turn(enamel,px,.2,pz,[[0,0],[.043,0],[.043,.007],[.033,.011],[.029,.019],[.023,.028],[.021,.058],[.025,.065],[.025,.123],[.029,.128],[.029,.136],[0,.136]]);
  for(const [y,r,h] of [[.208,.043,.004],[.229,.025,.005],[.254,.025,.004],[.267,.027,.006],[.32,.029,.007],[.334,.032,.006]]){
    disk(trim,px,y,pz,r,h,26);
  }
  for(let i=0;i<6;i++) disk(steel,px+.036*Math.cos(i*tau/6),.211,pz+.036*Math.sin(i*tau/6),.003,.003,8);
  pipe(steel,[[px,.295,pz],[.137,.294,-.085],[.136,.292,-.045],[.134,.291,.05],[.123,.293,.072],[.092,.287,.075],[.087,.281,.084]],.012,28,14);
  disk(trim,.137,.295,-.09,.017,.009,24,Z);
  disk(bronze,.135,.291,.025,.014,.006,24,Z);
  const axis=vec([.1,.2,.975]).normalize(), pos=vec([.087,.267,.089]);
  for(const [z,r,h,m] of [[0,.031,.016,bronze],[.008,.03,.005,trim],[.011,.025,.003,enamel],[.013,.021,.002,steel],[.015,.007,.003,trim]]){
    disk(m,...pos.clone().addScaledVector(axis,z).toArray(),r,h,32,axis);
  }
  rod(dark,[.089,.269,.104],[.072,.228,.095],.0019,7);
  rod(trim,[.089,.265,.104],[.079,.243,.099],.003,8);

  // Bent elbow. The flared bell is made of double-walled, stamped brass gores.
  const origin=vec([.09,.462,-.185]),dir=vec([-.45,.6,.68]).normalize();
  pipe(bronze,[[px,.328,pz],[px,.348,pz],[px,.371,-.148],[.132,.393,-.202],[.117,.42,-.222],origin.clone().addScaledVector(dir,-.025).toArray(),origin.toArray()],.023,26,16);
  const u=Y.clone().cross(dir).normalize(),v=dir.clone().cross(u).normalize();
  const mouth=make('Spun honey brass with throat patina',0xffffff,.52,.35,{vertexColors:true});
  const shell=make('Brushed copper gold exterior',0xffffff,.58,.32,{vertexColors:true});
  const length=.405;
  function section(s,a,offset=0){
    const lobe=(1-Math.cos(12*a))/2;
    const radius=.022+.067*s+.088*s*s+.115*s**7;
    const r=radius*(1+.042*s*s*(lobe-.5))+offset;
    const h=length*s+.017*lobe*s**7;
    return origin.clone().addScaledVector(dir,h).addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a)).toArray();
  }
  for(const [inside,m,col,base] of [[true,mouth,0xffbc57,0x361505],[false,shell,0xd78737,0x9c4924]]){
    const p=[],t=[],c=[],n=96;
    let rings=[0,.05,.13,.22,.32,.42,.52,.6,.68,.75,.8,.84,.88,.91,.94,.96,.98,1];
    rings.forEach((s,i)=>{
      for(let j=0;j<n;j++){
        const a=tau*j/n;
        p.push(...section(s,a,inside?-.0018:.0002));
        const color=new THREE.Color(base).lerp(new THREE.Color(col),inside?(.005+.995*s**3):.25+s*.75);
        color.multiplyScalar(1-.07*Math.cos(12*a)+.032*Math.cos(a*5)+.042*Math.sin(66*s));
        c.push(...color.toArray());
        const k=i*n+j,b=i*n+(j+1)%n;
        if(i)t.push(...(inside?[k-n,k,b-n,b-n,k,b]:[k-n,b-n,k,b-n,b,k]));
      }
    });
    insert(m,p,t,c);
  }
  disk(dark,...origin.toArray(),.021,.004,24,dir);
  for(const [h,r,l,m] of [[0,.027,.014,trim],[.022,.027,.006,bronze],[.034,.03,.009,trim],[.044,.031,.005,bronze]]){
    disk(m,...origin.clone().addScaledVector(dir,h).toArray(),r,l,32,dir);
  }
  function bead(s,offset,r,m,n=96){
    pipe(m,Array.from({length:n},(_,i)=>section(s,tau*i/n,offset)),r,n,6,true);
  }
  bead(1,-.001,.0055,trim);
  bead(.984,-.0026,.00145,bronze);
  bead(.965,-.0024,.001,trim);
  const art=make('Oxidised bronze chased leaves',0x904622,.46,.38,{side:THREE.DoubleSide});
  const leaf=[],tris=[];
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    const seam=Array.from({length:16},(_,i)=>.15+i*.85/15);
    for(const [d,r,m] of [[.00025,.0016,trim],[-.002,.0011,trim]]){
      pipe(m,seam.map(s=>section(s,a,d)),r,14,4);
    }
    const heart=a+pi/12;
    // A pair of small chased leaves on the inside of each scallop.
    for(const sign of [-1,1]){
      const pattern=[[.954,.008,0],[.943,.028,.012],[.937,.058,.019],[.932,.087,.016],[.922,.113,.011],[.902,.121,0]];
      let k=leaf.length/3;
      pattern.forEach(([s,b,w],i)=>{
        leaf.push(...section(s,heart+sign*(b-w),-.004),...section(s,heart+sign*(b+w),-.004));
        if(i){
          const id=k+i*2;
          if(i>1)tris.push(id-2,id-1,id);
          if(i!==pattern.length-1)tris.push(id-1,id+1,id);
        }
      });
    }
    let k=leaf.length/3;
    for(const [s,b] of [[.958,0],[.934,.023],[.88,0],[.934,-.023]])leaf.push(...section(s,heart+b,-.004));
    tris.push(k,k+1,k+2,k,k+2,k+3);
  }
  insert(art,leaf,tris);
  return group;
}
