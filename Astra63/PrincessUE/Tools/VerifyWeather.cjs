// node Tools/VerifyWeather.cjs Saved/GameWeather --size=1920x1080 --sheet
'use strict';
const path=require('node:path'), fs=require('node:fs'), sharp=require('sharp');
const assert=require('node:assert/strict');
const args=process.argv.slice(2);
const dir=path.resolve(args.find(v=>!v.startsWith('--'))||path.join(__dirname,'../Saved/Weather'));
const size=args.find(v=>v.startsWith('--size='))?.slice(7);
const seasons=['Spring','Summer','Autumn','Winter'];
const times=['Morning','Day','Sunset','Night'];
const skies=['Clear','Cloudy','Rain','Snow'];
const extras=['CalendarKO','CalendarEN','Rain1','Rain2','RainHome','Clearing','Snow1','Snow2','GardenLights','RainPortrait'];
const pathFor=name=>path.join(dir,name+'.png');
const w=640,h=360;
const windows=[[.359,.17,.428,.518],[.573,.17,.656,.518]];
const face=[[.481,.26,.519,.337]],room=[[.01,.05,.35,.86],[.66,.05,.99,.86]];
const luma=(a,i)=>.213*a[i]+.715*a[i+1]+.072*a[i+2];
function mean(areas,fn){
    let total=0,n=0;
    for(const [x0,y0,x1,y1] of areas)
        for(let y=Math.floor(y0*h);y<y1*h;y++)
            for(let x=Math.floor(x0*w);x<x1*w;x++){total+=fn(3*(y*w+x));n++}
    return total/n;
}
function change(a,b,areas=windows){
    return mean(areas,i=>(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3);
}
async function read(name){
    const file=sharp(pathFor(name));
    const m=await file.metadata();
    if(size)assert.equal(m.width+'x'+m.height,size,name+' size');
    assert(m.width*9===m.height*16,name+' framing');
    const buf=await file.resize(w,h).removeAlpha().toColourspace('srgb').raw().toBuffer();
    const brightness=mean(room,i=>luma(buf,i));
    assert(brightness>16&&brightness<242,name+' blank or overexposed');
    return buf;
}
async function main(){
    const expected=[...extras], layers=[];
    let lowest=Infinity,faceRange=[255,0],minRoom=Infinity;
    for(const [row,season] of seasons.entries()){
        for(const [hour,time] of times.entries()){
            const set=[];
            for(const [col,sky] of skies.entries()){
                const name=season+sky+time;
                expected.push(name);
                const frame=await read(name);
                const skin=mean(face,i=>luma(frame,i));
                faceRange=[Math.min(faceRange[0],skin),Math.max(faceRange[1],skin)];
                assert(skin>92&&skin<241,name+' face brightness');
                assert(mean([[.479,.502,.521,.584]],i=>Math.min(frame[i+1],frame[i+2])-frame[i])>11,name+' dress hue');
                for(const prev of set)lowest=Math.min(lowest,change(prev,frame));
                set.push(frame);
                if(args.includes('--sheet')&&hour===row){
                    const label=season+' / '+time+' / '+sky;
                    const svg='<svg width="448" height="24"><text x="10" y="17" fill="#e8dfd0" font-family="Segoe UI,sans-serif" font-size="14">'+label+'</text></svg>';
                    const left=col*448,top=row*276;
                    layers.push({input:Buffer.from(svg),left,top});
                    layers.push({input:await sharp(pathFor(name)).resize(448,252).png().toBuffer(),left,top:top+24});
                }
            }
            if(time==='Day')minRoom=Math.min(minRoom,mean(room,i=>luma(set[0],i)-luma(set[2],i)));
        }
    }
    console.log('64 views. Minimum window MAE',lowest.toFixed(2),'daylight to rain luma delta',minRoom.toFixed(2),'face luma',faceRange.map(x=>x.toFixed(1)).join(' to '));
    assert(lowest>1,'Two skies appear identical in the windows');
    assert(minRoom>5,'Daytime overcast light missing');
    const aux={};
    for(const name of extras)aux[name]=await read(name);
    for(const sky of ['Rain','Snow']){
        const a=aux[sky+'1'],b=aux[sky+'2'];
        const wet=change(a,b),wall=change(a,b,[[.011,.22,.073,.5]]);
        console.log(sky,'window vs wall MAE',wet.toFixed(3),wall.toFixed(3));
        assert(wet>.23&&wet>wall,sky+' motion missing');
    }
    assert(change(aux.CalendarKO,aux.CalendarEN,[[.34,.07,.66,.9]])>1,'No translated calendar');
    assert.deepEqual(fs.readdirSync(dir).filter(f=>/\.png$/i.test(f)).sort(),expected.map(f=>f+'.png').sort());
    if(layers.length)await sharp({create:{width:1792,height:1104,channels:3,background:'#18232c'}})
        .composite(layers).png().toFile(dir+'-Sheet.png');
    console.log('SALON_WEATHER_IMAGES_OK',expected.length);
}
main().catch(e=>{console.error(e);process.exitCode=1});
