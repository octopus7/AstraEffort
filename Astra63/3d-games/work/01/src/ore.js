import * as T from 'three'

// Every 16 m slab holds the clusters with a sphere of influence intersecting
// it, including the neighbours across a terrain tile boundary. One texel per
// cluster stores a world-space centre plus height and mineral family.
const width=20,depth=192
const sources=new Float32Array(width*depth*4),counts=new Uint8Array(depth)
const lookup=new T.DataTexture(sources,width,depth,T.RGBAFormat,T.FloatType)
lookup.needsUpdate=true
export const oreUniform={ores:{value:lookup}}
export function clusterLight({p,h,shards,zone}){
  const at=shards[0].apex
  const x=.55*p[0]+.45*at[0],y=p[1]+.45*h,z=.55*p[2]+.45*at[2]
  const r=12+1.65*h
  for(let k=185+Math.floor((z-r)/16);k<=185+Math.floor((z+r)/16);k++){
    const index=counts[k]++
    if(index>=width||k<0||k>=depth)throw new Error('Light grid capacity')
    sources.set([x,y,z,h+16*zone],4*(width*k+index))
  }
  lookup.needsUpdate=true
}

// Evaluate at vertices in linear colour. The source area scales with the
// square of shaft height. Soften the inverse-square law within the cluster
// and fade its contribution with a smooth finite-radius cutoff.
export const oreGL=`
  uniform highp sampler2D ores;
  varying vec3 oreLight;
  vec3 spill(vec3 point,vec3 n){
    int row=int(floor(point.z/16.))+185;
    vec3 energy=vec3(0.);
    if(row<0||row>=192)return energy;
    for(int i=0;i<20;i++){
      vec4 src=texelFetch(ores,ivec2(i,row),0);
      if(src.w==0.)break;
      vec3 q=src.xyz-point;
      float h=mod(src.w,16.),r=12.+1.65*h,d2=dot(q,q);
      if(d2>=r*r)continue;
      float zone=floor(src.w/16.);
      vec3 tint=zone<1.?vec3(.049,.73,1.):zone<2.?vec3(.067,.43,1.):
        zone<3.?vec3(1.,.192,.039):vec3(.398,.135,1.);
      float a=d2/(r*r),fade=1.-a*a;
      float area=h*h;
      float cosine=max(0.,dot(q,n)*inversesqrt(d2+.036*area)+.079);
      energy+=tint*(3.94*area*fade*fade*cosine/(d2+.14*area));
    }
    return energy;
  }
`
