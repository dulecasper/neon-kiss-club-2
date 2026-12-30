(function() {
  function createDailyTimerBar() {
    if (document.getElementById('nkc-daily-timer-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'nkc-daily-timer-bar';
    bar.style.cssText = 'display:none;position:fixed;top:56px;left:50%;transform:translateX(-50%);background:rgba(20,10,42,0.94);border:1.5px solid #a855f7;border-radius:12px;padding:4px 12px;z-index:9980;box-shadow:0 4px 14px rgba(0,0,0,0.7);align-items:center;gap:6px;white-space:nowrap;pointer-events:none;';
    bar.innerHTML =
      '<span style="font-size:13px;">🪙</span>' +
      '<span style="font-size:10px;font-weight:900;color:#e9d5ff;">DO NOVIH NOVČIĆA JOŠ:</span>' +
      '<span id="nkc-daily-countdown" style="font-size:12px;font-weight:900;color:#fde047;font-variant-numeric:tabular-nums;">00:00:00</span>';
    document.body.appendChild(bar);
  }

  setInterval(() => {
    createDailyTimerBar();
    const bar = document.getElementById('nkc-daily-timer-bar');
    const clockEl = document.getElementById('nkc-daily-countdown');
    const lobby = document.getElementById('screenLobby');
    const inLobby = lobby && window.getComputedStyle(lobby).display !== 'none';

    // Tajmer prikazujemo SAMO na profilu da ne preklapa traku u sobi!
    if (bar) bar.style.display = inLobby ? 'flex' : 'none';

    if (inLobby && clockEl) {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
      let diff = Math.max(0, Math.floor((midnight - now) / 1000));
      const hrs  = String(Math.floor(diff / 3600)).padStart(2, '0');
      diff %= 3600;
      const mins = String(Math.floor(diff / 60)).padStart(2, '0');
      const secs = String(diff % 60).padStart(2, '0');
      clockEl.textContent = hrs + ':' + mins + ':' + secs;
    }

    // Popravi stari prikaz "100" novčića na 4000+ kod novih članova
    if (typeof window.getInventory === 'function') {
      const inv = window.getInventory();
      const lc = document.getElementById('lobbyCoins');
      const rc = document.getElementById('roomMyCoins');
      if (lc && lc.textContent.trim() === '100') lc.textContent = inv.coins;
      if (rc && rc.textContent.trim() === '100') rc.textContent = inv.coins;
    }
  }, 1000);
})();
// === SAKRIJ JAVNI ČET DOK SI NA PROFILU ===
(function() {
  setInterval(() => {
    const room = document.getElementById('screenRoom');
    const inRoom = room && window.getComputedStyle(room).display !== 'none';
    const chatSelectors = ['#chatBox', '#chatMessages', '#chatForm', '.chat-container', '.chat-wrap', '#nkc-emoji-drawer'];
    chatSelectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        if (!inRoom) {
          el.style.setProperty('display', 'none', 'important');
        } else if (sel !== '#nkc-emoji-drawer') {
          el.style.removeProperty('display');
        }
      });
    });
  }, 400);
})();
