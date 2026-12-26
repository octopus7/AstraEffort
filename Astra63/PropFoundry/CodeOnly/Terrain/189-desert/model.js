import * as THREE from 'three';

// 붉은 사암 기둥. The shared bedding plane dips towards the east. Its height
// stays continuous across the broken projecting buttresses of the column.
export const view = [.19, .29, 1];
const TAU = 2 * Math.PI;
const V = (x,y,z) => new THREE.Vector3(x,y,z);
function stream(seed) {
  return () => {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function crossBedding() {
  const random = stream(10256);
  const canvas = document.createElement('canvas');
  const w=1536, h=1024;
  canvas.width=w; canvas.height=h;
  const g=canvas.getContext('2d');
  const base=g.createLinearGradient(0,h,0,0);
  const strata = [[0,'#783d38'],[.06,'#ae5133'],[.16,'#d67947'],[.23,'#b55031'],
    [.27,'#9c4231'],[.312,'#d66c39'],[.43,'#bf5337'],[.485,'#c96543'],
    [.53,'#ea8e4e'],[.549,'#f39952'],[.57,'#da7043'],[.641,'#ca5a36'],
    [.76,'#a64735'],[.809,'#be5a38'],[.842,'#a74a31'],[.898,'#d96d35'],
    [.964,'#e8894d'],[1,'#ffbf72']];
  for (const [k,c] of strata) base.addColorStop(k,c);
  g.fillStyle=base;
  g.fillRect(0,0,w,h);
  // Fine cross-sets diverge and fade into the next distant stratum.
  function stroke(yy,span,amp,col,a,phase) {
    const points=[];
    for(let j=0;j<=96;j++){
      const t=j*TAU/96;
      const wave = amp*(.60*Math.sin(2*t+phase)+.28*Math.sin(5*t-phase)+.12*Math.sin(13*t+2*phase));
      const y=yy+wave;
      const v=.61+.32*Math.sin(t*3+phase*3)+.23*Math.sin(7*t+phase);
      points.push([j*w/96,y,y+span*v]);
    }
    g.beginPath();
    for (const [x,y] of points) g.lineTo(x,y);
    for (const [x,,y] of points.reverse()) g.lineTo(x,y);
    g.fillStyle=col; g.globalAlpha=a; g.fill();
  }
  for (let j=0;j<29;j++){
    const y=random()*h, phase=random()*TAU, wave=3+random()*13;
    const col=j%3 ? '#ffc66f' : '#782930';
    stroke(y,12+random()*23,wave,col,.09+random()*.075,phase);
    for (let k=0;k<4;k++) {
      stroke(y+8*k,1+3*random(),wave+k*2,col,.08+.12*random(),phase+k*.08);
    }
  }
  for (const [y,t] of [[.118,6],[.205,9],[.3,4],[.361,3],[.471,8],[.503,3],[.54,19],[.592,4],[.729,7],[.816,4],[.925,6]]) {
    const ph=random()*TAU;
    stroke(h*(1-y),t*1.6,6,'#882f28',.32,ph);
    stroke(h*(1-y),t,6,'#ffd188',.61,ph);
    stroke(h*(1-y)-t*.7,t*.29,6,'#fff2ad',.32,ph);
  }
  // Broad mineral washes trickle from the exposed ledges.
  for (let j=0;j<63;j++){
    const x=35+random()*(w-70), y=[55,138,189,470,621,752][j%6];
    const width=6+random()*36, drop=57+random()*365;
    const paint=g.createLinearGradient(x,y,x,y+drop);
    paint.addColorStop(0,'#6c2530'); paint.addColorStop(1,'#852e2700');
    g.globalAlpha=.04+.12*random(); g.fillStyle=paint;
    g.beginPath(); g.moveTo(x-width,y);
    g.quadraticCurveTo(x-width*.23,y+drop*.1,x-3,y+drop);
    g.lineTo(x+9,y+drop*.7); g.lineTo(x+width*.5,y+drop*.14);
    g.lineTo(x+width,y+6); g.fill();
  }
  for(let i=0;i<160;i++){
    const x=random()*w, y=random()*h;
    for(let j=0;j<5;j++){
      const dx=x+random()*65, dy=y+random()*14;
      const d=random()**2*14+1;
      g.globalAlpha=.10+random()*.12;
      g.fillStyle=j%3 ? '#ffd577' : '#6d2528';
      g.beginPath(); g.moveTo(dx,dy);g.lineTo(dx+d*.83,dy-1-random()*2);
      g.lineTo(dx+d,dy+.6);g.lineTo(dx+2,dy+1.7);g.fill();
    }
  }
  // A few dark incisions with a small reflected edge of sandstone.
  for(const [x,y,l] of [[.16,.983,.101],[.318,.977,.093],[.634,.966,.112],[.852,.976,.077],
      [.093,.55,.082],[.383,.51,.112],[.702,.55,.125],[.20,.319,.073],[.87,.35,.094]]) {
    const path = [[0,0],[.20,.06],[.24,.29],[.48,.46],[.35,.46],[.30,.77],[.12,1]];
    for(const [offset,c,a] of [[3,'#ffbf71',.56],[0,'#65212c',.64]]) {
      g.beginPath();
      for(const [u,v] of path) g.lineTo(w*x+u*h*l*.46+offset,h*(1-y+l*v));
      for(let i=path.length-2;i>=0;i--){
        const [u,v]=path[i]; g.lineTo(w*x+u*h*l*.46-4*(1-v)+offset,h*(1-y+l*v));
      }
      g.fillStyle=c; g.globalAlpha=a; g.fill();
    }
  }
  const t=new THREE.CanvasTexture(canvas);
  t.wrapS=THREE.RepeatWrapping;
  t.name='Sandstone • ferric bands, water staining and dry fractures';
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  return t;
}

export function createProp() {
  const rock=new THREE.Group();
  rock.name='Red sandstone pillar';
  const material=new THREE.MeshStandardMaterial({
    name:'Red sandstone • wind scoured beds', color:0xe5b6b4, vertexColors:true, roughness:.9, map:crossBedding()
  });
  const topMaterial=new THREE.MeshStandardMaterial({
    name:'Red sandstone • weathered upper faces',color:0xe8bead,vertexColors:true,roughness:.91
  });
  const wall={p:[],n:[],c:[],uv:[]}, crowns={p:[],n:[],c:[],uv:[]};
  const rand=stream(65871);
  const skin=[
    [1,.02],[.978,.31],[.915,.572],[.786,.765],[.641,.821],[.471,.835],[.39,.759],
    [.345,.836],[.261,.932],[.004,.98],[-.233,.965],[-.423,.938],[-.67,.829],[-.795,.658],
    [-.801,.49],[-.893,.398],[-.971,.275],[-1,.103],[-.971,-.15],[-.868,-.414],
    [-.836,-.594],[-.685,-.76],[-.54,-.833],[-.19,-.927],[.09,-.94],[.32,-.814],
    [.54,-.861],[.723,-.756],[.856,-.592],[.875,-.431],[.952,-.327],[.987,-.182]
  ];
  // Rows carry the local height, two radii, the displaced spine and the
  // degree to which that layer is shaded by the material above.
  function mass(rows,rotation,phase,scale,topColor,offset){
    const n=skin.length, ca=Math.cos(rotation), sa=Math.sin(rotation);
    const rowCount=rows.length, rings=[];
    const rot=(x,z)=>[x*ca-z*sa,x*sa+z*ca];
    for(let j=0;j<rowCount;j++) {
      const [y,rx,rz,cx,cz,shade]=rows[j];
      const ring=[];
      for(let i=0;i<n;i++){
        const a=i*TAU/n;
        const [sx,sz]=skin[i];
        const rib = .047*Math.sin(3*a+phase+1.5*y)+.027*Math.sin(7*a+phase+.64*y)
          +.029*Math.sin(5*a+.57*y+phase)+.012*(rand()-.5);
        const [xx,zz]=rot(sx*(1+rib)*rx,sz*(1+rib)*rz);
        const x=cx+xx,z=cz+zz;
        const dip=-.115*x+.035*z+.058*Math.sin(1.94*x+2.31*z+y*.54)
          +.022*Math.sin(3*a+phase+y*.37)*scale+.012*Math.sin(7*a+y)*scale;
        const h=y+Math.min(y*1.7,1)*dip;
        const p=V(x,h,z);
        const strength = shade*(.97+.055*Math.cos(5*a+phase+y*.65)+.033*Math.sin(11*a+3*y));
        const v = (.012+.976*y/5.25)+.003*Math.cos(4*a+phase+y*3);
        ring.push({p,normal:V(0,0,0),intensity: strength*scale**.11,v});
      }
      rings.push(ring);
    }
    const next=i=>(i+1)%n;
    const previous=i=>(i+n-1)%n;
    for(let j=0;j<rowCount;j++){
      for(let i=0;i<n;i++){
        const a=rings[j][i];
        const vertical = rings[Math.min(j+1,rowCount-1)][i].p.clone().sub(rings[Math.max(0,j-1)][i].p);
        const horizontal = rings[j][next(i)].p.clone().sub(rings[j][previous(i)].p);
        a.normal.copy(vertical).cross(horizontal).normalize();
      }
    }
    const record=(data,p,no,col,u,v)=>{
      data.p.push(p.x,p.y,p.z); data.n.push(no.x,no.y,no.z); data.c.push(col.r,col.g,col.b); data.uv.push(u,v);
    };
    function face(triple,us) {
      const [a,b,c]=triple;
      const normal=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
      for(let l=0;l<3;l++){
        const q=triple[l];
        const norm=q.normal.clone().lerp(normal,.48).normalize();
        const tint=new THREE.Color(0xffffff).multiplyScalar(q.intensity);
        if(normal.y<-.2) tint.lerp(new THREE.Color(0xe8b6df).multiplyScalar(q.intensity),.31);
        record(wall,q.p,norm,tint,us[l]+offset,q.v);
      }
    }
    for(let j=0;j<rowCount-1;j++) {
      for(let i=0;i<n;i++){
        const a=rings[j][i],b=rings[j+1][i],c=rings[j+1][next(i)],d=rings[j][next(i)];
        const u=i/n, uu=(i+1)/n;
        if((i+j)%3) {face([a,b,c],[u,u,uu]);face([a,c,d],[u,uu,uu]);}
        else {face([a,b,d],[u,u,uu]);face([b,c,d],[u,uu,uu]);}
      }
    }
    for(const j of [0,rowCount-1]){
      const ring=rings[j];
      const center=ring.reduce((v,q)=>v.add(q.p),V(0,0,0)).multiplyScalar(1/n);
      center.y+=j ? .028*scale : .013*scale;
      const tint=new THREE.Color(j ? topColor : 0x833b2b);
      for(let i=0;i<n;i++){
        const [a,b]=j ? [ring[next(i)].p,ring[i].p] : [ring[i].p,ring[next(i)].p];
        const normal=a.clone().sub(center).cross(b.clone().sub(center)).normalize();
        for(const p of [a,b,center]){
          record(crowns,p,normal,tint.clone().multiplyScalar(p===center ? .92 : .97+rand()*.05),p.x,p.z);
        }
      }
    }
  }
  mass([
    [0,1.46,1.13,.01,-.08,.61],[.12,1.48,1.15,.01,-.08,.77],
    [.46,1.32,1.02,.02,-.08,.96],[.77,1.11,.95,.085,-.12,1.03],
    [.91,1.08,.95,.094,-.123,.91],[1.12,.96,.89,.126,-.17,.77],
    [1.23,.93,.86,.141,-.15,.60],[1.30,.963,.92,.142,-.136,.51],
    [1.36,1.11,1.004,.134,-.132,.79],[1.46,1.155,1.01,.121,-.123,1.06],
    [1.59,1.146,.968,.127,-.109,1.11],[1.71,1.04,.923,.151,-.073,.94],
    [2.07,1.008,.891,.159,-.069,.96],[2.38,.962,.827,.188,-.045,.99],
    [2.49,.961,.815,.199,-.048,.86],[2.56,1.014,.843,.199,-.043,1.03],
    [2.73,.997,.847,.191,-.047,1.10],[2.79,.947,.779,.203,-.04,.69],
    [2.825,.925,.753,.211,-.04,.55],[2.869,.976,.806,.213,-.04,.90],
    [2.96,1.015,.829,.209,-.047,1.045],[3.11,.997,.842,.195,-.059,1.037],
    [3.38,.946,.811,.17,-.08,.982],[3.72,.803,.713,.16,-.128,.875],
    [3.91,.755,.672,.135,-.148,.776],[4.04,.768,.68,.118,-.153,.757],
    [4.18,.849,.758,.064,-.16,.75],[4.245,.93,.815,.038,-.155,.87],
    [4.317,.946,.836,.015,-.152,1.03],[4.365,.911,.804,.009,-.143,.75],
    [4.408,.828,.721,-.012,-.139,.46],[4.457,.905,.812,-.027,-.126,.53],
    [4.53,1.049,.934,-.043,-.115,.86],[4.64,1.09,1.001,-.036,-.096,1.0],
    [4.91,1.084,.992,-.076,-.047,1.04],[5.092,1.028,.94,-.105,-.02,1.10],
    [5.187,.927,.878,-.135,-.016,1.04],[5.248,.807,.734,-.151,-.012,1.01]
  ],.056,.8,1,0xf7ad66,0);

  // Left split face and the smaller broken-away ledges at its foot.
  mass([
    [0,.819,.648,-.836,.211,.68],[.137,.841,.65,-.831,.199,.80],
    [.53,.70,.59,-.789,.184,.966],[.88,.65,.555,-.748,.158,.937],
    [1.13,.622,.518,-.746,.144,.71],[1.264,.577,.496,-.753,.13,.55],
    [1.372,.677,.516,-.734,.11,.81],[1.49,.659,.532,-.735,.109,1.04],
    [1.642,.563,.49,-.74,.09,1.1],[1.72,.499,.431,-.722,.084,.98],
    [2.044,.438,.438,-.722,.037,1.02],[2.486,.392,.385,-.747,.011,.93],
    [2.609,.419,.368,-.758,.006,.99],[2.709,.415,.375,-.759,-.01,1.03],
    [2.809,.353,.327,-.747,-.023,.616],[2.874,.373,.366,-.751,-.04,.946],
    [3.052,.343,.349,-.729,-.048,1.03],[3.182,.323,.309,-.697,-.059,1.09],
    [3.256,.244,.257,-.689,-.075,1.16]
  ],-.29,1.94,.83,0xe89655,.42);

  mass([
    [0,.78,.55,.794,.638,.69],[.12,.789,.571,.784,.653,.91],
    [.412,.629,.534,.762,.645,.943],[.603,.57,.476,.773,.618,1.07],
    [.688,.523,.417,.769,.607,.899],[.76,.483,.386,.741,.614,.86],
    [1.067,.453,.329,.718,.609,.814],[1.277,.42,.321,.661,.604,.59],
    [1.387,.484,.385,.651,.616,.85],[1.503,.461,.371,.634,.595,1.13],
    [1.587,.353,.264,.626,.58,1.21]
  ],.38,2.62,.71,0xe89852,.19);
  mass([
    [0,.66,.412,-.405,.791,.73],[.126,.682,.443,-.398,.789,.94],
    [.33,.548,.368,-.397,.811,1.03],[.552,.421,.358,-.367,.795,1.12],
    [.681,.356,.29,-.346,.745,1.15],[.733,.294,.216,-.35,.72,1.23]
  ],-.115,4.9,.52,0xe0924d,.76);
  mass([
    [0,.448,.592,.923,-.684,.64],[.077,.464,.574,.919,-.69,.86],
    [.34,.439,.555,.938,-.678,.942],[.496,.372,.448,.992,-.671,1.07],
    [.819,.313,.384,.956,-.655,1.03],[.957,.203,.303,.922,-.621,1.09]
  ],.075,4.03,.46,0xe7904e,.31);
  for(const [data,mat] of [[wall,material],[crowns,topMaterial]]){
    const geo=new THREE.BufferGeometry();
    for(const [name,buffer,size] of [['position',data.p,3],['normal',data.n,3],['color',data.c,3],['uv',data.uv,2]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(buffer,size));
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name;
    rock.add(mesh);
  }
  return rock;
}
