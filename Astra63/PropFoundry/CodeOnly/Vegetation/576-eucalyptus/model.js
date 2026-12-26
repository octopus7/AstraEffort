import * as THREE from 'three';

// 유칼립투스 • river red gum. The origin is at the centre of the root flare.
export const view=[.614,.245,1];

export function createProp() {
  const tree=new THREE.Group();
  tree.name='유칼립투스';
  const {PI,sin,cos,min,max,pow}=Math, tau=2*PI;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=hex=>new THREE.Color(hex);
  const Y=V(0,1,0), radial=a=>V(sin(a),0,cos(a));
  let seed=162091;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  function batch(name,roughness,both=false,map=null) {
    const pos=[],colors=[],uv=[],wind=[],indexes=[],seams=[];
    function vertex(v,c,w,u,t) {
      const id=pos.length/3;
      pos.push(...v);colors.push(c.r,c.g,c.b);
      uv.push(u,t);wind.push(Math.max(0,Math.min(1,w)));
      return id;
    }
    function quad(a,b,c,d){indexes.push(a,b,c,a,c,d);}
    function emit() {
      const g=new THREE.BufferGeometry();
      for(const [name,array,n] of [['position',pos,3],['color',colors,3],['uv',uv,2],['windWeight',wind,1]])
        g.setAttribute(name,new THREE.Float32BufferAttribute(array,n));
      g.setIndex(indexes);g.computeVertexNormals();
      const norm=g.attributes.normal;
      for(const [a,b] of seams) {
        const q=V().fromBufferAttribute(norm,a).add(V().fromBufferAttribute(norm,b)).normalize();
        norm.setXYZ(a,...q);norm.setXYZ(b,...q);
      }
      const mat=new THREE.MeshStandardMaterial({name,map,roughness,vertexColors:true,
        side:both?THREE.DoubleSide:THREE.FrontSide});
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=name;tree.add(mesh);
    }
    return {vertex,quad,indexes,seams,emit};
  }
  // Broad flakes of old bark peel off vertically to expose cool ivory sapwood.
  function mottling() {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=1024;
    const g=canvas.getContext('2d');
    g.fillStyle='#ede6cf';g.fillRect(0,0,768,1024);
    function flake(x,y,w,h,tint) {
      const n=15, left=[],right=[];
      const sway=range(-.32,.32), angle=rand()*tau;
      for(let i=0;i<=n;i++) {
        const f=i/n, d=w*pow(sin(PI*f),.576);
        const u=w*(sin(4*f+angle)*.303+sway*f+.17*cos(7.3*f))+x;
        const v=y+h*f;
        left.push([u-range(.26,.69)*d,v+range(-.019,.019)*h]);
        right.push([u+range(.22,.67)*d,v+range(-.02,.02)*h]);
      }
      const loop=left.concat(right.reverse());
      for(const ox of [0,x<w?768:-768])for(const oy of [0,-1024]){
        if(ox<0&&x+w<768||oy<0&&y+h*1.02<1024)continue;
        g.beginPath();
        for(const [u,v] of loop)g.lineTo(u+ox,v+oy);
        g.closePath();g.fillStyle=tint;g.fill();
      }
    }
    const shades=['#b4a790','#c2c3aa','#a2a692','#c09474','#938675','#b69d7e','#e1d1b6'];
    for(let i=0;i<64;i++){
      const x=rand()*768,y=rand()*1024,w=range(18,99),h=range(66,387);
      flake(x,y,w,h,shades[Math.floor(rand()*shades.length)]);
      if(i%3===0)flake(x+w*.036,y+h*.074,w*.58,h*.835,'rgba(245,234,208,.56)');
      if(i%2===0)flake(x-w*.162,y+h*.11,w*.092,h*.699,'rgba(84,51,37,.42)');
    }
    for(let i=0;i<165;i++)
      flake(rand()*768,rand()*1024,range(2,13),range(16,125),
        i%3===0?'rgba(126,86,58,.22)':'rgba(252,242,219,.38)');
    const texture=new THREE.CanvasTexture(canvas);
    texture.name='Shedding gum bark • cream, olive and russet';
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;
    return texture;
  }
  const timber=batch('Eucalyptus • mottled bark',.83,false,mottling());
  const twigs=batch('Eucalyptus • red petioles and twigs',.764);
  const leaf=batch('Eucalyptus • glaucous sickle leaves',.682,true);
  const peel=batch('Eucalyptus • curled bark ribbons',.91,true);

  // Parallel transport keeps the grain continuous through the elbows.
  function sweep(batch,path,radii,weights,sides,dens,col,foot=false) {
    const count=(path.length-1)*dens,curve=new THREE.CatmullRomCurve3(path);
    let axis=V(1,.071,-.095).normalize(),advance=rand(),u=rand(),start,end;
    const span=sides>=8?1:Math.max(.13,radii[0]*4.91);
    const angles=Array.from({length:sides},(_,i)=>i*tau/sides+range(-.085,.085));
    for(let j=0;j<=count;j++) {
      const t=j/count,k=Math.min(path.length-2,Math.floor(j/dens)),f=j/dens-k;
      const p=curve.getPoint(t),tan=curve.getTangent(t);
      if(foot&&j===0)tan.copy(Y);
      const cross=V().crossVectors(tan,axis).normalize();
      axis.crossVectors(cross,tan).normalize();
      const r=radii[k]*(1-f)+radii[k+1]*f,weight=weights[k]*(1-f)+weights[k+1]*f;
      if(j)advance+=p.distanceTo(curve.getPoint((j-1)/count))*.398;
      let first;
      for(let i=0;i<=sides;i++) {
        const a=angles[i%sides]+.21*t;
        const normal=axis.clone().multiplyScalar(cos(a)).addScaledVector(cross,sin(a));
        let radius=r*(.989+.038*cos(3*a+5*t)+.024*sin(5*a-t));
        if(foot&&p.y<.68)radius+=.269*(1-p.y/.68)**2*pow(.5+.5*cos(5*a+.223),1.58);
        const v=p.clone().addScaledVector(normal,radius);
        if(foot&&v.y<0)v.y=0;
        const tint=col(p,normal,t).multiplyScalar(.955+.066*sin(2*a+t*4));
        const id=batch.vertex(v,tint,weight,u+i*span/sides,advance);
        if(!i)first=id;
        if(j&&i)batch.quad(id-sides-2,id-sides-1,id,id-1);
        if(i===sides)batch.seams.push([first,id]);
      }
      if(!j)start=first;
      if(j===count)end=first;
    }
    for(let i=1;i<sides-1;i++) {
      if(foot||sides>5)batch.indexes.push(start,start+i+1,start+i);
      batch.indexes.push(end,end+i,end+i+1);
    }
    return curve;
  }
  function bark(p,n,t) {
    const tint=C(0xd9deda).lerp(C(0xfff1dc),.465+.382*n.y);
    if(p.y<1.669)tint.lerp(C(0x866055),.907*(1-p.y/1.669)**1.68);
    return tint.multiplyScalar(.948+.183*n.y+.074*sin(p.y*4.7+t*7)+.033*sin(p.x*7));
  }
  // Rows contain the centre of the stem, its radius, and flexibility inherited
  // by every child starting here. The primary trunk has a broad, fluted foot.
  function limb(rows,sides=7,density=2,foot=false) {
    sweep(timber,rows.map(row=>V(...row)),rows.map(r=>r[3]),rows.map(r=>r[4]),sides,density,bark,foot);
    return rows;
  }
  const join=(r,radius)=>[r[0],r[1],r[2],radius,r[4]];
  const trunk=limb([
    [0,0,0,.392,0],[-.02,.21,.006,.359,0],[-.094,.601,.051,.322,.002],
    [-.186,1.107,.043,.297,.004],[-.167,1.598,-.024,.275,.007],
    [-.052,2.007,-.003,.27,.011],[.114,2.39,.062,.29,.016],
    [.395,2.797,.108,.216,.022],[.66,3.172,.024,.206,.03],
    [.679,3.516,-.064,.169,.04],[.48,3.917,-.137,.146,.051],
    [.192,4.321,-.206,.136,.066],[.259,4.913,-.178,.134,.086],
    [.671,5.324,-.204,.095,.11],[.805,5.866,-.048,.077,.147],
    [1.094,6.209,.025,.061,.191],[1.066,6.661,.038,.042,.236],
    [1.436,7.011,-.001,.017,.314]
  ],15,2,true);
  const left=limb([join(trunk[6],.221),[-.199,2.757,.097,.191,.03],[-.525,2.94,.178,.17,.04],
    [-.977,3.014,.248,.148,.056],[-1.477,3.361,.244,.134,.076],
    [-1.686,3.842,.348,.114,.106],[-2.018,4.119,.563,.086,.146],
    [-2.669,4.173,.641,.058,.201],[-3.062,4.691,.824,.022,.287]],9);
  const lowL=limb([join(left[4],.092),[-1.899,3.249,-.09,.075,.117],
    [-2.212,3.301,-.465,.066,.146],[-2.684,3.321,-1.011,.049,.196],
    [-3.078,3.749,-1.125,.021,.27]]);
  const midL=limb([join(left[5],.096),[-1.617,4.308,.201,.083,.135],
    [-1.351,4.791,.017,.071,.177],[-1.638,5.275,-.139,.053,.213],
    [-2.053,5.522,-.438,.016,.284]]);
  const nearL=limb([join(left[3],.083),[-1.013,3.562,.932,.072,.094],
    [-1.418,3.9,1.394,.054,.169],[-1.683,4.197,1.901,.017,.248]]);
  const right=limb([join(trunk[8],.165),[1.139,3.35,.095,.137,.055],
    [1.69,3.366,.183,.11,.08],[2.067,3.638,.269,.097,.112],
    [2.264,4.139,.364,.09,.156],[2.754,4.428,.284,.068,.195],
    [3.211,4.441,.08,.047,.238],[3.498,4.766,.136,.019,.295]],9);
  const lowR=limb([join(right[2],.086),[1.869,3.158,.72,.066,.118],
    [2.43,3.083,1.071,.052,.171],[2.823,3.313,1.149,.038,.219],
    [3.134,3.546,1.177,.018,.287]]);
  const midR=limb([join(right[4],.078),[2.013,4.566,.467,.073,.184],
    [2.062,4.978,.361,.055,.224],[2.352,5.192,.29,.045,.259],
    [2.635,5.716,.269,.014,.31]]);
  const backR=limb([join(right[3],.069),[2.062,4.019,-.427,.055,.149],
    [2.009,4.493,-1.03,.038,.218],[2.345,4.842,-1.554,.017,.279]]);
  const rear=limb([join(trunk[11],.108),[.13,4.421,-.837,.082,.097],
    [-.491,4.572,-1.52,.062,.15],[-.896,5.325,-2.154,.023,.263]]);
  const highL=limb([join(trunk[12],.109),[-.172,5.137,.079,.094,.121],
    [-.517,5.516,.412,.079,.149],[-.746,6.232,.623,.072,.198],
    [-1.288,6.531,.777,.048,.244],[-1.633,6.841,.646,.019,.301]]);
  const highR=limb([join(trunk[14],.065),[1.334,5.978,-.817,.052,.194],
    [1.789,6.241,-1.21,.045,.243],[2.036,6.778,-.885,.018,.304]]);
  const near=limb([join(trunk[10],.091),[.519,4.131,.537,.078,.095],
    [.879,4.234,1.151,.061,.143],[1.319,4.513,1.634,.048,.2],
    [1.489,4.977,1.846,.021,.252]]);

  // A few strips still hang from the bole. The fixing follows the trunk,
  // while the dry ends lift out and curl back on themselves.
  function ribbon(pts,width,angle,weight) {
    const path=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    for(let i=0;i<=10;i++){
      const t=i/10,p=path.getPoint(t);
      const w=width*(.32+.678*pow(sin(PI*t),.6))*(1-t*.45);
      const side=radial(angle+1.78*t);
      for(let j=-1;j<=1;j++){
        const q=p.clone().addScaledVector(side,w*j);
        if(!j)q.addScaledVector(radial(angle-PI/2+t),w*.31);
        const shade=C(j===1?0xe0af79:j===0?0xb37b4e:0x865535).lerp(C(0xe8c98d),.39*t);
        const k=peel.vertex(q,shade,weight+t*t*.329,.5+j*.5,t);
        if(i&&j!==-1)peel.quad(k-4,k-3,k,k-1);
      }
    }
  }
  ribbon([[.275,2.525,.187],[.309,2.334,.279],[.371,2.093,.369],
    [.465,1.761,.344],[.412,1.667,.286],[.361,1.714,.286]],.044,1.62,.015);
  ribbon([[-.383,1.59,.054],[-.481,1.376,.128],[-.539,1.199,.151],
    [-.535,.985,.175],[-.604,.774,.169],[-.577,.709,.077]],.058,.827,.007);
  ribbon([[-.834,2.995,.311],[-.971,2.921,.39],[-1.009,2.67,.433],
    [-.953,2.451,.407],[-.875,2.412,.453]],.029,1.40,.055);
  ribbon([[1.904,3.48,.273],[1.885,3.396,.374],[1.791,3.191,.412],
    [1.799,3.084,.41],[1.735,3.003,.471]],.026,1.91,.097);
  function knot(base,dir,r,w) {
    const normal=dir.normalize();
    const side=normal.clone().cross(Y).normalize();
    const vertical=side.clone().cross(normal).normalize();
    const rows=[[1,0,0x694f3c],[.91,.48,0x9a694b],[.729,.61,0xd8b182],
      [.573,.61,0x9c6644],[.416,.491,0x69402b],[.012,.467,0x523729]];
    for(const [j,[f,d,h]] of rows.entries()) {
      for(let i=0;i<9;i++) {
        const a=tau*i/9;
        const p=base.clone().addScaledVector(side,r*f*cos(a))
          .addScaledVector(vertical,r*f*sin(a)*1.222).addScaledVector(normal,r*d);
        const k=peel.vertex(p,C(h),w,i/9,j/5),n=i===8?k-8:k+1;
        if(j)peel.quad(k-9,n-9,n,k);
      }
    }
  }
  knot(V(-.041,1.39,.214),V(.451,.069,.91),.124,.006);
  knot(V(.7,3.528,.061),V(.31,.158,.911),.073,.04);

  // Crescent-shaped adult foliage. The midrib is raised between two curving
  // halves, each tip rotating away independently under its own weight.
  function blade(root,heading,wind,shade,fresh,length,width,crest) {
    const ahead=radial(heading),lateral=radial(heading+PI/2);
    const droop=range(.594,.947)-crest*.257;
    const rise=range(-.309,.315)+crest*.332;
    const spread=range(.686,1.181);
    const kink=range(-.317,.339), twist=range(-1.067,1.001);
    const hue=shade.clone().multiplyScalar(range(.76,1.141));
    const tint=fresh.clone().multiplyScalar(range(.738,1.2));
    const tipWind=Math.min(1,range(.749,1.023));
    function point(t,v,span,light,mid=false) {
      const center=root.clone().addScaledVector(ahead,length*t*(spread-.322*t))
        .addScaledVector(Y,length*t*(rise-droop*t))
        .addScaledVector(lateral,length*kink*t*t);
      const tangent=ahead.clone().multiplyScalar(spread-.644*t)
        .addScaledVector(Y,rise-2*droop*t).addScaledVector(lateral,2*kink*t).normalize();
      const axis=lateral.clone().applyAxisAngle(tangent,twist*(1.6*t+.18));
      const normal=V().crossVectors(tangent,axis).normalize();
      const q=center.addScaledVector(axis,v*span*width);
      if(mid)q.addScaledVector(normal,width*.294);
      const c=hue.clone().lerp(tint,.027+.798*t*t).multiplyScalar(light);
      return leaf.vertex(q,c,wind+(tipWind-wind)*t,.5+.5*v,t);
    }
    const a=point(0,0,0,.717),b=point(.237,-1,.827,.924),c=point(.207,1,.767,1.04);
    const d=point(.483,-1,1,.874),e=point(.463,0,0,1.25,true),f=point(.469,1,.944,1.085);
    const g=point(.741,-1,.605,.906),h=point(.724,1,.663,1.032),i=point(1,0,0,1.09);
    leaf.indexes.push(a,b,c,b,d,e,b,e,c,c,e,f,d,g,e,e,g,h,e,h,f,g,i,h);
  }
  const foliage=[
    [0x175141,0x5a9973],[0x246453,0x7bb188],[0x316d57,0x94b36f],
    [0x407553,0xbac66f],[0x427a68,0xa9c5a1],[0x387968,0x91b986]
  ];
  function spray(node,heading,count=4,size=1,lift=.346) {
    const hub=V(...node);
    for(let j=0;j<count;j++){
      const f=(j+.5)/count;
      const a=heading+(f-.5)*3.56+range(-.294,.253);
      const reach=range(.584,1.01)*size;
      const height=range(-.254,.32)+lift-.202*Math.abs(2*f-1);
      const direction=radial(a);
      const p1=hub.clone().addScaledVector(radial(a+.372),reach*.35).addScaledVector(Y,height*.45+.064);
      const p2=hub.clone().addScaledVector(direction,reach*.742).addScaledVector(Y,height*.886+.068);
      const p3=hub.clone().addScaledVector(direction,reach).addScaledVector(Y,height);
      const inherited=node[4],endWeight=range(.397,.615);
      const weights=[inherited,inherited+(endWeight-inherited)*.257,inherited+(endWeight-inherited)*.622,endWeight];
      const path=sweep(twigs,[hub,p1,p2,p3],[.017,.0115,.0075,.0024],weights,3,1,
        (p,n,t)=>C(0x796046).lerp(C(0xc77b42),t));
      const idx=Math.floor(rand()*foliage.length);
      const [shade,fresh]=foliage[idx].map(C);
      if(node[1]>5.95) {shade.lerp(C(0x699446),.292);fresh.lerp(C(0xd1da70),.313);}
      if(node[1]<4.2) {shade.lerp(C(0x104843),.311);fresh.lerp(C(0x4c9d7d),.315);}
      const n=10;
      for(let i=0;i<n;i++) {
        const t=(i+.656+rand()*.261)/n;
        const k=Math.min(2,Math.floor(t*3)),mix=t*3-k;
        const wind=weights[k]*(1-mix)+weights[k+1]*mix;
        const angle=a+(i%2?1:-1)*range(.659,1.612)*(1-.593*t*t);
        const length=range(.487,.716)*size*(.96+.108*sin(t*PI)-.147*t);
        const width=range(.061,.097)*size;
        const root=path.points[k].clone().lerp(path.points[k+1],mix);
        blade(root,angle,wind,shade,fresh,length,width,height+.394*t);
      }
    }
    // Smaller, more upright, pale young leaf pairs emerge from each growth tip.
    const tip=hub.clone().addScaledVector(radial(heading+.34),range(.18,.47)).addScaledVector(Y,range(.387,.713));
    const middle=hub.clone().lerp(tip,.53).addScaledVector(radial(heading-.72),.083);
    const w=node[4];
    sweep(twigs,[hub,middle,tip],[.0135,.007,.002],[w,w+.109,w+.235],3,1,
      (p,n,t)=>C(0x8d5e36).lerp(C(0xde9f52),t));
    for(let j=0;j<3;j++){
      const t=(j+1)/3,p=t<.5?hub.clone().lerp(middle,2*t):middle.clone().lerp(tip,2*t-1);
      for(const s of [-1,1]) {
        const angle=heading+.469+j*1.427+s*PI*.5,dir=radial(angle),across=radial(angle+PI*.5);
        const l=range(.221,.39),r=range(.084,.138);
        const base=C(0x39725c),top=C(node[1]>5.1?0xb0c968:0x8eb791);
        const a=leaf.vertex(p,base,w+.228*t,.5,0);
        const m=p.clone().addScaledVector(dir,l*.585).addScaledVector(Y,l*.581);
        leaf.vertex(m.clone().addScaledVector(across,-r),base.clone().lerp(top,.291),.65,0,.53);
        leaf.vertex(m.clone().addScaledVector(Y,r*.324),base.clone().lerp(top,.595),.677,.5,.61);
        leaf.vertex(m.clone().addScaledVector(across,r),base.clone().lerp(top,.414),.637,1,.53);
        leaf.vertex(p.clone().addScaledVector(dir,l).addScaledVector(Y,l*range(.119,.652)),top,.913,.5,1);
        leaf.indexes.push(a,a+1,a+2,a,a+2,a+3,a+1,a+4,a+2,a+2,a+4,a+3);
      }
    }
  }
  // Sparse spaces between boughs are characteristic of a gum crown.
  function fork(row,dx,dy,dz,angle,n=3) {
    const [x,y,z,r,w]=row;
    const terminal=limb([join(row,min(.047,r*.71)),[x+dx*.475,y+dy*.539+.071,z+dz*.52,.026,w+.03],
      [x+dx,y+dy,z+dz,.012,w+.09]],5,1);
    spray(terminal.at(-1),angle,n,.924,.271);
  }
  spray(left.at(-1),-1.67,5);
  fork(left[7],-.457,-.164,.63,-1.06);
  spray(lowL.at(-1),-1.971,4);
  fork(lowL[2],-.617,.088,.386,-.91);
  spray(midL.at(-1),-2.214,5);
  fork(midL[2],-.622,.088,.415,-1.11,4);
  spray(nearL.at(-1),-.637,4);
  fork(nearL[1],.105,.452,.878,.145);
  spray(right.at(-1),1.549,5);
  fork(right[5],.456,-.324,.324,1.445);
  spray(lowR.at(-1),1.263,4);
  fork(lowR[2],-.076,.055,.418,.454);
  spray(midR.at(-1),1.448,5);
  fork(midR[2],.568,.032,.633,.954,4);
  spray(backR.at(-1),2.239,5);
  fork(backR[2],-.228,.105,-.474,2.971);
  spray(rear.at(-1),-2.56,5);
  fork(rear[2],-.623,-.096,-.095,-1.962);
  spray(highL.at(-1),-1.686,5);
  fork(highL[4],-.54,-.055,.617,-.868,4);
  fork(highL[3],.21,.503,.691,.22,4);
  spray(highR.at(-1),2.144,5);
  spray(near.at(-1),.84,4);
  fork(near[2],-.829,.481,.747,-.26,4);
  spray(trunk.at(-1),1.25,5);
  fork(trunk[16],-.529,.484,.157,-.75,5);
  timber.emit();twigs.emit();leaf.emit();peel.emit();
  return tree;
}
