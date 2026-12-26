import * as THREE from 'three';

// Edmondson-format railway pasteboard, 57 by 30.5 mm. The printed side is up.
// Paper registration and die outlines share one drawing scale of 30 units/mm.
export const view=[.26,1,.58];

const W=1710,H=915,scale=1/30000,thick=.00142;
const punchX=1477,punchY=704,punchR=71;

// The validator removes a real piece of card. Registration does not move
// when the whole ticket is picked up, rotated or put back in a wallet.
export function setState(root,active){
  root.getObjectByName('Ticket punch disc').visible=!active;
  root.getObjectByName('Exposed punch fibres').visible=!!active;
  root.userData.punched=!!active;
}

function printFace(back){
  let seed=back?97923:46281;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;
  const c=sheet.getContext('2d');
  const teal='#153d40',ink='#152e30',ocher='#90582e',red='#a32f21',
    faded='#537368',ivory='#f0d59c';
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function path(points,fill,stroke,w=1,closed=true){
    c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
    if(closed)c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  }
  function line(x,y,x1,y1,color,w){path([[x,y],[x1,y1]],null,color,w,false);}
  function ring(x,y,r,color,w=4,fill){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke();}
  }
  function border(x,y,w,h,b,fill,stroke,weight){
    path([[x+b,y],[x+w-b,y],[x+w,y+b],[x+w,y+h-b],[x+w-b,y+h],
      [x+b,y+h],[x,y+h-b],[x,y+b]],fill,stroke,weight);
  }
  function text(str,x,y,size,maxWidth,color=ink,font='Georgia, serif',weight=900){
    c.font=weight+' '+size+'px '+font;
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    const m=c.measureText(str),offset=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
    c.fillText(str,x,y+offset,maxWidth);
  }
  function diamond(x,y,w,h,color){
    path([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],color);
  }
  function wheel(x,y,s,col){
    c.save();c.translate(x,y);c.scale(s,s);
    for(const k of [-1,1])for(let i=0;i<3;i++){
      const top=-35+i*20,h=109-i*18;
      path([[k*44,top],[k*h,top-14],[k*(h-12),top+3],[k*45,top+16]],col);
    }
    ring(0,0,45,col,8);ring(0,0,34,col,3);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      line(0,0,Math.cos(a)*34,Math.sin(a)*34,col,6);
    }
    ring(0,0,12,col,5,col);c.restore();
  }
  // Worn sized stock, shallow tide marks and an interlaced anti-copy tint.
  const base=c.createRadialGradient(813,382,50,814,402,1012);
  base.addColorStop(0,back?'#cfb78a':'#e1cea0');base.addColorStop(.82,'#d3b880');
  base.addColorStop(1,'#b68c53');c.fillStyle=base;c.fillRect(0,0,W,H);
  for(let i=0;i<140;i++){
    const x=rand()*W,y=rand()*H,r=rand()*100+28;
    const halo=c.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,i%2?'#fff4c714':'#6c36130e');
    halo.addColorStop(1,'#ad723200');c.fillStyle=halo;c.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let j=0;j<56;j++){
    const pts=[];
    for(let x=45;x<W-40;x+=5){
      const y=54+j*14.3+Math.sin(.041*x+j*.53)*10+Math.sin(j*.9+x*.019)*6;
      pts.push([x,y]);
    }
    path(pts,null,back?'#76462d29':'#4871633b',1.3,false);
  }
  for(let i=0;i<1650;i++){
    const x=rand()*W,y=rand()*H;
    line(x,y,x+rand()*19-8,y+rand()*13-7,i%2?'#fff7d776':'#8e663b3a',rand()*1.9+.6);
  }
  border(44,42,1622,831,31,null,teal,13);
  border(62,60,1586,795,22,null,teal,4);
  if(!back){
    // Reverse type on the printer's header block and a pair of winged wheels.
    border(76,73,1558,157,17,teal);
    text('NORTH DOCK RAILWAY',855,152,101,1045,ivory);
    wheel(213,153,.98,ivory);wheel(1497,153,.98,ivory);
    box(75,237,153,460,'#50786638');
    line(229,227,229,706,teal,10);line(244,234,244,698,teal,3);
    c.save();c.translate(150,464);c.rotate(-Math.PI/2);
    text('Nº 46281',0,0,77,384,red,'Georgia, serif');c.restore();
    for(const y of [258,670])diamond(151,y,17,13,teal);
    line(1305,227,1305,850,teal,10);line(1321,230,1321,849,teal,3);
    text('KINGSPORT',773,344,156,979,ink);
    text('IRON QUAY',773,584,163,982,ink);
    for(const k of [-1,1]){
      line(773+k*111,460,773+k*440,460,teal,6);
      line(773+k*166,472,773+k*405,472,teal,2.5);
      diamond(773+k*453,460,17,10,teal);
      diamond(773+k*91,460,10,7,teal);
    }
    text('TO',773,462,64,137,teal);
    // Class coupon and conductor's punch target.
    box(1330,239,303,605,'#a8382114');
    border(1350,254,254,301,38,null,red,9);
    border(1361,265,232,279,33,null,red,3);
    text('2',1477,375,229,203,red);
    text('CLASS',1477,504,44,204,red);
    ring(punchX,punchY,97,teal,5);ring(punchX,punchY,85,teal,2.5);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      ring(punchX+76*Math.cos(a),punchY+76*Math.sin(a),2,null,0,teal);
    }
    wheel(punchX,punchY,.52,teal);
    // A separate dating die was applied at the booking office.
    line(69,703,1304,703,teal,9);
    border(78,715,392,126,11,teal);
    text('SINGLE',273,780,78,334,ivory);
    line(1068,711,1068,848,teal,6);
    text('6d.',1186,779,108,167,ink);
    c.save();c.translate(772,777);c.rotate(-.04);
    border(-258,-53,516,106,11,null,red,6);
    text('16 OCT 1904',0,1,73,466,red,'Georgia, serif');
    for(let i=0;i<280;i++)box(-260+rand()*515,-56+rand()*109,rand()*7,rand()*3,'#e9cf9fc4');
    c.restore();
  }else{
    wheel(242,146,1.1,teal);wheel(1468,146,1.1,teal);
    text('NORTH DOCK RAILWAY',855,151,86,974,teal);
    line(99,223,1611,223,teal,7);line(121,238,1589,238,teal,3);
    text('HARBOUR  BRANCH',855,299,61,950,red);
    const stops=['Kingsport','Mill Street','Dry Dock','Iron Quay'];
    line(249,433,1461,433,teal,18);
    for(let i=0;i<4;i++){
      const x=249+i*404;
      ring(x,433,i===0||i===3?34:25,ink,8,ivory);
      if(i===0||i===3)ring(x,433,16,red,3,red);
      text(stops[i],x,512,54,338,ink);
    }
    line(123,574,1587,574,faded,3);
    text('Good on the day of issue only.',855,634,54,1360,teal);
    text('Please surrender this ticket upon arrival.',855,707,49,1366,teal);
    text('Nº 46281',855,792,60,445,red);
    for(const k of [-1,1]){line(855+k*221,789,855+k*640,789,teal,4);
      diamond(855+k*650,789,13,10,teal);}
  }

  // Edge scuffs, flecks of foxing and uneven ink transfer in the tooth of the paper.
  for(let i=0;i<1130;i++){
    const x=rand()*W,y=rand()*H;
    const high=Math.min(x,W-x,y,H-y)<49;
    ring(x,y,rand()**4*(high?9:2.6)+.4,null,0,high?'#743b1b54':'#66402231');
  }
  const image=c.getImageData(0,0,W,H),v=image.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=4*(x+y*W),fiber=(rand()-.5)*22+Math.sin(x*.19+y*.86)*2.2;
    const skip=v[i]<105&&rand()<.025?60:0;
    const edge=Math.max(0,1-Math.min(x,W-x,y,H-y)/32);
    const fade=fiber+skip-edge*26;
    for(let j=0;j<3;j++)v[i+j]+=fade;
  }
  c.putImageData(image,0,0);
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;return map;
}

export function createProp(){
  const root=new THREE.Group();root.name='North Dock second class pasteboard ticket';
  const plug=new THREE.Group(),wall=new THREE.Group();
  plug.name='Ticket punch disc';wall.name='Exposed punch fibres';
  const cx=(punchX-W/2)*scale,cz=(punchY-H/2)*scale;
  plug.position.set(cx,0,cz);wall.position.copy(plug.position);root.add(plug,wall);
  const paper=(name,color,roughness=.85)=>new THREE.MeshStandardMaterial({name,color,roughness});
  const front=paper('Letterpress teal and vermilion on buff card',0xffffff);
  const rear=paper('Harbour branch diagram on ticket reverse',0xffffff);
  if(typeof document!=='undefined'){front.map=printFace(false);rear.map=printFace(true);}
  else {front.color.setHex(0xd3ba8b);rear.color.setHex(0xcab082);}
  const cream=paper('Worn facing paper',0xd1ae75);
  const brown=paper('Compressed wood pulp',0x986a41);
  const kraft=paper('Honey coloured pasteboard core',0xb78b55);
  const dark=paper('Aged sizing between plies',0x735037);
  const pulp=paper('Light fibres inside punch',0xe1bf83);
  function add(parent,g,m,name){
    const o=new THREE.Mesh(g,m);o.name=name;parent.add(o);return o;
  }
  const shell=[],circle=[];
  for(let k=0;k<4;k++){
    const X=(k===0||k===3?1:-1)*(W/2-32),Y=(k<2?1:-1)*(H/2-32);
    for(let i=0;i<=7;i++){
      const a=(k+i/7)*Math.PI/2,r=32+Math.sin(i*8+k*33)*1.4;
      shell.push(new THREE.Vector2((X+r*Math.cos(a))*scale,(Y+r*Math.sin(a))*scale));
    }
  }
  for(let i=0;i<56;i++){
    const a=i*Math.PI/28,r=(punchR+Math.sin(i*2.36)*1.2)*scale;
    circle.push(new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r));
  }
  function reduced(points,dx,dy){
    return points.map(p=>new THREE.Vector2(p.x*(1-dx),p.y*(1-dy)));
  }
  const bevel=reduced(shell,.004,.0075);
  function face(parent,outline,disc,back){
    const shape=new THREE.Shape(outline);shape.closePath();
    if(!disc){
      const path=new THREE.Path(circle.map(p=>new THREE.Vector2(p.x+cx,p.y-cz)).reverse());
      path.closePath();shape.holes.push(path);
    }
    const g=new THREE.ShapeGeometry(shape),pos=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const u=.5+(pos.getX(i)+(disc?cx:0))/(W*scale);
      const v=.5+(pos.getY(i)-(disc?cz:0))/(H*scale);
      uv.setXY(i,back?1-u:u,v);
    }
    if(back){
      for(let i=0;i<g.index.count;i+=3){
        const a=g.index.getX(i+1);g.index.setX(i+1,g.index.getX(i+2));g.index.setX(i+2,a);
      }
      g.computeVertexNormals();
    }
    g.rotateX(-Math.PI/2);g.translate(0,back?0:thick,0);
    const label=(disc?'Punch centre ':'Ticket ')+(back?'reverse':'obverse');
    add(parent,g,back?rear:front,label);
  }
  for(const back of [true,false]){
    face(root,bevel,false,back);face(plug,circle,true,back);
  }
  function edge(group,low,high,start,end,m,inward=false){
    const p=[],index=[],uv=[],tint=[];let dist=0;
    for(let i=0;i<low.length;i++){
      const j=(i+1)%low.length,inc=low[i].distanceTo(low[j]),b=p.length/3;
      for(const n of [i,j]){
        p.push(low[n].x,start,-low[n].y,high[n].x,end,-high[n].y);
        const u=(dist+(n===i?0:inc))/.18;
        uv.push(u,start/thick,u,end/thick);
        const fade=.97+.061*Math.sin(n*5.05);
        tint.push(fade,fade,fade,fade,fade,fade);
      }
      dist+=inc;
      if(inward)index.push(b,b+3,b+2,b,b+1,b+3);
      else index.push(b,b+2,b+3,b,b+3,b+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();m.vertexColors=true;
    add(group,g,m,m.name);
  }
  edge(root,bevel,shell,0,.00012,brown);
  edge(root,shell,shell,.00012,.0003,cream);
  edge(root,shell,shell,.0003,.0004,dark);
  edge(root,shell,shell,.0004,.00086,kraft);
  edge(root,shell,shell,.00086,.0011,brown);
  edge(root,shell,shell,.0011,.00129,kraft);
  edge(root,shell,bevel,.00129,thick,cream);
  edge(wall,circle,circle,0,thick,pulp,true);
  setState(root,false);
  return root;
}
