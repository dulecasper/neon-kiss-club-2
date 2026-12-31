const SHOP_CATALOG = [
  { id: 'ring1', tab: 'eng', name: 'Plavi Safir', img: 'rings/ring1.jpg', price: 1500, desc: 'Verenički prsten sa plavim safirom.' },
  { id: 'ring2', tab: 'eng', name: 'Roze Kruna Srca', img: 'rings/ring2.jpg', price: 3000, desc: 'Prsten od roze zlata u obliku srca.' },
  { id: 'ring3', tab: 'eng', name: 'Kraljevski Smaragd', img: 'rings/ring3.jpg', price: 5000, desc: 'Zlatni verenički prsten sa smaragdom.' },
  { id: 'ring4', tab: 'eng', name: 'Carski Ametist', img: 'rings/ring4.jpg', price: 10000, desc: 'Brilijant sa duplim ametist okvirom.' },

  { id: 'ring5', tab: 'wed', name: 'Klasične Zlatne Burme', img: 'rings/ring5.jpg', price: 3000, desc: 'Zlatne burme sa gravurom ljubavi.' },
  { id: 'ring6', tab: 'wed', name: 'Platina i Roze Zlato', img: 'rings/ring6.jpg', price: 6000, desc: 'Burme od platine i roze zlata.' },
  { id: 'ring7', tab: 'wed', name: 'Dijamantske Safir Burme', img: 'rings/ring7.jpg', price: 12000, desc: 'Burme sa safirima i brilijantima.' },
  { id: 'ring8', tab: 'wed', name: 'Carske Rubin Burme', img: 'rings/ring8.jpg', price: 25000, desc: 'Kraljevske burme sa rubinima.' },

  { id: 'pack-start', tab: 'coins', name: 'Start Paket', coinsAmount: 500, realPrice: '1.99 €', desc: 'Dopuni 500 novčića.' },
  { id: 'pack-vip', tab: 'coins', name: 'VIP Paket', coinsAmount: 2500, realPrice: '6.99 €', desc: 'Dopuni 2.500 novčića.' },
  { id: 'pack-boss', tab: 'coins', name: 'Mega Paket', coinsAmount: 10000, realPrice: '19.99 €', desc: 'Dopuni 10.000 novčića.' }
];

const STAFF_FRAMES = {
  boss: 'frames/boss.webp',
  mod: 'frames/mod.webp'
};

let shopCurrentTab = 'eng';
let weddingTargetUser = null;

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
window.openFullShop = function(defaultTab) {
  const modal = document.getElementById('full-shop-modal');
  if (!modal) return;
  modal.style.display = 'flex';
  updateShopHeaderUI();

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

  switchFullShopTab(defaultTab || 'eng');
};

window.closeFullShop = function() {
  const modal = document.getElementById('full-shop-modal');
  if (modal) modal.style.display = 'none';
  weddingTargetUser = null;
};

window.switchFullShopTab = function(tabName) {
  shopCurrentTab = tabName;
  ['eng', 'wed', 'coins'].forEach(t => {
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

  const titleEl = document.getElementById('shop-preview-title');
  const descEl = document.getElementById('shop-preview-desc');
  const ringEl = document.getElementById('shop-preview-ring');

  if (item.tab === 'coins') {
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
  const ownedRings = JSON.parse(localStorage.getItem('nkc_owned_rings') || '{}');
  const items = SHOP_CATALOG.filter(i => i.tab === shopCurrentTab);

  items.forEach(item => {
    let visualHtml = '';
    let subHtml = '';
    let btnHtml = '';

    if (item.tab === 'coins') {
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
window.proposeToViewedUser = async function() {
  const u = getShopUser();
  const target = (typeof viewedProfileUser !== 'undefined') ? viewedProfileUser : null;
  if (!u || !u.uid || !target || !target.uid || u.uid === target.uid) return;

  const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
  const owned = JSON.parse(localStorage.getItem('nkc_owned_rings') || '{}');
  const availableEngRings = SHOP_CATALOG.filter(i => i.tab === 'eng' && (isBoss || owned[i.id]));

  if (availableEngRings.length === 0) {
    alert('Prvo morate kupiti verenički prsten u Prodavnici!');
    openFullShop('eng');
    return;
  }

  let msg = 'Izaberi broj vereničkog prstena za prosidbu (' + target.name + '):\n';
  availableEngRings.forEach((r, idx) => {
    msg += (idx + 1) + '. ' + r.name + '\n';
  });
  const choice = prompt(msg, '1');
  if (!choice) return;
  const chosenRing = availableEngRings[Number(choice) - 1] || availableEngRings[0];

  if (typeof DB_URL !== 'undefined') {
    await fetch(DB_URL + '/proposals/' + target.uid + '.json', {
      method: 'PUT',
      body: JSON.stringify({
        fromUid: u.uid,
        fromName: u.name || 'Igrač',
        fromGender: u.gender || 'M',
        ringId: chosenRing.id,
        ringName: chosenRing.name,
        ringImg: chosenRing.img,
        ts: Date.now()
      })
    });
    alert('💍 Poslali ste prosidbu članu ' + target.name + ' sa prstenom: ' + chosenRing.name + '!');
  }
};

window.startWeddingFromProfile = function() {
  const target = (typeof viewedProfileUser !== 'undefined') ? viewedProfileUser : null;
  if (!target) return;
  weddingTargetUser = target;
  openFullShop('wed');
  setTimeout(() => {
    alert('💒 Izaberi svadbene burme za venčanje sa ' + target.name + '!');
  }, 200);
};

window.completeWeddingWithRing = async function(ringId) {
  const item = SHOP_CATALOG.find(i => i.id === ringId);
  const u = getShopUser();
  const target = weddingTargetUser;
  if (!item || !u || !target) return;

  const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
  const currentCoins = Number(u.coins) || 0;
  const owned = JSON.parse(localStorage.getItem('nkc_owned_rings') || '{}');

  if (!isBoss && !owned[item.id] && currentCoins < item.price) {
    alert('Nemate dovoljno novčića za ove svadbene burme!');
    switchFullShopTab('coins');
    return;
  }

  if (!isBoss && !owned[item.id]) {
    const newCoins = currentCoins - item.price;
    u.coins = newCoins;
    if (typeof currentUser !== 'undefined' && currentUser) currentUser.coins = newCoins;
    const lCoins = document.getElementById('lobbyCoins');
    const rCoins = document.getElementById('roomMyCoins');
    if (lCoins) lCoins.textContent = newCoins;
    if (rCoins) rCoins.textContent = newCoins;
    await fetch(DB_URL + '/players/' + u.uid + '.json', { method: 'PATCH', body: JSON.stringify({ coins: newCoins }) });
  }

  owned[item.id] = true;
  localStorage.setItem('nkc_owned_rings', JSON.stringify(owned));

  const wedData = { status: 'married', partnerUid: target.uid, partnerName: target.name, ringId: item.id, ringName: item.name, ringImg: item.img, date: Date.now() };
  const partnerWedData = { status: 'married', partnerUid: u.uid, partnerName: u.name, ringId: item.id, ringName: item.name, ringImg: item.img, date: Date.now() };

  if (typeof DB_URL !== 'undefined') {
    await fetch(DB_URL + '/players/' + u.uid + '/relationship.json', { method: 'PUT', body: JSON.stringify(wedData) });
    await fetch(DB_URL + '/players/' + target.uid + '/relationship.json', { method: 'PUT', body: JSON.stringify(partnerWedData) });
    await fetch(DB_URL + '/chat.json', {
      method: 'POST',
      body: JSON.stringify({
        sender: 'SYSTEM',
        text: '💒🎉 SVADBA U KLUBU! ' + u.name + ' i ' + target.name + ' su se upravo venčali uz ' + item.name + '!',
        time: Date.now(),
        rankId: 99
      })
    });
  }

  weddingTargetUser = null;
  closeFullShop();
  alert('💒 Čestitamo! Upravo ste se venčali sa ' + target.name + '!');
};
(function() {
  let lastProposalTs = 0;

  async function checkIncomingProposals() {
    const u = getShopUser();
    if (!u || !u.uid || typeof DB_URL === 'undefined') return;
    try {
      const res = await fetch(DB_URL + '/proposals/' + u.uid + '.json');
      const prop = await res.json();
      if (prop && prop.ts && prop.ts !== lastProposalTs) {
        lastProposalTs = prop.ts;
        const accept = confirm('💍 PROSIDBA!\n\n' + prop.fromName + ' te prosi sa prstenom: ' + prop.ringName + '!\n\nDa li prihvataš veridbu?');
        await fetch(DB_URL + '/proposals/' + u.uid + '.json', { method: 'DELETE' });

        if (accept) {
          const myRel = { status: 'engaged', partnerUid: prop.fromUid, partnerName: prop.fromName, ringId: prop.ringId, ringName: prop.ringName, ringImg: prop.ringImg, date: Date.now() };
          const hisRel = { status: 'engaged', partnerUid: u.uid, partnerName: u.name, ringId: prop.ringId, ringName: prop.ringName, ringImg: prop.ringImg, date: Date.now() };

          await fetch(DB_URL + '/players/' + u.uid + '/relationship.json', { method: 'PUT', body: JSON.stringify(myRel) });
          await fetch(DB_URL + '/players/' + prop.fromUid + '/relationship.json', { method: 'PUT', body: JSON.stringify(hisRel) });
          await fetch(DB_URL + '/chat.json', {
            method: 'POST',
            body: JSON.stringify({
              sender: 'SYSTEM',
              text: '💍✨ NOVA VERIDBA! ' + prop.fromName + ' i ' + u.name + ' su se upravo verili (' + prop.ringName + ')!',
              time: Date.now(),
              rankId: 99
            })
          });
          alert('💍 Čestitamo! Sada ste vereni sa ' + prop.fromName + '!');
        }
      }
    } catch (e) {}
  }

  function injectRelationshipUI() {
    const u = getShopUser();
    const target = (typeof viewedProfileUser !== 'undefined') ? viewedProfileUser : null;
    const activeProfile = target || u;
    const rel = activeProfile && activeProfile.relationship ? activeProfile.relationship : null;
    const lobbyRankEl = document.getElementById('lobbyRank');

    if (lobbyRankEl) {
      let relBadge = document.getElementById('nkc-rel-badge');
      if (rel && rel.partnerName) {
        if (!relBadge) {
          relBadge = document.createElement('div');
          relBadge.id = 'nkc-rel-badge';
          relBadge.style.cssText = 'margin-top:6px;display:inline-flex;align-items:center;gap:6px;background:rgba(236,72,153,0.18);border:1px solid #ec4899;padding:4px 10px;border-radius:12px;font-size:12px;font-weight:800;color:#fbcfe8;';
          lobbyRankEl.parentNode.insertBefore(relBadge, lobbyRankEl.nextSibling);
        }
        const iconTxt = rel.status === 'married' ? '💒 U braku sa: ' : '💍 Vereni sa: ';
        relBadge.innerHTML = '<img src="' + rel.ringImg + '" style="width:22px;height:22px;object-fit:contain;mix-blend-mode:screen;"> <span>' + iconTxt + rel.partnerName + '</span>';
      } else if (relBadge) {
        relBadge.remove();
      }
    }

    const pmBtn = document.querySelector('button[onclick*="openPrivateChatWithViewed"]');
    if (pmBtn && target && u && target.uid !== u.uid) {
      let relBtn = document.getElementById('nkc-action-rel-btn');
      if (!relBtn) {
        relBtn = document.createElement('button');
        relBtn.id = 'nkc-action-rel-btn';
        relBtn.type = 'button';
        relBtn.style.cssText = 'margin-top:6px;width:100%;padding:9px 12px;border:none;border-radius:12px;font-weight:900;font-size:13px;cursor:pointer;color:#fff;';
        pmBtn.parentNode.insertBefore(relBtn, pmBtn.nextSibling);
      }

      const myRel = u.relationship || null;
      const isEngagedWithTarget = myRel && myRel.status === 'engaged' && myRel.partnerUid === target.uid;
      const isMarriedWithTarget = myRel && myRel.status === 'married' && myRel.partnerUid === target.uid;
      const isMale = (u.gender || 'M').toUpperCase() === 'M';

      if (isMarriedWithTarget) {
        relBtn.style.background = 'linear-gradient(135deg,#10b981,#059669)';
        relBtn.textContent = '💒 U braku ste (' + myRel.ringName + ')';
        relBtn.onclick = null;
      } else if (isEngagedWithTarget && isMale) {
        relBtn.style.background = 'linear-gradient(135deg,#f59e0b,#ec4899)';
        relBtn.textContent = '💒 OŽENI SE';
        relBtn.onclick = window.startWeddingFromProfile;
      } else if (isEngagedWithTarget && !isMale) {
        relBtn.style.background = 'linear-gradient(135deg,#8b5cf6,#ec4899)';
        relBtn.textContent = '💍 Vereni ste (čeka se da te oženi)';
        relBtn.onclick = null;
      } else if (!myRel) {
        relBtn.style.background = 'linear-gradient(135deg,#ec4899,#9333ea)';
        relBtn.textContent = '💍 Zaprosi';
        relBtn.onclick = window.proposeToViewedUser;
      } else {
        relBtn.style.display = 'none';
      }
    } else {
      const oldBtn = document.getElementById('nkc-action-rel-btn');
      if (oldBtn) oldBtn.remove();
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    .nkc-avatar-wrap { position: relative !important; display: inline-flex !important; align-items: center; justify-content: center; overflow: visible !important; }
    .nkc-live-frame { position: absolute !important; top: 50% !important; left: 50% !important; width: 124% !important; height: 124% !important; max-width: none !important; max-height: none !important; transform: translate(-50%, -50%) !important; pointer-events: none !important; z-index: 15 !important; object-fit: contain !important; }
    #screenRoom .seat { width: 104px !important; height: 104px !important; min-height: 104px !important; max-height: 104px !important; margin: auto !important; overflow: visible !important; }
    #screenRoom .seat.filled img:not(.nkc-live-frame):not(.vip-frame-img) { width: 84% !important; height: 84% !important; border-radius: 14px !important; object-fit: cover !important; }
  `;
  document.head.appendChild(style);

  function refreshStaffDecorations() {
    const u = getShopUser();
    const isBoss = Boolean(u.isBoss || u.uid === 'boss_duki');
    const isMod = Boolean(u.isMod || u.role === 'mod');
    const myFrameSrc = isBoss ? STAFF_FRAMES.boss : (isMod ? STAFF_FRAMES.mod : '');

    const lobbyAv = document.getElementById('lobbyAvatar');
    if (lobbyAv && myFrameSrc) {
      let wrap = lobbyAv.parentElement;
      if (!wrap || !wrap.classList.contains('nkc-lobby-wrap')) {
        wrap = document.createElement('div');
        wrap.className = 'nkc-avatar-wrap nkc-lobby-wrap';
        wrap.style.width = (lobbyAv.offsetWidth || 160) + 'px';
        wrap.style.height = (lobbyAv.offsetHeight || 160) + 'px';
        lobbyAv.parentNode.insertBefore(wrap, lobbyAv);
        wrap.appendChild(lobbyAv);
      }
      let fImg = wrap.querySelector('.nkc-lobby-frame');
      if (!fImg) {
        fImg = document.createElement('img');
        fImg.className = 'nkc-live-frame nkc-lobby-frame';
        wrap.appendChild(fImg);
      }
      if (!fImg.src.endsWith(myFrameSrc)) fImg.src = myFrameSrc;
    }

    const mySeatIdx = (window.mySeatIndex !== undefined) ? window.mySeatIndex : (isBoss ? 0 : -1);
    document.querySelectorAll('#screenRoom .seat.filled').forEach(seatEl => {
      const seatIdx = Number(seatEl.getAttribute('data-seat'));
      let fSrc = '';
      if (seatIdx === mySeatIdx) fSrc = myFrameSrc;
      else {
        const seatData = (window.roomSeatsData && window.roomSeatsData[seatIdx]) ? window.roomSeatsData[seatIdx] : null;
        if (seatData) {
          if (seatData.isBoss) fSrc = STAFF_FRAMES.boss;
          else if (seatData.isMod || seatData.role === 'mod') fSrc = STAFF_FRAMES.mod;
        }
      }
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

  setInterval(() => {
    refreshStaffDecorations();
    injectRelationshipUI();
  }, 1000);
  setInterval(checkIncomingProposals, 3000);
})();
