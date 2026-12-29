// === PRAVA KAZINO 5x3 SLOT MAŠINA - DEO 1 ===
(function() {
  const SYMBOLS = [
    { id: "cherry",  icon: "🍒", mult3: 1.5, mult4: 4,  mult5: 10,  w: 28 },
    { id: "lemon",   icon: "🍋", mult3: 2,   mult4: 5,  mult5: 12,  w: 24 },
    { id: "grape",   icon: "🍇", mult3: 2.5, mult4: 6,  mult5: 15,  w: 20 },
    { id: "bell",    icon: "🔔", mult3: 4,   mult4: 10, mult5: 25,  w: 14 },
    { id: "diamond", icon: "💎", mult3: 6,   mult4: 15, mult5: 40,  w: 8 },
    { id: "seven",   icon: "7️⃣", mult3: 10,  mult4: 30, mult5: 100, w: 4 },
    { id: "wild",    icon: "🃏", mult3: 12,  mult4: 40, mult5: 150, w: 4, isWild: true },
    { id: "scatter", icon: "👑", isScatter: true, w: 4 }
  ];

  const PAYLINES = [
    "1-1-1-1-1",
    "0-0-0-0-0",
    "2-2-2-2-2",
    "0-1-2-1-0",
    "2-1-0-1-2"
  ];

  let currentBet = 20;
  let freeSpins = 0;
  let isSpinning = false;
  let gridData = Array.from({ length: 5 }, function() {
    return Array.from({ length: 3 }, function() { return SYMBOLS[0]; });
  });

  function getCoins() {
    if (typeof currentUser !== "undefined" && currentUser) {
      if (currentUser.isBoss) return 999999;
      return Number(currentUser.coins) || 0;
    }
    return 0;
  }

  function setCoins(newVal) {
    const isBoss = (typeof currentUser !== "undefined" && currentUser && currentUser.isBoss);
    if (typeof currentUser !== "undefined" && currentUser && !isBoss) {
      currentUser.coins = newVal;
    }
    const rEl = document.getElementById("roomMyCoins");
    const lEl = document.getElementById("lobbyCoins");
    const sEl = document.getElementById("cSlotCoins");
    if (rEl && !isBoss) rEl.textContent = newVal;
    if (lEl && !isBoss) lEl.textContent = newVal;
    if (sEl) sEl.textContent = isBoss ? "∞" : newVal;
  }

   function randomSymbol() {
    // Što je veći ulog (10 -> 20 -> 50 -> 100), raste šansa za WILD (🃏) i Krunu (👑)
    const wildWeight = currentBet >= 100 ? 12 : (currentBet >= 50 ? 8 : (currentBet >= 20 ? 5 : 3));
    const scatterWeight = currentBet >= 100 ? 6 : (currentBet >= 50 ? 5 : 4);

    let total = 0;
    const dynamicWeights = SYMBOLS.map(function(s) {
      const w = s.isWild ? wildWeight : (s.isScatter ? scatterWeight : s.w);
      total += w;
      return w;
    });

    let r = Math.random() * total;
    for (let i = 0; i < SYMBOLS.length; i++) {
      if (r < dynamicWeights[i]) return SYMBOLS[i];
      r -= dynamicWeights[i];
    }
    return SYMBOLS[0];
  }
 
  function buildCasinoModal() {
    if (document.getElementById("modalCasinoSlot")) return;

    const modal = document.createElement("div");
    modal.id = "modalCasinoSlot";
    modal.style.cssText = "display:none;position:fixed;inset:0;z-index:95000;background:rgba(5,2,14,0.94);align-items:center;justify-content:center;padding:12px;box-sizing:border-box;";

    modal.innerHTML =
      '<div style="width:100%;max-width:460px;background:linear-gradient(180deg,#1f0936 0%,#0f041c 100%);border:3px solid #ffd700;border-radius:20px;padding:14px;box-shadow:0 0 35px rgba(255,215,0,0.45);color:#fff;font-family:sans-serif;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
          '<div style="font-weight:900;font-size:17px;color:#ffd700;">🎰 ROYAL CASINO 5x3</div>' +
          '<button type="button" id="btnCloseCasinoSlot" style="background:#e91e63;color:#fff;border:none;border-radius:50%;width:32px;height:32px;font-size:16px;font-weight:900;cursor:pointer;">✕</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,215,0,0.35);border-radius:12px;padding:8px;margin-bottom:10px;text-align:center;">' +
          '<div><div style="font-size:10px;color:#bbb;">KREDIT</div><div id="cSlotCoins" style="font-size:15px;font-weight:900;color:#00e676;">0</div></div>' +
          '<div><div style="font-size:10px;color:#bbb;">ULOG (5 LINIJA)</div><div id="cSlotBetDisplay" style="font-size:15px;font-weight:900;color:#ffd700;">20</div></div>' +
          '<div><div style="font-size:10px;color:#bbb;">FREE SPINS</div><div id="cSlotFreeSpins" style="font-size:15px;font-weight:900;color:#ff4081;">0</div></div>' +
        '</div>' +
        '<div id="cSlotReels" style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;background:#07020e;border:2px solid #ff2e74;border-radius:14px;padding:8px;margin-bottom:10px;"></div>' +
        '<div id="cSlotStatus" style="min-height:24px;text-align:center;font-size:13px;font-weight:800;color:#ffd700;margin-bottom:10px;">🃏 Wild menja sve • 👑 3x Kruna = 5 Free Spins (2x)!</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px;">' +
          '<button type="button" class="cslot-bet-btn" data-bet="10" style="padding:8px 0;border-radius:10px;border:1px solid #ffd700;background:#241042;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">Ulog 10</button>' +
          '<button type="button" class="cslot-bet-btn" data-bet="20" style="padding:8px 0;border-radius:10px;border:2px solid #00e676;background:#1b4d3e;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">Ulog 20</button>' +
          '<button type="button" class="cslot-bet-btn" data-bet="50" style="padding:8px 0;border-radius:10px;border:1px solid #ffd700;background:#241042;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">Ulog 50</button>' +
          '<button type="button" class="cslot-bet-btn" data-bet="100" style="padding:8px 0;border-radius:10px;border:1px solid #ffd700;background:#241042;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">Ulog 100</button>' +
        '</div>' +
        '<button type="button" id="btnCasinoSpin" style="width:100%;padding:14px;border-radius:14px;border:none;background:linear-gradient(90deg,#ff1744,#ff9100,#ffd600);color:#14051e;font-size:18px;font-weight:900;cursor:pointer;">🎰 ZAVRTI (SPIN)</button>' +
      '</div>';

    document.body.appendChild(modal);

    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) {
        gridData[c][r] = randomSymbol();
      }
    }
    renderGrid(new Set());

    document.getElementById("btnCloseCasinoSlot").onclick = function() {
      if (!isSpinning) modal.style.display = "none";
    };

    modal.querySelectorAll(".cslot-bet-btn").forEach(function(btn) {
      btn.onclick = function() {
        if (isSpinning || freeSpins > 0) return;
        currentBet = Number(btn.getAttribute("data-bet"));
        document.getElementById("cSlotBetDisplay").textContent = currentBet;
        modal.querySelectorAll(".cslot-bet-btn").forEach(function(b) {
          b.style.border = "1px solid #ffd700";
          b.style.background = "#241042";
        });
        btn.style.border = "2px solid #00e676";
        btn.style.background = "#1b4d3e";
      };
    });

    document.getElementById("btnCasinoSpin").onclick = spinReels;
  }

  function renderGrid(winSet) {
    const reelsEl = document.getElementById("cSlotReels");
    if (!reelsEl) return;
    let html = "";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const sym = gridData[c][r];
        const isWin = winSet.has(c + "_" + r);
        const bg = isWin ? "linear-gradient(180deg,#ffeb3b 0%,#ff9800 100%)" : "linear-gradient(180deg,#1e1035 0%,#120822 100%)";
        const border = isWin ? "2px solid #ffffff" : "1px solid rgba(255,255,255,0.12)";
        const scale = isWin ? "transform:scale(1.06);box-shadow:0 0 14px #ffd700;" : "";
        html += '<div style="height:56px;display:flex;align-items:center;justify-content:center;font-size:30px;border-radius:10px;background:' + bg + ';border:' + border + ';' + scale + '">' + sym.icon + '</div>';
      }
    }
    reelsEl.innerHTML = html;
  }
  async function spinReels() {
    if (isSpinning) return;
    const statusEl = document.getElementById("cSlotStatus");
    const isFree = freeSpins > 0;
    const coins = getCoins();

    if (!isFree && coins < currentBet) {
      statusEl.style.color = "#ff5252";
      statusEl.textContent = "❌ Nemaš dovoljno novčića za ovaj ulog!";
      return;
    }

    isSpinning = true;
    const spinBtn = document.getElementById("btnCasinoSpin");
    spinBtn.style.opacity = "0.6";

    if (isFree) {
      freeSpins--;
      document.getElementById("cSlotFreeSpins").textContent = freeSpins;
      statusEl.style.color = "#ff80ab";
      statusEl.textContent = "👑 FREE SPIN (2x dobitak)...";
    } else {
      setCoins(coins - currentBet);
      statusEl.style.color = "#ffd700";
      statusEl.textContent = "🎰 Bubnjevi se okreću...";
    }

    const finalGrid = Array.from({ length: 5 }, function() {
      return Array.from({ length: 3 }, function() { return randomSymbol(); });
    });

    for (let step = 0; step < 14; step++) {
      const lockedCols = Math.floor(step / 2.5);
      for (let c = 0; c < 5; c++) {
        for (let r = 0; r < 3; r++) {
          gridData[c][r] = c < lockedCols ? finalGrid[c][r] : randomSymbol();
        }
      }
      renderGrid(new Set());
      await new Promise(function(res) { setTimeout(res, 75); });
    }

    gridData = finalGrid;
    evaluateWin(isFree);

    isSpinning = false;
    spinBtn.style.opacity = "1";
    spinBtn.textContent = freeSpins > 0 ? ("👑 FREE SPIN (" + freeSpins + ")") : "🎰 ZAVRTI (SPIN)";
  }

  function evaluateWin(isFree) {
    const statusEl = document.getElementById("cSlotStatus");
    let totalWin = 0;
    const winSet = new Set();
    let scatterCount = 0;

    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) {
        if (gridData[c][r].isScatter) scatterCount++;
      }
    }
    if (scatterCount >= 3) {
      for (let c = 0; c < 5; c++) {
        for (let r = 0; r < 3; r++) {
          if (gridData[c][r].isScatter) winSet.add(c + "_" + r);
        }
      }
    }

    PAYLINES.forEach(function(lineStr) {
      const rows = lineStr.split("-").map(Number);
      let baseSym = null;
      let matchCount = 0;

      for (let c = 0; c < 5; c++) {
        const sym = gridData[c][rows[c]];
        if (sym.isScatter) break;
        if (!baseSym) {
          if (!sym.isWild) baseSym = sym;
          matchCount++;
        } else if (sym.id === baseSym.id || sym.isWild) {
          matchCount++;
        } else {
          break;
        }
      }

      if (matchCount >= 3) {
        const effectiveSym = baseSym || SYMBOLS[6];
        const mult = matchCount === 3 ? effectiveSym.mult3 : (matchCount === 4 ? effectiveSym.mult4 : effectiveSym.mult5);
        totalWin += Math.round((currentBet / 5) * mult);
        for (let c = 0; c < matchCount; c++) {
          winSet.add(c + "_" + rows[c]);
        }
      }
    });

    if (isFree && totalWin > 0) totalWin *= 2;
    if (scatterCount >= 3) {
      freeSpins += 5;
      document.getElementById("cSlotFreeSpins").textContent = freeSpins;
    }

    renderGrid(winSet);

    if (totalWin > 0) {
      setCoins(getCoins() + totalWin);
      statusEl.style.color = "#00e676";
      statusEl.textContent = (scatterCount >= 3 ? "👑 +5 FREE SPINS & " : "🎉 DOBITAK: +") + totalWin + " novčića!";
    } else if (scatterCount >= 3) {
      statusEl.style.color = "#ff80ab";
      statusEl.textContent = "👑 BONUS! Osvojio si 5 BESPLATNIH SPINOVA (2x)!";
    } else {
      statusEl.style.color = "#bbb";
      statusEl.textContent = "Pokušaj ponovo! 🃏 Wild menja sve simbole.";
    }
  }

  window.openCasinoSlot = function() {
    buildCasinoModal();
    const isBoss = (typeof currentUser !== "undefined" && currentUser && currentUser.isBoss);
    document.getElementById("cSlotCoins").textContent = isBoss ? "∞" : getCoins();
    document.getElementById("modalCasinoSlot").style.display = "flex";
  };

  setInterval(function() {
    const myAct = document.getElementById("myProfileMainActions");
    if (myAct && !document.getElementById("btnLobbyCasinoSlot")) {
      const btn = document.createElement("button");
      btn.id = "btnLobbyCasinoSlot";
      btn.type = "button";
      btn.onclick = window.openCasinoSlot;
      btn.style.cssText = "width:100%;margin-top:8px;padding:12px;font-size:15px;font-weight:900;border-radius:10px;border:2px solid #ffd700;background:linear-gradient(90deg,#1f0936,#4a148c);color:#ffd700;cursor:pointer;";
      btn.textContent = "🎰 Kazino Slot 5x3 (Free Spins)";
      myAct.appendChild(btn);
    }

    const roomEl = document.getElementById("screenRoom");
    if (roomEl && !document.getElementById("btnRoomCasinoSlot")) {
      const rBtn = document.createElement("button");
      rBtn.id = "btnRoomCasinoSlot";
      rBtn.type = "button";
      rBtn.onclick = window.openCasinoSlot;
      rBtn.style.cssText = "position:fixed;bottom:76px;right:12px;z-index:500;padding:9px 13px;border-radius:20px;border:2px solid #ffd700;background:linear-gradient(90deg,#240b36,#6a1b9a);color:#ffd700;font-weight:900;font-size:12px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.6);";
      rBtn.textContent = "🎰 Kazino 5x3";
      roomEl.appendChild(rBtn);
    }
  }, 1500);
    // === KAZINO ZVUČNI EFEKTI (BEZ SPOLJNIH FAJLOVA) ===
  function playCasinoTone(type) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      if (type === "spin") {
        // Brzi kazino "tik-tik-tik" zvuk okretanja bubnjeva
        for (let i = 0; i < 12; i++) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(320 + (i * 25), now + i * 0.08);
          gain.gain.setValueAtTime(0.12, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.06);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.06);
        }
      } else if (type === "win") {
        // Zlatne kazino fanfare za dobitak
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach(function(freq, idx) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.11);
          gain.gain.setValueAtTime(0.22, now + idx * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.11);
          osc.stop(now + idx * 0.11 + 0.35);
        });
      } else if (type === "bonus") {
        // Kraljevski fanfare zvuk za Free Spins bonus
        const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
        notes.forEach(function(freq, idx) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + idx * 0.09);
          gain.gain.setValueAtTime(0.24, now + idx * 0.09);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.09);
          osc.stop(now + idx * 0.09 + 0.4);
        });
      }
    } catch (e) {}
  }

  // Poveži zvuk sa dugmetom ZAVRTI i praćenjem poruke dobitka
  document.addEventListener("click", function(e) {
    if (e.target && e.target.id === "btnCasinoSpin") {
      playCasinoTone("spin");
      setTimeout(function() {
        const st = document.getElementById("cSlotStatus");
        if (!st) return;
        const txt = st.textContent || "";
        if (txt.includes("BONUS") || txt.includes("FREE SPINS")) {
          playCasinoTone("bonus");
        } else if (txt.includes("DOBITAK")) {
          playCasinoTone("win");
        }
      }, 1150);
    }
  });

})();
