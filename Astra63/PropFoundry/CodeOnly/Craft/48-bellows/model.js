import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.092, .60, 1];

// The fire lily. Dimensions below are in bowl radii until the final scale.
export function createProp() {
  const pi = Math.PI, tau = pi * 2, { sin, cos } = Math;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const C = x => new THREE.Color(x);
  const Y = V(0, 1), X = V(1), Z = V(0, 0, 1);
  const radial = a => V(sin(a), 0, cos(a));
  const vec = v => v.isVector3 ? v : V(...v);
  const mix = (a,b,t) => a + (b-a)*t;
  let seed = 48543;
  const rng = () => ((seed = (1664525*seed + 1013904223) >>> 0) / 4294967296);
  const seq = (n,fn) => Array.from({length:n}, (_,i) => fn(i,i/n));
  const root = new THREE.Group();
  root.name = 'Fire lily | travelling forge';
  const part = (parent, p, axis = Y, name = '') => {
    const g = new THREE.Group();
    g.position.copy(vec(p));
    g.quaternion.setFromUnitVectors(Y,axis.clone().normalize());
    g.name = name;
    parent.add(g);
    return g;
  };
  const forge = part(root,[-.73,0,0]);
  function mat(name, color, metalness, roughness, props = {}) {
    const m = new THREE.MeshStandardMaterial({color, metalness, roughness, vertexColors:true, ...props});
    m.name = name;
    return m;
  }
  const iron = mat('Blued iron • hammer raised',0x426081,.57,.4);
  const black = mat('Blackened steel • chased edges',0x27344a,.49,.38);
  const ash = mat('Hearth ash • sooted lining',0x201c2a,.22,.71);
  const bright = mat('Burnished steel • edge glints',0x8bacc2,.68,.31);
  const brass = mat('Warm brass • hand polished',0xf0ad55,.72,.31);
  const gold = mat('Honey gold • fine inlays',0xffd587,.65,.27);
  const bronze = mat('Antique bronze • rubbed patina',0xa4552e,.66,.4);
  const leather = mat('Wine red leather • supple gusset',0xae342a,.045,.52);
  const seam = mat('Oiled hide • dark piping',0x4a1c21,.06,.56);
  const grip = mat('Saddle hide • wrapped grips',0x8e3826,.045,.55);
  const woodEdge = mat('Rosewood • end grain',0x6e2d20,.055,.43);

  function dataColor(w,h,draw) {
    const data = new Uint8Array(w*h*4);
    for(let j=0; j<h; j++) for(let i=0; i<w; i++){
      let v = draw(i/(w-1),j/Math.max(1,h-1)).convertLinearToSRGB();
      let k=(i+j*w)*4;
      for(const c of [v.r,v.g,v.b]) data[k++]=Math.min(255,Math.max(0,Math.round(255*c)));
      data[k]=255;
    }
    const tex = new THREE.DataTexture(data,w,h,THREE.RGBAFormat);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  }
  const woodGrain = dataColor(256,384,(u,v)=>{
    const p=u+.03*sin(8*v+7*u)+.013*sin(16*v-u*12)+.05*sin(3*v+1);
    const f = p*97+2*sin(p*32+v*5)+.38*sin(24*v+9*u);
    const shade = .46+.24*sin(21*p)+.085*sin(f)+.085*sin(f*2.3)
      -.21*Math.pow(.5+.5*cos(f*2.3+1.4*sin(11*p)),7)+.05*rng();
    return C(0x883020).lerp(C(0xe8833d),shade).multiplyScalar(.73+.27*v);
  });
  const wood = mat('Figured cherry • oiled face boards',0xffffff,.045,.47,{map:woodGrain});
  const heatStops = [0x15172a,0x361b34,0x721730,0xdf2418,0xff5008,0xff9411,0xffdc39,0xfff7aa].map(C);
  const ramp = dataColor(256,1,(t)=>{
    const s=t*(heatStops.length-1), k=Math.min(heatStops.length-2,Math.floor(s));
    return heatStops[k].clone().lerp(heatStops[k+1],s-k);
  });
  ramp.minFilter = THREE.LinearFilter;
  const ember = mat('Anthracite • incandescent fractures',0x100d11,0,.82,
    {emissive:0xffffff,emissiveMap:ramp,emissiveIntensity:1.5});

  function add(g,m,geo,shade=1) {
    if(!geo.attributes.normal) geo.computeVertexNormals();
    if(!geo.attributes.color){
      geo.setAttribute('color',new THREE.BufferAttribute(
        new Float32Array(geo.attributes.position.count*3).fill(shade),3));
    }
    const mesh = new THREE.Mesh(geo,m);
    g.add(mesh);
    return mesh;
  }
  function geometry(g,m,pts,faces,uv,colors) {
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    geo.setIndex(faces);
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(colors)geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    return add(g,m,geo);
  }
  // First coordinate travels around a section, the second along its profile.
  function skin(g,m,rows,opt={}){
    let p=[], uv=[], color=[], f=[];
    const n=rows[0].length, h=rows.length;
    const collapsed=rows.map(row=>row.every(v=>vec(v).distanceToSquared(vec(row[0]))<1e-16));
    rows.forEach((row,j)=>row.forEach((point,i)=>{
      const v=vec(point);
      p.push(v);
      if(opt.uv) uv.push(...opt.uv(i,j,v));
      else uv.push(i/n,j/(h-1));
      const c=opt.shade?.(i,j,v) ?? 1;
      if(c.isColor) color.push(c.r,c.g,c.b); else color.push(c,c,c);
      if(j===0 || (opt.open && i===n-1)) return;
      const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
      if(!collapsed[j-1])f.push(a,b,a+n);
      if(!collapsed[j])f.push(b,b+n,a+n);
    }));
    if(opt.flip)f.reverse();
    const result=geometry(g,m,p,f,uv,color);
    collapsed.forEach((point,j)=>{
      if(!point)return;
      const {normal}=result.geometry.attributes;
      const avg=V();
      for(let i=0;i<n;i++)avg.add(V().fromBufferAttribute(normal,j*n+i));
      avg.normalize();
      for(let i=0;i<n;i++)normal.setXYZ(j*n+i,avg.x,avg.y,avg.z);
    });
    return result;
  }
  function lathe(g,m,profile,n=40,opt={}) {
    return skin(g,m,profile.map(([y,r])=>seq(n,(_,t)=>radial(t*tau).multiplyScalar(r).setY(y))),{
      shade:(i,j)=>(profile[j][2]??1)*(.98+.02*sin(tau*i/n*4)),...opt});
  }
  function bead(g,m,r,y,w,h=w,n=48){
    return lathe(g,m,seq(9,(i)=>[y+h*sin(i*pi/4),r+w*cos(i*pi/4),.93+.13*sin(i*pi/4)]),n);
  }
  function disc(g,m,base,axis,r,d,bevel=.008,n=24){
    const a=part(g,base,axis), b=Math.min(bevel,d*.48,r*.49);
    lathe(a,m,[[0,0],[0,r-b],[b,r,.94],[d-b,r],[d,r-b,1.15],[d,0]],n);
    return a;
  }
  function stud(g,m,p,axis,r,n=9){
    const a=part(g,p,axis);
    lathe(a,m,[[-r*.23,r*.86],[0,r,.74],[r*.38,r*.91],[r*.64,r*.57,1.16],[r*.75,0]],n);
  }
  const smooth=(p,n,closed=false)=>new THREE.CatmullRomCurve3(p.map(vec),closed).getPoints(n);
  function sweep(g,m,path,side,section,opt={}){
    const pts=path.map(vec);
    const rows = pts.map((p,j)=>{
      const prev=pts[j-1]??(opt.closed?pts[pts.length-2]:p);
      const next=pts[j+1]??(opt.closed?pts[1]:p);
      const d=next.clone().sub(prev).normalize();
      const u=(typeof side==='function'?side(j):side).clone();
      const v=d.clone().cross(u).normalize();
      u.crossVectors(v,d).normalize();
      return section.map(([x,y])=>p.clone().addScaledVector(u,x*(opt.w?.(j,j/(pts.length-1))??1))
        .addScaledVector(v,y*(opt.h?.(j,j/(pts.length-1))??1)));
    });
    const mesh=skin(g,m,rows,opt);
    if(!opt.closed && !opt.hollow){
      for(let end of [0,1]){
        const q=rows[end?rows.length-1:0];
        const f=[];
        for(let i=2;i<q.length;i++) f.push(0,i-1,i);
        if(!end)f.reverse();
        geometry(g,m,q,f,section.flat(),null);
      }
    }
    return mesh;
  }
  function wire(g,m,path,side,r,n=7,opt={}){
    return sweep(g,m,path,side,seq(n,(_,t)=>[r*cos(t*tau),r*sin(t*tau)]),opt);
  }
  function ribbon(g,m,path,side,w,h,b,opt={}){
    const a=w/2, c=h/2;
    return sweep(g,m,path,side,[[a,b-c],[a,c-b],[a-b,c],[b-a,c],[-a,c-b],[-a,b-c],[b-a,-c],[a-b,-c]],opt);
  }
  function footed(g,y,a){
    const f=part(g,[0,y,0]);
    f.rotation.y=a;
    return f;
  }

  // Thick spun bowl with an undulating, fluted lower skirt, inset soot liner
  // and rolled lip, built as separate metals so the finish follows each edge.
  const belly = [[.27,0,.4],[.27,.47,.44],[.29,.55,.55],[.34,.60,.67],[.4,.64,.92],
    [.48,.736,1.13],[.59,.82,1.18],[.72,.909,.98],[.78,.939,.73],[.84,.959,.65],
    [.91,.98,.71],[1,1,.98],[1.14,1.025,1.1],[1.28,1.038,.76],[1.38,1.05,.38]];
  skin(forge,iron,belly.map(([y,r])=>seq(96,(_,t)=>{
    const a=t*tau;
    return radial(a).multiplyScalar(r+.016*(cos(a*16)-1)*Math.max(0,1-Math.abs(.56-y)*5)).setY(y);
  })), {shade:(i,j)=>belly[j][2]*(.96+.08*sin(i*.85+j*.5)+rng()*.052)});
  lathe(forge,ash,[[1.44,.988],[1.385,.967],[1.29,.914],[1.12,.87],[1.11,0]],64);
  lathe(forge,black,[[.3,.48],[.304,.565],[.33,.605],[.36,.62],[.414,.653],[.43,.65]],48);
  bead(forge,bronze,.627,.378,.032,.027);
  bead(forge,brass,.642,.403,.024,.018);
  lathe(forge,black,[[.743,.912],[.753,.954],[.79,.974],[.845,.986],[.87,.968]],64);
  bead(forge,bronze,.971,.801,.02,.039,64);
  bead(forge,brass,.986,.819,.015,.022,64);
  lathe(forge,black,[[1.25,1.012],[1.272,1.06],[1.298,1.084],[1.35,1.097],
    [1.398,1.133],[1.452,1.143],[1.488,1.115],[1.488,.982],[1.45,.953],[1.392,.968]],72);
  lathe(forge,bronze,[[1.306,1.084],[1.318,1.106],[1.364,1.116],[1.38,1.125]],72);
  bead(forge,brass,1.116,1.366,.021,.024,72);
  bead(forge,brass,1.086,1.307,.016,.013,72);
  bead(forge,bright,1.128,1.46,.011,.012,72);
  bead(forge,bronze,.982,1.468,.026,.02,72);

  // Broken glints on the lip from the pot rubbing against the rim.
  const wear=mat('Pewter • worn highlights',0x8ca3b8,.47,.43);
  const wearPts=[], wearF=[], wearUV=[];
  for(let i=0;i<13;i++){
    const a=.78+2.41*i;
    for(let j=0;j<2+(i%3);j++){
      const theta=a+.021*j+.003*sin(i*11);
      const length=.035+.014*(1+sin(i*31+j*12));
      const start=1.104-.007*cos(i*8+j);
      const k=wearPts.length;
      for(const [offset,r] of [[0,0],[.009,0],[.005+.021,length]]){
        wearPts.push(radial(theta+offset).multiplyScalar(start-r).setY(1.489));
        wearUV.push(offset,r);
      }
      wearF.push(k,k+1,k+2);
    }
  }
  geometry(forge,wear,wearPts,wearF,wearUV,null);

  const offset=.369;
  for(let i=0;i<4;i++){
    const pad=footed(forge,0,offset+pi/4+pi/2*i);
    // Swept forged feet and upturned outer braces.
    const path=smooth([[0,.062,1.012],[0,.13,.988],[0,.224,.931],[0,.38,.916],
      [0,.513,.887],[0,.643,.849],[0,.78,.894]],16);
    const footWidth=(_,t)=>1.03-.37*sin(pi*t)+.12*t;
    ribbon(pad,iron,path,X,.31,.172,.031,{w:footWidth,shade:(i,j)=>.64+.34*sin(j/5)+.2*(i===5)});
    const shoe=part(pad,[0,0,1.016]);
    lathe(shoe,black,[[.001,0],[.001,.163],[.02,.193],[.075,.19],[.108,.156],[.108,0]],10);
    lathe(shoe,brass,[[.048,.192],[.062,.199],[.088,.188],[.108,.166]],10);
    ribbon(pad,brass,smooth([[0,.14,1.08],[0,.218,1.025],[0,.38,1.005],[0,.53,.966],[0,.65,.936]],10),
      X,.06,.025,.008,{w:(_,t)=>.42+.76*t});
    const brace=i===0?smooth([[0,.55,.924],[0,.71,.977],[0,.833,1.032]],18):
      smooth([[0,.55,.924],[0,.71,.977],[0,.833,1.032],[0,1.097,1.09],[0,1.27,1.111],[0,1.383,1.157]],18);
    const bw=(_,t)=>1.35-.58*sin(pi*t)-.06*t;
    ribbon(pad,black,brace,X,.238,.104,.02,{w:bw});
    ribbon(pad,iron,brace.map(p=>p.clone().addScaledVector(Z,.03)),X,.192,.088,.018,{w:bw});
    for(let sign of [-1,1]){
      wire(pad,brass,brace.map((p,k)=>p.clone().add(V(sign*.094*bw(k,k/18),0,.057))),X,.015,6);
    }
    disc(pad,bronze,[0,.727,1.005],V(0,-.3,1),.147,.061,.016,12);
    disc(pad,brass,[0,.709,1.058],V(0,-.3,1),.121,.042,.012,12);
    stud(pad,black,[0,.7,1.098],V(0,-.3,1),.076,8);
    if(i!==0){
      stud(pad,brass,[0,1.179,1.177],Z,.055);
      stud(pad,gold,[0,1.315,1.204],Z,.034);
    }
  }
  // Three petals pierced into each face. The recess and its hot back surface
  // follow the slope and curvature of the wall.
  for(let i=0;i<4;i++){
    const panel=footed(forge,0,offset+i*pi/2);
    for(let k=-2;k<=2;k++){
      const small=Math.abs(k)===2;
      const h=k===0?.167:small?.092:.138;
      const w=k===0?.123:small?.058:.088;
      const c=k*.253;
      const shape=seq(22,(_,t)=>{
        const a=t*tau, y=-cos(a);
        return [w*sin(a)*(1-.42*y),h*y];
      });
      function row(s,r){
        return shape.map(([x,y])=>{
          const angle=c+s*x+.27*k*y*s;
          const height=1.064+y*s-(small?.018:0);
          return radial(angle).multiplyScalar(1.013+r+.17*(height-1.064)-.21*(height-1.064)**2).setY(height);
        });
      }
      skin(panel,black,[row(1.16,-.012),row(1.18,.014),row(1.05,.03),row(.85,.035),row(.75,.01)]);
      skin(panel,k===0?brass:bronze,[row(1.14,.019),row(1.06,.037),row(.98,.037),row(.93,.031)]);
      skin(panel,ember,[row(.79,.015),row(.66,.016),row(.24,.016),row(0,.016)],
        {uv:(q,j,p)=>[.32+j*.19-.13*(p.y-1)/h,.5]});
    }
    for(let q of [-1,1]){
      const riv=footed(panel,0,q*.388);
      for(let y of [.933,1.203]){
        stud(riv,brass,[0,y,1.011+.17*(y-1.064)],V(0,-.17,1),.033,8);
      }
    }
  }

  // Forged carrying bail and swivel bearings. It pivots back far enough to
  // carry the hook and grip clear of the hot centre.
  const hinges=footed(forge,1.146,.39);
  for(let sign of [-1,1]){
    const a=part(hinges,[sign*.982,0,0],V(sign,0,0));
    lathe(a,black,[[0,.137],[.075,.215],[.11,.224],[.145,.199],[.145,0]],24);
    lathe(a,brass,[[.116,.199],[.142,.212],[.16,.177],[.164,.119],[.164,0]],24);
    lathe(a,bronze,[[.142,.12],[.26,.114],[.27,.097],[.27,0]],16);
    disc(a,brass,[0,.274,0],Y,.147,.063,.023,16);
    disc(a,black,[0,.33,0],Y,.099,.031,.01,12);
    stud(a,gold,[0,.359,0],Y,.065,8);
  }
  const bail=part(hinges,[0,0,0]);
  bail.rotation.x=-.448;
  const arc=smooth([[-1.203,-.092,0],[-1.238,.075,0],[-1.237,.407,0],[-1.13,.753,0],
    [-.98,.964,0],[-.742,1.11,0],[-.4,1.202,0],[0,1.206,0],[.4,1.202,0],
    [.742,1.11,0],[.98,.964,0],[1.13,.753,0],[1.237,.407,0],[1.238,.075,0],[1.203,-.092,0]],56);
  ribbon(bail,iron,arc,Z,.098,.122,.023,
    {h:(_,t)=>1+.61*Math.pow(Math.abs(2*t-1),12),shade:i=>i===1||i===6?1.5:.9});
  for(let sign of [-1,1]){
    wire(bail,brass,arc.map(p=>p.clone().addScaledVector(Z,.05*sign)),Z,.015,6);
    for(let k of [5,10]){
      const j=sign===1?k:56-k, tangent=arc[j+1].clone().sub(arc[j-1]).normalize();
      const band=part(bail,arc[j],tangent);
      lathe(band,brass,[[-.041,.064],[-.031,.091],[.031,.091],[.041,.064]],10);
    }
  }
  function wrappedGrip(g,r,length,count){
    const l=length/2;
    lathe(g,seam,[[-l,0],[-l,r*.82],[-.86*l,.94*r],[0,r],[.86*l,.94*r],[l,r*.82],[l,0]],20);
    const pitch=length*.8/count;
    for(let j=0;j<count;j++){
      const a=-.8*l+pitch*j,b=a+pitch;
      const h=r*(1-.087*(a/l)**2);
      const layers=[[a,h*.92],[a+.009,h*1.045],[(a+b)/2,h*1.06],[b-.009,h*1.04],[b,h*.92]];
      skin(g,grip,layers.map(([y,rad])=>seq(16,(_,u)=>radial(u*tau).multiplyScalar(rad)
        .setY(y+.032*sin(u*tau)*Math.max(0,1-(y/l)**4)))),{shade:(i,k)=>[.39,.97,1.13,.92,.51][k]+j%3*.07+.05*cos(i*4+j)});
    }
    for(let s of [-1,1]){
      const tip=part(g,[0,s*l,0],V(0,s));
      lathe(tip,brass,[[-.22*l,r*.84],[-.205*l,r*1.065],[-.18*l,r*1.13],[-.035*l,r*1.045],
        [.005*l,r*1.1],[.039*l,r*.946],[.039*l,0]],20);
      bead(tip,bronze,r*1.087,-.11*l,r*.044,r*.072,20);
    }
  }
  wrappedGrip(part(bail,[0,1.203,0],X),.121,1.046,7);

  // A hot hearth with chunky, individually broken coals. The UV coordinate
  // is temperature: the interior banks retain more heat than exposed facets.
  lathe(forge,ember,[[1.183,.91],[1.335,.96],[1.382,.89],[1.423,.43],[1.426,0]],48,
    {uv:(i,j)=>[[.23,.32,.5,.7,.84][j]+.073*sin(i),.5]});
  function coal(x,y,z,r,h,temp) {
    const g=part(forge,[x,y,z]);
    g.rotation.set((rng()-.5)*.59,rng()*tau,(rng()-.5)*.54);
    const n=6+Math.floor(rng()*3);
    const outline=seq(n,(_,t)=>radial(t*tau+rng()*.19).multiplyScalar((.87+rng()*.26)*r));
    const heights=[-.76,-.16,.35,.81,1];
    const rs=[.58,.98,.928,.742,.36];
    const rings=heights.map((hei,j)=>outline.map(p=>{
      const scale=rs[j]*(.915+.16*rng());
      return V(p.x*scale+.14*r*hei,h*(hei+rng()*.14),p.z*scale*.885);
    }));
    rings.push(outline.map(()=>V(.13*r,1.058*h,0)));
    const rand=seq(n,()=>rng());
    skin(g,ember,rings,{uv:(i,j)=>[temp+[-.04,0,-.088,-.265,-.36,-.335][j]+(rand[i]-.5)*.21,.5]});
    // Raised plates of charcoal, leaving slim crooked fissures.
    const div=Math.floor(n*.56);
    const chunks=rng()<.66?[[0,div],[div,n]]:[[0,n]];
    chunks.forEach(([lo,hi])=>{
      const indices=[];
      for(let i=lo;i<=(hi-lo===n?hi-1:hi);i++)indices.push(i%n);
      const centre=indices.reduce((p,k)=>p.add(outline[k]),V()).multiplyScalar(.48/indices.length);
      const shell=[2,3,4].map((j,l)=>indices.map(k=>{
        const p=rings[j][k].clone().multiplyScalar(1.045);
        return p.addScaledVector(centre,.14).setY(p.y+h*[.17,.11,.07][l]);
      }));
      const end=centre.clone().setY(h*1.16);
      shell.push(indices.map(()=>end));
      const dark=(rng()*.37+.63)*(.83+.35*(.52-temp));
      skin(g,ash,shell,{shade:(i,j)=>C([0xf53218,0x633446,0x343953,0x414459][j])
        .multiplyScalar(29*dark*(.73+rand[indices[i]]*.45))});
    });
  }
  for(const [n,R,size,y,h,temp] of [[15,.772,.221,1.357,.126,.48],[10,.49,.198,1.42,.156,.59],[5,.246,.162,1.46,.13,.68],[1,0,.179,1.474,.152,.73]]){
    for(let i=0;i<n;i++){
      const a=tau*(i+rng()*.28)/n;
      coal(R*sin(a),y+rng()*.04,R*cos(a),size*(.91+.15*rng()),h,temp+(rng()-.48)*.17);
    }
  }
  // Six rolled scrolls of the cast trivet surround the flame. The flourish
  // on each bridges the pot rest to the next foot at the lip.
  for(let i=0;i<6;i++){
    const a=footed(forge,0,offset+pi/6+i*pi/3);
    const s=smooth([[0,1.493,1.103],[0,1.575,.937],[0,1.619,.801],[-.048,1.644,.63],
      [-.048,1.665,.501],[.031,1.675,.412],[.157,1.668,.422],[.214,1.657,.501],[.187,1.647,.582],[.108,1.644,.572]],26);
    const w=(_,t)=>1.03-.57*t+.34*Math.pow(t,8);
    ribbon(a,black,s,Y,.111,.112,.019,{h:w,shade:(i,j)=>i===0||i===1?1.32:1.0});
    wire(a,bronze,s.map(p=>p.clone().addScaledVector(Y,.052)),Y,.014,6,{w,h:w});
    ribbon(a,iron,smooth([[0,1.597,.841],[.098,1.606,.79],[.23,1.609,.728],[.379,1.588,.706],[.546,1.58,.696],[.752,1.591,.557]],12),Y,.081,.07,.014);
    const cap=part(a,[0,1.487,1.026]);
    cap.rotation.x=.39;
    ribbon(cap,bronze,[[0,0,-.067],[0,0,.073]],Y,.193,.192,.03);
    ribbon(cap,brass,[[0,0,-.055],[0,0,.062]],Y,.207,.197,.033);
    stud(cap,gold,[0,.1,0],Y,.037);
  }
  // Curved tongues of low flame, with hotter faces inside each fold.
  function flame(x,z,base,h,r,angle,bend) {
    const a=part(forge,[x,base,z]);a.rotation.y=angle;
    const centers=[-.19,-.11,.05,.28,.38,.25,-.025,-.17,.04,.46];
    const radii=[.58,1,1.09,.86,.64,.51,.383,.26,.127,.004];
    const path=centers.map((q,j)=>seq(12,(_,u)=>{
      const t=j/9;
      return V(r*(sin(u*tau)*radii[j]+q*bend),h*t,r*(cos(u*tau)*radii[j]*.7+.28*sin(t*6)));
    }));
    skin(a,ember,path,{uv:(i,j)=>[.91-.545*j/9+.135*cos(i*tau/6)-.062*sin(j),.5]});
  }
  flame(-.175,-.045,1.52,.383,.099,.61,-1.5);
  flame(.048,-.076,1.54,.576,.148,.19,1.47);
  flame(.203,.067,1.518,.324,.081,-.49,1.61);
  flame(-.008,.133,1.511,.265,.082,.6,-1.24);

  // A detachable brass tuyere and hinged pair of paddle boards. The two
  // boards, gusset and swing of the handles all use the same hinge angle.
  const tuyere=part(forge,[.762,.687,.357]);
  const incline=.737, twist=-.604;
  tuyere.rotation.order='ZYX';
  tuyere.rotation.set(0,twist,-incline);
  lathe(tuyere,black,[[-.065,.171],[.122,.197],[.197,.231],[.221,.233],[.262,.209],[.331,.18],[.392,.17],[.403,0]],24);
  lathe(tuyere,brass,[[.231,.206],[.244,.224],[.277,.225],[.311,.207],[.339,.186],[.348,.157]],12);
  const pump=part(tuyere,[0,.177,0]);
  lathe(pump,bronze,[[.13,.151],[.193,.159],[.268,.114],[.426,.11],[.68,.149],[.732,.187],[.792,.177]],24);
  lathe(pump,brass,[[.257,.124],[.294,.119],[.414,.112],[.454,.128],[.487,.122],[.601,.142],[.645,.165],[.674,.166]],24);
  bead(pump,bronze,.119,.374,.009,.009,20);
  bead(pump,bronze,.119,.397,.009,.009,20);
  bead(pump,gold,.135,.45,.012,.014,24);
  bead(pump,bronze,.172,.661,.017,.024,24);
  lathe(pump,black,[[.689,.165],[.725,.201],[.849,.219],[.877,.205],[.877,0]],12);
  bead(pump,brass,.203,.754,.016,.027,20);
  const hinge=.733, opening=.242, tilt=sin(opening), along=cos(opening);
  const half=[ [.133,.748],[.181,.938],[.277,1.16],[.48,1.451],[.56,1.652],
    [.562,1.816],[.505,1.984],[.387,2.122],[.231,2.211] ];
  const contour=(points,n)=>{
    const left=points.slice().reverse().map(([x,y])=>[-x,y]);
    return smooth([...points,...left],n,true).slice(0,-1);
  };
  const shell=contour([...half,[.096,2.243],[.083,2.327],[.075,2.383]],72);
  const fold=contour([...half,[.081,2.236]],64);
  function inset(curve,b,z){
    return curve.map((p,i)=>{
      const n=curve.length,d=curve[(i+1)%n].clone().sub(curve[(i+n-1)%n]).normalize();
      return V(p.x-d.y*b,p.y+d.x*b,z);
    });
  }
  function plate(g,m,pts){
    const poly=pts.map(p=>new THREE.Vector2(p.x,p.y));
    const indices=THREE.ShapeUtils.triangulateShape(poly,[]).flat();
    return geometry(g,m,pts,indices,pts.flatMap(p=>[.5+p.x/1.18,(p.y-.698)/1.71]));
  }
  const acc=[
    [0,.034,.52],[.028,.01,.83],[.085,-.014,1.17],[.14,-.012,1.18],
    [.198,.008,.89],[.263,.067,.54],[.312,.095,.28],[.344,.084,.39],
    [.395,.007,.78],[.447,-.022,1.15],[.505,-.026,1.21],[.562,-.02,1.04],
    [.604,.007,.84],[.665,.088,.25],[.701,.093,.34],[.749,.048,.74],
    [.795,.005,1],[.855,-.013,1.24],[.918,-.01,1.03],[.974,.013,.85],[1,.035,.57]
  ];
  const foldRows=acc.map(([s,b])=>{
    const inner=inset(fold,b,0);
    return inner.map((p,j)=>{
      const t=Math.max(0,Math.min(1,(p.y-hinge)/.74));
      const x=mix(fold[j].x,p.x,t),y=mix(fold[j].y,p.y,t);
      return V(x,hinge+(y-hinge)*along,(.032+(y-hinge)*tilt)*(2*s-1));
    });
  });
  skin(pump,leather,foldRows,{shade:(i,j,v)=>acc[j][2]*(.92+.09*sin(i*.47+j*.16)+.038*sin(i*2.219)+.042*v.x)});
  for(let j of [3,10,17]){
    const row=foldRows[j];
    wire(pump,seam,[...row,row[0]],Z,.013,6,{closed:true});
  }
  function loop(g,m,path,r,n=6){
    wire(g,m,[...path,path[0]],Z,r,n,{closed:true});
  }
  function lily(g,z,scale,metal) {
    // Chased central petal and two split wings, each with a high ridge.
    for(let side=-1;side<=1;side++){
      const outline=side===0?
        [[0,-.187],[.065,-.086],[.071,.023],[.046,.124],[0,.208],[-.046,.124],[-.071,.023],[-.065,-.086]]:
        [[.029,-.193],[.162,-.108],[.199,-.015],[.196,.053],[.216,.107],[.135,.058],[.095,-.052]];
      const shape=smooth(outline.map(([x,y])=>[x*(side||1)*scale,y*scale,z]),18,true).slice(0,-1);
      if(side===-1)shape.reverse();
      const center=V(.136*side*scale,side?-.036*scale:0,z);
      const rows=[[1,0],[.87,.017],[.56,.027],[0,.036]].map(([k,h])=>
        shape.map(p=>p.clone().lerp(center,1-k).setZ(z+h*scale)));
      skin(g,metal,rows,{shade:i=>.94+.23*cos(tau*i/18)});
    }
  }
  for(const sign of [1,-1]){
    const board=part(pump,[0,hinge*(1-along),sign*(.065-hinge*tilt)]);
    board.rotation.order='XYZ';
    board.rotation.x=sign*opening;
    if(sign<0)board.rotation.y=pi;
    skin(board,woodEdge,[inset(shell,.023,-.041),inset(shell,0,-.021),inset(shell,0,.022),inset(shell,.021,.043)],
      {shade:(i,j)=>[.56,.82,1.07,1.55][j]*(.98+.1*sin(i*.38))});
    plate(board,wood,inset(shell,.021,.043));
    plate(board,wood,inset(shell,.023,-.041).reverse());
    // Brass-headed upholstery tacks along both of the leather cuffs.
    const outer=inset(fold,.035,.046),inner=inset(fold,.104,.046);
    skin(board,seam,[outer,inset(fold,.045,.058),inset(fold,.094,.058),inner],{
      shade:(i,j)=>[.63,1.28,1.21,.66][j]});
    loop(board,brass,outer,.014);
    loop(board,gold,inner,.008,5);
    const tackLine=new THREE.CatmullRomCurve3(inset(fold,.068,.057),true);
    for(let i=0;i<24;i++){
      const p=tackLine.getPointAt(i/24);
      if(p.y>1.007) stud(board,brass,p,Z,.024,7);
    }
    // A steel and bronze ferrule bridging the tapered end of each board.
    const tip=contour([[.12,.754],[.159,.872],[.207,1.005],[.092,1.041]],28);
    const shield=tip.map(p=>V(p.x,p.y+.153*Math.exp(-Math.pow(p.x/.091,2))*(p.y>.98),0));
    skin(board,iron,[inset(shield,0,.032),inset(shield,0,.067),inset(shield,.019,.083)]);
    plate(board,iron,inset(shield,.019,.083));
    loop(board,brass,inset(shield,.016,.081),.013);
    stud(board,gold,[0,1.031,.084],Z,.038);
    for(let k of [-1,1])stud(board,brass,[k*.115,.949,.085],Z,.025);
    const valve=part(board,[0,1.702,.045],Z);
    lathe(valve,bronze,[[0,.329],[.009,.351],[.028,.352],[.044,.324],[.044,0]],40);
    lathe(valve,brass,[[.03,.343],[.043,.35],[.058,.315],[.058,.284],[.044,.266]],40);
    lathe(valve,black,[[.045,.281],[.054,.281],[.054,0]],40);
    bead(valve,gold,.283,.057,.012,.011,36);
    const dial=part(board,[0,1.702,.099]);
    lily(dial,0,1.04,gold);
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      stud(dial,bronze,[.315*sin(a),.315*cos(a),.006],Z,.019,7);
    }
    for(let s of [-1,1]){
      const path=smooth([[s*.032,1.229,.045],[s*.111,1.304,.045],[s*.231,1.36,.045],[s*.341,1.457,.045]],9);
      ribbon(board,brass,path,Z,.011,.038,.003,{h:(_,t)=>.08+1.33*sin(t*pi)});
    }
    // Timber extends inside the winding and each handle ends in a brass cap.
    wrappedGrip(part(board,[0,2.57,0]),.097,.663,6);
    lathe(board,bronze,[[2.869,.078],[2.902,.105],[2.927,.112],[2.952,.101],[2.964,.071],[2.964,0]],16);
    bead(board,gold,.106,2.937,.01,.009,16);
    stud(board,brass,[0,2.961,0],Y,.069,10);
  }
  const pin=part(pump,[0,.816,0],X);
  lathe(pin,bronze,[[-.236,0],[-.236,.072],[.236,.072],[.236,0]],16);
  for(let s of [-1,1]){
    disc(pin,brass,[0,s*.177,0],V(0,s,0),.107,.07,.011,12);
    stud(pin,black,[0,s*.242,0],V(0,s,0),.072,8);
  }

  // Collapse the static parts by finish, preserving UVs and painted colours.
  forge.scale.y=1.093;
  root.updateMatrixWorld(true);
  const batches=new Map();
  root.traverse(o=>{
    if(!o.isMesh)return;
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(o.geometry.applyMatrix4(o.matrixWorld));
  });
  root.clear();
  for(const [m,batch] of batches){
    const geo=mergeGeometries(batch,false);
    geo.scale(.202,.202,.202);
    const result=new THREE.Mesh(geo,m);
    result.name=m.name;
    root.add(result);
    for(const a of batch)a.dispose();
  }
  return root;
}
