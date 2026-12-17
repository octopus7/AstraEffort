import * as THREE from 'three';
import {workshop, PI, tau, sin, cos, max, min, clamp, mix, add, mul, tint, Y, EARTH, LEAF} from './form.js';
import {foundation, walls, door, windowFrame} from './house.js';
import {roof, chimney} from './roof.js';

function meadow(w){
  const {rand,grid,block}=w;
  function ground(x,z){
    const base=.328*clamp((3.11-z)/6.7)-max(0,z-4.2)*.062;
    return base+.023*sin(4.24*x+.7*z)*cos(z*4.35-x)+.016*sin(9.5*z+x*3.7)*cos(9.*x);
  }
  const boundary=(a,r)=>{
    const lobes=1+.034*sin(5*a+.4)+.023*cos(9*a)+.016*cos(19*a+2.)+.014*sin(38*a)+.008*sin(a*67);
    return [r*lobes*5.54*cos(a),r*lobes*6.975*sin(a)+.34];
  };
  grid(222,45,EARTH,0xb58b57,(u,v)=>{
    const [x,z]=boundary(u*tau,v);
    return [[x,ground(x,z)-.055*v**38,z],x,z];
  },Y);
  grid(222,2,EARTH,0x8c633f,(u,v)=>{
    const [x,z]=boundary(u*tau,1-v*.028);
    return [[x,ground(x,z)-.055-v*.062,z],x,z];
  },u=>[cos(u*tau),-.3,sin(u*tau)]);
  function tuft(x,z,scale,n){
    const y=ground(x,z)-.046;
    for(let i=0;i<n;i++){
      const a=rand(0,tau),out=[cos(a),0,sin(a)],side=[-sin(a),0,cos(a)];
      const width=scale*rand(.085,.164);
      const spread=rand(.296,1.041);
      const reach=scale*spread*.883, h=scale*(1.31-spread*.82)*rand(.63,1.073);
      const tintLeaf=tint([0xa7a52d,0x999a29,0xbbac29,0x939528,0x94881d][i%5],rand(.86,1.15));
      const base=add([x,y,z],out,scale*rand(.035,.199));
      grid(2,5,LEAF,tintLeaf,(u,v)=>{
        const t=u*2-1;
        const p=add(add(base,out,reach*(.35*v+.65*v*v)),side,t*width*(1-v*v));
        p[1]+=h*(v*1.53-v*v*.53)+scale*(1.-Math.abs(t))*.049*sin(PI*v);
        return [p,u,v,v,.53+.64*v];
      },mul(out,-1));
    }
  }
  for(const [x,z,h,n] of [
    [-4.291,3.72,.818,17],[-3.557,4.031,.321,9],[-3.328,4.293,.193,8],
    [.814,4.048,.51,11],[1.384,4.094,.235,7],[2.486,4.178,.204,6],
    [3.475,4.095,.738,16],[3.932,3.881,.298,10],[4.27,1.927,.57,16],
    [4.244,.37,.24,8],[4.071,-1.53,.213,7],[4.323,-3.17,.77,16],
    [4.117,-3.922,.41,9],[-4.178,-3.62,.66,15],[1.031,-4.184,.457,13],
    [-2.864,-4.205,.269,9],[-4.27,-1.243,.357,12],[-4.18,1.21,.46,12]
  ])tuft(x,z,h,n);
  for(let i=0;i<86;i++){
    const [x,z]=boundary(rand(0,tau),rand(.741,.973));
    if(Math.abs(x+1.15)<1.65&&z>3.3)continue;
    if(i%3===0){
      const d=rand(.056,.213);
      block([x,ground(x,z)-.061,z],[d*2,d*1.27,d*1.5],tint(0xac8062,rand(.89,1.13)),{div:3,power:2.43,rough:.092,angle:rand(0,PI)});
    }else tuft(x,z,rand(.073,.233),6);
  }
  for(const [x,z] of [[-3.35,4.873],[-2.523,5.773],[1.252,5.029],[4.53,-.327],[4.821,1.829],[-3.676,-4.195]]){
    block([x,ground(x,z)-.021,z],[.414,.187,.331],tint(0xac8670,rand(.84,1.04)),{div:3,power:2.592,rough:.078,angle:rand(-.8,.8)});
  }
  for(const [x,z] of [[-.064,6.954],[2.79,4.93],[-3.961,4.017],[4.36,1.68],[3.72,4.364],[1.426,4.227],[-4.471,-2.579],[-1.402,-5.372]])tuft(x,z,rand(.159,.262),12);
}

export function createCottage({ renderer, scene, camera, target, atlas }){
  const w=workshop();
  foundation(w);
  walls(w);
  door(w);
  windowFrame(w);
  roof(w);
  chimney(w);
  meadow(w);
  w.build(scene,atlas);
  scene.background=new THREE.Color(0xded1cb);
  target.set(.318,4.41,.673);
  camera.position.set(.428,.141,.904).multiplyScalar(32).add(target);
  return {size:12.89};
}
