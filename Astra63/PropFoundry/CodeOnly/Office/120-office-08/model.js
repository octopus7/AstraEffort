import * as THREE from 'three';

export const view = [.43, 1.12, 1];

export function createProp(){
  const root = new THREE.Group(), V = THREE.Vector3, PI = Math.PI;
  let seed = 527802;
  const rand = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const paper = '#e3d5b5', ink = '#292e33', red = '#8d3c30';
  function sheet(w,h,paint){
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    paint(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    return t;
  }
  function mat(name,color,map=null){
    return new THREE.MeshStandardMaterial({name,color,map,roughness:.88});
  }
  function mesh(g,m){
    const obj=new THREE.Mesh(g,m);root.add(obj);return obj;
  }

  // Hand-set broadside, with a small woodcut of the outbound packet boat.
  const printed = sheet(1536,1120,(c,w,h)=>{
    const rect=(x,y,a,b,col=ink)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
    const line=(x,y,X,Y,s=2,col=ink)=>{
      c.strokeStyle=col;c.lineWidth=s;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    };
    function poly(points,col){
      c.fillStyle=col;c.beginPath();for (const [a,b] of points)c.lineTo(a,b);c.closePath();c.fill();
    }
    function type(text,x,y,max,size,weight='bold',col=ink){
      c.save();c.translate(x,y);c.font=weight+' '+size+'px Georgia, serif';c.textAlign='center';
      c.scale(max/c.measureText(text).width,1);c.fillStyle=col;c.fillText(text,0,0);c.restore();
    }
    function textColumn(x,y,a,b){
      for(let j=y;j<b-9;j+=14){
        const end=x+a*(rand()<.09?.32+rand()*.58:1);
        for(let i=x;i<end-3;){
          const word=Math.min(end-i,Math.floor(3+rand()*10)*4);
          rect(i,j+3,word,5,'#515048');
          for(let t=i;t<i+word;t+=3)rect(t,j+rand()*3,1.8,7+rand()*3,'#32373a');
          i+=word+5;
        }
      }
    }
    rect(0,0,w,h,paper);
    const edge=c.createLinearGradient(0,0,w,0);
    for(const [val,a] of [[0,.31],[.02,0],[.94,0],[1,.18]])edge.addColorStop(val,'rgba(119,75,31,'+a+')');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
    for (let i=0;i<130;i++) {
      const x=rand()*w,y=rand()*h;c.globalAlpha=rand()*.07;
      rect(x,y,rand()*300,rand()*70,'#966a4e');
    }
    c.globalAlpha=1;
    rect(46,40,1444,4);rect(46,48,1444,2);
    type('Harbour Gazette',768,208,1060,172,'900');
    for(const x of [137,1399]){
      c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.arc(x,136,66,0,2*PI);c.stroke();
      c.beginPath();c.arc(x,136,57,0,2*PI);c.lineWidth=2;c.stroke();
      c.beginPath();c.arc(x,102,10,0,2*PI);c.lineWidth=7;c.stroke();
      line(x,112,x,180,9);line(x-26,120,x+26,120,8);
      c.beginPath();c.moveTo(x-39,143);c.quadraticCurveTo(x,211,x+39,143);c.stroke();
      for(const sign of [-1,1])poly([[x+sign*42,137],[x+sign*22,148],[x+sign*42,161]],ink);
    }
    rect(46,235,1444,6);rect(46,245,1444,2);
    type('VOL.  XXVI.    No.  142',205,278,275,25);
    type('FRIDAY,    SEPTEMBER   21,    1906',768,278,504,26);
    type('ONE    PENNY',1376,278,201,25);
    rect(46,289,1444,4);rect(46,297,1444,2);
    for (const x of [280,512,1248])rect(x,318,3,780);
    for (const [x,t] of [[48,'PORT   NOTES'],[294,'THE   DOCKS'],[1262,'COMMERCE']]){
      type(t,x+108,361,209,42);
      rect(x+32,380,150,3);rect(x+66,386,82,2);
      textColumn(x,402,214,771);rect(x,782,214,4);
      type(x===294?'Shipping':'Latest News',x+107,831,206,41,'italic bold',red);
      textColumn(x,852,215,1080);
    }
    type('THE  NEW  ATLANTIC  LINE',881,374,681,63);
    rect(617,390,528,3,red);
    type('First Passage of the Liners',879,439,532,40,'italic bold');
    c.save();c.translate(533,461);
    rect(0,0,696,371,ink);rect(5,5,686,361,paper);
    c.beginPath();c.rect(8,8,680,355);c.clip();
    for(let i=0;i<227;i++){
      const x=rand()*710; rect(x,rand()*255,rand()*101,rand()*2,'#78796a');
    }
    for(let i=0;i<70;i++){
      const x=rand()*696;rect(x,225-rand()*30,rand()*23,39,'#797768');
    }
    rect(0,241,696,140,'#565955');
    for(let i=0;i<300;i++){rect(rand()*695,241+rand()*121,rand()*49,1+rand()*4,paper)}
    for(let i=0;i<40;i++){
      const x=421-rand()*410,y=49+x*.12+rand()*16;
      c.beginPath();c.ellipse(x,y,11+rand()*30,8+rand()*15,0,0,2*PI);
      c.fillStyle='#4a4b46';c.fill();
    }
    for(const x of [180,510]){
      line(x,199,x-7,38,5);line(x-7,49,x-132,209);line(x-7,49,x+67,205);
      line(x-7,78,x-57,168,4);
      poly([[x-9,43],[x-65,32],[x-66,52],[x-8,59]],red);
    }
    line(173,54,503,54,2);
    for(const x of [290,380]){
      poly([[x,177],[x-15,90],[x+23,90],[x+34,177]],ink);
      poly([[x+4,167],[x-7,112],[x+19,112],[x+27,167]],red);
    }
    rect(233,148,222,29,ink);rect(158,166,316,37,ink);rect(117,191,433,38,ink);
    for(let z=0;z<3;z++)for(let x=242-z*54;x<450+z*42;x+=18)rect(x,153+z*21,10,8,paper);
    rect(113,211,448,7,paper);
    poly([[42,195],[106,220],[516,220],[652,178],[586,269],[110,269]],ink);
    for(let x=111;x<590;x+=18)rect(x,232,6,5,paper);
    line(95,255,589,255,4,red);
    for(let i=0;i<88;i++)rect(rand()*642,263+rand()*14,rand()*54,2,paper);
    c.restore();
    for (let x=534;x<1200;x+=235)textColumn(x,860,218,1092);
    for(let i=0;i<150000;i++){
      c.globalAlpha=.05+rand()*.16;rect(rand()*w,rand()*h,1+rand()*2,2,rand()>.45?paper:ink);
    }
    c.globalAlpha=1;
  });
  const layers=sheet(512,64,(c,w,h)=>{
    c.fillStyle='#dfcfae';c.fillRect(0,0,w,h);
    for(let y=2;y<h;y+=7+Math.floor(rand()*5)){
      c.fillStyle='#ab9879';c.fillRect(0,y,w,1.8);
      c.fillStyle='#f2e6cd';c.fillRect(0,y+2,w,1.7);
      for(let x=0;x<w;x+=9)if(rand()<.4){
        c.fillStyle='#9e9581';c.fillRect(x,y-1,rand()*22,2.4);
      }
    }
  });
  const printMat=mat('Letterpress on rag newsprint',0xffffff,printed);
  const reverse=mat('Unprinted paper',0xc9bd9f);
  const cut=[0xfffbf2,0xf4eee9,0xede5d7,0xe5ddcd].map((color,i)=>mat('Folded leaves '+i,color,layers));
  const n=20, h=.0093, W=.208, D=.151, xTie=-.051,zTie=.019;
  const dent=x=>Math.exp(-(x*x)/.00024);
  function height(x,z,i){
    const blend=i/n;
    return .0041+i*h+blend*(
      .004*Math.sin(x*29+z*11)-.0023*Math.cos(z*57+x*25)+
      .008*(z/D)**4+.0043*(x/W)**4-.007*(dent(x-xTie)+dent(z-zTie))
    )+.0012*Math.sin(z*39+x*16+i*.54)+.0008*Math.cos(x*65-z*7+i*.59);
  }
  function grid(a,b,get,m,reverse=false){
    const pos=[],uv=[],idx=[];
    for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){
      const u=i/a,v=j/b;
      pos.push(...get(u,v));uv.push(u,1-v);
      const k=j*(a+1)+i,t=k+a+1;
      if(i<a&&j<b)idx.push(...(reverse?[k,k+1,t,k+1,t+1,t]:[k,t,k+1,k+1,t,t+1]));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();mesh(g,m);
  }
  for(let i=0;i<n;i++){
    const yaw=.055*(rand()-.5),ox=.013*(rand()-.5),oz=.013*(rand()-.5),nx=i===n-1?24:12,nz=i===n-1?18:9;
    const edgeMat=cut[Math.floor(rand()*cut.length)];
    function point(u,v,f){
      const s=u*2-1,t=v*2-1;
      let x=ox+s*W+t*yaw*D+.0008*Math.sin(t*7+i),z=oz+t*D-s*yaw*W+.0014*Math.sin(s*7+i);
      const a=Math.sin(f*PI);
      x+=s*a*.0014;z+=t*a*(t<0?.003:.0013);
      let y=height(x,z,i+f)-.0008*f;
      if(i===n-1)y+=.012*Math.max(0,s+t-1.62)**2*6;
      return [x,y,z];
    }
    grid(nx,nz,(u,v)=>point(u,v,1),printMat);
    grid(nx,nz,(u,v)=>point(u,v,0),reverse,true);
    for(const side of [0,1]){
      grid(nx,3,(u,v)=>point(u,side,1-v),edgeMat,!side);
      grid(nz,3,(u,v)=>point(side,u,1-v),edgeMat,!!side);
    }
  }

  // Two passes of twisted flax. UVs run in the direction of each string.
  const flax=sheet(512,32,(c,w,h)=>{
    c.fillStyle='#b78044';c.fillRect(0,0,w,h);
    for(let x=-30;x<w;x+=16){
      c.strokeStyle='#644322';c.lineWidth=4;c.beginPath();c.moveTo(x,0);c.lineTo(x+24,h);c.stroke();
      c.strokeStyle='#e1b774';c.lineWidth=4;c.beginPath();c.moveTo(x+5,0);c.lineTo(x+29,h);c.stroke();
    }
  });
  flax.wrapS=flax.wrapT=THREE.RepeatWrapping;
  const twine=mat('Spun flax packing cord',0xffffff,flax);
  function cord(p,r,seg,closed=false){
    const curve = new THREE.CatmullRomCurve3(p.map(q=>new V(...q)),closed);
    const g=new THREE.TubeGeometry(curve,seg,r,8,closed);
    const uv=g.attributes.uv;
    const scale=curve.getLength()/.20;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*scale,uv.getY(i)*2);
    mesh(g,twine);
  }
  const top=(x,z)=>height(x,z,n)+.0031;
  for(const cross of [false,true]){
    const len=cross?W:D;
    const to=(t,y,d)=>cross?[t,y,zTie+d]:[xTie+d,y,t];
    const pos=(t,d)=>{
      const [x,,z]=to(t,0,d);return to(t,top(x,z)+(cross?.0037*dent(x-xTie):0),d);
    };
    const points=[];
    for(let k=0;k<=32;k++){
      let t=(k/16-1)*len;
      points.push(pos(t,.004*t/len));
    }
    for (const s of [1,-1]){
      const d=s*.004;
      const side=[to((len+.006)*s,pos(s*len,d)[1]-.003,d),to((len+.008)*s,pos(s*len,d)[1]-.012,d)];
      for(let k=9;k>0;k--)side.push(to((len+.008+Math.sin(k*2)*.0008)*s,.018*k,d+.004*Math.sin(.31*k)));
      side.push(to((len+.007)*s,.007,d),to(len*s,.0025,d),to((len-.016)*s,.0025,d),to((len*.75)*s,.0025,d),to((len*.44)*s,.0025,d));
      points.push(...(s>0?side:side.reverse()));
    }
    for(const delta of [-.0021,.0021])cord(points.map(([x,y,z])=>[x+(cross?0:delta),y,z+(cross?delta:0)]),.0023,154,true);
  }
  const k=top(xTie,zTie)+.005;
  const knot=p=>p.map(([x,y,z])=>[x+xTie,y+k,z+zTie]);
  cord(knot([[-.011,0,-.005],[-.003,.009,.008],[.006,.01,.005],[.008,.003,-.004],[-.002,.002,-.008],[-.006,.009,0],[.003,.012,.005],[.011,.004,-.006]]),.003,49);
  for(const s of [1,-1]){
    const pts=knot([[.003*s,.006,.001],[-.006*s,.014,-.004*s],[-.021*s,.015,-.016*s],[-.032*s,.009,-.008*s],[-.021*s,.010,.002*s],[-.007*s,.012,0],[.009*s,.009,-.009*s]]);
    for (const [dx,dz] of [[.016,-.012],[.026,-.023],[.044,-.022],[.061,-.033]]){
      const x=xTie+s*dx,z=zTie+s*dz;
      pts.push([x,top(x,z)+.002,z]);
    }
    cord(pts,.0023,54);
  }
  const bounds=new THREE.Box3().setFromObject(root,true);
  for(const child of root.children)child.position.y-=bounds.min.y;
  return root;
}
