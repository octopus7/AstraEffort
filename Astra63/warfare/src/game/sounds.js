// Original one-shot instruments. Each cue is rendered into a short
// AudioBuffer on first use. Repeats need only a source, gain and optional pan.
// There are no fetches, audio-thread callbacks, timers or shared context state.
const RATE = 32000;
const RAD = 2 * Math.PI / RATE;
// Linear interpolation keeps the longer arrivals and fanfares inexpensive
// on their first play. The duplicate endpoint allows a branch-free read.
const PERIOD = 4096;
const sine = Float32Array.from({ length: PERIOD + 1 }, (_,i) => Math.sin(i * 2 * Math.PI / PERIOD));
const db = d => 10 ** (d / 20);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const number = (v, fallback) => Number.isFinite(v) ? v : fallback;

// The score shares these pitches. Leave the low midrange free for its pulse.
const D3 = 146.832, A3 = 220, B3 = 246.942, D4 = D3 * 2, E4 = 329.628;
const Fs4 = 369.994, A4 = 440, B4 = B3 * 2, D5 = D4 * 2, E5 = E4 * 2;
const Fs5 = Fs4 * 2, A5 = 880, B5 = B4 * 2, D6 = D5 * 2;

function instruments(samples, seed) {
  // Time values are seconds. A decaying bend settles on the destination
  // pitch early, then lets the resonant body ring at a stable frequency.
  function sweep(time, duration, from, to, level, attack = .002, decay = 5) {
    const at = Math.round(time * RATE);
    const n = Math.min(samples.length - at, Math.round(duration * RATE));
    const bend = Math.exp(-7.2 / n), fall = Math.exp(-decay / n);
    const rise = 1 / (RATE * attack), end = 1 / Math.min(.010 * RATE, .14 * n);
    const base = to * PERIOD / RATE;
    let phase = 0, offset = (from - to) * PERIOD / RATE;
    for (let i = 0; i < n; ++i) {
      const edge = Math.min(1, i * rise, (n - i) * end);
      const k = phase | 0;
      const value = sine[k] + (sine[k+1] - sine[k]) * (phase - k);
      samples[at+i] += level * edge * (2 - edge) * value;
      phase += base + offset;
      if (phase >= PERIOD) phase -= PERIOD;
      offset *= bend;
      level *= fall;
    }
  }

  // Damped, band-limited grains for the air, contact and brush layers.
  function grain(time, duration, hz, level, q = .84, attack = .0016) {
    const at = Math.round(time * RATE);
    const n = Math.min(samples.length - at, Math.round(duration * RATE));
    const w = hz * RAD, alpha = Math.sin(w) / (2 * q);
    const b = alpha / (1 + alpha);
    const a1 = 2 * Math.cos(w) / (1 + alpha), a2 = (alpha - 1) / (1 + alpha);
    const rise = 1 / (RATE * attack), end = 1 / Math.min(RATE * .01, n * .16);
    const fall = Math.exp(-4.6 / n);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    level *= .52 / Math.sqrt(b);
    for (let i = 0; i < n; ++i) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const x = seed / 2147483648 - 1;
      const y = b * (x - x2) + a1 * y1 + a2 * y2;
      const edge = Math.min(1, i * rise, (n - i) * end);
      samples[at+i] += level * edge * (2 - edge) * y;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      level *= fall;
    }
  }

  // Two materials recur throughout the interface. The soft key returns
  // with a second contact; the glass mallet has a slightly inharmonic head.
  function key(t, hz, level = 1) {
    sweep(t, .061, hz * 1.39, hz, .67 * level, .001);
    sweep(t, .032, hz * 3.55, hz * 2.92, .32 * level, .0007);
    sweep(t, .025, hz * 6.875, hz * 6.74, .28 * level, .0006);
    grain(t, .034, 2610, .94 * level, 1.1, .0007);
    grain(t + .023, .029, 1520, .33 * level, 1.2);
  }
  function glass(t, hz, level, duration = .31) {
    sweep(t, duration, hz * 1.006, hz, level, .0035, 4.4);
    sweep(t, duration * .71, hz * 2.006, hz * 2, .34 * level, .002);
    sweep(t, duration * .28, hz * 3.13, hz * 3.13, .18 * level, .001);
    sweep(t, duration * .29, hz * 4.03, hz * 4.03, .23 * level, .001);
    grain(t, .029, hz * 2.45, .19 * level, 1.3);
  }
  // A short filtered reply is distinct from the score's rounded keyboard.
  function radio(t, hz, level, duration = .114) {
    sweep(t, duration, hz * .972, hz, level, .004, 3.2);
    sweep(t, duration * .79, hz * 1.977, hz * 1.998, level * .36, .003, 3.8);
    sweep(t, duration * .69, hz * 2.922, hz * 3.009, level * .41, .003);
    grain(t, .044, 1981, level * .42, 1.47);
    grain(t + duration * .52, .036, 1622, level * .28, .96);
  }
  function thump(t, hz, level, duration = .32) {
    sweep(t, duration, hz * 2.47, hz, level, .003);
    sweep(t, duration * .72, hz * 2.92, hz * 1.5, .33 * level, .0035);
    grain(t, duration * .61, hz * 4.6, level * .76);
  }
  function latch(t, hz, level) {
    thump(t, hz, level, .165);
    grain(t + .004, .067, 1880, .68 * level, .72);
    sweep(t + .016, .152, hz * 6.13, hz * 6, .20 * level);
    key(t + .039, hz * 2.78, level * .49);
  }
  function echo(time, gain) {
    const offset = Math.round(time * RATE);
    for (let i = samples.length - 1; i >= offset; --i) samples[i] += gain * samples[i-offset];
  }
  return { sweep, grain, key, glass, radio, thump, latch, echo };
}

// Peak is in dBFS, gap in seconds, variation in cents. Short mechanical
// contacts may vary more than the pitched replies and objective melodies.
const cue = (lane, length, peak, gap, cents, paint) => ({ lane, length, peak, gap, cents, paint });
const cues = {
  hover: cue('ui', .064, -28, .063, 26, ({sweep, grain}) => {
    sweep(0, .057, 716, 994, .62, .002);
    grain(0, .029, 2360, .53, 1.7);
  }),
  click: cue('ui', .134, -22, .045, 42, ({key, sweep}) => {
    key(0, 478);
    key(.03, 301, .65);
    sweep(.029, .1, 298, 186, .65);
  }),
  pause: cue('ui', .333, -20, .16, 0, ({key, sweep, grain}) => {
    key(0, 408, .79);
    sweep(.015, .159, D5, A4, .65, .006);
    sweep(.095, .231, A4, A3, .85, .011);
    grain(.022, .221, 1140, .38, 1.2, .016);
  }),
  deny: cue('reply', .273, -19, .225, 9, ({key, sweep, grain}) => {
    key(0, 206, .62);
    for (const [t, f] of [[0, 275], [.094, 195]]) {
      sweep(t, .165, f * 1.21, f, .76, .005);
      sweep(t, .118, f * 3.47, f * 2.96, .28, .007);
      grain(t, .098, f * 3.66, .43, 1.9);
    }
  }),
  select: cue('reply', .217, -20, .064, 18, ({key, sweep, radio, grain}, family) => {
    if (family === 'facility') {
      key(0, 196, .68);
      radio(.018, D4, .63, .141);
      radio(.083, A4, .44, .124);
      return;
    }
    const hz = family === 'air' ? E5 : family === 'light' ? D5 : A4;
    key(0, 346, .76);
    grain(.017, .102, 1820, .31, 1.5);
    sweep(.009, .095, hz * .84, hz, .72, .006);
    radio(.06, hz * 1.5, .56, .147);
  }),
  order: cue('reply', .204, -19, .079, 22, ({key, radio, grain}) => {
    key(0, 354, .72);
    grain(.007, .152, 1380, .26, 1.5);
    radio(.006, A4, .64, .076);
    radio(.063, D5, .72, .128);
  }),
  move: cue('reply', .143, -24, .129, 34, ({key, sweep}) => {
    key(0, 406, .61);
    sweep(.006, .133, 515, 298, .72, .004);
  }),
  ready: cue('signal', .568, -17, .52, 0, ({glass, key, echo}) => {
    key(0, 309, .31);
    glass(.009, A4, .61, .204);
    glass(.1, D5, .78, .365);
    glass(.101, D4, .48, .352);
    echo(.077, .105);
  }),
  ping: cue('signal', .595, -19, .205, 0, ({sweep, glass, echo}) => {
    sweep(0, .131, D5, D6, .39, .004);
    glass(.042, A5, .72, .346);
    echo(.116, .22);
    echo(.158, .09);
  }),
  warning: cue('alert', .746, -15, 1.48, 0, ({sweep, radio, grain, thump}) => {
    thump(0, 139, .52);
    for (const t of [0, .248]) {
      grain(t, .113, 1280, .28, 1.1, .01);
      radio(t, E5, .71, .247);
      sweep(t, .249, B4, E5, .28, .012, 3.5);
      sweep(t, .26, B3, E4, .51, .011);
      radio(t+.103, B4, .59, .168);
    }
  }),
  start: cue('work', .467, -18, .187, 24, ({latch, grain, sweep}) => {
    latch(0, 94, .92);
    grain(.063, .27, 986, .54, 1.08, .044);
    sweep(.065, .251, 163, 476, .29, .046, 2.4);
    latch(.237, 119, .67);
  }),
  complete: cue('signal', .763, -16, .407, 0, ({latch, thump, glass, echo}) => {
    latch(0, 118, .7);
    thump(.083, 78, .59);
    glass(.096, D4, .7, .396);
    glass(.179, Fs4, .49, .311);
    glass(.267, A4, .62, .405);
    echo(.084, .094);
  }),
  gather: cue('work', .274, -23, .523, 74, ({key, grain, glass}) => {
    key(0, 221, .76);
    grain(.018, .192, 1090, .71, .8, .015);
    glass(.028, E5, .41, .146);
    glass(.073, B5, .32, .186);
  }),
  deposit: cue('work', .503, -18, .288, 11, ({latch, glass, grain}) => {
    latch(0, 134, .57);
    grain(.032, .215, 1510, .33, 1.1, .019);
    glass(.044, D5, .63, .159);
    glass(.098, Fs5, .57, .241);
    glass(.169, A5, .61, .325);
  }),
  heal: cue('work', .463, -24, .629, 16, ({sweep, grain, glass}) => {
    grain(0, .343, 1390, .39, 1.1, .077);
    sweep(0, .272, B3, D5, .63, .068, 3.6);
    glass(.113, E5, .45, .306);
    glass(.131, B5, .17, .234);
  }),
  shot: cue('field', .267, -18, .067, 119, ({thump, grain, sweep}, family) => {
    if (family === 'air') {
      sweep(0, .158, 1294, 263, .61, .0011);
      sweep(.012, .196, 660, 135, .63);
      grain(0, .147, 2320, .89);
    } else if (family === 'heavy') {
      thump(.002, 72, 1.2, .26);
      grain(0, .158, 946, 1.32, .57);
      grain(.039, .19, 276, .71);
      sweep(0, .115, 627, 92, .65, .0008);
    } else {
      grain(0, .084, 1740, 1.15, .71, .0007);
      sweep(0, .09, 524, 117, .98, .0008);
      sweep(.003, .074, 1924, 437, .49, .0007);
      thump(.006, 142, .67, .14);
      grain(.038, .078, 970, .53);
    }
  }),
  hit: cue('field', .186, -20, .077, 178, ({grain, sweep, key}, family) => {
    if (family === 'shield') {
      sweep(0, .164, 371, 834, .68);
      sweep(.009, .161, 732, 1668, .35);
      grain(0, .107, 2624, .76);
      return;
    }
    grain(0, .093, 2170, 1.31, .67, .0006);
    key(.003, 324, .62);
    sweep(.004, .156, 313, 96, .92, .001);
    sweep(.007, .149, 920, 677, .238, .001);
    sweep(.009, .116, 2649, 2346, .27, .002);
  }),
  destroy: cue('impact', .84, -15, .129, 132, ({grain, sweep, thump, key}) => {
    grain(0, .215, 1640, 1.29, .51);
    thump(.004, 59, 1.36, .536);
    sweep(.033, .52, 159, 44, .67, .008);
    grain(.009, .797, 227, 1.44, .86, .027);
    grain(.065, .429, 581, .88, .65, .023);
    grain(.093, .652, 133, 1.01, 1.06, .054);
    for (const [t,hz] of [[.132,307],[.191,638],[.29,226],[.417,543]]) {
      key(t,hz,.212*(1-t));
      grain(t,.146,hz*2,.67*(1-t));
    }
  }),
  capture: cue('award', .911, -16, .627, 0, ({glass, thump, sweep, echo}) => {
    thump(0, D3, .64);
    sweep(0, .45, D4, D5, .27, .033, 3);
    glass(.037, A4, .43);
    glass(.118, D5, .54);
    glass(.213, A5, .44, .536);
    glass(.214, Fs4, .61, .61);
    echo(.092, .123);
  }),
  objective: cue('award', .957, -16, .531, 0, ({glass, sweep, echo}) => {
    glass(0, D4, .81, .72);
    glass(.054, A4, .67, .513);
    glass(.147, E5, .56, .359);
    glass(.25, Fs5, .55, .58);
    sweep(.209, .606, A3, A3, .33, .049, 3.5);
    echo(.125, .144);
  }),
  unlock: cue('award', 1.05, -15, .61, 0, ({latch, glass, echo}) => {
    latch(0, 158, .55);
    for (const [i, hz] of [A4,D5,Fs5,A5,D6].entries()) {
      glass(.08+i*.072, hz, .72-i*.066, .41+i*.051);
    }
    echo(.094, .125);
  }),
  success: cue('finish', 1.885, -13, .9, 0, ({thump, sweep, grain, glass, echo}) => {
    thump(0, 76, 1.03, .571);
    grain(0, .786, 1453, .51, .6, .064);
    for (const [i,hz] of [D4,Fs4,A4,D5].entries()) glass(i*.148,hz,.81,.74);
    for (const hz of [D3,A3,Fs4]) {
      sweep(.432, 1.37, hz*.994, hz, .413, .067, 3.5);
      sweep(.449, 1.249, hz*1.989, hz*2.004, .18, .083, 3.1);
    }
    glass(.584, A5, .48, .599);
    glass(.738, D5, .58, .963);
    glass(.884, D6, .22, .673);
    echo(.15, .159);
  }),
  defeat: cue('finish', 1.92, -14, .9, 0, ({thump, sweep, grain, glass, echo}) => {
    thump(0, 63, .89, .791);
    grain(0, .99, 364, .53, .74, .069);
    for (const [i,hz] of [D5,B4,Fs4,B3].entries()) {
      glass(i*.211, hz, .58-i*.077, .604);
      sweep(i*.211, .926, hz*.505, hz*.5, .65, .034, 2.9);
    }
    sweep(.624, 1.222, Fs4 * .494, Fs4 * .5, .41, .078, 3);
    echo(.15, .089);
  })
};

function paintBuffer(context, type, family, seed) {
  const cue = cues[type];
  const wide = cue.lane === 'award' || cue.lane === 'finish';
  const buffer = context.createBuffer(wide ? 2 : 1, Math.ceil(cue.length * RATE), RATE);
  const pcm = buffer.getChannelData(0);
  cue.paint(instruments(pcm, seed), family);
  // Remove low-frequency offset, taper both ends and balance each transient.
  let peak = 1e-6, last = 0, filtered = 0;
  for (let i = 0; i < pcm.length; ++i) {
    filtered = pcm[i] - last + .994 * filtered;
    last = pcm[i];
    pcm[i] = filtered * Math.min(i / 22, (pcm.length - 1 - i) / 438, 1);
    peak = Math.max(peak, Math.abs(pcm[i]));
  }
  const amplitude = db(cue.peak);
  for (let i = 0; i < pcm.length; ++i) {
    const x = pcm[i] / peak;
    pcm[i] = amplitude * x * 1.32 / (1 + .32 * Math.abs(x));
  }
  if (wide) {
    // Complementary early reflections give fanfares some width. Their sum
    // reproduces the dry signal on a single-speaker device.
    const right = buffer.getChannelData(1);
    for (let i = pcm.length - 1; i >= 0; --i) {
      const taps = (i >= 491 ? .153 * pcm[i-491] : 0) - (i >= 937 ? .127 * pcm[i-937] : 0)
        + (i >= 1531 ? .096 * pcm[i-1531] : 0) - (i >= 2377 ? .071 * pcm[i-2377] : 0);
      const side = taps * Math.min((pcm.length - 1 - i) / 610, 1);
      right[i] = pcm[i] - side;
      pcm[i] += side;
    }
  }
  return buffer;
}

// Unity through the first -8 dBFS, then a smooth ceiling for coincident events.
// An odd transfer table maps silence exactly to zero, without compressor makeup.
function makeBus(context, output) {
  if (!context.createWaveShaper) {
    const bus = context.createGain();
    bus.connect(output);
    return bus;
  }
  const knee = db(-8), span = db(-4) - knee;
  const curve = Float32Array.from({length: 2049}, (_,i) => {
    const x = (i - 1024) / 1024;
    const over = Math.abs(x) - knee;
    return over <= 0 ? x : Math.sign(x) * (knee + span * Math.tanh(over / span));
  });
  const bus = context.createWaveShaper();
  bus.curve = curve;
  bus.connect(output);
  return bus;
}

const flying = new Set(['drone','jet','vtol','jetpack','dropship','pod','orb']);
const heavy = new Set(['heavy','tank','turret','apc','mech','bunker','rig','walker','harvester','dozer']);
const facilities = new Set(['hq','barracks','power','factory','refinery','radar','lab','helipad','silo','airfield']);
const caps = { ui:3, reply:3, signal:3, alert:1, field:4, impact:2, work:3, award:2, finish:1 };
const quiet = new Set(['hover','move','shot','hit','gather','heal']);

function variantOf(type, options) {
  if (type === 'hit' && options?.shield) return 'shield';
  if (type !== 'shot' && type !== 'select') return '';
  const kind = options?.kind;
  if (type === 'select' && (options?.building || facilities.has(kind))) return 'facility';
  if (flying.has(kind)) return 'air';
  return heavy.has(kind) ? 'heavy' : 'light';
}

export function createSounds(audioContext, outputNode) {
  const ctx = audioContext;
  if (!ctx?.createBuffer || !outputNode || ctx.state === 'closed') return { play() {}, dispose() {} };
  const bus = makeBus(ctx, outputNode);
  const bank = new Map(), active = new Set(), last = new Map(), activity = new Map();
  let disposed = false, serial = 0, finishUntil = -Infinity;

  function disconnect(v) {
    if (!active.delete(v)) return;
    v.source.onended = null;
    v.source.disconnect();
    v.gain.disconnect();
    v.panner?.disconnect();
  }

  function play(type, options = {}) {
    if (type === 'notice') type = options?.sound;
    if (type === 'victory') type = 'success';
    if (disposed || ctx.state === 'closed' || typeof type !== 'string' || !Object.hasOwn(cues,type)) return;
    const amount = clamp(number(options?.gain,1),0,1);
    if (!amount) return;
    const spec = cues[type], lane = spec.lane;
    if (ctx.state === 'interrupted' || (ctx.state === 'suspended' && lane !== 'ui')) return;
    const t = ctx.currentTime;
    const since = event => t - (last.get(event) ?? -Infinity);
    if (since(type) < spec.gap || (t < finishUntil && lane !== 'ui' && type !== 'unlock')) return;
    if (type === 'move' && since('order') < .13) return;
    if (type === 'hover' && since('click') < .066) return;
    if (type === 'ready' && since('complete') < .17) return;
    if (type === 'complete' && since('ready') < .095) return;
    if (type === 'unlock' && since('complete') < .15) return;
    if (type === 'objective' && since('capture') < .27) return;

    // Reserve voices for replies and medals even at the height of a battle.
    let playing = 0;
    for (const v of active) {
      if (v.end + .015 < t) disconnect(v);
      else if (v.lane === lane) ++playing;
    }
    if (playing >= caps[lane] || (active.size >= 12 && quiet.has(type))) return;
    if (lane === 'finish' || lane === 'alert') {
      if (lane === 'finish') finishUntil = t + 1.15;
      for (const v of active) {
        if (lane === 'finish' || v.type === 'ping') v.gain.gain.setTargetAtTime(0,t,.035);
      }
    }

    const family = variantOf(type,options);
    const variant = lane === 'field' || lane === 'impact' ? serial % 3 : 0;
    const key = type + family + variant;
    if (!bank.has(key)) bank.set(key, paintBuffer(ctx,type,family,11737 + variant*1217 + type.length*563));
    const buffer = bank.get(key);
    // Local variation does not advance the game's simulation random stream.
    const jitter = ((++serial * .61803398875) % 1) * 2 - 1;
    const weight = lane === 'field' || lane === 'impact'
      ? clamp(number(options?.size,1),.5,2) - 1 : 0;
    const teamTint = options?.team === 1 && lane === 'field' ? -42 : 0;
    const rate = 2 ** ((jitter * spec.cents - weight * 156 + teamTint) / 1200);
    const pan = clamp(number(options?.pan,0),-1,1);
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    const panner = pan !== 0 && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    // Preserve the first action; soften repeated low-priority sounds in
    // a sustained burst. This has no timer and recovers over a short lull.
    let balance = (1 + weight*.12) / (1 + playing*.17);
    if (quiet.has(type)) {
      const pressure = (activity.get(type) || 0) * Math.exp(-since(type)/1.35);
      activity.set(type,pressure + 1);
      balance /= Math.sqrt(1 + pressure * .125);
    }
    const stereo = buffer.numberOfChannels === 2;
    const panGain = stereo ? 1 / Math.sqrt(1 + pan*pan) : Math.SQRT2;
    gain.gain.value = amount * balance * (panner ? panGain : 1);
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.connect(gain);
    if (panner) {
      panner.pan.value = pan;
      gain.connect(panner);
      panner.connect(bus);
    } else gain.connect(bus);
    const v = { type, lane, source, gain, panner, end: ctx.currentTime + buffer.duration / rate };
    source.onended = () => disconnect(v);
    active.add(v);
    last.set(type,t);
    source.start();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const v of active) {
      v.source.stop();
      disconnect(v);
    }
    bus.disconnect();
    bank.clear();
    last.clear();
    activity.clear();
  }
  return { play, dispose };
}
