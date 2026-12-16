// 专业自然拼读本地高清音频引擎：标准美音 + 中文玩法指引 + 音素槽位 + 预加载 + 卡通音效
class SoundEngine {
  constructor() {
    this.muted = false;
    this.slowMode = false;
    this.zhGuideMode = "on";
    this.seenGuides = new Set();
    this.playToken = 0;
    this.currentAudio = null;
    this.audioCtx = null;
    this.cache = new Map();
    this.bindGlobalUnlock();
  }

  bindGlobalUnlock() {
    const unlock = () => {
      this.ensureCtx();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }

  slug(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  ensureCtx() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.audioCtx = new AudioContext();
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  preload(paths = []) {
    paths.forEach((p) => {
      if (!p || this.cache.has(p)) return;
      const a = new Audio();
      a.preload = "auto";
      a.src = p;
      this.cache.set(p, a);
    });
  }

  stopVoice() {
    this.playToken++;
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (e) {}
      this.currentAudio = null;
    }
  }

  playFile(path, opts = {}) {
    if (this.muted || !path) return Promise.resolve();
    const isTopLevel = opts.token === undefined;
    const myToken = isTopLevel ? ++this.playToken : opts.token;
    if (isTopLevel && this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (e) {}
      this.currentAudio = null;
    }

    return new Promise((resolve) => {
      if (myToken !== this.playToken) return resolve();

      const audio = new Audio(path);
      this.currentAudio = audio;
      const allowSlow = opts.noSlow ? false : Boolean(opts.slow || this.slowMode);
      audio.preservesPitch = true;
      if ("mozPreservesPitch" in audio) audio.mozPreservesPitch = true;
      if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;
      audio.playbackRate = allowSlow ? 0.76 : 1.0;

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (this.currentAudio === audio) this.currentAudio = null;
        resolve();
      };

      audio.onended = done;
      audio.onerror = done;

      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(done);
      }
    });
  }

  async playSequence(steps) {
    if (this.muted) return;
    this.stopVoice();
    const myToken = this.playToken;
    for (const step of steps) {
      if (myToken !== this.playToken) return;
      if (step.delay) {
        await new Promise((r) => setTimeout(r, step.delay));
        continue;
      }
      if (typeof step.onStart === "function") step.onStart();
      if (step.path) {
        await this.playFile(step.path, { token: myToken, slow: step.slow, noSlow: step.noSlow });
      }
    }
  }

  shouldPlayZhGuide(key) {
    if (this.zhGuideMode === "off") return false;
    if (this.zhGuideMode === "first") {
      if (this.seenGuides.has(key)) return false;
      this.seenGuides.add(key);
      return true;
    }
    return true;
  }

  speakZhGuide(key, force = false) {
    if (!force && !this.shouldPlayZhGuide(key)) return Promise.resolve();
    return this.playFile(`audio/zh_guides/${key}.mp3`, { noSlow: true });
  }

  speakLetter(letter, forceSlow = false) {
    const ch = letter.toLowerCase();
    if (forceSlow || this.slowMode) {
      return this.playFile(`audio/letters_slow/${ch}.mp3`, { noSlow: true });
    }
    return this.playFile(`audio/letters/${ch}.mp3`, { noSlow: true });
  }

  speakPhoneme(letter) {
    return this.playFile(`audio/phonemes/${letter.toLowerCase()}.mp3`, { noSlow: true });
  }

  speakLetterIntro(letter) {
    return this.playFile(`audio/letters_intro/${letter.toLowerCase()}.mp3`);
  }

  speakLetterBig(letter) {
    return this.playFile(`audio/letters_big/${letter.toLowerCase()}.mp3`);
  }

  speakLetterLittle(letter) {
    return this.playFile(`audio/letters_little/${letter.toLowerCase()}.mp3`);
  }

  speakLetterPhonics(letterObj) {
    return this.playFile(`audio/letters_phonics/${letterObj.lower}.mp3`);
  }

  speakLetterSlow(letterObj) {
    return this.playFile(`audio/letters_slow/${letterObj.lower}.mp3`, { noSlow: true });
  }

  speakSoundDemo(letter, idx) {
    return this.playFile(`audio/sounds/${letter.toLowerCase()}_${idx}.mp3`, { noSlow: true });
  }

  speakStoryWord(word) {
    return this.playFile(`audio/story_words/${this.slug(word)}.mp3`);
  }

  speakCvcWord(word, forceSlow = false) {
    return this.playFile(`audio/cvc/${this.slug(word)}.mp3`, { slow: forceSlow });
  }

  speakStoryLine(letter, idx, forceSlow = false) {
    return this.playFile(`audio/story_lines/${letter.toLowerCase()}_${idx}.mp3`, { slow: forceSlow });
  }

  speakPhraseKey(key) {
    return this.playFile(`audio/phrases/${key}.mp3`, { noSlow: true });
  }

  speakPraise() {
    const idx = Math.floor(Math.random() * 5) + 1;
    return this.playFile(`audio/phrases/praise_${idx}.mp3`, { noSlow: true });
  }

  playPop() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playTap() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playHop() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.14);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playTrainWhistle() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 440].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.18, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.24);
    });
  }

  playSuccess() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.2, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.3);
    });
  }

  playBoing() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.16);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playFanfare() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const melody = [
      { f: 523.25, t: 0.0, d: 0.14 },
      { f: 659.25, t: 0.13, d: 0.14 },
      { f: 783.99, t: 0.26, d: 0.14 },
      { f: 1046.5, t: 0.4, d: 0.42 },
      { f: 783.99, t: 0.56, d: 0.14 },
      { f: 1046.5, t: 0.72, d: 0.5 }
    ];
    melody.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.22, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }
}

window.soundEngine = new SoundEngine();
