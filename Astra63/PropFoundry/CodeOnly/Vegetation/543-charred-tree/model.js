import * as THREE from 'three';

// 탄화 수목. The root collar sits at the local origin.
export const view = [.29,.217,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=x=>new THREE.Color(x);
const {sin,cos,PI}=Math;
const tau=2*PI;
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;

// A black-body colour ramp, addressed by residual heat at each vertex.
// Only the recessed cracks and exposed cross sections carry emissive colour.
function cinders() {
  const stops=[[0,0],[.17,0x260508],[.32,0x7d0c00],[.47,0xdb1d00],
    [.61,0xff4200],[.8,0xff7e0e],[.93,0xffb837],[1,0xffdf7d]];
  const data=new Uint8Array(128*4);
  for(let i=0;i<128;i++) {
    const a=i/127;
    const hi=stops.findIndex(([u])=>u>=a);
    const [s,x]=stops[Math.max(0,hi-1)], [e,y]=stops[hi];
    const tint=C(x).lerp(C(y),(a-s)/(e-s||1)).convertLinearToSRGB();
    data.set([tint.r*255,tint.g*255,tint.b*255,255],i*4);
  }
  const tex=new THREE.DataTexture(data,128,1,THREE.RGBAFormat);
  tex.minFilter=tex.magFilter=THREE.LinearFilter;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.name='Cooled soot to incandescent heartwood';
  tex.needsUpdate=true;
  return tex;
}

function fireScale() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  let key=98105;
  const r=()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296);
  c.fillStyle='#c3b7b0';
  c.fillRect(0,0,1024,1024);
  // Long, pale splinters sit over a broken network of short transverse checks.
  for(let j=0;j<330;j++) {
    const x=r()*1024,y=r()*1024-80,w=9+41*r(),h=59+r()*248;
    c.beginPath();c.moveTo(x,y);
    c.lineTo(x+w*.57,y+h*.157);c.lineTo(x+w*.72,y+h*.589);
    c.lineTo(x+w*.34,y+h*.86);c.lineTo(x+w*.19,y+h);
    c.lineTo(x-w*.22,y+h*.441);c.closePath();
    c.fillStyle=j%3===0?'rgba(255,246,224,.27)':'rgba(65,57,75,.128)';
    c.fill();
  }
  for(let i=0;i<62;i++) {
    let x=1024*r();
    let y=-130+r()*165;
    const w=14+r()*39;
    while(y<1024) {
      const h=28+96*r();
      const shift=17*r()-8;
      const pts=[[x,y],[x+w*.92,y-h*.114],[x+w*1.22,y+h*.281],
        [x+w*.76+shift,y+h*.91],[x+w*.31+shift,y+h],[x+shift,y+h*.6]];
      c.beginPath();for(const p of pts) c.lineTo(...p);c.closePath();
      c.fillStyle=r()>.54?'rgba(243,235,218,.18)':'rgba(51,48,56,.17)';
      c.fill();
      if(r()>.42) {
        c.beginPath();c.moveTo(...pts[5]);c.lineTo(...pts[0]);c.lineTo(...pts[1]);
        c.lineTo(x+3,y+3);c.closePath();
        c.fillStyle='rgba(37,30,40,.50)';c.fill();
        c.beginPath();c.moveTo(x+4,y+4);c.lineTo(x+10,y+18);
        c.lineTo(x+shift+5,y+h*.74);c.closePath();
        c.fillStyle='rgba(255,249,236,.47)';c.fill();
      }
      x+=shift;y+=h;
    }
  }
  for(let i=0;i<320;i++) {
    const x=1024*r(),y=1024*r(),w=1+r()*7,h=11+r()*62;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+h*.71);c.lineTo(x+w*.51,y+h);
    c.closePath();
    c.fillStyle=i%2?'rgba(255,244,217,.32)':'rgba(33,29,36,.26)';c.fill();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.name='Carbonised scales and ash-white slivers';
  return map;
}

export function createProp() {
  const tree=new THREE.Group();
  tree.name='탄화 수목';
  let state=543903;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const heatMap=cinders();
  heatMap.channel=1;
  const batches=[];
  function batch(name,roughness) {
    const material=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
      emissive:0xffffff,emissiveMap:heatMap,emissiveIntensity:1.62});
    const b={material,pos:[],col:[],wind:[],uv:[],heat:[],idx:[]};
    batches.push(b);
    return b;
  }
  const wood=batch('Crazed charcoal | banked embers',.866);
  wood.material.map=fireScale();
  const core=batch('Exposed heartwood | burning splinters',.692);
  const cracks=batch('Charred plate edges | hairline fissures',.84);
  function vertex(b,p,c,h,f,t,u=.5) {
    const i=b.pos.length/3;
    b.pos.push(p.x,p.y,p.z);
    b.col.push(c.r,c.g,c.b);
    b.wind.push(clamp(f));
    b.heat.push(.004+clamp(h)*.992,t);
    b.uv.push(u,t);
    return i;
  }
  function bridge(b,row,next,closed=true) {
    const n=row.length;
    for(let i=0;i<n-(closed?0:1);i++) {
      const k=(i+1)%n;
      b.idx.push(row[i],row[k],next[i],row[k],next[k],next[i]);
    }
  }
  function disk(b,row,center,top=true) {
    for(let i=0;i<row.length;i++) {
      const j=(i+1)%row.length;
      if(top) b.idx.push(center,row[i],row[j]);
      else b.idx.push(center,row[j],row[i]);
    }
  }
  const palette=[0x494651,0x514b50,0x323340,0x393944,0x645953,0x514b57,0x464654,0x343748];
  // Branch frames are parallel-transported from fork to tip. The deep grooves
  // between bark plates follow this grain instead of cutting across a bend.
  function branch(path,lanes,baseWind,tipWind,fire,split=false,kind='limb') {
    const trunk=kind==='trunk', root=kind==='root', twig=kind==='twig';
    const points=path.map(q=>V(q[0],q[1],q[2]));
    const last=points.length-1, seed=rnd()*tau;
    const rib=trunk?6:(lanes>=5?5:(twig?1:3));
    const n=lanes*rib;
    const end=points[last], endRadius=path[last][3];
    let front=V(.26,0,1).normalize(), prevAxis;
    const frames=[], rows=[], surf=[];
    const hues=Array.from({length:lanes},()=>C(palette[Math.floor(rnd()*palette.length)]));
    const ignition=Array.from({length:lanes},(_,i)=>i===0?1:.18+.7*rnd());
    const rough=Array.from({length:lanes},()=>rnd()-.5);
    const broken=Array.from({length:lanes},(_,i)=>split?(.32+1.29*rnd()+(i===2?1.45:0)):0);
    const mainFire=[.12,.49,.71,.084,.72,1,.94,.585,.94,.947,.49,.17,.68,.888,.53,.13,.49,.65,.74];
    for(let j=0;j<=last;j++) {
      const p=points[j], r=path[j][3], t=j/last;
      const axis=points[Math.min(last,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize();
      if(trunk&&j===0) axis.set(0,1,0);
      if(prevAxis) front.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(prevAxis,axis));
      const side=axis.clone().cross(front).normalize();
      front=side.clone().cross(axis).normalize();
      prevAxis=axis;
      const wind=mix(baseWind,tipWind,t*t*(2-t));
      const frame={p,axis,side,front,r,wind};
      frames.push(frame);
      const step=tau/lanes;
      const groove=[], row=[], samples=[];
      for(let k=0;k<lanes;k++) {
        const twist=(trunk?.26*sin(t*15.3+.412)+.136*cos(t*23.5)-.119*sin(t*5):.35*sin(seed+4*t))+(rnd()-.5)*.154;
        const a=step*(k+.22*rough[k]+.08*sin(k*3+seed+7*t))+twist;
        let h=fire*ignition[k]*clamp(.37+.34*sin(seed+9.32*t+k*4.27)+.56*(rnd()-.39));
        if(trunk&&k===0) h=mainFire[Math.min(mainFire.length-1,j)];
        if(trunk&&k===lanes-1&&j>=5&&j<=8) h+=.43;
        if(!trunk&&k===0) h=Math.max(h,fire*clamp(.54+.49*sin(.67+7.25*t+seed*.54)));
        if(!twig&&k!==0&&k%2===1) h*=1.46;
        if(trunk&&k===4) h=Math.max(h,.9*clamp(.25+.73*sin(12*t-.9)+.17*cos(6.4*j)));
        if(root) h*=1-t*t;
        const width=trunk&&(k===0||k===4)?.04+.068*h+.228*h*h:.018+.127*h*h;
        groove.push({a,h,width,d:1+.18*rough[k]+.055*(rnd()-.5),ch:rnd()});
      }
      for(let i=0;i<n;i++) {
        const k=Math.floor(i/rib), m=i%rib, next=(k+1)%lanes;
        const g=groove[k], adj=groove[next];
        const angle=adj.a+(next===0?tau:0);
        let delta,depth,shade,heat;
        if(rib===1) {
          delta=0;depth=1;shade=.81+.21*sin(seed+.8*k+t);heat=split&&j===last?.46*fire:0;
        } else if(m===0) {
          delta=0;depth=trunk?.866-.026*g.h:.851-.081*g.h;shade=.165;heat=g.h;
        } else if(m===rib-1) {
          delta=1-adj.width;depth=1.017;shade=.89;heat=.066*adj.h;
        } else if(m===1) {
          delta=g.width;depth=1.021;shade=.87;heat=.061*g.h;
        } else if(m===2) {
          delta=g.width+.101;depth=1.073;shade=1.35;heat=0;
        } else if(m===3) {
          delta=.54;depth=1.095;shade=1.042;heat=0;
        } else {
          delta=.81-adj.width*.37;depth=1.06;shade=1.125;heat=0;
        }
        const a=mix(g.a,angle,delta);
        const bump=mix(g.d,adj.d,delta)+.036*sin(a*3+seed+3*t);
        const radius=depth*r*bump;
        let along=r*(.085*sin(a*3.5+seed)+.085*(g.ch-.5));
        if(j===0) along=0;
        if(j===last) {
          along=r*(mix(broken[k],broken[next],delta)+.12*sin(a*3));
          if(split) heat=Math.max(heat,fire*(m===0?.97:.43));
        }
        const q=p.clone().addScaledVector(front,radius*cos(a)).addScaledVector(side,radius*sin(a)).addScaledVector(axis,along);
        if(root) q.y=Math.max(0,q.y);
        const tint=hues[k].clone().lerp(C(0x888695),clamp((p.y-2.24)*.19)*.81);
        const variation=1.02+.29*g.ch+.26*sin(2.3*j+seed+k);
        tint.multiplyScalar(variation*shade*(.72+.28*clamp(q.y*1.8)));
        if(m===1||m===rib-1) tint.lerp(C(0xb34d2a),.29*(m===1?g.h:adj.h));
        const s=Math.abs(((i/n+.245)%1)-.5)*2;
        const texScale=trunk?1:(root?.6:twig?.18:.425);
        row.push(vertex(wood,q,tint,heat,wind,t*texScale*2.81+seed,s*texScale+seed*.64));
        samples.push({q,heat,wind});
      }
      if(j) bridge(wood,rows[j-1],row);
      rows.push(row);surf.push(samples);
    }
    disk(wood,rows[0],vertex(wood,points[0],C(0x211c25),0,baseWind,0),false);
    if(!split) {
      disk(wood,rows[last],vertex(wood,end,C(0x403646),0,tipWind,1));
    } else {
      const cap=frames[last];
      let prev;
      for(const [scale,height,color,hot] of [[1,1,0x615356,.3],[.711,.57,0x543132,.65],
        [.594,.25,0x241e29,.859],[.47,.16,0x613735,.665],[.28,.114,0x2e2331,.32]]) {
        const row=surf[last].map(({q},i)=>{
          const a=q.clone().sub(end);
          const d=a.dot(cap.axis);
          const p=end.clone().addScaledVector(a,scale).addScaledVector(cap.axis,d*(height-scale));
          const h=fire*hot*(1.14+.185*sin(i*1.384));
          return vertex(core,p,C(color),h,tipWind,1-scale);
        });
        if(prev) bridge(core,prev,row);
        prev=row;
      }
      disk(core,prev,vertex(core,end,C(0x372a2c),fire*.46,tipWind,1));
    }
    if(rib<5) return;
    // Cross checks break up the long longitudinal strips of blackened bark.
    // Both edges are fitted by interpolation over the original bark triangles.
    for(let k=0;k<lanes;k++) {
      for(let j=1+Math.floor(3*rnd());j<last-1;j+=2+Math.floor(3*rnd())) {
        const pulse=surf[j][k*rib].heat, depth=.14+.69*rnd();
        let prev;
        for(let m=0;m<=rib;m++) {
          const i=(m+k*rib)%n, a=surf[j][i], b=surf[j+1][i];
          const row=[];
          const s=m/rib, offset=depth+.118*sin(4.6*s)+.079*(rnd()-.5);
          for(let side=0;side<2;side++) {
            const t=clamp(offset+(side-.5)*(.064-.048*s));
            const p=a.q.clone().lerp(b.q,t);
            const outward=p.clone().sub(points[j].clone().lerp(points[j+1],t)).normalize();
            p.addScaledVector(outward,.007*path[j][3]);
            const heat=pulse*clamp(1.22-1.6*s);
            row.push(vertex(cracks,p,C(side?0x211c28:0x3a2931),heat,mix(a.wind,b.wind,t),s));
          }
          if(prev) bridge(cracks,prev,row,false);
          prev=row;
        }
      }
    }
  }
  const twig=(points,w=.27)=>branch(points,7,w,.93,.12,false,'twig');
  const fork=(points,w=.064,f=.57,s=false)=>branch(points,4,w,.385,f,s);
  const arm=(points,w=.019,f=.83,s=false)=>branch(points,6,w,.186,f,s);
  const base=(points,f=.69)=>branch(points,5,0,0,f,false,'root');
  branch([[0,0,0,.587],[.003,.155,.008,.514],[-.056,.34,.024,.438],[-.119,.605,.03,.354],
    [-.135,.861,.016,.32],[-.049,1.12,.023,.345],[.093,1.34,-.012,.369],[.169,1.562,-.072,.32],
    [.143,1.813,-.105,.344],[.02,2.051,-.083,.277],[-.08,2.301,-.066,.244],[-.179,2.491,-.021,.245],
    [-.122,2.765,.016,.204],[.012,3.004,.034,.18],[.041,3.241,.018,.152],[-.054,3.48,.017,.137],
    [-.188,3.661,.074,.123],[-.243,3.84,.056,.107],[-.226,4.006,.033,.098]],9,0,.119,1,true,'trunk');

  // Buttress roots clasp the earth. A few cooled, finer roots fork off the toes.
  base([[-.048,.804,.009,.21],[-.181,.524,.176,.197],[-.331,.276,.338,.202],
    [-.487,.164,.577,.148],[-.534,.089,.843,.095],[-.672,.046,1.041,.053],[-.814,.015,1.089,.017]]);
  base([[.021,.752,.012,.173],[.241,.438,.162,.194],[.447,.226,.251,.198],
    [.694,.157,.344,.133],[.849,.124,.502,.108],[1.09,.05,.582,.061],[1.229,.009,.698,.012]],.96);
  base([[-.175,.945,-.009,.147],[-.304,.576,-.078,.215],[-.518,.293,-.14,.211],
    [-.821,.163,-.117,.17],[-1.041,.112,-.224,.112],[-1.19,.042,-.258,.051],[-1.306,.007,-.191,.012]]);
  base([[.079,.602,-.08,.221],[.251,.415,-.196,.243],[.59,.225,-.373,.179],
    [.722,.131,-.642,.152],[.894,.046,-.804,.066],[1.045,.012,-.844,.021]],.55);
  base([[-.156,.564,-.086,.194],[-.189,.403,-.313,.228],[-.276,.19,-.594,.174],
    [-.217,.15,-.843,.132],[-.316,.058,-1.079,.065],[-.437,.009,-1.152,.018]],.52);
  base([[.013,.46,.194,.195],[.02,.225,.423,.173],[.087,.134,.651,.117],
    [.231,.076,.769,.077],[.269,.014,.973,.027]],.36);
  base([[-.415,.236,.311,.096],[-.597,.139,.368,.103],[-.79,.083,.433,.075],[-.897,.021,.603,.023]],.2);
  base([[.766,.119,.424,.081],[.967,.084,.373,.077],[1.105,.032,.231,.039],[1.243,.008,.216,.014]],.37);

  // The old crown has split into a low, hooked western limb and a taller fork.
  arm([[.046,1.253,-.041,.248],[-.283,1.448,.043,.222],[-.512,1.599,.127,.189],
    [-.807,1.664,.204,.159],[-1.056,1.688,.224,.141],[-1.307,1.858,.166,.128],
    [-1.415,2.108,.108,.103],[-1.407,2.342,.133,.087],[-1.529,2.62,.122,.068],
    [-1.494,2.81,.067,.054],[-1.34,2.958,.001,.042]],.016,.91,true);
  fork([[-1.203,1.751,.197,.101],[-1.467,1.867,.289,.093],[-1.712,1.874,.332,.071],
    [-1.99,1.966,.351,.058],[-2.168,2.155,.363,.033],[-2.23,2.361,.328,.009]],.077);
  twig([[-1.97,1.959,.349,.043],[-2.145,1.929,.421,.029],[-2.318,1.989,.455,.017],[-2.468,2.103,.497,.005]]);
  twig([[-1.71,1.88,.344,.034],[-1.77,2.056,.419,.023],[-1.717,2.168,.49,.008]]);
  fork([[-1.419,2.284,.133,.073],[-1.656,2.426,.031,.057],[-1.85,2.48,-.02,.045],
    [-2.04,2.684,-.113,.027],[-2.076,2.849,-.148,.008]],.124,.496);
  twig([[-1.848,2.491,-.026,.029],[-2.016,2.488,-.06,.023],[-2.203,2.546,-.122,.006]]);
  twig([[-1.508,2.665,.106,.038],[-1.644,2.847,.208,.024],[-1.612,3.096,.168,.007]]);
  fork([[-.854,1.634,.188,.106],[-.826,1.823,.282,.086],[-.72,2.026,.317,.066],
    [-.768,2.201,.386,.046],[-.916,2.317,.445,.027]],.063,.795,true);
  twig([[-.75,2.017,.32,.036],[-.628,2.144,.371,.022],[-.611,2.348,.349,.007]]);

  arm([[.088,1.725,-.142,.225],[.391,1.948,-.056,.199],[.657,2.123,-.013,.176],
    [.817,2.415,-.06,.155],[1.035,2.592,-.107,.145],[1.318,2.67,-.161,.122],
    [1.511,2.851,-.164,.109],[1.62,3.134,-.134,.084],[1.558,3.399,-.079,.069],
    [1.619,3.695,-.086,.051],[1.82,3.888,-.154,.023]],.023,.852,true);
  fork([[1.434,2.786,-.153,.108],[1.671,2.837,-.033,.098],[1.956,2.824,.036,.079],
    [2.135,2.926,.083,.054],[2.279,3.133,.134,.035],[2.289,3.334,.153,.01]],.109,.8);
  twig([[1.94,2.829,.04,.041],[2.078,2.792,.209,.038],[2.196,2.817,.312,.024],[2.33,2.938,.437,.008]]);
  twig([[2.248,3.112,.128,.029],[2.435,3.238,.19,.019],[2.498,3.347,.254,.006]]);
  fork([[1.003,2.559,-.092,.106],[.987,2.796,-.143,.092],[1.064,2.991,-.183,.083],
    [1.036,3.196,-.213,.059],[.905,3.347,-.256,.047]],.076,.664,true);
  twig([[1.053,3.003,-.188,.047],[1.184,3.183,-.098,.027],[1.194,3.404,-.063,.009]]);
  twig([[1.558,3.393,-.079,.046],[1.357,3.593,-.027,.031],[1.33,3.759,.071,.009]]);
  twig([[1.622,3.69,-.08,.031],[1.618,3.901,.013,.022],[1.724,4.074,.085,.006]]);
  // Rear branches fill out the volume while leaving the central wound visible.
  arm([[.094,1.126,-.083,.166],[.29,1.216,-.413,.163],[.554,1.348,-.624,.133],
    [.833,1.396,-.774,.115],[1.081,1.381,-.919,.103],[1.339,1.535,-1.016,.076],
    [1.513,1.722,-1.008,.059],[1.562,1.955,-.907,.039]],.017,.586,true);
  fork([[.8,1.394,-.733,.081],[.871,1.478,-1.039,.064],[.829,1.619,-1.287,.053],
    [.912,1.785,-1.457,.032],[1.049,1.844,-1.543,.01]],.067,.49);
  twig([[1.497,1.718,-1.011,.032],[1.676,1.775,-1.136,.023],[1.798,1.904,-1.192,.007]]);
  arm([[-.121,2.399,-.069,.173],[-.362,2.629,-.16,.147],[-.683,2.749,-.293,.133],
    [-.921,2.957,-.402,.106],[-1.001,3.179,-.5,.09],[-.916,3.441,-.618,.077],
    [-.974,3.675,-.659,.061],[-1.166,3.878,-.762,.041],[-1.356,3.948,-.786,.018]],.049,.744);
  fork([[-.967,3.117,-.445,.079],[-1.244,3.235,-.514,.069],[-1.48,3.236,-.582,.054],
    [-1.685,3.413,-.616,.044],[-1.739,3.605,-.561,.029]],.081,.704,true);
  twig([[-1.625,3.355,-.591,.034],[-1.818,3.404,-.736,.025],[-1.983,3.525,-.864,.008]]);
  twig([[-.988,3.659,-.643,.041],[-1.014,3.886,-.693,.033],[-.939,4.075,-.658,.008]]);
  arm([[.059,3.104,.028,.122],[.298,3.348,.018,.115],[.477,3.508,-.111,.1],
    [.503,3.759,-.199,.081],[.667,3.983,-.284,.068],[.963,4.144,-.372,.051],
    [1.079,4.314,-.336,.026],[1.062,4.458,-.36,.007]],.086,.617);
  fork([[.526,3.748,-.198,.072],[.436,3.995,-.17,.064],[.259,4.15,-.123,.037],
    [.227,4.299,-.104,.023]],.131,.844,true);
  twig([[.896,4.097,-.357,.035],[1.129,4.131,-.366,.028],[1.3,4.238,-.404,.006]]);
  fork([[-.136,3.607,.068,.082],[-.312,3.731,.266,.07],[-.461,3.851,.34,.05],
    [-.534,4.061,.353,.03],[-.478,4.215,.38,.009]],.092,.523);
  // A short, blunt limb broken off on the near side.
  fork([[.08,1.498,-.054,.142],[.288,1.529,.113,.124],[.418,1.571,.256,.096],
    [.485,1.673,.319,.082]],.016,.972,true);

  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('uv1',new THREE.Float32BufferAttribute(b.heat,2));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    if(b===cracks) b.material.side=THREE.DoubleSide;
    const mesh=new THREE.Mesh(g,b.material);
    mesh.name=b.material.name;
    tree.add(mesh);
  }
  return tree;
}
