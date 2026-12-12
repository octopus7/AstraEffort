// Lowercase levers hold while occupied. Capitals are sprung pressure plates.
// u/v/w (U/V/W) bridge gaps horizontally (vertically). 1/2/3 are lifts.
// Matching labels on multiple switches mean they form a series circuit.
import {buildLevel} from './engine.js'
const plans = [
  ['First Light',[
    '...##o',
    '.###.#',
    's#..#g',
    '.####.',
  ],'','Pick up the floating gear, then fit it into the gold socket.','Walk right, take the lower gallery to the gear, then head up to the socket.'],
  ['A Second Self',[
    'a#..#o',
    '.#..#.',
    '.##u#g',
    's#..##',
  ],'','An echo can hold a lever while you cross.','Start Record, walk to A, then save the echo. Now walk to the gear. Your echo will replay and hold A.'],
  ['The Clasp',[
    'g#..#a',
    '.####.',
    '.#..#.',
    'o#..#s',
  ],'a','The socket needs A and the gear at the same time.','Record a trip from the start straight up to A. Save there, then visit the gear and socket yourself.'],
  ['Birdcage',[
    '..#go.',
    '..#.#.',
    'a#1...',
    '.##s..',
  ],'','Power the lift, then walk through it to the high floor.','Leave an echo at lever A. Walk to the gear via the striped lift. It rises when you head for the upper floor.'],
  ['Borrowed Time',[
    '...##o',
    'A..#..',
    '##u##.',
    's#..#g',
  ],'','A round plate stays lit for three seconds after you leave.','No echo needed. Step on A, turn back and cross its bridge before the light runs out.'],
  ['Split Seconds',[
    'a#..#g',
    '.#..#.',
    '.#su#o',
    'b#..##',
  ],'b','A spans the gap. B unlocks the socket.','Leave one echo at each lever. They rewind together whenever you start a new take.'],
  ['Counterweight',[
    '...##b',
    'a..U..',
    '#s##..',
    '...#vg',
    '.....o',
  ],'','An echo can use a bridge built by an earlier take.','Record A first. On your next take, cross the vertical bridge and hold B. Then collect the gear below.'],
  ['Two Halves',[
    '.a..g#',
    '.#..##',
    's##u#.',
    'g#..#o',
  ],'a','Both gears must reach the same socket.','Record A. Pick up the lower gear first, cross to the upper one and carry both to the socket.'],
  ['The Duet',[
    '#a..#o',
    '#..##.',
    's#u#g.',
    '.#..##',
    '.a....',
  ],'','Two levers share A. Both must be held.','Record the upper lever, then the lower one. The same letter means they work as a pair.'],
  ['High Note',[
    '...#b.',
    'a..#..',
    '##s1..',
    '##..#o',
    'g#vv#.',
  ],'b','Take an echo up the lift to reach B.','Record A. Ride the lift to B while recording a second echo. Then take the gear across the lower bridge.'],
  ['Afterglow',[
    '..##go',
    'a.U...',
    '#s#..b',
    '######',
    '.A....',
  ],'b','A plate and a lever can complete the same circuit.','Hold lever A with an echo. Record B on the right. Step on plate A yourself, then hurry up through the middle.'],
  ['The Third Hand',[
    '.a..#o',
    '.#..#.',
    'b#su#g',
    '.#..#.',
    '.c....',
  ],'bc','The last two locks need two more hands.','Leave one echo on each of A, B and C. If a take misses, undo the newest one.'],
  ['Chime Relay',[
    '..#ub.',
    'a.#..o',
    '#s#..#',
    'g.#v#c',
    '..##..',
  ],'abc','Pass the signal from A to B to C.','Record A, then B across the upper gap, then C across the lower one. Take the left gear before crossing to the socket.'],
  ['Under Glass',[
    '.g#b..',
    '...#..',
    'a##1..',
    '.#..#g',
    'os#v##',
  ],'b','Ride down to return a gear to the lower gallery.','Leave one echo at A and send another up to B. Ride up for the first gear, come down, then cross B and back for the other.'],
  ['Pendulum',[
    '..b..B',
    '..#..#',
    's#1.#o',
    '#...#.',
    'a#uu#g',
  ],'b','A short pulse can finish a longer circuit.','Keep the low lever A held and record B via the lift. Then cross A, collect the gear and leave plate B for the socket.'],
  ['Twin Bells',[
    'g#..#o',
    '.#..#.',
    '.1..2.',
    'a#s##b',
    '..cg..',
  ],'c','Two elevators lead to different upper galleries.','Record A, B and C. Carry a gear down from the left, collect the lower gear, then ascend on the right.'],
  ['The Escapement',[
    'a..##b',
    '#..U..',
    '#s##..',
    'A..#w#',
    '.g#c.o',
  ],'b','Let an echo step on a plate on its way to a lever.','One echo can touch plate A then run up to lever A. Send another across the upper gap in time. Record C and bring the gear to the socket.'],
  ['Interlock',[
    '..#c..',
    'a.2..o',
    '#u#..#',
    '#.bvg#',
    'sA..#C',
  ],'c','Bookend the crossing with two timed signals.','Touch the low A plate on your first recording, then hurry to lever A. Send echoes to B and up the lift to C. After the gear, use the C plate to light the socket.'],
  ['Last Minute',[
    '.a..#g',
    '.#..U.',
    's#u#Bb',
    'A..V..',
    'g#.#co',
  ],'bc','Two brief signals must line up with C.','Record a trip via plate A to lever A. Send a second echo to B across its plate. Record C through both bridges. Get the lower and upper gears, then let the echoes catch up at the socket.'],
  ['Second Hand',[
    '...#c..',
    '.a.2..o',
    '.#u#..#',
    's#.Bw##',
    'gA.b..g',
  ],'bc','Align all three echoes and fit the final gears.','Touch plate A on the way to lever A. Send a second echo across plate B to its lever. Send the third straight up the lift to C. Collect both gears and wait at the socket for B and C to align.']
]
export const levels=plans.map(([name,rows,locks,objective,hint],index)=>buildLevel({index,name,rows,locks,objective,hint}))
