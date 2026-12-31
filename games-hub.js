// === CENTAR ZA MINI-IGRE NA PROFILU (LAKO DODAVANJE NOVIH IGARA) ===
(function() {
  // Ovde samo dodaješ nove igre u listu kad god napraviš novu!
  const MINI_GAMES = [
    {
      id: 'vockice',
      icon: '🍒',
      title: 'Voćkice',
      subtitle: 'Voćni Rulet',
      bg: 'linear-gradient(135deg, #2e1065, #6d28d9)',
      border: '#c084fc',
      titleColor: '#ffffff',
      subColor: '#fde047',
      onOpen: function() {
        const mBtn = document.getElementById('btnMenuSlots');
        if (mBtn) mBtn.click();
      }
    },
    {
      id: 'casino5x3',
      icon: '🎰',
      title: 'Kazino 5x3',
      subtitle: 'Wild + Free Spins',
      bg: 'linear-gradient(135deg, #1f0936, #4a148c)',
      border: '#ffd700',
      titleColor: '#ffd700',
      subColor: '#a7f3d0',
      onOpen: function() {
        if (typeof window.openCasinoSlot === 'function') {
          window.openCasinoSlot();
        }
      }
    }
    // SLEDEĆU IGRU SAMO DODAŠ OVDE KAO NOVI { ... } BLOK!
  ];

  function renderGamesHub() {
    const targetWrap = document.getElementById('myProfileMainActions');
    if (!targetWrap || document.getElementById('nkc-games-hub')) return;

    const hub = document.createElement('div');
    hub.id = 'nkc-games-hub';
    hub.style.cssText = 'display:flex;flex-direction:column;gap:8px;width:100%;margin-top:10px;padding-top:10px;border-top:1.5px dashed rgba(168,85,247,0.45);';

    const header = document.createElement('div');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';

    const title = document.createElement('div');
    title.style.cssText = 'font-size:12px;font-weight:900;color:#4c1d95;text-transform:uppercase;letter-spacing:0.5px;';
    title.textContent = '🎮 Mini-Igre (' + MINI_GAMES.length + ')';

    header.appendChild(title);
    hub.appendChild(header);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;';

    MINI_GAMES.forEach(function(g) {
      const card = document.createElement('button');
      card.type = 'button';
      card.style.cssText = 'display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;padding:11px 12px;border-radius:14px;background:' + g.bg + ';border:1.5px solid ' + g.border + ';box-shadow:0 4px 12px rgba(0,0,0,0.28);cursor:pointer;text-align:left;';

      const tEl = document.createElement('div');
      tEl.style.cssText = 'font-weight:900;font-size:13px;color:' + g.titleColor + ';margin-bottom:3px;';
      tEl.textContent = g.icon + ' ' + g.title;

      const sEl = document.createElement('div');
      sEl.style.cssText = 'font-size:11px;font-weight:800;color:' + g.subColor + ';';
      sEl.textContent = g.subtitle;

      card.appendChild(tEl);
      card.appendChild(sEl);
      card.onclick = g.onOpen;
      grid.appendChild(card);
    });

    hub.appendChild(grid);
    targetWrap.appendChild(hub);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderGamesHub);
  } else {
    renderGamesHub();
  }
  setInterval(renderGamesHub, 1000);
})();
