import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {Vector3} from 'three'
import {coachwork,fillet} from './src/panels.js'
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
const counts={},bad=[]
let maxNormalError=0,minArea=Infinity
function check(g,m){
  const {position:p,normal:n,uv}=g.attributes,ix=g.index.array
  const part=counts[m]??={patches:0,vertices:0,triangles:0}
  part.patches++;part.vertices+=p.count;part.triangles+=ix.length/3
  for(let i=0;i<n.count;i++){
    const error=Math.abs(new Vector3().fromBufferAttribute(n,i).length()-1)
    maxNormalError=Math.max(maxNormalError,error)
    if(!(error<.0001))bad.push([m,part.patches,'normal',i])
    if(uv)assert(uv.getX(i)>=-.001&&uv.getX(i)<=1.001&&uv.getY(i)>=-.001&&uv.getY(i)<=1.001)
  }
  for(let i=0;i<ix.length;i+=3){
    const [a,b,c]=[0,1,2].map(k=>new Vector3().fromBufferAttribute(p,ix[i+k]))
    const area=b.sub(a).cross(c.sub(a)).length()*.5
    minArea=Math.min(minArea,area)
    if(!(area>1e-10))bad.push([m,part.patches,'area',i/3])
  }
  g.dispose()
}
coachwork(check,'paint','roof','trim','glass','decals')
for(const [w,h,l,r] of [[.244,.137,.133,.05],[.083,.144,.017,.008],[.054,.395,.172,.02]])check(fillet(w,h,l,r),'fillets')
const report={counts,maxNormalError,minArea,bad}
console.log(report)
assert.equal(bad.length,0)
writeFileSync(dir+'/panels.json',JSON.stringify(report,null,2))
