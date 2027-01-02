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

// GARANTOVANO SEDENJE I CRTANJE SVIH IGRAČA ZA STOLOM U SVAKOJ SOBI
setInterval(async function() {
  try {
    const roomScreen = document.getElementById('screenRoom');
    if (!roomScreen || !roomScreen.classList.contains('active')) return;

    const rId = window.CURRENT_ROOM_ID || 'room1';
    let u = (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) ? currentUser : (window.currentUser || null);
    if (!u) {
      try { u = JSON.parse(localStorage.getItem('nkc_permanent_session') || localStorage.getItem('nkc_saved_user') || 'null'); } catch (e) {}
    }

    const [seatsRes, playersRes] = await Promise.all([
      fetch(NKC_DB_FIXED + '/' + rId + '/seats.json'),
      fetch(NKC_DB_FIXED + '/players.json')
    ]);
    const seats = (await seatsRes.json()) || {};
    const allPlayers = (await playersRes.json()) || {};

    if (u && u.uid) {
      const isBoss = Boolean(u.isBoss || (u.email && u.email.toLowerCase() === 'dulecasper@gmail.com'));
      const myUid = isBoss ? 'boss_duki' : u.uid;
      let foundSeat = -1;

      Object.keys(seats).forEach(k => {
        if (seats[k] && seats[k].uid === myUid) foundSeat = Number(k);
      });

      if (foundSeat === -1) {
        if (isBoss) {
          foundSeat = 0;
        } else {
          for (let i = 1; i < 12; i++) {
            if (!seats[i] || !seats[i].name || (Date.now() - Number(seats[i].lastSeen || 0) > 45000)) {
              foundSeat = i;
              break;
            }
          }
        }
      }

      if (foundSeat !== -1) {
        window.mySeatIndex = foundSeat;
        const dbMe = allPlayers[myUid] || {};
        const myRank = isBoss ? 99 : (Number(dbMe.rankId || u.rankId || u.level) || 1);
        const myWarns = isBoss ? 0 : (Number(dbMe.warnings ?? u.warnings) || 0);
        const myPhoto = dbMe.photo || u.photo || document.getElementById('lobbyAvatar')?.src || 'ai-icon.png';
        const myName = isBoss ? 'CARSKI BOSS' : (dbMe.name || u.name || 'Igrač');

        const mySeatObj = {
          uid: myUid,
          name: myName,
          photo: myPhoto,
          isBoss: isBoss,
          isMod: (myRank === 15),
          rankId: myRank,
          level: myRank,
          warnings: myWarns,
          frame: u.frame || localStorage.getItem('nkc_frame_' + myUid) || (isBoss ? 'frames/boss.webp' : ''),
          hearts: isBoss ? '∞' : (dbMe.hearts || u.hearts || 0),
          lastSeen: Date.now()
        };
        seats[foundSeat] = mySeatObj;

        await fetch(NKC_DB_FIXED + '/' + rId + '/seats/' + foundSeat + '.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mySeatObj)
        });
      }
    }

    window.roomSeatsData = seats;
    document.querySelectorAll('#screenRoom .seat').forEach(seatEl => {
      const idx = seatEl.getAttribute('data-seat');
      const p = seats[idx];
      if (!p || !p.name || (p.lastSeen && Date.now() - Number(p.lastSeen) > 45000)) {
        seatEl.innerHTML = '';
        seatEl.classList.remove('occupied', 'filled');
        delete seatEl.dataset.renderedUid;
        return;
      }

      const dbP = (p.uid && allPlayers[p.uid]) ? allPlayers[p.uid] : {};
      const liveRank = Number(dbP.rankId ?? p.rankId ?? p.level ?? 1) || 1;
      const liveWarns = Math.min(3, Math.max(0, Number(dbP.warnings ?? p.warnings ?? 0) || 0));
      const isMod = (liveRank === 15 || !!p.isMod);

      p.rankId = liveRank;
      p.level = liveRank;
      p.warnings = liveWarns;
      p.isMod = isMod;

      const key = p.uid + '_' + liveRank + '_' + liveWarns + '_' + (p.photo || '').slice(-15);
      if (seatEl.dataset.renderedUid === key) return;
      seatEl.dataset.renderedUid = key;
      seatEl.classList.add('occupied', 'filled');

      const roleIcon = p.isBoss ? '👑 ' : (isMod ? '🛡️ ' : '');
      const borderColor = p.isBoss ? '#fde047' : (isMod ? '#38bdf8' : '#ec4899');
      const frameHtml = p.frame ? '<img src="' + p.frame + '" style="position:absolute;inset:-12%;width:124%;height:124%;object-fit:contain;pointer-events:none;z-index:3;" />' : '';
      const heartsText = p.isBoss ? '∞' : (p.hearts || 0);

      let dotsHtml = '';
      if (liveWarns > 0) {
        let d = '';
        for (let w = 0; w < liveWarns; w++) {
          d += '<span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#ff1e1e;border:1.5px solid #fff;box-shadow:0 0 8px #ff0000;"></span>';
        }
        dotsHtml = '<div class="nkc-top-warn-dots" style="position:absolute;top:-7px;left:50%;transform:translateX(-50%);display:flex;gap:4px;background:rgba(15,5,36,0.95);padding:2px 7px;border-radius:999px;border:2px solid #ef4444;box-shadow:0 0 12px #ef4444;z-index:40;">' + d + '</div>';
      }

      seatEl.innerHTML =
        '<div class="seat-card" style="position:relative;width:100%;height:100%;border-radius:16px;overflow:visible;display:flex;flex-direction:column;align-items:center;justify-content:center;">' +
          '<img src="' + (p.photo || 'ai-icon.png') + '" style="width:100%;height:100%;object-fit:cover;border-radius:16px;border:2px solid ' + borderColor + ';" />' +
          frameHtml +
          dotsHtml +
          '<div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);background:rgba(15,5,36,0.92);border:1px solid ' + borderColor + ';color:#fff;font-size:10px;font-weight:900;padding:1px 6px;border-radius:8px;white-space:nowrap;max-width:96%;overflow:hidden;text-overflow:ellipsis;z-index:4;">' +
            roleIcon + p.name +
          '</div>' +
          '<div style="position:absolute;top:4px;right:4px;background:rgba(0,0,0,0.65);color:#fda4af;font-size:9px;font-weight:900;padding:1px 5px;border-radius:6px;z-index:4;">' +
            '❤️ ' + heartsText +
          '</div>' +
        '</div>';
    });
  } catch (e) {}
}, 2000);
// SLANJE I SKIDANJE PARICA IZ BOSS PANELA
document.addEventListener('click', async function(e) {
  const btn = e.target.closest('#btnGiveCoins, #btnTakeCoins');
  if (!btn) return;
  e.preventDefault();
  e.stopImmediatePropagation();

  const isAdd = (btn.id === 'btnGiveCoins');
  const uid = document.getElementById('bossCoinsPlayer')?.value;
  const amt = parseInt(document.getElementById('bossCoinsAmount')?.value, 10);
  const msg = document.getElementById('bossCoinsMsg');

  if (!uid || !amt || amt <= 0) {
    if (msg) {
      msg.style.color = '#f87171';
      msg.textContent = 'Izaberi igrača i unesi iznos novčića!';
    }
    return;
  }

  btn.disabled = true;
  try {
    const url = NKC_DB_FIXED + '/players/' + uid + '.json';
    const res = await fetch(url);
    const p = (await res.json()) || {};
    const curCoins = Number(p.coins) || 0;
    const newCoins = Math.max(0, curCoins + (isAdd ? amt : -amt));

    await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: uid, coins: newCoins })
    });

    if (msg) {
      msg.style.color = '#4ade80';
      msg.textContent = (isAdd ? '✅ Poslato +' : '✅ Skinuto -') + amt.toLocaleString('sr-RS') + ' 🪙 (Novo stanje: ' + newCoins.toLocaleString('sr-RS') + ')';
    }
    const amtInp = document.getElementById('bossCoinsAmount');
    if (amtInp) amtInp.value = '';
    if (typeof forceFillBossLists === 'function') await forceFillBossLists();
  } catch (err) {
    if (msg) {
      msg.style.color = '#f87171';
      msg.textContent = 'Greška pri slanju parica!';
    }
  }
  btn.disabled = false;
}, true);

// TRENUTNO OSVEŽAVANJE RANGA NA PROFILU, ZA STOLOM I U KARTICI IGRAČA
setInterval(async function() {
  try {
    const res = await fetch(NKC_DB_FIXED + '/players.json');
    const allP = (await res.json()) || {};

    // 1. Osveži bedž ranga na profilu (#lobbyRank) - i kad gledaš svoj i kad gledaš tuđi profil
    const rankEl = document.getElementById('lobbyRank');
    const viewedUid = (typeof viewedProfileUser !== 'undefined' && viewedProfileUser && viewedProfileUser.uid)
      ? viewedProfileUser.uid
      : (typeof currentUser !== 'undefined' && currentUser ? currentUser.uid : null);

    if (rankEl && viewedUid && allP[viewedUid]) {
      const p = allP[viewedUid];
      const isBossP = Boolean(p.isBoss || viewedUid === 'boss_duki' || (p.email && p.email.toLowerCase() === 'dulecasper@gmail.com'));
      const rId = isBossP ? 99 : (Number(p.rankId || p.level) || 1);
      const rLabel = isBossP ? '👑 CARSKI BOSS' : ('⭐ ' + (NKC_RANK_LABELS[rId] || ('Nivo ' + rId)));
      if (rankEl.textContent !== rLabel) {
        rankEl.textContent = rLabel;
      }
    }

    // 2. Ako je trenutni korisnik taj igrač, sačuvaj mu novi rang u sesiju da ga druge skripte ne vrate na Nivo 1
    if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid && allP[currentUser.uid]) {
      const meDb = allP[currentUser.uid];
      const isBossMe = Boolean(currentUser.isBoss || (currentUser.email && currentUser.email.toLowerCase() === 'dulecasper@gmail.com'));
      if (!isBossMe && meDb.rankId !== undefined) {
        const newR = Number(meDb.rankId) || 1;
        currentUser.rankId = newR;
        currentUser.level = newR;
        currentUser.rankName = NKC_RANK_LABELS[newR] || ('Nivo ' + newR);
        currentUser.isMod = (newR === 15);
      }
    }

    // 3. Osveži rang na stolicama u sobi (#screenRoom .seat) da se vidi i za stolom i kad klikneš na sliku
    if (window.roomSeatsData) {
      Object.keys(window.roomSeatsData).forEach(idx => {
        const s = window.roomSeatsData[idx];
        if (s && s.uid && allP[s.uid]) {
          const liveR = Number(allP[s.uid].rankId || allP[s.uid].level || 1) || 1;
          s.rankId = liveR;
          s.level = liveR;
          s.isMod = (liveR === 15);
        }
      });
    }
  } catch (e) {}
}, 1200);
