const SHOP_CATALOG = [
  { id: 'frame-boss', tab: 'frames', name: '👑 Carski BOSS Ram', img: 'frames/boss.webp', price: 0, desc: 'Ekskluzivni zlatni zmajev ram za BOSS nalog.' },
  { id: 'frame-mod', tab: 'frames', name: '🛡️ Moderator Ram', img: 'frames/mod.webp', price: 0, desc: 'Specijalni zaštitni ram za Moderatore kluba.' },

  { id: 'ring1', tab: 'eng', name: 'Plavi Safir', img: 'rings/ring1.jpg', price: 1500, desc: 'Verenički prsten sa plavim safirom.' },
  { id: 'ring2', tab: 'eng', name: 'Roze Kruna Srca', img: 'rings/ring2.jpg', price: 3000, desc: 'Prsten od roze zlata u obliku srca.' },
  { id: 'ring3', tab: 'eng', name: 'Kraljevski Smaragd', img: 'rings/ring3.jpg', price: 5000, desc: 'Zlatni verenički prsten sa smaragdom.' },
  { id: 'ring4', tab: 'eng', name: 'Carski Ametist', img: 'rings/ring4.jpg', price: 10000, desc: 'Brilijant sa duplim ametist okvirom.' },

  { id: 'ring5', tab: 'wed', name: 'Klasične Zlatne Burme', img: 'rings/ring5.jpg', price: 3000, desc: 'Zlatne burme sa gravurom ljubavi.' },
  { id: 'ring6', tab: 'wed', name: 'Platina i Roze Zlato', img: 'rings/ring6.jpg', price: 6000, desc: 'Burme od platine i roze zlata.' },
  { id: 'ring7', tab: 'wed', name: 'Dijamantske Safir Burme', img: 'rings/ring7.jpg', price: 12000, desc: 'Burme sa safirima i brilijantima.' },
  { id: 'ring8', tab: 'wed', name: 'Carske Rubin Burme', img: 'rings/ring8.jpg', price: 25000, desc: 'Kraljevske burme sa rubinima.' },
  { id: 'ring9', tab: 'wed', name: '👑 Neon Carske Burme', img: 'rings/ring9.jpg', price: 35000, desc: 'Ekskluzivne unikatne burme sa neon srcem.' },

  { id: 'pack-start', tab: 'coins', name: 'Start Paket', coinsAmount: 500, realPrice: '1.99 €', desc: 'Dopuni 500 novčića.' },
  { id: 'pack-vip', tab: 'coins', name: 'VIP Paket', coinsAmount: 2500, realPrice: '6.99 €', desc: 'Dopuni 2.500 novčića.' },
  { id: 'pack-boss', tab: 'coins', name: 'Mega Paket', coinsAmount: 10000, realPrice: '19.99 €', desc: 'Dopuni 10.000 novčića.' }
];

const STAFF_FRAMES = {
  boss: 'frames/boss.webp',
  mod: 'frames/mod.webp'
};

let shopCurrentTab = 'frames';
let weddingTargetUser = null;

function getShopUser() {
  let u = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : (window.currentUser || {});
  if (!u.uid || !u.email) {
    try {
      const raw = localStorage.getItem('nkc_permanent_session') || localStorage.getItem('nkc_saved_user') || '{}';
      u = Object.assign({}, JSON.parse(raw), u);
    } catch (e) {}
  }
  const isBoss = Boolean(u.email && u.email.toLowerCase() === 'dulecasper@gmail.com');
  u.isBoss = isBoss;
  if (isBoss) u.uid = 'boss_duki';
  return u;
}

function getSelectedFrameSrc(u) {
  if (!u || !u.uid) return '';
  const custom = localStorage.getItem('nkc_frame_' + u.uid);
  if (custom !== null) return custom;
  if (u.frame) return u.frame;
  if (u.isBoss || u.uid === 'boss_duki') return STAFF_FRAMES.boss;
  if (u.isMod || u.role === 'mod') return STAFF_FRAMES.mod;
  return '';
}

window.equipShopFrame = async function(frameSrc) {
  const u = getShopUser();
  if (!u || !u.uid) return;
  localStorage.setItem('nkc_frame_' + u.uid, frameSrc);
  u.frame = frameSrc;
  if (window.currentUser) window.currentUser.frame = frameSrc;

  const frameEl = document.getElementById('shop-preview-frame');
  if (frameEl) {
    if (frameSrc) {
      frameEl.src = frameSrc;
      frameEl.style.display = 'block';
    } else {
      frameEl.style.display = 'none';
    }
  }

  if (typeof DB_URL !== 'undefined') {
    fetch(DB_URL + '/players/' + u.uid + '/frame.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(frameSrc)
    }).catch(() => {});
  }

  renderFullShopGrid();
};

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

window.openFullShop = function(defaultTab) {
  const modal = document.getElementById('full-shop-modal');
  if (!modal) return;
  modal.style.display = 'flex';
  updateShopHeaderUI();

  ['shop', 'ranks', 'rings'].forEach(t => {
    const btn = document.getElementById('tab-btn-' + t);
    if (btn) {
      if (t === 'shop') {
        btn.style.display = 'inline-block';
        btn.textContent = '🖼️ Ramovi';
        btn.onclick = () => switchFullShopTab('frames');
      } else {
        btn.style.display = 'none';
      }
    }
  });

  const frameEl = document.getElementById('shop-preview-frame');
  const ringEl = document.getElementById('shop-preview-ring');
  const u = getShopUser();
  const activeFrame = getSelectedFrameSrc(u);

  if (frameEl) {
    if (activeFrame) {
      frameEl.src = activeFrame;
      frameEl.style.display = 'block';
    } else {
      frameEl.style.display = 'none';
    }
  }
  if (ringEl) ringEl.style.display = 'none';

  switchFullShopTab(defaultTab || 'frames');
};

window.closeFullShop = function() {
  const modal = document.getElementById('full-shop-modal');
  if (modal) modal.style.display = 'none';
  weddingTargetUser = null;
};

window.switchFullShopTab = function(tabName) {
  shopCurrentTab = tabName;
  const tabMap = { frames: 'tab-btn-shop', eng: 'tab-btn-eng', wed: 'tab-btn-wed', coins: 'tab-btn-coins' };
  Object.keys(tabMap).forEach(t => {
    const btn = document.getElementById(tabMap[t]);
    if (!btn) return;
    if (t === tabName) {
      btn.style.background = 'linear-gradient(135deg,#9333ea,#ec4899)';
      btn.style.color = '#fff';
      btn.style.border = 'none';
    } else {
      btn.style.background = '#1e113b';
      btn.style.color = t === 'coins' ? '#fde047' : '#d8b4fe';
      btn.style.border = '1px solid #581c87';
    }
  });
  renderFullShopGrid();
};

window.previewShopItem = function(itemId) {
  const item = SHOP_CATALOG.find(i => i.id === itemId);
  if (!item) return;

  const titleEl = document.getElementById('shop-preview-title');
  const descEl = document.getElementById('shop-preview-desc');
  const ringEl = document.getElementById('shop-preview-ring');
  const frameEl = document.getElementById('shop-preview-frame');

  if (item.tab === 'frames') {
    if (titleEl) titleEl.textContent = item.name;
    if (descEl) descEl.textContent = item.desc;
    if (frameEl) {
      frameEl.src = item.img;
      frameEl.style.display = 'block';
    }
  } else if (item.tab === 'coins') {
    if (titleEl) titleEl.textContent = item.name + ' (' + item.coinsAmount.toLocaleString() + ' novčića)';
    if (descEl) descEl.textContent = item.desc;
  } else {
    if (titleEl) titleEl.textContent = item.name;
    if (descEl) descEl.textContent = item.desc;
    if (ringEl && item.img) {
      ringEl.innerHTML = '<img src="' + item.img + '" style="width:46px;height:46px;object-fit:contain;mix-blend-mode:screen;border-radius:50%;">';
      ringEl.style.display = 'block';
    }
  }
};
function renderFullShopGrid() {
  const grid = document.getElementById('full-shop-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const u = getShopUser();
  const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
  const activeFrame = getSelectedFrameSrc(u);
  const ownedRings = JSON.parse(localStorage.getItem('nkc_owned_rings') || '{}');
  const items = SHOP_CATALOG.filter(i => i.tab === shopCurrentTab);

  items.forEach(item => {
    let visualHtml = '';
    let subHtml = '';
    let btnHtml = '';

    if (item.tab === 'frames') {
      visualHtml = '<div style="height:82px;width:82px;background:#120826;border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:4px;border:1px solid #581c87;"><img src="' + item.img + '" alt="' + item.name + '" style="width:76px;height:76px;object-fit:contain;"></div>';
      const isEquipped = (activeFrame === item.img);
      if (isEquipped) {
        btnHtml = '<button type="button" onclick="event.stopPropagation(); equipShopFrame(\'\')" style="width:100%;padding:6px;border:none;border-radius:8px;background:#16a34a;color:#fff;font-weight:900;font-size:11px;cursor:pointer;">✔ Postavljeno (Skini)</button>';
      } else {
        btnHtml = '<button type="button" onclick="event.stopPropagation(); equipShopFrame(\'' + item.img + '\')" style="width:100%;padding:6px;border:none;border-radius:8px;background:linear-gradient(135deg,#ec4899,#9333ea);color:#fff;font-weight:900;font-size:11px;cursor:pointer;">✨ Postavi ram</button>';
      }
    } else if (item.tab === 'coins') {
      visualHtml = '<div style="height:64px;display:flex;align-items:center;justify-content:center;font-size:38px;">💰</div>';
      subHtml = '<div style="font-size:13px;font-weight:900;color:#fde047;margin-bottom:8px;">🪙 ' + item.coinsAmount.toLocaleString() + ' novčića</div>';
      btnHtml = '<button type="button" onclick="event.stopPropagation(); buyCoinPackage(\'' + item.id + '\')" style="width:100%;padding:7px;border:none;border-radius:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:900;font-size:13px;cursor:pointer;">' + item.realPrice + '</button>';
    } else {
      visualHtml = '<div style="height:76px;width:76px;background:#000;border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:4px;border:1px solid #3b0764;"><img src="' + item.img + '" alt="' + item.name + '" style="width:68px;height:68px;object-fit:contain;mix-blend-mode:screen;"></div>';
      const isOwned = isBoss || Boolean(ownedRings[item.id]);

      if (item.tab === 'wed' && weddingTargetUser) {
        btnHtml = '<button type="button" onclick="event.stopPropagation(); completeWeddingWithRing(\'' + item.id + '\')" style="width:100%;padding:7px;border:none;border-radius:8px;background:linear-gradient(135deg,#ec4899,#f59e0b);color:#fff;font-weight:900;font-size:11px;cursor:pointer;">💒 Venčaj se</button>';
      } else if (isOwned) {
        btnHtml = '<button type="button" style="width:100%;padding:6px;border:none;border-radius:8px;background:#0ea5e9;color:#fff;font-weight:800;font-size:11px;">✔ U kolekciji</button>';
      } else {
        btnHtml = '<button type="button" onclick="event.stopPropagation(); buyRingItem(\'' + item.id + '\')" style="width:100%;padding:6px;border:none;border-radius:8px;background:linear-gradient(135deg,#f59e0b,#eab308);color:#111;font-weight:900;font-size:11px;cursor:pointer;">🪙 ' + item.price.toLocaleString() + '</button>';
      }
    }

    grid.innerHTML +=
      '<div onclick="previewShopItem(\'' + item.id + '\')" style="background:#1c1038;border:1.5px solid #581c87;border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;text-align:center;cursor:pointer;">' +
        visualHtml +
        '<div style="font-size:12px;font-weight:800;color:#f3e8ff;margin:4px 0;">' + item.name + '</div>' +
        subHtml +
        btnHtml +
      '</div>';
  });
}

window.buyRingItem = function(itemId) {
  const item = SHOP_CATALOG.find(i => i.id === itemId);
  const u = getShopUser();
  if (!item) return;

  const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
  const currentCoins = Number(u.coins) || 0;

  if (!isBoss && currentCoins < item.price) {
    alert('Nemate dovoljno novčića!');
    switchFullShopTab('coins');
    return;
  }

  if (!isBoss) {
    const newCoins = currentCoins - item.price;
    u.coins = newCoins;
    if (typeof currentUser !== 'undefined' && currentUser) currentUser.coins = newCoins;
    const lCoins = document.getElementById('lobbyCoins');
    const rCoins = document.getElementById('roomMyCoins');
    if (lCoins) lCoins.textContent = newCoins;
    if (rCoins) rCoins.textContent = newCoins;
    if (typeof DB_URL !== 'undefined' && u.uid) {
      fetch(DB_URL + '/players/' + u.uid + '.json', { method: 'PATCH', body: JSON.stringify({ coins: newCoins }) });
    }
  }

  const owned = JSON.parse(localStorage.getItem('nkc_owned_rings') || '{}');
  owned[item.id] = true;
  localStorage.setItem('nkc_owned_rings', JSON.stringify(owned));

  updateShopHeaderUI();
  renderFullShopGrid();
  alert('Kupili ste: ' + item.name + '!');
};

(function() {
  const style = document.createElement('style');
  style.textContent = `
    .nkc-avatar-wrap { position: relative !important; display: inline-flex !important; align-items: center; justify-content: center; overflow: visible !important; }
        #lobbyFrame, #lobbyFrame *, #lobbyAvatar, .nkc-lobby-wrap { border-radius: 14px !important; }

    .nkc-live-frame { position: absolute !important; top: 50% !important; left: 50% !important; width: 124% !important; height: 124% !important; max-width: none !important; max-height: none !important; transform: translate(-50%, -50%) !important; pointer-events: none !important; z-index: 15 !important; object-fit: contain !important; }
    #screenRoom .seat { width: 104px !important; height: 104px !important; min-height: 104px !important; max-height: 104px !important; margin: auto !important; overflow: visible !important; }
    #screenRoom .seat.filled img:not(.nkc-live-frame):not(.vip-frame-img) { width: 84% !important; height: 84% !important; border-radius: 14px !important; object-fit: cover !important; }
  `;
  document.head.appendChild(style);

  function refreshStaffDecorations() {
    const u = getShopUser();
    const myFrameSrc = getSelectedFrameSrc(u);
    const lobbyAv = document.getElementById('lobbyAvatar');
    if (!lobbyAv) return;

    let wrap = lobbyAv.parentElement;
    if (!wrap || !wrap.classList.contains('nkc-lobby-wrap')) {
      wrap = document.createElement('div');
      wrap.className = 'nkc-avatar-wrap nkc-lobby-wrap';
      wrap.style.width = (lobbyAv.offsetWidth || 168) + 'px';
      wrap.style.height = (lobbyAv.offsetHeight || 168) + 'px';
      lobbyAv.parentNode.insertBefore(wrap, lobbyAv);
      wrap.appendChild(lobbyAv);
    }

        const outerFrame = document.getElementById('lobbyFrame');
    let fImg = wrap.querySelector('.nkc-lobby-frame');
    if (!myFrameSrc) {
      if (fImg) fImg.remove();
      if (outerFrame) {
        outerFrame.style.border = '3px solid #fde047';
        outerFrame.style.boxShadow = '0 0 32px rgba(236,72,153,0.65)';
        outerFrame.style.background = '#1e1b4b';
      }
      lobbyAv.style.width = '100%';
      lobbyAv.style.height = '100%';
      lobbyAv.style.borderRadius = '25px';
      return;
    }

    if (outerFrame) {
      outerFrame.style.border = 'none';
      outerFrame.style.boxShadow = 'none';
      outerFrame.style.background = 'transparent';
    }
        lobbyAv.style.setProperty('width', '78%', 'important');
    lobbyAv.style.setProperty('height', '78%', 'important');
    lobbyAv.style.setProperty('border-radius', '14px', 'important');
    lobbyAv.style.setProperty('object-fit', 'cover', 'important');



    if (!fImg) {
      fImg = document.createElement('img');
      fImg.className = 'nkc-live-frame nkc-lobby-frame';
      wrap.appendChild(fImg);
    }
    if (!fImg.src.endsWith(myFrameSrc)) fImg.src = myFrameSrc;
  }

  setInterval(refreshStaffDecorations, 1000);
    // 3D rotacija oko svoje ose za SVA prstenja i burme + prikaz u uglu profilne slike
  const ringSpinStyle = document.createElement('style');
  ringSpinStyle.textContent = `
    @keyframes nkcRingSpin3D {
      0%   { transform: perspective(220px) rotateY(0deg) scale(1); }
      50%  { transform: perspective(220px) rotateY(180deg) scale(1.08); }
      100% { transform: perspective(220px) rotateY(360deg) scale(1); }
    }
    .nkc-spinning-ring,
    #shop-preview-ring img,
    #full-shop-grid img[src*="rings/"],
    #nkc-rel-badge img {
      animation: nkcRingSpin3D 3.6s linear infinite !important;
      transform-style: preserve-3d !important;
      mix-blend-mode: screen !important;
      filter: drop-shadow(0 0 8px rgba(236, 72, 153, 0.85)) !important;
    }
  `;
  document.head.appendChild(ringSpinStyle);

  function updateProfileRingBadge() {
    const u = getShopUser();
    const target = (typeof viewedProfileUser !== 'undefined') ? viewedProfileUser : null;
    const activeProfile = target || u;
    const rel = activeProfile && activeProfile.relationship ? activeProfile.relationship : null;

    const frameBox = document.getElementById('lobbyFrame');
    if (!frameBox) return;

    let cornerRing = document.getElementById('nkc-avatar-ring-badge');
    if (!rel || !rel.ringImg) {
      if (cornerRing) cornerRing.remove();
      return;
    }

    if (!cornerRing) {
      cornerRing = document.createElement('div');
      cornerRing.id = 'nkc-avatar-ring-badge';
      cornerRing.style.cssText = 'position:absolute;top:-10px;left:-10px;width:54px;height:54px;border-radius:50%;background:radial-gradient(circle,rgba(236,72,153,0.45) 0%,rgba(15,5,36,0.92) 72%);border:1.5px solid #fde047;display:flex;align-items:center;justify-content:center;z-index:25;box-shadow:0 0 14px rgba(236,72,153,0.75);pointer-events:none;';
      frameBox.parentElement.appendChild(cornerRing);
    }

    if (cornerRing.dataset.ringSrc !== rel.ringImg) {
      cornerRing.dataset.ringSrc = rel.ringImg;
      cornerRing.innerHTML = '<img src="' + rel.ringImg + '" class="nkc-spinning-ring" style="width:42px;height:42px;object-fit:contain;">';
    }
  }

  setInterval(updateProfileRingBadge, 1000);

})();
