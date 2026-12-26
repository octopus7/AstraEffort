import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.62,.48,1];

export function createProp() {
  // Joinery in millimetres. Twelve 76 mm returnable glass bottles on 92 mm centres.
  const root=new THREE.Group();
  root.name='Brewery returnables';root.scale.setScalar(.001);
  const pi=Math.PI, V=THREE.Vector3;
  let seed=228;
  function next(){seed=Math.imul(48271,seed)>>>0;return seed/4294967296;}
  function enamel(barley=false){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192;
    const c=canvas.getContext('2d');
    const wash=c.createLinearGradient(0,0,0,192);
    ['#b05331','#ad402d','#933327','#97372a','#bc5431'].forEach((t,i)=>wash.addColorStop(.25*i,t));
    c.fillStyle=wash;c.fillRect(0,0,1024,192);
    for(let n=0;n<600;n++){
      c.fillStyle=n%3===0?'#fc945426':'#4c1f1829';
      const x=next()*1200-200,y=next()*192,l=10+next()*210;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.4,y+3,x+l,y-1);
      c.quadraticCurveTo(x+l*.4,y-2,x,y);c.fill();
    }
    if(barley){
      c.translate(512,96);
      c.strokeStyle=c.fillStyle='#f8dfaa';c.lineWidth=6;
      for(let side of [-1,1]){
        c.save();c.scale(side,1);
        c.beginPath();c.moveTo(-34,54);c.quadraticCurveTo(110,54,213,-20);c.stroke();
        for(let j=0;j<8;j++){
          const x=54+j*21,y=51-.00157*(x+3)**2;
          for(let k of [-1,1]){
            c.save(); c.translate(x,y-1);c.rotate(-.00291*x+k*.76);
            c.beginPath();c.moveTo(0,0);
            c.quadraticCurveTo(16,14,35,0);c.quadraticCurveTo(16,-14,0,0);c.fill();
            c.restore();
          }
        }
        c.beginPath();c.moveTo(230,-18);c.lineTo(306,-18);
        c.moveTo(218,-6);c.lineTo(286,-6);c.lineWidth=4;c.stroke();
        c.restore();
      }
      // A compact hop cone in the centre of the two ears of barley.
      for(let row=0;row<4;row++){
        let width=[2,3,2,1][row];
        for(let j=0;j<width;j++){
          c.save();c.translate((j-(width-1)/2)*22,-42+row*20);
          c.beginPath();c.moveTo(-12,-4);c.lineTo(0,-12);c.lineTo(12,-4);
          c.quadraticCurveTo(10,7,0,15);c.quadraticCurveTo(-10,7,-12,-4);c.fill();
          c.restore();
        }
      }
      c.setTransform(1,0,0,1,0,0);
    }
    for(let i=0;i<540;i++){
      const y=i%4===0?next()*192:(i%2?192-next()**3*24:next()**3*24);
      c.fillStyle=i%3?'#ecc17f99':'#5a291fd9';c.fillRect(next()*1024,y,next()**3*40,1.4*next()+.5);
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;return map;
  }
  function mat(name,color,roughness=.77,metalness=0,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const red=mat('Oxide red milk paint',0xffffff,.74,0,enamel());
  const crest=mat('Hand stencilled barley on red',0xffffff,.73,0,enamel(true));
  const oak=mat('Honey oak partitions','#bb783f'),ash=mat('Ash grip edges','#e6b16a');
  const foot=mat('Waxed oak bottom','#794328');
  const zinc=mat('Blue grey tinned corners','#51666c',.41,.61);
  const stud=mat('Brass tack heads','#d79544',.41,.63);
  const wire=mat('Drawn nickel wire','#abafa5',.31,.76);
  const ceramic=mat('Ivory porcelain stopper','#ffe9bd',.23,.05);
  const gasket=mat('Vulcanised rubber washer','#bb4529',.58);
  const glass=mat('Moulded bottle glass',0xffffff,.16,.23);glass.vertexColors=true;

  function put(group,geo,material,x=0,y=0,z=0){
    const ob=new THREE.Mesh(geo,material);ob.position.set(x,y,z);group.add(ob);return ob;
  }
  function block(material,x,y,z,w,h,d,b=1.3){
    return put(root,new RoundedBoxGeometry(w,h,d,1,b),material,x,y,z);
  }
  function tack(x,y,z,alongX=false){
    const rivet=put(root,new THREE.SphereGeometry(3.85,8,4),stud,x,y,z);
    if(alongX)rivet.scale.x=.52; else rivet.scale.z=.52;
  }
  function handGrip(side){
    const outline=new THREE.Shape();
    outline.moveTo(-138,106);outline.lineTo(138,106);outline.lineTo(138,166);
    outline.bezierCurveTo(97,173,101,217,68,217);outline.lineTo(-68,217);
    outline.bezierCurveTo(-101,217,-97,173,-138,166);
    outline.closePath();
    const hole=new THREE.Path();
    hole.moveTo(-46,192);hole.lineTo(46,192);
    hole.absarc(46,175,17,pi/2,-pi/2,true);
    hole.lineTo(-46,158);hole.absarc(-46,175,17,-pi/2,pi/2,true);
    outline.holes.push(hole);
    const g=new THREE.ExtrudeGeometry(outline,{depth:12,curveSegments:8,bevelSegments:1,bevelThickness:2,bevelSize:2});
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/280+.5,(p.getY(i)-104)/115);
    put(root,g,red,side*194,0,0).rotation.y=side*pi/2;
    block(ash,side*200,218,0,15,4,127,1.9);
  }

  // Recessed floor and lapped dividers leave sight lines to the bottle heels.
  for(let i=-1;i<=1;i++)block(foot,0,8,i*91,403,16,90,2.8);
  for(let s of [-1,1]){
    block(ash,0,93,46*s,382,111,6,1.6);
    block(ash,0,12,148*s,414,9,14);
    block(red,0,41,148*s,416,54,16,2.2);
    block(crest,0,135,148*s,416,64,16,2.5);
    block(red,200*s,41,0,16,54,280,2.3);
    handGrip(s);
    for(let k of [-1,1]){
      block(oak,s*182,87,k*130,21,153,21,2.8);
      block(zinc,s*193,88,k*158,32,155,5,1.8);
      block(zinc,s*210,88,k*143,5,155,31,1.8);
      for(let y of [26,57,118,149]){
        tack(s*193,y,k*160.5); tack(s*212.5,y,k*141,true);
      }
      block(zinc,s*194,13,k*158.6,33,12,6,1.5);
      block(zinc,s*210.6,13,k*143,6,12,34,1.5);
    }
    block(oak,s*188,131,0,8,46,244);
  }
  for(let i=-1;i<=1;i++)block(oak,92*i,90,0,6.5,146,279,1.4);

  function spinning(profile,n=18){
    return new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
  }
  function bottleGlass(tint){
    // A heavy heel, straight blown body, long tapered neck and rolled mouth.
    const profile=[
      [0,0,.43],[32,0,.48],[36,1,.48],[38,5,.86],[38,11,1.05],
      [37.2,14,.66],[37.2,136,.71],[38,138,.93],[38,141,.8],
      [37.3,143,.67],[37.3,157,.78],[36.5,166,.92],[34,174,1.02],
      [23,194,1.19],[19,204,1.11],[16.5,216,1.28],[13.4,252,1.27],
      [13,263,.91],[15,265,.83],[15.8,268,1.34],[15.8,273,1.03],[13.8,275,.98],[0,275,.55]
    ];
    const g=spinning(profile,20),colors=[];
    for(let n=0;n<=20;n++)for(const [,y,v] of profile){
      const c=new THREE.Color(tint).multiplyScalar(v*(y<145&&n%2?.9:1));
      colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    return g;
  }
  const bottles=['#157157','#1c5f49','#29816a'].map(bottleGlass);
  const cap=spinning([[0,277],[11,277],[11,279],[9,282],[9,286],[12.5,288],[12.5,292],[10,294],[0,294]],14);
  const seal=spinning([[0,274],[14.5,274],[15,275],[15,278],[14,279],[0,279]],14);
  const link=[[-9,284],[-15,284],[-19,275],[-18,263],[-14,258],[-10,259],[-12,263],
    [-16,260],[-15,252],[-11,246],[-9,246]].map(([x,y])=>new V(x,y,0));
  const bail=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(link),17,1.43,5,false);
  const hinge=new THREE.TorusGeometry(13.7,1.42,5,18);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const bottle=new THREE.Group();root.add(bottle);
    bottle.position.set((i-1.5)*92,16,(j-1)*92);
    bottle.rotation.y=(next()-.5)*2.3;
    put(bottle,bottles[(i*2+j*j)%3],glass);
    put(bottle,cap,ceramic);
    put(bottle,seal,gasket);
    put(bottle,hinge,wire,0,251,0).rotation.x=pi/2;
    put(bottle,bail,wire);
    put(bottle,bail,wire).rotation.y=pi;
  }
  return root;
}
