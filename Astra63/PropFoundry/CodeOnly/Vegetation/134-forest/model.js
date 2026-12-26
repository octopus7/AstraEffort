import * as THREE from 'three';

// 벼락 맞은 고목 | broken oak. The root flare rests on y = 0.
export const view = [.251, .365, 1];
export function createProp() {
  const tree = new THREE.Group();
  tree.name = '벼락 맞은 고목';
  const {sin,cos,abs,min,max,PI} = Math, tau = PI * 2;
  const v = (x,y,z)=>new THREE.Vector3(x,y,z);
  const tint = (a,s=1)=>(a.isColor?a.clone():new THREE.Color(a)).multiplyScalar(s);
  const mix = (a,b,f)=>tint(a).lerp(tint(b),min(1,max(0,f)));
  let seed=50461;
  const r=(a,b)=>a+(b-a)*(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  function batch(name,roughness){
    const p=[],c=[],uv=[];
    function add([point,col,u,t]) {
      p.push(point.x,point.y,point.z);
      const b=tint(col); c.push(b.r,b.g,b.b); uv.push(u,t);
    }
    function tri(a,b,d) {
      if(a[0].distanceToSquared(b[0])<1e-11||b[0].distanceToSquared(d[0])<1e-11||a[0].distanceToSquared(d[0])<1e-11)return;
      add(a);add(b);add(d);
    }
    function bridge(A,B) {
      for(let i=1;i<A.length;i++){
        const a=A[i-1],b=A[i],c=B[i],d=B[i-1];
        if(a[0].distanceToSquared(c[0])<b[0].distanceToSquared(d[0])){tri(a,b,c);tri(a,c,d);}
        else{tri(a,b,d);tri(b,c,d);}
      }
    }
    function finish(){
      const geom=new THREE.BufferGeometry();
      for(const [key,arr,n] of [['position',p,3],['color',c,3],['uv',uv,2]])
        geom.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
      geom.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true});
      const mesh=new THREE.Mesh(geom,mat);mesh.name=name;tree.add(mesh);
    }
    return {tri,bridge,finish};
  }
  const bark=batch('Oak | furrowed bark, lichen and roots',.89);
  const pith=batch('Oak | lightning scar, charcoal and splinters',.78);
  const conks=batch('Bracket fungi | cinnamon and cream',.84);
  const moss=0x72813a, deep=0x37232b, barkBase=0x73412e, ochre=0xc7874d,
        straw=0xeab568, black=0x221d29, ash=0x41323a;

  // Each line describes an annual swelling of the trunk and the two lips of
  // the wound. Moving the lips independently keeps the outer bark continuous.
  const trunk=[
    [0,0,0,.808,.28,.14],[.14,0,-.005,.75,.33,.18],[.34,-.024,-.04,.65,.52,.205],
    [.59,-.056,-.055,.577,.441,.165],[.92,-.102,-.095,.503,.038,.22],
    [1.195,-.102,-.049,.483,-.13,.284],[1.48,-.077,.034,.507,.083,.424],
    [1.797,-.006,.073,.547,.37,.511],[2.027,.053,.088,.56,.598,.39],
    [2.198,.115,.087,.55,.646,.237],[2.385,.191,.066,.522,.185,.214],
    [2.493,.219,.055,.481,-.052,.19],[2.673,.231,.04,.46,.34,.246],
    [2.87,.207,.026,.434,.667,.262],[3.136,.167,.004,.406,.374,.23],
    [3.321,.136,-.033,.385,.064,.26],[3.535,.084,-.062,.353,.399,.393],
    [3.745,.052,-.093,.346,.571,.477],[4.06,.029,-.114,.321,.374,.577]
  ];
  const crest=[.17,.71,.16,.26,-.022,.115,.02,.396,.73,.096,.221,.012,.104,
    .26,-.038,.652,.363,.158,.417,.028,.159,.87,.37,.16,.235,.097,.57,.132,.33];
  const cols=[], N=crest.length-1;
  for(let j=0;j<N;j++){
    const f=j/N, k=r(.77,1.24);
    for(const [a,s,h] of [[0,.964,.51],[.24,1.021,1.22],[.77,1.016,.94]]){
      const t=f+a/N;
      cols.push({t,rad:s*(1+.031*sin(7*t*tau)+.03*cos(11*t*tau)),
        sh:k*h,peak:crest[j]*(1-a)+crest[j+1]*a,jiggle:r(-.009,.009),slot:a===0});
    }
  }
  cols.push({t:1,rad:1,sh:.64,peak:crest[N],jiggle:0,slot:true});
  let outer,crater;
  for(let i=0;i<trunk.length;i++){
    const [y,x,z,R,offset,gap]=trunk[i],f=i/(trunk.length-1);
    const theta=.31+(offset-.31)*.747;
    const tilt=max(0,(i+2-trunk.length));
    const row=cols.map(({t,rad,sh,peak,jiggle,slot})=>{
      const a=theta+(gap+(tau-2*gap)*t)+(.32-theta)*(1-(cos(PI*t)**12))
        +(.072*sin(y*3.55+t*33)+jiggle)*sin(PI*t)**.5;
      const buttress=max(0,1-y*.707)*(.142*cos(a*7.1+.42*y)+.085*sin(a*11-y));
      const w=R*(rad+buttress+r(-.019,.02))*(1+tilt*.07*sin(33*t));
      const p=v(x+w*sin(a),y+tilt*peak+.037*sin(a*4)*sin(PI*f),z+w*.943*cos(a));
      let col=mix(0x523431,0x9c5b39,.21+y*.16+.13*cos(y*3+t*12));
      col=mix(col,moss,max(0,1-y*1.96)*(.67+.34*sin(t*37+y*5)));
      if(i>15)col=mix(col,ash,(i-15)*.205);
      if(t<.083||t>.922)col=mix(col,black,.5+abs(.5-t));
      if(i===18&&!slot)col=mix(col,ochre,.28+.56*sin(23*t)**4);
      return [p,tint(col,sh*r(.86,1.156)*(i===0?.54:1)),t,f];
    });
    if(outer)bark.bridge(outer,row);
    else {
      const base=[v(x,0,z),deep,.5,.5];
      for(let j=1;j<row.length;j++)bark.tri(row[j],row[j-1],base);
    }
    outer=row;
    const scar=[row[row.length-1]];
    // Rolled lips of tawny sapwood above a deep, burnt-out core.
    for(const [a,depth,col] of [
      [-.975,1.012,0x703524],[-.881,1.001,0xe4a25d],[-.804,.908,0xa64e23],
      [-.727,.882,0x42242b],[-.67,.795,0x30252c],[-.526,.706,0x48323a],
      [-.405,.602,0x221f2b],[-.107,.509,0x191923],[.23,.442,0x16131e],
      [.393,.611,0x2d2632],[.518,.617,0x1d1a24],[.618,.719,0x392b35],
      [.694,.825,0x643223],[.809,.90,0xb75c2f],[.916,1,0xe3a45e],[.974,.986,0x643226]
    ]){
      const th=theta+gap*a, radius=R*(depth+r(-.033,.028));
      const p=v(x+sin(th)*radius,y+tilt*(a>0?crest[0]:crest[N])*abs(a)**2,z+cos(th)*radius*.943);
      const variation=r(.68,1.24)*(i===0?.51:1);
      scar.push([p,tint(col,variation),(a+1)*.5,f]);
    }
    scar.push(row[0]);
    if(crater)pith.bridge(crater,scar);
    else for(let j=1;j<scar.length;j++)pith.tri(scar[j],scar[j-1],[v(x,0,z),deep,.5,.5]);
    crater=scar;
  }
  {
    const top=outer.concat(crater.slice(1));
    let prev=top;
    for(const [s,floorY,bend,col] of [[.915,4.048,.96,straw],[.746,3.956,.73,ochre],
      [.627,3.857,.68,0x5b332c],[.502,3.599,.24,ash],[.21,3.402,.045,black],[0,3.324,0,black]]){
      const layer=top.map(([p],i)=>[v(.029+s*(p.x-.029),floorY+(p.y-4.06)*bend,-.114+s*(p.z+.114)),
        tint(col,r(.67,1.21)),i/(top.length-1),s]);
      pith.bridge(prev,layer);prev=layer;
    }
  }

  // Parallel-transport frames keep ridges running from crotch to snapped end.
  function limb(path,n=12,mode='bough') {
    const root=mode==='root', sliver=mode==='sliver';
    const pts=path.map(([x,y,z])=>v(x,y,z));
    if(!sliver&&path.length>3){
      const spline=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.59);
      const count=pts.length-1;
      const radii=path.flatMap(([,,,R],j)=>j===count?[[0,0,0,R]]:
        [[0,0,0,R],[0,0,0,(R+path[j+1][3])*.481]]);
      const smoothed=spline.getPoints(count*2);
      path=radii;pts.splice(0,pts.length,...smoothed);
    }
    const phase=r(0,tau),rails=[];
    for(let j=0;j<n;j++) {
      const a=j*tau/n+phase;
      const h=r(.88,1.094);
      const height=sliver?0:r(-.38,.26)+(j%4===0?r(.26,1.04):0);
      const k=r(.73,1.13);
      rails.push({a,h,k,height});
      if(n>7)rails.push({a:a+.32*tau/n,h:h*1.089,k:k*1.39,height:height*.71});
    }
    let prev,U,V,T;
    const L=pts.length-1;
    for(let i=0;i<=L;i++){
      T=pts[min(i+1,L)].clone().sub(pts[max(i-1,0)]).normalize();
      if(!U)U=abs(T.z)>.8?v(1,0,0):v(0,0,1);
      U=U.clone().addScaledVector(T,-T.dot(U)).normalize();V=U.clone().cross(T);
      const R=path[i][3];
      const row=rails.map(({a,h,k,height},j)=>{
        const t=a+.51*i/L+.115*sin(i*.83+a*4);
        const dir=U.clone().multiplyScalar(sin(t)).addScaledVector(V,cos(t));
        const p=pts[i].clone().addScaledVector(dir,R*h*r(.969,1.043));
        if(root)p.y=max(0,p.y);
        if(i===L&&!root)p.addScaledVector(T,R*height);
        const base=mix(barkBase,0xa36642,(p.y-.83)/4);
        let col=mix(base,0x482a2c,.33+.153*sin(a*9+i*.62));
        if(root){
          const grow=(.71+.42*sin(a*3+i*.59+phase))*max(0,dir.y+.25)*max(0,1.19-p.y*1.85);
          col=mix(0x69412f,moss,grow);
          const scarAngle=Math.atan2(p.x+.049,p.z+.049);
          col=mix(col,ash,max(0,1-abs(.277-scarAngle)*1.79)*min(1,p.y*3.73));
          col=tint(col,min(1,.32+p.y*4.4));
        } else if(sliver)col=mix(0x623a32,straw,i/L);
        else if(mode==='coal')col=mix(col,black,.42+(i/L)*.64+.13*sin(a*6+i*.8));
        else if(i===L)col=mix(col,ochre,.26);
        else if(i===L-1)col=mix(col,deep,.25);
        return [p,tint(col,k*r(.87,1.136)),j/rails.length,i/L];
      });
      row.push([row[0][0],row[0][1],1,i/L]);
      if(prev)bark.bridge(prev,row);
      else for(let j=1;j<row.length;j++)bark.tri(row[j],row[j-1],[pts[i],deep,.5,.5]);
      prev=row;
    }
    for(const [s,col] of [[.83,straw],[.6,ochre],[.43,0x93502f],[.35,0xcd8448],[0,0x784335]]) {
      if((root||sliver||n<8)&&s!==0)continue;
      const cap=prev.map(([p],j)=>[pts[L].clone().lerp(p,s),tint(root?deep:col,r(.8,1.13)),j/rails.length,s]);
      pith.bridge(prev,cap);prev=cap;
    }
  }
  // Widely spaced buttress roots flatten against the soil at their ends.
  for(let j=0;j<9;j++) {
    const phase=j*tau/9+r(-.105,.108)+.03+(j===0?-.21:j===1?.11:0);
    const swing=r(-.36,.36), reach=r(1.33,1.948);
    const pt=(dist,y,a,rad)=>[sin(phase+a)*dist,y,cos(phase+a)*dist,rad];
    limb([pt(.094,r(1.04,1.47),.025,.093),pt(.34,.636,.027,.124),
      pt(.68,.216,swing*.29,.221),pt(.895,.124,swing*.74,.167),
      pt(reach*.71,.1,swing,.124),pt(reach*.918,.045,swing*.743,.084),
      pt(reach,.01,swing*.584,.013)],10,'root');
    if(j%3!==0)limb([pt(.884,.13,swing*.7,.117),pt(1.106,.067,swing*.75+.136,.085),
      pt(1.344,.049,swing+.172,.053),pt(1.508,.002,swing+.271,.008)],7,'root');
  }

  limb([[-.027,1.96,-.04,.32],[-.511,2.219,-.058,.307],[-.866,2.529,-.141,.234],
    [-1.123,2.95,-.19,.186],[-1.283,3.36,-.177,.143],[-1.178,3.686,-.206,.118],
    [-1.287,3.969,-.264,.087]],13);
  limb([[-.827,2.497,-.118,.198],[-1.36,2.651,-.047,.132],
    [-1.808,2.926,.109,.102],[-2.16,2.955,.173,.063],[-2.399,3.134,.119,.038]],10);
  limb([[-1.786,2.906,.113,.085],[-1.848,3.19,.271,.042],[-1.762,3.475,.296,.022]],7);
  limb([[-1.264,3.289,-.177,.116],[-1.615,3.588,-.218,.096],
    [-1.813,3.941,-.359,.06],[-2.092,4.128,-.368,.034]],9);
  limb([[-1.798,3.938,-.347,.051],[-1.79,4.19,-.379,.031],[-1.866,4.326,-.417,.017]],7);
  limb([[-1.158,3.564,-.213,.101],[-.989,3.802,-.478,.051],[-.991,4.086,-.523,.027]],8);
  limb([[.055,1.641,-.065,.295],[.52,1.877,-.093,.304],[.945,2.167,-.007,.241],
    [1.33,2.214,.186,.18],[1.628,2.438,.265,.145],[1.844,2.874,.247,.114],
    [1.865,3.221,.224,.091],[2.134,3.557,.298,.051]],12);
  limb([[1.572,2.392,.235,.119],[1.985,2.495,.278,.089],
    [2.306,2.779,.427,.069],[2.581,2.756,.316,.036]],9);
  limb([[1.858,3.15,.236,.067],[1.681,3.384,.324,.046],[1.722,3.669,.419,.023]],7);
  limb([[1.038,2.143,.026,.159],[1.251,2.483,-.213,.118],[1.191,2.727,-.362,.092]],10);
  limb([[.175,2.783,-.067,.226],[.548,3.252,-.104,.205],[.865,3.536,-.182,.158],
    [1.139,3.59,-.296,.114],[1.3,3.954,-.461,.075],[1.27,4.22,-.497,.048]],10,'coal');
  limb([[1.133,3.585,-.302,.074],[1.39,3.738,-.244,.044],[1.523,3.931,-.214,.022]],7,'coal');
  limb([[.852,3.499,-.185,.103],[.821,3.82,-.108,.076],[.692,4.15,-.079,.044]],9);
  limb([[.022,1.942,-.042,.248],[-.164,2.136,-.578,.21],[-.527,2.35,-.908,.165],
    [-.714,2.734,-1.331,.116],[-.661,3.038,-1.487,.081]],10);
  limb([[-.517,2.336,-.909,.132],[-.463,2.48,-1.366,.092],[-.327,2.506,-1.758,.04]],9);
  limb([[.251,1.647,.106,.156],[.526,1.872,.341,.127],[.563,2.103,.445,.095]],10,'coal');
  limb([[-.092,3.696,-.053,.119],[-.294,4.032,-.026,.085],[-.558,4.42,.02,.008]],8,'sliver');
  limb([[.24,3.768,.068,.076],[.348,4.143,.203,.058],[.441,4.612,.347,.006]],8,'sliver');
  limb([[-1.212,3.691,-.189,.079],[-1.057,4.032,-.11,.042],[-1.097,4.206,-.075,.025],[-1.003,4.371,.01,.009]],7);
  limb([[-1.436,2.692,-.011,.063],[-1.593,2.59,.187,.036],[-1.765,2.589,.211,.023],
    [-1.938,2.428,.159,.012]],7);
  limb([[2.121,3.528,.265,.051],[2.212,3.641,.298,.031],[2.215,3.923,.345,.014]],7,'coal');
  limb([[2.313,2.781,.414,.048],[2.433,2.934,.362,.033],[2.66,3.023,.207,.016]],7);
  limb([[-.931,2.648,-.131,.108],[-.911,2.979,.087,.056],[-.798,3.124,.192,.03]],8,'coal');

  // Small tiers of perennial shelf fungi attached to the shaded bark.
  function shelf(x,y,z,angle,w){
    let last;
    const outline=Array.from({length:19},(_,i)=>{
      const a=i*tau/18;
      const s=1+.061*sin(5*a+.55)+.067*cos(4*a+.11);
      const side=sin(a)*s*w,dist=(.405+cos(a)*.831*s)*w;
      return [cos(angle)*side+sin(angle)*dist,cos(angle)*dist-sin(angle)*side,.057*w*sin(4*a)];
    });
    for(const [scale,h,col] of [[0,-.236,0x9b6541],[.75,-.092,0xe3ba76],
      [1,0,0xffda93],[.985,.089,0xf4b55d],[.859,.164,0xd0722d],
      [.67,.22,0xb94c20],[.532,.265,0xc06224],[.321,.29,0x923921],[0,.308,0x672e21]]){
      const row=outline.map(([u,t,dy],i)=>[v(x+u*scale,y+h*w+dy*scale,z+t*scale),
        tint(col,r(.81,1.105)),i/18,scale]);
      if(last)conks.bridge(last,row);last=row;
    }
  }
  shelf(-.435,.872,.261,-.741,.238);
  shelf(-.409,1.071,.269,-.691,.181);
  shelf(-.52,1.247,.185,-1.119,.133);
  shelf(-.49,.741,.267,-.857,.106);
  shelf(.41,.561,.275,1.041,.196);
  shelf(.362,.724,.235,1.041,.148);
  shelf(.146,1.334,-.446,2.721,.148);
  shelf(.039,1.432,-.459,2.875,.112);
  bark.finish();pith.finish();conks.finish();
  return tree;
}
