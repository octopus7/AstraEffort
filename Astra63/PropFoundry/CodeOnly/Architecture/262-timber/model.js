import * as THREE from 'three';

// 목골 장선 바닥. Tile on the 4 m XZ grid with the walking surface at y = 0.
// 80 mm oak planks run along X. Joists span Z. The two bearers stop at x = ±2.
export const view = [.60, .62, 1];
export function createProp() {
  const floor = new THREE.Group();
  floor.name = '목골 장선 바닥';
  const {PI,cos,sin,exp,abs}=Math;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  let seed=78125;
  const rand=(a,b)=>a+(b-a)*(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const tone=(a,f)=>(a.isColor?a.clone():new THREE.Color(a)).multiplyScalar(f);
  const step=.476;
  const boards=[[-1], [2],[-2,1],[],[0],[-2],[1],[-1,2],[],[-2],[1],[-1],[-2,2],[0],[-1]];
  const widths=[.274,.247,.319,.26,.25,.261,.291,.263,.235,.283,.284,.236,.245,.273,.279];
  const hues=[0xc08754,0xca925c,0xb57d4f,0xd29d69,0xc68b56,0xbc8250,0xc38b54,
    0xb77c4b,0xc79160,0xcc9162,0xbe834f,0xd49e6c,0xc88b55,0xbe8052,0xc69260];
  const W=1536,H=96,S=19;

  // One swatch per row. Long grain bends around each knot instead of
  // passing through it. Cut checks and iron nails are located over joists.
  function paint() {
    if(typeof document==='undefined')return [null,null];
    function sheet(w,h) {
      const c=document.createElement('canvas');
      c.width=w;c.height=h;return c.getContext('2d');
    }
    function map(g,name) {
      const t=new THREE.CanvasTexture(g.canvas);t.flipY=false;t.name=name;
      t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
    }
    function line(g,pts,w,style) {
      g.beginPath();
      pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
      g.lineWidth=w;g.strokeStyle=style;g.stroke();
    }
    function spot(g,x,y,a,b,theta,color) {
      g.beginPath();g.ellipse(x,y,a,b,theta,0,PI*2);
      g.fillStyle=color;g.fill();
    }
    const ctx=sheet(W,H*S);
    for(let j=0;j<S;j++) {
      ctx.save();ctx.translate(0,j*H);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
      const grad=ctx.createLinearGradient(0,0,0,H);
      for(const [t,c] of [[0,'#966e53'],[.027,'#d0bca4'],[.08,'#f2ece1'],
        [.38,'#eee5da'],[.66,'#f9f4eb'],[.938,'#eadbca'],[.986,'#c6b09d'],[1,'#9f846c']])
        grad.addColorStop(t,c);
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      const knots=[],knotsN=j%5===1?2:j%5===0?0:1;
      for(let k=0;k<knotsN;k++) {
        const x=((k+rand(.147,.863))/knotsN)*W, y=rand(.211,.787)*H;
        const b=rand(.065,.137)*H;
        knots.push([x,y,b*rand(1.58,2.92),b]);
      }
      const warp=(x,y)=>{
        let u=y+2.3*sin(x*.009+y*.048+j)+1.85*cos(x*.0045-y*.03+j*.6);
        for(const [cx,cy,a,b] of knots) {
          const d=y-cy;
          const bend=exp(-(((x-cx)/(3.31*a))**2));
          u+=(d<0?-1:1)*b*1.23*bend*exp(-abs(d)/(2.56*b));
        }
        return u;
      };
      for(let i=0;i<62;i++) {
        const y=rand(1,H-1), w=rand(.45,5.29), x0=rand(-478,1397),x1=x0+rand(143,1720);
        const pts=[];
        for(let x=x0;x<x1;x+=15)pts.push([x,warp(x,y)+.53*sin(x*.025+y)]);
        const alpha=i%3===0?rand(.049,.159):rand(.029,.076);
        line(ctx,pts,w,'rgba(104,61,33,'+alpha+')');
        if(i%3===0)line(ctx,pts.map(([x,y])=>[x,y+.55*w]),w*.58,'rgba(255,250,212,.30)');
      }
      for(let k=0;k<8;k++){
        const y=rand(5,H-5), x0=rand(-.17,.98)*W, span=rand(.117,.395)*W;
        const pts=[];
        for(let i=0;i<=26;i++){
          const x=x0+span*i/26;
          pts.push([x,warp(x,y)+.63*sin(i*.421)]);
        }
        ctx.beginPath();ctx.moveTo(...pts[0]);
        for(const p of pts)ctx.lineTo(...p);
        for(let i=26;i>=0;i--)ctx.lineTo(pts[i][0],pts[i][1]+2.91*sin(PI*i/26));
        ctx.fillStyle='rgba(99,56,33,.24)';ctx.fill();
        line(ctx,pts,.96,'rgba(255,248,197,.68)');
      }
      for(const [x,y,a,b] of knots) {
        const angle=rand(-.102,.092);
        for(const [s,c] of [[1.22,'#cfb69c'],[1.122,'#eadbca'],[.94,'#b18a6c'],
          [.809,'#d2b08b'],[.586,'#9c6f55'],[.475,'#ba926d'],[.23,'#735548']])
          spot(ctx,x+(1-s)*a*.24,y+(1-s)*b*.36,a*s,b*s,angle,c);
        line(ctx,[[x-1.8*a,y+b*.226],[x-.21*a,y],[x+.68*a,y+.81],
          [x+2.31*a,y-b*.327]],.83,'rgba(77,39,30,.58)');
      }
      if(j<boards.length) {
        const bolt=(x,y)=>{
          ctx.save();ctx.translate(x,y);ctx.rotate(rand(-.42,.416));
          spot(ctx,0,.4,7,6.6,0,'rgba(119,70,44,.31)');
          spot(ctx,0,0,5.41,5.62,0,'#76513c');
          ctx.fillStyle='#493c3a';ctx.fillRect(-3.99,-3.94,8,8);
          ctx.fillStyle='#887875';ctx.fillRect(-3.52,-3.48,6.69,6.11);
          ctx.fillStyle='#dccdc1';ctx.fillRect(-3.27,-3.54,6.16,1.62);
          ctx.fillStyle='#63534f';ctx.fillRect(.57,.61,2.4,2.29);
          ctx.restore();
        };
        const joints=[-2,...boards[j].map(a=>a*step),2];
        for(let k=0;k<joints.length;k++) {
          const s=joints[k],atEnd=k===0||k===joints.length-1;
          const x=(s+2)*W*.25;
          for(const d of [-1,1]) {
            if(x+d*42<0||x+d*42>W)continue;
            const nail=x+d*(atEnd?35:18);
            for(const y of [22,74])bolt(nail+rand(-1.7,1.7),y+rand(-2.71,2.71));
            if(rand(0,1)<.76){
              const y=rand(28,68);
              ctx.beginPath();ctx.moveTo(x,y-1.73);ctx.lineTo(x+d*rand(14,28),y-.55);
              ctx.lineTo(x+d*rand(38,131),y+rand(-1.55,2.35));
              ctx.lineTo(x+d*rand(8,18),y+.348);ctx.lineTo(x,y+1.8);
              ctx.fillStyle='#85533c';ctx.fill();
            }
          }
        }
      }
      ctx.restore();
    }
    const end=sheet(256,256);
    end.fillStyle='#e6d8c2';end.fillRect(0,0,256,256);
    for(let i=0;i<29;i++) {
      const a=8+8.7*i,pts=[];
      for(let j=0;j<=60;j++) {
        const t=j*PI/30, radius=a*(1+.046*sin(t*3+1)+.043*cos(t*6+i*.085));
        pts.push([112+radius*cos(t),98+.91*radius*sin(t)]);
      }
      line(end,pts,rand(1.2,3.84),i%3?'#c2a389':'#d5bca2');
    }
    for(const [x,y] of [[0,113],[179,256],[226,0]]) {
      line(end,[[x,y],[(112+x)*.5,(98+y)*.5],[112,98]],1.24,'#866350');
    }
    return [map(ctx,'Hand-planed boards | long grain, nails and knots'),map(end,'Hewn oak | end grain')];
  }
  const [grain,rings]=paint();
  function batch(name,map,roughness) {
    const p=[],c=[],uv=[];
    function add([q,k,u,t]){p.push(q.x,q.y,q.z);c.push(k.r,k.g,k.b);uv.push(u,t);}
    function tri(a,b,d){add(a);add(b);add(d);}
    function finish(){
      const geom=new THREE.BufferGeometry();
      for(const [key,arr,n]of [['position',p,3],['color',c,3],['uv',uv,2]])
        geom.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
      geom.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,map,roughness});
      const mesh=new THREE.Mesh(geom,mat);mesh.name=name;floor.add(mesh);
    }
    return {tri,finish};
  }
  const wood=batch('Oak | planed faces and sawn joists',grain,.754);
  const end=batch('Oak | cut end grain',rings,.83);
  const fix=batch('Oak | driven pegs and tongue joints',null,.84);
  // Section loops give each piece its own eased edges and end chamfers.
  function timber(start,finish,y,mid,width,height,bevel,row,hue,axisZ=false){
    const pos=(l,a,b)=>axisZ?v(mid-b,y+a,l):v(l,y+a,mid+b);
    const w=width*.5,h=height*.5,L=finish-start;
    const n=Math.ceil(L/.203),plank=row<15;
    const edgeR=rand(.85,1.12),shade=rand(.835,.962);
    let prev;
    for(let k=-1;k<=n+1;k++) {
      const cap=k===-1||k===n+1;
      const l=cap?(k===-1?start:finish):start+bevel+(L-2*bevel)*k/n;
      const trim=cap?bevel:0;
      const a=h-trim,b=w-trim;
      const cut=(cap?.52:1)*bevel*rand(.83,1.27);
      const ding=(!cap&&k>0&&k<n&&rand(0,1)<.101)?1.69:1;
      const corners=[[a,-b+cut],[a,b-cut*ding],[a-cut*ding,b],[-a+cut,b],
        [-a,b-cut],[-a,-b+cut],[-a+cut,-b],[a-cut,-b]];
      const ring=corners.map(([A,B],j)=>{
        let s=(plank?1:.84)*(cap?.57:1);
        s*=.971+.047*sin(l*2.01+4*row)+rand(-.036,.036);
        if(j>=2&&j<=7)s*=shade;
        return {point:pos(l,A,B),a:A,b:B,s,u:(l+2)*.25};
      });
      if(prev)for(let j=0;j<8;j++) {
        const horizontal=j===0||j===4, bevelFace=j%2!==0;
        const ringSide=(q,n)=>{
          const ratio=horizontal?.5+q.b/width:bevelFace?n:.5-q.a/height;
          const t=plank&&j===0?row:15+row%4;
          const shade=bevelFace?(n===0?.985:.61):1;
          return [q.point,tone(hue,q.s*shade*(j===0?1:edgeR)),q.u,(t+.027+.946*ratio)/S];
        };
        const j2=(j+1)%8;
        const a=ringSide(prev[j],0),b=ringSide(prev[j2],1),c=ringSide(ring[j2],1),d=ringSide(ring[j],0);
        wood.tri(a,b,c);wood.tri(a,c,d);
      }
      if(cap)for(let j=0;j<8;j++) {
        function e(q){return [q.point,tone(hue,q.s*1.428),.5+q.b/width,.5-q.a/height];}
        const a=e(ring[j]),b=e(ring[(j+1)%8]),center=[pos(l,0,0),tone(hue,.891),.5,.5];
        if(k===-1)end.tri(b,a,center);else end.tri(a,b,center);
      }
      prev=ring;
    }
  }
  function peg(x,y,z,R,dir) {
    const axisX=abs(x)>1.98;
    const pos=(a,b,d)=>axisX?v(x+dir*d,y+b,z-dir*a):v(x+dir*a,y+b,z+dir*d);
    let last;
    for(const [d,r,col]of [[-.011,.93,0x392722],[-.004,1.2,0x54321e],
      [-.002,.91,0x875432],[0,.78,0xc99559]]) {
      const ring=Array.from({length:10},(_,j)=>{
        const a=j*PI*.2;
        return [pos(R*r*cos(a),R*r*sin(a),d),tone(col,rand(.87,1.099)),.5+r*cos(a)*.42,.5+r*sin(a)*.42];
      });
      if(last)for(let j=0;j<10;j++) {
        const k=(j+1)%10;
        fix.tri(last[j],last[k],ring[k]);fix.tri(last[j],ring[k],ring[j]);
      }
      last=ring;
    }
    for(let j=0;j<10;j++)
      fix.tri(last[j],last[(j+1)%10],[pos(0,0,0),tone(0xad7040,1),.5,.5]);
  }
  const total=widths.reduce((a,b)=>a+b);
  let z=-2;
  for(let j=0;j<boards.length;j++) {
    const width=4*widths[j]/total;
    const joints=[-2,...boards[j].map(a=>a*step),2];
    for(let k=1;k<joints.length;k++){
      const left=joints[k-1]+(k>1?.002:0), right=joints[k]-(k<joints.length-1?.002:0);
      const lo=z+(j>0?.002:0),hi=z+width-(j<boards.length-1?.002:0);
      timber(left,right,-.04,(lo+hi)*.5,hi-lo,.08,.0084,j,tone(hues[j],rand(.784,.959)));
    }
    if(j>0) {
      // Recessed tongues close the seams without covering the underside.
      const a=[v(-1.993,-.047,z+.008),tone(0x553321,1),0,0];
      const b=[v(1.993,-.047,z+.008),tone(0x482d22,1),1,0];
      const c=[v(1.993,-.047,z-.008),tone(0x43291f,1),1,1];
      const d=[v(-1.993,-.047,z-.008),tone(0x583b2a,1),0,1];
      fix.tri(a,b,c);fix.tri(a,c,d);fix.tri(a,c,b);fix.tri(a,d,c);
    }
    z+=width;
  }
  for(let i=-4;i<=4;i++) {
    const x=i*step;
    timber(-1.995,1.995,-.227,x,.188,.294,.017,15+(i+4)%4,
      tone(0x8d5633,rand(.923,1.13)),true);
    for(const sign of [-1,1]) {
      peg(x,-.183,sign*2,.025,sign);
      peg(x,-.269,sign*2,.021,sign);
    }
  }
  for(const sign of [-1,1]) {
    timber(-1.995,1.995,-.47,sign*1.388,.23,.192,.018,sign>0?16:18,0x8d5032);
    for(const d of [-1,1]) {
      peg(2*d,-.47,sign*1.388,.033,d);
      peg(2*d,-.283,sign*1.388,.027,d);
    }
  }
  wood.finish();end.finish();fix.finish();
  return floor;
}
