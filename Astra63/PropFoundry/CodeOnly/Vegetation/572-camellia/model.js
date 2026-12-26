import * as THREE from 'three';

// 동백나무 · Camellia japonica. A young, naturally branching evergreen.
// The collar is at the local origin. All leaves, flowers and dormant buds
// inherit the movement of the exact point on the twig where they are borne.
export const view = [.326,.19,1];

const {sin,cos,pow,abs,min,max,PI,sqrt} = Math;
const tau=PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=x=>min(1,max(0,x));
const up=V(0,1,0);

class Canopy {
  constructor(name,roughness,opt={}){
    this.material=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
      side:THREE.DoubleSide,...opt});
    this.p=[];this.c=[];this.uv=[];this.wind=[];this.ids=[];
  }
  sheet(nx,ny,surface){
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,t=j/ny;
      const [p,c,w]=surface(u,t,i,j);
      const k=this.wind.length;
      this.p.push(p.x,p.y,p.z);this.uv.push(u,t);
      this.c.push(c.r,c.g,c.b);this.wind.push(clamp(w));
      if(i*j) {
        const a=k-nx-2;
        this.ids.push(a,a+1,k-1,a+1,k,k-1);
      }
    }
  }
  addTo(root) {
    const g=new THREE.BufferGeometry();
    const attr=(name,data,size)=>g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    attr('position',this.p,3);attr('color',this.c,3);
    attr('uv',this.uv,2);attr('windWeight',this.wind,1);
    g.setIndex(this.ids);g.computeVertexNormals();
    const m=new THREE.Mesh(g,this.material);m.name=this.material.name;root.add(m);
  }
}

// Secondary veins follow the curvature of the waxy blade. A single small
// generated pigment mask is shared by the mature and new-growth leaves.
function veins(){
  const w=96,h=144,data=new Uint8Array(4*w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=(x+.5)/w-.5,t=(y+.5)/h,a=2*abs(u);
    const rib=pow(clamp(1-a/(.061-.039*t)),1.5);
    const wave=(t-.139*pow(a,1.54)+.026*sin(t*9)+.017*Math.sign(u))*6.63;
    const lobe=.5+.5*cos(tau*wave);
    const capillaries=pow(lobe,16)*.135*(1-a*.7);
    const base=.679+.051*lobe+.12*a*a*a;
    const k=4*(x+y*w);
    data[k]=255*clamp(base+rib*.98+capillaries);
    data[k+1]=255*clamp(base+rib*.47+capillaries*.885);
    data[k+2]=255*clamp(base-rib*.23);
    data[k+3]=255;
  }
  const map=new THREE.DataTexture(data,w,h);
  map.name='Camellia midrib and lateral veins';
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

// Soft longitudinal streaks broken up by the pale lenticels of the bark.
function cambium(){
  const w=96,h=256,data=new Uint8Array(4*w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=x/w*tau,v=y/h;
    const angle=a+.174*sin(12*v+2*a)+.064*cos(18*v-a);
    const flute=pow(.5+.5*cos(8*angle+sin(19*v+a)),3);
    const shadow=pow(.5+.5*cos(16*angle+2*sin(a)),4);
    const fleck=pow(clamp(.5+.5*cos(148*v+.741*cos(a*5))),7)*
      pow(clamp(.5+.5*sin(7*a+51*v)),6);
    const brightness=.864-.134*flute-.098*shadow+.293*fleck+.048*sin(14*v+a);
    const k=4*(y*w+x);
    data[k]=255*clamp(brightness);
    data[k+1]=255*clamp(brightness-.049*flute+.021);
    data[k+2]=255*clamp(brightness-.107*flute+.043);
    data[k+3]=255;
  }
  const map=new THREE.DataTexture(data,w,h);
  map.name='Satin bark and pale lenticels';
  map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
  map.wrapS=THREE.RepeatWrapping;map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

function frame(axis){
  const lateral=(abs(axis.y)>.969 ? V(0,0,1) : up.clone()).cross(axis).normalize();
  return [lateral,axis.clone().cross(lateral).normalize()];
}

function span(x,y,angle){
  return x.clone().multiplyScalar(cos(angle)).addScaledVector(y,sin(angle));
}

export function createProp(){
  let state=572;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>mix(a,b,random());
  const root=new THREE.Group();root.name='동백나무';
  const bark=new Canopy('Smooth silver cinnamon bark',.793,{map:cambium()});
  const foliage=new Canopy('Glossy evergreen camellia blades',.354,{map:veins()});
  const petals=new Canopy('Vermilion camellia petals',.581);
  const stamens=new Canopy('Golden stamens and pollen',.558);
  const scales=new Canopy('Russet bud scales and green calyx',.635);

  // A continuous gradient on each bough, with a little twisting and shallow
  // longitudinal fluting. The next point shares its frame with its parent.
  function branch(path,radii,weights,n=6,green=0){
    const phase=range(0,tau);
    if(!green && path.length>3){
      const arc=new THREE.CatmullRomCurve3(path);
      const midpoints=values=>values.flatMap((a,j)=>
        j+1===values.length?[a]:[a,.5*(a+values[j+1])]);
      path=arc.getPoints(2*(path.length-1));
      radii=midpoints(radii);
      weights=midpoints(weights);
    }
    let right,front,direction;
    bark.sheet(n,path.length-1,(u,t,i,j)=>{
      if(i===0){
        direction=path[min(path.length-1,j+1)].clone().sub(path[max(0,j-1)]).normalize();
        if(!right)[right,front]=frame(direction);
        else{
          front=direction.clone().cross(right).normalize();
          right=front.clone().cross(direction);
        }
      }
      const angle=u*tau+phase;
      const r=radii[j]*(1+.098*sin(4*angle-t*3)+.033*sin(angle*3+t*9));
      const p=path[j].clone().addScaledVector(span(right,front,angle),r);
      if(j===0 && path[0].y===0)p.y=0;
      const tint=C(0x422924).lerp(C(0x906543),clamp(.41+.29*sin(angle*5-2*t)+.238*cos(angle+1)));
      tint.lerp(C(0x667730),green*t);
      if(!green)tint.lerp(C(0x968476),.19*t+.091*sin(j*3+angle*2));
      tint.multiplyScalar(.72+.222*clamp(p.y*3)+.05*cos(j+phase));
      return [p,tint,weights[j]];
    });
  }
  const trunk=[V(0,0,0),V(-.013,.076,.008),V(-.049,.182,.027),
    V(-.027,.259,.014),V(.006,.338,-.003),V(-.034,.506,-.008),
    V(-.057,.693,-.025),V(.011,.863,-.049),V(.003,1.033,-.016),V(-.044,1.185,.01)];
  const left=[trunk[3],V(-.115,.355,.027),V(-.266,.46,.012),V(-.372,.591,.039),V(-.407,.765,.018)];
  const right=[trunk[4],V(.158,.454,.013),V(.261,.585,-.005),V(.34,.766,.03),V(.375,.893,.015)];
  const front=[trunk[5],V(.017,.596,.16),V(.122,.73,.237)];
  const back=[trunk[5],V(-.136,.619,-.185),V(-.205,.781,-.263),V(-.118,.971,-.301)];
  const sway=p=>.144*pow(p.y,1.58);
  for(const [path,sizes,n] of [
    [trunk,[.065,.046,.04,.041,.037,.028,.021,.017,.011,.006],11],
    [left,[.027,.023,.02,.014,.008],8],
    [right,[.026,.023,.018,.015,.008],8],
    [front,[.02,.014,.01],7],
    [back,[.021,.017,.011,.008],7]
  ])branch(path,sizes,path.map(sway),n);
  for(let j=0;j<7;j++){
    const a=j*tau/7+random()*.34,reach=.072+random()*.058;
    const p=V(.023*sin(a)-.014,.073,.023*cos(a)+.007);
    const q=V(.61*reach*sin(a),.022,.61*reach*cos(a));
    const r=V(reach*sin(a+.12),-.004,reach*cos(a+.12));
    branch([p,q,r],[.012,.018,.003],[0,0,0],5);
  }

  // Shoots are placed on alternating sides of the crown. A flower is
  // borne individually just beyond the last whorl, on a short pedicel.
  const spray=[
    [front[2],[.134,.816,.381],[.241,.065,1],1.15],
    [left[3],[-.554,.584,.158],[-.621,-.116,.946],.921],
    [left[4],[-.395,.875,.131],[-.36,.446,1],1.034],
    [left[4],[-.298,1.032,-.082],[-.553,.68,.49],.95],
    [trunk[7],[-.064,1.094,.226],[.392,.48,.935],1.086],
    [trunk[9],[.028,1.31,-.019],[.04,.741,.726],.967],
    [trunk[8],[.237,1.172,.077],[.689,.376,.654],.86],
    [right[2],[.471,.609,.167],[.526,.247,.853],1.015],
    [right[3],[.59,.844,-.058],[.835,.279,.524],.941],
    [right[4],[.345,.997,.198],[.319,.523,.889],1.103],
    [back[2],[-.363,.851,-.338],[-.435,.379,-.808],1.043],
    [right[3],[.29,.919,-.288],[.381,.418,-.855],1.089],
    [back[3],[-.025,1.138,-.314],[.21,.71,-.679],.901],
    [front[1],[-.136,.695,.287],[-.193,.145,1],.949],
    [trunk[6],[-.177,.879,.118],[-.428,.776,.513],0],
    [right[1],[.337,.554,-.207],[.643,.401,-.547],0],
    [trunk[4],[.08,.574,-.31],[-.032,.451,-.801],0],
    [left[2],[-.312,.632,-.217],[-.653,.174,-.761],0]
  ].map(([start,end,face,size])=>({start,end:V(...end),face:V(...face).normalize(),size}));

  function leaf(origin,axis,az,size,weight,sun,age){
    const [right,front]=frame(axis);
    const radial=span(right,front,az);
    const length=size*range(.112,.164);
    const reach=radial.clone().addScaledVector(axis,range(.092,.918)).normalize();
    reach.y=reach.y*.677+range(-.238,.167)+age*.256;
    reach.normalize();
    for(const {end,face,size:s} of spray)if(s) {
      for(const d of [.414,.762,.999]){
        const gap=origin.clone().addScaledVector(reach,d*length).sub(end);
        const axial=gap.dot(face);
        if(axial<-.036 || axial>.151)continue;
        gap.addScaledVector(face,-axial);
        if(gap.lengthSq()>.0086*s*s)continue;
        const shift=gap.normalize().multiplyScalar(.843);
        reach.add(shift).addScaledVector(face,-.86).normalize();
      }
    }
    const across=up.clone().cross(reach).normalize().applyAxisAngle(reach,range(-.865,.861));
    const normal=reach.clone().cross(across).normalize();
    const width=range(.224,.285)*length;
    const cup=range(.156,.323);
    const curl=range(.094,.248);
    const twist=range(-.502,.506);
    const bend=range(-.185,.184);
    const base=C(0x083930).lerp(C(0x10503a),random());
    const body=C(0x0d492f).lerp(C(0x216435),random());
    const tipColor=C(0x287744).lerp(C(0x8aaa41),.34*random()+.59*age*age);
    const shade=range(.844,1.096)*sun;
    const sections=[0,.109,.298,.408,.568,.709,.848,1];
    foliage.sheet(2,7,(u,t,i,j)=>{
      const f=sections[j],a=u*2-1;
      const w=width*(.021+.978*pow(max(0,sin(PI*pow(f,1.24))),.748))*
        ([3,5].includes(j) ? .924 : 1);
      const axial=length*(f+(j%2===0 && j ? .036 : 0)*abs(a));
      const ridge=width*(cup*abs(a)*.712-.122*(1-abs(a)));
      const point=origin.clone().addScaledVector(reach,axial)
        .addScaledVector(across,w*a+bend*length*f*f)
        .addScaledVector(normal,length*(curl*sin(PI*f)-.081*f*f)+
          (ridge+twist*a*width*f)*sin(PI*f));
      const col=base.clone().lerp(body,clamp(f*3.8));
      col.lerp(tipColor,pow(f,1.76));
      col.multiplyScalar(shade*(.984+.11*a+.158*(1-abs(a))));
      if(j<2)col.lerp(C(0x6a8235),.32);
      return [point,col,mix(weight,.853+.147*age,f)];
    });
  }

  function calyx(origin,face,size,weight,closed){
    const [x,y]=frame(face);
    scales.sheet(8,2,(u,t,i,j)=>{
      const a=tau*u;
      const r=[.003,.016,.01][j]*size;
      const z=[-.016,-.004,i%2===0 ? .012 : .003][j]*size;
      const point=origin.clone().addScaledVector(span(x,y,a),r).addScaledVector(face,z);
      const pigment=C(0x673a20).lerp(C(closed?0x81a23e:0x426833),.24+.68*t);
      return [point,pigment,weight+t*.045];
    });
  }
  function bud(origin,face,size,weight){
    calyx(origin,face,size,weight,true);
    const [x,y]=frame(face);
    petals.sheet(8,4,(u,t,i,j)=>{
      const a=u*tau+.866*t;
      const r=[.009,.017,.015,.011,.0005][j]*size;
      const z=[-.007,.006,.016,.026,.031][j]*size;
      const point=origin.clone().addScaledVector(span(x,y,a),r).addScaledVector(face,z);
      const tint=C(0x781630).lerp(C(0xea3230),t).multiplyScalar(i%3===0 ? .548 : 1);
      return [point,tint,mix(weight,.842,t)];
    });
  }
  function blossom(origin,face,size,weight){
    calyx(origin,face,size,weight,false);
    const [x,y]=frame(face);
    const start=range(0,tau);
    const count=random()>.637?7:6;
    const base=C(0x851528).lerp(C(0x9b1129),random());
    const body=C(0xcb1323).lerp(C(0xeb2522),random());
    const lip=C(0xff4e3c).lerp(C(0xf9373f),random());
    for(let k=0;k<count;k++){
      const a=start+tau*k/count+range(-.143,.143);
      const forward=span(x,y,a),across=span(x,y,a+PI*.5);
      const length=size*range(.0535,.0666);
      const width=length*range(.536,.675);
      const rise=size*(.021+.017*(k%2)+range(-.004,.003));
      const bend=range(-.008,.006);
      petals.sheet(4,4,(u,t,i,j)=>{
        const q=2*u-1;
        const w=width*[.109,.509,.804,1,.833][j];
        const r=length*(t-.176*pow(abs(q),2.66)*t*t+.054*(1-t));
        const z=rise*(1.69*t-.69*t*t)-.009*pow(t,5)+bend*t+
          .008*q*t+.006*q*q*t+.0026*sin(9*u+k)*t*t;
        const point=origin.clone().addScaledVector(forward,r)
          .addScaledVector(across,q*w).addScaledVector(face,z);
        const pigment=base.clone().lerp(body,clamp(t*1.89)).lerp(lip,pow(t,4)*.675);
        pigment.multiplyScalar(.755+.127*q+.137*cos(u*13+k)+.134*(k%2));
        return [point,pigment,mix(weight,.974,t*.925)];
      });
    }
    // The yellow stamens of a single-flowered japonica are joined into
    // a small goblet at the base, separating into pollen tips at the lip.
    stamens.sheet(10,3,(u,t,i,j)=>{
      const r=[.006,.013,.016,.001][j]*size;
      const point=origin.clone().addScaledVector(span(x,y,u*tau),r)
        .addScaledVector(face,[.001,.026,.038,.041][j]*size);
      const tint=C([0xf17216,0xfbab15,0xffd343,0xffa210][j]);
      return [point,tint.multiplyScalar(i%2===0 ? .811 : 1),mix(weight,.806,t)];
    });
    for(let j=0;j<11;j++){
      const a=tau*j/11+start;
      const side=span(x,y,a);
      const tangent=span(x,y,a+PI*.5);
      const end=origin.clone().addScaledVector(face,range(.039,.045)*size)
        .addScaledVector(side,range(.014,.019)*size);
      const low=origin.clone().addScaledVector(face,.014*size).addScaledVector(side,.007*size);
      stamens.sheet(1,1,(u,t)=>{
        const point=low.clone().lerp(end,t).addScaledVector(tangent,(u-.5)*.0037*size);
        return [point,C(t===0?0xff8616:0xffdf6f),mix(weight,.844,t)];
      });
      stamens.sheet(3,2,(u,t,i,h)=>{
        const radius=(h===1 ? .00432 : .0003)*size;
        const point=end.clone().addScaledVector(span(side,tangent,tau*u),radius)
          .addScaledVector(face,(t-.5)*.0087*size);
        return [point,C([0xec7814,0xffc728,0xffef79][h]),.844];
      });
    }
  }

  for(const [index,{start,end,face,size}] of spray.entries()){
    const anchor=end.clone().addScaledVector(face,-.058);
    const delta=anchor.clone().sub(start);
    const axis=delta.clone().normalize();
    const [x,y]=frame(axis);
    const joint=start.clone().addScaledVector(delta,.43)
      .addScaledVector(x,range(-.036,.036)).addScaledVector(y,range(-.024,.026));
    const elbow=joint.clone().lerp(anchor,.53).addScaledVector(x,.012);
    const path=[start,joint,elbow,anchor,end.clone().addScaledVector(face,-.006)];
    const weights=[sway(start),sway(start)+.068,.31,.414,.502];
    branch(path,[.0117,.009,.0064,.0043,.0039],weights,6,1);
    const phase=range(0,tau);
    const sun=.791+.264*clamp((end.y-.33)/.86);
    if(size)blossom(end,face,size,weights[4]);else bud(end,face,1.12,weights[4]);
    for(let i=0;i<7;i++){
      const a=i<3?1:2;
      const f=i<3?.241+.235*i:(i-3)/3;
      const center=path[a].clone().lerp(path[a+1],f);
      leaf(center,axis,phase+2.407*i,1.015,mix(weights[a],weights[a+1],f),sun,i/7);
    }
    for(let side=0;side<2;side++){
      const from=side===0?joint:elbow;
      const offset=phase+PI*side+range(-.293,.293);
      const along=span(x,y,offset).multiplyScalar(range(.105,.183))
        .addScaledVector(axis,range(.023,.144));
      along.y=along.y*.611+range(.028,.093);
      const tip=from.clone().add(along);
      // Lateral shoots issue behind the terminal bud and frame its cup.
      if(size){
        const gap=tip.clone().sub(end);
        const d=gap.dot(face);
        const radial=gap.addScaledVector(face,-d);
        if(d>-.052 && radial.lengthSq()<.032){
          tip.addScaledVector(face,-.052-d);
          tip.addScaledVector(radial.normalize(),.035);
        }
      }
      const middle=from.clone().lerp(tip,.543).addScaledVector(up,-.022);
      const direction=tip.clone().sub(middle).normalize();
      const w=weights[side+1];
      branch([from,middle,tip],[.0067,.0049,.0024],[w,.384,.544],5,1);
      for(let i=0;i<6;i++){
        const f=i/5;
        const p=i===0?from.clone().lerp(middle,.654):middle.clone().lerp(tip,(i-1)*.25);
        const anchorWeight=i===0 ? mix(w,.384,.654) : mix(.384,.544,(i-1)*.25);
        leaf(p,direction,offset+i*2.399,.96,anchorWeight,sun*(.898+.087*side),f);
      }
      if((index+3*side)%4===0)bud(tip,direction,range(.851,1.139),.544);
    }
  }
  // Younger, shaded shoots emerging inside the high forks.
  for(const [origin,tip] of [
    [left[2],V(-.344,.564,.185)],[left[3],V(-.264,.745,.183)],
    [right[1],V(.241,.617,.166)],[right[2],V(.405,.781,.148)],
    [trunk[6],V(.158,.906,.097)],[trunk[7],V(.24,1.055,-.168)],
    [trunk[9],V(-.185,1.222,-.077)],[front[1],V(-.142,.835,.27)]
  ]){
    const mid=tip.clone().lerp(origin,.511).addScaledVector(up,-.033);
    const n=tip.clone().sub(mid).normalize();
    branch([origin,mid,tip],[.0085,.0054,.002],[sway(origin),.277,.508],5,1);
    for(let i=0;i<7;i++){
      const f=i/6;
      leaf(mid.clone().lerp(tip,f),n,i*2.398+tip.y,.935,mix(.277,.508,f),.806,.624*f);
    }
  }
  for(const part of [bark,foliage,petals,stamens,scales])part.addTo(root);
  return root;
}
