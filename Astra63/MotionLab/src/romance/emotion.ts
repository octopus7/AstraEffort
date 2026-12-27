import {
  add, ease, hold, lerp, local, point, pulse, reach, rotate, stand, sub, take, track, wave,
  type Frame, type Motion, type Pose, type Side, type V,
} from './direction'

const group = 'romanceEmotion'

// 발뒤꿈치를 들 때 스니커즈 밑창의 실제 굴곡을 따라 접촉점을 옮긴다.
// 발볼에서 각 접촉점까지의 길이만큼만 전진시켜 앞코가 미끄러지지 않게 한다.
const toeRamp = .012*(.146-.128)/(.172-.128)
const toeArc = .121+Math.hypot(.025,toeRamp)
const sole: {pivot:V,advance:number}[] = [
  {pivot:[0,-.08,.121],advance:.121},
  {pivot:[0,toeRamp-.08,.146],advance:toeArc},
  {pivot:[0,-.068,.172],advance:toeArc+Math.hypot(.026,.012-toeRamp)},
]
function tip(p:Pose, side:Side, pitch:number) {
  const foot = p[`foot${side}`]!
  foot[0] = pitch
  let contact:V = [0,-.08,0]
  let advance = .121
  for(const row of sole){
    const candidate = rotate(row.pivot,foot)
    if(candidate[1]<=contact[1]){
      contact = candidate
      advance = row.advance
    }
  }
  const offset = rotate([0,-.08,advance],[0,foot[1],0])
  p[`ankle${side}`] = add(p[`ankle${side}`]!,sub(offset,contact))
}

// R025. 받치는 팔이 먼저 들어가고 반대 손은 높고 넓게 돌아 소매에 닿는다.
const fold = track([
  [0,   {gripR:[-.264,-.41,.088],gripL:[.26,-.409,.121]}],
  [.11, {gripR:[-.348,-.33,.201],gripL:[.305,-.389,.141]}],
  [.21, {gripR:[-.181,-.135,.36],gripL:[.361,-.231,.282]}],
  [.32, {gripR:[.097,-.127,.214],gripL:[.178,.094,.389]}],
  [.36, {gripR:[.121,-.133,.176]}],
  [.40, {gripR:[.137,-.122,.158],gripL:[-.065,.144,.321]}],
  [.49, {gripR:[.146,-.065,.157],gripL:[-.169,.086,.192]}],
  [.56, {gripR:[.146,-.06,.157]}],
])
function pout(t:number):Frame {
  const bristle = pulse(t,.015,.113,.26), swivel = ease(t,.19,.47)
  const tuck = ease(t,.07,.415), close = ease(t,.19,.49)
  const huff = pulse(t,.408,.51,.66), peek = hold(t,.675,.743,.81,.9)
  const p = stand(0,0,4,.028+.044*bristle+.012*swivel-.016*huff,.138,.046)
  p.move![0] = .045*bristle-.064*swivel
  p.root = [0,4-10*swivel,2*swivel]
  p.spine = [-4*bristle+3*tuck,-8*swivel,-4*swivel]
  p.chest = [3-10*bristle-6*close+5*huff,-15*swivel+6*peek,5*bristle-3*close]
  p.head = [6*bristle-11*huff+7*peek,-30*pulse(t,.088,.22,.41)-14*swivel+18*peek,5*close]
  const hands = fold(t)
  reach(p,'R',local(p,hands.gripR!),1,lerp([-.62,-1,-.48],[.04,-1,.75],tuck),-28*tuck-50*close)
  reach(p,'L',local(p,hands.gripL!),1,lerp([.62,-1,-.48],[-.29,-1,1.18],close),38*close)
  p.handR![2] = 4*close
  p.handL![2] = close
  return {lead:p,face:{
    frown:.92*ease(t,.032,.18),shy:.69*close,blink:hold(t,.094,.152,.268,.327),
    lookL:.92*peek,lookR:.83*pulse(t,0,.075,.169),curlL:.2+.28*bristle,curlR:.2+.31*bristle,
  }}
}

// R026. 시선이 먼저 가고 뒤꿈치를 한 번 들썩인 뒤 짧게 돌아본다.
// 골반으로 무게를 옮길 때도 허리에 얹은 손은 제자리를 지킨다.
function jealous(t:number):Frame {
  const listen = hold(t,.056,.176,.42,.575), check = hold(t,.488,.564,.653,.786)
  const lean = listen+.74*check, shift = hold(t,.111,.34,.729,.958)
  const taps = pulse(t,.323,.385,.447)+.75*pulse(t,.541,.605,.65)
  const eye = hold(t,.014,.067,.351,.422)+hold(t,.43,.478,.625,.702)
  const p = stand(0,0,-7,.036+.006*wave(t)-.01*taps,.149,.053)
  p.move![0] = -.044+.116*shift
  p.root = [0,-7+7*shift,1-3*shift]
  tip(p,'R',17*taps)
  p.spine = [2+6*lean,5*lean,-5*shift]
  p.chest = [-2+2*wave(t),9*lean,1-4*lean]
  p.neck = [-3*lean,7*lean,0]
  p.head = [1+6*listen-5*check,25*listen+16*check-14*pulse(t,.364,.463,.56),4*lean+4*taps]
  reach(p,'R',point(p,'root',[-.114-.008*listen-.002*check,.121,.049]),1,[-1,-.42,-.65],-13)
  p.handR![2] = -32
  p.upperArmL = [3-8*lean,5*lean,8+5*taps]
  p.forearmL = [-18-21*listen-13*check,0,-4*lean]
  return {lead:p,face:{
    frown:.16+.74*shift,surprise:.34*pulse(t,.038,.111,.265),lookL:eye,
    lookR:.69*pulse(t,.702,.793,.935),shy:.53*shift,
    curlR:.09,curlL:.17+.7*shift+.09*taps,
  }}
}

// R027. 고개를 숙여도 손마디가 눈 밑을 따라가도록 머리를 기준으로 움직인다.
function tears(t:number):Frame {
  const tremble = pulse(t,.071,.139,.194)+.67*pulse(t,.184,.228,.31)+.55*pulse(t,.715,.77,.84)
  const foldIn = hold(t,.074,.321,.72,.988), draw = hold(t,.177,.409,.606,.872)
  const wipe = ease(t,.433,.592), tremor = foldIn*wave(9*t)
  const p = stand(0,0,8,.031+.037*foldIn-.007*tremble,.103,-.051)
  p.move![0] = .045*foldIn
  p.spine = [4*foldIn,-5*draw,-2*foldIn]
  p.chest = [1+9*foldIn-4*tremble,5*draw,4*foldIn]
  p.neck = [4*foldIn+2*tremble,0,0]
  p.head = [-9*pulse(t,0,.137,.331)+11*foldIn+1.2*tremor,-11*draw,-9*draw+4*wipe]
  const cradle = hold(t,.071,.289,.799,1)
  reach(p,'L',local(p,[.048,.069+.008*tremble,.174+.26*(1-cradle)]),cradle,[.65,-1,.16],12)
  const cheek = point(p,'head',[-.066-.029*wipe,.056+.007*wave(wipe/2)-.009*wipe,.115-.014*wipe])
  const arc = pulse(t,.177,.293,.409)+pulse(t,.606,.726,.872)
  reach(p,'R',add(cheek,[-.044*arc,0,.212*arc]),draw,[-.53,-1,.13],100)
  return {lead:p,face:{
    sad:.19+.81*hold(t,0,.18,.762,1),blink:hold(t,.337,.404,.579,.638)+pulse(t,.75,.782,.816),
    curlR:.17+.76*draw,curlL:.19+.39*foldIn,shy:.62*foldIn,
  }}
}

// R028. 공중에서는 골반이 중력에 따른 포물선을 그린다.
// 지면을 밀어내거나 착지할 때 두 궤적의 수직 속도를 일치시킨다.
const jumpSeconds = 2.54, lift = .309, land = .471
const jumpTime = (land-lift)*jumpSeconds
const raised = .021
function jumpHeight(t:number) {
  const low = -.177, push = .215, absorb = .574, sink = -.159
  if(t<push) return -.031+.011*pulse(t,.003,.065,.138)+(low+.031)*ease(t,.093,push)
  if(t>=absorb)return sink+(.129*ease(t,absorb,.729))+.011*pulse(t,.648,.751,.838)
  if(t>=lift&&t<=land){
    const sec = (t-lift)*jumpSeconds
    return 4.905*sec*(jumpTime-sec)+raised
  }
  const up = t<lift
  const delta = up?lift-push:absorb-land
  const bottom = up?low:sink
  const u = (up?t-push:absorb-t)/delta
  return bottom+(raised-bottom)*u*u*(3-2*u)+4.905*jumpTime*delta*jumpSeconds*u*u*(u-1)
}
const cheer = track([
  [0,    {upperArmL:[-2,0,9],upperArmR:[4,0,-7],forearmL:[-23,0,0],forearmR:[-18,0,0]}],
  [.102, {upperArmL:[-18,-7,17],upperArmR:[-13,7,-12],forearmL:[-72,0,0],forearmR:[-65,0,0]}],
  [.209, {upperArmL:[34,0,24],upperArmR:[27,0,-29],forearmL:[-29,0,0],forearmR:[-25,0,0]}],
  [.287, {upperArmL:[-24,12,68],upperArmR:[-31,-7,-79],forearmL:[-44,0,0],forearmR:[-47,0,0]}],
  [.374, {upperArmL:[-2,0,141],upperArmR:[-8,3,-153],forearmL:[-18,0,0],forearmR:[-12,0,0]}],
  [.455, {upperArmL:[0,0,129],upperArmR:[2,0,-138],forearmL:[-10,0,0],forearmR:[-15,0,0]}],
  [.594, {upperArmL:[-15,0,55],upperArmR:[-15,0,-41],forearmL:[-51,0,0],forearmR:[-60,0,0]}],
  [.748, {upperArmL:[-29,-13,19],upperArmR:[-24,19,-15],forearmL:[-111,0,0],forearmR:[-115,0,0]}],
  [1,    {upperArmL:[-9,-5,13],upperArmR:[-6,8,-9],forearmL:[-89,0,0],forearmR:[-75,0,0]}],
])
function joy(t:number):Frame {
  const height = jumpHeight(t), air = pulse(t,lift,.39,land)
  const bend = pulse(t,.084,.208,.33)+.74*pulse(t,.452,.574,.735)
  // 앞코가 떨어진 직후에도 뒤꿈치를 계속 들며 무릎을 부드럽게 편다.
  const roll = hold(t,.279,.328,.452,.501)
  const smile = ease(t,.015,.138)
  const p = {...stand(0,0,-5,-height,.122,.025),...cheer(t)}
  p.move![2] = -.081*bend
  p.root = [2*bend,-5+7*air,0]
  tip(p,'L',30*roll)
  tip(p,'R',30*roll)
  if(t>lift&&t<land){
    const flight = height-raised
    const rise = flight-.019*(1-Math.exp(-flight/.019))
    p.ankleL = add(p.ankleL!,[.009*air,rise+.028*air,.036*air])
    p.ankleR = add(p.ankleR!,[-.022*air,rise+.111*air,-.287*air])
    p.footL![0] += 4*air
    p.footR![0] += 23*air
  }
  p.spine = [10*bend-5*air,0,3*air]
  p.chest = [9*bend-6*air,5*air,3*wave(2*t)]
  p.head = [-9*bend-8*air,4-9*air,7*air-7*pulse(t,.62,.764,.942)]
  p.handL = [1,23*air,9*air]
  p.handR = [2,-21*air,-6*air]
  const fists = .63*pulse(t,.02,.118,.279)+.74*hold(t,.522,.694,.798,1)
  return {lead:p,face:{
    smile:.89*smile,surprise:.52*pulse(t,0,.069,.183),shy:.7*smile,
    blink:hold(t,.29,.344,.431,.509),curlL:.09+fists,curlR:.13+fists,
  }}
}

// R029. 손을 내밀고 기다리다 뒷발로 무게를 옮긴 뒤 손과 고개를 떨어뜨린다.
function disappointed(t:number):Frame {
  const offer = hold(t,0,.193,.385,.645), freeze = pulse(t,.301,.408,.523)
  const back = ease(t,.44,.685), drag = pulse(t,.44,.56,.685), sag = ease(t,.47,.743)
  const sigh = pulse(t,.638,.774,.944), swing = pulse(t,.637,.726,.836)
  const p = stand(0,.075,11,.029+.033*back+.021*drag+.023*sigh,.124,.045)
  p.move = [.045*offer-.066*back,p.move![1],.075+.037*offer-.181*back]
  p.ankleR = add(p.ankleR!,[-.03*back,.072*drag,-.228*back])
  p.footR![0] = 12*drag
  p.root = [4*sag,11-5*offer,2*sag]
  p.spine = [4*offer+13*sag,-6*offer,2*drag]
  p.chest = [2*offer-5*freeze+10*sag+4*sigh,-9*offer+4*back,-6*offer+4*sag]
  p.head = [-7*offer-7*freeze+18*sag-8*ease(t,.851,1),8*offer-13*sag,-5*freeze-8*sag]
  p.upperArmR = [4-54*offer-33*sag+13*swing,8*offer,-8+8*offer]
  p.forearmR = [-17-30*offer+9*sag,0,0]
  p.handR = [4*offer,-83*offer,13*offer]
  p.upperArmL = [5+9*offer-34*sag-5*swing,0,8+5*offer]
  p.forearmL = [-19-13*offer+7*sag,0,0]
  return {lead:p,face:{
    smile:.65*hold(t,0,.117,.317,.464),surprise:.4*freeze,sad:.63*sag,blink:hold(t,.504,.6,.762,.847),
    curlL:.22+.46*freeze-.14*sag,curlR:.19-.165*offer-.096*sag,
  }}
}

// R030. 두 손을 펼쳐 항의하다 발을 구른다. 발뒤꿈치와 골반, 주먹, 턱의 박자를 어긋나게 둔다.
function frustrated(t:number):Frame {
  const why = hold(t,.073,.265,.363,.503), liftFoot = pulse(t,.318,.431,.494)
  const impact = pulse(t,.462,.548,.684), planted = ease(t,.332,.494)
  const fists = hold(t,.309,.427,.757,1), exhale = pulse(t,.655,.797,.967)
  const p = stand(-.028,0,-6,.035+.02*why-.012*liftFoot+.102*impact+.01*exhale,.124,.031)
  p.move![0] += -.072*liftFoot+.072*impact+.032*planted
  p.move![2] = .045*planted-.055*impact
  p.ankleL = add(p.ankleL!,[.075*planted,.189*liftFoot,.129*planted])
  p.footL![0] = 13*liftFoot
  p.root = [4*impact,-6+7*planted,0]
  p.spine = [-6*why+13*impact,8*why-6*impact,-3*liftFoot]
  p.chest = [-4*why+12*impact,3*why-13*impact,-7*liftFoot+6*impact]
  p.head = [-6*why+12*liftFoot+6*impact-11*exhale,6-14*why+5*impact,5*why-6*impact]
  for(const side of ['L','R'] as const){
    const s = side==='L'?1:-1
    const ask = side==='L'?why:hold(t,.035,.21,.306,.49)
    p[`upperArm${side}`] = [2-14*ask-11*liftFoot+22*impact,31*s*ask,s*(9+29*ask+13*liftFoot+9*impact)]
    p[`forearm${side}`] = [-21-85*ask-63*liftFoot+9*impact,0,0]
    p[`hand${side}`] = [-11*ask,s*(76*ask+39*liftFoot+21*impact),-s*6*liftFoot]
  }
  return {lead:p,face:{
    frown:.23+.75*hold(t,.054,.199,.725,.973),surprise:.33*pulse(t,.07,.212,.37),shy:.68*fists,
    blink:hold(t,.441,.472,.533,.59),curlL:.19-.16*why+.8*fists,curlR:.17-.13*why+.82*fists,
  }}
}

// R031. 호흡으로 가슴이 오르내리는 동안 손바닥을 쓸어내린다.
// 고개와 반대쪽 팔, 손가락은 한 박자 늦게 힘이 풀린다.
function relief(t:number):Frame {
  const inhale = pulse(t,.045,.272,.533), lower = ease(t,.32,.622)
  const out = pulse(t,.293,.585,.981), hand = hold(t,.012,.25,.643,.956)
  const p = stand(0,0,-3,.034-.014*inhale+.035*out,.112,-.056)
  p.move![0] = .039-.034*inhale-.079*out
  p.spine = [1-6*inhale+8*out,4*inhale,2*out]
  p.chest = [2-5*inhale+6*out,-6*hand,-3*inhale]
  p.head = [-8*inhale+11*out+3*wave(t),5*hand,-4*inhale+8*out]
  const swing = pulse(t,.025,.133,.248)+pulse(t,.648,.815,.966)
  const depth = .145-.011*lower+.03*lower*(1-lower)
  const palm:V = [.021-.035*lower,.138-.168*lower,depth+.175*swing]
  reach(p,'R',local(p,palm),hand,[-.48,-.93,.355],-31)
  p.handR![2] = hand*(6-5*ease(t,.303,.373)-2*ease(t,.408,.481))
  p.upperArmL = [5+11*inhale-14*out,0,7+9*inhale+5*out]
  p.forearmL = [-17+4*inhale-7*out,0,0]
  return {lead:p,face:{
    smile:.63*hold(t,.315,.612,.783,1),surprise:.23*inhale,blink:hold(t,.177,.274,.56,.698),
    curlR:.25-.235*hand,curlL:.26-.186*out,
  }}
}

// R032. 숨을 고르고 두 주먹을 차례로 쥔 뒤, 발과 반대쪽 어깨를 앞으로 내밀며 시선을 든다.
function courage(t:number):Frame {
  const breath = pulse(t,.025,.236,.442), brace = hold(t,.205,.444,.537,.758)
  const step = ease(t,.551,.748), liftFoot = pulse(t,.551,.638,.748)
  const weight = ease(t,.599,.828), land = pulse(t,.682,.771,.893), nod = pulse(t,.772,.857,.969)
  const p = stand(0,-.142,6,.042-.016*breath+.027*brace+.029*weight+.031*land,.122,-.025)
  p.move![0] = -.069*liftFoot+.042*weight
  p.move![2] += .198*weight
  p.ankleL = add(p.ankleL!,[-.021*step,.091*liftFoot,.319*step])
  p.footL![0] = 8*liftFoot
  p.footL![1] -= 7*step
  p.root = [1+3*brace,6-12*step,1-2*step]
  p.spine = [5-6*breath-5*weight,4*brace+10*step,3*brace]
  p.chest = [5-6*breath+3*brace-7*weight,-5*brace+10*weight,3*brace-7*land]
  p.head = [13-16*ease(t,.32,.513)+14*nod,-9*weight,-5+7*weight]
  const left = hold(t,.153,.376,.507,.827), right = ease(t,.225,.465)
  p.upperArmL = [4-29*left+14*weight,-18*left,8+8*left+6*liftFoot]
  p.forearmL = [-15-107*left-16*weight,0,0]
  p.upperArmR = [4-26*right-20*land+13*liftFoot,13*right,-8-9*right-7*liftFoot]
  p.forearmR = [-15-101*right-15*land+9*liftFoot,0,0]
  p.handL = [0,51*left,0]
  p.handR = [0,-64*right-21*land,6*land]
  return {lead:p,face:{
    blink:hold(t,.038,.121,.252,.344),frown:.42*brace,smile:.77*ease(t,.584,.841),
    curlL:.15+.78*hold(t,.089,.305,.771,1),curlR:.18+.82*ease(t,.152,.37),
  }}
}

const emotions:Motion[] = [
  take(group,'fold-arms-pout','팔짱 끼고 삐지기',3.44,
    [[0,'귀를 의심하기'],[.22,'고개 돌리기'],[.49,'팔짱 끼기'],[.741,'반응 살피기']],pout,
    {preview:.742,yaw:-18,tags:['토라짐','팔짱','새침함']}),
  take(group,'jealous-glance','질투 섞인 곁눈질',4.36,
    [[0,'허리에 손 얹기'],[.067,'곁눈질'],[.385,'뒤꿈치 들썩이기'],[.564,'다시 흘겨보기'],[.793,'외면하기']],jealous,
    {preview:.344,yaw:13,tags:['질투','의심','눈치'],loop:true}),
  take(group,'wipe-a-tear','울먹이며 눈물 닦기',4.68,
    [[0,'눈물 참기'],[.139,'울음 삼키기'],[.409,'눈가에 손 대기'],[.592,'눈물 훔치기'],[.77,'흐느끼기']],tears,
    {preview:.496,yaw:-24,tags:['울먹임','눈물','슬픔']}),
  take(group,'leap-for-joy','기쁨에 폴짝',jumpSeconds,
    [[0,'기쁜 소식'],[.215,'무릎 굽히기'],[lift,'뛰어오르기'],[.39,'두 팔 활짝'],[land,'착지']],joy,
    {preview:.39,yaw:-18,tags:['기뻐하기','환호','점프']}),
  take(group,'crestfallen','실망에 고개 떨구기',3.92,
    [[0,'기대하기'],[.193,'손 내밀기'],[.408,'멈칫'],[.685,'한 발 물러서기'],[.774,'어깨 처지기']],disappointed,
    {preview:.768,yaw:-34,tags:['실망','낙담','한숨']}),
  take(group,'frustrated-stamp','답답해서 발 구르기',2.84,
    [[0,'항의하기'],[.265,'두 손 펼치기'],[.431,'발 들기'],[.494,'발 구르기'],[.797,'화 가라앉히기']],frustrated,
    {preview:.428,yaw:-21,tags:['답답함','분노','짜증']}),
  take(group,'sigh-of-relief','가슴 쓸어내리며 안도',4.48,
    [[0,'마음 졸이기'],[.272,'깊이 들이쉬기'],[.481,'가슴 쓸어내리기'],[.622,'긴장 풀기']],relief,
    {preview:.369,yaw:-12,tags:['안도','숨 고르기','평온'],loop:true}),
  take(group,'gather-courage','주먹 쥐고 용기 내기',3.33,
    [[0,'마음 다잡기'],[.305,'주먹 쥐기'],[.513,'시선 들기'],[.748,'한 걸음 앞으로'],[.857,'힘차게 끄덕이기']],courage,
    {preview:.775,yaw:3,tags:['용기','다짐','자신감']}),
]
export default emotions
