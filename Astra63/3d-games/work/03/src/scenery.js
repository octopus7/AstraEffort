import {Mesh,tint} from './draw.js'
import {wet,springs} from './streams.js'
import {mount,dais} from './relics.js'
import {orchard} from './game.js'
import {spyglass} from './whales.js'
import {STEP,islandTile,islands,blocks,pads,TAU,cos,sin,hypot,rng,abs,clamp,millPine,groveTrees} from './game.js'
let m,R,box
function begin(seed){
  m=new Mesh(4096);R=rng(seed);box=m.box.bind(m)
}
const pick=a=>a[Math.floor(R()*a.length)]
const between=(a,b)=>a+R()*(b-a)
const paint=(c,spread=.085)=>tint(c,between(1-spread,1+spread))
const limestone=[0xffe2b3,0xffedc9,0xfae2c2,0xf2ca9b,0xf8d5ae]
const rock=[0x837582,0x776d79,0x9b7e78,0x6c6471,0x99847d,0x89797a]
const brick=[0xa76041,0x97583c,0xaf6344,0x874536]
const grasses=[0x94d33e,0x95d539,0xa1da3d,0x8fca35,0xa9dc47,0x90d33b,0x99d73b]
const bark=0x90502e
const needle=[0x248854,0x1b7755,0x46aa48,0x58b745]
const stone=[0x9ca5a0,0xc4b9a8,0xbdbeb3,0xadb2a9]
const gold=0xffb82c,red=0xec3930
function ground(i,r,hero=false) {
  const st=STEP,n=Math.ceil((r*1.12+1)/st),cell=(a,b)=>islandTile(i,a*st,b*st)
  for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){
    if(!cell(a,b))continue
    const x=a*st,z=b*st
    const c=i===2?paint(0x9ed750,.052):i===3?paint(0xb3d541,.065):pick(grasses)
    const edge=(!cell(a+1,b)?1:0)|(!cell(a-1,b)?2:0)|(!cell(a,b+1)?16:0)|(!cell(a,b-1)?32:0)
    box(x,-.26,z,st,.52,st,c,0,0,0,0,4|edge)
    if(edge){
      const h=between(.08,.5)
      box(x,-.52-h*.5,z,st,h,st,paint(0x689d37),0,0,0,0,edge)
      box(x,-1.23-h*.5,z,st,1.42-h,st,pick(brick),0,0,0,6,edge|8)
      if(R()<.48){
        const f=between(.6,2.7)
        box(x,-1.92-f*.5,z,st,f,st,pick(rock),0,0,0,6,63^4)
      }
      if(R()<.42) {
        const h=between(.42,1.85)
        box(x,-.25-h*.5,z,st+.055,h,st+.045,pick([0x5fa636,0x55a13d,0x8db539]))
      }
    }
    if(hero||R()<.34){
      const t=hero?2:1
      for(let j=0;j<t;j++) box(x+between(-.28,.28),.003+R()*.004,z+between(-.31,.31),between(.075,.32),.008,between(.065,.2),tint(c,pick([1.11,.92,.86,1.08])),0,0,0,0,4)
    }
  }
  // Several receding ledges and a broken fringe of hanging stone.
  const step=1.48
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    const x=i*step,z=j*step,t=hypot(x,z)/r
    if(t>1.03+between(-.068,.02))continue
    const height=(1-t)*r*.92+between(.1,2.3)
    const top=t>.86?between(-2.65,-1.56):-.66
    box(x,top-height/2,z,step+.002,height,step+.002,t>.84&&R()<.38?pick(brick):pick(rock),0,0,0,6)
    const h=between(.8,3.55)
    if(R()<.82)box(x,top-height-h*.5+.25,z,step*between(.53,1),h,step*between(.48,1),paint(0x695c68,.16))
  }
  for(let j=0;j<21;j++){
    const a=R()*TAU,t=r*between(.36,1.1),w=between(.23,.92)
    box(sin(a)*t,-r*between(.56,1.29),cos(a)*t,w,w*between(.86,2),w,paint(0x837382,.2))
  }
}
function cliffGarden(i) {
  // Only decorate exposed faces. Short leafy shelves and longer ivy vines
  // break up the flat grass/soil boundary without enlarging walkable ground.
  const s=islands[i],n=Math.ceil((s.r*1.12+1)/STEP)
  const leaf=[0x58b443,0x87c737,0x349653,0x5faa34,0x398c43]
  const blossom=[0xfff495,0xc4faff,0xffa1b7,0xffc346,0xfff2bf][i]
  for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){
    const x=a*STEP,z=b*STEP
    if(!islandTile(i,x,z)||wet(i,x,z,.22))continue
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(islandTile(i,x+dx*STEP,z+dz*STEP))continue
      const X=x+dx*STEP*.5,Z=z+dz*STEP*.5
      const quad=(u,y,w,h,d,color,reach=.04)=>
        box(X+dz*u+dx*reach,y,Z+dx*u+dz*reach,dx?d:w,h,dx?w:d,color)
      if(R()<.55){
        const depth=between(.72,1.61),w=between(.33,.7)
        quad(.02,-depth,w,.28,.32,pick(rock))
        if(R()<.73)quad(.02,-depth+.145,w+.03,.12,.354,pick(leaf))
      }
      if(R()<.61)continue
      const pos=between(-.27,.27),lng=Math.floor(between(3,13)),c=pick(leaf)
      quad(pos,-.13,.47,.33,.29,paint(0x82c930))
      quad(pos,-.19-lng*.128,.115,lng*.26,.153,0x347641,.129)
      for(let j=0;j<lng;j++){
        const y=-.31-j*.247,u=pos+sin(j*2.59)*.127
        const w=between(.185,.371)*(1-.49*j/lng)
        quad(u,y,w,w,.205,paint(c,.21),.185)
        if(j%5===0&&R()<.66)quad(u,y,.116,.128,.116,blossom,.315)
      }
    }
  }
}
function tuft(x,z,s=1,y=0){
  const c=pick([0x63b238,0x498a32,0x70bb26,0xc1e73e,0x80c839])
  for(let j=-1;j<=1;j++){
    const h=between(.09,.3)*s*(j===0?1.62:1)
    box(x+j*.088*s,y+h*.47,z+R()*.092*s,s*.085,h,s*.077,tint(c,1+j*.09),0,-j*.23)
  }
}
function flower(x,z,s=1,y=0,color=pick([0xfffbdf,0xffb015,0xfe6542,0xffe52f,0xffffff])){
  const h=between(.22,.41)*s
  box(x,y+h*.49,z,.048*s,h,.052*s,0x48922b)
  box(x+s*.048,y+h*.46,z,s*.15,s*.067,s*.071,0x579d2b,0,.4)
  box(x,y+h,z,s*.21,s*.135,s*.168,color)
  box(x,y+h+.054*s,z,s*.118,s*.16,s*.111,color===0xfffbdf||color===0xffffff?0xffc019:0xffe84f)
}
function bush(x,z,s=1,y=0,c=0x52ac39){
  for(let i=0;i<5;i++) {
    const w=s*between(.38,.74)
    box(x+between(-.48,.48)*s,y+w*.46,z+between(-.45,.45)*s,w,w*between(.8,1.36),w,paint(c,.22))
  }
}
function pine(x,z,s=1,y=0) {
  box(x,y+1.35*s,z,.41*s,2.7*s,.46*s,0x79482d)
  for(let j=0;j<4;j++){
    const w=s*(2.5-j*.49),h=s*(.9+.08*j)
    box(x,y+s*(1.39+j*.87),z,w,h,w*.71,needle[j])
    box(x,y+s*(1.38+j*.87),z,w*.71,h*.94,w,tint(needle[j],.92))
  }
  box(x,y+4.68*s,z,.5*s,.72*s,.5*s,0x8aca36)
}
function oak(x,z,s=1,pink=false,y=0,fruit=false) {
  const colors=pink?[0xc65279,0xe96988,0xff8599,0xffa4ac,0xffbdc0]:[0x24814a,0x429f34,0x65bb2e,0x91d52f,0xb2df42]
  const b=(u,v,w,a,h,d,c)=>box(x+u*s,y+v*s,z+w*s,a*s,h*s,d*s,c)
  b(0,1.54,0,.61,3.08,.59,0x83432b)
  for(let i of [-1,1]){
    b(i*.46,1.98,i*.25,1.07,.4,.42,0x8c4931);b(i*.92,2.32,i*.25,.36,.99,.41,0x9c5331)
    b(i*.32,.172,0,.45,.35,.69,0x6e4029)
  }
  b(0,2.95,0,3.15,1.65,2.4,colors[0])
  for(let j=0;j<22;j++){
    const a=j*2.398,u=R(),t=(1-u*.65)*between(1.05,1.73)
    const idx=Math.min(4,Math.floor(u*3.9+R()*.95))
    const cx=t*sin(a),cy=2.61+u*1.65,cz=t*cos(a)
    const w=between(.88,1.77),h=between(.78,1.5),d=between(.9,1.64)
    b(cx,cy,cz,w,h,d,paint(colors[idx],.075))
    if(fruit&&j%3!==2){
      const side=abs(cx)>abs(cz)
      const px=cx+(side?Math.sign(cx)*(w*.5+.075):0),pz=cz+(side?0:Math.sign(cz)*(d*.5+.075)),py=cy-h*.21
      b(px,py,pz,.392,.356,.392,j%2?0xf5302d:0xff5c1b)
      b(px-.05,py+.063,pz+.193,.091,.088,.024,0xffce92)
      b(px,py+.226,pz,.064,.117,.074,0x813d22)
      b(px+.103,py+.253,pz,.19,.075,.135,0x1a852e)
    }
    if(pink&&j%2===0){
      // Attach five-petal blossoms and trailing sprays to the outer faces.
      const side=abs(cx)>abs(cz),k=.116+.063*sin(j*2.7)**2
      const face=(i,v,size,c)=>b(cx+(side?Math.sign(cx)*(w/2+.027):i),cy+v,
        cz+(side?i:Math.sign(cz)*(d/2+.027)),size,size,size,c)
      for(let n=0;n<5;n++)face(k*sin(n*TAU/5),k*cos(n*TAU/5),k*1.14,n%2?0xffccdc:0xfff3e6)
      face(0,0,k,0xffae1d)
      if(j%4===0)for(let n=0;n<6;n++)face(.28+.053*sin(n*4),-.175*n,.236-.017*n,
        n<2?0xcd4161:n<4?0xff7995:0xffbec3)
    }
  }
  b(0,4.35,0,1.84,1.1,1.72,colors[3])
  b(-.23,4.84,.15,1.4,.58,1.22,colors[4])
}
function scatter(i,r) {
  for(let j=0;j<Math.floor(r*r*2.9);j++){
    const a=R()*TAU,t=Math.sqrt(R())*r*.94,x=sin(a)*t,z=cos(a)*t
    if(wet(i,x,z,.2)||(abs(x)<1.45&&i!==3)||pads.some(p=>p.id===i&&hypot(x+islands[i].x-p.x,z+islands[i].z-p.z)<1.3))continue
    if(R()<.57)tuft(x,z,between(.61,1.3))
    else if(R()<.87)flower(x,z,between(.65,1.22))
    else box(x,.075,z,.32,.21,.27,pick(stone))
  }
}
function path(x,z,x2,z2,width=1.95) {
  const n=Math.ceil(hypot(x2-x,z2-z)/.52),dir=Math.atan2(x2-x,z-z2),count=Math.ceil(width/.58)
  for(let i=0;i<n;i++)for(let j=0;j<count;j++){
    const u=(j+.5-count*.5)*width/count,t=(i+.5+R()*.13)/n
    if(R()<.13&&j!==1)continue
    box(x+(x2-x)*t+cos(dir)*u,.015+R()*.014,z+(z2-z)*t+sin(dir)*u,width/count*between(.79,1.08),.044,between(.36,.58),pick([0xebb96c,0xecbe74,0xe0ae63,0xf5cb84,0xffdd94]),dir)
  }
}
function fence(x,z,n,yaw=0){
  for(let i=0;i<=n;i++){
    const u=(i-n*.5)*1.35,a=x+u*cos(yaw),b=z+u*sin(yaw)
    box(a,.52,b,.19,1.07,.2,paint(bark),yaw)
    box(a,1.027,b,.24,.14,.25,0xf5c480,yaw)
    if(i) for(const y of [.39,.79])box(a-.675*cos(yaw),y,b-.675*sin(yaw),1.38,.125,.12,0xbc7340,yaw)
  }
}
function roof(x,y,z,w,h,n) {
  box(x,y-.12,z,w+.13,.31,w+.13,0x8c3532)
  for(let i=0;i<n;i++){
    const b=w*(1-i/n)
    box(x,y+h*(i+.5)/n,z,b,h/n+.02,b,paint(i%3?0xe53725:0xf3412e,.07))
    if(i%2===0)box(x,y+h*i/n+.03,z,b+.03,.12,b+.03,0xb92027)
  }
  box(x,y+h,z,.25,.38,.25,gold)
}
function windowBlock(x,y,z,w=.54,h=1.22,side=0) {
  box(x,y,z,side?.12:w,h,side?w:.12,0x473849)
  box(x,y+.04,z,side?.16:w*.62,h*.79,side?w*.62:.16,0x28506a)
  box(x,y-h*.53,z,side?.41:w+.32,.15,side?w+.32:.41,0xffedcb)
  box(x,y+h*.53,z,side?.27:w+.12,.17,side?w+.12:.27,0xe6ad72)
}
function tower(x,z,w,h,k) {
  box(x,h*.5,z,w,h,w,0xffe8bf)
  for(let j=0;j<16;j++) {
    const dx=between(-.38,.38)*w,a=R()*(h-1)
    box(x+dx,a,z+w*.5,.54,.25,.045,pick(limestone))
    box(x-w*.5,a,z+dx,.045,.25,.49,pick(limestone))
  }
  for(const n of [1.0,h-2.95,h-.45])box(x,n,z,w+.24,.28,w+.24,0xe4b784)
  for(const q of (w>3?[-.23,.23]:[0])){
    windowBlock(x+q*w,h-1.8,z+w*.5)
    windowBlock(x+q*w,h-1.8,z-w*.5)
    windowBlock(x-w*.5,h-1.8,z+q*w,.52,1.2,1)
    windowBlock(x+w*.5,h-1.8,z+q*w,.52,1.2,1)
  }
  for(let j=0;j<3;j++)box(x,h-.55+j*.23,z,w+.34+j*.22,.29,w+.34+j*.22,pick(limestone))
  roof(x,h+.29,z,w+1.26,k,Math.round(k*2.35))
}
function castle(){
  path(0,1.3,0,8.1,3.7)
  for(let d of [-1,1]){
    path(d*1.11,2.45,d*6.52,7.37,2.45)
    for(let j=0;j<3;j++)bush(d*(2.27+j*.27),5.67+j*.58,between(.56,.89))
    pine(d*8.65,1,1.11)
    for(let j=0;j<4;j++)pine(d*between(7.2,9.4),-2.1-j*1.19,between(.8,1.5))
    fence(d*3,7,2,d*.17)
    box(d*2.72,1.2,1.43,.55,2.44,.54,0xeee3bb)
    box(d*2.72,2.62,1.43,.52,.53,.52,0xffc633,0,.785,0,1)
  }
  box(0,3.23,-3.5,9,6.46,6.5,0xffd7a3)
  tower(0,-4.8,4.7,11.55,5.1)
  tower(-3.92,-5.45,2.79,9.8,3.78);tower(3.84,-5,2.94,9,4.2)
  // The northern facade is visible from the cloudwhale circuit.
  for(const [x,z,h] of [[0,-7.21,6.74],[-3.92,-6.91,5.42],[3.84,-6.82,4.94]]){
    const w=x?1.28:2.22
    box(x,h-.84,z,w,3.26,.19,red)
    box(x,h-2.59,z,w*.72,.38,.19,red)
    box(x,h-2.89,z,w*.45,.29,.19,red)
    box(x,h+.84,z,w+.56,.18,.24,gold)
    for(const d of [-1,1])box(x+d*w*.426,h-.85,z-.1,.087,3.1,.061,gold)
    box(x,h-.96,z-.14,w*.406,w*.406,.08,gold,0,.785)
    box(x,h-.96,z-.19,w*.284,w*.284,.06,0x25ceff,0,.785)
  }
  box(0,3.25,-.85,11.8,6.5,3.42,0xffdbab)
  for(let x=-5;x<=5;x+=1)box(x,6.87,-.85,.66,.85,3.42,0xffe1ac)
  for(let j=0;j<3;j++)box(0,5.94+.19*j,-.85,11.86,.23,3.64+j*.19,j===0?0xdca974:0xffeac4)
  for(let d of [-1,1]){
    tower(5.65*d,-1,3.2,7.9+d*.33,3.55)
    const x=3.36*d
    box(x,4.59,1.04,.97,2.6,.16,red)
    box(x,4.44,1.145,.39,.39,.075,gold,0,.785)
    box(x,3.3,1.05,.77,.45,.125,red)
    box(x,3.03,1.05,.36,.25,.125,red)
    box(x,5.86,1.14,1.24,.15,.21,gold)
  }
  for(const d of [-1,1]){
    box(d*1.58,1.92,1.04,.45,3.84,.56,0xd9a16d)
    for(let j=0;j<8;j++)box(d*1.72,.23+j*.46,1.31,.61,.438,.44,pick(limestone))
  }
  for(let j=0;j<4;j++)box(0,3.54+j*.38,1.08,3.89-j*.59,.42,.55,0xffe6b8)
  box(0,1.82,1.15,2.68,3.73,.43,0x502e32)
  box(0,3.65,1.14,1.89,.76,.42,0x502e32)
  mount(m,5.1,1.46,.963)
  for(let d of [-1,1]) {
    oak(d*8.7,4.71,between(.65,.93))
    bush(d*9.15,3.85,1.7)
    for(let j=0;j<6;j++)bush(d*between(5.4,7.51),between(4.28,5.19),between(.63,.87))
  }
}
function mill(){
  const x=1.25,z=-3.85
  box(x,2.9,z,3.26,5.8,3.42,0xffe5b2)
  for(let d of [-1,1]){
    box(x+d*1.55,2.9,z+1.73,.23,5.81,.23,0x7c4532)
    box(x+d*1.55,2.9,z-1.73,.23,5.81,.23,0x7c4532)
    windowBlock(x+d*1.63,3.6,z,.94,1.13,1)
  }
  for(let j=0;j<3;j++)box(x,.25+2.57*j,z,3.51,.26,3.58,0xa56137)
  // A sunlit transom and iron straps on the mill door.
  box(x,1,z+1.74,1.33,2.15,.16,0x5d3232)
  for(let j=-2;j<=2;j++)box(x+.21*j,.96,z+1.83,.191,1.85,.066,j%2?0xac5428:0x974121)
  for(const y of [.44,1.55]){
    box(x,y,z+1.89,1.09,.119,.08,0x553039)
    for(const side of [-1,1])box(x+.431*side,y,z+1.94,.052,.058,.03,gold)
  }
  box(x-.3,1.04,z+1.96,.132,.147,.106,gold)
  box(x,2.27,z+1.8,.61,.61,.17,bark,0,.785)
  box(x,2.27,z+1.904,.364,.364,.08,0xffdc68,0,.785,0,1)
  for(const d of [-1,1]){
    box(x+d*1.05,1.56,z+1.86,.18,.62,.23,bark)
    box(x+d*1.05,1.54,z+2.03,.224,.32,.22,0xfff098,0,0,0,1)
    for(const y of [1.34,1.74])box(x+d*1.05,y,z+2.03,.295,.081,.29,0xa95a28)
  }
  // A band of braces and planter boxes frames the two walking approaches.
  for(const d of [-1,1]){
    const side=x+1.685*d
    for(const u of [-1,1]){
      box(side,1.71,z+u*.71,.12,2.68,.144,0x9c4d2c,0,0,-u*.505)
      box(side,4.64,z+u*1.03,.12,1.91,.151,0x87412e,0,0,u*.66)
      box(side,3.58,z+u*.74,.172,1.18,.394,0xcb3628)
      for(const v of [-.43,.43])box(side+d*.057,3.58+v,z+u*.74,.153,.11,.447,0x8e3228)
    }
    box(side,3.58,z,.19,1.103,.06,0xf8bd68)
    box(side,3.64,z,.19,.07,.82,0xf8bd68)
    box(side,2.979,z,.53,.32,1.57,0x8c4831)
    box(side,3.102,z,.57,.094,1.62,0xffbd5b)
    for(let k=-3;k<=3;k++){
      const h=3.25+.094*sin(7.6*k)
      box(side+.102*d,h-.14,z+.203*k,.341,.23,.248,0x488935)
      box(side+.23*d,h,z+.203*k,.162,.171,.16,k%2?0xff5148:0xffe27d)
    }
    box(side,5.49,z,.158,.42,.42,0xffbc46,0,0,.785)
  }
  roof(x,5.94,z,4.4,2.76,7)
  pine(...millPine,.89)
  fence(-4.7,-1,3,Math.PI/2)
  for(let j=0;j<170;j++) {
    const x=between(-5.69,-2),z=between(-3.8,-.55),h=between(.55,1.1)
    const grain=pick([0xffd725,0xffcf34,0xffaf13])
    if(abs(x-.91*z)<1.09)continue
    box(x,h*.5,z,.063,h,.067,0xd39120,0,0,0,7)
    box(x,h,z,.131,.4,.123,grain,0,0,0,7)
  }
  for(let j=0;j<6;j++)bush(between(2.6,5),between(-4.5,-3.2),between(.9,1.65))
  path(-4.8,.07,-.64,.77,1.23)
  path(-.4,3.76,-.64,.77,1.23)
  path(-3.5,3.89,-.67,.89,1.37)
  path(-3.58,-3.92,-1.33,-1.45,1.21)
  path(-1.33,-1.45,-.68,.7,1.21)
  path(-.25,.65,1.23,-1.94,1.02)
  for(const [x,z] of [[-3.26,1.09],[-3.86,1.65],[-4.12,2.1],[-1.42,3.84],[-.96,4.16],[-.57,3.92],[-4.15,-2.68],[-4.73,-2.45]]){
    const y=between(.7,1.07)
    box(x,y*.5,z,.064,y,.064,0x618424)
    for(let d of [-1,1])box(x+d*.112,y*.46,z,.284,.135,.072,0x4c9c2a,0,d*.47)
    for(let j=0;j<4;j++)box(x,y,z,.51,.155,.132,j%2?0xffb00f:0xffd428,.71,j*.785)
    box(x,y,z,.211,.203,.182,0x864128,.71,.785)
  }
}
function ruins() {
  path(0,1,0,4.8)
  for(let d of [-1,1]){
    const x=d*2.16
    for(let j=0;j<5;j++){
      const u=d*(1.66+.502*j),z=-.36-.071*j
      for(let k=-1;k<=1;k++){
        box(u,.021,z+.491*k,.455,.062,.461,[0xffdb9e,0xf0b979,0xfad089][(j+k+1)%3],d*.115)
      }
      if(j%2===0)box(u,.065,z,.244,.031,.244,d<0?0xe64777:0xef751b,.785)
    }
    for(let j=0;j<7;j++)box(x,.32+j*.55,-1.73,.84,.545,.84,paint(0x517288))
    for(const h of [.28,3.72]){
      box(x,h,-1.73,1.15,.39,1.17,0xded5ae)
      box(x,h+.175,-1.73,1.21,.105,1.24,gold)
      box(x,h-.155,-1.73,1.22,.125,1.21,0x165366)
    }
    for(const h of [.75,3.29])box(x,h,-1.73,.93,.123,.94,gold)
    for(let side of [-1,1]){
      box(x,1.99,-1.73+.427*side,.376,2.32,.058,0x203f60)
      for(let j=0;j<3;j++){
        const w=j===1?.314:.145
        box(x,1.99+(j-1)*.62,-1.73+.479*side,w,w,.075,j===1?0x40faff:gold,0,.785,0,1)
      }
    }
    bush(d*2.87,-1.86,1.6)
    bush(d*3.35,-2.57,1.6)
    for(const j of [1,2,3])box(d*(1.8-j*.22),3.32+j*.32,-1.73,.98,.34,.76,pick(stone))
  }
  box(0,4.04,-1.73,5.56,.22,.97,0xb68b56)
  box(0,4.49,-1.73,5.81,.688,1.039,0x40617c)
  box(0,4.89,-1.73,6.15,.194,1.24,0xffd484)
  box(0,5.054,-1.73,5.92,.154,1.17,0x34746b)
  for(const d of [-1,1]){
    for(let j=0;j<3;j++)box(d*(2.18+j*.212),5.16+j*.137,-1.73,1.15-j*.234,.193,1.244,j===1?gold:0x37637a)
    for(let j=0;j<6;j++)box(d*(2.811+.114*sin(j)),5.12-j*.211,-1.113,.27,.245,.31,paint(0x64af39))
    box(d*2.71,5.599,-1.73,.285,.213,.304,gold)
    box(d*2.71,5.883,-1.73,.264,.264,.251,0x65ffff,0,.785,0,1)
  }
  mount(m,4.51,-1.115,.9)
}
function grove(){
  for(const [x,z,s] of groveTrees){
    oak(x,z,s,true);bush(x+.6,z+.37,1.32)
  }
  path(5.8,.8,.35,.79)
  for(let j=0;j<85;j++)box(between(-4.8,3),.02,between(-4,4),.14,.026,.11,paint(0xff97a1))
  fence(-4.57,2.95,2,.9)
}
function point(){
  path(0,5.9,0,-5.1,2.07);path(.4,.22,4.38,-4.47,1.15);path(-.4,.22,-4.38,-4.47,1.15)
  for(const tree of orchard.slice(0,2))oak(...tree,false,0,true)
  pine(...orchard[2])
  fence(-4.5,1.2,2,-.58);fence(4.75,-2.34,1,-.82)
  for(const x of [-1.57,1.57]) {
    box(x,1.08,-3.98,.172,2.16,.172,bark)
    box(x,.22,-3.98,.37,.45,.37,0x124675)
    for(const y of [.439,1.28,2.17])box(x,y,-3.98,.286,.126,.286,0xffbd33)
    box(x,2.395,-3.98,.261,.261,.261,0xffee75,0,.785,0,1)
  }
  for(let j=0;j<30;j++){
    const t=R()*TAU;flower(Math.sign(sin(t))*(1.57+R()*2),cos(t)*3.7,between(.8,1.4))
  }
  bush(-5.16,-.88,1.47);bush(5,3.5,1.49)
  spyglass(m)
}
export function makeIsland(i) {
  begin(i*1229+49)
  ground(i,islands[i].r)
  scatter(i,islands[i].r)
  ;[point,ruins,grove,mill,castle][i]()
  cliffGarden(i)
  springs(m,i)
  for(const b of blocks)if(b.i===i)dais(m,b)
  return m
}
export function makePads(){
  begin(76)
  for(const p of pads){
    m.frame(p.x,p.y,p.z,p.yaw)
    box(0,.062,0,2.26,.136,2.08,0x66432f)
    box(0,.138,0,2.1,.051,2.05,gold)
    box(0,.185,0,1.86,.056,1.95,0x007d96)
    box(0,.219,0,1.63,.04,1.8,0x17cfdc,0,0,0,1)
    for(let d of [-1,1]){
      box(d*1.034,.2,0,.13,.21,2.12,0xbb6d28)
      for(let j of [-.63,.7])box(d*1.034,.33,j,.195,.122,.28,gold)
      for(let j=0;j<2;j++)box(d*.265,.26,j*.68-.39,.72,.05,.232,0xffffd9,d*.61,0,0,1)
    }
  }
  m.frame()
  return m
}
export function makeLookout(){
  begin(235)
  m.frame(-4.8,0,5.27)
  ground(0,7.6,true)
  m.frame()
  oak(-7.68,-.35,1.75)
  bush(-4.05,-.3,1.08)
  bush(-4.7,.33,1.53);bush(-3.9,.62,1.16)
  for(let j=0;j<185;j++){
    const x=between(-5.15,2.74),z=between(-1.85,3.2)
    if(!islandTile(0,Math.round((x+4.8)/STEP)*STEP,Math.round((z-5.27)/STEP)*STEP)||hypot(x+.63,z)<.65)continue
    if(x>-.98&&x<.42&&z>.3) continue
    if(R()<.56)tuft(x,z,between(.73,1.34));else flower(x,z,between(.76,1.52))
  }
  for(let j=0;j<27;j++) {
    const x=between(-1.32,.43),z=between(.5,3.6)
    box(x,.014+R()*.014,z,between(.24,.67),.042,between(.15,.46),pick([0xffd386,0xdea85f,0xf4c067]))
  }
  for(let j=0;j<12;j++)flower(between(-3,-1.75),between(-.69,.5),between(.96,1.64),0,pick([0xffffff,0xffb909]))
  return m
}
export function backdrop(){
  begin(9984)
  for(let j=0;j<28;j++){
    const a=TAU*j/28,r=between(48,91),size=between(.52,1.65)
    m.frame(sin(a)*r,between(-15,2.4),cos(a)*r,a,size)
    const w=between(3,6)
    for(let l=0;l<5;l++){
      const t=w*(1-l*.164)
      box(0,-.57-l*1.24,0,t,1.39,t,l===0?0x639c4c:pick(rock))
      if(l===0)box(0,.04,0,t+.05,.38,t+.05,0x9edb3b)
    }
    for(let q=0;q<3;q++) pine(between(-1.5,1.5),between(-1,1),between(.42,1.0))
    for(let q=0;q<4;q++)box(between(-4,4),-between(2,7),between(-4,4),.72,.92,.72,pick(rock))
  }
  // A pair of high, uninhabited pine crags beyond the playable islands.
  for(const n of [-1,1]){
    m.frame(30*n,n<0?4.1:1,-47,-.22*n,n<0?1.07:.87)
    for(let j=-3;j<=3;j++){
      const top=between(.1,1.3)+(j>0?1.3:0),h=between(6.5,10)-abs(j)*1.6
      const x=j*1.53,z=between(-.7,.6)
      box(x,top-h*.5,z,1.65,h,4.8,pick(rock))
      box(x,top-1.12,z+.63,1.78,1.88,4.94,pick(rock))
      box(x,top,z,1.86,.88,6.3,0x64b557)
      if(j%2===0||j===1)pine(x,z,between(.6,1.28),top+.3)
      for(let l=0;l<4;l++){
        const w=between(.4,1.32)
        box(x+between(-.8,.8),top-between(.8,h+3),z+between(1.2,2.6),w,w*1.48,w,pick(rock))
      }
      if(j===-1&&n<0)box(x,top-10,z+3.4,1.07,20.72,.35,0x65e6ff,0,0,0,4)
    }
  }
  return m
}
export function clouds(){
  begin(6511)
  const puff=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,0,0,2)
  function bank(){
    puff(0,0,0,27,1.75,7.6,0xb3d8ff)
    const crest=between(-4,4)
    for(let j=-3;j<=3;j++){
      const x=4.33*j,z=between(-1.7,1.7),w=between(5.6,9)
      const h=between(7,12)*Math.max(.13,1-abs(x-crest)/15)
      puff(x,h*.21,z,w,h*.63,7.2,0xc5e6ff)
      puff(x-.33,h*.55,z-.61,w*.8,h*.78,6.76,0xe9f8ff)
      puff(x-.64,h*.95,z-.82,w*.56,h*.42,5.7,0xfffdef)
    }
    puff(-17,.5,.1,6,.82,2,0xeafaff)
    puff(16,-.86,1.6,7,.6,3,0xd2ecff)
  }
  for(let j=0;j<23;j++){
    const a=TAU*j/23,r=between(71,110)
    if(cos(a)<-.69)continue
    m.frame(sin(a)*r,between(2,27),cos(a)*r,-a,between(.58,1.62))
    bank()
  }
  // Keep an open interval around the highest spire and its pennant.
  for(const [x,y,z,k] of [[-63,17,-58,1.54],[67,19,-72,1.73],[-42,12,-79,.83],[86,32,-46,.71]]){
    m.frame(x,y,z,-Math.atan2(x,z),k);bank()
  }
  for(let j=0;j<43;j++){
    const a=TAU*j/43,r=between(55,96)
    m.frame(sin(a)*r,between(-27,-14),cos(a)*r,-a,between(1,2))
    for(let l=-3;l<=3;l++)puff(l*3,between(-2,1),0,between(5,10),between(3,7),8,0xc4e6ff)
  }
  for(let j=0;j<106;j++){
    const x=between(-72,72),z=between(-64,72)
    if(hypot(x,z)<11)continue
    m.frame(x,between(-32,-15),z,0,between(.79,2.1))
    for(let q=0;q<7;q++)puff(between(-6,6),between(-2,2),between(-3,3),between(3,11),between(2.7,6.8),between(3,9),pick([0xc4e5ff,0xe2f3ff,0xd1ecff]))
  }
  return m
}
