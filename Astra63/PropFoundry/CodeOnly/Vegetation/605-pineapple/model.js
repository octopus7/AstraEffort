import * as THREE from 'three';

// 파인애플 군락. Three bearing rosettes and a smaller sucker at the front.
// Ground centred, Y up. Coordinates and growth dimensions are in metres.
export const view=[.24,.415,1];
const TAU=2*Math.PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const clamp=t=>Math.max(0,Math.min(1,t));

function surface(name,roughness){
  const pos=[],colors=[],uv=[],weights=[],faces=[];
  function vertex(p,c,u,v,w){
    pos.push(p.x,p.y,p.z);
    colors.push(c.r,c.g,c.b);
    uv.push(u,v);
    weights.push(clamp(w));
    return weights.length-1;
  }
  function tri(i,j,k){faces.push(i,j,k)}
  function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
  function mesh(){
    const g=new THREE.BufferGeometry();
    for(const [field,data,width] of [['position',pos,3],['color',colors,3],['uv',uv,2],['windWeight',weights,1]])
      g.setAttribute(field,new THREE.Float32BufferAttribute(data,width));
    g.setIndex(faces);g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
    const o=new THREE.Mesh(g,m);o.name=name;
    return o;
  }
  function bend(index,o,h,pitch,roll) {
    const p=V();
    for(let j=index;j<pos.length;j+=3){
      p.fromArray(pos,j).sub(o);
      const t=smooth(clamp(p.y/(h*.74)));
      p.applyAxisAngle(V(0,0,1),roll*t).applyAxisAngle(V(1,0,0),pitch*t);
      p.add(o).toArray(pos,j);
    }
  }
  return {vertex,tri,quad,mesh,bend,index:()=>pos.length};
}
export function createProp(){
  let seed=605831;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const signed=()=>rand()*2-1;
  const leaves=surface('Waxed pineapple blades and sheathing bracts',.73);
  const fruit=surface('Honey gold and green syncarps with spiralling eyes',.65);
  const up=V(0,1,0);
  // A shallow longitudinal channel, glaucous edge bands, and a slowly
  // twisting tip distinguish the bromeliad leaves from flat grass blades.
  function blade(origin,a,startY,r0,reach,rise,bow,width,base,middle,tip,attach,kind){
    const radial=V(Math.cos(a),0,Math.sin(a)),across=V(-radial.z,0,radial.x);
    const turn=signed()*.55,curve=signed()*width*.95,shimmer=.88+rand()*.22;
    const long=kind===0, serrate=long&&rand()<.42;
    const edges=long?[-1,-.76,0,.76,1]:[-1,0,1];
    const rows=long?7:5;
    const rootColor=C(base),midColor=C(middle).multiplyScalar(shimmer),tipColor=C(tip);
    const strip=[],sides=[];
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      const skirt=kind===2;
      const r=r0+(reach-r0)*(skirt?t*(1.62-.62*t):t*(.5+.5*t));
      const y=skirt?mix(startY,rise,Math.pow(t,2.42)):startY+(rise-startY)*t+bow*4*t*(1-t);
      const p=origin.clone().addScaledVector(radial,r).addScaledVector(across,curve*t*t);
      p.y+=y;
      const dr=(reach-r0)*(skirt?1.62-1.24*t:.5+t);
      const dy=skirt?(rise-startY)*2.42*Math.pow(t,1.42):rise-startY+bow*(4-8*t);
      const normal=up.clone().multiplyScalar(dr).addScaledVector(radial,-dy).normalize();
      const twist=turn*t*t;
      const w=width*(.73+.34*Math.sin(Math.PI*t))*(1-.989*Math.pow(t,3.21))*.5;
      const shade=t<.56?rootColor.clone().lerp(midColor,smooth(t/.56)):
        midColor.clone().lerp(tipColor,smooth((t-.56)/.44));
      const weight=mix(attach,kind===2?.54:1,t*t*(1.42-.42*t));
      const row=[],margin=[];
      for(let i=0;i<edges.length;i++){
        const s=edges[i];
        const pt=p.clone().addScaledVector(across,s*w*Math.cos(twist))
           .addScaledVector(normal,w*(.42*Math.abs(s)+s*Math.sin(twist)+.05*Math.sin(j*1.67)*s*s));
        const c=shade.clone().multiplyScalar((s===0?.74:1+s*.095)*(.97+.055*t));
        if(Math.abs(s)===1)c.lerp(C(kind===2?'#f7a143':'#b7d474'),.09+.13*t);
        const k=leaves.vertex(pt,c,(s+1)/2,t,weight);
        row.push(k);
        if(i===0||i===edges.length-1)margin.push({pt,k,c,w:weight});
        if(i&&j)leaves.quad(strip[j-1][i-1],strip[j-1][i],k,row[i-1]);
      }
      strip.push(row);sides.push(margin);
    }
    if(serrate){
      for(let k=0;k<2;k++)for(let j=2;j<rows-1;j++){
        const a=sides[j][k],b=sides[j+1][k];
        const q=a.pt.clone().lerp(b.pt,.22).addScaledVector(across,(k?1:-1)*width*.086);
        const h=leaves.vertex(q,a.c.clone().lerp(C('#f7bf57'),.33),k,(j+.22)/rows,a.w);
        const b0=leaves.vertex(a.pt.clone().lerp(b.pt,.14),b.c,k,(j+.14)/rows,mix(a.w,b.w,.14));
        if(k)leaves.tri(a.k,h,b0);else leaves.tri(a.k,b0,h);
      }
    }
  }
  function rosette(o,scale,n,height,phase){
    for(let j=0;j<n;j++){
      const t=j/(n-1),a=phase+j*2.39996+signed()*.082;
      const reach=scale*(.624-.445*t*t)*(.87+rand()*.24);
      const rise=(height*(.134+1.1*t)+signed()*.06*scale);
      const bow=scale*(.189-.156*t)*(.87+.3*rand());
      const width=(.104+.023*Math.sin(t*3.14))*(.85+rand()*.27)*scale;
      const weathered=j<4&&rand()<.67;
      const mid=C('#226663').lerp(C('#6ca345'),t*.93);
      mid.lerp(C('#1c8071'),rand()*.31);
      const tip=weathered?'#c6833b':C('#78a853').lerp(C('#c1d84b'),rand()*.7);
      blade(o,a,scale*(.006+.043*t),scale*(.027-.019*t),reach,rise,bow,width,
        weathered?'#73362a':'#203e31',mid,tip,0,0);
    }
  }
  function column(layer,o,profile,colors,weights,n){
    let prior;
    for(let j=0;j<profile.length;j++){
      const [r,h]=profile[j],row=[];
      for(let i=0;i<=n;i++){
        const a=TAU*i/n;
        const p=o.clone().add(V(r*Math.sin(a),h,r*Math.cos(a)));
        const c=C(colors[j]).multiplyScalar(.89+.14*Math.cos(a*3));
        row.push(layer.vertex(p,c,i/n,j/(profile.length-1),weights[j]));
        if(i&&j)layer.quad(prior[i-1],prior[i],row[i],row[i-1]);
      }
      if(j===0||j===profile.length-1){
        const center=layer.vertex(o.clone().add(V(0,h,0)),C(colors[j]),.5,.5,weights[j]);
        for(let i=0;i<n;i++){
          if(j===0)layer.tri(center,row[i+1],row[i]);
          else layer.tri(center,row[i],row[i+1]);
        }
      }
      prior=row;
    }
  }
  function pineapple(o,h,r,length,age,pitch,roll){
    const start=[leaves.index(),fruit.index()];
    const anchor=.24+.08*h;
    column(leaves,o,[[.027,0],[.033,.04],[.024,h*.74],[.043,h+.035]],
        ['#5b3225','#795038','#578032','#b89a38'],[0,.008,.14,anchor],12);
    const base=o.clone().add(V(0,h,0));
    const rows=age===2?9:8,count=9;
    const phase=rand()*TAU;
    function outer(t){
      return r*(.36+.64*Math.pow(Math.max(0,4*t*(1-t)),.28))*(1.085-.155*t);
    }
    // The little fruits fuse into a barrel. Two staggered helical families
    // of hexagonal boundaries share corners at each row transition.
    const corners=[[0,-2/3],[.5,-1/3],[.5,1/3],[0,2/3],[-.5,1/3],[-.5,-1/3]];
    const shades=[
      ['#d86a26','#bab335','#588e37'],
      ['#ed7722','#efa526','#9db229'],
      ['#c45213','#ee981d','#e3c331']
    ][age];
    const skin=t=>t<.52?C(shades[0]).lerp(C(shades[1]),clamp(t/.52)):C(shades[1]).lerp(C(shades[2]),clamp((t-.52)/.48));
    const jacket=[],col=[],weights=[];
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      jacket.push([outer(t)*.875,t*length]);
      col.push(skin(t).multiplyScalar(.35));weights.push(anchor);
    }
    column(fruit,base,jacket,col,weights,15);
    for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
      const t=(j+.5)/rows,seedColor=skin(t).multiplyScalar(.85+.28*rand());
      const pith=seedColor.clone().lerp(C('#ffe276'),.24+rand()*.125);
      const shadow=seedColor.clone().multiplyScalar(.35).lerp(C('#76320f'),.23);
      const depth=r*(.071+.025*rand());
      function eye(u,v,z,c){
        const a=TAU*(i+u+j*.5+.132*(j+v))/count+phase;
        const f=(j+.5+v)/rows;
        const radius=outer(f)+z*depth;
        const p=base.clone().add(V(radius*Math.sin(a),length*f,radius*Math.cos(a)));
        return fruit.vertex(p,c,.5+u,(v+2/3)*.75,anchor);
      }
      const boundary=[],ridge=[];
      for(let k=0;k<6;k++){
        const [x,y]=corners[k];
        boundary.push(eye(x,y,0,shadow));
        const c=seedColor.clone().lerp(pith,.48+.43*y);
        ridge.push(eye(.77*x,.72*y,.64+.29*y,c));
      }
      const core=eye(0,.04,1.02,seedColor.clone().multiplyScalar(.65));
      for(let k=0;k<6;k++){
        const m=(k+1)%6;
        fruit.quad(boundary[k],boundary[m],ridge[m],ridge[k]);
        fruit.tri(ridge[k],ridge[m],core);
      }
      const bract=age===0?C('#b14427'):C('#b35d17');
      const left=eye(-.19,.025,.94,bract),right=eye(.19,.025,.94,bract);
      const low=eye(0,-.186,1.07,shadow),spur=eye(.05,.284,1.35,pith);
      fruit.tri(left,low,right);fruit.tri(left,right,spur);
    }
    // Short rosy bracts taper into the stem. A fresh rosette crowns each fruit.
    for(let j=0;j<9;j++){
      blade(base,phase+j*TAU/9,-.056,r*.17,r*(1.12+rand()*.19),r*(.18+rand()*.33),.0,r*.68,
        '#72412b',age===0?'#be4030':'#948532',age===0?'#f7954f':'#d5b945',anchor,2);
    }
    for(let j=0;j<6;j++){
      blade(base,phase+j*TAU/6,-.139,.018,r*(1.34+rand()*.49),r*(.38+rand()*.75),0,r*.56,
        '#4a672b','#457739','#a8bf47',anchor*.67,2);
    }
    const top=base.clone().add(V(0,length-.022,0));
    for(let j=0;j<17;j++){
      const t=j/16,scale=r*(.89+rand()*.19);
      blade(top,phase+j*2.4,.013*t,r*(.33-.27*t),scale*(1.29-1.05*t),
        scale*(.41+1.75*t),scale*(.27-.19*t),r*(.52-.23*t),
        '#38552e',C('#08705c').lerp(C('#81b336'),t),t>.5?'#c5dc54':'#75c34a',anchor,1);
    }
    leaves.bend(start[0],o,h,pitch,roll);
    fruit.bend(start[1],o,h,pitch,roll);
  }
  const plants=[
    [V(.022,0,-.22),1.07,28,.703,.134,.353,2,.033,-.055],
    [V(-.423,0,.078),.89,25,.53,.119,.313,1,.051,.104],
    [V(.427,0,.099),.85,23,.461,.109,.269,0,.093,-.087]
  ];
  for(const [o,scale,n,h,r,len,age,pitch,roll] of plants){
    rosette(o,scale,n,h,rand()*TAU+age*1.51);
    pineapple(o,h,r,len,age,pitch,roll);
  }
  const sucker=V(-.04,0,.343);
  column(leaves,sucker,[[.015,0],[.012,.046],[.01,.13]],['#6b3728','#50602e','#567625'],[0,.02,.07],9);
  rosette(sucker,.54,14,.344,.1);
  for(const [o,scale] of plants){
    for(let j=0;j<6;j++){
      blade(o,j*TAU/6+.15+rand()*.38,.006,.025*scale,
        scale*(.322+rand()*.173),scale*(.026+rand()*.041),scale*(.092+rand()*.037),
        scale*.10,'#553c26',j%3===0?'#797144':'#28694e',j%3===0?'#b0743f':'#899c47',0,0);
    }
  }
  const group=new THREE.Group();group.name='파인애플 군락';
  group.add(leaves.mesh(),fruit.mesh());
  return group;
}
