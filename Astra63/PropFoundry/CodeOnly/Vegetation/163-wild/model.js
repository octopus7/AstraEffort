import * as THREE from 'three';

// 얽힌 나무뿌리. Ground pivot at the heart of the root network, metres.
export const view = [.29, .71, 1];

const { sin, cos, PI, min, max, pow, abs } = Math;
const tau = PI * 2;
const v = (x=0, y=0, z=0) => new THREE.Vector3(x,y,z);
const c = n => new THREE.Color(n);
const blend = (a,b,t) => a.clone().lerp(b,t);
const limit = n => max(0,min(n,1));
const Y = v(0,1,0), X = v(1);
const spline = points => new THREE.CatmullRomCurve3(points);

export function createProp() {
  const root = new THREE.Group();
  root.name = '얽힌 나무뿌리';
  const batches = [];
  const finish = (name,roughness) => {
    const b = {mat:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide}),
      pos:[],col:[],uv:[],idx:[],seams:[]};
    batches.push(b);
    return b;
  };
  const bark = finish('Chestnut bark and exposed cambium',.82);
  const cut = finish('Fractured heartwood and growth rings',.81);
  const moss = finish('Velvet moss',.97);
  const shoots = finish('Young root suckers',.62);
  function patch(b,n,m,fn,wrap=false) {
    const start = b.pos.length/3;
    for (let j=0;j<=m;j++) {
      for (let i=0;i<=n;i++) {
        const [p,tint] = fn(i/n,j/m,i,j);
        b.pos.push(p.x,max(0,p.y),p.z);
        b.col.push(tint.r,tint.g,tint.b);
        b.uv.push(i/n,j/m);
        if (i<n && j<m) {
          const a=start+j*(n+1)+i,d=a+n+1;
          b.idx.push(a,a+1,d,a+1,d+1,d);
        }
      }
      if (wrap) b.seams.push([start+j*(n+1),start+(j+1)*(n+1)-1]);
    }
  }
  let state = 163;
  function rand() {
    state = (Math.imul(state,1664525)+1013904223)>>>0;
    return state / 4294967296;
  }
  const umber = c(0x402028), cocoa = c(0x59292a), red = c(0x823d24);
  const warm = c(0xb36b36), gold = c(0xe3a95a), sap = c(0xf9c874);
  const fern = c(0x40552a), pea = c(0x9dbd34), lime = c(0xc9dc4f);
  const forest = c(0x1d5536), green = c(0x58a339);

  // A transported frame keeps the helical grain flowing through tight bends.
  const stems=[];
  function branch(pts, {tip=false, n=16, steps=3, scars=6, twist=1.1, patina=.2, knot=0}={}) {
    const path = spline(pts.map(([x,y,z])=>v(x,y,z)));
    const m = (pts.length-1)*steps;
    const phase = rand()*tau;
    const ribs = Math.round(n/4);
    const frames=[];
    const start=bark.pos.length;
    let right;
    for (let j=0;j<=m;j++) {
      const t=j/m,d=path.getTangent(t),p=path.getPoint(t);
      if (!right) right=d.clone().cross(Math.abs(d.y)>.87?X:Y);
      right.addScaledVector(d,-d.dot(right)).normalize();
      const up=d.clone().cross(right).normalize();
      const k=min(pts.length-2,Math.floor(j/steps)),f=j/steps-k;
      const r=pts[k][3]*(1-f)+pts[k+1][3]*f;
      frames.push({p,d,x:right.clone(),y:up,r});
    }
    function skin(u,j,extra=0) {
      const {p,d,x,y,r}=frames[j];
      const t=j/m, a=tau*u;
      const drift = phase+twist*t+.19*sin(7*t+phase);
      const rm = 1+.062*cos(3*a+phase+3*t)+.036*sin(2*a-2*t)+
        .087*cos(ribs*a+.3*sin(11*t+phase))+.022*sin(2*ribs*a+3*t);
      const out=x.clone().multiplyScalar(cos(a+drift)).addScaledVector(y,sin(a+drift));
      const point=p.clone().addScaledVector(out,r*(rm+extra));
      if (tip && j===0) point.addScaledVector(d,r*(.07*sin(3*a)+.062*cos(7*a+phase)+.04*sin(11*a)));
      return [point,out,rm];
    }
    patch(bark,n,m,(u,t,i,j)=>{
      const [p,out,rm]=skin(u,j);
      const streak=.5+.5*cos(tau*ribs*u+.42*sin(8*t+phase));
      const tone=.35+.3*sin(tau*u*3+phase+4*t)+.26*streak;
      let tint=blend(cocoa,warm,limit(tone*.75+.16*out.y+.1));
      tint.lerp(red,.14).lerp(umber,.39*(1-limit(p.y*7)));
      const mossy = patina*limit((out.y-.28)*2)*limit(1.4+.97*sin(t*11+phase)-t*2.5);
      tint.lerp(fern,mossy).multiplyScalar((.50+.45*streak+.12*out.y)*rm);
      if (tip && !j) tint.lerp(gold,.3);
      return [p,tint];
    },true);

    function onRing(angle,j,height) {
      const left = Math.floor(angle*n);
      return skin(left/n,j,height)[0].lerp(skin((left+1)/n,j,height)[0],angle*n-left);
    }
    // Raised flecks follow the exact polygon edges, tapering back into the bark.
    for (let h=0;h<scars;h++) {
      const s = Math.floor(rand()*(m-4)), k=min(m-s,4+Math.floor(rand()*m*.48));
      const u0 = (Math.floor(rand()*n)+.25)/n, same = h%4===0;
      const arc = (.52+rand()*.6)/n;
      patch(bark,3,k,(u,t,i,j)=>{
        const w=pow(sin(PI*t),.73);
        const a=u0+(.39*sin(t*3.9+h)+.47*t)/n;
        const angle=a+(u-.5)*arc*w;
        const p=onRing(angle,s+j,(i===1?.039:.011)*w+.003);
        const out=skin(angle,s+j)[1];
        const low=blend(umber,cocoa,.35+.26*out.y);
        const high=blend(warm,gold,.1+.21*out.y);
        const hue=i===1||same ? high : low;
        return [p,hue.clone().multiplyScalar(.69+.26*out.y+.14*w)];
      });
    }
    if (knot) {
      let best=-10, angle=0;
      for (let i=0;i<n;i++) {
        const o=skin(i/n,knot)[1];
        if (o.z+.32*o.y>best) {
          best=o.z+.32*o.y;
          angle=i/n;
        }
      }
      const rings=[[1,.006,cocoa],[.86,.073,red],[.7,.118,warm],[.54,.101,red],
        [.42,.055,umber],[.25,.063,red],[.01,.048,cocoa]];
      const size = knot===6?.62:.93;
      patch(bark,16,rings.length-1,(u,t,i,j)=>{
        const [r,offset,col]=rings[j], a=tau*u;
        const q=knot+1.87*r*size*sin(a), f=Math.floor(q);
        const w=angle+.067*r*size*cos(a)*(1+.34*sin(a))+.012*t;
        const p=onRing(w,f,offset).lerp(onRing(w,f+1,offset),q-f);
        return [p,col.clone().multiplyScalar(.78+.11*sin(2*a))];
      },true);
    }
    stems.push({start,end:bark.pos.length,frames});
    if (!tip) return;
    const {p,d,x,y,r}=frames[0];
    const rings = [[1,red],[.90,warm],[.82,sap],[.71,gold],[.67,warm],[.62,gold],
      [.45,sap],[.41,warm],[.36,gold],[.24,gold],[.2,warm],[.14,gold],[.001,red]];
    patch(cut,n,rings.length-1,(u,t,i,j)=>{
      const [s,hue]=rings[j],a=u*tau;
      const q=skin(u,0)[0].sub(p).multiplyScalar(s);
      q.addScaledVector(x,.11*r*(1-s)).addScaledVector(y,.05*r*(1-s));
      q.addScaledVector(d,r*(.062*cos(a*3)*s*(1-s)-.035*sin(PI*s)));
      return [q.add(p),hue.clone().multiplyScalar(.94+.07*cos(a+phase))];
    },true);
    for (const a of [.23,.64,.76]) {
      patch(cut,2,4,(u,t)=>{
        const f=.41+.54*t, q=skin(a+(u-.5)*.025*t,0)[0].sub(p).multiplyScalar(f);
        return [q.add(p).addScaledVector(d,-.072*r),cocoa];
      });
    }
  }

  // The broken collar divides into a broad high arch, a low return, and two
  // buttresses. Their outer toes are individually curved and forked.
  branch([[-.39,.855,-.107,.204],[-.34,.58,-.16,.262],[-.13,.57,.035,.213],
    [.075,.56,.14,.164],[.3,.42,.2,.146],[.4,.235,.27,.126],[.53,.126,.36,.111],
    [.74,.066,.29,.068],[.91,.047,.31,.042],[1.12,.018,.435,.019],[1.24,.003,.403,.004]],
    {tip:true,n:28,scars:23,twist:2.35,patina:.44,knot:11});
  branch([[-.35,.5,-.15,.223],[-.465,.48,.074,.197],[-.398,.332,.282,.173],
    [-.18,.244,.424,.147],[.008,.142,.49,.123],[.107,.089,.643,.089],
    [.289,.063,.755,.06],[.525,.033,.69,.034],[.738,.023,.736,.023],[.884,.003,.83,.004]],
    {n:24,scars:19,twist:-2.2,patina:.27,knot:6});
  branch([[-.29,.525,-.19,.213],[-.04,.381,-.303,.183],[.13,.307,-.411,.15],
    [.366,.369,-.435,.135],[.578,.309,-.398,.116],[.748,.125,-.375,.094],
    [.902,.07,-.441,.066],[1.04,.031,-.62,.03],[1.199,.004,-.627,.005]],
    {n:24,scars:12,twist:2.3,patina:.5});
  branch([[-.407,.546,-.18,.202],[-.598,.33,-.227,.177],[-.783,.214,-.12,.143],
    [-.908,.155,.087,.112],[-.897,.067,.31,.078],[-.985,.041,.451,.045],
    [-1.125,.019,.493,.022],[-1.251,.002,.47,.003]],
    {n:20,scars:15,twist:-1.7,patina:.35,knot:7});
  branch([[-.19,.5,-.055,.147],[-.011,.474,.057,.127],[.03,.356,.258,.118],
    [-.083,.312,.453,.095],[-.251,.245,.552,.079],[-.464,.118,.508,.067],
    [-.707,.062,.43,.059],[-.802,.037,.575,.036],[-.825,.016,.701,.017],[-.941,.002,.767,.004]],
    {n:20,scars:12,twist:1.9,patina:.19});
  branch([[-.386,.44,-.226,.162],[-.459,.257,-.402,.124],[-.378,.101,-.512,.096],
    [-.171,.085,-.693,.078],[.081,.052,-.735,.053],[.209,.025,-.808,.027],[.347,.002,-.88,.003]],
    {n:16,scars:8,twist:1.7});
  branch([[.104,.326,-.405,.131],[.199,.158,-.214,.109],[.28,.081,-.028,.074],
    [.49,.084,.069,.069],[.676,.167,.189,.061],[.765,.109,.317,.05],
    [.805,.034,.456,.033],[.935,.003,.573,.004]],{n:16,scars:7,twist:-1.2});
  branch([[-.355,.345,.245,.117],[-.582,.279,.221,.102],[-.704,.19,.172,.083],
    [-.782,.086,.055,.068],[-.961,.049,-.025,.056],[-1.13,.033,-.04,.031],
    [-1.236,.011,-.161,.013],[-1.269,.003,-.251,.003]],{n:16,scars:7});
  branch([[.479,.508,-.336,.087],[.444,.414,-.404,.102],[.395,.349,-.386,.104]],
    {tip:true,n:16,scars:3,steps:4,twist:.35});
  const laterals=[
    [[.371,.248,.283,.083],[.284,.152,.435,.057],[.279,.103,.626,.045],[.367,.117,.745,.038],
      [.343,.043,.855,.029],[.456,.003,.927,.003]],
    [[-.027,.214,.459,.072],[-.196,.111,.591,.061],[-.414,.041,.674,.042],
      [-.559,.031,.774,.026],[-.571,.003,.892,.004]],
    [[.505,.124,.331,.064],[.625,.044,.445,.048],[.705,.039,.552,.034],
      [.979,.014,.644,.016],[1.088,.002,.705,.004]],
    [[.767,.117,-.388,.058],[.873,.074,-.248,.049],[1.006,.035,-.197,.036],
      [1.112,.017,-.02,.021],[1.197,.003,.045,.004]],
    [[-.624,.299,-.218,.088],[-.797,.13,-.365,.072],[-.958,.048,-.487,.048],
      [-1.133,.019,-.448,.023],[-1.217,.003,-.494,.003]],
    [[-.418,.155,-.454,.074],[-.536,.066,-.544,.055],[-.534,.036,-.726,.037],
      [-.731,.018,-.838,.02],[-.8,.003,-.822,.003]],
    [[.417,.339,-.438,.079],[.521,.233,-.599,.057],[.591,.074,-.647,.048],
      [.724,.03,-.779,.032],[.897,.002,-.828,.003]],
    [[-.79,.195,-.112,.061],[-.978,.111,-.209,.054],[-1.097,.045,-.19,.038],
      [-1.229,.018,-.286,.019],[-1.235,.002,-.402,.003]],
    [[-.703,.063,.44,.044],[-.854,.049,.39,.038],[-1.039,.026,.368,.026],
      [-1.19,.003,.247,.003]]
  ];
  for (const toe of laterals) branch(toe,{n:12,scars:3,twist:1.55});
  // Paint soft crevice colour where different root systems meet.
  for (const {start,end,frames} of stems) {
    const occluders=stems.filter(s=>s.frames!==frames).flatMap(s=>s.frames);
    for (let i=start;i<end;i+=3) {
      const x=bark.pos[i],y=bark.pos[i+1],z=bark.pos[i+2];
      let weight=1;
      for (const {p,r} of occluders) {
        const dist=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2;
        if (dist<(r*1.7+.03)**2)
          weight=min(weight,.31+.69*limit((Math.sqrt(dist)-r*.91)/(r*.65+.028)));
      }
      bark.col[i]*=weight;
      bark.col[i+1]*=weight;
      bark.col[i+2]*=.18+.82*weight;
    }
  }

  // Low cushions merging into the bark, warm edges toward the new growth.
  function cushion(p,r) {
    const seed = rand()*tau;
    patch(moss,10,6,(u,t)=>{
      const a=tau*u,lat=(t-.5)*3.137;
      const f=(1+.12*sin(3*a+seed)+.064*cos(5*a+lat*2))*cos(lat);
      const q=p.clone().add(v(r*f*cos(a),r*(.52*sin(lat)+.07*sin(5*a+seed)*f),.84*r*f*sin(a)));
      return [q,blend(fern,pea,pow(t,2)).multiplyScalar(.88+.16*cos(a*3+seed))];
    },true);
  }
  const banks = [
    [-.289,.749,.022,.132],[-.193,.753,.121,.111],[-.105,.74,.128,.09],
    [-.402,.66,.135,.081],[-.457,.635,.145,.057],
    [.39,.476,-.348,.095],[.316,.483,-.365,.077],[.235,.439,-.363,.066],
    [-.775,.318,-.016,.088],[-.862,.281,.05,.072],[-.89,.253,.123,.048],
    [.521,.201,.376,.087],[.626,.162,.349,.074],[.662,.126,.368,.043]
  ];
  for (const [x,y,z,r] of banks) cushion(v(x,y,z),r);
  function sprout(p,s,phase) {
    for (let k=0;k<6;k++) {
      const a=k*2.4+phase, len=(.66+rand()*.52)*s, h=(.54+rand()*.62)*s;
      const d=v(cos(a),0,sin(a)), w=v(-sin(a),0,cos(a));
      patch(shoots,4,6,(u,t)=>{
        const x=u*2-1,breadth=pow(sin(PI*t),.72)*s;
        const q=p.clone().addScaledVector(d,len*t).addScaledVector(w,x*.273*breadth)
          .addScaledVector(Y,h*t+breadth*(.34-.105*abs(x)));
        const tint=blend(forest,k%2?pea:green,t);
        if (!x) tint.lerp(lime,.41*t);
        return [q,tint.multiplyScalar(.95+.2*x)];
      });
    }
  }
  sprout(v(-.222,.748,.119),.147,.81);
  sprout(v(.365,.469,-.36),.092,1.32);
  sprout(v(.565,.178,.364),.092,.3);
  sprout(v(-.821,.287,.061),.082,.91);

  for (const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const norm=g.attributes.normal;
    for (const [i,j] of b.seams) {
      const n=v().fromBufferAttribute(norm,i).add(v().fromBufferAttribute(norm,j)).normalize();
      norm.setXYZ(i,n.x,n.y,n.z);
      norm.setXYZ(j,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name;
    root.add(mesh);
  }
  return root;
}
