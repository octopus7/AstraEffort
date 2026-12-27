/** MotionLab shared contract. World +Y up, +Z character forward, anatomical RIGHT is -X.
 * Metres. Rest straight standing, limbs point down. Local Euler [x,y,z] DEGREES, order YXZ.
 * Negative X swings limbs forward, positive X leans torso forward. Elbow bends NEGATIVE X,
 * knee bends POSITIVE X. Root is pelvis at (0,0.96,0). move is DELTA in world metres.
 * thigh + shin 0.44+0.44, ankle 0.08 above ground, hip x ±0.103, shoulder x ±0.205
 * shoulder y 1.46, arm lengths .30+.265, grip pivot .075 below wrist.
 * weapon on gripR extends +Z (at rest), handle runs along Z, edge faces -Y.
 * optional IK targets ankleL/R are ABSOLUTE world ankle positions, override leg rotations,
 * foot rotations then world absolute. Knees track root facing unless poleL/R world position.
 */
export type V = [number,number,number]
export const joints = ['root','spine','chest','neck','head','upperArmL','forearmL','handL','upperArmR','forearmR','handR','thighL','shinL','footL','thighR','shinR','footR','gripL','gripR'] as const
export type Joint = typeof joints[number]
export type Pose = Partial<Record<Joint | 'move' | 'ankleL' | 'ankleR' | 'poleL' | 'poleR', V>>
export type SurvivorGun = 'shotgun'|'revolver'|'longrifle'
export type Weapon = 'sword'|'axe'|'staff'|'spear'|'daggers'|'shield'|'none'|'bow'|'greatsword'|'hammer'|'lantern'|'rifle'|'pistol'|SurvivorGun
export type Effect = 'slash'|'spark'|'rune'|'burst'|'heal'|'dust'|'frost'|'fire'|'lightning'|'shadow'
export type Anchor = 'gripL'|'gripR'|'tipR'|'tipL'|'floor'|'chest'|'head'|'footL'|'footR'
export interface Cue { at:number; end:number; kind:Effect; anchor:Anchor; scale?:number; color?:string }
export type RiflePart = 'rifleMagazine' | 'rifleHandle' | 'rifleStock'
export type GunPart = RiflePart | 'pumpSlide' | 'revolverDrum' | 'huntingBolt'
/** Local coordinates relative to the named node's parent. Rotation uses
 * the rig's YXZ order in degrees. The prop root is in the actors' world. */
export type PropTrack = {
 name:string
 position?:(t:number)=>V
 rotation?:(t:number)=>V
}
export interface SceneProp {
 id:string // identical for takes sharing the same geometry and bind pose
 create:()=>import('three').Object3D
 tracks:PropTrack[]
}
export interface Motion {
 id:string // lower-case English kebab
 readonly modelKey?:import('./generators').ModelKey // required on registered catalog entries
 mannequin?:boolean // use the neutral body with the original skeleton and props
  readonly excludeFromRelease?:boolean // pending final review, including shared variants
  readonly catalogCode?:string // reserved code when a source has unpublished slots
 title:string // Korean, short distinctive name
 en:string // English name
 group:string // = module basename
 duration:number // seconds
 weapon:Weapon // shield includes sword R, shield L
 loop:boolean // true continuous, false one-shot
 sample:(t:number)=>Pose // normalized 0..1, deterministic
 markers:{at:number;label:string}[] // normalized 0..1 Korean e.g. 준비, 타격, 회수
 cues?:Cue[] // normalized
 part?:{name:GunPart;position:(t:number)=>V;rotation?:(t:number)=>V} // local to gripR
 preview?:number // normalized starting beat for gallery tiles
 prop?:SceneProp
 partner?:{
   role:string
   sample:(t:number,lead:Pose)=>Pose // shared clock and world coordinates
   compression?:(t:number)=>number // vest shape key
   radio?:(t:number)=>V // one shared handset in world space, no reparenting
 }
 pitch?:number // elevation of the default preview camera in degrees
 shots?:{start:number;release:number;end:number}[] // normalized nock, release, end of arrow flight
 yaw?:number // default camera azimuth degrees from +Z towards +X (default -28)
 focus?:V // camera target, defaults [0,1,0]
 height?:number // frame vertical span, default 2.55
 tags?:string[]
}
