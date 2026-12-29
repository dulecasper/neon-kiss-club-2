const SHOP_CATALOG = [
  // EKSKLUZIVNI RAMOVI ZA PRODAVNICU
  { id: 'shop-tiger',  tab: 'shop',  name: 'Beli Tigar',     img: 'frames/shop-tiger.webp',  price: 1500, desc: 'Ekskluzivni ram belog tigra sa plavim plamenom.' },
  { id: 'shop-lion',   tab: 'shop',  name: 'Vatreni Lav',    img: 'frames/shop-lion.webp',   price: 2500, desc: 'Kraljevski zlatni lav sa vatrenim krilima.' },
  { id: 'shop-dragon', tab: 'shop',  name: 'Roze Zmajevi',   img: 'frames/shop-dragon.webp', price: 3500, desc: 'Zlatno-roze zmajevi za VIP stil.' },
  { id: 'shop-green',  tab: 'shop',  name: 'Smaragdni Plam', img: 'frames/shop-green.webp',  price: 4500, desc: 'Mistični smaragdni plamen sa ametistom.' },

  // RANGOVI PO NIVOIMA
  { id: 'lvl-1',  tab: 'ranks', name: 'Nivo 1', img: 'frames/lvl-1.webp',  reqXp: 0,      desc: 'Početni čelični ram.' },
  { id: 'lvl-2',  tab: 'ranks', name: 'Nivo 2', img: 'frames/lvl-2.webp',  reqXp: 200,    desc: 'Srebrni ram sa plavim kristalima.' },
  { id: 'lvl-3',  tab: 'ranks', name: 'Nivo 3', img: 'frames/lvl-3.webp',  reqXp: 500,    desc: 'Smaragdno-zlatni kristalni ram.' },
  { id: 'lvl-4',  tab: 'ranks', name: 'Nivo 4', img: 'frames/lvl-4.webp',  reqXp: 1000,   desc: 'Ametist kristalni ram.' },
  { id: 'vip-1',  tab: 'ranks', name: 'VIP 1',  img: 'frames/vip-1.webp',  reqXp: 2000,   desc: 'Zlatni lovorov VIP 1 ram.' },
  { id: 'vip-2',  tab: 'ranks', name: 'VIP 2',  img: 'frames/vip-2.webp',  reqXp: 3500,   desc: 'Neonski opsidijan VIP 2 ram.' },
  { id: 'vip-3',  tab: 'ranks', name: 'VIP 3',  img: 'frames/vip-3.webp',  reqXp: 5500,   desc: 'Vatreni VIP 3 ram.' },
  { id: 'vip-4',  tab: 'ranks', name: 'VIP 4',  img: 'frames/vip-4.webp',  reqXp: 8000,   desc: 'Ledeno-kristalni VIP 4 ram.' },
  { id: 'vip-5',  tab: 'ranks', name: 'VIP 5',  img: 'frames/vip-5.webp',  reqXp: 11000,  desc: 'Zmajski smaragdni VIP 5 ram.' },
  { id: 'vip-6',  tab: 'ranks', name: 'VIP 6',  img: 'frames/vip-6.webp',  reqXp: 15000,  desc: 'Nebeski krilati VIP 6 ram.' },
  { id: 'vip-7',  tab: 'ranks', name: 'VIP 7',  img: 'frames/vip-7.webp',  reqXp: 20000,  desc: 'Kraljevski feniks VIP 7 ram.' },
  { id: 'vip-8',  tab: 'ranks', name: 'VIP 8',  img: 'frames/vip-8.webp',  reqXp: 27000,  desc: 'Safirni krilati VIP 8 ram.' },
  { id: 'vip-9',  tab: 'ranks', name: 'VIP 9',  img: 'frames/vip-9.webp',  reqXp: 35000,  desc: 'Imperijalni zmajski VIP 9 ram.' },
  { id: 'vip-10', tab: 'ranks', name: 'VIP 10', img: 'frames/vip-10.webp', reqXp: 45000,  desc: 'Vrhovni kosmički VIP 10 ram.' },
  { id: 'legend', tab: 'ranks', name: 'LEGEND', img: 'frames/legend.webp', reqXp: 75000,  desc: 'Legendarni zlatni orao sa 5 zvezda.' },
  { id: 'mystic', tab: 'ranks', name: 'MYSTIC', img: 'frames/mystic.webp', reqXp: 120000, desc: 'Najviši prestižni MYSTIC rang.' },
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
let shopUser = null;
let shopUid = null;

window.addEventListener('load', () => {
  try {
    const fbAuth = window.auth || firebase.auth();
    const fbDb = window.db || firebase.database();

    fbAuth.onAuthStateChanged((user) => {
      if (!user) return;
      shopUid = user.uid;

              const syncWalletFromProfile = () => {
      const pageText = document.body.innerText || '';
      const isBossAccount = pageText.includes('CARSKI BOSS') || (shopUser && (shopUser.role === 'boss' || shopUser.name === 'BOSS'));
      
      const walletEl = document.getElementById('shop-wallet-amount');
      if (walletEl) {
        if (isBossAccount) {
          walletEl.textContent = '∞';
        } else if (shopUser && shopUser.coins !== undefined) {
          walletEl.textContent = shopUser.coins.toLocaleString();
        }
      }
      if (isBossAccount) {
        shopUser = Object.assign({}, shopUser, { role: 'boss', coins: 999999999 });
      }
    };

    syncWalletFromProfile();
    fbDb.ref('users/' + shopUid).on('value', (snap) => {
      if (snap.exists()) shopUser = Object.assign({}, shopUser, snap.val());
      syncWalletFromProfile();



        const previewAvatar = document.getElementById('shop-preview-avatar');
        if (previewAvatar && (shopUser.photoURL || shopUser.avatar)) {
          previewAvatar.src = shopUser.photoURL || shopUser.avatar;
        }

        const modal = document.getElementById('full-shop-modal');
        if (modal && modal.style.display === 'flex') {
          renderFullShopGrid();
        }
      });
    });
  } catch (err) {
    console.log('Shop Firebase čekanje:', err);
  }
});


window.openFullShop = function() {
  const modal = document.getElementById('full-shop-modal');
  if (!modal) return;
  modal.style.display = 'flex';

  if (shopUser && shopUser.activeFrame) {
    const activeItem = SHOP_CATALOG.find(i => i.id === shopUser.activeFrame);
    if (activeItem) previewShopItem(activeItem.id);
  }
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

  if (item.tab === 'rings') {
    ringEl.innerHTML = item.svg;
    ringEl.style.display = 'block';
  } else if (item.img) {
    frameEl.src = item.img;
    frameEl.style.display = 'block';
  }
};
function renderFullShopGrid() {
  const grid = document.getElementById('full-shop-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const userXp = (shopUser && (shopUser.xp || shopUser.points)) || 0;
  const userRole = (shopUser && shopUser.role) || 'player';
  const unlockedFrames = (shopUser && shopUser.unlockedFrames) || { 'lvl-1': true };
  const unlockedRings = (shopUser && shopUser.unlockedRings) || {};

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
      const isOwned = isRing
        ? Boolean(unlockedRings[item.id])
        : Boolean(unlockedFrames[item.id]) ||
          (item.tab === 'ranks' && item.reqXp !== undefined && userXp >= item.reqXp) ||
          (item.staff && userRole === item.staff) ||
          userRole === 'boss';

      const isActive = isRing
        ? (shopUser && shopUser.activeRing === item.id)
        : (shopUser && shopUser.activeFrame === item.id);

      if (isActive) {
        btnHtml = '<button type="button" style="width:100%;padding:6px;border:none;border-radius:8px;background:#0ea5e9;color:#fff;font-weight:800;font-size:11px;">✔ Aktivno</button>';
      } else if (isOwned) {
        btnHtml = '<button type="button" onclick="event.stopPropagation(); equipFromShop(\'' + item.id + '\', ' + isRing + ')" style="width:100%;padding:6px;border:none;border-radius:8px;background:#3b82f6;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">Stavi</button>';
      } else if (item.price) {
        btnHtml = '<button type="button" onclick="event.stopPropagation(); buyFromShop(\'' + item.id + '\')" style="width:100%;padding:6px;border:none;border-radius:8px;background:linear-gradient(135deg,#f59e0b,#eab308);color:#111;font-weight:900;font-size:11px;cursor:pointer;">🪙 ' + item.price + '</button>';
      } else if (item.staff) {
        btnHtml = '<button type="button" style="width:100%;padding:6px;border:none;border-radius:8px;background:#2e1d52;color:#9ca3af;font-weight:700;font-size:11px;">🔒 Osoblje</button>';
      } else {
        btnHtml = '<button type="button" style="width:100%;padding:6px;border:none;border-radius:8px;background:#2e1d52;color:#9ca3af;font-weight:700;font-size:11px;">🔒 ' + item.reqXp + ' poena</button>';
      }
    }

    grid.innerHTML += '<div onclick="previewShopItem(\'' + item.id + '\')" style="background:#1c1038;border:1.5px solid #581c87;border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;text-align:center;cursor:pointer;">' + visualHtml + '<div style="font-size:12px;font-weight:800;color:#f3e8ff;margin:4px 0 6px;">' + item.name + '</div>' + btnHtml + '</div>';
  });
}

window.buyFromShop = function(itemId) {
  const item = SHOP_CATALOG.find(i => i.id === itemId);
  if (!item || !shopUid) return;

  const currentCoins = (shopUser && shopUser.coins) || 0;
  if (currentCoins < item.price) {
    alert('Nemate dovoljno novčića! Kliknite na + pored novčića da dopunite.');
    switchFullShopTab('coins');
    return;
  }

  db.ref('users/' + shopUid).transaction((user) => {
    if (!user) return user;
    if ((user.coins || 0) < item.price) return;
    user.coins -= item.price;

    if (item.tab === 'rings') {
      if (!user.unlockedRings) user.unlockedRings = {};
      user.unlockedRings[item.id] = true;
      user.activeRing = item.id;
    } else {
      if (!user.unlockedFrames) user.unlockedFrames = {};
      user.unlockedFrames[item.id] = true;
      user.activeFrame = item.id;
    }
    return user;
  });
};

window.equipFromShop = function(itemId, isRing) {
  if (!shopUid) return;
  const field = isRing ? 'activeRing' : 'activeFrame';
  db.ref('users/' + shopUid + '/' + field).set(itemId);
  previewShopItem(itemId);
};

window.buyCoinPackage = function(packId) {
  const pack = SHOP_CATALOG.find(i => i.id === packId);
  if (!pack) return;
  alert('Odabrali ste ' + pack.name + ' (' + pack.coinsAmount + ' novčića za ' + pack.realPrice + '). Ovde povezujemo plaćanje!');
};
