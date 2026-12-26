import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[1,.89,.60];

export function createProp(){
  const boat=new THREE.Group();
  boat.name='Clinker built pulling lifeboat';
  const V=(...p)=>new THREE.Vector3(...p), PI=Math.PI,TAU=2*PI;
  const {sin,cos,abs,max,min}=Math;
  const batches=new Map();
  function mat(name,color,roughness=.63,metalness=.035){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const red=mat('Red oxide bottom paint',0xa5402d), redLight=mat('Worn antifouling',0xbf5638),
    dark=mat('Caulked plank seams',0x51352c), cream=mat('Aged lead white',0xf1d7a9),
    bone=mat('Sun bleached enamel',0xffe8bd), buff=mat('Inside ivory',0xd6b484),
    green=mat('Bottlegreen rails',0x194f4e,.49,.18), jade=mat('Gunwale cap paint',0x33716b,.48,.15),
    vermilion=mat('Vermilion stripe',0xe3562f,.47,.11), brass=mat('Gunmetal fittings',0xc78a42,.39,.65),
    rivet=mat('Copper roves',0x8a532f,.51,.49), iron=mat('Forged iron hooks',0x354042,.47,.59),
    teak=mat('Varnished teak',0xaf5f2e,.53), elm=mat('Golden elm',0xd28a46),
    oak=mat('Dark oak',0x7d4327), wood=mat('Sawn cedar',0xb97a48,.78),
    ash=mat('Oiled ash',0xe9ad63,.49), braid=mat('Natural hemp',0xe3bc77,.86),
    cord=mat('Hemp whipping',0xa66d35,.82), cork=mat('Lifeline cork',0xd9974d,.79),
    canvas=mat('Rolled oilcloth',0x4a7772,.87),cloth=mat('Folded oilcloth seam',0x3d6262,.84);
  function add(m,g,p=[0,0,0],r=null){
    if(r instanceof THREE.Quaternion)g.applyQuaternion(r);
    else if(r)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)));
    g.translate(...p);
    g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,p,d,r=0,e=null){
    add(m,r?new RoundedBoxGeometry(...d,1,r):new THREE.BoxGeometry(...d),p,e);
  }
  function cyl(m,a,b,r,R=r,n=10){
    const dir=V(...b).sub(V(...a));
    add(m,new THREE.CylinderGeometry(R,r,dir.length(),n),dir.clone().multiplyScalar(.5).add(V(...a)).toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  }
  function tube(m,pts,r,n=12,sides=6){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,sides,false));
  }
  function ring(m,p,r,t,axis=[0,0,1],n=16,k=6){
    add(m,new THREE.TorusGeometry(r,t,k,n),p,new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(...axis).normalize()));
  }
  function strip(m,rows,closed=false){
    const g=new THREE.BufferGeometry(),n=rows[0].length,I=[];
    g.setAttribute('position',new THREE.Float32BufferAttribute(rows.flat(2),3));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-(closed?0:1);i++){
      const a=n*j+i,b=n*j+(i+1)%n;
      I.push(a,b,b+n,a,b+n,a+n);
    }
    g.setIndex(I);g.computeVertexNormals();add(m,g);
  }
  // Transverse offsets at the lands of the eight overlapping strakes.
  const stations=[0,.26,.466,.626,.765,.862,.929,.976,1];
  const heights=[0,.057,.143,.256,.397,.542,.701,.847,1];
  const rel=v=>{
    const k=max(0,min(7,Math.floor(v)));
    return [stations,heights].map(t=>t[k]+(t[k+1]-t[k])*(v-k));
  };
  function pt(s,c,v,u=0,h=0){
    const [f,y]=rel(v);
    return [s*(.036+.789*f*(1-c*c)*(1+.123*c*c)+u),.063+.732*y+(.11+.048*y)*c*c+.085*c**4+h,c*(1.95+.30*y)];
  }
  function at(s,z,v,u=0,h=0){return pt(s,z/(1.95+.30*rel(v)[1]),v,u,h)}
  const profile=(s,v,u=0,h=0,N=32)=>Array.from({length:N+1},(_,i)=>pt(s,s*(1-2*i/N),v,u,h));
  function rail(s,m,p){strip(m,p.map(([v,u,h])=>profile(s,v,u,h)))}
  for(const s of [-1,1]){
    const colors=[red,red,redLight,red,cream,bone,cream,vermilion];
    for(let j=0;j<8;j++){
      const lip=j>1?.013:.006;
      rail(s,colors[j],[[j,-.006,-.006],[j,lip,-.009],[j+.09,lip+.002,0],[j+1,0,0]]);
      rail(s,j<3?oak:j<6?wood:buff,[[j+1,-.024,0],[j,-.024,.002]]);
      if(j>0)rail(s,j<4?dark:rivet,[[j,-.006,-.011],[j,lip,-.009]]);
    }
    rail(s,green,[[7.82,.002],[7.83,.032],[7.96,.038],[8.17,.028],[8.17,-.057],[8.01,-.063],[7.86,-.058],[7.82,-.022]]);
    rail(s,jade,[[8.11,.035],[8.19,.024],[8.19,-.046],[8.116,-.062]]);
    rail(s,elm,[[6.83,.004],[6.87,.018],[7.029,.018],[7.056,.003]]);
    rail(s,green,[[3.94,.002],[3.96,.019],[4.12,.017],[4.13,.006]]);
    rail(s,oak,[[5.91,-.022],[5.93,-.059],[5.5,-.061],[5.47,-.022]]);
    // Raised oak frames with wide bearing faces, copper nails above the waterline.
    for(let j=-5;j<=5;j++){
      const z=j*.325;
      function rib(v,d,off){return at(s,z+off,v,-.022-d,.014)}
      const path=(off,d)=>Array.from({length:9},(_,i)=>rib(i,d,off));
      strip(teak,[path(.029*s,0),path(.029*s,.037),path(-.029*s,.037),path(-.029*s,0)]);
      for(const v of [4.32,6.25,7.42]){
        const a=at(s,z,v,.001),b=at(s,z,v,.024);
        cyl(rivet,a,b,.013,.016,7);
      }
    }
  }
  // Rockered keel, angled stems and their bronze shoes.
  for(const s of [-1,1]){
    function edge(y,x,z){return [x*s,.11*z*z+.085*z**4+y,1.95*z]}
    const p=(y,x)=>Array.from({length:25},(_,j)=>edge(y,x,s*(1-2*j/24)));
    strip(oak,[p(.000,.045),p(.011,.054),p(.069,.054),p(.122,.034),p(.122,0)]);
    strip(brass,[p(.000,0),p(.000,.045),p(.016,.056)]);
    const stem=[[0,.215,1.899*s],[0,.318,1.995*s],[0,.792,2.19*s],[0,1.045,2.259*s],[0,1.123,2.271*s]];
    tube(oak,stem,.064,16,8);
    tube(brass,stem.map(([x,y,z])=>[x,y-.026,z+s*.048]),.022,14,6);
    cyl(brass,[0,1.081,s*2.264],[0,1.135,s*2.276],.071,.063,10);
    ring(iron,[0,.87,2.257*s],.062,.013,[1,0,0]);
    cyl(iron,[0,.869,2.128*s],[0,.869,2.229*s],.024);
  }
  // Slatted bilge boards, wooden thwarts and enclosed flotation lockers.
  for(let j=-3;j<=3;j++){
    const d=3.24-.127*j*j;
    box(j%2===0?elm:wood,[.102*j,.207,0],[.095,.036,d],.008);
    for(const s of [-1,1])cyl(rivet,[.102*j,.222,s*(d/2-.06)],[.102*j,.229,s*(d/2-.06)],.01,.01,6);
  }
  for(const z of [-.858,0,.858]){
    const w=abs(at(1,z,5.72,-.029)[0]),y=.581+.043*z*z;
    for(const j of [-1,1]){
      box(j>0?elm:wood,[0,y,z+j*.0745],[2*w,.067,.146],.015);
      for(const s of [-1,1]){
        cyl(brass,[s*(w-.107),y+.031,z+j*.072],[s*(w-.107),y+.038,z+j*.072],.016,.015,8);
      }
    }
    box(oak,[0,y-.054,z],[1.94*w,.059,.172],.018);
    for(const s of [-1,1]){
      box(green,[s*w*.685,y-.162,z],[.219,.226,.212],.031);
      box(jade,[s*w*.685,y-.173,z+.104],[.185,.172,.021],.01);
      cyl(teak,[s*w*.615,y-.107,z],[s*.242,.227,z],.029,.041,8);
      tube(brass,[[s*(w-.126),y+.041,z],[s*(w-.025),y+.054,z],at(s,z,7.52,-.074)],.017,6,5);
    }
  }
  // Breasthooks and end platforms pick up the flared hull shape.
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const z=1.497+j*.091,d=.086;
      const P=(z,h,side)=>at(side,s*z,7.638,-.029,h);
      const seq=(z,h)=>[P(z,h,-s),P(z,h,s)];
      strip(j%3===0?wood:elm,[seq(z+d,.019),seq(z,.019),seq(z,-.037),seq(z+d,-.037),seq(z+d,.019)]);
    }
    box(oak,[0,.669,1.498*s],[.741,.272,.054],.018);
    box(teak,[0,.731,1.467*s],[.667,.133,.022],.009);
    for(const x of [-.205,0,.205]){
      box(brass,[x,.765,1.45*s],[.044,.098,.022],.008);
    }
    // Lifting ring and triangular tip.
    const t=at(1,2.037*s,7.8)[1];
    cyl(brass,[0,t-.09,2.027*s],[0,t+.031,2.027*s],.063,.05);
    ring(iron,[0,t+.063,2.028*s],.061,.013,[1,0,0]);
  }
  // Four deep lifeline bights per side and seized cork floats.
  for(const s of [-1,1]){
    for(const z of [-1.739,-.903,0,.903,1.739]){
      const p=at(s,z,7.63,.047);
      ring(brass,p,.032,.011,[0,0,1],10,5);
      cyl(brass,at(s,z,7.63,-.007),p,.024,.021,8);
    }
    for(const [a,b] of [[-1.739,-.903],[-.903,0],[0,.903],[.903,1.739]]){
      const curve=t=>{
        const z=a+(b-a)*t,k=sin(PI*t);
        return at(s,z,7.631-k*2.20,.049+.017*k);
      };
      tube(braid,Array.from({length:13},(_,i)=>curve(i/12)),.016,16);
      for(const t of [.364,.500,.636]){
        const p=curve(t-.061),q=curve(t+.061),P=V(...p),Q=V(...q);
        cyl(t===.5?vermilion:cork,p,q,.052,.052,12);
        cyl(braid,P.clone().lerp(Q,.06).toArray(),P.clone().lerp(Q,.18).toArray(),.054,.054,10);
        cyl(braid,P.clone().lerp(Q,.82).toArray(),P.clone().lerp(Q,.94).toArray(),.054,.054,10);
      }
    }
    // Bronze rowlocks face across the rails.
    for(const z of [-.426,.426]){
      const [x,y]=at(s,z,8.19,-.007);
      box(brass,[x,y+.01,z],[.119,.032,.179],.014,[0,s*z*.26,0]);
      cyl(iron,[x,y+.019,z],[x,y+.099,z],.024);
      tube(brass,[[x,y+.174,z-.073],[x,y+.112,z-.061],[x,y+.087,z],[x,y+.112,z+.061],[x,y+.174,z+.073]],.018,10);
      for(const j of [-1,1])cyl(brass,[x,y+.153,z+j*.073],[x,y+.184,z+j*.073],.026,.023,8);
    }
  }
  // Two ash oars. Narrow shoulders widen into shallow dished blades.
  for(const s of [-1,1]){
    const oar=(z,a=0,b=0)=>[s*.157+.082*z+a,.688-.012*z+b,-z];
    const blade=(z,w,h,curve)=>Array.from({length:12},(_,i)=>{
      const a=i*TAU/12,k=sin(a);
      return oar(z,w*k,h*cos(a)+curve*k*k);
    });
    const stations=[ [.492,.037,.038,0],[.714,.057,.032,.004],[.927,.095,.025,.009],
      [1.216,.107,.021,.014],[1.324,.103,.019,.014],[1.366,.081,.016,.009],[1.381,.012,.006,0] ];
    for(let i=0;i<stations.length-1;i++){
      strip(i===3?green:i>=4?vermilion:ash,[blade(...stations[i]),blade(...stations[i+1])],true);
    }
    cyl(ash,oar(-1.31),oar(.50),.041,.038,12);
    cyl(teak,oar(-1.433),oar(-1.292),.026,.031,12);
    cyl(brass,oar(-1.331),oar(-1.299),.038,.044);
    cyl(oak,oar(-.687),oar(-.342),.049,.049,12);
    for(const z of [-.708,-.367])cyl(cord,oar(z),oar(z+.044),.058,.058,12);
    tube(elm,[oar(.46,0,.027),oar(.752,0,.033),oar(1.199,0,.021)],.011,7,5);
  }
  // Stern canvas roll with brass buckles, and a coiled painter under the forward eye.
  cyl(canvas,[-.271,.937,-1.677],[.271,.937,-1.677],.119,.122,18);
  for(const s of [-1,1]){
    for(const r of [.038,.075,.112])ring(cloth,[s*.274,.937,-1.677],r,.01,[1,0,0],16);
    cyl(oak,[s*.137,.937,-1.677],[s*.181,.937,-1.677],.129,.129,14);
    box(brass,[s*.159,1.066,-1.677],[.06,.018,.06],.006);
  }
  const painter=[];
  for(let j=0;j<=90;j++){
    const a=j/90*TAU*4.5,r=.212-j*.00175;
    const z=1.71+.742*r*sin(a);
    painter.push([r*cos(a),at(1,z,7.638)[1]+.041+.002*cos(a*2),z]);
  }
  tube(braid,painter,.018,92,6);
  tube(braid,[painter[0],[.225,.966,1.813],[.145,.996,1.969],[.009,1.035,2.041],[-.13,1.003,1.972],[-.213,.968,1.712]],.018,16);
  for(const [m,g] of batches){
    const model=new THREE.Mesh(mergeGeometries(g),m);model.name=m.name;boat.add(model);
  }
  return boat;
}
