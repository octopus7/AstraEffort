import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import {
  add, ease, hold, lerp, local, orientation, point, pulse, rad, reach, rotate,
  stand, take, track, wave, type Frame, type Motion, type Pose, type Side, type V,
} from './direction'

const group = 'romanceReconcile'

// 발을 떼는 동안에만 접지점을 옮긴다. 발끝·뒤꿈치가 그리는 원호를
// 발목 높이에 반영해 인물이 선회하는 도중에도 신발이 지면을 뚫지 않는다.
function step(p:Pose, side:Side, t:number, start:number, stop:number,
              x:number, z:number, yaw:number, rise=.055, arc=0) {
  const u = ease(t,start,stop)
  const air = Math.sin(Math.PI*u)
  const to = lerp(p[`ankle${side}`]!,[x,.08,z],u)
  const from = p[`foot${side}`]![1]
  const f = from+(yaw-from)*u
  const tilt = 8*Math.sin(Math.PI*2*u)
  const pitch = rad(tilt)
  const pivot = tilt<0 ? -.072 : .173
  const drift = pivot*(1-Math.cos(pitch))+.08*Math.sin(pitch)
  p[`ankle${side}`] = [
    to[0]+drift*Math.sin(rad(f))+arc*air*Math.cos(rad(f)),
    .08*Math.cos(pitch)+pivot*Math.sin(pitch)+rise*air,
    to[2]+drift*Math.cos(rad(f))-arc*air*Math.sin(rad(f)),
  ]
  p[`foot${side}`] = [tilt,f,0]
  const angle = rad(.57*p.root![1]+.43*f)
  p[`pole${side}`] = [to[0]+.72*Math.sin(angle),.47,to[2]+.72*Math.cos(angle)]
}

// 고개가 먼저 돌아가고, 반대편 발에 체중을 실은 뒤에 두 발이 따라간다.
function turnAway(t:number):Frame {
  const cut = ease(t,.074,.286)
  const swivel = ease(t,.158,.548)
  const move = ease(t,.235,.65)
  const gather = ease(t,.352,.734)
  const exhale = ease(t,.733,.978)
  const sway = pulse(t,.064,.195,.344)-pulse(t,.321,.457,.682)
  const lead = stand(-.413,.013,57,.03,.133,.028)
  lead.move = [-.413-.256*move+.039*sway,
    -.011-.044*pulse(t,.134,.365,.594)-.036*pulse(t,.344,.466,.68)-.003*exhale,
    .013+.137*move-.037*sway]
  lead.root = [0,57-116*swivel,2.5*sway]
  step(lead,'R',t,.168,.418,-.778,.075,-69,.062,-.047)
  step(lead,'L',t,.435,.667,-.56,.218,-48,.043,.017)
  lead.spine = [2+5*exhale,-15*(cut-swivel),-4*sway]
  lead.chest = [-4+5*gather,-29*(cut-swivel)+6*gather,2-5*exhale]
  lead.neck = [6*exhale,-11*(cut-swivel),-2*gather]
  lead.head = [1-11*pulse(t,.072,.23,.432)+12*exhale,17-31*cut-26*(cut-swivel),5*cut-8*exhale]
  reach(lead,'L',local(lead,[-.113,-.044,.174]),gather,[.73,-1,.32],-34,[.284,-.286,.232])
  reach(lead,'R',local(lead,[.132,.089,.171]),ease(t,.442,.794),[-.64,-1,.12],39,
    [-.294,-.327,.171-.164*pulse(t,.154,.343,.558)])

  const protest = hold(t,.206,.47,.586,.923)
  const settle = ease(t,.594,.946)
  const mate = stand(.452,-.033,-64,.032,.136,.058)
  mate.move = [.452-.092*protest+.027*settle,-.009-.013*protest-.004*settle,-.033+.019*protest]
  mate.spine = [5*protest+3*settle,5*protest,-3*protest]
  mate.chest = [-3*pulse(t,.114,.237,.368)+5*protest,8*protest,2*settle]
  mate.neck = [5*settle,-3*protest,-3*protest]
  mate.head = [-8*pulse(t,.139,.292,.45)+14*settle,-18-7*protest+11*settle,-6*protest]
  reach(mate,'L',[-.13,1.322+.066*wave(.9*t),.236],protest,[.55,-.94,-.42],60)
  mate.upperArmR = [2+13*protest-7*settle,0,-10-8*protest]
  mate.forearmR = [-19-15*protest,0,0]

  return {
    lead,mate,
    face:{frown:.31+.55*cut-.47*exhale,sad:.54*exhale,lookR:cut,blink:.8*pulse(t,.681,.757,.832),
      curlL:.14+.46*cut,curlR:.12+.35*gather},
    other:{surprise:.84*pulse(t,.093,.264,.515),sad:.75*settle,lookR:.83-.42*settle,
      curlL:.23*(1-protest),curlR:.25+.32*settle},
  }
}

// 소매에 닿자 걷던 사람이 먼저 멈춘다. 몸을 돌려 답하는 순간 손을 놓는다.
function catchSleeve(t:number):Frame {
  const walk = ease(t,.012,.391)
  const stop = pulse(t,.335,.432,.56)
  const listen = ease(t,.542,.936)
  const glance = ease(t,.414,.682)
  const mate = stand(.122,.014,66,.034,.124,-.077)
  mate.move = [.122+.256*walk+.019*stop-.055*listen,
    -.012-.042*pulse(t,0,.207,.427)-.035*stop-.009*pulse(t,.562,.697,.852),
    .014+.104*walk-.039*listen]
  mate.root = [0,66+5*walk-49*listen,-2*stop]
  step(mate,'L',t,.014,.319,.521,.028,75,.066,.028)
  step(mate,'R',t,.345,.523,.252,.229,46,.038)
  if(t>=.62)step(mate,'L',t,.62,.865,.472,.008,28,.035,.017)
  mate.spine = [3+4*stop-5*listen,-13*listen,1+3*stop]
  mate.chest = [1-5*stop,-7*walk-17*listen,3*glance]
  mate.neck = [7*glance,-18*glance,3*listen]
  mate.head = [2+12*glance-17*listen,-6-41*glance-7*listen,-4*glance+8*listen]
  mate.upperArmR = [-5+27*walk-19*listen,3,-11-5*stop-2*listen]
  mate.forearmR = [-28+15*walk-24*listen,0,0]
  mate.upperArmL = [13-32*walk+22*listen,0,10+6*walk]
  mate.forearmL = [-13-12*walk-28*glance+26*listen,0,0]

  const hurry = ease(t,.067,.447)
  const ask = hold(t,.104,.391,.612,.776)
  const brave = ease(t,.657,.92)
  const lead = stand(-.469,.089,69,.033,.129,-.031)
  lead.move = [-.469+.276*hurry+.027*stop-.028*brave,
    -.012-.046*pulse(t,.072,.265,.475)-.026*stop+.004*brave,.089+.071*hurry]
  lead.root = [0,69+8*hurry-5*brave,0]
  step(lead,'R',t,.077,.322,-.176,.289,69,.061,-.017)
  step(lead,'L',t,.345,.583,-.232,.012,81,.046,.014)
  lead.spine = [8*ask-2*brave,-3*ask,-3*ask]
  lead.chest = [4*ask+4*stop-3*brave,-7*ask,-4*ask]
  lead.neck = [-3*ask-4*brave,4*ask,2*brave]
  lead.head = [13+4*ask-12*glance,12+6*ask-2*brave,5*ask-6*glance]
  const cuff = point(mate,'forearmR',[-.1033,-.083,-.0395])
  const grasp = toQuat(orientation(mate,'forearmR')).multiply(toQuat([-8.4,9.7,-8.7]))
    .multiply(toQuat([-90,0,0]))
  touch(lead,'R',cuff,grasp,ask,[-.79,-1,-.21],[-.249,-.225,.198])
  reach(lead,'L',local(lead,[.044,.074,.172]),.38+.62*brave,[.67,-1,-.27],-28)
  return {
    lead,mate,
    face:{sad:.51-.31*brave,shy:.42*brave,lookL:.63-.49*glance,smile:.29*brave,
      curlL:.58-.27*brave,curlR:.08+.284*hold(t,.293,.391,.612,.706)},
    other:{surprise:.71*pulse(t,.369,.496,.741),lookR:.94*glance,smile:.31*listen,
      curlR:.28-.12*listen,curlL:.21+.28*stop},
  }
}

// 한숨이 가라앉은 다음 상대가 숙인 고개를 직접 확인하고, 한 박자 뒤에 끄덕인다.
function bowApology(t:number):Frame {
  const breath = pulse(t,0,.151,.282)
  const bow = hold(t,.178,.397,.52,.784)
  const ask = hold(t,.021,.19,.607,.896)
  const relieved = ease(t,.798,.974)
  const mate = stand(.486,-.028,-72,.029,.103,-.017)
  mate.move = [.486+.057*bow-.013*relieved,-.015+.009*breath-.036*bow-.004*relieved,-.028-.008*bow]
  mate.root = [9*bow,-72-6*ask,0]
  mate.spine = [1+21*bow-3*breath,-2*ask,-1*ask]
  mate.chest = [2+15*bow-3*breath,-2+4*bow,2*relieved]
  mate.neck = [2+6*bow-4*relieved,1,0]
  mate.head = [5+10*bow-6*relieved,-14+8*bow,-4+4*bow]
  reach(mate,'R',local(mate,[.042,.108,.158]),ask,[-.68,-1,.36],44)
  mate.upperArmL = [2-31*bow,-2,8+2*bow]
  mate.forearmL = [-12-11*bow,0,0]
  mate.handL = [3+3*bow,-6,2]

  const thaw = ease(t,.365,.716)
  const accept = pulse(t,.604,.747,.877)
  const response = hold(t,.517,.744,.809,.995)
  const lead = stand(-.487,.021,62,.031,.127,-.061)
  lead.move = [-.487-.028*(1-thaw)+.031*accept,-.012-.018*accept,.021-.014*thaw]
  lead.spine = [-3+5*thaw+4*accept,4*thaw,-4+6*thaw]
  lead.chest = [1+4*accept,-14+20*thaw,4-4*thaw]
  lead.neck = [6*bow,3+7*thaw,2*thaw]
  lead.head = [1+18*bow+13*accept,16+9*pulse(t,.19,.417,.73)-6*thaw,8-13*thaw]
  reach(lead,'L',local(lead,[-.118,-.072,.182]),1-thaw,[.66,-1,.31],-22)
  const hand = lerp([.128,.061,.19],[-.056,-.073,.417],response)
  reach(lead,'R',local(lead,hand),1-ease(t,.784,.996),[-.82,-1,.35],39-103*response)
  return {
    lead,mate,
    face:{frown:.46*(1-thaw),lookL:.76-.52*thaw,smile:.64*thaw,blink:.96*accept,
      curlL:.32-.21*thaw,curlR:.35-.3*response},
    other:{sad:.74-.55*relieved,shy:.12+.37*relieved,smile:.4*relieved,blink:.92*bow,
      lookR:.52*(1-bow),curlL:.18-.1*bow,curlR:.42-.31*ask},
  }
}

// 4개의 팔이 서로 다른 높이로 돌아 들어온다. 양옆에서 먼저 팔을 열고
// 상대의 등에 닿는 동안에만 각 손을 상대의 가슴 관절 좌표계에 고정한다.
function reunion(t:number):Frame {
  const first = ease(t,.086,.37)
  const second = ease(t,.202,.478)
  const close = ease(t,.32,.598)
  const slow = ease(t,.607,.93)
  const pat = pulse(t,.652,.696,.741)+.76*pulse(t,.774,.816,.868)
  const relax = .008*wave(t*1.83+.34)*slow
  const lead = stand(-.442,.041,73,.03,.122,-.037)
  const mate = stand(.438,-.045,-74,.033,.132,-.041)
  lead.move = [-.442+.221*first+.049*close,-.011-.039*pulse(t,.09,.242,.434)-.015*close+relax,
    .041+.007*first-.007*slow]
  lead.root = [0,73+17*first,0]
  step(lead,'R',t,.077,.305,-.134,.203,81,.059,-.014)
  step(lead,'L',t,.314,.496,-.249,-.064,96,.042,.012)
  mate.move = [.438-.214*second-.052*close,-.012-.042*pulse(t,.183,.345,.514)-.005*close+relax,
    -.045-.003*second+.007*slow]
  mate.root = [0,-74-16*second,0]
  step(mate,'R',t,.185,.376,.133,-.201,-97,.058,-.015)
  step(mate,'L',t,.39,.555,.251,.072,-83,.042,.015)

  lead.spine = [2+9*close,4*first-4*close,3*close]
  lead.chest = [4+1.8*close-2*slow,-2+4*first-3*close,3*close]
  lead.neck = [4-9*first+4*close,-6*close,4*close]
  lead.head = [11-19*first+12*close+6*slow,9-14*first-12*close,4+close]
  mate.spine = [1+9*close,-3*second+3*close,4*close]
  mate.chest = [-1+6*close-2*slow,1-4*second+3*close,3*close]
  mate.neck = [3*close,-2-8*close,3*close]
  mate.head = [4-8*second+14*close+2*slow,-12+12*second-14*close,4+close]

  function wrap(p:Pose, other:Pose, side:Side, arrive:number, high:boolean, tap=0) {
    const s = side==='L'?1:-1
    const open = ease(t,arrive-.45,arrive-.216)
    const around = ease(t,arrive-.222,arrive)
    const spread = local(p,[s*(.269+.238*open),-.356+open*(high?.61:.353),.179+.116*open])
    const depth = other===mate ? -.126 : -.119
    const back = local(other,[-s*.086,high?.127+tap*.018:-.03,depth-.066*tap])
    const goal = lerp(spread,back,around)
    const pole:V = [s*(1.17+.6*around),high?.06:-.76,-.32+.77*around]
    // 손바닥이 먼저 닿고 손끝은 등을 따라 둥글게 감싼다.
    const y = new Vector3(-s,high?.53:-.114,.187).normalize()
    const z = new Vector3(0,0,-s).cross(y).normalize()
    const x = y.clone().cross(z)
    const palm = toQuat(orientation(other,'chest')).multiply(
      new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z)))
    touch(p,side,goal,palm,1,pole,undefined,around,s*(-13+34*around))
  }
  wrap(lead,mate,'R',.516,false)
  wrap(lead,mate,'L',.537,true)
  wrap(mate,lead,'R',.58,false)
  wrap(mate,lead,'L',.616,true,pat)

  return {
    lead,mate,
    face:{sad:.76*(1-first),smile:.67*close,shy:.56*close,blink:.94*close,lookL:.7*(1-first),
      curlL:.61*(1-first)+.2*close,curlR:.47*(1-first)+.22*close},
    other:{surprise:.65*pulse(t,.09,.218,.412),smile:.77*close,blink:.84*slow,lookR:.53*(1-second),
      curlL:.26*(1-second)+.12*close,curlR:.34*(1-second)+.19*close},
  }
}

// 말한 쪽보다 들은 쪽이 한 박자 먼저 표정을 바꾸고 뒷걸음질한다.
function stepBack(t:number):Frame {
  const say = pulse(t,.005,.183,.378)
  const regret = ease(t,.282,.483)
  const hush = hold(t,.285,.492,.629,.85)
  const offer = ease(t,.638,.917)
  const lead = stand(-.397,.015,62,.026,.119,.053)
  lead.move = [-.397+.046*say-.037*regret+.054*offer,-.01-.011*say-.005*regret,.015-.011*offer]
  lead.root = [0,62+4*say-6*regret,2*say]
  lead.spine = [3+6*say-7*regret+9*offer,5*say,-4*say]
  lead.chest = [1+3*say-6*hush,-8*say-4*regret,-3*say+5*regret]
  lead.neck = [3*regret,3*offer,-2*offer]
  lead.head = [1+5*say-5*hush+8*offer,20+9*regret,-4+5*say-8*offer]
  const cover = point(lead,'head',[-.053,.012,.151])
  const from = local(lead,[-.25+.226*say,-.228+.42*say,.274+.116*say])
  reach(lead,'R',lerp(lerp(from,cover,hush),local(lead,[-.132,-.014,.391]),offer),
    1,[-.67,-1,-.175],39*hush-59*offer)
  reach(lead,'L',local(lead,[.096,.005,.193]),.23+.77*regret,[.67,-1,-.106],-33)

  const sting = pulse(t,.143,.27,.454)
  const retreat = ease(t,.326,.734)
  const ache = ease(t,.436,.854)
  const quiet = ease(t,.68,.99)
  const mate = stand(.361,-.037,-69,.035,.119,.054)
  mate.move = [.361+.089*sting+.365*retreat,
    -.012-.066*pulse(t,.215,.466,.692)-.002*ache,-.037-.109*retreat-.017*sting]
  mate.root = [-3*sting,-69+17*retreat,2*sting]
  step(mate,'R',t,.268,.521,.796,-.225,-64,.058,-.027)
  step(mate,'L',t,.528,.769,.68,-.041,-39,.048,.029)
  mate.spine = [-9*sting+3*ache,7*retreat,3*sting]
  mate.chest = [1-6*sting+4*ache,16*ache,2-6*quiet]
  mate.neck = [4*sting+4*quiet,-8*retreat,1+3*ache]
  mate.head = [-2+6*sting+16*ache,-15-9*retreat+46*quiet,-5*sting+5*ache]
  const wall = hold(t,.161,.328,.478,.813)
  reach(mate,'L',local(mate,[.193,.159,.378]),wall,[.75,-1,-.15],-27)
  reach(mate,'R',local(mate,[-.053,.073,.166]),ease(t,.257,.643),[-.63,-1,.28],35)

  return {
    lead,mate,
    face:{surprise:.82*hush,sad:.82*offer,lookL:.55+.19*regret,
      curlL:.36+.33*regret,pointR:.69*say,curlR:.23*(1-say)*(1-offer)},
    other:{surprise:.72*sting,sad:.86*ache,frown:.36*pulse(t,.217,.52,.8),
      lookR:.54*(1-quiet),lookL:.94*quiet,blink:.66*pulse(t,.623,.69,.747),
      curlL:.21*(1-wall)+.48*quiet,curlR:.23+.39*ache},
  }
}

// 한 손수건의 양 모서리를 번갈아 잡는다. 눈물을 닦는 구간은 고개를
// 조금 숙여도 천의 윗부분이 볼을 떠나지 않도록 머리에 상대 위치를 둔다.
const pass = track([
  [0,{move:[.237,1.067,.189],root:[-8,-27,24]}],
  [.155,{move:[.215,1.287,.226],root:[4,-16,13]}],
  [.329,{move:[.011,1.35,.212],root:[3,0,4]}],
  [.512,{move:[-.01,1.336,.217],root:[6,4,0]}],
  [.621,{move:[-.095,1.31,.21],root:[2,15,-13]}],
  [.775,{move:[-.188,1.407,.23],root:[12,29,-9]}],
])
function handkerchief(t:number):Frame {
  const notice = ease(t,.192,.384)
  const lean = hold(t,.225,.446,.555,.768)
  const thank = pulse(t,.88,.948,1)
  const dab = hold(t,.591,.761,.868,.983)
  const wipe = ease(t,.771,.848)
  const lead = stand(-.481,-.014,49,.032,.111,-.026)
  lead.move = [-.481+.047*lean,-.013-.017*lean-.008*thank,-.014+.011*dab]
  lead.spine = [8-4*notice+3*lean-3*dab,6*lean,-4+5*notice]
  lead.chest = [4-3*notice,-5+6*notice+5*lean-8*dab,4*notice]
  lead.neck = [4-4*notice,3*notice,-3*dab]
  lead.head = [17-19*notice+11*dab+9*thank,-18+42*notice-37*dab,-9+7*notice+8*dab]
  reach(lead,'L',point(lead,'head',[.078,.043,.148]),1-ease(t,.064,.356),
    [.71,-1,-.3],-16,[.12,-.018,.194])

  const comfort = hold(t,.054,.293,.553,.79)
  const mate = stand(.456,.003,-69,.028,.127,-.047)
  mate.move = [.456-.068*comfort,-.011-.019*comfort,.003+.021*comfort]
  mate.spine = [4+5*comfort,-3*comfort,2*comfort]
  mate.chest = [3+2*comfort,4*comfort,2*comfort]
  mate.neck = [4*comfort,-5*comfort,4*comfort]
  mate.head = [8-7*comfort+7*pulse(t,.644,.728,.884),-17-4*comfort,2+6*comfort-5*thank]
  mate.upperArmR = [2+12*comfort-5*thank,0,-8-3*comfort]
  mate.forearmR = [-19-7*comfort-12*thank,0,0]

  const cloth = pass(t)
  const eye = point(lead,'head',[-.047-.014*wipe,.059-.012*wipe,.118])
  const position = lerp(cloth.move!,eye,dab)
  const rotation = lerp(cloth.root!,add(orientation(lead,'head'),[-6,5,36]),dab)
  const corner = (offset:V) => add(position,rotate(offset,rotation))
  // 천 앞면의 네 손가락과 뒷면의 엄지가 양쪽 모서리를 잡는다.
  const pose = (s:number,tilt:V) => toQuat(rotation).multiply(toQuat(tilt))
    .multiply(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(
      new Vector3(0,0,-s),new Vector3(-s,0,0),new Vector3(0,1,0))))
  touch(mate,'L',corner([.054,.0175,.0282]),pose(-1,[-3.4,20.3,-33.9]),
    1-ease(t,.555,.777),[.54,-1,-.313])
  touch(lead,'R',corner([-.0517,-.0372,.0316+.009*pulse(t,.35,.414,.469)]),pose(1,[-1.7,-15.2,39.7]),
    ease(t,.242,.469),[-.76,-1,-.352],[-.122,-.031,.186])
  return {
    lead,mate,props:{Kerchief:{position,rotation}},
    face:{sad:.92-.32*notice-.28*thank,blink:.75*(1-notice)+.85*dab,lookL:.74*notice*(1-dab),
      smile:.4*thank,shy:.34*notice,curlL:.12+.31*notice,curlR:.18+.219*ease(t,.36,.469)},
    other:{sad:.57-.38*notice,smile:.38*ease(t,.476,.852),lookR:.83,
      curlL:.18+.259*(1-ease(t,.555,.643)),curlR:.22},
  }
}

// 두 번 말문이 겹친다. 첫 번째는 동시에 멈추고, 두 번째는 서로 웃은 뒤
// 한쪽이 손바닥을 펴서 발언을 넘긴다. 마지막 호흡이 대기 자세에 이어진다.
function afterYou(t:number):Frame {
  const first = pulse(t,.012,.135,.247)
  const second = pulse(t,.039,.153,.271)
  const stop = pulse(t,.133,.247,.35)
  const retry = pulse(t,.302,.386,.471)
  const laugh = hold(t,.424,.542,.586,.786)
  const chuckle = pulse(t,.449,.492,.54)+.76*pulse(t,.54,.593,.656)
  const invite = hold(t,.518,.697,.762,.94)
  const answer = pulse(t,.699,.798,.912)
  const speak = pulse(t,.762,.893,1)
  const lead = stand(-.477,.003,56,.028,.132,.054)
  lead.move = [-.477+.046*first-.029*stop+.024*retry+.035*invite,
    -.01-.018*chuckle-.01*invite,.003+.014*stop]
  lead.spine = [3+4*first-7*stop+5*chuckle+5*invite,4*first,-3*stop+3*invite]
  lead.chest = [1+2*retry-4*laugh,-3-8*first-6*invite,2*stop-6*chuckle]
  lead.neck = [5*chuckle,5*retry,-4*laugh]
  lead.head = [2+4*first-7*laugh+8*invite,25+8*first-12*stop+6*invite,5+9*stop-7*invite]
  const leadHand = local(lead,[-.214+.084*first,.179+.06*retry,.302])
  const next = lerp(leadHand,point(lead,'head',[-.082,.036,.142]),laugh)
  const go = local(lead,[-.085,-.06+.042*wave(t*3),.484])
  reach(lead,'R',lerp(next,go,invite),hold(t,.02,.117,.854,.993),[-.59,-1,-.34],
    20*first+25*laugh-84*invite)
  lead.upperArmL = [-2+7*first+9*invite,3,9+7*laugh]
  lead.forearmL = [-22-31*stop-24*retry-36*laugh,0,0]
  const mate = stand(.467,-.009,-59,.026,.122,-.076)
  mate.move = [.467-.066*second+.021*stop-.027*retry-.049*speak,
    -.012-.02*answer-.011*chuckle,-.009-.016*chuckle]
  mate.spine = [2+7*second-7*stop+6*answer,3*stop,3*retry]
  mate.chest = [1+5*chuckle+4*speak,9*second+5*retry+7*speak,-4*chuckle]
  mate.neck = [4*answer,4*laugh,3*stop]
  mate.head = [1+3*second-6*stop-7*laugh+12*answer,-23-9*second+12*laugh-6*speak,
    -3-8*stop+7*retry+9*laugh]
  const yieldHand = local(mate,[.186+.114*stop,.145+.098*retry-.146*speak,.35+.074*second+.09*speak])
  reach(mate,'L',yieldHand,.78*second+.46*stop+.66*retry+.87*speak,[.7,-1,-.314],
    37+31*speak)
  reach(mate,'R',local(mate,[.023,.067,.178]),.84*laugh+.29*answer,[-.7,-1,.33],27)
  return {
    lead,mate,
    face:{surprise:.44*first+.48*stop+.31*retry,smile:.82*laugh+.37*invite,shy:.35*laugh,
      blink:.79*chuckle,lookL:.6,curlL:.21+.16*invite,curlR:.19*(1-invite),
      pointR:.76*first+.65*retry},
    other:{surprise:.42*second+.46*stop+.29*retry+.3*speak,smile:.88*laugh+.57*answer,
      blink:.68*chuckle,lookR:.74,curlR:.22+.22*laugh,curlL:.24*(1-second)*(1-speak)},
  }
}

// 손목에서 두 마디를 역으로 풀어 손끝 방향과 손목 각도를
// 팔꿈치 움직임과 독립시킨다. 등 토닥임과 약속에서 공유한다.
const toQuat = ([x,y,z]:V) => new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
function toEuler(q:Quaternion):V {
  const e = new Euler().setFromQuaternion(q,'YXZ')
  return [e.x*180/Math.PI,e.y*180/Math.PI,e.z*180/Math.PI]
}

function touch(p:Pose,side:Side,goal:V,palm:Quaternion,weight:number,pole:V,rest?:V,
               amount=weight,twist=0) {
  reach(p,side,goal,weight,pole,twist,rest)
  if(amount<=0)return
  const hand = toQuat(orientation(p,`hand${side}`)).slerp(palm,amount)
  const pivot = point(p,`grip${side}`)
  const wrist = new Vector3(0,.075,0).applyQuaternion(hand).add(new Vector3(...pivot))
  setWrist(p,side,wrist,hand,rotate(pole,orientation(p,'chest')))
}

function setWrist(p:Pose,side:Side,wrist:Vector3,rotation:Quaternion,pole:V,lift=1) {
  const line = wrist.sub(new Vector3(...point(p,`upperArm${side}`)))
  const d = Math.max(.036,Math.min(.5649,line.length()))
  line.normalize()
  const axis = line.clone().cross(new Vector3(...pole)).normalize()
  const front = line.clone().cross(axis)
  const base = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(axis,line.negate(),front))
  const bend = Math.acos((d*d-.3**2-.265**2)/(.6*.265))
  const up = Math.acos((.3**2+d*d-.265**2)/(.6*d))
  const hinge = new Vector3(1,0,0)
  base.multiply(new Quaternion().setFromAxisAngle(hinge,up))
  p[`upperArm${side}`] = toEuler(toQuat(orientation(p,'chest')).invert().multiply(base))
  p[`forearm${side}`] = [-bend*180/Math.PI,0,0]
  base.multiply(new Quaternion().setFromAxisAngle(hinge,-bend))
  p[`hand${side}`] = toEuler(new Quaternion().slerp(base.invert().multiply(rotation),lift))
}

// 새끼손가락의 굽힌 마디를 중심으로 두 손목을 회전시킨다.
function link(p:Pose,s:number,center:V,tip:number,lift:number) {
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(
    new Vector3(0,0,-s),new Vector3(-s,0,0),new Vector3(0,1,0)))
  const roll = toQuat([0,0,-s*tip])
  rotation.premultiply(roll)
  const target = new Vector3(-s*.1225,.041,s*.018).applyQuaternion(roll)
    .add(new Vector3(...center))
  const initial = new Vector3(...local(p,[-.245,-.267,.143]))
  const wrist = initial.lerp(target,lift)
  wrist.z += .078*s*Math.sin(lift*Math.PI)
  setWrist(p,'R',wrist,rotation,[-.29*s,-1,.24*s],lift)
}

function promise(t:number):Frame {
  const ask = hold(t,.03,.291,.839,.998)
  const answer = hold(t,.209,.448,.802,.989)
  const nod = pulse(t,.135,.261,.383)
  const join = pulse(t,.319,.466,.571)
  const lift = pulse(t,.459,.543,.679)
  const seal = hold(t,.574,.671,.705,.797)
  const laugh = pulse(t,.721,.836,.976)
  const lead = stand(-.51,-.07,76,.009,.12,-.057)
  const mate = stand(.56,.079,-86,.01,.111,-.047)
  lead.move = [-.51+.057*ask-.018*lift,-.009-.015*join-.004*ask+.004*lift,-.07+.014*ask]
  mate.move = [.56-.056*answer+.017*lift,-.01-.012*join-.003*answer+.003*lift,.079-.013*answer]
  lead.spine = [2+5*ask-3*lift,5*ask,4*ask]
  lead.chest = [2+2*seal,-10*ask,3*join]
  lead.neck = [2*seal,7*ask,-4*ask]
  lead.head = [2+13*join+10*seal-6*laugh,7+3*ask,-6-5*nod+8*seal]
  mate.spine = [2+5*answer-3*lift,-4*answer,3*nod]
  mate.chest = [1+4*nod,-8*answer,2*join]
  mate.neck = [4*seal,3*answer,3*laugh]
  mate.head = [2+13*nod+14*join+10*seal-7*laugh,-11+8*answer,3+5*join-9*laugh]
  const center:V = [-.023*(1-answer)+.011*lift,1.285+.033*ask-.025*join+.057*lift-.029*seal,.012]
  link(lead,1,center,-6+16.3*seal,ask)
  link(mate,-1,center,-6+16.3*seal,answer)
  reach(lead,'L',local(lead,[.082,.069,.164]),.21+.74*ask,[.58,-1,-.17],-43)
  mate.upperArmL = [5+7*answer-6*laugh,0,9+5*answer]
  mate.forearmL = [-22-6*answer-15*laugh,0,0]
  return {
    lead,mate,
    face:{lookL:.62*(1-join),smile:.31+.44*answer+.22*laugh,shy:.43*answer,blink:.85*laugh,
      curlL:.36+.28*ask,pinkyR:hold(t,.023,.204,.841,.979)},
    other:{lookR:.65*(1-join),smile:.17+.47*answer+.23*laugh,shy:.29*seal,
      blink:.55*nod,curlL:.27,pinkyR:hold(t,.204,.372,.821,.975)},
  }
}

const clips:Motion[] = [
  take(group,'turn-away','서운해서 돌아서기',3.55,[
    [0,'눈 맞춤'],[.17,'시선 끊기'],[.418,'돌아서기'],[.5,'불러 세우기'],[.815,'팔 모으기'],
  ],turnAway,{pair:true,preview:.575,tags:['외면','다툼','등 돌리기'],yaw:-9}),
  take(group,'catch-sleeve','떠나는 소매 붙잡기',3.92,[
    [0,'앞서 걷기'],[.183,'뒤따르기'],[.391,'소매 잡기'],[.528,'돌아보기'],[.612,'손 놓기'],
  ],catchSleeve,{pair:true,preview:.604,tags:['붙잡기','망설임','소매'],yaw:9}),
  take(group,'bow-apology','고개 숙여 사과하기',4.18,[
    [0,'숨 고르기'],[.19,'가슴에 손 올리기'],[.397,'사과하기'],[.61,'팔 풀기'],[.747,'받아들이기'],
  ],bowApology,{pair:true,preview:.453,tags:['사과','목례','용서'],yaw:-6}),
  take(group,'reunion-pat','화해의 포옹',5.12,[
    [0,'머뭇거리기'],[.182,'다가가기'],[.516,'끌어안기'],[.616,'마주 안기'],[.741,'등 토닥이기'],
  ],reunion,{pair:true,preview:.742,tags:['화해','포옹','토닥임'],yaw:12,pitch:10}),
  take(group,'wounded-step','상처받고 물러서기',3.72,[
    [0,'말다툼'],[.27,'움찔하기'],[.328,'손으로 막기'],[.521,'뒷걸음질'],[.84,'시선 돌리기'],
  ],stepBack,{pair:true,preview:.467,tags:['서운함','거리 두기','뒷걸음'],yaw:-9}),
  take(group,'offer-kerchief','손수건 건네기',4.72,[
    [0,'울먹이기'],[.329,'손수건 내밀기'],[.469,'함께 잡기'],[.555,'놓아주기'],[.761,'눈물 닦기'],
  ],handkerchief,{pair:true,preview:.494,tags:['눈물','손수건','위로'],yaw:13,props:{Kerchief:'tissue'}}),
  take(group,'after-you','겹친 말 양보하기',4.54,[
    [0,'말 꺼내기'],[.153,'말 겹치기'],[.386,'다시 한마디'],[.542,'함께 웃기'],[.697,'먼저 말하라는 손짓'],
  ],afterYou,{pair:true,loop:true,preview:.561,tags:['양보','동시에 말하기','멋쩍은 웃음'],yaw:5}),
  take(group,'pinky-seal','새끼손가락 걸고 약속',4.38,[
    [0,'약속 청하기'],[.261,'고개 끄덕이기'],[.448,'손가락 걸기'],[.671,'엄지 도장'],[.802,'손 풀기'],
  ],promise,{pair:true,preview:.681,tags:['약속','새끼손가락','도장 찍기'],yaw:7,pitch:9}),
]

export default clips
