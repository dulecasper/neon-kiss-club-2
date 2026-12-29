(function() {
  const CLASSIC_EMOJIS = [
    '💋', '❤️', '😍', '😂', '🔥', '🥰',
    '😘', '😎', '🥂', '🌹', '👏', '🥺',
    '💖', '😜', '🤩', '🥳', '💔', '👑',
    '😇', '🤗', '🙈', '💫', '🍷', '💎'
  ];

  function createEmojiPanel() {
    if (document.getElementById('nkc-emoji-panel')) return;

    const panel = document.createElement('div');
    panel.id = 'nkc-emoji-panel';
    panel.style.cssText = 'display:none;position:fixed;bottom:68px;left:12px;right:12px;max-width:440px;margin:0 auto;background:linear-gradient(180deg,#1e1035 0%,#120822 100%);border:1.5px solid #9333ea;border-radius:18px;padding:10px;z-index:9999;box-shadow:0 10px 30px rgba(0,0,0,0.85);';

    panel.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
        '<span style="color:#f3e8ff;font-size:13px;font-weight:800;">😊 Smajliji za čet</span>' +
        '<button type="button" id="nkc-em-close" style="width:28px;height:28px;border:none;border-radius:8px;background:#2e1d52;color:#fff;font-weight:900;cursor:pointer;">✕</button>' +
      '</div>' +
      '<div id="nkc-emoji-grid" style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-height:175px;overflow-y:auto;"></div>';

    document.body.appendChild(panel);
    document.getElementById('nkc-em-close').onclick = () => { panel.style.display = 'none'; };

    const grid = document.getElementById('nkc-emoji-grid');
    CLASSIC_EMOJIS.forEach(em => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = em;
      btn.style.cssText = 'font-size:26px;background:#251447;border:1px solid #4c1d95;border-radius:10px;padding:6px 0;cursor:pointer;';
      btn.onclick = () => {
        const inp = document.getElementById('chatInput');
        if (inp) {
          inp.value += em;
          inp.focus();
        }
      };
      grid.appendChild(btn);
    });
  }

  function bindEmojiButton() {
    createEmojiPanel();
    const form = document.getElementById('chatForm');
    if (!form) return;

    // Pronađi dugme smajlija (prvo dugme u formi ili ono koje nije poklon/slanje/meni)
    const btns = Array.from(form.querySelectorAll('button'));
    const emojiBtn = btns.find(b =>
      b.id !== 'btnQuickGift' &&
      b.id !== 'btnToggleChat' &&
      b.id !== 'btnOpenMenu' &&
      !b.classList.contains('send-action') &&
      b.type !== 'submit'
    ) || btns[0];

    if (emojiBtn && !emojiBtn.getAttribute('data-nkc-em')) {
      emojiBtn.setAttribute('data-nkc-em', '1');
      emojiBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const gp = document.getElementById('nkc-gift-panel');
        if (gp) gp.style.display = 'none';
        const p = document.getElementById('nkc-emoji-panel');
        if (p) p.style.display = (p.style.display === 'none') ? 'block' : 'none';
      }, true);
    }
  }

  setInterval(bindEmojiButton, 800);
})();
