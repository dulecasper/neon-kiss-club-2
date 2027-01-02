(function() {
  const BOOT_SVG_BROWN = '<svg viewBox="0 0 64 64" width="46" height="46"><path d="M18 8h18v26c0 4 3 6 8 7l10 2c4 1 6 4 6 8v5H14v-9c0-4 2-7 4-11V8z" fill="#92400e" stroke="#fde68a" stroke-width="2.5"/><path d="M18 14h18M18 20h18" stroke="#f59e0b" stroke-width="2"/><rect x="14" y="51" width="46" height="5" rx="2" fill="#451a03"/></svg>';
  const BOOT_SVG_GOLD  = '<svg viewBox="0 0 64 64" width="46" height="46"><defs><linearGradient id="gBoot" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><path d="M18 8h18v26c0 4 3 6 8 7l10 2c4 1 6 4 6 8v5H14v-9c0-4 2-7 4-11V8z" fill="url(#gBoot)" stroke="#ffffff" stroke-width="2.5"/><path d="M18 14h18M18 20h18" stroke="#ffffff" stroke-width="2"/><rect x="14" y="51" width="46" height="5" rx="2" fill="#78350f"/></svg>';

  const RANK_TITLES = {
    1: "Novajlija", 2: "Napredni", 3: "Zvezda kluba", 4: "Osvajač",
    5: "VIP 1", 6: "VIP 2", 7: "VIP 3", 8: "VIP 4", 9: "VIP 5",
    10: "VIP 6", 11: "VIP 7", 12: "VIP 8", 13: "VIP 9", 14: "VIP 10",
    15: "MODERATOR", 16: "Legendary", 17: "Mistik", 99: "CARSKI BOSS"
  };

  window.NKC_BOOTS = { brown: BOOT_SVG_BROWN, gold: BOOT_SVG_GOLD };

  function getUserState() {
    let u = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : {};
    if (!u.uid || !u.email) {
      try { u = Object.assign({}, JSON.parse(localStorage.getItem('nkc_saved_user') || '{}'), u); } catch (e) {}
    }
    const isBoss = Boolean(u.email && u.email.toLowerCase() === 'dulecasper@gmail.com');
    u.isBoss = isBoss;
    if (isBoss) {
      u.uid = 'boss_duki';
      u.name = 'CARSKI BOSS';
    }
    return u;
  }

  window.getInventory = function() {
    const u = getUserState();
    const uid = u.uid || 'guest';
    const key = 'nkc_inv_' + uid;
    let inv = null;
    try { inv = JSON.parse(localStorage.getItem(key)); } catch (e) {}

    if (!inv) {
      const startCoins = (!u.coins || Number(u.coins) <= 100) ? 4000 : Number(u.coins);
      inv = {
        coins: startCoins,
        brownBoots: 10,
        goldBoots: 0,
        kisses: 5,
        lastDaily: new Date().toISOString().slice(0, 10)
      };
      if (!u.isBoss) {
        u.coins = startCoins;
        if (typeof currentUser !== 'undefined' && currentUser) currentUser.coins = startCoins;
        const lc = document.getElementById('lobbyCoins');
        const rc = document.getElementById('roomMyCoins');
        if (lc) lc.textContent = startCoins;
        if (rc) rc.textContent = startCoins;
      }
    }

    const lvl = Number(u.rankId) || Number(u.level) || 1;
    if (lvl < 5 && !u.isBoss && !u.isMod) {
      inv.goldBoots = 0;
    }

    const today = new Date().toISOString().slice(0, 10);
    if (inv.lastDaily !== today && uid !== 'guest') {
      inv.lastDaily = today;
      let dailyCoins = 2000;
      let dailyBrown = 3;
      let dailyGold = 0;
      let dailyKisses = 3;

      if (lvl >= 16) {
        dailyCoins = 4000;
        dailyBrown = 6;
        dailyGold = 4;
        dailyKisses = 6;
      } else if (lvl === 15) {
        dailyCoins = 3000;
        dailyBrown = 3;
        dailyGold = 2;
        dailyKisses = 3;
      } else if (lvl >= 5) {
        dailyCoins = 2500;
        dailyBrown = 3;
        dailyGold = 2;
        dailyKisses = 3;
      } else {
        dailyCoins = 2000;
        dailyBrown = 3;
        dailyGold = 0;
        dailyKisses = 3;
      }

      inv.coins = (Number(inv.coins) || 0) + dailyCoins;
      inv.brownBoots = (Number(inv.brownBoots) || 0) + dailyBrown;
      inv.goldBoots = (Number(inv.goldBoots) || 0) + dailyGold;
      inv.kisses = (Number(inv.kisses) || 0) + dailyKisses;

      if (!u.isBoss) {
        u.coins = inv.coins;
        if (typeof currentUser !== 'undefined' && currentUser) currentUser.coins = inv.coins;
        const lc = document.getElementById('lobbyCoins');
        const rc = document.getElementById('roomMyCoins');
        if (lc) lc.textContent = inv.coins;
        if (rc) rc.textContent = inv.coins;
      }
    }

    localStorage.setItem(key, JSON.stringify(inv));
    return inv;
  };

  window.saveInventory = function(inv) {
    const u = getUserState();
    const uid = u.uid || 'guest';
    localStorage.setItem('nkc_inv_' + uid, JSON.stringify(inv));
  };

  window.flyBootAnimation = function(fromSeatIdx, toSeatIdx, isGold) {
    const fromEl = document.querySelector('#screenRoom .seat[data-seat="' + fromSeatIdx + '"]');
    const toEl   = document.querySelector('#screenRoom .seat[data-seat="' + toSeatIdx + '"]');
    if (!toEl) return;

    const toRect = toEl.getBoundingClientRect();
    const fromRect = fromEl ? fromEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight - 60, width: 40, height: 40 };

    const startX = fromRect.left + fromRect.width / 2 - 23;
    const startY = fromRect.top + fromRect.height / 2 - 23;
    const endX   = toRect.left + toRect.width / 2 - 23;
    const endY   = toRect.top + toRect.height / 2 - 23;

    const flyer = document.createElement('div');
    flyer.style.cssText = 'position:fixed;left:' + startX + 'px;top:' + startY + 'px;width:46px;height:46px;z-index:10020;pointer-events:none;transition:all 0.65s cubic-bezier(0.22, 1, 0.36, 1);filter:drop-shadow(0 0 12px ' + (isGold ? '#fde047' : '#d97706') + ');';
    flyer.innerHTML = isGold ? BOOT_SVG_GOLD : BOOT_SVG_BROWN;
    document.body.appendChild(flyer);

    requestAnimationFrame(() => {
      flyer.style.left = endX + 'px';
      flyer.style.top = endY + 'px';
      flyer.style.transform = 'scale(1.35) rotate(-25deg)';
    });

    setTimeout(() => {
      toEl.style.transition = 'transform 0.15s';
      toEl.style.transform = 'scale(0.88)';
      setTimeout(() => { toEl.style.transform = 'scale(1)'; }, 160);
      flyer.remove();
    }, 680);
  };
  let activeCardTarget = null;

  function createPlayerCardModal() {
    if (document.getElementById('nkc-player-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'nkc-player-modal';
    modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(10,5,24,0.88);z-index:10010;align-items:center;justify-content:center;padding:14px;';

    modal.innerHTML =
      '<div style="width:100%;max-width:360px;background:linear-gradient(180deg,#231147 0%,#120724 100%);border:2px solid #a855f7;border-radius:24px;padding:16px;color:#fff;position:relative;box-shadow:0 15px 40px rgba(0,0,0,0.95);text-align:center;">' +
        '<button type="button" id="nkc-pcard-close" style="position:absolute;top:12px;right:12px;width:32px;height:32px;border:none;border-radius:10px;background:#361b69;color:#fff;font-weight:900;cursor:pointer;">✕</button>' +
        '<div style="position:relative;width:110px;height:110px;margin:6px auto 10px auto;display:flex;align-items:center;justify-content:center;">' +
          '<img id="nkc-pcard-photo" src="" style="width:94px;height:94px;border-radius:20px;object-fit:cover;background:#190c33;" />' +
          '<img id="nkc-pcard-frame" src="" style="display:none;position:absolute;top:50%;left:50%;width:124%;height:124%;transform:translate(-50%,-50%);pointer-events:none;object-fit:contain;" />' +
        '</div>' +
        '<div id="nkc-pcard-name" style="font-size:18px;font-weight:900;color:#fff;margin-bottom:4px;">Igrač</div>' +
        '<div id="nkc-pcard-badge" style="display:inline-block;padding:3px 12px;border-radius:10px;background:#3b1d6e;color:#fde047;font-size:12px;font-weight:800;margin-bottom:6px;">Nivo 1</div>' +
        '<div id="nkc-pcard-warns" style="display:none;margin-bottom:10px;font-size:12px;font-weight:900;color:#fca5a5;"></div>' +
        '<div id="nkc-pcard-actions" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;"></div>' +
      '</div>';

    document.body.appendChild(modal);
    document.getElementById('nkc-pcard-close').onclick = () => { modal.style.display = 'none'; };
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
  }

  window.openPlayerCard = function(target) {
    createPlayerCardModal();
    activeCardTarget = target;
    const me = getUserState();
    const inv = window.getInventory();
    const myLvl = Number(me.rankId) || Number(me.level) || 1;
    const isMe = (target.uid && target.uid === me.uid) || (target.seatIdx !== undefined && target.seatIdx === (window.mySeatIndex ?? (me.isBoss ? 0 : -1)));

    document.getElementById('nkc-pcard-photo').src = target.photo || '';
    const fEl = document.getElementById('nkc-pcard-frame');
    if (target.frame) {
      fEl.src = target.frame;
      fEl.style.display = 'block';
    } else {
      fEl.style.display = 'none';
    }

    document.getElementById('nkc-pcard-name').textContent = target.name || 'Igrač';
    const tLvl = Number(target.rankId) || Number(target.level) || 1;
    const rankLabel = RANK_TITLES[tLvl] || ('Nivo ' + tLvl);
    document.getElementById('nkc-pcard-badge').textContent = (target.isBoss || tLvl === 99) ? '👑 CARSKI BOSS' : (tLvl === 15 ? '🛡️ MODERATOR' : '⭐ ' + tLvl + ' - ' + rankLabel);

    const warnsEl = document.getElementById('nkc-pcard-warns');
    const wCount = Number(target.warnings) || 0;
    if (wCount > 0) {
      warnsEl.style.display = 'block';
      warnsEl.textContent = '🔴 Glavne opomene: ' + wCount + ' / 3' + (wCount >= 3 ? ' (PRED IZBACIVANJE!)' : '');
    } else {
      warnsEl.style.display = 'none';
    }

    const actionsEl = document.getElementById('nkc-pcard-actions');
    actionsEl.innerHTML = '';

    if (isMe) {
      actionsEl.style.gridTemplateColumns = '1fr 1fr';
      actionsEl.innerHTML =
        '<div style="background:#1c0e38;border:1px solid #581c87;border-radius:12px;padding:8px;"><div style="font-size:11px;color:#d8b4fe;">🪙 Novčići</div><div style="font-size:15px;font-weight:900;color:#fde047;">' + (me.isBoss ? '∞' : inv.coins) + '</div></div>' +
        '<div style="background:#1c0e38;border:1px solid #581c87;border-radius:12px;padding:8px;"><div style="font-size:11px;color:#d8b4fe;">💋 Šanse</div><div style="font-size:15px;font-weight:900;color:#f43f5e;">' + inv.kisses + '</div></div>' +
        '<div style="background:#1c0e38;border:1px solid #581c87;border-radius:12px;padding:8px;"><div style="font-size:11px;color:#d8b4fe;">👢 Obične</div><div style="font-size:15px;font-weight:900;color:#fbbf24;">' + inv.brownBoots + '</div></div>' +
        '<div style="background:#1c0e38;border:1px solid #581c87;border-radius:12px;padding:8px;"><div style="font-size:11px;color:#d8b4fe;">👠 Zlatne (5+)</div><div style="font-size:15px;font-weight:900;color:#fde047;">' + ((myLvl >= 5 || me.isBoss) ? (me.isBoss ? '∞' : inv.goldBoots) : '🔒 Nivo 5') + '</div></div>';
    } else {
      const btnGift = document.createElement('button');
      btnGift.type = 'button';
      btnGift.style.cssText = 'padding:10px;border:none;border-radius:12px;background:linear-gradient(135deg,#ec4899,#9333ea);color:#fff;font-weight:900;font-size:13px;cursor:pointer;';
      btnGift.innerHTML = '🎁 Poklon';
      btnGift.onclick = () => {
        document.getElementById('nkc-player-modal').style.display = 'none';
        if (typeof window.openGiftPanelFor === 'function') window.openGiftPanelFor(target);
      };

      const btnPvt = document.createElement('button');
      btnPvt.type = 'button';
      btnPvt.style.cssText = 'padding:10px;border:none;border-radius:12px;background:linear-gradient(135deg,#2563eb,#0ea5e9);color:#fff;font-weight:900;font-size:13px;cursor:pointer;';
      btnPvt.innerHTML = '💬 PVT poruka';
      btnPvt.onclick = () => {
        document.getElementById('nkc-player-modal').style.display = 'none';
        if (typeof window.openPrivateChat === 'function') {
          window.openPrivateChat(target.uid || ('user_' + target.name), target.name, target.photo, target.frame);
        }
      };

      const btnBrown = document.createElement('button');
      btnBrown.type = 'button';
      btnBrown.style.cssText = 'padding:8px 6px;border:1px solid #d97706;border-radius:12px;background:#451a03;color:#fde68a;font-weight:800;font-size:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;';
      btnBrown.innerHTML = '<div style="transform:scale(0.65);height:26px;">' + BOOT_SVG_BROWN + '</div><span>Čizmica (' + (me.isBoss ? '∞' : inv.brownBoots) + ')</span>';
      btnBrown.onclick = () => useBootOnTarget(false);

      const canUseGold = (myLvl >= 5 || me.isBoss || me.isMod || myLvl === 15);
      const btnGold = document.createElement('button');
      btnGold.type = 'button';
      btnGold.style.cssText = canUseGold
        ? 'padding:8px 6px;border:1.5px solid #fde047;border-radius:12px;background:linear-gradient(135deg,#78350f,#b45309);color:#fff;font-weight:900;font-size:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;'
        : 'padding:8px 6px;border:1px solid #4c1d95;border-radius:12px;background:#1e1035;color:#9ca3af;font-weight:800;font-size:12px;cursor:not-allowed;display:flex;flex-direction:column;align-items:center;gap:2px;';
      btnGold.innerHTML = canUseGold
        ? '<div style="transform:scale(0.65);height:26px;">' + BOOT_SVG_GOLD + '</div><span>Izbaci (' + (me.isBoss ? '∞' : inv.goldBoots) + ')</span>'
        : '<div style="transform:scale(0.65);height:26px;opacity:0.4;">' + BOOT_SVG_GOLD + '</div><span>🔒 Od 5. nivoa</span>';
      btnGold.onclick = () => {
        if (!canUseGold) { alert('Zlatne čizmice se otključavaju tek od 5. nivoa!'); return; }
        useBootOnTarget(true);
      };

      actionsEl.appendChild(btnGift);
      actionsEl.appendChild(btnPvt);
      actionsEl.appendChild(btnBrown);
      actionsEl.appendChild(btnGold);

      const iAmModOrBoss = (me.isBoss || myLvl === 15 || myLvl === 99);
      if (iAmModOrBoss && !target.isBoss && target.uid !== 'boss_duki') {
        const btnMainWarn = document.createElement('button');
        btnMainWarn.type = 'button';
        btnMainWarn.style.cssText = 'grid-column:1 / -1;padding:10px;border:1.5px solid #ef4444;border-radius:12px;background:linear-gradient(135deg,#7f1d1d,#dc2626);color:#fff;font-weight:900;font-size:13px;cursor:pointer;margin-top:2px;';
        btnMainWarn.innerHTML = '🔴 Glavna opomena (' + wCount + '/3)';
        btnMainWarn.onclick = () => {
          document.getElementById('nkc-player-modal').style.display = 'none';
          if (typeof window.openWarnPopup === 'function') {
            window.openWarnPopup(target.uid, target.name, wCount, target.seatIdx);
          }
        };
        actionsEl.appendChild(btnMainWarn);
      }
    }

    document.getElementById('nkc-player-modal').style.display = 'flex';
  };

  async function useBootOnTarget(isGold) {
    if (!activeCardTarget) return;
    const me = getUserState();
    const inv = window.getInventory();

    if (isGold && (activeCardTarget.isBoss || activeCardTarget.uid === 'boss_duki' || activeCardTarget.isMod)) {
      alert('Ne možeš da izbaciš BOSS-a ili Moderatora sa stolice!');
      return;
    }

    if (!me.isBoss) {
      if (isGold) {
        if (inv.goldBoots <= 0) { alert('Nemaš više zlatnih čizmica!'); return; }
        inv.goldBoots -= 1;
      } else {
        if (inv.brownBoots <= 0) { alert('Nemaš više običnih čizmica!'); return; }
        inv.brownBoots -= 1;
      }
      window.saveInventory(inv);
    }

    document.getElementById('nkc-player-modal').style.display = 'none';

    const mySeatIdx = (window.mySeatIndex !== undefined) ? window.mySeatIndex : (me.isBoss ? 0 : -1);
    const toSeatIdx = (activeCardTarget.seatIdx !== undefined && activeCardTarget.seatIdx !== -1) ? activeCardTarget.seatIdx : -1;

    if (toSeatIdx !== -1) {
      window.flyBootAnimation(mySeatIdx, toSeatIdx, isGold);

      if (isGold) {
        const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';
        setTimeout(async () => {
          try {
            await fetch(dbBase + '/room1/seats/' + toSeatIdx + '.json', { method: 'DELETE' });
          } catch (e) {}
        }, 450);
      }
    }
  }

  setInterval(() => {
    window.getInventory();
    document.querySelectorAll('#screenRoom .seat.filled').forEach(seatEl => {
      if (seatEl.getAttribute('data-nkc-pcard') === '1') return;
      seatEl.setAttribute('data-nkc-pcard', '1');
      seatEl.style.cursor = 'pointer';
      seatEl.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const seatIdx = Number(seatEl.getAttribute('data-seat'));
        const me = getUserState();
        const mySeatIdx = (window.mySeatIndex !== undefined) ? window.mySeatIndex : (me.isBoss ? 0 : -1);
        const sData = (window.roomSeatsData && window.roomSeatsData[seatIdx]) ? window.roomSeatsData[seatIdx] : {};

        if (seatIdx === mySeatIdx) {
          window.openPlayerCard({
            uid: me.uid,
            name: me.name || 'CARSKI BOSS',
            photo: me.photo || document.getElementById('lobbyAvatar')?.src || '',
            frame: me.frame || localStorage.getItem('nkc_frame_' + me.uid) || '',
            rankId: me.rankId || me.level || 1,
            level: me.rankId || me.level || 1,
            warnings: me.warnings || 0,
            isBoss: me.isBoss,
            isMod: me.isMod,
            seatIdx: seatIdx
          });
        } else {
          const avImg = seatEl.querySelector('img:not(.nkc-live-frame):not(.vip-frame-img)');
          window.openPlayerCard({
            uid: sData.uid || ('seat_' + seatIdx),
            name: sData.name || seatEl.innerText.trim().split('\n')[0] || ('Igrač #' + (seatIdx + 1)),
            photo: sData.photo || (avImg ? avImg.src : ''),
            frame: sData.frame || '',
            rankId: sData.rankId || sData.level || 1,
            level: sData.rankId || sData.level || 1,
            warnings: sData.warnings || 0,
            isBoss: Boolean(sData.isBoss || sData.uid === 'boss_duki'),
            isMod: Boolean(sData.isMod || sData.role === 'mod' || Number(sData.rankId) === 15),
            seatIdx: seatIdx
          });
        }
      }, true);
    });
  }, 800);
})();
