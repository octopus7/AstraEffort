import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 진흙 장화 — a worn pair, standing on the tread. Dimensions below are mm.
export const view = [.84,.56,1];
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
const mix=(a,b,f)=>a+(b-a)*f;
const clamp=x=>Math.max(0,Math.min(1,x));

// Last sections from the welt up to the rolled mouth. An irregular draw at
// the ankle pushes the creases around the sides, leaving the rear seam taut.
const last=[
  [30,65,198,-110],[36,65,198,-110],[43,65,197,-110],
  [56,64,193,-111],[68,62,186,-110],[77,60,173,-109],
  [82,57,153,-107],[88,54,119,-105],[97,53,96,-103],
  [109,53,79,-102],[120,54,62,-102],[127,53,52,-104],
  [133,49,44,-102],[139,49,43,-101],[144,52,44,-100],
  [151,51,39,-99],[158,49,34,-98],[171,50,33,-99],
  [195,53,32,-103],[232,58,34,-112],[282,65,37,-122],
  [325,70,41,-128],[355,73,43,-131],[390,75,45,-133]
];
function at(y,t,d=0){
  let i=1;
  while(i<last.length-1 && y>last[i][0])i++;
  const a=last[i-1], b=last[i], h=clamp((y-a[0])/(b[0]-a[0]));
  const sec=n=>mix(a[n],b[n],h);
  const l=sec(2), back=sec(3),w=sec(1), k=cos(t),s=sin(t);
  const u=clamp((164-y)/116);
  // A full, softly squared toe, scalloped arch, and narrow heel
  const wd=1+u*(.12*k-.16*Math.exp(-((k+.15)**2)/.058)+.06);
  const power=1-.22*u;
  const z=(l+back)*.5+((l-back)*.5+d)*Math.sign(k)*Math.abs(k)**power;
  const x=(w*wd+d)*Math.sign(s)*Math.abs(s)**power;
  const sag=clamp((y-89)/40)*clamp((193-y)/35)*(7*sin(t+.65)+2*sin(3*t));
  const crown=clamp((y-296)/72)*(-5*k+3*cos(2*t));
  const lift=clamp((85-y)/50)*10*clamp((z-107)/82)**2;
  return V(x,y+sag+crown+lift,z);
}
export function createProp(){
  const root=new THREE.Group();
  root.name='진흙 장화';
  let n=923529;
  const rnd=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
  const buckets=new Map();
  function material(name,color,roughness=.57,metalness=0){
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
    buckets.set(m,[]);return m;
  }
  const boot=material('Pine green oiled rubber',0x327264,.47),
    toe=material('Reinforced toe and counter',0x21514d,.53),
    welt=material('Moulded dark welt',0x253335,.64),
    tread=material('Charcoal grip rubber',0x1b2325,.81),
    band=material('Ochre gum trim',0xd69947,.54),
    fold=material('Buff canvas binding',0xffce80,.72),
    lining=material('Deep umber lining',0x564035,.92),
    web=material('Russet fastening straps',0x88472e,.56),
    edge=material('Raised seam tape',0x458474,.56),
    brass=material('Scraped yellow brass',0xdca551,.35,.63),
    dark=material('Buckle eyelets',0x402d27,.7),
    mud=material('Wet field clay',0x855234,.44),
    dry=material('Drying silt',0xb27949,.89);
  let matrix;
  function piece(g,m,k=1){
    if(g.index) g=g.toNonIndexed();
    const p=g.attributes.position;
    if(!g.attributes.color){
      const c=[];
      for(let i=0;i<p.count;i++) c.push(k,k,k);
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    }
    g.applyMatrix4(matrix);
    buckets.get(m).push(g);
  }
  function box(m,pos,size,rad,turn=0,k=1){
    const g=new RoundedBoxGeometry(...size,1,rad);
    piece(g.rotateY(turn).translate(...pos),m,k);
  }
  function line(m,pts,r,steps=12,closed=false,k=1){
    piece(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),steps,r,6,closed),m,k);
  }
  function skin(m,count,rows,point,loop=true){
    const pts=[],uv=[],ix=[],cs=[];
    for(let j=0;j<rows;j++)for(let i=0;i<=count;i++){
      const [v,k=1]=point(j,i/count);
      pts.push(...v);cs.push(k,k,k);uv.push(i/count,j/(rows-1));
      if(j&&i){
        const d=(count+1)*j+i,a=d-count-2;
        ix.push(a,a+1,d,a,d,d-1);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [key,data,dim] of [['position',pts,3],['color',cs,3],['uv',uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,dim));
    g.setIndex(ix);g.computeVertexNormals();
    if(loop){
      const no=g.attributes.normal;
      for(let i=0;i<rows;i++){
        const a=i*(count+1),b=a+count;
        const v=V().fromBufferAttribute(no,a).add(V().fromBufferAttribute(no,b)).normalize();
        no.setXYZ(a,...v);no.setXYZ(b,...v);
      }
    }
    piece(g,m);
  }
  function ring(m,profile,count=36){
    skin(m,count,profile.length,(j,u)=>{
      const [y,d,k]=profile[j];return [at(y,u*tau,d),k];
    });
  }
  for(const side of [-1,1]){
    matrix=new THREE.Matrix4().makeRotationY(side===1?.095:-.24)
      .setPosition(side*99,0,side===1?-28:27);
    // Chevron traction ribs on the underside, tucked just inside the sole.
    for(let i=0;i<11;i++){
      const z=-94+i*26;
      const w=[37,51,54,52,46,47,55,62,66,62,49][i];
      const arch=i===3||i===4;
      for(let s of [-1,1]){
        const lift=z>107?10*((z-107)/82)**2:0;
        box(tread,V(s*w*.48,arch?14:10+lift,z),[w,arch?12:20,18],2.5,s*(i<4?-.21:.23));
      }
    }
    ring(tread,[[11,-30,.55],[11,-7,.8],[13,0,.92],[17,2,1],[23,2,.92],[25,0,.6]]);
    ring(welt,[[23,0,.7],[25,3,1.05],[29,3,1],[31,1,.8],[33,0,.76]]);
    ring(band,[[30,0,.8],[31,2,1],[35,2,1],[36,-1,.65]]);
    // Closed underside and blind foot well.
    for(const [mat,y,d,flip] of [[tread,11,-30,true],[lining,155,-3,false]]){
      const p=at(y,0),q=at(y,Math.PI),z=(p.z+q.z)*.5;
      const pts=[];
      for(let i=0;i<36;i++){
        const a=at(y,i*tau/36,d),b=at(y,(i+1)*tau/36,d);
        pts.push(0,y,z,...(flip?b:a),...(flip?a:b));
      }
      const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
      g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pts.length*2/3),2));piece(g,mat,.34);
    }
    skin(boot,40,last.length,(j,u)=>{
      const y=last[j][0],t=u*tau;
      const ridge=[.81,.61,.94,1.07,.86,.72,.96,1.04][j-11]??1;
      return [at(y,t),(.8+.29*clamp(y/240)+.045*sin(5*t+y/70)+.035*sin(9*t-.2))*ridge];
    });
    // Distinct heel and toe guards follow the curved leather, including the rolled lip.
    for(const [mid,arc,y0,y1] of [[0,1.03,40,81],[Math.PI,1.17,50,104]]){
      skin(toe,26,12,(j,u)=>{
        const a=(2*u-1),t=mid+a*arc;
        const y=mix(33,mix(y1,y0,Math.abs(a)**2),Math.min(j,10)/10);
        const d=[1,2,2,2,2,2,2,2,2.5,3,3.5,-.35][j];
        return [at(y,t,d),j===11?.68:.83+j*.023];
      },false);
      line(toe,Array.from({length:25},(_,i)=>{
        const a=i/12-1;
        return at(mix(y1,y0,a*a),mid+a*arc,2.3);
      }),1.4,26,false,1.22);
    }
    for(const [t,w] of [[Math.PI,.10],[0,.042]]){
      skin(edge,4,11,(j,u)=>{
        const y=[108,121,128,134,139,144,152,158,184,268,366][j];
        const d=[-.8,1.2,1.4,1.2,-.8][Math.round(u*4)];
        return [at(y,t+w*(u*2-1),d),.7+.22*u];
      },false);
    }
    ring(toe,[[304,-1],[305,2],[310,2],[311,-1]]);
    ring(web,[[310,0,.47],[312,3,.97],[316,3,1.1],[335,3,.97],[338,3,1.15],[339,0,.68]]);
    ring(band,[[351,0,.7],[353,3,1],[357,3,1],[358,-1,.7]]);
    ring(toe,[[358,-1],[359,4],[362,5],[381,5],[387,3],[390,0]]);
    ring(band,[[377,4,.8],[379,6,1],[388,6,1],[392,3,1.05],[393,-1,1],[390,-5,.84]]);
    ring(fold,[[391,1,.85],[394,0,1.14],[395,-4,1.1],[392,-7,.96],[379,-8,.78]]);
    ring(lining,[[381,-7,.85],[363,-7,.61],[310,-7,.37],[235,-7,.21],[155,-7,.11]]);
    // Weathered tabs at the back curve up and over the cuff.
    skin(web,6,10,(j,u)=>{
      const [y,z]=[[344,-125],[364,-138],[393,-142],[411,-140],[420,-136],[424,-128],[421,-119],[410,-114],[388,-113],[359,-118]][j];
      return [V((u-.5)*25,y,z+2.4*Math.abs(2*u-1)),.87+.13*cos((u-.5)*Math.PI)];
    },false);
    // Thicken the tab with corded edges.
    web.side=THREE.DoubleSide;
    for(let s of [-1,1]){
      line(web,[[354,-133],[393,-140],[412,-137],[423,-127],[414,-113],[373,-115]].map(([y,z])=>V(s*12,y,z)),2,11);
    }
    // Riveted keeper and cast tongue on the outside of each boot.
    const B=(x,y,z)=>V(side*x,324+y,-41+z);
    const outline=[[0,-15],[18,-15],[23,-11],[23,10],[18,15],[0,15],[-18,15],[-23,10],[-23,-10],[-18,-15]];
    line(brass,outline.map(([z,y])=>B(78+y*.075,y,z)),3.1,22,true);
    box(web,B(74,0,-22),[7,23,22],2,-side*.22);
    box(brass,B(79,0,11),[4,4,26],1.6,0);
    box(brass,B(67,0,40),[6,27,6],1.6,-side*.43);
    for(const [z,x] of [[-24,78],[5,74],[32,69]]){
      const g=new THREE.IcosahedronGeometry(1,0).scale(2.6,3.1,3.1).translate(...B(x,0,z));
      piece(g,z===-24?brass:dark);
    }
    // Clay is a relief shell, feathering away at its irregular upper edge.
    const phase=rnd()*tau;
    const height=t=>37+5*sin(4*t+phase)+5*sin(8*t+phase)+3*sin(13*t+phase)+
      20*Math.max(0,cos(t*3+phase))**4+23*Math.max(0,cos(t*5-phase))**6;
    skin(mud,80,10,(j,u)=>{
      const t=u*tau,top=height(t);
      const h=[14,18,23,27,31,35,40,53,67,84][j];
      const y=14+(top-14)*(h-14)/70+2*sin(19*t+phase)*j/10;
      const d=([1,3.5,4,5,5.7,5.5,4.6,4.2,3.8,-.85][j]+(j===0||j===9?0:1.05*sin(14*t+y*.05)));
      return [at(y,t,d),(.74+.039*j)*(.96+.09*sin(t*6)+.045*cos(t*23))];
    });
    for(let i=0;i<61;i++){
      const t=tau*rnd();
      const y=height(t)+2+Math.pow(rnd(),2.15)*(i%5===0?108:41);
      const r=(1.7+5.6*rnd()**2)*(y>94?.62:1);
      const p=at(y,t,y<84?2.5:.45);
      const g=new THREE.IcosahedronGeometry(1,r>5?1:0);
      g.scale(r,r*(.74+.87*rnd()),r*.64).rotateY(t).translate(...p);
      piece(g,(i%4===0||y>105)?dry:mud,.76+rnd()*.44);
    }
    for(let i=0;i<17;i++){
      const t=tau*rnd(),y=25+rnd()*(height(t)-25),r=3+rnd()*7;
      piece(new THREE.IcosahedronGeometry(1,0).scale(r*1.35,r*.88,r*.72)
        .rotateY(t).translate(...at(y,t,3.4)),mud,.81+rnd()*.26);
    }
  }
  for(const [mat,gs] of buckets){
    const mesh=new THREE.Mesh(mergeGeometries(gs),mat); mesh.name=mat.name;
    mesh.scale.setScalar(.001);
    root.add(mesh);
  }
  const center=new THREE.Box3().setFromObject(root).getCenter(V());
  for(const m of root.children) m.position.set(-center.x,0,-center.z);
  return root;
}

