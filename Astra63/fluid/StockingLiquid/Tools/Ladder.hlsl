// Shared with FFabric::InOpening. q is in the relaxed surface frame.
// A run follows the wales before adjacent loops unzip.
float2 rel=Tex.xy-Opening.xy;
rel.x-=round(rel.x);
float2 q=rel*float2(58.,96.);
float waver=.060*sin(q.y*2.9)+.037*sin(q.y*8.1+.60)+.016*sin(q.y*29.);
float2 centered=float2(q.x-waver,q.y*.625);
float neck=abs(centered.y)/max(.001,Opening.z);
float taper=1.-.22*saturate(neck*neck);
float runDistance=length(centered*float2(1./taper,1.))-Opening.z;
float opened=step(.001,Opening.z);
float runRow=rel.y*1536.*.43;
float rowID=floor(runRow);
float disorder=frac(sin(rowID*153.47+17.)*179.31);
float bends=sin(q.x*(2.+.56*disorder)+rowID*2.32)*.17+.13*disorder;
float filamentDistance=abs(frac(runRow+bends)-.5);
float antialias=clamp(fwidth(runRow)*.58,.018,.46);
float coreWidth=.055+.05*disorder;
float crossing=1.-smoothstep(coreWidth-antialias,coreWidth+antialias,filamentDistance);
float bridge=smoothstep(.5,1.,disorder);
float fray=1.-smoothstep(.0,.48+1.06*disorder,-runDistance);
float strings=crossing*max(fray,bridge);
float interior=opened*step(runDistance,0.);
