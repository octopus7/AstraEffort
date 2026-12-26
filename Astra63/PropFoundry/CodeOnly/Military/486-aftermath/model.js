import * as THREE from 'three';

// 깨진 창 무더기. The three layers are physically crossed in the XZ plane.
// Spear shafts are 46–51 mm across. The lowest splinters rest at Y = 0.
export const view = [.29,1.22,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='깨진 창 무더기';
  let seed=148653;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const color=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
  const mix=(p,q,k)=>p.clone().lerp(q,k);
  const tau=2*Math.PI;
  const batches=[];
  function surface(name,roughness,metalness=0){
    const m={name,roughness,metalness,pos:[],col:[],uv:[]};batches.push(m);return m;
  }
  const ash=surface('Stained ash spear shafts',.83);
  const raw=surface('Freshly splintered pale heartwood',.98);
  const steel=surface('Hammered blue-grey steel',.4,.7);
  const edge=surface('Ground and chipped cutting edges',.31,.71);
  const socket=surface('Blackened iron sockets',.53,.66);
  const brass=surface('Battered bronze ferrules and pins',.46,.6);
  const leather=surface('Russet leather binding',.8);
  const fabric=surface('Torn madder-dyed linen',.95);
  function tri(m,a,b,c,u,w=u,k=u){
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-18)return;
    const vertical=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z));
    const side=Math.abs(n.x)>Math.abs(n.z);
    for(const [p,h] of [[a,u],[b,w],[c,k]]){
      m.pos.push(p.x,p.y,p.z);m.col.push(h.r,h.g,h.b);
      m.uv.push(vertical||!side?p.x:p.z,vertical?p.z:p.y);
    }
  }
  function quad(m,a,b,c,d,u,w=u,h=u,k=u){
    tri(m,a,b,c,u,w,h);tri(m,a,c,d,u,h,k);
  }
  // A closed profile along the local axis. Vary the bluing slightly on each
  // facet; the polished lips are narrower than the forged shoulder below them.
  function turned(m,p,profile,hue,N=12,skew=0){
    let prev,previous;
    const glaze=Array.from({length:N},()=>.84+rand()*.28);
    for(const [s,r,k=1] of profile){
      const ring=[],shade=[];
      for(let j=0;j<N;j++){
        const a=j*tau/N;
        ring.push(p(s+skew*Math.cos(a),r*Math.cos(a),r*Math.sin(a)));
        shade.push(color(hue,k*glaze[j]));
      }
      if(prev)for(let j=0;j<N;j++){
        const n=(j+1)%N;
        quad(m,prev[j],prev[n],ring[n],ring[j],previous[j],previous[n],shade[n],shade[j]);
      }
      prev=ring;previous=shade;
    }
  }
  // Open fractures leave long alternating tongues on the outside, with a
  // recessed irregular end and thinner peeled splinters beyond the bevel.
  function shaft(p,L,r,hue){
    const N=16,a0=rand()*tau;
    const jag=[.002,.017,-.048,.022,.048,-.025,.016,-.081,.021,.05,.029,-.036,.027,-.011,.032,.003];
    const radius=[],ends=[],lights=[];
    for(let j=0;j<N;j++){
      radius.push(r*(.96+.072*rand()));
      ends.push(jag[j]*(.53+.44*rand()));
      lights.push(.73+.46*rand());
    }
    const rings=[];
    for(let row=0;row<7;row++){
      const cur=[],shade=[];
      for(let j=0;j<N;j++){
        const a=a0+tau*j/N+.008*Math.sin((j+1)*row);
        const d=radius[j]*[.78,.95,1,1,.986,1,.96][row];
        const s=[ends[j]+.002,ends[j],ends[j]+.022+rand()*.034,.112,L*.52,L-.08,L][row];
        cur.push(p(s,d*Math.cos(a),d*Math.sin(a)));
        shade.push(color(row<2?'#e6ad64':hue,lights[j]*(.91+rand()*.12)));
      }
      if(row>0){
        const last=rings.at(-1);
        for(let j=0;j<N;j++){
          const n=(j+1)%N;
          quad(row<=2?raw:ash,last.cur[j],last.cur[n],cur[n],cur[j],
            last.shade[j],last.shade[n],shade[n],shade[j]);
        }
      }
      rings.push({cur,shade});
    }
    const inner=p(.038,0,0),outer=p(L,0,0);
    for(let j=0;j<N;j++){
      const n=(j+1)%N;
      tri(raw,inner,rings[0].cur[n],rings[0].cur[j],color('#885021'),color('#d59d56'),color('#ffe1a1'));
      tri(raw,outer,rings.at(-1).cur[j],rings.at(-1).cur[n],color('#946335'));
      const a=a0+tau*(j+.5)/N;
      if(j===2||j===7||j===11||j===13){
        const lx=ends[j]-.015-rand()*.041;
        const tip=p(lx,r*1.21*Math.cos(a),r*1.19*Math.sin(a));
        const u=rings[2].cur[j],w=rings[2].cur[n],d=p(.044,r*.61*Math.cos(a),r*.61*Math.sin(a));
        tri(raw,u,tip,w,color('#c7893f'),color('#ffdda0'),color('#efb565'));
        tri(raw,w,tip,d,color('#be7631'),color('#f4c580'),color('#9f6734'));
        tri(raw,d,tip,u,color('#b17134'),color('#f3c180'),color('#ce8545'));
      }
      // Thin tapered streaks cross several sections of the turned shaft.
      for(let t=0;t<2;t++){
        const first=2+Math.floor(rand()*2),count=2+Math.floor(rand()*2);
        const u=.29+.44*rand(),d=.04+rand()*.17;
        const c=color(hue,lights[j]*(rand()<.3?1.4:.51));
        let last;
        for(let i=0;i<=count;i++){
          const ring=rings[first+i].cur,width=d*Math.sin(Math.PI*i/count);
          const offset=p(0,.00055*Math.cos(a),.00055*Math.sin(a)).sub(p(0,0,0));
          const cur=[mix(ring[j],ring[n],u-width).add(offset),mix(ring[j],ring[n],u+width).add(offset)];
          if(i>0)quad(ash,last[0],last[1],cur[1],cur[0],c);
          last=cur;
        }
      }
    }
  }

  // Fluted leaf, lance and chipped broadhead silhouettes share a socket
  // diameter. Both faces have a raised midrib, grind bevel and edge nicks.
  function blade(p,L,length,half,style,bluing) {
    const leaf=[[0,.24],[.105,.5],[.23,.96],[.32,1],[.43,.93],[.49,.87],[.51,.845],[.54,.82],[.65,.69],[.77,.49],[.92,.18],[1,.008]];
    const spike=[[0,.28],[.105,.51],[.19,1],[.27,.94],[.4,.81],[.47,.75],[.49,.72],[.52,.686],[.69,.49],[.81,.32],[.93,.13],[1,.008]];
    const profile=style==='leaf'?leaf:spike;
    const rows=[],damage=rand();
    for(let i=0;i<profile.length;i++){
      const [v,w]=profile[i],tip=i===profile.length-1;
      const r=half*w;
      const left=r*(i===6&&damage<.49?.77:1),right=r*(i===2?.91:i===6&&damage>.75?.84:1);
      const h=.016*(1-.82*v**1.8),b=.007*(1-v**2.8);
      const ring=[[-left,0],[-left*.76,-b],[-left*.12,-h*.66],[0,-h],[right*.12,-h*.66],
        [right*.76,-b],[right,0],[right*.76,b],[right*.12,h*.66],[0,h],[-left*.12,h*.66],[-left*.76,b]];
      if(style==='broken'&&i>=9)break;
      rows.push(ring.map(([x,y],k)=>{
        const notch=style==='broken'&&i===8?Math.sin(k*2.18)*.012+.43*x:0;
        return p(L+.042+v*length+notch,x,y*(tip?.035:1));
      }));
    }
    const palette=['#c1cdd4',bluing,'#73828d','#4d6171','#435565','#bacad3',
      '#d1d7d5',bluing,'#83949e','#556573','#495e6d','#bacbd1'];
    for(let i=1;i<rows.length;i++){
      const u=rows[i-1],w=rows[i];
      for(let j=0;j<12;j++){
        const n=(j+1)%12,hue=palette[j];
        const shiny=j===0||j===5||j===6||j===11;
        const k=i===1?.62:.93+rand()*.14;
        quad(shiny?edge:steel,u[j],u[n],w[n],w[j],color(hue,k),color(hue,k*.83),
          color(hue,k*1.08),color(hue,k*1.12));
        if((j===7||j===10||j===1||j===4)&&i>1&&i<9&&rand()<.34){
          const normal=u[n].clone().sub(u[j]).cross(w[j].clone().sub(u[j])).normalize().multiplyScalar(.00024);
          const at=(a,b)=>mix(mix(u[j],u[n],a),mix(w[j],w[n],a),b).add(normal);
          const start=.1+.21*rand(),finish=.61+.32*rand(),v=.12+rand()*.36;
          tri(edge,at(start,v),at(finish,v+.16),at(start+.06,v+.14),color('#aeb7b6',.77));
        }
      }
    }
    for(const i of [0,rows.length-1]){
      const row=rows[i],hub=mix(row[3],row[9],.5);
      for(let k=0;k<12;k++){
        const j=(k+1)%12;
        tri(steel,hub,row[i?k:j],row[i?j:k],color('#889697',.75+rand()*.39));
      }
    }
  }
  function piece(a,b,r,roll,hue,style,length=0,half=0,red=false){
    const start=V(...a),dir=V(...b).sub(start),L=dir.length();
    dir.normalize();
    const right=V(0,1,0).cross(dir).normalize().applyAxisAngle(dir,roll);
    const up=dir.clone().cross(right).normalize();
    const p=(s,x=0,y=0)=>start.clone().addScaledVector(dir,s).addScaledVector(right,x).addScaledVector(up,y);
    shaft(p,L,r,hue);
    const bronze=pick(['#b28444','#bc8440','#956432']);
    function collar(m,d,w,radius,tint,skew=0){
      turned(m,p,[[d,.87*radius,.63],[d,radius*.94,.89],[d+.002,radius,1.23],
        [d+w-.002,radius,.96],[d+w,radius*.94],[d+w,radius*.8,.59]],tint,12,skew);
    }
    if(style==='butt'){
      turned(socket,p,[[L-.068,r*.94],[L-.066,r*1.12],[L-.053,r*1.18],
        [L,r*1.15],[L+.063,.011],[L+.071,.003],[L+.073,0]],'#424143');
      collar(brass,L-.057,.014,r*1.23,bronze);
      for(let i=0;i<9;i++)collar(leather,L-.31+i*.021,.0215,r*1.095,
        i%3===1?'#512b1e':'#6c3826',.006);
      return;
    }
    if(L>.765){
      for(let j=0;j<8;j++)collar(leather,.142+j*.017,.0175,r*1.076,j%2===1?'#6d3f28':'#553120',.005);
      for(const d of [.134,.28])collar(brass,d,.008,r*1.1,bronze);
    }
    const tieColor=red?'#781f1c':pick(['#462d25','#693b26','#553126']);
    const turns=red?7:5;
    for(let j=0;j<turns;j++){
      collar(red?fabric:leather,L-.077-.018*j,.0186,r*(1.13+.044*rand()),
        j%3===0&&red?'#ae3730':tieColor,.0065);
    }
    collar(brass,L-.071-.018*turns,.009,r*1.19,bronze);
    turned(socket,p,[[L-.065,r*.92,.41],[L-.06,r*1.27,.89],[L-.052,r*1.31,1.18],
      [L+.002,r*1.14,1.05],[L+.049,.018],[L+.073,.013,.66],[L+.081,.009],[L+.081,0]],
      '#47515a');
    collar(brass,L-.055,.014,r*1.357,bronze);
    collar(brass,L+.003,.008,r*1.19,bronze);
    for(const s of [-1,1]){
      const rivet=(d,x,y)=>p(L-.016+x,y,s*d);
      turned(brass,rivet,[[r*.97,.006],[r*1.26,.0065],[r*1.33,.004],[r*1.36,0]],bronze,8);
    }
    blade(p,L,length,half,style,pick(['#778a92','#617784','#526474','#79868b']));
    return p(L-.123,0,r*1.13);
  }

  // Lowest layer. Broken tips lie among longer shafts and one iron butt.
  piece([-.419,.028,-.205],[.224,.033,-.37],.024,.24,'#7e4226','leaf',.26,.068);
  piece([.508,.026,-.04],[-.345,.031,-.088],.024,-.3,'#9d5d2a','broken',.33,.076);
  piece([-.436,.026,.01],[.464,.03,.1],.023,.17,'#7b4629','butt');
  piece([.215,.028,.194],[-.25,.033,.266],.024,-.32,'#98522c','spike',.304,.063);
  // The crossing shafts sit on the lower tier at two or more points.
  const flag2=piece([.13,.079,.344],[-.104,.083,-.222],.024,-.48,'#854222','spike',.293,.062,true);
  piece([-.097,.08,-.345],[.31,.085,.119],.025,.4,'#99542c','leaf',.278,.073);
  piece([-.395,.08,-.287],[-.291,.086,.121],.023,.24,'#60311d','butt');
  piece([-.38,.128,.002],[-.002,.136,-.294],.021,.29,'#744229','butt');
  const flag=piece([-.422,.132,.329],[.239,.133,-.071],.025,-.21,'#a35725','leaf',.347,.084,true);

  // Torn strips drape over the next tier of wood and break into forked ends.
  function ribbon(path,width,tone){
    path=new THREE.CatmullRomCurve3(path).getPoints(23);
    const count=path.length,rows=[];
    const ends=[.024,-.011,.022,-.006,.037,-.008,.012];
    for(let i=0;i<count;i++){
      const direction=path[Math.min(i+1,count-1)].clone().sub(path[Math.max(i-1,0)]);
      const side=V(0,1,0).cross(direction).normalize();
      const f=i/(count-1),w=width*(.62+.39*Math.sin(f*2.3)+.045*rand());
      const ring=[];
      for(let k=0;k<7;k++){
        const v=(k-3)/3;
        const p=path[i].clone().addScaledVector(side,v*w);
        p.y+=.002*Math.sin(2.7*k+.26*i)+.012*v*Math.sin(f*5.9);
        if(i===count-1)p.addScaledVector(direction.clone().normalize(),ends[k]);
        ring.push(p);
      }
      if(i>0){
        const back=rows[i-1];
        for(let k=0;k<6;k++){
          const tint=k===0||k===5?'#681b18':tone;
          const a=color(tint,.88+.13*rand()),b=color(tint,.85+.18*rand());
          quad(fabric,back[k],ring[k],ring[k+1],back[k+1],a,b,a,b);
          quad(fabric,back[k+1],ring[k+1],ring[k],back[k],b,a,b,a);
        }
      }
      rows.push(ring);
    }
  }
  ribbon([flag,V(.172,.15,.028),V(.235,.126,.074),V(.261,.122,.113),V(.254,.095,.166),
    V(.214,.069,.206),V(.201,.025,.289),V(.243,.009,.357),V(.312,.01,.409)],.041,'#992220');
  ribbon([flag2,V(-.119,.118,-.118),V(-.198,.168,-.118),V(-.288,.128,-.135),
    V(-.374,.113,-.171),V(-.449,.065,-.174),V(-.515,.01,-.212)],.026,'#8a251e');

  // Scattered wedges of the same split timber, with a dark bark side.
  function sliver(x,z,angle,size){
    const axis=V(Math.cos(angle),0,Math.sin(angle)),side=V(-axis.z,0,axis.x);
    const at=(t,u,h)=>V(x,h*size,z).addScaledVector(axis,size*t).addScaledVector(side,u*size);
    const a=at(-.42,-.065,0),b=at(.62,0,0),c=at(-.33,.09,0),d=at(-.2,.01,.12);
    tri(raw,a,b,c,color('#9e612f'));
    tri(raw,a,c,d,color('#bd7a3b'),color('#e8b26a'),color('#f1c47a'));
    tri(raw,b,a,d,color('#cc914d'),color('#d6a461'),color('#ebb264'));
    tri(ash,c,b,d,color('#754328'),color('#a26b37'),color('#8c5226'));
  }
  for(const item of [[-.518,.355,-.8,.101],[-.475,.411,-1.12,.076],[-.396,.431,-.6,.121],
    [.021,.349,.38,.083],[.131,.413,1.1,.097],[.176,.472,-1.3,.04],[.55,-.043,.58,.096],
    [.603,-.086,-.33,.073],[-.462,-.266,.5,.1],[-.519,.074,1.2,.084]])sliver(...item);

  const bounds=new THREE.Box3();
  for(const m of batches)for(let i=0;i<m.pos.length;i+=3)bounds.expandByPoint(V().fromArray(m.pos,i));
  const center=bounds.getCenter(V());
  for(const m of batches){
    const geo=new THREE.BufferGeometry();
    for(const [k,v,n] of [['position',m.pos,3],['color',m.col,3],['uv',m.uv,2]])geo.setAttribute(k,new THREE.Float32BufferAttribute(v,n));
    geo.translate(-center.x,-bounds.min.y,-center.z);
    geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:m.name,roughness:m.roughness,metalness:m.metalness,vertexColors:true});
    const mesh=new THREE.Mesh(geo,material);mesh.name=m.name;group.add(mesh);
  }
  return group;
}
