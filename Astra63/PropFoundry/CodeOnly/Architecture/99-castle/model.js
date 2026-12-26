import * as THREE from 'three';

// 성벽 끝단. Run the next wall into X = -2. The dressed, stopped end faces +X.
// Nominal 4 × 1 m footprint, centered on XZ. Eight 0.5 m courses to the Y=4 walk.
export const view = [.78, .43, 1];

export function createProp(){
  const group = new THREE.Group();
  group.name = '성벽 끝단';
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = hex => new THREE.Color(hex);
  let seed = 9929;
  const rand = () => (seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const range = (a,b) => a+(b-a)*rand();
  const palette = [0xa19b8c,0x928e82,0xa6a092,0x999486,0xa39c8b,0xaaa594,0x948f84,0x9c998c];
  const limestone = new THREE.MeshStandardMaterial({roughness:.87,vertexColors:true});
  limestone.name = 'Hewn warm limestone, lime wash and weathering';
  const pointing = new THREE.MeshStandardMaterial({color:0x504a41,roughness:.96});
  pointing.name = 'Recessed sand mortar';
  const holder = new THREE.Mesh(new THREE.BoxGeometry(3.904,3.916,.79),pointing);
  holder.position.set(-.02,1.974,0);
  group.add(holder);

  // Project overlapping, pale sediment lines and little flake scars on the stone.
  // Feather the margins so a repeat has no abrupt dark bands.
  const side = 384;
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = side;
  const pen = sheet.getContext('2d');
  pen.fillStyle = '#fffcf8'; pen.fillRect(0,0,side,side);
  for(let i=0; i<535; ++i){
    const x = range(2,side-2), y = range(2,side-2);
    const a = (i<120 ? range(8,43) : range(.6,5))*Math.min(1,x/38,(side-x)/38);
    const b = Math.min(a*range(.12,.72),y*.7,(side-y)*.7);
    const tint = ['#614d37','#605c55','#8b805f','#667356'][i%4];
    pen.globalAlpha = i<120?range(.018,.052):range(.03,.115);
    pen.fillStyle = tint;
    pen.beginPath();
    for(let j=0; j<10; ++j){
      const t = j*Math.PI/5, r=range(.55,1);
      pen.lineTo(x+Math.cos(t)*a*r,y+Math.sin(t)*b*r+Math.cos(t)*a*.09);
    }
    pen.closePath(); pen.fill();
    if(i%3===1){
      pen.globalAlpha*=.52; pen.fillStyle='#65513c';
      pen.fillRect(x-a*.35,y+b*.78,a*.82,Math.min(1,b*.24));
    }
  }
  const texture = new THREE.CanvasTexture(sheet);
  texture.name='Limestone grain';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  limestone.map = texture;

  const positions=[], normals=[], colors=[], uvs=[];
  function tri(a,b,c,grain){
    const n = b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
    for(const v of [a,b,c]){
      positions.push(v.p.x,v.p.y,v.p.z);
      const sn = n.clone().lerp(v.n,.29).normalize();
      normals.push(sn.x,sn.y,sn.z);
      colors.push(v.c.r,v.c.g,v.c.b);
      uvs.push((v.p.x+.72*v.p.z)*.64+grain,(v.p.y-.47*v.p.z)*.81+grain*.4);
    }
  }

  // Trace a chamfered plan at different heights. Each course has its own
  // arris cuts. A displaced bevel vertex makes an actual chip in the edge.
  function ashlar(xL,xR,y,h,depth,kind='field',stop=false){
    const l=xL===-2 ? xL : xL+.007, r=stop ? xR:xR-.007;
    const grain=rand(),midx=(l+r)*.5;
    const dressed = kind==='quoin' || stop;
    const base = kind==='foot', lip=kind==='string', deck=kind==='cap';
    const rX=(r-l)*.5, rZ=depth*.5;
    const edgeL = xL===-2 ? .009 : range(.026,.047);
    const edgeR = stop ? (lip?.094:deck?.108:base?.112:range(.088,.112)) : range(.027,.053);
    const bevel=lip?.013:deck?.026:dressed?.032:range(.02,.033);
    const gap = .006;
    const color = C(palette[Math.floor(rand()*palette.length)]);
    color.multiplyScalar(.86+.21*grain);
    if(dressed) color.lerp(C(0xbab09b),.43);
    if(deck) color.lerp(C(0xbcb5a3),.47);
    if(base) color.lerp(C(0x8b8274),.41);
    const bottom = y===0 ? 0:gap;
    const top = deck ? h:h-gap;
    const flat = [bottom, bottom+bevel*.28, bottom+bevel, h*.45,
      top-bevel, top-bevel*.25, top];
    const inward = [bevel,bevel*.36,0,0,0,bevel*.32,bevel];
    const course = lip ? [.043,.035,.025,.01,0,0,0]
      :base ? [0,0,0,0,.007,.024,.036]
      :deck ? [.018,.012,.004,0,0,0,0]
      :[0,0,0,0,0,0,0];
    const slope=range(-.006,.006);
    const path = [
      [-1,1,1,0,edgeL], [1,1,-1,0,edgeR], [1,1,0,-1,edgeR], [1,-1,0,1,edgeR],
      [1,-1,-1,0,edgeR], [-1,-1,1,0,edgeL], [-1,-1,0,1,edgeL], [-1,1,0,-1,edgeL]
    ];
    const rings = flat.map(()=>[]);
    const width= rX*2;
    for(let j=0;j<8;j++){
      const A=path[j], B=path[(j+1)%8];
      const splits = j%2 ? [0]:[0,.26,.52,.78];
      const damaged= !lip && j%2===0 && rand()<.27 && width>.4;
      const cut = range(.31,.69);
      if(damaged) splits.splice(1,3,cut-.105,cut-.028,cut+.04,cut+.115);
      const nearTop = rand()<.55;
      for(const u of splits){
        const chip=damaged&&Math.abs(u-cut)<.08?range(.018,.057):0;
        const weather = range(.96,1.045);
        const darkening = rand();
        const bSide = range(-.006,.007), tSide = range(-.007,.008);
        const face = (p,q)=>p*(1-u)+q*u;
        for(let i=0;i<flat.length;i++){
          const bite = chip*((nearTop?6-i:i)<3 ? 1 : 0);
          const skew = i===0||i===6 ? 0 : i===3 ? range(-.016,.016) : i<3 ? bSide : tSide;
          const v = flat[i]+skew+(i===2 ? bite : i===4 ? -bite : 0);
          const dy = (i===0&&y===0 || deck&&i===6)?0:slope*(face(A[0],B[0])*.48);
          const d = inward[i]+course[i]+(i===0||i===6?bite:i===1||i===5?bite*.6:0);
          const corner = (P,k) => {
            const main = k===0 ? rX:rZ;
            const trim = Math.max(.005,P[4]-.38*d);
            const inset = k===0 && P[0]<0 && xL===-2 ? inward[i]*.4 : d;
            return P[k]*(main-inset)+P[2+k]*trim;
          };
          const x=face(corner(A,0),corner(B,0)), z=face(corner(A,1),corner(B,1));
          const p=V(midx+x,y+Math.min(top,Math.max(bottom,v+dy)),z);
          const n=V(Math.sign(x)*Math.pow(Math.abs(x/rX),8),
            [-2,-.64,-.13,0,.11,.65,2][i], Math.sign(z)*Math.pow(Math.abs(z/rZ),8)).normalize();
          const shade = [.65,.80,.915,.998,1.027,1.136,1.068][i];
          const c=color.clone().multiplyScalar(shade*weather*(bite>0?.92:1));
          const damp=Math.min(1,Math.max(0,1-p.y/.88));
          c.lerp(C(0x585641),damp*(.32+.63*darkening));
          if((i<3||i===4) && darkening>.8) c.lerp(C(0x756c53),.1);
          rings[i].push({p,n,c});
        }
      }
    }
    const len=rings[0].length;
    for(let j=0;j<len;j++){
      const k=(j+1)%len;
      for(let i=1;i<rings.length;i++){
        const a=rings[i-1],b=rings[i];
        tri(a[j],a[k],b[k],grain); tri(a[j],b[k],b[j],grain);
      }
      for(const i of [0,6]){
        const cp={p:V(midx,y+flat[i],0),n:V(0,i===0?-1:1,0),c:color};
        const r=rings[i];
        if(i===0) tri(cp,r[k],r[j],grain); else tri(cp,r[j],r[k],grain);
      }
    }
  }
  for(let row=0;row<7;row++){
    const y=row*.5;
    const end=[.86,1.19,.96,1.18,.98,1.17,.93][row];
    const plan = row%2 ? [-2,-1.46,-.42,.56,end] : [-2,-1.01,-.06,end];
    for(let j=1;j<plan.length;j++){
      ashlar(plan[j-1],plan[j],y,.5,row===0 ? .978:range(.875,.91),row===0?'foot':'field');
    }
    ashlar(end,2,y,.5,row===0?1:row%2?.986:.975,row===0?'foot':'quoin',true);
  }
  for(const [y,h,d,kind,plan] of [
    [3.5,.139,.964,'string',[-2,-.68,.62,1.18,2]],
    [3.639,.361,1,'cap',[-2,-1.09,-.146,.856,2]]
  ]){
    for(let j=1;j<plan.length;j++) ashlar(plan[j-1],plan[j],y,h,d,kind,j===plan.length-1);
  }
  const stone = new THREE.BufferGeometry();
  for(const [key,values,n] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uvs,2]]){
    stone.setAttribute(key,new THREE.Float32BufferAttribute(values,n));
  }
  const face=new THREE.Mesh(stone,limestone);
  face.name = 'Alternating sunk coursing, returned quoins and coping';
  group.add(face);
  // Repairs to the terminal stones. Two narrow, double-dovetail iron keys
  // tie the end slab back across the joint, flush with the walk.
  const keyMat = new THREE.MeshStandardMaterial({color:0x594d40,roughness:.67,metalness:.58});
  keyMat.name = 'Oxidised iron cramps';
  const outline = new THREE.Shape();
  const corners = [[-.147,-.051],[-.105,-.051],[-.08,-.024],[.08,-.024],[.105,-.051],[.147,-.051],
    [.147,.051],[.105,.051],[.08,.024],[-.08,.024],[-.105,.051],[-.147,.051]];
  corners.forEach(([x,y],i)=>i?outline.lineTo(x,y):outline.moveTo(x,y));
  outline.closePath();
  const keyGeo = new THREE.ExtrudeGeometry(outline,{depth:.053,bevelSize:.004,bevelThickness:.004,bevelSegments:1});
  for(const z of [-.258,.258]){
    const key = new THREE.Mesh(keyGeo,keyMat);
    key.rotation.x = -Math.PI*.5;
    key.position.set(.856,3.943035,z);
    group.add(key);
  }
  return group;
}
