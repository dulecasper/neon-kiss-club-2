const SHOP_CATALOG = [
  // EKSKLUZIVNI RAMOVI ZA PRODAVNICU
  { id: 'shop-tiger',  tab: 'shop',  name: 'Beli Tigar',     img: 'frames/shop-tiger.webp',  price: 1500, desc: 'Ekskluzivni ram belog tigra sa plavim plamenom.' },
  { id: 'shop-lion',   tab: 'shop',  name: 'Vatreni Lav',    img: 'frames/shop-lion.webp',   price: 2500, desc: 'Kraljevski zlatni lav sa vatrenim krilima.' },
  { id: 'shop-dragon', tab: 'shop',  name: 'Roze Zmajevi',   img: 'frames/shop-dragon.webp', price: 3500, desc: 'Zlatno-roze zmajevi za VIP stil.' },
  { id: 'shop-green',  tab: 'shop',  name: 'Smaragdni Plam', img: 'frames/shop-green.webp',  price: 4500, desc: 'Mistični smaragdni plamen sa ametistom.' },

  // RANGOVI PO NIVOIMA (povezano na vaš rankId 1-10 + VIP/Legend/Mystic/Boss)
  { id: 'lvl-1',  tab: 'ranks', name: 'Nivo 1', img: 'frames/lvl-1.webp',  reqRank: 1,  desc: 'Početni čelični ram (Rang 1).' },
  { id: 'lvl-2',  tab: 'ranks', name: 'Nivo 2', img: 'frames/lvl-2.webp',  reqRank: 2,  desc: 'Srebrni ram sa plavim kristalima (Rang 2).' },
  { id: 'lvl-3',  tab: 'ranks', name: 'Nivo 3', img: 'frames/lvl-3.webp',  reqRank: 3,  desc: 'Smaragdno-zlatni kristalni ram (Rang 3).' },
  { id: 'lvl-4',  tab: 'ranks', name: 'Nivo 4', img: 'frames/lvl-4.webp',  reqRank: 4,  desc: 'Ametist kristalni ram (Rang 4).' },
  { id: 'vip-1',  tab: 'ranks', name: 'VIP 1',  img: 'frames/vip-1.webp',  reqRank: 5,  desc: 'Zlatni lovorov VIP 1 ram (Rang 5).' },
  { id: 'vip-2',  tab: 'ranks', name: 'VIP 2',  img: 'frames/vip-2.webp',  reqRank: 6,  desc: 'Neonski opsidijan VIP 2 ram (Rang 6).' },
  { id: 'vip-3',  tab: 'ranks', name: 'VIP 3',  img: 'frames/vip-3.webp',  reqRank: 7,  desc: 'Vatreni VIP 3 ram (Rang 7).' },
  { id: 'vip-4',  tab: 'ranks', name: 'VIP 4',  img: 'frames/vip-4.webp',  reqRank: 8,  desc: 'Ledeno-kristalni VIP 4 ram (Rang 8).' },
  { id: 'vip-5',  tab: 'ranks', name: 'VIP 5',  img: 'frames/vip-5.webp',  reqRank: 9,  desc: 'Zmajski smaragdni VIP 5 ram (Rang 9).' },
  { id: 'vip-6',  tab: 'ranks', name: 'VIP 6',  img: 'frames/vip-6.webp',  reqRank: 10, desc: 'Nebeski krilati VIP 6 ram (Rang 10).' },
  { id: 'vip-7',  tab: 'ranks', name: 'VIP 7',  img: 'frames/vip-7.webp',  reqRank: 11, desc: 'Kraljevski feniks VIP 7 ram.' },
  { id: 'vip-8',  tab: 'ranks', name: 'VIP 8',  img: 'frames/vip-8.webp',  reqRank: 12, desc: 'Safirni krilati VIP 8 ram.' },
  { id: 'vip-9',  tab: 'ranks', name: 'VIP 9',  img: 'frames/vip-9.webp',  reqRank: 13, desc: 'Imperijalni zmajski VIP 9 ram.' },
  { id: 'vip-10', tab: 'ranks', name: 'VIP 10', img: 'frames/vip-10.webp', reqRank: 14, desc: 'Vrhovni kosmički VIP 10 ram.' },
  { id: 'legend', tab: 'ranks', name: 'LEGEND', img: 'frames/legend.webp', reqRank: 15, desc: 'Legendarni zlatni orao sa 5 zvezda.' },
  { id: 'mystic', tab: 'ranks', name: 'MYSTIC', img: 'frames/mystic.webp', reqRank: 16, desc: 'Najviši prestižni MYSTIC rang.' },
  { id: 'mod',    tab: 'ranks', name: 'MOD',    img: 'frames/mod.webp',    staff: 'mod',  desc: 'Ekskluzivni ram za Moderatore.' },
  { id: 'boss',   tab: 'ranks', name: 'BOSS',   img: 'frames/boss.webp',   staff: 'boss', desc: 'Vrhovni ram vlasnika igre.' },

  // PRSTENJE (SVG)
  {
    id: 'ring-purple',
    tab: 'rings',
    name: 'Ametist Dijamant',
    price: 2000,
    desc: 'Rotirajući ljubičasti dijamant u uglu rama.',
    svg: '<svg viewBox="0 0 100 100" width="54" height="54" xmlns="http://w3.org"><polygon points="28,15 72,15 92,38 8,38" fill="#a855f7" stroke="#e9d5ff" stroke-width="2"/><polygon points="8,38 50,90 92,38" fill="#6b21a8" stroke="#e9d5ff" stroke-width="2"/><circle cx="35" cy="32" r="4" fill="#ffffff"/></svg>'
  },
  {
    id: 'ring-gold',
    tab: 'rings',
    name: 'Kraljevski Rubin',
    price: 3500,
    desc: 'Vatreni rubin dijamant za VIP parove.',
    svg: '<svg viewBox="0 0 100 100" width="54" height="54" xmlns="http://w3.org"><polygon points="28,15 72,15 92,38 8,38" fill="#ef4444" stroke="#fde047" stroke-width="2"/><polygon points="8,38 50,90 92,38" fill="#991b1b" stroke="#fde047" stroke-width="2"/><circle cx="35" cy="32" r="4" fill="#ffffff"/></svg>'
  },

  // PAKETI NOVČIĆA
  { id: 'pack-start', tab: 'coins', name: 'Start Paket', coinsAmount: 500,   realPrice: '1.99 €',  desc: '500 virtuelnih novčića za šop.' },
  { id: 'pack-vip',   tab: 'coins', name: 'VIP Paket',   coinsAmount: 2500,  realPrice: '6.99 €',  desc: '2.500 novčića + bonus sjaj.' },
  { id: 'pack-boss',  tab: 'coins', name: 'Mega Paket',  coinsAmount: 10000, realPrice: '19.99 €', desc: '10.000 novčića za najskuplje ramove.' }
];

let shopCurrentTab = 'shop';

function getShopUser() {
  let u = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : {};
  if (!u.uid) {
    try { u = Object.assign({}, JSON.parse(localStorage.getItem('nkc_saved_user') || '{}'), u); } catch (e) {}
  }
  const lCoins = document.getElementById('lobbyCoins');
  const pageText = document.body.innerText || '';
  if ((lCoins && lCoins.textContent.includes('∞')) || pageText.includes('CARSKI BOSS')) {
    u.isBoss = true;
    if (!u.uid) u.uid = 'boss_duki';
  }
  const savedFrame = localStorage.getItem('nkc_my_active_frame');
  const savedRing = localStorage.getItem('nkc_my_active_ring');
  if (savedFrame) u.activeFrame = savedFrame;
  if (savedRing) u.activeRing = savedRing;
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

  const u = getShopUser();
  const frameEl = document.getElementById('shop-preview-frame');
  const ringEl = document.getElementById('shop-preview-ring');
  if (frameEl) frameEl.style.display = 'none';
  if (ringEl) ringEl.style.display = 'none';

  if (u.activeFrame) previewShopItem(u.activeFrame);
  if (u.activeRing) previewShopItem(u.activeRing);
  renderFullShopGrid();
};

window.closeFullShop = function() {
  const modal = document.getElementById('full-shop-modal');
  if (modal) modal.style.display = 'none';
};

window.switchFullShopTab = function(tabName) {
  shopCurrentTab = tabName;
  ['shop', 'ranks', 'rings', 'coins'].forEach(t => {
    const btn = document.getElementById('tab-btn-' + t);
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

  document.getElementById('shop-preview-title').textContent = item.name;
  document.getElementById('shop-preview-desc').textContent = item.desc;

  const frameEl = document.getElementById('shop-preview-frame');
  const ringEl = document.getElementById('shop-preview-ring');

  if (item.tab === 'rings' && ringEl) {
    ringEl.innerHTML = item.svg;
    ringEl.style.display = 'block';
  } else if (item.img && frameEl) {
    frameEl.src = item.img;
    frameEl.style.display = 'block';
  }
};
function renderFullShopGrid() {
  const grid = document.getElementById('full-shop-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const u = getShopUser();
  const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
  const isMod = Boolean(u.isMod || u.role === 'mod');
  const userRank = Number(u.rankId) || 1;
  const unlockedFrames = JSON.parse(localStorage.getItem('nkc_unlocked_frames') || '{"lvl-1":true}');
  const unlockedRings = JSON.parse(localStorage.getItem('nkc_unlocked_rings') || '{}');

  const items = SHOP_CATALOG.filter(i => i.tab === shopCurrentTab);

  items.forEach(item => {
    let visualHtml = '';
    if (item.tab === 'rings') {
      visualHtml = '<div style="height:68px;display:flex;align-items:center;justify-content:center;">' + item.svg + '</div>';
    } else if (item.tab === 'coins') {
      visualHtml = '<div style="height:68px;display:flex;align-items:center;justify-content:center;font-size:38px;">💰</div>';
    } else {
      visualHtml = '<img src="' + item.img + '" alt="' + item.name + '" style="width:68px;height:68px;object-fit:contain;">';
    }

    let btnHtml = '';
    if (item.tab === 'coins') {
      btnHtml = '<button type="button" onclick="event.stopPropagation(); buyCoinPackage(\'' + item.id + '\')" style="width:100%;padding:6px;border:none;border-radius:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:900;font-size:12px;cursor:pointer;">' + item.realPrice + '</button>';
    } else {
      const isRing = item.tab === 'rings';
      const isOwned = isBoss || (isRing
        ? Boolean(unlockedRings[item.id] || (u.unlockedRings && u.unlockedRings[item.id]))
        : Boolean(unlockedFrames[item.id] || (u.unlockedFrames && u.unlockedFrames[item.id])) ||
          (item.tab === 'ranks' && item.reqRank !== undefined && userRank >= item.reqRank) ||
          (item.staff === 'mod' && isMod));

      const isActive = isRing
        ? (u.activeRing === item.id)
        : (u.activeFrame === item.id);

      if (isActive) {
        btnHtml = '<button type="button" style="width:100%;padding:6px;border:none;border-radius:8px;background:#0ea5e9;color:#fff;font-weight:800;font-size:11px;">✔ Aktivno</button>';
      } else if (isOwned) {
        btnHtml = '<button type="button" onclick="event.stopPropagation(); equipFromShop(\'' + item.id + '\', ' + isRing + ')" style="width:100%;padding:6px;border:none;border-radius:8px;background:#3b82f6;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">Stavi</button>';
      } else if (item.price) {
        btnHtml = '<button type="button" onclick="event.stopPropagation(); buyFromShop(\'' + item.id + '\')" style="width:100%;padding:6px;border:none;border-radius:8px;background:linear-gradient(135deg,#f59e0b,#eab308);color:#111;font-weight:900;font-size:11px;cursor:pointer;">🪙 ' + item.price + '</button>';
      } else if (item.staff) {
        btnHtml = '<button type="button" style="width:100%;padding:6px;border:none;border-radius:8px;background:#2e1d52;color:#9ca3af;font-weight:700;font-size:11px;">🔒 Osoblje</button>';
      } else {
        btnHtml = '<button type="button" style="width:100%;padding:6px;border:none;border-radius:8px;background:#2e1d52;color:#9ca3af;font-weight:700;font-size:11px;">🔒 Rang ' + item.reqRank + '</button>';
      }
    }

    grid.innerHTML += '<div onclick="previewShopItem(\'' + item.id + '\')" style="background:#1c1038;border:1.5px solid #581c87;border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;text-align:center;cursor:pointer;">' + visualHtml + '<div style="font-size:12px;font-weight:800;color:#f3e8ff;margin:4px 0 6px;">' + item.name + '</div>' + btnHtml + '</div>';
  });
}

window.buyFromShop = async function(itemId) {
  const item = SHOP_CATALOG.find(i => i.id === itemId);
  const u = getShopUser();
  if (!item) return;

  const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
  const currentCoins = Number(u.coins) || 0;

  if (!isBoss && currentCoins < item.price) {
    alert('Nemate dovoljno novčića! Kliknite na + pored novčića da dopunite.');
    switchFullShopTab('coins');
    return;
  }

  const newCoins = isBoss ? currentCoins : (currentCoins - item.price);
  u.coins = newCoins;

  if (item.tab === 'rings') {
    const r = JSON.parse(localStorage.getItem('nkc_unlocked_rings') || '{}');
    r[item.id] = true;
    localStorage.setItem('nkc_unlocked_rings', JSON.stringify(r));
  } else {
    const f = JSON.parse(localStorage.getItem('nkc_unlocked_frames') || '{"lvl-1":true}');
    f[item.id] = true;
    localStorage.setItem('nkc_unlocked_frames', JSON.stringify(f));
  }

  const lCoins = document.getElementById('lobbyCoins');
  const rCoins = document.getElementById('roomMyCoins');
  if (!isBoss) {
    if (lCoins) lCoins.textContent = newCoins;
    if (rCoins) rCoins.textContent = newCoins;
  }

  updateShopHeaderUI();
  await equipFromShop(item.id, item.tab === 'rings');
};
window.equipFromShop = async function(itemId, isRing) {
  const u = getShopUser();
  const uid = u.uid || 'boss_duki';
  const item = SHOP_CATALOG.find(i => i.id === itemId);

  if (isRing) {
    localStorage.setItem('nkc_my_active_ring', itemId);
    u.activeRing = itemId;
  } else {
    localStorage.setItem('nkc_my_active_frame', itemId);
    u.activeFrame = itemId;
    if (item && item.img) {
      u.frame = item.img;
      localStorage.setItem('nkc_frame_' + uid, item.img);
    }
  }

  if (typeof currentUser !== 'undefined' && currentUser) {
    if (isRing) currentUser.activeRing = itemId;
    else {
      currentUser.activeFrame = itemId;
      if (item && item.img) currentUser.frame = item.img;
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem('nkc_saved_user') || '{}');
    if (isRing) saved.activeRing = itemId;
    else {
      saved.activeFrame = itemId;
      if (item && item.img) saved.frame = item.img;
    }
    localStorage.setItem('nkc_saved_user', JSON.stringify(saved));
  } catch (e) {}

  previewShopItem(itemId);
  renderFullShopGrid();

  if (typeof DB_URL !== 'undefined') {
    const patchObj = isRing ? { activeRing: itemId } : { activeFrame: itemId, frame: item ? item.img : '' };
    try {
      await fetch(DB_URL + '/players/' + uid + '.json', {
        method: 'PATCH',
        body: JSON.stringify(patchObj)
      });
      const seatIdx = (window.mySeatIndex !== undefined) ? window.mySeatIndex : (u.isBoss ? 0 : -1);
      if (!isRing && item && item.img && seatIdx !== -1) {
        await fetch(DB_URL + '/room1/seats/' + seatIdx + '/frame.json', {
          method: 'PUT',
          body: JSON.stringify(item.img)
        });
      }
    } catch (err) {}
  }
};

(function() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes nkcRingSpin {
      0% { transform: perspective(140px) rotateY(0deg) rotate(12deg); filter: drop-shadow(0 0 5px #a855f7); }
      50% { transform: perspective(140px) rotateY(180deg) rotate(12deg) scale(1.12); filter: drop-shadow(0 0 10px #fde047); }
      100% { transform: perspective(140px) rotateY(360deg) rotate(12deg); filter: drop-shadow(0 0 5px #a855f7); }
    }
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
      width: 118% !important;
      height: 118% !important;
      max-width: none !important;
      max-height: none !important;
      transform: translate(-50%, -50%) !important;
      pointer-events: none !important;
      z-index: 15 !important;
      object-fit: contain !important;
    }
    .nkc-live-ring {
      position: absolute !important;
      top: -12px !important;
      right: -12px !important;
      width: 34px !important;
      height: 34px !important;
      z-index: 20 !important;
      pointer-events: none !important;
      animation: nkcRingSpin 4s infinite linear;
    }
    .nkc-live-ring svg {
      width: 100% !important;
      height: 100% !important;
      display: block;
    }
    #screenRoom .seat {
      overflow: visible !important;
    }
  `;
  document.head.appendChild(style);
  
    const seatFixStyle = document.createElement('style');
  seatFixStyle.textContent = `
    #screenRoom .seat {
      aspect-ratio: 1 / 1 !important;
      width: 100% !important;
      height: auto !important;
      max-width: 92px !important;
      margin: auto !important;
      border-radius: 16px !important;
      overflow: visible !important;
    }
    #screenRoom .seat.filled img:not(.nkc-live-frame):not(.vip-frame-img) {
      width: 86% !important;
      height: 86% !important;
      border-radius: 14px !important;
      object-fit: cover !important;
    }
    #screenRoom .seat.filled .nkc-live-frame {
      width: 122% !important;
      height: 122% !important;
    }
  `;
  document.head.appendChild(seatFixStyle);

  

  function getCleanRingSvg(svgStr) {
    if (!svgStr) return '';
    return svgStr.replace('xmlns="http://w3.org"', 'xmlns="http://w3.org"');
  }

  function ensureAvatarWrapper(imgEl, wrapClass) {
    if (!imgEl) return null;
    if (imgEl.parentElement && imgEl.parentElement.classList.contains(wrapClass)) {
      return imgEl.parentElement;
    }
    const wrap = document.createElement('div');
    wrap.className = 'nkc-avatar-wrap ' + wrapClass;
    wrap.style.width = (imgEl.offsetWidth || 64) + 'px';
    wrap.style.height = (imgEl.offsetHeight || 64) + 'px';
    imgEl.parentNode.insertBefore(wrap, imgEl);
    wrap.appendChild(imgEl);
    return wrap;
  }

  function applyDecorations(targetContainer, frameSrc, ringSvg, prefix) {
    if (!targetContainer) return;

    let fImg = targetContainer.querySelector('.' + prefix + '-frame');
    if (frameSrc) {
      if (!fImg) {
        fImg = document.createElement('img');
        fImg.className = 'nkc-live-frame ' + prefix + '-frame vip-frame-img';
        targetContainer.appendChild(fImg);
      }
      if (!fImg.src.endsWith(frameSrc)) fImg.src = frameSrc;
    } else if (fImg) {
      fImg.remove();
    }

    let rDiv = targetContainer.querySelector('.' + prefix + '-ring');
    if (ringSvg) {
      if (!rDiv) {
        rDiv = document.createElement('div');
        rDiv.className = 'nkc-live-ring ' + prefix + '-ring';
        targetContainer.appendChild(rDiv);
      }
      const clean = getCleanRingSvg(ringSvg);
      if (rDiv.innerHTML !== clean) rDiv.innerHTML = clean;
    } else if (rDiv) {
      rDiv.remove();
    }
  }

      function refreshDecorations() {
    const u = getShopUser();
    const activeF = localStorage.getItem('nkc_my_active_frame') || u.activeFrame;
    const activeR = localStorage.getItem('nkc_my_active_ring') || u.activeRing;
    const frameItem = SHOP_CATALOG.find(i => i.id === activeF);
    const ringItem = SHOP_CATALOG.find(i => i.id === activeR);

    // 1. LOBI AVATAR
    const lobbyAv = document.getElementById('lobbyAvatar');
    if (lobbyAv) {
      const wrap = ensureAvatarWrapper(lobbyAv, 'nkc-lobby-wrap');
      applyDecorations(wrap, frameItem ? frameItem.img : '', ringItem ? ringItem.svg : '', 'nkc-lobby');
    }

    // 2. STOLICE U SOBI
    const mySeatIdx = (window.mySeatIndex !== undefined) ? window.mySeatIndex : (u.isBoss ? 0 : -1);
    const seats = document.querySelectorAll('#screenRoom .seat.filled');

    seats.forEach(seatEl => {
      const seatIdx = Number(seatEl.getAttribute('data-seat'));
            // Direktno pregazi sve stilove iz index.html i style.css
      seatEl.style.setProperty('width', '86px', 'important');
      seatEl.style.setProperty('height', '86px', 'important');
      seatEl.style.setProperty('min-height', '86px', 'important');
      seatEl.style.setProperty('max-height', '86px', 'important');
      seatEl.style.setProperty('margin', 'auto', 'important');
      seatEl.style.setProperty('align-self', 'center', 'important');
      seatEl.style.setProperty('justify-self', 'center', 'important');
      seatEl.style.setProperty('overflow', 'visible', 'important');

      const avImg = seatEl.querySelector('img:not(.nkc-live-frame):not(.vip-frame-img)');
      if (avImg) {
        avImg.style.setProperty('width', '84%', 'important');
        avImg.style.setProperty('height', '84%', 'important');
        avImg.style.setProperty('border-radius', '14px', 'important');
        avImg.style.setProperty('object-fit', 'cover', 'important');
      }

      let fSrc = '';
      let rSvg = '';
      let ringKey = '';

      if (seatIdx === mySeatIdx) {
        fSrc = frameItem ? frameItem.img : '';
        rSvg = ringItem ? ringItem.svg : '';
        ringKey = activeR || '';
      } else {
        const seatData = (window.roomSeatsData && window.roomSeatsData[seatIdx]) ? window.roomSeatsData[seatIdx] : null;
        fSrc = seatData && seatData.frame ? seatData.frame : '';
        const otherRingObj = seatData && seatData.activeRing ? SHOP_CATALOG.find(i => i.id === seatData.activeRing) : null;
        rSvg = otherRingObj ? otherRingObj.svg : '';
        ringKey = seatData && seatData.activeRing ? seatData.activeRing : '';
      }

      // Sakrij eventualni dupli ram koji app.js sam ubacuje da ne bi treptali jedan preko drugog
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

      let seatRing = seatEl.querySelector('.nkc-seat-ring');
      if (rSvg) {
        if (!seatRing) {
          seatRing = document.createElement('div');
          seatRing.className = 'nkc-live-ring nkc-seat-ring';
          seatEl.appendChild(seatRing);
        }
        if (seatRing.getAttribute('data-ring') !== ringKey) {
          seatRing.innerHTML = getCleanRingSvg(rSvg);
          seatRing.setAttribute('data-ring', ringKey);
        }
      } else if (seatRing) {
        seatRing.remove();
      }
    });
  }

  // Trenutni posmatrač: vraća ram u 0ms čim app.js osveži sobu (nema blinkanja!)
  const roomObserver = new MutationObserver(() => {
    refreshDecorations();
  });

  function startObserver() {
    const roomEl = document.getElementById('screenRoom');
    if (roomEl) {
      roomObserver.observe(roomEl, { childList: true, subtree: true });
    }
    refreshDecorations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }
  setInterval(refreshDecorations, 1000);
})();
// Dodatak za dijamante i velike kocke (104x104)
(function() {
  const am = SHOP_CATALOG.find(i => i.id === 'ring-purple');
  if (am) {
    am.svg = '<svg viewBox="0 0 100 100" width="58" height="58" xmlns="http://w3.org"><ellipse cx="50" cy="74" rx="22" ry="15" fill="none" stroke="#e2e8f0" stroke-width="6"/><polygon points="28,12 72,12 90,32 10,32" fill="#c084fc" stroke="#f3e8ff" stroke-width="1.5"/><polygon points="10,32 90,32 50,64" fill="#6b21a8" stroke="#f3e8ff" stroke-width="1.5"/><polygon points="26,32 74,32 50,64" fill="#9333ea"/><polygon points="34,12 66,12 74,32 26,32" fill="#e9d5ff" opacity="0.6"/><polygon points="24,18 27,23 32,26 27,29 24,34 21,29 16,26 21,23" fill="#ffffff"/></svg>';
  }
  const rb = SHOP_CATALOG.find(i => i.id === 'ring-gold');
  if (rb) {
    rb.svg = '<svg viewBox="0 0 100 100" width="58" height="58" xmlns="http://w3.org"><ellipse cx="50" cy="74" rx="22" ry="15" fill="none" stroke="#fde047" stroke-width="6"/><polygon points="28,12 72,12 90,32 10,32" fill="#f87171" stroke="#fef08a" stroke-width="1.5"/><polygon points="10,32 90,32 50,64" fill="#991b1b" stroke="#fde047" stroke-width="1.5"/><polygon points="26,32 74,32 50,64" fill="#dc2626"/><polygon points="34,12 66,12 74,32 26,32" fill="#fecaca" opacity="0.6"/><polygon points="72,16 75,21 80,24 75,27 72,32 69,27 64,24 69,21" fill="#ffffff"/></svg>';
  }

  setInterval(() => {
    document.querySelectorAll('#screenRoom .seat').forEach(s => {
      s.style.setProperty('width', '104px', 'important');
      s.style.setProperty('height', '104px', 'important');
      s.style.setProperty('min-height', '104px', 'important');
      s.style.setProperty('max-height', '104px', 'important');
      s.style.setProperty('margin', 'auto', 'important');
      s.style.setProperty('align-self', 'center', 'important');
      s.style.setProperty('justify-self', 'center', 'important');
    });
  }, 300);
})();
(function() {
  const noFlicker = document.createElement('style');
  noFlicker.textContent = `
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
    .nkc-live-frame, .nkc-live-ring {
      transition: none !important;
    }
  `;
  document.head.appendChild(noFlicker);
})();
(function() {
  // 1. Zaustavi sve stare petlje koje izazivaju treptanje
  const maxId = window.setInterval(() => {}, 99999);
  for (let i = 1; i <= maxId; i++) {
    window.clearInterval(i);
  }

  // 2. Umiri animaciju prstena i zakucaj veličinu kocke bez treptanja
  const calmStyle = document.createElement('style');
  calmStyle.textContent = `
    @keyframes nkcGentleGlow {
      0%, 100% { transform: rotate(12deg) scale(1); filter: drop-shadow(0 0 4px #c084fc); }
      50% { transform: rotate(12deg) scale(1.06); filter: drop-shadow(0 0 8px #fde047); }
    }
    .nkc-live-ring {
      animation: nkcGentleGlow 4s ease-in-out infinite !important;
      will-change: transform !important;
    }
    .nkc-live-frame {
      animation: none !important;
      transition: none !important;
    }
    #screenRoom .seat {
      width: 104px !important;
      height: 104px !important;
      min-height: 104px !important;
      max-height: 104px !important;
      margin: auto !important;
      overflow: visible !important;
    }
  `;
  document.head.appendChild(calmStyle);
})();
(function() {
  function fixAllSeatsOnce() {
    document.querySelectorAll('#screenRoom .seat').forEach(s => {
      if (s.style.width !== '104px' || s.style.height !== '104px') {
        s.style.setProperty('width', '104px', 'important');
        s.style.setProperty('height', '104px', 'important');
        s.style.setProperty('min-height', '104px', 'important');
        s.style.setProperty('max-height', '104px', 'important');
        s.style.setProperty('margin', 'auto', 'important');
        s.style.setProperty('align-self', 'center', 'important');
        s.style.setProperty('justify-self', 'center', 'important');
        s.style.setProperty('overflow', 'visible', 'important');
      }
    });
  }
  fixAllSeatsOnce();
  setInterval(fixAllSeatsOnce, 1500);
})();

    



