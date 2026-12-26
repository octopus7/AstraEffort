import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.79,.43,1];

// The taproom has two street frontages and a splayed entrance under a projecting oriel.
export function createProp(){
  const root = new THREE.Group(), V = THREE.Vector3, pi = Math.PI;
  root.name = 'The Copper Tankard • corner public house';
  const finish=(name,color,roughness=.72,metalness=0,emissive=0)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,emissive});
  const stone=finish('Weathered Bath stone',0xcea97b), pale=finish('Carved limestone',0xe4c99c),
    base=finish('Damp sandstone',0x897363), terra=finish('Unglazed chimney pots',0xb75d36),
    mortar=finish('Raked buff mortar',0x885c4a), brick=finish('Hand pressed red brick',0xffffff),
    green=finish('Bottle green shop enamel',0x19504a,.45), fir=finish('Deep green recessed wood',0x133837),
    trim=finish('Sage green mouldings',0x357464,.47), copper=finish('Verdigris copper',0x3b766e,.51,.27),
    bronze=finish('Bronze rainwater goods',0x554437,.5,.52), red=finish('Claret sign enamel',0x953e2b,.4),
    gold=finish('Buffed brass',0xe2ab47,.31,.65), oak=finish('Stained oak',0x87422a,.48),
    inset=finish('Dark oak panels',0x522a21,.59), iron=finish('Cast iron',0x263436,.62,.42),
    slate=finish('Smoked slate',0x384a59), ridge=finish('Slate ridge flashings',0x546574,.55,.13),
    shade=finish('Window reveals',0x233339), sky=finish('Soot tinted upper sash',0x456374,.28,.1),
    blue=finish('Skylight reflection',0x6c8b91,.35,.14), linen=finish('Half drawn linen',0xcfa273,.78),
    ale=finish('Amber pub glazing',0xd88b44,.28,.06,0x411906), honey=finish('Ribbed yellow transom glass',0xebab50,.3,.08,0x371b06),
    frosting=finish('Acid etched window borders',0xffdc8c,.42,.03,0x2d1005);
  brick.vertexColors = true;
  const part=(g,m,x=0,y=0,z=0,a=0)=>{
    const o = new THREE.Mesh(g,m); o.position.set(x,y,z);o.rotation.y=a;
    frame.add(o); return o;
  };
  let frame=root;
  function run(x,z,a,fn){
    const f=frame;frame=new THREE.Group();f.add(frame);frame.position.set(x,0,z);frame.rotation.y=a;fn();frame=f;
  }
  const box=(m,x,y,z,w,h,d)=>part(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function pane(m,x,y,z,w,h,d){
    const g=new THREE.BoxGeometry(w,h,d), p=g.attributes.position, colors=[];
    const warm=m===honey||m===ale;
    m.vertexColors=true;
    for(let i=0;i<p.count;i++){
      const t=p.getY(i)/h+.5;
      if(warm)colors.push(1.09-t*.45,.98-t*.5,.97-t*.51);
      else colors.push(.54+t*.72,.58+t*.81,.62+t*.79);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    return part(g,m,x,y,z);
  }
  const drum=(m,x,y,z,r,h,rt=r,n=12)=>part(new THREE.CylinderGeometry(rt,r,h,n),m,x,y,z);
  const roundel=(m,x,y,z,r,d,n=16)=>{
    const o=drum(m,x,y,z,r,d,r,n);o.rotation.x=pi/2;return o;
  };
  function rod(m,p,q,r,n=8){
    const a=new V(...p),b=new V(...q),c=a.clone().lerp(b,.5),d=b.sub(a);
    const o=drum(m,c.x,c.y,c.z,r,d.length(),r,n);
    o.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return o;
  }
  const jewel=(m,x,y,z,s,d)=>{ const o=box(m,x,y,z,s,s,d);o.rotation.z=pi/4;return o; };
  function relief(m,pts,x,y,z,d,b=.008){
    const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    return part(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:b>0,bevelSegments:1,bevelSize:b,bevelThickness:b}),m,x,y,z);
  }

  // In local street coordinates the positive Z axis always points outdoors.
  const streets=[[-.875,3.45,0,6.25],[4,-.875,pi/2,5.15],[3.125,2.575,pi/4,1.75*Math.SQRT2],
                 [0,-3.45,pi,8],[-4,0,-pi/2,6.9]];
  const outline=(d=0)=>[[-4-d,3.45+d],[2.25+.414214*d,3.45+d],[4+d,1.7+.414214*d],
                          [4+d,-3.45-d],[-4-d,-3.45-d]];
  const top=[[ -1.32,-.26],[.76,-.26],[.76,-.26],[.76,-.26],[-1.32,-.26]];
  function loft(m,bot,y0,up,y1,cap=true){
    const pts=[];
    const v=(p,y)=>pts.push(p[0],y,p[1]);
    for(let i=0;i<bot.length;i++){
      const j=(i+1)%bot.length;
      v(bot[i],y0);v(bot[j],y0);v(up[i],y1);
      if(up[i][0]!==up[j][0]||up[i][1]!==up[j][1]){
        v(up[i],y1);v(bot[j],y0);v(up[j],y1);
      }
      if(cap && i>0 && j>0){
        v(up[0],y1);v(up[i],y1);v(up[j],y1);
        v(bot[0],y0);v(bot[j],y0);v(bot[i],y0);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();
    part(g,m);
  }
  function belt(m,y,h,a,b=a){loft(m,outline(a),y,outline(b),y+h);}
  belt(mortar,0,6.72,0);
  belt(base,0,.26,.115);belt(stone,.26,.09,.12,.07);
  belt(green,3.39,.13,.14,.22);belt(fir,3.52,.055,.235);
  belt(stone,3.575,.12,.265,.22);belt(pale,3.695,.055,.225);
  belt(stone,6.48,.11,.095);belt(pale,6.59,.16,.145,.24);
  belt(base,6.75,.08,.245);belt(iron,6.83,.11,.26);
  belt(ridge,6.94,.07,.32);

  // Baked colour variation in individual running-bond courses, without hidden brick solids.
  let seed=174;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function masonry(w,y0,y1,count,z=.016){
    const pos=[], col=[], h=(y1-y0)/count, lw=.354;
    for(let j=0;j<count;j++){
      const y=y0+j*h;
      for(let i=-w/2-(j%2)*lw/2;i<w/2-.01;i+=lw){
        const x0=Math.max(-w/2,i)+.008,x1=Math.min(w/2,i+lw)-.008;
        if(x1<=x0)continue;
        const c=new THREE.Color([0xb65b3d,0xa74d36,0xb76645,0xb35839,0xa8543d][Math.floor(rnd()*5)])
          .multiplyScalar((.88+.24*rnd())*(j===count-1?.68:1));
        const yb=y+.007, yt=y+h-.006;
        pos.push(x0,yb,z,x1,yb,z,x1,yt,z, x0,yb,z,x1,yt,z,x0,yt,z);
        for(const b of [.89,.89,1, .89,1,1])col.push(c.r*b,c.g*b,c.b*b);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();part(g,brick);
  }
  // Sashes with segmental stone arches, rusticated keystones and draped lower panes.
  function sash(x,y,w,h,idx){
    const r=w/2, arch=.21, z=.081;
    box(shade,x,y+h/2,.05,w+.14,h+.1,.095);
    for(const s of [-1,1]){
      box(pale,x+s*(r+.067),y+h/2,.108,.116,h+.05,.16);
      box(green,x+s*(r-.012),y+h/2,.12,.065,h,.1);
      for(let j=0;j<2;j++){
        const m=j?((idx+s)%3===0?blue:sky):((idx%3===1||idx===5&&s>0)?linen:sky);
        pane(m,x+s*w*.238,y+(.25+j*.5)*h,z+.012,w*.434,h*.46,.038);
      }
      box(stone,x+s*(r+.07),y+h-.01,.13,.19,.105,.2);
    }
    box(pale,x,y+h*.5,.141,.045,h,.065);
    box(pale,x,y+h*.5,.145,w,.074,.063);
    box(iron,x,y+h-.035,.123,w,.065,.089);
    box(base,x,y-.086,.1,w+.34,.07,.21);box(pale,x,y-.01,.155,w+.44,.107,.3);
    const pt=(i,outer)=>[Math.cos(i*pi/7)*(r+.023+outer*.119),Math.sin(i*pi/7)*(arch+outer*.137)];
    const arc=Array.from({length:8},(_,i)=>pt(i,0));
    relief(shade,arc,x,y+h,.034,.075,0);
    for(let i=0;i<7;i++){
      const key=i===3;
      relief(key?pale:stone,[pt(i+.02,0),pt(i+.02,key?1.38:1),pt(i+.98,key?1.38:1),pt(i+.98,0)],
        x,y+h,.048,key?.201:.141,0);
    }
  }
  function pilaster(x,w){
    box(fir,x,1.77,.135,w+.06,2.98,.245);
    box(trim,x,1.72,.241,w,.11+2.33,.1);
    box(green,x,1.7,.298,w*.67,2.05,.04);
    for(const [m,y,d,h,p] of [[fir,.49,.105,.32,.326],[trim,.705,.07,.095,.34],[fir,2.757,.085,.155,.35],
                             [trim,2.87,.16,.077,.395],[green,3.095,.107,.375,.344],[trim,3.35,.17,.16,.385]]){
      box(m,x,y,p*.5,d+w,h,p);
    }
    jewel(gold,x,3.1,.351,w*.48,.044);
  }
  function panels(x,w,y,h,m1,m2,z=.094){
    box(m1,x,y,z,w,h,.09);
    box(m2,x,y,z+.043,w-.1,h-.085,.055);
    box(m1,x,y,z+.068,w-.22,h-.164,.047);
  }
  function saloon(w){
    box(green,0,1.885,.043,w,3.07,.123);
    const bay=(w-.35)/2;
    for(const s of [-1,1]){
      const x=s*bay/2, glass=bay-.308;
      box(fir,x,1.855,.112,glass+.1,1.832,.106);
      for(let i=0;i<4;i++){
        const a=x+glass*((i+.5)/4-.5);
        pane(i%2?ale:honey,a,1.676,.167,glass/4-.018,1.19,.026);
        pane(i%2?honey:ale,a,2.478,.164,glass/4-.02,.348,.032);
        jewel(frosting,a,2.475,.191,.18,.03);
        for(const yy of [1.407,1.512])box(frosting,a,yy,.183,glass/4-.02,.024,.006);
        jewel(frosting,a,1.46,.187,.138,.008);
        box(green,a+glass/8,1.86,.2,i===1?.084:.041,1.61,.085);
      }
      for(const [y,h,m,d] of [[1.013,.13,trim,.26],[1.111,.04,gold,.213],[2.273,.076,green,.245],
                              [2.672,.058,trim,.244],[2.75,.113,fir,.295],[2.819,.062,trim,.316]]){
        box(m,x,y,d*.5+.03,bay,h,d);
      }
      for(const dir of [-1,1])panels(x+dir*glass/4,glass/2-.065,.653,.448,trim,fir,.124);
    }
    for(const x of [-bay,0,bay])pilaster(x,.235);
  }
  function fascia(w){
    box(fir,0,3.114,.121,w,.518,.166);
    box(green,0,3.114,.203,w,.395,.042);
    for(const y of [2.92,3.306])box(gold,0,y,.228,w-.06,.029,.027);
    for(const s of [-1,1]){
      const l=w/2-.64;
      box(gold,s*(l/2+.302),3.116,.23,l,.024,.018);
      jewel(gold,s*.254,3.116,.24,.086,.035);
    }
    jewel(gold,0,3.116,.252,.205,.049);jewel(red,0,3.116,.284,.128,.027);
  }
  function entry(w){
    box(fir,0,1.8,.019,w,3.23,.12);
    box(stone,0,.077,.415,w,.154,.89);
    box(pale,0,.211,.271,w-.103,.135,.589);
    for(const s of [-1,1]){
      const x=s*.414;
      box(oak,x,1.432,.102,.81,2.318,.093);
      panels(x,.654,.794,.787,oak,inset,.136);
      box(inset,x,1.848,.159,.65,1.134,.067);
      pane(honey,x,1.846,.196,.562,1.036,.026);
      for(const yy of [1.584,2.106])jewel(frosting,x,yy,.215,.33,.026);
      box(oak,x,1.848,.243,.044,1.062,.042);
      box(oak,x,1.848,.244,.58,.052,.044);
      box(gold,x,.397,.166,.715,.144,.039);
      box(gold,s*.106,1.26,.226,.074,.411,.074);
      rod(gold,[s*.106,1.12,.303],[s*.106,1.4,.303],.032);
      for(const yy of [1.12,1.4])roundel(gold,s*.106,yy,.272,.046,.122,10);
      pilaster(s*1.012,.248);
      box(stone,s*1.018,3.334,.357,.25,.34,.573);
    }
    box(green,0,2.592,.131,1.75,.147,.241);
    pane(ale,0,2.933,.106,1.709,.572,.152);
    for(let i=-2;i<=2;i++)rod(green,[0,2.676,.199],[i*.351,3.231,.199],.032);
    roundel(gold,0,2.687,.22,.123,.084);
    box(trim,0,3.281,.144,1.841,.138,.258);
  }
  streets.forEach(([x,z,a,w],i)=>run(x,z,a,()=>{
    masonry(w,3.75,6.48,20);
    if(i<2){saloon(w);fascia(w);}
    if(i===2)entry(w);
    if(i===0)[-2.115,-.245,1.596].forEach((u,j)=>sash(u,4.134,1.07,1.706,j));
    if(i===1)[-.986,1.15].forEach((u,j)=>sash(u,4.134,1.084,1.706,j+3));
    if(i>2){
      masonry(w,.346,3.391,22);
      for(let j=0;j<(i===3?4:3);j++){
        const u=(j-(i===3?1.5:1))*w/(i===3?4:3);
        sash(u,4.134,1,1.706,i+j);
        if(i===3&&j===1){
          box(stone,u,1.55,.051,1.488,2.566,.138);
          box(inset,u,1.49,.117,1.28,2.475,.142);
          for(let b=0;b<8;b++)box(oak,u+(b-3.5)*.145,1.47,.173,.137,2.357,.083);
          for(const h of [.54,2.39])box(iron,u-.19,h,.226,.84,.089,.054);
          roundel(gold,u+.45,1.38,.242,.068,.121);
          box(pale,u,2.804,.126,1.653,.187,.283);
          box(base,u,.136,.236,1.534,.272,.568);
        }else sash(u,1.013,1.035,1.365,1+j);
      }
      const p=-w/2+.204;
      rod(bronze,[p,.18,.238],[p,6.468,.238],.075,10);
      for(const hh of [.474,2.872,4.014,5.968])drum(copper,p,hh,.238,.099,.112);
      rod(bronze,[p,.22,.238],[p,.132,.45],.08);
      drum(iron,p,6.544,.238,.081,.226,.16);
    }
    if(i!==2)for(let j=.27;j<w-.126;j+=.444)box(pale,j-w/2,6.454,.114,.143,.174,.174);
  }));

  // Low hipped roof with overlapping skirts on each horizontal course.
  const edge=outline(.329), slope=(t,b=0)=>edge.map(([x,z],j)=>
    [x+(top[j][0]-x)*t+Math.sign(x)*b,z+(top[j][1]-z)*t+Math.sign(z)*b]);
  for(let i=0;i<12;i++){
    loft(slate,slope(i/12,.019),7+i*.128,slope((i+1)/12),7+(i+1)*.128,false);
    loft(i===0?ridge:iron,slope(i/12,.014),6.973+i*.128,slope(i/12,.019),7+i*.128,false);
  }
  edge.forEach(([x,z],i)=>rod(ridge,[x,7,z],[top[i][0],8.536,top[i][1]],.061,7));
  rod(ridge,[-1.336,8.54,-.26],[.783,8.54,-.26],.095,10);
  function chimney(x,z,w,n,y){
    box(mortar,x,y-.93,z,w,2.051,.63);
    for(const [u,v,a,l] of [[0,.315,0,w],[0,-.315,pi,w],[w/2,0,pi/2,.636],[-w/2,0,-pi/2,.636]])
      run(x+u,z+v,a,()=>masonry(l,y-1.915,y+.04,14,.006));
    for(const [m,h,off,dx] of [[terra,.126,-.346,.095],[base,.109,.035,.093],[stone,.11,.131,.194]])
      box(m,x,y+off,z,w+dx,h,.63+dx);
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)*.5)*.455;
      drum(terra,u,y+.444,z,.197,.575,.14);
      drum(terra,u,y+.741,z,.183,.118);
      drum(inset,u,y+.804,z,.134,.015);
    }
  }
  chimney(-2.86,.61,1.489,3,8.801);
  chimney(1.185,-2.141,.982,2,8.052);

  // Octagonal bay with a flared copper cap and ball finial above the entrance.
  const cx=2.927, cz=2.377;
  function oct(m,y,h,r,rt=r){const o=drum(m,cx,y+h/2,cz,r,h,rt,8);o.rotation.y=pi/8;}
  oct(green,3.209,.184,1.11,1.41);oct(stone,3.393,.194,1.411,1.555);
  oct(pale,3.587,.114,1.565);oct(fir,3.701,3.756,1.381);
  oct(trim,3.741,.102,1.44);oct(stone,6.976,.148,1.448);
  oct(green,7.124,.227,1.479);oct(gold,7.34,.067,1.51);
  oct(iron,7.407,.105,1.617);oct(copper,7.512,.384,1.62,1.197);
  oct(copper,7.896,1.754,1.197,.126);
  for(let j=0;j<8;j++){
    const a=j*pi/4,b=a+pi/8,v=(r,y)=>[cx+Math.sin(b)*r,y,cz+Math.cos(b)*r];
    rod(trim,v(1.625,7.512),v(1.215,7.895),.039,6);
    rod(trim,v(1.215,7.895),v(.126,9.665),.03,6);
    if(j<3)run(cx+Math.sin(a)*1.269,cz+Math.cos(a)*1.269,a,()=>{
      box(green,0,5.37,.02,1.043,3.021,.052);
      sash(0,4.37,.73,2.057,3-j);
      box(trim,0,4.045,.093,.904,.277,.071);jewel(gold,0,4.043,.151,.162,.047);
      box(gold,0,7.244,.124,.739,.036,.053);
    });
  }
  drum(bronze,cx,9.786,cz,.136,.455,.045);
  part(new THREE.SphereGeometry(.158,12,8),gold,cx,9.815,cz);
  drum(gold,cx,10.083,cz,.058,.38,.006);
  // The publican's trade emblem. The tankard and foam are reliefs on both faces.
  run(-3.124,3.467,0,()=>{
    box(iron,0,3.078,.218,.12,.793,.17);
    rod(iron,[0,3.276,.236],[0,3.276,1.664],.049);
    rod(iron,[0,2.746,.236],[0,3.276,.724],.037);
    rod(gold,[0,3.276,1.663],[0,3.276,1.764],.077);
    for(const u of [.842,1.343])rod(bronze,[0,3.274,u],[0,2.929,u],.022);
    run(0,1.09,pi/2,()=>{
      roundel(gold,0,2.538,0,.505,.141,28);
      for(const s of [-1,1]) run(0,0,s===1?0:pi,()=>{
        roundel(red,0,2.538,.072,.45,.047,28);
        const ring=part(new THREE.TorusGeometry(.117,.041,6,12),pale,.182,2.511,.116);
        ring.scale.y=1.146;
        box(pale,-.048,2.5,.128,.347,.399,.079);
        box(gold,-.048,2.5,.17,.288,.267,.036);
        for(let i=-1;i<=1;i++)roundel(pale,i*.108-.044,2.681+(i===0?.043:0),.171,.099,.068,10);
      });
    });
  });

  // Reduce draw calls while keeping physical finishes individually editable.
  root.updateMatrixWorld(true);
  const parts=new Map();
  root.traverse(o=>{
    if(!o.isMesh)return;
    let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);g.deleteAttribute('uv');
    if(!parts.has(o.material))parts.set(o.material,[]);
    parts.get(o.material).push(g);
  });
  root.clear();
  for(const [m,list] of parts)part(mergeGeometries(list),m);
  return root;
}
