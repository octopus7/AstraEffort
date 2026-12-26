import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.46,.32,1];

// Fits a 1.600 m wide segmental opening rising to 1.600 m above the sill.
// Spring line at 1.240 m. Seat at sill centre in a .350 m factory wall.
// The projecting stone wash and both trim flanges lap the faces of the wall.
// +Z is the street. The rebate is empty, ready for a separately fitted light.
export function createProp(){
  const root=new THREE.Group(),bins=new Map(),pi=Math.PI;
  root.name='Segmental head window casing';
  const V=(...xyz)=>new THREE.Vector3(...xyz);
  function finish(name,color,roughness=.49,metalness=.1){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,side:THREE.DoubleSide});
  }
  const frame=finish('Dark teal cast frame',0x255052,.42,.27),
    outer=finish('Deep teal molding',0x193e42,.43,.29),
    raised=finish('Brushed verde enamel',0x36706c,.4,.24),
    edge=finish('Faded green edges',0x518980,.42,.19),
    recess=finish('Shadow in rebate',0x142e32,.59,.19),
    arch=finish('Green arch panels',0x2d605c,.46,.23),
    brass=finish('Rolled brass bead',0xd3a054,.34,.64),
    bronze=finish('Weathered bronze',0x906334,.43,.48),
    iron=finish('Oiled hinge steel',0x384749,.37,.59),
    oak=finish('Polished oak lining',0xa45c31,.43,.04),
    grain=finish('Oak chamfer',0xcd8346,.47,.025),
    walnut=finish('Stained rebate',0x673824,.44),
    stone=finish('Warm granite sill',0x998f80,.83,.01),
    light=finish('Granite wash',0xb9aa8f,.79,.015),
    dark=finish('Granite drip groove',0x766d5f,.83,.02),
    chips=finish('Quartz flecks',0xd0c1a7,.78,.04);
  function add(mat,g,p,rot){
    if(rot)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    if(p)g.translate(...p);
    if(!bins.has(mat))bins.set(mat,[]);
    bins.get(mat).push(g.index?g.toNonIndexed():g);
  }
  function box(m,p,d,r=0,rot){add(m,r?new RoundedBoxGeometry(...d,1,r):new THREE.BoxGeometry(...d),p,rot);}
  function disk(m,p,r,h,n=16,rot=[pi/2,0,0]){add(m,new THREE.CylinderGeometry(r,r,h,n),p,rot);}
  function sheet(m,A,B){
    const pos=[],uv=[];
    let u=0;
    for(let i=1;i<A.length;i++){
      const a=A[i-1],b=A[i],c=B[i-1],d=B[i];
      const next=u+V(...b).distanceTo(V(...a));
      const lo=V(...a).distanceTo(V(...c)),hi=V(...b).distanceTo(V(...d));
      pos.push(...a,...b,...c,...b,...d,...c);
      uv.push(u,0,next,0,u,lo,next,0,next,hi,u,lo);
      u=next;
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(m,g);
  }
  const R=(.8*.8+.36*.36)/.72,C=1.6-R;
  // Each depth in the molding profile is struck from the same centre.
  function crown(inset,z,start=0,end=1,n=48){
    const r=R-inset,a=Math.asin((.8-inset)/r);
    return Array.from({length:n+1},(_,k)=>{
      const t=(2*THREE.MathUtils.lerp(start,end,k/n)-1)*a;
      return [r*Math.sin(t),C+r*Math.cos(t),z];
    });
  }
  function loop(inset,z){
    const path=crown(inset,z);
    return [[inset-.8,.047,z],...path,[.8-inset,.047,z]];
  }
  function molding(profile,path=loop,cap=true){
    const lines=profile.map(([d,z])=>path(d,z));
    for(let i=0;i<lines.length;i++){
      const a=lines[i],b=lines[(i+1)%lines.length];
      sheet(profile[i][2],a,b);
    }
    if(cap&&profile.length===4){
      for(const n of [0,lines[0].length-1])
        sheet(profile[1][2],[lines[0][n],lines[1][n]],[lines[3][n],lines[2][n]]);
    }
  }
  molding([[.005,-.18,outer],[.005,.181,frame],[.112,.181,frame],[.112,-.18,outer]]);
  // Outer stop, pocket for the uninstalled sash, and oak interior return.
  molding([[.066,.131,outer],[.066,.199,raised],[.134,.199,outer],[.134,.131,recess]]);
  molding([[.107,.118,bronze],[.107,.136,bronze],[.122,.136,brass],[.122,.118,bronze]]);
  molding([[.11,.086,iron],[.11,.111,iron],[.114,.111,recess],[.114,.086,iron]]);
  molding([[.107,-.174,walnut],[.107,.036,oak],[.117,.036,oak],[.117,-.174,oak]]);
  molding([[.113,.012,grain],[.113,.03,grain],[.122,.03,oak],[.122,.012,walnut]]);
  molding([[.114,-.14,oak],[.114,-.128,grain],[.121,-.128,grain],[.121,-.14,oak]]);
  // Continuous stepped cast-iron face. Narrow proud fillets catch the light.
  molding([[-.055,.176,outer],[-.055,.207,raised],[-.047,.218,edge],[-.03,.218,outer],
    [-.021,.209,frame],[.082,.209,outer],[.095,.201,frame],[.095,.176,frame]]);
  molding([[-.019,.205,raised],[-.012,.219,edge],[.001,.219,outer],[.006,.205,frame]]);
  molding([[.012,.207,outer],[.012,.21,recess],[.072,.21,outer],[.072,.207,outer]]);
  molding([[.076,.206,raised],[.083,.223,edge],[.102,.223,raised],[.111,.206,outer],
    [.132,.206,outer],[.132,.194,outer],[.076,.194,outer]]);
  molding([[.108,.202,bronze],[.113,.214,brass],[.12,.214,brass],[.125,.203,bronze]]);
  // Individual voussoir-shaped raised panels, with a dark margin at each joint.
  for(let i=0;i<13;i++){
    const a=i/13+.003,b=(i+1)/13-.003;
    molding([[.018,.209,outer],[.023,.217,i%3===1?arch:raised],[.06,.217,frame],[.066,.209,outer]],
      (d,z)=>crown(d,z,a,b,4));
  }
  // The rear architrave is stained timber with a small brass quirk.
  molding([[-.038,-.176,walnut],[-.038,-.194,grain],[-.031,-.202,oak],[.092,-.202,walnut],
    [.101,-.211,grain],[.129,-.211,oak],[.129,-.174,walnut]]);
  molding([[-.016,-.199,oak],[-.009,-.212,grain],[.008,-.212,oak],[.014,-.199,walnut]]);
  molding([[.066,-.2,walnut],[.073,-.209,brass],[.079,-.209,bronze],[.082,-.199,walnut]]);
  const bolt=(x,y,z,s=1,r=.012)=>{
    disk(bronze,[x,y,z],r*1.32,.005);
    disk(brass,[x,y,z+s*.005],r,.01,6);
    disk(iron,[x,y,z+s*.0103],r*.42,.0019,8);
  };
  // Stepped shoulders, pilaster grooves, and the lower bearing shoes.
  for(const s of [-1,1]){
    const at=(m,x,y,z,w,h,d,r)=>box(m,[s*x,y,z],[w,h,d],r);
    at(raised,.758,.704,.218,.041,.944,.016,.007);
    at(edge,.758,.706,.227,.006,.916,.005);
    for(const y of [.21,1.185]){
      at(outer,.765,y,.223,.155,.077,.028,.007);
      at(raised,.765,y,.24,.132,.056,.018,.005);
      bolt(s*.765,y,.25,1,.014);
    }
    at(frame,.765,1.239,.218,.187,.079,.074,.008);
    at(raised,.765,1.274,.225,.205,.024,.072,.006);
    at(edge,.765,1.205,.222,.198,.015,.084,.004);
    at(brass,.765,1.247,.258,.18,.01,.008,.002);
    at(outer,.765,.109,.221,.206,.14,.09,.009);
    at(raised,.765,.124,.262,.167,.077,.022,.007);
    at(edge,.765,.178,.227,.209,.027,.093,.005);
    for(const x of [.714,.816])bolt(s*x,.124,.275);
    at(outer,.765,.06,.227,.228,.049,.108,.008);
    at(raised,.758,.076,.286,.205,.012,.009,.003);
    for(const y of [.119,1.208]){
      at(walnut,.76,y,-.202,.159,.149,.028,.007);
      at(oak,.76,y,-.217,.139,.131,.011,.004);
      disk(grain,[s*.76,y,-.226],.047,.01,20);disk(walnut,[s*.76,y,-.231],.034,.011);
      bolt(s*.76,y,-.239,-1,.017);
    }
    // Corner hinges and keepers sit behind the exterior stop.
    for(const y of [.367,1.044]){
      if(s<0){
        at(iron,.677,y,.057,.017,.133,.111,.005);
        at(bronze,.664,y,.064,.034,.118,.046,.003);
        disk(iron,[-.647,y,.079],.018,.17,14,[0,0,0]);
        for(const dy of [-.064,0,.064])disk(brass,[-.647,y+dy,.079],.022,.029,14,[0,0,0]);
        for(const dy of [-.086,.086])disk(bronze,[-.647,y+dy,.079],.018,.013,14,[0,0,0]);
      }else{
        at(bronze,.679,y,.073,.018,.119,.065,.004);
        at(recess,.669,y,.073,.005,.055,.038,.002);
        for(const dy of [-.044,.044])disk(brass,[.668,y+dy,.074],.008,.006,10,[0,0,pi/2]);
      }
    }
  }
  // Center key and a fluted circular boss. Use a tapered outline so the base
  // of the key sits within the face, leaving the clear opening uninterrupted.
  function key(m,w0,w1,y0,y1,z0,z1){
    const path=z=>[[-w0,y0,z],[w0,y0,z],[w1,y1,z],[-w1,y1,z],[-w0,y0,z]];
    sheet(m,path(z0),path(z1));
    for(const z of [z0,z1])sheet(m,path(z).slice(0,2),path(z).slice(2,4).reverse());
  }
  key(outer,.071,.108,1.465,1.674,.182,.244);
  key(raised,.058,.091,1.478,1.657,.243,.26);
  box(frame,[0,1.672,.222],[.239,.039,.101],.008);
  box(edge,[0,1.693,.223],[.226,.011,.093],.004);
  disk(outer,[0,1.571,.263],.061,.016,24);
  disk(bronze,[0,1.571,.273],.05,.013,24);
  disk(frame,[0,1.571,.281],.038,.009,24);
  for(let k=0;k<8;k++){
    const a=k*pi/4;
    box(brass,[.025*Math.sin(a),1.571+.025*Math.cos(a),.286],[.008,.019,.007],.003,[0,0,-a]);
  }
  bolt(0,1.571,.289,1,.014);
  key(oak,.063,.085,1.473,1.641,-.221,-.194);
  bolt(0,1.56,-.223,-1,.019);
  // Solid stone sill with a sloped wash to the street and a proper undercut.
  box(stone,[0,-.056,.043],[1.856,.124,.551],.018);
  box(dark,[0,-.116,.034],[1.808,.023,.505],.007);
  box(light,[0,-.004,.22],[1.888,.041,.262],.009,[.071,0,0]);
  box(stone,[0,-.043,.32],[1.872,.061,.059],.009);
  box(dark,[0,-.075,.316],[1.833,.008,.028],.004);
  box(frame,[0,.029,.031],[1.592,.062,.402],.009);
  box(outer,[0,.049,.158],[1.422,.059,.089],.007);
  box(raised,[0,.077,.172],[1.404,.014,.098],.005);
  box(brass,[0,.083,.139],[1.38,.008,.013],.003);
  box(oak,[0,.047,-.129],[1.593,.066,.232],.011);
  box(grain,[0,.059,-.245],[1.585,.022,.016],.005);
  box(recess,[0,.059,.05],[1.374,.01,.032],.003);
  for(const s of [-1,1]){
    for(const x of [.296,.526])box(recess,[s*x,.044,.233],[.063,.014,.009],.004);
    for(const x of [.197,.535])disk(bronze,[s*x,.082,-.156],.008,.004,10,[0,0,0]);
  }
  // A few broken mineral inclusions along the exposed granite arris.
  for(let i=0;i<63;i++){
    const x=.906*Math.sin(7.841*i+.3),y=-.055+.013*Math.cos(i*3.61);
    const g=new THREE.OctahedronGeometry(1);
    g.scale(.0023+.004*Math.abs(Math.sin(5*i)),.0028,.0011);
    add(i%3===0?dark:chips,g,[x,y,.34945],[0,0,.44*Math.sin(i)]);
  }
  for(const [mat,list] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(list),mat);
    mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
