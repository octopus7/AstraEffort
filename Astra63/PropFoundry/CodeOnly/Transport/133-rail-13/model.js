import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [-.47,.48,1];

export function createProp() {
  const stand = new THREE.Group();
  stand.name = 'Weighted hand throw for turnout points';
  const PI=Math.PI,H=.334,A=36*PI/180;
  const v=(...a)=>new THREE.Vector3(...a);
  const mat=(name,color,metalness=.5,roughness=.43)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const dark=mat('Gunmetal shadow',0x202e34,.62),
    frame=mat('Painted cast steel',0x225055,.43,.51),
    edge=mat('Weathered green rail enamel',0x376b6d,.44),
    iron=mat('Blued steel',0x41606a,.75),
    silver=mat('Machine polished steel',0x9ca9a6,.8,.28),
    brass=mat('Aged brass',0xb88040,.72,.4),
    gold=mat('Oiled brass',0xe0b564,.76,.31),
    red=mat('Red lead enamel',0xb93824,.26,.39),
    rust=mat('Oxidized steel',0x824730,.53,.58),
    yellow=mat('Ochre yellow lever',0xe09729,.29,.43),
    orange=mat('Aged ochre edge',0xb66c20,.38),
    cream=mat('Warm white enamel',0xf1e3bc,.25,.42),
    wood=mat('Polished mahogany grip',0x8e4525,.08,.38),
    groove=mat('Dark figured hardwood',0x512b22,.07,.46);
  function add(g,m,x,y,z) {
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);stand.add(o);return o;
  }
  function box(m,x,y,z,w,h,d,b=.006) {
    return add(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function rod(m,a,b,r,n=16,r2=r) {
    const d=v(...b).sub(v(...a));
    const o=add(new THREE.CylinderGeometry(r2,r,d.length(),n),m,...v(...a).addScaledVector(d,.5).toArray());
    o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return o;
  }
  const pin=(m,x,y,z,r,l,n=20)=>rod(m,[x,y,z],[x,y,z+l],r,n);
  const stud=(m,x,y,z,r,l,n=12)=>rod(m,[x,y,z],[x,y+l,z],r,n);
  const ring=(m,x,y,z,R,r,n=32)=>add(new THREE.TorusGeometry(R,r,7,n),m,x,y,z);
  function face(m,z,d,pts,b=.003,holes=[]) {
    const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    for (const h of holes) s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
    return add(g,m,0,0,z);
  }
  function xy(r,l=0,a=A) {
    return [Math.cos(a)*r-Math.sin(a)*l,H+Math.sin(a)*r+Math.cos(a)*l];
  }
  function leverBox(m,r,l,z,w,h,d,a=A,b=.004) {
    const o=box(m,...xy(r,l,a),z,w,h,d,b);o.rotation.z=a;return o;
  }
  function annulus(m,z,d,ri,ro,start,end,b=.002) {
    const pts=[];
    for(let i=0;i<=36;i++)pts.push(xy(ro,0,start+(end-start)*i/36));
    for(let i=36;i>=0;i--)pts.push(xy(ri,0,start+(end-start)*i/36));
    return face(m,z,d,pts,b);
  }

  // Radiused, pierced bed casting with twin flanged cheeks.
  box(dark,0,.025,0,.972,.05,.433,.016);
  box(frame,0,.052,0,.918,.037,.389,.013);
  box(edge,0,.074,0,.665,.027,.369,.009);
  for(const x of [-.411,.411])for(const z of [-.144,.144]) {
    stud(rust,x,.069,z,.041,.009,16);
    stud(silver,x,.078,z,.034,.006,16);
    stud(brass,x,.084,z,.029,.026,6);
    stud(dark,x,.11,z,.015,.009);
  }
  const side=[[-.322,.081],[-.307,.137],[-.241,.159],[-.174,.244],[-.093,.378],
    [-.061,.414],[0,.43],[.061,.414],[.093,.378],[.174,.244],[.241,.159],[.307,.137],[.322,.081]];
  const window=[[-.13,.127],[-.141,.139],[-.076,.227],[-.046,.233],[0,.221],
    [.046,.233],[.076,.227],[.141,.139],[.13,.127]];
  for(const sign of [-1,1]) {
    const z=.126*sign;
    box(iron,0,.097,z,.667,.043,.097,.01);
    face(frame,z-.031,.062,side,.006,[window]);
    for (const t of [-1,1]) {
      const p=[[.064,.368],[.225,.139],[.195,.133],[.046,.312]];
      face(edge,z+sign*.033-.007,.014,p.map(([x,y])=>[t*x,y]),.003);
      stud(brass,t*.273,.143,z,.028,.029,6);
      stud(dark,t*.273,.172,z,.015,.01,8);
    }
    pin(edge,0,H,z-.056,.107,.112,32);
    pin(dark,0,H,sign*.178-.013,.09,.026,32);
    pin(brass,0,H,sign*.192-.014,.073,.028,32);
    ring(gold,0,H,sign*.205,.067,.004,28);
    stud(brass,0,H+.097,z,.023,.02,6);
    stud(gold,0,H+.117,z,.016,.015);
  }

  // Fixed quadrant. The polished runner shows the path of the sliding heel.
  const q=23*PI/180;
  annulus(frame,-.107,.05,.358,.457,q,PI-q);
  annulus(edge,-.115,.063,.446,.469,q,PI-q);
  annulus(iron,-.109,.058,.354,.368,q,PI-q);
  annulus(silver,-.056,.006,.397,.411,q+.02,PI-q-.02,.001);
  annulus(brass,-.115,.006,.404,.417,q+.02,PI-q-.02,.001);
  for(const a of [q+.048,PI-q-.048]) {
    const sign=Math.sign(Math.cos(a));
    const [x,y]=xy(.411,0,a);
    face(frame,-.112,.055,[[x-.032,.092],[x-.034,y],[x+.032,y],[x+.031,.092]],.005);
    box(edge,x,.093,-.081,.099,.061,.114);
    const stop=a+sign*.002;
    leverBox(iron,.407,0,.006,.137,.044,.227,stop);
    leverBox(brass,.402,sign*.026,.021,.102,.014,.099,stop,.002);
    pin(gold,x,y,.113,.02,.021,6);
    pin(silver,x,y,-.135,.024,.026,6);
    rod(iron,[x,.192,-.083],[sign*.182,.122,-.083],.023);
  }
  for(const deg of [50,90,130]) {
    const [x,y]=xy(.433,0,deg*PI/180);pin(brass,x,y,-.119,.01,.071,8);
  }

  // Forged lever, with swaged centre and shallow stiffening beads.
  face(orange,-.039,.078,[[.046,-.067],[.18,-.052],[.867,-.029],[.981,-.023],
    [.981,.023],[.867,.029],[.18,.052],[.046,.067]].map(p=>xy(...p)),.005);
  for (const s of [-1,1]) {
    face(yellow,s*.041-.004,.008,[[.042,-.057],[.197,-.045],[.846,-.025],[.953,-.02],
      [.953,.02],[.846,.025],[.197,.045],[.042,.057]].map(p=>xy(...p)),.003);
    leverBox(orange,.264,0,s*.045,.313,.033,.007,A,.003);
    leverBox(yellow,.269,0,s*.05,.292,.022,.009,A,.003);
  }
  leverBox(iron,.408,0,.002,.073,.126,.107);
  leverBox(silver,.406,0,.053,.054,.093,.013);
  pin(brass,...xy(.406),.056,.021,.025,6);
  pin(dark,0,H,-.229,.054,.498,24);
  pin(silver,0,H,-.242,.041,.027,6);
  pin(gold,0,H,-.256,.023,.015,8);
  for(const l of [-.021,.019]) {
    face(silver,.046,.001,[[.201,l],[.242,l+.005],[.251,l+.001],[.264,l-.002]].map(p=>xy(...p)),0);
  }

  // Heavy, two-colour vitreous counterweight. Both faces carry the position mark.
  const [cx,cy]=xy(.688);
  pin(dark,cx,cy,-.099,.184,.198,48);
  pin(iron,cx,cy,-.087,.19,.174,48);
  for (const s of [-1,1]) {
    ring(silver,cx,cy,s*.092,.183,.007,48);
    for(const half of [1,-1]) {
      const pts=[];
      for(let i=0;i<=24;i++) {
        const a=PI*i/24;
        pts.push(xy(.688+.169*Math.cos(a),half*(.169*Math.sin(a)+.002)));
      }
      face(half===1?red:cream,.104*s-.008,.016,pts,.002);
    }
    pin(iron,cx,cy,s*.117-.01,.057,.02,32);
    ring(brass,cx,cy,s*.127,.047,.005);
    pin(gold,cx,cy,s*.136-.013,.033,.026,6);
    pin(dark,cx,cy,s*.15-.006,.015,.012,12);
    for(const t of [-.124,.124])pin(brass,...xy(.688,t),s*.113-.005,.013,.01,8);
  }
  function grip(m,r,h,a,b=a,n=20) {
    rod(m,[...xy(r),0],[...xy(r+h),0],a,n,b);
  }
  grip(yellow,.854,.112,.041,.028,12);
  grip(iron,.929,.038,.047,.047);
  grip(brass,.965,.031,.05,.043);
  grip(wood,.988,.047,.043,.035);
  grip(wood,1.035,.114,.035,.041);
  grip(wood,1.149,.035,.041,.047);
  grip(wood,1.184,.016,.047,.04);
  for(const [r,w] of [[1.008,.041],[1.022,.039],[1.165,.045],[1.179,.048]])grip(groove,r,.005,w);
  grip(gold,1.20,.011,.042,.04);
  grip(brass,1.211,.013,.04,.019);
  grip(gold,1.224,.005,.019,.01);

  // Rocking crank and adjustable tie bar to the switch blades.
  const tx=-.101,ty=.145,tz=.243;
  face(iron,.202,.069,[[-.124,.12],[-.147,.165],[-.053,H+.024],[.052,H-.028],[-.066,.118]],.004);
  pin(frame,0,H,.203,.069,.074,24);
  pin(silver,0,H,.277,.055,.009,24);
  pin(gold,0,H,.286,.041,.029,6);
  pin(dark,0,H,.312,.021,.012,12);
  pin(iron,tx,ty,.195,.052,.088,20);
  for(const z of [tz-.066,tz+.05]) {
    box(frame,-.168,ty,z,.147,.075,.026);
    pin(edge,tx,ty,z-.016,.043,.032,20);
  }
  pin(silver,tx,ty,.146,.028,.181,16);
  pin(brass,tx,ty,.32,.029,.022,6);
  box(edge,-.256,ty,tz,.059,.081,.152,.009);
  function tie(m,x,l,r,n=14) {rod(m,[x,ty,tz],[x+l,ty,tz],r,n);}
  tie(silver,-.829,.55,.021);
  tie(brass,-.33,.054,.04,6);
  tie(dark,-.562,.171,.034,8);
  for(const x of [-.579,-.406])tie(gold,x,.027,.038,6);
  for(let i=0;i<5;i++)tie(iron,-.628+.01*i,.004,.023);
  tie(iron,-.854,.104,.037);
  tie(brass,-.782,.027,.041,6);
  // End eye is a bored lug with a brass bushing.
  const eyeX=-.882;
  const eye=ring(iron,eyeX,ty,tz,.049,.027,24);
  eye.rotation.x=PI/2;
  const bushing=ring(brass,eyeX,ty,tz,.032,.011,24);
  bushing.rotation.x=PI/2;bushing.scale.z=2.32;
  return stand;
}
