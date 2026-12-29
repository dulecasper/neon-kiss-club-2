(function() {
  const GIFTS_LIST = [
    { id: 'g-whiskey', icon: '🥃', name: 'Zlatni Viski',     basePrice: 100, baseHearts: 100, glow: '#f59e0b' },
    { id: 'g-lips',    icon: '💋', name: 'Sočne Usne',       basePrice: 10,  baseHearts: 10,  glow: '#f43f5e' },
    { id: 'g-bear',    icon: '🧸', name: 'Meda sa Srcem',    basePrice: 50,  baseHearts: 50,  glow: '#fbbf24' },
    { id: 'g-kisses',  icon: '😘', name: 'Leteći Poljupci',  basePrice: 10,  baseHearts: 10,  glow: '#ec4899' },
    { id: 'g-cupcake', icon: '🧁', name: 'Neon Kapkejk',     basePrice: 10,  baseHearts: 10,  glow: '#c084fc' },
    { id: 'g-coffee',  icon: '☕', name: 'Espreso Srce',     basePrice: 10,  baseHearts: 10,  glow: '#38bdf8' },
    { id: 'g-bouquet', icon: '💐', name: 'Buket Ruža',       basePrice: 10,  baseHearts: 10,  glow: '#fb7185' },
    { id: 'g-fire',    icon: '❤️‍🔥', name: 'Vatreni Poljubac', basePrice: 20,  baseHearts: 20,  glow: '#ef4444' }
  ];

  let selectedTarget = null;
  let giftQty = 1;

  const gStyle = document.createElement('style');
  gStyle.textContent = `
    @keyframes nkcGiftFly {
      0% { transform: translate(-50%, 40px) scale(0.4); opacity: 0; }
      25% { transform: translate(-50%, -10px) scale(1.25); opacity: 1; }
      75% { transform: translate(-50%, -30px) scale(1.15); opacity: 1; }
      100% { transform: translate(-50%, -90px) scale(0.8); opacity: 0; }
    }
    .nkc-gift-overlay {
      position: fixed;
      top: 42%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 10000;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      animation: nkcGiftFly 2.6s ease-out forwards;
    }
  `;
  document.head.appendChild(gStyle);

  function showGiftAnimation(gift, targetLabel, totalHearts) {
    const el = document.createElement('div');
    el.className = 'nkc-gift-overlay';
    el.innerHTML =
      '<div style="font-size:84px;filter:drop-shadow(0 0 22px ' + gift.glow + ');">' + gift.icon + '</div>' +
      '<div style="margin-top:6px;padding:6px 16px;border-radius:14px;background:rgba(15,8,34,0.94);border:1.5px solid ' + gift.glow + ';color:#fff;font-weight:900;font-size:14px;box-shadow:0 4px 20px rgba(0,0,0,0.85);">' +
        gift.name + ' (x' + giftQty + ') ➔ ' + targetLabel + ' <span style="color:#f43f5e;">❤️ +' + totalHearts + '</span>' +
      '</div>';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2700);
  }

  function getGiftUser() {
    let u = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : {};
    if (!u.uid) {
      try { u = Object.assign({}, JSON.parse(localStorage.getItem('nkc_saved_user') || '{}'), u); } catch (e) {}
    }
    const lCoins = document.getElementById('lobbyCoins');
    const pageText = document.body.innerText || '';
    if ((lCoins && lCoins.textContent.includes('∞')) || pageText.includes('CARSKI BOSS')) {
      u.isBoss = true;
      if (!u.uid) u.uid = 'boss_duki';
      if (!u.name) u.name = 'CARSKI BOSS';
    }
    const savedFrame = localStorage.getItem('nkc_my_active_frame');
    if (savedFrame) u.activeFrame = savedFrame;
    if (!u.frame && u.activeFrame && typeof SHOP_CATALOG !== 'undefined') {
      const fObj = SHOP_CATALOG.find(i => i.id === u.activeFrame);
      if (fObj && fObj.img) u.frame = fObj.img;
    }
    return u;
  }

  function getOtherSeatedCount() {
    const u = getGiftUser();
    const myIdx = (window.mySeatIndex !== undefined) ? window.mySeatIndex : (u.isBoss ? 0 : -1);
    let count = 0;
    document.querySelectorAll('#screenRoom .seat.filled').forEach(s => {
      if (Number(s.getAttribute('data-seat')) !== myIdx) count++;
    });
    return Math.max(1, count);
  }
  function createGiftPanel() {
    if (document.getElementById('nkc-gift-panel')) return;

    const panel = document.createElement('div');
    panel.id = 'nkc-gift-panel';
    panel.style.cssText = 'display:none;position:fixed;bottom:68px;left:10px;right:10px;max-width:450px;margin:0 auto;background:linear-gradient(180deg,#1c1036 0%,#100721 100%);border:1.5px solid #9333ea;border-radius:20px;padding:12px;z-index:9999;box-shadow:0 12px 35px rgba(0,0,0,0.92);';

    panel.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">' +
        '<span style="background:#3b1d6e;color:#fff;padding:5px 14px;border-radius:12px;font-size:13px;font-weight:800;">🎁 Pokloni</span>' +
        '<button type="button" id="nkc-gift-close" style="width:30px;height:30px;border:none;border-radius:10px;background:#2e1d52;color:#fff;font-weight:900;cursor:pointer;">✕</button>' +
      '</div>' +
      '<div id="nkc-gift-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;"></div>' +
      '<div style="display:flex;align-items:center;gap:8px;">' +
        '<button type="button" id="nkc-gift-recipient-btn" style="flex:1;display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:12px;background:#251447;border:1px solid #581c87;color:#fff;font-size:13px;font-weight:800;cursor:pointer;">' +
          '<span id="nkc-gift-recipient-label">👥 Za sve igrače</span>' +
          '<span style="font-size:11px;color:#d8b4fe;">▼</span>' +
        '</button>' +
        '<button type="button" id="nkc-gift-qty-btn" style="width:68px;display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:12px;background:#251447;border:1px solid #581c87;color:#fde047;font-size:13px;font-weight:900;cursor:pointer;">' +
          '<span id="nkc-gift-qty-label">1</span>' +
          '<span style="font-size:11px;color:#d8b4fe;">▼</span>' +
        '</button>' +
      '</div>';

    document.body.appendChild(panel);

    document.getElementById('nkc-gift-close').onclick = () => { panel.style.display = 'none'; };

    document.getElementById('nkc-gift-recipient-btn').onclick = () => {
      if (selectedTarget) {
        selectedTarget = null;
        renderGiftUI();
      }
    };

    document.getElementById('nkc-gift-qty-btn').onclick = () => {
      giftQty = (giftQty === 1) ? 5 : (giftQty === 5 ? 10 : 1);
      renderGiftUI();
    };
  }

  function renderGiftUI() {
    const grid = document.getElementById('nkc-gift-grid');
    const recLabel = document.getElementById('nkc-gift-recipient-label');
    const qtyLabel = document.getElementById('nkc-gift-qty-label');
    if (!grid || !recLabel || !qtyLabel) return;

    const u = getGiftUser();
    const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
    const peopleMultiplier = selectedTarget ? 1 : getOtherSeatedCount();

    if (selectedTarget) {
      recLabel.innerHTML = '👤 <span style="color:#fde047;">' + selectedTarget.name + '</span> <span style="font-size:10px;color:#f43f5e;">(klik za sve)</span>';
    } else {
      recLabel.innerHTML = '👥 Za sve igrače (' + peopleMultiplier + ')';
    }
    qtyLabel.textContent = giftQty;

    grid.innerHTML = '';
    GIFTS_LIST.forEach(g => {
      const totalPrice = g.basePrice * peopleMultiplier * giftQty;
      const totalHearts = g.baseHearts * peopleMultiplier * giftQty;

      const card = document.createElement('button');
      card.type = 'button';
      card.style.cssText = 'background:#241342;border:1px solid #4c1d95;border-radius:14px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;color:#fff;';
      card.innerHTML =
        '<div style="font-size:11px;font-weight:800;color:#e9d5ff;">🤍 +' + totalHearts + '</div>' +
        '<div style="font-size:36px;line-height:1.1;filter:drop-shadow(0 0 8px ' + g.glow + ');">' + g.icon + '</div>' +
        '<div style="display:flex;align-items:center;gap:3px;font-size:12px;font-weight:900;color:#fde047;margin-top:2px;">' +
          '<span>🪙</span><span>' + (isBoss ? 'FREE' : totalPrice) + '</span>' +
        '</div>';

      card.onclick = () => sendGift(g, totalPrice, totalHearts);
      grid.appendChild(card);
    });
  }
  async function sendGift(gift, totalPrice, totalHearts) {
    const u = getGiftUser();
    const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
    const coins = Number(u.coins) || 0;

    if (!isBoss && coins < totalPrice) {
      alert('Nemate dovoljno novčića (' + totalPrice + ' 🪙)!');
      return;
    }

    if (!isBoss) {
      const newCoins = coins - totalPrice;
      u.coins = newCoins;
      if (typeof currentUser !== 'undefined' && currentUser) currentUser.coins = newCoins;
      const lCoins = document.getElementById('lobbyCoins');
      const rCoins = document.getElementById('roomMyCoins');
      if (lCoins) lCoins.textContent = newCoins;
      if (rCoins) rCoins.textContent = newCoins;
    }

    document.getElementById('nkc-gift-panel').style.display = 'none';

    const targetLabel = selectedTarget ? selectedTarget.name : 'SVE IGRAČE';
    const chatText = selectedTarget
      ? ('🎁 Poslao ' + gift.icon + ' ' + gift.name + ' (x' + giftQty + ') igraču ' + selectedTarget.name + ' (+' + totalHearts + ' ❤️)')
      : ('🎉 Častio SVE IGRAČE poklonom ' + gift.icon + ' ' + gift.name + ' (x' + giftQty + ') (+' + totalHearts + ' ❤️)');

    showGiftAnimation(gift, targetLabel, totalHearts);

    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebasedatabase.app';
    await fetch(dbBase + '/room1/chat.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uid: u.uid || 'guest_' + Date.now(),
        name: u.name || 'Igrač',
        photo: u.photo || document.getElementById('lobbyAvatar')?.src || '',
        level: u.level || 1,
        rankId: u.rankId || u.level || 1,
        role: u.role || '',
        isMod: Boolean(u.isMod || u.role === 'mod'),
        isBoss: isBoss,
        frame: u.frame || '',
        text: chatText,
        ts: Date.now()
      })
    });
  }

  window.openGiftPanelFor = function(target) {
    createGiftPanel();
    selectedTarget = target || null;
    giftQty = 1;
    renderGiftUI();
    const emP = document.getElementById('nkc-emoji-panel');
    if (emP) emP.style.display = 'none';
    const gp = document.getElementById('nkc-gift-panel');
    if (gp) gp.style.display = 'block';
  };

  setInterval(() => {
    createGiftPanel();

    // 1. Klik na kutiju za poklone (kapkejk) dole -> otvara za SVE igrače
    const giftBtn = document.getElementById('btnQuickGift');
    if (giftBtn && !giftBtn.getAttribute('data-nkc-gift')) {
      giftBtn.setAttribute('data-nkc-gift', '1');
      giftBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const gp = document.getElementById('nkc-gift-panel');
        if (gp && gp.style.display === 'block' && !selectedTarget) {
          gp.style.display = 'none';
        } else {
          window.openGiftPanelFor(null);
        }
      }, true);
    }

    // 2. Klik na igrača na stolici -> otvara pojedinačne niže cene SAMO za tog igrača
    const u = getGiftUser();
    const mySeatIdx = (window.mySeatIndex !== undefined) ? window.mySeatIndex : (u.isBoss ? 0 : -1);
    document.querySelectorAll('#screenRoom .seat.filled').forEach(seatEl => {
      const seatIdx = Number(seatEl.getAttribute('data-seat'));
      if (seatIdx === mySeatIdx) return;
      if (!seatEl.getAttribute('data-nkc-seat-gift')) {
        seatEl.setAttribute('data-nkc-seat-gift', '1');
        seatEl.style.cursor = 'pointer';
        seatEl.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const seatData = (window.roomSeatsData && window.roomSeatsData[seatIdx]) ? window.roomSeatsData[seatIdx] : {};
          const pName = seatData.name || seatEl.innerText.trim().split('\n')[0] || ('Igrač #' + (seatIdx + 1));
          window.openGiftMenuFor ? window.openGiftMenuFor({ uid: seatData.uid || '', name: pName, seatIdx: seatIdx }) : window.openGiftPanelFor({ uid: seatData.uid || '', name: pName, seatIdx: seatIdx });
        }, true);
      }
    });
  }, 1000);
})();
