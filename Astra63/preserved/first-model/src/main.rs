mod mesh;
mod trees;
mod terrain;
mod buildings;
use glam::*;

pub fn wind(p:Vec3, t:f32)->Vec3 {
    let phase=p.x*0.94+p.z*0.36-t*1.96+0.39*(p.z*0.83-t*0.81).sin();
    let gust=(phase.sin()*0.5+0.5).powi(4);
    let sweep=0.68+1.56*gust+0.23*(p.z*0.65-t*2.1).sin()+0.12*(p.y*1.13+t*3.7).cos();
    vec3(sweep,0.06*(phase*1.8).sin(),sweep*(0.31+0.27*(p.x*0.26+t*1.43).sin()))
}

mod camera;
mod palette;
mod render;
mod brook;
mod export;

fn world()->(mesh::Mesh,mesh::Mesh,trees::Forest){
    let mut m=mesh::Mesh::default();
    let mut last=0;
    let mut report=|part:&str,m:&mesh::Mesh|{let n=m.vertices.len()/3;println!("{part}: {} triangles",n-last);last=n;};
    terrain::build(&mut m); report("meadow",&m);
    buildings::build(&mut m);report("homes",&m);
    let forest=trees::build(&mut m); report("woodland",&m);
    let mut surface=mesh::Mesh::default();brook::build(&mut surface);
    println!("total {} triangles, {:.2} MiB",last+surface.vertices.len()/3,((m.vertices.len()+surface.vertices.len())*size_of::<mesh::Packed>()) as f32/1048576.);
    (m,surface,forest)
}

fn main() {export::run();}
