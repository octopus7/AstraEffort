// Original light transport table for the sky. Run "node art/sky-bake.mjs"
// from the game directory with ImageMagick installed. RGB channels represent
// opacity, premultiplied direct light and high-altitude ice, respectively.
import { Worker, isMainThread, workerData } from 'node:worker_threads'
import { spawnSync } from 'node:child_process'
import { availableParallelism } from 'node:os'

const width = 4096, height = width / 4
const pi = Math.PI, nthreads = Math.min(10, availableParallelism())
const clamp = x => Math.max(0, Math.min(x, 1))
const fade = x => x*x*(3-2*x)

if (isMainThread) {
  const image = new SharedArrayBuffer(width*height*3)
  await Promise.all(Array.from({ length: nthreads }, (_, offset) =>
    new Promise((resolve, reject) => {
      const worker = new Worker(new URL(import.meta.url), { workerData: { offset, image } })
      worker.on('exit', c => c === 0 ? resolve() : reject(new Error('cloud bake failed')))
      worker.on('error', reject)
    })))
  const result = spawnSync('magick', [
    '-size', width+'x'+height, '-depth', '8', 'rgb:-', '-quality', '96',
    '-define', 'webp:method=6', 'public/sky.webp'
  ], { input: new Uint8Array(image), stdio: ['pipe', 'inherit', 'inherit'] })
  if (result.error) throw result.error
  process.exitCode = result.status
} else {
  let seed = 117649
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const field = Float32Array.from({length:128**3}, () => rand()-.5)
  function noise(x,y,z) {
    const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z)
    const X = a&127, Y = (b&127)<<7, Z = (c&127)<<14
    const i = (a+1)&127, j = ((b+1)&127)<<7, k = ((c+1)&127)<<14
    const u=fade(x-a), v=fade(y-b), w=fade(z-c)
    return ((field[X+Y+Z]*(1-u) + field[i+Y+Z]*u)*(1-v) +
            (field[X+j+Z]*(1-u) + field[i+j+Z]*u)*v)*(1-w) +
           ((field[X+Y+k]*(1-u) + field[i+Y+k]*u)*(1-v) +
            (field[X+j+k]*(1-u) + field[i+j+k]*u)*v)*w
  }
  function weather(x,y,z, detail) {
    const taper = Math.abs(y-1.35)
    let f = .80*noise(x*.73,y*.94,z*.73)+.53*noise(x*1.8,y*2.1,z*1.8)
      + .24*noise(x*3.7, y*4.8,z*3.7) - .107 - taper*taper*2.7
    if (f < -.23) return 0
    f += .14*noise(x*8.4,y*8.5,z*8.4)+.085*noise(x*17.4,y*18,z*17.4)
    if (detail) f += .063*noise(x*37,y*41,z*37)+.046*noise(x*75,y*81,z*75)
      +.031*noise(x*152,y*160,z*152)
    return .22*fade(clamp(f*9))
  }
  const out = new Uint8Array(workerData.image)
  for (let row = workerData.offset; row < height; row += nthreads) {
    const elev = (1 - (row+.5)/height)*pi*.5
    const dy = Math.sin(elev), horiz = Math.cos(elev)
    const dt = Math.min(.048, .009/Math.max(.1,dy)), end = Math.min(19,1.89/dy)
    for (let col=0; col<width; col++) {
      const theta = ((col+.5)/width-.5)*2*pi
      const dx = Math.cos(theta)*horiz, dz = Math.sin(theta)*horiz
      let through=1, lit=0
      for(let t=.82/dy+dt*rand(); t<end && through>.008; t+=dt) {
        const x=t*dx+15.7, y=t*dy, z=t*dz-31.8
        const density=weather(x,y,z,true)
        if (density<=0) continue
        let optical=0, step=.027, edge=.012
        for(let h=0; h<8 && optical<4; h++) {
          optical+=weather(x+.78*edge,y+.39*edge,z-.49*edge,false)*step*28
          edge += step
          step *= 1.55
        }
        const taken=through*(1-Math.exp(-density*62*dt))
        lit+=taken*(.84*Math.exp(-optical*1.3)+.16*Math.exp(-optical*.24))
        through-=taken
      }
      const index = (row*width+col)*3
      const px=(dx+.33*dz)/(dy+.08), pz=dz/(dy+.08)
      const shear=noise(px,pz,17.1)
      const ice=noise(px*.9,pz*4+shear,12.3)+.47*noise(px*3,pz*14+shear*4,17.3)
        +.18*noise(px*9,pz*40+shear*9,19.1)+.09*noise(px*31,pz*120,27.1)
      out[index] = Math.round(255*(1-through))
      out[index+1] = Math.round(255*clamp(lit))
      out[index+2] = Math.round(255*clamp(ice+.11))
    }
  }
}
