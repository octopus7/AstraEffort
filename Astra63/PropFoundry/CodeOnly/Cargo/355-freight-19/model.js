import * as THREE from 'three';

export const view = [.68,.39,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Three tied wooden freight kegs';
  const span=.425, tau=Math.PI*2, count=18;
  const barrel=z=>.29-.044*(z/span)**2;
  const h=barrel(.082)+.010, apex=h*(1+Math.sqrt(3));
  let seed=98357;
  function random(){
    seed=(seed*16807)%2147483647;
    return seed/2147483647;
  }
  const material=(name,color,m,r,opts={})=>new THREE.MeshStandardMaterial({name,color,metalness:m,roughness:r,...opts});
  function painted(w,h,fn){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    const p=c.getContext('2d'); fn(p,w,h);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  // The staves have full-length rays. The shorter grain across the head is
  // interrupted at each joint, with a compressed dark edge against the croze.
  function grain(p,width,height,n,lid){
    const w=width/n;
    for(let b=0;b<n;b++){
      p.save();p.translate(w*b,0);
      p.beginPath();p.rect(0,0,w,height);p.clip();
      p.fillStyle=lid?['#d79854','#c68044','#d58e4b','#c98542','#e2a25c','#d99a55'][b]:'#fbe6ce';
      p.fillRect(0,0,w,height);
      const k=random()*w, z=random()*height;
      function wave(x,y){
        const dx=x-k,dy=y-z;
        return x+Math.sin(y*.014+b*3+x*.009)*4+2.8*Math.cos(y*.027+x*.04)+
          14*Math.tanh(dx*.18)*Math.exp(-((dx*.043)**2+(dy*.019)**2));
      }
      for(let i=0;i<195;i++){
        const x=random()*(w+40)-20, y=random()*(height+330)-330,len=16+random()*460;
        p.lineWidth=i%9===0?6+random()*10:.55+random()*1.6;
        p.strokeStyle=i%4===1?'#fff1be43':i%9===0?'#763b1714':'#63331d34';
        p.beginPath(); for(let t=y;t<y+len;t+=7)p.lineTo(wave(x,t),t);p.stroke();
      }
      for(let i=0;i<4;i++){
        p.beginPath();p.ellipse(wave(k,z),z,2+2*i,4+i*7,.03,0,tau);
        p.lineWidth=1+random();p.strokeStyle='#712e1961';p.stroke();
      }
      p.fillStyle=lid?'#522c1d':'#99653e';p.fillRect(0,0,2.6,height);
      p.fillStyle=lid?'#835132':'#cb8b5c';p.fillRect(w-2,0,2,height);
      p.fillStyle='#fff0bc80';p.fillRect(3,0,1.6,height);
      p.restore();
    }
    if(lid){
      const g=p.createRadialGradient(width/2,height/2,width*.31,width/2,height/2,width*.5);
      g.addColorStop(0,'#53281400');g.addColorStop(.71,'#54221416');g.addColorStop(1,'#341914bd');
      p.fillStyle=g;p.fillRect(0,0,width,height);
    } else {
      for(const t of [-.359,-.102,.102,.359]){
        const y=height*(.5+t/(2*span));
        const s=t*t>.02?51:39;
        const g=p.createLinearGradient(0,y-s,0,y+s);
        g.addColorStop(0,'#4c271500');g.addColorStop(.3,'#4d2713ab');g.addColorStop(.72,'#462117ba');g.addColorStop(1,'#42251400');
        p.fillStyle=g;p.fillRect(0,y-s,width,2*s);
      }
    }
  }
  const rayMap=painted(1536,768,(p,w,l)=>grain(p,w,l,count,false));
  const lidMap=painted(512,512,(p,w,l)=>grain(p,w,l,6,true));
  const staves=material('Oil-darkened stave wood',0xffffff,0,.71,{map:rayMap,vertexColors:true});
  const head=material('Adze-cut pine heading',lidMap?0xffffff:0xcd8545,0,.72,{map:lidMap});
  const band=material('Deep petrol enamel on hoop iron',0xffffff,.53,.48,{vertexColors:true});
  const peg=material('End grain hardwood plugs',0xc98b50,0,.73);
  const seam=material('Tarred joints',0x493025,.06,.81);
  const peen=material('Worn yellow iron studs',0xc79554,.64,.41);
  const tar=material('Waxed whipping cord',0x89522e,.02,.79);
  function mesh(group,name,g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.name=name;o.position.set(x,y,z);group.add(o);return o;
  }
  function lathe(group,name,profile,m,n,x=0,y=0,z=0) {
    return mesh(group,name,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),m,x,y,z);
  }
  function keg(x,y,tilt,key){
    const group=new THREE.Group(); group.position.set(x,y,0);
    group.rotation.set(Math.PI/2,tilt,0,'XYZ');root.add(group);
    const tone=[0xb77540,0xb96935,0xbd723e,0xd08441,0xb86530,0xa95f33,0xc48247];
    const profile=[];
    const end=[[.219,span-.045,.37],[.218,span-.006,.69],[.224,span,1.04],[.24,span,1.18],[.246,span-.004,1.11]];
    for(const [r,z,l] of end)profile.push([r,-z,l]);
    for(let j=-6;j<=6;j++){
      const z=j*.068;profile.push([barrel(z),z,1]);
    }
    profile.push(...end.reverse());
    // Three facets per stave with a V-joint cut through each end rim.
    const pos=[],colors=[],uv=[],idx=[];
    for(let i=0;i<=count*3;i++){
      const stave=Math.floor(i/3),f=[0,.069,.931][i%3],a=tau*(stave+f)/count;
      const c=new THREE.Color(tone[(3*stave+key)%tone.length]);
      for(let j=0;j<profile.length;j++){
        const [r,z,b]=profile[j], inset=i%3?0:.0037;
        const radius=z===span||z===-span?r:r-inset;
        const tint=c.clone().multiplyScalar(b*(i%3===0?.41:i%3===1?1.14:1));
        pos.push(radius*Math.sin(a),z-Math.sign(z)*inset*.44,radius*Math.cos(a));
        colors.push(tint.r,tint.g,tint.b);
        uv.push((stave+f)/count,.5+z/(2*span));
        const v=pos.length/3-1,w=profile.length;
        if(i&&j)idx.push(v-w-1,v-1,v,v-w-1,v,v-w);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',colors,3]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    }
    g.setIndex(idx);g.computeVertexNormals();mesh(group,'Staves and hollowed chimes',g,staves);
    for(const s of [-1,1]){
      const z=s*(span-.035);
      const face=mesh(group,'Rebated plank head',new THREE.CircleGeometry(.221,54),head,0,z,0);
      face.rotation.x=-s*Math.PI/2;
      const d=.107*s;
      const socket=lathe(group,'Bung seat',[[.033,0],[.035,.002],[.031,.005],[0,.005]],seam,20,d,z,-.064);
      const plug=lathe(group,'Driving bung',[[.029,0],[.03,.008],[.027,.011],[0,.011]],peg,20,d,z,-.064);
      socket.rotation.x=plug.rotation.x=s<0?Math.PI:0;
      for(let k=0;k<6;k++){
        const a=tau*k/6+.21;
        const nail=lathe(group,'Head pin',[[.006,0],[.005,.002],[0,.003]],seam,8,.187*Math.cos(a),z,.187*Math.sin(a));
        nail.rotation.x=socket.rotation.x;
      }
    }
    for(const z of [-.359,-.102,.102,.359]){
      const outer=Math.abs(z)>.2, w=outer?.029:.022;
      const cross=[[-w,-.003,0x372e28],[-w,.005,0x82785c],[-w+.003,.010,0x5c7771],[-w+.007,.010,0x264748],[w-.007,.010,0x204044],[w-.003,.010,0x547271],[w,.005,0x95876d],[w,-.003,0x352f27]];
      const p=cross.map(([dy,off])=>[barrel(z+dy)+off,z+dy]);
      const hoop=lathe(group,'Riveted lap hoop',p,band,40),t=[];
      for(let i=0;i<hoop.geometry.attributes.position.count;i++){
        const c=new THREE.Color(cross[i%cross.length][2]).multiplyScalar(.83+random()*.28);
        t.push(c.r,c.g,c.b);
      }
      hoop.geometry.setAttribute('color',new THREE.Float32BufferAttribute(t,3));
      for(let j=0;j<6;j++){
        const a=tau*j/6+.21+z*.35,rad=barrel(z)+.009;
        const stud=lathe(group,'Hammered hoop pin',[[.007,0],[.006,.003],[0,.005]],peen,6,rad*Math.sin(a),z,rad*Math.cos(a));
        stud.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(a),0,Math.cos(a)));
      }
    }
  }
  keg(-h,h,.26,1);keg(h,h,-.54,3);keg(0,apex,.97,5);

  // A laid-hemp pattern follows the full length of each curved lashing.
  const fibre=painted(384,128,(p,w,h)=>{
    const data=p.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const angle=tau*(x/w*10-y/h*3);
      const shade=.52+.44*Math.pow((1+Math.cos(angle))*.5,.39)+random()*.08+.04*Math.cos(angle*6);
      const offset=(y*w+x)*4;
      data.data[offset]=240*shade;data.data[offset+1]=189*shade;
      data.data[offset+2]=116*shade;data.data[offset+3]=255;
    }
    p.putImageData(data,0,0);
  });
  if(fibre)fibre.wrapS=fibre.wrapT=THREE.RepeatWrapping;
  const line=material('Three strand manila rope',fibre?0xffffff:0xdeac65,0,.85,{map:fibre,bumpMap:fibre,bumpScale:.0014});
  function cord(name,pts,r,n,loop,m=line){
    const path=new THREE.CatmullRomCurve3(pts,loop,'centripetal');
    const g=new THREE.TubeGeometry(path,n,r,8,loop);
    const uv=g.attributes.uv,periods=Math.round(path.getLength()/.155);
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*periods);
    mesh(root,name,g,m);
  }
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  for(const s of [-1,1]){
    for(const depth of [.264,.294]){
      const pts=[],z=s*depth,r=barrel(z)+.0125;
      for(const [cx,cy,a] of [[h,h,-Math.PI/2],[0,apex,Math.PI/6],[-h,h,Math.PI*5/6]]){
        for(let k=0;k<=20;k++){
          const angle=a+tau/3*k/20;
          pts.push(vec(cx+r*Math.cos(angle),cy+r*Math.sin(angle),z));
        }
        const stop=pts[pts.length-1];
        const end=a+tau/3;
        for(let j=1;j<11;j++)pts.push(vec(stop.x-2*h*j/11*Math.sin(end),stop.y+2*h*j/11*Math.cos(end),z));
      }
      cord('Double turn around all three kegs',pts,.013,108,true);
    }
    // At the gap between two kegs the free end is hitched around both parts.
    const c=vec(s*(h*.5+.246),(h+apex)*.5+.139,s*.279);
    const offset=(t,n,d)=>c.clone().add(vec(s*(-.5*t+.866*n),.866*t+.5*n,d));
    const hitch=[];
    for(let i=0;i<=68;i++){
      const a=i*tau/18;
      hitch.push(offset(-.037+i*.00116,.021*Math.cos(a),.037*Math.sin(a)));
    }
    cord('Seizing turns',hitch,.0098,66,false);
    const tail=[[.043,.022,-.014],[.018,.035,-.03],[-.04,.03,.009],[-.061,.006,.029],[-.054,-.016,.022],[-.032,-.031,0],[-.077,-.021,-.024],[-.117,.004,-.025],[-.18,.033,-.051],[-.224,.034,-.077]];
    cord('Tucked end of lashing',tail.map(a=>offset(...a)),.011,32,false);
    for(let j=0;j<3;j++){
      const pts=[];
      for(let k=0;k<12;k++){
        const a=k*tau/12;
        pts.push(offset(-.204+j*.005-.006*Math.sin(a),.034+.011*Math.cos(a),-.065+j*.003+.009*Math.sin(a)));
      }
      cord('Tarred end whipping',pts,.0033,12,true,tar);
    }
    const tip=offset(-.224,.034,-.077);
    mesh(root,'Hemp rope end',new THREE.SphereGeometry(.0109,8,5),line,tip.x,tip.y,tip.z);
  }
  const ground=new THREE.Box3().setFromObject(root,true).min.y;
  root.children.forEach(o=>o.position.y-=ground);
  return root;
}
