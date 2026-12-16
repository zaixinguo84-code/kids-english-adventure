// 极速混合音频引擎：Web Audio Buffer 0ms 缓存播放 + 800ms 超时手机原生语音秒级兜底 + 永不阻塞
class SoundEngine {
  constructor() {
    this.muted = false;
    this.slowMode = false;
    this.zhGuideMode = "on";
    this.seenGuides = new Set();
    this.playToken = 0;
    this.audioCtx = null;
    this.currentSource = null;
    this.bufferCache = new Map();
    this.inflight = new Map();
    this.enVoice = null;
    this.zhVoice = null;
    this._activeUtterance = null;
    this.initVoices();
    this.bindGlobalUnlock();
  }

  bindGlobalUnlock() {
    const unlock = () => {
      const ctx = this.ensureCtx();
      if (ctx) {
        try {
          const buf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        } catch (e) {}
      }
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }

  initVoices() {
    if (!("speechSynthesis" in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return;
      this.enVoice =
        voices.find((v) => /en-us/i.test(v.lang) && /samantha|jenny|aria|google us|ava/i.test(v.name)) ||
        voices.find((v) => /en-us/i.test(v.lang) && v.localService) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        null;
      this.zhVoice =
        voices.find((v) => /zh-cn/i.test(v.lang) && v.localService) ||
        voices.find((v) => /^zh/i.test(v.lang)) ||
        null;
    };
    pick();
    window.speechSynthesis.onvoiceschanged = pick;
  }

  slug(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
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

  preload() {}

  stopVoice() {
    this.playToken++;
    if (this.currentSource) {
      try { this.currentSource.stop(); } catch (e) {}
      this.currentSource = null;
    }
    this._activeUtterance = null;
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  fetchDecodeBuffer(path) {
    if (this.bufferCache.has(path)) return Promise.resolve(this.bufferCache.get(path));
    if (this.inflight.has(path)) return this.inflight.get(path);

    const p = (async () => {
      try {
        const res = await fetch(path, { cache: "force-cache" });
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const ctx = this.ensureCtx();
        if (!ctx) return null;
        const decoded = await ctx.decodeAudioData(arr.slice(0));
        this.bufferCache.set(path, decoded);
        return decoded;
      } catch (e) {
        return null;
      } finally {
        this.inflight.delete(path);
      }
    })();

    this.inflight.set(path, p);
    return p;
  }

  playDecodedBuffer(buffer, myToken, useSlow) {
    return new Promise((resolve) => {
      if (myToken !== this.playToken || !buffer) return resolve();
      const ctx = this.ensureCtx();
      if (!ctx) return resolve();
      try {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = useSlow ? 0.8 : 1.0;
        src.connect(ctx.destination);
        this.currentSource = src;
        src.onended = () => {
          if (this.currentSource === src) this.currentSource = null;
          resolve();
        };
        src.start(0);
      } catch (e) {
        resolve();
      }
    });
  }

  speakNativeFallback(text, isZh, myToken, useSlow) {
    return new Promise((resolve) => {
      if (myToken !== this.playToken || !text || !("speechSynthesis" in window)) return resolve();
      try {
        const u = new SpeechSynthesisUtterance(text);
        this._activeUtterance = u;
        u.lang = isZh ? "zh-CN" : "en-US";
        u.rate = useSlow ? 0.68 : (isZh ? 0.96 : 0.86);
        u.pitch = 1.05;
        const v = isZh ? this.zhVoice : this.enVoice;
        if (v) u.voice = v;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          if (this._activeUtterance === u) this._activeUtterance = null;
          resolve();
        };
        u.onend = finish;
        u.onerror = finish;
        setTimeout(finish, Math.max(2500, text.length * 130));
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(u);
      } catch (e) {
        resolve();
      }
    });
  }

  inferFallback(path) {
    if (!path) return { text: "", isZh: false };
    const zhMap = {
      welcome: "欢迎来到26字母7天探险岛！点一点亮起的小岛出发吧！",
      learn: "点一点大写妈妈和小写宝宝，听听字母的名字和发音吧！",
      story: "听一听有趣的自然拼读小故事，点彩色单词可以单独读哦！",
      train: "拼读小火车来啦！听一听拼出什么词，再选出正确图画！",
      detective: "首音侦探！仔细听发音，找出以这个音开头的好朋友吧！",
      case: "帮大写妈妈和小写宝宝找到彼此吧！",
      find: "竖起小耳朵仔细听，找出正确的字母卡片吧！",
      feed: "小动物肚子饿啦！喂它吃正确的字母饼干吧！",
      read: "先听老师读，再点大麦克风录音对比吧！",
      eye_rest: "宝贝学习满十五分钟啦，让小眼睛休息一下吧！"
    };
    const mZh = path.match(/zh_guides\/([^.]+)\.mp3/);
    if (mZh) return { text: zhMap[mZh[1]] || "", isZh: true };
    const mLet = path.match(/letters\/([a-z])\.mp3/);
    if (mLet) return { text: mLet[1].toUpperCase(), isZh: false };
    const mBig = path.match(/letters_big\/([a-z])\.mp3/);
    if (mBig) return { text: `Big ${mBig[1].toUpperCase()}!`, isZh: false };
    const mLit = path.match(/letters_little\/([a-z])\.mp3/);
    if (mLit) return { text: `Little ${mLit[1].toUpperCase()}!`, isZh: false };
    const mIntro = path.match(/letters_intro\/([a-z])\.mp3/);
    if (mIntro) return { text: `Big ${mIntro[1].toUpperCase()}, little ${mIntro[1].toUpperCase()}.`, isZh: false };
    const mCvc = path.match(/cvc\/([^.]+)\.mp3/);
    if (mCvc) return { text: mCvc[1], isZh: false };
    const mSw = path.match(/story_words\/([^.]+)\.mp3/);
    if (mSw) return { text: mSw[1].replace(/_/g, " "), isZh: false };

    const phraseMap = {
      praise_1: "Great job!", praise_2: "Awesome!", praise_3: "You are a superstar!",
      praise_4: "Wonderful!", praise_5: "Yay! You did it!",
      try_again: "Oops! Try again!",
      level_clear: "Hooray! You finished this game!",
      prompt_case_little: "Find the little letter!",
      prompt_case_big: "Find the big letter!",
      prompt_find_letter: "Listen and find the letter!",
      prompt_feed: "Yum yum! Feed me the right letter!",
      prompt_detective: "Which picture starts with this sound?",
      read_great: "Wow! Your voice sounds amazing!",
      voice_test: "Hello! A is for Apple!"
    };
    const mPh = path.match(/phrases\/([^.]+)\.mp3/);
    if (mPh) return { text: phraseMap[mPh[1]] || "", isZh: false };
    return { text: "", isZh: false };
  }

  async playFile(path, opts = {}) {
    if (this.muted || !path) return;
    const isTopLevel = opts.token === undefined;
    if (isTopLevel) this.stopVoice();
    const myToken = isTopLevel ? this.playToken : opts.token;
    const useSlow = opts.noSlow ? false : Boolean(opts.slow || this.slowMode);

    if (this.bufferCache.has(path)) {
      await this.playDecodedBuffer(this.bufferCache.get(path), myToken, useSlow);
      return;
    }

    const fetchPromise = this.fetchDecodeBuffer(path);
    const fb = opts.fallbackText ? { text: opts.fallbackText, isZh: Boolean(opts.isZh) } : this.inferFallback(path);

    if (fb.text) {
      const winner = await Promise.race([
        fetchPromise.then((buf) => ({ type: "buf", buf })),
        new Promise((r) => setTimeout(() => r({ type: "timeout" }), 800))
      ]);
      if (myToken !== this.playToken) return;
      if (winner.type === "buf" && winner.buf) {
        await this.playDecodedBuffer(winner.buf, myToken, useSlow);
      } else {
        await this.speakNativeFallback(fb.text, fb.isZh, myToken, useSlow);
      }
    } else {
      const buf = await fetchPromise;
      if (myToken !== this.playToken || !buf) return;
      await this.playDecodedBuffer(buf, myToken, useSlow);
    }
  }

  async playSequence(steps) {
    if (this.muted) return;
    this.stopVoice();
    const myToken = this.playToken;
    for (const step of steps) {
      if (myToken !== this.playToken) return;
      if (step.delay) { await new Promise((r) => setTimeout(r, step.delay)); continue; }
      if (typeof step.onStart === "function") step.onStart();
      if (step.path) {
        await this.playFile(step.path, { token: myToken, slow: step.slow, noSlow: step.noSlow, fallbackText: step.fallbackText, isZh: step.isZh });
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
    if (forceSlow || this.slowMode) return this.playFile(`audio/letters_slow/${ch}.mp3`, { noSlow: true, fallbackText: letter });
    return this.playFile(`audio/letters/${ch}.mp3`, { noSlow: true, fallbackText: letter });
  }

  speakPhoneme(letter) {
    const info = window.APP_DATA && window.APP_DATA.alphabet[letter.toUpperCase()];
    const fb = info && info.sounds && info.sounds[0] ? info.sounds[0].speak : letter;
    return this.playFile(`audio/phonemes/${letter.toLowerCase()}.mp3`, { noSlow: true, fallbackText: fb });
  }

  speakLetterIntro(letter) { return this.playFile(`audio/letters_intro/${letter.toLowerCase()}.mp3`); }
  speakLetterBig(letter) { return this.playFile(`audio/letters_big/${letter.toLowerCase()}.mp3`); }
  speakLetterLittle(letter) { return this.playFile(`audio/letters_little/${letter.toLowerCase()}.mp3`); }
  speakLetterPhonics(letterObj) { return this.playFile(`audio/letters_phonics/${letterObj.lower}.mp3`, { fallbackText: `${letterObj.rhyme} ${letterObj.word}!` }); }
  speakLetterSlow(letterObj) { return this.playFile(`audio/letters_slow/${letterObj.lower}.mp3`, { noSlow: true, fallbackText: `${letterObj.upper}. ${letterObj.word}.` }); }
  speakSoundDemo(letter, idx) {
    const info = window.APP_DATA && window.APP_DATA.alphabet[letter.toUpperCase()];
    const fb = info && info.sounds && info.sounds[idx] ? info.sounds[idx].speak : letter;
    return this.playFile(`audio/sounds/${letter.toLowerCase()}_${idx}.mp3`, { noSlow: true, fallbackText: fb });
  }
  speakStoryWord(word) { return this.playFile(`audio/story_words/${this.slug(word)}.mp3`, { fallbackText: word }); }
  speakCvcWord(word, forceSlow = false) { return this.playFile(`audio/cvc/${this.slug(word)}.mp3`, { slow: forceSlow, fallbackText: word }); }
  speakStoryLine(letter, idx, forceSlow = false) {
    const info = window.APP_DATA && window.APP_DATA.alphabet[letter.toUpperCase()];
    const fb = info && info.storyLines && info.storyLines[idx] ? info.storyLines[idx].en : "";
    return this.playFile(`audio/story_lines/${letter.toLowerCase()}_${idx}.mp3`, { slow: forceSlow, fallbackText: fb });
  }
  speakPhraseKey(key) { return this.playFile(`audio/phrases/${key}.mp3`, { noSlow: true }); }
  speakPraise() { const idx = Math.floor(Math.random() * 5) + 1; return this.playFile(`audio/phrases/praise_${idx}.mp3`, { noSlow: true }); }

  playPop() {
    if (this.muted) return; const ctx = this.ensureCtx(); if (!ctx) return; const now = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = "sine";
    osc.frequency.setValueAtTime(340, now); osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
    gain.gain.setValueAtTime(0.24, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain).connect(ctx.destination); osc.start(now); osc.stop(now + 0.12);
  }
  playTap() {
    if (this.muted) return; const ctx = this.ensureCtx(); if (!ctx) return; const now = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now); osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
    gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(ctx.destination); osc.start(now); osc.stop(now + 0.08);
  }
  playHop() {
    if (this.muted) return; const ctx = this.ensureCtx(); if (!ctx) return; const now = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = "sine";
    osc.frequency.setValueAtTime(280, now); osc.frequency.exponentialRampToValueAtTime(560, now + 0.14);
    gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination); osc.start(now); osc.stop(now + 0.17);
  }
  playTrainWhistle() {
    if (this.muted) return; const ctx = this.ensureCtx(); if (!ctx) return; const now = ctx.currentTime;
    [587.33, 440].forEach((freq, idx) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.18, now + idx * 0.16); gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.22);
      osc.connect(gain).connect(ctx.destination); osc.start(now + idx * 0.16); osc.stop(now + idx * 0.16 + 0.24);
    });
  }
  playSuccess() {
    if (this.muted) return; const ctx = this.ensureCtx(); if (!ctx) return; const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.2, now + i * 0.08); gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
      osc.connect(gain).connect(ctx.destination); osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.3);
    });
  }
  playBoing() {
    if (this.muted) return; const ctx = this.ensureCtx(); if (!ctx) return; const now = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = "sine";
    osc.frequency.setValueAtTime(310, now); osc.frequency.exponentialRampToValueAtTime(190, now + 0.16);
    gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(ctx.destination); osc.start(now); osc.stop(now + 0.22);
  }
  playFanfare() {
    if (this.muted) return; const ctx = this.ensureCtx(); if (!ctx) return; const now = ctx.currentTime;
    [{ f: 523.25, t: 0, d: 0.14 }, { f: 659.25, t: 0.13, d: 0.14 }, { f: 783.99, t: 0.26, d: 0.14 }, { f: 1046.5, t: 0.4, d: 0.42 }, { f: 783.99, t: 0.56, d: 0.14 }, { f: 1046.5, t: 0.72, d: 0.5 }].forEach((n) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = "triangle";
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.22, now + n.t); gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain).connect(ctx.destination); osc.start(now + n.t); osc.stop(now + n.t + n.d + 0.02);
    });
  }
}

window.soundEngine = new SoundEngine();
