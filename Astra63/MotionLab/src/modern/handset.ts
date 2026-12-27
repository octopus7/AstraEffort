import { Batch, finishes } from '../weapons/forge'
import type { Mesh } from 'three'

let template:Mesh|undefined
export const radioNode='FieldRadio'

// A shared prop remains one node throughout the exchange. Switches, amber
// speaker guard, flexible aerial and cyan display are baked into one draw.
export function createRadio(){
  if(!template){
    const shell=new Batch(), lit=new Batch()
    const rubber=0x1c242f,body=0x465768,amber=0xf5a337,metal=0x93b0b4,cyan=0x71fff2
    const material=finishes([metal],[rubber,body],[cyan])
    const panel=(x:number,y:number,w:number,h:number,z:number,d:number,color:number)=>{
      const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2
      const k=Math.min(.007,w*.2,h*.2)
      const batch=color===cyan?lit:shell
      batch.plate([[a+k,c],[b-k,c],[b,c+k],[b,e-k],[b-k,e],[a+k,e],[a,e-k],[a,c+k]],z,z+d,color,color,'shield')
    }
    panel(0,0,.082,.18,-.029,.058,rubber)
    panel(0,-.006,.079,.122,-.034,.068,body)
    panel(0,.056,.073,.047,.025,.014,amber)
    panel(0,.056,.057,.026,.038,.003,rubber)
    panel(0,.056,.044,.015,.04,.003,cyan)
    for(let i=0;i<5;i++)panel(0,.012-.01*i,.052,.005,.033,.004,rubber)
    panel(0,-.068,.084,.018,-.031,.062,amber)
    panel(-.022,.098,.024,.024,-.014,.028,metal)
    panel(-.022,.165,.012,.137,-.007,.014,rubber)
    panel(-.022,.232,.012,.011,-.007,.014,amber)
    panel(.018,.094,.023,.016,-.012,.024,body)
    panel(.018,.104,.022,.006,-.011,.022,amber)
    template=shell.mesh(radioNode,lit,material)
    template.matrixAutoUpdate=true
  }
  return template.clone()
}
