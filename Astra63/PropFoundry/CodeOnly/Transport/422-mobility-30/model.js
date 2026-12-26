import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Municipal horse trough. Oval casting with integral pump table and tethering rings.
export const view=[.661,.66,1];
export function createProp(){
  const group=new THREE.Group(), parts=new Map(),pi=Math.PI,V=THREE.Vector3;
  const mat=(name,color,metalness=.29,roughness=.49)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const body=mat('Moss green stove enamel',0x226254),
        panel=mat('Inset bottle green panels',0x164941),
        ridge=mat('Edge worn malachite moulding',0x3e8571),
        shadow=mat('Oxidized inner cast iron',0x273e40,.34,.61),
        iron=mat('Blacksmith ironwork',0x36444a,.5,.54),
        steel=mat('Oily steel pump linkage',0x819090,.58,.4),
        brass=mat('Hand polished gunmetal brass',0xe2ac56,.59,.34),
        bronze=mat('Brown bronze wear',0xa7693a,.49,.42),
        dark=mat('Drain and nail recesses',0x1e302f,.2,.55),
        pale=mat('Rubbed rim edge',0x99aa9f,.48,.41),
        wood=mat('Oiled walnut lever grip',0x995435,.07,.52),
        stone=mat('Dressed buff limestone',0xc3b199,.04,.82),
        stone2=mat('Weather stained sandstone',0x998671,.03,.84),
        stone3=mat('Dark stone footings',0x807462,.02,.86),
        water=mat('Spring water in shaded basin',0xffffff,.13,.24),
        stream=mat('Bright turquoise pour',0x6bbabe,.12,.19),
        sheen=mat('Reflected sky on ripples',0xb5e5df,.07,.2),
        ripples=mat('Dark ripple troughs',0x327b86,.11,.28);
  water.vertexColors=true;
  function put(g,m,x=0,y=0,z=0){
    if(!parts.has(m))parts.set(m,[]);
    g.translate(x,y,z);
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=.006,a=0){
    put(new RoundedBoxGeometry(w,h,d,1,b).rotateX(a),m,x,y,z);
  }
  function cyl(m,x,y,z,r,l,axis='y',n=24,rt=r){
    const g=new THREE.CylinderGeometry(rt,r,l,n);
    if(axis==='z')g.rotateX(pi/2);
    if(axis==='x')g.rotateZ(-pi/2);
    put(g,m,x,y,z);
  }
  function tube(m,r,points,n=16,segs=10){
    const c=new THREE.CatmullRomCurve3(points.map(v=>new V(...v)));
    put(new THREE.TubeGeometry(c,n,r,segs,false),m);
  }
  function outline(shape,depth,b=.004){
    return new THREE.ExtrudeGeometry(shape,{depth:depth-b*2,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:16}).translate(0,0,b-depth/2);
  }
  const sides=[-1,1],half=.915;
  // Ordered perimeter samples (x, z) for a racetrack-shaped tank. All sections
  // share the same stations so the cast lip, ogee and curved ends line up.
  function loop(c,r){
    const row=[];
    for(const s of sides){
      for(let i=0;i<18;i++)row.push([s*(c-c*i/9),s*r]);
      for(let j=0;j<22;j++){
        const a=(j/22-.5)*pi;
        row.push([-s*(c+Math.cos(a)*r),-s*Math.sin(a)*r]);
      }
    }
    return row;
  }
  function strips(m,rows,colors){
    const pos=rows.flat(2),idx=[],n=rows[0].length;
    for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
      const v=(i-1)*n+j,w=(i-1)*n+(j+1)%n;
      idx.push(v,v+n,w,w,v+n,w+n);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    if(colors)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(idx);g.computeVertexNormals();put(g,m);
  }
  const course=(m,...profile)=>strips(m,profile.map(([r,y])=>loop(half,r).map(([x,z])=>[x,y,z])));
  course(shadow,[.009,.276],[.268,.276],[.317,.296],[.343,.326]);
  box(shadow,0,.281,0,1.86,.012,.07);
  course(iron,[.303,.288],[.342,.299],[.351,.328],[.353,.353]);
  course(ridge,[.341,.323],[.367,.345],[.368,.361],[.357,.378]);
  course(body,[.355,.365],[.367,.411],[.425,.753],[.437,.79]);
  course(bronze,[.366,.389],[.371,.402],[.368,.409]);
  course(ridge,[.422,.739],[.439,.753],[.443,.776],[.452,.798]);
  course(brass,[.439,.759],[.445,.763],[.446,.775],[.441,.779]);
  course(panel,[.449,.788],[.468,.802],[.478,.817],[.478,.849]);
  course(ridge,[.477,.834],[.486,.846],[.488,.863],[.479,.874],[.435,.874],[.421,.86]);
  course(pale,[.48,.869],[.476,.876],[.444,.876],[.438,.871]);
  course(shadow,[.425,.864],[.413,.848],[.407,.794],[.378,.604],[.35,.394],[.298,.356],[.01,.353]);
  box(shadow,0,.348,0,1.86,.011,.052);
  // Twin tenoned stone sleepers with a steel bedding plate and anchor bolts.
  for(const e of sides){
    const x=e*.752;
    box(stone3,x,.033,0,.491,.066,.863,.017);
    box(stone2,x,.084,0,.459,.058,.837,.014);
    box(stone,x,.157,0,.385,.132,.741,.022);
    box(stone2,x,.223,0,.418,.046,.787,.012);
    box(stone,x,.25,0,.46,.045,.828,.013);
    box(iron,x,.28,0,.401,.028,.771,.005);
    for(const s of sides){
      for(const dx of [-.112,.112])cyl(steel,x+dx,.31,s*.35,.027,.032,'y',6);
      box(stone2,x,.161,s*.371,.243,.047,.008,.004);
    }
  }
  // Raised field on each flank, pitched to meet the sloping tank wall.
  const slope=.167;
  function mounted(m,g,s,x,y,t=0){
    g.translate(0,0,s*t).rotateX(s*slope);
    put(g,m,x,y,s*(.367+(y-.411)*.17));
  }
  function field(m,w,h,d,t,s){
    const k=.054;
    const path=[[-w+k,-h],[w-k,-h],[w,-h+k],[w,h-k],[w-k,h],[-w+k,h],[-w,h-k],[-w,-h+k]];
    mounted(m,outline(new THREE.Shape(path.map(v=>new THREE.Vector2(...v))),d),s,0,.573,t);
  }
  function button(m,s,x,y,offset,r,d,n=16){
    mounted(m,new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),s,x,y,offset);
  }
  for(const s of sides){
    field(ridge,.883,.157,.026,.009,s);
    field(bronze,.859,.14,.017,.023,s);
    field(panel,.848,.129,.019,.03,s);
    for(const e of sides){
      const x=e*.716;
      button(body,s,x,.623,.049,.089,.044,20);
      button(bronze,s,x,.623,.075,.061,.027,20);
      button(brass,s,x,.623,.108,.033,.058,8);
      put(new THREE.TorusGeometry(.084,.014,8,28),bronze,x,.55,s*.522);
      box(brass,x,.625,s*.531,.063,.065,.055,.012);
      cyl(iron,x,.625,s*.567,.016,.016,'z',6);
      for(let k=0;k<2;k++)mounted(k?ridge:body,new RoundedBoxGeometry(.309-.073*k,.014,.013,1,.005),s,e*.389,.574+.049*(k-.5),.044);
    }
    // Brass shoe with raised heels and punched nail holes, left open at the top.
    const shoe=new THREE.Shape();
    const start=.775*pi, stop=2.225*pi;
    shoe.absarc(0,0,.132,start,stop,false);
    shoe.absarc(0,0,.088,stop,start,true);shoe.closePath();
    mounted(brass,outline(shoe,.025),s,0,.584,.055);
    for(const e of sides)mounted(brass,new RoundedBoxGeometry(.062,.031,.029,1,.008),s,e*.089,.665,.057);
    for(let i=0;i<7;i++){
      const a=(.875+i*.20833)*pi;
      button(dark,s,.11*Math.cos(a),.584+.11*Math.sin(a),.07,.008,.006,6);
    }
  }
  // Concentric colour falloff under the rim, and wind ripples in the open water.
  const surface=[],colors=[];
  const waterY=.783;
  for(let i=12;i>=0;i--){
    const u=.001+i/12;
    const row=loop(.915*Math.sqrt(u),.41*u).map(([x,z])=>{
      const k=Math.sin(22*z+4*x)*.035+.042*Math.sin(x*5-z*13);
      const shade=new THREE.Color(0x57adab).lerp(new THREE.Color(0x205965),u**4*.81).multiplyScalar(.96+k);
      colors.push(shade.r,shade.g,shade.b);
      return [x,waterY+.0016*Math.cos(25*z+x*7),z];
    });
    surface.push(row);
  }
  strips(water,surface,colors);
  box(ripples,0,.778,0,.09,.009,.026,.003);
  // The pump bolts to a D-shaped platform that bridges the left end of the rim.
  const cover=new THREE.Shape();
  cover.moveTo(-.841,.46);cover.lineTo(-half,.46);
  cover.absarc(-half,0,.46,.5*pi,1.5*pi,false);cover.lineTo(-.841,-.46);cover.closePath();
  put(outline(cover,.049,.009).rotateX(pi/2),panel,0,.889,0);
  box(ridge,-.842,.89,0,.039,.067,.944,.011);
  for(const s of sides){
    cyl(brass,-.893,.919,s*.379,.022,.025,'y',8);
    cyl(steel,-1.199,.916,s*.291,.019,.026,'y',6);
  }
  const pump=-1.062;
  const section=(m,y,r,l,rt=r)=>cyl(m,pump,y,0,r,l,'y',32,rt);
  section(iron,.939,.211,.058,.193);
  for(let j=0;j<8;j++){
    const a=j*pi/4;
    cyl(brass,pump+Math.cos(a)*.173,.974,.173*Math.sin(a),.019,.021,'y',6);
  }
  section(ridge,.991,.158,.055,.138);
  section(body,1.089,.133,.167,.114);
  section(brass,1.144,.127,.029);
  section(panel,1.296,.113,.291);
  section(ridge,1.429,.13,.058);
  section(brass,1.465,.139,.026);
  section(body,1.504,.136,.058,.093);
  section(iron,1.541,.081,.039);
  section(brass,1.565,.071,.024);
  section(steel,1.625,.032,.132);
  for(let j=0;j<12;j++){
    const a=j*pi/6;
    cyl(ridge,pump+Math.cos(a)*.114,1.293,.114*Math.sin(a),.009,.248,'y',8);
  }
  // Pivot and plunger fork with a curved forged lever.
  for(const s of sides){
    tube(steel,.026,[[pump,1.478,s*.077],[-1.19,1.532,s*.075],[-1.245,1.648,s*.061]],9);
    tube(iron,.021,[[-1.247,1.65,s*.041],[-1.163,1.686,s*.044],[pump,1.697,s*.043]],8);
  }
  for(const [x,y,r] of [[-1.246,1.65,.048],[pump,1.697,.036]]){
    cyl(iron,x,y,0,r,.163,'z',18);
    for(const s of sides)cyl(brass,x,y,.087*s,r*.71,.026,'z',8);
  }
  tube(iron,.032,[[-1.24,1.65,0],[-1.359,1.594,0],[-1.448,1.461,0],[-1.49,1.32,0],[-1.555,1.256,0],[-1.607,1.236,0]],24,12);
  cyl(brass,-1.58,1.239,0,.047,.041,'x');
  cyl(wood,-1.67,1.239,0,.043,.161,'x',16,.038);
  cyl(brass,-1.751,1.239,0,.048,.029,'x',16,.041);
  // Spout flange, flared outlet and visible stream falling into the basin.
  cyl(bronze,-.943,1.297,0,.096,.071,'x');
  cyl(brass,-.892,1.297,0,.08,.036,'x');
  tube(brass,.053,[[-.9,1.297,0],[-.726,1.295,0],[-.621,1.265,0],[-.577,1.194,0],[-.573,1.118,0]],24,16);
  cyl(bronze,-.573,1.149,0,.064,.036);
  cyl(brass,-.573,1.115,0,.069,.048,'y',22,.063);
  cyl(dark,-.573,1.089,0,.054,.009);
  cyl(stream,-.573,.937,0,.022,.308,'y',18,.034);
  cyl(sheen,-.565,.939,.022,.005,.298,'y',10,.007);
  put(new THREE.SphereGeometry(.053,18,9).scale(1,.52,1),sheen,-.573,.786,0);
  for(let j=0;j<4;j++){
    const r=.071+j*.066;
    for(const h of [0,1]){
      let pts=[];
      for(let i=0;i<17;i++){
        const a=i*pi*.056+pi*h+j*.74;
        pts.push([-.573+Math.cos(a)*r,.787,Math.sin(a)*r]);
      }
      tube((j+h)%3===0?ripples:sheen,.005-j*.00061,pts,17,6);
    }
  }
  for(const [x,z,l] of [[.161,.198,.211],[.328,.249,.142],[.62,-.234,.353],[.825,-.178,.227],[.92,.043,.109]]){
    tube(stream,.004,[[x-l*.5,.788,z],[x,.788,z+.009],[x+l*.5,.788,z-.004]],8,6);
  }
  // Low screw drain and square key at the opposite end.
  cyl(iron,1.316,.495,0,.08,.068,'x');
  cyl(bronze,1.354,.495,0,.064,.039,'x',12);
  box(brass,1.387,.495,0,.039,.063,.063,.006,.33);
  for(const [m,geos] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geos).translate(.1795,0,0),m);
    mesh.name=m.name;group.add(mesh);
  }
  return group;
}
