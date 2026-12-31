(function() {
    const DB_BASE = 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';
  const BOARD_NUMBERS = new Array(20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5);

  

  let mode = null;
  let matchId = null;
  let myRole = null;
  let betAmount = 0;
  let syncTimer = null;
  let lobbyTimer = null;
  let botBusy = false;

  let state = {
    p1: { uid: '', name: 'Igrač 1', score: 301 },
    p2: { uid: '', name: 'Igrač 2', score: 301 },
    turn: 'p1',
    dartsLeft: 3,
    turnDarts: [],
    turnStartScore: 301,
    winner: null,
    status: 'playing'
  };

  let isAiming = false;
  let aimStart = { x: 0, y: 0 };
  let aimCurr = { x: 0, y: 0 };

  function el(tag, css, text) {
    const node = document.createElement(tag);
    if (css) node.style.cssText = css;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function getUser() {
    let u = (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) ? currentUser : null;
    if (!u) {
      try { u = JSON.parse(localStorage.getItem('nkc_saved_user') || 'null'); } catch (e) {}
    }
    const lCoins = document.getElementById('lobbyCoins');
    const lName = document.getElementById('lobbyName');
    const isBoss = (lCoins && lCoins.textContent.includes('∞')) || (lName && lName.textContent.toUpperCase().includes('BOSS')) || (u && u.isBoss);
    if (!u) u = { uid: 'guest_' + Date.now(), name: 'Gost', coins: 0 };
    if (isBoss) {
      u.isBoss = true;
      u.uid = 'boss_duki';
      u.name = u.name || 'CARSKI BOSS';
      u.coins = 999999;
    }
    return u;
  }

  function updateCoinsBalance(delta) {
    const u = getUser();
    if (u.isBoss) return true;
    const cur = Number(u.coins) || 0;
    if (delta < 0 && cur + delta < 0) return false;
    const next = Math.max(0, cur + delta);
    u.coins = next;
    if (typeof currentUser !== 'undefined' && currentUser) currentUser.coins = next;
    try {
      const saved = JSON.parse(localStorage.getItem('nkc_saved_user') || '{}');
      saved.coins = next;
      localStorage.setItem('nkc_saved_user', JSON.stringify(saved));
    } catch (e) {}
    const lc = document.getElementById('lobbyCoins');
    const rc = document.getElementById('roomMyCoins');
    const ac = document.getElementById('nkc-arena-coins');
    const dc = document.getElementById('nkc-darts-coins');
    if (lc) lc.textContent = next;
    if (rc) rc.textContent = next;
    if (ac) ac.textContent = '🪙 ' + next;
    if (dc) dc.textContent = '🪙 ' + next;
    if (u.uid) {
      fetch(DB_BASE + '/players/' + u.uid + '.json', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coins: next })
      }).catch(() => {});
    }
    return true;
  }

  function playHitSound(mult, isBull) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isBull ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isBull ? 880 : (mult === 3 ? 660 : (mult === 2 ? 520 : 320)), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  }
  function buildUI() {
    if (document.getElementById('nkc-darts-modal')) return;

    const modal = el('div', 'display:none;position:fixed;inset:0;z-index:95000;background:radial-gradient(circle at 50% 10%,#2e1065 0%,#0f0524 60%,#05010d 100%);color:#fff;flex-direction:column;font-family:sans-serif;overflow-y:auto;');
    modal.id = 'nkc-darts-modal';

    // Header
    const header = el('div', 'display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:rgba(12,4,28,0.92);border-bottom:1.5px solid #ec4899;');
    const hLeft = el('div', 'display:flex;align-items:center;gap:8px;');
    hLeft.appendChild(el('span', 'font-size:22px;', '🎯'));
    const hTitles = el('div');
    hTitles.appendChild(el('div', 'font-weight:900;font-size:16px;color:#fde047;', 'NEON PIKADO 301'));
    hTitles.appendChild(el('div', 'font-size:11px;color:#f472b6;font-weight:700;', 'Solo Bot & 1v1 Arena'));
    hLeft.appendChild(hTitles);

    const hRight = el('div', 'display:flex;align-items:center;gap:8px;');
    const coinsPill = el('div', 'padding:5px 10px;border-radius:12px;background:#1e1038;border:1.5px solid #fbbf24;color:#fde047;font-weight:900;font-size:13px;', '🪙 0');
    coinsPill.id = 'nkc-darts-coins';
    const closeBtn = el('button', 'width:34px;height:34px;border:none;border-radius:10px;background:#e11d48;color:#fff;font-weight:900;font-size:16px;cursor:pointer;', '✕');
    closeBtn.type = 'button';
    closeBtn.onclick = closeDartsModal;
    hRight.appendChild(coinsPill);
    hRight.appendChild(closeBtn);
    header.appendChild(hLeft);
    header.appendChild(hRight);
    modal.appendChild(header);

    // Lobi
    const lobby = el('div', 'padding:14px;max-width:520px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:14px;');
    lobby.id = 'nkc-darts-lobby';

    const botCard = el('div', 'background:linear-gradient(135deg,#3b0764,#6d28d9);border:2px solid #e879f9;border-radius:18px;padding:16px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.5);');
    botCard.appendChild(el('div', 'font-size:16px;font-weight:900;color:#fde047;margin-bottom:4px;', '🤖 IGRAJ SAM (PROTIV NEON BOTA)'));
    botCard.appendChild(el('div', 'font-size:12px;color:#e9d5ff;margin-bottom:12px;', 'Vežbaj preciznost ili pobedi bota za nagradu od +300 novčića!'));
    const botBtn = el('button', 'width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(90deg,#ec4899,#f59e0b);color:#fff;font-weight:900;font-size:14px;cursor:pointer;', '▶ ZAPOČNI SOLO PARTIJU');
    botBtn.type = 'button';
    botBtn.onclick = startBotMatch;
    botCard.appendChild(botBtn);
    lobby.appendChild(botCard);

    // 1v1 Kreiranje stola
    const pvpCard = el('div', 'background:rgba(24,10,48,0.9);border:1.5px solid #a855f7;border-radius:18px;padding:14px;');
    pvpCard.appendChild(el('div', 'font-size:15px;font-weight:900;color:#38bdf8;margin-bottom:8px;', '⚔️ NAPRAVI 1-NA-1 STO (SA ULOGOM)'));
    const betRow = el('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px;');
    let selectedBet = 100;
    [100, 500, 1000, 5000].forEach((amt, idx) => {
      const b = el('button', idx === 0
        ? 'padding:8px 4px;border-radius:10px;border:1.5px solid #fbbf24;background:#4c1d95;color:#fde047;font-weight:900;font-size:12px;cursor:pointer;'
        : 'padding:8px 4px;border-radius:10px;border:1px solid #581c87;background:#1e1038;color:#fff;font-weight:800;font-size:12px;cursor:pointer;',
        '🪙 ' + amt);
      b.type = 'button';
      b.className = 'dart-bet-btn';
      b.onclick = () => {
        selectedBet = amt;
        betRow.querySelectorAll('.dart-bet-btn').forEach(x => {
          x.style.background = '#1e1038';
          x.style.border = '1px solid #581c87';
          x.style.color = '#fff';
        });
        b.style.background = '#4c1d95';
        b.style.border = '1.5px solid #fbbf24';
        b.style.color = '#fde047';
      };
      betRow.appendChild(b);
    });
    pvpCard.appendChild(betRow);

    const createPvpBtn = el('button', 'width:100%;padding:11px;border:none;border-radius:12px;background:linear-gradient(90deg,#0284c7,#7c3aed);color:#fff;font-weight:900;font-size:13px;cursor:pointer;', '➕ OTVORI STO I ČEKAJ PROTIVNIKA');
    createPvpBtn.type = 'button';
    createPvpBtn.onclick = () => createPvpMatch(selectedBet);
    pvpCard.appendChild(createPvpBtn);
    lobby.appendChild(pvpCard);

    // Lista otvorenih stolova
    const listCard = el('div', 'background:rgba(24,10,48,0.9);border:1.5px solid #581c87;border-radius:18px;padding:14px;');
    listCard.appendChild(el('div', 'font-size:14px;font-weight:900;color:#fde047;margin-bottom:8px;', '🔥 OTVORENI STOLOVI IGRAČA'));
    const tList = el('div', 'display:flex;flex-direction:column;gap:8px;font-size:12px;color:#cbd5e1;', 'Učitavanje stolova...');
    tList.id = 'nkc-darts-tables-list';
    listCard.appendChild(tList);
    lobby.appendChild(listCard);
    modal.appendChild(lobby);

    // Arena (Tabla)
    const arena = el('div', 'display:none;flex:1;flex-direction:column;align-items:center;justify-content:space-between;padding:10px 12px 16px 12px;max-width:500px;width:100%;margin:0 auto;');
    arena.id = 'nkc-darts-arena';

    // Semafor
    const scoreGrid = el('div', 'width:100%;display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;');
    const p1Box = el('div', 'background:#1e1038;border:2px solid #ec4899;border-radius:14px;padding:8px;text-align:center;');
    p1Box.id = 'nkc-d-p1-box';
    const p1Name = el('div', 'font-size:12px;font-weight:800;color:#fbcfe8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', 'Igrač 1');
    p1Name.id = 'nkc-d-p1-name';
    const p1Score = el('div', 'font-size:26px;font-weight:900;color:#fff;line-height:1.1;', '301');
    p1Score.id = 'nkc-d-p1-score';
    p1Box.appendChild(p1Name);
    p1Box.appendChild(p1Score);

    const midBox = el('div', 'text-align:center;');
    const potEl = el('div', 'font-size:11px;font-weight:900;color:#fde047;background:rgba(0,0,0,0.5);padding:3px 8px;border-radius:8px;border:1px solid #fbbf24;', '301');
    potEl.id = 'nkc-d-pot';
    const dartsIcons = el('div', 'font-size:16px;margin-top:4px;letter-spacing:2px;', '🎯🎯🎯');
    dartsIcons.id = 'nkc-d-darts-icons';
    midBox.appendChild(potEl);
    midBox.appendChild(dartsIcons);

    const p2Box = el('div', 'background:#1e1038;border:2px solid #334155;border-radius:14px;padding:8px;text-align:center;');
    p2Box.id = 'nkc-d-p2-box';
    const p2Name = el('div', 'font-size:12px;font-weight:800;color:#bae6fd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', 'Protivnik');
    p2Name.id = 'nkc-d-p2-name';
    const p2Score = el('div', 'font-size:26px;font-weight:900;color:#fff;line-height:1.1;', '301');
    p2Score.id = 'nkc-d-p2-score';
    p2Box.appendChild(p2Name);
    p2Box.appendChild(p2Score);

    scoreGrid.appendChild(p1Box);
    scoreGrid.appendChild(midBox);
    scoreGrid.appendChild(p2Box);
    arena.appendChild(scoreGrid);

    // Status baner
    const banner = el('div', 'width:100%;text-align:center;padding:6px 10px;border-radius:12px;background:rgba(236,72,153,0.2);border:1px solid #ec4899;font-size:13px;font-weight:900;color:#fde047;margin:6px 0;', 'Povuci prstom/mišem po tabli i pusti!');
    banner.id = 'nkc-d-banner';
    arena.appendChild(banner);

    // Canvas kontejner
    const canvasWrap = el('div', 'position:relative;width:min(86vw, 350px);height:min(86vw, 350px);display:flex;align-items:center;justify-content:center;touch-action:none;');
    const canvas = document.createElement('canvas');
    canvas.id = 'nkc-darts-canvas';
    canvas.width = 360;
    canvas.height = 360;
    canvas.style.cssText = 'width:100%;height:100%;border-radius:50%;box-shadow:0 0 28px rgba(236,72,153,0.55);cursor:crosshair;';
    canvasWrap.appendChild(canvas);
    arena.appendChild(canvasWrap);

    // Donja traka (3 pogotka u seriji + Napusti)
    const botRow = el('div', 'width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;');
    const hitsBox = el('div', 'display:flex;gap:6px;flex:1;');
    hitsBox.id = 'nkc-d-hits';
    for (let i = 0; i < 3; i++) {
      hitsBox.appendChild(el('span', 'flex:1;text-align:center;padding:6px;border-radius:10px;background:#160b2e;border:1px solid #581c87;font-weight:900;font-size:12px;color:#94a3b8;', '-'));
    }
    const leaveBtn = el('button', 'padding:8px 14px;border:none;border-radius:10px;background:#334155;color:#fff;font-weight:800;font-size:12px;cursor:pointer;', '↩ Napusti');
    leaveBtn.type = 'button';
    leaveBtn.onclick = leaveCurrentMatch;
    botRow.appendChild(hitsBox);
    botRow.appendChild(leaveBtn);
    arena.appendChild(botRow);

    modal.appendChild(arena);
    document.body.appendChild(modal);
    setupCanvasInput();
  }
  function drawBoard() {
    const canvas = document.getElementById('nkc-darts-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const maxR = cx - 6;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
    ctx.fillStyle = '#090314';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ec4899';
    ctx.stroke();

    const rDoubleOut = maxR * 0.82;
    const rDoubleIn  = maxR * 0.74;
    const rTripleOut = maxR * 0.52;
    const rTripleIn  = maxR * 0.44;
    const rOuterBull = maxR * 0.13;
    const rInnerBull = maxR * 0.06;
    const sliceAngle = (Math.PI * 2) / 20;

    for (let i = 0; i < 20; i++) {
      const startA = -Math.PI / 2 - sliceAngle / 2 + i * sliceAngle;
      const endA = startA + sliceAngle;
      const isEven = i % 2 === 0;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rDoubleIn, startA, endA);
      ctx.closePath();
      ctx.fillStyle = isEven ? '#14092b' : '#f8fafc';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, rDoubleOut, startA, endA);
      ctx.arc(cx, cy, rDoubleIn, endA, startA, true);
      ctx.closePath();
      ctx.fillStyle = isEven ? '#e11d48' : '#10b981';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, rTripleOut, startA, endA);
      ctx.arc(cx, cy, rTripleIn, endA, startA, true);
      ctx.closePath();
      ctx.fillStyle = isEven ? '#e11d48' : '#10b981';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(startA) * rDoubleOut, cy + Math.sin(startA) * rDoubleOut);
      ctx.strokeStyle = 'rgba(168,85,247,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const textAngle = startA + sliceAngle / 2;
      const textR = maxR * 0.91;
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(BOARD_NUMBERS[i]), cx + Math.cos(textAngle) * textR, cy + Math.sin(textAngle) * textR);
    }

    ctx.beginPath();
    ctx.arc(cx, cy, rOuterBull, 0, Math.PI * 2);
    ctx.fillStyle = '#10b981';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, rInnerBull, 0, Math.PI * 2);
    ctx.fillStyle = '#e11d48';
    ctx.fill();
    ctx.stroke();

    (state.turnDarts || []).forEach(d => {
      if (d.x === undefined || d.y === undefined) return;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#000';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + 12, d.y - 14);
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    if (isAiming) {
      const target = computeLandingPoint();
      ctx.beginPath();
      ctx.moveTo(aimStart.x, aimStart.y);
      ctx.lineTo(aimCurr.x, aimCurr.y);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(target.x, target.y, 12, 0, Math.PI * 2);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function evaluateThrow(x, y) {
    const canvas = document.getElementById('nkc-darts-canvas');
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const maxR = cx - 6;
    const dist = Math.hypot(x - cx, y - cy);

    const rDoubleOut = maxR * 0.82;
    const rDoubleIn  = maxR * 0.74;
    const rTripleOut = maxR * 0.52;
    const rTripleIn  = maxR * 0.44;
    const rOuterBull = maxR * 0.13;
    const rInnerBull = maxR * 0.06;

    if (dist <= rInnerBull) return { points: 50, label: 'BULL 50', mult: 2, bull: true };
    if (dist <= rOuterBull) return { points: 25, label: '25', mult: 1, bull: true };
    if (dist > rDoubleOut)  return { points: 0, label: 'PROMAŠAJ', mult: 0, bull: false };

    let angle = Math.atan2(y - cy, x - cx) + Math.PI / 2 + Math.PI / 20;
    if (angle < 0) angle += Math.PI * 2;
    const sectorIdx = Math.floor(angle / ((Math.PI * 2) / 20)) % 20;
    const baseVal = BOARD_NUMBERS[sectorIdx];

    if (dist >= rDoubleIn && dist <= rDoubleOut) return { points: baseVal * 2, label: 'D' + baseVal, mult: 2, bull: false };
    if (dist >= rTripleIn && dist <= rTripleOut) return { points: baseVal * 3, label: 'T' + baseVal, mult: 3, bull: false };
    return { points: baseVal, label: String(baseVal), mult: 1, bull: false };
  }

  function computeLandingPoint() {
    const canvas = document.getElementById('nkc-darts-canvas');
    const vx = aimStart.x - aimCurr.x;
    const vy = aimStart.y - aimCurr.y;
    const tx = aimStart.x + vx * 0.45 + (Math.random() - 0.5) * 14;
    const ty = aimStart.y + vy * 0.45 + (Math.random() - 0.5) * 14;
    return {
      x: Math.max(10, Math.min(canvas.width - 10, tx)),
      y: Math.max(10, Math.min(canvas.height - 10, ty))
    };
  }

  function setupCanvasInput() {
    const canvas = document.getElementById('nkc-darts-canvas');
    if (!canvas) return;

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
      };
    }

    function onStart(e) {
      if (state.winner || state.status !== 'playing' || state.turn !== myRole || state.dartsLeft <= 0) return;
      e.preventDefault();
      isAiming = true;
      aimStart = getPos(e);
      aimCurr = { x: aimStart.x, y: aimStart.y };
      drawBoard();
    }

    function onMove(e) {
      if (!isAiming) return;
      e.preventDefault();
      aimCurr = getPos(e);
      drawBoard();
    }

    function onEnd(e) {
      if (!isAiming) return;
      e.preventDefault();
      isAiming = false;
      const hitPos = computeLandingPoint();
      processThrow(hitPos.x, hitPos.y);
    }

    canvas.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);
    canvas.addEventListener('touchstart', onStart, { passive: false });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    canvas.addEventListener('touchend', onEnd, { passive: false });
  }
  async function processThrow(x, y) {
    const res = evaluateThrow(x, y);
    playHitSound(res.mult, res.bull);

    const activePlayer = state[state.turn];
    const newScore = activePlayer.score - res.points;

    state.turnDarts.push({ x: x, y: y, label: res.label, points: res.points });
    state.dartsLeft -= 1;

    let busted = false;
    if (newScore < 0) {
      activePlayer.score = state.turnStartScore;
      state.dartsLeft = 0;
      busted = true;
    } else {
      activePlayer.score = newScore;
    }

    if (activePlayer.score === 0) {
      state.winner = state.turn;
      state.status = 'finished';
      updateArenaUI('🎯 POGODAK: ' + res.label + '!');
      drawBoard();
      handleMatchFinish();
      return;
    }

    updateArenaUI(busted ? '💥 PREBAČENO! Vraćaju se poeni.' : ('🎯 Pogodak: ' + res.label + ' (-' + res.points + ')'));
    drawBoard();

    if (mode === 'pvp' && matchId) {
      await pushPvpState();
    }

    if (state.dartsLeft <= 0) {
      setTimeout(async () => {
        if (state.winner) return;
        state.turn = (state.turn === 'p1') ? 'p2' : 'p1';
        state.dartsLeft = 3;
        state.turnDarts = [];
        state.turnStartScore = state[state.turn].score;
        updateArenaUI();
        drawBoard();

        if (mode === 'pvp' && matchId) {
          await pushPvpState();
        } else if (mode === 'bot' && state.turn === 'p2') {
          runBotTurn();
        }
      }, 1100);
    }
  }

    function runBotTurn() {
    if (botBusy || state.winner || state.turn !== 'p2') return;
    botBusy = true;

    const canvas = document.getElementById('nkc-darts-canvas');
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const maxR = cx - 6;
    let throwsDone = 0;

    function botThrowStep() {
      if (state.winner || state.turn !== 'p2' || throwsDone >= 3) {
        botBusy = false;
        return;
      }
      throwsDone++;

      const botScore = state.p2.score;
      let targetX = cx;
      let targetY = cy - maxR * 0.48; // Cilja Triple 20 (gornji deo)
      let spread = 46; // Srednje rasipanje ruke

      if (botScore <= 50) {
        // U završnici gađa centar (Bullseye / 25)
        targetX = cx;
        targetY = cy;
        spread = 42;
      } else if (botScore <= 80) {
        // Priprema za izlaz: gađa donji/bočni deo (19 ili 18)
        targetX = cx - maxR * 0.15;
        targetY = cy + maxR * 0.45;
        spread = 48;
      }

      const bx = targetX + (Math.random() - 0.5) * spread * 2;
      const by = targetY + (Math.random() - 0.5) * spread * 2;

      processThrow(bx, by);
      if (!state.winner && state.dartsLeft > 0) {
        setTimeout(botThrowStep, 950);
      } else {
        botBusy = false;
      }
    }
    setTimeout(botThrowStep, 900);
  }


  function handleMatchFinish() {
    const iWon = (state.winner === myRole);
    const banner = document.getElementById('nkc-d-banner');
    if (mode === 'bot') {
      if (iWon) {
        updateCoinsBalance(300);
        if (banner) banner.textContent = '🏆 POBEDA! Osvojio si +300 novčića!';
      } else if (banner) {
        banner.textContent = '🤖 Neon Bot je pobedio! Pokušaj ponovo.';
      }
    } else if (mode === 'pvp') {
      if (iWon) {
        const prize = betAmount * 2;
        updateCoinsBalance(prize);
        if (banner) banner.textContent = '🏆 POBEDA! Osvojio si ' + prize.toLocaleString() + ' 🪙!';
      } else if (banner) {
        banner.textContent = '😔 Protivnik je prvi stigao do 0!';
      }
      if (matchId) {
        pushPvpState();
        setTimeout(() => {
          fetch(DB_BASE + '/dartsMatches/' + matchId + '.json', { method: 'DELETE' }).catch(() => {});
        }, 4000);
      }
    }
  }

  function updateArenaUI(customBanner) {
    const p1Box = document.getElementById('nkc-d-p1-box');
    const p2Box = document.getElementById('nkc-d-p2-box');
    document.getElementById('nkc-d-p1-name').textContent = state.p1.name;
    document.getElementById('nkc-d-p2-name').textContent = state.p2.name;
    document.getElementById('nkc-d-p1-score').textContent = state.p1.score;
    document.getElementById('nkc-d-p2-score').textContent = state.p2.score;

    if (p1Box) p1Box.style.borderColor = (state.turn === 'p1') ? '#fde047' : '#334155';
    if (p2Box) p2Box.style.borderColor = (state.turn === 'p2') ? '#fde047' : '#334155';

    const iconsEl = document.getElementById('nkc-d-darts-icons');
    if (iconsEl) iconsEl.textContent = '🎯'.repeat(Math.max(0, state.dartsLeft));

    const hitsEl = document.getElementById('nkc-d-hits');
    if (hitsEl) {
      const spans = hitsEl.querySelectorAll('span');
      for (let i = 0; i < 3; i++) {
        const d = state.turnDarts[i];
        spans[i].textContent = d ? d.label : '-';
        spans[i].style.color = d ? '#fde047' : '#94a3b8';
      }
    }

    const banner = document.getElementById('nkc-d-banner');
    if (banner && !state.winner) {
      if (state.status === 'waiting') {
        banner.textContent = '⏳ Čeka se drugi igrač da uđe za sto...';
      } else if (customBanner) {
        banner.textContent = customBanner;
      } else if (state.turn === myRole) {
        banner.textContent = '🎯 TVOJ RED! Povuci prstom/mišem po tabli i pusti!';
      } else {
        banner.textContent = '⏳ Na potezu je: ' + state[state.turn].name + '...';
      }
    }
  }
  function startBotMatch() {
    const u = getUser();
    mode = 'bot';
    matchId = null;
    myRole = 'p1';
    betAmount = 0;
    botBusy = false;

    state = {
      p1: { uid: u.uid, name: u.name || 'Ti', score: 301 },
      p2: { uid: 'bot', name: '🤖 Neon Bot', score: 301 },
      turn: 'p1',
      dartsLeft: 3,
      turnDarts: [],
      turnStartScore: 301,
      winner: null,
      status: 'playing'
    };

    document.getElementById('nkc-darts-lobby').style.display = 'none';
    document.getElementById('nkc-darts-arena').style.display = 'flex';
    document.getElementById('nkc-d-pot').textContent = 'SOLO +300 🪙';
    updateArenaUI();
    drawBoard();
  }

  async function createPvpMatch(bet) {
    const u = getUser();
    if (!updateCoinsBalance(-bet)) {
      alert('Nemate dovoljno novčića za ovaj ulog!');
      return;
    }

    mode = 'pvp';
    myRole = 'p1';
    betAmount = bet;
    matchId = 'dart_' + Date.now() + '_' + Math.floor(Math.random() * 999);

    state = {
      p1: { uid: u.uid, name: u.name || 'Igrač 1', score: 301 },
      p2: { uid: '', name: 'Čeka se...', score: 301 },
      turn: 'p1',
      dartsLeft: 3,
      turnDarts: [],
      turnStartScore: 301,
      winner: null,
      status: 'waiting',
      bet: bet,
      updatedAt: Date.now()
    };

    await pushPvpState();

    document.getElementById('nkc-darts-lobby').style.display = 'none';
    document.getElementById('nkc-darts-arena').style.display = 'flex';
    document.getElementById('nkc-d-pot').textContent = 'ULOG: ' + (bet * 2) + ' 🪙';
    updateArenaUI();
    drawBoard();
    startPvpSync();
  }

  async function joinPvpMatch(mId, data) {
    const u = getUser();
    const bet = Number(data.bet) || 100;
    if (!updateCoinsBalance(-bet)) {
      alert('Nemate dovoljno novčića da uđete za ovaj sto (' + bet + ' 🪙)!');
      return;
    }

    mode = 'pvp';
    myRole = 'p2';
    betAmount = bet;
    matchId = mId;

    state = Object.assign({}, data, {
      p2: { uid: u.uid, name: u.name || 'Igrač 2', score: 301 },
      status: 'playing',
      updatedAt: Date.now()
    });

    await pushPvpState();

    document.getElementById('nkc-darts-lobby').style.display = 'none';
    document.getElementById('nkc-darts-arena').style.display = 'flex';
    document.getElementById('nkc-d-pot').textContent = 'ULOG: ' + (bet * 2) + ' 🪙';
    updateArenaUI();
    drawBoard();
    startPvpSync();
  }

  async function pushPvpState() {
    if (!matchId) return;
    state.updatedAt = Date.now();
    try {
      await fetch(DB_BASE + '/dartsMatches/' + matchId + '.json', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state)
      });
    } catch (e) {}
  }

  function startPvpSync() {
    if (syncTimer) clearInterval(syncTimer);
    syncTimer = setInterval(async () => {
      if (!matchId || mode !== 'pvp') return;
      try {
        const res = await fetch(DB_BASE + '/dartsMatches/' + matchId + '.json');
        const remote = await res.json();
        if (!remote) return;
        const wasFinished = Boolean(state.winner);
        state = remote;
        updateArenaUI();
        drawBoard();
        if (!wasFinished && state.winner) {
          handleMatchFinish();
        }
      } catch (e) {}
    }, 1000);
  }

  async function refreshOpenTables() {
    const listEl = document.getElementById('nkc-darts-tables-list');
    if (!listEl) return;
    const u = getUser();
    try {
      const res = await fetch(DB_BASE + '/dartsMatches.json');
      const matches = (await res.json()) || {};
      const entries = Object.entries(matches).filter(([id, m]) => {
        if (!m || m.status !== 'waiting') return false;
        if (Date.now() - Number(m.updatedAt || 0) > 120000) return false;
        return m.p1 && m.p1.uid !== u.uid;
      });

      listEl.textContent = '';
      if (entries.length === 0) {
        listEl.appendChild(el('div', 'text-align:center;padding:8px;color:#94a3b8;', 'Trenutno nema slobodnih stolova. Otvori svoj sto iznad ili igraj protiv bota!'));
        return;
      }

      entries.forEach(([id, m]) => {
        const row = el('div', 'display:flex;align-items:center;justify-content:space-between;background:#160b2e;border:1px solid #7e22ce;border-radius:12px;padding:8px 10px;');
        const info = el('div');
        info.appendChild(el('div', 'font-weight:900;color:#fff;', '🎯 ' + m.p1.name));
        info.appendChild(el('div', 'font-size:11px;color:#fde047;', 'Ulog: 🪙 ' + m.bet));
        const joinBtn = el('button', 'padding:7px 14px;border:none;border-radius:10px;background:#16a34a;color:#fff;font-weight:900;font-size:12px;cursor:pointer;', 'Uđi ➔');
        joinBtn.type = 'button';
        joinBtn.onclick = () => joinPvpMatch(id, m);
        row.appendChild(info);
        row.appendChild(joinBtn);
        listEl.appendChild(row);
      });
    } catch (e) {}
  }

  function leaveCurrentMatch() {
    if (syncTimer) clearInterval(syncTimer);
    if (mode === 'pvp' && matchId && state.status === 'waiting') {
      updateCoinsBalance(betAmount);
      fetch(DB_BASE + '/dartsMatches/' + matchId + '.json', { method: 'DELETE' }).catch(() => {});
    }
    mode = null;
    matchId = null;
    document.getElementById('nkc-darts-arena').style.display = 'none';
    document.getElementById('nkc-darts-lobby').style.display = 'flex';
    refreshOpenTables();
  }

  function closeDartsModal() {
    leaveCurrentMatch();
    if (lobbyTimer) clearInterval(lobbyTimer);
    const modal = document.getElementById('nkc-darts-modal');
    if (modal) modal.style.display = 'none';
  }

  window.openNeonDarts = function() {
    buildUI();
    const u = getUser();
    const cEl = document.getElementById('nkc-darts-coins');
    if (cEl) cEl.textContent = '🪙 ' + (u.isBoss ? '∞' : (Number(u.coins) || 0));

    document.getElementById('nkc-darts-arena').style.display = 'none';
    document.getElementById('nkc-darts-lobby').style.display = 'flex';
    document.getElementById('nkc-darts-modal').style.display = 'flex';

    refreshOpenTables();
    if (lobbyTimer) clearInterval(lobbyTimer);
    lobbyTimer = setInterval(refreshOpenTables, 2500);
  };
})();
