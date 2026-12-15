import {createMusic} from './music.js';
import {createSounds} from './sounds.js';

// No audio context is created until a real interaction. Muted and disabled
// contexts are allowed, so gameplay is independent of Web Audio support.
export class Mixer {
  constructor(prefs) {
    this.prefs=prefs;this.theme='menu';this.suspended=false;
    this.ready=false;this.disabled=false;this.ducked=false;
  }
  unlock() {
    if(this.disabled||this.prefs.muted||this.suspended)return;
    try {
      if(!this.ready) {
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC){this.disabled=true;return;}
        const ctx=this.ctx=new AC({latencyHint:'interactive'});
        const limit=ctx.createDynamicsCompressor();
        limit.threshold.value=-7;limit.ratio.value=6;limit.attack.value=.006;limit.release.value=.22;
        limit.connect(ctx.destination);
        this.score=ctx.createGain();this.effects=ctx.createGain();
        this.score.gain.value=0;this.effects.gain.value=0;
        this.score.connect(limit);this.effects.connect(limit);
        this.music=createMusic(ctx,this.score);
        this.sounds=createSounds(ctx,this.effects);
        this.ready=true;
        this.apply();
        this.music.play(this.theme);
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    } catch(error) {this.disabled=true;console.warn('오디오를 재생할 수 없습니다.',error);}
  }
  apply() {
    if(!this.ready)return;
    const gain=this.prefs.muted?0:1;
    this.score.gain.setTargetAtTime(gain*this.prefs.music*(this.ducked?.44:1),this.ctx.currentTime,.04);
    this.effects.gain.setTargetAtTime(gain*this.prefs.sfx,this.ctx.currentTime,.012);
  }
  play(type,options) {
    if(!this.prefs.muted&&!this.suspended&&this.ready&&this.prefs.sfx)this.sounds.play(type,options);
  }
  switch(name) {this.theme=name;this.music?.play(name);}
  pause(v) {if(this.ducked!==v){this.ducked=v;this.apply();}}
  hide(v) {
    this.suspended=v;
    if(!this.ctx)return;
    if(v)this.ctx.suspend().catch(()=>{});
    else if(!this.prefs.muted)this.ctx.resume().catch(()=>{});
  }
  tension(value) {this.music?.tension(value);}
}
