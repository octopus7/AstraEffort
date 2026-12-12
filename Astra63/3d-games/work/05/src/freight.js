import {depots,length,clamp,boards} from './line.js'
export const whistlePay=25
export const investments=[
  {id:'express',bit:1,cost:320,title:'Express upgrade',icon:'engine',effect:'Raise top speed by 25% on every trip.'},
  {id:'wagon',bit:2,cost:420,title:'Third freight car',icon:'car',effect:'Haul up to 12 units instead of 8.'},
  {id:'supply',bit:4,cost:560,title:'Depot network',icon:'depot',effect:'All stocks and orders refill 60% faster.'}
]
export const milestones=[1000,2500,5000]
// Round below a millisecond so reconstructing a departure after reload
// cannot flip the 06:00 or 19:00 boundary through floating-point drift.
const railHour=miles=>(Math.round((10+9.6*miles/length)*1e8)/1e8)%24
const invested=bits=>investments.reduce((sum,u)=>sum+(bits&u.bit?u.cost:0),0)
const stockTime=i=>9.2+i*.76,orderTime=(i,hops)=>hops===1?8.1+i*.38:17+i*.9
export class Freight {
  constructor() {
    this.stop=0; this.cash=240;this.jobs=0;this.phase='empty';this.elapsed=0
    this.stock=[8,6,5,4];this.want=[6,8,7,5];this.batch=0
    this.received=[0,0,0,0];this.sentBy=[0,0,0,0]
    this.hops=1;this.extra=[5,6,7,6];this.plan=0
    this.upgrades=0;this.signals=0;this.caboose=0
    this.speed=0;this.miles=0;this.amount=0;this.fraction=0
  }
  get capacity(){return this.upgrades&2?12:8}
  get topSpeed(){return this.upgrades&1?18.75:15}
  get investment(){return invested(this.upgrades)}
  get value(){return this.cash+this.investment}
  get hour(){return railHour(this.miles)}
  // Use the departure time throughout the trip, even across sunrise or a reload.
  get moonlight(){
    if(this.caboose||this.stars!==3)return false
    const depart=railHour(this.miles-this.fraction*this.leg)
    return depart>=19||depart<6
  }
  get stars(){return milestones.filter(n=>this.value>=n).length}
  buy(id){
    const u=investments.find(item=>item.id===id)
    if(!u||this.phase!=='empty'||this.cash<u.cost||(this.upgrades&u.bit))return false
    this.cash-=u.cost;this.upgrades|=u.bit
    return true
  }
  // A depot consumes the previous stop's product and a slower-filling
  // secondary product. A through freight physically passes the first buyer.
  get buyer(){return (this.stop+this.hops)%4}
  get next(){return depots[(this.stop+1)%4]}
  get origin(){return depots[this.stop]}
  get destination(){return depots[this.buyer]}
  get station(){return ['arrived','unloading'].includes(this.phase)?this.destination:this.origin}
  demand(hops){return hops===1?this.want:this.extra}
  get refill(){return this.upgrades&4?1.6:1}
  available(hops,from=this.stop,ahead=0){
    const buyer=(from+hops)%4,t=ahead*this.refill
    return Math.floor(Math.min(this.capacity,this.stock[from]+t/stockTime(from),this.demand(hops)[buyer]+t/orderTime(buyer,hops)))
  }
  price(hops,from=this.stop){return hops===1?depots[from].rate:depots[from].through}
  offer(hops,rate=1,from=this.stop,ahead=0){
    const d=depots[(from+hops)%4],units=this.available(hops,from,ahead)
    return {name:d.name,units,fee:units*this.price(hops,from),seconds:Math.ceil((((d.s-depots[from].s+length)%length)/this.topSpeed+3.1)/rate)}
  }
  // The next depot ships a different product to a different buyer. Its
  // stock and orders can grow independently while this waybill is active.
  forecast(hops,rate=1){
    if(this.phase==='empty')return this.offer(hops,rate)
    const remaining=this.phase==='unloading'?1.2-this.elapsed:this.phase==='arrived'?1.2:
      1.2+this.duration+(this.phase==='loading'?1.2:0)-this.elapsed
    return this.offer(hops,rate,this.buyer,remaining)
  }
  schedule(hops){
    if(this.phase==='empty')return this.choose(hops)
    if(![1,2].includes(hops))return false
    this.plan=this.plan===hops?0:hops
    return true
  }
  choose(hops){
    if(this.phase!=='empty'||(hops!==1&&hops!==2))return false
    this.hops=hops
    return true
  }
  get units(){return this.batch||this.available(this.hops)}
  get bonus(){return whistlePay*((this.signals&1)+(this.signals>>1))}
  get fee(){return this.units*this.price(this.hops)+this.bonus}
  zone(i){
    const b=boards[(this.stop+i)%4],offset=(this.stop+i>=4?length:0)-this.origin.s
    return {start:b.start+offset,end:b.end+offset}
  }
  get signal(){
    if(this.phase!=='rolling')return
    const distance=this.fraction*this.leg
    for(let i=0;i<this.hops;i++){
      const {start,end}=this.zone(i),bit=1<<i
      if((this.signals&bit)||distance>=end)continue
      // Both signs lie on the constant-speed part of the trip.
      const open=distance>=start,seconds=(open?end:start)/this.topSpeed+1.55-this.elapsed
      return {bit,open,seconds:Math.max(.001,seconds)}
    }
  }
  soundWhistle(){
    const target=this.signal
    if(!target?.open)return false
    this.signals|=target.bit
    return true
  }
  get leg(){return (this.destination.s-this.origin.s+length)%length}
  get midway(){return this.next.s+(this.next.s<this.origin.s?length:0)}
  get duration(){return this.leg/this.topSpeed+3.1}
  get s(){return this.origin.s+this.fraction*this.leg}
  get progress(){return this.phase==='rolling'?this.fraction:clamp(this.elapsed/1.2,0,1)}
  order(){
    if(this.phase==='empty'&&this.units>0) {
      this.batch=this.units;this.stock[this.stop]-=this.batch;this.phase='loading'
      return 'load'
    }
    if(this.phase==='ready'){this.phase='rolling';return 'whistle'}
    if(this.phase==='arrived'){this.phase='unloading';return 'load'}
  }
  step(dt) {
    const replenishment=this.refill*dt
    for(let i=0;i<4;i++){
      this.received[i]=Math.max(0,this.received[i]-dt*.75)
      this.stock[i]=Math.min(12,this.stock[i]+replenishment/stockTime(i))
      this.want[i]=Math.min(12,this.want[i]+replenishment/orderTime(i,1))
      this.extra[i]=Math.min(12,this.extra[i]+replenishment/orderTime(i,2))
    }
    if(this.phase==='loading'||this.phase==='unloading') {
      this.elapsed+=dt
      const loading=this.phase==='loading',n=Math.floor(this.progress*this.batch)
      this.amount=loading?n:this.batch-n
      if(this.progress>=1) {
        this.elapsed=0
        if(loading){this.phase='ready';return 'bell'}
        const income=this.fee,previous=this.stars,bonus=this.bonus
        const award=this.moonlight&&this.hops===2&&this.signals===3
        if(award)this.caboose=1
        this.cash+=income;this.jobs++
        this.received[this.buyer]=this.batch;this.sentBy[this.buyer]=this.stop
        this.demand(this.hops)[this.buyer]-=this.batch
        this.stop=this.buyer;this.hops=this.plan||1;this.plan=0;this.batch=0;this.phase='empty';this.fraction=0
        this.signals=0
        return {income,bonus,star:this.stars>previous,award}
      }
    }else if(this.phase==='rolling'){
      this.elapsed+=dt
      const t=Math.min(this.duration,this.elapsed),a=3.1,remain=this.duration-t
      const s=t<a?t*t/(2*a):remain<a?this.duration-a-remain*remain/(2*a):t-a*.5
      const f=clamp(s/(this.duration-a),0,1)
      this.speed=this.topSpeed*Math.min(1,t/a,remain/a)
      this.miles+=this.leg*(f-this.fraction);this.fraction=f
      if(remain<=0) {
        this.fraction=1;this.phase='arrived';this.speed=0;this.elapsed=0
        return 'arrive'
      }
    }
  }
  restore(saved){
    if(!saved||!['empty','loading','ready','rolling','arrived','unloading'].includes(saved.phase))return
    saved={hops:1,extra:[5,6,7,6],upgrades:0,signals:0,caboose:0,received:[0,0,0,0],sentBy:[0,0,0,0],plan:0,...saved}
    if(![0,1,2].includes(saved.plan)||saved.plan&&saved.phase==='empty')return
    if(![1,2].includes(saved.hops)||!Number.isInteger(saved.stop)||!Number.isInteger(saved.upgrades)||saved.upgrades<0||saved.upgrades>7)return
    for(const k of Object.keys(this)) {
      if(Array.isArray(this[k])&&(!Array.isArray(saved[k])||saved[k].length!==4||saved[k].some(x=>!Number.isFinite(x)||x<0||x>12)))return
      if(typeof this[k]==='number'&&!Number.isFinite(saved[k]))return
    }
    if(!depots[saved.stop]||saved.amount<0||saved.amount>saved.batch||saved.batch<0||saved.batch>(saved.upgrades&2?12:8)||saved.fraction<0||saved.fraction>1)return
    if(this.sentBy.some((_,i)=>!Number.isInteger(saved.sentBy[i])||!depots[saved.sentBy[i]]))return
    if(!Number.isInteger(saved.signals)||saved.signals<0||saved.signals>=1<<saved.hops)return
    if(![0,1].includes(saved.caboose)||saved.caboose&&(!saved.jobs||saved.cash+invested(saved.upgrades)<milestones[2]))return
    if(saved.signals&&!['rolling','arrived','unloading'].includes(saved.phase))return
    for(let i=0;i<saved.hops;i++)if(saved.signals&(1<<i)){
      const d=depots[saved.stop],distance=(depots[(saved.stop+saved.hops)%4].s-d.s+length)%length
      if(saved.fraction*distance<(boards[(saved.stop+i)%4].start-d.s+length)%length-1e-6)return
    }
    for(const key of Object.keys(this))this[key]=saved[key]
  }
}
