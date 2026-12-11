use glam::*;
use crate::mesh::smooth;

pub const DURATION:f32=45.0;
pub const FRAMES:u32=2700;
pub const SHOTS:[f32;8]=[0.,5.,11.,18.,24.,31.,38.,DURATION];
pub const NAMES:[&str;16]=["village","shallows","cottage","shed","ruin","ruin-creek","meadow","headwater","brookside","roots","crown","square","lane","hamlet","farm","plan"];
#[derive(Clone,Copy,Debug)]
pub struct Camera {
    pub target:Vec3,pub radius:f32,pub yaw:f32,pub elevation:f32,pub fov:f32,
    pub focus:f32,pub aperture:f32,pub fade:f32,
}

impl Camera {
    pub fn orbit(target:Vec3,radius:f32,yaw:f32,elevation:f32)->Self {
        Self{target,radius,yaw,elevation,fov:44.,focus:radius,aperture:0.,fade:1.}
    }
    pub fn eye(&self)->Vec3{
        let (sy,cy)=self.yaw.sin_cos();
        let (se,ce)=self.elevation.sin_cos();
        self.target+self.radius*vec3(sy*ce,se,cy*ce)
    }
    pub fn vp(&self,aspect:f32)->Mat4{
        glam::camera::rh::proj::directx::perspective(self.fov.to_radians(),aspect,0.075,180.)*
            glam::camera::rh::view::look_at_mat4(self.eye(),self.target,Vec3::Y)
    }
    pub fn look(eye:Vec3,target:Vec3,fov:f32)->Self{
        let d=eye-target;
        let mut c=Self::orbit(target,d.length(),d.x.atan2(d.z),(d.y/d.length()).asin());
        c.fov=fov;c
    }
}
pub fn preset(i:usize)->Camera {
    let (x,y,z,r,a,e)=match i {
        0=>(-0.18,1.08,-2.15,14.1,0.49,0.29),
        1=>(-1.,0.40,-1.05,6.5,0.93,0.27),
        2=>(2.8,2.4627809,-3.8,5.15,-0.28,0.13),
        3=>(-4.,2.070134,-6.97,4.2,-0.40,0.13),
        4=>(-7.,1.5771101,1.2,4.65,0.58,0.40),
        5=>(-7.,1.5771101,1.2,4.65,-2.50,0.27),
        6=>(1.39,1.012,1.83,11.,0.276,0.47),
        7=>(-8.64,0.45,-2.62,3.63,1.28,0.33),
        8=>(1.32,0.94,-0.83,10.30376,0.33663,0.14021),
        9=>(6.16,0.60,0.60,4.18,-0.21,0.29),
        10=>(6.94,4.90,-0.54,6.20,-0.67,0.15),
        11=>(0.,2.81,-9.7,6.65,-0.48,0.32),
        12=>(0.25,3.56,-13.79,13.,0.2,0.22),
        13=>(-0.20,1.54,-7.49,29.7,0.054,0.706),
        14=>(7.45,3.46,-12.99,9.6,-0.61,0.286),
        _=>(0.,1.5,-8.5,51.,0.,1.569),
    };
    Camera::orbit(vec3(x,y,z),r,a,e)
}

fn spline(p:[Vec3;3],t:f32)->Vec3{
    let u=1.-t;
    u*u*p[0]+2.*u*t*p[1]+t*t*p[2]
}

pub fn film(t:f32)->Camera {
    let cut=SHOTS[1..].iter().position(|&v| t<v).unwrap_or(6);
    let local=((t-SHOTS[cut])/(SHOTS[cut+1]-SHOTS[cut])).clamp(0.,1.);
    let u=if cut==6 {smooth(0.,0.91,local)}else{local*0.47+0.53*smooth(0.,1.,local)};
    let (eye,aim,fov,aperture)=match cut {
        // Open by the sandy bend. The oak frames the original cottage.
        0=>(spline([vec3(6.3,1.88,8.13),vec3(4.9,2.47,8.97),vec3(2.96,3.76,9.62)],u),
            spline([vec3(2.51,1.45,-1.8),vec3(1.35,1.29,-2.23),vec3(0.11,1.42,-2.65)],u),42.,0.58),
        // The three asymmetric falls from just over a pool.
        1=>(spline([vec3(-6.65,0.82,-1.92),vec3(-5.88,1.21,-2.52),vec3(-5.62,1.84,-2.39)],u),
            vec3(-8.12,0.51,-2.83).lerp(vec3(-8.96,0.72,-2.94),u),42.,0.56),
        2=>(spline([vec3(-1.65,1.19,0.33),vec3(-1.71,2.46,2.61),vec3(-3.33,2.95,4.33)],u),
            spline([vec3(-4.44,0.95,-1.77),vec3(-5.64,1.27,-0.76),vec3(-6.54,1.58,0.82)],u),46.,0.54),
        3=>(spline([vec3(5.05,1.11,3.76),vec3(4.01,2.03,4.54),vec3(3.83,4.38,4.74)],u),
            spline([vec3(6.21,0.56,0.61),vec3(6.56,0.88,0.08),vec3(6.89,5.52,-0.38)],u),45.,0.58),
        4=>(spline([vec3(-3.09,3.78,-5.3),vec3(0.05,4.86,-5.7),vec3(3.92,4.48,-6.71)],u),
            spline([vec3(-7.28,3.98,-13.26),vec3(-0.29,4.14,-17.48),vec3(7.68,3.14,-12.63)],u),47.,0.36),
        5=>{
            let angle=-0.97+1.66*u;
            let target=vec3(0.,2.68+0.19*u,-8.85);
            (target+vec3(angle.sin()*4.78,1.05+1.08*u,angle.cos()*4.78),target,42.,0.91)
        }
        _=>(spline([vec3(6.26,8.38,7.61),vec3(2.1,16.72,12.9),vec3(0.62,23.78,17.08)],u),
             vec3(0.03,1.89,-5.94).lerp(vec3(-0.20,1.38,-7.43),u),45.,0.19),
    };
    let mut cam=Camera::look(eye,aim,fov);
    cam.aperture=aperture;
    cam.fade=smooth(0.,0.67,t)*(1.-smooth(43.,44.99,t));
    cam
}

#[test]
fn camera_stays_finite_and_above_ground(){
    assert_eq!(DURATION*60.,FRAMES as f32);
    for i in 0..FRAMES{
        let c=film(i as f32/60.);
        let p=c.eye();
        assert!(p.y>crate::terrain::height(p.x,p.z)+0.07,"frame {i}: {p:?}");
        assert!(c.vp(16./9.).is_finite());
    }
}
