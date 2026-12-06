#version 100
#ifdef GL_ES
#extension GL_OES_standard_derivatives : enable
precision highp float;
#endif
varying mediump vec4 paint;
varying mediump vec3 sunCoord;
varying mediump float grain;
varying mediump float turf;
varying mediump float depth;
varying mediump vec2 uv;
// LOCAL_SUNLIGHT
uniform sampler2D Limewash;
uniform sampler2D Oak;
uniform sampler2D Flakes;
uniform sampler2D Fieldstone;
uniform sampler2D Loam;
uniform sampler2D RootPaint;
uniform sampler2D LivingBark;
uniform sampler2D SkyOcclusion;
uniform vec4 SkyVolume; // voxel count across, slice count, bottom, voxel size
uniform float LocalAoWeight;
uniform mat4 RootProjector;
uniform float RootPaintWeight;
uniform vec3 BankTreeBase;
uniform float Reflecting;
float hash(vec2 p) {
    return fract(sin(dot(p,vec2(43.81,119.73)))*9273.9);
}
float patchNoise(vec2 p) {
    vec2 cell=floor(p), t=fract(p);
    t=t*t*(3.0-2.0*t);
    return mix(mix(hash(cell),hash(cell+vec2(1,0)),t.x),
               mix(hash(cell+vec2(0,1)),hash(cell+vec2(1,1)),t.x),t.y);
}
float skyOcclusion(vec3 world) {
    float side = SkyVolume.x;
    vec3 face = cross(dFdx(world), dFdy(world));
    vec3 normal = face / max(length(face), 0.00000001);
    world += normal * SkyVolume.w * 0.85;
    vec3 cell = vec3(world.xz / SkyVolume.w + side * 0.5,
                     (world.y - SkyVolume.z) / SkyVolume.w) - 0.5;
    vec3 bounds = vec3(side, side, SkyVolume.y) - 1.0;
    vec3 edge = min(cell, bounds - cell);
    float fade = clamp(min(min(edge.x, edge.y), edge.z), 0.0, 1.0);
    if (fade <= 0.0) return 0.0;
    float z = floor(cell.z);
    vec2 pos = (cell.xy + 0.5) / side;
    vec2 grid = vec2(8.0, ceil(SkyVolume.y / 8.0));
    vec2 a = vec2(mod(z, grid.x), floor(z / grid.x));
    vec2 b = vec2(mod(z+1.0, grid.x), floor((z+1.0) / grid.x));
    vec4 shelter = mix(texture2D(SkyOcclusion, (a + pos) / grid),
                       texture2D(SkyOcclusion, (b + pos) / grid), fract(cell.z));
    vec4 lobes = max(vec4(normal.x, -normal.x, normal.z, -normal.z), 0.0)
        + 0.25 * abs(normal.y);
    // A vertical face also receives diffuse bounce from the ground.
    float skyFraction = mix(0.43, 1.0, abs(normal.y));
    return fade * skyFraction * dot(shelter, lobes) / max(dot(lobes, vec4(1.0)), 0.0001);
}
// All patterns are anchored in face coordinates (metres). The damp line is
// measured from the surrounding land rather than from the building origin.
vec3 buildingSurface(vec3 base,vec2 p,float h,float finish) {
    float broad=patchNoise(p*2.7);
    float broken=patchNoise(p*11.0+1.8*broad);
    float pores=patchNoise(p*48.0);
    vec3 color=base;
    if(finish<1.5) {
        vec2 tiled=1.0-abs(mod(p*0.81+vec2(0.23,0.71),2.0)-1.0);
        vec3 trowel=texture2D(Limewash,tiled).rgb;
        float relief=dot(trowel,vec3(0.27,0.56,0.17))-0.82;
        color*=1.036+0.85*relief;
        float wash=0.59*broad+0.29*broken+0.12*pores;
        color*=0.93+0.13*wash;
        float thin=smoothstep(0.54,0.73,wash);
        color=mix(color,base*vec3(0.84,0.74,0.66),thin*0.24);
        // Moisture lifts paint in connected islands. A narrow bright torn edge
        // borders coarser, warmer mineral render underneath.
        float crust=0.59*patchNoise(p*3.3+vec2(8.0,2.0))+0.25*patchNoise(p*13.2)+0.16*pores;
        float threshold=0.66+0.11*smoothstep(0.12,1.42,h);
        float wear=crust-threshold;
        float curled=smoothstep(-0.024,-0.009,wear)*(1.0-smoothstep(-0.009,0.001,wear));
        vec3 backing=base*vec3(0.80,0.68,0.55)*(0.82+0.22*broken+0.15*pores);
        color=mix(color,backing,smoothstep(-0.002,0.015,wear));
        color+=curled*vec3(0.073,0.058,0.039);
    } else if(finish<2.5) {
        vec2 uvOak=1.0-abs(mod(p*vec2(1.12,0.67)+vec2(0.19,0.35),2.0)-1.0);
        vec3 oak=texture2D(Oak,uvOak).rgb;
        float poresOak=dot(oak,vec3(0.31,0.57,0.12));
        float fiber=patchNoise(vec2(p.x*74.0+broad*3.4,p.y*3.5));
        float split=smoothstep(0.67,0.91,fiber)*smoothstep(0.33,0.68,broken);
        color*=1.035+0.10*(broad-0.5)+0.09*(fiber-0.5)+0.82*(poresOak-0.65)-0.11*split;
    } else if(finish<3.5) {
        vec2 stoneUV=1.0-abs(mod(p*1.36+vec2(0.14,0.48),2.0)-1.0);
        vec3 mineral=texture2D(Fieldstone,stoneUV).rgb;
        color*=0.995+0.12*(broken-0.5)+0.10*(broad-0.5)+1.06*(dot(mineral,vec3(0.29,0.56,0.15))-0.67);
        color+=0.20*(mineral-mineral.g);
        color+=vec3(0.045,0.040,0.030)*smoothstep(0.73,0.90,pores);
    } else if(finish<4.5) {
        color*=0.93+0.10*broad+0.05*broken;
    } else {
        float rings=length((p+vec2(0.024,0.06))*vec2(0.87,1.0));
        color*=0.89+0.06*sin(rings*360.0+1.5*broken)+0.11*broken;
    }
    float worldY=sunCoord.z*255.0/28.0-1.0;
    vec2 site=(sunCoord.xy-0.5)*32.0-vec2(0.64,-0.38)*worldY;
    vec2 deposit=vec2(site.x+0.72*site.y,worldY);
    float splashHeight=0.19+0.39*patchNoise(vec2(deposit.x*2.4,4.3))+0.16*broken;
    float stain=1.0-smoothstep(0.02,splashHeight+0.15,h+0.10*(pores-0.5));
    float mud=stain*(0.43+0.34*broken);
    color=mix(color,color*vec3(0.63,0.52,0.43)+vec3(0.045,0.028,0.012),mud);
    float damp=(1.0-smoothstep(0.08,0.47,h))*(0.55+0.45*patchNoise(vec2(deposit.x*1.7,1.8)));
    float habitat=damp*(0.42+0.58*patchNoise(deposit*5.0+7.0))+0.31*broken+0.09*pores;
    float moss=smoothstep(0.68,0.84,habitat);
    vec3 olive=mix(color*vec3(0.66,0.74,0.50),vec3(0.34,0.385,0.235),0.43);
    return mix(color,olive*(0.80+0.32*pores),moss*0.82);
}
// Jitter and rotate each stone independently. The same deposit extends through
// the waterline, so the underwater pattern stays fixed when the current moves.
vec3 gravel(vec2 pos,vec3 sand,float coverage) {
    vec2 grid=pos*vec2(5.28,7.04);
    grid+=0.21*vec2(sin(pos.y*5.1+pos.x),cos(pos.x*4.4));
    vec2 cell=floor(grid), local=fract(grid);
    float best=2.0, tone=0.0, light=0.0;
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
        vec2 offset=vec2(float(i),float(j));
        vec2 id=cell+offset;
        float seed=hash(id);
        vec2 d=local-offset-0.18-0.64*vec2(seed,hash(id+9.1));
        float turn=hash(id+1.2)*3.14;
        d=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*d;
        vec2 q=d*vec2(1.0,1.30+0.73*seed)/(0.22+0.44*hash(id+3.3));
        vec2 square=abs(q);
        float radius=mix(length(q),max(square.x,square.y)+0.23*min(square.x,square.y),0.62*hash(id-2.3));
        radius+=0.035*sin(q.x*5.+q.y*4.+seed*8.);
        if(radius<best){best=radius;tone=seed;light=clamp(0.64-0.36*q.x+0.26*q.y,0.0,1.0);}
    }
    float island=0.70+0.22*sin(pos.x*2.2+sin(pos.y*3.2))+0.08*cos(pos.y*4.3);
    float edge=smoothstep(0.10,0.75,coverage)*island;
    vec3 stone=mix(vec3(0.57,0.51,0.46),vec3(0.90,0.78,0.61),tone);
    stone=mix(stone,vec3(0.74,0.58,0.52),0.43*smoothstep(0.3,0.6,sin(tone*21.)));
    stone*=0.79+0.27*light+0.046*(1.-smoothstep(0.38,0.88,best));
    vec3 base=sand*(1.0-0.14*edge*(1.0-smoothstep(0.78,1.18,best)));
    return mix(base,stone,edge*(1.0-smoothstep(0.76,1.00,best)));
}
void main() {
    if(grain < -11.5) {
        vec3 ray=normalize(vec3(uv.x,depth,uv.y));
        float height=clamp(ray.y,0.0,1.0);
        vec3 sky=mix(vec3(0.84,0.88,0.83),vec3(0.43,0.70,0.86),smoothstep(-0.06,0.63,height));
        vec2 dome=ray.xz/(0.32+height)*1.96;
        float broad=patchNoise(dome*2.22+vec2(2.8,1.3));
        float tuft=0.62*broad+0.24*patchNoise(dome*5.3)+0.14*patchNoise(dome*13.7);
        float cloud=smoothstep(0.53,0.65,tuft)*smoothstep(0.018,0.15,height);
        vec3 vapor=mix(vec3(0.79,0.84,0.85),vec3(1.0,0.965,0.88),smoothstep(0.49,0.72,tuft));
        gl_FragColor=vec4(mix(sky,vapor,cloud*0.80),1.0);
        return;
    }
    if(Reflecting>0.5 && sunCoord.z<1.006*28.0/255.0) discard;
    float visibility=sunVisibility(sunCoord.xy,sunCoord.z*255.0/28.0-1.);
    vec3 color=paint.rgb;
    if(grain< -10.5) {
        float elevation=sunCoord.z*255.0/28.0-1.;
        float low=1.-smoothstep(-0.015,0.33,elevation);
        float curl=patchNoise(vec2(uv.x*5.7,uv.y*1.3));
        float fiber=patchNoise(vec2(uv.x*78.+curl*3.8+sin(uv.y*3.2)*0.81,uv.y*2.8));
        float seam=smoothstep(0.57,0.88,fiber)*(0.39+0.61*patchNoise(uv*vec2(24.3,4.3)));
        color*=1.05-0.27*seam+0.13*(curl-0.5);
        color+=vec3(0.045,0.033,0.018)*smoothstep(0.22,0.39,fiber)*(1.-smoothstep(0.40,0.54,fiber));
        color=mix(color,color*vec3(0.78,0.76,0.78),low);
    } else if(grain< -9.5) {
        float level=sunCoord.z*255.0/28.0-1.;
        vec2 site=(sunCoord.xy-0.5)*32.0-vec2(0.64,-0.38)*level;
        vec2 grainUV=1.-abs(mod(uv*1.22,2.)-1.);
        vec3 rock=texture2D(Fieldstone,grainUV).rgb;
        float strata=level*32.+site.x*3.1+site.y*1.5+patchNoise(site*3.6)*1.7;
        float split=smoothstep(0.57,0.99,sin(strata))*(1.-smoothstep(0.18,0.86,depth));
        color*=1.08+0.90*(rock.g-0.67)-0.19*split;
        float lichen=patchNoise(site*2.8+uv*0.64)*0.60+patchNoise(site*9.)*0.27+patchNoise(site*29.)*0.13;
        float mat=smoothstep(0.39,0.61,lichen+0.17*(depth-0.7))*smoothstep(0.53,0.94,depth);
        color=mix(color,color*vec3(0.73,0.91,0.47)+vec3(0.05,0.05,0.009),mat*0.85);
    } else if(grain< -8.5) {
        float rib=1.-smoothstep(0.012,0.042,abs(uv.x));
        float branch=abs(fract(uv.y*5.2-abs(uv.x)*1.34+0.5)-0.5);
        float vein=(1.-smoothstep(0.012,0.058,branch))*(1.-abs(uv.x));
        color*=0.98+0.055*patchNoise(uv*vec2(3.1,8.6));
        color+=vec3(0.060,0.049,0.010)*(rib*0.80+0.42*vein);
    } else if(grain< -7.5) {
        vec3 bark=texture2D(LivingBark,uv).rgb;
        float plate=dot(bark,vec3(0.30,0.55,0.15))-0.51;
        color*=1.0+1.62*plate;
        color=mix(color, bark*dot(color,vec3(0.30,0.55,0.15))/max(0.15,plate+0.51),0.38);
    } else if(grain< -6.5) {
        vec2 rockUV=1.0-abs(mod(uv*1.75,2.0)-1.0);
        vec3 mineral=texture2D(Fieldstone,rockUV).rgb;
        float level=sunCoord.z*255.0/28.0-1.0;
        float damp=1.0-smoothstep(-0.01,0.15,level-turf+0.043*patchNoise(uv*27.));
        float vein=patchNoise(uv*2.1+mineral.r*0.32);
        float grains=patchNoise(uv*24.);
        float band=sin(uv.x*8.2+uv.y*6.8+vein*5.8);
        color*=0.94+0.83*(mineral.g-0.65)+0.20*(vein-0.5)+0.058*(grains-0.5);
        color+=vec3(0.056,0.048,0.035)*smoothstep(0.80,0.98,band)*smoothstep(0.35,0.74,vein);
        color=mix(color,color*vec3(0.76,0.78,0.80),damp);
        color+=vec3(0.032,0.044,0.052)*damp*smoothstep(0.39,0.92,depth);
    } else if(grain< -5.5) {
        vec4 flake=texture2D(Flakes,uv);
        if(flake.a<0.20) discard;
        float worldY=sunCoord.z*255.0/28.0-1.0;
        float worldX=(sunCoord.x-0.5)*32.0-0.64*worldY;
        vec3 background=buildingSurface(color,vec2(worldX,worldY),depth,1.0);
        color=mix(background,color*(0.19+0.84*flake.rgb),flake.a);
    } else if(grain< -0.5) color=buildingSurface(color,uv,depth,-grain);
    if(grain>0.1 && grain<0.49) {
        float meadow=0.65*patchNoise(uv*vec2(0.84,1.35))+0.35*patchNoise(uv*vec2(3.1,4.7));
        float brush=patchNoise(uv*vec2(7.3,11.4)+vec2(0.7*meadow,0.));
        color*=1.+(meadow-0.51)*mix(0.26,0.055,depth)+(brush-0.5)*0.048*(1.-depth);
    }
    if (grain>0.5) {
        vec2 soilUV=1.0-abs(mod(uv*0.61+vec2(0.31,0.17),2.0)-1.0);
        vec3 earth=texture2D(Loam,soilUV).rgb;
        float drybrush=dot(earth,vec3(0.28,0.56,0.16))-0.65;
        color*=1.0+drybrush*mix(0.88,0.25,turf);
        vec2 cell=floor(uv*29.0);
        float seed=fract(sin(dot(cell,vec2(53.7,131.3)))*4231.1);
        vec2 fleck=fract(uv*29.0)-vec2(0.27+0.38*seed,0.48);
        float grit=(1.0-smoothstep(0.13,0.24,length(fleck*vec2(0.8,1.3))))*smoothstep(0.48,0.85,seed);
        color*=1.0+0.020*sin(uv.x*13.2+sin(uv.y*21.8))*cos(uv.y*12.2)+grit*(seed-0.72)*0.24;
        if(grain>1.01) color=gravel(uv,color,grain-1.0);
        if(depth>0.01) {
            float h=sunCoord.z*255.0/28.0-1.0;
            float seam=h*25.0+1.4*sin(uv.x*2.1)+0.6*sin(uv.x*5.3+h*3.8);
            float bedding=smoothstep(0.47,0.96,sin(seam))*smoothstep(-0.2,0.8,cos(uv.x*3.2+h));
            color*=1.0+depth*(0.032*cos(uv.x*11.0+h*19.0)-0.12*bedding);
        }
    }
    vec3 bounce=color*vec3(0.71,0.755,0.82)+vec3(0.029,0.029,0.032);
    color=mix(bounce,color,visibility);
    float elevation=sunCoord.z*255.0/28.0-1.;
    vec2 local=sunCoord.xy-vec2(0.64,-0.38)*elevation/32.;
    vec3 lightLoss = vec3(0.0);
    if(all(greaterThan(local,vec2(0.18))) && all(lessThan(local,vec2(0.82)))) {
        vec2 contact=texture2D(CanopyShadow,local).ba;
        float clearance=elevation-(contact.y*5.-1.5);
        float occlusion=contact.x*(1.-smoothstep(0.015,0.69,clearance));
        lightLoss = occlusion * vec3(0.51,0.49,0.46);
    }
    color *= 1.0 - lightLoss;
    // Restrain colour in contact shadows and give sunlit chalk, foliage and
    // sand the warm high values of the painted reference.
    float lightness=dot(color,vec3(0.213,0.715,0.072));
    float daylight=smoothstep(0.31,0.82,lightness);
    float exposed=0.43+0.57*visibility;
    color=mix(vec3(lightness),color,0.98+0.19*daylight*exposed);
    color+=vec3(0.124,0.111,0.081)*daylight*exposed;
    if (LocalAoWeight > 0.0) {
        vec2 groundPos = (local - 0.5) * 32.0;
        float shelter = skyOcclusion(vec3(groundPos.x, elevation, groundPos.y));
        float skyShare = mix(0.15, 0.54, 1.0 - visibility);
        vec3 skyLoss = shelter * skyShare * vec3(0.68, 0.61, 0.54);
        // Only the portion of skylight not already removed by ground contact.
        color *= (1.0 - max(lightLoss, skyLoss)) / (1.0 - lightLoss);
    }
    vec2 site=abs((local-0.5)*32.);
    float aerial=smoothstep(14.,57.,max(site.x,site.y));
    color=mix(color,vec3(0.63,0.76,0.78),0.65*aerial);
    bool root = grain < -10.5;
    bool soil = grain >= 1.0 && turf < 0.85;
    vec2 ground = (local-0.5)*32.;
    vec2 fromOak = ground-BankTreeBase.xz;
    float radius = length(fromOak);
    float rise = elevation-BankTreeBase.y;
    bool trunk = abs(grain+8.)<0.1 && radius<1.55;
    // Both meshes traverse this collar. Sample the same grain and light field
    // across their intersection, then recover their individual finishes.
    float collar = (1.-smoothstep(0.48,1.48,radius))*(1.-smoothstep(0.68,1.65,rise));
    if ((root || trunk) && collar>0.) {
        vec2 outward = fromOak/max(radius,0.001);
        vec2 barkUV = vec2(atan(outward.y,outward.x)/3.141593, (rise-radius*0.65)/1.25);
        vec3 oak = texture2D(LivingBark,barkUV).rgb;
        float sideLight = 0.88 + 0.14*dot(outward,vec2(-0.85,0.53));
        vec3 common = oak*vec3(1.13,0.95,0.79)*sideLight*(0.83+0.17*visibility);
        color = mix(color,common,collar);
    }
    vec2 extent = abs(ground-vec2(6.48,0.25));
    if ((root || soil || trunk) && RootPaintWeight > 0.0 && extent.x<4.1 && extent.y<1.95) {
        vec4 clip = RootProjector*vec4(ground.x,elevation,ground.y,1.);
        if (clip.w > 0.0) {
            vec2 st = vec2(0.5) + vec2(0.5,-0.5)*clip.xy/clip.w;
            vec2 edge = min(st,1.-st);
            float mask = smoothstep(0.,0.055,min(edge.x,edge.y));
            mask *= (1.-smoothstep(3.6,4.1,extent.x))*(1.-smoothstep(1.55,1.95,extent.y));
            float bank = smoothstep(0.29,0.43,st.y)*(1.-smoothstep(0.65,0.76,st.y));
            float weight = (root || trunk) ? 0.96 : 0.82*bank*(1.-smoothstep(0.12,0.85,turf));
            if (trunk) weight *= 1.-smoothstep(0.55,1.40,rise);
            if (root || trunk) weight *= 1.-collar;
            color = mix(color,texture2D(RootPaint,clamp(st,0.,1.)).rgb,RootPaintWeight*mask*weight);
        }
    }
    gl_FragColor=vec4(color,1);
}
