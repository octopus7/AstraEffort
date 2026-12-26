import * as THREE from 'three';

// 술집 바 테이블. Countertop 2.32 x 0.88 m, 1.08 m high. Guests stand on
// the +Z side of the rail. Shelves and three drawers open toward -Z.
export const view = [0.65, 0.448, 1];

const {cos,sin,PI,pow,min,max,abs} = Math;
const tau=2*PI;
const color=(t,f=1)=>new THREE.Color(t).multiplyScalar(f);
const V=(...args)=>new THREE.Vector3(...args);
function random(seed) {
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}
function at(m,x=0,y=0,z=0,ry=0,rx=0,rz=0) {
    return m.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(
        new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
}

// Sweeping growth lines and long brush highlights wrap the exposed knots.
// The broad top boards also have the worn cups and scuffs of a busy pub.
function timberMap(counter=false) {
    const canvas=document.createElement('canvas'),r=random(counter?96433:38355);
    canvas.width=counter?1536:1024;canvas.height=counter?582:768;
    const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const num=counter?4:3;
    for(let j=0;j<num;j++) {
        const y=j*h/num, depth=h/num, warm=counter;
        g.save();g.translate(0,y);g.beginPath();g.rect(0,0,w,depth);g.clip();
        const base=g.createLinearGradient(0,0,0,depth);
        base.addColorStop(0,warm?'#c28040':'#f7ede0');
        base.addColorStop(.31,warm?'#dd9752':'#fff8ee');
        base.addColorStop(.72,warm?'#d68a41':'#f6e8da');
        base.addColorStop(1,warm?'#c37a37':'#f6ecdf');
        g.fillStyle=base;g.fillRect(0,0,w,depth);
        const eyes=Array.from({length:counter?3:4},(_,i)=>[
            (i+.14+r()*.74)*w/(counter?3:4),(.14+.72*r())*depth,.42+.72*r()
        ]);
        const dark=warm?'#642611':'#63331e';
        function curve(x,y) {
            let k=y+5*sin(x*.013+j+y*.03)+2*sin(x*.026-y*.019);
            for(const [a,b,scale] of eyes) {
                const dx=(x-a)/(74*scale),dy=(k-b)/(19*scale);
                k+=Math.sign(dy)*17*scale*Math.exp(-dx*dx-abs(dy)*.66);
            }
            return k;
        }
        function stroke(x,y,len,fat,dy,c,alpha) {
            g.globalAlpha=alpha;g.fillStyle=c;g.beginPath();
            const n=max(6,Math.ceil(len/12));
            for(let i=0;i<=2*n;i++) {
                const t=1-abs(1-i/n),xx=x+len*t;
                g.lineTo(xx,curve(xx,y)+dy+(i<=n?-1:1)*sin(PI*t)*fat*(.49+.13*sin(t*11+x)));
            }
            g.closePath();g.fill();
        }
        for(let i=0;i<66;i++) {
            stroke(-421+r()*(w+331),r()*depth,206+820*r(),8+28*r(),0,r()>.49?'#fff1c5':dark,.021+.066*r());
        }
        for(let i=0;i<140;i++) {
            const x=-287+r()*(w+260),v=r()*depth,len=25+485*r(),s=1+4.8*pow(r(),3);
            stroke(x,v,len,s,0,i%3?dark:'#fff3d7',.063+.219*r());
            if(i%5===0)stroke(x,v,len,s*.54,s*.75,'#fff2cd',.32);
        }
        for(const [x,v,k] of eyes) {
            g.save();g.translate(x,v);g.scale(k,k);g.rotate(.065*sin(x));
            for(let i=0;i<5;i++) {
                const p=1-i*.181;
                g.beginPath();g.moveTo(-67*p,0);
                g.bezierCurveTo(-21*p,-4*p,-24*p,-17*p,-2*p,-17*p);
                g.bezierCurveTo(24*p,-17*p,23*p,-6*p,60*p,0);
                g.bezierCurveTo(20*p,5*p,16*p,16*p,0,16*p);
                g.bezierCurveTo(-18*p,16*p,-29*p,4*p,-67*p,0);
                g.fillStyle=i%2?'#ffcf81':dark;
                g.globalAlpha=counter?(i%2?.46:.37):(i%2?.26:.225);g.fill();
            }
            g.restore();
        }
        g.restore();
    }
    if(counter) {
        // Dirt remains in the three fine joints between the scrubbed boards.
        for(let j=1;j<4;j++) {
            const y=h*j/4;
            g.fillStyle='#5e2f19';g.globalAlpha=.71;g.fillRect(0,y-3,w,6);
            g.fillStyle='#ffcf94';g.globalAlpha=.63;g.fillRect(0,y+3,w,1.7);
        }
        for(let i=0;i<56;i++) {
            const x=r()*w,y=h*(1+Math.floor(r()*3))/4;
            const f=r()<.5?1:-1;
            g.beginPath();g.moveTo(x,y);
            g.lineTo(x+r()*45,y+f*(3+r()*6));g.lineTo(x+32+r()*80,y);
            g.fillStyle='#6b301a';g.globalAlpha=.23+r()*.29;g.fill();
        }
        for(const [x,y,radius] of [[307,423,33],[343,405,31],[1176,347,30],[889,121,35],[614,363,31]]) {
            for(let i=0;i<4;i++) {
                const a=r()*tau;
                g.beginPath();g.arc(x,y,radius+r()*4-1,a,a+1+r()*3);
                g.lineWidth=.91+3.1*r();g.strokeStyle=i===1?'#ffdc9e':'#78351e';
                g.globalAlpha=.178+.231*r();g.stroke();
            }
            for(let j=0;j<5;j++) {
                const a=r()*tau,d=radius*(1+r()*.64);
                g.beginPath();g.arc(x+cos(a)*d,y+sin(a)*d,1+2*r(),0,tau);
                g.fillStyle='#803b17';g.globalAlpha=.31;g.fill();
            }
        }
        for(let i=0;i<124;i++) {
            const x=r()*w,y=r()*h;
            g.beginPath();g.moveTo(x,y);g.lineTo(x+8+r()*22,y+r()*13-6);
            g.strokeStyle=i%2?'#fff3be':'#8f4a1c';g.lineWidth=.9+r();
            g.globalAlpha=.26+r()*.23;g.stroke();
        }
    }
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    return texture;
}

export function createProp() {
    const root=new THREE.Group(), M=new THREE.Matrix4(),rnd=random(83373);
    root.name='술집 바 테이블';
    const meshes=[];
    function batch(name,roughness,metalness=0,map=null) {
        const positions=[],colors=[],uv=[],indices=[];
        function pen(m) {
            return (x,y,z,c,u=x+.5,v=y+.5)=>{
                const p=V(x,y,z).applyMatrix4(m), shade=c.isColor?c:color(c);
                positions.push(p.x,p.y,p.z);colors.push(shade.r,shade.g,shade.b);uv.push(u,v);
                return positions.length/3-1;
            };
        }
        function tri(a,b,c){indices.push(a,b,c);}
        function quad(a,b,c,d){indices.push(a,b,c,a,c,d);}
        function bridge(prev,row) {
            for(let i=0;i<row.length;i++) {
                const j=(i+1)%row.length;
                quad(prev[i],prev[j],row[j],row[i]);
            }
        }
        function cap(row,reverse=false) {
            for(let j=1;j<row.length-1;j++)tri(row[0],row[reverse?j+1:j],row[reverse?j:j+1]);
        }
        meshes.push(()=>{
            const geo=new THREE.BufferGeometry();
            geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
            geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
            geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
            geo.setIndex(indices);geo.computeVertexNormals();
            const mat=new THREE.MeshStandardMaterial({name,map,vertexColors:true,roughness,metalness,flatShading:true});
            const mesh=new THREE.Mesh(geo,mat);
            mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
        });
        return {pen,tri,quad,cap,bridge};
    }
    const lumber=batch('Oak joinery · warm stain and rubbed paint',.68,0,timberMap());
    const varnish=batch('Bar top · waxed honey oak and ale rings',.49,0,timberMap(true));
    const brass=batch('Brushed brass · foot rail and drawer pulls',.34,.62);
    const iron=batch('Blued iron · cast brackets and shoes',.46,.49);
    const walnut=0x813c1d, honey=0xb66027, warm=0x98491f, dark=0x4d291d;

    // Eased rectangular sections. Material coordinates track the run of the grain.
    function rect(w,d,a) {
        const x=w*.5,z=d*.5;
        return [[-x+a,z],[x-a,z],[x,z-a],[x,-z+a],[x-a,-z],[-x+a,-z],[-x,-z+a],[-x,z-a]];
    }
    function mill(m,profile,grain='x',mat=lumber) {
        const p=mat.pen(m), u0=rnd()*.214, v0=.076+rnd()*.48;
        let prev;
        profile.forEach(([y,w,d,b,c],i)=>{
            const row=rect(w,d,b).map(([x,z])=>{
                const a=grain==='x'?x:grain==='y'?y:z;
                const v=grain==='x'?y-.72*z:grain==='y'?x-.59*z:y-.82*x;
                return p(x,y,z,c,.49+u0+a*.563,v0+v*1.04);
            });
            if(prev)mat.bridge(prev,row);else mat.cap(row,true);
            if(i===profile.length-1)mat.cap(row);
            prev=row;
        });
    }
    function block(m,w,h,d,c,b=.007,grain='x',mat=lumber) {
        const a=min(b,w*.2,h*.23,d*.196), end=a*.47;
        mill(m,[[-h/2,w-2*a,d-2*a,end,color(c,.74)],[-h/2+a,w,d,a,color(c,.87)],
            [h/2-a,w,d,a,color(c,1.04)],[h/2,w-2*a,d-2*a,end,color(c,1.22)]],grain,mat);
    }
    function turn(m,mat,profile,n=14) {
        const p=mat.pen(m);
        let prev;
        profile.forEach(([y,r,c],k)=>{
            const row=[];
            for(let j=0;j<n;j++) {
                const a=tau*j/n+PI/n;
                row.push(p(r*cos(a),y,-r*sin(a),c,j/n,k/(profile.length-1)));
            }
            if(prev)mat.bridge(prev,row);else mat.cap(row,true);
            if(k===profile.length-1)mat.cap(row);
            prev=row;
        });
    }
    function stud(m,r=.012) {
        const pin=at(m,0,0,0,0,PI/2);
        turn(pin,brass,[[-.004,r*.88,0x663917],[.001,r,0x9d592a],[r*.49,r*.75,0xf6b553],
            [r*.63,r*.45,0xffd682]],8);
    }

    // Four continuous top planks. A softened front edge is worn lighter and
    // broader than the joints between boards.
    for(let j=0;j<4;j++) {
        const z=-.33+.22*j, first=j===0,last=j===3;
        const outer=[.034,.012,.012,.034][j];
        function footprint(inset) {
            const near=.1096-(last?inset:min(.0028,inset));
            const far=-.1096+(first?inset:min(.0028,inset));
            const x=1.16-inset,a=last?outer:.007,b=first?outer:.007;
            return [[-x+a,near],[x-a,near],[x,near-a],[x,far+b],[x-b,far],[-x+b,far],[-x,far+b],[-x,near-a]];
        }
        const p=lumber.pen(M);
        const f=[.91,.96,.855,1.008][j];
        let prev;
        for(const [y,r,c] of [[.986,.012,0x763216],[.993,.004,0xb25b27],
            [1.007,0,0xb66325],[1.063,0,0xc5732e],[1.075,.005,0xefaa52],[1.08,.014,0xffbc68]]) {
            const row=footprint(r).map(([x,t])=>{
                const outer=(first&&t<0)||(last&&t>0);
                const trim=outer||abs(x)>1.149?f*.92:f*(y>1.075?.68:.414);
                return p(x,y,z+t,color(c,trim),.5+x*.422+t*.19,(y-.985)*1.76+.226*j);
            });
            if(prev)lumber.bridge(prev,row);else lumber.cap(row,true);
            prev=row;
        }
        const surface=varnish.pen(M);
        varnish.cap(footprint(.014).map(([x,t])=>surface(x,1.08,z+t,color(0xf5deb9,f),x/2.32+.5,.5-(z+t)/.88)));
    }
    block(at(M,0,.964,0),2.218,.047,.802,0x613119,.009);
    block(at(M,0,.939,-.038),2.139,.044,.724,honey,.009);
    block(at(M,0,.887,-.053),2.067,.078,.634,walnut,.009);
    block(at(M,0,.845,.224),2.008,.029,.056,0xc27639,.006);
    block(at(M,0,.126,-.053),2.055,.074,.624,walnut,.009);
    block(at(M,0,.162,.22),2.044,.038,.092,0xa65923,.007);

    // Mitred raised edging around recessed painted tongue-and-groove boards.
    function panel(m,width,height,count) {
        block(at(m,0,0,-.017),width,height,.033,0x342419,.004);
        const insideW=width-.125;
        for(let j=0;j<count;j++) {
            const x=(j+.5)*insideW/count-insideW*.5;
            const green=color([0x21645d,0x2d7166,0x347361,0x255e5b,0x2a624f][j%5],.914+rnd()*.176);
            const b=insideW/count-.0045, half=b*.5, tall=(height-.115)/2;
            const brush=lumber.pen(at(m,x,0,.006));
            const u=.394+.215*rnd(),v=.18+.53*rnd();
            let prev;
            for(const [d,z,f] of [[-half,-.011,.48],[-half,.005,.69],[-half+.005,.012,1.08],
                [half-.005,.012,1],[half,.006,.58],[half,-.011,.43]]) {
                const row=[[-tall,.52],[-tall+.094,1],[.114,1.09],[tall-.046,.77],[tall,.42]].map(([y,light])=>
                    brush(d,y,z,color(green,f*light),u+y*.85,v+d*1.01));
                if(prev)for(let i=0;i<row.length-1;i++)lumber.quad(prev[i],row[i],row[i+1],prev[i+1]);
                prev=row;
            }
            // Remnants of old paint at the high edges of the beadboard.
            for(let k=0;k<4;k++) {
                const dx=(k%2?1:-1)*(half-.0058),dy=(rnd()-.5)*.354;
                const h=.013+rnd()*.059;
                const c=k%2?0x64977a:0xc9934e;
                const mark=[[dx,dy-h],[dx+.0019,dy],[dx,dy+h*.58], [dx-.0016,dy+.008]]
                    .map(([a,b])=>brush(a,b,.0124,c));
                lumber.cap(mark);
            }
        }
        const p=lumber.pen(m);
        let prev;
        for(const [t,z,c] of [[0,-.01,0x442218],[.004,.033,0x6c3116],[.014,.048,0xbb622b],
            [.045,.047,0xa65222],[.056,.039,0xd28039],[.063,.039,0x7b3718],
            [.069,.031,0xd88b43],[.076,.019,0x75371c],[.076,.009,0x331e17]]) {
            const x=width/2-t,y=height/2-t;
            const outline=[[-x,-y],[x,-y],[x,y],[-x,y]];
            const row=outline.map(([a,b])=>p(a,b,z,c,.519+a-.246*b,.5+b*.81+t*.911));
            if(prev)lumber.bridge(prev,row);
            prev=row;
        }
    }
    for(const x of [-.638,0,.638])panel(at(M,x,.507,.173),.568,.702,4);
    for(const s of [-1,1])panel(at(M,s*.938,.507,-.053,s*PI/2),.394,.702,3);

    // Stop-chamfered posts. The boots overlap the end grain, and a separate
    // cast shoe around each base is secured with low domed tacks.
    function pillar(x,z) {
        const post=at(M,x,0,z);
        mill(post,[[.003,.132,.13,.016,0x542413],[.019,.141,.14,.017,0x79341e],
            [.122,.14,.14,.017,0x923f1c],[.15,.138,.138,.017,0xa45223],
            [.176,.121,.125,.015,0x874122],[.238,.122,.126,.013,0x99441c],
            [.315,.114,.117,.021,0xb25827],[.696,.114,.117,.021,0xa24e21],
            [.76,.119,.12,.014,0x98461d],[.814,.139,.14,.015,0x7a361d],
            [.855,.141,.14,.015,0x843c1f]],'y');
        block(at(post,0,.139,0),.151,.038,.151,0xc97032,.007);
        block(at(post,0,.798,0),.15,.036,.15,honey,.006);
        block(at(post,0,.846,0),.161,.063,.157,walnut,.009);
        mill(post,[[0,.139,.14,.016,0x29242a],[.009,.157,.156,.02,0x5e6070],
            [.028,.157,.156,.02,0x43404a],[.031,.151,.15,.019,0x2f323d],[.09,.151,.15,.019,0x485468],
            [.1,.155,.154,.019,0x6b7783],[.108,.142,.141,.018,0x383141]],'x',iron);
        for(let i=0;i<4;i++)stud(at(at(post,0,0,0,i*PI/2),0,.062,.075),.013);
    }
    const columns=[-.957,-.319,.319,.957];
    for(const x of columns)pillar(x,.189);
    for(const x of [-.957,.957])pillar(x,-.295);

    function offset(path,amount) {
        return path.map(([x,y],i)=>{
            const [u,v]=path[(i+path.length-1)%path.length], [a,b]=path[(i+1)%path.length];
            const f=new THREE.Vector2(x-u,y-v).normalize(), g=new THREE.Vector2(a-x,b-y).normalize();
            const d=amount/max(.36,1+f.dot(g));
            return [x-(f.y+g.y)*d,y+(f.x+g.x)*d];
        });
    }
    // Ogee-shaped solid brackets carry the overhanging lip of the bar.
    function corbel(x) {
        const bracket=at(M,x,.95,.222,-PI/2);
        const p=lumber.pen(bracket);
        const outline=[[0,-.259],[.044,-.259],[.056,-.247],[.056,-.215],[.082,-.2],
            [.083,-.18],[.076,-.169],[.078,-.142],[.087,-.118],[.101,-.096],
            [.123,-.079],[.156,-.072],[.169,-.066],[.17,-.015],[.156,-.004],[0,-.004]];
        const inside=offset(outline,.007);
        const tris=THREE.ShapeUtils.triangulateShape(inside.map(([a,b])=>new THREE.Vector2(a,b)),[]);
        let prev;
        for(const [z,c,path] of [[-.04,0xb56328,inside],[-.032,0xcd712b,outline],
            [.032,0x9d4823,outline],[.04,0xcb7732,inside]]) {
            const row=path.map(([a,b])=>p(a,b,z,c,.68+b*2,.27+a*1.4+z));
            if(prev)lumber.bridge(prev,row);
            if(path===inside)for(const [a,b,c] of tris)lumber.tri(row[a],row[z<0?c:b],row[z<0?b:c]);
            prev=row;
        }
        stud(at(M,x,.719,.277),.012);
    }
    for(const x of columns)corbel(x);

    // A long polished tube sits in cast saddles with raked iron struts.
    const railY=.223,railZ=.431;
    const alongX=(x,y,z)=>at(M,x,y,z,0,0,-PI/2);
    turn(alongX(0,railY,railZ),brass,[[-1.059,.021,0x995117],[-1.057,.028,0xeb9833],
        [-1.048,.034,0xffbf58],[-1.035,.034,0xe4a449],[-1.028,.029,0x996027],
        [-1.018,.029,0xe3a446],[1.018,.029,0xe8a84e],[1.028,.029,0xa06124],
        [1.035,.034,0xf8b448],[1.048,.034,0xffca5e],[1.057,.028,0xda8c29],[1.059,.021,0xffc66f]],18);
    function rod(start,end,r) {
        const a=V(...start),b=V(...end),dir=b.clone().sub(a);
        const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
        const m=new THREE.Matrix4().compose(a,q,V(1,1,1)),len=dir.length();
        turn(m,iron,[[0,1.25*r,0x323341],[.018,1.27*r,0x66748a],[.027,r,0x394458],
            [len-.028,r,0x495467],[len-.013,r*1.29,0x707c87],[len,r*1.29,0x323c48]],9);
    }
    for(const x of columns) {
        block(at(M,x,.274,.254),.086,.218,.025,0x394458,.006,'y',iron);
        for(const y of [.184,.365])stud(at(M,x,y,.267),.011);
        rod([x,.228,.26],[x,.223,.402],.018);
        rod([x,.326,.26],[x,.223,.405],.014);
        turn(alongX(x,railY,railZ),iron,[[-.034,.029,0x4c4c57],[-.026,.041,0x71808c],
            [.026,.041,0x414d5e],[.034,.029,0x737e89]],14);
        for(const s of [-1,1]) {
            const a=.021*s;
            turn(alongX(x,railY,railZ),brass,[[a-.005,.04,0x97501d],[a-.002,.043,0xf8c962],
                [a+.004,.043,0xd18631],[a+.006,.04,0xb17321]],14);
        }
    }

    // Recessed working side, including recessed shelf backs and drawer runners.
    const rear=at(M,0,0,0,PI);
    block(at(rear,0,.488,-.13),1.838,.677,.029,0x4a281e,.004);
    for(const s of [-1,1]) {
        block(at(rear,.907*s,.489,.097),.039,.691,.437,0x733315,.007,'y');
        block(at(rear,.316*s,.503,.097),.04,.69,.486,0x6e351b,.005,'y');
        block(at(rear,.316*s,.502,.335),.054,.685,.039,0x94491d,.007,'y');
    }
    for(const y of [.153,.394,.637]) {
        block(at(rear,0,y,.106),1.827,.036,.472,0x915025,.005);
        block(at(rear,0,y,.335),1.817,.049,.035,0xad5a27,.006);
    }
    for(const x of [-.609,0,.609]) {
        const drawer=at(rear,x,.754,.337);
        const w=x===0?.566:.533;
        block(at(drawer,0,0,-.045),w+.032,.193,.069,0x3a221c,.003);
        block(drawer,w,.17,.041,0x833910,.008);
        block(at(drawer,0,0,.023),w-.038,.129,.029,honey,.008);
        const handle=at(drawer,0,0,.037,0,PI/2);
        turn(handle,iron,[[-.002,.042,0x1a2026],[.006,.047,0x313946],[.013,.037,0x536077]],12);
        turn(handle,brass,[[.007,.027,0x915524],[.015,.025,0xf3bc59],[.02,.014,0xc8812c],
            [.036,.015,0x9b581d],[.045,.033,0xefab46],[.061,.034,0xffc65f],
            [.069,.029,0xe4a04a],[.072,.018,0xffcf72]],12);
        for(const s of [-1,1])stud(at(drawer,s*(w*.5-.048),0,.038),.009);
    }
    for(const draw of meshes)draw();
    return root;
}
