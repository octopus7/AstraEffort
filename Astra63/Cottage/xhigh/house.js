import {PI,tau,cos,sin,abs,pow,max,min,sqrt,clamp,mix,mul,add,lerp,tint,X,Y,Z,WOOD,STONE,LIME,IRON,GOLD,AMBER,DARK} from './form.js';
import {profile,ridge} from './roof.js';

const front=3.107,back=-3.52,side=3.556;
const base=z=>1.42+.24*(front-z)/(front-back);
const terrain=z=>.012+.33*clamp((front-z)/(front-back));

export function foundation(w){
  const {block,rand,beam}=w;
  const palette=[0x977264,0x967a70,0xad886a,0xaf8e71,0xa58268,0x886c62,0x967763];
  function stone(pos,size,opt={}){
    block(pos,size,tint(palette[Math.floor(rand(0,palette.length))],rand(.95,1.09)),
      {div:4,rough:.058,power:3.88,angle:rand(-.074,.074),roll:rand(-.085,.085),tilt:rand(-.085,.085),lean:rand(-.12,.12),...opt});
  }
  for(let j=0;j<2;j++){
    const h=z=>mix(terrain(z)-.15,base(z),(j+.5)/2);
    for(const s of [-1,1]){
      for(const z of [front,back]){
        stone([side*s,h(z),z],[1.13+rand(-.12,.13),.994,1.11],{power:3.94});
      }
      const steps=5+j, run=front-back-1.00;
      const ends=i=>back+.50+run*i/steps+(i&&i<steps?rand(-.16,.14):0);
      let start=ends(0);
      for(let i=1;i<=steps;i++){
        const end=ends(i),z=.5*(start+end);
        stone([s*side,h(z),z],[rand(.761,.923),rand(.874,.998),end-start+.098]);
        start=end;
      }
      const z=s===1?front:back;
      function course(a,b,n){
        let x=a;
        for(let i=1;i<=n;i++){
          const x2=mix(a,b,i/n)+(i===n?0:rand(-.124,.13));
          stone([.5*(x+x2),h(z),z+rand(-.026,.024)],[x2-x+.117,rand(.863,.955),rand(.76,.911)]);
          x=x2;
        }
      }
      if(s>0){
        course(.385,side-.48,3);
        course(-side+.435,-2.72,1);
      }else course(-side+.48,side-.48,6-j);
    }
  }
  for(const s of [-1,1]){
    beam([s*side,.772,front],[s*side,1.032,back],1.34,.56,0x664a39,{kind:STONE,axis:X,div:3,rough:.02,step:.45});
    const z=s===1?front:back;
    beam([-side,base(z)-.738,z-(s>0?.20:0)],[side,base(z)-.738,z-(s>0?.20:0)],1.37,.54,0x674c3a,{kind:STONE,div:3,rough:.025,step:.45});
  }
  // Thick, worn doorstep with a slightly overhanging upper nosing.
  block([-1.155,.184,4.016],[2.83,.864,1.416],0xcda786,{rough:.052,power:6.9,div:6,tilt:-.056,angle:.014});
  block([-1.18,.19,3.5],[2.84,.837,.625],0x967454,{rough:.028,power:6,div:5});
}

export function walls(w) {
  const {rand,grid,timber,beam}=w;
  function stucco(x,y,z){
    return .016*sin(5*y+sin(4.22*(x+z)))+.017*sin(x*2.05-z*3.5+y*2.86)+.011*sin(y*13.33+x*9.7+z*12.04);
  }
  for(const s of [-1,1]){
    // The lime render rolls gently into the timber reveals.
    grid(60,36,LIME,0xf2cca0,(u,v)=>{
      const z=mix(front,back,u),peak=ridge(z)[0];
      const y=mix(1.024,profile(s,(side*s-peak)/(profile(s,1,z)[0]-peak),z)[1]-.013,v);
      const x=s*(side+stucco(side,y,z)+.049*sin(PI*u)*sin(PI*v));
      return [[x,y,z],z,y,0,1-.086*pow(1-v,3)];
    },mul(X,s));
    const z=s===1?front:back,peak=ridge(z);
    for(const k of [-1,1]){
      grid(37,67,LIME,0xffdba3,(u,v)=>{
        const x=mix(peak[0],k*side,u);
        const y=mix(1.04,profile(k,(x-peak[0])/(profile(k,1,z)[0]-peak[0]),z)[1]-.036,v);
        return [[x,y,z+s*stucco(x,y,z)],x,y,0,1.-.089*pow(1.-v,3)];
      },mul(Z,s),s===1?1.7:5.2);
      const xpos=k*side;
      const post=t=>[xpos+k*(.036*cos(t*4.67+.11)+.008*sin(t*8.)),mix(base(z)-.047,5.08-(s<0?.43:0),t),z+.026*s*sin(t*8.2+k)];
      timber(post,.675,.65,tint(0xad6531,rand(.92,1.06)),{step:.119,rough:.010,taper:t=>1.024+.044*cos(PI*2*t)});
      const yHead=5.224-(s<0?.49:0);
      beam([xpos,yHead-1.052,z+s*.113],[xpos,yHead-.161,z+s*.133],.778,.812,0xa25a2c,{bevel:.17,rough:.022,step:.118});
      beam([xpos-.076*k,yHead-.917,z+s*.126],[xpos-.752*k,yHead+.076,z+s*.123],.324,.388,0x9f582d,{step:.09});
      const connect=[k*side, yHead-.792,z-s*.034];
      beam(connect,[k*side,yHead-.135,z-s*.82],.31,.31,0x965028,{axis:X,step:.095});
    }
    const y=s>0?5.57:5.016;
    const mid=t=>[mix(-3.195,3.195,t),y+.319*(t-.5)+.063*sin(PI*t)+.008*sin(5.*PI*t)-.25*pow(abs(t*2-1),9),z+.074*s];
    timber(mid,.677,.381,0xa75d2e,{step:.115,div:5,rough:.015,taper:t=>1.-.31*pow(abs(t*2-1),9)});
    timber(t=>[mix(peak[0]-.103,peak[0],t)+.025*sin(PI*t),mix(y+.21,peak[1]-.03,t),z+.066*s],.653,.425,0xa95e2c,
      {rough:.015,div:5,step:.109,taper:t=>.97+.052*cos(t*PI*2)});
    beam([s*side,5.026,front],[s*side,4.50,back],.477,.529,0x98522a,{axis:X,rough:.017});
  }
  // A dark ceiling closes the underside of the plinth.
  grid(3,3,DARK,0x613e26,(u,v)=>[[mix(-side,side,u),mix(.05,.24,v),mix(front,back,v)]],mul(Y,-1));
}

export function door(w){
  const {rand,timber,beam,grid,block,ellipsoid}=w;
  const dx=-1.141, bottom=.548, spring=3.58,R=1.205;
  const x0=dx-R,x1=dx+R;
  const archHeight=x=>spring+sqrt(max(0,R*R-(x-dx)*(x-dx)));
  const count=8,zDoor=3.251;
  grid(34,20,DARK,0x502b18,(u,v)=>{
    const x=mix(x0-.024,x1+.024,u);
    return [[x,mix(bottom,archHeight(x)+.047,v),zDoor-.119]];
  },Z);
  for(let i=0;i<count;i++){
    const width=2*R/count;
    const x=x0+(i+.5)*width;
    const color=tint([0xae582a,0xab562b,0xa35124,0xaf582b][i%4],rand(.956,1.059));
    const seed=rand(0,14),sag=rand(-.008,.009);
    function plank(u,v){
      let a=x+width*.475*(u-.5)*2+sag*sin(v*5.)+.004*sin(v*13.+seed);
      const z=zDoor+.025*cos((u-.5)*2.54)+.007*sin(v*10.+seed)-.018*pow(abs(u*2-1),8);
      return [a,mix(bottom+randOffset,archHeight(a)+.072,v),z];
    }
    const randOffset=rand(-.01,.031);
    grid(6,30,WOOD,color,(u,v)=>{
      const p=plank(u,v);
      return [p,u*width,p[1],max(0,1-min(u,1-u)*5),.954+.045*sin(u*PI)];
    },Z,seed);
    for(let d of [-1,1]){
      grid(2,30,WOOD,tint(color,.77),(u,v)=>{
        const p=plank(d<0?0:1,v);
        p[2]-=.111*u;
        return [p,u*.111,p[1],u===0?.75:0];
      },mul(X,d),seed);
    }
  }
  for(let s of [-1,1]){
    const x=dx+s*(R+.236);
    timber(t=>[x+s*.009*cos(t*5.1),mix(.057,spring+.043,t),3.31+.008*sin(t*7.4)],.50,.532,0xb56732,{step:.082,div:5,rough:.012});
    const arch=t=>{
      const a=mix(.002,PI*.5-.126,t);
      return [dx+s*(R+.223)*cos(a),spring+(R+.223)*sin(a),3.318];
    };
    timber(arch,.475,.546,0xb76b34,{step:.073,div:5,rough:.009,bevel:.149});
    beam([x-.292,spring+.009,3.338],[x+.29,spring+.009,3.338],.441,.594,0xb46732,{step:.068,div:4,bevel:.145,rough:.011});
  }
  timber(t=>[dx+.027,spring+1.136+.632*t,3.384],.617,.611,0xb26931,
    {taper:t=>.735+.496*t,step:.061,rough:.009});
  for(let j=0;j<2;j++){
    const y=j?3.37:1.457, left=x0+.212, right=left+1.17;
    const iron=0x594f4d;
    beam([left,y,3.348],[right-.12,y-.017,3.348],.241,.126,iron,{step:.074,rough:.003,kind:IRON,bevel:.239});
    block([right-.117,y-.015,3.354],[.238,.25,.117],iron,{div:3,power:5,rough:.019,roll:1.,lean:-1.,kind:IRON});
    beam([left-.031,y-.286,3.388],[left-.031,y+.279,3.388],.246,.195,0x574c48,{kind:IRON,bevel:.265,step:.059,rough:.003});
    for(const sign of [-1,1]){
      beam([left-.032,y+sign*.16,3.378],[left-.032,y+sign*.29,3.378],.275,.254,0x725e52,{kind:IRON,bevel:.162,step:.045,div:3,rough:.002});
    }
    for(let k=0;k<3;k++){
      const x=left+.207+.405*k;
      ellipsoid([x,y-.011*k,3.421],[.069,.068,.043],0x806e63,IRON);
    }
  }
  const latch=dx+.923,h=2.563;
  ellipsoid([latch,h,3.341],[.211,.26,.082],0xaf621e,GOLD,18,11);
  ellipsoid([latch,h-.021,3.404],[.128,.134,.14],0xd78424,GOLD,14,10);
  const tube=.065,r=.279;
  grid(29,9,GOLD,0xe78f21,(u,v)=>{
    const a=tau*u,b=tau*v;
    return [[latch+(r+tube*cos(b))*cos(a),h-.29+(r+tube*cos(b))*sin(a),3.477+tube*sin(b)]];
  },(u,v)=>[cos(tau*u)*cos(tau*v),sin(tau*u)*cos(tau*v),sin(tau*v)]);
}

export function windowFrame(w){
  const {grid,beam,timber}=w;
  const cx=1.931,cy=3.51;
  grid(14,14,AMBER,0xffde66,(u,v)=>[[cx+(u-.5)*1.287,cy+(v-.5)*1.33,3.204]],Z);
  for(let s of [-1,1]){
    const x=cx+s*.752,y=cy+s*.631;
    beam([x,cy-.781,3.284],[x,cy+.784,3.284],.342,.459,0x9c5025,{step:.076,div:4,rough:.009});
    beam([cx-.61,y,3.245],[cx+.61,y,3.245],.138,.187,0x8e3f18,{step:.083,div:3,rough:.004});
  }
  beam([cx,cy-.611,3.23],[cx,cy+.619,3.23],.146,.196,0x903d1b,{step:.079,rough:.004});
  beam([cx-.616,cy,3.245],[cx+.616,cy,3.245],.149,.186,0xa44719,{step:.083,rough:.004});
  timber(t=>[cx+(t-.5)*1.964,cy+.846+.015*cos(3*t),3.305],.39,.533,0xaf5d2b,{step:.098,rough:.011});
  timber(t=>[cx+(t-.5)*2.151,cy-.866+.013*sin(PI*t),3.391],.435,.695,0xb1612c,{step:.085,rough:.013});
}
