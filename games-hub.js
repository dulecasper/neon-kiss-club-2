// === KAZINO & MINI-IGRE PREKO CELOG EKRANA ===
(function() {
  // Ovde samo dodaješ nove igre kad god napraviš novu — Profil ostaje čist!
  const MINI_GAMES = [
    {
      id: 'vockice',
      icon: '🍒',
      title: 'Voćkice',
      subtitle: 'Brzi Voćni Rulet',
      tag: 'POPULARNO',
      bg: 'linear-gradient(135deg, #3b0764, #7e22ce)',
      border: '#e879f9',
      onOpen: function() {
        const mBtn = document.getElementById('btnMenuSlots');
        if (mBtn) mBtn.click();
      }
    },
    {
      id: 'casino5x3',
      icon: '🎰',
      title: 'Royal Casino 5x3',
      subtitle: 'Wild + Free Spins 2x',
      tag: 'NOVO',
      bg: 'linear-gradient(135deg, #1f0936, #4a148c)',
      border: '#ffd700',
      onOpen: function() {
        if (typeof window.openCasinoSlot === 'function') {
          window.openCasinoSlot();
        }
      }
    }
        ,
    {
      id: 'neonDarts',
      icon: '🎯',
      title: 'Neon Pikado 301',
      subtitle: 'Solo Bot & 1v1 Arena',
      tag: '1v1 / SOLO',
      bg: 'linear-gradient(135deg, #701a75, #be185d)',
      border: '#38bdf8',
      onOpen: function() {
        if (typeof window.openNeonDarts === 'function') {
          window.openNeonDarts();
        }
      }
    }

    // NOVU IGRU SAMO DODAŠ OVDE KAO NOVI { ... } BLOK!
  ];

  function openFullGamesArena() {
    let arena = document.getElementById('nkc-full-games-arena');
    if (arena) {
      arena.style.display = 'flex';
      updateArenaCoins();
      return;
    }

    arena = document.createElement('div');
    arena.id = 'nkc-full-games-arena';
    arena.style.cssText = 'position:fixed;inset:0;z-index:88000;background:radial-gradient(circle at 50% 15%,#3b0764 0%,#120624 55%,#06020d 100%);display:flex;flex-direction:column;padding:14px;box-sizing:border-box;overflow-y:auto;color:#fff;font-family:sans-serif;';

    // Gornja traka sa naslovom, novčićima i dugmetom za zatvaranje
    const topBar = document.createElement('div');
    topBar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:12px;margin-bottom:14px;border-bottom:1.5px solid rgba(192,132,252,0.3);';

    const titleWrap = document.createElement('div');
    const h1 = document.createElement('div');
    h1.style.cssText = 'font-size:19px;font-weight:900;color:#fde047;letter-spacing:0.5px;';
    h1.textContent = '🎮 NEON GAME ARENA';
    const sub = document.createElement('div');
    sub.style.cssText = 'font-size:11px;color:#d8b4fe;font-weight:700;';
    sub.textContent = 'Izaberi igru i osvoji novčiće';
    titleWrap.appendChild(h1);
    titleWrap.appendChild(sub);

    const rightControls = document.createElement('div');
    rightControls.style.cssText = 'display:flex;align-items:center;gap:8px;';

    const coinsPill = document.createElement('div');
    coinsPill.id = 'nkc-arena-coins';
    coinsPill.style.cssText = 'padding:6px 10px;border-radius:12px;background:rgba(0,0,0,0.45);border:1.5px solid #ffd700;color:#fde047;font-weight:900;font-size:13px;';
    coinsPill.textContent = '🪙 0';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = 'width:36px;height:36px;border:none;border-radius:12px;background:#e11d48;color:#fff;font-size:16px;font-weight:900;cursor:pointer;box-shadow:0 4px 12px rgba(225,29,72,0.45);';
    closeBtn.onclick = function() {
      arena.style.display = 'none';
    };

    rightControls.appendChild(coinsPill);
    rightControls.appendChild(closeBtn);
    topBar.appendChild(titleWrap);
    topBar.appendChild(rightControls);
    arena.appendChild(topBar);

    // Mreža kartica za igre (2 po redu na telefonu, 3 po redu na tabletu/kompjuteru)
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill, minmax(155px, 1fr));gap:12px;width:100%;max-width:760px;margin:0 auto;';

    MINI_GAMES.forEach(function(g) {
      const card = document.createElement('button');
      card.type = 'button';
      card.style.cssText = 'position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px 12px;border-radius:20px;background:' + g.bg + ';border:2px solid ' + g.border + ';box-shadow:0 8px 22px rgba(0,0,0,0.55);color:#fff;cursor:pointer;min-height:145px;';

      if (g.tag) {
        const tag = document.createElement('span');
        tag.style.cssText = 'position:absolute;top:8px;right:8px;padding:2px 7px;border-radius:8px;background:rgba(0,0,0,0.5);border:1px solid ' + g.border + ';color:#fde047;font-size:9px;font-weight:900;';
        tag.textContent = g.tag;
        card.appendChild(tag);
      }

      const iconEl = document.createElement('div');
      iconEl.style.cssText = 'font-size:40px;margin-bottom:8px;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.5));';
      iconEl.textContent = g.icon;

      const tEl = document.createElement('div');
      tEl.style.cssText = 'font-size:15px;font-weight:900;color:#ffffff;margin-bottom:4px;';
      tEl.textContent = g.title;

      const sEl = document.createElement('div');
      sEl.style.cssText = 'font-size:11px;font-weight:800;color:#e9d5ff;margin-bottom:10px;';
      sEl.textContent = g.subtitle;

      const playBadge = document.createElement('div');
      playBadge.style.cssText = 'padding:5px 14px;border-radius:10px;background:linear-gradient(90deg,#f59e0b,#eab308);color:#000;font-size:11px;font-weight:900;';
      playBadge.textContent = '▶ IGRAJ';

      card.appendChild(iconEl);
      card.appendChild(tEl);
      card.appendChild(sEl);
      card.appendChild(playBadge);

      card.onclick = function() {
        g.onOpen();
      };

      grid.appendChild(card);
    });

    arena.appendChild(grid);
    document.body.appendChild(arena);
    updateArenaCoins();
  }

  function updateArenaCoins() {
    const pill = document.getElementById('nkc-arena-coins');
    const lCoins = document.getElementById('lobbyCoins');
    if (pill && lCoins) {
      pill.textContent = '🪙 ' + lCoins.textContent;
    }
  }

  function renderSingleGamesButtonOnProfile() {
    const targetWrap = document.getElementById('myProfileMainActions');
    if (!targetWrap || document.getElementById('nkc-open-games-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'nkc-open-games-btn';
    btn.type = 'button';
    btn.style.cssText = 'width:100%;margin-top:8px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,#2e1065,#6d28d9,#be185d);border:1.5px solid #fde047;color:#ffffff;font-weight:900;font-size:14px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 4px 14px rgba(109,40,217,0.35);cursor:pointer;';

    const leftTxt = document.createElement('span');
    leftTxt.textContent = '🎮 Kazino & Mini-Igre (' + MINI_GAMES.length + ')';

    const rightArr = document.createElement('span');
    rightArr.style.cssText = 'background:rgba(0,0,0,0.35);padding:3px 9px;border-radius:8px;font-size:11px;color:#fde047;';
    rightArr.textContent = 'Otvori ➔';

    btn.appendChild(leftTxt);
    btn.appendChild(rightArr);
    btn.onclick = openFullGamesArena;

    targetWrap.appendChild(btn);
  }

  setInterval(function() {
    renderSingleGamesButtonOnProfile();
    updateArenaCoins();
  }, 1000);
})();

