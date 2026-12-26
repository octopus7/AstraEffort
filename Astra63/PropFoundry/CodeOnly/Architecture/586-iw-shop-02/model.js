import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Bent shop glass for a 3 m residential corner. Anchor the virtual intersection of
// the two sill centrelines at (0,0,0), 0.63 m above the shop floor. The flush ends
// stop at X = -2 and Z = -2. Clear glazing height 1.6 m. +Z and +X face the street.
export const view=[.73,.386,1];

export function createProp(){
  const root=new THREE.Group(), pi=Math.PI;
  root.name='Curved corner display window';
  const material=(name,color,roughness=.5,metalness=.04)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const granite=material('Warm granite footing',0x998f80,.82,0),
    arris=material('Dressed granite arris',0xc2b199,.74,0),
    frame=material('Dark teal shopfront paint',0x255052,.44),
    bevel=material('Hand rubbed green edges',0x437a70,.46),
    recess=material('Recessed green paint',0x143735,.63),
    iron=material('Lead glazing bars',0x384448,.48,.47),
    brass=material('Brushed brass beads',0xd9a959,.34,.62),
    gold=material('Polished brass edges',0xf0cb7e,.28,.66),
    walnut=material('Stained oak nosing',0x814028,.45),
    oak=material('Polished oak display deck',0xc68146,.47),
    cream=material('Ivory painted interior',0xe6cba2,.5),
    opal=material('Opal glass border',0xffdaa0,.29,.09),
    amber=material('Honey amber transom glass',0xe3a044,.27,.14),
    ruby=material('Copper ruby glass',0xa63c28,.24,.17),
    jade=material('Jade green glass',0x3f8970,.25,.15),
    glass=material('Curved blue plate glass',0xffffff,.17,.16);
  glass.vertexColors=true;glass.transparent=true;glass.depthWrite=false;glass.side=THREE.DoubleSide;
  const add=(g,m)=>{
    const o=new THREE.Mesh(g,m);root.add(o);return o;
  };
  // s is distance along the sill, measured from the centre of the bend.
  const R=1.236,A=R*pi/4,L=A+2-R;
  const angle=s=>Math.max(0,Math.min(pi/2,pi/4+s/R));
  function point(s,d,y){
    if(s< -A)return [-R+s+A,y,d];
    if(s>A)return [d,y,-R-s+A];
    const t=angle(s);return [(R+d)*Math.sin(t)-R,y,(R+d)*Math.cos(t)-R];
  }
  function locate(o,s,d,y){
    o.position.set(...point(s,d,y));o.rotation.y=angle(s);return o;
  }
  function studs(m,s,d,y,r,h,n=10){
    const o=locate(add(new THREE.CylinderGeometry(r,r,h,n).rotateX(pi/2),m),s,d,y);return o;
  }
  const block=(m,s,d,y,w,h,t)=>locate(add(new THREE.BoxGeometry(w,h,t),m),s,d,y);
  const lozenge=(m,s,d,y,w,h,t)=>{
    const g=new THREE.BoxGeometry(1,1,t);g.rotateZ(pi/4).scale(w/Math.SQRT2,h/Math.SQRT2,1);
    return locate(add(g,m),s,d,y);
  };
  function stations(a,b,n=22){
    const st=[a];
    for(let j=0;j<=n;j++){
      const x=-A+2*A*j/n;
      if(x>a+1e-5&&x<b-1e-5)st.push(x);
    }
    st.push(b);return st;
  }
  function geometry(p,uv,index){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();return g;
  }
  // Profile sweep with separate arrises, smooth tangents through the turn and capped ends.
  function run(m,profile,a=-L,b=L){
    const p=[],uv=[],idx=[],st=stations(a,b),k=profile.length;
    const length=profile.map(([d,y],i)=>{
      const q=profile[(i+1)%k];return Math.hypot(q[0]-d,q[1]-y);
    });
    const perimeter=length.reduce((u,v)=>u+v,0);
    let v=0;
    for(let j=0;j<k;j++){
      const begin=p.length/3;
      st.forEach((s,i)=>{
        const q=profile[j],r=profile[(j+1)%k],u=(s-a)/(b-a);
        p.push(...point(s,...q),...point(s,...r));
        uv.push(u,v/perimeter,u,(v+length[j])/perimeter);
        if(i){
          const a=begin+2*i;
          idx.push(a-2,a,a-1,a,a+1,a-1);
        }
      });
      v+=length[j];
    }
    const contour=profile.map(([d,y])=>new THREE.Vector2(d,y));
    const caps=THREE.ShapeUtils.triangulateShape(contour,[]);
    const ext=new THREE.Box2().setFromPoints(contour),range=ext.getSize(new THREE.Vector2());
    for(const s of [a,b]){
      const begin=p.length/3;
      for(const [d,y] of profile){
        p.push(...point(s,d,y));
        uv.push((d-ext.min.x)/range.x,(y-ext.min.y)/range.y);
      }
      for(const [i,j,k] of caps)idx.push(i+begin,(s===a?j:k)+begin,(s===a?k:j)+begin);
    }
    add(geometry(p,uv,idx),m);
  }
  function rail(m,y,h,d0,d1,r=0,a=-L,b=L){
    const t=y+h;
    const profile=r>0?[[d0+r,y],[d1-r,y],[d1,y+r],[d1,t-r],[d1-r,t],[d0+r,t],[d0,t-r],[d0,y+r]]:
      [[d0,y],[d1,y],[d1,t],[d0,t]];
    run(m,profile,a,b);
  }
  // A small amount of baked sky and reflected light retains the curvature in unlit previews.
  function light(s,y){
    const r=y/1.6;
    const band=(p,w)=>Math.exp(-(((s-.55*r-p)/w)**2));
    const f=band(-1.05,.113)*.24+band(-.806,.045)*.145+band(.43,.198)*.08;
    return [.081+.163*r+f,.243+.258*r+f,.31+.29*r+f,.393+.085*r+f*.55];
  }
  function pane(a,b){
    const pos=[],uv=[],idx=[],colors=[],nx=b-a>1?82:24,ny=26;
    for(let j=0;j<=ny;j++){
      const y=1.6*j/ny;
      for(let i=0;i<=nx;i++){
        const s=a+(b-a)*i/nx;
        pos.push(...point(s,.012,y));uv.push(i/nx,j/ny);colors.push(...light(s,y));
        if(i&&j){
          const u=j*(nx+1)+i;
          idx.push(u-nx-2,u-nx-1,u-1,u-1,u-nx-1,u);
        }
      }
    }
    const g=geometry(pos,uv,idx);
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));add(g,glass);
  }

  // Granite plinth, recessed timber stallboard and oak window return.
  rail(granite,-.63,.105,-.159,.169,.008);
  rail(arris,-.526,.035,-.173,.179,.007);
  rail(recess,-.493,.427,-.126,.124);
  rail(frame,-.492,.052,-.143,.148,.006);
  rail(bevel,-.443,.017,-.147,.155,.005);
  const bays=[[-L+.124,-A-.062],[-A+.061,-.359],[-.306,.306],[.359,A-.061],[A+.062,L-.124]];
  for(const [a,b] of bays){
    rail(bevel,-.399,.238,.121,.149,.009,a,b);
    rail(frame,-.38,.2,.141,.161,.008,a+.021,b-.021);
    rail(recess,-.36,.16,.157,.17,.004,a+.042,b-.042);
    rail(frame,-.345,.13,.164,.18,.006,a+.06,b-.06);
    rail(frame,-.394,.228,-.15,-.115,.006,a,b);
    rail(bevel,-.376,.192,-.165,-.143,.004,a+.024,b-.024);
    rail(frame,-.36,.16,-.177,-.163,.005,a+.04,b-.04);
  }
  rail(bevel,-.141,.035,-.169,.173,.008);
  rail(walnut,-.111,.067,-.568,.217,.011);
  rail(brass,-.077,.009,-.574,.221,.002);
  rail(oak,-.046,.046,-.582,.228,.013);
  rail(frame,-.005,.043,-.072,.11,.008);
  rail(brass,.032,.014,-.046,.075,.004);
  // The main light is one bent sheet. Only the short return panes have additional stiles.
  pane(-A,A);pane(-L+.042,-A);pane(A,L-.042);
  for(const s of [-L+.076,-A,A,L-.076]){
    const wide=Math.abs(s)>A+.01,w=wide?.15:.079;
    const fill=(m,y,h,d0,d1,u=w)=>rail(m,y,h,d0,d1,.004,s-u/2,s+u/2);
    fill(frame,0,2.025,-.115,.119);
    fill(bevel,.114,1.387,.112,.139,w*.65);
    fill(recess,.157,1.293,.136,.145,w*.35);
    fill(brass,.157,1.293,.144,.15,.011);
    fill(cream,.14,1.337,-.124,-.11,w*.71);
    for(const [m,y,h,d] of [[frame,.027,.1,.155],[brass,.127,.014,.158],[brass,1.477,.017,.156],
      [frame,1.493,.073,.163],[bevel,1.566,.039,.184]]){
      fill(m,y,h,-.14,d,wide?w:w+.035);
    }
    studs(gold,s,.159,.075,.019,.012);
    studs(gold,s,.168,1.53,.016,.012);
  }
  rail(frame,1.596,.076,-.137,.154,.011);
  rail(brass,1.611,.014,.148,.161,.003);
  rail(bevel,1.665,.042,-.126,.143,.007);
  // A leaded frieze, each roundel set within a diamond of amber cathedral glass.
  rail(opal,1.703,.293,-.009,.026);
  for(const [a,b,n] of [[-L+.121,-A,2],[-A,A,5],[A,L-.121,2]]){
    const w=(b-a)/n;
    for(let i=0;i<=n;i++){
      const u=a+w*i;
      rail(iron,1.705,.287,-.026,.049,.003,u-.014,u+.014);
      if(i===n)break;
      const s=u+w/2;
      for(const side of [-1,1]){
        const d=side===1?.041:-.023;
        lozenge(iron,s,d,1.847,w*.905,.266,.018);
        lozenge(amber,s,d+side*.013,1.847,w*.829,.234,.014);
        studs(brass,s,d+side*.025,1.847,.073,.016,16);
        studs(i%2?ruby:jade,s,d+side*.035,1.847,.055,.014,16);
        studs(gold,s,d+side*.044,1.847,.018,.014,10);
      }
    }
  }
  for(const y of [1.738,1.959])rail(brass,y,.01,.028,.039);
  rail(bevel,1.988,.041,-.134,.138,.007);
  rail(recess,2.024,.044,-.16,.166,.008);
  rail(frame,2.064,.163,-.145,.151,.006);
  for(const y of [2.085,2.194])rail(brass,y,.011,.15,.162,.002);
  for(const s of [-L+.104,-A,0,A,L-.104]){
    lozenge(brass,s,.164,2.145,.144,.103,.016);
    lozenge(recess,s,.177,2.145,.098,.069,.017);
    studs(gold,s,.194,2.145,.018,.019);
  }
  rail(recess,2.217,.026,-.152,.17,.004);
  for(let i=0;i<21;i++){
    const s=(i-10)*(L-.09)/10;
    block(bevel,s,.17,2.266,.082,.066,.079);
  }
  rail(frame,2.238,.058,-.164,.157);
  run(bevel,[[-.178,2.286],[.17,2.286],[.228,2.314],[.233,2.331],[-.177,2.331]]);
  rail(iron,2.329,.041,-.193,.246,.011);

  // Usable display shelf with brass standards, sockets and diagonal stays on the shop side.
  rail(walnut,.662,.043,-.413,-.066,.008,-L+.04,L-.04);
  rail(oak,.703,.025,-.416,-.061,.006,-L+.04,L-.04);
  rail(gold,.679,.01,-.069,-.057,0,-L+.04,L-.04);
  rail(brass,.728,.029,-.098,-.082,.004,-L+.046,L-.046);
  function stay(s,y0,d0,y1,d1,r){
    const v=new THREE.Vector3(...point(s,d0,y0)),w=new THREE.Vector3(...point(s,d1,y1));
    const p=add(new THREE.CylinderGeometry(r,r,v.distanceTo(w),10),brass);
    p.position.copy(v).lerp(w,.5);p.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),w.sub(v).normalize());
  }
  for(const s of [-L+.091,-A,A,L-.091]){
    stay(s,.002,-.355,.655,-.355,.019);
    stay(s,.391,-.355,.644,-.092,.014);
    block(walnut,s,-.266,-.12,.06,.053,.461);
    stay(s,-.34,-.129,-.135,-.482,.014);
    block(brass,s,-.233,.649,.053,.027,.319);
    for(const y of [.018,.392,.621])locate(add(new THREE.CylinderGeometry(.032,.036,.033,12),brass),s,-.355,y);
  }

  const sets=new Map();
  root.updateMatrixWorld(true);
  for(const mesh of root.children){
    const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry;
    g.applyMatrix4(mesh.matrixWorld);
    if(!sets.has(mesh.material))sets.set(mesh.material,[]);
    sets.get(mesh.material).push(g);
  }
  root.clear();
  for(const [m,parts] of sets){
    const mesh=add(mergeGeometries(parts),m);mesh.name=m.name;
  }
  return root;
}
