import {at,depots,flow,length,seed} from './line.js'
const w=540,h=290,pi=Math.PI
const px=x=>270+x*1.1,py=z=>145+(z+116)*.82
const regions=['Sweetwater','Copper Bend','Blackridge','Iron Creek']
function line(ctx,points,c,n,dash=[]) {
  ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=n;ctx.setLineDash(dash)
  points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke();ctx.setLineDash([])
}
function dot(ctx,x,y,size,c){
  ctx.beginPath();ctx.arc(x,y,size,0,2*pi);ctx.fillStyle=c;ctx.fill()
}
export class Chart {
  constructor(el,large=false) {
    this.el=el;this.large=large;this.ctx=el.getContext('2d')
    this.base=document.createElement('canvas')
    this.base.width=el.width;this.base.height=el.height
    let ctx=this.base.getContext('2d')
    const s=el.width/w,r=seed(206)
    ctx.scale(s,s);ctx.fillStyle='#efd79e';ctx.fillRect(0,0,w,h)
    for(let i=0;i<18;i++){
      const x=r()*w,y=r()*h
      for(let k=0;k<4;k++){
        ctx.beginPath();ctx.ellipse(x,y,48-k*8,27-k*5,Math.sin(i),0,pi*2)
        ctx.strokeStyle='#94703532';ctx.stroke()
        if(k===1){ctx.fillStyle='#957e4420';ctx.fill()}
      }
    }
    for(let j=0;j<h;j+=40)line(ctx,[[0,j],[w,j]],'#9d7b4230',1)
    for(let j=0;j<w;j+=40)line(ctx,[[j,0],[j,h]],'#9d7b4230',1)
    for(let i=0;i<19000;i++){ctx.fillStyle=r()<.5?'#603f1a10':'#fffae320';ctx.fillRect(r()*w,r()*h,1.2,1)}
    const river=[]
    for(let i=-330;i<90;i++)river.push([px(flow(i)),py(i)])
    line(ctx,river,'#788966',13);line(ctx,river,'#7ab2aa',11)
    const path=[]
    for(let s=0;s<length+3;s+=3){
      const p=at(s);path.push([px(p.x),py(p.z)])
    }
    line(ctx,path,'#594331',5.3);line(ctx,path,'#f5e4bd',2,[6,6])
    this.labels=this.base.cloneNode(false)
    ctx=this.labels.getContext('2d');ctx.scale(s,s)
    this.links=depots.map((d,i)=>{
      const end=depots[i+1]?.s??length,pts=[]
      for(let v=0;v<=90;v++){
        const p=at(d.s+(end-d.s)*v/90);pts.push([px(p.x),py(p.z)])
      }
      return pts
    })
    for(let i=0;i<4;i++){
      const d=depots[i],x=px(d.x),y=py(d.z)
      dot(ctx,x,y,13,'#ffeece');dot(ctx,x,y,10,'#1f4938');dot(ctx,x,y,4,'#ffdb80')
      if(large){
        dot(ctx,x,y,11,'#1f4938')
        ctx.font='600 16px Barlow';ctx.textAlign='center';ctx.fillStyle='#fff1ce'
        ctx.fillText(i+1,x,y+5)
      }
      ctx.font='600 '+(large?18:23)+'px Barlow';ctx.textAlign='center'
      ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle='#f6dea8';ctx.fillStyle='#43321f'
      const xx=x+(i===1?-1:0),yy=y+[-20,32,30,32][i]
      ctx.strokeText(regions[i],xx,yy);ctx.fillText(regions[i],xx,yy)
    }
    ctx.font='800 16px Besley';ctx.fillStyle='#755832';ctx.fillText('N',506,24)
    line(ctx,[[498,51],[506,31],[514,51],[506,45],[498,51]],'#6a5136',2)
    ctx.fillStyle='#745030';ctx.fill()
    for(let j=0;j<3;j++) {
      const x=22+21*j,y=45-9*(j%2)
      line(ctx,[[x-16,y],[x,y-19],[x+16,y]],'#8c653b99',2)
    }
  }
  select(event,visit,pan) {
    const rect=this.el.getBoundingClientRect(),x=(event.clientX-rect.left)*w/rect.width,y=(event.clientY-rect.top)*h/rect.height
    const i=depots.findIndex(d=>Math.hypot((x-px(d.x))*.58,y-py(d.z))<44)
    if(i!==-1)visit(i)
    else pan((x-270)/1.1,(y-145)/.82-116)
  }
  update(loc,view,f){
    const ctx=this.ctx,s=this.el.width/w
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(this.base,0,0);ctx.scale(s,s)
    for(let i=0;i<f.hops;i++){
      const points=this.links[(f.stop+i)%4]
      line(ctx,points,'#853b1b',9)
      line(ctx,points,'#feaf32',5.5)
      line(ctx,points,'#ffecaf',2,[7,7])
    }
    for(let i=0;i<f.plan;i++){
      const points=this.links[(f.buyer+i)%4]
      line(ctx,points,'#fef1c7',9)
      line(ctx,points,'#147464',6,[10,4])
    }
    if(this.large)for(let i=0;i<f.hops+f.plan;i++){
      const points=this.links[(f.stop+i)%4],a=points[45],b=points[46]
      ctx.save();ctx.translate(...a);ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
      const arrow=[[-5,-6],[3,0],[-5,6]]
      line(ctx,arrow,'#fff3ca',7)
      line(ctx,arrow,i<f.hops?'#934110':'#0c6856',3.8)
      ctx.restore()
    }
    ctx.drawImage(this.labels,0,0,w,h)
    const bx=px(f.destination.x),by=py(f.destination.z)
    dot(ctx,bx,by,15,'#fff9e5');dot(ctx,bx,by,12.4,'#7c3415');dot(ctx,bx,by,10.1,'#ffbd48')
    ctx.fillStyle='#7c3415';ctx.beginPath()
    for(let i=0;i<10;i++){
      const a=pi*.2*i,d=i%2?3.6:8.5
      ctx.lineTo(bx+Math.sin(a)*d,by-Math.cos(a)*d)
    }
    ctx.fill()
    const x=px(view.x),y=py(view.z)
    ctx.beginPath();ctx.arc(x,y,21,0,pi*2);ctx.strokeStyle='#fff6d9';ctx.lineWidth=5;ctx.stroke()
    ctx.strokeStyle='#3d6349';ctx.lineWidth=2;ctx.stroke()
    const tx=px(loc.x),ty=py(loc.z)
    ctx.translate(tx,ty);ctx.rotate(-loc.yaw)
    ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-10,-10);ctx.lineTo(-6,0);ctx.lineTo(-10,10);ctx.closePath()
    ctx.lineJoin='round';ctx.strokeStyle='#fff5d5';ctx.lineWidth=5;ctx.stroke()
    ctx.fillStyle='#b2351c';ctx.fill()
  }
}
