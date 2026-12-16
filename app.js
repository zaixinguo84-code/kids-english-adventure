(() => {
  const { days, alphabet, cvcWords, confusables, mascots, games } = window.APP_DATA;
  const sound = window.soundEngine;

  const STORAGE_KEY = "little_star_abc_7days_v4";
  const ALL_LETTERS = Object.keys(alphabet);

  const defaultState = {
    schemaVersion: 4,
    mascotId: "bear",
    unlockedOrder: 1,
    currentDayId: "day1",
    completedGames: {},
    unlockedStickers: [],
    mastery: {},
    recordCount: 0,
    studySeconds: 0,
    settings: {
      zhGuideMode: "on",
      showIpa: false,
      showBonusSounds: false,
      freeExplore: false,
      eyeRestMinutes: 15
    }
  };

  let state = loadState();
  let activeDay = null;
  let activeGameId = "learn";
  let cleanupGame = null;
  let sessionSeconds = 0;
  let eyeTimerId = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...defaultState,
          ...parsed,
          settings: { ...defaultState.settings, ...(parsed.settings || {}) }
        };
      }
      const oldRaw = localStorage.getItem("little_star_abc_7days_v3");
      if (oldRaw) {
        const old = JSON.parse(oldRaw);
        const migrated = { ...defaultState, mascotId: old.mascotId || "bear", unlockedOrder: old.unlockedOrder || 1 };
        if (old.completedGames) {
          Object.entries(old.completedGames).forEach(([dayId, arr]) => {
            migrated.completedGames[dayId] = {};
            if (Array.isArray(arr)) arr.forEach((gid) => (migrated.completedGames[dayId][gid] = 3));
          });
        }
        return migrated;
      }
      return { ...defaultState };
    } catch (e) {
      return { ...defaultState };
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function recordAttempt(letterUpper, isCorrect) {
    if (!state.mastery[letterUpper]) state.mastery[letterUpper] = { ok: 0, wrong: 0 };
    if (isCorrect) state.mastery[letterUpper].ok++;
    else state.mastery[letterUpper].wrong++;
    saveState();
  }

  function getLearnedLettersUpTo(dayOrder) {
    if (dayOrder >= 7) return [...ALL_LETTERS];
    const set = new Set();
    days.forEach((d) => {
      if (d.order <= dayOrder && !d.isFullReview) d.letters.forEach((ch) => set.add(ch));
    });
    return Array.from(set);
  }

  function pickDistractors(targetUpper, dayOrder, count = 3) {
    const learned = getLearnedLettersUpTo(dayOrder).filter((c) => c !== targetUpper);
    const conf = (confusables[targetUpper] || []).filter((c) => c !== targetUpper);
    const result = [];
    for (const c of shuffle(conf)) {
      if (result.length < Math.min(2, count) && !result.includes(c)) result.push(c);
    }
    for (const c of shuffle(learned)) {
      if (result.length < count && !result.includes(c)) result.push(c);
    }
    for (const c of shuffle(ALL_LETTERS)) {
      if (result.length < count && c !== targetUpper && !result.includes(c)) result.push(c);
    }
    return result.slice(0, count).map((c) => alphabet[c]);
  }

  function getDayLetters(day) { return day.letters.map((ch) => alphabet[ch]); }

  function getTotalStars() {
    let total = 0;
    Object.values(state.completedGames).forEach((obj) => {
      if (obj && typeof obj === "object") Object.values(obj).forEach((s) => (total += Number(s) || 0));
    });
    return total;
  }

  function getDayCompletionPct(dayId) {
    const obj = state.completedGames[dayId] || {};
    return Math.min(100, Math.round((Object.keys(obj).length / games.length) * 100));
  }

  function isDayUnlocked(day) { return state.settings.freeExplore || day.order <= state.unlockedOrder; }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function starsFromAccuracy(correct, total) {
    if (!total) return 3;
    const acc = correct / total;
    if (acc >= 0.9) return 3;
    if (acc >= 0.7) return 2;
    return 1;
  }

  function startEyeCareTimer() {
    if (eyeTimerId) clearInterval(eyeTimerId);
    eyeTimerId = setInterval(() => {
      if (viewStation.classList.contains("hidden")) return;
      state.studySeconds += 5;
      sessionSeconds += 5;
      saveState();
      const limitMin = Number(state.settings.eyeRestMinutes) || 0;
      if (limitMin > 0 && sessionSeconds >= limitMin * 60) {
        sessionSeconds = 0;
        showEyeRestModal();
      }
    }, 5000);
  }

  function showEyeRestModal() {
    sound.stopVoice();
    sound.speakZhGuide("eye_rest", true);
    const modal = document.getElementById("modal-eye-rest");
    const cdEl = document.getElementById("eye-countdown");
    modal.classList.remove("hidden");
    let left = 20;
    cdEl.textContent = left;
    const iv = setInterval(() => {
      left--;
      cdEl.textContent = Math.max(0, left);
      if (left <= 0) clearInterval(iv);
    }, 1000);
    document.getElementById("btn-close-eye").onclick = () => {
      clearInterval(iv);
      sound.playTap();
      modal.classList.add("hidden");
    };
  }

  const confettiCanvas = document.getElementById("confetti-canvas");
  const cCtx = confettiCanvas.getContext("2d");
  let particles = [];
  let confettiRaf = null;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function launchConfetti(count = 65, originX = window.innerWidth / 2, originY = window.innerHeight * 0.45) {
    if (reducedMotion) return;
    const colors = ["#E74C3C", "#FFD32A", "#27AE60", "#3498DB", "#FF6B9D", "#9B59B6", "#F39C12"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      particles.push({
        x: originX, y: originY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 4,
        size: 8 + Math.random() * 9, color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360, vrot: (Math.random() - 0.5) * 14, life: 65 + Math.random() * 40
      });
    }
    if (!confettiRaf) tickConfetti();
  }

  function tickConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.rot += p.vrot; p.life--;
      cCtx.save(); cCtx.translate(p.x, p.y); cCtx.rotate((p.rot * Math.PI) / 180);
      cCtx.globalAlpha = Math.min(1, p.life / 25); cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65); cCtx.restore();
    }
    if (particles.length > 0) confettiRaf = requestAnimationFrame(tickConfetti);
    else { confettiRaf = null; cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); }
  }

  const viewMap = document.getElementById("view-map");
  const viewStation = document.getElementById("view-station");
  const btnBackMap = document.getElementById("btn-back-map");
  const brandTitle = document.getElementById("brand-title");
  const totalStarsEl = document.getElementById("total-stars");
  const topMascotEmoji = document.getElementById("top-mascot-emoji");
  const mapMascot = document.getElementById("map-mascot");
  const stationsLayer = document.getElementById("stations-layer");
  const gameTabsEl = document.getElementById("game-tabs");
  const gameStageEl = document.getElementById("game-stage");
  const modalVictory = document.getElementById("modal-victory");
  const modalStickers = document.getElementById("modal-stickers");
  const modalMascot = document.getElementById("modal-mascot");
  const modalParentLock = document.getElementById("modal-parent-lock");
  const modalParentCenter = document.getElementById("modal-parent-center");

  function syncTopBar() {
    sound.zhGuideMode = state.settings.zhGuideMode;
    totalStarsEl.textContent = getTotalStars();
    const m = mascots.find((x) => x.id === state.mascotId) || mascots[0];
    topMascotEmoji.textContent = m.emoji;
    mapMascot.querySelector(".mascot-body").textContent = m.emoji;
  }

  document.getElementById("btn-mute").addEventListener("click", () => {
    sound.muted = !sound.muted;
    if (sound.muted) sound.stopVoice();
    document.getElementById("mute-icon").textContent = sound.muted ? "🔇" : "🔊";
  });
  document.getElementById("btn-voice-switch").addEventListener("click", () => { sound.playTap(); sound.speakPhraseKey("voice_test"); });
  document.getElementById("btn-speed").addEventListener("click", () => {
    sound.slowMode = !sound.slowMode; sound.playTap();
    document.getElementById("speed-icon").textContent = sound.slowMode ? "🐢" : "🐇";
    document.getElementById("speed-label").textContent = sound.slowMode ? "慢速" : "标准";
  });
  document.getElementById("btn-welcome-voice").addEventListener("click", () => { sound.playTap(); sound.speakZhGuide("welcome", true); });
  document.getElementById("btn-replay-zh-guide").addEventListener("click", () => { sound.playTap(); sound.speakZhGuide(activeGameId, true); });
  btnBackMap.addEventListener("click", () => { sound.playTap(); showMapView(); });

  document.getElementById("btn-stickers").addEventListener("click", () => {
    sound.playTap();
    const grid = document.getElementById("stickers-grid");
    grid.innerHTML = "";
    days.forEach((d) => {
      const unlocked = state.unlockedStickers.includes(d.id) || Object.keys(state.completedGames[d.id] || {}).length > 0;
      const slot = document.createElement("div");
      slot.className = `sticker-slot ${unlocked ? "" : "locked"}`;
      slot.innerHTML = `<div class="sticker-emoji">${unlocked ? d.sticker.emoji : "❔"}</div><div class="sticker-label">${unlocked ? d.sticker.label : d.dayBadge}</div>`;
      if (unlocked) slot.addEventListener("click", () => { sound.playSuccess(); sound.speakPraise(); launchConfetti(28); });
      grid.appendChild(slot);
    });
    modalStickers.classList.remove("hidden");
  });
  document.getElementById("btn-close-stickers").addEventListener("click", () => { sound.playTap(); modalStickers.classList.add("hidden"); });

  document.getElementById("btn-mascot").addEventListener("click", () => {
    sound.playTap();
    const grid = document.getElementById("mascot-grid");
    grid.innerHTML = "";
    mascots.forEach((m) => {
      const btn = document.createElement("button");
      btn.className = `mascot-option ${state.mascotId === m.id ? "selected" : ""}`;
      btn.innerHTML = `<span class="mascot-opt-emoji">${m.emoji}</span><span>${m.name}</span>`;
      btn.addEventListener("click", () => {
        state.mascotId = m.id; saveState(); syncTopBar(); sound.playHop(); sound.speakPraise(); modalMascot.classList.add("hidden");
      });
      grid.appendChild(btn);
    });
    modalMascot.classList.remove("hidden");
  });
  document.getElementById("btn-close-mascot").addEventListener("click", () => { sound.playTap(); modalMascot.classList.add("hidden"); });

  document.getElementById("btn-parent").addEventListener("click", () => {
    sound.playTap();
    const a = 6 + Math.floor(Math.random() * 8), b = 4 + Math.floor(Math.random() * 7), ans = a + b;
    document.getElementById("lock-question").textContent = `${a} + ${b} = ?`;
    const wrap = document.getElementById("lock-options");
    wrap.innerHTML = "";
    shuffle([ans, ans + 2, ans - 1]).forEach((n) => {
      const btn = document.createElement("button");
      btn.className = "lock-opt-btn"; btn.textContent = n;
      btn.addEventListener("click", () => {
        if (n === ans) { sound.playTap(); modalParentLock.classList.add("hidden"); openParentCenter(); }
        else { sound.playBoing(); btn.style.background = "#FADBD8"; }
      });
      wrap.appendChild(btn);
    });
    modalParentLock.classList.remove("hidden");
  });

  document.getElementById("btn-close-lock").addEventListener("click", () => modalParentLock.classList.add("hidden"));
  document.getElementById("btn-close-parent").addEventListener("click", () => {
    modalParentCenter.classList.add("hidden"); syncTopBar();
    if (!viewMap.classList.contains("hidden")) renderMap();
    else if (activeDay) startGame(activeGameId);
  });

  document.querySelectorAll(".ptab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ptab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".parent-panel").forEach((p) => p.classList.add("hidden"));
      document.getElementById(`parent-panel-${btn.dataset.ptab}`).classList.remove("hidden");
    });
  });

  function openParentCenter() {
    const mins = Math.max(1, Math.round(state.studySeconds / 60));
    const reportEl = document.getElementById("parent-panel-report");
    const weakList = ALL_LETTERS.map((ch) => {
      const m = state.mastery[ch] || { ok: 0, wrong: 0 };
      return { ch, ok: m.ok, wrong: m.wrong };
    }).filter((x) => x.wrong > 0).sort((a, b) => b.wrong - a.wrong).slice(0, 5);

    const cellsHtml = ALL_LETTERS.map((ch) => {
      const m = state.mastery[ch] || { ok: 0, wrong: 0 };
      const tot = m.ok + m.wrong;
      let cls = "gray";
      if (tot > 0) { const acc = m.ok / tot; cls = acc >= 0.85 ? "green" : acc >= 0.6 ? "yellow" : "red"; }
      return `<div class="mastery-cell ${cls}" title="对 ${m.ok} 次 / 错 ${m.wrong} 次">${ch}${ch.toLowerCase()}</div>`;
    }).join("");

    reportEl.innerHTML = `
      <div class="report-summary">
        <div class="report-stat"><div class="report-stat-val">${mins} 分钟</div><div class="report-stat-lbl">累计学习时长</div></div>
        <div class="report-stat"><div class="report-stat-val">⭐ ${getTotalStars()}</div><div class="report-stat-lbl">累计获得星星</div></div>
        <div class="report-stat"><div class="report-stat-val">${state.recordCount} 次</div><div class="report-stat-lbl">录音跟读练习</div></div>
      </div>
      <div style="font-size:16px;font-weight:800;margin-bottom:8px;">26 字母掌握热力图（🟢熟练 🟡需巩固 🔴易错 ⚪未练）</div>
      <div class="mastery-grid">${cellsHtml}</div>
      <div style="font-size:16px;font-weight:800;color:#922B21;">易错字母 Top 5：${weakList.length ? weakList.map((w) => `${w.ch}(错${w.wrong}次)`).join("、") : "暂无明显易错字母，继续保持！"}</div>
    `;

    const setEl = document.getElementById("parent-panel-settings");
    const s = state.settings;
    setEl.innerHTML = `
      <div class="setting-row"><span>🗣️ 中文玩法语音指引</span>
        <select id="set-zh-guide" class="setting-select">
          <option value="on" ${s.zhGuideMode === "on" ? "selected" : ""}>每次播放</option>
          <option value="first" ${s.zhGuideMode === "first" ? "selected" : ""}>仅首次播放</option>
          <option value="off" ${s.zhGuideMode === "off" ? "selected" : ""}>关闭（纯英文）</option>
        </select>
      </div>
      <div class="setting-row"><span>🔓 自由探索（解锁全部 7 天课程）</span><input id="set-free" type="checkbox" ${s.freeExplore ? "checked" : ""} style="width:26px;height:26px" /></div>
      <div class="setting-row"><span>🔤 拼读故事显示国际音标 (IPA)</span><input id="set-ipa" type="checkbox" ${s.showIpa ? "checked" : ""} style="width:26px;height:26px" /></div>
      <div class="setting-row"><span>✨ 展开软音 / 长音彩蛋（适合 5–6 岁进阶）</span><input id="set-bonus" type="checkbox" ${s.showBonusSounds ? "checked" : ""} style="width:26px;height:26px" /></div>
      <div class="setting-row"><span>👀 护眼休息提醒间隔</span>
        <select id="set-eye" class="setting-select">
          <option value="10" ${s.eyeRestMinutes === 10 ? "selected" : ""}>10 分钟</option>
          <option value="15" ${s.eyeRestMinutes === 15 ? "selected" : ""}>15 分钟（推荐）</option>
          <option value="20" ${s.eyeRestMinutes === 20 ? "selected" : ""}>20 分钟</option>
          <option value="0"  ${s.eyeRestMinutes === 0 ? "selected" : ""}>关闭</option>
        </select>
      </div>
      <div class="setting-row" style="border-bottom:none;justify-content:flex-end;gap:12px;">
        <button id="btn-export-json" class="pill-btn btn-blue">💾 导出学习记录</button>
        <button id="btn-reset-all" class="pill-btn btn-red">🗑️ 重置进度</button>
      </div>
    `;
    document.getElementById("set-zh-guide").onchange = (e) => { state.settings.zhGuideMode = e.target.value; saveState(); syncTopBar(); };
    document.getElementById("set-free").onchange = (e) => { state.settings.freeExplore = e.target.checked; saveState(); };
    document.getElementById("set-ipa").onchange = (e) => { state.settings.showIpa = e.target.checked; saveState(); };
    document.getElementById("set-bonus").onchange = (e) => { state.settings.showBonusSounds = e.target.checked; saveState(); };
    document.getElementById("set-eye").onchange = (e) => { state.settings.eyeRestMinutes = Number(e.target.value); saveState(); };
    document.getElementById("btn-export-json").onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "abc-adventure-progress.json"; a.click(); URL.revokeObjectURL(url);
    };
    document.getElementById("btn-reset-all").onclick = () => {
      if (confirm("确定要清空所有学习进度和星星吗？")) { state = { ...defaultState, settings: { ...defaultState.settings } }; saveState(); syncTopBar(); openParentCenter(); }
    };

    document.getElementById("parent-panel-tips").innerHTML = days
      .map((d) => `<div class="tip-card-item"><strong>${d.icon} ${d.dayBadge}（${d.titleEn}）</strong><br/>${d.parentTip}</div>`).join("");
    modalParentCenter.classList.remove("hidden");
  }

  function stopCurrentGame() {
    sound.stopVoice();
    if (typeof cleanupGame === "function") { cleanupGame(); cleanupGame = null; }
  }

  function showMapView() {
    stopCurrentGame(); modalVictory.classList.add("hidden"); viewStation.classList.add("hidden");
    viewMap.classList.remove("hidden"); btnBackMap.classList.add("hidden"); brandTitle.classList.remove("hidden");
    syncTopBar(); renderMap();
  }

  function preloadDayAudio(day) {
    const paths = [];
    day.letters.forEach((ch) => { const lo = ch.toLowerCase(); paths.push(`audio/letters/${lo}.mp3`, `audio/letters_intro/${lo}.mp3`, `audio/phonemes/${lo}.mp3`); });
    sound.preload(paths);
  }

  function openDay(day) {
    stopCurrentGame(); activeDay = day; state.currentDayId = day.id; saveState(); preloadDayAudio(day);
    viewMap.classList.add("hidden"); viewStation.classList.remove("hidden"); btnBackMap.classList.remove("hidden"); brandTitle.classList.add("hidden");
    document.getElementById("station-title-pill").style.borderColor = day.themeColor;
    document.getElementById("station-icon").textContent = day.icon;
    document.getElementById("station-title-en").textContent = `${day.dayBadge} · ${day.titleEn}`;
    document.getElementById("station-title-zh").textContent = day.titleZh;
    activeGameId = "learn"; renderGameTabs(); startGame("learn");
  }

  function buildSvgPath(points) {
    if (!points.length) return "";
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i], p1 = points[i + 1], midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }

  function renderMap() {
    const svgPoints = days.map((d) => ({ x: (d.mapPos.x / 100) * 1000, y: (d.mapPos.y / 100) * 560 }));
    const fullD = buildSvgPath(svgPoints);
    document.getElementById("path-shadow").setAttribute("d", fullD);
    document.getElementById("path-base").setAttribute("d", fullD);
    const progressCount = state.settings.freeExplore ? days.length : Math.min(days.length, state.unlockedOrder);
    document.getElementById("path-progress").setAttribute("d", buildSvgPath(svgPoints.slice(0, Math.max(1, progressCount))));

    const curDay = days.find((d) => d.id === state.currentDayId) || days[0];
    mapMascot.style.left = `${curDay.mapPos.x}%`; mapMascot.style.top = `${curDay.mapPos.y}%`;

    stationsLayer.innerHTML = "";
    days.forEach((d) => {
      const unlocked = isDayUnlocked(d), pct = getDayCompletionPct(d.id), isFrontier = !state.settings.freeExplore && d.order === state.unlockedOrder;
      const node = document.createElement("div");
      node.className = `station-node ${unlocked ? "unlocked" : "locked"} ${isFrontier ? "current" : ""}`;
      node.style.left = `${d.mapPos.x}%`; node.style.top = `${d.mapPos.y}%`;
      node.style.setProperty("--st-color", d.themeColor); node.style.setProperty("--st-dark", d.themeDark);
      node.innerHTML = `
        ${isFrontier ? `<div class="station-go-tag">今天学这里!</div>` : ""}
        <div class="station-circle"><span class="station-day-pill">${d.dayBadge}</span><span class="station-emoji">${d.icon}</span>${unlocked ? "" : `<span class="station-lock-badge">🔒</span>`}</div>
        <div class="station-pct-pill">${pct === 100 ? "🏆 已通关" : `进度 ${pct}%`}</div>
        <div class="station-label"><div class="station-label-en">${d.titleEn}</div><div class="station-label-zh">${d.titleZh}</div></div>
      `;
      node.addEventListener("click", () => {
        if (!unlocked) { sound.playBoing(); node.style.animation = "gentleWiggle 0.4s ease"; setTimeout(() => (node.style.animation = ""), 420); return; }
        sound.playHop(); mapMascot.style.left = `${d.mapPos.x}%`; mapMascot.style.top = `${d.mapPos.y}%`;
        setTimeout(() => openDay(d), 420);
      });
      stationsLayer.appendChild(node);
    });
  }

  function renderGameTabs() {
    const doneObj = state.completedGames[activeDay.id] || {};
    gameTabsEl.innerHTML = "";
    games.forEach((g) => {
      const btn = document.createElement("button");
      const stars = doneObj[g.id] || 0;
      btn.className = `game-tab-btn ${activeGameId === g.id ? "active" : ""}`;
      btn.style.setProperty("--tab-color", g.color);
      btn.innerHTML = `<span class="tab-icon">${g.icon}</span><span>${g.label}</span>${stars > 0 ? `<span class="tab-check">${"⭐".repeat(stars)}</span>` : ""}`;
      btn.addEventListener("click", () => { sound.playTap(); activeGameId = g.id; renderGameTabs(); startGame(g.id); });
      gameTabsEl.appendChild(btn);
    });
  }

  function completeCurrentGame(earnedStars = 3, accuracyPct = 100) {
    if (!state.completedGames[activeDay.id]) state.completedGames[activeDay.id] = {};
    const prev = state.completedGames[activeDay.id][activeGameId] || 0;
    state.completedGames[activeDay.id][activeGameId] = Math.max(prev, earnedStars);

    const doneMap = state.completedGames[activeDay.id];
    const practiceIds = ["train", "detective", "case", "find", "feed", "read"];
    const passedPractice = practiceIds.filter((id) => (doneMap[id] || 0) >= 2).length;
    const readyToUnlock = Boolean(doneMap.learn && doneMap.story && passedPractice >= 2);

    let unlockedNext = false;
    if (readyToUnlock) {
      if (!state.unlockedStickers.includes(activeDay.id)) state.unlockedStickers.push(activeDay.id);
      if (activeDay.order >= state.unlockedOrder && activeDay.order < days.length) { state.unlockedOrder = activeDay.order + 1; unlockedNext = true; }
    }
    saveState(); syncTopBar(); renderGameTabs();
    sound.playFanfare(); sound.speakPhraseKey("level_clear"); launchConfetti(90);

    document.getElementById("victory-stars").textContent = "⭐".repeat(earnedStars) + "☆".repeat(3 - earnedStars);
    document.getElementById("victory-title").textContent = earnedStars === 3 ? "Superstar! 满分太棒啦！" : earnedStars === 2 ? "Great Job! 表现很好！" : "Good Try! 继续加油！";
    if (unlockedNext) document.getElementById("victory-sub").textContent = `恭喜完成今日主线！已解锁 Day ${activeDay.order + 1} 新小岛！`;
    else if (readyToUnlock) document.getElementById("victory-sub").textContent = `本次正确率 ${accuracyPct}%，在 ${activeDay.dayBadge} 表现超级棒！`;
    else document.getElementById("victory-sub").textContent = `本次正确率 ${accuracyPct}%！完成「认大小写 + 拼读小故事 + 任意 2 个练习游戏（≥2星）」就能解锁下一天哦！`;
    document.getElementById("victory-reward").textContent = `今日勋章：${activeDay.sticker.emoji} ${activeDay.sticker.label}（当前进度 ${getDayCompletionPct(activeDay.id)}%）`;

    const nextGame = games[(games.findIndex((g) => g.id === activeGameId) + 1) % games.length];
    const btnNext = document.getElementById("btn-next-game");
    btnNext.innerHTML = `<span>${nextGame.icon}</span><span>下一项：${nextGame.label}</span>`;
    btnNext.onclick = () => { sound.playTap(); modalVictory.classList.add("hidden"); activeGameId = nextGame.id; renderGameTabs(); startGame(nextGame.id); };
    document.getElementById("btn-victory-map").onclick = () => { sound.playTap(); showMapView(); };
    modalVictory.classList.remove("hidden");
  }

  function startGame(gameId) {
    stopCurrentGame();
    if (gameId === "learn") renderLearnGame();
    else if (gameId === "story") renderPhonicsStoryGame();
    else if (gameId === "train") renderTrainGame();
    else if (gameId === "detective") renderDetectiveGame();
    else if (gameId === "case") renderCaseMatchGame();
    else if (gameId === "find") renderFindLetterGame();
    else if (gameId === "feed") renderFeedBuddyGame();
    else if (gameId === "read") renderReadAloudGame();
  }

  function renderLearnGame() {
    const items = getDayLetters(activeDay);
    let currentIdx = 0, celebrated = false;
    const heardName = new Set(), heardSound = new Set();

    function checkAllDone() {
      if (!celebrated && heardName.size >= items.length && heardSound.size >= items.length) {
        celebrated = true;
        setTimeout(() => { if (activeGameId === "learn" && !viewStation.classList.contains("hidden")) completeCurrentGame(3, 100); }, 1200);
      }
    }

    function formatHighlightWord(item) {
      if (item.highlightEnd) return `${item.word.slice(0, -1)}<span class="hl">${item.word.slice(-1)}</span>`;
      const n = item.highlightPrefix || 1;
      return `<span class="hl">${item.word.slice(0, n)}</span>${item.word.slice(n)}`;
    }

    function draw(autoSpeak = true) {
      const item = items[currentIdx], themeCol = item.isVowel ? "#E74C3C" : "#2980B9";
      gameStageEl.innerHTML = `
        <div class="abc-learn-wrap">
          <div class="abc-pair-stage">
            <div class="case-hero-box" id="box-big" style="--card-accent:${themeCol}">
              <span class="case-tag" style="background:${item.isVowel ? "#FDEDEC" : "#EBF5FB"};color:${themeCol}">大写妈妈 · ${item.isVowel ? "🔴 元音" : "🔵 辅音"}</span>
              <div class="four-line-box"><div class="case-big-glyph" style="color:${themeCol}">${item.upper}</div></div>
            </div>
            <div class="case-hero-box" id="box-little" style="--card-accent:${themeCol}">
              <span class="case-tag" style="background:#FFF6D6;color:#8C5A00">小写宝宝 · 四线三格</span>
              <div class="four-line-box"><div class="case-little-glyph" style="color:${themeCol}">${item.lower}</div></div>
            </div>
            <div class="abc-buddy-card" id="box-buddy" style="--card-accent:${themeCol}">
              <div class="abc-buddy-emoji">${item.emoji}</div>
              <div>
                <div class="abc-buddy-word">${formatHighlightWord(item)}</div>
                <div class="abc-buddy-zh">${item.zh}</div>
                <div class="mouth-cue-pill">${item.mouthCue}</div>
              </div>
            </div>
          </div>
          <div class="learn-controls">
            <button id="btn-hear-name" class="big-cta-btn btn-blue">👄 听字母名字 (${item.upper})</button>
            <button id="btn-hear-sound" class="big-cta-btn btn-red">🔊 听字母发音</button>
            <button id="btn-abc-phonics" class="big-cta-btn btn-pink">🎵 听代表词</button>
            <button id="btn-abc-slow" class="big-cta-btn btn-green">🐢 慢速精听</button>
          </div>
          <div class="abc-thumbs" id="abc-thumbs"></div>
        </div>
      `;

      const popEl = (el) => { el.classList.remove("popping"); void el.offsetWidth; el.classList.add("popping"); };
      const boxBig = document.getElementById("box-big"), boxLittle = document.getElementById("box-little"), boxBuddy = document.getElementById("box-buddy");
      boxBig.onclick = () => { popEl(boxBig); sound.playPop(); heardName.add(currentIdx); sound.speakLetterBig(item.upper); refreshThumbs(); checkAllDone(); };
      boxLittle.onclick = () => { popEl(boxLittle); sound.playPop(); heardName.add(currentIdx); sound.speakLetterLittle(item.upper); refreshThumbs(); checkAllDone(); };
      boxBuddy.onclick = () => { popEl(boxBuddy); sound.playTap(); heardSound.add(currentIdx); sound.speakLetterPhonics(item); refreshThumbs(); checkAllDone(); };
      document.getElementById("btn-hear-name").onclick = () => { popEl(boxBig); heardName.add(currentIdx); sound.speakLetterIntro(item.upper); refreshThumbs(); checkAllDone(); };
      document.getElementById("btn-hear-sound").onclick = () => { popEl(boxLittle); heardSound.add(currentIdx); sound.speakPhoneme(item.upper); refreshThumbs(); checkAllDone(); };
      document.getElementById("btn-abc-phonics").onclick = () => { popEl(boxBuddy); heardSound.add(currentIdx); sound.speakLetterPhonics(item); refreshThumbs(); checkAllDone(); };
      document.getElementById("btn-abc-slow").onclick = () => { popEl(boxBig); sound.speakLetterSlow(item); };

      function refreshThumbs() {
        const thumbsEl = document.getElementById("abc-thumbs");
        thumbsEl.innerHTML = "";
        items.forEach((it, idx) => {
          const doneBoth = heardName.has(idx) && heardSound.has(idx), col = it.isVowel ? "#E74C3C" : "#2980B9";
          const card = document.createElement("div");
          card.className = `abc-thumb ${idx === currentIdx ? "active" : ""} ${doneBoth ? "visited" : ""}`;
          card.style.setProperty("--card-accent", col);
          card.innerHTML = `<div class="abc-thumb-letters">${it.upper}${it.lower}</div><div class="abc-thumb-emoji">${it.emoji}</div>`;
          card.onclick = () => { currentIdx = idx; draw(true); };
          thumbsEl.appendChild(card);
        });
      }
      refreshThumbs();

      if (autoSpeak) {
        heardName.add(currentIdx); heardSound.add(currentIdx); refreshThumbs();
        sound.playSequence([
          { path: currentIdx === 0 && sound.shouldPlayZhGuide("learn") ? "audio/zh_guides/learn.mp3" : null, noSlow: true },
          { delay: 140 }, { path: `audio/letters_intro/${item.lower}.mp3` }, { delay: 180 }, { path: `audio/phonemes/${item.lower}.mp3`, noSlow: true }
        ]);
        checkAllDone();
      }
    }
    draw(true);
  }

  function renderPhonicsStoryGame() {
    const items = getDayLetters(activeDay);
    let currentIdx = 0, celebrated = false;
    const finishedStories = new Set();

    function highlightWordsInSentence(sentence, storyWords) {
      let html = sentence;
      [...storyWords].sort((a, b) => b.word.length - a.word.length).forEach((sw) => {
        const re = new RegExp(`\\b(${sw.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?)\\b`, "gi");
        html = html.replace(re, `<span class="story-hl-word" data-word="${sw.word}">$1 ${sw.emoji}</span>`);
      });
      return html;
    }

    function draw() {
      sound.stopVoice();
      const item = items[currentIdx], showIpa = state.settings.showIpa, showBonus = state.settings.showBonusSounds;
      const visibleSounds = showBonus ? item.sounds : item.sounds.filter((s) => !s.bonus);
      const quizList = item.storyQuiz || [];
      let quizIdx = 0;

      gameStageEl.innerHTML = `
        <div class="story-wrap">
          <div class="abc-thumbs" id="story-letter-tabs"></div>
          <div class="story-sounds-bar" id="story-sounds-bar"></div>
          <div class="story-words-row" id="story-words-row"></div>
          <div class="storybook-card">
            <div class="storybook-header">
              <div class="storybook-title">📖 ${item.storyTitle}</div>
              <div style="display:flex;gap:10px;flex-wrap:wrap">
                <button id="btn-read-story" class="pill-btn btn-purple">🔊 听完整故事</button>
                <button id="btn-read-story-slow" class="pill-btn btn-green">🐢 慢速读</button>
              </div>
            </div>
            <div class="story-lines-list" id="story-lines-list"></div>
          </div>
          <div class="story-quiz-box" id="story-quiz-box"></div>
        </div>
      `;

      const tabsEl = document.getElementById("story-letter-tabs");
      items.forEach((it, idx) => {
        const col = it.isVowel ? "#E74C3C" : "#2980B9";
        const tab = document.createElement("div");
        tab.className = `abc-thumb ${idx === currentIdx ? "active" : ""} ${finishedStories.has(idx) ? "visited" : ""}`;
        tab.style.setProperty("--card-accent", col);
        tab.innerHTML = `<div class="abc-thumb-letters">${it.upper}${it.lower}</div><div class="abc-thumb-emoji">${it.emoji}</div>`;
        tab.onclick = () => { sound.playTap(); currentIdx = idx; draw(); };
        tabsEl.appendChild(tab);
      });

      const soundsBar = document.getElementById("story-sounds-bar");
      visibleSounds.forEach((snd, sIdx) => {
        const dotColor = sIdx === 0 ? (item.isVowel ? "#E74C3C" : "#2980B9") : "#F39C12";
        const pill = document.createElement("button");
        pill.className = "sound-pill-btn";
        pill.innerHTML = `${showIpa ? `<span class="sound-ipa-badge">${snd.ipa}</span>` : `<span class="sound-dot" style="background:${dotColor}"></span>`}<div class="sound-tip-col"><div class="sound-tip-label">🔊 ${item.upper} 的${snd.label}</div><div class="sound-tip-desc">${snd.tip}</div></div>`;
        pill.onclick = () => {
          sound.playPop(); sound.speakSoundDemo(item.upper, item.sounds.indexOf(snd));
          document.querySelectorAll(".story-word-chip").forEach((el) => el.classList.toggle("hl-sound", el.dataset.sound === snd.ipa));
        };
        soundsBar.appendChild(pill);
      });

      const wordsRow = document.getElementById("story-words-row"), wordMap = {};
      item.storyWords.forEach((sw) => {
        wordMap[sw.word] = sw;
        const chip = document.createElement("div");
        chip.className = "story-word-chip"; chip.dataset.word = sw.word; chip.dataset.sound = sw.soundTag;
        chip.innerHTML = `${showIpa ? `<span class="sw-tag">${sw.soundTag}</span>` : (sw.isMain ? "" : `<span class="sw-tag" style="background:#F39C12">彩蛋</span>`)}<div class="sw-emoji">${sw.emoji}</div><div class="sw-en">${sw.word}</div><div class="sw-zh">${sw.zh}</div>`;
        chip.onclick = () => { chip.classList.remove("popping"); void chip.offsetWidth; chip.classList.add("popping"); sound.playPop(); sound.speakStoryWord(sw.word); };
        wordsRow.appendChild(chip);
      });

      const linesList = document.getElementById("story-lines-list"), lineEls = [];
      item.storyLines.forEach((line, idx) => {
        const div = document.createElement("div");
        div.className = "story-line-item";
        div.innerHTML = `<div class="story-line-en">${highlightWordsInSentence(line.en, item.storyWords)}</div><div class="story-line-zh">${line.zh}</div>`;
        div.onclick = (ev) => {
          const hl = ev.target.closest(".story-hl-word");
          if (hl) {
            ev.stopPropagation(); const w = hl.dataset.word; sound.playPop(); sound.speakStoryWord(w);
            const chip = wordsRow.querySelector(`[data-word="${w}"]`);
            if (chip) { chip.classList.remove("popping"); void chip.offsetWidth; chip.classList.add("popping"); }
            return;
          }
          lineEls.forEach((el) => el.classList.remove("reading")); div.classList.add("reading"); sound.speakStoryLine(item.upper, idx, false);
        };
        linesList.appendChild(div); lineEls.push(div);
      });

      const quizBox = document.getElementById("story-quiz-box");
      function drawQuiz() {
        if (!quizList.length || quizIdx >= quizList.length) { quizBox.innerHTML = `<div class="story-quiz-q">🎉 本篇故事小问答全部答对啦！点上面切换下一个字母故事吧！</div>`; return; }
        const q = quizList[quizIdx];
        quizBox.innerHTML = `<div class="story-quiz-q">💡 故事小问答 (${quizIdx + 1}/${quizList.length})：${q.qZh}</div><div class="story-quiz-opts" id="sq-opts"></div>`;
        const optsEl = document.getElementById("sq-opts");
        shuffle(q.options).forEach((wKey) => {
          const info = wordMap[wKey] || { emoji: "⭐", word: wKey };
          const btn = document.createElement("button");
          btn.className = "sq-opt-btn"; btn.innerHTML = `<span style="font-size:56px">${info.emoji}</span><span>${info.word}</span>`;
          btn.onclick = () => {
            if (wKey === q.answer) {
              btn.classList.add("correct"); sound.playSuccess(); sound.speakStoryWord(wKey);
              setTimeout(() => { quizIdx++; if (quizIdx >= quizList.length) markStoryComplete(); drawQuiz(); }, 900);
            } else { btn.classList.add("wrong"); sound.playBoing(); }
          };
          optsEl.appendChild(btn);
        });
      }
      drawQuiz();

      function markStoryComplete() {
        finishedStories.add(currentIdx);
        if (tabsEl.children[currentIdx]) tabsEl.children[currentIdx].classList.add("visited");
        if (finishedStories.size === items.length && !celebrated) {
          celebrated = true;
          setTimeout(() => { if (activeGameId === "story" && !viewStation.classList.contains("hidden")) completeCurrentGame(3, 100); }, 900);
        }
      }

      function playFullStory(forceSlow = false) {
        const steps = [];
        item.storyLines.forEach((line, idx) => {
          steps.push({ path: `audio/story_lines/${item.lower}_${idx}.mp3`, slow: forceSlow, onStart: () => { lineEls.forEach((el) => el.classList.remove("reading")); if (lineEls[idx]) lineEls[idx].classList.add("reading"); } });
          steps.push({ delay: 260 });
        });
        sound.playSequence(steps).then(() => { lineEls.forEach((el) => el.classList.remove("reading")); markStoryComplete(); });
      }
      document.getElementById("btn-read-story").onclick = () => playFullStory(false);
      document.getElementById("btn-read-story-slow").onclick = () => playFullStory(true);
    }
    draw();
    sound.speakZhGuide("story");
  }

  function renderTrainGame() {
    const unlockedCvc = cvcWords.filter((c) => c.dayOrder <= activeDay.order);
    const todayCvc = cvcWords.filter((c) => c.dayOrder === activeDay.order);
    const queue = activeDay.isFullReview ? shuffle(unlockedCvc).slice(0, 6) : shuffle([...todayCvc, ...shuffle(unlockedCvc).slice(0, 3)]).slice(0, Math.min(6, unlockedCvc.length));
    let round = 0, totalAttempts = 0, correctCount = 0, locked = false;

    function drawRound() {
      locked = false; let misses = 0;
      const target = queue[round];
      const choices = shuffle([target, ...shuffle(unlockedCvc.filter((c) => c.word !== target.word)).slice(0, 2)]);
      const dotsHtml = queue.map((_, i) => `<div class="p-dot ${i < round ? "done" : i === round ? "now" : ""}">${i < round ? "🚂" : i + 1}</div>`).join("");

      gameStageEl.innerHTML = `
        <div class="game-top-bar"><div class="progress-dots">${dotsHtml}</div><button id="btn-train-go" class="pill-btn btn-orange">🚂 开动拼读小火车</button></div>
        <div class="train-stage">
          <div class="train-track-wrap">
            <div class="train-row">
              <div class="train-engine" id="train-engine">🚂</div>
              ${target.letters.map((ch, idx) => `<button class="train-car ${"aeiou".includes(ch) ? "vowel" : ""}" id="car-${idx}">${ch}</button>`).join("")}
            </div>
            <div style="font-size:19px;font-weight:800;color:#4A375B;margin-top:12px;">点每节车厢听字母，再选出拼出来的词！</div>
          </div>
          <div class="train-choices" id="train-choices"></div>
        </div>
      `;

      const cars = [0, 1, 2].map((i) => document.getElementById(`car-${i}`));
      cars.forEach((carEl, idx) => {
        carEl.onclick = () => {
          cars.forEach((c) => c.classList.remove("lit")); carEl.classList.add("lit");
          sound.playPop(); sound.speakLetter(target.letters[idx].toUpperCase());
          setTimeout(() => carEl.classList.remove("lit"), 550);
        };
      });

      function runTrainBlend(includeGuide = false) {
        sound.playTrainWhistle();
        const steps = [];
        if (includeGuide && sound.shouldPlayZhGuide("train")) steps.push({ path: "audio/zh_guides/train.mp3", noSlow: true }, { delay: 180 });
        target.letters.forEach((ch, idx) => {
          steps.push({ path: `audio/letters/${ch}.mp3`, noSlow: true, onStart: () => { cars.forEach((c) => c.classList.remove("lit")); if (cars[idx]) cars[idx].classList.add("lit"); } });
          steps.push({ delay: 120 });
        });
        steps.push({ path: `audio/cvc/${target.word}.mp3`, onStart: () => cars.forEach((c) => c.classList.add("lit")) });
        sound.playSequence(steps).then(() => cars.forEach((c) => c.classList.remove("lit")));
      }

      document.getElementById("train-engine").onclick = () => runTrainBlend(false);
      document.getElementById("btn-train-go").onclick = () => runTrainBlend(false);

      const choicesEl = document.getElementById("train-choices");
      choices.forEach((opt) => {
        const card = document.createElement("button");
        card.className = "choice-card"; card.dataset.word = opt.word;
        card.innerHTML = `<div class="choice-pic-huge">${opt.emoji}</div><div class="choice-word-label">${opt.zh}</div>`;
        card.onclick = () => {
          if (locked) return;
          totalAttempts++;
          if (opt.word === target.word) {
            locked = true; correctCount++; target.letters.forEach((ch) => recordAttempt(ch.toUpperCase(), true));
            card.classList.add("correct"); card.innerHTML = `<div class="choice-pic-huge">${opt.emoji}</div><div class="choice-word-label" style="color:#1E8449">✓ ${opt.word}</div>`;
            sound.playSuccess(); sound.playSequence([{ path: `audio/cvc/${target.word}.mp3` }, { delay: 180 }, { path: "audio/phrases/praise_2.mp3", noSlow: true }]);
            setTimeout(() => { round++; if (round >= queue.length) completeCurrentGame(starsFromAccuracy(correctCount, totalAttempts), Math.round((correctCount / Math.max(1, totalAttempts)) * 100)); else drawRound(); }, 1350);
          } else {
            misses++; target.letters.forEach((ch) => recordAttempt(ch.toUpperCase(), false));
            card.classList.remove("wrong"); void card.offsetWidth; card.classList.add("wrong"); sound.playBoing(); sound.speakCvcWord(target.word, true);
            if (misses >= 2) { const rc = choicesEl.querySelector(`[data-word="${target.word}"]`); if (rc) rc.classList.add("hint-glow"); }
          }
        };
        choicesEl.appendChild(card);
      });
      runTrainBlend(round === 0);
    }
    drawRound();
  }

  function renderDetectiveGame() {
    const items = getDayLetters(activeDay).filter((it) => !it.highlightEnd);
    const queue = shuffle(items.length ? items : getDayLetters(activeDay));
    let round = 0, totalAttempts = 0, correctCount = 0, locked = false;

    function drawRound() {
      locked = false; let misses = 0;
      const target = queue[round];
      const options = shuffle([target, ...pickDistractors(target.upper, activeDay.order, 2)]);
      const dotsHtml = queue.map((_, i) => `<div class="p-dot ${i < round ? "done" : i === round ? "now" : ""}">${i < round ? "🕵️" : i + 1}</div>`).join("");

      gameStageEl.innerHTML = `
        <div class="game-top-bar"><div class="progress-dots">${dotsHtml}</div><span class="mode-badge sound-mode">🕵️ 听首音 · 找图画</span></div>
        <div class="listen-prompt-row"><button id="btn-det-listen" class="giant-speaker-btn"><span>🔊</span><span>哪个好朋友以这个发音开头？</span></button></div>
        <div class="find-grid cols-3" id="det-grid"></div>
      `;

      const playPrompt = (withZh = false) => {
        const steps = [];
        if (withZh && sound.shouldPlayZhGuide("detective")) steps.push({ path: "audio/zh_guides/detective.mp3", noSlow: true }, { delay: 160 });
        steps.push({ path: "audio/phrases/prompt_detective.mp3", noSlow: true }, { delay: 180 }, { path: `audio/phonemes/${target.lower}.mp3`, noSlow: true });
        sound.playSequence(steps);
      };
      document.getElementById("btn-det-listen").onclick = () => playPrompt(false);

      const grid = document.getElementById("det-grid");
      options.forEach((opt) => {
        const card = document.createElement("button");
        card.className = "choice-card"; card.dataset.upper = opt.upper;
        card.innerHTML = `<div class="choice-pic-huge">${opt.emoji}</div><div class="choice-word-label">${opt.zh}</div>`;
        card.onclick = () => {
          if (locked) return;
          totalAttempts++;
          if (opt.upper === target.upper) {
            locked = true; correctCount++; recordAttempt(target.upper, true);
            card.classList.add("correct"); card.innerHTML = `<div class="choice-pic-huge">${opt.emoji}</div><div class="choice-word-label" style="color:#1E8449">✓ ${opt.upper} · ${opt.word}</div>`;
            sound.playSuccess(); sound.speakLetterPhonics(target);
            setTimeout(() => { round++; if (round >= queue.length) completeCurrentGame(starsFromAccuracy(correctCount, totalAttempts), Math.round((correctCount / Math.max(1, totalAttempts)) * 100)); else drawRound(); }, 1300);
          } else {
            misses++; recordAttempt(target.upper, false);
            card.classList.remove("wrong"); void card.offsetWidth; card.classList.add("wrong"); sound.playBoing(); sound.speakPhoneme(target.upper);
            if (misses === 1 && queue.length < 8) queue.splice(Math.min(queue.length, round + 2), 0, target);
            if (misses >= 2) { const rc = grid.querySelector(`[data-upper="${target.upper}"]`); if (rc) rc.classList.add("hint-glow"); }
          }
        };
        grid.appendChild(card);
      });
      playPrompt(round === 0);
    }
    drawRound();
  }

  function renderCaseMatchGame() {
    const queue = shuffle(getDayLetters(activeDay));
    let round = 0, totalAttempts = 0, correctCount = 0, locked = false;

    function drawRound() {
      locked = false; let misses = 0;
      const target = queue[round], findLower = round % 2 === 0;
      const options = shuffle([target, ...pickDistractors(target.upper, activeDay.order, activeDay.order === 1 ? 2 : 3)]);
      const dotsHtml = queue.map((_, i) => `<div class="p-dot ${i < round ? "done" : i === round ? "now" : ""}">${i < round ? "⭐" : i + 1}</div>`).join("");

      gameStageEl.innerHTML = `
        <div class="game-top-bar"><div class="progress-dots">${dotsHtml}</div><button id="btn-case-listen" class="pill-btn btn-blue">🔊 再听一遍</button></div>
        <div class="case-target-box">
          <div class="case-target-card" id="case-target-card">
            <div class="case-target-glyph" style="color:${target.isVowel ? "#E74C3C" : "#2980B9"}">${findLower ? target.upper : target.lower}</div>
            <div><div class="case-target-hint">${findLower ? "帮大写妈妈找小写宝宝 👇" : "帮小写宝宝找大写妈妈 👇"}</div><div style="font-size:20px;color:#8A6D3B;font-weight:700;margin-top:4px">${target.emoji} ${target.word}</div></div>
          </div>
        </div>
        <div class="find-grid ${options.length === 3 ? "cols-3" : ""}" id="case-grid"></div>
      `;

      const speakPrompt = (withZh = false) => {
        const steps = [];
        if (withZh && sound.shouldPlayZhGuide("case")) steps.push({ path: "audio/zh_guides/case.mp3", noSlow: true }, { delay: 160 });
        steps.push({ path: findLower ? "audio/phrases/prompt_case_little.mp3" : "audio/phrases/prompt_case_big.mp3", noSlow: true }, { delay: 180 }, { path: findLower ? `audio/letters_little/${target.lower}.mp3` : `audio/letters_big/${target.lower}.mp3` });
        sound.playSequence(steps);
      };
      document.getElementById("btn-case-listen").onclick = () => speakPrompt(false);
      document.getElementById("case-target-card").onclick = () => speakPrompt(false);

      const grid = document.getElementById("case-grid");
      options.forEach((opt) => {
        const card = document.createElement("button");
        card.className = "choice-card"; card.dataset.upper = opt.upper;
        card.style.setProperty("--choice-color", opt.isVowel ? "#E74C3C" : "#2980B9");
        card.innerHTML = `<div class="choice-letter-huge">${findLower ? opt.lower : opt.upper}</div>`;
        card.onclick = () => {
          if (locked) return;
          totalAttempts++;
          if (opt.upper === target.upper) {
            locked = true; correctCount++; recordAttempt(target.upper, true);
            card.classList.add("correct"); card.innerHTML = `<div class="choice-letter-huge" style="color:#1E8449">✓ ${target.upper}${target.lower}</div><div class="choice-sub-emoji">❤️ ${target.emoji}</div>`;
            sound.playSuccess(); sound.speakPraise();
            setTimeout(() => { round++; if (round >= queue.length) completeCurrentGame(starsFromAccuracy(correctCount, totalAttempts), Math.round((correctCount / Math.max(1, totalAttempts)) * 100)); else drawRound(); }, 1150);
          } else {
            misses++; recordAttempt(target.upper, false);
            card.classList.remove("wrong"); void card.offsetWidth; card.classList.add("wrong"); sound.playBoing(); sound.speakLetter(opt.upper);
            if (misses === 1 && queue.length < 8) queue.splice(Math.min(queue.length, round + 2), 0, target);
            if (misses >= 2) { const rc = grid.querySelector(`[data-upper="${target.upper}"]`); if (rc) rc.classList.add("hint-glow"); }
          }
        };
        grid.appendChild(card);
      });
      speakPrompt(round === 0);
    }
    drawRound();
  }

  function renderFindLetterGame() {
    const queue = shuffle(getDayLetters(activeDay));
    let round = 0, totalAttempts = 0, correctCount = 0, locked = false;

    function drawRound() {
      locked = false; let misses = 0;
      const target = queue[round], askSound = round % 2 === 1;
      const options = shuffle([target, ...pickDistractors(target.upper, activeDay.order, activeDay.order === 1 ? 2 : 3)]);
      const dotsHtml = queue.map((_, i) => `<div class="p-dot ${i < round ? "done" : i === round ? "now" : ""}">${i < round ? "⭐" : i + 1}</div>`).join("");

      gameStageEl.innerHTML = `
        <div class="game-top-bar"><div class="progress-dots">${dotsHtml}</div><span class="mode-badge ${askSound ? "sound-mode" : "name-mode"}">${askSound ? "🔊 听字母发音找字母" : "👄 听字母名字找字母"}</span></div>
        <div class="listen-prompt-row"><button id="btn-find-listen" class="giant-speaker-btn"><span>🔊</span><span>${askSound ? "听发音，找出对应字母！" : "听名字，找出对应字母！"}</span></button></div>
        <div class="find-grid ${options.length === 3 ? "cols-3" : ""}" id="find-grid"></div>
      `;

      const speakTarget = (withZh = false) => {
        const steps = [];
        if (withZh && sound.shouldPlayZhGuide("find")) steps.push({ path: "audio/zh_guides/find.mp3", noSlow: true }, { delay: 160 });
        steps.push({ path: "audio/phrases/prompt_find_letter.mp3", noSlow: true }, { delay: 180 });
        if (askSound) steps.push({ path: `audio/phonemes/${target.lower}.mp3`, noSlow: true });
        else steps.push({ path: sound.slowMode ? `audio/letters_slow/${target.lower}.mp3` : `audio/letters/${target.lower}.mp3`, noSlow: true });
        sound.playSequence(steps);
      };
      document.getElementById("btn-find-listen").onclick = () => { if (askSound) sound.speakPhoneme(target.upper); else sound.speakLetter(target.upper); };

      const grid = document.getElementById("find-grid");
      options.forEach((opt) => {
        const card = document.createElement("button");
        card.className = "choice-card"; card.dataset.upper = opt.upper;
        card.innerHTML = `<div class="choice-letter-huge" style="color:${opt.isVowel ? "#E74C3C" : "#2980B9"}">${opt.upper} ${opt.lower}</div>`;
        card.onclick = () => {
          if (locked) return;
          totalAttempts++;
          if (opt.upper === target.upper) {
            locked = true; correctCount++; recordAttempt(target.upper, true);
            card.classList.add("correct"); card.innerHTML += `<div class="choice-sub-emoji">✓ ${target.emoji} ${target.word}</div>`;
            sound.playSuccess(); sound.speakPraise();
            setTimeout(() => { round++; if (round >= queue.length) completeCurrentGame(starsFromAccuracy(correctCount, totalAttempts), Math.round((correctCount / Math.max(1, totalAttempts)) * 100)); else drawRound(); }, 1200);
          } else {
            misses++; recordAttempt(target.upper, false);
            card.classList.remove("wrong"); void card.offsetWidth; card.classList.add("wrong"); sound.playBoing();
            if (askSound) sound.speakPhoneme(target.upper); else sound.speakLetter(target.upper);
            if (misses === 1 && queue.length < 8) queue.splice(Math.min(queue.length, round + 2), 0, target);
            if (misses >= 2) { const rc = grid.querySelector(`[data-upper="${target.upper}"]`); if (rc) rc.classList.add("hint-glow"); }
          }
        };
        grid.appendChild(card);
      });
      speakTarget(round === 0);
    }
    drawRound();
  }

  function renderFeedBuddyGame() {
    const queue = shuffle(getDayLetters(activeDay)), buddies = ["🐻", "🐰", "🐼", "🐱", "🦁", "🐶"];
    let round = 0, totalAttempts = 0, correctCount = 0, locked = false;

    function drawRound() {
      locked = false; let misses = 0;
      const target = queue[round], wantUpper = round % 2 === 0, buddyEmoji = buddies[round % buddies.length];
      const cookies = shuffle([target, ...pickDistractors(target.upper, activeDay.order, activeDay.order === 1 ? 2 : 3)]);
      const dotsHtml = queue.map((_, i) => `<div class="p-dot ${i < round ? "done" : i === round ? "now" : ""}">${i < round ? "🍪" : i + 1}</div>`).join("");

      gameStageEl.innerHTML = `
        <div class="game-top-bar"><div class="progress-dots">${dotsHtml}</div><span class="mode-badge name-mode">🍪 点饼干或拖进小动物嘴里！</span></div>
        <div class="feed-stage">
          <div class="hungry-buddy-area">
            <div class="hungry-animal-box" id="hungry-animal-box"><div class="hungry-animal-emoji">${buddyEmoji}</div></div>
            <div class="hungry-speech" id="hungry-speech"><div class="hungry-speech-title">🔊 我肚子饿啦！请喂我吃：</div><div class="hungry-speech-want">${wantUpper ? `大写 ${target.upper}` : `小写 ${target.lower}`}</div></div>
          </div>
          <div class="cookie-plate" id="cookie-plate"></div>
        </div>
      `;

      const animalBox = document.getElementById("hungry-animal-box"), plate = document.getElementById("cookie-plate");
      const speakWant = (withZh = false) => {
        const steps = [];
        if (withZh && sound.shouldPlayZhGuide("feed")) steps.push({ path: "audio/zh_guides/feed.mp3", noSlow: true }, { delay: 160 });
        steps.push({ path: "audio/phrases/prompt_feed.mp3", noSlow: true }, { delay: 150 }, { path: wantUpper ? `audio/letters_big/${target.lower}.mp3` : `audio/letters_little/${target.lower}.mp3` });
        sound.playSequence(steps);
      };
      animalBox.onclick = () => speakWant(false);
      document.getElementById("hungry-speech").onclick = () => speakWant(false);

      function handleFeed(opt, btnEl) {
        if (locked) return;
        totalAttempts++;
        if (opt.upper === target.upper) {
          locked = true; correctCount++; recordAttempt(target.upper, true);
          if (btnEl) btnEl.classList.add("eaten");
          animalBox.classList.add("chomp");
          document.getElementById("hungry-speech").innerHTML = `<div class="hungry-speech-title">😋 真好吃！Yum Yum!</div><div class="hungry-speech-want" style="color:#1E8449">✓ ${target.upper}${target.lower} ${target.emoji}</div>`;
          sound.playPop(); setTimeout(() => sound.playSuccess(), 120); sound.speakPraise();
          setTimeout(() => { round++; if (round >= queue.length) completeCurrentGame(starsFromAccuracy(correctCount, totalAttempts), Math.round((correctCount / Math.max(1, totalAttempts)) * 100)); else drawRound(); }, 1250);
        } else {
          misses++; recordAttempt(target.upper, false);
          if (btnEl) { btnEl.classList.remove("wrong"); void btnEl.offsetWidth; btnEl.classList.add("wrong"); }
          sound.playBoing();
          sound.playSequence([{ path: "audio/phrases/try_again.mp3", noSlow: true }, { delay: 150 }, { path: wantUpper ? `audio/letters_big/${target.lower}.mp3` : `audio/letters_little/${target.lower}.mp3` }]);
          if (misses >= 2) { const rb = plate.querySelector(`[data-upper="${target.upper}"]`); if (rb) rb.classList.add("hint-glow"); }
        }
      }

      animalBox.ondragover = (e) => { e.preventDefault(); animalBox.classList.add("drag-over"); };
      animalBox.ondragleave = () => animalBox.classList.remove("drag-over");
      animalBox.ondrop = (e) => {
        e.preventDefault(); animalBox.classList.remove("drag-over");
        const u = e.dataTransfer.getData("text/plain");
        const opt = cookies.find((c) => c.upper === u);
        if (opt) handleFeed(opt, plate.querySelector(`[data-upper="${u}"]`));
      };

      cookies.forEach((opt) => {
        const btn = document.createElement("button");
        btn.className = "cookie-btn"; btn.draggable = true; btn.dataset.upper = opt.upper;
        btn.innerHTML = `<span class="cookie-letter">${wantUpper ? opt.upper : opt.lower}</span>`;
        btn.ondragstart = (e) => e.dataTransfer.setData("text/plain", opt.upper);
        btn.onclick = () => handleFeed(opt, btn);
        plate.appendChild(btn);
      });
      speakWant(round === 0);
    }
    drawRound();
  }

  function renderReadAloudGame() {
    const queue = getDayLetters(activeDay);
    let round = 0, mediaRecorder = null, micStream = null, recordedUrl = null, stopRecTimer = null;

    function releaseMic() {
      if (stopRecTimer) { clearTimeout(stopRecTimer); stopRecTimer = null; }
      if (mediaRecorder && mediaRecorder.state === "recording") { try { mediaRecorder.stop(); } catch (e) {} }
      if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    }
    cleanupGame = () => { releaseMic(); if (recordedUrl) { URL.revokeObjectURL(recordedUrl); recordedUrl = null; } };

    function drawRound() {
      releaseMic(); if (recordedUrl) { URL.revokeObjectURL(recordedUrl); recordedUrl = null; }
      const item = queue[round], col = item.isVowel ? "#E74C3C" : "#2980B9";
      const dotsHtml = queue.map((_, i) => `<div class="p-dot ${i < round ? "done" : i === round ? "now" : ""}">${i < round ? "🎤" : i + 1}</div>`).join("");

      gameStageEl.innerHTML = `
        <div class="game-top-bar"><div class="progress-dots">${dotsHtml}</div><button id="btn-read-slow" class="pill-btn btn-green">🐢 慢速示范</button></div>
        <div class="read-stage">
          <div class="read-card" id="read-card">
            <div class="read-letters" style="color:${col}">${item.upper} ${item.lower}</div>
            <div class="read-word-group"><div class="read-emoji">${item.emoji}</div><div class="read-word">${item.word}</div></div>
          </div>
          <div class="record-panel">
            <div class="record-status" id="record-status">① 先听老师读 → ② 点大麦克风录下你的声音（3秒）→ ③ 自动回放对比！</div>
            <div class="read-actions" style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;">
              <button id="btn-read-demo" class="big-cta-btn btn-blue">🔊 听老师读</button>
              <button id="btn-rec-toggle" class="big-cta-btn mic-btn">🎤 开始录音（3秒）</button>
              <button id="btn-play-mine" class="big-cta-btn btn-purple hidden">▶️ 再听我的声音</button>
              <button id="btn-next-read" class="big-cta-btn btn-green hidden">✨ 读得真棒！下一个</button>
            </div>
            <div class="privacy-note">🔒 隐私保护：录音仅保存在本机临时内存中用于回放对比，绝不上传网络</div>
          </div>
        </div>
      `;

      const statusEl = document.getElementById("record-status"), recBtn = document.getElementById("btn-rec-toggle");
      const playMineBtn = document.getElementById("btn-play-mine"), nextBtn = document.getElementById("btn-next-read");
      const playDemo = () => sound.playSequence([{ path: `audio/letters/${item.lower}.mp3`, noSlow: true }, { delay: 160 }, { path: `audio/letters_phonics/${item.lower}.mp3` }]);
      document.getElementById("read-card").onclick = playDemo;
      document.getElementById("btn-read-demo").onclick = playDemo;
      document.getElementById("btn-read-slow").onclick = () => sound.speakLetterSlow(item);
      playMineBtn.onclick = () => { if (!recordedUrl) return; sound.stopVoice(); new Audio(recordedUrl).play().catch(() => {}); };
      nextBtn.onclick = () => { sound.playSuccess(); round++; if (round >= queue.length) completeCurrentGame(3, 100); else drawRound(); };

      recBtn.onclick = async () => {
        if (mediaRecorder && mediaRecorder.state === "recording") { releaseMic(); return; }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
          statusEl.textContent = "当前设备未开启麦克风，跟着老师大声读三遍，就可以点下面进入下一个啦！";
          nextBtn.classList.remove("hidden"); return;
        }
        try {
          sound.stopVoice();
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const chunks = [];
          mediaRecorder = new MediaRecorder(micStream);
          mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          mediaRecorder.onstop = () => {
            recBtn.classList.remove("recording"); recBtn.textContent = "🎤 重新录音";
            if (!chunks.length) return;
            const mimeType = mediaRecorder.mimeType || (chunks[0] && chunks[0].type) || "";
            const blob = mimeType ? new Blob(chunks, { type: mimeType }) : new Blob(chunks);
            if (recordedUrl) URL.revokeObjectURL(recordedUrl);
            recordedUrl = URL.createObjectURL(blob);
            state.recordCount++; saveState();
            playMineBtn.classList.remove("hidden"); nextBtn.classList.remove("hidden");
            statusEl.textContent = "🎧 正在回放你的声音 → 随后再听一遍老师对比！";
            const myAudio = new Audio(recordedUrl);
            myAudio.onended = () => {
              sound.playSequence([{ delay: 250 }, { path: `audio/letters_phonics/${item.lower}.mp3` }, { delay: 200 }, { path: "audio/phrases/read_great.mp3", noSlow: true }]);
              statusEl.textContent = "🌟 听完对比啦！觉得满意就点「下一个」，或者再录一次！";
            };
            myAudio.play().catch(() => {});
          };
          mediaRecorder.start();
          recBtn.classList.add("recording"); recBtn.textContent = "🎙️ 录音中...大声读出来！";
          statusEl.textContent = `大声读："${item.upper}! ${item.word}!"（3秒后自动停止并回放）`;
          stopRecTimer = setTimeout(() => releaseMic(), 3000);
        } catch (err) {
          statusEl.textContent = "未获得麦克风权限也没关系！大声跟读后点「下一个」继续探险吧！";
          nextBtn.classList.remove("hidden");
        }
      };

      const introSteps = [];
      if (round === 0 && sound.shouldPlayZhGuide("read")) introSteps.push({ path: "audio/zh_guides/read.mp3", noSlow: true }, { delay: 160 });
      introSteps.push({ path: `audio/letters/${item.lower}.mp3`, noSlow: true }, { delay: 160 }, { path: `audio/letters_phonics/${item.lower}.mp3` });
      sound.playSequence(introSteps);
    }
    drawRound();
  }

  syncTopBar();
  showMapView();
  startEyeCareTimer();
})();
