import * as THREE from 'three';

// 뒤틀린 흑목 — an old, hollow ebony. The crown forks, twists back into
// itself, and bears amber drops on the sheltered undersides of its branches.
export const view = [.23, .195, 1];
const {sin, cos, PI} = Math, TAU = 2*PI;
const v = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const c = hex=>new THREE.Color(hex);
const axis = v(0,1,0);
const limit = x=>Math.max(0,Math.min(1,x));
const mix = (a,b,t)=>a+(b-a)*t;

// Faint painted bark, carried around the same twisted contours as the sap.
// Most of the grain is provided by the fluted cross sections themselves.
function barkWash() {
  if (typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=768;
  canvas.height=1280;
  const ctx=canvas.getContext('2d');
  let seed=42;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#d6d6e0';
  ctx.fillRect(0,0,768,1280);
  function fill(shape,tone) {
    ctx.fillStyle=tone;
    ctx.beginPath();
    for (const [x,y] of shape) ctx.lineTo(x,y);
    ctx.closePath(); ctx.fill();
  }
  const scars=[[192,467,18,58],[522,904,16,37],[646,236,9,28],[324,1140,11,31]];
  function field(x,y) {
    const a=TAU*x/768;
    let dx=9*sin(y*.015+a*3)+3*sin(y*.042+a*8)+2.1*cos(y*.082-a*4);
    for (const [u,v,w,h] of scars) {
      const distY=(y-v)/h,distX=(x-u)/w;
      dx+=Math.sign(distX)*w*1.42*Math.exp(-.38*distY**2-.48*Math.abs(distX));
    }
    return x+dx;
  }
  function brush(x,y,h,w,tint) {
    const a=[],b=[];
    const steps=8+Math.floor(h/18);
    for (let j=0;j<=steps;j++) {
      const t=j/steps,Y=y+t*h;
      const X=field(x,Y), r=w*(.64+.22*cos(.5*j)+.14*random())*sin(PI*t)**.49;
      a.push([X-r,Y]); b.push([X+r,Y]);
    }
    fill(a.concat(b.reverse()),tint);
  }
  for (const offset of [-768,0,768]) {
    seed=42;
    ctx.setTransform(1,0,0,1,offset,0);
    for(let i=0;i<238;i++) {
      const x=768*random(),y=-345+1600*random();
      const broad=i<90;
      const h=broad?320+random()*604:38+random()*273;
      const w=broad?5+random()*20:1.1+random()*4.8;
      if(broad) brush(x,y,h,w,i%3===0?'#fff3dc46':'#60425430');
      else {
        brush(x+w*1.25,y+4,h*.91,w*.6,'#ffd9bd91');
        brush(x,y,h,w,'#27182d89');
      }
    }
    for(const [u,v,w,h] of scars) {
      for(const [i,hue] of ['#73465c94','#ffbd91c4','#673750dc','#997078de','#362937fa'].entries()) {
        const points=[];
        for(let j=0;j<22;j++){
          const a=TAU*j/22,f=(1.21-.215*i)*(1+.12*sin(3*a));
          const y=v+h*cos(a)*f;
          points.push([field(u,y)+w*f*sin(a),y]);
        }
        fill(points,hue);
      }
    }
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=THREE.RepeatWrapping;
  return texture;
}

function batch() {
  const positions=[],colors=[],uv=[],weights=[],indices=[],seams=[];
  function point(p,shade,weight,s,t) {
    positions.push(p.x,p.y,p.z);
    colors.push(shade.r,shade.g,shade.b);
    weights.push(limit(weight)); uv.push(s,t);
    return weights.length-1;
  }
  function triangle(i,j,k) { indices.push(i,j,k); }
  function connect(previous,next,n,closed=true) {
    for (let k=0;k<(closed?n:n-1);k++) {
      const j=(k+1)%n;
      triangle(previous+k,previous+j,next+k);
      triangle(previous+j,next+j,next+k);
    }
  }
  function build(root,name,params) {
    const geo=new THREE.BufferGeometry();
    for (const [label,values,stride] of [
      ['position',positions,3],['color',colors,3],['uv',uv,2],['windWeight',weights,1]
    ]) geo.setAttribute(label,new THREE.Float32BufferAttribute(values,stride));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const norm=geo.attributes.normal;
    for(const [a,b] of seams) {
      const vec=v().fromBufferAttribute(norm,a).add(v().fromBufferAttribute(norm,b)).normalize();
      norm.setXYZ(a,vec.x,vec.y,vec.z);
      norm.setXYZ(b,vec.x,vec.y,vec.z);
    }
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,...params});
    mat.name=name;
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;
    root.add(mesh);
  }
  return {point,triangle,connect,build,seams};
}

export function createProp() {
  const group=new THREE.Group();
  group.name='뒤틀린 흑목';
  const bark=batch(), leaf=batch(), sap=batch();
  let seed=533;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  // A bough has a moving frame, with the grain rotating independently of the
  // centerline. A fractional knot also gives a branch or leaf its exact anchor.
  function timber(rows,n,steps,turn,endWeight,initial=0,isRoot=false,from=0) {
    const points=rows.map(row=>v(...row.slice(0,3)));
    const curve=new THREE.CatmullRomCurve3(points,false,'catmullrom',.415);
    const length=rows.length-1, count=steps*length;
    const rings=[];
    const initialShade=random();
    function at(k) {
      const t=limit(k/length);
      const i=Math.min(length-1,Math.floor(k));
      const r=mix(rows[i][3],rows[i+1][3],k-i);
      return {p:curve.getPoint(t),r,wind:mix(from,endWeight,t*t),tangent:curve.getTangent(t)};
    }
    const grooves=Array.from({length:n},(_,i)=>.74+.22*sin(i*2.71+initialShade)+random()*.29);
    let u=v(0,0,1), lastTangent, oldRing;
    for (let i=0;i<=count;i++) {
      const t=i/count, {p,r,wind,tangent}=at(i/steps);
      if (!i) {
        if (Math.abs(tangent.z)>.91) u.set(1,0,0);
        u.addScaledVector(tangent,-u.dot(tangent)).normalize();
      } else u.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(lastTangent,tangent));
      lastTangent=tangent;
      const right=tangent.clone().cross(u);
      const ring=[];
      const angle=initial+t*turn+.105*sin(9*t);
      const strength=n>=12?.105:n>=8?.064:.035;
      for (let slot=0;slot<=n;slot++) {
        const j=slot%n;
        const a=angle+TAU*j/n;
        const out=u.clone().multiplyScalar(cos(a)).addScaledVector(right,sin(a));
        const deep=(j%2?1:-1)*(.77+.21*cos(t*7.8+j));
        const size=1+strength*deep+.049*cos(3*a+5.5*t)+.024*sin(2*a-9*t);
        const vertex=p.clone().addScaledVector(out,r*size);
        if (isRoot && vertex.y<0) vertex.y*=.062;
        if (rows[0][1]===0 && !i) vertex.y=0;
        const warm=.5+.5*cos(a-1+t*7.1+initialShade*2);
        const color=c(0x2e2a45).lerp(c(0x553442),warm*.67);
        color.lerp(c(0xa37881),limit(.21+.21*deep+.09*sin(11*t+j)+.05*out.y));
        color.multiplyScalar((.91+.19*deep)*grooves[j]*(.9+.1*sin(27*t+j))*
          (.7+.3*limit(vertex.y/.65))*(.94+.22*out.y));
        if (isRoot) color.lerp(c(0x352234),.18*(1-t));
        const id=bark.point(vertex,color,wind,initialShade+slot/n,t);
        ring.push({vertex,out,wind,id});
      }
      bark.seams.push([ring[0].id,ring[n].id]);
      if (i) bark.connect(oldRing,ring[0].id,n+1,false);
      oldRing=ring[0].id;
      rings.push(ring);
    }
    for (const end of [0,count]) {
      if(!end && rows[0][1]!==0) continue;
      const {p,wind}=at(end/steps);
      const center=bark.point(p,c(0x432b39),wind,.5,end/count);
      const index=rings[end][0].id;
      for (let i=0;i<n;i++) {
        const a=index+i,b=index+(i+1)%n;
        if (end) bark.triangle(a,b,center); else bark.triangle(b,a,center);
      }
    }
    return {at,length,rings,n,steps};
  }

  function branch(parent,k,baseRadius,rest,n=8,steps=2,twist=1.38,flex=.42) {
    const start=parent.at(k);
    return timber([[...start.p.toArray(),baseRadius],...rest],n,steps,twist,flex,
      -.7*twist,false,start.wind);
  }

  // Fissures follow actual ridges on the eccentric, helically swept trunks.
  function fissure(tree,groove,start,finish,scale,fork=0) {
    const {rings,n,steps}=tree;
    const a=Math.round(start*steps), b=Math.round(finish*steps);
    let previous;
    for (let i=a;i<=b;++i) {
      const t=(i-a)/(b-a), row=rings[i], source=row[(groove+n)%n];
      const {vertex,out,wind}=source;
      const width=(.05+sin(t*PI)**.68)*(.38+random()*.62)*scale;
      let first;
      for (let k=-1;k<=1;++k) {
        const offset=t*fork+k*width*(k<0?.82:1);
        const neighbor=row[(groove+n+Math.sign(offset))%n].vertex;
        const p=vertex.clone().lerp(neighbor,Math.abs(offset));
        p.addScaledVector(out,k===0?.0065:.004);
        const color=c(k===0?0xffba49:0xe64418);
        color.lerp(c(0x9f2516),.61*Math.abs(2*t-1));
        const id=sap.point(p,color,wind,(k+1)/2,t);
        if (k===-1) first=id;
      }
      if (i>a) sap.connect(previous,first,3,false);
      previous=first;
    }
  }

  // Hand-written main contours keep negative space through the bole.
  const spine=timber([
    [0,0,0,.534],[.085,.44,-.043,.416],[.02,.905,-.035,.365],
    [-.363,1.317,.112,.283],[-.552,1.844,.109,.246],
    [-.43,2.303,-.031,.26],[.01,2.673,-.146,.306],
    [.301,3.076,-.133,.265],[.226,3.516,-.055,.222],
    [-.162,3.924,.038,.16],[-.283,4.322,.08,.113],
    [-.12,4.733,-.012,.077],[.225,4.995,-.129,.043],
    [.645,5.074,-.192,.008]
  ],18,3,5.05,.34,-1.39);
  const braid=branch(spine,.31,.312,[
    [.352,.588,.124,.303],[.329,1.023,.204,.247],[.444,1.517,.159,.202],
    [.485,1.928,.064,.197],[.278,2.38,.114,.192],[-.13,2.71,.2,.169],
    [-.353,3.04,.24,.144],[-.315,3.391,.197,.108],[-.028,3.717,.13,.068],
    [.105,3.825,.259,.025],[.158,3.992,.348,.006]
  ],14,3,-4.19,.21);
  const rib=branch(spine,1.15,.185,[
    [-.14,.791,.282,.165],[-.324,1.085,.339,.127],[-.59,1.355,.205,.09],
    [-.701,1.683,.094,.049],[-.64,1.989,.068,.018]
  ],10,3,1.95,.025);
  fissure(spine,2,.08,3.02,.34);
  fissure(spine,0,2.03,5.35,.205);
  fissure(spine,-2,4,6.06,.29);
  fissure(spine,-4,6.55,8.89,.28);
  fissure(spine,-6,9.05,11.66,.205);
  fissure(spine,7,.34,4.1,.26);
  fissure(spine,6,4.31,7.95,.22);
  fissure(braid,-4,.04,2.84,.2);
  fissure(braid,-2,2.12,5.8,.39);
  fissure(braid,0,4.4,7.9,.26);
  fissure(braid,4,5.42,8.06,.19);
  fissure(rib,0,1.03,4.18,.23);
  fissure(spine,2,1.35,2.62,.111,.68);
  fissure(braid,-2,3.14,4.49,.113,-.63);
  fissure(braid,0,6,7.56,.095,.56);

  // Raised buttresses unwind and become exposed surface roots. Root weights
  // stay zero all the way to their tips, even where they leave the ground.
  for (let i=0;i<8;i++) {
    const theta=TAU*i/8+.22, reach=.968+random()*.39;
    const rise=.71+random()*.36, d=i%2?.21:-.14;
    const size=.197+random()*.078;
    const row=(r,h,a,w)=>[r*cos(theta+a),h,r*sin(theta+a),w];
    const root=timber([
      row(.125,rise,.58,size*.7),row(.323,rise*.584,.34,size),
      row(.502,.234,.081,size*.82),row(.738,.096,-.031,size*.57),
      row(.87*reach,.045,d*.53,size*.32),row(reach,.009,d,.009)
    ],10,2,-1.64,0,.275,true);
    if (i%2===1 || i===2) fissure(root,2,.86,3.7,.275);
    if (i%3!==1) {
      const split=root.at(3.06);
      timber([[...split.p.toArray(),.073],row(.951,.071,-d,.06),row(1.11,.031,-d*1.52,.029),
        row(1.216,.004,-d*1.54,.006)],5,1,1.15,0,0,true);
    }
  }

  const west=branch(spine,3.18,.219,[
    [-.697,1.827,.26,.197],[-1.088,2.022,.391,.164],
    [-1.57,2.109,.412,.139],[-1.936,2.345,.317,.107],
    [-2.05,2.736,.236,.084],[-1.89,3.052,.329,.056],
    [-1.606,3.17,.374,.025],[-1.446,3.118,.346,.006]
  ],10,3,2.58,.37);
  const east=branch(braid,3.18,.179,[
    [.64,2.127,.057,.184],[1.111,2.356,.107,.167],
    [1.493,2.336,.177,.14],[1.882,2.227,.15,.108],
    [2.283,2.335,-.019,.082],[2.555,2.687,-.144,.048],
    [2.58,3.055,-.132,.021],[2.439,3.232,-.085,.006]
  ],10,3,-2.79,.38);
  const eastHigh=branch(spine,6.57,.189,[
    [.473,3.329,-.017,.169],[.82,3.578,.041,.139],
    [1.25,3.663,.122,.108],[1.581,3.907,.18,.09],
    [1.778,4.271,.115,.058],[1.733,4.574,-.014,.028],[1.557,4.733,-.082,.006]
  ],10,3,2.34,.36);
  const westHigh=branch(braid,6.06,.151,[
    [-.573,3.112,-.034,.154],[-.901,3.468,-.23,.136],
    [-1.373,3.664,-.38,.109],[-1.71,3.944,-.343,.074],
    [-1.781,4.305,-.178,.05],[-1.617,4.621,-.109,.022],
    [-1.367,4.747,-.051,.006]
  ],10,3,-2.56,.39);
  fissure(west,0,.3,3.63,.26);
  fissure(east,0,1.14,4.63,.26);
  fissure(westHigh,-2,.96,4.37,.23);
  fissure(eastHigh,0,1.22,5.09,.2);

  const westSpur=branch(west,2,.102,[
    [-1.292,2.336,.55,.083],[-1.204,2.692,.609,.055],
    [-1.302,2.91,.584,.023],[-1.523,2.968,.523,.005]
  ]);
  const westClaw=branch(west,3.35,.094,[
    [-2.028,2.045,.57,.078],[-2.384,2.119,.573,.052],
    [-2.632,2.434,.44,.028],[-2.67,2.665,.31,.005]
  ]);
  const eastSpur=branch(east,1.98,.105,[
    [1.36,2.565,.014,.087],[1.451,2.966,-.054,.063],
    [1.68,3.202,-.202,.043],[1.882,3.208,-.315,.021],[2.04,3.116,-.373,.005]
  ]);
  const eastClaw=branch(east,3.32,.086,[
    [1.881,2.118,.434,.079],[2.159,2.064,.621,.063],
    [2.441,2.154,.77,.039],[2.587,2.4,.765,.006]
  ]);
  const eastTip=branch(eastHigh,3.56,.093,[
    [1.731,3.852,.432,.075],[2.051,4.076,.549,.053],
    [2.182,4.39,.559,.024],[2.158,4.555,.452,.005]
  ]);
  const starboard=branch(eastHigh,1.71,.103,[
    [.913,3.89,.242,.084],[.876,4.235,.341,.06],
    [.649,4.438,.367,.034],[.409,4.506,.302,.005]
  ]);
  const westTip=branch(westHigh,2.77,.096,[
    [-1.578,3.745,-.136,.076],[-2.035,3.807,.009,.052],
    [-2.363,4.061,-.043,.022],[-2.49,4.355,-.231,.005]
  ]);
  const upper=branch(spine,9.91,.093,[
    [-.585,4.593,.179,.079],[-.78,4.923,.182,.051],
    [-.73,5.272,.139,.027],[-.5,5.501,-.011,.005]
  ]);

  // Rearward and foreshortened boughs make a three-dimensional crown.
  const back=branch(spine,5.81,.176,[
    [.04,2.978,-.544,.149],[.41,3.156,-.968,.106],
    [.816,3.144,-1.277,.073],[1.036,3.445,-1.41,.049],
    [1.028,3.778,-1.439,.022],[.948,3.982,-1.348,.005]
  ],8,3);
  const rearFork=branch(back,1.38,.096,[
    [-.222,3.254,-1.024,.079],[-.453,3.523,-1.235,.052],
    [-.462,3.842,-1.241,.031],[-.352,4.051,-1.124,.006]
  ]);
  const front=branch(braid,7.67,.109,[
    [-.393,3.542,.61,.084],[-.315,3.866,.917,.062],
    [-.082,4.027,1.077,.038],[.122,4.081,1.066,.007]
  ]);
  const lowBack=branch(spine,3.72,.124,[
    [-.61,1.918,-.318,.108],[-.976,2.177,-.71,.087],
    [-1.414,2.164,-1.018,.071],[-1.697,2.321,-1.184,.042],
    [-1.842,2.576,-1.205,.021],[-1.798,2.824,-1.17,.006]
  ]);

  function spur(parent,k,controls) {
    const r=Math.min(.056,parent.at(k).r*.75);
    return branch(parent,k,r,controls.map((p,i)=>[...p,.004+r*(1-(i+1)/controls.length)]),
      5,2,.91,.525);
  }
  const tips=[
    spur(west,4.67,[[-2.304,2.787,.249],[-2.484,3.088,.091],[-2.442,3.341,-.002]]),
    spur(westClaw,2.14,[[-2.694,2.16,.665],[-2.874,2.32,.78]]),
    spur(westSpur,1.5,[[-1.042,2.706,.764],[-.971,2.972,.869]]),
    spur(westHigh,2.21,[[-1.184,3.818,-.595],[-1.201,4.115,-.614],[-1.014,4.338,-.52]]),
    spur(westHigh,4.51,[[-2.031,4.411,-.348],[-2.068,4.708,-.387]]),
    spur(westTip,2,[[-2.353,3.734,.235],[-2.715,3.832,.347]]),
    spur(eastHigh,4.97,[[1.488,4.442,.399],[1.29,4.765,.456],[1.296,4.921,.358]]),
    spur(eastTip,1.66,[[2.247,3.997,.34],[2.51,4.214,.211]]),
    spur(starboard,1.95,[[1.055,4.45,.317],[1.072,4.635,.289]]),
    spur(eastSpur,1.66,[[1.322,3.017,.224],[1.106,3.198,.368]]),
    spur(east,5.42,[[2.606,2.467,.014],[2.864,2.602,.045]]),
    spur(east,5.06,[[2.153,2.731,-.169],[2.175,3.003,-.19]]),
    spur(spine,11.55,[[.115,5.106,.076],[.347,5.36,.135],[.65,5.445,.096]]),
    spur(upper,1.38,[[-.994,4.788,.315],[-1.22,5.026,.257]]),
    spur(back,3.07,[[.911,3.244,-1.638],[.814,3.514,-1.875]]),
    spur(front,1.08,[[-.573,3.769,.947],[-.794,3.85,1.165]]),
    spur(lowBack,2.08,[[-.901,2.496,-.93],[-1.016,2.89,-1.05]]),
    spur(spine,10.61,[[-.065,4.706,-.352],[-.028,4.827,-.718],[.217,5.104,-.873]])
  ];

  // Folded lanceolate leaves. The tip hooks away from the initial direction,
  // while the two sides of the blade roll in opposite directions.
  function blade(p,wind,d,length,width,roll,color,tip) {
    let side=d.clone().cross(axis);
    if (side.lengthSq()<.005) side=d.clone().cross(v(0,0,1));
    side.normalize().applyAxisAngle(d,roll);
    const normal=side.clone().cross(d).normalize();
    const twist=random()-.5, fall=.15+.38*random(), curl=random()*.43-.28;
    const foot=leaf.point(p,c(0x39204d),wind,.5,0);
    const mid=p.clone();
    for (let j=0;j<3;++j) {
      const t=[.254,.558,.816][j], w=width*[.771,1,.53][j];
      const tangent=side.clone().applyAxisAngle(d,twist*t);
      mid.copy(p).addScaledVector(d,t*length)
        .addScaledVector(normal, .145*length*sin(t*PI))
        .addScaledVector(side, curl*length*t*t)
        .addScaledVector(axis,-fall*length*t*t);
      const hue=j===0 ? c(0x432052).lerp(color,.55) : color.clone().lerp(tip,j===1?.16:.64);
      for (let k=-1;k<=1;++k) {
        const pos=mid.clone().addScaledVector(tangent,w*k)
          .addScaledVector(normal,k===0?w*.34:-w*.12);
        leaf.point(pos,hue.clone().multiplyScalar(k===0?1.22:k>0?.85:.69),
          mix(wind,1,t),(k+1)*.5,t);
      }
    }
    const end=p.clone().addScaledVector(d,length)
      .addScaledVector(side,curl*length).addScaledVector(axis,-fall*length);
    const endId=leaf.point(end,tip,1,.5,1);
    for (let j=1;j<=2;j++) {
      leaf.triangle(foot,foot+j+1,foot+j);
      leaf.triangle(foot+j+6,foot+j+7,endId);
    }
    leaf.connect(foot+1,foot+4,3,false);
    leaf.connect(foot+4,foot+7,3,false);
  }

  function spray(tree,k,size,number,rose) {
    const base=random()*TAU;
    for (let j=0;j<number;j++) {
      const t=(j+.5)/number;
      const {p,tangent,wind,r}=tree.at(Math.max(0,k-(1-t)*.96));
      const angle=base+2.39996*j;
      const d=tangent.clone().multiplyScalar(.17+t*.91);
      d.add(v(cos(angle),.57*sin(angle*1.61)+.265,sin(angle))).normalize();
      if (r>.055) d.add(v(0,1.31,.31)).normalize();
      const length=size*(.85+random()*.64)*(1-.11*t);
      const shade=c(0x613790).lerp(c(0xad395e),limit(rose*.76+random()*.27));
      const tip=c(0xc681dc).lerp(c(0xff8858),limit(rose*.93+random()*.22));
      const direction=d.clone().addScaledVector(tangent,-d.dot(tangent)).normalize();
      blade(p.addScaledVector(direction,r*.79),wind,d,length,length*(.187+random()*.082),
        random()*1.89-.74,shade,tip);
    }
  }
  [west,westClaw,westSpur,east,eastSpur,eastClaw,eastHigh,starboard,
    eastTip,westTip,westHigh,front,back,rearFork,lowBack,spine,upper].forEach((b,i)=>{
    spray(b,b.length,.265+random()*.145,7,i%3?.22:.82);
  });
  tips.forEach((b,i)=>{
    if (i%4!==2) spray(b,b.length,.226+random()*.106,5+i%3,i%3===0?.13:.72);
  });
  for (const [b,k] of [[east,3.05],[west,2.26],[westHigh,3.25],[spine,11.05],
    [eastHigh,3.19],[lowBack,3.76],[front,2.01],[westClaw,2.8],[back,3.53],[upper,2.1]]) {
    spray(b,k,.244,5,.38);
  }

  // Amber seed pods, tethered to the wood by their pedicels. Their dark
  // pointed calyxes overlap the narrower shoulders of the ripening fruit.
  function pendant(tree,k,drop,h,lean) {
    const {p}=tree.at(k);
    const z=.046*(random()-.5);
    const stem=branch(tree,k,h*.059,[
      [p.x+lean*.16,p.y-drop*.38,p.z+z,h*.042],
      [p.x+lean*.85,p.y-drop*.74,p.z+z,h*.032],
      [p.x+lean,p.y-drop,p.z+z,h*.057]
    ],5,2,.72,.42);
    const top=stem.at(stem.length).p;
    const point=(t,r,a)=>top.clone().add(v(h*r*cos(a),-h*t,h*r*sin(a)));
    const shape=[[0,.038,0xb73711],[.16,.148,0xf7630e],[.42,.249,0xffad24],
      [.632,.237,0xffdd49],[.833,.134,0xffae21],[.976,.017,0xff710d]];
    let previous;
    for (const [t,r,shade] of shape) {
      let first;
      for (let i=0;i<10;++i) {
        const hue=c(shade).multiplyScalar(i%2?.71:1.12);
        const id=sap.point(point(t,r*(i%2?.77:1),TAU*i/10),hue,.42+t*.147,i/10,t);
        if (!i) first=id;
      }
      if (previous!==undefined) sap.connect(previous,first,10);
      previous=first;
    }
    const end=sap.point(point(1,0,0),c(0xff913b),.567,.5,1);
    for (let i=0;i<10;i++) sap.triangle(previous+i,previous+(i+1)%10,end);
    for (let k=0;k<5;++k) {
      const angle=TAU*(k+.5)/5;
      const foot=leaf.point(point(-.072,.021,angle),c(0x35182a),.416,.5,0);
      const length=.42+random()*.21;
      for (const [t,r,w,shade] of [[.13,.155,.68,0x5c2a49],[.29,.226,.4,0xb5403d]]) {
        for (let j=-1;j<=1;j++) {
          const color=c(shade).multiplyScalar(j===0?1.27:.7);
          leaf.point(point(t,r+(j===0?.012:0),angle+j*w),color,.42+t*.147,(j+1)/2,t);
        }
      }
      const tip=leaf.point(point(length,.222,angle+.008),c(0xba4718),.42+length*.147,.5,1);
      for (let j=1;j<=2;j++) {
        leaf.triangle(foot,foot+j+1,foot+j);
        leaf.triangle(foot+j+3,foot+j+4,tip);
      }
      leaf.connect(foot+1,foot+4,3,false);
    }
  }
  pendant(braid,5.82,.337,.541,-.029);
  pendant(west,2.86,.243,.319,-.072);
  pendant(west,3.65,.37,.22,-.053);
  pendant(east,2.54,.295,.375,.032);
  pendant(eastClaw,2.26,.221,.243,.048);
  pendant(eastHigh,2.24,.249,.266,-.029);
  pendant(westTip,2.04,.158,.197,.044);
  pendant(back,2.75,.208,.299,.053);
  pendant(lowBack,3.71,.34,.261,.042);
  bark.build(group,'Ebony • fluted plum-black bark',{roughness:.836,map:barkWash()});
  leaf.build(group,'Dusk foliage • mulberry and copper',{roughness:.7,side:THREE.DoubleSide});
  sap.build(group,'Luminous amber • sap and ripe fruit',{
    roughness:.35,emissive:0xff5208,emissiveIntensity:.5,side:THREE.DoubleSide
  });
  return group;
}
