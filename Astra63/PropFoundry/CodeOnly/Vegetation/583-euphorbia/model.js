import * as THREE from 'three';

// 사막 다육 유포르비아 — a young clump of desert spurge. Four fleshy wings
// to each shoot, paired stipular spines on shields, cyathia just below
// the growing points. The corky centre sits on the ground at (0, 0, 0).
export const view = [0.39, 0.285, 1];

const V = THREE.Vector3, C = THREE.Color;
const {PI, sin, cos} = Math, tau = PI * 2;
const X = new V(1,0,0), Y = new V(0,1,0);
const mix = (a,b,t) => a+(b-a)*t;
const sat = t => Math.max(0, Math.min(1,t));
const color = (a,b,t) => new C(a).lerp(new C(b),sat(t));

export function createProp(){
  const group = new THREE.Group();
  group.name = '사막 다육 유포르비아';
  let seed = 583413;
  const random = () => ((seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const rand = (a,b) => mix(a,b,random());

  // Keep weight in the same vertex stream through all stem attachments.
  function surface(name,roughness){
    const position=[], rgb=[], uv=[], weight=[], faces=[];
    function point(v,c,u,t,w){
      position.push(v.x,v.y,v.z);
      rgb.push(c.r,c.g,c.b);
      uv.push(u,t); weight.push(sat(w));
      return weight.length-1;
    }
    function bridge(a,b){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        faces.push(a[i],a[j],b[i], b[i],a[j],b[j]);
      }
    }
    function close(a,centre,bottom=false){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        if(bottom) faces.push(a[j],a[i],centre);
        else faces.push(a[i],a[j],centre);
      }
    }
    function finish(){
      const geo=new THREE.BufferGeometry();
      for(const [key,array,n] of [['position',position,3],['uv',uv,2],
        ['color',rgb,3],['windWeight',weight,1]]){
        geo.setAttribute(key,new THREE.Float32BufferAttribute(array,n));
      }
      geo.setIndex(faces);
      geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
        side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(geo,mat);
      mesh.name=name;
      group.add(mesh);
    }
    return {point,faces,bridge,close,finish};
  }
  const stem=surface('Glaucous spurge · ridged, waxy skin',.66);
  const spine=surface('Cinnamon spine shields and paired horn tips',.83);
  const flower=surface('Honey yellow cyathia with apricot nectar glands',.59);

  // A frame looking out from a rib. The lighter tip of each horn curves
  // away from its partner, the two growing from a common rusty shield.
  function horns(p,out,tangent,w,size,age) {
    const side=tangent.clone().cross(out).normalize();
    const c=out.clone().multiplyScalar(size);
    const o=p.clone().addScaledVector(c,-.135);
    const mid=p.clone().addScaledVector(c,.103);
    const rust=color(0x673524,0xb75724,age);
    const basal=spine.point(mid,rust,.5,.5,w);
    const base=[];
    for(let i=0;i<4;i++) {
      const a=i*PI*.5;
      const q=o.clone().addScaledVector(side,cos(a)*size*.293)
        .addScaledVector(tangent,sin(a)*size*.422);
      base.push(spine.point(q,color(0x7d3d24,0xcd7d39,age),cos(a)*.5+.5,sin(a)*.5+.5,w));
    }
    spine.close(base,basal);
    for(const s of [-1,1]){
      const root=mid.clone().addScaledVector(side,.056*s*size);
      let ring;
      for(const j of [0,1]) {
        const center=root.clone().addScaledVector(c,j?.39:-.068)
          .addScaledVector(side,s*size*(j?.205:.041))
          .addScaledVector(tangent,size*(j?.05:-.02));
        const row=[];
        for(let i=0;i<3;i++){
          const a=tau*i/3+.31, r=size*(j?.103:.149);
          const q=center.clone().addScaledVector(side,r*cos(a)).addScaledVector(tangent,r*sin(a));
          const col=j?color(0xa95d2d,0xe6ad68,age):rust;
          row.push(spine.point(q,col,i/3,j*.5,w+.025*j));
        }
        if(ring) spine.bridge(ring,row);
        ring=row;
      }
      const end=mid.clone().addScaledVector(c,rand(.65,.91))
        .addScaledVector(side,s*size*rand(.38,.6)).addScaledVector(tangent,size*rand(.18,.36));
      spine.close(ring,spine.point(end,color(0xe0b170,0xffda86,age),.5,1,w+.06));
    }
  }

  // The tiny flower clusters have two cupped bracts under each glandular
  // crown. They break the silhouette but don't form large cactus blossoms.
  function cyathium(at,axis,s,w,open){
    const left=X.clone().cross(axis).normalize();
    const right=axis.clone().cross(left);
    const radial=a=>left.clone().multiplyScalar(cos(a)).addScaledVector(right,sin(a));
    const q=(h,r,a)=>at.clone().addScaledVector(axis,s*h).addScaledVector(radial(a),s*r);
    const weight=v=>mix(w,1,sat(v*.628));
    const shape=[
      [0,.15,0x7d8428],[.58,.175,0xb5bb39],[.82,.39,0xb44217],
      [1.19,.60,0xe3570b],[1.30,.50,0xffb71d],[1.28,.19,0xff8b06]
    ];
    let last;
    for(let j=0;j<shape.length;j++){
      const [h,r,tint]=shape[j], ring=[];
      for(let i=0;i<10;i++){
        const a=i*tau/10;
        const lobed=j>=3 && i%2;
        const col=new C(tint).multiplyScalar(lobed?.76:1.04);
        ring.push(flower.point(q(h+(lobed?-.13:0),r*(lobed?.76:1),a),col,i/10,h/1.6,weight(h)));
      }
      if(last) flower.bridge(last,ring);
      last=ring;
    }
    flower.close(last,flower.point(q(open?1.61:1.47,0,0),new C(0xfff17b),.5,1,weight(1.76)));
    for(const a of [.52,3.5]){
      const pts=[[.59,.14,0,0x756224],[.82,.58,-.66,0xd45116],[1.02,.65,0,0xf9840c],
        [.82,.58,.66,0xe46511],[open?1.61:1.44,open?1.03:.78,0,0xffcc30]];
      const row=pts.map(([h,r,da,tint])=>flower.point(q(h,r,a+da),new C(tint),.5+da*.6,h/1.65,weight(h)));
      flower.faces.push(row[0],row[2],row[1],row[0],row[3],row[2],
        row[1],row[2],row[4],row[2],row[3],row[4]);
    }
  }
  function budCluster(p,out,tangent,w,size,count){
    const side=tangent.clone().cross(out).normalize();
    const start=p.clone().addScaledVector(out,-.006).addScaledVector(tangent,.005);
    for(let i=0;i<count;i++){
      const dir=tangent.clone().multiplyScalar(i===0?1.25:.66).addScaledVector(out,i?.87:.66)
        .addScaledVector(side,[.03,-.78,.76][i]).normalize();
      cyathium(start,dir,size*(i?rand(.68,.85):1),w,i===0);
    }
  }

  // Four broad faces separated by rounded margins. A longitudinal ripple
  // puts the spine shields on high points, with soft notches in between.
  function shoot(path,R,n,startAngle,turn,tone,blooms){
    const main=path[0][1]===0;
    const line=new THREE.CatmullRomCurve3(path.map(p=>new V(...p)));
    const angleOffset=rand(-.5,.5);
    const growth=rand(.38,.55);
    const divisions=[0,.058,.205,.5,.795,.942],scale=[1,.917,.652,.571,.652,.917];
    const stemWeight=t=>growth*t**1.7+(main?0:.008);
    let last;
    const length=line.getLength();
    for(let j=0;j<=n*2+3;j++){
      const cap=Math.max(0,j-2*n);
      const t=Math.min(j/(2*n),1);
      const w=stemWeight(t)+.026*cap;
      const o=line.getPointAt(t), y=line.getTangentAt(t);
      if(main && !j) y.copy(Y);
      const z=X.clone().cross(y).normalize(), x=y.clone().cross(z);
      const theta=startAngle+turn*t+.043*sin(7*t+angleOffset);
      const wave=.078*cos(PI*j);
      const apex=[1,.90,.654,.341][cap];
      o.addScaledVector(y,[0,.22,.40,.5][cap]*R);
      const swell=(main?1.04-.094*t:.69+.33*sin(t*2.36))*(1+.047*cos(t*8+angleOffset));
      const girth=R*swell*apex;
      const ring=[];
      const faceTint=color(0x154251,0x218166,t*1.48).lerp(new C(0x6da743),sat((t-.75)*2.6));
      const edgeTint=color(0x357456,0x90b347,t*.97).lerp(new C(0xd5dc65),cap*.14);
      for(let k=0;k<4;k++){
        for(let i=0;i<6;i++){
          const a=theta+(k+divisions[i])*PI/2;
          const out=z.clone().multiplyScalar(cos(a)).addScaledVector(x,sin(a));
          const wing=[1,.75,.16,0,.16,.75][i];
          const irregular=1+.043*sin(k*6.38+2.61*k+4.76*t)+.016*cos(t*21+3*a);
          const r=girth*(scale[i]+wave*wing)*irregular;
          const q=o.clone().addScaledVector(out,r);
          if(!cap && j>0){
            const fall=(1-wing)*.24*length/n;
            q.addScaledVector(y,-fall*(1+.17*cos(j+k)));
          }
          if(q.y<0) q.y=0;
          const light=1+.041*cos(14*t+1.8*a)+.065*sin(4*k+2*t+angleOffset);
          let col=faceTint.clone().lerp(edgeTint,[.91,.48,.04,.01,.04,.48][i]);
          // Thin mottled chevrons across the flat faces, bluish in shade.
          if((j%2===0)&&i>0&&!cap) col.lerp(new C(0xacd19d),[0,.07,.25,.15,.25,.07][i]*(.69+.31*sin(27*t+2*k)));
          col.lerp(new C(0xb2d053),.15*cap);
          col.lerp(new C(0x936039),sat(1-q.y/(main?.178:.122))*.94);
          col.multiplyScalar(light*tone*(.65+.35*sat(q.y/.28)));
          ring.push(stem.point(q,col,(k+divisions[i])*.25,j/(2*n+4),w));
          if(!i && !cap && j%2===0 && j>0 && q.y>.087){
            const fresh=t*t;
            const size=R*rand(.303,.382)*(1-.33*fresh*fresh);
            horns(q,out,y,w,size,fresh);
            const blossoms=blooms.find(([node,b])=>node===n-j/2&&k===b);
            if(blossoms) budCluster(q,out,y,w,R*rand(.36,.414),blossoms[2]);
          }
        }
      }
      if(last)stem.bridge(last,ring);
      else stem.close(ring,stem.point(o,new C(0x634534),.5,0,w),true);
      last=ring;
    }
    const top=line.getPointAt(1).addScaledVector(line.getTangentAt(1),R*.483);
    stem.close(last,stem.point(top,new C(0x9eb83c),.5,1,stemWeight(1)+.09));
  }

  // Offsets fan out from one short, partially corked rootstock and then
  // turn upwards. The taller shoots bear the season's new inflorescences.
  shoot([[0,0,0],[.019,.132,-.014],[.009,.374,-.041],
    [-.035,.631,-.055],[-.047,.896,-.057]],.091,10,-.38,.26,1.0,
    [[0,0,3],[0,1,2],[1,3,3],[1,2,2],[1,0,2]]);
  shoot([[-.024,.039,.004],[-.138,.117,.036],[-.217,.276,.043],
    [-.244,.443,.034],[-.279,.579,.015]],.080,7,.31,-.21,.94,
    [[0,3,2],[0,0,3],[1,1,2]]);
  shoot([[.024,.059,-.012],[.135,.15,-.027],[.205,.355,-.058],
    [.207,.541,-.075],[.244,.713,-.079]],.078,8,-.19,.49,1.06,
    [[0,0,2],[1,1,3],[0,2,2],[1,0,2]]);
  shoot([[.02,.064,.028],[.103,.133,.113],[.140,.234,.164],
    [.149,.424,.188]],.073,5,.36,-.40,1.04,[[0,1,2]]);
  shoot([[-.014,.024,.015],[-.070,.089,.109],[-.087,.188,.157],
    [-.095,.337,.19]],.065,5,-.4,.28,1.08,[[0,0,3]]);
  shoot([[-.036,.065,-.019],[-.129,.147,-.123],[-.192,.269,-.208],
    [-.189,.39,-.217]],.071,5,.29,-.32,.90,[]);
  shoot([[.012,.021,-.012],[.084,.101,-.135],[.102,.18,-.205],
    [.089,.309,-.238]],.063,4,.04,.23,1.02,[]);
  stem.finish();
  spine.finish();
  flower.finish();
  return group;
}
