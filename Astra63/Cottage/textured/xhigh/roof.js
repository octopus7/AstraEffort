import {PI,tau,sin,cos,abs,max,min,mix,clamp,pow,sub,norm,cross,add,mul,tint,X,Y,Z,WOOD,TILE,STONE,DARK} from './form.js';

export const zFront=3.94,zBack=-4.46;
export const along=z=>(zFront-z)/(zFront-zBack);
export function ridge(z) {
  const t=along(z);
  return [mix(-.15,1.11,t),9.49-1.45*t-1.60*t*(1-t),z];
}
export function profile(side,u,z) {
  const t=along(z), peak=ridge(z);
  const edge=side>0?mix(4.32,3.99,t):mix(-3.94,-4.24,t);
  const y=mix(5.125,4.65,t)-.12*sin(t*PI);
  const turn=max(0,u-1);
  const h=y+(peak[1]-y)*pow(max(0,1-u),1.325)+turn*turn*27;
  return [mix(peak[0],edge,u),h,z];
}
function up(s,u,z) {
  const tangent=norm(sub(profile(s,u+.001,z),profile(s,u-.001,z)));
  return [-tangent[1]*s,tangent[0]*s,0];
}

export function roof(w) {
  const {rand,timber,beam,grid}=w;
  for(const s of [-1,1]){
    // A continuous lining keeps the underside closed where the slope curls.
    function deck(t,v){
      const z=mix(zFront-.136,zBack+.136,v),u=t*1.043;
      const p=profile(s,u,z);
      return [p,up(s,u,z)];
    }
    for(const sign of [-1,1]){
      grid(41,44,WOOD,0x965026,(t,v)=>{
        const [p,axis]=deck(t,v);
        return [add(p,axis,sign>0?.062:-.174),t*5,v*8,.3,sign>0?.76:.86];
      },(t,v)=>mul(deck(t,v)[1],sign));
      grid(44,3,WOOD,0x86491f,(v,d)=>{
        const [p,axis]=deck(sign>0?1:0,v);
        return [add(p,axis,mix(-.174,.062,d)),d*.21,v*8];
      },mul(X,s*sign));
    }
    // The tile bed follows the longitudinal sag and widens toward the eave.
    // Narrow overlaps cast the dark broken lines between the courses.
    const rows=4, cols=9;
    for(let row=rows-1;row>=0;row--){
      const z0=zFront-.026, z1=zBack+.024;
      const spacing=(z0-z1)/cols;
      const seam=i=>z0-spacing*i+(i>0&&i<cols?sin(i*4.783+row*.54)*.045:0);
      for(let col=0;col<cols;col++){
        const a=seam(col)-.006,b=seam(col+1)+.006;
        const u0=-.014+row*.246, u1=.24+row*.252+rand(-.006,.006);
        const base=tint([0xba4b30,0xc55938,0xb74830,0xc45233][(row*7+col)%4],rand(.94,1.065));
        const seed=rand(0,32), wave=rand(-.018,.018);
        const m=6,n=11;
        function tile(f,t,d){
          const near=min(f,1-f);
          const corner=max(0,1.-near*7.)*max(0,(t-.84)/.16);
          const tuck=s>0&&col===cols-1&&row===1?.094*t*t:0;
          const u=mix(u0,u1-tuck,t)-.0124*corner+wave*(f-.5)*t+.004*sin(f*8+seed)*t-.002*(1-d)*t*t;
          const z=mix(a,b,f)+(f-.5)*(-corner*.086-.012*(1-d))+.008*sin(6*t+seed)*sin(PI*f);
          const p=profile(s,u,z);
          const slope=up(s,min(.982,u),z);
          const warp=.012*cos(f*4.8+seed)+.008*sin(t*11.+f*9.+seed)+wave*(f-.5);
          const border=max(0.,1.-min(near*6.,(1.-t)*11.));
          const layer=.083+(t*.207)+(.208-.014*border)*d+warp;
          return add(p,slope,layer);
        }
        // Unfold the lips into the same chart as the clay face.
        const span=Math.hypot(...sub(tile(.5,1,1),tile(.5,0,1)));
        const width=a-b;
        grid(m,n,TILE,base,(f,t)=>{
          const e=max(.65-min(f,1.-f)*7.,1.-(1.-t)*14.,0.);
          const value=(.83+.18*t+.025*cos(f*6+seed))*(1.-.25*pow(1.-t,5))*(1-.105*pow(abs(2*f-1),6));
          return [tile(f,t,1),f*width,t*span,e,value];
        },(f,t)=>up(s,mix(u0,u1,t),mix(a,b,f)),seed);
        for(const side of [-1,1]){
          grid(n,2,TILE,base,(t,d)=>[tile(side>0?0:1,t,d),(side>0?0:width)-side*.18*(1-d),t*span,d===1?.66:0,.55+.26*d],mul(Z,side),seed);
        }
        grid(m,3,TILE,base,(f,d)=>[tile(f,1,d),f*width,span+.18*(1-d),d>.8?1:0,.72+.18*d],mul(X,s),seed);
        grid(m,2,TILE,base,(f,d)=>[tile(f,0,d),f*width,-.18*(1-d),0,.69],mul(X,-s),seed);
        grid(3,5,TILE,tint(base,.63),(f,t)=>[tile(f,t,0),f*width,t*span],(f,t)=>mul(up(s,mix(u0,u1,t),mix(a,b,f)),-1),seed);
      }
    }
    // Swept bargeboards, with a turned-up cut at each exposed end.
    for(let front of [true,false]){
      const z=front?zFront:zBack;
      const top=t=>{
        const u=t*1.157;
        const p=profile(s,u,z);
        p[1]-=.084;
        p[2]+=(front?1:-1)*(.015*sin(t*PI*3.3));
        return p;
      };
      timber(top,.69,.62,0xb36b36,{step:.089,rough:.013,div:6,bevel:.17,
        taper:t=>1+.074*sin(PI*t)-.52*pow(t,12)});
    }
    const edge=t=>{
      const p=profile(s,.966,mix(zFront-.03,zBack+.03,t));
      p[1]-=.154;
      return p;
    };
    timber(edge,.5,.446,0x9d572c,{axis:X,step:.17,rough:.02});
  }
  for(const front of [true,false]){
    const z=front?zFront:zBack, c=ridge(z);
    for(const s of [-1,1]){
      timber(t=>[c[0]+s*(.124+.015*t),c[1]-.82+1.22*t,z+(front?.059:-.059)],.277,.64,0xa65e2e,{bevel:.18,div:4,step:.1,rough:.009});
    }
  }
  // Curved terracotta ridge covers with raised overlapping collars.
  const count=5;
  function cap(za,zb,r,thick,color){
    const seed=rand(0,32);
    function profilePoint(f,t,d) {
      const z=mix(za,zb,t), peak=ridge(z);
      const a=mix(-1.36,1.36,f);
      const rad=r-thick*(1-d)+sin(t*6+f*8+seed)*.015;
      const p=add(peak,[sin(a)*rad,cos(a)*rad*1.16-.18,0]);
      return p;
    }
    const len=abs(za-zb),k=max(4,Math.ceil(len*7)),m=18;
    for(const side of [-1,1]){
      grid(m,k,TILE,color,(f,t)=>{
        const wear=max(0,1-min(t,1-t)*k);
        return [profilePoint(f,t,side>0?1:0),2.05*f,t*len,wear,side>0?(.93+.06*sin(f*PI)):.65];
      },f=>mul([sin(mix(-1.36,1.36,f)),cos(mix(-1.36,1.36,f)),0],side),seed);
      grid(m,3,TILE,color,(f,d)=>[profilePoint(f,side>0?0:1,d),f*2.05,(side>0?0:len)-side*(1-d)*thick,d,.81+.13*d],mul(Z,side),seed);
      grid(k,2,TILE,color,(t,d)=>[profilePoint(side<0?0:1,t,d),(side<0?0:2.05)+side*thick*(1-d),t*len,d,.65],mul(Y,-1),seed);
    }
  }
  for(let i=0;i<count;i++){
    const za=mix(zFront+.39,zBack-.32,i/count),zb=mix(zFront+.39,zBack-.32,(i+1)/count);
    cap(za,zb-.025,.671,.186,tint(0xbf4d2c,rand(.94,1.045)));
    cap(za+.036,za-(i?.232:.424),.735,.223,tint(0xcf5836,rand(.97,1.05)));
  }
  cap(zBack-.11,zBack-.39,.70,.19,0xc95330);
}

export function chimney(w){
  const {block,rand}=w;
  const cx=2.117, cz=-3.864;
  // Offset bonds, alternating the through stone from one course to the next.
  const lvls=6;
  for(let j=0;j<lvls;j++){
    const y=5.545+j*.676, sx=j%2===0;
    const delta=rand(-.112,.112);
    const off=(j-lvls*.5)*-.018;
    block([cx+off,y,cz],[1.186,.767,1.15],0x695044,{div:3,rough:.018,power:7.4});
    for(let d of [-1,1])for(let k of [-1,1]){
      const a=.673+k*.055+delta*k;
      const p=[cx+off+(sx?k*(1.365-a)*.5:d*.317),y+rand(-.012,.012),cz+(sx?d*.323:k*(1.34-a)*.5)];
      block(p,[sx?a+.054:.728,.747,sx?.718:a+.056],tint([0x997569,0x9e7b67,0xa08370,0x8d6e65][Math.floor(rand(0,4))],rand(.9,1.09)),
        {power:4.3,rough:.061,div:4,lean:rand(-.07,.07),roll:rand(-.051,.051),tilt:rand(-.05,.05)});
    }
  }
  const top=5.545+(lvls-.5)*.676;
  block([cx-.065,top-.04,cz],[1.49,.18,1.43],0x635045,{power:6,div:4,rough:.018});
  block([cx-.065,top+.06,cz],[1.4,.13,1.42],0x362523,{kind:DARK,power:6,div:4,rough:.02});
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      block([cx-.065+(j-1)*.564,top+.282,cz+s*.61],[.629,.544,.515],tint(0xa68974,rand(.89,1.08)),
        {power:4.6,rough:.058,div:5,lean:rand(-.07,.07)});
    }
    block([cx-.065+s*.608,top+.279,cz],[.515,.565,.816],tint(0xab8d74,rand(.95,1.03)),{power:4.6,rough:.054,div:5});
  }
}
