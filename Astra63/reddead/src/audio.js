// Mercy Creek • small acoustic instruments. Every buffer is made in memory.
const SR = 24000, TAU = 2 * Math.PI
const clamp = n => Math.max(0, Math.min(1, n))
const rand = (a = 0, b = 1) => a + Math.random() * (b - a)
const near = (distance, radius) => 1 / (1 + (distance / radius) ** 2)

// Sum decaying modes into an impulse response. Frequency and damping specify
// the material, while a little jitter keeps repeated impacts from phasing.
function strike(out, start, modes) {
  for (const [freq, amp, tail] of modes) {
    const w = TAU * freq / SR, decay = Math.exp(-5 / (SR * tail))
    const a = 2 * decay * Math.cos(w), b = decay * decay
    let x = 0, y = -Math.sin(w) * amp
    const end = Math.min(out.length, Math.ceil((start + tail) * SR))
    for (let i = Math.floor(start * SR); i < end; i++) {
      const next = a * x - b * y
      out[i] += x
      y = x
      x = next
    }
  }
}

// A burst of friction, breath or splashing water between two cutoffs.
function brush(out, start, span, amp, low, high, attack = .01, pulse = 0) {
  const l = 1 - Math.exp(-TAU * low / SR), h = 1 - Math.exp(-TAU * high / SR)
  const offset = Math.floor(start * SR), length = Math.min(out.length - offset, span * SR)
  let lp = 0, hp = 0
  for (let i = 0; i < length; i++) {
    lp += h * (rand(-1, 1) - lp)
    hp += l * (lp - hp)
    const t = i / SR, env = Math.min(1, t / attack) * (1 - i / length) ** 2
    const trill = pulse ? .64 + .36 * Math.sin(TAU * pulse * t * (1 - .33 * t)) : 1
    out[offset + i] += amp * env * trill * (lp - hp)
  }
}

function impact(out, surface, boot) {
  const wood = surface === 'wood', mud = surface === 'mud'
  const water = surface === 'water', gravel = surface === 'gravel'
  const f = rand(76, 94)
  strike(out, .004, [[f,.43,.128],[f*1.49,.18,.08],[216,.2,.048]])
  brush(out, 0, .12, 1.2, 74, 850, .002)
  if (!boot) {
    strike(out, .008, [[373,.24,.045],[637,.15,.04],[1290,.045,.025]])
    strike(out, .024, [[451,.12,.038],[923,.05,.021]])
  }
  brush(out, .004, .06, boot ? .24 : .39, 650, 4800, .001)
  if (wood) {
    strike(out, .005, [[111,.34,.28],[307,.21,.176],[776,.19,.12],[1930,.09,.05]])
    strike(out, .037, [[173,.14,.18],[376,.12,.11]])
  } else if (mud || water) {
    brush(out, .014, .28, .84, 330, water ? 5400 : 1460, .032)
    brush(out, .099, .23, .35, 620, water ? 7100 : 2450, .033)
    for (let i = 0; i < 28; i++) {
      const hz = rand(410, water ? 3400 : 1200)
      strike(out, rand(.04,.3), [[hz,rand(.012,.056),rand(.01,.042)]])
    }
  } else {
    brush(out, .005, .17, gravel ? .4 : .27, 1450, 8000, .021)
    for (let i = 0; i < (gravel ? 20 : 6); i++)
      brush(out, rand(.015,.14), .019, rand(.03,.21), 900, 6300, .001)
  }
}

// Fractional-period damped string. A moving pick position leaves notches in
// the spectrum and the high partials die away faster than the fundamental.
function string(out, hz) {
  const delay = SR / hz, n = Math.floor(delay), frac = delay - n
  const pick = rand(.17, .32)
  let low = 0
  for (let i = 0; i < n; i++) {
    const p = i / n
    const displacement = Math.min(p / pick, (1 - p) / (1 - pick))
    out[i] = (displacement - .5) * .8 + .16 * rand(-1, 1)
  }
  for (let i = n; i < out.length; i++) {
    const v = out[i - n] * (1 - frac) + (out[i - n - 1] || 0) * frac
    low = low * .3 + v * .7
    out[i] = .986 * (v * .57 + low * .43)
  }
  strike(out, 0, [[101,.19,.185],[205,.12,.13],[356,.09,.095]])
  brush(out, 0, .053, .11, 1200, 6000, .001)
}

function whistle(out, train) {
  // A small steam chord with the pressure dropping as the valve closes.
  const pitches = train ? [274,328,411,486,552] : [1250, 2500]
  const phases = new Float64Array(pitches.length)
  for (let i = 0; i < out.length; i++) {
    const t = i / SR, p = i / out.length
    const bend = train ? .986 + .026 * Math.sin(p * Math.PI) - .027 * p
      : 1 + .28 * Math.sin(Math.sqrt(p)*Math.PI) - .13 * p
    const env = Math.min(1, p * 11, (1-p) * 5)
    const period = (bend + .005 * Math.sin(t * 36) + rand(-.004,.004)) / SR
    for (let k = 0; k < pitches.length; k++) {
      let phase = phases[k] + pitches[k] * period
      if (phase > .5) phase -= 1
      phases[k] = phase
      // Soft parabolic pipe waves share a trace of reedy third harmonic.
      const wave = phase * 8 * (1 - Math.abs(phase) * 2)
      out[i] += wave * env * (train ? .13 : k ? .043 : .53)
    }
  }
  brush(out, 0, out.length / SR, .52, 320, 4200, .1)
}

function meadowlark(out) {
  // A descending phrase followed by two shortened replies.
  for (const [start, length, root, sweep] of [[0,.22,2240,760],[.33,.11,1810,390],[.46,.16,1640,525]]) {
    let phase = 0
    for (let i = 0; i < SR * length; i++) {
      const p = i / (SR * length)
      const freq = root + sweep * Math.sin(Math.PI * (p + .13)) - 560*p + 47*Math.sin(p*29)
      phase += TAU * freq / SR
      const env = Math.sin(Math.PI * p)
      out[Math.floor(start*SR) + i] = (.54*Math.sin(phase)+.061*Math.sin(phase*2))*env*env
    }
  }
}

export function createAudio() {
  let ctx, main, mix, room, music, noise, beds
  let prevVolume = -1, previousTime = -1, lastState = null
  let paw = 0, beat = 0, musicClock = 0, nextBedUpdate = 0
  const buffers = new Map(), timers = new Map()

  function gain(to, amount) {
    const node = ctx.createGain()
    node.gain.value = amount
    node.connect(to)
    return node
  }
  function move(param, value, tau = .08) {
    param.setTargetAtTime(value, ctx.currentTime, tau)
  }
  function sample(name, length, fill) {
    if (!buffers.has(name)) {
      const buf = ctx.createBuffer(1, Math.ceil(length * SR), SR)
      const out = buf.getChannelData(0)
      fill(out)
      const ramp = Math.min(out.length >> 2, 240)
      for (let i = 0; i < ramp; i++)
        out[out.length - 1 - i] *= i / ramp
      buffers.set(name, buf)
    }
    return buffers.get(name)
  }
  function play(buf, volume, pan = 0, rate = 1, delay = 0, bus = mix) {
    if (!(volume > .0006)) return
    const src = ctx.createBufferSource(), place = ctx.createStereoPanner()
    src.buffer = buf
    src.playbackRate.value = rate
    place.pan.value = Math.max(-1, Math.min(1, pan))
    src.connect(place).connect(gain(bus, volume))
    src.start(ctx.currentTime + delay)
  }
  function note(hz, volume, delay = 0, pan = 0, bus = mix) {
    play(sample('string'+hz, 2.1, out => string(out,hz)), volume, pan, 1, delay, bus)
  }
  function bed(frequency, resonance, type = 'bandpass') {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter()
    const amp = gain(mix, 0), place = ctx.createStereoPanner()
    src.buffer = noise
    src.loop = true
    src.playbackRate.value = rand(.82,1.04)
    filter.type = type
    filter.frequency.value = frequency
    filter.Q.value = resonance
    src.connect(filter).connect(place).connect(amp)
    src.start(ctx.currentTime, rand(0,2))
    return (volume, pan, freq) => {
      move(amp.gain, volume)
      move(place.pan, pan)
      if (freq) move(filter.frequency, freq, .2)
    }
  }
  function start() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      return
    }
    if (!window.AudioContext) return
    ctx = new AudioContext()
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -13
    limiter.ratio.value = 6
    limiter.knee.value = 10
    limiter.connect(ctx.destination)
    main = gain(limiter, 0)
    mix = gain(main, 1)
    music = gain(mix, 0)
    room = gain(main, .08)
    // Staggered, damped reflections strengthen under the trestle and eaves.
    for (const [seconds,pan] of [[.069,-.69],[.112,.71]]) {
      const echo = ctx.createDelay(.25), filter = ctx.createBiquadFilter()
      const channel = ctx.createStereoPanner()
      channel.pan.value = pan
      filter.frequency.value = 1800
      echo.delayTime.value = seconds
      mix.connect(echo).connect(filter).connect(channel).connect(room)
      filter.connect(gain(echo, .29))
    }
    noise = sample('air', 4.7, out => {
      for (let i = 0; i < out.length; i++) out[i] = rand(-1,1)
    })
    beds = {
      gust: bed(185,.66), grass: bed(1340,.81), stream: bed(568,.64),
      drizzle: bed(2440,.64), rain: bed(4900,.36), roof: bed(323,1.1),
      mill: bed(812,.78), train: bed(110,.74), wheels: bed(1480,1)
    }
    ctx.resume().catch(() => {})
  }

  function cue(name) {
    if (!ctx) return
    if (name === 'paper' || name === 'talk' || name === 'mount') {
      const paper = name === 'paper'
      play(sample(name, .64, out => {
        brush(out, 0, .34,.44,230, paper ? 8100 : 1750,.053)
        brush(out, .18,.36,.28,500, paper ? 6600 : 3100,.026)
        if (paper) {
          for (let j = 0; j < 20; j++) brush(out, rand(.045,.34),.024,.2,630,7000,.002)
        } else if (name === 'mount') {
          strike(out, .08, [[581,.21,.19],[1870,.13,.14],[2880,.085,.24]])
          strike(out, .28, [[84,.49,.22],[151,.23,.18],[360,.1,.14]])
        }
      }), paper ? .49 : .36, -.18, rand(.92,1.11))
    } else if (name === 'clue') {
      note(146.83,.185)
      note(220,.125,.093,-.3)
    } else if (name === 'whistle') {
      const call = sample('whistle',.36, out => whistle(out, false))
      play(call,.174,-.16, .95)
      play(call,.14,-.1,1.14,.335)
    } else if (name === 'fail' || name === 'finish') {
      const chord = name === 'finish' ? [73.42,110,146.83,220,329.63] : [110,103.83,73.42]
      chord.forEach((hz,i) => note(hz,.21,i*.16,rand(-.38,.38)))
    }
  }

  function step(surface, boot, volume, pan, rate = 1) {
    const buffer = sample(surface + boot + Math.floor(rand(0,3)), .36, out => impact(out,surface,boot))
    play(buffer, volume * rand(.81,1.03), pan, rate * rand(.92,1.08))
  }
  function update(dt, s) {
    if (!ctx || !s) return
    const volume = s.paused ? 0 : clamp(s.volume ?? .7)
    if (volume !== prevVolume) {
      move(main.gain, volume, .025)
      prevVolume = volume
    }
    if (!volume || ctx.state !== 'running') return
    const {time:t,x,z,wet,yaw,mounted,surface,chase} = s
    const speed = Math.abs(s.speed), danger = clamp(s.danger || 0)
    const at = (a,b) => {
      const dx = a - x, dz = b - z, d = Math.hypot(dx,dz)
      return [d, .86 * (dx * Math.cos(yaw) + dz * Math.sin(yaw)) / Math.max(2,d)]
    }
    if (t < previousTime || t - previousTime > 3) {
      timers.clear()
      nextBedUpdate = 0
    }
    previousTime = t
    function due(key, seconds, initial = 0) {
      if (!timers.has(key)) timers.set(key,t+initial)
      if (t < timers.get(key)) return false
      timers.set(key, t + seconds)
      return true
    }
    const [mill, millPan] = at(-17,-185), [creek, creekPan] = at(x,0)
    const [train, trainPan] = at(30,-100+t*13)
    const rail = t < 25 ? near(train,35) * clamp((25-t)/3) : 0
    const shelter = clamp((10 - Math.hypot(x+6,z+180))/3)
    const bridge = clamp((8 - Math.abs(x-30))/5) * clamp((29 - Math.abs(z))/6)
    if (ctx.currentTime >= nextBedUpdate) {
      nextBedUpdate = ctx.currentTime + .052
      const gust = Math.sin(t*.55)+Math.sin(t*1.3+.34)*.31
      beds.gust(.133 + .048*gust + .006*speed, Math.sin(t*.23)*.39, 181+gust*32+speed*6)
      beds.grass(.017 + .006*gust + speed*.001, -.52, 1340 + gust*140)
      beds.stream(.099*near(creek,10), creekPan, 625+Math.sin(2*t)*75)
      beds.drizzle(wet*.061*(1-.7*shelter),-.6)
      beds.rain(wet*.044*(1-.83*shelter),.67)
      beds.roof(wet*.144*shelter,-.18)
      beds.mill(.17*near(mill,24)*(1-.57*shelter),millPan)
      beds.train(.57*rail,trainPan)
      beds.wheels(.096*rail,trainPan)
      move(room.gain, .091 + .29*bridge + .16*shelter)
    }

    if (speed > .21) {
      const footHz = mounted ? Math.min(speed*.94,.75 + speed*.14,2.4) : .84 + .19*speed
      const old = paw
      paw = mounted && Number.isFinite(s.stridePhase) ? s.stridePhase % 1 : (paw + footHz * dt) % 1
      const beats = !mounted ? [0,.5] : speed < 3 ? [0,.25,.5,.75]
        : speed < 6 ? [0,.5] : speed < 9 ? [0,.20,.4] : [0,.12,.24,.36]
      for (let hit = 0; hit < beats.length; hit++) {
        const p = beats[hit]
        if (!(old < paw ? p > old && p <= paw : old > paw && (p > old || p <= paw))) continue
        const force = mounted ? .22 + .012*speed : .157
        step(surface,!mounted,force,hit%2 ? -.17 : .17)
        if (mounted && hit === 0) {
          play(sample('leather',.26,out => {
            brush(out,0,.244,.36,350,1740,.043)
            strike(out,.065,[[1379,.13,.147],[2250,.096,.099],[4120,.036,.168]])
          }), .24, -.23, rand(.82,1.13))
        }
      }
    } else paw = mounted && Number.isFinite(s.stridePhase) ? s.stridePhase % 1 : .985

    const work = Math.max(1-clamp(s.stamina ?? 1), clamp(speed/11))
    if (due('snort',work > .46 ? .82+(1-work)*.87 : rand(5.1,10),1.1)) {
      const [d,p] = mounted ? [0,.061] : at(s.horseX ?? 2000, s.horseZ ?? 2000)
      play(sample('breath',.86,out => {
        brush(out,0,.79,1.38,98,667,.095,28)
        brush(out,.03,.58,.35,460,2180,.073,21)
        brush(out,.38,.46,.23,610,3600,.15)
      }), (.2 + work*.265)*near(d,6),p,rand(.81,1.07)+work*.22)
    }
    if (wet > .06 && due('rain',rand(.038,.22))) {
      const drop = shelter > .42 ? 'tin' : 'drop'
      play(sample(drop,.118,out => {
        if (drop === 'tin') strike(out,0,[[906,.21,.056],[410,.35,.11],[1381,.16,.07]])
        brush(out,0,.07,.99,1200,6800,.001)
      }), wet*rand(.014,.066),rand(-1,1),rand(.64,1.35))
    }
    if (wet < .35 && !chase && due('birds',rand(8,22),rand(2,6))) {
      const bird = sample('lark',.65,meadowlark)
      const pitch = rand(.79,1.17), side = rand(-.88,.88)
      play(bird,rand(.035,.068),side,pitch)
      if (Math.random()<.6) play(bird,.029,-side,pitch*.9,rand(.84,1.65))
    }
    if (creek < 18 && due('ripple',rand(.13,.58))) {
      const wave = sample('ripple',.34,out => {
        brush(out,0,.32,.66,440,2770,.082)
        for(let i=0;i<12;i++) strike(out,rand(.02,.24),[[rand(520,2130),rand(.036,.15),rand(.018,.052)]])
      })
      play(wave,.13*near(creek,9),creekPan+rand(-.45,.45),rand(.64,1.16))
    }
    if (t < 25 && rail > .022) {
      const pitch = 1 - .035*(-100+t*13-z)/Math.max(2,train)
      if (due('rail',.258)) {
        play(sample('piston',.29,out => {
          brush(out,.02,.26,.55,120,1980,.02)
          strike(out,.003,[[94,.33,.14],[409,.13,.19],[1520,.11,.076]])
          strike(out,.096,[[126,.19,.19],[782,.12,.13]])
        }), .38*rail,trainPan,pitch)
      }
      if (t > 1 && t < 10 && due('steam',4.08)) {
        play(sample('steam',1.75,out => whistle(out,true)), .34*near(train,86),trainPan,pitch)
      }
    }
    if (due('bell',rand(51,86),3.1)) {
      const [d,p] = at(0,93)
      const bell = sample('bell',3.5,out => strike(out,0,[
        [209,.24,3.4],[418,.38,3],[421,.17,2.9],[499,.18,2.31],[627,.11,1.75],[841,.19,1.7],[1385,.17,.66]
      ]))
      play(bell,.25*near(d,95),p)
      play(bell,.21*near(d,95),p,.998,1.36)
    }
    if (mill < 98 && due('mill',.853)) {
      play(sample('spoke',.91,out => {
        strike(out,0,[[86,.4,.28],[155,.26,.24],[511,.14,.144]])
        brush(out,.11,.76,.58,440,2900,.095)
        brush(out,.34,.55,.23,236,966,.19,14)
      }),.56*near(mill,31),millPan,rand(.78,1))
    }
    if (s.ending === 'print' && due('press',1.12)) {
      const [d,p] = at(9,146)
      play(sample('press',1,out => {
        strike(out,0,[[117,.51,.18],[311,.24,.14],[2260,.12,.12]])
        strike(out,.183,[[81,.53,.29],[443,.18,.14],[851,.11,.12]])
        brush(out,.36,.59,.54,650,4700,.105)
        strike(out,.71,[[217,.19,.22],[483,.081,.24]])
      }),.51*near(d,13),p)
    }
    if (chase !== lastState) {
      lastState = chase
      move(music.gain, chase ? 1 : 0, chase ? .53 : .24)
      beat = 0
      musicClock = 0
    }
    if (chase) {
      if (due('riders',rand(.087,.17))) {
        const pan = s.pursuer ? at(...s.pursuer)[1] : .46*Math.sin(t*1.3)
        step(surface,false,.059+.162*danger,pan+rand(-.22,.22),.79)
      }
      musicClock -= dt
      if (musicClock <= 0) {
        musicClock += .246 - danger*.052
        const notes = [73.42,0,110,0,146.83,0,110,82.41,73.42,0,110,0,164.81,174.61,110,0]
        const hz = notes[beat % notes.length]
        if (hz) note(hz,.175+.09*danger,0,beat%4 ? -.23 : .23,music)
        if (beat%4 === 0) play(sample('drum',.49,out => {
          strike(out,0,[[56,.59,.45],[83,.31,.29],[133,.16,.21]])
          brush(out,0,.094,.54,92,710,.008)
        }),.42,0,1,0,music)
        beat++
      }
    }
  }
  return {start, update, cue}
}
