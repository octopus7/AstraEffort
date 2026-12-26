import * as THREE from 'three';

// 흙길 직선. One 4 x 4 m tile, repeat every 4 m along X. The cut faces
// meet at x=±2 with y=0. The 3 m tread runs from z=-1.5 to z=+1.5.
// The top datum is y=0. Wheel ruts are below it and verge plants grow above.
export const view = [0.51, 1.22, 1];

const {sin,cos,PI,pow,sqrt,min,max,abs,floor,exp} = Math;
const tau=2*PI;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=x=>min(1,max(0,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const tone=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);
const blend=(a,b,t)=>tone(a).lerp(tone(b),t);

function stream(seed) {
    return ()=> {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        return seed/4294967296;
    };
}

// A periodic, low-frequency colour wash with a few hand-sized earth clods.
function fields() {
    const rnd=stream(30566), table=Float32Array.from({length:64*64},()=>rnd()-.5);
    function noise(x,z,n,m=n) {
        const u=(x+2)*n*.25,v=(z+2)*m*.25, i=floor(u),j=floor(v);
        const du=smooth(u-i),dv=smooth(v-j);
        const a=((i%n)+n)%n,b=((j%m)+m)%m,c=(a+1)%n,d=(b+1)%m;
        return lerp(lerp(table[a+b*64],table[c+b*64],du),
            lerp(table[a+d*64],table[c+d*64],du),dv);
    }
    const edgeFade=x=>smooth((1.935-abs(x))/.423);
    function edge(x,z) {
        const s=z<0?-1:1;
        return 1.5+edgeFade(x)*(.072*sin(x*4.712+s*.64)
            +.167*noise(x,z,9,4)+.093*noise(x,z,20,16)+.052*noise(x,z,46,30));
    }
    function rut(x,sign) {
        return sign*.755+edgeFade(x)*(.045*sin(x*3.1+.57*sign)+
            .023*sin(x*6.28+sign*1.84)+.036*noise(x,sign,11));
    }
    function level(x,z) {
        const q=abs(z), rim=edge(x,z), fade=edgeFade(x)*smooth((1.956-q)/.235);
        const t=abs(z-rut(x,z<0?-1:1));
        const depression=.027*exp(-t*t/.0125)+.008*exp(-t*t/.055);
        const gutter=.017*exp(-pow((q-rim)*7.2,2));
        const undulation=.009*noise(x,z,13)+.013*noise(x,z,6)+.006*noise(x,z,31);
        return -fade*max(.001,.0115+depression+gutter+undulation);
    }
    return {noise,edge,rut,level};
}

function surfaceArt({noise,edge,rut}) {
    const rnd=stream(68415), canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    const field=document.createElement('canvas');
    const size=384;
    field.width=field.height=size;
    const small=field.getContext('2d'), data=small.createImageData(size,size);
    for(let j=0;j<size;j++) {
        const z=(j+.5)/size*4-2, side=z<0?-1:1;
        for(let i=0;i<size;i++) {
            const x=(i+.5)/size*4-2, q=abs(z), k=(i+j*size)*4;
            const a=noise(x,z,4,6), b=noise(x,z,9,15), c=noise(x,z,19,31), d=noise(x,z,56);
            const t=z-rut(x,side)+.032*c+.022*d;
            const wheel=exp(-pow(t*5.92,2)), drag=exp(-pow(t*9.4,2));
            const lip=exp(-pow((t-.117)*21,2))-exp(-pow((t+.107)*22,2));
            const shoulder=q-edge(x,z);
            const light=a*20+b*17+c*13+d*7;
            const pasture=smooth((shoulder+.048+d*.08)*8.5);
            const gravel=smooth((q-.91)*2.64);
            const verge=exp(-pow((shoulder+.012)*9,2));
            const clay=light+lip*13-wheel*37+drag*16-gravel*16-verge*17;
            const moss=light*1.33+b*14+smooth((q-1.54)*3.2)*11-verge*35;
            const dry=pow(1-wheel,2)*smooth((.484-q)*2.8);
            data.data[k]=lerp(194+clay+dry*5,112+moss,pasture);
            data.data[k+1]=lerp(132+clay*.86+dry*10,137+moss,pasture);
            data.data[k+2]=lerp(73+clay*.56+dry*5,52+moss*.54,pasture);
            data.data[k+3]=255;
        }
    }
    small.putImageData(data,0,0);
    ctx.drawImage(field,0,0,1024,1024);
    ctx.setTransform(256,0,0,256,512,512);
    function polygon(path,c,opacity=1) {
        ctx.fillStyle=c; ctx.globalAlpha=opacity;
        ctx.beginPath();
        for(const [x,z] of path)ctx.lineTo(x,z);
        ctx.closePath();ctx.fill();
    }
    function tile(points,c,a) {
        polygon(points,c,a);
        if(points.some(([x])=>abs(x)>2)) {
            const shift=points[0][0]>0?-4:4;
            polygon(points.map(([x,z])=>[x+shift,z]),c,a);
        }
        if(points.some(([,z])=>abs(z)>2)) {
            const shift=points[0][1]>0?-4:4;
            polygon(points.map(([x,z])=>[x,z+shift]),c,a);
        }
    }
    // Rounded dry-brush marks. Their scale opens up on the smoother tread.
    for(let i=0;i<950;i++) {
        const x=rnd()*4-2,z=rnd()*4-2,lawn=abs(z)>edge(x,z);
        const a=.017+pow(rnd(),2)*.197,b=(.27+rnd()*.51)*a;
        const contour=[];
        for(let j=0;j<9;j++) {
            const angle=tau*j/9, radius=.65+.53*rnd();
            contour.push([x+cos(angle)*a*radius,z+sin(angle)*b*radius]);
        }
        const c=lawn?(rnd()>.4?'#c1cb5f':'#1c472c'):(rnd()>.44?'#f7c481':'#814022');
        tile(contour,c,.044+.095*rnd());
    }
    // Broken wheel impressions. Each stroke also follows the lateral sway.
    for(const side of [-1,1])for(let i=0;i<99;i++) {
        const x=rnd()*4-2, len=.085+pow(rnd(),2)*.67, delta=rnd()*.314-.157, w=.0026+.018*rnd();
        const pts=[];
        for(let j=0;j<=18;j++) {
            const f=1-abs(1-j/9), xx=x+len*f;
            const zz=rut(xx>2?xx-4:xx,side)+delta+(j<=9?-1:1)*w*sin(PI*f)*(.7+.41*rnd());
            pts.push([xx,zz]);
        }
        tile(pts,delta<0?'#623b2c':rnd()>.47?'#ffe1a3':'#6a301e',.067+.162*rnd());
    }
    for(let i=0;i<835;i++) {
        const x=rnd()*4-2,z=rnd()*4-2,s=.004+.023*pow(rnd(),2.2);
        const lawn=abs(z)>edge(x,z);
        if(lawn) {
            const h=.013+.047*rnd();
            tile([[x-.007,z],[x+.005,z+.008],[x+h,z-.027],[x+.009,z+.001],
                [x+h*.22,z-h]],rnd()>.4?'#d7df66':'#26552b',.26+.16*rnd());
        } else {
            const path=[[x-s,z],[x-.44*s,z-.67*s],[x+.25*s,z-.68*s],[x+s,z],[x+.26*s,z+.56*s],[x-.71*s,z+.42*s]];
            tile(path,'#74351e',.35);
            tile(path.map(([a,b])=>[a+s*.13,b-s*.34]),rnd()>.28?'#f8cb82':'#b67d51',.58);
        }
    }
    // Short cracks in the dry clay.
    for(let i=0;i<32;i++) {
        const x=rnd()*3.25-1.66, z=rnd()*2.58-1.29, a=rnd()*tau;
        const line=[[x,z]];
        for(let j=0;j<4;j++) {
            const last=line[j], t=a+rnd()*1.72-.86;
            line.push([last[0]+(.025+rnd()*.056)*cos(t),last[1]+(.025+rnd()*.066)*sin(t)]);
        }
        const crack=line.concat(line.slice(1,4).reverse().map(([x,z])=>[x-.007*sin(a),z+.007*cos(a)]));
        polygon(crack.map(([x,z])=>[x,z+.006]),'#fcd099',.4);
        polygon(crack,'#6b301b',.45);
    }
    // A few shallow crescent-shaped hoof scuffs in the central strip.
    for (const [x,z,angle] of [[-1.51,.132,-.19],[-1.01,-.135,-.116],[-.34,.067,.096],
        [.168,-.17,.201],[.81,.14,.056],[1.308,-.118,.21]]) {
        const curl=[];
        for(let i=0;i<=22;i++) {
            const a=angle+2.21*(1-abs(1-i/11))*2-2.21;
            const r=i<=11?.069:.046;
            curl.push([x+r*cos(a),z+.94*r*sin(a)]);
        }
        polygon(curl.map(([x,z])=>[x,z+.01]),'#f7cb8c',.47);
        polygon(curl,'#713d1e',.39);
    }
    // Scuffed soil where a stone or tuft breaks through the surface.
    function bed(x,z,r,s) {
        const path=[];
        for(let j=0;j<10;j++)path.push([x+1.16*r*cos(j*tau/10),z+s*1.16*sin(j*tau/10)]);
        polygon(path,abs(z)>edge(x,z)?'#364822':'#763f26',.28);
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping; map.anisotropy=4;
    return {map,bed};
}

function batch(name,roughness=.95,flat=true,map=null,twoSided=false) {
    const position=[],colors=[],uv=[],index=[];
    function point(x,y,z,c,u=(x+2)/4,v=(2-z)/4) {
        position.push(x,y,z);colors.push(c.r,c.g,c.b);uv.push(u,v);
        return position.length/3-1;
    }
    function tri(a,b,c){index.push(a,b,c);}
    function quad(a,b,c,d){tri(a,b,c);tri(a,c,d);}
    function finish(group) {
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.setIndex(index); g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({name,roughness,flatShading:flat,map,vertexColors:true,
            side:twoSided?THREE.DoubleSide:THREE.FrontSide});
        const mesh=new THREE.Mesh(g,m);
        mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
    }
    return {point,tri,quad,finish};
}

export function createProp() {
    const group=new THREE.Group(); group.name='흙길 직선';
    const terrain=fields(), {map,bed}=surfaceArt(terrain), rnd=stream(305);
    const land=batch('Cart track · ochre loam and worn turf',.95,false,map);
    const cut=batch('Soil cut · clay beneath the sod');
    const grit=batch('Road gravel · weathered shale and river stone');
    const sod=batch('Verge grass · meadow greens and dry tips',.89,false,null,true);
    const X=40,Z=56;
    const field=[];
    for(let i=0;i<=X;i++) {
        const row=[];
        for(let j=0;j<=Z;j++) {
            const x=i*4/X-2,z=j*4/Z-2,y=terrain.level(x,z);
            row.push(land.point(x,y,z,tone(0xfaf7ee)));
            if(i&&j) land.quad(field[i-1][j-1],field[i-1][j],row[j],row[j-1]);
        }
        field.push(row);
    }
    // Close the soil volume below the travel surface. Each matched side
    // has a flat top edge, so neighbouring instances never leave light gaps.
    const perimeter=[];
    for(let i=0;i<X;i++) perimeter.push([-2+4*i/X,2]);
    for(let j=0;j<Z;j++) perimeter.push([2,2-4*j/Z]);
    for(let i=0;i<X;i++) perimeter.push([2-4*i/X,-2]);
    for(let j=0;j<Z;j++) perimeter.push([-2,-2+4*j/Z]);
    const center=cut.point(0,-.105,0,tone(0x653720));
    let prev;
    for(const [x,z] of [...perimeter,perimeter[0]]) {
        const v=.925+rnd()*.106;
        const top=abs(z)>1.5?0x597036:0xbc7a41;
        const row=[cut.point(x,-.105,z,tone(0x653720,v)),cut.point(x,-.031-.024*rnd(),z,tone(0x945431,v)),
            cut.point(x,-.013,z,tone(0x825128,v)),cut.point(x,0,z,tone(top,v))];
        if(prev) {
            for(let j=0;j<3;j++)cut.quad(prev[j],row[j],row[j+1],prev[j+1]);
            cut.tri(center,row[0],prev[0]);
        }
        prev=row;
    }
    // Embedded irregular stone flakes with a chipped rim.
    function stone(x,z,r) {
        const s=r*(.56+rnd()*.47), h=.42*r, y=terrain.level(x,z);
        if(abs(x)>1.99-r || abs(z)>1.99-s)return;
        bed(x,z,r,s);
        const n=5+floor(rnd()*3), angle=rnd()*tau;
        const c=[0x9f8061,0x987255,0xb28e72,0xce9d65,0x948779,0xa99073][floor(rnd()*6)];
        const profile=Array.from({length:n},(_,i)=>{
            const a=tau*i/n+angle;
            return [cos(a)*(.8+.29*rnd()),-sin(a)*(.81+.29*rnd()),.69+.32*rnd()];
        });
        let prior=null;
        const rings=r>.05?[[.86,-.6,.49],[1,.29,.73],[.67,.81,1.18]]:[[1,-.55,.68],[.77,.74,1.02]];
        for(const [f,t,b] of rings) {
            const ring=profile.map(([a,bz,k])=>grit.point(x+r*(f*a+t*.14),y+h*t*k,z+s*bz*f,tone(c,b*k)));
            if(prior)for(let j=0;j<n;j++) {
                const k=(j+1)%n;
                grit.quad(prior[j],prior[k],ring[k],ring[j]);
            }
            prior=ring;
        }
        const top=grit.point(x+.09*r,y+h,z+s*.093,tone(c,1.25));
        for(let j=0;j<n;j++)grit.tri(top,prior[j],prior[(j+1)%n]);
    }
    for(const side of [-1,1]) {
        for(let i=0;i<12;i++) {
            const x=rnd()*3.65-1.826,z=side*(1.18+.49*rnd());
            stone(x,z,.047+.097*rnd());
            for(let j=0;j<4;j++)stone(x+(rnd()-.5)*.52,z+(rnd()-.5)*.348,.018+.036*rnd());
        }
    }
    for(let i=0;i<53;i++) {
        const x=rnd()*3.9-1.95,z=rnd()*2.75-1.375;
        stone(x,z,.014+pow(rnd(),2)*.057);
    }
    function clump(x,z,h,tones) {
        const count=5+floor(4*rnd()), angle=rnd()*tau;
        const y=terrain.level(x,z);
        if(abs(x)+h*.91>1.998||abs(z)+h*.91>1.998)return;
        bed(x,z,h*.38,h*.29);
        for(let j=0;j<count;j++) {
            const a=angle+j*2.399,b=a+rnd()*.76-.38;
            const reach=h*(.48+.6*rnd()),width=h*(.081+rnd()*.083);
            const side=h*(.2+.41*rnd()), u=x+side*.36*cos(a), v=z+side*.36*sin(a);
            const start=tone(tones[0],.71+rnd()*.28), tip=tone(tones[1],.85+rnd()*.3);
            const middle=blend(start,tip,.59);
            const l=sod.point(u-width*sin(b),y-.012,v+width*cos(b),start);
            const r=sod.point(u+width*sin(b),y-.012,v-width*cos(b),start);
            const p=sod.point(u+side*.42*cos(a)-width*.71*sin(b),y+reach*.6,v+side*.42*sin(a)+width*.71*cos(b),middle);
            const q=sod.point(u+side*.42*cos(a)+width*.71*sin(b),y+reach*.6,v+side*.42*sin(a)-width*.71*cos(b),middle);
            const top=sod.point(u+side*cos(a),y+reach,v+side*sin(a),tip);
            if(h<.115) {
                sod.quad(l,r,q,p);sod.tri(p,q,top);
            } else {
                const k=sod.point(u+side*.26*cos(a),y+reach*.44,v+side*.26*sin(a),middle);
                sod.tri(l,r,k);sod.tri(l,k,p);sod.tri(k,r,q);sod.tri(p,k,top);sod.tri(k,q,top);
            }
        }
    }
    const leaves=[[0x365726,0xa5b73f],[0x425a28,0xd9c654],[0x224d33,0x79a53f],[0x51662c,0xc3c93b]];
    for(const side of [-1,1]) {
        for(let j=0;j<38;j++) {
            const x=rnd()*3.9-1.95,z=side*(1.405+.515*rnd());
            const h=.064+.139*pow(rnd(),1.52);
            clump(x,z,h,leaves[floor(4*rnd())]);
            clump(x+.116,z-.075*side,h*.63,leaves[floor(4*rnd())]);
        }
    }
    for(let j=0;j<16;j++) {
        const x=rnd()*3.87-1.935, z=(j%2?1:-1)*(1.18+.17*rnd());
        clump(x,z,.05+.04*rnd(),[0x736825,0xd6be4b]);
    }
    land.finish(group);cut.finish(group);grit.finish(group);sod.finish(group);
    return group;
}
