import { Paper, rect, type XY } from './keepsakesArt'

const ivory=0xffecc7, gold=0xffc663, coral=0xe9475f, ink=0x272442, sea=0x17505d
const back:[number,number,number]=[0,Math.PI,0]

// The flap folds toward +Z. The other face has a little flower stamp and address.
export function letter(p:Paper){
  p.cut(0xf7d3ae,2,rect(0,0,175,114,4),5)
  p.cut(0xeac29f,2.25,[[-87,-53],[0,9],[87,-53],[87,-55],[-87,-55]])
  p.cut(0xffedd0,2.5,[[-87,-53],[0,5],[87,-53],[84,-56],[-84,-56]],.55)
  p.cut(0xe8b492,2.75,[[-87,49],[0,-19],[87,49],[85,51],[-85,51]])
  p.cut(0xfff3d9,3,[[-87,53],[-7,-11],[0,-13],[7,-11],[87,53],[84,56],[-84,56]],1.1)
  p.cut(0xde867e,3.25,[[-84,51],[0,-10],[84,51],[81,51],[0,-8],[-81,51]])
  p.heart(0xbb314b,0,-7,4,20,1.15)
  p.heart(0xf96772,0,-6,4.25,16.5)
  p.star(ivory,7,-3,4.5,4.4)
  for(const s of [-1,1])p.star(0xc68353,69*s,-38,3.5,5)
  p.at([0,0,0],back,()=>{
    p.paint(0xffefd5,0,0,3.25,172,111,3)
    p.paint(0xe6af8c,55,27,3.5,34,43,1)
    p.paint(0x5d8a79,55,27,3.75,29,38)
    for(const sign of [-1,1])for(let i=0;i<8;i++)p.disc(0xffefd5,55+16.5*sign,9+i*5,4,1.6,6)
    for(let i=0;i<7;i++)p.disc(0xfff7e2,55+7*Math.sin(i*6.28/7),27+7*Math.cos(i*6.28/7),4,4,8)
    p.disc(gold,55,27,4.5,4.6)
    for(const [i,w] of [79,99,65].entries())p.paint(0xb57560,-57+w/2,-7-10*i,3.8,w,2)
    p.heart(coral,-67,35,3.8,6)
    p.paint(0xce8b6f,-40,35,3.8,29,2)
  })
}

// Scalloped borders, an admission stub and a tiny Ferris wheel on the waterfront.
export function ticket(p:Paper){
  const edge:XY[]=[[-81,36.5],[-84,33],[-84,6],[-80,4],[-79,0],[-80,-4],[-84,-6],[-84,-33],[-81,-36.5]]
  p.cut(ivory,.72,[...edge,...edge.map<XY>(([x,y])=>[-x,-y])],2)
  const stub=(z:number)=>{
    p.paint(gold,59,0,z,38,67,4)
    for(let i=-5;i<=5;i++)p.paint(ink,59,i*2.2-15,z+.25,i%2?23:20,i%3?1:1.7)
    p.disc(coral,59,12,z+.25,11)
    p.heart(ivory,59,12,z+.5,6.6)
    for(let i=-4;i<=4;i++)p.paint(0xc3895e,37,i*7,z+.24,1.4,4)
  }
  p.paint(ink,-21,0,.92,110,67,3)
  p.disc(0x904e70,-43,3,1.12,25,24)
  p.disc(0xfe9a72,-43,3,1.32,22,24)
  p.disc(gold,-43,3,1.52,20,24)
  p.disc(0xca635d,-43,3,1.72,18.8,24)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    p.at([-43,3,0],[0,0,a],()=>{
      p.paint(ivory,0,9.6,1.92,1,19)
    })
    p.disc(ivory,-43+20*Math.sin(a),3+20*Math.cos(a),1.92,2.6,8)
  }
  p.disc(ink,-43,3,2.12,4)
  p.cut(ink,2.12,[[-56,-22],[-44,4],[-42,4],[-30,-22],[-34,-22],[-43,-3],[-52,-22]])
  p.paint(sea,-21,-24,2.31,109,13)
  for(const [x,y,w] of [[-59,-22,23],[-39,-25,13],[-21,-23,12],[-51,-28,12],[11,-26,25]])
    p.paint(0x6bb8ac,x,y,2.5,w,1.3)
  p.star(gold,-69,23,1.25,5)
  p.star(ivory,26,24,1.25,4)
  p.star(gold,-8,21,1.25,3)
  p.heart(coral,7,8,1.25,10)
  p.paint(gold,7,-8,1.25,33,2.5)
  p.paint(ivory,7,-13,1.25,20,1.5)
  stub(.95)
  p.at([0,0,0],back,()=>{
    p.paint(sea,-21,0,1.53,110,67,3)
    p.paint(ivory,-21,0,1.78,104,61,2)
    for(const [i,w] of [44,71,66,69].entries())p.paint(i?sea:coral,-62+w/2,14-10*i,2.2,w,i?2:5)
    p.star(gold,16,15,2.18,7)
    stub(2)
  })
}

// The instant print contains a miniature illustration of the two adults, seen
// from behind at sunset. It faces -Z so the recipient sees it as it is offered.
export function print(p:Paper) {
  p.cut(0xfff3e4,.88,rect(0,0,94,114,2.5),1)
  p.paint(0x383243,0,8,1.08,86,83,1)
  p.paint(0xd8c8b8,0,-44,1.08,63,8)
  for(let i=0;i<17;i++)p.paint(ink,i*3-24,-44,1.28,i%3?.8:1.5,6)
  p.heart(coral,24,29,1.3,11)
  p.star(gold,7,34,1.3,4)
  p.star(ivory,28,31,1.5,2.6)
  p.at([0,0,0],back,()=>{
    // Adjacent sky bands share edges. Reserve ~0.2 mm between overlapping
    // inks to avoid depth flicker at gallery camera distances.
    p.paint(0xbe6280,0,41,.31,82,14)
    p.paint(0xed846b,0,29,.31,82,10)
    p.paint(0xffaf71,0,12,.31,82,24)
    p.disc(0xffefb5,0,21,.5,13,24)
    for(const [x,y,w] of [[-30,33,15],[-21,30,6],[21,25,24],[25,30,9]])
      p.paint(0xffd498,x,y,.7,w,1.5,.6)
    p.cut(0x716184,.7,[[-41,0],[-41,11],[-30,15],[-8,2],[4,8],[13,6],[34,18],[41,15],[41,0]])
    p.paint(0x338890,0,-16,.31,82,32)
    for(const [x,y,w] of [[-30,-6,15],[28,-10,13],[30,-23,18],[-32,-17,10]])
      p.paint(0x88d4c1,x,y,.5,w,1.5)
    // Short coat, long cardigan, then curls and a hair clip.
    p.cut(sea,.7,[[-4,-32],[-3,-13],[9,-7],[23,-14],[26,-32]])
    p.paint(ivory,9,-10,.9,15,5,2)
    p.disc(ink,8,-1,1.1,10)
    p.cut(ink,1.1,[[1,2],[3,11],[7,8],[14,10],[17,7],[20,-3],[10,0]])
    p.cut(0xe15668,.9,[[-23,-32],[-20,-17],[-9,-11],[4,-17],[9,-32]])
    p.disc(0xffddbf,-9,-14,1.1,7)
    p.disc(0x723946,-9,-6,1.3,10)
    p.cut(0x723946,1.3,[[-12,-9],[-21,-14],[-24,-26],[-18,-22],[-11,-21],[-8,-10]])
    p.disc(gold,-14,-11,1.5,2)
    p.heart(coral,0,20,.7,5)
    p.heart(0xeb5d6a,0,-44,.31,6)
    for(const s of [-1,1])p.paint(0xdeac8e,s*17,-44,.31,12,1)
  })
}
