import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.45,.39,1];

export function createProp(){
  const model = new THREE.Group(), parts = new Map();
  model.name = 'Oak stiffleg derrick';
  const paint=(name,color,metalness=.04,roughness=.71)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const oak=paint('Seasoned white oak','#bf763d'), heart=paint('Chestnut heartwood','#9f572b'),
    warm=paint('Golden oak','#c78548'), worn=paint('Worn oak edges','#e0a65f'), end=paint('Sawn ends','#e1a970'),
    vein=paint('Growth rings','#955127'), grain=paint('Timber checks','#753f25'), dark=paint('Pitch black steel','#293640',.61,.48),
    teal=paint('Bottle green ironwork','#235450',.36,.51), rim=paint('Weathered teal lips','#44817b',.4,.48),
    bronze=paint('Greased bronze','#ab682c',.69,.38), brass=paint('Brass nut faces','#e2ac51',.63,.38),
    steel=paint('Forged shackle','#586570',.67,.45), ochre=paint('Red ochre cheeks','#aa3e26',.18,.52),
    hemp=paint('Sun bleached hemp','#debb77'), line=paint('Tarred manila line','#936133'),
    twist=paint('Twisted fiber','#bf9151');
  const V=a=>new THREE.Vector3(...a), up=V([0,1,0]), pi=Math.PI, sides=[-1,1];
  const point=(p,q,t)=>V(p).lerp(V(q),t).toArray();
  const rotate=d=>new THREE.Quaternion().setFromUnitVectors(up,d.normalize());
  function add(g,m,p,q) {
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(p,s,m,b=0,q) {
    add(b?new RoundedBoxGeometry(...s,1,b):new THREE.BoxGeometry(...s),m,p,q);
  }
  function rod(a,b,r,m,n=12,t=r) {
    const dir=V(b).sub(V(a));
    add(new THREE.CylinderGeometry(t,r,dir.length(),n),m,point(a,b,.5),rotate(dir));
  }
  const axle=(x,y,z,r,d,m,n=16)=>rod([x,y,z-d/2],[x,y,z+d/2],r,m,n);
  function curve(p,r,m,n=12,k=7) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(V)),n,r,k,false),m);
  }
  // Faceted adze-hewn stock. Local vertical grain runs the full length of each member.
  let state=468;
  const rand=()=>((state=state*16807%2147483647)/2147483647);
  function timber(a,b,w,d,m,checks=true,level=false) {
    const dir=V(b).sub(V(a)), l=dir.length(), c=point(a,b,.5);
    const q=level?new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(up,dir.normalize(),up.clone().cross(dir))):rotate(dir);
    const halfX=.5*w,halfZ=.5*d,r=Math.min(w,d)*.105;
    const outline=[[-halfX+r,halfZ],[halfX-r,halfZ],[halfX,halfZ-r],[halfX,-halfZ+r],
      [halfX-r,-halfZ],[-halfX+r,-halfZ],[-halfX,-halfZ+r],[-halfX,halfZ-r]];
    function face(p,m){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));
      g.computeVertexNormals(); add(g,m,c,q);
    }
    for(let j=0;j<8;j++){
      const [x,z]=outline[j],[u,v]=outline[(j+1)%8];
      const A=[x,-l/2,z],B=[u,-l/2,v],C=[u,l/2,v],D=[x,l/2,z];
      face([A,B,C,A,C,D],j%2?(j===3||j===5?heart:worn):m);
      face([[0,l/2,0],D,C,[0,-l/2,0],B,A],end);
      if(!checks||j%2)continue;
      const vertex=(t,h)=>[1.006*(x+t*(u-x)),h*l,1.006*(z+t*(v-z))];
      for(let i=0;i<8;i++) {
        const t=(i+.5+rand()*.19)/8, h=rand()*.8-.46;
        const tail=Math.min(.497,h+rand()*.42+.09),mid=.55*h+.45*tail;
        const A=vertex(t,h),B=vertex(t+.025,mid),C=vertex(t-.016,tail),D=vertex(t-.012,mid);
        face([A,B,C,A,C,D],i%3===1?worn:(m===heart?grain:vein));
      }
    }
    return (t,h,mat=teal,pad=.056)=>{
      box(point(a,b,t),[w+pad,h,d+pad],mat,.016,q);
      for(const s of sides) {
        const head=V([0,0,(d+pad)*s*.5]).applyQuaternion(q).add(V(point(a,b,t)));
        const axis=V([0,0,s]).applyQuaternion(q);
        rod(head.toArray(),head.clone().addScaledVector(axis,.032).toArray(),.048,bronze,12);
        rod(head.clone().addScaledVector(axis,.029).toArray(),head.clone().addScaledVector(axis,.064).toArray(),.033,brass,6);
      }
    };
  }
  const center=-.761, rear=-3.29;
  // The V of sole timbers and its tie are the derrick's structural base.
  timber([rear,.164,-1.975],[rear,.164,1.975],.398,.32,heart);
  for(const s of sides){
    const a=[rear-.135,.188,s*1.708],b=[center+.274,.188,0];
    const sill=timber(a,b,.32,.42,oak,true,true);
    sill(.052,.153,dark);sill(.31,.113,teal);sill(.875,.109,teal);
    box([rear,.209,1.676*s],[.62,.418,.643],teal,.051);
    box([rear,.063,1.676*s],[.812,.126,.787],dark,.031);
    for(const i of sides)for(const k of sides)
      rod([rear+.348*i,.11,1.676*s+.311*k],[rear+.348*i,.187,1.676*s+.311*k],.048,brass,6);
    const leg=timber([rear,.347,1.677*s],[center-.086,5.931,.158*s],.32,.306,oak);
    leg(.037,.308,dark,.087);leg(.075,.087,rim);leg(.438,.139,teal);leg(.858,.133,teal);
    leg(.949,.23,dark,.084);
    const brace=timber([-3.134,.44,1.559*s],[-1.574,2.422,.623*s],.163,.166,heart,false);
    brace(.85,.114,bronze);
    box([-1.611,2.388,s*.658],[.375,.261,.35],teal,.038);
    const strut=timber([-2.381,2.434,s*1.18],[center,2.434,s*.162],.18,.194,heart);
    strut(.49,.251,teal,.119);strut(.882,.102,teal);
    axle(-2.38,2.435,s*1.203,.087,.39,bronze,8);
  }
  box([center,.127,0],[1.131,.254,1.051],dark,.046);
  box([center,.33,0],[.921,.217,.847],teal,.038);
  const collar=(y,r,h,m,t=r)=>rod([center,y-h/2,0],[center,y+h/2,0],r,m,24,t);
  collar(.533,.447,.21,bronze,.373);collar(.656,.461,.088,dark);
  const mast=timber([center,.639,0],[center,6.618,0],.449,.445,warm);
  mast(.04,.398,teal,.121); mast(.102,.14,dark); mast(.305,.235,teal,.115);
  mast(.607,.153,teal);mast(.851,.151,teal);
  mast(.211,.142,dark);mast(.457,.152,dark);
  mast(.887,.244,teal,.145);mast(.963,.357,dark,.127);
  collar(6.608,.392,.083,bronze,.365);collar(6.708,.361,.13,teal,.114);collar(6.79,.12,.058,brass);
  for(let i=0;i<5;i++)collar(5.332+i*.055,.313,.054,i%2?twist:hemp);
  for(const s of sides){
    box([center,5.94,.307*s],[.608,.451,.12],teal,.042);
    axle(center,5.943,.383*s,.147,.086,bronze);
    axle(center,5.943,.436*s,.078,.063,brass,6);
    rod([-2.074,3.37,.914*s],[center,2.441,.242*s],.042,steel);
    rod([center,1.896,.231*s],[-2.194,2.434,.982*s],.04,steel);
    axle(-2.074,3.37,.931*s,.088,.394,bronze,8);
    axle(-2.074,3.37,1.138*s,.051,.056,brass,6);
  }
  // Oak windlass below the back stays, including removable turning bars.
  const wx=-2.362, wy=1.221;
  for(const s of sides){
    const post=timber([wx,.342,s*1.116],[wx,1.482,s*1.116],.293,.251,heart);
    post(.136,.142,teal);post(.762,.263,teal,.098);
    axle(wx,wy,1.328*s,.177,.182,bronze);
    axle(wx,wy,1.44*s,.097,.087,brass,8);
    axle(wx,wy,.875*s,.415,.119,ochre,24);
    axle(wx,wy,.944*s,.305,.046,bronze,18);
    axle(wx,wy,1.562*s,.185,.184,dark);
    for(let j=0;j<6;j++) {
      const a=j*pi/3+.28;
      const pos=r=>[wx+Math.cos(a)*r,wy+Math.sin(a)*r,s*1.555];
      rod(pos(.086),pos(.657),.058,oak,10,.043);
      rod(pos(.53),pos(.593),.055,bronze);
      rod(pos(.133),pos(.239),.071,teal);
    }
    axle(wx,wy,1.681*s,.122,.071,brass,8);
  }
  axle(wx,wy,0,.218,2.314,heart,20);
  for(let j=-10;j<=10;j++){
    add(new THREE.TorusGeometry(.262+.008*Math.sin(j*.51),.041,6,18),j%4?twist:hemp,[wx,wy,j*.076]);
  }
  rod([wx-.261,wy,.18],[center-.32,6.278,.113],.034,line);
  curve([[center-.347,6.201,.113],[center-.308,6.43,.113],[center-.201,6.562,.113],[center,6.623,.113]],.035,twist);
  // Jib in its mortised iron heel. Straps and rope seizings are normal to the spar.
  const heel=[-.312,1.099,0], nose=[4.534,4.913,0];
  const jib=timber(heel,nose,.378,.348,warm);
  jib(.056,.501,dark,.117);jib(.144,.132,teal);
  jib(.452,.18,teal);jib(.74,.155,teal);jib(.893,.187,teal);jib(.957,.344,dark,.126);
  for(const t of [.184,.795])for(let j=0;j<5;j++)
    rod(point(heel,nose,t+.01*j),point(heel,nose,t+.01*j+.0096),.263,j%2?twist:hemp,14);
  for(const s of sides){
    box([-.521,1.113,.249*s],[.771,.39,.134],teal,.047);
    axle(-.293,1.117,.334*s,.178,.109,bronze);
    axle(-.293,1.117,.416*s,.098,.083,brass,6);
    rod([-.515,.775,.26*s],[-.218,1.097,.26*s],.071,rim);
    const [x,y]=point(heel,nose,.805);
    rod([center,5.953,.399*s],[x,y,.223*s],.041,line);
    rod([x,y,.221*s],[x-.322,y+.117,.233*s],.06,bronze);
  }
  function sheave(x,y,r,z,face) {
    axle(x,y,0,r,.368,bronze,24);
    axle(x,y,0,r*.884,.395,dark,24);
    for(const s of sides) {
      box([x,y,z*s],[r*1.51,r*2.207,.113],face,.055);
      axle(x,y,(z+.068)*s,.122,.076,dark);
      axle(x,y,(z+.132)*s,.07,.07,brass,8);
    }
  }
  const hx=4.448, hy=4.949;
  sheave(center,6.311,.302,.271,ochre);
  sheave(hx,hy,.315,.249,ochre);
  const c1=[-.755,6.623,.013], c2=[hx,5.28,.013];
  for(const s of sides) {
    rod([c1[0],c1[1],.113*s],[c2[0],c2[1],.113*s],.037,hemp);
    if(s===-1)rod([-.55,6.313,.001],[4.301,4.94,.001],.032,twist);
  }
  curve([[hx-.12,5.31,.113],[hx+.082,5.277,.088],[hx+.279,5.155,.049],[hx+.31,4.907,0],[hx+.31,2.205,0]],.038,hemp,26);
  rod([hx-.301,4.9,0],[hx-.301,2.2,0],.04,hemp);
  const ty=2.161;
  axle(hx,ty,0,.309,.238,dark,24);
  for(const s of sides) {
    box([hx,ty,.157*s],[.546,.723,.124],heart,.06);
    box([hx,ty,.213*s],[.421,.628,.068],warm,.031);
    box([hx,ty,.255*s],[.115,.824,.078],teal,.025);
    axle(hx,ty,.318*s,.123,.077,bronze);axle(hx,ty,.366*s,.068,.056,brass,6);
  }
  box([hx,1.773,0],[.382,.136,.596],teal,.031);
  rod([hx,1.708,0],[hx,1.516,0],.125,bronze);
  curve([[hx,1.585,0],[hx+.013,1.421,0],[hx+.169,1.249,0],[hx+.171,1.099,0],[hx+.046,1.008,0],[hx-.162,1.071,0],[hx-.216,1.196,0]],.078,steel,20,9);
  rod([hx-.216,1.173,0],[hx-.183,1.373,0],.08,dark,10,.011);

  for(const [m,list] of parts){
    for(const g of list)g.deleteAttribute('uv');
    model.add(new THREE.Mesh(mergeGeometries(list).translate(1.94,0,0),m));
  }
  return model;
}
