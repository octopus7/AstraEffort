// Decode the lossless RGB pixels in Chrome's original screenshots for
// regression statistics. The source files are never re-encoded or changed.
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import assert from 'node:assert/strict'
export function pixels(file){
  const data=Buffer.isBuffer(file)?file:readFileSync(file),chunks=[]
  const width=data.readUInt32BE(16),height=data.readUInt32BE(20)
  assert.equal(width,1280);assert.equal(height,720)
  assert.deepEqual([data[24],data[25],data[28]],[8,2,0])
  for(let pos=8;pos<data.length;){
    const size=data.readUInt32BE(pos)
    if(data.toString('ascii',pos+4,pos+8)==='IDAT')chunks.push(data.subarray(pos+8,pos+8+size))
    pos+=size+12
  }
  const raw=inflateSync(Buffer.concat(chunks)),stride=3*width,result=Buffer.alloc(height*stride)
  let i=0,k=0
  for(let y=0;y<height;y++){
    const method=raw[i++]
    assert(method<=4)
    for(let j=0;j<stride;j++,i++,k++){
      const a=j>=3?result[k-3]:0,b=y>0?result[k-stride]:0,c=y>0&&j>=3?result[k-stride-3]:0
      let filter=0
      if(method===1)filter=a
      if(method===2)filter=b
      if(method===3)filter=(a+b)>>1
      if(method===4){
        const p=a+b-c,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-c)
        filter=da<=db&&da<=dc?a:db<=dc?b:c
      }
      result[k]=raw[i]+filter
    }
  }
  assert.equal(i,raw.length)
  return result
}
