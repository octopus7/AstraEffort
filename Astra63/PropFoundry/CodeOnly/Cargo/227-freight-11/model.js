import * as THREE from 'three';

export const view = [.54,.55,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Riveted petroleum drum | red oxide';
  const tau=2*Math.PI, R=.284, H=.874, Y=.852;
  const hoops=[.248,.626], seam=-.235;
  let seed=321710;
  function rnd(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  function coat(p,w,h) {
    const gradient=p.createLinearGradient(0,0,0,h);
    for (const [pos,c] of [[0,'#753a2c'],[.055,'#ab4937'],[.22,'#b44831'],[.56,'#c65639'],[.81,'#b84932'],[.96,'#a54230'],[1,'#683932']])gradient.addColorStop(pos,c);
    p.fillStyle=gradient;p.fillRect(0,0,w,h);
    for(const sign of [1,-1]){
      p.fillStyle='#e9ca88';p.fillRect(0,h*.5+h*.123*sign-4,w,8);
    }
    p.fillStyle='#eed9a5';p.fillRect(0,h*.393,w,h*.214);
    // Flattened brush marks in the colour coat.
    for(let i=0;i<600;i++){
      p.fillStyle=i%2?'rgba(255,209,122,.042)':'rgba(61,33,24,.052)';
      p.fillRect(rnd()*w,rnd()*h,2+17*rnd(),30+220*rnd());
    }
    for(const y of [.018,...hoops,H-.018]){
      const yc=h*(1-y/H),size=y<.1||y>.8?33:63;
      const grime=p.createLinearGradient(0,yc-size,0,yc+size);
      grime.addColorStop(0,'#2d242100');grime.addColorStop(.34,'#421f1988');
      grime.addColorStop(.57,'#3a1c1588');grime.addColorStop(.83,'#53331c2b');grime.addColorStop(1,'#52382400');
      p.fillStyle=grime;p.fillRect(0,yc-size,w,2*size);
    }
  }
  function chip(p,x,y,size){
    const shape=[];
    for(let i=0;i<9;i++){
      const a=i*tau/9,r=(.35+rnd()*.87)*size;
      shape.push([Math.cos(a)*r*1.55,Math.sin(a)*r]);
    }
    p.save();p.translate(x,y);p.rotate(rnd()*.76-.38);
    for(const [s,c] of [[1.24,'#e4914e'],[1,'#693724'],[.67,rnd()>.46?'#6d6760':'#494443']]){
      p.beginPath();
      for(const [u,v] of shape)p.lineTo(u*s,v*s);
      p.closePath();p.fillStyle=c;p.fill();
    }
    p.restore();
  }
  // Films of oil have a slightly raised, dark bottom edge.
  function drip(p,x,y,length,width){
    const tip=x+1.8*(rnd()-.5)*width;
    p.beginPath();p.moveTo(x-width,y);
    p.bezierCurveTo(x-width*.48,y+length*.15,tip-width*.3,y+.79*length,tip-width*.6,y+length);
    p.bezierCurveTo(tip-width*.65,y+length+width*2,tip+width*.51,y+length+width,tip+width*.45,y+length);
    p.lineTo(x+width*.26,y+length*.23);p.lineTo(x+width,y);p.closePath();
    const oil=p.createLinearGradient(x,y,x,y+length);
    oil.addColorStop(0,'#281820eb');oil.addColorStop(.45,'#391f1c92');oil.addColorStop(.9,'#44261fa2');oil.addColorStop(1,'#251e1dce');
    p.fillStyle=oil;p.fill();
  }
  function paint(top=false){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'),w=c.width=top?768:1792,h=c.height=top?768:896,p=c.getContext('2d');
    if(top){
      const g=p.createRadialGradient(w/2,h/2,0,w/2,h/2,.5*w);
      g.addColorStop(0,'#ae4937');g.addColorStop(.7,'#c0573d');g.addColorStop(.935,'#9f4430');g.addColorStop(1,'#623026');
      p.fillStyle=g;p.fillRect(0,0,w,h);
    } else coat(p,w,h);
    for(let i=0;i<3900;i++){
      const x=w*rnd(),y=h*rnd();
      p.fillStyle=i%3?'rgba(57,29,22,.032)':'rgba(244,206,162,.044)';
      p.beginPath();p.ellipse(x,y,2+10*rnd(),2+5*rnd(),rnd(),0,tau);p.fill();
    }
    // Abrasion concentrated at the rolling hoops, end chines and lower edge.
    for(let i=0;i<(top?350:1650);i++){
      let x=w*rnd(),y=h*rnd(),s=.48+rnd()**4*4.8;
      if(i%3!==0){
        if(top){
          const d=w*(.46+rnd()*.035), a=rnd()*tau;
          x=w*.5+d*Math.cos(a);y=h*.5+d*Math.sin(a);
        }else{
          const row=[.024,.217,.279,.594,.656,.851,.034][i%7];
          y=h*(1-row/H)+(rnd()-.5)*rnd()*57;
        }
      }
      chip(p,x,y,s);
    }
    for(let i=0;i<(top?55:168);i++){
      const x=rnd()*w,y=rnd()*h,l=5+rnd()**2*58,dx=l*(rnd()>.5?1:-1);
      p.beginPath();p.moveTo(x,y);p.lineTo(x+dx,y+dx*(rnd()-.5)*1.7);
      p.lineWidth=.25+rnd()*1.23;p.strokeStyle=i%3?'#5128178c':'#ffdfab9e';p.stroke();
      chip(p,x,y,.5+rnd()*1.3);
    }
    const phi=Math.atan2(.174,.081);
    if(top){
      // Radial trail from the filling plug to the lip.
      p.save();p.translate(w/2,h/2);p.rotate(phi-Math.PI/2);
      for(let i=0;i<47;i++){
        const a=rnd()*tau,r=62+58*rnd(),s=1+rnd()**3*8;
        p.fillStyle=i%3?'#34251cba':'#47301585';
        p.beginPath();p.ellipse(260+r*Math.cos(a),r*Math.sin(a),s,s*.88,a,0,tau);p.fill();
      }
      for(let i=0;i<72;i++){
        const x=231+rnd()*155;
        p.fillStyle=i%3?'#24181941':'#44251d31';
        p.beginPath();p.ellipse(x,(rnd()-.5)*(2+Math.max(8,355-x)*.36),8+rnd()*34,1+rnd()*11,rnd()*.2,0,tau);p.fill();
      }
      p.restore();
    } else {
      const x=phi/tau*w,ys=[12,278,664];
      for(const [j,y] of ys.entries())for(let k=0;k<25-j*9;k++){
        const off=(rnd()-.5)*72, length=(.3+rnd()**1.7)*(1-Math.abs(off)/44);
        drip(p,x+off,y,length*[245,188,90][j],1+rnd()*(j?2:7));
      }
      for(const t of [x-75,x-49,x+18,1145,1178])drip(p,t,12,28+90*rnd(),1.4+rnd()*3);
    }
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;return map;
  }
  const steel=(name,color,m,r,opts={})=>new THREE.MeshStandardMaterial({name,color,metalness:m,roughness:r,...opts});
  const shell=steel('Scuffed oxide paint and hand-banded ivory',0xffffff,.27,.59,{map:paint()});
  const dish=steel('Oil-stained red lead on pressed head',0xffffff,.31,.54,{map:paint(true)});
  if(!shell.map){shell.color.setHex(0xb44932);dish.color.setHex(0xad4531);}
  const weathered=steel('Hammered steel with rusty edges',0xffffff,.69,.46,{vertexColors:true});
  const dark=steel('Blackened gasket steel',0x353133,.6,.53);
  const iron=steel('Exposed cold rolled iron',0x667077,.75,.37);
  const bright=steel('Polished high points',0xa19782,.68,.38);
  const bronze=steel('Old gunmetal screw plugs',0xba834b,.73,.35);
  const stain=steel('Petroleum residue',0x352621,.39,.23);
  function mesh(name,g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);
    o.name=name;o.position.set(x,y,z);root.add(o);return o;
  }
  function turn(name,pr,m,n=80,x=0,y=0,z=0,start=0,range=tau) {
    const g=new THREE.LatheGeometry(pr.map(([r,h])=>new THREE.Vector2(r,h)),n,start,range);
    const uv=g.attributes.uv, vertices=g.attributes.position, cols=[];
    for(let i=0;i<vertices.count;i++){
      const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
      if(m===shell)uv.setXY(i,(start+uv.getX(i)*range)/tau,y/H);
      if(m===dish)uv.setXY(i,.5+x/(2*R),.5+z/(2*R));
      if(m===weathered){
        const tint=new THREE.Color(pr[i%pr.length][2]);
        const p=Math.floor(i/pr.length)%n;
        const patina=.5+.23*Math.sin(p*1.3+y)+.27*Math.cos(p*.71+100*y);
        tint.lerp(new THREE.Color(0x85492d),patina**3*.64).multiplyScalar(.79+rnd()*.32);
        cols.push(tint.r,tint.g,tint.b);
      }
    }
    if(cols.length)g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    return mesh(name,g,m,x,y,z);
  }
  const wall=[[0,.013],[.273,.013],[.281,.017],[R,.022]];
  for(let j=1;j<25;j++)wall.push([R,.022+(H-.044)*j/25]);
  wall.push([R,H-.022],[.275,H-.018]);
  const skin=turn('Rolled barrel sheet',wall,shell,96);
  // Shallow panel bruises, clear of the hoop seats.
  const v=skin.geometry.attributes.position;
  for(let i=0;i<v.count;i++){
    let u=Math.atan2(v.getX(i),v.getZ(i)),y=v.getY(i);
    let dent=0;
    for(const [a,b,width,height,d] of [[.04,.127,.26,.052,.007],[1.33,.456,.23,.046,.006],[-1.85,.762,.27,.045,.008]]){
      dent+=d*Math.exp(-(((u-a)/width)**2+((y-b)/height)**2));
    }
    v.setX(i,v.getX(i)*(1-dent/R));v.setZ(i,v.getZ(i)*(1-dent/R));
  }
  skin.geometry.computeVertexNormals();
  const shadow=0x403639, charcoal=0x414449, pewter=0x657178, gleam=0xaaada7;
  const chine=[[.269,.017,shadow],[.273,.005,charcoal],[.278,.001,gleam],[.284,0,pewter],[.29,.001,pewter],[.294,.005,gleam],[.295,.009,pewter],[.295,.021,charcoal],[.294,.025,pewter],[.291,.028,gleam],[.284,.029,charcoal],[.28,.027,shadow]];
  turn('Lower double-rolled seam',chine,weathered);
  turn('Upper double-rolled seam',chine.map(([r,y,c])=>[r,H-y,c]).reverse(),weathered);
  for(const h of hoops){
    const band=[[.281,-.035,shadow],[.288,-.033,shadow],[.292,-.028,pewter],[.293,-.021,charcoal],[.296,-.016,pewter],[.304,-.012,gleam],[.307,-.008,pewter],[.308,-.004,pewter],[.308,.005,pewter],[.306,.01,gleam],[.303,.013,pewter],[.295,.017,charcoal],[.293,.021,charcoal],[.292,.029,pewter],[.289,.033,gleam],[.281,.034,shadow]];
    turn('Crowned steel rolling hoop',band,weathered,80,0,h);
  }
  // Lapped longitudinal seam and closely spaced, peened fastenings.
  for(const [lo,hi] of [[.022,.221],[.276,.598],[.651,.85]]){
    turn('Rolled lap joint',[[R-.001,lo],[R+.003,lo+.002],[R+.003,hi-.002],[R-.001,hi]],shell,5,0,0,0,seam+tau-.06,.099);
    for(const a of [seam-.059,seam+.039])turn('Lap crease',[[.287,lo],[.287,hi]],dark,2,0,0,0,a,.005);
    const count=Math.round((hi-lo)/.047);
    for(let j=0;j<count;j++){
      const h=lo+(j+.5)*(hi-lo)/count,t=seam-.01;
      const head=turn('Peened seam stud',[[.008,0],[.0072,.0028],[.004,.0042],[0,.0049]],iron,10,.286*Math.sin(t),h,.286*Math.cos(t));
      head.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(t),0,Math.cos(t)));
    }
  }
  turn('Pressed closed head',[[.276,H-.014],[.271,H-.014],[.266,Y+.002],[.262,Y],[.247,Y],[.241,Y+.002],[.237,Y+.004],[.231,Y+.004],[.228,Y+.001],[.225,Y],[.112,Y],[.107,Y-.002],[.104,Y-.005],[.097,Y-.006],[0,Y-.006]],dish);
  turn('Pressed inner reveal',[[.265,Y+.001],[.264,Y+.002],[.261,Y]],dark);
  function plug(x,z,k,large){
    function part(name,profile,m,n=36){
      return turn(name,profile.map(([r,h])=>[r*k,h*k]),m,n,x,Y,z);
    }
    part('Oil under washer',[[.069,-.001],[.064,.002],[.053,.004],[.04,.003]],stain);
    part('Flanged socket',[[.058,0],[.059,.004],[.054,.01],[.048,.012],[.033,.012]],iron,8);
    part('Copper sealing washer',[[.044,.01],[.045,.014],[.043,.016],[.032,.016]],bronze);
    part('Thread seat',[[.039,.013],[.04,.017],[.035,.018],[0,.018]],dark);
    const nut=part(large?'Filler bung':'Air bleed bung',[[.038,.015],[.038,.025],[.035,.028],[.027,.028],[.025,.026],[.024,.022],[0,.022]],large?bright:bronze,8);
    nut.rotation.y=.18;
    part('Key socket',[[.025,.021],[.024,.023],[0,.023]],dark,8).rotation.y=.18;
    const bar=part('Square spanner boss',[[.023,.021],[.023,.033],[.020,.036],[0,.036]],large?bronze:bright,4);
    bar.rotation.y=large?.39:-.12;
  }
  plug(.174,.081,1,true);
  plug(-.193,-.093,.61,false);
  return root;
}
