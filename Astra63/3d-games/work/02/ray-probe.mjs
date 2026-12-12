// Observe the actual WebGL draws in Chrome. No test hooks in the game.
// The thin beam is a 0.138-metre wide rectangle. Project its two ends
// from the model-view and projection matrices sent to the GPU. Also read
// the 9x9 patch at the centre of the flash before and after that draw.
export function installRayProbe(scale=1){
  const gl=WebGL2RenderingContext.prototype
  const {getUniformLocation,uniformMatrix4fv,drawElements}=gl
  const locations=new WeakMap(),programs=new WeakMap()
  let frame={},m,p
  window.takeRays=()=>{const read=frame;frame={};return read}
  gl.getUniformLocation=function(program,name){
    const loc=getUniformLocation.apply(this,arguments)
    if(loc&&(name==='modelViewMatrix'||name==='projectionMatrix')){
      if(!programs.has(program))programs.set(program,{})
      locations.set(loc,{state:programs.get(program),name})
    }
    return loc
  }
  gl.uniformMatrix4fv=function(loc,transpose,data){
    const item=locations.get(loc)
    if(item){
      if(item.name==='projectionMatrix')item.state.projection=Array.from(data)
      // Three reuses one Float32Array for subsequent uniform uploads.
      else{m=Array.from(data);p=item.state.projection}
    }
    return uniformMatrix4fv.apply(this,arguments)
  }
  const round=x=>Math.round(x*100)/100
  const screen=t=>{
    const x=m[12]+t*m[0],y=m[13]+t*m[1],z=m[14]+t*m[2]
    return [round((1-x*p[0]/z)*innerWidth/(2*scale)),round((1+y*p[5]/z)*innerHeight/(2*scale))]
  }
  gl.drawElements=function(mode,count){
    if(count===6&&m&&p&&p[11]===-1){
      const w=Math.hypot(m[0],m[1],m[2]),h=Math.hypot(m[4],m[5],m[6])
      if(Math.abs(h-.138)<.00001){
        const origin=screen(-.5),beam=screen(.5)
        Object.assign(frame,{beam,origin,metres:w,tail:Math.round(Math.hypot(beam[0]-origin[0],beam[1]-origin[1])),beamDepth:this.isEnabled(this.DEPTH_TEST)})
      }else if(Math.abs(w-h)<.0001&&h>.715&&h<.815&&this.isEnabled(this.BLEND)&&this.getParameter(this.BLEND_DST_RGB)===this.ONE){
        const [x,y]=screen(0)
        const read=()=>{
          const pixels=new Uint8Array(9*9*4)
          this.readPixels(Math.round(x*scale*this.drawingBufferWidth/innerWidth)-4,Math.round((1-y*scale/innerHeight)*this.drawingBufferHeight)-4,9,9,this.RGBA,this.UNSIGNED_BYTE,pixels)
          return pixels
        }
        const before=read(),out=drawElements.apply(this,arguments),after=read()
        let lit=0
        for(let i=0;i<before.length;i+=4)if(after[i]+after[i+1]+after[i+2]-before[i]-before[i+1]-before[i+2]>24)lit++
        frame.flash={x,y,depth:this.isEnabled(this.DEPTH_TEST),lit}
        return out
      }
    }
    return drawElements.apply(this,arguments)
  }
}
