import {PI,TAU,at,cyl,oval,box,lamp,halo,sound,sounds,rod,filament,range,flush,withSeed} from './mesh.js'

const frame=0x332542,brass=0xf8b65f,white=0xfff9da,deep=0x111535,sky=0x75efff
const row=[
  // Local horizontal position, centre height, size, tint, pearl trim
  [0,2.066,1,0x106bfe,0x4cebdc],
  [-.736,1.612,.644,0xe52961,0xff9ebb],
  [.748,1.757,.698,0xff6814,0xffc35d]
]
const top=3.036,x=-31.676,z=-27.102
function back(){
  // The lip and plinth bridge the narrow crack between the quay and the back wall.
  box(0,1.635,-.841,2.452,3.363,.514,frame,.34,5)
  box(0,1.711,-.569,2.284,2.687,.061,0x192856,.412)
  box(0,.203,-.219,2.445,.435,1.608,frame,.356,5)
  for(let u of [-1,1]){
    box(1.169*u,1.617,-.135,.112,2.899,1.018,frame,.39,5)
    box(1.151*u,1.713,.382,.027,2.713,.029,brass,.776)
  }
  for(let y of [.423,3.182]){
    box(0,y,-.251,2.432,.244,1.699,frame,.356,5)
    box(0,y,.611,2.421,.027,.023,brass,.859)
    box(0,y+(y>2?-.125:.125),.091,2.312,.019,.312,sky,.58)
  }
  for(let i=0;i<75;i++){
    const u=range(-1.085,1.085),y=range(.579,2.931),r=range(.009,.027)
    if(i%5)oval(u,y,-.53,r,r,.012,i%3?sky:white,.939,8,6,6.18+(y-.52)/50)
    else for(let v of [1,-1])oval(u,y,-.527,r*(v>0?.42:2.13),r*(v>0?3.12:.37),.012,white,1.147,6,4)
  }
  // Scalloped waves repeated along the sill.
  for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
    const r=.163-.042*j
    oval(i*.257,.107,.583+.006*j,r,r,.017,j===1?deep:sky,.629,16,10)
  }
  for(let i=-3;i<=3;i++)box(i*.307,.425,.621,.137,.036,.018,sky,.853)
}
function jelly(h,tint,trim,id){
  cyl(0,h*.5,0,.008,h,brass,.729)
  for(let y of [.31,.421,h-.055])oval(0,y,0,.042,.068,.042,brass,.73)
  oval(0,0,0,.35,.301,.35,tint,.85,32,20,6.41)
  for(let i=0;i<14;i++){
    const t=TAU*i/14
    oval(.311*Math.sin(t),-.126,.311*Math.cos(t),.078,.068,.078,trim,.658,12,8)
    const a=i%2?.471:.841,r=.354*Math.cos(a)
    oval(r*Math.sin(t),.301*Math.sin(a),r*Math.cos(t),.024,.022,.024,white,1.035,7,4)
  }
  for(let s of [-1,1]){
    oval(s*.131,.034,.324,.033,.046,.017,deep,.62)
    oval(s*.137,.052,.34,.01,.014,.01,white,1.12)
    oval(s*.193,-.015,.293,.037,.018,.024,0xfa7d84,.784)
    rod([-s*.006,-.024,.355],[s*.039,.003,.355],.009,deep,.501)
  }
  // A weighted glass tongue and six trailing filaments. The ends follow the same wave as the beads.
  for(let i=-1;i<6;i++){
    const t=i*TAU/6,l=i<0?1.143:.796+.228*Math.sin(7.77*i+id)
    const path=[],k=i<0?0:6.494
    for(let j=0;j<=18;j++){
      const u=j/18,a=t+.491*Math.sin(6.57*u+t),r=i<0?0:.222+.045*Math.cos(u*9.+t)
      const q=[Math.sin(a)*r,-.169-l*u,r*Math.cos(a)]
      path.push(q)
      if(j===18||j===8){
        let b=j===8?.026:i<0?.061:.039
        oval(...q,b,b*1.563,b,i<0?white:trim,.911,12,8,k)
      }
    }
    filament(path,i<0?.008:.013,i<0?brass:tint,i<0?brass:trim,k)
  }
}
export function glassBells(scene,mat){
  withSeed(17235,()=>at(x,0,z,PI/2,back))
  flush(scene,mat)
  const parts=row.map(([u,y,s,tint,trim],id)=>{
    const h=top-y
    lamp(x+.39,y,z-u,tint,1.266,2.803)
    halo(x+.06,y,z-u,trim,s*1.872,.071)
    const index=sounds.length
    sound('glass',x,y,z-u,6.977,id)
    jelly(h/s,tint,trim,id)
    const obj=flush(scene,mat)
    obj.rotation.order='YXZ'
    obj.rotation.y=PI/2
    obj.scale.setScalar(s)
    return {index,obj,h,u}
  })
  return (time,audio)=>{
    for(let {index,obj,h,u} of parts){
      const a=audio.zones[index]
      const age=(audio.ctx?.currentTime||0)-(a?.struck??-100)
      const gust=age<0?0:Math.sin(7.389*age)*Math.exp(-1.348*age)
      const angle=.029*Math.sin(time*2.38+u*3)+.092*gust
      obj.rotation.z=angle
      obj.position.set(x,top-h*Math.cos(angle),z-u-h*Math.sin(angle))
    }
  }
}
