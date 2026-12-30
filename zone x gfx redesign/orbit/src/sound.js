// The score is a local, original 50-second loop. Small diegetic noises are
// synthesised on demand so rapid movement never needs to fetch an audio file.
export class Sound {
  constructor(settings) {
    this.settings = settings;
    this.music = document.querySelector("#score");
    this.music.loop = true;
    this.music.preload = "none";
    this.sleeping = false;
    this.apply();
  }

  unlock() {
    if (!this.ctx && window.AudioContext) {
      try {
        this.ctx = new AudioContext();
        this.output = this.ctx.createGain();
        this.output.connect(this.ctx.destination);
      } catch {
        // An embedded browser may permit the score, but not Web Audio.
      }
    }
    if (this.ctx?.state === "suspended") this.ctx.resume().catch(() => {});
    this.ready = true;
    this.apply();
  }

  apply() {
    const {mute, fx, music} = this.settings;
    const quiet = mute || this.sleeping;
    if (this.output) this.output.gain.value = quiet ? 0 : fx * .005;
    this.music.volume = music * .008;
    if (quiet || !music) this.music.pause();
    else if (this.ready && this.music.paused) this.music.play().catch(() => {});
  }

  play(name) {
    if (!this.output?.gain.value || this.ctx.state === "closed") return;
    const ctx = this.ctx;
    const sweep = (a,b,len,volume,offset=0,wave="sine") => {
      const now = ctx.currentTime + offset;
      const tone = ctx.createOscillator(), gain = ctx.createGain();
      tone.type = wave;
      tone.frequency.setValueAtTime(a,now);
      tone.frequency.exponentialRampToValueAtTime(b, now+len);
      gain.gain.setValueAtTime(.0001,now);
      gain.gain.exponentialRampToValueAtTime(volume,now+.006);
      gain.gain.exponentialRampToValueAtTime(.0001,now+len);
      tone.connect(gain); gain.connect(this.output);
      tone.start(now); tone.stop(now+len+.01);
    };
    switch (name) {
      case "step":
        sweep(170, 45, .13, .33);
        sweep(545, 96, .049, .102, .018, "triangle");
        break;
      case "blocked":
        sweep(140, 62, .2, .4, 0, "triangle");
        sweep(170, 99, .12, .23, .052, "triangle");
        break;
      case "pickup":
        sweep(310, 1610, .22, .21);
        sweep(1280, 1306, .39, .186, .047);
        break;
      case "dock":
        sweep(240, 56, .34, .56);
        sweep(538, 887, .23, .21, .051);
        sweep(1728, 1774, .59, .15, .137);
        break;
      case "warp":
        sweep(76, 860, .41, .32);
        sweep(1550, 44, .57, .17, .086, "triangle");
        break;
      case "lift":
        sweep(93, 323, .64, .29, 0, "triangle");
        sweep(138, 35, .29, .41, .49);
        break;
      case "switch":
        sweep(269, 79, .247, .33, .033);
        sweep(1191, 983, .13, .19);
        break;
      case "win":
        sweep(180, 34, 1.12, .45);
        sweep(460, 1815, .76, .23, .093);
        sweep(928, 966, 1.34, .114, .216);
        break;
      case "undo": sweep(784, 294, .157, .16); break;
      default: sweep(748, 522, .087, .13);
    }
  }
}
