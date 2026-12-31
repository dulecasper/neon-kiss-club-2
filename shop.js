const SHOP_CATALOG = [
  // PAKETI NOVČIĆA (Jedini vidljivi artikli u prodavnici za sada)
  { id: 'pack-start', tab: 'coins', name: 'Start Paket', coinsAmount: 500,   realPrice: '1.99 €',  desc: 'Dopuni 500 virtuelnih novčića.' },
  { id: 'pack-vip',   tab: 'coins', name: 'VIP Paket',   coinsAmount: 2500,  realPrice: '6.99 €',  desc: 'Dopuni 2.500 novčića + bonus sjaj.' },
  { id: 'pack-boss',  tab: 'coins', name: 'Mega Paket',  coinsAmount: 10000, realPrice: '19.99 €', desc: 'Dopuni 10.000 novčića za najveće poklone.' }
];

// Ekskluzivni ramovi za osoblje (NISU u prodavnici, dodeljuju se automatski po ulozi)
const STAFF_FRAMES = {
  boss: 'frames/boss.webp',
  mod: 'frames/mod.webp'
};

let shopCurrentTab = 'coins';

function getShopUser() {
  let u = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : {};
  if (!u.uid) {
    try { u = Object.assign({}, JSON.parse(localStorage.getItem('nkc_saved_user') || '{}'), u); } catch (e) {}
  }
  const lCoins = document.getElementById('lobbyCoins');
  const pageText = document.body.innerText || '';
  if ((lCoins && lCoins.textContent.includes('∞')) || pageText.includes('CARSKI BOSS') || u.uid === 'boss_duki') {
    u.isBoss = true;
    if (!u.uid) u.uid = 'boss_duki';
  }
  return u;
}

function updateShopHeaderUI() {
  const u = getShopUser();
  const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
  const walletEl = document.getElementById('shop-wallet-amount');
  if (walletEl) {
    walletEl.textContent = isBoss ? '∞' : (Number(u.coins) || 0).toLocaleString();
  }
  const lobbyAvatar = document.getElementById('lobbyAvatar');
  const previewAvatar = document.getElementById('shop-preview-avatar');
  if (previewAvatar) {
    if (lobbyAvatar && lobbyAvatar.src) previewAvatar.src = lobbyAvatar.src;
    else if (u.photo) previewAvatar.src = u.photo;
  }
}

window.openFullShop = function() {
  const modal = document.getElementById('full-shop-modal');
  if (!modal) return;
  modal.style.display = 'flex';
  updateShopHeaderUI();

  // Sakrij prazne tabove (Ekskluzivni, Moji Rangovi, Prstenje) i ostavi samo Novčiće
  ['shop', 'ranks', 'rings'].forEach(t => {
    const btn = document.getElementById('tab-btn-' + t);
    if (btn) btn.style.display = 'none';
  });

  const frameEl = document.getElementById('shop-preview-frame');
  const ringEl = document.getElementById('shop-preview-ring');
  const u = getShopUser();

  if (frameEl) {
    if (u.isBoss) {
      frameEl.src = STAFF_FRAMES.boss;
      frameEl.style.display = 'block';
    } else if (u.isMod || u.role === 'mod') {
      frameEl.src = STAFF_FRAMES.mod;
      frameEl.style.display = 'block';
    } else {
      frameEl.style.display = 'none';
    }
  }
  if (ringEl) ringEl.style.display = 'none';

  switchFullShopTab('coins');
};

window.closeFullShop = function() {
  const modal = document.getElementById('full-shop-modal');
  if (modal) modal.style.display = 'none';
};

window.switchFullShopTab = function(tabName) {
  shopCurrentTab = 'coins';
  const btn = document.getElementById('tab-btn-coins');
  if (btn) {
    btn.style.background = 'linear-gradient(135deg,#9333ea,#ec4899)';
    btn.style.color = '#fff';
    btn.style.border = 'none';
  }
  renderFullShopGrid();
};

window.previewShopItem = function(itemId) {
  const item = SHOP_CATALOG.find(i => i.id === itemId);
  if (!item) return;

  const titleEl = document.getElementById('shop-preview-title');
  const descEl = document.getElementById('shop-preview-desc');
  if (titleEl) titleEl.textContent = item.name + ' (' + item.coinsAmount.toLocaleString() + ' novčića)';
  if (descEl) descEl.textContent = item.desc;
};

function renderFullShopGrid() {
  const grid = document.getElementById('full-shop-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const items = SHOP_CATALOG.filter(i => i.tab === 'coins');

  items.forEach(item => {
    const visualHtml = '<div style="height:56px;display:flex;align-items:center;justify-content:center;font-size:36px;">💰</div>';
    const coinsBadgeHtml = '<div style="font-size:13px;font-weight:900;color:#fde047;margin-bottom:8px;">🪙 ' + item.coinsAmount.toLocaleString() + ' novčića</div>';
    const btnHtml = '<button type="button" onclick="event.stopPropagation(); buyCoinPackage(\'' + item.id + '\')" style="width:100%;padding:7px;border:none;border-radius:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:900;font-size:13px;cursor:pointer;">' + item.realPrice + '</button>';

    grid.innerHTML +=
      '<div onclick="previewShopItem(\'' + item.id + '\')" style="background:#1c1038;border:1.5px solid #581c87;border-radius:12px;padding:10px 8px;display:flex;flex-direction:column;align-items:center;text-align:center;cursor:pointer;">' +
        visualHtml +
        '<div style="font-size:13px;font-weight:800;color:#f3e8ff;margin:4px 0 2px;">' + item.name + '</div>' +
        coinsBadgeHtml +
        btnHtml +
      '</div>';
  });
}

// TRAJNO ZAKLJUČAVANJE BOSS I MODERATOR RAMA NA PROFILU I STOLICAMA (BEZ TREPTANJA)
(function() {
  const style = document.createElement('style');
  style.textContent = `
    .nkc-avatar-wrap {
      position: relative !important;
      display: inline-flex !important;
      align-items: center;
      justify-content: center;
      overflow: visible !important;
    }
    .nkc-live-frame {
      position: absolute !important;
      top: 50% !important;
      left: 50% !important;
      width: 124% !important;
      height: 124% !important;
      max-width: none !important;
      max-height: none !important;
      transform: translate(-50%, -50%) !important;
      pointer-events: none !important;
      z-index: 15 !important;
      object-fit: contain !important;
      animation: none !important;
      transition: none !important;
    }
    #screenRoom .seat {
      width: 104px !important;
      height: 104px !important;
      min-height: 104px !important;
      max-height: 104px !important;
      margin: auto !important;
      align-self: center !important;
      justify-self: center !important;
      overflow: visible !important;
      transition: none !important;
    }
    #screenRoom .seat.filled img:not(.nkc-live-frame):not(.vip-frame-img) {
      width: 84% !important;
      height: 84% !important;
      border-radius: 14px !important;
      object-fit: cover !important;
    }
  `;
  document.head.appendChild(style);

  function ensureAvatarWrapper(imgEl, wrapClass) {
    if (!imgEl) return null;
    if (imgEl.parentElement && imgEl.parentElement.classList.contains(wrapClass)) {
      return imgEl.parentElement;
    }
    const wrap = document.createElement('div');
    wrap.className = 'nkc-avatar-wrap ' + wrapClass;
    wrap.style.width = (imgEl.offsetWidth || 160) + 'px';
    wrap.style.height = (imgEl.offsetHeight || 160) + 'px';
    imgEl.parentNode.insertBefore(wrap, imgEl);
    wrap.appendChild(imgEl);
    return wrap;
  }

  function applyStaffFrame(targetContainer, frameSrc, prefix) {
    if (!targetContainer) return;
    let fImg = targetContainer.querySelector('.' + prefix + '-frame');
    if (frameSrc) {
      if (!fImg) {
        fImg = document.createElement('img');
        fImg.className = 'nkc-live-frame ' + prefix + '-frame';
        targetContainer.appendChild(fImg);
      }
      if (!fImg.src.endsWith(frameSrc)) fImg.src = frameSrc;
    } else if (fImg) {
      fImg.remove();
    }
  }

  function refreshStaffDecorations() {
    const u = getShopUser();
    const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
    const isMod = Boolean(u.isMod || u.role === 'mod');
    const myFrameSrc = isBoss ? STAFF_FRAMES.boss : (isMod ? STAFF_FRAMES.mod : '');

    // 1. PROFIL / LOBI AVATAR
    const lobbyAv = document.getElementById('lobbyAvatar');
    if (lobbyAv) {
      const wrap = ensureAvatarWrapper(lobbyAv, 'nkc-lobby-wrap');
      applyStaffFrame(wrap, myFrameSrc, 'nkc-lobby');
    }

    // 2. STOLICE U SOBI
    const mySeatIdx = (window.mySeatIndex !== undefined) ? window.mySeatIndex : (isBoss ? 0 : -1);
    const seats = document.querySelectorAll('#screenRoom .seat.filled');

    seats.forEach(seatEl => {
      const seatIdx = Number(seatEl.getAttribute('data-seat'));
      let fSrc = '';

      if (seatIdx === mySeatIdx) {
        fSrc = myFrameSrc;
      } else {
        const seatData = (window.roomSeatsData && window.roomSeatsData[seatIdx]) ? window.roomSeatsData[seatIdx] : null;
        if (seatData) {
          if (seatData.isBoss) fSrc = STAFF_FRAMES.boss;
          else if (seatData.isMod || seatData.role === 'mod') fSrc = STAFF_FRAMES.mod;
          else if (seatData.frame) fSrc = seatData.frame;
        }
      }

      const oldAppFrame = seatEl.querySelector('.vip-frame-img:not(.nkc-seat-frame)');
      if (oldAppFrame) oldAppFrame.style.display = 'none';

      let vipImg = seatEl.querySelector('.nkc-seat-frame');
      if (fSrc) {
        if (!vipImg) {
          vipImg = document.createElement('img');
          vipImg.className = 'nkc-live-frame nkc-seat-frame';
          seatEl.appendChild(vipImg);
        }
        if (vipImg.getAttribute('data-src') !== fSrc) {
          vipImg.src = fSrc;
          vipImg.setAttribute('data-src', fSrc);
        }
      } else if (vipImg) {
        vipImg.remove();
      }
    });
  }

  const roomObserver = new MutationObserver(() => {
    refreshStaffDecorations();
  });

  function startObserver() {
    const roomEl = document.getElementById('screenRoom');
    if (roomEl) {
      roomObserver.observe(roomEl, { childList: true, subtree: true });
    }
    refreshStaffDecorations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }
  setInterval(refreshStaffDecorations, 1200);
})();
