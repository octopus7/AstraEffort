// Verify the 22 season and five transition captures from -SalonReview -SalonLight. Requires sharp.
// node Tools/VerifyLight.cjs [Saved/GameSeasons] [--size=1920x1080] [--sheet]
'use strict';
const fs = require('node:fs'), path = require('node:path'), sharp = require('sharp');
const assert = require('node:assert/strict');
const saved = path.resolve(__dirname, '../Saved');
const args = process.argv.slice(2);
const input = path.resolve(args.find(a => !a.startsWith('--')) || path.join(saved, 'Seasons'));
const size = args.find(a => a.startsWith('--size='))?.slice(7);
const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
const hours = ['Morning', 'Day', 'Sunset', 'Night'];
const grid = seasons.flatMap(s => hours.map(h => s+h));
const all = [...grid, 'Calendar', 'Fire1', 'Fire2', 'Petals1', 'Petals2', 'Classic'];
const transitions = path.join(path.dirname(input),path.basename(input).replace(/Seasons$/, 'Transitions'));
const shot = id => path.join(input, id+'.png');

// Fractions of the full-body frame, with a margin around hair and dress.
// Motion metrics cover the grate and both window panes. The second region
// can include swaying leaves as well as petals and is not a particle count.
const sides = [[0,0,.39,1], [.61,0,1,1]];
const hearth = [[.79,.494,.854,.651]];
const panes = [[.36,.145,.43,.505], [.574,.148,.644,.505]];
let width, height;
const checks = [];
function expect(ok, message) { if (!ok) checks.push(message); }
function each(rects, fn) {
    for (const [x1,y1,x2,y2] of rects) {
        const left = Math.floor(width*x1), right = Math.floor(width*x2);
        const top = Math.floor(height*y1), bottom = Math.floor(height*y2);
        for (let y=top; y<bottom; ++y)
            for (let i=(y*width+left)*3, end=(y*width+right)*3; i<end; i+=3) fn(i);
    }
}
const luminance = (a,i) => .213*a[i]+.715*a[i+1]+.072*a[i+2];
function stats(pixels, rects) {
    let count=0, sum=0, energy=0, aqua=0;
    each(rects, i => {
        const lum = luminance(pixels,i);
        ++count; sum+=lum; energy+=lum*lum;
        // The review always starts in the aqua dress, bypassing user saves.
        if (Math.min(pixels[i+1],pixels[i+2]) > pixels[i]+14) ++aqua;
    });
    const mean = sum/count;
    return {mean, contrast:Math.sqrt(Math.max(0,energy/count-mean*mean)), aqua:aqua/count};
}
function difference(a,b,rects) {
    let total=0, changed=0, count=0;
    each(rects, i => {
        const e = (Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;
        ++count; total+=e;
        if (e>=16) ++changed;
    });
    return {mae:total/count, fraction:changed/count};
}

async function read(id, source=input) {
    const {data, info} = await sharp(path.join(source,id+'.png')).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true});
    if (!width) {
        width=info.width; height=info.height;
        assert(width>=960 && width*9===height*16, 'Expected 16:9 captures at 960x540 or higher');
        if (size) assert.equal(width+'x'+height,size,'Capture size');
    }
    assert(info.width===width && info.height===height && info.channels===3, id+' inconsistent dimensions');
    const whole = stats(data, [[0,0,1,1]]);
    expect(whole.contrast>14 && whole.mean>15 && whole.mean<245, id+' nearly blank');
    return data;
}

async function sheet() {
    const layers = [], w=416, h=234, label=21;
    for (const [i,id] of grid.entries()) {
        const left=(i%4)*w, top=Math.floor(i/4)*(h+label);
        const text = '<svg width="'+w+'" height="'+label+'"><text x="9" y="15" fill="#e3efff" font-family="Segoe UI,sans-serif" font-size="13">'+seasons[Math.floor(i/4)]+' / '+hours[i%4]+'</text></svg>';
        layers.push({input:Buffer.from(text), left, top});
        layers.push({input:await sharp(shot(id)).removeAlpha().resize(w,h).png().toBuffer(), left, top:top+label});
    }
    const dest=path.join(saved,path.basename(input)+'-Sheet.png');
    await sharp({create:{width:w*4,height:(h+label)*4,channels:3,background:'#1b2332'}})
        .composite(layers).png().toFile(dest);
    console.log('Sheet',dest);
}

async function verify() {
    const pngs = fs.readdirSync(input).filter(f=>/\.png$/i.test(f));
    assert.deepEqual(pngs.sort(),all.map(n=>n+'.png').sort(),'Expected exactly 22 named SalonLight screenshots');
    const faces=[], dresses=[], nights=[];
    let reference, worst=0;
    for (const season of seasons) {
        const frames=[], levels=[];
        let smallest=Infinity;
        for (const hour of hours) {
            const id=season+hour, pixels=await read(id);
            if (!reference) reference=pixels;
            const face=[[.481,.26,.519,.337]];
            const portrait=stats(pixels,face), dress=stats(pixels,[[.479,.505,.521,.588]]);
            const drift=difference(reference,pixels,face).mae;
            faces.push(portrait.mean); dresses.push(dress.aqua); worst=Math.max(worst,drift);
            expect(portrait.contrast>10 && portrait.mean>85 && dress.aqua>.35 && drift<46, id+' check center character');
            for (const prev of frames) smallest=Math.min(smallest,difference(prev,pixels,sides).mae);
            frames.push(pixels);
            levels.push(stats(pixels,sides).mean);
        }
        const darkness=levels[1]-levels[3];
        expect(darkness>10,season+' night not visibly darker than day');
        expect(smallest>1.7,season+' two time presets are too similar');
        nights.push(darkness);
        console.log(season,'background luma M/D/S/N',levels.map(v=>v.toFixed(1)).join('/'),'min pair RGB MAE',smallest.toFixed(2));
    }
    await read('Calendar');
    const classic=await read('Classic');
    expect(stats(classic,[[.468,.67,.532,.77]]).aqua>.30,'Classic framing or aqua dress');
    console.log(all.length+' PNGs',width+'x'+height,'face luma',Math.min(...faces).toFixed(1)+'–'+Math.max(...faces).toFixed(1),
        'max face MAE',worst.toFixed(2),'min aqua',(100*Math.min(...dresses)).toFixed(1)+'%','min day/night delta',Math.min(...nights).toFixed(1));
    for (const [name,rects,min] of [['Fire',hearth,.004],['Petals',panes,.0005]]) {
        const diff=difference(await read(name+'1'),await read(name+'2'),rects);
        console.log(name,'ROI MAE',diff.mae.toFixed(2),'pixels changing by >=16',(100*diff.fraction).toFixed(3)+'%');
        expect(diff.fraction>min,name+' lacks visible movement inside its region');
    }
    const levels=[];
    for (const id of ['Day','Mid','Night','Empty','Still']) {
        const pixels=await read(id,transitions);
        levels.push(stats(pixels,sides).mean);
        if(id==='Still')expect(difference(await read('WinterNight'),pixels,sides).mae<3,'Reduced motion night mismatch');
        if(id==='Empty')expect(difference(await read('WinterSunset'),pixels,sides).mae>6,'Hiding the furniture had little effect');
    }
    console.log('Winter day, transition and night luma',levels.slice(0,3).map(v=>v.toFixed(1)).join('/'));
    expect(levels[0]>levels[1]+3 && levels[1]>levels[2]+3,'Expected a visible transition between day and night');
    if (args.includes('--sheet')) await sheet();
    assert(!checks.length,checks.join('\n'));
    console.log('SALON_LIGHT_IMAGES_OK');
}
verify().catch(err => { console.error(err.message); process.exitCode=1; });
