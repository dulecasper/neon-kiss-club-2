// === NEON KISS: VOCNA RULETKA (DEO 1) ===
(function () {
  const FRUITS = new Array(
    { id: 0, name: "Tresnje", emoji: "🍒", mult: 5 },
    { id: 1, name: "Grozdje", emoji: "🍇", mult: 5 },
    { id: 2, name: "Limun", emoji: "🍋", mult: 5 },
    { id: 3, name: "Sljiva", emoji: "🍑", mult: 5 },
    { id: 4, name: "Lubenica", emoji: "🍉", mult: 10 },
    { id: 5, name: "Kivi", emoji: "🥝", mult: 13 },
    { id: 6, name: "Jabuka", emoji: "🍎", mult: 25 },
    { id: 7, name: "Banana", emoji: "🍌", mult: 45 }
  );

  const RING_ORDER = new Array(0, 1, 2, 3, 4, 5, 6, 7);

  let selectedChip = 100;
  let bets = {};
  let history = new Array("🍑", "🍋", "🍋", "🍋", "🍑", "🍇", "🥝", "🍉");
  let roundNum = 1001;
  let todayWin = 0;
  let timeLeft = 30;
  let isSpinning = false;
  let timerInterval = null;
    let isSoundOn = true;
  let audioCtx = null;

  function unlockFrAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx && AudioContextClass) audioCtx = new AudioContextClass();
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  } catch (e) {}
}
document.addEventListener("pointerdown", unlockFrAudio, { once: true });

function playFrSound(type) {
  if (!isSoundOn) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx && AudioContextClass) audioCtx = new AudioContextClass();
    if (!audioCtx) return;

    if (audioCtx.state === "suspended") {
      audioCtx.resume().then(function () {
        playFrSound(type);
      });
      return;
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "chip") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(950, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.06);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === "tick") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.04);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.045);
    } else if (type === "win") {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (freq, idx) {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "triangle";
        o.connect(g);
        g.connect(audioCtx.destination);
        o.frequency.setValueAtTime(freq, now + idx * 0.09);
        g.gain.setValueAtTime(0.25, now + idx * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.25);
        o.start(now + idx * 0.09);
        o.stop(now + idx * 0.09 + 0.25);
      });
    } else if (type === "lose") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(130, now + 0.22);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  } catch (e) {
    console.error("Greska sa zvukom:", e);
  }
}



  let activeRingPos = 0;

  function isBossPlayer() {
    if (typeof currentUser === "undefined" || !currentUser) return false;
    const n = String(currentUser.name || "").trim().toLowerCase();
    return Boolean(currentUser.isBoss || currentUser.role === "boss" || n === "boss" || n === "duki");
  }

  function getCoins() {
    if (isBossPlayer()) return 999999999;
    if (typeof currentUser !== "undefined" && currentUser && typeof currentUser.coins === "number") {
      return currentUser.coins;
    }
    const el = document.getElementById("userCoins");
    return el ? Number(String(el.textContent).replace(/\D/g, "")) || 0 : 0;
  }

  function setCoins(newVal) {
    if (isBossPlayer()) return;
    const safeVal = Math.max(0, Math.floor(newVal));
    if (typeof currentUser !== "undefined" && currentUser) {
      currentUser.coins = safeVal;
    }
    const el = document.getElementById("userCoins");
    if (el) el.textContent = safeVal.toLocaleString("sr-RS");

    const modalCoins = document.getElementById("frUserCoinsDisplay");
    if (modalCoins) modalCoins.textContent = safeVal.toLocaleString("sr-RS");

    if (typeof saveUserToDb === "function") {
      try { saveUserToDb(); } catch (e) {}
    } else if (typeof DB_URL !== "undefined" && DB_URL && typeof currentUser !== "undefined" && currentUser && currentUser.name) {
      const key = String(currentUser.name).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
      fetch(DB_URL + "/members/" + key + "/coins.json", {
        method: "PUT",
        body: JSON.stringify(safeVal)
      }).catch(function () {});
    }
  }

  function injectRouletteButton() {
    const controls = document.querySelector(".top-controls");
    if (!controls || document.getElementById("btnFruitRoulette")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btnFruitRoulette";
    btn.className = "btn-neon-pink";
    btn.style.cssText = "display:inline-flex;align-items:center;gap:5px;background:linear-gradient(45deg,#ff007f,#ff9100);border:1px solid #ffd700;color:#fff;font-weight:bold;box-shadow:0 0 12px rgba(255,145,0,0.5);";
    btn.textContent = "🎰 Vockice";
    btn.onclick = openRouletteModal;

    
    
      
    
      controls.appendChild(btn);
    
  }

  function buildRouletteModal() {
    if (document.getElementById("fruitRouletteModal")) return;

    const style = document.createElement("style");
    style.textContent =
      "@keyframes frLedBlink { 0%,100% { box-shadow: 0 0 18px #ff00ff, inset 0 0 14px #00f0ff; border-color: #ff66ff; } 50% { box-shadow: 0 0 26px #ffd700, inset 0 0 18px #ff007f; border-color: #ffd700; } }" +
      ".fr-cell { background: linear-gradient(180deg, #4b1d7a 0%, #2c0f4d 100%); border: 2px solid rgba(255,255,255,0.18); border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 6px; cursor: pointer; position: relative; transition: transform 0.12s, box-shadow 0.12s; user-select: none; }" +
      ".fr-cell:active { transform: scale(0.95); }" +
      ".fr-cell.fr-lit { border-color: #ffd700 !important; background: linear-gradient(180deg, #ff9100 0%, #ff007f 100%) !important; box-shadow: 0 0 22px #ffd700, inset 0 0 12px #fff !important; transform: scale(1.05); z-index: 3; }" +
      ".fr-cell.fr-winner { animation: frLedBlink 0.4s infinite; border: 3px solid #00ff88 !important; }" +
      ".fr-chip-btn { flex: 1; padding: 8px 4px; border-radius: 12px; border: 2px solid rgba(0,240,255,0.4); background: linear-gradient(180deg, #2d387a 0%, #191f4d 100%); color: #fff; font-weight: bold; font-size: 12px; cursor: pointer; text-align: center; transition: all 0.15s; }" +
      ".fr-chip-btn.active { border-color: #ffd700; background: linear-gradient(180deg, #a83279 0%, #d38312 100%); box-shadow: 0 0 14px rgba(255,215,0,0.7); transform: translateY(-2px); }";
    document.head.appendChild(style);

    const overlay = document.createElement("div");
    overlay.id = "fruitRouletteModal";
    overlay.style.cssText = "display:none;position:fixed;inset:0;z-index:99998;background:rgba(6,3,15,0.92);backdrop-filter:blur(6px);align-items:center;justify-content:center;padding:10px;overflow-y:auto;font-family:sans-serif;";

    const box = document.createElement("div");
    box.style.cssText = "max-width:410px;width:100%;background:linear-gradient(180deg,#1e1136 0%,#120924 100%);border:2px solid #9d4edd;border-radius:22px;padding:14px;color:#fff;box-shadow:0 0 40px rgba(157,78,221,0.5);position:relative;";

    const topBar = document.createElement("div");
    topBar.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;";

    const coinPill = document.createElement("div");
    coinPill.style.cssText = "background:rgba(0,0,0,0.5);border:1px solid #ffd700;border-radius:20px;padding:5px 12px;font-weight:bold;color:#ffd700;font-size:14px;";
    const coinText = document.createElement("span");
    coinText.id = "frUserCoinsDisplay";
    coinText.textContent = "0";
    coinPill.appendChild(document.createTextNode("🪙 "));
    coinPill.appendChild(coinText);

    const titleSpan = document.createElement("div");
    titleSpan.style.cssText = "font-weight:bold;font-size:17px;color:#fff;text-shadow:0 0 8px #ff007f;";
    titleSpan.textContent = "🏆 Vocna ruletka";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.cssText = "width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.1);color:#fff;font-weight:bold;cursor:pointer;font-size:15px;";
    closeBtn.onclick = closeRouletteModal;

    topBar.appendChild(coinPill);
    topBar.appendChild(titleSpan);
    topBar.appendChild(closeBtn);

    const statsRow = document.createElement("div");
    statsRow.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;text-align:center;";

    const stat1 = document.createElement("div");
    stat1.style.cssText = "background:rgba(255,255,255,0.06);border-radius:10px;padding:6px;";
    stat1.innerHTML = '<div style="font-size:11px;color:#bbb;">Runda br.</div><div id="frRoundNum" style="font-weight:bold;font-size:14px;">1001</div>';

    const stat2 = document.createElement("div");
    stat2.style.cssText = "background:rgba(255,255,255,0.06);border-radius:10px;padding:6px;";
    stat2.innerHTML = '<div style="font-size:11px;color:#bbb;">Dobitak za danas</div><div style="font-weight:bold;font-size:14px;color:#ffd700;">🪙 <span id="frTodayWin">0</span></div>';

    statsRow.appendChild(stat1);
    statsRow.appendChild(stat2);

    const jpBanner = document.createElement("div");
    jpBanner.style.cssText = "background:linear-gradient(90deg,#1b6ca8,#ffd700,#d90429);border-radius:12px;padding:6px 10px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;border:1.5px solid #ffd700;box-shadow:0 0 15px rgba(255,215,0,0.4);";
    jpBanner.innerHTML =
      '<div style="font-size:11px;font-weight:bold;text-align:left;"><span style="color:#80ffdb;">MINOR</span><br>🪙 1 252 809</div>' +
      '<div style="font-weight:900;font-size:18px;color:#fff;text-shadow:0 2px 6px #000;letter-spacing:1px;">JACKPOT</div>' +
      '<div style="font-size:11px;font-weight:bold;text-align:right;"><span style="color:#ffccd5;">GRAND</span><br>🪙 18 807 685</div>';

    const boardFrame = document.createElement("div");
    boardFrame.style.cssText = "background:linear-gradient(180deg,#5a189a,#240046);border:3px solid #e0aaff;border-radius:20px;padding:10px;animation:frLedBlink 2s infinite;margin-bottom:10px;";

    const grid = document.createElement("div");
    grid.id = "frBoardGrid";
    grid.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:8px;";

    const layoutMap = new Array(0, 1, 2, 7, "CENTER", 3, 6, 5, 4);
    layoutMap.forEach(function (item) {
      if (item === "CENTER") {
        const centerBox = document.createElement("div");
        centerBox.style.cssText = "background:#140826;border:2px solid #ffd700;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px;box-shadow:inset 0 0 15px rgba(255,215,0,0.3);";
        centerBox.innerHTML =
          '<div id="frStatusLabel" style="font-size:11px;color:#ffd700;margin-bottom:2px;">Birajte:</div>' +
          '<div id="frTimerDisplay" style="font-size:30px;font-weight:900;color:#ffbe0b;text-shadow:0 0 12px #ff9100;font-family:monospace;">15</div>';
        grid.appendChild(centerBox);
      } else {
        const f = FRUITS[item];
        const cell = document.createElement("div");
        cell.className = "fr-cell";
        cell.id = "frCell_" + f.id;

        const badge = document.createElement("div");
        badge.id = "frBetBadge_" + f.id;
                badge.style.cssText = "display:none;position:absolute;top:4px;right:4px;background:#ffd700;color:#000;font-size:10px;font-weight:900;padding:1px 5px;border-radius:8px;box-shadow:0 0 6px #000;";
        badge.textContent = "0";

        const emDiv = document.createElement("div");
        emDiv.style.cssText = "font-size:34px;line-height:1.1;filter:drop-shadow(0 4px 6px rgba(0,0,0,0.5));";
        emDiv.textContent = f.emoji;

        const multDiv = document.createElement("div");
        multDiv.style.cssText = "font-size:12px;font-weight:bold;color:#e0aaff;margin-top:3px;";
        multDiv.textContent = "x" + f.mult;

        cell.appendChild(badge);
        cell.appendChild(emDiv);
        cell.appendChild(multDiv);
        cell.onclick = function () { placeBetOnFruit(f.id); };
        grid.appendChild(cell);
      }
    });

    boardFrame.appendChild(grid);

    // === VOCNA RULETKA (DEO 2A) ===
    const hintBar = document.createElement("div");
    hintBar.id = "frMessageBar";
    hintBar.style.cssText = "background:rgba(0,0,0,0.45);border-radius:12px;padding:6px;text-align:center;font-size:12px;color:#ffd700;margin-bottom:8px;font-weight:bold;";
    hintBar.textContent = "Izaberite broj novcica > Izaberite voce";

    const histBar = document.createElement("div");
    histBar.style.cssText = "display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.06);border-radius:12px;padding:6px 10px;margin-bottom:10px;";

    const clockIcon = document.createElement("span");
    clockIcon.style.fontSize = "14px";
    clockIcon.textContent = "🕒";

    const histRow = document.createElement("div");
    histRow.id = "frHistoryRow";
    histRow.style.cssText = "display:flex;gap:6px;font-size:18px;";

    histBar.appendChild(clockIcon);
    histBar.appendChild(histRow);

    const chipsRow = document.createElement("div");
    chipsRow.style.cssText = "display:flex;gap:6px;margin-bottom:10px;";

    const chipValues = new Array(10, 100, 1000, 10000);
    chipValues.forEach(function (val) {
      const cBtn = document.createElement("button");
      cBtn.type = "button";
      cBtn.className = "fr-chip-btn" + (val === selectedChip ? " active" : "");
      cBtn.style.lineHeight = "1.25";
      cBtn.textContent = "🪙 " + val.toLocaleString("sr-RS") + " Postavi";
      cBtn.onclick = function () {
        selectedChip = val;
        chipsRow.querySelectorAll(".fr-chip-btn").forEach(function (b) { b.classList.remove("active"); });
        cBtn.classList.add("active");
      };
      chipsRow.appendChild(cBtn);
    });

    const actionsRow = document.createElement("div");
    actionsRow.style.cssText = "display:flex;gap:8px;";

    const clearBetsBtn = document.createElement("button");
    clearBetsBtn.type = "button";
    clearBetsBtn.textContent = "Obrisi uloge";
    clearBetsBtn.style.cssText = "flex:1;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.08);color:#fff;font-weight:bold;cursor:pointer;";
    clearBetsBtn.onclick = refundAllBets;

    const spinNowBtn = document.createElement("button");
    spinNowBtn.type = "button";
    spinNowBtn.id = "frSpinNowBtn";
    spinNowBtn.textContent = "🎰 ZAVRTI ODMAH";
    spinNowBtn.style.cssText = "flex:1.5;padding:10px;border-radius:12px;border:none;background:linear-gradient(45deg,#00c853,#00e676);color:#000;font-weight:900;cursor:pointer;box-shadow:0 0 14px rgba(0,230,118,0.5);";
    spinNowBtn.onclick = function () {
      if (!isSpinning) startRouletteSpin();
    };

    actionsRow.appendChild(clearBetsBtn);
    actionsRow.appendChild(spinNowBtn);

    box.appendChild(topBar);
    box.appendChild(statsRow);
    box.appendChild(jpBanner);
    box.appendChild(boardFrame);
    box.appendChild(hintBar);
    box.appendChild(histBar);
    box.appendChild(chipsRow);
    box.appendChild(actionsRow);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    renderHistory();
  }
  // === VOCNA RULETKA (DEO 2B) ===
  function renderHistory() {
    const row = document.getElementById("frHistoryRow");
    if (!row) return;
    row.textContent = "";
    history.slice(0, 8).forEach(function (em) {
      const s = document.createElement("span");
      s.style.cssText = "background:rgba(0,0,0,0.4);border-radius:50%;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;";
      s.textContent = em;
      row.appendChild(s);
    });
  }

  function placeBetOnFruit(fruitId) {
    if (isSpinning) return;
    const currentCoins = getCoins();
    if (!isBossPlayer() && currentCoins < selectedChip) {
      setMessage("❌ Nemate dovoljno novcica za ovaj ulog!");
      return;
    }

    setCoins(currentCoins - selectedChip);
    bets[fruitId] = (bets[fruitId] || 0) + selectedChip;
playFrSound("chip");
    const badge = document.getElementById("frBetBadge_" + fruitId);
    if (badge) {
      badge.style.display = "block";
      badge.textContent = bets[fruitId].toLocaleString("sr-RS");
    }
    setMessage("✅ Ulozeno " + selectedChip + " na " + FRUITS[fruitId].name + " (x" + FRUITS[fruitId].mult + ")");
  }

  function refundAllBets() {
    if (isSpinning) return;
    let totalRefund = 0;
    Object.values(bets).forEach(function (v) { totalRefund += v; });
    if (totalRefund > 0) {
      setCoins(getCoins() + totalRefund);
    }
    bets = {};
    FRUITS.forEach(function (f) {
      const badge = document.getElementById("frBetBadge_" + f.id);
      if (badge) badge.style.display = "none";
    });
    setMessage("Ulozi su vraceni u novcanik.");
  }

  function setMessage(txt) {
    const bar = document.getElementById("frMessageBar");
    if (bar) bar.textContent = txt;
  }

  function startRoundTimer() {
    clearInterval(timerInterval);
    timeLeft = 30;
    updateTimerUi();

    timerInterval = setInterval(function () {
      const modal = document.getElementById("fruitRouletteModal");
      if (!modal || modal.style.display === "none") return;
      if (isSpinning) return;

      timeLeft--;
      updateTimerUi();

      if (timeLeft <= 0) {
        startRouletteSpin();
      }
    }, 1000);
  }

  function updateTimerUi() {
    const tEl = document.getElementById("frTimerDisplay");
    const sEl = document.getElementById("frStatusLabel");
    if (tEl) tEl.textContent = isSpinning ? "🎰" : String(timeLeft);
    if (sEl) sEl.textContent = isSpinning ? "Vrti se..." : "Birajte:";
  }

  function startRouletteSpin() {
    if (isSpinning) return;
    isSpinning = true;
    updateTimerUi();
    setMessage("🍀 Srecno! Svetlo se okrece...");

    FRUITS.forEach(function (f) {
      const c = document.getElementById("frCell_" + f.id);
      if (c) c.classList.remove("fr-winner", "fr-lit");
    });

        let pool = [];
    FRUITS.forEach(function (f) {
      let weight = f.mult === 5 ? 20 : (f.mult === 10 ? 9 : (f.mult === 13 ? 8 : (f.mult === 25 ? 2 : 1)));
      if ((bets[f.id] || 0) > 0) weight = Math.max(1, Math.floor(weight * 0.45));
      for (let i = 0; i < weight; i++) pool.push(f.id);
    });
    const winnerId = pool[Math.floor(Math.random() * pool.length)];


    

    const totalSteps = 24 + ((winnerId - activeRingPos + 8) % 8);
    let step = 0;

    function tickStep() {
      const prevCell = document.getElementById("frCell_" + RING_ORDER[activeRingPos]);
      if (prevCell) prevCell.classList.remove("fr-lit");

      activeRingPos = (activeRingPos + 1) % 8;
      const currCell = document.getElementById("frCell_" + RING_ORDER[activeRingPos]);
      if (currCell) currCell.classList.add("fr-lit");
     playFrSound("tick"); 

      step++;
      if (step < totalSteps) {
        const delay = step < totalSteps - 8 ? 65 : 110 + (step - (totalSteps - 8)) * 35;
        setTimeout(tickStep, delay);
      } else {
        finishSpin(winnerId);
      }
    }

    tickStep();
  }

  function finishSpin(winnerId) {
    const winFruit = FRUITS[winnerId];
    const winCell = document.getElementById("frCell_" + winnerId);
    if (winCell) winCell.classList.add("fr-winner");

    const betOnWinner = bets[winnerId] || 0;
    const payout = betOnWinner * winFruit.mult;

    if (payout > 0) {
      setCoins(getCoins() + payout);
      todayWin += payout;
      const twEl = document.getElementById("frTodayWin");
      if (twEl) twEl.textContent = todayWin.toLocaleString("sr-RS");
      setMessage("🎉 POBEDA! " + winFruit.emoji + " " + winFruit.name + " (x" + winFruit.mult + ") -> Osvojili ste +" + payout.toLocaleString("sr-RS") + " 🪙!");
      playFrSound("win");

    } else {
      setMessage("Palo je: " + winFruit.emoji + " " + winFruit.name + " (x" + winFruit.mult + "). Pokusajte ponovo!");
      playFrSound("lose");

    }

    history.unshift(winFruit.emoji);
    renderHistory();

    roundNum++;
    const rEl = document.getElementById("frRoundNum");
    if (rEl) rEl.textContent = String(roundNum);

    setTimeout(function () {
      bets = {};
      FRUITS.forEach(function (f) {
        const badge = document.getElementById("frBetBadge_" + f.id);
        if (badge) badge.style.display = "none";
        const c = document.getElementById("frCell_" + f.id);
        if (c) c.classList.remove("fr-winner", "fr-lit");
      });
      isSpinning = false;
      timeLeft = 30;
      updateTimerUi();
    }, 3000);
  }

  function openRouletteModal() {
    buildRouletteModal();
    const modal = document.getElementById("fruitRouletteModal");
    if (modal) {
      modal.style.display = "flex";
      const coinDisplay = document.getElementById("frUserCoinsDisplay");
      if (coinDisplay) {
        coinDisplay.textContent = isBossPlayer() ? "∞ (BOSS)" : getCoins().toLocaleString("sr-RS");
      }
      startRoundTimer();
    }
  }

  function closeRouletteModal() {
    const modal = document.getElementById("fruitRouletteModal");
    if (modal) modal.style.display = "none";
    clearInterval(timerInterval);
  }

  function initFruitRoulette() {
    injectRouletteButton();
    setTimeout(injectRouletteButton, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFruitRoulette);
  } else {
    initFruitRoulette();
    }
  window.openRouletteModal = openRouletteModal;

})();


  
