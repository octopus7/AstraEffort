// World +X is right and -Z is forward at the start.
// A metre of height projects 1.47 metres over level ground.
export const azimuth=.24,reach=1.47
const y=1/Math.hypot(1,reach)
export const sunlight=[reach*y*Math.sin(azimuth),y,-reach*y*Math.cos(azimuth)]
export const sunGL='vec3('+sunlight.map(n=>n.toFixed(6)).join(',')+')'
export const sunTint=0xffdfbb
