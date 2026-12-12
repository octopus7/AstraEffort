import * as T from 'three'

// Corresponding edges of the foundry pattern, in hundredths of a game unit.
// A slight crown on the face catches the sky. Two returns meet the cab sheet.
function railwayFive(){
  let outline=[
    [20,32,20,29],[16,31,18,23],[10,30,13,19],[2,30,5,18],
    [-16,32,-11,19],[-16,29,-11.2,17],[-18,4,-12,6],[-18,0,-11,6],
    [-14,-2,-9,8],[-10,2,-5,10],[-6,5,1,11],[0,5,12,10],
    [5,1,19,5],[7,-7,22,-3],[7,-15,22,-12],[5,-22,19,-21],
    [2,-26,13,-28],[-3,-27,5,-32],[-8,-26,-5,-33],[-11,-23,-13,-30],
    [-13,-20,-19,-26],[-8,-16,-21,-19],[-8,-13,-21,-14],[-10,-10,-19,-10],[-13,-9,-16,-9]
  ]
  for(let i=0;i<2;i++){
    const smooth=[outline[0]]
    for(let k=1;k<outline.length;k++){
      for(const t of [.25,.75])smooth.push(outline[k].map((u,j)=>T.MathUtils.lerp(outline[k-1][j],u,t)))
    }
    smooth.push(outline.at(-1))
    outline=smooth
  }
  const p=[],index=[],g=new T.BufferGeometry()
  const profile=[[0,0],[0,3],[.09,4.4],[.5,5],[.91,4.4],[1,3],[1,0]],m=profile.length
  for(const [x,y,u,v] of outline){
    const k=p.length/3
    for(const [t,z] of profile)p.push((x+(u-x)*t)/100,(y+(v-y)*t)/100,z/100)
    if(k)for(let j=k;j<k+m-1;j++)index.push(j-m,j,j+1,j-m,j+1,j+1-m)
  }
  const end=p.length/3-m
  for(let j=1;j<m-1;j++)index.push(0,j,j+1,end,end+j+1,end+j)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
export const number=railwayFive()
