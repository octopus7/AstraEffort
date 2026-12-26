import * as THREE from 'three';

// 광물 기생초 — a lithophyte that draws blue salts into a crystalline nectary.
// The attachment point is the foot of the ore seam. Lengths in metres.
export const view = [.355, .297, 1];
const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const C = hex => new THREE.Color(hex);
const { sin, cos, PI, pow, max, min, abs } = Math;
const TAU = PI * 2;
const lerp = (a,b,t) => a+(b-a)*t;
const ramp = (a,b,t) => max(0,min(1,(t-a)/(b-a)));
const up = V(0,1,0);
function basis(axis) {
  const a = (abs(axis.y)>.94 ? V(1,0,0) : up).clone().cross(axis).normalize();
  return [a,axis.clone().cross(a)];
}
function paint(stops,t) {
  for (let i=1;i<stops.length;i++) if (t<=stops[i][0]) {
    const lo=stops[i-1], hi=stops[i];
    return C(lo[1]).lerp(C(hi[1]),ramp(lo[0],hi[0],t));
  }
  return C(stops[stops.length-1][1]);
}

// Fine secondary markings only. The broad colour changes are on the blades.
function markings(petals) {
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const ctx=c.getContext('2d');
  ctx.setTransform(256,0,0,-256,0,256);
  ctx.fillStyle=petals?'#ffe8df':'#bde8cf';
  ctx.fillRect(0,0,1,1);
  ctx.translate(.5,0);
  for (const s of [-1,1]) {
    ctx.save();
    ctx.scale(s,1);
    for (let j=0;j<(petals?4:6);j++) {
      const offset=j*(petals?.052:.111);
      ctx.beginPath();
      ctx.moveTo(.006,.09+offset);
      ctx.quadraticCurveTo(.135,.207+offset,.486,offset+(petals?.706:.333));
      ctx.quadraticCurveTo(.146,.185+offset,.006,.069+offset);
      ctx.fillStyle=petals?'#a51b502d':'#4d938cad';
      ctx.fill();
      ctx.strokeStyle=petals?'#fffbdf78':'#eeff9891';
      ctx.lineWidth=.005;
      ctx.stroke();
    }
    if (petals) {
      for (const [x,y,r] of [[.12,.35,.036],[.25,.409,.029],[.34,.49,.020],[.15,.52,.014],[.257,.566,.011]]) {
        ctx.fillStyle='#9f1957b8';
        ctx.beginPath();
        ctx.ellipse(x,y+.012*(s-1),r,r*.94,-.33,0,TAU);
        ctx.fill();
      }
    } else {
      ctx.fillStyle='#ffffc3';
      ctx.beginPath();
      ctx.moveTo(0,.015);ctx.lineTo(.028,.161);ctx.lineTo(0,.962);ctx.fill();
    }
    ctx.restore();
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.name=petals?'Nectar guides':'Arcing secondary veins';
  return map;
}

// Each surface keeps its own smoothing boundaries and local texture coordinates.
function surface(name, roughness, extra={}) {
  const xyz=[], uv=[], rgb=[], wind=[], indices=[];
  return {
    vertex(p,c,w,u,v) {
      xyz.push(p.x,p.y,p.z); uv.push(u,v); rgb.push(c.r,c.g,c.b);
      wind.push(min(1,max(0,w)));
      return wind.length-1;
    },
    tri(i,j,k) {indices.push(i,j,k);},
    quad(a,b,c,d) {indices.push(a,b,c,b,d,c);},
    close(root) {
      const g=new THREE.BufferGeometry();
      for (const [k,a,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]]) {
        g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
      }
      g.setIndex(indices);
      g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...extra});
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=name;
      root.add(mesh);
    }
  };
}

export function createProp() {
  const root=new THREE.Group();
  root.name='광물 기생초';
  let seed=88551;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const jitter=(n=.1)=>1+(2*rand()-1)*n;
  const ore=surface('Banded chrysocolla and aquamarine',.29,{metalness:.13});
  const stem=surface('Claret runners and copper haustoria',.52);
  const leaf=surface('Emerald succulent leaves',.51,{side:THREE.DoubleSide,map:markings(false)});
  const corolla=surface('Vermilion wax petals',.49,{side:THREE.DoubleSide,map:markings(true)});
  const pollen=surface('Nectar and saffron pollen',.34,{emissive:0x87320b,emissiveIntensity:.34});
  const blue=surface('Mineral sap',.24,{emissive:0x0ccdb4,emissiveIntensity:.37});
  const oreStops=[[0,0x151734],[.25,0x2d285f],[.41,0x1f4569],[.60,0x006f83],
    [.74,0x12b3b6],[.85,0x60d6cc],[1,0xb9fff0]];
  const slateStops=[[0,0x1e2135],[.28,0x30304e],[.55,0x334465],[.73,0x426682],[1,0x579799]];
  const sapStops=[[0,0x0c656c],[.36,0x1ab7ae],[.8,0x66f3ce],[1,0xfff6bc]];
  const hostFacets=[];
  // Broken prismatic terminations with a polished bevel on the long edges.
  function crystal(base,tip,radius,count,phase,kind='ore',weight=0) {
    const small=kind==='sap', dark=kind==='slate';
    const stops=small?sapStops:dark?slateStops:oreStops;
    const mesh=small?blue:ore;
    const axis=tip.clone().sub(base).normalize();
    const [ex,ey]=basis(axis);
    const facets=Array.from({length:count},(_,i)=>{
      const a=phase+i*TAU/count+(rand()-.5)*.11;
      const d=ex.clone().multiplyScalar(cos(a)).addScaledVector(ey,sin(a));
      return {d,r:radius*jitter(.09), shoulder:dark?.55+rand()*.25:.714+rand()*.095,
        hue:.63+rand()*.57, grain:rand()*.054};
    });
    const origin=tip.clone().addScaledVector(ex,radius*(rand()-.5)*.32);
    const rows=dark||small?[[0,.75],[.33,1],[1,.91]]:[[0,.7],[.31,1],[.68,1.025],[.708,1.032],[1,.947]];
    for (let i=0;i<count;i++) {
      const a=facets[i], b=facets[(i+1)%count];
      const rim=dark||small?[0,1]:[0,.045,.952,1];
      const rings=[];
      for (let j=0;j<rows.length;j++) {
        const [height,spread]=rows[j];
        const ring=[];
        for (const u of rim) {
          const h=height*lerp(a.shoulder,b.shoulder,u)+sin(height*PI)*lerp(a.grain,b.grain,u);
          const point=base.clone().lerp(tip,h)
            .addScaledVector(a.d,spread*a.r*(1-u)).addScaledVector(b.d,spread*b.r*u);
          if (!small) point.y=max(0,point.y);
          const edge=u===0||u===1;
          const tint=paint(stops,h).multiplyScalar(a.hue*(.87+.21*u));
          if (!dark && !small) {
            if (edge) tint.lerp(C(0x88fff4),.41*(.24+h));
            if (j===2) tint.multiplyScalar(.78);
            if (j===3) tint.lerp(C(0x53d9de),.13);
          }
          const index=mesh.vertex(point,tint,weight,u,h);
          ring.push({index,point,tint});
        }
        if (j>0) for (let k=0;k<ring.length-1;k++) {
          const prev=rings[j-1];
          mesh.quad(prev[k].index,prev[k+1].index,ring[k].index,ring[k+1].index);
          if (radius>.125) {
            hostFacets.push([prev[k].point,prev[k+1].point,ring[k].point],
              [prev[k+1].point,ring[k+1].point,ring[k].point]);
          }
        }
        rings.push(ring);
      }
      const tipIndex=mesh.vertex(origin,paint(stops,1).multiplyScalar(a.hue),weight,.5,1);
      const head=rings[rings.length-1].map(({point,tint},j)=>
        mesh.vertex(point,tint.clone().multiplyScalar(.88+.32*(i%2)),weight,rim[j],.78));
      for (let j=1;j<head.length;j++) mesh.tri(head[j-1],head[j],tipIndex);
      if (radius>.125) hostFacets.push([rings.at(-1)[0].point,rings.at(-1).at(-1).point,origin]);
      const bottom=mesh.vertex(base,paint(stops,0),weight,.5,.5);
      mesh.tri(bottom,rings[0][rim.length-1].index,rings[0][0].index);
    }
  }
  crystal(V(-.018,.005,-.014),V(-.147,.555,-.073),.129,6,.124);
  crystal(V(-.042,.024,.00),V(-.286,.33,-.107),.077,5,.438);
  crystal(V(.016,.01,-.045),V(.156,.362,-.164),.093,6,.31);
  crystal(V(.061,.018,-.016),V(.268,.248,.048),.069,5,.74);
  crystal(V(-.02,.026,.061),V(-.112,.199,.153),.05,6,.46);
  crystal(V(.019,.005,.034),V(.088,.174,.176),.064,6,.08);
  crystal(V(.037,.028,.042),V(.158,.130,.158),.036,5,.25);
  for (let i=0;i<10;i++) {
    const a=TAU*i/10+.12, r=.157*jitter(.2), h=.122*jitter(.4);
    crystal(V(.079*sin(a),.002,.068*cos(a)),V(r*sin(a),h,r*.86*cos(a)),.085*jitter(.18),5,a,'slate');
  }
  const bark=[[0,0x61223a],[.41,0x923141],[.84,0xc95735],[1,0xf29d46]];
  const copper=[[0,0x822338],[.4,0xcf5031],[.78,0xea8d36],[1,0xffde67]];
  const gold=[[0,0xe56a16],[.75,0xfca527],[1,0xffe67a]];
  function drop(mesh,p,axis,r,h,color0,color1,w) {
    const [a,b]=basis(axis), n=6;
    const first=mesh.vertex(p.clone().addScaledVector(axis,-h),C(color0),w,.5,0);
    let last=[];
    for (let j=0;j<3;j++) {
      const row=[], t=(j+1)*.25;
      for (let i=0;i<n;i++) {
        const q=TAU*i/n, width=r*(j===1?1:.75);
        const point=p.clone().addScaledVector(axis,(2*t-1)*h)
          .addScaledVector(a,width*cos(q)).addScaledVector(b,width*sin(q));
        row.push(mesh.vertex(point,C(color0).lerp(C(color1),t),w,i/n,t));
      }
      for (let i=0;i<n;i++) {
        const k=(i+1)%n;
        if (j) mesh.quad(last[i],last[k],row[i],row[k]);
        else mesh.tri(first,row[k],row[i]);
      }
      last=row;
    }
    const tip=mesh.vertex(p.clone().addScaledVector(axis,h),C(color1),w,.5,1);
    for (let i=0;i<n;i++) mesh.tri(last[i],last[(i+1)%n],tip);
  }
  // Wind values follow the attachment of each runner, including individual leaf joints.
  function vine(points,r,end,steps,sides,colors=bark,w=t=>0,mesh=stem) {
    const curve=new THREE.CatmullRomCurve3(points,false,'centripetal');
    const frames=curve.computeFrenetFrames(steps,false);
    let previous=[];
    for (let i=0;i<=steps;i++) {
      const t=i/steps, center=curve.getPointAt(t);
      const radius=lerp(r,end,t)*(1+.048*sin(22*t));
      const ring=[];
      for (let j=0;j<sides;j++) {
        const a=TAU*j/sides;
        const point=center.clone().addScaledVector(frames.normals[i],radius*cos(a))
          .addScaledVector(frames.binormals[i],radius*sin(a));
        const tint=paint(colors,t).multiplyScalar(.87+.21*cos(3*a+t*4));
        if (j===0) tint.lerp(C(0xffb348),.36);
        ring.push(mesh.vertex(point,tint,w(t),j/sides,t));
      }
      if (i) for (let j=0;j<sides;j++) {
        const next=(j+1)%sides;
        mesh.quad(previous[j],previous[next],ring[j],ring[next]);
      }
      if (!i || i===steps) for (let j=1;j+1<sides;j++) {
        if (i) mesh.tri(ring[0],ring[j],ring[j+1]); else mesh.tri(ring[0],ring[j+1],ring[j]);
      }
      previous=ring;
    }
    return {pt:t=>curve.getPointAt(t),w};
  }
  const heart=V(.169,.493,.034), side=V(-.219,.238,.139);
  const main=vine([V(-.112,.142,-.056),V(-.203,.196,-.021),V(-.178,.245,.075),
    V(-.071,.273,.107),V(.029,.296,.057),V(.074,.336,-.012),V(.117,.434,-.019),heart],
    .020,.012,30,9,bark,t=>ramp(.58,1,t)*.54);
  const off=vine([main.pt(.235),V(-.223,.206,.051),V(-.248,.183,.108),side],
    .012,.008,12,7,copper,t=>t*.46);
  const budEnd=V(.280,.345,.030);
  const off2=vine([main.pt(.69),V(.16,.351,-.036),V(.234,.389,-.039),budEnd],
    .011,.006,13,7,bark,t=>lerp(main.w(.69),.67,t));
  const haustoria=[
    [main.pt(.346),V(-.083,.218,.123),V(-.025,.151,.135),V(-.037,.081,.173),V(-.023,.03,.144)],
    [main.pt(.491),V(.004,.225,.118),V(.048,.197,.104),V(.105,.145,.055),V(.157,.064,.113)],
    [main.pt(.296),V(-.178,.277,.060),V(-.219,.307,-.018),V(-.176,.325,-.108)],
    [main.pt(.186),V(-.202,.131,.012),V(-.168,.083,.049),V(-.121,.067,.092)],
    [V(-.029,.157,.137),V(.011,.135,.156),V(.028,.114,.184),V(.051,.093,.164)],
    [main.pt(.593),V(.077,.253,-.025),V(.111,.233,-.064),V(.133,.243,-.116)]
  ];
  for (const points of haustoria) vine(points,.009*jitter(.23),.0018,13,6,copper);
  function cling(x,y,d=.003,side=1) {
    const ray=new THREE.Ray(V(x,y,side*.4),V(0,0,-side)), p=V();
    let z=-.5;
    for (const f of hostFacets) if (ray.intersectTriangle(...f,false,p)) z=max(z,side*p.z);
    return V(x,y,(z+d)*side);
  }
  // Each probing root terminates exactly on a mineral face.
  const contacts=[
    [[-.051,.282],[-.032,.311],[-.063,.344],[-.104,.371],[-.132,.413],[-.125,.438]],
    [[-.074,.352],[-.121,.358],[-.159,.351],[-.177,.366],[-.178,.382]],
    [[-.129,.404],[-.105,.421],[-.093,.445]],
    [[-.156,.254],[-.156,.277],[-.135,.298],[-.125,.317]],
  ];
  for (let k=0;k<contacts.length;k++) {
    const points=contacts[k].map(([x,y])=>cling(x,y));
    if (k===0) points.unshift(main.pt(.422));
    if (k===3) points.unshift(main.pt(.31));
    vine(points,k===0?.009:.004,.0018,10,6,k===0?copper:gold);
    const p=points.at(-1);
    drop(pollen,p,up,.005,.0075,0xf98819,0xfff183,0);
    for (const [dx,dy] of [[-.012,.007],[.007,.012],[.012,-.004]]) {
      const q=cling(p.x+dx,p.y+dy,.0017);
      if (q.z>-.25) vine([p,p.clone().lerp(q,.42).add(V(.002,-.001,0)),q],.0012,.00016,3,4,
        [[0,0xfaffae],[1,0x81fff1]],()=>0,blue);
    }
  }
  // A few long mineral inclusions sit just under the light-catching edge of
  // the dominant facet. Keep the neighbouring panels clear for the root tips.
  for (const [x,y,dx,dy,d] of [[-.062,.383,.012,.030,.0035],[-.053,.395,.006,.016,.0017],
    [-.185,.287,.007,.022,.0025],[-.112,.243,.009,.026,.003],[-.014,.341,.004,.011,.0015]]) {
    const corners=[[x-dx,y-dy],[x+d,y],[x+dx,y+dy],[x-d,y]];
    const ids=corners.map(([px,py],i)=>ore.vertex(cling(px,py,.00075),
      C([0x159daa,0x80dfe4,0x44b4c3,0x2db8bc][i]),0,i*.25,0));
    ore.tri(ids[0],ids[1],ids[2]);
    ore.tri(ids[0],ids[2],ids[3]);
  }

  const greens=[[0,0x1e3349],[.21,0x124949],[.55,0x06735a],[.81,0x57a552],[1,0xc4dc55]];
  const warm=[[0,0x43103c],[.21,0x83134a],[.5,0xd3164e],[.81,0xf9393e],[1,0xff963a]];
  const fire=[[0,0x831632],[.23,0xc72b35],[.59,0xfc6220],[.86,0xffa635],[1,0xffde6d]];
  const bract=[[0,0x56213c],[.45,0x89304a],[.84,0x953445],[1,0xe86545]];
  // r is the sweep from root to tip, n is the direction of the concave face.
  function blade(base,r,n,size,spread,arch,tend,colors,mesh,startWind,tipWind,quality=1) {
    const lateral=n.clone().cross(r).normalize();
    const twist=rand()*.44-.22, wave=rand()-.5, value=jitter(.13);
    const sequence=[.0,.115,.285,.495,.701,.846,1], widths=[.055,.47,.76,.97,.91,.59,.009];
    const cross=quality===2?[-1,-.835,-.43,-.068,0,.068,.43,.835,1]:
      quality===1?[-1,-.66,-.065,0,.065,.66,1]:[-1,-.55,0,.55,1];
    let previous=[];
    for (let j=0;j<sequence.length;j++) {
      const t=sequence[j], half=spread*widths[j], bend=sin(t*PI);
      const center=base.clone().addScaledVector(r,size*t).addScaledVector(lateral,size*twist*t*t*.46)
        .addScaledVector(n,size*(arch*bend+tend*t-.075*pow(t,5)));
      const ring=[];
      for (let i=0;i<cross.length;i++) {
        const x=cross[i], u=abs(x);
        const ridge=(mesh===leaf?.18:.16)*(1-u);
        const edge=(mesh===leaf?-.12:.29)*u*u;
        const point=center.clone().addScaledVector(lateral,x*half)
          .addScaledVector(n,half*(ridge+edge+x*twist*t*2+wave*u*u*sin(9*t)*.26));
        const tint=paint(colors,t).multiplyScalar(value*(.89+.08*x+.12*bend));
        if (u===1) tint.lerp(C(mesh===leaf?0xb2e563:0xffbe5c),(.026+.27*t)*(.6+.4*t));
        if (x===0) tint.lerp(C(mesh===leaf?0xe6df6b:0xffdb7a),(.055+.38*bend)*(1-t*.53));
        if (u===.43 || u===.66) tint.multiplyScalar(.84);
        const idx=mesh.vertex(point,tint,lerp(startWind,tipWind,t),.5+.5*x,t);
        ring.push(idx);
        if (i&&j) mesh.quad(previous[i-1],ring[i-1],previous[i],idx);
      }
      previous=ring;
    }
  }
  // Mounds of fleshy lanceolate leaves arise from the feeding points.
  function shoot(base,v,length,width,arch,bend,weight=0,roll=0) {
    const r=v.clone().normalize();
    const n=up.clone().addScaledVector(r,-r.y).normalize().applyAxisAngle(r,roll);
    blade(base,r,n,length,width,arch,bend,greens,leaf,weight,.83+.17*rand());
  }
  for (let k=0;k<13;k++) {
    const a=k*TAU/13+.07, front=cos(a);
    const source=V(.079*sin(a),.082+.014*rand(),.096*front);
    const d=V(sin(a),.045+.19*rand(),front*.92);
    shoot(source,d,.212*jitter(.29),.054*jitter(.22),.28+.102*rand(),.009+rand()*.202,0,(rand()-.5)*.9);
  }
  shoot(main.pt(.624),V(1,.25,.38),.207,.054,.24,-.22,main.w(.624),.57);
  shoot(main.pt(.581),V(.92,-.11,.67),.166,.046,.205,-.35,main.w(.581),.54);
  shoot(main.pt(.755),V(1,.41,-.68),.187,.055,.26,.129,main.w(.755),.28);
  shoot(main.pt(.79),V(.13,.31,1),.146,.042,.15,-.32,main.w(.79),-.56);
  shoot(main.pt(.705),V(-.83,.72,-.91),.167,.047,.24,.04,main.w(.705),-.8);
  shoot(main.pt(.256),V(-1,.32,-.05),.158,.041,.24,.041,0,-.47);
  shoot(main.pt(.308),V(-.51,-.03,.39),.165,.046,.155,-.27,0,-.79);
  shoot(off2.pt(.46),V(.84,-.05,-.36),.123,.032,.17,-.42,off2.w(.46),.56);
  shoot(main.pt(.348),V(-.45,.11,.63),.122,.034,.19,-.33,0,-.58);
  shoot(main.pt(.438),V(.15,-.03,.72),.104,.031,.23,-.24,0,.59);
  shoot(main.pt(.314),V(-.91,.9,-.03),.086,.024,.18,.15,0,-.85);
  shoot(V(-.045,.076,.111),V(-.4,-.012,.87),.192,.049,.23,-.166,0,-.2);
  shoot(V(.058,.073,.115),V(.47,.01,.84),.192,.045,.24,-.161,0,.29);

  function flower(at,normal,scale,weight,phase) {
    const n=normal.clone().normalize(), [ex,ey]=basis(n);
    const radial=a=>ex.clone().multiplyScalar(cos(a)).addScaledVector(ey,sin(a));
    const p=(x,y,a)=>at.clone().addScaledVector(n,y*scale).addScaledVector(radial(a),x*scale);
    // Stagger the lower tepals, waxy petals and the cupped inner row.
    for (let i=0;i<6;i++) {
      const a=phase+i*PI/3;
      const size=scale*jitter(.091);
      blade(p(0,-.012,a),radial(a-.23),n,size*.113,scale*.024,.09,-.155,bract,leaf,weight,.91,0);
      blade(at,radial(a),n,size*.151,scale*.047,.184,.167*jitter(.47),warm,corolla,weight,1,scale>.7?2:1);
      const b=a+.5236;
      blade(p(.004,.006,b),radial(b),n,size*.109,scale*.038,.186,.525*jitter(.31),fire,corolla,weight,1,scale>.7?2:1);
    }
    // Faceted mineral-rich stigma, ringed by thick golden pollen sacs.
    crystal(at,p(0,.093,0),.024*scale,6,.391,'sap',weight);
    for (let i=0;i<8;i++) {
      const a=i*PI/4+phase;
      const end=p(.031,.065*jitter(.153),a);
      vine([p(.014,.014,a),p(.021,.047,a),end],.0043*scale,.0036*scale,3,5,gold,()=>weight,pollen);
      drop(pollen,end,n,.0089*scale,.0121*scale,0xf4800d,0xffef73,weight);
    }
  }
  flower(heart,V(.43,.59,.89),1,.54,.335);
  flower(side,V(-.341,.493,1),.61,.46,.075);
  const budAxis=V(.84,-.29,.27).normalize(), [right,top]=basis(budAxis);
  for (let j=0;j<5;j++) {
    const a=j*TAU/5;
    const radial=right.clone().multiplyScalar(cos(a)).addScaledVector(top,sin(a));
    blade(budEnd,budAxis,radial,.092,.025,.285,.115,warm,corolla,.67,1,0);
    blade(budEnd,budAxis,radial,.055,.015,.24,.433,greens,leaf,.67,.86,0);
  }
  // The reverse of the host is rooted too.
  const rear=(x,y)=>cling(x,y,.005,-1);
  const back=vine([V(-.125,.119,-.06),rear(-.132,.207),rear(-.108,.253),rear(-.074,.277),
    rear(-.031,.288),V(.048,.307,-.067),main.pt(.68)],.012,.008,18,7,bark);
  vine([back.pt(.319),rear(-.140,.289),rear(-.171,.327),rear(-.181,.343)],.007,.002,10,6,copper);
  vine([back.pt(.418),rear(-.101,.307),rear(-.083,.324),rear(-.062,.35),
    rear(-.065,.383)],.005,.0015,10,6,copper);
  shoot(back.pt(.278),V(-.31,.10,-.82),.116,.034,.19,-.27,0,.45);
  shoot(back.pt(.351),V(.47,.14,-.67),.106,.032,.23,-.35,0,-.55);
  for (const t of [.303,.451,.571]) {
    const p=main.pt(t), tangent=main.pt(t+.015).sub(main.pt(t-.015)).normalize();
    drop(stem,p,tangent,.0205,.021,0x80263d,0xe47c40,main.w(t));
    drop(pollen,p.clone().add(V(.001,.011,.014)),tangent,.004,.005,0xd73c20,0xffc44a,main.w(t));
  }
  for (const m of [ore,stem,leaf,corolla,pollen,blue]) m.close(root);
  return root;
}
