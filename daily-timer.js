(function() {
  function createDailyTimerBar() {
    if (document.getElementById('nkc-daily-timer-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'nkc-daily-timer-bar';
    bar.style.cssText = 'display:none;position:fixed;top:58px;left:50%;transform:translateX(-50%);background:rgba(20,10,42,0.92);border:1px solid #a855f7;border-radius:12px;padding:4px 12px;z-index:9985;box-shadow:0 4px 14px rgba(0,0,0,0.7);align-items:center;gap:6px;white-space:nowrap;pointer-events:none;';

    bar.innerHTML =
      '<span style="font-size:13px;">🪙</span>' +
      '<span style="font-size:10px;font-weight:900;color:#e9d5ff;letter-spacing:0.4px;">DO NOVIH NOVČIĆA JOŠ:</span>' +
      '<span id="nkc-daily-countdown" style="font-size:12px;font-weight:900;color:#fde047;font-variant-numeric:tabular-nums;">00:00:00</span>';

    document.body.appendChild(bar);
  }

  function updateDailyCountdown() {
    createDailyTimerBar();
    const bar = document.getElementById('nkc-daily-timer-bar');
    const clockEl = document.getElementById('nkc-daily-countdown');
    if (!bar || !clockEl) return;

    // Sakrij tajmer samo dok je igrač na ekranu za prijavu
    const loginScreen = document.getElementById('screenAuth') || document.getElementById('screenLogin');
    const isLoggedIn = !loginScreen || loginScreen.style.display === 'none' || window.getComputedStyle(loginScreen).display === 'none';

    if (!isLoggedIn) {
      bar.style.display = 'none';
      return;
    }

    bar.style.display = 'flex';

    // Izračunaj preostalo vreme do ponoći (00:00:00)
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    let diff = Math.max(0, Math.floor((midnight - now) / 1000));

    const hrs  = String(Math.floor(diff / 3600)).padStart(2, '0');
    diff %= 3600;
    const mins = String(Math.floor(diff / 60)).padStart(2, '0');
    const secs = String(diff % 60).padStart(2, '0');

    clockEl.textContent = hrs + ':' + mins + ':' + secs;

    // Kada otkuca ponoć, automatski dodeli novi dnevni paket
    if (hrs === '00' && mins === '00' && secs === '00' && typeof window.getInventory === 'function') {
      window.getInventory();
    }
  }

  setInterval(updateDailyCountdown, 1000);
})();
