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
// === PVT DUGME PORED TAJMERA ===
(function() {
  setInterval(() => {
    const timerBar = document.getElementById('nkc-daily-timer-bar');
    if (!timerBar || timerBar.style.display === 'none') {
      const oldBtn = document.getElementById('nkc-pvt-floating-btn');
      if (oldBtn) oldBtn.style.display = 'none';
      return;
    }

    let btn = document.getElementById('nkc-pvt-floating-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'nkc-pvt-floating-btn';
      btn.style.cssText = 'position:fixed;top:12px;right:112px;width:44px;height:44px;border:1.5px solid #a855f7;border-radius:14px;background:rgba(28,16,54,0.95);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:9995;box-shadow:0 4px 14px rgba(0,0,0,0.7);padding:4px;';
      btn.innerHTML =
        '<img src="pvt-icon.png" alt="PVT" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';" style="width:32px;height:32px;object-fit:contain;" />' +
        '<span style="display:none;font-size:22px;">💌</span>' +
        '<span id="nkc-pvt-badge" style="display:none;position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ef4444;color:#fff;font-size:11px;font-weight:900;align-items:center;justify-content:center;">0</span>';
      btn.onclick = () => {
        if (typeof window.openPvtInbox === 'function') {
          window.openPvtInbox();
        } else {
          alert('Učitavanje privatnih poruka...');
        }
      };
      document.body.appendChild(btn);
    }
    btn.style.display = 'flex';
  }, 800);
})();
