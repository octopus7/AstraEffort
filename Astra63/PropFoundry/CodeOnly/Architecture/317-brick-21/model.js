import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Eight metre span on X, two 4 m runs meeting at 30 degrees. Top bearing
// line y=.39 + (4-abs(x))*tan(30 deg). Rotate about Y by 90 degrees to
// carry roof bays running on -Z. Set trusses on 4 m bay centres.
export const view=[.405,.314,1];

export function createProp() {
  const prop=new THREE.Group();
  prop.name='Oak and wrought-iron gable truss';
  const V=THREE.Vector3, pi=Math.PI, angle=pi/6, grade=Math.tan(angle);
  const batches=new Map();
  function material(name,color,roughness=.59,metalness=.13,map=null) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  function timberGrain() {
    if(typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=1024; canvas.height=256;
    const c=canvas.getContext('2d');
    let n=1871;
    function next(){
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      return n/4294967296;
    }
    c.fillStyle='#d59457'; c.fillRect(0,0,1024,256);
    const knots=[[233,70,38,13],[765,164,61,19],[462,202,23,10]];
    for(let j=0;j<530;j++) {
      const y=next()*286-15, a=next()*6.28;
      c.strokeStyle=j%2?'#632a1424':'#ffe4ae22';
      c.lineWidth=.44+next()*2.03;
      c.beginPath();
      for(let x=0;x<=1024;x+=8) {
        let v=y+Math.sin(x*.0122718+a)*2+Math.sin(x*.0184077-a)*1.7;
        for(const [kx,ky,w,h] of knots) {
          const d=(y-ky)/h;
          v+=Math.sign(d)*h*.95*Math.exp(-((x-kx)*(x-kx))/(w*w)-Math.abs(d)*.94);
        }
        c.lineTo(x,v);
      }
      c.stroke();
    }
    for(const [x,y,w,h] of knots) {
      for(let i=9;i>0;i--){
        c.fillStyle=i%2?'#78432488':'#d8894d99';
        c.beginPath(); c.ellipse(x,y,w*i/16,h*i/12,.042,0,2*pi); c.fill();
      }
    }
    for(let k=0;k<1800;k++) {
      c.fillStyle=k%3?'#ffd3921e':'#65321a29';
      c.fillRect(next()*1024,next()*256,next()*34,.25+next()*1.32);
    }
    const t=new THREE.CanvasTexture(canvas);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=4;
    return t;
  }
  const grain=timberGrain();
  const rafter=material('Aged pitch pine',grain?'#e7d3bd':'#b27442',.79,0,grain);
  const brace=material('Honey oak struts',grain?'#ffeddb':'#d59158',.75,0,grain);
  const beam=material('Oiled oak tie beam',grain?'#ceaf9c':'#9b5a31',.78,0,grain);
  const paint=material('Green foundry paint','#285754',.49,.35);
  const lip=material('Polished casting edges','#50807c',.43,.37);
  const dark=material('Blackened wrought iron','#314042',.49,.47);
  const steel=material('Drawn steel rods','#799698',.39,.57);
  const ochre=material('Bronze nuts','#d5a358',.42,.63);
  const copper=material('Oxide red primer','#a45133',.56,.33);
  const bright=material('Planished bolt ends','#dcccc0',.41,.47);

  function add(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=.008) {
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function rod(m,p,q,r,segments=8) {
    const a=new V(...p), b=new V(...q);
    const g=new THREE.CylinderGeometry(r,r,a.distanceTo(b),segments);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize()));
    add(g,m,...a.lerp(b,.5).toArray());
  }
  let cut=0;
  // Bevel the cut edge of each plate and orient the wood grain in each timber.
  function plank(m,pts,z,d,b=.008,theta=0) {
    const shape=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{
      depth:d-2*b,bevelEnabled:true,bevelSegments:1,
      bevelSize:b,bevelThickness:b,curveSegments:6
    });
    if(m.map) {
      const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
      const s=Math.sin(theta),c=Math.cos(theta),offset=++cut*.241;
      for(let j=0;j<p.count;j++) {
        const x=p.getX(j),y=p.getY(j),u=x*c+y*s;
        const v=Math.abs(n.getZ(j))>.7?y*c-x*s:p.getZ(j);
        uv.setXY(j,offset+u/3.7,offset+v/.612);
      }
    }
    add(g,m,0,0,z-d/2+b);
  }
  function diagonal(points,m,w,d) {
    const [[x,y],[u,v]]=points;
    const a=Math.atan2(v-y,u-x);
    const dx=-Math.sin(a)*w*.5,dy=Math.cos(a)*w*.5;
    plank(m,[[x+dx,y+dy],[u+dx,v+dy],[u-dx,v-dy],[x-dx,y-dy]],0,d,.012,a);
  }
  function bolt(side,x,y,z=.209,r=.029) {
    const pin=(m,start,end,radius,count)=>rod(m,[x,y,side*start],[x,y,side*end],radius,count);
    pin(dark,z-.009,z+.011,r*1.49,10);
    pin(ochre,z+.01,z+.042,r,6);
    pin(bright,z+.041,z+.052,r*.54,6);
  }
  function tieKnee(x,top) {
    // The paired hangers run outside the tie. Each has a forged open strainer.
    const mid=.359+(top-.48)*.49;
    const size=x*x>5?.085:.141;
    for(const s of [-1,1]) {
      const z=s*.225;
      for(const up of [-1,1]) {
        const h=mid+up*size;
        rod(steel,[x,h,z],[x,up===1?top+.024:.093,z],.026,10);
        rod(ochre,[x,h-.041,z],[x,h+.041,z],.042,8);
      }
      for(const t of [-1,1]) {
        const path=new THREE.CatmullRomCurve3([
          new V(x,mid-size,z),new V(x+t*.048,mid-size*.57,z),
          new V(x+t*.048,mid+size*.57,z),new V(x,mid+size,z)
        ]);
        add(new THREE.TubeGeometry(path,7,.017,6,false),lip);
      }
      for(const y of [.136,top-.013]) {
        block(paint,x,y,z,.132,.095,.108,.009);
        rod(ochre,[x,y-.089,z],[x,y-.044,z],.043,6);
        rod(lip,[x,y+.047,z],[x,y+.065,z],.046,8);
      }
    }
  }

  const line=x=>.39+(4-Math.abs(x))*grade;
  const heart=x=>line(x)-.146;
  plank(beam,[[-3.971,.121],[3.971,.121],[3.971,.352],[-3.971,.352]],0,.338,.013);
  // The king post is shouldered at the tenons and reduced through its middle.
  const outline=[[.186,.239],[.186,.482],[.122,.591],[.114,.724],
    [.114,1.914],[.178,2.075],[.178,2.477],[0,2.535]];
  plank(rafter,[...outline,...outline.slice(0,-1).reverse().map(([x,y])=>[-x,y])],0,.298,.012,pi/2);

  for(const side of [-1,1]) {
    const reflect=points=>points.map(([x,y])=>[x*side,y]);
    const foot=3.978, crest=.016;
    plank(rafter,reflect([[foot,line(foot)-.017],[crest,line(crest)-.017],
      [crest,line(crest)-.279],[foot,line(foot)-.279]]),0,.32,.014,-side*angle);
    diagonal(reflect([[.149,.338],[1.385,heart(1.385)-.027]]),brace,.17,.238);
    diagonal(reflect([[1.424,.282],[2.709,heart(2.709)-.024]]),brace,.162,.238);

    // Wall shoe, bearing pad and the lower wrap on the tie beam.
    block(dark,side*3.632,.029,0,.736,.058,.591,.012);
    block(paint,side*3.634,.091,0,.682,.086,.436,.012);
    block(lip,side*3.634,.129,0,.711,.032,.476,.006);
    block(paint,side*3.968,.246,0,.054,.327,.432,.008);
    for(const x of [1.4,2.69]) {
      tieKnee(side*x,heart(x));
      block(paint,side*x,.103,0,.257,.057,.472,.008);
      block(lip,side*x,.076,0,.282,.032,.491,.005);
    }
    for(const s of [-1,1]) {
      for(const x of [3.381,3.881]){
        rod(ochre,[side*x,.054,.252*s],[side*x,.084,.252*s],.037,6);
        rod(steel,[side*x,.079,.252*s],[side*x,.108,.252*s],.019);
      }
      // Gussets span the scarf between the rafter and the bottom tie.
      plank(paint,reflect([[3.084,.154],[3.942,.154],[3.942,.389],
        [3.208,.811],[3.116,.658],[3.443,.444],[3.407,.344],[3.084,.344]]),s*.184,.053,.012);
      rod(lip,[side*3.185,.737,s*.21],[side*3.833,.363,s*.21],.022);
      for(const [x,y] of [[3.193,.252],[3.49,.252],[3.834,.252],[3.602,.458],[3.274,.646]]) bolt(s,side*x,y);
      // Saddles over both upper chord joints, with shoulders for the diagonals.
      for(const x of [1.4,2.69]) {
        const y=heart(x);
        const points=[[-.368,.069],[-.272,.247],[.319,-.092],[.215,-.271],
          [.058,-.181],[-.076,-.296],[-.244,-.167],[-.166,-.045]];
        plank(paint,reflect(points.map(([u,v])=>[x+u,y+v])),s*.169,.059,.009);
        rod(lip,[side*(x-.238),y+.188,.198*s],[side*(x+.268),y-.104,.198*s],.013);
        for(const [u,v] of [[-.224,.133],[.182,-.111],[-.135,-.172]]) bolt(s,side*(x+u),y+v,.198,.026);
        const tab=x<2?
          [[-.248,-.104],[.225,-.104],[.235,.074],[.367,.191],[.276,.328],[.04,.189],[-.248,.096]]:
          [[-.189,-.104],[.189,-.104],[.189,.104],[-.189,.104]];
        plank(paint,reflect(tab.map(([u,v])=>[x+u,.238+v])),s*.182,.049,.009);
        for(const u of [-.129,.129]) bolt(s,side*(x+u),.238,.205,.025);
        if(x<2) bolt(s,side*(x+.25),.447,.205,.027);
      }
      // A shallow edge rebate in each tie timber catches a line of light.
      for(const [lo,hi] of [[.445,1.142],[1.686,2.488],[2.897,3.065]]) {
        rod(beam,[side*lo,.17,.166*s],[side*hi,.17,.166*s],.009,6);
      }
    }
  }

  // Forged king-post collar and the short threaded drop beneath the tie.
  for(const y of [.683,1.946]) {
    block(paint,0,y,0,.289,.101,.345,.009);
    block(lip,0,y+.042,0,.317,.033,.366,.007);
    for(const s of [-1,1]) bolt(s,0,y-.008,.171,.024);
  }
  block(paint,0,.096,0,.544,.071,.448,.009);
  block(lip,0,.066,0,.581,.029,.467,.006);
  rod(ochre,[0,.016,0],[0,.051,0],.111,6);
  rod(dark,[0,0,0],[0,.016,0],.064,10);
  for(const s of [-1,1]) {
    plank(paint,[[-.459,.143],[.459,.143],[.459,.326],[.302,.329],
      [.426,.521],[.263,.646],[.122,.498],[-.122,.498],[-.263,.646],
      [-.426,.521],[-.302,.329],[-.459,.326]],s*.188,.059,.01);
    plank(paint,[[-.616,2.319],[0,2.68],[.616,2.319],[.517,2.135],
      [.209,2.302],[.143,2.209],[.143,2.05],[-.143,2.05],[-.143,2.209],
      [-.209,2.302],[-.517,2.135]],s*.172,.052,.01);
    for(const u of [-1,1]) {
      for(const [x,y] of [[.489,2.276],[.239,2.425]]) bolt(s,u*x,y,.197,.032);
      for(const [x,y] of [[.342,.238],[.293,.505]]) bolt(s,u*x,y,.217);
      rod(lip,[0,2.635,.203*s],[.541*u,2.325,.203*s],.018);
    }
    for(const [y,z,r] of [[.311,.214,.141],[2.403,.199,.154]]) {
      rod(lip,[0,y,z*s],[0,y,(z+.039)*s],r,20);
      rod(dark,[0,y,(z+.036)*s],[0,y,(z+.057)*s],r*.78,20);
      rod(copper,[0,y,(z+.056)*s],[0,y,(z+.072)*s],r*.67,16);
      bolt(s,0,y,z+.074,.057);
    }
    bolt(s,0,2.142,.199,.031);
  }
  for(const [m,items] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(items),m);
    mesh.name=m.name; prop.add(mesh);
  }
  return prop;
}
