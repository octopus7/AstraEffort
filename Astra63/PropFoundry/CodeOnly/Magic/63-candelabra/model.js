import * as THREE from 'three';

// The Count's candelabra. Dimensions below are in decimetres.
export const view = [0.31, 0.245, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'The Count’s candelabra';
  const {sin, cos, PI, pow, abs, atan2, max, min} = Math;
  const tau = PI * 2;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = hex => new THREE.Color(hex);
  const mix = (a,b,t) => a+(b-a)*t;
  const range = (n,f) => Array.from({length:n}, (_,i) => f(i));
  const parts = [];
  function finish(name, color, metalness, roughness, emissive = 0) {
    const material = new THREE.MeshStandardMaterial({
      name, color, metalness, roughness, emissive, vertexColors:true, side:THREE.DoubleSide
    });
    const batch = {material, pos:[], nor:[], col:[], uv:[]};
    parts.push(batch);
    return batch;
  }

  const silver = finish('Moon silver • chased satin', 0xbed1e7,.67,.30);
  const light = finish('Burnished silver high edges', 0xe7eff8,.70,.235);
  const dark = finish('Blue black antiqued silver', 0x455176,.59,.34);
  const web = finish('Tempered silver • wing membrane', 0x596499,.54,.36);
  const gilt = finish('Rolled vermeil borders', 0xefaa54,.67,.28);
  const red = finish('Wine red garnet • table and pavilion', 0xff2554,.22,.17,0x36000a);
  const flash = finish('Garnet fire', 0xffbe99,.12,.18,0x8a1929);
  const wax = finish('Warm ivory beeswax', 0xffffff,0,.52,0x170800);
  const wick = finish('Charred cotton braid', 0x381b27,.01,.82);
  const flame = finish('Amber mantle', 0xff9728,0,.76,0xff4405);
  const heart = finish('Luminous flame heart', 0xffe799,0,.7,0xffc33f);

  // The lathed, chased and organic surfaces share this strip builder. Each
  // longitudinal seam gets a UV split and continuous geometric normals.
  function surface(m, rings, shade=1, flat=false, loop=true) {
    const n = rings[0].length, h = rings.length, end = loop ? n : n-1;
    const normals = flat ? null : rings.map((ring,j)=>ring.map((p,i)=>{
      const next = ring[(i+1)%n] || p;
      const u = (i===n-1 && !loop ? p : next).clone().sub(!i&&!loop?p:ring[(i+n-1)%n]);
      const v = rings[min(h-1,j+1)][i].clone().sub(rings[max(j-1,0)][i]);
      return u.cross(v).normalize();
    }));
    const tone = (i,j,k) => typeof shade === 'function' ? shade(i,j,k) : shade;
    function put(i,j,fn,col) {
      const a = i%n;
      const p = rings[j][a], v = fn || normals[j][a];
      const c = col ?? tone(a,j,0);
      m.pos.push(p.x*.1,p.y*.1,p.z*.1);
      m.nor.push(v.x,v.y,v.z);
      if (typeof c === 'number') m.col.push(c,c,c);
      else m.col.push(c.r,c.g,c.b);
      m.uv.push(i/end,j/(h-1));
    }
    for(let j=0;j<h-1;++j) for(let i=0;i<end;++i) {
      const b=(i+1)%n;
      let f, g, cf, cg;
      if(flat) {
        const a = rings[j][i], d = rings[j+1][b];
        f = rings[j][b].clone().sub(a).cross(rings[j+1][i].clone().sub(a)).normalize();
        g = rings[j+1][i].clone().sub(d).cross(rings[j][b].clone().sub(d)).normalize();
        cf=tone(i,j,0); cg=tone(i,j,1);
      }
      put(i,j,f,cf);put(i+1,j,f,cf);put(i,j+1,f,cf);
      put(i+1,j+1,g,cg);put(i,j+1,g,cg);put(i+1,j,g,cg);
    }
  }
  function circle(n,fn) { return range(n,i=>fn(i*tau/n,i)); }
  // Profile rows are [height, radius, value, flute relief, twist, scallop].
  function turn(m,x,y,z,rows,n=32,k=0) {
    function wave(i,j){return cos(k*(tau*i/n+(rows[j][4]||0)));}
    surface(m,rows.map(([dy,r,_,flute=0,twist=0,rise=0],j)=>circle(n,(a,i)=>{
      const s=wave(i,j), rr=r*(1+flute*s);
      return V(x+rr*sin(a),y+dy+rise*s,z+rr*cos(a));
    })),(i,j)=>(rows[j][2]??1)*(1-(1-wave(i,j))*abs(rows[j][3]||0)*1.48));
  }
  function bead(m,p,r,ry=r,rz=r,n=12) {
    const rows=range(9,j=>{
      const a = PI*(j/8-.5)*.999;
      return circle(n,b=>V(p.x+r*cos(a)*sin(b),p.y+ry*sin(a),p.z+rz*cos(a)*cos(b)));
    });
    surface(m,rows,(_,j)=>.69+.05*j);
  }
  function mould(m,x,y,z,r,h,w=h,n=28) {
    const rows=range(9,j=>{
      const a=(j/8-.5)*PI*1.35;
      return [h*sin(a),r+w*cos(a),.85+.15*cos(a)];
    });
    turn(m,x,y,z,rows,n);
  }
  function spline(coords,steps) {
    const p=coords.map(q=>V(...q)), out=[];
    for(let i=0;i<p.length-1;i+=3){
      const c = new THREE.CubicBezierCurve3(...p.slice(i,i+4));
      const q=c.getPoints(Array.isArray(steps)?steps[i/3]:steps);
      out.push(...(i?q.slice(1):q));
    }
    return out;
  }
  function frame(path,i,guide) {
    const t=path[min(i+1,path.length-1)].clone().sub(path[max(0,i-1)]).normalize();
    const u=t.clone().cross(guide).normalize();
    const v=u.clone().cross(t).normalize();
    return [u,v];
  }
  function sweep(m,path,profile,width,guide=V(0,0,1),value=1) {
    const rows=path.map((p,j)=>{
      const [u,v]=frame(path,j,guide);
      const r=typeof width==='number'?width:width(j/(path.length-1));
      return profile.map(([a,b])=>p.clone().addScaledVector(u,a*r).addScaledVector(v,b*r));
    });
    surface(m,rows,(i,j)=>(profile[i][2]??1)*(typeof value==='number'?value:value(j/(path.length-1))));
  }
  function tube(m,path,width,n=9,guide,depth=1) {
    sweep(m,path,circle(n,a=>[sin(a),cos(a)*depth,.93+.07*cos(2*a)]),width,guide);
  }
  function band(m,path,t,r,length) {
    const i=Math.round((path.length-1)*t), p=path[i];
    const v=path[min(path.length-1,i+1)].clone().sub(path[max(i-1,0)]).normalize();
    const line=[-.5,-.38,-.31,.3,.38,.5].map(u=>p.clone().addScaledVector(v,u*length));
    tube(m,line,u=>r*[.83,.98,1,1,.98,.83][Math.round(u*5)],16);
  }
  function loop(m,p,w,h,r,angle=0) {
    const path=range(25,j=>{
      const a=j*tau/24;
      return V(p.x+w*cos(angle)*sin(a),p.y+h*cos(a),p.z-w*sin(angle)*sin(a));
    });
    tube(m,path,r,8,V(sin(angle),0,cos(angle)));
  }
  // A ridged section with dark chiseled channels on either side of the spine.
  const half=[ [0,1,1.16],[.29,.84,.86],[.44,.65,.37],[.54,.65,.42],
    [.64,.83,1.17],[.76,.79,1.2],[.98,.43,.8],[1,0,.72],
    [.98,-.43,.8],[.76,-.79,1.2],[.64,-.83,1.17],[.54,-.65,.42],
    [.44,-.65,.37],[.29,-.84,.86] ];
  const chased=half.concat(half.map(([x,z,b])=>[-x,-z,b]));

  // Lobed foot and the chased spindle.
  function pedestal(){
    turn(silver,0,0,0,[
      [.11,.002,.46],[.11,.54,.52,.02],[.065,.86,.63,.04],[.02,.96,.58,.06],
      [0,1.22,.62,.075],[.015,1.30,.75,.075],[.066,1.36,.97,.075],[.125,1.37,1.2,.075],
      [.163,1.32,1,.075],[.185,1.24,.61,.07],[.22,1.21,.4,.07],[.275,1.2,.58,.07],
      [.302,1.25,.85,.07],[.336,1.3,1.08,.07],[.39,1.29,1.12,.075],
      [.446,1.24,.9,.08],[.452,1.14,.58,.085],[.56,1.0,.73,.1],
      [.68,.81,1,.115],[.87,.62,1.16,.09],[1.10,.472,.95,.065],
      [1.26,.409,.61,.04],[1.36,.39,.46],[1.43,.32,.6]
    ],72,6);
    turn(gilt,0,0,0,[[.195,1.19,.55,.072],[.205,1.25,1,.072],[.233,1.269,1.18,.072],
      [.259,1.25,1,.072],[.281,1.188,.55,.072]],60,6);
    for(let j=0;j<6;j++){
      const a=j*tau/6;
      const p=[[1.29,.389,.015],[1.19,.552,.15],[1.02,.64,.24],[.82,.792,.2],
        [.62,.96,.104],[.476,1.161,.038],[.44,1.258,.008]];
      const rows=p.map(([r,y,w])=>[-1,-.84,-.62,-.12,0,.12,.62,.84,1].map(u=>{
        const b=a+u*w/r, s = (1-abs(u)), q=r+.048*s;
        return V(q*sin(b),y+.061*s,q*cos(b));
      }));
      surface(dark,rows,i=>[.82,1.7,.9,.68,1.25,.68,.9,1.7,.82][i],false,false);
      const axis=V(cos(a),0,-sin(a));
      const spine=rows.map(row=>row[4]);
      tube(light,spine,t=>.008+.027*sin(t*PI),7,axis);
      for(const i of [0,8])tube(silver,rows.map(q=>q[i]),t=>.008+.021*sin(t*PI),7,axis);
    }
    turn(dark,0,0,0,[[1.18,.378],[1.34,.41,.74],[1.52,.34,.77],[1.68,.364,.73,.04],
      [1.87,.266,1,.08,.03],[2.14,.21,.85,.08,.16],[2.44,.224,1,.08,.29],
      [2.72,.29,.8,.055,.40],[2.93,.35,.66],[3.09,.34],[3.21,.26]],40,8);
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      const list=[[1.57,.34,.0],[1.72,.335,.0],[1.87,.268,-.03],[2.14,.216,-.16],
        [2.44,.224,-.29],[2.72,.288,-.40],[2.91,.35,-.4]];
      tube(silver,list.map(([y,r,b])=>V(r*sin(a+b),y,r*cos(a+b))),t=>.041+.018*cos(t*tau),8);
    }
    turn(silver,0,0,0,[[1.22,.36,.61],[1.31,.45,.7],[1.38,.454,.7],
      [1.414,.516,1],[1.48,.543,1.1],[1.541,.52,.8],[1.57,.43,.62],[1.62,.365,.66],
      [1.69,.365,.8],[1.77,.256,.9]],40,8);
    mould(light,0,1.266,0,.46,.045);
    mould(gilt,0,1.377,0,.48,.048);
    mould(gilt,0,1.64,0,.398,.052);
    turn(silver,0,0,0,[[2.71,.266,.7],[2.78,.32,1],[2.88,.314,.58],
      [2.96,.432,.9,.04],[3.1,.52,1,.068],[3.25,.549,1.15,.055],
      [3.39,.49,.94,.05],[3.46,.371,.65],[3.56,.394,.87],[3.86,.315,.6],
      [4.21,.328,.86],[4.62,.36,.64],[4.87,.25,.96],[5.19,.193,1,.065],
      [5.57,.167,.79,.085],[5.88,.212,.96,.075],[6.06,.323,1,.05],
      [6.148,.329,.74],[6.25,.293,.62],[6.43,.19,.93]],40,8);
    for (const [y,r,w,m] of [[2.79,.357,.064,light],[2.893,.393,.052,gilt],
      [3.49,.451,.068,gilt],[3.605,.38,.046,light],[4.99,.244,.045,gilt],
      [5.96,.31,.045,gilt],[6.132,.34,.056,light],[6.23,.31,.044,gilt]]){
      mould(m,0,y,0,r,w);
    }
    // Lancets around the central joint repeat the recessed metalwork on the foot.
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      const cuts=[[2.964,.44,.017],[3.06,.496,.132],[3.168,.536,.214],
        [3.243,.549,.223],[3.328,.519,.164],[3.437,.426,.024]];
      const rows=cuts.map(([y,r,w])=>[-1,-.82,-.47,0,.47,.82,1].map(u=>{
        const b=a+w*u, q=r*(1+.062*cos(8*b))+.017+.021*abs(u);
        return V(q*sin(b),y,q*cos(b));
      }));
      surface(dark,rows,i=>[2,1.54,.82,.56,.82,1.54,2][i],false,false);
      for(const i of [0,6]){
        tube(light,rows.map(row=>row[i]),t=>.008+.013*sin(t*PI),6);
      }
    }
  }

  // The links alternate planes. The pear drops have a twisted girdle so
  // individual triangular facets catch quite different swatches of light.
  function pendant(x,y,z,s) {
    const at=dy=>V(x,y+dy*s,z);
    loop(gilt,at(-.259),.102*s,.151*s,.031*s,.15);
    loop(light,at(-.46),.084*s,.122*s,.0275*s,1.08);
    const base=y-.568*s;
    turn(gilt,x,base,z,[
      [-.172*s,.147*s,.63,.06,0,.035*s],[-.121*s,.145*s,1.04,.09],
      [-.092*s,.133*s,1.1],[-.064*s,.084*s,.72],[-.013*s,.106*s,1.05],
      [.047*s,.071*s,1],[.062*s,.004,.72]
    ],24,6);
    const cuts=[[-.956,.008,0],[-.772,.121,.29],[-.497,.249,0],
        [-.405,.25,0],[-.202,.143,.29],[-.083,.072,0]];
    const rows=cuts.map(([dy,r,d])=>circle(10,a=>
      V(x+s*r*sin(a+d),base+s*dy,z+s*r*cos(a+d))));
    const hues=[0x5e0d19,0xfa7c40,0x901832,0xffc8a0,0xbb2038,
      0x670715,0xff5833,0xdb282f,0xfff7ee,0xa73342].map(C);
    surface(red,rows,(i,j,k)=>hues[(i*3+j*5+k*(j+1))%10],true);
    turn(gilt,x,base,z,[[-.97*s,.006,.61],[-.93*s,.058*s,1],[-.86*s,.085*s,1.07,.01,0,.024*s],
      [-.889*s,.041*s,.6]],18,6);
    bead(flash,V(x+.084*s,base-.338*s,z+.202*s),.019*s,.059*s,.015*s,7);
  }
  function arm(side,outer,x,y,z) {
    const bend=(q,n)=>spline(q.map(([a,b,d])=>[a*side,b,d]),n);
    if(outer) {
      const main=bend([[.18,3.24,0],[.83,3.24,0],[.65,2.416,-.065],[1.597,2.416,-.09],
        [2.91,2.416,-.14],[2.51,y,-.18],[abs(x),y,z]],[15,25]);
      sweep(silver,main,chased,t=>.191-.08*sin(t*PI)+.041*pow(sin(t*PI*2),2),
        undefined,t=>.8+.24*sin(PI*t));
      band(gilt,main,.142,.241,.095);
      band(gilt,main,.424,.151,.081);
      band(gilt,main,.643,.168,.097);
      const volute=bend([[2.491,2.937,-.11],[2.902,3.453,-.135],[3.55,3.568,-.15],[3.55,3.063,-.16],
        [3.55,2.67,-.17],[3.023,2.712,-.17],[3.052,3.004,-.16],
        [3.062,3.161,-.16],[3.254,3.175,-.16],[3.277,3.031,-.16]],[13,11,8]);
      tube(silver,volute,t=>.096-.058*t,10,undefined,1.13);
      bead(gilt,volute.at(-1),.085,.097,.093,10);
      const thorn=bend([[1.34,2.446,-.063],[1.5,2.548,-.1],[1.593,2.968,-.09],[1.38,3.17,-.07]],11);
      sweep(silver,thorn,chased,t=>.016+.117*pow(1-t,.72)+.04*sin(PI*t),undefined,t=>.64+.49*t);
    } else {
      const upper=bend([[.159,3.735,.035],[.692,3.73,.043],[.698,3.401,.08],[1.033,3.498,.14],
        [1.754,3.711,.246],[1.392,y,.237],[abs(x),y,z]],[12,21]);
      sweep(silver,upper,chased,t=>.165-.058*sin(t*PI)+.026*pow(sin(t*PI*2),2));
      band(gilt,upper,.21,.199,.094);
      band(gilt,upper,.47,.148,.086);
      band(gilt,upper,.85,.189,.088);
    }
    pendant(x,y,z,outer?1.045:.916);
  }
  const settings = [
    [-4.26,4.95,-.177,1.795,.362],[-2.13,5.93,.238,1.665,.34],
    [0,6.936,0,1.919,.377],[2.13,5.93,.238,1.808,.345],[4.26,4.95,-.177,1.62,.362]
  ];
  // A turned knop, a scalloped dish and a second, tighter wax socket.
  function sconce(x,h,z,r,center) {
    turn(silver,x,h,z,[
      [-.84,.003,.46],[-.808,.11,.66],[-.729,.177,.75,.06],[-.643,.223,1.03,.064],
      [-.576,.215,1.1,.055],[-.516,.141,.83],[-.44,.131,.72],[-.378,.178,.79],
      [-.351,.255,.62],[-.299,.349,.6,.02],[-.243,.441,.99,.052,0,.016],
      [-.195,.543,1.2,.035,0,.027],[-.15,.584,.92,.026,0,.015],[-.133,.606,.78],
      [-.093,.614,.75],[-.046,.616,.63],[-.032,.657,1],[-.008,.673,1.19],
      [.036,.663,1.07],[.064,.633,.9],[.051,.596,.77],[.007,.566,.7],
      [-.034,.493,.63],[-.063,.38,.57],[-.063,.008,.46]
    ],36,9);
    mould(gilt,x,h-.44,z,.172,.047,.044,22);
    mould(gilt,x,h-.104,z,.617,.035,.038,32);
    turn(dark,x,h,z,[[-.062,r+.027,.66],[-.023,r+.082,.79],[.042,r+.099,.92],
      [.082,r+.082,1.05],[.135,r+.048,1.28],[.208,r+.042,.86],
      [.237,r+.055,.97],[.255,r+.071,1.13],[.29,r+.048,1],[.29,r-.016,.8]],28);
    mould(gilt,x,h+.251,z,r+.05,.047,.04,28);
    if(center) mould(gilt,x,h-.724,z,.193,.034,.028,18);
  }

  function wing(side,front) {
    const q=(x,y,z)=>V(side*x,y,front*z);
    const bone=(arr,n)=>spline(arr.map(([x,y,z])=>[side*x,y,front*z]),n);
    const pivot=q(.612,4.889,.148);
    const edges=[
      [[.138,4.574,.192],[.181,4.423,.185],[.157,4.188,.157],[.233,3.991,.094]],
      [[.233,3.991,.094],[.379,4.398,.08],[.688,4.369,.06],[.736,4.063,.086]],
      [[.736,4.063,.086],[.791,4.535,.074],[1.047,4.568,.056],[1.162,4.352,.07]],
      [[1.162,4.352,.07],[1.132,4.825,.05],[1.391,4.849,.03],[1.454,5.31,.022]],
      [[1.454,5.31,.022],[1.229,5.155,.061],[.929,5.272,.111],[.612,4.889,.148]]
    ];
    edges.forEach((e,j)=>{
      const edge=bone(e,10);
      const panel=range(6,r=>edge.map((p,i)=>{
        const t=.007+.993*r/5;
        const v=pivot.clone().lerp(p,t);
        v.z+=front*(.05*sin(t*PI)-.113*sin(i/10*PI)*sin(t*2.58));
        return v;
      }));
      surface(web,panel,(i,k)=> (.63+.59*sin(i/10*PI))*(.51+.15*k),false,false);
      if(j>0&&j<4) {
        const rim=edge.map(v=>V(v.x,v.y,0));
        if(front===1)tube(dark,rim,t=>mix(e[0][2],e[3][2],t)+.014,8);
        tube(silver,edge,t=>.018+.013*sin(t*PI),7);
      }
      if(j===1||j===2||j===3) {
        const strut=panel.map(row=>row[0]);
        tube(light,strut,t=>.059-.037*t,8);
      }
    });
    const spar=bone([[.149,4.502,.21],[.35,4.716,.216],[.431,4.674,.18],[.612,4.889,.148],
      [.929,5.272,.111],[1.229,5.155,.061],[1.459,5.315,.022]],[7,12]);
    sweep(light,spar,chased,t=>.015+.111*pow(1-t,.64));
    tube(silver,bone([[.538,4.827,.147],[.645,4.954,.154],[.53,5.082,.135],[.492,5.132,.08]],8),
      t=>.004+.073*(1-t),8);
    bead(gilt,q(.623,4.918,.241),.061,.061,.043,9);
  }
  function brooch(front) {
    // The same die strikes the chest on the obverse and reverse.
    const q=(x,y,z)=>V(front*x,y,front*z);
    const contour=[[0,.474],[-.296,.352],[-.445,.162],[-.331,-.156],[0,-.579],
      [.331,-.156],[.445,.162],[.296,.352]];
    const inset=(m,outline,y,rows,hues)=>{
      const rings=rows.map(([s,z])=>outline.map(([x,b])=>q(x*s,y+b*s,z)));
      surface(m,rings,hues||((i,j,k)=>rows[j][2]*(1-.1*k+.09*sin(i*3.9))),true);
    };
    inset(silver,contour,4.204,[[.68,.05,.59],[1.01,.203,.88],[1.04,.324,1.2],
      [.968,.427,.8],[.824,.421,.41],[.74,.387,.66]]);
    inset(gilt,contour,4.204,[[.842,.414,.71],[.859,.464,1.06],[.781,.489,1.23],
      [.724,.47,.63],[.689,.446,.77]]);
    const palette=[0xffb2a1,0xb6276d,0x720812,0xf74e3a,0xff8474,0x670929,0xa05b83,0xffb6cc,
      0xffebd0,0xfa9090,0xb13845,0x451021,0x940b22,0xf96768,0xfa9392,0xbf465a].map(C);
    inset(red,contour,4.204,[[.738,.446],[.715,.503],[.406,.659],[.002,.664]],
      (i,j,k)=>j===2?C(0xe73861):palette[i+k*8]);
    const mask=[[0,.214],[-.161,.178],[-.269,.05],[-.221,-.122],[0,-.302],
      [.221,-.122],[.269,.05],[.161,.178]];
    inset(dark,mask,4.833,[[.81,.124,.6],[1,.339,.91],[.862,.444,1.22],[.007,.565,1.5]]);
    for(const sign of [-1,1]){
      const bone=(arr,n)=>spline(arr.map(([x,y,z])=>[front*sign*x,y,front*z]),n);
      const ear=bone([[.124,4.869,.283],[.255,4.97,.33],[.291,5.152,.288],[.244,5.335,.223]],8);
      sweep(silver,ear,chased,t=>.007+.11*(1-t)+.031*sin(PI*t));
      const eye=bone([[.023,4.754,.537],[.079,4.763,.536],[.16,4.778,.51],[.17,4.836,.464]],6);
      tube(red,eye,t=>.006+.039*sin(t*PI),8);
      const brow=bone([[.002,4.793,.554],[.089,4.845,.534],[.22,4.856,.475],[.256,4.949,.36]],7);
      tube(light,brow,t=>.016+.034*sin(PI*t),8);
      const whisker=bone([[.13,4.664,.43],[.235,4.582,.379],[.406,4.569,.352],[.443,4.431,.306]],9);
      tube(silver,whisker,t=>.009+.065*(1-t),8);
    }
    bead(dark,q(0,4.704,.537),.067,.089,.044,9);
    bead(flash,q(-.138,4.343,.633),.025,.043,.017,7);
    bead(gilt,q(0,3.737,.414),.052,.052,.05,9);
  }

  function candle(x,h,z,H,r,id) {
    const phase=id*1.793, y=h+H;
    const melt=range(7,j=>({
      a:phase+tau*j/7+.11*sin(j*2.14+phase),
      w:.19+.096*(.5+.5*cos(j*2.3+phase)),
      len:(.205+.691*pow(.5+.5*sin(j*2.024+phase+.49),1.36))
    }));
    if(id===2){
      melt[3].len=1.037; melt[3].w=.261;
      melt[0].len=.84;
    }
    const paint=[0xa3634b,0xc48a62,0xd7aa83,0xf3d5ad,0xffe1b2,0xffd298,
      0xca8461,0xde9e71,0xffdfae,0xffeac0,0xffe7b7,0xffce83,
      0xffb554,0xff9d34,0xff8625,0xffb73b].map(C);
    const n=64;
    const outside=a=>r*(1+.016*sin(3*a+phase)+.009*cos(7*a-phase));
    const crest=a=>.051*sin(a*3+phase)+.033*cos(5*a+phase)+.034*sin(a+phase);
    const ribs=circle(n,a=>{
      const R=outside(a),lip=crest(a);
      let spill=.13+.034*sin(4*a-phase)+.027*cos(7*a+phase), bulge=0;
      for(const d of melt) {
        const u=abs(atan2(sin(a-d.a),cos(a-d.a)))/d.w;
        if(u<1.54) {
          const f=.5+.5*cos(PI*u/1.54);
          spill+=(.076+d.len*.117)*f;
          bulge+=.061*f;
        }
      }
      const low=min(lip-.132,-spill);
      const levels=[
        [.153-H,.943],[.284-H,.97],[.414-H,.996],[(.41-H+low)*.5,.995],
        [low-.054,1],[low-.027,1],[low-.008,1.004],
        [low+.011,1.067+bulge],[low+.046,1.098+bulge],
        [mix(low,lip,.55),1.061+bulge*.78],[lip-.06,1.081],
        [lip-.012,1.043],[lip+.009,.943],[lip*.75-.021,.753],
        [lip*.09-.081,.523],[-.082,.008]];
      return levels.map(([d,s])=>V(x+R*s*sin(a),y+d,z+R*s*cos(a)));
    });
    const tones=range(n,i=>.962+.038*sin(3*tau*i/n+phase));
    surface(wax,paint.map((_,j)=>ribs.map(q=>q[j])),(i,j)=>paint[j].clone().multiplyScalar(tones[i]));
    // Separate ribbons of cooling wax have a pinched neck, a heavy rounded
    // end and an irregular root embedded in the soft upper cuff.
    const syrup=[0xbc7248,0xe7a36b,0xffcea0,0xffe7c0,0xffedc2,
      0xffe0aa,0xffdba4,0xffe8b8,0xffeab6,0xffd38a,0xffc580].map(C);
    melt.forEach(({a,w,len},j)=>{
      const width=w*.319, top=crest(a)-.042, bottom=-.085-len, L=top-bottom;
      const drift=.064*sin(j*16.23+phase), swell=min(width*.99,L*.175);
      const section=[[0,.037,.04],[.18*swell,.534,.536],[.47*swell,.846,.862],
        [swell,1,1],[1.55*swell,.89,.93],[mix(swell,L,.32),.64,.65],
        [mix(swell,L,.61),.636,.66],[L*.808,.899,.84],
        [L*.893,1.18,.946],[L*.938,1.044,.651],[L,.73,.392]];
      const rows=section.map(([u,size,depth])=>circle(12,b=>{
        const t=u/L;
        const theta=a+drift*cos(t*3.92)+width*size*sin(b)/r;
        const rad=outside(theta)*(.986+.017*sin(PI*t))+.072*cos(b)*depth;
        return V(x+sin(theta)*rad,y+bottom+u,z+cos(theta)*rad);
      }));
      surface(wax,rows,(i,k)=>syrup[k].clone().multiplyScalar(.926+.074*cos(i*tau/12)));
    });
    const stem=spline([[x,y-.102,z],[x-.016,y+.081,z],[x+.086,y+.102,z],[x+.064,y+.233,z]],8);
    tube(wick,stem,t=>.029-.013*t,8);
    const s=[.984,.87,1.095,1.018,.915][id], drift=[.81,1.28,1.04,.77,1.29][id];
    // A broad amber envelope with a smaller, bright lobe on either face.
    const mantle=[[.065,.028,.01],[.105,.042,.105],[.186,.051,.179],
      [.294,.04,.218],[.413,.008,.201],[.513,-.03,.162],
      [.628,-.039,.129],[.76,.003,.085],[.867,.091,.033],[.997,.131,.002]];
    const core=[[.089,.039,.009,.088],[.119,.041,.071,.12],[.195,.043,.112,.151],
      [.282,.03,.128,.153],[.369,.006,.105,.16],[.454,-.023,.066,.167],
      [.552,-.056,.025,.155],[.633,-.049,.002,.127]];
    function fire(m,rows,side,n) {
      surface(m,rows.map(([dy,dx,w,offset=0])=>circle(n,a=>{
        const u=w*sin(a), v=w*cos(a)*(side?.59:.86)+side*offset;
        return V(x+s*(dx*drift+u*.958+v*.287),y+dy*s,z+s*(v*.958-u*.287));
      })),(i,j)=>.51+.45*sin(j*PI/(rows.length-1)));
    }
    fire(flame,mantle,0,19);
    for(const side of [-1,1])fire(heart,core,side,13);
  }

  pedestal();
  for(const f of [-1,1]){
    for(const side of [-1,1])wing(side,f);
    brooch(f);
  }
  settings.forEach(([x,h,z,H,r],id)=>{
    if(x)arm(Math.sign(x),abs(x)>3,x,h-.62,z);
    sconce(x,h,z,r,id===2);
    candle(x,h,z,H,r,id);
  });

  for (const {material,pos,nor,col,uv} of parts) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=material.name;
    root.add(mesh);
  }
  return root;
}
