import * as THREE from 'three';

// 나무 묘표 • an improvised grave cross, 1.18 m from the foot of the stake.
// +Z is the side with the nail heads. The faded strip is tied around the right arm.
export const view=[.395,.23,1];
export function createProp(){
  const root=new THREE.Group(); root.name='나무 묘표';
  const p=(x,y,z=0)=>new THREE.Vector3(x,y,z),col=c=>new THREE.Color(c);
  const stain=(c,l)=>c.clone().multiplyScalar(l);
  const X=p(1,0),Y=p(0,1),Z=p(0,0,1);
  const timber=[],grain=[],pegs=[],cloth=[];
  let seed=92643;
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const rand=(a,b)=>a+(b-a)*r();
  function tri(buf,a,b,c,A,B=A,C=A,rev=false) {
    buf.push(a,A);
    if(rev)buf.push(c,C,b,B);else buf.push(b,B,c,C);
  }
  function quad(buf,a,b,c,d,A,B=A,C=A,D=A,rev=false) {
    tri(buf,a,b,c,A,B,C,rev);tri(buf,c,d,a,C,D,A,rev);
  }
  const elev=.816,angle=-.045;
  const barX=p(Math.cos(angle),Math.sin(angle)),barY=p(-Math.sin(angle),Math.cos(angle));
  function toBar(x,y,z){return p(0,elev,.077).addScaledVector(barX,x).addScaledVector(barY,y).addScaledVector(Z,z)}
  const post=[
    [-.59,-.084],[-.509,-.085],[-.32,-.082],[-.186,-.084],[-.159,-.075],[-.111,-.079],[-.09,-.084],
    [.14,-.085],[.30,-.081],[.414,-.088],[.511,-.083],[.553,-.081],[.577,-.057],
    [.574,-.038],[.58,-.021],[.559,-.013],[.462,-.008],[.565,-.003],
    [.589,.041],[.576,.077],[.555,.084],[.451,.088],[.389,.081],[.36,.084],[.31,.087],[.037,.084],
    [-.023,.082],[-.05,.073],[-.084,.081],[-.214,.083],[-.389,.089],[-.512,.086],[-.59,.083]
  ];
  const arm=[
    [-.402,-.072],[-.332,-.074],[-.285,-.068],[-.233,-.071],[-.109,-.073],
    [.081,-.071],[.271,-.075],[.345,-.072],[.389,-.055],[.388,-.049],[.422,-.042],
    [.419,-.009],[.397,.009],[.34,.014],[.409,.02],[.423,.048],[.404,.064],
    [.331,.072],[.261,.073],[.112,.074],[-.052,.071],[-.177,.073],[-.198,.065],[-.246,.07],
    [-.358,.077],[-.409,.071],[-.42,.061],[-.426,.032],[-.396,.012],[-.301,-.004],[-.418,-.001],
    [-.428,-.045]
  ];
  function board(stake){
    const list=(stake?post:arm).map(([x,y])=>p(x,y));
    const local=stake?((x,y,z)=>p(-y,.59+x,z)):toBar;
    const n=list.length,depth=stake?.042:.036;
    const base=col(stake?0x99603b:0xaf7043);
    const bark=col(0x534835);
    const tone=(x,y)=>{
      const k=.935+.081*Math.sin(y*42+.82)+.054*Math.cos(y*95+1.5*x)+.035*Math.sin(x*9.4);
      const c=stain(base,k);
      if(stake) {
        c.lerp(bark,THREE.MathUtils.smoothstep(-x,.275,.615));
        c.multiplyScalar(.96+.17*x);
        c.multiplyScalar(1-.18*Math.exp(-Math.pow((x-.208)/.119,2)));
      }
      return c;
    };
    const layer=[[],[],[],[],[],[]];
    for(let i=0;i<n;i++){
      const b=list[i],a=list[(i+n-1)%n],c=list[(i+1)%n];
      const u=b.clone().sub(a).normalize(),v=c.clone().sub(b).normalize();
      const amt=rand(.0065,.0101);
      const offset=p(-u.y-v.y,u.x+v.x).multiplyScalar(amt/Math.max(.1,1+u.dot(v)));
      offset.clampLength(0,Math.min(.015,b.distanceTo(a)*.39,b.distanceTo(c)*.39));
      if(stake && b.x<-.58)offset.x=.005;
      for(let j=0;j<6;j++){
        const pos=b.clone().addScaledVector(offset,[1,.32,0,0,.27,1][j]);
        const h=[-depth,-depth+.003,-depth+.009,depth-.01,depth-.003,depth][j];
        const paint=tone(pos.x,pos.y).multiplyScalar(rand(.96,1.05));
        layer[j].push([local(pos.x,pos.y,h),paint,pos]);
      }
    }
    for(let k=0;k<5;k++)for(let i=0;i<n;i++){
      const b=(i+1)%n;
      const [A,a]=layer[k][i],[B,u]=layer[k][b],[Q,q]=layer[k+1][b],[D,w]=layer[k+1][i];
      const side=k===2;
      const cut=Math.abs(list[i].y-list[b].y)>.61*list[i].distanceTo(list[b]);
      const value=side?(cut?rand(.71,1.02):rand(.73,.89)):rand(1.13,1.32);
      quad(timber,A,B,Q,D,stain(a,value),stain(u,value),stain(q,value),stain(w,value));
      if(side && list[i].distanceTo(list[b])>.045){
        // The chisel marks run lengthwise down both visible edges.
        for(let j=0;j<3;j++){
          const uv=(s,t)=>{
            const off=B.clone().sub(A).cross(Z).normalize().multiplyScalar(.00028);
            return A.clone().lerp(B,s).lerp(D.clone().lerp(Q,s),t).add(off);
          };
          const s=rand(.08,.41), t=rand(.15,.8),l=rand(.31,.535);
          tri(grain,uv(s,t),uv(s+l,t-.008),uv(s+l*.47,t+.027),stain(a,.67),stain(u,.58),stain(a,.38));
        }
      }
    }
    const tris=THREE.ShapeUtils.triangulateShape(layer[0].map(([a,b,c])=>new THREE.Vector2(c.x,c.y)),[]);
    for(const j of [0,5]){
      for(const [a,b,c] of tris) {
        const [[A,U],[B,V],[Q,W]]=[a,b,c].map(i=>layer[j][i]);
        tri(timber,A,B,Q,U,V,W,j===0);
      }
    }
    for(const side of [-1,1]){
      const plane=(x,y,d=.00035)=>local(x,y,side*(depth+d));
      // Elliptical knots push neighbouring fibres aside. Adjacent layers taper
      // to narrow streaks of latewood, like a hand-painted split board.
      const knots=stake?[[.377,-.034,.034,.012],[-.196,.014,.053,.016],[-.416,-.033,.029,.011]]:
         [[-.206,.017,.042,.015],[.303,-.028,.029,.008]];
      const bent=(x,y)=>{
        let yy=y+.0024*Math.sin(x*19+y*64)+.0017*Math.sin(x*28+2.2);
        for(const [cx,cy,dx,dy] of knots){
          const q=Math.exp(-Math.pow((x-cx)/(dx*1.65),2));
          const h=(y-cy)/dy;
          yy+=(h<0?-1:1)*dy*1.41*q*Math.exp(-Math.abs(h)*.48);
        }
        return yy;
      };
      const limit=stake?.061:.052;
      for(let i=0;i<46;i++){
        const y=((i+r())/46*2-1)*limit;
        const l=stake?rand(-.564,.356):rand(-.359,.251);
        const start=(!stake && l<-.29 && Math.abs(y)<.016)?-.282:l;
        let end=Math.min(stake?.528:.366,start+rand(.104,.494));
        if(stake && Math.abs(y+.008)<.013)end=Math.min(end,.45);
        if(!stake && Math.abs(y-.014)<.014)end=Math.min(end,.334);
        const w=rand(.00033,.00197)*(i%7===0?1.76:1);
        const light=r()>.66, value=light?rand(1.16,1.52):rand(.48,.84);
        const count=8;
        let prev;
        for(let j=0;j<=count;j++){
          const t=j/count,X=THREE.MathUtils.lerp(start,end,t),Y=bent(X,y);
          const width=w*(.038+Math.sin(t*Math.PI)*rand(.63,1.24));
          const a=plane(X,Y-width,.0002+i*.000002),b=plane(X,Y+width,.0002+i*.000002);
          const c=stain(tone(X,Y),value);
          if(prev)quad(grain,prev.a,a,b,prev.b,prev.c,c,c,prev.c,side<0);
          prev={a,b,c};
        }
      }
      for(const [cx,cy,xr,yr] of knots){
        let old;
        const ring=(k,i)=>{
          const t=i*Math.PI/9, bend=1+.073*Math.sin(t*3)+.044*Math.cos(t*7);
          const x=cx+xr*k*Math.cos(t)*bend, y=cy+yr*k*Math.sin(t)*bend+(x-cx)*.074;
          return plane(x,y,.00049);
        };
        for(const [k,hue] of [[1.31,.79],[1.196,1.12],[.94,.53],[.74,1.26],[.46,.43],[.014,.33]]){
          if(old)for(let i=0;i<18;i++){
            const c=stain(tone(cx,cy),hue*(1+.075*Math.sin(i*.6)));
            quad(grain,ring(k,i),ring(old,i),ring(old,i+1),ring(k,i+1),c,c,c,c,side<0);
          }
          old=k;
        }
      }
      // Fine checks run from the broken ends toward the heart of the board.
      const checks=stake?[[.538,.039,-.125],[.502,-.009,-.098],[-.58,.027,.183],[-.58,-.049,.079],[.289,.039,.08]]:
        [[-.317,-.008,.124],[-.39,.038,.058],[.356,-.036,-.098],[.33,.015,-.046],[.026,-.025,.119]];
      for(const [x,y,length] of checks){
        const tip=plane(x+length,y+.002,.00065), a=plane(x,y,.00065),b=plane(x+.58*length,y-.003,.00065);
        const f=plane(x,y-.004,.00065),g=plane(x+.56*length,y-.006,.00065);
        const c=stain(tone(x,y),.33);
        quad(grain,f,g,b,a,c,c,c,c,length*side<0);tri(grain,g,tip,b,c,c,c,length*side<0);
      }
    }
  }
  board(true);board(false);
  // Two individually upset, rust-darkened square nails.
  const rust=col(0x683922),black=col(0x342f32),steel=col(0x676464);
  function nail(x,y,rot) {
    const shape=[[-.65,-1],[.71,-1],[1,-.67],[.98,.82],[.70,.97],[-.65,.98],[-1,.61],[-1,-.62]];
    const head=(d,z)=>shape.map(([u,v])=>toBar(x+d*(u*Math.cos(rot)-v*Math.sin(rot)),y+d*(v*Math.cos(rot)+u*Math.sin(rot)),z));
    for(const s of [-1,1]){
      const layers=s>0?[[.027,.0364,rust],[.022,.037,black],[.021,.046,steel],[.0166,.052,black]]:
        [[.017,-.119,rust],[.01,-.12,black],[.005,-.13,steel]];
      let previous;
      for(const [d,z,c] of layers) {
        const points=head(d,z);
        if(previous)for(let i=0;i<8;i++){
          const j=(i+1)%8,col=stain(c,rand(.7,1.32));
          quad(pegs,previous[i],previous[j],points[j],points[i],col,col,col,col,s<0);
        }
        previous=points;
      }
      const top=toBar(x,y,s>0?.053:-.131);
      for(let i=0;i<8;i++)tri(pegs,previous[i],previous[(i+1)%8],top,stain(black,rand(.89,1.34)),steel,black,s<0);
    }
  }
  nail(-.038,.021,.48);nail(.032,-.021,-.11);

  // A narrow strip of faded field cloth, wrapped twice and knotted by hand.
  const teal=col(0x28827f),flax=col(0xe4c18a);
  const loop=[[-.066,-.04],[-.076,-.034],[-.079,-.021],[-.08,.022],[-.075,.037],[-.066,.044],
               [-.015,.045],[.044,.043],[.068,.041],[.079,.034],[.082,.018],[.081,-.02],
               [.075,-.037],[.066,-.043],[-.012,-.044],[-.066,-.04]];
  function ribbon(rows,paint){
    for(let i=1;i<rows.length;i++)for(let j=1;j<rows[0].length;j++){
      const a=rows[i-1][j-1],b=rows[i-1][j],c=rows[i][j],d=rows[i][j-1];
      const k=paint(j);
      quad(cloth,a[0],b[0],c[0],d[0],stain(k,a[1]),stain(k,b[1]),stain(k,c[1]),stain(k,d[1]));
    }
  }
  const selvedge=j=>j===2||j===9?flax:teal;
  for(let layer=0;layer<2;layer++){
    const bands=[];
    for(const [y,z] of loop){
      const q=[];
      for(let j=0;j<=10;j++){
        const u=j*.1;
        const x=.105+layer*.048+.064*u+y*(layer===0?.25:-.165);
        const puff=.003*Math.sin(8.6*u+.4)+.0031*layer;
        q.push([toBar(x,y*(1+puff/.079),z*(1+puff/.043)),.83+.18*Math.cos(u*9+y*17)]);
      }
      bands.push(q);
    }
    ribbon(bands,j=>j===2?flax:teal);
  }
  function tail(data,width,short){
    const curve=new THREE.CatmullRomCurve3(data.map(a=>p(...a)));
    const rows=[];
    for(let i=0;i<=18;i++){
      const t=i/18,row=[];
      for(let j=0;j<=10;j++){
        const u=j/10;
        const split=short?.023*(.83-u):.025*(1-Math.abs(2*u-1));
        const T=t-split*Math.pow(t,7)/.24;
        const o=curve.getPoint(T),k=width*(u-.5)*(.51+.58*Math.sin(t*2));
        const twist=.27+.51*Math.sin(t*5.7+(short?1.45:0));
        const off=.0045*Math.sin(u*9+t*3.42);
        const a=toBar(o.x+k*Math.cos(twist),o.y+(.004*r()-.002)*Math.pow(t,8),o.z+off+k*Math.sin(twist));
        row.push([a,.96+.21*Math.sin(8*u+t*5)+.065*Math.sin(t*8)]);
      }
      rows.push(row);
    }
    ribbon(rows,selvedge);
  }
  tail([[.157,-.015,.075],[.196,-.079,.065],[.204,-.15,.042],[.231,-.211,.037],[.229,-.275,.058],[.27,-.328,.065]],.07,false);
  tail([[.147,-.025,.078],[.143,-.094,.083],[.124,-.168,.07],[.132,-.232,.024]],.051,true);
  const knot=[];
  for(let i=0;i<=12;i++){
    const a=i*Math.PI/6, row=[];
    for(let j=0;j<=8;j++){
      const t=j/8,b=.012+.026*Math.pow(Math.sin(Math.PI*t),.57);
      row.push([toBar(.146+.023*(t-.5)+b*Math.cos(a),-.044+.072*t,.065+b*Math.sin(a)),.81+.21*Math.cos(a*2+t*4)+.09*Math.cos(t*14)]);
    }
    knot.push(row);
  }
  ribbon(knot,j=>j===3?flax:teal);
  for(let i=0;i<12;i++){
    for(let j of [0,8]){
      const o=toBar(j===0?.1345:.1575,j===0?-.045:.029,.065);
      tri(cloth,knot[i][j][0],knot[i+1][j][0],o,stain(teal,.64),teal,stain(teal,.62));
    }
  }
  for(const [buf,name,metal,rough] of [
    [timber,'Adzed cedar with an earth-stained foot',0,.84],[grain,'Cedar heartwood and checks',0,.9],
    [pegs,'Rust-black hammered nails',.6,.54],[cloth,'Faded teal linen with flax selvedges',0,.92]
  ]){
    const geo=new THREE.BufferGeometry(),pos=[],clr=[],uv=[];
    for(let i=0;i<buf.length;i+=2){
      const v=buf[i],c=buf[i+1];
      pos.push(v.x,v.y,v.z);clr.push(c.r,c.g,c.b);uv.push(v.x+.37*v.z,v.y+.63*v.z);
    }
    for(const [name,data,n] of [['position',pos,3],['color',clr,3],['uv',uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal,side:buf===cloth?THREE.DoubleSide:THREE.FrontSide});
    mat.name=name;
    const mesh=new THREE.Mesh(geo,mat);mesh.name=name;root.add(mesh);
  }
  return root;
}
