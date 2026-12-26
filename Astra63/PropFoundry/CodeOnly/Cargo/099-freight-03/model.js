import * as THREE from 'three';

export const view = [.50, .47, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Public house | tapped oak cask';
  const TAU = 2*Math.PI, H = .93, N = 22, pitch = TAU/N;
  const radius = y => .299 + .067 * (1 - (2*y/H - 1)**2);
  let state = 521;
  function rand() {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    return state/4294967296;
  }
  // Long rays, knots, end checks and old drips on a quarter-sawn oak atlas.
  function oakGrain() {
    if(typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 1536; c.height = 1024;
    const p = c.getContext('2d');
    p.fillStyle = '#f4e7d6'; p.fillRect(0,0,c.width,c.height);
    for(let board=0;board<12;board++){
      const x0=128*board, kx=30+rand()*70, ky=100+rand()*820, knot=rand()>.49;
      p.save();
      p.beginPath(); p.rect(x0,0,128,1024); p.clip(); p.translate(x0,0);
      function grain(x,y) {
        const bulge = knot ? 16*Math.tanh((x-kx)*.33)*Math.exp(-(((y-ky)/63)**2+((x-kx)/35)**2)) : 0;
        return x+bulge+3*Math.sin(board+x*.017+y*.014)+4*Math.cos(x*.035+y*.006-board);
      }
      for(let i=0;i<172;i++){
        const x=rand()*156-14, y0=rand()*1290-310, len=rand()*400+8;
        p.lineWidth = i<20 ? 6+rand()*13 : .4+rand()*1.85;
        p.strokeStyle = rand()<.42 ? 'rgba(255,255,254,.54)' : i<20 ? 'rgba(122,80,57,.07)' : 'rgba(118,71,44,.22)';
        p.beginPath();
        for(let y=y0;y<y0+len;y+=6) p.lineTo(grain(x,y)+.36*Math.cos(y*.12+x),y);
        p.stroke();
      }
      if(knot) for(let i=0;i<5;i++){
        p.beginPath(); p.ellipse(grain(kx,ky),ky,2+i*2.3,5+i*6.3,.04,0,TAU);
        p.lineWidth=1+rand()*2; p.strokeStyle='rgba(103,53,31,.33)'; p.stroke();
      }
      for(let i=0;i<540;i++){
        p.fillStyle = rand()<.5 ? 'rgba(255,255,255,.56)' : 'rgba(97,58,29,.19)';
        p.fillRect(127*rand(),1024*rand(),.5+rand()*1.9,1+rand()*8);
      }
      for(let i=0;i<6;i++){
        const x=rand()*128, y=rand()>.5?1024:0, dy=(y===0?1:-1)*(25+rand()*82);
        p.fillStyle='rgba(74,46,33,.45)'; p.beginPath();
        p.moveTo(x-1,y);p.lineTo(x+3,y+dy*.56);p.lineTo(x,y+dy);p.lineTo(x+5,y+dy*.5);p.lineTo(x+2,y);p.fill();
      }
      p.restore();
    }
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
    return map;
  }
  const mat=(name,color,m,r,extra={})=>new THREE.MeshStandardMaterial({name,color,metalness:m,roughness:r,...extra});
  const wood=mat('Seasoned honey oak',0xffffff,0,.69,{map:oakGrain(),vertexColors:true});
  const soot=mat('Pitch and shadow in joints',0x392322,0,.92);
  function abrasion(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'); c.width=1536;c.height=64;
    const p=c.getContext('2d');
    p.fillStyle='#e3e4e5';p.fillRect(0,0,c.width,c.height);
    for(let i=0;i<2900;i++){
      const x=c.width*rand(), side=rand()>.5?1:0;
      const y=c.height*(side+(side?-1:1)*rand()**2*.52);
      p.fillStyle=i%7===0?'rgba(142,80,40,.48)':i%3?'rgba(76,60,48,.24)':'rgba(255,244,202,.81)';
      p.fillRect(x,y,1+rand()*7,.5+rand()*3);
    }
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=THREE.RepeatWrapping;map.anisotropy=4;return map;
  }
  const iron=mat('Blued hoop iron with rubbed arrises',0xffffff,.69,.45,{vertexColors:true,map:abrasion()});
  const rivet=mat('Hammered steel peens',0x9d9582,.66,.41);
  const brass=mat('Old brass tap body',0xb57534,.77,.33);
  const gold=mat('Polished brass collars',0xebb459,.73,.27);
  const grip=mat('Ox-blood lacquered oak',0x892f26,.15,.33);
  const bung=mat('Split end grain plug',0xd69351,0,.75);
  const oak=['#c87b3d','#ba7039','#d78d4a','#bd6c36','#cc8643','#d39558','#b76c38','#d28b49'];
  function add(name,g,m,x=0,y=0,z=0) {
    const o = new THREE.Mesh(g,m);o.name=name;o.position.set(x,y,z);root.add(o);return o;
  }
  function turn(name,profile,m,n=48,x=0,y=0,z=0,start=0,arc=TAU){
    return add(name,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n,start,arc),m,x,y,z);
  }
  // Consecutive rows travel up the outside and over the chamfer of the chime.
  function panel(name,rows){
    const g=new THREE.BufferGeometry(),pos=[],uv=[],colors=[],indices=[];
    const w=rows[0].length;
    for(const row of rows) for(const [x,y,z,u,v,tone] of row){
      const i=pos.length/3;
      if(i>=w&&i%w)indices.push(i-w-1,i-w,i,i-w-1,i,i-1);
      pos.push(x,y,z);uv.push(u,v);colors.push(tone.r,tone.g,tone.b);
    }
    for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    g.setIndex(indices);g.computeVertexNormals();
    add(name,g,wood);
  }
  const hoops=[[.037,.048],[.141,.036],[.271,.042],[.659,.042],[.789,.036],[.893,.048]];
  const rows=[[0,-.033,.44],[0,-.006,.87],[.004,-.001,1.12]];
  for(let j=0;j<22;j++){
    const y=.008+j*(H-.016)/21;
    rows.push([y,0,1]);
  }
  for(const [y,w] of hoops)for(const s of [-1,1])rows.push([y+s*(w/2+.002),0,.61],[y+s*(w/2+.013),0,.99]);
  rows.sort((a,b)=>a[0]-b[0]);
  rows.push([H-.004,-.001,1.05],[H-.0006,-.005,1.23],[H,-.01,1.13],[H,-.029,.97],[H-.003,-.034,.87],[H-.014,-.035,.75],[H-.057,-.035,.29]);
  for(let s=0;s<N;s++){
    const base=new THREE.Color(oak[(s*3+Math.floor(s/4))%oak.length]), drift=.0016*(rand()-.5);
    const uvs=(7*s)%12;
    panel('Crozed oak stave '+(s+1),rows.map(([y,d,k])=>{
      const R=radius(y)+d+drift;
      return [[-.5,-.006,.27],[-.488,-.002,.71],[-.456,0,1.13],[0,.0006,1],[.456,0,1.03],[.488,-.002,.68],[.5,-.006,.26]].map(([a,dr,shade])=>{
        const theta=(s+a)*pitch;
        return [(R+dr)*Math.sin(theta),y,(R+dr)*Math.cos(theta),(uvs+.5+a*.994)/12,.002+.996*y/H,base.clone().multiplyScalar(k*shade)];
      });
    }));
  }
  // The cooper's head is seated below the ends of the staves.
  const top=.881, headR=.275;
  turn('Recess beneath head',[[0,0],[.275,0],[.276,.012],[.276,top-.004],[0,top-.004]],soot,64);
  for(let j=0;j<7;j++){
    const c=new THREE.Color(oak[(j*3+2)%8]);
    const strip=[];
    for(let h=0;h<=14;h++){
      const f=h/14;
      strip.push([.005,.027,.063,.28,.5,.72,.937,.973,.995].map(t=>{
        const x=headR*((j+t)*2/7-1), z=(1-2*f)*Math.sqrt(headR*headR-x*x);
        const edge=Math.min(t,1-t);
        return [x,top-(edge<.01?.003:edge<.035?.0005:0),z,(j+1+t)/12,.5+z*1.50,c.clone().multiplyScalar((edge<.01?.37:edge<.04?1.22:1)*(1-.42*Math.pow(Math.hypot(x,z)/headR,13)))];
      }));
    }
    panel('Scribed head plank '+j,strip);
  }
  turn('Recessed bung seat',[[.027,0],[.037,0],[.035,.003],[.026,.003]],soot,32,.006,top,-.119);
  turn('Oak filling bung',[[.029,0],[.031,.006],[.029,.009],[.025,.01],[0,.01]],bung,32,.006,top,-.119);
  turn('Bung witness mark',[[.019,.0099],[.020,.0103],[.018,.0103]],brass,32,.006,top,-.119);
  for(let i=0;i<hoops.length;i++){
    const [cy,w]=hoops[i],a=cy-w/2,b=cy+w/2;
    function strap(name,d,angle,len,segs){
      const at=(y,t)=>[radius(y)+t+d,y];
      const profile=[at(a,-.0025),at(a,.006),at(a+.002,.009),at(a+.004,.0095),at(b-.004,.0095),at(b-.002,.009),at(b,.006),at(b,-.0025)];
      const g=turn(name,profile,iron,segs,0,0,0,angle,len).geometry;
      const tint=[0x414048,0xb1a693,0x9c9fa2,0x53616c,0x526271,0xb5b4ad,0x919492,0x494657].map(c=>new THREE.Color(c));
      const colors=[];
      for(let n=0;n<g.attributes.position.count;n++){
        const k=n%profile.length,c=tint[k];
        g.attributes.uv.setXY(n,g.attributes.uv.getX(n)*len/TAU+i*.223,(profile[k][1]-a)/w);
        colors.push(c.r,c.g,c.b);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    strap('Shrink-fit iron hoop '+(i+1),0,0,TAU,64);
    const theta=[.95,-.4,1.22,-.35,1.17,-.54][i];
    for(const t of [theta,theta+Math.PI]){
      strap('Double-riveted scarf',.003,t-.121,.242,10);
      for(const d of [-.072,.072]){
        const angle=t+d,r=radius(cy)+.012;
        const dome=turn('Forged clinch',[[.009,0],[.0086,.0037],[.006,.0059],[.002,.0072],[0,.0073]],rivet,12,r*Math.sin(angle),cy,r*Math.cos(angle));
        dome.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(angle),0,Math.cos(angle)));
      }
    }
  }

  // Draining cock with compression washer, threaded shank and hollow nozzle.
  const ty=.388, tz=radius(ty)-.007;
  function axial(name,profile,m,n=32){
    const o=turn(name,profile,m,n,0,ty,tz);o.rotation.x=Math.PI/2;return o;
  }
  axial('Tarred leather washer',[[.057,0],[.057,.011],[.054,.014],[.031,.014]],soot);
  axial('Escutcheon',[[.052,.011],[.053,.015],[.051,.019],[.044,.02],[.033,.026],[.025,.027]],brass);
  axial('Polished escutcheon rim',[[.042,.019],[.044,.021],[.046,.021],[.047,.019]],gold);
  axial('Union nut',[[.033,.022],[.035,.026],[.035,.043],[.031,.048],[.018,.048]],gold,6);
  axial('Tapered socket',[[.023,.047],[.022,.058],[.018,.062],[.017,.132]],brass);
  for(const d of [.056,.129])axial('Turned bead',[[.016,d-.003],[.021,d-.001],[.021,d+.002],[.016,d+.004]],gold);
  const cz=tz+.099;
  turn('Valve barrel',[[0,-.036],[.017,-.036],[.022,-.031],[.024,.024],[.022,.037],[0,.037]],brass,28,0,ty,cz);
  turn('Gland nut',[[.022,.03],[.027,.034],[.027,.046],[.022,.05],[0,.05]],gold,8,0,ty,cz);
  turn('Cock stem',[[.011,.047],[.01,.074],[.015,.079],[.014,.088],[0,.089]],brass,18,0,ty,cz);
  const lever=turn('Turned wine-red handle',[[0,-.069],[.01,-.068],[.014,-.062],[.014,-.054],[.009,-.028],[.01,.029],[.014,.054],[.014,.062],[.01,.068],[0,.069]],grip,18,0,ty+.085,cz);
  lever.rotation.z=-Math.PI/2;
  turn('Key boss',[[.014,.068],[.016,.072],[.016,.096],[.012,.101],[0,.101]],gold,18,0,ty,cz);
  const elbow=new THREE.TorusGeometry(.041,.017,14,18,Math.PI/2);
  const curve=add('Swept tap mouth',elbow,brass,0,ty-.041,tz+.132);curve.rotation.y=-Math.PI/2;
  turn('Flared nozzle',[[.012,-.063],[.019,-.063],[.02,-.059],[.017,-.054],[.017,-.04]],gold,24,0,ty,tz+.173);
  turn('Spout bore',[[0,-.054],[.012,-.054],[.012,-.063]],soot,24,0,ty,tz+.173);
  return root;
}
