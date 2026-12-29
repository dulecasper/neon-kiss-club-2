(function() {
  const EMOJIS = [
    '💋', '❤️', '😍', '😂', '🔥', '🥰',
    '😘', '😎', '🥂', '🌹', '👏', '🥺',
    '💖', '😜', '🤩', '🥳', '💔', '👑',
    '😇', '🤗', '🙈', '💫', '🍷', '💎'
  ];

  function createPanel() {
    if (document.getElementById('nkc-emoji-panel')) return;
    const panel = document.createElement('div');
    panel.id = 'nkc-emoji-panel';
    panel.style.cssText = 'display:none;position:fixed;bottom:74px;left:12px;right:12px;max-width:440px;margin:0 auto;background:linear-gradient(180deg,#1e1035 0%,#120822 100%);border:1.5px solid #9333ea;border-radius:18px;padding:10px;z-index:9999;box-shadow:0 10px 30px rgba(0,0,0,0.85);';
    panel.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
        '<span style="color:#f3e8ff;font-size:13px;font-weight:800;">😊 Smajliji za čet</span>' +
        '<button type="button" id="nkc-em-close" style="width:28px;height:28px;border:none;border-radius:8px;background:#2e1d52;color:#fff;font-weight:900;cursor:pointer;">✕</button>' +
      '</div>' +
      '<div id="nkc-emoji-grid" style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-height:175px;overflow-y:auto;"></div>';
    document.body.appendChild(panel);
    document.getElementById('nkc-em-close').onclick = () => { panel.style.display = 'none'; };

    const grid = document.getElementById('nkc-emoji-grid');
    EMOJIS.forEach(em => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = em;
      b.style.cssText = 'font-size:26px;background:#251447;border:1px solid #4c1d95;border-radius:10px;padding:6px 0;cursor:pointer;';
      b.onclick = () => {
        const inp = document.getElementById('chatInput');
        if (inp) inp.value += em;
      };
      grid.appendChild(b);
    });
  }

  function initButtons() {
    createPanel();
    const form = document.getElementById('chatForm');
    const giftBtn = document.getElementById('btnQuickGift');
    if (!form || !giftBtn) return;

    // Sakrij starog pokvarenog smajlija iz trake
    form.querySelectorAll('button, span, div').forEach(el => {
      if (el.id === 'nkcNewEmojiBtn' || el.id === 'btnQuickGift' || el.id === 'btnToggleChat' || el.id === 'btnOpenMenu') return;
      if (el.children.length === 0 && (el.textContent.trim() === '😊' || el.textContent.trim() === '😀' || el.textContent.trim() === '🙂')) {
        el.style.display = 'none';
      }
    });

    // Povećaj kapkejk (#btnQuickGift) na 44x44
    giftBtn.style.setProperty('width', '44px', 'important');
    giftBtn.style.setProperty('height', '44px', 'important');
    giftBtn.style.setProperty('min-width', '44px', 'important');
    giftBtn.style.setProperty('font-size', '26px', 'important');
    giftBtn.style.setProperty('display', 'inline-flex', 'important');
    giftBtn.style.setProperty('align-items', 'center', 'important');
    giftBtn.style.setProperty('justify-content', 'center', 'important');

    // Ubaci novog krupnog žutog smajlija (44x44) pored kapkejka
    if (!document.getElementById('nkcNewEmojiBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'nkcNewEmojiBtn';
      btn.textContent = '😊';
      btn.style.cssText = 'width:44px;height:44px;min-width:44px;border:none;border-radius:12px;background:#2a174d;font-size:26px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-left:5px;';
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const gp = document.getElementById('nkc-gift-panel');
        if (gp) gp.style.display = 'none';
        const p = document.getElementById('nkc-emoji-panel');
        if (p) p.style.display = (p.style.display === 'none') ? 'block' : 'none';
      }, true);
      giftBtn.parentNode.insertBefore(btn, giftBtn.nextSibling);
    }
  }

  setInterval(initButtons, 800);
})();
