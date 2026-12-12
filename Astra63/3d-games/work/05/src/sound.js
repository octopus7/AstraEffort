const vary = (lo, hi) => lo + Math.random() * (hi - lo)
const ease = (node, value, time, seconds) => node.gain.setTargetAtTime(value, time, seconds)

// All voices use the audio clock. The game loop supplies travel and camera position.
export class RailwayAudio {
  constructor() {
    this.enabled = false
    this.phase = this.beat = 0
    this.near = 1
    this.next = Object.create(null)
  }

  enable(on = true) {
    if (!on) {
      this.enabled = false
      if (this.ctx) ease(this.master, 0, this.ctx.currentTime, .025)
      return false
    }
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Audio) return false
      if (!this.ctx) this.init(new Audio())
      const ctx = this.ctx
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      ease(this.master, .78, ctx.currentTime, .055)
      this.enabled = true
    } catch {
      this.ctx?.close().catch(() => {})
      this.ctx = null
      this.enabled = false
    }
    return this.enabled
  }

  gain(dest, value) {
    const node = this.ctx.createGain()
    node.gain.value = value
    node.connect(dest)
    return node
  }

  init(ctx) {
    this.ctx = ctx
    this.master = this.gain(ctx.destination, 0)
    this.mix = ctx.createDynamicsCompressor()
    this.mix.threshold.value = -17
    this.mix.ratio.value = 3
    this.mix.knee.value = 15
    this.mix.connect(this.master)
    this.engine = this.gain(this.mix, this.near)

    // A distant, darker return across the valley, restricted to the whistle.
    this.horn = this.gain(this.mix, 1)
    const delay = ctx.createDelay(), ridge = ctx.createBiquadFilter()
    delay.delayTime.value = .31
    ridge.frequency.value = 905
    this.horn.connect(delay).connect(ridge).connect(this.gain(this.mix, .22))
    this.pipe = ctx.createPeriodicWave(new Float32Array(7),
      new Float32Array([0, 1, .31, .17, .065, .042, .017]))

    // Short shared noise table. Random offsets keep exhaust strokes distinct.
    this.noise = ctx.createBuffer(1, 32000, 16000)
    const samples = this.noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = vary(-1, 1)
    this.wind = this.air(this.mix, 0, 580, 0, 0, 'lowpass')
    this.leaves = this.air(this.mix, 0, 1750, 0, 0)
    this.steam = this.air(this.engine, 0, 3330, 0, 0)
    this.rolling = this.air(this.engine, 0, 180, 0, 0, 'lowpass')
    this.birdAt = 1.8
    this.localAt = 3
  }

  voice(src, out, bus, t, level, length, attack) {
    const amp = this.gain(bus, 0)
    out.connect(amp)
    if (length) {
      amp.gain.setValueAtTime(0, t)
      amp.gain.linearRampToValueAtTime(level, t + attack)
      amp.gain.exponentialRampToValueAtTime(.00001, t + length)
    }
    if (src.buffer) src.start(t, vary(0, 1.9))
    else src.start(t)
    if (length) src.stop(t + length + .01)
    return amp
  }

  air(bus, t, hz, level, length, type = 'bandpass', attack = .009) {
    const src = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter()
    src.buffer = this.noise
    src.loop = true
    filter.type = type
    filter.frequency.value = hz
    filter.Q.value = .8
    src.connect(filter)
    return this.voice(src, filter, bus, t, level, length, attack)
  }

  note(bus, t, hz, level, length, end = hz, type = 'sine', attack = .004) {
    const osc = this.ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(hz, t)
    if (end !== hz) osc.frequency.exponentialRampToValueAtTime(end, t + length * .62)
    this.voice(osc, osc, bus, t, level, length, attack)
  }

  whistle(t) {
    const power = .36 + .64 * this.near
    this.air(this.horn, t, 2450, .14 * power, 1.25, 'bandpass', .09)
    this.air(this.horn, t + .96, 1720, .085 * power, .85, 'bandpass', .1)
    // Five pipes fill at slightly different rates and fall in pitch on release.
    for (const [i, hz] of [195.4, 246.4, 294.6, 330.8, 392.2].entries()) {
      const osc = this.ctx.createOscillator(), amp = this.gain(this.horn, 0)
      const start = t + .025 + .014 * i, release = t + 1.05 + vary(0, .065)
      const v = power * [.099, .069, .061, .049, .043][i]
      osc.setPeriodicWave(this.pipe)
      osc.frequency.setValueAtTime(hz * .89, start)
      osc.frequency.linearRampToValueAtTime(hz * .989, start + .085)
      osc.frequency.linearRampToValueAtTime(hz * 1.003, start + .23)
      osc.frequency.linearRampToValueAtTime(hz * .997, start + .47)
      osc.frequency.linearRampToValueAtTime(hz * 1.006, release - .12)
      osc.frequency.linearRampToValueAtTime(hz * .903, release + .18)
      amp.gain.setValueAtTime(0, start)
      amp.gain.linearRampToValueAtTime(v, start + .17)
      amp.gain.linearRampToValueAtTime(v * .77, start + .48)
      amp.gain.linearRampToValueAtTime(v, release - .06)
      amp.gain.exponentialRampToValueAtTime(.00001, release + .29)
      osc.connect(amp)
      osc.start(start)
      osc.stop(release + .3)
    }
  }

  bell(t, hz, strength, bus = this.mix) {
    for (const [ratio, level, duration] of [[1, .078, 2.1], [1.51, .032, 1.2],
      [2.006, .036, 1.45], [2.56, .019, .7], [4.16, .012, .31]]) {
      this.note(bus, t, hz * ratio, strength * level, duration)
    }
    this.air(bus, t, 1850, strength * .16, .09)
  }

  stroke(t, rate) {
    const weight = [1, .72, .9, .68][this.beat] * vary(.92, 1.05)
    const len = .5 - rate * .27
    this.air(this.engine, t, vary(370, 475), .46 * weight, len, 'bandpass', .014)
    this.air(this.engine, t + .009, vary(1280, 1600), .115 * weight, len * .9, 'bandpass', .024)
    this.note(this.engine, t, 119, .06 * weight, len, 60, 'triangle')
    if (this.beat === 0) {
      for (const offset of [0, .13 - .057 * rate]) {
        this.note(this.engine, t + offset, 535, .036, .11, 270, 'triangle')
        this.air(this.engine, t + offset, 2100, .12, .075)
      }
    }
    this.beat = (this.beat + 1) % 4
  }

  update(speed, distance, scene, dt, pumpHit=0) {
    if (!this.enabled || this.ctx.state !== 'running') return
    const t = this.ctx.currentTime
    const rate = Math.min(1.25, Math.abs(speed) / 15)
    this.near = 1 / (1 + (distance / 90) ** 2)
    if(pumpHit && this.near>.05){
      const top=pumpHit===1
      this.note(this.engine,t+.005,top?212:164,.028,.113,top?116:83,'triangle')
      this.air(this.engine,t+.013,top?1420:860,.085,top?.153:.204,'bandpass',.013)
    }
    if (t >= (this.nextMix || 0)) {
      this.nextMix = t + .06
      ease(this.engine, this.near, t, .11)
      ease(this.rolling, rate * .31, t, .14)
      ease(this.steam, .012 + .013 * (1 - rate), t, .2)
      ease(this.wind, .066 + .024 * Math.sin(t * .54) + .013 * Math.sin(t * 1.07), t, .4)
      ease(this.leaves, (scene === 'farm' ? .023 : .014) + .006 * Math.sin(t * .68), t, .38)
    }
    if (rate > .006) {
      const elapsed = Math.max(0, Math.min(dt, .1)), hz = rate * 8
      this.phase += elapsed * hz
      if (this.phase >= 1) {
        this.phase -= 1
        if (this.near > .033) this.stroke(t + elapsed - this.phase / hz, rate)
      }
    } else this.phase = .98

    if (t >= this.birdAt) {
      this.birdAt = t + (scene === 'farm' ? vary(6, 13) : vary(14, 26))
      const pitch = vary(1760, 2400)
      for (const [offset, ratio] of [[0, 1], [.2, 1.14], [.33, 1.06]]) {
        this.note(this.mix, t + offset, pitch * ratio, .011, .165, pitch * ratio * 1.28, 'sine', .046)
      }
    }
    if (t >= this.localAt) {
      this.localAt = t + vary(11, 22)
      if (scene === 'town') this.bell(t, 331, .15)
      if (scene === 'mine' || scene === 'works') {
        const hz = scene === 'mine' ? 173 : 721
        for (const offset of [0, .54]) {
          this.note(this.mix, t + offset, hz, .016, .52, hz * .97, 'triangle')
          this.air(this.mix, t + offset, 760, .07, .28)
        }
      }
    }
  }

  play(event) {
    if (!this.enabled) return
    const t = this.ctx.currentTime + .008
    if (this.next[event] > t) return
    this.next[event] = t + (event === 'whistle' ? 1.35 : event === 'bell' ? .45 : .1)
    switch (event) {
      case 'whistle': this.whistle(t); break
      case 'bell': this.bell(t, 482, .87); break
      case 'arrive':
        this.air(this.engine, t, 1980, .26, 1.85, 'bandpass', .13)
        this.note(this.engine, t, 1270, .028, .78, 680, 'sine', .085)
        this.bell(t + .24, 482, .76)
        this.bell(t + .83, 478, .57)
        break
      case 'load':
        for (const offset of [0, .14, .36]) {
          this.air(this.mix, t + offset, 720, .32, .21)
          this.note(this.mix, t + offset, vary(155, 220), .105, .34, 74, 'triangle')
        }
        this.note(this.mix, t + .37, 870, .025, .26)
        break
      case 'cash':
        this.air(this.mix, t, 1240, .21, .19)
        this.note(this.mix, t, 285, .064, .17, 124, 'triangle')
        for (const [i, hz] of [659.25, 830.61, 987.77, 1318.51].entries()) {
          this.note(this.mix, t + i * .088, hz, .064, .83)
          this.note(this.mix, t + i * .088, hz * 2.03, .019, .26)
        }
        break
      case 'map':
        this.air(this.mix, t, 1340, .099, .24, 'bandpass', .028)
        this.note(this.mix, t + .032, 470, .038, .14, 315, 'triangle')
        break
    }
  }
}
