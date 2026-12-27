import { staffPhrase, type StaffBeat } from './cleric'
import { rad } from '../pose'
import type { Motion, Pose, V } from '../types'

const sap = '#81f76c'
const moss = '#55df99'
const dew = '#62ffde'
const air = '#adfffa'
const pollen = '#ffdb6a'
const earth = '#d19155'
const firefly = '#cbff59'

// Wide hunting stance. The staff lies diagonally across both thighs.
// The front hand releases to cast, then finds the shaft again on recovery.
const hunt:Pose = {
  ankleL:[.235,.08,.16],footL:[0,16,0],poleL:[.61,.3,.92],
  ankleR:[-.272,.08,-.175],footR:[0,-32,0],poleR:[-.714,.29,.85],
}
const ready:StaffBeat = [
  0,[-.023,-.131,-.018],[3,-8,-1],[8,-3,1],[-8,15,1],
  [-.356,1.026,.365],[1,.576,.085],[.034,1.251,.395],28,1,.45,
]
function repeat(start:StaffBeat):StaffBeat {
  const end:StaffBeat=[...start]
  end[0]=1
  return end
}
const end = repeat(ready)
const cast = (beats:StaffBeat[], roll:number, steps:[number,Pose][] = []) =>
  staffPhrase(beats,{base:hunt,roll,steps})
function hold(at:number,pelvis:V,hips:V,torso:V,gaze:V,fist:V,shaft:V,gap=.45):StaffBeat {
  const s = gap/Math.hypot(...shaft)
  const palm:V = [fist[0]+s*shaft[0],fist[1]+s*shaft[1],fist[2]+s*shaft[2]]
  return [at,pelvis,hips,torso,gaze,fist,shaft,palm,42,1,gap]
}

// The crystal rakes the earth first. The empty hand draws the thorns
// upward while the right arm keeps the staff outside the planted knee.
const briar:Motion = {
  id:'druid-briar',title:'가시덤불 폭발',en:'Briar Burst',group:'druid',
  duration:2.86,loop:false,weapon:'staff',yaw:-37,focus:[.16,1.031,.31],height:3.23,
  tags:['가시','덩굴','광역','속박'],
  markers:[{at:0,label:'경계'},{at:.186,label:'휘감기'},{at:.36,label:'내리찍기'},
    {at:.468,label:'발아'},{at:.573,label:'폭발'},{at:.756,label:'회수'}],
  cues:[
    {at:.083,end:.359,kind:'fire',anchor:'tipR',color:sap,scale:.62},
    {at:.195,end:.389,kind:'slash',anchor:'tipR',color:moss,scale:.68},
    {at:.355,end:.536,kind:'burst',anchor:'tipR',color:earth,scale:.52},
    {at:.372,end:.567,kind:'dust',anchor:'floor',color:earth,scale:.98},
    {at:.439,end:.864,kind:'heal',anchor:'floor',color:sap,scale:1.35},
    {at:.553,end:.738,kind:'spark',anchor:'gripL',color:pollen,scale:.89},
  ],
  sample:cast([
    ready,
    hold(.086,[-.059,-.161,-.051],[5,-15,-3],[7,-7,1],[-3,21,5],
      [-.447,1.024,.269],[.953,.765,.194]),
    [.186,[-.109,-.122,-.096],[-1,-19,-4],[-5,-11,6],[9,32,1],
      [-.594,1.227,.134],[.584,.966,.294],[.138,1.388,.314],33,.31,.45],
    [.246,[-.099,-.119,-.056],[0,-12,-3],[-3,7,5],[14,17,0],
      [-.609,1.264,.255],[.786,.392,.456],[.313,1.398,.35],9],
    [.301,[-.063,-.181,.019],[6,0,-1],[14,9,4],[15,5,-1],
      [-.521,1.033,.463],[.817,-.185,.575],[.453,1.223,.293],-13],
    [.36,[.021,-.287,.092],[10,10,2],[24,9,2],[8,-7,-4],
      [-.321,.726,.596],[.818,-.694,.538],[.487,.871,.365],-43],
    [.408,[.039,-.309,.107],[11,12,3],[26,11,-1],[6,-14,-2],
      [-.293,.721,.604],[.821,-.689,.536],[.451,.762,.408],-62],
    [.468,[.044,-.29,.091],[9,10,3],[21,7,-4],[9,-10,1],
      [-.308,.794,.611],[.799,-.61,.571],[.394,.768,.481],-9],
    [.521,[.026,-.221,.041],[4,4,2],[8,1,-6],[1,8,4],
      [-.392,.929,.516],[.86,-.331,.406],[.391,1.143,.506],43],
    [.573,[.004,-.105,-.018],[-3,-3,0],[-9,-7,-3],[-13,18,4],
      [-.5,1.09,.337],[1,.068,.143],[.435,1.629,.34],69],
    [.638,[-.016,-.114,-.047],[-2,-7,-1],[-7,-11,-1],[-9,19,1],
      [-.504,1.103,.284],[1,.162,.286],[.473,1.691,.299],72],
    [.756,[-.031,-.151,-.044],[2,-13,-2],[3,-5,1],[3,13,0],
      [-.47,1.018,.313],[1,.397,.236],[.351,1.327,.42],38],
    [.867,[-.029,-.158,-.037],[5,-11,-2],[11,-2,3],[-2,11,-1],
      [-.386,.966,.366],[1,.642,.068],[.132,1.198,.416],24,.56,.45],
    hold(.939,[-.024,-.143,-.021],[4,-9,-1],[10,-2,2],[-6,14,0],
      [-.35,1.006,.379],[1,.595,.085]),
    end,
  ],20),
}

// Alternating shoulder and hip circles lead the tip in a rising spiral.
// The off hand trails each change of direction like a leaf caught in wind.
const windStart:StaffBeat = [
  0,[-.074,-.177,-.061],[5,-10,-3],[8,-15,5],[-1,14,-3],
  [-.653,.956,.247],[.157,.927,.525],[.414,1.037,.237],-18,
]
const wind:Motion = {
  id:'druid-windcall',title:'산바람의 춤',en:'Windcaller Spiral',group:'druid',
  duration:3.08,loop:true,weapon:'staff',yaw:-18,focus:[.008,1.358,.26],height:3.13,
  tags:['바람','회오리','집중','반복'],
  markers:[{at:0,label:'산들바람'},{at:.202,label:'끌어모으기'},{at:.398,label:'돌풍'},
    {at:.583,label:'상승'},{at:.799,label:'회전'}],
  cues:[
    {at:.02,end:.286,kind:'dust',anchor:'floor',color:moss,scale:.87},
    {at:.072,end:.624,kind:'slash',anchor:'tipR',color:air,scale:.77},
    {at:.283,end:.711,kind:'slash',anchor:'gripL',color:dew,scale:.95},
    {at:.355,end:.596,kind:'burst',anchor:'tipR',color:air,scale:.59},
    {at:.535,end:.89,kind:'dust',anchor:'floor',color:dew,scale:1.1},
    {at:.644,end:.982,kind:'slash',anchor:'tipR',color:moss,scale:.68},
  ],
  sample:cast([
    windStart,
    [.099,[-.107,-.187,-.069],[5,-16,-4],[10,-15,6],[3,23,-2],
      [-.731,.94,.164],[.063,.311,.951],[.321,1.204,.292],-42],
    [.202,[-.101,-.216,-.028],[7,-11,-3],[15,-7,6],[7,22,-1],
      [-.711,.891,.363],[.325,-.209,.881],[.272,1.286,.338],-62],
    [.296,[-.049,-.229,.03],[7,0,-1],[14,9,3],[4,6,1],
      [-.494,.912,.553],[.762,-.101,.669],[.442,1.208,.282],-12],
    [.398,[.046,-.164,.066],[2,13,3],[6,19,-4],[-4,-7,4],
      [-.178,1.136,.638],[1,.254,.132],[.638,1.128,.024],22],
    [.485,[.092,-.12,.066],[-2,18,4],[-2,22,-9],[-8,-11,6],
      [.019,1.351,.583],[.767,.608,-.298],[.654,1.229,-.131],46],
    [.583,[.102,-.093,.046],[-4,14,4],[-7,16,-9],[-17,-6,4],
      [.005,1.506,.537],[.378,.907,-.473],[.605,1.459,-.174],61],
    [.684,[.07,-.107,.026],[-3,4,2],[-9,5,-6],[-12,1,5],
      [-.165,1.532,.451],[-.14,1,-.535],[.601,1.541,.057],52],
    [.799,[.003,-.136,-.003],[0,-6,-1],[-3,-12,0],[-6,7,2],
      [-.451,1.33,.312],[-.396,.933,-.228],[.547,1.329,.31],24],
    [.911,[-.047,-.165,-.041],[4,-10,-2],[6,-18,4],[-3,13,-1],
      [-.609,1.067,.261],[-.144,1,.29],[.463,1.11,.313],-3],
    repeat(windStart),
  ],14),
}

// A whistle, a cupped hand and a slow release. The gaze leads the rise of
// the four wings. The off hand stays still long enough for each wing beat.
const moth:Motion = {
  id:'druid-moonwing',title:'달나비 부름',en:'Call of the Moonwing',group:'druid',
  duration:4.26,loop:false,weapon:'staff',yaw:-23,focus:[.06,1.06,.111],height:2.84,
  tags:['소환','정령','나비','교감'],
  markers:[{at:0,label:'경계'},{at:.153,label:'휘파람'},{at:.303,label:'손짓'},
    {at:.399,label:'부화'},{at:.627,label:'교감'},{at:.814,label:'배웅'}],
  cues:[
    {at:.123,end:.293,kind:'spark',anchor:'gripL',color:pollen,scale:.47},
    {at:.251,end:.427,kind:'fire',anchor:'gripL',color:dew,scale:.51},
    {at:.347,end:.863,kind:'heal',anchor:'gripL',color:dew,scale:1.52},
    {at:.393,end:.537,kind:'spark',anchor:'gripL',color:firefly,scale:.52},
    {at:.826,end:.948,kind:'spark',anchor:'gripL',color:pollen,scale:.72},
  ],
  sample:cast([
    ready,
    [.081,[-.045,-.136,-.056],[3,-3,-2],[7,9,2],[-4,15,-3],
      [-.432,1.009,.325],[.813,.883,.132],[.099,1.253,.357],35,.51,.45],
    [.153,[-.064,-.117,-.071],[1,5,-2],[4,17,4],[-3,9,-6],
      [-.501,1.019,.241],[.22,1,.241],[.093,1.433,.235],-43],
    [.206,[-.063,-.116,-.062],[0,5,-2],[2,15,3],[-6,6,-6],
      [-.532,1.042,.229],[.127,1,.218],[.105,1.427,.239],-48],
    [.303,[-.019,-.186,-.023],[6,2,-1],[13,11,0],[19,24,-5],
      [-.55,.941,.266],[.019,1,.214],[.29,1.047,.409],27],
    [.368,[.026,-.231,.024],[8,4,2],[19,11,-4],[16,24,2],
      [-.53,.823,.278],[-.053,1,.191],[.354,.879,.517],64],
    [.426,[.043,-.228,.036],[8,5,2],[17,9,-5],[8,29,3],
      [-.515,.833,.285],[-.087,1,.138],[.383,.91,.54],73],
    [.511,[.047,-.195,.052],[6,6,2],[9,7,-5],[5,32,6],
      [-.481,.932,.306],[-.083,1,.073],[.466,1.049,.542],81],
    [.627,[.023,-.13,.023],[2,9,1],[1,13,-4],[-3,31,4],
      [-.494,1.045,.306],[-.124,1,.067],[.566,1.261,.387],87],
    [.711,[.005,-.104,.003],[-1,11,0],[-3,18,-1],[-6,31,1],
      [-.524,1.067,.294],[-.137,1,.13],[.57,1.416,.253],72],
    [.77,[-.004,-.104,-.009],[-2,10,0],[-4,15,0],[-8,30,1],
      [-.531,1.073,.283],[-.127,1,.154],[.575,1.487,.299],54],
    [.824,[-.013,-.119,-.012],[0,5,-1],[1,9,1],[0,31,2],
      [-.516,1.029,.281],[.044,1,.19],[.483,1.384,.455],31],
    [.909,[-.036,-.151,-.03],[4,-5,-2],[9,2,2],[-3,20,0],
      [-.427,.973,.337],[.602,.897,.192],[.183,1.202,.454],26,.26,.45],
    hold(.965,[-.027,-.139,-.024],[4,-8,-1],[10,-2,1],[-5,16,0],
      [-.368,1.01,.372],[1,.609,.112]),
    end,
  ],19),
}

const seedStep:Pose = {ankleL:[.246,.08,.433],footL:[0,8,0],poleL:[.515,.26,1.16]}
const seed:Motion = {
  id:'druid-lifeseed',title:'생명의 씨앗',en:'Seed of Life',group:'druid',
  duration:3.2,loop:false,weapon:'staff',yaw:-28,focus:[.035,1.05,.352],height:2.97,
  tags:['씨앗','발사','성장','원거리'],
  markers:[{at:0,label:'경계'},{at:.192,label:'채집'},{at:.323,label:'응축'},
    {at:.414,label:'전진'},{at:.487,label:'파종'},{at:.738,label:'회수'}],
  cues:[
    {at:.116,end:.391,kind:'dust',anchor:'footL',color:earth,scale:.88},
    {at:.164,end:.451,kind:'fire',anchor:'gripL',color:sap,scale:.69},
    {at:.268,end:.492,kind:'rune',anchor:'gripL',color:firefly,scale:.59},
    {at:.411,end:.582,kind:'slash',anchor:'gripL',color:dew,scale:.73},
    {at:.487,end:.758,kind:'fire',anchor:'gripL',color:firefly,scale:1.58},
    {at:.479,end:.692,kind:'spark',anchor:'gripL',color:pollen,scale:.65},
  ],
  sample:cast([
    ready,
    [.081,[-.059,-.157,-.056],[6,-3,-2],[14,9,-1],[3,6,-2],
      [-.439,.979,.344],[.917,.723,.087],[.202,1.006,.439],28,.49,.45],
    [.149,[-.071,-.218,-.077],[9,5,-3],[20,13,-6],[13,4,2],
      [-.527,.923,.247],[.424,.976,.173],[.384,.804,.343],7],
    [.192,[-.061,-.254,-.074],[11,10,-2],[24,12,-9],[15,-2,5],
      [-.592,.896,.197],[.197,1,.221],[.45,.648,.261],34],
    [.252,[-.081,-.235,-.079],[8,9,-2],[19,8,-7],[11,0,4],
      [-.579,.918,.223],[.098,1,.206],[.349,.793,.371],71],
    [.323,[-.11,-.164,-.085],[3,4,-4],[7,8,-1],[4,8,3],
      [-.558,1.018,.291],[.016,1,.085],[.161,1.118,.371],83],
    [.371,[-.075,-.117,-.019],[1,-6,-3],[-2,-6,5],[-3,21,-1],
      [-.556,1.163,.203],[-.119,1,-.081],[.157,1.256,.465],68],
    [.414,[.011,-.154,.095],[3,-14,0],[1,-13,7],[-7,27,-4],
      [-.56,1.221,.078],[-.302,.936,-.17],[.224,1.351,.662],49],
    [.487,[.088,-.186,.204],[5,-18,3],[9,-19,2],[-14,29,-3],
      [-.522,1.136,-.006],[-.417,.884,-.248],[.157,1.413,.994],32],
    [.538,[.102,-.18,.211],[5,-20,3],[10,-20,1],[-13,29,-3],
      [-.513,1.066,-.046],[-.425,.901,-.249],[.122,1.435,1.012],7],
    [.641,[.079,-.154,.166],[2,-17,2],[4,-13,2],[-8,21,-1],
      [-.545,.996,.023],[-.242,1,-.18],[.137,1.331,.832],-4],
    [.738,[.009,-.153,.063],[3,-12,-1],[8,-1,3],[-5,14,-2],
      [-.458,.984,.218],[.049,1,.142],[.203,1.195,.569],14],
    [.836,[-.056,-.161,-.025],[4,-7,-2],[12,5,2],[-2,7,0],
      [-.397,.988,.349],[.564,.911,.21],[.149,1.218,.452],33,.35,.45],
    hold(.922,[-.039,-.151,-.038],[4,-8,-2],[10,1,2],[-5,11,0],
      [-.367,1.013,.38],[1,.61,.102]),
    end,
  ],-16,[
    [.266,hunt],[.349,{ankleL:[.266,.196,.283],footL:[-6,13,-4]}],
    [.414,seedStep],[.713,seedStep],
    [.809,{ankleL:[.27,.174,.294],footL:[13,12,-2]}],[.907,hunt],
  ]),
}

// One leg bears the entire rise. Keep the sole flat through impact while
// the hips, chest and shaft continue downward at different rates.
const stampFoot:Pose = {
  ankleR:[-.323,.08,.252],footR:[0,-21,0],poleR:[-.655,.33,1.027],
}
const stamp:Motion = {
  id:'druid-stamp',title:'들소의 발구름',en:'Bison Stamp',group:'druid',
  duration:2.48,loop:false,weapon:'staff',yaw:10,focus:[-.066,.978,.142],height:3.16,
  tags:['대지','충격파','기절','발구르기'],
  markers:[{at:0,label:'경계'},{at:.113,label:'중심 이동'},{at:.316,label:'무릎 들기'},
    {at:.45,label:'발구름'},{at:.511,label:'충격파'},{at:.766,label:'복귀'}],
  cues:[
    {at:.194,end:.45,kind:'fire',anchor:'footR',color:firefly,scale:.7},
    {at:.446,end:.673,kind:'burst',anchor:'footR',color:pollen,scale:.87},
    {at:.451,end:.733,kind:'dust',anchor:'footR',color:earth,scale:1.39},
    {at:.473,end:.785,kind:'dust',anchor:'floor',color:earth,scale:1.19},
    {at:.496,end:.791,kind:'rune',anchor:'floor',color:firefly,scale:.91},
    {at:.562,end:.764,kind:'spark',anchor:'tipR',color:sap,scale:.62},
  ],
  sample:cast([
    ready,
    hold(.112,[.07,-.176,.041],[6,-14,-4],[12,-9,-1],[2,23,4],
      [-.292,.984,.413],[1,.399,.245]),
    hold(.183,[.123,-.128,.079],[3,-15,-6],[6,-9,-4],[-1,23,6],
      [-.226,1.152,.419],[.914,.592,.271]),
    hold(.264,[.156,-.081,.113],[-1,-10,-7],[-2,-8,-6],[4,18,8],
      [-.189,1.29,.401],[.943,.79,.322]),
    hold(.316,[.163,-.061,.119],[-3,-5,-7],[-5,-4,-7],[10,7,8],
      [-.205,1.342,.419],[.886,.81,.298]),
    hold(.375,[.137,-.074,.131],[-1,3,-4],[1,0,-4],[12,-9,5],
      [-.211,1.287,.484],[1,.581,.278]),
    hold(.45,[-.007,-.155,.159],[5,12,3],[13,7,2],[15,-21,-4],
      [-.272,1.179,.565],[1,.269,.209]),
    hold(.511,[-.094,-.294,.163],[10,15,5],[21,7,8],[12,-25,-7],
      [-.314,.864,.66],[1,.117,.123]),
    hold(.555,[-.103,-.305,.166],[11,15,5],[23,4,8],[9,-19,-8],
      [-.307,.82,.675],[1,.091,.096]),
    hold(.635,[-.077,-.235,.151],[7,10,4],[12,1,6],[2,-13,-5],
      [-.283,.985,.595],[1,.213,.158]),
    hold(.727,[.003,-.194,.112],[4,0,1],[7,-4,3],[-3,6,-3],
      [-.268,1.079,.467],[1,.416,.175]),
    hold(.811,[.073,-.145,.077],[2,-7,-3],[4,-6,-1],[-2,17,4],
      [-.254,1.106,.41],[1,.534,.167]),
    hold(.917,[.003,-.127,.004],[3,-9,-2],[7,-4,0],[-5,17,2],
      [-.329,1.039,.376],[1,.604,.137]),
    end,
  ],-15,[
    [.112,hunt],
    [.196,{ankleR:[-.163,.276,.019],footR:[32,-24,2],poleR:[-.392,.34,1]}],
    [.316,{ankleR:[-.106,.492,.199],footR:[36,-13,4],poleR:[-.349,.68,1.24]}],
    [.379,{ankleR:[-.178,.416,.271],footR:[15,-16,2],poleR:[-.424,.541,1.146]}],
    [.45,stampFoot],[.739,stampFoot],
    [.823,{ankleR:[-.237,.211,.063],footR:[17,-26,2],poleR:[-.58,.356,.968]}],
    [.935,hunt],
  ]),
}

// A sliding front grip shortens the lever for the feint. The true thrust
// emerges on a lower line and the feet recover after the head has withdrawn.
const lunge:Pose = {ankleL:[.199,.08,.529],footL:[0,5,0],poleL:[.406,.27,1.26]}
const viper:Motion = {
  id:'druid-viper',title:'살무사의 송곳니',en:'Viper Fang',group:'druid',
  duration:1.97,loop:false,weapon:'staff',yaw:-49,focus:[.015,1,.464],height:2.99,
  tags:['독','찌르기','연속','돌진'],
  markers:[{at:0,label:'경계'},{at:.143,label:'유인'},{at:.259,label:'견제'},
    {at:.373,label:'움츠리기'},{at:.483,label:'일격'},{at:.66,label:'뽑기'}],
  cues:[
    {at:.081,end:.358,kind:'fire',anchor:'tipR',color:firefly,scale:.63},
    {at:.16,end:.314,kind:'slash',anchor:'tipR',color:moss,scale:.66},
    {at:.359,end:.539,kind:'slash',anchor:'tipR',color:firefly,scale:.82},
    {at:.468,end:.698,kind:'burst',anchor:'tipR',color:sap,scale:.57},
    {at:.474,end:.64,kind:'dust',anchor:'footL',color:earth,scale:.75},
    {at:.492,end:.763,kind:'fire',anchor:'tipR',color:moss,scale:.44},
  ],
  sample:cast([
    ready,
    hold(.087,[-.069,-.158,-.057],[5,-15,-2],[12,-16,3],[-11,28,0],
      [-.462,1.018,.229],[.772,.658,.575],.43),
    hold(.143,[-.106,-.181,-.099],[5,-21,-4],[8,-19,7],[-9,35,1],
      [-.508,1.029,.086],[.597,.404,.891],.41),
    hold(.213,[-.041,-.164,-.014],[4,-19,-1],[4,-12,5],[-11,31,-2],
      [-.461,1.128,.216],[.702,.25,.95],.4),
    hold(.259,[.009,-.153,.049],[3,-17,1],[4,-14,3],[-10,29,-4],
      [-.431,1.184,.315],[.681,.163,1],.39),
    hold(.319,[-.06,-.197,-.042],[7,-23,-1],[11,-16,6],[-7,38,-2],
      [-.476,.961,.142],[.648,.269,.923],.405),
    hold(.373,[-.094,-.225,-.081],[9,-26,-3],[14,-16,9],[-11,39,-2],
      [-.508,.843,.063],[.65,.167,.926],.422),
    hold(.428,[-.026,-.183,.053],[5,-22,0],[11,-16,6],[-12,38,-4],
      [-.466,.938,.219],[.551,.09,1],.435),
    hold(.483,[.048,-.212,.218],[6,-22,4],[13,-18,0],[-14,38,-1],
      [-.403,1.061,.497],[.573,.093,1],.44),
    hold(.533,[.068,-.23,.241],[7,-22,5],[16,-19,-1],[-16,39,-1],
      [-.39,1.048,.526],[.566,.081,1],.44),
    hold(.591,[.036,-.215,.191],[6,-23,4],[13,-17,0],[-13,37,-2],
      [-.427,1.059,.43],[.619,.108,1],.436),
    hold(.66,[-.032,-.195,.094],[6,-19,1],[8,-14,3],[-10,32,-4],
      [-.476,.997,.211],[.668,.193,.918],.425),
    hold(.763,[-.079,-.164,.006],[4,-13,-2],[8,-9,6],[-8,22,-3],
      [-.455,.965,.249],[.862,.321,.625],.43),
    hold(.887,[-.041,-.151,-.036],[4,-6,-2],[12,-2,4],[-5,13,-1],
      [-.363,.986,.365],[1,.47,.196]),
    end,
  ],21,[
    [.318,hunt],[.402,{ankleL:[.217,.185,.316],footL:[-13,9,-2]}],
    [.47,lunge],[.692,lunge],
    [.774,{ankleL:[.228,.164,.354],footL:[13,11,-2]}],[.88,hunt],
  ]),
}

// Catch the blow on the upper third of the shaft, fold to the right to
// let it pass, then drive the counter from the hips.
const counter:Motion = {
  id:'druid-ironbark',title:'고목의 반격',en:'Ironbark Counter',group:'druid',
  duration:2.22,loop:false,weapon:'staff',yaw:37,focus:[.091,1.163,.231],height:2.94,
  tags:['근접','지팡이','받아치기','반격'],
  markers:[{at:0,label:'경계'},{at:.152,label:'쳐내기'},{at:.232,label:'흡수'},
    {at:.345,label:'비틀기'},{at:.484,label:'반격'},{at:.705,label:'회수'}],
  cues:[
    {at:.05,end:.205,kind:'slash',anchor:'tipR',color:air,scale:.45},
    {at:.153,end:.365,kind:'burst',anchor:'gripL',color:pollen,scale:.68},
    {at:.184,end:.417,kind:'dust',anchor:'footR',color:earth,scale:.69},
    {at:.332,end:.611,kind:'slash',anchor:'tipR',color:sap,scale:.88},
    {at:.481,end:.707,kind:'burst',anchor:'tipR',color:pollen,scale:.75},
    {at:.516,end:.721,kind:'dust',anchor:'footL',color:earth,scale:.67},
  ],
  sample:cast([
    ready,
    hold(.073,[-.054,-.157,-.019],[5,-8,-2],[9,2,3],[-7,-2,1],
      [-.448,1.076,.421],[.679,1,.135]),
    hold(.152,[-.11,-.191,-.02],[6,-7,-4],[12,5,7],[-13,-3,0],
      [-.5,1.035,.482],[.674,.971,.198]),
    hold(.185,[-.134,-.216,-.061],[6,-11,-5],[14,3,9],[-9,7,1],
      [-.544,.97,.393],[.626,.967,.193]),
    hold(.232,[-.15,-.237,-.11],[7,-17,-5],[17,-8,11],[-6,24,0],
      [-.577,.932,.294],[.547,1,.293]),
    hold(.303,[-.132,-.211,-.115],[5,-19,-4],[9,-18,8],[-4,38,-2],
      [-.576,.986,.203],[.555,.713,.795]),
    hold(.345,[-.118,-.212,-.089],[6,-16,-4],[8,-13,6],[-9,36,-2],
      [-.548,.982,.194],[.752,.403,.922]),
    hold(.416,[-.043,-.192,-.006],[4,-3,-1],[9,8,4],[-11,14,-1],
      [-.385,1.056,.403],[.935,.134,.454]),
    hold(.484,[.057,-.167,.059],[3,12,3],[9,13,-1],[-7,-11,1],
      [-.105,1.137,.617],[1,.082,-.219]),
    hold(.541,[.091,-.139,.076],[0,16,4],[3,17,-4],[-4,-18,3],
      [.005,1.27,.574],[.922,.28,-.421]),
    hold(.609,[.081,-.102,.061],[-3,14,3],[-6,15,-7],[-5,-19,6],
      [-.008,1.403,.53],[.755,.607,-.398]),
    hold(.705,[.035,-.111,.029],[-1,5,1],[-3,6,-4],[-4,-4,3],
      [-.081,1.346,.452],[.677,.903,-.213]),
    hold(.802,[-.019,-.143,-.008],[3,-3,-1],[7,1,1],[-4,9,0],
      [-.281,1.104,.397],[.811,.746,-.019]),
    hold(.902,[-.043,-.159,-.035],[5,-10,-2],[12,-5,4],[-6,17,-2],
      [-.388,.954,.356],[1,.514,.079]),
    end,
  ],19),
}

// For the diving strike the authored limb poses are relative to a moving
// floor. Add a gravity arc to the whole body and both knee pole targets.
const duration = 2.32
const launch = .293
const land = .557
const flight = (land-launch)*duration
const riseSpeed = 9.81*flight/2
const forwardSpeed = .352/flight
const landing:Pose = {
  ankleL:[.201,.08,.522],footL:[0,11,0],poleL:[.456,.347,1.213],
  ankleR:[-.264,.08,.161],footR:[0,-24,0],poleR:[-.676,.309,.99],
}
// The boot rolls about the ball of the foot during takeoff and landing.
// The pivot is .156 m ahead of the ankle and .080 m below it.
function onToes(base:Pose, left:number, right:number):Pose {
  const feet:Pose = {}
  for(const side of ['L','R'] as const) {
    const foot = `foot${side}` as const
    const ankle = `ankle${side}` as const
    const pitch = side==='L' ? left : right
    const yaw = base[foot]![1]
    const c = Math.cos(rad(pitch)), s = Math.sin(rad(pitch))
    const dz = .156*(1-c)+.08*s
    const [x,,z] = base[ankle]!
    feet[ankle] = [x+dz*Math.sin(rad(yaw)),.08*c+.156*s,z+dz*Math.cos(rad(yaw))]
    feet[foot] = [pitch,yaw,0]
  }
  return feet
}
const divePose = cast([
  ready,
  hold(.114,[-.057,-.171,-.068],[5,-10,-2],[11,-9,3],[-9,18,-1],
    [-.41,.964,.302],[1,.526,.193]),
  [.211,[-.09,-.268,-.143],[10,-13,-3],[22,-4,6],[-13,18,-2],
    [-.453,.833,.279],[.911,.531,.198],[.056,.974,.399],42,.38,.45],
  [.261,[-.067,-.164,-.106],[5,-8,-2],[7,4,4],[-12,11,-2],
    [-.498,.968,.273],[.576,.94,.119],[.169,1.104,.407],34],
  [launch,[-.046,-.043,-.051],[-1,-3,-1],[-3,3,2],[-15,7,-3],
    [-.542,1.216,.246],[.071,1,.073],[.35,1.275,.386],13],
  [.36,[-.023,-.043,.038],[-3,6,0],[-6,7,1],[-9,-8,-2],
    [-.67,1.321,.278],[-.395,.952,-.204],[.661,1.486,.242],17],
  [.408,[.003,-.043,.103],[-2,8,1],[1,1,-2],[5,-7,2],
    [-.708,1.341,.369],[-.173,.947,.083],[.73,1.54,.119],25],
  [.467,[.024,-.043,.181],[3,3,2],[8,-8,2],[9,7,1],
    [-.678,1.258,.505],[.223,.503,.795],[.687,1.445,.193],39],
  [.516,[.039,-.043,.246],[6,1,3],[14,-7,3],[11,7,1],
    [-.595,1.129,.659],[.394,-.073,.934],[.548,1.291,.367],43],
  [land,[.047,-.043,.301],[7,3,3],[17,-3,3],[12,1,-2],
    [-.51,.992,.731],[.55,-.599,.814],[.476,1.169,.465],23],
  [.608,[.06,-.235,.347],[11,8,3],[26,3,4],[9,-9,-2],
    [-.384,.816,.879],[.741,-.699,.623],[.483,.911,.521],1],
  [.658,[.055,-.258,.339],[12,9,2],[27,6,3],[6,-14,-3],
    [-.346,.788,.89],[.804,-.694,.559],[.439,.834,.542],-16],
  [.736,[.032,-.184,.263],[6,4,1],[14,7,3],[0,-11,-2],
    [-.365,.916,.735],[.995,-.233,.338],[.322,1.031,.592],11],
  [.808,[.053,-.16,.134],[5,-3,1],[11,1,2],[-4,7,-2],
    [-.316,1.004,.538],[1,.291,.061],[.187,1.116,.546],32,.21,.45],
  hold(.878,[-.028,-.156,.043],[4,-8,-1],[11,-2,3],[-4,14,-1],
    [-.358,1.027,.431],[1,.503,.049]),
  hold(.943,[-.046,-.139,-.019],[3,-9,-2],[9,-4,2],[-6,16,1],
    [-.381,1.036,.373],[1,.579,.071]),
  end,
],13,[
  [.23,hunt],
  [launch,onToes(hunt,20,21)],
  [.395,{ankleL:[.212,.341,.345],footL:[23,12,-2],poleL:[.477,.573,1.078],
    ankleR:[-.241,.367,-.204],footR:[55,-25,-4],poleR:[-.532,.311,.897]}],
  [.473,{ankleL:[.193,.308,.487],footL:[6,10,-2],poleL:[.431,.528,1.141],
    ankleR:[-.219,.324,-.096],footR:[48,-23,-5],poleR:[-.503,.297,.956]}],
  [land,{...onToes(landing,21,25),poleL:landing.poleL,poleR:landing.poleR}],
  [.591,landing],[.719,landing],
  [.781,{ankleR:[-.295,.186,.008],footR:[13,-29,-3]}],
  [.846,{ankleR:hunt.ankleR,footR:hunt.footR,poleR:hunt.poleR,
    ankleL:landing.ankleL,footL:landing.footL,poleL:landing.poleL}],
  [.9,{ankleL:[.224,.19,.31],footL:[16,13,2]}],
  [.959,hunt],
])
const dive:Motion = {
  id:'druid-harrier',title:'매의 급강하',en:'Harrier Dive',group:'druid',
  duration,loop:false,weapon:'staff',yaw:-39,focus:[.044,1.418,.416],height:4.06,
  tags:['도약','공중','내려찍기','강습'],
  markers:[{at:0,label:'경계'},{at:.211,label:'도약 준비'},{at:launch,label:'이륙'},
    {at:.425,label:'활공'},{at:land,label:'착지'},{at:.609,label:'충격'},{at:.808,label:'회수'}],
  cues:[
    {at:.241,end:.433,kind:'dust',anchor:'floor',color:earth,scale:1.05},
    {at:.293,end:.528,kind:'slash',anchor:'gripL',color:dew,scale:.84},
    {at:.384,end:.637,kind:'slash',anchor:'tipR',color:air,scale:1.03},
    {at:.557,end:.731,kind:'dust',anchor:'footL',color:earth,scale:1.16},
    {at:.607,end:.796,kind:'burst',anchor:'tipR',color:firefly,scale:.6},
    {at:.623,end:.815,kind:'dust',anchor:'floor',color:earth,scale:1.14},
  ],
  sample(t) {
    const pose=divePose(t)
    if((t>.23&&t<=launch)||(t>=land&&t<.591)){
      Object.assign(pose,onToes(t<=launch ? hunt : landing,pose.footL![0],pose.footR![0]))
    }
    // Match the ballistic velocity on both sides of foot contact. The
    // push starts from rest and the landing decelerates into a deep bend.
    if(t>.211&&t<=launch){
      const u=(t-.211)/(launch-.211)
      const span=(launch-.211)*duration
      pose.move![1]=-.268+.225*u**(riseSpeed*span/.225)
      pose.move![2]=-.143+u*u*(.092*(3-2*u)+forwardSpeed*span*(u-1))
    }
    if(t>launch&&t<land){
      const u=(t-launch)/(land-launch)
      const h=riseSpeed*flight*u*(1-u)
      const dz=-.051+.352*u-pose.move![2]
      for(const key of ['move','ankleL','ankleR','poleL','poleR'] as const){
        pose[key]![1]+=h
        pose[key]![2]+=dz
      }
    }
    if(t>=land&&t<.658){
      const span=(.658-land)*duration
      const remaining=(.658-t)/(.658-land)
      pose.move![1]=-.258+.215*remaining**(riseSpeed*span/.215)
    }
    if(t>=land&&t<.608){
      const span=(.608-land)*duration
      const u=(t-land)/(.608-land)
      pose.move![2]=.301+.046*u*u*(3-2*u)+forwardSpeed*span*u*(1-u)**2
    }
    return pose
  },
}

export default [briar,wind,moth,stamp,viper,seed,counter,dive] satisfies Motion[]
