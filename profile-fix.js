// Kompletna sinhronizacija Boss Panela sa /players, crvene tačkice na vrhu slike, rangovi i ban
const NKC_DB_FIXED = 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';

const NKC_RANK_LABELS = {
  1: "1 - Novajlija", 2: "2 - Napredni", 3: "3 - Zvezda kluba", 4: "4 - Osvajač",
  5: "5 - VIP 1", 6: "6 - VIP 2", 7: "7 - VIP 3", 8: "8 - VIP 4", 9: "9 - VIP 5",
  10: "10 - VIP 6", 11: "11 - VIP 7", 12: "12 - VIP 8", 13: "13 - VIP 9", 14: "14 - VIP 10",
  15: "15 - MODERATOR", 16: "16 - Legendary", 17: "17 - Mistik", 99: "👑 BOSS"
};

window.renderTopWarnBadge = function(containerEl, count, isBig) {
  if (!containerEl) return;
  let badge = containerEl.querySelector('.nkc-top-warn-dots');
  const w = Math.min(3, Math.max(0, Number(count) || 0));
  if (w <= 0) {
    if (badge) badge.remove();
    return;
  }
  if (!badge) {
    badge = document.createElement('div');
    badge.className = 'nkc-top-warn-dots';
    containerEl.appendChild(badge);
  }
  const dotSize = isBig ? '15px' : '11px';
  const topPos = isBig ? '-10px' : '-7px';
  badge.style.cssText = 'position:absolute;top:' + topPos + ';left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:5px;background:rgba(15,5,36,0.96);padding:' + (isBig ? '4px 11px' : '2px 7px') + ';border-radius:999px;border:2px solid #ef4444;box-shadow:0 0 14px #ef4444;z-index:50;pointer-events:none;';
  let dotsHtml = '';
  for (let i = 0; i < w; i++) {
    dotsHtml += '<span style="display:inline-block;width:' + dotSize + ';height:' + dotSize + ';border-radius:50%;background:#ff1e1e;border:1.5px solid #ffffff;box-shadow:0 0 8px #ff0000;"></span>';
  }
  badge.innerHTML = dotsHtml;
};

// Punjenje padajućih lista u Boss Panelu direktno iz /players (svi pravi registrovani igrači)
window.populateBossDropdownsFromPlayers = function(allPlayers) {
  const selectIds = ['bossWarnPlayer', 'bossCoinsPlayer', 'bossRankPlayer', 'bossBanPlayer'];
  const entries = Object.entries(allPlayers || {}).filter(([uid, p]) => p && uid !== 'boss_duki');
  const sig = entries.map(([uid, p]) => uid + ':' + (p.name || '') + ':' + (p.warnings || 0) + ':' + (p.rankId || 1)).join('|');

  selectIds.forEach(id => {
    const sel = document.getElementById(id);
    if (!sel || sel.dataset.nkcPlayersSig === sig) return;
    const prevVal = sel.value;
    sel.dataset.nkcPlayersSig = sig;
    sel.innerHTML = '<option value="">Izaberi igrača (' + entries.length + ')...</option>';
    entries.forEach(([uid, p]) => {
      const opt = document.createElement('option');
      opt.value = uid;
      const wTxt = Number(p.warnings) > 0 ? ' [🔴 ' + p.warnings + '/3]' : '';
      const rTxt = p.rankId ? ' (Nivo ' + p.rankId + ')' : '';
      opt.textContent = (p.name || uid) + rTxt + wTxt;
      sel.appendChild(opt);
    });
    if (prevVal) sel.value = prevVal;
  });
};

function bindFixedBossControls() {
  const btnAdd = document.getElementById('btnBossAddWarn');
  const btnRem = document.getElementById('btnBossRemWarn');
  if (btnAdd && btnRem && btnAdd.dataset.nkcFixed !== '1') {
    btnAdd.dataset.nkcFixed = '1';
    btnRem.dataset.nkcFixed = '1';

    async function handleBossWarn(delta) {
      const uid = document.getElementById('bossWarnPlayer')?.value;
      const msg = document.getElementById('bossWarnMsg');
      if (!uid) { if (msg) msg.textContent = 'Izaberi igrača!'; return; }

      const res = await fetch(NKC_DB_FIXED + '/players/' + uid + '.json');
      const p = (await res.json()) || {};
      const nextW = Math.max(0, Math.min(3, (Number(p.warnings) || 0) + delta));

      await fetch(NKC_DB_FIXED + '/players/' + uid + '.json', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ warnings: nextW })
      });

      const seatsRes = await fetch(NKC_DB_FIXED + '/room1/seats.json');
      const seats = (await seatsRes.json()) || {};
      for (const idx of Object.keys(seats)) {
        if (seats[idx] && seats[idx].uid === uid) {
          await fetch(NKC_DB_FIXED + '/room1/seats/' + idx + '.json', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ warnings: nextW })
          });
        }
      }

      if (msg) {
        msg.style.color = nextW >= 3 ? '#ef4444' : '#fde047';
        msg.textContent = '🔴 ' + (p.name || uid) + ' ima ' + nextW + '/3 opomena' + (nextW >= 3 ? ' (SPREMAN ZA BAN!)' : '');
      }
    }

    btnAdd.onclick = () => handleBossWarn(1);
    btnRem.onclick = () => handleBossWarn(-1);
  }

  const btnRank = document.getElementById('btnSetRank');
  if (btnRank && btnRank.dataset.nkcFixed !== '1') {
    btnRank.dataset.nkcFixed = '1';
    btnRank.onclick = async () => {
      const uid = document.getElementById('bossRankPlayer')?.value;
      const newRank = Number(document.getElementById('bossRankSelect')?.value || 1);
      const msg = document.getElementById('bossRankMsg');
      if (!uid) { if (msg) { msg.style.color = '#f87171'; msg.textContent = 'Izaberi igrača!'; } return; }

      const isMod = (newRank === 15);
      const isBoss = (newRank === 99);

      await fetch(NKC_DB_FIXED + '/players/' + uid + '.json', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rankId: newRank,
          level: newRank,
          isMod: isMod,
          isBoss: isBoss,
          role: isBoss ? 'boss' : (isMod ? 'mod' : 'player')
        })
      });

      const seatsRes = await fetch(NKC_DB_FIXED + '/room1/seats.json');
      const seats = (await seatsRes.json()) || {};
      for (const idx of Object.keys(seats)) {
        if (seats[idx] && seats[idx].uid === uid) {
          await fetch(NKC_DB_FIXED + '/room1/seats/' + idx + '.json', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              rankId: newRank,
              level: newRank,
              isMod: isMod,
              isBoss: isBoss
            })
          });
        }
      }

      if (msg) {
        msg.style.color = '#4ade80';
        msg.textContent = '✅ Dodeljen rang: ' + (NKC_RANK_LABELS[newRank] || newRank);
      }
    };
  }
  const btnBan = document.getElementById('btnBanIp');
  const btnUnban = document.getElementById('btnUnbanIp');
  if (btnBan && btnBan.dataset.nkcFixed !== '1') {
    btnBan.dataset.nkcFixed = '1';
    btnBan.onclick = async () => {
      const uid = document.getElementById('bossBanPlayer')?.value;
      const manualIp = (document.getElementById('bossManualIp')?.value || '').trim();
      const days = document.getElementById('bossBanDays')?.value || 'permanent';
      const msg = document.getElementById('bossBanMsg');

      if (!uid && !manualIp) {
        if (msg) msg.textContent = 'Izaberi igrača ili unesi IP!';
        return;
      }

      const until = days === 'permanent' ? 'permanent' : (Date.now() + Number(days) * 86400000);

      if (uid) {
        await fetch(NKC_DB_FIXED + '/bannedUsers/' + uid + '.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ until: until, bannedAt: Date.now() })
        });

        const seatsRes = await fetch(NKC_DB_FIXED + '/room1/seats.json');
        const seats = (await seatsRes.json()) || {};
        for (const idx of Object.keys(seats)) {
          if (seats[idx] && seats[idx].uid === uid) {
            await fetch(NKC_DB_FIXED + '/room1/seats/' + idx + '.json', { method: 'DELETE' });
          }
        }
      }

      if (manualIp) {
        const ipKey = manualIp.replace(/\./g, '_');
        await fetch(NKC_DB_FIXED + '/bannedIps/' + ipKey + '.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ip: manualIp, until: until, bannedAt: Date.now() })
        });
      }

      if (msg) {
        msg.style.color = '#f87171';
        msg.textContent = '🚫 Ban je aktiviran (' + (days === 'permanent' ? 'TRAJNO' : days + ' dana') + ')!';
      }
    };
  }

  if (btnUnban && btnUnban.dataset.nkcFixed !== '1') {
    btnUnban.dataset.nkcFixed = '1';
    btnUnban.onclick = async () => {
      const uid = document.getElementById('bossBanPlayer')?.value;
      const manualIp = (document.getElementById('bossManualIp')?.value || '').trim();
      const msg = document.getElementById('bossBanMsg');

      if (uid) await fetch(NKC_DB_FIXED + '/bannedUsers/' + uid + '.json', { method: 'DELETE' });
      if (manualIp) {
        const ipKey = manualIp.replace(/\./g, '_');
        await fetch(NKC_DB_FIXED + '/bannedIps/' + ipKey + '.json', { method: 'DELETE' });
      }
      if (msg) {
        msg.style.color = '#4ade80';
        msg.textContent = '✅ Ban je skinut!';
      }
    };
  }
}

setInterval(async () => {
  try {
    bindFixedBossControls();
    const isBoss = (typeof currentUser !== 'undefined' && currentUser && currentUser.email && currentUser.email.toLowerCase() === 'dulecasper@gmail.com');

    const [allRes, seatsRes] = await Promise.all([
      fetch(NKC_DB_FIXED + '/players.json'),
      fetch(NKC_DB_FIXED + '/room1/seats.json')
    ]);
    const allPlayers = (await allRes.json()) || {};
    const liveSeats = (await seatsRes.json()) || {};
    window.roomSeatsData = liveSeats;

    if (isBoss) {
      window.populateBossDropdownsFromPlayers(allPlayers);
    }

    const lobbyFrame = document.getElementById('lobbyFrame');
    const viewedUid = (typeof viewedProfileUser !== 'undefined' && viewedProfileUser && viewedProfileUser.uid)
      ? viewedProfileUser.uid
      : (typeof currentUser !== 'undefined' && currentUser ? currentUser.uid : null);
    if (lobbyFrame && viewedUid && allPlayers[viewedUid]) {
      window.renderTopWarnBadge(lobbyFrame, allPlayers[viewedUid].warnings || 0, true);
    }

    document.querySelectorAll('#screenRoom .seat').forEach(seatEl => {
      const idx = seatEl.getAttribute('data-seat');
      const s = liveSeats[idx];
      const card = seatEl.querySelector('.seat-card');
      if (card && s && s.uid) {
        const wCount = (allPlayers[s.uid] && allPlayers[s.uid].warnings !== undefined)
          ? Number(allPlayers[s.uid].warnings)
          : Number(s.warnings || 0);
        window.renderTopWarnBadge(card, wCount, false);
      }
    });

    if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid && !isBoss) {
      const banRes = await fetch(NKC_DB_FIXED + '/bannedUsers/' + currentUser.uid + '.json');
      const banData = await banRes.json();
      if (banData && (banData.until === 'permanent' || Number(banData.until) > Date.now())) {
        const untilTxt = banData.until === 'permanent' ? 'TRAJNO' : new Date(Number(banData.until)).toLocaleString('sr-RS');
        document.body.innerHTML = '<div style="position:fixed;inset:0;background:#090d16;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;z-index:999999;"><h1 style="color:#ef4444;font-size:28px;margin-bottom:12px;">🚫 PRISTUP ZABRANJEN</h1><p style="font-size:16px;color:#cbd5e1;">Tvoj nalog je banovan iz kluba.<br>Trajanje bana: <strong>' + untilTxt + '</strong></p></div>';
        return;
      }

      const pData = allPlayers[currentUser.uid];
      if (pData) {
        if (pData.coins !== undefined && Number(pData.coins) !== Number(currentUser.coins)) {
          currentUser.coins = Number(pData.coins);
          const invKey = 'nkc_inv_' + currentUser.uid;
          try {
            const inv = JSON.parse(localStorage.getItem(invKey) || 'null');
            if (inv) { inv.coins = Number(pData.coins); localStorage.setItem(invKey, JSON.stringify(inv)); }
          } catch (e) {}
        }

        if (pData.rankId !== undefined) {
          const newRank = Number(pData.rankId) || 1;
          currentUser.rankId = newRank;
          currentUser.level = newRank;
          currentUser.isMod = (newRank === 15);
          const rankEl = document.getElementById('lobbyRank');
          if (rankEl) {
            rankEl.textContent = (newRank === 99 ? '👑 BOSS' : '⭐ ' + (NKC_RANK_LABELS[newRank] || ('Nivo ' + newRank)));
          }
        }

        if (pData.warnings !== undefined) {
          currentUser.warnings = Number(pData.warnings) || 0;
        }
      }

      const saved = JSON.parse(localStorage.getItem('nkc_saved_user') || '{}');
      localStorage.setItem('nkc_saved_user', JSON.stringify(Object.assign({}, saved, currentUser)));
    }

    const lc = document.getElementById('lobbyCoins');
    const hc = document.getElementById('hudCoins');
    if (isBoss) {
      if (hc) hc.textContent = '∞';
    } else if (typeof currentUser !== 'undefined' && currentUser && currentUser.coins !== undefined) {
      const fmt = Number(currentUser.coins).toLocaleString('sr-RS');
      if (lc) lc.textContent = fmt;
      if (hc) hc.textContent = fmt;
    }
  } catch (e) {}
}, 2000);
// 1. Povezivanje dugmeta "👥 Članovi" (#btnMenuMembers) da prikaže sve igrače, rangove i crvene tačkice
document.addEventListener('click', async function(e) {
  const btn = e.target.closest('#btnMenuMembers');
  if (!btn) return;
  e.preventDefault();
  e.stopImmediatePropagation();

  const menuModal = document.getElementById('modalMenu');
  if (menuModal) menuModal.classList.add('hidden');

  const membersModal = document.getElementById('modalMembers');
  const container = document.getElementById('membersListContainer');
  const countEl = document.getElementById('membersCount');
  if (!membersModal || !container) return;

  membersModal.classList.remove('hidden');
  membersModal.style.display = 'block';
  container.innerHTML = '<div style="text-align:center;padding:20px;color:#d8b4fe;">Učitavanje članova...</div>';

  try {
    const res = await fetch(NKC_DB_FIXED + '/players.json');
    const players = (await res.json()) || {};
    const list = Object.entries(players).filter(([k, p]) => p && typeof p === 'object');
    if (countEl) countEl.textContent = list.length;
    container.innerHTML = '';

    list.forEach(([keyUid, p]) => {
      const uid = p.uid || keyUid;
      const lvl = Number(p.rankId || p.level || 1);
      const rName = NKC_RANK_LABELS[lvl] || ('Nivo ' + lvl);
      const warns = Math.min(3, Math.max(0, Number(p.warnings) || 0));

      let dotsHtml = '';
      for (let i = 0; i < warns; i++) {
        dotsHtml += '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#ff1e1e;border:1.5px solid #fff;box-shadow:0 0 6px #ff0000;"></span>';
      }

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:rgba(30,15,60,0.92);border:1.5px solid #7e22ce;border-radius:14px;padding:10px 12px;margin-bottom:8px;cursor:pointer;';
      row.innerHTML =
        '<div style="display:flex;align-items:center;gap:12px;">' +
          '<div style="position:relative;width:52px;height:52px;flex-shrink:0;">' +
            '<img src="' + (p.photo || 'ai-icon.png') + '" style="width:52px;height:52px;border-radius:14px;object-fit:cover;border:2px solid #ec4899;" />' +
            (warns > 0 ? '<div style="position:absolute;top:-6px;left:50%;transform:translateX(-50%);display:flex;gap:3px;background:#0f0524;padding:2px 5px;border-radius:999px;border:1.5px solid #ef4444;">' + dotsHtml + '</div>' : '') +
          '</div>' +
          '<div>' +
            '<div style="font-weight:900;font-size:15px;color:#fff;">' + (p.name || 'Igrač') + '</div>' +
            '<div style="font-size:12px;font-weight:800;color:#fde047;">⭐ ' + rName + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:12px;font-weight:900;color:#d8b4fe;">Profil ›</div>';

      row.onclick = () => {
        membersModal.classList.add('hidden');
        membersModal.style.display = 'none';
        if (typeof window.openPlayerCard === 'function') {
          window.openPlayerCard({
            uid: uid,
            name: p.name || 'Igrač',
            photo: p.photo || 'ai-icon.png',
            frame: p.frame || '',
            rankId: lvl,
            level: lvl,
            warnings: warns,
            isBoss: Boolean(p.isBoss || uid === 'boss_duki'),
            isMod: Boolean(p.isMod || lvl === 15),
            seatIdx: -1
          });
        }
      };

      container.appendChild(row);
    });
  } catch (err) {
    container.innerHTML = '<div style="color:#f87171;padding:16px;">Greška pri učitavanju članova.</div>';
  }
}, true);
// 2. Osiguravanje da se svi igrači (i ti i ostali) uvek vide za stolom u sobi (#screenRoom)
setInterval(async function() {
  try {
    const roomScreen = document.getElementById('screenRoom');
    if (!roomScreen || !roomScreen.classList.contains('active')) return;

    const u = (typeof currentUser !== 'undefined' && currentUser && currentUser.uid)
      ? currentUser
      : JSON.parse(localStorage.getItem('nkc_permanent_session') || localStorage.getItem('nkc_saved_user') || 'null');

    if (u && u.uid) {
      const isBoss = (u.isBoss || (u.email && u.email.toLowerCase() === 'dulecasper@gmail.com'));
      const seatIdx = isBoss ? 0 : (window.mySeatIndex !== undefined ? window.mySeatIndex : -1);
      if (seatIdx !== -1) {
        window.mySeatIndex = seatIdx;
        await fetch(NKC_DB_FIXED + '/room1/seats/' + seatIdx + '.json', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uid: isBoss ? 'boss_duki' : u.uid,
            name: isBoss ? 'CARSKI BOSS' : (u.name || 'Igrač'),
            photo: u.photo || document.getElementById('lobbyAvatar')?.src || 'ai-icon.png',
            isBoss: !!isBoss,
            rankId: isBoss ? 99 : (Number(u.rankId || u.level) || 1),
            level: isBoss ? 99 : (Number(u.rankId || u.level) || 1),
            warnings: Number(u.warnings) || 0,
            lastSeen: Date.now()
          })
        });
      }
    }
  } catch (e) {}
}, 3000);
